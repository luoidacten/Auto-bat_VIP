// ZERO, điệp viên băng đạn. Luật theo DOT_4.md mục 1.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi } from '../toan.js';
import { hetDa, bac, noTron, hien, truot, huongLuot, trongSan } from '../chieuchung.js';
import { lapBang, themDan, matDan, buocBang, hetDan } from '../bangdan.js';
import { nghiChung, huongThoat, dangRaChieu } from '../maychung.js';
const dangKhoa = (u, tr) => u.nho.khoa > tr.t, nong = (u, tr) => u.nho.nong > tr.t, bacCua = (u, k, f) => u.gt.chieu[k][f][Math.max(0, u.capC[k] - 1)];
/** Một viên đạn. Lúc bật Băng Đạn Nổ thì nổ lan: trượt mà rơi cạnh địch vẫn ăn nửa sát thương */
function vien(tr, u, o, cuoi) {
  const no = nong(u, tr); tr.banTen(u, { hinh: no ? 'danNo' : 'danThep', rong: 0.13, ...o, khiHet: no ? (t, _, d, p) => { t.bao('zeNo', { u: u.ben, x: p.x, z: p.z }); if (!p.trung) noTron(t, u, p.x, p.z, 1.5, p.st * 0.5, { loai: 'vl', chieu: 'mon' }); if (cuoi) { t.bao('zeCuoi', { u: u.ben, x: p.x, z: p.z }); noTron(t, u, p.x, p.z, 1.5, t.stChieu(u, 's4'), { loai: 'vl', chieu: 's4' }); } } : null });
}
export default {
  id: 'zero',
  so: {
    ten: 'Zero', mau: 0x9aa0a8,
    chiso: { mau: [1400, 160], smvl: [58, 3.2], giap: [26, 3.8], khang: [30, 1.4], tocDanh: [0.7, 2.5], tocChay: 3.3, tam: 6.2, mana: [320, 40] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 26 }, noiTai: { ten: 'Vũ Trang Hiện Đại', cuoi: 0.5 }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'khoaMuc', ten: 'Khóa Mục Tiêu', phim: 'Q', hoi: bac(12, 9), mana: 40, tung: 0.25, tam: 9, giay: 6, them: bac(0.1, 0.18), can: 5, st: [0, 0, 0, 0, 0], thu: 0.12, di: 0.6, tuThan: true },
      s2: { kieu: 'xaBang', ten: 'Xả Băng', phim: 'E', hoi: bac(9, 7), mana: 50, tung: 0.22, nhip: 0.075, dai: 7.6, tocDan: 27, st: bac(8, 20), theoCap: { smvl: bac(0.4, 0.6) }, smvl: 0.4, thu: 0.16, di: 0.25 },
      s3: { kieu: 'nhayLuiZ', ten: 'Nhảy Lùi', phim: 'F', luotDi: true, hoi: bac(13, 10), mana: 45, tung: 0.05, lui: 3, xaMa: 5, giam: 1, thu: 0.08 },
      s4: { kieu: 'bangNo', ten: 'Băng Đạn Nổ', phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.3, giay: 8, nhanh: 0.4, manh: [0.35, 0.5, 0.65], st: [100, 150, 200], smvl: 0.45, thu: 0.1, tuThan: true, di: 0.6 },
    },
  },
  tn: u => [{ n: u.bang.n, max: u.bang.max, mau: u.nho.cuong ? '#5fb8ff' : '#ffd27a' }],
  duoc: (tr, u, k) => k === 's2' ? !hetDan(u) : k !== 's1' || (kc(u, tr.dich(u)) < u.gt.chieu.s1.tam && tr.thay(u, tr.dich(u)) && !(tr.dich(u).vang > 0) && !tr.biChan(u, tr.dich(u))),
  duocDanh: (tr, u) => !hetDan(u),
  dau(u) { lapBang(u, u.n.tuyetMat ? 14 : 9, u.n.thayDanZ ? 1.2 : 1.6); Object.assign(u.nho, { td0: u.cs.tocDanh, khoa: 0, dem: 0, cuong: false, nong: 0, giap: 0 }); },
  banDanh(tr, u, g, d) {
    const cuoi = u.bang.n === 1; vien(tr, u, { loai: 'thuong', huong: g.khoa ? goc(u, d) : u.g, st: u.cs.smvl * (cuoi ? 1 + u.gt.noiTai.cuoi : 1) * (u.n.tuyetMat ? 0.9 : 1), dich: g.khoa && !(d.tang > 0) ? d : null, toc: u.gt.danh.tocDan, dai: u.cs.tam + (g.khoa ? 5 : 0.5), o: { cuoi }, day: 0 }, cuoi); matDan(tr, u);
  },
  noi: {
    buoc(tr, u) { buocBang(tr, u); const n = u.nho; u.cs.tocDanh = Math.min(2.5, n.td0 * (nong(u, tr) ? 1 + u.gt.chieu.s4.nhanh : 1)); if (n.khoa && !dangKhoa(u, tr)) { n.khoa = 0; n.dem = 0; tr.bao('zeTat', { u: u.ben }); } },
    nhan(tr, u, d, { chieu }) { let k = 1; if (dangKhoa(u, tr)) { if (chieu === 'danh') k += bacCua(u, 's1', 'them'); if (u.n.trietTieuZ) k *= 1.12; } if (nong(u, tr) && (chieu === 'danh' || chieu === 's2')) k *= 1 + bacCua(u, 's4', 'manh'); return k; },
    trungDanh(tr, u) { const n = u.nho; if (!dangKhoa(u, tr) || n.cuong) return; n.dem++; tr.bao('zeDem', { u: u.ben, n: n.dem }); if (n.dem >= (u.n.khoaHong ? 4 : u.gt.chieu.s1.can)) { n.cuong = true; tr.bao('zeDu', { u: u.ben }); } },
    giam(tr, u, tu, { chieu }) { return u.nho.giap > tr.t && chieu !== 'lua' ? 0.75 : 1; },
  },
  kieu: {
    khoaMuc(tr, u, g, y, d) { if (!hetDa(g)) return; const n = u.nho; n.khoa = tr.t + g.c.giay; n.dem = 0; tr.bao('zeKhoa', { u: u.ben, giay: g.c.giay }); if (u.n.kichNo) tr.moLai(u, 's1', g.c.giay, { kieu: 'noDau', tung: 0.05, thu: 0.08, di: 0.8, tuThan: true }); tr.thuChieu(u, g); },
    noDau(tr, u, g, y, d) { if (!hetDa(g)) return; if (dangKhoa(u, tr) && !(d.vang > 0)) { tr.bao('zeKich', { u: u.ben, x: d.x, z: d.z }); tr.satThuong(u, d, 60 + 10 * u.cap, 'vl', { chieu: 's1', huong: goc(u, d) }); u.nho.khoa = 0.01; } tr.thuChieu(u, g); },
    xaBang(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'xa'; g.t = c.nhip; u.bang.nap = 0; g.n = 0; tr.bao('zeXa', { u: u.ben, n: u.bang.n }); } if (g.pha !== 'xa') return; if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 2.4 * DT);
      const chum = u.n.danChum, nhip = chum ? c.nhip * 0.55 : c.nhip;
      while (g.t >= nhip && u.bang.n > 0) {
        g.t -= nhip; const cuoi = u.bang.n === 1, i = g.n++, lech = chum ? ((i * 0.618) % 1 - 0.5) * 1.05 : (tr.rnd() - 0.5) * 0.05, he = (cuoi ? 1.5 : 1) * (chum ? 1.3 : 1) * (u.n.tuyetMat ? 0.9 : 1);
        vien(tr, u, { loai: 's2', huong: u.g + lech, st: tr.stChieu(u, 's2') * he, toc: c.tocDan, dai: chum ? 5 : c.dai, boGiap: u.n.quanDung ? 0.25 : 0, khiTrung: cuoi && u.n.apCheZ ? (t, _, d) => t.choang(d, 0.5) : null }, cuoi); tr.nhich(u, -Math.sin(u.g) * 0.05, -Math.cos(u.g) * 0.05); matDan(tr, u);
      }
      if (u.bang.n <= 0) tr.thuChieu(u, g);
    },
    nhayLuiZ(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (hetDa(g)) {
        g.pha = 'nhay'; g.t = 0; n.giap = tr.t + c.giam; g.ma = n.cuong; g.h = g.ma ? huongLuot(u, y) : u.g + Math.PI; tr.bao('zeNhay', { u: u.ben, huong: g.h, ma: g.ma, x: u.x, z: u.z }); if (u.n.khoiZ) { tr.bao('khoiMo', { u: u.ben, x: u.x, z: u.z, r: 1.6 }); tr.anThan(u, 1.2); }
        if (g.ma) { n.cuong = false; n.dem = 0; themDan(tr, u); if (u.n.amSatZ && dangKhoa(u, tr) && !(d.vang > 0) && kc(u, d) < 10) { const p = trongSan(tr, diem(d, goc(u, d), 2.4)); hien(tr, u, p.x, p.z); u.g = goc(u, d); return tr.thuChieu(u, g); } }
      }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, g.ma ? c.xaMa : c.lui, g.ma ? 0.24 : 0.22)) tr.thuChieu(u, g);
    },
    bangNo(tr, u, g) { if (!hetDa(g)) return; const c = g.c; u.nho.nong = tr.t + c.giay; u.no = c.giay; themDan(tr, u); u.hoi.danh = 0; tr.bao('zeBang', { u: u.ben, giay: c.giay }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'thayDanZ', ten: 'Thay Đạn', mota: 'Nạp 1.2s thay vì 1.6s' }, { id: 'giaTocZ', ten: 'Gia Tốc', mota: '+0.4 tầm đánh', ap(u) { u.cs.tam += 0.4; } }, { id: 'phanUng', ten: 'Phản Ứng', mota: 'Giảm sát thương của S3 kéo dài 2s', ap(u) { u.gt.chieu.s3.giam = 2; } }],
    6: [{ id: 'apCheZ', ten: 'Áp Chế', mota: 'Viên cuối của S2 choáng 0.5s' }, { id: 'khoiZ', ten: 'Khói', mota: 'S3 để lại khói, tàng hình 1.2s' }, { id: 'khoaHong', ten: 'Khóa Họng Súng', mota: 'Chỉ cần trúng 4 phát là cường hóa S3' }],
    9: [{ id: 'kichNo', ten: 'Kích Nổ', mota: 'Dùng lại S1 để nổ dấu: 60 +10/cấp' }, { id: 'quanDung', ten: 'Quân Dụng', mota: 'S2 bỏ qua 25% giáp' }, { id: 'danChum', ten: 'Đạn Chùm', mota: 'S2 tỏa quạt 60°, nhanh gấp đôi, mỗi viên +30%, tầm 5 đv' }],
    12: [{ id: 'amSatZ', ten: 'Ám Sát', mota: 'S3 cường hóa hiện ra sau lưng mục tiêu bị khóa' }, { id: 'tuyetMat', ten: 'Tuyệt Mật', mota: 'Băng 14 viên, mỗi viên −10%' }, { id: 'trietTieuZ', ten: 'Triệt Tiêu', mota: 'Mục tiêu bị khóa nhận +12% mọi sát thương' }],
  },
  lenh: { ten: 'Khóa mục tiêu!', hinh: '🎯', chieu: 's1', mota: 'Khóa địch ngay khi thấy' },
  may: { loi: ['canBang', 'thaDieu', 'laoVao'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [2, 0], 9: [1, 0], 12: [2, 1] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => o.u.bang.nap > 0.3 ? 6.6 : o.u.nho.nong > o.tran.t ? 5 : 5.7,
    chon(o) {
      const { u, d, k, co, tran } = o, b = u.bang, n = u.nho, nguy = o.sat && k < 2.7;
      if (co('s3')) { if (n.cuong) { if (b.n <= 1 || b.nap > 0.5 || nguy) { o.y.ngamDat = huongThoat(tran, u, d, 5); return 's3'; } } else if ((nguy || (dangRaChieu(o) && k < 3.4)) && o.lui > 1.6 && (o.mauU < 0.8 || k < 2.2)) return 's3'; }
      if (co('s4') && !o.rinh && k < 7 && o.nhin && (b.n <= 2 || b.nap > 0.3) && (o.mauD < 0.85 || o.mauU < 0.6)) return 's4';
      if (o.lai('s1') && u.lai.s1 && (u.lai.s1.t < 0.4 || 60 + 10 * u.cap > d.mau * 1.4)) return 's1';
      if (co('s2') && o.nhin && k < 6.6 && b.n >= 3 && (o.ketD || o.chamD || k < 3.2 || (d.gay && d.gay.ten !== 'danh') || o.chet('s2', b.n * 0.7) || (b.n >= 6 && o.hoiD('s3') > 0.5))) return 's2';
      if (co('s1') && k < 8 && !(n.khoa > tran.t) && !n.cuong) return 's1'; return null;
    },
  }),
};
