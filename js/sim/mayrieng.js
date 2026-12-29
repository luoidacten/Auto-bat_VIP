// MÁY VỚI ĐẶC TRƯNG CỦA SÂN: chạy về chỗ an toàn khi cả sân sắp nguy (dung nham, sóng thần), đánh cho cây đổ đè địch. Vùng nguy hiểm nhỏ (chông, rào điện, thùng rơi) thì chonHuong trong ai.js tự né qua R.bao.
// Chỉ đọc chỗ đứng của địch khi đang thấy.
import { kc, goc, diem } from './toan.js';
import { VIEC } from './triso.js';
import { BAY, RG } from './riengso.js';
import { VIEC_MOI } from './maymoi.js';
import { VIEC_THEM } from './maythem.js';
const dung0 = { mx: 0, mz: 0 }, K5 = ['s1', 's2', 's3', 'p', 's4'];
const khongChieuDi = (u, y) => { if (u.gt.chieu[y.chieu]?.luotDi) delete y.chieu; return y; };
/** Chỗ địch sẽ đứng sau s giây nếu cứ đi như bây giờ */
export const doan = (d, s) => ({ x: d.x + d.vx * s, z: d.z + d.vz * s, r: d.r });
/** Đánh một vật đếm đòn (cây khổng lồ, chum lửa). chieu: phải dùng chiêu chứ không phải đòn thường */
export const danhBia = (o, chieu, con, ten) => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => {
  if (!con()) { q.nghiT = -9; return null; } q.toi = { x: o.x, z: o.z }; const k = kc(u, o) - o.r, g = goc(u, o), r = { ...y, mon: ten, vatDanh: o.v, danh: false, danhKhong: false, chieu: undefined };
  if (chieu) { const c = K5.find(c => { const C = u.gt.chieu[c]; return C && c !== 's4' && u.capC[c] > 0 && !C.luotDi && (C.st || C.st0 || C.smvl || C.smpt) && tran.dungDuoc(u, c) && k < Math.min(C.xa || C.dai || C.tam || 3, 9) - 0.2; }); if (c) return { ...r, ...dung0, chieu: c, ngamDat: g, xaDat: k + o.r }; if (k < 1.4) return { ...r, ...dung0 }; }
  else if (k <= u.cs.tam - 0.1 && (!u.gt.danh.xa || !tran.biChan(u, o.v))) return { ...r, ...dung0, danh: true, danhKhong: true, ngam: g }; return { ...r, ...diToi(tran, T, u, m, q, d, diem(o, goc(o, u), o.r + u.r + 0.3), chonHuong) };
};
/** Chạy về chỗ an toàn mà o.nap() chỉ: { lan, den: còn mấy giây, an(p): chỗ này an toàn không, cho(u): các chỗ chạy tới được, co: đang nguy mà chưa tới thì vẫn cố }.
 *  Tới nơi rồi thì vẫn đánh như thường, miễn là không bước ra ngoài chỗ an toàn */
export const veAnToan = (o, ten) => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => {
  const N = o.nap(); if (!N) { q.nghiT = -9; q.napT = null; return null; }
  if (q.napT?.lan !== N.lan) { let b = null, x = 1e9; const B = tran.bans(u); for (const p of N.cho(u)) { const s = kc(u, p) + (h.thay && kc(h.o, p) < 2 ? 2 : 0) + B.filter(b => kc(b, p) < 1).length * 3; if (s < x) { x = s; b = p; } } q.napT = { lan: N.lan, p: b }; }
  const p = q.napT.p; if (!p) return null; q.toi = p; const r = { ...khongChieuDi(u, { ...y }), mon: ten };
  if (N.an(u)) { const x = y.mx || 0, z = y.mz || 0; return x || z ? N.an({ x: u.x + x * 0.6, z: u.z + z * 0.6, r: u.r, ben: u.ben }) ? r : { ...r, ...dung0 } : r; }
  if (!N.co && kc(u, p) > u.cs.tocChay * (N.den + 0.9) + 1.5) return null; return { ...r, ...dung0, ...diToi(tran, T, u, m, q, d, p, chonHuong) };
};

/** ds: địch đang thấy, hoặc vừa khuất dưới 1,5 giây (thường là sau chính cái cây) thì tính theo chỗ thấy cuối */
export function viecRieng(tran, T, u, m, q, h, them) {
  const R = tran.rieng, M = R.m, V = VIEC.bay, t = tran.t, e = h.thay ? h.o : null, ds = [...T.hs.values()].filter(x => !x.chet && x.gap && t - x.t < 1.5).map(x => x.thay ? x.o : { x: x.x, z: x.z, vx: x.vx * 0.5, vz: x.vz * 0.5, r: 0.5 }), trung = (f, s) => ds.some(d => f(doan(d, 0.2)) && f(doan(d, Math.min(1, s))));
  if (M.coThu && ds.length && !(q.nghiBay > t)) { let b = null; for (const o of M.coThu.ds) { const thieu = M.coThu.can() - o.dem; if (o.tt !== 0 || thieu > 2 || kc(u, o) > BAY.xa) continue; const g = goc(u, o), f = p => o.trong(p, g); if (!trung(f, 0.6 + 0.6 * thieu)) continue; const s = V.goc + (thieu === 1 ? V.trung + 4 : 18) + BAY.dv * Math.max(0, kc(u, o) - 5); if (!b || s > b.s) b = { o, s }; } if (b) them('bay', b.s, { lam: danhBia(b.o, true, () => b.o.tt === 0, 'đánh cây'), vatM: b.o }); }
  for (const o of R.ds) if (typeof o.nap === 'function' && o.nap()) them('nap', BAY.nap, { lam: veAnToan(o, 'về chỗ an toàn') });
  for (const f of VIEC_MOI) f(tran, T, u, m, q, h, them, { trung, ds, e }); for (const f of VIEC_THEM) f(tran, T, u, m, q, h, them);
}
