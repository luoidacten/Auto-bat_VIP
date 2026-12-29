// Đấu Trường Đá, dựng từ khối và ảnh sàn vẽ bằng code. Màu theo DO_HOA.md mục 3.
import { THREE, toon, luoi, hop, tru, tam, tien } from './toon.js';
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

// mỗi sân có tường chỉ khác màu: nhuom nhân vào toàn bộ đá
const SAC = { dao_rune: { nhuom: 0xa8d4cc, co: 0x2f7f7a, troi: 0x142a2e }, hoc_vien: { nhuom: 0xf0d8c0, co: 0x6a3f9a, troi: 0x2a1c30 }, me_cung_nguyet: { nhuom: 0xb8c8ff, co: 0x4f46a8, troi: 0x12142c }, den_sam_set: { nhuom: 0xb4aef0, co: 0x3f63b8, troi: 0x1a1a38 } };
export function dungSan(scene, san) {
  const SC = SAC[san.id] || { nhuom: 0xffffff, co: CO, troi: 0x23253a };
  const W = san.w, H = san.h, g = new THREE.Group(); scene.add(g);
  const sanMat = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.4, H + 0.4), toon({ map: anhSan(W, H, Math.min(80, Math.floor((matchMedia('(pointer: coarse)').matches ? 1536 : 2560) / W))) })); sanMat.rotation.x = -Math.PI / 2; sanMat.receiveShadow = true; g.add(sanMat);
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
  // khán đài và mặt đất ngoài sân
  for (let i = 0; i < 3; i++) { const y = 0.7 + i * 0.7, d = 1.6; gach.push([hop(W + 6 + i * 3, y, d, 0.03), bien(0x353b4b, 1 - i * 0.12), { p: [0, y / 2, -b - 1.4 - i * d] }]); for (const s of [-1, 1]) gach.push([hop(d, y, H + 4 + i * 2, 0.03), bien(0x353b4b, 0.95 - i * 0.12), { p: [s * (a + 1.4 + i * d), y / 2, -0.6 - i * 0.6] }]); }
  g.add(luoi(gach, chat));
  const dat = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshBasicMaterial({ color: SC.troi })); dat.rotation.x = -Math.PI / 2; dat.position.y = -0.03; g.add(dat);
  // khán giả: bóng mờ, ít màu, chỉ nhấp nhô nhẹ
  const KG = Math.round(6 * (W + H)), kg = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.2, 0.26, 2, 6), new THREE.MeshBasicMaterial(), KG), M = new THREE.Matrix4(), cho = [];
  const mk = [0x2b3042, 0x343a50, 0x3c3548, 0x2f3b4a, 0x453a4a];
  for (let i = 0; i < KG; i++) { const b3 = Math.floor(rnd() * 3), y = 0.7 + b3 * 0.7 + 0.3; let x, z; if (rnd() < 0.62) { x = (rnd() - 0.5) * (W + 5 + b3 * 3); z = -b - 1.4 - b3 * 1.6; } else { x = (rnd() < 0.5 ? -1 : 1) * (a + 1.4 + b3 * 1.6); z = (rnd() - 0.55) * (H + 2); } cho.push([x, y, z, rnd() * 7]); kg.setColorAt(i, new THREE.Color(mk[Math.floor(rnd() * mk.length)])); }
  g.add(kg);
  // cờ vải đỏ rượu ở tường sau
  const co = []; for (const x of [-0.41, -0.25, -0.085, 0.085, 0.25, 0.41].map(q => q * W)) { const p = new THREE.PlaneGeometry(1.15, 1.7, 4, 6); p.translate(0, -0.85, 0); const m = new THREE.Mesh(p, toon({ mau: SC.co })); m.material.side = THREE.DoubleSide; m.position.set(x, 1.62, -H / 2 - 0.02 + 0.1); g.add(m); co.push({ p, g0: p.attributes.position.array.slice(), x }); g.add(luoi([[tru(0.05, 0.05, 1.4, 6), 0x3b2f33, { p: [x, 1.64, -H / 2 + 0.08], r: [0, 0, Math.PI / 2] }], [tam([[-0.2, 0.1], [0, 0.3], [0.2, 0.1], [0, -0.35]], 0.02, 0), 0xa8926a, { p: [x, 0.85, -H / 2 + 0.16] }]], chat, { vien: false })); }
  // cột: mỗi cột một chất riêng để làm mờ được
  const cot = san.cot.filter(c => !c.w && !c.phaLe).map(c => { const m = toon({ theoDinh: true }); m.color.setHex(SC.nhuom); const o = luoi([[tien([[0, 0], [1.02, 0], [1.02, 0.18], [0.9, 0.3], [0, 0.3]].map(([r, y]) => [r * c.r / 0.9, y]), 10), 0x656f80, { phang: true }], [tru(c.r * 0.84, c.r * 0.9, 1.75, 10), 0x5b6472, { p: [0, 1.15, 0], phang: true }], [tru(c.r * 0.93, c.r * 0.93, 0.13, 10), 0x4a5262, { p: [0, 1.05, 0], phang: true }], [tien([[0, 2.34], [0.86, 2.34], [0.98, 2.24], [0.98, 2.06], [0.82, 1.94], [0, 1.94]].map(([r, y]) => [r * c.r / 0.9, y]), 10), SANG, { phang: true }]], m); o.position.set(c.x, 0, c.z); g.add(o); return { o, m, c, mo: 1 }; });
  let vui = 0;
  return { cot,
    nhom: g, troi: SC.troi, nay() {},
    hoReo(v = 1) { vui = Math.max(vui, v); },
    capNhat(dt, t, tuong) {
      vui *= Math.exp(-1.1 * dt);
      cho.forEach(([x, y, z, p], i) => { M.makeTranslation(x, y + Math.max(0, Math.sin(t * (3 + vui * 6) + p)) * (0.05 + vui * 0.3), z); kg.setMatrixAt(i, M); }); kg.instanceMatrix.needsUpdate = true;
      for (const f of co) { const q = f.p.attributes.position; for (let i = 0; i < q.count; i++) { const y = f.g0[i * 3 + 1]; q.setZ(i, Math.max(0, Math.sin(t * 2 + y * 3 + f.x)) * -y * 0.1); } q.needsUpdate = true; }
      for (const k of cot) { const che = tuong.some(u => Math.abs(u.x - k.c.x) < 1.25 && k.c.z > u.z && k.c.z - u.z < 2.9); k.mo += ((che ? 0.32 : 1) - k.mo) * (1 - Math.exp(-10 * dt)); const trong = k.mo < 0.98; if (k.m.transparent !== trong) { k.m.transparent = trong; k.m.needsUpdate = true; k.o.children[0].visible = !trong; } k.m.opacity = trong ? k.mo : 1; }
    },
  };
}
