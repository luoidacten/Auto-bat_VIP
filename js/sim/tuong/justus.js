// JUSTUS, kiếm phán xét. Luật theo DOT_6.md mục 5. Dùng Đức Tin thay mana, chặn chiêu đầu tiên, tia sáng dày dần.
import { DT } from '../data.js';
import { goc, kc, xoayToi } from '../toan.js';
import { hetDa, bac, vung, diemNgam, noTron, hen } from '../chieuchung.js';
import { nghiChung, dangRaChieu } from '../maychung.js';
const trongTran = (tr, u, p) => tr.vat.find(v => v.loai === 'phapTran' && v.u === u.ben && !v.het && kc(v, p) < v.r + p.r * 0.5);
export default {
  id: 'justus',
  so: {
    ten: 'Justus', mau: 0xf0d27a, nl: { ten: 'Đức Tin', mau: '#ffe9a0' },
    chiso: { mau: [1320, 148], smvl: [54, 2.9], giap: [30, 3.9], khang: [34, 2], tocDanh: [0.63, 1.5], tocChay: 3.35, tam: 5, mana: [100, 0], hoiNL: 4, nlDau: 60 },
    danh: { tung: 0.22, thu: 0.2, xa: true, tocDan: 18 }, noiTai: { ten: 'Ý Chí Kiên Định' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'kiemPhat', ten: 'Kiếm Trừng Phạt', phim: 'Q', loai: 'phep', hoi: bac(8, 6), mana: 20, tung: 0.14, tamXa: 7, vungR: 1.5, bao: 0.5, choang: 0.6, st: bac(75, 215), smpt: 0.55, thu: 0.14, tuThan: true, di: 0.4 },
      s2: { kieu: 'quangHo', ten: 'Thánh Quang Hộ Thể', phim: 'E', hoi: bac(15, 11), mana: 25, tung: 0.04, giay: 3, st: bac(100, 270), smpt: 0.45, mauNhan: 0.09, thu: 0.06, tuThan: true, di: 0.8 },
      s3: { kieu: 'tiaPhan', ten: 'Tia Phán Quyết', phim: 'F', loai: 'phep', hoi: bac(11, 8), mana: 10, tung: 0.16, dai: 8, rong: 0.35, giay: 3, st: bac(22, 62), smpt: 0.16, thu: 0.14, di: 0.7 },
      s4: { kieu: 'phapTranJ', ten: 'Trận Địa Thanh Tẩy', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 40, tung: 0.25, xa: 6, vungXa: 5, giay: 5, st: [250, 375, 500], smpt: 0.9, thu: 0.16 },
    },
  },
  tn: () => [],
  duoc: (tr, u, k) => k !== 's1' || (kc(u, tr.dich(u)) < u.gt.chieu.s1.tamXa + 0.5 && tr.thay(u, tr.dich(u)) && !(tr.dich(u).vang > 0)),
  dau(u) { Object.assign(u.nho, { yLuc: 0, thienSu: false }); u.gt.thoat = 's2'; if (u.n.thuanKhiet) u.gt.chiso.hoiNL = 5.5; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, K = n.khienJ; if (K && (K.v <= 0 || K.t <= 0)) { n.khienJ = null; tr.bao('juVo', { u: u.ben, vo: K.v <= 0 }); if (K.v <= 0) u.mana = Math.min(100, u.mana + 20); }
      if (u.n.thienSu && !n.thienSu && u.mau > 0 && u.mau < 0.25 * u.mauMax) { n.thienSu = true; tr.taoKhien(u, 0.25 * u.mauMax, 4); tr.bao('juY', { u: u.ben }); }
    },
    nhan(tr, u, d, { loai }) { return loai === 'phep' && trongTran(tr, u, d) ? (100 + d.cs.khang) / (100 + 0.8 * d.cs.khang) : 1; },
    giam(tr, u) { return u.n.batHoai && u.mana > 80 ? 0.88 : 1; },
    chan(tr, u, tu, { chieu }) {
      const n = u.nho; if (!(chieu in tu.gt.chieu)) return false; if (n.yMa === tu.soChieu && n.yTu === tr.t) return true; if (n.yLuc > tr.t) return false; n.yLuc = tr.t + (u.n.cauNguyenJ ? 18 : 25); n.yMa = tu.soChieu; n.yTu = tr.t; tr.bao('juY', { u: u.ben, chan: true });
      if (kc(u, tu) < 3.5 + tu.r) { tr.lamCham(tu, 0.35, 1.5); if (u.n.cuongNhu && kc(u, tu) < 3) tr.day(tu, goc(u, tu), 2, u); } return true;
    },
    trungDanh(tr, u) { if (u.n.coNgu) u.mana = Math.min(100, u.mana + 3); },
  },
  kieu: {
    kiemPhat(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1'), bao = u.n.roiNhanh ? 0.35 : c.bao, roi = (he, tre) => { const cho = { x: d.x, z: d.z }, v = tr.themVat({ loai: 'kiemRoi', u: u.ben, x: cho.x, z: cho.z, r: c.vungR, nguy: c.vungR + 0.3, nguyNang: 1.5, song: bao + tre, dat: false, buoc(t, w) { if (w.t < 0.2 + tre) { w.x = d.x; w.z = d.z; } }, tan(t, w) { t.bao('juRoi', { u: u.ben, x: w.x, z: w.z, r: w.r, nho: he < 1 }); noTron(t, u, w.x, w.z, w.r, st * he, { chieu: he < 1 ? 'mon' : 's1', sau: q => { if (he >= 1) t.choang(q, c.choang); } }); } }); return v; };
      tr.bao('juDau', { u: u.ben, x: d.x, z: d.z }); roi(1, 0); if (u.n.tamKiem) { roi(0.35, 0.3); roi(0.35, 0.6); } tr.thuChieu(u, g);
    },
    quangHo(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.giaiKC(u); u.nho.khienJ = tr.taoKhien(u, (tr.stChieu(u, 's2') + c.mauNhan * u.mauMax) * (u.n.hoTheJ ? 1.25 : 1), c.giay); tr.bao('juHo', { u: u.ben, giay: c.giay }); for (const b of tr.bans(u)) if (kc(u, b) <= 5) { tr.giaiKC(b); tr.taoKhien(b, (tr.stChieu(u, 's2') + c.mauNhan * b.mauMax) * 0.6, c.giay); tr.bao('juHo', { u: b.ben, giay: c.giay }); } tr.thuChieu(u, g); },
    tiaPhan(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'chieu'; g.t = 0; g.moc = 0; g.lien = 0; tr.bao('juTia', { u: u.ben, giay: c.giay }); } if (g.pha !== 'chieu') return;
      if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 1.9 * DT); u.mana = Math.max(0, u.mana - 8 * DT); if (g.t >= c.giay || u.mana <= 0 || (g.t > 0.35 && y.chieu && y.chieu !== 's3')) { tr.bao('juTat', { u: u.ben }); return tr.thuChieu(u, g); }
      if ((g.moc -= DT) > 0) return; g.moc = 0.5; const H = vung(u, { dai: c.dai, rong: c.rong + 0.02 * g.lien }), st = tr.stChieu(u, 's3') * (1 + 0.1 * g.lien), ds = tr.quetTrung(u, H, st); if (ds) { g.lien++; tr.bao('juNhip', { u: u.ben, x: ds[0].x, z: ds[0].z, n: g.lien }); for (const d of ds) tr.satThuong(u, d, st, 'phep', { chieu: 's3', huong: u.g, boGiap: u.n.xuyenThauJ ? 0.25 : 0 }); } else g.lien = 0;
    },
    phapTranJ(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g, 0), r = c.vungXa, st = tr.stChieu(u, 's4') / 10, d0 = tr.dich(u); u.no = c.giay; tr.bao('juTran', { u: u.ben, x: p.x, z: p.z, r }); if (u.n.giaoHoang && kc(d0, p) < r + d0.r && !(d0.vang > 0)) tr.camLang(d0, 1);
      tr.themVat({ loai: 'phapTran', u: u.ben, x: p.x, z: p.z, r, nguy: r + 0.2, nguyNang: 1.4, song: c.giay, dat: false, moc: 0.5, mocK: 0.1, buoc(t, v) { const ds = t.dichs(u).filter(d => !(d.vang > 0) && kc(d, v) < r + d.r * 0.5); if (u.n.giamCam) for (const d of ds) if (!t.mien(d)) d.camLuot = Math.max(d.camLuot, 0.05); if ((v.mocK -= DT) <= 0) { v.mocK = 1.5; for (const b of [u, ...t.bans(u)]) if (b.mau > 0 && kc(b, v) < r) t.taoKhien(b, 0.07 * b.mauMax, 2.5); } if ((v.moc -= DT) <= 0) { v.moc = 0.5; for (const d of ds) t.satThuong(u, d, st, 'phep', { chieu: 's4', huong: goc(v, d) }); } } }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'thuanKhiet', ten: 'Thuần Khiết', mota: 'Hồi 5.5 Đức Tin mỗi giây' }, { id: 'roiNhanh', ten: 'Rơi Nhanh', mota: 'Kiếm S1 rơi sau 0.35s' }, { id: 'coNgu', ten: 'Cổ Ngữ', mota: 'Đòn thường trúng +3 Đức Tin' }],
    6: [{ id: 'hoTheJ', ten: 'Hộ Thể', mota: 'Khiên S2 +25%' }, { id: 'xuyenThauJ', ten: 'Xuyên Thấu', mota: 'S3 bỏ qua 25% kháng phép' }, { id: 'cuongNhu', ten: 'Cương Nhu', mota: 'Nội tại chặn chiêu thì đẩy 2 đv kẻ áp sát' }],
    9: [{ id: 'cauNguyenJ', ten: 'Cầu Nguyện', mota: 'Nội tại hồi 18s' }, { id: 'giamCam', ten: 'Giam Cầm', mota: 'S4 cấm lướt' }, { id: 'batHoai', ten: 'Bất Hoại', mota: 'Trên 80 Đức Tin: giảm 12% sát thương nhận' }],
    12: [{ id: 'giaoHoang', ten: 'Giáo Hoàng', mota: 'S4 câm lặng 1s lúc mở' }, { id: 'thienSu', ten: 'Thiên Sứ', mota: 'Dưới 25% máu nhận khiên 25% máu (1 lần mỗi hiệp)' }, { id: 'tamKiem', ten: 'Tam Kiếm', mota: 'S1 rơi 3 kiếm nối nhau, kiếm sau 35%' }],
  },
  lenh: { ten: 'Phán quyết!', hinh: '⚖️', chieu: 's1', mota: 'Gọi kiếm xuống đầu địch' },
  may: { loi: ['canBang', 'thaDieu', 'laoVao'], phep: ['laChan', 'thieuDot'], nhanh: { 3: [0, 1], 6: [1, 0], 9: [0, 1], 12: [2, 1] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.4, cuLy: o => trongTran(o.tran, o.u, o.u) ? 4 : 4.6,
    chon(o) {
      const { u, d, k, co } = o, lon = dangRaChieu(o), du = u.hoi.s2 <= 0 && u.capC.s2 ? 25 : 0;
      if (co('s2') && ((lon && k < 5 && o.mauU < 0.85) || o.mauU < 0.4 || u.cham.length > 1)) return 's2';
      if (co('s4') && k < 6.5 && !o.rinh && (o.ketD || o.mauD < 0.7 || o.mauU < 0.6)) { o.y.xa = o.sat ? Math.min(k * 0.35, 1.5) : k; return 's4'; }
      if (co('s3') && o.nhin && k < 7 && !o.truocKhien && u.mana - 10 >= du && (o.ketD || (k > 2.4 && u.mana > 45 && u.hoi.s1 > 0.8))) return 's3';
      if (co('s1') && k < 6.8 && (u.mana - 20 >= du || o.ketD)) return 's1'; return null;
    },
  }),
};
