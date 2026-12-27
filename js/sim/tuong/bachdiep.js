// BẠCH DIỆP, vạn kiếm. Luật theo DOT_6.md mục 3. Càng trúng càng nhiều kiếm sau lưng; ngừng đánh thì kiếm rụng.
import { DT } from '../data.js';
import { goc, kc } from '../toan.js';
import { hetDa, bac, truot, huongLuot, diemNgam, baoVung, noTron, hen } from '../chieuchung.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const themKiem = (tr, u, n) => { const cu = u.nho.kiem; u.nho.kiem = Math.max(0, Math.min(20, cu + n)); if (u.nho.kiem !== cu) tr.bao('bdKiem', { u: u.ben, n: u.nho.kiem, them: u.nho.kiem > cu }); };
export default {
  id: 'bachdiep',
  so: {
    ten: 'Bạch Diệp', mau: 0xbfe8ff,
    chiso: { mau: [1380, 160], smvl: [52, 2.8], giap: [24, 3.6], khang: [30, 1.5], tocDanh: [0.72, 2.2], tocChay: 3.45, tam: 4.8, mana: [420, 50] },
    danh: { tung: 0.18, thu: 0.18, xa: true, tocDan: 21 }, noiTai: { ten: 'Vạn Kiếm' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'loanTram', ten: 'Loạn Trảm', phim: 'Q', loai: 'phep', hoi: [0.6], mana: 25, tung: 0.08, dai: 7.5, rong: 0.16, tocDan: 24, st: bac(20, 48), smpt: 0.14, thu: 0.1, di: 0.6 },
      s2: { kieu: 'kiemTranB', ten: 'Kiếm Trận', phim: 'E', loai: 'phep', hoi: bac(12, 9), mana: 60, tung: 0.2, xa: 8, vungXa: 3, giay: 3, st: bac(90, 270), smpt: 0.7, thu: 0.16 },
      s3: { kieu: 'kiemHo', ten: 'Kiếm Hộ Pháp', phim: 'F', luotDi: true, hoi: bac(15, 11), mana: 50, tung: 0.03, dai: 4, st: bac(50, 150), giay: 2.5, thu: 0.05, tuThan: true },
      s4: { kieu: 'thienKiem', ten: 'Thiên Kiếm Trận', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 100, tung: 0.25, xa: 8, vungXa: 4, bao: 0.7, st: [200, 300, 400], smpt: 0.6, choang: 0.7, thu: 0.25 },
    },
  },
  tn: u => [{ n: u.nho.kiem, max: 20, mau: u.nho.kiem >= 12 ? '#ffffff' : '#8fd8ff' }],
  dau(u) { Object.assign(u.nho, { kiem: 0, dem: 0, chuoi: 0, tramLuc: -9, rung: 0, doGiap: 0, hai: 0, chanD: 0 }); if (u.n.tamXaB) u.cs.tam += 0.7; },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (tr.t - n.tramLuc > 2) n.chuoi = 0; u.gt.chieu.s1.mana = n.hai > tr.t ? 0 : 25 + (u.n.tietKiem ? 12 : 20) * n.chuoi;
      if (!u.n.batDiet && n.kiem > 0 && tr.t - Math.max(u.biDanhLuc || 0, n.trungB || 0) > 5) { if ((n.rung += DT) >= 1) { n.rung = 0; themKiem(tr, u, -1); } } else n.rung = 0;
      if (u.n.kiemGiap && n.doGiap !== n.kiem) { u.cs.giap += 1.5 * (n.kiem - n.doGiap); u.cs.khang += 1.5 * (n.kiem - n.doGiap); n.doGiap = n.kiem; }
      if (u.n.kiemHoThan && n.kiem >= 10 && !(n.chanD > tr.t)) { const p = tr.dan.find(p => (p.u - u.ben) % 2 && !p.het && !p.cung && Math.hypot(p.x - u.x, p.z - u.z) < 1.6); if (p) { p.het = true; n.chanD = tr.t + 3; tr.bao('phaDan', { u: u.ben, x: p.x, z: p.z, huong: p.huong }); tr.bao('bdDo', { u: u.ben, x: p.x, z: p.z }); } }
    },
    nhan(tr, u, d, { loai, phu }) { return loai === 'phep' && !phu ? 1 + 0.015 * u.nho.kiem : 1; },
    trungDanh(tr, u) { const n = u.nho; n.trungB = tr.t; if (++n.dem >= (u.n.tuKiem ? 3 : 4)) { n.dem = 0; themKiem(tr, u, 1); } },
    trungChieu(tr, u) { const n = u.nho; n.trungB = tr.t; if (n.maTrung !== u.soChieu) { n.maTrung = u.soChieu; themKiem(tr, u, 1); } },
  },
  kieu: {
    loanTram(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho, so = Math.min(4, n.chuoi + 1), st = tr.stChieu(u, 's1'), huong = u.g, dem = { n: 0 }, ma = u.soChieu; n.chuoi = Math.min(3, n.chuoi + 1); n.tramLuc = tr.t; tr.bao('bdTram', { u: u.ben, so, huong });
      const ban = i => tr.banTen(u, { loai: 's1', ma, hinh: 'kiemBang', huong: huong + (i % 2 ? 0.045 : -0.045) * Math.min(1, i), toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: st, khiTrung: (t, _, d, p) => t.satThuong(u, d, st * (dem.n++ ? 0.6 : 1), 'phep', { chieu: 's1', huong: p.huong, ma, boGiap: u.n.xuyenGiapB ? 0.25 : 0 }) });
      ban(0); for (let i = 1; i < so; i++) hen(tr, u, i * 0.07, () => { if (u.mau > 0) ban(i); }); tr.thuChieu(u, g);
    },
    kiemTranB(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), r = c.vungXa, st = tr.stChieu(u, 's2') / 6; tr.bao('bdTran', { u: u.ben, x: p.x, z: p.z, r });
      tr.themVat({ loai: 'tranKiem', u: u.ben, x: p.x, z: p.z, r, nguy: r + 0.2, nguyNang: 1, song: c.giay, dat: false, moc: 0.25, buoc(t, v) { const ds = t.dichs(u).filter(d => !(d.vang > 0) && kc(d, v) < r + d.r * 0.5); for (const d of ds) if (!t.mien(d)) { d.cham.push({ m: 0.25, t: 0.03 }); if (u.n.trongLuc && !(v.khoa & 1 << d.ben)) { v.khoa |= 1 << d.ben; d.camLuot = Math.max(d.camLuot, 1.2); } } if ((v.moc -= DT) > 0) return; v.moc = 0.5; v.nhip = (v.nhip || 0) + 1; t.quetTrung(u, { x: v.x, z: v.z, r }, st); for (const d of ds) { t.satThuong(u, d, st, 'phep', { chieu: 's2', huong: goc(v, d), boGiap: 0 }); if (u.n.hapNang) u.mana = Math.min(u.manaMax, u.mana + 8); } } }); tr.thuChieu(u, g);
    },
    kiemHo(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = y.ngamDat ?? (y.keo || y.mx || y.mz ? huongLuot(u, y) : goc(d, u)); tr.taoKhien(u, tr.stChieu(u, 's3') + 6 * n.kiem + 0.04 * u.mauMax, c.giay); tr.bao('bdHo', { u: u.ben, huong: g.h, x: u.x, z: u.z, giay: c.giay }); if (u.n.bocPha && n.kiem >= 3) { themKiem(tr, u, -3); tr.bao('bdBoc', { u: u.ben, x: u.x, z: u.z }); noTron(tr, u, u.x, u.z, 2.3, 30 + 5 * u.cap, { chieu: 'mon', day: 2 }); } }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, c.dai, 0.22)) tr.thuChieu(u, g);
    },
    thienKiem(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), r = c.vungXa, n = u.nho, k = n.kiem, st = tr.stChieu(u, 's4') * (1 + 0.025 * k); u.no = c.bao + 0.6; n.bay = tr.t + c.bao + 0.25; baoVung(tr, u, p, r, c.bao, 2.2); tr.bao('bdThien', { u: u.ben, x: p.x, z: p.z, r, giay: c.bao, so: k });
      hen(tr, u, c.bao, t => { t.bao('bdRoi', { u: u.ben, x: p.x, z: p.z, r, so: k }); noTron(t, u, p.x, p.z, r, st, { chieu: 's4', sau: d => t.choang(d, c.choang) }); if (!u.n.quyTong) themKiem(t, u, -Math.ceil(k / 2)); if (u.n.kiemHai) n.hai = t.t + 3; }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'tuKiem', ten: 'Tụ Kiếm', mota: '3 đòn thường được 1 Kiếm' }, { id: 'tietKiem', ten: 'Tiết Kiệm', mota: 'S1 liên tiếp chỉ tăng 12 mana mỗi lần' }, { id: 'tamXaB', ten: 'Tầm Xa', mota: '+0.7 tầm đánh' }],
    6: [{ id: 'trongLuc', ten: 'Trọng Lực', mota: 'S2 cấm lướt 1.2s' }, { id: 'bocPha', ten: 'Bộc Phá', mota: 'S3 tiêu 3 Kiếm, đẩy 2 đv quanh mình' }, { id: 'hapNang', ten: 'Hấp Năng', mota: 'S2 trúng hồi 8 mana mỗi nhịp' }],
    9: [{ id: 'xuyenGiapB', ten: 'Xuyên Giáp', mota: 'S1 xuyên 25% kháng phép' }, { id: 'batDiet', ten: 'Bất Diệt', mota: 'Kiếm không rụng' }, { id: 'kiemHoThan', ten: 'Kiếm Hộ Thân', mota: 'Từ 10 Kiếm: chặn 1 viên đạn mỗi 3s' }],
    12: [{ id: 'kiemHai', ten: 'Kiếm Hải', mota: 'Sau S4, S1 miễn mana 3s' }, { id: 'quyTong', ten: 'Quy Tông', mota: 'S4 không mất Kiếm' }, { id: 'kiemGiap', ten: 'Kiếm Giáp', mota: 'Mỗi Kiếm +1.5 giáp và kháng phép' }],
  },
  lenh: { ten: 'Vạn kiếm!', hinh: '🗡️', chieu: 's4', mota: 'Trút hết kiếm xuống đầu địch' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'laChan'], nhanh: { 3: [0, 1], 6: [1, 2], 9: [0, 2], 12: [1, 0] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.5, cuLy: o => o.u.cs.tam - 0.1,
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, nguy = o.sat && k < 2.6;
      if (co('s3') && (nguy || (dangRaChieu(o) && o.mauU < 0.6 && k < 5)) && (o.lui > 1.2 || o.mauU < 0.4)) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; }
      if (co('s4') && k < 7.6 && !o.rinh && ((n.kiem >= 10 && (o.ketD || o.chamD)) || (o.mauD < 0.35 && n.kiem >= 5) || (o.mauU < 0.3 && n.kiem >= 4))) { o.y.xa = k; return 's4'; }
      const du = u.hoi.s3 <= 0 && u.capC.s3 ? 50 : 0; if (co('s2') && k < 7 && u.mana - 60 >= du) { o.y.xa = Math.min(8, k + (nguy ? -0.6 : 0.7)); return 's2'; }
      if (co('s1') && o.nhin && k < 6.8 && !o.truocKhien && (o.mauD < 0.2 || (n.chuoi < 3 && u.mana - u.gt.chieu.s1.mana >= du + (n.chuoi ? 0 : 60)))) return 's1'; return null;
    },
  }),
};
