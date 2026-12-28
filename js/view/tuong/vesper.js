// VESPER: cúi thấp, mũ trùm, áo choàng rách, hai dao cong. Hiệu ứng là khói mực và vệt dao tím.
import { THREE, luoi, doSang, hop, cau, tru, nang, tam, tien, non } from '../toon.js';
import { ganMat } from '../mat.js';
import { dungDai, HoatHinh, layTuThe } from '../rig.js';
import { kho, CHAN, lat, latKhoa } from '../bo.js';
import { moNguoi, dauTran, tayChan, ganHet, chuSan, danKhoi, kh, sang, nhan } from '../danchung.js';
const T1 = 0x6a46b4, T2 = 0x40296e, D = 0x29242f, DD = 0x1a171f, DA = 0xe3c4b4, TH = 0xd9d6ec, TOC = 0xd8d0ee, X = 0x9a7ae0, KH = 0x2c2148;
doSang({ [TH]: 1, [TOC]: 2, 0x4a4266: 0.4 });
const MAT = { p: [0, 0.232, 0.012], s: [0.222, 0.242, 0.226], matW: 0.26, matH: 0.25, trong: '#7a3cff', trongSang: '#e0c8ff', no: '#f3e6ff', mayMau: '#9a8fc0', may: 0.045, miengY: 0.62, miengW: 0.13, mi: true,
  tren(g) { g.fillStyle = '#2a2342'; g.beginPath(); g.moveTo(-0.95, 0.3); g.quadraticCurveTo(0, 0.12, 0.95, 0.3); g.lineTo(0.8, 0.95); g.lineTo(-0.8, 0.95); g.fill(); g.strokeStyle = '#8a5cff'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(-0.95, 0.31); g.quadraticCurveTo(0, 0.13, 0.95, 0.31); g.stroke(); } };   // khăn che nửa mặt
const dao = (chat, dai = 0.46) => luoi([[tam([[-0.03, 0], [0.035, 0], [0.06, dai * 0.5], [0.0, dai], [-0.015, dai * 0.55]], 0.02, 0.006), TH, { p: [0, -0.07, 0.06], r: [Math.PI / 2, 0, 0] }], [hop(0.13, 0.03, 0.04), T1, { p: [0, -0.07, 0.05] }], [tru(0.024, 0.024, 0.17, 6), DD, { p: [0, -0.07, -0.04], r: [Math.PI / 2, 0, 0] }], [new THREE.TorusGeometry(0.035, 0.012, 6, 10), T1, { p: [0, -0.07, -0.14], r: [0, Math.PI / 2, 0] }]], chat);

function dungVesper() {
  const { kh: K, k, chat, gan } = moNguoi({ hongY: 0.8, dui: 0.37, ong: 0.36, lung: 0.15, vaiX: 0.21, vaiY: 0.28, co: 0.33, tay: 0.27, cang: 0.25, chanX: 0.1 }, T1);
  gan('hong', [[cau(0.185), D, { s: [1, 0.75, 0.82] }], [tru(0.165, 0.175, 0.08, 12), 0x4a4266, { p: [0, 0.08, 0], s: [1, 1, 0.85] }], [hop(0.07, 0.07, 0.04), T1, { p: [0, 0.08, 0.15], r: [0, 0, 0.78] }], ...[1, -1].flatMap(s => [[hop(0.08, 0.13, 0.06), 0x4a4266, { p: [0.17 * s, 0.0, 0.06], r: [0, 0, 0.1 * s] }], [hop(0.085, 0.03, 0.065), X, { p: [0.17 * s, 0.035, 0.06], r: [0, 0, 0.1 * s] }]]), [hop(0.2, 0.28, 0.03, 0.2), T2, { p: [0.02, -0.12, 0.155], r: [-0.12, 0, 0.04] }]]);
  gan('nguc', [[tien([[0, -0.08], [0.13, -0.07], [0.15, 0.04], [0.19, 0.18], [0.185, 0.27], [0.1, 0.32], [0, 0.33]], 12), D, { s: [1, 1, 0.78] }], [cau(0.092, 10, 8), D, { p: [0.07, 0.17, 0.08], s: [1, 0.95, 0.8] }], [cau(0.092, 10, 8), D, { p: [-0.07, 0.17, 0.08], s: [1, 0.95, 0.8] }],
    [hop(0.04, 0.42, 0.025), T1, { p: [0.03, 0.13, 0.158], r: [0.08, 0, 0.6] }], [hop(0.04, 0.42, 0.025), T1, { p: [-0.03, 0.13, 0.156], r: [0.08, 0, -0.6] }], ...[0, 1, 2].map(i => [tam([[-0.016, 0], [0.016, 0], [0, -0.1]], 0.012, 0.003), TH, { p: [-0.1 + i * 0.05, 0.2 - i * 0.06, 0.175], r: [0, 0, -0.5] }]),
    // khăn mũ trùm quanh vai
    [tien([[0.09, 0.38], [0.2, 0.33], [0.3, 0.2], [0.29, 0.17], [0.17, 0.28]], 9), T2, { s: [1, 1, 0.92] }], [tien([[0.285, 0.21], [0.315, 0.19], [0.305, 0.155], [0.28, 0.175]], 9), T1, { s: [1, 1, 0.92] }]]);
  gan('dau', [...dauTran(DA, { nu: true }), [hop(0.3, 0.13, 0.2, 0.35), DD, { p: [0, 0.095, 0.06] }],
    // mũ trùm nhọn về sau, viền sáng quanh mặt
    [new THREE.SphereGeometry(0.29, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), T2, { p: [0, 0.25, -0.05], r: [-0.78, 0, 0], s: [1, 1.08, 1.02] }], [non(0.17, 0.34, 9), T2, { p: [0, 0.37, -0.27], r: [-1.95, 0, 0] }], [new THREE.TorusGeometry(0.284, 0.024, 6, 22, Math.PI * 1.3), T1, { p: [0, 0.27, 0.045], r: [-0.52, 0, -Math.PI * 0.15], s: [0.98, 1.05, 1] }],
    [cau(0.236, 14, 10), TOC, { p: [0, 0.29, -0.01], s: [1, 0.94, 0.98] }], ...[[-0.15, 0.37, 0.16, -0.45, -0.45, 0.2], [-0.05, 0.41, 0.2, -0.6, -0.12, 0.24], [0.06, 0.41, 0.2, -0.6, 0.2, 0.19], [0.16, 0.37, 0.15, -0.4, 0.5, 0.21]].map(([x, y, z, rx, rz, h]) => [non(0.065, h, 5), TOC, { p: [x, y - 0.05, z + 0.015], r: [Math.PI + rx, 0, rz * 0.8], s: [1, 1, 0.5] }]), [nang(0.028, 0.24), TOC, { p: [0.19, 0.16, 0.12], r: [0.05, 0, -0.1] }], [nang(0.028, 0.18), TOC, { p: [-0.19, 0.18, 0.12], r: [0.05, 0, 0.1] }]]);
  const t = tayChan({ ao: D, tay: DA, gang: DD, da: DA, quan: D, ong: 0x352c52, giay: DD, vai: T2, chanTo: 0.95 });
  for (const s of ['t', 'p']) { t['k' + s].push([tru(0.066, 0.054, 0.17, 8), 0x4a4266, { p: [0, -0.15, 0] }], [tru(0.07, 0.07, 0.022, 8), T1, { p: [0, -0.07, 0] }]); t['d' + s].push([tru(0.108, 0.1, 0.05, 8), T1, { p: [0, -0.2, 0] }]); t['g' + s].push([hop(0.1, 0.2, 0.05, 0.25), 0x4a4266, { p: [0, -0.14, 0.07] }], [cau(0.06, 8, 6), T1, { p: [0, -0.01, 0.06], s: [1, 1, 0.6] }]); }
  ganHet(gan, t); const d1 = dao(chat), d2 = dao(chat); k.tp.add(d1); k.tt.add(d2);
  // áo choàng rách ba dải, dải giữa dài nhất
  const dai = (x, w, n, g) => dungDai(k.nguc, [x, 0.3, -0.17], Array.from({ length: n }, (_, i) => ({ dai: 0.2, luoi: luoi([i === n - 1 ? [tam([[-w / 2, 0], [w / 2, 0], [w * 0.36, -0.2], [w * 0.12, -0.12], [-w * 0.08, -0.27], [-w * 0.3, -0.13]], 0.02, 0.004), i % 2 ? T2 : KH, {}] : [hop(w * (1 + i * 0.05), 0.23, 0.03, 0.2), i % 2 ? T2 : T2, { p: [0, -0.1, 0] }]], chat) })), chat, { cung: 44, can: 7, gio: g, nghi: 0.28 });
  return { ...K, mat: ganMat(k.dau, MAT), dai: [dai(0, 0.24, 4, 0.3), dai(0.17, 0.17, 3, 0.26), dai(-0.17, 0.17, 3, 0.26)], bo: BO, cao: 1.72, khoiVuKhi: d1 };
}
const dung = { hong: [14, -26, 0], nguc: [22, -8, 0], dau: [-34, 34, 0], dt: [-52, 0, 10], gt: [68, 0, 0], bt: [-16, 0, 0], dp: [4, -18, -14], gp: [56, 0, 0], bp: [-50, 0, 4], 'than.p': [0, -0.2, 0], vp: [-34, 0, -26], kp: [-74, 0, 0], tp: [84, -20, 0], vt: [-58, 0, 26], kt: [-66, 0, 0], tt: [60, 30, 0] };
const K = kho(dung), { T } = K;
const cheo = [[0, dung], [0.6, T({ nguc: [-4, 0, 0], dau: [-6, 20, 0], hong: [4, 0, 0], vp: [-120, -30, -50], kp: [-60, 0, 0], tp: [10, 0, 0], vt: [-120, 30, 50], kt: [-60, 0, 0], tt: [10, 0, 0] }), 'ra'], [1, T({ nguc: [38, 0, 0], dau: [-40, 20, 0], hong: [20, 0, 0], vp: [-82, 22, 10], kp: [-10, 0, 0], kiem: [16, -6, 1], vt: [-82, -22, -10], kt: [-10, 0, 0], kiem2: [-16, -6, 1], ...CHAN.to }), 'giat'], [1.5, T({ nguc: [34, 0, 0], dau: [-38, 20, 0], vp: [-40, 40, 36], kp: [-14, 0, 0], tp: [60, 0, 0], vt: [-40, -40, -36], kt: [-14, 0, 0], tt: [60, 0, 0] })], [2, dung]];
const BO = {
  ...K.chung, dung, buoc: 1.15, nghieng: 22, nhipTho: 2.4, giuTay: true, danh: [K.chem, cheo], s1: K.nem, s2: K.lao, anhBo: [[0, dung], [1, T({ ...CHAN.khuyu, nguc: [40, 0, 0] }), 'ra'], [2, cheo[1][1]]], hienSau: [[0, dung], [1, cheo[1][1], 'ra'], [2, cheo[1][1]]],
  s3: [[0, dung], [1, T({ nguc: [44, 0, 0], dau: [-30, 0, 0], ...CHAN.khuyu, vt: [-60, 40, -10], kt: [-110, 0, 0], vp: [-60, -40, 10], kp: [-110, 0, 0], 'than.p': [0, -0.34, 0] }), 'ra'], [2, dung]],
  s4: [[0, dung], [0.5, T({ hong: [0, -90, 0], nguc: [10, -20, 0], ...CHAN.khuyu, vt: [0, 0, 84], vp: [0, 0, -84], kt: [-20, 0, 0], kp: [-20, 0, 0] }), 'ra'], [1, K.gam[1][1]], [1.1, K.gam[2][1], 'giat'], [1.6, K.gam[3][1]], [2, dung]],
  matChieu: { s1: ['lanh', 'quyet'], s2: ['lanh', 'thet'], s3: ['tuTin', 'tuTin'], s4: ['gong', 'thet'] }, thangMat: [[9e9, 'tuTin']],
  thangDong: () => [[0, dung], [0.5, T({ ...CHAN.khuyu, 'than.p': [0, -0.4, 0] }), 'ra'], [1.2, BO.thang, 'em']],
  thang: T({ hong: [10, -20, 0], nguc: [20, 0, 0], dau: [-24, 26, 8], dt: [-104, 0, 16], gt: [120, 0, 0], bt: [-20, 0, 0], dp: [-40, 0, -16], gp: [128, 0, 0], bp: [-40, 0, 0], 'than.p': [0, -0.42, 0], vp: [-70, 20, 10], kp: [-80, 0, 0], tp: [50, 60, 0], vt: [-60, -10, 10], kt: [-90, 0, 0], tt: [30, 0, 0] }),
};
const khoi = (C, x, z, n = 6, co = 0.7) => { for (let i = 0; i < 2; i++) C.he.bui(x, z, n, { co, toa: 0.7, y: 0.3 + i * 0.6, mau: i ? T2 : KH }); };
const cheoX = (C, d, mau = X) => { for (const s of [1, -1]) { C.he.vet(d.x - 0.95 * s, d.z - 0.6, s * 1.0, 2.1, 0.34, mau, { y: 1.15, song: 0.26 }); } };
const vuot = c => { let m = null; return () => m ??= c(); };
export default {
  dung: dungVesper, tieng: { vung: 'chemManh', trung: 'chemTrung' }, khung: { xuyenTam: 0.055, baoDao: 0.07 }, chup: { y: -0.02 },
  icon: {
    phiDao: '<path d="M8 40 30 14l10-8-6 12L12 43z" fill="#d9d6ec" stroke="#14121f" stroke-width="2.5"/><path d="M5 34c6 0 9 3 9 9" stroke="#8a5cff" stroke-width="5" fill="none"/><path d="M4 20c6-8 12-4 14 0M26 40c6 2 12-2 14-8" stroke="#8a5cff" stroke-width="3" fill="none"/>',
    anhBo: '<path d="M24 5c10 0 14 8 13 17l5 20-9-5-4 6-5-6-5 6-4-6-9 5 5-20C10 13 14 5 24 5z" fill="#5a3bb0" stroke="#14121f" stroke-width="2.5"/><path d="M16 21l6 3M32 21l-6 3" stroke="#e0c8ff" stroke-width="4"/>',
    xuyenTam: '<path d="M2 26 46 22" stroke="#14121f" stroke-width="10"/><path d="M2 26 46 22" stroke="#8a5cff" stroke-width="6"/><path d="M10 25 46 22" stroke="#fff" stroke-width="2.5"/><path d="M27 6c4 12 4 24-2 36" fill="none" stroke="#ff5a7a" stroke-width="4"/>',
    anThanV: '<path d="M24 5c10 0 14 8 13 17l5 20-9-5-4 6-5-6-5 6-4-6-9 5 5-20C10 13 14 5 24 5z" fill="#8a5cff" fill-opacity=".45" stroke="#b79bff" stroke-width="2.5" stroke-dasharray="5 4"/><path d="M16 21l6 2M32 21l-6 2" stroke="#fff" stroke-width="3.5"/>',
    baoDao: '<g fill="#d9d6ec" stroke="#14121f" stroke-width="2"><path d="m24 1 4 13h-8zM24 47l4-13h-8zM1 24l13-4v8zM47 24l-13-4v8zM7 7l11 7-5 4zM41 41l-11-7 5-4zM41 7l-7 11-4-5zM7 41l7-11 4 5z"/></g><circle cx="24" cy="24" r="7" fill="#8a5cff" stroke="#14121f" stroke-width="2.5"/>',
    hienSau: '<path d="M24 6 42 24 24 42 6 24z" fill="#5a3bb0" stroke="#14121f" stroke-width="2.5"/><path d="M14 20l8 4M34 20l-8 4" stroke="#fff" stroke-width="4"/>',
  },
  dans: { dao: Object.assign((C, u) => { const m = dao(new THREE.MeshBasicMaterial({ vertexColors: true }), 0.6); m.position.y = 0.07; const o = danKhoi(C, m, { xoay: [0, 0, 0.5], duoi: T1, rong: 0.26 }); return o; }, { tieng: 'lao' }) },
  vat: {
    phanThan(C, v) { const m = dungVesper(), hh = new HoatHinh(m, m.bo), g = new THREE.Group(); g.add(m.goc); g.scale.setScalar(0.86); m.chat.transparent = true; m.chat.opacity = 0.75; m.mat('tuTin'); return { g, cap(dt, w) { g.rotation.y = w.g; hh.capNhat(dt, m.bo.dung, { vt: 3.6 }); }, tat() { khoi(C, g.position.x, g.position.z); } }; },
  },
  chieu: { baoDao(e, u, d, C) { C.toi(0.9); C.keu('toi'); C.he.vong(u.x, u.z, 0.6, T1, { song: 0.4, r0: 6 }); for (let i = 0; i < 10; i++) { const g = i * 0.628; C.he.hinh('sao4', X, u.x + Math.sin(g) * 1.3, 1.5, u.z + Math.cos(g) * 1.3, 0.5, { song: 0.42 }); } }, anhBo(e, u, d, C) { khoi(C, u.x, u.z); C.he.vet(u.x, u.z, Math.atan2(d.x - u.x, d.z - u.z), Math.hypot(d.x - u.x, d.z - u.z), 0.35, T2, { y: 0.9, song: 0.3 }); C.keu('khoi'); }, hienSau(e, u, d, C) { C.toi(0.35); C.cham(0.28); khoi(C, u.x, u.z, 9, 0.9); C.keu('khoi'); } },
  xl: {
    sauLung(e, u, d, C) { if (C.lungLuc === C.tran.t) return; C.lungLuc = C.tran.t; cheoX(C, u); C.gd.themSo(u.x, 2.35, u.z, 'SAU LƯNG', '#c7a8ff', 0.95); C.khung(0.05); C.rung(3, 0.1); C.keu('dam'); },
    veLao(e, u, d, C) { const l = Math.min(e.dai, C.mep(u.x, u.z, e.huong)); C.keu('lao'); C.he.vet(u.x, u.z, e.huong, l + 0.4, 0.85, T1, { y: 0.8, song: 0.36 }); C.he.vet(u.x, u.z, e.huong, l, 0.3, 0xffffff, { y: 0.86, song: 0.26 }); khoi(C, u.x, u.z, 4, 0.5); },
    veBao(e, u, d, C) { const { he } = C; C.keu('xoay'); C.keu('chemManh'); C.rung(5, 0.2); for (let i = 0; i < 18; i++) { const g = i * 0.349 + 0.1; he.vet(u.x + Math.sin(g) * 0.5, u.z + Math.cos(g) * 0.5, g, Math.min(e.r - 0.4, C.mep(u.x, u.z, g)), i % 2 ? 0.26 : 0.4, i % 2 ? X : T1, { y: 0.9 + (i % 3) * 0.12, song: 0.34 }); } he.vong(u.x, u.z, e.r, T1, { song: 0.45 }); he.vong(u.x, u.z, e.r * 0.7, KH, { song: 0.5, day: 0.7 }); if (e.trung) { C.khung(0.07); he.hinh('sao4', T1, d.x, 2.3, d.z, 1.1, { song: 0.9, no: 0.8 }); } },
    veHienSau(e, u, d, C) { C.he.hinh('sao4', 0xffffff, u.x, 1.45, u.z, 1.2, { song: 0.25 }); cheoX(C, d, T1); },
    veThe(e, u, d, C) { const m = luoi([[tru(0.2, 0.22, 1, 10), 0x7a5638, { p: [0, 0.5, 0] }], [tru(0.205, 0.205, 0.03, 10), 0xd9b48a, { p: [0, 1, 0] }], [tru(0.07, 0.07, 0.25, 6), 0x7a5638, { p: [0.2, 0.7, 0], r: [0, 0, -0.9] }]], new THREE.MeshBasicMaterial({ vertexColors: true })); const G = new THREE.Group(); G.add(m); G.position.set(e.x, 0, e.z); C.he.them(G, 1.6, p => { m.rotation.x = -Math.min(1, p * 4) * 1.45; m.position.y = Math.sin(Math.min(1, p * 4) * Math.PI) * 0.6; }); khoi(C, e.x, e.z, 9, 0.9); C.to(u, 'THẾ THÂN!', '#c7a8ff', 0.9); C.keu('khoi'); },
  },
  thang(he, { a, b, x, z, h }) { if (b > 2.6) { h.mo(Math.max(0.12, 1 - (b - 2.6) * 0.6)); } if (b > 2 && b < 5 && Math.floor(a / 0.12) !== Math.floor(b / 0.12)) he.bui(x, z, 2, { co: 0.8, toa: 0.6, mau: T2, y: kh(0.2, 1.2) }); },
};
