// Where the order API lives. Empty = same origin (Vercel). On a static-only host
// (GitHub Pages) the form falls back to WhatsApp instead of failing silently.
const CODO_API_BASE = "";
const CODO_WHATSAPP = "201061927815";

// ===== translations =====
const I18N = {
  en: {
    eyebrow: "Digital Product Agency",
    headline: "We help businesses grow through premium digital experiences.",
    sub: "Not just websites. Products that increase trust, conversions, and revenue.",
    cta: "Analyze my business",
    footnote: "No commitment required",
    question: "Question", of: "of", complete: "complete",
    back: "Back", continue: "Continue", analyze: "Analyze",
    analyzing: "Analyzing", business: "Business",
    buildingStrategy: "Building your strategy",
    analysisComplete: "Analysis Complete", your: "Your",
    resultSub: "Based on your answers, here is our recommended strategy.",
    businessScore: "Business Score", growthPotential: "Growth Potential",
    timeline: "Timeline", investment: "Investment", roi: "ROI Estimate",
    recommendedSolution: "Recommended Solution", keyFeatures: "Key Features:",
    seeCases: "See how we helped similar businesses",
    // Form translations
    formTitle: "Enter your business details",
    formDesc: "Fill in the details below so we can review your business and come back to you.",
    lblBizName: "Business Name",
    lblBizType: "Business Type",
    lblBizPhone: "Phone Number",
    errPhone: "Please enter a valid Egyptian phone number (e.g. 01xxxxxxxxx)",
    lblBizEmail: "Email Address (Optional)",
    lblSocials: "Social Media Links (Optional)",
    submitForm: "Submit & Analyze",
    trackOrder: "Track My Current Order",
    // Additional fields
    lblProjectDesc: "Project Description (Optional)",
    lblBudgetRange: "Budget Range (Optional)",
    lblPreferredColors: "Preferred Colors (Optional)",
    lblTargetAudience: "Target Audience (Optional)",
    lblCompetitors: "Competitors (Optional)",
    lblHasWebsite: "I already have a website",
    optSelectBudget: "Select budget...",
    prefillNote: "This text came from a link you opened. Check it and edit it before you send."
  },
  ar: {
    eyebrow: "وكالة منتجات رقمية",
    headline: "نساعد الشركات على النمو من خلال تجارب رقمية متميزة.",
    sub: "ليست مجرد مواقع. منتجات تزيد الثقة والتحويلات والإيرادات.",
    cta: "حلّل نشاطي التجاري",
    footnote: "لا يتطلب أي التزام",
    question: "سؤال", of: "من", complete: "مكتمل",
    back: "رجوع", continue: "متابعة", analyze: "حلّل",
    analyzing: "جارٍ تحليل", business: "",
    buildingStrategy: "نبني استراتيجيتك",
    analysisComplete: "اكتمل التحليل", your: "نشاطك",
    resultSub: "بناءً على إجاباتك، هذه استراتيجيتنا الموصى بها.",
    businessScore: "تقييم النشاط", growthPotential: "إمكانية النمو",
    timeline: "الجدول الزمني", investment: "الاستثمار", roi: "العائد المتوقع",
    recommendedSolution: "الحل الموصى به", keyFeatures: "الميزات الرئيسية:",
    seeCases: "شاهد كيف ساعدنا شركات مشابهة",
    // Form translations
    formTitle: "أدخل بيانات نشاطك التجاري",
    formDesc: "املأ البيانات اللي تحت عشان نراجع نشاطك ونرجعلك باللي يناسبك.",
    lblBizName: "اسم النشاط التجاري",
    lblBizType: "نوع النشاط التجاري",
    lblBizPhone: "رقم الهاتف",
    errPhone: "الرجاء إدخال رقم هاتف مصري صحيح (مثال: 01xxxxxxxxx)",
    lblBizEmail: "البريد الإلكتروني (اختياري)",
    lblSocials: "حسابات التواصل الاجتماعي (اختياري)",
    submitForm: "إرسال وتحليل",
    trackOrder: "متابعة طلبي الحالي",
    // Additional fields
    lblProjectDesc: "وصف المشروع (اختياري)",
    lblBudgetRange: "ميزانية المشروع (اختياري)",
    lblPreferredColors: "الألوان المفضلة (اختياري)",
    lblTargetAudience: "الجمهور المستهدف (اختياري)",
    lblCompetitors: "المنافسين (اختياري)",
    lblHasWebsite: "لدي موقع إلكتروني بالفعل",
    optSelectBudget: "اختر الميزانية المتوقعة...",
    prefillNote: "الكلام ده جاي من لينك فتحته — راجعه وعدّله قبل ما تبعت."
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
    { title: "ما نوع نشاطك التجاري؟", desc: "يساعدنا هذا في عرض دراسات الحالة الأكثر صلة.",
      options: ["مطعم","أزياء","عيادة","شركة","ناشئة","حاجة تانية"] },
    { title: "من أين يأتي عملاؤك؟", desc: "اختر كل ما ينطبق.",
      options: ["انستغرام","فيسبوك","تيك توك","واتساب","جوجل","أوفلاين"], multi: true },
    { title: "ما أكبر تحدٍ تواجهه؟", desc: "كن صريحًا — سنخصص الحل وفق احتياجاتك.",
      options: ["المبيعات والإيرادات","صورة العلامة","ثقة العملاء","العمليات اليدوية","موقع قديم","آخر"] },
    { title: "متى تريد الإطلاق؟", desc: "هذا يؤثر على المنهجية الموصى بها.",
      options: ["في أقرب وقت","خلال أسبوعين","خلال شهر","جدول مرن"] },
    { title: "في أي مرحلة أنت الآن؟", desc: "يساعدنا هذا في تجهيز محادثتنا.",
      options: ["مجرد بحث","مستعد للبدء قريبًا","أحتاج عرض اليوم"] },
  ]
};

const LOAD_STEPS = {
  en: ["Analyzing competitors...","Reviewing market...","Calculating opportunities...","Generating recommendations...","Preparing roadmap..."],
  ar: ["تحليل المنافسين...","مراجعة السوق...","حساب الفرص...","إنشاء التوصيات...","إعداد خارطة الطريق..."]
};

// ===== state =====
const state = {
  lang: "en",
  step: 0,
  answers: {},
  total: 5,
};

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
  
  if (lang === "ar") {
    if (nameInp) nameInp.placeholder = "مثال: مطعمي المتميز";
    if (phoneInp) phoneInp.placeholder = "مثال: 01012345678";
    if (emailInp) emailInp.placeholder = "مثال: name@domain.com";
    if (instaInp) instaInp.placeholder = "اسم المستخدم أو الرابط";
    if (tiktokInp) tiktokInp.placeholder = "اسم المستخدم أو الرابط";
    if (fbInp) fbInp.placeholder = "اسم المستخدم أو رابط الصفحة";
    const arPh = {projectDescription:"مثال: عايز موقع يعرض المنيو ويستقبل طلبات واتساب", budgetRange:"مثال: 5000 جنيه", preferredColors:"مثال: أزرق وأبيض", targetAudience:"مثال: شباب، أصحاب أعمال", competitors:"مثال: منافس أ، منافس ب", existingWebsiteUrl:"مثال: https://mybrand.com"};
    Object.keys(arPh).forEach(id=>{ const el=document.getElementById(id); if(el) el.placeholder = arPh[id]; });
  } else {
    if (nameInp) nameInp.placeholder = "e.g. My Awesome Brand";
    if (phoneInp) phoneInp.placeholder = "e.g. 01012345678";
    if (emailInp) emailInp.placeholder = "e.g. name@domain.com";
    if (instaInp) instaInp.placeholder = "Instagram Username / URL";
    if (tiktokInp) tiktokInp.placeholder = "TikTok Username / URL";
    if (fbInp) fbInp.placeholder = "Facebook Profile / URL";
  }

  const prefillNoteEl = document.getElementById("prefillNote");
  if (prefillNoteEl) prefillNoteEl.textContent = I18N[lang].prefillNote;

  document.querySelectorAll(".lang-btn").forEach(b=>b.classList.toggle("active", b.dataset.lang===lang));
  
  // if quiz visible, redraw
  if (document.getElementById("view-quiz").classList.contains("active")) renderQuestion();
}
// ===== prefill from a shared link (./order.html?message=...) =====
// Only the description is ever taken from the URL, it is capped, and the form
// says out loud that the text came from a link - anyone can send one of these,
// so nothing may arrive looking like the customer wrote it themselves.
const PREFILL_MAX = 500;
(function prefillFromContact(){
  try{
    const p = new URLSearchParams(location.search);
    const message = (p.get("message")||"").trim().slice(0, PREFILL_MAX);
    const descEl = document.getElementById("projectDescription");
    if (!message || !descEl || descEl.value) return;
    descEl.value = message;
    const note = document.createElement("p");
    note.id = "prefillNote";
    note.style.cssText = "margin:6px 0 0; font-size:13px; line-height:1.6; opacity:.75;";
    note.textContent = (I18N[state.lang] || I18N.ar).prefillNote;
    descEl.parentNode.appendChild(note);
  }catch(err){}
})();

document.querySelectorAll(".lang-btn").forEach(b=>b.addEventListener("click",()=>setLang(b.dataset.lang)));

// ===== views =====
function show(id){
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  document.getElementById(id).classList.add("active");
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
  const pct = Math.round(((state.step+1)/state.total)*100);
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
    });
    optionsEl.appendChild(btn);
  });
  
  const has = q.multi 
    ? (selected && selected.length > 0) 
    : (selected !== null && selected !== undefined);
    
  continueBtn.disabled = !has;
  continueBtn.textContent = state.step === state.total-1 ? I18N[state.lang].continue : I18N[state.lang].continue;
  backBtn.disabled = state.step === 0;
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
  }
});

continueBtn.addEventListener("click",()=>{
  if (state.step < state.total - 1){ 
    state.step++; 
    renderQuestion(); 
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
  const typeText = QUESTIONS[state.lang][0].options[selectedTypeIndex];
  document.getElementById("bizType").value = typeText;
  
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
      let val;
      if (q.multi) {
        val = Array.isArray(a) ? a.map(i => q.options[i]) : [];
      } else {
        val = (a !== undefined && a !== null) ? q.options[a] : "";
      }
      return { question: q.title, answer: val };
    })
  };
  
  // Show loading
  runLoadingSteps(payload);
});


// The API is unreachable (static host, or the order store is not connected yet).
// Never leave the customer on a dead button: hand them WhatsApp with their answers filled in.
// Confirmation screen: the dashboard link is the only way back to the order, so show it and make it easy to keep.
function showOrderSaved(orderId, url, pickupCode) {
  const absolute = new URL(url, window.location.origin).href;
  const formView = document.getElementById("view-form");
  const inner = formView ? (formView.querySelector(".quiz-inner") || formView) : null;
  if (!inner) { window.location.href = url; return; }
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  formView.classList.add("active");
  inner.textContent = "";

  const title = document.createElement("h2");
  title.className = "q-title";
  title.style.marginBottom = "12px";
  title.textContent = "تم استلام طلبك";

  const desc = document.createElement("p");
  desc.className = "q-desc";
  desc.style.marginBottom = "18px";
  desc.textContent = "احفظ اللينك ده. هو الطريقة الوحيدة اللي ترجع بيها لطلبك وتشوف ردنا عليه، ولو قفلت الصفحة من غير ما تحفظه مش هتلاقيه تاني.";

  const codeLine = document.createElement("p");
  codeLine.style.margin = "0 0 10px";
  codeLine.style.fontWeight = "600";
  codeLine.textContent = pickupCode ? ("كود الاستلام: " + String(pickupCode)) : "";
  if (!pickupCode) codeLine.style.display = "none";

  const idLine = document.createElement("p");
  idLine.style.margin = "0 0 10px";
  idLine.style.fontWeight = "600";
  idLine.textContent = "رقم الطلب: " + String(orderId || "");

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
  copyBtn.className = "btn-primary";
  copyBtn.style.marginBottom = "12px";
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
  waBtn.style.marginInlineEnd = "10px";
  waBtn.style.borderRadius = "12px";
  waBtn.style.border = "1px solid #241d19";
  waBtn.style.color = "#241d19";
  waBtn.style.fontWeight = "600";
  waBtn.style.textDecoration = "none";

  const openBtn = document.createElement("a");
  openBtn.setAttribute("href", url);
  openBtn.textContent = "افتح لوحة الطلب";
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
  inner.appendChild(idLabelWrap(idLine));
  inner.appendChild(codeLine);
  inner.appendChild(linkInput);
  inner.appendChild(copyBtn);
  inner.appendChild(row);
}

function idLabelWrap(node) {
  const box = document.createElement("div");
  box.appendChild(node);
  return box;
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
    '<h2 class="q-title" style="margin-bottom:12px;">ابعتلنا طلبك على واتساب</h2>' +
    '<p class="q-desc" style="margin-bottom:18px;">الاستقبال الأونلاين مش شغّال دلوقتي، وبياناتك اللي كتبتها مش محفوظة عندنا. دوس الزرار وابعتلنا نفس التفاصيل زي ما كتبتها على واتساب وهنرد عليك فوراً.</p>' +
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
  
  const hasWebsiteCheckbox = document.getElementById("hasExistingWebsite");
  const websiteUrlContainer = document.getElementById("existingWebsiteUrlContainer");
  if (hasWebsiteCheckbox && websiteUrlContainer) {
    hasWebsiteCheckbox.addEventListener("change", () => {
      websiteUrlContainer.style.display = hasWebsiteCheckbox.checked ? "block" : "none";
    });
  }

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
});
