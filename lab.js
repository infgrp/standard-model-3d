// ═════════════════════════ 표준모형 실험실 ═════════════════════════
const H = String.raw;   // 수식(KaTeX)의 역슬래시를 그대로 둔다
const v3 = (x, y, z = 0) => new V(x, y, z);
camera.lowerRadiusLimit = 1; camera.upperRadiusLimit = 170;
let WT = 0;   // 멈춰 있어도 흐르는 시계

// ───────── KaTeX: 설명판·자막·이름표의 $…$ 를 수식으로 ─────────
const KX = { ok: false };
const MATH_OPT = { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false };
function math(el) { if (KX.ok && el && el.textContent.indexOf("$") >= 0) { try { renderMathInElement(el, MATH_OPT); } catch (e) { /* 무시 */ } } }
(function loadKatex() {
  const base = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "katex.min.css"; document.head.appendChild(l);
  const s1 = document.createElement("script"); s1.src = base + "katex.min.js";
  s1.onload = () => { const s2 = document.createElement("script"); s2.src = base + "contrib/auto-render.min.js"; s2.onload = () => { KX.ok = true; ["panel", "cap", "tags"].forEach((id) => math($(id))); }; document.head.appendChild(s2); };
  document.head.appendChild(s1);
})();
const mathObs = new MutationObserver((ms) => { if (!KX.ok) return; const seen = new Set(); for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el && !seen.has(el)) { seen.add(el); math(el); } } });
["panel", "cap", "tags"].forEach((id) => mathObs.observe($(id), { childList: true, subtree: true }));

// ───────── 공용 도구 ─────────
const lg = (a) => `<div class="legend">${a.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
function hlRows(id, i, map) { const el = $(id); if (!el) return; el.querySelectorAll("tr[data-s]").forEach((r) => { const m = map(+r.dataset.s); r.classList.toggle("hl", m === i || (m instanceof Array && m.includes(i))); }); }
const hsh = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 0.5) * 43758.5453; return s - Math.floor(s); };
function wl2rgb(w) {
  if (w < 380) return [0.74, 0.48, 1];     // 자외선: 보랏빛으로 표시
  if (w > 750) return [0.78, 0.2, 0.16];   // 적외선: 어두운 빨강으로 표시
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = -(w - 440) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = -(w - 510) / 20; }
  else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = -(w - 645) / 65; } else r = 1;
  const f = w < 420 ? 0.45 + (0.55 * (w - 380)) / 40 : w > 700 ? 0.35 + (0.65 * (750 - w)) / 50 : 1;
  return [r * f, g * f, b * f].map((v) => Math.pow(v, 0.8));
}
const wlHex = (nm) => "#" + wl2rgb(nm).map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, "0")).join("");
const wlName = (nm) => nm < 380 ? "자외선" : nm < 430 ? "보라" : nm < 495 ? "파랑" : nm < 570 ? "초록" : nm < 590 ? "노랑" : nm < 620 ? "주황" : nm <= 750 ? "빨강" : "적외선";
const HC = 1239.84;                       // hc (eV·nm)
const eph = (nm) => HC / nm;              // 빛알 하나의 에너지 (eV)
const fOf = (nm) => 299792.458 / nm;      // 진동수 (×10¹² Hz)
const f14 = (nm) => 2997.92458 / nm;      // 진동수 (×10¹⁴ Hz)
const fx = (x, d = 2) => x.toFixed(d).replace("-", "−");
let TRASH = [];
const keep = (x) => { TRASH.push(x); return x; };
// 좁은 화면(세로로 긴 3D 창)에서는 카메라를 뒤로 물려 장면이 잘리지 않게
function fitR(r) { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight); return r * Math.pow(Math.max(1, 1.35 / asp), 0.85); }
function camFit(c, ms) { camTo(c[0], fitR(c[1]), c[2], c[3], ms); }
// 보이지 않는 누르기 판: 작은 구조도 쉽게 눌러 설명을 볼 수 있게
function pickZone(w, h, pos, info) { const m = B.MeshBuilder.CreatePlane("pz", { width: w, height: h, sideOrientation: B.Mesh.DOUBLESIDE }, scene); m.position.copyFrom(pos); m.visibility = 0; m.metadata = { info }; if (glow) glow.addExcludedMesh(m); return m; }
function sweep() { TRASH.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = []; PTS.length = 0; stars(); }
function emat(hex, a = 1) { const m = keep(new B.StandardMaterial("em", scene)); m.disableLighting = true; m.emissiveColor = C3.FromHexString(hex); m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); if (a < 1) m.alpha = a; m.backFaceCulling = false; return m; }
function metal(hex, e = 0.1) { const m = keep(new B.StandardMaterial("mt", scene)); m.diffuseColor = C3.FromHexString(hex); m.emissiveColor = C3.FromHexString(hex).scale(e); m.specularColor = new C3(0.85, 0.85, 0.85); m.specularPower = 48; m._base = C3.FromHexString(hex); m._e = e; return m; }
function ball(d, pos, mat, info, seg = 20) { const m = B.MeshBuilder.CreateSphere("b", { diameter: d, segments: seg }, scene); m.material = mat; m.position.copyFrom(pos); if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function box(w, h, d, pos, mat, info) { const m = B.MeshBuilder.CreateBox("bx", { width: w, height: h, depth: d }, scene); m.position.copyFrom(pos); m.material = mat; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function cyl(d, h, pos, mat, info, o = {}) { const m = B.MeshBuilder.CreateCylinder("cy", { diameter: d, height: h, tessellation: o.tess ?? 40, diameterTop: o.dt, diameterBottom: o.db }, scene); m.position.copyFrom(pos); m.material = mat; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function vcMat(e = 0.25) { const m = keep(new B.StandardMaterial("vc", scene)); m.diffuseColor = C3.White(); m.emissiveColor = new C3(e, e, e); m.specularColor = new C3(0.25, 0.25, 0.25); return m; }   // 색 = 인스턴스 색(빛을 받는 재질)
function glassMat() { const m = keep(new B.StandardMaterial("gls", scene)); m.diffuseColor = C3.FromHexString("#9fc8e8"); m.emissiveColor = C3.FromHexString("#0b1a2a"); m.specularColor = new C3(0.9, 0.9, 0.9); m.specularPower = 90; m.alpha = 0.1; m.backFaceCulling = false; m.disableDepthWrite = true;
  const ef = new B.FresnelParameters(); ef.bias = 0.1; ef.power = 2.5; ef.leftColor = C3.FromHexString("#5d8fb8"); ef.rightColor = C3.Black(); m.emissiveFresnelParameters = ef;
  const of = new B.FresnelParameters(); of.bias = 0.15; of.power = 2.2; of.leftColor = new C3(0.75, 0.75, 0.75); of.rightColor = new C3(0.08, 0.08, 0.08); m.opacityFresnelParameters = of; return m; }
const noGlow = (m) => { if (glow) glow.addExcludedMesh(m); return m; };
const lite = (nm, k = 0.4) => "#" + wl2rgb(nm).map((v) => Math.round((clamp(v) * (1 - k) + k) * 255).toString(16).padStart(2, "0")).join("");
function setGlow() { if (glow) { glow.intensity = 0.55; } }
const wire = (path, r, mat, info) => tube(path, () => r, mat, info, 10);
function orient(m, dir) { m.rotationQuaternion = upTo(dir, new B.Quaternion()); return m; }   // 메시의 위(+y)를 dir 쪽으로
// 고칠 수 있는 관(빛의 물결)
function wtube(n, radius, mat) {
  const path = []; for (let i = 0; i < n; i++) path.push(new V(i * 0.01, Math.sin(i) * 0.001, 0));
  const m = B.MeshBuilder.CreateTube("wt", { path, radius, tessellation: 8, updatable: true, cap: B.Mesh.NO_CAP }, scene);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; m._path = path; m._r = radius; return m;
}
function setTube(m, fn) { const p = m._path; for (let i = 0; i < p.length; i++) fn(i, p[i], p.length); B.MeshBuilder.CreateTube("wt", { path: p, radius: m._r, instance: m }); }
const perpOf = (d) => { const p = V.Cross(d, new V(0, 0, 1)); if (p.lengthSquared() < 1e-4) V.CrossToRef(d, new V(1, 0, 0), p); return p.normalize(); };
class Pho {   // 빛알(광자) 하나: 파장에 맞는 색과 물결
  constructor(len = 2.2, amp = 0.2, r = 0.05, n = 150) { this.len = len; this.amp = amp; this.mat = emat("#ffffff"); this.m = wtube(n, r, this.mat); this.m.setEnabled(false); this.nm = 0; this.lv = 0.2; }
  color(nm) { if (nm !== this.nm) { this.nm = nm; const c = wl2rgb(nm); this.mat.emissiveColor.set(c[0], c[1], c[2]); this.lv = 0.17 * Math.pow(nm / 400, 0.85); } }
  place(head, dir, nm, s = 1, perp) {
    this.color(nm); perp = perp || perpOf(dir); const L = this.len * s, A = this.amp * s, lv = this.lv * s;
    setTube(this.m, (i, p, n) => { const u = i / (n - 1), q = -L + u * L, env = Math.sin(Math.PI * u) ** 2, w = A * env * Math.sin((2 * Math.PI * q) / lv); p.set(head.x + dir.x * q + perp.x * w, head.y + dir.y * q + perp.y * w, head.z + dir.z * q + perp.z * w); });
    this.m.setEnabled(true);
  }
  hide() { this.m.setEnabled(false); }
}
function beamMesh(from, to, r0, r1) {   // 등에서 나가는 빛줄기(원뿔)
  const d = from.subtract(to), L = d.length(), m = B.MeshBuilder.CreateCylinder("beam", { height: L, diameterTop: 2 * r0, diameterBottom: 2 * r1, tessellation: 40, cap: B.Mesh.NO_CAP }, scene);
  orient(m, d); m.position.copyFrom(V.Center(from, to)); m.isPickable = false;
  const mat = keep(new B.StandardMaterial("bmm", scene)); mat.disableLighting = true; mat.emissiveColor = C3.White(); mat.alpha = 0.1; mat.backFaceCulling = false; mat.disableDepthWrite = true; m.material = mat;
  if (glow) glow.addExcludedMesh(m);
  m.setCol = (nm, a) => { const c = wl2rgb(nm); mat.emissiveColor.set(c[0], c[1], c[2]); mat.alpha = a; m.setEnabled(a > 0.005); };
  return m;
}
function lampMesh(pos, to, info) {   // 빛을 내는 등(몸통 + 색 필터)
  const d = to.subtract(pos).normalize();
  const body = cyl(1.9, 2.4, pos.subtract(d.scale(1.25)), M("#3b4556", { e: 0.2, s: 0.5 }), info); orient(body, d);
  const rim = B.MeshBuilder.CreateTorus("lr", { diameter: 1.95, thickness: 0.18, tessellation: 40 }, scene); orient(rim, d); rim.position.copyFrom(pos.subtract(d.scale(0.05))); rim.material = M("#7b8799", { e: 0.25, s: 0.7 }); rim.isPickable = false;
  const fm = keep(new B.StandardMaterial("flt", scene)); fm.disableLighting = true; fm.emissiveColor = C3.White(); fm.backFaceCulling = false;
  const f = cyl(1.6, 0.06, pos, fm); orient(f, d);
  return { body, f, setCol: (nm, on) => { const c = wl2rgb(nm), k = on ? 1 : 0.18; fm.emissiveColor.set(c[0] * k, c[1] * k, c[2] * k); } };
}
function texPlane(w, h, pw, ph, pos, info) {   // 글씨·눈금을 그리는 판(DynamicTexture)
  const dt = keep(new B.DynamicTexture("dt", { width: pw, height: ph }, scene, true)); dt.hasAlpha = true;
  const mat = keep(new B.StandardMaterial("dtm", scene)); mat.diffuseTexture = dt; mat.useAlphaFromDiffuseTexture = true; mat.emissiveColor = C3.White(); mat.disableLighting = true; mat.backFaceCulling = false;
  const m = B.MeshBuilder.CreatePlane("tp", { width: w, height: h }, scene); m.material = mat; m.position.copyFrom(pos);
  if (info) m.metadata = { info }; else m.isPickable = false; if (glow) glow.addExcludedMesh(m);
  m.g = dt.getContext(); m.dt = dt; m.W = pw; m.H = ph; return m;
}
// 점 구름: 더해지며 빛나는 둥근 점
B.Effect.ShadersStore.ptsVertexShader = `precision highp float;
attribute vec3 position; attribute vec4 color;
uniform mat4 worldViewProjection; uniform float ps, size, alpha;
varying vec4 vC;
void main() { gl_Position = worldViewProjection * vec4(position, 1.0); gl_PointSize = clamp(size * ps / gl_Position.w, 1.5, 40.0); vC = vec4(color.rgb, color.a * alpha); }`;
B.Effect.ShadersStore.ptsFragmentShader = `precision highp float;
varying vec4 vC;
void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(vC.rgb, vC.a * k * k); }`;
const PTS = [];
scene.onBeforeRenderObservable.add(() => { const pm = camera.getProjectionMatrix(); if (!pm) return; const ps = pm.m[5] * engine.getRenderHeight() * 0.5; for (const m of PTS) m.setFloat("ps", ps); });
function pts(pos, col, size, alpha = 1) {
  const n = pos.length / 3, m = new B.Mesh("pts", scene), idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i;
  m.setVerticesData(B.VertexBuffer.PositionKind, pos, false); m.setVerticesData(B.VertexBuffer.ColorKind, col, false, 4); m.setIndices(idx);
  const mat = new B.ShaderMaterial("ptsM", scene, "pts", { attributes: ["position", "color"], uniforms: ["worldViewProjection", "ps", "size", "alpha"], needAlphaBlending: true });
  mat.pointsCloud = true; mat.alphaMode = B.Engine.ALPHA_ADD; mat.backFaceCulling = false; mat.disableDepthWrite = true;
  mat.setFloat("size", size); mat.setFloat("alpha", alpha); mat.setFloat("ps", 500);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; PTS.push(mat); keep(mat);
  if (glow) glow.addExcludedMesh(m);
  return m;
}
function stars() {   // 먼 별빛 배경
  const N = 2200, P = new Float32Array(N * 3), C = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const z = hsh(i, 1) * 2 - 1, a = hsh(i, 5) * 2 * Math.PI, q = Math.sqrt(1 - z * z), r = 300 + 120 * hsh(i, 2), w = hsh(i, 3), c = w < 0.15 ? [1, 0.85, 0.7] : w < 0.3 ? [0.7, 0.85, 1] : [0.9, 0.93, 1];
    P.set([q * Math.cos(a) * r, z * r, q * Math.sin(a) * r], i * 3); C.set([c[0], c[1], c[2], 0.3 + 0.6 * hsh(i, 4) ** 3], i * 4);
  }
  return pts(P, C, 1.3, 0.8);
}
// 입자 묶음(전자): 빛나는 작은 공
function swarm(n, hex, d = 0.22) { const s = new Dyn(sphereM(10), n, "#ffffff", null, emat(hex)); s.on = new Uint8Array(n); s.p = []; s.v = []; s.a = new Float32Array(n); s.d = d; for (let i = 0; i < n; i++) { s.p.push(new V()); s.v.push(new V()); s.hide(i); } s.flush(); s.free = () => { for (let i = 0; i < n; i++) if (!s.on[i]) return i; return -1; }; s.clear = () => { s.on.fill(0); for (let i = 0; i < n; i++) s.hide(i); s.flush(); }; return s; }
function signSprite(pos, parent) { const m = B.MeshBuilder.CreatePlane("sg", { size: 0.5 }, scene); m.position.copyFrom(pos); if (parent) m.parent = parent; m.billboardMode = B.Mesh.BILLBOARDMODE_ALL; m.isPickable = false; if (glow) glow.addExcludedMesh(m); return m; }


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


// ═════════════════════════ 색전하·쿼크·글루온 그림 도구 ═════════════════════════
// 색전하 0 빨강, 1 초록, 2 파랑. 반쿼크는 반색(청록 = 반빨강, 자홍 = 반초록, 노랑 = 반파랑)
const CC = ["#ff3d3d", "#36e06a", "#3f7bff"], ACC = ["#3ff0ff", "#ff4fe0", "#ffe23f"];
const CNM = ["빨강", "초록", "파랑"], ACNM = ["반빨강", "반초록", "반파랑"];
const colOf = (ci, anti) => (anti ? ACC : CC)[ci];
const GLU = "#fff1c4";
function instMat() { const m = keep(new B.StandardMaterial("im", scene)); m.diffuseColor = new C3(1.25, 1.25, 1.25); m.emissiveColor = new C3(0.22, 0.22, 0.22); m.specularColor = C3.Black(); return m; }   // 인스턴스 색을 받는 재질(빛을 받아야 색이 나온다)
function shellMat(hex, a = 0.15, rim = "#ffffff") {   // 속이 비치는 껍질: 가장자리만 은은히 빛난다
  const m = keep(new B.StandardMaterial("sh", scene)), c = C3.FromHexString(hex);
  m.diffuseColor = c; m.emissiveColor = c.scale(0.08); m.specularColor = new C3(0.35, 0.35, 0.35); m.specularPower = 64; m.alpha = a; m.backFaceCulling = true;
  const ef = new B.FresnelParameters(); ef.bias = 0.15; ef.power = 2.4; ef.leftColor = C3.FromHexString(rim); ef.rightColor = C3.Black(); m.emissiveFresnelParameters = ef;
  return m;
}
const qTex = (f, anti) => anti ? H`\bar{${f}}` : f;
function quarkInfo(f, anti, ci) {
  const p = PART[f];
  return `<b>${anti ? "반" : ""}${p.ko} ($${qTex(f, anti)}$)</b> — 전하 <b>${anti ? qFrac({ q: [-p.q[0], p.q[1]] }) : qFrac(p)}</b>, 질량 ${mevTxt(p.m)}, 스핀 1/2.` +
    (ci == null ? "" : `<br>지금 색전하는 <b style="color:${colOf(ci, anti)}">${(anti ? ACNM : CNM)[ci]}</b>. 색은 글루온을 주고받을 때마다 바뀌지만, 하드론 전체는 늘 ‘흰색(색 중성)’이다.`);
}
class Quark {   // 쿼크 하나: 빛나는 알맹이 + 색 후광 (+ 반쿼크는 흰 고리)
  constructor(f, anti, pos, s = 1, o = {}) {
    this.f = f; this.anti = !!anti; this.s = s; this.ci = o.ci ?? 0;
    this.cm = emat(colOf(this.ci, anti)); this.hm = emat(colOf(this.ci, anti), 0.16); this.hm.alphaMode = B.Engine.ALPHA_ADD;
    this.core = ball(0.62 * s, pos, this.cm, " ", 24); this.halo = ball(1.5 * s, pos, this.hm, null, 24);
    this.core.metadata = { info: quarkInfo(f, anti, this.ci) }; noGlow(this.halo);
    this.ring = null;
    if (anti) { this.ring = B.MeshBuilder.CreateTorus("ar", { diameter: 0.95 * s, thickness: 0.07 * s, tessellation: 40 }, scene); this.ring.material = emat("#ffffff"); this.ring.isPickable = false; this.ring.position.copyFrom(pos); }
    this.tag = o.noTag ? null : tag(`$${qTex(f, anti)}$`, () => (this.on && showTags ? this.core.position.add(v3(0, 0.75 * s, 0)) : null), "big");
    this.p = pos.clone(); this.on = true; this.spin = null;
  }
  setPos(p) { this.p.copyFrom(p); this.core.position.copyFrom(p); this.halo.position.copyFrom(p); if (this.ring) { this.ring.position.copyFrom(p); this.ring.rotation.x = 0.6 + WT * 0.8; this.ring.rotation.y = WT * 0.5; } }
  setCol(ci) {
    if (ci === this.ci) return; this.ci = ci; const c = C3.FromHexString(colOf(ci, this.anti));
    this.cm.emissiveColor.copyFrom(c); this.hm.emissiveColor.copyFrom(c); this.core.metadata.info = quarkInfo(this.f, this.anti, ci);
  }
  mixCol(c1, c2, k) {   // 글루온을 주고받는 순간 색이 바뀌어 가는 모습
    const a = C3.FromHexString(colOf(c1, this.anti)), b = C3.FromHexString(colOf(c2, this.anti)), c = C3.Lerp(a, b, smooth(0, 1, k));
    this.cm.emissiveColor.copyFrom(c); this.hm.emissiveColor.copyFrom(c); this.ci = k < 0.5 ? c1 : c2; this.core.metadata.info = quarkInfo(this.f, this.anti, this.ci);
  }
  show(on) { this.on = on; this.core.setEnabled(on); this.halo.setEnabled(on); if (this.ring) this.ring.setEnabled(on); if (this.spin) this.spin.setEnabled(on); }
  scale(k) { this.core.scaling.setAll(k); this.halo.scaling.setAll(k); if (this.ring) this.ring.scaling.setAll(k); }
  addSpin(up = true) {   // 스핀 화살표
    const m = B.MeshBuilder.CreateCylinder("sp", { height: 1.1 * this.s, diameterTop: 0, diameterBottom: 0.22 * this.s, tessellation: 16 }, scene);
    m.material = emat("#ffffff", 0.85); m.isPickable = false; noGlow(m); this.spin = m; this.spinUp = up; return m;
  }
  setFlavor(f) { if (f === this.f) return; this.f = f; if (this.tag) this.tag.el.innerHTML = `$${qTex(f, this.anti)}$`; this.core.metadata.info = quarkInfo(f, this.anti, this.ci); }
  dispose() { [this.core, this.halo, this.ring, this.spin].forEach((m) => m && m.dispose()); [this.cm, this.hm].forEach((m) => m.dispose()); if (this.tag) { this.tag.el.remove(); tags = tags.filter((x) => x !== this.tag); } }
  placeSpin() { if (!this.spin) return; this.spin.position.copyFrom(this.p.add(v3(0, this.spinUp ? 0.62 : -0.62, 0).scale(this.s))); this.spin.rotation.z = this.spinUp ? 0 : Math.PI; }
}
class Gluon {   // 글루온: 꼬불꼬불한 용수철 줄 + 두 색 알갱이(색 + 반색)
  constructor(r = 0.05, n = 120) {
    this.mat = emat(GLU); this.m = wtube(n, r, this.mat); this.m.setEnabled(false);
    this.b1 = ball(0.3, V.Zero(), emat("#ffffff")); this.b2 = ball(0.3, V.Zero(), emat("#ffffff")); this.b1.setEnabled(false); this.b2.setEnabled(false);
  }
  place(A, Bp, ph = 0, amp = 0.2, coils = null, alpha = 1) {
    const d = Bp.subtract(A), L = d.length(); if (L < 1e-3) return this.hide();
    const u = d.scale(1 / L), p1 = perpOf(u), p2 = V.Cross(u, p1), nc = coils ?? Math.max(3, Math.round(L * 2.2));
    setTube(this.m, (i, p, n) => { const s = i / (n - 1), w = 2 * Math.PI * nc * s + ph, e = Math.sin(Math.PI * s) ** 0.35, a = amp * e;
      p.set(A.x + d.x * s + (p1.x * Math.cos(w) + p2.x * Math.sin(w)) * a, A.y + d.y * s + (p1.y * Math.cos(w) + p2.y * Math.sin(w)) * a, A.z + d.z * s + (p1.z * Math.cos(w) + p2.z * Math.sin(w)) * a); });
    this.mat.alpha = alpha; this.m.setEnabled(alpha > 0.01);
  }
  bead(pos, c1, c2, dir) {   // 날아가는 글루온 알갱이: 색(c1)과 반색(c2)이 함께
    if (!pos) { this.b1.setEnabled(false); this.b2.setEnabled(false); return; }
    const p = perpOf(dir || v3(1, 0, 0)).scale(0.17);
    this.b1.material.emissiveColor = C3.FromHexString(CC[c1]); this.b2.material.emissiveColor = C3.FromHexString(ACC[c2]);
    this.b1.position.copyFrom(pos.add(p)); this.b2.position.copyFrom(pos.subtract(p)); this.b1.setEnabled(true); this.b2.setEnabled(true);
  }
  hide() { this.m.setEnabled(false); this.bead(null); }
  dispose() { this.m.dispose(); this.b1.dispose(); this.b2.dispose(); }
}
function fluxTube() {   // 쿼크–반쿼크 사이의 색 선속관(끈)
  const mat = emat("#ffcf7a", 0.35); mat.alphaMode = B.Engine.ALPHA_ADD;
  const m = B.MeshBuilder.CreateCylinder("flux", { height: 1, diameter: 1, tessellation: 32, cap: B.Mesh.NO_CAP }, scene); m.material = mat; m.isPickable = false; noGlow(m);
  const core = B.MeshBuilder.CreateCylinder("fluxc", { height: 1, diameter: 1, tessellation: 20 }, scene); core.material = emat("#fff3d0", 0.8); core.isPickable = false;
  return { m, core, mat, place(A, Bp, r, a = 1) { const d = Bp.subtract(A), L = d.length(); if (L < 0.05 || a < 0.01) { m.setEnabled(false); core.setEnabled(false); return; }
    orient(m, d); orient(core, d); m.position.copyFrom(V.Center(A, Bp)); core.position.copyFrom(m.position);
    m.scaling.set(2 * r, L, 2 * r); core.scaling.set(0.35 * r, L, 0.35 * r); mat.alpha = 0.35 * a; core.material.alpha = 0.85 * a; m.setEnabled(true); core.setEnabled(true); } };
}
// 가상 입자의 바다: 쿼크–반쿼크 쌍과 글루온이 잠깐 생겼다가 사라진다(시간 t 의 함수 → 시간 막대를 옮겨도 같은 모습)
function seaCloud(n, R, s = 1) {
  const q = new Dyn(sphereM(10), 2 * n, "#ffffff", null, instMat()), gl = new Dyn(sphereM(8), n, "#fff1c4", null, emat(GLU, 0.9));
  const seeds = []; for (let i = 0; i < n; i++) { const z = hsh(i, 3) * 2 - 1, a = hsh(i, 4) * 2 * Math.PI, r = R * Math.cbrt(hsh(i, 5)) * 0.9, w = Math.sqrt(1 - z * z);
    seeds.push({ c: v3(r * w * Math.cos(a), r * z, r * w * Math.sin(a)), d: randDir(), T: 0.7 + 1.4 * hsh(i, 6), o: hsh(i, 7) * 5, ci: Math.floor(hsh(i, 8) * 3) }); }
  const tmp = new V();
  return { q, gl, update(t, k = 1, C = V.Zero()) {
    for (let i = 0; i < n; i++) {
      const S = seeds[i], ph = ((t + S.o) / S.T) % 1, life = Math.sin(Math.PI * ph), sep = 0.55 * s * Math.sin(Math.PI * ph);
      const on = k > 0.01 && life > 0.05;
      if (!on) { q.hide(2 * i); q.hide(2 * i + 1); gl.hide(i); continue; }
      const cyc = Math.floor((t + S.o) / S.T), ci = (S.ci + cyc) % 3;
      tmp.copyFrom(S.c).addInPlace(C); const sz = 0.26 * s * life * k;
      q.set(2 * i, tmp.add(S.d.scale(sep)), null, sz); q.set(2 * i + 1, tmp.subtract(S.d.scale(sep)), null, sz);
      q.setCol(2 * i, rgbOf(CC[ci])); q.setCol(2 * i + 1, rgbOf(ACC[ci]));
      const gph = ((t * 1.3 + S.o * 1.7) / (S.T * 0.8)) % 1, gl2 = Math.sin(Math.PI * gph);
      if (gl2 > 0.1) gl.set(i, tmp.add(perpOf(S.d).scale(0.6 * s * (gph - 0.5))), null, 0.2 * s * gl2 * k); else gl.hide(i);
    }
    q.flush(true); gl.flush();
  }, show(on) { q.m.setEnabled(on); gl.m.setEnabled(on); } };
}
// 색을 맞바꾸는 글루온 교환 일정: 바리온 안 세 쿼크의 색이 언제 어떻게 바뀌는지(결정적)
function colorSchedule(t, period = 2.4, start = [0, 1, 2]) {
  const n = Math.floor(t / period), f = (t / period) - n, cols = start.slice();
  const pairOf = (k) => [[0, 1], [1, 2], [0, 2]][Math.floor(hsh(k, 11) * 3)];
  for (let k = 0; k < n; k++) { const [a, b] = pairOf(k); [cols[a], cols[b]] = [cols[b], cols[a]]; }
  const [a, b] = pairOf(n);
  return { cols, a, b, f };   // f: 이번 교환의 진행(0→1), a → b 로 글루온이 간다
}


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
