// DIỆP THANH PHONG, người điều gió. Luật theo DOT_6.md mục 2 (bản THAY_DOI_2). Thước Gió ở u.nho.gioT: dưới 35 Thuận, 35–65 Bão Hòa, trên 65 Nghịch.
// Nội Năng thay mana: xen kẽ chiêu thì rẻ, lặp một chiêu thì đắt dần, gió đổi thì được trả lại 30.
import { DT } from '../data.js';
import { goc, kc, kep, diem } from '../toan.js';
import { hetDa, bac, luotQua, truot, huongLuot, noTron, diemNgam, hien, trongSan, vungCham } from '../chieuchung.js';
import { nghiChung, dangRaChieu, huongThoat, xaTuong } from '../maychung.js';
import { xaMepSan } from '../aoanh.js';
export const GIO = u => { const g = u.nho.gioT ?? 50; return g < 35 ? 0 : g <= 65 ? 1 : 2; };         // 0 thuận, 1 bão hòa, 2 nghịch
const GIA = { s1: 18, s2: 20, s3: 24 }, LAP = [1.6, 2.5, 3.5];
/** Gió vừa đổi: giá về gốc và trả Nội Năng, trừ khi vừa mới rời gió đó */
const moiGio = (tr, u, m) => { const n = u.nho, R = n.roiGio ??= [-9, -9, -9]; n.truoc = null; n.lap = 0; const v = tr.t - R[m] > 4 ? 30 : 8; u.mana = Math.min(u.manaMax, u.mana + v); tr.bao('tpDoi', { u: u.ben, gio: m, v }); };
const datGio = (tr, u, v) => { const n = u.nho, cu = GIO(u); n.gioT = u.n.tuyetAnh ? 90 : kep(v, 0, 100); const m = GIO(u); if (m !== cu) { (n.roiGio ??= [-9, -9, -9])[cu] = tr.t; moiGio(tr, u, m); } };
const doi = (tr, u, v) => datGio(tr, u, (u.nho.gioT ?? 50) + v);
const gia = (u, k) => { const n = u.nho, h = !n.truoc ? 1 : n.truoc === k ? LAP[Math.min(2, n.lap)] : 0.7; return Math.round(GIA[k] * h * (u.n.tuyetAnh ? 0.6 : 1)); };
/** Khống chế nhỏ của gió chỉ ăn mỗi địch một lần trong vài giây */
const duocKC = (tr, d, ten, giay) => { if (d.nho[ten] > tr.t) return false; d.nho[ten] = tr.t + giay; return true; };
/** Ru ngủ: đứng im, bị chiêu hoặc đòn đánh thì tỉnh */
function ngu(tr, u, d, giay, them = 0) { if (d.mau <= 0 || tr.mien(d)) return; if (u.n.loiRu) giay += 0.5; tr.choang(d, giay); if (!(d.choang > 0)) return; d.nho.ngu = { tu: tr.t + 0.12, het: tr.t + d.choang, them }; tr.bao('tpNgu', { u: u.ben, giay: d.choang }); }
const CUOI = { kieu: 'cuoiLoc', ten: 'Cưỡi Lốc', dai: 7, toc: 10, rong: 0.75, tung: 0.01, thu: 0.1 }, XUONG = { kieu: 'xuongLoc', ten: 'Nhảy Khỏi Lốc', tung: 0.01, thu: 0.08, tuThan: true }, THAP = { kieu: 'thapTram', ten: 'Cuồng Phong Thập Trảm', dai: 6, toc: 20, rong: 0.8, tung: 0.01, giay: 1.6, so: 10, thu: 0.3, hut: 0.5 }, VOM_NO = { kieu: 'vomNo', ten: 'Vòm Nổ', tung: 0.05, thu: 0.14, tuThan: true };
/** Lốc không người: bay nốt đường còn lại, gặp địch đầu tiên thì cuốn đi */
function thaLoc(tr, u, g, con) {
  const h = u.g, st = tr.stChieu(u, 's1') * 1.25, da = g.trungNguoi || 0, ma = u.soChieu; if (con < 0.4) return;
  tr.themVat({ loai: 'locCuon', u: u.ben, x: u.x, z: u.z, r: 0.8, g: h, song: con / 10, dat: false, cuon: false, buoc(t, v) {
    const s = 10 * DT; v.x += Math.sin(h) * s; v.z += Math.cos(h) * s; con -= s; if (v.cuon) return;
    for (const d of t.dichs(u)) if (!(d.vang > 0) && d.mau > 0 && kc(d, v) < 0.75 + d.r) { v.cuon = true; if (!(da & 1 << d.ben)) t.satThuong(u, d, st, 'phep', { chieu: 's1', huong: h, ma }); t.day(d, h, Math.min(3.5, Math.max(1, con)), u); t.bao('tpCuon', { u: u.ben, x: d.x, z: d.z, huong: h }); voHan(t, u); break; }
  } });
}
const voHan = (tr, u) => { if (!u.n.voHan || u.nho.voHan > tr.t) return; u.nho.voHan = tr.t + 6; tr.traLuot(u, 's1'); u.mana = Math.min(u.manaMax, u.mana + 18); };
/** Vòm Phong Thành nổ */
const noVom = (tr, u, v) => { if (v.daNo) return; v.daNo = true; v.het ||= 'tan'; delete u.lai.s4; tr.bao('tpVomNo', { u: u.ben, x: v.x, z: v.z, r: v.r }); noTron(tr, u, v.x, v.z, v.r, tr.stChieu(u, 's4') , { chieu: 's4', day: 3.5 }); };
const vom = (tr, u) => tr.vat.find(v => v.loai === 'vomGio' && v.u === u.ben && !v.het);
export default {
  id: 'phong',
  tap: ['Thuận Phong', 'Bão Hòa', 'Nghịch Phong'].map((ten, i) => ({ ten, hinh: ['🌿', '🎐', '🌪'][i], dang: u => GIO(u) === i, lam: (tr, u) => datGio(tr, u, [10, 50, 90][i]) })),      // nút ở Đấu Tập
  so: {
    ten: 'Diệp Thanh Phong', mau: 0x7ad0b0, nl: { ten: 'Nội Năng', mau: '#a8f0d0' },
    chiso: { mau: [1420, 163], smvl: [54, 2.9], giap: [26, 3.7], khang: [31, 1.6], tocDanh: [0.68, 2], tocChay: 3.45, tam: 4.8, mana: [100, 0], hoiNL: 6, nlDau: 100 },
    danh: { tung: 0.2, thu: 0.18, xa: true, tocDan: 19 }, noiTai: { ten: 'Thước Gió' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'toanPhong', ten: 'Toàn Phong Quy', phim: 'Q', loai: 'phep', hoi: bac(3.5, 2.5), mana: 18, tung: 0.14, dai: 7, rong: 0.45, st: bac(40, 110), smpt: 0.32, thu: 0.12 },
      s2: { kieu: 'batDien', ten: 'Bát Diện Phong Trận', phim: 'E', loai: 'phep', hoi: bac(4.5, 3.5), mana: 20, tung: 0.12, r: 3, st: bac(40, 115), smpt: 0.32, thu: 0.16, tuThan: true },
      s3: { kieu: 'meTung', ten: 'Mê Tung', phim: 'F', loai: 'phep', hoi: bac(7, 5), mana: 24, tung: 0.06, xa: 5, vungXa: 3.5, st: bac(55, 150), smpt: 0.42, thu: 0.08 },
      s4: { kieu: 'gioRu', ten: 'Tam Phong Quy Nhất', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 0, tung: 0.28, xa: 7, vungXa: 5, giay: 5, st: [200, 300, 400], smpt: 0.7, stRu: [300, 450, 600], smptRu: 0.9, stTram: [550, 825, 1100], smptTram: 1.65, hoiM: [0.05, 0.06, 0.07], thucGiac: [0.6, 0.8, 1], thu: 0.18 },
      p: { kieu: 'nghichChuyen', ten: 'Nghịch Chuyển', phim: 'Shift', hoi: [9], mana: 0, tung: 0.03, thu: 0.05, tuThan: true },
    },
  },
  tn: u => [{ chu: ['🌿', '🎐', '🌪'][GIO(u)], mau: ['#7af0a8', '#e8f4ff', '#ff7a6a'][GIO(u)], n: Math.round((u.nho.gioT ?? 50) / 10), max: 10 }],
  /** Ô chiêu đổi hình theo gió: T thuận, N nghịch */
  dangO: (u, k) => { const m = GIO(u); return m === 2 && k !== 'p' ? 'N' : m === 0 && (k === 's1' || k === 's4') ? 'T' : undefined; },
  duoc: (tr, u, k) => k === 's3' && GIO(u) && (u.troi > 0 || u.camLuot > 0) ? false : k === 's4' && GIO(u) === 2 && (u.troi > 0 || u.camLuot > 0) ? false : !(k === 'p' && u.choang > 0 && GIO(u) !== 1),
  dau(u) { Object.assign(u.nho, { gioT: u.n.tuyetAnh ? 90 : 50, roiGio: [-9, -9, -9], truoc: null, lap: 0, anhLuc: 5, chanNghi: 0, voHan: 0, tamGoc: u.cs.tam, khangGoc: u.khangDay || 0 }); u.gt.thoat = 'p'; },
  noi: {
    dungChieu(tr, u, k) { const n = u.nho; if (!(k in GIA)) return; if (n.truoc === k) n.lap++; else { n.truoc = k; n.lap = 0; } },
    buoc(tr, u) {
      const m = GIO(u), n = u.nho; for (const k in GIA) u.gt.chieu[k].mana = gia(u, k);
      if (u.n.tuyetAnh && tr.t > n.anhLuc) { n.anhLuc = tr.t + 5; n.truoc = null; n.lap = 0; u.mana = Math.min(u.manaMax, u.mana + 30); tr.bao('tpDoi', { u: u.ben, gio: 2, v: 30, im: true }); }
      if (m === 0) u.nhanh.push({ m: u.n.thuanChieu ? 0.2 : 0.12, t: 0.01 }); u.cs.tam = m === 2 ? Math.min(n.tamGoc, 2.5) : n.tamGoc; u.khangDay = n.khangGoc + (u.n.tamBao && m === 1 ? 0.5 : 0);
    },
    nhan(tr, u, d, { chieu, phu }) { let h = GIO(u) === 2 ? (u.n.tanBao ? 1.22 : 1.15) + (kc(u, d) < 2.5 + d.r ? 0.15 : 0) : 1; const N = d.nho.ngu; if (N && !phu && chieu !== 's4' && tr.t > N.tu) { if (tr.t < N.het) { h *= 1 + N.them; d.choang = Math.min(d.choang, 0.08); tr.bao('tpTinh', { u: d.ben, x: d.x, z: d.z }); } d.nho.ngu = null; } return h; },
    giam(tr, u) { return (u.n.tamBao && GIO(u) === 1 ? 0.88 : 1) * (u.gay?.c?.kieu === 'cuoiLoc' ? 0.65 : 1); },
    chan(tr, u, tu, { chieu }) { if (chieu !== 'danh' || GIO(u) !== 0 || u.nho.chanNghi > tr.t) return false; u.nho.chanNghi = tr.t + (u.n.phongHo ? 8 : 12); tr.bao('tpChan', { u: u.ben, huong: goc(u, tu) }); return true; },
    trungDanh(tr, u, d) { u.mana = Math.min(u.manaMax, u.mana + 4); if (GIO(u) !== 1 || d.nho.meNghi > tr.t) return; const M = d.nho.meP = { n: (d.nho.meP?.het > tr.t ? d.nho.meP.n : 0) + 1, het: tr.t + 5 }; tr.bao('tpMe', { u: u.ben, n: M.n }); if (M.n >= 4) { d.nho.meP = null; d.nho.meNghi = tr.t + 10; ngu(tr, u, d, 0.9); } },
  },
  kieu: {
    toanPhong(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, m = g.gio = GIO(u), st = tr.stChieu(u, 's1'); doi(tr, u, -18); tr.bao('tpLoc', { u: u.ben, gio: m, huong: u.g });
      if (m === 2 && !(u.troi > 0) && !(u.camLuot > 0)) { g.c = CUOI; g.pha = 'lao'; g.t = 0; g.di = 0; g.trungNguoi = 0; tr.vuaLuot(u); return tr.moLai(u, 's1', CUOI.dai / CUOI.toc, XUONG); }
      tr.banTen(u, { loai: 's1', hinh: 'locP', gio: m, huong: u.g, toc: m === 1 ? 19 : 11, dai: c.dai, rong: c.rong, st: 0, stVat: st, khiTrung: (t, _, d, p) => { const ca = t.satThuong(u, d, st * (m === 2 ? 1.25 : 1), 'phep', { chieu: 's1', huong: p.huong, ma: p.ma }); if (!ca || m === 2) return; if (m === 0) { if (u.n.xuyenThauP) t.day(d, p.huong + Math.PI, 0.8, u); if (duocKC(t, d, 'tpTroi', 5)) t.troiChan(d, u.n.xuyenThauP ? 1.2 : 0.6); } else if (duocKC(t, d, 'tpHat', 5)) t.hatTung(d, 0.4); } }); tr.thuChieu(u, g);
    },
    /** Bay theo trong lốc. Bấm S1 lần nữa thì nhảy xuống, lốc tự bay tiếp */
    cuoiLoc(tr, u, g, y) {
      if (g.pha !== 'lao') return; const thoi = () => { delete u.lai.s1; tr.bao('tpXuong', { u: u.ben, x: u.x, z: u.z }); tr.thuChieu(u, g); };
      if (y.chieu === 's1' && g.t > 0.08) { thaLoc(tr, u, g, g.c.dai - (g.di || 0) + 3.5); return thoi(); }
      const st = tr.stChieu(u, 's1') * 1.25, het = luotQua(tr, u, g, g.c, d => { if (tr.satThuong(u, d, st, 'phep', { chieu: 's1', huong: u.g, ma: u.soChieu })) voHan(tr, u); tr.bao('tpChem', { u: u.ben, huong: u.g }); });
      if (het) { const con = g.c.dai - g.di; if (con > 0.3) thaLoc(tr, u, g, con); thoi(); }
    },
    xuongLoc(tr, u, g) { if (hetDa(g)) tr.thuChieu(u, g); },
    batDien(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, m = GIO(u), st = tr.stChieu(u, 's2'); doi(tr, u, 18); tr.thuChieu(u, g);
      if (m === 2) { if (kc(u, d) < 5.6 && d.mau > 0 && !(d.vang > 0) && tr.thay(u, d) && !(u.troi > 0) && !(u.camLuot > 0)) { const p = trongSan(tr, diem(d, d.g + Math.PI, 1.15)); hien(tr, u, p.x, p.z); u.g = goc(u, d); tr.vuaLuot(u); tr.bao('tpLung', { u: u.ben, huong: u.g }); tr.gay(u, d, 's2', u.g, 1.3); if (u.n.locKep) tr.moLai(u, 's2', 2, { kieu: 'locKepP', tung: 0.06, thu: 0.12, tuThan: true }); } else { tr.bao('tpVong', { u: u.ben, x: u.x, z: u.z, r: c.r, gio: m }); noTron(tr, u, u.x, u.z, c.r, st, { chieu: 's2' }); } return; }
      tr.bao('tpVong', { u: u.ben, x: u.x, z: u.z, r: c.r, gio: m }); noTron(tr, u, u.x, u.z, c.r, st, { chieu: 's2', sau: (q, h) => { if (m) { tr.day(q, h, 1, u); tr.lamCham(q, 0.4, 1.5); } else if (duocKC(tr, q, 'tpDay', 4)) tr.day(q, h, 2, u); } });
      if (m === 0) tr.themVat({ loai: 'manGio', u: u.ben, x: u.x, z: u.z, r: 1.7, song: 1.2, dat: false, buoc(t, v) { v.x = u.x; v.z = u.z; if (u.mau <= 0) v.het = 'tan'; const n = t.phaDan(u, { x: u.x, z: u.z, r: v.r }); if (n && u.n.phanHoiP) for (let i = 0; i < Math.min(n, 3); i++) t.banTen(u, { loai: 'phanP', chieu: 'mon', hinh: 'laTruc', huong: goc(u, t.dich(u)), toc: 20, dai: 9, rong: 0.16, st: 40 + 6 * u.cap, loaiST: 'phep' }); } });
    },
    locKepP(tr, u, g, y, d) { if (!hetDa(g)) return; tr.bao('tpVong', { u: u.ben, x: u.x, z: u.z, r: 2, gio: 2 }); if (kc(u, d) < 2.2 + d.r && d.mau > 0 && !(d.vang > 0)) tr.hatTung(d, 0.4); tr.thuChieu(u, g); },
    meTung(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { const m = g.gio = GIO(u); if (m === 0) { const p = diemNgam(tr, u, g, 0); vungCham(tr, u, p, { loai: 'suongP', r: c.vungXa, giay: 2.5, m: 0.35, them: (t, d) => t.cheMat(d, 2.4, 0.06) }); tr.bao('tpSuong', { u: u.ben, x: p.x, z: p.z }); return tr.thuChieu(u, g); } g.pha = m === 1 ? 'nhay' : 'lao'; g.t = 0; g.h = huongLuot(u, y); tr.vuaLuot(u); if (m === 1) tr.anThan(u, 0.8); else u.g = y.ngam ?? u.g; tr.bao('tpLuot', { u: u.ben, gio: m, x: u.x, z: u.z, huong: m === 1 ? g.h : u.g, dai: m === 1 ? 4 : 5 }); }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, 4, 0.22)) tr.thuChieu(u, g);
      if (g.pha === 'lao' && luotQua(tr, u, g, { dai: 5, toc: 22, rong: 0.7 }, d => { tr.gay(u, d, 's3', u.g); tr.bao('tpSet', { u: u.ben, x: d.x, z: d.z }); })) tr.thuChieu(u, g);
    },
    /** Tam Phong Quy Nhất: gió lúc bấm quyết định chiêu */
    gioRu(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, m = g.gio = GIO(u), cap = u.capC.s4 - 1; u.no = m === 2 ? 2 : c.giay; const xoay = p => { if (u.n.longQuyen) { tr.bao('tpRong', { u: u.ben, x: p.x, z: p.z }); noTron(tr, u, p.x, p.z, 2.5, 40 + 8 * u.cap, { chieu: 'mon', sau: d => tr.hatTung(d, 0.8) }); } };
      const xong = () => { if (!u.n.tuyetAnh) { const cu = GIO(u); u.nho.gioT = 50; if (cu !== 1) tr.bao('tpDoi', { u: u.ben, gio: 1, im: true }); } u.nho.truoc = null; u.nho.lap = 0; u.mana = u.manaMax; };
      if (m === 0) {                                                                                  // Phong Thành: vòm gió đi theo người
        tr.bao('tpVom', { u: u.ben, r: 4.5, giay: c.giay }); xoay(u); xong(); tr.moLai(u, 's4', c.giay, VOM_NO);
        tr.themVat({ loai: 'vomGio', u: u.ben, x: u.x, z: u.z, r: 4.5, nguy: 4.7, nguyNang: 0.9, song: c.giay, dat: false, moc: 0.5, buoc(t, v) { v.x = u.x; v.z = u.z; if (u.mau <= 0) { v.het = 'tan'; v.daNo = true; return; } t.phaDan(u, { x: u.x, z: u.z, r: v.r }); for (const d of t.dichs(u)) if (kc(d, v) < v.r + d.r * 0.5 && !t.mien(d)) d.cham.push({ m: 0.35, t: 0.03 }); if ((v.moc -= DT) <= 0) { v.moc = 0.5; t.hoiMau(u, c.hoiM[cap] * u.mauMax * 0.5, 'chieu'); } }, tan(t, v) { noVom(t, u, v); } }); return tr.thuChieu(u, g);
      }
      if (m === 2) { xoay(u); g.c = THAP; g.pha = 'lao'; g.t = 0; g.di = 0; g.trungNguoi = 0; tr.vuaLuot(u); tr.bao('tpThap', { u: u.ben, x: u.x, z: u.z, huong: u.g }); return xong(); }
      const p = diemNgam(tr, u, g), r = c.vungXa, st = (c.stRu[cap] + c.smptRu * u.cs.smpt) / 10; tr.bao('tpRu', { u: u.ben, x: p.x, z: p.z, r, giay: c.giay }); xoay(p); xong();
      tr.themVat({ loai: 'dongCo', u: u.ben, x: p.x, z: p.z, r, nguy: r + 0.2, nguyNang: 1.6, song: c.giay, dat: false, moc: 0.5, o: {}, da: 0, xong: false, buoc(t, v) { const trong = d => !(d.vang > 0) && kc(d, v) < r + d.r * 0.5; v.moc -= DT; for (const d of t.dichs(u)) { v.o[d.ben] ??= 0; if (trong(d)) { if (!t.mien(d)) d.cham.push({ m: 0.4, t: 0.03 }); v.o[d.ben] += DT; if (v.o[d.ben] >= 1.5 && !(v.da & 1 << d.ben) && !t.mien(d)) { v.da |= 1 << d.ben; ngu(t, u, d, 1.8, c.thucGiac[cap]); } } else v.o[d.ben] = Math.max(0, v.o[d.ben] - DT * 0.5); } if (v.moc <= 0) { v.moc = 0.5; for (const d of t.dichs(u)) if (trong(d)) t.satThuong(u, d, st, 'phep', { chieu: 's4', huong: goc(v, d), cuoi: true }); } } }); tr.thuChieu(u, g);
    },
    vomNo(tr, u, g) { if (!hetDa(g)) return; const v = vom(tr, u); if (v) noVom(tr, u, v); tr.thuChieu(u, g); },
    /** Lao trúng thì hóa bão, chém mười nhát; trượt thì đứng khựng */
    thapTram(tr, u, g) {
      const c = g.c;
      if (g.pha === 'lao') { let trung = null; const het = luotQua(tr, u, g, { ...c, dung: true }, d => { trung = d; }); if (trung) { g.pha = 'bao'; g.t = 0; g.d = trung; g.so = 0; g.h0 = u.g; tr.bao('tpBao', { u: u.ben, d: trung.ben, giay: c.giay }); } else if (het) { u.hoi.s4 *= 0.5; tr.bao('tpTruot', { u: u.ben }); g.pha = 'dung'; g.t = 0; } return; }
      if (g.pha === 'dung') { if (g.t >= c.hut) tr.thuChieu(u, g); return; }
      if (g.pha !== 'bao') return; const d = g.d; u.vang = Math.max(u.vang, 0.03); if (d.mau <= 0 || kc(u, d) > 6) { u.vang = 0; return tr.thuChieu(u, g); }
      const S = u.gt.chieu.s4, cap = u.capC.s4 - 1, st = (S.stTram[cap] + S.smptTram * u.cs.smpt) / c.so; if (g.t < (g.so + 1) * c.giay / c.so - 1e-9) return;
      g.so++; const cuoi = g.so === c.so, a = cuoi ? g.h0 + Math.PI : g.so * 2.4; u.x = d.x + Math.sin(a) * 1.05; u.z = d.z + Math.cos(a) * 1.05; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; u.g = goc(u, d); tr.bao('tpNhat', { u: u.ben, x: d.x, z: d.z, huong: u.g, so: g.so, cuoi });
      if (!(d.vang > 0)) tr.satThuong(u, d, st, 'phep', { chieu: 's4', huong: u.g, cuoi: true }); if (cuoi) { u.vang = 0; tr.day(d, g.h0, 3, u); tr.thuChieu(u, g); }
    },
    nghichChuyen(tr, u, g, y, d) {
      if (hetDa(g)) { const m = g.gio = GIO(u); if (u.n.hoiTho) { tr.hoiMau(u, 0.06 * u.mauMax); u.mana = Math.min(u.manaMax, u.mana + 30); } tr.bao('tpNghich', { u: u.ben, gio: m }); if (m === 1) { tr.giaiKC(u); noTron(tr, u, u.x, u.z, 2.4, 0.01, { chieu: 'mon', day: 1.5 }); return tr.thuChieu(u, g); } g.pha = 'nhay'; g.t = 0; g.h = m === 0 ? goc(u, d) : y.ngamDat ?? goc(u, d) + Math.PI; if (m === 2) tr.taoKhien(u, 80 + 12 * u.cap + 0.05 * u.mauMax, 3); datGio(tr, u, m === 0 ? 80 : 20); if (u.troi > 0) return tr.thuChieu(u, g); tr.vuaLuot(u); }
      if (g.pha === 'nhay' && ((g.gio === 0 && kc(u, d) < 1.3) || truot(tr, u, g, g.h, 3, 0.18))) tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'thuanChieu', ten: 'Thuận Chiều', mota: 'Thuận +20% tốc chạy' }, { id: 'tanBao', ten: 'Tàn Bạo', mota: 'Nghịch +22% sát thương, địch sát bên thì +37%' }, { id: 'phongHo', ten: 'Phong Hộ', mota: 'Chặn đòn hồi 8s' }],
    6: [{ id: 'xuyenThauP', ten: 'Xuyên Thấu', mota: 'Lốc Thuận hút mạnh, giữ chân 1.2s' }, { id: 'phanHoiP', ten: 'Phản Hồi', mota: 'Màn gió dội đạn, 40 +6/cấp mỗi viên' }, { id: 'locKep', ten: 'Lốc Kép', mota: 'Đâm sau lưng xong, dùng lại S2 để hất tung 0.4s' }],
    9: [{ id: 'hoiTho', ten: 'Hơi Thở', mota: 'P hồi 6% máu và 30 Nội Năng' }, { id: 'voHan', ten: 'Vô Hạn', mota: 'Cưỡi Lốc trúng thì hồi ngay và hoàn Nội Năng (mỗi 6s)' }, { id: 'tamBao', ten: 'Tâm Bão', mota: 'Bão Hòa giảm 12% sát thương nhận, +50% Kháng Đẩy' }],
    12: [{ id: 'tuyetAnh', ten: 'Tuyệt Ảnh', mota: 'Khóa gió ở Nghịch; chiêu rẻ hơn 40%, mỗi 5s tính như gió vừa đổi' }, { id: 'longQuyen', ten: 'Long Quyển', mota: 'S4 ở mọi gió mở đầu bằng vòi rồng 2.5 đv, hất tung 0.8s' }, { id: 'loiRu', ten: 'Lời Ru', mota: 'Mọi giấc ngủ dài thêm 0.5s' }],
  },
  lenh: { ten: 'Đổi gió!', hinh: '🍃', chieu: 'p', mota: 'Nghịch Chuyển ngay' },
  may: { loi: ['canBang', 'thaDieu', 'laoVao'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [1, 0], 6: [2, 0], 9: [1, 0], 12: [1, 2] } },
  gap(tran, u, d, m, y, di) {
    const v = vom(tran, d); if (v && !(u.gt.danh.xa && kc(u, d) < 3)) { if (u.gt.danh.xa && kc(u, v) > v.r) delete y.danh; if (kc(u, v) < v.r + 0.8 && !m.bo) di(tran, u, d, m, { cuLy: v.r + 1.6 }); }
    if (d.gay?.c?.kieu === 'thapTram' && d.gay.pha === 'lao' && !u.gay && kc(u, d) < 6) { const h = goc(d, u) + Math.PI / 2 * m.vong; y.mx = Math.sin(h); y.mz = Math.cos(h); }
  },
  nghi: nghiChung({
    vong: true, neKhien: 3.4, cuLy: o => GIO(o.u) === 2 ? 2.2 : vom(o.tran, o.u) ? 3.4 : 4.6,
    /** Đang cưỡi lốc: địch ở phía trước mà sau lưng nó là vực hoặc tường thì nhảy xuống cho lốc cuốn đi */
    giua(o) { const { u, d, tran, k } = o, g = u.gay; if (g.c?.kieu !== 'cuoiLoc' || g.trungNguoi & 1 << d.ben || d.vang > 0) return {}; const trc = Math.cos(goc(u, d) - u.g) > 0.93 && k < 3.4 && k > 1.1, q = diem(d, u.g, 3.4); if (trc && ((tran.san.vuc && xaMepSan(tran, q) < 0.2) || (!tran.san.vuc && xaTuong(tran, d) < 2.8) || o.mauU < 0.35)) return { chieu: 's1' }; return {}; },
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, m = GIO(u), nguy = o.sat && k < 2.6 && o.mauU < 0.55, muon = nguy ? 0 : o.mauD < 0.5 || o.mauU > o.mauD + 0.15 ? 2 : 1, lon = dangRaChieu(o), ngu = d.nho.ngu?.het > tran.t, re = x => co(x) && !(n.truoc === x && n.lap >= 1);
      if (o.lai('s4') && u.lai.s4.c === VOM_NO && k < 4.2 && ((o.mauU > 0.75) || (tran.san.vuc && xaMepSan(tran, d) < 3) || o.mauD < 0.18)) return 's4';
      if (o.lai('s2') && k < 2.4) return 's2';
      if (ngu && d.nho.ngu.them < 0.1 && k > 3) return null;
      if (co('s4') && o.nhin && !o.rinh) { if (m === 0 && o.mauU < 0.45 && k < 6) return 's4'; if (m === 2 && k < 5 && o.mauD < 0.6 && (o.chamD || o.ketD || k < 2.2) && !o.truocKhien) return 's4'; if (m === 1 && k < 6.8 && (o.ketD || o.chamD || o.mauD < 0.7)) { o.y.xa = k; return 's4'; } }
      if (co('p')) { if (m === 1 && (u.choang > 0.4 || (nguy && lon))) return 'p'; if (m === 0 && muon === 2 && k < 4.6 && k > 1.6 && u.mana > 30) return 'p'; if (m === 2 && nguy && o.mauU < 0.4) { o.y.ngamDat = huongThoat(tran, u, d, 3); return 'p'; } }
      if (m === 0) { const vuc = tran.san.vuc && xaMepSan(tran, d) < 2.6; if (re('s2') && k < 3 && (o.sat || vuc || o.tuongD < 2.6)) return 's2'; if (re('s3') && k < 6) { o.y.xa = Math.min(5, k * (nguy ? 0.5 : 0.9)); return 's3'; } if (re('s2')) return 's2'; if (re('s1') && o.nhin && k < 6.4 && n.gioT > 0) return 's1'; }
      if (m === 1) { if (nguy) { if (re('s1') && o.nhin) return 's1'; if (re('s3')) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; } } if (re('s2') && (muon === 2 || n.gioT > 40) && k < (muon === 2 ? 5.4 : 3.1)) return 's2'; if (re('s1') && o.nhin && k < 6.4 && !(muon === 2 && u.hoi.s2 < 0.8)) return 's1'; }
      if (m === 2) { const mep = tran.san.vuc && xaMepSan(tran, d) < 1.4; if (re('s3') && o.nhin && k > 1.8 && k < 5.2 && !o.truocKhien) return 's3'; if (re('s2') && k < 5.4 && !mep) return 's2'; if (re('s1') && o.nhin && k < 6.2 && !o.truocKhien) return 's1'; } return null;
    },
  }),
};
