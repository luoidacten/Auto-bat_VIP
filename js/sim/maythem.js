// MÁY VỚI MÓN CỦA CÁC BIẾN THỂ (santhem.js, sanquai.js): nhặt đồ, đi cổng, nấp Vùng Hư Ảnh, đánh quái và ác quỷ. mayrieng.js gọi, mỗi hàm một việc, chấm điểm bằng `VIEC.them` (triso.js).
// Vùng nguy hiểm (chông, cưa, đá, sét, lốc, đàn thú…) không cần việc riêng: chonHuong trong ai.js tự né qua R.bao. Chỉ dùng chỗ phe mình đang thấy.
import { kc, goc, diem, tiMau } from './toan.js';
import { VIEC } from './triso.js';
const dung0 = { mx: 0, mz: 0 }, K5 = ['s1', 's2', 's3', 'p', 's4'], V = VIEC.them, bo = q => { q.nghiT = -9; return null; };
const khongDi = (u, y) => { const r = { ...y }; if (u.gt.chieu[r.chieu]?.luotDi) delete r.chieu; return r; };
/** Cách kẻ địch gần nhất mà mình biết */
const ganDich = (T, p) => Math.min(99, ...[...T.hs.values()].filter(x => !x.chet && x.gap).map(x => kc(x.thay ? x.o : T.diem(x), p)));
const thayD = (tran, T, p) => !T.S || T.S.thayDiem(T.phe, p);

/** Chạy tới nhặt, vẫn đánh dọc đường nếu đang có địch trong tầm */
const nhat = (o, con, ten) => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => { if (!con()) return bo(q); q.toi = { x: o.x, z: o.z }; return { ...khongDi(u, y), mon: ten, ...dung0, ...diToi(tran, T, u, m, q, d, o, chonHuong) }; };
/** Đứng yên trong cổng cho tới khi được chuyển đi */
const diCong = (M, c) => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => { if (!M.dung(c) || u.congLuc > tran.t) return bo(q); q.toi = { x: c.x, z: c.z }; const r = { ...khongDi(u, y), mon: 'đi cổng', ...dung0 }; return kc(u, c) < 0.45 ? r : { ...r, ...diToi(tran, T, u, m, q, d, c, chonHuong) }; };
/** Đánh quái: có chiêu thì dùng chiêu (trừ chiêu cuối và chiêu lướt), không thì đánh thường */
const danhQuai = (v, chieu, ten) => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => {
  if (v.het || !(v.mau > 0)) return bo(q); q.toi = { x: v.x, z: v.z }; const k = kc(u, v) - v.r, g = goc(u, v), r = { ...y, mon: ten, vatDanh: v, danh: false, danhKhong: false, chieu: undefined };
  if (chieu) { const c = K5.find(c => { const C = u.gt.chieu[c]; return C && c !== 's4' && u.capC[c] > 0 && !C.luotDi && !C.giuTang && (C.st || C.st0 || C.smvl || C.smpt) && tran.dungDuoc(u, c) && k < Math.min(C.xa || C.dai || C.tam || 3, 9) - 0.2; }); if (c) return { ...r, ...dung0, chieu: c, ngamDat: g, xaDat: k + v.r }; }
  if (k <= u.cs.tam - 0.1 && (!u.gt.danh.xa || !tran.biChan(u, v))) return { ...r, danh: true, danhKhong: true, ngam: g, ...dung0, ...(v.chu ? chonHuong(tran, u, v, m, { cuLy: Math.max(v.r + u.r + 0.2, u.cs.tam * 0.85 + v.r) }) : {}) };
  return { ...r, ...diToi(tran, T, u, m, q, d, diem(v, goc(v, u), v.r + u.r + 0.3), chonHuong) };
};

export const VIEC_THEM = [
  // Bến Cảng: hàng tàu buôn ném lên; Học Viện: sách ma thuật
  function nhatDo(tran, T, u, m, q, h, them) {
    const M = tran.rieng.m, D = [...(M.tauHang?.do || []).filter(o => o.dat).map(o => [o, 'nhặt hàng', () => !o.xong]), ...(M.sachMa?.ds || []).map(o => [o, 'mở sách', () => !o.xong])]; if (!D.length) return; const yeu = tiMau(u); let b = null;
    for (const [o, ten, con] of D) { const k = kc(u, o); if (k > V.nhat.xa || !con() || !thayD(tran, T, o)) continue; const s = V.nhat.goc + V.nhat.dv * k + (yeu < 0.55 && (o.loai === 'mau' || o.loai === 'khien' || !M.tauHang) ? V.nhat.yeu : 0) - (h.thay && ganDich(T, o) < k ? 18 : 0); if (!b || s > b.s) b = { s, o, ten, con }; }
    if (b) them('nhat', b.s, { lam: nhat(b.o, b.con, b.ten), vatM: b.o });
  },
  // Cổng dịch chuyển: chạy trốn khi yếu máu, hoặc đi tắt khi địch ở gần đầu bên kia
  function cong(tran, T, u, m, q, h, them) {
    const M = tran.rieng.m.congDung; if (!M || u.congLuc + 4 > tran.t || u.troi > 0) return; const e = h.thay ? h.o : h.gap ? T.diem(h) : null, v = u.cs.tocChay; let b = null;
    for (const c of M.ds) { if (!M.dung(c)) continue; const p = M.kia(c), k = kc(u, c), toi = k / v + 0.6; if (k > V.cong.xa) continue;
      if (e && h.thay && tiMau(u) < V.cong.yeu && kc(e, p) > 9) { const den = Math.max(0, kc(e, c) - 2.5) / 3.7; if (den > toi - 0.9) { const s = V.cong.tron + V.cong.dv * k; if (!b || s > b.s) b = { s, c }; } }
      else if (e && !(h.thay && kc(u, e) < 9)) { const loi = kc(u, e) / v - toi - kc(p, e) / v; if (loi > 1.2 && tiMau(u) > 0.4) { const s = V.cong.tat + 4 * Math.min(4, loi); if (!b || s > b.s) b = { s, c }; } } }
    if (b) them('cong', b.s, { lam: diCong(M, b.c), vatM: b.c });
  },
  // Quái nhỏ đang áp sát mà không vướng tướng địch thì dọn (hạ được hồi máu)
  function quai(tran, T, u, m, q, h, them) {
    if (h.thay && kc(u, h.o) < Math.max(u.cs.tam, 4) + 1.5) return; let b = null, x = V.quai.xa; for (const v of tran.vat) if (v.quai && !v.chu && !v.het && v.mau > 0) { const k = kc(u, v); if (k < x) { x = k; b = v; } } if (b) them('quai', V.quai.goc + V.quai.dv * x, { lam: danhQuai(b, false, 'dọn quái'), vatM: b });
  },
  // Ác quỷ (hiện giữa sân, ai cũng nghe báo nên khỏi cần thấy): đủ máu và rảnh tay thì đánh; nó sắp gục thì tranh nhát cuối bằng mọi giá
  function acQuy(tran, T, u, m, q, h, them) {
    const v = tran.rieng.m.dinhMenh?.chu; if (!v || v.het || !(v.mau > 0)) return; const p = v.mau / v.mauMax, t = tiMau(u), gan = ganDich(T, u); if (t < 0.3 && p > 0.12) return;
    them('quai', V.acQuy.goc + V.acQuy.cuoi * (1 - p) + (t > 0.7 ? 8 : t < 0.45 ? V.acQuy.yeu : 0) + (h.thay && gan < 5 ? V.acQuy.vuong * p : 0) - Math.max(0, kc(u, v) - 8), { lam: danhQuai(v, true, 'đánh ác quỷ'), vatM: v });
  },
  // Vùng Hư Ảnh: yếu máu hoặc hết chiêu thì vào nấp chờ hồi, thấy địch tới sát thì thôi
  function huAnh(tran, T, u, m, q, h, them) {
    const M = tran.rieng.m.huAnh; if (!M || tran.lanhT !== undefined || h.thay && kc(u, h.o) < 7 || q.haNghi > tran.t) return; const het = ['s1', 's2', 's3'].filter(k => u.capC[k] > 0 && u.hoi[k] > 2).length; if (tiMau(u) > 0.55 && het < 2) return; let b = null, x = 11; for (const o of M.ds) { const k = kc(u, o); if (k < x) { x = k; b = o; } } if (!b) return;
    them('huAnh', V.huAnh.goc + V.huAnh.dv * x + (tiMau(u) < 0.4 ? 14 : 0), { vatM: b, lam: (tran, T, u, m, q, d, h, y, chonHuong, diToi) => { if (h.thay && kc(u, h.o) < Math.max(u.cs.tam, 4)) return bo(q); q.toi = { x: b.x, z: b.z }; const r = { ...khongDi(u, y), mon: 'nấp hư ảnh', ...dung0 }; if (kc(u, b) > b.r - 0.8) { q.haT = null; return { ...r, ...diToi(tran, T, u, m, q, d, b, chonHuong) }; } q.haT ??= tran.t; if (tran.t - q.haT > V.huAnh.giay) { q.haT = null; q.haNghi = tran.t + 9; return bo(q); } return { ...r, danh: false, danhKhong: false, chieu: undefined }; } });
  },
];
