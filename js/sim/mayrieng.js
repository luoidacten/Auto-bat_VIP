// MÁY DÙNG MÓN RIÊNG CỦA SÂN (AI_SUONG_MU.md mục 6, dòng "Dùng bẫy trên sân"): bấm cần khi địch đang hoặc sắp vào vùng trúng, đánh cột đang tích điện, đánh đổ cây, nhặt và ném Lõi Lửa, nấp Đại Triều.
// Chỉ đọc chỗ đứng của địch khi đang thấy; khuất thì không bấm bừa.
import { kc, goc, hyp, diem, lechGoc } from './toan.js';
import { VIEC } from './triso.js';
import { BAY, RG } from './riengso.js';
import { VIEC_MOI } from './maymoi.js';
const dung0 = { mx: 0, mz: 0 }, K5 = ['s1', 's2', 's3', 'p', 's4'];
const khongGong = (u, y, k) => { if (k < 3.5 && u.gt.chieu[y.chieu]?.giu) delete y.chieu; return y; };
const khongChieuDi = (u, y) => { if (u.gt.chieu[y.chieu]?.luotDi) delete y.chieu; return y; };
/** Chỗ địch sẽ đứng sau s giây nếu cứ đi như bây giờ */
export const doan = (d, s) => ({ x: d.x + d.vx * s, z: d.z + d.vz * s, r: d.r });
/** Tới một món phải bấm rồi đứng yên. Địch đã ra khỏi vùng trúng, hoặc mình vừa trúng đòn hai lần, thì bỏ */
export const bamNut = (n, con) => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => {
  if (tran.t < n.luc || (con && !con())) { q.nghiT = -9; return null; } q.toi = { x: n.x, z: n.z }; const k = kc(u, n), dang = n.bam[u.ben] || 0; if (dang > 0.05) q.bamLan = tran.t; else if (q.bamLan && tran.t - q.bamLan < 0.3 && k < 1.2) { q.bamHong = (q.bamHong || 0) + 1; q.bamLan = 0; if (q.bamHong >= 2) { q.bamHong = 0; q.nghiBay = tran.t + 4; q.nghiT = -9; return null; } }
  if (k < 0.95) return { ...y, mon: 'bấm cần', ...dung0, danh: false, danhKhong: false, chieu: undefined }; return { ...khongGong(u, khongChieuDi(u, { ...y }), k), mon: 'bấm cần', ...dung0, ...diToi(tran, T, u, m, q, d, n, chonHuong) };
};
/** Đánh một vật đếm đòn (cột tích điện, cây nghiêng). chieu: phải dùng chiêu chứ không phải đòn thường */
const danhBia = (o, chieu, con) => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => {
  if (!con()) { q.nghiT = -9; return null; } q.toi = { x: o.x, z: o.z }; const k = kc(u, o) - o.r, g = goc(u, o), r = { ...y, mon: chieu ? 'đánh cây' : 'đánh cột', vatDanh: o.v, danh: false, danhKhong: false, chieu: undefined };
  if (chieu) { const c = K5.find(c => { const C = u.gt.chieu[c]; return C && c !== 's4' && u.capC[c] > 0 && !C.luotDi && (C.st || C.st0 || C.smvl || C.smpt) && tran.dungDuoc(u, c) && k < Math.min(C.xa || C.dai || C.tam || 3, 9) - 0.2; }); if (c) return { ...r, ...dung0, chieu: c, ngamDat: g, xaDat: k + o.r }; if (k < 1.4) return { ...r, ...dung0 }; }
  else if (k <= u.cs.tam - 0.1 && (!u.gt.danh.xa || !tran.biChan(u, o.v))) return { ...r, ...dung0, danh: true, danhKhong: true, ngam: g }; return { ...r, ...diToi(tran, T, u, m, q, d, diem(o, goc(o, u), o.r + u.r + 0.3), chonHuong) };
};
/** Nấp sau vật cao cho sóng qua */
const napTrieu = o => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => {
  if (o.tt === 0) { q.nghiT = -9; q.napT = null; return null; } if (q.napT?.lan !== o.lan) { let b = null, x = 1e9; const W = []; for (const c of tran.san.cot) { if (c.w && (c.l > c.w.nua - 0.8 || c.l < -c.w.nua + 0.8)) continue; const p = { x: c.x, z: c.z - o.s * (c.r + u.r + 0.12), r: u.r, ben: u.ben }; if (Math.abs(p.x) > tran.bien.w - 0.7 || Math.abs(p.z) > tran.bien.h - 0.7) continue; const s = kc(u, p) + (h.thay && kc(h.o, p) < 2 ? 2 : 0) + tran.bans(u).filter(b => kc(b, p) < 1).length * 3; if (s < x && !tran.chamVat(p) && o.che(p)) { x = s; b = p; } } q.napT = b ? { ...b, lan: o.lan } : { lan: o.lan, x: NaN }; }
  const p = q.napT; if (Number.isNaN(p.x)) return null; q.toi = p; const k = kc(u, p), den = o.tt === 1 ? RG.daiTrieu.bao - o.t : 0; if (k < 0.3) return { ...khongChieuDi(u, { ...y }), mon: 'nấp sóng', ...dung0 }; if (k > u.cs.tocChay * (den + 0.9) + 1.5) return null; return { ...khongChieuDi(u, { ...y }), mon: 'nấp sóng', ...dung0, ...diToi(tran, T, u, m, q, d, p, chonHuong) };
};
const nhatLoi = l => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => { if (!l.co || u.loiLua) { q.nghiT = -9; return null; } q.toi = l; return { ...khongChieuDi(u, { ...y }), mon: 'nhặt lõi', ...dung0, ...diToi(tran, T, u, m, q, d, l, chonHuong) }; };
/** Đang cầm Lõi Lửa: vào tầm thì ném, không thì cứ đánh như thường. Trả về true nếu bấm ném */
export function nemLoi(tran, u, h, y) {
  if (!u.loiLua) return; const e = h?.thay ? h.o : null, k = e ? kc(u, e) : 99; delete y.chieu; if (e && k > BAY.nem[0] && k < BAY.nem[1] && !tran.biChan(u, e, 0.1)) { const p = doan(e, RG.loi.bay * 0.8); y.chieu = 's1'; y.ngamDat = goc(u, p); y.xaDat = kc(u, p); } else if (u.loiT > RG.loi.giu - 0.5) { const g = e ? goc(e, u) : u.g; y.chieu = 's1'; y.ngamDat = e && k <= BAY.nem[0] ? goc(u, e) : g; y.xaDat = RG.loi.xa; }
}

export function viecRieng(tran, T, u, m, q, h, them) {
  const R = tran.rieng, M = R.m, V = VIEC.bay, t = tran.t, e = h.thay ? h.o : null, ds = [...T.hs.values()].filter(x => x.thay && !x.chet).map(x => x.o), toc = u.cs.tocChay;
  const trung = (f, s) => ds.some(d => f(doan(d, 0.2)) && f(doan(d, Math.min(1, s)))), minh = f => f(u);
  if (!(q.nghiBay > t) && !u.loiLua) {
    let b = null; for (const n of R.nut) { if (t < n.luc || n.khoa?.() || !R.trong(n) || n.may === false) continue; const k = kc(u, n), xong = Math.max(0, k - 0.9) / toc + n.giu + n.sau; if (k > BAY.xa || n.trong(n)) continue; const s = V.goc + (trung(n.trong, xong) ? V.trung : 0) + (n.loi?.(tran, T, u, h, q) || 0) + BAY.dv * Math.max(0, k - 1) - (e && kc(e, n) < Math.max(2, e.cs.tam * 0.6) ? 25 : 0) + (n.bam[u.ben] > 0 ? 12 : 0); if (!b || s > b.s) b = { s, n }; } if (b && b.s > 35) them('bay', b.s, { lam: bamNut(b.n), vatM: b.n });
    if (M.thuLoi && ds.length) for (const a of M.thuLoi.cot) { if (!a.nap || kc(u, a) > BAY.xa + 1) continue; const g = goc(u, a), f = p => M.thuLoi.trong(p, a, g); if (f(u) || !trung(f, 0.7)) continue; them('bay', V.goc + V.trung + BAY.dv * Math.max(0, kc(u, a) - a.r - u.cs.tam), { lam: danhBia(a, false, () => a.nap), vatM: a }); break; }
    if (M.coThu && ds.length) { const o = M.coThu; if (o.tt === 0 && o.dem === RG.coThu.can - 1 && kc(u, o) < BAY.xa) { const g = goc(u, o), f = p => o.trong(p, g); if (trung(f, 0.8)) them('bay', V.goc + V.trung + 4, { lam: danhBia(o, true, () => o.tt === 0), vatM: o }); } }
  }
  if (M.daiTrieu && M.daiTrieu.tt > 0) them('nap', BAY.nap, { lam: napTrieu(M.daiTrieu) });
  if (M.loi && !u.loiLua && t > (q.nghiLoi || 0)) { let b = null, x = BAY.nhatXa; for (const l of M.loi.ds) { const k = kc(u, l); if (l.co && k < x && T.S.thayDiem(T.phe, l)) { x = k; b = l; } } if (b) them('loi', BAY.nhat + BAY.dv * x + (e ? 14 : 0), { lam: nhatLoi(b), vatM: b }); }
  for (const f of VIEC_MOI) f(tran, T, u, m, q, h, them, { trung, ds, e });
}
export { lechGoc, hyp };
