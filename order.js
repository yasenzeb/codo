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
    lblBizEmail: "Email Address (Optional)",
    lblSocials: "Social Media Links (Optional)",
    submitForm: "Send my request",
    trackOrder: "Track My Current Order",
    // Additional fields
    lblProjectDesc: "Tell me about your project, start to finish",
    projectDescHint: "Write everything on your mind: the problem you have, exactly what you need, how you picture it, and any detail about the project. This is what your analysis is built from, and what the personal voice note with your name is built from after you send.",
    projectDescFoot: "Write freely. The more you write, the sharper the analysis and the voice note.",
    lblCustomerName: "Your name",
    customerNameHint: "So we can greet you by name in the voice note",
    lblBudgetRange: "Budget Range (Optional)",
    lblPreferredColors: "Preferred Colors (Optional)",
    lblTargetAudience: "Target Audience (Optional)",
    lblCompetitors: "Competitors (Optional)",
    lblHasWebsite: "I already have a website",
    optSelectBudget: "Select budget...",
    lblWebsiteUrl: "Site link",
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
    lblBizEmail: "الإيميل (اختياري)",
    lblSocials: "حساباتك على السوشيال (اختياري)",
    submitForm: "ابعت الطلب",
    trackOrder: "تابع طلبي الحالي",
    // Additional fields
    lblProjectDesc: "احكيلي عن مشروعك من الأول للآخر",
    projectDescHint: "اكتب كل حاجة في دماغك: المشكلة اللي عندك، إيه اللي محتاجه بالظبط، فكرتك عن الشكل، وأي تفاصيل عن المشروع. الكلام ده هو اللي بنبني عليه تحليل طلبك، وهو اللي بيتبني عليه فويس نوت مخصوص باسمك هيوصلك بعد ما تبعت.",
    projectDescFoot: "اكتب براحتك، كل ما كتبت أكتر كل ما التحليل والفويس يبقى أدق",
    lblCustomerName: "اسمك",
    customerNameHint: "عشان نناديك باسمك في الرسالة الصوتية اللي هتوصلك",
    lblBudgetRange: "الميزانية (اختياري)",
    lblPreferredColors: "ألوان تحبها (اختياري)",
    lblTargetAudience: "بتكلّم مين؟ (اختياري)",
    lblCompetitors: "منافسينك (اختياري)",
    lblHasWebsite: "عندي موقع بالفعل",
    optSelectBudget: "اختار الميزانية...",
    lblWebsiteUrl: "لينك الموقع",
    prefillNote: "البيانات دي جاية من لينك فتحته، راجعها وعدّلها قبل ما تبعتها."
  }
};

// ===== questions =====
const QUESTIONS = {
  en: [
    { title: "What type of business are you?", desc: "This helps us show you the most relevant case studies.",
      options: ["Restaurant","Fashion","Clinic","Corporate","Startup","Other"] },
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
  total: 5,
};

// The flow is five questions plus the details form: the percentage counts both, so it
// never reads 100% while required fields are still ahead.
const TOTAL_STEPS = state.total + 1;

// ===== draft: answers survive leaving the page and coming back =====
const DRAFT_KEY = "codo_order_draft";
const DRAFT_FIELDS = ["bizName","custName","bizPhone","bizEmail","projectDescription","budgetRange","preferredColors","targetAudience","competitors","existingWebsiteUrl","bizInstagram","bizTiktok","bizFacebook"];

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
    if (nameInp) nameInp.placeholder = "مثال: مطعمي المتميز";
    if (phoneInp) phoneInp.placeholder = "مثال: 01012345678";
    if (emailInp) emailInp.placeholder = "مثال: name@domain.com";
    if (instaInp) instaInp.placeholder = "اسم المستخدم أو الرابط";
    if (tiktokInp) tiktokInp.placeholder = "اسم المستخدم أو الرابط";
    if (fbInp) fbInp.placeholder = "اسم المستخدم أو رابط الصفحة";
    const arPh = {custName:"مثال: أحمد", projectDescription:"مثال: عندي مطعم صغير في الكردي، المشكلة إن الناس بتسألني على المنيو في الواتساب طول اليوم ومش عارف أرد على الكل، وعايز موقع يعرض المنيو والأسعار ويستقبل الطلبات", budgetRange:"مثال: 5000 جنيه", preferredColors:"مثال: أزرق وأبيض", targetAudience:"مثال: شباب، أصحاب أعمال", competitors:"مثال: منافس أ، منافس ب", existingWebsiteUrl:"مثال: https://mybrand.com"};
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
  const q = QUESTIONS[state.lang][state.step];
  qTitle.textContent = q.title;
  qDesc.textContent = q.desc;
  qNow.textContent = state.step + 1;
  const pct = Math.min(100, Math.round(((state.step + 1) / TOTAL_STEPS) * 100));
  qPct.textContent = pct;
  progressBar.style.width = pct + "%";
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
    input.style.cssText = "width:100%;height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--border);background:var(--card);color:var(--fg);font-family:inherit;font-size:15px;text-align:right";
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
  const has = picked && otherOk;
    
  continueBtn.disabled = !has;
  continueBtn.setAttribute("aria-disabled", has ? "false" : "true");
  continueBtn.textContent = I18N[state.lang].continue;

  // Step 1 has nothing to go back to, so رجوع is not offered there at all.
  const firstStep = state.step === 0;
  backBtn.hidden = firstStep;
  backBtn.disabled = firstStep;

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

const startBtn = document.getElementById("startQuiz");
if (startBtn) startBtn.addEventListener("click",()=>{
  state.step = 0; 
  state.answers = {};
  show("view-quiz"); 
  renderQuestion();
});

backBtn.addEventListener("click",()=>{ 
  if(state.step > 0){
    state.step--;
    renderQuestion();
    window.scrollTo(0, 0);
    saveDraft();
  }
});

continueBtn.addEventListener("click",()=>{
  if (state.step < state.total - 1){ 
    state.step++; 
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
  phoneError.style.display = "none";
}

formBackBtn.addEventListener("click", () => {
  state.step = state.total - 1;
  show("view-quiz");
  renderQuestion();
});

// Validate phone format on input change
bizPhoneInp.addEventListener("input", () => {
  const cleaned = bizPhoneInp.value.replace(/\s+/g, "");
  const isEgypt = /^(\+?2?01[0125]\d{8})$|^(\+?2?1[0125]\d{8})$/.test(cleaned);
  if (isEgypt || cleaned === "") {
    phoneError.style.display = "none";
  } else {
    phoneError.style.display = "block";
  }
});

businessForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const phoneVal = bizPhoneInp.value.replace(/\s+/g, "");
  const isEgypt = /^(\+?2?01[0125]\d{8})$|^(\+?2?1[0125]\d{8})$/.test(phoneVal);
  
  if (!isEgypt) {
    phoneError.style.display = "block";
    bizPhoneInp.focus();
    return;
  }
  
  phoneError.style.display = "none";
  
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
    budget_range: document.getElementById("budgetRange").value.trim(),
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
        val = Array.isArray(a) ? a.map(i => q.options[i]) : [];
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
function showOrderSaved(orderId, url, pickupCode) {
  const absolute = new URL(url, window.location.origin).href;
  const formView = document.getElementById("view-form");
  const inner = formView ? (formView.querySelector(".quiz-inner") || formView) : null;
  if (!inner) { window.location.href = url; return; }
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  formView.classList.add("active");
  inner.textContent = "";

  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const codeValue = (text) => {
    const strong = document.createElement("b");
    const b = document.createElement("bdi");
    b.setAttribute("dir", "ltr");
    b.textContent = String(text || "");
    strong.appendChild(b);
    return strong;
  };

  const title = make("h2", "q-title", "وصلنا طلبك");
  title.style.marginBottom = "10px";

  const desc = make("p", "q-desc", "استلمنا الطلب وبنراجعه دلوقتي، مش محتاج تعمل أي حاجة تانية.");
  desc.style.marginBottom = "22px";

  const codes = make("div", "saved-block");

  const idLine = make("p", "saved-line");
  idLine.appendChild(document.createTextNode("رقم طلبك: "));
  idLine.appendChild(codeValue(orderId));
  codes.appendChild(idLine);
  codes.appendChild(make("p", "saved-hint", "الرقم ده بنستخدمه إحنا وانت في أي كلام عن الطلب."));

  if (pickupCode) {
    const codeLine = make("p", "saved-line");
    codeLine.style.marginTop = "12px";
    codeLine.appendChild(document.createTextNode("رقم متابعة الطلب: "));
    codeLine.appendChild(codeValue(pickupCode));
    codes.appendChild(codeLine);
    codes.appendChild(make("p", "saved-hint", "احتفظ بالرقم ده لو هتسألنا عن طلبك، بيساعدنا نلاقيه على طول."));
  }

  const when = make("p", "saved-hint", "هنراجع طلبك ونجهّز التحليل. أول ما التحليل يبقى جاهز هتلاقيه على لينك طلبك، وهنكلّمك على واتساب على الرقم اللي كتبته. ولو مستعجل، كلّمنا إنت على " + CODO_WHATSAPP_DISPLAY + ".");
  when.style.margin = "16px 0 22px";

  const linkHint = make("p", "saved-hint", "احفظ اللينك ده، هو الطريقة الوحيدة اللي ترجع بيها لطلبك وتشوف التحليل.");
  linkHint.style.margin = "0 0 8px";

  const linkInput = document.createElement("input");
  linkInput.type = "text";
  linkInput.readOnly = true;
  linkInput.value = absolute;
  linkInput.setAttribute("aria-label", "لينك طلبك");
  linkInput.style.width = "100%";
  linkInput.style.boxSizing = "border-box";
  linkInput.style.padding = "14px";
  linkInput.style.borderRadius = "12px";
  linkInput.style.border = "1px solid #e3e0da";
  linkInput.style.background = "#faf9f6";
  linkInput.style.fontSize = "14px";
  linkInput.style.marginBottom = "14px";
  linkInput.addEventListener("click", () => linkInput.select());

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.style.width = "100%";
  copyBtn.style.height = "48px";
  copyBtn.style.marginBottom = "12px";
  copyBtn.style.borderRadius = "12px";
  copyBtn.style.border = "1px solid #d0cac3";
  copyBtn.style.background = "transparent";
  copyBtn.style.color = "#241d19";
  copyBtn.style.font = "inherit";
  copyBtn.style.fontSize = "14px";
  copyBtn.style.fontWeight = "600";
  copyBtn.style.cursor = "pointer";
  copyBtn.textContent = "انسخ اللينك";
  copyBtn.addEventListener("click", () => {
    linkInput.select();
    const done = () => { copyBtn.textContent = "تم النسخ"; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(absolute).then(done).catch(() => { try { document.execCommand("copy"); done(); } catch (err) {} });
    } else {
      try { document.execCommand("copy"); done(); } catch (err) {}
    }
  });

  const waText = "لينك طلبي من codo:\n" + absolute + "\nرقم الطلب: " + String(orderId || "");
  const waBtn = document.createElement("a");
  waBtn.setAttribute("href", "https://wa.me/?text=" + encodeURIComponent(waText));
  waBtn.setAttribute("target", "_blank");
  waBtn.setAttribute("rel", "noopener");
  waBtn.textContent = "ابعته لنفسك على واتساب";
  waBtn.style.display = "inline-flex";
  waBtn.style.alignItems = "center";
  waBtn.style.justifyContent = "center";
  waBtn.style.height = "52px";
  waBtn.style.padding = "0 24px";
  waBtn.style.borderRadius = "12px";
  waBtn.style.border = "1px solid #241d19";
  waBtn.style.color = "#241d19";
  waBtn.style.fontWeight = "600";
  waBtn.style.textDecoration = "none";

  // Same words as the page it opens (its heading is تحليل طلبك).
  const openBtn = document.createElement("a");
  openBtn.setAttribute("href", url);
  openBtn.textContent = "افتح تحليل طلبك";
  openBtn.style.display = "inline-flex";
  openBtn.style.alignItems = "center";
  openBtn.style.justifyContent = "center";
  openBtn.style.height = "52px";
  openBtn.style.padding = "0 24px";
  openBtn.style.borderRadius = "12px";
  openBtn.style.background = "#241d19";
  openBtn.style.color = "#faf9f6";
  openBtn.style.fontWeight = "600";
  openBtn.style.textDecoration = "none";

  const row = document.createElement("div");
  row.style.display = "flex";
  row.style.flexWrap = "wrap";
  row.style.gap = "10px";
  row.appendChild(openBtn);
  row.appendChild(waBtn);

  inner.appendChild(title);
  inner.appendChild(desc);
  inner.appendChild(codes);
  inner.appendChild(when);
  inner.appendChild(linkHint);
  inner.appendChild(linkInput);
  inner.appendChild(copyBtn);
  inner.appendChild(row);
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
  document.getElementById("loadBiz").textContent = QUESTIONS[state.lang][0].options[state.answers[0]];
  const stepsEl = document.getElementById("loadSteps");
  const steps = LOAD_STEPS[state.lang];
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
      submitPromise.then(data => {
        document.getElementById("formSubmitBtn").disabled = false;
        if (data.ok) {
          const url = data.dashboard_url || `/dashboard.html?order=${encodeURIComponent(data.order_id)}`;
          localStorage.setItem("codo_order_url", url);
          localStorage.setItem("current_order_id", data.order_id);
          clearDraft();
          showOrderSaved(data.order_id, url, data.pickup_code);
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

  if (state.step > 0) {
    show("view-quiz");
    renderQuestion();
  }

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
