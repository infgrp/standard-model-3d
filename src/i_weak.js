
// ═════════════════════════ ⑥ 약한 힘: 베타 붕괴 ═════════════════════════
const WK = {};
const QB = 0.78233, ME = 0.51099895, AEM = 1 / 137.036, MW = 80.369;
function betaN(T) {   // 중성자 베타 붕괴의 전자 운동 에너지 분포 (페르미 이론 + 페르미 함수, Z = 1)
  if (T <= 0 || T >= QB) return 0; const E = T + ME, p = Math.sqrt(E * E - ME * ME), eta = AEM * E / p, Fz = (2 * Math.PI * eta) / (1 - Math.exp(-2 * Math.PI * eta));
  return Fz * p * E * (QB - T) ** 2;
}
const BMAX = (() => { let m = 0; for (let i = 1; i < 400; i++) m = Math.max(m, betaN((QB * i) / 400)); return m; })();
const ST_W = [
  { n: "중성자의 운명", t0: 0, d: H`원자핵 밖의 중성자는 평균 <b>878초</b>(반감기 약 10분) 만에 붕괴한다: $n \to p + e^- + \bar\nu_e$. 중성자가 양성자보다 1.29 MeV 무겁기 때문이다. 이 일을 하는 것이 <b>약한 힘</b>이다.` },
  { n: "d → u + W⁻", t0: 8, d: H`쿼크 하나가 <b>맛깔을 바꾼다</b>: 아래 쿼크가 위 쿼크로 바뀌며 $W^-$ 보손을 낸다($d \to u + W^-$). 전하는 $-\tfrac13 = +\tfrac23 + (-1)$ 로 보존된다. 맛깔을 바꿀 수 있는 힘은 약한 힘뿐이다.` },
  { n: "W⁻ → 전자 + 반중성미자", t0: 17, d: H`W 보손은 80 GeV — 붕괴에 쓸 수 있는 에너지(0.78 MeV)의 10만 배이다. 불확정성 원리가 허락하는 약 $10^{-26}$ s 동안만 있는 <b>가상 입자</b>로, 곧 <b>전자</b>와 <b>반전자 중성미자</b>가 된다.` },
  { n: "남는 것: 양성자", t0: 26, d: H`결과는 양성자, 전자, 반중성미자. 전자의 에너지는 늘 다르다(그래프) — 1930년 파울리는 에너지 보존을 지키려고 보이지 않는 입자 <b>중성미자</b>를 예언했고, 1956년 원자로 곁에서 발견되었다.` },
  { n: "파인만 도형", t0: 36, d: H`위로 갈수록 나중이다. 선은 입자, 꼭짓점은 입자가 생기고 사라지는 곳. 왼쪽은 베타 붕괴(W 교환), 오른쪽은 두 전자가 <b>광자</b>를 주고받아 밀어내는 전자기력(QED). 꼭짓점마다 결합 세기 $g$ 또는 $e$ 가 붙는다.` },
  { n: "약한 힘이 약한 까닭", t0: 46, d: H`약한 힘의 결합 세기 $g \approx 0.65$ 는 전자기력의 $e \approx 0.31$ 보다 오히려 크다. 약해 보이는 까닭은 <b>W·Z가 무겁기</b> 때문이다. 에너지가 W 질량(80 GeV)에 가까워지면 두 힘의 세기가 비슷해진다 — <b>전기약력 통일</b>(글래쇼·와인버그·살람, 1979 노벨상).` }];
const CAM_W = [[v3(0, 0, 0), 15, -Math.PI / 2, 1.3], [v3(0.8, 0.4, 0), 12, -Math.PI / 2 - 0.25, 1.25], [v3(2, 1, 0), 17, -Math.PI / 2 - 0.1, 1.25], [v3(1, 0, 0), 22, -Math.PI / 2, 1.3], [v3(0, 0, 0), 24, -Math.PI / 2, Math.PI / 2], [v3(0, 0, 0), 24, -Math.PI / 2 - 0.2, 1.4]];
const DE = v3(0.82, 0.5, -0.28).normalize(), DN = v3(0.35, -0.85, 0.4).normalize(), DP = DE.add(DN).scale(-1).normalize();
function buildWeak() {
  sweep(); setGlow(); for (const k in WK) delete WK[k];
  WK.shell = ball(3.4, V.Zero(), shellMat("#8fb0d8", 0.16, "#cfe0ff"), null, 44); noGlow(WK.shell);
  WK.shell.isPickable = true; WK.shell.metadata = { info: H`<b>중성자 → 양성자</b> — 쿼크 하나의 맛깔이 바뀌면 핵자 전체가 바뀐다. 다른 두 쿼크는 구경꾼이다.` };
  WK.q = [["u", 0], ["d", 1], ["d", 2]].map(([f, ci]) => new Quark(f, false, V.Zero(), 0.55, { ci }));
  WK.g = [0, 1, 2].map(() => new Gluon(0.03, 90));
  WK.lab = tag("중성자 (udd)", () => (TL.t < 36 ? WK.cen.add(v3(0, 2.2, 0)) : null), "big"); WK.cen = V.Zero();
  // W 보손: 무겁고 짧게 사는 보라색 덩어리 + 꼬불선
  WK.W = ball(1.0, V.Zero(), emat("#c77dff"), partInfo("W")); WK.Wh = ball(1.5, V.Zero(), emat("#c77dff", 0.12)); WK.Wh.material.alphaMode = B.Engine.ALPHA_ADD; noGlow(WK.Wh);
  WK.Wline = new Gluon(0.05, 90); WK.Wline.mat.emissiveColor = C3.FromHexString("#c77dff");
  WK.Wtag = tag(H`$W^-$ (가상, 80 GeV)`, () => (WK.wOn ? WK.W.position.add(v3(0, 0.9, 0)) : null), "k");
  WK.e = ball(0.42, V.Zero(), emat("#5fd0ff"), partInfo("e")); WK.nu = ball(0.36, V.Zero(), emat("#8fe9c8"), partInfo("ve", true));
  WK.nur = B.MeshBuilder.CreateTorus("nr", { diameter: 0.6, thickness: 0.05, tessellation: 32 }, scene); WK.nur.material = emat("#ffffff"); WK.nur.isPickable = false;
  WK.eTag = tag(H`전자 $e^-$`, () => (WK.leptons ? WK.e.position.add(v3(0, 0.6, 0)) : null), ""); WK.nTag = tag(H`반중성미자 $\bar\nu_e$`, () => (WK.leptons ? WK.nu.position.add(v3(0, 0.6, 0)) : null), "");
  WK.trail = [["#5fd0ff", 0.03], ["#8fe9c8", 0.025]].map(([c, r]) => { const m = B.MeshBuilder.CreateCylinder("tr", { height: 1, diameter: 2 * r, tessellation: 10 }, scene); m.material = emat(c, 0.45); m.isPickable = false; noGlow(m); return m; });
  // 파인만 도형 (xy 평면, 위로 갈수록 나중)
  WK.fd = []; const fl = (a, b, hex, r = 0.07) => { const m = wire([a, b], r, emat(hex)); WK.fd.push(m); return m; };
  const arrow = (a, b, hex) => { const d = b.subtract(a), m = B.MeshBuilder.CreateCylinder("ah", { height: 0.5, diameterTop: 0, diameterBottom: 0.36, tessellation: 16 }, scene); orient(m, d); m.position.copyFrom(V.Center(a, b)); m.material = emat(hex); m.isPickable = false; WK.fd.push(m); };
  const X0 = -6, v1 = v3(X0, -1, 0), v2 = v3(X0 + 3, 2, 0);
  fl(v3(X0 - 1.5, -5, 0), v1, PART.d.col); arrow(v3(X0 - 1.5, -5, 0), v1, PART.d.col); fl(v1, v3(X0 - 1.5, 5, 0), PART.u.col); arrow(v1, v3(X0 - 1.5, 5, 0), PART.u.col);
  fl(v2, v3(X0 + 2, 5, 0), "#5fd0ff"); arrow(v2, v3(X0 + 2, 5, 0), "#5fd0ff"); fl(v2, v3(X0 + 5, 5, 0), "#8fe9c8"); arrow(v3(X0 + 5, 5, 0), v2, "#8fe9c8");
  WK.fW = new Gluon(0.06, 120); WK.fW.mat.emissiveColor = C3.FromHexString("#c77dff");
  const Q0 = 4.5, w1 = v3(Q0, 0, 0), w2 = v3(Q0 + 3.5, 0, 0);
  fl(v3(Q0 - 1, -5, 0), w1, "#5fd0ff"); arrow(v3(Q0 - 1, -5, 0), w1, "#5fd0ff"); fl(w1, v3(Q0 - 1, 5, 0), "#5fd0ff"); arrow(w1, v3(Q0 - 1, 5, 0), "#5fd0ff");
  fl(v3(Q0 + 4.5, -5, 0), w2, "#5fd0ff"); arrow(v3(Q0 + 4.5, -5, 0), w2, "#5fd0ff"); fl(w2, v3(Q0 + 4.5, 5, 0), "#5fd0ff"); arrow(w2, v3(Q0 + 4.5, 5, 0), "#5fd0ff");
  WK.fG = new Pho(3.5, 0.3, 0.06, 160);
  WK.fv = [v1, v2, w1, w2]; WK.fW1 = v1; WK.fW2 = v2; WK.fG1 = w1; WK.fG2 = w2;
  WK.fdots = WK.fv.map((p) => ball(0.34, p, emat("#ffffff")));
  const ft = (h, p) => tag(h, () => (TL.t >= 36.3 ? p : null), "");
  WK.ftags = [ft("$d$", v3(X0 - 1.9, -5, 0)), ft("$u$", v3(X0 - 1.9, 5.2, 0)), ft("$W^-$", v3(X0 + 0.9, 1.4, 0)), ft("$e^-$", v3(X0 + 2, 5.6, 0)), ft(H`$\bar\nu_e$`, v3(X0 + 5.2, 5.6, 0)),
    ft("$e^-$", v3(Q0 - 1.2, -5.5, 0)), ft("$e^-$", v3(Q0 + 4.7, -5.5, 0)), ft(H`$\gamma$`, v3(Q0 + 1.75, 0.8, 0)), ft("베타 붕괴 (약한 힘)", v3(X0 + 1.2, -6.4, 0)), ft("전자기력 (QED)", v3(Q0 + 1.75, -6.4, 0)),
    ft("시간 ↑", v3(-11, 4, 0)), ft("$g$", v1.add(v3(-0.6, -0.5, 0))), ft("$g$", v2.add(v3(0.6, -0.4, 0))), ft("$e$", w1.add(v3(-0.5, -0.5, 0))), ft("$e$", w2.add(v3(0.5, -0.5, 0)))];
}
function updWeak(t, dt) {
  WT += dt;
  const fd = t >= 36, main = !fd;
  // 반응 단계
  const emit = smooth(9.5, 11.5, t), wfly = smooth(11.5, 17, t), dec = smooth(17.5, 18.5, t), out = Math.max(0, t - 18.3), rec = smooth(18.3, 34, t);
  WK.cen = DP.scale(1.6 * rec); const C = WK.cen;
  WK.shell.setEnabled(main); WK.shell.position.copyFrom(C);
  const isP = t >= 10.5; if (WK.shell.material._isP !== isP) { WK.shell.material._isP = isP; WK.shell.material.diffuseColor = C3.FromHexString(isP ? "#ff7a6a" : "#8fb0d8"); WK.shell.material.emissiveFresnelParameters.leftColor = C3.FromHexString(isP ? "#ffb0a0" : "#cfe0ff"); }
  WK.lab.el.textContent = isP ? "양성자 (uud)" : "중성자 (udd)";
  const qp = [0, 1, 2].map((j) => { const a = WT * (0.7 + 0.15 * j) + j * 2.09, b = WT * 0.5 + j; return C.add(v3(Math.cos(a) * 0.85, Math.sin(b) * 0.6, Math.sin(a) * 0.85)); });
  WK.q.forEach((q, j) => { q.show(main); if (main) q.setPos(qp[j]); });
  WK.q[2].setFlavor(t >= 10.5 ? "u" : "d"); if (t >= 9 && t < 12) { const k = smooth(9.5, 11.5, t); WK.q[2].scale(1 + 0.6 * Math.sin(Math.PI * k)); } else WK.q[2].scale(1);
  [[0, 1], [1, 2], [0, 2]].forEach(([a, b], k) => (main ? WK.g[k].place(qp[a], qp[b], WT * 6 + k, 0.1, null, 0.6) : WK.g[k].hide()));
  // W
  WK.wOn = main && emit > 0.05 && dec < 0.95;
  const Wp = qp[2].add(DE.add(DN).normalize().scale(0.3 + 2.4 * wfly));
  WK.W.setEnabled(WK.wOn); WK.Wh.setEnabled(WK.wOn);
  if (WK.wOn) { const s = (emit) * (1 - dec); WK.W.position.copyFrom(Wp); WK.Wh.position.copyFrom(Wp); WK.W.scaling.setAll(Math.max(0.01, s)); WK.Wh.scaling.setAll(Math.max(0.01, s * (1 + 0.15 * Math.sin(WT * 12)))); WK.Wline.place(qp[2], Wp, WT * 9, 0.18, null, 0.9); } else WK.Wline.hide();
  // 렙톤
  WK.leptons = main && dec > 0.5; const W0 = qp[2].add(DE.add(DN).normalize().scale(2.7));
  WK.e.setEnabled(WK.leptons); WK.nu.setEnabled(WK.leptons); WK.nur.setEnabled(WK.leptons);
  if (WK.leptons) { WK.e.position.copyFrom(W0.add(DE.scale(out * 1.6))); WK.nu.position.copyFrom(W0.add(DN.scale(out * 2.2))); WK.nur.position.copyFrom(WK.nu.position); WK.nur.rotation.x = WT * 2; }
  WK.trail.forEach((m, j) => { const P = j ? WK.nu.position : WK.e.position, d = P.subtract(W0), L = d.length(); const on = WK.leptons && L > 0.05 && t < 26; m.setEnabled(on); if (on) { orient(m, d); m.position.copyFrom(V.Center(W0, P)); m.scaling.y = L; } });
  // 파인만 도형
  WK.fd.forEach((m) => m.setEnabled(fd)); WK.fdots.forEach((m) => m.setEnabled(fd));
  if (fd) { WK.fW.place(WK.fW1, WK.fW2, WT * 5, 0.25, 9, 1); WK.fG.place(WK.fG2, v3(1, 0, 0), 600, 1); } else { WK.fW.hide(); WK.fG.hide(); }
}
function graphWeak(t, i) {
  const cv = $("graph"); if (!cv) return; const F = "'Noto Sans KR', sans-serif";
  const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  if (i <= 4) {
    const L = 64, R = W - 16, T = 76, Bm = Hh - 60, A = axes(g, W, Hh, L, R, T, Bm, 0, 0.8, 0, 1.1, [[0, "0"], [0.2, "0.2"], [0.4, "0.4"], [0.6, "0.6"], [0.8, "0.8"]], [[0, "0"], [0.5, "0.5"], [1, "1"]], "전자의 운동 에너지 (MeV)", null);
    g.fillStyle = "rgba(95,208,255,.18)"; g.beginPath(); g.moveTo(A.X(0), A.Y(0)); for (let k = 0; k <= 200; k++) { const T2 = (QB * k) / 200; g.lineTo(A.X(T2), A.Y(betaN(T2) / BMAX)); } g.lineTo(A.X(QB), A.Y(0)); g.fill();
    curve(g, (T2) => betaN(T2) / BMAX, 0.0005, QB, A.X, A.Y, "#5fd0ff", 4);
    g.strokeStyle = "#ffd24a"; g.lineWidth = 3; g.beginPath(); g.moveTo(A.X(QB), A.Y(0)); g.lineTo(A.X(QB), A.Y(1.0)); g.stroke(); g.fillStyle = "#ffd24a"; g.font = `16px ${F}`; g.fillText("중성미자가", A.X(QB) - 90, A.Y(1.0) - 26); g.fillText("없다면 여기만", A.X(QB) - 104, A.Y(1.0) - 6);
    g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("베타 붕괴 전자의 에너지 분포", 14, 28);
    g.font = `17px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("최대 0.782 MeV — 나머지는 중성미자가 가져간다", 14, 56);
    return;
  }
  const L = 70, R = W - 16, T = 76, Bm = Hh - 60, lx = (q) => Math.log10(q);
  const A = axes(g, W, Hh, L, R, T, Bm, -3, 3, -12, 0, [[-3, "1 MeV"], [-1, "0.1 GeV"], [0, "1 GeV"], [2, "100"], [3, "1 TeV"]], [[0, "1"], [-3, "10⁻³"], [-6, "10⁻⁶"], [-9, "10⁻⁹"], [-12, "10⁻¹²"]], "에너지 (GeV, 로그 눈금)", null);
  const aw = 0.0339, ae = (x) => Math.log10(1 / (137.036 - 4.3 * Math.max(0, x + 0.3)));
  curve(g, ae, -3, 3, A.X, A.Y, "#ffe680", 4);
  curve(g, (x) => { const Q = Math.pow(10, x); return Math.log10(aw * Q * Q / (Q * Q + MW * MW)); }, -3, 3, A.X, A.Y, "#c77dff", 4);
  g.strokeStyle = "rgba(255,255,255,.35)"; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(A.X(lx(MW)), T); g.lineTo(A.X(lx(MW)), Bm); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#a9b9cc"; g.font = `16px ${F}`; g.fillText("W 질량", A.X(lx(MW)) - 64, T + 18);
  g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("유효 세기 (로그 눈금)", 14, 28);
  g.font = `17px ${F}`; g.fillStyle = "#ffe680"; g.fillText("━ 전자기력 α", 14, 56); g.fillStyle = "#c77dff"; g.fillText("━ 약한 힘 αw·Q²/(Q²+M_W²)", 150, 56);
}
