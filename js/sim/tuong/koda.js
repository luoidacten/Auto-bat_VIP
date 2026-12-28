// KODA, thú săn bám tường. Luật theo DOT_2.md mục 4.
import { goc, kc } from '../toan.js';
import { hetDa, vung, quat, luotQua, bac, khuat, nhieuNhat, ganTuong } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
import { DT } from '../data.js';
const tang = (tr, d) => d.nho.vuot && d.nho.vuot.het > tr.t ? d.nho.vuot.n : 0;
function cao(tr, u, d, n = 1) { if (d.mau <= 0) return; const a = d.nho.vuot = { n: Math.min(u.n.khatMauK ? 8 : 5, tang(tr, d) + n), het: tr.t + (u.n.vuotSac ? 6 : 4) }; tr.dot(u, d, 'vuotK', (5 + u.cap) * a.n, u.n.vuotSac ? 6 : 4, 'vl'); tr.bao('koVet', { u: d.ben, n: a.n }); }
/** Bám vào tường, cột hoặc mép vực gần nhất */
function bam(tr, u, g, w) { g.pha = 'bam'; g.t = 0; g.di = 0; g.trungNguoi = false; g.daVat = null; u.x = w.x; u.z = w.z; u.g = Math.atan2(w.nx, w.nz); g.w = w; g.lau = u.n.leoTreo ? 3.5 : 2.5; u.xuyen = false; tr.moLai(u, 'p', g.lau, u.gt.chieu.p); tr.bao('koBam', { u: u.ben, x: w.x, z: w.z, nx: w.nx, nz: w.nz }); }
function treo(tr, u, g, y, d) {
  if (g.pha === 'bam') {
    khuat(u, 1.15); if (y.ngam !== undefined) u.g = y.ngam; if (y.chieu === 'p' && g.t > 0.15) { delete u.lai.p; if (y.ngam === undefined) u.g = goc(u, d); g.pha = 'lao'; g.t = 0; u.vang = 0; tr.bao('chieu', { u: u.ben, ten: 'p', lai: true }); tr.bao('koVo', { u: u.ben, huong: u.g, dai: u.n.leoTreo ? 9 : 7 }); } else if (g.t >= g.lau) { delete u.lai.p; u.vang = 0; tr.thuChieu(u, g); }
  } else if (g.pha === 'lao') {
    const l = u.n.leoTreo ? 9 : 7; u.cao = 1.15 * Math.max(0, 1 - (g.di || 0) / Math.min(l, 4)); if (luotQua(tr, u, g, { dai: l, toc: 21, rong: 0.6, dung: true }, d => { if (tr.gay(u, d, 'p', u.g)) { cao(tr, u, d); if (u.n.tuTren) tr.choang(d, 0.7); } u.nho.manh = tr.t + 3; })) { u.cao = 0; tr.thuChieu(u, g); }
  }
}
export default {
  id: 'koda',
  so: {
    ten: 'Koda', mau: 0xc0563a,
    chiso: { mau: [1500, 170], smvl: [61, 3.4], giap: [30, 3.6], khang: [31, 1.6], tocDanh: [0.75, 3], tocChay: 3.65, tam: 1.45, mana: [0, 0] },
    danh: { tung: 0.18, thu: 0.22, xa: false }, noiTai: { ten: 'Vết Thương Sâu' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'caoLoan', ten: 'Cào Loạn Xạ', phim: 'Q', hoi: bac(6, 4), mana: 0, tung: 0.1, so: 2, nhip: 0.17, tam: 2, goc: 120, st: bac(40, 100), smvl: 0.4, di: 0.6, thu: 0.14 },
      s2: { kieu: 'xeToac', ten: 'Xé Toạc', phim: 'E', hoi: bac(9, 7), mana: 0, tung: 0.2, tam: 2.1, goc: 130, st: bac(40, 120), smvl: 0.2, tang: 0.15, thu: 0.24 },
      s3: { kieu: 'voMoi', ten: 'Vồ Mồi', phim: 'F', luotDi: true, hoi: bac(12, 8), mana: 0, tung: 0.1, dai: 5, rong: 0.5, toc: 15, st: bac(60, 160), smvl: 0.5, troi: 0.5, thu: 0.16 },
      s4: { kieu: 'thuTinh', ten: 'Thú Tính', phim: 'R', hoi: [90, 75, 60], mana: 0, tung: 0.3, giay: 6, hut: 0.2, tam: 1.6, st: [85, 125, 165], smvl: 0.4, thu: 0.05, tuThan: true },
      p: { kieu: 'bamTuong', ten: 'Bám Tường', phim: 'Shift', luotDi: true, hoi: [8], mana: 0, tung: 0.03, dai: 7, rong: 0.5, st0: 60, stCap: 6, smvl: 0.5, thu: 0.16 },
    },
  },
  tn: (u, tr) => [{ n: u.nho.vet || 0, max: u.n.khatMauK ? 8 : 5, mau: '#ff5a3a' }],
  dau(u) { Object.assign(u.nho, { thuT: 0, lan: 0, manh: 0 }); },
  duoc: (tr, u, k) => k !== 'p' || ganTuong(tr, u).k < 1.4,
  noi: {
    trungDanh(tr, u, d) { cao(tr, u, d); }, trungChieu(tr, u, d, k) { if (k === 's1' || k === 's3' || k === 's4') cao(tr, u, d); },
    daGay(tr, u, d, ca) { if (u.nho.thuT > tr.t && d !== u) tr.hoiMau(u, u.gt.chieu.s4.hut * ca, true); },
    nhan: (tr, u, d, { chieu }) => chieu === 's1' && u.nho.manh > tr.t ? 1.4 : 1,
    buoc(tr, u) {
      const n = u.nho, d = tr.dich(u); n.vet = tang(tr, d); if (u.n.danhHoi && n.vet >= 3) u.nhanh.push({ m: 0.25, t: 0.01 }); if (!(n.thuT > tr.t)) { if (n.thuBat) { n.thuBat = false; u.xuyen = false; u.dang = null; } return; }
      u.xuyen = true; if (u.n.thuBatDiet) u.cham = []; if (kc(u, d) < 1.25 && d.mau > 0 && !(d.vang > 0) && tr.t >= n.lan) { n.lan = tr.t + 0.7; tr.bao('koLuot', { u: u.ben, huong: Math.atan2(u.vx, u.vz) }); tr.gay(u, d, 's4', goc(u, d)); }
    },
  },
  kieu: {
    caoLoan(tr, u, g, y) { const c = g.c, r = u.n.vuot360; nhieuNhat(tr, u, g, y, n => { tr.bao('koCao', { u: u.ben, huong: u.g, n, tron: !!r, trung: quat(tr, u, g, r ? { x: u.x, z: u.z, r: c.tam + 0.2 } : vung(u, { tam: c.tam, goc: c.goc })) }); if (n === c.so) u.nho.manh = 0; }); },
    xeToac(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, n0 = tang(tr, d), H = vung(u, { tam: c.tam, goc: c.goc }), co = tr.quetTrung(u, H, tr.stChieu(u, 's2')); tr.bao('koXe', { u: u.ben, huong: u.g, n: co ? n0 : 0, trung: co });
      for (const d of co || []) { const n = tang(tr, d), du = n >= 5, ca = tr.satThuong(u, d, tr.stChieu(u, 's2') * (1 + c.tang * n) + (du ? 0.08 * (d.mauMax - d.mau) : 0), 'vl', { chieu: 's2', huong: goc(u, d) }); if (ca) { d.nho.vuot = null; delete d.dots.vuotK; if (du) { tr.lamCham(d, 0.5, 1.5); if (u.n.dutGan) tr.troiChan(d, 1); if (u.n.sinhMenh) tr.hoiMau(u, 0.4 * ca); } } } tr.thuChieu(u, g);
    },
    voMoi(tr, u, g, y, d) {
      if (g.pha === 'bam' || g.treo) return g.treo = true, treo(tr, u, g, y, d);
      const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('koVo', { u: u.ben, huong: u.g, dai: c.dai, nhay: true, dat: !!u.n.docTho }); } if (g.pha !== 'lao') return; if (u.n.docTho) khuat(u, -0.6); else u.cao = 1.1 * Math.sin(Math.PI * Math.min(1, (g.di || 0) / c.dai));
      if (!luotQua(tr, u, g, { ...c, dung: true }, d => { u.vang = 0; if (tr.gay(u, d, 's3', u.g)) { tr.troiChan(d, c.troi); if (u.n.canGiu) tr.moLai(u, 's3', 1.5, { kieu: 'canGiu', tung: 0.08, thu: 0.16 }); } })) return;
      u.cao = 0; const w = ganTuong(tr, u); if (!g.trungNguoi && w.k < 0.4) { g.treo = true; return bam(tr, u, g, w); } tr.thuChieu(u, g);
    },
    canGiu(tr, u, g, y, d) { if (!hetDa(g)) return; if (kc(u, d) < 2.2 && d.mau > 0) { tr.bao('koCan', { u: u.ben }); tr.day(d, goc(d, u), 3 + kc(u, d), u); } tr.thuChieu(u, g); },
    thuTinh(tr, u, g) { if (!hetDa(g)) return; const s = g.c.giay + (u.n.thuBatDiet ? 2 : 0); u.nho.thuT = tr.t + s; u.nho.thuBat = true; u.nhanh.push({ m: 0.4, t: s }); u.no = s; u.dang = 'bong'; tr.bao('koTru', { u: u.ben, giay: s }); tr.thuChieu(u, g); },
    bamTuong(tr, u, g, y, d) { if (hetDa(g)) { const w = ganTuong(tr, u); if (w.k > 1.6) return tr.thuChieu(u, g); return bam(tr, u, g, w); } treo(tr, u, g, y, d); },
  },
  nhanh: {
    3: [{ id: 'leoTreo', ten: 'Leo Trèo', mota: 'Bám được 3,5s, lao xa 9 đv', ap(u) { u.gt.chieu.p.dai = 9; } }, { id: 'vuotSac', ten: 'Vuốt Sắc', mota: 'Chảy Máu kéo dài 6s' }, { id: 'cuongBao', ten: 'Cuồng Bạo', mota: 'Cào Loạn Xạ hồi nhanh hơn 1s', ap(u) { const c = u.gt.chieu.s1; c.hoi = c.hoi.map(x => x - 1); } }],
    6: [{ id: 'tuTren', ten: 'Từ Trên Cao', mota: 'Lao từ tường choáng 0,7s' }, { id: 'dutGan', ten: 'Đứt Gân', mota: 'Xé Toạc đủ tầng trói 1s' }, { id: 'canGiu', ten: 'Cắn Giữ', mota: 'Sau Vồ Mồi, dùng lại để ngoạm và quăng địch ra sau lưng 3 đv' }],
    9: [{ id: 'vuot360', ten: 'Vuốt 360', mota: 'Cào Loạn Xạ thành vòng tròn' }, { id: 'danhHoi', ten: 'Đánh Hơi', mota: '+25% tốc chạy khi địch có 3 vết cào' }, { id: 'thuBatDiet', ten: 'Thú Tính Bất Diệt', mota: 'Thú Tính thêm 2s, không bị làm chậm' }],
    12: [{ id: 'docTho', ten: 'Độn Thổ', mota: 'Vồ Mồi chui xuống đất, không thể bị chọn' }, { id: 'khatMauK', ten: 'Khát Máu', mota: 'Chảy Máu tối đa 8 tầng' }, { id: 'sinhMenh', ten: 'Sinh Mệnh', mota: 'Xé Toạc đủ tầng hồi 40% sát thương gây ra' }],
  },
  lenh: { ten: 'Lên tường!', hinh: '🐾', chieu: 'p', mota: 'Bám tường khi đứng gần tường hoặc cột' },
  may: { loi: ['canBang', 'rinhRap', 'laoVao'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [1, 2], 6: [0, 1], 9: [1, 2], 12: [2, 1] } },
  nghi: nghiChung({
    cuLy: o => 1.2, toi(o) { const { u, tran, k } = o; if (u.gay || u.hoi.p > 0.4 || k < 2.6 || k > 9 || u.nho.thuT > tran.t) return null; const w = ganTuong(tran, u); return w.k < 3 && kc(w, o.d) < 6.4 ? w : null; },
    giua(o) { const { u, k, tran } = o, g = u.gay; if (g.pha !== 'bam') return null; const nguy = o.thay && o.thay.ten !== 'danh'; return (k < 6.4 && o.nhin && g.t > (nguy ? 1 : 0.35)) || g.t > g.lau - 0.2 ? { chieu: 'p' } : null; },
    chon(o) {
      const { u, d, mep, k, co, tran } = o, C = u.gt.chieu, n = tang(tran, d), thu = u.nho.thuT > tran.t;
      if (o.lai('s3') && k < 2.2) return 's3'; if (co('s2') && mep < 1.8 && (n >= 5 || (n >= 3 && o.chet('s2', 1 + 0.15 * n)) || (n >= 4 && d.nho.vuot.het - tran.t < 0.6))) return 's2';
      if (co('p') && !thu && k > 2.3 && k < 7.5 && o.nhin) return 'p'; if (co('p') && !thu && (o.mauU < 0.4 || o.ban) && k < 4 && tran.rnd() < 0.2) return 'p';
      if (co('s4') && k < 5 && !o.rinh && (o.mauD < 0.6 || o.mauU < 0.4 || (o.ketD && k < 3))) return 's4';
      if (co('s1') && mep < 1.7 && (u.hoi.danh > 0.2 || n < 4)) return 's1'; if (co('s3') && o.nhin && mep > 1.2 && mep < C.s3.dai - 0.6 && !o.ban) return 's3'; return null;
    },
  }),
};
