// Đảo Thiên Không: đá trắng ngà nổi giữa trời, không có tường. Rìa rơi từng vòng theo LUAT.voCo. Luật ở sim.js, đây chỉ là hình.
import { THREE, toon, luoi, hop, tru, tien, tam, cau, ongCong } from './toon.js';
import { LUAT } from '../sim/data.js';
import { vaiNham } from './sanrieng.js';
const rnd = (() => { let s = 11; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
// màu từng sân: may = ba lớp biển dưới sâu, la = đồ trên đảo nhỏ. o: cỡ một viên lát (mặc định 2 × 2), khe: khe giữa hai viên, tron: không vẽ la bàn giữa sân, trongSan: không có đảo nhỏ quanh sân, nham: dưới sân là dòng dung nham chảy, duoi: khối dưới đáy (mặc định là tảng đá)
const SAC = {
  dao_thien_khong: { DA: 0xb9b6c9, MACH: 0x77759a, VANG: 0xd9b56a, DAT: 0x6d6890, sao: [0x8f8cb4, 0x5f86c9], cot: [0x9d9ab8, 0xcfccdc, 0xe2dfec], troi: 0x6f8cc9, may: [0x8fa6d8, 0xa9bbe6, 0xc6d3f2], la: [0x6fae7c, 0x84c08d], mep: 0xfff1c4 },
  mieng_hoa_son: { DA: 0x5e5560, MACH: 0x3a323f, VANG: 0xe0703a, DAT: 0x3f3440, sao: [0x4a3f4c, 0x9c4632], cot: [0x4c434f, 0x6a5f6b, 0x857886], troi: 0x5a2530, may: [0xb5402a, 0xe0702c, 0xf6a53e], la: [0x4a3d48, 0xe0702c], mep: 0xffb04a },
  ben_cang_bao_to: { DA: 0x9a7f66, MACH: 0x5b4a44, VANG: 0xcdb98a, DAT: 0x4d4a5c, sao: [0x7d6552, 0x4f7f96], cot: [0x5b4a44, 0x86705c, 0xb39a7c], tuong: [0x8a4a34, 0xc9875a, 0x4a3a34], troi: 0x3b5470, may: [0x2f5a78, 0x3f7391, 0x6ba0b8], la: [0x7d6552, 0xb84a45], mep: 0xe8f2ff },
  xuong_co_khi: { DA: 0x565b69, MACH: 0x2a2c36, VANG: 0xcd8f2b, DAT: 0x34353f, sao: [0x4a4e59, 0x8e5c1f], cot: [0x3a3e49, 0x7c8797, 0xa3acb8], troi: 0x3a1a1e, may: [0xb5402a, 0xe0702c, 0xf6a53e], la: [0x3a3e49, 0xcd8f2b], mep: 0xffb04a, tron: true, trongSan: true, nham: true },
  doi_gio: { DA: 0x86a860, MACH: 0x5f7a48, VANG: 0xe9d9a0, DAT: 0x7a6248, sao: [0x6f8f52, 0xa8c47c], cot: [0x7a7a6c, 0xa8a896, 0xc8c8b4], tuong: [0x8d8a78, 0xb9b8a0, 0x6c7a52], troi: 0x9cc7e6, may: [0xb8d8ee, 0xd3e8f6, 0xeaf5fb], la: [0x5f8f4e, 0x7fae62], mep: 0xfff6d0, o: [2.5, 2.5], khe: 0, tron: true },
  dao_latter: { DA: 0xa8c0b4, MACH: 0x6a8088, VANG: 0xe9c46a, DAT: 0x5c6f86, sao: [0x7f9fb0, 0xd9b45a], cot: [0x8a9fae, 0xc2d2da, 0xe6eff2], troi: 0x6fb0dc, may: [0x8cc6ea, 0xb4dcf4, 0xdcf0fb], la: [0x58a88a, 0x7cc49a], mep: 0xfff1c4, tron: true },
  dao_quy: { DA: 0x5d5570, MACH: 0x2c2440, VANG: 0x9a5cff, DAT: 0x2f2440, sao: [0x463c60, 0x7a3fae], cot: [0x3a3050, 0x5a4d74, 0x7a6a98], troi: 0x1c1430, may: [0x35235a, 0x4a2f78, 0x6b469c], la: [0x3a3050, 0x7a4fc0], mep: 0xc79aff, o: [2.5, 2.5], khe: 0.05 },
  tau_lucas: { DA: 0xa9794e, MACH: 0x4e3626, VANG: 0xe0b45a, DAT: 0x5a3b28, sao: [0x8a5f3c, 0x3f6f8f], cot: [0x5a3b28, 0x8a5f3c, 0xc79a5a], tuong: [0x7a5034, 0xc99a5c, 0x4a3224], troi: 0x3c6480, may: [0x2c6284, 0x3d7c9e, 0x74b4cc], la: [0x7d6552, 0xb84a45], mep: 0xe8f2ff, o: [5, 0.72], khe: 0.045, tron: true, trongSan: true },
};

/** Cối xay đứng trong sân (Đồi Gió): thân đá tròn, cánh quay theo sức gió */
function coiXay(c, m) {
  const r = c.r, o = luoi([[tien([[0, 0], [r * 1.12, 0], [r * 1.1, 0.34], [r * 0.98, 0.42], [0, 0.42]], 14), 0xa09a86], [tien([[0, 0.4], [r * 0.95, 0.4], [r * 0.68, 2.7], [0, 2.7]], 14), 0xf0e6d0], [tru(r * 0.86, r * 0.9, 0.12, 14), 0xc9b896, { p: [0, 1.2, 0] }], [tru(r * 0.8, r * 0.8, 0.16, 14), 0x8a5f3c, { p: [0, 2.7, 0] }], [tien([[0, 2.72], [r * 0.92, 2.72], [r * 0.5, 3.4], [0, 3.85]], 14), 0xb4553c], [hop(0.6, 0.95, 0.14, 0.05), 0x7a5034, { p: [0, 0.72, r * 0.88], r: [-0.1, 0, 0] }], [hop(0.36, 0.36, 0.1, 0.04), 0xffd98a, { p: [0, 1.75, r * 0.78], r: [-0.1, 0, 0] }], ...[0, 1, 2, 3].map(i => [cau(0.2, 7, 5), 0x7fae5a, { p: [Math.cos(i * 1.6 + 0.4) * r * 1.05, 0.1, Math.sin(i * 1.6 + 0.4) * r * 1.05], s: [1.4, 0.8, 1.2] }])], m);
  const E = [[cau(0.18, 12, 9), 0x6a4a35], [tru(0.07, 0.07, 0.6, 8), 0x6a4a35, { p: [0, 0, -0.25], r: [Math.PI / 2, 0, 0] }]]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, d = [Math.sin(a), Math.cos(a)]; E.push([hop(0.08, 1.7, 0.07, 0.02), 0x6a4a35, { p: [d[0] * 0.9, d[1] * 0.9, 0], r: [0, 0, -a] }], [hop(0.42, 1.2, 0.04, 0.01), 0xf6efe0, { p: [d[0] * 1.08 + d[1] * 0.24, d[1] * 1.08 - d[0] * 0.24, 0], r: [0, 0, -a] }]); }
  const canh = luoi(E, m); canh.position.set(0, 2.95, r * 0.82); o.add(canh); return { o, canh };
}
/** Cây quỷ (Đảo Quỷ): thân vặn, cành khô như bàn tay, mặt há miệng phát sáng */
function cayQuy(c, m) {
  const r = c.r, V = 0x43345a, D = [[tien([[0, 0], [r * 1.15, 0], [r * 0.9, 0.3], [r * 0.72, 1], [r * 0.8, 1.7], [r * 0.5, 2.2], [0, 2.3]], 8), V, { phang: true }]];
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; D.push([new THREE.ConeGeometry(0.22, r * 1.3, 5).rotateZ(-1.3), 0x382a4e, { p: [Math.cos(a) * r * 1.05, 0.12, Math.sin(a) * r * 1.05], r: [0, -a, 0], phang: true }]); }
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + c.x, q = [Math.cos(a), Math.sin(a)], l = 0.9 + (i % 3) * 0.25; D.push([ongCong([[q[0] * r * 0.3, 1.8, q[1] * r * 0.3], [q[0] * l * 0.8, 2.3 + (i % 2) * 0.2, q[1] * l * 0.8], [q[0] * l * 1.05, 2.9 + (i % 2) * 0.3, q[1] * l * 1.05], [q[0] * l * 0.8, 3.3 + (i % 2) * 0.3, q[1] * l * 0.8]], 0.16, 0.03), 0x4e3d68]); }
  const z = r * 0.78; for (const s of [-1, 1]) D.push([tam([[-0.17, -0.06], [0.15, 0.02], [0.17, 0.16], [-0.1, 0.1]].map(p => [p[0] * s, p[1]]), 0.06, 0), 0xd48aff, { p: [s * 0.25, 1.32, z], r: [-0.08, 0, 0] }]);
  D.push([tam([[-0.32, 0.1], [-0.16, 0.02], [0, 0.1], [0.16, 0.02], [0.32, 0.1], [0.2, -0.22], [0.07, -0.12], [-0.06, -0.24], [-0.2, -0.14]], 0.06, 0), 0xd48aff, { p: [0, 0.92, z], r: [-0.05, 0, 0] }]); return { o: luoi(D, m) };
}
/** Tảng đá phủ rêu (Đồi Gió) */
const tangDa = (c, m) => ({ o: luoi([[new THREE.IcosahedronGeometry(c.r, 1), 0x9a9788, { p: [0, 0.5, 0], r: [0.4, c.x, 0.2], s: [1.06, 0.95, 1], phang: true }], [new THREE.IcosahedronGeometry(c.r * 0.55, 0), 0x86836f, { p: [c.r * 0.6, 0.26, c.r * 0.5], phang: true }], [new THREE.IcosahedronGeometry(c.r * 0.66, 1), 0x7fae5a, { p: [-0.05, 0.96, -0.04], s: [1.1, 0.42, 1], phang: true }]], m) });
export function dungDao(scene, san) {
  const { DA, MACH, VANG, DAT, ...SC } = SAC[san.id], voCo = san.voCo || LUAT.voCo, g = new THREE.Group(); scene.add(g); const chat = toon({ theoDinh: true }), tron = o => { g.add(o); return o; };
  const doi = (m, k) => new THREE.Color(m).multiplyScalar(k);
  // ---- sàn: lõi không bao giờ vỡ, bọc ngoài là các mảng, mỗi mảng thuộc một nấc vỡ ----
  const nac = [[san.w / 2, san.h / 2], ...voCo], loi = [], manh = [];
  const [OX, OZ] = SC.o || [2, 2], KHE = SC.khe ?? 0.07, o1 = (x0, z0, w, h, ds, cx = 0, cz = 0) => {
    ds.push([hop(w - 0.02, 0.5, h - 0.02, 0.03), doi(MACH, 1), { p: [x0 + w / 2 - cx, -0.31, z0 + h / 2 - cz] }]);
    for (let i = 0; i < w - 0.01; i += OX) for (let j = 0; j < h - 0.01; j += OZ) { const a = Math.min(OX, w - i), b = Math.min(OZ, h - j); ds.push([hop(a - KHE, 0.14, Math.max(0.05, b - KHE), KHE ? 0.05 : 0.005), doi(DA, KHE ? 0.9 + rnd() * 0.12 : 0.955 + rnd() * 0.06), { p: [x0 + i + a / 2 - cx, -0.07, z0 + j + b / 2 - cz] }]); }
  };
  /** Sân hai đầu là tường ('doc'): mỗi mảng ở sát đầu sân mang theo khúc tường của mình, mảng rơi thì tường rơi theo */
  const khucTuong = (ds, dau, z0, z1, cx = 0, cz = 0) => { if (san.vuc !== 'doc') return; const [T, M, D] = SC.tuong, n = Math.max(1, Math.round((z1 - z0) / 2.2)), l = (z1 - z0) / n; for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * l - cz, x = dau * (san.w / 2 + 0.5) - cx, h = 1.35 + (i % 2) * 0.12; ds.push([hop(1, h, l - 0.05, 0.05), doi(T, 0.92 + rnd() * 0.16), { p: [x, h / 2, z] }], [hop(1.1, 0.16, l, 0.06), M, { p: [x, h + 0.04, z] }], [hop(1.08, 0.14, l - 0.02, 0.04), D, { p: [x, 0.3, z] }], [hop(1.08, 0.1, l - 0.02, 0.04), D, { p: [x, h * 0.66, z] }]); } };
  const [lw, lh] = nac[nac.length - 1]; for (const s of [-1, 1]) khucTuong(loi, s, -lh, lh);
  if (san.ho) {                                                                  // lõi có giếng tròn ở giữa: bốn mảng lát quanh một vành đá
    const R = san.ho.r, K = R + 1.1, S = new THREE.Shape([[-K, -K], [K, -K], [K, K], [-K, K]].map(p => new THREE.Vector2(...p))), H = new THREE.Path(); H.absarc(0, 0, R, 0, 6.2832, true); S.holes.push(H); for (const [x, z, a, b] of [[-lw, -lh, lw - K, 2 * lh], [K, -lh, lw - K, 2 * lh], [-K, -lh, 2 * K, lh - K], [-K, K, 2 * K, lh - K]]) o1(x, z, a, b, loi);
    loi.push([new THREE.ExtrudeGeometry(S, { depth: 0.6, bevelEnabled: false, curveSegments: 28 }).rotateX(Math.PI / 2), doi(DA, 1.02)]); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832; loi.push([hop(1.16 * R / 5, 0.24, 0.62, 0.06), doi(i % 2 ? VANG : SC.cot[2], i % 2 ? 0.9 : 0.96), { p: [Math.cos(a) * (R + 0.34), 0.0, Math.sin(a) * (R + 0.34)], r: [0, Math.PI / 2 - a, 0] }]); }
    loi.push([tien([[R + 0.02, -0.1], [R + 0.5, -2.6], [R + 1.8, -5], [R + 3.4, -3], [R + 4, -0.4]], 26), DAT, { phang: true }]);
  } else { o1(-lw, -lh, 2 * lw, 2 * lh, loi);
  loi.push([new THREE.ConeGeometry(4.6, 6, 9).rotateX(Math.PI), DAT, { p: [0, -3.5, 0], s: [lw / 4.6 * 0.95, 1, lh / 4.6 * 0.95], phang: true }]); }
  const sanG = tron(luoi(loi, chat, { vien: false })); sanG.receiveShadow = true; sanG.traverse(m => { m.renderOrder = -10; });
  for (let n = 0; n < nac.length - 1; n++) {
    const [W, H] = nac[n], [w, h] = nac[n + 1], them = (x, z, a, b) => { if (a < 0.1 || b < 0.1) return; const ds = [], cx = x + a / 2, cz = z + b / 2; o1(x, z, a, b, ds, cx, cz); if (x <= -san.w / 2 + 0.01) khucTuong(ds, -1, z, z + b, cx, cz); if (x + a >= san.w / 2 - 0.01) khucTuong(ds, 1, z, z + b, cx, cz);
      for (let i = 0; i < Math.max(a, b) / 1.6; i++) { const r = 0.35 + rnd() * 0.4, cao = 0.8 + rnd() * 1.6; ds.push([new THREE.ConeGeometry(r, cao, 6).rotateX(Math.PI), doi(DAT, 0.85 + rnd() * 0.25), { p: [(rnd() - 0.5) * Math.max(0, a - 0.8), -0.5 - cao / 2, (rnd() - 0.5) * Math.max(0, b - 0.8)], phang: true }]); }
      const m = luoi(ds, chat, { vien: false }); m.receiveShadow = true; m.traverse(q => { q.renderOrder = -10; }); m.position.set(cx, 0, cz); g.add(m); manh.push({ m, n, cx, cz, roi: 0, q: rnd() * 6, tre: rnd() * 0.3 }); };
    const doan = (tu, den, f) => { const c = (tu + den) / 2; f(tu, c - tu); f(c, den - c); };        // chẻ đôi cho mỗi cạnh rơi thành hai mảng
    if (W > w) for (const s of [-1, 1]) doan(-H, H, (z, d) => them(s < 0 ? -W : w, z, W - w, d));
    if (H > h) for (const s of [-1, 1]) doan(-w, w, (x, d) => them(x, s < 0 ? -H : h, d, H - h));
  }
  // ---- hoa văn mặt sàn: la bàn vàng ----
  const hoa = []; for (const [a, b] of [[2.45, 2.6], [1.45, 1.52]]) hoa.push([new THREE.RingGeometry(a, b, 48).rotateX(-Math.PI / 2), VANG, { p: [0, 0.012, 0] }]);
  for (let i = 0; i < 8; i++) { const s = new THREE.Shape([[0, 2.35], [0.26, 1.6], [0, 0.4], [-0.26, 1.6]].map(p => new THREE.Vector2(...p))); hoa.push([new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).rotateY(i * Math.PI / 4), SC.sao[i % 2 ? 0 : 1], { p: [0, 0.013, 0] }]); }
  if (!SC.tron) tron(luoi(hoa, chat, { vien: false, bong: false })).receiveShadow = true;
  // ---- cột đá trắng có vòng vàng ----
  const cot = san.cot.filter(c => !c.w).map(c => { const m = toon({ theoDinh: true }), X = c.coi ? coiXay(c, m) : c.tang ? tangDa(c, m) : c.cayQuy ? cayQuy(c, m) : null, o = X?.o || luoi([[tien([[0, 0], [1.05, 0], [1.05, 0.18], [0.9, 0.3], [0, 0.3]].map(([r, y]) => [r * c.r / 0.9, y]), 10), SC.cot[0], { phang: true }], [tru(c.r * 0.82, c.r * 0.88, 1.6, 10), SC.cot[1], { p: [0, 1.1, 0], phang: true }], [tru(c.r * 0.92, c.r * 0.92, 0.12, 10), VANG, { p: [0, 1.5, 0], phang: true }], [tien([[0, 2.1], [0.6, 2.16], [0.98, 2.0], [0.82, 1.84], [0, 1.84]].map(([r, y]) => [r * c.r / 0.9, y]), 10), SC.cot[2], { phang: true }]], m); o.position.set(c.x, 0, c.z); g.add(o); return { o, m, c, mo: 1, roi: 0, canh: X?.canh }; });
  // ---- mép: dải sáng bám theo mép hiện tại; rào sáng 5 giây đầu ----
  const mSang = new THREE.MeshBasicMaterial({ color: SC.mep }), dai = [0, 1, 2, 3].map(() => tron(new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 1), mSang)));
  const mRao = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { a: { value: 1 }, t: { value: 0 } }, vertexShader: 'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'uniform float a,t; varying vec3 p; void main(){ float k=step(.86,fract((p.x+p.z)*.5+p.y*.5-t*.6)); gl_FragColor=vec4(.62,.85,1., a*(.12+.4*k)*(1.-p.y/1.3)); }' });
  const rao = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.3).translate(0, 0.65, 0), mRao); if (i > 1) m.rotation.y = Math.PI / 2; m.renderOrder = 4; return tron(m); });
  // ---- vùng sắp vỡ: bốn tấm đỏ nhấp nháy ----
  const mNguy = new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, depthWrite: false }), nguy = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mNguy); m.position.y = 0.03; m.renderOrder = 1; return tron(m); });
  const datKhung = (ds, W, H, day, y) => { [[0, -H, 2 * W, day], [0, H, 2 * W, day], [-W, 0, day, 2 * H], [W, 0, day, 2 * H]].forEach(([x, z, a, b], i) => { ds[i].position.set(x, y, z); ds[i].scale.set(a, 1, b); }); };
  // ---- bệ mây ----
  const may = (san.may || []).map(c => { const m = toon({ theoDinh: true }), o = san.id !== 'dao_thien_khong' ? luoi([[tien([[0, 0], [0.75, 0], [0.5, 0.32], [0.36, 0.32], [0.3, 0.2], [0, 0.2]], 9), 0x4c434f, { phang: true }], [new THREE.CircleGeometry(0.34, 9).rotateX(-Math.PI / 2), san.id === 'mieng_hoa_son' ? 0xffb04a : 0x9fe0ff, { p: [0, 0.24, 0] }]], m) : luoi([[cau(0.42), 0xffffff, { p: [0, 0.08, 0], s: [1.2, 0.5, 1.2] }], ...[0, 1, 2, 3, 4].map(i => [cau(0.3), 0xe8f2ff, { p: [Math.cos(i * 1.257) * 0.48, 0.06, Math.sin(i * 1.257) * 0.48], s: [1, 0.6, 1] }])], m); o.position.set(c.x, 0, c.z); g.add(o); const v = new THREE.Mesh(new THREE.RingGeometry(c.r - 0.08, c.r, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: san.id === 'mieng_hoa_son' ? 0xffa04d : 0x8fd8ff, transparent: true })); v.position.set(c.x, 0.02, c.z); g.add(v); return { o, v, nay: 0 }; });
  // ---- trời: biển mây dưới sâu và vài đảo nhỏ trôi ----
  const mMay = SC.may.map(c => new THREE.MeshBasicMaterial({ color: c })), bien = [], gc = new THREE.IcosahedronGeometry(1, 2), day = new THREE.Group(); g.add(day); let nham = null;
  if (SC.nham) { nham = vaiNham(); nham.repeat.set(7, 5.5); const m = new THREE.Mesh(new THREE.PlaneGeometry(110, 80).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: nham, color: 0xb4685a })); m.position.y = -7; day.add(m); }
  for (let i = 0; i < (SC.nham ? 0 : 60); i++) { const m = new THREE.Mesh(gc, mMay[i % 3]), lop = i % 3; m.position.set((rnd() - 0.5) * (58 + san.w), -17 + lop * 1.3 + rnd(), (rnd() - 0.6) * (46 + san.h)); m.scale.set(3 + rnd() * 5, 0.9 + rnd() * 0.8, 2 + rnd() * 2.6); day.add(m); bien.push({ m, v: 0.25 + lop * 0.2 }); }
  const nho = (SC.trongSan ? [] : [[-17, -3.5, -9, 1.5], [17.5, -4.5, -7, 1.9], [-15.5, -6, 8, 1.1], [15, -2.5, -15, 1.2]]).map(([x, y, z, k]) => { x += Math.sign(x) * (san.w / 2 - 10.5); z += Math.sign(z) * (san.h / 2 - 8); const o = luoi([[new THREE.CylinderGeometry(1.5, 1.2, 0.4, 8), DA, { phang: true }], [new THREE.ConeGeometry(1.3, 2.4, 7).rotateX(Math.PI), DAT, { p: [0, -1.3, 0], phang: true }], [new THREE.IcosahedronGeometry(0.6, 0), SC.la[0], { p: [0.4, 0.5, -0.2], phang: true }], [new THREE.IcosahedronGeometry(0.4, 0), SC.la[1], { p: [-0.5, 0.35, 0.3], phang: true }]], chat, { vien: false }); o.position.set(x, y, z); o.scale.setScalar(k); g.add(o); return { o, y }; });

  let cuW = 0, cuH = 0;
  return { cot,
    nhom: g, day, troi: SC.troi, hoReo() {}, cham: { x: 0, a: 0 },
    /** Mây bị giẫm thì lún xuống rồi nảy lên */
    nay(x, z) { may.forEach((m, i) => { if (Math.hypot(san.may[i].x - x, san.may[i].z - z) < 1.6) m.nay = 1; }); },
    capNhat(dt, t, tuong, tran) {
      if (nham) nham.offset.set(-t * 0.16, Math.sin(t * 0.2) * 0.03);
      for (const b of bien) { b.m.position.x += b.v * dt; if (b.m.position.x > 30 + san.w / 2) b.m.position.x = -30 - san.w / 2; } nho.forEach((n, i) => { n.o.position.y = n.y + Math.sin(t * 0.6 + i * 2) * 0.3; });
      if (!tran) return; const { w, h } = tran.bien, S = tran.sapVo;
      if (w !== cuW || h !== cuH) { cuW = w; cuH = h; datKhung(dai, w, h, 0.09, 0.02); [[0, -h, 2 * w], [0, h, 2 * w], [-w, 0, 2 * h], [w, 0, 2 * h]].forEach(([x, z, l], i) => { rao[i].position.set(x, 0, z); rao[i].scale.x = l; }); }
      const a = Math.max(0, Math.min(1, (LUAT.raoGiay - tran.t) / 0.6)); mRao.uniforms.a.value = a; mRao.uniforms.t.value = t; rao.forEach((r, i) => { r.visible = a > 0 && (san.vuc !== 'doc' || i < 2); }); if (san.vuc === 'doc') dai[2].visible = dai[3].visible = false; else for (const d of dai) d.visible = true;
      nguy.forEach(n => { n.visible = !!S; }); if (S) { mNguy.opacity = 0.25 + 0.3 * (Math.sin(t * 16) > 0 ? 1 : 0); [[0, -(h + S.h) / 2, 2 * w, h - S.h], [0, (h + S.h) / 2, 2 * w, h - S.h], [-(w + S.w) / 2, 0, w - S.w, 2 * S.h], [(w + S.w) / 2, 0, w - S.w, 2 * S.h]].forEach(([x, z, p, q], i) => { nguy[i].position.set(x, 0.03, z); nguy[i].scale.set(Math.max(p, 0.001), 1, Math.max(q, 0.001)); }); }
      for (const m of manh) {
        const vo = m.n < tran.nacVo; if (!vo) { m.roi = 0; m.m.visible = true; const r = S && m.n === tran.nacVo ? 0.05 : 0; m.m.position.set(m.cx + Math.sin(t * 70 + m.q) * r, Math.sin(t * 53 + m.q) * r * 0.5, m.cz); m.m.rotation.set(0, 0, 0); continue; }
        if (m.roi > 3) { m.m.visible = false; continue; } m.roi += dt; const k = Math.max(0, m.roi - m.tre); m.m.position.y = -7 * k * k; m.m.position.x = m.cx * (1 + k * 0.05); m.m.rotation.set(k * 0.5 * Math.sign(m.cz || 1), 0, -k * 0.4 * Math.sign(m.cx || 1));
      }
      may.forEach((m, i) => { const q = tran.may[i], con = Math.abs(q.x) <= w && Math.abs(q.z) <= h, nghi = q.hoi > 0; m.nay = Math.max(0, m.nay - dt * 2); m.o.visible = m.v.visible = con; m.o.scale.setScalar(nghi ? 0.6 + 0.4 * (1 - q.hoi / LUAT.mayHoi) : 1 + 0.05 * Math.sin(t * 3 + i)); m.o.position.y = Math.sin(m.nay * Math.PI) * 0.5; m.v.material.opacity = nghi ? 0.15 : 0.55 + 0.3 * Math.sin(t * 4 + i); });
      for (const d of dai) d.visible = !tran.mam && d.visible; if (tran.mam || tran.nacVo) for (const k of cot) { if (tran.mam ? Math.hypot(k.c.x, k.c.z) < tran.mam.r - 0.6 : Math.abs(k.c.x) <= w && Math.abs(k.c.z) <= h) continue; k.roi = Math.min(3, k.roi + dt); k.o.position.y = -7 * k.roi * k.roi; k.o.visible = k.roi < 3; } else for (const k of cot) if (k.roi) { k.roi = 0; k.o.position.y = 0; k.o.visible = true; }
      const G = tran.rieng?.m.gio; for (const k of cot) { if (k.canh) { k.canh.rotation.z -= dt * (1.4 + (G ? 2.4 * (G.doi || 0) + 2 * tran.rieng.gat : 0)); k.canh.children[0].visible = k.mo > 0.98; } const che = tuong.some(u => Math.abs(u.x - k.c.x) < (k.canh ? 1.9 : 1.25) && k.c.z > u.z && k.c.z - u.z < (k.canh ? 4.2 : 2.9)); k.mo += ((che ? 0.32 : 1) - k.mo) * (1 - Math.exp(-10 * dt)); const trong = k.mo < 0.98; if (k.m.transparent !== trong) { k.m.transparent = trong; k.m.needsUpdate = true; k.o.children[0].visible = !trong; } k.m.opacity = trong ? k.mo : 1; }
    },
  };
}
