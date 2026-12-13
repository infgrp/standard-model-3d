
// ═════════════════════════ ③ 강한 힘: 색전하와 가둠 ═════════════════════════
const QD = {};
const BC = v3(-5.5, 0, 0), MC = v3(4.5, 0, 0);   // 바리온 자리, 중간자 자리
const FM = 4;                                       // 그림 1 = 0.25 fm
const HBARC = 0.1973, SIG = 0.912, AS_C = 0.3;      // ħc (GeV·fm), 끈 장력 (GeV/fm), 짧은 거리 결합
const Vc = (r) => -(4 / 3) * AS_C * HBARC / r + SIG * r;   // 코넬 퍼텐셜 (GeV)
const R_BRK = 1.25;                                  // 끈이 끊어지는 거리 (fm) — 격자 QCD 계산 값 근처
// 1고리 달리기: Z 질량에서 0.118 로 시작해, 쿼크 질량 문턱(b 4.18, c 1.27 GeV)에서 맛깔 수를 바꾸며 이어 붙인다
const run1 = (a, Q0, Q, nf) => a / (1 + a * ((33 - 2 * nf) / (12 * Math.PI)) * Math.log((Q * Q) / (Q0 * Q0)));
const asRun = (Q) => { const MZ = 91.1876, a5 = 0.118; if (Q >= 4.18) return run1(a5, MZ, Q, 5); const ab = run1(a5, MZ, 4.18, 5); if (Q >= 1.27) return run1(ab, 4.18, Q, 4); return run1(run1(ab, 4.18, 1.27, 4), 1.27, Q, 3); };
const ST_Q = [
  { n: "색전하", t0: 0, d: H`쿼크는 전하와 함께 <b>색전하</b>를 가진다. 빨강·초록·파랑은 진짜 색이 아니라 세 가지 ‘강한 전하’의 이름이다. 빛의 삼원색처럼 <b>빨강+초록+파랑</b>, 또는 <b>색+반색</b>이 모이면 흰색(색 중성)이 된다. 자연에서 홀로 보이는 것은 흰색 묶음뿐이다.` },
  { n: "글루온 교환", t0: 9, d: H`강한 힘은 <b>글루온</b>을 주고받는 일이다. 글루온은 색 하나와 반색 하나(예: 빨강–반초록)를 함께 나르므로, 주고받을 때마다 쿼크의 색이 바뀐다. 이런 조합은 <b>8가지</b>이다($3\times3-1$). 광자와 달리 글루온끼리도 서로 끌어당긴다.` },
  { n: "가둠: 끈이 늘어난다", t0: 18, d: H`쿼크와 반쿼크를 떼어 내 보자. 글루온끼리 끌어당겨서 색의 힘이 가는 <b>관(끈)</b>으로 모인다. 그래서 거리가 멀어질수록 에너지가 <b>거리에 비례해</b> 쌓인다 — 1 fm 마다 약 0.9 GeV, 끈 장력은 약 <b>15톤</b>의 힘이다.` },
  { n: "끈이 끊어진다", t0: 30, d: H`약 1.2 fm 에서 끈의 에너지는 새 쿼크–반쿼크 <b>쌍을 만들 만큼</b> 커진다($E = mc^2$). 끈이 끊어지며 생긴 쌍이 양쪽 끝과 짝을 지어 <b>중간자 두 개</b>가 된다. 쿼크 하나만 따로 떼어 내는 일은 결코 일어나지 않는다 — <b>색 가둠</b>.` },
  { n: "점근적 자유", t0: 40, d: H`거꾸로, 아주 가까이(높은 에너지에서) 보면 강한 힘이 <b>약해져</b> 쿼크가 거의 자유롭게 움직인다. 글루온이 자기들끼리 상호작용하는 데서 나오는 성질로, 그로스·윌첵·폴리처가 1973년에 밝혔다(2004 노벨상). 그래프: 결합 상수 $\alpha_s$ 가 에너지에 따라 줄어든다.` },
  { n: "제트", t0: 50, d: H`전자와 양전자가 부딪쳐 쿼크–반쿼크가 반대로 튀어 나가면, 끈이 여러 번 끊어지며 쿼크는 하드론의 <b>물줄기(제트)</b>로 바뀐다. 검출기에는 쿼크 대신 두 줄기의 하드론이 보인다. 1979년 DESY에서는 세 줄기 제트로 <b>글루온</b>이 처음 확인되었다.` }];
const CAM_Q = [[v3(-0.5, 0, 0), 30, -Math.PI / 2, 1.35], [BC, 15, -Math.PI / 2 - 0.25, 1.3], [MC.add(v3(0, 0, 0)), 19, -Math.PI / 2, 1.3], [MC, 22, -Math.PI / 2 - 0.15, 1.3], [MC, 12, -Math.PI / 2 + 0.2, 1.3], [v3(0, 0, 0), 32, -Math.PI / 2 - 0.5, 1.15]];
const sepAt = (t) => t < 19 ? 0.35 : t < 30 ? lerp(0.35, R_BRK, smooth(19, 29.5, t)) : R_BRK;   // 쿼크–반쿼크 거리 (fm)
function buildQcd() {
  sweep(); setGlow(); for (const k in QD) delete QD[k];
  // 바리온: 세 쿼크
  QD.b = [["u", 0], ["d", 1], ["s", 2]].map(([f, ci], j) => new Quark(f, false, BC.add(v3(Math.cos(j * 2.094 + 1.571), Math.sin(j * 2.094 + 1.571), 0).scale(1.8)), 1, { ci }));
  QD.bg = [0, 1, 2].map(() => new Gluon(0.04, 110)); QD.bex = new Gluon(0.055, 110);
  QD.white = ball(1.6, BC, emat("#ffffff", 0.1), H`<b>색 중성</b> — 빨강·초록·파랑 세 색이 모이면 색전하의 합이 0이 된다. 바리온(양성자, 중성자 등)은 늘 이렇게 세 색 한 벌이다.`, 32); QD.white.material.alphaMode = B.Engine.ALPHA_ADD; noGlow(QD.white);
  QD.bTag = tag("바리온 (쿼크 3개)", () => (TL.t < 18 ? BC.add(v3(0, -3.6, 0)) : null), "");
  // 중간자: 쿼크 + 반쿼크
  QD.q = new Quark("u", false, MC.add(v3(-0.7, 0, 0)), 1, { ci: 0 }); QD.qb = new Quark("d", true, MC.add(v3(0.7, 0, 0)), 1, { ci: 0 });
  QD.mg = new Gluon(0.045, 110); QD.flux = fluxTube();
  QD.mTag = tag("중간자 (쿼크 + 반쿼크)", () => (TL.t < 18 ? MC.add(v3(0, -2.4, 0)) : null), "");
  // 끈이 끊어질 때 생기는 새 쌍
  QD.nq = new Quark("d", false, MC, 1, { ci: 0 }); QD.nqb = new Quark("d", true, MC, 1, { ci: 0 }); QD.nq.show(false); QD.nqb.show(false);
  QD.flux2 = fluxTube(); QD.flux3 = fluxTube();
  QD.eTag = tag("", () => (TL.t >= 18 && TL.t < 40 ? MC.add(v3(0, 2.4, 0)) : null), "hot");
  QD.rTag = tag("", () => (TL.t >= 18 && TL.t < 30 ? MC.add(v3(0, -1.9, 0)) : null), "val");
  // 제트: 하드론 알갱이
  QD.jet = new Dyn(sphereM(10), 90, "#ffffff", null, instMat()); QD.jet.m.setEnabled(false);
  QD.jseed = []; for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1, th = 0.32 * Math.sqrt(hsh(i, 2)), ph = hsh(i, 3) * 2 * Math.PI;
    QD.jseed.push({ d: v3(side * Math.cos(th), Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph)), t0: 0.25 + 1.9 * hsh(i, 4), v: 5 + 4 * hsh(i, 5), c: rgbOf(["#ff9a5a", "#7fe7ff", "#ffd24a", "#ff6a9a", "#b58cff"][Math.floor(hsh(i, 6) * 5)]) }); }
  QD.jq = new Quark("u", false, V.Zero(), 0.8, { ci: 0, noTag: true }); QD.jqb = new Quark("u", true, V.Zero(), 0.8, { ci: 0, noTag: true }); QD.jflux = fluxTube();
  QD.flash = ball(1, V.Zero(), emat("#ffffff", 0.9)); QD.flash.setEnabled(false);
  QD.jTag = [tag(H`$e^+$`, () => (QD.jIn ? v3(0, 0, -QD.jIn) : null), "big"), tag(H`$e^-$`, () => (QD.jIn ? v3(0, 0, QD.jIn) : null), "big"),
    tag("하드론 제트", () => (TL.t > 52.5 ? v3(-9.5, 2.6, 0) : null), ""), tag("하드론 제트", () => (TL.t > 52.5 ? v3(9.5, 2.6, 0) : null), "")];
  QD.ep = ball(0.5, V.Zero(), emat("#5fd0ff")); QD.em = ball(0.5, V.Zero(), emat("#ff7a7a"));
}
function updQcd(t, dt) {
  WT += dt;
  const jetOn = t >= 50, base = !jetOn;
  // ── 바리온 ──
  const bp = QD.b.map((q, j) => BC.add(v3(Math.cos(j * 2.094 + 1.571 + WT * 0.25), Math.sin(j * 2.094 + 1.571 + WT * 0.25), 0.25 * Math.sin(WT + j)).scale(1.8 + 0.12 * Math.sin(WT * 1.3 + j))));
  const bOn = base && t < 18.5;
  QD.b.forEach((q, j) => { q.show(bOn); if (bOn) q.setPos(bp[j]); });
  QD.white.setEnabled(bOn); QD.white.material.alpha = 0.04 + 0.06 * smooth(2, 5, t);
  const cs = colorSchedule(Math.max(0, t - 9), 2.2), ex = t >= 9 && bOn;
  QD.b.forEach((q, j) => { const ci = ex ? cs.cols[j] : j; if (ex && (j === cs.a || j === cs.b) && cs.f > 0.6) { const o = j === cs.a ? cs.cols[cs.b] : cs.cols[cs.a]; q.mixCol(ci, o, (cs.f - 0.6) / 0.25); } else q.setCol(ci); });
  [[0, 1], [1, 2], [0, 2]].forEach(([a, b], k) => (bOn ? QD.bg[k].place(bp[a], bp[b], WT * 5 + k, 0.16, null, 0.55) : QD.bg[k].hide()));
  if (ex && cs.f < 0.85) { const A = bp[cs.a], Bq = bp[cs.b], pos = V.Lerp(A, Bq, smooth(0.1, 0.8, cs.f)); QD.bex.place(A, pos, WT * 8, 0.22, null, 1); QD.bex.bead(pos, cs.cols[cs.a], cs.cols[cs.b], Bq.subtract(A)); } else QD.bex.hide();
  // ── 중간자: 늘어나는 끈과 끊어짐 ──
  const r = sepAt(t), brk = smooth(30.5, 33, t), fly = smooth(33, 39, t), close = t >= 40 && t < 50;
  let pq, pqb;
  if (close) { const j = 0.35 + 0.18 * Math.sin(WT * 7.1); pq = MC.add(v3(-j, 0.3 * Math.sin(WT * 5.3), 0.3 * Math.cos(WT * 4.1))); pqb = MC.add(v3(j, -0.3 * Math.sin(WT * 6.2), 0.25 * Math.sin(WT * 3.3))); }
  else { const half = (r * FM) / 2 + fly * 2.6; pq = MC.add(v3(-half, 0, 0)); pqb = MC.add(v3(half, 0, 0)); }
  QD.q.show(base); QD.qb.show(base); if (base) { QD.q.setPos(pq); QD.qb.setPos(pqb); }
  const mcs = colorSchedule(Math.max(0, t - 9) + 0.7, 2.6), mci = t >= 9 && t < 18 ? mcs.cols[0] : 0; QD.q.setCol(mci); QD.qb.setCol(mci);
  const stretch = t >= 18 && t < 40;
  if (base && !stretch) { QD.mg.place(pq, pqb, WT * 6, close ? 0.12 : 0.18, null, close ? 0.4 : 0.7); QD.flux.place(pq, pqb, 0, 0); }
  else if (base && brk < 0.02) { QD.mg.hide(); QD.flux.place(pq, pqb, 0.32 + 0.06 * Math.sin(WT * 9), smooth(18.3, 20, t)); }
  else QD.mg.hide();
  // 새 쌍: 끈 가운데서 생겨 양쪽 끝과 짝을 짓는다
  const pairOn = base && brk > 0.01 && t < 40;
  QD.nq.show(pairOn); QD.nqb.show(pairOn);
  if (pairOn) {
    const gap = lerp(0.05, 0.75, brk) + fly * 2.6;
    const a = MC.add(v3(-gap, 0, 0)), b = MC.add(v3(gap, 0, 0)); QD.nqb.setPos(a); QD.nq.setPos(b); QD.nq.scale(Math.max(0.01, brk)); QD.nqb.scale(Math.max(0.01, brk));
    QD.flux.place(pq, a, 0.32, 1 - 0.6 * fly); QD.flux2.place(b, pqb, 0.32, 1 - 0.6 * fly); QD.flux3.place(a, b, 0.3 * (1 - brk), 1 - brk);
  } else { QD.flux2.place(V.Zero(), V.Zero(), 0, 0); QD.flux3.place(V.Zero(), V.Zero(), 0, 0); if (!stretch || !base) QD.flux.place(V.Zero(), V.Zero(), 0, 0); }
  if (stretch && base) { const E = Vc(r); QD.eTag.el.innerHTML = brk > 0.5 ? "끈이 끊어져 중간자 두 개가 되었다" : `끈의 에너지 ${E.toFixed(2)} GeV`; QD.rTag.el.textContent = `거리 ${r.toFixed(2)} fm`; }
  // ── 제트 ──
  QD.jet.m.setEnabled(jetOn); QD.ep.setEnabled(jetOn && t < 51.4); QD.em.setEnabled(jetOn && t < 51.4);
  QD.jIn = jetOn && t < 51.4 ? lerp(12, 0.3, smooth(50, 51.4, t)) : 0;
  if (jetOn) {
    QD.ep.position.set(0, 0, -QD.jIn); QD.em.position.set(0, 0, QD.jIn);
    const tc = t - 51.4, fl = tc > 0 && tc < 0.8; QD.flash.setEnabled(fl); if (fl) { QD.flash.scaling.setAll(0.5 + 6 * tc); QD.flash.material.alpha = 0.9 * (1 - tc / 0.8); }
    const qx = tc > 0 ? Math.min(11, tc * 7) : 0, qa = tc > 0 && tc < 1.6;
    QD.jq.show(qa); QD.jqb.show(qa); if (qa) { QD.jq.setPos(v3(-qx, 0, 0)); QD.jqb.setPos(v3(qx, 0, 0)); QD.jflux.place(v3(-qx, 0, 0), v3(qx, 0, 0), 0.25, 1 - tc / 1.6); } else QD.jflux.place(V.Zero(), V.Zero(), 0, 0);
    for (let i = 0; i < 90; i++) { const S = QD.jseed[i], u = tc - S.t0 * 0.6; if (u <= 0) { QD.jet.hide(i); continue; }
      QD.jet.set(i, S.d.scale(1.2 + Math.min(14, u * S.v * 0.8)), null, 0.32); QD.jet.setCol(i, S.c); }
    QD.jet.flush(true);
  } else { QD.flash.setEnabled(false); QD.jq.show(false); QD.jqb.show(false); QD.jflux.place(V.Zero(), V.Zero(), 0, 0); }
}
function graphQcd(t, i) {
  const cv = $("graph"); if (!cv) return; const F = "'Noto Sans KR', sans-serif";
  const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  if (i <= 1) {   // 색전하 더하기: 세 색은 120° 간격, 반색은 반대 방향
    const cx = W / 2, cy = Hh / 2 + 20, R = 120;
    g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("색전하는 더하면 0이 된다", 14, 28);
    g.strokeStyle = "rgba(255,255,255,.15)"; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
    for (let j = 0; j < 3; j++) { const a = -Math.PI / 2 + j * 2.094, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), xa = cx - R * Math.cos(a), ya = cy - R * Math.sin(a);
      g.strokeStyle = CC[j]; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke(); g.fillStyle = CC[j]; g.beginPath(); g.arc(x, y, 10, 0, 2 * Math.PI); g.fill();
      g.setLineDash([6, 6]); g.lineWidth = 3; g.strokeStyle = ACC[j]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(xa, ya); g.stroke(); g.setLineDash([]);
      g.font = `18px ${F}`; g.textAlign = "center"; g.fillStyle = CC[j]; g.fillText(CNM[j], cx + (R + 30) * Math.cos(a), cy + (R + 30) * Math.sin(a) + 6); g.fillStyle = ACC[j]; g.fillText(ACNM[j], cx - (R + 34) * Math.cos(a), cy - (R + 34) * Math.sin(a) + 6); }
    g.fillStyle = "#fff"; g.beginPath(); g.arc(cx, cy, 7, 0, 2 * Math.PI); g.fill(); g.lineWidth = 1; g.textAlign = "left";
    g.font = `17px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("빨강+초록+파랑 = 0,  색+반색 = 0", 14, 56);
    return;
  }
  if (i <= 3) {   // 코넬 퍼텐셜
    const L = 70, R = W - 16, T = 76, Bm = Hh - 60, A = axes(g, W, Hh, L, R, T, Bm, 0, 1.6, -0.6, 1.6, [[0, "0"], [0.5, "0.5"], [1, "1.0"], [1.5, "1.5"]], [[-0.5, "−0.5"], [0, "0"], [0.5, "0.5"], [1, "1.0"], [1.5, "1.5"]], "거리 r (fm)", 0);
    curve(g, Vc, 0.08, 1.6, A.X, A.Y, "#ffcf7a", 4);
    g.setLineDash([6, 6]); g.strokeStyle = "rgba(127,231,255,.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(A.X(R_BRK), A.Y(-0.6)); g.lineTo(A.X(R_BRK), A.Y(1.6)); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#7fe7ff"; g.font = `17px ${F}`; g.fillText("쌍 생성", A.X(R_BRK) + 6, A.Y(1.45));
    const r = sepAt(t); g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(r), A.Y(Vc(r)), 7, 0, 2 * Math.PI); g.fill();
    g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("쿼크–반쿼크의 에너지 V(r) (GeV)", 14, 28);
    g.font = `17px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("가까우면 쿨롱 꼴(−1/r), 멀면 직선(σr)", 14, 56);
    return;
  }
  // 점근적 자유: αs(Q)
  const L = 70, R = W - 16, T = 76, Bm = Hh - 60, lx = (Q) => Math.log10(Q);
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 3, 0, 0.4, [[0, "1"], [1, "10"], [2, "100"], [3, "1000"]], [[0, "0"], [0.1, "0.1"], [0.2, "0.2"], [0.3, "0.3"], [0.4, "0.4"]], "에너지 Q (GeV, 로그 눈금)", null);
  curve(g, (x) => asRun(Math.pow(10, x)), 0.15, 3, A.X, A.Y, "#ffcf7a", 4);
  for (const [Q, a, e] of [[1.777, 0.314, 0.014], [10.0, 0.178, 0.01], [91.19, 0.118, 0.001], [206, 0.106, 0.004], [1000, 0.088, 0.004]]) { g.fillStyle = "#7fe7ff"; g.beginPath(); g.arc(A.X(lx(Q)), A.Y(a), 6, 0, 2 * Math.PI); g.fill(); g.strokeStyle = "#7fe7ff"; g.lineWidth = 2; g.beginPath(); g.moveTo(A.X(lx(Q)), A.Y(a - e)); g.lineTo(A.X(lx(Q)), A.Y(a + e)); g.stroke(); }
  g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("강한 결합 상수 αs 의 달리기", 14, 28);
  g.font = `17px ${F}`; g.fillStyle = "#ffcf7a"; g.fillText("━ 1고리 계산", 14, 56); g.fillStyle = "#7fe7ff"; g.fillText("● 측정 (τ 붕괴, Υ, Z, LEP, LHC)", 140, 56);
}
