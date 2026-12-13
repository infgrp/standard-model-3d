
// ═════════════════════════ 입자 자료 (PDG 2024 값) ═════════════════════════
// m: 정지 질량(MeV/c²), q: 전하(e 단위, 분수는 [분자, 분모]), sp: 스핀, gen: 세대
const PART = {
  u:  { k: "q", sym: H`u`, ko: "위 쿼크", en: "up", m: 2.16, q: [2, 3], sp: "1/2", gen: 1, col: "#ff8a5c", note: "양성자(uud)와 중성자(udd)를 이루는 가장 가벼운 쿼크." },
  d:  { k: "q", sym: H`d`, ko: "아래 쿼크", en: "down", m: 4.70, q: [-1, 3], sp: "1/2", gen: 1, col: "#ffb35c", note: "위 쿼크보다 조금 무겁다. 그래서 중성자(udd)가 양성자(uud)보다 무겁고, 중성자가 양성자로 붕괴한다." },
  c:  { k: "q", sym: H`c`, ko: "맵시 쿼크", en: "charm", m: 1273, q: [2, 3], sp: "1/2", gen: 2, col: "#ff6f8f", note: "1974년 J/ψ 입자(cc̄)의 발견으로 확인되었다(11월 혁명)." },
  s:  { k: "q", sym: H`s`, ko: "기묘 쿼크", en: "strange", m: 93.5, q: [-1, 3], sp: "1/2", gen: 2, col: "#ffd25c", note: "우주선(宇宙線)에서 ‘이상하게 오래 사는’ 입자(K, Λ)로 처음 드러났다." },
  t:  { k: "q", sym: H`t`, ko: "꼭대기 쿼크", en: "top", m: 172570, q: [2, 3], sp: "1/2", gen: 3, col: "#ff5c9a", note: "금 원자 하나만큼 무겁다. 약 $5\times10^{-25}$ s 만에 붕괴해 하드론을 만들 틈이 없다." },
  b:  { k: "q", sym: H`b`, ko: "바닥 쿼크", en: "bottom", m: 4183, q: [-1, 3], sp: "1/2", gen: 3, col: "#ffc15c", note: "1977년 Υ 입자(bb̄)로 발견. B 중간자 붕괴로 물질과 반물질의 차이(CP 깨짐)를 잰다." },
  e:  { k: "l", sym: H`e^-`, ko: "전자", en: "electron", m: 0.51099895, q: [-1, 1], sp: "1/2", gen: 1, col: "#5fd0ff", note: "원자핵 둘레를 채우는 입자. 화학과 전기는 거의 모두 전자의 일이다." },
  ve: { k: "n", sym: H`\nu_e`, ko: "전자 중성미자", en: "electron neutrino", m: 0, mTxt: "< 0.45 eV", q: [0, 1], sp: "1/2", gen: 1, col: "#8fe9c8", note: "전하가 없고 약한 힘으로만 반응한다. 지금도 1 cm²마다 태양 중성미자가 1초에 약 650억 개씩 몸을 지나간다." },
  mu: { k: "l", sym: H`\mu^-`, ko: "뮤온", en: "muon", m: 105.6584, q: [-1, 1], sp: "1/2", gen: 2, col: "#4fb0ff", note: "전자보다 약 207배 무거운 ‘무거운 전자’. 수명 2.2 μs. 우주선이 대기에서 만든 뮤온이 상대론적 시간 지연 덕분에 지표까지 온다." },
  vm: { k: "n", sym: H`\nu_\mu`, ko: "뮤온 중성미자", en: "muon neutrino", m: 0, mTxt: "아주 작다", q: [0, 1], sp: "1/2", gen: 2, col: "#6fd9b0", note: "1962년 레더먼·슈워츠·스타인버거가 전자 중성미자와 다른 종류임을 밝혔다." },
  tau:{ k: "l", sym: H`\tau^-`, ko: "타우", en: "tau", m: 1776.93, q: [-1, 1], sp: "1/2", gen: 3, col: "#3f8fff", note: "양성자보다 거의 두 배 무거운 렙톤. 수명 $2.9\times10^{-13}$ s." },
  vt: { k: "n", sym: H`\nu_\tau`, ko: "타우 중성미자", en: "tau neutrino", m: 0, mTxt: "아주 작다", q: [0, 1], sp: "1/2", gen: 3, col: "#4fc79a", note: "2000년 페르미 연구소 DONUT 실험에서 직접 확인된, 표준모형 페르미온 가운데 마지막으로 발견된 입자." },
  ga: { k: "b", sym: H`\gamma`, ko: "광자", en: "photon", m: 0, q: [0, 1], sp: "1", col: "#ffe680", force: "전자기력", note: "전하를 가진 모든 입자 사이의 전자기력을 나른다. 질량이 0이라 힘이 멀리까지 미친다." },
  g:  { k: "b", sym: H`g`, ko: "글루온", en: "gluon", m: 0, q: [0, 1], sp: "1", col: "#ffffff", force: "강한 힘", note: "색전하를 가진 쿼크 사이의 강한 힘을 나른다. 글루온 자신도 색전하를 가져 서로 끌어당긴다 — 8가지가 있다." },
  Z:  { k: "b", sym: H`Z^0`, ko: "Z 보손", en: "Z boson", m: 91188.0, q: [0, 1], sp: "1", col: "#b58cff", force: "약한 힘(중성 흐름)", note: "전하를 바꾸지 않는 약한 힘을 나른다. 1983년 CERN에서 발견. 질량이 커서 힘이 $10^{-18}$ m 정도까지만 미친다." },
  W:  { k: "b", sym: H`W^\pm`, ko: "W 보손", en: "W boson", m: 80369.2, q: [1, 1], qTxt: "±1", sp: "1", col: "#d28cff", force: "약한 힘(전하 흐름)", note: "쿼크와 렙톤의 종류(맛깔)를 바꾸는 유일한 힘. 베타 붕괴와 태양의 핵융합 첫 단계가 W 보손의 일이다." },
  H:  { k: "h", sym: H`H`, ko: "힉스 보손", en: "Higgs boson", m: 125200, q: [0, 1], sp: "0", col: "#ffd24a", force: "질량을 준다", note: "공간을 가득 채운 힉스 장이 흔들린 것. 2012년 CERN LHC에서 발견되었다. 스핀이 0인 유일한 기본 입자." },
};
const QSYM = ["u", "d", "s", "c", "b", "t"];
const QCH = { u: 2, d: -1, s: -1, c: 2, b: -1, t: 2 };            // 전하 × 3
const qFrac = (p) => p.qTxt || (p.q[1] === 1 ? (p.q[0] > 0 ? "+" : p.q[0] < 0 ? "−" : "") + Math.abs(p.q[0]) : (p.q[0] > 0 ? "+" : "−") + Math.abs(p.q[0]) + "/" + p.q[1]);
function mevTxt(m) {   // 보기 좋은 질량 글
  if (m === 0) return "0";
  if (m >= 1000) return (m / 1000).toLocaleString("ko-KR", { maximumFractionDigits: m >= 1e5 ? 1 : 3 }) + " GeV";
  if (m >= 1) return m.toLocaleString("ko-KR", { maximumFractionDigits: m >= 100 ? 1 : 2 }) + " MeV";
  return (m * 1000).toLocaleString("ko-KR", { maximumFractionDigits: 1 }) + " keV";
}
const massOf = (p) => p.mTxt || mevTxt(p.m);
function partInfo(key, anti) {
  const p = PART[key], nm = anti ? (p.k === "q" ? "반" + p.ko : key === "e" ? "양전자" : p.k === "n" ? "반" + p.ko : "반" + p.ko) : p.ko;
  const kind = p.k === "q" ? "쿼크 · 페르미온" : p.k === "l" ? "전하를 띤 렙톤 · 페르미온" : p.k === "n" ? "중성미자 · 렙톤 · 페르미온" : p.k === "h" ? "스칼라 보손" : "게이지 보손 · " + p.force;
  return `<b>${nm} ($${p.sym}$)</b> — ${kind}<br>질량 <b>${massOf(p)}</b> · 전하 <b>${qFrac(p)}</b> · 스핀 <b>${p.sp}</b>${p.gen ? ` · ${p.gen}세대` : ""}${p.k === "q" ? " · 색전하 3가지" : ""}<br>${p.note}`;
}

// ───────── 하드론 표 ─────────
// 바리온: f = 쿼크 셋(정렬), J = 스핀(×2). 중간자: q = 쿼크, a = 반쿼크, J = 스핀.
const BARY = [
  { f: "duu", J: 1, s: "p", n: "양성자", m: 938.272, tau: "안정 (붕괴가 관측된 적 없음)" },
  { f: "ddu", J: 1, s: "n", n: "중성자", m: 939.565, tau: "878 s (원자핵 밖에서)" },
  { f: "dsu", J: 1, s: H`\Lambda^0`, n: "람다", m: 1115.683, tau: H`2.6\times10^{-10}` + " s", alt: { s: H`\Sigma^0`, n: "시그마", m: 1192.642, tau: H`7.4\times10^{-20}` + " s" } },
  { f: "suu", J: 1, s: H`\Sigma^+`, n: "시그마", m: 1189.37, tau: H`8.0\times10^{-11}` + " s" },
  { f: "dds", J: 1, s: H`\Sigma^-`, n: "시그마", m: 1197.449, tau: H`1.5\times10^{-10}` + " s" },
  { f: "ssu", J: 1, s: H`\Xi^0`, n: "크시", m: 1314.86, tau: H`2.9\times10^{-10}` + " s" },
  { f: "dss", J: 1, s: H`\Xi^-`, n: "크시", m: 1321.71, tau: H`1.6\times10^{-10}` + " s" },
  { f: "cdu", J: 1, s: H`\Lambda_c^+`, n: "맵시 람다", m: 2286.46, tau: H`2.0\times10^{-13}` + " s" },
  { f: "ccu", J: 1, s: H`\Xi_{cc}^{++}`, n: "이중 맵시 크시", m: 3621.6, tau: H`2.6\times10^{-13}` + " s" },
  { f: "bdu", J: 1, s: H`\Lambda_b^0`, n: "바닥 람다", m: 5619.6, tau: H`1.5\times10^{-12}` + " s" },
  { f: "uuu", J: 3, s: H`\Delta^{++}`, n: "델타", m: 1232, tau: H`5.6\times10^{-24}` + " s" },
  { f: "duu", J: 3, s: H`\Delta^+`, n: "델타", m: 1232, tau: H`5.6\times10^{-24}` + " s" },
  { f: "ddu", J: 3, s: H`\Delta^0`, n: "델타", m: 1232, tau: H`5.6\times10^{-24}` + " s" },
  { f: "ddd", J: 3, s: H`\Delta^-`, n: "델타", m: 1232, tau: H`5.6\times10^{-24}` + " s" },
  { f: "suu", J: 3, s: H`\Sigma^{*+}`, n: "시그마 별", m: 1382.8, tau: H`1.8\times10^{-23}` + " s" },
  { f: "dsu", J: 3, s: H`\Sigma^{*0}`, n: "시그마 별", m: 1383.7, tau: H`1.8\times10^{-23}` + " s" },
  { f: "dds", J: 3, s: H`\Sigma^{*-}`, n: "시그마 별", m: 1387.2, tau: H`1.7\times10^{-23}` + " s" },
  { f: "ssu", J: 3, s: H`\Xi^{*0}`, n: "크시 별", m: 1531.8, tau: H`7\times10^{-23}` + " s" },
  { f: "dss", J: 3, s: H`\Xi^{*-}`, n: "크시 별", m: 1535.0, tau: H`7\times10^{-23}` + " s" },
  { f: "sss", J: 3, s: H`\Omega^-`, n: "오메가", m: 1672.45, tau: H`8.2\times10^{-11}` + " s" },
];
const MESO = [
  { q: "u", a: "d", J: 0, s: H`\pi^+`, n: "파이온", m: 139.570, tau: H`2.6\times10^{-8}` + " s" },
  { q: "d", a: "u", J: 0, s: H`\pi^-`, n: "파이온", m: 139.570, tau: H`2.6\times10^{-8}` + " s" },
  { q: "u", a: "u", J: 0, s: H`\pi^0`, n: "파이온", m: 134.977, tau: H`8.4\times10^{-17}` + " s", mix: H`\tfrac{1}{\sqrt2}(u\bar u - d\bar d)` },
  { q: "d", a: "d", J: 0, s: H`\pi^0`, n: "파이온", m: 134.977, tau: H`8.4\times10^{-17}` + " s", mix: H`\tfrac{1}{\sqrt2}(u\bar u - d\bar d)` },
  { q: "s", a: "s", J: 0, s: H`\eta'`, n: "에타 프라임", m: 957.78, tau: H`3.4\times10^{-21}` + " s", mix: H`u\bar u,\ d\bar d,\ s\bar s` + " 가 섞인 상태" },
  { q: "u", a: "s", J: 0, s: H`K^+`, n: "케이온", m: 493.677, tau: H`1.2\times10^{-8}` + " s" },
  { q: "s", a: "u", J: 0, s: H`K^-`, n: "케이온", m: 493.677, tau: H`1.2\times10^{-8}` + " s" },
  { q: "d", a: "s", J: 0, s: H`K^0`, n: "케이온", m: 497.611, tau: H`K^0_S\ 9\times10^{-11}` + " s" },
  { q: "s", a: "d", J: 0, s: H`\bar K^0`, n: "반케이온", m: 497.611, tau: H`K^0_S\ 9\times10^{-11}` + " s" },
  { q: "c", a: "u", J: 0, s: H`D^0`, n: "D 중간자", m: 1864.84, tau: H`4.1\times10^{-13}` + " s" },
  { q: "u", a: "c", J: 0, s: H`\bar D^0`, n: "반 D 중간자", m: 1864.84, tau: H`4.1\times10^{-13}` + " s" },
  { q: "c", a: "d", J: 0, s: H`D^+`, n: "D 중간자", m: 1869.66, tau: H`1.0\times10^{-12}` + " s" },
  { q: "d", a: "c", J: 0, s: H`D^-`, n: "D 중간자", m: 1869.66, tau: H`1.0\times10^{-12}` + " s" },
  { q: "c", a: "s", J: 0, s: H`D_s^+`, n: "D_s 중간자", m: 1968.35, tau: H`5.0\times10^{-13}` + " s" },
  { q: "s", a: "c", J: 0, s: H`D_s^-`, n: "D_s 중간자", m: 1968.35, tau: H`5.0\times10^{-13}` + " s" },
  { q: "c", a: "c", J: 0, s: H`\eta_c`, n: "에타 c", m: 2983.9, tau: H`2.1\times10^{-23}` + " s" },
  { q: "u", a: "b", J: 0, s: H`B^+`, n: "B 중간자", m: 5279.34, tau: H`1.6\times10^{-12}` + " s" },
  { q: "b", a: "u", J: 0, s: H`B^-`, n: "B 중간자", m: 5279.34, tau: H`1.6\times10^{-12}` + " s" },
  { q: "d", a: "b", J: 0, s: H`B^0`, n: "B 중간자", m: 5279.66, tau: H`1.5\times10^{-12}` + " s" },
  { q: "b", a: "d", J: 0, s: H`\bar B^0`, n: "반 B 중간자", m: 5279.66, tau: H`1.5\times10^{-12}` + " s" },
  { q: "s", a: "b", J: 0, s: H`B_s^0`, n: "B_s 중간자", m: 5366.92, tau: H`1.5\times10^{-12}` + " s" },
  { q: "b", a: "s", J: 0, s: H`\bar B_s^0`, n: "반 B_s 중간자", m: 5366.92, tau: H`1.5\times10^{-12}` + " s" },
  { q: "c", a: "b", J: 0, s: H`B_c^+`, n: "B_c 중간자", m: 6274.47, tau: H`5.1\times10^{-13}` + " s" },
  { q: "b", a: "c", J: 0, s: H`B_c^-`, n: "B_c 중간자", m: 6274.47, tau: H`5.1\times10^{-13}` + " s" },
  { q: "b", a: "b", J: 0, s: H`\eta_b`, n: "에타 b", m: 9398.7, tau: "아주 짧다" },
  { q: "u", a: "d", J: 1, s: H`\rho^+`, n: "로 중간자", m: 775.11, tau: H`4.5\times10^{-24}` + " s" },
  { q: "d", a: "u", J: 1, s: H`\rho^-`, n: "로 중간자", m: 775.11, tau: H`4.5\times10^{-24}` + " s" },
  { q: "u", a: "u", J: 1, s: H`\rho^0,\ \omega`, n: "로·오메가 중간자", m: 775.26, tau: H`4.5\times10^{-24}` + " s", mix: H`\tfrac{1}{\sqrt2}(u\bar u \mp d\bar d)` },
  { q: "d", a: "d", J: 1, s: H`\rho^0,\ \omega`, n: "로·오메가 중간자", m: 775.26, tau: H`4.5\times10^{-24}` + " s", mix: H`\tfrac{1}{\sqrt2}(u\bar u \mp d\bar d)` },
  { q: "s", a: "s", J: 1, s: H`\phi`, n: "파이 중간자", m: 1019.461, tau: H`1.5\times10^{-22}` + " s" },
  { q: "u", a: "s", J: 1, s: H`K^{*+}`, n: "케이 별", m: 891.67, tau: H`1.3\times10^{-23}` + " s" },
  { q: "s", a: "u", J: 1, s: H`K^{*-}`, n: "케이 별", m: 891.67, tau: H`1.3\times10^{-23}` + " s" },
  { q: "d", a: "s", J: 1, s: H`K^{*0}`, n: "케이 별", m: 895.55, tau: H`1.4\times10^{-23}` + " s" },
  { q: "s", a: "d", J: 1, s: H`\bar K^{*0}`, n: "반케이 별", m: 895.55, tau: H`1.4\times10^{-23}` + " s" },
  { q: "c", a: "u", J: 1, s: H`D^{*0}`, n: "D 별", m: 2006.85, tau: "아주 짧다" },
  { q: "c", a: "d", J: 1, s: H`D^{*+}`, n: "D 별", m: 2010.26, tau: H`7.9\times10^{-21}` + " s" },
  { q: "c", a: "c", J: 1, s: H`J/\psi`, n: "제이/프사이", m: 3096.900, tau: H`7.1\times10^{-21}` + " s" },
  { q: "b", a: "b", J: 1, s: H`\Upsilon`, n: "입실론", m: 9460.40, tau: H`1.2\times10^{-20}` + " s" },
];
