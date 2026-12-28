// LÔI MINH, Lôi Phong Thương. Luật theo THAY_DOI_1.md mục 3.1. Mang năm cây thương: dùng chiêu là cắm một cây xuống sân, hết thương thì hết chiêu, rồi gọi tất cả bay về xuyên người địch.
import { DT } from '../data.js';
import { goc, kc, diem, xaDoan, lechGoc } from '../toan.js';
import { hetDa, bac, vung, quat, noTron, hen, baoVung, diemNgam, trongSan, luotQua, huongLuot, hien, khuat, nguyDoan } from '../chieuchung.js';
import { nghiChung, huongThoat, dangRaChieu } from '../maychung.js';
/** Thương đang cắm trên sân, cũ trước mới sau */
const giao = (tr, u) => tr.vat.filter(v => v.loai === 'thuongLoi' && v.u === u.ben && !v.het);
const toiDa = u => 5 + (u.n.lucThuong ? 1 : 0) + (u.n.thatThuong ? 1 : 0) + (u.n.vanThuong ? 1 : 0);
const troVe = (tr, u, k = 1) => { u.nho.than = Math.min(toiDa(u), u.nho.than + k); };
/** Các cây Lôi Tốc sẽ chạy qua: mới nhất trước, trong 10 đv */
const duongSet = (tr, u) => giao(tr, u).reverse().filter(v => kc(v, u) <= u.gt.chieu.s1.tamGoi).slice(0, u.n.loiThan ? 5 : 3);
function cam(tr, u, p) {
  const q = trongSan(tr, p, 0.3), v = tr.themVat({
    loai: 'thuongLoi', u: u.ben, x: q.x, z: q.z, r: 0.2, song: 12, dat: false, so: 0, giu: 1, tan(t) { troVe(t, u); t.bao('loNhat', { u: u.ben, x: q.x, z: q.z, tan: true }); },
    buoc(t, v) {                                                                      // chạm vào thì nhặt; thương vừa cắm hoặc vừa chạy sét qua thì phải rời ra đã
      if (t.san.vuc && (Math.abs(v.x) > t.bien.w || Math.abs(v.z) > t.bien.h)) { v.het = 'nhat'; return troVe(t, u); } v.giu = Math.max(0, v.giu - DT); const k = kc(u, v); if (v.khoaNhat && k > 0.9) v.khoaNhat = false;
      if (v.giu > 0 || v.khoaNhat || k > 0.8 || u.vang > 0 || v.rung || u.mau <= 0) return; v.het = 'nhat'; troVe(t, u); if (u.n.thatThuong) t.bot(u, 'p', 1); t.bao('loNhat', { u: u.ben, x: v.x, z: v.z });
    },
  }); tr.bao('loCam', { u: u.ben, x: q.x, z: q.z }); return v;
}
/** Chỗ cắm sau lưng người trúng Phi Thương; vướng tường hay ngoài mép thì cắm ngay chân */
function sauLung(tr, d, h) { const q = diem(d, h, d.r + 1), t = trongSan(tr, q, 0.3); return kc(q, t) > 0.05 || tr.san.cot.some(c => kc(c, q) < c.r + 0.2) ? { x: d.x, z: d.z } : q; }
/** Trả lại chiêu bị cắt lúc còn lấy đà: thương còn nguyên nên chiêu cũng không vào hồi */
function hoan(tr, u, ten, c) { if (ten === 'p') { u.hoi.p *= 0.5; return; } if (u.luot[ten]) tr.traLuot(u, ten); else u.hoi[ten] = 0; u.mana = Math.min(u.manaMax, u.mana + c.mana); }
export default {
  id: 'loiminh',
  so: {
    ten: 'Lôi Minh', mau: 0xffe14a,
    chiso: { mau: [1450, 165], smvl: [61, 3.4], giap: [28, 3.7], khang: [31, 1.6], tocDanh: [0.68, 2.3], tocChay: 3.55, tam: 2.3, mana: [320, 40] },
    danh: { tung: 0.18, thu: 0.2, xa: false }, noiTai: { ten: 'Lôi Phong Thương Tách' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'loiToc', ten: 'Lôi Tốc · Phi Thương', phim: 'Q', giu: true, haiKieu: 'chạm nhanh là hóa sét chạy qua các thương đang cắm, giữ rồi thả là ném thương', luot: 2, hoi: bac(8, 6), mana: 35, tich: 0.2, cham: 0.2, bao: 0.35, toc: 32, tamGoi: 10, st: bac(70, 190), smvl: 0.55, dai: 8, rong: 0.28, tocDan: 21, stNem: bac(65, 185), smvlNem: 0.6, thu: 0.16, tuThan: true, sang: true, di: 0.3 },
      s2: { kieu: 'loiBo', ten: 'Lôi Bộ', phim: 'E', luotDi: true, hoi: bac(11, 8), mana: 45, tung: 0.03, dai: 4, rong: 0.35, toc: 19, dam: 2, st: bac(70, 200), smvl: 0.6, thu: 0.12, tuThan: true },
      s3: { kieu: 'loiVu', ten: 'Lôi Vũ', phim: 'F', hoi: bac(14, 10), mana: 55, tung: 0.18, xa: 7, vungXa: 2, giay: 0.5, choang: bac(0.7, 1), st: bac(80, 220), smvl: 0.65, thu: 0.14, di: 0.4 },
      s4: { kieu: 'thienLoi', ten: 'Thiên Lôi Giáng Thế', phim: 'R', hoi: [100, 85, 70], mana: 100, tung: 0.16, xa: 8, vungXa: 2.5, giay: 1.2, khoa: 0.4, choang: 0.9, st: [550, 800, 1050], smvl: 1.85, thu: 0.3 },
      p: { kieu: 'thuThuong', ten: 'Thu Thương', phim: 'Shift', hoi: [8], mana: 0, tung: 0.25, st0: 35, stCap: 7, smvl: 0.3, toc: 21, thu: 0.1, tuThan: true, di: 0.5 },
    },
  },
  tn: u => [{ n: u.nho.than, max: toiDa(u), mau: u.nho.than ? '#ffe14a' : '#8a8a94' }],
  dau(u) { Object.assign(u.nho, { than: toiDa(u), dangG: null, bayVe: [], loNo: 0 }); if (u.n.phiNhanh) { u.gt.chieu.s1.dai = 10; u.gt.chieu.s1.tocDan *= 1.25; } },
  duTN(u) { u.nho.than = Math.max(u.nho.than, 5); },
  duoc(tr, u, k) { const n = u.nho; if (k === 's1') return n.than > 0 || giao(tr, u).length > 0; if (k === 'p') return giao(tr, u).length > 0; if (k === 's3' || k === 's4') return n.than > 0; return true; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, g = u.gay, ds = giao(tr, u), nm = u.n.loiThan ? 5 : 3; ds.forEach((v, i) => { const s = ds.length - i; v.so = s <= nm ? s : 0; });
      if (n.dangG && n.dangG !== g) { if (!n.dangG.roi) hoan(tr, u, n.dangG.ten, n.dangG.c); n.dangG = null; } if (g && g.ten !== 'danh') n.dangG = g;
      if (n.bayVe.length) { const con = n.bayVe.filter(p => !p.het && tr.dan.includes(p)), ve = n.bayVe.length - con.length; n.bayVe = con; if (ve) { troVe(tr, u, ve); tr.bao('loVeT', { u: u.ben, x: u.x, z: u.z, so: ve }); if (u.n.vanThuong && !con.length && n.loNo && u.mau > 0) { const st = tr.stChieu(u, 'p') * 0.6 * (1 + 0.5 * (Math.min(3, n.loNo) - 1)); tr.bao('loVan', { u: u.ben, x: u.x, z: u.z, r: 4 }); noTron(tr, u, u.x, u.z, 4, st, { loai: 'vl', chieu: 'p' }); } } }
      if (u.n.loiKhi && ds.length) u.nhanh.push({ m: 0.04 * Math.min(3, ds.length), t: 0.01 });
    },
    nhan: (tr, u, d, { loai }) => { if (!u.n.maiThuong || loai !== 'vl' || !giao(tr, u).some(v => kc(v, d) < 2)) return 1; const g = d.cs.giap; return (100 + g) / (100 + g * 0.9); },
    chet(tr, u) { for (const v of giao(tr, u)) v.het = 'nhat'; for (const p of u.nho.bayVe) p.het = true; u.nho.bayVe = []; },
  },
  kieu: {
    loiToc(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (g.pha === 'tich') {
        if (y.ngam !== undefined) u.g = y.ngam; const nem = g.t >= c.tich; if (y.giu && g.t < 2.5) return;
        if (nem) { if (n.than <= 0) { hoan(tr, u, 's1', c); g.roi = true; tr.bao('loTrong', { u: u.ben, het: true }); return void (u.gay = null); } g.pha = 'nem'; g.nemR = true; g.t = 0; return; }
        g.ds = u.troi > 0 ? [] : duongSet(tr, u); if (!g.ds.length) { hoan(tr, u, 's1', c); g.roi = true; u.luot.s1.nghi = 0.3; tr.bao('loTrong', { u: u.ben }); return void (u.gay = null); }
        g.pha = 'tung'; g.t = 0; const ds = [[u.x, u.z], ...g.ds.map(q => [q.x, q.z])]; tr.bao('loBao', { u: u.ben, ds, giay: c.bao }); for (let i = 1; i < ds.length; i++) nguyDoan(tr, u, [...ds[i - 1], ...ds[i]], 0.5, c.bao + 0.1 * i, 1.6); return;
      }
      if (g.pha === 'nem') {
        if (y.ngam !== undefined && g.t < 0.08) u.g = y.ngam; if (g.t < 0.12) return; g.roi = true; n.than--; const i = Math.max(0, u.capC.s1 - 1), st = c.stNem[i] + c.smvlNem * u.cs.smvl; tr.bao('loNem', { u: u.ben, huong: u.g });
        tr.banTen(u, { loai: 's1', hinh: 'thuongS', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st, khiTrung(t, _, e, p) { p.camR = true; cam(t, u, sauLung(t, e, p.huong)); t.bao('loGhim', { u: u.ben, x: e.x, z: e.z, huong: p.huong }); }, khiHet(t, _, e, p) { if (!p.camR && u.mau > 0) { p.camR = true; cam(t, u, diem(p, p.huong + Math.PI, 0.25)); } } }); return tr.thuChieu(u, g);
      }
      if (g.pha === 'tung') { if (g.t < c.bao) return; g.pha = 'set'; g.roi = true; g.i = 0; g.trung = 0; g.daTrung = false; g.nghi = 0; g.tu = { x: u.x, z: u.z }; u.no = 0.8; tr.vuaLuot(u); tr.bao('loHoa', { u: u.ben, x: u.x, z: u.z }); } if (g.pha !== 'set') return;
      khuat(u, 0.5); u.xuyen = true; u.mienST = Math.max(u.mienST, 0.04); if ((g.nghi -= DT) > 0) return;
      const m = g.ds[g.i], k = kc(u, m); if (g.chang !== g.i) { g.chang = g.i; g.hanC = g.t + k / c.toc + 0.2; }                 // thương cắm sát gốc cây, sát tường thì đi mãi không tới: quá giờ là hiện thẳng tới đó
      const s = g.t > g.hanC ? k : Math.min(k, c.toc * DT), x = u.x, z = u.z; if (k > 0.05) u.g = goc(u, m); u.x += Math.sin(u.g) * s; u.z += Math.cos(u.g) * s;
      for (const e of tr.dichs(u)) { const T = (g.dem ??= {})[e.ben] ??= { n: 0, i: -1 }; if (T.i === g.i || T.n >= (u.n.loiThan ? 3 : 2) || e.mau <= 0 || e.vang > 0 || xaDoan(e, x, z, u.x, u.z) >= e.r + 0.5) continue; T.i = g.i; T.n++; if (tr.gay(u, e, 's1', u.g)) { tr.bao('loTrung', { u: u.ben, x: e.x, z: e.z, huong: u.g, n: T.n }); if (u.n.loiAn && T.n === 2) tr.choang(e, 0.5); } }
      if (k - s > 0.05) return; m.khoaNhat = true; tr.bao('loGoc', { u: u.ben, x: m.x, z: m.z, x0: g.tu.x, z0: g.tu.z, n: g.ds.length - g.i });
      if (u.n.duChanL) { const D = [g.tu.x, g.tu.z, m.x, m.z]; tr.themVat({ loai: 'dienDu', u: u.ben, x: (D[0] + D[2]) / 2, z: (D[1] + D[3]) / 2, doan: D, nguy: 0.7, nguyNang: 0.5, song: 1.5, dat: false, buoc(t) { for (const e of t.dichs(u)) if (!(e.vang > 0) && !t.mien(e) && xaDoan(e, ...D) < e.r + 0.3) e.cham.push({ m: 0.4, t: 0.03 }); } }); }
      g.tu = { x: m.x, z: m.z }; g.nghi = 0.05; if (++g.i < g.ds.length) return;
      u.cao = 0; u.xuyen = false; u.vang = 0; tr.nhich(u, 0, 0); if (d.mau > 0) u.g = goc(u, d); tr.bao('loVe', { u: u.ben, x: u.x, z: u.z }); tr.thuChieu(u, g);
    },
    loiBo(tr, u, g, y) {
      const c = g.c, n = u.nho; if (hetDa(g)) {
        g.roi = true; const tu = { x: u.x, z: u.z }, xa = u.n.thuHoiKhan && u.mau < 0.3 * u.mauMax ? giao(tr, u).sort((a, b) => kc(b, u) - kc(a, u))[0] : null;
        if (xa) { xa.khoaNhat = true; hien(tr, u, xa.x, xa.z); tr.bao('loTia', { u: u.ben, x: tu.x, z: tu.z, x1: xa.x, z1: xa.z }); return tr.thuChieu(u, g); }
        u.g = huongLuot(u, y); g.pha = 'lao'; g.t = 0; tr.bao('loLuot', { u: u.ben, huong: u.g, x: u.x, z: u.z, co: n.than > 0 });
      }
      // còn thương thì lướt tới sát người trước mặt là đâm luôn, khỏi trượt qua lưng họ
      if (g.pha === 'lao' && ((n.than > 0 && g.t > 0.04 && tr.dichs(u).some(e => e.mau > 0 && !(e.vang > 0) && kc(u, e) < 1.9 && Math.abs(lechGoc(goc(u, e), u.g)) < 0.5)) || luotQua(tr, u, g, c))) { u.xuyen = false; if (n.than <= 0) return tr.thuChieu(u, g); g.pha = 'dam'; g.t = 0; } if (g.pha !== 'dam' || g.t < 0.07) return;
      n.than--; const H = vung(u, { dai: c.dam + u.r, rong: 0.5 }), co = quat(tr, u, g, H, { sau: d => tr.lamCham(d, 0.3, 1) }); tr.bao('loDam', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dam, trung: !!co?.length }); cam(tr, u, diem(u, u.g, c.dam)); tr.thuChieu(u, g);
    },
    loiVu(tr, u, g) {
      if (!hetDa(g)) return; g.roi = true; const c = g.c, i = Math.max(0, u.capC.s3 - 1), p = diemNgam(tr, u, g, 0), st = tr.stChieu(u, 's3'); u.nho.than--; if (kc(u, p) > 0.2) u.g = goc(u, p); baoVung(tr, u, p, c.vungXa, c.giay, 1.7);
      tr.bao('loVu', { u: u.ben, x0: u.x, z0: u.z, x: p.x, z: p.z, r: c.vungXa, giay: c.giay }); hen(tr, u, c.giay, t => { if (u.mau <= 0) return; t.bao('loDap', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); noTron(t, u, p.x, p.z, c.vungXa, st, { loai: 'vl', chieu: 's3', sau: e => t.choang(e, c.choang[i]) }); cam(t, u, p); }); tr.thuChieu(u, g);
    },
    /** Mọi thương trên sân rung lên rồi bay thẳng về người, đổi hướng theo chỗ đang đứng */
    thuThuong(tr, u, g) {
      const c = g.c, n = u.nho, ds = giao(tr, u); if (!g.bao) { g.bao = true; tr.bao('loRung', { u: u.ben, giay: c.tung }); for (const v of ds) { v.rung = true; nguyDoan(tr, u, [v.x, v.z, u.x, u.z], 0.45, c.tung + 0.25, 0.9); } }
      if (!hetDa(g)) return; g.roi = true; const st = tr.stChieu(u, 'p'), ma = u.soChieu, dem = {}; n.loNo = ds.length; tr.thuChieu(u, g); tr.bao('loThu', { u: u.ben, x: u.x, z: u.z });
      for (const v of ds) { v.het = 'thu'; n.bayVe.push(tr.banTen(u, { tu: { x: v.x, z: v.z }, loai: 'p', hinh: 'thuongVe', huong: goc(v, u), toc: c.toc, dai: 30, rong: 0.36, st: 0, stVat: st, xuyen: true, xuyenCot: true, cung: true, khiBay(t, _, p) { p.huong = goc(p, u); if (kc(p, u) < 0.6) p.het = true; }, khiTrung(t, _, e, p) { const k = dem[e.ben] = (dem[e.ben] || 0) + 1; if (t.satThuong(u, e, st * (k > 1 ? 0.5 : 1), 'vl', { chieu: 'p', huong: p.huong, ma }) && u.n.tuThuong && k === 1) t.day(e, p.huong, 1.5, u); } })); }
    },
    thienLoi(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.roi = true; g.pha = 'bien'; g.t = 0; u.no = c.giay + 0.6; const p = diemNgam(tr, u, g, 0); g.v = baoVung(tr, u, p, c.vungXa, c.giay, 1.9); tr.bao('loBay', { u: u.ben, x: u.x, z: u.z }); tr.bao('loVong', { u: u.ben, id: g.v.id, x: p.x, z: p.z, r: c.vungXa, giay: c.giay, khoa: c.giay - c.khoa }); } if (g.pha !== 'bien') return;
      u.vang = Math.max(u.vang, 0.04); u.xuyen = true; const v = g.v; if (g.t < c.giay - c.khoa && d.mau > 0 && !(d.vang > 0) && tr.thay(v, d)) { const k = kc(v, d), s = Math.min(k, 7 * DT), h = goc(v, d), q = trongSan(tr, { x: v.x + Math.sin(h) * s, z: v.z + Math.cos(h) * s }, 0.4); v.x = q.x; v.z = q.z; }
      u.x = v.x; u.z = v.z; if (g.t < c.giay) return; u.vang = 0; u.xuyen = false; tr.nhich(u, 0, 0); const ds = giao(tr, u), st = tr.stChieu(u, 's4') * (1 + Math.min(0.32, 0.08 * ds.length)); tr.bao('loGiang', { u: u.ben, x: v.x, z: v.z, r: c.vungXa, ds: ds.map(q => [q.x, q.z]) });
      let ha = false; u.nho.than = Math.max(0, u.nho.than - 1); noTron(tr, u, v.x, v.z, c.vungXa, st, { loai: 'vl', chieu: 's4', sau: e => { if (e.mau <= 0) ha = true; else tr.choang(e, c.choang); } }); cam(tr, u, { x: v.x, z: v.z });
      if (ha && u.n.troiPhat) { for (const w of giao(tr, u)) w.het = 'nhat'; u.nho.than = toiDa(u); for (const t of ['s2', 's3', 's4', 'p']) u.hoi[t] = 0; u.luot.s1.n = u.luot.s1.max; u.luot.s1.t = 0; tr.bao('loPhat', { u: u.ben, x: u.x, z: u.z }); } if (d.mau > 0) u.g = goc(u, d); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'lucThuong', ten: 'Lục Thương', mota: 'Mang 6 thương' }, { id: 'loiKhi', ten: 'Lôi Khí', mota: '+4% tốc chạy mỗi thương đang cắm, tối đa 12%' }, { id: 'phiNhanh', ten: 'Phi Nhanh', mota: 'Phi Thương xa 10 đv, bay nhanh hơn 25%' }],
    6: [{ id: 'tuThuong', ten: 'Từ Thương', mota: 'Thu Thương kéo địch 1.5 đv theo hướng bay' }, { id: 'loiAn', ten: 'Lôi Ấn', mota: 'Dính 2 đoạn Lôi Tốc thì tê liệt 0.5s' }, { id: 'maiThuong', ten: 'Mài Thương', mota: 'Địch cách thương cắm 2 đv mất 10% giáp' }],
    9: [{ id: 'thatThuong', ten: 'Thất Thương', mota: 'Thêm 1 thương; nhặt thương hồi 1s cho Thu Thương' }, { id: 'duChanL', ten: 'Dư Chấn', mota: 'Đường Lôi Tốc để điện 1.5s, chậm 40%' }, { id: 'thuHoiKhan', ten: 'Thu Hồi Khẩn', mota: 'Dưới 30% máu, Lôi Bộ dịch tới thương xa nhất' }],
    12: [{ id: 'vanThuong', ten: 'Vạn Thương Quy Tông', mota: 'Thêm 1 thương; Thu Thương về tới người thì nổ quanh 4 đv, 60% sát thương' }, { id: 'loiThan', ten: 'Lôi Thần', mota: 'Lôi Tốc qua tối đa 5 thương, trúng tối đa 3 đoạn' }, { id: 'troiPhat', ten: 'Trời Phạt', mota: 'Chiêu cuối kết liễu thì mọi thương về người và hồi mọi chiêu' }],
  },
  lenh: { ten: 'Sét đâu!', hinh: '🌩️', chieu: 's1', mota: 'Lôi Tốc nếu có thương trên sân, không thì ném thương' },
  may: { loi: ['canBang', 'rinhRap', 'laoVao'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 2], 6: [1, 0], 9: [0, 2], 12: [0, 1] } },
  /** Gặp Lôi Minh: hết thương và Thu Thương vừa dùng thì lao vào; đừng đứng trên đường nối thương với hắn */
  gap(tran, u, d, m, y, di) {
    if ((u.gay && u.gay.ten !== 'danh') || y.chieu || d.vang > 0) return; const n = d.nho, k = kc(u, d), xa = u.gt.danh.xa; if (n.than === 0 && d.hoi.p > 1.5 && !xa && k > 2 && k < 8 && u.mau > 0.3 * u.mauMax && m.lenh !== 'rutLui') return void Object.assign(y, di(tran, u, d, m, { cuLy: 1.4 }));
    if (d.hoi.p > 0.3 || k < 2.4 || (d.gay && d.gay.ten !== 'p')) return; for (const v of tran.vat) if (v.loai === 'thuongLoi' && v.u === d.ben && !v.het && xaDoan(u, v.x, v.z, d.x, d.z) < 0.8) { const h = goc(v, d), s = lechGoc(goc(v, u), h) >= 0 ? 1 : -1; return void Object.assign(y, di(tran, u, d, m, { cuLy: k, toi: trongSan(tran, diem(u, h + s * Math.PI / 2, 1.4), 0.6) })); }
  },
  nghi: nghiChung({
    neKhien: 3.4, giu: (o, k) => k === 's1' && !!o.m.loNem,
    cuLy: o => o.u.nho.than === 0 && o.u.hoi.p > 1 && !o.ketD ? 3.6 : o.mauU < 0.35 ? 3.8 : 2,
    /** Hết thương thì đi nhặt cây gần nhất không nằm sát địch; Thu Thương sẵn thì đứng sao cho địch nằm giữa thương và mình */
    toi(o) {
      const { u, d, tran } = o, ds = giao(tran, u); if (u.gay || !ds.length) return null; if (u.nho.than <= 1 && u.hoi.p > 1.2) { const v = ds.filter(v => !(v.giu > 0.4) && kc(v, d) > 1.6 && kc(v, u) < 5).sort((a, b) => kc(a, u) - kc(b, u))[0]; if (v) return { x: v.x, z: v.z }; }
      if (u.hoi.p < 0.6 && ds.length >= 2 && !o.ketD) { const v = ds.filter(v => kc(v, d) > 0.7 && kc(v, d) < 6).at(-1); if (v) return diem(d, goc(v, d), 1.7); } return null;
    },
    giuXa: o => o.co('s2') && o.k < 3 ? (o.y.ngamDat = huongThoat(o.tran, o.u, o.d, 4), 's2') : null,
    chon(o) {
      const { u, d, k, mep, co, tran, m } = o, n = u.nho, ds = giao(tran, u), than = n.than, L = u.luot.s1, e = { x: d.x + (d.vx || 0) * 0.4, z: d.z + (d.vz || 0) * 0.4 }, qua = ds.filter(v => xaDoan(d, v.x, v.z, u.x, u.z) < 0.85 && kc(v, d) > 0.35).length, P = [u, ...duongSet(tran, u)]; m.loNem = false;
      let q = 0; for (let i = 1; i < P.length; i++) if (Math.min(xaDoan(e, P[i - 1].x, P[i - 1].z, P[i].x, P[i].z), xaDoan(d, P[i - 1].x, P[i - 1].z, P[i].x, P[i].z)) < 0.9) q++;
      if (co('s1') && P.length > 1 && !(u.troi > 0)) { if (q >= 2 || (q && (o.ketD || o.chet('s1') || o.so < 0.15 || (L.n === L.max && (than < 2 || u.hoi.p < 1))))) return 's1'; if (o.sat && o.mauU < 0.35 && k < 2.6 && kc(P.at(-1), d) > 3.6) return 's1'; }
      if (co('p') && (qua >= 2 || (qua && (than <= 1 || o.ketD || o.chet('p') || o.so < 0.12)) || (than === 0 && ds.length >= 3 && k > 2.4 && o.so < 0.1))) return 'p';
      if (co('s4') && k < 8 && !o.rinh && (o.ketD || o.chamD || d.hoi.s3 > 1) && (o.mauD < 0.7 || ds.length >= 3 || o.mauU < 0.4)) return 's4'; const duThuong = than >= 2 || o.chet('s3') || u.hoi.p < 1.5;
      if (co('s3') && duThuong && k < 7.2 && !o.rinh && (o.ketD || o.chamD || dangRaChieu(o) || d.gay || mep < 1.8 || o.so < 0.05)) { const h = Math.atan2(d.vx || 0, d.vz || 0), s = Math.hypot(d.vx || 0, d.vz || 0) * 0.45, p = trongSan(tran, diem(d, h, s), 0.4); o.y.ngamDat = goc(u, p); o.y.xaDat = Math.min(7, kc(u, p)); return 's3'; }
      if (co('s2')) { if (o.mauU < 0.3 && o.sat && k < 2.6) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's2'; } if (than >= 1 && duThuong && k > 1.4 && k < 6 && o.nhin && !o.rinh && (o.ketD || o.so < 0.12)) { o.y.ngamDat = o.h; return 's2'; } }
      if (co('s1') && than >= 1 && duThuong && k < (u.n.phiNhanh ? 8.6 : 7) && k > 1 && o.nhin && !o.truocKhien && (ds.length < 3 || L.n === L.max) && (o.ketD || o.so < 0.3)) { m.loNem = true; return 's1'; } return null;
    },
  }),
};
