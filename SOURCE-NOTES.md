# Where this site is edited

This repository holds the **built static export** of codo, and it is the source of truth for
https://yasenzeb.github.io/codo/. There is no Next.js source project in the workspace that
produced it, so edits are made directly in the exported files and pushed here.

If the original Next.js project turns up again, it must be brought back in line with the
changes below **before** anyone builds from it, or the build will silently reintroduce them.

## Changes made directly in the export

1. **Story section animation** (`_next/static/site/chunks/201ts4f0eubt2.js`)
   The GSAP scroll sequence referenced three targets that no longer exist in the hero markup:
   two tweens on `[data-letter="W"] img` / `[data-letter="H"] img` (the old W/H letter images)
   and one combined tween on `[data-letter="W"] img,[data-letter="H"] img`. The null targets
   aborted the timeline, so the story panels never advanced and the contact panel and
   «ليه نضيع وقت؟» never appeared. Those three tweens were deleted. Do not re-add them unless
   the `data-letter` letter images come back.

2. **Language chip hidden** (`_next/static/site/chunks/3j5yuuc7hpfak.css`)
   `.notch-language{display:none!important}`. The EN chip linked to `/en/codo/`, which 404s
   because the export ships no English route. Remove this rule and point the chip at a real
   route if an English version is ever built.

3. **RTL mirroring of the story panels** (`_next/static/site/chunks/3j5yuuc7hpfak.css`)
   `.brand-questions-panel`, `.brand-capabilities-row` and `.brand-intro-statement` are set to
   `direction:rtl`. They were laid out LTR inside an RTL page, which pinned the content to the
   left with an empty right half.

4. **Order page styling** (`order.css`, `order.html`, `order.js`)
   Sage accent, ink selection state, pill buttons, 12px fields with a sage focus ring, Arabic
   placeholders, and the paired form rows stacked under 520px.

5. **Ringtone button could not be unmuted** (`_next/static/site/chunks/201ts4f0eubt2.js`)
   The mute toggle called `play()` and then the effect's cleanup ran `pause()` on the same
   element, so the play promise rejected with AbortError and the catch set the muted state
   again: the ringtone could never be switched on. The click path now defers its `play()` by
   90 ms (after the cleanup) and both play paths ignore AbortError. The component's source
   project needs the same change; the real fix is to not pause in the effect cleanup.

6. **Payment page** (`pay.html`, `pay.css`, `pay.js`, `api/pay.py`, `pay-vodafone-cash.png`)
   A standalone payment page with its own link. Nothing on the site links to it and it is
   `noindex`. A 4-digit code opens the amount and the details; the customer transfers the
   amount on Vodafone Cash and uploads the receipt, which is mailed to `ORDER_NOTIFY_TO`.
   Codes live in the same `codo_kv` store as the orders (`pay:codes`), payment moments in
   `pay:events`, and the admin endpoints (`/api/pay/admin/codes`, `/api/pay/events`,
   `/api/pay/admin/ping`) read the `X-Codo-Key` header, taken from `PAY_ADMIN_KEY` or
   `ADMIN_PASSWORD`. Mail reuses `SMTP_USER` / `SMTP_APP_PASSWORD`. `vercel.json` builds
   `pay.html`, `api/pay.py` and root `*.png`, and routes `/api/pay/*` to the pay function and
   `/pay` to the page.
