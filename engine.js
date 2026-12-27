/* Premier Manager 26/27 - game engine (no DOM). State lives in S and is plain JSON. */
"use strict";
const START = 2026;
let S = null;

const POS = ["GK", "CB", "LB", "RB", "DM", "CM", "AM", "LW", "RW", "ST"];
const GROUP = { GK: "GK", CB: "DEF", LB: "DEF", RB: "DEF", DM: "MID", CM: "MID", AM: "MID", LW: "ATT", RW: "ATT", ST: "ATT" };
const FIT = {
  CB: { DM: .85, RB: .82, LB: .82 },
  RB: { LB: .85, CB: .82, RW: .82, DM: .75, CM: .72 },
  LB: { RB: .85, CB: .82, LW: .82, DM: .75, CM: .72 },
  DM: { CM: .93, CB: .85, AM: .78 },
  CM: { DM: .92, AM: .90, RW: .75, LW: .75 },
  AM: { CM: .90, LW: .88, RW: .88, ST: .85, DM: .75 },
  LW: { RW: .90, AM: .88, ST: .83, LB: .72, CM: .72 },
  RW: { LW: .90, AM: .88, ST: .83, RB: .72, CM: .72 },
  ST: { AM: .85, LW: .83, RW: .83 },
};
const FORMS = {
  "4-3-3": [["LW", "ST", "RW"], ["CM", "CM"], ["DM"], ["LB", "CB", "CB", "RB"], ["GK"]],
  "4-2-3-1": [["ST"], ["LW", "AM", "RW"], ["DM", "DM"], ["LB", "CB", "CB", "RB"], ["GK"]],
  "4-4-2": [["ST", "ST"], ["LW", "CM", "CM", "RW"], ["LB", "CB", "CB", "RB"], ["GK"]],
  "4-1-4-1": [["ST"], ["LW", "CM", "CM", "RW"], ["DM"], ["LB", "CB", "CB", "RB"], ["GK"]],
  "3-5-2": [["ST", "ST"], ["CM", "CM"], ["LB", "DM", "RB"], ["CB", "CB", "CB"], ["GK"]],
  "3-4-3": [["LW", "ST", "RW"], ["LB", "CM", "CM", "RB"], ["CB", "CB", "CB"], ["GK"]],
  "5-3-2": [["ST", "ST"], ["CM", "DM", "CM"], ["LB", "CB", "CB", "CB", "RB"], ["GK"]],
};
const slotsOf = f => FORMS[f].slice().reverse().flat();
const MENT = { "-2": "Very defensive", "-1": "Defensive", "0": "Balanced", "1": "Attacking", "2": "Very attacking" };
const PRESS = { "-1": "Low block", "0": "Mid block", "1": "High press" };
const TEMPO = { "-1": "Patient", "0": "Normal", "1": "Direct" };
const WIDTH = { "-1": "Narrow", "0": "Normal", "1": "Wide" };
const TRAINING = {
  Balanced: "Small all-round gains.", Attacking: "+3% chance creation next match.",
  Defending: "-3% chances conceded next match.", Fitness: "Faster recovery between matches.",
  Tactical: "Faster familiarity with your formation.", Youth: "Boosts development of U21 players.",
};
const ROLES = ["Star Player", "Regular Starter", "Rotation", "Squad Player", "Youth Prospect"];
const ROLE_SHARE = { "Star Player": .7, "Regular Starter": .5, "Rotation": .25, "Squad Player": 0, "Youth Prospect": 0 };
const PERS = ["Professional", "Ambitious", "Loyal", "Temperamental", "Balanced", "Determined"];
const W_ATT = { ST: 1, LW: .9, RW: .9, AM: .9, CM: .45, DM: .15, LB: .25, RB: .25, CB: .05, GK: 0 };
const W_MID = { CM: 1, DM: .9, AM: .8, LW: .4, RW: .4, ST: .2, LB: .3, RB: .3, CB: .15, GK: 0 };
const W_DEF = { GK: 1.6, CB: 1, LB: .7, RB: .7, DM: .7, CM: .3, AM: .1, LW: .08, RW: .08, ST: .05 };
const MID_REF = 4.6;
const STYLES = ["Gegenpress", "Tiki-Taka Possession", "Counter-Attack", "Park the Bus", "Wing Play", "All-Out Attack", "Balanced"];
const PRESETS = {
  "Gegenpress": [1, 1, 1, 0], "Tiki-Taka Possession": [0, 0, -1, -1], "Counter-Attack": [-1, 0, 1, 0],
  "Park the Bus": [-2, -1, 0, -1], "Wing Play": [0, 0, 0, 1], "All-Out Attack": [2, 1, 1, 1], "Balanced": [0, 0, 0, 0],
};
const SKILLS = ["Tactical", "Motivation", "Man-Management", "Negotiation", "Youth Development"];
const STAFF_ROLES = ["Assistant Manager", "First-Team Coach", "Chief Scout", "Youth Coach"];

// ---------------------------------------------------------------- utils
const rnd = Math.random;
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const ru = (a, b) => a + rnd() * (b - a);
const rc = a => a[Math.floor(rnd() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r1 = x => Math.round(x * 10) / 10;
function gauss(m, s) { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
const money = m => m >= 1 ? `£${m.toFixed(1)}m` : `£${Math.round(m * 1000)}k`;
const seasonLabel = y => `${y}/${String(y + 1).slice(-2)}`;
const ordinal = n => (n % 100 >= 10 && n % 100 <= 20) ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
const baseWage = o => Math.max(2, Math.round(120 * Math.exp(0.12 * (o - 85))));
const sum = a => a.reduce((x, y) => x + y, 0);

function styleOf(t) {
  const m = t.m, p = t.p, tp = t.t, w = t.w;
  if (m >= 2) return "All-Out Attack";
  if (p === 1 && tp === 1) return "Gegenpress";
  if (m <= -1 && p === -1) return "Park the Bus";
  if (m <= 0 && tp === 1) return "Counter-Attack";
  if (tp === -1 && m >= 0) return "Tiki-Taka Possession";
  if (w === 1 && m >= 0) return "Wing Play";
  return "Balanced";
}
function posFit(positions, slot) {
  let best = 0;
  positions.forEach((p, i) => {
    let f;
    if (p === slot) f = i === 0 ? 1 : .96;
    else if (p === "GK" || slot === "GK") f = .3;
    else f = FIT[p][slot] || .6;
    best = Math.max(best, f);
  });
  return best;
}
function poisson(lh, la) {
  const pmf = (l, k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return Math.exp(-l) * l ** k / f; };
  let w = 0, d = 0, l = 0;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
    const pr = pmf(lh, i) * pmf(la, j);
    if (i > j) w += pr; else if (i === j) d += pr; else l += pr;
  }
  const s = w + d + l; return [w / s, d / s, l / s];
}
const newStats = () => ({ apps: 0, starts: 0, goals: 0, assists: 0, rsum: 0, motm: 0, yel: 0, red: 0, cs: 0 });

// ---------------------------------------------------------------- entities
const P = id => S.players[id] || TEMPP[id];
const C = k => S.clubs[k] || TEMPC[k] || (LITE[k] ? liteClub(k) : undefined);
const avail = p => p.injury === 0 && p.susp === 0 && !p.retired;
const avgR = (p, s) => { s = s || p.season; return s.apps ? s.rsum / s.apps : 0; };
const pos0 = p => p.positions[0];
const posStr = p => p.positions.join("/");

function value(p) {
  const base = 40 * Math.exp(0.132 * (p.ovr - 80));
  const a = p.age, gap = Math.max(0, p.pot - p.ovr);
  const am = a <= 21 ? 1.25 + gap * .035 : a <= 24 ? 1.15 + gap * .02 : a <= 27 ? 1 : a <= 29 ? .8 : a <= 31 ? .55 : a <= 33 ? .33 : .18;
  const yl = p.ce - (S.year + 1);
  const cm = yl <= 0 ? .45 : yl === 1 ? .7 : yl === 2 ? .88 : 1;
  return r1(Math.max(.1, base * am * cm));
}

function mkPlayer(name, positions, age, ovr, pot, club) {
  const id = ++S.nextId;
  const p = {
    id, name, positions, age, ovr, pot: Math.max(pot, ovr), peak: ovr, club, wage: 0, ce: START + 3,
    morale: ri(62, 78), fitness: 100, injury: 0, injName: "", susp: 0, yc: 0, season: newStats(), career: newStats(),
    log: [], form: [], pers: rc(PERS), promise: null, listed: false, retired: false, scouted: null, joined: S.year, academy: false,
    cup: { apps: 0, goals: 0 }, u21: false, loan: null, focus: "Balanced", retrain: null, ovrStart: ovr, u21s: { apps: 0, goals: 0 },
  };
  S.players[id] = p;
  return p;
}
function mkClub(key, info, div) {
  const [f, m, p, t, w] = info.tactic;
  const fam = {}; Object.keys(FORMS).forEach(n => fam[n] = .4); fam[f] = 1;
  return {
    key, name: info.name, rep: info.rep, balance: info.budget, wb: 0, baseWb: 0, stadium: info.stadium, cap: info.cap,
    mgr: info.manager, tactic: { f, m, p, t, w, tr: "Balanced" }, div, players: [], fam, conf: 60, target: 10, expRank: 10,
    lineup: null, titles: [], cups: [], vac: null,
  };
}
function short(c) {
  if (c.lite) return LITE[c.key].sn;
  if (EUMETA[c.key]) return EUMETA[c.key].sn;
  return c.name.replace(" & Hove Albion", "").replace(" United", " Utd").replace("Wolverhampton Wanderers", "Wolves")
    .replace("Tottenham Hotspur", "Tottenham").replace("Manchester", "Man").replace("Nottingham", "Nott'm");
}
function mkStaff(name, role, rating, former) {
  return { name, role, rating, wage: Math.max(2, Math.round(2 * Math.exp(.12 * rating))), former: !!former };
}
function mkManager(name, age, bg) {
  const base = { "Sunday League": [25, 6], "Former Pro": [45, 9], "International Legend": [60, 11] }[bg];
  const skills = {}; SKILLS.forEach(s => skills[s] = base[1] + ri(0, 2));
  if (bg === "Former Pro") skills["Man-Management"] += 2;
  if (bg === "International Legend") skills.Motivation += 3;
  if (bg === "Sunday League") { skills.Tactical += 2; skills["Youth Development"] += 2; }
  const xp = {}; SKILLS.forEach(s => xp[s] = 0);
  const sp = {}; STYLES.forEach(s => sp[s] = 0);
  return {
    name, age, bg, rep: base[0], skills, xp, stylePts: sp, points: 0, club: null, ce: null, wage: 0, earnings: 0,
    career: [], trophies: [], former: [], pstats: {}, conf: 60, swdl: [0, 0, 0], twdl: [0, 0, 0], managed: [], awards: [],
  };
}
function repLabel(r) {
  for (const [lim, lab] of [[20, "Unknown"], [40, "Local"], [55, "National"], [70, "Respected"], [85, "World-class"], [101, "Legendary"]])
    if (r <= lim) return lab;
  return "Legendary";
}
const styleLevel = s => Math.min(10, Math.floor(Math.sqrt(S.mgr.stylePts[s] / 3)));
function signature() {
  const s = STYLES.reduce((a, b) => S.mgr.stylePts[b] > S.mgr.stylePts[a] ? b : a);
  return S.mgr.stylePts[s] > 0 ? s : null;
}
const isFormer = id => S.mgr.former.includes(id);
function addFormer(id) { if (!isFormer(id)) S.mgr.former.push(id); }
function addXp(skill, amt) {
  const m = S.mgr;
  if (m.skills[skill] >= 20) return false;
  m.xp[skill] += amt;
  const need = 20 + m.skills[skill] * 6;
  if (m.xp[skill] >= need) {
    m.xp[skill] -= need; m.skills[skill]++;
    msg("Skill improved", `Your ${skill} attribute has risen to ${m.skills[skill]}.`, "manager");
    return true;
  }
  return false;
}

// ---------------------------------------------------------------- new game
function newGame(name, age, bg, sandbox) {
  S = {
    v: 2, year: START, md: 1, phase: "preseason", players: {}, clubs: {}, nextId: 1, sandbox, mgr: mkManager(name, age, bg),
    inbox: [], news: [], offers: [], jobOffers: [], history: [], retiredPool: [], fa: [], staff: {}, staffC: [], shortlist: [],
    scout: 2, settings: { speed: "normal", autoSubs: false }, results: {}, fixtures: [], table: {}, unemployedMds: 0, warned: false,
  };
  for (const [k, info] of Object.entries(CLUBS)) S.clubs[k] = mkClub(k, info, "PL");
  for (const [k, info] of Object.entries(CHAMP)) S.clubs[k] = mkClub(k, info, "CH");
  for (const [k, txt] of Object.entries(SQUADS)) loadSquad(k, txt);
  for (const c of Object.values(S.clubs)) {
    topUp(c);
    const bill = sum(c.players.map(id => P(id).wage));
    c.wb = Math.floor(bill * 1.08); c.baseWb = c.wb;
  }
  loadEuropeClubs();
  for (let i = 0; i < 30; i++) {
    const age = ri(23, 33), ovr = ri(62, 74);
    const p = mkPlayer(randName(), [rc(POS)], age, ovr, ovr + (age < 26 ? 2 : 0), null);
    p.wage = baseWage(ovr); p.ce = S.year; S.fa.push(p.id);
  }
  newSeasonSetup(true);
}
function autoPot(age, ovr) {
  if (age <= 19) return Math.min(94, ovr + ri(8, 16));
  if (age <= 21) return Math.min(92, ovr + ri(5, 11));
  if (age <= 23) return ovr + ri(2, 7);
  if (age <= 25) return ovr + ri(0, 4);
  return ovr;
}
function setContract(p, c, years) {
  const repf = .7 + .4 * c.rep / 100;
  p.wage = Math.max(1, Math.round(baseWage(p.ovr) * ru(.8, 1.15) * repf));
  if (years == null) years = p.age < 31 ? rc([1, 2, 2, 3, 3, 4, 4, 5]) : rc([1, 1, 2, 2, 3]);
  p.ce = S.year + years;
}
function loadSquad(k, txt) {
  const c = C(k);
  for (const line of txt.trim().split("\n")) {
    const pr = line.split("|");
    const age = +pr[2], ovr = +pr[3];
    const pot = pr.length > 4 ? +pr[4] : autoPot(age, ovr);
    const p = mkPlayer(pr[0], pr[1].split("/"), age, ovr, pot, k);
    setContract(p, c);
    c.players.push(p.id);
  }
}
const randName = () => `${rc(FIRST)} ${rc(LAST)}`;
function genYouth(c, pos, q) {
  q = q || 0;
  pos = pos || rc(["GK", "CB", "CB", "LB", "RB", "DM", "CM", "CM", "AM", "LW", "RW", "ST", "ST"]);
  const ovr = ri(48, 60) + Math.floor(q / 3);
  const pot = clamp(Math.round(gauss(66 + q + c.rep * .08, 7)), ovr + 4, 94);
  const p = mkPlayer(randName(), [pos], ri(16, 18), ovr, pot, c.key);
  p.wage = ri(1, 4); p.ce = S.year + 3; p.academy = true;
  c.players.push(p.id);
  return p;
}
function topUp(c) {
  const need = { GK: 3, DEF: 7, MID: 6, ATT: 4 };
  for (; ;) {
    const g = { GK: 0, DEF: 0, MID: 0, ATT: 0 };
    c.players.forEach(id => g[GROUP[pos0(P(id))]]++);
    const sh = Object.keys(need).filter(x => g[x] < need[x]);
    if (!sh.length && c.players.length >= 22) break;
    const grp = sh.length ? sh[0] : rc(Object.keys(need));
    const pos = { GK: "GK", DEF: rc(["CB", "LB", "RB"]), MID: rc(["DM", "CM", "AM"]), ATT: rc(["ST", "LW", "RW"]) }[grp];
    const p = genYouth(c, pos, 4); p.ovr = Math.max(p.ovr, 56); p.pot = Math.max(p.pot, p.ovr);
  }
}

// ---------------------------------------------------------------- queries
const plClubs = () => Object.keys(S.clubs).filter(k => C(k).div === "PL");
const myClub = () => S.mgr.club ? C(S.mgr.club) : null;
const squad = k => C(k).players.map(P);
function strength(k) {
  if (!S.clubs[k] && LITE[k]) return LITE[k].str;
  const top = squad(k).filter(avail).map(p => p.ovr).sort((a, b) => b - a).slice(0, 16);
  return top.length ? sum(top) / top.length : 0;
}
function windowOpen() { return S.phase === "preseason" || (S.phase === "season" && (S.md <= 3 || (S.md >= 20 && S.md <= 22))); }
function windowName() {
  if (S.phase === "preseason" || S.md <= 3) return "Summer window open until Matchday 3";
  if (S.md >= 20 && S.md <= 22) return "January window open until Matchday 22";
  return S.md < 20 ? "Window closed - January opens on Matchday 20" : "Window closed - reopens in pre-season";
}
function wageBill(k) {
  let b = sum(C(k).players.map(id => { const p = P(id); return p.loan ? p.wage * p.loan.pct : p.wage; }));
  if (k === S.mgr.club) {
    b += sum(Object.values(S.staff).map(s => s.wage));
    b += sum(loanedOut(k).map(p => p.wage * (1 - p.loan.pct)));
  }
  return Math.round(b);
}
const staffR = role => S.staff[role] ? S.staff[role].rating : 8;
const aiSkill = c => clamp(8 + c.rep / 12, 8, 17);
function targetText(pos) {
  if (pos <= 1) return "Win the Premier League";
  if (pos <= 4) return "Finish in the top 4";
  if (pos <= 7) return "Qualify for Europe (top 7)";
  if (pos <= 10) return "Finish in the top half";
  if (pos <= 14) return "Comfortable mid-table finish";
  return "Avoid relegation";
}
function sortedTable() {
  return Object.entries(S.table).sort((a, b) => b[1].pts - a[1].pts || (b[1].gf - b[1].ga) - (a[1].gf - a[1].ga) || b[1].gf - a[1].gf || C(a[0]).name.localeCompare(C(b[0]).name));
}
function positionOf(k) { const t = sortedTable(); const i = t.findIndex(r => r[0] === k); return i < 0 ? null : i + 1; }
function fixtureFor(k, md) {
  md = md || S.md;
  if (md > 38 || !S.fixtures[md - 1]) return null;
  return S.fixtures[md - 1].find(f => f[0] === k || f[1] === k) || null;
}
function when() { return S.phase === "preseason" ? `Pre-season ${seasonLabel(S.year)}` : `MD${Math.min(S.md, 38)} ${seasonLabel(S.year)}`; }
function msg(title, body, kind) { S.inbox.unshift({ title, body, kind: kind || "info", read: false, when: when() }); S.inbox = S.inbox.slice(0, 80); }
function news(t) { S.news.unshift(`[${when()}] ${t}`); S.news = S.news.slice(0, 100); }
const unread = () => S.inbox.filter(m => !m.read).length;

// ---------------------------------------------------------------- fixtures & season setup
function makeFixtures(teams) {
  teams = shuffle(teams.slice());
  const n = teams.length; let arr = teams.slice(); const pr = [];
  for (let r = 0; r < n - 1; r++) {
    const ps = []; for (let i = 0; i < n / 2; i++) ps.push([arr[i], arr[n - 1 - i]]);
    pr.push(ps); arr = [arr[0], arr[n - 1], ...arr.slice(1, n - 1)];
  }
  const homes = {}, last = {}, streak = {};
  teams.forEach(t => { homes[t] = 0; last[t] = null; streak[t] = 0; });
  const want = t => { let s = -homes[t] * 2; if (last[t] === "A") s += 3 + streak[t]; else if (last[t] === "H") s -= 3 + streak[t]; return s + rnd() * .1; };
  const rounds = pr.map(ps => ps.map(([a, b]) => {
    const [h, aw] = want(a) >= want(b) ? [a, b] : [b, a];
    for (const [t, v] of [[h, "H"], [aw, "A"]]) { streak[t] = last[t] === v ? streak[t] + 1 : 1; last[t] = v; }
    homes[h]++; return [h, aw];
  }));
  return rounds.concat(rounds.map(r => r.map(([a, b]) => [b, a])));
}
function newSeasonSetup(first) {
  S.fixtures = makeFixtures(plClubs());
  S.table = {}; plClubs().forEach(k => S.table[k] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, form: [] });
  S.results = {};
  const ranks = plClubs().sort((a, b) => (strength(b) + C(b).rep * .05) - (strength(a) + C(a).rep * .05));
  ranks.forEach((k, i) => { const c = C(k); c.target = Math.min(17, i + 1 + (i < 6 ? 1 : 2)); c.expRank = i + 1; });
  Object.values(S.clubs).forEach(c => c.conf = first ? 60 : clamp(c.conf, 50, 80));
  S.mgr.swdl = [0, 0, 0];
  if (S.mgr.club) S.mgr.conf = clamp(S.mgr.conf + 10, 45, 80);
  refreshStaffC();
  seasonComps(S.year === START ? { ucl: UCL_2026, uel: UEL_2026 } : (S.nextEuro || null));
}

// ---------------------------------------------------------------- jobs
function boardOffer(k) {
  const c = C(k);
  return [Math.round(25 * Math.exp(.05 * (c.rep - 60)) * (.8 + S.mgr.rep / 150)), S.mgr.rep < c.rep - 15 ? 2 : 3];
}
function takeJob(k, wage, years) {
  const m = S.mgr;
  if (m.club) { C(m.club).mgr = null; C(m.club).vac = S.md; }
  const c = C(k);
  c.mgr = null; c.vac = null; c.lineup = null;
  m.club = k; m.wage = wage; m.ce = S.year + years; m.conf = 60;
  if (!m.managed.includes(k)) m.managed.push(k);
  S.staff = {};
  const base = clamp(Math.floor(5 + c.rep / 12), 6, 14);
  STAFF_ROLES.forEach(r => S.staff[r] = mkStaff(randName(), r, clamp(base + ri(-2, 2), 4, 18)));
  S.jobOffers = []; S.offers = []; S.shortlist = [];
  c.players.forEach(id => P(id).promise = null);
  msg(`Welcome to ${c.name}`, `The board welcomes you as manager of ${c.name}.\nObjective: ${targetText(c.target)} (${c.target}${ordinal(c.target)} or better).\nTransfer budget ${money(c.balance)}, wage budget £${c.wb}k/wk.\nContract: ${years} years at £${wage}k per week.`, "board");
  news(`${m.name} appointed manager of ${c.name}.`);
}
function leaveClub(sacked) {
  const m = S.mgr, c = myClub();
  if (!c) return 0;
  let comp = 0;
  if (sacked) {
    comp = r1(m.wage * 52 * Math.max(.5, m.ce - S.year) / 1000);
    m.earnings += comp; m.rep = clamp(m.rep - 4, 1, 99);
    news(`${c.name} have sacked ${m.name}.`);
  } else news(`${m.name} has left ${c.name}.`);
  c.mgr = null; c.vac = S.md; m.club = null; S.staff = {}; S.offers = [];
  return comp;
}
const vacancies = () => plClubs().filter(k => C(k).mgr === null && k !== S.mgr.club);
function interviewChance(k) { return S.sandbox ? 1 : clamp((S.mgr.rep - C(k).rep + 22) / 30, .03, .97); }
function declineOffer(k) {
  S.jobOffers = S.jobOffers.filter(o => o !== k);
  (S.declined = S.declined || []).push(k);
  const c = C(k); if (S.phase !== "season") c.vac = -99; else c.vac = Math.min(c.vac != null ? c.vac : S.md, S.md - 2);
  news(`${S.mgr.name} turns down ${c.name}.`);
  fillVacancies(false);
}
function fillVacancies(force) {
  for (const k of vacancies()) {
    const c = C(k);
    let waited;
    if (S.phase === "season") waited = S.md - (c.vac != null ? c.vac : S.md);
    else waited = S.jobOffers.includes(k) && !(S.declined || []).includes(k) ? 0 : 99;
    if (force || waited >= 3) {
      c.mgr = rc(MGRPOOL); c.conf = 60; c.vac = null;
      news(`${c.name} appoint ${c.mgr} as their new manager.`);
      S.jobOffers = S.jobOffers.filter(o => o !== k);
      S.declined = (S.declined || []).filter(o => o !== k);
    }
  }
}
function offerJob(k) {
  if (S.jobOffers.includes(k) || k === S.mgr.club || (S.declined || []).includes(k)) return;
  S.jobOffers.push(k);
  msg("Job offer!", `${C(k).name} have approached you about their vacant manager's job. Open the Job centre to respond.`, "job");
}

// ---------------------------------------------------------------- lineups & tactics
const SLOT_ORDER = ["GK", "CB", "LB", "RB", "DM", "ST", "LW", "RW", "AM", "CM"];
function benchFrom(rest) {
  rest.sort((a, b) => b.ovr * (.6 + .4 * b.fitness / 100) - a.ovr * (.6 + .4 * a.fitness / 100));
  const bench = [];
  const gk = rest.find(p => pos0(p) === "GK"); if (gk) bench.push(gk.id);
  for (const p of rest) { if (bench.length >= 9) break; if (!bench.includes(p.id) && pos0(p) !== "GK") bench.push(p.id); }
  return bench;
}
function autoLineup(k, f) {
  const c = C(k); f = f || c.tactic.f;
  const slots = slotsOf(f);
  const av = squad(k).filter(p => avail(p) && !(p.u21 && k === S.mgr.club));
  const order = slots.map((s, i) => i).sort((a, b) => SLOT_ORDER.indexOf(slots[a]) - SLOT_ORDER.indexOf(slots[b]));
  const chosen = slots.map(() => null), used = new Set();
  for (const i of order) {
    let best = null, bv = -1;
    for (const p of av) {
      if (used.has(p.id)) continue;
      const v = p.ovr * posFit(p.positions, slots[i]) * (.65 + .35 * p.fitness / 100);
      if (v > bv) { best = p; bv = v; }
    }
    if (best) { chosen[i] = best.id; used.add(best.id); }
  }
  return [chosen, benchFrom(av.filter(p => !used.has(p.id)))];
}
function userLineup() {
  const c = myClub();
  const [auto] = autoLineup(c.key);
  if (!c.lineup || c.lineup.length !== auto.length) return autoLineup(c.key);
  const slots = slotsOf(c.tactic.f);
  const chosen = c.lineup.map((id, i, a) => (id && c.players.includes(id) && avail(P(id)) && !P(id).u21 && a.indexOf(id) === i) ? id : null);
  const used = new Set(chosen.filter(Boolean));
  chosen.forEach((id, i) => {
    if (id) return;
    let best = null, bv = -1;
    for (const p of squad(c.key)) {
      if (!avail(p) || p.u21 || used.has(p.id)) continue;
      const v = p.ovr * posFit(p.positions, slots[i]);
      if (v > bv) { best = p; bv = v; }
    }
    if (best) { chosen[i] = best.id; used.add(best.id); }
  });
  return [chosen, benchFrom(squad(c.key).filter(p => avail(p) && !p.u21 && !used.has(p.id)))];
}
function aiTactic(k, opp) {
  const t = Object.assign({}, C(k).tactic);
  const d = strength(k) - strength(opp);
  if (d < -5) t.m = Math.max(-2, t.m - 1);
  else if (d > 5 && t.m < 1) t.m = t.m + 1;
  return t;
}

// ---------------------------------------------------------------- match engine
const GOAL_HOW = ["low into the bottom corner", "with a thunderous strike", "with a cool side-foot finish", "with a towering header",
  "from close range", "with a curling effort into the top corner", "on the rebound", "with a delicate chip", "after a mazy run"];
const MISS = ["{p} fires just wide.", "{p} blazes over the bar.", "{p} sees the effort blocked.", "{p} drags a shot across goal."];
const SAVES = ["Big save! {gk} denies {p}.", "{gk} tips {p}'s strike around the post.", "{p} forces a sharp stop from {gk}.", "{gk} smothers at the feet of {p}."];
const POSTS = ["{p} hits the post!", "{p} rattles the crossbar!"];
const INJ = [["knock", 1], ["tight hamstring", 2], ["ankle sprain", 3], ["calf strain", 3], ["groin strain", 4], ["hamstring tear", 6], ["knee ligament damage", 10], ["broken foot", 8]];
const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);

function makeSide(k, opp) {
  const c = C(k); const mods = { att: 1, opp: 1 };
  let lineup, bench, tactic, skill, asst;
  if (k === S.mgr.club) {
    [lineup, bench] = userLineup(); tactic = Object.assign({}, c.tactic);
    skill = S.mgr.skills.Tactical; asst = staffR("Assistant Manager");
    const lvl = styleLevel(styleOf(tactic));
    mods.att = 1 + .005 * lvl; mods.opp = 1 - .003 * lvl;
    if (tactic.tr === "Attacking") mods.att *= 1.03;
    else if (tactic.tr === "Defending") mods.opp *= .97;
    else if (tactic.tr === "Balanced") { mods.att *= 1.01; mods.opp *= .99; }
  } else { [lineup, bench] = autoLineup(k); tactic = aiTactic(k, opp); skill = aiSkill(c); asst = 10; }
  const slots = slotsOf(tactic.f);
  const played = {}; lineup.forEach(id => { if (id) played[id] = 0; });
  const ratings = {}; Object.keys(played).forEach(id => ratings[id] = 6.5);
  return {
    key: k, slots, on: slots.map((s, i) => [s, lineup[i] || null]), bench: bench.slice(), tactic, skill, asst,
    fam: c.fam[tactic.f] != null ? c.fam[tactic.f] : .5, mods, goals: 0, shots: 0, onT: 0, subs: 0, reds: 0,
    played, starters: Object.keys(played).map(Number), exit: {}, ratings, yel: [], scorers: [], talk: 1,
  };
}
function curFit(side, id, minute) {
  const st = side.played[id] != null ? side.played[id] : minute;
  return P(id).fitness - Math.max(0, minute - st) * (.15 + .05 * side.tactic.p);
}
function sideStrength(side, minute) {
  let att = 0, mid = 0, dfn = 0, wa = 0, wd = 0;
  side.slots.forEach(s => { wa += W_ATT[s]; wd += W_DEF[s]; });
  for (const [slot, id] of side.on) {
    if (!id) continue;
    const p = P(id);
    const cond = (.72 + .28 * clamp(curFit(side, id, minute), 0, 100) / 100) * (.93 + .14 * p.morale / 100);
    const e = p.ovr * posFit(p.positions, slot) * cond;
    att += W_ATT[slot] * e; mid += W_MID[slot] * e; dfn += W_DEF[slot] * e;
  }
  return [att / wa, mid / MID_REF, dfn / wd];
}
function newMatch(h, a) {
  return { minute: 0, sides: [makeSide(h, a), makeSide(a, h)], events: [], dirty: true, lam: [1.4, 1.1], poss: .5, pacc: [0, 0], done: false };
}
function compute(m) {
  const [h, a] = m.sides;
  const [ah, mh, dh] = sideStrength(h, m.minute), [aa, ma, da] = sideStrength(a, m.minute);
  let lh = (m.neutral ? 1.04 : 1.16) * Math.exp(.054 * (ah - da)), la = (m.neutral ? 1.04 : .92) * Math.exp(.054 * (aa - dh));
  const poss = clamp(.5 + (mh - ma) * .012 - .03 * h.tactic.t + .03 * a.tactic.t, .28, .72);
  lh *= .85 + .3 * poss; la *= .85 + .3 * (1 - poss);
  const lams = [lh, la];
  [[h, a], [a, h]].forEach(([s, o], i) => {
    const t = s.tactic, ot = o.tactic;
    let own = 1 + .09 * t.m + .05 * t.p + .04 * t.t, opp = 1 + .07 * t.m - .03 * t.p + .03 * t.t;
    const nAtt = s.slots.filter(x => ["ST", "LW", "RW", "AM"].includes(x)).length;
    const nDef = s.slots.filter(x => ["CB", "LB", "RB"].includes(x)).length;
    own *= 1 + .03 * (nAtt - 3); opp *= 1 - .03 * (nDef - 4);
    if (t.m <= -1 && t.t === 1 && ot.m >= 1) own *= 1.12;
    if (t.p === 1 && ot.t === -1) own *= 1.06;
    if (t.p === 1 && ot.t === 1) opp *= 1.06;
    if (t.w === 1 && ot.w === -1) own *= 1.04;
    if (t.w === -1 && ot.w === 1) opp *= .97;
    own *= 1 + (s.skill - 10) * .006 + (s.asst - 10) * .003;
    opp *= 1 - (s.skill - 10) * .004;
    own *= .92 + .08 * s.fam; opp *= 1.06 - .06 * s.fam;
    own *= s.mods.att * s.talk; opp *= s.mods.opp;
    const missing = s.on.filter(x => !x[1]).length;
    own *= .82 ** missing; opp *= 1.18 ** missing;
    lams[i] *= own; lams[1 - i] *= opp;
  });
  m.lam = [clamp(lams[0], .12, 5.5), clamp(lams[1], .12, 5.5)];
  m.poss = poss; m.dirty = false;
}
function winProbs(m) { compute(m); return poisson(m.lam[0], m.lam[1]); }
function pick(side, weights, exclude) {
  const c = side.on.filter(x => x[1] && x[1] !== exclude).map(([s, id]) => [id, (weights[s] != null ? weights[s] : .5) * (P(id).ovr / 80) ** 3]);
  if (!c.length) return null;
  let r = rnd() * sum(c.map(x => x[1]));
  for (const [id, w] of c) { r -= w; if (r <= 0) return id; }
  return c[c.length - 1][0];
}
function gkOf(side) { const g = side.on.find(x => x[0] === "GK" && x[1]); if (g) return g[1]; const a = side.on.find(x => x[1]); return a ? a[1] : null; }
function ev(m, kind, si, text) { m.events.push([m.minute, kind, si, text, [m.sides[0].goals, m.sides[1].goals]]); }
function removeP(m, side, id) { side.on.forEach((x, i) => { if (x[1] === id) { side.on[i] = [x[0], null]; side.exit[id] = m.minute; } }); m.dirty = true; }
function substitute(m, si, outId, inId, quiet) {
  const side = m.sides[si];
  if (side.subs >= 5 || !side.bench.includes(inId)) return false;
  const idx = side.on.findIndex(x => outId ? x[1] === outId : x[1] === null);
  if (idx < 0) return false;
  if (outId) side.exit[outId] = m.minute;
  side.on[idx] = [side.on[idx][0], inId];
  side.bench = side.bench.filter(b => b !== inId);
  side.played[inId] = m.minute; if (side.ratings[inId] == null) side.ratings[inId] = 6.4;
  side.subs++; m.dirty = true;
  if (!quiet) {
    const cn = short(C(side.key));
    ev(m, "sub", si, outId ? `Substitution for ${cn}: ${P(inId).name} on, ${P(outId).name} off.` : `${P(inId).name} comes on for ${cn} to replace the injured man.`);
  }
  return true;
}
function swapPositions(m, si, i, j) {
  const side = m.sides[si]; const a = side.on[i], b = side.on[j];
  side.on[i] = [a[0], b[1]]; side.on[j] = [b[0], a[1]]; m.dirty = true;
  const t = [b[1] ? `${P(b[1]).name} moves to ${a[0]}` : "", a[1] ? `${P(a[1]).name} moves to ${b[0]}` : ""].filter(Boolean).join(", ");
  ev(m, "sub", si, `Positional change for ${short(C(side.key))}: ${t}.`);
}
function changeFormation(m, si, f) {
  const side = m.sides[si]; const slots = slotsOf(f);
  const players = side.on.map(x => x[1]).filter(Boolean).map(P);
  const order = slots.map((s, i) => i).sort((a, b) => SLOT_ORDER.indexOf(slots[a]) - SLOT_ORDER.indexOf(slots[b]));
  const chosen = slots.map(() => null), used = new Set();
  for (const i of order) {
    let best = null, bv = -1;
    for (const p of players) { if (used.has(p.id)) continue; const v = p.ovr * posFit(p.positions, slots[i]); if (v > bv) { best = p; bv = v; } }
    if (best) { chosen[i] = best.id; used.add(best.id); }
  }
  side.slots = slots; side.on = slots.map((s, i) => [s, chosen[i]]); side.tactic.f = f; m.dirty = true;
  ev(m, "sub", si, `${short(C(side.key))} switch to a ${f}.`);
}
function bestBench(side, slot) {
  let best = null, bv = -1;
  for (const id of side.bench) { const p = P(id); if (!avail(p)) continue; const v = p.ovr * posFit(p.positions, slot) * (.7 + .3 * p.fitness / 100); if (v > bv) { best = id; bv = v; } }
  return best;
}
function aiSubs(m, si) {
  const side = m.sides[si];
  if (side.subs >= 5) return;
  const diff = side.goals - m.sides[1 - si].goals;
  if (m.minute >= 70 && diff < 0 && side.tactic.m < 2) { side.tactic.m++; m.dirty = true; }
  else if (m.minute >= 80 && diff > 0 && side.tactic.m > -1) { side.tactic.m--; m.dirty = true; }
  const n = m.minute < 75 ? 2 : 1;
  const c = side.on.filter(x => x[1] && x[0] !== "GK").sort((x, y) => (curFit(side, x[1], m.minute) + (side.ratings[x[1]] || 6.5) * 4) - (curFit(side, y[1], m.minute) + (side.ratings[y[1]] || 6.5) * 4));
  let done = 0;
  for (const [slot, id] of c) {
    if (done >= n || side.subs >= 5) break;
    const sb = bestBench(side, slot);
    if (sb && P(sb).ovr >= P(id).ovr - 8) { substitute(m, si, id, sb); done++; }
  }
}
function injury(m, si, autoReplace) {
  const side = m.sides[si];
  const on = side.on.filter(x => x[1]); if (!on.length) return;
  const [slot, id] = rc(on); const p = P(id);
  const [nm, w] = rc(INJ);
  p.injury = Math.max(1, w + ri(-1, 2)); p.injName = nm;
  ev(m, "injury", si, `${p.name} (${short(C(side.key))}) is injured (${nm}) and can't continue.`);
  removeP(m, side, id);
  if (autoReplace && side.subs < 5) { const sb = bestBench(side, slot); if (sb) substitute(m, si, null, sb); }
}
const SHOOT_W = { ST: 5, LW: 3, RW: 3, AM: 3, CM: 1.3, DM: .5, LB: .4, RB: .4, CB: .5, GK: 0 };
const AST_W = { AM: 4, LW: 3.5, RW: 3.5, CM: 2.5, ST: 2, LB: 1.5, RB: 1.5, DM: 1, CB: .5, GK: .1 };
const CARD_W = { CB: 2, DM: 2.5, CM: 1.5, LB: 1.5, RB: 1.5, ST: 1, LW: .8, RW: .8, AM: 1, GK: .2 };
function playUntil(m, end, userSide, autoSubs) {
  if (userSide == null) userSide = -1;
  if (autoSubs == null) autoSubs = true;
  const start = m.events.length;
  while (m.minute < end) {
    m.minute++;
    if (m.dirty || m.minute % 10 === 0) compute(m);
    m.pacc[0] += m.poss; m.pacc[1] += 1 - m.poss;
    for (let i = 0; i < 2; i++) {
      const side = m.sides[i], opp = m.sides[1 - i];
      const R = id => side.ratings[id] != null ? side.ratings[id] : 6.5;
      if (rnd() < m.lam[i] * 8.5 / 92) {
        side.shots++;
        const sh = pick(side, SHOOT_W);
        if (sh) {
          const sp = P(sh), roll = rnd();
          if (roll < 1 / 8.5) {
            side.goals++; side.onT++;
            const as = rnd() < .75 ? pick(side, AST_W, sh) : null;
            side.ratings[sh] = R(sh) + 1;
            if (as) side.ratings[as] = R(as) + .6;
            side.scorers.push([m.minute, sh, as]);
            const how = rnd() < .09 ? "from the penalty spot" : rc(GOAL_HOW);
            const at = as && !how.includes("penalty") ? ` Assist: ${P(as).name}.` : "";
            ev(m, "goal", i, `GOAL! ${sp.name} scores ${how} for ${short(C(side.key))}!${at}`);
            const gk = gkOf(opp); if (gk) opp.ratings[gk] = (opp.ratings[gk] != null ? opp.ratings[gk] : 6.5) - .25;
            m.dirty = true;
          } else if (roll < .42) {
            side.onT++; side.ratings[sh] = R(sh) + .08;
            const gk = gkOf(opp); if (gk) opp.ratings[gk] = (opp.ratings[gk] != null ? opp.ratings[gk] : 6.5) + .15;
            if (rnd() < .35) ev(m, "chance", i, fmt(rc(SAVES), { gk: gk ? P(gk).name : "the defence", p: sp.name }));
          } else {
            const r2 = rnd();
            if (r2 < .04) ev(m, "chance", i, fmt(rc(POSTS), { p: sp.name }));
            else if (r2 < .15) ev(m, "chance", i, fmt(rc(MISS), { p: sp.name }));
          }
        }
      }
      if (rnd() < .019 + .004 * side.tactic.p) {
        const id = pick(side, CARD_W);
        if (id) {
          const p = P(id);
          if (side.yel.includes(id)) {
            if (rnd() < .3) {
              side.ratings[id] = R(id) - 1.5; p.season.red++; p.susp = Math.max(p.susp, 1); side.reds++;
              ev(m, "red", i, `RED CARD! Second yellow for ${p.name} (${short(C(side.key))}).`); removeP(m, side, id);
            }
          } else { side.yel.push(id); side.ratings[id] = R(id) - .3; ev(m, "yellow", i, `Yellow card: ${p.name} (${short(C(side.key))}).`); }
        }
      }
      if (rnd() < .00012) {
        const id = pick(side, { CB: 2, DM: 2, CM: 1, LB: 1, RB: 1, ST: 1, GK: .3 });
        if (id) {
          const p = P(id); side.ratings[id] = R(id) - 2; p.season.red++; p.susp = Math.max(p.susp, 3); side.reds++;
          ev(m, "red", i, `STRAIGHT RED! ${p.name} (${short(C(side.key))}) is sent off!`); removeP(m, side, id);
        }
      }
      if (rnd() < .0016) injury(m, i, i !== userSide || autoSubs);
    }
    for (let i = 0; i < 2; i++) {
      if (i === userSide && !autoSubs) continue;
      if ([60, 70, 80].includes(m.minute)) aiSubs(m, i);
    }
  }
  return m.events.slice(start);
}
function finishMatch(m) {
  m.done = true;
  m.sides.forEach((side, i) => {
    const opp = m.sides[1 - i];
    const res = side.goals > opp.goals ? .4 : side.goals < opp.goals ? -.3 : .05;
    for (const k of Object.keys(side.played)) {
      const id = +k, p = P(id);
      const on = side.on.find(x => x[1] === id); const slot = on ? on[0] : pos0(p);
      let r = (side.ratings[id] != null ? side.ratings[id] : 6.5) + res + (p.ovr - 76) * .02 + gauss(0, .35);
      if (GROUP[slot] === "DEF" || GROUP[slot] === "GK" || slot === "DM") { if (opp.goals === 0) r += .5; r -= .15 * opp.goals; }
      side.ratings[id] = r1(clamp(r, 3.5, 10));
    }
  });
  m.possFinal = Math.round(100 * m.pacc[0] / Math.max(1, m.pacc[0] + m.pacc[1]));
  return m;
}
function expPts(m, i) { const [w, d, l] = winProbs(m); return i === 0 ? 3 * w + d : 3 * l + d; }

// ---------------------------------------------------------------- team talks
const TALK_TABLE = { underdog: [2, 1, -1, 1], even: [0, 2, 1, 1], favourite: [-1, 1, 2, 0], losing: [-1, 1, 1, 2], drawing: [0, 2, 1, 1], winning: [2, 1, 0, -1] };
function talkEffect(choice, ctx) {
  let s = TALK_TABLE[ctx][choice];
  if (rnd() > .45 + S.mgr.skills.Motivation * .025) s -= 1;
  const react = { 2: "The players look fired up and focused.", 1: "The players respond well.", 0: "The message gets a muted response.", "-1": "The players look unconvinced.", "-2": "That talk went down badly in the dressing room." }[clamp(s, -2, 2)];
  if (s > 0) addXp("Motivation", 2 * s);
  return [s, react];
}
const talkMult = (s, skill) => 1 + .015 * s * (.6 + skill / 25);
function talkContext(m, si) {
  const [w, , l] = winProbs(m);
  const mine = si === 0 ? w : l, theirs = si === 0 ? l : w;
  return mine - theirs > .2 ? "favourite" : theirs - mine > .15 ? "underdog" : "even";
}

// ---------------------------------------------------------------- applying results
function applyMatch(m) {
  const [h, a] = m.sides;
  (S.results[S.md] = S.results[S.md] || []).push({ h: h.key, a: a.key, hg: h.goals, ag: a.goals });
  for (const [k, gf, ga] of [[h.key, h.goals, a.goals], [a.key, a.goals, h.goals]]) {
    const r = S.table[k];
    r.p++; r.gf += gf; r.ga += ga;
    if (gf > ga) { r.w++; r.pts += 3; r.form.push("W"); } else if (gf === ga) { r.d++; r.pts++; r.form.push("D"); } else { r.l++; r.form.push("L"); }
    r.form = r.form.slice(-5);
  }
  let best = null;
  m.sides.forEach((side, i) => {
    const opp = m.sides[1 - i]; const won = side.goals > opp.goals, lost = side.goals < opp.goals;
    const mine = side.key === S.mgr.club;
    for (const k of Object.keys(side.played)) {
      const id = +k, p = P(id), st = p.season;
      const mins = Math.max(1, (side.exit[id] != null ? side.exit[id] : m.minute) - side.played[id]);
      st.apps++; if (side.starters.includes(id)) st.starts++;
      const rt = side.ratings[id] != null ? side.ratings[id] : 6.5;
      st.rsum += rt; p.form = p.form.concat([rt]).slice(-5);
      if (side.yel.includes(id)) { st.yel++; p.yc++; if (p.yc >= 5) { p.yc = 0; p.susp = Math.max(p.susp, 1); } }
      if (opp.goals === 0 && (GROUP[pos0(p)] === "GK" || GROUP[pos0(p)] === "DEF") && mins >= 60) st.cs++;
      p.fitness = clamp(p.fitness - mins * (.15 + .05 * side.tactic.p) - 3, 30, 100);
      p.morale = clamp(p.morale + (won ? 3 : lost ? -3 : 0) + (rt - 6.6) * 2, 5, 100);
      if (!best || rt > best[1]) best = [id, rt];
      if (mine) { const ps = S.mgr.pstats[id] = S.mgr.pstats[id] || [0, 0, 0, C(side.key).name]; ps[0]++; ps[3] = C(side.key).name; addFormer(id); }
    }
    for (const [, sc, as] of side.scorers) {
      P(sc).season.goals++; if (as) P(as).season.assists++;
      if (mine) {
        (S.mgr.pstats[sc] = S.mgr.pstats[sc] || [0, 0, 0, C(side.key).name])[1]++;
        if (as) (S.mgr.pstats[as] = S.mgr.pstats[as] || [0, 0, 0, C(side.key).name])[2]++;
      }
    }
    const c = C(side.key); const f = side.tactic.f;
    c.fam[f] = Math.min(1, c.fam[f] + (mine && c.tactic.tr === "Tactical" ? .15 : .08));
  });
  if (best) P(best[0]).season.motm++;
  m.motm = best;
}
function boardUpdate(m) {
  m.sides.forEach((side, i) => {
    const opp = m.sides[1 - i];
    const pts = side.goals > opp.goals ? 3 : side.goals === opp.goals ? 1 : 0;
    const d = (pts - (m.exp ? m.exp[i] : 1.3)) * 2.5;
    if (side.key === S.mgr.club) S.mgr.conf = clamp(S.mgr.conf + d, 0, 100);
    else C(side.key).conf = clamp(C(side.key).conf + d, 0, 100);
  });
}
function mgrAfterMatch(m, si) {
  const g = S.mgr, side = m.sides[si], opp = m.sides[1 - si];
  const res = side.goals > opp.goals ? 0 : side.goals === opp.goals ? 1 : 2;
  g.swdl[res]++; g.twdl[res]++;
  g.stylePts[styleOf(C(side.key).tactic)] += 1 + (res === 0 ? 2 : 0);
  const stronger = strength(opp.key) > strength(side.key) + 1.5;
  addXp("Tactical", [2 + (stronger ? 3 : 0), 1, 0][res]);
  const u21 = Object.keys(side.played).filter(id => P(+id).age <= 21).length;
  if (u21) addXp("Youth Development", u21 * .7);
  const sq = C(side.key).players;
  if (sum(sq.map(id => P(id).morale)) / Math.max(1, sq.length) > 70) addXp("Man-Management", 1.5);
  if (res === 0 && stronger) g.rep = clamp(g.rep + .15, 1, 99);
}
function playMatchday(userMatch) {
  if (S.phase === "preseason") S.phase = "season";
  const played = [];
  for (const [h, a] of S.fixtures[S.md - 1]) {
    let m;
    if (userMatch && userMatch.sides[0].key === h && userMatch.sides[1].key === a) {
      m = userMatch;
      if (!m.exp) { const m0 = newMatch(h, a); m.exp = [expPts(m0, 0), expPts(m0, 1)]; }
    } else {
      m = newMatch(h, a);
      m.exp = [expPts(m, 0), expPts(m, 1)];
      playUntil(m, 90); playUntil(m, 90 + ri(1, 5)); finishMatch(m);
    }
    applyMatch(m); boardUpdate(m);
    if (S.mgr.club === h || S.mgr.club === a) mgrAfterMatch(m, S.mgr.club === h ? 0 : 1);
    played.push(m);
  }
  afterMatchday(played);
  return played;
}
function afterMatchday(played) {
  const md = S.md, mc = S.mgr.club;
  const coach = staffR("First-Team Coach");
  for (const c of Object.values(S.clubs)) {
    if (c.div !== "PL") continue;
    const playing = new Set();
    played.forEach(m => m.sides.forEach(s => { if (s.key === c.key) Object.keys(s.played).forEach(id => playing.add(+id)); }));
    for (const id of c.players) {
      const p = P(id);
      let rec = 14;
      if (c.key === mc) { rec += (coach - 10) * .4; if (c.tactic.tr === "Fitness") rec += 5; }
      p.fitness = clamp(p.fitness + rec, 0, 100);
      if (p.injury > 0 && !playing.has(id)) { p.injury--; if (!p.injury && c.key === mc) msg("Back from injury", `${p.name} has recovered and is available.`, "medical"); }
      if (p.susp > 0 && !playing.has(id)) p.susp--;
      p.morale += (65 - p.morale) * .04;
    }
  }
  if (mc) {
    played.forEach(m => { if (m.sides.some(s => s.key === mc)) m.events.forEach(e => { if ((e[1] === "injury" || e[1] === "red") && m.sides[e[2]].key === mc) msg("Medical & discipline", e[3], "medical"); }); });
    checkPromises(); checkBoard();
  }
  if (md % 4 === 0) develop(false);
  if (windowOpen() && md < 38) { aiTransfers(.12); if (S.mgr.club) aiBids(); }
  S.offers = S.offers.filter(o => o.exp > md);
  aiSackings(); safetyNet(); fillVacancies(false); unsolicited();
  if (md === 3) msg("Deadline day", "The summer transfer window has closed. Free agents can still be signed.", "transfer");
  if (md === 19) msg("January window", "The January transfer window opens on Matchday 20.", "transfer");
  if (md === 22) msg("Window closed", "The January transfer window has closed.", "transfer");
  if (md === 30 && S.mgr.club) {
    const ex = squad(S.mgr.club).filter(p => p.ce <= S.year + 1);
    if (ex.length) msg("Expiring contracts", "These contracts expire this summer:\n" + ex.map(p => `${p.name} (${pos0(p)}, ${p.age})`).join("\n") + "\nRenew them in Contracts or they leave for free.", "contract");
  }
  S.scout = 1 + Math.floor(staffR("Chief Scout") / 5);
  if (mc) u21Tick();
  S.md++;
}

// ---------------------------------------------------------------- board & promises
function checkBoard() {
  const m = S.mgr;
  if (!m.club || S.phase !== "season") return;
  if (m.conf < 30 && !S.warned) { S.warned = true; msg("Board concern", "The board is unhappy with recent results. Improve quickly or your job is under threat.", "board"); }
  if (m.conf >= 40) S.warned = false;
  if (S.md >= 10 && m.conf <= 8 && !S.sandbox) {
    const nm = myClub().name; const comp = leaveClub(true);
    msg("Sacked", `The ${nm} board has terminated your contract after poor results.\nCompensation paid: ${money(comp)}.\nUse the Job centre to find your next challenge.`, "board");
    S.sackedFlag = true;
  }
}
function checkPromises() {
  if (S.md % 8 !== 0) return;
  for (const p of squad(S.mgr.club)) {
    if (!p.promise || p.injury) continue;
    const need = ROLE_SHARE[p.promise]; if (need <= 0) continue;
    const share = p.season.starts / Math.max(1, S.md);
    if (share + .1 < need) {
      p.morale = clamp(p.morale - 15, 0, 100);
      msg(`${p.name} is unhappy`, `${p.name} was promised the role of ${p.promise} but has started only ${p.season.starts} of ${S.md} matches. His morale has dropped.`, "squad");
      if (p.morale < 25 && !p.listed) { p.listed = true; msg("Transfer request", `${p.name} has handed in a transfer request.`, "squad"); }
    } else { p.morale = clamp(p.morale + 4, 0, 100); addXp("Man-Management", 2); }
  }
}
function develop(seasonEnd) {
  const mc = S.mgr.club;
  for (const p of Object.values(S.players)) {
    if (p.retired || !p.club) continue;
    const c = C(p.club); let gap = p.pot - p.ovr; const age = p.age;
    const af = age <= 20 ? 1.3 : age <= 23 ? 1 : age <= 26 ? .6 : .25;
    const share = S.phase === "season" ? p.season.apps / Math.max(1, S.md - 1) : .5;
    let pf = share > .5 ? 1.2 : share > .2 ? 1 : (age <= 21 ? .85 : .7);
    if (p.u21 && p.club === mc) pf = 1.15;
    let cf;
    if (p.club === mc) {
      cf = .85 + staffR("First-Team Coach") * .015;
      if (age <= 21) { cf += S.mgr.skills["Youth Development"] * .015; if (c.tactic.tr === "Youth") cf += .2; }
      if (p.focus === "Fast-track") cf += .15;
    } else cf = .9 + c.rep * .002;
    for (let n = seasonEnd ? 3 : 1; n > 0; n--) {
      if (gap > 0 && rnd() < clamp(gap * .04 * af * pf * cf, 0, .9)) { p.ovr++; gap--; }
      if (age >= 30 && rnd() < .04 + (age - 30) * .03) p.ovr--;
    }
    p.ovr = clamp(p.ovr, 35, 95); p.peak = Math.max(p.peak, p.ovr); p.pot = Math.max(p.pot, p.ovr);
    if (age >= 28) p.pot = Math.max(p.ovr, Math.min(p.pot, p.ovr + 1));
  }
}

// ---------------------------------------------------------------- transfers
let KEYC = null;
function isKey(p) {
  if (!p.club) return false;
  if (KEYC && KEYC[p.club]) return KEYC[p.club].has(p.id);
  const top = new Set(squad(p.club).sort((a, b) => b.ovr - a.ovr).slice(0, 11).map(x => x.id));
  if (KEYC) KEYC[p.club] = top;
  return top.has(p.id);
}
function askingPrice(p, buyer) {
  if (!p.club) return 0;
  let mult = 1.25;
  if (isKey(p)) mult += .25;
  if (p.listed) mult -= .3;
  if (p.ce - (S.year + 1) <= 0) mult -= .25;
  if (C(p.club).rep > 85) mult += .1;
  if (p.age > 31) mult -= .1;
  if (buyer === S.mgr.club) mult *= 1 - (S.mgr.skills.Negotiation - 10) * .012;
  return r1(Math.max(.2, value(p) * mult));
}
function submitBid(id, fee) {
  const p = P(id), ask = askingPrice(p, S.mgr.club);
  if (p.loan) return ["reject", `${p.name} is on loan at ${C(p.club).name} from ${C(p.loan.from).name}. Try again when he returns.`];
  if (C(p.club).players.length <= 18) return ["reject", `${C(p.club).name} cannot afford to lose any more players.`];
  if (fee >= ask) return ["accept", fee];
  if (fee >= ask * .85) return ["counter", r1(ask)];
  return ["reject", `${C(p.club).name} rejected the bid. Word is they'd want around ${money(r1(ask * ru(.92, 1.12)))}.`];
}
function interest(p, k) {
  const c = C(k);
  let s = c.rep - (p.ovr + 3);
  if (p.pers === "Ambitious") s -= 5;
  if (p.club && C(p.club).rep > c.rep + 5) s -= 4;
  if (!p.club) s += 8;
  if (p.age >= 31) s += 6;
  if (k === S.mgr.club) { s += (S.mgr.rep - 50) * .2; if (isFormer(p.id)) s += 15; }
  if (p.listed || p.morale < 35) s += 6;
  const t = s >= 5 ? "Very keen on the move" : s >= -4 ? "Open to the move" : s >= -12 ? "Hesitant - will need convincing" : "Not interested in joining";
  return [s, t];
}
function expectedRole(p, k) {
  const sq = squad(k).filter(x => GROUP[pos0(x)] === GROUP[pos0(p)] && x.id !== p.id);
  const better = sq.filter(x => x.ovr > p.ovr).length;
  const need = { GK: 1, DEF: 4, MID: 3, ATT: 3 }[GROUP[pos0(p)]];
  if (p.age <= 19 && p.ovr < 72) return "Youth Prospect";
  if (better === 0 && p.ovr >= 80) return "Star Player";
  if (better < need) return "Regular Starter";
  if (better < need + 2) return "Rotation";
  return "Squad Player";
}
function wageDemand(p, k, role, years) {
  const [sc] = interest(p, k);
  let w = baseWage(p.ovr);
  if (p.age >= 29) w *= 1.1;
  w *= { "Star Player": 1.15, "Regular Starter": 1, "Rotation": .9, "Squad Player": .82, "Youth Prospect": .7 }[role];
  w *= 1 - clamp(sc, -20, 20) * .01;
  if (k === S.mgr.club) { if (isFormer(p.id)) w *= .85; w *= 1 - (S.mgr.skills.Negotiation - 10) * .01; }
  if (p.club && p.club !== k) w = Math.max(w, p.wage * 1.05);
  if (years >= 5 && p.age >= 30) w *= 1.1;
  return Math.max(1, Math.round(w));
}
function contractResponse(p, k, wage, years, role, renewal) {
  const exp = expectedRole(p, k);
  const ie = ROLES.indexOf(exp), io = ROLES.indexOf(role);
  let demand = wageDemand(p, k, role, years);
  if (!renewal && interest(p, k)[0] < -12) return ["reject", `${p.name} is not interested in joining ${C(k).name}.`];
  if (renewal && p.morale < 30) return ["reject", `${p.name} is unhappy and refuses to discuss a new deal.`];
  if (role === "Youth Prospect" && p.age > 21) return ["reject", "He is too old to accept a youth prospect role."];
  if (io > ie + 1) {
    demand = Math.round(demand * (1 + .2 * (io - ie - 1)));
    if (io > ie + 2) return ["reject", `${p.name} sees himself as a ${exp} and won't accept being a ${role}.`];
  }
  if (p.age >= 32 && years > 2) demand = Math.round(demand * 1.05);
  if (wage >= demand * .95) return ["accept", wage];
  if (wage >= demand * .8) return ["counter", demand];
  return ["low", demand];
}
function completeTransfer(p, buyer, fee, wage, years, role, quiet) {
  const seller = p.club;
  if (seller) {
    const sc = C(seller); sc.players = sc.players.filter(x => x !== p.id); sc.balance += fee;
    if (sc.lineup && sc.lineup.includes(p.id)) sc.lineup = null;
  } else S.fa = S.fa.filter(x => x !== p.id);
  const b = C(buyer); b.balance -= fee; b.players.push(p.id);
  if (KEYC) { delete KEYC[buyer]; if (seller) delete KEYC[seller]; }
  Object.assign(p, { club: buyer, wage, ce: S.year + years, listed: false, promise: buyer === S.mgr.club ? role : null, joined: S.year, yc: 0, u21: false, loan: null, retrain: null });
  p.morale = clamp(p.morale + 10, 0, 100);
  S.shortlist = S.shortlist.filter(x => x !== p.id);
  if (!quiet) news(`TRANSFER: ${p.name} joins ${b.name} from ${seller ? C(seller).name : "free agency"} for ${fee > 0 ? money(fee) : "a free transfer"}.`);
  if (buyer === S.mgr.club || seller === S.mgr.club) addXp("Negotiation", 4);
}
function releaseCost(p) { return r1(p.wage * 52 * Math.max(.5, p.ce - S.year - .5) * .5 / 1000); }
function releasePlayer(p) {
  const cost = releaseCost(p), c = C(p.club);
  c.players = c.players.filter(x => x !== p.id); c.balance -= cost;
  if (c.lineup && c.lineup.includes(p.id)) c.lineup = null;
  Object.assign(p, { club: null, listed: false, promise: null }); S.fa.push(p.id);
  news(`${p.name} has been released by ${c.name}.`);
  return cost;
}
function aiTransfers(chance) { KEYC = {}; for (const k of plClubs()) if (k !== S.mgr.club && rnd() < chance) aiBuy(k); KEYC = null; }
function aiBuy(k) {
  const mc = S.mgr.club, c = C(k);
  const [lineup] = autoLineup(k); const slots = slotsOf(c.tactic.f);
  let weak = null, wv = 999;
  slots.forEach((s, i) => { const id = lineup[i]; const v = id ? P(id).ovr * posFit(P(id).positions, s) : 0; if (v < wv) { weak = s; wv = v; } });
  if (!weak) return false;
  const cands = [];
  for (const p of Object.values(S.players)) {
    if (p.retired || p.loan || p.club === k || p.club === mc || p.age > 32) continue;
    if (!p.positions.includes(weak) || p.ovr < wv + 4 || c.rep < p.ovr - 8) continue;
    if (p.club && C(p.club).players.length <= 20) continue;
    if (p.club && C(p.club).rep > c.rep + 4 && isKey(p)) continue;
    const price = askingPrice(p); if (price > c.balance * .8) continue;
    cands.push([p, price]);
  }
  if (!cands.length) return false;
  cands.sort((a, b) => b[0].ovr - a[0].ovr);
  const [p, price] = rc(cands.slice(0, 5));
  completeTransfer(p, k, price, wageDemand(p, k, expectedRole(p, k), 4), p.age < 30 ? ri(2, 5) : 2);
  if (c.players.length > 28) {
    const worst = squad(k).reduce((a, b) => (b.ovr + (b.age < 21 ? 5 : 0)) < (a.ovr + (a.age < 21 ? 5 : 0)) ? b : a);
    const dest = rc(Object.keys(S.clubs).filter(x => C(x).div === "CH"));
    completeTransfer(worst, dest, r1(value(worst) * .6), worst.wage, 2, null, true);
  }
  return true;
}
function aiRebuild() {
  KEYC = {};
  for (const k of Object.keys(S.clubs)) { if (k === S.mgr.club) continue; const n = isForeign(C(k)) ? 2 : 5; for (let i = 0; i < n; i++) if (rnd() < .75) aiBuy(k); }
  KEYC = null;
}
function aiBids() {
  const mc = S.mgr.club, sq = squad(mc);
  if (sq.length <= 16) return;
  const own = sq.filter(p => !p.loan);
  const targets = own.filter(p => p.listed);
  if (rnd() < .25 && own.length) targets.push(rc(own.slice().sort((a, b) => value(b) - value(a)).slice(0, 10)));
  for (const p of targets) {
    if (S.offers.some(o => o.pid === p.id) || rnd() > (p.listed ? .55 : .5)) continue;
    const v = value(p);
    const buyers = Object.keys(S.clubs).filter(k => k !== mc && C(k).balance >= v * .8 && C(k).rep >= p.ovr - 10);
    if (!buyers.length) continue;
    const b = rc(buyers), fee = r1(v * ru(.75, 1.15));
    S.offers.push({ pid: p.id, club: b, fee, exp: S.md + 2 });
    msg("Transfer offer", `${C(b).name} have bid ${money(fee)} for ${p.name}. Respond in Transfers > Offers.`, "transfer");
  }
}
function offerToClubs(p) {
  const v = value(p); const bids = [];
  for (const [k, c] of Object.entries(S.clubs)) {
    if (k === p.club || c.balance < v * .6 || c.rep < p.ovr - 12) continue;
    if (rnd() < .45) bids.push({ pid: p.id, club: k, fee: r1(v * ru(.65, 1.05)), exp: S.md + 2 });
  }
  bids.sort((a, b) => b.fee - a.fee);
  const top = bids.slice(0, 3);
  top.forEach(b => { if (!S.offers.some(o => o.pid === p.id && o.club === b.club)) S.offers.push(b); });
  return top;
}
function respondCounter(o, ask) {
  const lim = Math.max(o.fee * 1.15, value(P(o.pid)) * ru(1, 1.3));
  if (ask <= lim && C(o.club).balance >= ask) { o.fee = r1(ask); return true; }
  return false;
}
function acceptOffer(o) {
  const p = P(o.pid);
  completeTransfer(p, o.club, o.fee, Math.max(p.wage, wageDemand(p, o.club, expectedRole(p, o.club), 4)), ri(3, 5));
  S.offers = S.offers.filter(x => x.pid !== p.id);
}
function scoutP(p) {
  const err = Math.max(0, Math.floor((20 - staffR("Chief Scout")) / 3));
  p.scouted = clamp(p.pot + ri(-err, err), p.ovr, 99); S.scout--; return p.scouted;
}
function knownPot(p) { return (S.mgr.club && p.club === S.mgr.club) ? String(p.pot) : p.scouted ? `~${p.scouted}` : "??"; }
function renew(p, wage, years, role) {
  p.wage = wage; p.ce = S.year + 1 + years - (S.phase === "preseason" ? 1 : 0); p.promise = role; p.listed = false;
  p.morale = clamp(p.morale + 8, 0, 100); addXp("Negotiation", 2); addXp("Man-Management", 2);
}

// ---------------------------------------------------------------- staff
function refreshStaffC() {
  const c = [];
  STAFF_ROLES.forEach(r => { for (let i = 0; i < 3; i++) c.push(mkStaff(randName(), r, ri(5, 16))); });
  const ret = S.retiredPool.map(P).filter(p => p && S.year - (p.retiredYear != null ? p.retiredYear : S.year) >= 2).sort((a, b) => (isFormer(b.id) - isFormer(a.id)) || b.peak - a.peak);
  ret.slice(0, 8).forEach(p => {
    const f = isFormer(p.id);
    c.push(mkStaff(p.name, rc(STAFF_ROLES), clamp(Math.floor((p.peak - 60) / 2.2) + ri(0, 3) + (f ? 2 : 0), 5, 19), f));
  });
  S.staffC = c;
}

// ---------------------------------------------------------------- AI managers & job offers
function aiSackings() {
  if (S.phase !== "season" || S.md < 8) return;
  for (const k of plClubs()) {
    const c = C(k);
    if (k === S.mgr.club || !c.mgr) continue;
    if (c.conf < 15 && rnd() < .5) {
      news(`${c.name} have sacked ${c.mgr}.`); c.mgr = null; c.vac = S.md;
      if ((!S.mgr.club || S.mgr.rep >= c.rep - 12) && rnd() < interviewChance(k) * .8) offerJob(k);
    }
  }
}
function safetyNet() {
  if (S.mgr.club) { S.unemployedMds = 0; return; }
  S.unemployedMds++;
  if (S.unemployedMds >= 8 && !S.jobOffers.length && S.phase === "season") {
    const vac = vacancies(); let k;
    if (vac.length) k = vac.reduce((a, b) => C(b).rep < C(a).rep ? b : a);
    else {
      const st = plClubs().filter(x => C(x).mgr).sort((a, b) => C(a).conf - C(b).conf).slice(0, 6);
      k = st.reduce((a, b) => C(b).rep < C(a).rep ? b : a);
      news(`${C(k).name} have sacked ${C(k).mgr}.`); C(k).mgr = null; C(k).vac = S.md;
    }
    offerJob(k); S.unemployedMds = 0;
  }
}
function unsolicited() {
  for (const k of vacancies()) {
    const c = C(k), mine = myClub();
    if (mine && c.rep <= mine.rep) continue;
    if (S.mgr.rep >= c.rep - 8 && rnd() < .15) offerJob(k);
  }
}

// ---------------------------------------------------------------- season end
function retire(p, quiet) {
  if (p.club) { const c = C(p.club); c.players = c.players.filter(x => x !== p.id); if (c.lineup && c.lineup.includes(p.id)) c.lineup = null; }
  S.fa = S.fa.filter(x => x !== p.id);
  p.club = null; p.retired = true; p.retiredYear = S.year;
  if (p.peak >= 74) S.retiredPool.push(p.id);
  if (!quiet && p.peak >= 80) news(`${p.name} announces retirement at ${p.age}.`);
}
function endSeason() {
  const sm = { year: S.year };
  if (S.year === START && S.table.MCI && !S.cityPunished) {
    S.cityPunished = true;
    S.table.MCI.pts -= 90; S.table.MCI.ded = 90;
    sm.deduction = { club: "MCI", pts: 90 };
    news("Manchester City are deducted 90 points after the sanctions hearing over the 115 charges.");
    msg("Manchester City deducted 90 points", "Following September's guilty verdict on 114 of the 115 charges of breaching the Premier League's financial rules, the independent commission's sanctions hearing has handed Manchester City a 90-point deduction for 2026/27. The deduction is applied to the final table, which sends City down to the Championship.\n\n(Game scenario: in real life the sanctions have not yet been decided and City are appealing.)", "board");
  }
  const table = sortedTable();
  const champ = table[0][0];
  sm.table = table.map(([k, v]) => [k, JSON.parse(JSON.stringify(v))]); sm.champion = champ;
  C(champ).titles.push(seasonLabel(S.year));
  const pl = Object.values(S.players).filter(p => S.table[p.club] && !p.retired);
  const by = (f) => pl.reduce((a, b) => f(b) > f(a) ? b : a);
  const ts = by(p => p.season.goals * 1000 - p.season.apps), ta = by(p => p.season.assists * 1000 - p.season.apps);
  const elig = pl.filter(p => p.season.apps >= 20);
  const poty = elig.length ? elig.reduce((a, b) => avgR(b) > avgR(a) ? b : a) : ts;
  const yg = elig.filter(p => p.age <= 21);
  const ypoty = yg.length ? yg.reduce((a, b) => avgR(b) > avgR(a) ? b : a) : null;
  sm.awards = {
    "Golden Boot": [ts.name, C(ts.club).name, `${ts.season.goals} goals`],
    "Playmaker": [ta.name, C(ta.club).name, `${ta.season.assists} assists`],
    "Player of the Season": [poty.name, C(poty.club).name, `${avgR(poty).toFixed(2)} avg`],
  };
  if (ypoty) sm.awards["Young Player"] = [ypoty.name, C(ypoty.club).name, `${avgR(ypoty).toFixed(2)} avg`];
  let bk = null, bv = -99;
  table.forEach(([k], i) => { const v = C(k).expRank - (i + 1); if (v > bv) { bk = k; bv = v; } });
  sm.awards["Manager of the Season"] = [bk === S.mgr.club ? S.mgr.name : (C(bk).mgr || "Caretaker"), C(bk).name, `${bv} places above expectations`];
  const m = S.mgr; sm.user = null;
  if (m.club) {
    const pos = positionOf(m.club), c = myClub(), diff = c.target - pos, row = S.table[m.club];
    const rec = { year: seasonLabel(S.year), club: c.name, pos, target: c.target, w: row.w, d: row.d, l: row.l, gf: row.gf, ga: row.ga, pts: row.pts, honours: [] };
    if (pos === 1) { rec.honours.push("Premier League Champions"); m.trophies.push(`Premier League ${seasonLabel(S.year)} (${c.name})`); }
    if (S.fac && S.fac.winner === m.club) rec.honours.push("FA Cup");
    for (const ck of ["ucl", "uel"]) if (S.eu && S.eu[ck] && S.eu[ck].winner === m.club) rec.honours.push(EU_NAME[ck]);
    if (bk === m.club) { rec.honours.push("Manager of the Season"); m.awards.push(`Manager of the Season ${seasonLabel(S.year)}`); }
    m.career.push(rec);
    let rg = diff + (pos === 1 ? 10 : 0) + (pos <= 4 ? 3 : 0);
    const level = c.rep + (c.target - pos) * 1.5 + (pos === 1 ? 8 : 0);
    rg = r1(rg + (level - (m.rep + rg)) * .25);
    m.rep = clamp(m.rep + rg, 1, 99); m.conf = clamp(m.conf + diff * 4, 0, 100);
    const pts = 2 + (pos === 1 ? 1 : 0) + (diff > 0 ? 1 : 0); m.points += pts;
    sm.user = { pos, target: c.target, rep: rg, pts, club: c.name };
    if (pos >= 18) sm.user.relegated = true; else if (m.conf < 20 && !S.sandbox) sm.user.sacked = true;
  }
  S.nextEuro = computeQualifiers(table);
  foreignNews();
  sm.euro = { ucl: S.eu && S.eu.ucl && S.eu.ucl.winner, uel: S.eu && S.eu.uel && S.eu.uel.winner, fac: S.fac && S.fac.winner };
  const releg = table.slice(-3).map(r => r[0]);
  const pool = Object.keys(S.clubs).filter(k => C(k).div === "CH").sort((a, b) => (strength(b) + ru(0, 6)) - (strength(a) + ru(0, 6)));
  const promoted = pool.slice(0, 3);
  releg.forEach(k => { C(k).div = "CH"; C(k).rep = clamp(C(k).rep - 5, 40, 99); });
  promoted.forEach(k => { const c = C(k); c.div = "PL"; c.balance += 25; if (!c.mgr) c.mgr = rc(MGRPOOL); });
  sm.relegated = releg; sm.promoted = promoted;
  if (m.club && releg.includes(m.club)) {
    const nm = myClub().name; leaveClub(true);
    msg("Relegated and dismissed", `Following relegation, ${nm} have parted company with you.`, "board"); sm.user.dismissed = true;
  } else if (sm.user && sm.user.sacked) {
    const nm = myClub().name; leaveClub(true);
    msg("Sacked", `The ${nm} board were disappointed with the season and have dismissed you.`, "board"); sm.user.dismissed = true;
  }
  table.forEach(([k], i) => {
    const c = C(k), old = c.rep;
    if (i === 0) c.rep += 2; else if (i < 4) c.rep += 1; else if (i < 17 && i > c.expRank + 3) c.rep -= 1;
    c.rep = clamp(c.rep, 40, 99);
    if (!releg.includes(k)) c.balance = c.balance * .5 + 15 * Math.exp(.045 * (c.rep - 60)) + (21 - (i + 1)) * 1.5;
    c.baseWb = Math.floor(c.baseWb * Math.exp(.03 * (c.rep - old)));
    c.wb = Math.floor(Math.max(wageBill(k) * 1.05, c.baseWb * (1 + (c.target - (i + 1)) * .01)));
    if (k !== m.club && c.mgr && (i + 1) > c.target + 3 && rnd() < .6) {
      news(`${c.name} part company with ${c.mgr} after a disappointing season.`); c.mgr = null; c.vac = 0;
    }
  });
  Object.values(S.clubs).filter(c => c.div === "CH").forEach(c => { c.balance = c.balance * .6 + 10; if (!c.mgr) c.mgr = rc(MGRPOOL); });
  Object.values(S.clubs).filter(isForeign).forEach(c => { c.balance = c.balance * .5 + 12 * Math.exp(.045 * (c.rep - 60)); });
  const retFormer = [];
  for (const p of Object.values(S.players)) {
    if (p.retired) continue;
    if (p.season.apps || p.club) {
      p.log.push({ year: seasonLabel(S.year), club: p.club ? C(p.club).name : "Free agent", apps: p.season.apps, goals: p.season.goals, assists: p.season.assists, avg: r1(avgR(p) * 10) / 10, ovr: p.ovr });
      p.log = p.log.slice(-8);
    }
    for (const k of Object.keys(p.career)) p.career[k] += p.season[k];
    p.season = newStats(); p.form = [];
  }
  develop(true);
  for (const p of Object.values(S.players)) {
    if (p.retired) continue;
    p.age++;
    if (p.age >= 31) p.ovr = clamp(p.ovr - ri(0, p.age < 34 ? 2 : 3), 35, 99);
    let rp = 0;
    if (p.age >= 34) rp = .12 + (p.age - 34) * .2 + (p.ovr < 72 ? .15 : 0);
    if (p.age >= 39 || (!p.club && p.age >= 33 && p.ovr < 66)) rp = 1;
    if (rnd() < rp) { retire(p); if (isFormer(p.id)) retFormer.push(p.name); }
    Object.assign(p, { fitness: 100, injury: 0, susp: 0, yc: 0 });
    p.morale = clamp(p.morale + (65 - p.morale) * .5, 0, 100);
  }
  sm.retiredFormer = retFormer;
  promoteAgedU21();
  returnLoans();
  const leaving = [], nxt = S.year + 1;
  for (const [k, c] of Object.entries(S.clubs)) {
    for (const id of c.players.slice()) {
      const p = P(id); if (p.ce > nxt) continue;
      if (k === m.club) { leaving.push(p.name); c.players = c.players.filter(x => x !== id); p.club = null; p.promise = null; S.fa.push(id); continue; }
      const ovrs = squad(k).map(x => x.ovr).sort((a, b) => a - b); const med = ovrs[Math.floor(ovrs.length / 2)];
      if (p.age < 34 && p.ovr >= med - 6 && rnd() < .85) { p.ce = nxt + ri(2, 4); p.wage = Math.max(p.wage, baseWage(p.ovr)); }
      else { c.players = c.players.filter(x => x !== id); p.club = null; S.fa.push(id); }
    }
  }
  sm.leftFree = leaving;
  for (const [k, c] of Object.entries(S.clubs)) {
    if (k === m.club) {
      const q = staffR("Youth Coach") + Math.floor(m.skills["Youth Development"] / 2);
      const n = 3 + Math.floor(staffR("Youth Coach") / 6);
      const intake = []; for (let i = 0; i < n; i++) { const y = genYouth(c, null, q - 10); y.u21 = true; intake.push(y); }
      sm.youth = intake.map(p => [p.name, pos0(p), p.ovr, p.pot]);
      msg("Youth intake", "Your academy has produced new prospects:\n" + intake.map(p => `${p.name} (${pos0(p)}) OVR ${p.ovr} POT ${p.pot}`).join("\n"), "squad");
    } else { genYouth(c, null, Math.floor(c.rep / 10) - 6); if (!isForeign(c)) genYouth(c, null, Math.floor(c.rep / 10) - 6); }
    while (c.players.length > 32) {
      const w = squad(k).reduce((a, b) => (b.ovr + b.pot * .3) < (a.ovr + a.pot * .3) ? b : a);
      c.players = c.players.filter(x => x !== w.id); w.club = null; S.fa.push(w.id);
    }
    if (isForeign(c)) topUpForeign(c); else topUp(c);
  }
  S.fa = S.fa.filter(id => !P(id).retired);
  if (S.fa.length > 80) {
    S.fa.sort((a, b) => P(b).ovr - P(a).ovr);
    S.fa.slice(80).forEach(id => retire(P(id), true)); S.fa = S.fa.slice(0, 80);
  }
  for (const c of Object.values(S.clubs)) for (const f of Object.keys(c.fam)) c.fam[f] = f === c.tactic.f ? Math.max(.7, c.fam[f] * .9) : Math.max(.4, c.fam[f] * .9);
  S.history.push({ year: seasonLabel(S.year), champion: C(champ).name, runnerUp: C(table[1][0]).name, boot: sm.awards["Golden Boot"], poty: sm.awards["Player of the Season"], relegated: releg.map(k => C(k).name), user: sm.user });
  // prune retired players nobody will look at again (keeps saves small)
  const keep = new Set([...S.retiredPool.slice(-150), ...S.mgr.former, ...Object.keys(S.mgr.pstats).map(Number)]);
  S.retiredPool = S.retiredPool.slice(-150);
  for (const p of Object.values(S.players)) if (p.retired && !keep.has(p.id)) delete S.players[p.id];
  S.mgr.former = S.mgr.former.filter(id => S.players[id]);
  m.age++;
  if (m.club && m.ce && m.ce <= S.year + 1) { m.ce = S.year + 3; msg("Contract extended", "The board has extended your contract by two more years.", "board"); }
  S.year++; S.md = 1; S.phase = "preseason"; S.offers = [];
  for (const k of vacancies()) {
    const c = C(k), mine = myClub();
    if ((!mine || c.rep > mine.rep) && rnd() < interviewChance(k) * (mine ? .45 : .6)) offerJob(k);
  }
  S.jobOffers.forEach(k => C(k).vac = 1);
  fillVacancies(false); aiRebuild(); newSeasonSetup(false);
  if (m.club) {
    const c = myClub();
    msg("New season", `Welcome to ${seasonLabel(S.year)}.\nBoard objective: ${targetText(c.target)}.\nTransfer budget ${money(c.balance)}, wage budget £${c.wb}k/wk.\nYou have ${m.points} manager skill points to spend (Manager profile).`, "board");
  } else if (!S.jobOffers.length) {
    const k = promoted.reduce((a, b) => C(b).rep < C(a).rep ? b : a), c = C(k);
    news(`${c.mgr} leaves ${c.name} for a job abroad.`); c.mgr = null; c.vac = 1; S.jobOffers.push(k);
    msg("Job offer!", `Newly promoted ${c.name} want to take a gamble on you as manager. Open the Job centre to respond.`, "job");
  }
  return sm;
}
function spendPoint(skill) {
  const m = S.mgr;
  if (m.points <= 0 || m.skills[skill] >= 20) return false;
  m.skills[skill]++; m.points--; return true;
}
if (typeof module !== "undefined") module.exports = { get S() { return S; }, set S(v) { S = v; } };
