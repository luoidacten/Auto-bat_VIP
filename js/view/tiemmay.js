// TIỆM MAY: mảnh áo quần, tóc, nơ, lá bài và nét vẽ ô chiêu dùng chung. Mỗi tướng tự phối màu và đồ riêng.
import { THREE, luoi, hop, cau, tru, nang, tam, tien, non, khoi } from './toon.js';
import { dungDai } from './rig.js';
/** Thân áo nữ và nam, đặt vào khớp nguc */
export const aoNu = (mau, { eo = 0.128, hong = 0.135, vai = 0.172, nguc = 0.08, cao = 0.32, mau2 = mau } = {}) => [[khoi([[-0.115, hong * 0.8, hong * 0.62], [-0.085, hong * 1.02, hong * 0.82], [-0.03, (hong + eo) / 2, eo * 0.8], [0.025, eo * 0.95, eo * 0.76, 0.002], [0.09, eo * 1.02 + 0.006, eo * 0.8, 0.004], [0.16, vai * 0.86, vai * 0.62, 0.006], [0.215, vai * 0.96, vai * 0.57, 0], [cao * 0.79, vai * 0.94, vai * 0.48, -0.004], [cao * 0.88, vai * 0.74, vai * 0.4, -0.006], [cao * 0.95, vai * 0.45, vai * 0.34, -0.006], [cao, 0.056, 0.052, -0.006]], { n: 22, m: 3 }), mau], ...(nguc ? [1, -1].map(s => [khoi([[-0.95, 0.35, 0.3, 0.1], [-0.6, 0.86, 0.72, 0.1], [-0.1, 1, 0.88, 0.02], [0.45, 0.82, 0.62, -0.18], [1, 0.4, 0.25, -0.42]].map(([y, a, b, c]) => [y * nguc * 0.82, a * nguc * 0.96, b * nguc * 0.8, c * nguc]), { n: 14, m: 2 }), mau2, { p: [0.064 * s, 0.168, 0.074], r: [0, 0.16 * s, 0] }]) : [])];
export const aoNam = (mau, { eo = 0.155, vai = 0.2, cao = 0.335 } = {}) => [[khoi([[-0.115, eo * 0.82, eo * 0.62], [-0.085, eo * 1.0, eo * 0.8], [-0.01, eo * 0.95, eo * 0.76, 0.002], [0.05, eo * 0.99, eo * 0.79, 0.004], [0.12, (eo + vai) / 2 * 1.02, vai * 0.68, 0.01], [0.18, vai * 1.0, vai * 0.7, 0.012], [0.235, vai * 1.04, vai * 0.62, 0.002], [cao * 0.82, vai * 0.96, vai * 0.52, -0.006], [cao * 0.9, vai * 0.72, vai * 0.45, -0.01], [cao * 0.96, vai * 0.5, vai * 0.4, -0.012], [cao, 0.078, 0.07, -0.012]], { n: 22, m: 3 }), mau],
  ...[1, -1].map(s => [cau(vai * 0.46, 14, 10), mau, { p: [vai * 0.42 * s, cao * 0.56, vai * 0.5], r: [0.1, 0.25 * s, 0.12 * s], s: [1.02, 0.72, 0.46] }])];
/** Váy xếp ly n tấm, hai màu xen kẽ, đặt vào khớp hong */
export const vay = (r0, r1, h, n, c1, c2 = c1, { y = 0.06, day = 0.022, tu = 0, den = 6.2832, nhon = 0 } = {}) => Array.from({ length: n }, (_, i) => { const a = tu + (i + 0.5) / n * (den - tu), q = (den - tu) / n * 0.62, a0 = r0 * q, a1 = r1 * q; return [tam([[-a0, 0], [a0, 0], [a1, -h], [0, -h - nhon], [-a1, -h]], day, 0.007), i % 2 ? c2 : c1, { p: [Math.sin(a) * r0, y, Math.cos(a) * r0 * 0.9], r: [-Math.atan2(r1 - r0, h), a, 0, 'YXZ'] }]; });
/** Tóc mái: mỗi lọn [x, y, z, ngả trước, nghiêng, dài, to] */
export const mai = (c1, c2, ds) => ds.map(([x, y, z, rx, rz, h, r = 0.07], i) => [locToc(r * 1.12, h), i % 2 ? c2 : c1, { p: [x, y, z], r: [Math.PI - rx, 0, rz] }]);
/** Lọn tóc bẹt, cong ôm vào mặt, gốc dày ngọn nhọn. Cùng trục với non(r, h): ngọn ở +y */
export const locToc = (r, h, cong = 0.16) => khoi([[0, 0.55, 0.3], [0.1, 0.95, 0.5], [0.3, 1, 0.52], [0.55, 0.78, 0.42], [0.78, 0.46, 0.27], [0.93, 0.18, 0.12], [1, 0.03, 0.03]].map(([t, a, b]) => [(t - 0.5) * h, r * a, r * b, cong * h * (t * t - 0.25), 0.05 * h * Math.sin(t * 3.1)]), { n: 9, m: 2 });
/** Nơ bướm */
export const noBuom = ([x, y, z], s, c1, c2 = c1, ry = 0) => [[non(0.075 * s, 0.15 * s, 4), c1, { p: [x + 0.075 * s, y, z], r: [0, ry, 1.57], s: [1, 1, 0.45] }], [non(0.075 * s, 0.15 * s, 4), c1, { p: [x - 0.075 * s, y, z], r: [0, ry, -1.57], s: [1, 1, 0.45] }], [cau(0.034 * s, 8, 6), c2, { p: [x, y, z + 0.012 * s] }]];
/** Ngôi sao n cánh bán kính r */
export const saoN = (r, n = 5, k = 0.42, day = 0.35) => tam(Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n + Math.PI / 2, q = (i % 2 ? k : 1) * r; return [Math.cos(a) * q, Math.sin(a) * q]; }), r * day, r * 0.08);
/** Lọn tóc dài đung đưa */
export const lonToc = (cha, chat, vi, n, r, c1, c2, o = {}) => dungDai(cha, vi, Array.from({ length: n }, (_, i) => ({ dai: o.dai || 0.12, luoi: luoi([o.min ? [nang(r * (1 - (i / n) ** 2 * 0.6), (o.dai || 0.12) * 0.95), i % 3 === 2 ? c2 : c1, { p: [0, -(o.dai || 0.12) * 0.5, 0], s: [1.05, 1, 0.72] }] : [cau(r * (1 - i / n * 0.55), 8, 6), i % 2 ? c2 : c1, { p: [0, -(o.dai || 0.12) * 0.46, 0], s: [1.05, (o.dai || 0.12) / r * 0.72, 0.8] }], ...(i === n - 1 ? [[non(r * 0.42, r * 1.7, 5), o.ngon ?? c1, { p: [0, -(o.dai || 0.12) * 1.1, 0], r: [Math.PI, 0, 0] }]] : [])], chat) })), chat, { cung: 48, can: 6, gio: 0.26, nghi: 0.4, ...o });
/** Vạt áo, áo choàng: n đốt, rộng dần */
export const vatAo = (cha, chat, vi, n, w, mau, { dai = 0.16, xoe = 0.012, vienMau, vienDay = 0.03, nhon = false, ...o } = {}) => dungDai(cha, vi, Array.from({ length: n }, (_, j) => ({ dai, luoi: luoi([[hop(w + j * xoe, dai + 0.022, 0.028, 0.1), mau, { p: [0, -dai / 2, 0] }], ...(vienMau !== undefined ? [1, -1].map(s => [hop(vienDay, dai + 0.024, 0.034, 0.1), vienMau, { p: [s * (w + j * xoe) / 2, -dai / 2, 0] }]) : []), ...(j === n - 1 ? nhon ? [[non((w + j * xoe) / 2, 0.16, 4), mau, { p: [0, -dai - 0.07, 0], r: [Math.PI, 0.785, 0], s: [1, 1, 0.12] }]] : vienMau !== undefined ? [[hop(w + j * xoe, vienDay, 0.034, 0.1), vienMau, { p: [0, -dai, 0] }]] : [] : [])], chat) })), chat, { cung: 44, can: 7, gio: 0.3, nghi: 0.18, ...o });
const kho = new Map();
const giay = (khoa, w, h, ve) => { if (!kho.has(khoa)) { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; kho.set(khoa, new THREE.MeshBasicMaterial({ map: t, transparent: true, side: 2 })); } return kho.get(khoa); };
/** Lá bài hai mặt, co là chiều cao */
export function theBai(chu, mau, co = 0.4, { nen = '#fffaf0', vien = '#14121f', lung = '#7a3fd0' } = {}) {
  const ve = (g, w, h, sau) => { g.fillStyle = vien; g.beginPath(); g.roundRect(0, 0, w, h, 22); g.fill(); g.fillStyle = sau ? lung : nen; g.beginPath(); g.roundRect(9, 9, w - 18, h - 18, 15); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; if (sau) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; for (let i = -6; i < 12; i++) { g.beginPath(); g.moveTo(i * 26, 14); g.lineTo(i * 26 + h, h - 14); g.moveTo(i * 26 + h, 14); g.lineTo(i * 26, h - 14); g.stroke(); } g.clearRect(0, 0, 0, 0); return; } g.fillStyle = mau; g.font = '900 118px "Segoe UI Symbol","Segoe UI",sans-serif'; g.fillText(chu, w / 2, h / 2 + 6); g.font = '900 40px "Segoe UI Symbol","Segoe UI",sans-serif'; g.fillText(chu, 34, 40); g.fillText(chu, w - 34, h - 38); };
  const g = new THREE.Group(), m = giay('t' + chu + mau + nen + vien, 180, 256, (x, w, h) => ve(x, w, h)), s = giay('s' + lung + vien, 180, 256, (x, w, h) => ve(x, w, h, true)), a = new THREE.Mesh(BAI, m), b = new THREE.Mesh(BAI, s); a.position.z = 0.004; b.position.z = -0.004; b.rotation.y = Math.PI; g.add(a, b); g.scale.setScalar(co); g.userData.doi = (c, q) => { a.material = giay('t' + c + q + nen + vien, 180, 256, (x, w, h) => { mau = q; chu = c; ve(x, w, h); }); }; return g;
}
const BAI = new THREE.PlaneGeometry(0.703, 1);
/** Mặt phẳng phát sáng mờ, tự dọn */
export const mang = (geo, mau, mo = 1, o = {}) => { geo.userData.rieng = true; return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: mo, depthWrite: false, side: 2, ...o })); };
export const nam = m => { m.rotation.x = -Math.PI / 2; return m; };
// ---- nét vẽ ô chiêu (khung 48×48) ----
const DEN = '#14121f';
/** Mảng tô có viền mực */
export const to = (d, f, w = 3, them = '') => `<path d="${d}" fill="${f}" stroke="${DEN}" stroke-width="${w}" ${them}/>`;
/** Nét màu có viền mực */
export const net = (d, f, w = 4) => `<path d="${d}" fill="none" stroke="${DEN}" stroke-width="${w + 4}"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w}"/>`;
export const tron = (x, y, r, f, w = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${DEN}" stroke-width="${w}"/>`;
export const chuO = (s, x, y, co, f) => `<text x="${x}" y="${y}" font-size="${co}" font-weight="900" text-anchor="middle" font-family="Segoe UI Symbol,Segoe UI,sans-serif" fill="${f}" stroke="${DEN}" stroke-width="${co * 0.14}" paint-order="stroke">${s}</text>`;
