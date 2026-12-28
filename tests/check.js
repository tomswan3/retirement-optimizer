// Dependency-free engine checks on a generic example. Run: node tests/check.js
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8").split("<script>")[1].split("</script>")[0].replace("loadState(); build(); refresh();\nif", "loadState();\nif");   // engine only, no drawing
const els = {}, mk = id => ({ id, value: "", style: {}, classList: { toggle(){}, contains(){} }, addEventListener(){}, appendChild(){}, append(){}, setAttribute(){}, getAttribute: () => null, getContext: () => null });
const doc = { getElementById: i => els[i] ??= mk(i), createElement: () => mk("x"), createElementNS: () => mk("s"), querySelectorAll: () => [], querySelector: () => null };
const load = () => new Function("document", "localStorage", "location", "history", "navigator", "window", "performance", "requestAnimationFrame",
  src + ";return {S,evaluate,params,mIdx,evenPlan,evenBest,evenPick,SS_AGES,ssAt,setSafe,CTRLS,HELP,TYP}")(doc, { getItem: () => null, setItem(){}, removeItem(){} }, { search: "", hash: "", origin: "", pathname: "/" }, { replaceState(){} }, {}, { addEventListener(){}, matchMedia: () => ({ matches: true }) }, { now: () => 0 }, () => {});
let fails = 0; const ok = (name, pass, info = "") => { console.log((pass ? "ok   " : "FAIL ") + name + (pass ? "" : "  " + info)); if (!pass) fails++; };
const run = (over = {}, ret) => { const a = load(); Object.assign(a.S, over); const P = a.params(), T = []; if (ret) P.ret = ret; return { a, P, T, r: a.evaluate(P.firstIdx, P, T) }; };

const base = run();
ok("results are finite", ["income65", "minPost", "npv", "total", "nestEnd"].every(k => isFinite(base.r[k])));
const flows = c => ["mil", "sal", "pen", "va", "rent", "ss", "draw"].reduce((t, k) => t + (c[k] || 0), 0) - (c.hc || 0);
ok("every month's streams add up to income", base.T.every(c => Math.abs(flows(c) - c.cash) < 0.01));
const w = base.T.filter(c => c.sal && c.save > 0);
ok("while working, spending equals the live-on amount", w.length > 0 && w.every(c => Math.abs((c.cash - c.save - c.stx) * 12 - base.P.liveOn) < 1));
ok("no pension before 20 years", run({ basd: "2012-06" }).r.pension === 0);
const va = (rating) => run({ va: "1000", vaRating: rating }).T.find(c => c.pen).va, t = base.P.tax;
ok("VA under 50% counts only the tax advantage", Math.abs(va("30") - 1000 * (1 / (1 - t) - 1)) < 0.01);
ok("VA at 50% stacks fully", Math.abs(va("50") - 1000 / (1 - t)) < 0.01);
const m = run({ match: "5" });
ok("employer match adds savings, not income", m.r.nest > base.r.nest && m.T.every((c, i) => c.i >= m.P.birthIdx + m.P.civEnd * 12 || Math.abs(c.cash - base.T[i].cash) < 0.01));
ok("no rental means nothing to sell", run({ sellYr: "2040" }).r.nestEnd === base.r.nestEnd);
ok("lower returns leave less money", run({}, 0.02).r.nestEnd < base.r.nestEnd);
ok("Social Security cut lowers income", run({ ssCut: "0" }).r.income65 > base.r.income65);
const e = base.a.evenPlan(base.P, base.P.firstIdx, base.P.civEnd, 150000, true);
const T2 = []; if (e) base.a.evaluate(e.ex, e.Q, T2);
ok("Even income holds every month after exit", !!e && T2.filter(c => c.i >= e.ex).every(c => (c.cash - (c.save || 0) - (c.stx || 0)) * 12 >= 149999));
const pk = base.a.evenPick(base.P, base.P.firstIdx, 55, 150000, true), tried = base.a.SS_AGES.map(n => base.a.evenPlan({ ...base.P, ssAge: n, ss: base.a.ssAt(n) }, base.P.firstIdx, 55, 150000, true)).filter(Boolean);
ok("Even income tries every Social Security age and keeps the best", !!pk && tried.length > 1 && pk.rS.nestEnd === Math.max(...tried.map(x => x.rS.nestEnd)) && pk.Q.ss === base.a.ssAt(pk.Q.ssAge));
// earnings test: claim at 62, work to 65, wages kept flat
const ssRun = (sal, ce, over = {}) => run({ ssAge: "62", ss: "21000", ssCut: "0", growth: "0", sal: String(sal), civEnd: String(ce), ...over }), at = (x, age) => x.T.find(c => c.i === x.P.birthIdx + age * 12 + 1).ss;
ok("no withholding once work has stopped", ssRun(150000, 62).r.ssHeld === 0);
ok("high salary withholds the whole benefit, credited in full at 67", at(ssRun(150000, 65), 63) === 0 && Math.abs(ssRun(150000, 65).r.ssAt67 - 21000 / 0.7 * (1 - 24 * 5 / 900)) < 1);
ok("$1 withheld per $2 over the limit", Math.abs(ssRun(35560, 63).r.ssHeld - 5000) < 1);
ok("no withholding under the limit", ssRun(25000, 66).r.ssHeld === 0);
ok("no withholding from 67 on", at(ssRun(150000, 70, { ssAge: "67" }), 68) > 0 && ssRun(150000, 70, { ssAge: "67" }).r.ssHeld === 0);
const s = load(); s.setSafe("horizon", "<img src=x>"); s.setSafe("wd", "999"); ok("bad link values are rejected or clamped", isFinite(+s.S.horizon) && +s.S.wd <= 6);
const ids = s.CTRLS.filter(c => c.id); ok("every control has help text", ids.every(c => s.HELP[c.id]), ids.filter(c => !s.HELP[c.id]).map(c => c.id).join());
ok("typical ranges fit their sliders", Object.entries(s.TYP).every(([k, v]) => { const c = ids.find(c => c.id === k); return c && v[0] >= c.min && v[1] <= c.max && v[0] < v[1]; }));
console.log(fails ? fails + " failed" : "all passed"); process.exit(fails ? 1 : 0);
