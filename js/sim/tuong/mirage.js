// MIRAGE, bậc thầy hoán vị. Luật theo DOT_5.md mục 2. Găm dao, đặt hộp dưới chân mình, búng tay đổi chỗ.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, luotQua, noTron, vungCham, diemNgam, trongSan } from '../chieuchung.js';
import { taoAnh, cacAnh, doiCho, xaMepSan } from '../aoanh.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const benR = u => u.n.ranRoi ? 1.5 : 1, voA = (t, v, vi) => { if (vi !== 'rot') t.bao('miVo', { u: v.u, x: v.x, z: v.z }); };
/** Đổi chỗ với nạn nhân bị găm dao */
function hoan(tr, u, d) { const ok = doiCho(tr, u, d); tr.bao('miBung', { u: u.ben, ok }); if (!ok) return; tr.vuaLuot(u); tr.choang(d, u.gt.chieu.s2.choang); if (u.n.camLangM) tr.camLang(d, 0.8 + u.gt.chieu.s2.choang); u.g = goc(u, d); u.nho.gam = 0; }
export default {
  id: 'mirage',
  so: {
    ten: 'Mirage', mau: 0xc9a0ff, nl: { ten: 'Náo Nhiệt', mau: '#e0a8ff' },
    chiso: { mau: [1380, 160], smvl: [55, 3], giap: [26, 3.8], khang: [30, 1.5], tocDanh: [0.65, 1.6], tocChay: 3.5, tam: 5.4, mana: [100, 0], hoiNL: 6, nlDau: 60 },
    danh: { tung: 0.22, thu: 0.2, xa: true, tocDan: 19 }, noiTai: { ten: 'Hiện Diện', giay: 5 }, uuTien: ['s2', 's3', 's1'],
    chieu: {
      s1: { kieu: 'tanAnhM', ten: 'Tàn Ảnh', phim: 'Q', luotDi: true, hoi: bac(13, 10), mana: 20, tung: 0.04, dai: 3, rong: 0.55, toc: 15, giay: 1.2, st: bac(60, 180), smpt: 0.4, thu: 0.05, loai: 'phep' },
      s2: { kieu: 'daoGuong', ten: 'Phi Dao Hoán Vị', phim: 'E', loai: 'phep', hoi: bac(11, 8), mana: 25, tung: 0.2, dai: 8, rong: 0.2, tocDan: 20, cam: 3, choang: 0.6, st: bac(60, 180), smpt: 0.45, thu: 0.16 },
      s3: { kieu: 'hopTu', ten: 'Hộp Tử Thần', phim: 'F', loai: 'phep', hoi: bac(14, 10), mana: 30, tung: 0.12, xa: 7, vungXa: 2.8, bao: 2, choang: 0.9, st: bac(110, 310), smpt: 0.85, thu: 0.12 },
      s4: { kieu: 'phanThanM', ten: 'Phân Thân Hoàn Hảo', phim: 'R', hoi: [110, 95, 80], mana: 50, tung: 0.3, giay: 10, mauA: [0.4, 0.5, 0.6], he: [0.35, 0.45, 0.55], st: [0, 0, 0], thu: 0.1, tuThan: true, di: 0.4 },
      p: { kieu: 'bienAnh', ten: 'Biến Ảnh', phim: 'Shift', hoi: [12], mana: 0, tung: 0.05, thu: 0.05, tuThan: true, di: 0.7 },
    },
  },
  tn: () => [],
  dau(u) { Object.assign(u.nho, { an: 0, gam: 0, tan: 0 }); },
  noi: {
    buoc(tr, u) { const n = u.nho; if (n.tan > tr.t) { if (u.gay?.ten !== 's1' && u.gay) n.tan = 0; else { u.vang = Math.max(u.vang, 0.03); u.hienV = true; } } if (u.n.thoatHiemM && !n.thoat && u.mau < 0.25 * u.mauMax && u.mau > 0 && !u.bay) { n.thoat = true; tr.luot(u, huongThoat(tr, u, tr.dich(u), 4), 4); tr.anThan(u, 1.5); tr.bao('miVo', { u: u.ben, x: u.x, z: u.z }); } },
    trungDanh(tr, u, d) { d.nho.aoAn = tr.t + u.gt.noiTai.giay; tr.bao('miAn', { u: u.ben }); },
    trungChieu(tr, u, d) { if (!(d.nho.aoAn > tr.t)) return; d.nho.aoAn = 0; tr.bao('miNoAn', { u: u.ben, x: d.x, z: d.z }); tr.satThuong(u, d, 25 + 5 * u.cap + 0.2 * u.cs.smpt, 'phep', { chieu: 'mon' }); if (u.n.aoAnM) { tr.bot(u, 's1', 1); tr.bot(u, 's2', 1); } },
  },
  kieu: {
    tanAnhM(tr, u, g) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; n.tan = tr.t + c.giay; taoAnh(tr, u, { mau: 0.2 * benR(u), song: 3, vo: voA }); tr.bao('miTan', { u: u.ben, huong: u.g, x: u.x, z: u.z, dai: c.dai, giay: c.giay }); }
      if (g.pha !== 'lao') return; if (u.n.guongPhan) { const bn = tr.phaDan(u, { x: u.x, z: u.z, r: 1.7 }); for (let i = 0; i < Math.min(3, bn); i++) tr.banTen(u, { loai: 'phanM', chieu: 'mon', hinh: 'manhGuong', huong: goc(u, tr.dich(u)) + (i - 1) * 0.12, toc: 22, dai: 9, rong: 0.16, st: 25 + 5 * u.cap, loaiST: 'phep' }); }
      if (luotQua(tr, u, g, c, d => { const st = tr.stChieu(u, 's1'); tr.bao('miDau', { u: u.ben, x: d.x, z: d.z }); tr.themVat({ loai: 'dauGuong', u: u.ben, x: d.x, z: d.z, song: 2, dat: false, buoc(t, v) { v.x = d.x; v.z = d.z; if (d.mau <= 0) v.het = 'tan'; }, tan(t, v) { if (d.mau <= 0) return; t.bao('miDauNo', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, st, 'phep', { chieu: 's1', huong: d.g }); } }); })) tr.thuChieu(u, g);
    },
    daoGuong(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; tr.banTen(u, { loai: 's2', hinh: 'daoSoi', huong: u.g, toc: c.tocDan, dai: c.dai + (u.n.tamXaM ? 2 : 0), rong: c.rong, st: tr.stChieu(u, 's2'), loaiST: 'phep', khiTrung: (t, _, d) => { if (d.mau <= 0 || d.chanLuc === t.t) return; u.nho.gam = t.t + c.cam; t.bao('miGam', { u: u.ben, giay: c.cam }); t.moLai(u, 's2', c.cam, { kieu: 'bungTay', tung: 0.08, thu: 0.14, tuThan: true }); } }); tr.thuChieu(u, g);
    },
    bungTay(tr, u, g, y, d) { if (!hetDa(g)) return; if (u.nho.gam > tr.t - 0.1) hoan(tr, u, d); tr.thuChieu(u, g); },
    hopTu(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = g.duoi ? { x: u.x, z: u.z } : diemNgam(tr, u, g, 0), st = tr.stChieu(u, 's3');
      u.nho.hop = tr.themVat({ loai: 'hopTu', u: u.ben, x: p.x, z: p.z, r: c.vungXa, nguy: c.vungXa + 0.2, nguyNang: 0.8, song: c.bao, dat: false, tan(t, v) { t.bao('miHop', { u: u.ben, x: v.x, z: v.z, r: v.r }); noTron(t, u, v.x, v.z, v.r, st, { chieu: 's3', sau: d => t.choang(d, c.choang) }); if (u.n.noKep) vungCham(t, u, v, { loai: 'khoiHong', r: 2.6, giay: 2.5, m: 0.4 }); } });
      tr.bao('miDat', { u: u.ben, x: p.x, z: p.z }); tr.thuChieu(u, g);
    },
    phanThanM(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, i = u.capC.s4 - 1, hai = u.n.songPhan, he = c.he[i] * (hai ? 0.65 : 1), ds = []; u.no = c.giay; tr.bao('miPhan', { u: u.ben, giay: c.giay });
      for (let j = 0; j < (hai ? 2 : 1); j++) ds.push(taoAnh(tr, u, { ...diem(u, u.g + (j ? -1.57 : 1.57), 1.3), mau: c.mauA[i] * benR(u), song: c.giay, kieu: 'toi', cuLy: 4.6, tamDanh: 5.8, guong: true, daoLuc: 1.2 + j, vo: voA, tan: (t, v) => { t.bao('miVo', { u: u.ben, x: v.x, z: v.z }); if (u.n.vuNoM) { t.bao('miHop', { u: u.ben, x: v.x, z: v.z, r: 3 }); noTron(t, u, v.x, v.z, 3, 150 + 0.5 * u.cs.smpt, { chieu: 'mon' }); } },
        chem: (t, v, d) => { if (t.biChan(v, d)) return; t.banTen(u, { tu: v, loai: 'phanM', chieu: 'mon', hinh: 'baiM', huong: goc(v, d), dich: d.tang > 0 ? null : d, toc: 19, dai: 10, rong: 0.12, st: u.cs.smvl * he, loaiST: 'phep' }); },
        buoc: (t, v, d, k) => { if ((v.daoLuc -= DT) > 0 || k > 7.5 || t.biChan(v, d)) return; v.daoLuc = 4; v.chem = t.t; t.banTen(u, { tu: v, loai: 'phanM', chieu: 'mon', hinh: 'daoSoi', huong: goc(v, d), toc: 20, dai: 8, rong: 0.2, st: t.stChieu(u, 's2') * he, loaiST: 'phep' }); } }));
      u.nho.phan = ds; tr.moLai(u, 's4', c.giay, { kieu: 'doiPhan', tung: 0.05, thu: 0.06, tuThan: true, di: 0.8 }); tr.thuChieu(u, g);
    },
    doiPhan(tr, u, g, y, d) { if (!hetDa(g)) return; const ds = (u.nho.phan || []).filter(v => !v.het), v = ds.sort((a, b) => kc(b, d) - kc(a, d))[0]; if (v) { doiCho(tr, u, v); const con = v.song - v.t - 4; if (con > 0.5) tr.themVat({ loai: 'hen', u: u.ben, x: u.x, z: u.z, song: 4, dat: false, tan(t) { if (!v.het && u.mau > 0) t.moLai(u, 's4', con, { kieu: 'doiPhan', tung: 0.05, thu: 0.06, tuThan: true, di: 0.8 }); } }); } tr.thuChieu(u, g); },
    bienAnh(tr, u, g, y, d) {
      if (!hetDa(g)) return; const ds = cacAnh(tr, u).filter(v => !v.guong), v = ds.sort((a, b) => kc(b, d) + xaMepSan(tr, b) * 0.4 - kc(a, d) - xaMepSan(tr, a) * 0.4)[0];
      if (v) doiCho(tr, u, v); else { taoAnh(tr, u, { ...trongSan(tr, diem(u, u.g + Math.PI, 0.9)), mau: 0.25 * benR(u), song: 6, vo: voA }); tr.bao('alAnh', { u: u.ben, x: u.x, z: u.z }); u.hoi.p = Math.min(u.hoi.p, 1.2); u.nho.pLai = true; } if (v) u.nho.pLai = false; tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'thangHoa', ten: 'Thăng Hoa', mota: 'Hồi 8 Náo Nhiệt mỗi giây', ap(u) { u.gt.chiso.hoiNL = 8; } }, { id: 'tamXaM', ten: 'Tầm Xa', mota: 'Dao bay 10 đv' }, { id: 'ranRoi', ten: 'Rắn Rỏi', mota: 'Ảo ảnh +50% máu' }],
    6: [{ id: 'camLangM', ten: 'Câm Lặng', mota: 'Đổi chỗ xong địch bị câm lặng thêm 0.8s' }, { id: 'noKep', ten: 'Nổ Kép', mota: 'S3 để khói chậm 40% trong 2.5s' }, { id: 'rongMo', ten: 'Rộng Mở', mota: 'S1 lướt 4.5 đv', ap(u) { u.gt.chieu.s1.dai = 4.5; } }],
    9: [{ id: 'guongPhan', ten: 'Gương Phản Đạn', mota: 'Đang lướt S1 thì đạn địch vỡ thành mảnh gương bay ngược lại' }, { id: 'vuNoM', ten: 'Vụ Nổ', mota: 'Phân thân hết giờ nổ 3 đv: 150 +50% SMPT' }, { id: 'aoAnM', ten: 'Ảo Ấn', mota: 'Nổ ấn giảm 1s hồi S1, S2' }],
    12: [{ id: 'songPhan', ten: 'Song Phân Thân', mota: 'S4 tạo 2 phân thân, mỗi con yếu hơn 35%' }, { id: 'thoatHiemM', ten: 'Thoát Hiểm', mota: 'Dưới 25% máu: lùi 4 đv, tàng hình 1.5s (1 lần mỗi hiệp)' }, { id: 'vinhHang', ten: 'Vĩnh Hằng', mota: '+15 tăng tốc chiêu', ap(u) { u.cs.tangToc += 15; } }],
  },
  lenh: { ten: 'Đổi chỗ!', hinh: '🪞', chieu: 's2', mota: 'Ném dao gương, trúng thì đổi chỗ' },
  may: { loi: ['canBang', 'thaDieu', 'rinhRap'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [0, 1], 9: [2, 1], 12: [2, 1] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => { const h = o.u.nho.hop; return h && !h.het && o.u.nho.gam > o.tran.t ? 4.4 : 5; },
    toi: o => { const h = o.u.nho.hop; return h && !h.het && o.u.nho.gam > o.tran.t && o.u.lai.s2 ? h : null; },                    // đã găm dao và đặt hộp: đứng trong hộp chờ búng tay
    dungYen: o => { const h = o.u.nho.hop; return !!(h && !h.het && o.u.nho.gam > o.tran.t && o.u.lai.s2 && kc(h, o.u) < 0.6 && !(o.sat && o.k < 1.6)); },
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, h = n.hop && !n.hop.het ? n.hop : null, gam = n.gam > tran.t && !!u.lai.s2, nguy = o.sat && k < 2.5, con = h ? h.song - h.t : 9, lo = xaMepSan(tran, u), loD = xaMepSan(tran, d);
      if (gam && o.lai('s2')) { const trongHop = h && kc(h, u) < h.r - 0.6 && kc(h, d) > h.r + 0.8; if (trongHop && con < 0.5) return 's2'; if (!h && n.gam - tran.t < 0.5 && (lo + 1 < loD || u.hoi.s3 > 0) && !(tran.san.vuc && lo > loD)) return 's2'; if (co('s3') && !h && n.gam - tran.t > 2) { o.y.xa = 0; return 's3'; } }
      if (co('s1') && (nguy || dangRaChieu(o)) && k < 5) { if (nguy) o.y.ngamDat = huongThoat(tran, u, d, 3); return 's1'; }
      if (o.lai('s4') && nguy && (n.phan || []).some(v => !v.het && kc(v, d) > k + 1.5)) return 's4'; if (co('p') && ((nguy && cacAnh(tran, u).some(v => !v.guong && kc(v, d) > k + 1)) || (!cacAnh(tran, u).length && k > 4 && !n.pLai))) return 'p';
      if (co('s4') && k < 8 && !o.rinh && (o.mauD < 0.8 || o.mauU < 0.7)) return 's4'; if (co('s2') && o.nhin && k < 7.4 && !o.truocKhien) return 's2';
      if (co('s3') && !gam && k < 7 && (o.ketD || (u.hoi.s2 > 3.5 && o.chamD) || (o.sat && k < 3.4 && u.hoi.s2 > 2.5))) { o.y.xa = o.ketD ? k : 0; return 's3'; } return null;
    },
  }),
};
