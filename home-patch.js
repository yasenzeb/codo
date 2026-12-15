/* codo — homepage behaviour layer.
   Everything here runs after the page's own scripts. It never rewrites a section the
   framework owns: it adds the pricing block, labels the menu, moves the tools folder out
   of the first screen, and makes sure the contact panel can never stay unreachable. */
(function () {
  "use strict";

  var PHONE = "201061927815";
  var WA_TEXT = encodeURIComponent("عايز أعرف أكتر عن باقات كودو");
  var WA = "https://wa.me/" + PHONE + "?text=" + WA_TEXT;
  var ORDER = "./order.html";

  /* ------------------------------------------------------------------ helpers */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function refreshLayout() {
    // the scroll animations measure the page once; after we add blocks they must measure again.
    try { window.dispatchEvent(new Event("resize")); } catch (e) {}
    var y = window.scrollY;
    window.scrollTo(0, y + 1);
    window.scrollTo(0, y);
  }

  var WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.9 11.9 0 0 0 1.8 17.8L.1 24l6.4-1.7a11.9 11.9 0 0 0 5.7 1.5h.1A11.9 11.9 0 0 0 20.5 3.5ZM12.2 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.9 9.9 0 1 1 8.4 4.7Zm5.4-7.4c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2-.8 1-.9 1.2-.3.2-.6.1a8.1 8.1 0 0 1-2.5-1.5 9.3 9.3 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.6L9.1 7c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.4 1.1 2.8 1.3 3 2.1 3.2 5.1 4.5l1.7.6c.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2.1-1.4s.3-1.3.2-1.4-.3-.2-.6-.4Z"></path></svg>';

  /* ------------------------------------------------- 1. the contact form works */
  function freeContactPanel() {
    var panel = $(".contact-panel");
    if (!panel) return;
    function unlockPanel() {
      if (panel.inert) panel.inert = false;
      if (panel.hasAttribute("inert")) panel.removeAttribute("inert");
    }
    unlockPanel();
    // the scroll animation toggles inert on its own; it must not win.
    if (window.MutationObserver) {
      new MutationObserver(unlockPanel).observe(panel, { attributes: true, attributeFilter: ["inert"] });
    }
    setInterval(unlockPanel, 700);
  }

  /* the page locks the scroll while the "why wait" question plays. A lock that outlives
     its animation leaves a visitor stuck, so every lock gets a hard deadline. */
  function capScrollLock() {
    var timer = 0;
    function release() {
      clearTimeout(timer);
      timer = 0;
      try { window.dispatchEvent(new CustomEvent("codo:scroll-lock", { detail: false })); } catch (e) {}
      if (document.documentElement.style.overflowY === "hidden") {
        document.documentElement.style.overflowY = "";
      }
    }
    window.addEventListener("codo:scroll-lock", function (event) {
      clearTimeout(timer);
      if (event && event.detail) timer = setTimeout(release, 900);
    });
    // a lock can never survive a hidden tab or a page restore either.
    document.addEventListener("visibilitychange", release);
    window.addEventListener("pagehide", release);
    window.addEventListener("pageshow", release);
    // last resort: a wheel or a key press on a page that has been locked for over 1.2s frees it.
    ["wheel", "touchstart", "keydown"].forEach(function (type) {
      window.addEventListener(type, function () {
        if (document.documentElement.style.overflowY === "hidden" && !$("#codo-order-modal[data-open='1']")) {
          setTimeout(release, 60);
        }
      }, { passive: true });
    });
  }

  /* ------------------------------------------------- 2. menu labels + WhatsApp */
  var NAV = [
    { label: "الرئيسية", href: "#main" },
    { label: "شغلنا", href: "#tools" },
    { label: "الأسعار", href: "#pricing" },
    { label: "اطلب موقعك", href: ORDER },
    { label: "طلباتي", href: "./myorders.html" }
  ];

  function labelMenu() {
    var nav = $(".desktop-navigation");
    if (!nav) return;
    var links = $$("a.notch-app", nav);
    links.forEach(function (a, i) {
      var item = NAV[i];
      if (!item) { a.style.display = "none"; return; }
      if (a.getAttribute("data-codo-label") !== item.label) {
        a.setAttribute("data-codo-label", item.label);
        a.setAttribute("href", item.href);
        a.setAttribute("aria-label", item.label);
        a.removeAttribute("title");
        var tip = $(".notch-tooltip", a);
        if (tip) tip.textContent = item.label;
        var span = $(".notch-app-label", a);
        if (!span) {
          span = el("span", "notch-app-label");
          a.appendChild(span);
        }
        span.textContent = item.label;
      }
    });
    if (!$(".codo-header-wa", nav.parentNode)) {
      var wa = el("a", "codo-header-wa");
      wa.href = WA;
      wa.target = "_blank";
      wa.rel = "noopener noreferrer";
      wa.setAttribute("aria-label", "كلّمنا واتساب");
      wa.innerHTML = '<span class="codo-header-wa-tile">' + WA_ICON + '</span><span class="codo-header-wa-label">واتساب</span>';
      var cta = $(".notch-order-cta", nav.parentNode);
      if (cta && cta.parentNode) cta.parentNode.insertBefore(wa, cta);
      else nav.parentNode.appendChild(wa);
    }
  }

  /* --------------------------------------------------- 3. the client's sentence */
  function positioningLine() {
    if ($(".codo-pos-line")) return false;
    var hero = $(".forge-hero");
    if (!hero || !hero.parentNode) return;
    var p = el("p", "codo-pos-line");
    p.innerHTML = '<span>بنعمل مواقع ومتاجر للمحلات والبراندات الصغيرة في مصر</span><span><b>من 800 جنيه</b></span>';
    hero.parentNode.insertBefore(p, hero.nextSibling);
    return true;
  }

  /* ------------------------------------- 4. the tools folder leaves the first screen */
  function moveToolsFolder() {
    var slot = $(".hero-technology-slot");
    if (!slot || slot.getAttribute("data-codo-moved") === "1") return false;
    var footer = $("footer.site-copyright");
    if (!footer || !footer.parentNode) return false;
    var wrap = el("section", "codo-tools-end");
    wrap.setAttribute("aria-label", "الأدوات اللي بنبني بيها");
    var head = el("p", "codo-tools-end-head", "بنبني بأحدث الأدوات، الموقع بيطلع سريع وبيشتغل على الموبايل");
    var inner = el("div", "codo-tools-end-inner");
    slot.setAttribute("data-codo-moved", "1");
    inner.appendChild(slot);
    wrap.appendChild(head);
    wrap.appendChild(inner);
    footer.parentNode.insertBefore(wrap, footer);
    return true;
  }

  /* --------------------------------------------------------------- 5. pricing */
  var PLANS = [
    {
      id: 1500,
      label: "باسمك",
      featured: true,
      name: "موقع كامل باسمك",
      who: "لمحل أو براند عايز موقع باسمه هو، مش لينك مجاني.",
      amount: "1500",
      once: "مرة واحدة",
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
      example: { text: "kadry1.com", href: "https://kadry1.com", label: "كادري اتعمل بالباقة دي فعلاً:" }
    },
    {
      id: 3000,
      label: "المتجر",
      name: "متجر بلوحة تحكم",
      who: "لمتجر عنده منتجات كتير وعايز يضيف ويعدل بنفسه.",
      amount: "3000",
      once: "مرة واحدة",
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
      example: { text: "vexis1.store", href: "https://vexis1.store", label: "مثال من شغلنا:" }
    },
    {
      id: 4000,
      label: "على مقاسك",
      name: "مشروع مخصص",
      who: "لشركة أو مشروع عنده فريق ومحتاج نظام على مقاسه.",
      amount: "4000",
      once: "مرة واحدة",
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
      example: { text: "monsters11.com", href: "https://monsters11.com", label: "مثال من شغلنا:" }
    },
    {
      id: 800,
      label: "البداية",
      name: "صفحة على النت في 12 ساعة",
      who: "لمحل بيبيع بالواتساب أو من الفرع، ومش محتاج متجر أونلاين.",
      amount: "800",
      once: "مرة واحدة",
      monthly: "مفيش اشتراك شهري",
      features: [
        "صفحة تعريفية بنشاطك: مين انت، بتقدم إيه، صور شغلك، مكانك، ورقمك",
        "تختار شكلك من القوالب الجاهزة عندنا",
        "لينك مجاني شغال على طول، زي kadry1.vercel.app",
        "زرار واتساب — العميل يدوس ويكلمك على طول",
        "مفيش لوحة تحكم ولا دفع أونلاين ولا قاعدة بيانات. الطلبات بتيجي على واتساب"
      ],
      delivery: "التسليم: 12 ساعة من استلام المحتوى كامل",
      example: { text: "شوف القوالب الجاهزة", href: "./templates.html", label: "الشكل بيتختار من:" }
    }
  ];

  function planCard(plan) {
    var card = el("article", "codo-card");
    card.id = "plan-" + plan.id;
    card.setAttribute("data-plan", String(plan.id));
    if (plan.featured) card.setAttribute("data-featured", "true");

    if (plan.featured) card.appendChild(el("span", "codo-card-badge", "الأكثر طلبًا"));

    card.appendChild(el("h3", null, plan.name));
    card.appendChild(el("p", "codo-who", plan.who));
    card.appendChild(el("p", "codo-plan-name", "باقة " + plan.label));

    var price = el("div", "codo-price");
    price.appendChild(el("span", "codo-amount", plan.amount));
    price.appendChild(el("span", "codo-currency", "جنيه"));
    price.appendChild(el("span", "codo-once", "— " + plan.once));
    card.appendChild(price);

    card.appendChild(el("p", "codo-monthly", plan.monthly));
    if (plan.total) card.appendChild(el("p", "codo-total", plan.total));

    var ul = el("ul");
    plan.features.forEach(function (f) { ul.appendChild(el("li", null, f)); });
    card.appendChild(ul);

    card.appendChild(el("p", "codo-line", plan.delivery));
    if (plan.covers) card.appendChild(el("p", "codo-line", plan.covers));
    if (plan.stop) card.appendChild(el("p", "codo-line", plan.stop));
    card.appendChild(el("p", "codo-line codo-out", "مش داخل: تصوير المنتجات، كتابة المحتوى، الإعلانات."));

    if (plan.example) {
      var ex = el("p", "codo-example");
      ex.appendChild(document.createTextNode(plan.example.label + " "));
      var a = el("a", null, plan.example.text);
      a.href = plan.example.href;
      if (plan.example.href.indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      ex.appendChild(a);
      card.appendChild(ex);
    }

    var cta = el("a", "codo-card-cta", "اطلب الباقة دي");
    cta.href = ORDER + "?plan=" + plan.id + "&quick=1";
    card.appendChild(cta);
    return card;
  }

  function pricingFolder() {
    var source = $(".hero-folder-slot--projects .gf-root") || $("#tools .gf-root");
    if (!source) return null;
    var slot = el("div", "hero-folder-slot codo-folder-wrap");
    var folder = source.cloneNode(true);
    folder.removeAttribute("data-open");
    folder.setAttribute("role", "button");
    folder.setAttribute("tabindex", "0");
    folder.setAttribute("aria-label", "الباقات — افتح الفولدر");
    var title = $(".gf-title", folder);
    var meta = $(".gf-meta", folder);
    if (title) title.textContent = "الباقات";
    if (meta) meta.textContent = "افتح الفولدر. اختار اللي على قد شغلك.";
    var files = $(".gf-files", folder);
    if (files) {
      files.removeAttribute("inert");
      files.innerHTML = "";
      files.setAttribute("role", "list");
      PLANS.forEach(function (plan, i) {
        var sheet = el("a", "gf-sheet");
        sheet.href = ORDER + "?plan=" + plan.id + "&quick=1";
        sheet.setAttribute("role", "listitem");
        sheet.style.setProperty("--sheet-i", String(i));
        var head = el("span", "gf-sheet-head");
        head.appendChild(el("span", "gf-sheet-name", "باقة " + plan.label + " — " + plan.amount + " جنيه"));
        head.appendChild(el("span", "gf-sheet-meta", plan.name + " · " + plan.monthly));
        sheet.appendChild(head);
        files.appendChild(sheet);
      });
    }
    function toggle(open) {
      if (open) folder.setAttribute("data-open", "1");
      else folder.removeAttribute("data-open");
      if (files) files.inert = !open;
      folder.setAttribute("aria-expanded", open ? "true" : "false");
    }
    folder.addEventListener("click", function (event) {
      if (event.target.closest("a.gf-sheet")) return;
      toggle(!folder.hasAttribute("data-open"));
    });
    folder.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle(!folder.hasAttribute("data-open"));
      }
    });
    slot.appendChild(folder);
    return slot;
  }

  function chooser() {
    var box = el("div", "codo-chooser");
    box.appendChild(el("h3", null, "مش عارف تختار؟ جاوب 3 أسئلة"));
    box.appendChild(el("p", "codo-chooser-sub", "هنقولك الباقة المناسبة ليك على طول."));

    var questions = [
      { key: "online", text: "بتبيع أونلاين؟", opts: [["أيوه", "yes"], ["لأ", "no"]] },
      { key: "products", text: "عندك كام منتج؟", opts: [["أقل من 20", "few"], ["أكتر من 20", "many"], ["مش منتجات", "none"]] },
      { key: "pay", text: "عايز دفع أونلاين؟", opts: [["أيوه", "yes"], ["لأ", "no"]] }
    ];
    var answers = {};
    var result = el("p", "codo-chooser-result");
    result.setAttribute("role", "status");

    function decide() {
      if (!answers.online || !answers.products || !answers.pay) return;
      var planId;
      if (answers.online === "no" && answers.pay === "no") planId = 800;
      else if (answers.pay === "yes" || answers.products === "many") planId = 3000;
      else planId = 1500;
      var plan = PLANS.filter(function (p) { return p.id === planId; })[0];
      result.innerHTML = "";
      result.appendChild(document.createTextNode("الباقة المناسبة ليك: "));
      var b = el("b", null, "باقة " + plan.label + " — " + plan.amount + " جنيه");
      result.appendChild(b);
      var go = el("a", "codo-card-cta");
      go.href = "#plan-" + plan.id;
      go.textContent = "شوف الباقة دي";
      go.style.marginInlineStart = "12px";
      go.style.minHeight = "40px";
      go.style.padding = "8px 16px";
      result.appendChild(go);
      $$(".codo-card").forEach(function (c) {
        c.removeAttribute("data-highlight");
        if (c.getAttribute("data-plan") === String(plan.id)) c.setAttribute("data-highlight", "true");
      });
    }

    questions.forEach(function (q) {
      var row = el("div", "codo-q");
      row.appendChild(el("span", null, q.text));
      var opts = el("div", "codo-opts");
      q.opts.forEach(function (opt) {
        var b = el("button", null, opt[0]);
        b.type = "button";
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          answers[q.key] = opt[1];
          $$("button", opts).forEach(function (other) { other.setAttribute("aria-pressed", "false"); });
          b.setAttribute("aria-pressed", "true");
          decide();
        });
        opts.appendChild(b);
      });
      row.appendChild(opts);
      box.appendChild(row);
    });
    box.appendChild(result);
    return box;
  }

  function buildPricing() {
    if ($("#pricing")) return false;
    var anchor = $("#why-wait");
    if (!anchor || !anchor.parentNode) return false;

    var section = el("section", "codo-pricing");
    section.id = "pricing";
    section.setAttribute("aria-labelledby", "pricing-title");
    section.setAttribute("dir", "rtl");

    var inner = el("div", "codo-pricing-inner");
    var head = el("div", "codo-pricing-head");
    head.appendChild(el("p", "codo-eyebrow", "الأسعار"));
    var h2 = el("h2", null, "أسعار واضحة، من غير مفاجآت.");
    h2.id = "pricing-title";
    head.appendChild(h2);
    head.appendChild(el("p", "codo-sub", "4 باقات. اختار اللي على قد شغلك دلوقتي، وتترقّى بعدين لما تكبر."));
    inner.appendChild(head);

    var folder = pricingFolder();
    if (folder) inner.appendChild(folder);

    var cards = el("div", "codo-cards");
    PLANS.forEach(function (plan) { cards.appendChild(planCard(plan)); });
    inner.appendChild(cards);
    inner.appendChild(el("p", "codo-currency-note", "الأسعار بالجنيه المصري"));

    inner.appendChild(chooser());

    var foot = el("div", "codo-pricing-foot");
    foot.appendChild(el("p", null, "مفيش دفع دلوقتي، بنراجع طلبك ونرد عليك على واتساب"));
    var wa = el("a", "codo-wa-btn");
    wa.href = WA;
    wa.target = "_blank";
    wa.rel = "noopener noreferrer";
    wa.innerHTML = WA_ICON + "<span>مش عارف تختار؟ كلّمنا واتساب</span>";
    foot.appendChild(wa);
    foot.appendChild(el("p", "codo-fb-line", "ليه أدفع وأنا عندي صفحة فيسبوك ببلاش؟ لأن الصفحة مش ملكك ومش بتظهر في جوجل زي موقعك، واللينك اللي توزعه بيبقى موقعك انت اللي تتحكم فيه."));
    inner.appendChild(foot);

    section.appendChild(inner);
    anchor.parentNode.insertBefore(section, anchor);
    return true;
  }

  /* ---------------------------------------------------------------- 6. footer */
  function footerMenu() {
    var footer = $("footer.site-copyright");
    if (!footer || $(".codo-foot-nav", footer)) return false;
    var items = [
      ["الرئيسية", "#main"],
      ["شغلنا", "#tools"],
      ["الأسعار", "#pricing"],
      ["القوالب", "./templates.html"],
      ["اطلب موقعك", ORDER],
      ["طلباتي", "./myorders.html"],
      ["واتساب", WA]
    ];
    var ul = el("ul", "codo-foot-nav");
    items.forEach(function (item) {
      var li = el("li");
      var a = el("a", null, item[0]);
      a.href = item[1];
      if (item[1] === WA) { a.target = "_blank"; a.rel = "noopener noreferrer"; a.className = "codo-foot-wa"; }
      li.appendChild(a);
      ul.appendChild(li);
    });
    footer.insertBefore(ul, footer.firstChild);
    return true;
  }

  /* ------------------------------------------------------- 7. fixed WhatsApp */
  function fab() {
    if ($(".codo-fab")) return false;
    var a = el("a", "codo-fab");
    a.href = WA;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", "كلّمنا واتساب");
    a.innerHTML = WA_ICON + "<span>كلّمنا واتساب</span>";
    document.body.appendChild(a);
    return true;
  }

  /* --------------------------------------------------------------- bootstrap */
  /* The framework hydrates the page a second after us and re-renders its own tree, which
     removes anything we appended. So every step is idempotent and re-applied until the
     page has settled, then checked slowly for the rest of the visit. */
  function tick() {
    freeContactPanel();
    var changed = false;
    if (positioningLine()) changed = true;
    if (buildPricing()) changed = true;
    if (moveToolsFolder()) changed = true;
    if (footerMenu()) changed = true;
    labelMenu();
    if (fab()) changed = true;
    if (changed) refreshLayout();
  }

  function start() {
    capScrollLock();
    tick();
    var fast = 0;
    var n = 0;
    fast = setInterval(function () {
      n += 1;
      tick();
      if (n > 30) {
        clearInterval(fast);
        setInterval(tick, 3000);
      }
    }, 250);
    window.addEventListener("load", function () {
      setTimeout(function () { tick(); refreshLayout(); }, 300);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
