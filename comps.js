/* Premier Manager 26/27 - competitions (FA Cup, Champions League, Europa League), season calendar,
   European clubs, loans, U21 squad and save migration. Loaded after engine.js. */
"use strict";

// ---------------------------------------------------------------- club metadata
const LITE = {};
LITE_CLUBS.trim().split("\n").forEach(l => {
  const [k, n, sn, c, str, c1, c2] = l.split("|");
  LITE[k] = { key: k, name: n, sn, country: c, str: +str, col: [c1, c2] };
});
const EUMETA = {};
EU_CLUBS.trim().split("\n").forEach(l => {
  const f = l.split("|");
  EUMETA[f[0]] = { name: f[1], sn: f[2], lg: f[3], rep: +f[4], budget: +f[5], stadium: f[6], cap: +f[7], mgr: f[8], form: f[9], col: [f[10], f[11]] };
});
const LEAGUE_NAMES = { PL: "Premier League", CH: "Championship", ESP: "La Liga", ITA: "Serie A", GER: "Bundesliga", FRA: "Ligue 1", LITE: "Europe" };
const TEMPP = {}, TEMPC = {};
let tempId = -1;
function seeded(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function hashStr(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function liteClub(k) {
  if (TEMPC[k]) return TEMPC[k];
  const L = LITE[k]; if (!L) return undefined;
  const R = seeded(hashStr(k));
  const pk = a => a[Math.floor(R() * a.length)];
  const fam = {}; Object.keys(FORMS).forEach(n => fam[n] = 1);
  const c = {
    key: k, name: L.name, rep: Math.round(L.str + 8), balance: 0, wb: 0, stadium: `${L.name} home ground`, cap: 20000, mgr: "",
    tactic: { f: "4-2-3-1", m: 0, p: 0, t: 0, w: 0, tr: "Balanced" }, div: "LITE", players: [], fam, conf: 60, target: 10, lineup: null, titles: [], cups: [], lite: true,
  };
  ["GK", "CB", "CB", "LB", "RB", "DM", "CM", "AM", "LW", "RW", "ST", "GK", "CB", "CM", "ST", "LW", "RB", "CM"].forEach((pos, i) => {
    const id = tempId--;
    const ovr = Math.round(L.str + (i < 11 ? 2 : -4) + (R() * 8 - 4));
    TEMPP[id] = {
      id, name: `${pk(FIRST)} ${pk(LAST)}`, positions: [pos], age: 20 + Math.floor(R() * 13), ovr, pot: ovr, peak: ovr, club: k, wage: 0, ce: 9999,
      morale: 70, fitness: 100, injury: 0, injName: "", susp: 0, yc: 0, season: newStats(), career: newStats(), log: [], form: [], pers: "Balanced",
      promise: null, listed: false, retired: false, scouted: null, joined: 0, academy: false, temp: true, cup: { apps: 0, goals: 0 },
    };
    c.players.push(id);
  });
  TEMPC[k] = c;
  return c;
}
function resetLite(k) { const c = TEMPC[k]; if (c) c.players.forEach(id => Object.assign(TEMPP[id], { fitness: 100, injury: 0, susp: 0, morale: 70 })); }
const isReal = k => !!S.clubs[k];
const shortName = k => { const c = C(k); if (!c) return k; if (c.lite) return LITE[k].sn; if (EUMETA[k]) return EUMETA[k].sn; return short(c); };
const clubColours = k => (LITE[k] && LITE[k].col) || (EUMETA[k] && EUMETA[k].col) || null;

// ---------------------------------------------------------------- European clubs (real squads)
function loadEuropeClubs() {
  for (const [k, m] of Object.entries(EUMETA)) {
    if (S.clubs[k]) continue;
    const c = mkClub(k, { name: m.name, rep: m.rep, budget: m.budget, stadium: m.stadium || `${m.name} home ground`, cap: m.cap || 20000, manager: m.mgr || "", tactic: [m.form, 0, 0, 0, 0] }, m.lg);
    S.clubs[k] = c;
    loadSquad(k, EU_SQUADS[k] || "");
    topUpForeign(c);
    c.wb = Math.floor(sum(c.players.map(id => P(id).wage)) * 1.08); c.baseWb = c.wb;
  }
}
function topUpForeign(c) {
  const need = { GK: 2, DEF: 6, MID: 5, ATT: 3 };
  for (; ;) {
    const g = { GK: 0, DEF: 0, MID: 0, ATT: 0 };
    c.players.forEach(id => g[GROUP[pos0(P(id))]]++);
    const sh = Object.keys(need).filter(x => g[x] < need[x]);
    if (!sh.length && c.players.length >= 18) break;
    const grp = sh.length ? sh[0] : rc(Object.keys(need));
    const pos = { GK: "GK", DEF: rc(["CB", "LB", "RB"]), MID: rc(["DM", "CM", "AM"]), ATT: rc(["ST", "LW", "RW"]) }[grp];
    const p = genYouth(c, pos, Math.floor(c.rep / 10) - 2);
    p.age = ri(20, 29); p.ovr = clamp(Math.round(c.rep - 8 + ri(-4, 3)), 56, 80); p.pot = Math.max(p.pot, p.ovr); p.academy = false;
    setContract(p, c);
  }
}
const isForeign = c => ["ESP", "ITA", "GER", "FRA"].includes(c.div);

// ---------------------------------------------------------------- calendar
const CAL = "PL1 PL2 PL3 PL4 EU:LP1 PL5 PL6 EU:LP2 EU:LP3 PL7 PL8 EU:LP4 PL9 PL10 PL11 EU:LP5 PL12 PL13 EU:LP6 PL14 PL15 PL16 PL17 PL18 PL19 FAC:R3 PL20 EU:LP7 PL21 EU:LP8 PL22 FAC:R4 PL23 EU:POa PL24 EU:POb PL25 FAC:R5 PL26 EU:R16a PL27 EU:R16b PL28 PL29 FAC:QF PL30 EU:QFa PL31 EU:QFb PL32 FAC:SF PL33 EU:SFa PL34 EU:SFb PL35 PL36 FAC:F PL37 PL38 EU:F";
function buildCalendar() {
  return CAL.split(" ").map(s => s.startsWith("PL") ? { t: "PL", r: +s.slice(2) } : { t: s.split(":")[0], r: s.split(":")[1] });
}
const FAC_ROUNDS = ["R3", "R4", "R5", "QF", "SF", "F"];
const FAC_NAMES = { R3: "Third round", R4: "Fourth round", R5: "Fifth round", QF: "Quarter-final", SF: "Semi-final", F: "Final" };
const EU_STAGE = { LP: "League phase", PO: "Knockout play-off", R16: "Round of 16", QF: "Quarter-final", SF: "Semi-final", F: "Final" };
const EU_NAME = { ucl: "Champions League", uel: "Europa League" };
const curSlot = () => S.cal && S.cal[S.slot];
function slotLabel(s) {
  if (!s) return "";
  if (s.t === "PL") return `Premier League matchday ${s.r}`;
  if (s.t === "FAC") return `FA Cup ${FAC_NAMES[s.r].toLowerCase()}`;
  if (s.r.startsWith("LP")) return `European league phase, matchday ${s.r.slice(2)}`;
  const st = s.r.replace(/[ab]$/, "");
  return `European ${EU_STAGE[st].toLowerCase()}${s.r.endsWith("a") ? ", first leg" : s.r.endsWith("b") ? ", second leg" : ""}`;
}

// ---------------------------------------------------------------- season setup of competitions
function seasonComps(q) {
  S.cal = buildCalendar(); S.slot = 0;
  setupFAC();
  S.eu = { ucl: q ? setupEuro(q.ucl) : null, uel: q ? setupEuro(q.uel) : null };
  for (const p of Object.values(S.players)) { p.cup = { apps: 0, goals: 0 }; p.ovrStart = p.ovr; p.u21s = { apps: 0, goals: 0 }; }
  const k = S.mgr.club;
  if (k) {
    for (const ck of ["ucl", "uel"]) if (S.eu[ck] && S.eu[ck].teams.includes(k)) msg(`${EU_NAME[ck]} ${seasonLabel(S.year)}`, `${C(k).name} are in the ${EU_NAME[ck]} this season. The league phase starts after Premier League matchday 4: eight games against eight different opponents. The top 8 go straight to the round of 16; 9th to 24th play a knockout play-off.`, "cup");
  }
}
function setupFAC() {
  const alive = plClubs().concat(Object.keys(S.clubs).filter(k => C(k).div === "CH"), Object.keys(LITE).filter(k => k.startsWith("E_")));
  S.fac = { round: 0, alive, ties: [], hist: [], winner: null };
  drawFAC();
}
function drawFAC() {
  const a = shuffle(S.fac.alive.slice());
  S.fac.ties = []; for (let i = 0; i + 1 < a.length; i += 2) S.fac.ties.push([a[i], a[i + 1]]);
}
function setupEuro(teams) {
  teams = teams.filter(k => C(k)).slice(0, 36);
  const t = shuffle(teams.slice()); const n = t.length; let arr = t.slice(); const fix = [];
  for (let r = 0; r < 8; r++) {
    const ps = []; for (let i = 0; i < n / 2; i++) ps.push((r + i) % 2 ? [arr[n - 1 - i], arr[i]] : [arr[i], arr[n - 1 - i]]);
    fix.push(ps); arr = [arr[0], arr[n - 1], ...arr.slice(1, n - 1)];
  }
  const table = {}; teams.forEach(k => table[k] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
  return { teams, fix, table, stage: "LP", ties: [], hist: [], winner: null, rank: {} };
}
function euSorted(E) {
  return Object.entries(E.table).sort((a, b) => b[1].pts - a[1].pts || (b[1].gf - b[1].ga) - (a[1].gf - a[1].ga) || b[1].gf - a[1].gf || strength(b[0]) - strength(a[0]));
}

// ---------------------------------------------------------------- user fixture for the current slot
function userFixture() {
  const k = S.mgr.club; const s = curSlot();
  if (!k || !s || S.phase === "ended") return null;
  if (s.t === "PL") { const f = fixtureFor(k); return f ? { comp: "PL", h: f[0], a: f[1], label: `Premier League · Matchday ${S.md} of 38` } : null; }
  if (s.t === "FAC") {
    if (FAC_ROUNDS[S.fac.round] !== s.r) return null;
    const tie = S.fac.ties.find(t => t[0] === k || t[1] === k); if (!tie) return null;
    const neutral = s.r === "SF" || s.r === "F";
    return { comp: "FAC", h: tie[0], a: tie[1], label: `FA Cup · ${FAC_NAMES[s.r]}${neutral ? " (Wembley)" : ""}`, cup: { prev: [0, 0], neutral } };
  }
  for (const ck of ["ucl", "uel"]) { const f = euFixture(ck, s.r, k); if (f) return f; }
  return null;
}
function euFixture(ck, r, k) {
  const E = S.eu && S.eu[ck]; if (!E) return null; const nm = EU_NAME[ck];
  if (r.startsWith("LP")) {
    if (E.stage !== "LP") return null;
    const n = +r.slice(2) - 1; const f = E.fix[n] && E.fix[n].find(x => x[0] === k || x[1] === k);
    return f ? { comp: ck, h: f[0], a: f[1], label: `${nm} · League phase ${n + 1} of 8` } : null;
  }
  const st = r.replace(/[ab]$/, ""); if (E.stage !== st) return null;
  const tie = E.ties.find(t => t.a === k || t.b === k); if (!tie) return null;
  if (st === "F") return { comp: ck, h: tie.a, a: tie.b, label: `${nm} · Final`, tie, cup: { prev: [0, 0], neutral: true } };
  if (r.endsWith("a")) return { comp: ck, h: tie.b, a: tie.a, label: `${nm} · ${EU_STAGE[st]}, first leg`, tie };
  return { comp: ck, h: tie.a, a: tie.b, label: `${nm} · ${EU_STAGE[st]}, second leg (first leg ${shortName(tie.b)} ${tie.l1[0]}–${tie.l1[1]} ${shortName(tie.a)})`, tie, cup: { prev: [tie.l1[1], tie.l1[0]] } };
}

// ---------------------------------------------------------------- quick results for AI ties
function poissonSample(l) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; }
function qsim(h, a, neutral) {
  const sh = strength(h), sa = strength(a);
  const hb = neutral ? 1.05 : 1.18, ab = neutral ? 1.05 : 0.92;
  return [poissonSample(hb * Math.exp(.07 * (sh - sa))), poissonSample(ab * Math.exp(.07 * (sa - sh)))];
}
function resolveTie(h, a, hg, ag, prev) {
  // returns {hg, ag, et, pens, w}
  let th = hg + prev[0], ta = ag + prev[1], et = false, pens = null;
  if (th === ta) {
    et = true;
    const sh = strength(h), sa = strength(a);
    const eh = poissonSample(.35 * Math.exp(.07 * (sh - sa))), ea = poissonSample(.35 * Math.exp(.07 * (sa - sh)));
    hg += eh; ag += ea; th += eh; ta += ea;
    if (th === ta) {
      const ph = clamp(.5 + (sh - sa) * .008, .3, .7);
      const hw = rnd() < ph; const lo = ri(2, 4);
      pens = hw ? [lo + 1, lo] : [lo, lo + 1];
    }
  }
  const w = pens ? (pens[0] > pens[1] ? h : a) : (th > ta ? h : a);
  return { hg, ag, et, pens, w };
}
function prize(k, amt) { if (isReal(k)) C(k).balance += amt; }

// ---------------------------------------------------------------- full-match helpers for cup ties
function needsWinner(m) {
  const c = m.cup; if (!c) return false;
  return m.sides[0].goals + c.prev[0] === m.sides[1].goals + c.prev[1];
}
function shootout(m) {
  const takers = side => side.on.filter(x => x[1]).map(x => P(x[1])).sort((a, b) => b.ovr - a.ovr);
  const gks = m.sides.map(s => { const g = gkOf(s); return g ? P(g).ovr : 60; });
  const T = [takers(m.sides[0]), takers(m.sides[1])];
  const sc = [0, 0], kicks = [];
  for (let n = 0; n < 30; n++) {
    const i = n % 2, round = Math.floor(n / 2);
    const list = T[i]; if (!list.length) break;
    const p = list[round % list.length];
    const ok = rnd() < clamp(.75 + (p.ovr - 75) * .006 - (gks[1 - i] - 75) * .004, .55, .92);
    if (ok) sc[i]++;
    kicks.push([i, p.name, ok]);
    const left = r => Math.max(0, 5 - r);
    if (n < 10 && i === 1) { const done = round + 1; if (sc[0] > sc[1] + left(done) || sc[1] > sc[0] + left(done)) break; }
    if (n < 10 && i === 0) { const r0 = round + 1, r1 = round; if (sc[0] > sc[1] + left(r1) || sc[1] > sc[0] + left(r0)) break; }
    if (n >= 10 && i === 1 && sc[0] !== sc[1]) break;
  }
  m.pens = sc; m.kicks = kicks;
  return sc;
}
function playExtraTime(m, userSide, autoSubs) { m.et = true; return playUntil(m, m.minute + 30, userSide, autoSubs); }
function cupWinner(m) {
  const [h, a] = m.sides; const c = m.cup || { prev: [0, 0] };
  if (m.pens) return m.pens[0] > m.pens[1] ? h.key : a.key;
  return h.goals + c.prev[0] > a.goals + c.prev[1] ? h.key : a.key;
}
function applyCupMatch(m, compLabel) {
  m.sides.forEach((side, i) => {
    const opp = m.sides[1 - i]; const won = side.goals > opp.goals, lost = side.goals < opp.goals;
    for (const k of Object.keys(side.played)) {
      const id = +k, p = P(id); if (!p || p.temp) continue;
      const mins = Math.max(1, (side.exit[id] != null ? side.exit[id] : m.minute) - side.played[id]);
      p.cup.apps++;
      p.fitness = clamp(p.fitness - mins * (.15 + .05 * side.tactic.p) - 3, 30, 100);
      p.morale = clamp(p.morale + (won ? 2 : lost ? -2 : 0), 5, 100);
      if (side.key === S.mgr.club) { const ps = S.mgr.pstats[id] = S.mgr.pstats[id] || [0, 0, 0, C(side.key).name]; ps[0]++; addFormer(id); }
    }
    for (const [, sc, as] of side.scorers) {
      const p = P(sc); if (p && !p.temp) { p.cup.goals++; if (side.key === S.mgr.club) S.mgr.pstats[sc][1]++; }
      if (as && side.key === S.mgr.club && S.mgr.pstats[as]) S.mgr.pstats[as][2]++;
    }
    if (side.key === S.mgr.club) {
      mgrAfterMatch(m, i);
      S.mgr.conf = clamp(S.mgr.conf + (won ? 1.2 : lost ? (strength(opp.key) < strength(side.key) - 4 ? -4 : -1) : 0), 0, 100);
      m.events.forEach(e => { if ((e[1] === "injury" || e[1] === "red") && e[2] === i) msg("Medical & discipline", e[3] + ` (${compLabel})`, "medical"); });
    }
  });
  m.sides.forEach(s => resetLite(s.key));
}

// ---------------------------------------------------------------- playing a slot
function playSlot(userMatch) {
  if (S.phase === "preseason") S.phase = "season";
  const s = curSlot();
  if (!s) { S.phase = "ended"; return; }
  S.lastSlot = { label: slotLabel(s), t: s.t, res: [] };
  if (s.t === "PL") {
    playMatchday(userMatch);
    S.lastSlot.res = (S.results[S.md - 1] || []).map(r => ({ h: r.h, a: r.a, hg: r.hg, ag: r.ag }));
  } else {
    if (s.t === "FAC") playFAC(s.r, userMatch); else playEU(s.r, userMatch);
    afterCupSlot(userMatch);
  }
  S.slot++;
  if (S.slot >= S.cal.length) S.phase = "ended";
}
function matchFromUser(um, h, a) { return um && um.sides[0].key === h && um.sides[1].key === a ? um : null; }
function playFAC(r, um) {
  const F = S.fac; if (FAC_ROUNDS[F.round] !== r) return;
  const neutral = r === "SF" || r === "F"; const winners = []; const res = [];
  for (const [h, a] of F.ties) {
    const m = matchFromUser(um, h, a); let out;
    if (m) { out = { hg: m.sides[0].goals, ag: m.sides[1].goals, et: !!m.et, pens: m.pens || null, w: cupWinner(m) }; applyCupMatch(m, "FA Cup"); }
    else { const [hg, ag] = qsim(h, a, neutral); out = resolveTie(h, a, hg, ag, [0, 0]); }
    winners.push(out.w); res.push(Object.assign({ h, a }, out));
    prize(out.w, [0.1, 0.2, 0.4, 0.8, 1.6, 3.5][F.round]);
  }
  F.hist.push({ r, res }); S.lastSlot.res = res; S.lastSlot.comp = "FA Cup";
  const mine = S.mgr.club, myTie = res.find(x => x.h === mine || x.a === mine);
  if (r === "F") {
    F.winner = winners[0]; F.round = 6;
    const c = C(F.winner); news(`${c.name} win the FA Cup!`);
    if (isReal(F.winner)) { (c.cups = c.cups || []).push(`FA Cup ${seasonLabel(S.year)}`); c.rep = clamp(c.rep + 1, 40, 99); }
    if (F.winner === mine) { S.mgr.trophies.push(`FA Cup ${seasonLabel(S.year)} (${c.name})`); S.mgr.rep = clamp(S.mgr.rep + 4, 1, 99); S.mgr.conf = clamp(S.mgr.conf + 8, 0, 100); msg("FA Cup winners!", `${c.name} have won the FA Cup! The board is delighted.`, "cup"); }
  } else {
    F.alive = winners; F.round++; drawFAC();
    const nr = FAC_ROUNDS[F.round];
    if (myTie && myTie.w !== mine) msg("Out of the FA Cup", `${C(mine).name} have been knocked out of the FA Cup in the ${FAC_NAMES[r].toLowerCase()}.`, "cup");
    if (myTie && myTie.w === mine) {
      const t = F.ties.find(x => x.includes(mine));
      if (t) msg(`FA Cup ${FAC_NAMES[nr].toLowerCase()} draw`, `${C(t[0]).name} v ${C(t[1]).name}${nr === "SF" || nr === "F" ? " at Wembley" : ""}.`, "cup");
    }
  }
}
const EU_PRIZE = { ucl: { win: 2.1, draw: .7, PO: 0, R16: 11, QF: 12.5, SF: 15, F: 18, W: 25, join: 18 }, uel: { win: .45, draw: .15, PO: 0, R16: 1.8, QF: 2.5, SF: 4, F: 7, W: 8, join: 4 } };
function playEU(r, um) {
  const res = [];
  for (const ck of ["ucl", "uel"]) {
    const E = S.eu && S.eu[ck]; if (!E) continue;
    const pz = EU_PRIZE[ck];
    if (r.startsWith("LP")) {
      if (E.stage !== "LP") continue;
      const n = +r.slice(2) - 1;
      if (n === 0) E.teams.forEach(k => prize(k, pz.join));
      for (const [h, a] of E.fix[n]) {
        const m = matchFromUser(um, h, a); let hg, ag;
        if (m) { hg = m.sides[0].goals; ag = m.sides[1].goals; applyCupMatch(m, EU_NAME[ck]); }
        else[hg, ag] = qsim(h, a, false);
        for (const [k, gf, ga] of [[h, hg, ag], [a, ag, hg]]) {
          const t = E.table[k]; t.p++; t.gf += gf; t.ga += ga;
          if (gf > ga) { t.w++; t.pts += 3; prize(k, pz.win); } else if (gf === ga) { t.d++; t.pts++; prize(k, pz.draw); } else t.l++;
        }
        res.push({ comp: EU_NAME[ck], h, a, hg, ag });
      }
      if (n === 7) {
        const ranked = euSorted(E).map(x => x[0]); ranked.forEach((k, i) => E.rank[k] = i + 1);
        E.seeds = ranked.slice(0, 8); const po = ranked.slice(8, 24);
        E.ties = []; for (let i = 0; i < 8; i++) E.ties.push({ a: po[i], b: po[15 - i], l1: null, w: null });
        E.stage = "PO";
        const mine = S.mgr.club;
        if (E.rank[mine]) {
          const rk = E.rank[mine];
          msg(`${EU_NAME[ck]}: league phase over`, `${C(mine).name} finished ${rk}${ordinal(rk)} of 36. ${rk <= 8 ? "Straight into the round of 16!" : rk <= 24 ? "Into the knockout play-off." : "That's the end of the European campaign."}`, "cup");
        }
      }
      continue;
    }
    const st = r.replace(/[ab]$/, ""); if (E.stage !== st) continue;
    if (st === "F") {
      const t = E.ties[0]; const m = matchFromUser(um, t.a, t.b); let out;
      if (m) { out = { hg: m.sides[0].goals, ag: m.sides[1].goals, et: !!m.et, pens: m.pens || null, w: cupWinner(m) }; applyCupMatch(m, EU_NAME[ck]); }
      else { const [hg, ag] = qsim(t.a, t.b, true); out = resolveTie(t.a, t.b, hg, ag, [0, 0]); }
      t.w = out.w; E.winner = out.w; E.stage = "done"; prize(out.w, pz.W);
      res.push(Object.assign({ comp: EU_NAME[ck], h: t.a, a: t.b }, out));
      E.hist.push({ st, ties: [JSON.parse(JSON.stringify(t))] });
      const c = C(out.w); news(`${c.name} win the ${EU_NAME[ck]}!`);
      if (isReal(out.w)) { (c.cups = c.cups || []).push(`${EU_NAME[ck]} ${seasonLabel(S.year)}`); c.rep = clamp(c.rep + (ck === "ucl" ? 3 : 2), 40, 99); }
      if (out.w === S.mgr.club) { S.mgr.trophies.push(`${EU_NAME[ck]} ${seasonLabel(S.year)} (${c.name})`); S.mgr.rep = clamp(S.mgr.rep + (ck === "ucl" ? 12 : 6), 1, 99); S.mgr.conf = clamp(S.mgr.conf + 12, 0, 100); msg(`${EU_NAME[ck]} winners!`, `${c.name} are the champions of Europe${ck === "uel" ? " (Europa League)" : ""}!`, "cup"); }
      continue;
    }
    const first = r.endsWith("a");
    for (const t of E.ties) {
      if (first) {
        const m = matchFromUser(um, t.b, t.a); let hg, ag;
        if (m) { hg = m.sides[0].goals; ag = m.sides[1].goals; applyCupMatch(m, EU_NAME[ck]); }
        else[hg, ag] = qsim(t.b, t.a, false);
        t.l1 = [hg, ag]; res.push({ comp: EU_NAME[ck], h: t.b, a: t.a, hg, ag });
      } else {
        const m = matchFromUser(um, t.a, t.b); let out;
        const prev = [t.l1[1], t.l1[0]];
        if (m) { out = { hg: m.sides[0].goals, ag: m.sides[1].goals, et: !!m.et, pens: m.pens || null, w: cupWinner(m) }; applyCupMatch(m, EU_NAME[ck]); }
        else { const [hg, ag] = qsim(t.a, t.b, false); out = resolveTie(t.a, t.b, hg, ag, prev); }
        t.l2 = [out.hg, out.ag]; t.et = out.et; t.pens = out.pens; t.w = out.w;
        res.push(Object.assign({ comp: EU_NAME[ck], h: t.a, a: t.b, agg: [out.hg + prev[0], out.ag + prev[1]] }, out));
      }
    }
    if (!first) {
      E.hist.push({ st, ties: JSON.parse(JSON.stringify(E.ties)) });
      const winners = E.ties.map(t => t.w);
      const mine = S.mgr.club; const myT = E.ties.find(t => t.a === mine || t.b === mine);
      const next = { PO: "R16", R16: "QF", QF: "SF", SF: "F" }[st];
      winners.forEach(k => prize(k, pz[next]));
      let ties = [];
      if (st === "PO") {
        const seeds = shuffle(E.seeds.slice()), ws = shuffle(winners.slice());
        for (let i = 0; i < 8; i++) ties.push({ a: seeds[i], b: ws[i], l1: null, w: null });
      } else {
        const ws = shuffle(winners.slice());
        for (let i = 0; i + 1 < ws.length; i += 2) {
          const [x, y] = (E.rank[ws[i]] || 99) <= (E.rank[ws[i + 1]] || 99) ? [ws[i], ws[i + 1]] : [ws[i + 1], ws[i]];
          ties.push({ a: x, b: y, l1: null, w: null });
        }
      }
      E.ties = ties; E.stage = next;
      if (myT) {
        if (myT.w === mine) { const nt = ties.find(t => t.a === mine || t.b === mine); msg(`${EU_NAME[ck]}: through!`, `${C(mine).name} are into the ${EU_STAGE[next].toLowerCase()}. ${nt ? `Next: ${C(nt.a === mine ? nt.b : nt.a).name}.` : ""}`, "cup"); }
        else msg(`${EU_NAME[ck]}: knocked out`, `${C(mine).name} are out of the ${EU_NAME[ck]} at the ${EU_STAGE[st].toLowerCase()} stage.`, "cup");
      }
    }
  }
  S.lastSlot.res = res;
}
function afterCupSlot(um) {
  const involved = new Set();
  (S.lastSlot.res || []).forEach(r => { involved.add(r.h); involved.add(r.a); });
  const played = new Set();
  if (um) um.sides.forEach(s => Object.keys(s.played).forEach(id => played.add(+id)));
  for (const k of involved) {
    if (!isReal(k)) continue;
    for (const id of C(k).players) {
      const p = P(id);
      p.fitness = clamp(p.fitness + (k === S.mgr.club ? 8 + (staffR("First-Team Coach") - 10) * .3 : 10), 0, 100);
      if (p.susp > 0 && !played.has(id)) p.susp--;
    }
  }
  S.offers = S.offers.filter(o => o.exp > S.md);
}

// ---------------------------------------------------------------- qualification for next season
function computeQualifiers(table) {
  const pl = table.map(r => r[0]);
  const ucl = pl.slice(0, 4), uel = [pl[4]];
  const fw = S.fac && S.fac.winner;
  if (fw && isReal(fw) && C(fw).div === "PL" && !ucl.includes(fw) && !uel.includes(fw)) uel.push(fw); else uel.push(pl[5]);
  S.foreign = {};
  for (const lg of ["ESP", "ITA", "GER", "FRA"]) {
    const ks = Object.keys(S.clubs).filter(k => C(k).div === lg)
      .map(k => [k, strength(k) + C(k).rep * .05 + ru(0, 5)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    S.foreign[lg] = ks;
    const n = lg === "FRA" ? 3 : 4;
    ucl.push(...ks.slice(0, n)); uel.push(...ks.slice(n, n + 3));
  }
  const pool = Object.keys(LITE).filter(k => !k.startsWith("E_")).map(k => [k, LITE[k].str + ru(0, 6)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const nU = 36 - ucl.length; ucl.push(...pool.slice(0, nU));
  uel.push(...pool.slice(nU, nU + 36 - uel.length));
  return { ucl, uel };
}
function foreignNews() {
  if (!S.foreign) return;
  for (const lg of ["ESP", "ITA", "GER", "FRA"]) if (S.foreign[lg]) news(`${LEAGUE_NAMES[lg]}: ${C(S.foreign[lg][0]).name} are champions.`);
}

// ---------------------------------------------------------------- loans
function loanedOut(k) { return Object.values(S.players).filter(p => p.loan && p.loan.from === k && !p.retired); }
function doLoan(p, to, pct, fee) {
  const from = p.club, fc = C(from), tc = C(to);
  fc.players = fc.players.filter(x => x !== p.id); fc.balance += fee;
  if (fc.lineup && fc.lineup.includes(p.id)) fc.lineup = null;
  tc.players.push(p.id); tc.balance -= fee;
  p.club = to; p.loan = { from, pct, until: S.year }; p.listed = false; p.u21 = false; p.promise = null;
  S.shortlist = S.shortlist.filter(x => x !== p.id);
  news(`LOAN: ${p.name} joins ${tc.name} on loan from ${fc.name}.`);
}
function loanInRequest(p, pct, fee) {
  const mc = S.mgr.club, c = C(p.club);
  if (!windowOpen()) return [false, "The transfer window is closed."];
  if (p.loan) return [false, `${p.name} is already out on loan.`];
  if (isKey(p)) return [false, `${c.name} see him as a key player and won't loan him out.`];
  if (c.players.length <= 18) return [false, `${c.name} don't have enough players to let anyone go.`];
  if (p.age <= 23 && expectedRole(p, mc) === "Squad Player") return [false, `${c.name} want him playing regularly and don't think he'd get minutes with you.`];
  if (interest(p, mc)[0] < -15) return [false, `${p.name} isn't interested in a move to ${C(mc).name}.`];
  if (fee > C(mc).balance) return [false, "You can't afford that loan fee."];
  if (wageBill(mc) + p.wage * pct > C(mc).wb) return [false, "Covering that share of his wages would break your wage budget."];
  const ch = .5 + (pct - .5) * .6 + fee * .06 - (p.ovr >= 82 ? .25 : 0) + (p.age <= 23 ? .1 : 0);
  if (rnd() < clamp(ch, .1, .95)) { doLoan(p, mc, pct, fee); addXp("Negotiation", 2); return [true, `${p.name} joins on loan until the end of the season. You pay ${Math.round(pct * 100)}% of his £${p.wage}k/wk wages.`]; }
  return [false, `${c.name} turned the loan down. More wage cover or a loan fee might change their mind.`];
}
function loanOutOffers(p) {
  const mc = S.mgr.club, myRep = C(mc).rep, out = [];
  const ks = shuffle(Object.keys(S.clubs).filter(k => k !== mc && C(k).rep <= myRep + 3 && C(k).rep >= myRep - 30 && C(k).players.length < 30));
  for (const k of ks) {
    if (out.length >= 3) break;
    const role = expectedRole(p, k);
    if (!["Star Player", "Regular Starter", "Rotation"].includes(role)) continue;
    out.push({ club: k, pct: rc([.5, .75, 1, 1]), role });
  }
  return out;
}
function returnLoans() {
  const back = [];
  for (const p of Object.values(S.players)) {
    if (!p.loan || p.loan.until > S.year || p.retired) continue;
    const from = p.loan.from, cur = C(p.club);
    if (cur) cur.players = cur.players.filter(x => x !== p.id);
    if (S.clubs[from]) { S.clubs[from].players.push(p.id); p.club = from; } else { p.club = null; S.fa.push(p.id); }
    if (from === S.mgr.club) back.push(p.name);
    if (p.club === S.mgr.club || cur && cur.key === S.mgr.club) p.promise = null;
    p.loan = null;
  }
  if (back.length) msg("Loans finished", "These players are back from their loans:\n" + back.join("\n"), "squad");
}

// ---------------------------------------------------------------- U21 squad & development focus
const FOCUS = { Balanced: "Steady all-round development.", "Fast-track": "Extra training load: faster growth, a small morale cost." };
function setU21(p, on) {
  p.u21 = !!on && p.age <= 21;
  const c = myClub(); if (c && c.lineup && c.lineup.includes(p.id)) c.lineup = null;
}
function u21Tick() {
  const k = S.mgr.club; if (!k) return;
  const gch = { ST: .35, LW: .22, RW: .22, AM: .2, CM: .08, DM: .04, LB: .03, RB: .03, CB: .03, GK: 0 };
  for (const p of squad(k)) {
    if (p.retrain) {
      p.retrain.prog += (p.u21 ? 9 : 6) * (1 + (staffR("First-Team Coach") - 10) * .04);
      if (p.retrain.prog >= 100) {
        if (!p.positions.includes(p.retrain.pos)) p.positions.push(p.retrain.pos);
        msg("Retraining complete", `${p.name} can now play ${p.retrain.pos}.`, "squad"); p.retrain = null;
      }
    }
    if (!p.u21 || !avail(p)) continue;
    p.u21s = p.u21s || { apps: 0, goals: 0 };
    p.u21s.apps++; if (rnd() < (gch[pos0(p)] || 0)) p.u21s.goals++;
    p.fitness = 100;
    if (p.focus === "Fast-track") p.morale = clamp(p.morale - .5, 0, 100);
  }
  if (S.md % 8 === 4) {
    const list = squad(k).filter(p => p.u21);
    if (list.length) msg("U21 progress report", list.sort((a, b) => (b.ovr - b.ovrStart) - (a.ovr - a.ovrStart)).map(p => `${p.name} (${pos0(p)}, ${p.age}): OVR ${p.ovr} (${p.ovr - (p.ovrStart || p.ovr) >= 0 ? "+" : ""}${p.ovr - (p.ovrStart || p.ovr)} this season), POT ${p.pot}, ${p.u21s.apps} U21 apps`).join("\n"), "squad");
  }
}
function promoteAgedU21() {
  const k = S.mgr.club; if (!k) return;
  const up = squad(k).filter(p => p.u21 && p.age > 21);
  up.forEach(p => p.u21 = false);
  if (up.length) msg("U21 graduates", "These players are now too old for the U21s and have joined the first-team squad:\n" + up.map(p => p.name).join("\n"), "squad");
}

// ---------------------------------------------------------------- save migration
function playerDefaults(p) {
  if (!p.cup) p.cup = { apps: 0, goals: 0 };
  if (p.u21 == null) p.u21 = false;
  if (p.loan === undefined) p.loan = null;
  if (!p.focus) p.focus = "Balanced";
  if (p.retrain === undefined) p.retrain = null;
  if (p.ovrStart == null) p.ovrStart = p.ovr;
  if (!p.u21s) p.u21s = { apps: 0, goals: 0 };
  if (p.retired && p.retiredYear == null) p.retiredYear = S.year;
}
function migrate(st) {
  S = st;
  if (S.v >= 2) return S;
  loadEuropeClubs();
  Object.values(S.players).forEach(playerDefaults);
  Object.values(S.clubs).forEach(c => { if (!c.cups) c.cups = []; });
  const early = S.phase === "preseason" || (S.phase === "season" && S.md <= 4);
  const q = S.year === START ? { ucl: UCL_2026, uel: UEL_2026 } : null;
  const full = buildCalendar();
  S.cal = full.filter(s => s.t === "PL" ? (S.phase === "ended" ? false : s.r >= S.md) : s.t === "FAC" ? (S.phase !== "ended" && S.md <= 19) : (early && q));
  S.slot = 0;
  setupFAC();
  if (!S.cal.some(s => s.t === "FAC")) S.fac.round = 6;
  S.eu = { ucl: early && q ? setupEuro(q.ucl) : null, uel: early && q ? setupEuro(q.uel) : null };
  if (S.phase === "ended") S.cal = [];
  S.v = 2;
  msg("Game updated", "New in this version: La Liga, Serie A, Bundesliga and Ligue 1 clubs and players to buy or loan; loans in and out; a U21 squad with development focus and position retraining; the FA Cup; the Champions League and Europa League" + (S.eu.ucl ? "" : " (they start next season for this career)") + "; pausing live matches at any time with position swaps and formation changes; and fewer red cards.", "info");
  return S;
}
