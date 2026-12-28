// ELARA, mẫu tạm. Màu và dáng theo TAO_HINH_VALERIUS_ELARA.md.
import { THREE, luoi, toon, doSang, hop, cau, tru, nang, tam, tien, non } from './toon.js';
import { dauTran, tayChan } from './than.js';
import { aoNu } from './tiemmay.js';
import { ganMat } from './mat.js';
import { dungKhung, dungDai, tuThe } from './rig.js';
const L = 0x5fbf5a, R = 0x47603a, K = 0xe6d08a, V = 0xffe08a, DA = 0xf0c3a0, TOC = 0xeaf0ea, TOC2 = 0xc9d6cf, L2 = 0x44984a;
doSang({ [L]: 0.16, [L2]: 0.16, [R]: 0.22, 0x5e4028: 0.4, [V]: 1, 0x5b4632: 0.3, 0x6e5238: 0.35, [TOC]: 2, [TOC2]: 2, [K]: 0.12 });
const MAT = { p: [0, 0.23, 0.012], s: [0.222, 0.24, 0.225], matW: 0.255, matH: 0.31, trong: '#1f8a49', trongSang: '#8ff08c', no: '#e9ff9a', mayMau: '#8fae9b', may: 0.042, miengY: 0.62, miengW: 0.13, mi: true, ma: 'rgba(240,120,110,.45)' };
const SAO = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? 0.42 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; });
const sao = r => tam(SAO.map(([x, y]) => [x * r, y * r]), r * 0.35, r * 0.1);

export function dungElara() {
  const kh = dungKhung({ hongY: 0.84, dui: 0.39, ong: 0.38, lung: 0.16, vaiX: 0.21, vaiY: 0.29, co: 0.35, tay: 0.27, cang: 0.25, chanX: 0.1 }, L), { k, chat } = kh;
  const gan = (j, ds, o) => { const m = luoi(ds, chat, o); k[j].add(m); return m; };
  gan('hong', [
    [cau(0.2), R, { p: [0, -0.02, 0], s: [0.98, 0.75, 0.82] }], [tien([[0.135, 0.13], [0.17, 0.03], [0.235, -0.13], [0.225, -0.15], [0.15, 0.02]], 12), L, { s: [1, 1, 0.85] }], [tien([[0.222, -0.115], [0.242, -0.13], [0.236, -0.165], [0.215, -0.15]], 12), K, { s: [1, 1, 0.85] }],
    [tru(0.165, 0.17, 0.07, 12), 0x5b4632, { p: [0, 0.08, 0], s: [1, 1, 0.86] }], [sao(0.055), V, { p: [0, 0.08, 0.155] }],
    [tru(0.075, 0.065, 0.34, 8), 0x6e5238, { p: [0.03, 0.02, -0.22], r: [0, 0, Math.PI / 2 - 0.25] }], [tru(0.082, 0.082, 0.04, 8), V, { p: [-0.13, 0.062, -0.22], r: [0, 0, Math.PI / 2 - 0.25] }],
    ...[0, 1, 2].map(i => [hop(0.15, 0.075, 0.02), i % 2 ? 0xffffff : K, { p: [-0.25 - i * 0.012, 0.09 + (i - 1) * 0.04, -0.22 + (i - 1) * 0.035], r: [i * 1.1, 0, -0.25] }]),
  ]);
  gan('nguc', [
    ...aoNu(L, { eo: 0.136, hong: 0.15, vai: 0.198, nguc: 0.088, cao: 0.345 }),
    [tru(0.085, 0.12, 0.1, 10), L2, { p: [0, 0.34, 0] }], [tru(0.09, 0.09, 0.025, 10), K, { p: [0, 0.39, 0] }], [hop(0.03, 0.34, 0.03), K, { p: [0, 0.12, 0.165], r: [0.05, 0, 0] }],
  ]);
  gan('dau', [
    ...dauTran(DA, { nu: true, tai: 'nhon' }),
    [cau(0.245, 16, 12), TOC, { p: [0, 0.275, -0.04], s: [1, 0.96, 0.98] }],
    [tam([[-0.21, 0.02], [-0.16, 0.16], [0.02, 0.2], [0.19, 0.13], [0.215, 0], [0.13, 0.05], [0.03, 0.075], [-0.07, 0.035], [-0.15, -0.045]], 0.05, 0.015), TOC, { p: [0, 0.31, 0.185], r: [-0.42, 0, 0] }],
    [nang(0.035, 0.17), TOC, { p: [0.205, 0.17, 0.09], r: [0.1, 0, -0.06] }], [nang(0.035, 0.2), TOC, { p: [-0.205, 0.155, 0.09], r: [0.1, 0, 0.06] }],
    [tru(0.058, 0.066, 0.06, 8), R, { p: [0, 0.49, -0.13], r: [-0.6, 0, 0] }], [sao(0.075), V, { p: [0.17, 0.4, 0.09], r: [-0.3, 0.8, 0.2] }],
    [sao(0.03), V, { p: [0.262, 0.17, -0.02], r: [0, 0.9, 0] }], [sao(0.03), V, { p: [-0.262, 0.17, -0.02], r: [0, -0.9, 0] }],
    [tam([[-0.05, 0.05], [0.05, 0.06], [0.015, -0.1]], 0.04, 0.012), TOC2, { p: [0.05, 0.38, 0.2], r: [-0.3, 0.1, 0.2] }], [tam([[-0.05, 0.05], [0.05, 0.05], [-0.02, -0.11]], 0.04, 0.012), TOC2, { p: [-0.1, 0.375, 0.185], r: [-0.3, -0.3, -0.1] }],
  ]);
  const LL = { v: 0.27, k: 0.25, d: 0.39, g: 0.38 }, tc = tayChan({ ao: L2, tay: DA, gang: undefined, da: DA, quan: R, ong: 0x5e4028, giay: 0x5e4028, vai: L, to: 0.88, chanTo: 0.93 }), gR = tayChan({ ao: L2, tay: DA, gang: R, da: DA, quan: R, giay: R, to: 0.88 }); tc.tp = gR.tp; tc.kp = gR.kp;
  for (const j in tc) gan(j, tc[j].map(([g, ...r]) => [typeof g === 'function' ? g(LL[j[0]]) : g, ...r]));
  gan('vp', [[tien([[0, 0.1], [0.09, 0.075], [0.13, -0.02], [0.12, -0.035]], 8), R, { p: [-0.015, 0.02, 0], r: [0, 0, 0.35] }], [tien([[0.115, -0.015], [0.138, -0.02], [0.138, -0.05], [0.115, -0.045], [0.115, -0.015]], 8), V, { p: [-0.015, 0.02, 0], r: [0, 0, 0.35] }]]);
  gan('kt', [[tru(0.058, 0.047, 0.1, 14), R, { p: [0, -0.17, 0] }]]); gan('kp', [[tru(0.06, 0.05, 0.19, 14), R, { p: [0, -0.13, 0] }], [tru(0.064, 0.064, 0.025, 14), K, { p: [0, -0.035, 0] }]]);
  for (const j of ['gt', 'gp']) gan(j, [[tru(0.09, 0.084, 0.045, 14), K, { p: [0, -0.05, 0] }]]);

  // tiểu tiết: dây chéo ngực, khóa giày, đường may
  k.nguc.add(luoi([[hop(0.035, 0.42, 0.02), 0x5b4632, { p: [-0.02, 0.15, 0.172], r: [0.12, 0, -0.62] }], [sao(0.035), V, { p: [0.0, 0.315, 0.15], r: [-0.3, 0, 0] }]], chat, { vien: false }));
  for (const j of ['gt', 'gp']) k[j].add(luoi([[tru(0.092, 0.088, 0.03, 10), 0x5b4632, { p: [0, -0.15, 0] }], [tru(0.076, 0.072, 0.03, 10), 0x5b4632, { p: [0, -0.28, 0] }], [hop(0.035, 0.035, 0.02), V, { p: [0, -0.15, 0.09] }], [hop(0.03, 0.03, 0.02), V, { p: [0, -0.28, 0.076] }]], chat, { vien: false }));
  // tóc đuôi ngựa rất cao, dài tới hông
  const bk = [0.085, 0.1, 0.095, 0.075, 0.045], toc = dungDai(k.dau, [0, 0.5, -0.17], bk.map((r, i) => ({ dai: 0.19, luoi: luoi([[cau(r * 1.12, 10, 8), TOC, { p: [0, -0.095, 0], s: [1.1, 1.75, 0.8] }], ...[1, -1].map(s => [non(r * 0.62, 0.3, 5), s > 0 ? TOC2 : TOC, { p: [r * 0.75 * s, -0.17, 0.01 * s], r: [Math.PI, 0, 0.28 * s], s: [1, 1, 0.7] }]), ...(i === 4 ? [[non(0.045, 0.16, 6), TOC, { p: [0, -0.2, 0], r: [Math.PI, 0, 0] }]] : [])], chat) })), chat, { cung: 46, can: 6.5, gio: 0.3, nghi: 0.42 });
  const ta = [1, -1].map(s => dungDai(k.hong, [0.09 * s, 0.02, -0.155], [0.105, 0.115, 0.09].map((r, i) => ({ dai: 0.19, luoi: luoi([[hop(r * 1.25, 0.21, 0.03, 0.25), L, { p: [0, -0.095, 0] }], ...(i === 2 ? [[hop(r * 1.25, 0.035, 0.036), K, { p: [0, -0.18, 0] }]] : [])], chat) })), chat, { cung: 50, can: 7, gio: 0.26, nghi: 0.16 }));

  // cung: hai cánh theo trục X của bàn tay trái, dây ở phía +Y (về phía người)
  const canh = s => { const v = []; for (let i = 0; i <= 9; i++) { const u = i / 9; v.push(new THREE.Vector3(s * (0.05 + u * 0.78), -0.1 + Math.sin(u * Math.PI * 0.95) * -0.1 + u * u * 0.24, 0)); } return new THREE.CatmullRomCurve3(v); };
  const bow = new THREE.Group(); bow.position.y = -0.04; k.tt.add(bow);
  bow.add(luoi([...[1, -1].flatMap(s => [[new THREE.TubeGeometry(canh(s), 12, 0.036, 6), 0x9a6430], [new THREE.TubeGeometry(canh(s), 12, 0.014, 5), V, { p: [0, -0.028, 0] }], [tam([[0, 0], [0.3, -0.13], [0.52, -0.06], [0.3, -0.035]].map(([x, y]) => [x * s, y]).reverse(), 0.03, 0.008), 0xb57a3c, { p: [0.14 * s, -0.17, 0] }], [cau(0.04, 8, 6), V, { p: [0.83 * s, 0.14, 0] }]]), [tru(0.04, 0.04, 0.16, 8), 0x5b4632, { p: [0, -0.1, 0], r: [0, 0, Math.PI / 2] }], [sao(0.07), V, { p: [0, -0.17, 0], r: [Math.PI / 2, 0, 0] }]], chat));
  const chatDay = new THREE.MeshBasicMaterial({ color: 0xd8ffd8 }), hd = new THREE.CylinderGeometry(0.011, 0.011, 1, 5); hd.translate(0, 0.5, 0);
  const day = [1, -1].map(() => { const m = new THREE.Mesh(hd, chatDay); bow.add(m); return m; });
  const ten = luoi([[tru(0.018, 0.018, 0.85, 6), K, { p: [0, -0.42, 0] }], [sao(0.075), V, { p: [0, -0.88, 0] }], [non(0.05, 0.14, 4), V, { p: [0, -0.95, 0], r: [Math.PI, 0, 0] }], [hop(0.02, 0.2, 0.12), 0xffffff, { p: [0, -0.08, 0] }], [hop(0.12, 0.2, 0.02), L, { p: [0, -0.08, 0] }]], chat); bow.add(ten);
  const DAU = [new THREE.Vector3(0.83, 0.14, 0), new THREE.Vector3(-0.83, 0.14, 0)], Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), nut = new THREE.Vector3();
  /** keo 0..1: dây theo tay phải; ten: có hiện tên trên dây không */
  function capNhatDay(keo, coTen, rung) {
    nut.set(0, 0.14 + keo * 0.5 + rung, 0);
    day.forEach((m, i) => { v.copy(nut).sub(DAU[i]); m.position.copy(DAU[i]); m.scale.set(1, v.length(), 1); m.quaternion.setFromUnitVectors(Y, v.normalize()); });
    ten.visible = coTen; ten.position.copy(nut);
  }
  capNhatDay(0, false, 0);
  return { ...kh, mat: ganMat(k.dau, MAT), dai: [toc, ...ta], bo: BO, cao: 2.05, capNhatDay, khoiVuKhi: bow, luonNhin: true, dauTen: ten };
}

// ---------- tư thế: nhẹ, nhanh, mắt luôn nhìn địch ----------
const dung = {
  hong: [0, -34, 0], nguc: [2, -8, 0], dau: [2, 40, 0], dt: [-12, 0, 6], gt: [10, 0, 0], bt: [2, 0, 0], dp: [8, -22, -10], gp: [12, 0, 0], bp: [-18, 0, 4],
  vt: [-26, 0, 24], kt: [-30, 0, 0], tt: [0, 62, 0], vp: [6, 0, -18], kp: [-44, 0, 0],
};
const T = o => tuThe(dung, o);
// ngắm: xoay ngang người, tay trái duỗi về phía địch, tay phải kéo dây về cằm
const ngam = (keo, them) => T({ hong: [0, -58, 0], nguc: [0, -24, 0], dau: [0, 80, 0], vt: [0, 0, 88], kt: [0, 0, 0], tt: [0, 0, 0], vp: [0, 6 + keo * 26, -84], kp: [-(168 - keo * 26), 0, 0], tp: [0, 0, 0], dt: [-8, 0, 16], gt: [8, 0, 0], dp: [4, 0, -16], gp: [10, 0, 0], bp: [-10, 0, 0], ...them });
const BO = {
  dung, buoc: 1.12, nghieng: 7, nhipTho: 2.3, giuTay: true,
  danh: [0, 1].map(() => [[0, ngam(0)], [0.85, ngam(0.6), 'ra'], [1, ngam(0.6)], [1.12, ngam(0.7, { vp: [0, -30, -70], kp: [-70, 0, 0], nguc: [-5, -28, 0], dau: [-3, 84, 0] }), 'giat'], [2, dung]]),
  s1: [[0, ngam(0.3)], [0.25, ngam(0.6), 'ra'], ...[0.3, 0.65, 1].flatMap((m, i) => [[m, ngam(0.7, { vp: [0, -34, -66], kp: [-74, 0, 0], nguc: [-8 - i * 2, -30, 0], dau: [-3, 86, 0], 'than.p': [0, 0.03, -0.05] }), 'giat'], ...(i < 2 ? [[m + 0.24, ngam(0.6), 'ra']] : [])]), [2, dung]],
  s3: [[0, T({ hong: [10, -20, 0], nguc: [24, 0, 0], dau: [-20, 20, 0], dt: [-58, 0, 8], gt: [92, 0, 0], bt: [-30, 0, 0], dp: [-50, 0, -8], gp: [88, 0, 0], bp: [-34, 0, 0], 'than.p': [0, -0.26, 0] })], [0.12, T({ hong: [0, 0, 0], nguc: [-16, 0, 0], vt: [-140, 0, 24], vp: [-140, 0, -24], dt: [6, 0, 6], gt: [6, 0, 0], dp: [14, 0, -6], gp: [6, 0, 0], bt: [40, 0, 0], bp: [40, 0, 0] }), 'giat'], [0.4, ngam(0.6, { hong: [40, -40, 0], dt: [-96, 0, 10], gt: [110, 0, 0], dp: [-88, 0, -10], gp: [112, 0, 0] }), 'ra'], [0.62, ngam(0.7, { hong: [20, -40, 0], vp: [0, -40, -66], kp: [-60, 0, 0], dt: [-70, 0, 14], gt: [70, 0, 0], dp: [-60, 0, -14], gp: [74, 0, 0] }), 'giat'], [1, T({ hong: [18, -30, 0], nguc: [20, 0, 0], dau: [-26, 34, 0], dt: [-76, 0, 12], gt: [96, 0, 0], bt: [-20, 0, 0], dp: [8, 0, -14], gp: [98, 0, 0], bp: [-20, 0, 0], 'than.p': [0, -0.36, 0], vt: [-30, 0, 50], vp: [30, 0, -50] }), 'em'], [1.5, T({ hong: [14, -30, 0], nguc: [14, 0, 0], dau: [-18, 34, 0], dt: [-60, 0, 12], gt: [80, 0, 0], dp: [6, 0, -14], gp: [80, 0, 0], 'than.p': [0, -0.26, 0] })], [2, dung]],
  s4: [[0, dung], [0.2, ngam(0.2), 'ra'], [1, ngam(1.05, { nguc: [-14, -30, -4], dau: [-2, 88, 0], dt: [-26, 0, 24], gt: [18, 0, 0], dp: [16, 0, -24], gp: [22, 0, 0], bp: [-30, 0, 0], 'than.p': [0, -0.04, -0.06] }), 'ra'], [1.1, ngam(0.7, { vp: [0, -70, -56], kp: [-30, 0, 0], nguc: [-24, -36, 0], dau: [4, 90, 0], dt: [-40, 0, 20], gt: [20, 0, 0], dp: [34, 0, -18], gp: [14, 0, 0], 'than.p': [0, -0.02, -0.28] }), 'giat'], [1.6, ngam(0.7, { vp: [0, -70, -56], kp: [-30, 0, 0], nguc: [-16, -34, 0], 'than.p': [0, -0.02, -0.24] })], [2, dung]],
  s2: [[0, dung], [0.12, ngam(0.1), 'ra'], [1, ngam(1, { nguc: [-7, -30, -6], dau: [0, 86, 0], dt: [-48, 0, 18], gt: [66, 0, 0], bt: [-18, 0, 0], dp: [-4, 0, -18], gp: [62, 0, 0], bp: [-52, 0, 0], 'than.p': [0, -0.15, 0] }), 'ra'], [1.12, ngam(0.7, { vp: [0, -50, -62], kp: [-46, 0, 0], nguc: [-12, -34, 0], dau: [-4, 90, 0], 'than.p': [0, 0, -0.1] }), 'giat'], [1.6, ngam(0.7, { vp: [0, -50, -62], kp: [-46, 0, 0], nguc: [-8, -34, 0] })], [2, dung]],
  p: [[0, ngam(0.2, { tt: [0, 90, 0] })], [1, ngam(0.6, { tt: [0, 90, 0], nguc: [4, -24, 0], 'than.p': [0, -0.05, 0] }), 'ra'], [1.2, ngam(0.6, { tt: [0, 90, 0], vp: [0, -50, -60], kp: [-40, 0, 0], nguc: [-14, -30, 0], 'than.p': [0, 0.04, -0.2], dt: [-34, 0, 14], dp: [22, 0, -14] }), 'giat'], [2, dung]],
  bay: T({ hong: [44, 0, 0], nguc: [30, 0, 0], dau: [16, 0, 0], dt: [-84, 0, 10], gt: [26, 0, 0], dp: [-70, 0, -10], gp: [18, 0, 0], bt: [24, 0, 0], bp: [24, 0, 0], vt: [-88, 0, 26], kt: [-14, 0, 0], vp: [-84, 0, -22], kp: [-12, 0, 0], 'than.p': [0, -0.1, 0] }),
  choang: T({ nguc: [18, 0, -6], dau: [20, 0, 14], vt: [-4, 0, 12], kt: [-12, 0, 0], vp: [2, 0, -10], kp: [-8, 0, 0], dt: [-14, 0, 9], gt: [34, 0, 0], dp: [-2, 0, -12], gp: [30, 0, 0], 'than.p': [0, -0.07, 0] }),
  guc: T({ than: [-86, 0, 0], 'than.p': [0, 0.16, 0.5], hong: [0, 0, 0], nguc: [-6, 0, 0], dau: [-6, -30, 0], vt: [-14, 0, 78], kt: [-14, 0, 0], vp: [-10, 0, -60], kp: [-60, 0, 0], dt: [-10, 0, 8], gt: [34, 0, 0], dp: [4, 0, -14], gp: [6, 0, 0] }),
  matChieu: { s1: ['quyet', 'thet'], s2: ['ngam', 'thet'], s3: ['tuTin', 'tuTin'], p: ['gong', 'thet'] },
  thangMat: [[0.85, 'tuTin'], [9e9, 'thang']],
  thangDong: () => [[0, dung], [0.35, T({ hong: [0, -30, 0], nguc: [8, -14, 0], dau: [16, 20, 14], vt: [-20, 0, 30], kt: [-30, 0, 0], vp: [-96, 0, -50], kp: [-128, 0, 0] }), 'ra'], [0.75, T({ hong: [0, 14, 0], nguc: [-12, 14, 4], dau: [-14, -16, -12], vt: [-24, 0, 34], kt: [-36, 0, 0], vp: [-88, 0, -96], kp: [-52, 0, 0], dt: [-8, 0, 6], dp: [6, 0, -16], gp: [20, 0, 0] }), 'giat'], [1.05, T({ hong: [0, 8, 0], nguc: [-8, 8, 2], dau: [-10, -8, -6], vt: [-30, 0, 34], kt: [-36, 0, 0], vp: [-60, 0, -100], kp: [-30, 0, 0] })], [1.5, BO.thang, 'em']],
  thang: T({ hong: [0, -14, 0], nguc: [-8, 0, 0], dau: [-22, 10, 0], vt: [-150, 0, 20], kt: [-40, 0, 0], tt: [0, 60, 0], vp: [16, 0, -42], kp: [-86, 0, -20], dt: [-4, 0, 3], gt: [4, 0, 0], dp: [2, 0, -14], gp: [16, 0, 0] }),
};
