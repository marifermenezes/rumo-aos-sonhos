"use strict";
const KEY = "rumo-aos-sonhos-v2";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const brl = (n) => Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtMin = (m) => { m = Math.round(m); return m >= 60 ? Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "") : m + "m"; };
function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/* ---------- Supabase ---------- */
const cfg = window.APP_CONFIG || {};
const sb = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
let user = null;

function defaults() {
  return {
    dreams: [],
    habits: [],
    logs: {}, mood: {}, notes: [],
    goals: [],
    deposits: [], dailyMinutes: 60, mins: {}, displayName: "", avatar: "",
  };
}
let S = defaults(), sel = new Date(), pickId = "all", editing = false, range = "w";

function save() { if (!sb) localStorage.setItem(KEY, JSON.stringify(S)); }
async function run(p) { if (!sb || !user) return; const { error } = await p; if (error) { console.error(error); toast("Erro ao salvar: " + error.message); } }
const nul = (v) => v || null;
const db = {
  dream: (d) => run(sb.from("dreams").upsert({ id: d.id, user_id: user.id, name: d.name, icon: d.icon, why: d.why })),
  habit: (h) => run(sb.from("habits").upsert({ id: h.id, user_id: user.id, name: h.name, icon: h.icon, minutes: h.minutes, dream_id: nul(h.dreamId) })),
  goal: (g) => run(sb.from("goals").upsert({ id: g.id, user_id: user.id, name: g.name, icon: g.icon, target: g.target, dream_id: nul(g.dreamId) })),
  deposit: (d) => run(sb.from("deposits").insert({ id: d.id, user_id: user.id, goal_id: d.goalId, amount: d.amount, day: d.date })),
  note: (n) => run(sb.from("notes").insert({ id: n.id, user_id: user.id, habit_id: nul(n.habitId === "all" ? null : n.habitId), day: n.date, text: n.text })),
  mood: (day, v) => run(sb.from("moods").upsert({ user_id: user.id, day, value: v })),
  logOn: (habitId, day, minutes) => run(sb.from("habit_logs").upsert(minutes === undefined ? { user_id: user.id, habit_id: habitId, day } : { user_id: user.id, habit_id: habitId, day, minutes }, { onConflict: "habit_id,day" })),
  logOff: (habitId, day) => run(sb.from("habit_logs").delete().eq("habit_id", habitId).eq("day", day)),
  del: (table, id) => run(sb.from(table).delete().eq("id", id)),
  profile: () => run(sb.from("profiles").upsert({ user_id: user.id, daily_minutes: S.dailyMinutes, display_name: S.displayName || null, avatar: S.avatar || null })),
};
async function fetchAll(table) {
  let out = [], from = 0;
  for (;;) {
    const { data, error } = await sb.from(table).select("*").range(from, from + 999);
    if (error) throw error;
    out = out.concat(data); if (data.length < 1000) break; from += 1000;
  }
  return out;
}
async function loadCloud() {
  const [dr, hb, lg, md, nt, gl, dp, pf] = await Promise.all(["dreams", "habits", "habit_logs", "moods", "notes", "goals", "deposits", "profiles"].map(fetchAll));
  if (!pf.length && !dr.length && !hb.length && !gl.length) {
    S = defaults();
    await run(sb.from("profiles").upsert({ user_id: user.id, daily_minutes: 60 }));
    return;
  }
  S = { dreams: dr.map((r) => ({ id: r.id, name: r.name, icon: r.icon, why: r.why })),
    habits: hb.map((r) => ({ id: r.id, name: r.name, icon: r.icon, minutes: r.minutes, dreamId: r.dream_id || "" })),
    logs: {}, mood: {}, notes: nt.map((r) => ({ id: r.id, habitId: r.habit_id || "all", date: r.day, text: r.text })),
    goals: gl.map((r) => ({ id: r.id, name: r.name, icon: r.icon, target: +r.target, dreamId: r.dream_id || "" })),
    deposits: dp.map((r) => ({ id: r.id, goalId: r.goal_id, amount: +r.amount, date: r.day })), dailyMinutes: pf[0]?.daily_minutes ?? 60, mins: {}, displayName: pf[0]?.display_name || "", avatar: pf[0]?.avatar || "" };
  lg.forEach((r) => { (S.logs[r.day] ||= []).push(r.habit_id); if (r.minutes != null) (S.mins[r.day] ||= {})[r.habit_id] = r.minutes; }); md.forEach((r) => (S.mood[r.day] = r.value));
}

/* ---------- datas e métricas ---------- */
const iso = (d) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const logOf = (day) => (S.logs[day] || []).filter((id) => S.habits.some((h) => h.id === id));
const minOf = (day, h) => S.mins?.[day]?.[h.id] ?? h.minutes ?? 0;
const minsOf = (day) => S.habits.filter((h) => logOf(day).includes(h.id)).reduce((a, h) => a + minOf(day, h), 0);
const rateOf = (day) => (S.habits.length ? logOf(day).length / S.habits.length : 0);
const didDay = (day, id) => (id === "all" ? logOf(day).length > 0 : logOf(day).includes(id));
const goalSaved = (id) => S.deposits.filter((d) => d.goalId === id).reduce((a, d) => a + d.amount, 0);
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1800); }
function streakOf(id) {
  let cur = 0, d = new Date(); if (!didDay(iso(d), id)) d = addDays(d, -1);
  while (didDay(iso(d), id)) { cur++; d = addDays(d, -1); }
  let best = 0, run = 0, prev = null, total = 0;
  Object.keys(S.logs).sort().forEach((day) => { if (!didDay(day, id)) return; total += id === "all" ? logOf(day).length : 1;
    run = prev && iso(addDays(new Date(prev + "T12:00"), 1)) === day ? run + 1 : 1; best = Math.max(best, run); prev = day; });
  let n = 0; for (let i = 0; i < 30; i++) if (didDay(iso(addDays(new Date(), -i)), id)) n++;
  return { cur, best: Math.max(best, cur), total, rate: Math.round((n / 30) * 100) };
}
const firstDay = () => Object.keys(S.logs).filter((d) => logOf(d).length).sort()[0];

/* ---------- ícones ---------- */
const tile = (name, i) => `<div class="tile t${i % 3}">${ic(name)}</div>`;
function paintIcons(root = document) { root.querySelectorAll("i[data-ic]").forEach((el) => { el.innerHTML = ic(el.dataset.ic); el.removeAttribute("data-ic"); }); }
function iconPickers() {
  document.querySelectorAll(".icons").forEach((box) => {
    const def = { habit: "book", dream: "target", goal: "wallet" }[box.dataset.pick], nm = "icon-" + box.dataset.pick;
    box.innerHTML = ICON_CHOICES.map((n) => `<label><input type="radio" name="${nm}" value="${n}" ${n === def ? "checked" : ""}><span>${ic(n)}</span></label>`).join("");
  });
}
const pickedIcon = (form, kind) => form.querySelector(`input[name="icon-${kind}"]:checked`)?.value || "target";

/* ---------- HOME ---------- */
function renderHome() {
  const day = iso(sel), today = iso(new Date()), now = new Date();
  const name = userName();
  fillAvatar($("#avatar"), S.avatar, name);
  $("#dateTxt").textContent = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const h = now.getHours(); $("#greet").textContent = (h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite") + ", " + name;
  const mon = addDays(now, -((now.getDay() + 6) % 7));
  $("#weekChips").innerHTML = ["S", "T", "Q", "Q", "S", "S", "D"].map((l, i) => { const k = iso(addDays(mon, i));
    return `<button class="chip ${k === day ? "sel" : ""}" data-day="${k}">${l}<b>${logOf(k).length}</b></button>`; }).join("");
  const done = logOf(day).length, total = S.habits.length;
  $("#ringNum").textContent = `${done}/${total}`;
  $("#ring").style.strokeDashoffset = 263.9 * (1 - (total ? done / total : 0));
  const last7 = [...Array(7)].map((_, i) => addDays(now, i - 6));
  $("#sStreak").textContent = streakOf("all").cur + " dias";
  $("#sWeek").textContent = Math.round((last7.reduce((a, d) => a + rateOf(iso(d)), 0) / 7) * 100) + "%";
  const m = minsOf(day); $("#sFocus").textContent = fmtMin(m); $("#focusTxt").textContent = fmtMin(m);
  $("#timeBar").style.width = Math.min(100, (m / S.dailyMinutes) * 100) + "%"; $("#goalTxt").textContent = `meta: ${S.dailyMinutes} min`;
  $("#mood").value = S.mood[day] || 5; $("#moodVal").textContent = S.mood[day] || "–";
  $("#listTitle").textContent = day === today ? "Hoje" : sel.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  $("#editBtn").textContent = editing ? "Concluir" : "Editar";
  $("#editBtn").hidden = !S.habits.length && !editing;
  $("#habitList").innerHTML = S.habits.map((hb, i) => {
    const dr = S.dreams.find((d) => d.id === hb.dreamId), ok = logOf(day).includes(hb.id);
    return `<div class="card habit ${ok ? "done" : ""}" data-id="${hb.id}">${tile(hb.icon, i)}
      <div class="info"><div class="name">${esc(hb.name)}</div><div class="sub">${dr ? esc(dr.name) : "Sem sonho vinculado"}</div></div>${editing ? "" : timeChip(day, hb)}
      ${editing ? `<button class="del" data-delhabit="${hb.id}" title="Remover">${ic("trash")}</button>` : `<div class="check">${ic("check")}</div>`}</div>`;
  }).join("") || `<div class="card empty"><b>Sua rotina começa aqui</b><small class="muted">Abra <b>+ Novo hábito</b> abaixo para criar o primeiro.<br>Ex.: <i>Ler 15 min · Treinar · Meditar · Estudar</i></small></div>`;
  $("#weekPills").innerHTML = last7.map((d) => { const k = iso(d);
    return `<div class="${k === today ? "today" : ""}"><i style="height:${Math.max(14, rateOf(k) * 84)}px"></i>${"DSTQQSS"[d.getDay()]}</div>`; }).join("");
}
function userName() { return (S.displayName || user?.user_metadata?.name || user?.email?.split("@")[0] || "você").replace(/^./, (c) => c.toUpperCase()); }
function fillAvatar(el, src, name) {
  el.replaceChildren();
  if (src && src.startsWith("data:image/")) { const im = new Image(); im.src = src; im.alt = ""; el.appendChild(im); } else el.textContent = name.charAt(0).toUpperCase();
}
function timeChip(day, h) { const v = minOf(day, h); return `<button class="timechip ${v !== h.minutes ? "mod" : ""}" data-time="${h.id}" title="Ajustar tempo">${ic("clock")}${v}m</button>`; }

/* ---------- HÁBITO ---------- */
function renderHabit() {
  if (pickId !== "all" && !S.habits.some((h) => h.id === pickId)) pickId = "all";
  $("#habitPick").innerHTML = '<option value="all">Todos os hábitos</option>' + S.habits.map((h) => `<option value="${h.id}" ${h.id === pickId ? "selected" : ""}>${esc(h.name)}</option>`).join("");
  const s = streakOf(pickId);
  $("#hStreak").textContent = s.cur; $("#hBest").textContent = s.best; $("#hTotal").textContent = s.total; $("#hRate").textContent = s.rate + "%";
  const moodDays = Object.keys(S.mood).filter((k) => S.mood[k] != null && (pickId === "all" || logOf(k).includes(pickId)));
  $("#hMood").textContent = moodDays.length ? (moodDays.reduce((a, k) => a + S.mood[k], 0) / moodDays.length).toFixed(1) : "–";
  const today = new Date(), first = addDays(today, -(11 * 7 + today.getDay())), cells = [];
  for (let i = 0; i < 84; i++) { const d = addDays(first, i); if (d > today) { cells.push("<i style='visibility:hidden'></i>"); continue; }
    const k = iso(d), r = pickId === "all" ? rateOf(k) : logOf(k).includes(pickId) ? 1 : 0;
    const hm = S.mood[k] != null ? ` · Humor ${S.mood[k]}/10` : "";
    cells.push(`<i class="c${r === 0 ? 0 : r < 0.34 ? 1 : r < 0.67 ? 2 : r < 1 ? 3 : 4}" data-day="${k}" title="${k.split("-").reverse().join("/")}${hm}" role="button" tabindex="0"></i>`); }
  $("#heatmap").innerHTML = cells.join("");
  const notes = S.notes.filter((n) => pickId === "all" || n.habitId === pickId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  $("#notes").innerHTML = notes.map((n) => { const h = S.habits.find((x) => x.id === n.habitId);
    return `<div class="note"><small>${n.date.split("-").reverse().join("/")}${h ? " · " + esc(h.name) : ""}</small>${esc(n.text)}</div>`; }).join("") || '<p class="muted"><small>Sem notas ainda.</small></p>';
  $("#noteForm").style.display = pickId === "all" ? "none" : "flex"; $("#delHabit").style.display = pickId === "all" ? "none" : "block";
}

/* ---------- EVOLUÇÃO ---------- */
function series() {
  const fd = firstDay(), out = [], today = new Date(), mn = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  for (let i = 11; i >= 0; i--) {
    let days = [], label;
    if (range === "w") { for (let j = 0; j < 7; j++) days.push(iso(addDays(today, -(i * 7 + j)))); label = days[6].slice(8) + "/" + days[6].slice(5, 7); }
    else { const m = new Date(today.getFullYear(), today.getMonth() - i, 1), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      for (let j = 1; j <= n; j++) { const d = new Date(m.getFullYear(), m.getMonth(), j); if (d <= today) days.push(iso(d)); } label = mn[m.getMonth()]; }
    const valid = fd ? days.filter((d) => d >= fd) : [];
    out.push({ label, pct: valid.length ? Math.round((valid.reduce((a, d) => a + rateOf(d), 0) / valid.length) * 100) : 0, mins: days.reduce((a, d) => a + minsOf(d), 0), has: valid.length > 0 });
  }
  return out;
}
function renderEvo() {
  const pts = series(), W = 320, H = 130, px = 14, n = pts.length;
  const X = (i) => px + (i * (W - 2 * px)) / (n - 1), Y = (p) => 10 + (H - 30) * (1 - p / 100);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(p.pct).toFixed(1)}`).join(" ");
  const area = `${line} L${X(n - 1)},${H - 20} L${X(0)},${H - 20} Z`;
  $("#evoChart").innerHTML = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a1538" stop-opacity=".35"/><stop offset="1" stop-color="#8a1538" stop-opacity="0"/></linearGradient></defs>
    ${[0, 50, 100].map((v) => `<line x1="${px}" x2="${W - px}" y1="${Y(v)}" y2="${Y(v)}" stroke="#f6dbe4" stroke-dasharray="3 4"/>`).join("")}
    <path d="${area}" fill="url(#g)"/><path d="${line}" fill="none" stroke="#8a1538" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.pct)}" r="${i === n - 1 ? 4.5 : 2.8}" fill="${i === n - 1 ? "#5f0d27" : "#8a1538"}"/>`).join("")}
    ${pts.map((p, i) => (i % 2 === (n - 1) % 2 ? `<text x="${X(i)}" y="${H - 4}" font-size="8.5" fill="#a3707f" text-anchor="middle">${p.label}</text>` : "")).join("")}</svg>
    <div class="evoinfo"><span>Atual: <b>${pts[n - 1].pct}%</b></span><span>Melhor: <b>${Math.max(...pts.map((p) => p.pct))}%</b></span><span>Tempo no período: <b>${fmtMin(pts[n - 1].mins)}</b></span></div>`;
}
function renderTrends() {
  const days = [...Array(30)].map((_, i) => iso(addDays(new Date(), -i)));
  renderRhythm();
  const all = Object.keys(S.logs);
  $("#totHours").textContent = fmtMin(all.reduce((a, d) => a + minsOf(d), 0)); $("#totDays").textContent = all.filter((d) => logOf(d).length).length;
  $("#avgFocus").textContent = fmtMin(days.reduce((a, d) => a + minsOf(d), 0) / 30);
  const mv = days.map((d) => S.mood[d]).filter(Boolean); $("#avgMood").textContent = mv.length ? (mv.reduce((a, b) => a + b, 0) / mv.length).toFixed(1) : "–";
  renderEvo();
  const colors = ["#6b0f2b", "#c9456f", "#e6a1b6", "#fbcfdd"], per = S.dreams.map((d) => ({ d, m: 0 }));
  days.forEach((day) => S.habits.filter((h) => logOf(day).includes(h.id)).forEach((h) => { const x = per.find((p) => p.d.id === h.dreamId); if (x) x.m += minOf(day, h); }));
  const tot = per.reduce((a, p) => a + p.m, 0); let acc = 0;
  $("#donut").style.background = tot ? `conic-gradient(${per.map((p, i) => { const s = acc; acc += (p.m / tot) * 100; return `${colors[i % 4]} ${s}% ${acc}%`; }).join(",")})` : "#fbe6ed";
  $("#donutTxt").textContent = fmtMin(tot);
  $("#donutLegend").innerHTML = per.map((p, i) => `<div class="lg"><i style="background:${colors[i % 4]}"></i><span>${esc(p.d.name)}<br><small>${fmtMin(p.m)}</small></span></div>`).join("") || '<small class="muted">Cadastre um sonho e vincule seus hábitos para ver a divisão do tempo.</small>';
}

/* ---------- SONHOS ---------- */
function renderDreams() {
  $("#dreamList").innerHTML = S.dreams.map((d, i) => {
    const hs = S.habits.filter((h) => h.dreamId === d.id); let done = 0, total = 0;
    for (let k = 0; k < 30; k++) { const l = logOf(iso(addDays(new Date(), -k))); hs.forEach((h) => { total++; if (l.includes(h.id)) done++; }); }
    const p = total ? Math.round((done / total) * 100) : 0;
    return `<div class="card"><div class="dhead">${tile(d.icon, i)}<strong>${esc(d.name)}</strong><button class="del" data-deldream="${d.id}">${ic("trash")}</button></div>
      <small class="muted">${esc(d.why)}</small><div class="row between" style="margin-top:10px"><small>Constância · 30 dias</small><b>${p}%</b></div>
      <div class="bar pale"><div style="width:${p}%"></div></div><small class="muted">${hs.length} hábito(s) vinculado(s)</small></div>`; }).join("") || `<div class="card empty"><b>Nenhum sonho cadastrado</b><small class="muted">Adicione seus objetivos em <b>+ Novo sonho</b> abaixo.<br>Ex.: <i>Fazer uma viagem · Aprender um idioma · Nova carreira</i></small></div>`;
  $("#savingsList").innerHTML = S.goals.map((g, i) => {
    const s = goalSaved(g.id), pc = Math.min(100, Math.round((s / g.target) * 100));
    const hist = S.deposits.filter((d) => d.goalId === g.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
    return `<div class="card"><div class="dhead">${tile(g.icon, i + 1)}<strong>${esc(g.name)}</strong><button class="del" data-delgoal="${g.id}">${ic("trash")}</button></div>
      <div class="money" style="margin-top:10px">${brl(s)} <small>de ${brl(g.target)}</small></div><div class="bar pale"><div style="width:${pc}%"></div></div>
      <small class="muted">${pc}% · faltam ${brl(Math.max(0, g.target - s))}</small>
      <form class="dep" data-goal="${g.id}"><input type="number" step="0.01" min="0.01" placeholder="Valor guardado (R$)" required><button class="primary">Guardar</button></form>
      <div class="hist">${hist.map((d) => `<div><span>${d.date.split("-").reverse().join("/")}</span><span>+ ${brl(d.amount)}</span></div>`).join("")}</div></div>`; }).join("") || `<div class="card empty"><b>Nenhuma meta de economia</b><small class="muted">Crie uma caixinha em <b>+ Nova meta de economia</b> abaixo.<br>Ex.: <i>Reserva de emergência · Viagem de férias · Curso</i></small></div>`;
}

function render() {
  const opts = '<option value="">Sem sonho vinculado</option>' + S.dreams.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join("");
  $("#habitDream").innerHTML = opts; $("#goalDream").innerHTML = opts;
  renderHome(); renderHabit(); renderTrends(); renderDreams();
}

/* ---------- eventos ---------- */
document.querySelectorAll(".bottom button").forEach((b) => (b.onclick = () => {
  document.querySelectorAll(".bottom button").forEach((x) => x.classList.toggle("active", x === b));
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === "v-" + b.dataset.v)); window.scrollTo(0, 0); }));
$("#weekChips").onclick = (e) => { const c = e.target.closest("[data-day]"); if (c) { sel = new Date(c.dataset.day + "T12:00"); render(); } };
$("#editBtn").onclick = () => { editing = !editing; renderHome(); };
$("#habitList").onclick = (e) => {
  const tc = e.target.closest("[data-time]"); if (tc) return openTime(tc.dataset.time);
  const d = e.target.closest("[data-delhabit]");
  if (d) { if (confirm("Remover este hábito e o histórico dele?")) { S.habits = S.habits.filter((h) => h.id !== d.dataset.delhabit); db.del && sb && db.del("habits", d.dataset.delhabit); save(); render(); } return; }
  if (editing) return;
  const c = e.target.closest(".habit"); if (!c) return;
  const day = iso(sel), l = new Set(logOf(day)), id = c.dataset.id;
  if (l.has(id)) { l.delete(id); if (S.mins[day]) delete S.mins[day][id]; sb && db.logOff(id, day); } else { l.add(id); sb && db.logOn(id, day); toast("Boa! Mais um passo."); }
  S.logs[day] = [...l]; save(); render();
};
$("#mood").oninput = (e) => { S.mood[iso(sel)] = +e.target.value; $("#moodVal").textContent = e.target.value; };
$("#mood").onchange = (e) => { sb && db.mood(iso(sel), +e.target.value); save(); renderHabit(); renderTrends(); };
$("#heatmap").onclick = (e) => { const c = e.target.closest("[data-day]"); if (c) openDayInfo(c.dataset.day); };
$("#heatmap").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { const c = e.target.closest("[data-day]"); if (c) { e.preventDefault(); openDayInfo(c.dataset.day); } } };
$("#habitPick").onchange = (e) => { pickId = e.target.value; renderHabit(); };
$("#rangeSeg").onclick = (e) => { const b = e.target.closest("[data-r]"); if (!b) return; range = b.dataset.r;
  document.querySelectorAll("#rangeSeg button").forEach((x) => x.classList.toggle("on", x === b)); renderEvo(); };
$("#noteForm").onsubmit = (e) => { e.preventDefault(); const n = { id: uuid(), habitId: pickId, date: iso(new Date()), text: new FormData(e.target).get("text") };
  S.notes.push(n); sb && db.note(n); e.target.reset(); save(); renderHabit(); toast("Nota salva"); };
$("#delHabit").onclick = () => { if (confirm("Remover este hábito e o histórico dele?")) { const id = pickId; S.habits = S.habits.filter((h) => h.id !== id); pickId = "all"; sb && db.del("habits", id); save(); render(); } };
$("#habitForm").onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target);
  const h = { id: uuid(), name: f.get("name"), icon: pickedIcon(e.target, "habit"), minutes: +f.get("minutes") || 10, dreamId: f.get("dreamId") };
  S.habits.push(h); sb && db.habit(h); e.target.reset(); save(); render(); toast("Hábito criado"); };
$("#dreamForm").onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target);
  const d = { id: uuid(), name: f.get("name"), icon: pickedIcon(e.target, "dream"), why: f.get("why") }; S.dreams.push(d); sb && db.dream(d); e.target.reset(); save(); render(); };
$("#goalForm").onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target);
  const g = { id: uuid(), name: f.get("name"), icon: pickedIcon(e.target, "goal"), target: +f.get("target"), dreamId: f.get("dreamId") }; S.goals.push(g); sb && db.goal(g); e.target.reset(); save(); render(); };
$("#dreamList").onclick = (e) => { const b = e.target.closest("[data-deldream]");
  if (b && confirm("Remover sonho?")) { S.dreams = S.dreams.filter((d) => d.id !== b.dataset.deldream); S.habits.forEach((h) => h.dreamId === b.dataset.deldream && (h.dreamId = "")); sb && db.del("dreams", b.dataset.deldream); save(); render(); } };
$("#savingsList").onclick = (e) => { const b = e.target.closest("[data-delgoal]");
  if (b && confirm("Remover meta e depósitos?")) { S.goals = S.goals.filter((g) => g.id !== b.dataset.delgoal); S.deposits = S.deposits.filter((d) => d.goalId !== b.dataset.delgoal); sb && db.del("goals", b.dataset.delgoal); save(); render(); } };
$("#savingsList").addEventListener("submit", (e) => { e.preventDefault(); const f = e.target.closest("[data-goal]"); if (!f) return;
  const v = +f.querySelector("input").value; if (!(v > 0)) return;
  const d = { id: uuid(), goalId: f.dataset.goal, amount: v, date: iso(new Date()) }; S.deposits.push(d); sb && db.deposit(d); save(); render(); toast("Mais perto do sonho"); });
$("#exportBtn").onclick = () => { const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: "application/json" })); a.download = "rumo-aos-sonhos-backup.json"; a.click(); };
$("#importFile").onchange = async (e) => { if (sb) { alert("A importação está disponível só no modo local. Na nuvem seus dados já ficam salvos."); return; }
  try { S = Object.assign(defaults(), JSON.parse(await e.target.files[0].text())); save(); render(); toast("Importado"); } catch { alert("Arquivo inválido."); } };

/* ---------- ritmo (antigo momentum) ---------- */
function avgRate(offset) {
  const fd = firstDay(); if (!fd) return null;
  const ds = [...Array(30)].map((_, i) => iso(addDays(new Date(), -(offset + i)))).filter((d) => d >= fd);
  return ds.length ? (ds.reduce((a, d) => a + rateOf(d), 0) / ds.length) * 100 : null;
}
function renderRhythm() {
  const cur = avgRate(0), prev = avgRate(30), c = Math.round(cur ?? 0);
  $("#ringPct").textContent = c + "%"; $("#momBar").style.width = c + "%";
  let tag = "Começando", cmp = "Ainda não há 30 dias anteriores para comparar.";
  if (prev !== null) { const diff = Math.round(cur - prev); tag = diff >= 5 ? "Subindo" : diff <= -5 ? "Caindo" : "Estável";
    cmp = diff === 0 ? "Igual aos 30 dias anteriores." : `${diff > 0 ? "+" : ""}${diff} pontos em relação aos 30 dias anteriores.`; }
  else if (cur !== null) tag = c >= 70 ? "Ótimo início" : "Em construção";
  $("#momTag").textContent = tag;
  $("#momTxt").textContent = `Você concluiu ${c}% dos hábitos planejados. ${cmp}`;
}

/* ---------- janelas (tempo do dia e perfil) ---------- */
function openSheet(html) { $("#sheetBox").innerHTML = html; $("#sheet").hidden = false; }
function closeSheet() { $("#sheet").hidden = true; }
$("#sheet").onclick = (e) => { if (e.target.id === "sheet") closeSheet(); };

function openDayInfo(day) {
  const dt = new Date(day + "T12:00"), label = dt.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const doneIds = logOf(day), mood = S.mood[day], mins = minsOf(day);
  const hs = pickId === "all" ? S.habits : S.habits.filter((h) => h.id === pickId);
  const dayNotes = S.notes.filter((n) => n.date === day && (pickId === "all" || n.habitId === pickId));
  openSheet(`
    <h3 style="text-transform:capitalize">${esc(label)}</h3>
    <div class="day-summary">
      <div class="day-stat"><b>${doneIds.length}/${S.habits.length}</b><small>Hábitos</small></div>
      <div class="day-stat"><b>${fmtMin(mins)}</b><small>Foco</small></div>
      <div class="day-stat"><b>${mood != null ? mood + "/10" : "–"}</b><small>Humor</small></div>
    </div>
    <div class="day-list">
      ${hs.map((h) => {
        const ok = doneIds.includes(h.id);
        return `<div class="day-item ${ok ? "ok" : ""}">${ic(ok ? "check" : h.icon)}<span>${esc(h.name)}</span><small>${ok ? minOf(day, h) + "m" : "não feito"}</small></div>`;
      }).join("") || '<small class="muted">Nenhum hábito cadastrado.</small>'}
    </div>
    ${dayNotes.length ? `<div class="day-list">${dayNotes.map((n) => `<div class="note" style="margin:0"><small>Nota</small>${esc(n.text)}</div>`).join("")}</div>` : ""}
    <button type="button" class="primary full" id="goDayBtn">Editar este dia em Hoje</button>
    <button type="button" class="ghost" id="closeDayBtn">Fechar</button>
  `);
  $("#goDayBtn").onclick = () => {
    sel = dt; closeSheet();
    document.querySelector('.bottom button[data-v="home"]').click();
    render();
  };
  $("#closeDayBtn").onclick = closeSheet;
}

function openTime(id) {
  const h = S.habits.find((x) => x.id === id), day = iso(sel); if (!h) return;
  openSheet(`<h3>${esc(h.name)}</h3><small class="muted">Quanto tempo você fez neste dia? Padrão: ${h.minutes} min</small>
    <div class="stepper"><button type="button" data-step="-5">−5</button><input id="tmVal" type="number" min="0" max="600" value="${minOf(day, h)}"><button type="button" data-step="5">+5</button></div>
    <div class="chips">${[10, 15, 20, 30, 45, 60].map((m) => `<button type="button" class="soft" data-set="${m}">${m}m</button>`).join("")}</div>
    <button class="primary full" id="tmSave">Salvar e concluir</button>
    <button class="ghost" id="tmReset">Voltar ao padrão (${h.minutes} min)</button>`);
  const inp = $("#tmVal");
  $("#sheetBox").onclick = (e) => { const st = e.target.closest("[data-step]"), se = e.target.closest("[data-set]");
    if (st) inp.value = Math.max(0, (+inp.value || 0) + +st.dataset.step); if (se) inp.value = se.dataset.set; };
  $("#tmSave").onclick = () => { setMinutes(h, day, Math.max(0, Math.min(600, Math.round(+inp.value || 0)))); closeSheet(); };
  $("#tmReset").onclick = () => { setMinutes(h, day, null); closeSheet(); };
}
function setMinutes(h, day, m) {
  const l = new Set(logOf(day)), was = l.has(h.id);
  S.mins[day] ||= {};
  if (m === null) delete S.mins[day][h.id]; else S.mins[day][h.id] = m;
  if (m === null && !was) { save(); render(); return; }
  l.add(h.id); S.logs[day] = [...l];
  sb && db.logOn(h.id, day, m); save(); render(); toast("Tempo atualizado");
}

function resizeImage(file, size = 256) {
  return new Promise((res, rej) => { const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const c = document.createElement("canvas"); c.width = c.height = size; const s = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size); URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.85)); };
    img.onerror = rej; img.src = url; });
}
function openProfile() {
  let photo = S.avatar || "";
  openSheet(`<h3>Meu perfil</h3><div class="pavatar avatar" id="pPrev"></div>
    <div class="row" style="justify-content:center"><label class="soft btn">${ic("upload")} Trocar foto<input type="file" id="pFile" accept="image/*" hidden></label><button type="button" class="soft" id="pRemove">Remover foto</button></div>
    <label class="lbl">Nome<input id="pName" maxlength="30" value="${esc(userName())}"></label>
    <label class="lbl">Meta diária de estudo (minutos)<input id="pGoal" type="number" min="5" step="5" value="${S.dailyMinutes}"></label>
    <button class="primary full" id="pSave">Salvar</button>
    <button type="button" class="soft sm full" id="pShareLink" style="justify-content:center;padding:9px">${ic("share")} Compartilhar link de download do app</button>`);
  const prev = () => fillAvatar($("#pPrev"), photo, $("#pName").value || "?"); prev();
  $("#pName").oninput = prev;
  $("#pFile").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { photo = await resizeImage(f); prev(); } catch { toast("Não consegui ler essa imagem"); } };
  $("#pRemove").onclick = () => { photo = ""; prev(); };
  $("#pShareLink").onclick = async () => {
    const url = location.origin + location.pathname.replace(/index\.html$/, "") + "?instalar=1";
    if (navigator.share) { try { await navigator.share({ title: "Rumo aos Sonhos", text: "Baixe o app Rumo aos Sonhos:", url }); return; } catch {} }
    try { await navigator.clipboard.writeText(url); toast("Link copiado!"); } catch { prompt("Copie o link:", url); }
  };
  $("#pSave").onclick = () => { S.displayName = $("#pName").value.trim(); S.avatar = photo; S.dailyMinutes = Math.max(5, +$("#pGoal").value || 60);
    sb && db.profile(); save(); render(); closeSheet(); toast("Perfil atualizado"); };
}
$("#avatar").onclick = openProfile;

/* ---------- autenticação ---------- */
function showAuth() { $("#app").hidden = true; $("#auth").hidden = false; }
async function enter() {
  $("#auth").hidden = true; $("#app").hidden = false; $("#logoutBtn").hidden = false;
  try { await loadCloud(); } catch (e) { toast("Erro ao carregar: " + e.message); }
  render();
}
function msg(t, ok) { const m = $("#authMsg"); m.textContent = t; m.className = "authmsg" + (ok ? " ok" : ""); }
if (sb) {
  $("#authForm").onsubmit = async (e) => { e.preventDefault(); msg("Entrando…", true); const f = new FormData(e.target);
    const { data, error } = await sb.auth.signInWithPassword({ email: f.get("email"), password: f.get("password") });
    if (error) return msg(error.message === "Invalid login credentials" ? "E-mail ou senha incorretos." : error.message);
    user = data.user; enter(); };
  $("#btnSignup").onclick = async () => { const f = new FormData($("#authForm")); msg("Criando conta…", true);
    const { data, error } = await sb.auth.signUp({ email: f.get("email"), password: f.get("password"), options: { data: { name: f.get("name") || "" } } });
    if (error) return msg(error.message);
    if (data.session) { user = data.user; enter(); } else msg("Conta criada! Confirme o e-mail que enviamos e depois entre.", true); };
  $("#logoutBtn").onclick = async () => { await sb.auth.signOut(); user = null; S = defaults(); showAuth(); };
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");

/* ---------- instalação inteligente do PWA (?instalar=1 e banner) ---------- */
let deferredInstall = null;
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isInAppBrowser = () => /FBAN|FBAV|Instagram|WhatsApp|Line\/|TikTok/i.test(navigator.userAgent);
const wantsInstallParam = () => new URLSearchParams(location.search).has("instalar") || new URLSearchParams(location.search).has("install");

function updateInstallBar() {
  const bar = $("#installBar");
  if (!bar) return;
  if (isStandalone() || (!wantsInstallParam() && localStorage.getItem("sonhos-hide-install") === "1")) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
}

function openInstallSheet() {
  const inApp = isInAppBrowser();
  if (deferredInstall) {
    openSheet(`
      <div class="inst-hero">
        <img src="icon-192.png?v=11" alt="" width="64" height="64" class="inst-appico">
        <h3>Baixar Rumo aos Sonhos</h3>
        <small class="muted">Instale na tela inicial para abrir em tela cheia como aplicativo.</small>
      </div>
      <button type="button" class="primary full" id="doNativeInstall">${ic("download")} Instalar agora</button>
      <button type="button" class="ghost" id="closeInstSheet">Agora não</button>`);
    $("#doNativeInstall").onclick = async () => {
      closeSheet();
      deferredInstall.prompt();
      const res = await deferredInstall.userChoice;
      if (res?.outcome === "accepted") { deferredInstall = null; $("#installBar").hidden = true; }
    };
    $("#closeInstSheet").onclick = closeSheet;
    return;
  }
  const warn = inApp ? `<div class="banner" style="margin:0">Você abriu por dentro de outro app (WhatsApp/Instagram). Toque no menu do canto e escolha <b>Abrir no ${isIOS() ? "Safari" : "Chrome"}</b> antes de instalar.</div>` : "";
  if (isIOS()) {
    openSheet(`
      <div class="inst-hero">
        <img src="icon-192.png?v=11" alt="" width="64" height="64" class="inst-appico">
        <h3>Instalar no iPhone</h3>
        <small class="muted">Leva 5 segundos pelo Safari:</small>
      </div>
      ${warn}
      <div class="inst-steps">
        <div class="inst-step"><span class="tile t0">${ic("share")}</span><div><b>1. Toque em Compartilhar</b><small class="muted">Na barra inferior (ou superior) do Safari</small></div></div>
        <div class="inst-step"><span class="tile t2">${ic("addbox")}</span><div><b>2. Adicionar à Tela de Início</b><small class="muted">Role as opções e confirme em <b>Adicionar</b></small></div></div>
      </div>
      <button type="button" class="primary full" id="closeInstSheet">Entendi</button>`);
  } else {
    openSheet(`
      <div class="inst-hero">
        <img src="icon-192.png?v=11" alt="" width="64" height="64" class="inst-appico">
        <h3>Instalar aplicativo</h3>
        <small class="muted">Adicione à sua tela inicial:</small>
      </div>
      ${warn}
      <div class="inst-steps">
        <div class="inst-step"><span class="tile t0">${ic("download")}</span><div><b>Menu do navegador (⋮)</b><small class="muted">Toque nos três pontinhos no topo e escolha <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.</small></div></div>
      </div>
      <button type="button" class="primary full" id="closeInstSheet">Entendi</button>`);
  }
  $("#closeInstSheet").onclick = closeSheet;
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstall = e;
  updateInstallBar();
  if (wantsInstallParam() && !$("#sheet").hidden) openInstallSheet();
});
window.addEventListener("appinstalled", () => {
  deferredInstall = null;
  $("#installBar").hidden = true;
  closeSheet();
  toast("Aplicativo instalado!");
});

$("#installBtn").onclick = async () => {
  if (deferredInstall) {
    deferredInstall.prompt();
    const res = await deferredInstall.userChoice;
    if (res?.outcome === "accepted") { deferredInstall = null; $("#installBar").hidden = true; }
  } else {
    openInstallSheet();
  }
};
$("#installClose").onclick = () => {
  localStorage.setItem("sonhos-hide-install", "1");
  $("#installBar").hidden = true;
};

/* ---------- virada automática de dia e saudação ---------- */
let lastToday = iso(new Date()), lastHour = new Date().getHours();
function syncClock() {
  if ($("#app").hidden) return;
  const now = new Date(), today = iso(now), h = now.getHours();
  if (today !== lastToday) {
    if (iso(sel) === lastToday) sel = now;
    lastToday = today; lastHour = h;
    render();
  } else if (h !== lastHour) {
    lastHour = h;
    renderHome();
  }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) syncClock(); });
window.addEventListener("focus", syncClock);
setInterval(syncClock, 60000);

/* ---------- início ---------- */
(async function boot() {
  paintIcons(); iconPickers();
  updateInstallBar();
  if (wantsInstallParam() && !isStandalone()) setTimeout(openInstallSheet, 250);
  if (!sb) {
    try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(defaults(), JSON.parse(r)); } catch (e) {}
    $("#banner").hidden = false; $("#app").hidden = false; render(); return;
  }
  const { data } = await sb.auth.getSession();
  if (data.session) { user = data.session.user; enter(); } else showAuth();
})();
