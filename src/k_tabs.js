
// ═════════════════════════ 설명판과 탭 ═════════════════════════
const fact = (q, a) => `<details class="fact"><summary>${q}</summary><p>${a}</p></details>`;
const eqCard = (title, list) => `<section class="card"><h3>${title}</h3>${list.map(([e, d]) => `<div class="eq">$$${e}$$${d ? `<small>${d}</small>` : ""}</div>`).join("")}</section>`;
const graphCard = (title, id = "graph", note = "", h = 400) => `<section class="card"><h3>${title}</h3><canvas id="${id}" class="gr" width="500" height="${h}"></canvas>${note ? `<p style="font-size:12.5px">${note}</p>` : ""}</section>`;
const camStage = (CAMS) => (i) => camFit(CAMS[Math.min(i, CAMS.length - 1)]);
function partTable() {
  const row = (k) => { const p = PART[k]; return `<tr><td>${p.ko}</td><td>$${p.sym}$</td><td>${qFrac(p)}</td><td>${p.sp}</td><td>${massOf(p)}</td></tr>`; };
  return `<table class="cmp"><tr><th>입자</th><th>기호</th><th>전하</th><th>스핀</th><th>질량</th></tr>
    <tr><td colspan="5" style="color:var(--acc)">쿼크</td></tr>${["u", "d", "c", "s", "t", "b"].map(row).join("")}
    <tr><td colspan="5" style="color:var(--acc)">렙톤</td></tr>${["e", "ve", "mu", "vm", "tau", "vt"].map(row).join("")}
    <tr><td colspan="5" style="color:var(--acc)">보손</td></tr>${["ga", "g", "Z", "W", "H"].map(row).join("")}</table>`;
}
const TABS = {
  zoo: { name: "① 기본 입자 17가지", unit: "s", build: buildZoo, update: updZoo, dur: 58, stages: ST_Z, cam: CAM_Z[0], onStage: camStage(CAM_Z), graph: graphZoo,
    panel: () => `<section class="card"><h2>기본 입자 17가지</h2>
      <p><b>표준모형</b>은 물질을 이루는 가장 작은 알갱이와, 그 사이에서 작용하는 세 가지 힘(강한 힘, 약한 힘, 전자기력)을 하나의 양자장 이론으로 설명한다. 알갱이는 모두 17가지이다. 공의 크기는 질량을 로그로 나타낸 것이고, 공을 누르면 설명이 나온다.</p>
      ${lg([["#b06cff", "쿼크"], ["#4fd18a", "렙톤"], ["#ff6a5a", "게이지 보손 (힘)"], ["#ffd24a", "힉스 보손"]])}</section>
      ${graphCard("질량 비교", "graph", "", 600)}
      ${stagesCard()}
      <section class="card"><h3>입자표 (PDG 2024)</h3>${partTable()}<p style="font-size:12.5px">질량은 $\text{MeV}/c^2$ 처럼 에너지로 적는다($E = mc^2$). 1 GeV 는 양성자 질량과 비슷하다. 쿼크 질량은 홀로 잴 수 없어 이론으로 정한 값이다.</p></section>
      ${eqCard("식", [[H`SU(3)_C \times SU(2)_L \times U(1)_Y`, "표준모형의 대칭(게이지 군): 강한 힘 × 약한 아이소스핀 × 약한 초전하"], [H`\mathcal{L}_{\text{SM}} = \underbrace{-\tfrac14 F_{\mu\nu}F^{\mu\nu}}_{\text{힘의 장}} + \underbrace{i\bar\psi\gamma^\mu D_\mu\psi}_{\text{물질과 상호작용}} + \underbrace{|D_\mu\phi|^2 - V(\phi)}_{\text{힉스}} + \underbrace{y\,\bar\psi\phi\psi}_{\text{질량}}`, "표준모형 라그랑지안을 줄여 쓴 것: 네 줄로 거의 모든 입자 물리를 담는다"], [H`E = mc^2,\qquad 1\ \text{eV} = 1.602\times10^{-19}\ \text{J}`, "질량과 에너지는 같은 것: 입자의 질량을 에너지 단위로 쓴다"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("페르미온과 보손", "스핀이 1/2 인 입자(쿼크, 렙톤)는 페르미온이라 한 상태에 하나만 들어간다(파울리 배타 원리) — 그래서 물질이 부피를 가진다. 스핀이 정수인 보손은 한 상태에 얼마든지 모일 수 있어 힘을 나르는 역할을 한다.")}
        ${fact("중력은 어디에?", "중력을 나르는 입자(중력자)는 아직 발견되지 않았고, 일반 상대성 이론을 양자장 이론과 합치는 일은 풀리지 않은 문제이다. 입자 하나 수준에서 중력은 전자기력보다 10³⁶배 넘게 약해서 입자 실험에는 거의 영향이 없다.")}
        ${fact("표준모형이 설명하지 못하는 것", "암흑 물질(우주 물질의 85%), 암흑 에너지, 우주에 물질이 반물질보다 많은 까닭, 중성미자 질량의 기원, 세 세대인 까닭과 질량 값들. 그래서 물리학자들은 표준모형 너머를 찾고 있다.")}
        ${fact("발견의 역사", "전자 1897(톰슨), 광자 1905(아인슈타인), 뮤온 1936, 쿼크의 존재 1968(SLAC 깊은 비탄성 산란), 맵시 1974, 타우 1975, 바닥 1977, 글루온 1979, W·Z 1983, 꼭대기 1995, 타우 중성미자 2000, 힉스 2012.")}
      </section>${selCard}` },
  proton: { name: "② 양성자 속으로", unit: "s", build: buildProton, update: updProton, dur: 56, stages: ST_P, cam: CAM_P[0], onStage: camStage(CAM_P), graph: graphProton, meter: protonMeter,
    panel: () => `<section class="card"><h2>양성자 속으로</h2>
      <p>원자에서 원자핵으로, 원자핵에서 양성자로, 양성자에서 쿼크와 글루온으로 들어가 본다. 크기가 너무 달라서 단계마다 그림의 배율을 바꾸었다.</p>
      ${lg([[CC[0], "빨강"], [CC[1], "초록"], [CC[2], "파랑 (색전하)"], [GLU, "글루온"], ["#ff6a5a", "양성자"], ["#8fa6c8", "중성자"]])}</section>
      ${graphCard("크기")}${graphCard("질량", "graph2", "쿼크 질량은 양성자 질량의 1%뿐. 나머지는 강한 힘의 에너지이다.")}
      ${stagesCard()}
      <section class="card"><h3>양성자와 중성자</h3><table class="cmp"><tr><th></th><th>양성자 p</th><th>중성자 n</th></tr>
        <tr><td>쿼크</td><td>$uud$</td><td>$udd$</td></tr><tr><td>전하</td><td>$\tfrac23+\tfrac23-\tfrac13=+1$</td><td>$\tfrac23-\tfrac13-\tfrac13=0$</td></tr>
        <tr><td>질량</td><td>938.272 MeV</td><td>939.565 MeV</td></tr><tr><td>수명</td><td>$> 10^{34}$ 년</td><td>878 s (홀로 있을 때)</td></tr>
        <tr><td>자기 모멘트</td><td>$+2.79\,\mu_N$</td><td>$-1.91\,\mu_N$</td></tr></table></section>
      ${eqCard("식", [[H`m_p c^2 = 938.27\ \text{MeV} \gg (2m_u + m_d)c^2 \approx 9\ \text{MeV}`, "양성자 질량의 99%는 쿼크의 질량이 아니다"], [H`\Delta E\,\Delta t \gtrsim \frac{\hbar}{2}`, "에너지가 잠깐 빌려지는 동안 가상 입자 쌍이 생긴다"], [H`\frac{\mu_p}{\mu_n} \approx -\frac32`, "쿼크 모형의 예언(실제 −1.46): 양성자 속 쿼크 구조의 첫 증거 가운데 하나"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("양성자 반지름 수수께끼", "전자로 잰 양성자 반지름은 0.88 fm, 뮤온 수소의 분광으로 잰 값은 0.84 fm 로 어긋났다(2010). 그 뒤 더 정밀한 전자 실험들이 0.84 fm 쪽으로 모이고 있다.")}
        ${fact("양성자 스핀 위기", "1988년 EMC 실험은 세 쿼크의 스핀이 양성자 스핀(1/2)의 약 30%만 설명함을 보였다. 나머지는 글루온의 스핀과 쿼크·글루온의 궤도 운동에서 온다.")}
        ${fact("깊은 비탄성 산란", "1968년 SLAC에서 전자를 양성자에 세게 부딪치자 전자가 크게 꺾여 튀었다. 러더포드가 원자핵을 찾은 것처럼, 양성자 속 단단한 점 입자(쿼크)를 찾은 실험이다(1990 노벨상).")}
        ${fact("격자 QCD", "공간과 시간을 격자로 나누어 슈퍼컴퓨터로 QCD를 직접 푸는 방법. 쿼크 질량과 결합 상수만 넣고 양성자 질량을 약 1% 정확도로 계산해 냈다(2008, BMW 연구진).")}
      </section>${selCard}` },
  qcd: { name: "③ 강한 힘과 가둠", unit: "s", build: buildQcd, update: updQcd, dur: 62, stages: ST_Q, cam: CAM_Q[0], onStage: camStage(CAM_Q), graph: graphQcd,
    panel: () => `<section class="card"><h2>강한 힘: 색전하와 가둠</h2>
      <p>쿼크를 묶는 힘은 <b>양자 색역학(QCD)</b>으로 설명한다. 전기력이 전하 한 종류(+, −)를 갖는다면, 강한 힘은 색전하 세 종류와 그 반색을 갖는다.</p>
      ${lg([[CC[0], "빨강"], [CC[1], "초록"], [CC[2], "파랑"], [ACC[0], "반빨강"], [ACC[1], "반초록"], [ACC[2], "반파랑"], ["#ffcf7a", "색 선속관(끈)"]])}</section>
      ${graphCard("그래프")}
      ${stagesCard()}
      <section class="card"><h3>전자기력과 강한 힘</h3><table class="cmp"><tr><th></th><th>전자기력 (QED)</th><th>강한 힘 (QCD)</th></tr>
        <tr><td>전하</td><td>+, − (한 종류)</td><td>빨강·초록·파랑과 반색</td></tr><tr><td>나르는 입자</td><td>광자 1가지</td><td>글루온 8가지</td></tr>
        <tr><td>나르는 입자의 전하</td><td>없음</td><td>있음 (색 + 반색)</td></tr><tr><td>멀어지면</td><td>약해진다 ($1/r^2$)</td><td>일정한 힘 (끈)</td></tr>
        <tr><td>결합 상수</td><td>$\alpha \approx 1/137$</td><td>$\alpha_s \approx 0.1 \sim 1$</td></tr></table></section>
      ${eqCard("식", [[H`\mathcal{L}_{\text{QCD}} = \bar q\,(i\gamma^\mu D_\mu - m)\,q - \tfrac14 G^a_{\mu\nu}G^{a\,\mu\nu}`, "QCD 라그랑지안 (a = 1, …, 8: 글루온 8가지)"], [H`G^a_{\mu\nu} = \partial_\mu A^a_\nu - \partial_\nu A^a_\mu + g_s f^{abc}A^b_\mu A^c_\nu`, "마지막 항: 글루온끼리의 상호작용 → 가둠과 점근적 자유의 뿌리"], [H`V(r) = -\frac43\frac{\alpha_s\hbar c}{r} + \sigma r,\quad \sigma \approx 0.9\ \text{GeV/fm}`, "코넬 퍼텐셜: 무거운 쿼코늄(J/ψ, Υ)의 에너지 준위를 잘 맞춘다"], [H`\alpha_s(Q^2) = \frac{\alpha_s(\mu^2)}{1 + \frac{\alpha_s(\mu^2)}{12\pi}(33 - 2n_f)\ln\frac{Q^2}{\mu^2}}`, "점근적 자유: 맛깔 수 n_f ≤ 16 이면 Q 가 클수록 α_s 가 작아진다"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("왜 하필 ‘색’?", "세 가지가 모이면 중성이 된다는 점이 빛의 삼원색과 닮아 붙인 이름일 뿐, 쿼크에 진짜 색이 있는 것은 아니다. 색의 수가 3이라는 것은 π⁰ → γγ 붕괴율과 e⁺e⁻ → 하드론 반응률이 3배인 데서 확인되었다.")}
        ${fact("끈 장력 15톤", "σ ≈ 0.9 GeV/fm = 1.4 × 10⁵ N. 원자핵보다 작은 거리에서 약 15톤의 무게와 같은 힘이 쿼크를 붙잡는다.")}
        ${fact("쿼크–글루온 플라스마", "온도가 약 2조 K 를 넘으면 가둠이 풀려 쿼크와 글루온이 자유롭게 흐르는 상태가 된다. 빅뱅 뒤 몇 μs 동안의 우주가 그랬고, RHIC와 LHC에서 무거운 원자핵을 부딪쳐 만들었다 — 거의 마찰 없는 ‘완벽한 액체’였다.")}
        ${fact("밀레니엄 문제", "QCD에서 가둠과 ‘질량 간극’을 수학적으로 엄밀하게 증명하는 일(양–밀스 존재와 질량 간극)은 클레이 수학 연구소의 상금 100만 달러 문제이다.")}
      </section>${selCard}` },
  build: { name: "④ 하드론 만들기", unit: "s", build: buildBuild, update: updBuild, dur: 80, stages: ST_B, cam: CAM_B[0], onStage: (i) => { applyPreset(i); if (!BL.camFit) { BL.camFit = true; camFit(CAM_B[0], 600); } }, bind: bindBuild, graph: graphBuild,
    panel: () => `<section class="card"><h2>하드론 만들기</h2>
      <p>쿼크와 반쿼크를 골라 담아 보자. <b>흰색(색 중성)</b>이 되는 묶음만 자연에 있다. 이름, 질량, 양자수가 바로 나온다. 아래 <b>단계</b>를 누르면 예시가 담긴다.</p>
      <div class="man" style="flex-direction:column;align-items:stretch"><div><span style="color:var(--dim)">쿼크 · 반쿼크</span></div><div id="bQ" class="qbtn"></div></div>
      <div class="man"><span style="min-width:62px">스핀</span><button type="button" id="bLo">낮게 (↑↓)</button><button type="button" id="bHi">나란히 (↑↑)</button><button type="button" id="bClr" style="margin-left:auto">모두 빼기</button></div>
      <div class="man"><span style="min-width:62px">담은 것</span><span id="bList" class="qbtn"></span></div>
      <div id="bRes" class="eq" style="font-size:13.5px;line-height:1.7"></div></section>
      ${graphCard("하드론의 무리")}
      ${stagesCard()}
      <section class="card"><h3>규칙</h3><table class="cmp"><tr><th>묶음</th><th>색</th><th>예</th></tr>
        <tr><td>쿼크 3 (바리온)</td><td>빨강+초록+파랑</td><td>$p,\ n,\ \Lambda,\ \Omega^-$</td></tr><tr><td>반쿼크 3 (반바리온)</td><td>반색 세 가지</td><td>$\bar p,\ \bar n$</td></tr>
        <tr><td>쿼크 1 + 반쿼크 1 (중간자)</td><td>색 + 그 반색</td><td>$\pi,\ K,\ J/\psi$</td></tr><tr><td>쿼크 4 + 반쿼크 1</td><td>펜타쿼크</td><td>$P_c(4312)$</td></tr><tr><td>쿼크 2, 쿼크 1 …</td><td>흰색 불가</td><td>없음</td></tr></table></section>
      ${eqCard("식", [[H`Q = I_3 + \tfrac12\,(B + S + C + B' + T)`, "겔만–니시지마 공식: 전하를 아이소스핀과 맛깔 양자수로"], [H`3 \otimes 3 \otimes 3 = 10 \oplus 8 \oplus 8 \oplus 1`, "u, d, s 세 맛깔로 만든 바리온의 무리: 십중항과 팔중항"], [H`3 \otimes \bar 3 = 8 \oplus 1`, "중간자의 무리: 팔중항 + 일중항 (= 구중항)"], [H`m_{\Sigma^*} - m_\Delta \approx m_{\Xi^*} - m_{\Sigma^*} \approx m_{\Omega} - m_{\Xi^*} \approx 150\ \text{MeV}`, "기묘 쿼크 하나가 더해질 때마다 약 150 MeV 무거워진다 → Ω⁻ 질량 예언"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("입자 동물원", "1950~60년대 가속기에서 수백 가지 하드론이 쏟아지자 페르미는 “입자 이름을 다 외울 수 있었다면 식물학자가 되었을 것”이라고 했다. 쿼크 모형(겔만·츠바이크, 1964)이 이 동물원을 몇 가지 쿼크의 조합으로 정리했다.")}
        ${fact("‘쿼크’라는 이름", "겔만은 제임스 조이스의 소설 《피네간의 경야》의 구절 “Three quarks for Muster Mark!” 에서 이름을 따왔다. 셋이라는 수가 마음에 들었다고 한다.")}
        ${fact("하드론 질량의 어림", "가벼운 하드론의 질량은 ‘구성 쿼크’ 질량(u, d 약 340 MeV, s 약 490 MeV)을 더하고 스핀끼리의 상호작용을 보태면 대략 맞는다. 이 실험실의 ‘어림값’도 이렇게 계산했다.")}
      </section>${selCard}` },
  nuc: { name: "⑤ 원자핵과 원자", unit: "s", build: buildNuc, update: updNuc, dur: 56, stages: ST_N, cam: CAM_N[0], onStage: camStage(CAM_N), graph: graphNuc,
    panel: () => `<section class="card"><h2>원자핵과 원자</h2>
      <p>양성자와 중성자가 모여 원자핵이 되고, 원자핵이 전자를 붙잡아 원자가 된다. 쿼크 사이의 강한 힘에서 핵력이, 광자를 주고받는 전자기력에서 원자가 나온다.</p>
      ${lg([["#ff7a6a", "양성자"], ["#8fb0d8", "중성자"], ["#5fd0ff", "전자"], ["#ffe680", "광자"]])}</section>
      ${graphCard("그래프")}
      ${stagesCard()}
      <section class="card"><h3>결합 에너지</h3><table class="cmp"><tr><th>원자핵</th><th>구성</th><th>결합 에너지</th><th>핵자당</th></tr>
        <tr><td>중수소 ²H</td><td>p + n</td><td>2.22 MeV</td><td>1.11 MeV</td></tr><tr><td>헬륨-4 ⁴He</td><td>2p + 2n</td><td>28.3 MeV</td><td>7.07 MeV</td></tr>
        <tr><td>철-56 ⁵⁶Fe</td><td>26p + 30n</td><td>492 MeV</td><td>8.79 MeV</td></tr><tr><td>우라늄-238</td><td>92p + 146n</td><td>1802 MeV</td><td>7.57 MeV</td></tr></table>
        <p style="font-size:12.5px">비교: 수소 원자의 전자를 떼는 데는 13.6 eV — 원자핵의 결합은 그보다 약 백만 배 세다.</p></section>
      ${eqCard("식", [[H`V(r) = -\frac{g^2}{4\pi}\,\frac{e^{-r/\lambda}}{r},\qquad \lambda = \frac{\hbar}{m_\pi c} \approx 1.4\ \text{fm}`, "유카와 퍼텐셜: 주고받는 입자의 질량이 힘의 도달 거리를 정한다"], [H`B = \left(Z m_p + N m_n - M_{\text{핵}}\right)c^2`, "결합 에너지 = 질량 결손 × c²"], [H`B(A,Z) = a_V A - a_S A^{2/3} - a_C\frac{Z(Z-1)}{A^{1/3}} - a_A\frac{(A-2Z)^2}{A}`, "액체 방울 모형(베테–바이츠체커): 그래프의 노란 곡선"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("유카와의 예언", "유카와 히데키는 1935년 핵력의 도달 거리(약 1.4 fm)에서 거꾸로 전자의 약 200배 질량을 가진 입자를 예언했다. 1947년 파이온이 발견되어 1949년 일본 첫 노벨상을 받았다.")}
        ${fact("딱딱한 속", "두 핵자가 0.5 fm 보다 가까워지면 핵력은 세게 밀어낸다. 그래서 원자핵의 밀도는 어느 원자핵이나 거의 같다(약 2.3 × 10¹⁷ kg/m³).")}
        ${fact("빅뱅 핵합성", "우주가 생기고 약 3분 사이에 양성자와 중성자가 모여 질량으로 약 25%의 헬륨-4 가 만들어졌다. 관측된 헬륨과 중수소의 양이 이 계산과 맞는다.")}
      </section>${selCard}` },
  weak: { name: "⑥ 약한 힘: 베타 붕괴", unit: "s", build: buildWeak, update: updWeak, dur: 56, stages: ST_W, cam: CAM_W[0], onStage: camStage(CAM_W), graph: graphWeak,
    panel: () => `<section class="card"><h2>약한 힘: 베타 붕괴</h2>
      <p>약한 힘은 쿼크와 렙톤의 <b>종류(맛깔)를 바꾸는</b> 유일한 힘이다. 중성자가 양성자로 바뀌는 베타 붕괴를 쿼크 수준에서 따라가 본다.</p>
      ${lg([["#c77dff", "W 보손"], ["#5fd0ff", "전자"], ["#8fe9c8", "반중성미자"], [PART.u.col, "위 쿼크"], [PART.d.col, "아래 쿼크"]])}</section>
      ${graphCard("그래프")}
      ${stagesCard()}
      <section class="card"><h3>네 가지 힘</h3><table class="cmp"><tr><th>힘</th><th>나르는 입자</th><th>도달 거리</th><th>상대 세기*</th></tr>
        <tr><td>강한 힘</td><td>글루온</td><td>약 1 fm (가둠)</td><td>1</td></tr><tr><td>전자기력</td><td>광자</td><td>무한</td><td>$10^{-2}$</td></tr>
        <tr><td>약한 힘</td><td>W, Z</td><td>$2.5\times10^{-3}$ fm</td><td>$10^{-6}$</td></tr><tr><td>중력</td><td>(중력자?)</td><td>무한</td><td>$10^{-38}$</td></tr></table>
        <p style="font-size:12.5px">* 1 GeV 쯤 에너지에서 두 양성자 사이의 대략적인 세기.</p></section>
      ${eqCard("식", [[H`n \to p + e^- + \bar\nu_e,\qquad d \to u + W^-,\quad W^- \to e^- + \bar\nu_e`, "베타 붕괴: 핵자 수준과 쿼크 수준"], [H`\frac{G_F}{\sqrt2} = \frac{g^2}{8M_W^2},\qquad G_F = 1.166\times10^{-5}\ \text{GeV}^{-2}`, "페르미 상수는 무거운 W 보손에서 나온다"], [H`\lambda = \frac{\hbar}{M_W c} \approx 2.5\times10^{-18}\ \text{m}`, "약한 힘의 도달 거리"], [H`\frac{1}{q^2 - M_W^2} \approx -\frac{1}{M_W^2}\quad (q^2 \ll M_W^2)`, "낮은 에너지에서 W 의 전파 인자가 아주 작다 → 약하다"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("왼손잡이 힘", "W 보손은 왼손잡이(스핀이 운동 방향과 반대인) 입자에만 작용한다. 1957년 우젠슝의 코발트-60 실험이 거울 대칭(반전성)이 깨진 것을 보였다.")}
        ${fact("태양이 타는 것도", "태양의 핵융합 첫 단계 p + p → d + e⁺ + ν_e 는 양성자 하나가 중성자로 바뀌는 약한 힘의 일이다. 약해서 아주 느리기 때문에 태양이 100억 년 동안 천천히 탄다.")}
        ${fact("중성미자 진동", "중성미자는 날아가며 전자·뮤온·타우 중성미자 사이를 오간다(1998 슈퍼카미오칸데, 2001 SNO). 질량이 0이 아니라는 증거로, 표준모형을 넘어서는 첫 실험 결과로 꼽힌다(2015 노벨상).")}
        ${fact("CKM 행렬", "쿼크는 W 를 내며 같은 세대뿐 아니라 다른 세대의 쿼크로도 바뀔 수 있다(예: s → u). 그 비율을 정리한 것이 CKM 행렬이고, 그 속의 복소수 위상이 물질과 반물질의 차이(CP 깨짐)를 만든다(2008 노벨상).")}
      </section>${selCard}` },
  higgs: { name: "⑦ 힉스 메커니즘", unit: "s", build: buildHiggs, update: updHiggs, dur: 58, stages: ST_H, cam: CAM_H[0], onStage: camStage(CAM_H), graph: graphHiggs,
    panel: () => `<section class="card"><h2>힉스 메커니즘</h2>
      <p>게이지 대칭은 W·Z 와 페르미온의 질량을 허락하지 않는다. 그런데 실제로는 질량이 있다. 공간을 가득 채운 <b>힉스 장</b>이 대칭을 ‘숨기면서’ 질량을 주는 방법을 본다.</p>
      ${lg([["#5a4cc8", "힉스 퍼텐셜"], ["#ffd24a", "장의 값 · 힉스 장"], ["#ffe680", "광자"], ["#5fd0ff", "전자"], ["#ff5c9a", "꼭대기 쿼크"]])}</section>
      ${graphCard("그래프", "graph", "", 520)}
      ${stagesCard()}
      <section class="card"><h3>질량은 어디서?</h3><table class="cmp"><tr><th>입자</th><th>질량의 출처</th></tr>
        <tr><td>W, Z</td><td>힉스 장 (골드스톤 보손을 먹음)</td></tr><tr><td>쿼크, 전자, 뮤온, 타우</td><td>힉스 장과의 유카와 결합</td></tr>
        <tr><td>광자, 글루온</td><td>질량 0 (대칭이 남아 있음)</td></tr><tr><td>중성미자</td><td>아직 모른다</td></tr>
        <tr><td>양성자·중성자 (우리 몸)</td><td>대부분 강한 힘의 에너지 (②탭)</td></tr></table></section>
      ${eqCard("식", [[H`V(\phi) = -\mu^2\,\phi^\dagger\phi + \lambda\,(\phi^\dagger\phi)^2,\qquad \langle\phi\rangle = \frac{v}{\sqrt2},\ v = \frac{\mu}{\sqrt\lambda} \approx 246\ \text{GeV}`, "멕시코 모자 퍼텐셜과 진공 기댓값"], [H`m_W = \tfrac12 g v,\qquad m_Z = \tfrac12\sqrt{g^2 + g'^2}\,v,\qquad m_\gamma = 0`, "W·Z 질량 (g, g′: 약한 힘의 결합 상수)"], [H`m_f = \frac{y_f\,v}{\sqrt2}`, "페르미온 질량 = 유카와 결합 × v/√2"], [H`m_H = \sqrt{2\lambda}\,v = 125.2\ \text{GeV} \;\Rightarrow\; \lambda \approx 0.13`, "힉스 보손 질량에서 자기 결합 λ 를 안다"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("여섯 사람의 1964년", "앙글레르와 브라우트, 힉스, 구랄닉·하겐·키블이 1964년 거의 동시에 이 메커니즘을 발표했다. 2013년 힉스와 앙글레르가 노벨상을 받았다(브라우트는 2011년 세상을 떠났다).")}
        ${fact("진공은 안전할까?", "재어 본 힉스와 꼭대기 쿼크의 질량으로 계산하면, 우리 우주의 진공은 아주 오래가는 ‘준안정’ 상태로 보인다. 다른 진공으로 바뀔 확률은 우주 나이보다 비교할 수 없이 긴 시간에 한 번 꼴이다.")}
        ${fact("‘신의 입자’?", "레더먼의 책 제목에서 온 별명이지만, 물리학자들은 잘 쓰지 않는다. 출판사가 원래 제목 ‘빌어먹을 입자(Goddamn Particle)’를 바꾼 것이라는 이야기가 있다.")}
        ${fact("다음 질문: 힉스 자기 결합", "힉스 보손 두 개가 한꺼번에 생기는 반응을 재면 퍼텐셜의 모양(λ)을 직접 확인할 수 있다. 고광도 LHC(2030년대)의 큰 목표이다.")}
      </section>${selCard}` },
};
