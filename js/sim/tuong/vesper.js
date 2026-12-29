// VESPER, thích khách bóng đêm. Luật theo 6_TUONG_MAU.md mục 3.
import { goc, kc, tuSauLung, diem } from '../toan.js';
import { hetDa, vung, quat, luotQua, hien } from '../chieuchung.js';
import { nghiChung, huongThoat } from '../maychung.js';
const sau = (d, xa = 1.05) => diem(d, d.g + Math.PI, xa);

export default {
  id: 'vesper', lung: true,
  so: {
    ten: 'Vesper', mau: 0x8a5cff,
    chiso: { mau: [1500, 170], smvl: [64, 3.6], giap: [29, 3.6], khang: [30, 1.5], tocDanh: [0.78, 3], tocChay: 3.65, tam: 1.35, mana: [300, 36] },
    danh: { tung: 0.18, thu: 0.22, xa: false }, noiTai: { ten: 'Đâm Sau Lưng', them: 0.4 }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'phiDao', ten: 'Phi Dao Ảnh Bộ', phim: 'Q', hoi: [9, 8.5, 8, 7.5, 7], mana: 45, tung: 0.12, dai: 7, theoCap: { dai: [7, 7.5, 8, 8.5, 9] }, rong: 0.22, tocDan: 20, st: [70, 110, 150, 190, 230], smvl: 0.8, cham: 0.3, chamGiay: 2, thu: 0.2 },
      s2: { kieu: 'xuyenTam', ten: 'Xuyên Tâm', phim: 'E', luotDi: true, hoi: [8, 7.5, 7, 6.5, 6], mana: 40, tung: 0.1, dai: 4, theoCap: { dai: [4, 4.5, 5, 5.5, 6] }, rong: 0.5, toc: 30, st: [45, 80, 115, 150, 185], smvl: 0.7, thu: 0.18 },
      s3: { kieu: 'anThanV', ten: 'Ẩn Thân', phim: 'F', giuTang: true, hoi: [16, 15, 14, 13, 12], mana: 60, tung: 0.1, giay: 2.5, theoCap: { giay: [2.5, 2.75, 3, 3.25, 3.5], cong: [60, 90, 120, 150, 180] }, cong: 60, nhanh: 0.4, thu: 0.05, di: 1, tuThan: true },
      s4: { kieu: 'baoDao', ten: 'Bão Phi Đao', phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.4, tam: 6, st: [400, 600, 800], smvl: 1.3, gan: [2.5, 1.3], dam: [100, 150, 200], damSmvl: 0.5, thu: 0.3, tuThan: true },
    },
  },
  dau(u) { u.nho.lungLuc = -99; u.nho.trung3 = []; },
  noi: {
    buoc(tr, u) { const n = u.nho; if (u.hienLuc !== n.hienCu) { n.hienCu = u.hienLuc; if (u.hienLuc > 0) n.anKich = tr.t + 0.9; } },
    nhan(tr, u, d, { chieu, huong, phu }) {
      if (phu || chieu === 'tuong' || huong === undefined || !tuSauLung(huong, d.g)) return 1; u.nho.lung = tr.t;
      return 1 + (u.n.tuHuyet ? 0.55 : u.gt.noiTai.them) + (u.n.doatMang && d.mau < d.mauMax * 0.3 ? 0.6 - (u.n.tuHuyet ? 0.15 : 0) : 0);
    },
    danh(tr, u, d, o) { const n = u.nho; if (n.anKich > tr.t) { o.st = o.st * 1.6 + u.gt.chieu.s3.cong; n.dapAn = true; n.anKich = 0; } if (n.hoanHao > tr.t) { o.st *= 1.6; n.hoanHao = 0; } },
    trungDanh(tr, u, d) { if (u.nho.dapAn) { u.nho.dapAn = false; tr.choang(d, 0.6); } trung(tr, u, d); },
    trungChieu(tr, u, d) { const n = u.nho; if (u.hienLuc === tr.t && n.hienCu !== u.hienLuc) { n.hienCu = u.hienLuc; n.anKich = tr.t + 0.9; } if (n.anKich > tr.t) { n.anKich = 0; tr.satThuong(u, d, u.gt.chieu.s3.cong, 'vl', { chieu: 'mon' }); } trung(tr, u, d); },
    chet(tr, u, tu) { if (!u.n.theThanV || u.nho.daThe) return false; u.nho.daThe = true; u.mienST = 0.4; const g = tu ? goc(tu, u) : u.g + Math.PI; tr.bao('veThe', { u: u.ben, x: u.x, z: u.z }); tr.giaiKC(u); u.bay = u.gay = null; tr.luot(u, g, 4); tr.anThan(u, 1.5); return true; },
  },
  kieu: {
    phiDao(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c;
      tr.banTen(u, { loai: 's1', hinh: 'dao', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's1'), khiTrung(t, _, d) { if (t.mien(d)) return; t.lamCham(d, c.cham, c.chamGiay); if (u.n.docAn) { t.dot(u, d, 'docV', (30 + 5 * u.cap) / 3, 3, 'phep'); tr.giamHoiMau(d, 0.3, 3); } t.moLai(u, 's1', 4, { kieu: 'anhBo', tung: 0.08, thu: 0.1, luotDi: true }); } }); tr.thuChieu(u, g);
    },
    anhBo(tr, u, g, y, d) {
      if (!hetDa(g)) return; if (d.mau > 0 && !(d.vang > 0)) { const p = u.n.dotKich ? diem(d, goc(d, u), 1.05) : sau(d); hien(tr, u, p.x, p.z); u.g = goc(u, d); if (u.n.dotKich) { tr.satThuong(u, d, 0.5 * u.cs.smvl, 'vl', { chieu: 's1', huong: u.g }); tr.day(d, u.g, 2.5, u); } if (u.n.amKich) tr.lamMu(d, 1); u.hoi.danh = Math.min(u.hoi.danh, 0.05); } tr.thuChieu(u, g);
    },
    xuyenTam(tr, u, g) {
      if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('veLao', { u: u.ben, huong: u.g, dai: g.c.dai }); }
      if (g.pha === 'lao' && luotQua(tr, u, g, g.c, d => { const lung = tuSauLung(u.g, d.g); if (tr.gay(u, d, 's2', u.g) && lung) u.n.luotXien ? tr.troiChan(d, 0.75) : tr.choang(d, 0.6); })) tr.thuChieu(u, g);
    },
    anThanV(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; tr.anThan(u, c.giay); u.nhanh.push({ m: c.nhanh, t: c.giay });
      if (u.n.phanThan) for (const l of [-0.7, 0.7]) { const h = u.g + l; tr.themVat({ loai: 'phanThan', u: u.ben, x: u.x, z: u.z, g: h, song: c.giay, moi: true, dat: false, buoc(t, v) { const p = { x: v.x + Math.sin(v.g) * 3.6 / 60, z: v.z + Math.cos(v.g) * 3.6 / 60, r: 0.5 }; if (t.chamVat(p)) v.g += 2.2; else { v.x = p.x; v.z = p.z; } } }); }
      tr.thuChieu(u, g);
    },
    baoDao(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's4'), co = tr.quetTrung(u, { x: u.x, z: u.z, r: c.tam }, st); for (const d of co || []) tr.satThuong(u, d, kc(u, d) - d.r <= c.gan[0] ? st * c.gan[1] : st, 'vl', { chieu: 's4', huong: goc(u, d) }); u.nho.trungBao = (co || []).map(d => d.ben); tr.bao('veBao', { u: u.ben, r: c.tam, trung: co }); if (u.n.hoanHao) u.nho.hoanHao = tr.t + 4;
      if (co) tr.moLai(u, 's4', 3, { kieu: 'hienSau', tung: 0.12, thu: 0.1, luotDi: true }); tr.thuChieu(u, g);
    },
    hienSau(tr, u, g) {                                                                  // hiện sau lưng kẻ thấp máu nhất trong những người vừa dính dao, đâm thêm một nhát
      if (!hetDa(g)) return; const c = u.gt.chieu.s4, d = tr.dichs(u).filter(e => e.mau > 0 && !(e.vang > 0) && u.nho.trungBao?.includes(e.ben)).sort((a, b) => a.mau / a.mauMax - b.mau / b.mauMax)[0];
      if (d) { const p = sau(d); hien(tr, u, p.x, p.z); u.g = goc(u, d); u.hoi.danh = 0; tr.bao('veHienSau', { u: u.ben }); tr.satThuong(u, d, c.dam[u.capC.s4 - 1] + c.damSmvl * u.cs.smvl, 'vl', { chieu: 's4', huong: u.g }); } tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'boPhapV', ten: 'Bộ Pháp Vô Hình', mota: 'Ẩn Thân +60% tốc chạy', ap(u) { u.gt.chieu.s3.nhanh = 0.6; } }, { id: 'docAn', ten: 'Độc Ăn Mòn', mota: 'Dao gây độc 30 +5/cấp trong 3s, giảm 30% hồi máu' }, { id: 'doanDao', ten: 'Đoản Đao', mota: '+15% tốc đánh', ap(u) { u.cs.tocDanh *= 1.15; } }],
    6: [{ id: 'tuHuyet', ten: 'Tử Huyệt', mota: 'Đòn sau lưng +55% thay vì +40%' }, { id: 'dotKich', ten: 'Đổi Hướng Đột Kích', mota: 'Phi Dao hiện ra trước mặt, đá đẩy 2,5 đv' }, { id: 'luotXien', ten: 'Lướt Xiên', mota: 'Xuyên Tâm từ sau lưng trói chân 0,75s' }],
    9: [{ id: 'amKich', ten: 'Ám Kích', mota: 'Dịch chuyển của Phi Dao làm mù 1s' }, { id: 'hoanHao', ten: 'Sát Thủ Hoàn Hảo', mota: 'Đòn đánh sau chiêu cuối ×1,6' }, { id: 'theThanV', ten: 'Thế Thân', mota: 'Đòn chí tử: để lại khúc gỗ, lùi 4 đv, tàng hình 1,5s với 1 máu (1 lần mỗi hiệp)' }],
    12: [{ id: 'phanThan', ten: 'Ảo Ảnh Phân Thân', mota: 'Ẩn Thân tạo 2 phân thân chạy hai hướng' }, { id: 'docSat', ten: 'Độc Sát', mota: 'Trúng 3 đòn trong 3s thì câm lặng 0,75s (mỗi 8s)' }, { id: 'doatMang', ten: 'Đoạt Mạng', mota: 'Đòn sau lưng lên kẻ dưới 30% máu +60%' }],
  },
  lenh: { ten: 'Ẩn thân!', hinh: '👻', chieu: 's3', mota: 'Tàng hình ngay khi hồi xong' },
  may: { loi: ['canBang', 'rinhRap', 'laoVao'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 1], 6: [0, 2], 9: [2, 0], 12: [2, 0] } },
  nghi: nghiChung({
    cuLy: o => o.u.tang > 0 ? 1 : 1.25,
    toi(o) { const { u, d, k } = o; if (u.gay || k > 7) return null; const p = sau(d, 1); return u.tang > 0 || (k < 3 && (d.choang > 0.2 || d.gay)) ? p : null; },
    khongDanh: o => o.u.tang > 0.35 && !(tuSauLung(o.h, o.d.g, 140) && o.mep < 0.95),
    giuXa: o => o.co('s3') && o.k < 4 ? 's3' : null,
    chon(o) {
      const { u, d, k, mep, co, m } = o, lung = tuSauLung(o.h, d.g, 130), C = u.gt.chieu; if (u.tang > 0) return u.tang < 0.3 && lung && co('s2') && k < C.s2.dai ? 's2' : null;
      if (o.lai('s4') && (o.mauD < 0.55 || k > 3)) return 's4'; if (o.lai('s1') && (o.mauU > 0.25 || o.mauD < 0.25) && (k > 1.7 || !lung || u.lai.s1.t < 1)) return 's1';
      if (co('s4') && k < 5.2 && !o.rinh && (o.mauD < 0.6 || o.ketD || o.mauU < 0.4 || o.chet('s4'))) return 's4';
      if (co('s3') && ((o.mauU < 0.4 && k < 4) || (k > 2.2 && k < 8.5 && !u.lai.s1 && u.hoi.s1 > 1) || (o.ban && k > 3))) { if (o.mauU < 0.4 && o.mauD > 0.35) m.chayTron = o.tran.t + 1.5; return 's3'; }
      if (co('s1') && o.nhin && k < C.s1.dai - 0.6 && !(o.sat && k < 1.3 && lung)) return 's1';
      if (co('s2') && k < C.s2.dai - 0.2 && (lung || o.ketD || (u.hoi.s1 > 0 && mep > 1.2) || o.chet('s2') || u.hoi.danh > 0.4)) return 's2'; return null;
    },
  }),
};
function trung(tr, u, d) {
  const n = u.nho; if (n.lung === tr.t) { tr.bao('sauLung', { u: d.ben }); if (tr.t - n.lungLuc > 8) { n.lungLuc = tr.t; tr.camLang(d, 0.6); } }
  if (u.n.docSat) { n.trung3 = [...n.trung3.filter(t => tr.t - t < 3), tr.t]; if (n.trung3.length >= 3 && tr.t >= (n.docSat || 0)) { n.docSat = tr.t + 8; n.trung3 = []; tr.camLang(d, 0.75); } }
}
