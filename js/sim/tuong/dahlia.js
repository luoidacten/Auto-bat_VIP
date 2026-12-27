// DAHLIA, thược dược đen. Luật theo DOT_5.md mục 4. Đủ năm cánh độc thì câm lặng; cướp quân của địch làm rối.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi } from '../toan.js';
import { hetDa, bac, truot, huongLuot } from '../chieuchung.js';
import { diAnh, doiCho } from '../aoanh.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const tang = (d, tr) => d.nho.docD && d.nho.docD.het > tr.t ? d.nho.docD.n : 0;
/** Gắn n cánh độc */
function doc(tr, u, d, n = 1) {
  if (d.mau <= 0 || d.vang > 0) return; const cu = tang(d, tr), D = d.nho.docD = { n: Math.min(5, cu + n), het: tr.t + 5 }; tr.dot(u, d, 'docD', (4 + 0.8 * u.cap + 0.02 * u.cs.smpt) * D.n * (u.n.phanDay ? 1.3 : 1), 5, 'phep'); if (u.n.heoUa) tr.giamHoiMau(d, 0.3, 5); tr.bao('daDoc', { u: u.ben, n: D.n, cu });
  if (D.n >= 5 && cu < 5 && !(d.nho.docNghi > tr.t)) { d.nho.docNghi = tr.t + 8; tr.camLang(d, u.n.khoaMoi ? 1.4 : 1); tr.bao('daNo', { u: u.ben, x: d.x, z: d.z }); }
}
const cacRoi = (tr, u) => tr.vat.filter(v => v.loai === 'roiDen' && v.u === u.ben && !v.het);
const cuopDuoc = (tr, u) => tr.vat.filter(v => v.mauMax && !v.dia && !v.khongCuop && (v.u - u.ben) % 2 && !v.het && kc(u, v) < u.gt.chieu.s2.tamXa + 0.5);
function themRoi(tr, u, p, song, he) {
  const ds = cacRoi(tr, u); if (ds.length >= 2) ds[0].het = 'tan'; const d0 = tr.dich(u);
  return tr.themVat({ loai: 'roiDen', cua: d0.idGoc, u: u.ben, x: p.x, z: p.z, g: goc(p, d0), r: 0.45, mauMax: 160 + 30 * u.cap, giap: 20, song: song + (u.n.roiBen ? 4 : 0), hoi: 0.5, vx: 0, vz: 0, buoc(t, v) {
    const d = t.dich(u), k = kc(v, d); v.vx = v.vz = 0; if (d.mau <= 0) return; v.g = xoayToi(v.g, goc(v, d), 8 * DT); if (v.lao) { if (k > d.r + 0.5) diAnh(t, v, goc(v, d), 13); return; } if (v.t < 0.35) return; if (k > 1.5) return diAnh(t, v, v.g, 3.9);
    if ((v.hoi -= DT) <= 0 && !(d.vang > 0)) { v.hoi = 0.95; v.chem = t.t; t.satThuong(u, d, d.cs.smvl * (u.n.chuRap ? 0.5 : he) + 0.1 * u.cs.smpt, 'phep', { chieu: 'mon', huong: v.g }); if (u.nho.roiDoc = !u.nho.roiDoc) doc(t, u, d, 1); }
  } });
}
export default {
  id: 'dahlia',
  so: {
    ten: 'Dahlia', mau: 0xc040ff,
    chiso: { mau: [1400, 160], smvl: [54, 2.9], giap: [26, 3.6], khang: [31, 1.6], tocDanh: [0.72, 2.5], tocChay: 3.5, tam: 5, mana: [400, 48] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 19 }, noiTai: { ten: 'Phấn Đen' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'canhDoc', ten: 'Cánh Hoa Độc', phim: 'Q', loai: 'phep', hoi: bac(7, 5), mana: 45, tung: 0.18, dai: 7, rong: 0.22, tocDan: 18, st: bac(35, 95), smpt: 0.25, thu: 0.16 },
      s2: { kieu: 'doatRoi', ten: 'Đoạt Rối', phim: 'E', hoi: bac(14, 10), mana: 50, tung: 0.18, tamXa: 7, giay: 8, thu: 0.14, tuThan: true, di: 0.4 },
      s3: { kieu: 'buocMan', ten: 'Bước Màn Nhung', phim: 'F', luotDi: true, hoi: bac(13, 10), mana: 50, tung: 0.05, xa: 4, st: bac(60, 140), smpt: 0.3, loai: 'phep', thu: 0.06 },
      s4: { kieu: 'haMan', ten: 'Hạ Màn', phim: 'R', loai: 'phep', hoi: [90, 75, 60], mana: 100, tung: 0.12, tamXa: 7, bao: 0.6, vungR: 1.9, cam: [1, 1.25, 1.5], st: [280, 420, 560], smpt: 0.85, thu: 0.2, tuThan: true },
    },
  },
  tn: () => [],
  duoc: (tr, u, k) => { const d = tr.dich(u); return k === 's4' ? kc(u, d) < u.gt.chieu.s4.tamXa + 0.5 && tr.thay(u, d) && !(d.vang > 0) : k !== 's2' || cuopDuoc(tr, u).length > 0 || (kc(u, d) < u.gt.chieu.s2.tamXa + 0.5 && d.mau > 0); },
  dau(u) { Object.assign(u.nho, { nhung: 0, roiDoc: false }); },
  noi: {
    buoc(tr, u) {
      const d = tr.dich(u); if (u.n.rutNhua && tang(d, tr) >= 5) tr.hoiMau(u, 0.01 * u.mauMax * DT, true); if (u.n.guongVo) for (const v of tr.vat) if (v.ao && (v.u - u.ben) % 2 && !v.het && !v.lo && kc(v, d) < 3) { v.lo = true; tr.bao('daLo', { u: u.ben, id: v.id, x: v.x, z: v.z }); }
    },
    nhan(tr, u, d, { chieu }) { return u.n.tanNhan && d.cam > 0 ? 1.15 : 1; },
    danh(tr, u, d, o) { const n = u.nho; if (n.nhung > tr.t) { n.nhung = 0; o.phep = (o.phep || 0) + tr.stChieu(u, 's3'); tr.bao('daNhung', { u: u.ben, x: d.x, z: d.z }); } },
    trungDanh(tr, u, d) { const n = u.nho; doc(tr, u, d, n.haiTang ? 2 : 1); n.haiTang = false; },
    trungChieu(tr, u, d, k) { if (k === 's1') return; if (u.nho.maTrung !== u.soChieu) { u.nho.maTrung = u.soChieu; doc(tr, u, d, 1); } },
  },
  kieu: {
    canhDoc(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1'), ma = { n: 0 }; for (let i = -1; i <= 1; i++) tr.banTen(u, { loai: 's1', hinh: 'canhDa', huong: u.g + i * 0.17, toc: c.tocDan, dai: c.dai + (u.n.canhDai ? 1.5 : 0), rong: c.rong, st: 0, stVat: st, khiTrung: (t, _, d, p) => { const ca = t.satThuong(u, d, st * (ma.n++ ? 0.5 : 1), 'phep', { chieu: 's1', huong: p.huong, ma: p.ma }); if (ca) doc(t, u, d, 1); } }); tr.bao('daQuat', { u: u.ben, huong: u.g }); tr.thuChieu(u, g);
    },
    doatRoi(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, ds = cuopDuoc(tr, u).sort((a, b) => (b.lon ? 1 : 0) - (a.lon ? 1 : 0) || b.mauMax - a.mauMax); const v = ds[0];
      if (v) { v.het = 'cuop'; v.mau = 0; const r = themRoi(tr, u, v, v.lon ? 3 : c.giay, 0.35); tr.bao('daCuop', { u: u.ben, x: v.x, z: v.z, id: r.id, that: true }); }
      else if (d.mau > 0) { const r = themRoi(tr, u, diem(d, goc(u, d) + 2.4, 1.2), 4, 0.25); tr.bao('daCuop', { u: u.ben, x: r.x, z: r.z, id: r.id }); } tr.thuChieu(u, g);
    },
    buocMan(tr, u, g, y) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y); n.nhung = tr.t + 5; n.haiTang = true; tr.bao('daMan', { u: u.ben, x: u.x, z: u.z, huong: g.h }); tr.anThan(u, 0.8); if (u.n.nhungEm) u.nhanh.push({ m: 0.25, t: 2 }); u.hoi.danh = 0; if (cacRoi(tr, u).length) tr.moLai(u, 's3', 3, { kieu: 'doiRoi', tung: 0.04, thu: 0.05, tuThan: true }); }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, c.xa, 0.2)) tr.thuChieu(u, g);
    },
    doiRoi(tr, u, g, y, d) { if (!hetDa(g)) return; const v = cacRoi(tr, u).sort((a, b) => kc(b, d) - kc(a, d))[0]; if (v) doiCho(tr, u, v); tr.thuChieu(u, g); },
    haMan(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, i = u.capC.s4 - 1, st = tr.stChieu(u, 's4'); tr.bao('daTat', { u: u.ben, x: d.x, z: d.z, r: c.vungR, giay: c.bao }); for (const v of cacRoi(tr, u)) v.lao = true;
      tr.themVat({ loai: 'remDen', u: u.ben, x: d.x, z: d.z, r: c.vungR, nguy: c.vungR + 0.3, nguyNang: 2.2, song: c.bao, dat: false, tan(t, v) {
        const ds = cacRoi(t, u).filter(w => kc(w, v) < 4), trung = d.mau > 0 && !(d.vang > 0) && kc(d, v) < c.vungR + d.r * 0.5; let he = 1 + 0.2 * ds.length; if (trung && d.mau < 0.25 * d.mauMax && tang(d, t) >= 5) he += 0.3; for (const w of ds) { w.het = 'vo'; t.bao('daRoiNo', { u: u.ben, x: w.x, z: w.z }); }
        t.bao('daHa', { u: u.ben, x: v.x, z: v.z, r: c.vungR, trung }); if (trung) { t.satThuong(u, d, st * he, 'phep', { chieu: 's4', huong: goc(u, d) }); t.camLang(d, c.cam[i]); }
        if (u.n.vuonDen) t.themVat({ loai: 'vuonDen', u: u.ben, x: v.x, z: v.z, r: 3, nguy: 3, nguyNang: 0.7, song: 4, dat: false, moc: 0.4, buoc(q, w) { if ((w.moc -= DT) > 0) return; w.moc = 1; if (d.mau > 0 && kc(d, w) < w.r + d.r) doc(q, u, d, 1); } });
      } }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'phanDay', ten: 'Phấn Dày', mota: 'Độc +30%' }, { id: 'canhDai', ten: 'Cánh Dài', mota: 'S1 xa 8.5 đv' }, { id: 'nhungEm', ten: 'Nhung Êm', mota: 'S3 +25% tốc chạy 2s' }],
    6: [{ id: 'khoaMoi', ten: 'Khóa Môi', mota: 'Đủ 5 cánh thì câm lặng 1.4s' }, { id: 'roiBen', ten: 'Rối Bền', mota: 'Rối ở lại thêm 4s' }, { id: 'guongVo', ten: 'Gương Vỡ', mota: 'Ảo ảnh đứng gần địch 3 đv tự lộ là giả' }],
    9: [{ id: 'rutNhua', ten: 'Rút Nhựa', mota: 'Địch đủ 5 cánh: hồi 1% máu mỗi giây' }, { id: 'songRoi', ten: 'Song Rối', mota: 'S2 có 2 lượt', ap(u) { u.gt.chieu.s2.luot = 2; } }, { id: 'heoUa', ten: 'Héo Úa', mota: 'Kẻ trúng độc hồi máu kém 30%' }],
    12: [{ id: 'vuonDen', ten: 'Vườn Đen', mota: 'S4 để vườn hoa 3 đv trong 4s, mỗi giây 1 cánh độc' }, { id: 'chuRap', ten: 'Chủ Rạp', mota: 'Rối đánh 50% sát thương' }, { id: 'tanNhan', ten: 'Tàn Nhẫn', mota: 'Kẻ đang câm lặng nhận +15% sát thương' }],
  },
  lenh: { ten: 'Khóa miệng nó!', hinh: '🥀', chieu: 's1', mota: 'Phóng cánh hoa độc ngay' },
  may: { loi: ['canBang', 'rinhRap', 'thaDieu'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 2], 6: [0, 1], 9: [1, 0], 12: [2, 0] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.5, cuLy: o => o.u.tang > 0 || o.u.nho.nhung > o.tran.t ? 4 : 4.7,
    chon(o) {
      const { u, d, k, co, tran } = o, n = tang(d, tran), nguy = o.sat && k < 2.6, lon = dangRaChieu(o) || o.thay?.pha === 'tich';
      if (co('s4') && k < 7 && !o.rinh && (o.ketD || o.chamD || d.cam > 0 || lon || cacRoi(tran, u).length) && (o.mauD < 0.75 || o.mauU < 0.5)) return 's4';
      if (co('s3')) { if (n >= 3 && k < 5.4 && (lon || d.gay?.c)) { if (o.sat) o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; } if (nguy && o.lui > 1.6) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; } }
      if (o.lai('s3') && nguy && cacRoi(tran, u).some(v => kc(v, d) > k + 1.5)) return 's3';
      if (co('s1') && o.nhin && k < 6.4 && !o.truocKhien) return 's1'; if (co('s2') && k < 6.8 && (cuopDuoc(tran, u).length || u.mana > 220)) return 's2'; return null;
    },
  }),
};
