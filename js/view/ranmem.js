// Thân rắn mềm: một ống uốn theo dãy điểm, tính lại mỗi khung. Đuôi đi theo đúng đường đầu đã bò qua (dây kéo theo) nên lúc nào cũng lượn chữ S.
import { THREE, toon } from './toon.js';
import { luoi } from './toon.js';
const A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3(), Q = new THREE.Quaternion(), T0 = new THREE.Vector3(), C = new THREE.Color();
/** n: số khúc, m: số cạnh, r(t): bán kính, mau(t, a): màu (a = 0 là lưng, ±π là bụng), dep(t): bẹt bớt theo chiều cao */
export function ongRan({ n = 36, m = 14, r, mau, dep = () => 1, chat = toon({ theoDinh: true, vien: 0xffffff, doVien: 0.3 }) }) {
  const V = (n + 1) * m, P = new Float32Array(V * 3), Nr = new Float32Array(V * 3), Co = new Float32Array(V * 3), S = new Float32Array(V), I = [], hinh = luoi([[new THREE.PlaneGeometry(0.01, 0.01), 0xffffff]], chat);
  for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) { const a = j / m * 6.2832, k = i * m + j; C.set(mau(i / n, a > 3.1416 ? a - 6.2832 : a)); Co.set([C.r, C.g, C.b], k * 3); S[k] = 1; if (i < n) { const b = i * m + (j + 1) % m; I.push(k, k + m, b, b, k + m, b + m); } }
  const g = new THREE.BufferGeometry(), at = (x, s) => { const b = new THREE.BufferAttribute(x, s); b.setUsage(THREE.DynamicDrawUsage); return b; }; g.setAttribute('position', at(P, 3)); g.setAttribute('normal', at(Nr, 3)); g.setAttribute('muot', at(Nr.slice(), 3)); g.setAttribute('color', new THREE.BufferAttribute(Co, 3)); g.setAttribute('sang', new THREE.BufferAttribute(S, 1)); g.setIndex(I);
  hinh.geometry.dispose(); hinh.geometry = g; hinh.frustumCulled = false; hinh.children.forEach(v => { v.geometry = g; v.frustumCulled = false; });
  /** ds: n + 1 điểm từ chót đuôi tới đầu */
  return { hinh, n, dat(ds, phong = 1) {
    N.set(0, 1, 0); T0.set(0, 0, 0); for (let i = 0; i <= n; i++) {
      A.copy(ds[Math.min(n, i + 1)]).sub(ds[Math.max(0, i - 1)]); if (A.lengthSq() < 1e-10) A.copy(T0.lengthSq() ? T0 : B.set(0, 0, 1)); A.normalize(); if (i) { Q.setFromUnitVectors(T0, A); N.applyQuaternion(Q); } N.addScaledVector(A, -N.dot(A)); if (N.lengthSq() < 1e-6) N.set(0, 0, -1); N.normalize(); T0.copy(A); B.crossVectors(N, A);
      const t = i / n, R = r(t) * phong, d = dep(t); for (let j = 0; j < m; j++) { const a = j / m * 6.2832, c = Math.cos(a), s = Math.sin(a), k = (i * m + j) * 3; const nx = N.x * c + B.x * s, ny = N.y * c + B.y * s, nz = N.z * c + B.z * s; P[k] = ds[i].x + (N.x * c * d + B.x * s) * R; P[k + 1] = ds[i].y + (N.y * c * d + B.y * s) * R; P[k + 2] = ds[i].z + (N.z * c * d + B.z * s) * R; Nr[k] = nx; Nr[k + 1] = ny; Nr[k + 2] = nz; }
    }
    g.attributes.muot.array.set(Nr); for (const q of ['position', 'normal', 'muot']) g.attributes[q].needsUpdate = true;
  } };
}
/** Đuôi đi theo: so khúc, mỗi khúc dài d. theo(x, z, g, dt) dời khúc đầu tới (x, z), các khúc sau bị kéo theo */
export function duoiTheo(so, d, y = 0.2) {
  const P = Array.from({ length: so }, () => new THREE.Vector3()); let co = false, t = 0;
  return { P, theo(x, z, g, dt, luon = 0.5) {
    t += dt || 0; if (!co || Math.hypot(P[0].x - x, P[0].z - z) > 4) { co = true; for (let i = 0; i < so; i++) { const l = i * d, s = Math.sin(l * 2.6) * luon * Math.min(1, l); P[i].set(x - Math.sin(g) * l * 0.86 + Math.cos(g) * s, y, z - Math.cos(g) * l * 0.86 - Math.sin(g) * s); } }
    P[0].set(x, y, z); for (let i = 1; i < so; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1e-4; b.x = a.x + dx / l * d; b.z = a.z + dz / l * d; } return P;
  }, lai() { co = false; } };
}
