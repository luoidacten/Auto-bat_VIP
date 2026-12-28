// MIRA, cung hy vọng. Luật theo DOT_14.md mục 1. Mũi tên nở thành sao; phù thủy là Thiên Đường Đen hút cả sân về mình; dạng ⭐ là Ánh Sáng Vĩnh Cửu, trồng Vườn Sáng lấp cả vực.
import { DT } from '../data.js';
import { goc, kc, diem, xaDoan } from '../toan.js';
import { hetDa, bac, noTron, hen, baoVung, diemNgam, trongSan, truot, huongLuot, nem, khuat, nguyDoan } from '../chieuchung.js';
import { huongThoat, xaTuong, dangRaChieu as dangRa } from '../maychung.js';
import { thieuNu, themOUe, themHV, csDang, dayRa, chonBan, danhXa as XA, conLuot, HOA, SAO } from '../ngoc.js';
/** Một tia sao vừa trúng: cộng Hy Vọng, hồi máu, bớt hồi chiêu cuối */
const tiaTrung = (tr, u, n = 1) => { themHV(tr, u, n); if (u.n.hoaChuaLanh) tr.hoiMau(u, n * (8 + u.cap + 0.004 * u.mauMax), 'chieu'); if (u.n.troiDaySao && u.nho.muaHet > tr.t && !u.dang) tr.bot(u, 's4', n); };
/** Tách bốn tia từ điểm p, mỗi tia st */
function tach(tr, u, p, st, ma) {
  const ds = u.n.tenDanLoi ? tr.dichs(u).filter(d => d.mau > 0 && kc(d, p) < 4) : []; tr.bao('miNo', { u: u.ben, x: p.x, z: p.z });
  for (let i = 0; i < 4; i++) { const d = ds[i % ds.length] || null; tr.banTen(u, { tu: p, loai: 'tiaMi', hinh: 'tiaMi', huong: Math.PI / 4 + i * Math.PI / 2, dich: d, toc: 13, dai: d ? 6 : 2.6, rong: 0.24, st, loaiST: 'phep', chieu: 's1', ma, xuyenCot: true, khiTrung: () => tiaTrung(tr, u) }); }
}
/** Mira và đồng minh trong tầm */
const phe = (tr, u, r, p = u) => [u, ...tr.bans(u)].filter(b => b.mau > 0 && kc(b, p) <= r + (b === u && p === u ? 9 : 0));
const ketLieu = (tr, u, d) => tr.satThuong(u, d, (d.mau + d.khien.reduce((s, k) => s + k.v, 0)) * 3 + 50, 'chuan', { chieu: 'tuong' });
/** Dựng một bức tường rễ: tâm p, chạy theo hướng h, nửa dài nua */
function reDai(tr, u, p, h, nua, giay) {
  const v = tr.themVat({ loai: 'tuongRe', u: u.ben, x: p.x, z: p.z, g: h, r: nua, song: giay, dat: false, chan: true, cham: 0, can: { x: p.x, z: p.z, dx: Math.sin(h), dz: Math.cos(h), nua, day: 0.28, cua: u.ben, chan: true }, buoc(t, w) {
    if (u.mau <= 0) return void (w.het = 'tan'); if (!u.n.reGai) return; for (const d of t.dichs(u)) { if (w.cham & 1 << d.ben || d.mau <= 0 || d.vang > 0) continue; const s = Math.max(-nua, Math.min(nua, (d.x - w.x) * w.can.dx + (d.z - w.z) * w.can.dz)), k = Math.hypot(d.x - w.x - w.can.dx * s, d.z - w.z - w.can.dz * s); if (k > 0.28 + d.r + 0.08) continue; w.cham |= 1 << d.ben; t.satThuong(u, d, 40 + 8 * u.cap, 'phep', { chieu: 'p', huong: goc(w, d) }); t.lamCham(d, 0.35, 1.2); }
  } }); dayRa(tr, v); return v;
}
// ---------- Vườn Sáng ----------
const capS1 = u => Math.max(0, u.capC.s1 - 1), vuonCua = (tr, u) => tr.vat.filter(v => v.loai === 'vuonSang' && v.u === u.ben && !v.het), dongHoa = (tr, u) => tr.vat.some(v => v.loai === 'dongHoa' && v.u === u.ben && !v.het);
/** Chỗ trồng: được lấn ra vực, nhưng phải còn dính với sàn */
const choVuon = (tr, p) => { const le = q => tr.san.vuc && !tr.coTuong(q) ? 1.7 : -0.8, l = le(p); return { x: Math.max(-tr.bien.w - l, Math.min(tr.bien.w + l, p.x)), z: Math.max(-tr.bien.h - l, Math.min(tr.bien.h + l, p.z)) }; };
function noVuon(tr, u, v) { v.het = 'tan'; tr.bao('miVuonNo', { u: u.ben, x: v.x, z: v.z, r: v.r }); noTron(tr, u, v.x, v.z, v.r, [40, 60, 80, 100, 120][capS1(u)] + 0.25 * u.cs.smpt, { chieu: 's1' }); }
function trong(tr, u, p) {
  const ds = vuonCua(tr, u); if (ds.length >= (u.n.vuonRam ? 5 : 4)) noVuon(tr, u, ds[0]); const q = choVuon(tr, p), r = u.n.datLanh ? 3 : 2.5; tr.bao('miTrong', { u: u.ben, x: q.x, z: q.z, r });
  const v = tr.themVat({ loai: 'vuonSang', u: u.ben, x: q.x, z: q.z, r, song: 8, dat: false, buoc(t, w) {
    if (dongHoa(t, u)) w.t = Math.min(w.t, 6); for (const b of phe(t, u, 99)) if (kc(b, w) <= r && b.nho.vuonT !== t.t) { b.nho.vuonT = t.t; t.hoiMau(b, (u.n.datLanh ? 0.018 : 0.01) * b.mauMax * DT, 'chieu'); }      // đứng trong nhiều vườn chồng nhau cũng chỉ hồi một lần
    for (const p of t.dan) if ((p.u - u.ben) % 2 && !p.het && kc(p, w) < r) p.hamHet = t.t + 0.03;
    if (u.n.vuonGai) for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && kc(d, w) < r) { if (!t.mien(d)) d.cham.push({ m: 0.25, t: 0.03 }); if (!(d.nho.gaiVuon > t.t)) { d.nho.gaiVuon = t.t + 1; t.satThuong(u, d, 20 + 4 * u.cap, 'phep', { chieu: 's1', huong: goc(w, d) }); } }
  } }); tr.lapVuc({ v }); return v;
}
/** Vườn mà L3 sẽ bay tới: gần chỗ ngắm nhất, trong 12 đv */
const vuonDich = (tr, u, p) => vuonCua(tr, u).filter(v => kc(u, v) <= 12 && kc(u, v) > 0.6).sort((a, b) => kc(a, p) - kc(b, p))[0] || null;
export default thieuNu({
  id: 'mira', ngoc: 40, saoId: 'vinhCuuM', tenSao: 'Ánh Sáng Vĩnh Cửu', hoiHoa: u => u.n.nuSaNga ? 0.35 : HOA.hoi,
  so: {
    ten: 'Mira', mau: 0xffd6f0,
    chiso: { mau: [1380, 158], smvl: [52, 2.8], giap: [24, 3.6], khang: [30, 1.5], tocDanh: [0.68, 2.2], tocChay: 3.35, tam: 6.2, mana: [320, 40] },
    danh: { tung: 0.22, thu: 0.2, xa: true, tocDan: 19 }, noiTai: { ten: 'Mũi Tên Hy Vọng' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'tenSang', ten: 'Tên Xuyên Sáng', phim: 'Q', loai: 'phep', hoi: bac(7, 5), mana: 45, tung: 0.24, dai: 9, rong: 0.26, tocDan: 20, st: bac(70, 210), smpt: 0.55, thu: 0.16 },
      s2: { kieu: 'vongTen', ten: 'Vòng Tên', phim: 'E', loai: 'phep', hoi: bac(11, 8), mana: 50, tung: 0.18, r: 3.5, day: 1.5, st: bac(60, 180), smpt: 0.4, thu: 0.2, tuThan: true },
      s3: { kieu: 'buocSang', ten: 'Bước Sáng', phim: 'F', luotDi: true, hoi: bac(13, 10), mana: 45, tung: 0.02, dai: 3.5, thu: 0.04, tuThan: true },
      s4: { kieu: 'nguyenUoc', ten: 'Nguyện Ước Cuối Cùng', phim: 'R', loai: 'phep', hoi: [90, 75, 60], mana: 100, tung: 0.35, xa: 8, vungXa: 1.7, giay: 2.5, st: [480, 720, 960], smpt: 1.55, thu: 0.25 },
    },
  },
  tn: u => [{ n: u.nho.dem || 0, max: u.n.lienTienM ? 2 : 3, mau: '#ffd6f0' }],
  dau(u) { Object.assign(u.nho, { dem: 0, buoc: 0, hoMenh: false, muaHet: 0, cuuBan: false }); if (!u.vai) { u.nho.heOUe = 0.75; if (u.n.nuSaNga) u.nho.nguong = 85; if (u.n.khoiDauSom) u.nho.oue = 30; } },
  /** Không Ai Bị Bỏ Lại: một lần mỗi hiệp, đang ở dạng ⭐ thì cứu mình hoặc đồng minh trong 6 đv */
  giuMang(tr, b, u) { if (!SAO(b) || !b.n.khongAiBoLai || b.nho.cuuBan || b.mau <= 0 || kc(b, u) > 6) return false; b.nho.cuuBan = true; hen(tr, b, 0.02, t => t.hoiMau(u, 0.2 * u.mauMax)); tr.bao('miCuu', { u: u.ben, x: u.x, z: u.z }); return true; },
  noi: {
    buoc(tr, u) { if (u.nho.buoc > 0 && u.hoi.danh > 0) u.hoi.danh = Math.max(0, u.hoi.danh - DT * 0.2); if (u.n.hoMenhM && !u.nho.hoMenh && u.mau > 0 && u.mau < 0.25 * u.mauMax) { u.nho.hoMenh = true; tr.taoKhien(u, 0.2 * u.mauMax, 3); tr.bao('miCuu', { u: u.ben, x: u.x, z: u.z }); } },
    trungDanh(tr, u, d) {
      const n = u.nho; if (n.buoc > 0) { n.buoc--; tr.lamCham(d, 0.2, 1); } if (++n.dem < (u.n.lienTienM ? 2 : 3)) return; n.dem = 0; const st = 20 + 4 * u.cap + 0.25 * u.cs.smpt; tr.bao('miVay', { u: u.ben, x: d.x, z: d.z, giay: 0.16 });
      hen(tr, u, 0.16, t => { if (d.mau > 0 && t.satThuong(u, d, st, 'phep', { chieu: 'donPhep' })) tiaTrung(t, u, 4); });
    },
  },
  kieu: {
    tenSang(tr, u, g, y) {
      const c = g.c; if (g.pha === 'tich') { if (y.huy) { u.gay = null; u.hoi.s1 *= 0.5; return tr.bao('huy', { u: u.ben, ten: 's1' }); } if (y.giu && g.t < c.tich) return; g.keo = Math.min(1, g.t / c.tich); g.pha = 'tung'; g.t = 0; }      // nhánh Kéo Căng: giữ tới 1 giây
      if (!hetDa(g)) return; const he = 1 + 0.5 * (g.keo || 0), st = tr.stChieu(u, 's1') * he, dai = c.dai + 3 * (g.keo || 0); tr.bao('miBan', { u: u.ben, huong: u.g });
      tr.banTen(u, { loai: 's1', hinh: 'tenSang', huong: u.g, toc: c.tocDan + 5 * (g.keo || 0), dai, rong: c.rong, st, loaiST: 'phep', xuyen: true, khiTrung(t, _, d, p) { if (u.n.ghimSaoM && xaTuong(t, d, p.huong, 1.7) < 1.5) { t.troiChan(d, 0.7); t.bao('miGhim', { u: u.ben, x: d.x, z: d.z }); } },
        khiHet: (t, _, d, p) => tach(t, u, trongSan(t, diem(p, p.huong + Math.PI, 0.7), 0.4), st * 0.25, p.ma) }); tr.thuChieu(u, g);
    },
    vongTen(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's2'), p = { x: u.x, z: u.z }; tr.bao('miVong', { u: u.ben, x: p.x, z: p.z, r: c.r }); noTron(tr, u, p.x, p.z, c.r, st, { chieu: 's2', day: c.day });
      if (u.n.vongKep) hen(tr, u, 0.35, t => { if (u.mau <= 0) return; t.bao('miVong', { u: u.ben, x: u.x, z: u.z, r: c.r }); noTron(t, u, u.x, u.z, c.r, st * 0.5, { chieu: 's2' }); }); tr.thuChieu(u, g);
    },
    buocSang(tr, u, g, y) { if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y); u.nho.buoc = 3; if (u.n.buocKhongDung) tr.hoiMau(u, 0.03 * u.mauMax); tr.bao('miBuoc', { u: u.ben, x: u.x, z: u.z, huong: g.h }); } if (g.pha === 'nhay' && truot(tr, u, g, g.h, g.c.dai, 0.2)) tr.thuChieu(u, g); },
    nguyenUoc(tr, u, g) {
      const c = g.c; if (u.n.nguyenUocDon && g.pha === 'tung' && !g.bao) { g.bao = true; const p = diem(u, u.g, 30); nguyDoan(tr, u, [u.x, u.z, p.x, p.z], 0.6, c.tung, 2.4); tr.bao('miNham', { u: u.ben, huong: u.g, giay: c.tung }); }
      if (!hetDa(g)) return; themOUe(tr, u, 40); themHV(tr, u, 25);
      if (u.n.nguyenUocDon) { u.no = 1; tr.bao('miBan', { u: u.ben, huong: u.g, to: true }); tr.banTen(u, { loai: 's4', hinh: 'tenUoc', huong: u.g, toc: 34, dai: 32, rong: 0.6, st: tr.stChieu(u, 's4'), loaiST: 'phep', xuyen: true, xuyenCot: true }); return tr.thuChieu(u, g); }
      const p = diemNgam(tr, u, g, 0), giay = u.n.troiDaySao ? 4 : c.giay, nhip = Math.round(giay / 0.25), st = tr.stChieu(u, 's4') * (u.n.troiDaySao ? 1.25 : 1) / nhip; u.no = giay; u.nho.muaHet = tr.t + giay; tr.bao('miMua', { u: u.ben, x: p.x, z: p.z, r: c.vungXa, giay });
      tr.themVat({ loai: 'muaTen', u: u.ben, x: p.x, z: p.z, r: c.vungXa, nguy: c.vungXa + 0.3, nguyNang: 1.2, song: giay + 0.02, dat: false, moc: 0.25, buoc(t, v) {
        const d = t.dich(u); if (d.mau > 0 && !(d.vang > 0) && t.thay(u, d)) { const k = kc(v, d), s = Math.min(k, 3.1 * DT), h = goc(v, d); v.x += Math.sin(h) * s; v.z += Math.cos(h) * s; } if ((v.moc -= DT) > 0) return; v.moc += 0.25; noTron(t, u, v.x, v.z, v.r, st, { chieu: 's4', sau: e => t.lamCham(e, 0.25, 0.4) });
      } }); tr.thuChieu(u, g);
    },
  },
  ai: {
    neKhien: 4.6, cuLy: () => 5.7, tha: o => o.u.gay.t > (o.sat && o.k < 3 ? 0.2 : 0.85), giu: (o, k) => k === 's1' && !!o.u.gt.chieu.s1.giu && !(o.sat && o.k < 3),
    chon(o) {
      const { u, d, k, co, tran } = o; if (co('s3') && o.sat && k < 2.6 && u.hoi.s2 > 0.5) { o.y.ngamDat = huongThoat(tran, u, d, 3.5); return 's3'; } if (co('s2') && k < (o.sat ? 2.9 : 2)) return 's2';
      const lao = conLuot(o);
      if (co('s4') && k < 7.5 && !o.rinh && (o.ketD || (o.chamD && !u.n.nguyenUocDon) || (o.chet('s4', 0.8) && !lao) || (o.mauD < 0.7 && !lao && o.so < 0.05) || (u.n.nguyenUocDon && o.mauD < 0.6 && o.so < 0.04))) return 's4'; if (co('s1') && o.nhin && k < 8.4 && (o.tuongD < 1.6 || o.ketD || o.chamD || o.so < 0.07)) return 's1'; return null;
    },
  },
  // ---------- THIÊN ĐƯỜNG ĐEN ----------
  pt: {
    ten: 'Thiên Đường Đen',
    chieu: {
      s1: { kieu: 'tayTrang', ten: 'Bàn Tay Trắng', phim: 'Q', loai: 'phep', hoi: [6], tung: 0.3, dai: 8, rong: 0.55, tocDan: 15, keo: 3, st: bac(100, 260), smpt: 0.6, thu: 0.2 },
      s2: { kieu: 'vongOm', ten: 'Vòng Ôm', phim: 'E', loai: 'phep', hoi: [9], tung: 0.7, tam: 3.5, goc: 360, st: bac(120, 320), smpt: 0.7, troi: 1, thu: 0.25 },
      s3: { kieu: 'muaNguoc', ten: 'Mưa Ngược', phim: 'F', loai: 'phep', hoi: [12], tung: 0.25, xa: 8, vungXa: 1, so: 6, st: bac(60, 160), smpt: 0.3, thu: 0.2 },
      s4: { kieu: 'cuuRoiHet', ten: 'Cứu Rỗi Tất Cả', phim: 'R', loai: 'phep', hoi: [30], tung: 1, tam: 5, goc: 360, giay: 1.5, st: [450, 675, 900], smpt: 1.5, giet: [0.08, 0.11, 0.14], thu: 0.3, tuThan: true, liLuc: true },
      p: { kieu: 'reTroi', ten: 'Rễ Trồi', phim: 'Shift', loai: 'phep', hoi: [8], tung: 0.25, xa: 6, giay: 3, thu: 0.15 },
    },
    tieu: (tr, u) => u.n.datMe ? 0.013 : HOA.tieu,
    vao(tr, u) { const c = u.gt.chieu; u.gt.danh = { tung: 0.3, thu: 0.24, xa: false }; u.cs.tam = 3; u.cs.tocChay *= 2.4 / 3.35; u.khangDay = Math.min(0.9, u.khangDay + 0.6); u.r = 0.75; if (u.n.tayDai) c.s1.dai = 10; if (u.n.haiBanTay) c.s1.luot = 2; if (u.n.omTron) c.s2.tam = 4.5; },
    noi: {
      buoc(tr, u) {
        const n = u.nho, s = Math.min(2.1, 0.3 + 0.12 * (tr.t - n.ptLuc)) * (u.n.sucHut ? 1.5 : 1); n.hut = s;
        for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !d.bay && !d.bat && !(d.neo > 0) && !d.khongDay && !tr.mien(d) && kc(u, d) > u.r + d.r + 0.5) { const h = goc(d, u); tr.nhich(d, Math.sin(h) * s * DT, Math.cos(h) * s * DT); }
        for (const p of tr.dan) if ((p.u - u.ben) % 2 && !p.het && !p.no && p.rong < 0.3 && kc(p, u) < 2) { p.het = true; if (u.n.hatDoi) tr.hoiMau(u, 0.01 * u.mauMax, 'chieu'); tr.bao('miNuot', { u: u.ben, x: p.x, z: p.z }); }
      },
      nhan: (tr, u, d) => u.n.omTron && d.troi > 0 ? 1.15 : 1,
      trungDanh(tr, u, d) { tr.bao('miSong', { u: u.ben, x: d.x, z: d.z }); },
    },
    kieu: {
      tayTrang(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.banTen(u, { loai: 's1', hinh: 'tayTrang', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's1'), loaiST: 'phep', khiTrung(t, _, d) { if (d.mau > 0) nem(t, u, d, goc(d, u), Math.max(0.05, Math.min(c.keo, kc(u, d) - 1.6)), { giay: 0.3 }); } }); tr.bao('miTay', { u: u.ben, huong: u.g }); tr.thuChieu(u, g); },
      vongOm(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.bao('miOm', { u: u.ben, x: u.x, z: u.z, r: c.tam }); noTron(tr, u, u.x, u.z, c.tam, tr.stChieu(u, 's2'), { chieu: 's2', sau: d => tr.troiChan(d, c.troi) }); tr.thuChieu(u, g); },
      muaNguoc(tr, u, g) {
        if (!hetDa(g)) return; const c = g.c, q = diemNgam(tr, u, g, 0), st = tr.stChieu(u, 's3'), a0 = tr.rnd() * 6.28;
        for (let i = 0; i < c.so; i++) { const p = trongSan(tr, i ? diem(q, a0 + i * Math.PI * 2 / (c.so - 1), 1.75) : q, 0.3), tre = 0.6 + i * 0.13; baoVung(tr, u, p, c.vungXa, tre, 1.2); tr.bao('miCotBao', { u: u.ben, x: p.x, z: p.z, r: c.vungXa, giay: tre }); hen(tr, u, tre, t => { t.bao('miCot', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); noTron(t, u, p.x, p.z, c.vungXa, st, { chieu: 's3' }); }); } tr.thuChieu(u, g);
      },
      cuuRoiHet(tr, u, g) {
        const c = g.c; if (!g.bao) { g.bao = true; baoVung(tr, u, u, c.tam, c.tung, 2.6); u.no = 3; tr.bao('miNghieng', { u: u.ben, x: u.x, z: u.z, r: c.tam, giay: c.tung }); } if (hetDa(g)) { g.pha = 'hut'; g.t = 0; g.moc = 0; tr.bao('miHut', { u: u.ben, x: u.x, z: u.z, r: c.tam, giay: c.giay }); } if (g.pha !== 'hut') return;
        for (const d of tr.dichs(u)) { const k = kc(u, d); if (d.mau <= 0 || d.vang > 0 || d.bat || d.neo > 0 || d.khongDay || tr.mien(d) || k > c.tam + d.r || k < 1.5 + 0.05) continue; const s = Math.min(k - 1.5, (3.2 + 2.6 * g.t) * DT), h = goc(d, u); if (d.bay) d.bay = null; tr.nhich(d, Math.sin(h) * s, Math.cos(h) * s); }
        if (g.t >= g.moc) { g.moc += c.giay / 6; noTron(tr, u, u.x, u.z, c.tam, tr.stChieu(u, 's4') / 6, { chieu: 's4' }); }
        if (g.t < c.giay) return; const nguong = c.giet[Math.max(0, u.capC.s4 - 1)] + (u.n.duCho ? 0.03 : 0); for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !(d.mienST > 0) && kc(u, d) < c.tam + d.r && d.mau < nguong * d.mauMax) { tr.bao('miNuotNg', { u: u.ben, d: d.ben, x: d.x, z: d.z }); ketLieu(tr, u, d); if (d.mau <= 0 && u.n.duCho) tr.hoiMau(u, 0.25 * u.mauMax); } tr.thuChieu(u, g);
      },
      reTroi(tr, u, g) {
        if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g, 1.2), h = u.g; tr.bao('miRe', { u: u.ben, x: p.x, z: p.z }); if (u.n.vuonKin) { reDai(tr, u, diem(p, h, 1.7), h + Math.PI / 2, 2, c.giay); for (const s of [-1, 1]) reDai(tr, u, diem(diem(p, h, 0.2), h + s * Math.PI / 2, 2), h, 1.6, c.giay); } else reDai(tr, u, p, h + Math.PI / 2, 2, c.giay); tr.thuChieu(u, g);
      },
    },
    ai: { cuLy: () => 2.6, toi: o => o.k > 4.5 && Math.hypot(o.u.x, o.u.z) > 1.2 && o.mauD > 0.3 ? { x: 0, z: 0 } : null,
      chon(o) {
        const { u, k, co } = o; if (co('s4') && k < 4.2 && (o.mauD < 0.35 || o.ketD || (k < 2.6 && o.so < 0.05))) return 's4'; if (co('s2') && k < u.gt.chieu.s2.tam - 0.3) return 's2'; if (co('p') && k > 2 && k < 5 && u.hoi.s1 < 1) { o.y.xa = Math.min(6, k + 1.5); return 'p'; }      // tường mọc sau lưng địch, không chặn đường kéo
        if (co('s1') && k > 2.2 && k < u.gt.chieu.s1.dai - 0.5 && o.nhin && (o.chamD || o.so < 0.2)) return 's1'; if (co('s3') && k < 8 && (o.ketD || o.so < 0.08)) return 's3'; return null;
      } },
  },
  // ---------- ⭐ ÁNH SÁNG VĨNH CỬU ----------
  sao: {
    mau: '#ffe9a0',
    chieu: {
      s1: { kieu: 'gieoHV', ten: 'Gieo Hy Vọng', phim: 'Q', loai: 'phep', hoi: [3.5], tung: 0.2, dai: 9, rong: 0.28, tocDan: 21, st: bac(85, 230), smpt: 0.52, thu: 0.14 },
      s2: { kieu: 'cauVong', ten: 'Cầu Vồng', phim: 'E', loai: 'phep', giu: true, haiKieu: 'chạm: màn chắn ngang trước mặt; giữ rồi thả: bắc cầu từ chân tới chỗ ngắm', hoi: [9], tich: 0.25, cham: 0.2, tung: 0.08, xa: 8, dai: 8, giay: 4, day: 1.5, st: bac(60, 170), smpt: 0.35, thu: 0.14 },
      s3: { kieu: 'hoaNoi', ten: 'Hoa Nở Nơi Người Đến', phim: 'F', loai: 'phep', luotDi: true, hoi: [7], tung: 0.02, xa: 12, dai: 4, day: 2, khien: bac(60, 170), smptK: 0.35, thu: 0.05, tuThan: true, khiKC: true },
      s4: { kieu: 'theGioiHoa', ten: 'Thế Giới Không Ai Phải Khóc', phim: 'R', loai: 'phep', hoi: [99], tung: 1, giay: 5, st: [70, 105, 140], smpt: 0.22, hoiM: [0.2, 0.25, 0.3], thu: 0.2, tuThan: true, liLuc: true },
      p: { kieu: 'nangDat', ten: 'Nâng Đất', phim: 'Shift', loai: 'phep', hoi: [9], tung: 0.12, xa: 7, giay: 4, thu: 0.1 },
    },
    lau: u => u.n.vinhCuuLau ? 20 : 0, con: u => u.n.giuLua ? 25 : 0,
    tn: (u, tr) => [{ n: 0, max: 0, chu: `🌼${u.nho.soVuon || 0}`, mau: '#ffe9a0' }],
    vao(tr, u) { csDang(u, { tam: 1, tocChay: 0.1 * u.cs.tocChay }); u.bayLa = true; if (u.n.haiLoiVe) u.gt.chieu.s3.luot = 2; },
    noi: {
      buoc(tr, u) { u.nho.soVuon = vuonCua(tr, u).length; },
      /** Vườn Đáp Lời: mỗi vườn quanh mục tiêu bắn thêm một tia bằng 25% đòn vừa trúng */
      trungDanh(tr, u, d, ca) { if (d.dang === 'pt') d.nho.matDoi = tr.t + 2; if (!(d.mau > 0)) return; for (const v of vuonCua(tr, u)) if (kc(v, d) < 7) { tr.bao('miDap', { u: u.ben, x: v.x, z: v.z }); tr.banTen(u, { tu: v, loai: 'tiaMi', hinh: 'tiaMi', huong: goc(v, d), dich: d, toc: 17, dai: 10, rong: 0.24, st: ca * 0.25, loaiST: 'phep', chieu: 'donPhep', xuyenCot: true, khiTrung: () => tiaTrung(tr, u) }); } },
    },
    kieu: {
      gieoHV(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.bao('miQuat', { u: u.ben, huong: u.g }); tr.banTen(u, { loai: 's1', hinh: 'tenSao', huong: u.g, toc: c.tocDan, dai: Math.min(c.dai, Math.max(2.5, g.xa + 0.8)), rong: c.rong, st: tr.stChieu(u, 's1'), loaiST: 'phep', khiHet: (t, _, d, p) => { if (u.mau > 0) trong(t, u, p); } }); tr.thuChieu(u, g); },
      /** Chạm: màn chắn ngang trước mặt. Giữ rồi thả: cầu bắc dọc từ chân Mira tới chỗ ngắm, qua được vực */
      cauVong(tr, u, g, y) {
        const c = g.c; if (g.pha === 'tich') { if (y.huy) { u.gay = null; u.hoi.s2 *= 0.3; return tr.bao('huy', { u: u.ben, ten: 's2' }); } if (y.giu && g.t < 3) { g.yenTay = y.chuaKeo === true; return; } g.doc = g.t >= c.tich && !g.yenTay; g.pha = 'tung'; g.t = 0; } if (!hetDa(g)) return;
        const h = u.g, xa = Math.max(2.2, Math.min(c.xa, g.xa)), D = g.doc ? [u.x, u.z, u.x + Math.sin(h) * xa, u.z + Math.cos(h) * xa] : (p => { const a = diem(p, h - Math.PI / 2, c.dai / 2), b = diem(p, h + Math.PI / 2, c.dai / 2); return [a.x, a.z, b.x, b.z]; })(diem(u, h, Math.min(xa, 2.6))), dai = Math.hypot(D[2] - D[0], D[3] - D[1]), G = Math.atan2(D[2] - D[0], D[3] - D[1]), st = tr.stChieu(u, 's2'), x = (D[0] + D[2]) / 2, z = (D[1] + D[3]) / 2; tr.bao('miCau', { u: u.ben, x, z, g: G, dai });
        const v = tr.themVat({ loai: 'cauVong', u: u.ben, x, z, g: G, r: dai / 2, doan: D, song: c.giay, dat: false, chan: true, can: { x, z, dx: Math.sin(G), dz: Math.cos(G), nua: dai / 2, day: 0.3, cua: u.ben, chan: true }, cham: {}, buoc(t, w) {
          for (const b of phe(t, u, 99)) if (xaDoan(b, ...D) < 0.9) b.nhanh.push({ m: 0.4, t: 0.03 });
          for (const d of t.dichs(u)) { if (d.mau <= 0 || d.vang > 0 || t.t < (w.cham[d.ben] || 0) || xaDoan(d, ...D) > 0.3 + d.r + 0.1) continue; w.cham[d.ben] = t.t + 0.8; const k = (d.x - x) * Math.cos(G) - (d.z - z) * Math.sin(G), q = G + (k > 0 ? Math.PI / 2 : -Math.PI / 2); t.bao('miCham2', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, st, 'phep', { chieu: 's2', huong: q }); if (d.mau > 0) t.day(d, q, c.day, u); }
        } }); tr.lapVuc({ v, doan: D, nua: 0.85, phe: u.phe }); dayRa(tr, v); tr.thuChieu(u, g);
      },
      hoaNoi(tr, u, g, y) {
        const c = g.c; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.v = vuonDich(tr, u, diem(u, y.ngam ?? u.g, Math.min(12, g.xa))); g.tu = { x: u.x, z: u.z }; g.h = g.v ? goc(u, g.v) : huongLuot(u, y); tr.bao('miCanh', { u: u.ben, x: u.x, z: u.z, huong: g.h, x1: g.v?.x, z1: g.v?.z }); } if (g.pha !== 'nhay') return; khuat(u, 0.1); u.hienV = false;
        if (g.v) { const s = Math.min(1, g.t / 0.4), p = { x: g.tu.x + (g.v.x - g.tu.x) * s, z: g.tu.z + (g.v.z - g.tu.z) * s }; u.x = u.x0 = p.x; u.z = u.z0 = p.z; if (s < 1) return; } else if (!truot(tr, u, g, g.h, c.dai, 0.35) && g.t < 0.5) return;
        u.vang = 0; const v = g.v && !g.v.het ? g.v : g.v ? null : trong(tr, u, u); tr.nhich(u, 0, 0); if (g.v && v) { v.t = Math.min(v.t, 4); const k0 = c.khien[Math.max(0, u.capC.s3 - 1)] + c.smptK * u.cs.smpt; tr.bao('miKhiet', { u: u.ben, x: v.x, z: v.z, r: v.r }); for (const b of phe(tr, u, 99)) if (kc(b, v) <= v.r + 0.3) { tr.giaiKC(b); tr.taoKhien(b, k0 + 0.05 * b.mauMax, 3); } for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && kc(d, v) < v.r + d.r) tr.day(d, goc(v, d), c.day, u); } tr.thuChieu(u, g);
      },
      /** Cả sân thành đồng hoa: vực được lấp, vườn không tắt, mưa tên sáng rơi vào chỗ địch đang đứng */
      theGioiHoa(tr, u, g) {
        const c = g.c, n = u.nho; if (!g.bao) { g.bao = true; u.no = c.tung + c.giay; tr.bao('miRang', { u: u.ben, x: u.x, z: u.z, giay: c.tung }); } if (!hetDa(g)) return; const st = tr.stChieu(u, 's4'), hoi = c.hoiM[Math.max(0, u.capC.s4 - 1)]; let moc = 0, so = 0; if (!u.n.muiTenCuoi) n.saoHet = Math.min(n.saoHet, tr.t + c.giay + 2); tr.bao('miDongHoa', { u: u.ben, x: u.x, z: u.z, giay: c.giay });
        const v = tr.themVat({ loai: 'dongHoa', u: u.ben, x: 0, z: 0, r: 1, song: c.giay, dat: false, buoc(t, w) {
          for (const b of phe(t, u, 99)) t.hoiMau(b, hoi * b.mauMax * DT / c.giay, 'chieu'); if (u.mau <= 0) return void (w.het = 'tan'); if ((moc -= DT) > 0 || so >= 10) return; moc += 0.5; so++; const to = u.n.muiTenCuoi && so === 10 ? 2 : 1;
          for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0)) { const p = { x: d.x, z: d.z }, R = 1.2 * to; baoVung(t, u, p, R, 0.4, 1.4); t.bao('miSaoRoi', { u: u.ben, ...p, r: R, giay: 0.4 }); hen(t, u, 0.4, q => { q.bao('miSaoNo', { u: u.ben, ...p, r: R }); noTron(q, u, p.x, p.z, R, st * to, { chieu: 's4' }); }); }
        } }); if (tr.san.vuc) tr.lapVuc({ v, toan: true }); tr.thuChieu(u, g);
      },
      /** Bệ đất sáng: cột thật trong 4 giây, chắn cả hai phe. Không mọc được trên vực */
      nangDat(tr, u, g) {
        if (!hetDa(g)) return; const c = g.c, p = trongSan(tr, diemNgam(tr, u, g, 1.3), 0.8), R = 0.75; tr.bao('miDat', { u: u.ben, x: p.x, z: p.z, r: R }); for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && kc(d, p) < R + d.r) tr.hatTung(d, 0.5);
        const C = { x: p.x, z: p.z, r: R, be: true }, bo = t => { const i = t.san.cot.indexOf(C); if (i >= 0) t.san.cot.splice(i, 1); }; tr.san.cot.push(C); tr.themVat({ loai: 'beDat', u: u.ben, x: p.x, z: p.z, r: R, song: c.giay, dat: false, tan: bo }); for (const q of tr.tuong) if (q.mau > 0 && !q.bay && kc(q, p) < R + q.r) { if (kc(q, p) < 0.05) q.x += 0.1; tr.nhich(q, 0, 0); } tr.thuChieu(u, g);
      },
    },
    /** Trồng ba vườn trước, quanh chỗ địch hay đứng, rồi mới đánh thường */
    ai: { cuLy: () => 6.2, giu: () => false, chon(o) {
      const { u, d, k, co, tran } = o, con = u.nho.saoHet - tran.t, ds = vuonCua(tran, u), gan = ds.filter(v => kc(v, d) < 7).length, giay5 = o.mauU < 0.4 || con < 7; if (co('s4') && k < 11 && (giay5 || o.chet('s4', 5))) return 's4';
      const ban = tran.bans(u).find(b => b.mau > 0 && b.mau < 0.35 * b.mauMax && ds.some(v => kc(v, b) < v.r)), xa = ds.filter(v => kc(v, d) > 3.6 && kc(u, v) > 1.5 && kc(u, v) < 12).sort((a, b) => kc(b, d) - kc(a, d))[0];
      if (co('s3') && ((o.sat && k < 2.8) || (o.mauU < 0.4 && k < 4) || ban)) { const v = ban ? ds.find(v => kc(v, ban) < v.r) : xa; if (v) { o.y.ngamDat = goc(u, v); o.y.xa = kc(u, v); return 's3'; } if (!ds.length) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; } }
      if (co('s2') && k < 4.4 && k > 1.2 && (dangRa(o) || (o.sat && o.so < 0.2) || tran.dan.some(p => (p.u - u.ben) % 2 && p.loai !== 'thuong' && kc(p, u) < 5))) { o.y.xa = Math.min(2.4, k * 0.6); return 's2'; }
      if (co('p') && k < 7 && k > 2 && ((o.lui > 2.5 && o.ketD) || (o.mauD < 0.35 && o.so < 0.2) || (o.sat && k < 3.4 && o.so < 0.1))) { o.y.xa = o.sat && k < 3.4 ? k * 0.55 : Math.min(7, k + 1.3); return 'p'; }
      if (co('s1') && k < 9.5 && (gan < 3 || o.nhin && (o.so < 0.12 || o.mauD < 0.3))) { o.y.xa = k + 1; return 's1'; } return null; } },
  },
  nhanh: {
    3: [{ id: 'lienTienM', ten: 'Liên Tiễn', mota: 'Cứ 2 đòn là tách tia thay vì 3' }, { id: 'nuSaNga', ten: 'Nụ Sa Ngã', mota: 'Hóa phù thủy từ 85 Ô Uế, hồi 35% máu thay vì 25%' }, { id: 'vinhCuuM', ten: '⭐ Ánh Sáng Vĩnh Cửu', mota: 'Không bao giờ hóa phù thủy. Ngọc đầy thì mọc cánh 14 giây, bộ chiêu mới, dùng lại nhiều lần mỗi hiệp' }],
    6: [{ id: 'tenDanLoi', ten: 'Tên Dẫn Lối', mota: 'Tia tách tự đuổi địch trong 4 đv' }, { id: 'hoaChuaLanh', ten: 'Hoa Chữa Lành', mota: 'Mỗi tia tách trúng hồi 8 +1/cấp +0,4% máu tối đa' }, { id: 'ghimSaoM', ten: 'Ghim Sao', mota: 'S1 trúng địch đứng trước tường trong 1,5 đv: trói 0,7s' }],
    9: [{ id: 'vongKep', ten: 'Vòng Kép', mota: 'S2 bắn hai vòng, vòng sau 50% và không đẩy' }, { id: 'hoMenhM', ten: 'Hộ Mệnh', mota: 'Dưới 25% máu nhận khiên 20% máu tối đa 3s, mỗi hiệp một lần' }, { id: 'keoCangM', ten: 'Kéo Căng', mota: 'S1 giữ được tới 1s: tối đa +50% sát thương, xa thêm 3 đv', ap(u) { Object.assign(u.gt.chieu.s1, { giu: true, tich: 1, cham: 0.3, tung: 0.06 }); } }],
    12: [{ id: 'troiDaySao', ten: 'Trời Đầy Sao', mota: 'S4 dài 4s, mỗi tia tách trúng trong lúc đó bớt 1s hồi S4' }, { id: 'buocKhongDung', ten: 'Bước Không Dừng', mota: 'S3 có 2 lượt, mỗi lần lướt hồi 3% máu', ap(u) { u.gt.chieu.s3.luot = 2; } }, { id: 'nguyenUocDon', ten: 'Nguyện Ước Đơn Độc', mota: 'S4 thành một mũi tên xuyên cả sân: báo 0,8s, 600/900/1200 +200% SMPT', ap(u) { Object.assign(u.gt.chieu.s4, { tung: 0.8, st: [600, 900, 1200], smpt: 2, dai: 22 }); } }],
  },
  cayPT: {
    6: [{ id: 'tayDai', ten: 'Tay Dài', mota: 'Bàn Tay Trắng xa 10 đv' }, { id: 'reGai', ten: 'Rễ Gai', mota: 'Ai chạm tường rễ nhận 40 +8/cấp và chậm 35%' }, { id: 'hatDoi', ten: 'Hạt Đói', mota: 'Mỗi viên đạn bị nuốt hồi 1% máu' }],
    9: [{ id: 'haiBanTay', ten: 'Hai Bàn Tay', mota: 'Bàn Tay Trắng có 2 lượt' }, { id: 'vuonKin', ten: 'Vườn Kín', mota: 'Rễ Trồi dựng hình chữ U quanh điểm chọn' }, { id: 'datMe', ten: 'Đất Mẹ', mota: 'Tự mất máu còn 1,3% mỗi giây' }],
    12: [{ id: 'sucHut', ten: 'Sức Hút Vô Tận', mota: 'Lực hút của nội tại mạnh gấp rưỡi' }, { id: 'omTron', ten: 'Ôm Trọn', mota: 'Vòng Ôm rộng 4,5 đv, kẻ bị trói nhận +15% sát thương' }, { id: 'duCho', ten: 'Thiên Đường Đủ Chỗ', mota: 'Chiêu cuối kết liễu thêm 3% ngưỡng; kết liễu được thì hồi 25% máu' }],
  },
  caySao: {
    6: [{ id: 'vuonRam', ten: 'Vườn Rậm', mota: 'Tối đa 5 vườn' }, { id: 'datLanh', ten: 'Đất Lành', mota: 'Vườn hồi 1,8% mỗi giây, rộng 3 đv' }, { id: 'khoiDauSom', ten: 'Khởi Đầu Sớm', mota: 'Vào hiệp với 30 Hy Vọng' }],
    9: [{ id: 'vuonGai', ten: 'Vườn Gai', mota: 'Địch đứng trong vườn chậm 25%, mỗi giây chịu 20 +4/cấp' }, { id: 'haiLoiVe', ten: 'Hai Lối Về', mota: 'Hoa Nở Nơi Người Đến có 2 lượt' }, { id: 'giuLua', ten: 'Giữ Lửa', mota: 'Hết dạng còn lại 25 Hy Vọng' }],
    12: [{ id: 'muiTenCuoi', ten: 'Mũi Tên Cuối', mota: 'Chiêu cuối không rút ngắn dạng nữa, mũi tên thứ 10 to gấp đôi' }, { id: 'khongAiBoLai', ten: 'Không Ai Bị Bỏ Lại', mota: 'Một lần mỗi hiệp, đang ở dạng này: Mira hoặc đồng minh trong 6 đv chịu đòn chí tử thì còn 1 máu và hồi 20%' }, { id: 'vinhCuuLau', ten: 'Vĩnh Cửu', mota: 'Dạng kéo dài 20s' }],
  },
  /** Máy chọn nhánh cấp 3: Võ Đài thì ⭐; Solo gặp kẻ áp sát thì Nụ Sa Ngã; còn lại Liên Tiễn */
  chonNhanh: (c, { vd, dich, rnd }) => c !== 3 || rnd() < 0.2 ? undefined : vd ? 2 : dich.some(b => !XA(b.id)) ? 1 : 0,
  lenh: { ten: 'Ước đi!', hinh: '🌠', chieu: 's4', mota: 'Dùng chiêu cuối khi có thể' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [2, 0], 6: [0, 1], 9: [2, 1], 12: [0, 2], 106: [0, 1], 109: [2, 0], 112: [2, 1], 206: [0, 2], 209: [2, 1], 212: [2, 0] } },
});
