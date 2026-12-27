/* Premier Manager 26/27 - phone interface */
"use strict";
{
const KEY = "pm2627_save_v1";
const $ = s => document.querySelector(s);
const app = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const COLORS = {
  ARS: ["#ef0107", "#ffffff"], AVL: ["#670e36", "#95bfe5"], BOU: ["#da291c", "#111111"], BRE: ["#e30613", "#ffffff"],
  BHA: ["#0057b8", "#ffffff"], CHE: ["#034694", "#dba111"], COV: ["#59cbe8", "#ffffff"], CRY: ["#1b458f", "#c4122e"],
  EVE: ["#003399", "#ffffff"], FUL: ["#ffffff", "#111111"], HUL: ["#f5a12d", "#111111"], IPS: ["#3a64a3", "#ffffff"],
  LEE: ["#ffffff", "#1d428a"], LIV: ["#c8102e", "#f6eb61"], MCI: ["#6cabdd", "#ffffff"], MUN: ["#da291c", "#fbe122"],
  NEW: ["#241f20", "#ffffff"], NFO: ["#dd0000", "#ffffff"], SUN: ["#eb172b", "#ffffff"], TOT: ["#ffffff", "#132257"],
  WHU: ["#7a263a", "#1bb1e7"], WOL: ["#fdb913", "#231f20"], BUR: ["#6c1d45", "#99d6ea"], LEI: ["#003090", "#fdbe11"],
  SOU: ["#d71920", "#ffffff"], MID: ["#e11b22", "#ffffff"],
};
function crest(k, size) {
  size = size || 36;
  const [a, b] = COLORS[k] || clubColours(k) || ["#666", "#fff"];
  const light = ["#ffffff", "#f5a12d", "#59cbe8", "#6cabdd", "#fdb913", "#ffd500", "#ffe500", "#ffed00", "#fff200", "#fbee23", "#ffe667", "#fde100", "#ffd200", "#87ceeb", "#8ac3ee", "#87d8f7", "#88d1f1", "#5aa9e6", "#2faee0", "#ffd700", "#f2b035", "#f68712", "#f78f1e", "#f58220"].includes(a);
  return `<span class="crest" style="width:${size}px;height:${size}px;background:${a};border-color:${b};color:${light ? "#111" : "#fff"};font-size:${Math.round(size * .36)}px">${esc(k.startsWith("E_") ? k.slice(2) : k)}</span>`;
}
const ovrCls = o => o >= 85 ? "o5" : o >= 80 ? "o4" : o >= 74 ? "o3" : o >= 68 ? "o2" : "o1";
const ovrB = o => `<span class="ovr ${ovrCls(o)}">${o}</span>`;
const moraleTxt = m => m < 25 ? ["Very low", "bad"] : m < 45 ? ["Low", "bad"] : m < 60 ? ["Okay", "warn"] : m < 78 ? ["Good", "good"] : ["Superb", "good"];
const fitCls = f => f >= 90 ? "good" : f >= 75 ? "warn" : "bad";
const pct = x => Math.round(x * 100) + "%";

let view = "home", tab = {}, live = null, saveTimer = null, sortBy = "pos";

// ---------------------------------------------------------------- persistence (3 career slots, IndexedDB)
let slot = null;
const DBN = "pm2627", STORE = "saves";
let dbp = null;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    try { const r = indexedDB.open(DBN, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }
    catch (e) { rej(e); }
  });
  return dbp;
}
async function dget(k) {
  try { const d = await db(); return await new Promise((res, rej) => { const q = d.transaction(STORE).objectStore(STORE).get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
  catch (e) { try { const t = localStorage.getItem("pm_" + k); return t ? JSON.parse(t) : undefined; } catch (e2) { return undefined; } }
}
async function dput(k, v) {
  try { const d = await db(); await new Promise((res, rej) => { const tx = d.transaction(STORE, "readwrite"); tx.objectStore(STORE).put(v, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); return true; }
  catch (e) { try { localStorage.setItem("pm_" + k, JSON.stringify(v)); return true; } catch (e2) { return false; } }
}
async function ddel(k) {
  try { const d = await db(); await new Promise(res => { const tx = d.transaction(STORE, "readwrite"); tx.objectStore(STORE).delete(k); tx.oncomplete = res; tx.onerror = res; }); } catch (e) { }
  try { localStorage.removeItem("pm_" + k); } catch (e) { }
}
function metaOf() { const c = myClub(); return { name: S.mgr.name, club: c ? c.name : "Unemployed", when: when(), rep: Math.round(S.mgr.rep), updated: Date.now() }; }
let saving = false, savePending = false;
function save(now) {
  if (!S || !slot) return Promise.resolve();
  clearTimeout(saveTimer);
  const run = async () => {
    if (saving) { savePending = true; return; }
    saving = true;
    const ok = await dput("slot" + slot, S); await dput("meta" + slot, metaOf());
    saving = false;
    if (!ok) toast("Couldn't save. Your phone may be low on storage.");
    if (savePending) { savePending = false; await run(); }
  };
  if (now) return run();
  saveTimer = setTimeout(run, 500);
  return Promise.resolve();
}
async function migrateOldLocal() {
  try {
    const t = localStorage.getItem(KEY); if (!t) return;
    if (await dget("meta1")) return;
    migrate(JSON.parse(t)); slot = 1; await save(true);
    localStorage.removeItem(KEY); S = null; slot = null;
  } catch (e) { }
}
async function openSlot(n) {
  app.innerHTML = `<div class="loadmsg">Loading career…</div>`;
  const st = await dget("slot" + n);
  if (!st) { toast("That save couldn't be loaded."); startScreen(); return; }
  migrate(st); Object.values(S.players).forEach(playerDefaults); Object.values(S.clubs).forEach(c => { if (!c.cups) c.cups = []; });
  slot = n; live = null; view = "home"; tab = {};
  refreshStaffC();
  await save(true);
  render();
}
async function exportCode() {
  const json = JSON.stringify(S);
  try {
    if (window.CompressionStream) {
      const st = new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"));
      const buf = new Uint8Array(await new Response(st).arrayBuffer());
      let bin = ""; for (let i = 0; i < buf.length; i += 8192) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
      return "PMZ1:" + btoa(bin);
    }
  } catch (e) { }
  return "PMJ1:" + btoa(unescape(encodeURIComponent(json)));
}
async function importCode(code) {
  code = code.trim();
  if (code.startsWith("PMZ1:")) {
    const bin = atob(code.slice(5)); const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const st = new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"));
    return JSON.parse(await new Response(st).text());
  }
  if (code.startsWith("PMJ1:")) return JSON.parse(decodeURIComponent(escape(atob(code.slice(5)))));
  return JSON.parse(code);
}

// ---------------------------------------------------------------- modal helpers
let sheetResolve = null;
function closeSheet(val) {
  const bg = $(".sheet-bg"); if (bg) bg.remove();
  const r = sheetResolve; sheetResolve = null; if (r) r(val);
}
function sheet(title, html, opts) {
  opts = opts || {};
  closeSheet(null);
  return new Promise(res => {
    sheetResolve = res;
    const bg = document.createElement("div"); bg.className = "sheet-bg";
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">${opts.noClose ? "" : `<button class="x" aria-label="Close" data-close>×</button>`}<h2>${esc(title)}</h2><div class="sb">${html}</div></div>`;
    bg.addEventListener("click", e => {
      if (e.target === bg && !opts.noClose) closeSheet(null);
      const c = e.target.closest("[data-close]"); if (c) closeSheet(null);
      const r = e.target.closest("[data-r]"); if (r) closeSheet(r.dataset.r);
    });
    document.body.appendChild(bg);
    if (opts.mount) opts.mount(bg.querySelector(".sb"));
  });
}
function choose(title, options, intro, noClose) {
  const html = (intro ? `<p class="muted">${intro}</p>` : "") + `<div class="list">` +
    options.map((o, i) => `<button class="li" data-r="${i}"><span class="main"><span class="nm">${o.label}</span>${o.sub ? `<span class="sub">${o.sub}</span>` : ""}</span>${o.right || ""}</button>`).join("") + `</div>`;
  return sheet(title, html, { noClose }).then(v => v == null ? null : +v);
}
function info(title, html, btn) { return sheet(title, html + `<p><button class="btn pri block" data-r="ok">${esc(btn || "OK")}</button></p>`); }
function confirmBox(title, html, yes, no) {
  return sheet(title, html + `<div class="row2" style="margin-top:14px"><button class="btn" data-r="no">${esc(no || "Cancel")}</button><button class="btn pri" data-r="yes">${esc(yes || "Yes")}</button></div>`).then(v => v === "yes");
}
function askNum(title, label, def, min, max, step, intro) {
  return new Promise(res => {
    sheet(title, (intro ? `<p class="muted">${intro}</p>` : "") + `<label class="f" for="nq">${esc(label)}</label><input id="nq" type="number" inputmode="decimal" step="${step || 1}" min="${min}" max="${max}" value="${def}"><p class="small bad" id="nqe"></p><button class="btn pri block" id="nqok">Confirm</button>`, {
      mount(el) {
        const inp = el.querySelector("#nq");
        el.querySelector("#nqok").onclick = () => {
          const v = parseFloat(inp.value);
          if (isNaN(v) || v < min || v > max) { el.querySelector("#nqe").textContent = `Enter a number from ${min} to ${max}.`; return; }
          sheetResolve = null; $(".sheet-bg").remove(); res(v);
        };
      }
    }).then(v => { if (v === null) res(null); });
  });
}
function toast(t) {
  const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d);
  document.querySelectorAll('.toast').forEach(x => x !== d && x.remove());
  setTimeout(() => d.remove(), 2000);
}

// ---------------------------------------------------------------- shell
const ICONS = {
  home: '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" fill="currentColor"/>',
  squad: '<circle cx="9" cy="8" r="3.5" fill="currentColor"/><circle cx="17" cy="9" r="2.6" fill="currentColor"/><path d="M2 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5zM15 20c0-2-.6-3.8-1.8-5 3.6-.8 8.8.4 8.8 5z" fill="currentColor"/>',
  tactics: '<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="9" r="1.8" fill="currentColor"/><circle cx="16" cy="9" r="1.8" fill="currentColor"/><circle cx="12" cy="15" r="1.8" fill="currentColor"/><path d="M8 9l4 6 4-6" stroke="currentColor" stroke-width="1.4" fill="none"/>',
  transfers: '<path d="M4 8h13l-3-3m6 11H7l3 3" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  more: '<circle cx="5" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="19" cy="12" r="2.2" fill="currentColor"/>',
};
function header() {
  const m = S.mgr, c = myClub();
  const ur = unread();
  let left;
  if (c) {
    const pos = S.phase === "preseason" ? null : positionOf(c.key);
    left = `${crest(c.key, 38)}<div class="grow"><div class="t1">${esc(c.name)}</div><div class="t2">${esc(when())}${pos ? ` · ${pos}${ordinal(pos)}` : ""} · ${money(c.balance)} · Board ${Math.round(m.conf)}%</div></div>`;
  } else left = `<div class="grow"><div class="t1">${esc(m.name)}</div><div class="t2">Unemployed · ${esc(when())} · Rep ${Math.round(m.rep)}</div></div>`;
  return `<div class="top">${left}<button class="pill" data-a="go" data-v="inbox" aria-label="Inbox">✉ ${ur}</button></div>`;
}
function nav() {
  const items = S.mgr.club ? [["home", "Home"], ["squad", "Squad"], ["tactics", "Tactics"], ["transfers", "Transfers"], ["more", "More"]]
    : [["home", "Home"], ["jobs", "Jobs"], ["table", "Table"], ["manager", "Profile"], ["more", "More"]];
  return `<nav class="nav">${items.map(([k, l]) => `<button class="${view === k ? "on" : ""}" data-a="go" data-v="${k}"><svg viewBox="0 0 24 24">${ICONS[k] || ICONS.more}</svg>${l}</button>`).join("")}</nav>`;
}
function render() {
  if (!S) { startScreen(); return; }
  if (live) { renderLive(); return; }
  if (view === "home") catchUp();
  const clubOnly = ["squad", "tactics", "transfers", "contracts", "club", "staff"];
  if (!S.mgr.club && clubOnly.includes(view)) view = "home";
  const V = VIEWS[view] || VIEWS.home;
  app.innerHTML = header() + `<div class="wrap">${V()}</div>` + nav();
  save();
}
function go(v) { view = v; window.scrollTo(0, 0); render(); }

// ---------------------------------------------------------------- main menu & new career
async function startScreen() {
  S = null; live = null; slot = null;
  app.innerHTML = `<div class="hero">
    <h1>Premier Manager 26/27</h1>
    <p>Take charge of a Premier League club with the real 2026/27 squads. Win the league, the FA Cup and Europe, wheel and deal across Europe's top five leagues and build a dynasty.</p>
    ${pitchArt()}
  </div>
  <div class="wrap" id="slots"><div class="loadmsg">Loading your careers…</div></div>`;
  await migrateOldLocal();
  const metas = []; for (let n = 1; n <= 3; n++) metas.push(await dget("meta" + n));
  $("#slots").innerHTML = `<h2 class="cond" style="font-size:30px;margin:4px 0 12px">Your careers</h2>` + metas.map((m, i) => {
    const n = i + 1;
    return m ? `<div class="card"><h3>${esc(m.name)}</h3><p class="muted" style="margin:0 0 10px">${esc(m.club)} · ${esc(m.when)} · Reputation ${m.rep}</p>
      <div class="row2"><button class="btn pri" data-a="openSlot" data-v="${n}">Play</button><button class="btn dang" data-a="delSlot" data-v="${n}">Delete</button></div></div>`
      : `<div class="card"><h3>Career slot ${n}</h3><p class="muted" style="margin:0 0 10px">Empty</p><button class="btn pri block" data-a="newSlot" data-v="${n}">New career</button></div>`;
  }).join("") + `<div class="card"><h3>Restore from a backup code</h3><p class="small muted">Paste a code you copied from Save & backup. It goes into the first empty slot.</p>
    <textarea id="imp" aria-label="Backup code"></textarea><p><button class="btn block" data-a="importStart">Restore career</button></p></div>
    <p class="small muted">Squads reflect the summer 2026 window. Ratings, wages and values are game estimates. Clubs from outside Europe's big five leagues use generated players.</p>`;
}
function newCareerForm(n) {
  app.innerHTML = `<div class="hero"><h1 style="font-size:40px">New career</h1><p>Career slot ${n}</p></div><div class="wrap"><div class="card">
      <label class="f" for="mn">Manager name</label><input id="mn" type="text" autocomplete="off" value="">
      <label class="f" for="ma">Age</label><input id="ma" type="number" inputmode="numeric" value="42" min="28" max="70">
      <label class="f">Background</label>
      <div class="chips" id="bgc">
        <button class="chip" data-bg="Sunday League"><b>Sunday League</b><br><span class="small muted">Low reputation, sharp tactics and youth eye</span></button>
        <button class="chip on" data-bg="Former Pro"><b>Former Pro</b><br><span class="small muted">Moderate reputation, good man-manager</span></button>
        <button class="chip" data-bg="International Legend"><b>International Legend</b><br><span class="small muted">Big name, big motivator</span></button>
      </div>
      <label class="f">Mode</label>
      <div class="chips" id="mdc">
        <button class="chip on" data-md="career"><b>Career</b><br><span class="small muted">Clubs must want you; you can be sacked</span></button>
        <button class="chip" data-md="sandbox"><b>Sandbox</b><br><span class="small muted">Any club, no sackings</span></button>
      </div>
      <div class="row2" style="margin-top:14px"><button class="btn" id="backbtn">Back</button><button class="btn pri" id="startbtn">Start career</button></div>
    </div></div>`;
  app.querySelectorAll("#bgc .chip,#mdc .chip").forEach(b => b.onclick = () => { b.parentElement.querySelectorAll(".chip").forEach(x => x.classList.remove("on")); b.classList.add("on"); });
  $("#backbtn").onclick = () => startScreen();
  $("#startbtn").onclick = () => {
    const name = $("#mn").value.trim() || "The Gaffer";
    const age = clamp(parseInt($("#ma").value) || 42, 28, 70);
    const bg = $("#bgc .on").dataset.bg, sb = $("#mdc .on").dataset.md === "sandbox";
    app.innerHTML = `<div class="loadmsg">Building Europe's football world…</div>`;
    setTimeout(() => { newGame(name, age, bg, sb); slot = n; pickClub(); }, 30);
  };
}
function pitchArt() {
  return `<svg viewBox="0 0 340 120" style="width:100%;max-width:520px;display:block;margin:18px auto 0" aria-hidden="true">
  <rect x="2" y="2" width="336" height="116" rx="8" fill="#1e7a49" stroke="#e9f5ec" stroke-width="2"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${2 + i * 56}" y="2" width="28" height="116" fill="#1a6d41"/>`).join("")}
  <line x1="170" y1="2" x2="170" y2="118" stroke="#e9f5ec" stroke-width="2"/><circle cx="170" cy="60" r="22" fill="none" stroke="#e9f5ec" stroke-width="2"/>
  <rect x="2" y="30" width="40" height="60" fill="none" stroke="#e9f5ec" stroke-width="2"/><rect x="298" y="30" width="40" height="60" fill="none" stroke="#e9f5ec" stroke-width="2"/>
  ${[[60, 40], [60, 80], [100, 25], [100, 60], [100, 95], [140, 45], [140, 75]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffd43b" stroke="#1d1a05" stroke-width="1.5"/>`).join("")}
  ${[[280, 60], [240, 35], [240, 85], [210, 20], [210, 60], [210, 100], [190, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#f7f5ee" stroke="#0c2b20" stroke-width="1.5"/>`).join("")}
  <circle cx="176" cy="66" r="3.5" fill="#fff"/></svg>`;
}
async function pickClub() {
  const all = plClubs().sort((a, b) => C(b).rep - C(a).rep);
  let offers = S.sandbox ? all : all.filter(k => C(k).rep <= S.mgr.rep + 38);
  if (!S.sandbox && offers.length < 4) offers = all.slice(-6);
  app.innerHTML = `<div class="hero"><h1 style="font-size:40px">Choose your club</h1><p>${S.sandbox ? "Sandbox: every club is open to you." : `Reputation ${S.mgr.rep} (${repLabel(S.mgr.rep)}). These clubs will interview you.`}</p></div>
  <div class="wrap"><div class="card"><div class="list">${offers.map(k => {
    const c = C(k);
    return `<button class="li" data-k="${k}">${crest(k)}<span class="main"><span class="nm">${esc(c.name)}</span><span class="sub">Squad ${strength(k).toFixed(1)} · Budget ${money(c.balance)} · ${esc(targetText(c.target))}</span></span><span class="pill">Rep ${c.rep}</span></button>`;
  }).join("")}</div></div></div>`;
  app.querySelectorAll("[data-k]").forEach(b => b.onclick = async () => {
    const k = b.dataset.k;
    if (await clubPreview(k) && await contractTalks(k)) { view = "home"; save(true); render(); }
  });
}
function clubPreview(k) {
  const c = C(k), sq = squad(k).sort((a, b) => b.ovr - a.ovr);
  const young = sq.filter(p => p.age <= 21 && p.pot >= 80).slice(0, 4);
  return confirmBox(c.name, `<p class="muted">${esc(c.stadium)} (${c.cap.toLocaleString()}) · Reputation ${c.rep} · Manager now: ${esc(c.mgr || "vacant")}</p>
    <p><b>Key players:</b> ${sq.slice(0, 6).map(p => `${esc(p.name)} (${pos0(p)} ${p.ovr})`).join(", ")}</p>
    ${young.length ? `<p><b>Prospects:</b> ${young.map(p => `${esc(p.name)} (${p.age})`).join(", ")}</p>` : ""}
    <div class="kv"><div>Transfer budget</div><div>${money(c.balance)}</div><div>Wage budget</div><div>£${c.wb}k/wk</div><div>Board expects</div><div>${esc(targetText(c.target))}</div></div>`, "Interview", "Back");
}
async function contractTalks(k) {
  const c = C(k); let [wage, years] = boardOffer(k); let asked = false;
  for (; ;) {
    const opts = [{ label: `Sign: ${years} years at £${wage}k/wk` }];
    if (!asked) opts.push({ label: "Ask for a longer contract" }, { label: "Ask for a higher salary" });
    const i = await choose(`Contract offer: ${c.name}`, opts, `The board offers you the job.`);
    if (i === null) return false;
    if (i === 0) { takeJob(k, wage, years); toast(`You are the new manager of ${c.name}!`); return true; }
    asked = true;
    const ch = clamp(.35 + (S.mgr.rep - c.rep + 30) / 100 + (S.mgr.skills.Negotiation - 10) * .03, .1, .9);
    if (rnd() < ch) { if (i === 1) years++; else wage = Math.round(wage * 1.2); toast("The board agrees."); }
    else toast("The board won't move. Take it or leave it.");
  }
}

// ---------------------------------------------------------------- home
function assistantTips(h, a) {
  const mine = S.mgr.club, opp = h === mine ? a : h;
  const ot = aiTactic(opp, mine), mt = myClub().tactic, tips = [];
  const ds = strength(mine) - strength(opp);
  tips.push(ds > 4 ? "We're clear favourites on paper. Take the game to them." : ds < -4 ? "They're stronger than us. Staying compact could frustrate them." : "This looks an even contest.");
  tips.push(`Expect ${short(C(opp))} in a ${ot.f}: ${MENT[ot.m].toLowerCase()}, ${PRESS[ot.p].toLowerCase()}, ${TEMPO[ot.t].toLowerCase()} tempo.`);
  if (ot.m >= 1 && !(mt.m <= -1 && mt.t === 1)) tips.push("They'll commit bodies forward: Defensive mentality with Direct tempo would hit them on the counter.");
  if (ot.t === -1 && mt.p !== 1) tips.push("They build patiently. A High press could force mistakes.");
  if (ot.t === 1 && mt.p === 1) tips.push("Careful: their direct balls can bypass our high press.");
  if (ot.w === -1 && mt.w !== 1) tips.push("They play narrow, so going Wide could stretch them.");
  const fam = myClub().fam[mt.f]; if (fam < .7) tips.push(`The squad is still learning the ${mt.f} (familiarity ${pct(fam)}).`);
  const [lu] = userLineup(); const tired = lu.filter(id => id && P(id).fitness < 75).map(id => P(id).name);
  if (tired.length) tips.push(`Tired starters: ${tired.join(", ")}. Consider rotating.`);
  return staffR("Assistant Manager") < 9 ? tips.slice(0, 3) : tips;
}
function miniTable() {
  const rows = sortedTable(), mine = S.mgr.club;
  let show = new Set([0, 1, 2, 3, 17, 18, 19]);
  if (mine && S.table[mine]) { const p = positionOf(mine) - 1; [p - 1, p, p + 1].forEach(x => show.add(x)); }
  return `<table class="t"><tr><th class="l">#</th><th class="l">Club</th><th>P</th><th>GD</th><th>Pts</th></tr>${rows.map(([k, r], i) => show.has(i) ? `<tr class="${k === mine ? "me" : ""}"><td class="l">${i + 1}</td><td class="l ${i >= 17 ? "bad" : ""}">${esc(short(C(k)))}</td><td>${r.p}</td><td>${r.gf - r.ga > 0 ? "+" : ""}${r.gf - r.ga}</td><td><b>${r.pts}</b></td></tr>` : "").join("")}</table>`;
}
const VIEWS = {};
VIEWS.home = () => {
  const m = S.mgr, c = myClub();
  let top = "";
  if (S.phase === "ended") {
    top = `<div class="card"><h3>The season is over</h3><p class="muted">See the final table, trophies, awards and your review.</p><button class="btn pri block" data-a="seasonEnd">Season review</button></div>`;
  } else if (!c) {
    top = `<div class="card"><h3>Out of work</h3><p class="muted">${esc(slotLabel(curSlot()))} is next. Vacancies: ${vacancies().length}. Offers: ${S.jobOffers.length}.</p>
      <div class="row2"><button class="btn pri" data-a="advance">Advance a week</button><button class="btn" data-a="go" data-v="jobs">Job centre</button></div></div>`;
  } else if (S.phase === "preseason") {
    const probs = [];
    if (squad(c.key).filter(p => pos0(p) === "GK" && avail(p) && !p.u21).length < 2) probs.push("fewer than 2 fit first-team goalkeepers");
    if (c.players.filter(id => !P(id).u21).length < 18) probs.push(`thin first-team squad (${c.players.filter(id => !P(id).u21).length})`);
    if (wageBill(c.key) > c.wb) probs.push("over the wage budget");
    const eu = ["ucl", "uel"].find(k => S.eu && S.eu[k] && S.eu[k].teams.includes(c.key));
    top = `<div class="card"><h3>Pre-season ${esc(seasonLabel(S.year))}</h3><p>Board objective: <b>${esc(targetText(c.target))}</b>.</p>
      <p class="small muted">Competitions: Premier League, FA Cup${eu ? `, ${EU_NAME[eu]}` : ""}. The summer window is open until Premier League matchday 3.</p>
      ${probs.length ? `<p class="small warn">Check: ${probs.join(", ")}.</p>` : ""}
      <button class="btn pri block" data-a="kickoff">Kick off the season</button></div>`;
  } else {
    const uf = userFixture();
    if (!uf) top = `<div class="card"><p>Next up: ${esc(slotLabel(curSlot()))}</p><button class="btn pri block" data-a="advance">Continue</button></div>`;
    else {
      const { h, a } = uf;
      const mt = newMatch(h, a); mt.neutral = !!(uf.cup && uf.cup.neutral); const [w, d, l] = winProbs(mt);
      const si = h === c.key ? 0 : 1; const pw = si ? l : w, pl = si ? w : l;
      const opp = si ? h : a;
      const tag = k => S.table[k] ? `${positionOf(k)}${ordinal(positionOf(k))} · ${esc(S.table[k].form.join("") || "-")}` : esc(LEAGUE_NAMES[C(k).div] || (LITE[k] ? LITE[k].country : ""));
      top = `<div class="card">
        <div class="small" style="text-align:center"><span class="pill">${esc(uf.label)}</span></div>
        <div class="small muted" style="text-align:center;margin-top:4px">${uf.cup && uf.cup.neutral ? "Neutral venue" : esc(C(h).stadium)}${uf.cup ? " · extra time and penalties if level" : ""}</div>
        <div class="score" style="margin:12px 0">
          <div class="tm">${crest(h, 56)}${esc(shortName(h))}<span class="small muted">${tag(h)}</span></div>
          <div class="big">v</div>
          <div class="tm">${crest(a, 56)}${esc(shortName(a))}<span class="small muted">${tag(a)}</span></div>
        </div>
        <div class="odds" aria-label="Bookmaker odds"><span style="flex:${pw};background:var(--good);color:#fff">Win ${pct(pw)}</span><span style="flex:${d};background:var(--line)">Draw</span><span style="flex:${pl};background:var(--bad);color:#fff">${pct(pl)}</span></div>
        <details style="margin-top:10px"><summary class="small" style="min-height:32px">Assistant's report on ${esc(shortName(opp))}</summary><ul class="small" style="padding-left:18px;margin:6px 0">${assistantTips(h, a).map(t => `<li>${esc(t)}</li>`).join("")}</ul></details>
        <div class="row2" style="margin-top:10px"><button class="btn pri" data-a="playLive">Play live</button><button class="btn" data-a="quickSim">Quick result</button></div>
      </div>`;
    }
  }
  const ur = S.inbox.filter(x => !x.read).slice(0, 3);
  return top +
    (S.jobOffers.length ? `<div class="card" style="border-color:var(--acc)"><b>★ Job offer${S.jobOffers.length > 1 ? "s" : ""}: ${S.jobOffers.map(k => esc(C(k).name)).join(", ")}</b><div class="row2" style="margin-top:10px"><button class="btn pri" data-a="go" data-v="jobs">View</button><button class="btn" data-a="declineAll">Decline ${S.jobOffers.length > 1 ? "all" : ""}</button></div></div>` : "") +
    (ur.length ? `<div class="card"><h3>New messages</h3><div class="list">${ur.map(x => `<button class="li" data-a="openMsg" data-v="${S.inbox.indexOf(x)}"><span class="main"><span class="nm">${esc(x.title)}</span><span class="sub">${esc(x.when)}</span></span></button>`).join("")}</div></div>` : "") +
    (S.phase !== "preseason" ? `<div class="card"><h3>Table</h3>${miniTable()}<div class="row2" style="margin-top:10px"><button class="btn" data-a="go" data-v="table">Full table</button><button class="btn" data-a="go" data-v="cups">Cups & Europe</button></div></div>` : "") +
    `<div class="card"><h3>News</h3>${S.news.slice(0, 5).map(n => `<p class="small" style="margin:6px 0">${esc(n)}</p>`).join("") || `<p class="muted small">Nothing yet.</p>`}</div>`;
};

// ---------------------------------------------------------------- matches
const SPEEDS = { slow: 220, normal: 110, fast: 40, instant: 0 };
function catchUp() {
  if (!S || !S.mgr.club || S.phase !== "season" || live) return;
  const played = []; let guard = 0;
  while (S.phase === "season" && curSlot() && !userFixture() && guard++ < 12) { played.push(slotLabel(curSlot())); playSlot(); }
  if (played.length) { toast(`Played without you: ${played.join(" · ")}`); save(true); }
}
function newUserMatch(uf) {
  const m = newMatch(uf.h, uf.a);
  m.cup = uf.cup || null; m.neutral = !!(uf.cup && uf.cup.neutral); m.comp = uf.comp; m.label = uf.label;
  const m0 = newMatch(uf.h, uf.a); m0.neutral = m.neutral; m.exp = [expPts(m0, 0), expPts(m0, 1)];
  return m;
}
function startLive() {
  const uf = userFixture(); if (!uf) return;
  const m = newUserMatch(uf);
  live = { m, si: uf.h === S.mgr.club ? 0 : 1, stage: "pre", feed: [], timer: null, extra1: ri(0, 2), extra2: ri(2, 6), pauseReq: false, target: null };
  renderLive();
  teamTalk(talkContext(m, live.si), "Pre-match team talk").then(() => runTo(45 + live.extra1, "ht"));
}
const TALKS = ["Calm: \u201cNo pressure, go and enjoy it.\u201d", "Motivate: \u201cShow them what you can do.\u201d", "Demand: \u201cI expect nothing less than a win.\u201d", "Passionate: \u201cFight for the badge!\u201d"];
async function teamTalk(ctx, title) {
  const i = await choose(title, TALKS.map(t => ({ label: esc(t) })).concat([{ label: "Say nothing" }]), `Situation: <b>${ctx}</b>.`);
  if (i === null || i === 4) return;
  const [s, react] = talkEffect(i, ctx);
  live.m.sides[live.si].talk = talkMult(s, S.mgr.skills.Motivation); live.m.dirty = true;
  live.feed.unshift([live.m.minute, "talk", live.si, react]); renderLive();
}
function runTo(end, stage) {
  const sp = SPEEDS[S.settings.speed];
  live.stage = "running"; live.target = { end, stage }; live.pauseReq = false;
  const step = () => {
    if (!live) return;
    if (live.pauseReq) { live.pauseReq = false; live.stage = "paused"; renderLive(); return; }
    const evs = playUntil(live.m, live.m.minute + 1, live.si, S.settings.autoSubs);
    evs.forEach(e => live.feed.unshift(e));
    if (live.m.minute >= end) { live.stage = stage; renderLive(); onStop(stage); return; }
    if (sp) { renderLive(); live.timer = setTimeout(step, evs.some(e => e[1] === "goal") ? sp * 8 : sp); }
    else step();
  };
  step();
}
function onStop(stage) {
  const m = live.m;
  if (stage === "ft") {
    if (m.cup && needsWinner(m)) { live.stage = "etbreak"; live.feed.unshift([m.minute, "talk", live.si, m.cup.prev[0] + m.cup.prev[1] ? "Level on aggregate. We're going to extra time!" : "All square. We're going to extra time!"]); renderLive(); return; }
    fullTime();
  } else if (stage === "etdone") {
    if (needsWinner(m)) {
      shootout(m);
      live.stage = "pens"; renderLive();
      const kicks = m.kicks.slice(); let sc = [0, 0];
      const show = () => {
        if (!live) return;
        if (!kicks.length) { live.feed.unshift([m.minute, "goal", m.pens[0] > m.pens[1] ? 0 : 1, `${shortName(cupWinner(m))} win ${Math.max(...m.pens)}–${Math.min(...m.pens)} on penalties!`, [m.sides[0].goals, m.sides[1].goals]]); renderLive(); setTimeout(fullTime, 600); return; }
        const [i, nm, ok] = kicks.shift(); if (ok) sc[i]++;
        live.feed.unshift([m.minute, ok ? "pen" : "penmiss", i, `${shortName(m.sides[i].key)}: ${nm} ${ok ? "scores" : "misses!"} (${sc[0]}–${sc[1]})`]);
        renderLive(); setTimeout(show, SPEEDS[S.settings.speed] ? 650 : 0);
      };
      show();
    } else fullTime();
  }
}
function renderLive() {
  const { m, si, stage } = live, [h, a] = m.sides;
  const min = m.minute;
  const paused = ["ht", "paused", "etbreak"].includes(stage);
  const controls = paused ? `<div class="row2" style="margin-top:12px">
      <button class="btn" data-a="liveSub">Substitution</button><button class="btn" data-a="liveSwap">Swap positions</button>
      <button class="btn" data-a="liveTac">Tactics</button><button class="btn" data-a="liveRatings">Ratings</button>
      ${stage === "ht" ? `<button class="btn" data-a="liveTalk">Team talk</button><span></span>` : ""}
    </div><p><button class="btn pri block" data-a="liveGo">${stage === "ht" ? "Start second half" : stage === "etbreak" ? "Kick off extra time" : "Resume"}</button></p>` : "";
  const label = stage === "ht" ? "Half-time" : stage === "paused" ? `Paused ${min}'` : stage === "ft" ? "Full-time" : stage === "etbreak" ? "End of 90" : stage === "pens" ? "Penalties" : `${min}'`;
  const agg = m.cup && (m.cup.prev[0] || m.cup.prev[1]) ? `<div class="small muted">Aggregate ${h.goals + m.cup.prev[0]}–${a.goals + m.cup.prev[1]}</div>` : "";
  const pens = m.pens && stage !== "pens" ? `<div class="small">Penalties ${m.pens[0]}–${m.pens[1]}</div>` : "";
  app.innerHTML = `<div class="wrap livewrap">
    <div class="card">
      ${m.label ? `<div class="small muted" style="text-align:center;margin-bottom:6px">${esc(m.label)}</div>` : ""}
      <div class="score">
        <div class="tm">${crest(h.key, 52)}${esc(shortName(h.key))}</div>
        <div><div class="big">${h.goals}–${a.goals}</div><div class="cond" style="font-size:20px;font-weight:600">${label}</div>${agg}${pens}</div>
        <div class="tm">${crest(a.key, 52)}${esc(shortName(a.key))}</div>
      </div>
      <div class="bar" style="margin-top:12px"><i style="width:${Math.min(100, min / (m.et ? 1.2 : 0.9))}%;background:var(--acc)"></i></div>
      <div class="small muted" style="text-align:center;margin-top:6px">Possession ${Math.round(100 * m.pacc[0] / Math.max(1, m.pacc[0] + m.pacc[1]))}% · Shots ${h.shots}–${a.shots} · On target ${h.onT}–${a.onT} · Subs ${m.sides[si].subs}/5</div>
      ${controls}
      ${stage === "running" ? `<div class="row2" style="margin-top:10px"><button class="btn pri" data-a="livePause">Pause</button><button class="btn" data-a="liveSpeed">Speed: ${S.settings.speed}</button></div><p style="margin:8px 0 0"><button class="btn block" data-a="liveSkip">Skip to next break</button></p>` : ""}
    </div>
    <div class="card"><div class="feed">${live.feed.map(e => {
      const [mn, kind, side, text] = e;
      const cls = kind === "goal" ? `goal ${side === si ? "me" : "them"}` : kind;
      const ic = { goal: "var(--acc)", yellow: "#f5c518", red: "#e5484d", injury: "#b07cff", sub: "#4aa3ff", talk: "var(--good)", pen: "var(--good)", penmiss: "#e5484d" }[kind];
      return `<div class="ev ${cls}"><span class="mn">${mn}'</span><span class="ic" style="background:${ic || "transparent"}"></span><span>${esc(text)}</span></div>`;
    }).join("") || `<p class="muted small">Kick-off coming up…</p>`}</div></div></div>`;
}
async function liveSub() {
  const side = live.m.sides[live.si];
  if (side.subs >= 5) { toast("All 5 substitutions used."); return; }
  const on = side.on;
  const i = await choose(`Who comes off? (${side.subs}/5 used)`, on.map(([s, id]) => id ? { label: `${s} · ${esc(P(id).name)}`, sub: `Rating ${(side.ratings[id] || 6.5).toFixed(1)} · fitness ${Math.round(clamp(curFit(side, id, live.m.minute), 0, 100))}%` } : { label: `${s} · empty slot` }));
  if (i === null) return;
  const [slot_, outId] = on[i];
  const bench = side.bench.filter(b => avail(P(b)));
  if (!bench.length) { toast("Nobody available on the bench."); return; }
  const j = await choose("Who goes on?", bench.map(b => ({ label: esc(P(b).name), sub: `${posStr(P(b))} · ${pct(posFit(P(b).positions, slot_))} fit at ${slot_}`, right: ovrB(P(b).ovr) })));
  if (j === null) return;
  substitute(live.m, live.si, outId, bench[j]);
  live.feed.unshift(live.m.events[live.m.events.length - 1]); renderLive();
}
async function liveSwap() {
  const side = live.m.sides[live.si];
  const opts = side.on.map(([s, id]) => ({ label: `${s} · ${id ? esc(P(id).name) : "empty slot"}`, sub: id ? `Natural: ${posStr(P(id))}` : "" }));
  const i = await choose("Swap positions: pick the first player", opts);
  if (i === null) return;
  const [s1, id1] = side.on[i];
  const j = await choose(`Swap ${id1 ? P(id1).name : "the empty slot"} (${s1}) with…`, side.on.map(([s, id], k) => ({
    label: `${s} · ${id ? esc(P(id).name) : "empty slot"}`,
    sub: k === i ? "(same player)" : `${id1 ? `${P(id1).name.split(" ").slice(-1)[0]} at ${s}: ${pct(posFit(P(id1).positions, s))}` : ""}${id ? ` · ${P(id).name.split(" ").slice(-1)[0]} at ${s1}: ${pct(posFit(P(id).positions, s1))}` : ""}`,
  })));
  if (j === null || j === i) return;
  swapPositions(live.m, live.si, i, j);
  live.feed.unshift(live.m.events[live.m.events.length - 1]); renderLive();
}
async function liveTac() {
  const t = live.m.sides[live.si].tactic;
  const i = await choose("Touchline instructions", [
    { label: `Formation: ${t.f}`, sub: "Players are re-arranged to the new shape" }, { label: `Mentality: ${MENT[t.m]}` }, { label: `Pressing: ${PRESS[t.p]}` }, { label: `Tempo: ${TEMPO[t.t]}` }, { label: `Width: ${WIDTH[t.w]}` }]);
  if (i === null) return;
  if (i === 0) {
    const fs = Object.keys(FORMS);
    const j = await choose("New formation", fs.map(f => ({ label: f + (f === t.f ? " (current)" : ""), sub: `Familiarity ${pct(myClub().fam[f])}` })));
    if (j === null || fs[j] === t.f) return;
    changeFormation(live.m, live.si, fs[j]);
    live.feed.unshift(live.m.events[live.m.events.length - 1]); renderLive(); return;
  }
  const [dict, key, vals] = [null, [MENT, "m", [-2, -1, 0, 1, 2]], [PRESS, "p", [-1, 0, 1]], [TEMPO, "t", [-1, 0, 1]], [WIDTH, "w", [-1, 0, 1]]][i];
  const j = await choose("Choose", vals.map(v => ({ label: dict[v] + (v === t[key] ? " (current)" : "") })));
  if (j === null) return;
  t[key] = vals[j]; live.m.dirty = true;
  live.feed.unshift([live.m.minute, "talk", live.si, `Instruction: ${dict[vals[j]]}.`]); renderLive();
}
function liveRatings() {
  const side = live.m.sides[live.si];
  info("On the pitch", `<table class="t"><tr><th class="l">Pos</th><th class="l">Player</th><th>Fit</th><th>Rating</th><th>Fitness</th></tr>${side.on.map(([s, id]) => id ? `<tr><td class="l">${s}</td><td class="l">${esc(P(id).name)}</td><td>${pct(posFit(P(id).positions, s))}</td><td>${(side.ratings[id] || 6.5).toFixed(1)}</td><td class="${fitCls(curFit(side, id, live.m.minute))}">${Math.round(clamp(curFit(side, id, live.m.minute), 0, 100))}%</td></tr>` : `<tr><td class="l">${s}</td><td class="l muted">empty</td><td></td><td></td><td></td></tr>`).join("")}</table>`);
}
function liveGo() {
  if (live.stage === "ht") runTo(90 + live.extra2, "ft");
  else if (live.stage === "paused") runTo(live.target.end, live.target.stage);
  else if (live.stage === "etbreak") { live.m.et = true; runTo(live.m.minute + 30, "etdone"); }
}
async function fullTime() {
  const m = live.m; finishMatch(m);
  live.stage = "done";
  await resultSheet(m, live.si);
  const done = live; live = null; clearTimeout(done.timer);
  await concludeMatch(m, done.si);
}
function resultSheet(m, si) {
  const [h, a] = m.sides, side = m.sides[si];
  const sc = s => s.scorers.map(([mn, id]) => `${esc(P(id).name.split(" ").slice(-1)[0])} ${mn}'`).join(", ") || "-";
  const rows = Object.entries(side.played).sort((x, y) => x[1] - y[1]).map(([id, st]) => {
    const r = side.ratings[id];
    return `<tr><td class="l">${esc(P(+id).name)}${side.starters.includes(+id) ? "" : ` <span class="muted small">(${st}')</span>`}</td><td>${pos0(P(+id))}</td><td class="${r >= 7.5 ? "good" : r < 6 ? "bad" : ""}"><b>${r.toFixed(1)}</b></td></tr>`;
  }).join("");
  const extra = (m.et ? " (after extra time)" : "") + (m.pens ? ` · ${shortName(cupWinner(m))} win ${Math.max(...m.pens)}–${Math.min(...m.pens)} on penalties` : "");
  const agg = m.cup && (m.cup.prev[0] || m.cup.prev[1]) ? `<p class="small">Aggregate: ${shortName(h.key)} ${h.goals + m.cup.prev[0]}–${a.goals + m.cup.prev[1]} ${shortName(a.key)}${m.pens ? "" : ` · ${shortName(cupWinner(m))} go through`}</p>` : "";
  return info(`${shortName(h.key)} ${h.goals}–${a.goals} ${shortName(a.key)}`, `${m.label ? `<p class="small muted">${esc(m.label)}${esc(extra)}</p>` : ""}${agg}
    <p class="small"><b>${esc(shortName(h.key))}:</b> ${sc(h)}<br><b>${esc(shortName(a.key))}:</b> ${sc(a)}</p>
    <p class="small muted">Possession ${m.possFinal}% · Shots ${h.shots}–${a.shots} · On target ${h.onT}–${a.onT}</p>
    <table class="t"><tr><th class="l">Your players</th><th>Pos</th><th>Rating</th></tr>${rows}</table>`, "Continue");
}
async function concludeMatch(m, si) {
  const [h, a] = m.sides;
  (S.myRes = S.myRes || []).push({ year: S.year, label: m.label || "", h: h.key, a: a.key, hg: h.goals, ag: a.goals, pens: m.pens || null, et: !!m.et });
  playSlot(m);
  const side = m.sides[si], opp = m.sides[1 - si], my = side.goals, op = opp.goals;
  if (m.motm) toast(`Man of the Match: ${P(m.motm[0]).name} (${m.motm[1].toFixed(1)})`);
  if (S.mgr.club || S.sackedFlag) {
    const i = await choose("Post-match words", [{ label: "Praise the performance" }, { label: "Criticise the performance" }, { label: "Keep it neutral" }], null, true);
    let d = 0, t = "";
    if (i === 0) { d = my >= op ? 4 : -2; t = my >= op ? "The players appreciate it." : "Some players think the praise is undeserved."; }
    else if (i === 1) { d = my > op ? -4 : 2; t = my <= op ? "The players accept it and vow to respond." : "The players feel that's unfair after a win."; if (my <= op) addXp("Motivation", 1); }
    Object.keys(side.played).forEach(id => { const p = P(+id); if (p && !p.temp) p.morale = clamp(p.morale + d - (p.pers === "Temperamental" && i === 1 ? 3 : 0), 0, 100); });
    if (t) toast(t);
  }
  if (S.sackedFlag) { S.sackedFlag = false; await info("Sacked", `<p>${esc(S.inbox[0].body).replace(/\n/g, "<br>")}</p>`); S.inbox[0].read = true; }
  await save(true);
  roundUp();
}
async function quickSim() {
  const uf = userFixture(); if (!uf) return;
  const m = newUserMatch(uf);
  const si = uf.h === S.mgr.club ? 0 : 1;
  playUntil(m, 90, si, true); playUntil(m, 90 + ri(1, 5), si, true);
  if (m.cup && needsWinner(m)) { playExtraTime(m, si, true); if (needsWinner(m)) shootout(m); }
  finishMatch(m);
  await resultSheet(m, si);
  await concludeMatch(m, si);
}
function roundUp() {
  const L = S.lastSlot || { label: "", res: [] };
  const mine = S.mgr.club;
  let res = L.res || [];
  if (L.t !== "PL" && res.length > 14) {
    const mineComp = (res.find(r => r.h === mine || r.a === mine) || {}).comp;
    res = res.filter(r => r.h === mine || r.a === mine || (C(r.h) && C(r.h).div === "PL") || (C(r.a) && C(r.a).div === "PL") || (mineComp && r.comp === mineComp && res.length < 40)).slice(0, 24);
  }
  const nw = S.news.slice(0, 6).filter(n => !n.includes("TRANSFER") || n.includes(myClub() ? myClub().name : "~"));
  view = "home";
  sheet(L.label ? L.label.charAt(0).toUpperCase() + L.label.slice(1) : "Round-up", `<table class="t">${res.map(r => `<tr class="${[r.h, r.a].includes(mine) ? "me" : ""}"><td class="l" style="text-align:end;width:40%">${esc(shortName(r.h))}</td><td style="text-align:center"><b>${r.hg}–${r.ag}</b>${r.pens ? `<br><span class="small muted">${r.pens[0]}–${r.pens[1]} pens</span>` : r.et ? `<br><span class="small muted">aet</span>` : ""}</td><td class="l" style="width:40%">${esc(shortName(r.a))}</td></tr>`).join("")}</table>
    ${nw.length ? `<h3 style="margin-top:14px">News</h3>${nw.map(n => `<p class="small" style="margin:4px 0">${esc(n)}</p>`).join("")}` : ""}
    ${S.jobOffers.length ? `<p class="warn"><b>★ You have job offers in the Job centre.</b></p>` : ""}
    <p><button class="btn pri block" data-r="ok">Continue</button></p>`).then(() => { catchUp(); render(); });
  render();
}
function seasonEnd() {
  const yr = S.year, sm = endSeason();
  save(true);
  const u = sm.user, e = sm.euro || {};
  const q = S.nextEuro || { ucl: [], uel: [] }, mine = S.mgr.club;
  const nextEu = mine ? (q.ucl.includes(mine) ? "You'll play in the Champions League next season." : q.uel.includes(mine) ? "You'll play in the Europa League next season." : "") : "";
  app.innerHTML = `<div class="hero"><p class="small">End of season ${esc(seasonLabel(yr))}</p><h1 style="font-size:40px">${esc(C(sm.champion).name)} are champions</h1>
    ${u ? `<p>You finished <b>${u.pos}${ordinal(u.pos)}</b> with ${esc(u.club)} (target ${u.target}${ordinal(u.target)}). Reputation ${u.rep >= 0 ? "+" : ""}${u.rep} → ${Math.round(S.mgr.rep)} (${repLabel(S.mgr.rep)}). You earned ${u.pts} skill points. ${esc(nextEu)}${u.dismissed ? (S.sandbox ? " <b>Your club went down. Pick a new club in the Job centre.</b>" : " <b>The board has dismissed you.</b>") : ""}</p>` : ""}</div>
  <div class="wrap">
    <div class="card"><h3>Trophies</h3><div class="kv"><div>Premier League</div><div><b>${esc(C(sm.champion).name)}</b></div>
      ${e.fac ? `<div>FA Cup</div><div><b>${esc(C(e.fac).name)}</b></div>` : ""}${e.ucl ? `<div>Champions League</div><div><b>${esc(C(e.ucl).name)}</b></div>` : ""}${e.uel ? `<div>Europa League</div><div><b>${esc(C(e.uel).name)}</b></div>` : ""}
      ${S.foreign ? ["ESP", "ITA", "GER", "FRA"].map(lg => `<div>${LEAGUE_NAMES[lg]}</div><div>${esc(C(S.foreign[lg][0]).name)}</div>`).join("") : ""}</div></div>
    ${sm.deduction ? `<div class="card" style="border-color:var(--bad)"><p><b>Manchester City were deducted 90 points</b> after the sanctions hearing over the 115 financial charges, and are relegated.</p><p class="small muted">Game scenario: in real life City were found guilty in September 2026, but the sanctions haven't been decided and City are appealing.</p></div>` : ""}<div class="card"><h3>Final table</h3><table class="t"><tr><th class="l">#</th><th class="l">Club</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr>${sm.table.map(([k, r], i) => `<tr class="${u && C(k).name === u.club ? "me" : ""}"><td class="l">${i + 1}</td><td class="l ${i >= 17 ? "bad" : i < 4 ? "good" : ""}">${esc(shortName(k))}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf - r.ga}</td><td><b>${r.pts}</b>${r.ded ? ` <span class="small bad">(−${r.ded})</span>` : ""}</td></tr>`).join("")}</table></div>
    <div class="card"><h3>Awards</h3><div class="kv">${Object.entries(sm.awards).map(([k, [n, c, note]]) => `<div>${esc(k)}</div><div><b>${esc(n)}</b><br><span class="small muted">${esc(c)} · ${esc(note)}</span></div>`).join("")}</div></div>
    <div class="card"><p class="bad"><b>Relegated:</b> ${sm.relegated.map(k => esc(C(k).name)).join(", ")}</p><p class="good"><b>Promoted:</b> ${sm.promoted.map(k => esc(C(k).name)).join(", ")}</p>
      ${sm.leftFree && sm.leftFree.length ? `<p class="warn small"><b>Left on free transfers:</b> ${sm.leftFree.map(esc).join(", ")}</p>` : ""}
      ${sm.retiredFormer && sm.retiredFormer.length ? `<p class="small muted">Your former players who retired: ${sm.retiredFormer.map(esc).join(", ")}. Some may now be available as staff.</p>` : ""}</div>
    ${sm.youth ? `<div class="card"><h3>Youth intake (joins your U21s)</h3>${sm.youth.map(([n, p, o, pt]) => `<p class="small" style="margin:4px 0">${esc(n)} (${p}) · OVR ${o} · POT ${pt}</p>`).join("")}</div>` : ""}
    <button class="btn pri block" data-a="go" data-v="home">On to ${esc(seasonLabel(S.year))}</button></div>`;
}

// ---------------------------------------------------------------- squad & players
function playerRow(p, right) {
  const st = p.injury ? `<span class="bad small"> · INJ ${p.injury}w</span>` : p.susp ? `<span class="bad small"> · SUS</span>` : p.listed ? `<span class="warn small"> · listed</span>` : "";
  const mine = p.club === S.mgr.club;
  const tags = (p.u21 ? ' <span class="pill">U21</span>' : "") + (p.loan && mine ? ' <span class="pill">loan</span>' : "") + (isFormer(p.id) && !mine ? ' <span class="warn">★</span>' : "");
  const sub = mine ? `${posStr(p)} · ${p.age} · <span class="${fitCls(p.fitness)}">${Math.round(p.fitness)}%</span> · <span class="${moraleTxt(p.morale)[1]}">${moraleTxt(p.morale)[0]}</span> · ${p.u21 ? `U21 ${p.u21s.apps}/${p.u21s.goals}` : `${p.season.apps}/${p.season.goals}/${p.season.assists}`}`
    : p.loan && p.club === null ? "" : `${posStr(p)} · ${p.age} · ${p.club ? esc(shortName(p.club)) + (C(p.club).div !== "PL" ? ` (${esc(LEAGUE_NAMES[C(p.club).div] || "")})` : "") : "Free agent"}${p.club ? ` · ${money(value(p))}` : ""}${p.loan ? " · on loan" : ""} · POT ${knownPot(p)}`;
  return `<button class="li" data-a="player" data-v="${p.id}">${ovrB(p.ovr)}<span class="main"><span class="nm">${esc(p.name)}${tags}</span><span class="sub">${sub}${st}</span></span>${right || ""}</button>`;
}
VIEWS.squad = () => {
  const c = myClub(); const all = squad(c.key); const t = tab.sq || "first";
  const ord = {}; POS.forEach((p, i) => ord[p] = i);
  const srt = a => sortBy === "pos" ? a.sort((x, y) => ord[pos0(x)] - ord[pos0(y)] || y.ovr - x.ovr) : a.sort((x, y) => y.ovr - x.ovr);
  const first = srt(all.filter(p => !p.u21)), u21 = srt(all.filter(p => p.u21)), out = loanedOut(c.key);
  const tabs = `<div class="seg"><button class="${t === "first" ? "on" : ""}" data-a="sqtab" data-v="first">First team (${first.length})</button><button class="${t === "u21" ? "on" : ""}" data-a="sqtab" data-v="u21">U21 (${u21.length})</button><button class="${t === "out" ? "on" : ""}" data-a="sqtab" data-v="out">Out on loan (${out.length})</button></div>`;
  let body;
  if (t === "u21") body = `<p class="small muted">U21 players play their own matches, develop faster than unused reserves and can't be picked for the first team until promoted. Set a development focus or retrain a position from a player's profile. OVR change this season shown.</p>
    <div class="card"><div class="list">${u21.map(p => playerRow(p, `<span class="small ${p.ovr - p.ovrStart > 0 ? "good" : "muted"}">${p.ovr - p.ovrStart >= 0 ? "+" : ""}${p.ovr - p.ovrStart}</span>`)).join("") || "<p class='muted'>No U21 players. Move players aged 21 or under here from their profile; academy intakes join automatically.</p>"}</div></div>`;
  else if (t === "out") body = `<div class="card"><div class="list">${out.map(p => `<button class="li" data-a="player" data-v="${p.id}">${ovrB(p.ovr)}<span class="main"><span class="nm">${esc(p.name)}</span><span class="sub">At ${esc(C(p.club).name)} · ${p.season.apps} apps, ${p.season.goals} goals · they pay ${Math.round(p.loan.pct * 100)}% of wages</span></span></button>`).join("") || "<p class='muted'>Nobody out on loan. Loan players out from their profile while the window is open.</p>"}</div></div>`;
  else body = `<div class="card"><div class="list">${first.map(p => playerRow(p)).join("")}</div></div>`;
  return `<div class="seg"><button class="${sortBy === "pos" ? "on" : ""}" data-a="sort" data-v="pos">By position</button><button class="${sortBy === "ovr" ? "on" : ""}" data-a="sort" data-v="ovr">By rating</button><button data-a="plan">Season plan</button></div>
  ${tabs}<p class="small muted">Strength ${strength(c.key).toFixed(1)} · Wages £${wageBill(c.key)}k of £${c.wb}k/wk · Apps/Goals/Assists (league)</p>${body}`;
};
async function playerSheet(id) {
  const p = P(id); if (!p) return;
  const mc = S.mgr.club, mine = mc && p.club === mc, onLoanHere = mine && p.loan, loanOut = p.loan && p.loan.from === mc;
  const st = p.season, cr = p.career, mt = moraleTxt(p.morale);
  const ps = S.mgr.pstats[p.id];
  let acts = "";
  if (p.retired) acts = "";
  else if (loanOut) acts = `<p class="small muted">On loan at ${esc(C(p.club).name)} until the end of the season.</p>`;
  else if (onLoanHere) acts = `<p class="small muted">On loan from ${esc(C(p.loan.from).name)} until the end of the season. You pay ${Math.round(p.loan.pct * 100)}% of his wages.</p><div class="row2"><button class="btn" data-r="retrain">Retrain position</button><span></span></div>`;
  else if (mine) acts = `<div class="row2"><button class="btn" data-r="renew">New contract</button><button class="btn" data-r="list">${p.listed ? "Unlist" : "Transfer list"}</button>
      ${p.age <= 21 ? `<button class="btn" data-r="u21">${p.u21 ? "Promote to first team" : "Move to U21s"}</button>` : ""}<button class="btn" data-r="focus">Development focus</button>
      <button class="btn" data-r="retrain">Retrain position</button><button class="btn" data-r="loanout">Loan out</button>
      <button class="btn" data-r="offer">Offer to clubs</button><button class="btn dang" data-r="release">Release</button></div>`;
  else if (mc) acts = p.loan ? `<p class="small muted">On loan at ${esc(C(p.club).name)} from ${esc(C(p.loan.from).name)}.</p><div class="row2"><button class="btn" data-r="short">${S.shortlist.includes(p.id) ? "Remove from shortlist" : "Shortlist"}</button></div>`
    : `<div class="row2">${p.club ? `<button class="btn pri" data-r="bid">Make a bid</button><button class="btn" data-r="loanin">Ask to loan</button>` : `<button class="btn pri" data-r="sign">Offer contract</button>`}<button class="btn" data-r="scout">Scout (${S.scout} left)</button><button class="btn" data-r="short">${S.shortlist.includes(p.id) ? "Remove from shortlist" : "Shortlist"}</button></div>`;
  const intr = !mine && mc && !p.retired && !p.loan ? interest(p, mc)[1] : null;
  const club = p.retired ? "Retired" : p.club ? `${esc(C(p.club).name)} (${esc(LEAGUE_NAMES[C(p.club).div] || "")})` : "Free agent";
  const r = await sheet(p.name, `
    <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">${p.club ? crest(p.club, 44) : ""}<div style="flex:1"><b>${posStr(p)}</b> · Age ${p.age} · ${club}<br><span class="small muted">${esc(p.pers)}${p.promise && mine ? ` · Promised: ${esc(p.promise)}` : ""}${p.u21 ? " · U21 squad" : ""}${mine && p.focus !== "Balanced" ? ` · Focus: ${esc(p.focus)}` : ""}</span></div><div style="text-align:center"><div class="stat">${p.ovr}</div><div class="small muted">POT ${mine ? p.pot : knownPot(p)}</div></div></div>
    ${p.injury ? `<p class="bad small">Injured: ${esc(p.injName)}, out ${p.injury} more matchday(s)</p>` : ""}${p.susp ? `<p class="bad small">Suspended for ${p.susp} match(es)</p>` : ""}
    ${p.retrain && mine ? `<p class="small">Retraining as ${p.retrain.pos}: ${Math.round(p.retrain.prog)}%</p><div class="bar"><i style="width:${p.retrain.prog}%;background:var(--acc)"></i></div>` : ""}
    <div class="kv" style="margin-top:8px">
      ${p.club ? `<div>Value</div><div>${money(value(p))}${!mine && !p.loan ? ` (asking ~${money(askingPrice(p, mc))})` : ""}</div><div>Wage</div><div>£${p.wage}k/wk</div><div>Contract</div><div>June ${p.ce}</div>` : p.retired ? "" : `<div>Wage expectation</div><div>~£${baseWage(p.ovr)}k/wk</div>`}
      <div>Fitness</div><div class="${fitCls(p.fitness)}">${Math.round(p.fitness)}%</div><div>Morale</div><div class="${mt[1]}">${mt[0]}</div>
      <div>Form</div><div>${p.form.map(x => x.toFixed(1)).join(" ") || "-"}</div>
      <div>League</div><div>${st.apps} apps, ${st.goals} goals, ${st.assists} assists${st.apps ? `, avg ${avgR(p).toFixed(2)}` : ""}</div>
      <div>Cups & Europe</div><div>${p.cup.apps} apps, ${p.cup.goals} goals</div>
      ${p.u21s && p.u21s.apps ? `<div>U21s</div><div>${p.u21s.apps} apps, ${p.u21s.goals} goals</div>` : ""}
      ${mine && p.ovrStart != null ? `<div>Progress this season</div><div>${p.ovr - p.ovrStart >= 0 ? "+" : ""}${p.ovr - p.ovrStart} OVR</div>` : ""}
      <div>Career (in game)</div><div>${cr.apps + st.apps} apps, ${cr.goals + st.goals} goals</div>
      ${intr ? `<div>Interest in you</div><div>${esc(intr)}</div>` : ""}
    </div>
    ${ps ? `<p class="warn small">★ Played for you: ${ps[0]} apps, ${ps[1]} goals, ${ps[2]} assists (last at ${esc(ps[3])})</p>` : ""}
    ${p.log.length ? `<h3 style="margin-top:12px">History</h3><table class="t"><tr><th class="l">Season</th><th class="l">Club</th><th>Apps</th><th>Gls</th><th>OVR</th></tr>${p.log.slice(-6).reverse().map(l => `<tr><td class="l">${esc(l.year)}</td><td class="l">${esc(l.club)}</td><td>${l.apps}</td><td>${l.goals}</td><td>${l.ovr}</td></tr>`).join("")}</table>` : ""}
    <div style="margin-top:14px">${acts}</div>`);
  if (!r) return;
  if (r === "renew") await negotiate(p, true, 0);
  else if (r === "list") { p.listed = !p.listed; toast(p.listed ? "Transfer listed." : "Removed from the list."); }
  else if (r === "u21") { setU21(p, !p.u21); toast(p.u21 ? `${p.name} moves to the U21s.` : `${p.name} is promoted to the first team.`); }
  else if (r === "focus") {
    const ks = Object.keys(FOCUS); const j = await choose(`Development focus: ${p.name}`, ks.map(k => ({ label: k + (p.focus === k ? " (current)" : ""), sub: FOCUS[k] })));
    if (j !== null) { p.focus = ks[j]; toast(`Focus set: ${ks[j]}`); }
  } else if (r === "retrain") {
    const opts = POS.filter(x => !p.positions.includes(x) && x !== "GK" && pos0(p) !== "GK");
    if (!opts.length) toast("Goalkeepers can't be retrained.");
    else {
      const j = await choose(`Retrain ${p.name}`, opts.map(x => ({ label: x, sub: `Current fit ${pct(posFit(p.positions, x))}${p.retrain && p.retrain.pos === x ? " · in progress" : ""}` })), "Learning a new position takes around 11 to 17 matchdays (quicker in the U21s and with a better coach).");
      if (j !== null) { p.retrain = { pos: opts[j], prog: p.retrain && p.retrain.pos === opts[j] ? p.retrain.prog : 0 }; toast(`${p.name} starts learning ${opts[j]}.`); }
    }
  } else if (r === "loanout") {
    if (!windowOpen()) toast("The transfer window is closed.");
    else {
      const offers = loanOutOffers(p);
      if (!offers.length) await info("No takers", `<p>No clubs want ${esc(p.name)} on loan right now.</p>`);
      else {
        const j = await choose(`Loan ${p.name} out`, offers.map(o => ({ label: esc(C(o.club).name), sub: `${LEAGUE_NAMES[C(o.club).div] || ""} · would be a ${o.role} · pays ${Math.round(o.pct * 100)}% of wages`, right: crest(o.club, 32) })), "He returns at the end of the season.");
        if (j !== null) { doLoan(p, offers[j].club, offers[j].pct, 0); toast(`${p.name} joins ${C(offers[j].club).name} on loan.`); }
      }
    }
  } else if (r === "offer") {
    if (!windowOpen()) toast("The transfer window is closed.");
    else { const b = offerToClubs(p); await info("Offers", b.length ? b.map(x => `<p>${esc(C(x.club).name)}: <b>${money(x.fee)}</b></p>`).join("") + `<p class="small muted">Respond in Transfers → Offers.</p>` : "<p>No clubs are interested right now.</p>"); }
  } else if (r === "release") {
    if (await confirmBox(`Release ${p.name}?`, `<p>Paying off his contract costs ${money(releaseCost(p))}.</p>`, "Release")) { releasePlayer(p); toast(`${p.name} released.`); }
  } else if (r === "bid") await makeBid(p);
  else if (r === "loanin") await loanIn(p);
  else if (r === "sign") await negotiate(p, false, 0);
  else if (r === "scout") { if (S.scout <= 0) toast("No scouting reports left this matchday."); else { const e = scoutP(p); toast(`Scout report: potential around ${e}.`); } await playerSheet(id); }
  else if (r === "short") { if (S.shortlist.includes(p.id)) S.shortlist = S.shortlist.filter(x => x !== p.id); else S.shortlist.push(p.id); toast("Shortlist updated."); }
  render();
}
async function loanIn(p) {
  const c = myClub();
  const j = await choose(`Loan ${p.name} until the end of the season`, [
    { label: "Pay 50% of his wages", sub: `£${Math.round(p.wage * .5)}k/wk` }, { label: "Pay 75% of his wages", sub: `£${Math.round(p.wage * .75)}k/wk` },
    { label: "Pay all his wages", sub: `£${p.wage}k/wk` }, { label: "All wages plus a £2m loan fee", sub: "Most likely to be accepted" }], `${esc(C(p.club).name)} decide whether to let him go.`);
  if (j === null) return;
  const pct_ = [.5, .75, 1, 1][j], fee = j === 3 ? 2 : 0;
  const [ok, txt] = loanInRequest(p, pct_, fee);
  await info(ok ? "Loan agreed" : "Loan rejected", `<p>${esc(txt)}</p>`);
  if (ok) save(true);
}
async function makeBid(p) {
  const c = myClub();
  if (!windowOpen()) { await info("Window closed", "<p>The transfer window is closed. You can still sign free agents.</p>"); return; }
  const [sc, txt] = interest(p, c.key);
  if (sc < -12) { await info("Not interested", `<p>${esc(p.name)}: ${esc(txt)}. A bid would be pointless.</p>`); return; }
  let def = r1(askingPrice(p, c.key) * .9);
  for (; ;) {
    const fee = await askNum(`Bid for ${p.name}`, "Your bid (£m)", def, 0, Math.floor(c.balance * 10) / 10, .1, `Budget ${money(c.balance)}. ${esc(C(p.club).name)} value him at ${money(value(p))}.`);
    if (fee === null) return;
    const [res, inf] = submitBid(p.id, fee);
    if (res === "accept") { toast(`Bid accepted! Now agree personal terms.`); if (!(await negotiate(p, false, fee))) toast("The deal has collapsed."); return; }
    if (res === "counter") {
      if (inf <= c.balance && await confirmBox("Counter-offer", `<p>${esc(C(p.club).name)} want <b>${money(inf)}</b>.</p>`, `Pay ${money(inf)}`, "Walk away")) {
        if (!(await negotiate(p, false, inf))) toast("The deal has collapsed.");
      }
      return;
    }
    if (!(await confirmBox("Bid rejected", `<p>${esc(inf)}</p>`, "Bid again", "Give up"))) return;
    def = r1(fee * 1.15);
  }
}
function negotiate(p, renewal, fee) {
  const c = myClub(); const exp = expectedRole(p, c.key);
  let rounds = 0;
  return new Promise(resolve => {
    const intr = interest(p, c.key)[1];
    sheet(`Contract talks: ${p.name}`, `
      <p class="small muted">${renewal ? "Contract renewal" : fee ? `Transfer fee agreed: ${money(fee)}` : "Free transfer"}${!renewal ? ` · ${esc(intr)}` : ""}</p>
      <p>He sees himself as a <b>${esc(exp)}</b>.</p>
      <label class="f" for="nrole">Role you promise</label><select id="nrole">${ROLES.map(r => `<option ${r === exp ? "selected" : ""}>${r}</option>`).join("")}</select>
      <label class="f" for="nyrs">Contract length</label><select id="nyrs">${[1, 2, 3, 4, 5].map(y => `<option value="${y}" ${y === 3 ? "selected" : ""}>${y} year${y > 1 ? "s" : ""}</option>`).join("")}</select>
      <label class="f" for="nwage">Weekly wage (£k)</label><input id="nwage" type="number" inputmode="numeric" min="1" max="2000">
      <p class="small muted" id="ndem"></p><p id="nres" class="small"></p>
      <div class="row2"><button class="btn" data-close>Walk away</button><button class="btn pri" id="noffer">Make offer</button></div>`, {
      mount(el) {
        const role = el.querySelector("#nrole"), yrs = el.querySelector("#nyrs"), wage = el.querySelector("#nwage"), dem = el.querySelector("#ndem"), out = el.querySelector("#nres");
        const upd = () => { const d = wageDemand(p, c.key, role.value, +yrs.value); dem.textContent = `Agent's demand: about £${d}k/wk · Wage budget room: £${c.wb - wageBill(c.key) + (renewal ? p.wage : 0)}k/wk · Round ${rounds + 1} of 3`; return d; };
        wage.value = upd();
        role.onchange = () => { wage.value = upd(); }; yrs.onchange = () => { wage.value = upd(); };
        el.querySelector("#noffer").onclick = () => {
          const w = Math.round(+wage.value || 0), y = +yrs.value, rl = role.value;
          if (wageBill(c.key) - (renewal ? p.wage : 0) + w > c.wb) { out.className = "small bad"; out.textContent = "The board blocks this: it would break the wage budget. Offer less, or move money into wages in More → Club & board."; return; }
          const [res, inf] = contractResponse(p, c.key, w, y, rl, renewal);
          rounds++;
          if (res === "accept") {
            if (renewal) renew(p, w, y, rl); else completeTransfer(p, c.key, fee, w, y, rl);
            sheetResolve = null; $(".sheet-bg").remove(); save(true);
            toast(renewal ? `${p.name} signs a new deal until June ${p.ce}!` : `${p.name} signs for ${c.name}!`);
            resolve(true); return;
          }
          if (res === "reject") { out.className = "small bad"; out.textContent = inf; el.querySelector("#noffer").disabled = true; return; }
          if (rounds >= 3) { out.className = "small bad"; out.textContent = "Talks have broken down."; el.querySelector("#noffer").disabled = true; return; }
          out.className = res === "counter" ? "small warn" : "small bad";
          out.textContent = res === "counter" ? `He's close, but wants £${inf}k/wk.` : `His agent dismisses that. They're looking for around £${inf}k/wk.`;
          wage.value = inf; upd();
        };
      }
    }).then(() => resolve(false));
  });
}
async function seasonPlan() {
  const c = myClub(), sq = squad(c.key);
  const need = { GK: 2, DEF: 7, MID: 6, ATT: 5 }, by = { GK: [], DEF: [], MID: [], ATT: [] };
  sq.forEach(p => by[GROUP[pos0(p)]].push(p));
  const q = g => { const a = by[g].sort((x, y) => y.ovr - x.ovr).slice(0, need[g]); return a.length ? sum(a.map(p => p.ovr)) / a.length : 0; };
  const weak = Object.keys(by).reduce((a, b) => q(b) < q(a) ? b : a);
  const pros = sq.filter(p => p.age <= 21).sort((a, b) => b.pot - a.pot).slice(0, 8);
  await info("Season plan", `<p>Board objective: <b>${esc(targetText(c.target))}</b></p>
    <table class="t"><tr><th class="l">Unit</th><th>Players</th><th>Quality</th><th class="l">Flags</th></tr>${Object.keys(by).map(g => {
      const old = by[g].filter(p => p.age >= 31).length, ex = by[g].filter(p => p.ce <= S.year + 1).length;
      const f = [by[g].length < need[g] ? `<span class="bad">short by ${need[g] - by[g].length}</span>` : "", old >= 2 ? `<span class="warn">${old} ageing</span>` : "", ex ? `<span class="warn">${ex} expiring</span>` : ""].filter(Boolean).join(", ");
      return `<tr><td class="l">${g}</td><td>${by[g].length}</td><td>${q(g).toFixed(1)}</td><td class="l small">${f || "-"}</td></tr>`;
    }).join("")}</table>
    <p><b>Recruitment priority:</b> strengthen your ${weak} unit.</p>
    ${pros.length ? `<h3>Development pipeline (U21)</h3>${pros.map(p => `<p class="small" style="margin:4px 0">${esc(p.name)} (${pos0(p)}, ${p.age}) · OVR ${p.ovr} → POT ${p.pot} · ${p.season.apps} apps</p>`).join("")}` : ""}`);
}

// ---------------------------------------------------------------- tactics
VIEWS.tactics = () => {
  const c = myClub(), t = c.tactic, [lu, bench] = userLineup(), slots = slotsOf(t.f);
  const rows = FORMS[t.f]; let idx = slots.length; const chips = [];
  // rows listed attack->GK; slot indices: GK first
  let start = 0; const rowIdx = [];
  rows.slice().reverse().forEach(r => { rowIdx.push(r.map((_, i) => start + i)); start += r.length; });
  rowIdx.reverse().forEach((ri_, ry) => {
    const y = 12 + ry * (76 / Math.max(1, rows.length - 1));
    ri_.forEach((si, j) => {
      const x = (j + 1) * 100 / (ri_.length + 1);
      const id = lu[si], p = id ? P(id) : null, f = p ? posFit(p.positions, slots[si]) : 0;
      chips.push(`<button class="pchip" style="left:${x}%;top:${y}%" data-a="slot" data-v="${si}"><b style="--ring:${f >= .95 ? "#f7f5ee" : f >= .8 ? "#ffd43b" : "#ff6b6f"}">${p ? p.ovr : "–"}</b><span>${p ? esc(p.name.split(" ").slice(-1)[0]) : "-"}</span><em>${slots[si]}</em></button>`);
    });
  });
  void idx;
  const style = styleOf(t);
  const seg = (lab, key, dict, vals) => `<label class="f">${lab}</label><div class="seg">${vals.map(v => `<button class="${t[key] === v ? "on" : ""}" data-a="tac" data-v="${key}:${v}">${dict[v]}</button>`).join("")}</div>`;
  return `<div class="pitch"><span class="cc"></span>${chips.join("")}</div>
  <p class="small muted">Tap a player to change him. Ring colour shows position fit (white good, yellow okay, red poor). ${c.lineup ? "Manual lineup (gaps auto-filled)." : "Auto-picking the best XI."}</p>
  <div class="row2"><button class="btn" data-a="autoXI">Auto-pick best XI</button><button class="btn" data-a="formation">Formation: ${t.f}</button></div>
  <div class="card" style="margin-top:12px">
    <p style="margin:0 0 6px">Style: <b>${style}</b> · your mastery ${styleLevel(style)}/10 · familiarity ${pct(c.fam[t.f])}</p>
    ${seg("Mentality", "m", MENT, [-2, -1, 0, 1, 2])}${seg("Pressing", "p", PRESS, [-1, 0, 1])}${seg("Tempo", "t", TEMPO, [-1, 0, 1])}${seg("Width", "w", WIDTH, [-1, 0, 1])}
    <label class="f">Presets</label><div class="seg">${Object.keys(PRESETS).map(n => `<button data-a="preset" data-v="${n}">${n} ${styleLevel(n) ? `(${styleLevel(n)})` : ""}</button>`).join("")}</div>
  </div>
  <div class="card"><h3>Training focus</h3><div class="list">${Object.entries(TRAINING).map(([k, d]) => `<button class="li" data-a="train" data-v="${k}"><span class="main"><span class="nm">${k}${t.tr === k ? ' <span class="good">✓</span>' : ""}</span><span class="sub">${d}</span></span></button>`).join("")}</div></div>
  <div class="card"><h3>Bench</h3><p class="small">${bench.map(id => esc(P(id).name)).join(", ")}</p></div>`;
};
async function pickSlot(si) {
  const c = myClub(), slots = slotsOf(c.tactic.f); const [lu] = userLineup(); const lineup = lu.slice();
  const cands = squad(c.key).filter(p => avail(p) && !p.u21).sort((a, b) => b.ovr * posFit(b.positions, slots[si]) - a.ovr * posFit(a.positions, slots[si])).slice(0, 18);
  const j = await choose(`Pick for ${slots[si]}`, cands.map(p => ({ label: esc(p.name) + (lineup.includes(p.id) ? ' <span class="muted small">(in XI)</span>' : ""), sub: `${posStr(p)} · ${pct(posFit(p.positions, slots[si]))} fit · condition ${Math.round(p.fitness)}%`, right: ovrB(p.ovr) })));
  if (j === null) return;
  const nid = cands[j].id, at = lineup.indexOf(nid);
  if (at >= 0) lineup[at] = lineup[si];
  lineup[si] = nid; c.lineup = lineup; render();
}

// ---------------------------------------------------------------- transfers
VIEWS.transfers = () => {
  const c = myClub(), t = tab.tr || "search";
  const tabs = [["search", "Search"], ["short", `Shortlist (${S.shortlist.length})`], ["fa", "Free agents"], ["former", "Former players"], ["offers", `Offers (${S.offers.filter(o => P(o.pid).club === S.mgr.club).length})`], ["news", "News"]];
  let body = "";
  if (t === "search") {
    const f = tab.f || { name: "", pos: "", min: 72, age: 40, max: 200, lg: "" };
    const res = tab.res;
    body = `<div class="card"><div class="row2"><div><label class="f" for="sn">Name</label><input id="sn" type="text" value="${esc(f.name)}"></div>
      <div><label class="f" for="sp">Position</label><select id="sp"><option value="">Any</option>${POS.map(p => `<option ${f.pos === p ? "selected" : ""}>${p}</option>`).join("")}</select></div>
      <div><label class="f" for="so">Min OVR</label><input id="so" type="number" inputmode="numeric" value="${f.min}"></div>
      <div><label class="f" for="sa">Max age</label><input id="sa" type="number" inputmode="numeric" value="${f.age}"></div></div>
      <div class="row2"><div><label class="f" for="sx">Max value (£m)</label><input id="sx" type="number" inputmode="decimal" value="${f.max}"></div>
      <div><label class="f" for="sl">League</label><select id="sl">${[["", "Any"], ["PL", "Premier League"], ["CH", "Championship"], ["ESP", "La Liga"], ["ITA", "Serie A"], ["GER", "Bundesliga"], ["FRA", "Ligue 1"], ["FA", "Free agents"]].map(([v, l]) => `<option value="${v}" ${f.lg === v ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
      <p><button class="btn pri block" data-a="search">Search</button></p></div>
      ${res ? `<div class="card"><p class="small muted">${res.length} players${res.length > 60 ? ", showing the top 60" : ""}</p><div class="list">${res.slice(0, 60).map(id => P(id)).filter(p => p.club !== S.mgr.club && !p.retired).map(p => playerRow(p)).join("") || "<p class='muted'>No matches.</p>"}</div></div>` : ""}`;
  } else if (t === "short") {
    const l = S.shortlist.map(P).filter(p => p && !p.retired && p.club !== S.mgr.club);
    body = `<div class="card"><div class="list">${l.map(p => playerRow(p)).join("") || "<p class='muted'>Add players to your shortlist from their profile.</p>"}</div></div>`;
  } else if (t === "fa") {
    const l = S.fa.map(P).sort((a, b) => b.ovr - a.ovr).slice(0, 60);
    body = `<p class="small muted">Free agents can be signed at any time, even when the window is closed.</p><div class="card"><div class="list">${l.map(p => playerRow(p)).join("")}</div></div>`;
  } else if (t === "former") {
    const l = S.mgr.former.map(P).filter(p => p && p.club !== S.mgr.club && !p.retired).sort((a, b) => b.ovr - a.ovr);
    body = `<p class="small muted">Players you've managed before are keener to join you and ask for about 15% less in wages.</p><div class="card"><div class="list">${l.map(p => playerRow(p)).join("") || "<p class='muted'>Nobody yet. Players you manage who later move on will appear here.</p>"}</div></div>`;
  } else if (t === "offers") {
    const l = S.offers.filter(o => P(o.pid).club === S.mgr.club);
    body = `<div class="card"><div class="list">${l.map(o => `<button class="li" data-a="offerResp" data-v="${S.offers.indexOf(o)}">${crest(o.club, 34)}<span class="main"><span class="nm">${esc(C(o.club).name)} bid ${money(o.fee)}</span><span class="sub">for ${esc(P(o.pid).name)} · value ${money(value(P(o.pid)))} · expires after MD${o.exp - 1}</span></span></button>`).join("") || "<p class='muted'>No offers at the moment. Transfer-list players or offer them to clubs from their profile.</p>"}</div></div>`;
  } else body = `<div class="card">${S.news.filter(n => n.includes("TRANSFER") || n.includes("released")).slice(0, 30).map(n => `<p class="small" style="margin:6px 0">${esc(n)}</p>`).join("") || "<p class='muted'>No transfer news yet.</p>"}</div>`;
  return `<p class="small"><b>${esc(windowName())}</b><br><span class="muted">Budget ${money(c.balance)} · Wages £${wageBill(c.key)}k of £${c.wb}k · Scout reports ${S.scout}</span></p>
    <div class="seg">${tabs.map(([k, l]) => `<button class="${t === k ? "on" : ""}" data-a="trtab" data-v="${k}">${l}</button>`).join("")}</div>${body}`;
};
async function offerResp(i) {
  const o = S.offers[i]; if (!o) return; const p = P(o.pid);
  const j = await choose(`${C(o.club).name}: ${money(o.fee)} for ${p.name}`, [{ label: "Accept" }, { label: "Reject" }, { label: "Counter-offer" }], `His value: ${money(value(p))}.`);
  if (j === 0) { acceptOffer(o); toast(`${p.name} sold to ${C(o.club).name}.`); }
  else if (j === 1) { S.offers.splice(S.offers.indexOf(o), 1); toast("Offer rejected."); }
  else if (j === 2) {
    const ask = await askNum("Counter-offer", "Your asking price (£m)", r1(o.fee * 1.2), 0, 1000, .1);
    if (ask !== null) {
      if (respondCounter(o, ask)) { if (await confirmBox("They agree!", `<p>${esc(C(o.club).name)} will pay ${money(ask)}.</p>`, "Complete sale", "Keep him")) { acceptOffer(o); toast("Sale completed."); } }
      else { S.offers.splice(S.offers.indexOf(o), 1); toast("They refuse and withdraw the offer."); }
    }
  }
  render();
}

// ---------------------------------------------------------------- more screens
VIEWS.cups = () => {
  const t = tab.cup || "fac", mine = S.mgr.club;
  const tabs = `<div class="seg"><button class="${t === "fac" ? "on" : ""}" data-a="cuptab" data-v="fac">FA Cup</button><button class="${t === "ucl" ? "on" : ""}" data-a="cuptab" data-v="ucl">Champions League</button><button class="${t === "uel" ? "on" : ""}" data-a="cuptab" data-v="uel">Europa League</button></div>`;
  const tieRow = (h, a, score, extra) => `<tr class="${[h, a].includes(mine) ? "me" : ""}"><td class="l" style="text-align:end;width:40%">${esc(shortName(h))}</td><td style="text-align:center"><b>${score}</b>${extra ? `<br><span class="small muted">${extra}</span>` : ""}</td><td class="l" style="width:40%">${esc(shortName(a))}</td></tr>`;
  let body = "";
  if (t === "fac") {
    const F = S.fac;
    if (!F) body = "<p class='muted'>No FA Cup this season.</p>";
    else {
      if (F.winner) body += `<div class="card"><h3>🏆 ${esc(C(F.winner).name)} won the FA Cup</h3></div>`;
      else if (F.round < 6) {
        const r = FAC_ROUNDS[F.round];
        const my = F.ties.filter(x => x.includes(mine)), others = F.ties.filter(x => !x.includes(mine)).sort((x, y) => strength(y[0]) + strength(y[1]) - strength(x[0]) - strength(x[1]));
        body += `<div class="card"><h3>${FAC_NAMES[r]}${r === "SF" || r === "F" ? " (Wembley)" : ""}</h3><p class="small muted">Single match; extra time and penalties if level.</p>
          <table class="t">${my.concat(others).slice(0, 32).map(([h, a]) => tieRow(h, a, "v", "")).join("")}</table></div>`;
      }
      body += F.hist.slice().reverse().map(hh => `<div class="card"><h3>${FAC_NAMES[hh.r]} results</h3><table class="t">${hh.res.filter(x => x.h === mine || x.a === mine).concat(hh.res.filter(x => x.h !== mine && x.a !== mine && (isReal(x.h) || isReal(x.a)))).slice(0, 20).map(x => tieRow(x.h, x.a, `${x.hg}–${x.ag}`, x.pens ? `${x.pens[0]}–${x.pens[1]} pens` : x.et ? "aet" : "")).join("")}</table></div>`).join("");
    }
  } else {
    const E = S.eu && S.eu[t];
    if (!E) body = `<div class="card"><p class="muted">No ${EU_NAME[t]} this season for this career. It starts next season: finish in the top 4 for the Champions League, or 5th (or win the FA Cup) for the Europa League.</p></div>`;
    else {
      if (E.winner) body += `<div class="card"><h3>🏆 ${esc(C(E.winner).name)} won the ${EU_NAME[t]}</h3></div>`;
      if (E.stage !== "LP" && E.stage !== "done") {
        body += `<div class="card"><h3>${EU_STAGE[E.stage]}</h3><table class="t">${E.ties.map(x => tieRow(x.b, x.a, x.l1 ? `${x.l1[0]}–${x.l1[1]}` : "v", E.stage === "F" ? "Final" : x.l1 ? "1st leg" : "")).join("")}</table></div>`;
      }
      body += E.hist.slice().reverse().map(hh => `<div class="card"><h3>${EU_STAGE[hh.st]}</h3><table class="t">${hh.ties.map(x => x.l2 ? tieRow(x.a, x.b, `${x.l2[0]}–${x.l2[1]}`, `agg ${x.l2[0] + x.l1[1]}–${x.l2[1] + x.l1[0]}${x.pens ? `, ${x.pens[0]}–${x.pens[1]} pens` : x.et ? " aet" : ""} · ${shortName(x.w)} through`) : tieRow(x.a, x.b, x.pens ? "pens" : "F", `${shortName(x.w)} win`)).join("")}</table></div>`).join("");
      const rows = euSorted(E);
      body += `<div class="card scroll"><h3>League phase table</h3><p class="small muted">Top 8 go to the round of 16 · 9th–24th play a knockout play-off · 25th–36th out</p><table class="t"><tr><th class="l">#</th><th class="l">Club</th><th>P</th><th>GD</th><th>Pts</th></tr>${rows.map(([k, r], i) => `<tr class="${k === mine ? "me" : ""}"><td class="l ${i < 8 ? "good" : i < 24 ? "warn" : "muted"}">${i + 1}</td><td class="l">${esc(shortName(k))} <span class="small muted">${esc(LITE[k] ? LITE[k].country : C(k).div === "PL" ? "ENG" : C(k).div)}</span></td><td>${r.p}</td><td>${r.gf - r.ga}</td><td><b>${r.pts}</b></td></tr>`).join("")}</table></div>`;
    }
  }
  return tabs + body;
};
VIEWS.more = () => {
  const items = S.mgr.club
    ? [["table", "League table", "Standings and form"], ["cups", "Cups & Europe", "FA Cup, Champions League, Europa League"], ["fixtures", "Results & fixtures", "All competitions"], ["stats", "Season leaders", "Goals, assists, ratings"], ["contracts", "Contracts", "Renewals and expiries"], ["inbox", `Inbox (${unread()})`, "Messages"], ["club", "Club & board", "Confidence and finances"], ["manager", "Manager profile", "Skills, styles, honours"], ["staff", "Staff", "Backroom team"], ["jobs", "Job centre", "Vacancies and offers"], ["legacy", "Legacy", "Career, Hall of Fame, history"], ["savemenu", "Save & backup", "Backup code"], ["settings", "Settings", "Match speed, subs"]]
    : [["cups", "Cups & Europe", "Draws and results"], ["fixtures", "Results", "Latest results"], ["stats", "Season leaders", "Goals, assists, ratings"], ["inbox", `Inbox (${unread()})`, "Messages"], ["legacy", "Legacy", "Career, Hall of Fame, history"], ["savemenu", "Save & backup", "Backup code"], ["settings", "Settings", "Match speed"]];
  return `<div class="card"><div class="list">${items.map(([k, l, s]) => `<button class="li" data-a="go" data-v="${k}"><span class="main"><span class="nm">${l}</span><span class="sub">${s}</span></span><span class="muted">›</span></button>`).join("")}</div></div>
  <button class="btn block" data-a="mainMenu">Main menu (switch career)</button>`;
};
VIEWS.table = () => `<div class="card scroll"><table class="t"><tr><th class="l">#</th><th class="l">Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th><th class="l">Form</th></tr>${sortedTable().map(([k, r], i) => `<tr class="${k === S.mgr.club ? "me" : ""}"><td class="l">${i + 1}</td><td class="l ${i >= 17 ? "bad" : i < 4 ? "good" : ""}">${esc(short(C(k)))}</td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf - r.ga}</td><td><b>${r.pts}</b></td><td class="l">${r.form.map(x => `<span class="${x === "W" ? "good" : x === "L" ? "bad" : "muted"}">${x}</span>`).join("")}</td></tr>`).join("")}</table><p class="small muted">Top 4 Champions League · 18th-20th relegated</p></div>`;
VIEWS.fixtures = () => {
  const k = S.mgr.club;
  const res = (S.myRes || []).filter(r => r.year === S.year).slice().reverse();
  let up = "";
  if (k && S.table[k]) {
    for (let md = S.md; md <= Math.min(38, S.md + 9); md++) {
      const f = fixtureFor(k, md); if (!f) continue;
      const [h, a] = f, opp = h === k ? a : h;
      up += `<tr><td class="l">${md}</td><td class="l">${h === k ? "H" : "A"}</td><td class="l">${esc(C(opp).name)}</td></tr>`;
    }
  }
  return `<div class="card"><h3>Your results this season</h3>${res.length ? `<table class="t">${res.map(r => { const my = r.h === k ? r.hg : r.ag, th = r.h === k ? r.ag : r.hg; return `<tr><td class="l small muted">${esc(r.label.split(" · ")[0])}</td><td class="l">${esc(shortName(r.h))} v ${esc(shortName(r.a))}</td><td><b class="${my > th ? "good" : my < th ? "bad" : "warn"}">${r.hg}–${r.ag}</b>${r.pens ? `<br><span class="small muted">${r.pens[0]}–${r.pens[1]} p</span>` : ""}</td></tr>`; }).join("")}</table>` : "<p class='muted'>No matches yet.</p>"}</div>
  ${up ? `<div class="card"><h3>Upcoming Premier League fixtures</h3><table class="t"><tr><th class="l">MD</th><th class="l"></th><th class="l">Opponent</th></tr>${up}</table><p class="small muted">Cup and European ties appear on the home screen as they come up. See Cups & Europe for draws.</p></div>` : ""}`;
};
VIEWS.stats = () => {
  const ps = Object.values(S.players).filter(p => p.club && S.table[p.club] && !p.retired);
  const list = (lab, f, fmtv) => `<div class="card"><h3>${lab}</h3><table class="t">${ps.slice().sort((a, b) => f(b) - f(a)).slice(0, 10).map(p => `<tr class="${p.club === S.mgr.club ? "me" : ""}"><td class="l">${esc(p.name)}</td><td class="l muted">${esc(short(C(p.club)))}</td><td><b>${fmtv(p)}</b></td></tr>`).join("")}</table></div>`;
  const elig = ps.filter(p => p.season.apps >= Math.max(3, Math.floor((S.md - 1) / 2)));
  return list("Goals", p => p.season.goals, p => p.season.goals) + list("Assists", p => p.season.assists, p => p.season.assists) +
    `<div class="card"><h3>Average rating</h3><table class="t">${elig.sort((a, b) => avgR(b) - avgR(a)).slice(0, 10).map(p => `<tr><td class="l">${esc(p.name)}</td><td class="l muted">${esc(short(C(p.club)))}</td><td><b>${avgR(p).toFixed(2)}</b></td></tr>`).join("")}</table></div>`;
};
VIEWS.contracts = () => {
  const sq = squad(S.mgr.club).filter(p => !p.loan).sort((a, b) => a.ce - b.ce || b.ovr - a.ovr);
  return `<p class="small muted">Tap a player to renew. Red = expires this summer.</p><div class="card"><div class="list">${sq.map(p => `<button class="li" data-a="renewP" data-v="${p.id}">${ovrB(p.ovr)}<span class="main"><span class="nm">${esc(p.name)}</span><span class="sub">${pos0(p)} · ${p.age} · £${p.wage}k/wk · <span class="${p.ce <= S.year + 1 ? "bad" : ""}">June ${p.ce}</span>${p.promise ? ` · ${esc(p.promise)}` : ""}</span></span></button>`).join("")}</div></div>`;
};
VIEWS.inbox = () => `<div class="row2" style="margin-bottom:10px"><button class="btn" data-a="readAll">Mark all read</button><span></span></div><div class="card"><div class="list">${S.inbox.map((m, i) => `<button class="li" data-a="openMsg" data-v="${i}"><span class="main"><span class="nm">${m.read ? "" : '<span class="warn">● </span>'}${esc(m.title)}</span><span class="sub">${esc(m.when)}</span></span></button>`).join("") || "<p class='muted'>No messages.</p>"}</div></div>`;
VIEWS.club = () => {
  const c = myClub(), m = S.mgr, conf = Math.round(m.conf), bill = wageBill(c.key);
  const col = conf >= 60 ? "var(--good)" : conf >= 35 ? "var(--warn)" : "var(--bad)";
  return `<div class="card"><h3>Board confidence</h3><div class="stat" style="color:${col}">${conf}%</div><div class="bar" style="margin:8px 0"><i style="width:${conf}%;background:${col}"></i></div>
    <p>Objective: <b>${esc(targetText(c.target))}</b> (${c.target}${ordinal(c.target)} or higher)${S.phase !== "preseason" ? ` · now ${positionOf(c.key)}${ordinal(positionOf(c.key))}` : ""}</p>
    <p class="small muted">Your contract: £${m.wage}k/wk until June ${m.ce} · Club reputation ${c.rep} · Titles ${c.titles.length}</p></div>
  <div class="card"><h3>Finances</h3><div class="kv"><div>Transfer budget</div><div><b>${money(c.balance)}</b></div><div>Wage budget</div><div>£${c.wb}k/wk</div><div>Wage bill</div><div class="${bill > c.wb ? "bad" : ""}">£${bill}k/wk</div><div>Room</div><div>£${c.wb - bill}k/wk</div></div>
    <div class="list" style="margin-top:10px"><button class="li" data-a="toWages"><span class="main"><span class="nm">Move transfer money into wages</span><span class="sub">£1m → +£12k/wk</span></span></button>
    <button class="li" data-a="toTransfers"><span class="main"><span class="nm">Move wage room into transfers</span><span class="sub">£12k/wk → +£0.8m</span></span></button>
    <button class="li" data-a="askBoard"><span class="main"><span class="nm">Ask the board for more money</span><span class="sub">Needs high confidence. They may be annoyed.</span></span></button></div></div>`;
};
VIEWS.manager = () => {
  const m = S.mgr, sig = signature();
  return `<div class="card"><h3>${esc(m.name)}</h3><p class="small muted">Age ${m.age} · ${esc(m.bg)} · Reputation ${Math.round(m.rep)} (${repLabel(m.rep)})</p>
    <p>Record: ${m.twdl[0]}W ${m.twdl[1]}D ${m.twdl[2]}L · Earnings ${money(m.earnings)}</p>
    ${sig ? `<p>Coaching identity: <b>a ${esc(sig)} coach</b></p>` : ""}
    <p class="small muted">Clubs: ${m.managed.map(k => esc(C(k).name)).join(", ") || "-"}</p></div>
  <div class="card"><h3>Attributes</h3>${m.points ? `<p class="warn"><b>${m.points} skill point${m.points > 1 ? "s" : ""} to spend. Tap + to improve.</b></p>` : ""}
    ${SKILLS.map(s => { const need = 20 + m.skills[s] * 6; return `<div style="display:flex;gap:10px;align-items:center;margin:8px 0"><div style="flex:1"><div style="display:flex;justify-content:space-between"><b>${s}</b><span>${m.skills[s]}/20</span></div><div class="bar"><i style="width:${m.skills[s] * 5}%"></i></div><div class="small muted">XP ${Math.floor(m.xp[s])}/${need}</div></div>${m.points && m.skills[s] < 20 ? `<button class="btn pri" style="min-width:44px;padding:0" data-a="spend" data-v="${s}" aria-label="Improve ${s}">+</button>` : ""}</div>`; }).join("")}
    <p class="small muted">Tactical boosts match performance. Motivation makes team talks land. Man-Management lifts morale and board trust. Negotiation lowers fees and wages. Youth Development speeds up U21 growth and improves intakes.</p></div>
  <div class="card"><h3>Styles mastered</h3>${STYLES.map(s => `<div style="margin:6px 0"><div style="display:flex;justify-content:space-between" class="small"><span>${s}</span><span>${styleLevel(s)}/10</span></div><div class="bar"><i style="width:${styleLevel(s) * 10}%;background:var(--acc)"></i></div></div>`).join("")}<p class="small muted">Winning with a style builds mastery, which adds a small bonus whenever you use it.</p></div>
  ${m.trophies.length || m.awards.length ? `<div class="card"><h3>Honours</h3>${m.trophies.concat(m.awards).map(t => `<p style="margin:4px 0">🏆 ${esc(t)}</p>`).join("")}</div>` : ""}`;
};
VIEWS.staff = () => {
  const cands = S.staffC.slice().sort((a, b) => STAFF_ROLES.indexOf(a.role) - STAFF_ROLES.indexOf(b.role) || b.rating - a.rating);
  return `<div class="card"><h3>Backroom team</h3>${STAFF_ROLES.map(r => { const s = S.staff[r]; return `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between"><b>${r}</b><span>${s ? s.rating : "-"}/20</span></div><div class="small muted">${s ? `${esc(s.name)} · £${s.wage}k/wk${s.former ? " · ★ former player" : ""}` : "Vacant"}</div><div class="bar"><i style="width:${s ? s.rating * 5 : 0}%"></i></div></div>`; }).join("")}
    <p class="small muted">Assistant: match edge and better reports. Coach: development and recovery. Scout: more and sharper reports. Youth Coach: academy intake quality.</p></div>
  <div class="card"><h3>Candidates</h3><p class="small muted">★ = a retired player you managed. They always say yes.</p><div class="list">${cands.map(s => `<button class="li" data-a="hire" data-v="${S.staffC.indexOf(s)}"><span class="main"><span class="nm">${esc(s.name)}${s.former ? ' <span class="warn">★</span>' : ""}</span><span class="sub">${s.role} · £${s.wage}k/wk · current ${S.staff[s.role] ? S.staff[s.role].rating : "-"}</span></span><span class="ovr o3">${s.rating}</span></button>`).join("")}</div></div>`;
};
VIEWS.jobs = () => {
  const offers = S.jobOffers.filter(k => !C(k).mgr && C(k).div === "PL"); S.jobOffers = offers;
  const vac = (S.sandbox ? plClubs().filter(k => k !== S.mgr.club).sort((a, b) => C(b).rep - C(a).rep) : vacancies()).filter(k => !offers.includes(k));
  return `<p class="small muted">Your reputation: ${Math.round(S.mgr.rep)} (${repLabel(S.mgr.rep)})</p>
  ${offers.length ? `<div class="card" style="border-color:var(--acc)"><h3>Job offers</h3><p class="small muted">Tap an offer to talk to the club or decline it.</p><div class="list">${offers.map(k => `<button class="li" data-a="jobOffer" data-v="${k}">${crest(k)}<span class="main"><span class="nm">${esc(C(k).name)}</span><span class="sub">Rep ${C(k).rep}${S.phase === "season" ? ` · ${positionOf(k)}${ordinal(positionOf(k))} in table` : ""}</span></span></button>`).join("")}</div></div>` : ""}
  <div class="card"><h3>${S.sandbox ? "Sandbox: take over any club" : "Vacancies"}</h3><div class="list">${vac.map(k => `<button class="li" data-a="apply" data-v="${k}">${crest(k)}<span class="main"><span class="nm">${esc(C(k).name)}</span><span class="sub">Rep ${C(k).rep} · interview chance ${pct(interviewChance(k))}</span></span><span class="pill">Apply</span></button>`).join("") || "<p class='muted'>No vacancies right now. Managers get sacked as the season goes on.</p>"}</div></div>
  ${S.mgr.club ? `<button class="btn dang block" data-a="resign">Resign from ${esc(myClub().name)}</button>` : ""}`;
};
VIEWS.legacy = () => {
  const m = S.mgr;
  const hof = Object.entries(m.pstats).filter(([id]) => S.players[id]).sort((a, b) => (b[1][0] + b[1][1] * 2 + b[1][2]) - (a[1][0] + a[1][1] * 2 + a[1][2])).slice(0, 15);
  return `<div class="card scroll"><h3>Your career</h3>${m.career.length ? `<table class="t"><tr><th class="l">Season</th><th class="l">Club</th><th>Pos</th><th>Tgt</th><th>Pts</th><th class="l">Honours</th></tr>${m.career.map(r => `<tr><td class="l">${esc(r.year)}</td><td class="l">${esc(r.club)}</td><td>${r.pos}</td><td>${r.target}</td><td>${r.pts}</td><td class="l small">${esc(r.honours.join(", "))}</td></tr>`).join("")}</table>` : "<p class='muted'>No completed seasons yet.</p>"}</div>
  <div class="card"><h3>Hall of Fame</h3>${hof.length ? `<table class="t"><tr><th class="l">Player</th><th>Apps</th><th>Gls</th><th>Ast</th><th class="l">Now</th></tr>${hof.map(([id, [a, g, s]]) => { const p = P(+id); return `<tr><td class="l">${esc(p.name)}</td><td>${a}</td><td>${g}</td><td>${s}</td><td class="l small muted">${p.retired ? "Retired" : p.club ? esc(short(C(p.club))) : "Free"}</td></tr>`; }).join("")}</table>` : "<p class='muted'>Play some matches first.</p>"}</div>
  <div class="card"><h3>Roll of honour</h3><p class="small muted">2025/26: Arsenal (real season)</p>${S.history.map(h => `<p style="margin:6px 0">🏆 <b>${esc(h.year)}</b> ${esc(h.champion)} <span class="small muted">· runners-up ${esc(h.runnerUp)} · Golden Boot ${esc(h.boot[0])} (${esc(h.boot[2])})</span></p>`).join("")}</div>
  <div class="card"><h3>Trophies won in this save</h3>${Object.values(S.clubs).filter(c => c.titles.length || (c.cups && c.cups.length)).sort((a, b) => (b.titles.length + b.cups.length) - (a.titles.length + a.cups.length)).map(c => `<p style="margin:6px 0"><b>${esc(c.name)}</b><br><span class="small muted">${esc(c.titles.map(t => "Premier League " + t).concat(c.cups || []).join(" · "))}</span></p>`).join("") || "<p class='muted'>None yet.</p>"}</div>`;
};
VIEWS.savemenu = () => `<div class="card"><h3>Autosave</h3><p class="small muted">This career (slot ${slot}) saves automatically on this phone after every action. Saves stay on this device only, so copy a backup code now and then, for example into Notes.</p>
  <button class="btn pri block" data-a="exportCode">Copy backup code</button><textarea id="expout" aria-label="Your backup code" style="margin-top:10px;display:none" readonly></textarea></div>
  <div class="card"><h3>Restore into this slot</h3><textarea id="imp2" aria-label="Paste backup code"></textarea><p><button class="btn block" data-a="importHere">Restore from code</button></p></div>
  <button class="btn block" data-a="mainMenu">Main menu (switch career)</button>`;
VIEWS.settings = () => `<div class="card"><h3>Live match speed</h3><div class="seg">${Object.keys(SPEEDS).map(k => `<button class="${S.settings.speed === k ? "on" : ""}" data-a="speed" data-v="${k}">${k}</button>`).join("")}</div>
  <h3 style="margin-top:12px">In-match substitutions</h3><div class="seg"><button class="${S.settings.autoSubs ? "" : "on"}" data-a="autosubs" data-v="0">I make them</button><button class="${S.settings.autoSubs ? "on" : ""}" data-a="autosubs" data-v="1">Assistant makes them</button></div>
  <p class="small muted">Install: open the game in Safari, tap Share → Add to Home Screen. After the first visit it works offline.</p></div>`;

// ---------------------------------------------------------------- actions
const A = {
  go: v => go(v),
  openSlot: v => openSlot(+v),
  newSlot: v => newCareerForm(+v),
  delSlot: async v => { if (await confirmBox("Delete this career?", "<p>This can't be undone. Copy a backup code first if you might want it back.</p>", "Delete")) { await ddel("slot" + v); await ddel("meta" + v); startScreen(); } },
  mainMenu: async () => { await save(true); startScreen(); },
  importStart: async () => {
    let n = 0; for (let i = 1; i <= 3; i++) if (!(await dget("meta" + i))) { n = i; break; }
    if (!n) { toast("All three slots are full. Delete a career first."); return; }
    try { migrate(await importCode($("#imp").value)); Object.values(S.players).forEach(playerDefaults); slot = n; await save(true); view = "home"; render(); toast("Career restored."); }
    catch (e) { S = null; toast("That code didn't work. Check you pasted all of it."); }
  },
  importHere: async () => { try { const s = await importCode($("#imp2").value); if (await confirmBox("Restore this career?", "<p>It replaces the career in this slot.</p>", "Restore")) { migrate(s); Object.values(S.players).forEach(playerDefaults); await save(true); go("home"); toast("Career restored."); } } catch (e) { toast("That code didn't work. Check you pasted all of it."); } },
  exportCode: async (_, b) => {
    const code = await exportCode(); const ta = $("#expout"); ta.style.display = "block"; ta.value = code;
    try { await navigator.clipboard.writeText(code); toast(`Backup code copied (${Math.round(code.length / 1024)} KB). Paste it somewhere safe, like Notes.`); }
    catch (e) { ta.select(); toast("Select the code below and copy it."); }
  },
  kickoff: async () => { if (await confirmBox(`Start ${seasonLabel(S.year)}?`, "<p>Matchday 1 is next. The summer window stays open until Matchday 3.</p>", "Kick off")) { S.phase = "season"; render(); } },
  advance: () => { do { playSlot(); } while (S.phase === "season" && curSlot() && curSlot().t !== "PL" && !userFixture()); save(true); roundUp(); },
  playLive: () => startLive(),
  quickSim: () => quickSim(),
  seasonEnd: () => seasonEnd(),
  liveSub, liveTac, liveRatings, liveGo, liveSwap,
  livePause: () => { if (live) live.pauseReq = true; },
  sqtab: v => { tab.sq = v; render(); },
  cuptab: v => { tab.cup = v; render(); },
  liveTalk: async () => { const s = live.m.sides[live.si], o = live.m.sides[1 - live.si]; await teamTalk(s.goals > o.goals ? "winning" : s.goals < o.goals ? "losing" : "drawing", "Half-time team talk"); },
  liveSpeed: () => { const k = Object.keys(SPEEDS); S.settings.speed = k[(k.indexOf(S.settings.speed) + 1) % k.length]; renderLive(); },
  liveSkip: () => { if (!live || !live.target) return; const sp = S.settings.speed; S.settings.speed = "instant"; clearTimeout(live.timer); runTo(live.target.end, live.target.stage); if (S) S.settings.speed = sp; },
  player: v => playerSheet(+v),
  sort: v => { sortBy = v; render(); },
  plan: () => seasonPlan(),
  slot: v => pickSlot(+v),
  autoXI: () => { myClub().lineup = null; toast("Your assistant will pick the best XI."); render(); },
  formation: async () => { const n = Object.keys(FORMS); const j = await choose("Formation", n.map(f => ({ label: f, sub: `Familiarity ${pct(myClub().fam[f])}` }))); if (j !== null) { myClub().tactic.f = n[j]; myClub().lineup = null; render(); } },
  tac: v => { const [k, x] = v.split(":"); myClub().tactic[k] = +x; render(); },
  preset: v => { const t = myClub().tactic; [t.m, t.p, t.t, t.w] = PRESETS[v]; toast(`${v} set.`); render(); },
  train: v => { myClub().tactic.tr = v; toast(`Training focus: ${v}`); render(); },
  trtab: v => { tab.tr = v; render(); },
  search: () => {
    const f = { name: $("#sn").value.trim(), pos: $("#sp").value, min: +$("#so").value || 40, age: +$("#sa").value || 45, max: +$("#sx").value || 999, lg: $("#sl").value };
    tab.f = f; const nm = f.name.toLowerCase();
    tab.res = Object.values(S.players).filter(p => !p.retired && p.club !== S.mgr.club && (!nm || p.name.toLowerCase().includes(nm)) && (!f.pos || p.positions.includes(f.pos)) && p.ovr >= f.min && p.age <= f.age && (!p.club || value(p) <= f.max) && (!f.lg || (f.lg === "FA" ? !p.club : p.club && C(p.club).div === f.lg))).sort((a, b) => b.ovr - a.ovr).map(p => p.id);
    render();
  },
  offerResp: v => offerResp(+v),
  renewP: v => negotiate(P(+v), true, 0).then(render),
  openMsg: v => { const m = S.inbox[+v]; m.read = true; info(m.title, `<p class="small muted">${esc(m.when)}</p><p>${esc(m.body).replace(/\n/g, "<br>")}</p>`).then(render); },
  readAll: () => { S.inbox.forEach(m => m.read = true); render(); },
  toWages: async () => { const c = myClub(); const n = await askNum("Into wages", "£m to move", 0, 0, Math.floor(c.balance), 1); if (n) { c.balance -= n; c.wb += 12 * n; render(); } },
  toTransfers: async () => { const c = myClub(); const room = Math.max(0, Math.floor((c.wb - wageBill(c.key)) / 12)); const n = await askNum("Into transfers", "Blocks of £12k/wk", 0, 0, room, 1, `You have room for ${room} block(s).`); if (n) { c.wb -= 12 * n; c.balance += .8 * n; render(); } },
  askBoard: async () => {
    const c = myClub(), m = S.mgr, key = `${S.year}-${Math.floor(S.md / 10)}`;
    if (S.askedBoard === key) { toast("The board won't hear the same request again so soon."); return; }
    S.askedBoard = key;
    if (m.conf >= 70 && rnd() < .35 + (m.skills["Man-Management"] - 10) * .03) { const x = r1(3 + c.rep / 10); c.balance += x; toast(`The board backs you with an extra ${money(x)}.`); }
    else { m.conf = clamp(m.conf - 3, 0, 100); toast("The board declines and isn't impressed you asked."); }
    render();
  },
  spend: v => { spendPoint(v); render(); },
  hire: async v => {
    const s = S.staffC[+v]; if (!s) return; const cur = S.staff[s.role];
    if (!(await confirmBox(`Hire ${s.name}?`, `<p>${s.role}, rating ${s.rating}, £${s.wage}k/wk.${cur ? ` Replaces ${esc(cur.name)} (${cur.rating}).` : ""}</p>`, "Offer job"))) return;
    if (wageBill(S.mgr.club) + s.wage - (cur ? cur.wage : 0) > myClub().wb) { toast("Not enough room in the wage budget."); return; }
    const ok = s.former || rnd() < clamp(.5 + (myClub().rep - 60) / 60 - (s.rating - 12) * .04, .15, .95);
    S.staffC.splice(+v, 1);
    if (ok) { S.staff[s.role] = s; toast(`${s.name} joins as ${s.role}!`); } else toast(`${s.name} turns the job down.`);
    render();
  },
  jobOffer: async v => {
    const j = await choose(`Offer from ${C(v).name}`, [{ label: "Talk to them", sub: "See the club and their contract offer" }, { label: "Decline the offer", sub: `Stay at ${myClub() ? myClub().name : "your current position"}. They won't ask again for this vacancy.` }]);
    if (j === 0) { if (await clubPreview(v) && await contractTalks(v)) go("home"); }
    else if (j === 1) { declineOffer(v); toast(`You turned down ${C(v).name}.`); save(true); render(); }
  },
  apply: async v => {
    const key = `${S.year}-${S.md}`; S.applied = S.applied || {};
    if (S.applied[v] === key) { toast("You've already applied this week."); return; }
    S.applied[v] = key;
    if (S.sandbox || rnd() < interviewChance(v)) { toast(`Interview success! ${C(v).name} want you.`); if (await clubPreview(v) && await contractTalks(v)) go("home"); }
    else { toast(`${C(v).name} have chosen other candidates.`); render(); }
  },
  declineAll: async () => { const n = S.jobOffers.slice(); n.forEach(k => declineOffer(k)); toast(`Declined ${n.length} offer${n.length > 1 ? "s" : ""}. You're staying put.`); await save(true); render(); },
  resign: async () => { if (await confirmBox("Resign?", "<p>You'll be out of work until another club hires you.</p>", "Resign")) { leaveClub(false); go("home"); } },
  speed: v => { S.settings.speed = v; render(); },
  autosubs: v => { S.settings.autoSubs = v === "1"; render(); },
};
document.addEventListener("click", e => {
  if (e.target.closest(".sheet-bg")) return;
  const b = e.target.closest("[data-a]"); if (!b) return;
  const f = A[b.dataset.a]; if (f) f(b.dataset.v, b);
});

// ---------------------------------------------------------------- boot
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => { });
document.addEventListener("visibilitychange", () => { if (document.hidden && S && !live) save(true); });
startScreen();
}
