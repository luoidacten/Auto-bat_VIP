// NGƯỜI MƯỢN TỪ CÕI CHẾT (chiêu cuối của Lazarus): thêm hẳn một tướng thật vào giữa trận.
//  - Nô Lệ, Tử Ảnh là `u.khach`: một tướng đầy đủ do máy điều khiển, đứng ở số bên cùng chẵn lẻ với chủ nên mọi phép thử (a.ben - b.ben) % 2 vẫn đúng.
//    Khách không tính vào thắng thua, không có vòng hồn, chết không cho ai thưởng. Trận 1 đấu 1 khi có khách còn sống thì `tr.nhieu` bật: mỗi người tự chọn mục tiêu như trận 2 đấu 2.
//  - Tàn Hồn là chính đồng đội vừa chết đứng dậy (`u.tanHon`): chủ vẫn cầm, máu tự cháy, không hồi được.
// Số bên trống phải lấp cho đúng chẵn lẻ thì dùng một chỗ giữ `u.trong`: chết sẵn, không có hình.
import { DT } from './data.js';
import { taoMay } from './ai.js';
import { MA } from './tuong/index.js';
export const that = u => !u.khach && !u.trong;                                             // tướng thật trong danh sách của trận
export const BONG = taoTuong => ({
  /** o: { id, cap, do, nhanh, phai, nhoTran, x, z, g, giay, loai: 'no' | 'anh', st (nhân sát thương), kho, sua(u) }. Trả về tướng mới */
  goiBong(chu, o) {
    let i = this.tuong.findIndex((q, k) => k >= this.soGoc && (k - chu.ben) % 2 === 0 && (q.trong || q.khach) && q.guc && this.t - (q.gucLuc ?? -99) > 10);           // chỗ cũ bỏ trống đủ lâu thì dùng lại: đạn, vết bỏng của người cũ đã hết
    if (i < 0) { if ((this.tuong.length - chu.ben) % 2) this.themTrong(); i = this.tuong.length; }
    const u = taoTuong({ id: o.id, cap: o.cap, do: o.do || [], nhanh: o.nhanh || [], phai: o.phai ?? null, nhoTran: o.nhoTran || {}, khongCan: !chu.gt.can }, i, this.san);
    Object.assign(u, { x: o.x, z: o.z, x0: o.x, z0: o.z, g: o.g ?? chu.g, g0: o.g ?? chu.g, khach: { chu: chu.ben, loai: o.loai, het: this.t + o.giay, giay: o.giay, st: o.st ?? 1, du: !!o.du }, tb: null, tb2: null, phep: null, phep2: null });
    u.capC = { ...u.capC, s4: 0, p: 0 }; o.sua?.(u); if (this.dia?.phu.length) this.dia.themNguoi(u); this.tuong[i] = u; this.dieuKhien[i] = taoMay(o.kho || 'vua'); this.nhieu = true; if (this.cois.length) u.muc = null;
    this.bao('bongMoi', { u: i, chu: chu.ben, loai: o.loai, x: u.x, z: u.z }); return u;
  },
  themTrong() { const i = this.tuong.length, u = taoTuong({ id: 'valerius', cap: 3 }, i, this.san); Object.assign(u, { mau: 0, guc: true, trong: true, x: 0, z: 0, x0: 0, z0: 0 }); this.tuong.push(u); this.dieuKhien[i] = null; },
  /** Khách của chu còn trên sân */
  bongCua(chu) { return this.tuong.find(q => q.khach?.chu === chu.ben && q.mau > 0) || null; },
  /** Mỗi bước, trước khi xét ai gục */
  buocBong() {
    for (const u of this.tuong) {
      if (u.tanHon) { const T = u.tanHon; if (u.mau <= 0) { u.tanHon = null; continue; } if (this.tuong.some(d => that(d) && d.phe !== u.phe && d.guc && d.gucLuc >= T.tu && (d.biTu?.[u.ben] ?? -9) >= T.tu)) { this.songThat(u); continue; } if ((T.lang -= DT) > 0) continue; u.khien = []; u.mau -= T.v * DT * (this.tuong[T.chu].mau > 0 ? 1 : 2); if (u.mau <= 0) { u.mau = 0; T.chay = true; } continue; }
      const K = u.khach; if (!K || u.mau <= 0) continue; if (this.t >= K.het || this.tuong[K.chu].guc) { K.vi = 'het'; u.mau = 0; continue; }
      if (K.du) { u.mana = u.gt.nl ? Math.max(0.5 * u.manaMax, Math.min(u.mana, 0.9 * u.manaMax)) : u.manaMax; if (u.bang) { u.bang.n = u.bang.max; u.bang.nap = 0; } MA[u.id]?.duTN?.(u, this); }      // Tử Ảnh: tài nguyên riêng lúc nào cũng đủ
    }
  },
  /** Khách vừa hết giờ hoặc bị giết: đồ đạc của nó tan theo */
  donBong(u) {
    const K = u.khach; for (const v of this.vat) if (v.u === u.ben && !v.het) v.het = 'tat'; for (const q of this.tuong) { if (q.muc === u) q.muc = null; if (q.kk?.tu === u) q.kk = null; if (q.trongBung?.u === u) { q.trongBung = null; q.vang = q.choang = 0; } }
    this.bao('bongTan', { u: u.ben, chu: K.chu, loai: K.loai, x: u.x, z: u.z, vi: K.vi || 'chet' }); const C = this.tuong[K.chu]; if (K.vi !== 'het') MA[C.id]?.bongChet?.(this, C, u); this.nhieu = this.doi2 || this.tuong.some(q => q.khach && q.mau > 0);
  },
  /** Đồng đội đã chết đứng dậy thành Tàn Hồn: p phần máu, cháy hết trong giay */
  tanHonDay(b, chu, p, giay) {
    for (const h of this.doi?.hon || []) if (h.u === b.ben && !h.het) { h.het = true; this.bao('honTan', { u: h.u, id: h.id, x: h.x, z: h.z }); } this.doi?.hoiSinh(b, true);
    b.mau = p * b.mauMax; b.tanHon = { chu: chu.ben, v: b.mau / giay, het: this.t + giay, tu: this.t, lang: 0 }; this.bao('bongDay', { u: b.ben, chu: chu.ben, giay });
  },
  /** Tàn Hồn kiếm được mạng: sống lại thật */
  songThat(b) { b.tanHon = null; b.mau = Math.max(b.mau, 0.25 * b.mauMax); b.choang = Math.max(b.choang, 0.5); b.mienST = Math.max(b.mienST, 0.5); this.bao('bongSong', { u: b.ben, x: b.x, z: b.z }); },
  /** d (tướng thật của phe kia) vừa gục: ai góp tay trong 10 giây qua, kể cả qua khách của mình */
  gop(d, ben, giay = 10) { return this.t - (d.biTu?.[ben] ?? -99) < giay; },
});
