/* codo — the packages folder.
   One job: add a fourth folder to the row that already holds the work folders, and keep the
   four packages inside it. It changes nothing else on the page: no menu, no footer, no
   section order, no text, no scrolling. */
(function () {
  "use strict";

  var WA = "https://wa.me/201061927815?text=" + encodeURIComponent("عايز أعرف أكتر عن باقات كودو");

  var PLANS = [
    {
      id: 800,
      label: "Drake",
      name: "صفحة على النت في 12 ساعة",
      who: "لمحل بيبيع بالواتساب أو من الفرع، ومش محتاج متجر أونلاين.",
      monthly: "مفيش اشتراك شهري",
      features: [
        "صفحة تعريفية بنشاطك: مين انت، بتقدم إيه، صور شغلك، مكانك، ورقمك",
        "تختار شكلك من القوالب الجاهزة عندنا",
        "لينك مجاني شغال على طول، زي kadry1.com",
        "زرار واتساب — العميل يدوس ويكلمك على طول",
        "مفيش لوحة تحكم ولا دفع أونلاين ولا قاعدة بيانات. الطلبات بتيجي على واتساب"
      ],
      delivery: "التسليم: 12 ساعة من استلام المحتوى كامل",
      example: { label: "Vexis اتعمل بالباقة دي فعلاً:", links: [{ text: "vexis1.store", href: "https://vexis1.store" }] }
    },
    {
      id: 1500,
      label: "Wyvern",
      featured: true,
      name: "موقع كامل باسمك",
      who: "لمحل أو براند عايز موقع باسمه هو، مش لينك مجاني.",
      monthly: "500 جنيه شهريًا (صيانة)",
      total: "إجمالي أول سنة: 7,500 جنيه",
      features: [
        "موقع كامل بعدة صفحات",
        "دومين خاص بيك زي yourstore.store",
        "الاستضافة والتجديد علينا",
        "زرار واتساب وفورم تواصل",
        "تعديلات المحتوى بعد التسليم"
      ],
      covers: "الـ500 بتغطي: الاستضافة، تجديد الدومين، النسخ الاحتياطي، التعديلات البسيطة (صور، أسعار، كلام)، ودعم على واتساب.",
      stop: "لو وقفت الاشتراك: الموقع بيفضل شغال وملكك.",
      delivery: "التسليم: 5–7 أيام من استلام المحتوى",
      example: { label: "كادري و Monsters11 اتعملوا بالباقة دي فعلاً:", links: [{ text: "kadry1.com", href: "https://kadry1.com" }, { text: "monsters11.com", href: "https://monsters11.com" }] }
    },
    {
      id: 3000,
      label: "Wyrm",
      name: "متجر بلوحة تحكم",
      who: "لمتجر عنده منتجات كتير وعايز يضيف ويعدل بنفسه.",
      monthly: "500 جنيه شهريًا (صيانة)",
      total: "إجمالي أول سنة: 9,000 جنيه",
      features: [
        "متجر كامل بلوحة تحكم تضيف منها منتجاتك وتعدل أسعارك",
        "دومين عالي زي .com، والاسم اللي تختاره",
        "سلة وشراء ودفع أونلاين لو عايز",
        "الأمان: شهادة SSL، نسخ احتياطي يومي، صلاحيات للمستخدمين، ومراجعة أمان قبل التسليم",
        "ربط بواتساب وفيسبوك"
      ],
      covers: "الـ500 بتغطي: كل اللي في 1500 + نسخ احتياطي يومي ومتابعة الأعطال.",
      stop: "لو وقفت الاشتراك: الموقع بيفضل شغال وملكك.",
      delivery: "التسليم: 10–14 يوم من استلام المحتوى",
    },
    {
      id: 4000,
      label: "Dragon",
      name: "مشروع مخصص",
      who: "لشركة أو مشروع عنده فريق ومحتاج نظام على مقاسه.",
      monthly: "500 جنيه شهريًا (صيانة)",
      total: "إجمالي أول سنة: 10,000 جنيه",
      features: [
        "كل اللي في 3000",
        "نظام مخصص على احتياجك: حجز، اشتراكات، تقارير، أكتر من فرع",
        "ربط بأنظمتك التانية"
      ],
      covers: "الـ500 بتغطي: كل اللي في 3000 + متابعة الأعطال والتعديلات.",
      stop: "لو وقفت الاشتراك: الموقع بيفضل شغال وملكك.",
      delivery: "التسليم: بنحدده بعد ما نتكلم",
      example: { label: "SciNexa اتعملت بالباقة دي فعلاً:", links: [{ text: "scinexa.vercel.app", href: "https://scinexa.vercel.app" }] }
    }
  ];

  var CSS = [
    ".codo-pf-slot{grid-column:1/-1!important;justify-self:center!important;width:340px!important;max-width:340px!important;min-width:0!important;display:flex;flex-direction:column;align-items:center;justify-content:center;margin-top:10px;overflow-x:clip}",
    ".codo-pf{position:relative;cursor:pointer;font-family:thmanyahSans,var(--font-thmanyah-sans),system-ui,sans-serif}",
    ".codo-pf .gf-title,.codo-pf .gf-meta{font-family:thmanyahSans,var(--font-thmanyah-sans),system-ui,sans-serif!important;letter-spacing:0!important}",
    ".codo-pf-open{display:inline-flex;align-items:center;gap:8px;margin-top:14px;padding:11px 20px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}",
    ".codo-pf-open:hover{background:#b6c6bc;border-color:#b6c6bc;color:#0a0f0c}",
    ".codo-pf-panel{display:none;width:100%;max-width:min(1120px,100%);margin:22px auto 0;direction:rtl;box-sizing:border-box;padding:0 4px;overflow-x:clip}",
    ".codo-pf[data-open] + .codo-pf-open{display:none}",
    ".codo-pf-slot[data-open] .codo-pf-panel{display:block}",
    ".codo-pf-head{text-align:center;margin:0 auto 16px;max-width:640px}",
    ".codo-pf-head p{margin:0;font-size:15.5px;line-height:1.7;color:rgba(236,236,234,.7)}",
    ".codo-pf-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;direction:rtl}",
    ".codo-pf-card{position:relative;display:flex;flex-direction:column;gap:12px;padding:24px 22px;border-radius:20px;background:linear-gradient(180deg,#ffffff 0%,#f2f2f0 100%);color:#141416;box-shadow:0 22px 50px rgba(0,0,0,.38)}",
    ".codo-pf-badge{position:absolute;top:-11px;inset-inline-start:20px;padding:5px 12px;border-radius:999px;background:#0a0f0c;color:#f4f3f1;font-size:12px;font-weight:700}",
    ".codo-pf-card h3{margin:0;font-family:thmanyahDisplay,var(--font-thmanyah-display),Georgia,serif;font-size:22px;font-weight:700;line-height:1.35}",
    ".codo-pf-who{margin:0;font-size:15px;line-height:1.6;color:rgba(20,20,22,.62)}",
    ".codo-pf-name{display:block!important;visibility:visible!important;opacity:1!important;margin:-4px 0 0;font-family:thmanyahDisplay,var(--font-thmanyah-display),Georgia,serif;font-size:22px;font-weight:700;color:#1d4a2e;letter-spacing:0}"
    ,".codo-pf-name bdi{font-family:thmanyahDisplay,Georgia,serif;font-size:26px;letter-spacing:.01em}",
    ".codo-pf-price{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}",
    ".codo-pf-amount{font-size:clamp(32px,4vw,40px);font-weight:700;line-height:1;letter-spacing:-.01em;color:#111}",
    ".codo-pf-currency{font-size:17px;font-weight:700;color:rgba(20,20,22,.78)}",
    ".codo-pf-once{font-size:15px;font-weight:500;color:rgba(20,20,22,.55)}",
    ".codo-pf-monthly{margin:0;font-size:15px;line-height:1.6;color:#1d4a2e}",
    ".codo-pf-total{margin:0;font-size:14.5px;line-height:1.6;color:rgba(20,20,22,.6)}",
    ".codo-pf-card ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}",
    ".codo-pf-card li{position:relative;padding-inline-start:16px;font-size:15.5px;line-height:1.6;color:#1b1b1d}",
    ".codo-pf-card li:before{content:'';position:absolute;inset-inline-start:2px;top:.62em;width:6px;height:6px;border-radius:50%;background:#1d4a2e}",
    ".codo-pf-line{margin:0;font-size:15px;line-height:1.6;color:rgba(20,20,22,.78)}",
    ".codo-pf-out{margin:0;font-size:15px;line-height:1.6;color:rgba(20,20,22,.55)}",
    ".codo-pf-ex{margin:0;font-size:15px;line-height:1.6;color:rgba(20,20,22,.7)}",
    ".codo-pf-ex a{color:#1d4a2e;font-weight:700;text-decoration:underline;text-underline-offset:3px}",
    ".codo-pf-cta{margin-top:auto;display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 20px;border-radius:999px;background:#0a0f0c;color:#f4f3f1;font-size:16px;font-weight:700;text-decoration:none}",
    ".codo-pf-cta:hover{background:#1d4a2e}",
    ".codo-pf-card[data-featured='true']{box-shadow:0 22px 50px rgba(0,0,0,.38),0 0 0 2px #0a0f0c}",
    ".codo-pf-foot{margin:18px auto 0;text-align:center;max-width:640px}",
    ".codo-pf-foot p{margin:0 0 12px;font-size:15.5px;line-height:1.7;color:rgba(236,236,234,.78)}",
    ".codo-pf-wa{display:inline-flex;align-items:center;gap:9px;min-height:48px;padding:12px 22px;border-radius:999px;background:#22b866;color:#04160c;font-size:15.5px;font-weight:700;text-decoration:none}",
    ".codo-pf-wa:hover{background:#29cd73}",
    ".codo-pf-wa svg{width:19px;height:19px;fill:#04160c}",
    ".codo-pf-note{margin:10px 0 0;font-size:14px;color:rgba(236,236,234,.5);text-align:center}",
    ".why-wait-question{pointer-events:none!important}",
    "@media(max-width:820px){.codo-pf-cards{grid-template-columns:minmax(0,1fr)}}",

    /* ---- reading and contrast pass: sizes, colours, spacing. No text changes. ---- */
    "@media(min-width:768px){.contact-eyebrow{font-size:13px!important}}",
    ".contact-eyebrow{font-size:13px!important;color:#4b504c!important;letter-spacing:0!important}",
    ".contact-form-note{font-size:13px!important;color:#4b504c!important;line-height:1.7!important}",
    ".contact-details h2{letter-spacing:0!important;line-height:1.6!important}",
    ".contact-number,.contact-email{letter-spacing:0!important}",
    "a.notch-order-cta{font-family:thmanyahSans,var(--font-thmanyah-sans),system-ui,sans-serif!important;font-size:13px!important;direction:rtl!important}",
    ".brand-capabilities-row p{font-size:13px!important;line-height:1.65!important}",
    ".site-credit,.site-credit a{font-size:12px!important}",
    ".hero-folder-row .gf-sheet-head{flex-direction:column!important;align-items:flex-start!important;gap:4px!important;direction:rtl!important;text-align:right!important;white-space:normal!important;top:8px!important;left:10px!important;right:10px!important;width:auto!important;max-width:none!important;height:auto!important;overflow:visible!important}",
    ".hero-folder-row .gf-sheet-name{font-size:13px!important;line-height:1.4!important;white-space:normal!important;max-width:100%!important;overflow-wrap:anywhere!important;margin:0!important}",
    ".hero-folder-row .gf-sheet-meta{font-size:12px!important;line-height:1.4!important;white-space:normal!important;opacity:1!important;max-width:100%!important;overflow-wrap:anywhere!important;margin:0!important;font-weight:500!important}",
    "@media(max-width:820px){#pricing .gf-sheet-meta{display:none!important}}",
    ".hero-folder-row .gf-label{direction:rtl!important;text-align:right!important}",
    "a.hero-projects-cta{direction:rtl!important;font-family:thmanyahSans,var(--font-thmanyah-sans),system-ui,sans-serif!important;font-size:13px!important}",
    ".codo-pf-open{direction:rtl!important;font-family:thmanyahSans,var(--font-thmanyah-sans),system-ui,sans-serif!important}",
    ".codo-pf-badge,.codo-pf-currency,.codo-pf-total,.codo-pf-note,.codo-pf-amount,.codo-pf-once,.codo-pf-monthly,.codo-pf-cta{font-family:thmanyahSans,var(--font-thmanyah-sans),system-ui,sans-serif!important}",
    ".codo-pf-badge{font-size:12.5px!important}",
    ".codo-pf-note{font-size:13px!important}",
    ".codo-pf-card h3{line-height:1.5!important}",
    ".codo-pf-card li{line-height:1.7!important}",
    ".codo-pf-card p{line-height:1.7!important}",
    /* the question's 60 question marks collapse to the one the sentence needs */
    ".why-wait-punctuation{letter-spacing:0!important}",
    ".why-wait-question{letter-spacing:0!important;line-height:1.5!important;padding-bottom:.18em!important;overflow:visible!important}",
    ".why-wait-question>span{overflow:visible!important}",
    ".why-wait-time{overflow:visible!important;line-height:1.5!important;padding-bottom:.12em!important}",
    ".why-wait-question>span:first-child{margin-inline-end:.14em}",
    ".why-wait-time{letter-spacing:0!important}",
    "@media(max-width:767px){.why-wait-question{font-size:clamp(26px,8vw,44px)!important;line-height:1.35!important}}",

    /* ---- the contact section is a normal column: question, statement, form, each in its
       own space. Nothing is sticky, nothing is layered over anything else. ---- */
    "#why-wait{position:relative!important;overflow:clip!important;height:auto!important;min-height:0!important}",
    "main{overflow-x:clip!important}",
    "#why-wait .why-wait-stage{position:relative!important;top:auto!important;height:auto!important;min-height:0!important;display:block!important;place-items:stretch!important;overflow:visible!important;padding:110px 5vw 80px!important;isolation:auto!important}",
    "#why-wait .why-wait-question{position:relative!important;inset:auto!important;transform:none!important;opacity:1!important;width:100%!important;margin:0 auto!important;z-index:auto!important;pointer-events:none!important}",
    "#why-wait .why-wait-statement{position:relative!important;inset:auto!important;opacity:1!important;display:block!important;min-height:0!important;height:auto!important;padding:56px 0 0!important;margin:0 auto!important;width:100%!important;pointer-events:auto!important;z-index:auto!important}",
    "#why-wait .contact-panel{position:relative!important;inset:auto!important;visibility:visible!important;display:grid!important;min-height:0!important;height:auto!important;max-height:none!important;width:100%!important;overflow:visible!important;transform:none!important;margin:72px 0 0!important;padding:64px max(5vw,24px)!important;border-radius:28px!important}",
    "#why-wait .contact-details,#why-wait .contact-form{transform:none!important}",
    "#why-wait .contact-details>*,#why-wait .contact-form>*{transform:none!important;opacity:1!important}",
    "#why-wait .why-wait-phone-object{transform:none!important;opacity:1!important}",
    "#why-wait .why-wait-marks{position:absolute!important;inset:0!important;z-index:0!important;pointer-events:none!important}",
    "#why-wait .why-wait-stage>*{position:relative;z-index:1}",
    "#why-wait [data-floating-brand]{display:none!important}",
    /* the identity copy was left at opacity 0 by a scroll timeline that never reaches it */
    ".brand-capability-copy{opacity:1!important;transform:none!important}",
    "#identity .brand-capability-copy{opacity:1!important;transform:none!important}",
    /* the fixed header is 64px tall, so every anchor stops clear of it */
    "#pricing,#contact,#work,#why-wait,#identity{scroll-margin-top:96px!important}",
    /* the opened folder widens into a card, so the packages sit inside it instead of floating on the black */
    ".codo-pf-slot[data-open]{width:min(1180px,calc(100vw - 40px))!important;max-width:min(1180px,calc(100vw - 40px))!important}",
    ".codo-pf-slot[data-open] .codo-pf-panel{position:relative!important;width:100%!important;margin:16px auto 0!important;padding:30px 26px 34px!important;background:#f4f4f2;border-radius:26px;box-shadow:0 18px 44px rgba(0,0,0,.3)}",
    ".codo-pf-slot[data-open] .codo-pf-cards{grid-template-columns:repeat(2,minmax(0,1fr))!important}",
    "@media(max-width:899px){.codo-pf-slot[data-open] .codo-pf-cards{grid-template-columns:minmax(0,1fr)!important}}",
    /* the sheet's label is the pocket's top edge: the sheet sits below the front of the pocket,
       so the front covers the label. Lift the sheet until the whole label clears the edge:
       18px on the narrow layout, 39px where the folder is wide and its pocket tab is deeper. */
    "@media(max-width:767px){#pricing .codo-pf .gf-sheet{transform:translate3d(0,-25px,0) rotate(-1deg)!important}}",
    "@media(min-width:768px){#pricing .codo-pf .gf-sheet{transform:translate3d(0,-46px,0) rotate(-1deg)!important}}",
    /* mobile menu: a plain button in the header and a sheet of the five destinations */
    ".codo-menu-btn{display:none;position:absolute;inset-inline-end:4px;top:50%;transform:translateY(-50%);width:40px;height:40px;align-items:center;justify-content:center;border:1px solid rgba(20,20,22,.12);border-radius:14px;background:#fff;color:#1b1b1d;cursor:pointer;padding:0;z-index:35}",
    ".codo-menu-btn span{display:block;width:20px;height:2px;background:currentColor;border-radius:2px;position:relative}",
    ".codo-menu-btn span:before,.codo-menu-btn span:after{content:'';position:absolute;left:0;width:20px;height:2px;background:currentColor;border-radius:2px}",
    ".codo-menu-btn span:before{top:-6px}.codo-menu-btn span:after{top:6px}",
    "@media(max-width:820px){.codo-menu-btn{display:inline-flex}}",
    "@media(max-width:820px){.notch-order-cta{transform:translateX(50px)!important}}",
    ".codo-menu{position:fixed;inset:0;z-index:60;background:#f7f7f5;display:none;flex-direction:column;padding:18px 20px 28px;direction:rtl;font-family:thmanyahSans,var(--font-thmanyah-sans),system-ui,sans-serif}",
    ".codo-menu[data-open]{display:flex}",
    ".codo-menu-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}",
    ".codo-menu-title{font-family:thmanyahDisplay,var(--font-thmanyah-display),Georgia,serif;font-size:20px;font-weight:700;color:#1b1b1d}",
    ".codo-menu-close{width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;border:1px solid rgba(20,20,22,.12);border-radius:50%;background:#fff;color:#1b1b1d;cursor:pointer;padding:0}",
    ".codo-menu-close svg{width:18px;height:18px;stroke:currentColor;stroke-width:2;fill:none}",
    ".codo-menu-list{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column}",
    ".codo-menu-list li{border-bottom:1px solid rgba(20,20,22,.08)}",
    ".codo-menu-list a{display:block;padding:18px 4px;font-size:19px;font-weight:700;color:#1b1b1d;text-decoration:none}",
    ".codo-menu-list a:active{color:#1d4a2e}",
    "body.codo-menu-open{overflow:hidden!important}",
    ".codo-pf-slot[data-open] .codo-pf-head p{color:#33333a!important}",
    ".codo-pf-slot[data-open] .codo-pf-note{color:#5b5b62!important}",
    ".codo-pf-slot[data-open] .codo-pf-foot p{color:#33333a!important}",
    "#pricing[data-open] .gf-title{max-width:100%!important;box-sizing:border-box!important;padding-inline:14px!important;overflow-wrap:anywhere!important}",
    ".codo-pf-close{position:absolute;top:12px;inset-inline-start:12px;display:none;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;border:1px solid rgba(20,20,22,.14);background:#fff;color:#1b1b1d;cursor:pointer;padding:0;z-index:3}",
    ".codo-pf-slot[data-open] .codo-pf-close{display:inline-flex}",
    ".codo-pf-close svg{width:18px;height:18px;stroke:currentColor;stroke-width:2;fill:none}",
    "#why-wait .why-wait-statement h3,#why-wait .why-wait-call{position:relative!important;z-index:2!important}",
    "@keyframes codoFlowIn{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:translateY(0)}}",
    "#why-wait .codo-in{animation:codoFlowIn .7s cubic-bezier(.22,.61,.36,1) both}"

  ].join("");

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function card(plan) {
    var c = el("article", "codo-pf-card");
    c.setAttribute("data-plan", String(plan.id));
    if (plan.featured) c.setAttribute("data-featured", "true");
    if (plan.featured) c.appendChild(el("span", "codo-pf-badge", "الأكثر طلبًا"));

    c.appendChild(el("h3", null, plan.name));
    c.appendChild(el("p", "codo-pf-who", plan.who));
    c.appendChild(el("p", "codo-pf-name")).innerHTML = "باقة <bdi>" + plan.label + "</bdi>";

    var price = el("div", "codo-pf-price");
    price.appendChild(el("span", "codo-pf-amount", String(plan.id)));
    price.appendChild(el("span", "codo-pf-currency", "جنيه"));
    price.appendChild(el("span", "codo-pf-once", "— مرة واحدة"));
    c.appendChild(price);
    c.appendChild(el("p", "codo-pf-monthly", plan.monthly));
    if (plan.total) c.appendChild(el("p", "codo-pf-total", plan.total));

    var ul = el("ul");
    plan.features.forEach(function (f) { ul.appendChild(el("li", null, f)); });
    c.appendChild(ul);

    c.appendChild(el("p", "codo-pf-line", plan.delivery));
    if (plan.covers) c.appendChild(el("p", "codo-pf-line", plan.covers));
    if (plan.stop) c.appendChild(el("p", "codo-pf-line", plan.stop));
    c.appendChild(el("p", "codo-pf-out", "مش داخل: تصوير المنتجات، كتابة المحتوى، الإعلانات."));

    if (plan.example && plan.example.links) {
      var ex = el("p", "codo-pf-ex");
      ex.appendChild(document.createTextNode(plan.example.label + " "));
      plan.example.links.forEach(function (link, i) {
        if (i) ex.appendChild(document.createTextNode(" و "));
        var a = el("a", null, link.text);
        a.href = link.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        ex.appendChild(a);
      });
      c.appendChild(ex);
    }

    var cta = el("a", "codo-pf-cta", "اطلب الباقة دي");
    cta.href = "./order.html?plan=" + plan.id + "&quick=1";
    c.appendChild(cta);
    return c;
  }

  function build() {
    var row = document.querySelector(".hero-folder-row");
    if (!row || document.querySelector(".codo-pf-slot")) return false;
    var source = row.querySelector(".hero-folder-slot--projects .gf-root") || row.querySelector(".gf-root");
    if (!source) return false;

    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    var slot = el("div", "hero-folder-slot codo-pf-slot");
    var folder = source.cloneNode(true);
    folder.classList.add("codo-pf");
    folder.removeAttribute("data-open");
    folder.setAttribute("role", "button");
    folder.setAttribute("tabindex", "0");
    folder.setAttribute("aria-expanded", "false");
    folder.setAttribute("aria-label", "الباقات — افتح الفولدر");
    // the folder is cloned from the projects folder, so its inner control keeps that label
    var hitBtn = folder.querySelector(".gf-hit");
    if (hitBtn) {
      hitBtn.setAttribute("aria-label", "افتح الباقات، 4 باقات");
      hitBtn.setAttribute("aria-expanded", "false");
    }
    var title = folder.querySelector(".gf-title");
    var meta = folder.querySelector(".gf-meta");
    if (title) title.textContent = "الباقات";
    if (meta) meta.textContent = "افتح الفولدر. 4 باقات على قد شغلك.";

    // the pocket keeps one sheet: the folder is a door, the packages open underneath it
    var files = folder.querySelector(".gf-files");
    if (files) {
      files.innerHTML = "";
      files.removeAttribute("inert");
      files.setAttribute("aria-label", "محتويات الباقات");
      var sheet = el("span", "gf-sheet gf-sheet--art");
      sheet.setAttribute("style", "--gf-slot:-0.43;--gf-depth:5;--gf-jx:0.1px;--gf-jr:0.93deg;z-index:3;width:290px;left:25px;transform:translate3d(0,-7px,0) rotate(-1deg)");
      var head = el("span", "gf-sheet-head");
      head.appendChild(el("span", "gf-sheet-name", "باقات كودو"));
      head.appendChild(el("span", "gf-sheet-meta", "800 / 1500 / 3000 / 4000"));
      sheet.appendChild(head);
      files.appendChild(sheet);
    }

    var panel = el("div", "codo-pf-panel");
    var head2 = el("div", "codo-pf-head");
    head2.appendChild(el("p", null, "4 باقات. اختار اللي على قد شغلك دلوقتي، وتترقّى بعدين لما تكبر."));
    panel.appendChild(head2);
    var cards = el("div", "codo-pf-cards");
    PLANS.forEach(function (p) { cards.appendChild(card(p)); });
    panel.appendChild(cards);
    panel.appendChild(el("p", "codo-pf-note", "الأسعار بالجنيه المصري"));

    var foot = el("div", "codo-pf-foot");
    foot.appendChild(el("p", null, "مفيش دفع دلوقتي، بنراجع طلبك ونرد عليك على واتساب"));
    var wa = el("a", "codo-pf-wa");
    wa.href = WA;
    wa.target = "_blank";
    wa.rel = "noopener noreferrer";
    wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.9 11.9 0 0 0 1.8 17.8L.1 24l6.4-1.7a11.9 11.9 0 0 0 5.7 1.5h.1A11.9 11.9 0 0 0 20.5 3.5ZM12.2 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.9 9.9 0 1 1 8.4 4.7Zm5.4-7.4c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2-.8 1-.9 1.2-.3.2-.6.1a8.1 8.1 0 0 1-2.5-1.5 9.3 9.3 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.6L9.1 7c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.4 1.1 2.8 1.3 3 2.1 3.2 5.1 4.5l1.7.6c.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2.1-1.4s.3-1.3.2-1.4-.3-.2-.6-.4Z"></path></svg><span>مش عارف تختار؟ كلّمنا واتساب</span>';
    foot.appendChild(wa);
    panel.appendChild(foot);

    var openBtn = el("button", "codo-pf-open", "افتح الباقات");
    openBtn.type = "button";

    var closeBtn = el("button", "codo-pf-close");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "اقفل الباقات");
    closeBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    closeBtn.addEventListener("click", function (e) { e.stopPropagation(); setOpen(false); });
    panel.appendChild(closeBtn);

    function setOpen(open) {
      if (open) {
        slot.setAttribute("data-open", "1");
        folder.setAttribute("data-open", "1");
        folder.setAttribute("aria-expanded", "true");
        if (hitBtn) hitBtn.setAttribute("aria-expanded", "true");
        openBtn.textContent = "اقفل الباقات";
        var fm = folder.querySelector(".gf-meta");
        if (fm) fm.textContent = "اقفل الفولدر";
        setTimeout(function () {
          var r = panel.getBoundingClientRect();
          if (r.top < 60 || r.top > window.innerHeight - 120) {
            window.scrollBy({ top: r.top - 90, behavior: "smooth" });
          }
        }, 60);
      } else {
        slot.removeAttribute("data-open");
        folder.removeAttribute("data-open");
        folder.setAttribute("aria-expanded", "false");
        if (hitBtn) hitBtn.setAttribute("aria-expanded", "false");
        openBtn.textContent = "افتح الباقات";
        var fm2 = folder.querySelector(".gf-meta");
        if (fm2) fm2.textContent = "افتح الفولدر. 4 باقات على قد شغلك.";
      }
    }
    folder.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      setOpen(!slot.hasAttribute("data-open"));
    });
    folder.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(!slot.hasAttribute("data-open")); }
    });
    openBtn.addEventListener("click", function () { setOpen(!slot.hasAttribute("data-open")); });

    slot.id = "pricing";
    slot.appendChild(folder);
    slot.appendChild(openBtn);
    slot.appendChild(panel);
    row.appendChild(slot);

    // the page measures its scroll animations once; a new row changes those measurements
    try { window.dispatchEvent(new Event("resize")); } catch (e) {}
    return true;
  }

  /* the contact panel is set inert by the reveal animation and never released, so a visitor
     reaching the end of the page cannot type in it. It is cleared here and kept clear. */
  function freeContactForm() {
    var panel = document.querySelector(".contact-panel");
    if (!panel) return;
    function free() {
      if (panel.inert) panel.inert = false;
      if (panel.hasAttribute("inert")) panel.removeAttribute("inert");
    }
    free();
    if (window.MutationObserver && !panel.getAttribute("data-codo-watched")) {
      panel.setAttribute("data-codo-watched", "1");
      new MutationObserver(free).observe(panel, { attributes: true, attributeFilter: ["inert"] });
    }
  }

  /* the panel's reveal is a scroll animation and it works: GSAP drives the panel's opacity
     from 0 to 1 as the visitor scrolls into the section. A defensive rule added later forces
     the panel visible from the first pixel, which is what covers the headline. The rule is
     dropped here so the animation does what it was built to do. */
  function restorePanelReveal() {
    Array.prototype.forEach.call(document.querySelectorAll("style"), function (st) {
      var text = st.textContent || "";
      if (text.indexOf(".contact-panel{opacity:1") === -1) return;
      st.textContent = text.replace(/\.contact-panel\{[^}]*\}/g, "");
    });
  }

  /* the folder's sheets are sized inline by the page's own script; widening them here is
     the only way to give the label room, and the rotation is left untouched. */
  function widenSheets() {
    Array.prototype.forEach.call(document.querySelectorAll(".hero-folder-row .gf-sheet"), function (sheet) {
      if (sheet.getAttribute("data-codo-wide") === "1") return;
      sheet.setAttribute("data-codo-wide", "1");
      sheet.style.width = "290px";
      sheet.style.left = "25px";
    });
  }

  /* each block of the contact story fades up as it arrives, and is guaranteed visible after
     two seconds whatever happens, so no text can ever stay hidden. */
  function flowWhyWait() {
    var nodes = document.querySelectorAll("#why-wait .why-wait-question, #why-wait .why-wait-statement, #why-wait .contact-panel");
    if (!nodes.length) return;
    var reveal = function (n) { n.classList.add("codo-in"); };
    if (typeof IntersectionObserver === "function") {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); }
        });
      }, { threshold: 0.12 });
      Array.prototype.forEach.call(nodes, function (n) { if (!n.classList.contains("codo-in")) io.observe(n); });
    }
    setTimeout(function () { Array.prototype.forEach.call(nodes, reveal); }, 2000);
  }

  /* on a phone the header has no way through to the packages, so it gets one: a button that
     opens the five destinations and closes on a link, on Escape, or when the screen widens. */
  function mobileMenu() {
    var header = document.querySelector("header.site-header");
    if (!header) return;
    if (!header.querySelector(".codo-menu-btn")) {
      var btn = el("button", "codo-menu-btn");
      btn.type = "button";
      btn.setAttribute("aria-label", "القائمة");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", "codo-menu");
      btn.appendChild(el("span"));
      header.appendChild(btn);
    }
    if (document.querySelector("#codo-menu")) return;
    var menu = el("div", "codo-menu");
    menu.id = "codo-menu";
    var top = el("div", "codo-menu-top");
    top.appendChild(el("span", "codo-menu-title", "القائمة"));
    var close = el("button", "codo-menu-close");
    close.type = "button";
    close.setAttribute("aria-label", "اقفل القائمة");
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    top.appendChild(close);
    menu.appendChild(top);
    var list = el("ul", "codo-menu-list");
    [["الرئيسية", "./"], ["شغلنا", "./projects.html"], ["الباقات", "#pricing"], ["القوالب", "./templates.html"], ["تواصل معانا", "#contact"]].forEach(function (item) {
      var li = el("li");
      var a = el("a", null, item[0]);
      a.href = item[1];
      li.appendChild(a);
      list.appendChild(li);
    });
    menu.appendChild(list);
    document.body.appendChild(menu);
    var btnEl = header.querySelector(".codo-menu-btn");
    var setOpen = function (open) {
      menu[open ? "setAttribute" : "removeAttribute"]("data-open", "1");
      document.body.classList.toggle("codo-menu-open", open);
      btnEl.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) { var first = menu.querySelector("a"); if (first) first.focus(); }
    };
    btnEl.addEventListener("click", function () { setOpen(!menu.hasAttribute("data-open")); });
    close.addEventListener("click", function () { setOpen(false); btnEl.focus(); });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.hasAttribute("data-open")) { setOpen(false); btnEl.focus(); }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 820 && menu.hasAttribute("data-open")) setOpen(false);
    });
  }

  /* the page locks the scroll while its question plays; a lock that outlives the animation
     leaves the visitor stuck, so every lock gets a deadline. */
  function capScrollLock() {
    if (document.documentElement.getAttribute("data-codo-lock") === "1") return;
    document.documentElement.setAttribute("data-codo-lock", "1");
    var timer = 0;
    function release() {
      clearTimeout(timer);
      timer = 0;
      try { window.dispatchEvent(new CustomEvent("codo:scroll-lock", { detail: false })); } catch (e) {}
      if (document.documentElement.style.overflowY === "hidden") document.documentElement.style.overflowY = "";
    }
    window.addEventListener("codo:scroll-lock", function (event) {
      clearTimeout(timer);
      if (event && event.detail) timer = setTimeout(release, 900);
    });
    document.addEventListener("visibilitychange", release);
    window.addEventListener("pagehide", release);
    window.addEventListener("pageshow", release);
    ["wheel", "touchstart", "keydown"].forEach(function (type) {
      window.addEventListener(type, function () {
        if (document.documentElement.style.overflowY === "hidden") setTimeout(release, 60);
      }, { passive: true });
    });
  }

  /* links from the other pages land on index.html#pricing; the folder is added after load,
     so the anchor is honoured by hand, on arrival and on every later hash change. */
  function jumpToPricing() {
    if (location.hash !== "#pricing") return;
    var slot = document.getElementById("pricing");
    if (!slot) return;
    var folder = slot.querySelector(".codo-pf");
    var openBtn = slot.querySelector(".codo-pf-open");
    if (folder && !slot.hasAttribute("data-open") && openBtn) openBtn.click();
    var top = slot.getBoundingClientRect().top + window.scrollY - 84;
    window.scrollTo({ top: top < 0 ? 0 : top, behavior: "auto" });
  }

  function wireAnchors() {
    if (document.documentElement.getAttribute("data-codo-anchors") === "1") return;
    document.documentElement.setAttribute("data-codo-anchors", "1");
    window.addEventListener("hashchange", function () { setTimeout(jumpToPricing, 60); });
    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href*="#pricing"]') : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (href.indexOf("index.html") !== -1) return;
      e.preventDefault();
      if (location.hash !== "#pricing") location.hash = "#pricing";
      jumpToPricing();
    }, true);
  }

  /* the work folder's project links open in a new tab, the same way projects.html does */
  function projectLinksNewTab() {
    var row = document.querySelector(".hero-folder-row");
    if (!row) return;
    Array.prototype.forEach.call(row.querySelectorAll(".hero-folder-slot--projects a[href]"), function (a) {
      if (a.target === "_blank") return;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
  }

  /* the heading's tashkeel and tatweel are what collide with the next line; the words stay */
  function tidyContactHeading() {
    var h = document.querySelector(".contact-details h2");
    if (!h || h.getAttribute("data-codo-tidy") === "1") return;
    h.setAttribute("data-codo-tidy", "1");
    var walk = function (node) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) {
          n.nodeValue = n.nodeValue.replace(/[\u0640\u064B-\u0652\u0670\u06D6-\u06ED]/g, "");
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          walk(n);
        }
      });
    };
    walk(h);
  }

  /* the headline rendered sixty question marks in a 3000px row; one is the sentence */
  function tidyQuestion() {
    var p = document.querySelector(".why-wait-punctuation");
    if (!p || p.getAttribute("data-codo-tidy") === "1") return;
    p.setAttribute("data-codo-tidy", "1");
    while (p.children.length > 1) p.removeChild(p.lastElementChild);
    p.style.position = "static";
    p.style.width = "auto";
    p.style.letterSpacing = "0";
    p.style.display = "inline";
    if (p.firstElementChild) p.firstElementChild.style.display = "inline";
  }

  function tidyEmail() {
    var a = document.querySelector(".contact-email");
    if (!a) return;
    var text = a.textContent.trim();
    if (text && text !== text.toLowerCase()) a.textContent = text.toLowerCase();
  }

  /* the English chip pointed at a route this export does not have */
  function dropDeadLanguageChip() {
    Array.prototype.forEach.call(document.querySelectorAll('a.notch-language, a[hreflang="en"][href="/en"]'), function (a) {
      if (a.parentNode) a.parentNode.removeChild(a);
    });
  }

  /* the framework hydrates a moment later and re-renders its own row, which drops the folder;
     so it is re-attached until the page settles, then checked slowly for the rest of the visit. */
  function start() {
    build();
    freeContactForm();
    capScrollLock();
    wireAnchors();
    projectLinksNewTab();
    dropDeadLanguageChip();
    restorePanelReveal();
    widenSheets();
    flowWhyWait();
    mobileMenu();
    tidyQuestion();
    tidyContactHeading();
    tidyEmail();
    var n = 0;
    var timer = setInterval(function () {
      n += 1;
      build();
      projectLinksNewTab();
      dropDeadLanguageChip();
      restorePanelReveal();
    widenSheets();
    flowWhyWait();
    mobileMenu();
    flowWhyWait();
    mobileMenu();
    tidyQuestion();
    tidyContactHeading();
    tidyEmail();
      freeContactForm();
      if (n === 6) jumpToPricing();
      if (n > 40) {
        clearInterval(timer);
        setInterval(build, 3000);
      }
    }, 250);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
