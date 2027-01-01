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

import json
import os
import re
import smtplib
import time
import threading
from datetime import datetime, timezone, timedelta
from email.message import EmailMessage

import requests
from flask import Flask, jsonify, request

APP_VERSION = "2027-01-01-pay"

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

    # كود تجربة مؤقت — بيتشال بعد الاختبار
    "9999": {
        "service": "اختبار الصفحة — تجاهل",
        "details": "ده إيميل تجربة من بناء الصفحة، مش عميل",
        "total": 10,
        "now": 5,
        "rest": 5,
        "now_label": "نص المبلغ",
        "badge": "تجربة",
        "rest_note": "تجربة.",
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
    entry = PAY_CODES.get(code)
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


@app.route("/api/pay/request", methods=["POST"])
def pay_request():
    """Method 1: the customer's own Vodafone Cash number reaches the owner's inbox."""
    conf = cfg()
    if not conf["dry_run"] and not (conf["smtp_user"] and conf["smtp_password"]):
        return jsonify({"ok": False, "error": NOT_READY}), 503
    if not rate_limit("request", client_ip(), 8):
        return jsonify({"ok": False, "error": "بعتنالك طلبات كتير. جرّب بعد شوية أو كلّمنا واتساب."}), 429
    data = request.get_json(silent=True) or {}
    entry = find_code(data.get("code"))
    if not entry:
        return jsonify({"ok": False, "error": "الجلسة خلصت. اكتب الكود تاني."}), 400
    phone = normalize_phone(data.get("phone"))
    if phone is None:
        return jsonify({"ok": False, "error": "اكتب رقم موبايل مصري صح، زي 01012345678"}), 400
    if not phone:
        return jsonify({"ok": False, "error": "اكتب رقم فودافون كاش اللي هتحوّل منه."}), 400

    Store.remember("pay:req:%s" % time.strftime("%Y%m%d%H%M%S"), {
        "kind": "cash-request", "code": entry["code"], "service": entry["service"],
        "amount": entry["now"], "phone": phone, "at": now_text(), "ip": client_ip(),
    })

    ok = mail_owner(
        "CODO PAY — طلب دفع من رقم العميل",
        [
            "طلب دفع جديد من صفحة الدفع.",
            "",
            "الخدمة: %s%s" % (entry["service"], (" — " + entry["details"]) if entry["details"] else ""),
            "الكود: %s" % entry["code"],
            "المطلوب دفعه دلوقتي: %s" % money(entry["now"]),
            "المبلغ الأساسي: %s" % money(entry["total"]),
            "الباقي: %s" % money(entry["rest"]),
            "",
            "رقم فودافون كاش اللي العميل هيحوّل منه: %s" % phone,
            "الوقت: %s (القاهرة)" % now_text(),
            "IP: %s" % client_ip(),
        ],
    )
    if not ok:
        return jsonify({"ok": False, "error": NOT_READY}), 503
    return jsonify({"ok": True})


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
        "codes": len(PAY_CODES),
        "mail": bool(cfg()["smtp_password"]),
        "vodafone": bool(cfg()["vodafone"]),
    })
