// RAVEN: hai khẩu súng, một con quạ. Luật theo bản thiết kế mới của người dùng (25/12/2026), thay cho DOT_4.md mục 3.
// n.sung: 'ng' (Súng Ngắm) hoặc 'tr' (Súng Trường). Mỗi súng có băng đạn, hồi S1 và S3 riêng (súng cất nằm trong n.cat); S2 S4 dùng chung lượt hồi.
import { DT } from '../data.js';
import { goc, kc, kep, diem, xoayToi } from '../toan.js';
import { hetDa, bac, noTron, truot, trongSan, hen, baoVung, diemNgam } from '../chieuchung.js';
import { lapBang, matDan, buocBang, hetDan } from '../bangdan.js';
import { nghiChung, huongThoat, dangRaChieu } from '../maychung.js';
const dau = (u, tr) => u.nho.dau > tr.t, dem = (u, tr) => u.nho.dem > tr.t, bay = (u, tr) => u.nho.bay > tr.t, bacR = (u, a) => a[Math.max(0, u.capC.s4 - 1)];
const trongKhoi = u => !!u.nho.khoi && !u.nho.khoi.het && kc(u, u.nho.khoi) < u.nho.khoi.r, bam = (tr, u, d) => { const q = u.nho.qua; return !!q && !q.het && !(q.bien > 0) && kc(q, d) < 2.4; };
const TAM = { tr: 5.5, ng: 8.5 }, DANH = { tr: { tung: 0.12, thu: 0.24, xa: true, tocDan: 27, di: 1 }, ng: { tung: 0.3, thu: 0.24, xa: true, tocDan: 34 } };
/** Oca Trinh Sát (lời người dùng 29/12/2026): chọn hướng rồi bay dọc theo đó, thấy ai thì báo cho Raven */
const SOI = { toc: 9, dai: 18, mat: 4, lo: 3, dau: 4 };
/** Quạ thấy ai thì bám theo người đó, Raven được một phát bắn cường hóa: xa thêm `xa` đv, đau gấp `st`, chỉ dùng được lên kẻ có Dấu Quạ */
const MANH = { xa: 6, st: 1.6, giay: 6 };
const manhLen = (tr, u, d) => u.nho.manhQ > tr.t && !!d && (d.nho?.rvDauQ || 0) > tr.t && d.nho.rvCua === u.ben;
const S2 = { phim: 'E', loai: 'vl', hoi: bac(16, 12), mana: 50, tung: 0.2, giay: 7, st: bac(12, 30), smvl: 0.1, thu: 0.12, di: 0.8, tuThan: true }, S4 = { phim: 'R', hoi: [100, 85, 70], mana: 100, tung: 0.25, giay: 5, thu: 0.1, di: 0.6, tuThan: true };
const BO = {
  tr: {
    s1: { kieu: 'xaDanR', ten: 'Xả Đạn', phim: 'Q', hoi: bac(9, 7), mana: 45, tung: 0.1, giay: 1.5, so: 9, dai: 6, rong: 0.16, tocDan: 26, st: bac(80, 220), smvl: 0.8, thu: 0.12, di: 0.8 },
    s2: { ...S2, kieu: 'quaChien', ten: 'Oca Chiến Đấu', xaQ: 7 },
    s3: { kieu: 'phongLuuR', ten: 'Phóng Lựu', phim: 'F', hoi: bac(13, 10), mana: 45, tung: 0.16, xa: 5, vungXa: 1.5, day: 2, st: bac(60, 160), smvl: 0.4, thu: 0.14 },
    s4: { ...S4, kieu: 'bayQuaR', ten: 'Bầy Quạ', nhanh: [0.25, 0.35, 0.45], lao: [35, 50, 65] },
  },
  ng: {
    s1: { kieu: 'banTia', ten: 'Bắn Tỉa', phim: 'Q', hoi: bac(11, 8), mana: 55, tung: 0.75, dai: 14, rong: 0.28, tocDan: 42, st: bac(100, 280), smvl: 1, thu: 0.24 },
    s2: { ...S2, kieu: 'quaSoi', ten: 'Oca Trinh Sát', tuThan: false, dai: 18, rong: 0.8 },
    s3: { kieu: 'khoiAnR', ten: 'Khói Ẩn Nấp', phim: 'F', ne: true, hoi: bac(16, 12), mana: 45, tung: 0.06, dai: 3, vungR: 2.5, giay: 3, thu: 0.06, tuThan: true },
    s4: { ...S4, kieu: 'manDem', ten: 'Màn Đêm', tamNhin: 4.6, manh: [0.3, 0.4, 0.5] },
  },
};
/** Cầm súng s lên tay. im: lúc vào hiệp, chưa có gì để đổi */
function cam(tr, u, s, im) {
  const n = u.nho, K = n.kit[s], c = n.cat; if (!im) { [u.hoi.s1, c.s1] = [c.s1, u.hoi.s1]; [u.hoi.s3, c.s3] = [c.s3, u.hoi.s3]; [u.bang, c.bang] = [c.bang, u.bang]; c.luc = tr.t; }
  n.sung = s; for (const k in K) u.gt.chieu[k] = K[k]; u.gt.danh = DANH[s]; u.cs.tam = TAM[s] + n.tamThem; u.dang = s; if (im) return; u.hoi.danh = Math.min(u.hoi.danh, 0.08); n.loat = 0;
  if (s === 'tr') { u.nhanh.push({ m: 0.2, t: 1.5 }); n.nam = true; n.phatDau = 0; } else { n.phatDau = tr.t + 3; n.nam = false; } tr.bao('rvDoi', { u: u.ben, sung: s });
}
/** Đốt đạn, trừ lúc Bầy Quạ */
const ton = (tr, u, k = 1) => { if (!bay(u, tr)) matDan(tr, u, k); };
/** Một loạt súng trường trúng: đếm cho Áp Chế, gọi quạ phụ, Xung Kích */
function trungLoat(tr, u, d) {
  const n = u.nho; if (++n.loat >= 4) { n.loat = 0; tr.lamCham(d, 0.2, 1); tr.bao('rvApChe', { u: u.ben, x: d.x, z: d.z }); }
  if (bay(u, tr)) { tr.bao('rvLaoQ', { u: u.ben, d: d.ben, x: d.x, z: d.z }); tr.satThuong(u, d, bacR(u, BO.tr.s4.lao) + 0.16 * u.cs.smvl, 'vl', { chieu: 's4', huong: goc(u, d) }); }
  if (u.n.xungKichR && ++n.xk >= 8) { n.xk = 0; if (n.sung === 'tr') u.hoi.s3 = 0; else n.cat.s3 = 0; tr.bao('rvLuuVe', { u: u.ben }); }
}
/** Loạt 3 viên tính là một đòn: chí mạng và nội tại đồ chỉ xét ở viên trúng đầu tiên */
function banLoat(tr, u, g, d, manh = 1) {
  const n = u.nho, muon = n.nam ? 5 : 3, so = bay(u, tr) ? muon : Math.min(muon, Math.max(1, u.bang.n)), st = 0.36 * u.cs.smvl * manh, L = { da: false, chi: false }; n.nam = false; if (n.L && !n.L.da) n.loat = 0; n.L = L; ton(tr, u, so);
  const vien = (t, i) => {
    if (u.mau <= 0) return; const khoa = g.khoa && d.mau > 0 && !d.het && !(d.tang > 0) && !(d.vang > 0), h = (khoa ? goc(u, d) : u.g) + (i ? (i % 2 ? 0.035 : -0.035) : 0);
    t.banTen(u, { loai: 'loatR', chieu: 'danh', hinh: 'danTruong', huong: h, toc: DANH.tr.tocDan, dai: u.cs.tam + (manh > 1 ? MANH.xa : 0) + (khoa ? 4 : 0.5), rong: 0.12, st: 0, stVat: i ? 0 : st * so, dich: khoa && !u.n.xungKichR ? d : null, xuyen: !!u.n.xungKichR, khiTrung(q, _, e, p) {
      const he = p.qua ? 0.6 : 1; p.qua = true; if (!L.da) { L.da = true; q.trungDanh(u, e, st * he, p.huong, { sau: (a, b, c, ca, chi) => { L.chi = chi; } }); return trungLoat(q, u, e); }
      if (u.mu > 0) return; const ca = q.satThuong(u, e, st * he * (L.chi ? u.cs.satChi : 1), 'vl', { chieu: 'danh', huong: p.huong, chi: L.chi }); if (ca && u.cs.hutMau) q.hoiMau(u, ca * u.cs.hutMau, true); } });
  };
  vien(tr, 0); for (let i = 1; i < so; i++) hen(tr, u, i * 0.065, t => vien(t, i));
}
function thaKhoi(tr, u, p, r, giay) {
  let da = 0; u.nho.khoi = tr.themVat({ loai: 'khoiQua', u: u.ben, x: p.x, z: p.z, r, song: giay, dat: false, buoc(t, v) { for (const d of t.dichs(u)) if (!(d.vang > 0) && kc(d, v) <= v.r) { t.cheMat(d, 2, 0.1); if (u.n.khoiTK && !(da & 1 << d.ben)) { da |= 1 << d.ben; t.camLang(d, 0.75); } } } }); tr.bao('rvKhoi', { u: u.ben, x: p.x, z: p.z, r });
}
/** Quạ trông thấy địch: lộ vị trí (qua sương, bụi, tàng hình), gắn Dấu Quạ, và báo cho Raven một lần mỗi người */
function thayDich(t, u, v, e) { const n = u.nho; t.soi(e, SOI.lo); e.loRo = Math.max(e.loRo || 0, t.t + SOI.lo); if (!(v.daBao & 1 << e.ben)) { v.daBao |= 1 << e.ben; if (v.bam === null) { v.bam = e.ben; v.con = 0; n.manhQ = t.t + MANH.giay; t.bao('rvManh', { u: u.ben, d: e.ben }); } t.bao('rvThay', { u: u.ben, d: e.ben, x: e.x, z: e.z, id: e.id }); } if (e.nho) { e.nho.rvDauQ = t.t + SOI.dau; e.nho.rvCua = u.ben; } if (e !== t.dich(u)) return; if (!dau(u, t)) t.bao('rvDau', { u: u.ben, d: e.ben }); n.dau = Math.max(n.dau, t.t + SOI.dau); }
/** Oca: súng nào trên tay thì quạ hình đó. Đổi súng giữa chừng, quạ gập lại 0,4 giây rồi bung hình mới */
function thaOca(tr, u, g) {
  if (!hetDa(g)) return; const n = u.nho, st = tr.stChieu(u, 's2'), song2 = u.n.ocaSongHinh; tr.bao('rvHuyt', { u: u.ben }); if (n.qua && !n.qua.het) n.qua.het = 'tan'; n.moQ = 0;
  n.qua = tr.themVat({ loai: 'quaOca', u: u.ben, x: u.x, z: u.z, r: 0.32, mauMax: (250 + 30 * u.cap) * (u.n.longThep ? 1.4 : 1), song: g.c.giay + (u.n.longThep ? 2 : 0), dat: false, hinhQ: n.sung, bien: 0, moc: 0.5, h: u.g, con: SOI.dai, mat: SOI.mat, daBao: 0, bam: null, buoc(t, v) {
    const d = t.dich(u); if (u.mau <= 0) return void (v.het = 'tan');
    if (v.hinhQ !== n.sung) { v.hinhQ = n.sung; v.bien = 0.4; v.moc = 0.4; v.h = v.g ?? u.g; v.con = Math.max(v.con, SOI.dai / 2); t.bao('rvBien', { u: u.ben, x: v.x, z: v.z, sung: n.sung, no: !!u.n.bienHinhBao }); if (u.n.bienHinhBao) noTron(t, u, v.x, v.z, 1.5, 40 + 6 * u.cap, { loai: 'vl', chieu: 's2', sau: e => t.lamCham(e, 0.3, 1) }); }
    const chien = v.hinhQ === 'tr', thayD = d.mau > 0 && !(d.vang > 0) && t.thay(u, d);
    if (chien) { if (thayD) { const p = diem(d, v.t * 2.4, 0.95), k = kc(v, p), s = Math.min(k, 9.5 * DT); if (k > 0.01) { v.x += (p.x - v.x) / k * s; v.z += (p.z - v.z) / k * s; } v.g = goc(v, d); } }
    else {
      // Trinh Sát: bay thẳng theo hướng đã chọn, qua đầu mọi bức tường; thấy ai thì bám theo người đó; không thấy ai, hết đường thì lượn tại chỗ canh gác
      const b = v.bam !== null ? t.tuong[v.bam] : null; if (b && (b.mau <= 0 || b.vang > 0)) v.bam = null;
      if (b && v.bam !== null && !(v.bien > 0)) { const p = diem(b, v.t * 1.8, 0.8), k = kc(v, p), s = Math.min(k, SOI.toc * DT); if (k > 0.01) { v.x += (p.x - v.x) / k * s; v.z += (p.z - v.z) / k * s; } v.g = goc(v, b); }
      else if (v.con > 0 && !(v.bien > 0)) { const s = Math.min(v.con, SOI.toc * DT), q = trongSan(t, { x: v.x + Math.sin(v.h) * s, z: v.z + Math.cos(v.h) * s }, 0.6); v.con = Math.hypot(q.x - v.x, q.z - v.z) < s * 0.3 ? 0 : v.con - s; v.x = q.x; v.z = q.z; v.g = v.h; } else v.g = (v.g ?? v.h) + DT * 1.6;
      if (!(v.bien > 0)) for (const e of t.dichs(u)) if (e.mau > 0 && !(e.vang > 0) && kc(v, e) - e.r < SOI.mat) thayDich(t, u, v, e);
    }
    if ((v.bien = Math.max(0, v.bien - DT)) > 0 || !(d.mau > 0) || d.vang > 0 || kc(v, d) > 2) return;
    if (song2 && chien) thayDich(t, u, v, d); if (!chien && !t.mien(d)) d.cham.push({ m: 0.15, t: 0.05 });
    if ((chien || song2) && (v.moc -= DT) <= 0) { v.moc = 1; v.tha = t.t; n.moQ = d.giamGiap ? Math.min(5, n.moQ + 1) : 1; d.giamGiap = { n: Math.max(d.giamGiap?.n || 0, 0.75 * n.moQ), t: 2 }; t.bao('rvMo', { u: u.ben, x: d.x, z: d.z, tang: n.moQ }); t.satThuong(u, d, st * (song2 ? 0.6 : 1), 'vl', { chieu: 's2', huong: goc(v, d) }); }
  } }); tr.thuChieu(u, g);
}
export default {
  id: 'raven',
  tap: [{ ten: 'Súng Trường', hinh: '🔫', dang: u => u.nho.sung === 'tr', lam: (tr, u) => cam(tr, u, 'tr', u.nho.sung === 'tr') }, { ten: 'Súng Ngắm', hinh: '🎯', dang: u => u.nho.sung === 'ng', lam: (tr, u) => cam(tr, u, 'ng', u.nho.sung === 'ng') }],      // nút ở Đấu Tập
  so: {
    ten: 'Raven', mau: 0x6a7a9a,
    chiso: { mau: [1350, 155], smvl: [60, 3.4], giap: [24, 3.6], khang: [30, 1.3], tocDanh: [0.8, 2.5], tocChay: 3.35, tam: 8.5, mana: [320, 40] },
    danh: DANH.ng, noiTai: { ten: 'Hai Khẩu Súng', xaThem: 0.25, mota: 'Súng Ngắm: đứng yên bắn, 160% SMVL, càng xa càng đau. Súng Trường: loạt 3 viên 108% SMVL, vừa đi vừa bắn, trúng 4 loạt liền thì địch chậm. Súng cất 3 giây thì tự nạp đầy' }, uuTien: ['s1', 's2', 's3'],
    chieu: { ...BO.ng, p: { kieu: 'doiSungR', ten: 'Đổi Súng', phim: 'Shift', hoi: [4], mana: 0, tung: 0.3, thu: 0.05, di: 1, tuThan: true, giuTang: true } },
  },
  tn: u => [{ chu: u.nho.sung === 'tr' ? '🔫' : '🎯', mau: u.nho.sung === 'tr' ? '#ffb060' : '#ff6a6a', n: 0, max: 0 }, { n: u.bang.n, max: u.bang.max, mau: '#b8c8ea' }],
  duocDanh: (tr, u) => !hetDan(u) || bay(u, tr),
  duoc(tr, u, k) { if (k === 's1') return u.nho.sung === 'tr' || !hetDan(u) || bay(u, tr); if (k === 's2' && u.nho.sung === 'tr') { const d = tr.dich(u); return d.mau > 0 && tr.thay(u, d) && kc(u, d) - d.r <= u.gt.chieu.s2.xaQ; } return true; },
  dau(u) {
    const N = u.n, n = u.nho, sao = b => Object.fromEntries(Object.entries(b).map(([k, c]) => [k, { ...c }])), kit = { tr: sao(BO.tr), ng: sao(BO.ng) };
    if (N.bangLon) Object.assign(kit.tr.s1, { so: 12, st: kit.tr.s1.st.map(x => x * 1.2), smvl: 0.96 }); if (N.vuaTien) kit.tr.s1.di = 1; if (N.soTocCao) kit.ng.s1.tocDan *= 1.5;
    lapBang(u, N.bangLon ? 42 : 30, 2); const bangTr = u.bang; lapBang(u, 5, 2.5);
    Object.assign(n, { kit, sung: 'ng', cat: { s1: 0, s3: 0, bang: bangTr, luc: -9 }, td0: u.cs.tocDanh, tdG: u.gt.chiso.tocDanh[0], tamThem: u.cs.tam - u.gt.chiso.tam, loat: 0, L: null, xk: 0, moQ: 0, nam: false, phatDau: 0, dau: 0, manhQ: 0, dem: 0, bay: 0, lo: 0, kin: 0, khoi: null, qua: null }); cam(null, u, 'ng', true);
  },
  banDanh(tr, u, g, d) {
    const n = u.nho, manh = manhLen(tr, u, d) ? MANH.st : 1; if (manh > 1) { n.manhQ = 0; n.manhBan = tr.t; tr.bao('rvManhBan', { u: u.ben, d: d.ben, huong: goc(u, d) }); } if (n.sung === 'tr') return banLoat(tr, u, g, d, manh);
    const k = g.khoa ? kc(u, d) - d.r : u.cs.tam, nhat = n.phatDau > tr.t ? 1.25 : 1, td = n.td0 * (bay(u, tr) ? 1 + bacR(u, BO.tr.s4.nhanh) : 1), he = 1.6 * (1 + u.gt.noiTai.xaThem * kep((k - 2) / 5, 0, 1)) * (1 + 0.5 * Math.max(0, td / n.tdG - 1)) * nhat * manh; n.phatDau = 0;
    tr.banTen(u, { loai: 'thuong', hinh: manh > 1 ? 'danTiaTo' : 'danTia', huong: g.khoa ? goc(u, d) : u.g, st: u.cs.smvl * he, dich: g.khoa && !(d.tang > 0) ? d : null, toc: DANH.ng.tocDan, dai: u.cs.tam + (manh > 1 ? MANH.xa : 0) + (g.khoa ? 5 : 0.5), rong: 0.12, khiTrung: (t, _, e) => { if (e.ben !== undefined && bay(u, t)) trungLoat(t, u, e); } }); ton(tr, u);
  },
  noi: {
    buoc(tr, u) {
      const n = u.nho, d = tr.dich(u), c = n.cat; u.cs.tam = TAM[n.sung] + n.tamThem + (manhLen(tr, u, d) ? MANH.xa : 0); buocBang(tr, u); c.s1 = Math.max(0, c.s1 - DT); c.s3 = Math.max(0, c.s3 - DT); if (tr.t - c.luc >= 3 && c.bang.n < c.bang.max) { c.bang.n = c.bang.max; c.bang.nap = 0; }
      u.cs.tocDanh = n.sung === 'ng' ? 0.42 : Math.min(2.5, n.td0 * (bay(u, tr) ? 1 + bacR(u, BO.tr.s4.nhanh) : 1)); if (u.n.vuaTien && u.gay?.pha === 'xa') u.nhanh.push({ m: 0.2, t: 0.01 });
      if (dem(u, tr)) for (const e of tr.dichs(u)) tr.cheMat(e, BO.ng.s4.tamNhin, 0.1);
      const an = dem(u, tr) || trongKhoi(u), ban = u.gay && (u.gay.ten === 'danh' || u.gay.ten === 's1'); if (u.tang > 0) n.kin += DT; else if (!ban) n.kin = Math.max(0, n.kin - DT * 4);
      if (ban && u.gay !== n.gayCu) { n.gayCu = u.gay; if (u.n.voHinh && n.kin > 0.4) n.kin = 0; else n.lo = tr.t + 1; }
      if (an && !(n.lo > tr.t) && !(ban && u.gay.ten === 's1')) { if (u.tang > 0) u.tang = Math.max(u.tang, 0.12); else tr.anThan(u, 0.12); }
    },
    daGay(tr, u, d) { if (d.mau <= 0 && d !== u && dem(u, tr) && d.phe !== u.phe) { u.nho.dem += 3; u.no = u.nho.dem - tr.t; tr.bao('rvDem', { u: u.ben, giay: u.no }); } },
    nhan(tr, u, d, { phu }) { return (dem(u, tr) && !phu ? 1 + bacR(u, BO.ng.s4.manh) : 1) * (u.n.matQua && d.ben !== undefined && bam(tr, u, d) ? 1.08 : 1); },
  },
  kieu: {
    doiSungR(tr, u, g) { if (!hetDa(g)) return; cam(tr, u, u.nho.sung === 'tr' ? 'ng' : 'tr'); tr.thuChieu(u, g); },
    /** Mục tiêu có Dấu Quạ: đạn xuyên cột và phá khiên */
    banTia(tr, u, g, y) {
      const n = u.nho; if (!g.xet) { g.xet = true; g.nhat = n.phatDau > tr.t; n.phatDau = 0; if (g.nhat) g.c = { ...g.c, tung: 0.5 }; tr.bao('rvNgam', { u: u.ben, giay: g.c.tung }); } const c = g.c;
      if (g.pha === 'tung' && y.ngam !== undefined && g.t < c.tung - 0.2) u.g = xoayToi(u.g, y.ngam, 2.6 * DT); if (!hetDa(g)) return; const m = dau(u, tr), st = tr.stChieu(u, 's1') * (g.nhat ? 1.25 : 1); ton(tr, u);
      tr.bao('rvBan', { u: u.ben, huong: u.g, dau: m }); tr.banTen(u, { loai: 's1', hinh: 'danTiaTo', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: st, xuyenCot: m, khiTrung(t, _, d2, p) {
        if (m && d2.khien.length) { d2.khien = []; t.bao('voKhien', { u: d2.ben }); } const ca = t.satThuong(u, d2, st, 'vl', { chieu: 's1', huong: p.huong, ma: p.ma }); if (!ca) return; t.bao('rvTrung', { u: u.ben, x: d2.x, z: d2.z, huong: p.huong });
        if (m && u.n.catGan) t.troiChan(d2, 0.8); if (d2.mau <= 0 && u.n.voHinh) { if (n.sung === 'ng') u.hoi.s1 = 0; else n.cat.s1 = 0; } } }); tr.thuChieu(u, g);
    },
    xaDanR(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'xa'; g.t = 0; g.n = 0; g.st = tr.stChieu(u, 's1') / c.so; tr.bao('rvXa', { u: u.ben, giay: c.giay }); } if (g.pha !== 'xa') return; if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 3 * DT);
      while (g.n < c.so && g.t >= g.n * c.giay / c.so) { tr.banTen(u, { loai: 's1', hinh: 'danTruong', huong: u.g + (g.n % 3 - 1) * 0.03, toc: c.tocDan, dai: c.dai, rong: c.rong, st: g.st, xuyen: !!u.n.xungKichR }); g.n++; } if (g.t >= c.giay) tr.thuChieu(u, g);
    },
    quaChien: thaOca, quaSoi: thaOca,
    phongLuuR(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g, 0.8), st = tr.stChieu(u, 's3'), bayL = 0.2 + kc(u, p) * 0.04; baoVung(tr, u, p, c.vungXa, bayL, 1.3); tr.bao('rvLuu', { u: u.ben, x: u.x, z: u.z, x1: p.x, z1: p.z, giay: bayL });
      hen(tr, u, bayL, t => { t.bao('rvLuuNo', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); noTron(t, u, p.x, p.z, c.vungXa, st, { loai: 'vl', chieu: 's3', day: c.day, sau: d => { if (u.n.luuChoang) t.choang(d, 0.5); } }); }); tr.thuChieu(u, g);
    },
    /** Lăn lùi, khói bung ở giữa đường lăn nên chỗ cũ lẫn chỗ mới đều nằm trong khói */
    khoiAnR(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.h = y.ngamDat ?? (y.keo ? y.ngam : goc(d, u)); const lan = !(u.troi > 0 || u.camLuot > 0); g.x0 = u.x; g.z0 = u.z; if (!lan) { thaKhoi(tr, u, u, c.vungR, c.giay); return tr.thuChieu(u, g); } g.pha = 'lan'; g.t = 0; thaKhoi(tr, u, trongSan(tr, diem(u, g.h, 1.6)), c.vungR, c.giay); tr.bao('rvLan', { u: u.ben, huong: g.h }); }
      if (g.pha === 'lan' && truot(tr, u, g, g.h, c.dai, 0.26)) { u.g = goc(u, d); tr.thuChieu(u, g); }
    },
    bayQuaR(tr, u, g) { if (!hetDa(g)) return; const n = u.nho; n.bay = tr.t + g.c.giay; u.no = g.c.giay; u.hoi.danh = 0; u.bang.nap = 0; u.bang.n = Math.max(u.bang.n, 1); tr.bao('rvBay', { u: u.ben, giay: g.c.giay }); tr.thuChieu(u, g); },
    manDem(tr, u, g) { if (!hetDa(g)) return; const n = u.nho; n.dem = tr.t + g.c.giay; n.lo = 0; u.no = g.c.giay; if (n.sung === 'ng') u.hoi.s1 = 0; else n.cat.s1 = 0; tr.bao('rvDem', { u: u.ben, giay: g.c.giay }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'bangLon', ten: 'Băng Lớn', mota: 'Súng Trường: băng 42 viên, Xả Đạn bắn 12 viên, +20% sát thương' }, { id: 'soTocCao', ten: 'Sơ Tốc Cao', mota: 'Súng Ngắm: đạn tỉa bay nhanh hơn 50%' }, { id: 'longThep', ten: 'Lông Thép', mota: 'Oca +40% máu, ở thêm 2s' }],
    6: [{ id: 'luuChoang', ten: 'Lựu Choáng', mota: 'Phóng Lựu làm choáng 0.5s' }, { id: 'catGan', ten: 'Cắt Gân', mota: 'Tỉa trúng kẻ có Dấu Quạ: trói 0.8s' }, { id: 'bienHinhBao', ten: 'Biến Hình Bạo', mota: 'Quạ biến hình thì nổ 1.5 đv: 40 +6/cấp, chậm 30% 1s' }],
    9: [{ id: 'vuaTien', ten: 'Vừa Tiến Vừa Bắn', mota: 'Xả Đạn không còn chậm chân, +20% tốc chạy' }, { id: 'khoiTK', ten: 'Khói Thần Kinh', mota: 'Địch vào khói bị câm lặng 0.75s' }, { id: 'matQua', ten: 'Mắt Quạ', mota: 'Kẻ bị quạ bám nhận +8% sát thương từ Raven' }],
    12: [{ id: 'xungKichR', ten: 'Xung Kích', mota: 'Súng Trường xuyên người, kẻ sau nhận 60%; 8 loạt trúng thì Phóng Lựu hồi ngay' }, { id: 'voHinh', ten: 'Vô Hình', mota: 'Bắn khi tàng hình không lộ phát đầu; Bắn Tỉa hạ gục thì hồi ngay' }, { id: 'ocaSongHinh', ten: 'Oca Song Hình', mota: 'Quạ có cả hai tác dụng cùng lúc, mổ còn 60% sát thương' }],
  },
  lenh: { ten: 'Đổi súng!', hinh: '🐦‍⬛', chieu: 'p', mota: 'Đổi ngay sang khẩu kia' },
  may: { loi: ['canBang', 'thaDieu', 'rinhRap'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 2], 6: [2, 0, 1], 9: [2, 0], 12: [2, 0] } },
  /** Mất dấu địch: thả quạ bay về phía nghi nhất. `p` là chỗ máy đoán, không phải chỗ thật */
  suongTim(tran, u, T, h, khuat) { if (khuat < 1.2 || !tran.daRa(u) || !tran.dungDuoc(u, 's2') || u.nho.sung !== 'ng') return null; const p = T.diem(h), k = kc(u, p); return k > 3 && k < 20 ? { chieu: 's2', ngamDat: goc(u, p) } : null; },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => manhLen(o.tran, o.u, o.d) && o.k > 7.4 ? Math.min(o.k, 13) : o.u.nho.sung === 'tr' ? (o.u.bang.nap > 0.5 ? 5.6 : 4.3) : o.u.bang.nap > 0.5 ? 8 : 7.4, toi: o => trongKhoi(o.u) && o.u.nho.sung === 'ng' && o.sat && o.k > 2.4 && o.k < 7 ? o.u.nho.khoi : null,
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, tay = n.sung, m = n.dau > tran.t, C = n.cat, het = hetDan(u), sat = o.sat && k < 3.2;
      const giua = Math.hypot(d.x, d.z) || 1, mep = Math.min(tran.bien.w - Math.abs(d.x), tran.bien.h - Math.abs(d.z)), san = mep < 2.2 && k < 6;                  // địch đứng sát tường hoặc vực: đặt lựu phía trong mà hất ra
      if (tay === 'tr') {
        if (co('s3') && o.nhin && k < 5.6 && (sat || san)) { const p = san ? { x: d.x * (1 - 0.8 / giua), z: d.z * (1 - 0.8 / giua) } : diem(d, goc(d, u), 0.7); if (kc(u, p) < 5) { o.y.ngamDat = goc(u, p); o.y.xa = kc(u, p); return 's3'; } }
        if (co('s2') && k < 6.6) return 's2'; if (co('s4') && !o.rinh && k < 5.2 && o.nhin && (o.ketD || o.mauD < 0.8 || o.hoiD('s3') > 1)) return 's4';
        if (co('s1') && o.nhin && k < 5.4 && !(sat && u.hoi.s3 < 0.4)) return 's1'; if (co('p') && !bay(u, tran) && (k > 6.3 || (het && C.bang.n > 1 && k > 3.4))) return 'p'; return null;
      }
      if (co('p') && (k < 4.6 || (san && C.s3 <= 0.2) || (het && k < 7))) return 'p';
      if (co('s3') && k < 4 && (o.sat || dangRaChieu(o) || o.mauU < 0.5)) { o.y.ngamDat = huongThoat(tran, u, d, 3); return 's3'; }
      if (co('s2') && k < 9.6 && u.hoi.s1 < 4) { o.y.ngamDat = o.h; return 's2'; } if (co('s4') && !o.rinh && k < 9.5 && (!o.sat ? o.mauD < 0.9 : o.mauU < 0.55 || o.mauD < 0.55)) return 's4';
      if (co('s1') && (o.nhin || m) && k > 3 && k < 12.5 && (m || o.ketD || o.chamD || n.phatDau > tran.t || (d.gay && d.gay.ten !== 'danh') || o.chet('s1') || (o.m.cho > 3 && u.hoi.s2 > 2))) { o.m.cho = 0; return 's1'; } return null;
    },
  }),
};
