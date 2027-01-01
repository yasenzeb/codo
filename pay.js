/* codo — pay page. The code opens the amount; the two Vodafone Cash routes reach codo by mail. */
(function () {
  "use strict";

  var API = {
    lookup: "/api/pay/lookup",
    request: "/api/pay/request",
    receipt: "/api/pay/receipt"
  };

  var gateCard = document.getElementById("gateCard");
  var gateForm = document.getElementById("gateForm");
  var codeRow = document.getElementById("codeRow");
  var digits = Array.prototype.slice.call(document.querySelectorAll(".code-digit"));
  var gateErr = document.getElementById("gateErr");
  var gateBtn = document.getElementById("gateBtn");

  var summaryCard = document.getElementById("summaryCard");
  var methods = document.getElementById("methods");
  var sumService = document.getElementById("sumService");
  var sumTotal = document.getElementById("sumTotal");
  var sumNow = document.getElementById("sumNow");
  var sumNowLabel = document.getElementById("sumNowLabel");
  var sumRest = document.getElementById("sumRest");
  var sumRestNote = document.getElementById("sumRestNote");
  var vodaNumber = document.getElementById("vodaNumber");
  var instaNumber = document.getElementById("instaNumber");
  var copyInstaBtn = document.getElementById("copyInstaBtn");

  var cashForm = document.getElementById("cashForm");
  var cashPhone = document.getElementById("cashPhone");
  var cashErr = document.getElementById("cashErr");
  var cashBtn = document.getElementById("cashBtn");
  var cashDone = document.getElementById("cashDone");

  var receiptForm = document.getElementById("receiptForm");
  var receiptFile = document.getElementById("receiptFile");
  var receiptPhone = document.getElementById("receiptPhone");
  var receiptErr = document.getElementById("receiptErr");
  var receiptBtn = document.getElementById("receiptBtn");
  var receiptDone = document.getElementById("receiptDone");
  var fileDrop = document.getElementById("fileDrop");
  var fileDropTitle = document.getElementById("fileDropTitle");
  var fileName = document.getElementById("fileName");
  var copyBtn = document.getElementById("copyBtn");

  var code = "";          // the code that unlocked the page
  var busy = false;

  /* ---------------- reveal on scroll ---------------- */
  (function reveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el, i) {
      el.style.setProperty("--d", Math.min(i * 70, 280) + "ms");
      io.observe(el);
    });
  })();

  /* ---------------- helpers ---------------- */
  function showErr(node, text) {
    if (!node) return;
    node.textContent = text || "";
    node.hidden = !text;
  }

  function setBusy(button, on, label) {
    if (!button) return;
    if (on) {
      button.dataset.label = button.dataset.label || button.textContent;
      button.textContent = label || "لحظة…";
      button.disabled = true;
    } else {
      button.textContent = button.dataset.label || button.textContent;
      button.disabled = false;
    }
  }

  function postJSON(url, body) {
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "same-origin"
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        data = data || {};
        data.httpStatus = res.status;
        return data;
      });
    });
  }

  function networkError(err) {
    if (err && err.name === "AbortError") return "خد وقتك، جرّب تاني.";
    return "النت قطع أو السيرفر مش رادّ. جرّب تاني بعد لحظة.";
  }

  /* ---------------- code inputs ---------------- */
  digits.forEach(function (input, i) {
    input.addEventListener("input", function () {
      input.value = (input.value || "").replace(/\D/g, "").slice(0, 1);
      input.classList.toggle("filled", !!input.value);
      codeRow.classList.remove("err");
      showErr(gateErr, "");
      if (input.value && i < digits.length - 1) digits[i + 1].focus();
      if (readCode().length === 4) gateForm.requestSubmit ? gateForm.requestSubmit() : submitCode();
    });

    input.addEventListener("keydown", function (event) {
      if (event.key === "Backspace" && !input.value && i > 0) {
        digits[i - 1].focus();
        digits[i - 1].value = "";
        digits[i - 1].classList.remove("filled");
      }
      if (event.key === "ArrowRight" && i > 0) digits[i - 1].focus();
      if (event.key === "ArrowLeft" && i < digits.length - 1) digits[i + 1].focus();
    });

    input.addEventListener("paste", function (event) {
      var text = (event.clipboardData || window.clipboardData).getData("text") || "";
      var only = text.replace(/\D/g, "").slice(0, 4);
      if (!only) return;
      event.preventDefault();
      only.split("").forEach(function (ch, idx) {
        if (digits[idx]) {
          digits[idx].value = ch;
          digits[idx].classList.add("filled");
        }
      });
      var next = digits[Math.min(only.length, 3)];
      if (next) next.focus();
      if (only.length === 4) submitCode();
    });
  });

  function readCode() {
    return digits.map(function (d) { return d.value; }).join("");
  }

  function setCode(value) {
    var chars = String(value || "").replace(/\D/g, "").slice(0, 4).split("");
    digits.forEach(function (input, i) {
      input.value = chars[i] || "";
      input.classList.toggle("filled", !!input.value);
    });
  }

  gateForm.addEventListener("submit", function (event) {
    event.preventDefault();
    submitCode();
  });

  function submitCode() {
    if (busy) return;
    var value = readCode();
    showErr(gateErr, "");
    if (value.length !== 4) {
      codeRow.classList.add("err");
      showErr(gateErr, "الكود 4 أرقام. اكتبه كامل.");
      return;
    }
    busy = true;
    setBusy(gateBtn, true, "بنتأكد…");
    postJSON(API.lookup, { code: value })
      .then(function (data) {
        if (data.ok) {
          unlock(value, data);
          return;
        }
        codeRow.classList.add("err");
        digits.forEach(function (d) { d.value = ""; d.classList.remove("filled"); });
        digits[0].focus();
        showErr(gateErr, data.error || "الكود مش مظبوط. راجع الرسالة اللي وصلك وجرّب تاني.");
      })
      .catch(function (err) {
        showErr(gateErr, networkError(err));
      })
      .then(function () {
        busy = false;
        setBusy(gateBtn, false);
      });
  }

  /* ---------------- unlock ---------------- */
  function unlock(value, data) {
    code = value;
    try { sessionStorage.setItem("codo_pay_code", value); } catch (e) {}

    sumService.textContent = data.service || "—";
    var details = document.getElementById("sumDetails");
    if (details) {
      details.textContent = data.details || "";
      details.hidden = !data.details;
    }
    sumTotal.textContent = data.total || "—";
    sumNow.textContent = data.now || "—";
    sumRest.textContent = data.rest || "—";
    if (data.now_label) sumNowLabel.textContent = data.now_label;
    if (data.rest_note) sumRestNote.textContent = data.rest_note;
    if (data.badge) document.getElementById("sumBadge").textContent = data.badge;
    vodaNumber.textContent = data.vodafone || "هيتبعت لك على واتساب";
    if (instaNumber) instaNumber.textContent = data.instapay || "هيتبعت لك على واتساب";

    gateCard.classList.add("in", "gone");
    summaryCard.classList.add("on", "in");
    methods.classList.add("on");
    var firstMethod = methods.querySelector(".method");
    if (firstMethod) {
      firstMethod.classList.add("reveal", "in");
      setTimeout(function () { firstMethod.classList.remove("reveal"); }, 800);
    }
    summaryCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------- method 1: request to the customer's number ---------------- */
  cashForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy) return;
    var phone = (cashPhone.value || "").replace(/[^\d+]/g, "");
    showErr(cashErr, "");
    if (!/^(\+?2?01[0125]\d{8})$/.test(phone)) {
      showErr(cashErr, "اكتب رقم موبايل مصري صح، زي 01012345678");
      cashPhone.focus();
      return;
    }
    busy = true;
    setBusy(cashBtn, true, "بنبعت…");
    postJSON(API.request, { code: code, phone: phone })
      .then(function (data) {
        if (data.ok) {
          cashForm.hidden = true;
          cashDone.classList.add("on");
          return;
        }
        showErr(cashErr, data.error || "مقدرناش نبعت الطلب. جرّب تاني.");
      })
      .catch(function (err) { showErr(cashErr, networkError(err)); })
      .then(function () {
        busy = false;
        setBusy(cashBtn, false);
      });
  });

  /* ---------------- method 2: receipt upload ---------------- */
  function pickedFile() {
    return receiptFile.files && receiptFile.files[0];
  }

  receiptFile.addEventListener("change", function () {
    var file = pickedFile();
    showErr(receiptErr, "");
    if (!file) {
      fileName.hidden = true;
      fileDrop.classList.remove("picked");
      fileDropTitle.textContent = "اضغط وارفع صورة الإيصال";
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      receiptFile.value = "";
      showErr(receiptErr, "الملف أكبر من 4 ميجا. صوّر الإيصال وأبعته تاني.");
      return;
    }
    fileName.textContent = file.name;
    fileName.hidden = false;
    fileDrop.classList.add("picked");
    fileDropTitle.textContent = "الإيصال جاهز للإرسال";
  });

  ["dragenter", "dragover"].forEach(function (type) {
    fileDrop.addEventListener(type, function (event) {
      event.preventDefault();
      fileDrop.classList.add("drag");
    });
  });
  ["dragleave", "drop"].forEach(function (type) {
    fileDrop.addEventListener(type, function (event) {
      event.preventDefault();
      fileDrop.classList.remove("drag");
    });
  });
  fileDrop.addEventListener("drop", function (event) {
    var dropped = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
    if (!dropped) return;
    var box = new DataTransfer();
    box.items.add(dropped);
    receiptFile.files = box.files;
    receiptFile.dispatchEvent(new Event("change"));
  });

  receiptForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy) return;
    var file = pickedFile();
    showErr(receiptErr, "");
    if (!file) {
      showErr(receiptErr, "ارفع صورة الإيصال الأول.");
      return;
    }
    var phone = (receiptPhone.value || "").replace(/[^\d+]/g, "");
    if (phone && !/^(\+?2?01[0125]\d{8})$/.test(phone)) {
      showErr(receiptErr, "الرقم مش مظبوط. سيبه فاضي أو اكتبه صح.");
      return;
    }
    var body = new FormData();
    body.append("code", code);
    body.append("phone", phone);
    body.append("receipt", file);
    busy = true;
    setBusy(receiptBtn, true, "بنرفع…");
    fetch(API.receipt, { method: "POST", body: body, credentials: "same-origin" })
      .then(function (res) {
        return res.json().catch(function () { return {}; });
      })
      .then(function (data) {
        if (data && data.ok) {
          receiptForm.hidden = true;
          receiptDone.classList.add("on");
          return;
        }
        showErr(receiptErr, (data && data.error) || "مقدرناش نستلم الإيصال. جرّب تاني أو ابعته على واتساب.");
      })
      .catch(function (err) { showErr(receiptErr, networkError(err)); })
      .then(function () {
        busy = false;
        setBusy(receiptBtn, false);
      });
  });

  /* ---------------- copy a destination ---------------- */
  function wireCopy(button, target) {
    if (!button || !target) return;
    button.addEventListener("click", function () {
      var text = (target.textContent || "").trim();
      if (!text || text === "—" || text.indexOf("هيتبعت") === 0) return;
      var done = function () {
        button.textContent = "اتنسخ";
        setTimeout(function () { button.textContent = "نسخ"; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { button.textContent = "اختاره بيدك"; });
      } else {
        var range = document.createRange();
        range.selectNodeContents(target);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        try { document.execCommand("copy"); done(); } catch (e) { button.textContent = "اختاره بيدك"; }
      }
    });
  }
  wireCopy(copyBtn, vodaNumber);
  wireCopy(copyInstaBtn, instaNumber);

  /* ---------------- restore an unlocked code on reload ---------------- */
  (function restore() {
    var saved = "";
    try { saved = sessionStorage.getItem("codo_pay_code") || ""; } catch (e) {}
    if (!/^\d{4}$/.test(saved)) return;
    setCode(saved);
    postJSON(API.lookup, { code: saved }).then(function (data) {
      if (data && data.ok) unlock(saved, data);
      else { try { sessionStorage.removeItem("codo_pay_code"); } catch (e) {} }
    }).catch(function () {});
  })();

})();
