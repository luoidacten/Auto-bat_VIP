// SƯƠNG MÙ CHIẾN TRẬN (BAN_DO_MOI.md mục 2). Chỉ trả lời "phe này có đang thấy chỗ kia không". Không biết gì về hình, không biết gì về máy đánh.
// Chỉ bật ở sân kiểu mới (san.mon). `tr.thay(u, d)` hỏi file này sau khi đã xét tàng hình, bụi rậm, bị che mắt.
import { kc, xaDoan } from './toan.js'; import { chanDoan } from './diahinh.js';
export const TN = { tuong: 9, vat: 5, bui: 2.2, lo: 1, anh: 6 };                       // tầm nhìn của tướng, của vật triệu hồi; lộ mấy giây; ảnh ở chỗ thấy cuối còn mấy giây
/** Vật do chiêu tạo ra mà mắt không xuyên qua được. khoi: khói, sương, màn đêm (đứng sát 2,2 đv thì vẫn thấy; phe thả ra thì thấy người đứng trong khói, nhưng không thấy phía sau). vom: vòm kín, trong thấy trong, ngoài thấy ngoài.
 *  Tường, khối, cột dựng tạm có `can.chan` thì tự che cả hai phe, trừ khi vật khai `thayQua` (Dấu Cộng của Sniper: phe Sniper ngắm xuyên qua được) */
export const CHE = { khoiHong: 'khoi', khoiG: 'khoi', suongG: 'khoi', suongP: 'khoi', khoiQua: 'khoi', khoiGo: 'khoi', demZF: 'khoi', vungDem: 'vom' }, KHOI = { sat: 2.2, day: 1 };
/** Tia từ e theo hướng (s, c) cắt vòng tròn v ở khoảng nào: [vào, ra], hoặc null */
export const catTron = (e, s, c, v) => { const X = v.x - e.x, Z = v.z - e.z, a = X * s + Z * c, l2 = v.r * v.r - (X * c - Z * s) ** 2; if (l2 <= 0) return null; const l = Math.sqrt(l2); return a + l <= 0 ? null : [Math.max(0, a - l), a + l]; };
/** Mắt phe `phe` ở e nhìn theo hướng ấy thì vật che v chặn ở quãng nào (Infinity là không chặn) */
export function tamChe(phe, e, s, c, v) {
  const q = catTron(e, s, c, v); if (!q) return Infinity; const trong = kc(e, v) < v.r; if (CHE[v.loai] === 'vom') return trong ? q[1] : q[0];
  if (v.u % 2 === phe) return trong || q[1] - q[0] <= KHOI.day ? Infinity : q[1]; return q[1] - q[0] <= KHOI.day ? Infinity : Math.max(KHOI.sat, q[0] + KHOI.day);
}
const pheCua = o => o.phe ?? (o.ben ?? o.u ?? 0) % 2;

export class Suong {
  constructor(tran) { this.tr = tran; this.lo = tran.tuong.map(() => 0); this.rieng = [[], []]; this.sang = [0, 0]; this.den = []; this.cuoi = [new Map(), new Map()]; this.o = {}; this.oT = -1; this.dem = 0; this.mT = [-1, -1]; this.m = [[], []]; this.cT = -1; this.cL = []; }
  /** Khói và vòm đang có trên sân */
  cacChe() { const tr = this.tr; if (this.cT !== tr.t || this.cN !== tr.vat.length) { this.cT = tr.t; this.cN = tr.vat.length; this.cL = tr.vat.filter(v => CHE[v.loai] && !v.het); } return this.cL; }
  /** Khói, vòm, hoặc tường do chính phe mình dựng có che đường từ e tới p không (tường của địch thì `biChan` đã xét) */
  cheKhoi(phe, e, p, k) {
    const L = this.cacChe(); if (L.length) { const s = (p.x - e.x) / k, c = (p.z - e.z) / k; for (const v of L) if (tamChe(phe, e, s, c, v) < k) return true; }
    for (const v of this.tr.can) { const c = v.can; if (v.het || !c.chan || v.thayQua || (v.u - phe) % 2) continue; if (c.nua ? chanDoan(c, e, p, 0) : xaDoan(c, e.x, e.z, p.x, p.z) < c.r) return true; } return false;
  }
  /** Những con mắt của một phe: tướng còn sống, và vật triệu hồi có máu (vật nào nhìn xa khác thì khai `mat`) */
  mat(phe) {
    const tr = this.tr; if (this.mT[phe] === tr.t) return this.m[phe]; this.mT[phe] = tr.t; const r = this.m[phe] = [];
    for (const u of tr.tuong) if (u.phe === phe && u.mau > 0) r.push({ x: u.x, z: u.z, ben: u.ben, r: u.toiMat?.t > 0 ? Math.min(TN.tuong, u.toiMat.k) : TN.tuong, o: u });
    for (const v of tr.vat) if (!v.het && v.u % 2 === phe && (v.mat || (v.mauMax && !v.dia))) r.push({ x: v.x, z: v.z, ben: v.u, r: v.mat || TN.vat, o: v }); return r;
  }
  /** Phe này có thấy điểm p không: trong tầm mắt và không bị vật cản che, hoặc chỗ đó đang được soi sáng */
  thayDiem(phe, p) {
    if (this.sang[phe] > this.tr.t) return true; for (const d of this.den) if (d.phe === phe && kc(d, p) < d.r) return true;
    for (const e of this.mat(phe)) { const k = kc(e, p); if (k <= e.r && (k < 0.6 || (!this.tr.biChan(e, p, 0) && !this.cheKhoi(phe, e, p, k)))) return true; } return false;
  }
  /** Sương có che tướng d khỏi mắt phe này không (chưa xét bụi, tàng hình) */
  thayTuong(phe, d) {
    if (d.phe === phe || d.loRo > this.tr.t) return true; const T = this.tr.t; if (this.oT !== T) { this.oT = T; this.o = {}; }
    if (this.tr.tuong[d.ben] !== d) return this.thayDiem(phe, d); const k = d.ben * 2 + phe; return this.o[k] ??= this.lo[d.ben] > T || this.rieng[phe][d.ben] > T || this.thayDiem(phe, d);
  }
  /** u (tướng hoặc vật) có thấy d (tướng, vật, điểm) xuyên qua sương không. Trong cõi riêng thì không có sương */
  ro(u, d) { if (this.tr.cois.length && this.tr.coiTai(d)) return true; const p = pheCua(u); return p !== 0 && p !== 1 ? true : d.cs ? this.thayTuong(p, d) : this.thayDiem(p, d); }
  /** Có đèn soi (Đá Tỏa Sáng) chiếu tới chỗ d không: thấy cả trong bụi và kẻ tàng hình kiểu "lại gần mới thấy" */
  soi(phe, d) { return this.sang[phe] > this.tr.t || this.den.some(o => o.phe === phe && o.soi && kc(o, d) < o.r); }
  /** Kẻ này lộ ra cho phe kia trong t giây */
  loRa(u, t = TN.lo) { this.lo[u.ben] = Math.max(this.lo[u.ben] || 0, this.tr.t + t); this.o = {}; }
  thapDen(phe, x, z, r, giay, soi = false) { const d = { phe, x, z, r, het: this.tr.t + giay, soi }; this.den.push(d); this.o = {}; return d; }
  /** Mỗi bước: tắt đèn hết giờ; mỗi 0,1 giây ghi lại chỗ thấy địch lần cuối, cho cả ảo ảnh vì người nhìn không phân biệt được */
  buoc() {
    const tr = this.tr, T = tr.t; if (this.den.length) this.den = this.den.filter(d => d.het > T);
    for (const p of tr.dan) if (p.loai === 's4' && tr.tuong[p.u]?.id === 'elara' && !(p.denX !== undefined && Math.abs(p.x - p.denX) + Math.abs(p.z - p.denZ) < 1.2)) { p.denX = p.x; p.denZ = p.z; this.thapDen(tr.tuong[p.u].phe, p.x, p.z, 2, 1); }      // Tiễn Thần của Elara bay qua đâu sáng ở đó
    if (this.dem++ % 6) return;
    for (const phe of [0, 1]) {
      const C = this.cuoi[phe], ta = tr.tuong.filter(u => u.phe === phe && u.mau > 0); if (!ta.length) continue;
      for (const d of tr.tuong) if (d.phe !== phe) { if (d.mau <= 0) C.delete(d.ben); else if (!(d.vang > 0) && ta.some(u => tr.thay(u, d))) C.set(d.ben, { x: d.x, z: d.z, g: d.g, vx: d.vx, vz: d.vz, t: T, id: d.idGoc || d.id }); }
      for (const v of tr.vat) if (v.ao && !v.het && v.u % 2 !== phe) { if (v.lo) C.delete('v' + v.id); else if (this.thayDiem(phe, v)) C.set('v' + v.id, { x: v.x, z: v.z, g: v.g, t: T, id: v.cua || tr.tuong[v.u].id, ao: true }); }
      for (const [k, c] of C) if (c.ao && T - c.t > TN.anh) C.delete(k);
    }
  }
  /** Lúc này có thấy d không, và nếu khuất thì đã khuất bao lâu */
  khuat(phe, ben) { const c = this.cuoi[phe].get(ben); return c ? this.tr.t - c.t : Infinity; }
}
