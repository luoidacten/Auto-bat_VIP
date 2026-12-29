// Các sân có tường, dựng từ khối và ảnh sàn vẽ bằng code. Khán đài và cảnh ngoài sân ở ngoaisan.js. Màu theo DO_HOA.md mục 3.
import { THREE, toon, luoi, hop, tru, tam, tien, cau } from './toon.js';
const DA = '#5b6472', MACH = '#3d4452', SANG = 0x8d97a8, CO = 0x6e3040;
const rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();

function anhSan(W, H, px) {
  const c = document.createElement('canvas'); c.width = W * px; c.height = H * px; const g = c.getContext('2d');
  g.fillStyle = MACH; g.fillRect(0, 0, c.width, c.height);
  const o = 2 * px, sang = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, v * k)) | 0; return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  for (let y = 0, hang = 0; y < c.height; y += o, hang++) for (let x = -(hang % 2) * px; x < c.width; x += o) {
    const k = 0.9 + rnd() * 0.17, m = 3, v = 9, vien = Math.min(x, y, c.width - x - o, c.height - y - o) < px;
    g.fillStyle = sang(DA, vien ? k * 0.86 : k); g.beginPath(); g.moveTo(x + m + v, y + m); g.lineTo(x + o - m - v * rnd() * 2, y + m); g.lineTo(x + o - m, y + m + v); g.lineTo(x + o - m, y + o - m - v * rnd() * 2); g.lineTo(x + o - m - v, y + o - m); g.lineTo(x + m + v * rnd() * 2, y + o - m); g.lineTo(x + m, y + o - m - v); g.lineTo(x + m, y + m + v); g.fill();
    g.strokeStyle = 'rgba(200,214,236,.13)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + m + v, y + m + 4); g.lineTo(x + o - m - 14, y + m + 4); g.stroke();
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) if (rnd() < 0.55) { g.strokeStyle = `rgba(${rnd() < 0.5 ? '30,34,52' : '170,184,208'},.1)`; g.lineWidth = 3 + rnd() * 9; const a = x + 20 + rnd() * (o - 70), b = y + 18 + rnd() * (o - 36); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 25, b - 6 + rnd() * 12, a + 30 + rnd() * 40, b); g.stroke(); }
    if (rnd() < 0.13) { g.strokeStyle = 'rgba(38,42,60,.55)'; g.lineWidth = 2.5; let a = x + rnd() * o, b = y + m; g.beginPath(); g.moveTo(a, b); for (let i = 0; i < 4; i++) { a += (rnd() - 0.5) * 34; b += 9 + rnd() * 16; g.lineTo(a, b); } g.stroke(); }
  }
  // huy hiệu giữa sân
  const X = c.width / 2, Y = c.height / 2; g.translate(X, Y);
  const vong = (r, d, m) => { g.strokeStyle = m; g.lineWidth = d; g.beginPath(); g.arc(0, 0, r * px, 0, 7); g.stroke(); };
  g.fillStyle = '#525b6a'; g.beginPath(); g.arc(0, 0, 2.6 * px, 0, 7); g.fill(); vong(2.6, 9, MACH); vong(2.42, 5, '#78839a'); vong(1.5, 5, MACH);
  for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? '#6a7488' : '#6e3040'; g.beginPath(); g.moveTo(0, -2.3 * px); g.lineTo(0.3 * px, -1.6 * px); g.lineTo(0, -0.35 * px); g.lineTo(-0.3 * px, -1.6 * px); g.fill(); g.strokeStyle = MACH; g.lineWidth = 4; g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** Sàn phòng thí nghiệm: tấm kim loại to, khe phát sáng xanh, lối kẻ vàng đen, vòng máy quét giữa sân */
function anhMay(W, H, px) {
  const c = document.createElement('canvas'); c.width = W * px; c.height = H * px; const g = c.getContext('2d'), X = x => (x + W / 2) * px, Z = z => (z + H / 2) * px;
  g.fillStyle = '#1b2436'; g.fillRect(0, 0, c.width, c.height); const o = 4 * px; g.lineJoin = 'round';
  const x0 = (c.width / 2) % o - o, y0 = (c.height / 2) % o - o;
  for (let y = y0; y < c.height; y += o) for (let x = x0; x < c.width; x += o) {
    const m = 0.05 * px, v = 0.28 * px, k = 0.94 + rnd() * 0.12, f = q => Math.min(255, q * k) | 0, kieu = rnd(); g.fillStyle = `rgb(${f(86)},${f(100)},${f(124)})`;
    g.beginPath(); g.moveTo(x + m + v, y + m); g.lineTo(x + o - m, y + m); g.lineTo(x + o - m, y + o - m - v); g.lineTo(x + o - m - v, y + o - m); g.lineTo(x + m, y + o - m); g.lineTo(x + m, y + m + v); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(214,232,255,.2)'; g.lineWidth = 0.05 * px; g.beginPath(); g.moveTo(x + m + v, y + m * 2); g.lineTo(x + o - m * 2, y + m * 2); g.stroke();
    g.fillStyle = '#27324a'; for (const [a, b] of [[0.34, 0.86], [0.88, 0.14], [0.12, 0.88], [0.7, 0.88]]) { g.beginPath(); g.arc(x + a * o, y + b * o, 0.055 * px, 0, 7); g.fill(); }
    if (kieu < 0.2) { g.fillStyle = '#46536e'; g.fillRect(x + o * 0.24, y + o * 0.3, o * 0.52, o * 0.4); g.fillStyle = '#232e44'; for (let i = 0; i < 6; i++) g.fillRect(x + o * 0.28, y + o * (0.335 + i * 0.058), o * 0.44, o * 0.026); }      // lưới thoát khí
    else if (kieu < 0.42) { g.strokeStyle = '#3f4c68'; g.lineWidth = 0.05 * px; g.strokeRect(x + o * 0.18, y + o * 0.18, o * 0.64, o * 0.64); g.beginPath(); g.moveTo(x + o * 0.5, y + o * 0.18); g.lineTo(x + o * 0.5, y + o * 0.82); g.stroke(); }
    else if (kieu < 0.6) { g.strokeStyle = 'rgba(96,226,255,.75)'; g.lineWidth = 0.07 * px; const a = x + o * 0.2, b = y + o * (0.3 + rnd() * 0.4); g.beginPath(); g.moveTo(a, b); g.lineTo(a + o * 0.24, b); g.lineTo(a + o * 0.36, b - o * 0.13); g.lineTo(a + o * 0.56, b - o * 0.13); g.stroke(); g.fillStyle = '#9ff0ff'; for (const p of [[a, b], [a + o * 0.56, b - o * 0.13]]) { g.beginPath(); g.arc(p[0], p[1], 0.09 * px, 0, 7); g.fill(); } }
  }
  g.strokeStyle = 'rgba(80,214,255,.5)'; g.lineWidth = 0.06 * px; for (const x of [-10, 10]) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), c.height); g.stroke(); } for (const z of [-10, 10]) { g.beginPath(); g.moveTo(0, Z(z)); g.lineTo(c.width, Z(z)); g.stroke(); }
  const soc = (a, b, w, h) => { g.save(); g.beginPath(); g.rect(a, b, w, h); g.clip(); g.fillStyle = '#c9a03a'; g.fillRect(a, b, w, h); g.fillStyle = '#262a38'; const L = 0.5 * px; for (let q = -h; q < w + h; q += L * 2) { g.beginPath(); g.moveTo(a + q, b + h); g.lineTo(a + q + L, b + h); g.lineTo(a + q + L + h, b); g.lineTo(a + q + h, b); g.fill(); } g.restore(); };
  const d = 0.42 * px; soc(0, 0, c.width, d); soc(0, c.height - d, c.width, d); soc(0, 0, d, c.height); soc(c.width - d, 0, d, c.height);
  g.translate(c.width / 2, c.height / 2); const vong = (r, w, m) => { g.strokeStyle = m; g.lineWidth = w * px; g.beginPath(); g.arc(0, 0, r * px, 0, 7); g.stroke(); };
  g.fillStyle = '#2a3650'; g.beginPath(); g.arc(0, 0, 3 * px, 0, 7); g.fill(); vong(3, 0.14, '#1b2436'); vong(2.75, 0.1, '#5fe2ff'); vong(1.9, 0.06, '#3f89b0'); vong(1, 0.06, '#3f89b0');
  for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.fillStyle = i % 6 === 5 ? '#ffd25a' : '#4f9cc0'; g.fillRect(-0.04 * px, -2.6 * px, 0.08 * px, (i % 6 === 5 ? 0.6 : 0.28) * px); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Cột máy: trụ thép ôm ống năng lượng sáng xanh */
function cotMay(r) {
  const D = [[tien([[0, 0], [r * 1.15, 0], [r * 1.15, 0.22], [r * 0.95, 0.42], [0, 0.42]], 8), 0x39445c, { phang: true }], [tru(r * 0.62, r * 0.62, 1.5, 16), 0x7df0ff, { p: [0, 1.1, 0] }], [tien([[0, 1.8], [r * 0.95, 1.8], [r * 1.12, 2], [r * 1.12, 2.2], [r * 0.7, 2.42], [0, 2.42]], 8), 0x8fa0ba, { phang: true }], [tru(r * 0.74, r * 0.74, 0.12, 16), 0x46536e, { p: [0, 1.12, 0] }], [cau(r * 0.26, 10, 7), 0xffd25a, { p: [0, 2.46, 0], s: [1, 0.6, 1] }]];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; D.push([hop(0.2, 1.6, 0.26, 0.05), 0x55637e, { p: [Math.cos(a) * r * 0.8, 1.1, Math.sin(a) * r * 0.8], r: [0, -a, 0] }]); } return D;
}

// mỗi sân có tường chỉ khác màu: nhuom nhân vào toàn bộ đá
const SAC = { vien_cong_nghe: { nhuom: 0xffffff, co: 0x2f86a8, troi: 0x141c2c, may: true }, dao_rune: { nhuom: 0xa8d4cc, co: 0x2f7f7a, troi: 0x142a2e }, hoc_vien: { nhuom: 0xf0d8c0, co: 0x6a3f9a, troi: 0x2a1c30 }, me_cung_nguyet: { nhuom: 0xb8c8ff, co: 0x4f46a8, troi: 0x12142c }, den_sam_set: { nhuom: 0xb4aef0, co: 0x3f63b8, troi: 0x1a1a38 } };
export function dungSan(scene, san) {
  const SC = SAC[san.id] || { nhuom: 0xffffff, co: CO, troi: 0x23253a };
  const W = san.w, H = san.h, g = new THREE.Group(); scene.add(g);
  const sanMat = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.4, H + 0.4), toon({ map: (SC.may ? anhMay : anhSan)(W, H, Math.min(80, Math.floor((matchMedia('(pointer: coarse)').matches ? 1536 : 2560) / W))) })); sanMat.rotation.x = -Math.PI / 2; sanMat.receiveShadow = true; g.add(sanMat);
  const chat = toon({ theoDinh: true }); chat.color.setHex(SC.nhuom); sanMat.material.color.setHex(SC.nhuom); const gach = [], bien = (a, b) => { const k = 0.93 + rnd() * 0.14; return new THREE.Color(a).multiplyScalar(b * k); };
  // tường: thân tối, mặt trên sáng. Tường gần camera thấp để không che tướng.
  const day = 0.9, canh = (x0, z0, x1, z1, cao, doc) => {
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.5), dai = Math.hypot(x1 - x0, z1 - z0) / n;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, h = cao + (rnd() - 0.5) * 0.05, s = doc ? [day, h, dai - 0.04] : [dai - 0.04, h, day], n2 = doc ? [day + 0.12, 0.16, dai - 0.05] : [dai - 0.05, 0.16, day + 0.12];
      gach.push([hop(...s, 0.06), bien(0x4a5262, 1), { p: [x, h / 2, z] }], [hop(...n2, 0.2), bien(SANG, 1), { p: [x, h + 0.06, z] }]); }
  };
  const a = W / 2 + day / 2, b = H / 2 + day / 2, CAO = 1.35, THAP = 0.34;
  canh(-a - 0.45, -b, a + 0.45, -b, CAO, false); canh(-a - 0.45, b, a + 0.45, b, THAP, false); canh(-a, -b + 0.45, -a, b - 0.45, 0.95, true); canh(a, -b + 0.45, a, b - 0.45, 0.95, true);
  for (const [x, z] of [[-a, -b], [a, -b], [-a, b], [a, b]]) { const h = z < 0 ? 2.1 : 1.05; gach.push([hop(1.3, h, 1.3, 0.08), 0x515a6b, { p: [x, h / 2, z] }], [hop(1.5, 0.22, 1.5, 0.2), SANG, { p: [x, h + 0.08, z] }], [tien([[0, 0.02], [0.3, 0], [0.42, 0.24], [0.36, 0.28]], 8), 0x3d4452, { p: [x, h + 0.18, z] }]); }
  g.add(luoi(gach, chat));
  const dat = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshBasicMaterial({ color: SC.troi })); dat.rotation.x = -Math.PI / 2; dat.position.y = -0.03; g.add(dat);
  // cờ vải đỏ rượu ở tường sau
  const co = []; for (const x of [-0.41, -0.25, -0.085, 0.085, 0.25, 0.41].map(q => q * W)) { const p = new THREE.PlaneGeometry(1.15, 1.7, 4, 6); p.translate(0, -0.85, 0); const m = new THREE.Mesh(p, toon({ mau: SC.co })); m.material.side = THREE.DoubleSide; m.position.set(x, 1.62, -H / 2 - 0.02 + 0.1); g.add(m); co.push({ p, g0: p.attributes.position.array.slice(), x }); g.add(luoi([[tru(0.05, 0.05, 1.4, 6), 0x3b2f33, { p: [x, 1.64, -H / 2 + 0.08], r: [0, 0, Math.PI / 2] }], [tam([[-0.2, 0.1], [0, 0.3], [0.2, 0.1], [0, -0.35]], 0.02, 0), 0xa8926a, { p: [x, 0.85, -H / 2 + 0.16] }]], chat, { vien: false })); }
  // cột: mỗi cột một chất riêng để làm mờ được
  const cot = san.cot.filter(c => !c.w && !c.phaLe).map(c => { const m = toon({ theoDinh: true }); m.color.setHex(SC.nhuom); const o = luoi(c.may ? cotMay(c.r) : [[tien([[0, 0], [1.02, 0], [1.02, 0.18], [0.9, 0.3], [0, 0.3]].map(([r, y]) => [r * c.r / 0.9, y]), 10), 0x656f80, { phang: true }], [tru(c.r * 0.84, c.r * 0.9, 1.75, 10), 0x5b6472, { p: [0, 1.15, 0], phang: true }], [tru(c.r * 0.93, c.r * 0.93, 0.13, 10), 0x4a5262, { p: [0, 1.05, 0], phang: true }], [tien([[0, 2.34], [0.86, 2.34], [0.98, 2.24], [0.98, 2.06], [0.82, 1.94], [0, 1.94]].map(([r, y]) => [r * c.r / 0.9, y]), 10), SANG, { phang: true }]], m); o.position.set(c.x, 0, c.z); g.add(o); return { o, m, c, mo: 1 }; });
  return { cot,
    nhom: g, troi: SC.troi, nay() {},
    hoReo() {},
    capNhat(dt, t, tuong) {
      for (const f of co) { const q = f.p.attributes.position; for (let i = 0; i < q.count; i++) { const y = f.g0[i * 3 + 1]; q.setZ(i, Math.max(0, Math.sin(t * 2 + y * 3 + f.x)) * -y * 0.1); } q.needsUpdate = true; }
      for (const k of cot) { const che = tuong.some(u => Math.abs(u.x - k.c.x) < 1.25 && k.c.z > u.z && k.c.z - u.z < 2.9); k.mo += ((che ? 0.32 : 1) - k.mo) * (1 - Math.exp(-10 * dt)); const trong = k.mo < 0.98; if (k.m.transparent !== trong) { k.m.transparent = trong; k.m.needsUpdate = true; k.o.children[0].visible = !trong; } k.m.opacity = trong ? k.mo : 1; }
    },
  };
}
