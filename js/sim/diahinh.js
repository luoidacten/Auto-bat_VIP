// ĐỊA HÌNH: tường nứt, cổng đá xoay, thùng nổ, cổng dịch chuyển, ngọc phù. Khai ở `tuong`, `thung`, `cong`, `phu` của từng sân (data.js). Tất cả đều tự thêm.
// Vật của sân có u = 0.5: phép thử (v.u - u.ben) % 2 luôn khác 0 nên ai cũng đánh được, `dia: true` để máy không tự đánh vào.
import { DT, raiTuong } from './data.js';
import { goc, kc, lechGoc, hyp } from './toan.js';
export const DH = { thungNgoi: 0.45, thungLai: 14, thungR: 2.2, thungSt: [80, 8], thungDay: 2.5, congHoi: 3.5, congR: 0.62, phuTu: 8, phuMoi: 13, phuGiay: 6, gian: 0.15, toc: 0.25, khien: [60, 0.07], nutTuong: 1.5 };
const LOAI = ['gian', 'toc', 'khien'];
/** Ngọc phù Cuồng Nộ cộng sát thương qua móc chung của đồ */
const MON_PHU = { nhan: (tr, u) => u.phuGian > tr.t ? 1 + DH.gian : 1 };

export class DiaHinh {
  constructor(tr, san) {
    this.tr = tr; this.thung = (san.thung || []).map(([x, z]) => ({ x, z, luc: 0, v: null })); this.cong = (san.cong || []).map(([x, z], i) => ({ x, z, i })); this.phu = (san.phu || []).map(([x, z], i) => ({ x, z, i, co: false, loai: null, lan: 0, luc: DH.phuTu })); this.so = Math.floor(tr.rnd() * 3); this.xoay = [];
    if (san.tuong) {                                                             // mỗi trận một bản riêng, vì tường nứt vỡ được và cổng đá thì quay
      const tuong = san.tuong.map(w => ({ ...w, con: w.nut || 0, vo: false })); tr.san = { ...san, tuong, cot: [...san.cot.filter(c => !c.w), ...raiTuong(tuong)] }; this.xoay = tuong.filter(w => w.xoay);
    }
    if (this.phu.length) for (const u of tr.tuong) u.mon.push(MON_PHU);
  }
  themNguoi(u) { u.mon.push(MON_PHU); }
  datThung(q) {
    const tr = this.tr; q.v = tr.themVat({ loai: 'thungNo', u: 0.5, dia: true, x: q.x, z: q.z, r: 0.42, mauMax: 1, don: true, can: { x: q.x, z: q.z, r: 0.42 }, dat: true, vo: (t, v, vi) => { q.v = null; q.luc = t.t + DH.thungLai; if (vi === 'rot') q.luc = 1e9; else this.chamNgoi(q); } });
  }
  /** Thùng trúng đòn: ngòi cháy một nhịp cho người ta kịp chạy, rồi nổ hất văng mọi người xung quanh, kể cả người bắn */
  chamNgoi(q) {
    const tr = this.tr; tr.bao('dhNgoi', { x: q.x, z: q.z, r: DH.thungR, giay: DH.thungNgoi });
    tr.themVat({ loai: 'thungChay', u: 0.5, dia: true, x: q.x, z: q.z, r: 0.42, nguy: DH.thungR + 0.2, nguyNang: 1.8, song: DH.thungNgoi, can: { x: q.x, z: q.z, r: 0.42 }, dat: false, tan: (t, v) => {
      t.bao('dhNo', { x: v.x, z: v.z, r: DH.thungR });
      for (const d of t.tuong) if (d.mau > 0 && !d.bat && !(d.vang > 0) && !d.n.bamRe && kc(d, v) < DH.thungR + d.r * 0.5) { t.satThuong(null, d, DH.thungSt[0] + DH.thungSt[1] * d.cap, 'phep', { chieu: 'thung', huong: goc(v, d) }); t.day(d, kc(v, d) > 0.1 ? goc(v, d) : 0, DH.thungDay, t.tuong[d.ben ^ 1]); }
      for (const e of this.thung) if (e.v && kc(e, v) < DH.thungR + 0.4) t.danhVat(e.v, 1, t.tuong[0]);                      // nổ dây chuyền
      for (const w of t.san.tuong || []) if (w.nut && !w.vo && gan(w, v) < DH.thungR) this.vo(w);
    } });
  }
  /** Tường nứt trúng một chiêu; đủ số lần thì sập */
  trung(w, vi) { if (!w.nut || w.vo || w.luc === this.tr.t) return; w.luc = this.tr.t; if (--w.con <= 0) return this.vo(w, vi); this.tr.bao('dhNut', { x: w.x, z: w.z, con: w.con }); }
  vo(w) { if (w.vo) return; const tr = this.tr; w.vo = true; tr.san.cot = tr.san.cot.filter(c => c.w !== w); tr.bao('dhVo', { x: w.x, z: w.z, dx: w.dx, dz: w.dz, nua: w.nua }); }
  /** Chiêu quét trúng tường nứt nào */
  quet(H, trongVung) { for (const w of this.tr.san.tuong || []) if (w.nut && !w.vo && this.tr.san.cot.some(c => c.w === w && trongVung(H, c))) this.trung(w); }
  /** Vật (tướng hoặc đạn) bước vào cổng thì ra cổng kia, giữ nguyên hướng */
  sangCong(p, r) { for (const c of this.cong) if (kc(p, c) < r) { const o = this.cong[c.i ^ 1]; if (Math.abs(o.x) > this.tr.bien.w || Math.abs(o.z) > this.tr.bien.h) return null; return [c, o]; } return null; }
  buoc() {
    const tr = this.tr;
    for (const q of this.thung) if (!q.v && tr.t >= q.luc && Math.abs(q.x) < tr.bien.w && Math.abs(q.z) < tr.bien.h && !tr.tuong.some(u => u.mau > 0 && kc(u, q) < 1)) this.datThung(q);
    for (const w of this.xoay) { w.g = (w.g ?? Math.atan2(w.dz, w.dx)) + w.xoay * DT; w.dx = Math.cos(w.g); w.dz = Math.sin(w.g); for (const c of tr.san.cot) if (c.w === w) { c.x = w.x + w.dx * c.l; c.z = w.z + w.dz * c.l; } for (const u of tr.tuong) if (u.mau > 0 && !u.bay && !u.bat && kc(u, w) < w.nua + 1) tr.nhich(u, 0, 0); }
    if (this.cong.length) {
      for (const u of tr.tuong) if (u.mau > 0 && !u.bat && !(u.vang > 0) && !(u.congLuc > tr.t)) { const s = this.sangCong(u, DH.congR); if (!s) continue; const [c, o] = s, x = u.x, z = u.z, g = u.bay ? Math.atan2(u.bay.dx, u.bay.dz) : u.vx || u.vz ? Math.atan2(u.vx, u.vz) : goc(o, { x: 0, z: 0 }), v = tr.san.vuc && !u.bay ? goc(o, { x: 0, z: 0 }) : g; u.congLuc = tr.t + DH.congHoi; u.x = o.x + Math.sin(v) * 0.9; u.z = o.z + Math.cos(v) * 0.9; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; tr.bao('dhCong', { u: u.ben, x, z, x1: u.x, z1: u.z }); }
      for (const p of tr.dan) if (!p.het && !p.daCong && !p.cung) { const s = this.sangCong(p, DH.congR); if (!s) continue; const [c, o] = s; p.daCong = true; p.x += o.x - c.x; p.z += o.z - c.z; p.x0 = p.x; p.z0 = p.z; tr.bao('dhCongDan', { x: o.x, z: o.z }); }
    }
    for (const h of this.phu) {
      if (!h.co) { if (tr.t >= h.luc && Math.abs(h.x) < tr.bien.w - 0.5 && Math.abs(h.z) < tr.bien.h - 0.5) { h.co = true; h.loai = LOAI[(this.so + h.lan++) % 3]; tr.bao('dhPhu', { i: h.i, x: h.x, z: h.z, loai: h.loai }); } continue; }
      if (Math.abs(h.x) > tr.bien.w || Math.abs(h.z) > tr.bien.h || (tr.lua !== null && hyp(h.x, h.z) > tr.lua)) { h.co = false; h.luc = 1e9; continue; }
      // chạm cùng lúc thì ai gần hơn lấy, ngang nhau thì bốc thăm
      const ds = tr.tuong.filter(u => u.mau > 0 && !u.bay && !(u.vang > 0) && kc(u, h) < 0.45 + u.r); if (!ds.length) continue; if (ds.length > 1) ds.sort((a, b) => kc(a, h) - kc(b, h) || 0); const u = ds.length > 1 && Math.abs(kc(ds[0], h) - kc(ds[1], h)) < 0.03 && tr.rnd() < 0.5 ? ds[1] : ds[0]; h.co = false; h.luc = tr.t + DH.phuMoi; tr.bao('dhNhat', { u: u.ben, x: h.x, z: h.z, loai: h.loai });
      if (h.loai === 'gian') u.phuGian = tr.t + DH.phuGiay; else if (h.loai === 'toc') { u.nhanh.push({ m: DH.toc, t: DH.phuGiay }); u.phuToc = tr.t + DH.phuGiay; } else tr.taoKhien(u, DH.khien[0] + DH.khien[1] * u.mauMax, DH.phuGiay);
    }
  }
}
/** Khoảng cách từ p tới bức tường w */
export function gan(w, p) { const s = Math.max(-w.nua, Math.min(w.nua, (p.x - w.x) * w.dx + (p.z - w.z) * w.dz)); return hyp(p.x - w.x - w.dx * s, p.z - w.z - w.dz * s); }
/** Đoạn a→b (dày thêm rong) có chạm bức tường cao w không. Kết quả như xét từng mẩu cột nhỏ của `raiTuong` nhưng chỉ tính một lần */
export function chanDoan(w, a, b, rong) {
  const R = w.day + rong, L = w.nua - w.day * 0.4, ax = a.x - w.x, az = a.z - w.z, bx = b.x - w.x, bz = b.z - w.z, s0 = ax * w.dx + az * w.dz, t0 = ax * w.dz - az * w.dx, s1 = bx * w.dx + bz * w.dz, t1 = bx * w.dz - bz * w.dx;
  if ((t0 > R && t1 > R) || (t0 < -R && t1 < -R) || (s0 > L + R && s1 > L + R) || (s0 < -L - R && s1 < -L - R)) return false;
  if (t0 * t1 < 0) { const s = s0 + (s1 - s0) * t0 / (t0 - t1); if (s > -L && s < L) return true; }
  const R2 = R * R, dau = (s, t) => { const e = s > L ? s - L : s < -L ? s + L : 0; return e * e + t * t < R2; }; if (dau(s0, t0) || dau(s1, t1)) return true;
  const ds = s1 - s0, dt = t1 - t0, l2 = ds * ds + dt * dt || 1; for (const e of [-L, L]) { const k = Math.max(0, Math.min(1, ((e - s0) * ds - t0 * dt) / l2)), x = s0 + ds * k - e, y = t0 + dt * k; if (x * x + y * y < R2) return true; } return false;
}
/** Đoạn a→b có cắt bức tường w không (le: chừa thêm bề rộng người) */
function cat(w, a, b, le) { const f = q => [(q.x - w.x) * w.dx + (q.z - w.z) * w.dz, (q.x - w.x) * w.dz - (q.z - w.z) * w.dx], A = f(a), B = f(b); if (A[1] * B[1] > 0) return false; const t = A[1] / (A[1] - B[1] || 1e-9); return Math.abs(A[0] + (B[0] - A[0]) * t) < w.nua + le; }
/** Máy: đường tới b bị tường dài chắn thì đi vòng qua đầu tường nào gần hơn. thap: có tính cả tường thấp không */
export function vongTuong(tr, u, b, thap) {
  let tot = null, x = 1e9;                                                     // hai đầu xa bằng nhau thì mỗi phe chọn một đầu khác nhau, để hai bên đối xứng qua tâm sân
  for (const w of tr.san.tuong || []) { if (w.vo || (w.thap && !thap) || !cat(w, u, b, u.r * 0.9)) continue; const L = w.nua + w.day + u.r + 0.25; for (const s of [-1, 1]) { const p = { x: w.x + w.dx * L * s, z: w.z + w.dz * L * s }; if (Math.abs(p.x) > tr.bien.w - 0.6 || Math.abs(p.z) > tr.bien.h - 0.6) continue; const l = kc(u, p) + kc(p, b) + (s === (u.ben % 2 ? 1 : -1) ? 0 : 0.02); if (l < x) { x = l; tot = p; } } }
  return tot;
}
/** Máy: bắn thùng cạnh địch, nhặt ngọc phù, chui cổng để đuổi hoặc để thoát. Sửa thẳng vào ý định y */
export function dungDia(tr, u, d, y, m, chonHuong) {
  const D = tr.dia, k = kc(u, d), xa = u.gt.danh.xa; if (!D || d.an || u.gay) return;
  if (!y.chieu && u.hoi.danh <= 0.05 && D.thung.length && !m.bo) { const q = D.thung.find(q => q.v && kc(q, d) < DH.thungR - 0.3 && kc(q, u) > DH.thungR + 0.5 && tr.trongTam(u, q.v) && !tr.biChan(u, q)); if (q) { y.danh = y.danhKhong = true; y.ngam = y.ngamDat = goc(u, q); return; } }
  if (d.khoaMau > 0.2 || y.giu) return; let toi = null;
  const h = D.phu.find(h => h.co && kc(u, h) < (k > 5 ? 6 : 4) && kc(u, h) < kc(d, h) - 0.4); if (h && (k > 2.4 || !xa)) toi = h;
  if (!toi && D.cong.length && !(u.congLuc > tr.t)) { const c = D.cong.find(c => kc(u, c) < 3.2), o = c && D.cong[c.i ^ 1]; if (c && ((xa && !d.gt.danh.xa && k < 3.2 && kc(o, d) > 6) || (!xa && k > 6.5 && kc(o, d) + kc(u, c) < k - 2.5))) toi = c; }
  if (toi) Object.assign(y, chonHuong(tr, u, d, m, { cuLy: 0, toi }));
}
export { lechGoc };
