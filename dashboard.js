// ===== translations =====
const I18N = {
  en: {
    dashboardTitle: "Business Analysis - Dashboard",
    backToHomeText: "Home",
    statusTitle: "Current Order Status",
    liveUpdates: "Live Updates",
    businessDetails: "Business Details",
    lblBizName: "Name",
    lblBizType: "Type",
    lblPhone: "Phone",
    lblEmail: "Email",
    lblSocials: "Social Media",
    businessScore: "Business Score",
    growthPotential: "Growth Potential",
    aiRecommendation: "AI Recommendation Strategy",
    keyFeatures: "Recommended Technical Features:",
    swotTitle: "Project SWOT Analysis",
    swotStrengths: "Strengths",
    swotWeaknesses: "Weaknesses",
    swotOpportunities: "Opportunities",
    swotThreats: "Threats",
    actionPlan: "Roadmap (30 Days)",
    marketingPlan: "Marketing & Growth Tactics",
    seoTips: "SEO & Performance Checklist",
    status_pending: "Pending",
    desc_pending: "Your order is currently under review by our team. Updates will appear here in real-time.",
    status_approved: "Approved",
    desc_approved: "Congratulations! Your order has been approved. Our team is now working on your implementation.",
    status_rejected: "Rejected",
    desc_rejected: "This order has been rejected. Please check your phone or email for details or reach out to support.",
    status_suspended: "On Hold",
    desc_suspended: "This order is currently suspended/on hold. We might need extra details to proceed.",
    status_analyzed: "Analyzed",
    desc_analyzed: "The analysis is ready. The score, the plan and the recommendations are below.",
    status_pending_analysis: "Analyzing",
    desc_pending_analysis: "Your order arrived and the analysis is running. Results appear here as soon as they are ready.",
    // New specs translations
    lblProjectDesc: "Project Description",
    lblBudgetRange: "Budget",
    lblPreferredColors: "Preferred Colors",
    lblTargetAudience: "Target Audience",
    lblCompetitors: "Competitors",
    lblHasWebsite: "Current Website",
    costDevDetails: "Implementation & Cost details",
    lblDeveloper: "Assigned Developer",
    lblCost: "Total Cost",
    lblPaymentStatus: "Payment Status",
    errOrderNotFound: "Order Not Found",
    errOrderNotFoundDesc: "Sorry, this order is not available in the system or has been deleted by administration.",
    optNoWebsite: "None",
    pay_unpaid: "❌ Unpaid / العربون مستحق",
    pay_paid: "✅ Paid"
  },
  ar: {
    dashboardTitle: "تحليل النشاط التجاري - لوحة التحكم",
    backToHomeText: "الرئيسية",
    statusTitle: "حالة الطلب الحالية",
    liveUpdates: "تحديث مباشر",
    businessDetails: "تفاصيل النشاط",
    lblBizName: "اسم النشاط",
    lblBizType: "نوع النشاط",
    lblPhone: "رقم الهاتف",
    lblEmail: "البريد الإلكتروني",
    lblSocials: "وسائل التواصل",
    businessScore: "تقييم النشاط التجاري",
    growthPotential: "إمكانية النمو",
    aiRecommendation: "توصية الذكاء الاصطناعي",
    keyFeatures: "الميزات التقنية المقترحة:",
    swotTitle: "تحليل SWOT للمشروع",
    swotStrengths: "نقاط القوة",
    swotWeaknesses: "نقاط الضعف",
    swotOpportunities: "الفرص المتاحة",
    swotThreats: "التهديدات والمخاطر",
    actionPlan: "خارطة الطريق التنفيذية (30 يوماً)",
    marketingPlan: "أفكار تسويق وجذب العملاء",
    seoTips: "توصيات تحسين محركات البحث والسرعة (SEO)",
    status_pending: "قيد الانتظار",
    desc_pending: "طلبك قيد المراجعة حالياً من قبل فريق العمل. يمكنك متابعة التحديثات هنا فوراً.",
    status_approved: "تم تأكيد الطلب",
    desc_approved: "تهانينا! تم تأكيد طلبك والبدء في التنفيذ. فريقنا بدأ العمل على مشروعك وسنتصل بك قريباً.",
    status_rejected: "تم رفض الطلب",
    desc_rejected: "تم رفض هذا الطلب. يرجى مراجعة بريدك الإلكتروني أو الاتصال بالدعم لمعرفة الأسباب.",
    status_suspended: "معلق مؤقتاً",
    desc_suspended: "تم تعليق طلبك مؤقتاً. ربما نحتاج إلى معلومات إضافية لتفعيل الطلب.",
    status_analyzed: "تم التحليل",
    desc_analyzed: "التحليل جاهز. التقييم والخطة والتوصيات ظاهرة تحت.",
    status_pending_analysis: "جاري التحليل",
    desc_pending_analysis: "طلبك وصل والتحليل شغال. النتايج هتظهر هنا أول ما تخلص.",
    // New specs translations
    lblProjectDesc: "وصف المشروع",
    lblBudgetRange: "الميزانية",
    lblPreferredColors: "الألوان المفضلة",
    lblTargetAudience: "الجمهور المستهدف",
    lblCompetitors: "المنافسين",
    lblHasWebsite: "الموقع الحالي",
    costDevDetails: "تفاصيل التنفيذ والتكلفة",
    lblDeveloper: "المطور المسؤول",
    lblCost: "التكلفة الإجمالية",
    lblPaymentStatus: "حالة الدفع",
    errOrderNotFound: "الطلب غير متوفر",
    errOrderNotFoundDesc: "عذراً، هذا الطلب غير موجود في النظام أو تم حذفه نهائياً من قبل الإدارة.",
    optNoWebsite: "لا يوجد",
    pay_unpaid: "❌ لم يتم دفع العربون",
    pay_paid: "✅ تم تأكيد الدفع والبدء بالعمل"
  }
};

// State
let currentLang = "ar";
let orderId = null;
let orderData = null;

// Parse URL Param
let accessToken = "";

function getOrderIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("order") || params.get("id");
}

// Switch Language
function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  
  // Update translation keys
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.getAttribute("data-i18n");
    if (I18N[lang][k] !== undefined) el.textContent = I18N[lang][k];
    // (status widget is re-rendered below from live order data)
  });
  if (typeof orderData !== "undefined" && orderData && orderData.status && typeof updateStatusWidget === "function") {
    updateStatusWidget(orderData.status);
  }
  
  document.getElementById("btnEn").classList.toggle("active", lang === "en");
  document.getElementById("btnAr").classList.toggle("active", lang === "ar");
  
  // Re-render components with translated content
  if (orderData) {
    renderOrderInfo();
    renderAnalysisData();
  }
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Theme Toggle (Light / Dark)
function initTheme() {
  const themeToggle = document.getElementById("themeToggle");
  const storedTheme = localStorage.getItem("theme") || "light"; // dark only restyles the cards, so light is the safe default
  
  if (storedTheme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
  
  themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.classList.contains("dark");
    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    }
  });
}


// Fetch Order Data from server
async function fetchOrder() {
  if (!orderId) return;
  try {
    const qs = accessToken ? `?t=${encodeURIComponent(accessToken)}` : "";
    const res = await fetch(`/api/order/${encodeURIComponent(orderId)}${qs}`, { credentials: "same-origin" });
    const mainEl = document.querySelector("main.dash-container");
    const errorEl = document.getElementById("errorView");
    
    if (res.status === 200) {
      const data = await res.json();
      if (data.ok) {
        orderData = data.order;
        updateStatusWidget(orderData.status);
        
        // Show main grid, hide error
        if (mainEl) mainEl.style.display = "";
        if (errorEl) errorEl.style.display = "none";

        // Only render the static data once on load, to prevent layout flashing
        const infoName = document.getElementById("infoName");
        if (!infoName || !infoName.textContent || infoName.textContent === "-") {
          renderOrderInfo();
          renderAnalysisData();
        } else {
          // Keep updating Cost, Dev, and Payment Status dynamically
          document.getElementById("infoDeveloper").textContent = orderData.developer || "-";
          document.getElementById("infoCost").textContent = orderData.cost || "-";
          
          const payEl = document.getElementById("infoPaymentStatus");
          if (orderData.payment_status === "paid") {
            payEl.textContent = I18N[currentLang].pay_paid;
            payEl.style.color = "hsl(var(--status-approved-fg))";
          } else {
            payEl.textContent = I18N[currentLang].pay_unpaid;
            payEl.style.color = "hsl(var(--status-rejected-fg))";
          }
        }
      } else {
        // API returned ok: false
        if (mainEl) mainEl.style.display = "none";
        if (errorEl) { errorEl.style.display = "flex"; }
        if (typeof lucide !== "undefined") lucide.createIcons();
      }
    } else if (res.status === 404) {
      const gate = document.getElementById("authGate");
      const session = await fetch("/api/admin/session", { credentials: "same-origin" }).then((r) => r.json()).catch(() => ({}));
      if (gate && !session.authenticated) {
        if (mainEl) mainEl.style.display = "none";
        if (errorEl) errorEl.style.display = "none";
        gate.style.display = "block";
        const desc = document.getElementById("gateDesc");
        if (desc) desc.textContent = "اللينك مش صالح أو الطلب اتحذف. لو انت المسؤول، ادخل كلمة المرور.";
      } else {
        if (mainEl) mainEl.style.display = "none";
        if (errorEl) { errorEl.style.display = "flex"; }
      }
    } else {
      if (mainEl) mainEl.style.display = "none";
      if (errorEl) { errorEl.style.display = "flex"; }
      if (typeof lucide !== "undefined") lucide.createIcons();
    }
  } catch (err) {
    console.error("Error fetching order status:", err);
  }
}

// Update the Status Widget dynamically
function updateStatusWidget(status) {
  const badge = document.getElementById("statusBadge");
  const statusTxt = document.getElementById("statusText");
  const statusDesc = document.getElementById("statusDesc");
  const statusIcon = document.getElementById("statusIcon");
  
  badge.className = `status-badge ${status}`;
  
  // Set Vector Icon
  let iconName = "clock";
  if (status === "approved") iconName = "check-circle-2";
  else if (status === "rejected") iconName = "x-circle";
  else if (status === "suspended") iconName = "pause-circle";
  
  if (statusIcon) {
    statusIcon.innerHTML = `<i data-lucide="${iconName}" style="width: 18px; height: 18px;"></i>`;
  }
  
  // Set Text & Description from language bundle
  statusTxt.textContent = I18N[currentLang][`status_${status}`] || status;
  statusDesc.textContent = I18N[currentLang][`desc_${status}`] || "";
  
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Render business info
function renderOrderInfo() {
  if (!orderData) return;
  
  document.getElementById("infoName").textContent = orderData.business_name;
  
  // Type translation if available in options mapping
  document.getElementById("infoType").textContent = ({
    "Restaurant": "مطعم", "Fashion": "أزياء", "Clinic": "عيادة",
    "Corporate": "شركة", "Startup": "ناشئة", "Other": "آخر"
  })[orderData.business_type] || orderData.business_type;
  document.getElementById("infoPhone").textContent = orderData.phone;
  document.getElementById("infoEmail").textContent = orderData.email || "-";
  
  // Social links formatting
  const socials = orderData.socials || {};
  const socContainer = document.getElementById("infoSocials");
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
    if (!socContainer.childNodes.length) {
      const dash = document.createElement("span");
      dash.style.color = "var(--muted-foreground)";
      dash.textContent = "-";
      socContainer.appendChild(dash);
    }
  }

  // Populate new details
  document.getElementById("infoProjectDesc").textContent = orderData.project_description || "-";
  document.getElementById("infoBudget").textContent = orderData.budget_range || "-";
  document.getElementById("infoColors").textContent = orderData.preferred_colors || "-";
  document.getElementById("infoAudience").textContent = orderData.target_audience || "-";
  document.getElementById("infoCompetitors").textContent = orderData.competitors || "-";
  
  const webEl = document.getElementById("infoWebsite");
  if (orderData.has_existing_website && orderData.existing_website_url) {
    const siteUrl = safeHttpUrl(orderData.existing_website_url, "https://");
    webEl.textContent = "";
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
  } else {
    webEl.textContent = I18N[currentLang].optNoWebsite;
  }

  // Cost, dev, payment
  document.getElementById("infoDeveloper").textContent = orderData.developer || "-";
  document.getElementById("infoCost").textContent = orderData.cost || "-";
  
  const payEl = document.getElementById("infoPaymentStatus");
  if (orderData.payment_status === "paid") {
    payEl.textContent = I18N[currentLang].pay_paid;
    payEl.style.color = "hsl(var(--status-approved-fg))";
  } else {
    payEl.textContent = I18N[currentLang].pay_unpaid;
    payEl.style.color = "hsl(var(--status-rejected-fg))";
  }
}

// Render AI Analysis charts and strategies
function renderAnalysisData() {
  if (!orderData) return;

  // No analysis written yet: show the state, never canned content.
  if (!orderData.analysis) {
    const stale = document.getElementById("analysisPendingNotice");
    if (stale) stale.remove();
    const el = document.createElement("div");
    el.id = "analysisPendingNotice";
    el.setAttribute("dir", currentLang === "ar" ? "rtl" : "ltr");
    el.style.cssText = "margin:24px auto;max-width:720px;padding:18px 22px;border:1px solid hsl(var(--border));border-radius:14px;background:hsl(var(--card));color:hsl(var(--foreground));font-size:15px;line-height:1.7;text-align:center";
    el.textContent = currentLang === "ar"
      ? "طلبك وصلنا. التحليل قيد الإعداد وهيتحدّث في نفس الصفحة أول ما يخلص — مفيش حاجة محتاجة تعملها."
      : "We received your order. Your analysis is being prepared and this page will update as soon as it is ready.";
    const host = document.querySelector("main") || document.body;
    host.insertBefore(el, host.firstChild);
    const titleEl = document.getElementById("brandTitle");
    if (titleEl) titleEl.textContent = orderData.business_name || "";
    return;
  }

  const analysis = orderData.analysis;
  
  // Brand title
  document.getElementById("brandTitle").textContent = `${orderData.business_name || ""} - AI Dashboard`;
  
  // Metrics progress bar animation
  const score = analysis.score || 75;
  const growth = analysis.growth_potential || 75;
  
  document.getElementById("valScore").textContent = `${score}/100`;
  document.getElementById("scoreBar").style.width = `${score}%`;
  
  document.getElementById("valGrowth").textContent = `${growth}%`;
  document.getElementById("growthBar").style.width = `${growth}%`;
  
  // Solution Header & Summary
  const solText = orderData.business_type === "Restaurant" || orderData.business_type === "مطعم"
    ? (currentLang === "ar" ? "منصة طلبات أونلاين ذكية ونظام توصيل مباشر" : "Direct-to-consumer smart ordering platform")
    : (currentLang === "ar" ? "منصة نمو رقمي وتجربة عملاء مخصصة" : "Automated digital growth platform");
  
  document.getElementById("solutionTitle").textContent = solText;
  
  const summaryText = (analysis.ai_summary && analysis.ai_summary[currentLang]) ? analysis.ai_summary[currentLang] : (analysis.ai_summary || "-");
  document.getElementById("aiSummary").textContent = summaryText;
  
  // Key Features
  const featsList = document.getElementById("featuresList");
  featsList.innerHTML = "";
  
  // Let's get specific features based on type
  let typeFeats = ["High speed performance", "SEO optimization", "Mobile responsive design", "Analytics integration"];
  if (orderData.business_type === "Restaurant" || orderData.business_type === "مطعم") {
    typeFeats = currentLang === "ar" 
      ? ["منصة طلبات سريعة للجوال", "تكامل مع خرائط جوجل", "برنامج ولاء ونقاط تلقائي", "إدارة وتعديل القائمة الرقمية"]
      : ["Mobile Fast Ordering", "Google Map Optimization", "Loyalty Point Engine", "Digital Menu Manager"];
  } else if (orderData.business_type === "Fashion" || orderData.business_type === "أزياء") {
    typeFeats = currentLang === "ar"
      ? ["معرض منتجات ذكي", "أتمتة سلات الشراء المتروكة", "كوبونات خصم تفاعلية", "تكامل مع انستغرام وشوب"]
      : ["Smart Product Showcase", "Abandoned Cart Automation", "Interactive Coupons", "Instagram Feed Sync"];
  } else if (orderData.business_type === "Clinic" || orderData.business_type === "عيادة") {
    typeFeats = currentLang === "ar"
      ? ["نظام حجز مواعيد فوري", "تذكير بالواتساب وتأكيد تلقائي", "ملف تعريفي كامل للأطباء", "قسم مراجعات وتقييمات للمرضى"]
      : ["Instant Booking Portal", "WhatsApp Auto-Reminders", "Doctor Profiles", "Patient Review Section"];
  } else {
    typeFeats = currentLang === "ar"
      ? ["صفحة هبوط عالية التحويل", "نظام أتمتة جمع البيانات", "تكامل مع نظام CRM", "تحليلات متقدمة لمصادر الزوار"]
      : ["High-Conversion Landing", "Lead Automation Flow", "CRM Integrations", "Traffic Source Analytics"];
  }
  
  typeFeats.forEach(f => {
    const li = document.createElement("li");
    li.textContent = f;
    featsList.appendChild(li);
  });
  
  // SWOT List
  const swot = (analysis.swot && analysis.swot[currentLang]) ? analysis.swot[currentLang] : { strengths: [], weaknesses: [], opportunities: [], threats: [] };
  populateList("swotStrengthsList", swot.strengths || []);
  populateList("swotWeaknessesList", swot.weaknesses || []);
  populateList("swotOpportunitiesList", swot.opportunities || []);
  populateList("swotThreatsList", swot.threats || []);
  
  // Action Roadmap
  const roadmap = (analysis.action_plan && analysis.action_plan[currentLang]) ? analysis.action_plan[currentLang] : [];
  const roadmapContainer = document.getElementById("actionPlanList");
  roadmapContainer.innerHTML = "";
  
  if (Array.isArray(roadmap)) {
    roadmap.forEach((step, idx) => {
      const title = step.split(" - ")[0] || `Step ${idx+1}`;
      const desc = step.split(" - ")[1] || step;
      
      const item = document.createElement("div");
      item.className = "roadmap-item";
      const dot = document.createElement("div");
      dot.className = "roadmap-dot";
      const titleEl = document.createElement("div");
      titleEl.className = "roadmap-title";
      titleEl.textContent = title;
      const descEl = document.createElement("div");
      descEl.className = "roadmap-desc";
      descEl.textContent = desc;
      item.appendChild(dot);
      item.appendChild(titleEl);
      item.appendChild(descEl);
      roadmapContainer.appendChild(item);
    });
  }
  
  // Marketing & SEO
  const marketing = (analysis.marketing_plan && analysis.marketing_plan[currentLang]) ? analysis.marketing_plan[currentLang] : [];
  const seo = (analysis.seo_tips && analysis.seo_tips[currentLang]) ? analysis.seo_tips[currentLang] : [];
  populateList("marketingPlanList", Array.isArray(marketing) ? marketing : []);
  populateList("seoTipsList", Array.isArray(seo) ? seo : []);
  
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Customer-supplied values must never be parsed as markup: build nodes and set text.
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
  const ul = document.getElementById(elementId);
  ul.textContent = "";
  itemsArray.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    ul.appendChild(li);
  });
}

// Initialize Dashboard
document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  orderId = getOrderIdFromUrl();
  accessToken = params.get("t") || "";

  initTheme();
  setLanguage("ar"); // Default to Arabic

  const gate = document.getElementById("authGate");
  const mainEl = document.querySelector("main.dash-container");
  const errorEl = document.getElementById("errorView");

  function showGate(withIndex) {
    if (mainEl) mainEl.style.display = "none";
    if (errorEl) errorEl.style.display = "none";
    if (gate) gate.style.display = "block";
    const idx = document.getElementById("adminIndex");
    if (idx) idx.style.display = withIndex ? "block" : "none";
    const desc = document.getElementById("gateDesc");
    if (desc) desc.textContent = withIndex ? "انت مسجل دخول كمسؤول." : "ادخل كلمة المرور لعرض الطلبات.";
  }

  function showDashboard() {
    if (gate) gate.style.display = "none";
    if (mainEl) mainEl.style.display = "";
    if (errorEl) errorEl.style.display = "none";
  }

  function showNotFound() {
    if (gate) gate.style.display = "none";
    if (mainEl) mainEl.style.display = "none";
    if (errorEl) errorEl.style.display = "flex";
  }

  async function loadAdminIndex() {
    const list = document.getElementById("adminOrderList");
    if (!list) return;
    list.innerHTML = "";
    try {
      const res = await fetch("/api/admin/orders", { credentials: "same-origin" });
      if (!res.ok) return;
      const data = await res.json();
      (data.orders || []).forEach((row) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `/dashboard.html?order=${encodeURIComponent(row.id)}`;
        a.style.cssText = "display:block; padding:10px 12px; border:1px solid #d0cac3; border-radius:10px; text-decoration:none; color:#2b211c; font-size:14px;";
        a.textContent = `${row.business_name || row.id} — ${row.status || ""} (${row.created_at || ""})`;
        li.appendChild(a);
        list.appendChild(li);
      });
      if (!list.children.length) {
        const li = document.createElement("li");
        li.textContent = "لا توجد طلبات بعد.";
        li.style.cssText = "color:#62584f; font-size:14px;";
        list.appendChild(li);
      }
    } catch (err) {
      console.error("admin index failed", err);
    }
  }

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("loginError");
      const password = document.getElementById("loginPassword").value;
      if (errEl) errEl.style.display = "none";
      try {
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          if (errEl) { errEl.textContent = data.error || "كلمة المرور غير صحيحة"; errEl.style.display = "block"; }
          return;
        }
        document.getElementById("loginPassword").value = "";
        if (orderId) { showDashboard(); fetchOrder(); } else { showGate(true); loadAdminIndex(); }
      } catch (err) {
        if (errEl) { errEl.textContent = "تعذر الاتصال. حاول تاني."; errEl.style.display = "block"; }
      }
    });
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" });
      window.location.href = "/";
    });
  }

  if (!orderId) {
    fetch("/api/admin/session", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data) => {
        if (data.authenticated) { showGate(true); loadAdminIndex(); }
        else { showGate(false); }
      })
      .catch(() => showGate(false));
    return;
  }

  showDashboard();
  fetchOrder();

  // Poll order status every 2 seconds (dynamic updates)
  setInterval(fetchOrder, 2000);
  
  // Language button event listeners
  document.getElementById("btnEn").addEventListener("click", () => setLanguage("en"));
  document.getElementById("btnAr").addEventListener("click", () => setLanguage("ar"));
  
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
});
