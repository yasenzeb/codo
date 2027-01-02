# -*- coding: utf-8 -*-
"""codo — the payment page API (standalone function, separate from api/app.py).

The page at /pay.html opens with a 4-digit code. A correct code returns the amount and the
details for that code. The two Vodafone Cash routes both end in the owner's inbox:
  1. the customer's own number  -> mailed to the owner, and the page tells the customer to
     follow their mobile company's steps;
  2. a transfer to the owner's number -> the customer uploads the receipt, mailed with the file.

Everything the owner still has to supply lives in the two blocks below (PAY_CODES and
VODAFONE_CASH). Nothing else needs touching.
"""

import hmac
import json
import os
import re
import smtplib
import time
import threading
from datetime import datetime, timezone, timedelta
from email.message import EmailMessage
from urllib.parse import quote

import requests
from flask import Flask, jsonify, request

APP_VERSION = "2027-01-02-pay-app"

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # one receipt, under Vercel's 4.5 MB body cap

CAIRO = timezone(timedelta(hours=2))


# ===========================================================================
# 1) أكواد الدفع — كل كود وبياناته.  زوّد أو عدّل هنا وبس.
#    total = المبلغ الأساسي، now = المطلوب دفعه دلوقتي، rest = الباقي (لو سبتها فاضية بتتحسب).
# ===========================================================================
PAY_CODES = {
    # كود G-LINE — أول عميل على الصفحة
    "7845": {
        "service": "متجر شنط G-LINE",
        "details": "صفحة مبدئية + بيانات البراند",
        "total": 1000,
        "now": 500,
        "rest": 500,
        "now_label": "نص المبلغ",
        "badge": "دفعة مقدمة",
        "rest_note": "الباقي 500 جنيه بيتدفع بعد الاستلام النهائي.",
    },

    # مثال للشكل — امسحه أو زوّد زي عليه:
    # "0000": {
    #     "service": "اسم الخدمة",
    #     "details": "تفاصيل قصيرة تظهر تحت الاسم",
    #     "total": 2000,
    #     "now": 1000,
    #     "rest": 1000,
    #     "now_label": "نص المبلغ",
    #     "badge": "دفعة مقدمة",
    #     "rest_note": "الباقي 1000 جنيه بعد التسليم.",
    # },
}

# ===========================================================================
# 2) رقم فودافون كاش اللي العميل هيحوّل عليه (طريقة الدفع التانية).
#    لو سيبته فاضي، الصفحة تقول للعميل إن الرقم هيتبعت له على واتساب.
# ===========================================================================
VODAFONE_CASH = "01095817701"

OWNER_FALLBACK = "y2776970@gmail.com"
RECEIPT_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/heic": ".heic",
    "image/heif": ".heif",
    "application/pdf": ".pdf",
}


# --------------------------------------------------------------------------- config
def cfg():
    smtp_user = (os.environ.get("SMTP_USER") or OWNER_FALLBACK).strip()
    return {
        "smtp_user": smtp_user,
        "smtp_password": (os.environ.get("SMTP_APP_PASSWORD") or "").strip(),
        "notify_to": (os.environ.get("ORDER_NOTIFY_TO") or OWNER_FALLBACK).strip(),
        "vodafone": (
            os.environ.get("PAY_VODAFONE_NUMBER")
            or os.environ.get("VODAFONE_CASH_NUMBER")
            or VODAFONE_CASH
            or ""
        ).strip(),
        "dry_run": (os.environ.get("PAY_DRY_RUN") or "").strip() == "1",
    }


# --------------------------------------------------------------------------- store (rate limits + a record)
class Store:
    """Upstash Redis REST when the project has it; a small in-process map otherwise."""

    _mem = {}
    _lock = threading.Lock()

    @staticmethod
    def _kv():
        url = os.environ.get("KV_REST_API_URL") or os.environ.get("UPSTASH_REDIS_REST_URL")
        token = os.environ.get("KV_REST_API_TOKEN") or os.environ.get("UPSTASH_REDIS_REST_TOKEN")
        if url and token:
            return url.rstrip("/"), token
        return None

    @staticmethod
    def cmd(*args):
        kv = Store._kv()
        if not kv:
            return None
        url, token = kv
        res = requests.post(
            url,
            headers={"Authorization": "Bearer %s" % token, "Content-Type": "application/json"},
            json=[str(a) for a in args],
            timeout=6,
        )
        if res.status_code >= 400:
            raise RuntimeError("kv http %s" % res.status_code)
        return res.json().get("result")

    @staticmethod
    def incr(key):
        try:
            value = Store.cmd("INCR", key)
            if value is not None:
                return int(value)
        except Exception:
            pass
        with Store._lock:
            now = time.time()
            hits = [t for t in Store._mem.get(key, []) if now - t < 3600]
            hits.append(now)
            Store._mem[key] = hits
            return len(hits)

    @staticmethod
    def expire(key, seconds):
        try:
            Store.cmd("EXPIRE", key, int(seconds))
        except Exception:
            pass

    @staticmethod
    def remember(key, payload):
        raw = json.dumps(payload, ensure_ascii=False)
        try:
            if Store.cmd("SET", key, raw) is not None:
                Store.cmd("EXPIRE", key, 60 * 60 * 24 * 90)
                return
        except Exception:
            pass
        with Store._lock:
            Store._mem[key] = raw


def client_ip():
    fwd = request.headers.get("X-Forwarded-For", "")
    if fwd:
        parts = [p.strip() for p in fwd.split(",") if p.strip()]
        if parts:
            return parts[-1]
    real = (request.headers.get("X-Real-IP") or "").strip()
    if real:
        return real
    return request.remote_addr or "unknown"


def rate_limit(bucket, key, limit, window=3600):
    slot = "pay:rl:%s:%s:%d" % (bucket, key, int(time.time()) // window)
    count = Store.incr(slot)
    if count == 1:
        Store.expire(slot, window * 2)
    return count <= limit




# --------------------------------------------------------------------------- codes + events store
CODES_KEY = "pay:codes"
EVENTS_KEY = "pay:events"
EVENTS_KEEP = 60


class KV:
    """The same codo_kv table app.py writes: KV (Upstash) -> Supabase -> nothing."""

    @staticmethod
    def _sb():
        url = os.environ.get("SUPABASE_URL")
        key = os.environ.get("SUPABASE_KEY")
        if url and key:
            return url.rstrip("/"), key
        return None

    @staticmethod
    def backend():
        if Store._kv():
            return "kv"
        if KV._sb():
            return "supabase"
        return "none"

    @staticmethod
    def _sb_request(method, path, payload=None, prefer=None):
        sb = KV._sb()
        if not sb:
            raise RuntimeError("no supabase")
        url, key = sb
        headers = {"apikey": key, "Authorization": "Bearer %s" % key,
                   "Content-Type": "application/json"}
        if prefer:
            headers["Prefer"] = prefer
        res = requests.request(method, "%s/rest/v1/codo_kv%s" % (url, path),
                               json=payload, headers=headers, timeout=8)
        if res.status_code >= 400:
            raise RuntimeError("supabase http %s" % res.status_code)
        return res

    @staticmethod
    def get(key):
        backend = KV.backend()
        if backend == "kv":
            raw = Store.cmd("GET", key)
        elif backend == "supabase":
            res = KV._sb_request("GET", "?key=eq.%s&select=value" % quote(str(key), safe=""))
            rows = res.json() or []
            raw = rows[0]["value"] if rows else None
        else:
            return None
        if raw is None:
            return None
        if isinstance(raw, str):
            try:
                return json.loads(raw)
            except Exception:
                return raw
        return raw

    @staticmethod
    def set(key, value):
        backend = KV.backend()
        raw = json.dumps(value, ensure_ascii=False)
        if backend == "kv":
            Store.cmd("SET", key, raw)
        elif backend == "supabase":
            KV._sb_request("POST", "", {"key": key, "value": raw},
                           prefer="resolution=merge-duplicates")
        else:
            return False
        return True


def load_codes():
    """Live codes from the store; the hardcoded PAY_CODES above seed the first read."""
    try:
        blob = KV.get(CODES_KEY)
    except Exception:
        blob = None
    if isinstance(blob, dict) and isinstance(blob.get("codes"), dict):
        return blob["codes"]
    return dict(PAY_CODES)


def save_codes(codes):
    return KV.set(CODES_KEY, {"v": 1, "codes": codes})


def log_event(kind, entry, phone=""):
    """One line per payment moment, for the app's notification poller."""
    try:
        blob = KV.get(EVENTS_KEY)
        if not isinstance(blob, dict):
            blob = {}
        seq = int(blob.get("seq") or 0) + 1
        items = [i for i in (blob.get("items") or []) if isinstance(i, dict)]
        items.append({
            "seq": seq,
            "kind": kind,
            "code": entry["code"],
            "service": entry["service"],
            "now": entry["now"],
            "total": entry["total"],
            "phone": phone or "",
            "at": now_text(),
        })
        KV.set(EVENTS_KEY, {"seq": seq, "items": items[-EVENTS_KEEP:]})
        return seq
    except Exception:
        return None


def admin_key():
    return (os.environ.get("PAY_ADMIN_KEY") or os.environ.get("ADMIN_PASSWORD") or "").strip()


def admin_gate():
    """None when the caller may continue, else the (body, status) reply to send back."""
    if not rate_limit("admin", client_ip(), 90):
        return jsonify({"ok": False, "error": "محاولات كتير. استنى شوية."}), 429
    key = admin_key()
    if not key:
        return jsonify({"ok": False, "error": "مفتاح الأبلكيشن مش متظبط على السيرفر (PAY_ADMIN_KEY)."}), 503
    got = (request.headers.get("X-Codo-Key") or request.args.get("key") or "").strip()
    if not got or not hmac.compare_digest(got, key):
        return jsonify({"ok": False, "error": "المفتاح غلط."}), 401
    return None


def number(value, fallback=0):
    try:
        text = str(value if value is not None else "").replace(",", "").strip()
        if text == "":
            return fallback
        return float(text)
    except Exception:
        return fallback


def public_codes(codes):
    out = []
    for code in sorted(codes.keys()):
        entry = find_code(code)
        if entry:
            out.append(entry)
    return out


# --------------------------------------------------------------------------- helpers
def clean(value, max_len):
    if value is None:
        return ""
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", str(value)).strip()
    return text[:max_len]


EGYPT_PHONE = re.compile(r"^\+?2?01[0125]\d{8}$")


def normalize_phone(value):
    digits = re.sub(r"[^\d+]", "", clean(value, 20))
    if not digits:
        return ""
    if not EGYPT_PHONE.match(digits):
        return None
    return digits


def money(amount):
    try:
        value = float(amount)
    except (TypeError, ValueError):
        return "—"
    if value <= 0:
        return "—"
    if abs(value - round(value)) < 0.005:
        return "{:,}".format(int(round(value))) + " جنيه"
    return "{:,.2f}".format(value) + " جنيه"


def find_code(raw):
    code = re.sub(r"\D", "", clean(raw, 12))
    if len(code) != 4:
        return None
    entry = load_codes().get(code)
    if not entry:
        return None
    total = entry.get("total") or 0
    now = entry.get("now") or 0
    rest = entry.get("rest")
    if rest is None:
        rest = max(float(total) - float(now), 0)
    return {
        "code": code,
        "service": clean(entry.get("service"), 120) or "خدمة كودو",
        "details": clean(entry.get("details"), 140),
        "total": total,
        "now": now,
        "rest": rest,
        "now_label": clean(entry.get("now_label"), 40) or "المطلوب دلوقتي",
        "badge": clean(entry.get("badge"), 40) or "دفعة مقدمة",
        "rest_note": clean(entry.get("rest_note"), 200)
        or "تستلم الشغل كامل، والباقي بيتدفع بعد ما تشوفه شغّال.",
    }


def now_text():
    return datetime.now(CAIRO).strftime("%Y-%m-%d %H:%M")


# --------------------------------------------------------------------------- mail
def mail_owner(subject, lines, attachment=None):
    conf = cfg()
    if conf["dry_run"]:
        app.logger.warning("pay dry-run mail: %s", subject)
        return True
    if not (conf["smtp_user"] and conf["smtp_password"]):
        app.logger.warning("pay mail not configured")
        return False
    mail = EmailMessage()
    mail["Subject"] = subject
    mail["From"] = conf["smtp_user"]
    mail["To"] = conf["notify_to"]
    mail.set_content("\n".join(lines + ["", "— codo"]))
    if attachment:
        filename, mime, payload = attachment
        maintype, subtype = mime.split("/", 1)
        mail.add_attachment(payload, maintype=maintype, subtype=subtype, filename=filename)
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=10) as server:
            server.login(conf["smtp_user"], conf["smtp_password"])
            server.send_message(mail)
        return True
    except Exception as exc:
        app.logger.warning("pay mail failed: %s", type(exc).__name__)
        return False


NOT_READY = "الخدمة مش جاهزة دلوقتي. كلّمنا على واتساب 01061927815."


# --------------------------------------------------------------------------- routes
@app.route("/api/pay/lookup", methods=["POST"])
def pay_lookup():
    """A code opens its amount. The code itself never comes back in the reply."""
    if not rate_limit("lookup", client_ip(), 40):
        return jsonify({"ok": False, "error": "محاولات كتير. استنى شوية وجرّب تاني."}), 429
    data = request.get_json(silent=True) or {}
    entry = find_code(data.get("code"))
    if not entry:
        return jsonify({"ok": False, "error": "الكود مش مظبوط. راجع الرسالة اللي وصلك وجرّب تاني."})
    log_event("open", entry)
    return jsonify({
        "ok": True,
        "service": entry["service"],
        "details": entry["details"],
        "total": money(entry["total"]),
        "now": money(entry["now"]),
        "rest": money(entry["rest"]),
        "now_label": entry["now_label"],
        "badge": entry["badge"],
        "rest_note": entry["rest_note"],
        "vodafone": cfg()["vodafone"],
    })


@app.route("/api/pay/receipt", methods=["POST"])
def pay_receipt():
    """Method 2: the transfer receipt reaches the owner's inbox as an attachment."""
    conf = cfg()
    if not conf["dry_run"] and not (conf["smtp_user"] and conf["smtp_password"]):
        return jsonify({"ok": False, "error": NOT_READY}), 503
    if not rate_limit("receipt", client_ip(), 10):
        return jsonify({"ok": False, "error": "رفعت ملفات كتير. جرّب بعد شوية أو ابعتها واتساب."}), 429

    entry = find_code(request.form.get("code"))
    if not entry:
        return jsonify({"ok": False, "error": "الجلسة خلصت. اكتب الكود تاني."}), 400

    upload = request.files.get("receipt")
    if not upload or not upload.filename:
        return jsonify({"ok": False, "error": "ارفع صورة الإيصال الأول."}), 400

    mime = (upload.mimetype or "").lower()
    ext = RECEIPT_TYPES.get(mime)
    if not ext:
        guessed = os.path.splitext(upload.filename)[1].lower()
        if guessed in (".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".pdf"):
            ext = ".jpg" if guessed == ".jpeg" else guessed
            mime = "application/pdf" if ext == ".pdf" else "image/" + ext.strip(".")
        else:
            return jsonify({"ok": False, "error": "ارفع صورة (JPG/PNG) أو PDF."}), 400

    payload = upload.read()
    if not payload:
        return jsonify({"ok": False, "error": "الملف فاضي. جرّب ترفعه تاني."}), 400
    if len(payload) > 4 * 1024 * 1024:
        return jsonify({"ok": False, "error": "الملف أكبر من 4 ميجا. صوّر الإيصال وأبعته تاني."}), 413

    phone = normalize_phone(request.form.get("phone"))
    if phone is None:
        return jsonify({"ok": False, "error": "الرقم مش مظبوط. سيبه فاضي أو اكتبه صح."}), 400

    safe_code = entry["code"]
    log_event("receipt", entry, phone or "")
    filename = "codo-receipt-%s-%s%s" % (safe_code, time.strftime("%Y%m%d-%H%M%S"), ext)
    Store.remember("pay:rcp:%s" % time.strftime("%Y%m%d%H%M%S"), {
        "kind": "receipt", "code": safe_code, "service": entry["service"],
        "amount": entry["now"], "phone": phone or "", "at": now_text(),
        "ip": client_ip(), "bytes": len(payload), "file": filename,
    })

    ok = mail_owner(
        "CODO PAY — إيصال تحويل",
        [
            "إيصال تحويل جديد من صفحة الدفع.",
            "",
            "الخدمة: %s%s" % (entry["service"], (" — " + entry["details"]) if entry["details"] else ""),
            "الكود: %s" % safe_code,
            "المطلوب دفعه دلوقتي: %s" % money(entry["now"]),
            "المبلغ الأساسي: %s" % money(entry["total"]),
            "الباقي: %s" % money(entry["rest"]),
            "",
            "رقم العميل: %s" % (phone or "مكتبش رقمه"),
            "الوقت: %s (القاهرة)" % now_text(),
            "IP: %s" % client_ip(),
            "",
            "الإيصال مرفق مع الرسالة.",
        ],
        attachment=(filename, mime, payload),
    )
    if not ok:
        return jsonify({"ok": False, "error": NOT_READY}), 503
    return jsonify({"ok": True})


@app.route("/api/pay/health", methods=["GET"])
def pay_health():
    return jsonify({
        "ok": True,
        "version": APP_VERSION,
        "codes": len(load_codes()),
        "store": KV.backend(),
        "mail": bool(cfg()["smtp_password"]),
        "vodafone": bool(cfg()["vodafone"]),
    })

# --------------------------------------------------------------------------- admin (the phone app)
@app.route("/api/pay/admin/ping", methods=["GET"])
def pay_admin_ping():
    gate = admin_gate()
    if gate:
        return gate
    return jsonify({"ok": True, "version": APP_VERSION, "store": KV.backend(),
                    "codes": len(load_codes())})


@app.route("/api/pay/admin/codes", methods=["GET"])
def pay_admin_codes():
    gate = admin_gate()
    if gate:
        return gate
    codes = load_codes()
    return jsonify({"ok": True, "store": KV.backend(), "codes": public_codes(codes)})


@app.route("/api/pay/admin/codes", methods=["POST"])
def pay_admin_codes_save():
    gate = admin_gate()
    if gate:
        return gate
    data = request.get_json(silent=True) or {}
    action = (data.get("action") or "save").strip()
    code = re.sub(r"\D", "", clean(data.get("code"), 12))
    if len(code) != 4:
        return jsonify({"ok": False, "error": "الكود لازم 4 أرقام."}), 400
    if KV.backend() == "none":
        return jsonify({"ok": False, "error": "مفيش مخزن متظبط على السيرفر (Supabase)."}), 503

    codes = load_codes()
    if action == "delete":
        codes.pop(code, None)
    else:
        current = codes.get(code) or {}
        total = number(data.get("total"), number(current.get("total"), 0))
        now = number(data.get("now"), number(current.get("now"), 0))
        rest = number(data.get("rest"), None if data.get("rest") not in ("", None) else None)
        if data.get("rest") in ("", None):
            rest = max(total - now, 0)
        codes[code] = {
            "service": clean(data.get("service") or current.get("service"), 120) or "خدمة كودو",
            "details": clean(data.get("details") or current.get("details"), 140),
            "total": total,
            "now": now,
            "rest": rest,
            "now_label": clean(current.get("now_label"), 40) or "المطلوب دلوقتي",
            "badge": clean(current.get("badge"), 40) or "دفعة مقدمة",
            "rest_note": clean(current.get("rest_note"), 200) or "الباقي بيتدفع بعد التسليم.",
        }
    if not save_codes(codes):
        return jsonify({"ok": False, "error": "مش قادر أكتب في المخزن."}), 503
    return jsonify({"ok": True, "codes": public_codes(load_codes())})


@app.route("/api/pay/events", methods=["GET"])
def pay_events():
    gate = admin_gate()
    if gate:
        return gate
    try:
        since = int(request.args.get("since") or 0)
    except Exception:
        since = 0
    try:
        blob = KV.get(EVENTS_KEY) or {}
    except Exception:
        blob = {}
    if not isinstance(blob, dict):
        blob = {}
    seq = int(blob.get("seq") or 0)
    items = [i for i in (blob.get("items") or [])
             if isinstance(i, dict) and int(i.get("seq") or 0) > since]
    return jsonify({"ok": True, "seq": seq, "events": items})
