// JUSTUS, kiếm phán xét. Luật theo DOT_6.md mục 5 (bản THAY_DOI_2: Chứng Nghiệm, S3 giữ để chiếu, đại kiếm cuối S4). Dùng Đức Tin thay mana, chặn chiêu đầu tiên, tia sáng dày dần.
import { DT } from '../data.js';
import { goc, kc, xoayToi } from '../toan.js';
import { hetDa, bac, diemNgam, noTron, baoVung } from '../chieuchung.js';
import { nghiChung, dangRaChieu } from '../maychung.js';
const trongTran = (tr, u, p) => tr.vat.find(v => v.loai === 'phapTran' && v.u === u.ben && !v.het && kc(v, p) < v.r + p.r * 0.5);
const themTin = (u, v) => { u.mana = Math.min(u.manaMax, u.mana + v); };
export default {
  id: 'justus',
  so: {
    ten: 'Justus', mau: 0xf0d27a, nl: { ten: 'Đức Tin', mau: '#ffe9a0' },
    chiso: { mau: [1320, 148], smvl: [54, 2.9], giap: [30, 3.9], khang: [34, 2], tocDanh: [0.63, 1.5], tocChay: 3.35, tam: 5, mana: [100, 0], hoiNL: 4, nlDau: 60 },
    danh: { tung: 0.22, thu: 0.2, xa: true, tocDan: 18 }, noiTai: { ten: 'Ý Chí Kiên Định' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'kiemPhat', ten: 'Kiếm Trừng Phạt', phim: 'Q', loai: 'phep', hoi: bac(8, 6), mana: 20, tung: 0.14, tamXa: 7, vungR: 1.5, bao: 0.5, choang: 0.6, st: bac(75, 215), smpt: 0.55, thu: 0.14, tuThan: true, di: 0.4 },
      s2: { kieu: 'quangHo', ten: 'Thánh Quang Hộ Thể', phim: 'E', hoi: bac(15, 11), mana: 25, tung: 0.04, giay: 3, st: bac(100, 270), smpt: 0.45, mauNhan: 0.09, thu: 0.06, tuThan: true, di: 0.8 },
      s3: { kieu: 'tiaPhan', ten: 'Hơi Thở Thánh Quang', phim: 'F', loai: 'phep', giu: true, hoi: bac(5, 3), mana: 0, ton: 12, tung: 0.1, dai: 8, rong: 0.32, giay: 4, st: bac(7, 18), smpt: 0.05, stNo: bac(30, 90), smptNo: 0.25, mauNo: 0.015, thu: 0.05, di: 0.8, tuThan: true },
      s4: { kieu: 'phapTranJ', ten: 'Trận Địa Thanh Tẩy', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 40, tung: 0.25, xa: 6, vungXa: 5, giay: 6, st: [350, 500, 650], smpt: 0.9, stGiay: [60, 90, 120], smptGiay: 0.18, kiemR: 2.5, bao: 0.8, thu: 0.16 },
    },
  },
  tn: () => [],
  duoc: (tr, u, k) => k === 's3' ? !u.nho.tia && (u.mana >= 12 || !!trongTran(tr, u, u)) : k !== 's1' || (kc(u, tr.dich(u)) < u.gt.chieu.s1.tamXa + 0.5 && tr.thay(u, tr.dich(u)) && !(tr.dich(u).vang > 0)),
  dau(u) { Object.assign(u.nho, { yLuc: 0, thienSu: false }); u.gt.thoat = 's2'; if (u.n.thuanKhiet) u.gt.chiso.hoiNL = 5.5; },
  /** Hơi Thở Thánh Quang chạy riêng, không chiếm chỗ của chiêu khác: vẫn dùng S1, S2, S4 khi đang chiếu */
  ep(tr, u, y) {
    const n = u.nho, T = n.tia; if (!T) return; const c = u.gt.chieu.s3, tran = trongTran(tr, u, u), giu = y.dangGiu ? !!y.dangGiu.s3 : !y.thoiTia; T.t += DT; u.hoi.s3 = tr.hoiCua(u, 's3'); u.hoi.danh = Math.max(u.hoi.danh || 0, 0.06);
    if (!tran) { u.mana = Math.max(0, u.mana - c.ton * DT); T.ngoai += DT; }
    if (u.mau <= 0 || (!giu && T.t > 0.12) || u.choang > 0 || u.cam > 0 || u.tung > 0 || u.bay || u.vang > 0 || (!tran && (u.mana <= 0 || T.ngoai >= c.giay)) || T.t > 20) { n.tia = null; u.hoi.s3 = tr.hoiCua(u, 's3') * (T.t < 1 ? 0.5 : 1); return void tr.bao('juTat', { u: u.ben }); }
    T.g = xoayToi(T.g, y.ngamTia ?? y.ngam ?? goc(u, tr.dich(u)), 2.094 * DT); if (!u.gay) u.g = T.g; u.nhanh.push({ m: -0.2, t: 0.01 }); if ((T.moc -= DT) > 0) return; T.moc += 0.25;
    const st = tr.stChieu(u, 's3'), nhip = u.n.xuyenThauJ ? 0.8 : 1, bo = u.n.xuyenThauJ ? 0.25 : 0, ds = tr.quetTrung(u, { x: u.x, z: u.z, g: T.g, dai: c.dai, rong: c.rong }, st), d = ds && ds.reduce((a, b) => kc(u, a) <= kc(u, b) ? a : b);
    if (!d) { T.truot += 0.25; if (T.truot > 0.25) { T.lien = 0; T.dich = null; } T.dai = c.dai; return; }
    if (T.dich !== d.ben) { T.dich = d.ben; T.lien = 0; } T.truot = 0; T.lien += 0.25; T.dai = kc(u, d); tr.bao('juNhip', { u: u.ben, d: d.ben, x: d.x, z: d.z, n: T.lien });
    tr.satThuong(u, d, st, 'phep', { chieu: 's3', huong: T.g, ma: T.ma, boGiap: bo }); for (const e of tr.dichs(u)) if (e !== d && e.mau > 0 && !(e.vang > 0) && kc(e, d) < 1.5 + e.r) tr.satThuong(u, e, st * 0.4, 'phep', { chieu: 's3', huong: goc(d, e), ma: T.ma, boGiap: bo });
    if (T.lien >= nhip - 1e-6) { T.lien -= nhip; const no = c.stNo[Math.max(0, u.capC.s3 - 1)] + c.smptNo * u.cs.smpt + c.mauNo * d.mauMax; tr.bao('juNo', { u: u.ben, d: d.ben, x: d.x, z: d.z }); tr.satThuong(u, d, no, 'phep', { chieu: 's3', huong: T.g, ma: T.ma, boGiap: bo }); }
  },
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
    trungDanh(tr, u) { themTin(u, u.n.coNgu ? 8 : 5); },
  },
  kieu: {
    kiemPhat(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1'), bao = u.n.roiNhanh ? 0.35 : c.bao, roi = (he, tre) => { const cho = { x: d.x, z: d.z }, v = tr.themVat({ loai: 'kiemRoi', u: u.ben, x: cho.x, z: cho.z, r: c.vungR, nguy: c.vungR + 0.3, nguyNang: 1.5, song: bao + tre, dat: false, buoc(t, w) { if (w.t < 0.2 + tre) { w.x = d.x; w.z = d.z; } }, tan(t, w) { t.bao('juRoi', { u: u.ben, x: w.x, z: w.z, r: w.r, nho: he < 1 }); if (noTron(t, u, w.x, w.z, w.r, st * he, { chieu: he < 1 ? 'mon' : 's1', sau: q => { if (he >= 1) t.choang(q, c.choang); } }) && he >= 1) themTin(u, 15); } }); return v; };
      tr.bao('juDau', { u: u.ben, x: d.x, z: d.z }); roi(1, 0); if (u.n.tamKiem) { roi(0.35, 0.3); roi(0.35, 0.6); } tr.thuChieu(u, g);
    },
    quangHo(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.giaiKC(u); u.nho.khienJ = tr.taoKhien(u, (tr.stChieu(u, 's2') + c.mauNhan * u.mauMax) * (u.n.hoTheJ ? 1.25 : 1), c.giay); tr.bao('juHo', { u: u.ben, giay: c.giay }); for (const b of tr.bans(u)) if (kc(u, b) <= 5) { tr.giaiKC(b); tr.taoKhien(b, (tr.stChieu(u, 's2') + c.mauNhan * b.mauMax) * 0.6, c.giay); tr.bao('juHo', { u: b.ben, giay: c.giay }); } tr.thuChieu(u, g); },
    tiaPhan(tr, u, g) { if (!hetDa(g)) return; u.nho.tia = { t: 0, ngoai: 0, moc: 0, lien: 0, truot: 0, dich: null, g: u.g, dai: g.c.dai, ma: u.soChieu }; tr.bao('juTia', { u: u.ben, giay: g.c.giay }); tr.thuChieu(u, g); },
    phapTranJ(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g, 0), r = c.vungXa, cap = u.capC.s4 - 1, st = (c.stGiay[cap] + c.smptGiay * u.cs.smpt) / 2, stK = tr.stChieu(u, 's4'), d0 = tr.dich(u); u.no = c.giay; tr.bao('juTran', { u: u.ben, x: p.x, z: p.z, r }); if (u.n.giaoHoang && kc(d0, p) < r + d0.r && !(d0.vang > 0)) tr.camLang(d0, 1);
      tr.themVat({ loai: 'phapTran', u: u.ben, x: p.x, z: p.z, r, nguy: r + 0.2, nguyNang: 1.4, song: c.giay, dat: false, moc: 0.5, mocK: 0.1, buoc(t, v) { const ds = t.dichs(u).filter(d => !(d.vang > 0) && kc(d, v) < r + d.r * 0.5); if (u.n.giamCam) for (const d of ds) if (!t.mien(d)) d.camLuot = Math.max(d.camLuot, 0.05); if ((v.mocK -= DT) <= 0) { v.mocK = 1.5; for (const b of [u, ...t.bans(u)]) if (b.mau > 0 && kc(b, v) < r) t.taoKhien(b, 0.08 * b.mauMax, 2.5); } if (ds.length) themTin(u, 4 * DT); if (!v.kiem && v.t >= c.giay - c.bao) { v.kiem = true; baoVung(t, u, v, c.kiemR, c.bao, 2.4); t.bao('juDaiKiem', { u: u.ben, x: v.x, z: v.z, r: c.kiemR, giay: c.bao }); } if ((v.moc -= DT) <= 0) { v.moc = 0.5; for (const d of ds) t.satThuong(u, d, st, 'phep', { chieu: 's4', huong: goc(v, d) }); } }, tan(t, v) { t.bao('juDaiRoi', { u: u.ben, x: v.x, z: v.z, r: c.kiemR }); noTron(t, u, v.x, v.z, c.kiemR, stK, { chieu: 's4' }); } }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'thuanKhiet', ten: 'Thuần Khiết', mota: 'Hồi 5.5 Đức Tin mỗi giây' }, { id: 'roiNhanh', ten: 'Rơi Nhanh', mota: 'Kiếm S1 rơi sau 0.35s' }, { id: 'coNgu', ten: 'Cổ Ngữ', mota: 'Đòn thường trúng +3 Đức Tin' }],
    6: [{ id: 'hoTheJ', ten: 'Hộ Thể', mota: 'Khiên S2 +25%' }, { id: 'xuyenThauJ', ten: 'Xuyên Thấu', mota: 'S3 bỏ qua 25% kháng phép, vụ nổ mỗi 0.8s' }, { id: 'cuongNhu', ten: 'Cương Nhu', mota: 'Nội tại chặn chiêu thì đẩy 2 đv kẻ áp sát' }],
    9: [{ id: 'cauNguyenJ', ten: 'Cầu Nguyện', mota: 'Nội tại hồi 18s' }, { id: 'giamCam', ten: 'Giam Cầm', mota: 'S4 cấm lướt' }, { id: 'batHoai', ten: 'Bất Hoại', mota: 'Trên 80 Đức Tin: giảm 12% sát thương nhận' }],
    12: [{ id: 'giaoHoang', ten: 'Giáo Hoàng', mota: 'S4 câm lặng 1s lúc mở' }, { id: 'thienSu', ten: 'Thiên Sứ', mota: 'Dưới 25% máu nhận khiên 25% máu (1 lần mỗi hiệp)' }, { id: 'tamKiem', ten: 'Tam Kiếm', mota: 'S1 rơi 3 kiếm nối nhau, kiếm sau 35%' }],
  },
  lenh: { ten: 'Phán quyết!', hinh: '⚖️', chieu: 's1', mota: 'Gọi kiếm xuống đầu địch' },
  may: { loi: ['canBang', 'thaDieu', 'laoVao'], phep: ['laChan', 'thieuDot'], nhanh: { 3: [0, 1], 6: [1, 0], 9: [0, 1], 12: [2, 1] } },
  /** Gặp Justus: đang bị tia chiếu thì dùng chiêu khống chế rẻ nhất, không có thì chạy vòng sát bên */
  gap(tran, u, d, m, y, di) {
    const T = d.nho.tia; if (!T || T.dich !== u.ben || u.gay || m.bo) return; const c = ['s1', 's2', 's3', 'p'].find(k => { const q = u.gt.chieu[k]; return q && (q.choang || q.day || q.hat || q.cam) && k !== u.gt.thoat && tran.dungDuoc(u, k) && kc(u, d) < (q.dai || q.tamXa || q.xa || q.r || 3) + 0.3; }); if (c && T.lien > 0.2) { y.chieu = c; return; }
    if (!u.gt.danh.xa) di(tran, u, d, m, { cuLy: 1.4, vong: m.vong });
  },
  nghi: nghiChung({
    vong: true, neKhien: 3.4, khongDanh: o => !!o.u.nho.tia, cuLy: o => trongTran(o.tran, o.u, o.u) ? 4 : 4.7,
    giua(o) { const T = o.u.nho.tia; if (T) o.y.thoiTia = !o.nhin || o.k > 8.6; return {}; },
    chon(o) {
      const { u, d, k, co, tran } = o, lon = dangRaChieu(o), du = u.hoi.s2 <= 0 && u.capC.s2 ? 25 : 0, T = u.nho.tia, trong = trongTran(tran, u, u);
      if (T) o.y.thoiTia = !o.nhin || k > 8.6 || (!trong && u.mana < 30 && T.lien < 0.5 && !o.ketD && o.mauD > 0.15);
      if (co('s2') && ((lon && k < 5 && o.mauU < 0.85) || o.mauU < 0.4 || u.cham.length > 1)) return 's2';
      if (co('s4') && k < 6.5 && !o.rinh && (o.ketD || o.mauD < 0.7 || o.mauU < 0.6)) { o.y.xa = !d.gt.danh.xa || o.sat ? Math.min(k * 0.35, 1.5) : k; return 's4'; }
      if (co('s3') && o.nhin && k < 7 && !o.truocKhien && (trong || o.ketD || (u.mana > 46 + du * 0.4 && u.hoi.s1 > 0.6))) return 's3';
      if (co('s1') && k < 6.8 && (u.mana - 20 >= du || o.ketD)) return 's1'; return null;
    },
  }),
};
