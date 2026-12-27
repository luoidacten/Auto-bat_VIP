// ĐỒ PHÉP DÙNG CHUNG cho tướng phép: hoa văn vẽ trên sàn, cột sáng, vỏ khiên, dải tơ bay, chữ bay.
import { THREE } from './toon.js';
import { mang, nam } from './tiemmay.js';
import { kh } from './danchung.js';
const KHO = new Map();
/** Hoa văn vẽ 2D, hệ trục đã đưa về tâm, bán kính 1. Ảnh giữ lại dùng nhiều lần theo ten */
export function anhVe(ten, ve, S = 512) { if (KHO.has(ten)) return KHO.get(ten); const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.translate(S / 2, S / 2); g.scale(S / 2, S / 2); g.lineJoin = g.lineCap = 'round'; ve(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; KHO.set(ten, t); return t; }
/** Tấm hoa văn nằm sàn, rộng r */
export function hoaVan(ten, r, ve, { mau = 0xffffff, mo = 1, y = 0.045, dung = false } = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), new THREE.MeshBasicMaterial({ map: anhVe(ten, ve), color: mau, transparent: true, opacity: mo, depthWrite: false, side: THREE.DoubleSide })); m.geometry.userData.rieng = true; if (!dung) { nam(m); m.position.y = y; } return m; }
/** Vẽ vòng, tia, đa giác cho gọn */
export const but = g => ({
  vong(r, w, c, a0 = 0, a1 = 7) { g.beginPath(); g.arc(0, 0, r, a0, a1); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }, dia(r, c, x = 0, y = 0) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); },
  tia(n, r0, r1, w, c, d = 0) { g.lineWidth = w; g.strokeStyle = c; for (let i = 0; i < n; i++) { const a = (i + d) / n * 6.283; g.beginPath(); g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); g.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1); g.stroke(); } },
  da(n, r, w, c, d = 0, buoc = 1) { g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i * buoc + d) / n * 6.283; g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, -Math.cos(a) * r); } g.lineWidth = w; g.strokeStyle = c; g.stroke(); },
  canh(n, r0, r1, rong, c, w = 0.012, vien = '#14121f') { for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * 6.283); g.beginPath(); g.moveTo(0, -r0); g.quadraticCurveTo(rong, -(r0 + r1) / 2, 0, -r1); g.quadraticCurveTo(-rong, -(r0 + r1) / 2, 0, -r0); g.fillStyle = Array.isArray(c) ? c[i % c.length] : c; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = vien; g.stroke(); } g.restore(); } },
  chu(ds, r, co, c) { g.fillStyle = c; g.font = `700 ${co}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...ds].forEach((k, i) => { g.save(); g.rotate(i / ds.length * 6.283); g.fillText(k, 0, -r); g.restore(); }); },
});
/** Ảnh mờ dần lên trên, cho cột sáng và màn sáng */
export const moDan = () => anhVe('moDan', g => { const l = g.createLinearGradient(0, 1, 0, -1); l.addColorStop(0, 'rgba(255,255,255,1)'); l.addColorStop(0.45, 'rgba(255,255,255,.75)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(-1, -1, 2, 2); }, 64);
/** Cột sáng dựng đứng, loe dần rồi tắt */
export function cotSang(C, x, z, r, cao, mau, giay = 0.5, { loi = 0xffffff, tre = 0 } = {}) { const g = new THREE.Group(), a = mang(new THREE.CylinderGeometry(r, r, cao, 20, 1, true), mau, 0.55), b = mang(new THREE.CylinderGeometry(r * 0.5, r * 0.5, cao, 14, 1, true), loi, 0.8); a.position.y = b.position.y = cao / 2; a.material.map = b.material.map = moDan(); g.add(a, b); C.he.them(g, giay, p => { g.position.set(x, 0, z); const k = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85; a.scale.set(k + 0.05, 1, k + 0.05); b.scale.set(k * k + 0.02, 1, k * k + 0.02); a.material.opacity = 0.55 * k; b.material.opacity = 0.85 * k; }, tre); return g; }
/** Vỏ khiên quanh người, còn(true) thì còn hiện */
export function voKhien(C, u, giay, mau, con, { luoi = 1, vien = 0xffffff, r = 0.95 } = {}) { const g = new THREE.Group(), a = mang(new THREE.IcosahedronGeometry(r, luoi), mau, 0.24), b = new THREE.LineSegments(new THREE.EdgesGeometry(a.geometry), new THREE.LineBasicMaterial({ color: vien, transparent: true, opacity: 0.6 })); a.geometry.userData.rieng = b.geometry.userData.rieng = true; g.add(a, b); C.he.them(g, giay, p => { g.visible = con(); g.position.set(u.x, 0.95 + (u.cao || 0), u.z); g.rotation.y = p * giay * 0.9; const k = p < 0.06 ? p / 0.06 : 1 + 0.025 * Math.sin(p * giay * 9); g.scale.set(k, k * 1.12, k); a.material.opacity = 0.24 * (p > 0.85 ? 0.5 + 0.5 * (Math.floor(p * 60) % 2) : 1); }); return g; }
/** Hạt bay lên quanh một vùng tròn, gọi mỗi khung */
export function bocLen(C, x, z, r, mau, { co = 0.09, y = 0.1, len = 1.6, song = 0.9, ti = 0.5, dep } = {}) { if (Math.random() > ti) return; const a = kh(0, 6.283), q = r * Math.sqrt(Math.random()); C.he.vun(x + Math.sin(a) * q, y, z + Math.cos(a) * q, 1, mau, { toa: 0.2, len, co, song, dep }); }
/** Vệt bóng nối hai điểm (dịch chuyển, tua lại) */
export function bongNoi(C, x, z, x1, z1, mau, n = 6, giay = 0.6) { for (let i = 0; i <= n; i++) { const m = mang(new THREE.CapsuleGeometry(0.26, 0.8, 4, 10), mau, 0.4); m.geometry.userData.rieng = true; C.he.them(m, giay, p => { m.position.set(x + (x1 - x) * i / n, 0.85, z + (z1 - z) * i / n); m.material.opacity = 0.42 * (1 - p); m.scale.setScalar(1 - p * 0.3); }, i * 0.035); } }
/** Dải lụa có viền mực nối hai điểm, gọi dat(q => [x, y, z], rộng, xoắn) mỗi khung với q từ 0 tới 1 */
export function dayLua(mau, n = 18, mo = 1) {
  const g = new THREE.Group(), ds = [[0x14121f, 1.45, 5], [mau, 1, 6]].map(([c, k, z]) => { const geo = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * 6), I = []; for (let i = 0; i < n; i++) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setIndex(I); const m = mang(geo, c, mo); m.frustumCulled = false; m.renderOrder = z; g.add(m); return { m, P, k, geo }; });
  return { g, mo(v) { for (const d of ds) d.m.material.opacity = v; }, dat(f, w = 0.1, xoan = 0) { const V = Array.from({ length: n + 1 }, (_, i) => f(i / n)), a = V[0], b = V[n], h = Math.atan2(b[0] - a[0], b[2] - a[2]), px = Math.cos(h), pz = -Math.sin(h); V.forEach(([x, y, z], i) => { const t = 0.5 + xoan * i / n, s = Math.sin(t) * w, c = Math.cos(t) * w; for (const { P, k } of ds) P.set([x + px * s * k, y + c * k, z + pz * s * k, x - px * s * k, y - c * k, z - pz * s * k], i * 6); }); for (const d of ds) d.geo.attributes.position.needsUpdate = true; } };
}
