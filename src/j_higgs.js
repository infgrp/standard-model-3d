
// ═════════════════════════ ⑦ 힉스 메커니즘 ═════════════════════════
const HG = {};
const VEV = 246.22;                                  // 힉스 장의 진공 기댓값 (GeV)
const HR0 = 4, HA = 0.012, HB = 32 * HA;             // 그림 속 골짜기 반지름, 퍼텐셜 계수
const hatY = (r, k) => { const y = HA * r ** 4 + (0.1 * (1 - k) - HB * k) * r * r; return y > 0 ? 5 * Math.tanh(y / 5) : y; };   // 높은 가장자리는 눌러 그린다   // k = 0: 뜨거운 우주(그릇), 1: 지금(멕시코 모자)
const TH0 = 0.75;                                    // 공이 굴러갈 방향(무작위로 골라진 진공)
const ST_H = [
  { n: "뜨거운 초기 우주", t0: 0, d: H`힉스 장 $\phi$ 의 퍼텐셜 에너지 $V(\phi)$ 를 그렸다. 가로 두 방향은 장의 값(복소수), 높이는 에너지. 빅뱅 직후 아주 뜨거울 때는 <b>그릇 모양</b>이라 장의 값이 0인 가운데가 가장 낮다 — 이때는 모든 기본 입자의 질량이 0이었다.` },
  { n: "대칭이 깨진다", t0: 9, d: H`우주가 식으면(빅뱅 뒤 약 $10^{-12}$ s, 온도 약 $10^{15}$ K) 퍼텐셜이 <b>멕시코 모자</b> 모양으로 바뀐다. 가운데는 꼭대기가 되고, 장은 둘레의 골짜기 어딘가로 굴러 내려간다. 모든 방향이 똑같은데 하나가 골라졌다 — <b>자발적 대칭 깨짐</b>. 지금도 온 우주에서 $\langle\phi\rangle = v/\sqrt2$, $v = 246$ GeV.` },
  { n: "두 가지 흔들림", t0: 18, d: H`골짜기를 <b>따라</b> 도는 흔들림은 에너지가 들지 않는다(질량 0인 골드스톤 보손). 이 셋은 W⁺, W⁻, Z 에게 먹혀 세 번째 편광이 되고, W·Z는 질량을 얻는다. 골짜기를 <b>가로질러</b> 오르내리는 흔들림은 에너지가 든다 — 이것이 <b>힉스 보손</b>(125 GeV)이다.` },
  { n: "질량이 생기는 방식", t0: 28, d: H`공간을 채운 힉스 장(점들)과 얼마나 세게 상호작용하느냐가 질량이다. <b>광자</b>는 상호작용하지 않아 빛의 속력으로, <b>전자</b>는 약하게, <b>꼭대기 쿼크</b>는 아주 세게 상호작용해 무겁다. (같은 운동량으로 출발시켰을 때의 빠르기 차이를 과장해 그렸다.)` },
  { n: "질량 = 결합 세기", t0: 38, d: H`페르미온의 질량은 힉스와의 결합 세기(유카와 결합) $y_f$ 에 정비례한다: $m_f = y_f v/\sqrt2$. 꼭대기 쿼크는 $y_t \approx 0.99$ 로 거의 1, 전자는 $3\times10^{-6}$. 그래프에서 모든 입자가 한 직선 위에 놓인다 — LHC가 실제로 재어 확인한 사실이다.` },
  { n: "힉스 보손의 발견", t0: 48, d: H`힉스 장을 세게 두드리면 물결이 인다 — <b>힉스 보손</b>. 약 $10^{-22}$ s 만에 붕괴하며, 드물게 광자 두 개가 된다. 2012년 7월 4일 CERN의 ATLAS와 CMS가 두 광자의 질량 분포에서 125 GeV 의 봉우리를 찾았다(2013 노벨상: 힉스, 앙글레르).` }];
const CAM_H = [[v3(0, 0, 0), 22, -Math.PI / 2 - 0.4, 1.05], [v3(0, -1, 0), 22, -Math.PI / 2 - 0.2, 0.95], [v3(0, -1.5, 0), 19, -Math.PI / 2 + 0.5, 0.85], [v3(0, 0, 0), 26, -Math.PI / 2, 1.45], [v3(0, 0, 0), 26, -Math.PI / 2, 1.45], [v3(0, 0, 0), 24, -Math.PI / 2 - 0.35, 1.1]];
const hatK = (t) => smooth(9.3, 12.5, t);
function ballRT(t) {   // 공의 자리 (r, θ)
  if (t < 12) return [0.15 * Math.sin(WT * 3.1), WT * 0.7];
  if (t < 18) { const u = t - 12; return [HR0 * (1 - Math.exp(-1.1 * u) * Math.cos(2.2 * u)), TH0]; }
  const u = t - 18; return [HR0 + (u < 5 ? 0 : 0.7 * Math.sin(5 * (u - 5)) * smooth(5, 5.6, u)), TH0 + (u < 5 ? 0.45 * u : 2.25)];
}
const FLX = 25, FLY = 11, FSP = 1.0;   // 힉스 장 격자
const RACERS = [{ k: "ga", v: 1.0, c: 0, y: 3.2, col: "#ffe680", nm: "광자 (결합 0)" }, { k: "e", v: 0.82, c: 0.25, y: 0, col: "#5fd0ff", nm: "전자 (약한 결합)" }, { k: "t", v: 0.32, c: 1, y: -3.2, col: "#ff5c9a", nm: "꼭대기 쿼크 (센 결합)" }];
function buildHiggs() {
  sweep(); setGlow(); for (const k in HG) delete HG[k];
  // 멕시코 모자 곡면
  const NR = 40, NT = 72; HG.paths = [];
  for (let i = 0; i <= NR; i++) { const r = (6.2 * i) / NR, row = []; for (let j = 0; j <= NT; j++) { const a = (2 * Math.PI * j) / NT; row.push(v3(r * Math.cos(a), hatY(r, 0), r * Math.sin(a))); } HG.paths.push(row); }
  HG.hat = B.MeshBuilder.CreateRibbon("hat", { pathArray: HG.paths, updatable: true, sideOrientation: B.Mesh.DOUBLESIDE }, scene);
  const hm = keep(new B.StandardMaterial("hm", scene)); hm.diffuseColor = C3.FromHexString("#5a4cc8"); hm.emissiveColor = C3.FromHexString("#1d1650"); hm.specularColor = new C3(0.6, 0.6, 0.8); hm.specularPower = 40; hm.alpha = 0.92; hm.backFaceCulling = false;
  HG.hat.material = hm; noGlow(HG.hat);
  HG.hat.metadata = { info: H`<b>힉스 퍼텐셜</b> $V(\phi) = -\mu^2|\phi|^2 + \lambda|\phi|^4$ — 가운데($\phi = 0$)는 대칭이지만 불안정하고, 골짜기($|\phi| = v/\sqrt2$)가 가장 낮다. $v = \mu/\sqrt\lambda = 246$ GeV.` };
  HG.grid = B.MeshBuilder.CreateRibbon("hatw", { pathArray: HG.paths, updatable: true }, scene); HG.grid.material = emat("#9f8cff", 0.18); HG.grid.material.wireframe = true; HG.grid.isPickable = false; noGlow(HG.grid);
  HG.ring = B.MeshBuilder.CreateTorus("vac", { diameter: 2 * HR0, thickness: 0.06, tessellation: 96 }, scene); HG.ring.material = emat("#ffd24a", 0.7); HG.ring.isPickable = false;
  HG.ball = ball(0.7, V.Zero(), emat("#ffd24a"), H`<b>지금 장의 값</b> — 공이 있는 자리가 우주 전체의 힉스 장의 값이다.`);
  HG.trail = []; HG.vTag = tag(H`$\langle\phi\rangle = v/\sqrt2$, $v = 246$ GeV`, () => (TL.t > 13 && TL.t < 28 ? v3(HR0 * Math.cos(TH0 + Math.PI), -2.6, HR0 * Math.sin(TH0 + Math.PI)) : null), "hot");
  HG.gTag = tag("골드스톤 방향 (W·Z 에게 먹힌다)", () => (TL.t > 18.3 && TL.t < 23 ? HG.ball.position.add(v3(0, 1.1, 0)) : null), "");
  HG.hTag = tag("힉스 보손 방향 (125 GeV)", () => (TL.t > 23.2 && TL.t < 28 ? HG.ball.position.add(v3(0, 1.1, 0)) : null), "na");
  HG.axT = [tag(H`$\mathrm{Re}\,\phi$`, () => (TL.t < 28 ? v3(7, 0.3, 0) : null), "dim"), tag(H`$\mathrm{Im}\,\phi$`, () => (TL.t < 28 ? v3(0, 0.3, 7) : null), "dim"), tag(H`$V(\phi)$`, () => (TL.t < 28 ? v3(0, 4.3, 0) : null), "dim")];
  HG.ax = [wire([v3(-6.8, 0, 0), v3(6.8, 0, 0)], 0.03, emat("#7c8ea4", 0.6)), wire([v3(0, 0, -6.8), v3(0, 0, 6.8)], 0.03, emat("#7c8ea4", 0.6)), wire([v3(0, -3.4, 0), v3(0, 4, 0)], 0.03, emat("#7c8ea4", 0.6))];
  // 힉스 장 격자 + 달리는 입자들
  const n = FLX * FLY; HG.f = new Dyn(sphereM(8), n, "#ffffff", null, instMat()); HG.fb = [];
  for (let i = 0; i < FLX; i++) for (let j = 0; j < FLY; j++) HG.fb.push(v3((i - (FLX - 1) / 2) * FSP, (j - (FLY - 1) / 2) * FSP * 0.75, 0));
  HG.f.m.metadata = { info: H`<b>힉스 장</b> — 빈 공간에도 0이 아닌 값으로 가득 차 있는 장. 점 하나하나는 그 장을 나타낸 것이다.` }; HG.f.m.isPickable = true;
  HG.r = RACERS.map((o) => { const m = o.k === "ga" ? null : ball(o.k === "t" ? 0.9 : 0.5, V.Zero(), emat(o.col), partInfo(o.k)); const p = o.k === "ga" ? new Pho(2.2, 0.3, 0.06) : null;
    const halo = ball(1, V.Zero(), emat(o.col, 0.14)); halo.material.alphaMode = B.Engine.ALPHA_ADD; noGlow(halo);
    const tg = tag(o.nm, () => (HG.raceOn ? HG.rp[RACERS.indexOf(o)].add(v3(0, 0.9, 0)) : null), ""); return { o, m, p, halo, tg }; });
  HG.rp = RACERS.map(() => V.Zero());
  // 힉스 보손 → 광자 둘
  HG.gg = [new Pho(2.4, 0.3, 0.06), new Pho(2.4, 0.3, 0.06)];
  HG.bTag = tag("힉스 보손 (장의 물결)", () => (TL.t > 49 && TL.t < 52.5 ? v3(0, 3.2, 1) : null), "na");
  HG.ggTag = tag(H`$H \to \gamma\gamma$`, () => (TL.t > 52.5 && TL.t < 58 ? v3(5, 2.5, -2) : null), "hot");
}
function updHiggs(t, dt) {
  WT += dt;
  const hatOn = t < 28, k = hatK(t);
  HG.hat.setEnabled(hatOn); HG.grid.setEnabled(hatOn); HG.ring.setEnabled(hatOn && k > 0.6); HG.ball.setEnabled(hatOn);
  HG.ax.forEach((m) => m.setEnabled(hatOn));
  if (hatOn) {
    if (HG.lastK !== k) { HG.lastK = k; for (const row of HG.paths) for (const p of row) { const r = Math.hypot(p.x, p.z); p.y = hatY(r, k); }
      B.MeshBuilder.CreateRibbon("hat", { pathArray: HG.paths, instance: HG.hat }); B.MeshBuilder.CreateRibbon("hatw", { pathArray: HG.paths, instance: HG.grid }); }
    HG.ring.position.y = hatY(HR0, 1) + 0.02;
    const [r, th] = ballRT(t); HG.ball.position.set(r * Math.cos(th), hatY(r, k) + 0.35, r * Math.sin(th));
  }
  // 격자와 달리기
  const fOn = t >= 28; HG.f.m.setEnabled(fOn);
  HG.raceOn = t >= 28 && t < 48;
  const u = t >= 28 && t < 38 ? ((t - 28) % 5) / 5 : t >= 38 && t < 48 ? ((t - 38) % 5) / 5 : 0;
  HG.r.forEach((R, j) => { const on = HG.raceOn, x = -13 + 26 * Math.min(1, u * R.o.v * 1.15), p = v3(x, R.o.y, 0); HG.rp[j].copyFrom(p);
    if (R.m) { R.m.setEnabled(on); R.m.position.copyFrom(p); }
    if (R.p) { if (on && u * R.o.v * 1.15 < 1) R.p.place(p, v3(1, 0, 0), 560); else R.p.hide(); }
    R.halo.setEnabled(on && R.o.c > 0); R.halo.position.copyFrom(p); R.halo.scaling.setAll(0.8 + 2.8 * R.o.c * (1 + 0.08 * Math.sin(WT * 6))); });
  if (fOn) {
    const tb = t - 48.6, boson = t >= 48.6 && t < 52.5, wave = t >= 48;
    for (let i = 0; i < HG.fb.length; i++) {
      const b = HG.fb[i]; let z = 0, br = 0.35;
      if (HG.raceOn) for (const R of HG.r) { if (!R.o.c) continue; const p = HG.rp[HG.r.indexOf(R)], d2 = (b.x - p.x) ** 2 + (b.y - p.y) ** 2, w = Math.exp(-d2 / (0.6 + 1.6 * R.o.c)); z -= 0.9 * R.o.c * w; br += 1.2 * R.o.c * w; }
      if (wave && tb > -0.6) { const d = Math.hypot(b.x, b.y), env = Math.exp(-((d - 1.8 * Math.max(0, tb)) ** 2) / 2.5) * (boson ? 1 : Math.exp(-(tb - 3.9))), w = Math.cos(3.2 * d - 9 * tb);
        z += 1.4 * env * w * smooth(-0.6, 0.2, tb); br += 1.4 * env; }
      z += 0.06 * Math.sin(WT * 2 + b.x * 0.9 + b.y * 1.3);
      HG.f.set(i, b.add(v3(0, 0, z)), null, 0.22 + 0.06 * Math.min(2, br)); const c = Math.min(1, br); HG.f.setCol(i, [0.5 + 0.5 * c, 0.42 + 0.4 * c, 0.15 + 0.1 * c]);
    }
    HG.f.flush(true);
  }
  // 광자 둘
  const g = t - 52.5; if (g > 0 && g < 5.5) { const d = v3(0.85, 0.35, -0.4).normalize(); HG.gg[0].place(d.scale(1 + 4 * g), d, 470); HG.gg[1].place(d.scale(-1 - 4 * g), d.scale(-1), 470); } else HG.gg.forEach((p) => p.hide());
}
function graphHiggs(t, i) {
  const cv = $("graph"); if (!cv) return; const F = "'Noto Sans KR', sans-serif";
  const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  if (i <= 2) {   // 퍼텐셜 단면
    const k = hatK(t), L = 60, R = W - 16, T = 80, Bm = Hh - 60, A = axes(g, W, Hh, L, R, T, Bm, -6, 6, -4, 5, [[-4, "−v"], [0, "0"], [4, "+v"]], [[0, "0"]], "장의 값 |φ| (단면)", 0);
    curve(g, (x) => hatY(Math.abs(x), k), -6, 6, A.X, A.Y, "#9f8cff", 4);
    const [r] = ballRT(t), x = r * Math.cos(0); g.fillStyle = "#ffd24a"; g.beginPath(); g.arc(A.X(r), A.Y(hatY(r, k)) - 9, 9, 0, 2 * Math.PI); g.fill();
    g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("힉스 퍼텐셜 V(φ) 의 단면", 14, 28);
    g.font = `17px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText(k < 0.5 ? "뜨거울 때: 가운데가 가장 낮다" : "식은 뒤: 가운데는 꼭대기, 골짜기가 진공", 14, 56);
    return;
  }
  if (i <= 4) {   // 질량 ∝ 결합 세기
    const L = 70, R = W - 16, T = 76, Bm = Hh - 60;
    const A = axes(g, W, Hh, L, R, T, Bm, -1, 3, -6, 0.5, [[-1, "0.1"], [0, "1"], [1, "10"], [2, "100"], [3, "1000"]], [[0, "1"], [-2, "10⁻²"], [-4, "10⁻⁴"], [-6, "10⁻⁶"]], "질량 (GeV, 로그 눈금)", null);
    curve(g, (x) => x + Math.log10(Math.SQRT2 / VEV), -1, 3, A.X, A.Y, "rgba(255,210,74,.7)", 3);
    const pts2 = [["mu", "μ"], ["tau", "τ"], ["c", "c"], ["b", "b"], ["t", "t"], ["s", "s"]];
    for (const [k, nm] of pts2) { const m = PART[k].m / 1000, y = Math.SQRT2 * m / VEV, x = Math.log10(m); if (x < -1) continue; g.fillStyle = PART[k].col; g.beginPath(); g.arc(A.X(x), A.Y(Math.log10(y)), 7, 0, 2 * Math.PI); g.fill(); g.fillStyle = "#dfe8f5"; g.font = `18px ${F}`; g.fillText(nm, A.X(x) + 9, A.Y(Math.log10(y)) - 6); }
    for (const [k, nm] of [["W", "W"], ["Z", "Z"]]) { const m = PART[k].m / 1000, y = 2 * m / VEV, x = Math.log10(m); g.strokeStyle = PART[k].col; g.lineWidth = 3; g.beginPath(); g.arc(A.X(x), A.Y(Math.log10(y)), 7, 0, 2 * Math.PI); g.stroke(); g.fillStyle = PART[k].col; g.fillText(nm, A.X(x) - (k === "W" ? 26 : -10), A.Y(Math.log10(y)) + (k === "W" ? 20 : -8)); }
    g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("힉스와의 결합 세기 (로그 눈금)", 14, 28);
    g.font = `16px ${F}`; g.fillStyle = "#ffd24a"; g.fillText("━ y = √2 m / v  (페르미온)", 14, 56); g.fillStyle = "#b58cff"; g.fillText("○ W, Z: g = 2m/v", 250, 56);
    return;
  }
  // 두 광자 질량 분포 (모의 자료)
  const L = 70, R = W - 16, T = 76, Bm = 300, bg = (m) => 2200 * Math.exp(-(m - 100) / 28), sg = (m) => 230 * Math.exp(-((m - 125.2) ** 2) / (2 * 1.7 ** 2));
  const XT = [[100, "100"], [110, "110"], [120, "120"], [130, "130"], [140, "140"], [150, "150"], [160, "160"]];
  const A = axes(g, W, Hh, L, R, T, Bm, 100, 160, 0, 2600, XT.map(([x]) => [x, ""]), [[0, "0"], [1000, "1000"], [2000, "2000"]], "", null);
  const A2 = axes(g, W, Hh, L, R, Bm + 30, Hh - 60, 100, 160, -150, 350, XT, [[0, "0"], [200, "200"]], "두 광자의 질량 (GeV)", 0);
  const show = smooth(48.5, 53, t);
  curve(g, bg, 100, 160, A.X, A.Y, "rgba(169,185,204,.6)", 2); curve(g, (m) => bg(m) + sg(m) * show, 100, 160, A.X, A.Y, "#ff6a5a", 3); curve(g, (m) => sg(m) * show, 100, 160, A2.X, A2.Y, "#ff6a5a", 3);
  for (let m = 101; m < 160; m += 2) { const mu = bg(m) + sg(m), n = mu + Math.sqrt(mu) * 2 * (hsh(m, 9) - 0.5) * 1.6, e = Math.sqrt(mu);
    for (const [AA, v] of [[A, n], [A2, n - bg(m)]]) { g.fillStyle = "#dfe8f5"; g.beginPath(); g.arc(AA.X(m), AA.Y(v), 4, 0, 2 * Math.PI); g.fill(); g.strokeStyle = "#dfe8f5"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(AA.X(m), AA.Y(v - e)); g.lineTo(AA.X(m), AA.Y(v + e)); g.stroke(); } }
  g.font = `15px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("배경을 뺀 값", L + 8, Bm + 46);
  g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("H → γγ : 125 GeV 의 봉우리", 14, 28);
  g.font = `16px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("● 사건 수 (모의 자료, 2 GeV 칸)   ━ 배경 + 신호", 14, 56);
}
