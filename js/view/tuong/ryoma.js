// RYOMA: khăn đỏ dài bay sau lưng, thanh katana mảnh, áo choàng haori hở ngực. Hiệu ứng là nét mực và cánh hoa.
import { THREE, luoi, doSang, hop, cau, tru, nang, tam, tien, non } from '../toon.js';
import { ganMat } from '../mat.js';
import { dungDai, theCam } from '../rig.js';
import { kho, CHAN } from '../bo.js';
import { moNguoi, dauTran, tayChan, ganHet, chuSan, hoaBay, kh, sang } from '../danchung.js';
const H = 0xe2405c, HD = 0xa82644, MU = 0x22253a, AO = 0x2f3558, TR = 0xf4eee6, DA = 0xf0c6a4, TOC = 0x1c1a26, TH = 0xe3e9f2, V = 0xf2c14e, MUC = 0x14121f;
const HOA = [0xffb3c6, 0xff8aa6, 0xffdbe4];
doSang({ [TOC]: 2, [TH]: 1, [V]: 1 });
const MAT = { p: [0, 0.236, 0.012], s: [0.224, 0.246, 0.228], matW: 0.245, matH: 0.24, trong: '#b3264a', trongSang: '#ff9db4', no: '#ffd0dc', mayMau: '#241d33', may: 0.06, miengY: 0.62, miengW: 0.15 };

function dungRyoma() {
  const { kh: K, k, chat, gan } = moNguoi({ hongY: 0.8, dui: 0.36, ong: 0.36, lung: 0.16, vaiX: 0.25, vaiY: 0.3, co: 0.36, tay: 0.27, cang: 0.25, chanX: 0.12 }, H);
  // hakama: quần rộng xếp ly
  gan('hong', [[hop(0.38, 0.2, 0.28, 0.2), MU], [tru(0.2, 0.205, 0.1, 12), HD, { p: [0, 0.1, 0], s: [1, 1, 0.8] }], [tru(0.207, 0.207, 0.025, 12), V, { p: [0, 0.1, 0], s: [1, 1, 0.8] }], [hop(0.09, 0.09, 0.05), V, { p: [0.05, 0.1, 0.16], r: [0, 0, 0.78] }], [hop(0.06, 0.26, 0.03), HD, { p: [0.06, -0.05, 0.165], r: [-0.1, 0, 0.12] }], [hop(0.06, 0.2, 0.03), HD, { p: [0, -0.02, 0.168], r: [-0.1, 0, -0.16] }]]);
  gan('nguc', [[tien([[0, -0.1], [0.165, -0.08], [0.18, 0.04], [0.225, 0.2], [0.215, 0.3], [0.1, 0.36], [0, 0.36]], 12), TR, { s: [1, 1, 0.74] }], [tam([[-0.04, 0.34], [0.05, 0.34], [0.015, 0.1]], 0.03, 0.01), DA, { p: [0, 0, 0.155], r: [-0.08, 0, 0] }],
    // haori khoác hờ, mép đỏ
    ...[1, -1].flatMap(s => [[hop(0.17, 0.5, 0.36, 0.18), AO, { p: [0.165 * s, 0.1, -0.01], r: [0, 0, 0.05 * s] }], [hop(0.035, 0.5, 0.04), H, { p: [0.085 * s, 0.1, 0.178], r: [0, 0, 0.1 * s] }]]), [hop(0.42, 0.46, 0.1, 0.2), AO, { p: [0, 0.1, -0.15] }], [cau(0.075, 6, 4), H, { p: [0, 0.16, -0.2], s: [1.3, 1.3, 0.3] }], [cau(0.04, 6, 4), TR, { p: [0, 0.16, -0.215], s: [1.3, 1.3, 0.4] }],
    // khăn quấn cổ
    [new THREE.TorusGeometry(0.135, 0.062, 8, 14), H, { p: [0, 0.37, 0], r: [Math.PI / 2 - 0.12, 0, 0] }], [new THREE.TorusGeometry(0.12, 0.05, 8, 14), HD, { p: [0, 0.435, 0.005], r: [Math.PI / 2 + 0.1, 0, 0] }]]);
  gan('dau', [...dauTran(DA), [cau(0.245, 16, 12), TOC, { p: [0, 0.285, -0.04], s: [1, 0.96, 1] }],
    // tóc chĩa: lọn mái và lọn sau
    ...[[-0.15, 0.4, 0.15, -0.5, -0.5, 0.17], [-0.05, 0.43, 0.19, -0.7, -0.15, 0.2], [0.07, 0.43, 0.18, -0.65, 0.25, 0.22], [0.17, 0.39, 0.12, -0.4, 0.6, 0.18]].map(([x, y, z, rx, rz, h]) => [non(0.07, h, 5), TOC, { p: [x, y - 0.06, z + 0.02], r: [Math.PI + rx, 0, rz * 0.8], s: [1, 1, 0.55] }]),
    ...[[0.12, 0.48, -0.06, -0.3, -0.7], [-0.13, 0.48, -0.05, -0.2, 0.7], [0, 0.52, -0.05, -0.3, 0.1], [0.2, 0.36, -0.14, -0.9, -1.1], [-0.2, 0.36, -0.14, -0.9, 1.1]].map(([x, y, z, rx, rz]) => [non(0.085, 0.24, 5), TOC, { p: [x, y, z], r: [rx, 0, rz] }]), [non(0.05, 0.2, 5), H, { p: [0.11, 0.37, 0.215], r: [Math.PI - 0.55, 0, 0.4], s: [1, 1, 0.5] }],
    [tru(0.06, 0.05, 0.05, 8), H, { p: [0, 0.4, -0.25], r: [-1.1, 0, 0] }], [hop(0.3, 0.03, 0.01), H, { p: [0, 0.345, 0.232], r: [-0.2, 0, 0] }]]);
  const t = tayChan({ ao: AO, tay: DA, gang: 0x2f2a33, da: DA, quan: MU, ong: MU, giay: 0x4a3a34, vai: AO });
  for (const s of ['t', 'p']) { t['v' + s].push([tru(0.085, 0.13, 0.2, 10), AO, { p: [0, -0.19, 0] }], [tru(0.132, 0.134, 0.03, 10), H, { p: [0, -0.285, 0] }]); t['k' + s].push([tru(0.066, 0.06, 0.15, 8), 0x2f2a33, { p: [0, -0.16, 0] }], [tru(0.07, 0.07, 0.02, 8), H, { p: [0, -0.1, 0] }]);
    t['d' + s] = [[tru(0.105, 0.155, 0.38, 10), MU, { p: [0, -0.18, 0] }], [hop(0.02, 0.32, 0.02), AO, { p: [0.03, -0.2, 0.135], r: [-0.1, 0, 0] }], [hop(0.02, 0.32, 0.02), AO, { p: [-0.04, -0.2, 0.135], r: [-0.1, 0, 0] }]]; t['g' + s] = [[tru(0.145, 0.175, 0.24, 10), MU, { p: [0, -0.1, 0] }], [tru(0.055, 0.05, 0.2, 8), TR, { p: [0, -0.28, 0] }]]; t['b' + s] = [[hop(0.12, 0.08, 0.26, 0.3), TR, { p: [0, 0.01, 0.05] }], [hop(0.14, 0.04, 0.3), 0x6e4a34, { p: [0, -0.05, 0.05] }], [hop(0.13, 0.02, 0.03), H, { p: [0, 0.055, 0.1] }]]; }
  ganHet(gan, t);
  // katana: lưỡi cong nhẹ
  const cong = []; for (let i = 0; i <= 8; i++) { const u = i / 8; cong.push([-0.024 + 0.05 * u * u, u * 1.02]); } const luoiK = [...cong, [0.05, 1.08], ...cong.slice().reverse().map(([x, y]) => [x + 0.048 - (y > 1 ? 0.02 : 0), y])];
  const kiem = luoi([[tam(luoiK, 0.016, 0.005), TH, { p: [0, -0.07, 0.16], r: [Math.PI / 2, 0, 0] }], [tru(0.075, 0.075, 0.025, 10), V, { p: [0, -0.07, 0.14], r: [Math.PI / 2, 0, 0] }], [tru(0.028, 0.03, 0.34, 8), HD, { p: [0, -0.07, -0.04], r: [Math.PI / 2, 0, 0] }], ...[0, 1, 2].map(i => [cau(0.034, 6, 4), TR, { p: [0, -0.07, 0.06 - i * 0.09], s: [1, 0.8, 0.5] }]), [cau(0.036, 8, 6), V, { p: [0, -0.07, -0.21] }]], chat); k.tp.add(kiem);
  const vo = luoi([[tam([[-0.035, 0], [0.035, 0], [0.075, 0.95], [0.01, 0.95]], 0.045, 0.01), 0x5a2438, { r: [Math.PI / 2, 0, 0] }], [hop(0.09, 0.06, 0.05), V, { p: [0, 0, 0.03] }], [hop(0.07, 0.055, 0.06), V, { p: [0.04, 0, 0.92] }]], chat); vo.position.set(0.21, 0.1, 0.12); vo.rotation.set(0.35, Math.PI - 0.25, 0); k.hong.add(vo);
  const day = (x, r, n, m1, m2, o) => dungDai(k.nguc, [x, 0.4, -0.13], Array.from({ length: n }, (_, i) => ({ dai: 0.2, luoi: luoi([[hop(r * (1 - i * 0.05), 0.22, 0.028, 0.2), i % 2 ? m2 : m1, { p: [0, -0.1, 0] }], ...(i === n - 1 ? [-1, 0, 1].map(j => [hop(r * 0.24, 0.1, 0.02), m1, { p: [j * r * 0.3, -0.25, 0] }]) : [])], chat) })), chat, o);
  const khan = [day(0.07, 0.17, 7, H, H, { cung: 34, can: 5.5, gio: 0.42, nghi: 1.1 }), day(-0.06, 0.13, 6, HD, HD, { cung: 40, can: 6, gio: 0.36, nghi: 0.85 })], duoi = dungDai(k.dau, [0, 0.4, -0.27], [0.07, 0.07, 0.05].map(r => ({ dai: 0.14, luoi: luoi([[cau(r, 8, 6), TOC, { p: [0, -0.07, 0], s: [1, 1.5, 0.8] }]], chat) })), chat, { cung: 60, can: 7, gio: 0.24, nghi: 0.6 });
  return { ...K, mat: ganMat(k.dau, MAT), dai: [...khan, duoi], bo: BO, cao: 1.95, khoiVuKhi: kiem };
}

const dung0 = theCam({ hong: [4, -34, 0], nguc: [10, -6, 0], dau: [-6, 38, 0], dt: [-30, 0, 9], gt: [34, 0, 0], bt: [-6, 0, 0], dp: [16, -22, -12], gp: [26, 0, 0], bp: [-36, 0, 6], 'than.p': [0, -0.07, 0], vp: [-30, 0, -20], kp: [-52, 0, 0], tp: [66, -10, 0], vt: [-20, 0, 24], kt: [-60, 0, 0], ik: [0, 0, 0] }, { p: [-0.05, 0.9, 0.27], kiem: [3, 36] }, { hongY: 0.8, lung: 0.16, vaiX: 0.25, vaiY: 0.3, tay: 0.27, cang: 0.25 }), dung = { ...dung0, ik: [1, 0, 0] };
const K = kho(dung0), KH = kho(dung, { hai: true }), { T } = K, tra = T({ hong: [10, -50, 0], nguc: [22, -20, 0], dau: [-20, 66, 0], ...CHAN.khuyu, vp: [-10, 30, 20], kp: [-70, 0, 0], tp: [-60, 40, 0], vt: [10, 0, 14], kt: [-50, 0, 0] });
const BO = {
  ...K.chung, dung, buoc: 1.1, nghieng: 14, nhipTho: 2, giuTay: true, danh: [KH.chem, KH.chem2], s1: KH.quet, s2: K.dam, s3: K.lao, nam: [0, -0.07, -0.12],
  cuHop: [[0, dung], [0.3, tra, 'ra'], [1, T({ ...tra, 'than.p': [0, -0.24, -0.08] })], [1.1, { ...K.lao[1][1], vp: [-90, -40, -50], kp: [-6, 0, 0], tp: [40, 0, 0] }, 'giat'], [1.5, { ...K.lao[1][1], vp: [-100, -50, -70], kp: [-6, 0, 0], tp: [30, 0, 0] }], [1.6, K.lao[3][1], 'ra'], [2, dung]],
  p: [[0, dung], [0.5, K.chem2[1][1], 'ra'], [1, { ...K.chem2[2][1], ...CHAN.to }, 'giat'], [1.6, K.chem2[3][1]], [2, dung]],
  s4: [[0, dung], [0.4, tra, 'ra'], [1, T({ ...tra, 'than.p': [0, -0.26, 0] })], [1.02, T({ hong: [0, 160, 0], nguc: [14, 0, 0], dau: [10, 0, 0], ...CHAN.khuyu, vp: [-10, 30, 24], kp: [-80, 0, 0], tp: [-50, 40, 0], vt: [10, 0, 14], kt: [-50, 0, 0] }), 'giat'], [1.6, T({ hong: [0, 160, 0], nguc: [10, 0, 0], dau: [8, 0, 0], ...CHAN.dang, vp: [0, 30, 24], kp: [-80, 0, 0], tp: [-60, 40, 0], vt: [10, 0, 14], kt: [-50, 0, 0] })], [2, dung]],
  matChieu: { s1: ['lanh', 'thet'], s2: ['lanh', 'quyet'], s3: ['tuTin', 'quyet'], s4: ['ngam', 'lanh'], p: ['lanh', 'thet'] }, thangMat: [[1.2, 'lanh'], [9e9, 'tuTin']],
  thangDong: () => [[0, dung], [0.4, T({ ...K.chem2[3][1] }), 'ra'], [0.8, T({ hong: [0, 120, 0], nguc: [0, 10, 0], dau: [-4, 0, 0], ...CHAN.dang, vp: [-40, 30, 20], kp: [-90, 0, 0], tp: [-40, 40, 0], vt: [6, 0, 14], kt: [-50, 0, 0] }), 'em'], [1.3, BO.thang, 'em']],
  thang: T({ hong: [0, 138, 0], nguc: [-2, 10, 0], dau: [-6, -54, 6], ...CHAN.dang, vp: [6, 30, 22], kp: [-78, 0, 0], tp: [-60, 40, 0], vt: [6, 0, 14], kt: [-46, 0, 0] }),
};

const net = (he, x, z, g, dai, day = 0.5, y = 1, mau = H) => { he.vet(x, z, g, dai, day, MUC, { y, song: 0.34 }); he.vet(x, z, g, dai * 0.96, day * 0.5, mau, { y: y + 0.03, song: 0.28 }); };
const luiKem = () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.62, 1.02, 24, 1, -Math.PI * 0.5 - 1.25 + Math.PI, 2.5), sang(H)), l = new THREE.Mesh(new THREE.RingGeometry(0.74, 0.94, 24, 1, Math.PI * 0.5 - 1.1, 2.2), sang(0xffffff)), v = new THREE.Mesh(new THREE.RingGeometry(0.56, 1.1, 24, 1, Math.PI * 0.5 - 1.3, 2.6), sang(MUC)); const g = new THREE.Group(), q = new THREE.Group(); [v, m, l].forEach((o, i) => { o.material.side = 2; o.material.transparent = true; o.renderOrder = 6 + i; o.position.z = -i * 0.02; o.material.depthWrite = false; q.add(o); }); q.rotation.x = Math.PI / 2; q.position.z = -0.7; g.add(q); return g; };
export default {
  dung: dungRyoma, tieng: { vung: 'chemManh', trung: 'chemTrung' }, khung: { nhatDao: 0.045, dotThich: 0.05, voAnh: 0.05, kiemKhi: 0.045 },
  icon: {
    nhatDao: '<path d="M4 30C10 10 30 3 45 10 32 13 20 22 13 40z" fill="#ff5a7a" stroke="#14121f" stroke-width="2.5"/><path d="M10 29c5-10 15-16 27-18" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M30 36c4-4 9-3 10 1-4 3-8 3-10-1z" fill="#ffb3c6" stroke="#14121f" stroke-width="2"/>',
    dotThich: '<path d="M3 24 34 20l11 4-11 4z" fill="#fff" stroke="#14121f" stroke-width="2.5"/><path d="M6 14h18M6 34h18M2 24h8" stroke="#ff5a7a" stroke-width="3.5"/><circle cx="35" cy="24" r="10" fill="none" stroke="#ff5a7a" stroke-width="2.5" stroke-dasharray="6 4"/>',
    thuanBo: '<path d="M30 6l6 12-5 4 5 8-9 12-3-9-10 3 7-10-5-5 9-4z" fill="#ff5a7a" stroke="#14121f" stroke-width="2.5"/><path d="M4 14h12M2 24h10M5 34h9" stroke="#fff" stroke-width="3"/>',
    voAnh: '<circle cx="24" cy="24" r="21" fill="#2b2440" stroke="#14121f" stroke-width="2.5"/><path d="M5 12 43 36M43 12 5 36M24 3v42M4 25h40" stroke="#ff5a7a" stroke-width="4"/><path d="M5 12 43 36M43 12 5 36M24 3v42" stroke="#fff" stroke-width="1.6"/>',
    kiemKhi: '<path d="M32 4C48 14 48 34 32 44c6-12 6-28 0-40z" fill="#ff5a7a" stroke="#14121f" stroke-width="2.5"/><path d="M36 13c5 8 5 14 0 22" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M4 16h18M2 24h20M4 32h18" stroke="#ffb3c6" stroke-width="3"/>',
    cuHop: '<path d="M4 38 40 8" stroke="#14121f" stroke-width="9"/><path d="M4 38 40 8" stroke="#fff" stroke-width="4"/><path d="M6 40 22 26" stroke="#5a2438" stroke-width="7"/><path d="M30 34l12 6M34 28l12 2" stroke="#ff5a7a" stroke-width="3"/>', giatVe: '<path d="M38 36c4-16-8-26-24-20" fill="none" stroke="#ff5a7a" stroke-width="6"/><path d="M20 4 6 17l17 8z" fill="#ff5a7a" stroke="#14121f" stroke-width="2.5"/>',
  },
  dans: { kiemKhi: Object.assign((C, u) => { const g = luiKem(); let i = 0; return { g, cap(p, x, z) { if (i++ % 3 === 0) hoaBay(C, x, 1, z, 1, HOA, { toa: 0.8, len: 1.2 }); }, tat(x, z) { hoaBay(C, x, 1, z, 6, HOA); } }; }, { tieng: 'chemManh' }) },
  chieu: { voAnh(e, u, d, C) { C.toi(1.9); C.keu('traKiem'); C.he.vong(u.x, u.z, 5.4, H, { song: 0.5, r0: 6.5 }); }, cuHop(e, u, d, C) { C.keu('traKiem'); } },
  trung(e, u, d, C) { hoaBay(C, u.x, 1.1, u.z, e.chieu === 'danh' ? 2 : 6, HOA); },
  xl: {
    ryChem(e, u, d, C) { const c = u.gt.chieu.s1, a = c.goc * Math.PI / 360; C.keu('chemManh'); C.he.chem(u.x, u.z, e.huong, c.tam + 0.5, a, -a, MUC, { day: 0.95, song: 0.3, y: 0.95, nghieng: 0.14 }); C.he.chem(u.x, u.z, e.huong, c.tam + 0.35, a, -a, H, { day: 0.5, song: 0.26, y: 1, nghieng: 0.14 }); if (e.trung) hoaBay(C, d.x, 1.2, d.z, 5, HOA); },
    ryDam(e, u, d, C) { const l = Math.min(e.dai, C.mep(u.x, u.z, e.huong)); C.keu('dam'); net(C.he, u.x + Math.sin(e.huong) * 0.3, u.z + Math.cos(e.huong) * 0.3, e.huong, l, 0.5); if (e.trung) C.he.vong(d.x, d.z, 1.1, MUC, { song: 0.3, y: 1 }); C.he.bui(u.x, u.z, 4, { co: 0.4, hx: -Math.sin(e.huong), hz: -Math.cos(e.huong) }); },
    ryLuot(e, u, d, C) { const l = Math.min(e.dai, C.mep(u.x, u.z, e.huong)); C.keu('lao'); net(C.he, u.x, u.z, e.huong, l, e.to ? 1.2 : 0.8, 0.9, e.to ? H : HD); hoaBay(C, u.x, 1, u.z, 7, HOA, { hx: -Math.sin(e.huong), hz: -Math.cos(e.huong) }); if (e.to) C.rung(4, 0.14); },
    ryCombo(e, u, d, C) {
      const { he } = C, { H: V, cap } = e, s = Math.sin(u.g), c = Math.cos(u.g); C.keu('rutKiem'); if (e.chu) chuSan(he, e.chu, V.dai ? u.x + s * 2 : V.x, (V.dai ? u.z + c * 2 : V.z) + 0.9, 2.6, '#ff5a7a'); if (e.trung) { C.khung(0.075); C.rung(4, 0.14); C.keu('chemTrung'); }
      if (cap === 's1s1') { he.chem(u.x, u.z, u.g, V.r + 0.35, 2.7, -3.58, MUC, { day: 1, song: 0.36, y: 0.9 }); he.chem(u.x, u.z, u.g, V.r + 0.2, 2.7, -3.58, H, { day: 0.5, song: 0.32, y: 0.95 }); he.vong(u.x, u.z, V.r, H); }
      else if (V.dai) { const l = Math.min(V.dai, C.mep(u.x, u.z, u.g)); for (const q of cap === 's2s2' ? [-0.05, 0.05] : [0]) net(he, u.x, u.z, u.g + q, l, V.rong * 1.7); he.no(u.x + s * l, 1, u.z + c * l, H, 1.2); }
      else if (cap === 's3s3') { for (const q of [0.785, -0.785]) net(he, V.x - Math.sin(q) * V.r, V.z - Math.cos(q) * V.r, q, V.r * 2, 0.7); he.vong(V.x, V.z, V.r, H); }
      else { he.chem(V.x, V.z, u.g, V.r + 0.2, 2.4, -2.4, MUC, { day: 0.9, song: 0.32, y: 1 }); he.chem(V.x, V.z, u.g + Math.PI, V.r, 2, -2, H, { day: 0.5, song: 0.3, y: 1.1 }); }
      hoaBay(C, V.dai ? u.x + s * 2 : V.x, 1.1, V.dai ? u.z + c * 2 : V.z, 12, HOA);
    },
    ryVoAnh(e, u, d, C) { C.toi(1.4); C.keu('gio'); C.he.bui(u.x, u.z, 8, { co: 0.7, mau: MUC, y: 0.6 }); hoaBay(C, u.x, 1, u.z, 14, HOA, { toa: 3 }); },
    ryNhat(e, u, d, C) { const g = e.n * 1.26 + 0.4; C.keu('chemManh'); net(C.he, d.x - Math.sin(g) * 2.6, d.z - Math.cos(g) * 2.6, g, 5.2, 0.55, 0.7 + e.n * 0.14); C.khung(0.03); },
    /** Kiếm Khí trúng: dải mực đỏ bay ngược về người Ryoma */
    ryHut(e, u, d, C) { const b = C.tran.tuong[e.d], T = C.tran, x0 = b.x, z0 = b.z; C.keu('hoi'); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 5), sang(i % 3 ? H : MUC)), l = kh(-0.7, 0.7); m.geometry.userData.rieng = true; C.he.them(m, 0.4, p => { m.visible = C.tran === T; m.position.set(x0 + (u.x - x0) * p + l * Math.sin(p * 3.14), 1.05 + 0.35 * Math.sin(p * 3.14), z0 + (u.z - z0) * p - l * Math.sin(p * 3.14)); m.scale.set(1.2 - p * 0.8, 1.2 - p * 0.8, 1.2 - p * 0.8); }, i * 0.025); } },
    ryKet(e, u, d, C) { C.toi(0.3); C.khung(0.16); C.cham(0.4); C.rung(10, 0.35); C.rungMay(45); C.keu('traKiem'); C.keu('trungThan'); C.he.no(d.x, 1, d.z, H, 2.6); for (let i = 0; i < 5; i++) { const g = i * 1.26 + 0.4; C.he.vet(d.x - Math.sin(g) * 3, d.z - Math.cos(g) * 3, g, 6, 0.8, H, { y: 0.8 + i * 0.12, song: 0.4 }); } C.he.vong(d.x, d.z, 3, H, { song: 0.45 }); hoaBay(C, d.x, 1.2, d.z, 26, HOA, { toa: 4, len: 5, song: 1.4 }); chuSan(C.he, 'VÔ ẢNH', d.x, d.z + 1.1, 3.6, '#ff5a7a', 1); },
  },
  thang(he, { a, b, x, z, qua }) { if (qua(1.15)) he.vong(x, z, 1.4, H, { song: 0.5 }); if (b > 0.8 && b < 6 && Math.floor(a / 0.14) !== Math.floor(b / 0.14)) he.vun(x + kh(-1.6, 1.6), 2.6, z + kh(-1, 1), 1, HOA, { toa: 0.8, len: 0.4, co: 0.09, song: 1.6, dep: 0.25 }); },
};
