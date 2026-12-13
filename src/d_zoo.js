
// ═════════════════════════ ① 기본 입자 17가지 ═════════════════════════
const ZO = {};
const ZK = ["u", "c", "t", "d", "s", "b", "e", "mu", "tau", "ve", "vm", "vt", "g", "ga", "Z", "W", "H"];
const GX = [-7, -3.4, 0.2], BX = 4.6, HX = 8.6, RY = [4.5, 1.5, -1.5, -4.5];
function zooHome(k) {   // 표 모양 자리
  const p = PART[k];
  if (p.k === "q" || p.k === "l" || p.k === "n") { const row = p.k === "q" ? (p.q[0] > 0 ? 0 : 1) : p.k === "l" ? 2 : 3; return v3(GX[p.gen - 1], RY[row], 0); }
  if (p.k === "b") return v3(BX, RY[["g", "ga", "Z", "W"].indexOf(k)], 0);
  return v3(HX, 3, 0);
}
const logE = (k) => { const p = PART[k]; if (p.k === "n") return -1; if (p.m === 0) return null; return Math.log10(p.m * 1e6); };   // log₁₀(질량/eV)
const LADY = (le) => 1.05 * (le - 6.2);
function zooLadder(k) {   // 질량 사다리 자리: 높이 = log(질량)
  const le = logE(k), i = ZK.indexOf(k), p = PART[k];
  const x = p.k === "q" ? -7.5 + 1.25 * (i % 6) : p.k === "l" ? 0.3 + 1.3 * (i - 6) : p.k === "n" ? 0.3 + 1.3 * (i - 9) : p.k === "h" ? 7.8 : k === "W" ? 3.7 : 5.7;
  return le == null ? v3(k === "g" ? 4.0 : 5.4, -8.6, 0) : v3(x, LADY(le), 0);
}
const zooSize = (k) => { const le = logE(k); return le == null ? 0.75 : le < 0 ? 0.55 : 0.6 + 0.12 * (le - 5); };
const ST_Z = [
  { n: "모든 것의 재료: u, d, e", t0: 0, d: H`주변의 모든 물질은 <b>위 쿼크(u)</b>, <b>아래 쿼크(d)</b>, <b>전자(e)</b> 세 가지로 되어 있다. 양성자는 $uud$, 중성자는 $udd$, 원자는 원자핵 둘레의 전자. 여기에 태양의 핵융합에서 쏟아지는 <b>전자 중성미자</b>가 1세대를 이룬다.` },
  { n: "세 세대", t0: 8, d: H`1세대를 그대로 닮은 <b>2세대, 3세대</b>가 있다. 전하·스핀·힘은 같고 <b>질량만</b> 다르다. 무거운 세대는 금세 붕괴해 1세대로 돌아가므로, 가속기나 우주선(宇宙線)에서만 잠깐 보인다. 세대는 꼭 셋뿐이다(LEP의 Z 붕괴 폭 측정: $N_\nu = 2.984 \pm 0.008$).` },
  { n: "질량의 사다리", t0: 16, d: H`높이가 질량의 <b>로그</b>이다(한 칸 = 10배). 중성미자(1 eV 미만)부터 꼭대기 쿼크(173 GeV)까지 <b>10¹²배</b> 넘게 차이 난다. 왜 이런 질량을 갖는지는 표준모형도 설명하지 못한다 — 힉스 장과의 결합 세기를 실험으로 재어 넣을 뿐이다.` },
  { n: "힘을 나르는 입자", t0: 26, d: H`힘은 <b>게이지 보손</b>을 주고받는 일이다. <b>광자</b>는 전하를 가진 입자 사이에서, <b>글루온</b>은 색전하를 가진 쿼크 사이에서, <b>W·Z 보손</b>은 모든 페르미온 사이에서 오간다. 선은 누가 어느 힘을 느끼는지이다. 중력은 표준모형에 들어 있지 않다.` },
  { n: "힉스 보손", t0: 34, d: H`<b>힉스 보손</b>은 공간을 채운 힉스 장의 물결이다. 페르미온과 W·Z는 이 장과의 <b>결합 세기에 비례하는 질량</b>을 얻는다. 선의 굵기가 결합 세기 — 꼭대기 쿼크가 가장 굵고, 광자와 글루온은 선이 없다(질량 0).` },
  { n: "반입자", t0: 42, d: H`모든 페르미온에는 질량은 같고 전하가 반대인 <b>반입자</b>가 있다(디랙 방정식의 예언, 1928 → 1932년 양전자 발견). 뒤쪽 줄이 반쿼크와 반렙톤이다. 광자·Z·힉스·글루온의 반입자는 자기 자신(또는 같은 무리)이다.` },
  { n: "정리: 17가지 기본 입자", t0: 50, d: H`페르미온 12가지(쿼크 6 + 렙톤 6)와 보손 5가지(광자, 글루온, Z, W, 힉스). 쿼크는 색이 3가지, 글루온은 8가지, 반입자까지 세면 61가지 상태이다. 이 표가 지금까지 가속기에서 잰 거의 모든 결과를 설명한다.` }];
const CAM_Z = [[v3(-5, 0, 0), 25, -Math.PI / 2, 1.5], [v3(-3, 0, 0), 30, -Math.PI / 2, 1.5], [v3(-1, -1.5, 0), 33, -Math.PI / 2, 1.52], [v3(0.5, 0, 0), 33, -Math.PI / 2 - 0.1, 1.45],
  [v3(1, 0, 0), 33, -Math.PI / 2 + 0.1, 1.45], [v3(0.5, 0, 2), 36, -Math.PI / 2 - 0.55, 1.2], [v3(0.5, 0, 0.5), 34, -Math.PI / 2 - 0.25, 1.35]];
function zooLayoutK(t) { return smooth(16.5, 19, t) * (1 - smooth(24, 26.5, t)); }   // 0: 표, 1: 사다리
function buildZoo() {
  sweep(); setGlow(); for (const k in ZO) delete ZO[k];
  // 무리 판(쿼크·렙톤·게이지 보손·스칼라)
  const panel = (w, h, pos, hex) => { const m = box(w, h, 0.05, pos, emat(hex, 0.13)); noGlow(m); return m; };
  ZO.pan = [panel(11.6, 6.0, v3(-3.4, 3, 0.9), "#b06cff"), panel(11.6, 6.0, v3(-3.4, -3, 0.9), "#4fd18a"), panel(3.0, 12.0, v3(BX, 0, 0.9), "#ff6a5a"), panel(3.0, 3.0, v3(HX, 3, 0.9), "#ffd24a")];
  ZO.panTag = [tag("쿼크", () => ZO.pan[0].isEnabled() ? v3(-9.8, 6.4, 0) : null, "dim"), tag("렙톤", () => ZO.pan[1].isEnabled() ? v3(-9.8, -0.4, 0) : null, "dim"),
    tag("게이지 보손", () => ZO.pan[2].isEnabled() ? v3(BX, 6.4, 0) : null, "dim"), tag("스칼라 보손", () => ZO.pan[3].isEnabled() ? v3(HX, 4.9, 0) : null, "dim")];
  ZO.genTag = ["1세대", "2세대", "3세대"].map((s, i) => tag(s, () => (ZO.gk[i] > 0.3 && zooLayoutK(TL.t) < 0.3 ? v3(GX[i], 6.9, 0) : null), "dim"));
  ZO.gk = [1, 0, 0];
  ZO.P = {};
  for (const k of ZK) {
    const p = PART[k], d = zooSize(k), m = ball(d, zooHome(k), emat(p.col), partInfo(k), 28);
    const halo = ball(d * 1.7, zooHome(k), emat(p.col, 0.12), null, 24); halo.material.alphaMode = B.Engine.ALPHA_ADD; noGlow(halo);
    const tg = tag(`$${p.sym}$ <small style="opacity:.75">${p.ko}</small>`, () => (ZO.P[k].vis > 0.4 ? ZO.P[k].m.position.add(v3(0, -d * 0.5 - 0.5, 0)) : null), "");
    ZO.P[k] = { m, halo, tg, d, vis: 0 };
  }
  // 반입자(뒤쪽 줄)
  ZO.A = {};
  for (const k of ZK.slice(0, 12)) { const p = PART[k], m = ball(zooSize(k) * 0.9, zooHome(k).add(v3(0, 0, 4.5)), emat(p.col, 0.55), partInfo(k, true), 20);
    const r = B.MeshBuilder.CreateTorus("ar", { diameter: zooSize(k) * 1.25, thickness: 0.06, tessellation: 40 }, scene); r.material = emat("#ffffff", 0.7); r.position.copyFrom(m.position); r.isPickable = false;
    const sym = p.k === "q" ? H`\bar ${p.sym}` : k === "e" ? H`e^+` : k === "mu" ? H`\mu^+` : k === "tau" ? H`\tau^+` : H`\bar${p.sym}`;
    ZO.A[k] = { m, r, tg: tag(`$${sym}$`, () => (ZO.ak > 0.4 ? m.position.add(v3(0, zooSize(k) * 0.5 + 0.4, 0)) : null), "dim") }; }
  ZO.ak = 0;
  // 상호작용 선: 보손 → 그 힘을 느끼는 입자
  const feels = { ga: ["u", "c", "t", "d", "s", "b", "e", "mu", "tau", "W"], g: ["u", "c", "t", "d", "s", "b"], Z: ZK.slice(0, 12), W: ZK.slice(0, 12) };
  ZO.L = [];
  for (const [b, list] of Object.entries(feels)) for (const k of list) { const m = wire([zooHome(b), zooHome(k)], 0.025, emat(PART[b].col, 0.5)); noGlow(m); ZO.L.push({ m, b, k }); }
  // 힉스 결합선: 굵기 ∝ 결합 세기 (y = √2 m / v)
  ZO.HL = [];
  for (const k of ["u", "c", "t", "d", "s", "b", "e", "mu", "tau", "Z", "W"]) { const y = Math.sqrt(2) * PART[k].m / 246220; const r = 0.012 + 0.11 * Math.pow(y, 0.33);
    const m = tube([zooHome("H"), zooHome(k)], () => r, emat("#ffd24a", 0.6)); noGlow(m); ZO.HL.push({ m, k }); }
  // 질량 사다리 눈금
  ZO.lad = [];
  for (const [le, txt] of [[0, "1 eV"], [3, "1 keV"], [6, "1 MeV"], [9, "1 GeV"], [12, "1 TeV"]]) { const y = LADY(le), m = box(19, 0.03, 0.03, v3(-0.6, y, 0.4), emat("#7c8ea4", 0.6)); noGlow(m); ZO.lad.push(m); ZO.lad.push(tag(txt, () => (zooLayoutK(TL.t) > 0.5 ? v3(-10.6, y, 0) : null), "val")); }
  ZO.lad.push(tag("질량 0 (광자·글루온)", () => (zooLayoutK(TL.t) > 0.5 ? v3(4.7, -9.9, 0) : null), "dim"));
  ZO.lad.push(tag("양성자 질량 (938 MeV)", () => (zooLayoutK(TL.t) > 0.5 ? v3(10.6, LADY(Math.log10(938.272e6)), 0) : null), "dim"));
  ZO.pm = box(19, 0.05, 0.05, v3(-0.6, LADY(Math.log10(938.272e6)), 0.4), emat("#ff9a5a", 0.7)); noGlow(ZO.pm);
}
function updZoo(t, dt) {
  WT += dt;
  const g2 = smooth(8.5, 11, t), g3 = smooth(10.5, 13, t); ZO.gk = [1, g2, g3];
  const bos = smooth(26.5, 28.5, t), hig = smooth(34.5, 36.5, t), lk = zooLayoutK(t);
  ZO.ak = smooth(42.5, 44.5, t) * (1 - smooth(49.5, 51, t));
  for (const k of ZK) {
    const o = ZO.P[k], p = PART[k];
    let vis = p.k === "b" ? bos : p.k === "h" ? hig : ZO.gk[p.gen - 1];
    if (lk > 0.02 && (p.k === "b" || p.k === "h")) vis = Math.max(vis, lk);   // 사다리에는 모두 올린다
    o.vis = vis;
    const pos = V.Lerp(zooHome(k), zooLadder(k), lk), bob = 0.08 * Math.sin(WT * 1.6 + ZK.indexOf(k));
    pos.y += bob; o.m.position.copyFrom(pos); o.halo.position.copyFrom(pos);
    const sc = Math.max(0.001, smooth(0, 1, vis)); o.m.scaling.setAll(sc); o.halo.scaling.setAll(sc * (1 + 0.06 * Math.sin(WT * 3 + ZK.indexOf(k))));
    o.m.setEnabled(vis > 0.01); o.halo.setEnabled(vis > 0.01);
    const sh = lk > 0.5; if (o.sh !== sh) { o.sh = sh; o.tg.el.classList.toggle("short", sh); }
  }
  const tab = 1 - lk;
  ZO.pan[0].setEnabled(tab > 0.5); ZO.pan[1].setEnabled(tab > 0.5); ZO.pan[2].setEnabled(tab > 0.5 && bos > 0.3); ZO.pan[3].setEnabled(tab > 0.5 && hig > 0.3);
  for (const m of ZO.lad) if (m.setEnabled) m.setEnabled(lk > 0.5); ZO.pm.setEnabled(lk > 0.5);
  // 상호작용 선은 26~34 s 에 보손별로 차례로, 그 뒤에는 흐리게
  const order = { ga: 27.5, g: 29, Z: 30.5, W: 32 };
  for (const L of ZO.L) { const a = smooth(order[L.b], order[L.b] + 1, t) * (t < 34 ? 1 : 0.25 * (1 - smooth(49, 50, t))); L.m.material.alpha = 0.55 * a; L.m.setEnabled(a > 0.01 && tab > 0.9); }
  for (const L of ZO.HL) { const a = hig * (t < 42 ? 1 : 0.3); L.m.material.alpha = 0.7 * a * (0.75 + 0.25 * Math.sin(WT * 4 - ZK.indexOf(L.k))); L.m.setEnabled(a > 0.01 && tab > 0.9); }
  for (const k in ZO.A) { const o = ZO.A[k], v = ZO.ak; o.m.setEnabled(v > 0.01); o.r.setEnabled(v > 0.01); o.m.scaling.setAll(Math.max(0.001, v)); o.r.scaling.setAll(Math.max(0.001, v)); o.r.rotation.y = WT * 0.6; }
}
function graphZoo(t, i) {
  const cv = $("graph"); if (!cv) return; const F = "'Noto Sans KR', sans-serif";
  const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const L = 112, R = W - 14, T = 60, Bm = Hh - 52, list = ZK.filter((k) => PART[k].m > 0 || PART[k].k === "n");
  const X = (le) => L + (R - L) * (le + 1) / 13, rowH = (Bm - T) / list.length;
  g.font = `19px ${F}`; g.textAlign = "center"; g.fillStyle = "#7c8ea4";
  for (const [le, s] of [[0, "1 eV"], [3, "keV"], [6, "MeV"], [9, "GeV"], [12, "TeV"]]) { g.strokeStyle = "rgba(255,255,255,.1)"; g.beginPath(); g.moveTo(X(le), T - 6); g.lineTo(X(le), Bm); g.stroke(); g.fillText(s, X(le), Bm + 26); }
  const pX = X(Math.log10(938.272e6)); g.strokeStyle = "rgba(255,154,90,.55)"; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(pX, T - 6); g.lineTo(pX, Bm); g.stroke(); g.setLineDash([]); g.fillStyle = "#ff9a5a"; g.fillText("양성자", pX, T - 12);
  list.forEach((k, j) => {
    const p = PART[k], le = logE(k), y = T + rowH * (j + 0.5), on = (p.k === "b" ? t >= 26.5 : p.k === "h" ? t >= 34.5 : t >= [0, 0, 8.5, 10.5][p.gen]) || i === 2;
    g.globalAlpha = on ? 1 : 0.25; g.fillStyle = p.col; g.fillRect(X(-1), y - rowH * 0.32, X(le) - X(-1), rowH * 0.64);
    if (p.k === "n") { g.fillStyle = "#0d1828"; for (let x = X(-1) + 4; x < X(le); x += 8) g.fillRect(x, y - rowH * 0.32, 3, rowH * 0.64); }
    g.textAlign = "right"; g.fillStyle = "#dfe8f5"; g.font = `17px ${F}`; g.fillText(p.ko, L - 8, y + 6); g.globalAlpha = 1;
  });
  g.textAlign = "left"; g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("정지 질량 (로그 눈금, 한 칸 = 1000배)", 14, 28);
  g.font = `16px ${F}`; g.fillStyle = "#7c8ea4"; g.fillText("빗금: 중성미자는 위쪽 한계만 안다", 14, Hh - 6);
}
