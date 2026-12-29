// KESTREL DUNE, Cung Thủ Diều Hâu. Luật theo DOT_16.md mục 8.
// Hai kiểu bắn: ba mũi liền tay (gần, tích Tập Trung nhanh) và Ngắm Bắn (xa, từng mũi thật nặng). Đủ 5 tầng thì mở Mắt Săn, đánh thường thành sát thương chuẩn.
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, truot, hen, nguyDoan, huongLuot, diemNgam, baoVung } from '../chieuchung.js';
import { nghiChung, huongThoat, dangRaChieu, xaTuong } from '../maychung.js';
// Mũi nặng = gấp ba tổng ba mũi thường (3 × 3 × mui), lời người dùng 29/12/2026
const GIU = 5, S1 = { mui: bac(0.36, 0.4), mui4: bac(0.3, 0.33), nang: bac(3.24, 3.6), tam: bac(2, 3) }, MO = [25, 40, 55], hang = (u, k) => Math.max(0, u.capC[k] - 1);
const laTuong = d => !!d.nho && !!d.cs && d.ben !== undefined;
export const dangSan = (tr, u) => u.nho.kdSan > tr.t;
export const kdNgam = u => !!u.nho.kdNgam;
/** Địch đang bị Mùi Cát hoặc diều hâu làm lộ */
const biLo = (tr, u, d) => u.nho.kdLo?.ben === d.ben && u.nho.kdLo.t > tr.t;
function tamK(tr, u) { const n = u.nho, d = tr?.dich(u), t = n.kdTam + (n.kdNgam ? S1.tam[hang(u, 's1')] : 0) + (d && biLo(tr, u, d) ? 1 : 0); u.cs.tam = Math.min(Math.max(10, n.kdTam), t); }
function theBan(tr, u, ngam) {
  const n = u.nho; n.kdNgam = ngam; u.dang = ngam ? 'ngam' : null; u.gt.danh = ngam ? { tung: u.n.ninTho ? 0.35 : 0.5, thu: 0.24, xa: true, tocDan: 34, di: u.n.vuaDi ? 0.6 : 0 } : { tung: 0.17, thu: 0.2, xa: true, tocDan: 28, di: 0.35 }; u.tranTD = ngam ? 0.6 : 0; tamK(tr, u);
  if (tr) { if (ngam) tr.moLai(u, 's1', 999, { kieu: 'buongTheK', ten: 'Buông Thế', tung: 0.01, thu: 0.05, tuThan: true, tuDo: true, di: 1 }); else delete u.lai.s1; tr.bao('kdThe', { u: u.ben, x: u.x, z: u.z, ngam }); }
}
/** Mở Mắt Săn trong s giây */
function moSan(tr, u, s) { const n = u.nho; if (!(n.kdSan > tr.t)) { n.kdSoSan = 0; tr.bao('kdSan', { u: u.ben, x: u.x, z: u.z, giay: s }); } n.kdSan = Math.max(n.kdSan, tr.t + s); n.kdMo = true; n.kdTT = 5; }
/** Một lần bắn trúng tướng: tích Tập Trung hoặc tốc đánh, diều hâu mổ, mũi thứ tư */
function demTrung(tr, u, d, ngam) {
  if (!laTuong(d)) return; const n = u.nho; n.kdTTt = tr.t + 4; n.kdMui = false;
  if (dangSan(tr, u)) { n.kdSoSan = Math.min(5, n.kdSoSan + 1); tr.tangTocDanh(u, 'kdSan', 0.06 * n.kdSoSan, n.kdSan - tr.t); } else { n.kdTT = Math.min(5, n.kdTT + 1); if (n.kdTT >= 5) moSan(tr, u, u.n.khongChop ? 6.5 : GIU); }
  if (n.kdUng > tr.t && d.mau > 0) { tr.bao('kdMo', { u: u.ben, d: d.ben, x: d.x, z: d.z }); hen(tr, u, 0.16, t => { if (d.mau > 0 && u.mau > 0) t.satThuong(u, d, MO[hang(u, 's4')] + 0.15 * u.cs.smvl, 'vl', { chieu: 's4', cuoi: true, ma: 'kdm' + t.t.toFixed(2), huong: goc(u, d) }); }); }
  if (ngam && u.n.motMui && d.mau > 0 && ++n.kdBon >= 4) { n.kdBon = 0; tr.bao('kdBon', { u: u.ben, d: d.ben, x: d.x, z: d.z }); tr.satThuong(u, d, 0.1 * (d.mauMax - d.mau), 'chuan', { chieu: 'mon' }); }
}
/** Diều hâu lao dọc đường 12 đv từ (x, z) theo hướng h */
function boNhao(tr, u, h) {
  const n = u.nho, H = { x: u.x, z: u.z, g: h, dai: 12, rong: 1 }, st = tr.stChieu(u, 's4'); n.kdUng = 0; delete u.lai.s4; nguyDoan(tr, u, [H.x, H.z, H.x + Math.sin(h) * 12, H.z + Math.cos(h) * 12], 1, 0.8, 2.4); tr.bao('kdBao', { u: u.ben, x: H.x, z: H.z, huong: h, giay: 0.8 });
  hen(tr, u, 0.8, t => { if (u.mau <= 0) return; t.bao('kdBo', { u: u.ben, x: H.x, z: H.z, huong: h }); for (const l of t.suong ? [0, 6, 12] : []) t.suong.thapDen(u.phe, H.x + Math.sin(h) * l, H.z + Math.cos(h) * l, 7, 1.2); for (const d of t.quetTrung(u, H, st, { quaCot: true }) || []) if (t.satThuong(u, d, st, 'vl', { chieu: 's4', huong: h, cuoi: true })) t.day(d, h, 2.5, u); n.kdSan = Math.min(n.kdSan, t.t); });
}

export default {
  id: 'kestrel',
  tap: [{ ten: 'Mở Mắt Săn', hinh: '👁️', lam: (tr, u) => moSan(tr, u, GIU), dang: (u, tr) => !!u.nho.kdMo }, { ten: 'Thế Ngắm Bắn', hinh: '🏹', lam: (tr, u) => theBan(tr, u, !u.nho.kdNgam), dang: kdNgam }],
  so: {
    ten: 'Kestrel Dune', mau: 0xc9793f, mauChu: '#ffb067',
    chiso: { mau: [1360, 157], smvl: [58, 3.2], giap: [24, 3.7], khang: [30, 1.4], tocDanh: [0.68, 2.5], tocChay: 3.4, tam: 6, mana: [320, 40] },
    danh: { tung: 0.17, thu: 0.2, xa: true, tocDan: 28 }, noiTai: { ten: 'Tinh Tường' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'ngamBanK', ten: 'Ngắm Bắn', phim: 'Q', loai: 'vl', hoi: bac(8, 5), mana: 30, tung: 0.01, lui: 2.5, bay: 0.3, tuThan: true, thu: 0.05 },
      s2: { kieu: 'muiCat', ten: 'Mùi Cát', phim: 'E', loai: 'vl', hoi: bac(12, 9), mana: 45, tung: 0.18, xa: 9, vungXa: 3, truoc: 0.4, lam: bac(0.25, 0.4), st: bac(60, 180), smvl: 0.6, thu: 0.12, di: 0.4 },
      s3: { kieu: 'catLuu', ten: 'Cát Lưu', phim: 'F', loai: 'vl', hoi: bac(12, 8), mana: 35, tung: 0.01, dai: 2.5, bay: 0.24, luotDi: true, luot: 1, cach: 0.25, thu: 0.03 },
      s4: { kieu: 'thienNhan', ten: 'Bão Cát Diều Hâu', phim: 'R', loai: 'vl', hoi: [110, 95, 80], mana: 100, tung: 0.4, giay: 8, tuThan: true, st: [250, 375, 500], smvl: 0.9, thu: 0.1, di: 0.5 },
    },
  },
  tn(u) { const n = u.nho; if (n.kdTT === undefined) return []; const r = [{ n: n.kdTT, max: 5, mau: n.kdMo ? '#fff0b0' : '#ffab4a', gon: true }]; if (n.kdMo) r.push({ chu: '◉', mau: '#d98a10' }); if (n.kdNgam) r.push({ chu: '⌖', mau: '#8a4a22' }); return r; },
  dauDich(tr, u, d) { return biLo(tr, u, d) ? [{ hinh: 'matKD' }] : []; },
  dau(u) { Object.assign(u.nho, { kdTT: 0, kdTTt: 0, kdSan: 0, kdSoSan: 0, kdMo: false, kdUng: 0, kdChac: 0, kdLo: null, kdMat: 0, kdBon: 0, kdTam: u.cs.tam }); theBan(null, u, false); },
  /** Đang giương cung mà bấm Cát Lưu thì buông mũi đó, trượt ngay */
  ep(tr, u, y) { if (u.gay?.ten === 'danh' && !u.gay.da && y.chieu === 's3' && tr.dungDuoc(u, 's3')) { u.gay = null; u.hoi.danh = Math.min(u.hoi.danh, 0.15); } },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (n.kdTT === undefined || u.mau <= 0) return; const ung = n.kdUng > tr.t, L = u.luot.s3, max = (u.capC.s3 >= 3 ? 2 : 1) + (u.n.baoTay ? 1 : 0); if (L && L.max !== max) { L.n = Math.max(0, L.n + max - L.max); L.max = max; } if (L && ung && u.n.doiCanh && L.t > 2) L.t = 2;
      if (n.kdMo && !dangSan(tr, u)) { n.kdMo = false; n.kdTT = u.n.sanKhongNghi ? 3 : 0; n.kdTTt = tr.t + 4; tr.bao('kdTat', { u: u.ben }); } if (!n.kdMo && n.kdTT && tr.t > n.kdTTt) n.kdTT = 0;
      if (n.kdUngL && !ung) { n.kdUngL = false; if (n.kdUng) { const d = tr.dich(u); boNhao(tr, u, d.mau > 0 ? goc(u, d) : u.g); } } if (ung) n.kdUngL = true;
      for (const d of tr.dichs(u)) { if (ung) { tr.soi(d, 0.1); d.loRo = tr.t + 0.1; } else if (d.tang > 0 && tr.t >= n.kdMat && kc(u, d) < 5) { n.kdMat = tr.t + 5; tr.soi(d, 2); d.loRo = tr.t + 2; n.kdLo = { ben: d.ben, t: tr.t + 2 }; tr.bao('kdBat', { u: u.ben, d: d.ben, x: d.x, z: d.z }); } }
      if (u.n.dauVet && tr.dichs(u).some(d => biLo(tr, u, d))) u.nhanh.push({ m: 0.15, t: 0.05 }); tamK(tr, u); if (u.gay?.ten === 'danh' && !u.gay.da && n.kdNgam && !u.gay.kdB) { u.gay.kdB = true; tr.bao('kdGiuong', { u: u.ben, giay: u.gay.tung }); }
    },
  },
  banDanh(tr, u, g, d) {
    const n = u.nho, ngam = n.kdNgam, san = dangSan(tr, u), r = hang(u, 's1'), co = u.capC.s1 > 0, h = g.khoa ? goc(u, d) : u.g, chac = n.kdChac > tr.t, chi = chac || (u.cs.chiMang > 0 && tr.rnd() < u.cs.chiMang), loai = san ? 'chuan' : 'vl', themChi = san ? -0.25 : 0, tang = 1 + n.kdTT * (u.n.dayNong ? 0.04 : 0.03), dich = g.khoa && !(d.tang > 0) ? d : null, o = { chi, daQuay: true, themChi, loai }; if (chac) n.kdChac = 0;
    if (ngam) {
      const them = 0.6 * Math.max(0, u.cs.tocDanhPt + tr.heDanh(u) - 1), st = u.cs.smvl * (S1.nang[r] + them) * tang; tr.bao('kdBuong', { u: u.ben, huong: h, san, chac });
      tr.banTen(u, { loai: 'thuong', hinh: san ? 'kdNangS' : 'kdNang', chac, st, huong: h, dich: u.n.xuyenTimK ? null : dich, toc: 34, dai: u.cs.tam + (g.khoa ? 4 : 0.5), rong: 0.16, xuyen: !!u.n.xuyenTimK, o, khiTrung(t, _, e, p) { if (!(u.mu > 0)) demTrung(t, u, e, true); if (p.xuyen) p.st = st * 0.6; } }); return true;
    }
    const so = co ? (u.n.bonMui ? 4 : 3) : 1, st = u.cs.smvl * (co ? (u.n.bonMui ? S1.mui4 : S1.mui)[r] : 1) * tang; tr.bao('kdTach', { u: u.ben, so, san });
    for (let i = 0; i < so; i++) { const ban = t => { const h1 = g.khoa && d.mau > 0 ? goc(u, d) : h; t.banTen(u, { loai: i ? 'kdMui' : 'thuong', hinh: san ? 'kdMuiS' : 'kdMui', chac, st: i ? 0 : st, stVat: st, huong: h1, dich: d.mau > 0 ? dich : null, toc: 28, dai: u.cs.tam + (g.khoa ? 4 : 0.5), rong: 0.12, o,
      khiTrung(t2, _, e) { if (u.mu > 0) return; if (!i) return demTrung(t2, u, e, false); const ca = t2.satThuong(u, e, st * (chi ? u.cs.satChi + themChi : 1), loai, { chieu: 'danh', huong: h1, chi }); if (ca && u.cs.hutMau) t2.hoiMau(u, ca * u.cs.hutMau, true); } }); }; if (!i) ban(tr); else hen(tr, u, 0.08 * i, t => { if (u.mau > 0) ban(t); }); } return true;
  },
  kieu: {
    ngamBanK(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = y.keo === true ? y.ngam + Math.PI : y.ngamDat ?? (d.mau > 0 ? goc(d, u) : u.g + Math.PI); if (d.mau > 0 && y.keo !== true) u.g = goc(u, d); tr.bao('kdNhay', { u: u.ben, x: u.x, z: u.z }); theBan(tr, u, true); }
      if (g.pha !== 'nhay') return; u.cao = 0.55 * Math.sin(Math.PI * Math.min(1, g.t / c.bay)); if (truot(tr, u, g, g.h, c.lui, c.bay) || g.t >= c.bay) { u.cao = 0; u.hoi.danh = Math.min(u.hoi.danh, 0.1); tr.thuChieu(u, g); }
    },
    buongTheK(tr, u, g) { if (!hetDa(g)) return; theBan(tr, u, false); u.hoi.danh = Math.min(u.hoi.danh, 0.25); tr.thuChieu(u, g); },
    muiCat(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), st = tr.stChieu(u, 's2'), cham = c.lam[hang(u, 's2')]; baoVung(tr, u, p, c.vungXa, c.truoc, 1.5); tr.bao('kdCat', { u: u.ben, x: p.x, z: p.z, x0: u.x, z0: u.z, r: c.vungXa, giay: c.truoc });
      hen(tr, u, c.truoc, t => { t.bao('kdCatNo', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); const L = (t.quetTrung(u, { ...p, r: c.vungXa }, st, { quaCot: true }) || []).sort((a, b) => kc(a, p) - kc(b, p)); for (const d of L) if (t.satThuong(u, d, st, 'vl', { chieu: 's2', huong: goc(u, d) })) t.lamCham(d, cham, 1.5); const m = L.find(laTuong); if (m) { t.soi(m, 4); m.loRo = t.t + 4; u.nho.kdLo = { ben: m.ben, t: t.t + 4 }; t.bao('kdBat', { u: u.ben, d: m.ben, x: m.x, z: m.z }); } }); tr.thuChieu(u, g);
    },
    catLuu(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.h = huongLuot(u, y); g.dai = u.n.giayCat ? 3.2 : c.dai; g.qua = u.nho.kdUng > tr.t && u.n.doiCanh; u.nho.kdChac = tr.t + 4; tr.bao('kdTruot', { u: u.ben, x: u.x, z: u.z, huong: g.h }); }
      if (g.pha !== 'lao') return; if (g.qua) u.vuot = tr.t + 0.03; if (truot(tr, u, g, g.h, g.dai, c.bay) || g.t >= c.bay + 0.02) { u.hoi.danh = Math.min(u.hoi.danh, 0.15); tr.thuChieu(u, g); }
    },
    thienNhan(tr, u, g) { if (!hetDa(g)) return; const n = u.nho, c = g.c; n.kdUng = tr.t + c.giay; n.kdUngL = true; moSan(tr, u, c.giay); tr.moLai(u, 's4', c.giay, { kieu: 'boNhaoK', ten: 'Bổ Nhào', tung: 0.12, thu: 0.12, dai: 12, rong: 1, di: 0.5, tuDo: true }); tr.bao('kdGoi', { u: u.ben, x: u.x, z: u.z, giay: c.giay }); tr.thuChieu(u, g); },
    boNhaoK(tr, u, g) { if (!hetDa(g)) return; boNhao(tr, u, u.g); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'ninTho', ten: 'Nín Thở', mota: 'Ngắm Bắn chỉ cần đứng yên 0.35s thay vì 0.5s' }, { id: 'dayNong', ten: 'Dây Cung Nóng', mota: 'Tập Trung mỗi tầng 3→4% sát thương' }, { id: 'giayCat', ten: 'Giày Cát', mota: 'Cát Lưu trượt xa 2.5→3.2 đv' }],
    6: [{ id: 'vuaDi', ten: 'Vừa Đi Vừa Ngắm', mota: 'Ngắm Bắn không cần đứng yên, chỉ chậm 40% khi giương cung' }, { id: 'bonMui', ten: 'Bốn Mũi', mota: 'Kiểu bắn thường bắn 4 mũi, mỗi mũi 30→33% SMVL' }, { id: 'dauVet', ten: 'Dấu Vết', mota: 'Có địch đang bị Mùi Cát làm lộ: +15% tốc chạy' }],
    9: [{ id: 'xuyenTimK', ten: 'Xuyên Tim', mota: 'Mũi Ngắm Bắn xuyên người, kẻ phía sau chịu 60%' }, { id: 'khongChop', ten: 'Mắt Không Chớp', mota: 'Mắt Săn kéo dài 6.5s thay vì 5s' }, { id: 'baoTay', ten: 'Bão Trong Tay', mota: 'Cát Lưu tích thêm 1 lượt' }],
    12: [{ id: 'motMui', ten: 'Một Mũi Là Đủ', mota: 'Trong thế ngắm, cứ mũi thứ 4 trúng tướng gây thêm 10% máu đã mất, sát thương chuẩn' }, { id: 'sanKhongNghi', ten: 'Săn Không Nghỉ', mota: 'Hết Mắt Săn thì giữ lại 3 tầng Tập Trung' }, { id: 'doiCanh', ten: 'Đôi Cánh', mota: 'Trong chiêu cuối, Cát Lưu hồi còn 2s và trượt được qua vực' }],
  },
  lenh: { ten: 'Dune, xuống!', hinh: '🦅', chieu: 's4', mota: 'Gọi diều hâu, hoặc cho nó bổ nhào' },
  may: { loi: ['thaDieu', 'canBang'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [1, 2, 0], 6: [1, 0], 9: [1, 2], 12: [1, 2, 0] } },
  /** Gặp Kestrel: mắt đang sáng thì giãn ra hoặc nấp, đừng đứng đấu tay đôi; đang giương mũi nặng thì bước ngang */
  gap(tran, u, d, m, y, di) { if (u.gay || y.chieu) return; const xa = u.gt.danh.xa; if (dangSan(tran, d) && xa && u.mau < 0.6 * u.mauMax && u.mau < d.mau) Object.assign(y, di(tran, u, d, m, { cuLy: 9, vong: m.vong })); else if (kdNgam(d) && d.gay?.ten === 'danh' && !d.gay.da && xa && kc(u, d) > 3.5) Object.assign(y, di(tran, u, d, m, { cuLy: kc(u, d), vong: m.vong * 1.5 })); },
  nghi: nghiChung({
    vong: true, cuLy: o => kdNgam(o.u) ? (o.sat ? 7.4 : 6.8) : o.sat ? 5.3 : 4.9,
    chon(o) {
      const { u, d, k, mep, co, lai, tran, mauU, mauD } = o, n = u.nho, ngam = n.kdNgam, san = dangSan(tran, u), L = u.luot.s3?.n || 0, ne = dangRaChieu(o) && mep < 5.5 && o.thay.pha === 'tung';
      if (lai('s4') && k < 10.5) { const p = diem(d, o.h, 2.8), vuc = tran.san.vuc && (Math.abs(p.x) > tran.bien.w || Math.abs(p.z) > tran.bien.h) && !tran.trongBui(d); if (o.chet('s4') || vuc || (xaTuong(tran, d, o.h, 3) < 2 && mauD < 0.5) || n.kdUng - tran.t < 0.9) return 's4'; }
      if (co('s3')) { if (o.sat && mep < 1.8 && !o.batTu) { o.y.ngamDat = huongThoat(tran, u, d, 3); return 's3'; } if (ne) { o.y.ngamDat = o.h + Math.PI / 2 * (o.m.vong > 0 ? 1 : -1); return 's3'; } if (san && !(n.kdChac > tran.t) && (L > 1 || !o.sat) && o.nhin && k < u.cs.tam && u.hoi.danh < 0.5) { o.y.ngamDat = o.h + Math.PI / 2 * (o.m.vong > 0 ? 1 : -1) + (o.sat ? 0.6 : 0); return 's3'; } }
      if (co('s4') && k < 8 && o.nhin && mauD > 0.28 && mauD < 0.85 && !o.batTu) return 's4';
      if (co('s2') && k < 8.4 && !o.batTu && ((o.sat && k < 5.6) || !o.chamD) && !(biLo(tran, u, d))) return 's2';
      if (!ngam && co('s1') && !san && ((k > 6 && k < 9.6 && o.nhin) || (o.sat && k > 2.2 && k < 4.4 && o.lui > 2))) return 's1';
      if (ngam && lai('s1') && ((!o.sat && k < 5.8) || (san && k < 5.9) || (o.sat && k < 3 && L < 1))) return 's1'; void mauU; return null;
    },
  }),
};
