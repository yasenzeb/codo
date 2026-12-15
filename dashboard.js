// ===== translations =====
const SUPPORT_WA = "201061927815";
const SUPPORT_PHONE = "01061927815";

const I18N = {
  en: {
    dashboardTitle: "Your order — codo",
    pageTitle: "Your order",
    backToHomeText: "Home",
    homeLabel: "Home",
    myOrdersLabel: "My orders",
    vgBadge: "One step",
    vgTitle: "Confirm your email",
    vgIntro: "We sent a 6-digit code to {{email}}. Type it here to open your order. It is how we know the email is yours.",
    verifyPlaceholder: "6 digits",
    verifyConfirm: "Confirm",
    verifyChecking: "Checking...",
    verifyOk: "Confirmed. Opening your order...",
    verifyWrong: "That code is not right. Check it and try again.",
    verifyExpired: "The code has expired. Ask for a new one.",
    verifyTooMany: "Too many wrong tries. Ask for a new code.",
    verifyNoCode: "No code is waiting. Ask for a new one.",
    verifyBadCode: "Type the 6 digits from the email.",
    verifyResend: "Send me another code",
    verifyResendIn: "Another code in {{s}}s",
    verifyResent: "A new code is on its way.",
    verifyMailFailed: "The code did not go out. Try the button again.",
    verifyWait: "Wait {{s}}s before asking for another code.",
    verifyLimit: "Too many codes asked for on this email. Try again in an hour.",
    metricScoreOf: "{{n}} out of 100",
    metricGrowthOf: "{{n}}%",
    stepWherePending: "You are here: we have your order and it is in the queue. Next we prepare the analysis and send it to you on WhatsApp; there is nothing you need to do.",
    stepWhereAnalyzed: "You are here: the analysis is ready. Next we talk through the details and the price, then we start.",
    stepWhereApproved: "You are here: we agreed and the work has started. Next comes the first version for you to see.",
    stepWhereStopped: "You are here: the order is paused. The next step is to message us on WhatsApp and sort it out together.",
    orderChipLabel: "Order",
    orderNumber: "Order number",
    orderDate: "Order date",
    heroHi: "Hello",
    heroSubPending: "We have the order for {{biz}} and we are preparing a tailored analysis of the business. It appears here on its own as soon as it is ready.",
    heroSubReady: "The analysis for {{biz}} is ready below.",
    heroSubPlain: "Your order is with us. We are preparing a tailored analysis of your business; it appears here on its own as soon as it is ready.",
    stepReceived: "Order received",
    stepAnalyzed: "Analysis ready",
    stepAgreed: "Agreed",
    stepBuilding: "In progress",
    readAnalysis: "Read the analysis",
    metricOutOf: "out of 100",
    metricPercent: "%",
    helpTitle: "Need anything?",
    helpBody: "We are here. Message us on WhatsApp any time with your order number and we will get back to you quickly.",
    briefAudioBadge: "Your brief",
    briefAudioTitle: "Your voice brief",
    briefAudioIntro: "This is the brief you recorded, exactly as it reached us. Play it again whenever you like.",
    statusTitle: "Order status",
    statusNext: "One of codo's engineers will message you on WhatsApp soon to get the work started.",
    liveUpdates: "Updates by itself",
    businessDetails: "Your business",
    lblBizName: "Business name",
    lblBizType: "Business type",
    lblPhone: "Phone",
    lblEmail: "Email",
    lblSocials: "Your accounts",
    lblProjectDesc: "What you asked for",
    lblBudgetRange: "Budget",
    lblPreferredColors: "Colours you asked for",
    lblTargetAudience: "Who you talk to",
    lblCompetitors: "Competitors",
    lblHasWebsite: "Your current site",
    businessScore: "Business score",
    growthPotential: "Growth potential",
    solutionLabel: "What we suggest",
    keyFeatures: "What the work includes",
    preliminaryNote: "These are general suggestions for this kind of business, not from your analysis. We settle the details with you.",
    swotTitle: "A quick look at your business",
    swotStrengths: "What you do well",
    swotWeaknesses: "What needs fixing",
    swotOpportunities: "Chances you can take",
    swotThreats: "Things to watch out for",
    actionPlan: "The first 30 days",
    marketingPlan: "Ideas that bring customers",
    seoTips: "So you show up on Google",
    nextStepTitle: "Next step",
    nextStepCta: "Message us on WhatsApp",
    retry: "Try again",
    errOrderNotFound: "This link does not work",
    errOrderNotFoundDesc: "The link is incomplete or the order is not here. If you need your order, message us on " + SUPPORT_PHONE + " with your order number.",
    errNetwork: "We cannot reach the order right now",
    errNetworkDesc: "Your connection may have dropped, or the server paused for a moment. Try again.",
    status_pending_analysis: "In review",
    desc_pending_analysis: "We have your order and we are going through it and preparing the analysis. It appears here on its own as soon as it is ready.",
    status_analyzed: "Analysis ready",
    desc_analyzed: "The analysis is ready and it is below.",
    status_pending: "In review",
    desc_pending: "We have your order and we are reviewing it. We will message you on WhatsApp as soon as we are done.",
    status_approved: "Confirmed",
    desc_approved: "We agreed and started work. We will message you on WhatsApp with every update.",
    status_rejected: "Closed",
    desc_rejected: "This order was closed. If you want the reason or a fresh start, message us on WhatsApp with your order number.",
    status_suspended: "On hold",
    desc_suspended: "We paused it until we settle one thing with you. Message us on WhatsApp with your order number.",
    payment_next: "The deposit we agreed on is",
    statusAnnounce: "Order status:",
    waRef: "My order number: ",
    pendingNotice: "We have your order and we are going through it and preparing the analysis. It shows up on this page on its own when it is ready; there is nothing you need to do.",
    voiceTitle: "A voice note for you",
    voiceBadge: "From codo",
    voiceIntro: "Your voice note is built from what you wrote in your order. Listen to it first, then read the analysis.",
    voiceLoading: "Recording your message now, one moment.",
    voiceError: "The message is not ready right now.",
    voiceRetry: "Try again",
    voicePlay: "Listen to the message",
    voicePlaying: "Playing...",
    voiceWaiting: "We are recording your message. It shows up here on its own when it is ready.",
    voiceScriptToggle: "Read what the message says",
    chatTrigger: "Have a question?",
    chatEmpty: "Nothing here yet. Write your question and we will get back to you shortly. This conversation is saved with your order, so you can come back to it any time.",
    chatInputLabel: "Your message",
    chatPlaceholder: "Write your message...",
    chatSend: "Send",
    chatFromYou: "You",
    chatFromCodo: "codo",
    chatSent: "Sent. We will reply here.",
    chatError: "Could not send right now. Try again.",
    chatAttach: "Attach a photo or file",
    chatPickPhoto: "Photos",
    chatPickFile: "Files",
    chatPickCamera: "Camera",
    chatMicStart: "Record a voice message",
    chatMicStop: "Stop recording",
    chatUploading: "Sending...",
    chatUploaded: "Sent.",
    chatTooBig: "That file is over 4 MB. Try a smaller one.",
    chatUnsupported: "That type is not supported. Send a photo, a PDF or a voice note.",
    chatFull: "This chat has reached its limit for files. Message us on WhatsApp and we will take it from there.",
    chatMicDenied: "The microphone is blocked in this browser. Allow it from the site settings and try again.",
    chatMicUnsupported: "This browser cannot record audio. Send a file instead.",
    chatMicShort: "That recording was too short. Give it a moment longer.",
    chatFileError: "The file did not go through. Try again.",
    chatVoiceNote: "Voice note",
    chatPhotoAlt: "Photo from the chat",
    optNoWebsite: "No site",
    emptyDash: "—"
  },
  ar: {
    dashboardTitle: "تحليل طلبك — codo",
    pageTitle: "تحليل طلبك",
    backToHomeText: "الرئيسية",
    homeLabel: "الرئيسية",
    myOrdersLabel: "طلباتي",
    vgBadge: "خطوة واحدة",
    vgTitle: "أكد إيميلك",
    vgIntro: "بعتنالك كود ٦ أرقام على {{email}}. اكتبه هنا وهيفتح لك طلبك، وبيه بنعرف إن الإيميل بتاعك.",
    verifyPlaceholder: "٦ أرقام",
    verifyConfirm: "تأكيد",
    verifyChecking: "بيتأكد...",
    verifyOk: "اتأكد. بنفتح طلبك...",
    verifyWrong: "الكود مش مظبوط. راجعه وجرّب تاني.",
    verifyExpired: "الكود انتهت صلاحيته. اطلب واحد جديد.",
    verifyTooMany: "محاولات غلط كتير. اطلب كود جديد.",
    verifyNoCode: "مفيش كود مستني. اطلب واحد جديد.",
    verifyBadCode: "اكتب الـ٦ أرقام اللي في الإيميل.",
    verifyResend: "ابعتلي كود تاني",
    verifyResendIn: "كود تاني بعد {{s}} ثانية",
    verifyResent: "الكود الجديد في السكة.",
    verifyMailFailed: "الكود ما اتبعتش. جرّب الزرار تاني.",
    verifyWait: "استنى {{s}} ثانية قبل ما تطلب كود تاني.",
    verifyLimit: "طلبت أكواد كتير على الإيميل ده. جرّب تاني بعد ساعة.",
    metricScoreOf: "{{n}} من ١٠٠",
    metricGrowthOf: "{{n}}٪",
    stepWherePending: "إنت هنا: طلبك وصل وبندرجه. الخطوة الجاية إننا نجهّز التحليل ونبعته لك على واتساب، ومش محتاج تعمل حاجة.",
    stepWhereAnalyzed: "إنت هنا: التحليل جاهز. الخطوة الجاية إننا نتكلم في التفاصيل والسعر ونبدأ.",
    stepWhereApproved: "إنت هنا: اتفقنا وبدأنا الشغل. الخطوة الجاية أول نسخة تشوفها.",
    stepWhereStopped: "إنت هنا: الطلب واقف مؤقتًا. الخطوة الجاية إنك تكلمنا على واتساب ونظبطه مع بعض.",
    orderChipLabel: "طلب",
    orderNumber: "رقم الطلب",
    orderDate: "تاريخ الطلب",
    heroHi: "أهلاً",
    heroSubPending: "طلب «{{biz}}» وصلنا، وبنجهّز لك تحليل مخصوص لنشاطك. هيظهر هنا لوحده أول ما يخلص.",
    heroSubReady: "تحليل «{{biz}}» جاهز، شوفه تحت.",
    heroSubPlain: "طلبك عندنا. بنجهّز لك تحليل مخصوص لنشاطك، وهيظهر هنا لوحده أول ما يخلص.",
    stepReceived: "طلبك وصل",
    stepAnalyzed: "التحليل جاهز",
    stepAgreed: "اتفقنا",
    stepBuilding: "بننفّذ",
    readAnalysis: "شوف التحليل",
    metricOutOf: "من 100",
    metricPercent: "%",
    helpTitle: "محتاج حاجة؟",
    helpBody: "إحنا موجودين. كلّمنا على واتساب في أي وقت وابعت رقم طلبك، وهنرد عليك بسرعة.",
    briefAudioBadge: "بريفك",
    briefAudioTitle: "تسجيلك الصوتي",
    briefAudioIntro: "ده البريف اللي سجلته بصوتك، وصلنا زي ما هو. اسمعه تاني لو حابب.",
    statusTitle: "حالة طلبك",
    statusNext: "فيه مهندس من كودو هيتواصل معاك على الواتساب قريب عشان تبدأوا الشغل.",
    liveUpdates: "بيتحدّث لوحده",
    businessDetails: "بيانات نشاطك",
    lblBizName: "اسم النشاط",
    lblBizType: "نوع النشاط",
    lblPhone: "رقم الموبايل",
    lblEmail: "الإيميل",
    lblSocials: "حساباتك",
    lblProjectDesc: "اللي طلبته",
    lblBudgetRange: "الميزانية",
    lblPreferredColors: "الألوان اللي طلبتها",
    lblTargetAudience: "بتكلّم مين",
    lblCompetitors: "المنافسين",
    lblHasWebsite: "موقعك الحالي",
    businessScore: "تقييم نشاطك",
    growthPotential: "فرصة النمو",
    solutionLabel: "اللي مقترحينه لك",
    keyFeatures: "اللي هيبقى في الشغل",
    preliminaryNote: "المقترحات دي عامة على نوع النشاط، مش من تحليل طلبك. التفاصيل بنظبطها معاك.",
    swotTitle: "نظرة سريعة على شغلك",
    swotStrengths: "اللي إنت كويس فيه",
    swotWeaknesses: "اللي محتاج يتظبط",
    swotOpportunities: "فرص تقدر تستغلها",
    swotThreats: "حاجات خد بالك منها",
    actionPlan: "خطة أول 30 يوم",
    marketingPlan: "أفكار تجيب بيها عملاء",
    seoTips: "عشان تظهر في جوجل",
    nextStepTitle: "الخطوة الجاية",
    nextStepCta: "كلّمنا على واتساب",
    retry: "جرّب تاني",
    errOrderNotFound: "اللينك مش شغال",
    errOrderNotFoundDesc: "اللينك ناقص أو الطلب مش موجود. لو محتاج طلبك، كلّمنا على " + SUPPORT_PHONE + " وابعت رقم طلبك.",
    errNetwork: "مش قادرين نوصل للطلب دلوقتي",
    errNetworkDesc: "يمكن النت فصل عندك أو السيرفر وقع لحظة. جرّب تاني.",
    status_pending_analysis: "بنراجع طلبك",
    desc_pending_analysis: "طلبك وصلنا وبنراجعه ونجهّز التحليل. التحليل هيظهر هنا لوحده أول ما يخلص، مش محتاج تعمل حاجة.",
    status_analyzed: "التحليل جاهز",
    desc_analyzed: "التحليل جاهز، شوفه تحت.",
    status_pending: "قيد المراجعة",
    desc_pending: "طلبك عندنا وبنراجعه. هنكلّمك على واتساب أول ما نخلص.",
    status_approved: "تم تأكيد الطلب",
    desc_approved: "اتفقنا وبدأنا شغل. هنكلّمك على واتساب بأي تحديث.",
    status_rejected: "الطلب مقفول",
    desc_rejected: "الطلب ده مقفول. لو عايز تعرف السبب أو تبدأ من جديد، كلّمنا على واتساب وابعت رقم طلبك.",
    status_suspended: "معلّق مؤقتًا",
    desc_suspended: "وقفناه مؤقتًا لحد ما نوضّح حاجة معاك. كلّمنا على واتساب وابعت رقم طلبك.",
    payment_next: "العربون اللي اتفقنا عليه",
    statusAnnounce: "حالة الطلب:",
    waRef: "رقم طلبي: ",
    pendingNotice: "طلبك وصلنا وبنراجعه ونجهّز التحليل. التحليل هيظهر على الصفحة دي لوحده أول ما يخلص، مش محتاج تعمل حاجة.",
    voiceTitle: "رسالة صوتية باسمك",
    voiceBadge: "من كودو",
    voiceIntro: "الرسالة دي اتسجلت لك من كلامك إنت في الطلب. اسمعها الأول، وبعدها شوف التحليل.",
    voiceLoading: "بنسجّل الرسالة دلوقتي، ثانية واحدة.",
    voiceError: "الرسالة مش جاهزة دلوقتي.",
    voiceRetry: "جرّب تاني",
    voicePlay: "اسمع الرسالة",
    voicePlaying: "بتتقال...",
    voiceWaiting: "بنسجّل رسالتك دلوقتي. هتظهر هنا لوحدها أول ما تخلص.",
    voiceScriptToggle: "اقرا اللي اتقال في الرسالة",
    chatTrigger: "عندك استفسار؟",
    chatEmpty: "لسه مفيش كلام. اكتب سؤالك وهنرد عليك في أقرب وقت. المحادثة محفوظة مع طلبك، فتقدر ترجع تكملها في أي وقت.",
    chatInputLabel: "رسالتك",
    chatPlaceholder: "اكتب رسالتك...",
    chatSend: "إرسال",
    chatFromYou: "إنت",
    chatFromCodo: "كودو",
    chatSent: "وصلت. هنرد عليك هنا.",
    chatError: "مش قادر أبعت دلوقتي. جرّب تاني.",
    chatAttach: "إرفاق صورة أو ملف",
    chatPickPhoto: "صور",
    chatPickFile: "ملفات",
    chatPickCamera: "كاميرا",
    chatMicStart: "سجّل رسالة صوتية",
    chatMicStop: "إيقاف التسجيل",
    chatUploading: "بيتبعت...",
    chatUploaded: "اتبعت.",
    chatTooBig: "الملف أكبر من ٤ ميجا. جرّب ملف أصغر.",
    chatUnsupported: "النوع ده مش مدعوم. ابعته صورة أو PDF أو رسالة صوتية.",
    chatFull: "الشات وصل للحد الأقصى من الملفات. كلّمنا على واتساب ونكمّل من هناك.",
    chatMicDenied: "الميكروفون مقفول في المتصفح. اسمح له من إعدادات الموقع وجرّب تاني.",
    chatMicUnsupported: "المتصفح ده مش بيسجّل صوت. ابعت الملف بدل كده.",
    chatMicShort: "التسجيل قصير أوي. استنى لحظة أطول وجرّب تاني.",
    chatFileError: "الملف ما اتبعتش. جرّب تاني.",
    chatVoiceNote: "رسالة صوتية",
    chatPhotoAlt: "صورة من الشات",
    optNoWebsite: "مفيش موقع",
    emptyDash: "—"
  }
};

const STATUS_KEYS = ["pending_analysis", "analyzed", "pending", "approved", "rejected", "suspended"];

const TYPE_LABELS = {
  Restaurant: { ar: "مطعم", en: "Restaurant" },
  Fashion: { ar: "ملابس وأزياء", en: "Fashion" },
  Clinic: { ar: "عيادة", en: "Clinic" },
  Corporate: { ar: "شركة", en: "Corporate" },
  Startup: { ar: "مشروع جديد", en: "Startup" },
  Other: { ar: "حاجة تانية", en: "Other" }
};

// Inline icons: the page ships no icon library, so nothing is left as an empty <i>.
const ICON_ATTRS = 'xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const STATUS_ICONS = {
  pending_analysis: '<svg ' + ICON_ATTRS + '><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>',
  analyzed: '<svg ' + ICON_ATTRS + '><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
  pending: '<svg ' + ICON_ATTRS + '><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  approved: '<svg ' + ICON_ATTRS + '><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
  rejected: '<svg ' + ICON_ATTRS + '><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
  suspended: '<svg ' + ICON_ATTRS + '><circle cx="12" cy="12" r="10"/><line x1="10" x2="10" y1="15" y2="9"/><line x1="14" x2="14" y1="15" y2="9"/></svg>'
};

// ===== state =====
let currentLang = "ar";
let orderId = null;
let accessToken = "";
let orderData = null;
let lastSignature = "";
let lastAnnouncedStatus = "";
let hasData = false;

const POLL_PENDING = 5000;
const POLL_READY = 30000;
const POLL_MAX = 60000;
let pollTimer = null;
let pollDelay = POLL_PENDING;
let failureCount = 0;
let stopped = false;

// ===== helpers =====
function $(id) { return document.getElementById(id); }
function show(id, visible) { const el = $(id); if (el) el.hidden = !visible; }
function isBlank(value) {
  if (value === null || value === undefined) return true;
  const text = String(value).trim();
  return text === "" || text === "N/A" || text === "-";
}
function num(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
function pickLang(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" || Array.isArray(value)) return value;
  if (typeof value === "object") {
    const v = value[currentLang];
    if (v !== undefined && v !== null) return v;
    if (value.en !== undefined) return value.en;
  }
  return null;
}
function asList(value) {
  const v = pickLang(value);
  if (!Array.isArray(v)) return [];
  return v.filter(item => !isBlank(item)).map(item => String(item));
}

function getOrderIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("order") || params.get("id");
}

// ===== language =====
function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = I18N[lang].dashboardTitle;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    if (I18N[lang][k] !== undefined) el.textContent = I18N[lang][k];
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const k = el.getAttribute("data-i18n-placeholder");
    if (I18N[lang][k] !== undefined) el.setAttribute("placeholder", I18N[lang][k]);
  });

  const btnEn = $("btnEn");
  const btnAr = $("btnAr");
  if (btnEn) btnEn.classList.toggle("active", lang === "en");
  if (btnAr) btnAr.classList.toggle("active", lang === "ar");

  const errorTitle = $("errorTitle");
  if (errorTitle && !errorTitle.dataset.kind) errorTitle.setAttribute("data-i18n", "errOrderNotFound");

  // Re-state the status in the new language instead of leaving stale text in the live region.
  lastAnnouncedStatus = "";

  if (orderData) {
    const gate = $("verifyGate");
    if (gate && !gate.hidden) showVerifyGate(orderData);
    renderHero();
    renderOrderInfo();
    renderAnalysisData();
    renderVoice();
    renderBriefAudio();
    updateStatusWidget(orderData.status);
    renderChat();
  }
}

// ===== theme =====
function initTheme() {
  const themeToggle = $("themeToggle");
  if (!themeToggle) return;
  const storedTheme = localStorage.getItem("theme") || "dark";
  document.documentElement.classList.toggle("dark", storedTheme === "dark");
  themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}

// ===== error views =====
function showInvalidLink() {
  stopped = true;
  clearTimeout(pollTimer);
  const mainEl = document.querySelector("main.dash-container");
  const errorEl = $("errorView");
  const retry = $("retryBtn");
  const title = $("errorTitle");
  const desc = $("errorDesc");
  if (mainEl) mainEl.style.display = "none";
  if (errorEl) errorEl.style.display = "flex";
  if (retry) retry.hidden = true;
  if (title) { title.textContent = I18N[currentLang].errOrderNotFound; title.dataset.kind = "invalid"; }
  if (desc) desc.textContent = I18N[currentLang].errOrderNotFoundDesc;
}

function showTemporaryError() {
  // With data on screen the page stays useful; without it, say what happened and offer a retry.
  const sr = $("srStatus");
  if (sr) sr.textContent = I18N[currentLang].errNetwork;
  if (hasData) return;
  const mainEl = document.querySelector("main.dash-container");
  const errorEl = $("errorView");
  const retry = $("retryBtn");
  const title = $("errorTitle");
  const desc = $("errorDesc");
  if (mainEl) mainEl.style.display = "none";
  if (errorEl) errorEl.style.display = "flex";
  if (retry) retry.hidden = false;
  if (title) { title.textContent = I18N[currentLang].errNetwork; title.dataset.kind = "temporary"; }
  if (desc) desc.textContent = I18N[currentLang].errNetworkDesc;
}

function hideError() {
  const mainEl = document.querySelector("main.dash-container");
  const errorEl = $("errorView");
  if (mainEl) mainEl.style.display = "";
  if (errorEl) errorEl.style.display = "none";
}

// ===== fetching =====
function scheduleNext(delay) {
  if (stopped) return;
  clearTimeout(pollTimer);
  pollTimer = setTimeout(() => {
    if (document.hidden) { scheduleNext(Math.max(delay, 15000)); return; }
    fetchOrder();
  }, delay);
}

async function fetchOrder() {
  if (!orderId || stopped) return;
  const qs = accessToken ? `?t=${encodeURIComponent(accessToken)}` : "";
  let res;
  try {
    res = await fetch(`/api/order/${encodeURIComponent(orderId)}${qs}`, { credentials: "same-origin", cache: "no-store" });
  } catch (err) {
    onTemporaryFailure();
    return;
  }

  if (res.status === 404) { showInvalidLink(); return; }

  if (!res.ok) { onTemporaryFailure(); return; }

  let data = null;
  try { data = await res.json(); } catch (err) { onTemporaryFailure(); return; }
  if (!data || !data.ok || !data.order) { showInvalidLink(); return; }

  failureCount = 0;
  hasData = true;
  orderData = data.order;
  hideError();

  // No dashboard before the email is confirmed. An admin looking at a customer's order
  // is not the customer, so the gate does not apply to them.
  if (data.viewer !== "admin" && orderData.email_verified === false) {
    showVerifyGate(orderData);
    scheduleNext(POLL_READY);
    return;
  }

  show("chatCard", true);

  // Re-render only when the data itself changed: status alone is not enough, the
  // analysis can land while the status label stays the same.
  const signature = JSON.stringify(orderData);
  if (signature !== lastSignature) {
    lastSignature = signature;
    updateStatusWidget(orderData.status);
    renderHero();
    renderOrderInfo();
    renderAnalysisData();
    renderVoice();
    renderBriefAudio();
  } else {
    updateStatusWidget(orderData.status);
  }

  pollDelay = orderData.analysis ? POLL_READY : POLL_PENDING;
  scheduleNext(pollDelay);
}

function onTemporaryFailure() {
  failureCount += 1;
  pollDelay = Math.min(POLL_MAX, POLL_PENDING * Math.pow(2, Math.min(failureCount, 4)));
  showTemporaryError();
  scheduleNext(pollDelay);
}

// ===== status =====
function updateStatusWidget(status) {
  const badge = $("statusBadge");
  const statusTxt = $("statusText");
  const statusDesc = $("statusDesc");
  const statusIcon = $("statusIcon");
  if (!badge || !statusTxt || !statusDesc) return;

  const key = STATUS_KEYS.indexOf(status) === -1 ? "pending" : status;
  badge.className = `status-badge ${key}`;
  if (statusIcon) statusIcon.innerHTML = STATUS_ICONS[key] || STATUS_ICONS.pending;
  statusTxt.textContent = I18N[currentLang][`status_${key}`] || status || "";
  statusDesc.textContent = I18N[currentLang][`desc_${key}`] || "";

  const sr = $("srStatus");
  if (sr && lastAnnouncedStatus !== key) {
    lastAnnouncedStatus = key;
    sr.textContent = `${I18N[currentLang].statusAnnounce} ${statusTxt.textContent}`;
  }

  renderNextStep(key);
}

// ===== business details =====
// ===== hero: greeting, order meta, stage =====
// Which stepper stage each status belongs to. "rejected"/"suspended" stop at the
// analysis stage because that is as far as the order actually got.
const STEP_FOR_STATUS = {
  pending_analysis: 0, pending: 0,
  analyzed: 1, suspended: 1, rejected: 1,
  approved: 2
};

// One numeral convention per language: Arabic-Indic digits in Arabic, Latin in English.
// Codes (order number, phone) stay Latin everywhere because the client copies them.
function fmtNumber(value) {
  const n = Number(value);
  if (!isFinite(n)) return String(value);
  try {
    return new Intl.NumberFormat(currentLang === "ar" ? "ar-EG" : "en-GB", { maximumFractionDigits: 0 }).format(n);
  } catch (err) {
    return String(Math.round(n));
  }
}

function formatOrderDate(value) {
  if (!value) return "";
  const raw = String(value).trim();
  const iso = raw.indexOf("T") > -1 ? raw : raw.replace(" ", "T");
  const date = new Date(iso);
  if (isNaN(date.getTime())) return raw;
  try {
    return new Intl.DateTimeFormat(currentLang === "ar" ? "ar-EG" : "en-GB", {
      day: "numeric", month: "long", year: "numeric"
    }).format(date);
  } catch (err) {
    return raw;
  }
}

const STEP_SENTENCE = {
  pending_analysis: "stepWherePending",
  pending: "stepWherePending",
  analyzed: "stepWhereAnalyzed",
  approved: "stepWhereApproved",
  rejected: "stepWhereStopped",
  suspended: "stepWhereStopped"
};

function renderHero() {
  if (!orderData) return;
  const id = orderData.id ? String(orderData.id) : "";
  const name = String(orderData.customer_name || "").trim();
  const biz = String(orderData.business_name || "").trim();
  const dict = I18N[currentLang];

  const chip = $("orderChip");
  const chipId = $("orderChipId");
  if (chip && chipId) {
    chipId.textContent = id ? `#${id}` : "";
    chip.hidden = !id;
  }

  const heroName = $("heroName");
  if (heroName) heroName.textContent = name;

  const heroSub = $("heroSub");
  if (heroSub) {
    const ready = Boolean(orderData.analysis);
    let text;
    if (biz) text = (ready ? dict.heroSubReady : dict.heroSubPending).replace("{{biz}}", biz);
    else text = dict.heroSubPlain;
    heroSub.textContent = text;
  }

  const dateEl = $("heroDate");
  const dateText = formatOrderDate(orderData.created_at);
  if (dateEl) dateEl.textContent = dateText;

  const statusId = $("statusOrderId");
  if (statusId) statusId.textContent = id ? `#${id}` : dict.emptyDash;
  const statusDate = $("statusOrderDate");
  if (statusDate) statusDate.textContent = dateText || dict.emptyDash;
  const statusBiz = $("statusBizName");
  if (statusBiz) statusBiz.textContent = biz || dict.emptyDash;

  // The stepper is the one place that says how far the order got, without words.
  const stage = STEP_FOR_STATUS[orderData.status] !== undefined ? STEP_FOR_STATUS[orderData.status] : 0;
  const steps = document.querySelectorAll("#stepper .step");
  steps.forEach((step) => {
    const index = Number(step.getAttribute("data-step"));
    step.classList.toggle("is-done", index < stage);
    step.classList.toggle("is-current", index === stage);
    step.setAttribute("aria-current", index === stage ? "step" : "false");
  });

  // Where the client is, in his words, and what happens next.
  const sentence = $("stepSentence");
  if (sentence) {
    const key = STEP_SENTENCE[orderData.status] || "stepWherePending";
    sentence.textContent = dict[key] || "";
  }

  // WhatsApp keeps the order number in the first message, so we never ask twice.
  const wa = $("heroWa");
  if (wa && id) {
    wa.href = `https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent(dict.waRef + id)}`;
  }
}

// The brief the client recorded on the order form, when there is one.
// On a phone the card keeps the name and the number in view and folds the rest away;
// on a desktop there is room, so it opens by itself.
function initFactsToggle() {
  const more = $("factsMore");
  if (!more) return;
  try {
    more.open = window.matchMedia("(min-width: 1024px)").matches;
  } catch (err) {
    more.open = false;
  }
}

function renderBriefAudio() {
  const card = $("briefAudioCard");
  if (!card) return;
  const meta = orderData && orderData.brief_audio ? orderData.brief_audio : null;
  const ready = Boolean(meta && meta.status === "ready");
  card.hidden = !ready;
  if (!ready) return;
  const audio = $("briefAudioPlayer");
  if (audio && !audio.getAttribute("src")) {
    audio.src = `/api/order/${encodeURIComponent(orderId)}/brief-audio${voiceQuery()}`;
  }
}

function setRow(rowId, value, translate) {
  const row = $(rowId);
  if (!row) return false;
  const blank = isBlank(value);
  row.hidden = blank;
  return !blank;
}

function renderOrderInfo() {
  if (!orderData) return;
  const card = $("detailsCard");
  let shown = 0;

  const nameEl = $("infoName");
  if (nameEl) nameEl.textContent = orderData.business_name || "";
  if (setRow("rowName", orderData.business_name)) shown++;

  const typeEl = $("infoType");
  const rawType = orderData.business_type || "";
  const label = TYPE_LABELS[rawType];
  if (typeEl) typeEl.textContent = label ? label[currentLang] : rawType;
  if (setRow("rowType", rawType)) shown++;

  const phoneEl = $("infoPhone");
  if (phoneEl) phoneEl.textContent = orderData.phone || "";
  if (setRow("rowPhone", orderData.phone)) shown++;

  const emailEl = $("infoEmail");
  if (emailEl) emailEl.textContent = isBlank(orderData.email) ? "" : orderData.email;
  if (setRow("rowEmail", orderData.email)) shown++;

  const projectEl = $("infoProjectDesc");
  if (projectEl) projectEl.textContent = orderData.project_description || "";
  if (setRow("rowProjectDesc", orderData.project_description)) shown++;

  const budgetEl = $("infoBudget");
  if (budgetEl) budgetEl.textContent = orderData.budget_range || "";
  if (setRow("rowBudget", orderData.budget_range)) shown++;

  const colorsEl = $("infoColors");
  if (colorsEl) colorsEl.textContent = orderData.preferred_colors || "";
  if (setRow("rowColors", orderData.preferred_colors)) shown++;

  const audienceEl = $("infoAudience");
  if (audienceEl) audienceEl.textContent = orderData.target_audience || "";
  if (setRow("rowAudience", orderData.target_audience)) shown++;

  const competitorsEl = $("infoCompetitors");
  if (competitorsEl) competitorsEl.textContent = orderData.competitors || "";
  if (setRow("rowCompetitors", orderData.competitors)) shown++;

  const socials = orderData.socials || {};
  const socContainer = $("infoSocials");
  if (socContainer) {
    socContainer.textContent = "";
    const icons = {
      instagram: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle;"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>',
      tiktok: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle;"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>',
      facebook: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display: inline-block; vertical-align: middle;"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>'
    };
    const instaUrl = safeHttpUrl(socials.instagram, "https://instagram.com/");
    if (instaUrl) socContainer.appendChild(socialBadge(instaUrl, "Instagram", icons.instagram));
    const tiktokUrl = safeHttpUrl(socials.tiktok, "https://tiktok.com/@");
    if (tiktokUrl) socContainer.appendChild(socialBadge(tiktokUrl, "TikTok", icons.tiktok));
    const fbUrl = safeHttpUrl(socials.facebook, "https://facebook.com/");
    if (fbUrl) socContainer.appendChild(socialBadge(fbUrl, "Facebook", icons.facebook));
    show("rowSocials", socContainer.childNodes.length > 0);
    if (socContainer.childNodes.length) shown++;
  }

  const webEl = $("infoWebsite");
  let webShown = false;
  if (webEl) {
    webEl.textContent = "";
    if (orderData.has_existing_website && !isBlank(orderData.existing_website_url)) {
      const siteUrl = safeHttpUrl(orderData.existing_website_url, "https://");
      if (siteUrl) {
        const a = document.createElement("a");
        a.setAttribute("href", siteUrl);
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
        a.style.color = "hsl(var(--primary))";
        a.style.textDecoration = "underline";
        a.style.wordBreak = "break-all";
        a.textContent = String(orderData.existing_website_url);
        webEl.appendChild(a);
      } else {
        webEl.textContent = String(orderData.existing_website_url);
      }
      webShown = true;
    } else if (orderData.has_existing_website === false) {
      webEl.textContent = I18N[currentLang].optNoWebsite;
      webShown = true;
    }
  }
  show("rowWebsite", webShown);
  if (webShown) shown++;

  if (card) card.hidden = shown === 0;
}

// ===== voice note =====
// The recording is made for this order and pushed in by the admin. It lives behind the
// order's own token link; the dashboard only points the player at it. Until it is there
// the card says so, and the order poll fills it in on its own.
let voiceState = "idle"; // idle | ready | text | waiting
let spokenScript = "";

function voiceQuery() {
  return accessToken ? `?t=${encodeURIComponent(accessToken)}` : "";
}

function voiceAudioUrl() {
  return `/api/order/${encodeURIComponent(orderId)}/voice${voiceQuery()}`;
}

function setVoiceState(kind) {
  const card = $("voiceCard");
  const audio = $("voicePlayer");
  const stateEl = $("voiceState");
  const retry = $("voiceRetry");
  const play = $("voicePlay");
  if (!card) return;
  card.hidden = false;
  if (audio) audio.hidden = kind !== "ready";
  if (play) play.hidden = kind !== "text";
  if (retry) retry.hidden = true;
  if (stateEl) {
    stateEl.hidden = kind === "ready" || kind === "text";
    stateEl.textContent = kind === "waiting" ? I18N[currentLang].voiceWaiting : "";
  }
}

function showVoiceScript(voice) {
  const box = $("voiceScriptBox");
  const text = $("voiceScriptText");
  const script = voice && typeof voice.script === "string" ? voice.script.trim() : "";
  if (!box || !text) return;
  text.textContent = script;
  box.hidden = !script;
}

// The device's own voice, used only when the order carries the written message alone.
function speakScript() {
  const play = $("voicePlay");
  if (!("speechSynthesis" in window) || !spokenScript) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(spokenScript);
  utter.lang = "ar-EG";
  const voices = window.speechSynthesis.getVoices() || [];
  const arabic = voices.filter(v => /^ar/i.test(v.lang));
  const egyptian = arabic.find(v => /eg|egy/i.test(v.lang + " " + v.name));
  if (egyptian || arabic.length) utter.voice = egyptian || arabic[0];
  utter.rate = 1;
  if (play) play.textContent = I18N[currentLang].voicePlaying;
  utter.onend = utter.onerror = () => {
    if (play) play.textContent = I18N[currentLang].voicePlay;
  };
  window.speechSynthesis.speak(utter);
}

function renderVoice() {
  const card = $("voiceCard");
  if (!card) return;
  const meta = orderData && orderData.voice ? orderData.voice : null;
  card.hidden = false;
  showVoiceScript(meta);
  if (meta && meta.status === "ready" && meta.mime) {
    const audio = $("voicePlayer");
    if (audio && !audio.getAttribute("src")) {
      audio.src = voiceAudioUrl();
      audio.hidden = false;
    }
    voiceState = "ready";
    setVoiceState("ready");
    return;
  }
  if (meta && meta.script) {
    spokenScript = meta.script;
    voiceState = "text";
    setVoiceState("text");
    return;
  }
  voiceState = "waiting";
  setVoiceState("waiting");
}

function retryVoice() {
  renderVoice();
}

// ===== analysis =====
function setMetric(cardId, valueId, barId, value, kind) {
  const card = $(cardId);
  const valueEl = $(valueId);
  const bar = $(barId);
  if (!card || !valueEl) return false;
  if (value === null) {
    card.hidden = true;
    valueEl.textContent = "";
    if (bar) bar.style.width = "0%";
    return false;
  }
  card.hidden = false;
  const dict = I18N[currentLang];
  // "٧٤ من ١٠٠" / "74 out of 100" — words, not a slash, so it reads in both directions.
  const text = kind === "score"
    ? dict.metricScoreOf.replace("{{n}}", fmtNumber(value))
    : dict.metricGrowthOf.replace("{{n}}", fmtNumber(value));
  valueEl.textContent = "";
  valueEl.appendChild(document.createTextNode(text));
  if (bar) bar.style.width = `${Math.max(0, Math.min(100, value))}%`;
  return true;
}

function showPendingNotice() {
  let el = $("analysisPendingNotice");
  // It belongs where the analysis would be, not above the greeting.
  const host = document.querySelector(".dash-main") || document.querySelector("main.dash-container") || document.body;
  if (!el) {
    el = document.createElement("p");
    el.id = "analysisPendingNotice";
    el.className = "dash-notice";
    el.setAttribute("dir", currentLang === "ar" ? "rtl" : "ltr");
    host.insertBefore(el, host.firstChild);
  }
  el.textContent = I18N[currentLang].pendingNotice;
}

function hideAnalysisBlocks() {
  ["metricsGrid", "analysisCard", "swotSection", "twoColRow", "seoCard", "roadmapCard", "marketingCard", "scoreCard", "growthCard"].forEach(id => show(id, false));
}

function renderAnalysisData() {
  if (!orderData) return;
  const analysis = orderData.analysis;

  const titleEl = $("brandTitle");
  if (titleEl) titleEl.textContent = orderData.business_name || "";

  if (!analysis) {
    hideAnalysisBlocks();
    showPendingNotice();
    return;
  }

  const notice = $("analysisPendingNotice");
  if (notice) notice.remove();

  const score = num(analysis.score);
  const growth = num(analysis.growth_potential);
  const hasScore = setMetric("scoreCard", "valScore", "scoreBar", score, "score");
  const hasGrowth = setMetric("growthCard", "valGrowth", "growthBar", growth, "growth");
  show("metricsGrid", hasScore || hasGrowth);

  // Summary and features come from the saved analysis. The type-based list is only
  // ever a labelled first pass, never presented as this order's analysis.
  const summary = pickLang(analysis.ai_summary);
  const summaryText = typeof summary === "string" ? summary : "";
  const solutionTitle = pickLang(analysis.solution_title);
  const titleNode = $("solutionTitle");
  if (titleNode) {
    if (typeof solutionTitle === "string" && solutionTitle.trim()) {
      titleNode.textContent = solutionTitle;
      titleNode.hidden = false;
    } else {
      titleNode.textContent = "";
      titleNode.hidden = true;
    }
  }

  // Only what the analysis itself says. Nothing canned is ever shown as this order's analysis.
  const features = asList(analysis.features).length ? asList(analysis.features) : asList(analysis.recommended_tech_stack);
  const preliminary = false;

  const featsList = $("featuresList");
  if (featsList) {
    featsList.textContent = "";
    features.forEach(f => {
      const li = document.createElement("li");
      li.textContent = f;
      featsList.appendChild(li);
    });
  }
  show("featuresTitle", features.length > 0);
  show("featuresNote", features.length > 0 && preliminary);

  const summaryEl = $("aiSummary");
  if (summaryEl) summaryEl.textContent = summaryText;
  show("analysisCard", Boolean(summaryText) || features.length > 0);

  // SWOT: each card only when it has content.
  const swot = pickLang(analysis.swot) || {};
  const groups = [
    ["swotStrengthsCard", "swotStrengthsList", swot.strengths],
    ["swotWeaknessesCard", "swotWeaknessesList", swot.weaknesses],
    ["swotOpportunitiesCard", "swotOpportunitiesList", swot.opportunities],
    ["swotThreatsCard", "swotThreatsList", swot.threats]
  ];
  let swotShown = 0;
  groups.forEach(([cardId, listId, items]) => {
    const list = Array.isArray(items) ? items.filter(i => !isBlank(i)) : [];
    populateList(listId, list);
    show(cardId, list.length > 0);
    if (list.length) swotShown += 1;
  });
  show("swotSection", swotShown > 0);

  // Roadmap
  const roadmap = asList(analysis.action_plan);
  const roadmapContainer = $("actionPlanList");
  if (roadmapContainer) {
    roadmapContainer.textContent = "";
    roadmap.forEach((step, idx) => {
      const parts = String(step).split(" - ");
      const item = document.createElement("div");
      item.className = "roadmap-item";
      const dot = document.createElement("div");
      dot.className = "roadmap-dot";
      const stepTitle = document.createElement("div");
      stepTitle.className = "roadmap-title";
      stepTitle.textContent = parts[0] || `#${idx + 1}`;
      const stepDesc = document.createElement("div");
      stepDesc.className = "roadmap-desc";
      stepDesc.textContent = parts.slice(1).join(" - ") || String(step);
      item.appendChild(dot);
      item.appendChild(stepTitle);
      item.appendChild(stepDesc);
      roadmapContainer.appendChild(item);
    });
  }
  show("roadmapCard", roadmap.length > 0);

  const marketing = asList(analysis.marketing_plan);
  populateList("marketingPlanList", marketing);
  show("marketingCard", marketing.length > 0);
  show("twoColRow", roadmap.length > 0 || marketing.length > 0);

  const seo = asList(analysis.seo_tips);
  populateList("seoTipsList", seo);
  show("seoCard", seo.length > 0);
}

function typeFeatures() {
  const ar = currentLang === "ar";
  const type = orderData && orderData.business_type;
  if (type === "Restaurant") return ar
    ? ["منيو إلكتروني", "طلب مباشر من غير عمولة", "ربط بواتساب", "برنامج ولاء"]
    : ["Digital menu", "Direct ordering without commission", "WhatsApp connection", "Loyalty programme"];
  if (type === "Fashion") return ar
    ? ["معرض منتجات", "سلة شراء سهلة", "كوبونات خصم", "ربط بانستجرام"]
    : ["Product gallery", "Easy checkout", "Discount codes", "Instagram connection"];
  if (type === "Clinic") return ar
    ? ["حجز مواعيد", "تذكير بالواتساب", "صفحة تعريفية بالأطباء", "تقييمات المرضى"]
    : ["Appointment booking", "WhatsApp reminders", "Doctor profiles", "Patient reviews"];
  return ar
    ? ["صفحة تعريفية", "نموذج تواصل", "ربط بجوجل", "تحليلات للزيارات"]
    : ["Landing page", "Contact form", "Google connection", "Traffic analytics"];
}

// ===== next step =====
function renderNextStep(statusKey) {
  const card = $("nextStepCard");
  const text = $("nextStepText");
  const link = $("nextStepLink");
  if (!card || !text || !link) return;
  if (!orderData) { card.hidden = true; return; }

  const id = orderData.id ? String(orderData.id) : "";
  let message = "";
  if (statusKey === "rejected") message = I18N[currentLang].desc_rejected;
  else if (statusKey === "suspended") message = I18N[currentLang].desc_suspended;

  text.textContent = "";
  if (message) {
    text.textContent = id ? `${message} (${id})` : message;
  } else if (orderData.payment_status === "unpaid" && !isBlank(orderData.cost)) {
    // No amount set means nothing is due, so the amount is only shown when there is one.
    text.appendChild(document.createTextNode(I18N[currentLang].payment_next + " "));
    const amount = document.createElement("bdi");
    amount.setAttribute("dir", "auto");
    amount.textContent = String(orderData.cost);
    text.appendChild(amount);
    text.appendChild(document.createTextNode("." + (id ? " " + I18N[currentLang].waRef + id : "")));
  } else {
    card.hidden = true;
    return;
  }
  link.href = "https://wa.me/" + SUPPORT_WA + "?text=" + encodeURIComponent(I18N[currentLang].waRef + id);
  card.hidden = false;
}

// ===== customer-supplied values must never be parsed as markup =====
function safeHttpUrl(raw, fallbackPrefix) {
  const value = String(raw || "").trim();
  if (!value) return "";
  let candidate = value;
  if (!/^https?:\/\//i.test(candidate)) {
    if (!fallbackPrefix) return "";
    candidate = fallbackPrefix + encodeURIComponent(candidate.replace(/^@+/, ""));
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.href;
  } catch (err) {
    return "";
  }
}

function socialBadge(href, label, iconMarkup) {
  const a = document.createElement("a");
  a.setAttribute("href", href);
  a.setAttribute("target", "_blank");
  a.setAttribute("rel", "noopener noreferrer");
  a.className = "social-badge";
  a.style.display = "inline-flex";
  a.style.alignItems = "center";
  a.style.gap = "4px";
  a.style.padding = "6px 10px";
  a.innerHTML = iconMarkup;
  a.appendChild(document.createTextNode(label));
  return a;
}

function populateList(elementId, itemsArray) {
  const ul = $(elementId);
  if (!ul) return;
  ul.textContent = "";
  (itemsArray || []).forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    ul.appendChild(li);
  });
}

// ===== order chat =====
// A small chat with codo, saved with the order and readable only through this order's
// link. The page polls it while the panel is open, so a reply appears without a reload.
// A message can be text, a photo, a file or a voice note: the bytes live under their own
// per-order keys and are fetched only through this same link.
const CHAT_POLL = 8000;
const CHAT_MAX_FILE = 4 * 1024 * 1024;
const CHAT_REC_MAX_MS = 180000;
const CHAT_PHOTO_RE = /^image\/(jpeg|png|webp|gif|heic|heif)$/i;
const CHAT_AUDIO_RE = /^audio\/(webm|ogg|mp4|mpeg|wav|x-wav|aac|3gpp|amr)$/i;
const CHAT_DOC_RE = /\.(pdf|docx?|xlsx?|pptx?|txt|csv|zip)$/i;

let chatMessages = [];
let chatTimer = null;
let chatSending = false;
let chatRecorder = null;
let chatStream = null;
let chatChunks = [];
let chatRecTimer = null;
let chatRecStartedAt = 0;

function chatQuery() {
  return accessToken ? `?t=${encodeURIComponent(accessToken)}` : "";
}

function chatClock(at) {
  // The stored stamp is UTC ("YYYY-MM-DD HH:MM:SS"): show it in the reader's own time.
  const match = /(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(String(at || ""));
  if (!match) return "";
  const when = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3], +match[4], +match[5]));
  if (Number.isNaN(when.getTime())) return "";
  try {
    return when.toLocaleTimeString(currentLang === "ar" ? "ar-EG" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  } catch (err) {
    return `${match[4]}:${match[5]}`;
  }
}

function chatFileUrl(id) {
  return `/api/order/${encodeURIComponent(orderId)}/chat/file/${encodeURIComponent(id)}${chatQuery()}`;
}

function chatSize(bytes) {
  const n = Number(bytes) || 0;
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  if (n >= 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${n} B`;
}

function chatFileNode(file, dict) {
  const src = file.localUrl || (file.id ? chatFileUrl(file.id) : "");
  if (file.kind === "image") {
    const link = document.createElement("a");
    link.className = "chat-thumb";
    link.href = src;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const img = document.createElement("img");
    img.src = src;
    img.alt = dict.chatPhotoAlt;
    img.loading = "lazy";
    link.appendChild(img);
    return link;
  }
  if (file.kind === "audio") {
    const audio = document.createElement("audio");
    audio.className = "chat-audio";
    audio.controls = true;
    audio.preload = "metadata";
    audio.src = src;
    return audio;
  }
  const link = document.createElement("a");
  link.className = "chat-file";
  link.href = src;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  const name = document.createElement("span");
  name.className = "chat-file-name";
  name.textContent = file.name || "";
  const size = document.createElement("span");
  size.className = "chat-file-size";
  size.textContent = chatSize(file.size);
  link.appendChild(name);
  link.appendChild(size);
  return link;
}

function renderChat() {
  const list = $("chatList");
  if (!list) return;
  const dict = I18N[currentLang];
  list.textContent = "";
  chatMessages.forEach(msg => {
    const mine = msg.from !== "codo";
    const wrap = document.createElement("div");
    wrap.className = "chat-msg " + (mine ? "mine" : "theirs") + (msg.pending ? " pending" : "");
    if (msg.file) wrap.appendChild(chatFileNode(msg.file, dict));
    if (msg.text) {
      const bubble = document.createElement("p");
      bubble.className = "chat-bubble";
      bubble.textContent = msg.text;
      wrap.appendChild(bubble);
    }
    const meta = document.createElement("span");
    meta.className = "chat-meta";
    const who = mine ? dict.chatFromYou : dict.chatFromCodo;
    const clock = chatClock(msg.at);
    meta.textContent = clock ? `${who} · ${clock}` : who;
    wrap.appendChild(meta);
    list.appendChild(wrap);
  });
  show("chatEmpty", chatMessages.length === 0);
  list.scrollTop = list.scrollHeight;
}

function setChatStatus(text, isError) {
  const el = $("chatStatus");
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("is-error", Boolean(isError));
}

function mergeChat(incoming) {
  // A message still in flight stays on screen until the server's copy replaces it.
  const pending = chatMessages.filter(msg => msg.pending);
  const merged = incoming.slice();
  pending.forEach(msg => {
    if (!merged.some(item => item.id === msg.id)) merged.push(msg);
  });
  chatMessages = merged;
  renderChat();
}

async function fetchChat() {
  if (!orderId || stopped) return;
  let res;
  try {
    res = await fetch(`/api/order/${encodeURIComponent(orderId)}/chat${chatQuery()}`, {
      credentials: "same-origin", cache: "no-store"
    });
  } catch (err) { return; }
  if (!res.ok) return;
  let data = null;
  try { data = await res.json(); } catch (err) { return; }
  if (!data || !data.ok || !Array.isArray(data.messages)) return;
  mergeChat(data.messages);
}

function startChatPolling() {
  clearInterval(chatTimer);
  chatTimer = setInterval(() => {
    if (!document.hidden) fetchChat();
  }, CHAT_POLL);
}

function stopChatPolling() {
  clearInterval(chatTimer);
  chatTimer = null;
}

function setChatOpen(open) {
  const panel = $("chatPanel");
  const trigger = $("chatTrigger");
  if (!panel || !trigger) return;
  panel.hidden = !open;
  trigger.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) {
    fetchChat();
    startChatPolling();
    const input = $("chatInput");
    if (input) setTimeout(() => input.focus(), 80);
  } else {
    stopChatPolling();
    closeChatAttachMenu();
  }
}

// --- sending text
async function postChatMessage(body) {
  const res = await fetch(`/api/order/${encodeURIComponent(orderId)}/chat${chatQuery()}`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  let data = null;
  try { data = await res.json(); } catch (err) {}
  if (!res.ok || !data || !data.ok || !data.message) {
    throw new Error((data && data.error) || "failed");
  }
  return data.message;
}

async function sendChat() {
  const input = $("chatInput");
  if (!input || chatSending) return;
  const text = input.value.trim();
  if (!text) return;
  const local = { id: `local-${Date.now()}`, from: "customer", text, at: "", pending: true };
  chatMessages.push(local);
  renderChat();
  setChatStatus("", false);
  chatSending = true;
  const sendBtn = $("chatSend");
  if (sendBtn) sendBtn.disabled = true;
  input.value = "";
  try {
    const message = await postChatMessage({ message: text });
    chatMessages = chatMessages.filter(msg => msg.id !== local.id);
    if (!chatMessages.some(msg => msg.id === message.id)) chatMessages.push(message);
    renderChat();
    setChatStatus(I18N[currentLang].chatSent, false);
  } catch (err) {
    chatMessages = chatMessages.filter(msg => msg.id !== local.id);
    renderChat();
    if (!input.value) input.value = text;
    setChatStatus(I18N[currentLang].chatError, true);
  } finally {
    chatSending = false;
    if (sendBtn) sendBtn.disabled = false;
  }
}

// --- sending files and voice notes
function chatProblem(file) {
  const dict = I18N[currentLang];
  const size = Number(file.size) || 0;
  if (size > CHAT_MAX_FILE) return dict.chatTooBig;
  const type = String(file.type || "");
  if (CHAT_PHOTO_RE.test(type) || CHAT_AUDIO_RE.test(type)) return "";
  if (CHAT_DOC_RE.test(String(file.name || ""))) return "";
  return dict.chatUnsupported;
}

async function uploadChatFile(file, name) {
  const query = chatQuery();
  const url = `/api/order/${encodeURIComponent(orderId)}/chat/file${query ? query + "&" : "?"}name=${encodeURIComponent(name)}`;
  const res = await fetch(url, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file
  });
  let data = null;
  try { data = await res.json(); } catch (err) {}
  if (!res.ok || !data || !data.ok || !data.file) {
    throw new Error((data && data.error) || "failed");
  }
  return data.file;
}

function chatUploadError(err) {
  const dict = I18N[currentLang];
  const code = err && err.message ? err.message : "";
  if (code === "too_big") return dict.chatTooBig;
  if (code === "unsupported") return dict.chatUnsupported;
  if (code === "order_full") return dict.chatFull;
  return dict.chatFileError;
}

async function sendFiles(fileList, caption) {
  const files = Array.from(fileList || []);
  if (!files.length || !orderId) return;
  const dict = I18N[currentLang];
  let captionLeft = String(caption || "").trim();
  for (const file of files) {
    const problem = chatProblem(file);
    if (problem) { setChatStatus(problem, true); continue; }
    const kind = CHAT_PHOTO_RE.test(file.type) ? "image" : (CHAT_AUDIO_RE.test(file.type) ? "audio" : "file");
    const local = {
      id: `local-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      from: "customer",
      text: "",
      at: "",
      pending: true,
      file: {
        id: "",
        kind,
        name: file.name || dict.chatVoiceNote,
        size: file.size,
        localUrl: kind === "image" ? URL.createObjectURL(file) : ""
      }
    };
    chatMessages.push(local);
    renderChat();
    setChatStatus(dict.chatUploading, false);
    try {
      const meta = await uploadChatFile(file, local.file.name);
      const message = await postChatMessage({ message: captionLeft, file_id: meta.id });
      captionLeft = "";
      chatMessages = chatMessages.filter(msg => msg.id !== local.id);
      if (!chatMessages.some(msg => msg.id === message.id)) chatMessages.push(message);
      renderChat();
      setChatStatus(dict.chatUploaded, false);
    } catch (err) {
      chatMessages = chatMessages.filter(msg => msg.id !== local.id);
      renderChat();
      setChatStatus(chatUploadError(err), true);
    } finally {
      if (local.file.localUrl) URL.revokeObjectURL(local.file.localUrl);
    }
  }
}

// --- the attach button and its three pickers
function closeChatAttachMenu() {
  const menu = $("chatAttachMenu");
  const btn = $("chatAttach");
  if (menu) menu.hidden = true;
  if (btn) btn.setAttribute("aria-expanded", "false");
}

function toggleChatAttachMenu() {
  const menu = $("chatAttachMenu");
  const btn = $("chatAttach");
  if (!menu || !btn) return;
  const open = menu.hidden;
  menu.hidden = !open;
  btn.setAttribute("aria-expanded", open ? "true" : "false");
}

function pickChatFile(kind) {
  closeChatAttachMenu();
  const input = kind === "camera" ? $("chatCameraInput") : (kind === "photo" ? $("chatPhotoInput") : $("chatFileInput"));
  if (input) input.click();
}

// --- voice note: the same round mic as the brief box on the order page
function chatRecMime() {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) return "";
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return "";
}

function chatRecLabel(seconds) {
  const total = Math.max(0, Math.round(seconds));
  const mm = Math.floor(total / 60);
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function setChatRecording(on) {
  const composer = $("chatComposer");
  const rec = $("chatRec");
  const mic = $("chatMic");
  const label = $("chatMicLabel");
  const dict = I18N[currentLang];
  if (composer) composer.classList.toggle("is-recording", on);
  if (rec) rec.hidden = !on;
  if (mic) {
    mic.classList.toggle("is-recording", on);
    mic.setAttribute("aria-pressed", on ? "true" : "false");
  }
  if (label) {
    label.setAttribute("data-i18n", on ? "chatMicStop" : "chatMicStart");
    label.textContent = on ? dict.chatMicStop : dict.chatMicStart;
  }
}

function chatRecTracksOff() {
  if (chatStream) {
    chatStream.getTracks().forEach(track => { try { track.stop(); } catch (err) {} });
    chatStream = null;
  }
  if (chatRecTimer) { clearInterval(chatRecTimer); chatRecTimer = null; }
}

function chatRecTick() {
  const el = $("chatRecTime");
  const seconds = (Date.now() - chatRecStartedAt) / 1000;
  if (el) el.textContent = chatRecLabel(seconds);
  if (seconds * 1000 >= CHAT_REC_MAX_MS && chatRecorder && chatRecorder.state === "recording") {
    chatRecorder.stop();
  }
}

async function startChatRecording() {
  const dict = I18N[currentLang];
  if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setChatStatus(dict.chatMicUnsupported, true);
    return;
  }
  try {
    chatStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    setChatStatus(dict.chatMicDenied, true);
    return;
  }
  const mime = chatRecMime();
  try {
    chatRecorder = mime
      ? new MediaRecorder(chatStream, { mimeType: mime, audioBitsPerSecond: 32000 })
      : new MediaRecorder(chatStream);
  } catch (err) {
    chatRecTracksOff();
    setChatStatus(dict.chatMicUnsupported, true);
    return;
  }
  chatChunks = [];
  chatRecorder.ondataavailable = event => { if (event.data && event.data.size) chatChunks.push(event.data); };
  chatRecorder.onstop = () => finishChatRecording();
  try {
    chatRecorder.start();
  } catch (err) {
    chatRecTracksOff();
    setChatStatus(dict.chatMicUnsupported, true);
    return;
  }
  chatRecStartedAt = Date.now();
  setChatRecording(true);
  setChatStatus("", false);
  chatRecTick();
  chatRecTimer = setInterval(chatRecTick, 500);
}

function stopChatRecording() {
  if (chatRecorder && chatRecorder.state === "recording") {
    try { chatRecorder.stop(); } catch (err) {}
  }
  chatRecTracksOff();
}

function finishChatRecording() {
  const dict = I18N[currentLang];
  const type = (chatRecorder && chatRecorder.mimeType) ? chatRecorder.mimeType.split(";")[0] : "audio/webm";
  const blob = new Blob(chatChunks, { type });
  chatChunks = [];
  setChatRecording(false);
  chatRecTracksOff();
  if (blob.size < 1200) {
    setChatStatus(dict.chatMicShort, true);
    return;
  }
  const ext = type.indexOf("mp4") !== -1 ? "m4a" : (type.indexOf("ogg") !== -1 ? "ogg" : "webm");
  const name = `voice-${Date.now()}.${ext}`;
  const file = new File([blob], name, { type });
  sendFiles([file], $("chatInput") ? $("chatInput").value : "");
  if ($("chatInput")) $("chatInput").value = "";
}

function toggleChatRecording() {
  if (chatRecorder && chatRecorder.state === "recording") {
    stopChatRecording();
  } else {
    startChatRecording();
  }
}

function wireChat() {
  const trigger = $("chatTrigger");
  if (trigger) trigger.addEventListener("click", () => setChatOpen($("chatPanel").hidden));

  const form = $("chatForm");
  if (form) form.addEventListener("submit", event => { event.preventDefault(); sendChat(); });

  const input = $("chatInput");
  if (input) input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendChat(); }
  });

  const attach = $("chatAttach");
  if (attach) attach.addEventListener("click", event => { event.stopPropagation(); toggleChatAttachMenu(); });

  const menu = $("chatAttachMenu");
  if (menu) menu.addEventListener("click", event => {
    const item = event.target.closest("[data-pick]");
    if (item) { event.stopPropagation(); pickChatFile(item.getAttribute("data-pick")); }
  });
  document.addEventListener("click", event => {
    const wrap = document.querySelector(".chat-attach-wrap");
    if (wrap && !wrap.contains(event.target)) closeChatAttachMenu();
  });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeChatAttachMenu(); });

  ["chatPhotoInput", "chatFileInput", "chatCameraInput"].forEach(id => {
    const picker = $(id);
    if (!picker) return;
    picker.addEventListener("change", () => {
      // Copy the list before clearing the input: picker.files is live and empties with it.
      const files = Array.from(picker.files || []);
      const caption = $("chatInput") ? $("chatInput").value : "";
      if ($("chatInput")) $("chatInput").value = "";
      picker.value = "";
      if (files.length) sendFiles(files, caption);
    });
  });

  const mic = $("chatMic");
  if (mic) mic.addEventListener("click", toggleChatRecording);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !stopped) fetchOrder();
    if (!document.hidden && chatTimer) fetchChat();
  });
}

// ===== email gate =====
// The dashboard opens only for a confirmed email. Until then this is the page: one code
// box, a resend that waits a minute, and nothing of the order behind it.
let vgTimer = null;

function vgStatus(text, isError) {
  const el = $("vgStatus");
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("is-error", Boolean(isError));
}


// A phone keyboard in Arabic sends ٠١٢٣٤٥٦٧٨٩ for the same digits. The code is the same code.
var AR_DIGIT_MAP = { "\u0660": "0", "\u0661": "1", "\u0662": "2", "\u0663": "3", "\u0664": "4",
  "\u0665": "5", "\u0666": "6", "\u0667": "7", "\u0668": "8", "\u0669": "9",
  "\u06F0": "0", "\u06F1": "1", "\u06F2": "2", "\u06F3": "3", "\u06F4": "4",
  "\u06F5": "5", "\u06F6": "6", "\u06F7": "7", "\u06F8": "8", "\u06F9": "9" };
function normalizeDigits(value) {
  return String(value == null ? "" : value)
    .replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (d) { return AR_DIGIT_MAP[d] || ""; })
    .replace(/\D/g, "");
}

function showVerifyGate(order) {
  const dict = I18N[currentLang];
  const gate = $("verifyGate");
  const main = $("main");
  if (!gate) return;
  if (main) main.hidden = true;
  gate.hidden = false;
  const intro = $("vgIntro");
  if (intro) {
    intro.setAttribute("data-i18n", "vgIntro");
    intro.textContent = dict.vgIntro.replace("{{email}}", order && order.email ? order.email : "—");
  }
  const code = $("vgCode");
  if (code) setTimeout(() => code.focus(), 120);
  if (!gate.dataset.wired) {
    gate.dataset.wired = "1";
    const input = $("vgCode");
    if (input) input.addEventListener("input", () => {
      input.value = normalizeDigits(input.value).slice(0, 6);
    });
    const confirm = $("vgConfirm");
    if (confirm) confirm.addEventListener("click", confirmEmailCode);
    const resend = $("vgResend");
    if (resend) resend.addEventListener("click", resendEmailCode);
    if (input) input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") { event.preventDefault(); confirmEmailCode(); }
    });
  }
  // The dashboard re-reads the order every few seconds and redraws this gate; the
  // countdown is started once, or it would reset forever and the button would never open.
  if (!gate.dataset.clock) {
    gate.dataset.clock = "1";
    startVgClock((order && typeof order.verify_retry_after === "number") ? order.verify_retry_after : 60);
  }
}

function startVgClock(seconds) {
  const btn = $("vgResend");
  const dict = I18N[currentLang];
  if (vgTimer) { clearInterval(vgTimer); vgTimer = null; }
  let left = Math.max(0, Math.round(seconds || 0));
  const tick = () => {
    if (!btn) return;
    if (left <= 0) {
      clearInterval(vgTimer);
      vgTimer = null;
      btn.disabled = false;
      btn.textContent = dict.verifyResend;
      return;
    }
    btn.disabled = true;
    btn.textContent = dict.verifyResendIn.replace("{{s}}", String(left));
    left -= 1;
  };
  tick();
  if (left >= 0) vgTimer = setInterval(tick, 1000);
}

async function verifyCall(path, body) {
  const payload = Object.assign({}, body || {});
  if (accessToken) payload.t = accessToken;
  const res = await fetch(`/api/order/${encodeURIComponent(orderId)}/${path}`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  let data = null;
  try { data = await res.json(); } catch (err) {}
  return { ok: res.ok, status: res.status, data: data || {} };
}

async function confirmEmailCode() {
  const dict = I18N[currentLang];
  const input = $("vgCode");
  const btn = $("vgConfirm");
  const code = input ? normalizeDigits(input.value) : "";
  if (code.length !== 6) {
    vgStatus(dict.verifyBadCode, true);
    if (input) input.focus();
    return;
  }
  if (btn) btn.disabled = true;
  vgStatus(dict.verifyChecking, false);
  const out = await verifyCall("verify", { code });
  if (btn) btn.disabled = false;
  if (out.ok && out.data.verified) {
    vgStatus(dict.verifyOk, false);
    stopped = false;
    lastSignature = "";
    const gate = $("verifyGate");
    if (gate) gate.hidden = true;
    const main = $("main");
    if (main) main.hidden = false;
    fetchOrder();
    return;
  }
  const reason = out.data.error || "";
  vgStatus(
    reason === "wrong" ? dict.verifyWrong :
    reason === "expired" ? dict.verifyExpired :
    reason === "too_many" ? dict.verifyTooMany :
    reason === "no_code" ? dict.verifyNoCode :
    reason === "bad_code" ? dict.verifyBadCode :
    dict.verifyWrong, true);
}

async function resendEmailCode() {
  const dict = I18N[currentLang];
  const btn = $("vgResend");
  if (btn) btn.disabled = true;
  const out = await verifyCall("verify/send", {});
  if (out.ok && out.data.sent) {
    vgStatus(dict.verifyResent, false);
    startVgClock(out.data.retry_after || 60);
    return;
  }
  if (out.status === 429) {
    const wait = (out.data && out.data.retry_after) || 60;
    const why = (out.data && out.data.error) || "";
    if (why === "wait") {
      vgStatus(dict.verifyWait.replace("{{s}}", String(wait)), false);
      startVgClock(wait);
    } else {
      vgStatus(dict.verifyLimit, true);
    }
    return;
  }
  if (btn) btn.disabled = false;
  vgStatus(dict.verifyMailFailed, true);
}

// ===== init =====
document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  orderId = getOrderIdFromUrl();
  accessToken = params.get("t") || "";

  initTheme();
  initFactsToggle();
  setLanguage("ar");

  const retry = $("retryBtn");
  if (retry) {
    retry.addEventListener("click", () => {
      failureCount = 0;
      pollDelay = POLL_PENDING;
      stopped = false;
      hideError();
      fetchOrder();
    });
  }

  const voiceRetry = $("voiceRetry");
  if (voiceRetry) voiceRetry.addEventListener("click", retryVoice);

  const voicePlay = $("voicePlay");
  if (voicePlay) voicePlay.addEventListener("click", speakScript);

  wireChat();

  if (!orderId) { showInvalidLink(); return; }

  fetchOrder();

  const btnEn = $("btnEn");
  const btnAr = $("btnAr");
  if (btnEn) btnEn.addEventListener("click", () => setLanguage("en"));
  if (btnAr) btnAr.addEventListener("click", () => setLanguage("ar"));
});
