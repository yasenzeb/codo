// codo admin: order inbox. Reads /api/admin/orders and /api/admin/orders/<id>.
const $ = (id) => document.getElementById(id);
const views = ["loginView", "listView", "detailView", "errorView"];
function show(name) { views.forEach(v => { const el = $(v); if (el) el.hidden = v !== name; }); }

const STATUS_AR = {
  pending_analysis: "جاري التحليل",
  analyzed: "تم التحليل",
  pending: "قيد الانتظار",
  approved: "مقبول",
  rejected: "مرفوض",
  suspended: "موقوف",
};
const stateOf = (row) => (row.status === "analyzed" || row.has_analysis ? "analyzed" : (row.status || "pending_analysis"));
const label = (row) => STATUS_AR[row.status] || STATUS_AR[stateOf(row)] || row.status || "—";

// ---- Cairo time, phone links, Arabic labels -------------------------------------------
// Every timestamp the API returns is UTC ("YYYY-MM-DD HH:MM:SS"); the chat already shows
// Cairo time, so the table and the detail head do too.
function cairoStamp(value) {
  const match = /(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(value || ""));
  if (!match) return String(value || "—");
  const when = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3], +match[4], +match[5]));
  if (Number.isNaN(when.getTime())) return String(value || "—");
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo", day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: false,
    }).format(when).replace(",", "");
  } catch (err) {
    return String(value || "—");
  }
}

function phoneIntl(phone) {
  const digits = String(phone || "").replace(/[^\d+]/g, "").replace(/^\+/, "");
  if (!digits) return "";
  if (digits.startsWith("20")) return digits;
  if (digits.startsWith("0")) return "20" + digits.slice(1);
  return digits;
}

function waHref(phone, text) {
  const n = phoneIntl(phone);
  if (!n) return "";
  return "https://wa.me/" + n + (text ? "?text=" + encodeURIComponent(text) : "");
}

function telHref(phone) {
  const n = String(phone || "").replace(/[^\d+]/g, "");
  return n ? "tel:" + n : "";
}

// The reply typed into the dashboard only lands on the customer's own page; these two
// buttons are the way it actually reaches him.
function contactButtons(phone, text, big) {
  const box = document.createElement("div");
  box.className = "dash-contact" + (big ? " dash-contact-lg" : "");
  const wa = waHref(phone, text);
  if (wa) {
    const a = document.createElement("a");
    a.className = "dash-contact-btn is-wa";
    a.href = wa;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = big ? "كلّمه واتساب" : "واتساب";
    a.title = "افتح واتساب وابعت للعميل";
    a.addEventListener("click", (ev) => ev.stopPropagation());
    box.appendChild(a);
  }
  const tel = telHref(phone);
  if (tel) {
    const a = document.createElement("a");
    a.className = "dash-contact-btn";
    a.href = tel;
    a.textContent = big ? "اتصل " + (phone || "") : "اتصال";
    a.addEventListener("click", (ev) => ev.stopPropagation());
    box.appendChild(a);
  }
  return box;
}

const PAYMENT_AR = { unpaid: "لسه ما دفعش", paid: "مدفوع", refunded: "اترجعت", pending: "قيد الدفع" };
function paymentLabel(value) {
  const key = String(value || "").toLowerCase();
  return PAYMENT_AR[key] || (value ? String(value) : "—");
}

// The order page sends its questions in English; this inbox is Arabic.
const QUESTION_AR = {
  "What type of business are you?": "نوع النشاط",
  "Where do your customers come from?": "عملاؤك بيجوك منين؟",
  "What is your biggest challenge?": "أكبر مشكلة عندك",
  "When do you want to launch?": "عايز تنزّل الشغل إمتى؟",
  "Where are you in the process?": "واقف فين دلوقتي؟",
  "What budget are you working with?": "الميزانية",
  "الباقة": "الباقة",
};
function questionLabel(value) {
  const text = String(value || "").trim();
  if (!text) return "سؤال";
  return QUESTION_AR[text] || text.replace(/\s*\?+\s*$/, "") || "سؤال";
}
// The order page sends its option labels in English; this inbox is Arabic.
const ANSWER_AR = {
  "Restaurant": "مطعم", "Fashion": "ملابس وأزياء", "Clinic": "عيادة", "Corporate": "شركة",
  "Startup": "مشروع جديد", "Other": "حاجة تانية",
  "Instagram": "انستجرام", "Facebook": "فيسبوك", "TikTok": "تيك توك", "WhatsApp": "واتساب",
  "Google": "جوجل", "Offline": "من غير نت",
  "Sales & Revenue": "البيع والإيراد", "Brand Image": "شكل البراند", "Customer Trust": "ثقة العملاء",
  "Manual Processes": "شغل يدوي كتير", "Outdated Website": "موقع قديم",
  "ASAP": "بأسرع وقت", "Within 2 weeks": "في خلال أسبوعين", "Within a month": "في خلال شهر",
  "Flexible timeline": "مش مستعجل",
  "Just researching": "لسه بدور", "Ready to start soon": "جاهز أبدأ قريب",
  "Need a proposal today": "محتاج عرض سعر النهاردة",
  "Quick purchase": "شراء سريع",
  "Less than 800 EGP": "أقل من 800 جنيه", "800 to 1,500 EGP": "من 800 لـ 1500",
  "1,500 to 3,000 EGP": "من 1500 لـ 3000", "More than 3,000 EGP": "أكتر من 3000",
};

function answerText(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean).map((x) => ANSWER_AR[x] || x).join("، ");
  }
  let text = String(value == null ? "" : value).trim();
  // Orders placed before the list fix stored the raw repr: ['WhatsApp', 'TikTok'].
  const repr = /^\[(.*)\]$/.exec(text);
  if (repr) {
    text = repr[1].split(",")
      .map((x) => x.trim().replace(/^['"]|['"]$/g, ""))
      .filter(Boolean)
      .join("، ");
  }
  return text.split("، ").map((x) => ANSWER_AR[x] || x).join("، ");
}

function messageCell(row) {
  const td = document.createElement("td");
  td.className = "dash-msgcell";
  const chat = row.chat || null;
  if (!chat || !chat.count) {
    const none = document.createElement("span");
    none.className = "dash-msg-none";
    none.textContent = "مفيش رسايل";
    td.appendChild(none);
    return td;
  }
  const pending = Number(chat.pending || 0);
  const who = document.createElement("span");
  who.className = "dash-msg-who" + (pending ? " is-pending" : "");
  who.textContent = pending ? "محتاج ردك" : (chat.last_from === "codo" ? "آخر رد منك" : "آخر رسالة");
  td.appendChild(who);
  const text = document.createElement("span");
  text.className = "dash-msg-text";
  text.textContent = String(chat.last_text || "").slice(0, 70);
  td.appendChild(text);
  if (pending) {
    const badge = document.createElement("span");
    badge.className = "dash-unread";
    badge.textContent = String(pending);
    badge.title = pending + " رسالة من العميل مستنية ردك";
    td.appendChild(badge);
  }
  return td;
}

let currentOrder = null;


async function api(path, opts) {
  const res = await fetch(path, Object.assign({ credentials: "same-origin" }, opts || {}));
  let body = {};
  try { body = await res.json(); } catch (e) {}
  return { ok: res.ok, status: res.status, body };
}

async function boot() {
  const s = await api("/api/admin/session");
  if (s.body && s.body.configured === false) {
    $("loginError").textContent = "الدخول مش متظبط على السيرفر. محتاج إعداد كلمة المرور.";
    $("loginError").hidden = false;
    return show("loginView");
  }
  if (s.ok && s.body && s.body.authenticated === true) {
    loadOrders().then(startAutoRefresh);
    return;
  }
  show("loginView");
}

async function loadOrders() {
  const r = await api("/api/admin/orders");
  if (r.status === 401 || r.status === 403) return show("loginView");
  if (!r.ok || !r.body.ok) return fail("مش قادر أجيب الطلبات. جرّب تحديث الصفحة.");
  loadVisits();
  const rows = (r.body.orders || []).slice();
  // A customer waiting for an answer is the only row that matters, so it goes first.
  rows.sort((a, b) => {
    const pa = Number((a.chat && a.chat.pending) || 0) > 0 ? 1 : 0;
    const pb = Number((b.chat && b.chat.pending) || 0) > 0 ? 1 : 0;
    if (pa !== pb) return pb - pa;
    return String(b.created_at || "").localeCompare(String(a.created_at || ""));
  });
  $("ordersCount").textContent = String(rows.length);
  const waiting = rows.filter((row) => Number((row.chat && row.chat.pending) || 0) > 0).length;
  const counter = $("pendingCount");
  if (counter) {
    counter.textContent = waiting ? waiting + " محتاج ردك" : "";
    counter.hidden = !waiting;
  }
  const body = $("ordersBody");
  body.innerHTML = "";
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    tr.dataset.id = row.id;
    if (Number((row.chat && row.chat.pending) || 0) > 0) tr.classList.add("is-pending");

    const name = document.createElement("td");
    const strong = document.createElement("span");
    strong.className = "dash-name";
    strong.textContent = row.business_name || row.id;
    name.appendChild(strong);
    if (row.email) {
      const sub = document.createElement("span");
      sub.className = "dash-sub";
      sub.textContent = row.email;
      name.appendChild(sub);
    }
    const type = document.createElement("td");
    type.textContent = ANSWER_AR[row.business_type] || row.business_type || "—";

    const phone = document.createElement("td");
    phone.className = "dash-phonecell";
    const num = document.createElement("span");
    num.className = "dash-phone";
    num.dir = "ltr";
    num.textContent = row.phone || "—";
    phone.appendChild(num);
    if (row.phone) phone.appendChild(contactButtons(row.phone, "أهلاً " + (row.business_name || "") + "، بخصوص طلبك في codo:"));

    const msg = messageCell(row);
    const date = document.createElement("td");
    date.dir = "ltr";
    date.className = "dash-date";
    date.textContent = cairoStamp(row.created_at);

    const analysis = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = "dash-pill";
    pill.dataset.state = stateOf(row);
    pill.textContent = row.has_analysis ? "جاهز" : "لسه";
    analysis.appendChild(pill);

    const status = document.createElement("td");
    const sp = document.createElement("span");
    sp.className = "dash-pill";
    sp.dataset.state = stateOf(row);
    sp.textContent = label(row);
    status.appendChild(sp);

    [name, type, phone, msg, date, analysis, status].forEach((td) => tr.appendChild(td));
    tr.addEventListener("click", () => openOrder(row.id));
    body.appendChild(tr);
  });
  $("ordersEmpty").hidden = rows.length > 0;
  show("listView");
}

// The inbox checks itself every few seconds: an order that just wrote does not wait for
// someone to press تحديث.
let refreshTimer = null;
function startAutoRefresh() {
  if (refreshTimer) clearInterval(refreshTimer);
  refreshTimer = setInterval(() => {
    if (document.visibilityState !== "visible") return;
    if ($("listView").hidden) return;
    const active = document.activeElement;
    if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return;
    loadOrders();
  }, 12000);
}

function fail(msg) { $("errorText").textContent = msg; show("errorView"); }

function fact(dl, k, v) {
  if (v === undefined || v === null || v === "") return;
  const dt = document.createElement("dt"); dt.textContent = k;
  const dd = document.createElement("dd"); dd.textContent = v;
  dl.appendChild(dt); dl.appendChild(dd);
}

function listBlock(parent, title, items) {
  if (!items || !items.length) return;
  const box = document.createElement("div");
  const h = document.createElement("h3"); h.textContent = title;
  const ul = document.createElement("ul");
  items.forEach((t) => { const li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
  box.appendChild(h); box.appendChild(ul); parent.appendChild(box);
}

function renderAnalysis(order) {
  const pending = $("analysisPending"), bodyEl = $("analysisBody");
  const a = order.analysis;
  if (!a) {
    const draft = order.analysis_draft;
    if (!draft) {
      pending.hidden = false; bodyEl.hidden = true; bodyEl.innerHTML = "";
      return;
    }
    // The draft is his to edit and approve. Until he approves, the customer sees nothing.
    pending.hidden = true; bodyEl.hidden = false; bodyEl.innerHTML = "";
    const h = document.createElement("h2"); h.className = "dash-h2"; h.textContent = "مسودة التحليل — العميل مش شايفها";
    const note = document.createElement("p"); note.className = "dash-body";
    note.textContent = "عدّل الملخص وظبط الرقمين، وبعدها اعتمد. الاعتماد بس هو اللي يخلي التحليل يظهر للعميل.";
    bodyEl.appendChild(h); bodyEl.appendChild(note);

    const grid = document.createElement("div"); grid.className = "dash-metrics";
    const numField = (id, label, value) => {
      const wrap = document.createElement("div"); wrap.className = "dash-metric";
      const lab = document.createElement("span"); lab.textContent = label;
      const inp = document.createElement("input");
      inp.id = id; inp.type = "number"; inp.min = "0"; inp.max = "100"; inp.step = "1";
      inp.value = value === undefined || value === null ? "50" : String(value);
      inp.style.cssText = "width:84px; padding:6px 8px; border:1px solid #d0cac3; border-radius:8px; font-family:inherit; font-size:15px;";
      wrap.appendChild(lab); wrap.appendChild(inp); grid.appendChild(wrap);
    };
    numField("draftScore", "التقييم", draft.score);
    numField("draftGrowth", "إمكانية النمو", draft.growth_potential);
    bodyEl.appendChild(grid);

    const sum = draft.ai_summary && typeof draft.ai_summary === "object" ? (draft.ai_summary.ar || draft.ai_summary.en || "") : (draft.ai_summary || "");
    const ta = document.createElement("textarea");
    ta.id = "draftSummary";
    ta.value = sum;
    ta.rows = 6;
    ta.style.cssText = "width:100%; margin-top:14px; padding:12px 14px; border:1px solid #d0cac3; border-radius:12px; font-family:inherit; font-size:15px; line-height:1.7; resize:vertical;";
    bodyEl.appendChild(ta);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "اعتمد التحليل";
    btn.style.cssText = "margin-top:14px; padding:11px 22px; border:0; border-radius:10px; background:#1d1d1f; color:#faf9f6; font-family:inherit; font-size:15px; cursor:pointer;";
    btn.addEventListener("click", async () => {
      btn.disabled = true; btn.textContent = "بيعتمد...";
      const res = await api("/api/admin/orders/" + encodeURIComponent(order.id) + "/approve-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary: document.getElementById("draftSummary").value,
          score: document.getElementById("draftScore").value,
          growth_potential: document.getElementById("draftGrowth").value,
        }),
      });
      if (!res.ok || !res.body.ok) {
        btn.disabled = false; btn.textContent = "اعتمد التحليل";
        fail((res.body && res.body.error) || "مش قادر أعتمد التحليل.");
        return;
      }
      openOrder(order.id);
    });
    bodyEl.appendChild(btn);
    return;
  }
  pending.hidden = true; bodyEl.hidden = false; bodyEl.innerHTML = "";

  const metrics = document.createElement("div"); metrics.className = "dash-metrics";
  const metric = (k, v) => {
    if (v === undefined || v === null || v === "") return;
    const d = document.createElement("div"); d.className = "dash-metric";
    const s = document.createElement("span"); s.textContent = k;
    const b = document.createElement("strong"); b.textContent = String(v);
    d.appendChild(s); d.appendChild(b); metrics.appendChild(d);
  };
  metric("التقييم", a.score !== undefined && a.score !== null ? a.score + "/100" : null);
  metric("إمكانية النمو", a.growth_potential !== undefined && a.growth_potential !== null ? a.growth_potential + "/100" : null);
  if (metrics.children.length) bodyEl.appendChild(metrics);

  const summary = a.ai_summary && typeof a.ai_summary === "object" ? (a.ai_summary.ar || a.ai_summary.en) : a.ai_summary;
  if (summary) {
    const h = document.createElement("h2"); h.className = "dash-h2"; h.textContent = "ملخص التحليل";
    const p = document.createElement("p"); p.className = "dash-body"; p.textContent = summary;
    bodyEl.appendChild(h); bodyEl.appendChild(p);
  }

  const swot = a.swot && typeof a.swot === "object" ? (a.swot.ar || a.swot.en) : a.swot;
  if (swot) {
    const h = document.createElement("h2"); h.className = "dash-h2 dash-h2-spaced"; h.textContent = "تحليل SWOT";
    const grid = document.createElement("div"); grid.className = "dash-swot";
    listBlock(grid, "نقاط القوة", swot.strengths);
    listBlock(grid, "نقاط الضعف", swot.weaknesses);
    listBlock(grid, "الفرص", swot.opportunities);
    listBlock(grid, "التهديدات", swot.threats);
    bodyEl.appendChild(h); bodyEl.appendChild(grid);
  }

  const plan = a.action_plan && typeof a.action_plan === "object" ? (a.action_plan.ar || a.action_plan.en) : a.action_plan;
  const marketing = a.marketing_plan && typeof a.marketing_plan === "object" ? (a.marketing_plan.ar || a.marketing_plan.en) : a.marketing_plan;
  const seo = a.seo_tips && typeof a.seo_tips === "object" ? (a.seo_tips.ar || a.seo_tips.en) : a.seo_tips;
  const extra = document.createElement("div"); extra.className = "dash-swot dash-h2-spaced";
  listBlock(extra, "خطة العمل", plan);
  listBlock(extra, "خطة التسويق", marketing);
  listBlock(extra, "نصائح SEO", seo);
  if (extra.children.length) bodyEl.appendChild(extra);
}

// The voice note the customer hears, and a way to take it down again.
function renderVoiceAdmin(o) {
  const old = $("adminVoiceBlock");
  if (old) old.remove();
  const block = document.createElement("div");
  block.id = "adminVoiceBlock";
  block.style.cssText = "margin:18px 0 0; padding:14px; border:1px solid rgba(0,0,0,.14); border-radius:12px; text-align:start;";
  const title = document.createElement("p");
  title.textContent = "الفويس اللي العميل بيسمعه";
  title.style.cssText = "margin:0 0 10px; font-weight:700; font-size:14px;";
  block.appendChild(title);

  const voice = o.voice && o.voice.status === "ready" ? o.voice : null;
  if (voice) {
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.preload = "metadata";
    audio.src = "/api/order/" + encodeURIComponent(o.id) + "/voice";
    audio.style.cssText = "width:100%; height:40px; display:block;";
    block.appendChild(audio);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "امسح الفويس";
    remove.style.cssText = "margin-top:12px; padding:8px 16px; border-radius:10px; border:1px solid #a72d25; background:transparent; color:#a72d25; font-family:inherit; font-size:13px; cursor:pointer;";
    remove.addEventListener("click", async () => {
      if (!window.confirm("تمسح الفويس من طلب \"" + (o.business_name || o.id) + "\"؟")) return;
      remove.disabled = true;
      const res = await api("/api/admin/orders/" + encodeURIComponent(o.id) + "/voice", { method: "DELETE" });
      if (!res.ok) { remove.disabled = false; fail("مش قادر أمسح الفويس."); return; }
      openOrder(o.id);
    });
    block.appendChild(remove);
  } else {
    const note = document.createElement("p");
    note.textContent = "لسه مفيش فويس متسجل للطلب ده.";
    note.style.cssText = "margin:0; font-size:13px; line-height:1.8; opacity:.85;";
    block.appendChild(note);
  }
  if (o.voice && o.voice.script) {
    const script = document.createElement("p");
    script.textContent = o.voice.script;
    script.style.cssText = "margin:10px 0 0; font-size:13px; line-height:1.8; opacity:.85; white-space:pre-wrap;";
    block.appendChild(script);
  }

  const detail = $("detailView");
  if (detail) detail.appendChild(block);
}

// The client's own recording of the brief: playable, and removable on request. Removing
// it deletes the audio only; the analysis it produced stays.
function renderBriefAdmin(o) {
  const old = $("adminBriefBlock");
  if (old) old.remove();
  const brief = o.brief_audio && o.brief_audio.status === "ready" ? o.brief_audio : null;
  if (!brief) return;
  const block = document.createElement("div");
  block.id = "adminBriefBlock";
  block.style.cssText = "margin:18px 0 0; padding:14px; border:1px solid rgba(0,0,0,.14); border-radius:12px; text-align:start;";
  const title = document.createElement("p");
  title.textContent = "تسجيل العميل الصوتي (البريف)";
  title.style.cssText = "margin:0 0 10px; font-weight:700; font-size:14px;";
  block.appendChild(title);

  const audio = document.createElement("audio");
  audio.controls = true;
  audio.preload = "metadata";
  audio.src = "/api/order/" + encodeURIComponent(o.id) + "/brief-audio";
  audio.style.cssText = "width:100%; height:40px; display:block;";
  block.appendChild(audio);

  const meta = document.createElement("p");
  meta.textContent = [brief.mime, chatSize(brief.size), (brief.seconds ? brief.seconds + " ثانية" : "")].filter(Boolean).join(" · ");
  meta.style.cssText = "margin:8px 0 0; font-size:12px; opacity:.75;";
  block.appendChild(meta);

  const del = document.createElement("button");
  del.type = "button";
  del.textContent = "امسح التسجيل";
  del.style.cssText = "margin-top:12px; padding:8px 16px; border-radius:10px; border:1px solid #a72d25; background:transparent; color:#a72d25; font-family:inherit; font-size:13px; cursor:pointer;";
  del.addEventListener("click", async () => {
    const ok = window.confirm("تمسح تسجيل العميل في طلب \"" + (o.business_name || o.id) + "\"؟ الصوت نفسه بيتشال من السيرفر، والتحليل زي ما هو.");
    if (!ok) return;
    del.disabled = true;
    del.textContent = "بيتحذف...";
    const res = await api("/api/admin/orders/" + encodeURIComponent(o.id) + "/brief-audio", { method: "DELETE" });
    if (!res.ok || !res.body.ok) {
      del.disabled = false;
      del.textContent = "امسح التسجيل";
      return;
    }
    audio.remove();
    meta.remove();
    del.remove();
    const done = document.createElement("p");
    done.textContent = "التسجيل اتمسح خلاص. مبقاش على السيرفر، والتحليل زي ما هو.";
    done.style.cssText = "margin:0; font-size:13px; line-height:1.8; color:#1f6f3f;";
    block.appendChild(done);
  });
  block.appendChild(del);

  const detail = $("detailView");
  if (detail) detail.appendChild(block);
}

// ===== deliver an analysis + voice to the customer =====
// Fields instead of a JSON blob: the reviewer writes Arabic sentences, presses معاينة to
// see exactly what the customer will read, and only then publishes. حفظ مسودة keeps the
// work without showing it to anyone.
function linesToList(text) {
  return String(text || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
}
function listToLines(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "object") return value.ar || value.en || [];
  return [String(value)];
}

function collectAnalysis() {
  const num = (id, fallback) => {
    const el = $(id);
    const n = Number(el ? el.value : NaN);
    if (!isFinite(n)) return fallback;
    return Math.min(100, Math.max(0, Math.round(n)));
  };
  const analysis = {
    score: num("dScore", 50),
    growth_potential: num("dGrowth", 50),
    ai_summary: { ar: String($("dSummary").value || "").trim() },
    swot: {
      ar: {
        strengths: linesToList($("dStrengths").value),
        weaknesses: linesToList($("dWeaknesses").value),
        opportunities: linesToList($("dOpportunities").value),
        threats: linesToList($("dThreats").value),
      },
    },
    action_plan: { ar: linesToList($("dPlan").value) },
    seo_tips: { ar: linesToList($("dSeo").value) },
  };
  const timeline = String($("dTimeline").value || "").trim();
  const investment = String($("dInvestment").value || "").trim();
  if (timeline) analysis.timeline = timeline;
  if (investment) analysis.investment = investment;
  return analysis;
}

function fillDeliverForm(o) {
  const form = $("deliverForm");
  if (!form) return;
  form.dataset.orderId = o.id;
  const a = o.analysis || o.analysis_draft || {};
  const swot = (a.swot && (a.swot.ar || a.swot)) || {};
  const summary = a.ai_summary && typeof a.ai_summary === "object"
    ? (a.ai_summary.ar || a.ai_summary.en || "")
    : (a.ai_summary || "");
  $("dScore").value = a.score !== undefined && a.score !== null ? String(a.score) : "50";
  $("dGrowth").value = a.growth_potential !== undefined && a.growth_potential !== null ? String(a.growth_potential) : "50";
  $("dSummary").value = String(summary || "");
  $("dStrengths").value = listToLines(swot.strengths).join("\n");
  $("dWeaknesses").value = listToLines(swot.weaknesses).join("\n");
  $("dOpportunities").value = listToLines(swot.opportunities).join("\n");
  $("dThreats").value = listToLines(swot.threats).join("\n");
  $("dPlan").value = listToLines(a.action_plan).join("\n");
  $("dSeo").value = listToLines(a.seo_tips).join("\n");
  $("dTimeline").value = a.timeline || "";
  $("dInvestment").value = a.investment || "";
  $("deliverScript").value = (o.voice && o.voice.script) || "";
  $("deliverAudio").value = "";
  const msg = $("deliverMsg");
  if (msg) { msg.textContent = ""; msg.style.color = ""; }
  const preview = $("deliverPreview");
  if (preview) { preview.hidden = true; preview.innerHTML = ""; }
  const publish = $("deliverBtn");
  if (publish) publish.disabled = true;
}

function renderPreview(a) {
  const box = $("deliverPreview");
  if (!box) return;
  box.innerHTML = "";
  const title = document.createElement("p");
  title.className = "deliver-preview-title";
  title.textContent = "كده العميل هيشوف التحليل:";
  box.appendChild(title);

  const metrics = document.createElement("div");
  metrics.className = "dash-metrics";
  [["التقييم", a.score], ["إمكانية النمو", a.growth_potential]].forEach((pair) => {
    const d = document.createElement("div");
    d.className = "dash-metric";
    const label = document.createElement("span");
    label.textContent = pair[0];
    const value = document.createElement("strong");
    value.textContent = pair[1] + "/100";
    d.appendChild(label); d.appendChild(value);
    metrics.appendChild(d);
  });
  box.appendChild(metrics);

  const summary = a.ai_summary && a.ai_summary.ar;
  if (summary) {
    const p = document.createElement("p");
    p.className = "dash-body";
    p.textContent = summary;
    box.appendChild(p);
  }

  const swot = (a.swot && a.swot.ar) || {};
  const grid = document.createElement("div");
  grid.className = "dash-swot";
  listBlock(grid, "نقاط القوة", swot.strengths);
  listBlock(grid, "نقاط الضعف", swot.weaknesses);
  listBlock(grid, "الفرص", swot.opportunities);
  listBlock(grid, "التهديدات", swot.threats);
  if (grid.children.length) box.appendChild(grid);

  const extra = document.createElement("div");
  extra.className = "dash-swot dash-h2-spaced";
  listBlock(extra, "خطة العمل", (a.action_plan && a.action_plan.ar) || []);
  listBlock(extra, "نصائح SEO", (a.seo_tips && a.seo_tips.ar) || []);
  if (extra.children.length) box.appendChild(extra);

  box.hidden = false;
}

(function wireDeliverForm() {
  const form = $("deliverForm");
  if (!form) return;
  const msg = $("deliverMsg");
  const setMsg = (text, tone) => {
    if (!msg) return;
    msg.textContent = text || "";
    msg.style.color = tone === "err" ? "#a72d25" : tone === "ok" ? "#1f6f3f" : "";
  };

  const previewBtn = $("deliverPreviewBtn");
  if (previewBtn) previewBtn.addEventListener("click", () => {
    const analysis = collectAnalysis();
    const hasText = String(analysis.ai_summary.ar || "").trim() ||
      analysis.action_plan.ar.length || analysis.seo_tips.ar.length ||
      analysis.swot.ar.strengths.length || analysis.swot.ar.weaknesses.length;
    if (!hasText) {
      setMsg("التحليل فاضي. اكتب الملخص أو خطة العمل الأول.", "err");
      return;
    }
    renderPreview(analysis);
    const publish = $("deliverBtn");
    if (publish) publish.disabled = false;
    setMsg("دي المعاينة. لو تمام، دوس \"انشر للعميل\".", "ok");
  });

  const draftBtn = $("deliverDraftBtn");
  if (draftBtn) draftBtn.addEventListener("click", async () => {
    const id = form.dataset.orderId;
    if (!id) return;
    draftBtn.disabled = true;
    setMsg("بنحفظ المسودة...", "");
    const res = await api("/api/admin/orders/" + encodeURIComponent(id) + "/analysis-draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(collectAnalysis()),
    });
    draftBtn.disabled = false;
    if (!res.ok || !res.body.ok) {
      setMsg((res.body && res.body.error) || "المسودة ما اتحفظتش.", "err");
      return;
    }
    setMsg("المسودة اتحفظت. العميل مش شايفها لحد ما تنشر.", "ok");
  });

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const id = form.dataset.orderId;
    const btn = $("deliverBtn");
    if (!id || (btn && btn.disabled)) return;
    const fd = new FormData();
    fd.append("analysis", JSON.stringify(collectAnalysis()));
    const file = $("deliverAudio").files[0];
    if (file) fd.append("voice_audio", file);
    const script = $("deliverScript").value.trim();
    if (script) fd.append("voice_script", script);
    if (btn) btn.disabled = true;
    setMsg("بينشر...", "");
    const res = await api("/api/admin/orders/" + encodeURIComponent(id) + "/deliver", { method: "POST", body: fd });
    if (!res.ok || !res.body.ok) {
      if (btn) btn.disabled = false;
      setMsg((res.body && res.body.error) || "النشر ما تمش.", "err");
      return;
    }
    setMsg("اتنشر. العميل هيشوفه في لوحته.", "ok");
    openOrder(id);
  });
})();

// ===== the client's chat, answered from here =====
function chatClock(at) {
  // Stored as UTC ("YYYY-MM-DD HH:MM:SS"): show it in the reader's own time.
  const match = /(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(String(at || ""));
  if (!match) return "";
  const when = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3], +match[4], +match[5]));
  if (Number.isNaN(when.getTime())) return "";
  try {
    return when.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  } catch (err) {
    return match[4] + ":" + match[5];
  }
}

function adminFileUrl(orderId, fileId) {
  return "/api/admin/orders/" + encodeURIComponent(orderId) + "/chat/file/" + encodeURIComponent(fileId);
}

function adminFileNode(orderId, file) {
  const src = adminFileUrl(orderId, file.id);
  if (file.kind === "image") {
    const link = document.createElement("a");
    link.className = "dash-chat-thumb";
    link.href = src;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const img = document.createElement("img");
    img.src = src;
    img.alt = "صورة من العميل";
    img.loading = "lazy";
    link.appendChild(img);
    return link;
  }
  if (file.kind === "audio") {
    const audio = document.createElement("audio");
    audio.className = "dash-chat-audio";
    audio.controls = true;
    audio.preload = "metadata";
    audio.src = src;
    return audio;
  }
  const link = document.createElement("a");
  link.className = "dash-chat-file";
  link.href = src;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = (file.name || "ملف") + " · " + chatSize(file.size);
  return link;
}

function chatSize(bytes) {
  const n = Number(bytes) || 0;
  if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(1) + " MB";
  if (n >= 1024) return Math.max(1, Math.round(n / 1024)) + " KB";
  return n + " B";
}

// One attachment with the button that removes it for good: the bytes, its place in the
// order's file list, and the link the message carries to it.
function chatFileRow(orderId, file) {
  const row = document.createElement("div");
  row.style.cssText = "display:flex; align-items:center; gap:10px; flex-wrap:wrap;";
  row.appendChild(adminFileNode(orderId, file));
  const del = document.createElement("button");
  del.type = "button";
  del.textContent = "امسح";
  del.style.cssText = "padding:4px 12px; border-radius:8px; border:1px solid #a72d25; background:transparent; color:#a72d25; font-family:inherit; font-size:12px; cursor:pointer;";
  del.addEventListener("click", async () => {
    const ok = window.confirm("تمسح الملف \"" + (file.name || file.id) + "\" نهائيًا؟ مش هينفع ترجع فيه، ومش هيظهر للعميل تاني.");
    if (!ok) return;
    del.disabled = true;
    del.textContent = "بيتحذف...";
    const res = await api("/api/admin/orders/" + encodeURIComponent(orderId) + "/chat/file/" + encodeURIComponent(file.id), { method: "DELETE" });
    if (!res.ok || !res.body.ok) {
      del.disabled = false;
      del.textContent = "امسح";
      const status = $("dChatStatus");
      if (status) { status.style.color = "#a72d25"; status.textContent = "مش قادر أمسح الملف. جرّب تاني."; }
      return;
    }
    const status = $("dChatStatus");
    if (status) { status.style.color = "#1f6f3f"; status.textContent = "الملف اتشال من الطلب، ومش هيظهر للعميل تاني."; }
    loadAdminChat(orderId);
  });
  row.appendChild(del);
  return row;
}

function renderAdminChat(messages, orderId, unattached) {
  const list = $("dChatList");
  if (!list) return;
  list.innerHTML = "";
  messages.forEach((msg) => {
    const wrap = document.createElement("div");
    wrap.className = "dash-chat-msg " + (msg.from === "codo" ? "from-codo" : "from-customer");
    if (msg.file) wrap.appendChild(chatFileRow(orderId, msg.file));
    if (msg.text) {
      const text = document.createElement("p");
      text.textContent = msg.text;
      wrap.appendChild(text);
    }
    const meta = document.createElement("span");
    const who = msg.from === "codo" ? "كودو" : "العميل";
    const clock = chatClock(msg.at);
    meta.textContent = clock ? who + " · " + clock : who;
    wrap.appendChild(meta);
    list.appendChild(wrap);
  });
  // Files that were uploaded but never made it into a message: they take space in the
  // order's quota and appear nowhere in the thread, so they are listed here to be removed.
  const orphans = Array.isArray(unattached) ? unattached : [];
  if (orphans.length) {
    const box = document.createElement("div");
    box.className = "dash-chat-msg from-codo";
    const title = document.createElement("p");
    title.textContent = "ملفات اترفعت ومش مربوطة برسالة (" + orphans.length + ")";
    title.style.cssText = "margin:0 0 8px; font-weight:700; font-size:13px;";
    box.appendChild(title);
    orphans.forEach((file) => box.appendChild(chatFileRow(orderId, file)));
    list.appendChild(box);
  }
  $("dChatEmpty").hidden = messages.length > 0 || orphans.length > 0;
  list.scrollTop = list.scrollHeight;
}

async function loadAdminChat(id) {
  const list = $("dChatList");
  const empty = $("dChatEmpty");
  const status = $("dChatStatus");
  if (list) list.innerHTML = "";
  if (empty) empty.hidden = true;
  if (status) { status.textContent = ""; status.style.color = ""; }
  const form = $("dChatForm");
  if (form) form.dataset.orderId = id;
  const r = await api("/api/admin/orders/" + encodeURIComponent(id) + "/chat");
  if (!r.ok || !r.body.ok) {
    if (status) { status.style.color = "#a72d25"; status.textContent = "مش قادر أجيب الشات."; }
    return;
  }
  renderAdminChat(r.body.messages || [], id, r.body.files || []);
  renderChatWhatsApp(r.body.messages || []);
}

// The dashboard reply stays inside the dashboard. This is the button that puts it in the
// customer's WhatsApp, quoting the message he is answering.
function renderChatWhatsApp(messages) {
  const box = $("dChatWa");
  if (!box) return;
  box.innerHTML = "";
  const phone = (currentOrder && currentOrder.phone) || "";
  const lastCustomer = [...messages].reverse().find((m) => m.from !== "codo");
  const text = lastCustomer && lastCustomer.text
    ? "أهلاً " + ((currentOrder && currentOrder.customer_name) || "") + "، ردًا على رسالتك في codo: " + String(lastCustomer.text).slice(0, 300)
    : "أهلاً " + ((currentOrder && currentOrder.customer_name) || "") + "، بخصوص طلبك في codo:";
  const href = waHref(phone, text);
  if (!href) return;
  const a = document.createElement("a");
  a.className = "dash-contact-btn is-wa";
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = lastCustomer ? "رد على واتساب (آخر رسالة منه)" : "كلّمه على واتساب";
  box.appendChild(a);
}

(function wireChatForm() {
  const form = $("dChatForm");
  if (!form) return;
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const id = form.dataset.orderId;
    const input = $("dChatInput");
    const btn = $("dChatSend");
    const status = $("dChatStatus");
    const text = input ? input.value.trim() : "";
    if (!id || !text) return;
    btn.disabled = true;
    if (status) { status.style.color = ""; status.textContent = "بيبعت..."; }
    const res = await api("/api/admin/orders/" + encodeURIComponent(id) + "/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }),
    });
    btn.disabled = false;
    if (!res.ok || !res.body.ok) {
      if (status) { status.style.color = "#a72d25"; status.textContent = (res.body && res.body.error) || "الرد ما اتبعتش."; }
      return;
    }
    if (input) input.value = "";
    if (status) { status.style.color = "#1f6f3f"; status.textContent = "اتبعت. هيظهر عند العميل في لوحته."; }
    loadAdminChat(id);
  });
})();

async function openOrder(id) {
  const r = await api("/api/admin/orders/" + encodeURIComponent(id));
  if (!r.ok || !r.body.ok || !r.body.order) return fail("مش قادر أفتح الطلب ده.");
  const o = r.body.order;
  currentOrder = o;
  $("dBusinessName").textContent = o.business_name || o.id;
  $("dMeta").textContent = [o.business_type_ar || o.business_type, cairoStamp(o.created_at)].filter(Boolean).join(" · ");
  const st = $("dStatus");
  st.dataset.state = stateOf(o);
  st.textContent = label(o);

  // The two ways a reply actually reaches the customer, right at the top of the order.
  const oldContact = $("dContact");
  if (oldContact) oldContact.remove();
  const head = document.querySelector(".dash-detail-head");
  if (head && o.phone) {
    const contact = document.createElement("div");
    contact.id = "dContact";
    contact.appendChild(contactButtons(o.phone, "أهلاً " + (o.customer_name || "") + "، بخصوص طلبك في codo (" + (o.business_name || "") + "):", true));
    head.appendChild(contact);
  }

  const facts = $("dFacts"); facts.innerHTML = "";
  fact(facts, "اسم العميل", o.customer_name);
  fact(facts, "الهاتف", o.phone);
  fact(facts, "الإيميل", o.email || "مكتبش إيميل");
  fact(facts, "إنستجرام", o.socials && o.socials.instagram);
  fact(facts, "تيك توك", o.socials && o.socials.tiktok);
  fact(facts, "فيسبوك", o.socials && o.socials.facebook);
  fact(facts, "الميزانية", o.budget_range);
  fact(facts, "القالب", o.template);
  fact(facts, "الجمهور", o.target_audience);
  fact(facts, "المنافسين", o.competitors);
  fact(facts, "الألوان", o.preferred_colors);
  fact(facts, "موقع موجود", o.has_existing_website ? (o.existing_website_url || "نعم") : null);
  fact(facts, "حالة الدفع", paymentLabel(o.payment_status));
  fact(facts, "آخر تحديث للتحليل", o.analysis_updated_at ? cairoStamp(o.analysis_updated_at) : null);

  $("dDescription").textContent = o.project_description || "—";
  const answers = $("dAnswers"); answers.innerHTML = "";
  (o.answers || []).forEach((pair) => {
    const text = answerText(pair && pair.answer);
    if (!text) return;
    const dt = document.createElement("dt");
    dt.textContent = questionLabel(pair && pair.question);
    const dd = document.createElement("dd");
    // A Latin answer inside an RTL line throws its punctuation to the wrong end.
    const bdi = document.createElement("bdi");
    bdi.textContent = text;
    dd.appendChild(bdi);
    answers.appendChild(dt); answers.appendChild(dd);
  });

  renderAnalysis(o);
  renderVoiceAdmin(o);
  renderBriefAdmin(o);
  fillDeliverForm(o);
  loadAdminChat(o.id);

  // Deleting an order is destructive: it lives behind a confirmation, never a single tap.
  const oldDelete = $("deleteOrderBtn");
  if (oldDelete) oldDelete.remove();
  const del = document.createElement("button");
  del.type = "button";
  del.id = "deleteOrderBtn";
  del.textContent = "حذف الطلب";
  del.style.cssText = "display:block; margin:28px auto 0; padding:10px 20px; border-radius:10px; border:1px solid #a72d25; background:transparent; color:#a72d25; font-family:inherit; font-size:14px; cursor:pointer;";
  del.addEventListener("click", async () => {
    const ok = window.confirm("حذف الطلب \"" + (o.business_name || o.id) + "\" نهائيًا؟ الحذف مش هينفع ترجع فيه.");
    if (!ok) return;
    del.disabled = true;
    del.textContent = "بيتحذف...";
    const res = await api("/api/order/" + encodeURIComponent(o.id), { method: "DELETE" });
    if (!res.ok) {
      del.disabled = false;
      del.textContent = "حذف الطلب";
      fail("مش قادر أحذف الطلب. جرّب تاني.");
      return;
    }
    loadOrders();
  });
  $("detailView").appendChild(del);
  show("detailView");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("loginError"); err.hidden = true;
  const r = await api("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: $("loginPassword").value }),
  });
  if (!r.ok || !r.body.ok) {
    err.textContent = (r.body && r.body.error) || "كلمة المرور غير صحيحة";
    err.hidden = false;
    return;
  }
  $("loginPassword").value = "";
  loadOrders();
});

$("refreshBtn").addEventListener("click", loadOrders);
$("backToList").addEventListener("click", () => { show("listView"); });
const logout = $("logoutBtn");
if (logout) logout.addEventListener("click", async () => {
  await api("/api/admin/logout", { method: "POST" });
  show("loginView");
});

boot();

// ---------------------------------------------------------------- visits card
const VISIT_SOURCE_AR = { tiktok: "تيك توك", instagram: "إنستجرام", google: "جوجل", direct: "مباشر", unknown: "غير معروف" };

async function loadVisits() {
  const r = await api("/api/admin/visits");
  if (!r.ok || !r.body || !r.body.ok) return;
  const b = r.body;
  $("visitsCard").hidden = false;
  $("vToday").textContent = b.today.visits;
  $("vUnique").textContent = b.today.unique;
  $("vYest").textContent = b.yesterday.visits;
  $("vTotal").textContent = b.total;
  const src = b.today.sources || {};
  const sum = Object.keys(VISIT_SOURCE_AR).reduce((n, k) => n + (src[k] || 0), 0) || 1;
  $("vSources").innerHTML = Object.keys(VISIT_SOURCE_AR).map((k) => {
    const n = src[k] || 0;
    const pct = Math.round((n / sum) * 100);
    return '<span class="visit-src"><b>' + VISIT_SOURCE_AR[k] + '</b> ' + n + ' <i>' + pct + '%</i></span>';
  }).join("");
  const days = b.days || [];
  const max = Math.max(1, ...days.map((d) => Math.max(d.visits, d.unique)));
  $("vChart").innerHTML = days.map((d) => {
    const hv = Math.max(2, Math.round((d.visits / max) * 100));
    const hu = Math.max(2, Math.round((d.unique / max) * 100));
    const t = d.date + ": " + d.visits + " زيارة / " + d.unique + " جهاز";
    return '<span class="visit-col" title="' + t + '"><span class="visit-bar visit-bar-v" style="height:' + hv + '%"></span><span class="visit-bar visit-bar-u" style="height:' + hu + '%"></span></span>';
  }).join("");
  $("vNote").textContent = days.length ? "آخر " + days.length + " يوم — الغامق زيارات، الفاتح أجهزة." : "لسه مفيش زيارات.";
}

const visitSkipBtn = $("visitSkipBtn");
if (visitSkipBtn) visitSkipBtn.addEventListener("click", async () => {
  const r = await api("/api/admin/track-exclude", { method: "POST" });
  if (r.ok) {
    visitSkipBtn.textContent = "الجهاز ده مبيتحسبش ✓";
    visitSkipBtn.disabled = true;
  }
});
