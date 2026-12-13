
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
