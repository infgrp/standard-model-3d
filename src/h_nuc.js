
// ═════════════════════════ ⑤ 원자핵과 원자 ═════════════════════════
const NU = {};
const NR0 = 0.95;                                   // 그림 속 핵자 반지름 (1 = 1 fm 쯤)
const VMT = (r) => (1438.72 * Math.exp(-3.11 * r) - 626.885 * Math.exp(-1.55 * r)) / r;   // 핵력 (말플리트–티욘 퍼텐셜, MeV)
const VCO = (r) => 1.44 / r;                        // 두 양성자의 쿨롱 퍼텐셜 (MeV, r: fm)
const SEMF = (A) => { const Z = A / (1.98 + 0.0155 * Math.pow(A, 2 / 3)); return (15.75 * A - 17.8 * Math.pow(A, 2 / 3) - 0.711 * Z * (Z - 1) / Math.cbrt(A) - 23.7 * (A - 2 * Z) ** 2 / A) / A; };
const BEA = [[2, 1.112, "²H"], [3, 2.573, "³He"], [4, 7.074, "⁴He"], [6, 5.332, "⁶Li"], [12, 7.680, "¹²C"], [16, 7.976, "¹⁶O"], [56, 8.790, "⁵⁶Fe"], [62, 8.795, "⁶²Ni"], [120, 8.505, "¹²⁰Sn"], [208, 7.868, "²⁰⁸Pb"], [238, 7.570, "²³⁸U"]];
const ST_N = [
  { n: "핵자 사이의 힘", t0: 0, d: H`양성자와 중성자는 둘 다 <b>흰색</b>인데 어떻게 서로 붙을까? 핵자는 <b>파이온</b>(쿼크+반쿼크)을 주고받는다. 중성자($udd$)가 $\pi^-$($d\bar u$)를 내보내면 양성자($uud$)가 되고, 받은 양성자는 중성자가 된다. 쿼크 사이 강한 힘의 ‘남은 힘’이다.` },
  { n: "핵력의 도달 거리", t0: 9, d: H`주고받는 입자가 무거울수록 힘은 가까이에만 미친다. 유카와(1935): 도달 거리 $\lambda = \hbar/(m_\pi c) \approx 1.4$ fm. 그래프: 핵력은 1 fm 에서 쿨롱 힘보다 약 <b>50배</b> 세지만 3 fm 만 가도 거의 사라진다. 아주 가까우면 오히려 밀어낸다(딱딱한 속).` },
  { n: "중수소: 첫 원자핵", t0: 18, d: H`양성자 하나와 중성자 하나가 붙으면 <b>중수소 원자핵</b>(듀테론). 붙으면서 <b>2.22 MeV</b>의 감마선을 내놓고, 그만큼 질량이 줄어든다: $m_p + m_n - m_d = 2.22\ \text{MeV}/c^2$. 우주 초기 약 3분, 빅뱅 핵합성이 이렇게 시작되었다.` },
  { n: "헬륨-4", t0: 27, d: H`양성자 2개와 중성자 2개는 아주 단단한 <b>헬륨-4</b> 원자핵(α 입자). 결합 에너지 28.3 MeV, 핵자 하나에 7.07 MeV. 태양은 1초에 약 6억 톤의 수소를 헬륨으로 바꾸며, 줄어든 질량 약 400만 톤이 햇빛이 된다.` },
  { n: "원자가 되다", t0: 36, d: H`원자핵의 + 전하가 <b>광자</b>를 주고받으며 전자 둘을 붙잡는다(전자기력). 전자는 정해진 길이 아니라 확률 구름(1s 오비탈)으로 머문다. 원자의 크기를 정하는 것은 이 전자 구름이고, 화학은 이 구름끼리의 일이다.` },
  { n: "결합 에너지 곡선", t0: 46, d: H`핵자 하나당 결합 에너지는 <b>철·니켈</b> 근처에서 가장 크다. 가벼운 핵은 합쳐질 때(핵융합: 태양), 무거운 핵은 쪼개질 때(핵분열: 원자력 발전) 에너지가 나온다. 별은 철까지 만들고, 그보다 무거운 원소는 초신성과 중성자별 충돌에서 생긴다.` }];
const CAM_N = [[v3(0, 0, 0), 11, -Math.PI / 2, 1.3], [v3(0, 0, 0), 12, -Math.PI / 2 - 0.3, 1.2], [v3(0, 0, 0), 10, -Math.PI / 2 + 0.2, 1.3], [v3(0, 0, 0), 10, -Math.PI / 2 - 0.4, 1.15], [v3(0, 0, 0), 48, -Math.PI / 2 - 0.2, 1.25], [v3(0, 0, 0), 13, -Math.PI / 2, 1.3]];
function nucleon(isP, pos) {   // 핵자 하나: 반투명 공 + 쿼크 셋
  const shell = ball(2 * NR0, pos, shellMat(isP ? "#ff7a6a" : "#8fb0d8", 0.35, isP ? "#ffb0a0" : "#cfe0ff"), null, 40); noGlow(shell);
  const q = (isP ? ["u", "u", "d"] : ["u", "d", "d"]).map((f, j) => new Quark(f, false, pos, 0.3, { ci: j, noTag: true }));
  const o = { shell, q, isP, p: pos.clone(), lab: null };
  o.lab = tag(isP ? "양성자" : "중성자", () => (o.on && !(TL.t > 36.5 && TL.t < 46) ? o.p.add(v3(0, NR0 + 0.4, 0)) : null), "");
  o.set = (P, k = 1, alpha = 1) => { o.p.copyFrom(P); shell.position.copyFrom(P); shell.scaling.setAll(k); shell.material.alpha = 0.35 * alpha;
    q.forEach((qq, j) => { const a = WT * (0.9 + 0.2 * j) + j * 2.09 + P.x, b = WT * 0.7 + j; qq.setPos(P.add(v3(Math.cos(a) * 0.45, Math.sin(b) * 0.4, Math.sin(a) * 0.45).scale(k))); qq.scale(k); }); };
  o.show = (on) => { o.on = on; shell.setEnabled(on); q.forEach((qq) => qq.show(on)); };
  o.become = (P) => { o.isP = P; o.lab.el.textContent = P ? "양성자" : "중성자"; shell.material.emissiveFresnelParameters.leftColor = C3.FromHexString(P ? "#ffb0a0" : "#cfe0ff"); shell.material.diffuseColor = C3.FromHexString(P ? "#ff7a6a" : "#8fb0d8"); q[1].setFlavor(P ? "u" : "d"); };
  shell.isPickable = true; shell.metadata = { info: isP ? H`<b>양성자</b> $uud$ — 전하 +1, 938.27 MeV.` : H`<b>중성자</b> $udd$ — 전하 0, 939.57 MeV.` };
  return o;
}
function buildNuc() {
  sweep(); setGlow(); for (const k in NU) delete NU[k];
  NU.n = [nucleon(true, v3(-1.1, 0, 0)), nucleon(false, v3(1.1, 0, 0)), nucleon(true, v3(0, 1.6, 0.6)), nucleon(false, v3(0, -0.4, 1.6))];
  // 파이온: 쿼크 + 반쿼크
  NU.pq = new Quark("d", false, V.Zero(), 0.3, { ci: 0 }); NU.pa = new Quark("u", true, V.Zero(), 0.3, { ci: 0 }); NU.pg = new Gluon(0.02, 60);
  NU.pTag = tag("", () => (NU.pOn ? NU.pq.p.add(v3(0, 0.7, 0)) : null), "hot");
  NU.range = ball(2 * 1.41, V.Zero(), emat("#7fe7ff", 0.08), null, 40); NU.range.material.alphaMode = B.Engine.ALPHA_ADD; noGlow(NU.range);
  NU.rTag = tag(H`도달 거리 $\hbar/m_\pi c \approx 1.4$ fm`, () => (TL.t >= 9 && TL.t < 18 ? v3(0, -1.9, 0) : null), "val");
  NU.gam = new Pho(1.6, 0.22, 0.05); NU.gTag = tag(H`감마선 $\gamma$ 2.22 MeV`, () => (NU.gOn ? NU.gPos : null), "hot");
  // 전자 구름 (헬륨 1s)
  const N = 5000, P = new Float32Array(N * 3), Cc = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const r = -5.2 * Math.log(Math.max(1e-6, hsh(i, 1) * hsh(i, 2) * hsh(i, 3))), z = hsh(i, 4) * 2 - 1, a = hsh(i, 5) * 2 * Math.PI, w = Math.sqrt(1 - z * z);
    P.set([r * w * Math.cos(a), r * z, r * w * Math.sin(a)], i * 3); Cc.set([0.35, 0.72, 1, 0.55], i * 4); }
  NU.cloud = pts(P, Cc, 0.42, 0.9);
  NU.e = [ball(0.6, V.Zero(), emat("#5fd0ff"), partInfo("e")), ball(0.6, V.Zero(), emat("#5fd0ff"), partInfo("e"))];
  NU.eTag = tag(H`전자 $e^-$ (스핀 ↑, ↓)`, () => (TL.t >= 37 && TL.t < 46 ? NU.e[0].position.add(v3(0, 1, 0)) : null), "");
  NU.vp = [new Pho(3, 0.35, 0.05), new Pho(3, 0.35, 0.05)];
  NU.bTag = tag("", () => (TL.t >= 18 && TL.t < 36 ? v3(0, -2.6, 0) : null), "val");
}
function updNuc(t, dt) {
  WT += dt;
  const nOn = [true, true, t >= 27, t >= 27];
  // 자리: 0~18 s 두 핵자는 조금 떨어져, 중수소에서 붙고, 헬륨에서 넷
  const gap = t < 18 ? 1.25 + 0.08 * Math.sin(WT * 1.3) : lerp(1.25, 0.82, smooth(19, 21.5, t));
  const He = smooth(27.3, 30, t), pos = [v3(-gap, 0, 0), v3(gap, 0, 0), v3(0, 1.35, 0.55), v3(0, -0.35, 1.35)];
  const tet = [v3(-0.82, -0.47, -0.33), v3(0.82, -0.47, -0.33), v3(0, 0.95, -0.33), v3(0, 0, 1.0)];
  const atk = smooth(36.3, 38.5, t) * (1 - smooth(45.3, 46.3, t)), shrink = lerp(1, 0.28, atk);
  NU.n.forEach((o, j) => { o.show(nOn[j]); if (!nOn[j]) return;
    let P = j < 2 ? V.Lerp(pos[j], tet[j], He) : V.Lerp(pos[j].scale(3), tet[j], He); P = P.scale(shrink);
    o.set(P, shrink); });
  // 파이온 교환 (0~18 s): 주기마다 중성자 → 양성자 쪽으로, 정체가 맞바뀐다
  const per = 3.0, cyc = Math.floor(t / per), f = (t / per) % 1, ex = t < 18;
  const from = cyc % 2 ? 0 : 1, to = 1 - from;
  const nIsP = (k) => { const flips = Math.min(cyc + (f > 0.72 ? 1 : 0), 6); return k === 0 ? (flips % 2 === 0) : (flips % 2 === 1); };
  if (ex) { [0, 1].forEach((k) => { if (NU.n[k].isP !== nIsP(k)) NU.n[k].become(nIsP(k)); }); }
  else { if (!NU.n[0].isP) NU.n[0].become(true); if (NU.n[1].isP) NU.n[1].become(false); }
  NU.pOn = ex && f > 0.18 && f < 0.72;
  if (NU.pOn) { const A = NU.n[from].p, Bp = NU.n[to].p, k = smooth(0.18, 0.72, f), c = V.Lerp(A, Bp, k).add(v3(0, 0.55 * Math.sin(Math.PI * k), 0));
    const fromP = NU.n[from].isP; NU.pq.setFlavor(fromP ? "u" : "d"); NU.pa.setFlavor(fromP ? "d" : "u");
    NU.pTag.el.innerHTML = fromP ? H`$\pi^+$` : H`$\pi^-$`;
    NU.pq.setPos(c.add(v3(-0.22, 0, 0))); NU.pa.setPos(c.add(v3(0.22, 0, 0))); NU.pg.place(NU.pq.p, NU.pa.p, WT * 8, 0.06, 3, 0.8); }
  NU.pq.show(NU.pOn); NU.pa.show(NU.pOn); if (!NU.pOn) NU.pg.hide();
  NU.range.setEnabled(t >= 9 && t < 18); NU.range.position.copyFrom(NU.n[0].p); NU.range.scaling.setAll(1 + 0.03 * Math.sin(WT * 3));
  // 감마선: 중수소가 될 때(약 21 s)와 헬륨이 될 때(약 29.5 s)
  const g1 = t - 21.3, g2 = t - 29.6, gg = g1 > 0 && g1 < 2.4 ? g1 : g2 > 0 && g2 < 2.4 ? g2 : -1;
  NU.gOn = gg >= 0; if (NU.gOn) { const d = v3(0.6, 0.75, -0.3).normalize(); NU.gPos = d.scale(1.2 + 5 * gg); NU.gam.place(NU.gPos, d, 300); NU.gTag.el.innerHTML = g2 > 0 && g2 < 2.4 ? H`감마선 (결합 에너지 28.3 MeV 를 나누어 낸다)` : H`감마선 $\gamma$ 2.22 MeV`; } else NU.gam.hide();
  if (t >= 18 && t < 36) NU.bTag.el.innerHTML = t < 27 ? H`결합 에너지 2.22 MeV · 핵자당 1.11 MeV` : H`결합 에너지 28.3 MeV · 핵자당 7.07 MeV`;
  // 원자: 전자 구름과 광자
  const at = smooth(36.3, 38.5, t) * (1 - smooth(45.3, 46.3, t)); NU.cloud.setEnabled(at > 0.01); NU.cloud.material.setFloat("alpha", 0.9 * at);
  NU.e.forEach((e, j) => { const on = at > 0.3 && t < 46; e.setEnabled(on); if (on) { const a = WT * 0.9 + j * Math.PI, b = WT * 0.6 + j; e.position.set(9 * Math.cos(a) * Math.cos(b), 9 * Math.sin(b) * 0.7, 9 * Math.sin(a) * Math.cos(b)); } });
  NU.vp.forEach((p, j) => { const ph = (WT * 0.8 + j * 0.5) % 1; if (at > 0.3 && t < 46 && ph < 0.6) { const e = NU.e[j].position, d = e.scale(-1).normalize(), L = e.length(); p.len = L * 0.5; p.place(e.add(d.scale(L * lerp(0.3, 1, ph / 0.6))), d, 560, 1.4); } else p.hide(); });
  if (t >= 46) { NU.n.forEach((o) => o.show(true)); }
}
function graphNuc(t, i) {
  const cv = $("graph"); if (!cv) return; const F = "'Noto Sans KR', sans-serif";
  const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  if (i <= 1) {
    const L = 76, R = W - 16, T = 76, Bm = Hh - 60, A = axes(g, W, Hh, L, R, T, Bm, 0, 3, -100, 100, [[0, "0"], [1, "1"], [2, "2"], [3, "3"]], [[-100, "−100"], [-50, "−50"], [0, "0"], [50, "50"], [100, "100"]], "핵자 사이 거리 r (fm)", 0);
    g.save(); g.beginPath(); g.rect(L, T, R - L, Bm - T); g.clip();
    curve(g, VMT, 0.3, 3, A.X, A.Y, "#ff9a5a", 4); curve(g, VCO, 0.3, 3, A.X, A.Y, "#7fe7ff", 3); g.restore();
    g.strokeStyle = "rgba(255,255,255,.35)"; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(A.X(1.41), T); g.lineTo(A.X(1.41), Bm); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#a9b9cc"; g.font = `16px ${F}`; g.fillText("1.4 fm", A.X(1.41) + 5, T + 18);
    g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("두 핵자 사이의 퍼텐셜 에너지 (MeV)", 14, 28);
    g.font = `17px ${F}`; g.fillStyle = "#ff9a5a"; g.fillText("━ 핵력 (말플리트–티욘 모형)", 14, 56); g.fillStyle = "#7fe7ff"; g.fillText("━ 두 양성자의 전기력", 262, 56);
    return;
  }
  const L = 64, R = W - 16, T = 76, Bm = Hh - 60, A = axes(g, W, Hh, L, R, T, Bm, 0, 240, 0, 9.5, [[0, "0"], [60, "60"], [120, "120"], [180, "180"], [240, "240"]], [[0, "0"], [2, "2"], [4, "4"], [6, "6"], [8, "8"]], "질량수 A", null);
  curve(g, SEMF, 6, 240, A.X, A.Y, "rgba(255,210,74,.75)", 3, 240);
  for (const [a, b, nm] of BEA) { const hl = (i === 2 && a === 2) || (i === 3 && a === 4) || (i === 5 && (a === 56 || a === 62)) || (i === 4 && a === 4);
    g.fillStyle = hl ? "#ffffff" : "#ff9a5a"; g.beginPath(); g.arc(A.X(a), A.Y(b), hl ? 8 : 5, 0, 2 * Math.PI); g.fill();
    g.font = `${hl ? "bold " : ""}16px ${F}`; g.fillStyle = hl ? "#fff" : "#a9b9cc"; g.fillText(nm, A.X(a) + 7, A.Y(b) + (a === 62 ? 16 : a === 3 ? 14 : -7)); }
  if (i === 5) { g.font = `17px ${F}`; g.fillStyle = "#7fe7ff"; g.fillText("← 핵융합", A.X(10), A.Y(4.5)); g.fillText("핵분열 →", A.X(150), A.Y(6.6)); }
  g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("핵자 하나당 결합 에너지 (MeV)", 14, 28);
  g.font = `17px ${F}`; g.fillStyle = "#ffd24a"; g.fillText("━ 액체 방울 모형", 14, 56); g.fillStyle = "#ff9a5a"; g.fillText("● 측정값", 170, 56);
}
