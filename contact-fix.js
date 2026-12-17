/* codo — the contact / "ليه نضيع وقت؟" section.
   The section ships as a sticky stage with the contact panel laid over it, so on a phone the
   form covers the question-mark sequence and the "كلّمني دلوقتي" line bleeds through the fields.
   This file gives every block its own space: question, statement, then the form as a normal
   column. No packages, no other section, no new copy. */
(function () {
  "use strict";

  var CSS = [
    "#why-wait{position:relative!important;overflow:clip!important;height:auto!important;min-height:0!important}",
    "main{overflow-x:clip!important}",
    "#why-wait .why-wait-stage{position:relative!important;top:auto!important;height:auto!important;min-height:0!important;display:block!important;place-items:stretch!important;overflow:clip!important;padding:110px 5vw 80px!important;isolation:auto!important}",
    "#why-wait .why-wait-question{position:relative!important;inset:auto!important;transform:none!important;opacity:1!important;width:100%!important;margin:0 auto!important;z-index:auto!important;pointer-events:none!important}",
    "#why-wait .why-wait-statement{position:relative!important;inset:auto!important;opacity:1!important;display:block!important;min-height:0!important;height:auto!important;padding:56px 0 0!important;margin:0 auto!important;width:100%!important;pointer-events:auto!important;z-index:auto!important}",
    "#why-wait .contact-panel{position:relative!important;inset:auto!important;visibility:visible!important;display:grid!important;min-height:0!important;height:auto!important;max-height:none!important;width:100%!important;overflow:visible!important;transform:none!important;margin:72px 0 0!important;padding:64px max(5vw,24px)!important;border-radius:28px!important}",
    "#why-wait .contact-details,#why-wait .contact-form{transform:none!important}",
    "#why-wait .contact-details>*,#why-wait .contact-form>*{transform:none!important;opacity:1!important}",
    "#why-wait .why-wait-phone-object{transform:none!important;opacity:1!important}",
    "#why-wait .why-wait-marks{position:absolute!important;inset:0!important;z-index:0!important;pointer-events:none!important}",
    /* the long row of question marks must never run past the screen edge */
    "#why-wait .why-wait-question{overflow-x:clip!important;overflow-y:visible!important;max-width:100%!important}",
    "#why-wait .why-wait-time{overflow-x:clip!important;overflow-y:visible!important;max-width:100%!important}",
    "#why-wait .why-wait-punctuation{overflow-x:clip!important;max-width:100%!important}",
    "#why-wait .why-wait-marks{overflow:clip!important}",
    "#why-wait .why-wait-stage>*{position:relative;z-index:1}",
    "#why-wait [data-floating-brand]{display:none!important}",
    ".brand-capability-copy{opacity:1!important;transform:none!important}",
    "#identity .brand-capability-copy{opacity:1!important;transform:none!important}",
    "#contact,#work,#why-wait,#identity{scroll-margin-top:96px!important}",
    "#why-wait .why-wait-statement h3,#why-wait .why-wait-call{position:relative!important;z-index:2!important}",
    "@keyframes codoFlowIn{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:translateY(0)}}",
    "#why-wait .codo-in{animation:codoFlowIn .7s cubic-bezier(.22,.61,.36,1) both}",
    "@media(max-width:767px){#why-wait .why-wait-stage{padding:80px 5vw 56px!important}#why-wait .contact-panel{margin-top:48px!important;padding:40px 22px!important}}"
  ].join("");

  function inject() {
    if (document.getElementById("codo-contact-fix")) return;
    var st = document.createElement("style");
    st.id = "codo-contact-fix";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* The panel's reveal is a scroll animation; a defensive rule added later forces it visible
     from the first pixel, which is what used to cover the headline. Drop that rule so the
     animation does what it was built to do. */
  function restorePanelReveal() {
    Array.prototype.forEach.call(document.querySelectorAll("style"), function (st) {
      var text = st.textContent || "";
      if (st.id === "codo-contact-fix") return;
      if (text.indexOf(".contact-panel{opacity:1") === -1) return;
      st.textContent = text.replace(/\.contact-panel\{[^}]*\}/g, "");
    });
  }

  /* each block fades up as it arrives, and is guaranteed visible after two seconds whatever
     happens, so no text can stay hidden. */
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

  function run() {
    inject();
    restorePanelReveal();
    flowWhyWait();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  setTimeout(run, 1200);
})();
