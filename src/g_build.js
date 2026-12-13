
// ═════════════════════════ ④ 하드론 만들기 ═════════════════════════
const BL = { list: [], hi: false, objs: [], glu: [], key: "", res: null };
const CONST_M = { u: 336, d: 340, s: 486, c: 1550, b: 4730, t: 172570 };   // 구성 쿼크 질량(어림, MeV)
const EXOTIC = [
  { f: "cduu", a: "c", s: H`P_c(4312)^+`, n: "펜타쿼크", m: 4311.9, tau: "아주 짧다", note: "2015·2019년 LHCb가 발견한 다섯 쿼크 상태." },
  { f: "cu", a: "cu", s: H`\chi_{c1}(3872)`, n: "X(3872) — 테트라쿼크 후보", m: 3871.64, tau: "아주 짧다", note: "2003년 Belle가 발견. 네 쿼크 상태인지, 두 중간자의 분자인지 아직 논쟁 중이다." },
  { f: "cc", a: "du", s: H`T_{cc}^+`, n: "이중 맵시 테트라쿼크", m: 3874.83, tau: H`> 10^{-20}` + " s", note: "2021년 LHCb 발견. 지금까지 본 이색 하드론 가운데 가장 오래 산다." },
];
const ST_B = [
  { n: "양성자 만들기", t0: 0, p: ["u", "u", "d"], hi: false, d: H`<b>u, u, d</b> 를 골랐다. 전하 $\tfrac23+\tfrac23-\tfrac13=+1$, 바리온 수 1 — <b>양성자</b>. 세 쿼크의 질량은 9 MeV 남짓인데 양성자는 938 MeV이다.` },
  { n: "중성자 만들기", t0: 8, p: ["u", "d", "d"], hi: false, d: H`u 하나를 d 로 바꾸면 전하 0인 <b>중성자</b>. d 가 u 보다 무거워서 중성자가 양성자보다 1.29 MeV 무겁다 — 그래서 중성자는 양성자로 붕괴하고, 거꾸로는 일어나지 않는다.` },
  { n: "같은 쿼크 셋: Δ⁺⁺", t0: 16, p: ["u", "u", "u"], hi: true, d: H`u 세 개 + 스핀을 모두 나란히 → <b>Δ⁺⁺</b>. 같은 페르미온 셋이 같은 상태에 있으니 <b>파울리 배타 원리</b>에 어긋나 보인다. 1964년 그린버그는 쿼크에 세 가지 <b>색</b>이 있어 서로 구별된다고 보아 이 수수께끼를 풀었다.` },
  { n: "중간자: 파이온", t0: 24, p: ["u", "-d"], hi: false, d: H`쿼크 하나와 반쿼크 하나(색 + 반색)도 흰색이 된다 → <b>중간자</b>. $u\bar d$ 는 $\pi^+$. 유카와가 1935년 핵력을 나르는 입자로 예언했고 1947년 우주선에서 발견되었다.` },
  { n: "예언된 입자: Ω⁻", t0: 32, p: ["s", "s", "s"], hi: true, d: H`겔만은 바리온 10개짜리 무리(십중항)의 맨 아래 빈자리를 보고 $sss$ 입자 <b>Ω⁻</b> 의 질량(약 1680 MeV)과 성질을 예언했다(1962). 1964년 브룩헤이븐 거품 상자에서 1672 MeV로 발견 — 쿼크 모형의 큰 승리. 오른쪽 그래프의 꼭짓점이다.` },
  { n: "맵시 쿼코늄: J/ψ", t0: 40, p: ["c", "-c"], hi: true, d: H`맵시 쿼크와 반맵시 쿼크가 스핀을 나란히 하면 <b>J/ψ</b> (3097 MeV). 1974년 11월 SLAC와 브룩헤이븐이 동시에 발견해 네 번째 쿼크의 존재를 굳혔다. 무거운 쿼크라 질량의 대부분이 쿼크 자신의 질량이다.` },
  { n: "반물질: 반양성자", t0: 48, p: ["-u", "-u", "-d"], hi: false, d: H`반쿼크 셋(반빨강·반초록·반파랑)은 <b>반양성자</b>. 전하 −1, 질량은 양성자와 똑같다. 1955년 버클리 베바트론에서 처음 만들었고, CERN은 반양성자와 양전자로 반수소 원자를 만든다.` },
  { n: "안 되는 조합", t0: 56, p: ["u", "u"], hi: false, d: H`쿼크 두 개(빨강 + 초록)는 어떻게 색을 골라도 <b>흰색이 될 수 없다</b>. 그래서 자연에 없다. 흰색이 되려면 (쿼크 수 − 반쿼크 수)가 <b>3의 배수</b>여야 한다.` },
  { n: "꼭대기 쿼크는?", t0: 64, p: ["t", "-t"], hi: false, d: H`꼭대기 쿼크는 약 $5\times10^{-25}$ s 만에 W 보손과 b 쿼크로 붕괴한다. 하드론이 만들어지는 데 걸리는 시간(약 $3\times10^{-24}$ s)보다 짧아서 <b>꼭대기 하드론은 생기지 않는다</b>. 그래서 꼭대기 쿼크는 ‘맨 쿼크’를 직접 볼 수 있는 유일한 쿼크이다.` },
  { n: "이색 하드론: 펜타쿼크", t0: 72, p: ["u", "u", "d", "c", "-c"], hi: false, d: H`(쿼크 4 − 반쿼크 1) = 3 이므로 흰색이 될 수 있다. 2015년 LHCb가 $uudc\bar c$ <b>펜타쿼크</b>를 발견했다. 네 쿼크(테트라쿼크) 상태도 여럿 발견되었다.` }];
const CAM_B = [[v3(0, 0, 0), 15, -Math.PI / 2 - 0.25, 1.25]];
function qnum(list) {   // 양자수: 전하(×3), 바리온 수(×3), 기묘도, 맵시, 바닥, 아이소스핀 I₃(×2)
  const n = (f, a) => list.filter((x) => x.f === f && x.anti === a).length, d = (f) => n(f, false) - n(f, true);
  return { Q3: list.reduce((s, x) => s + (x.anti ? -1 : 1) * QCH[x.f], 0), B3: list.filter((x) => !x.anti).length - list.filter((x) => x.anti).length, S: -d("s"), C: d("c"), Bt: -d("b"), T: d("t"), I2: d("u") - d("d") };
}
const frac3 = (x) => x % 3 === 0 ? (x === 0 ? "0" : (x > 0 ? "+" : "−") + Math.abs(x / 3)) : (x > 0 ? "+" : "−") + `${Math.abs(x)}/3`;
const half = (x) => x % 2 ? (x < 0 ? "-" : "") + H`\tfrac{${Math.abs(x)}}{2}` : String(x / 2);
const signed = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x);
function analyze(list, hi) {
  const nq = list.filter((x) => !x.anti).length, na = list.length - nq, Q = qnum(list);
  const R = { ok: false, Q, nq, na, J: null };
  if (!list.length) { R.msg = "아래에서 쿼크를 골라 보자."; return R; }
  const qs = list.filter((x) => !x.anti).map((x) => x.f).sort().join(""), as = list.filter((x) => x.anti).map((x) => x.f).sort().join("");
  if (list.some((x) => x.f === "t")) { R.msg = H`<b style="color:#ff8a7a">꼭대기 쿼크는 하드론을 만들지 않는다.</b> 약 $5\times10^{-25}$ s 만에 $t \to W^+ b$ 로 붕괴해, 강한 힘이 하드론으로 묶을 틈($\sim 3\times10^{-24}$ s)이 없다.`; R.bad = true; return R; }
  if ((nq - na) % 3 !== 0) { R.msg = H`<b style="color:#ff8a7a">흰색(색 중성)이 될 수 없다.</b> (쿼크 수 − 반쿼크 수) = ${nq - na} 가 3의 배수가 아니다. 이런 묶음은 강한 힘이 허락하지 않아 자연에 없다.`; R.bad = true; return R; }
  if (nq === 3 && na === 0 || nq === 0 && na === 3) {
    const anti = na === 3, f = anti ? as : qs, J = hi ? 3 : 1, same = f[0] === f[1] && f[1] === f[2];
    R.kind = anti ? "반바리온" : "바리온"; R.J = hi ? "3/2" : "1/2";
    if (same && !hi) { R.msg = H`<b style="color:#ffd24a">같은 맛깔 세 개는 스핀 1/2 이 될 수 없다.</b> 공간·스핀·맛깔 부분이 모두 대칭이어야 하는데(색 부분이 반대칭), 스핀 1/2 조합은 대칭이 아니다. ‘스핀 나란히’를 켜 보자.`; R.bad = true; return R; }
    const h = BARY.find((x) => x.f === f && x.J === J);
    if (h) { R.ok = true; R.h = h; R.anti = anti; } else { R.ok = true; R.est = true; R.m = [...f].reduce((s, c) => s + CONST_M[c], 0) + (hi ? 150 : 0); }
    return R;
  }
  if (nq === 1 && na === 1) {
    const q = list.find((x) => !x.anti).f, a = list.find((x) => x.anti).f, J = hi ? 1 : 0;
    R.kind = "중간자"; R.J = String(J);
    const h = MESO.find((x) => x.q === q && x.a === a && x.J === J);
    if (h) { R.ok = true; R.h = h; } else { R.ok = true; R.est = true; R.m = CONST_M[q] + CONST_M[a] + (hi ? 100 : -150); }
    return R;
  }
  const e = EXOTIC.find((x) => x.f === qs && x.a === as);
  R.kind = nq + na === 4 ? "테트라쿼크" : nq + na === 5 ? "펜타쿼크" : `쿼크 ${nq + na}개 묶음`; R.ok = true; R.exotic = true;
  if (e) R.h = e; else { R.est = true; R.m = list.reduce((s, x) => s + CONST_M[x.f], 0); }
  return R;
}
function colorsFor(list) {   // 흰색이 되도록 색을 준다
  const out = new Array(list.length).fill(0), qi = [], ai = [];
  list.forEach((x, i) => (x.anti ? ai : qi).push(i));
  if (qi.length === 3 && !ai.length) qi.forEach((i, j) => (out[i] = j));
  else if (ai.length === 3 && !qi.length) ai.forEach((i, j) => (out[i] = j));
  else { let c = 0; while (qi.length && ai.length) { out[qi.shift()] = c; out[ai.shift()] = c; c = (c + 1) % 3; } let j = 0; for (const i of qi.concat(ai)) out[i] = j++ % 3; }
  return out;
}
function buildBuild() {
  sweep(); setGlow(); BL.objs = []; BL.glu = []; BL.key = "";
  BL.bag = ball(5.2, V.Zero(), shellMat("#7fb8ff", 0.1, "#9fd0ff"), null, 48); noGlow(BL.bag);
  BL.bag.isPickable = true; BL.bag.metadata = { info: H`<b>하드론</b> — 강한 힘으로 묶인 쿼크의 묶음. 쿼크 셋은 <b>바리온</b>, 쿼크와 반쿼크는 <b>중간자</b>이다. 지름은 약 1~2 fm.` };
  BL.ntag = tag("", () => (BL.res && BL.res.ok ? v3(0, 3.3, 0) : null), "big");
  BL.sea = seaCloud(26, 2.2, 0.75);
  if (!BL.list.length) applyPreset(0);
}
function rebuildBuild() {
  BL.objs.forEach((q) => q.dispose()); BL.glu.forEach((o) => o.g.dispose()); BL.objs = []; BL.glu = [];
  const L = BL.list, n = L.length, cols = colorsFor(L), R = analyze(L, BL.hi); BL.res = R;
  const ups = n === 3 ? (BL.hi ? [1, 1, 1] : [1, 1, 0]) : n === 2 ? (BL.hi ? [1, 1] : [1, 0]) : L.map((_, i) => (i % 2 ? 0 : 1));
  L.forEach((x, i) => { const q = new Quark(x.f, x.anti, V.Zero(), 0.95, { ci: cols[i] }); q.addSpin(!!ups[i]); BL.objs.push(q); });
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (n <= 3 || j === i + 1 || (i === 0 && j === n - 1)) BL.glu.push({ g: new Gluon(0.045, 100), i, j });
  const good = R.ok;
  BL.bag.material.alpha = good ? 0.1 : 0.05; BL.bag.material.emissiveColor = C3.FromHexString(good ? "#7fb8ff" : "#ff7a6a").scale(0.12);
  BL.ntag.el.innerHTML = good ? `$${R.h ? (R.anti ? H`\overline{${R.h.s}}` : R.h.s) : "?"}$` : "";
  syncBuild(); graphBuild();
}
function updBuild(t, dt) {
  WT += dt;
  const key = BL.list.map((x) => (x.anti ? "-" : "") + x.f).join(",") + "|" + BL.hi; if (key !== BL.key) { BL.key = key; rebuildBuild(); }
  const n = BL.objs.length, R0 = n <= 1 ? 0 : n === 2 ? 1.25 : n === 3 ? 1.45 : 1.75, ok = BL.res && BL.res.ok;
  const P = BL.objs.map((q, i) => { const a = (i / Math.max(1, n)) * 2 * Math.PI + WT * 0.35, wob = ok ? 0.12 : 0.05;
    const r = ok ? R0 : R0 * 1.9 + 0.3 * Math.sin(WT * 2 + i);
    return v3(r * Math.cos(a), wob * Math.sin(WT * 1.9 + 2 * i), r * Math.sin(a) * (n === 2 ? 0.35 : 1)); });
  BL.objs.forEach((q, i) => { q.setPos(P[i]); q.placeSpin(); });
  BL.glu.forEach(({ g, i, j }) => { if (ok) g.place(P[i], P[j], WT * 6 + i, 0.14, null, 0.7); else g.hide(); });
  const showSea = ok && n >= 2; BL.sea.show(showSea); if (showSea) BL.sea.update(t * 0.9 + WT * 0.2, 0.8);
  BL.bag.scaling.setAll(n ? 1 + 0.02 * Math.sin(WT * 2.2) : 0.6);
}
function applyPreset(i) {
  const p = ST_B[i]; BL.list = p.p.map((s) => ({ f: s.replace("-", ""), anti: s[0] === "-" })); BL.hi = p.hi; syncBuild();
}
function addQ(f, anti) { if (BL.list.length >= 5) return; BL.list.push({ f, anti }); setPlay(false); syncBuild(); }
function syncBuild() {
  if (!$("bRes")) return;
  $("bHi").classList.toggle("on", BL.hi); $("bLo").classList.toggle("on", !BL.hi);
  $("bList").innerHTML = BL.list.length ? BL.list.map((x, i) => `<button type="button" data-i="${i}" title="빼기" style="border-color:${x.anti ? "#ffffff66" : "#ffffff22"}">$${qTex(x.f, x.anti)}$ ✕</button>`).join("") : `<span style="color:var(--dim)">아직 비어 있다</span>`;
  $("bList").querySelectorAll("button").forEach((b) => (b.onclick = () => { BL.list.splice(+b.dataset.i, 1); setPlay(false); syncBuild(); }));
  const R = analyze(BL.list, BL.hi), Q = R.Q;
  let html = "";
  if (!R.ok) html = `<p style="margin:2px 0">${R.msg}</p>`;
  else {
    const h = R.h, m = h ? h.m : R.m, nm = h ? (R.anti ? "반" + h.n : h.n) : (R.exotic ? R.kind : "알려진 표에 없는 " + R.kind);
    const sym = h ? (R.anti ? H`\overline{${h.s}}` : h.s) : "?";
    const mq = BL.list.reduce((s, x) => s + PART[x.f].m, 0), share = clamp(mq / m);
    html = `<div style="font-size:19px;color:var(--ink);font-weight:700">$${sym}$ ${nm}</div>
      <div style="color:var(--sub)">${R.kind}${R.J ? ` · 스핀 ${R.J}` : ""} · 질량 <b>${R.est ? "약 " : ""}${mevTxt(m)}</b>${R.est ? " (어림값)" : ""}${h && h.tau ? ` · 수명 ${h.tau.includes("\\") ? "$" + h.tau.replace(" s", "") + "$ s" : h.tau}` : ""}</div>
      ${h && h.mix ? `<div style="color:var(--dim);font-size:12.5px">실제 상태: $${h.mix}$</div>` : ""}${h && h.note ? `<div style="color:var(--dim);font-size:12.5px">${h.note}</div>` : ""}
      <div style="margin-top:6px;font-size:12.5px;color:var(--dim)">쿼크 질량의 합 ${mevTxt(mq)} = 하드론 질량의 <b style="color:#7fe7ff">${(share * 100).toFixed(share < 0.1 ? 1 : 0)}%</b></div>
      <div style="height:9px;border-radius:5px;background:#fff1c433;overflow:hidden"><div style="height:100%;width:${Math.max(0.6, share * 100)}%;background:#7fe7ff"></div></div>`;
  }
  html += `<table class="cmp" style="margin-top:8px"><tr><th>전하</th><th>바리온 수</th><th>기묘도</th><th>맵시</th><th>바닥</th></tr><tr><td>${frac3(Q.Q3)}</td><td>${frac3(Q.B3)}</td><td>${signed(Q.S)}</td><td>${signed(Q.C)}</td><td>${signed(Q.Bt)}</td></tr></table>`;
  if (R.ok && Q.Q3 % 3 === 0) html += `<div style="font-size:12.5px;color:var(--dim);margin-top:4px">겔만–니시지마: $Q = I_3 + \\tfrac12(B + S + C + B')$ → $${frac3(Q.Q3).replace("−", "-")} = ${half(Q.I2)} + \\tfrac12(${(Q.B3 / 3) + Q.S + Q.C + Q.Bt})$</div>`;
  $("bRes").innerHTML = html;
}
function bindBuild() {
  $("bQ").innerHTML = QSYM.map((f) => `<button type="button" data-f="${f}" style="border-color:${PART[f].col}88">$${f}$</button>`).join("") + "<br>" + QSYM.map((f) => `<button type="button" data-f="${f}" data-a="1" style="border-color:#ffffff55">$\\bar{${f}}$</button>`).join("");
  $("bQ").querySelectorAll("button").forEach((b) => (b.onclick = () => addQ(b.dataset.f, !!b.dataset.a)));
  $("bLo").onclick = () => { BL.hi = false; setPlay(false); syncBuild(); }; $("bHi").onclick = () => { BL.hi = true; setPlay(false); syncBuild(); };
  $("bClr").onclick = () => { BL.list = []; setPlay(false); syncBuild(); };
  syncBuild(); setPlay(false);
}
const OCT = [["n", -0.5, 0], ["p", 0.5, 0], ["Σ⁻", -1, -1], ["Σ⁰ Λ", 0, -1], ["Σ⁺", 1, -1], ["Ξ⁻", -0.5, -2], ["Ξ⁰", 0.5, -2]];
const DEC = [["Δ⁻", -1.5, 0], ["Δ⁰", -0.5, 0], ["Δ⁺", 0.5, 0], ["Δ⁺⁺", 1.5, 0], ["Σ*⁻", -1, -1], ["Σ*⁰", 0, -1], ["Σ*⁺", 1, -1], ["Ξ*⁻", -0.5, -2], ["Ξ*⁰", 0.5, -2], ["Ω⁻", 0, -3]];
const NON0 = [["K⁰", -0.5, 1], ["K⁺", 0.5, 1], ["π⁻", -1, 0], ["π⁰ η η′", 0, 0], ["π⁺", 1, 0], ["K⁻", -0.5, -1], ["K̄⁰", 0.5, -1]];
const NON1 = [["K*⁰", -0.5, 1], ["K*⁺", 0.5, 1], ["ρ⁻", -1, 0], ["ρ⁰ ω φ", 0, 0], ["ρ⁺", 1, 0], ["K*⁻", -0.5, -1], ["K̄*⁰", 0.5, -1]];
function graphBuild() {
  const cv = $("graph"); if (!cv) return; const F = "'Noto Sans KR', sans-serif";
  const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const R = BL.res || analyze(BL.list, BL.hi), Q = R.Q;
  const light = R.ok && !R.exotic && !BL.list.some((x) => "cbt".includes(x.f));
  let set = null, title = "";
  if (light && R.kind === "바리온") { set = BL.hi ? DEC : OCT; title = BL.hi ? "바리온 십중항 (스핀 3/2)" : "바리온 팔중항 (스핀 1/2)"; }
  else if (light && R.kind === "중간자") { set = BL.hi ? NON1 : NON0; title = BL.hi ? "벡터 중간자 구중항 (스핀 1)" : "유사 스칼라 중간자 구중항 (스핀 0)"; }
  g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText(set ? "팔정도: " + title : "팔정도 (겔만, 1961)", 14, 28);
  if (!set) { g.font = `18px ${F}`; g.fillStyle = "#a9b9cc";
    const msg = !R.ok ? ["흰색이 되는 묶음을 만들면", "그 무리의 그림이 여기에 나온다."] : R.anti ? ["반바리온은 바리온 그림을", "거꾸로 뒤집은 자리에 놓인다."] : ["u, d, s 만으로 된 하드론의 무리를 그린다.", "맵시·바닥이 들어가면 더 큰 무리(SU(4) 이상)가 된다."];
    msg.forEach((s, j) => g.fillText(s, 14, 80 + 30 * j)); return; }
  const L = 60, Rr = W - 30, T = 70, Bm = Hh - 56, sMin = Math.min(...set.map((p) => p[2])), sMax = Math.max(...set.map((p) => p[2]));
  const X = (i3) => (L + Rr) / 2 + i3 * (Rr - L) / 3.6, Y = (s) => T + (sMax - s) * (Bm - T) / Math.max(1, sMax - sMin);
  g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 1; g.font = `16px ${F}`; g.fillStyle = "#7c8ea4"; g.textAlign = "right";
  for (let s = sMin; s <= sMax; s++) { g.beginPath(); g.moveTo(L - 4, Y(s)); g.lineTo(Rr, Y(s)); g.stroke(); g.fillText("S=" + s, L - 6, Y(s) + 5); }
  g.textAlign = "center"; g.fillText("아이소스핀 I₃ →", (L + Rr) / 2, Hh - 14);
  const curI = Q.I2 / 2, curS = Q.S;
  for (const [nm, i3, s] of set) { const on = Math.abs(i3 - curI) < 0.01 && s === curS, x = X(i3), y = Y(s);
    g.fillStyle = on ? "#7fe7ff" : "rgba(169,185,204,.55)"; g.beginPath(); g.arc(x, y, on ? 13 : 8, 0, 2 * Math.PI); g.fill();
    g.fillStyle = on ? "#ffffff" : "#a9b9cc"; g.font = `${on ? "bold " : ""}18px ${F}`; g.fillText(nm, x, y - 18); }
  g.textAlign = "left";
}
