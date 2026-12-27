// JOKER, nữ quái bài bịp. Luật theo DOT_5.md mục 5. Lá đang cầm hai bên đều thấy.
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, truot, huongLuot, noTron, vungCham } from '../chieuchung.js';
import { taoAnh, doiCho, xaMepSan } from '../aoanh.js';
import { PHEP } from '../do.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const LA = { bich: '♠', chuon: '♣', ro: '♦', co: '♥', he: '🃏' }, MAU = { bich: '#b9c0ff', chuon: '#8be08b', ro: '#ffb14a', co: '#ff6a8a', he: '#ffd24a' };
const rut = (tr, u, tru = null) => { const h = u.n.thanBai ? 0.24 : 0.08, r = tr.rnd(); let k = r < h ? 'he' : ['bich', 'chuon', 'ro', 'co'][Math.min(3, Math.floor((r - h) / (1 - h) * 4))]; if (k === tru) k = { bich: 'chuon', chuon: 'co', co: 'ro', ro: 'bich', he: 'bich' }[k]; return k; };
const cam = (tr, u, k) => { u.nho.la = k; tr.bao('joLa', { u: u.ben, la: k }); };
/** Gắn một lá lên người địch: đủ hai đỏ hai đen thì choáng */
function gan(tr, u, d, la) { const B = d.nho.baiJ && d.nho.baiJ.het > tr.t ? d.nho.baiJ : { do: 0, den: 0 }; B.het = tr.t + 8; if (la !== 'bich' && la !== 'chuon') B.do++; if (la !== 'co' && la !== 'ro') B.den++; d.nho.baiJ = B; if (B.do >= 2 && B.den >= 2) { d.nho.baiJ = null; tr.choang(d, 1.1); tr.bao('joBo', { u: u.ben, x: d.x, z: d.z }); } else tr.bao('joGan', { u: u.ben, do: B.do, den: B.den }); }
/** Một lá trúng người */
function trung(tr, u, d, la, he, huong, ma) {
  const i = Math.max(0, u.capC.s1 - 1), st = tr.stChieu(u, 's1') * he * (la === 'bich' ? 1.4 * (u.n.bichDoc && d.mau < 0.4 * d.mauMax ? 1.3 : 1) : 1); tr.bao('joTrung', { u: u.ben, la, x: d.x, z: d.z }); const ca = tr.satThuong(u, d, st, 'phep', { chieu: 's1', huong, ma }); if (!ca) return;
  if (la === 'chuon') tr.troiChan(d, 0.7 + (u.n.tepNgat ? 0.3 : 0)); if (la === 'ro') for (const e of tr.quetTrung(u, { x: d.x, z: d.z, r: 2 }, st * 0.6) || []) if (e !== d) tr.satThuong(u, e, st * 0.6, 'phep', { chieu: 'mon', huong: goc(d, e) }); if (la === 'co') tr.hoiMau(u, [40, 60, 80, 100, 120][i] * he * (1 + 0.004 * u.cs.smpt)); if (la === 'he') { const x = u.x, z = u.z; if (doiCho(tr, u, d)) { u.g = goc(u, d); tr.bao('joDoi', { u: u.ben, x, z }); } } gan(tr, u, d, la);
}
function phi(tr, u, la, huong, he, o = {}) { const c = u.gt.chieu.s1, xa = u.n.nhanhTay ? 1.25 : 1; tr.banTen(u, { loai: 's1', hinh: 'laBai', la, huong, toc: c.tocDan * xa, dai: c.dai * xa, rong: c.rong, st: 0, stVat: tr.stChieu(u, 's1') * he, khiTrung: (t, _, d, p) => { trung(t, u, d, la, he, p.huong, p.ma); }, ...o }); }
const hai = (tr, u) => tr.rnd() < (u.n.voTanJ ? 0.25 : 0.15);
/** 70% hiệu lực của phép bổ trợ mượn được */
const MUON = {
  tocBien: (tr, u, d, g) => tr.luot(u, g, 2.8, true), neo: (tr, u) => { u.neo = 1.05; }, hoiMau: (tr, u) => { tr.hoiMau(u, 0.105 * u.mauMax, false, true); u.nhanh.push({ m: 0.3, t: 0.7 }); }, laChan: (tr, u) => tr.taoKhien(u, 0.7 * (150 + 20 * u.cap + 0.07 * u.mauMax), 2.5),
  thieuDot: (tr, u, d) => { tr.dot(u, d, 'thieu', 0.7 * (80 + 20 * u.cap) / 5, 5, 'chuan'); tr.giamHoiMau(d, 0.4, 3.5); }, kietSuc: (tr, u, d) => { tr.lamCham(d, 0.3, 1.75); d.kiet = 1.75; }, thanhTay: (tr, u) => { tr.giaiKC(u); u.mienKC = 0.7; }, xungLuc: (tr, u, d) => { if (kc(u, d) - d.r <= 3) tr.day(d, goc(u, d), 2.1, u); },
};
/** Lá này hợp với lúc này cỡ nào, máy dùng để chọn */
function hop(o, la) { const { u, d, k, tran } = o, lo = xaMepSan(tran, u), loD = xaMepSan(tran, d); return la === 'bich' ? (o.mauD < 0.45 ? 3 : 1.5) : la === 'chuon' ? (dangRaChieu(o) || (o.sat && k < 4) ? 2.6 : 1.4) : la === 'co' ? (o.mauU < 0.6 ? 3 : 0.8) : la === 'ro' ? 1.3 : (lo + 1.5 < loD ? 3.5 : o.sat && k < 2 && lo >= loD ? -2 : lo > loD + 1 ? -3 : 0.6); }
export default {
  id: 'joker',
  so: {
    ten: 'Joker', mau: 0xffd24a,
    chiso: { mau: [1380, 160], smvl: [52, 2.8], giap: [24, 3.6], khang: [30, 1.5], tocDanh: [0.66, 1.8], tocChay: 3.4, tam: 5.2, mana: [400, 48] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 20 }, noiTai: { ten: 'Bịp Bợm' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'phiBaiJ', ten: 'Phi Bài', phim: 'Q', loai: 'phep', hoi: bac(6, 4), mana: 45, tung: 0.16, dai: 7, rong: 0.2, tocDan: 20, st: bac(65, 185), smpt: 0.5, thu: 0.16 },
      s2: { kieu: 'rutBaiJ', ten: 'Rút Bài', phim: 'E', loai: 'phep', hoi: bac(9, 7), mana: 40, tung: 0.2, tamXa: 6, he: 0.7, thu: 0.16, tuThan: true, di: 0.4 },
      s3: { kieu: 'traoBai', ten: 'Tráo Bài', phim: 'F', luotDi: true, hoi: bac(11, 8), mana: 40, tung: 0.03, xa: 3, thu: 0.05 },
      s4: { kieu: 'vanCo', ten: 'Ván Cờ Đổi Chiều', phim: 'R', loai: 'phep', hoi: [90, 75, 60], mana: 100, tung: 0.4, tamXa: 7, st: [300, 450, 600], smpt: 0.9, dai: 10, rong: 0.8, st2: [350, 500, 650], day: 2, thu: 0.3, tuThan: true },
      p: { kieu: 'muonPhep', ten: 'Mượn Tý Nha!', phim: 'Shift', hoi: [25], mana: 0, tung: 0.05, thu: 0.05, tuThan: true, di: 0.8 },
    },
  },
  tn: u => [{ chu: LA[u.nho.la] || '', mau: MAU[u.nho.la], n: 0, max: 0 }],
  duoc: (tr, u, k) => { const d = tr.dich(u); return k === 'p' ? !!d.phepCuoi && tr.t - d.phepCuoi.t < 8 : k === 's2' || k === 's4' ? kc(u, d) < u.gt.chieu[k].tamXa + 1 && tr.thay(u, d) && !(d.vang > 0) : true; },
  dau(u) { Object.assign(u.nho, { la: 'bich', daoTac: 0 }); u.nho.chuaRut = true; },
  noi: {
    buoc(tr, u) { if (u.nho.chuaRut) { u.nho.chuaRut = false; cam(tr, u, rut(tr, u)); } },
    nhan(tr, u) { return u.nho.daoTac > tr.t ? 1.2 : 1; },
  },
  kieu: {
    phiBaiJ(tr, u, g) {
      if (!hetDa(g)) return; const la = u.nho.la, doi = hai(tr, u); if (doi) tr.bao('joHai', { u: u.ben }); tr.bao('joPhi', { u: u.ben, la, huong: u.g });
      const ban = () => { phi(tr, u, la, u.g, 1); if (u.n.phiBaLa) for (const s of [-1, 1]) phi(tr, u, la === 'he' ? 'bich' : la, u.g + s * 0.2, 0.3); }; ban(); if (doi) tr.themVat({ loai: 'hen', u: u.ben, x: u.x, z: u.z, song: 0.14, dat: false, tan(t) { if (u.mau > 0) phi(t, u, la, u.g, 0.6); } });
      cam(tr, u, rut(tr, u)); tr.thuChieu(u, g);
    },
    rutBaiJ(tr, u, g, y, d) {
      if (!hetDa(g)) return; const n = u.n.dieuLuyen ? 3 : 2, ds = Array.from({ length: n }, () => rut(tr, u)), diemLa = la => la === 'co' ? 3 * (1 - u.mau / u.mauMax) + 0.4 : la === 'bich' ? 1.6 + (d.mau < 0.4 * d.mauMax ? 1 : 0) : la === 'chuon' ? 1.4 : la === 'ro' ? 1.2 : xaMepSan(tr, u) + 1 < xaMepSan(tr, d) ? 3 : -1;
      ds.sort((a, b) => diemLa(b) - diemLa(a)); const doi = hai(tr, u); if (doi) tr.bao('joHai', { u: u.ben }); tr.bao('joRut', { u: u.ben, ds }); u.g = goc(u, d); phi(tr, u, ds[0], u.g, g.c.he, { dich: d.tang > 0 ? null : d, dai: 11 }); if (doi) phi(tr, u, ds[0] === 'he' ? 'bich' : ds[0], u.g + 0.3, g.c.he * 0.6, { dich: d.tang > 0 ? null : d, dai: 11 }); cam(tr, u, ds[1]); tr.thuChieu(u, g);
    },
    traoBai(tr, u, g, y) {
      if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y); tr.bao('joTrao', { u: u.ben, x: u.x, z: u.z, huong: g.h }); if (u.n.baiAo) taoAnh(tr, u, { mau: 0.12, song: 3, vo: (t, v, vi) => { if (vi !== 'rot') { t.bao('miVo', { u: u.ben, x: v.x, z: v.z }); vungCham(t, u, v, { loai: 'khoiHong', r: 2, giay: 2, m: 0.4 }); } } }); cam(tr, u, rut(tr, u, u.nho.la)); }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, g.c.xa, 0.2)) tr.thuChieu(u, g);
    },
    vanCo(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, i = u.capC.s4 - 1, p0 = u.mau / u.mauMax, r = tr.rnd(); let ra = u.n.gianLanJ ? (p0 > 0.35 ? 'toan' : 'trao') : r < 0.45 ? 'toan' : r < 0.8 ? 'phao' : 'trao'; if (u.n.sinhTu && p0 < 0.35 && tr.rnd() < 0.25) ra = 'mong'; tr.bao('joVan', { u: u.ben, ra, x: d.x, z: d.z, huong: goc(u, d) }); u.g = goc(u, d);
      if (ra === 'toan') { const x = d.x, z = d.z, st = tr.stChieu(u, 's4'); tr.themVat({ loai: 'laToan', u: u.ben, x, z, r: 1.9, nguy: 2.2, nguyNang: 1.8, song: 0.45, dat: false, tan(t) { t.bao('joToan', { u: u.ben, x, z }); if (noTron(t, u, x, z, 1.9, st, { chieu: 's4', sau: e => { t.troiChan(e, 0.7); gan(t, u, e, 'he'); } })) t.hoiMau(u, 60 + 10 * u.cap); } }); }
      else if (ra === 'phao') { const H = { x: u.x, z: u.z, g: u.g, dai: c.dai, rong: c.rong }, st = c.st2[i] + c.smpt * u.cs.smpt; tr.bao('joPhao', { u: u.ben, huong: u.g, dai: c.dai }); for (const d of tr.quetTrung(u, H, st, { quaCot: true }) || []) { tr.satThuong(u, d, st, 'phep', { chieu: 's4', huong: u.g }); tr.day(d, u.g, c.day, u); } }
      else if (ra === 'trao') { const a = u.mau / u.mauMax, b = d.mau / d.mauMax, k = Math.max(-0.2, Math.min(0.2, b - a)); if (d.mau > 0 && !tr.mien(d)) { u.mau = Math.max(1, Math.min(u.mauMax, (a + k) * u.mauMax)); d.mau = Math.max(1, Math.min(d.mauMax, (b - k) * d.mauMax)); } tr.bao('joTraoMau', { u: u.ben, k }); }
      else tr.choang(d, 1.8); tr.thuChieu(u, g);
    },
    muonPhep(tr, u, g, y, d) { if (!hetDa(g)) return; const P = d.phepCuoi; if (P && MUON[P.id]) { MUON[P.id](tr, u, d, P.id === 'tocBien' ? huongLuot(u, y) : u.g); tr.bao('joMuon', { u: u.ben, id: P.id, ten: PHEP[P.id].ten }); d.phepCuoi = null; if (u.n.daoTac) u.nho.daoTac = tr.t + 3; } tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'nhanhTay', ten: 'Nhanh Tay', mota: 'S1 nhanh và xa hơn 25%' }, { id: 'tromVat', ten: 'Trộm Vặt', mota: 'Mỗi hiệp +150 vàng', vang: 150 }, { id: 'bichDoc', ten: 'Bích Độc', mota: '♠ +30% lên kẻ dưới 40% máu' }],
    6: [{ id: 'tepNgat', ten: 'Tép Ngạt', mota: '♣ trói thêm 0.3s' }, { id: 'phiBaLa', ten: 'Phi Ba Lá', mota: 'S1 thành 3 lá quạt, lá phụ 30%' }, { id: 'baiAo', ten: 'Bài Ảo', mota: 'S3 để lại hình nhân 3s, vỡ thì chậm 40%' }],
    9: [{ id: 'voTanJ', ten: 'Vô Tận', mota: 'Tỉ lệ nhân đôi lá 25%' }, { id: 'dieuLuyen', ten: 'Điêu Luyện', mota: 'S2 chọn trong 3 lá' }, { id: 'daoTac', ten: 'Đạo Tặc', mota: 'Dùng P xong +20% sát thương 3s' }],
    12: [{ id: 'gianLanJ', ten: 'Gian Lận', mota: 'S4 hết ngẫu nhiên: trên 35% máu ra Toàn Năng, dưới thì Tráo Sinh Mệnh' }, { id: 'thanBai', ten: 'Thần Bài', mota: '🃏 xuất hiện gấp ba' }, { id: 'sinhTu', ten: 'Sinh Tử', mota: 'Dưới 35% máu, S4 có 25% ra Ác Mộng: choáng 1.8s' }],
  },
  lenh: { ten: 'Ném bài!', hinh: '🃏', chieu: 's1', mota: 'Ném lá đang cầm' },
  may: { loi: ['canBang', 'thaDieu', 'laoVao'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 2], 6: [0, 1], 9: [1, 0], 12: [0, 1] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: () => 5,
    chon(o) {
      const { u, d, k, co, tran } = o, la = u.nho.la, nguy = o.sat && k < 2.6, h = hop(o, la); if (co('p') && (['hoiMau', 'laChan'].includes(d.phepCuoi?.id) ? o.mauU < 0.7 : d.phepCuoi?.id === 'tocBien' ? nguy : d.phepCuoi?.id === 'xungLuc' ? k < 3 : k < 6)) { if (d.phepCuoi.id === 'tocBien') o.y.ngamDat = huongThoat(tran, u, d, 3); return 'p'; }
      if (co('s4') && k < 7 && !o.rinh && (o.mauU < 0.35 || o.mauD < 0.45 || o.ketD)) return 's4'; if (co('s3') && nguy && o.lui > 1.4) { o.y.ngamDat = huongThoat(tran, u, d, 3); return 's3'; }
      if (co('s1') && o.nhin && k < 6.6 && !o.truocKhien && (h >= 1.2 || (h > 0 && u.hoi.s3 > 1))) return 's1'; if (co('s2') && k < 6 && o.nhin && h >= -1) return 's2'; if (co('s3') && h < 0 && k > 3) { o.y.ngamDat = o.h + 1.57 * o.m.vong; return 's3'; } return null;
    },
  }),
};
