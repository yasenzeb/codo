// codo — the client's own orders. The cookie is the identity; a recovery link stands in
// for it when the device changed or the browser was wiped.
const SUPPORT_PHONE = "01061927815";

const I18N = {
  en: {
    myTitle: "My orders",
    myPageTitle: "My orders",
    skip: "Skip to content",
    homeLabel: "Home",
    myLive: "Your orders on this device",
    mySubDefault: "Every order you placed from this phone shows up here on its own. No link to keep.",
    mySubRecovered: "We found your orders. This device is linked to them now, so next time you open this page they are here.",
    mySubEmpty: "Nothing from this device yet.",
    myEmptyTitle: "No orders on this device yet",
    myEmptyText: "If you ordered from another phone or cleared your browser, type your email or your phone number below and we will open your orders.",
    myOrderCta: "Start your order",
    myRecoverTitle: "Cannot find your order?",
    myRecoverIntro: "Type the email you wrote on the order and we will send you a link that opens all your orders. The link works for 24 hours, and opening it links this device to them.",
    myEmailLabel: "Email",
    myRecoverSend: "Send the link",
    myRecoverSending: "Sending...",
    myRecoverSent: "If that email has orders with us, the link is on its way. Check the inbox.",
    myRecoverBadEmail: "That email does not look right. Check it and try again.",
    myRecoverTooMany: "Too many tries. Give it an hour and try again.",
    myRecoverFailed: "The link did not go out. Try again in a moment.",
    myRecoverHint: "Did not write an email on the order? Type the phone number you wrote and your order opens here at once.",
    myPhoneIntro: "Did not write an email on the order? Type the phone number you wrote and your order opens on this device at once.",
    myPhoneLabel: "Phone number",
    myPhoneSend: "Open my orders",
    myPhoneOpening: "Looking for your order...",
    myPhoneFound: "Found it. This device is linked to your order now.",
    myPhoneNone: "No order with this number yet. Check the number, or start your order.",
    myPhoneBad: "That does not look like an Egyptian mobile number. Try 01xxxxxxxxx.",
    myErrorTitle: "We cannot load your orders right now",
    myErrorDesc: "The connection may have dropped, or the server paused for a moment. Try again.",
    retry: "Try again",
    myOpen: "Open",
    orderNumber: "Order",
    status_pending_analysis: "In review",
    status_analyzed: "Analysis ready",
    status_pending: "In review",
    status_approved: "Confirmed",
    status_rejected: "Closed",
    status_suspended: "On hold",
    myLoading: "Loading your orders...",
    myLoading: "بنجيب طلباتك...",
    myEmptyDash: "—"
  },
  ar: {
    myTitle: "طلباتي",
    myPageTitle: "طلباتي",
    skip: "تخطَّ إلى المحتوى",
    homeLabel: "الرئيسية",
    myLive: "طلباتك على الجهاز ده",
    mySubDefault: "كل طلب عملته من الموبايل ده بيظهر هنا لوحده. مش محتاج تحفظ أي لينك.",
    mySubRecovered: "لاقينا طلباتك. الجهاز ده بقى مربوط بيها، فكل مرة تفتح الصفحة هتلاقيها هنا.",
    mySubEmpty: "لسه مفيش حاجة من الجهاز ده.",
    myEmptyTitle: "لسه مفيش طلبات على الجهاز ده",
    myEmptyText: "لو عملت طلب من موبايل تاني أو مسحت بيانات المتصفح، اكتب إيميلك أو رقم الموبايل تحت وهنفتحلك طلباتك.",
    myOrderCta: "اطلب موقعك",
    myRecoverTitle: "مش لاقي طلبك؟",
    myRecoverIntro: "اكتب الإيميل اللي كتبته في الطلب، وهنبعتلك عليه لينك يفتح كل طلباتك. اللينك شغال ٢٤ ساعة، وأول ما تفتحه الجهاز بيفضل مربوط بطلباتك.",
    myEmailLabel: "الإيميل",
    myRecoverSend: "ابعت اللينك",
    myRecoverSending: "بيبعت...",
    myRecoverSent: "لو الإيميل ده عليه طلبات عندنا، اللينك في السكة. بص على الإنبوكس.",
    myRecoverBadEmail: "الإيميل شكله مش مظبوط. راجعه وجرّب تاني.",
    myRecoverTooMany: "محاولات كتير. استنى ساعة وجرّب تاني.",
    myRecoverFailed: "اللينك ما اتبعتش. جرّب تاني بعد لحظة.",
    myRecoverHint: "مكتبتش إيميل في الطلب؟ اكتب رقم الموبايل اللي كتبته وطلبك هيفتح هنا على طول.",
    myPhoneIntro: "مكتبتش إيميل في الطلب؟ اكتب رقم الموبايل اللي كتبته، وطلبك هيفتح على الجهاز ده على طول.",
    myPhoneLabel: "رقم الموبايل",
    myPhoneSend: "افتح طلباتي",
    myPhoneOpening: "بندور على طلبك...",
    myPhoneFound: "لقيته. الجهاز ده بقى مربوط بطلبك.",
    myPhoneNone: "مفيش طلب بالرقم ده لسه. راجع الرقم، أو ابدأ طلبك.",
    myPhoneBad: "ده مش شكل رقم موبايل مصري. اكتبه زي 01xxxxxxxxx.",
    myErrorTitle: "مش قادرين نجيب طلباتك دلوقتي",
    myErrorDesc: "النت ممكن يكون فصل، أو السيرفر خد بريك. جرّب تاني.",
    retry: "جرّب تاني",
    myOpen: "افتح",
    orderNumber: "طلب",
    status_pending_analysis: "بيتراجع",
    status_analyzed: "التحليل جاهز",
    status_pending: "بيتراجع",
    status_approved: "اتفقنا",
    status_rejected: "مقفول",
    status_suspended: "موقوف",
    myEmptyDash: "—"
  }
};

let currentLang = "ar";
let orders = [];

const $ = (id) => document.getElementById(id);
function show(id, visible) { const el = $(id); if (el) el.hidden = !visible; }

function setLanguage(lang) {
  currentLang = lang;
  const dict = I18N[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = dict.myTitle;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key] !== undefined) el.textContent = dict[key];
  });
  const en = $("btnEn");
  const ar = $("btnAr");
  if (en) en.classList.toggle("active", lang === "en");
  if (ar) ar.classList.toggle("active", lang === "ar");
  renderOrders();
}

function initTheme() {
  const toggle = $("themeToggle");
  if (!toggle) return;
  toggle.addEventListener("click", () => {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (err) {}
  });
}

function orderDate(at) {
  const match = /(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(String(at || ""));
  if (!match) return "";
  const when = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3], +match[4], +match[5]));
  if (Number.isNaN(when.getTime())) return "";
  try {
    return when.toLocaleDateString(currentLang === "ar" ? "ar-EG" : "en-GB", {
      day: "numeric", month: "long", year: "numeric"
    });
  } catch (err) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
}

function statusLabel(status) {
  const dict = I18N[currentLang];
  const key = "status_" + (status || "pending_analysis");
  return dict[key] || dict.status_pending_analysis;
}

function statusClass(status) {
  const known = ["pending_analysis", "analyzed", "approved", "rejected", "suspended", "pending"];
  return known.indexOf(status) === -1 ? "pending_analysis" : status;
}

function orderRow(order) {
  const dict = I18N[currentLang];
  const link = document.createElement("a");
  link.className = "my-order";
  link.href = order.url || `./dashboard.html?order=${encodeURIComponent(order.id)}`;

  const main = document.createElement("div");
  main.className = "my-order-main";

  const name = document.createElement("span");
  name.className = "my-order-name";
  name.textContent = order.business_name || order.id;
  main.appendChild(name);

  const meta = document.createElement("span");
  meta.className = "my-order-meta";
  const id = document.createElement("bdi");
  id.dir = "ltr";
  id.textContent = "#" + order.id;
  meta.appendChild(id);
  const date = orderDate(order.created_at);
  if (date) {
    meta.appendChild(document.createTextNode(" · "));
    meta.appendChild(document.createTextNode(date));
  }
  main.appendChild(meta);
  link.appendChild(main);

  const badge = document.createElement("span");
  badge.className = "status-badge " + statusClass(order.status);
  badge.textContent = statusLabel(order.status);
  link.appendChild(badge);

  const open = document.createElement("span");
  open.className = "my-order-open";
  open.textContent = dict.myOpen;
  link.appendChild(open);

  return link;
}

function renderOrders() {
  const list = $("myList");
  if (!list) return;
  list.textContent = "";
  orders.forEach((order) => list.appendChild(orderRow(order)));
  show("myList", orders.length > 0);
}

function renderState(recovered) {
  const dict = I18N[currentLang];
  show("myLoading", false);
  const sub = $("mySub");
  if (sub) {
    sub.setAttribute("data-i18n", orders.length ? (recovered ? "mySubRecovered" : "mySubDefault") : "mySubEmpty");
    sub.textContent = dict[orders.length ? (recovered ? "mySubRecovered" : "mySubDefault") : "mySubEmpty"];
  }
  show("myEmpty", orders.length === 0);
  // The recovery form is always reachable: a second phone, a wiped browser, a different person.
  show("myRecoverCard", true);
}

async function loadOrders() {
  show("myError", false);
  const params = new URLSearchParams(window.location.search);
  const key = params.get("k") || "";
  const url = key ? `/api/my/orders?k=${encodeURIComponent(key)}` : "/api/my/orders";
  let res;
  try {
    res = await fetch(url, { credentials: "same-origin", cache: "no-store" });
  } catch (err) {
    show("myLoading", false);
    show("myError", true);
    return;
  }
  if (!res.ok) {
    show("myError", true);
    return;
  }
  let data = null;
  try { data = await res.json(); } catch (err) {
    show("myLoading", false);
    show("myError", true);
    return;
  }
  if (!data || !data.ok) {
    show("myLoading", false);
    show("myError", true);
    return;
  }
  orders = Array.isArray(data.orders) ? data.orders : [];
  if (key) {
    // The link has done its job and the device is linked: drop it from the address bar.
    try { history.replaceState(null, "", window.location.pathname); } catch (err) {}
  }
  renderOrders();
  renderState(Boolean(data.recovered));
}

function setStatus(id, text, isError) {
  const el = $(id);
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("is-error", Boolean(isError));
}

function setRecoverStatus(text, isError) {
  setStatus("myRecoverStatus", text, isError);
}

async function recoverByPhone(event) {
  event.preventDefault();
  const dict = I18N[currentLang];
  const input = $("myPhone");
  const button = $("myPhoneBtn");
  const phone = input ? input.value.replace(/\s+/g, "") : "";
  if (!phone) return;
  if (button) button.disabled = true;
  setStatus("myPhoneStatus", dict.myPhoneOpening, false);
  try {
    const res = await fetch("/api/my/recover-phone", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone })
    });
    let data = null;
    try { data = await res.json(); } catch (err) {}
    if (res.status === 400) {
      setStatus("myPhoneStatus", dict.myPhoneBad, true);
    } else if (res.status === 429) {
      setStatus("myPhoneStatus", dict.myRecoverTooMany, true);
    } else if (!res.ok || !data || !data.ok) {
      setStatus("myPhoneStatus", dict.myRecoverFailed, true);
    } else if (!Array.isArray(data.orders) || data.orders.length === 0) {
      setStatus("myPhoneStatus", dict.myPhoneNone, true);
    } else {
      orders = data.orders;
      renderOrders();
      renderState(true);
      setStatus("myPhoneStatus", dict.myPhoneFound, false);
      if (input) input.value = "";
    }
  } catch (err) {
    setStatus("myPhoneStatus", dict.myRecoverFailed, true);
  } finally {
    if (button) button.disabled = false;
  }
}

async function recover(event) {
  event.preventDefault();
  const dict = I18N[currentLang];
  const input = $("myEmail");
  const button = $("myRecoverBtn");
  const email = input ? input.value.trim() : "";
  if (!email) return;
  if (button) button.disabled = true;
  setRecoverStatus(dict.myRecoverSending, false);
  try {
    const res = await fetch("/api/my/recover", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    let data = null;
    try { data = await res.json(); } catch (err) {}
    if (res.status === 400) {
      setRecoverStatus(dict.myRecoverBadEmail, true);
    } else if (res.status === 429) {
      setRecoverStatus(dict.myRecoverTooMany, true);
    } else if (!res.ok || !data || !data.ok) {
      setRecoverStatus(dict.myRecoverFailed, true);
    } else {
      setRecoverStatus(dict.myRecoverSent, false);
      if (input) input.value = "";
    }
  } catch (err) {
    setRecoverStatus(dict.myRecoverFailed, true);
  } finally {
    if (button) button.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  setLanguage("ar");
  const en = $("btnEn");
  const ar = $("btnAr");
  if (en) en.addEventListener("click", () => setLanguage("en"));
  if (ar) ar.addEventListener("click", () => setLanguage("ar"));
  const form = $("myRecoverForm");
  if (form) form.addEventListener("submit", recover);
  const phoneForm = $("myPhoneForm");
  if (phoneForm) phoneForm.addEventListener("submit", recoverByPhone);
  const retry = $("myRetry");
  if (retry) retry.addEventListener("click", loadOrders);
  loadOrders();
});
