
// ═════════════════════════ ② 양성자 속으로 ═════════════════════════
const PR = {};
const NUC_R = 1.2;   // 그림 속 핵자 반지름 (실제 0.84 fm)
const TET = [v3(0, 0, 0), v3(2.1, 0, 0), v3(1.05, 1.82, 0), v3(1.05, 0.61, 1.71)].map((p) => p.subtract(v3(1.05, 0.61, 0.43)));
const P0 = TET[0];   // 확대해 들어갈 양성자
const ST_P = [
  { n: "원자", t0: 0, d: H`헬륨 원자. 흐릿한 구름은 전자 두 개가 있을 <b>확률</b>이다(1s 오비탈, $|\psi|^2$). 원자 지름은 약 $10^{-10}$ m인데, 질량의 99.97%는 가운데 아주 작은 <b>원자핵</b>에 모여 있다.` },
  { n: "원자핵", t0: 8, d: H`헬륨-4 원자핵은 <b>양성자 2개와 중성자 2개</b>(지름 약 3 fm, 1 fm = $10^{-15}$ m). 실제 원자핵은 원자보다 <b>수만 배</b> 작아서, 원자를 축구장만큼 키워도 원자핵은 가운데 놓인 쌀알만 하다(그림은 크기를 줄여 그렸다).` },
  { n: "양성자 속 세 쿼크", t0: 16, d: H`양성자는 <b>위 쿼크 2개와 아래 쿼크 1개</b>($uud$)로 되어 있다. 전하를 더하면 $+\tfrac23+\tfrac23-\tfrac13 = +1$. 쿼크는 크기가 없는 점 입자로 보이며(< $10^{-19}$ m), 양성자의 반지름은 <b>0.84 fm</b>이다.` },
  { n: "글루온이 색을 바꾼다", t0: 26, d: H`세 쿼크는 <b>글루온</b>을 끊임없이 주고받는다. 글루온은 색과 반색을 함께 가져서, 받은 쿼크와 준 쿼크의 색이 맞바뀐다. 그래도 세 쿼크는 언제나 <b>빨강·초록·파랑 한 벌</b> — 양성자 전체는 색이 없다(흰색).` },
  { n: "가상 입자의 바다", t0: 36, d: H`양성자 속은 세 쿼크만 있는 조용한 곳이 아니다. 불확정성 원리 $\Delta E\,\Delta t \gtrsim \hbar/2$ 가 허락하는 짧은 시간 동안 <b>쿼크–반쿼크 쌍과 글루온</b>이 끊임없이 생겼다 사라진다. 1968년 SLAC의 전자 산란 실험이 양성자 속 점 입자(파톤)를 처음 보았다.` },
  { n: "질량은 어디서 오나", t0: 46, d: H`세 쿼크의 질량을 더하면 $2.16+2.16+4.70 \approx 9$ MeV — 양성자 질량 <b>938 MeV의 1%</b>뿐이다. 나머지 99%는 갇힌 쿼크의 운동 에너지와 <b>글루온 장의 에너지</b>이다($E = mc^2$). 우리 몸무게의 대부분은 힉스가 아니라 <b>강한 힘의 에너지</b>에서 온다.` }];
const CAM_P = [[v3(0, 0, 0), 120, -Math.PI / 2 - 0.3, 1.25], [v3(0, 0, 0), 11, -Math.PI / 2 - 0.4, 1.2], [P0, 4.6, -Math.PI / 2 - 0.2, 1.3], [P0, 4.2, -Math.PI / 2 + 0.3, 1.25], [P0, 4.8, -Math.PI / 2 - 0.5, 1.15], [P0, 5.2, -Math.PI / 2, 1.35]];
function protonValence() {   // 세 쿼크가 양성자 안에서 움직이는 길(결정적)
  return [0, 1, 2].map((j) => { const a = WT * (0.55 + 0.13 * j) + j * 2.1, b = WT * (0.41 + 0.09 * j) + j * 1.3;
    return P0.add(v3(Math.cos(a) * Math.cos(b), Math.sin(b) * 0.9, Math.sin(a) * Math.cos(b)).scale(0.5 + 0.08 * Math.sin(WT * 1.7 + j))); });
}
function buildProton() {
  sweep(); setGlow(); for (const k in PR) delete PR[k];
  // 전자 구름: 헬륨 1s, ρ ∝ exp(−2Zr/a)
  const N = 6000, P = new Float32Array(N * 3), Cc = new Float32Array(N * 4), sc = 7.5;
  for (let i = 0; i < N; i++) { const r = -sc * Math.log(Math.max(1e-6, hsh(i, 1) * hsh(i, 2) * hsh(i, 3))), z = hsh(i, 4) * 2 - 1, a = hsh(i, 5) * 2 * Math.PI, w = Math.sqrt(1 - z * z);
    P.set([r * w * Math.cos(a), r * z, r * w * Math.sin(a)], i * 3); Cc.set([0.35, 0.72, 1, 0.55], i * 4); }
  PR.cloud = pts(P, Cc, 1.1, 0.9);
  PR.cz = pickZone(70, 70, v3(0, 0, 18), H`<b>전자 구름(1s 오비탈)</b> — 전자는 정해진 길을 도는 알갱이가 아니라, 어디서 발견될지의 확률 $|\psi|^2$ 로만 말할 수 있다. 헬륨의 두 전자는 스핀이 반대인 채 같은 1s 오비탈에 있다(파울리 배타 원리).`);
  // 핵자 넷
  PR.N = TET.map((p, j) => { const isP = j === 0 || j === 2, m = ball(2 * NUC_R, p, isP ? memMat("#ff6a5a", 0.95, "#ffb0a0") : memMat("#8fa6c8", 0.95, "#cfe0ff"), null, 40);
    m.material = isP ? keep(own("pn", "#ff6a5a", 0.25)) : keep(own("nn", "#8fa6c8", 0.25)); m.material.alpha = 1;
    m.metadata = { info: isP ? H`<b>양성자</b> — 전하 +1, 질량 938.27 MeV, 쿼크 $uud$. 원자 번호는 양성자 수이다.` : H`<b>중성자</b> — 전하 0, 질량 939.57 MeV, 쿼크 $udd$. 원자핵 밖에서는 약 15분 만에 양성자로 붕괴한다.` };
    return { m, isP, tg: tag(isP ? "양성자" : "중성자", () => (PR.nk > 0.3 && PR.nk < 0.98 ? p.add(v3(0, NUC_R + 0.35, 0)) : null), "") }; });
  PR.nk = 0;
  PR.shell = ball(2 * NUC_R * 1.02, P0, shellMat("#ff8a6a", 0.12, "#ffb39a"), null, 48); noGlow(PR.shell);
  PR.nTag = tag("원자핵 (실제로는 이보다 훨씬 작다)", () => (TL.t < 8.3 ? v3(0, -1.6, 0) : null), "dim");
  PR.shell.isPickable = true; PR.shell.metadata = { info: H`<b>양성자의 경계</b> — 딱딱한 껍질이 아니라, 쿼크와 글루온이 머무는 영역이다. 전하 반지름 0.8409 fm (뮤온 수소 원자 분광으로 잰 값).` };
  // 쿼크 셋 + 글루온 셋
  PR.q = [["u", 0], ["u", 1], ["d", 2]].map(([f, ci]) => new Quark(f, false, P0, 0.36, { ci }));
  PR.g = [0, 1, 2].map(() => new Gluon(0.018, 90)); PR.ex = new Gluon(0.024, 90);
  PR.sea = seaCloud(42, NUC_R * 0.95, 0.38);
  PR.qsum = tag(H`$+\tfrac23+\tfrac23-\tfrac13=+1$`, () => (TL.t > 18 && TL.t < 26 ? P0.add(v3(0, NUC_R + 0.35, 0)) : null), "hot");
}
function updProton(t, dt) {
  WT += dt;
  const zA = smooth(8.3, 11.5, t), zP = smooth(16.3, 19.5, t);   // 원자 → 원자핵 → 양성자
  PR.nk = zA;
  PR.cloud.setEnabled(zA < 0.98); PR.cloud.material.setFloat("alpha", 0.9 * (1 - zA));
  PR.cz.setEnabled(zA < 0.5);
  // 원자 단계에서는 원자핵을 아주 작게(실제 비율은 그림보다 훨씬 작다)
  const ns = lerp(0.25, 1, zA);
  PR.N.forEach((o, j) => { o.m.position.copyFrom(TET[j].scale(ns)); o.m.scaling.setAll(ns); const a = j === 0 ? 1 - zP : 1 - 0.85 * zP; o.m.material.alpha = a; o.m.setEnabled(a > 0.03 && !(j > 0 && zP > 0.97)); });
  PR.shell.setEnabled(zP > 0.02); PR.shell.material.alpha = 0.12 * zP;
  const inside = zP > 0.05, qp = protonValence();
  PR.q.forEach((q, j) => { q.show(inside); q.scale(Math.max(0.01, zP)); if (inside) q.setPos(qp[j]); });
  // 색 교환
  const cs = colorSchedule(Math.max(0, t - 26), 2.4), exOn = t >= 26 && inside;
  PR.q.forEach((q, j) => { let ci = exOn ? cs.cols[j] : [0, 1, 2][j]; if (exOn && (j === cs.a || j === cs.b) && cs.f > 0.55) { const o = j === cs.a ? cs.cols[cs.b] : cs.cols[cs.a]; q.mixCol(ci, o, (cs.f - 0.55) / 0.3); } else q.setCol(ci); });
  const pairs = [[0, 1], [1, 2], [0, 2]];
  PR.g.forEach((g, k) => { const [a, b] = pairs[k]; if (!inside) return g.hide(); g.place(qp[a], qp[b], WT * 6 + k, 0.07, null, zP * 0.75); g.bead(null); });
  if (exOn && cs.f < 0.85) { const A = qp[cs.a], Bq = qp[cs.b], k = smooth(0.1, 0.8, cs.f), pos = V.Lerp(A, Bq, k);
    PR.ex.place(A, pos, WT * 9, 0.09, null, 1); PR.ex.bead(pos, cs.cols[cs.a], cs.cols[cs.b], Bq.subtract(A)); } else PR.ex.hide();
  // 가상 입자의 바다
  const sk = smooth(36.3, 38, t); PR.sea.show(inside && sk > 0.01); if (inside && sk > 0.01) PR.sea.update(t, sk, P0);
  // 질량 단계: 쿼크 알맹이는 작게(정지 질량 1%), 장의 빛은 밝게
  const mk = smooth(46.3, 48, t); if (mk > 0) PR.q.forEach((q) => q.scale(lerp(1, 0.55, mk)));
  if (glow) glow.intensity = 0.55 + 0.5 * mk;
}
const protonMeter = (t) => { const zA = smooth(8.3, 11.5, t), zP = smooth(16.3, 19.5, t); return ["보이는 크기", zP > 0.5 ? "약 2 fm" : zA > 0.5 ? "약 6 fm" : "약 0.1 nm"]; };
function graphProton(t, i) {
  const F = "'Noto Sans KR', sans-serif";
  const cv = $("graph"); if (cv) {   // 크기의 사다리
    const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
    const L = 30, R = W - 20, T = 74, X = (e) => L + (R - L) * (e + 19) / 10;   // 10^-19 ~ 10^-9 m
    g.font = `18px ${F}`; g.textAlign = "center";
    for (let e = -19; e <= -9; e += 2) { g.strokeStyle = "rgba(255,255,255,.1)"; g.beginPath(); g.moveTo(X(e), T); g.lineTo(X(e), Hh - 60); g.stroke(); g.fillStyle = "#7c8ea4"; g.fillText(`10^${e}`, X(e), Hh - 34); }
    g.fillText("미터 (로그 눈금)", W / 2, Hh - 8);
    const rows = [["원자", Math.log10(1.0e-10), "#5fd0ff", 0], ["원자핵 (He)", Math.log10(3.4e-15), "#ff9a7a", 1], ["양성자", Math.log10(1.68e-15), "#ff6a5a", 2], ["쿼크·전자 (상한)", -19, "#ffd24a", 3]];
    rows.forEach(([n, e, c, s], j) => { const y = T + 30 + j * 58, on = (s === 0 && i === 0) || (s === 1 && i === 1) || (s === 2 && i >= 2) || (s === 3 && i >= 2);
      g.globalAlpha = on ? 1 : 0.35; g.fillStyle = c; g.beginPath(); g.arc(X(e), y, 9, 0, 2 * Math.PI); g.fill();
      g.textAlign = e > -12 ? "right" : "left"; g.fillStyle = "#dfe8f5"; g.fillText(n, X(e) + (e > -12 ? -16 : 16), y + 6); g.globalAlpha = 1; });
    g.textAlign = "left"; g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("지름의 사다리", 14, 28); g.font = `17px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("원자 → 원자핵: 약 3만 배 작아진다", 14, 54);
  }
  const c2 = $("graph2"); if (!c2) return;   // 양성자 질량의 출처
  const g = c2.getContext("2d"), W = c2.width, Hh = c2.height; g.clearRect(0, 0, W, Hh);
  const hl = i === 5, parts = [["쿼크 운동·퍼텐셜 에너지", 32, "#ff9a5a"], ["글루온 장 에너지", 36, "#fff1c4"], ["양자 이상 (글루온)", 23, "#ffd24a"], ["쿼크 질량 항 (힉스)", 9, "#7fe7ff"]];
  let x = 20; const y0 = 104, h = 46, Wd = W - 40;
  g.font = `bold 22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("양성자 질량 938 MeV 는 어디서?", 14, 28);
  g.font = `17px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("세 쿼크 질량의 단순 합 9 MeV = 1%", 14, 56); g.fillStyle = "#7fe7ff"; g.fillRect(20, 68, Wd * 0.0096, 18); g.strokeStyle = "#7fe7ff"; g.strokeRect(20, 68, Wd, 18);
  for (const [n, p, c] of parts) { const w = Wd * p / 100; g.globalAlpha = hl ? 1 : 0.55; g.fillStyle = c; g.fillRect(x, y0, w - 2, h); g.globalAlpha = 1; g.fillStyle = "#0b1522"; g.font = `bold 18px ${F}`; g.textAlign = "center"; g.fillText(p + "%", x + w / 2, y0 + 30); x += w; }
  g.textAlign = "left"; g.font = `17px ${F}`;
  parts.forEach(([n, p, c], j) => { const y = y0 + h + 34 + j * 30; g.fillStyle = c; g.fillRect(20, y - 13, 14, 14); g.fillStyle = "#dfe8f5"; g.fillText(`${n}  ${p}%`, 42, y); });
  g.fillStyle = "#7c8ea4"; g.font = `15px ${F}`; g.fillText("격자 QCD 계산의 나눔 (Yang 외, 2018)", 20, Hh - 10);
}
