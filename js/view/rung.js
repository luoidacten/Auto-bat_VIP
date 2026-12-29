// Rừng Cổ Thụ: nền rêu và đất, gốc cổ thụ chắn đạn, bụi rậm che người. Luật bụi ở sim.js (hàm nup), đây chỉ là hình.
import { THREE, toon, luoi, gop, hop, tru, tien, cau, NHE } from './toon.js';
const rnd = (() => { let s = 23; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), kh = (a, b) => a + rnd() * (b - a), doi = (m, k) => new THREE.Color(m).multiplyScalar(k);
// Hai sân dùng chung khung này, chỉ khác bảng màu: Rừng Cổ Thụ âm u và Đồng Cỏ Gvant vàng nắng
const SAC = {
  rung_co_thu: { nen: '#56654c', dom: ['#5d6d51', '#4f5e47', '#617255'], loi: ['#5f5644', '#6f6450', '#7a6e58'], co: ['#6f8260', '#465640', '#7c8e68'], bong: ['#46543f', '#3a4736'], than: [0x54443a, 0x4b3d37, 0x5e4c3f], tan: [0x3f5c45, 0x4a6b4c, 0x365040], ngoai: 0x1d2a26, bui: r => buiRam(r) },
  dong_co_gvant: { nen: '#a8a052', dom: ['#b3a957', '#9c974b', '#bdb05c'], loi: ['#a98c56', '#b99a62', '#c6a86e'], co: ['#c9bd62', '#8b8a40', '#d8c870'], bong: ['#8a8440', '#736d36'], than: [0x7a5a40, 0x6b4e39, 0x866448], tan: [0xc98a34, 0xd9a13c, 0xb86f2e], ngoai: 0x8f8a48, bui: r => coCao(r) },
};
/** Cột đang che tướng thì mờ đi. Dùng chung cho các sân dựng ở đây và ngai.js */
export function moCot(cot, tuong, dt, cao = 2.9) { for (const k of cot) { const che = tuong.some(u => Math.abs(u.x - k.c.x) < k.c.r + 0.45 && k.c.z > u.z && k.c.z - u.z < cao); k.mo += ((che ? 0.32 : 1) - k.mo) * (1 - Math.exp(-10 * dt)); const trong = k.mo < 0.98; if (k.m.transparent !== trong) { k.m.transparent = trong; k.m.needsUpdate = true; k.o.children[0].visible = !trong; } k.m.opacity = trong ? k.mo : 1; } }

function anhNen(W, H, san, px = 64) {
  const P = SAC[san.id] || SAC.rung_co_thu;
  const c = document.createElement('canvas'); c.width = Math.round(W * px); c.height = Math.round(H * px); const g = c.getContext('2d'), X = x => (x + W / 2) * px, Z = z => (z + H / 2) * px;
  g.fillStyle = P.nen; g.fillRect(0, 0, c.width, c.height); g.lineCap = g.lineJoin = 'round';
  const dom = (x, y, r, m, n = 9) => { g.fillStyle = m; g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, q = r * kh(0.72, 1.1); i ? g.lineTo(x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q) : g.moveTo(x + r * 1.1, y); } g.closePath(); g.fill(); };
  for (let i = 0; i < 90; i++) dom(rnd() * c.width, rnd() * c.height, kh(40, 130), P.dom[i % 3]);
  // lối đất mòn nối hai đầu sân, vòng qua gốc cây giữa
  for (const [m, d] of [[P.loi[0], 0], [P.loi[1], 22], [P.loi[2], 52]]) for (let i = 0; i <= 26; i++) { const t = i / 26 * 2 - 1, x = t * W * 0.44, z = Math.sin(t * 3.1) * -2.5 * (1 - Math.abs(t) * 0.3); dom(X(x), Z(z), 1.5 * px - d + kh(-6, 6), m, 11); dom(X(x), Z(-z), 1.15 * px - d + kh(-6, 6), m, 11); }
  // đá lát cổ còn sót lại
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = i % 2 ? 3 : 3.75; if (rnd() < 0.24) continue; g.save(); g.translate(X(Math.cos(a) * r), Z(Math.sin(a) * r)); g.rotate(a + kh(-0.12, 0.12)); g.fillStyle = '#3f4a42'; g.fillRect(-24, -20, 50, 44); g.fillStyle = ['#7d8578', '#747c72', '#868d7e'][i % 3]; g.fillRect(-23, -21, 44, 38); g.fillStyle = 'rgba(96,120,80,.55)'; g.beginPath(); g.arc(kh(-16, 12), kh(-12, 12), kh(5, 13), 0, 7); g.fill(); g.restore(); }
  // cụm cỏ, lá rụng, hoa nhỏ
  for (let i = 0; i < 520; i++) { const x = rnd() * c.width, y = rnd() * c.height, s = kh(6, 15); g.strokeStyle = P.co[i % 3]; g.lineWidth = 3; g.beginPath(); for (const q of [-0.5, 0, 0.5]) { g.moveTo(x, y); g.quadraticCurveTo(x + q * s * 0.4, y - s * 0.7, x + q * s, y - s); } g.stroke(); }
  for (let i = 0; i < 130; i++) { g.save(); g.translate(rnd() * c.width, rnd() * c.height); g.rotate(rnd() * 6); g.fillStyle = ['#9a8250', '#8a6646', '#a7975e', '#6d7d56'][i % 4]; g.beginPath(); g.ellipse(0, 0, kh(5, 9), 3.2, 0, 0, 7); g.fill(); g.restore(); }
  for (let i = 0; i < 46; i++) { const x = rnd() * c.width, y = rnd() * c.height; g.fillStyle = i % 3 ? '#d9d4bc' : '#c79fb4'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 4, y + Math.sin(k * 1.257) * 4, 2.8, 0, 7); g.fill(); } g.fillStyle = '#d8b45a'; g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); }
  // bóng đất dưới bụi và gốc cây
  for (const b of [...(san.bui || []), ...san.cot.filter(c => !c.w)]) { dom(X(b.x), Z(b.z), (b.r + 0.35) * px, P.bong[0], 13); dom(X(b.x), Z(b.z), (b.r + 0.05) * px, P.bong[1], 13); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** Gốc cổ thụ bị chặt ngang: rễ bò ra, mặt cắt có vân, rêu và nấm */
function gocCay(r, cao, lon) {
  const V = lon ? 0x6a5344 : 0x63503f, D = [[tien([[0, 0], [r * 1.12, 0], [r * 0.98, 0.32], [r * 0.86, 0.9], [r * 0.84, cao - 0.2], [r * 0.93, cao], [0, cao]], 9), V, { phang: true }]];
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + kh(-0.2, 0.2); D.push([new THREE.ConeGeometry(0.26 * r + 0.06, r * 1.15, 5).rotateZ(-1.25), doi(V, kh(0.82, 1.02)), { p: [Math.cos(a) * r * 1.05, 0.14, Math.sin(a) * r * 1.05], r: [0, -a, 0], phang: true }]); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; D.push([hop(0.09, cao * kh(0.5, 0.85), 0.07, 0.03), doi(V, 0.72), { p: [Math.cos(a) * r * 0.87, cao * 0.45, Math.sin(a) * r * 0.87], r: [0, -a, 0] }]); }
  [[0.8, 0xc2a57e], [0.62, 0xa98a66], [0.44, 0xc9ae88], [0.24, 0xa98a66]].forEach(([k, m], i) => D.push([new THREE.CircleGeometry(r * k, 14).rotateX(-Math.PI / 2), m, { p: [r * 0.05 * i, cao + 0.012 + i * 0.006, -r * 0.03 * i] }]));
  for (let i = 0; i < 4; i++) { const a = kh(0, 6.283); D.push([cau(0.3 * r + 0.08, 8, 6), [0x6f8a55, 0x5d7a4c][i % 2], { p: [Math.cos(a) * r * 0.8, cao * kh(0.9, 1.02), Math.sin(a) * r * 0.8], s: [1.2, 0.5, 1.2] }]); }
  const a = kh(0.6, 2.4); for (let i = 0; i < 3; i++) { const q = a + i * 0.32, y = 0.5 + i * 0.28; D.push([tru(0.05, 0.06, 0.16, 6), 0xe6dcc4, { p: [Math.cos(q) * r * 0.98, y, Math.sin(q) * r * 0.98] }], [cau(0.17 - i * 0.03, 9, 6), 0xc8694e, { p: [Math.cos(q) * r * 1.02, y + 0.09, Math.sin(q) * r * 1.02], s: [1, 0.55, 1] }]); } return D;
}
/** Bụi rậm: lá dựng thành vòng, có hoa. Cả bụi một chất riêng để mờ được khi thấy người bên trong */
export function buiRam(r) {
  const D = [], M = [0x4e7048, 0x5f8453, 0x3f5e40, 0x6d9159];
  for (let i = 0; i < 11; i++) { const a = i * 2.4, q = r * Math.sqrt((i + 0.3) / 11) * 0.86, y = 0.42 + (1 - q / r) * 0.42; D.push([new THREE.IcosahedronGeometry(kh(0.4, 0.55), 1), M[i % 4], { p: [Math.cos(a) * q, y, Math.sin(a) * q], s: [1.1, 0.95, 1.1], phang: true }]); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, q = r * kh(0.55, 1), n = kh(0.35, 0.7); D.push([new THREE.ConeGeometry(0.13, 0.95, 4).translate(0, 0.47, 0), M[(i + 1) % 4], { p: [Math.cos(a) * q * 0.86, 0.08, Math.sin(a) * q * 0.86], r: [Math.sin(a) * n, 0, -Math.cos(a) * n], s: [1, kh(0.8, 1.25), 0.45] }]); }
  for (let i = 0; i < 7; i++) { const a = i * 0.9, q = r * kh(0.2, 0.85); D.push([cau(0.075, 7, 5), i % 2 ? 0xe8c0d2 : 0xf0e2b0, { p: [Math.cos(a) * q, kh(0.9, 1.2) - q * 0.25, Math.sin(a) * q] }]); } return D;
}
/** Đám mây dày trên Đảo Thiên Không: nhiều cụm tròn chồng lên nhau, chân ngả tím xanh, đỉnh trắng ấm. Đứng trong là khuất */
export function mayDay(r) {
  const D = [], n = NHE ? 9 : 14, C = (y, i) => y < 0.5 ? [0xa9b4ea, 0xb9c4f2][i % 2] : y < 0.95 ? [0xd6def9, 0xe4e9fc][i % 2] : [0xffffff, 0xfff4e6][i % 2], cum = new THREE.SphereGeometry(1, NHE ? 10 : 14, NHE ? 8 : 10);
  for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt((i + 0.4) / n) * 0.8, k = 1 - q / r, c = 0.46 + 0.3 * k + kh(0, 0.12), y = 0.3 + k * 0.62; D.push([cum, C(y, i), { p: [Math.cos(a) * q, y, Math.sin(a) * q], s: [c * 1.25, c * 0.92, c * 1.15] }]); if (y > 0.5) D.push([cum, C(y + 0.5, i), { p: [Math.cos(a) * q + 0.08, y + c * 0.42, Math.sin(a) * q - 0.05], s: [c * 0.82, c * 0.66, c * 0.8] }]); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, c = kh(0.26, 0.38); D.push([cum, i % 2 ? 0x9da9e4 : 0xc3ccf4, { p: [Math.cos(a) * r * 0.93, 0.17, Math.sin(a) * r * 0.93], s: [c * 1.4, c * 0.75, c * 1.2] }]); } return D;
}
/** Cỏ cao Gvant: bó lá dài vàng óng, ngọn trĩu hạt. Cao quá đầu tướng ở giữa, thấp dần ra rìa */
export function coCao(r) {
  const D = [], M = [0xc9a63e, 0xdcbc52, 0xb18f34, 0xe6cd6e], la = new THREE.ConeGeometry(0.19, 1, 3, 2, true).translate(0, 0.5, 0); { const p = la.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + y * y * 0.32); } la.computeVertexNormals(); }
  const n = Math.round((NHE ? 13 : 22) * r), hatC = new THREE.ConeGeometry(0.075, 0.34, 4); for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt((i + 0.4) / n) * 0.96, c = 1.55 - 0.55 * (q / r) + kh(-0.15, 0.2), x = Math.cos(a) * q, z = Math.sin(a) * q; D.push([la, M[i % 4], { p: [x, 0, z], r: [0, kh(0, 6.28), 0], s: [1.4, c, 0.55] }]); if (i % 3 === 0) D.push([hatC, 0xf2dc92, { p: [x + kh(-0.12, 0.12), c * 0.98, z + kh(-0.12, 0.12)], r: [kh(-0.4, 0.4), 0, kh(-0.4, 0.4)] }]); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05, q = r * kh(0.1, 0.6); D.push([new THREE.IcosahedronGeometry(kh(0.4, 0.5), 0), 0x9c7f30, { p: [Math.cos(a) * q, 0.3, Math.sin(a) * q], s: [1.1, 0.8, 1.1], phang: true }]); } return D;
}
/** Cỏ thấp mọc khắp đồng, chỉ để ngắm, không giấu được ai: chừa lối mòn, giữa sân và chân tường */
function coThap(g, W, H, san) {
  const la = new THREE.ConeGeometry(0.07, 0.5, 3, 1, true).translate(0, 0.25, 0), D = [0, 1, 2, 3, 4].map(i => [la, [0xa8b04a, 0xc2bc56, 0x8f9c40][i % 3], { p: [Math.cos(i * 1.26) * 0.16, 0, Math.sin(i * 1.26) * 0.16], r: [Math.sin(i * 1.26) * 0.4, 0, -Math.cos(i * 1.26) * 0.4], s: [1, i % 2 ? 1 : 0.75, 1] }]), n = NHE ? 260 : 620, o = new THREE.InstancedMesh(gop(D), toon({ theoDinh: true }), n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), k = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); let i = 0;
  for (let thu = 0; i < n && thu < n * 6; thu++) { const x = kh(-W / 2 + 0.5, W / 2 - 0.5), z = kh(-H / 2 + 0.5, H / 2 - 0.5); if (Math.abs(z) < 2 || Math.hypot(x, z) < 3.4 || san.bui.some(b => Math.hypot(b.x - x, b.z - z) < b.r - 0.2) || san.tuong.some(w => Math.hypot(w.x - x, w.z - z) < w.nua * 0.8)) continue; const s = kh(0.7, 1.35); o.setMatrixAt(i++, M.compose(p.set(x, 0, z), q.setFromAxisAngle(Y, kh(0, 6)), k.set(s, s * kh(0.8, 1.2), s))); }
  o.count = i; o.receiveShadow = true; o.frustumCulled = false; g.add(o);
}
export function dungRung(scene, san) {
  const SC = SAC[san.id] || SAC.rung_co_thu, dong = san.id === 'dong_co_gvant'; const W = san.w, H = san.h, g = new THREE.Group(); scene.add(g); const chat = toon({ theoDinh: true });
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, H + 0.6), toon({ map: anhNen(W + 0.6, H + 0.6, san) })); nen.rotation.x = -Math.PI / 2; nen.receiveShadow = true; g.add(nen);
  const dat = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshBasicMaterial({ color: SC.ngoai })); dat.rotation.x = -Math.PI / 2; dat.position.y = -0.03; g.add(dat);
  // ---- hàng cây vây quanh: sau cao, hai bên vừa, trước chỉ là rễ và cỏ thấp để không che tướng ----
  const D = [], a = W / 2, b = H / 2, than = (x, z, r, h, k = 1) => { const m = doi(SC.than[Math.floor(rnd() * 3)], k); D.push([tien([[0, 0], [r * 1.35, 0], [r * 1.05, 0.4], [r * 0.9, h], [0, h]], 7), m, { p: [x, 0, z], phang: true }]); for (let i = 0; i < 3; i++) { const q = kh(0, 6.283); D.push([new THREE.ConeGeometry(r * 0.35, r * 1.8, 5).rotateZ(-1.2), m, { p: [x + Math.cos(q) * r * 1.2, 0.12, z + Math.sin(q) * r * 1.2], r: [0, -q, 0], phang: true }]); } };
  const tan = (x, y, z, r, k = 1) => D.push([new THREE.IcosahedronGeometry(r, 1), doi(SC.tan[Math.floor(rnd() * 3)], k), { p: [x, y, z], s: [1.15, 0.8, 1], phang: true }]);
  if (dong) {                                                                    // đồng trống: hàng rào gỗ, cối rơm, đồi vàng xa xa, vài cây lá đỏ
    const coc = (x, z, h) => D.push([tru(0.1, 0.13, h, 7), doi(0x8a6644, kh(0.88, 1.08)), { p: [x, h / 2, z] }]), rao = (x0, z0, x1, z1, h) => { const l = Math.hypot(x1 - x0, z1 - z0), g = -Math.atan2(z1 - z0, x1 - x0); for (const y of [0.42, 0.82]) D.push([hop(l + 0.1, 0.12, 0.09, 0.03), doi(0x9c7650, kh(0.9, 1.08)), { p: [(x0 + x1) / 2, h * y, (z0 + z1) / 2], r: [0, g, kh(-0.02, 0.02)] }]); };
    for (const [z, h] of [[-b - 0.35, 1.05], [b + 0.35, 0.5]]) for (let x = -a - 0.3; x < a; x += 2.06) { coc(x, z, h); rao(x, z, x + 2.06, z, h); } for (const s of [-1, 1]) for (let z = -b - 0.35; z < b; z += 2.02) { coc(s * (a + 0.35), z, 0.85); rao(s * (a + 0.35), z, s * (a + 0.35), z + 2.02, 0.85); }
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = kh(-a - 8, a + 8), z = -b - kh(2, 8); D.push(...(i % 3 ? [[tru(0.7, 0.7, 1.2, 14), 0xd9b45c, { p: [x, 0.66, z], r: [0, kh(0, 3), Math.PI / 2] }]] : [])); if (i % 4 === 0) { than(x, z - 1, 0.4, 2.4); tan(x, 3.1, z - 1, 1.7); tan(x + s, 2.6, z - 0.6, 1.2, 0.9); } } for (const [x, r] of [[-15, 9], [2, 12], [18, 8]]) D.push([cau(r, 20, 10), doi(0xa79a4a, kh(0.9, 1.05)), { p: [x, -r * 0.62, -b - 13 - r * 0.4], s: [1.6, 0.8, 1] }]);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s * (a + kh(1.6, 7)), z = kh(-b, b + 3); if (i % 3 === 0) { than(x + s, z, 0.34, 1.7); tan(x + s, 2.2, z, 1.25); } else D.push(...coCao(0.9).map(([h, m, o]) => [h, m, { ...o, p: [o.p[0] + x, o.p[1], o.p[2] + z] }])); }
  } else {
  for (let x = -a - 1; x <= a + 1; x += 1.25) { than(x + kh(-0.15, 0.15), -b - 0.75 + kh(-0.15, 0.1), kh(0.5, 0.68), kh(2.3, 3.4)); if (rnd() < 0.75) tan(x, kh(2.8, 3.6), -b - 1.5, kh(1, 1.5)); if (rnd() < 0.5) tan(x, 0.35, -b - 0.25, kh(0.32, 0.5), 1.15); }
  for (const s of [-1, 1]) for (let z = -b; z <= b - 0.5; z += 1.3) { than(s * (a + 0.8 + kh(-0.1, 0.15)), z, kh(0.45, 0.6), z < 0 ? kh(1.7, 2.4) : kh(0.9, 1.4)); if (z < 1 && rnd() < 0.7) tan(s * (a + 1.7), kh(1.9, 2.7), z, kh(0.9, 1.3)); }
  for (let x = -a - 0.6; x <= a + 0.6; x += 0.95) { D.push([new THREE.CapsuleGeometry(kh(0.2, 0.3), 0.9, 2, 7).rotateZ(Math.PI / 2 + kh(-0.12, 0.12)), doi(0x54443a, kh(0.85, 1.05)), { p: [x, 0.16, b + 0.42 + kh(-0.06, 0.1)], phang: true }]); if (rnd() < 0.6) tan(x, 0.12, b + 0.75, kh(0.3, 0.42), 1.1); }
  for (let i = 0; i < 26; i++) { const x = kh(-a - 9, a + 9), z = -b - kh(3, 9); than(x, z, kh(0.5, 0.9), kh(4, 6), 0.55); tan(x, kh(4.5, 6), z, kh(1.6, 2.6), 0.55); }
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const x = s * (a + kh(2.6, 8)), z = kh(-b - 2, b + 4); than(x, z, kh(0.5, 0.8), kh(2, 3.6), 0.5); tan(x, kh(3, 4), z, kh(1.4, 2.2), 0.5); }
  }
  g.add(luoi(D, chat));
  const cot = san.cot.filter(c => !c.w && !c.coThu).map(c => { const m = toon({ theoDinh: true }), lon = c.r > 0.85, o = luoi(gocCay(c.r, lon ? 1.75 : kh(1.45, 1.7), lon), m); o.rotation.y = kh(0, 6); o.position.set(c.x, 0, c.z); g.add(o); return { o, m, c, mo: 1 }; });
  const bui = (san.bui || []).map(c => { const m = toon({ theoDinh: true }), o = luoi(SC.bui(c.r), m); o.position.set(c.x, 0, c.z); g.add(o); return { o, m, c, mo: 1, rung: 0, trong: 0, con: 1 }; });
  if (dong) coThap(g, W, H, san);
  // ---- vệt nắng xiên và đom đóm ----
  const nang = new THREE.MeshBasicMaterial({ color: 0xf6eec0, transparent: true, opacity: 0.075, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), tia = [-7, -1.5, 5.5].map((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6 + i * 0.5, 13), nang); m.position.set(x * W / 22, 3.2, -1.5 + i); m.rotation.set(-0.5, 0, -0.42); m.renderOrder = 6; g.add(m); return m; });
  const N = 46, dom = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff0a0 }), N), P = Array.from({ length: N }, () => [kh(-a, a), kh(0.5, 2.4), kh(-b, b), kh(0, 6), kh(0.5, 1.3)]), M = new THREE.Matrix4(); dom.frustumCulled = false; g.add(dom); let vui = 0;
  return { cot,
    nhom: g, troi: SC.ngoai, nay() {}, hoReo(v = 1) { vui = Math.max(vui, v); },
    /** hien(u): người xem có đang thấy tướng u không. Bụi chỉ mờ đi khi có người mà người xem thấy đứng trong */
    capNhat(dt, t, tuong, tran, hien = () => true) {
      vui *= Math.exp(-1.2 * dt); P.forEach(([x, y, z, q, v], i) => { const s = (0.6 + 0.6 * Math.sin(t * 3 * v + q)) * (1 + vui * 1.2); M.makeScale(s, s, s).setPosition(x + Math.sin(t * 0.5 * v + q) * 0.9, y + Math.sin(t * v + q * 2) * 0.3 + vui * 0.8, z + Math.cos(t * 0.4 * v + q) * 0.9); dom.setMatrixAt(i, M); }); dom.instanceMatrix.needsUpdate = true;
      nang.opacity = 0.06 + 0.025 * Math.sin(t * 0.7); moCot(cot, tuong, dt, 2.4);
      for (const [i, k] of bui.entries()) {
        const B = tran?.san.bui?.[i], T = B?.chay ? B.chay === 1 ? Math.max(0.12, 1 - B.t / 2.6) : 0 : 1; k.con += (T - k.con) * (1 - Math.exp(-(T < k.con ? 5 : 2.4) * dt)); k.o.visible = k.con > 0.03; k.m.color.setScalar(B?.chay === 1 ? Math.max(0.28, 1 - B.t / 1.4) : 1);      // cỏ cháy thì xém đen, lụi xuống, rồi mọc lại
        const ds = (tran?.tuong || []).filter(u => u.mau > 0 && hien(u) && Math.hypot(u.x - k.c.x, u.z - k.c.z) < k.c.r + 0.15), n = ds.length; if (n !== k.trong) { k.trong = n; k.rung = 1; } k.rung = Math.max(0, k.rung - dt * 1.6); if (ds.some(u => Math.hypot(u.vx || 0, u.vz || 0) > 1)) k.rung = Math.max(k.rung, 0.35);
        k.mo += ((n ? 0.42 : 1) - k.mo) * (1 - Math.exp(-9 * dt)); const trong = k.mo < 0.98; if (k.m.transparent !== trong) { k.m.transparent = trong; k.m.depthWrite = !trong; k.m.needsUpdate = true; k.o.children[0].visible = !trong; } k.m.opacity = trong ? k.mo : 1;
        k.o.rotation.z = Math.sin(t * 1.3 + k.c.x) * 0.015 + Math.sin(t * 24) * 0.05 * k.rung; k.o.rotation.x = Math.cos(t * 1.1 + k.c.z) * 0.015; k.o.scale.x = k.o.scale.z = B && !B.chay ? B.r / k.c.r : 1; k.o.scale.y = k.con * (1 - 0.07 * k.rung * Math.abs(Math.sin(t * 17)));
      }
    },
  };
}
