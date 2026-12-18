#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
إرسال "السلام عليكم" من واتساب ويب لأرقام من ملف numbers.txt

طريقة الشغل:
  1) أول مرة:  python whatsapp_sender.py --login
     بيفتح كروم على web.whatsapp.com ويستنى تمسح كود QR من الموبايل.
     بعد كده الجلسة بتتحفظ في فولدر chrome-profile جنب السكريبت، مش هتحتاج كود تاني.

  2) الإرسال:  python whatsapp_sender.py --send
     بيبعت لكل رقم لسه ما اتبعتلهوش، بفاصل عشوائي 25-45 ثانية،
     ويسجل كل نتيجة في sent.csv، ولما تشغله تاني بيكمّل من حيث وقف.

  3) الحالة:   python whatsapp_sender.py --status
     بيوريك اتبعت كام وفاضل كام من غير ما يفتح المتصفح.

أوامر إضافية:
  --limit 20        يبعت 20 رقم بس في المرة دي
  --dry-run         يقولك هيبعت لمين من غير ما يبعت فعلاً
  --retry-failed    يعيد المحاولة للأرقام اللي فشلت قبل كده
"""

import argparse
import csv
import datetime as dt
import random
import re
import sys
import time
from pathlib import Path

BASE = Path(__file__).resolve().parent
PROFILE_DIR = BASE / "chrome-profile"
NUMBERS_FILE = BASE / "numbers.txt"
SENT_FILE = BASE / "sent.csv"
LOG_FILE = BASE / "run.log"

MESSAGE = "السلام عليكم"
COUNTRY_CODE = "20"  # مصر: 01xxxxxxxxx -> 201xxxxxxxxx

OK = "sent"
NOT_ON_WA = "not_on_whatsapp"
FAILED = "failed"

COMPOSE_SELECTORS = [
    'footer div[contenteditable="true"]',
    'div[contenteditable="true"][data-tab="10"]',
    'div[contenteditable="true"][role="textbox"]',
]

LOGIN_SELECTORS = [
    "#pane-side",
    '[data-testid="chat-list"]',
    'div[aria-label][role="grid"]',
]

INVALID_WORDS = [
    "invalid", "غير صالح", "not on whatsapp", "غير موجود على واتساب",
    "phone number shared via url is invalid",
]

WARN_WORDS = [
    "temporarily banned", "banned", "restricted", "suspended",
    "محظور", "تم تقييد", "تم إيقاف", "حظر",
]


def log(msg):
    line = "[%s] %s" % (dt.datetime.now().strftime("%H:%M:%S"), msg)
    print(line)
    try:
        with LOG_FILE.open("a", encoding="utf-8") as f:
            f.write(line + "\n")
    except OSError:
        pass


def normalize(raw):
    """يحوّل أي شكل رقم لصيغة 01xxxxxxxxx، ويرجّع None لو مش رقم مصري صالح."""
    digits = re.sub(r"\D", "", raw or "")
    if digits.startswith("0020"):
        digits = "0" + digits[4:]
    elif digits.startswith("20") and len(digits) == 12:
        digits = "0" + digits[2:]
    if re.fullmatch(r"01\d{9}", digits):
        return digits
    return None


def load_numbers():
    if not NUMBERS_FILE.exists():
        sys.exit("مفيش ملف numbers.txt جنب السكريبت. حط الأرقام فيه، سطر لكل رقم.")
    numbers, seen, bad = [], set(), 0
    for line in NUMBERS_FILE.read_text(encoding="utf-8-sig").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        num = normalize(line)
        if num is None:
            bad += 1
            continue
        if num not in seen:
            seen.add(num)
            numbers.append(num)
    if bad:
        log("تجاهلت %d سطر مش رقم مصري صالح" % bad)
    return numbers


def load_history():
    """يقرا sent.csv ويرجّع dict: الرقم -> آخر حالة."""
    history = {}
    if not SENT_FILE.exists():
        return history
    with SENT_FILE.open("r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            num = normalize(row.get("number", ""))
            if num:
                history[num] = row.get("status", FAILED)
    return history


def save_result(number, status, note=""):
    new_file = not SENT_FILE.exists()
    with SENT_FILE.open("a", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        if new_file:
            writer.writerow(["number", "status", "time", "note"])
        writer.writerow([
            number,
            status,
            dt.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            note,
        ])
        f.flush()


def build_driver():
    try:
        from selenium import webdriver
        from selenium.webdriver.chrome.options import Options
    except ImportError:
        sys.exit("سيلينيوم مش متسطّب. شغّل:  pip install selenium")

    options = Options()
    options.add_argument("--user-data-dir=%s" % PROFILE_DIR)
    options.add_argument("--profile-directory=Default")
    options.add_argument("--no-first-run")
    options.add_argument("--no-default-browser-check")
    options.add_argument("--start-maximized")
    options.add_argument("--disable-blink-features=AutomationControlled")
    options.add_experimental_option("excludeSwitches", ["enable-automation"])
    options.add_experimental_option("useAutomationExtension", False)
    return webdriver.Chrome(options=options)


def find_first(driver, selectors):
    from selenium.webdriver.common.by import By
    for selector in selectors:
        try:
            elements = driver.find_elements(By.CSS_SELECTOR, selector)
        except Exception:
            continue
        for element in elements:
            try:
                if element.is_displayed():
                    return element
            except Exception:
                continue
    return None


def visible_text(driver):
    try:
        return driver.execute_script(
            "return document.body ? document.body.innerText : '';"
        ) or ""
    except Exception:
        return ""


def wait_login(driver, timeout=300):
    """يستنى لحد ما المستخدم يمسح كود QR."""
    from selenium.webdriver.common.by import By
    log("افتح واتساب على الموبايل: الإعدادات > الأجهزة المرتبطة > ربط جهاز")
    log("امسح الكود اللي في المتصفح. مستني...")
    started = time.time()
    while time.time() - started < timeout:
        if find_first(driver, LOGIN_SELECTORS):
            log("تم تسجيل الدخول، الجلسة اتحفظت.")
            return True
        if driver.find_elements(By.CSS_SELECTOR, 'canvas[aria-label*="Scan"], canvas'):
            pass
        time.sleep(2)
    log("ما وصلش تسجيل دخول في الوقت المحدد. شغّل --login تاني.")
    return False


def banner_warning(driver):
    """يرجّع نص التحذير لو ظهر أي تحذير أو حظر، وإلا None."""
    from selenium.webdriver.common.by import By
    dialogs = driver.find_elements(By.CSS_SELECTOR, '[role="dialog"]')
    for dialog in dialogs:
        try:
            text = (dialog.text or "").lower()
        except Exception:
            continue
        if any(word in text for word in WARN_WORDS):
            return text[:300]
    return None


def open_chat(driver, number, timeout=40):
    """يفتح شات الرقم. يرجّع 'ok' أو 'not_on_whatsapp' أو 'failed'."""
    from selenium.webdriver.common.by import By
    international = COUNTRY_CODE + number[1:]
    driver.get("https://web.whatsapp.com/send?phone=%s" % international)

    started = time.time()
    while time.time() - started < timeout:
        warning = banner_warning(driver)
        if warning:
            raise RuntimeError("تحذير من واتساب: %s" % warning)

        if find_first(driver, COMPOSE_SELECTORS):
            return "ok"

        dialogs = driver.find_elements(By.CSS_SELECTOR, '[role="dialog"]')
        for dialog in dialogs:
            try:
                text = (dialog.text or "").lower()
            except Exception:
                continue
            if any(word in text for word in INVALID_WORDS):
                return NOT_ON_WA

        body = visible_text(driver).lower()
        if any(word in body for word in INVALID_WORDS[:2]) and "whatsapp" in body:
            return NOT_ON_WA

        time.sleep(1)
    return FAILED


def send_message(driver, timeout=25):
    """يكتب الرسالة ويضغط Enter، ويتأكد إن الصندوق فضى."""
    from selenium.webdriver.common.keys import Keys
    box = find_first(driver, COMPOSE_SELECTORS)
    if box is None:
        return False
    box.click()
    time.sleep(random.uniform(0.8, 1.8))
    box.send_keys(MESSAGE)
    time.sleep(random.uniform(0.6, 1.4))
    box.send_keys(Keys.ENTER)

    started = time.time()
    while time.time() - started < timeout:
        warning = banner_warning(driver)
        if warning:
            raise RuntimeError("تحذير من واتساب: %s" % warning)
        try:
            leftover = (box.text or "").strip()
        except Exception:
            leftover = ""
        if leftover == "":
            return True
        time.sleep(1)
    return False


def pending_numbers(numbers, history, retry_failed=False):
    out = []
    for number in numbers:
        status = history.get(number)
        if status in (OK, NOT_ON_WA):
            continue
        if status == FAILED and not retry_failed:
            continue
        out.append(number)
    return out


def cmd_status():
    numbers = load_numbers()
    history = load_history()
    sent = sum(1 for n in numbers if history.get(n) == OK)
    missing = sum(1 for n in numbers if history.get(n) == NOT_ON_WA)
    failed = sum(1 for n in numbers if history.get(n) == FAILED)
    left = len(numbers) - sent - missing
    print("إجمالي الأرقام: %d" % len(numbers))
    print("اتبعت: %d" % sent)
    print("مش على واتساب: %d" % missing)
    print("فشل: %d" % failed)
    print("فاضل: %d" % left)


def cmd_send(limit=None, dry_run=False, retry_failed=False,
             delay_min=25, delay_max=45, pause_every=20):
    numbers = load_numbers()
    history = load_history()
    queue = pending_numbers(numbers, history, retry_failed)
    if limit:
        queue = queue[:limit]

    log("مطلوب إرسال %d رقم" % len(queue))
    if not queue:
        log("مفيش أرقام فاضلة. خلصت.")
        return
    if dry_run:
        for number in queue:
            print("هيبعت لـ %s" % number)
        return

    driver = build_driver()
    stopped = None
    try:
        driver.get("https://web.whatsapp.com")
        if not wait_login(driver, timeout=300):
            return

        sent_now = 0
        for index, number in enumerate(queue, start=1):
            log("[%d/%d] %s" % (index, len(queue), number))
            try:
                state = open_chat(driver, number)
                if state == NOT_ON_WA:
                    save_result(number, NOT_ON_WA, "الرقم مش على واتساب")
                    log("  مش على واتساب")
                elif state == "ok":
                    if send_message(driver):
                        save_result(number, OK)
                        sent_now += 1
                        log("  اتبعت")
                    else:
                        save_result(number, FAILED, "الصندوق ما فضاش بعد Enter")
                        log("  فشل: الصندوق ما فضاش")
                else:
                    save_result(number, FAILED, "الشات ما فتحش")
                    log("  فشل: الشات ما فتحش")
            except RuntimeError as error:
                stopped = str(error)
                save_result(number, FAILED, stopped)
                log("وقفت: %s" % stopped)
                break
            except Exception as error:  # مشكلة في المتصفح أو الصفحة
                save_result(number, FAILED, type(error).__name__)
                log("  خطأ: %s" % error)

            if index < len(queue):
                wait = random.uniform(delay_min, delay_max)
                if pause_every and index % pause_every == 0:
                    wait = random.uniform(180, 360)
                    log("استراحة %d دقيقة بعد %d رسالة" % (wait // 60, index))
                else:
                    log("استنى %.0f ثانية" % wait)
                time.sleep(wait)
        log("خلصت. اتبعت في الجلسة دي: %d" % sent_now)
    finally:
        driver.quit()
        if stopped:
            log("آخر سبب للتوقف: %s" % stopped)


def main():
    parser = argparse.ArgumentParser(
        description="إرسال السلام عليكم من واتساب ويب لأرقام من numbers.txt"
    )
    parser.add_argument("--login", action="store_true",
                        help="افتح واتساب وسجّل الدخول بكود QR (مرة واحدة)")
    parser.add_argument("--send", action="store_true", help="ابعت للأرقام الفاضلة")
    parser.add_argument("--status", action="store_true", help="وريني الحالة")
    parser.add_argument("--limit", type=int, help="حد أقصى للأرقام في المرة دي")
    parser.add_argument("--dry-run", action="store_true",
                        help="قول هيبعت لمين من غير إرسال")
    parser.add_argument("--retry-failed", action="store_true",
                        help="أعد المحاولة للأرقام اللي فشلت")
    parser.add_argument("--delay-min", type=int, default=25)
    parser.add_argument("--delay-max", type=int, default=45)
    args = parser.parse_args()

    if args.status:
        cmd_status()
    elif args.send:
        cmd_send(limit=args.limit, dry_run=args.dry_run,
                 retry_failed=args.retry_failed,
                 delay_min=args.delay_min, delay_max=args.delay_max)
    elif args.login:
        driver = build_driver()
        try:
            driver.get("https://web.whatsapp.com")
            wait_login(driver, timeout=600)
        finally:
            driver.quit()
    else:
        parser.print_help()
        print()
        cmd_status()


if __name__ == "__main__":
    main()
