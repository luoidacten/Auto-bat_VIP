// HÌNH CỦA TRANG BỊ MỚI: Đòn Phép, kén Giáp Sinh Mệnh, Huyết Giáp, Áo Đá Phiến, Nhẫn Bùng Nổ. Gộp vào XL của main.js.
import * as THREE from 'three';
import { luoi, cau, tien, tam } from './toon.js';
import { chatVat, hoaBay, nhan } from './danchung.js';
const LA = [[0, 0], [0.13, 0.12], [0.16, 0.3], [0, 0.56], [-0.16, 0.3], [-0.13, 0.12]];
/** Kén lá: vỏ hình quả trứng quấn dây leo, hé sáng dần rồi nứt */
function dungKen(cao) {
  const g = new THREE.Group(), ch = chatVat(0xd9ffc2), h = Math.max(1.7, cao + 0.1), r = 0.54 * Math.max(1, h / 2), ds = [];
  ds.push([tien([[0, 0], [r * 0.62, 0.05], [r, h * 0.32], [r * 0.92, h * 0.6], [r * 0.45, h * 0.9], [0, h]], 14), 0x4f9a55]);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, y = 0.12 + (i / 11) * h * 0.72, q = r * (0.78 + 0.26 * Math.sin(Math.PI * Math.min(1, (y + 0.25) / h))); ds.push([tam(LA, 0.03, 0.012), i % 3 ? 0x7cc96a : 0xa9e07a, { p: [Math.sin(a) * q, y, Math.cos(a) * q], r: [-0.28, a, (i % 2 ? 1 : -1) * 0.25], s: 0.92 * Math.max(1, h / 2) }]); }
  for (const [y, k, n] of [[0.3, 0.98, 0.16], [0.56, 0.96, -0.2], [0.78, 0.7, 0.14]]) ds.push([new THREE.TorusGeometry(r * k, 0.045, 6, 22), 0x7a5a3a, { p: [0, h * y, 0], r: [Math.PI / 2 + n, n, 0] }]);
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.4; ds.push([cau(0.07, 8, 6), [0xffb3d1, 0xfff0a8][i % 2], { p: [Math.sin(a) * r * 1.02, h * (0.42 + 0.1 * (i % 3)), Math.cos(a) * r * 1.02] }]); }
  const vo = luoi(ds, ch), tim = nhan('sao4', 0xd6ff9a, 1.2, 0.7); tim.position.y = h * 0.52; g.add(vo, tim); return { g, vo, tim, h };
}
export const XL_DO = {
  donPhep(e, u, d, C) { const { he } = C, m = u.gt.mau, g = Math.atan2(e.x - u.x, e.z - u.z); he.hinh('sao4', 0xc79bff, e.x, 1.1, e.z, 1.9, { song: 0.2, no: 1.4 }); he.hinh('sao4', 0xffffff, e.x, 1.1, e.z, 1, { song: 0.13 }); he.hinhSan('sao4', m, e.x, 1.05, e.z, g, 1.5, { song: 0.26, di: 1.4 }); he.vun(e.x, 1.05, e.z, 6, [0xc79bff, 0xffffff, m], { hx: Math.sin(g) * 3, hz: Math.cos(g) * 3, toa: 2, len: 3, co: 0.06, song: 0.45 }); C.khung(0.045); C.keu('phepBan'); },
  bungNo(e, u, d, C) { const { he } = C; for (const [r, c, s] of [[1.7, 0xc79bff, 0.4], [1.2, 0xffffff, 0.3]]) he.vong(e.x, e.z, r, c, { song: s }); he.no(e.x, 1.05, e.z, 0xc79bff, 1.7); he.vun(e.x, 0.9, e.z, 12, [0xc79bff, 0xff9ad8, 0xffffff], { toa: 3, len: 4, co: 0.08, song: 0.6 }); C.keu('no'); C.khung(0.05); },
  hoaKen(e, u, d, C) {
    const { he, gd } = C, h = C.hinh[e.u], K = dungKen(h?.m.cao || 1.7); gd.chuTo(u.x, 3, u.z, 'KÉN SINH MỆNH!', '#b8f58a', 0.8); C.keu('batTu'); he.vong(e.x, e.z, 1.8, 0x9fe07a, { song: 0.5 }); he.bui(e.x, e.z, 7, { co: 0.7, toa: 0.9, mau: 0x6fae5a }); hoaBay(C, e.x, 0.6, e.z, 14, [0x7cc96a, 0xa9e07a, 0xffb3d1]);
    he.them(K.g, 9, p => { const t = p * 9, con = u.nho.kenGiap > 0 && !u.guc; if (!con && t > 0.1) { K.g.visible = false; return; } const v = Math.min(1, t / 0.16), sap = Math.max(0, (t - 1.2) / 0.8); K.g.position.set(u.x + Math.sin(t * 46) * 0.025 * sap, 0, u.z); K.g.scale.set(v * (1 + 0.02 * Math.sin(t * 7)), v * (1.12 - 0.12 * v), v * (1 + 0.02 * Math.sin(t * 7))); K.tim.material.opacity = 0.35 + 0.3 * Math.sin(t * 6) + 0.5 * sap; K.tim.scale.setScalar(1.1 + 1.1 * sap); });
  },
  noKen(e, u, d, C) { const { he } = C; he.no(e.x, 1.1, e.z, 0xd6ff9a, 2.2); he.vong(e.x, e.z, 2.2, 0x9fe07a, { song: 0.45 }); he.vun(e.x, 0.9, e.z, 16, [0x4f9a55, 0x7cc96a, 0x7a5a3a], { toa: 3.4, len: 5, co: 0.13, song: 0.9 }); hoaBay(C, e.x, 1.2, e.z, 16, [0xffb3d1, 0xfff0a8, 0xa9e07a]); C.keu('vo'); C.keu('hoi'); C.rung(4, 0.16); u.no = 1; },
  huyetChan(e, u, d, C) { const { he, gd } = C; gd.chuTo(u.x, 2.9, u.z, 'HUYẾT GIÁP!', '#ff5a6e', 0.8); he.no(e.x, 1.05, e.z, 0xff3b55, 2); he.vong(e.x, e.z, 1.7, 0xff3b55, { song: 0.45, r0: 2.4 }); he.vun(e.x, 1, e.z, 14, [0xff3b55, 0xb0142f, 0xffd0d6], { toa: 2.6, len: 4, co: 0.08, song: 0.7 }); C.keu('batTu'); C.rung(5, 0.18); C.khung(0.07); },
  dichHach(e, u, d, C) { const { he } = C; he.hinh('khoi', 0x8fae3a, u.x, 1.1, u.z, 1.6, { song: 0.5, no: 0.9 }); he.vun(u.x, 1.2, u.z, 7, [0x9ccf3a, 0x4a5a1f, 0xd8ff7a], { toa: 1.6, len: 2.4, co: 0.09, song: 0.7 }); },
  guongTra(e, u, d, C) { const { he } = C; C.keu('vo'); he.vet(u.x, u.z, Math.atan2(e.x - u.x, e.z - u.z), Math.hypot(e.x - u.x, e.z - u.z), 0.4, 0xbfe9ff, { y: 1.1, song: 0.26 }); he.no(e.x, 1.1, e.z, 0xe8fbff, 1.5); he.vun(e.x, 1.1, e.z, 12, [0xffffff, 0xbfe9ff, 0xd9b8ff], { toa: 3, len: 3, co: 0.1, song: 0.6 }); },
  /** Đồng Hồ Ân Huệ: cây nến đồng hồ cháy ngắn dần trên đầu người được chọn, kim quay ngược */
  anHue(e, u, d, C) {
    const { he } = C, b = C.tran.tuong[e.d], g = new THREE.Group(), ch = chatVat(0xffe6a8), nen = luoi([[new THREE.CylinderGeometry(0.1, 0.12, 0.42, 14), 0xfff4dc, { p: [0, 0.21, 0] }], [new THREE.TorusGeometry(0.17, 0.035, 8, 18), 0xffcf4a, { r: [Math.PI / 2, 0, 0] }]], ch, { bong: false }), lua = nhan('sao4', 0xffb84a, 0.5, 0.95), v = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.84, 44), new THREE.MeshBasicMaterial({ color: 0xffcf4a, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })), kim = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.66).translate(0, 0.33, 0), v.material);
    nen.geometry.userData.rieng = true; v.rotation.x = kim.rotation.x = -Math.PI / 2; v.position.y = kim.position.y = 0.05; g.add(nen, lua, v, kim); C.keu('tapTrung'); C.gd.themSo(b.x, 2.6, b.z, 'ÂN HUỆ', '#ffe08a', 0.9);
    he.them(g, e.giay, p => { const c = 1 - p * 0.85, y = (C.hinh[e.d]?.m.cao || 1.7) + 0.55; g.visible = b.mau > 0; g.position.set(b.x, 0, b.z); nen.position.y = y; nen.scale.set(1, c, 1); lua.position.y = y + 0.42 * c + 0.12; lua.scale.setScalar(0.42 + Math.sin(p * 90) * 0.07); kim.rotation.z = p * Math.PI * 5; });
  },
  anHueHoi(e, u, d, C) { const { he } = C, b = C.tran.tuong[e.d]; C.keu('hoi'); he.vong(b.x, b.z, 1.6, 0xffe08a, { song: 0.45 }); he.no(b.x, 1.1, b.z, 0xffe9a8, 1.7); hoaBay(C, b.x, 1.1, b.z, 14, [0xffe08a, 0xffffff, 0x9fe07a]); },
  daPhien(e, u, d, C) { const { he } = C; he.vong(e.x, e.z, 1.2, 0xaeb8c8, { song: 0.3 }); he.vun(e.x, 1, e.z, 9, [0x8d97a8, 0x5b6472, 0xd5dde8], { toa: 2.4, len: 3.5, co: 0.12, song: 0.6 }); C.keu('chanKhien'); },
};
