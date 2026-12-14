# -*- coding: utf-8 -*-
"""A personal voice note for one order.

The message is built from what the customer actually typed into the order form, written
as a spoken script in Egyptian Arabic, then spoken by Gemini TTS. Nothing is written to a
public path: the bytes are kept in the order store and served only through
/api/order/<id>/voice, which needs that order's token (or the admin session).

Two steps, each with a fallback so an order never fails because of this:

1. script  -> Gemini text model writes the spoken script from the order
              (fallback: a script assembled from the same order fields).
2. audio   -> Gemini TTS speaks it (fallback: no audio, the order keeps working).
"""
import base64
import io
import json
import os
import re
import time
import wave

import requests

INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"
GENERATE_URL = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent"

# gemini-3.8-flash-tts returns a complete WAV on a unary request. The older preview model
# is only a fallback for keys/projects that do not have the current one yet.
DEFAULT_TTS_MODEL = "gemini-3.8-flash-tts"
LEGACY_TTS_MODEL = "gemini-2.5-flash-preview-tts"
DEFAULT_VOICE = "Puck"
DEFAULT_TEXT_MODEL = "gemini-2.5-flash"

VOICE_STYLE = (
    "warm, friendly, relaxed Egyptian Arabic, talking to one client like a person not an "
    "announcer, natural pace, slight smile in the voice"
)

MIN_SCRIPT = 180
MAX_SCRIPT = 1200


def tts_model():
    return (os.environ.get("CODO_TTS_MODEL") or DEFAULT_TTS_MODEL).strip()


def tts_voice():
    return (os.environ.get("CODO_TTS_VOICE") or DEFAULT_VOICE).strip()


def text_model():
    return (os.environ.get("CODO_TTS_TEXT_MODEL") or DEFAULT_TEXT_MODEL).strip()


def api_key():
    return (os.environ.get("GEMINI_API_KEY") or "").strip()


# --------------------------------------------------------------------------- helpers
def greeting_name(order):
    """The name the voice greets: the person if we have one, else the business."""
    person = str(order.get("customer_name") or "").strip()
    if person:
        return person[:60]
    biz = str(order.get("business_name") or "").strip()
    return biz[:60] or "صاحبي"


def _squash(text, limit):
    text = re.sub(r"\s+", " ", str(text or "")).strip()
    return text[:limit]


def _spoken_points(order, limit=3):
    """Short, concrete things the customer asked for, taken from the quiz answers."""
    skip = {"", "other", "لا", "مفيش", "none"}
    points = []
    for item in order.get("answers") or []:
        if not isinstance(item, dict):
            continue
        answer = _squash(item.get("answer"), 90)
        if not answer or answer.lower() in skip:
            continue
        if answer not in points:
            points.append(answer)
        if len(points) >= limit:
            break
    return points


def _strip_for_speech(text):
    """Keep the script speakable: no markdown, no emoji, no latin letters, no digits."""
    text = str(text or "")
    text = re.sub(r"```.*?```", " ", text, flags=re.S)
    text = re.sub(r"[*_#>`\[\]{}|~^\\]", " ", text)
    text = re.sub(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F]", " ", text)
    text = re.sub(r"[\"“”«»]", " ", text)
    text = re.sub(r"[A-Za-z]+", " ", text)
    text = re.sub(r"[0-9٠-٩]+", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _looks_speakable(script):
    if not script or len(script) < MIN_SCRIPT or len(script) > MAX_SCRIPT:
        return False
    arabic = len(re.findall(r"[\u0600-\u06FF]", script))
    return arabic >= len(script) * 0.6


# --------------------------------------------------------------------------- step 1: script
def _script_prompt(order):
    name = greeting_name(order)
    biz = _squash(order.get("business_name"), 120)
    btype = _squash(order.get("business_type_ar") or order.get("business_type"), 80)
    desc = _squash(order.get("project_description"), 1500)
    audience = _squash(order.get("target_audience"), 200)
    competitors = _squash(order.get("competitors"), 300)
    budget = _squash(order.get("budget_range"), 80)
    colors = _squash(order.get("preferred_colors"), 120)
    has_site = "عنده موقع بالفعل" if order.get("has_existing_website") else "معندوش موقع"
    site_url = _squash(order.get("existing_website_url"), 200)
    answers = []
    for item in order.get("answers") or []:
        if not isinstance(item, dict):
            continue
        q = _squash(item.get("question"), 160)
        a = _squash(item.get("answer"), 160)
        if q and a:
            answers.append("- %s: %s" % (q, a))
    facts = [
        "اسم العميل اللي هتناديه: %s" % name,
        "اسم النشاط: %s" % (biz or "مش مكتوب"),
        "نوع النشاط: %s" % (btype or "مش مكتوب"),
        "وصف المشروع بكلام العميل: %s" % (desc or "مش كتب حاجة"),
        "الجمهور اللي بيكلمه: %s" % (audience or "مش مكتوب"),
        "منافسينه: %s" % (competitors or "مش مكتوب"),
        "الميزانية اللي كتبها: %s" % (budget or "مش مكتوبة"),
        "ألوان بيحبها: %s" % (colors or "مش مكتوبة"),
        "الموقع: %s" % has_site,
    ]
    if site_url:
        facts.append("لينك موقعه الحالي: %s" % site_url)
    if answers:
        facts.append("إجاباته على أسئلة الفورم:\n%s" % "\n".join(answers[:8]))
    return (
        "انت بتكتب فويس نوت قصير بيتسجل ويتبعت لعميل جديد في كودو (كودو شركة صغيرة "
        "بتعمل مواقع ومتاجر أونلاين للبزنس المحلي في مصر).\n\n"
        "دي بيانات الطلب:\n%s\n\n"
        "اكتب النص اللي هيقراه الفويس، بالعامية المصرية، وحط في دماغك القواعد دي:\n"
        "١. ابدأ بالظبط بـ: أزيك يا %s\n"
        "٢. بعدها قول إنك قريت طلبه في كودو، وفهمت مشروعه إيه بكلامك انت، "
        "بس من غير ما تنقل كلامه حرفيًا.\n"
        "٣. اذكر نقطتين أو تلاتة محددة من كلامه هو (من وصف المشروع أو إجاباته)، "
        "حاجات هو قالها بالفعل، مش كلام عام.\n"
        "٤. قول باختصار كودو هيساعده إزاي: موقع أو متجر بيجمع شغله، العميل يشوف "
        "المنتجات أو الخدمات ويطلب من غير رسايل متفرقة، والطلبات توصله على الواتساب.\n"
        "٥. اقفل بالخطوة الجاية: إننا بنجهزله التفاصيل وهنكلمه على الواتساب على الرقم "
        "اللي كتبه، نظبط الشكل والسعر مع بعض قبل أي حاجة.\n"
        "٦. الطول: من ٩٠ لـ ١٣٠ كلمة. جمل قصيرة، كلام متواصل زي حد بيتكلم، مش قالب.\n"
        "٧. ممنوع: إيموجي، نقاط، عناوين، ترقيم على شكل قوائم، كلمات إنجليزي، أرقام، "
        "اقتباسات، أو أي معلومة مش موجودة في البيانات فوق (ممنوع تخترع أسعار أو مواعيد).\n"
        "٨. متقولش إنك روبوت أو ذكاء اصطناعي، ومتتكلمش عن نفسك بصيغة الغائب.\n"
        "٩. لو البيانات ناقصة، اتعامل مع اللي موجود بس ومتقولش إن حاجة ناقصة.\n\n"
        "رد بالنص بس، من غير أي كلام زيادة."
    ) % ("\n".join(facts), name)


def script_from_gemini(order):
    key = api_key()
    if not key:
        raise RuntimeError("no GEMINI_API_KEY")
    payload = {
        "contents": [{"parts": [{"text": _script_prompt(order)}]}],
        "generationConfig": {"temperature": 0.8, "maxOutputTokens": 900},
    }
    res = requests.post(
        "%s?key=%s" % (GENERATE_URL % text_model(), key),
        json=payload,
        headers={"Content-Type": "application/json"},
        timeout=30,
    )
    if res.status_code != 200:
        raise RuntimeError("gemini text http %s" % res.status_code)
    data = res.json()
    parts = (((data.get("candidates") or [{}])[0].get("content") or {}).get("parts") or [])
    text = "".join(p.get("text") or "" for p in parts if isinstance(p, dict))
    script = _strip_for_speech(text)
    if not _looks_speakable(script):
        raise RuntimeError("gemini script rejected (%d chars)" % len(script or ""))
    return script


def script_from_order(order):
    """Written from the same fields, for when the text model is not available."""
    name = greeting_name(order)
    biz = _squash(order.get("business_name"), 120) or "مشروعك"
    desc = _squash(order.get("project_description"), 240)
    points = _spoken_points(order)
    lines = ["أزيك يا %s، أنا من كودو." % name]
    lines.append("قريت طلبك عن %s، وقفت على اللي كتبته." % biz)
    if desc:
        if len(desc) >= 240:
            desc = desc[:desc.rfind(" ")] if " " in desc else desc
        lines.append("فهمت من كلامك إن %s." % desc.rstrip(".، "))
    if points:
        lines.append("وخدت بالي كمان من كام حاجة: %s." % "، و".join(points))
    lines.append(
        "اللي هنعمله في كودو إننا نبنيلك موقع بيجمع شغلك كله في مكان واحد، العميل يشوف "
        "اللي بتقدمه ويطلب منك على طول، والطلبات توصلك على الواتساب بدل الرسايل المتفرقة."
    )
    lines.append(
        "الخطوة الجاية إننا بنجهز التفاصيل وهنكلمك على الواتساب على الرقم اللي كتبته، "
        "نظبط معاك الشكل والسعر قبل أي حاجة."
    )
    return _strip_for_speech(" ".join(lines))


def make_script(order):
    """(script, source). Gemini first, the order's own words second."""
    try:
        return script_from_gemini(order), "gemini"
    except Exception:
        return script_from_order(order), "order"


# --------------------------------------------------------------------------- step 2: audio
def _pcm_to_wav(pcm, rate=24000, channels=1, width=2):
    buf = io.BytesIO()
    with wave.open(buf, "wb") as handle:
        handle.setnchannels(channels)
        handle.setsampwidth(width)
        handle.setframerate(rate)
        handle.writeframes(pcm)
    return buf.getvalue()


def _wav_parts(wav_bytes):
    with wave.open(io.BytesIO(wav_bytes), "rb") as handle:
        return (
            handle.readframes(handle.getnframes()),
            handle.getframerate(),
            handle.getnchannels(),
            handle.getsampwidth(),
            handle.getnframes(),
        )


def _wav_duration(wav_bytes):
    try:
        pcm, rate, channels, width, frames = _wav_parts(wav_bytes)
        if rate:
            return frames / float(rate)
    except Exception:
        pass
    return 0.0


def _find_audio(node, best=None):
    """The biggest base64 audio blob anywhere in the response."""
    if isinstance(node, dict):
        kind = str(node.get("type") or "")
        data = node.get("data")
        if kind == "audio" and isinstance(data, str) and len(data) > 200:
            if best is None or len(data) > len(best):
                best = data
        inline = node.get("inlineData") or node.get("inline_data")
        if isinstance(inline, dict) and isinstance(inline.get("data"), str):
            if best is None or len(inline["data"]) > len(best):
                best = inline["data"]
        for value in node.values():
            best = _find_audio(value, best)
    elif isinstance(node, list):
        for value in node:
            best = _find_audio(value, best)
    return best


def _speak_interactions(script):
    """Gemini 3.8 TTS. A unary request comes back as a complete WAV."""
    key = api_key()
    if not key:
        raise RuntimeError("no GEMINI_API_KEY")
    body = {
        "model": tts_model(),
        "input": [{
            "type": "user_input",
            "content": [{
                "type": "text",
                "text": script,
                "annotations": [{"type": "speech_metadata", "style": VOICE_STYLE}],
            }],
        }],
        "response_format": {"type": "audio", "mime_type": "audio/wav"},
        "generation_config": {"speech_config": [{"voice": tts_voice()}]},
    }
    res = requests.post(
        INTERACTIONS_URL,
        json=body,
        headers={"x-goog-api-key": key, "Content-Type": "application/json"},
        timeout=90,
    )
    if res.status_code != 200:
        raise RuntimeError("tts http %s" % res.status_code)
    blob = _find_audio(res.json())
    if not blob:
        raise RuntimeError("tts returned no audio")
    audio = base64.b64decode(blob)
    if audio[:4] != b"RIFF":
        audio = _pcm_to_wav(audio)
    return audio


def _speak_generate_content(script):
    """Older preview TTS models answer generateContent with headerless 24 kHz PCM."""
    key = api_key()
    if not key:
        raise RuntimeError("no GEMINI_API_KEY")
    payload = {
        "contents": [{"parts": [{"text": script}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": tts_voice()}}},
        },
    }
    res = requests.post(
        "%s?key=%s" % (GENERATE_URL % LEGACY_TTS_MODEL, key),
        json=payload,
        headers={"Content-Type": "application/json"},
        timeout=90,
    )
    if res.status_code != 200:
        raise RuntimeError("legacy tts http %s" % res.status_code)
    blob = _find_audio(res.json())
    if not blob:
        raise RuntimeError("legacy tts returned no audio")
    pcm = base64.b64decode(blob)
    if pcm[:4] == b"RIFF":
        return pcm
    return _pcm_to_wav(pcm)


def compress(wav_bytes):
    """MP3 when lameenc is installed (a fraction of the size), otherwise the WAV itself."""
    duration = _wav_duration(wav_bytes)
    try:
        import lameenc
    except Exception:
        return wav_bytes, "audio/wav", duration
    try:
        pcm, rate, channels, width, frames = _wav_parts(wav_bytes)
        if width != 2 or channels != 1:
            return wav_bytes, "audio/wav", duration
        encoder = lameenc.Encoder()
        encoder.set_bit_rate(40)
        encoder.set_in_sample_rate(rate)
        encoder.set_channels(1)
        encoder.set_quality(2)
        mp3 = bytes(encoder.encode(pcm)) + bytes(encoder.flush())
        if len(mp3) < 1000:
            return wav_bytes, "audio/wav", duration
        return mp3, "audio/mpeg", duration
    except Exception:
        return wav_bytes, "audio/wav", duration


def speak(script):
    """(audio_bytes, mime, duration_seconds). Raises when no TTS engine answered."""
    wav = None
    last = None
    for engine in (_speak_interactions, _speak_generate_content):
        try:
            wav = engine(script)
            break
        except Exception as exc:
            last = exc
    if not wav:
        raise RuntimeError("tts unavailable: %s" % last)
    return compress(wav)


def build(order):
    """Everything the order needs: (meta, audio_bytes, mime)."""
    script, source = make_script(order)
    audio, mime, duration = speak(script)
    meta = {
        "status": "ready",
        "script": script,
        "script_source": source,
        "engine": tts_model(),
        "voice": tts_voice(),
        "mime": mime,
        "duration": round(duration, 1),
        "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
    }
    return meta, audio, mime


# --------------------------------------------------------------------------- diagnostics
SAMPLE = "أزيك يا أحمد، أنا من كودو، قريت طلبك وعايز أقولك إحنا فهمنا إيه."


def diagnose():
    """What each engine actually answers, for the admin panel. Never shown to a customer."""
    report = {
        "key": bool(api_key()),
        "text_model": text_model(),
        "tts_model": tts_model(),
        "voice": tts_voice(),
    }
    try:
        script = script_from_gemini({"business_name": "مطعم", "customer_name": "أحمد",
                                     "project_description": "عايز موقع يعرض المنيو"})
        report["text"] = {"ok": True, "chars": len(script)}
    except Exception as exc:
        report["text"] = {"ok": False, "error": str(exc)[:400]}

    key = api_key()
    if key:
        body = {
            "model": tts_model(),
            "input": [{"type": "user_input", "content": [{"type": "text", "text": SAMPLE,
                        "annotations": [{"type": "speech_metadata", "style": VOICE_STYLE}]}]}],
            "response_format": {"type": "audio", "mime_type": "audio/wav"},
            "generation_config": {"speech_config": [{"voice": tts_voice()}]},
        }
        try:
            res = requests.post(INTERACTIONS_URL, json=body,
                                headers={"x-goog-api-key": key, "Content-Type": "application/json"},
                                timeout=60)
            report["interactions"] = {"status": res.status_code, "body": res.text[:500]}
        except Exception as exc:
            report["interactions"] = {"error": str(exc)[:300]}
        payload = {
            "contents": [{"parts": [{"text": SAMPLE}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": tts_voice()}}}},
        }
        try:
            res = requests.post("%s?key=%s" % (GENERATE_URL % LEGACY_TTS_MODEL, key), json=payload,
                                headers={"Content-Type": "application/json"}, timeout=60)
            report["legacy"] = {"status": res.status_code, "body": res.text[:500]}
        except Exception as exc:
            report["legacy"] = {"error": str(exc)[:300]}
    return report
