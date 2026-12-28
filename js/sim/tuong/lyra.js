// LYRA, thủy triều. Luật theo DOT_6.md mục 1. Ba tầng nước thì trói; sóng chỉ đánh khi có tường, có vực hoặc bị áp sát.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, diemNgam, baoVung, noTron, hen } from '../chieuchung.js';
import { nghiChung, dangRaChieu, xaTuong } from '../maychung.js';
import { xaMepSan } from '../aoanh.js';
const tang = (d, tr) => d.nho.trieu && d.nho.trieu.het > tr.t ? d.nho.trieu.n : 0;
/** Thêm một tầng nước; đủ ba thì trói */
function gan(tr, u, d) {
  if (d.mau <= 0 || d.vang > 0) return; const n = Math.min(3, tang(d, tr) + 1); d.nho.trieu = { n, het: tr.t + 4 }; tr.bao('lyTang', { u: u.ben, n });
  if (n >= 3 && !(d.nho.trieuNghi > tr.t)) { d.nho.trieu = null; d.nho.trieuNghi = tr.t + 6; const giay = u.n.giuChan ? 1.1 : 0.75; tr.troiChan(d, giay); tr.bao('lyTroi', { u: u.ben, x: d.x, z: d.z, giay }); }
}
export default {
  id: 'lyra',
  so: {
    ten: 'Lyra', mau: 0x4ab8e8,
    chiso: { mau: [1260, 142], smvl: [52, 2.8], giap: [24, 3.6], khang: [30, 1.5], tocDanh: [0.63, 1.5], tocChay: 3.35, tam: 5.5, mana: [420, 50] },
    danh: { tung: 0.22, thu: 0.2, xa: true, tocDan: 18 }, noiTai: { ten: 'Thủy Triều' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'bongBong', ten: 'Bong Bóng Nước', phim: 'Q', loai: 'phep', hoi: bac(6, 4), mana: 50, tung: 0.18, dai: 8, rong: 0.3, tocDan: 15, st: bac(70, 210), smpt: 0.55, choang: 0.7, thu: 0.16 },
      s2: { kieu: 'songDang', ten: 'Sóng Dâng', phim: 'E', loai: 'phep', hoi: bac(11, 8), mana: 60, tung: 0.24, dai: 7, rong: 0.7, tocDan: 10, st: bac(60, 180), smpt: 0.45, day: bac(1.5, 3), theoCap: { day: bac(1.5, 3) }, thu: 0.18 },
      s3: { kieu: 'dongChay', ten: 'Dòng Chảy', phim: 'F', hoi: bac(14, 10), mana: 60, tung: 0.06, giay: 2.5, st: bac(90, 260), smpt: 0.45, mauNhan: 0.08, thu: 0.08, tuThan: true, di: 0.8 },
      s4: { kieu: 'hongThuy', ten: 'Đại Hồng Thủy', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 100, tung: 0.25, xa: 9, vungXa: 3.5, bao: 0.8, giay: 4, st: [430, 640, 850], smpt: 1.35, hoiM: [0.03, 0.04, 0.05], thu: 0.2 },
    },
  },
  tn: () => [],
  dau(u) { u.nho.songLuc = -9; },
  noi: {
    trungDanh(tr, u, d) { tr.lamCham(d, 0.12, 1); if (u.n.tocHanh) { const n = u.nho; n.toc = n.tocHet > tr.t ? Math.min(3, n.toc + 1) : 1; n.tocHet = tr.t + 3; } },
    trungChieu(tr, u, d) { if (u.nho.maTrung !== u.soChieu) { u.nho.maTrung = u.soChieu; gan(tr, u, d); } },
    buoc(tr, u) { if (u.nho.tocHet > tr.t) u.nhanh.push({ m: 0.04 * u.nho.toc, t: 0.01 }); const K = u.nho.khienL; if (K && (K.v <= 0 || K.t <= 0)) { u.nho.khienL = null; if (K.v <= 0) { tr.bao('lyVoKhien', { u: u.ben }); if (u.n.chanLoi) for (let i = 0; i < 3; i++) { const p = diem(u, goc(u, tr.dich(u)) + (i - 1) * 0.8, 1.6); tr.themVat({ loai: 'bayNuoc', u: u.ben, x: p.x, z: p.z, r: 0.75, nguy: 0.9, nguyNang: 0.5, song: 4, dat: false, buoc(t, v) { const d = t.dich(u); if (v.t > 0.25 && d.mau > 0 && !(d.vang > 0) && kc(d, v) < v.r + d.r) { v.het = 'no'; t.troiChan(d, 0.6); t.bao('lyTroi', { u: u.ben, x: d.x, z: d.z, giay: 0.6 }); } } }); } } } },
    dapTuong(tr, u, d) { if (u.n.xuyenPhaL && tr.t - u.nho.songLuc < 1.2) tr.choang(d, 0.5 + Math.max(0, d.choang)); },
    chet(tr, u) { if (!u.n.nuocMat || u.nhoTran.nuocMat) return false; u.nhoTran.nuocMat = true; tr.giaiKC(u); u.dots = {}; u.vang = 2; u.hienV = true; u.mienCung = 2; u.gay = null; tr.bao('lyBong', { u: u.ben, giay: 2 }); hen(tr, u, 2, t => { if (u.mau > 0) { t.hoiMau(u, 0.25 * u.mauMax); t.bao('lyVoKhien', { u: u.ben }); } }); return true; },
  },
  kieu: {
    bongBong(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1'); tr.banTen(u, { loai: 's1', hinh: 'bongL', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: st, khiTrung: (t, _, d, p) => {
        const n = d.nho, dang = n.chamL > t.t && !(n.bongNghi > t.t), ca = t.satThuong(u, d, st, 'phep', { chieu: 's1', huong: p.huong, ma: p.ma }); t.bao('lyBoc', { u: u.ben, x: d.x, z: d.z, ngat: dang && !!ca }); if (!ca || d.mau <= 0) return;
        if (dang) { n.bongNghi = t.t + 6; t.choang(d, c.choang); } else t.lamCham(d, 0.25, 1.6); n.chamL = t.t + 1.6; if (u.n.batNay) hen(t, u, 0.6, q => { if (d.mau > 0 && !(d.vang > 0)) { q.bao('lyBoc', { u: u.ben, x: d.x, z: d.z }); q.satThuong(u, d, st * 0.35, 'phep', { chieu: 'mon', huong: p.huong }); gan(q, u, d); } });
      } }); tr.thuChieu(u, g);
    },
    songDang(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's2'), q = c.theoCap.day[Math.max(0, u.capC.s2 - 1)] || c.day; u.nho.songLuc = tr.t; tr.bao('lySong', { u: u.ben, huong: u.g });
      tr.banTen(u, { loai: 's2', hinh: 'songL', huong: u.g, toc: c.tocDan, dai: c.dai, rong: u.n.catGoc ? 1.3 : c.rong, xuyen: true, st: 0, stVat: st, khiTrung: (t, _, d, p) => { u.nho.songLuc = t.t; const ca = t.satThuong(u, d, st, 'phep', { chieu: 's2', huong: p.huong, ma: p.ma }); if (ca) { t.day(d, p.huong, q, u); d.nho.chamL = t.t + 1.6; t.lamCham(d, 0.25, 1.6); } } }); tr.thuChieu(u, g);
    },
    dongChay(tr, u, g) { if (!hetDa(g)) return; const c = g.c; u.nho.khienL = tr.taoKhien(u, tr.stChieu(u, 's3') + c.mauNhan * u.mauMax, c.giay); u.nhanh.push({ m: 0.3, t: 2 }); if (u.n.machNgam) tr.hoiMau(u, 0.04 * u.mauMax + 0.08 * (u.mauMax - u.mau)); tr.bao('lyKhien', { u: u.ben, giay: c.giay }); const b = tr.bans(u).sort((a, b) => a.mau / a.mauMax - b.mau / b.mauMax)[0]; if (b) { tr.taoKhien(b, tr.stChieu(u, 's3') + c.mauNhan * b.mauMax, c.giay); b.nhanh.push({ m: 0.3, t: 2 }); tr.bao('lyKhien', { u: b.ben, giay: c.giay }); } tr.thuChieu(u, g); },
    hongThuy(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), r = u.n.daiDuong ? 5 : c.vungXa, st = tr.stChieu(u, 's4'); if (u.n.niemChu) tr.taoKhien(u, 0.2 * u.mauMax, 2.5); baoVung(tr, u, p, r, c.bao, 2); tr.bao('lyGoi', { u: u.ben, x: p.x, z: p.z, r, giay: c.bao }); u.no = c.bao + 0.4;
      if (u.n.thuyTru) tr.themVat({ loai: 'truNuoc', u: u.ben, x: u.x, z: u.z, r: 2.2, song: 4, dat: false, buoc(t, v) { v.x = u.x; v.z = u.z; if (u.mau <= 0) v.het = 'tan'; else if (!(v.nghi > t.t)) for (const d of t.dichs(u)) if (!(d.vang > 0) && kc(d, u) < v.r + d.r) { v.nghi = t.t + 1; v.day = (v.day || 0) + 1; t.bao('lyCot', { u: u.ben, x: d.x, z: d.z }); t.day(d, goc(u, d), 2, u); } } });
      hen(tr, u, c.bao, t => { t.bao('lyDang', { u: u.ben, x: p.x, z: p.z, r }); noTron(t, u, p.x, p.z, r, st, { chieu: 's4', sau: d => t.hatTung(d, 0.8) });
        t.themVat({ loai: 'xoayL', u: u.ben, x: p.x, z: p.z, r, nguy: r + 0.2, nguyNang: 1.2, song: c.giay, dat: false, moc: 1, buoc(q, v) { const d = q.dich(u), k = kc(d, v); v.moc -= DT; const trong = d.mau > 0 && !(d.vang > 0) && !q.mien(d) && k < r + d.r * 0.5; if (trong) { d.cham.push({ m: 0.35, t: 0.03 }); if (u.n.tuDia) d.camLuot = Math.max(d.camLuot, 0.05); if (k > 0.4 && !d.bay && !(d.neo > 0) && !d.khongDay) q.nhich(d, (v.x - d.x) / k * 1.1 * DT, (v.z - d.z) / k * 1.1 * DT); } if (v.moc <= 0) { v.moc = 1; for (const b of [u, ...q.bans(u)]) if (b.mau > 0 && kc(b, v) < r + b.r * 0.5) { q.hoiMau(b, c.hoiM[Math.max(0, u.capC.s4 - 1)] * b.mauMax, 'chieu'); q.bao('lyHoi', { u: b.ben }); } if (trong) { d.nho.chamL = q.t + 1.2; gan(q, u, d); } } } }); });
      tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'batNay', ten: 'Bật Nảy', mota: 'S1 nảy lại mục tiêu sau 0.6s, 35% sát thương' }, { id: 'tocHanh', ten: 'Tốc Hành', mota: 'Đòn trúng +4% tốc chạy, tối đa 3' }, { id: 'machNgam', ten: 'Mạch Ngầm', mota: 'S3 hồi thêm 4% máu tối đa và 8% máu đã mất' }],
    6: [{ id: 'catGoc', ten: 'Cắt Góc', mota: 'S2 rộng 2.6 đv' }, { id: 'chanLoi', ten: 'Chắn Lối', mota: 'Khiên S3 vỡ để 3 bẫy trói 0.6s' }, { id: 'giuChan', ten: 'Giữ Chân', mota: 'Trói 3 tầng dài 1.1s' }],
    9: [{ id: 'xuyenPhaL', ten: 'Xuyên Phá', mota: 'S2 làm đập tường thì choáng thêm 0.5s' }, { id: 'niemChu', ten: 'Niệm Chú', mota: 'Tung S4 có khiên 20% máu' }, { id: 'tuDia', ten: 'Tử Địa', mota: 'Vực xoáy cấm lướt' }],
    12: [{ id: 'thuyTru', ten: 'Thủy Trụ', mota: 'S4 thêm 4 cột nước quanh Lyra, đẩy 2 đv kẻ áp sát' }, { id: 'daiDuong', ten: 'Đại Dương', mota: 'S4 rộng 5 đv' }, { id: 'nuocMat', ten: 'Nước Mắt', mota: 'Đòn chí tử: vào bong bóng 2s rồi hồi 25% máu (1 lần mỗi trận)' }],
  },
  lenh: { ten: 'Dâng sóng!', hinh: '🌊', chieu: 's2', mota: 'Đẩy địch bằng sóng ngay' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [2, 0], 9: [0, 1], 12: [1, 2] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: () => 5.3,
    chon(o) {
      const { u, d, k, co, tran } = o, sat = o.sat && k < 3, xoay = tran.vat.find(v => v.loai === 'xoayL' && v.u === u.ben && !v.het), rot = tran.san.vuc && xaMepSan(tran, d) < 3.4 && xaTuong(tran, d, o.h, 3.4) < 3.3;
      if (co('s4') && o.nhin && k < 8.5 && !o.rinh && (o.ketD || (o.chamD && o.mauD < 0.6))) { o.y.xa = k; return 's4'; }
      if (co('s3') && (o.mauU < 0.8 && (dangRaChieu(o) || sat))) return 's3';
      if (co('s2') && o.nhin && k < 6 && !(xoay && kc(d, xoay) < xoay.r) && (rot || o.tuongD < 2.4 || sat || (u.n.xuyenPhaL && o.tuongD < 3))) return 's2';
      if (co('s1') && o.nhin && k < 7.2 && !o.truocKhien) return 's1'; return null;
    },
  }),
};
