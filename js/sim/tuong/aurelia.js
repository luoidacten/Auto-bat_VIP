// AURELIA, ruy băng hỏa mai. Luật theo DOT_14.md mục 4. Mỗi chiêu cắm một khẩu súng, đánh thường thì súng bắn theo; phù thủy là Tiệc Trà Cô Đơn: búp bê nhỏ xíu buộc khách lại bằng một sợi dây.
import { DT } from '../data.js';
import { goc, kc, diem, kep } from '../toan.js';
import { hetDa, bac, noTron, hen, diemNgam, trongSan, truocCot, bayToi, huongLuot, nem, khuat, vungCham, baoVung } from '../chieuchung.js';
import { dongDoi } from '../dongdoi.js';
import { huongThoat, dangRaChieu } from '../maychung.js';
import { thieuNu, themOUe, danhXa, conLuot } from '../ngoc.js';
const sung = (tr, u) => tr.vat.filter(v => v.loai === 'hoaMai' && v.u === u.ben && !v.het), maxSung = u => u.n.thaoDien ? 8 : 5;
function datSung(tr, u, p = null) { const ds = sung(tr, u); if (ds.length >= maxSung(u)) ds[0].het = 'tan'; const n = u.nho.demSung = (u.nho.demSung + 1) % 6, h = u.g + [1.2, -1.2, 1.9, -1.9, 2.6, -2.6][n]; p = trongSan(tr, p || diem(u, h, 1.15), 0.4); tr.themVat({ loai: 'hoaMai', u: u.ben, x: p.x, z: p.z, g: u.g, r: 0.26, mauMax: 1, song: u.n.hangDai ? 20 : 12 }); }
/** Một khẩu bắn về phía d. dem: đếm viên cùng một loạt để viên sau còn 60% */
function vienSung(tr, u, tu, d, st, chieu, dem) {
  tr.bao('auSung', { u: u.ben, x: tu.x, z: tu.z, huong: goc(tu, d) }); tr.banTen(u, { tu, loai: 'danHM', hinh: 'danHM', huong: goc(tu, d), dich: d, toc: 21, dai: 9, rong: 0.16, st: 0, stVat: st, xuyenCot: true, khiTrung(t, _, e, p) { const n = dem ? dem[e.ben] = (dem[e.ben] || 0) + 1 : 1; if (t.satThuong(u, e, st * (n > 1 ? 0.6 : 1) * (u.n.buocChung && e.troi > 0 ? 1.15 : 1), 'phep', { chieu, huong: p.huong, ma: dem?.ma }) && dem && u.n.sungNang && n === 5) t.choang(e, 0.6); } });
}
const day = (tr, u) => tr.vat.find(v => v.loai === 'nutDay' && v.u === u.ben && !v.het), DAY = u => u.n.dayNgan ? { xa: 5, keo: 2 } : { xa: 6, keo: 1.5 }, thiNuCua = (tr, u) => tr.vat.filter(v => v.loai === 'thiNu' && v.u === u.ben && !v.het);
export default thieuNu({
  id: 'aurelia',
  tap: [{ ten: 'Đủ súng hoa mai', hinh: '🌼', lam(tr, u) { if (!u.dang) while (sung(tr, u).length < maxSung(u)) datSung(tr, u); } }],      // nút ở Đấu Tập ngoc: 35,
  so: {
    ten: 'Aurelia', mau: 0xffcf5a,
    chiso: { mau: [1400, 160], smvl: [54, 2.9], giap: [25, 3.6], khang: [31, 1.5], tocDanh: [0.66, 2.3], tocChay: 3.35, tam: 5.5, mana: [320, 40] },
    danh: { tung: 0.24, thu: 0.22, xa: true, tocDan: 22 }, noiTai: { ten: 'Hàng Súng' }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'ruyBang', ten: 'Ruy Băng Trói', phim: 'Q', loai: 'phep', hoi: bac(11, 8), mana: 50, tung: 0.18, dai: 7, rong: 0.24, tocDan: 16, st: bac(70, 190), smpt: 0.5, theoCap: { troi: bac(0.9, 1.2) }, thu: 0.18 },
      s2: { kieu: 'loatSung', ten: 'Loạt Đạn', phim: 'E', loai: 'phep', hoi: bac(9, 7), mana: 50, tung: 0.22, tamXa: 8, st: bac(45, 125), smpt: 0.25, thu: 0.2, tuThan: true, di: 0.4 },
      s3: { kieu: 'duRuyBang', ten: 'Đu Ruy Băng', phim: 'F', luotDi: true, hoi: bac(13, 10), mana: 45, tung: 0.06, dai: 5, st: bac(60, 180), smpt: 0.3, giay: 2, thu: 0.08, tuThan: true },
      s4: { kieu: 'phaoRuyBang', ten: 'Đại Pháo Ruy Băng', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 100, tung: 0.8, dai: 14, rong: 1, day: 3, st: [550, 825, 1100], smpt: 1.7, thu: 0.4, ne: true },
    },
  },
  tn: u => [{ n: u.nho.soSung || 0, max: maxSung(u), mau: '#ffcf5a' }],
  dau(u) { Object.assign(u.nho, { demSung: 0, soSung: 0, tra: 8, ken: false, vaoHiep: false, moiBa: false }); },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (!n.vaoHiep) { n.vaoHiep = true; if (u.n.hangDai && !u.vai) { datSung(tr, u); datSung(tr, u); } } const ds = sung(tr, u); n.soSung = ds.length; if (u.n.traChieu && (n.tra -= DT) <= 0) { n.tra = 8; themOUe(tr, u, -8); tr.hoiMau(u, 0.03 * u.mauMax); tr.bao('auTra', { u: u.ben }); }
      if (u.n.luoiRuy) for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !tr.mien(d)) for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) { const a = ds[i], b = ds[j], dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz; if (l > 25 || l < 0.1) continue; const s = kep(((d.x - a.x) * dx + (d.z - a.z) * dz) / l, 0, 1); if (Math.hypot(d.x - a.x - dx * s, d.z - a.z - dz * s) < d.r + 0.1) d.cham.push({ m: 0.4, t: 0.03 }); }
      if (u.n.kenRuyB && !n.ken && !n.dangHoa && u.mau > 0 && u.mau < 0.25 * u.mauMax && !u.bay && !u.bat) { n.ken = true; tr.giaiKC(u); u.gay = { ten: 'ken', c: { kieu: 'kenRuy', tung: 1.2, thu: 0.1, liLuc: true, tuThan: true, mana: 0 }, t: 0, pha: 'tung', xa: 0 }; u.mienST = 1.2; u.mienKC = 1.2; tr.bao('auKen', { u: u.ben, giay: 1.2 }); }
    },
    dungChieu(tr, u, k) { if (k !== 'p' && k in u.gt.chieu) datSung(tr, u); },
    trungDanh(tr, u, d) { const ds = sung(tr, u).filter(v => kc(v, d) < 9).sort((a, b) => kc(a, d) - kc(b, d)).slice(0, u.n.banTheo ? 2 : 1), st = 25 + 5 * u.cap + 0.2 * u.cs.smpt; for (const v of ds) { v.het = 'ban'; vienSung(tr, u, v, d, st, 'donPhep'); } },
  },
  kieu: {
    ruyBang(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1'), ma = u.soChieu; tr.banTen(u, { loai: 's1', hinh: 'ruyBang', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st, loaiST: 'phep', khiTrung(t, _, d) {
        const troi = e => { if (e.mau <= 0) return; if (u.n.noKeo) nem(t, u, e, goc(e, u), Math.max(0.05, Math.min(2, kc(u, e) - 1.2)), { giay: 0.2 }); t.troiChan(e, c.troi); t.bao('auTroi', { u: u.ben, d: e.ben, giay: e.troi }); };
        if (u.n.buocChung) for (const e of t.dichs(u)) if (e !== d && e.mau > 0 && !(e.vang > 0) && kc(e, d) < 2 + e.r && t.satThuong(u, e, st, 'phep', { chieu: 's1', ma })) troi(e); troi(d); } }); tr.bao('auNem', { u: u.ben, huong: u.g }); tr.thuChieu(u, g);
    },
    loatSung(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's2'); if (!sung(tr, u).length) { datSung(tr, u); datSung(tr, u); } const s = Math.sin(u.g), z = Math.cos(u.g), ds = sung(tr, u).sort((a, b) => (a.x * z - a.z * s) - (b.x * z - b.z * s)), dem = { ma: u.soChieu }; tr.bao('auLenh', { u: u.ben, n: ds.length });
      const ban = (t, p, he) => { const e = t.dichs(u).filter(q => q.mau > 0 && !(q.vang > 0) && kc(p, q) < c.tamXa && t.thay(u, q)).sort((a, b) => kc(a, p) - kc(b, p))[0]; if (e) { vienSung(t, u, p, e, st * he, 's2', dem); return true; } };
      ds.forEach((v, i) => { v.song = Math.max(v.song, v.t + 0.4 + i * 0.07); hen(tr, u, 0.02 + i * 0.07, t => { if (v.het) return; const p = { x: v.x, z: v.z }; if (!ban(t, p, 1)) return; v.het = 'ban'; if (u.n.tramKhau) hen(t, u, 0.4, q => { if (u.mau > 0) ban(q, p, 0.45); }); }); }); tr.thuChieu(u, g);
    },
    duRuyBang(tr, u, g, y) { const c = g.c; if (hetDa(g)) { const h = huongLuot(u, y); if (u.n.duHaiNhip) datSung(tr, u, { x: u.x, z: u.z }); g.pha = 'nhay'; g.t = 0; g.p = truocCot(tr, u, trongSan(tr, diem(u, h, c.dai))); u.g = h; const k = tr.taoKhien(u, tr.stChieu(u, 's3'), c.giay); k.ruy = true; tr.bao('auDu', { u: u.ben, x: u.x, z: u.z, x1: g.p.x, z1: g.p.z, giay: c.giay }); } if (g.pha === 'nhay' && bayToi(tr, u, g, g.p, 0.3, 1.1)) { tr.bao('dapDat', { u: u.ben }); tr.thuChieu(u, g); } },
    phaoRuyBang(tr, u, g) {
      if (g.pha === 'tung' && !g.bao) { g.bao = true; themOUe(tr, u, 35); u.no = 1.6; u.khongDay = false; tr.bao('auPhaoDau', { u: u.ben, huong: u.g, giay: g.c.tung }); } if (!hetDa(g)) return; const c = g.c, h = u.g, p = { x: u.x, z: u.z }, st = tr.stChieu(u, 's4'), ban = (t, he) => { t.bao('auPhao', { u: u.ben, x: p.x, z: p.z, huong: h, dai: c.dai, he }); for (const d of t.quetTrung(u, { ...p, g: h, dai: c.dai, rong: c.rong }, st * he) || []) if (t.satThuong(u, d, st * he, 'phep', { chieu: 's4', huong: h })) t.day(d, h, c.day * (he < 1 ? 0.5 : 1), u); };
      ban(tr, 1); if (u.n.phaoDoi) hen(tr, u, 0.6, t => { if (u.mau > 0) ban(t, 0.45); }); tr.thuChieu(u, g);
    },
    kenRuy(tr, u, g) { if (!hetDa(g)) return; tr.hoiMau(u, 0.12 * u.mauMax); tr.bao('auNoKen', { u: u.ben, x: u.x, z: u.z }); tr.thuChieu(u, g); },
  },
  ai: {
    neKhien: 4.4, cuLy: () => 5,
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho.soSung; if (co('s3') && o.sat && k < 2.5) { o.y.ngamDat = huongThoat(tran, u, d, 5); return 's3'; } if (co('s4') && k < 9 && !o.rinh && o.nhin && (d.troi > 0.6 || d.choang > 0.6 || (d.cham.length && o.chet('s4')))) return 's4';
      if (co('s1') && o.nhin && k < 6.6 && (n >= 3 || k < 4 || (co('s4') && o.so < 0.15) || o.so < 0.06)) return 's1'; if (co('s2') && k < 7 && (n >= 4 || (n >= 2 && (o.ketD || o.so < 0.12)) || (!n && o.so < 0.05))) return 's2'; return null;
    },
  },
  // ---------- TIỆC TRÀ CÔ ĐƠN ----------
  pt: {
    ten: 'Tiệc Trà Cô Đơn',
    chieu: {
      s1: { kieu: 'moiTra', ten: 'Mời Trà', phim: 'Q', loai: 'phep', hoi: [5], tung: 0.16, xa: 6, vungXa: 1.3, thieu: 3, st: bac(80, 220), smpt: 0.55, thu: 0.16 },
      s2: { kieu: 'thiNu', ten: 'Thị Nữ', phim: 'E', loai: 'phep', hoi: [10], tung: 0.2, so: 3, st: bac(40, 110), smpt: 0.15, thu: 0.18, tuThan: true, di: 0.5 },
      s3: { kieu: 'thatNo', ten: 'Thắt Nơ', phim: 'F', loai: 'phep', hoi: [13], tung: 0.3, troi: 1.2, st: bac(100, 280), smpt: 0.6, thu: 0.2, tuThan: true },
      s4: { kieu: 'khongVe', ten: 'Không Ai Được Về', phim: 'R', loai: 'phep', hoi: [30], tung: 0.7, xa: 7, vungXa: 4, giay: 3, st: [90, 135, 180], smpt: 0.28, stUp: [260, 390, 520], smptUp: 0.8, choang: 0.8, thu: 0.2 },
      p: { kieu: 'tronAm', ten: 'Trốn Vào Ấm', phim: 'Shift', hoi: [10], tung: 0.05, giay: 1.2, dai: 3, thu: 0.08, tuThan: true, luotDi: true, liLuc: true },
    },
    tn: u => [{ n: Math.max(0, Math.round(u.nho.dayCon || 0)), max: u.n.dayBen ? 8 : 5, mau: '#ffcf5a' }],
    vao(tr, u) { const c = u.gt.chieu; u.cs.tocChay *= 1.25; u.r = 0.32; if (u.n.themThiNu) c.s2.so = 4; if (u.n.traSoi) c.s1.thieu = 5; if (u.n.tiecDong) c.s2.luot = 2; for (const v of sung(tr, u)) v.het = 'tan'; Object.assign(u.nho, { noiLuc: 0, keoLuc: tr.t + 2, dayCon: 0, coDay: false, moiBa: false }); },
    noi: {
      buoc(tr, u) {
        const n = u.nho, d = tr.dich(u), v = day(tr, u), k = kc(u, d), D = DAY(u); n.dayCon = v ? v.mau : 0; if (u.n.bungBanh) { const so = thiNuCua(tr, u).length; if (so) tr.hoiMau(u, 0.01 * so * u.mauMax * DT, 'chieu'); } if (d.mau <= 0 || u.mau <= 0) { if (v) v.het = 'tat'; return; }
        if (!v) { if (n.coDay) { n.coDay = false; n.noiLuc = tr.t + 4; tr.bao('auDut', { u: u.ben, x: (u.x + d.x) / 2, z: (u.z + d.z) / 2 }); } if (tr.t >= n.noiLuc && k < D.xa && !(d.vang > 0)) { n.coDay = true; n.keoLuc = tr.t + 2; n.dayD = d.ben; tr.themVat({ loai: 'nutDay', u: u.ben, x: (u.x + d.x) / 2, z: (u.z + d.z) / 2, r: 0.35, mauMax: u.n.dayBen ? 8 : 5, don: true, dat: false, khongCuop: true, buoc(t, w) { const e = t.tuong[n.dayD]; if (e.mau <= 0) return void (w.het = 'tat'); w.x = u.x + (e.x - u.x) * 0.45; w.z = u.z + (e.z - u.z) * 0.45; } }); tr.bao('auNoi', { u: u.ben }); } return; }
        const e = tr.tuong[n.dayD]; if (kc(u, e) > D.xa && tr.t >= n.keoLuc && !(e.vang > 0) && !e.bay) { n.keoLuc = tr.t + 2; if (nem(tr, u, e, goc(e, u), D.keo, { giay: 0.2 })) tr.bao('auGiat', { u: u.ben, x: e.x, z: e.z }); }
      },
      nhan: (tr, u, d, { chieu }) => chieu === 'danh' ? 0.6 : 1,
    },
    kieu: {
      moiTra(tr, u, g) {
        if (!hetDa(g)) return; const c = g.c, p0 = diemNgam(tr, u, g), st = tr.stChieu(u, 's1'), ba = u.nho.moiBa, dem = {}; u.nho.moiBa = false;
        for (const i of ba ? [0, -1, 1] : [0]) { const p = i ? trongSan(tr, diem(p0, u.g + Math.PI / 2, i * 1.8), 0.4) : p0, bay = 0.2 + kc(u, p) * 0.03; tr.bao('auMoi', { u: u.ben, x: u.x, z: u.z, x1: p.x, z1: p.z, giay: bay }); hen(tr, u, bay, t => { t.bao('auVoTach', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); for (const d of t.quetTrung(u, { x: p.x, z: p.z, r: c.vungXa }, st, { quaCot: true }) || []) { t.satThuong(u, d, st * (dem[d.ben] ? 0.5 : 1), 'phep', { chieu: 's1', huong: goc(p, d) }); dem[d.ben] = 1; t.dot(u, d, 'traNong', st * 0.12, c.thieu, 'phep'); } if (u.n.doTran) vungCham(t, u, p, { loai: 'vungTra', r: 2, giay: 3, m: 0.3 }); }); } tr.thuChieu(u, g);
      },
      thiNu(tr, u, g) {
        if (!hetDa(g)) return; const c = g.c, so = c.so, st = tr.stChieu(u, 's2'); tr.bao('auGoi', { u: u.ben });
        for (let i = 0; i < so; i++) { const p = diem(u, u.g + (i - (so - 1) / 2) * 0.8, 1); dongDoi(tr, u, { loai: 'thiNu', so: i, x: p.x, z: p.z, r: 0.3, mau: 150, giap: 0, song: 9, khongCuop: true, toc: () => 4.3, tam: 0.25, da: 0.3, danh(t, v, d) { v.het = 'no'; t.bao('auNoNu', { u: u.ben, x: v.x, z: v.z }); if (kc(v, d) < 1.6 + d.r) t.satThuong(u, d, st, 'phep', { chieu: 's2', huong: goc(v, d), ma: v.ma }); }, truoc(t, v, d) { if (d.mau > 0 && !(d.vang > 0) && !t.mien(d) && kc(v, d) < 1.7) d.cham.push({ m: 0.3, t: 0.03 }); return false; } }).ma = u.soChieu; } tr.thuChieu(u, g);
      },
      thatNo(tr, u, g) { if (!hetDa(g)) return; const c = g.c, d = tr.tuong[u.nho.dayD] || tr.dich(u); tr.bao('auThat', { u: u.ben, x: d.x, z: d.z }); if (d.mau > 0 && !(d.vang > 0) && tr.satThuong(u, d, tr.stChieu(u, 's3') + (u.n.thatChet ? 0.08 * d.mauMax : 0), 'phep', { chieu: 's3', huong: goc(d, u) }) && d.mau > 0) { nem(tr, u, d, goc(d, u), Math.max(0.05, kc(u, d) - 2), { giay: 0.26 }); tr.troiChan(d, c.troi); tr.bao('auTroi', { u: u.ben, d: d.ben, giay: d.troi }); } tr.thuChieu(u, g); },
      khongVe(tr, u, g) {
        const c = g.c; if (!g.p) { g.p = diemNgam(tr, u, g, 0); baoVung(tr, u, g.p, c.vungXa, c.tung, 1.8); u.no = 4; tr.bao('auKhan', { u: u.ben, x: g.p.x, z: g.p.z, r: c.vungXa, giay: c.tung }); } if (!hetDa(g)) return; const p = g.p, i = Math.max(0, u.capC.s4 - 1), st = tr.stChieu(u, 's4'), up = c.stUp[i] + c.smptUp * u.cs.smpt; tr.thuChieu(u, g);
        const buoc = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && kc(d, p) < c.vungXa).map(d => d.ben); tr.bao('auTiec', { u: u.ben, x: p.x, z: p.z, r: c.vungXa, giay: c.giay });
        tr.themVat({ loai: 'banTiec', u: u.ben, x: p.x, z: p.z, r: c.vungXa, nguy: 2.2, nguyNang: 1.6, song: c.giay, dat: false, moc: 1, buoc2: buoc, keo: {}, buoc(t, v) {
          if (u.mau <= 0) return void (v.het = 'tat'); if ((v.moc -= DT) <= 0) { v.moc += 1; for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && kc(d, v) < v.r + d.r * 0.5) t.satThuong(u, d, st, 'phep', { chieu: 's4', huong: goc(v, d) }); }
          for (const b of v.buoc2) { const d = t.tuong[b], k = kc(d, v); if (d.mau <= 0 || d.vang > 0 || d.bay || t.t < (v.keo[b] || 0) || k < v.r - 0.25 || k > v.r + 6) continue; v.keo[b] = t.t + 0.5; if (nem(t, u, d, goc(d, v), 2, { giay: 0.22 })) t.bao('auGiat', { u: u.ben, x: d.x, z: d.z }); }
        }, tan(t) { t.bao('auUp', { u: u.ben, x: p.x, z: p.z, r: 2 }); noTron(t, u, p.x, p.z, 2, up, { chieu: 's4', sau: d => t.choang(d, c.choang) }); } });
      },
      tronAm(tr, u, g, y) { const c = g.c; if (hetDa(g)) { g.pha = 'am'; g.t = 0; g.di = 0; g.h = huongLuot(u, y); u.gay.vaoAm = true; tr.bao('auAm', { u: u.ben, giay: c.giay }); } if (g.pha !== 'am') return; khuat(u); const h = y.mx || y.mz ? Math.atan2(y.mx || 0, y.mz || 0) : g.di < c.dai ? g.h : null; if (h !== null && g.di < c.dai) { const s = Math.min(c.dai - g.di, c.dai * DT / 0.7); tr.nhich(u, Math.sin(h) * s, Math.cos(h) * s); u.g = h; g.di += s; } if (g.t < c.giay) return; u.vang = 0; tr.hoiMau(u, 0.05 * u.mauMax); if (u.n.moiMai) u.nho.moiBa = true; tr.bao('auRaAm', { u: u.ben, x: u.x, z: u.z }); tr.thuChieu(u, g); },
    },
    duoc: (tr, u, k) => k !== 's3' || !!day(tr, u),
    ai: { cuLy: () => 5, chon(o) {
      const { u, k, co, d, tran } = o, ban = tran.vat.find(v => v.loai === 'banTiec' && v.u === u.ben && !v.het), giua = ban && kc(d, ban) < 2.2; if (co('p') && ((dangRaChieu(o) && (o.thay.ten === 's4' || o.mauU < 0.4) && k < 8) || (o.sat && k < 1.8 && o.mauU < 0.35))) { o.y.ngamDat = huongThoat(tran, u, d, 3); return 'p'; }
      if (co('s4') && k < 7 && day(tran, u) && (!conLuot(o) || o.ketD || o.so < 0.05)) return 's4'; if (co('s3') && k < 8.5 && (giua || (!ban && (o.chamD || o.so < 0.05)))) return 's3'; if (co('s2') && k < 7) return 's2'; if (co('s1') && k < 6.2 && (o.ketD || o.chamD || ban || o.so < 0.12)) return 's1'; return null; } },
  },
  nhanh: {
    3: [{ id: 'hangDai', ten: 'Hàng Dài', mota: 'Vào hiệp với 2 súng, súng đứng được 20s' }, { id: 'noKeo', ten: 'Nơ Kéo', mota: 'Ruy Băng Trói trúng kéo địch lại 2 đv' }, { id: 'traChieu', ten: 'Trà Chiều', mota: 'Mỗi 8s hồi 3% máu và −8 Ô Uế' }],
    6: [{ id: 'banTheo', ten: 'Bắn Bồi', mota: 'Đòn thường gọi 2 súng cùng bắn' }, { id: 'luoiRuy', ten: 'Lưới Ruy Băng', mota: 'Hai súng cách dưới 5 đv có dây giăng, chạm vào chậm 40%' }, { id: 'sungNang', ten: 'Súng Nặng', mota: 'Loạt Đạn trúng đủ 5 viên choáng 0,6s' }],
    9: [{ id: 'thaoDien', ten: 'Thao Diễn', mota: 'Tối đa 8 súng' }, { id: 'duHaiNhip', ten: 'Đu Hai Nhịp', mota: 'Đu Ruy Băng dùng 2 lần, mỗi lần đặt 1 súng ở chỗ cũ', ap: u => { u.gt.chieu.s3.luot = 2; } }, { id: 'kenRuyB', ten: 'Kén Ruy Băng', mota: 'Dưới 25% máu vào kén 1,2s, hồi 12%, mỗi hiệp một lần' }],
    12: [{ id: 'tramKhau', ten: 'Trăm Khẩu', mota: 'Loạt Đạn bắn hai loạt cách 0,4s, loạt sau 45%' }, { id: 'buocChung', ten: 'Buộc Chung', mota: 'Ruy Băng trói luôn mọi địch trong 2 đv quanh kẻ trúng; kẻ bị trói nhận +15% sát thương từ súng' }, { id: 'phaoDoi', ten: 'Đại Pháo Đôi', mota: 'Chiêu cuối bắn phát hai sau 0,6s, 45% sát thương' }],
  },
  cayPT: {
    6: [{ id: 'themThiNu', ten: 'Thêm Thị Nữ', mota: '4 thị nữ' }, { id: 'dayBen', ten: 'Dây Bền', mota: 'Dây chịu 8 đòn' }, { id: 'traSoi', ten: 'Trà Sôi', mota: 'Mời Trà thiêu 5s' }],
    9: [{ id: 'bungBanh', ten: 'Bưng Bánh', mota: 'Thị nữ còn sống hồi cho Aurelia 1% máu mỗi giây mỗi con' }, { id: 'dayNgan', ten: 'Dây Ngắn', mota: 'Nội tại nối ở 5 đv, kéo 2 đv' }, { id: 'doTran', ten: 'Đổ Tràn', mota: 'Mời Trà để vũng trà 2 đv 3s, chậm 30%' }],
    12: [{ id: 'tiecDong', ten: 'Tiệc Đông', mota: 'Thị Nữ có 2 lượt' }, { id: 'thatChet', ten: 'Thắt Chết', mota: 'Thắt Nơ gây thêm 8% máu tối đa của địch' }, { id: 'moiMai', ten: 'Mời Mãi', mota: 'Trốn Vào Ấm xong thì Mời Trà kế tiếp ném 3 tách' }],
  },
  /** Địch nhiều chiêu lướt: Nơ Kéo; địch áp sát mạnh: Trà Chiều; còn lại Hàng Dài */
  chonNhanh: (c, { dich, rnd }) => c !== 3 || rnd() < 0.2 ? undefined : dich.some(b => !danhXa(b.id)) ? rnd() < 0.5 ? 2 : 1 : 0,
  lenh: { ten: 'Buộc nó lại!', hinh: '🎀', chieu: 's1', mota: 'Dùng Ruy Băng Trói ngay' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [0, 1], 9: [2, 0], 12: [0, 2], 106: [0, 1], 109: [0, 1], 112: [0, 1] } },
});
