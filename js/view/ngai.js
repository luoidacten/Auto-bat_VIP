// Ngai Võ Thần (Võ Đài): nửa sau là điện thờ có tường và ngai đá, nửa trước vỡ ra thành vực. Ấn Võ Thần vẽ ở doivat.js.
import { THREE, toon, luoi, hop, tru, tam, tien } from './toon.js';
import { LUAT } from '../sim/data.js';
import { moCot } from './rung.js';
const rnd = (() => { let s = 41; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), kh = (a, b) => a + rnd() * (b - a), doi = (m, k) => new THREE.Color(m).multiplyScalar(k);
const DA = 0x5d5a70, MACH = '#33314a', SANG = 0x908ca6, TOI = 0x434058, VANG = 0xc79a4e;

function anhNen(W, H, an, px = 60) {
  const c = document.createElement('canvas'); c.width = Math.round(W * px); c.height = Math.round(H * px); const g = c.getContext('2d'), X = x => (x + W / 2) * px, Z = z => (z + H / 2) * px; g.fillStyle = MACH; g.fillRect(0, 0, c.width, c.height); g.lineCap = 'round';
  const o = 2.5 * px; for (let y = 0, r = 0; y < c.height; y += o / 2, r++) for (let x = -(r % 2) * o / 2; x < c.width; x += o) { const k = 0.88 + rnd() * 0.17, f = v => Math.min(255, v * k) | 0; g.fillStyle = `rgb(${f(96)},${f(93)},${f(116)})`; g.beginPath(); g.roundRect(x + 3, y + 3, o - 6, o / 2 - 6, 8); g.fill(); g.strokeStyle = 'rgba(206,204,232,.12)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 14, y + 8); g.lineTo(x + o - 18, y + 8); g.stroke();
    if (rnd() < 0.2) { g.strokeStyle = 'rgba(38,36,58,.6)'; g.lineWidth = 2.5; let a = x + rnd() * o, b = y + 4; g.beginPath(); g.moveTo(a, b); for (let i = 0; i < 4; i++) { a += kh(-20, 20); b += kh(8, 20); g.lineTo(a, b); } g.stroke(); } }
  // thảm từ ngai xuống Ấn
  const tw = 1.5 * px; g.fillStyle = '#4e2c40'; g.fillRect(X(0) - tw, 0, tw * 2, Z(an.z) - 1.6 * px); g.fillStyle = '#653650'; g.fillRect(X(0) - tw + 12, 0, tw * 2 - 24, Z(an.z) - 1.6 * px); g.strokeStyle = '#b8904e'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(0) + s * (tw - 20), 0); g.lineTo(X(0) + s * (tw - 20), Z(an.z) - 1.6 * px); g.stroke(); }
  for (let y = 40; y < Z(an.z) - 1.9 * px; y += 84) { g.fillStyle = '#b8904e'; g.beginPath(); g.moveTo(X(0), y - 22); g.lineTo(X(0) + 13, y); g.lineTo(X(0), y + 22); g.lineTo(X(0) - 13, y); g.fill(); }
  // vòng khắc quanh Ấn, tám lưỡi kiếm chỉ ra ngoài
  g.save(); g.translate(X(an.x), Z(an.z)); const vong = (r, d, m) => { g.strokeStyle = m; g.lineWidth = d; g.beginPath(); g.arc(0, 0, r * px, 0, 7); g.stroke(); }; g.fillStyle = '#4b485f'; g.beginPath(); g.arc(0, 0, 3.9 * px, 0, 7); g.fill(); vong(3.9, 10, MACH); vong(3.7, 6, '#a5824a'); vong(2.15, 5, '#a5824a');
  for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? '#7c7895' : '#a5824a'; g.beginPath(); g.moveTo(0, -3.55 * px); g.lineTo(0.2 * px, -2.9 * px); g.lineTo(0.12 * px, -2.3 * px); g.lineTo(-0.12 * px, -2.3 * px); g.lineTo(-0.2 * px, -2.9 * px); g.fill(); g.strokeStyle = MACH; g.lineWidth = 4; g.stroke(); } g.restore();
  // nửa trước nứt dần ra mép vực
  for (let i = 0; i < 60; i++) { const x = rnd() * c.width, z = c.height - Math.pow(rnd(), 2) * c.height * 0.42; g.strokeStyle = 'rgba(30,28,48,.75)'; g.lineWidth = kh(2, 6); let a = x, b = z; g.beginPath(); g.moveTo(a, b); for (let k = 0; k < 5; k++) { a += kh(-26, 26); b += kh(4, 26); g.lineTo(a, b); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function dungNgai(scene, san) {
  const W = san.w, H = san.h, a = W / 2, b = H / 2, g = new THREE.Group(); scene.add(g); const chat = toon({ theoDinh: true }), D = [], bien = (m, k) => doi(m, k * kh(0.94, 1.06));
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(W, H), toon({ map: anhNen(W, H, san.an) })); nen.rotation.x = -Math.PI / 2; nen.receiveShadow = true; g.add(nen);
  // ---- tường nửa sau, vỡ thấp dần về giữa ----
  const khoi = (x, z, w, h, d) => D.push([hop(w, h, d, 0.06), bien(TOI, 1.05), { p: [x, h / 2, z] }], [hop(w + 0.06, 0.17, d + 0.12, 0.2), bien(SANG, 1), { p: [x, h + 0.06, z] }]);
  for (let x = -a + 0.75; x < a; x += 1.5) khoi(x, -b - 0.5, 1.46, 1.7 + kh(-0.04, 0.04), 1); for (const s of [-1, 1]) for (let i = 0, n = Math.round(b / 1.5); i < n; i++) { const z = -b + 0.8 + i * 1.5, h = 1.25 * (i < n - 2 ? 1 : i < n - 1 ? 0.62 : 0.3); khoi(s * (a + 0.5), z, 1, h, 1.46); }
  for (const s of [-1, 1]) { D.push([hop(1.7, 3.2, 1.7, 0.08), TOI, { p: [s * (a + 0.5), 1.6, -b - 0.5] }], [hop(2, 0.26, 2, 0.2), SANG, { p: [s * (a + 0.5), 3.3, -b - 0.5] }], [tien([[0, 0], [0.42, 0], [0.62, 0.34], [0.5, 0.4]], 9), 0x33303f, { p: [s * (a + 0.5), 3.42, -b - 0.5] }]); }
  // ---- bệ và ngai: lưng ngai là chùm lưỡi kiếm xòe quạt ----
  const nz = -b - 2.6; for (let i = 0; i < 4; i++) D.push([hop(11 - i * 2, 0.5, 4.2 - i * 0.7, 0.05), bien(i % 2 ? DA : TOI, 1), { p: [0, 1.75 + i * 0.5, nz - 0.4 - i * 0.2] }]);
  D.push([hop(2.7, 1, 1.7, 0.08), DA, { p: [0, 3.95, nz - 0.9] }], [hop(2.3, 0.2, 1.4, 0.05), 0x7a3f58, { p: [0, 4.5, nz - 0.8] }]); for (const s of [-1, 1]) D.push([hop(0.5, 1.5, 1.7, 0.1), SANG, { p: [s * 1.45, 4.4, nz - 0.9] }], [new THREE.IcosahedronGeometry(0.34, 0), VANG, { p: [s * 1.45, 5.35, nz - 0.2], phang: true }]);
  for (let i = 0; i < 9; i++) { const q = (i - 4) * 0.27, l = 4.6 - Math.abs(i - 4) * 0.42; D.push([tam([[-0.2, 0], [0.2, 0], [0.26, l * 0.82], [0, l], [-0.26, l * 0.82]], 0.12, 0.02), i % 2 ? SANG : 0x6d6a86, { p: [Math.sin(q) * 0.7, 4.2, nz - 1.85 - (i % 2) * 0.1], r: [0, 0, -q] }], [tam([[-0.05, 0.4], [0.05, 0.4], [0.05, l * 0.76], [0, l * 0.84], [-0.05, l * 0.76]], 0.15, 0), VANG, { p: [Math.sin(q) * 0.7, 4.2, nz - 1.82 - (i % 2) * 0.1], r: [0, 0, -q] }]); }
  // ---- hai tượng chiến binh chống kiếm ----
  for (const s of [-1, 1]) { const x = s * 9.2, z = nz - 0.2, m = 0x6d6a86; D.push([hop(2.4, 1.5, 2, 0.06), TOI, { p: [x, 2.1, z] }], [tien([[0, 0], [0.85, 0], [0.62, 1.5], [0.86, 2.3], [0.4, 2.8], [0, 2.8]], 8), m, { p: [x, 2.85, z], phang: true }], [new THREE.IcosahedronGeometry(0.48, 1), m, { p: [x, 6.05, z], phang: true }], [tam([[-0.5, 0], [0.5, 0], [0.18, 0.75], [0, 0.45], [-0.18, 0.75]], 0.2, 0.02), SANG, { p: [x, 6.3, z] }], [hop(0.24, 3.4, 0.12, 0.02), SANG, { p: [x, 3.6, z + 0.95] }], [hop(1.1, 0.2, 0.24, 0.04), VANG, { p: [x, 5.2, z + 0.95] }], [cauDa(0.42), m, { p: [x - 0.75, 5.1, z] }], [cauDa(0.42), m, { p: [x + 0.75, 5.1, z] }]); }
  D.push([hop(W + 10, 1.6, 6, 0.03), bien(0x2c2a40, 1), { p: [0, 0.8, nz - 0.9] }]);
  // ---- dưới nửa trước: đá treo ----
  for (let i = 0; i < 40; i++) { const canh = i % 3, x = canh === 2 ? kh(-a, a) : (canh ? 1 : -1) * (a - kh(0.2, 1)), z = canh === 2 ? b - kh(0.2, 1) : kh(0.6, b), r = kh(0.5, 1.1), h = kh(1.4, 3.6); D.push([new THREE.ConeGeometry(r, h, 6).rotateX(Math.PI), bien(0x3a374f, 1), { p: [x, -0.5 - h / 2, z], phang: true }]); }
  D.push([hop(W, 0.6, b, 0.02), 0x3a374f, { p: [0, -0.32, b / 2] }]); for (let i = 0; i < 9; i++) D.push([hop(kh(0.5, 1.2), kh(0.3, 0.5), kh(0.5, 1), 0.08), bien(DA, 1), { p: [(i - 4) * 3.6 + kh(-1, 1), kh(-2.6, -1), b + kh(0.9, 2.6)], r: [kh(-0.4, 0.4), kh(0, 3), kh(-0.4, 0.4)] }]);
  g.add(luoi(D, chat));
  const cot = san.cot.filter(c => !c.w).map(c => { const m = toon({ theoDinh: true }), gay = c.z > 0, h = gay ? 1.5 : 2.3, o = luoi([[hop(c.r * 2.1, 0.32, c.r * 2.1, 0.08), TOI, { p: [0, 0.16, 0] }], [tru(c.r * 0.8, c.r * 0.86, h, 10), DA, { p: [0, 0.3 + h / 2, 0], phang: true }], [tru(c.r * 0.9, c.r * 0.9, 0.13, 10), VANG, { p: [0, 0.62, 0], phang: true }], ...(gay ? [[new THREE.ConeGeometry(c.r * 0.72, 0.5, 6), SANG, { p: [0.08, 0.3 + h + 0.18, 0.05], r: [0.15, 0.4, 0.2], phang: true }]] : [[hop(c.r * 2, 0.3, c.r * 2, 0.1), SANG, { p: [0, 0.45 + h, 0] }], [new THREE.OctahedronGeometry(0.34, 0), VANG, { p: [0, 0.95 + h, 0], phang: true }]])], m); o.position.set(c.x, 0, c.z); g.add(o); return { o, m, c, mo: 1 }; });
  // ---- lửa xanh trong chậu, cờ ----
  const lua = [], ml = [0x6fd0ff, 0xd8f4ff].map(c => new THREE.MeshBasicMaterial({ color: c })); for (const [x, y, z] of [[-a - 0.5, 4, -b - 0.5], [a + 0.5, 4, -b - 0.5], [-4.6, 3.6, nz + 1.2], [4.6, 3.6, nz + 1.2]]) { const q = new THREE.Group(); ml.forEach((m, i) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.36 - i * 0.16, 1.1 - i * 0.4, 7).translate(0, 0.5 - i * 0.14, 0), m); q.add(f); }); q.position.set(x, y, z); g.add(q); lua.push(q); }
  const co = []; for (const x of [-12.4, -5.6, 5.6, 12.4]) { const p = new THREE.PlaneGeometry(1.5, 2.5, 4, 7); p.translate(0, -1.25, 0); const m = new THREE.Mesh(p, toon({ mau: 0x5a3a66 })); m.material.side = THREE.DoubleSide; m.position.set(x, 1.9, -b + 0.12); m.scale.y = 0.68; g.add(m); co.push({ p, g0: p.attributes.position.array.slice(), x }); }
  // ---- mép vực: dải sáng, rào sáng 5 giây đầu ----
  const mSang = new THREE.MeshBasicMaterial({ color: 0xbfe2ff }); for (const [x, z, w, d] of [[0, b, W, 0.1], [-a, b / 2, 0.1, b], [a, b / 2, 0.1, b]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), mSang); m.position.set(x, 0.02, z); g.add(m); }
  const mRao = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { a: { value: 1 }, t: { value: 0 } }, vertexShader: 'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'uniform float a,t; varying vec3 p; void main(){ float k=step(.86,fract((p.x+p.z)*.5+p.y*.5-t*.6)); gl_FragColor=vec4(.62,.85,1., a*(.12+.4*k)*(1.-p.y/1.3)); }' });
  const rao = [[0, b, W, 0], [-a, b / 2, b, 1], [a, b / 2, b, 1]].map(([x, z, l, q]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, 1.3).translate(0, 0.65, 0), mRao); m.rotation.y = q * Math.PI / 2; m.position.set(x, 0, z); m.renderOrder = 4; g.add(m); return m; });
  // ---- luồng gió ở hai góc trước ----
  const may = (san.may || []).map(c => { const o = luoi([[tien([[0, 0], [0.8, 0], [0.56, 0.3], [0.4, 0.3], [0.34, 0.18], [0, 0.18]], 9), TOI, { phang: true }], [new THREE.CircleGeometry(0.38, 9).rotateX(-Math.PI / 2), 0x9fe0ff, { p: [0, 0.22, 0] }]], toon({ theoDinh: true })); o.position.set(c.x, 0, c.z); g.add(o); const v = new THREE.Mesh(new THREE.RingGeometry(c.r - 0.08, c.r, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8fd8ff, transparent: true })); v.position.set(c.x, 0.02, c.z); g.add(v); return { o, v, nay: 0 }; });
  // ---- mây chiều dưới vực ----
  const mMay = [0x5a4f86, 0x8a6b9c, 0xc48a9c].map(c => new THREE.MeshBasicMaterial({ color: c })), bm = [], gc = new THREE.IcosahedronGeometry(1, 2); for (let i = 0; i < 56; i++) { const m = new THREE.Mesh(gc, mMay[i % 3]), l = i % 3; m.position.set(kh(-46, 46), -17 + l * 1.4 + rnd(), kh(-10, 34)); m.scale.set(kh(4, 9), kh(0.9, 1.8), kh(2.4, 5)); g.add(m); bm.push({ m, v: 0.25 + l * 0.2 }); }
  let vui = 0;
  return { cot,
    nhom: g, troi: 0x3a3560, hoReo(v = 1) { vui = Math.max(vui, v); },
    nay(x, z) { may.forEach((m, i) => { if (Math.hypot(san.may[i].x - x, san.may[i].z - z) < 1.7) m.nay = 1; }); },
    capNhat(dt, t, tuong, tran) {
      vui *= Math.exp(-1.2 * dt); for (const q of bm) { q.m.position.x += q.v * dt; if (q.m.position.x > 48) q.m.position.x = -48; } moCot(cot, tuong, dt, 3.1);
      lua.forEach((q, i) => { q.scale.set(1 + 0.12 * Math.sin(t * 9 + i), (1 + 0.2 * Math.sin(t * 13 + i * 2)) * (1 + vui * 0.6), 1); q.rotation.y = t * 2; });
      for (const f of co) { const q = f.p.attributes.position; for (let i = 0; i < q.count; i++) { const y = f.g0[i * 3 + 1]; q.setZ(i, Math.max(0, Math.sin(t * 1.8 + y * 2.4 + f.x)) * -y * 0.08); } q.needsUpdate = true; }
      if (!tran) return; const k = Math.max(0, Math.min(1, (LUAT.raoGiay - tran.t) / 0.6)); mRao.uniforms.a.value = k; mRao.uniforms.t.value = t; rao.forEach(r => { r.visible = k > 0; });
      may.forEach((m, i) => { const q = tran.may[i]; if (!q) return; const nghi = q.hoi > 0; m.nay = Math.max(0, m.nay - dt * 2); m.o.scale.setScalar(nghi ? 0.6 + 0.4 * (1 - q.hoi / LUAT.mayHoi) : 1 + 0.05 * Math.sin(t * 3 + i)); m.o.position.y = Math.sin(m.nay * Math.PI) * 0.5; m.v.material.opacity = nghi ? 0.15 : 0.55 + 0.3 * Math.sin(t * 4 + i); });
    },
  };
}
const cauDa = r => new THREE.IcosahedronGeometry(r, 0);
