// THÉP: khối cho máy móc hạng nặng (Roxie, T-Zero, ụ súng). Mặt phẳng, cạnh vát nhọn; mặt vát mang dấu `canh` để chất liệu mài lòi thép sáng ở đó.
// Màu khai doSang từ 1,1 trở lên là "kim loại nặng": sờn cạnh, vết xước, dầu bám, phản chiếu gắt (xem toon.js).
import { THREE, tam } from './toon.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
/** Bảng màu thép dùng chung: đồng thau, đồng tối, thép đen, thép trần, gang, đồng đỏ, thép xanh, thép sáng, sơn đỏ */
export const DTH = 0xcd8f2b, DTT = 0x8e5c1f, TDE = 0x3a3e49, TTR = 0x7c8797, GANG = 0x23242c, DDO = 0xb4623b, TXA = 0x2e6cb0, TSA = 0xa3acb8, SDO = 0xa8382a;
export const SANG_THEP = Object.fromEntries([DTH, DTT, TDE, TTR, GANG, DDO, TXA, TSA, SDO].map(m => [m, 1.1]));
/** Máy chạm thì bớt mặt; đinh tán là chỏm cầu thô, nhìn ở cỡ nào cũng như nhau */
const NHE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, it_ = n => NHE ? Math.max(7, Math.round(n * 0.6)) : n, DINH = new Map(), chom = r => { if (!DINH.has(r)) DINH.set(r, new THREE.SphereGeometry(r, 6, 4)); return DINH.get(r); };
const dat = (P, N, C) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('canh', new THREE.Float32BufferAttribute(C, 1)); return g; };
/** Hộp vát cạnh. c: bề vát; o.tren [kx, kz], o.duoi [kx, kz]: thu nhỏ mặt trên, mặt dưới; o.nghieng: mặt trên trượt theo z */
export function thepH(x, y, z, c = 0.03, { tren = [1, 1], duoi = [1, 1], nghieng = 0 } = {}) {
  c = Math.min(c, x * 0.3, y * 0.3, z * 0.3); const X = x / 2, Y = y / 2, Z = z / 2, P = [], N = [], C = [], a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), S = [-1, 1];
  const bien = ([px, py, pz]) => { const t = py / y + 0.5, kx = duoi[0] + (tren[0] - duoi[0]) * t, kz = duoi[1] + (tren[1] - duoi[1]) * t; return [px * kx, py, pz * kz + nghieng * t]; };
  const A = (i, j, k) => bien([i * X, j * (Y - c), k * (Z - c)]), B = (i, j, k) => bien([i * (X - c), j * Y, k * (Z - c)]), D = (i, j, k) => bien([i * (X - c), j * (Y - c), k * Z]);
  const mat = (ds, h, v) => { a.set(...ds[1]).sub(b.set(...ds[0])); n.copy(a); a.set(...ds[2]).sub(b); n.cross(a).normalize(); const nguoc = n.dot(a.set(...h)) < 0; if (nguoc) { n.negate(); ds.reverse(); } for (let i = 1; i < ds.length - 1; i++) for (const p of [ds[0], ds[i], ds[i + 1]]) { P.push(...p); N.push(n.x, n.y, n.z); C.push(v); } };
  for (const s of S) { mat([A(s, -1, -1), A(s, 1, -1), A(s, 1, 1), A(s, -1, 1)], [s, 0, 0], 0); mat([B(-1, s, -1), B(1, s, -1), B(1, s, 1), B(-1, s, 1)], [0, s, 0], 0); mat([D(-1, -1, s), D(1, -1, s), D(1, 1, s), D(-1, 1, s)], [0, 0, s], 0); }
  for (const s of S) for (const t of S) { mat([A(s, t, -1), A(s, t, 1), B(s, t, 1), B(s, t, -1)], [s, t, 0], 1); mat([A(s, -1, t), A(s, 1, t), D(s, 1, t), D(s, -1, t)], [s, 0, t], 1); mat([B(-1, s, t), B(1, s, t), D(1, s, t), D(-1, s, t)], [0, s, t], 1); for (const r of S) mat([A(s, t, r), B(s, t, r), D(s, t, r)], [s, t, r], 1); }
  return dat(P, N, C);
}
const danhDau = (g, f) => { const N = g.attributes.normal, C = new Float32Array(N.count); for (let i = 0; i < N.count; i++) C[i] = f(N.getX(i), N.getY(i), N.getZ(i)) ? 1 : 0; g.setAttribute('canh', new THREE.BufferAttribute(C, 1)); return g; };
/** Tấm giáp cắt theo hình ds, dày `day`, vát cạnh c */
export function thepT(ds, day, c = 0.018) { const g0 = tam(ds, Math.max(0.004, day - 2 * c), c), g = g0.index ? g0.toNonIndexed() : g0; return danhDau(toCreasedNormals(g, 0.4), (x, y, z) => Math.abs(z) > 0.12 && Math.abs(z) < 0.95); }
/** Ống trụ vát hai miệng. tru(r trên, r dưới, cao) */
export function thepO(r1, r2, h, c = 0.02, n = 14) {
  n = it_(Math.min(n, Math.max(r1, r2) < 0.07 ? 9 : 99));  c = Math.min(c, h * 0.3, r1 * 0.4, r2 * 0.4); const g = new THREE.LatheGeometry([[0.0001, -h / 2], [r2 - c, -h / 2], [r2, -h / 2 + c], [r1, h / 2 - c], [r1 - c, h / 2], [0.0001, h / 2]].map(p => new THREE.Vector2(...p)), n);
  return danhDau(toCreasedNormals(g.toNonIndexed(), n < 9 ? 0.2 : 0.5), (x, y) => Math.abs(y) > 0.3 && Math.abs(y) < 0.94);
}
/** Vòng đai rỗng ruột: r ngoài, r trong, cao */
export function thepV(r, t, h, c = 0.015, n = 18) {
  n = it_(Math.min(n, r < 0.1 ? 11 : r < 0.25 ? 16 : 20));  const g = new THREE.LatheGeometry([[t, -h / 2], [r - c, -h / 2], [r, -h / 2 + c], [r, h / 2 - c], [r - c, h / 2], [t, h / 2], [t, -h / 2]].map(p => new THREE.Vector2(...p)), n);
  return danhDau(toCreasedNormals(g.toNonIndexed(), 0.5), (x, y) => Math.abs(y) > 0.3 && Math.abs(y) < 0.94);
}
/** Ống sóng cao su bọc thép đi qua các điểm */
export function ongSong(ds, r, m = 18, n = 7) {
  if (NHE) { m = Math.max(6, Math.round(m * 0.7)); n = 5; }  const c = new THREE.CatmullRomCurve3(ds.map(d => new THREE.Vector3(...d))), g = new THREE.TubeGeometry(c, m, 1, n, false), P = g.attributes.position, q = new THREE.Vector3();
  for (let j = 0; j <= m; j++) { c.getPointAt(j / m, q); const k = j % 2 ? r : r * 0.7; for (let i = 0; i <= n; i++) { const a = j * (n + 1) + i; P.setXYZ(a, q.x + (P.getX(a) - q.x) * k, q.y + (P.getY(a) - q.y) * k, q.z + (P.getZ(a) - q.z) * k); } } g.computeVertexNormals(); return g;
}
/** Vành răng cưa, thủng lỗ giữa: r ngoài, n răng, dày */
export function rang(r, n = 12, day = 0.06, lo = 0.42) {
  const ds = Array.from({ length: n * 4 }, (_, i) => { const a = (i + 0.5) / (n * 4) * 6.2832, k = i % 4 < 2 ? r : r * 0.8; return new THREE.Vector2(Math.cos(a) * k, Math.sin(a) * k); }), S = new THREE.Shape(ds), H = new THREE.Path(); H.absarc(0, 0, r * lo, 0, 6.2832, true); S.holes.push(H);
  const c = Math.min(0.014, day * 0.25), g = new THREE.ExtrudeGeometry(S, { depth: day - 2 * c, bevelEnabled: true, bevelThickness: c, bevelSize: c, bevelSegments: 1, curveSegments: 7 }); g.translate(0, 0, -day / 2 + c); return danhDau(toCreasedNormals(g.index ? g.toNonIndexed() : g, 0.4), (x, y, z) => Math.abs(z) > 0.12 && Math.abs(z) < 0.95);
}
/** Vòng đinh tán n cái, bán kính r, quanh trục 'y' hoặc 'z', ở tâm p */
export const dinhVong = (n, r, p, { truc = 'y', co = 0.022, mau = TTR, tu = 0, dep = 1 } = {}) => Array.from({ length: n }, (_, i) => { const a = tu + i / n * 6.2832, x = Math.sin(a) * r, y = Math.cos(a) * r; return [chom(co), mau, { p: truc === 'z' ? [p[0] + x, p[1] + y, p[2]] : [p[0] + x, p[1], p[2] + y * dep] }]; });
export const dinh = (ds, co = 0.022, mau = TTR) => ds.map(p => [chom(co), mau, { p }]);
/** Dải sọc cảnh báo: tấm đen có n vạch vàng chéo, rộng w cao h, nằm ở p, quay r */
export const socCanhBao = (w, h, n, p, r = [0, 0, 0], nen = GANG, vach = DTH) => {
  const E = new THREE.Euler(...r), M = new THREE.Matrix4().makeRotationFromEuler(E), tai = (x, z) => { const v = new THREE.Vector3(x, 0, z).applyMatrix4(M); return [p[0] + v.x, p[1] + v.y, p[2] + v.z]; }, b = w / n;
  return [[thepH(w, h, 0.03, 0.008), nen, { p, r }], ...Array.from({ length: n }, (_, i) => { const x = -w / 2 + (i + 0.5) * b; return [tam([[-b * 0.45, -h * 0.44], [b * 0.02, -h * 0.44], [b * 0.45, h * 0.44], [-b * 0.02, h * 0.44]], 0.012, 0), vach, { p: tai(x, 0.016), r }]; })];
};
/** Dây xích xe tăng dài l, cao h, bản w; nằm dọc trục z */
export function xich(l, h, w) {
  const N = 44, R = h / 2, T = l - h, L = 2 * T + 6.2832 * R, ds = Array.from({ length: N }, (_, i) => { let s = i / N * L; const k = i % 2 ? 0.016 : -0.012; if (s < T) return [s - T / 2, R + k]; s -= T; if (s < Math.PI * R) { const a = s / R; return [T / 2 + Math.sin(a) * (R + k), Math.cos(a) * (R + k)]; } s -= Math.PI * R; if (s < T) return [T / 2 - s, -R - k]; s -= T; const a = s / R; return [-T / 2 - Math.sin(a) * (R + k), -Math.cos(a) * (R + k)]; });
  return thepT(ds.reverse(), w, 0.012);
}
