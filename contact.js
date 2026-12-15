/* codo contact form: the message goes to the server in the request body.
   It never travels in the page's URL, and the page never waits on the mail. */
(function () {
  "use strict";

  var TEXT = {
    ar: {
      sending: "بيتبعت…",
      ok: "وصلت رسالتك. هرد عليك على الإيميل اللي كتبته.",
      okLink: "كمّل بيانات المشروع",
      bad: "مش عارف أبعت الرسالة دلوقتي. جرّب تاني أو كلّمنا على واتساب.",
      invalid: "راجع الاسم والإيميل والرسالة.",
      limit: "بعتنالك رسايل كتير. جرّب بعد شوية."
    },
    en: {
      sending: "Sending…",
      ok: "Got it. I'll reply to the email you left.",
      okLink: "Continue to the project form",
      bad: "Couldn't send that just now. Try again, or message me on WhatsApp.",
      invalid: "Check the name, email and message.",
      limit: "That's a lot of messages. Try again a little later."
    }
  };

  function lang() {
    var l = (document.documentElement.getAttribute("lang") || "ar").toLowerCase();
    return l.indexOf("en") === 0 ? "en" : "ar";
  }

  function statusNode(form) {
    var node = form.parentNode && form.parentNode.querySelector(".contact-form-status");
    if (node) return node;
    node = document.createElement("p");
    node.className = "contact-form-status";
    node.setAttribute("role", "status");
    node.style.margin = "12px 0 0";
    node.style.fontSize = "14px";
    node.style.lineHeight = "1.8";
    if (form.parentNode) form.parentNode.insertBefore(node, form.nextSibling);
    return node;
  }

  function field(form, name) {
    var el = form.querySelector('[name="' + name + '"]');
    return el ? String(el.value || "").trim() : "";
  }

  function send(form) {
    var dict = TEXT[lang()];
    var button = form.querySelector('button[type="submit"]');
    var node = statusNode(form);
    var payload = { name: field(form, "name"), email: field(form, "email"), message: field(form, "message") };

    if (payload.name.length < 2 || payload.message.length < 5 || payload.email.indexOf("@") < 1) {
      node.textContent = dict.invalid;
      node.style.color = "#b42318";
      return;
    }
    if (button) button.disabled = true;
    node.style.color = "";
    node.textContent = dict.sending;

    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { ok: res.ok, status: res.status, data: data || {} };
      });
    }).then(function (out) {
      if (out.ok && out.data.ok) {
        node.textContent = dict.ok + " ";
        var link = document.createElement("a");
        link.href = "./order.html";
        link.textContent = dict.okLink;
        link.style.textDecoration = "underline";
        node.appendChild(link);
        form.reset();
        if (button) { button.disabled = true; button.textContent = lang() === "en" ? "Message sent" : "الرسالة وصلت"; }
        return;
      }
      if (button) button.disabled = false;
      node.style.color = "#b42318";
      node.textContent = out.status === 429 ? dict.limit : (out.data && out.data.error ? String(out.data.error) : dict.bad);
    }).catch(function () {
      if (button) button.disabled = false;
      node.style.color = "#b42318";
      node.textContent = dict.bad;
    });
  }

  // Capture phase: this runs before the page's own handler, which would otherwise put the
  // visitor's name, email and message into the URL of the next page.
  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || !form.classList || !form.classList.contains("contact-form")) return;
    event.preventDefault();
    event.stopPropagation();
    send(form);
  }, true);
})();
