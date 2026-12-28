// IGNATIUS, hỏa pháp sư. Luật theo 6_TUONG_MAU.md mục 4.
import { goc, kc, diem } from '../toan.js';
import { hetDa, noTron } from '../chieuchung.js';
import { nghiChung, huongThoat, thoatChe } from '../maychung.js';

/** Găm tầng lửa; đủ 6 tầng thì nổ Hỏa Bạo */
export function gamAn(tr, u, d, n) {
  if (d.mau <= 0) return; const L = u.gt.noiTai.lau, a = d.nho.hoaAn && d.nho.hoaAn.het > tr.t ? d.nho.hoaAn : { n: 0 }; a.n += n; a.het = tr.t + L; d.nho.hoaAn = a;
  if (u.n.trongLuc) { a.n = Math.min(6, a.n); tr.lamCham(d, 0.05 * a.n, L); return; }
  if (a.n >= 6) { a.n -= 6; const x = d.x, z = d.z; tr.bao('hoaBao', { u: u.ben, x, z, r: 2.5 }); noTron(tr, u, x, z, 2.5, 60 + 10 * u.cap + 0.3 * u.cs.smpt, { chieu: 'mon' }); }
  if (d.mau > 0) tr.dot(u, d, 'hoaAn', (8 + u.cap + 0.06 * u.cs.smpt + 3 * a.n) * (u.n.thieuRui ? 1.25 : 1), L, 'phep');
}
const baiLua = (tr, u, x, z) => { const m = u.gt.chieu.s4.lua[u.capC.s4 - 1]; let nhip = 0; tr.themVat({ loai: 'dungNhamI', u: u.ben, x, z, r: 3.2, nguy: 3.2, nguyNang: 0.7, song: 5, dat: false, buoc(t, v) { if ((nhip += 1 / 60) < 0.5) return; nhip = 0; for (const d of t.dichs(u)) if (kc(d, v) < v.r + 0.2) { t.satThuong(u, d, (m + 0.1 * u.cs.smpt) / 2, 'phep', { chieu: 'dot', cuoi: true }); t.lamCham(d, 0.2, 0.6); } } }); };

const MA_IG = {
  id: 'ignatius',
  so: {
    ten: 'Ignatius', mau: 0xff7a3a,
    chiso: { mau: [1400, 165], smvl: [54, 2.8], giap: [22, 3.6], khang: [30, 1.5], tocDanh: [0.63, 1.5], tocChay: 3.35, tam: 5.5, mana: [420, 50] },
    danh: { tung: 0.26, thu: 0.24, xa: true, tocDan: 15 }, noiTai: { ten: 'Hỏa Ấn', lau: 3 }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'cauLua', ten: 'Cầu Lửa', phim: 'Q', loai: 'phep', hoi: [5.5, 5, 4.5, 4, 3.5], mana: 50, tung: 0.2, dai: 9, rong: 0.3, no: 1.8, tocDan: 15, st: [70, 105, 140, 175, 210], smpt: 0.55, thu: 0.22 },
      s2: { kieu: 'daiCau', ten: 'Đại Hỏa Cầu', phim: 'E', loai: 'phep', giu: true, hoi: [10, 9.5, 9, 8.5, 8], mana: 75, tich: 1.5, cham: 0.4, dai: 9.5, rong: 0.45, no: 3, tocDan: 13, st: [90, 130, 170, 210, 250], smpt: 0.8, day: 1.5, thu: 0.35 },
      s3: { kieu: 'dichChuyen', ten: 'Dịch Chuyển', phim: 'F', loai: 'phep', luotDi: true, hoi: [14, 13, 12, 11, 10], mana: 60, tung: 0.05, dai: 5, rong: 0.4, no: 2, st: [60, 95, 130, 165, 200], smpt: 0.3, day: 1.5, thu: 0.15 },
      s4: { kieu: 'thienThach', ten: 'Thiên Thạch', phim: 'R', loai: 'phep', hoi: [90, 75, 60], mana: 100, tung: 0.25, xa: 9, vungXa: 3.5, bao: 1, st: [500, 750, 1000], smpt: 1.55, tam: [1.5, 1.25], lua: [35, 50, 65], hat: 0.75, thu: 0.35 },
      p: { kieu: 'vongLuaI', ten: 'Vòng Lửa', phim: 'Shift', loai: 'phep', hoi: [12], mana: 40, tung: 0.1, tam: 3, st0: 30, stCap: 8, smpt: 0.3, day: 3, thu: 0.25, tuThan: true },
    },
  },
  tap: [{ ten: 'Hóa trứng Phượng Hoàng', hinh: '🥚', dang: u => u.nho.trung > 0, lam(tr, u) { if (u.nho.trung > 0) return; u.n.phuongHoang = true; u.nhoTran.phuong = false; u.mau = 1; MA_IG.noi.chet(tr, u); } }],      // nút ở Đấu Tập
  noi: {
    trungDanh(tr, u, d) { gamAn(tr, u, d, 1); }, trungChieu(tr, u, d, k) { gamAn(tr, u, d, k === 's4' ? 6 : 2); },
    nhan(tr, u, d) { const a = d.nho.hoaAn; return u.n.trongLuc && a && a.het > tr.t ? 1 + 0.05 * a.n : 1; },
    chet(tr, u) {                                                                   // Phượng Hoàng: hóa trứng, địch phá vỡ thì mới chết hẳn
      if (!u.n.phuongHoang || u.nhoTran.phuong) return false; u.nhoTran.phuong = true; tr.giaiKC(u); u.gay = u.bay = null; u.nho.trung = 2; u.dang = 'trung'; u.dots = {};
      u.vo = { mau: 400, mauMax: 400, giap: 0, khang: 0, khangDay: 1, nang: true, no(t, w) { w.nho.trung = 0; w.dang = null; w.mau = 0; t.bao('igVoTrung', { u: w.ben }); } }; tr.bao('igTrung', { u: u.ben }); return true;
    },
    buoc(tr, u) { const n = u.nho; if (!(n.trung > 0)) return; n.trung -= 1 / 60; u.choang = Math.max(u.choang, 0.05); if (n.trung <= 0) { u.vo = null; u.dang = null; u.choang = 0; u.mau = 0.3 * u.mauMax; tr.bao('igSongLai', { u: u.ben }); } },
  },
  kieu: {
    cauLua(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.banTen(u, { loai: 's1', hinh: 'cauLua', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, no: { r: c.no, st: tr.stChieu(u, 's1') } }); tr.thuChieu(u, g); },
    daiCau(tr, u, g, y) {
      const c = g.c; if (g.pha !== 'tich') return; if (y.huy) { u.gay = null; u.hoi.s2 *= 0.5; tr.bao('huy', { u: u.ben, ten: 's2' }); return; }
      if (y.ngam !== undefined) u.g = y.ngam; const p = Math.min(1, g.t / c.tich); if (p >= 1 && !g.day) { g.day = true; tr.bao('tichDay', { u: u.ben }); } if ((y.giu && g.t < c.tich + 2) || g.t < 0.15) return;
      const day = p >= 1, no = { r: 1.8 + (c.no - 1.8) * p, st: (0.5 + 0.5 * p) * tr.stChieu(u, 's2'), day: day ? c.day : 0 }, den = day && u.n.hoDen;
      tr.banTen(u, { loai: 's2', hinh: 'daiCau', co: p, huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, no: den ? null : no, day: 0, khiBay: u.n.phaDanI ? (t, _, q) => t.phaDan(u, { x: q.x, z: q.z, r: 0.8 }) : null,
        khiHet: den ? (t, _, d, q) => { const x = q.x, z = q.z; t.bao('hoDen', { u: u.ben, x, z }); if (d.mau > 0 && kc(d, q) < 4 + d.r) t.day(d, goc(d, q), Math.max(0.3, kc(d, q) - 0.3), u); t.themVat({ loai: 'hoDen', u: u.ben, x, z, song: 0.45, dat: false, tan(t2) { t2.noDan({ x, z, huong: 0, loai: 's2', hinh: 'daiCau', no }, u, t2.dich(u)); } }); } : null });
      tr.bao('igPhong', { u: u.ben, day }); tr.thuChieu(u, g);
    },
    dichChuyen(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, x = u.x, z = u.z, st = tr.stChieu(u, 's3'), no = (X, Z) => { tr.bao('igNo', { u: u.ben, x: X, z: Z, r: c.no }); noTron(tr, u, X, Z, c.no, st, { chieu: 's3', day: c.day }); };
      tr.luot(u, u.g, c.dai, true); no(u.x, u.z); if (u.n.chayBung) no(x, z); if (u.n.tiaLua) u.hoi.s1 = 0; tr.thuChieu(u, g);
    },
    thienThach(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diem(u, u.g, g.xa), W = tr.bien.w, H = tr.bien.h, x = Math.max(-W, Math.min(W, p.x)), z = Math.max(-H, Math.min(H, p.z)), st = tr.stChieu(u, 's4'); u.no = 1.6;
      tr.themVat({ loai: 'thienThach', u: u.ben, x, z, r: c.vungXa, nguy: c.vungXa, nguyNang: 2, song: c.bao, dat: false, tan(t) {
        t.bao('igThienThach', { u: u.ben, x, z, r: c.vungXa }); const d = t.dich(u), tam = kc(d, { x, z }) < 1.5; noTron(t, u, x, z, c.vungXa, st, { chieu: 's4', tam: c.tam, sau(e) { t.hatTung(e, c.hat); if (u.n.tanThe && tam) t.choang(e, 1); } }); baiLua(t, u, x, z); } });
      tr.bao('igGoi', { u: u.ben, x, z, r: c.vungXa, giay: c.bao }); tr.thuChieu(u, g);
    },
    vongLuaI(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; tr.bao('igVong', { u: u.ben, r: c.tam }); noTron(tr, u, u.x, u.z, c.tam, tr.stChieu(u, 'p'), { chieu: 'p', day: u.n.giamCam ? 0 : c.day, sau: d => u.n.giamCam && tr.troiChan(d, 1) }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'hoaToc', ten: 'Hỏa Tốc', mota: 'Cầu Lửa bay nhanh hơn 40%', ap(u) { u.gt.chieu.s1.tocDan *= 1.4; } }, { id: 'thieuRui', ten: 'Thiêu Rụi', mota: 'Thiêu đốt +25%' }, { id: 'chopNhoang', ten: 'Chớp Nhoáng', mota: 'Dịch Chuyển xa hơn 30%', ap(u) { u.gt.chieu.s3.dai *= 1.3; } }],
    6: [{ id: 'giamCam', ten: 'Giam Cầm', mota: 'Vòng Lửa không đẩy mà trói chân 1s' }, { id: 'chayBung', ten: 'Hư Ảnh Cháy Bùng', mota: 'Chỗ cũ của Dịch Chuyển cũng nổ' }, { id: 'phaDanI', ten: 'Phá Đạn', mota: 'Đại Hỏa Cầu thiêu mọi đạn nó chạm' }],
    9: [{ id: 'hoaNguc', ten: 'Hỏa Ngục', mota: 'Thiêu đốt kéo dài 5s', ap(u) { u.gt.noiTai.lau = 5; } }, { id: 'tanThe', ten: 'Tận Thế', mota: 'Tâm thiên thạch 1,5 đv choáng 1s' }, { id: 'tiaLua', ten: 'Tia Lửa', mota: 'Dịch Chuyển hồi lại Cầu Lửa' }],
    12: [{ id: 'hoDen', ten: 'Hố Đen Tro Tàn', mota: 'Đại Hỏa Cầu tích đầy hút địch trong 4 đv rồi mới nổ' }, { id: 'trongLuc', ten: 'Trọng Lực', mota: 'Bỏ thiêu đốt; mỗi tầng +5% sát thương nhận và chậm 5%, tối đa 6' }, { id: 'phuongHoang', ten: 'Phượng Hoàng', mota: 'Đòn chí tử: hóa trứng 400 máu trong 2s rồi sống lại 30% máu (1 lần mỗi trận)' }],
  },
  lenh: { ten: 'Tích đại hỏa cầu!', hinh: '☄️', chieu: 's2', mota: 'Tích Đại Hỏa Cầu tới khi đầy' },
  may: { loi: ['canBang', 'thaDieu', 'rinhRap'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [1, 0], 6: [1, 0], 9: [0, 2], 12: [2, 0] } },
  nghi: nghiChung({
    vong: true, cuLy: o => o.sat ? 5.1 : 5,
    tha: o => (o.u.gay.t >= 1.5 && !o.truocKhien && o.nhin) || (o.sat && o.k < 2.6 && o.u.gay.t > 0.35),
    giuXa: o => o.co('p') && o.k < 3 ? 'p' : o.co('s3') && o.k < 3.4 ? (o.y.ngamDat = huongThoat(o.tran, o.u, o.d, 5), 's3') : null,
    chon(o) {
      const { u, d, k, mep, co, tran } = o, C = u.gt.chieu;
      if (co('p') && mep < 2.5 && (o.sat || o.tuongD < C.p.day)) return 'p';
      if (co('s3') && o.sat && k < 2.7 && o.mauU < 0.9) { o.y.ngamDat = o.lui > 2.5 ? huongThoat(tran, u, d, C.s3.dai) : thoatChe(tran, u, d, o.h) ?? huongThoat(tran, u, d, C.s3.dai); return 's3'; }
      if (co('s4') && k < 9 && !(o.rinh && o.mauU > 0.4) && (o.ketD || o.chamD || (d.gay && d.gay.ten !== 'danh') || o.mauD < 0.5 || o.mauU < 0.35)) return 's4';
      if (co('s1') && o.nhin && k < 8.4) return 's1';
      if (co('s2') && o.nhin && k < 8.5 && (k > 4 || o.ketD || !o.sat)) return 's2';
      if (co('s3') && !o.sat && o.nhin && Math.abs(k - C.s3.dai) < 1.6 && o.mauU > 0.4 && u.hoi.s1 > 0.5) { o.y.ngamDat = o.h; return 's3'; } return null;
    },
  }),
};
export default MA_IG;
