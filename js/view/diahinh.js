// Hình của địa hình: tường dài, tường thấp, tường nứt, cổng đá xoay, thùng nổ, cổng dịch chuyển, ngọc phù. Luật ở sim/diahinh.js.
import { THREE, toon, luoi, hop, tru, tam, tien, cau, non, ongCong } from './toon.js';
import { socCanhBao } from './thep.js';
import { thaHinh } from './hieuung.js';
import { noLon, sang, nhan, kh } from './danchung.js';
// than: thân tường, mat: mặt trên, vet: màu trang trí, kieu: da | thung (kiện hàng) | go (thân cây) | trang (đá trăng)
const SAC = {
  dau_truong_da: { than: 0x5b6472, mat: 0x8d97a8, vet: 0x6e3040, kieu: 'da' }, den_sam_set: { than: 0x5a5690, mat: 0x9a94d8, vet: 0x7fd4ff, kieu: 'da' }, dao_thien_khong: { than: 0xb8b2dc, mat: 0xf2eeff, vet: 0xe0a94a, kieu: 'da' },
  mieng_hoa_son: { than: 0x3a2f3c, mat: 0x5c4a54, vet: 0xff7a2a, kieu: 'da' }, ben_cang_bao_to: { than: 0x9a6a44, mat: 0xc08a58, vet: 0x3f6f8f, kieu: 'thung' }, rung_co_thu: { than: 0x6b4c36, mat: 0xd8b07a, vet: 0x6f9a5c, kieu: 'go' },
  xuong_co_khi: { than: 0x3f434f, mat: 0x7c8797, vet: 0xcd8f2b, kieu: 'thep' }, doi_gio: { than: 0x7d7a68, mat: 0xb4b49c, vet: 0x6f9a4e, kieu: 'da' }, tau_lucas: { than: 0x8a5f3c, mat: 0xc79a5a, vet: 0x4a6f86, kieu: 'thung' },
  dao_rune: { than: 0x4f6470, mat: 0x9fb8bc, vet: 0x7ff0d8, kieu: 'da' }, hoc_vien: { than: 0x6a4638, mat: 0xd9b27a, vet: 0x9a6cff, kieu: 'sach' }, dong_co_gvant: { than: 0x9a7a4a, mat: 0xd8b878, vet: 0xc8a04a, kieu: 'ro' }, dao_latter: { than: 0x8296a8, mat: 0xe2ecf0, vet: 0xe9c46a, kieu: 'da' },
  vien_cong_nghe: { than: 0x46546e, mat: 0x93a6c2, vet: 0x5fe2ff, kieu: 'thep' }, dao_quy: { than: 0x43385c, mat: 0x7a6a98, vet: 0xb06cff, kieu: 'da' },
  ngai_vo_than: { than: 0x4a4560, mat: 0x8a82a8, vet: 0xe0b04a, kieu: 'da' }, me_cung_nguyet: { than: 0x6272a8, mat: 0xa9b8e6, vet: 0x8ff0ff, kieu: 'trang' },
};
const mu = (m, k) => new THREE.Color(m).multiplyScalar(k), doi = m => mu(m, 0.92 + Math.random() * 0.16);
/** Các khối của một bức tường nằm dọc trục x, tâm ở gốc */
function khoiTuong(w, S) {
  const D = [], L = 2 * w.nua + 2 * w.day * 0.7; let r = 2 * w.day;
  if (S.kieu === 'go' && (w.thap || w.thanCay)) { if (w.thanCay) r *= 1.7;                       // thân cây đổ
    D.push([tru(r * 0.52, r * 0.62, L, 12), S.than, { p: [0, r * 0.5, 0], r: [0, 0, Math.PI / 2] }], [tru(r * 0.44, r * 0.44, L + 0.03, 12), S.mat, { p: [0, r * 0.5, 0], r: [0, 0, Math.PI / 2] }], [tru(r * 0.25, r * 0.25, L + 0.05, 10), mu(S.mat, 0.8), { p: [0, r * 0.5, 0], r: [0, 0, Math.PI / 2] }]);
    for (let i = 0; i < 5; i++) D.push([cau(0.17, 8, 6), i % 2 ? S.vet : 0x5f8453, { p: [kh(-w.nua, w.nua), r * 0.98, kh(-0.1, 0.1)], s: [kh(1, 1.9), 0.4, 0.9] }]); D.push([tru(0.05, 0.08, 0.4, 6), S.than, { p: [w.nua * 0.5, r * 1.1, 0.05], r: [0.3, 0, -0.5] }]); return D;
  }
  if (S.kieu === 'sach' && !w.chanLoi) return keSach(w, S); if (S.kieu === 'ro' && !w.chanLoi) return dongRom(w, S); if (S.kieu === 'thep') return tuongThep(w, S); if (S.kieu === 'thung' && w.thap) return lanCan(w, S);
  if (w.chanLoi && S.kieu !== 'thung') return raoChan(w, S);
  const cao = w.thap ? 0.42 : w.xoay ? 1.7 : 1.2, n = Math.max(2, Math.round(L / (S.kieu === 'thung' ? 1.05 : 0.8))), b = L / n;
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + b * (i + 0.5), h = cao + (w.nut ? kh(-0.22, 0.05) : kh(-0.04, 0.04));
    if (S.kieu === 'thung') { D.push([hop(b - 0.05, h, r, 0.05), doi(S.than), { p: [x, h / 2, 0] }]); for (const y of [0.08, h - 0.08]) D.push([hop(b, 0.11, r + 0.07, 0.1), S.mat, { p: [x, y, 0] }]); D.push([hop(0.09, h * 0.95, r + 0.05, 0.1), S.mat, { p: [x, h / 2, 0], r: [0, 0, i % 2 ? 0.55 : -0.55] }]); continue; }
    D.push([hop(b - 0.04, h, r, 0.05), doi(S.than), { p: [x, h / 2, 0] }], [hop(b - 0.02, 0.15, r + 0.12, 0.2), doi(S.mat), { p: [x, h + 0.04, 0] }]);
    if (S.kieu === 'trang' && !w.thap && i % 2 === 0) D.push([non(0.1, 0.42, 5), S.vet, { p: [x + 0.1, h + 0.3, 0], r: [0, 0, kh(-0.25, 0.25)] }], [non(0.07, 0.28, 5), 0xf2fbff, { p: [x - 0.12, h + 0.22, 0.06], r: [0, 0, kh(-0.4, 0.1)] }]);
  }
  if (!w.thap && S.kieu !== 'thung' && !w.nut) for (const s of [-1, 1]) D.push([hop(0.34, cao + 0.34, r + 0.2, 0.08), mu(S.than, 0.86), { p: [s * (L / 2 - 0.1), (cao + 0.34) / 2, 0] }], [tien([[0, 0], [0.24, 0], [0.3, 0.14], [0, 0.3]], 6), S.vet, { p: [s * (L / 2 - 0.1), cao + 0.36, 0] }]);
  if (w.xoay) D.push([tru(0.46, 0.56, cao + 0.5, 10), mu(S.than, 0.8), { p: [0, (cao + 0.5) / 2, 0] }], [cau(0.34, 14, 10), S.vet, { p: [0, cao + 0.72, 0] }], [new THREE.TorusGeometry(0.46, 0.06, 6, 22), S.mat, { p: [0, cao + 0.72, 0], r: [1.2, 0, 0] }]);
  return D;
}
/** Kệ sách của Học Viện: hai mặt đầy sách, nóc có viền vàng */
function keSach(w, S) {
  const D = [], L = 2 * w.nua + 0.2, r = 2 * w.day, cao = 1.45, M = [0xa8423c, 0x3f6f9a, 0x4f8a5c, 0xc9973f, 0x6a4a8a, 0xd8cdb4]; D.push([hop(L, cao, r - 0.2, 0.03), 0x4a2f26, { p: [0, cao / 2, 0] }], [hop(L + 0.16, 0.13, r + 0.16, 0.04), S.mat, { p: [0, cao + 0.04, 0] }], [hop(L + 0.1, 0.14, r + 0.1, 0.03), S.than, { p: [0, 0.07, 0] }], [hop(L, 0.07, r, 0.02), S.than, { p: [0, 0.78, 0] }]);
  const n = Math.max(1, Math.round(L / 1.5)); for (let i = 0; i <= n; i++) D.push([hop(0.13, cao, r + 0.06, 0.03), S.than, { p: [-L / 2 + i * L / n, cao / 2, 0] }]); for (const s of [-1, 1]) for (const y of [0.14, 0.82]) { let x = -L / 2 + 0.12; while (x < L / 2 - 0.2) { const b = kh(0.09, 0.17), h = kh(0.36, 0.52); if (Math.random() < 0.9) D.push([hop(b, h, 0.16, 0.015), M[Math.floor(Math.random() * 6)], { p: [x + b / 2, y + h / 2, s * (r / 2 - 0.1)], r: [0, 0, Math.random() < 0.12 ? 0.18 : 0] }]); x += b + 0.015; } }
  for (const s of [-1, 1]) D.push([tru(0.06, 0.08, 0.3, 8), S.mat, { p: [s * (L / 2 - 0.2), cao + 0.22, 0] }], [cau(0.13, 10, 8), 0xffe08a, { p: [s * (L / 2 - 0.2), cao + 0.44, 0] }]); return D;
}
/** Đống rơm bó của Đồng Cỏ */
function dongRom(w, S) {
  const D = [], L = 2 * w.nua + 0.3, n = Math.max(2, Math.round(L / 1.3)), b = L / n; for (let i = 0; i < n; i++) { const x = -L / 2 + b * (i + 0.5); D.push([tru(0.52, 0.52, b - 0.06, 14), doi(0xd9b45c), { p: [x, 0.5, 0], r: [0, 0, Math.PI / 2] }], [tru(0.36, 0.36, b - 0.02, 12), 0xc09a48, { p: [x, 0.5, 0], r: [0, 0, Math.PI / 2] }]); for (const q of [-0.26, 0.26]) D.push([new THREE.TorusGeometry(0.53, 0.03, 5, 18), 0x8a5f3c, { p: [x + q * b, 0.5, 0], r: [0, Math.PI / 2, 0] }]); if (i < n - 1) D.push([tru(0.46, 0.46, b - 0.08, 14), doi(0xe3c06a), { p: [x + b / 2, 1.22, 0], r: [0, 0, Math.PI / 2] }], [tru(0.3, 0.3, b - 0.04, 12), 0xc9a450, { p: [x + b / 2, 1.22, 0], r: [0, 0, Math.PI / 2] }]); }
  for (let i = 0; i < 10; i++) D.push([hop(0.03, 0.03, kh(0.3, 0.5), 0.005), 0xe8cf86, { p: [kh(-L / 2, L / 2), 0.03, kh(-0.8, 0.8)], r: [0, kh(0, 3), 0] }]); return D;
}
/** Lan can tàu: cọc tiện, tay vịn, dây thừng. Đoạn vá thì gỗ mới, đóng ván chéo */
function lanCan(w, S) {
  const D = [], n = Math.max(2, Math.round(w.nua * 2 / 1.1)), m = w.chanLoi ? 0xd9b27a : S.than; for (let i = 0; i <= n; i++) { const x = -w.nua + i * w.nua * 2 / n; D.push([tien([[0, 0], [0.13, 0], [0.13, 0.1], [0.07, 0.16], [0.11, 0.3], [0.06, 0.44], [0.1, 0.52], [0, 0.54]], 10), m, { p: [x, 0, 0] }]); }
  D.push([hop(w.nua * 2 + 0.3, 0.1, 0.26, 0.04), w.chanLoi ? 0xe8c890 : S.mat, { p: [0, 0.58, 0] }], [hop(w.nua * 2, 0.06, 0.12, 0.02), m, { p: [0, 0.12, 0] }]); if (w.chanLoi) for (let i = 0; i < n; i++) D.push([hop(1.15 * w.nua * 2 / n, 0.12, 0.05, 0.01), i % 2 ? 0xc99a5c : 0xd9b27a, { p: [-w.nua + (i + 0.5) * w.nua * 2 / n, 0.33, i % 2 ? 0.07 : -0.07], r: [0, 0, i % 2 ? 0.34 : -0.34] }]);
  else for (let i = 0; i < n; i++) D.push([ongCong([[-w.nua + i * w.nua * 2 / n, 0.4, 0.1], [-w.nua + (i + 0.5) * w.nua * 2 / n, 0.26, 0.12], [-w.nua + (i + 1) * w.nua * 2 / n, 0.4, 0.1]], 0.03, 0.03), 0xd9c49a]); return D;
}
/** Vách thép của Xưởng: tấm thép tán đinh, viền sọc vàng đen. Lối bị bịt thì là cửa cuốn */
function tuongThep(w, S) {
  const D = [], L = 2 * w.nua + 2 * w.day * 0.7, r = 2 * w.day, cao = 1.3; if (w.chanLoi) { for (let i = 0; i < 6; i++) D.push([hop(L, 0.2, r * 0.6 + (i % 2) * 0.08, 0.05), i % 2 ? 0x8e949e : 0x737a86, { p: [0, 0.12 + i * 0.21, 0] }]); for (const s of [-1, 1]) D.push([hop(0.26, 1.6, r + 0.1, 0.04), S.than, { p: [s * L / 2, 0.8, 0] }], ...socCanhBao(L - 0.2, 0.22, Math.max(4, Math.round(L * 2)), [0, 0.72, s * (r * 0.34 + 0.06)], [0, s > 0 ? 0 : Math.PI, 0])); return D; }
  const n = Math.max(2, Math.round(L / 1.3)), b = L / n; D.push([hop(L, cao, r, 0.04), 0x2f323c, { p: [0, cao / 2, 0] }]); for (let i = 0; i < n; i++) { const x = -L / 2 + b * (i + 0.5); for (const s of [-1, 1]) { D.push([hop(b - 0.1, cao - 0.24, 0.07, 0.03), i % 2 ? S.than : 0x4c515e, { p: [x, cao / 2, s * (r / 2 + 0.02)] }]); for (const q of [-1, 1]) for (const y of [0.24, cao - 0.24]) D.push([cau(0.045, 6, 5), S.mat, { p: [x + q * (b / 2 - 0.14), y, s * (r / 2 + 0.06)] }]); } }
  D.push([hop(L + 0.1, 0.13, r + 0.14, 0.04), S.mat, { p: [0, cao + 0.05, 0] }]); for (const s of [-1, 1]) { D.push(...socCanhBao(L - 0.1, 0.16, Math.round(L * 2), [0, 0.12, s * (r / 2 + 0.075)], [0, s > 0 ? 0 : Math.PI, 0])); D.push([tru(0.28, 0.3, cao + 0.3, 12), S.than, { p: [s * (L / 2 - 0.05), (cao + 0.3) / 2, 0] }], [tru(0.33, 0.33, 0.1, 12), S.vet, { p: [s * (L / 2 - 0.05), cao + 0.32, 0] }]); } D.push([ongCong([[-L / 2 + 0.4, cao + 0.2, 0], [0, cao + 0.3, 0], [L / 2 - 0.4, cao + 0.2, 0]], 0.09, 0.09), S.vet]); return D;
}
/** Rào chặn lối (biến thể của hiệp): cọc gỗ vót nhọn bó đai sắt, nhìn khác hẳn tường đá để biết "hiệp này lối này bị bịt" */
function raoChan(w, S) {
  const D = [], n = Math.round(w.nua * 2 / 0.36), G = [0x8a6242, 0x77523a, 0x9a7150]; for (let i = 0; i < n; i++) { const x = -w.nua + 0.18 + i * (w.nua * 2 - 0.36) / (n - 1), h = 1.35 + (i % 3) * 0.09; D.push([tru(0.16, 0.17, h, 8), G[i % 3], { p: [x, h / 2, 0] }], [non(0.16, 0.36, 8), 0xc9a878, { p: [x, h + 0.17, 0] }]); }
  for (const y of [0.42, 1.05]) for (const s of [-1, 1]) D.push([hop(w.nua * 2 + 0.1, 0.13, 0.07, 0.02), 0x3a3e49, { p: [0, y, s * 0.19] }]); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) D.push([cau(0.045, 6, 5), 0x9aa5b4, { p: [-w.nua + 0.3 + i * (w.nua * 2 - 0.6) / 4, i % 2 ? 0.42 : 1.05, s * 0.24] }]);
  for (const s of [-1, 1]) D.push([hop(w.nua * 1.5, 0.15, 0.09, 0.02), 0x5a3f2c, { p: [0, 0.74, s * 0.2], r: [0, 0, s * 0.42 / Math.max(1, w.nua * 0.6)] }]); return D;
}
/** Vết nứt chạy hai mặt tường, càng trúng đòn càng nhiều */
function vetNut(w, muc) { const D = []; for (const s of [-1, 1]) for (let i = 0; i < 2 + muc * 2; i++) { let x = kh(-w.nua, w.nua), y = kh(0.75, 1.05); for (let j = 0; j < 4; j++) { const a = kh(-0.6, 0.6), l = kh(0.14, 0.28); D.push([hop(0.035 + muc * 0.012, l + 0.04, 0.02, 0.1), 0x17141f, { p: [x + Math.sin(a) * l / 2, y - Math.cos(a) * l / 2, s * (w.day + 0.012)], r: [0, 0, a] }]); x += Math.sin(a) * l; y -= Math.cos(a) * l; } } return D; }
const xoay = mau => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { m: { value: new THREE.Color(mau) }, t: { value: 0 }, mo: { value: 1 } }, vertexShader: 'varying vec2 p; void main(){ p=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 m; uniform float t,mo; varying vec2 p; void main(){ float r=length(p); if(r>1.) discard; float a=atan(p.y,p.x), s=sin(a*3.+r*9.-t*4.); vec3 c=mix(m*.35,m,smoothstep(-.2,.5,s)); if(s>.75) c=vec3(1.); if(r>.88) c=vec3(1.); else if(r>.8) c=m*.3; gl_FragColor=vec4(c,(r>.8?1.:.86)*mo);\n#include <colorspace_fragment>\n}` });
const PHU = { gian: { m: 0xff5a4a, ten: 'CUỒNG NỘ +15%', chu: '#ff9a8a' }, toc: { m: 0x5ae0ff, ten: 'THẦN TỐC +25%', chu: '#a8f0ff' }, khien: { m: 0xffcf5a, ten: 'HỘ THỂ', chu: '#ffe6a0' } };
function dungPhu(loai) {
  const P = PHU[loai], h = { gian: [[[-0.07, -0.3], [0.07, -0.3], [0.1, 0.18], [0, 0.42], [-0.1, 0.18]], [[-0.2, -0.32], [0.2, -0.32], [0.16, -0.22], [-0.16, -0.22]]], toc: [[[0.05, 0.42], [-0.2, -0.04], [-0.02, -0.04], [-0.08, -0.4], [0.2, 0.08], [0.02, 0.08]]], khien: [[[-0.26, 0.28], [0, 0.38], [0.26, 0.28], [0.22, -0.12], [0, -0.38], [-0.22, -0.12]]] }[loai];
  const g = new THREE.Group(), q = new THREE.Group(), v = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.58, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: P.m, transparent: true, depthWrite: false })), c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.7, 20, 1, true), new THREE.MeshBasicMaterial({ color: P.m, transparent: true, opacity: 0.16, depthWrite: false, side: 2 }));
  q.add(luoi(h.map((d, i) => [tam(d, 0.1, 0.02), i ? 0xffffff : P.m]), toon({ theoDinh: true, vien: 0xffffff })), nhan('tia', P.m, 1.5, 0.55)); v.position.y = 0.04; c.position.y = 0.85; q.position.y = 0.95; g.add(q, v, c); return Object.assign(g, { q, v });
}
function dungThung(chay) {
  const DO = 0xc8433a, S = 0xaab4c8; return luoi([[tien([[0, 0], [0.34, 0], [0.4, 0.28], [0.4, 0.52], [0.34, 0.82], [0, 0.82]], 14), DO], [tru(0.375, 0.375, 0.07, 14), S, { p: [0, 0.18, 0] }], [tru(0.415, 0.415, 0.08, 14), S, { p: [0, 0.42, 0] }], [tru(0.375, 0.375, 0.07, 14), S, { p: [0, 0.66, 0] }], [tru(0.29, 0.29, 0.03, 14), 0x2a2030, { p: [0, 0.83, 0] }], [tam([[-0.02, -0.14], [0.1, -0.06], [0.09, 0.06], [0.02, 0.16], [0, 0.05], [-0.06, 0.09], [-0.1, -0.05]], 0.02, 0.005), 0xffd24a, { p: [0, 0.42, 0.42] }], [tam([[-0.02, -0.14], [0.1, -0.06], [0.09, 0.06], [0.02, 0.16], [0, 0.05], [-0.06, 0.09], [-0.1, -0.05]], 0.02, 0.005), 0xffd24a, { p: [0, 0.42, -0.42] }], [tru(0.025, 0.03, 0.2, 6), 0x3a3040, { p: [0.05, 0.92, 0], r: [0, 0, -0.3] }]], toon({ theoDinh: true, vien: chay ? 0xffe08a : 0xffffff }));
}
export const VAT_DIA = {
  thungNo() { return { g: dungThung(false), cap() {}, tat() {} }; },
  thungChay(C, v) { const g = new THREE.Group(), m = dungThung(true), l = nhan('sao4', 0xffe08a, 0.8), b = C.he.vungBao({ kieu: 2, dai: 2.2, mau: 0xff6a3a }); l.position.set(0.1, 1.05, 0); g.add(m, l); let t = 0; return { g, cap(dt, w) { t += dt; const p = w.t / w.song; m.scale.setScalar(1 + p * 0.22 + Math.sin(t * 60) * 0.05); m.rotation.z = Math.sin(t * 47) * 0.07; l.material.rotation = t * 9; l.scale.setScalar(0.6 + Math.sin(t * 40) * 0.25); b.dat(w.x, w.z, 0, Math.min(1, p), 2.2); C.he.vun(w.x + 0.1, 1, w.z, 1, [0xffe08a, 0xff9a3d], { toa: 1.4, len: 2.6, co: 0.05, song: 0.35 }); }, tat() { b.tat(); } }; },
};

export class DiaHinhVe {
  constructor(scene, he) { this.s = scene; this.he = he; this.t = 0; this.tuong = []; this.cong = []; this.phu = new Map(); }
  xoa() { for (const o of [...this.tuong.map(q => q.g), ...this.cong.map(q => q.g), ...this.phu.values(), ...(this.loi || [])]) { this.s.remove(o); thaHinh(o); } this.tuong = []; this.cong = []; this.loi = []; this.phu.clear(); }
  dung(tran) {
    this.xoa(); const S = this.S = SAC[tran.san.id] || SAC.dau_truong_da;
    this.tuong = (tran.san.tuong || []).filter(w => !w.cua).map(w => { const m = toon({ theoDinh: true }), g = new THREE.Group(), o = luoi(khoiTuong(w, S), m); g.add(o); const q = { w, g, o, m, mo: 1, con: w.con, rung: 0, nut: null }; if (w.nut) { q.nut = luoi(vetNut(w, 0), m, { vien: false, bong: false }); g.add(q.nut); } g.position.set(w.x, 0, w.z); this.s.add(g); return q; });
    // mỗi lối có thể bị bịt đều có hai trụ đèn: xanh là hiệp này đi được, đỏ là đã bịt. Bến Cảng thì là ô sơn vàng để thùng, Rừng thì để trơn
    if (S.kieu !== 'go') for (const c of tran.san.chan || []) for (const w of c.ds || []) { if (w.thap) continue; const dong = tran.san.bt === c, g = new THREE.Group(), m = dong ? 0xff5a4a : 0x7ff08a; if (S.kieu === 'thung') { const n = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.45, depthWrite: false })); for (const [x, z, a, b] of [[0, -0.6, w.nua * 2 + 0.6, 0.1], [0, 0.6, w.nua * 2 + 0.6, 0.1], [-w.nua - 0.25, 0, 0.1, 1.2], [w.nua + 0.25, 0, 0.1, 1.2]]) { const q = new THREE.Mesh(n.geometry, n.material); q.position.set(x, 0.02, z); q.scale.set(a, 1, b); g.add(q); } }
      else for (const s of [-1, 1]) { const o = luoi([[hop(0.42, 0.16, 0.42, 0.04), mu(S.than, 0.75), { p: [0, 0.08, 0] }], [tru(0.1, 0.13, 0.75, 8), S.than, { p: [0, 0.5, 0] }], [hop(0.3, 0.09, 0.3, 0.02), S.mat, { p: [0, 0.9, 0] }]], toon({ theoDinh: true })), d = new THREE.Mesh(cau(0.12, 10, 8), sang(m)), h = nhan('tia', m, 0.9, 0.5); d.position.y = h.position.y = 1.03; o.add(d, h); o.position.x = s * (w.nua + 0.12); g.add(o); } g.position.set(w.x, 0, w.z); g.rotation.y = -Math.atan2(w.dz, w.dx); this.s.add(g); this.loi.push(g); }
    this.cong = (tran.dia?.cong || []).map((c, i) => { const mau = i ? 0xff8ae0 : 0x5ad8ff, g = new THREE.Group(), s = xoay(mau), d = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), s), dung = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.3), s), D = []; d.rotation.x = -Math.PI / 2; d.position.y = 0.05; dung.position.set(0, 1.25, -0.15); for (let j = 0; j < 14; j++) { const a = j / 14 * 6.283; D.push([hop(0.27, 0.34, 0.22, 0.1), j % 2 ? S.mat : S.than, { p: [Math.cos(a) * 0.95, 1.25 + Math.sin(a) * 1.25, -0.15], r: [0, 0, a] }]); } D.push([cau(0.13, 10, 8), mau, { p: [0, 2.62, -0.15] }]); g.add(d, dung, luoi(D, toon({ theoDinh: true }))); g.position.set(c.x, 0, c.z); this.s.add(g); return { g, s, c }; });
  }
  capNhat(tran, hinh, dt) {
    const D = tran.dia; if (!D) return; this.t += dt; const t = this.t;
    for (const q of this.tuong) {
      const w = q.w; q.g.rotation.y = -Math.atan2(w.dz, w.dx); if (w.an !== undefined) { q.len = (q.len ?? 1) + ((w.vo ? 0 : 1) - (q.len ?? 1)) * (1 - Math.exp(-9 * dt)); q.g.visible = q.len > 0.03; q.g.scale.y = Math.max(0.02, q.len); q.g.position.set(w.x, 0, w.z); if (w.vo || q.len < 0.98) continue; q.g.scale.y = 1; } else if (w.vo && !w.chim) { q.g.visible = false; continue; }
      if (w.nut && q.con !== w.con) { q.con = w.con; q.rung = 0.25; q.g.remove(q.nut); thaHinh(q.nut); q.nut = luoi(vetNut(w, w.nut - w.con), q.m, { vien: false, bong: false }); q.g.add(q.nut); }
      const xa = w.chim ? true : tran.mam ? Math.hypot(w.x, w.z) > tran.mam.r + 0.4 : tran.san.vuc && tran.nacVo && (Math.abs(w.x) > tran.bien.w + 0.6 || Math.abs(w.z) > tran.bien.h + 0.6); q.roi = xa ? Math.min(3, (q.roi || 0) + dt) : 0; q.g.visible = q.roi < 3; q.g.position.y = -7 * q.roi * q.roi;                   // sàn dưới chân đã vỡ thì tường rơi theo
      q.rung = Math.max(0, q.rung - dt); q.g.position.x = w.x + (q.rung ? Math.sin(t * 70) * 0.05 : 0); q.g.position.z = w.z;
      if (w.thap) continue; const che = hinh.some(u => { const s = Math.max(-w.nua, Math.min(w.nua, (u.x - w.x) * w.dx + (u.z - w.z) * w.dz)), z = w.z + w.dz * s; return z > u.z && z - u.z < 2 && Math.abs(w.x + w.dx * s - u.x) < 0.7; });
      q.mo += ((che ? 0.34 : 1) - q.mo) * (1 - Math.exp(-10 * dt)); const trong = q.mo < 0.98; if (q.m.transparent !== trong) { q.m.transparent = trong; q.m.needsUpdate = true; q.o.children[0].visible = !trong; } q.m.opacity = trong ? q.mo : 1;
    }
    for (const q of this.cong) { q.s.uniforms.t.value = t; const ngoai = Math.abs(q.c.x) > tran.bien.w || Math.abs(q.c.z) > tran.bien.h; q.g.visible = !ngoai; if (!ngoai && Math.random() < dt * 5) this.he.hinh('sao4', q.s.uniforms.m.value.getHex(), q.c.x + kh(-0.7, 0.7), kh(0.3, 2.2), q.c.z, 0.4, { song: 0.5, no: 0.5 }); }
    for (const h of D.phu) { let o = this.phu.get(h.i); if (h.co && !o) { o = dungPhu(h.loai); o.position.set(h.x, 0, h.z); o.k = 0; this.s.add(o); this.phu.set(h.i, o); } else if (!h.co && o) { this.s.remove(o); thaHinh(o); this.phu.delete(h.i); continue; } if (!o) continue; o.k = Math.min(1, o.k + dt * 4); o.scale.setScalar(Math.max(0.01, o.k)); o.q.position.y = 0.95 + Math.sin(t * 2.6) * 0.1; o.q.rotation.y = t * 1.8; o.v.material.opacity = 0.55 + 0.35 * Math.sin(t * 4); }
    tran.tuong.forEach((u, i) => { if (u.mau <= 0 || u.vang > 0 || u.tang > 0) return; const m = u.phuGian > tran.t ? PHU.gian.m : u.phuToc > tran.t ? PHU.toc.m : 0; if (m && Math.random() < dt * 16) this.he.vun(hinh[i].x + kh(-0.4, 0.4), 0.2, hinh[i].z + kh(-0.4, 0.4), 1, [m, 0xffffff], { toa: 0.3, len: 3.2, co: 0.07, song: 0.55, dep: 0 }); });
  }
}
const daVun = (C, e, n, S) => { for (let i = 0; i < n; i++) { const s = kh(-e.nua, e.nua); C.he.vun(e.x + e.dx * s, kh(0.2, 1.1), e.z + e.dz * s, 3, S, { toa: 2.8, len: 4, co: 0.15, song: 0.9 }); } };
export const XL_DIA = {
  dhNut(e, u, d, C) { C.keu('tuong'); C.rung(3, 0.12); C.he.vun(e.x, 0.8, e.z, 9, [0x8d97a8, 0x5b6472, 0xffffff], { toa: 2.4, len: 3, co: 0.1, song: 0.6 }); C.he.bui(e.x, e.z, 4, { co: 0.6, toa: 0.8 }); },
  dhVo(e, u, d, C) { const S = SAC[C.tran.san.id] || SAC.dau_truong_da; C.keu('dapDat'); C.keu('vo'); C.khung(0.05); C.rung(7, 0.3); C.rungMay(45); daVun(C, e, 9, [S.than, S.mat, 0x3d4452]); for (let i = -1; i <= 1; i++) C.he.bui(e.x + e.dx * e.nua * i * 0.7, e.z + e.dz * e.nua * i * 0.7, 6, { co: 1, toa: 1.2 }); C.san.hoReo(1.2); C.chu({ x: e.x, z: e.z }, 'SẬP TƯỜNG!', '#ffe6c0', 1); },
  dhNgoi(e, u, d, C) { C.keu('bam'); C.keu('phunLua'); C.he.hinh('sao4', 0xffe08a, e.x, 1, e.z, 1.2, { song: 0.2 }); },
  dhNo(e, u, d, C) { C.khung(0.06); C.rungMay(60); noLon(C, e.x, e.z, e.r, { mau: 0xff7a2a, loi: 0xffe9a0, khoi: 0x3a2c30, vun: [0xc8433a, 0xffd24a, 0xaab4c8, 0x2a2030], nut: true, tieng: 'noTo', rung: 9 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; C.he.bui(e.x + Math.sin(a) * 1.1, e.z + Math.cos(a) * 1.1, 3, { co: 0.9, toa: 0.7, mau: 0xff9a4a }); } C.san.hoReo(1.2); },
  dhCong(e, u, d, C) { C.keu('phepBan'); C.keu('gio'); for (const [x, z] of [[e.x, e.z], [e.x1, e.z1]]) { C.he.vong(x, z, 1.4, 0xbff0ff, { song: 0.4 }); C.he.no(x, 1.1, z, 0xffffff, 1.7); for (let i = 0; i < 6; i++) C.he.hinh('sao4', i % 2 ? 0xff8ae0 : 0x5ad8ff, x + kh(-0.7, 0.7), kh(0.2, 2), z + kh(-0.4, 0.4), 0.6, { song: 0.45, no: 0.6 }); } },
  dhCongDan(e, u, d, C) { C.he.hinh('sao4', 0xffffff, e.x, 1.1, e.z, 0.9, { song: 0.18 }); },
  dhPhu(e, u, d, C) { C.keu('saoRoi'); C.he.vong(e.x, e.z, 1.2, PHU[e.loai].m, { song: 0.5 }); },
  dhNhat(e, u, d, C) { const P = PHU[e.loai]; C.keu('tapTrung'); C.keu('khienLen'); C.to(u, P.ten, P.chu, 0.95); C.he.no(u.x, 1.1, u.z, P.m, 1.9); C.he.vong(u.x, u.z, 1.7, P.m, { song: 0.4 }); C.he.vun(u.x, 0.6, u.z, 14, [P.m, 0xffffff], { toa: 2.2, len: 4.4, co: 0.09, song: 0.7 }); },
};
