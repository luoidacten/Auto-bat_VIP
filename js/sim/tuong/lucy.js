// LUCY, Bóng Tiên. Luật theo DOT_18.md mục 2. Nấp, hiện ra đánh một đòn chí mạng rồi nhảy đi; mỗi đòn thường là một cú nhún.
// Né gồm hai lớp: Né theo tỉ lệ (chỉ đòn thường, móc `neDanh`) rồi tới lượt né 10 giây (dùng chung với Elara, `noiTai.neHoi`, móc `ne`).
// Hai mức tàng hình: Ẩn Nấp (vào tầm đánh thường là thấy, thêm 1,7 đv nữa là thấy "?") và tàng hình thật (không ai thấy, trừ chiêu soi).
import { goc, kc, diem, lechGoc } from '../toan.js';
import { hetDa, bac, phongToi, luotQua, hien, diemNgam, nguyDoan, satTuong, ganTuong, trongSan } from '../chieuchung.js';
import { nghiChung, huongThoat, dangRaChieu, anToan } from '../maychung.js';
import { DT } from '../data.js';

const CH = { tam: 6, hoi: 3, giu: 5, day: 1, lui: 3 }, HOI = 1.7, CUNG = 7.6, laTuong = d => !!d?.nho && !!d.cs && d.ben !== undefined, hang = (u, k) => Math.max(0, u.capC[k] - 1);
/** Ngụy Trang: địch vào trong tầm này là thấy (lời người dùng 29/12/2026: bằng tầm đánh thường, có Hơi Thở Lá thì hụt đi một chút) */
export const tamLoL = u => (u.nho.lcGoc || u.cs.tam) - (u.n.hoiThoLa ? 1.2 : 0);
/** Tỉ lệ né đòn thường: 5% + 0,2% mỗi 1% chí mạng + 1% mỗi 0,1 tốc chạy trên 3,65 (tính cả tăng tốc tạm thời) */
export const tiLeNe = (tr, u) => Math.min(u.n.muaTen ? 0.5 : 0.35, 0.05 + 0.2 * u.cs.chiMang + 0.1 * Math.max(0, tr.tocChay(u, 0, 0) - 3.65));
export const trongCung = u => !!u.nho.lcS4;
const conCH = (tr, u) => !u.nho.lcS4 && (u.nho.lcCHn || (tr.t >= (u.nho.lcCH || 0) && u.capC.s2 > 0)) && (u.nho.lcCHn || u.nho.lcRoi > tr.t || u.tang > 0);
const CUONG = { kieu: 'cuongHoaL', ten: 'Đòn Cường Hóa', thu: 0.1, di: 0, tuThan: true, tam: 4 };
function an(tr, u, t, that) {
  const n = u.nho; if (u.loLuc > tr.t) return false; const moi = !(u.tang > 0); if (that) n.lcThat = tr.t + t; u.tangGan = n.lcThat > tr.t ? 0.01 : tamLoL(u); if (!moi) { u.tang = Math.max(u.tang, t); return true; }
  tr.anThan(u, t); if (!(u.tang > 0)) return false; n.lcTu = tr.t; tr.bao('lcAn', { u: u.ben, x: u.x, z: u.z, that: !!that }); return true;
}
/** Thêm Dấu Tên lên d, đủ thì nổ */
function themDau(tr, u, d, so) {
  if (!laTuong(d) || d.mau <= 0 || !(u.capC.s1 > 0)) return; const D = d.nho.lcDau?.het > tr.t ? d.nho.lcDau : d.nho.lcDau = { n: 0 }, du = u.n.dongMauCT ? 4 : 5; D.n += so; D.het = tr.t + 5; tr.bao('lcDau', { u: u.ben, d: d.ben, so: D.n });
  if (D.n >= du) { d.nho.lcDau = null; tr.bao('lcNo', { u: u.ben, d: d.ben, x: d.x, z: d.z }); tr.satThuong(u, d, bac(0.05, 0.09)[hang(u, 's1')] * d.mauMax, 'vl', { chieu: 's1' }); }
}
const biCham = u => Math.max(0, ...u.cham.map(o => o.m));
function nhun(tr, u) {
  const n = u.nho, y = n.lcY; if (!y || Math.hypot(y.mx || 0, y.mz || 0) < 0.3 || u.troi > 0 || biCham(u) >= 0.6) return; const h = Math.atan2(y.mx, y.mz), dai = Math.min(2.4, 1.7 * Math.max(1, tr.tocChay(u, y.mx, y.mz) / 3.65)) * (u.n.daGio ? 1.25 : 1); n.lcNhun = { h, con: dai }; tr.bao('lcNhun', { u: u.ben, huong: h, dai });
}
/** Vừa né xong: đòn kế bắn bằng cung dài */
function vuaNe(tr, u, tu) {
  const n = u.nho; n.lcPhan = tr.t + 4; tr.bao('lcNe', { u: u.ben, x: u.x, z: u.z, huong: tu ? goc(tu, u) : u.g }); if (u.n.tienTriL) tr.hoiMau(u, 0.04 * u.mauMax, 'chieu'); if (u.n.muaTen) for (const k of ['s1', 's2', 's3', 's4', 'p']) tr.bot(u, k, 1);
}
/** Lao dao tới d. Gọi thay cho một đòn thường */
function laoDao(tr, u, d) { const n = u.nho; n.lcRoi = 0; n.lcCHn = false; n.lcCH = tr.t + (u.n.daoLanhL ? 2 : CH.hoi); u.gay = { ten: 's2', c: CUONG, t: 0, pha: 'lao', muc: d, xa: 0, lcH: goc(u, d) }; tr.bao('lcLao', { u: u.ben, d: d.ben, huong: goc(u, d) }); }
const danhDau = (tr, u, d, nua) => { const S = u.nho.lcS4; if (!S || S.d !== null || !laTuong(d) || d.mau <= 0) return; S.d = d.ben; S.nua = nua; tr.bao('lcMoi', { u: u.ben, d: d.ben, giay: S.het - tr.t }); };
const ghiKT = (u, d) => { const S = u.nho.lcS4; return S && S.d === d.ben ? S.ghi * [0.35, 0.45, 0.55][hang(u, 's4')] : 0; };

export default {
  id: 'lucy', banDanhRieng: true,
  tap: [{ ten: 'Ẩn Nấp', hinh: '🍃', lam(tr, u) { u.nho.lcDen = tr.t + 4; an(tr, u, 4); }, dang: u => u.tang > 0 }, { ten: 'Vừa né xong', hinh: '🎐', lam: (tr, u) => vuaNe(tr, u, tr.dich(u)), dang: u => u.nho.lcPhan > 0 && !!u.nho.lcPhanDang }],
  so: {
    ten: 'Lucy', mau: 0xc7e85a, mauChu: '#d8f27a',
    chiso: { mau: [1430, 160], smvl: [60, 3.3], giap: [26, 3.6], khang: [30, 1.6], tocDanh: [0.74, 3], tocChay: 3.65, tam: 5.5, mana: [310, 38] },
    danh: { tung: 0.16, thu: 0.2, xa: true, tocDan: 21 }, noiTai: { ten: 'Bóng Hình Tinh Linh', neHoi: 10 }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'tinhLinhTien', ten: 'Tinh Linh Tiễn', phim: 'Q', loai: 'vl', hoi: bac(10, 7), mana: 40, tung: 0.2, dai: 9, toc: 22, rong: 0.2, st: bac(60, 180), smvl: 0.65, cham: 0.35, chamGiay: 1.5, cam: 1, thu: 0.1, di: 0.5 },
      s2: { kieu: 'anNapL', ten: 'Ẩn Nấp', phim: 'E', loai: 'vl', giuTang: true, hoi: bac(14, 10), mana: 45, tung: 0.1, giay: 1.5, tuThan: true, thu: 0.05, di: 1 },
      s3: { kieu: 'kyThuatL', ten: 'Kỹ Thuật', phim: 'F', loai: 'vl', luotDi: true, giuTang: true, hoi: bac(15, 11), mana: 50, tung: 0.12, xa: 6.5, an: 1, gan: 3, thu: 0.05 },
      p: { kieu: 'buocLaL', ten: 'Bước Lá', phim: 'Shift', loai: 'vl', luotDi: true, hoi: [8], mana: 20, tung: 0.08, dai: 4, toc: 26, rong: 0.55, st0: 35, stCap: 7, smvl: 0.5, nhanh: 0.25, thu: 0.06 },
      s4: { kieu: 'camQuanL', ten: 'Cảm Quan Tinh Linh', phim: 'R', loai: 'vl', hoi: [100, 85, 70], mana: 100, tung: 0.24, dai: 7.5, toc: 34, rong: 0.6, st: [100, 150, 200], smvl: 0.6, giay: [6, 8, 10], nhanh: [0.25, 0.35, 0.45], thu: 0.08 },
    },
  },
  tn(u) { return u.nho.lcTL === undefined ? [] : [{ chu: String(Math.round(u.nho.lcTL * 100)), mau: u.nho.lcPhanDang ? '#5fe8ff' : '#7f9a52' }]; },
  dauDich(tr, u, d) { const r = []; if (d.nho?.lcDau?.het > tr.t) r.push({ hinh: 'dauTenL', so: d.nho.lcDau.n, tong: u.n.dongMauCT ? 4 : 5 }); if (u.nho.lcS4?.d === d.ben) r.push({ hinh: 'danhDauL' }); return r; },
  dau(u) { Object.assign(u.nho, { lcRoi: 0, lcCH: 0, lcCHn: false, lcDen: 0, lcLo: 0, lcHien: 0, lcHL: u.hienLuc || 0, lcAnT: false, lcYen: 0, lcDanh: -9, lcPhan: 0, lcThay: 0, lcThat: 0, lcS4: null, lcNhun: null, lcTam: 0, lcHoiT: 0, lcCho: null, lcBi: false, lcGay: 0, lcTL: 0.05, lcTu: 0 }); if (u.n.khoBat) u.gt.noiTai.neHoi = 7; if (u.n.noCang) { u.cs.tam += 0.4; } u.nho.lcGoc = u.cs.tam; },
  ep(tr, u, y) { u.nho.lcY = y; },
  /** Máy tìm Lucy: đi tới chỗ dấu "?" vừa hiện, không thì chỗ cuối cùng còn thấy */
  timDau(tr, u) { return u.nho.lcCho; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, T = tr.t; if (n.lcRoi === undefined || u.mau <= 0) return; const ds = tr.dichs(u).filter(d => d.mau > 0), g = u.gay; if (g?.ten === 'danh' && !g.lcD) { g.lcD = true; g.dem = n.lcS4 || n.lcPhan > T ? 2 : (n.lcDem = ((n.lcDem || 0) + 1) % 2); }      // phần hình chọn dáng bắn theo số này
      for (const o of u.nhanh) if (!o.lc) { o.lc = true; if (o.m > 0) o.m *= 1.25; }                          // Chân Gió
      n.lcTL = tiLeNe(tr, u); n.lcPhanDang = n.lcPhan > T;
      const gayRa = u.gayRa > n.lcGay + 0.01; n.lcGay = u.gayRa; if (gayRa || n.lcBi) n.lcDanh = T; if (ds.some(d => tr.thay(d, u) && !tr.biChan(d, u))) { n.lcThay = T; if (!(u.tang > 0)) n.lcCho = { x: u.x, z: u.z }; }
      n.lcYen = Math.hypot(u.vx || 0, u.vz || 0) < 0.2 && !g && !n.lcNhun ? n.lcYen + DT : 0;
      // nhún theo đà
      if (n.lcNhun) { const N = n.lcNhun, s = Math.min(N.con, 8.5 * DT); if (u.choang > 0 || u.bay || u.troi > 0) n.lcNhun = null; else { const v = tr.nhich(u, Math.sin(N.h) * s, Math.cos(N.h) * s); N.con -= s; if (N.con <= 1e-6 || (v && v.nx * Math.sin(N.h) + v.nz * Math.cos(N.h) < -0.7)) n.lcNhun = null; } }
      // chiêu cuối: thấy cả sân, hết giờ thì Kết Tích tự bắn
      const S = n.lcS4; if (S) {
        if (tr.suong) tr.suong.sang[u.phe] = T + 0.05; for (const d of ds) { d.loRo = T + 0.05; if (d.tang > 0) tr.soi(d, 0.05); } if (S.d !== null && tr.tuong[S.d].mau <= 0) { S.d = null; S.ghi = 0; }
        if (T >= S.het && g?.c?.kieu !== 'ketTichL' && !(u.choang > 0) && !u.bay && tr.daRa(u)) { const L = u.lai.s4, m = S.d !== null ? tr.tuong[S.d] : null; if (m && L) tr.batDauLai(u, 's4', L, { ngam: goc(u, m) }); else { n.lcS4 = null; delete u.lai.s4; tr.bao('lcHet', { u: u.ben }); } }
      }
      // ẩn nấp: giữ, mất, tự vào
      const bui = !!tr.trongBui(u), sat = bui || satTuong(tr, u, 1);
      if (n.lcBi && u.tang > 0 && !(n.lcThat > T)) { n.lcVi = true; tr.hienHinh(u); n.lcLo = T + 0.5; } n.lcBi = false;
      if (u.hienLuc !== n.lcHL) { n.lcHL = u.hienLuc; n.lcHien = T; if (!n.lcVi) n.lcDen = 0; n.lcVi = false; }
      if (g?.ten === 'danh' || (g && g.ten === 's2' && g.c === CUONG)) { n.lcDen = 0; n.lcHien = T; }
      if (n.lcDen > T && sat) n.lcDen = Math.max(n.lcDen, T + 0.12);
      const roi = T - n.lcHien >= 1.5, tuAn = u.capC.s2 > 0 && !S && roi && !(u.choang > 0) && (n.lcYen >= 1.5 || bui || (T - n.lcDanh >= 4 && T > 4)); if (tuAn && n.lcDen <= T + 0.12) n.lcDen = u.tang > 0 ? T + 0.12 : T + 1.5;
      if (n.lcDen > T && T >= n.lcLo && (!g || g.pha === 'thu' || g.c?.giuTang)) { if (u.tang > 0) u.tang = Math.max(u.tang, n.lcDen - T); else an(tr, u, n.lcDen - T); }
      u.tangGan = n.lcThat > T ? 0.01 : tamLoL(u); if (u.tang > 0 && u.n.nheChan) u.nhanh.push({ m: 0.15 * 1.25, t: 0.01, lc: true });
      // Rời Bóng: vừa thoát khỏi chỗ tối
      const toi = u.tang > 0 || (bui && T - n.lcThay > 0.3); if (n.lcAnT && !toi && u.capC.s2 > 0) { n.lcRoi = T + CH.giu; tr.tangTocDanh(u, 'lcRoi', bac(0.3, 0.5)[hang(u, 's2')], 3); tr.bao('lcRoi', { u: u.ben }); } n.lcAnT = toi;
      if (u.tang > 0 && !(n.lcThat > T) && T >= n.lcHoiT) { const gan = ds.some(d => kc(d, u) < tamLoL(u) + HOI); if (gan) { n.lcHoiT = T + 0.9; const a = tr.rnd() * 6.2832, p = trongSan(tr, diem(u, a, 0.4 + tr.rnd() * 0.9)); n.lcCho = p; tr.bao('lcHoi', { u: u.ben, x: p.x, z: p.z }); } }
      u.cs.tam = S ? CUNG + (n.lcPhan > T ? 1.5 : 0) : conCH(tr, u) ? Math.max(CH.tam, n.lcGoc) : n.lcGoc + (n.lcPhan > T ? 1.5 : 0);
    },
    /** Né theo tỉ lệ, xét trước lượt né 10 giây */
    neDanh(tr, u, tu) { if (tr.rnd() >= tiLeNe(tr, u)) return false; vuaNe(tr, u, tu); return true; },
    ne(tr, u, tu) { vuaNe(tr, u, tu); },
    biTrung(tr, u, tu, ca, chieu) { if (tu && ca > 0 && tu.phe !== u.phe && !['dot', 'lua', 'vo'].includes(chieu)) u.nho.lcBi = true; },
    trungDanh(tr, u, d) { if (u.nho.lcDangCH) return; if (laTuong(d)) { if (u.nho.lcS4) danhDau(tr, u, d, true); themDau(tr, u, d, 1); } },
    daGay(tr, u, d, ca) { const S = u.nho.lcS4; if (S && S.d === d.ben && !S.xong) { S.ghi += ca * (S.nua ? 0.5 : 1); if (d.mau <= 0 && u.n.khongCoAi) u.hoi.s3 = 0; } if (d.mau <= 0 && laTuong(d) && u.n.khongCoAi) u.hoi.s3 = 0; },
  },
  banDanh(tr, u, g, d) {
    const n = u.nho, h = g.khoa ? goc(u, d) : u.g; if (g.khoa && laTuong(d) && conCH(tr, u) && kc(u, d) - d.r <= CH.tam + 0.6 && !(u.troi > 0)) { laoDao(tr, u, d); return; }
    const chi = n.lcRoi > tr.t, phan = n.lcPhan > tr.t, cung = !!n.lcS4 || phan, phep = phan ? (25 + 5 * u.cap + 0.35 * u.cs.smvl) * (u.gt.can ? u.gt.can[1] : 1) : 0; if (chi) n.lcRoi = 0; n.lcPhan = 0;
    tr.banTen(u, { loai: 'thuong', hinh: phan ? 'tenPhanL' : cung ? 'tenCungL' : 'tenNoL', huong: h, st: u.cs.smvl, dich: g.khoa && !(d.tang > 0) ? d : null, toc: cung ? 28 : u.gt.danh.tocDan, dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.12, o: { chi, sau: (t, a, e, ca, c) => { if (phep && e.mau > 0) { t.satThuong(a, e, phep * (c ? a.cs.satChi : 1), 'phep', { chieu: 'donPhep', chi: !!c, huong: h }); t.bao('lcPhanTrung', { x: e.x, z: e.z }); } } } });
    tr.bao('lcBan', { u: u.ben, huong: h, cung, phan, chi }); nhun(tr, u);
  },
  kieu: {
    /** Đòn Cường Hóa: lao dao, đạp địch, lộn ngược ra sau rồi biến mất */
    cuongHoaL(tr, u, g) {
      const n = u.nho, d = g.muc; if (g.pha === 'lao') {
        const r = phongToi(tr, u, g, d, 26, 0.35); if (r === null) { n.lcCH = Math.min(n.lcCH, tr.t + 1); return tr.thuChieu(u, g); } if (!r) return;
        const h = goc(u, d); n.lcDangCH = true; tr.trungDanh(u, d, u.cs.smvl + 30 + 6 * u.cap, h, { chi: true }); n.lcDangCH = false; tr.bao('lcDam', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: h }); if (d.mau > 0 && !d.loai) tr.day(d, h, CH.day, u); g.pha = 'lui'; g.t = 0; g.di = 0; g.h = h + Math.PI; return;
      }
      if (g.pha !== 'lui') return; const s = Math.min(CH.lui - g.di, 13 * DT); g.di += s; u.xuyen = true; u.vuot = tr.t + 0.03; u.cao = Math.sin(Math.PI * g.di / CH.lui) * 0.9; const v = tr.nhich(u, Math.sin(g.h) * s, Math.cos(g.h) * s);
      if (g.di >= CH.lui - 1e-6 || (v && v.nx * Math.sin(g.h) + v.nz * Math.cos(g.h) < -0.7)) { u.cao = 0; u.xuyen = false; tr.thuChieu(u, g); an(tr, u, 1, true); n.lcDen = 0; }
    },
    tinhLinhTien(tr, u, g) {
      const n = u.nho; g.lcKhuat ??= tr.t - n.lcThay >= 1; if (!hetDa(g)) return; const c = g.c, khuat = g.lcKhuat, st = tr.stChieu(u, 's1'); nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(u.g) * c.dai, u.z + Math.cos(u.g) * c.dai], 0.35, 0.4, 1.2);
      tr.banTen(u, { loai: 's1', chieu: 's1', hinh: khuat ? 'tinhTienS' : 'tinhTien', huong: u.g, toc: c.toc, dai: c.dai, rong: c.rong, st, khiTrung: (t, a, d) => { if (t.mien(d)) return; t.lamCham(d, c.cham, c.chamGiay); if (khuat) { t.choang(d, 1.2); if (a.n.khongCoAi) a.hoi.s3 = 0; } else t.camLang(d, c.cam); if (a.n.tenBac) themDau(t, a, d, 2); t.bao('lcTrung', { u: a.ben, d: d.ben, x: d.x, z: d.z, khuat }); } }); tr.bao('lcTien', { u: u.ben, huong: u.g, khuat }); tr.thuChieu(u, g);
    },
    anNapL(tr, u, g) { if (!hetDa(g)) return; const n = u.nho; n.lcLo = 0; n.lcDen = tr.t + g.c.giay; an(tr, u, g.c.giay); tr.bao('lcNap', { u: u.ben }); tr.thuChieu(u, g); },
    kyThuatL(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), x = u.x, z = u.z; hien(tr, u, p.x, p.z); tr.vuaLuot(u); an(tr, u, c.an, true); const n = u.nho; if (u.capC.s2 > 0 && tr.dichs(u).some(d => d.mau > 0 && kc(u, d) - d.r <= c.gan)) { n.lcCHn = true; n.lcRoi = tr.t + CH.giu; } tr.bao('lcDich', { u: u.ben, x, z, x1: u.x, z1: u.z, san: n.lcCHn }); u.hoi.danh = Math.min(u.hoi.danh, 0.1); tr.thuChieu(u, g);
    },
    buocLaL(tr, u, g) {
      const c = g.c; g.lcAn ??= u.tang > 0; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('lcBuoc', { u: u.ben, huong: u.g, dai: c.dai, an: g.lcAn }); } if (g.pha !== 'lao') return;
      if (!luotQua(tr, u, g, { ...c }, d => { const chi = g.lcAn || (u.cs.chiMang > 0 && tr.rnd() < u.cs.chiMang), ca = tr.satThuong(u, d, tr.stChieu(u, 'p') * (chi ? u.cs.satChi : 1), 'vl', { chieu: 'p', chi, huong: u.g }); if (ca) { tr.bao('lcCat', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: u.g, chi: g.lcAn }); if (laTuong(d)) g.lcTrung = true; } })) return;
      if (g.lcTrung && u.tang > 0) tr.hienHinh(u); u.nhanh.push({ m: c.nhanh, t: 2 }); tr.thuChieu(u, g);
    },
    camQuanL(tr, u, g) {
      const c = g.c, n = u.nho, i = hang(u, 's4'); if (hetDa(g)) { const giay = c.giay[i]; n.lcS4 = { het: tr.t + giay, giay, d: null, ghi: 0, nua: false }; n.lcDen = 0; u.nhanh.push({ m: c.nhanh[i], t: giay }); g.pha = 'lao'; g.t = 0; nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(u.g) * c.dai, u.z + Math.cos(u.g) * c.dai], 0.8, 0.25, 1.6); tr.bao('lcMo', { u: u.ben, huong: u.g, dai: c.dai, giay }); }
      if (g.pha !== 'lao') return; if (!luotQua(tr, u, g, { ...c }, d => { if (tr.gay(u, d, 's4', u.g)) { tr.bao('lcCat', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: u.g, chi: true }); danhDau(tr, u, d, false); } })) return;
      if (u.tang > 0) tr.hienHinh(u); u.no = Math.max(u.no || 0, c.giay[i]); tr.moLai(u, 's4', c.giay[i] + 3, { kieu: 'ketTichL', ten: 'Kết Tích', tung: 0.3, thu: 0.2, di: 0, tuDo: true, tuThan: true }); tr.thuChieu(u, g);
    },
    /** Kết Tích: bật lùi rồi bắn trả mọi sát thương đã ghi */
    ketTichL(tr, u, g, y, d) {
      const n = u.nho, S = n.lcS4; if (!S) { u.gay = null; return; } if (!g.lcB) { g.lcB = true; S.xong = true; const m = S.d !== null ? tr.tuong[S.d] : d; g.h = y.ngam ?? (m.mau > 0 ? goc(u, m) : u.g); u.g = g.h; g.di = 0; tr.bao('lcLui', { u: u.ben, huong: g.h }); nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(g.h) * 20, u.z + Math.cos(g.h) * 20], 0.7, g.c.tung + 0.3, 2.4); }
      if (g.pha === 'tung') { const s = Math.min(3 - g.di, 12 * DT); if (s > 0) { g.di += s; u.vuot = tr.t + 0.03; u.cao = Math.sin(Math.PI * Math.min(1, g.t / g.c.tung)) * 1.2; tr.nhich(u, -Math.sin(g.h) * s, -Math.cos(g.h) * s); } u.g = g.h; }
      if (!hetDa(g)) return; u.cao = 0; const i = hang(u, 's4'), can = u.gt.can ? u.gt.can[1] : 1, st = [150, 225, 300][i] + 0.7 * u.cs.smvl, moi = S.d, ghi = moi !== null ? S.ghi * [0.35, 0.45, 0.55][i] / can : 0, h = g.h;
      const ban = (t, he, hinh, x, z) => t.banTen(u, { tu: { x, z }, loai: 's4', chieu: 's4', hinh, huong: h, toc: 34, dai: 45, rong: 0.35, st: 0, xuyen: true, xuyenCot: true, khiTrung: (t2, a, e) => { if (t2.satThuong(a, e, (st + (e.ben === moi ? ghi : 0)) * he, 'vl', { chieu: 's4', huong: h })) t2.bao('lcTra', { u: a.ben, d: e.ben, x: e.x, z: e.z, moi: e.ben === moi, ghi: Math.round(ghi) }); } });
      ban(tr, 1, 'ketTichT', u.x, u.z); tr.bao('lcKet', { u: u.ben, huong: h, x: u.x, z: u.z, ghi: Math.round(ghi * can), hai: !!u.n.haiTheHe }); if (u.n.haiTheHe) { const p = diem(u, h + 1.9, 1.1); tr.themVat({ loai: 'bongElara', u: u.ben, x: p.x, z: p.z, huong: h, song: 0.55, dat: false, buoc(t, v) { if (!v.ban && t.t > (v.t0 ??= t.t) + 0.25) { v.ban = true; ban(t, 0.4, 'ketTichT', p.x, p.z); } } }); }
      n.lcS4 = null; u.no = Math.min(u.no || 0, 0.6); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'noCang', ten: 'Nỏ Căng', mota: 'Tầm nỏ 5.5→5.9' }, { id: 'nheChan', ten: 'Nhẹ Chân', mota: 'Tàng hình thì +15% tốc chạy' }, { id: 'daGio', ten: 'Đà Gió', mota: 'Nhún xa hơn 25%' }],
    6: [{ id: 'tenBac', ten: 'Mũi Tên Bạc', mota: 'S1 trúng tính luôn 2 Dấu Tên' }, { id: 'hoiThoLa', ten: 'Hơi Thở Lá', mota: 'Địch phải vào gần hơn tầm nỏ 1.2 đv mới thấy' }, { id: 'tienTriL', ten: 'Tiên Tri', mota: 'Né xong hồi 4% máu tối đa' }],
    9: [{ id: 'dongMauCT', ten: 'Dòng Máu Cung Thủ', mota: 'Dấu Tên cần 4 thay vì 5' }, { id: 'daoLanhL', ten: 'Dao Lạnh', mota: 'Đòn Cường Hóa hồi 3→2s' }, { id: 'khoBat', ten: 'Khó Bắt', mota: 'Lượt né 10→7s' }],
    12: [{ id: 'haiTheHe', ten: 'Hai Thế Hệ', mota: 'Kết Tích bắn thêm mũi thứ hai của bóng Elara, 40% sát thương' }, { id: 'khongCoAi', ten: 'Không Có Ai Ở Đây', mota: 'Hạ gục hoặc trúng S1 choáng thì hồi lại S3' }, { id: 'muaTen', ten: 'Múa Trong Mưa Đạn', mota: 'Trần Né 35→50%, mỗi lần né giảm 1s hồi mọi chiêu' }],
  },
  lenh: { ten: 'Rừng ơi!', hinh: '🍃', chieu: 's4', mota: 'Mở Cảm Quan Tinh Linh, hoặc bắn Kết Tích khi đang mở' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 1, 2], 6: [0, 1, 2], 9: [0, 1, 2], 12: [0, 1, 2] } },
  /** Gặp Lucy đang bấm Kết Tích: bước ngang khỏi đường tên */
  gap(tran, u, d, m, y) { if (u.gay || d.gay?.c?.kieu !== 'ketTichL' || d.gay.pha !== 'tung') return; const h = goc(d, u), b = Math.sign(lechGoc(h, d.gay.h ?? h)) || 1; y.mx = Math.sin(h + b * 1.57); y.mz = Math.cos(h + b * 1.57); for (const k of ['p', 's2', 's3']) if (u.gt.chieu[k]?.luotDi && tran.dungDuoc(u, k)) { y.chieu = k; y.ngamDat = y.ngam = h + b * 1.57; return; } },
  nghi: nghiChung({
    vong: true, cuLy: o => o.u.nho.lcS4 ? (o.sat ? 6.8 : 6.2) : o.u.tang > 0 && conCH(o.tran, o.u) ? 4.8 : o.sat ? (o.mauU < 0.4 ? 5.7 : 5.1) : 4.7,
    toi(o) {
      const { u, d, k, h, m, tran } = o, n = u.nho; if (u.gay) return null;
      if (n.lcThat > tran.t) { const b = m.lcBen ??= m.vong || 1; return trongSan(tran, diem(d, h + Math.PI + b * 1.9, 3.6), 1); } if (m.lcBen) { m.lcBen = null; m.vong = -(m.vong || 1); }
      if (o.mauU < 0.3 && k < 4 && !o.ketD && u.hoi.danh > 0.2) return diem(u, huongThoat(tran, u, d, 5), 3);
      if (!n.lcS4 && tran.t < 7 && k > 8 && tran.t - n.lcDanh > 3 && anToan(tran, u)) { const w = ganTuong(tran, u); if (w && w.k < 5) return w.k < 0.8 ? { x: u.x, z: u.z } : { x: w.x + w.nx * 0.2, z: w.z + w.nz * 0.2 }; }
      return null;
    },
    khongDanh: o => { const { u, tran, k } = o, n = u.nho; if (!(u.tang > 0.12) || o.ketD || n.lcS4) return false; return !conCH(tran, u) && n.lcCH - tran.t < 1.4 && k > tamLoL(u); },
    chon(o) {
      const { u, d, k, h, mep, co, lai, tran, mauU, mauD, y } = o, n = u.nho, an2 = u.tang > 0, khuat = tran.t - n.lcThay >= 0.85, S = n.lcS4;
      if (lai('s4') && S && o.nhin | 1) { const st = (tran.stChieu(u, 's4') * 1.2 + ghiKT(u, d)) * 100 / (100 + Math.max(0, d.cs.giap)); if (S.d === d.ben && (st > d.mau * 0.95 || S.het - tran.t < 1 || (mep < 1.6 && o.sat && S.ghi > 0.12 * d.mauMax))) { y.ngamDat = h; return 's4'; } }
      if (co('s1') && o.nhin && mep < 8 && mep > 0.6 && !o.batTu && (khuat || dangRaChieu(o) || (!an2 && !S && u.hoi.s2 > 2.5) || (S && (d.nho?.lcDau?.n || 0) >= 2))) return 's1';
      if (co('s4') && !S && mep < 6.6 && o.nhin && !o.batTu && (o.ketD || mauD < 0.75 || mauU < 0.5) && !(an2 && conCH(tran, u) && mep < 4)) return 's4';
      if (co('p') && !S) { if (an2 && mep < 3.2 && !conCH(tran, u)) { y.ngamDat = h; return 'p'; } if (mauD < 0.25 && mep < 3.4) { y.ngamDat = h; return 'p'; } if (o.sat && k < 2 && !an2 && u.hoi.s3 > 0.5 && !o.ketD && (mauU < 0.6 || o.so < 0.3)) { y.ngamDat = huongThoat(tran, u, d, 4); return 'p'; } }
      if (co('s3') && !S) { if (mauU < 0.32 && k < 3.4 && o.sat) { y.ngamDat = huongThoat(tran, u, d, 6); y.xaDat = 6.5; return 's3'; } if ((mauD < 0.5 || o.ketD) && tran.t < n.lcCH - 0.6 && k < 8 && mauU > 0.35) { y.ngamDat = h; y.xaDat = Math.max(0.6, Math.min(6.5, k - 2.4)); return 's3'; } }
      if (co('s2') && !S && !an2 && n.lcRoi < tran.t && ((tran.t > n.lcCH - 1 && k < 7) || (mauU < 0.45 && k < 4))) return 's2';
      return null;
    },
  }),
};
