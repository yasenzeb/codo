# -*- coding: utf-8 -*-
"""codo1 — orders API, Telegram bot and dashboard backend.

Storage: Upstash Redis REST (Vercel KV) when KV_REST_API_URL/KV_REST_API_TOKEN are set,
Supabase when SUPABASE_URL/SUPABASE_KEY are set, local JSON file for local development only.
On Vercel with no store configured the app refuses to take orders instead of writing to /tmp.
"""
import base64
import hashlib
import hmac
import html
import json
import os
import random
import re
import secrets
import smtplib
import sys
import threading
import time
from email.message import EmailMessage
from datetime import datetime, timedelta, timezone
from urllib.parse import quote, unquote, urlsplit

import requests
from flask import Flask, jsonify, make_response, request, send_from_directory

try:
    from api import voice_note
except ImportError:
    try:
        import voice_note
    except ImportError:
        voice_note = None

APP_VERSION = "2026-12-15-saas-core"

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024  # an order's voice file is pushed in by the admin

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)
ON_VERCEL = bool(os.environ.get("VERCEL"))
LOCAL_STORE_FILE = os.path.join("/tmp" if ON_VERCEL else ROOT_DIR, "local_store.json")

SESSION_COOKIE = "codo_admin"
SESSION_TTL = 12 * 3600

# The client's own identity: one cookie on the device that placed the order, so "my orders"
# needs no link. A browser keeps a cookie at most 400 days, so that is the ceiling.
CLIENT_COOKIE = "codo_client"
CLIENT_TTL = 400 * 24 * 3600
RECOVERY_TTL = 24 * 3600

# The email code: six digits, ten minutes, five tries, one new code at a time per device.
VERIFY_TTL = 10 * 60
VERIFY_ATTEMPTS = 5
VERIFY_RESEND_SECONDS = 60
VERIFY_MAIL_SUBJECT = "كود تأكيد الإيميل — codo"


# --------------------------------------------------------------------------- config
def load_config():
    return {
        "bot_token": (os.environ.get("TELEGRAM_BOT_TOKEN") or "").strip(),
        "chat_id": (os.environ.get("TELEGRAM_CHAT_ID") or "").strip(),
        "webhook_secret": (os.environ.get("TELEGRAM_WEBHOOK_SECRET") or "").strip(),
        "admin_password": os.environ.get("ADMIN_PASSWORD") or "",
        "vodafone_cash": (os.environ.get("VODAFONE_CASH_NUMBER") or "").strip(),
        "session_secret": os.environ.get("SESSION_SECRET") or "",
        # New-order notification mail. The password is an app password, env only, never the repo.
        "smtp_user": (os.environ.get("SMTP_USER") or "y2776970@gmail.com").strip(),
        "smtp_password": (os.environ.get("SMTP_APP_PASSWORD") or "").strip(),
        "notify_to": (os.environ.get("ORDER_NOTIFY_TO") or "y2776970@gmail.com").strip(),
    }


class StoreNotConfigured(RuntimeError):
    pass


# --------------------------------------------------------------------------- store
class Store:
    """Key/value store: KV (Upstash Redis REST) -> Supabase -> local JSON (dev only)."""

    @staticmethod
    def _kv():
        url = os.environ.get("KV_REST_API_URL") or os.environ.get("UPSTASH_REDIS_REST_URL")
        token = os.environ.get("KV_REST_API_TOKEN") or os.environ.get("UPSTASH_REDIS_REST_TOKEN")
        if url and token:
            return url.rstrip("/"), token
        return None

    @staticmethod
    def _supabase():
        url = os.environ.get("SUPABASE_URL")
        key = os.environ.get("SUPABASE_KEY")
        if url and key:
            return url.rstrip("/"), key
        return None

    @staticmethod
    def backend():
        if Store._kv():
            return "kv"
        if Store._supabase():
            return "supabase"
        if ON_VERCEL:
            return "none"
        return "local"

    @staticmethod
    def configured():
        return Store.backend() != "none"

    @staticmethod
    def set_nx(key, value):
        """Create a key only if it is absent; True when this call created it.

        One-shot actions (a payment approval) are arbitrated by this insert: whoever
        creates the key first owns the action, so a second press or a racing write
        cannot repeat or lose it.
        """
        backend = Store.backend()
        raw = json.dumps(value, ensure_ascii=False)
        if backend == "kv":
            return Store._kv_cmd("SET", key, raw, "NX") == "OK"
        if backend == "supabase":
            res = Store._supabase_request(
                "POST", "?on_conflict=key",
                {"key": key, "value": raw},
                prefer="resolution=ignore-duplicates,return=representation",
            )
            try:
                return bool(res.json())
            except Exception:
                return False
        if backend == "local":
            data = Store._local_read()
            if key in data:
                return False
            data[key] = raw
            Store._local_write(data)
            return True
        raise StoreNotConfigured("none")

    # -- redis rest -------------------------------------------------------
    @staticmethod
    def _kv_cmd(*args):
        kv = Store._kv()
        if not kv:
            raise StoreNotConfigured("kv")
        url, token = kv
        res = requests.post(
            url,
            headers={"Authorization": "Bearer %s" % token, "Content-Type": "application/json"},
            json=[str(a) for a in args],
            timeout=8,
        )
        if res.status_code >= 400:
            raise RuntimeError("kv http %s" % res.status_code)
        return res.json().get("result")

    # -- supabase ---------------------------------------------------------
    @staticmethod
    def _supabase_request(method, path, payload=None, prefer=None):
        sb = Store._supabase()
        if not sb:
            raise StoreNotConfigured("supabase")
        url, key = sb
        headers = {
            "apikey": key,
            "Authorization": "Bearer %s" % key,
            "Content-Type": "application/json",
        }
        if prefer:
            headers["Prefer"] = prefer
        res = requests.request(method, "%s/rest/v1/codo_kv%s" % (url, path), json=payload, headers=headers, timeout=8)
        if res.status_code >= 400:
            raise RuntimeError("supabase http %s" % res.status_code)
        return res

    # -- local (dev) ------------------------------------------------------
    @staticmethod
    def _local_read():
        try:
            with open(LOCAL_STORE_FILE, "r", encoding="utf-8") as fh:
                data = json.load(fh)
            return data if isinstance(data, dict) else {}
        except Exception:
            return {}

    @staticmethod
    def _local_write(data):
        with open(LOCAL_STORE_FILE, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False)

    # -- public api -------------------------------------------------------
    @staticmethod
    def get(key):
        backend = Store.backend()
        if backend == "kv":
            raw = Store._kv_cmd("GET", key)
        elif backend == "supabase":
            res = Store._supabase_request("GET", "?key=eq.%s&select=value" % quote(str(key), safe=""))
            rows = res.json() or []
            raw = rows[0]["value"] if rows else None
            if isinstance(raw, str):
                try:
                    return json.loads(raw)
                except Exception:
                    return raw
            return raw
        elif backend == "local":
            raw = Store._local_read().get(key)
        else:
            raise StoreNotConfigured("none")
        if raw is None:
            return None
        try:
            return json.loads(raw)
        except Exception:
            return raw

    @staticmethod
    def set(key, value, ttl=None):
        backend = Store.backend()
        raw = json.dumps(value, ensure_ascii=False)
        if backend == "kv":
            Store._kv_cmd("SET", key, raw)
            if ttl:
                Store._kv_cmd("EXPIRE", key, int(ttl))
        elif backend == "supabase":
            Store._supabase_request("POST", "", {"key": key, "value": raw}, prefer="resolution=merge-duplicates")
        elif backend == "local":
            data = Store._local_read()
            data[key] = raw
            Store._local_write(data)
        else:
            raise StoreNotConfigured("none")
        return True

    @staticmethod
    def delete(key):
        backend = Store.backend()
        if backend == "kv":
            Store._kv_cmd("DEL", key)
        elif backend == "supabase":
            Store._supabase_request("DELETE", "?key=eq.%s" % quote(str(key), safe=""))
        elif backend == "local":
            data = Store._local_read()
            if key in data:
                del data[key]
                Store._local_write(data)
        else:
            raise StoreNotConfigured("none")

    @staticmethod
    def incr(key):
        backend = Store.backend()
        if backend == "kv":
            return int(Store._kv_cmd("INCR", key) or 0)
        current = Store.get(key) or 0
        try:
            current = int(current)
        except Exception:
            current = 0
        current += 1
        Store.set(key, current)
        return current

    @staticmethod
    def expire(key, seconds):
        if Store.backend() == "kv":
            Store._kv_cmd("EXPIRE", key, int(seconds))


def slugify(text):
    """ASCII slug for order ids and lookups. Arabic names fall back to a short hash."""
    raw = (text or "").lower().strip()
    text = re.sub(r"\s+", "-", raw)
    text = re.sub(r"[^a-z0-9\-]", "", text).strip("-")
    text = re.sub(r"-{2,}", "-", text)
    if not text:
        text = "shop-" + hashlib.md5(raw.encode("utf-8")).hexdigest()[:6]
    return text[:24]


class DB:
    """Orders and bot state on top of Store. Same method names the bot code already uses."""

    @staticmethod
    def order_ids():
        ids = Store.get("order_ids") or []
        return ids if isinstance(ids, list) else []

    @staticmethod
    def get_order(order_id):
        return Store.get("order:%s" % order_id)

    @staticmethod
    def save_order(order_id, order_data):
        Store.set("order:%s" % order_id, order_data)
        ids = DB.order_ids()
        if order_id not in ids:
            ids.append(order_id)
            Store.set("order_ids", ids)

    @staticmethod
    def delete_order(order_id):
        order = DB.get_order(order_id)
        Store.delete("order:%s" % order_id)
        ids = DB.order_ids()
        if order_id in ids:
            ids.remove(order_id)
            Store.set("order_ids", ids)

    @staticmethod
    def next_counter():
        return Store.incr("order_counter")

    @staticmethod
    def save_pending_action(chat_id, action_data):
        Store.set("pending:%s" % chat_id, action_data, ttl=6 * 3600)

    @staticmethod
    def get_pending_action(chat_id):
        return Store.get("pending:%s" % chat_id)

    @staticmethod
    def delete_pending_action(chat_id):
        Store.delete("pending:%s" % chat_id)

    # kept for older call sites
    @staticmethod
    def _load_local_orders():
        return {}

    @staticmethod
    def _supabase_url():
        return None


# --------------------------------------------------------------------------- auth
def _session_key():
    cfg = load_config()
    key = cfg["session_secret"] or cfg["admin_password"]
    return key.encode("utf-8") if key else b""


def _sign(payload):
    key = _session_key()
    if not key:
        return ""
    return hmac.new(key, payload.encode("utf-8"), hashlib.sha256).hexdigest()


def make_session():
    exp = str(int(time.time()) + SESSION_TTL)
    return "%s.%s" % (exp, _sign(exp))


def session_valid(token):
    if not token or "." not in token:
        return False
    exp, sig = token.rsplit(".", 1)
    if not exp.isdigit() or int(exp) < time.time():
        return False
    expected = _sign(exp)
    return bool(expected) and hmac.compare_digest(sig, expected)


def auth_configured():
    return bool(load_config()["admin_password"])


def is_admin():
    return session_valid(request.cookies.get(SESSION_COOKIE, ""))


def require_admin():
    if not auth_configured():
        return jsonify({"ok": False, "error": "Dashboard login is not configured (ADMIN_PASSWORD)."}), 503
    if not is_admin():
        return jsonify({"ok": False, "error": "Unauthorized"}), 401
    return None


def make_client_value(client_id):
    """The cookie value: the identity, signed so a made-up one cannot pass."""
    signature = _sign("client:%s" % client_id)
    return "%s.%s" % (client_id, signature) if signature else ""


def read_client_value(value):
    """The identity in a cookie value, or empty when it is missing or not ours."""
    if not value or "." not in value:
        return ""
    client_id, signature = value.rsplit(".", 1)
    if not re.match(r"^[A-Za-z0-9_\-]{16,60}$", client_id):
        return ""
    expected = _sign("client:%s" % client_id)
    if not expected or not hmac.compare_digest(signature, expected):
        return ""
    return client_id


def current_client_id():
    return read_client_value(request.cookies.get(CLIENT_COOKIE, ""))


def set_client_cookie(resp, client_id):
    resp.set_cookie(
        CLIENT_COOKIE, make_client_value(client_id), max_age=CLIENT_TTL,
        httponly=True, secure=ON_VERCEL, samesite="Lax", path="/",
    )
    return resp


def _client_index_key(client_id):
    return "client:%s" % client_id


def _email_index_key(email):
    return "email:%s" % (email or "").strip().lower()


def _index_ids(key):
    try:
        stored = Store.get(key) or {}
    except StoreNotConfigured:
        return []
    ids = stored.get("orders") if isinstance(stored, dict) else None
    return [i for i in ids if isinstance(i, str)] if isinstance(ids, list) else []


def client_order_ids(client_id):
    return _index_ids(_client_index_key(client_id)) if client_id else []


def email_order_ids(email):
    return _index_ids(_email_index_key(email)) if email else []


def _append_index(key, order_id):
    ids = _index_ids(key)
    if order_id in ids:
        return
    ids.append(order_id)
    Store.set(key, {"orders": ids[-200:], "updated_at": time.strftime("%Y-%m-%d %H:%M:%S")})


def _drop_from_index(key, order_id):
    ids = _index_ids(key)
    if order_id not in ids:
        return
    ids.remove(order_id)
    Store.set(key, {"orders": ids[-200:] if ids else [], "updated_at": time.strftime("%Y-%m-%d %H:%M:%S")})


def remember_order(order_id, order):
    """Keep the order reachable from the device that placed it, and from its email."""
    client_id = order.get("client_id")
    try:
        if client_id:
            _append_index(_client_index_key(client_id), order_id)
        email = (order.get("email") or "").strip().lower()
        if email:
            _append_index(_email_index_key(email), order_id)
    except Exception:
        pass


def forget_order(order_id, order):
    try:
        if order.get("client_id"):
            _drop_from_index(_client_index_key(order["client_id"]), order_id)
        email = (order.get("email") or "").strip().lower()
        if email:
            _drop_from_index(_email_index_key(email), order_id)
    except Exception:
        pass


def bind_order_to_client(order_id, client_id):
    """Give this device's identity the order, so its own cookie opens the dashboard."""
    order = DB.get_order(order_id)
    if not order:
        return None
    if order.get("client_id") != client_id:
        order["client_id"] = client_id
        try:
            DB.save_order(order_id, order)
        except Exception:
            pass
    return order


def make_recovery_token(email):
    """A link that lets the email's owner open their orders for a day."""
    stamp = int(time.time()) + RECOVERY_TTL
    payload = "%s|%d" % ((email or "").strip().lower(), stamp)
    raw = base64.urlsafe_b64encode(payload.encode("utf-8")).decode("ascii").rstrip("=")
    return "%s.%s" % (raw, _sign("recover:%s" % raw))


def read_recovery_token(token):
    """The email a recovery link stands for, or empty when it is wrong or expired."""
    if not token or "." not in token:
        return ""
    raw, signature = token.rsplit(".", 1)
    expected = _sign("recover:%s" % raw)
    if not expected or not hmac.compare_digest(signature, expected):
        return ""
    try:
        padded = raw + "=" * (-len(raw) % 4)
        payload = base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8")
        email, stamp = payload.rsplit("|", 1)
        if int(stamp) < time.time():
            return ""
        return email.strip().lower()
    except Exception:
        return ""


def _verify_key(client_id):
    return "verify:%s" % client_id


def _email_ok_key(email):
    return "email_ok:%s" % (email or "").strip().lower()


def _code_hash(code, email):
    """The code is never stored raw: only this HMAC of it, keyed by the site secret."""
    key = _session_key() or b"codo"
    payload = "%s|%s" % ((email or "").strip().lower(), str(code or ""))
    return hmac.new(key, payload.encode("utf-8"), hashlib.sha256).hexdigest()


def new_verification_code():
    return "%06d" % secrets.randbelow(1000000)


def email_is_verified(email):
    email = (email or "").strip().lower()
    if not email:
        return False
    try:
        return bool(Store.get(_email_ok_key(email)))
    except StoreNotConfigured:
        return False


def bind_email_orders_to_client(email, client_id):
    """Give this device every order that was placed with that email."""
    bound = 0
    for order_id in email_order_ids(email):
        if bind_order_to_client(order_id, client_id):
            bound += 1
        try:
            _append_index(_client_index_key(client_id), order_id)
        except Exception:
            pass
    return bound


def send_code_email(email, code, order):
    """The customer's code, from codo's own Gmail. Best effort: the order never waits on it."""
    cfg = load_config()
    if not (cfg["smtp_user"] and cfg["smtp_password"]):
        return False
    mail = EmailMessage()
    mail["Subject"] = VERIFY_MAIL_SUBJECT
    mail["From"] = cfg["smtp_user"]
    mail["To"] = email
    mail.set_content("\n".join([
        "كود تأكيد إيميلك عند codo:",
        "",
        "    %s" % code,
        "",
        "الكود شغال ١٠ دقايق من دلوقتي.",
        "اكتبه في صفحة الطلب أو في لوحة طلبك وهنعرف إن الإيميل بتاعك إنت.",
        "",
        "طلب: %s — %s" % (order.get("business_name", ""), order.get("id", "")),
        "",
        "لو مش إنت اللي عملت الطلب، اتجاهل الإيميل ده وخلاص.",
        "",
        "codo",
    ]))
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=6) as server:
            server.login(cfg["smtp_user"], cfg["smtp_password"])
            server.send_message(mail)
        return True
    except Exception as exc:
        app.logger.warning("code email failed: %s", type(exc).__name__)
        return False


def issue_verification_code(order, client_id, reuse=True):
    """Mail a fresh code for this order's email to this device.

    Returns (sent, retry_after_seconds, reason). A new code replaces the old one, so a
    code that was mailed earlier can never be used after a resend. When the same device
    places a second order with the same address, the code already in that inbox is still
    the right one, so it is reused instead of mailing a twin.
    """
    email = (order.get("email") or "").strip().lower()
    if not email:
        return False, 0, "no_email"
    if not client_id:
        return False, 0, "no_device"
    try:
        record = Store.get(_verify_key(client_id)) or {}
    except StoreNotConfigured:
        return False, 0, "no_store"
    same_email = record.get("email") == email
    if reuse and same_email and int(record.get("exp") or 0) > time.time():
        wait = int(VERIFY_RESEND_SECONDS - (time.time() - float(record.get("sent_at") or 0)))
        return True, max(0, wait), "reused"
    if same_email:
        wait = int(VERIFY_RESEND_SECONDS - (time.time() - float(record.get("sent_at") or 0)))
        if wait > 0:
            return False, wait, "wait"
    if not rate_limit("code-mail", email, 3, 3600):
        return False, 600, "email_limit"
    if not rate_limit("code-ip", client_ip(), 10, 3600):
        return False, 600, "ip_limit"

    code = new_verification_code()
    try:
        Store.set(_verify_key(client_id), {
            "email": email,
            "hash": _code_hash(code, email),
            "exp": int(time.time()) + VERIFY_TTL,
            "attempts": 0,
            "sent_at": time.time(),
            "order_id": order.get("id", ""),
        }, ttl=VERIFY_TTL + 600)
    except Exception:
        return False, 0, "no_store"
    sent = send_code_email(email, code, order)
    return sent, 0, ("sent" if sent else "mail_failed")


ADMIN_KEY_HEADER = "X-Codo-Admin-Key"


def admin_key_ok():
    """Admin authority for API callers: the session cookie, or ADMIN_PASSWORD as a key.

    The order watcher answers a client's chat from outside the browser, so it needs a
    header it can send. It is the same secret the login form takes, compared in constant
    time, and a wrong key is counted like a failed login so it cannot be guessed at speed.
    """
    if not auth_configured():
        return False
    if is_admin():
        return True
    provided = (request.headers.get(ADMIN_KEY_HEADER) or "").strip()
    if not provided:
        auth = (request.headers.get("Authorization") or "").strip()
        if auth.lower().startswith("bearer "):
            provided = auth[7:].strip()
    if not provided:
        return False
    ip = client_ip()
    if store_failures_count("fail:key:%s" % ip) >= 8:
        return False
    if hmac.compare_digest(provided.encode("utf-8"), load_config()["admin_password"].encode("utf-8")):
        return True
    store_failures("fail:key:%s" % ip, 8)
    return False


_login_hits = {}
_login_lock = threading.Lock()


def login_allowed(ip):
    if store_failures_count("fail:login:%s" % ip) >= 8:
        return False
    now = time.time()
    with _login_lock:
        hits = [t for t in _login_hits.get(ip, []) if now - t < 600]
        _login_hits[ip] = hits
        return len(hits) < 8


def store_failures(key, limit, window=600):
    """Count a failure in the shared store. Returns True when the caller is over the limit."""
    try:
        if Store.configured():
            state = Store.get(key) or {}
            if time.time() - float(state.get("t") or 0) > window:
                state = {"n": 0, "t": time.time()}
            state["n"] = int(state.get("n") or 0) + 1
            state["t"] = state.get("t") or time.time()
            Store.set(key, state, ttl=window)
            return state["n"] > limit
    except Exception:
        pass
    return False


def store_failures_count(key):
    try:
        if Store.configured():
            state = Store.get(key) or {}
            if time.time() - float(state.get("t") or 0) <= 600:
                return int(state.get("n") or 0)
    except Exception:
        pass
    return 0


def note_login_failure(ip):
    with _login_lock:
        _login_hits.setdefault(ip, []).append(time.time())
    store_failures("fail:login:%s" % ip, 8)


# --------------------------------------------------------------------------- rate limit
_local_hits = {}
_local_lock = threading.Lock()


def client_ip():
    fwd = request.headers.get("X-Forwarded-For", "")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.remote_addr or "unknown"


def rate_limit(bucket, key, limit, window):
    """True when the caller is still under the limit."""
    if Store.configured():
        try:
            slot = "%s:%s:%d" % (bucket, key, int(time.time()) // window)
            count = Store.incr("rl:%s" % slot)
            if count == 1:
                Store.expire("rl:%s" % slot, window * 2)
            return count <= limit
        except Exception:
            pass
    now = time.time()
    slot = "%s:%s" % (bucket, key)
    with _local_lock:
        hits = [t for t in _local_hits.get(slot, []) if now - t < window]
        _local_hits[slot] = hits
        if len(hits) >= limit:
            return False
        hits.append(now)
        return True


# --------------------------------------------------------------------------- validation
def clean(value, max_len):
    if value is None:
        return ""
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", str(value)).strip()
    return text[:max_len]


EGYPT_PHONE = re.compile(r"^(\+?2?01[0125]\d{8})$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$")


def parse_order_payload(data):
    """Validate the public order form. Returns (payload, error)."""
    if not isinstance(data, dict):
        return None, "Invalid request body"

    business_name = clean(data.get("business_name"), 120)
    if len(business_name) < 2:
        return None, "Business name is required"
    customer_name = clean(data.get("customer_name"), 60)
    if len(customer_name) < 2:
        return None, "Your name is required"
    # The brief is the one thing the analysis is built from. It may arrive typed now and
    # as audio in a second request (brief_audio_planned), so a spoken-only order is valid.
    project_description = clean(data.get("project_description"), 6000)
    brief_planned = bool(data.get("brief_audio_planned"))
    if len(project_description) < 20 and not brief_planned:
        return None, "Project brief is required: write it or record it"
    phone = clean(data.get("phone"), 20).replace(" ", "")
    if not EGYPT_PHONE.match(phone):
        return None, "Invalid Egyptian phone number. Please enter a valid number (e.g. 010xxxxxxxx)"
    # The email is how the order is found again and how the customer proves it is theirs,
    # so it is required now: a clear Arabic line instead of a silently anonymous order.
    email = clean(data.get("email"), 120)
    if not email:
        return None, "الإيميل مطلوب: عشان نقدر نرجّعلك طلبك في أي وقت، وتبعتلك كود تأكيد."
    if not EMAIL_RE.match(email):
        return None, "الإيميل شكله مش مظبوط. اكتبه صح زي name@domain.com"

    socials_in = data.get("socials") if isinstance(data.get("socials"), dict) else {}
    socials = {
        key: clean(socials_in.get(key), 200)
        for key in ("instagram", "tiktok", "facebook")
        if clean(socials_in.get(key), 200)
    }

    answers_in = data.get("answers") if isinstance(data.get("answers"), list) else []
    answers = []
    for item in answers_in[:12]:
        if not isinstance(item, dict):
            continue
        answers.append({
            "question": clean(item.get("question"), 200),
            "answer": clean(item.get("answer"), 500),
        })

    payload = {
        "business_name": business_name,
        "customer_name": customer_name,
        "business_type": clean(data.get("business_type"), 80),
        "business_type_ar": clean(data.get("business_type_ar"), 80),
        "phone": phone,
        "email": email,
        "socials": socials,
        "answers": answers,
        "project_description": project_description,
        "brief_audio": None,
        "budget_range": clean(data.get("budget_range"), 80),
        "target_audience": clean(data.get("target_audience"), 200),
        "competitors": clean(data.get("competitors"), 500),
        "preferred_colors": clean(data.get("preferred_colors"), 120),
        "has_existing_website": bool(data.get("has_existing_website")),
        "existing_website_url": clean(data.get("existing_website_url"), 300),
    }
    return payload, None


# --------------------------------------------------------------------------- static (local dev)
ALLOWED_EXTENSIONS = {".html", ".css", ".js", ".png", ".jpg", ".jpeg", ".gif", ".ico", ".svg", ".webp", ".woff2", ".ttf"}


@app.route("/")
def serve_root():
    return send_from_directory(ROOT_DIR, "index.html")


@app.route("/<path:path>")
def serve_static(path):
    safe_path = os.path.normpath(path)
    if safe_path.startswith("..") or safe_path.startswith("/") or safe_path.startswith("api"):
        return jsonify({"ok": False, "error": "Access denied"}), 403
    ext = os.path.splitext(safe_path)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return jsonify({"ok": False, "error": "File type not allowed"}), 403
    return send_from_directory(ROOT_DIR, safe_path)


# --------------------------------------------------------------------------- public api
@app.route("/api/health", methods=["GET"])
def health():
    cfg = load_config()
    return jsonify({
        "ok": True,
        "version": APP_VERSION,
        "storage": Store.backend(),
        "storage_ready": Store.configured(),
        "telegram": bool(cfg["bot_token"] and cfg["chat_id"]),
        "webhook_secret": bool(cfg["webhook_secret"]),
        "dashboard_auth": auth_configured(),
    })


@app.route("/api/config", methods=["GET"])
def get_config_api():
    cfg = load_config()
    return jsonify({
        "bot_configured": bool(cfg["bot_token"] and cfg["chat_id"]),
        "storage": Store.backend(),
        "storage_ready": Store.configured(),
        "orders_open": Store.configured(),
    })


@app.route("/api/admin/session", methods=["GET"])
def admin_session():
    return jsonify({"ok": True, "authenticated": is_admin(), "configured": auth_configured()})


@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    if not auth_configured():
        return jsonify({"ok": False, "error": "Dashboard login is not configured (ADMIN_PASSWORD)."}), 503
    ip = client_ip()
    if not login_allowed(ip):
        return jsonify({"ok": False, "error": "Too many attempts. Try again later."}), 429
    data = request.get_json(silent=True) or {}
    password = str(data.get("password") or "")
    if not hmac.compare_digest(password.encode("utf-8"), load_config()["admin_password"].encode("utf-8")):
        note_login_failure(ip)
        return jsonify({"ok": False, "error": "Wrong password"}), 401
    resp = make_response(jsonify({"ok": True}))
    resp.set_cookie(SESSION_COOKIE, make_session(), max_age=SESSION_TTL, httponly=True, secure=True, samesite="Lax", path="/")
    # Whoever can log in here is the owner: this device's visits are not counted.
    login_device = read_client_value(request.cookies.get(CLIENT_COOKIE, ""))
    if login_device:
        try:
            Store.set("vskip:%s" % login_device, 1)
        except Exception:
            pass
    return resp


@app.route("/api/admin/logout", methods=["POST"])
def admin_logout():
    resp = make_response(jsonify({"ok": True}))
    resp.delete_cookie(SESSION_COOKIE, path="/")
    return resp


@app.route("/api/admin/orders", methods=["GET"])
def admin_orders():
    blocked = require_admin()
    if blocked:
        return blocked
    try:
        ids = DB.order_ids()
    except StoreNotConfigured:
        return jsonify({"ok": False, "error": "Storage is not configured"}), 503
    rows = []
    for order_id in reversed(ids[-100:]):
        order = DB.get_order(order_id) or {}
        rows.append({
            "id": order_id,
            "business_name": order.get("business_name", ""),
            "business_type": order.get("business_type", ""),
            "phone": order.get("phone", ""),
            "email": order.get("email", ""),
            "status": order.get("status", ""),
            "has_analysis": bool(order.get("analysis")),
            "has_draft": bool(order.get("analysis_draft")),
            "analysis_updated_at": order.get("analysis_updated_at"),
            "payment_status": order.get("payment_status", ""),
            "created_at": order.get("created_at", ""),
        })
    return jsonify({"ok": True, "orders": rows})


@app.route("/api/admin/test-telegram", methods=["POST"])
def admin_test_telegram():
    blocked = require_admin()
    if blocked:
        return blocked
    cfg = load_config()
    if not cfg["bot_token"] or not cfg["chat_id"]:
        return jsonify({"ok": False, "error": "bot token or chat id missing"}), 400
    text = "اختبار من codo: إشعار الطلبات بيوصل هنا. / Test notification from codo."
    try:
        res = requests.post("https://api.telegram.org/bot%s/sendMessage" % cfg["bot_token"],
                            json={"chat_id": cfg["chat_id"], "text": text}, timeout=10)
        data = res.json()
    except Exception as exc:
        return jsonify({"ok": False, "error": "telegram unreachable: %s" % type(exc).__name__}), 502
    result = data.get("result") or {}
    return jsonify({"ok": bool(data.get("ok")), "chat_id": str(result.get("chat", {}).get("id", "")),
                    "message_id": result.get("message_id"), "text": result.get("text"),
                    "error": (data.get("description") if not data.get("ok") else None)})


@app.route("/api/setup-webhook", methods=["POST"])
def setup_webhook_api():
    blocked = require_admin()
    if blocked:
        return blocked
    cfg = load_config()
    if not cfg["bot_token"]:
        return jsonify({"ok": False, "error": "TELEGRAM_BOT_TOKEN is not set"}), 400
    if not cfg["webhook_secret"]:
        return jsonify({"ok": False, "error": "TELEGRAM_WEBHOOK_SECRET is not set"}), 400
    base = (os.environ.get("PUBLIC_BASE_URL") or "").strip().rstrip("/")
    if not base:
        return jsonify({"ok": False, "error": "PUBLIC_BASE_URL is not set"}), 400
    return jsonify(set_telegram_webhook("%s/api/telegram-webhook" % base))


@app.route("/api/admin/bot-info", methods=["GET"])
def bot_info_api():
    blocked = require_admin()
    if blocked:
        return blocked
    cfg = load_config()
    if not cfg["bot_token"]:
        return jsonify({"ok": False, "error": "TELEGRAM_BOT_TOKEN is not set"}), 400
    try:
        res = requests.get("https://api.telegram.org/bot%s/getMe" % cfg["bot_token"], timeout=8)
        data = res.json()
    except Exception:
        return jsonify({"ok": False, "error": "telegram unreachable"}), 502
    info = data.get("result") or {}
    last_chat = None
    try:
        last_chat = Store.get("last_chat_id") if Store.configured() else None
    except Exception:
        last_chat = None
    return jsonify({"ok": bool(data.get("ok")), "username": info.get("username"),
                    "name": info.get("first_name"), "last_chat_id": last_chat})


@app.route("/api/submit-order", methods=["POST"])
def submit_order():
    if not Store.configured():
        return jsonify({
            "ok": False,
            "error": "استقبال الطلبات متوقف مؤقتاً: قاعدة بيانات الطلبات غير مربوطة. كلّمنا على واتساب وهنسجّل طلبك.",
            "error_en": "Orders are temporarily unavailable: no order database is connected.",
        }), 503
    if not rate_limit("submit", client_ip(), 5, 60) or not rate_limit("submit-hour", client_ip(), 20, 3600):
        return jsonify({"ok": False, "error": "Too many submissions. Please try again later."}), 429

    data = request.get_json(silent=True)
    payload, error = parse_order_payload(data)
    if error:
        return jsonify({"ok": False, "error": error}), 400

    order_id = secrets.token_urlsafe(9)
    access_token = secrets.token_urlsafe(24)
    pickup_code = secrets.token_urlsafe(6)

    client_id = current_client_id() or secrets.token_urlsafe(24)

    order = dict(payload)
    order.update({
        "id": order_id,
        "access_token": access_token,
        "client_id": client_id,
        "pickup_code": pickup_code,
        "status": "pending_analysis",
        "payment_status": "unpaid",
        "cost": "لم تحدد بعد",
        "developer": "لم يحدد بعد",
        "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "analysis": None,
        "analysis_draft": None,
        "analysis_updated_at": None,
        "voice": None,
        "user_chat_id": None,
    })

    DB.save_order(order_id, order)
    remember_order(order_id, order)

    # The code goes out with the order saved already: a mail problem can never cost the
    # customer their order, and they can ask for another code from the dashboard.
    code_sent, retry_after, code_reason = issue_verification_code(order, client_id)

    # The mail is the watcher's trigger. It never blocks the customer: any failure is
    # swallowed, the order stays, and the admin record says whether it went out.
    order["notified"] = send_order_email(order)
    try:
        DB.save_order(order_id, order)
    except Exception:
        pass

    send_telegram_notification(order)

    response = jsonify({
        "ok": True,
        "order_id": order_id,
        "pickup_code": pickup_code,
        "dashboard_url": "/dashboard.html?order=%s&t=%s" % (order_id, access_token),
        "verify": {"sent": bool(code_sent),
                   "retry_after": retry_after or (VERIFY_RESEND_SECONDS if code_sent else 0),
                   "reason": code_reason},
    })
    # From now on this device is the customer: the same browser opens the order with no
    # link at all, and "my orders" lists what it placed.
    return set_client_cookie(response, client_id)


def order_for_reader(order_id):
    """Who may read one order: an admin, the link's own token, or the device that placed it.

    The device case is the customer's own cookie: it needs no link and no typed identifier,
    and it only ever opens orders that were placed from that same browser.
    """
    if is_admin():
        return DB.get_order(order_id)
    order = DB.get_order(order_id)
    if not order:
        return None
    token = request.args.get("t", "")
    if token and hmac.compare_digest(token, str(order.get("access_token", ""))):
        return order
    client_id = current_client_id()
    if client_id and order.get("client_id") == client_id:
        return order
    return None


CUSTOMER_FIELDS = (
    "id", "business_name", "customer_name", "business_type", "phone", "email", "socials",
    "project_description", "budget_range", "target_audience", "competitors",
    "preferred_colors", "has_existing_website", "existing_website_url",
    "status", "payment_status", "created_at", "analysis", "analysis_updated_at",
    "voice", "brief_audio",
)
UNQUOTED_COST = "لم تحدد بعد"


def customer_order_view(order):
    """The fields a customer may read through their own dashboard link, and nothing else."""
    view = {k: order.get(k) for k in CUSTOMER_FIELDS if k in order}
    # The voice note's metadata only: the audio itself never travels in this payload.
    voice = view.get("voice")
    if isinstance(voice, dict):
        view["voice"] = {k: v for k, v in voice.items() if k != "data"}
    else:
        view["voice"] = None
    # The analysis belongs to the customer once it exists: approving the order must
    # not take away the thing they were reading.
    if not view.get("analysis"):
        view["analysis"] = None
    view["payment_status"] = order_payment_status(order)
    view["email_verified"] = email_is_verified(order.get("email"))
    cost = str(order.get("cost") or "").strip()
    if cost and cost != UNQUOTED_COST:
        view["cost"] = cost
    return view


@app.route("/api/order/<order_id>", methods=["GET"])
def get_order(order_id):
    if not re.match(r"^[A-Za-z0-9_\-]{4,80}$", order_id or ""):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    order = order_for_reader(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404
    if is_admin():
        view = dict(order)
        view["email_verified"] = email_is_verified(order.get("email"))
        return jsonify({"ok": True, "order": view, "viewer": "admin"})
    # The dashboard opens only for a confirmed email. Until then the customer gets just
    # what the code screen needs, so nothing of the order is readable before verifying.
    if not email_is_verified(order.get("email")):
        return jsonify({"ok": True, "viewer": "customer", "order": {
            "id": order.get("id", ""),
            "business_name": order.get("business_name", ""),
            "customer_name": order.get("customer_name", ""),
            "email": order.get("email", ""),
            "created_at": order.get("created_at", ""),
            "status": order.get("status", ""),
            "email_verified": False,
        }})
    return jsonify({"ok": True, "order": customer_order_view(order), "viewer": "customer"})


# --------------------------------------------------------------------------- my orders
# The customer's own list of orders. The cookie is the identity: no phone number, no order
# id and no email opens anyone else's orders. Losing the cookie is covered by an email link
# that lasts a day, and opening that link binds the device again.
def my_order_summary(order):
    return {
        "id": order.get("id", ""),
        "business_name": order.get("business_name", ""),
        "status": order.get("status", ""),
        "created_at": order.get("created_at", ""),
        "payment_status": order_payment_status(order),
        "has_analysis": bool(order.get("analysis")),
        "has_voice": bool(order.get("voice")),
        "url": "/dashboard.html?order=%s" % order.get("id", ""),
    }


def my_orders_payload(ids):
    rows = []
    for order_id in reversed(ids[-50:]):
        order = DB.get_order(order_id)
        if order:
            rows.append(my_order_summary(order))
    return rows


@app.route("/api/my/orders", methods=["GET"])
def my_orders():
    """What this device placed. A recovery link stands in for the cookie, once."""
    if not Store.configured():
        return jsonify({"ok": False, "error": "Storage is not configured"}), 503

    recovery_email = read_recovery_token(request.args.get("k", ""))
    if recovery_email:
        ids = email_order_ids(recovery_email)
        client_id = current_client_id() or secrets.token_urlsafe(24)
        for order_id in ids:
            bind_order_to_client(order_id, client_id)
            try:
                _append_index(_client_index_key(client_id), order_id)
            except Exception:
                pass
        response = jsonify({"ok": True, "orders": my_orders_payload(ids), "recovered": True})
        return set_client_cookie(response, client_id)

    client_id = current_client_id()
    if not client_id:
        return jsonify({"ok": True, "orders": [], "known": False})
    return jsonify({"ok": True, "orders": my_orders_payload(client_order_ids(client_id)), "known": True})


RECOVERY_MAIL_SUBJECT = "CODO MY ORDERS"


def recovery_mail_body(email, count):
    base = (os.environ.get("PUBLIC_BASE_URL") or "https://codo1.vercel.app").rstrip("/")
    link = "%s/myorders.html?k=%s" % (base, make_recovery_token(email))
    return "\n".join([
        "عندك %d طلب عند كودو." % count,
        "",
        "افتح اللينك ده على الموبايل أو الكمبيوتر اللي عايز تشوف عليه طلباتك:",
        link,
        "",
        "اللينك شغال ٢٤ ساعة من دلوقتي، وأول ما تفتحه الجهاز بيفضل مربوط بطلباتك.",
        "لو مش إنت اللي طلبت اللينك ده، اتجاهل الإيميل وخلاص.",
        "",
        "codo",
    ])


def send_recovery_email(email, count):
    """The one mail the site sends to a customer. Best effort, never blocks the answer."""
    cfg = load_config()
    if not (cfg["smtp_user"] and cfg["smtp_password"]):
        return False
    mail = EmailMessage()
    mail["Subject"] = RECOVERY_MAIL_SUBJECT
    mail["From"] = cfg["smtp_user"]
    mail["To"] = email
    mail.set_content(recovery_mail_body(email, count))
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=6) as server:
            server.login(cfg["smtp_user"], cfg["smtp_password"])
            server.send_message(mail)
        return True
    except Exception as exc:
        app.logger.warning("recovery email failed: %s", type(exc).__name__)
        return False


@app.route("/api/my/recover", methods=["POST"])
def my_recover():
    """Mail a link to the address that was written on an order. Never says whether it did."""
    if not Store.configured():
        return jsonify({"ok": False, "error": "Storage is not configured"}), 503
    data = request.get_json(silent=True) or {}
    email = clean(data.get("email"), 120).strip().lower()
    if not EMAIL_RE.match(email):
        return jsonify({"ok": False, "error": "bad_email"}), 400
    if not rate_limit("recover", client_ip(), 5, 3600) or not rate_limit("recover-mail", email, 3, 3600):
        return jsonify({"ok": False, "error": "too_many"}), 429
    ids = email_order_ids(email)
    if ids:
        send_recovery_email(email, len(ids))
    return jsonify({"ok": True})


# --------------------------------------------------------------------------- email code
# Six digits to prove the email on the order is the customer's. The code lives in the
# store only as an HMAC, tied to the device that asked for it and to that one email, and
# it is replaced the moment a new one is mailed.
@app.route("/api/order/<order_id>/verify/send", methods=["POST"])
def order_verify_send(order_id):
    if not re.match(r"^[A-Za-z0-9_\-]{4,80}$", order_id or ""):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    order = order_for_reader(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404
    if not Store.configured():
        return jsonify({"ok": False, "error": "Storage is not configured"}), 503
    if email_is_verified(order.get("email")):
        return jsonify({"ok": True, "verified": True, "sent": False})

    client_id = current_client_id()
    if not client_id:
        return jsonify({"ok": False, "error": "no_device"}), 400
    sent, retry_after, reason = issue_verification_code(order, client_id, reuse=False)
    if reason in ("wait", "email_limit", "ip_limit"):
        return jsonify({"ok": False, "error": reason, "retry_after": retry_after}), 429
    if not sent:
        return jsonify({"ok": False, "error": reason}), 502
    return jsonify({"ok": True, "sent": True, "retry_after": VERIFY_RESEND_SECONDS})


@app.route("/api/order/<order_id>/verify", methods=["POST"])
def order_verify(order_id):
    if not re.match(r"^[A-Za-z0-9_\-]{4,80}$", order_id or ""):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    order = order_for_reader(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404
    if not Store.configured():
        return jsonify({"ok": False, "error": "Storage is not configured"}), 503

    email = (order.get("email") or "").strip().lower()
    if email_is_verified(email):
        return jsonify({"ok": True, "verified": True, "already": True})

    client_id = current_client_id()
    if not client_id:
        return jsonify({"ok": False, "error": "no_device"}), 400
    data = request.get_json(silent=True) or {}
    code = re.sub(r"\D", "", str(data.get("code") or ""))[:6]
    if len(code) != 6:
        return jsonify({"ok": False, "error": "bad_code"}), 400

    record = Store.get(_verify_key(client_id)) or {}
    if not record:
        return jsonify({"ok": False, "error": "no_code"}), 400
    # A code only ever proves the email it was mailed for.
    if record.get("email") != email:
        return jsonify({"ok": False, "error": "wrong_email"}), 400
    if int(record.get("exp") or 0) < time.time():
        Store.delete(_verify_key(client_id))
        return jsonify({"ok": False, "error": "expired"}), 400
    if int(record.get("attempts") or 0) >= VERIFY_ATTEMPTS:
        Store.delete(_verify_key(client_id))
        return jsonify({"ok": False, "error": "too_many"}), 400
    if not hmac.compare_digest(_code_hash(code, email), str(record.get("hash") or "")):
        record["attempts"] = int(record.get("attempts") or 0) + 1
        left = max(0, VERIFY_ATTEMPTS - record["attempts"])
        try:
            Store.set(_verify_key(client_id), record, ttl=VERIFY_TTL + 600)
        except Exception:
            pass
        return jsonify({"ok": False, "error": "wrong", "attempts_left": left}), 400

    Store.set(_email_ok_key(email), {
        "at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "client_id": client_id,
        "order_id": order.get("id", ""),
    })
    Store.delete(_verify_key(client_id))
    # Verified: this device gets every order placed with that email, and "my orders"
    # opens them from now on with no link.
    bound = bind_email_orders_to_client(email, client_id)
    return jsonify({"ok": True, "verified": True, "orders": bound})


@app.route("/api/admin/verify-reset", methods=["POST"])
def admin_verify_reset():
    """Clear a confirmed email, for an address that was confirmed by mistake."""
    if not auth_configured():
        return jsonify({"ok": False, "error": "Dashboard login is not configured (ADMIN_PASSWORD)."}), 503
    if not admin_key_ok():
        return jsonify({"ok": False, "error": "Unauthorized"}), 401
    data = request.get_json(silent=True) or {}
    email = clean(data.get("email"), 120).strip().lower()
    if not EMAIL_RE.match(email):
        return jsonify({"ok": False, "error": "bad_email"}), 400
    try:
        Store.delete(_email_ok_key(email))
    except Exception:
        return jsonify({"ok": False, "error": "Could not clear it"}), 500
    return jsonify({"ok": True, "email": email, "verified": False})


# --------------------------------------------------------------------------- voice note
# The voice note is produced outside the site and pushed in by the order watcher through
# /api/admin/orders/<id>/deliver. It is stored under its own key so the order payload the
# dashboard polls stays small, and it is served only to that order's own token link.
def _voice_key(order_id):
    return "voice:%s" % order_id


def _stored_voice(order_id):
    try:
        stored = Store.get(_voice_key(order_id))
    except StoreNotConfigured:
        return None
    return stored if isinstance(stored, dict) and stored.get("data") else None


def _audio_response(data, mime, order_id):
    """Byte-range aware audio response. Safari asks for ranges before it plays media."""
    total = len(data)
    start, end = 0, total - 1
    status = 200
    match = re.match(r"^bytes=(\d*)-(\d*)$", (request.headers.get("Range") or "").strip())
    if match and total:
        first, last = match.group(1), match.group(2)
        if first:
            start = int(first)
            end = int(last) if last else total - 1
        elif last:
            start = max(0, total - int(last))
        end = min(end, total - 1)
        if start >= total or end < start:
            resp = make_response("", 416)
            resp.headers["Content-Range"] = "bytes */%d" % total
            return resp
        status = 206
    chunk = data[start:end + 1] if status == 206 else data
    resp = make_response(chunk, status)
    resp.headers["Content-Type"] = mime
    resp.headers["Content-Length"] = str(len(chunk))
    resp.headers["Accept-Ranges"] = "bytes"
    resp.headers["Cache-Control"] = "private, no-store, max-age=0"
    resp.headers["X-Robots-Tag"] = "noindex"
    if status == 206:
        resp.headers["Content-Range"] = "bytes %d-%d/%d" % (start, end, total)
    return resp


@app.route("/api/order/<order_id>/voice", methods=["GET"])
def order_voice_audio(order_id):
    """The audio itself: only for the order's own token link, or the admin session."""
    if not re.match(r"^[A-Za-z0-9_\-]{4,80}$", order_id or ""):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    if not order_for_reader(order_id):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    stored = _stored_voice(order_id)
    if not stored:
        return jsonify({"ok": False, "status": "not_ready"}), 404
    try:
        data = base64.b64decode(stored["data"])
    except Exception:
        return jsonify({"ok": False, "status": "not_ready"}), 404
    return _audio_response(data, stored.get("mime") or "audio/mpeg", order_id)


# --------------------------------------------------------------------------- client brief audio
# The order form lets a client speak their brief instead of typing it. The recording is
# uploaded right after the order is created (it needs the order's own token), stored under
# its own key so the order payload the dashboard polls stays small, and served back only to
# that order's token link or the admin session. Nothing here transcribes it.
BRIEF_MIMES = {
    "audio/webm", "audio/ogg", "audio/mp4", "audio/mpeg", "audio/wav", "audio/x-wav",
    "audio/aac", "audio/3gpp", "audio/amr",
}
MAX_BRIEF_BYTES = 4 * 1024 * 1024  # Vercel caps a function request body at 4.5 MB


def _brief_key(order_id):
    return "brief:%s" % order_id


def _stored_brief(order_id):
    try:
        stored = Store.get(_brief_key(order_id))
    except StoreNotConfigured:
        return None
    return stored if isinstance(stored, dict) and stored.get("data") else None


@app.route("/api/order/<order_id>/brief-audio", methods=["GET", "POST"])
def order_brief_audio(order_id):
    if not re.match(r"^[A-Za-z0-9_\-]{4,80}$", order_id or ""):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    order = order_for_reader(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404

    if request.method == "GET":
        stored = _stored_brief(order_id)
        if not stored:
            return jsonify({"ok": False, "status": "not_ready"}), 404
        try:
            data = base64.b64decode(stored["data"])
        except Exception:
            return jsonify({"ok": False, "status": "not_ready"}), 404
        return _audio_response(data, stored.get("mime") or "audio/webm", order_id)

    if not Store.configured():
        return jsonify({"ok": False, "error": "Store not configured"}), 503
    if not rate_limit("brief", client_ip(), 6, 3600):
        return jsonify({"ok": False, "error": "Too many uploads. Please try again later."}), 429

    raw = request.get_data(cache=False)
    if not raw:
        return jsonify({"ok": False, "error": "Empty audio"}), 400
    if len(raw) > MAX_BRIEF_BYTES:
        return jsonify({"ok": False, "error": "Audio is too long"}), 413
    mime = (request.headers.get("Content-Type") or "").split(";")[0].strip().lower()
    if mime not in BRIEF_MIMES:
        return jsonify({"ok": False, "error": "Unsupported audio type"}), 415
    try:
        seconds = int(float(request.headers.get("X-Audio-Seconds") or 0))
    except (TypeError, ValueError):
        seconds = 0
    seconds = max(0, min(seconds, 300))

    stamp = time.strftime("%Y-%m-%d %H:%M:%S")
    stored = {
        "mime": mime,
        "data": base64.b64encode(raw).decode("ascii"),
        "seconds": seconds,
        "size": len(raw),
        "created_at": stamp,
    }
    try:
        Store.set(_brief_key(order_id), stored)
    except Exception:
        return jsonify({"ok": False, "error": "Could not save the recording"}), 500

    order["brief_audio"] = {
        "status": "ready", "mime": mime, "seconds": seconds,
        "size": len(raw), "uploaded_at": stamp,
    }
    try:
        DB.save_order(order_id, order)
    except Exception:
        pass
    return jsonify({"ok": True, "brief_audio": order["brief_audio"]})


def _delivery_payload():
    """Read what the watcher sent: multipart (analysis + audio file) or one JSON body."""
    body = {}
    audio_bytes = None
    script = ""

    if request.files or request.form:
        raw = request.form.get("analysis") or ""
        if raw.strip():
            try:
                body = json.loads(raw)
            except Exception:
                return None, None, "analysis must be JSON"
        upload = request.files.get("voice_audio")
        if upload is not None:
            audio_bytes = upload.read()
        script = clean(request.form.get("voice_script"), 4000)
    else:
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return None, None, "Send multipart form data, or a JSON object"
        body = data
        voice = data.get("voice") if isinstance(data.get("voice"), dict) else {}
        script = clean(voice.get("script"), 4000)
        encoded = voice.get("audio_base64")
        if isinstance(encoded, str) and encoded.strip():
            try:
                audio_bytes = base64.b64decode(encoded)
            except Exception:
                return None, None, "audio_base64 is not valid base64"

    if not isinstance(body, dict):
        return None, None, "analysis must be a JSON object"
    return body, (audio_bytes, script), None


@app.route("/api/admin/orders/<order_id>/deliver", methods=["POST"])
def admin_deliver_order(order_id):
    """Publish what we produced for this order: its analysis, and its voice note.

    Admin session only, the same login /admin.html uses. This is the endpoint the order
    watcher calls for every new order.
    """
    blocked = require_admin()
    if blocked:
        return blocked
    order = DB.get_order(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404
    if not Store.configured():
        return jsonify({"ok": False, "error": "Storage is not configured"}), 503

    body, voice_in, error = _delivery_payload()
    if error:
        return jsonify({"ok": False, "error": error}), 400
    audio_bytes, script = voice_in

    raw_analysis = body.get("analysis") if isinstance(body.get("analysis"), dict) else (body or None)
    analysis_changed = bool(raw_analysis)
    if analysis_changed:
        analysis, error = validate_analysis(raw_analysis)
        if error:
            return jsonify({"ok": False, "error": error}), 400
    elif not isinstance(order.get("analysis"), dict):
        return jsonify({"ok": False, "error": "analysis is required: this order has none yet"}), 400

    voice_meta = order.get("voice") if isinstance(order.get("voice"), dict) else None
    if audio_bytes:
        if voice_note is None:
            return jsonify({"ok": False, "error": "voice module missing"}), 500
        try:
            audio, mime, duration = voice_note.prepare_upload(audio_bytes)
        except ValueError as exc:
            return jsonify({"ok": False, "error": "audio: %s" % exc}), 400
        except Exception:
            return jsonify({"ok": False, "error": "audio could not be read"}), 400
        now = time.strftime("%Y-%m-%d %H:%M:%S")
        Store.set(_voice_key(order_id), {
            "mime": mime,
            "data": base64.b64encode(audio).decode("ascii"),
            "created_at": now,
        })
        voice_meta = {"status": "ready", "mime": mime, "duration": round(duration, 1),
                      "script": script, "created_at": now}
    elif script:
        # A written message with no recording yet: the dashboard can still say it.
        voice_meta = {"status": "text_only", "script": script,
                      "created_at": time.strftime("%Y-%m-%d %H:%M:%S")}

    if analysis_changed:
        analysis["reviewed_at"] = time.strftime("%Y-%m-%d %H:%M:%S")
        order["analysis"] = analysis
        order["analysis_draft"] = analysis
        order["analysis_updated_at"] = analysis["reviewed_at"]
        order["status"] = "analyzed"
    if voice_meta:
        order["voice"] = voice_meta
    DB.save_order(order_id, order)

    return jsonify({
        "ok": True,
        "order_id": order_id,
        "status": order["status"],
        "analysis_updated_at": order.get("analysis_updated_at"),
        "analysis_changed": analysis_changed,
        "voice": order.get("voice"),
        "dashboard_url": "/dashboard.html?order=%s&t=%s" % (order_id, order.get("access_token", "")),
    })


@app.route("/api/admin/orders/<order_id>/voice", methods=["DELETE"])
def admin_delete_voice(order_id):
    """Take the voice note down without touching the analysis."""
    blocked = require_admin()
    if blocked:
        return blocked
    order = DB.get_order(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404
    try:
        Store.delete(_voice_key(order_id))
    except Exception:
        pass
    order["voice"] = None
    DB.save_order(order_id, order)
    return jsonify({"ok": True, "order_id": order_id})


def clean_str(value, limit):
    """Trimmed string, capped at limit. Non-strings are stringified, None becomes empty."""
    if value is None:
        return ""
    if not isinstance(value, str):
        value = str(value)
    return value.strip()[:limit]


ANALYSIS_LIST_FIELDS = ("strengths", "weaknesses", "opportunities", "threats")


def validate_analysis(data):
    """Shape check for an analysis written by the reviewer. Returns (analysis, error)."""
    if not isinstance(data, dict):
        return None, "Analysis must be a JSON object"
    analysis = data.get("analysis") if isinstance(data.get("analysis"), dict) else data

    def num(value, name, lo, hi):
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            return None, "%s must be a number" % name
        if value < lo or value > hi:
            return None, "%s must be between %s and %s" % (name, lo, hi)
        return round(float(value), 2), None

    score, err = num(analysis.get("score"), "score", 0, 100)
    if err:
        return None, err
    growth, err = num(analysis.get("growth_potential"), "growth_potential", 0, 100)
    if err:
        return None, err

    clean = {"score": score, "growth_potential": growth}

    for key in ("timeline", "investment", "roi"):
        value = analysis.get(key)
        if value is not None and not isinstance(value, str):
            return None, "%s must be a string" % key
        clean[key] = clean_str(value, 120)

    for key in ("market_analysis", "competitor_analysis", "target_audience_analysis"):
        value = analysis.get(key)
        if value is None:
            continue
        if not isinstance(value, dict):
            return None, "%s must be an object with ar/en" % key
        clean[key] = {lang: clean_str(value.get(lang), 4000) for lang in ("ar", "en") if value.get(lang)}

    swot = analysis.get("swot")
    if swot is not None:
        if not isinstance(swot, dict):
            return None, "swot must be an object"
        clean_swot = {}
        for lang in ("ar", "en"):
            block = swot.get(lang)
            if not isinstance(block, dict):
                continue
            clean_swot[lang] = {}
            for field in ANALYSIS_LIST_FIELDS:
                items = block.get(field)
                if not isinstance(items, list):
                    return None, "swot.%s.%s must be a list" % (lang, field)
                clean_swot[lang][field] = [clean_str(x, 400) for x in items[:8] if clean_str(x, 400)]
        clean["swot"] = clean_swot

    for key, limit in (("marketing_plan", 8), ("action_plan", 10), ("seo_tips", 8)):
        value = analysis.get(key)
        if value is None:
            continue
        if not isinstance(value, dict):
            return None, "%s must be an object with ar/en lists" % key
        block = {}
        for lang in ("ar", "en"):
            items = value.get(lang)
            if items is None:
                continue
            if not isinstance(items, list):
                return None, "%s.%s must be a list" % (key, lang)
            block[lang] = [clean_str(x, 600) for x in items[:limit] if clean_str(x, 600)]
        clean[key] = block

    for key in ("ai_summary", "recommended_tech_stack"):
        value = analysis.get(key)
        if value is None:
            continue
        if isinstance(value, dict):
            clean[key] = {lang: clean_str(value.get(lang), 4000) for lang in ("ar", "en") if value.get(lang)}
        elif isinstance(value, list):
            clean[key] = [clean_str(x, 200) for x in value[:10] if clean_str(x, 200)]
        else:
            return None, "%s must be an object or a list" % key

    return clean, None


@app.route("/api/admin/orders/<order_id>/approve-analysis", methods=["POST"])
def admin_approve_analysis(order_id):
    """Publish the draft to the customer. Only this approval flips what they can read."""
    blocked = require_admin()
    if blocked:
        return blocked
    order = DB.get_order(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404
    draft = order.get("analysis_draft") or order.get("analysis")
    if not isinstance(draft, dict):
        return jsonify({"ok": False, "error": "مفيش مسودة لسه"}), 400
    data = request.get_json(silent=True) or {}
    merged = dict(draft)
    merged.pop("draft", None)
    summary = data.get("summary")
    if isinstance(summary, str) and summary.strip():
        merged["ai_summary"] = {"ar": summary.strip()[:4000]}
    for key in ("score", "growth_potential"):
        if key in data:
            try:
                merged[key] = float(data[key])
            except (TypeError, ValueError):
                pass
    analysis, error = validate_analysis(merged)
    if error:
        return jsonify({"ok": False, "error": error}), 400
    analysis["reviewed_at"] = time.strftime("%Y-%m-%d %H:%M:%S")
    order["analysis"] = analysis
    order["analysis_updated_at"] = analysis["reviewed_at"]
    order["analysis_draft"] = merged
    order["status"] = "analyzed"
    DB.save_order(order_id, order)
    return jsonify({"ok": True, "order_id": order_id, "status": order["status"]})


@app.route("/api/admin/orders/<order_id>", methods=["GET"])
def admin_get_order(order_id):
    blocked = require_admin()
    if blocked:
        return blocked
    order = DB.get_order(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404
    view = dict(order)
    view["email_verified"] = email_is_verified(order.get("email"))
    return jsonify({"ok": True, "order": view})


@app.route("/api/admin/orders/<order_id>/analysis", methods=["POST"])
def admin_write_analysis(order_id):
    blocked = require_admin()
    if blocked:
        return blocked
    order = DB.get_order(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404
    analysis, error = validate_analysis(request.get_json(silent=True))
    if error:
        return jsonify({"ok": False, "error": error}), 400
    analysis["reviewed_at"] = time.strftime("%Y-%m-%d %H:%M:%S")
    order["analysis"] = analysis
    order["analysis_updated_at"] = analysis["reviewed_at"]
    order["status"] = "analyzed"
    DB.save_order(order_id, order)
    return jsonify({"ok": True, "order_id": order_id, "status": order["status"],
                    "dashboard_url": "/dashboard.html?order=%s&t=%s" % (order_id, order.get("access_token", ""))})


@app.route("/api/order/<order_id>/update-status", methods=["POST"])
def update_order_status_api(order_id):
    blocked = require_admin()
    if blocked:
        return blocked
    data = request.get_json(silent=True) or {}
    status = str(data.get("status", "")).lower()
    if status not in ["pending_analysis", "analyzed", "pending", "approved", "rejected", "suspended"]:
        return jsonify({"ok": False, "error": "Invalid status"}), 400
    order = DB.get_order(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404
    order["status"] = status
    DB.save_order(order_id, order)
    return jsonify({"ok": True, "message": "Status updated"})


@app.route("/api/order/<order_id>", methods=["DELETE"])
def delete_order_api(order_id):
    blocked = require_admin()
    if blocked:
        return blocked
    if not DB.get_order(order_id):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    order = DB.get_order(order_id) or {}
    DB.delete_order(order_id)
    forget_order(order_id, order)
    # The voice note, the client's own brief and the chat are their own keys: deleting
    # the order must not leave any of them behind.
    for key in ("voice:%s" % order_id, "brief:%s" % order_id, _chat_key(order_id)):
        try:
            Store.delete(key)
        except Exception:
            pass
    # Every file the chat carried, attached or not, and the index that counted them.
    try:
        for item in chat_file_index(order_id):
            Store.delete(_chat_file_key(order_id, item.get("id")))
        Store.delete(_chat_files_key(order_id))
    except Exception:
        pass
    return jsonify({"ok": True, "message": "Order deleted"})


# --------------------------------------------------------------------------- order chat
# A small chat between the client and codo inside the client's own dashboard. Messages
# live under their own key, like the voice note, and travel only through that order's
# token link or the admin session. Every client message also leaves as one mail to the
# owner so it is seen fast; that mail is best effort and can never break the chat.
CHAT_KEY_PREFIX = "chat:"
CHAT_FILES_KEY_PREFIX = "chatfiles:"
CHAT_FILE_KEY_PREFIX = "chatfile:"
CHAT_MAX_MESSAGES = 200
CHAT_MAX_LEN = 1000
CHAT_MAIL_SUBJECT = "CODO ORDER MESSAGE"

# What one order's chat may carry. A phone photo is a few megabytes, so the per-file
# ceiling is the request body Vercel accepts; the order ceiling is what keeps a single
# order from filling the store.
CHAT_MAX_FILE_BYTES = 4 * 1024 * 1024
CHAT_MAX_ORDER_BYTES = 25 * 1024 * 1024
CHAT_MAX_FILES = 30

# Type -> (kind, canonical extension). The kind decides how the thread shows it.
CHAT_FILE_TYPES = {
    "image/jpeg": ("image", ".jpg"),
    "image/png": ("image", ".png"),
    "image/webp": ("image", ".webp"),
    "image/gif": ("image", ".gif"),
    "image/heic": ("image", ".heic"),
    "image/heif": ("image", ".heif"),
    "audio/webm": ("audio", ".webm"),
    "audio/ogg": ("audio", ".ogg"),
    "audio/mp4": ("audio", ".m4a"),
    "audio/mpeg": ("audio", ".mp3"),
    "audio/wav": ("audio", ".wav"),
    "audio/x-wav": ("audio", ".wav"),
    "audio/aac": ("audio", ".aac"),
    "audio/3gpp": ("audio", ".3gp"),
    "audio/amr": ("audio", ".amr"),
    "application/pdf": ("file", ".pdf"),
    "application/msword": ("file", ".doc"),
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ("file", ".docx"),
    "application/vnd.ms-excel": ("file", ".xls"),
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ("file", ".xlsx"),
    "application/vnd.ms-powerpoint": ("file", ".ppt"),
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": ("file", ".pptx"),
    "text/plain": ("file", ".txt"),
    "text/csv": ("file", ".csv"),
    "application/zip": ("file", ".zip"),
}

# A browser sometimes sends a generic type for a known extension. Map those back so a
# phone photo of an unusual format still lands instead of being refused.
CHAT_EXT_TYPES = {
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
    ".gif": "image/gif", ".heic": "image/heic", ".heif": "image/heif",
    ".webm": "audio/webm", ".ogg": "audio/ogg", ".oga": "audio/ogg", ".m4a": "audio/mp4",
    ".mp3": "audio/mpeg", ".wav": "audio/wav", ".aac": "audio/aac", ".3gp": "audio/3gpp",
    ".amr": "audio/amr",
    ".pdf": "application/pdf", ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".xls": "application/vnd.ms-excel",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".ppt": "application/vnd.ms-powerpoint",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".txt": "text/plain", ".csv": "text/csv", ".zip": "application/zip",
}

IMAGE_MAGIC = (
    (b"\xff\xd8\xff", "image/jpeg"),
    (b"\x89PNG\r\n\x1a\n", "image/png"),
    (b"GIF87a", "image/gif"),
    (b"GIF89a", "image/gif"),
)


def _chat_key(order_id):
    return "%s%s" % (CHAT_KEY_PREFIX, order_id)


def _chat_files_key(order_id):
    return "%s%s" % (CHAT_FILES_KEY_PREFIX, order_id)


def _chat_file_key(order_id, file_id):
    return "%s%s:%s" % (CHAT_FILE_KEY_PREFIX, order_id, file_id)


def chat_file_index(order_id):
    """Every file uploaded for this order, attached or not, so nothing is orphaned."""
    try:
        stored = Store.get(_chat_files_key(order_id))
    except StoreNotConfigured:
        return []
    if isinstance(stored, dict):
        stored = stored.get("files")
    if not isinstance(stored, list):
        return []
    return [f for f in stored if isinstance(f, dict) and f.get("id")]


def save_chat_file_index(order_id, files):
    Store.set(_chat_files_key(order_id), {"files": files})


def chat_file_meta(entry):
    """The public shape of one file: enough to render it, never the bytes."""
    return {
        "id": str(entry.get("id") or ""),
        "kind": str(entry.get("kind") or "file"),
        "name": str(entry.get("name") or ""),
        "mime": str(entry.get("mime") or "application/octet-stream"),
        "size": int(entry.get("size") or 0),
    }


def chat_file_mime(filename, declared):
    """Settle on a type we accept, from what the browser said and the file's extension."""
    declared = (declared or "").split(";")[0].strip().lower()
    ext = os.path.splitext(filename or "")[1].lower()
    if declared in CHAT_FILE_TYPES:
        return declared
    if ext in CHAT_EXT_TYPES:
        return CHAT_EXT_TYPES[ext]
    return ""


def chat_file_looks_right(mime, raw):
    """Cheap sanity check on an image: a file claiming to be one must start like one."""
    kind = CHAT_FILE_TYPES.get(mime, ("file", ""))[0]
    if kind != "image":
        return True
    for magic, magic_mime in IMAGE_MAGIC:
        if raw.startswith(magic):
            return magic_mime == mime or mime in ("image/jpg",)
    if raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        return mime == "image/webp"
    if raw[4:8] == b"ftyp":
        return mime in ("image/heic", "image/heif")
    return False


def clean_file_name(name):
    """A display name: no paths, no control characters, short enough to read."""
    name = os.path.basename(str(name or "").replace("\\", "/"))
    name = re.sub(r"[\x00-\x1f\x7f]", "", name).strip()
    if not name:
        name = "file"
    return name[:120]


def load_chat(order_id):
    """The order's messages, oldest first. A missing or unreadable record is an empty chat."""
    try:
        stored = Store.get(_chat_key(order_id))
    except StoreNotConfigured:
        return []
    if isinstance(stored, dict):
        stored = stored.get("messages")
    if not isinstance(stored, list):
        return []
    return [m for m in stored if isinstance(m, dict) and (m.get("text") or m.get("file"))]


def save_chat(order_id, messages):
    Store.set(_chat_key(order_id), {"messages": messages[-CHAT_MAX_MESSAGES:]})


def chat_view(messages):
    """What a reader gets: who said what and when, and the file it came with."""
    out = []
    for m in messages:
        file_meta = m.get("file")
        out.append({
            "id": str(m.get("id") or ""),
            "from": "codo" if m.get("from") == "codo" else "customer",
            "text": str(m.get("text") or ""),
            "at": str(m.get("at") or ""),
            "file": chat_file_meta(file_meta) if isinstance(file_meta, dict) else None,
        })
    return out


def chat_text(data):
    """The message body from either {"message": "..."} or {"text": "..."}."""
    if not isinstance(data, dict):
        return ""
    raw = data.get("message")
    if raw is None:
        raw = data.get("text")
    return clean(raw, CHAT_MAX_LEN + 1)


def append_chat(order_id, sender, text, file_meta=None):
    """Add one message to the order's chat and return it."""
    messages = load_chat(order_id)
    message = {
        "id": secrets.token_urlsafe(6),
        "from": "codo" if sender == "codo" else "customer",
        "text": text,
        "at": time.strftime("%Y-%m-%d %H:%M:%S"),
    }
    if file_meta:
        message["file"] = chat_file_meta(file_meta)
    messages.append(message)
    save_chat(order_id, messages)
    return message


def claim_chat_file(order_id, file_id):
    """The index entry for a file just uploaded, if it is this order's and still unused."""
    if not file_id or not re.match(r"^[A-Za-z0-9_\-]{4,60}$", file_id):
        return None
    files = chat_file_index(order_id)
    for entry in files:
        if entry.get("id") == file_id:
            return None if entry.get("used") else entry
    return None


def mark_chat_file_used(order_id, file_id):
    files = chat_file_index(order_id)
    for entry in files:
        if entry.get("id") == file_id:
            entry["used"] = True
    try:
        save_chat_file_index(order_id, files)
    except Exception:
        pass


def chat_size_text(size):
    size = int(size or 0)
    if size >= 1024 * 1024:
        return "%.1f MB" % (size / (1024.0 * 1024.0))
    if size >= 1024:
        return "%d KB" % max(1, round(size / 1024.0))
    return "%d B" % size


def chat_mail_body(order, message):
    base = (os.environ.get("PUBLIC_BASE_URL") or "https://codo1.vercel.app").rstrip("/")
    file_meta = message.get("file") if isinstance(message.get("file"), dict) else None
    lines = [
        "order id: %s" % order.get("id", ""),
        "customer name: %s" % order.get("customer_name", ""),
        "business name: %s" % order.get("business_name", ""),
        "time: %s" % message.get("at", ""),
    ]
    if file_meta:
        lines += [
            "",
            "attached: %s (%s, %s)" % (
                file_meta.get("name", ""), file_meta.get("kind", ""),
                chat_size_text(file_meta.get("size", 0))),
            "open it: %s/api/admin/orders/%s/chat/file/%s?t=%s" % (
                base, order.get("id", ""), file_meta.get("id", ""),
                order.get("access_token", "")),
        ]
    lines += [
        "",
        "message:",
        message.get("text", "") or "(no text)",
        "",
        "reply: POST %s/api/admin/orders/%s/chat with {\"message\": \"...\"}" % (base, order.get("id", "")),
        "dashboard: %s/dashboard.html?order=%s&t=%s" % (
            base, order.get("id", ""), order.get("access_token", "")),
    ]
    return "\n".join(lines)


def send_chat_email(order, message):
    """One mail per client message. A mail problem never touches the chat or the reply."""
    cfg = load_config()
    if not (cfg["smtp_user"] and cfg["smtp_password"] and cfg["notify_to"]):
        return False
    mail = EmailMessage()
    mail["Subject"] = CHAT_MAIL_SUBJECT
    mail["From"] = cfg["smtp_user"]
    mail["To"] = cfg["notify_to"]
    mail.set_content(chat_mail_body(order, message))
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=5) as server:
            server.login(cfg["smtp_user"], cfg["smtp_password"])
            server.send_message(mail)
        return True
    except Exception as exc:
        app.logger.warning("chat email failed: %s", type(exc).__name__)
        return False


@app.route("/api/order/<order_id>/chat", methods=["GET", "POST"])
def order_chat(order_id):
    """The order's chat: read with GET, write as the customer with POST.

    Same privacy model as the voice note: the order's own token link, or an admin.
    """
    if not re.match(r"^[A-Za-z0-9_\-]{4,80}$", order_id or ""):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    order = order_for_reader(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404

    if request.method == "GET":
        return jsonify({"ok": True, "messages": chat_view(load_chat(order_id))})

    if not Store.configured():
        return jsonify({"ok": False, "error": "Storage is not configured"}), 503
    if not rate_limit("chat", client_ip(), 15, 600):
        return jsonify({"ok": False, "error": "Too many messages. Try again in a few minutes."}), 429
    data = request.get_json(silent=True) or {}
    text = chat_text(data)
    file_entry = None
    file_id = str(data.get("file_id") or "").strip() if isinstance(data, dict) else ""
    if file_id:
        file_entry = claim_chat_file(order_id, file_id)
        if not file_entry:
            return jsonify({"ok": False, "error": "File not found for this order"}), 400
    if not text and not file_entry:
        return jsonify({"ok": False, "error": "Write a message first"}), 400
    if len(text) > CHAT_MAX_LEN:
        return jsonify({"ok": False, "error": "Message is too long"}), 400
    # Whoever holds this order's link writes as the customer, even if the same browser
    # is also signed in as admin. codo answers through the admin route, which is the
    # only place that can speak as codo.
    try:
        message = append_chat(order_id, "customer", text, file_entry)
    except Exception:
        return jsonify({"ok": False, "error": "Could not save the message"}), 500
    if file_entry:
        mark_chat_file_used(order_id, file_entry.get("id"))
    mailed = send_chat_email(order, message)
    return jsonify({"ok": True, "message": chat_view([message])[0], "mailed": mailed})


@app.route("/api/admin/orders/<order_id>/chat", methods=["GET", "POST"])
def admin_order_chat(order_id):
    """The same chat for codo: read it, or answer into it.

    Auth: the admin session cookie, or the header X-Codo-Admin-Key: <ADMIN_PASSWORD>.
    """
    if not auth_configured():
        return jsonify({"ok": False, "error": "Dashboard login is not configured (ADMIN_PASSWORD)."}), 503
    if not admin_key_ok():
        return jsonify({"ok": False, "error": "Unauthorized"}), 401
    if not re.match(r"^[A-Za-z0-9_\-]{4,80}$", order_id or ""):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    order = DB.get_order(order_id)
    if not order:
        return jsonify({"ok": False, "error": "Order not found"}), 404

    if request.method == "GET":
        return jsonify({"ok": True, "order_id": order_id,
                        "messages": chat_view(load_chat(order_id))})

    if not Store.configured():
        return jsonify({"ok": False, "error": "Storage is not configured"}), 503
    data = request.get_json(silent=True) or {}
    text = chat_text(data)
    file_entry = None
    file_id = str(data.get("file_id") or "").strip() if isinstance(data, dict) else ""
    if file_id:
        file_entry = claim_chat_file(order_id, file_id)
        if not file_entry:
            return jsonify({"ok": False, "error": "File not found for this order"}), 400
    if not text and not file_entry:
        return jsonify({"ok": False, "error": "Write a message first"}), 400
    if len(text) > CHAT_MAX_LEN:
        return jsonify({"ok": False, "error": "Message is too long"}), 400
    try:
        message = append_chat(order_id, "codo", text, file_entry)
    except Exception:
        return jsonify({"ok": False, "error": "Could not save the message"}), 500
    if file_entry:
        mark_chat_file_used(order_id, file_entry.get("id"))
    return jsonify({"ok": True, "order_id": order_id, "message": chat_view([message])[0]})


@app.route("/api/order/<order_id>/chat/file", methods=["POST"])
def order_chat_upload(order_id):
    """One file for this order's chat, posted raw with its name in ?name=.

    Same privacy model as the voice note: the order's own token, or an admin. The bytes
    live under their own key, the index keeps the count and the total, and the message
    that carries the file is a second, ordinary chat post.
    """
    if not re.match(r"^[A-Za-z0-9_\-]{4,80}$", order_id or ""):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    if not order_for_reader(order_id):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    if not Store.configured():
        return jsonify({"ok": False, "error": "Storage is not configured"}), 503
    if not rate_limit("chatfile", client_ip(), 40, 600):
        return jsonify({"ok": False, "error": "Too many uploads. Try again in a few minutes."}), 429

    raw = request.get_data(cache=False)
    if not raw:
        return jsonify({"ok": False, "error": "The file is empty"}), 400
    if len(raw) > CHAT_MAX_FILE_BYTES:
        return jsonify({"ok": False, "error": "too_big"}), 413

    name = clean_file_name(request.args.get("name") or "")
    mime = chat_file_mime(name, request.headers.get("Content-Type"))
    if not mime:
        return jsonify({"ok": False, "error": "unsupported"}), 415
    if not chat_file_looks_right(mime, raw):
        return jsonify({"ok": False, "error": "unsupported"}), 415
    kind = CHAT_FILE_TYPES[mime][0]

    files = chat_file_index(order_id)
    if len(files) >= CHAT_MAX_FILES:
        return jsonify({"ok": False, "error": "order_full"}), 409
    held = sum(int(f.get("size") or 0) for f in files)
    if held + len(raw) > CHAT_MAX_ORDER_BYTES:
        return jsonify({"ok": False, "error": "order_full"}), 409

    file_id = secrets.token_urlsafe(9)
    entry = {
        "id": file_id,
        "kind": kind,
        "name": name,
        "mime": mime,
        "size": len(raw),
        "at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "used": False,
    }
    try:
        Store.set(_chat_file_key(order_id, file_id), {
            "mime": mime,
            "data": base64.b64encode(raw).decode("ascii"),
        })
        files.append(entry)
        save_chat_file_index(order_id, files)
    except Exception:
        return jsonify({"ok": False, "error": "Could not save the file"}), 500

    return jsonify({"ok": True, "file": chat_file_meta(entry)})


def chat_file_response(order_id, file_id):
    """The bytes of one chat file, for a reader whose access was already established."""
    if not re.match(r"^[A-Za-z0-9_\-]{4,60}$", file_id or ""):
        return jsonify({"ok": False, "error": "File not found"}), 404

    entry = None
    for item in chat_file_index(order_id):
        if item.get("id") == file_id:
            entry = item
            break
    if not entry:
        return jsonify({"ok": False, "error": "File not found"}), 404
    try:
        stored = Store.get(_chat_file_key(order_id, file_id)) or {}
        data = base64.b64decode(stored.get("data") or "")
    except Exception:
        return jsonify({"ok": False, "error": "File not found"}), 404
    if not data:
        return jsonify({"ok": False, "error": "File not found"}), 404

    mime = entry.get("mime") or "application/octet-stream"
    if entry.get("kind") == "audio":
        return _audio_response(data, mime, order_id)
    resp = make_response(data, 200)
    resp.headers["Content-Type"] = mime
    resp.headers["Content-Length"] = str(len(data))
    resp.headers["Cache-Control"] = "private, no-store, max-age=0"
    resp.headers["X-Robots-Tag"] = "noindex"
    resp.headers["X-Content-Type-Options"] = "nosniff"
    if entry.get("kind") != "image":
        resp.headers["Content-Disposition"] = "inline; filename*=UTF-8''%s" % quote(entry.get("name") or "file")
    return resp


@app.route("/api/order/<order_id>/chat/file/<file_id>", methods=["GET"])
def order_chat_file(order_id, file_id):
    """The bytes themselves: the order's own token, an admin session, or the admin key."""
    if not re.match(r"^[A-Za-z0-9_\-]{4,80}$", order_id or ""):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    if not (order_for_reader(order_id) or admin_key_ok()):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    return chat_file_response(order_id, file_id)


@app.route("/api/admin/orders/<order_id>/chat/file/<file_id>", methods=["GET"])
def admin_order_chat_file(order_id, file_id):
    """The link the notification mail carries: admin session or key, and the order's own
    token as a fallback so opening the mail on a device that is not signed in still works."""
    if not auth_configured():
        return jsonify({"ok": False, "error": "Dashboard login is not configured (ADMIN_PASSWORD)."}), 503
    if not re.match(r"^[A-Za-z0-9_\-]{4,80}$", order_id or ""):
        return jsonify({"ok": False, "error": "Order not found"}), 404
    if not (admin_key_ok() or order_for_reader(order_id)):
        return jsonify({"ok": False, "error": "Unauthorized"}), 401
    return chat_file_response(order_id, file_id)


# --------------------------------------------------------------------------- telegram webhook
@app.route("/api/telegram-webhook", methods=["POST"])
def telegram_webhook():
    cfg = load_config()
    expected = cfg["webhook_secret"]
    if not expected:
        return jsonify({"ok": False, "error": "Webhook is not configured"}), 503
    provided = request.headers.get("X-Telegram-Bot-Api-Secret-Token", "")
    if not hmac.compare_digest(provided, expected):
        return jsonify({"ok": False, "error": "Unauthorized"}), 401

    update = request.get_json(silent=True) or {}
    token = cfg["bot_token"]
    if not token:
        return jsonify({"ok": True})

    if "callback_query" in update:
        cb = update["callback_query"]
        msg = cb.get("message", {}) or {}
        process_callback_query(
            token, cb.get("id", ""), cb.get("data", ""),
            (msg.get("chat") or {}).get("id"), msg.get("message_id"), msg.get("text", ""),
        )
    elif "message" in update:
        msg = update["message"]
        try:
            if Store.configured():
                Store.set("last_chat_id", str((msg.get("chat") or {}).get("id")))
        except Exception:
            pass
        process_message_update(
            token, (msg.get("chat") or {}).get("id"), (msg.get("text") or "").strip(),
            msg.get("photo"), msg.get("message_id"),
        )
    return jsonify({"ok": True})


def set_telegram_webhook(url):
    cfg = load_config()
    token = cfg["bot_token"]
    if not token or not cfg["webhook_secret"]:
        return {"ok": False, "error": "Bot token or webhook secret missing"}
    try:
        res = requests.post(
            "https://api.telegram.org/bot%s/setWebhook" % token,
            json={
                "url": url,
                "secret_token": cfg["webhook_secret"],
                "allowed_updates": ["message", "callback_query"],
            },
            timeout=8,
        )
        data = res.json() if res.content else {}
        return {"ok": bool(data.get("ok")), "description": data.get("description", ""), "webhook_url": url}
    except Exception as exc:
        print("Error setting Telegram webhook: %s" % exc)
        return {"ok": False, "error": "webhook request failed"}


# --------------------------------------------------------------------------- error handlers
@app.errorhandler(413)
def too_large(_exc):
    return jsonify({"ok": False, "error": "Request body is too large"}), 413


@app.errorhandler(404)
def not_found(_exc):
    if request.path.startswith("/api/"):
        return jsonify({"ok": False, "error": "Not found"}), 404
    return jsonify({"ok": False, "error": "Not found"}), 404


@app.errorhandler(500)
def server_error(_exc):
    return jsonify({"ok": False, "error": "Something went wrong. Please try again."}), 500


ORDER_MAIL_SUBJECT = "NEW CODO ORDER"


def order_mail_body(order):
    """Plain text, so the watcher can read the whole order out of the mail alone."""
    lines = [
        "order id: %s" % order.get("id", ""),
        "created: %s" % order.get("created_at", ""),
        "business name: %s" % order.get("business_name", ""),
        "customer name: %s" % order.get("customer_name", ""),
        "business type: %s" % order.get("business_type", ""),
        "business type (ar): %s" % order.get("business_type_ar", ""),
        "phone: %s" % order.get("phone", ""),
        "email: %s" % (order.get("email") or "-"),
        "budget: %s" % order.get("budget_range", ""),
        "target audience: %s" % order.get("target_audience", ""),
        "competitors: %s" % order.get("competitors", ""),
        "preferred colors: %s" % order.get("preferred_colors", ""),
        "has website: %s %s" % (bool(order.get("has_existing_website")),
                                order.get("existing_website_url") or ""),
        "socials: %s" % json.dumps(order.get("socials") or {}, ensure_ascii=False),
        "",
        "project brief (as written):",
        order.get("project_description") or "(empty)",
        "",
        "answers:",
    ]
    for item in order.get("answers") or []:
        if isinstance(item, dict):
            lines.append("- %s: %s" % (item.get("question", ""), item.get("answer", "")))
    lines += [
        "",
        "dashboard: %s/dashboard.html?order=%s&t=%s" % (
            (os.environ.get("PUBLIC_BASE_URL") or "https://codo1.vercel.app").rstrip("/"),
            order.get("id", ""), order.get("access_token", "")),
    ]
    return "\n".join(lines)


def send_order_email(order):
    """One mail per new order over Gmail SMTP. Best effort: a mail problem never touches the order."""
    cfg = load_config()
    if not (cfg["smtp_user"] and cfg["smtp_password"] and cfg["notify_to"]):
        return False
    message = EmailMessage()
    message["Subject"] = ORDER_MAIL_SUBJECT
    message["From"] = cfg["smtp_user"]
    message["To"] = cfg["notify_to"]
    message.set_content(order_mail_body(order))
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=6) as server:
            server.login(cfg["smtp_user"], cfg["smtp_password"])
            server.send_message(message)
        return True
    except Exception as exc:
        app.logger.warning("order email failed: %s", type(exc).__name__)
        return False


def send_telegram_notification(order):
    config = load_config()
    token = config.get("bot_token")
    chat_id = config.get("chat_id")

    if not token or token == "YOUR_TELEGRAM_BOT_TOKEN" or not chat_id or chat_id == "YOUR_TELEGRAM_CHAT_ID":
        print("Telegram bot not configured. Skipping notification.")
        return

    order_id = order["id"]
    name = html.escape(str(order["business_name"]))
    biz_type = html.escape(str(order["business_type"]))
    phone = html.escape(str(order["phone"]))
    email = html.escape(str(order["email"] or "N/A"))
    
    inst = html.escape(str(order["socials"].get("instagram", "N/A")))
    tik = html.escape(str(order["socials"].get("tiktok", "N/A")))
    fb = html.escape(str(order["socials"].get("facebook", "N/A")))
    
    p_desc = html.escape(str(order.get("project_description", "لا يوجد")))
    budget = html.escape(str(order.get("budget_range", "غير محدد")))
    audience = html.escape(str(order.get("target_audience", "غير محدد")))
    comps = html.escape(str(order.get("competitors", "لا يوجد")))
    colors = html.escape(str(order.get("preferred_colors", "غير محدد")))
    
    cost = html.escape(str(order.get("cost", "لم تحدد بعد")))
    dev = html.escape(str(order.get("developer", "لم يحدد بعد")))
    pay_status = "✅ تم الدفع" if order_payment_status(order) == "paid" else "❌ لم يتم الدفع"

    socials = []
    if inst != "N/A" and inst.strip():
        socials.append("إنستجرام: %s" % inst)
    if tik != "N/A" and tik.strip():
        socials.append("تيك توك: %s" % tik)
    if fb != "N/A" and fb.strip():
        socials.append("فيسبوك: %s" % fb)

    short_desc = p_desc if len(p_desc) <= 300 else p_desc[:300] + "…"

    msg = "<b>📥 طلب جديد</b>\n"
    msg += "🆔 <code>%s</code>\n" % order_id
    msg += "🏢 <b>%s</b>\n" % name
    msg += "🏷️ %s\n" % biz_type
    msg += "📞 %s\n" % phone
    if email and email != "N/A":
        msg += "📧 %s\n" % email
    if socials:
        msg += "🌐 %s\n" % " · ".join(socials)
    if short_desc and short_desc != "لا يوجد":
        msg += "\n📝 %s\n" % short_desc
    msg += "\n⏳ التحليل قيد الإعداد."

    reply_markup = {
        "inline_keyboard": [
            [
                {"text": "✅ قبول", "callback_data": "approve_%s" % order_id},
                {"text": "❌ رفض", "callback_data": "reject_%s" % order_id},
                {"text": "🗑️ حذف", "callback_data": "delete_%s" % order_id},
            ]
        ]
    }

    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": msg,
        "parse_mode": "HTML",
        "reply_markup": reply_markup
    }

    try:
        requests.post(url, json=payload, timeout=10)
    except Exception as e:
        print(f"Error sending Telegram notification: {e}")

# Telegram Polling (Fallback for local dev)
def telegram_polling():
    offset = 0
    print("Starting Telegram Bot Polling Thread...")
    while True:
        config = load_config()
        token = config.get("bot_token")
        if not token or token == "YOUR_TELEGRAM_BOT_TOKEN":
            time.sleep(5)
            continue

        url = f"https://api.telegram.org/bot{token}/getUpdates"
        payload = {"timeout": 3, "offset": offset}
        try:
            res = requests.get(url, params=payload, timeout=5)
            if res.status_code == 200:
                data = res.json()
                if data.get("ok"):
                    for update in data.get("result", []):
                        offset = update["update_id"] + 1
                        if "callback_query" in update:
                            cb = update["callback_query"]
                            cb_id = cb["id"]
                            cb_data = cb.get("data", "")
                            msg = cb.get("message", {})
                            chat_id = msg.get("chat", {}).get("id")
                            msg_id = msg.get("message_id")
                            
                            process_callback_query(token, cb_id, cb_data, chat_id, msg_id, msg.get("text", ""))
                        elif "message" in update:
                            msg = update["message"]
                            chat_id = msg.get("chat", {}).get("id")
                            text = msg.get("text", "").strip()
                            photo = msg.get("photo")
                            process_message_update(token, chat_id, text, photo, msg.get("message_id"))
        except Exception as e:
            time.sleep(5)
        time.sleep(1)

def process_callback_query(token, cb_id, cb_data, chat_id, msg_id, original_text):
    config = load_config()
    admin_chat_id = str(config.get("chat_id") or "")
    is_admin_chat = bool(admin_chat_id) and str(chat_id) == admin_chat_id
    ADMIN_ACTIONS = (
        "admin_back", "adminmsg_", "adminview_", "pay_approve_", "pay_reject_",
        "setcost_", "setdev_", "addbtn_", "btnmode_", "clearbtn_",
        "approve_", "reject_", "suspend_", "delete_",
    )
    if cb_data.startswith(ADMIN_ACTIONS) and not is_admin_chat:
        requests.post(
            "https://api.telegram.org/bot%s/answerCallbackQuery" % token,
            json={"callback_query_id": cb_id, "text": "Not authorized"},
        )
        return
    action = ""
    status = ""
    order_id = ""

    # ---- Admin-only callbacks ----
    if cb_data == "admin_back":
        # Re-render the /admin orders list
        config = load_config()
        admin_chat_id = config.get("chat_id")
        if str(chat_id) == str(admin_chat_id):
            ids = DB.order_ids()
            if not ids:
                requests.post(f"https://api.telegram.org/bot{token}/editMessageText", json={
                    "chat_id": chat_id, "message_id": msg_id,
                    "text": "📦 <b>لا توجد طلبات نشطة حالياً.</b>", "parse_mode": "HTML"
                })
            else:
                reply_markup = {"inline_keyboard": []}
                for o_id in ids[-20:]:
                    reply_markup["inline_keyboard"].append([
                        {"text": f"📦 {o_id}", "callback_data": f"adminview_{o_id}"}
                    ])
                requests.post(f"https://api.telegram.org/bot{token}/editMessageText", json={
                    "chat_id": chat_id, "message_id": msg_id,
                    "text": "👑 <b>قائمة الإدارة - الطلبات النشطة:</b>\nاضغط على أي طلب لفتحه وإدارته:",
                    "parse_mode": "HTML", "reply_markup": reply_markup
                })
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data.startswith("adminmsg_"):
        order_id = cb_data.replace("adminmsg_", "")
        requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
            "chat_id": chat_id,
            "text": f"📩 اكتب الرسالة التي تريد إرسالها لعميل الطلب:\n<code>{order_id}</code>",
            "parse_mode": "HTML",
            "reply_markup": {"force_reply": True, "selective": True}
        })
        DB.save_pending_action(chat_id, {"action": "admin_send_msg", "order_id": order_id, "original_msg_id": msg_id})
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    # Check state commands
    if cb_data == "inquiry":
        # Force reply to user
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            "chat_id": chat_id,
            "text": "من فضلك أرسل رقم الطلب ثم رقم متابعة الطلب اللي ظهرلك بعد ما بعت الطلب، مفصولين بمسافة.",
            "reply_markup": {"force_reply": True, "selective": True}
        }
        requests.post(url, json=payload)
        DB.save_pending_action(chat_id, {"action": "inquiry"})
        # answer query
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return
        
    elif cb_data == "payment":
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            "chat_id": chat_id,
            "text": "لتأكيد الدفع، أرسل رقم الطلب ثم رقم متابعة الطلب، مفصولين بمسافة.",
            "reply_markup": {"force_reply": True, "selective": True}
        }
        requests.post(url, json=payload)
        DB.save_pending_action(chat_id, {"action": "payment_id"})
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data == "delivery":
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            "chat_id": chat_id,
            "text": "لاستلام أوردرك، أرسل رقم الطلب ثم رقم متابعة الطلب، مفصولين بمسافة.",
            "reply_markup": {"force_reply": True, "selective": True}
        }
        requests.post(url, json=payload)
        DB.save_pending_action(chat_id, {"action": "order_delivery"})
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data == "consultation":
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            "chat_id": chat_id,
            "text": "💡 ممتاز! اترك لنا رقم هاتفك وسيقوم أحد خبرائنا بالتواصل معك في أقرب وقت لتقديم استشارة مجانية حول نشاطك:",
            "reply_markup": {"force_reply": True, "selective": True}
        }
        requests.post(url, json=payload)
        DB.save_pending_action(chat_id, {"action": "free_consultation"})
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data == "pricing":
        msg = "📚 <b>دليل الخدمات والأسعار:</b>\n\n"
        msg += "1️⃣ <b>بناء الهوية الرقمية (Starter):</b> يبدأ من 2,000 ج.م\n"
        msg += "2️⃣ <b>تصميم وتطوير المواقع (Business):</b> يبدأ من 5,000 ج.م\n"
        msg += "3️⃣ <b>برمجة البوتات الذكية (AI Bots):</b> يبدأ من 3,500 ج.م\n"
        msg += "4️⃣ <b>إدارة الحملات الإعلانية (Growth):</b> تحدد حسب الميزانية\n\n"
        msg += "<i>ملاحظة: جميع الأسعار قابلة للتخصيص حسب متطلبات مشروعك بدقة بعد تحليل نشاطك مجاناً عبر موقعنا.</i>"
        requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={"chat_id": chat_id, "text": msg, "parse_mode": "HTML"})
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data == "offers":
        msg = "💼 <b>العروض والخصومات الحصرية:</b>\n\n"
        msg += "🔥 <b>عرض البداية القوية:</b> احصل على تصميم هوية كاملة + بوت تيليجرام للرد الآلي بخصم 20% لفترة محدودة!\n"
        msg += "🚀 <b>عرض المتاجر الإلكترونية:</b> برمجة متجر متكامل مع استضافة مجانية لمدة سنة بأفضل سعر في السوق.\n\n"
        msg += "للطلب والاستفسار، تواصل مع فريق المبيعات من قائمة الدعم الفني."
        requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={"chat_id": chat_id, "text": msg, "parse_mode": "HTML"})
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data == "support":
        msg = "📞 <b>الدعم الفني والمبيعات:</b>\n\n"
        msg += "نحن هنا لخدمتك دائماً. يمكنك التواصل معنا عبر الطرق التالية:\n"
        msg += "📧 البريد الإلكتروني: support@codo1.com\n"
        _cash = load_config().get("vodafone_cash") or ""
        if _cash:
            msg += "💬 واتساب: %s\n" % _cash
        msg += "أو اترك رسالتك هنا وسنقوم بالرد عليك في أقرب وقت!"
        requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={"chat_id": chat_id, "text": msg, "parse_mode": "HTML"})
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    # Admin actions on payments
    if cb_data.startswith("pay_approve_"):
        order_id = cb_data.replace("pay_approve_", "")
        order = DB.get_order(order_id)
        if order:
            # One atomic claim decides the approval. A second press finds the key and
            # does nothing, so the customer is never told twice and no token is resent.
            claimed = Store.set_nx("paid:%s" % order_id, {
                "at": time.strftime("%Y-%m-%d %H:%M:%S"),
                "chat_id": str(chat_id),
            })
            if not claimed:
                requests.post(f"https://api.telegram.org/bot{token}/editMessageText", json={
                    "chat_id": chat_id,
                    "message_id": msg_id,
                    "text": f"✅ الدفع متسجل بالفعل للطلب <code>{order_id}</code>. مفيش حاجة تانية محتاجة تتأكد.",
                    "parse_mode": "HTML"
                })
                requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id, "text": "الدفع متسجل بالفعل"})
                return
            order["payment_status"] = "paid"
            order["paid_at"] = time.strftime("%Y-%m-%d %H:%M:%S")
            DB.save_order(order_id, order)
            # Notify admin
            requests.post(f"https://api.telegram.org/bot{token}/editMessageText", json={
                "chat_id": chat_id,
                "message_id": msg_id,
                "text": f"✅ تم الموافقة على تحويل الدفعة للطلب <code>{order_id}</code> بنجاح وتم تحديث حالة الطلب.",
                "parse_mode": "HTML"
            })
            # Notify user if chat id exists
            user_chat = order_chat_id(order)
            if user_chat:
                usr_msg = f"🎉 <b>تم تأكيد استلام الدفع!</b>\n\nتمت الموافقة على إيصال التحويل الخاص بك بنجاح لطلبك <code>{order_id}</code>.\nتم البدء بالعمل وجاري تنفيذ استراتيجيتك الرقمية."
                requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                    "chat_id": user_chat,
                    "text": usr_msg,
                    "parse_mode": "HTML"
                })
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data.startswith("pay_reject_"):
        order_id = cb_data.replace("pay_reject_", "")
        order = DB.get_order(order_id)
        if order:
            requests.post(f"https://api.telegram.org/bot{token}/editMessageText", json={
                "chat_id": chat_id,
                "message_id": msg_id,
                "text": f"❌ تم رفض إيصال التحويل للطلب <code>{order_id}</code>.",
                "parse_mode": "HTML"
            })
            user_chat = order_chat_id(order)
            if user_chat:
                usr_msg = f"⚠️ <b>تنبيه بخصوص الدفع!</b>\n\nللأسف تم رفض إيصال التحويل المرسل لطلبك <code>{order_id}</code>.\nيرجى التحقق من عملية التحويل وإرسال صورة واضحة مرة أخرى، أو التواصل مع الدعم."
                requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                    "chat_id": user_chat,
                    "text": usr_msg,
                    "parse_mode": "HTML"
                })
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    # Admin cost/developer inline updates
    if cb_data.startswith("setcost_"):
        order_id = cb_data.replace("setcost_", "")
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            "chat_id": chat_id,
            "text": f"أرسل تكلفة الطلب الإجمالية بالجنيه المصري (مثال: 5000) للطلب:\n<code>{order_id}</code>",
            "parse_mode": "HTML",
            "reply_markup": {"force_reply": True, "selective": True}
        }
        requests.post(url, json=payload)
        DB.save_pending_action(chat_id, {"action": "set_cost", "order_id": order_id, "original_msg_id": msg_id})
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data.startswith("setdev_"):
        order_id = cb_data.replace("setdev_", "")
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            "chat_id": chat_id,
            "text": f"أرسل اسم المطور المسؤول عن هذا العمل للطلب:\n<code>{order_id}</code>",
            "parse_mode": "HTML",
            "reply_markup": {"force_reply": True, "selective": True}
        }
        requests.post(url, json=payload)
        DB.save_pending_action(chat_id, {"action": "set_developer", "order_id": order_id, "original_msg_id": msg_id})
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data.startswith("addbtn_"):
        order_id = cb_data.replace("addbtn_", "")
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            "chat_id": chat_id,
            "text": "⚙️ <b>اختر وظيفة الزر المطلوب إضافته للعميل:</b>",
            "parse_mode": "HTML",
            "reply_markup": {
                "inline_keyboard": [
                    [{"text": "💬 عرض رسالة/رابط فقط", "callback_data": f"btnmode_{order_id}_text"}],
                    [{"text": "📸 طلب سكرين شوت تحويل", "callback_data": f"btnmode_{order_id}_screenshot"}],
                    [{"text": "✍️ طلب إجابة نصية للعميل", "callback_data": f"btnmode_{order_id}_input"}]
                ]
            }
        }
        requests.post(url, json=payload)
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data.startswith("btnmode_"):
        # Format: btnmode_{order_id}_{mode}
        parts = cb_data.split("_")
        order_id = parts[1]
        mode = parts[2]
        
        mode_ar = {"text": "رسالة/رابط", "screenshot": "سكرين شوت تحويل", "input": "إجابة نصية"}.get(mode, mode)
        
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            "chat_id": chat_id,
            "text": f"✍️ <b>المطلوب: زر ميزة [{mode_ar}]</b>\n\nأرسل اسم/عنوان الزر للعميل:\nمثال: <code>تأكيد التحويل</code>",
            "parse_mode": "HTML",
            "reply_markup": {"force_reply": True, "selective": True}
        }
        requests.post(url, json=payload)
        DB.save_pending_action(chat_id, {
            "action": "addbtn_get_title",
            "order_id": order_id,
            "mode": mode,
            "original_msg_id": msg_id
        })
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data.startswith("clearbtn_"):
        order_id = cb_data.replace("clearbtn_", "")
        order = DB.get_order(order_id)
        if order:
            order["custom_buttons"] = []
            DB.save_order(order_id, order)
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": f"🗑️ تم حذف جميع الأزرار المخصصة للطلب <code>{order_id}</code> بنجاح.",
                "parse_mode": "HTML"
            })
            update_admin_message(token, chat_id, msg_id, order)
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    elif cb_data.startswith("adminview_"):
        order_id = cb_data.replace("adminview_", "")
        order = DB.get_order(order_id)
        if order:
            update_admin_message(token, chat_id, msg_id, order)
            requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        else:
            requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id, "text": "الطلب غير موجود أو تم حذفه", "show_alert": True})
        return

    elif cb_data.startswith("custombtn_"):
        parts = cb_data.split("_")
        if len(parts) >= 3:
            order_id = parts[1]
            btn_idx = int(parts[2])
            order = DB.get_order(order_id)
            if order and "custom_buttons" in order and len(order["custom_buttons"]) > btn_idx:
                btn = order["custom_buttons"][btn_idx]
                msg_body = btn["msg"]
                mode = btn.get("mode", "text")
                
                # Show client the prompt
                requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                    "chat_id": chat_id,
                    "text": msg_body,
                    "parse_mode": "HTML"
                })
                
                # If needs input, wait for screenshot or text
                if mode == "screenshot":
                    DB.save_pending_action(chat_id, {
                        "action": f"client_custom_screenshot:{order_id}:{btn_idx}"
                    })
                elif mode == "input":
                    DB.save_pending_action(chat_id, {
                        "action": f"client_custom_input:{order_id}:{btn_idx}"
                    })
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id})
        return

    # Order lifecycle updates
    if cb_data.startswith("approve_"):
        order_id = cb_data.replace("approve_", "")
        action = "تأكيد"
        status = "approved"
    elif cb_data.startswith("reject_"):
        order_id = cb_data.replace("reject_", "")
        action = "رفض"
        status = "rejected"
    elif cb_data.startswith("suspend_"):
        order_id = cb_data.replace("suspend_", "")
        action = "تعليق"
        status = "suspended"
    elif cb_data.startswith("delete_"):
        order_id = cb_data.replace("delete_", "")
        order = DB.get_order(order_id)
        user_chat = order_chat_id(order) if order else None
        
        DB.delete_order(order_id)
        
        # update message
        del_msg = f"🗑️ <b>تم حذف هذا الطلب نهائياً من قاعدة البيانات!</b>\nرقم الطلب: <code>{order_id}</code>"
        requests.post(f"https://api.telegram.org/bot{token}/editMessageText", json={
            "chat_id": chat_id,
            "message_id": msg_id,
            "text": del_msg,
            "parse_mode": "HTML"
        })
        
        if user_chat:
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": user_chat,
                "text": f"⚠️ <b>تنبيه بخصوص طلبك!</b>\n\nتم إلغاء وحذف طلبك رقم <code>{order_id}</code> نهائياً من النظام. إذا كان هذا خطأ، يرجى التواصل مع الدعم.",
                "parse_mode": "HTML",
                "reply_markup": {"remove_keyboard": True}
            })
            
        requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id, "text": "تم حذف الطلب نهائياً"})
        return

    if not order_id:
        return

    order = DB.get_order(order_id)
    if not order:
        url = f"https://api.telegram.org/bot{token}/answerCallbackQuery"
        requests.post(url, json={"callback_query_id": cb_id, "text": "الطلب غير موجود في النظام أو تم حذفه", "show_alert": True})
        return

    # Update database
    order["status"] = status
    DB.save_order(order_id, order)

    requests.post(f"https://api.telegram.org/bot{token}/answerCallbackQuery", json={"callback_query_id": cb_id, "text": f"تم {action} الطلب بنجاح"})
    update_admin_message(token, chat_id, msg_id, order)

_lookup_hits = {}


def lookup_allowed(chat_id):
    """At most 8 lookup attempts per chat in ten minutes, counted in the shared store."""
    if store_failures_count("fail:lookup:%s" % chat_id) >= 8:
        return False
    now = time.time()
    with _login_lock:
        hits = [t for t in _lookup_hits.get(str(chat_id), []) if now - t < 600]
        _lookup_hits[str(chat_id)] = hits
        return len(hits) < 8


def note_lookup(chat_id):
    with _login_lock:
        _lookup_hits.setdefault(str(chat_id), []).append(time.time())
    store_failures("fail:lookup:%s" % chat_id, 8)


def bind_user_chat(order, chat_id):
    """Bind the customer's chat the first time the order is claimed; later claims cannot move it.

    The binding lives in its own key so a payment approval that rewrites the order
    cannot drop it, and the first claim wins.
    """
    if not order or not order.get("id"):
        return
    Store.set_nx("chat:%s" % order["id"], str(chat_id))


def order_chat_id(order):
    """The customer's chat for an order: its own binding key first, then the older field."""
    if not order:
        return None
    bound = Store.get("chat:%s" % order.get("id", ""))
    return bound or order.get("user_chat_id")


def order_payment_status(order):
    """Paid means paid: the approval key is authoritative, the order field is the copy."""
    if not order:
        return "unpaid"
    if Store.get("paid:%s" % order.get("id", "")):
        return "paid"
    return order.get("payment_status") or "unpaid"


def lookup_order_for_user(text):
    """Resolve a customer order from their message: the order id plus the last four digits of the order phone.

    Nothing else is accepted: no brand-name lookup, so knowing a brand name is not enough to read or claim an order.
    """
    parts = [p for p in re.split(r"\s+", (text or "").strip()) if p]
    if len(parts) < 2:
        return None
    order = DB.get_order(parts[0])
    if not order:
        return None
    expected = str(order.get("pickup_code") or "")
    given = " ".join(parts[1:]).strip()
    if not expected or not hmac.compare_digest(given.encode("utf-8"), expected.encode("utf-8")):
        return None
    return order


def photo_file_id(photo):
    """Telegram's photo array, guarded: a malformed update must not 500 the webhook."""
    if not isinstance(photo, list) or not photo:
        return None
    last = photo[-1]
    if not isinstance(last, dict):
        return None
    fid = last.get("file_id")
    return fid if isinstance(fid, str) and fid else None


def process_message_update(token, chat_id, text, photo, msg_id):
    pending = DB.get_pending_action(chat_id)
    
    if text == "/admin":
        config = load_config()
        admin_chat_id = config.get("chat_id")
        if str(chat_id) == str(admin_chat_id):
            DB.delete_pending_action(chat_id)
            ids = DB.order_ids()
                
            if not ids:
                requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={"chat_id": chat_id, "text": "📦 <b>لا توجد طلبات نشطة حالياً.</b>", "parse_mode": "HTML"})
                return
                
            reply_markup = {"inline_keyboard": []}
            for o_id in ids[-20:]: # Show up to 20 recent orders
                reply_markup["inline_keyboard"].append([
                    {"text": f"📦 عرض الطلب: {o_id}", "callback_data": f"adminview_{o_id}"}
                ])
                
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id, 
                "text": "👑 <b>قائمة الإدارة - الطلبات النشطة:</b>\nاضغط على أي طلب لفتحه وإدارته:", 
                "parse_mode": "HTML",
                "reply_markup": reply_markup
            })
            return

    if text == "/start":
        DB.delete_pending_action(chat_id)
        msg_text = "👋 <b>مرحباً بك في بوت خدمة العملاء والمبيعات!</b>\n\nأنا الموظف الافتراضي المخصص لخدمتك وتلبية طلباتك على مدار الساعة.\nمن فضلك اختر إحدى الخدمات من القائمة أدناه لتنفيذها فوراً:"
        reply_markup = {
            "inline_keyboard": [
                [
                    {"text": "🚀 استلم أوردراتك (تسليم فوري)", "callback_data": "delivery"}
                ],
                [
                    {"text": "📋 استعلام عن طلب حالي", "callback_data": "inquiry"},
                    {"text": "💳 إرسال إيصال الدفع", "callback_data": "payment"}
                ],
                [
                    {"text": "💡 طلب استشارة مجانية", "callback_data": "consultation"},
                    {"text": "📚 دليل الخدمات والأسعار", "callback_data": "pricing"}
                ],
                [
                    {"text": "💼 عروض وخصومات حصريّة", "callback_data": "offers"},
                    {"text": "📞 الدعم الفني", "callback_data": "support"}
                ]
            ]
        }
        requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
            "chat_id": chat_id,
            "text": msg_text,
            "parse_mode": "HTML",
            "reply_markup": reply_markup
        })
        return

    if not pending:
        return

    action = pending.get("action")
    if action in ("inquiry", "order_delivery", "payment_id"):
        if not lookup_allowed(chat_id):
            DB.delete_pending_action(chat_id)
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": "❌ محاولات كتير في وقت قصير. جرّب تاني بعد شوية.",
                "reply_to_message_id": msg_id
            })
            return
        note_lookup(chat_id)
    ADMIN_ACTIONS = ("set_cost", "set_developer", "admin_send_msg", "addbtn_get_title", "addbtn_get_msg")
    if action in ADMIN_ACTIONS and str(chat_id) != str(load_config().get("chat_id") or ""):
        DB.delete_pending_action(chat_id)
        return
    order_id = pending.get("order_id")
    orig_msg_id = pending.get("original_msg_id")

    if action == "set_cost":
        order = DB.get_order(order_id)
        if order:
            order["cost"] = f"{text} ج.م"
            DB.save_order(order_id, order)
            DB.delete_pending_action(chat_id)
            # Acknowledge to admin
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": f"💵 تم تحديد التكلفة: <b>{text} ج.م</b> للطلب <code>{order_id}</code>" ,
                "parse_mode": "HTML",
                "reply_to_message_id": msg_id
            })
            update_admin_message(token, chat_id, orig_msg_id, order)
            
    elif action == "set_developer":
        order = DB.get_order(order_id)
        if order:
            order["developer"] = text
            DB.save_order(order_id, order)
            DB.delete_pending_action(chat_id)
            # Acknowledge to admin
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": f"👨‍💻 تم تعيين المطور: <b>{text}</b> للطلب <code>{order_id}</code>" ,
                "parse_mode": "HTML",
                "reply_to_message_id": msg_id
            })
            update_admin_message(token, chat_id, orig_msg_id, order)

    elif action == "admin_send_msg":
        order = DB.get_order(order_id)
        if order:
            user_chat = order_chat_id(order)
            DB.delete_pending_action(chat_id)
            if user_chat:
                requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                    "chat_id": user_chat,
                    "text": f"📩 <b>رسالة من الإدارة بخصوص طلبك ({order.get('business_name')}):</b>\n\n{text}",
                    "parse_mode": "HTML"
                })
                requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                    "chat_id": chat_id,
                    "text": f"✅ تم إرسال الرسالة بنجاح للعميل ({order.get('business_name')}).",
                    "reply_to_message_id": msg_id
                })
            else:
                requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                    "chat_id": chat_id,
                    "text": "❌ لا يوجد Chat ID لهذا العميل. لم يتواصل العميل مع البوت بعد.",
                    "reply_to_message_id": msg_id
                })

    elif action == "addbtn_get_title":
        # Save title, move to get msg prompt
        mode = pending.get("mode")
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            "chat_id": chat_id,
            "text": f"💬 أرسل الآن الرسالة/الطلب الذي سيظهر للعميل عند ضغط الزر <b>[{text}]</b>:",
            "parse_mode": "HTML",
            "reply_markup": {"force_reply": True, "selective": True}
        }
        requests.post(url, json=payload)
        DB.save_pending_action(chat_id, {
            "action": "addbtn_get_msg",
            "order_id": order_id,
            "mode": mode,
            "title": text,
            "original_msg_id": orig_msg_id
        })
        return

    elif action == "addbtn_get_msg":
        mode = pending.get("mode")
        title = pending.get("title")
        order = DB.get_order(order_id)
        if order:
            if "custom_buttons" not in order:
                order["custom_buttons"] = []
            order["custom_buttons"].append({
                "text": title,
                "mode": mode,
                "msg": text
            })
            DB.save_order(order_id, order)
            DB.delete_pending_action(chat_id)
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": f"✅ تم إضافة الزر المخصص <b>[{title}]</b> بنجاح للطلب <code>{order_id}</code>",
                "parse_mode": "HTML",
                "reply_to_message_id": msg_id
            })
            update_admin_message(token, chat_id, orig_msg_id, order)
        return

    elif action.startswith("client_custom_input:"):
        # Format: client_custom_input:{order_id}:{btn_idx}
        parts = action.split(":")
        order_id = parts[1]
        btn_idx = int(parts[2])
        
        order = DB.get_order(order_id)
        DB.delete_pending_action(chat_id)
        
        if order and "custom_buttons" in order and len(order["custom_buttons"]) > btn_idx:
            btn = order["custom_buttons"][btn_idx]
            btn_title = btn["text"]
            
            # Forward input to admin
            config = load_config()
            admin_chat_id = config.get("chat_id")
            
            admin_text = f"✍️ <b>إجابة جديدة من العميل بخصوص زر مخصص!</b>\n\n"
            admin_text += f"🏢 <b>البراند:</b> {html.escape(str(order.get('business_name') or ''))}\n"
            admin_text += f"🆔 <b>رقم الطلب:</b> <code>{order_id}</code>\n"
            admin_text += f"🔘 <b>الزر المخصص:</b> {btn_title}\n"
            admin_text += f"━━━━━━━━━━━━━━━━━━\n"
            admin_text += f"📝 <b>إجابة العميل:</b>\n{html.escape(str(text or ''))}"
            
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": admin_chat_id,
                "text": admin_text,
                "parse_mode": "HTML"
            })
            
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": "✅ تم إرسال إجابتك للإدارة بنجاح. شكراً لك!"
            })
        return

    elif action == "inquiry":
        # Search by order_id or brand name
        order = lookup_order_for_user(text)
        
        DB.delete_pending_action(chat_id)
        if not order:
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": "❌ لم نتمكن من العثور على طلب بهذه البيانات. تأكد من رقم الطلب ورقم متابعة الطلب، وأرسلهما مرة أخرى.",
                "reply_to_message_id": msg_id
            })
            return

        # Save user chat_id to the order so we can send push messages later
        order_id = order["id"]
        bind_user_chat(order, chat_id)

        status_ar = {
            "pending": "⏳ قيد المراجعة والدراسة",
            "approved": "✅ تم تأكيد وقبول طلبك وجاري التنفيذ",
            "rejected": "❌ تم رفض الطلب (يرجى الاتصال بنا)",
            "suspended": "⚠️ معلق مؤقتاً"
        }.get(order.get("status"), order.get("status"))

        pay_status = order.get("payment_status", "unpaid")
        cost = order.get("cost", "لم تحدد بعد")
        dev = order.get("developer", "لم يحدد بعد")
        brand = order.get("business_name", "")

        msg_body = f"<b>📋 تفاصيل الطلب الخاص بك:</b>\n\n"
        msg_body += f"🏢 <b>اسم البراند:</b> {brand}\n"
        msg_body += f"🆔 <b>رقم الطلب:</b> <code>{order_id}</code>\n"
        msg_body += f"🚦 <b>حالة الطلب:</b> {status_ar}\n"
        msg_body += f"👨‍💻 <b>المطور المسؤول:</b> {dev}\n"
        msg_body += f"💵 <b>التكلفة الإجمالية:</b> {cost}\n"
        
        if pay_status == "paid":
            msg_body += f"💳 <b>حالة الدفع:</b> ✅ تم دفع كامل المبلغ / العربون وجاري العمل."
        else:
            msg_body += f"💳 <b>حالة الدفع:</b> ❌ لم يتم دفع العربون بعد.\n\n"
            msg_body += f"💸 <b>طريقة التحويل المعتمدة:</b>\n"
            _cash = load_config().get("vodafone_cash") or ""
            if _cash:
                msg_body += f"يرجى تحويل نصف التكلفة كعربون استلام لبدء العمل على الرقم التالي:\n"
                msg_body += f"<code>{_cash}</code> (فودافون كاش)\n"
            msg_body += f"بعد التحويل، يرجى الضغط على زر 'تأكيد الدفع' وإرفاق صورة الإيصال."

        payload = {
            "chat_id": chat_id,
            "text": msg_body,
            "parse_mode": "HTML"
        }
        
        reply_markup = {"inline_keyboard": []}
        if "custom_buttons" in order:
            for idx, btn in enumerate(order["custom_buttons"]):
                reply_markup["inline_keyboard"].append([
                    {"text": btn["text"], "callback_data": f"custombtn_{order_id}_{idx}"}
                ])
        
        if reply_markup["inline_keyboard"]:
            payload["reply_markup"] = reply_markup

        requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json=payload)

    elif action == "free_consultation":
        DB.delete_pending_action(chat_id)
        requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
            "chat_id": chat_id,
            "text": "✅ شكراً لك! تم تسجيل طلبك بنجاح. سيقوم أحد خبرائنا بالاتصال بك على هذا الرقم قريباً.",
            "reply_to_message_id": msg_id
        })
        # notify admin
        config = load_config()
        admin_chat_id = config.get("chat_id")
        requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
            "chat_id": admin_chat_id,
            "text": f"💡 <b>طلب استشارة مجانية جديد:</b>\n\nالرقم المرسل: {text}\nيرجى التواصل معه في أقرب وقت.",
            "parse_mode": "HTML"
        })

    elif action == "order_delivery":
        order = lookup_order_for_user(text)
            
        DB.delete_pending_action(chat_id)
        if not order:
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": "❌ لم نتمكن من العثور على طلب بهذه البيانات. تأكد من رقم الطلب ورقم متابعة الطلب، وأرسلهما مرة أخرى.",
                "reply_to_message_id": msg_id
            })
            return

        order_id = order["id"]
        bind_user_chat(order, chat_id)

        pay_status = order_payment_status(order)
        cost = order.get("cost", "لم تحدد بعد")
        brand = order.get("business_name", "")

        # Status only. Nothing here hands the customer a credential: delivery is his to
        # send by hand, so this step never reveals a token, a key or a chat id.
        if pay_status == "paid":
            msg_body = f"✅ <b>تم تأكيد دفعك بنجاح للبراند: {brand}.</b>\n\n"
            msg_body += "طلبك شغال عليه، وهنبعتلك كل حاجة خاصة بمشروعك على نفس الدردشة دي أول ما تخلص. شكراً لثقتك."
        else:
            msg_body = f"⚠️ <b>عذراً، لا يمكننا تسليم الأوردر في الوقت الحالي!</b>\n\n"
            msg_body += f"البراند: <b>{brand}</b>\n"
            msg_body += f"لم تقم بدفع كافة المستحقات المطلوبة. يرجى سداد المبلغ المتبقي لتفعيل الخدمة واستلام الأوردر.\n"
            msg_body += f"💵 التكلفة الإجمالية المطلوبة: <b>{cost}</b>\n\n"
            msg_body += f"لإتمام الدفع، يرجى الضغط على زر تأكيد الدفع من القائمة الرئيسية."

        requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
            "chat_id": chat_id,
            "text": msg_body,
            "parse_mode": "HTML"
        })

    elif action == "payment_id":
        order = lookup_order_for_user(text)
        
        if not order:
            DB.delete_pending_action(chat_id)
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": "❌ لم نتمكن من العثور على طلب بهذه البيانات. تأكد من رقم الطلب ورقم متابعة الطلب، وأرسلهما مرة أخرى.",
                "reply_to_message_id": msg_id
            })
            return

        order_id = order["id"]
        bind_user_chat(order, chat_id)

        # Prompt for screenshot
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            "chat_id": chat_id,
            "text": f"✅ تم العثور على البراند: <b>{html.escape(str(order.get('business_name') or ''))}</b>.\n\nيرجى إرسال صورة إيصال التحويل (Screenshot) الآن:",
            "parse_mode": "HTML",
            "reply_markup": {"force_reply": True, "selective": True}
        }
        requests.post(url, json=payload)
        DB.save_pending_action(chat_id, {"action": "payment_photo", "order_id": order_id})

    elif action == "payment_photo":
        if not photo:
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": "❌ خطأ: يرجى إرسال إيصال الدفع كصورة وليس كملف أو نص.",
                "reply_markup": {"force_reply": True, "selective": True}
            })
            return

        # Largest photo size
        file_id = photo_file_id(photo)
        order = DB.get_order(order_id)
        if not order:
            DB.delete_pending_action(chat_id)
            return
        if not file_id:
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": "❌ مش قادر أقرأ الصورة دي. جرّب تبعت السكرين شوت تاني.",
                "reply_markup": {"force_reply": True, "selective": True}
            })
            return

        # Keep the proof retrievable from the order itself: the file id and the message
        # it came in survive the admin chat being tidied up. Its own key, so a
        # concurrent write to the order cannot drop it.
        Store.set("proof:%s" % order_id, {
            "file_id": file_id,
            "message_id": msg_id,
            "chat_id": str(chat_id),
            "at": time.strftime("%Y-%m-%d %H:%M:%S"),
        })

        DB.delete_pending_action(chat_id)

        # Notify admin chat
        config = load_config()
        admin_chat_id = config.get("chat_id")
        
        admin_text = f"📬 <b>إيصال تحويل دفعة جديد!</b>\n\n"
        admin_text += f"🏢 <b>البراند:</b> {html.escape(str(order.get('business_name') or ''))}\n"
        admin_text += f"🆔 <b>رقم الطلب:</b> <code>{order_id}</code>\n"
        admin_text += f"💵 <b>التكلفة:</b> {html.escape(str(order.get('cost') or ''))}\n"
        admin_text += f"📞 <b>الهاتف:</b> {html.escape(str(order.get('phone') or ''))}\n\n"
        admin_text += f"يرجى التحقق من عملية التحويل عبر رقم فودافون كاش واتخاذ القرار:"

        reply_markup = {
            "inline_keyboard": [
                [
                    {"text": "✅ موافقة وتأكيد الدفع", "callback_data": f"pay_approve_{order_id}"},
                    {"text": "❌ رفض الإيصال", "callback_data": f"pay_reject_{order_id}"}
                ]
            ]
        }

        # Send photo to admin
        photo_url = f"https://api.telegram.org/bot{token}/sendPhoto"
        res = requests.post(photo_url, json={
            "chat_id": admin_chat_id,
            "photo": file_id,
            "caption": admin_text,
            "parse_mode": "HTML",
            "reply_markup": reply_markup
        })

        if res.status_code == 200:
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": "👍 <b>تم إرسال إيصال التحويل بنجاح!</b>\n\nجاري مراجعة التحويل وتدقيق العملية من قبل الإدارة وسوف نخطرك هنا فور تأكيد الدفع."
            })
        else:
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": f"❌ عذراً، حدث خطأ أثناء إرسال الصورة للإدارة. يرجى المحاولة لاحقاً."
            })

    elif action.startswith("client_custom_screenshot:"):
        if not photo:
            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": "❌ خطأ: يرجى إرسال الإثبات كصورة وليس كملف أو نص.",
                "reply_markup": {"force_reply": True, "selective": True}
            })
            return

        parts = action.split(":")
        order_id = parts[1]
        btn_idx = int(parts[2])

        order = DB.get_order(order_id)
        DB.delete_pending_action(chat_id)

        if order and "custom_buttons" in order and len(order["custom_buttons"]) > btn_idx:
            btn = order["custom_buttons"][btn_idx]
            btn_title = btn["text"]
            file_id = photo_file_id(photo)
            if not file_id:
                requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                    "chat_id": chat_id,
                    "text": "❌ مش قادر أقرأ الصورة دي. جرّب تبعت السكرين شوت تاني."
                })
                return
            Store.set("proof:%s" % order_id, {
                "file_id": file_id,
                "message_id": msg_id,
                "chat_id": str(chat_id),
                "at": time.strftime("%Y-%m-%d %H:%M:%S"),
            })

            config = load_config()
            admin_chat_id = config.get("chat_id")

            admin_text = f"📸 <b>إيصال/صورة جديدة مرسلة من العميل!</b>\n\n"
            admin_text += f"🏢 <b>البراند:</b> {html.escape(str(order.get('business_name') or ''))}\n"
            admin_text += f"🆔 <b>رقم الطلب:</b> <code>{order_id}</code>\n"
            admin_text += f"🔘 <b>الزر المخصص:</b> {btn_title}"

            requests.post(f"https://api.telegram.org/bot{token}/sendPhoto", json={
                "chat_id": admin_chat_id,
                "photo": file_id,
                "caption": admin_text,
                "parse_mode": "HTML"
            })

            requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
                "chat_id": chat_id,
                "text": "✅ تم إرسال الصورة/السكرين شوت للإدارة بنجاح. شكراً لك!"
            })

def update_admin_message(token, chat_id, msg_id, order):
    order_id = order["id"]
    name = html.escape(str(order["business_name"]))
    biz_type = html.escape(str(order["business_type"]))
    phone = html.escape(str(order["phone"]))
    email = html.escape(str(order["email"] or "N/A"))
    
    inst = html.escape(str(order["socials"].get("instagram", "N/A")))
    tik = html.escape(str(order["socials"].get("tiktok", "N/A")))
    fb = html.escape(str(order["socials"].get("facebook", "N/A")))
    
    p_desc = html.escape(str(order.get("project_description", "لا يوجد")))
    budget = html.escape(str(order.get("budget_range", "غير محدد")))
    audience = html.escape(str(order.get("target_audience", "غير محدد")))
    comps = html.escape(str(order.get("competitors", "لا يوجد")))
    colors = html.escape(str(order.get("preferred_colors", "غير محدد")))
    
    cost = html.escape(str(order.get("cost", "لم تحدد بعد")))
    dev = html.escape(str(order.get("developer", "لم يحدد بعد")))
    pay_status = "✅ تم الدفع" if order_payment_status(order) == "paid" else "❌ لم يتم الدفع"
    
    status_emoji = {
        "pending": "⏳ قيد الانتظار",
        "approved": "✅ تم تأكيد الطلب",
        "rejected": "❌ تم رفض الطلب",
        "suspended": "⏳ تم تعليق الطلب"
    }.get(order.get("status"), "Status Updated")

    msg = f"<b>📊 طلب تحليل نشاط تجاري جديد</b>\n"
    msg += f"━━━━━━━━━━━━━━━━━━\n"
    msg += f"🆔 <b>رقم الطلب:</b> <code>{order_id}</code>\n"
    msg += f"🏢 <b>اسم النشاط:</b> {name}\n"
    msg += f"🏷️ <b>النوع:</b> {biz_type}\n"
    msg += f"📞 <b>رقم الهاتف:</b> {phone}\n"
    msg += f"📧 <b>البريد:</b> {email}\n"
    msg += f"━━━━━━━━━━━━━━━━━━\n"
    msg += f"📝 <b>وصف المشروع:</b>\n{p_desc}\n"
    msg += f"💰 <b>الميزانية:</b> {budget}\n"
    msg += f"👥 <b>الجمهور المستهدف:</b> {audience}\n"
    msg += f"🏁 <b>المنافسون:</b> {comps}\n"
    msg += f"🎨 <b>الألوان المفضلة:</b> {colors}\n"
    msg += f"━━━━━━━━━━━━━━━━━━\n"
    msg += f"🌐 <b>التواصل الاجتماعي:</b>\n"
    msg += f"  • إنستجرام: {inst}\n"
    msg += f"  • تيك توك: {tik}\n"
    msg += f"  • فيسبوك: {fb}\n"
    msg += f"━━━━━━━━━━━━━━━━━━\n"
    msg += f"📊 <b>تفاصيل العمل الحالية:</b>\n"
    msg += f"💵 <b>التكلفة:</b> {cost}\n"
    msg += f"👨‍💻 <b>المطور:</b> {dev}\n"
    msg += f"💳 <b>حالة الدفع:</b> {pay_status}\n"
    msg += f"🚦 <b>الحالة الحالية:</b> {status_emoji}\n"
    msg += f"━━━━━━━━━━━━━━━━━━\n"
    msg += f"⚙️ <b>التحكم في حالة الطلب والعمليات:</b>"

    reply_markup = {
        "inline_keyboard": [
            [
                {"text": "✅ قبول", "callback_data": f"approve_{order_id}"},
                {"text": "⏳ تعليق", "callback_data": f"suspend_{order_id}"},
                {"text": "❌ رفض", "callback_data": f"reject_{order_id}"}
            ],
            [
                {"text": "💰 تحديد التكلفة", "callback_data": f"setcost_{order_id}"},
                {"text": "👨‍💻 تعيين مطور", "callback_data": f"setdev_{order_id}"}
            ],
            [
                {"text": "🔘 إضافة زر للعميل", "callback_data": f"addbtn_{order_id}"},
                {"text": "🗑️ حذف أزرار العميل", "callback_data": f"clearbtn_{order_id}"}
            ],
            [
                {"text": "📩 إرسال رسالة للعميل", "callback_data": f"adminmsg_{order_id}"}
            ],
            [
                {"text": "🗑️ حذف الطلب نهائياً", "callback_data": f"delete_{order_id}"}
            ],
            [
                {"text": "🔙 العودة لقائمة الطلبات", "callback_data": "admin_back"}
            ]
        ]
    }

    # Try editMessageText first; if fails (e.g. message too long or same), send new
    edit_url = f"https://api.telegram.org/bot{token}/editMessageText"
    res = requests.post(edit_url, json={
        "chat_id": chat_id,
        "message_id": msg_id,
        "text": msg,
        "parse_mode": "HTML",
        "reply_markup": reply_markup
    })
    # If edit fails, send as new message
    if res.status_code != 200:
        requests.post(f"https://api.telegram.org/bot{token}/sendMessage", json={
            "chat_id": chat_id,
            "text": msg,
            "parse_mode": "HTML",
            "reply_markup": reply_markup
        })


# Local development only: poll Telegram when there is no public webhook.
if not ON_VERCEL and os.environ.get("LOCAL_TELEGRAM_POLLING") == "1":
    threading.Thread(target=telegram_polling, daemon=True).start()


# --------------------------------------------------------------------------- visits
# A pageview counter that lives in the same store as everything else. No third-party
# script, no cookie of its own, no raw IP: a device is a keyed hash that cannot be
# turned back into an address. The page never waits on it and never fails because of it.
TRACK_COOKIE = "codo_vskip"          # set on a device that must never be counted
TRACK_SOURCES = ("tiktok", "instagram", "google", "direct", "unknown")
TRACK_PATHS = ("/", "/index.html", "/order.html", "/myorders.html")
TRACK_DAYS = 90                      # daily rows kept
TRACK_CHART_DAYS = 14

_BOT_RE = re.compile(
    r"bot|crawler|spider|slurp|headless|lighthouse|vercel-screenshot|facebookexternalhit|"
    r"whatsapp|telegrambot|bingpreview|python-requests|curl/|wget|monitor",
    re.I,
)


def cairo_now():
    """Wall clock in the owner's timezone, so 'today' means his day, not UTC's."""
    try:
        from zoneinfo import ZoneInfo
        return datetime.now(ZoneInfo("Africa/Cairo"))
    except Exception:
        return datetime.now(timezone(timedelta(hours=2)))


def visit_hash(ip, ua):
    """A stable device mark: keyed hash of IP + browser. Nothing reversible is stored."""
    key = _session_key() or b"codo"
    raw = "%s|%s" % (ip or "", (ua or "")[:300])
    return hmac.new(key, raw.encode("utf-8"), hashlib.sha256).hexdigest()[:16]


def excluded_ips():
    raw = (os.environ.get("TRACK_EXCLUDE_IPS") or "").strip()
    return [part.strip() for part in raw.split(",") if part.strip()]


def ip_is_office(ip):
    """Office/own networks: an exact address, or a prefix such as '41.44.'. Env only."""
    if not ip:
        return False
    for rule in excluded_ips():
        if ip == rule or (rule.endswith(".") and ip.startswith(rule)):
            return True
    return False


def device_is_skipped(client_id):
    if not client_id:
        return False
    try:
        return bool(Store.get("vskip:%s" % client_id))
    except Exception:
        return False


def visit_source(referrer, query):
    """Which door the visitor came through: tiktok, instagram, google, direct, unknown."""
    host = ""
    try:
        if referrer:
            host = (urlsplit(referrer).hostname or "").lower()
    except Exception:
        host = ""
    utm = ""
    match = re.search(r"(?:^|[?&])utm_source=([^&]{1,40})", query or "")
    if match:
        utm = unquote(match.group(1)).strip().lower()
    if host.endswith("tiktok.com") or utm in ("tiktok", "tt", "tiktok_ads"):
        return "tiktok"
    if host.endswith("instagram.com") or utm in ("instagram", "ig", "instagram_ads"):
        return "instagram"
    if re.match(r"^(www\.)?google\.", host) or utm == "google":
        return "google"
    if not host and not utm:
        return "direct"
    if host.endswith("vercel.app") or host in ("codo.site", "codo.eg", "localhost", "127.0.0.1"):
        return "direct"          # a move inside our own pages is not a new source
    return "unknown"


def visits_doc():
    try:
        doc = Store.get("vdays")
    except Exception:
        return {}
    return doc if isinstance(doc, dict) else {}


def record_visit(source, mark, day):
    """Count one pageview. Never raises: a visitor's page must not fail on this."""
    if not Store.configured():
        return
    try:
        doc = visits_doc()
        row = doc.get(day)
        if not isinstance(row, dict):
            row = {}
        row["v"] = int(row.get("v") or 0) + 1
        sources = row.get("s") if isinstance(row.get("s"), dict) else {}
        sources[source] = int(sources.get(source) or 0) + 1
        row["s"] = sources
        row["u"] = int(row.get("u") or 0)
        seen_key = "vu:%s" % day
        try:
            seen = Store.get(seen_key)
        except Exception:
            seen = None
        if not isinstance(seen, dict):
            seen = {}
        if mark not in seen:
            seen[mark] = 1
            row["u"] += 1
            try:
                Store.set(seen_key, seen, ttl=TRACK_DAYS * 86400)
            except Exception:
                pass
        doc[day] = row
        if len(doc) > TRACK_DAYS:
            for old in sorted(doc.keys())[:-TRACK_DAYS]:
                doc.pop(old, None)
        Store.set("vdays", doc)
        try:
            Store.incr("vtotal")
        except Exception:
            pass
    except Exception as exc:
        app.logger.warning("visit not counted: %s", type(exc).__name__)


@app.route("/api/track", methods=["POST"])
def track_visit():
    """One pageview from a public page. Always 204, whatever happens underneath."""
    try:
        if not Store.configured():
            return ("", 204)
        if is_admin():
            return ("", 204)                       # the owner's own logged-in browser
        if request.cookies.get(TRACK_COOKIE):
            return ("", 204)                       # a device marked as not-to-be-counted
        client_id = read_client_value(request.cookies.get(CLIENT_COOKIE, ""))
        if device_is_skipped(client_id):
            return ("", 204)
        ip = client_ip()
        if ip_is_office(ip):
            return ("", 204)
        purpose = (request.headers.get("Sec-Purpose") or request.headers.get("Purpose") or "").lower()
        if purpose.startswith("prefetch") or purpose.startswith("prerender"):
            return ("", 204)
        ua = (request.headers.get("User-Agent") or "").strip()
        if not ua or _BOT_RE.search(ua):
            return ("", 204)
        data = request.get_json(silent=True) or {}
        path = str(data.get("p") or "/").split("?")[0]
        if len(path) > 120:
            return ("", 204)
        path = path.rstrip("/") or "/"
        if path not in TRACK_PATHS:
            return ("", 204)
        referrer = str(data.get("r") or "")[:300]
        query = str(data.get("q") or "")[:200]
        record_visit(visit_source(referrer, query), visit_hash(ip, ua), cairo_now().date().isoformat())
    except Exception as exc:
        app.logger.warning("track failed: %s", type(exc).__name__)
    return ("", 204)


def visit_row(doc, day):
    row = doc.get(day) if isinstance(doc.get(day), dict) else {}
    sources = row.get("s") if isinstance(row.get("s"), dict) else {}
    return {
        "date": day,
        "visits": int(row.get("v") or 0),
        "unique": int(row.get("u") or 0),
        "sources": {name: int(sources.get(name) or 0) for name in TRACK_SOURCES},
    }


@app.route("/api/admin/visits", methods=["GET"])
def admin_visits():
    """The owner-only card: today, yesterday, all time, today's devices, sources, 14 days."""
    blocked = require_admin()
    if blocked:
        return blocked
    if not Store.configured():
        return jsonify({"ok": False, "error": "no_store"}), 503
    doc = visits_doc()
    today = cairo_now().date()
    days = [(today - timedelta(days=offset)).isoformat() for offset in range(TRACK_CHART_DAYS - 1, -1, -1)]
    try:
        total = int(Store.get("vtotal") or 0)
    except Exception:
        total = 0
    return jsonify({
        "ok": True,
        "today": visit_row(doc, today.isoformat()),
        "yesterday": visit_row(doc, (today - timedelta(days=1)).isoformat()),
        "total": total,
        "days": [visit_row(doc, day) for day in days],
        "kept_days": TRACK_DAYS,
    })


@app.route("/api/admin/visits/reset", methods=["POST"])
def admin_visits_reset():
    """Clear the counter (a fresh start, or after test visits)."""
    blocked = require_admin()
    if blocked:
        return blocked
    try:
        doc = visits_doc()
        for day in list(doc.keys()):
            try:
                Store.delete("vu:%s" % day)
            except Exception:
                pass
        Store.delete("vdays")
        Store.delete("vtotal")
    except Exception:
        return jsonify({"ok": False, "error": "store"}), 503
    return jsonify({"ok": True, "cleared": True})


@app.route("/api/admin/track-exclude", methods=["POST"])
def admin_track_exclude():
    """Mark this device as not-to-be-counted, so the owner's own visits stay out."""
    blocked = require_admin()
    if blocked:
        return blocked
    client_id = read_client_value(request.cookies.get(CLIENT_COOKIE, ""))
    if client_id:
        try:
            Store.set("vskip:%s" % client_id, 1)
        except Exception:
            pass
    resp = make_response(jsonify({"ok": True}))
    resp.set_cookie(TRACK_COOKIE, "1", max_age=400 * 86400, httponly=True, secure=True,
                    samesite="Lax", path="/")
    return resp



# --------------------------------------------------------------------------- partners
# The same order system, sold by the month to other companies. A company is a tenant:
# its stores, orders, chats and customers live under keys built from ITS id only, so one
# company's data cannot be reached with another company's session, whatever id is guessed.
TENANT_COOKIE = "codo_tenant"
TENANT_TTL = 30 * 86400
TENANT_PRICE = 300                     # EGP per month
TENANT_GRACE_DAYS = 3                  # days of grace after the paid period ends
TENANT_REMIND_DAYS = 3                 # a nudge this many days before it ends
TENANT_STATUSES = ("pending", "active", "disabled")


def tenant_key(tid, *parts):
    return ":".join(["t", tid] + [str(p) for p in parts])


def get_tenant(tid):
    if not tid or not re.match(r"^[A-Za-z0-9_\-]{8,40}$", tid):
        return None
    try:
        tenant = Store.get(tenant_key(tid))
    except Exception:
        return None
    return tenant if isinstance(tenant, dict) else None


def save_tenant(tenant):
    Store.set(tenant_key(tenant["id"]), tenant)
    try:
        Store.set("tslug:%s" % tenant["slug"], tenant["id"])
        Store.set("temail:%s" % tenant["email"], tenant["id"])
    except Exception:
        pass
    return tenant


def tenant_by_slug(slug):
    try:
        tid = Store.get("tslug:%s" % slug)
    except Exception:
        return None
    return get_tenant(tid) if tid else None


def tenant_by_email(email):
    try:
        tid = Store.get("temail:%s" % (email or "").strip().lower())
    except Exception:
        return None
    return get_tenant(tid) if tid else None


def tenant_slug(name):
    base = slugify(name) or "company"
    slug = base
    n = 1
    while tenant_by_slug(slug):
        n += 1
        slug = "%s-%d" % (base, n)
        if n > 50:
            slug = "%s-%s" % (base, secrets.token_hex(3))
            break
    return slug


def make_tenant_session(tid):
    sig = _sign("tenant:%s" % tid)
    return "%s.%s" % (tid, sig) if sig else ""


def read_tenant_session(value):
    if not value or "." not in value:
        return ""
    tid, sig = value.rsplit(".", 1)
    if not re.match(r"^[A-Za-z0-9_\-]{8,40}$", tid):
        return ""
    expected = _sign("tenant:%s" % tid)
    if not expected or not hmac.compare_digest(sig, expected):
        return ""
    return tid


def current_tenant():
    tid = read_tenant_session(request.cookies.get(TENANT_COOKIE, ""))
    return get_tenant(tid) if tid else None


def require_tenant():
    tenant = current_tenant()
    if not tenant:
        return jsonify({"ok": False, "error": "unauthorized"}), 401
    return None


def paid_until_ts(tenant):
    try:
        return float(tenant.get("paid_until") or 0)
    except Exception:
        return 0.0


def tenant_state(tenant):
    """active / grace / blocked / pending, plus the dates the dashboard shows."""
    if not tenant:
        return {"state": "none"}
    paid = paid_until_ts(tenant)
    now = time.time()
    days_left = int((paid - now) // 86400) if paid else None
    if tenant.get("status") == "disabled":
        state = "blocked"
    elif not paid:
        state = "pending"
    elif now <= paid:
        state = "active"
    elif now <= paid + TENANT_GRACE_DAYS * 86400:
        state = "grace"
    else:
        state = "blocked"
    return {
        "state": state,
        "paid_until": time.strftime("%Y-%m-%d", time.localtime(paid)) if paid else None,
        "days_left": days_left,
        "grace_days": TENANT_GRACE_DAYS,
        "price": TENANT_PRICE,
    }


def tenant_writable(tenant):
    """Grace still works; only a fully blocked subscription stops writes. Data is kept."""
    return tenant_state(tenant)["state"] in ("active", "grace")


def tenant_stores(tid):
    try:
        stores = Store.get(tenant_key(tid, "stores")) or []
    except Exception:
        stores = []
    return stores if isinstance(stores, list) else []


def tenant_order_ids(tid):
    try:
        ids = Store.get(tenant_key(tid, "order_ids")) or []
    except Exception:
        ids = []
    return ids if isinstance(ids, list) else []


def tenant_get_order(tid, order_id):
    """An order is read by tenant + id together. There is no path that reads it by id alone."""
    if not tid or not re.match(r"^[A-Za-z0-9_\-]{6,40}$", order_id or ""):
        return None
    try:
        order = Store.get(tenant_key(tid, "order", order_id))
    except Exception:
        return None
    return order if isinstance(order, dict) else None


def tenant_save_order(tid, order):
    Store.set(tenant_key(tid, "order", order["id"]), order)
    ids = tenant_order_ids(tid)
    if order["id"] not in ids:
        ids.insert(0, order["id"])
        Store.set(tenant_key(tid, "order_ids"), ids[:2000])
    return order


def issue_tenant_code(tenant, reuse=True):
    """The same 6-digit code flow the customers get, for a company signing in."""
    email = (tenant.get("email") or "").strip().lower()
    if not email:
        return False, 0, "no_email"
    record = Store.get(tenant_key(tenant["id"], "verify")) or {}
    if not isinstance(record, dict):
        record = {}
    same = record.get("email") == email
    if reuse and same and int(record.get("exp") or 0) > time.time():
        wait = int(VERIFY_RESEND_SECONDS - (time.time() - float(record.get("sent_at") or 0)))
        return True, max(0, wait), "reused"
    if same:
        wait = int(VERIFY_RESEND_SECONDS - (time.time() - float(record.get("sent_at") or 0)))
        if wait > 0:
            return False, wait, "wait"
    if not rate_limit("t-code-mail", email, 3, 3600) or not rate_limit("t-code-ip", client_ip(), 10, 3600):
        return False, 0, "email_limit"
    code = new_verification_code()
    Store.set(tenant_key(tenant["id"], "verify"), {
        "email": email,
        "hash": _code_hash(code, email),
        "exp": int(time.time()) + VERIFY_TTL,
        "attempts": 0,
        "sent_at": time.time(),
    }, ttl=VERIFY_TTL + 3600)
    sent = send_tenant_code_email(email, code, tenant)
    return sent, 0, ("sent" if sent else "mail_failed")


def send_tenant_code_email(email, code, tenant):
    cfg = load_config()
    if not (cfg["smtp_user"] and cfg["smtp_password"]):
        return False
    mail = EmailMessage()
    mail["Subject"] = "كود الدخول — codo للأعمال"
    mail["From"] = cfg["smtp_user"]
    mail["To"] = email
    mail.set_content("\n".join([
        "كود الدخول لحساب شركتك على codo:",
        "",
        "    %s" % code,
        "",
        "الكود شغال ١٠ دقايق من دلوقتي.",
        "لو مش إنت اللي طلبت الكود، اتجاهل الإيميل ده.",
        "",
        tenant.get("name") or "",
        "",
        "codo",
    ]))
    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=6) as server:
            server.login(cfg["smtp_user"], cfg["smtp_password"])
            server.send_message(mail)
        return True
    except Exception as exc:
        app.logger.warning("tenant code mail failed: %s", type(exc).__name__)
        return False


def tenant_view(tenant):
    if not tenant:
        return {}
    state = tenant_state(tenant)
    tid = tenant["id"]
    stores = tenant_stores(tid)
    return {
        "id": tid,
        "name": tenant.get("name"),
        "slug": tenant.get("slug"),
        "email": tenant.get("email"),
        "whatsapp": tenant.get("whatsapp"),
        "created_at": tenant.get("created_at"),
        "status": tenant.get("status"),
        "verified": bool(tenant.get("verified")),
        "subscription": state,
        "stores_count": len(stores),
        "orders_count": len(tenant_order_ids(tid)),
    }


@app.route("/api/t/signup", methods=["POST"])
def tenant_signup():
    """A company asks for an account: name, email, WhatsApp. Email is proved by code."""
    if not Store.configured():
        return jsonify({"ok": False, "error": "الخدمة مش جاهزة دلوقتي. جرّب بعد شوية."}), 503
    if not rate_limit("t-signup", client_ip(), 5, 3600):
        return jsonify({"ok": False, "error": "محاولات كتير. جرّب بعد شوية."}), 429
    data = request.get_json(silent=True) or {}
    name = clean(data.get("name"), 80)
    if len(name) < 2:
        return jsonify({"ok": False, "error": "اكتب اسم الشركة."}), 400
    email = (data.get("email") or "").strip().lower()
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]{2,}$", email):
        return jsonify({"ok": False, "error": "اكتب إيميل صحيح."}), 400
    whatsapp = re.sub(r"[^0-9+]", "", str(data.get("whatsapp") or ""))[:20]
    if len(whatsapp) < 8:
        return jsonify({"ok": False, "error": "اكتب رقم واتساب صحيح."}), 400
    existing = tenant_by_email(email)
    if existing:
        sent, retry_after, reason = issue_tenant_code(existing, reuse=False)
        return jsonify({
            "ok": True, "existing": True, "sent": sent, "retry_after": retry_after,
            "reason": reason, "name": existing.get("name"),
            "message": "الإيميل ده عليه حساب بالفعل. بعتنالك كود دخول.",
        })
    tenant = {
        "id": secrets.token_urlsafe(12).replace("-", "").replace("_", "")[:16],
        "name": name,
        "slug": tenant_slug(name),
        "email": email,
        "whatsapp": whatsapp,
        "status": "pending",
        "verified": False,
        "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "paid_until": 0,
    }
    save_tenant(tenant)
    remember_tenant(tenant["id"])
    sent, retry_after, reason = issue_tenant_code(tenant, reuse=False)
    return jsonify({
        "ok": True, "existing": False, "sent": sent, "retry_after": retry_after,
        "reason": reason, "tenant": tenant_view(tenant),
    })


@app.route("/api/t/code", methods=["POST"])
def tenant_send_code():
    """Ask for a fresh code (login, or another code at signup)."""
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    tenant = tenant_by_email(email)
    if not tenant:
        return jsonify({"ok": False, "error": "مفيش حساب بالإيميل ده."}), 404
    sent, retry_after, reason = issue_tenant_code(tenant, reuse=False)
    if reason in ("wait", "email_limit"):
        return jsonify({"ok": False, "error": "استنى شوية قبل ما تطلب كود تاني.",
                        "retry_after": retry_after, "reason": reason}), 429
    return jsonify({"ok": True, "sent": sent, "reason": reason})


@app.route("/api/t/verify", methods=["POST"])
def tenant_verify():
    """Check the code, mark the company verified, and give this browser its session."""
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    code = re.sub(r"\D", "", str(data.get("code") or ""))[:6]
    tenant = tenant_by_email(email)
    if not tenant:
        return jsonify({"ok": False, "error": "مفيش حساب بالإيميل ده."}), 404
    record = Store.get(tenant_key(tenant["id"], "verify")) or {}
    if not isinstance(record, dict) or not record.get("hash"):
        return jsonify({"ok": False, "error": "اطلب كود جديد.", "reason": "no_code"}), 400
    if record.get("email") != email:
        return jsonify({"ok": False, "error": "الكود مش للإيميل ده.", "reason": "wrong_email"}), 400
    if int(record.get("exp") or 0) < time.time():
        return jsonify({"ok": False, "error": "الكود انتهت صلاحيته. اطلب كود جديد.", "reason": "expired"}), 400
    if int(record.get("attempts") or 0) >= VERIFY_ATTEMPTS:
        return jsonify({"ok": False, "error": "محاولات كتير. اطلب كود جديد.", "reason": "too_many"}), 429
    if not hmac.compare_digest(record.get("hash", ""), _code_hash(code, email)):
        record["attempts"] = int(record.get("attempts") or 0) + 1
        Store.set(tenant_key(tenant["id"], "verify"), record, ttl=VERIFY_TTL + 3600)
        left = max(0, VERIFY_ATTEMPTS - record["attempts"])
        return jsonify({"ok": False, "error": "الكود غلط. فاضل %d محاولات." % left,
                        "reason": "wrong", "attempts_left": left}), 400
    tenant["verified"] = True
    if tenant.get("status") == "pending":
        tenant["status"] = "pending_payment"
    save_tenant(tenant)
    try:
        Store.delete(tenant_key(tenant["id"], "verify"))
    except Exception:
        pass
    resp = make_response(jsonify({"ok": True, "tenant": tenant_view(tenant)}))
    resp.set_cookie(TENANT_COOKIE, make_tenant_session(tenant["id"]), max_age=TENANT_TTL,
                    httponly=True, secure=True, samesite="Lax", path="/")
    return resp


@app.route("/api/t/session", methods=["GET"])
def tenant_session():
    tenant = current_tenant()
    return jsonify({"ok": True, "authenticated": bool(tenant), "tenant": tenant_view(tenant) if tenant else None})


@app.route("/api/t/logout", methods=["POST"])
def tenant_logout():
    resp = make_response(jsonify({"ok": True}))
    resp.delete_cookie(TENANT_COOKIE, path="/")
    return resp


@app.route("/api/t/me", methods=["GET"])
def tenant_me():
    blocked = require_tenant()
    if blocked:
        return blocked
    tenant = current_tenant()
    view = tenant_view(tenant)
    view["stores"] = tenant_stores(tenant["id"])
    view["writable"] = tenant_writable(tenant)
    return jsonify({"ok": True, "tenant": view})


@app.route("/api/t/stores", methods=["POST"])
def tenant_add_store():
    blocked = require_tenant()
    if blocked:
        return blocked
    tenant = current_tenant()
    if not tenant_writable(tenant):
        return jsonify({"ok": False, "error": "الاشتراك متوقف. فعّله الأول."}), 402
    data = request.get_json(silent=True) or {}
    name = clean(data.get("name"), 80)
    if len(name) < 2:
        return jsonify({"ok": False, "error": "اكتب اسم المتجر."}), 400
    stores = tenant_stores(tenant["id"])
    if len(stores) >= 200:
        return jsonify({"ok": False, "error": "الحد الأقصى ٢٠٠ متجر."}), 400
    store = {
        "id": secrets.token_urlsafe(9),
        "name": name,
        "whatsapp": re.sub(r"[^0-9+]", "", str(data.get("whatsapp") or ""))[:20],
        "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
    }
    stores.insert(0, store)
    Store.set(tenant_key(tenant["id"], "stores"), stores)
    return jsonify({"ok": True, "store": store, "link": "/b/%s?s=%s" % (tenant["slug"], store["id"])})


@app.route("/api/t/orders", methods=["GET"])
def tenant_orders():
    blocked = require_tenant()
    if blocked:
        return blocked
    tenant = current_tenant()
    rows = []
    for order_id in tenant_order_ids(tenant["id"])[:200]:
        order = tenant_get_order(tenant["id"], order_id)
        if not order:
            continue
        rows.append({
            "id": order.get("id"),
            "store_id": order.get("store_id"),
            "business_name": order.get("business_name"),
            "customer_name": order.get("customer_name"),
            "phone": order.get("phone"),
            "email": order.get("email"),
            "status": order.get("status"),
            "created_at": order.get("created_at"),
        })
    return jsonify({"ok": True, "orders": rows, "count": len(rows)})


@app.route("/api/t/order/<order_id>", methods=["GET"])
def tenant_order(order_id):
    blocked = require_tenant()
    if blocked:
        return blocked
    tenant = current_tenant()
    order = tenant_get_order(tenant["id"], order_id)
    if not order:
        return jsonify({"ok": False, "error": "not_found"}), 404
    view = {k: v for k, v in order.items() if k not in ("access_token", "client_id")}
    view["chat"] = chat_view(load_chat(_chat_key(tenant_key(tenant["id"], "order", order_id))))
    return jsonify({"ok": True, "order": view})


# ---- admin: the platform owner sees every company, and confirms the money
@app.route("/api/admin/tenants", methods=["GET"])
def admin_tenants():
    blocked = require_admin()
    if blocked:
        return blocked
    try:
        ids = Store.get("tenant_ids") or []
    except Exception:
        ids = []
    rows = []
    for tid in (ids if isinstance(ids, list) else []):
        tenant = get_tenant(tid)
        if tenant:
            rows.append(tenant_view(tenant))
    return jsonify({"ok": True, "tenants": rows, "count": len(rows)})


def remember_tenant(tid):
    try:
        ids = Store.get("tenant_ids") or []
        if not isinstance(ids, list):
            ids = []
        if tid not in ids:
            ids.insert(0, tid)
            Store.set("tenant_ids", ids[:5000])
    except Exception:
        pass


@app.route("/api/admin/tenant/<tid>/confirm", methods=["POST"])
def admin_tenant_confirm(tid):
    """The owner saw the Vodafone Cash / InstaPay transfer: add a month and switch it on."""
    blocked = require_admin()
    if blocked:
        return blocked
    tenant = get_tenant(tid)
    if not tenant:
        return jsonify({"ok": False, "error": "not_found"}), 404
    data = request.get_json(silent=True) or {}
    months = 1
    try:
        months = max(1, min(12, int(data.get("months") or 1)))
    except Exception:
        months = 1
    base = max(time.time(), paid_until_ts(tenant))
    tenant["paid_until"] = base + months * 30 * 86400
    tenant["status"] = "active"
    tenant["last_payment_at"] = time.strftime("%Y-%m-%d %H:%M:%S")
    tenant["last_payment_ref"] = str(data.get("ref") or "")[:60]
    save_tenant(tenant)
    remember_tenant(tid)
    return jsonify({"ok": True, "tenant": tenant_view(tenant)})


@app.route("/api/admin/tenant/<tid>", methods=["DELETE"])
def admin_tenant_delete(tid):
    """Remove a company and everything it owns (test accounts, or a real cancellation)."""
    blocked = require_admin()
    if blocked:
        return blocked
    tenant = get_tenant(tid)
    if not tenant:
        return jsonify({"ok": False, "error": "not_found"}), 404
    try:
        for order_id in tenant_order_ids(tid):
            Store.delete(tenant_key(tid, "order", order_id))
            Store.delete(_chat_key(tenant_key(tid, "order", order_id)))
        Store.delete(tenant_key(tid, "order_ids"))
        Store.delete(tenant_key(tid, "stores"))
        Store.delete(tenant_key(tid, "verify"))
        Store.delete(tenant_key(tid))
        Store.delete("tslug:%s" % tenant.get("slug"))
        Store.delete("temail:%s" % tenant.get("email"))
        ids = Store.get("tenant_ids") or []
        if isinstance(ids, list) and tid in ids:
            ids = [i for i in ids if i != tid]
            Store.set("tenant_ids", ids)
    except Exception:
        return jsonify({"ok": False, "error": "store"}), 503
    return jsonify({"ok": True, "deleted": tid})


@app.route("/api/admin/tenant/<tid>/status", methods=["POST"])
def admin_tenant_status(tid):
    blocked = require_admin()
    if blocked:
        return blocked
    tenant = get_tenant(tid)
    if not tenant:
        return jsonify({"ok": False, "error": "not_found"}), 404
    data = request.get_json(silent=True) or {}
    status = str(data.get("status") or "")
    if status not in TENANT_STATUSES:
        return jsonify({"ok": False, "error": "bad_status"}), 400
    tenant["status"] = status
    save_tenant(tenant)
    return jsonify({"ok": True, "tenant": tenant_view(tenant)})



if __name__ == "__main__":
    print("codo1 dev server on http://127.0.0.1:8000 (storage=%s)" % Store.backend())
    app.run(host="127.0.0.1", port=8000, debug=False)
