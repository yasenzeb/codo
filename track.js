/* codo visit counter: one ping per page, after the page is ready.
   It never blocks anything: if it fails, nobody notices. */
(function () {
  "use strict";
  function send() {
    try {
      var body = JSON.stringify({
        p: location.pathname || "/",
        r: document.referrer || "",
        q: location.search || ""
      });
      if (window.fetch) {
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: body,
          credentials: "same-origin",
          keepalive: true,
          cache: "no-store"
        }).catch(function () {});
        return;
      }
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
      }
    } catch (e) {}
  }
  function later() { setTimeout(send, 0); }
  if (document.readyState === "complete") later();
  else window.addEventListener("load", later);
})();

/* The packages folder lives in its own file so the page markup itself stays untouched. */
(function () {
  if (window.__codoPricing) return;
  window.__codoPricing = true;
  var s = document.createElement("script");
  s.src = "./home-pricing.js";
  s.defer = true;
  (document.head || document.documentElement).appendChild(s);
})();
