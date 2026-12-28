// ĐỒ NGHỀ SÚNG: đạn vạch sáng, lửa đầu nòng, vỏ đạn, vòng nạp đạn dưới chân. Dùng chung cho các tướng có băng đạn.
import { THREE } from './toon.js';
import { kh } from './danchung.js';
const khoM = new Map(), M = c => { if (!khoM.has(c)) khoM.set(c, new THREE.MeshBasicMaterial({ color: c })); return khoM.get(c); }, HOP = new THREE.BoxGeometry(1, 1, 1);
const thanh = (c, r, d, z = 0) => { const m = new THREE.Mesh(HOP, M(c)); m.scale.set(r, r, d); m.position.z = z; return m; };
/** Lửa đầu nòng: sao bốn cánh, vệt ngắn, một cụm khói và vỏ đạn văng sang phải */
export function loaNong(C, u, g, mau, { co = 1, dai = 1, y = 1.12, khoi = true, vo = 0xffcf5a } = {}) {
  const s = Math.sin(g), c = Math.cos(g), M = C.nong?.(u), x = M ? M.x + s * 0.08 : u.x + s * dai, z = M ? M.z + c * 0.08 : u.z + c * dai; if (M) y = M.y; C.he.hinh('sao4', mau, x, y, z, 1 * co, { song: 0.09, quay: kh(-0.3, 0.3) }); C.he.hinh('sao4', 0xffffff, x, y, z, 0.52 * co, { song: 0.07, quay: kh(-0.3, 0.3) }); C.he.vet(x, z, g, 0.9 * co, 0.24 * co, mau, { y, song: 0.09 });
  if (khoi) C.he.hinh('khoi', 0xd4d8e2, x + s * 0.15, y + 0.06, z + c * 0.15, 0.4 * co, { song: 0.32, no: 2, mo: 0.55 }); if (vo) C.he.vun(u.x + s * 0.3 - c * 0.15, y, u.z + c * 0.3 + s * 0.15, 1, vo, { toa: 0.4, hx: -c * 2, hz: s * 2, len: 3.4, co: 0.055, song: 0.9, dep: 0.5 });
}
/** Hình một viên đạn: lõi trắng, vỏ màu kéo dài. nong: miệng nòng cách người bao xa (0: không vẽ lửa) */
export const danVach = (mau, { dai = 0.6, rong = 0.1, loi = 0xffffff, tieng = 'sung', nong = 1, co = 1, vo = 0xffcf5a, khoi = true, duoi = 0 } = {}) => Object.assign((C, u, p, e) => {
  if (nong) loaNong(C, u, e?.huong ?? u.g, mau, { co, dai: nong, vo, khoi }); const g = new THREE.Group(); g.add(thanh(mau, rong, dai * 1.7, -dai * 0.5), thanh(loi, rong * 0.6, dai, 0.03)); let i = 0;
  g.scale.z = 0.2; const d0 = p.di ?? 0.5; return { g, y: 1.1, cap(q, x, z) { g.scale.z = Math.min(1, 0.2 + Math.max(0, q.di - d0) / (dai * 1.6)); if (duoi && i++ % 2 === 0) C.he.vet(x - Math.sin(q.huong) * duoi, z - Math.cos(q.huong) * duoi, q.huong, duoi, rong * 1.6, mau, { y: 1.1, song: 0.16 }); } };
}, { tieng });
/** Sự kiện băng đạn: vòng nạp chạy quanh chân, tiếng lên đạn */
export const XL_SUNG = {
  napDan(e, u, d, C) {
    C.keu('napDan'); const n = 44, geo = new THREE.RingGeometry(0.66, 0.79, n, 1, Math.PI / 2, -Math.PI * 2), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: u.gt.mau, transparent: true, opacity: 0.95, depthWrite: false, side: 2 })); geo.userData.rieng = true; m.rotation.x = -Math.PI / 2; m.renderOrder = 3; u.vongNap = m;
    C.he.them(m, e.giay, p => { m.position.set(u.x, 0.07, u.z); m.visible = u.vongNap === m && u.bang.nap > 0 && !u.guc && !(u.tang > 0); geo.setDrawRange(0, Math.max(1, Math.floor(p * n)) * 6); });
  },
  napXong(e, u, d, C) { C.keu('lenDan'); if (!(u.tang > 0)) C.he.vong(u.x, u.z, 0.95, 0xffffff, { song: 0.2, r0: 0.6 }); },
  themDan(e, u, d, C) { C.keu('lenDan'); },
  khoiMo(e, u, d, C) { C.keu('khoi'); C.he.bui(e.x, e.z, 14, { co: 0.95, toa: e.r, mau: 0xaab0be, y: 0.5 }); C.he.bui(e.x, e.z, 7, { co: 0.7, toa: e.r * 0.6, mau: 0xffffff, y: 1 }); },
};
