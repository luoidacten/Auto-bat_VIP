// Đồ nghề hình dùng chung cho nhiều tướng: đạn phát sáng, chữ mực trên sàn, thân người dựng sẵn.
import { THREE, luoi, hop, cau, tru, nang, toon } from './toon.js';
/** Chất vẽ cho vật trên sân, cùng kiểu 2 tông với tướng */
export const chatVat = (vien = 0xffffff) => toon({ theoDinh: true, vien, doVien: 0.3 });
import { ANH } from './hieuung.js';
import { dungKhung } from './rig.js';
export const sang = c => new THREE.MeshBasicMaterial({ color: c });
export const nhan = (ten, mau, co, mo = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ANH[ten], color: mau, transparent: true, depthWrite: false, opacity: mo })); s.scale.set(co, co, 1); s.renderOrder = 8; return s; };
export const kh = (a, b) => a + Math.random() * (b - a);
export const chon = ds => ds[Math.floor(Math.random() * ds.length)];

/** Quả cầu phép: lõi sáng, vỏ màu, đuôi tàn. tuy: { r, loi, tan: [màu tàn], duoi, xoay } */
export function danCau(C, mau, { r = 0.22, loi = 0xffffff, tan = [mau], duoi = 0.55, y = 1.05, tia = true, hinhTan = 'sao4' } = {}) {
  const g = new THREE.Group(), vo = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), sang(mau)), l = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.62, 1), sang(loi)), s = tia && nhan('tia', mau, r * 5.2, 0.85); l.position.z = r * 0.5; l.position.y = r * 0.35; g.add(vo, l); if (s) g.add(s);
  let i = 0; return { g, y, cap(p, x, z) { vo.rotation.x += 0.3; vo.rotation.z += 0.21; if (s) s.material.rotation += 0.35; if (i++ % 2 === 0) C.he.hinh(hinhTan, chon(tan), x - Math.sin(p.huong) * r + kh(-r, r) * 0.6, y + kh(-r, r) * 0.7, z - Math.cos(p.huong) * r + kh(-r, r) * 0.6, r * kh(1.6, 3), { song: duoi * 0.6, no: 0.2, bam: 1 }); } };
}
/** Đạn là một khối rắn (dao, bi sắt…), có thể tự xoay */
export function danKhoi(C, vat, { xoay = null, duoi = null, y = 1.05, rong = 0.2, daiDuoi = 1.6 } = {}) {
  const g = new THREE.Group(); g.add(vat); let i = 0;
  return { g, y, cap(p, x, z) { if (xoay) { vat.rotation.x += xoay[0] || 0; vat.rotation.y += xoay[1] || 0; vat.rotation.z += xoay[2] || 0; } if (duoi && i++ % 3 === 0) C.he.vet(x - Math.sin(p.huong) * daiDuoi, z - Math.cos(p.huong) * daiDuoi, p.huong, daiDuoi, rong, duoi, { y, song: 0.18 }); } };
}
const khoChu = new Map();
/** Chữ mực lớn in trên sàn, kiểu tiếng động truyện tranh */
export function chuSan(he, chu, x, z, co = 2.4, mau = '#ff5a7a', song = 0.8) {
  const k = chu + mau; if (!khoChu.has(k)) { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); let f = 190; g.font = `900 ${f}px "Segoe UI Black","Segoe UI",sans-serif`; while (g.measureText(chu).width > 450) { f -= 8; g.font = `900 ${f}px "Segoe UI Black","Segoe UI",sans-serif`; } g.translate(256, 128); g.transform(1, -0.07, -0.14, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#14121f'; g.lineWidth = f * 0.2; g.strokeText(chu, 0, 0); g.fillStyle = mau; g.fillText(chu, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-300, -f * 0.36, 600, f * 0.16); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; khoChu.set(k, t); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ map: khoChu.get(k), transparent: true, depthWrite: false })); m.geometry.userData.rieng = true; m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05, z); m.renderOrder = 3;
  he.them(m, song, p => { const q = co / 2 * (p < 0.12 ? 1.5 - p * 4 : 1.02); m.scale.set(q, q, 1); m.material.opacity = p < 0.6 ? 0.95 : 0.95 * (1 - p) / 0.4; }).o.renderOrder = 3;
}
/** Cánh hoa hoặc lá bay lả tả */
export const hoaBay = (C, x, y, z, n, mau, o = {}) => C.he.vun(x, y, z, n, mau, { toa: 2.2, len: 3.4, co: 0.07, song: 0.9, dep: 0.25, ...o });
/** Hai lớp nổ: chớp sáng rồi khói màu, kèm vòng và mảnh */
export function noLon(C, x, z, r, { mau = 0xff7a3a, loi = 0xffe08a, khoi = 0x5a4038, vun = [0xffe08a, 0xff9a3d, 0xff5a2a], y = 0.9, nut = false, tieng = 'no', rung = 3 } = {}) {
  const { he } = C; he.no(x, y, z, loi, r * 0.95); he.hinh('sao4', mau, x, y, z, r * 1.9, { song: 0.22, no: 1.3 }); he.vong(x, z, r, mau, { song: 0.34 }); he.vong(x, z, r * 0.72, loi, { song: 0.26 }); he.bui(x, z, Math.round(5 + r * 2), { co: 0.35 + r * 0.17, toa: r * 0.62, mau: khoi, y: 0.35 }); he.vun(x, y * 0.6, z, Math.round(6 + r * 4), vun, { toa: 1.4 + r, len: 4 + r, co: 0.09, song: 0.7 }); if (nut) he.nutSan(x, z, r * 1.5); C.keu(tieng); if (rung) C.rung(rung, 0.1 + r * 0.03);
}

/** Sợi xích dài tối đa n mắt, căng dần theo khoảng cách. noi(dài, độ võng) đặt lại mắt xích dọc trục -Z của g */
export function dayXich(m1, m2, n = 24, co = 1) { const g = new THREE.Group(), ch = chatVat(m2), b = 0.33 * co, ds = Array.from({ length: n }, (_, i) => { const q = luoi([[new THREE.TorusGeometry(0.075 * co, 0.024 * co, 5, 8), i % 2 ? m1 : m2, { r: [i % 2 ? Math.PI / 2 : 0, Math.PI / 2, 0], s: [1.35, 1, 1] }]], ch, { bong: false }); g.add(q); return q; }); let t = 0; return { g, noi(L, vong = 0.05) { t += 0.4; ds.forEach((q, i) => { const s = b * (i + 0.5); q.visible = s < L - 0.15; q.position.set(0, Math.sin(i * 0.9 + t) * vong, -s); }); } }; }
/** Chùm gai nhọn trồi lên khỏi sàn rồi tụt xuống */
export function gaiTroi(C, x, z, r, { n = 14, mau = [0xbfeaff, 0x7cc8f2, 0xffffff], cao = 1.1, song = 1.1, nghieng = 0.5 } = {}) {
  const ds = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + kh(-0.15, 0.15), k = r * (i % 2 ? kh(0.72, 0.95) : kh(0.3, 0.6)), h = cao * kh(0.6, 1.15); ds.push([new THREE.ConeGeometry(0.17 * kh(0.8, 1.3), h, 5), mau[i % mau.length], { p: [Math.sin(a) * k, h * 0.42, Math.cos(a) * k], r: [Math.cos(a) * nghieng, 0, -Math.sin(a) * nghieng] }]); }
  const m = luoi(ds, chatVat(mau[2] ?? 0xffffff)); m.geometry.userData.rieng = true; m.position.set(x, 0, z); C.he.them(m, song, p => { m.scale.set(1, Math.max(0.01, p < 0.1 ? p / 0.1 : p > 0.72 ? (1 - p) / 0.28 : 1), 1); });
}
/** Mảng phẳng trên sàn cho vùng nằm lại: nền màu, viền răng cưa. Trả về nhóm có dat(mờ) */
export function mangSan(r, mau, vien, { n = 26, rang = 0.12, mo = 0.4 } = {}) {
  const dang = k => { const s = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, q = r * k * (1 - (i % 2 ? rang : 0)); s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } return s; }, g = new THREE.Group(), ds = [[1, vien, mo + 0.2], [0.93, mau, mo]].map(([k, c, o], i) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(dang(k)), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.028 + i * 0.004; m.renderOrder = 1; g.add(m); return [m, o]; });
  return { g, dat(k) { for (const [m, o] of ds) m.material.opacity = o * k; } };
}

// ---------- thân người dựng sẵn, mỗi tướng chỉ thay màu, cỡ và đồ mặc ----------
/** { gan, k, chat, kh }: gan(khớp, [[hình, màu, {p,r,s}]], tùy chọn) */
export function moNguoi(khung, vien) { const kh = dungKhung(khung, vien), { k, chat } = kh; return { kh, k, chat, gan: (j, ds, o) => { const m = luoi(ds, chat, o); k[j].add(m); return m; } }; }
/** Đầu trần: cổ, sọ, hàm, mũi, tai. nu: mặt thon hơn */
export const dauTran = (DA, { nu = false, tai = 'thuong', ham = 1, mui = null } = {}) => [
  [tru(nu ? 0.062 : 0.09, nu ? 0.072 : 0.105, 0.13), DA, { p: [0, 0.02, 0] }], [cau(nu ? 0.225 : 0.232, 16, 12), DA, { p: [0, 0.235, 0.01], s: [0.94, 1.03, 0.96] }],
  nu ? [cau(0.13), DA, { p: [0, 0.112, 0.072], s: [0.92, 0.76, 0.86] }] : [hop(0.25 * ham, 0.15, 0.22, 0.3), DA, { p: [0, 0.125, 0.05] }],
  [hop(nu ? 0.028 : 0.038, nu ? 0.045 : 0.065, 0.035, 0.3), mui ?? new THREE.Color(DA).multiplyScalar(0.9), { p: [0, nu ? 0.168 : 0.185, nu ? 0.222 : 0.24] }],
  ...(tai === 'thuong' ? [1, -1].map(s => [cau(0.042, 8, 6), DA, { p: [0.222 * s, 0.215, 0] }]) : tai === 'nhon' ? [1, -1].map(s => [new THREE.ConeGeometry(0.05, 0.22, 6), DA, { p: [0.24 * s, 0.25, -0.03], r: [-0.3, 0, -1.1 * s], s: [1, 1, 0.5] }]) : []),
];
/** Tay chân cơ bản theo màu và độ to. Trả về bảng khớp → khối để gán hoặc nối thêm */
export const tayChan = ({ ao, tay = ao, gang, da, quan, ong = quan, giay, to = 1, chanTo = 1, vai = null }) => { const r = 0.062 * to, c = 0.092 * chanTo; const b = {};
  for (const s of ['t', 'p']) {
    b['v' + s] = [[cau(r * 1.45, 10, 8), vai ?? ao], [nang(r, 0.17), ao, { p: [0, -0.13, 0] }]]; b['k' + s] = [[nang(r * 0.9, 0.16), tay ?? da, { p: [0, -0.12, 0] }]]; b['t' + s] = [[hop(0.1 * Math.sqrt(to), 0.125, 0.11 * Math.sqrt(to), 0.3), gang ?? da, { p: [0, -0.05, 0] }]];
    b['d' + s] = [[tru(c * 1.12, c * 0.86, 0.36, 10), quan, { p: [0, -0.16, 0] }], [cau(c * 0.86, 8, 6), quan, { p: [0, -0.34, 0] }]]; b['g' + s] = [[tru(c * 0.92, c * 0.7, 0.33, 10), ong, { p: [0, -0.17, 0] }]]; b['b' + s] = [[hop(0.135 * Math.sqrt(chanTo), 0.12, 0.29, 0.3), giay, { p: [0, -0.01, 0.055] }]];
  } return b; };
export const ganHet = (gan, b) => { for (const j in b) gan(j, b[j]); };
