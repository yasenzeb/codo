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
  if (s.ok && s.body && s.body.authenticated === true) return loadOrders();
  show("loginView");
}

async function loadOrders() {
  const r = await api("/api/admin/orders");
  if (r.status === 401 || r.status === 403) return show("loginView");
  if (!r.ok || !r.body.ok) return fail("مش قادر أجيب الطلبات. جرّب تحديث الصفحة.");
  loadVisits();
  const rows = r.body.orders || [];
  $("ordersCount").textContent = String(rows.length);
  const body = $("ordersBody");
  body.innerHTML = "";
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    tr.dataset.id = row.id;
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
    const type = document.createElement("td"); type.textContent = row.business_type || "—";
    const phone = document.createElement("td"); phone.textContent = row.phone || "—";
    const date = document.createElement("td"); date.dir = "ltr"; date.textContent = row.created_at || "—";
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
    [name, type, phone, date, analysis, status].forEach((td) => tr.appendChild(td));
    tr.addEventListener("click", () => openOrder(row.id));
    body.appendChild(tr);
  });
  $("ordersEmpty").hidden = rows.length > 0;
  show("listView");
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
function fillDeliverForm(o) {
  const form = $("deliverForm");
  if (!form) return;
  form.dataset.orderId = o.id;
  const area = $("deliverAnalysis");
  const source = o.analysis || o.analysis_draft || null;
  if (area) area.value = source ? JSON.stringify(source, null, 2) : "";
  const script = $("deliverScript");
  if (script) script.value = (o.voice && o.voice.script) || "";
  const audio = $("deliverAudio");
  if (audio) audio.value = "";
  const msg = $("deliverMsg");
  if (msg) { msg.textContent = ""; msg.style.color = ""; }
}

(function wireDeliverForm() {
  const form = $("deliverForm");
  if (!form) return;
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const id = form.dataset.orderId;
    const btn = $("deliverBtn");
    const msg = $("deliverMsg");
    if (!id) return;
    let parsed;
    try {
      parsed = JSON.parse($("deliverAnalysis").value);
    } catch (e) {
      msg.style.color = "#a72d25";
      msg.textContent = "التحليل مش JSON صح.";
      return;
    }
    const fd = new FormData();
    fd.append("analysis", JSON.stringify(parsed));
    const file = $("deliverAudio").files[0];
    if (file) fd.append("voice_audio", file);
    const script = $("deliverScript").value.trim();
    if (script) fd.append("voice_script", script);
    btn.disabled = true;
    msg.style.color = "";
    msg.textContent = "بيسلّم...";
    const res = await api("/api/admin/orders/" + encodeURIComponent(id) + "/deliver", { method: "POST", body: fd });
    btn.disabled = false;
    if (!res.ok || !res.body.ok) {
      msg.style.color = "#a72d25";
      msg.textContent = (res.body && res.body.error) || "التسليم ما تمش.";
      return;
    }
    msg.style.color = "#1f6f3f";
    msg.textContent = "اتسلّم. العميل هيشوفه في لوحته.";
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
  $("dBusinessName").textContent = o.business_name || o.id;
  $("dMeta").textContent = [o.business_type, o.created_at].filter(Boolean).join(" · ");
  const st = $("dStatus");
  st.dataset.state = stateOf(o);
  st.textContent = label(o);

  const facts = $("dFacts"); facts.innerHTML = "";
  fact(facts, "اسم العميل", o.customer_name);
  fact(facts, "الهاتف", o.phone);
  fact(facts, "الإيميل", o.email);
  fact(facts, "إنستجرام", o.socials && o.socials.instagram);
  fact(facts, "تيك توك", o.socials && o.socials.tiktok);
  fact(facts, "فيسبوك", o.socials && o.socials.facebook);
  fact(facts, "الميزانية", o.budget_range);
  fact(facts, "الجمهور", o.target_audience);
  fact(facts, "المنافسين", o.competitors);
  fact(facts, "الألوان", o.preferred_colors);
  fact(facts, "موقع موجود", o.has_existing_website ? (o.existing_website_url || "نعم") : null);
  fact(facts, "حالة الدفع", o.payment_status);
  fact(facts, "آخر تحديث للتحليل", o.analysis_updated_at);

  $("dDescription").textContent = o.project_description || "—";
  const answers = $("dAnswers"); answers.innerHTML = "";
  (o.answers || []).forEach((pair) => fact(answers, pair.question || "سؤال", pair.answer));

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
