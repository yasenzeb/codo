// Where the order API lives. Empty = same origin (Vercel). On a static-only host
// (GitHub Pages) the form falls back to WhatsApp instead of failing silently.
const CODO_API_BASE = "";
const CODO_WHATSAPP = "201061927815";
const CODO_WHATSAPP_DISPLAY = "01061927815";

// ===== translations =====
const I18N = {
  en: {
    eyebrow: "Digital Product Agency",
    headline: "We help businesses grow through premium digital experiences.",
    sub: "Not just websites. Products that increase trust, conversions, and revenue.",
    cta: "Analyze my business",
    footnote: "No commitment required",
    question: "Question", of: "of", complete: "complete",
    back: "Back", continue: "Continue", analyze: "Send",
    analyzing: "Sending", business: "Business",
    buildingStrategy: "One moment",
    analysisComplete: "We got your request", your: "Your",
    resultSub: "Based on your answers, here is our recommended strategy.",
    businessScore: "Business Score", growthPotential: "Growth Potential",
    timeline: "Timeline", investment: "Investment", roi: "ROI Estimate",
    recommendedSolution: "Recommended Solution", keyFeatures: "Key Features:",
    seeCases: "See how we helped similar businesses",
    // Form translations
    formTitle: "Finish your business details",
    formDesc: "We will look at the details and tell you what fits your project. Nothing has been sent yet.",
    lblBizName: "Business Name",
    lblBizType: "Business Type",
    lblBizPhone: "Phone Number",
    errPhone: "Please enter a valid Egyptian phone number (e.g. 01012345678)",
    lblBizEmail: "Email",
    hintEmail: "Not required. If you write it, we send a small confirmation code and it becomes a second key to your orders.",
    errEmail: "That email does not look right. Write it like name@domain.com, or leave it empty.",
    errEmailForAudio: "You recorded your brief, so we need an email to keep the recording. Add it, or type the brief instead.",
    verifyTitle: "One last step: confirm your email",
    verifyIntro: "We sent a 6-digit code to {{email}}. Type it here so we know the email is yours.",
    verifyPlaceholder: "6 digits",
    verifyConfirm: "Confirm",
    verifyChecking: "Checking...",
    verifyOk: "Confirmed. Your email is verified and your orders are linked to this device.",
    verifyWrong: "That code is not right. Check it and try again.",
    verifyExpired: "The code has expired. Ask for a new one.",
    verifyTooMany: "Too many wrong tries. Ask for a new code.",
    verifyNoCode: "There is no code waiting. Ask for a new one.",
    verifyResend: "Send me another code",
    verifyResendIn: "Another code in {{s}}s",
    verifyResent: "A new code is on its way.",
    verifyUploadingBrief: "Uploading your recording...",
    verifyBriefSaved: "Your recording is in.",
    verifyMailFailed: "The code did not go out. Try the button again.",
    verifyWait: "Wait {{s}}s before asking for another code.",
    verifyLimit: "Too many codes asked for on this email. Try again in an hour.",
    verifyBadCode: "Type the 6 digits from the email.",
    lblSocials: "Your social accounts",
    submitForm: "Send my request",
    trackOrder: "Track My Current Order",
    // Additional fields
    lblProjectDesc: "Tell me about your project, start to finish",
    projectDescHint: "Write everything on your mind: the problem you have, exactly what you need, how you picture it, and any detail about the project. This is what your analysis is built from, and what the personal voice note with your name is built from after you send.",
    projectDescFoot: "Write freely. The more you write, the sharper the analysis and the voice note.",
    lblCustomerName: "Your name",
    customerNameHint: "So we know who you are — we use your name in the voice note you get.",
    lblBudgetRange: "Budget",
    lblPreferredColors: "Preferred colours",
    lblTargetAudience: "Target audience",
    lblCompetitors: "Competitors",
    lblHasWebsite: "I already have a website",
    optSelectBudget: "Select budget...",
    lblWebsiteUrl: "Site link",
    skip: "Skip",
    optional: "Optional",
    groupYou: "About you",
    hintBizName: "The name your customers know you by.",
    hintPhone: "We will reach you on WhatsApp on this number.",
    changeBizType: "Change it",
    briefLead: "Write what is on your mind, or record it in your voice. This is what your analysis is built from, and the voice note you get back.",
    briefTabType: "Type it",
    briefTabVoice: "Record your voice",
    briefPrompt1: "What problem do you want solved?",
    briefPrompt2: "What exactly do you need on the site?",
    briefPrompt3: "How do you picture the result?",
    recStart: "Record your brief",
    recStartSub: "Tap, talk freely, and we listen to it ourselves.",
    recStop: "Stop",
    recReset: "Delete and record again",
    recHint: "Tap the mic and talk freely, we listen to the recording ourselves. It is sent with your order and is never published. Two minutes max.",
    recDenied: "The browser did not give microphone access. Allow it from the address bar, or type your brief instead.",
    recUnsupported: "This browser cannot record audio. Type your brief instead.",
    recTooLong: "We stopped at two minutes. That is plenty.",
    errBrief: "Write or record your project brief first; everything is built from it.",
    errName: "Add your name and the business name so we know who we are replying to.",
    errBizName: "Write your business name so we know who we are replying to.",
    errCustName: "Write your name so we know what to call you.",
    submitNote: "Nothing to pay now. We reach you on WhatsApp on the number you wrote, and we review your order before that.",
    waContact: "Message us on WhatsApp",
    planChosen: "{{plan}}",
    optionalTitle: "Optional details",
    optionalSub: "Budget, colours, socials, competitors… they help us, but none of them is required.",
    uploadingBrief: "Uploading your recording...",
    briefUploadFailed: "Your order is saved, but the recording did not upload. Message us on WhatsApp and we will take it there.",
    prefillNote: "This text came from a link you opened. Check it and edit it before you send."
  },
  ar: {
    eyebrow: "وكالة منتجات رقمية",
    headline: "بنساعد الشركات تكبر من خلال تجارب رقمية محترمة.",
    sub: "مش مواقع وخلاص. منتجات بتزوّد الثقة والبيع.",
    cta: "حلّل نشاطي",
    footnote: "من غير أي التزام",
    question: "سؤال", of: "من", complete: "خلصت",
    back: "رجوع", continue: "متابعة", analyze: "ابعت",
    analyzing: "بنجهّز طلبك", business: "",
    buildingStrategy: "لحظة واحدة",
    analysisComplete: "وصلنا طلبك", your: "نشاطك",
    resultSub: "على حسب إجاباتك، ده اللي بنقترحه عليك.",
    businessScore: "تقييم النشاط", growthPotential: "فرصة النمو",
    timeline: "المدة", investment: "التكلفة", roi: "العائد المتوقع",
    recommendedSolution: "الحل المقترح", keyFeatures: "الميزات:",
    seeCases: "شوف ساعدنا مين قبل كده",
    // Form translations
    formTitle: "كمّل بيانات نشاطك",
    formDesc: "هنراجع التفاصيل ونقولك إيه المناسب لمشروعك. لسه الطلب ما اتبعتش.",
    lblBizName: "اسم النشاط",
    lblBizType: "نوع النشاط",
    lblBizPhone: "رقم الموبايل",
    errPhone: "اكتب رقم موبايل مصري صح، زي 01012345678",
    lblBizEmail: "الإيميل",
    hintEmail: "مش شرط. لو كتبته، هنبعتلك عليه كود تأكيد صغير ويبقى مفتاح تاني لطلباتك.",
    errEmail: "الإيميل شكله مش مظبوط. اكتبه زي name@domain.com، أو سيبه فاضي.",
    errEmailForAudio: "سجلت بريفك بصوتك، فمحتاجين إيميل عشان نحفظ التسجيل. اكتب إيميلك، أو اكتب البريف بدالها.",
    verifyTitle: "فاضل خطوة: أكّد إيميلك",
    verifyIntro: "بعتنالك كود 6 أرقام على {{email}}. اكتبه هنا عشان نتأكد إن الإيميل بتاعك.",
    verifyPlaceholder: "6 أرقام",
    verifyConfirm: "تأكيد",
    verifyChecking: "بيتأكد...",
    verifyOk: "اتأكد. الإيميل بقى موثّق وطلباتك مربوطة بالجهاز ده.",
    verifyWrong: "الكود مش مظبوط. راجعه وجرّب تاني.",
    verifyExpired: "الكود انتهت صلاحيته. اطلب واحد جديد.",
    verifyTooMany: "محاولات غلط كتير. اطلب كود جديد.",
    verifyNoCode: "مفيش كود مستني. اطلب واحد جديد.",
    verifyResend: "ابعتلي كود تاني",
    verifyResendIn: "كود تاني بعد {{s}} ثانية",
    verifyResent: "الكود الجديد في السكة.",
    verifyUploadingBrief: "بنرفع تسجيلك...",
    verifyBriefSaved: "تسجيلك وصل.",
    verifyMailFailed: "الكود ما اتبعتش. جرّب الزرار تاني.",
    verifyWait: "استنى {{s}} ثانية قبل ما تطلب كود تاني.",
    verifyLimit: "طلبت أكواد كتير على الإيميل ده. جرّب تاني بعد ساعة.",
    verifyBadCode: "اكتب الـ6 أرقام اللي في الإيميل.",
    lblSocials: "حساباتك على السوشيال",
    submitForm: "ابعت الطلب",
    trackOrder: "تابع طلبي الحالي",
    // Additional fields
    lblProjectDesc: "احكيلي عن مشروعك من الأول للآخر",
    projectDescHint: "اكتب كل حاجة في دماغك: المشكلة اللي عندك، إيه اللي محتاجه بالظبط، فكرتك عن الشكل، وأي تفاصيل عن المشروع. الكلام ده هو اللي بنبني عليه تحليل طلبك، وهو اللي بيتبني عليه فويس نوت مخصوص باسمك هيوصلك بعد ما تبعت.",
    projectDescFoot: "اكتب براحتك، كل ما كتبت أكتر كل ما التحليل والفويس يبقى أدق",
    lblCustomerName: "اسمك",
    customerNameHint: "عرفنا عليك — بننادي باسمك في الرسالة الصوتية اللي هتوصلك.",
    lblBudgetRange: "الميزانية",
    lblPreferredColors: "ألوان تحبها",
    lblTargetAudience: "بتكلّم مين؟",
    lblCompetitors: "منافسينك",
    lblHasWebsite: "عندي موقع بالفعل",
    optSelectBudget: "اختار الميزانية...",
    lblWebsiteUrl: "لينك الموقع",
    skip: "تخطي السؤال",
    optional: "اختياري",
    groupYou: "مين إنت",
    hintBizName: "الاسم اللي عملاؤك يعرفوك بيه.",
    hintPhone: "هنتواصل معاك على واتساب على الرقم ده.",
    changeBizType: "غيّره",
    briefLead: "اكتب اللي في دماغك أو سجّله بصوتك. الكلام ده هو اللي بنبني عليه تحليل طلبك، والرسالة الصوتية اللي هتوصلك.",
    briefTabType: "أكتب",
    briefTabVoice: "سجّل صوتك",
    briefPrompt1: "إيه المشكلة اللي عايز تحلها؟",
    briefPrompt2: "إيه اللي محتاجه في الموقع بالظبط؟",
    briefPrompt3: "إيه شكل الشغل اللي في دماغك؟",
    recStart: "سجّل بريفك بصوتك",
    recStartSub: "اضغط، اتكلم براحتك، وبعدها إحنا بنسمع التسجيل بنفسنا.",
    recStop: "إيقاف",
    recReset: "امسح وسجّل تاني",
    recHint: "اضغط المايك واتكلم براحتك، إحنا بنسمع التسجيل بنفسنا. التسجيل بيتبعت مع الطلب ومش بيتنشر في أي مكان، وأطول مدة دقيقتين.",
    recDenied: "المتصفح مش سامح بالميكروفون. اسمح له من شريط العنوان، أو اكتب بريفك بدالها.",
    recUnsupported: "المتصفح ده مش بيسجّل صوت. اكتب بريفك بدالها.",
    recTooLong: "وقفناه عند دقيقتين، وده كفاية.",
    errBrief: "اكتب أو سجّل بريف مشروعك الأول، ده اللي بنبني عليه كل حاجة.",
    errName: "اكتب اسمك واسم نشاطك عشان نعرف نرد عليك.",
    errBizName: "اكتب اسم النشاط عشان نعرف نرد عليك.",
    errCustName: "اكتب اسمك عشان نناديك بيه.",
    submitNote: "مفيش أي دفع دلوقتي. هنتواصل معاك على واتساب على الرقم اللي كتبته، وبنراجع طلبك قبلها.",
    waContact: "كلّمنا واتساب",
    planChosen: "{{plan}}",
    optionalTitle: "تفاصيل اختيارية",
    optionalSub: "ميزانية، ألوان، سوشيال، منافسين… بتساعدنا بس مش شرط.",
    uploadingBrief: "بنرفع تسجيلك الصوتي...",
    briefUploadFailed: "طلبك محفوظ، بس التسجيل ما اترفعش. كلّمنا على واتساب وناخده منك هناك.",
    prefillNote: "البيانات دي جاية من لينك فتحته، راجعها وعدّلها قبل ما تبعتها."
  }
};

// ===== questions =====
const QUESTIONS = {
  en: [
    { title: "What type of business are you?", desc: "This helps us show you the most relevant case studies.",
      options: ["Restaurant","Fashion","Clinic","Corporate","Startup","Other"] },
    { title: "What budget are you working with?", desc: "Pick the range that fits. It only helps us suggest the right package.",
      options: ["Less than 800 EGP","800 to 1,500 EGP","1,500 to 3,000 EGP","More than 3,000 EGP"] },
    { title: "Where do your customers come from?", desc: "Select all that apply.",
      options: ["Instagram","Facebook","TikTok","WhatsApp","Google","Offline"], multi: true },
    { title: "What is your biggest challenge?", desc: "Be honest — we will tailor the solution to your needs.",
      options: ["Sales & Revenue","Brand Image","Customer Trust","Manual Processes","Outdated Website","Other"] },
    { title: "When do you want to launch?", desc: "This affects our recommended approach.",
      options: ["ASAP","Within 2 weeks","Within a month","Flexible timeline"] },
    { title: "Where are you in the process?", desc: "This helps us prepare for our conversation.",
      options: ["Just researching","Ready to start soon","Need a proposal today"] },
  ],
  ar: [
    { title: "نشاطك إيه؟", desc: "عشان نوريك شغل شبه شغلك.",
      options: ["مطعم","ملابس وأزياء","عيادة","شركة","مشروع جديد","حاجة تانية"] },
    { title: "ميزانيتك في حدود كام؟", desc: "اختار النطاق اللي يناسبك، ده بس بيساعدنا نقترح الباقة الصح.",
      options: ["أقل من 800 جنيه","من 800 لـ 1500","من 1500 لـ 3000","أكتر من 3000"] },
    { title: "عملاءك بيجوك منين؟", desc: "اختار كل اللي ينفع، ممكن أكتر من واحد.",
      options: ["انستجرام","فيسبوك","تيك توك","واتساب","جوجل","من غير نت"], multi: true },
    { title: "أكبر مشكلة عندك إيه؟", desc: "قولها زي ما هي، هنظّبط الحل على مقاسك.",
      options: ["البيع والإيراد","شكل البراند","ثقة العملاء","شغل يدوي كتير","موقع قديم","حاجة تانية"] },
    { title: "عايز تنزّل الشغل إمتى؟", desc: "ده بيحدد الخطة اللي هنمشي عليها.",
      options: ["بأسرع وقت","في خلال أسبوعين","في خلال شهر","مش مستعجل"] },
    { title: "إنت واقف فين دلوقتي؟", desc: "عشان نعرف نبدأ معاك منين.",
      options: ["لسه بدور","جاهز أبدأ قريب","محتاج عرض سعر النهاردة"] },
  ]
};

// The package a card on the site carries in: ?plan=800 opens the same flow with the
// budget question already answered, and ?plan=800&quick=1 opens the one-screen buy.
const PLANS = {
  "800":  { band: 1, name: "Drake",  price: "800",  label: "باقة Drake — 800 جنيه" },
  "1500": { band: 2, name: "Wyvern", price: "1500", label: "باقة Wyvern — 1500 جنيه" },
  "3000": { band: 3, name: "Wyrm",   price: "3000", label: "باقة Wyrm — 3000 جنيه" },
  "4000": { band: 3, name: "Dragon", price: "4000", label: "باقة Dragon — 4000 جنيه" },
};

const LOAD_STEPS = {
  en: ["Preparing your details...","Sending your request...","Almost there..."],
  ar: ["بنجهّز بياناتك...","بنبعت الطلب...","ثانية واحدة..."]
};

// ===== state =====
const state = {
  lang: "en",
  step: 0,
  answers: {},
  other: {},
  total: QUESTIONS.ar.length,
  plan: null,
  template: null,
  quick: false,
};

// The flow is five questions plus the details form: the percentage counts both, so it
// never reads 100% while required fields are still ahead.
const TOTAL_STEPS = state.total + 1;

// ===== draft: answers survive leaving the page and coming back =====
const DRAFT_KEY = "codo_order_draft";
const DRAFT_FIELDS = ["bizName","custName","bizPhone","bizEmail","projectDescription","preferredColors","targetAudience","competitors","existingWebsiteUrl","bizInstagram","bizTiktok","bizFacebook"];

function saveDraft(){
  try{
    const fields = {};
    DRAFT_FIELDS.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.value) fields[id] = el.value.slice(0, 6000);
    });
    const web = document.getElementById("hasExistingWebsite");
    localStorage.setItem(DRAFT_KEY, JSON.stringify({
      answers: state.answers,
      other: state.other,
      step: state.step,
      fields: fields,
      website: !!(web && web.checked),
      at: Date.now()
    }));
  }catch(err){}
}

function loadDraft(){
  try{
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw);
    if (!draft || typeof draft !== "object") return null;
    if (draft.at && Date.now() - draft.at > 7 * 24 * 3600 * 1000) return null;
    return draft;
  }catch(err){ return null; }
}

function clearDraft(){
  try{ localStorage.removeItem(DRAFT_KEY); }catch(err){}
}

// ===== lang =====
function setLang(lang){
  state.lang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const k = el.getAttribute("data-i18n");
    if (I18N[lang][k] !== undefined) el.textContent = I18N[lang][k];
  });
  
  // Custom placeholders/labels since they can't be set by textContent easily
  const nameInp = document.getElementById("bizName");
  const phoneInp = document.getElementById("bizPhone");
  const emailInp = document.getElementById("bizEmail");
  const instaInp = document.getElementById("bizInstagram");
  const tiktokInp = document.getElementById("bizTiktok");
  const fbInp = document.getElementById("bizFacebook");
  const custNameInp = document.getElementById("custName");
  
  if (lang === "ar") {
    if (nameInp) nameInp.placeholder = "مثال: مطعم الكردي";
    if (phoneInp) phoneInp.placeholder = "01012345678";
    if (emailInp) emailInp.placeholder = "name@domain.com";
    if (instaInp) instaInp.placeholder = "اسم المستخدم أو الرابط";
    if (tiktokInp) tiktokInp.placeholder = "اسم المستخدم أو الرابط";
    if (fbInp) fbInp.placeholder = "اسم المستخدم أو رابط الصفحة";
    const arPh = {custName:"مثال: أحمد", projectDescription:"مثال: عندي مطعم صغير في الكردي، المشكلة إن الناس بتسألني على المنيو في الواتساب طول اليوم ومش عارف أرد على الكل، وعايز موقع يعرض المنيو والأسعار ويستقبل الطلبات", preferredColors:"مثال: أزرق وأبيض", targetAudience:"مثال: شباب، أصحاب أعمال", competitors:"مثال: منافس أ، منافس ب", existingWebsiteUrl:"https://mybrand.com"};
    Object.keys(arPh).forEach(id=>{ const el=document.getElementById(id); if(el) el.placeholder = arPh[id]; });
  } else {
    if (nameInp) nameInp.placeholder = "e.g. My Awesome Brand";
    if (custNameInp) custNameInp.placeholder = "e.g. Ahmed";
    if (phoneInp) phoneInp.placeholder = "e.g. 01012345678";
    if (emailInp) emailInp.placeholder = "e.g. name@domain.com";
    if (instaInp) instaInp.placeholder = "Instagram Username / URL";
    if (tiktokInp) tiktokInp.placeholder = "TikTok Username / URL";
    if (fbInp) fbInp.placeholder = "Facebook Profile / URL";
  }

  const prefillNoteEl = document.getElementById("prefillNote");
  if (prefillNoteEl) prefillNoteEl.textContent = I18N[lang].prefillNote;

  // if quiz visible, redraw
  if (document.getElementById("view-quiz").classList.contains("active")) renderQuestion();
}
// ===== prefill from a shared link =====
// The homepage contact form hands over ./order.html?name=&email=&message=. Everything
// here arrives from a URL anyone can build, so each value is capped, kept as plain
// text, and the form says out loud that it came from a link rather than from him.
const PREFILL_LIMITS = { name: 100, email: 254, message: 500 };
(function prefillFromContact(){
  try{
    const p = new URLSearchParams(location.search);
    const text = (key, max) => (p.get(key) || "").replace(/\s+/g, " ").trim().slice(0, max);
    const name = text("name", PREFILL_LIMITS.name);
    const email = text("email", PREFILL_LIMITS.email);
    const message = (p.get("message") || "").trim().slice(0, PREFILL_LIMITS.message);

    const nameEl = document.getElementById("bizName");
    const emailEl = document.getElementById("bizEmail");
    const descEl = document.getElementById("projectDescription");
    let filled = false;

    if (name && nameEl && !nameEl.value) { nameEl.value = name; filled = true; }
    if (email && emailEl && !emailEl.value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { emailEl.value = email; filled = true; }
    if (message && descEl && !descEl.value) { descEl.value = message; filled = true; }

    if (!filled || !descEl) return;
    const note = document.createElement("p");
    note.id = "prefillNote";
    note.style.cssText = "margin:6px 0 0; font-size:13px; line-height:1.6; opacity:.75;";
    note.textContent = I18N.ar.prefillNote;
    descEl.parentNode.appendChild(note);
  }catch(err){}
})();

// ===== views =====
function show(id){
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  // A new view starts at its own top: the fixed header must not sit over the heading.
  window.scrollTo(0, 0);
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// ===== quiz =====
const optionsEl = document.getElementById("options");
const qTitle = document.getElementById("qTitle");
const qDesc = document.getElementById("qDesc");
const qNow = document.getElementById("qNow");
const qPct = document.getElementById("qPct");
const progressBar = document.getElementById("progressBar");
const continueBtn = document.getElementById("continueBtn");
const backBtn = document.getElementById("backBtn");

function renderQuestion(){
  // A package link answers the budget question for the customer: never ask it again.
  if (state.plan && state.step === 1) state.step = 2;
  const q = QUESTIONS[state.lang][state.step];
  qTitle.textContent = q.title;
  qDesc.textContent = q.desc;
  qNow.textContent = state.step + 1;
  const qTotalEl = document.getElementById("qTotal");
  if (qTotalEl) qTotalEl.textContent = String(state.total);
  const pct = Math.min(100, Math.round(((state.step + 1) / TOTAL_STEPS) * 100));
  qPct.textContent = pct;
  progressBar.style.width = pct + "%";
  const progressWrap = document.getElementById("progressWrap");
  if (progressWrap) progressWrap.setAttribute("aria-valuenow", String(pct));
  optionsEl.innerHTML = "";

  // BUG FIX: check for undefined and null explicitly, because 0 is falsy
  const selected = (state.answers[state.step] !== undefined && state.answers[state.step] !== null) 
    ? state.answers[state.step] 
    : (q.multi ? [] : null);

  q.options.forEach((opt,i)=>{
    const btn = document.createElement("button");
    btn.className = "option";
    btn.textContent = opt;
    btn.type = "button";
    
    const isSel = q.multi ? selected.includes(i) : selected === i;
    if (isSel) btn.classList.add("selected");
    
    btn.addEventListener("click",()=>{
      if (q.multi){
        // Ensure we get a fresh array or mutate properly
        const arr = Array.isArray(state.answers[state.step]) ? [...state.answers[state.step]] : [];
        const idx = arr.indexOf(i);
        if (idx > -1) arr.splice(idx,1); else arr.push(i);
        state.answers[state.step] = arr;
      } else {
        state.answers[state.step] = i;
      }
      renderQuestion();
      saveDraft();
    });
    optionsEl.appendChild(btn);
  });

  // "حاجة تانية" means nothing on its own: ask what the other thing is.
  const otherIndex = q.options.findIndex(opt => /^(حاجة تانية|Other)$/i.test(String(opt).trim()));
  const needsOther = !q.multi && otherIndex > -1 && selected === otherIndex;
  if (needsOther) {
    const wrap = document.createElement("div");
    wrap.style.cssText = "margin-top:12px;grid-column:1 / -1";
    const label = document.createElement("label");
    label.setAttribute("for", "otherAnswer");
    label.textContent = state.lang === "ar" ? "اكتبها إيه؟" : "What is it?";
    label.style.cssText = "display:block;font-size:13px;font-weight:500;margin-bottom:6px;color:#62584f";
    const input = document.createElement("input");
    input.type = "text";
    input.id = "otherAnswer";
    input.maxLength = 120;
    input.value = state.other[state.step] || "";
    input.placeholder = state.lang === "ar" ? "مثال: مغسلة سيارات" : "e.g. car wash";
    input.style.cssText = "width:100%;height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--border);background:var(--card);color:var(--fg);font-family:inherit;font-size:16px;text-align:right";
    input.addEventListener("input", () => {
      state.other[state.step] = input.value;
      saveDraft();
      const stillOk = input.value.trim().length > 0;
      continueBtn.disabled = !stillOk;
      continueBtn.setAttribute("aria-disabled", stillOk ? "false" : "true");
      if (hint) {
        hint.hidden = stillOk;
        hint.textContent = stillOk ? "" : (state.lang === "ar" ? "اكتب إيه الحاجة التانية عشان تكمّل." : "Write what the other thing is to continue.");
      }
    });
    wrap.appendChild(label);
    wrap.appendChild(input);
    optionsEl.appendChild(wrap);
  }

  const picked = q.multi
    ? (selected && selected.length > 0)
    : (selected !== null && selected !== undefined);
  const otherOk = needsOther ? String(state.other[state.step] || "").trim().length > 0 : true;

  // Only question 1 (the business type) is required: it decides which solution and which
  // case studies the order is routed to. Questions 2-5 are optional, and can be skipped.
  const firstStep = state.step === 0;
  const has = otherOk && (!firstStep || picked);

  continueBtn.disabled = !has;
  continueBtn.setAttribute("aria-disabled", has ? "false" : "true");
  continueBtn.textContent = I18N[state.lang].continue;

  // Step 1 has nothing to go back to, so رجوع is not offered there at all.
  backBtn.hidden = firstStep;
  backBtn.disabled = firstStep;

  const skipBtn = document.getElementById("skipBtn");
  if (skipBtn) {
    skipBtn.hidden = firstStep;
    skipBtn.textContent = I18N[state.lang].skip;
  }

  renderWorkGallery();

  // Say why متابعة cannot be pressed yet instead of leaving a dead grey pill.
  const hint = document.getElementById("continueHint");
  if (hint) {
    hint.hidden = has;
    if (has) {
      hint.textContent = "";
    } else if (needsOther) {
      hint.textContent = state.lang === "ar" ? "اكتب إيه الحاجة التانية عشان تكمّل." : "Write what the other thing is to continue.";
    } else if (state.lang === "ar") {
      hint.textContent = firstStep
        ? "اختار نوع نشاطك الأول عشان تكمّل."
        : (q.multi ? "اختار إجابة واحدة على الأقل عشان تكمّل." : "اختار إجابة عشان تكمّل.");
    } else {
      hint.textContent = firstStep
        ? "Pick your business type first to continue."
        : (q.multi ? "Pick at least one answer to continue." : "Pick an answer to continue.");
    }
  }
}

// Real work, right under the business-type question: the first step promises "we will show
// you work like yours", so it shows it. These four are live client sites, not demos.
const REAL_WORK = [
  { name: "VEXIS", note: "متجر ملابس رياضية", img: "./projects/vexis/desktop-home.webp", href: "https://vexis1.store" },
  { name: "كادري ستور", note: "متجر إلكتروني", img: "./projects/kadry/desktop-home.webp", href: "https://kadry1.com" },
  { name: "SciNexa", note: "منصة علوم ثلاثية الأبعاد", img: "./projects/scinexa/desktop-home.webp", href: "https://scinexa.vercel.app" },
];

function renderWorkGallery(){
  const box = document.getElementById("workGallery");
  const grid = document.getElementById("workGalleryGrid");
  if (!box || !grid) return;
  if (state.step !== 0) { box.hidden = true; return; }
  if (!grid.childElementCount) {
    REAL_WORK.forEach((w) => {
      const a = document.createElement("a");
      a.className = "work-shot";
      a.href = w.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const img = document.createElement("img");
      img.src = w.img;
      img.alt = "موقع " + w.name + " — " + w.note;
      img.loading = "lazy";
      img.width = 320;
      img.height = 200;
      const span = document.createElement("span");
      span.textContent = w.name;
      a.appendChild(img);
      a.appendChild(span);
      grid.appendChild(a);
    });
  }
  box.hidden = false;
}

const startBtn = document.getElementById("startQuiz");
if (startBtn) startBtn.addEventListener("click",()=>{
  state.step = 0; 
  state.answers = {};
  show("view-quiz"); 
  renderQuestion();
});

backBtn.addEventListener("click",()=>{ 
  if(state.step > 0){
    state.step = (state.plan && state.step - 1 === 1) ? 0 : state.step - 1;
    renderQuestion();
    window.scrollTo(0, 0);
    saveDraft();
  }
});

// An optional question is skipped, not answered: nothing is recorded for it.
const skipBtnEl = document.getElementById("skipBtn");
if (skipBtnEl) skipBtnEl.addEventListener("click", () => {
  delete state.answers[state.step];
  delete state.other[state.step];
  if (state.step < state.total - 1) {
    state.step = (state.plan && state.step + 1 === 1) ? 2 : state.step + 1;
    renderQuestion();
    window.scrollTo(0, 0);
    saveDraft();
  } else {
    showFormView();
  }
});

continueBtn.addEventListener("click",()=>{
  if (state.step < state.total - 1){ 
    state.step = (state.plan && state.step + 1 === 1) ? 2 : state.step + 1;
    renderQuestion(); 
    window.scrollTo(0, 0);
    saveDraft();
  } else {
    showFormView();
  }
});

// ===== Form Section =====
const formView = document.getElementById("view-form");
const businessForm = document.getElementById("businessForm");
const formBackBtn = document.getElementById("formBackBtn");
const bizPhoneInp = document.getElementById("bizPhone");
const phoneError = document.getElementById("phoneError");

function showFormView() {
  show("view-form");
  // Pre-fill business type from Question 1 selection
  const selectedTypeIndex = state.answers[0];
  const typeOptions = QUESTIONS[state.lang][0].options;
  document.getElementById("bizType").value =
    (selectedTypeIndex !== undefined && selectedTypeIndex !== null && typeOptions[selectedTypeIndex]) || "";

  // Hide previous errors
  if (phoneError) phoneError.hidden = true;
  const briefErr = document.getElementById("briefError");
  if (briefErr) briefErr.hidden = true;

  // Optional details stay collapsed unless there is something in them to show.
  const optional = document.getElementById("optionalBlock");
  if (optional) {
    const hasOptional = OPTIONAL_FIELDS.some((id) => {
      const el = document.getElementById(id);
      return el && String(el.value || "").trim();
    });
    optional.open = hasOptional;
  }

  const nameEl = document.getElementById("bizName");
  if (nameEl && !nameEl.value) {
    window.setTimeout(() => { try { nameEl.focus({ preventScroll: true }); } catch (err) {} }, 220);
  }
}

const OPTIONAL_FIELDS = ["preferredColors", "targetAudience", "competitors", "existingWebsiteUrl", "bizInstagram", "bizTiktok", "bizFacebook"];

formBackBtn.addEventListener("click", () => {
  state.step = state.total - 1;
  show("view-quiz");
  renderQuestion();
});

// The business type comes from question 1; the field links straight back to it.
const editBizTypeBtn = document.getElementById("editBizType");
if (editBizTypeBtn) editBizTypeBtn.addEventListener("click", () => {
  state.step = 0;
  show("view-quiz");
  renderQuestion();
  window.scrollTo(0, 0);
});

// The phone is checked when he leaves the field or presses send. Checking on every
// keystroke scolds him for the "010" he has not finished typing yet.
bizPhoneInp.addEventListener("input", () => {
  if (phoneError && !phoneError.hidden && phoneLooksOk(bizPhoneInp.value)) {
    phoneError.hidden = true;
    bizPhoneInp.classList.remove("is-invalid");
    bizPhoneInp.removeAttribute("aria-invalid");
  }
});
bizPhoneInp.addEventListener("blur", () => {
  const cleaned = bizPhoneInp.value.replace(/\s+/g, "");
  if (!cleaned) return;
  const ok = phoneLooksOk(cleaned);
  if (phoneError) phoneError.hidden = ok;
  bizPhoneInp.classList.toggle("is-invalid", !ok);
  if (ok) bizPhoneInp.removeAttribute("aria-invalid");
  else bizPhoneInp.setAttribute("aria-invalid", "true");
});

// ===== the brief: typed, or recorded in the client's own voice =====
// The recording rides along with the order and is read by whoever writes the analysis.
// Nothing is transcribed here: the audio is stored as the client spoke it.
const brief = { blob: null, mime: "", seconds: 0, url: "" };
const MAX_BRIEF_SECONDS = 120;
const MIN_BRIEF_CHARS = 20;

let mediaRecorder = null;
let recChunks = [];
let recStream = null;
let recTick = null;
let recStartedAt = 0;


function recNote(text) {
  const note = document.getElementById("recNote");
  if (!note) return;
  note.textContent = text || "";
  note.hidden = !text;
}

function recClock(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

function pickRecorderMime() {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) return "";
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return "";
}

function setRecState(state) {
  const mic = document.getElementById("recBtn");
  const stop = document.getElementById("recStop");
  const live = document.getElementById("recLive");
  const done = document.getElementById("recDone");
  if (mic) mic.hidden = state !== "idle";
  if (stop) stop.hidden = state !== "recording";
  if (live) live.hidden = state !== "recording";
  if (done) done.hidden = state !== "done";
}

function stopTracks() {
  if (recStream) {
    recStream.getTracks().forEach((track) => { try { track.stop(); } catch (err) {} });
    recStream = null;
  }
  if (recTick) { clearInterval(recTick); recTick = null; }
}

function resetRecording(keepNote) {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    try { mediaRecorder.onstop = null; mediaRecorder.stop(); } catch (err) {}
  }
  stopTracks();
  if (brief.url) { try { URL.revokeObjectURL(brief.url); } catch (err) {} }
  brief.blob = null; brief.mime = ""; brief.seconds = 0; brief.url = "";
  recChunks = [];
  const playback = document.getElementById("recPlayback");
  if (playback) { playback.pause(); playback.removeAttribute("src"); playback.load(); }
  const len = document.getElementById("recLen");
  if (len) len.textContent = "";
  setRecState("idle");
  if (!keepNote) recNote("");
  const err = document.getElementById("briefError");
  if (err) err.hidden = true;
}

async function startRecording() {
  recNote("");
  if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    recNote(I18N[state.lang].recUnsupported);
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    recNote(I18N[state.lang].recDenied);
    return;
  }
  recStream = stream;
  const mime = pickRecorderMime();
  try {
    mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 32000 }) : new MediaRecorder(stream);
  } catch (err) {
    mediaRecorder = new MediaRecorder(stream);
  }
  recChunks = [];
  recStartedAt = Date.now();
  mediaRecorder.addEventListener("dataavailable", (event) => {
    if (event.data && event.data.size) recChunks.push(event.data);
  });
  mediaRecorder.addEventListener("stop", () => {
    stopTracks();
    const type = mediaRecorder && mediaRecorder.mimeType ? mediaRecorder.mimeType : (mime || "audio/webm");
    const blob = new Blob(recChunks, { type });
    if (!blob.size) { resetRecording(); recNote(I18N[state.lang].recDenied); return; }
    brief.blob = blob;
    brief.mime = type.split(";")[0];
    brief.seconds = Math.max(1, Math.round((Date.now() - recStartedAt) / 1000));
    brief.url = URL.createObjectURL(blob);
    const playback = document.getElementById("recPlayback");
    if (playback) playback.src = brief.url;
    const len = document.getElementById("recLen");
    if (len) len.textContent = recClock(brief.seconds);
    setRecState("done");
    const err = document.getElementById("briefError");
    if (err) err.hidden = true;
  });

  mediaRecorder.start();
  setRecState("recording");
  const timeEl = document.getElementById("recTime");
  if (timeEl) timeEl.textContent = "0:00";
  recTick = setInterval(() => {
    const elapsed = (Date.now() - recStartedAt) / 1000;
    if (timeEl) timeEl.textContent = recClock(elapsed);
    if (elapsed >= MAX_BRIEF_SECONDS) {
      recNote(I18N[state.lang].recTooLong);
      stopRecording();
    }
  }, 250);
}

function stopRecording() {
  if (recTick) { clearInterval(recTick); recTick = null; }
  if (mediaRecorder && mediaRecorder.state === "recording") {
    try { mediaRecorder.stop(); } catch (err) { stopTracks(); }
  } else {
    stopTracks();
  }
}

const recBtn = document.getElementById("recBtn");
if (recBtn) recBtn.addEventListener("click", () => { startRecording(); });
const recStopBtn = document.getElementById("recStop");
if (recStopBtn) recStopBtn.addEventListener("click", () => stopRecording());
const recResetBtn = document.getElementById("recReset");
if (recResetBtn) recResetBtn.addEventListener("click", () => resetRecording());

// The audio goes in after the order exists: the upload needs the order's own token, and
// the order must never be lost because a recording failed.
// Nothing is stored for an order whose email is not confirmed yet, so the server holds the
// recording back until the code is in. This flag says "held back", not "broken".
let briefPendingVerify = false;

async function uploadBrief(orderId, dashboardUrl) {
  if (!brief.blob) return true;
  let token = "";
  try { token = new URL(dashboardUrl, window.location.origin).searchParams.get("t") || ""; } catch (err) {}
  const qs = token ? `?t=${encodeURIComponent(token)}` : "";
  try {
    const res = await fetch(`/api/order/${encodeURIComponent(orderId)}/brief-audio${qs}`, {
      method: "POST",
      headers: {
        "Content-Type": brief.mime || "application/octet-stream",
        "X-Audio-Seconds": String(Math.max(1, Math.round(brief.seconds)))
      },
      body: brief.blob
    });
    if (res.status === 403) {
      let body = null;
      try { body = await res.json(); } catch (err) {}
      if (body && body.error === "verify_email_first") { briefPendingVerify = true; return false; }
    }
    return res.ok;
  } catch (err) {
    return false;
  }
}

// An error belongs next to the field that failed, not in one line at the bottom of the
// page: the reader has to see it where his eye already is.
function markInvalid(el, errId, text) {
  if (!el) return;
  el.classList.add("is-invalid");
  el.setAttribute("aria-invalid", "true");
  const err = errId ? document.getElementById(errId) : null;
  if (err) {
    if (text) err.textContent = text;
    err.hidden = false;
  }
}

function clearFieldErrors() {
  ["bizName", "custName", "bizPhone", "bizEmail", "projectDescription"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    }
  });
  ["bizNameError", "custNameError", "phoneError", "emailError", "briefError"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  });
}

function bringIntoView(el) {
  if (!el) return;
  const HEADER_CLEAR = 96;
  const rect = el.getBoundingClientRect();
  if (rect.top < HEADER_CLEAR || rect.bottom > window.innerHeight - 90) {
    window.scrollBy({ top: rect.top - HEADER_CLEAR - 12, behavior: "smooth" });
  }
}

function phoneLooksOk(value) {
  const cleaned = String(value || "").replace(/\s+/g, "");
  return /^(\+?2?01[0125]\d{8})$|^(\+?2?1[0125]\d{8})$/.test(cleaned);
}

businessForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const phoneVal = bizPhoneInp.value.replace(/\s+/g, "");
  const isEgypt = /^(\+?2?01[0125]\d{8})$|^(\+?2?1[0125]\d{8})$/.test(phoneVal);
  const briefErr = document.getElementById("briefError");
  const nameEl = document.getElementById("custName");
  const bizEl = document.getElementById("bizName");

  // The four things we cannot answer without: who they are, what the business is,
  // a phone number we can reach, and the brief itself (typed or spoken).
  clearFieldErrors();
  const dict = I18N[state.lang];
  let firstBad = null;

  if (!String(bizEl && bizEl.value || "").trim()) {
    markInvalid(bizEl, "bizNameError", dict.errBizName);
    firstBad = firstBad || bizEl;
  }
  if (String(nameEl && nameEl.value || "").trim().length < 2) {
    markInvalid(nameEl, "custNameError", dict.errCustName);
    firstBad = firstBad || nameEl;
  }
  if (firstBad) {
    bringIntoView(firstBad);
    try { firstBad.focus({ preventScroll: true }); } catch (err) { firstBad.focus(); }
    return;
  }

  const typedBrief = String((document.getElementById("projectDescription") || {}).value || "").trim();
  if (!brief.blob && typedBrief.length < MIN_BRIEF_CHARS) {
    const area = document.getElementById("projectDescription");
    markInvalid(area, "briefError", dict.errBrief);
    bringIntoView(area);
    try { area.focus({ preventScroll: true }); } catch (err) { area.focus(); }
    return;
  }

  if (!isEgypt) {
    markInvalid(bizPhoneInp, "phoneError", dict.errPhone);
    bringIntoView(bizPhoneInp);
    try { bizPhoneInp.focus({ preventScroll: true }); } catch (err) { bizPhoneInp.focus(); }
    return;
  }

  if (phoneError) phoneError.hidden = true;

  // The phone and WhatsApp are enough to reach him, so the email is optional now. It is
  // still the only key that can hold a recording on the server, so a spoken brief asks
  // for it once, in Arabic, instead of failing later.
  const emailEl = document.getElementById("bizEmail");
  const emailVal = String((emailEl && emailEl.value) || "").trim();
  const emailErr = document.getElementById("emailError");
  const emailLooksOk = !emailVal || /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(emailVal);
  if (!emailLooksOk) {
    markInvalid(emailEl, "emailError", I18N[state.lang].errEmail);
    bringIntoView(emailEl);
    if (emailEl) emailEl.focus();
    return;
  }
  if (!emailVal && brief.blob) {
    markInvalid(emailEl, "emailError", I18N[state.lang].errEmailForAudio);
    bringIntoView(emailEl);
    if (emailEl) emailEl.focus();
    return;
  }
  if (emailErr) emailErr.hidden = true;

  // Disable submit button
  const submitBtn = document.getElementById("formSubmitBtn");
  submitBtn.disabled = true;
  
  // Build payload
  const bizTypeIndex = state.answers[0];
  const bizTypeEn = QUESTIONS.en[0].options[bizTypeIndex];
  const bizTypeAr = (QUESTIONS.ar[0] && QUESTIONS.ar[0].options[bizTypeIndex]) || bizTypeEn;
  
  const payload = {
    lang: state.lang,
    business_name: document.getElementById("bizName").value.trim(),
    customer_name: (document.getElementById("custName") || {}).value ? document.getElementById("custName").value.trim() : "",
    business_type: bizTypeEn,
    business_type_ar: bizTypeAr,
    phone: phoneVal,
    email: document.getElementById("bizEmail").value.trim(),
    socials: {
      instagram: document.getElementById("bizInstagram").value.trim(),
      tiktok: document.getElementById("bizTiktok").value.trim(),
      facebook: document.getElementById("bizFacebook").value.trim()
    },
    project_description: document.getElementById("projectDescription").value.trim(),
    // Tells the API the brief is coming as audio, so a spoken-only order is valid.
    brief_audio_planned: Boolean(brief.blob),
    budget_range: budgetAnswerText(),
    template: state.template || "",
    preferred_colors: document.getElementById("preferredColors").value.trim(),
    target_audience: document.getElementById("targetAudience").value.trim(),
    competitors: document.getElementById("competitors").value.trim(),
    has_existing_website: document.getElementById("hasExistingWebsite").checked,
    existing_website_url: document.getElementById("existingWebsiteUrl").value.trim(),
    answers: QUESTIONS.en.map((q, idx) => {
      const a = state.answers[idx];
      const otherText = String(state.other[idx] || "").trim();
      let val;
      if (q.multi) {
        // A list reads as "['WhatsApp', 'TikTok']" wherever it lands; one line of text
        // reads as an answer.
        val = Array.isArray(a) ? a.map(i => q.options[i]).join("، ") : "";
      } else {
        val = (a !== undefined && a !== null) ? q.options[a] : "";
        if (otherText && /^Other$/i.test(String(val))) val = val + ": " + otherText;
      }
      return { question: q.title, answer: val };
    })
  };
  
  // Show loading
  runLoadingSteps(payload);
});


// The API is unreachable (static host, or the order store is not connected yet).
// Never leave the customer on a dead button: hand them WhatsApp with their answers filled in.
// Confirmation screen: good news first, then what each code is for, then how we come back
// to him. The link is the only way back to the order, so it stays on the page.

// A phone keyboard in Arabic sends ٠١٢٣٤٥٦٧٨٩ for the same digits. The code is the same code.
var AR_DIGIT_MAP = { "\u0660": "0", "\u0661": "1", "\u0662": "2", "\u0663": "3", "\u0664": "4",
  "\u0665": "5", "\u0666": "6", "\u0667": "7", "\u0668": "8", "\u0669": "9",
  "\u06F0": "0", "\u06F1": "1", "\u06F2": "2", "\u06F3": "3", "\u06F4": "4",
  "\u06F5": "5", "\u06F6": "6", "\u06F7": "7", "\u06F8": "8", "\u06F9": "9" };
// The budget is one of four bands now, so it is a choice, never a free number that can
// promise more than the top package.
function budgetAnswerText() {
  if (state.plan && PLANS[state.plan]) return PLANS[state.plan].label;
  const picked = state.answers[1];
  const q = QUESTIONS[state.lang][1];
  if (picked === undefined || picked === null || !q) return "";
  return q.options[picked] || "";
}

function normalizeDigits(value) {
  return String(value == null ? "" : value)
    .replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (d) { return AR_DIGIT_MAP[d] || ""; })
    .replace(/\D/g, "");
}

function showOrderSaved(orderId, url, pickupCode, briefOk, verify, email) {
  const absolute = new URL(url, window.location.origin).href;
  const formView = document.getElementById("view-form");
  const inner = formView ? (formView.querySelector(".quiz-inner") || formView) : null;
  if (!inner) { window.location.href = url; return; }
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  formView.classList.add("active");
  // The intro belongs to the form, not to the receipt: the confirmation speaks for itself.
  const intro = document.querySelector(".order-intro");
  if (intro) intro.hidden = true;
  inner.textContent = "";

  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const codeValue = (text) => {
    const b = document.createElement("bdi");
    b.setAttribute("dir", "ltr");
    b.textContent = String(text || "");
    return b;
  };

  const wrap = make("div", "confirm");
  let warnNode = null;

  const head = make("div", "confirm-head");
  const icon = make("span", "confirm-icon");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  head.appendChild(icon);
  head.appendChild(make("h2", "q-title", "وصلنا طلبك"));
  head.appendChild(make("p", "q-desc", "استلمنا الطلب وبنراجعه دلوقتي، مش محتاج تعمل أي حاجة تانية."));
  wrap.appendChild(head);

  const codes = make("div", "confirm-codes");
  const idCard = make("div", "confirm-code");
  idCard.appendChild(make("span", "confirm-code-label", "رقم طلبك"));
  idCard.appendChild(codeValue(orderId));
  codes.appendChild(idCard);
  if (pickupCode) {
    const codeCard = make("div", "confirm-code");
    codeCard.appendChild(make("span", "confirm-code-label", "رقم متابعة الطلب"));
    codeCard.appendChild(codeValue(pickupCode));
    codes.appendChild(codeCard);
  }
  wrap.appendChild(codes);

  // ---- confirm the email with the 6-digit code (only when he gave an email)
  const emailShown = String(email || "").trim();
  let verifyBox = null;
  if (emailShown) {
  verifyBox = make("div", "confirm-verify");
  const verifyTitle = make("p", "confirm-verify-title", I18N[state.lang].verifyTitle);
  verifyBox.appendChild(verifyTitle);
  const verifyIntro = make("p", "confirm-verify-intro",
    I18N[state.lang].verifyIntro.replace("{{email}}", emailShown || "—"));
  verifyBox.appendChild(verifyIntro);

  const verifyRow = make("div", "confirm-verify-row");
  const codeInput = document.createElement("input");
  codeInput.type = "text";
  codeInput.inputMode = "numeric";
  codeInput.autocomplete = "one-time-code";
  codeInput.maxLength = 6;
  codeInput.dir = "ltr";
  codeInput.className = "input confirm-verify-input";
  codeInput.placeholder = I18N[state.lang].verifyPlaceholder;
  codeInput.setAttribute("aria-label", I18N[state.lang].verifyPlaceholder);
  codeInput.addEventListener("input", () => {
    codeInput.value = normalizeDigits(codeInput.value).slice(0, 6);
  });
  verifyRow.appendChild(codeInput);

  const confirmBtn = make("button", "btn btn-primary btn-sm", I18N[state.lang].verifyConfirm);
  confirmBtn.type = "button";
  verifyRow.appendChild(confirmBtn);

  const resendBtn = make("button", "btn btn-ghost btn-sm", I18N[state.lang].verifyResend);
  resendBtn.type = "button";
  verifyRow.appendChild(resendBtn);
  verifyBox.appendChild(verifyRow);

  const verifyMsg = make("p", "confirm-verify-msg", "");
  verifyBox.appendChild(verifyMsg);

  let resendTimer = null;
  const startResendClock = (seconds) => {
    if (resendTimer) { clearInterval(resendTimer); resendTimer = null; }
    let left = Math.max(0, Math.round(seconds || 0));
    const tick = () => {
      if (left <= 0) {
        clearInterval(resendTimer);
        resendTimer = null;
        resendBtn.disabled = false;
        resendBtn.textContent = I18N[state.lang].verifyResend;
        return;
      }
      resendBtn.disabled = true;
      resendBtn.textContent = I18N[state.lang].verifyResendIn.replace("{{s}}", String(left));
      left -= 1;
    };
    tick();
    if (left >= 0) resendTimer = setInterval(tick, 1000);
  };

  const verifyCall = async (path, body) => {
    const res = await fetch(`/api/order/${encodeURIComponent(orderId)}/${path}`, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {})
    });
    let data = null;
    try { data = await res.json(); } catch (err) {}
    return { ok: res.ok, status: res.status, data: data || {} };
  };

  confirmBtn.addEventListener("click", async () => {
    const dict = I18N[state.lang];
    const code = normalizeDigits(codeInput.value);
    if (code.length !== 6) {
      verifyMsg.textContent = dict.verifyBadCode;
      verifyMsg.classList.add("is-error");
      codeInput.focus();
      return;
    }
    confirmBtn.disabled = true;
    verifyMsg.classList.remove("is-error");
    verifyMsg.textContent = dict.verifyChecking;
    const out = await verifyCall("verify", { code });
    confirmBtn.disabled = false;
    if (out.ok && out.data.verified) {
      verifyMsg.classList.remove("is-error");
      verifyMsg.textContent = dict.verifyOk;
      codeInput.disabled = true;
      confirmBtn.hidden = true;
      resendBtn.hidden = true;
      if (resendTimer) { clearInterval(resendTimer); resendTimer = null; }
      // The recording was held back until the code was confirmed: it goes in now.
      if (brief.blob && briefPendingVerify) {
        briefPendingVerify = false;
        verifyMsg.textContent = dict.verifyOk + " " + dict.verifyUploadingBrief;
        uploadBrief(orderId, url).then((ok) => {
          if (ok) {
            verifyMsg.textContent = dict.verifyOk + " " + dict.verifyBriefSaved;
            if (warnNode && warnNode.parentNode) warnNode.parentNode.removeChild(warnNode);
          } else {
            verifyMsg.classList.add("is-error");
            verifyMsg.textContent = dict.verifyOk + " " + dict.briefUploadFailed;
          }
        });
      }
      return;
    }
    const reason = out.data.error || "";
    verifyMsg.classList.add("is-error");
    verifyMsg.textContent =
      reason === "wrong" ? dict.verifyWrong :
      reason === "expired" ? dict.verifyExpired :
      reason === "too_many" ? dict.verifyTooMany :
      reason === "no_code" ? dict.verifyNoCode :
      reason === "bad_code" ? dict.verifyBadCode :
      dict.verifyWrong;
  });

  resendBtn.addEventListener("click", async () => {
    const dict = I18N[state.lang];
    resendBtn.disabled = true;
    verifyMsg.classList.remove("is-error");
    const out = await verifyCall("verify/send", {});
    if (out.ok && out.data.sent) {
      verifyMsg.textContent = dict.verifyResent;
      startResendClock(out.data.retry_after || 60);
      return;
    }
    if (out.status === 429) {
      const wait = (out.data && out.data.retry_after) || 60;
      const why = (out.data && out.data.error) || "";
      startResendClock(wait);
      if (why === "wait") {
        verifyMsg.textContent = dict.verifyWait.replace("{{s}}", String(wait));
      } else {
        resendBtn.disabled = true;
        verifyMsg.classList.add("is-error");
        verifyMsg.textContent = dict.verifyLimit;
      }
      return;
    }
    resendBtn.disabled = false;
    verifyMsg.classList.add("is-error");
    verifyMsg.textContent = dict.verifyMailFailed;
  });

  if (verify && verify.sent) {
    startResendClock(verify.retry_after || 60);
  } else {
    verifyMsg.classList.add("is-error");
    verifyMsg.textContent = I18N[state.lang].verifyMailFailed;
    resendBtn.disabled = false;
  }
  wrap.appendChild(verifyBox);
  }

  if (!emailShown) {
    wrap.appendChild(make("p", "confirm-note",
      "مفيش إيميل، فمفيش كود تأكيد. طلبك محفوظ ومربوط بالجهاز ده، ولو عايز نربطه بإيميل كلّمنا على واتساب " + CODO_WHATSAPP_DISPLAY + "."));
  }

  wrap.appendChild(make("p", "confirm-note", "هنراجع طلبك ونجهّز التحليل. أول ما يبقى جاهز هتلاقيه على لينك طلبك، وهنكلّمك على واتساب على الرقم اللي كتبته. ولو مستعجل، كلّمنا إنت على " + CODO_WHATSAPP_DISPLAY + "."));

  if (briefOk === false && !briefPendingVerify) {
    warnNode = make("p", "confirm-warn", I18N[state.lang].briefUploadFailed);
    wrap.appendChild(warnNode);
  }

  const linkBox = make("div", "confirm-link");
  linkBox.appendChild(make("p", "confirm-link-label", "لينك طلبك — احفظه، وتقدر كمان تلاقي كل طلباتك في صفحة طلباتي على الجهاز ده"));
  const linkInput = document.createElement("input");
  linkInput.type = "text";
  linkInput.readOnly = true;
  linkInput.dir = "ltr";
  linkInput.className = "input";
  linkInput.value = absolute;
  linkInput.setAttribute("aria-label", "لينك طلبك");
  linkInput.addEventListener("click", () => linkInput.select());
  linkBox.appendChild(linkInput);

  const copyBtn = make("button", "btn btn-outline btn-sm", "انسخ اللينك");
  copyBtn.type = "button";
  copyBtn.addEventListener("click", () => {
    linkInput.select();
    const done = () => { copyBtn.textContent = "تم النسخ"; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(absolute).then(done).catch(() => { try { document.execCommand("copy"); done(); } catch (err) {} });
    } else {
      try { document.execCommand("copy"); done(); } catch (err) {}
    }
  });
  linkBox.appendChild(copyBtn);
  wrap.appendChild(linkBox);

  const waText = "لينك طلبي من codo:\n" + absolute + "\nرقم الطلب: " + String(orderId || "");
  const row = make("div", "confirm-actions");
  const openBtn = make("a", "btn btn-primary", "افتح تحليل طلبك");
  openBtn.setAttribute("href", url);
  const waBtn = make("a", "btn btn-outline", "ابعته لنفسك على واتساب");
  waBtn.setAttribute("href", "https://wa.me/?text=" + encodeURIComponent(waText));
  waBtn.setAttribute("target", "_blank");
  waBtn.setAttribute("rel", "noopener");
  row.appendChild(openBtn);
  row.appendChild(waBtn);
  wrap.appendChild(row);

  inner.appendChild(wrap);
}

function showOrderFallback(payload, reason) {
  const lines = [
    "طلب جديد من موقع codo",
    "الاسم: " + (payload.business_name || ""),
    "النوع: " + (payload.business_type_ar || payload.business_type || ""),
    "التليفون: " + (payload.phone || ""),
  ];
  if (payload.email) lines.push("الإيميل: " + payload.email);
  if (payload.budget_range) lines.push("الميزانية: " + payload.budget_range);
  if (payload.project_description) lines.push("التفاصيل: " + payload.project_description);
  const wa = "https://wa.me/" + CODO_WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n"));

  const formView = document.getElementById("view-form");
  if (!formView) return;
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  formView.classList.add("active");
  const inner = formView.querySelector(".quiz-inner") || formView;
  inner.innerHTML =
    '<h2 class="q-title" style="margin-bottom:12px;">الموقع ما قدرش يبعت طلبك</h2>' +
    '<p class="q-desc" style="margin-bottom:18px;">حصلت مشكلة والإرسال ما تمّش، فبياناتك مش محفوظة عندنا. بياناتك اللي كتبتها لسه على الشاشة، دوس الزرار وابعتلنا نفس الكلام على واتساب وهنرد عليك.</p>' +
    '<a href="' + wa + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;justify-content:center;height:56px;padding:0 28px;border-radius:12px;background:#241d19;color:#faf9f6;font-weight:600;text-decoration:none;">ابعت الطلب على واتساب</a>';
}

// ===== loading and submit =====
function runLoadingSteps(payload){
  const typeLabel = QUESTIONS[state.lang][0].options[state.answers[0]] || "";
  document.getElementById("loadBiz").textContent = typeLabel;
  const stepsEl = document.getElementById("loadSteps");
  const steps = LOAD_STEPS[state.lang].slice();
  if (brief.blob) steps.push(I18N[state.lang].uploadingBrief);
  stepsEl.innerHTML = "";
  steps.forEach(s=>{
    const li = document.createElement("li");
    li.textContent = s;
    stepsEl.appendChild(li);
  });
  
  show("view-loading");
  
  let i = 0;
  const items = stepsEl.querySelectorAll("li");
  items[0].classList.add("active");
  
  // Submit request asynchronously
  const submitPromise = fetch(CODO_API_BASE + "/api/submit-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).then(res => res.json()).catch(err => ({ ok: false, error: err.message }));
  
  const interval = setInterval(()=>{
    items[i].classList.remove("active");
    items[i].classList.add("done");
    i++;
    if (i >= items.length){
      clearInterval(interval);
      // Wait for submission to complete before redirecting
      submitPromise.then(async data => {
        document.getElementById("formSubmitBtn").disabled = false;
        if (data.ok) {
          const url = data.dashboard_url || `/dashboard.html?order=${encodeURIComponent(data.order_id)}`;
          // The order exists from here on. The recording goes in after it, so a failed
          // upload can never cost the client their order.
          let briefOk = true;
          if (brief.blob) briefOk = await uploadBrief(data.order_id, url);
          localStorage.setItem("codo_order_url", url);
          localStorage.setItem("current_order_id", data.order_id);
          clearDraft();
          showOrderSaved(data.order_id, url, data.pickup_code, briefOk, data.verify || null, payload.email || "");
        } else {
          showOrderFallback(payload, data.error || "");
        }
      });
    } else {
      items[i].classList.add("active");
    }
  }, 700);
}

// Check for existing order to show Track Order button
function checkExistingOrder() {
  const orderUrl = localStorage.getItem("codo_order_url");
  const trackBtn = document.getElementById("trackOrderBtn");
  if (orderUrl && trackBtn) {
    trackBtn.style.display = "inline-flex";
    trackBtn.addEventListener("click", () => {
      window.location.href = orderUrl;
    });
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  setLang("ar"); // Default to Arabic as requested by user
  readPlanFromUrl();
  checkExistingOrder();

  // Coming back after a header link: keep the answers he already gave.
  const draft = loadDraft();
  if (draft) {
    if (draft.answers && typeof draft.answers === "object") state.answers = draft.answers;
    if (draft.other && typeof draft.other === "object") state.other = draft.other;
    if (draft.fields && typeof draft.fields === "object") {
      Object.keys(draft.fields).forEach(id => {
        const el = document.getElementById(id);
        if (el && !el.value && DRAFT_FIELDS.indexOf(id) > -1) el.value = String(draft.fields[id]).slice(0, 2000);
      });
    }
    if (typeof draft.step === "number" && draft.step > 0 && draft.step < state.total) state.step = draft.step;
  }

  const hasWebsiteCheckbox = document.getElementById("hasExistingWebsite");
  const websiteUrlContainer = document.getElementById("existingWebsiteUrlContainer");
  if (hasWebsiteCheckbox && websiteUrlContainer) {
    if (draft && draft.website) hasWebsiteCheckbox.checked = true;
    websiteUrlContainer.style.display = hasWebsiteCheckbox.checked ? "block" : "none";
    hasWebsiteCheckbox.addEventListener("change", () => {
      websiteUrlContainer.style.display = hasWebsiteCheckbox.checked ? "block" : "none";
      saveDraft();
    });
  }

  businessForm.addEventListener("input", saveDraft);
  businessForm.addEventListener("input", (event) => {
    const el = event.target;
    if (!el || !el.id) return;
    const errId = { bizName: "bizNameError", custName: "custNameError", projectDescription: "briefError" }[el.id];
    if (!errId) return;
    const err = document.getElementById(errId);
    const filled = el.id === "projectDescription" ? el.value.trim().length > 0 : el.value.trim().length > 0;
    if (filled && err && !err.hidden) {
      err.hidden = true;
      el.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    }
  });
  applyPlan();
  if (state.quick) {
    startQuickBuy();
    return;
  }

  // The first question has to be on the page when the page opens: it used to wait for a
  // click that never came, leaving an empty white card.
  show("view-quiz");
  renderQuestion();

  // The header floats over the page: a field being typed in must never sit under it.
  const HEADER_CLEAR = 96;
  document.addEventListener("focusin", (event) => {
    const el = event.target;
    if (!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < HEADER_CLEAR) window.scrollBy({ top: rect.top - HEADER_CLEAR - 12, behavior: "smooth" });
  });

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
});

// ===== brief counter =====
// The project brief is the field the analysis and the voice note are built from, so it
// says how much has been written instead of leaving the customer guessing.
(function briefCounter(){
  const area = document.getElementById("projectDescription");
  const out = document.getElementById("briefCount");
  if (!area || !out) return;
  const paint = () => { out.textContent = String(area.value.length); };
  area.addEventListener("input", paint);
  paint();
})();


// ===== package links =====
// A card on the site links to ?plan=800 (or 1500/3000/4000). The package answers the
// budget question, and with &quick=1 the whole quiz is replaced by one screen.
function readPlanFromUrl(){
  try {
    const p = new URLSearchParams(location.search);
    const plan = String(p.get("plan") || "").trim();
    if (Object.prototype.hasOwnProperty.call(PLANS, plan)) {
      state.plan = plan;
      state.answers[1] = PLANS[plan].band;
    }
    // A template card carries which template he liked: /order.html?plan=800&template=kadry
    const template = String(p.get("template") || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
    state.template = template || null;
    state.quick = p.get("quick") === "1" && !!state.plan;
  } catch (err) { state.plan = null; state.quick = false; }
}

function applyPlan(){
  if (!state.plan || !PLANS[state.plan]) return;
  state.answers[1] = PLANS[state.plan].band;
  const note = document.getElementById("planNote");
  if (note && !state.quick) {
    // A Latin name next to an Arabic word pulls the number in front of it. Each Latin
    // piece is isolated on its own, so the line reads باقة <name> — <price> جنيه.
    const plan = PLANS[state.plan];
    note.textContent = "";
    const latin = (text) => {
      const b = document.createElement("bdi");
      b.setAttribute("dir", "ltr");
      b.textContent = text;
      return b;
    };
    note.appendChild(document.createTextNode("باقة "));
    note.appendChild(latin(plan.name));
    note.appendChild(document.createTextNode(" — "));
    note.appendChild(latin(plan.price));
    note.appendChild(document.createTextNode(" جنيه"));
    if (state.template) {
      note.appendChild(document.createTextNode(" · القالب: "));
      note.appendChild(latin(state.template));
    }
    note.hidden = false;
  }
}

function startQuickBuy(){
  const plan = PLANS[state.plan];
  if (!plan) return;
  const price = document.getElementById("quickPlanPrice");
  if (price) price.textContent = plan.label;
  const heading = document.getElementById("quickTitle");
  if (heading) heading.textContent = "اشتري باقة " + plan.name + " في خطوتين.";
  const intro = document.querySelector(".order-intro");
  if (intro) intro.hidden = true;
  show("view-quick");

  const draft = loadDraft();
  const nameEl = document.getElementById("quickName");
  const phoneEl = document.getElementById("quickPhone");
  if (draft && draft.fields) {
    if (nameEl && !nameEl.value && draft.fields.custName) nameEl.value = draft.fields.custName;
    if (phoneEl && !phoneEl.value && draft.fields.bizPhone) phoneEl.value = draft.fields.bizPhone;
  }
  const wa = document.getElementById("quickWa");
  if (wa) wa.href = "https://wa.me/" + CODO_WHATSAPP + "?text=" + encodeURIComponent("أهلاً codo، عايز أشتري " + plan.label + ".");
  if (nameEl) window.setTimeout(() => { try { nameEl.focus({ preventScroll: true }); } catch (err) {} }, 240);
}

function showQuickDone(data, info){
  const view = document.getElementById("view-quick");
  const form = document.getElementById("quickForm");
  const done = document.getElementById("quickDone");
  if (!view || !done) return;
  if (form) form.hidden = true;
  const card = document.querySelector(".plan-card");
  if (card) card.hidden = true;
  const head = view.querySelector(".form-head");
  if (head) head.hidden = true;
  done.innerHTML = "";

  const h = document.createElement("h2");
  h.textContent = "وصلنا طلبك";
  done.appendChild(h);

  const p = document.createElement("p");
  p.appendChild(document.createTextNode("هنتواصل معاك على واتساب على " + info.phone + " نأكد "));
  // A Latin package name inside an Arabic line flips the numbers around it without this.
  const planName = document.createElement("bdi");
  planName.textContent = info.plan.label;
  p.appendChild(planName);
  p.appendChild(document.createTextNode(" ونبدأ. رقم طلبك:"));
  done.appendChild(p);

  const idCard = document.createElement("div");
  idCard.className = "confirm-code";
  const idLabel = document.createElement("span");
  idLabel.className = "confirm-code-label";
  idLabel.textContent = "رقم الطلب";
  const idValue = document.createElement("bdi");
  idValue.setAttribute("dir", "ltr");
  idValue.textContent = String(data.order_id || "");
  idCard.appendChild(idLabel);
  idCard.appendChild(idValue);
  done.appendChild(idCard);

  const waText = "أنا " + info.name + "، طلبت " + info.plan.label + " من موقع codo. رقم طلبي: " + String(data.order_id || "");
  const wa = document.createElement("a");
  wa.className = "btn btn-wa";
  wa.href = "https://wa.me/" + CODO_WHATSAPP + "?text=" + encodeURIComponent(waText);
  wa.target = "_blank";
  wa.rel = "noopener";
  wa.textContent = "كلّمنا واتساب دلوقتي";
  done.appendChild(wa);

  const note = document.createElement("p");
  note.textContent = "مفيش أي دفع أونلاين: بنأكد الطلب والسعر معاك على واتساب الأول.";
  done.appendChild(note);

  done.hidden = false;
  try {
    if (data.order_id) localStorage.setItem("current_order_id", data.order_id);
    if (data.dashboard_url) localStorage.setItem("codo_order_url", data.dashboard_url);
  } catch (err) {}
}

(function wireQuickForm(){
  const form = document.getElementById("quickForm");
  if (!form) return;
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const nameEl = document.getElementById("quickName");
    const phoneEl = document.getElementById("quickPhone");
    const nameErr = document.getElementById("quickNameError");
    const phoneErr = document.getElementById("quickPhoneError");
    const err = document.getElementById("quickError");
    const btn = document.getElementById("quickSubmit");
    const name = String((nameEl && nameEl.value) || "").trim();
    const phone = normalizeDigits(String((phoneEl && phoneEl.value) || "").replace(/\s+/g, ""));
    const isEgypt = /^(\+?2?01[0125]\d{8})$|^(\+?2?1[0125]\d{8})$/.test(phone);
    if (name.length < 2) { if (nameErr) nameErr.hidden = false; if (nameEl) nameEl.focus(); return; }
    if (nameErr) nameErr.hidden = true;
    if (!isEgypt) { if (phoneErr) phoneErr.hidden = false; if (phoneEl) phoneEl.focus(); return; }
    if (phoneErr) phoneErr.hidden = true;
    if (err) err.hidden = true;

    const plan = PLANS[state.plan];
    if (!plan) { window.location.href = "./order.html"; return; }

    const payload = {
      lang: "ar",
      business_name: name,
      customer_name: name,
      business_type: "Quick purchase",
      business_type_ar: "شراء سريع — " + plan.label,
      phone: phone,
      email: "",
      socials: {},
      project_description: "طلب سريع من الموقع: العميل اختار " + plan.label + " وطلب إننا نكلمه على واتساب. مفيش تفاصيل إضافية.",
      brief_audio_planned: false,
      budget_range: plan.label,
      preferred_colors: "",
      target_audience: "",
      competitors: "",
      has_existing_website: false,
      existing_website_url: "",
      plan: String(state.plan),
      template: state.template || "",
      answers: [{ question: "الباقة", answer: plan.label }],
    };

    if (btn) { btn.disabled = true; btn.textContent = "بنبعت..."; }
    let data = null;
    try {
      const res = await fetch(CODO_API_BASE + "/api/submit-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      data = await res.json();
    } catch (e) {
      data = { ok: false, error: String(e && e.message || "") };
    }
    if (!data || !data.ok) {
      if (btn) { btn.disabled = false; btn.textContent = "اشتري"; }
      if (err) {
        err.textContent = "الطلب ما اتبعتش. جرّب تاني، أو كلّمنا على واتساب " + CODO_WHATSAPP_DISPLAY + ".";
        err.hidden = false;
      }
      return;
    }
    showQuickDone(data, { name: name, phone: phone, plan: plan });
  });
})();
