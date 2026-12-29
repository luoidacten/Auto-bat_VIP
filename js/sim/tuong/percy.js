// PERCY, trận địa nỏ. Luật theo DOT_4.md mục 2. Trận địa là một trạng thái chứ không phải chiêu đang gồng, nên S2 S3 S4 vẫn dùng được lúc đang cắm nỏ.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, quat, keoVe, truot, huongLuot } from '../chieuchung.js';
import { nghiChung, huongThoat, xaTuong, anToan } from '../maychung.js';
const bacCua = (u, k, f) => u.gt.chieu[k][f][Math.max(0, u.capC[k] - 1)], tangD = (u, tr, n = 1) => { const o = u.nho, cu = o.tang; o.tang = Math.min(DON.max, o.tang + n); o.tangHet = tr.t + (u.n.boDemP ? 4 : 2.5); if (cu < DON.max && o.tang >= DON.max) tr.bao('peDay', { u: u.ben }); }, laDay = u => u.nho.tang >= DON.max;
// Dồn Dập và Tên Ghim theo lời người dùng 29/12/2026. DON: đủ `max` tầng thì tăng tốc đánh, mỗi lần bắn ra `mui` mũi nối đuôi nhau, mũi sau `sau` lần sát thương.
// GHIM: đánh thường, S1, S4 trúng địch thì ghim tên (tên phụ của Liên Châu tính nửa mũi), đủ `du` mũi thì nổ, đau và làm chậm.
const DON = { max: 10, tocDanh: 0.6, mui: 3, cach: 0.07, sau: 0.45 }, GHIM = { du: 10, giay: 5, r: 1.6, st: [25, 40, 55, 70, 85], smvl: 0.4, lan: 0.5, cham: 0.35, chamGiay: 1.2, nghi: 0.6 };
function ghimTen(tr, u, d, so) {
  if (!d?.cs || !d.nho || d.ben === undefined || d.mau <= 0 || !(u.capC.s1 > 0)) return; const G = d.nho.peGhim?.het > tr.t ? d.nho.peGhim : d.nho.peGhim = { n: 0, no: -9 }, cu = Math.floor(G.n); G.n = Math.min(GHIM.du, G.n + so); G.het = tr.t + GHIM.giay;
  if (Math.floor(G.n) > cu) tr.bao('peGhim', { u: u.ben, d: d.ben, so: Math.floor(G.n) }); if (G.n < GHIM.du || tr.t - G.no < GHIM.nghi) return;
  G.n = 0; G.no = tr.t; const x = d.x, z = d.z, st = GHIM.st[u.capC.s1 - 1] + GHIM.smvl * u.cs.smvl; tr.bao('peNo', { u: u.ben, d: d.ben, x, z, r: GHIM.r });
  for (const q of tr.dichs(u)) { if (q.mau <= 0 || (q !== d && kc(q, d) - q.r > GHIM.r)) continue; tr.satThuong(u, q, st * (q === d ? 1 : GHIM.lan), 'vl', { chieu: 's1', huong: goc(u, q), peNo: true }); tr.lamCham(q, GHIM.cham, GHIM.chamGiay); }
}
/** Bắn các mũi nối đuôi: mũi nào tới lượt thì bay ra từ chỗ người (hoặc nỏ) đang đứng, nhắm lại vào mục tiêu */
function noiDuoi(tr, u) {
  const n = u.nho; if (!n.hangP.length) return; if (u.choang > 0 || u.bay || u.mau <= 0) { n.hangP.length = 0; return; }
  const ra = n.hangP.filter(q => tr.t >= q.t); if (!ra.length) return; n.hangP = n.hangP.filter(q => tr.t < q.t);
  for (const q of ra) { const T = q.no ? n.tran : null; if (q.no && !T) continue; const tu = T ? T.v : u, d = q.dich && q.dich.mau > 0 && !(q.dich.tang > 0) ? q.dich : null, h = d ? goc(tu, d) : q.huong; if (T) T.ban = tr.t; tr.banTen(u, { tu, loai: 'peNoi', chieu: 'mon', hinh: 'tenNo', huong: h, toc: q.toc, dai: q.dai, rong: 0.12, st: q.st, dich: d, khiTrung: (t, _, e) => ghimTen(t, u, e, 1) }); phu(tr, u, tu, h, q.st, d); }
}
function banNoi(tr, u, o) { if (laDay(u)) for (let i = 1; i < DON.mui; i++) u.nho.hangP.push({ ...o, st: o.st * DON.sau, t: tr.t + i * DON.cach }); }
/** Hai tên phụ bay song song khi đang Liên Châu */
function phu(tr, u, tu, huong, st, dich) { if (!(u.nho.lien > tr.t)) return; for (const s of [-1, 1]) tr.banTen(u, { tu: { x: tu.x + Math.cos(huong) * 0.4 * s, z: tu.z - Math.sin(huong) * 0.4 * s }, loai: 'lienP', chieu: 'mon', hinh: 'tenNo', huong, toc: 25, dai: 9, rong: 0.14, st: st * bacCua(u, 's4', 'phu'), dich, khiTrung: (t, _, e) => ghimTen(t, u, e, 0.5) }); }
function gapGia(tr, u) {
  const n = u.nho, T = n.tran; if (!T) return; n.tran = null; T.v.het ??= 'tan'; tr.bao('peGap', { u: u.ben });
  if (u.n.bungNo && !T.roi) { const H = { x: u.x, z: u.z, g: goc(u, tr.dich(u)), tam: 3.6, goc: 70 }, co = tr.quetTrung(u, H, 0); tr.bao('pePhao', { u: u.ben, huong: H.g }); for (const d of co || []) { tr.satThuong(u, d, 40 + 6 * u.cap + 0.4 * u.cs.smvl, 'vl', { chieu: 's1', huong: H.g }); tr.day(d, H.g, 2, u); } }
}
export default {
  id: 'percy',
  tap: [{ ten: 'Đủ 10 tầng', hinh: '🏹', lam: (tr, u) => tangD(u, tr, DON.max) }, { ten: 'Ghim 9 tên', hinh: '📌', lam: (tr, u) => { const d = tr.dich(u); u.capC.s1 ||= 1; if (d.nho.peGhim) d.nho.peGhim.n = 0; for (let i = 0; i < 9; i++) ghimTen(tr, u, d, 1); } }],      // nút ở Đấu Tập
  so: {
    ten: 'Percy', mau: 0x4ae0d0,
    chiso: { mau: [1400, 160], smvl: [48, 2.8], giap: [26, 3.8], khang: [30, 1.4], tocDanh: [0.8, 3], tocChay: 3.6, tam: 6, mana: [320, 40] },
    danh: { tung: 0.18, thu: 0.18, xa: true, tocDan: 24 }, noiTai: { ten: 'Dồn Dập', moi: 0.055 }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'tranNo', ten: 'Trận Địa Nỏ', phim: 'Q', hoi: bac(12, 8), mana: 50, tung: 0.3, tam: 7, nhip: 0.2, st: bac(4, 10), theoCap: { smvl: bac(0.14, 0.22), giay: bac(4, 6) }, smvl: 0.14, giay: 4, thu: 0.05, tuThan: true },
      s2: { kieu: 'mocDap', ten: 'Móc & Đạp', phim: 'E', ne: true, hoi: bac(15, 11), mana: 60, tung: 0.2, dai: 7, rong: 0.32, tocDan: 22, choang: 0.6, day: 3.5, st: bac(60, 180), smvl: 0.5, thu: 0.2 },
      s3: { kieu: 'luotTran', ten: 'Lướt Chiến Thuật', phim: 'F', luotDi: true, hoi: bac(10, 7), mana: 35, tung: 0.03, xa: 4, thu: 0.04, di: 0 },
      s4: { kieu: 'lienChau', ten: 'Liên Châu', phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.2, giay: 5, phu: [0.55, 0.7, 0.85], dung: 0.2, st: [0, 0, 0], thu: 0.08, tuThan: true },
    },
  },
  tn: u => [{ n: Math.floor(u.nho.tang), max: DON.max, mau: laDay(u) ? '#ffd24a' : '#4ae0d0' }],
  dauDich(tr, u, d) { const G = d.nho?.peGhim; return G?.het > tr.t && G.n >= 1 ? [{ hinh: 'tenGhimP', so: Math.floor(G.n), tong: GHIM.du }] : []; },
  duocDanh: (tr, u) => !u.nho.tran || u.nho.tran.roi,
  dau(u) { Object.assign(u.nho, { tang: 0, tangHet: 0, tran: null, lien: 0, hangP: [] }); },
  banDanh(tr, u, g, d) { const h = g.khoa ? goc(u, d) : u.g, dich = g.khoa && !(d.tang > 0) ? d : null; tr.banTen(u, { loai: 'thuong', hinh: 'tenNo', huong: h, st: u.cs.smvl, dich, toc: u.gt.danh.tocDan, dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.12 }); phu(tr, u, u, h, u.cs.smvl, dich); banNoi(tr, u, { huong: h, dich, st: u.cs.smvl, toc: u.gt.danh.tocDan, dai: u.cs.tam + (g.khoa ? 5 : 0.5) }); },
  noi: {
    buoc(tr, u) {
      const n = u.nho, T = n.tran; noiDuoi(tr, u); if (laDay(u)) tr.tangTocDanh(u, 'peDay', DON.tocDanh, 0.05); if (n.lien > tr.t && !(u.vx || u.vz)) tr.tangTocDanh(u, 'lienChau', u.gt.chieu.s4.dung, 0.05); if (n.tang && tr.t > n.tangHet) { n.tang = 0; tr.bao('peMat', { u: u.ben }); } if (!T) return; const v = T.v, d = tr.dich(u), c = u.gt.chieu.s1;
      if (u.choang > 0 || u.bay || u.bat || tr.t >= T.het) return gapGia(tr, u);
      if (!T.roi && tr.t > T.an && (u.vx || u.vz) && !u.n.bienHoa) { if (!u.n.giaCo) return gapGia(tr, u); T.roi = true; T.het = Math.min(T.het, tr.t + 1.5); }
      if (!T.roi) { v.x = u.x; v.z = u.z; } const di = u.n.bienHoa && (u.vx || u.vz); if ((T.hoi -= DT) > 0 || d.mau <= 0 || d.vang > 0 || !tr.thay(u, d) || kc(v, d) - d.r > c.tam || tr.biChan(v, d)) return;
      T.hoi = c.nhip * 0.8 / Math.max(0.8, u.cs.tocDanh * tr.heDanh(u)) * (di ? 1.25 : 1) * (laDay(u) ? 2 : 1);                 // đủ tầng: mỗi loạt ba mũi nên hai loạt cách nhau gấp đôi, tính ra vẫn ra tên nhanh gấp 2,4 lần. Đồ tăng tốc đánh cũng làm nỏ bắn nhanh hơn
      const h = goc(v, d), st = tr.stChieu(u, 's1') * (u.n.xuyenPha ? 1.05 : 1); v.g = h; if (!T.roi && !u.gay) u.g = h; T.ban = tr.t;
      tr.banTen(u, { tu: v, loai: 's1', hinh: 'tenNo', huong: h, st, dich: d, toc: 26, dai: 9, rong: 0.12, boGiap: u.n.xuyenPha ? 0.3 : 0, khiTrung: (t, _, d2) => { ghimTen(t, u, d2, 1); if (u.n.giSet && d2.cham?.length < 4) t.lamCham(d2, 0.25, 0.8); } }); phu(tr, u, v, h, st, d); banNoi(tr, u, { no: true, huong: h, dich: d, st, toc: 26, dai: 9 });
    },
    nhan(tr, u, d, { phu: p }) { return p ? 1 : 1 + u.gt.noiTai.moi * Math.floor(u.nho.tang); },
    trungDanh(tr, u, d) { tangD(u, tr); ghimTen(tr, u, d, 1); }, trungChieu(tr, u, d, k) { tangD(u, tr, k === 's1' ? 0.5 : 1); },
  },
  kieu: {
    tranNo(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho; if (n.tran) gapGia(tr, u); const v = tr.themVat({ loai: 'giaNo', u: u.ben, x: u.x, z: u.z, r: 0.3, g: u.g, tamR: c.tam, dat: false });
      n.tran = { v, hoi: 0.05, het: tr.t + c.giay, an: tr.t + 0.35, roi: false }; tr.bao('peCam', { u: u.ben, r: c.tam, giay: c.giay }); tr.thuChieu(u, g);
    },
    mocDap(tr, u, g) {
      const c = g.c, he = g.lai ? 0.5 : 1; if (hetDa(g)) {
        g.pha = 'cho'; g.t = 0; tr.banTen(u, { loai: 's2', hinh: 'mocCap', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's2') * 0.4 * he, khiHet: (t, _, d, p) => { if (!p.trung) g.truot = true; }, khiTrung(t, _, d) {
          if (d.mau <= 0 || t.mien(d)) { g.truot = true; return; } if (u.n.luoiDien) { t.troiChan(d, 1.2); t.bao('peLuoi', { u: u.ben, x: d.x, z: d.z }); g.truot = true; return; }
          const luot = u.n.capDien && ['lao', 'nhay', 'truot'].includes(d.gay?.pha); t.bao('peMoc', { u: u.ben, x: d.x, z: d.z }); t.choang(d, luot ? 1.1 : c.choang); if (keoVe(t, u, d)) g.keo = t.t + 0.26; else if (kc(u, d) < 2.2) g.keo = t.t + 0.05; else g.truot = true; } });
      }
      if (g.pha !== 'cho') return; if (g.truot || g.t > 1.1) { mocLai(tr, u, g); return tr.thuChieu(u, g); } if (!g.keo || tr.t < g.keo) return; const d = tr.dich(u);
      if (d.mau > 0 && !(d.vang > 0) && kc(u, d) < 2.6) { u.g = goc(u, d); tr.bao('peDap', { u: u.ben, huong: u.g, x: d.x, z: d.z }); tr.gay(u, d, 's2', u.g, 0.6 * he); tr.day(d, u.g, c.day, u); } mocLai(tr, u, g); tr.thuChieu(u, g);
    },
    luotTran(tr, u, g, y) {
      const n = u.nho; if (hetDa(g)) { g.pha = 'truot'; g.t = 0; g.h = huongLuot(u, y); tr.bao('peLuot', { u: u.ben, huong: g.h, x: u.x, z: u.z }); if (u.n.droneP) tr.themVat({ loai: 'droneP', u: u.ben, x: u.x, z: u.z, r: 0.2, song: 3, dat: false, buoc(t, v) { v.x = u.x + Math.sin(v.t * 2.6) * 0.8; v.z = u.z + Math.cos(v.t * 2.6) * 0.8; if (t.phaDan(u, { x: u.x, z: u.z, r: 2.3 })) v.ban = t.t; } }); }
      if (n.tran) n.tran.an = tr.t + 0.3; if (g.pha === 'truot' && truot(tr, u, g, g.h, g.c.xa, 0.22)) tr.thuChieu(u, g);
    },
    lienChau(tr, u, g) { if (!hetDa(g)) return; u.nho.lien = tr.t + g.c.giay; u.no = g.c.giay; u.hoi.danh = 0; tr.bao('peLien', { u: u.ben, giay: g.c.giay }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'boDemP', ten: 'Bộ Đếm', mota: 'Dồn Dập giữ tầng 4s thay vì 2.5s' }, { id: 'tamBanP', ten: 'Tầm Bắn', mota: '+0.6 tầm, cả trận địa', ap(u) { u.cs.tam += 0.6; u.gt.chieu.s1.tam += 0.6; } }, { id: 'lachTran', ten: 'Lách Trận', mota: 'S3 hồi nhanh hơn 1.5s', ap(u) { const c = u.gt.chieu.s3; c.hoi = c.hoi.map(x => x - 1.5); } }],
    6: [{ id: 'capDien', ten: 'Cáp Điện', mota: 'S2 trúng kẻ đang lướt thì choáng 1.1s' }, { id: 'giaCo', ten: 'Gia Cố', mota: 'Rời trận địa, nỏ vẫn tự bắn thêm 1.5s' }, { id: 'giSet', ten: 'Gỉ Sét', mota: 'Tên của trận địa làm chậm 25%' }],
    9: [{ id: 'bungNo', ten: 'Bùng Nổ', mota: 'Kết thúc S1 bắn pháo nón, đẩy 2 đv' }, { id: 'luoiDien', ten: 'Lưới Điện', mota: 'S2 không kéo mà trói 1.2s' }, { id: 'mocKep', ten: 'Móc Kép', mota: 'S2 dùng được 2 lần trong 4s, lần hai 50%' }],
    12: [{ id: 'droneP', ten: 'Drone', mota: 'S3 thả drone 3s bắn hạ đạn quanh mình' }, { id: 'xuyenPha', ten: 'Xuyên Phá', mota: 'Tên của trận địa bỏ qua 30% giáp' }, { id: 'bienHoa', ten: 'Biến Hóa', mota: 'S1 không dừng khi đi, bắn chậm hơn 25%' }],
  },
  lenh: { ten: 'Cắm nỏ!', hinh: '🏹', chieu: 's1', mota: 'Dựng trận địa ngay' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [2, 1], 9: [0, 1], 12: [1, 2] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => o.u.nho.tran && !o.u.nho.tran.roi ? 5 : 5.3,
    dungYen: o => { const T = o.u.nho.tran; return T && !T.roi && !o.ban && o.k < 7.6 && o.nhin && !(o.sat && o.k < 1.9 && o.u.hoi.s2 > 0.5) && anToan(o.tran, o.u); },
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, T = n.tran && !n.tran.roi, lon = o.sat && k < 3;
      if ((co('s2') || o.lai('s2')) && o.nhin && k < 6 && (lon || o.ketD || o.tuongD < 3.4 || (k < 4.2 && o.sat) || xaTuong(tran, d, o.h, 4) < 3.4)) return 's2';
      if (co('s4') && !o.rinh && T && o.nhin && k < 7) return 's4';
      if (co('s3') && ((lon && u.hoi.s2 > 0.3) || (T && (k > 7.6 || !o.nhin)))) { o.y.ngamDat = k > 7.6 || !o.nhin ? o.h + (o.nhin ? 0 : 0.5 * o.m.vong) : huongThoat(tran, u, d, 4); return 's3'; }
      if (co('s1') && !n.tran && k < 6.6 && o.nhin && (n.tang >= 3 || o.ketD || o.m.cho > 3) && !(lon && u.hoi.s2 > 0 && u.hoi.s3 > 0) && anToan(tran, u)) { o.m.cho = 0; return 's1'; } return null;
    },
  }),
};
/** Nhánh Móc Kép: mở cửa dùng lần hai */
function mocLai(tr, u, g) { if (u.n.mocKep && !g.lai) tr.moLai(u, 's2', 4, { ...g.c }); }
