// CHUYỆN RIÊNG CỦA TRẬN 2 ĐẤU 2 (Võ Đài): vòng hồn để cứu đồng đội, hoa hồi máu, Ấn Võ Thần. Số lấy từ THIET_KE_TONG.md mục 8 và 9.
import { DT, LUAT } from './data.js';
import { kc } from './toan.js';
export const LUAT_DOI = { ...LUAT, luaTu: 55, voTu: 55 };
export const DOI = {
  honTut: 1.5, kcTran: 3, kcTrong: 5, kcMien: 2,                                        // rời vòng thì tiến độ tụt dần; bị khống chế cộng lại 3 giây trong 5 giây thì 2 giây kế miễn khống chế
  honGiay: 10, honCuu: 3, honR: 1.5, honMau: 0.3,                                     // vòng hồn nằm 10 giây, đồng đội đứng trong đủ 3 giây thì dậy với 30% máu
  hoaTu: 15, hoaMoi: 15, hoaHoi: 0.1, hoaR: 0.55,                                     // hai bông hoa, hồi 10% máu; hái rồi thì 15 giây sau mọc lại (tự chọn)
  anGiu: 2, anThem: 0.15, anGiay: 8, anDau: 6, anHoi: 12,                             // Ấn: giữ 2 giây, +15% sát thương 8 giây; mở từ giây 6, dùng xong 12 giây sau mở lại (tự chọn)
};
/** Đứng dậy sau khi gục: xóa mọi thứ đang mang, còn `tiLe` máu. Dùng chung cho vòng hồn và Hồi Sinh của Hoa Sinh Mệnh */
export function dungDay(u, tiLe) {
  Object.assign(u, { guc: false, mau: u.mauMax * tiLe, gay: null, bay: null, bat: null, rot: null, vo: null, cham: [], nhanh: [], khien: [], dots: {}, giamHoi: null, giamKhien: null, khoaTD: null, dietQ: null, giamGiap: null, toiMat: null, mienST: 1, x0: u.x, z0: u.z, vx: 0, vz: 0, xuyen: false, khongDay: false, quaMep: false, cao: 0, muc: null });
  for (const k of ['choang', 'cam', 'troi', 'mu', 'kiet', 'truVung', 'khoaMau', 'hoaVang', 'tang', 'vang', 'tung', 'no', 'camLuot']) u[k] = 0; u.ghiNo = null; u.lai = {};
}
export class SanDoi {
  constructor(tr) {
    this.tr = tr; this.hon = []; this.so = 0; const S = tr.san;
    this.hoa = S.mon ? [] : (S.hoa || [[0, -S.h * 0.32], [0, S.h * 0.32]]).map(([x, z], i) => ({ x: x + (S.cot.some(c => kc(c, { x, z }) < c.r + 1) ? (i ? -2.4 : 2.4) : 0), z, i, co: false, luc: DOI.hoaTu }));          // hoa không mọc trong cột; hai bông lệch về hai phía ngược nhau cho cân hai bên
    this.an = S.an ? { ...S.an, giu: 0, phe: null, mo: DOI.anDau } : null;
  }
  /** Một người vừa gục mà đồng đội còn sống */
  guc(u) {
    for (const m of u.mon) m.guc?.(this.tr, u, this.tr.bans(u));
    if (u.rot || u.daHoi) return; const h = { id: ++this.so, u: u.ben, phe: u.phe, x: u.x, z: u.z, t: DOI.honGiay, dem: 0, r: DOI.honR }; this.hon.push(h); this.tr.bao('honMoi', { u: u.ben, id: h.id, x: h.x, z: h.z, r: h.r });
  }
  hoiSinh(u, im = false) {
    dungDay(u, DOI.honMau); u.daHoi = true; if (im) return;
    this.tr.bao('hoiSinh', { u: u.ben, x: u.x, z: u.z });
  }
  /** Luật chống khóa cứng, chỉ Võ Đài: choáng, trói, ngủ, hất tung cộng lại đủ 3 giây trong 5 giây thì miễn những thứ đó 2 giây */
  khoaCung(u) {
    const t = this.tr.t, q = u.kcNK ??= []; while (q.length && q[0] < t - DOI.kcTrong) q.shift(); if (u.mau <= 0) { q.length = 0; return; } if (u.choang > 0 || u.troi > 0) q.push(t);
    if (q.length * DT >= DOI.kcTran) { q.length = 0; u.choang = u.troi = u.tung = 0; u.mienCung = Math.max(u.mienCung, DOI.kcMien); this.tr.bao('khangKC', { u: u.ben }); }
  }
  buoc() {
    const tr = this.tr, dung = u => u.mau > 0 && !u.khach && !u.bay && !u.bat && !(u.vang > 0) && !(u.cao > 0.4);
    for (const u of tr.tuong) { this.khoaCung(u); if (u.dangCuu > 0) u.dangCuu -= DT; if (u.anT > 0) u.anT = Math.max(0, u.anT - DT); }
    for (const h of this.hon) {
      const u = tr.tuong[h.u], ai = tr.tuong.find(b => b.phe === h.phe && dung(b) && !(b.choang > 0) && kc(b, h) < h.r), chan = tr.tuong.some(e => e.phe !== h.phe && dung(e) && kc(e, h) < h.r), nam = tr.tuong.some(b => b.phe === h.phe && !b.khach && b.mau > 0 && b.choang > 0 && kc(b, h) < h.r); h.cuu = ai ? ai.ben : null; h.chan = chan;
      if (ai && chan) { ai.dangCuu = 0.2; h.t -= DT * 0.5; if (h.t <= 0) { h.het = true; tr.bao('honTan', { u: h.u, id: h.id, x: h.x, z: h.z }); } }                  // địch đứng trong vòng: tiến độ dừng hẳn, vòng vẫn tàn dần
      else if (ai) { ai.dangCuu = 0.2; if (!h.dem) tr.bao('honCuu', { u: ai.ben, id: h.id }); h.dem += DT; if (h.dem >= DOI.honCuu) { h.het = true; u.x = h.x; u.z = h.z; tr.nhich(u, 0, 0); this.hoiSinh(u); } }       // đang có người cứu thì vòng hồn không tắt
      else if (!nam && h.dem > 0) h.dem = Math.max(0, h.dem - DT * DOI.honTut);                                                                                              // bị đẩy ra khỏi vòng thì tụt dần, bị choáng ngay trong vòng thì chỉ tạm dừng
      if (!ai && !h.het && (h.t -= DT) <= 0) { h.het = true; tr.bao('honTan', { u: h.u, id: h.id, x: h.x, z: h.z }); }
    }
    if (this.hon.length) this.hon = this.hon.filter(h => !h.het);
    for (const h of this.hoa) {
      if (!h.co) { if (tr.t >= h.luc && Math.abs(h.x) < tr.bien.w - 0.4 && Math.abs(h.z) < tr.bien.h - 0.4) { h.co = true; h.no = tr.t; tr.bao('hoaMoc', { i: h.i, x: h.x, z: h.z }); } continue; }
      const u = tr.tuong.find(u => dung(u) && u.mau < u.mauMax * 0.995 && kc(u, h) < DOI.hoaR + u.r); if (!u) continue;
      h.co = false; h.luc = tr.t + DOI.hoaMoi; tr.bao('hoaAn', { u: u.ben, i: h.i, x: h.x, z: h.z }); tr.hoiMau(u, DOI.hoaHoi * u.mauMax);
    }
    const A = this.an; if (!A || tr.t < A.mo) return;
    const trong = tr.tuong.filter(u => dung(u) && kc(u, A) < A.r + u.r * 0.4), ph = trong.length && trong.every(u => u.phe === trong[0].phe) ? trong[0].phe : null;      // hai phe cùng đứng thì không ai lấy được
    const V = tr.rieng?.m.tuongVo, giu = V && ph !== null ? V.giu(ph) : DOI.anGiu; A.can = giu;
    if (ph === null) { if (!trong.length) A.giu = Math.max(0, A.giu - DT); return; } if (A.phe !== ph) { A.phe = ph; A.giu = 0; tr.bao('anGiu', { u: trong[0].ben }); }
    if ((A.giu += DT) >= giu) { for (const u of trong) { u.anT = DOI.anGiay; tr.rieng?.m.kiemAn?.thuong(u); tr.bao('anXong', { u: u.ben, x: A.x, z: A.z }); } A.giu = 0; A.phe = null; A.mo = tr.t + (V ? V.S.lai * V.thu() : DOI.anHoi); V?.goi(ph); }
  }
}
