// VICTORIA, nữ chỉ huy. Luật theo DOT_7.md mục 2 (bản THAY_DOI_2: ba lính, hào quang theo thế, Vùng Đất Quân Lệnh, Thiết Binh). Ba thế trận dùng chung hồi chiêu từng ô; lính đổi vũ khí theo thế.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi } from '../toan.js';
import { hetDa, bac, vung, quat, noTron, hen, baoVung, vungCham, diemNgam, trongSan, truot, huongLuot, keoVe } from '../chieuchung.js';
import { dongDoi, laoDen } from '../dongdoi.js';
import { nghiChung, huongThoat } from '../maychung.js';
export const THE = ['co', 'ar', 'luc'], TEN_THE = { co: '🚩 CỜ', ar: '🔥 AR', luc: '🔫 LỤC' };
const linh = (tr, u) => tr.vat.filter(v => v.loai === 'linhV' && v.u === u.ben && !v.het), soLinh = u => u.n.quanDoi ? 4 : 3, to = (tr, u) => u.nho.to > tr.t ? 2 : 1, mauLinh = u => (240 + 30 * u.cap) * (u.n.giapBao ? 1.3 : 1), HQ = 6;
const BO = {
  co: {
    s1: { kieu: 'quetVanh', ten: 'Quét Cờ', phim: 'Q', hoi: bac(6, 4), mana: 40, tung: 0.16, r: 3.5, trong: 1.5, st: bac(65, 185), smvl: 0.55, thu: 0.18, tuThan: true, di: 0.5 },
    s2: { kieu: 'camCo', ten: 'Cắm Cờ', phim: 'E', hoi: bac(12, 9), mana: 50, tung: 0.14, xa: 6, vungXa: 1.6, choang: 0.7, day: 1.5, st: bac(50, 150), smvl: 0.4, thu: 0.14 },
    s3: { kieu: 'xungPhongV', ten: 'Xung Phong', phim: 'F', hoi: bac(14, 10), mana: 60, tung: 0.12, tamXa: 7, choang: 0.4, st: bac(40, 110), smvl: 0.15, thu: 0.12, tuThan: true, di: 0.6 },
  },
  ar: {
    s1: { kieu: 'loatDan', ten: 'Loạt AR', phim: 'Q', hoi: bac(6, 4), mana: 40, tung: 0.14, dai: 5.5, rong: 0.14, tocDan: 22, so: 5, st: bac(75, 210), smvl: 0.65, thu: 0.16 },
    s2: { kieu: 'luuDan', ten: 'Lựu Đạn', phim: 'E', hoi: bac(12, 9), mana: 50, tung: 0.14, xa: 6, vungXa: 2, day: 2, st: bac(70, 190), smvl: 0.5, thu: 0.14 },
    s3: { kieu: 'baoLua', ten: 'Bão Lửa', phim: 'F', hoi: bac(14, 10), mana: 60, tung: 0.16, xa: 6, vungXa: 3, giay: 3, st: bac(100, 280), smvl: 0.7, thu: 0.14 },
  },
  luc: {
    s1: { kieu: 'phatLuc', ten: 'Phát Chỉ Huy', phim: 'Q', hoi: bac(6, 4), mana: 40, tung: 0.16, dai: 7, rong: 0.18, tocDan: 27, st: bac(80, 220), smvl: 0.7, thu: 0.16 },
    s2: { kieu: 'luotLuc', ten: 'Bọc Lót', phim: 'E', luotDi: true, hoi: bac(12, 9), mana: 50, tung: 0.02, dai: 3, st: bac(60, 180), giay: 3, thu: 0.05, tuThan: true },
    s3: { kieu: 'phaoRoi', ten: 'Pháo Điện Từ', phim: 'F', hoi: bac(14, 10), mana: 60, tung: 0.14, xa: 8, vungXa: 3, bao: 1.5, choang: 0.9, st: bac(130, 360), smvl: 0.95, thu: 0.12 },
  },
};
function vaoThe(tr, u, the) { const n = u.nho; n.the = the; for (const k of ['s1', 's2', 's3']) u.gt.chieu[k] = { ...BO[the][k] }; u.gt.danh = the === 'co' ? { tung: 0.18, thu: 0.22, xa: false } : { tung: the === 'ar' ? 0.14 : 0.2, thu: 0.2, xa: true, tocDan: the === 'ar' ? 22 : 26 }; u.cs.tam = n.tam0 - (the === 'co' ? 2.6 : the === 'ar' ? 0.8 : 0); u.dang = the; delete u.lai.s2; tr?.bao('viThe', { u: u.ben, the }); }
/** Hào quang quanh Victoria: mỗi thế một thứ, đồng minh đứng gần cũng được hưởng */
function haoQuang(tr, u) {
  const n = u.nho, cu = n.hq ??= {}; for (const b of [u, ...tr.bans(u)]) {
    const gan = b.mau > 0 && (b === u || kc(b, u) <= HQ), hu = gan && n.the === 'co' ? 0.25 : 0; if ((cu[b.ben] || 0) !== hu) { b.cs.khangHU += hu - (cu[b.ben] || 0); cu[b.ben] = hu; } if (!gan) continue;
    if (n.the === 'co') b.nhanh.push({ m: 0.12, t: 0.01 }); if (n.the === 'ar') tr.troLuc(b, 'viAR', 0.1, 0.1); if (n.the === 'luc') tr.congThu(b, 'viLuc', 12 + u.cap, 0.1);
  }
}
function goiLinh(tr, u, i, im) {
  const n = u.nho, h = goc(u, tr.dich(u)), GOC = [0, 1.15, -1.15, Math.PI], p = diem(u, h + GOC[i], 1.4), v = dongDoi(tr, u, { loai: 'linhV', so: i, x: p.x, z: p.z, r: 0.42, mau: mauLinh(u) * to(tr, u), giap: u.cs.giap * 0.8, toc: () => 3.7 * (n.the === 'co' ? 1.25 : 1) * (n.phaoHieu > tr.t ? 1.2 : 1), da: 0.16, nhip: () => 1, tam: () => n.the === 'co' ? 0.55 : n.the === 'ar' ? 4.6 : 4.4,
    danh(t, w, d) { const st = (10 + 1.6 * u.cap + 0.1 * u.cs.smvl) * to(t, u) * (n.the === 'ar' ? 1.1 : 1) * (d.choang > 0 ? 1.2 : 1) * (u.n.bacThay ? 1.5 : 1), g = goc(w, d); if (n.the === 'co') { t.bao('viChemL', { u: u.ben, x: w.x, z: w.z, huong: g }); t.satThuong(u, d, st, 'vl', { chieu: 'mon', huong: g }); } else t.banTen(u, { tu: w, loai: 'linhBan', hinh: 'danLinh', huong: g, dich: d, toc: 24, dai: 8, rong: 0.12, st, loaiST: 'vl', chieu: 'mon' }); },
    /** Đội hình: thế Cờ lính đứng trước, AR hai bên, Lục phía sau. Mục tiêu bị choáng thì bỏ đội hình mà dồn vào */
    cho(t, w, d) { const h1 = goc(u, d), xa = kc(u, d); if (d.choang > 0.15 && xa < 8) return null; if (n.the === 'luc') return diem(u, h1 + Math.PI + [0, 0.9, -0.9, 0.45][i], 1.5); if (n.the === 'ar') return diem(u, h1 + [0.9, -0.9, 1.7, -1.7][i], 1.7); return xa > 6.5 ? diem(u, h1 + [0, 0.7, -0.7, 0.35][i], 1.7) : null; },
    truoc(t, w) { w.the = n.the; w.to = n.to > t.t; const M = mauLinh(u) * to(t, u); if (Math.abs(w.mauMax - M) > 1) { w.mau *= M / w.mauMax; w.mauMax = M; } return false; }, vo(t, w) { if (w.het === 'rot' || w.het === 'vo') n.ve[i] = t.t + (u.n.bacThay ? 9 : u.n.tiepVien ? 10 : 14); t.bao('viLinhGuc', { u: u.ben, x: w.x, z: w.z }); } });
  n.ve[i] = 1e9; if (!im) tr.bao('viLinhVe', { u: u.ben, x: v.x, z: v.z }); return v;
}
const LOAT = 5, NHIP_AR = 0.045;
/** Đòn thường thế AR (người dùng yêu cầu 28/12/2026): bóp cò một lần ra 5 viên liền trong 0,18 giây, mỗi viên 1/5 sát thương và tự chỉnh theo địch. Đồ kích khi đánh trúng chỉ tính viên trúng đầu tiên */
function loatAR(tr, u, g, d) {
  const n = u.nho, L = { da: false, chi: false }, st = u.cs.smvl / LOAT;
  const vien = (t, i) => {
    if (u.mau <= 0 || u.choang > 0 || n.the !== 'ar') return; const khoa = g.khoa && d.mau > 0 && !d.het && !(d.tang > 0) && !(d.vang > 0), h = (khoa ? goc(u, d) : u.g) + [0, 0.03, -0.03, 0.045, -0.045][i]; if (khoa) u.g = goc(u, d);
    t.banTen(u, { loai: 'loatV', chieu: 'danh', hinh: 'danAR', huong: h, toc: 26, dai: u.cs.tam + (khoa ? 4 : 0.5), rong: 0.12, st: 0, stVat: i ? 0 : u.cs.smvl, dich: khoa ? d : null, khiTrung(q, _, e, p) {
      if (!L.da) { L.da = true; return void q.trungDanh(u, e, st, p.huong, { sau: (a, b, c, ca, chi) => { L.chi = chi; } }); }
      if (u.mu > 0) return; const ca = q.satThuong(u, e, st * (L.chi ? u.cs.satChi : 1), 'vl', { chieu: 'danh', huong: p.huong, chi: L.chi }); if (ca && u.cs.hutMau) q.hoiMau(u, ca * u.cs.hutMau, true); } });
    t.bao('viTachAR', { u: u.ben, i, huong: h });
  };
  vien(tr, 0); for (let i = 1; i < LOAT; i++) hen(tr, u, i * NHIP_AR, t => vien(t, i));
}
/** Tên lửa chỉ huy: báo 0,5 giây rồi nổ */
const tenLua = (tr, u, p, st) => { tr.bao('viTenLua', { u: u.ben, x: p.x, z: p.z, r: 1.5, giay: 0.5 }); baoVung(tr, u, p, 1.5, 0.5, 1.3); hen(tr, u, 0.5, t => { t.bao('viNo', { u: u.ben, x: p.x, z: p.z, r: 1.5 }); noTron(t, u, p.x, p.z, 1.5, st, { loai: 'vl', chieu: 's4' }); }); };
export default {
  id: 'victoria',
  tap: [{ ten: 'Thế Cờ', hinh: '🚩', dang: u => u.nho.the === 'co', lam: (tr, u) => vaoThe(tr, u, 'co') }, { ten: 'Thế Súng Máy', hinh: '🔥', dang: u => u.nho.the === 'ar', lam: (tr, u) => vaoThe(tr, u, 'ar') }, { ten: 'Thế Súng Lục', hinh: '🔫', dang: u => u.nho.the === 'luc', lam: (tr, u) => vaoThe(tr, u, 'luc') }],      // nút ở Đấu Tập
  so: {
    ten: 'Victoria', mau: 0xe04a4a,
    chiso: { mau: [1400, 152], smvl: [56, 3], giap: [31, 3.9], khang: [32, 1.8], tocDanh: [0.65, 2], tocChay: 3.35, tam: 5, mana: [340, 42] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 26 }, noiTai: { ten: 'Ba Thế Trận' }, uuTien: ['s1', 's3', 's2'],
    chieu: { ...BO.co, s4: { kieu: 'menhLenh', ten: 'Mệnh Lệnh Tuyệt Đối', phim: 'R', hoi: [100, 85, 70], mana: 100, tung: 0.25, giay: 8, st: [110, 160, 210], smvl: 0.45, thu: 0.15, tuThan: true, di: 0.5 }, p: { kieu: 'chuyenTheV', ten: 'Chuyển Đổi Quân Lệnh', phim: 'Shift', hoi: [4], mana: 0, tung: 0.03, thu: 0.05, tuThan: true, di: 0.9 } },
  },
  tn: u => [{ chu: { co: '🚩', ar: '🔥', luc: '🔫' }[u.nho.the] || '🚩', mau: '#ffb0a0', n: 0, max: 0 }, { n: u.nho.soL ?? 3, max: soLinh(u), mau: '#e04a4a' }],
  banDanh(tr, u, g, d) { if (u.nho.the !== 'ar') return false; loatAR(tr, u, g, d); },
  duoc: (tr, u, k) => !(k === 's3' && u.nho.the === 'co' && !linh(tr, u).length),
  nhuDang(tr, u, d) { if (BO[d.the]) vaoThe(null, u, d.the); },
  dau(u) { Object.assign(u.nho, { the: 'co', tam0: u.cs.tam, ve: [0, 0, 0, 0], moi: true, to: 0, soL: 0, thiVe: false, tlLuc: 0, tlCon: 0, phaoHieu: 0, hq: {} }); vaoThe(null, u, 'co'); },
  noi: {
    buoc(tr, u) {
      const n = u.nho; for (let i = 0; i < soLinh(u); i++) if (tr.t >= n.ve[i]) goiLinh(tr, u, i, n.moi); n.moi = false; n.soL = linh(tr, u).length; haoQuang(tr, u);
      if (n.to > tr.t && n.tlCon > 0 && tr.t >= n.tlLuc) { const d = tr.dichs(u).filter(q => q.mau > 0 && !(q.vang > 0) && kc(u, q) < 12).sort((a, b) => a.mau - b.mau)[0]; if (d) { n.tlLuc = tr.t + 1.6; n.tlCon--; tenLua(tr, u, trongSan(tr, { x: d.x + d.vx * 0.25, z: d.z + d.vz * 0.25 }), tr.stChieu(u, 's4')); } }
    },
    nhan: (tr, u, d, { chieu }) => u.n.bacThay && chieu !== 'mon' ? 0.75 : 1,
    chet(tr, u) { if (!u.n.thiVe || u.nho.thiVe) return false; const v = linh(tr, u)[0]; if (!v) return false; u.nho.thiVe = true; tr.bao('viTheMang', { u: u.ben, x: v.x, z: v.z }); v.mau = 0; v.het = 'vo'; v.vo(tr, v); hen(tr, u, 0.02, t => { if (u.mau > 0) { t.hoiMau(u, 0.12 * u.mauMax); u.mienST = 0.6; } }); return true; },
  },
  kieu: {
    quetVanh(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, d = tr.dich(u), k = kc(u, d), trong = k + d.r * 0.3 >= c.trong, he = u.n.donut && d.choang > 0 ? 1.35 : 1; let co = false; if (trong) co = quat(tr, u, g, { x: u.x, z: u.z, r: c.r }, { he, sau: q => tr.lamCham(q, 0.3, 1.5) }); else tr.phaVat(u, { x: u.x, z: u.z, r: c.r }, 's1'); tr.bao('viVanh', { u: u.ben, r: c.r, trong: c.trong, trung: co }); tr.thuChieu(u, g);
    },
    camCo(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g, 0), st = tr.stChieu(u, 's2'); baoVung(tr, u, p, c.vungXa, 0.3, 1.2); tr.bao('viCo', { u: u.ben, x: p.x, z: p.z, r: c.vungXa, giay: 0.3 });
      hen(tr, u, 0.3, t => { t.bao('viCoCam', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); t.themVat({ loai: 'coV', u: u.ben, x: p.x, z: p.z, r: 0.2, vr: 3, song: 5, dat: false, buoc(q, v) { for (const b of [u, ...q.bans(u)]) if (b.mau > 0 && kc(b, v) < 3) q.tangTocDanh(b, 'quanLenh', 0.15, 0.1); } }); noTron(t, u, p.x, p.z, c.vungXa, st, { loai: 'vl', chieu: 's2', sau: (d, h) => { t.choang(d, c.choang); t.day(d, h, c.day, u); } }); if (u.n.thuHoiCo) t.moLai(u, 's2', 3, { kieu: 'nhoCo', tung: 0.1, thu: 0.1, tuThan: true, p }); }); tr.thuChieu(u, g);
    },
    nhoCo(tr, u, g, y, d) { if (!hetDa(g)) return; const p = g.c.p; tr.vat.filter(v => v.loai === 'coV' && v.u === u.ben).forEach(v => { v.het = 'nho'; }); tr.bao('viNho', { u: u.ben, x: p.x, z: p.z }); if (d.mau > 0 && !(d.vang > 0) && kc(d, p) < 5) { const k = kc(d, p); if (k > 0.4) tr.day(d, goc(d, p), Math.min(2, k), u); } tr.thuChieu(u, g); },
    xungPhongV(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's3'); let da = 0; tr.bao('viXung', { u: u.ben }); linh(tr, u).forEach(v => laoDen(tr, v, t => t.dich(u), 15, { lau: 0.6, trung: (t, w, d) => { t.bao('viHuc', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, st, 'vl', { chieu: 's3', huong: goc(w, d) }); const them = Math.min(c.choang, 1 - da); if (them > 0.01 && d.mau > 0) { da += them; t.choang(d, Math.max(0, d.choang) + them); } } })); tr.thuChieu(u, g);
    },
    loatDan(tr, u, g) { if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1') / c.so; const h = u.g, ban = (t, i) => { if (u.mau <= 0) return; const q = h + (i - (c.so - 1) / 2) * 0.12; t.banTen(u, { loai: 's1', hinh: 'danAR', huong: q, toc: c.tocDan, dai: c.dai, rong: c.rong, st, loaiST: 'vl' }); if (i) t.bao('viTachAR', { u: u.ben, i, huong: q }); }; tr.bao('viLoat', { u: u.ben, huong: h }); ban(tr, 0); for (let i = 1; i < c.so; i++) hen(tr, u, i * 0.035, t => ban(t, i));      // quét nòng từ trái sang phải, 5 viên trong 0,14 giây
      tr.thuChieu(u, g); },
    luuDan(tr, u, g) { if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), st = tr.stChieu(u, 's2'), bay = 0.42; baoVung(tr, u, p, c.vungXa, bay, 1.3); tr.bao('viLuu', { u: u.ben, x: u.x, z: u.z, x1: p.x, z1: p.z, giay: bay, r: c.vungXa }); hen(tr, u, bay, t => { t.bao('viNo', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); noTron(t, u, p.x, p.z, c.vungXa, st, { loai: 'vl', chieu: 's2', day: c.day }); }); tr.thuChieu(u, g); },
    baoLua(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), st = tr.stChieu(u, 's3') / 6; tr.bao('viBao', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); const v = vungCham(tr, u, p, { loai: 'baoLuaV', r: c.vungXa, giay: c.giay, m: u.n.luoiDan ? 0.4 : 0.05 }), cu = v.buoc; v.nguyNang = 1.1; v.moc = 0.3; v.buoc = (t, w) => { cu(t, w); if ((w.moc -= DT) > 0) return; w.moc = 0.5; for (const d of t.quetTrung(u, { x: w.x, z: w.z, r: w.r }, st, { quaCot: true }) || []) t.satThuong(u, d, st, 'vl', { chieu: 's3', huong: goc(w, d) }); }; tr.thuChieu(u, g);
    },
    phatLuc(tr, u, g) { if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1'); tr.banTen(u, { loai: 's1', hinh: 'danLuc', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: st, khiTrung: (t, _, d, p) => { if (t.satThuong(u, d, st, 'vl', { chieu: 's1', huong: p.huong, ma: p.ma }) && u.n.phaGiapV) d.giamGiap = { n: 3.75, t: 3 }; } }); tr.bao('viPhat', { u: u.ben, huong: u.g }); tr.thuChieu(u, g); },
    luotLuc(tr, u, g, y) { const c = g.c; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y); tr.taoKhien(u, tr.stChieu(u, 's2') + 0.06 * u.mauMax, c.giay); tr.bao('viLuot', { u: u.ben, x: u.x, z: u.z, huong: g.h, dai: c.dai }); } if (g.pha === 'nhay' && truot(tr, u, g, g.h, c.dai, 0.18)) tr.thuChieu(u, g); },
    phaoRoi(tr, u, g) { if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), bao = u.n.xuyenAm ? 0.7 : c.bao, st = tr.stChieu(u, 's3'); baoVung(tr, u, p, c.vungXa, bao, 2); tr.bao('viGoi', { u: u.ben, x: p.x, z: p.z, r: c.vungXa, giay: bao }); hen(tr, u, bao, t => { t.bao('viPhao', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); noTron(t, u, p.x, p.z, c.vungXa, st, { loai: 'vl', chieu: 's3', sau: d => t.choang(d, c.choang) }); }); tr.thuChieu(u, g); },
    menhLenh(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho; n.to = tr.t + c.giay; n.tlCon = 5; n.tlLuc = tr.t + 0.3; u.no = c.giay; for (let i = 0; i < soLinh(u); i++) if (!linh(tr, u).some(v => v.so === i)) goiLinh(tr, u, i); for (const v of linh(tr, u)) { v.mauMax = mauLinh(u) * 2; v.mau = v.mauMax; } tr.bao('viLenh', { u: u.ben, giay: c.giay });
      if (u.n.phaoDaiV) { const H = vung(u, { tam: 6, goc: 180 }), st = 80 + 8 * u.cap + 0.4 * u.cs.smvl; tr.bao('viQuet', { u: u.ben, huong: u.g }); for (const d of tr.quetTrung(u, H, st) || []) tr.satThuong(u, d, st, 'vl', { chieu: 's4', huong: goc(u, d) }); } tr.thuChieu(u, g);
    },
    chuyenTheV(tr, u, g, y, d) {
      const n = u.nho; if (hetDa(g)) { const the = THE[(THE.indexOf(n.the) + 1) % 3]; vaoThe(tr, u, the); if (the === 'ar') { const p = diem(u, u.g, 1.5); tr.bao('viChop', { u: u.ben, x: p.x, z: p.z, r: 3 }); for (const e of tr.dichs(u)) if (e.mau > 0 && !(e.vang > 0) && kc(u, e) < 3 + e.r && Math.cos(goc(u, e) - u.g) > 0.2) tr.lamMu(e, u.n.cuongQuang ? 1.2 : 0.8); }
        if (the === 'co') { n.phaoHieu = tr.t + 1.5; tr.bao('viPhaoHieu', { u: u.ben, x: u.x, z: u.z, r: 2 }); noTron(tr, u, u.x, u.z, 2, 30 + 6 * u.cap, { loai: 'vl', chieu: 'p', sau: e => tr.lamCham(e, 0.3, 1) }); }
        if (the === 'luc') tr.taoKhien(u, 40 + 8 * u.cap + 0.03 * u.mauMax, 2); if (the !== 'luc' || u.troi > 0 || u.camLuot > 0) return tr.thuChieu(u, g); g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y); }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, 2.5, 0.17)) tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'tiepVien', ten: 'Tiếp Viện', mota: 'Lính về sau 10s' }, { id: 'giapBao', ten: 'Giáp Chống Bạo Động', mota: 'Lính +30% máu' }, { id: 'cuongQuang', ten: 'Cường Quang', mota: 'Chớp sáng lúc sang AR làm mù 1.2s' }],
    6: [{ id: 'luoiDan', ten: 'Lưới Đạn', mota: 'Bão Lửa làm chậm 40%' }, { id: 'thuHoiCo', ten: 'Thu Hồi Cờ', mota: 'Dùng lại S2 thế Cờ để nhổ cờ, kéo địch 2 đv' }, { id: 'phaGiapV', ten: 'Phá Giáp', mota: 'S1 thế Lục giảm 15% giáp 3s' }],
    9: [{ id: 'donut', ten: 'Donut Tử Thần', mota: 'Vành quét +35% lên kẻ đang choáng' }, { id: 'xuyenAm', ten: 'Xuyên Âm', mota: 'Pháo rơi sau 0.7s' }, { id: 'quanDoi', ten: 'Quân Đội Thép', mota: 'Thêm 1 lính, tổng 4 người' }],
    12: [{ id: 'thiVe', ten: 'Thị Vệ', mota: 'Đòn chí tử thì một lính chịu thay (1 lần mỗi hiệp)' }, { id: 'bacThay', ten: 'Bậc Thầy', mota: 'Lính +50% sát thương, trở lại sau 9s; Victoria −25% sát thương' }, { id: 'phaoDaiV', ten: 'Pháo Đài', mota: 'S4 mở đầu bằng một vệt laser quét 180° 6 đv' }],
  },
  lenh: { ten: 'Đổi thế!', hinh: '🚩', chieu: 'p', mota: 'Chuyển sang thế trận kế tiếp' },
  may: { loi: ['canBang', 'thaDieu', 'laoVao'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [2, 0], 9: [2, 1], 12: [0, 1] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, canChien: o => o.u.nho.the === 'co', cuLy: o => ({ co: o.tran.vat.some(v => v.loai === 'coV' && v.u === o.u.ben && !v.het) ? 1.9 : 1.6, ar: 3.9, luc: o.u.nho.soL < 1 ? 6 : 5.2 })[o.u.nho.the],
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, T = n.the, phao = tran.vat.find(v => v.loai === 'baoVung' && v.u === u.ben && v.song > 0.65 && v.song - v.t < 0.75), xau = o.mauU < 0.3 && n.soL < 1, muon = xau ? 'luc' : k < 4.2 || o.mauU > 0.45 ? 'co' : k < 5 ? 'ar' : 'luc', ke = THE[(THE.indexOf(T) + 1) % 3];
      if (co('s4') && k < 7.5 && !o.rinh && (n.soL < 1 || (k < 5.5 && (o.mauD < 0.75 || o.mauU < 0.6)))) return 's4'; if (co('p') && phao && T === 'luc' && kc(d, phao) < 2.6 && k < 5.4 && u.hoi.s2 < 0.3) return 'p';
      if (T === 'co') { if (co('s3') && k < 6.6 && n.soL && !o.ketD) return 's3'; if (co('s2') && k < 6 && (o.ketD || o.chamD || u.hoi.s3 > 1 || k < 2.4)) { o.y.xa = k; return 's2'; } if (co('s1') && k > 1.4 && k < 3.6) return 's1'; }
      if (T === 'ar') { if (co('s1') && o.nhin && k < 4.6) return 's1'; if (co('s2') && k < 6 && (k < 2.8 || o.chamD || o.so < 0.02)) return 's2'; if (co('s3') && k < 6 && (o.ketD || o.chamD || o.so < 0.03)) return 's3'; }
      if (T === 'luc') { if (co('s3') && k < 8 && (o.ketD || o.so < 0.04)) return 's3'; if (co('s1') && o.nhin && k < 6.6) return 's1'; if (co('s2') && o.sat && k < 2.8) { o.y.ngamDat = huongThoat(tran, u, d, 3); return 's2'; } }
      if (co('p') && muon !== T && (muon === ke || o.so < 0.05) && (u.hoi.s1 > 0.4 || xau)) { if (ke === 'luc') o.y.ngamDat = huongThoat(tran, u, d, 2); return 'p'; } return null;
    },
  }),
};
