// TESLA, cột thu lôi. Luật theo DOT_9.md mục 3. Mỗi cột là một dấu chấm, nối lại thành lồng điện.
import { DT } from '../data.js';
import { goc, kc, diem, lechGoc, xaDoan } from '../toan.js';
import { hetDa, bac, vung, quat, noTron, trongSan, diemNgam, truot, huongLuot, hien, nguyDoan } from '../chieuchung.js';
import { nghiChung, huongThoat } from '../maychung.js';
const cot = (tr, u) => tr.vat.filter(v => v.loai === 'cotTesla' && v.u === u.ben && !v.het);
const maxCot = u => u.n.sieuDan ? 6 : 4;
const noiDuoc = u => u.n.dayCaoThe ? 9 : 7;
const doi = (ds, xa) => ds.flatMap((a, i) => ds.slice(i + 1).filter(b => kc(a, b) <= xa).map(b => [a, b]));
const trongTG = (p, a, b, c) => { const k = (m, n) => (n.x - m.x) * (p.z - m.z) - (n.z - m.z) * (p.x - m.x), x = k(a, b), y = k(b, c), z = k(c, a); return (x >= 0 && y >= 0 && z >= 0) || (x <= 0 && y <= 0 && z <= 0); };
const giuaBa = (ds, p) => ds.some((a, i) => ds.some((b, j) => j > i && ds.some((c, l) => l > j && trongTG(p, a, b, c))));
export const trongLuoi = (ds, p) => ds.length === 1 ? kc(ds[0], p) < 2.2 : giuaBa(ds, p) || doi(ds, 99).some(([a, b]) => xaDoan(p, a.x, a.z, b.x, b.z) < 1.1);
/** Tích Điện: đủ 4 thì giật */
function tichDien(tr, u, d) {
  const n = u.nho; if (tr.t < (n.dienLuc || 0) || d.mau <= 0) return; n.dienLuc = tr.t + 0.25; const D = d.nho.dienT && d.nho.dienT.het > tr.t ? d.nho.dienT : (d.nho.dienT = { n: 0, het: 0 }); D.n++; D.het = tr.t + 5; tr.bao('teDien', { u: u.ben, x: d.x, z: d.z, n: D.n }); if (D.n < 4) return;
  d.nho.dienT = null; tr.bao('teSoc', { u: u.ben, x: d.x, z: d.z }); if (tr.satThuong(u, d, 40 + 8 * u.cap + 0.3 * u.cs.smpt, 'phep', { chieu: 'mon' })) tr.choang(d, u.n.doanMach ? 0.7 : 0.4);
}
function camCot(tr, u, p, sac = 0) {
  const ds = cot(tr, u); if (ds.length >= maxCot(u)) ds[0].het = 'tan'; const q = trongSan(tr, p, 0.45);
  return tr.themVat({ loai: 'cotTesla', u: u.ben, x: q.x, z: q.z, r: 0.32, giap: 20, mauMax: (180 + 25 * u.cap) * (u.n.cotThep ? 1.8 : 1), song: 20, sac, nghi: 0, tu: 1.5, nguy: 0, nguyNang: 0.9, buoc(t, v) {
    const d = t.dich(u), bao = u.nho.baoHet > t.t; v.sac = bao ? 1 : Math.min(1, v.sac + DT / (u.n.quaTaiT ? 1.8 : 3)); v.nghi -= DT; v.nguy = v.sac >= 1 ? 1.75 : 0;
    if (u.n.cotDiDong && d.mau > 0 && !(d.vang > 0) && kc(v, d) > 1.3) { const h = goc(v, d); v.x += Math.sin(h) * 0.45 * DT; v.z += Math.cos(h) * 0.45 * DT; }
    if (v.sac < 1 || d.mau <= 0 || d.vang > 0) return; const k = kc(v, d) - d.r * 0.5;
    if (k < 1.5 && v.nghi <= 0) { v.nghi = 1; if (!bao) v.sac = 0; t.bao('teGiat', { u: u.ben, id: v.id, x: v.x, z: v.z, x1: d.x, z1: d.z }); if (t.satThuong(u, d, t.stChieu(u, 's1'), 'phep', { chieu: 's1', huong: goc(v, d) })) { t.lamCham(d, 0.3, 1.5); if (u.n.sacNguoc) t.hoiMau(u, 0.015 * u.mauMax); } }
    else if (u.n.cuonTesla && k < 3 && (v.tu -= DT) <= 0) { v.tu = 3; t.bao('teGiat', { u: u.ben, id: v.id, x: v.x, z: v.z, x1: d.x, z1: d.z, nho: true }); t.satThuong(u, d, 0.35 * t.stChieu(u, 's1'), 'phep', { chieu: 's1', huong: goc(v, d) }); }
  }, vo(t, v) { t.bao('teVo', { u: u.ben, x: v.x, z: v.z }); } });
}
export default {
  id: 'tesla',
  so: {
    ten: 'Tesla', mau: 0x7fd4ff,
    chiso: { mau: [1420, 162], smvl: [53, 2.9], giap: [25, 3.7], khang: [31, 1.5], tocDanh: [0.64, 1.8], tocChay: 3.35, tam: 5.2, mana: [400, 48] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 24 }, noiTai: { ten: 'Tích Điện' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'camCotT', ten: 'Cắm Cột', phim: 'Q', loai: 'phep', luot: 2, cach: 0.35, hoi: bac(7, 5), mana: 45, tung: 0.16, xa: 6, vungXa: 1.5, st: bac(60, 180), smpt: 0.5, thu: 0.12, di: 0.5 },
      s2: { kieu: 'luoiDienT', ten: 'Lưới Điện', phim: 'E', loai: 'phep', hoi: bac(11, 8), mana: 55, tung: 0.14, giay: 2.5, st: bac(70, 190), smpt: 0.45, thu: 0.16, tuThan: true, di: 0.4 },
      s3: { kieu: 'doiCotT', ten: 'Dời Cột', phim: 'F', loai: 'phep', luotDi: true, hoi: bac(14, 10), mana: 50, tung: 0.08, xa: 9, no: 2.5, day: 1.5, st: bac(60, 180), smpt: 0.2, thu: 0.08, tuThan: true },
      s4: { kieu: 'baoDienTu', ten: 'Bão Điện Từ', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 100, tung: 0.35, giay: 4, st: [450, 675, 900], smpt: 1.5, set: [60, 90, 120], setSmpt: 0.15, thu: 0.2, tuThan: true, di: 0.3 },
    },
  },
  tn: u => [{ n: u.nho.soCot || 0, max: maxCot(u), mau: '#7fd4ff' }],
  dau(u) { Object.assign(u.nho, { soCot: 0, baoHet: 0, dienLuc: 0, long: false }); if (u.n.lapNhanh) u.gt.chieu.s1.luot = 3, u.luot.s1 = { n: 3, max: 3, t: 0, nghi: 0 }; },
  noi: {
    buoc(tr, u) { const ds = cot(tr, u), n = u.nho; n.soCot = ds.length; n.long = u.n.longFaraday && ds.length >= 3 && giuaBa(ds, u); if (u.n.roDien && ds.some(v => kc(v, u) < 2.4)) u.nhanh.push({ m: 0.15, t: 0.01 }); },
    giam: (tr, u) => u.nho.long ? 0.75 : 1,
    trungDanh(tr, u, d) { tichDien(tr, u, d); }, trungChieu(tr, u, d) { tichDien(tr, u, d); },
  },
  kieu: {
    camCotT(tr, u, g) { if (!hetDa(g)) return; const p = diemNgam(tr, u, g, 0.8); tr.bao('teCam', { u: u.ben, x: p.x, z: p.z, x0: u.x, z0: u.z }); camCot(tr, u, p); tr.thuChieu(u, g); },
    luoiDienT(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, cap = doi(cot(tr, u), noiDuoc(u)), st = tr.stChieu(u, 's2'), ma = u.soChieu; tr.thuChieu(u, g);
      if (!cap.length) { tr.bao('tePhong', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: 6 }); return void quat(tr, u, g, vung(u, { dai: 6, rong: 0.4 }), { ten: 's2', he: 0.6, sau: d => tr.choang(d, 0.5) }); }
      const da = new Set(); tr.bao('teGat', { u: u.ben, x: u.x, z: u.z }); for (const [a, b] of cap) nguyDoan(tr, u, [a.x, a.z, b.x, b.z], 0.25, 0.3 + c.giay, 1.3);
      tr.themVat({ loai: 'luoiDien', u: u.ben, x: u.x, z: u.z, song: 0.3 + c.giay, dat: false, cap, nghi: 0, buoc(t, v) {
        if (v.t < 0.3) return; v.nghi -= DT; const d = t.dich(u); if (d.mau <= 0 || d.vang > 0 || v.nghi > 0) return;
        for (const q of cap) { const [a, b] = q; if (da.has(q) || a.het || b.het || xaDoan(d, a.x, a.z, b.x, b.z) > d.r + 0.1) continue; da.add(q); v.nghi = 0.4; t.bao('teQua', { u: u.ben, x: d.x, z: d.z }); if (t.satThuong(u, d, st * (da.size > 1 ? 0.6 : 1), 'phep', { chieu: 's2', ma, huong: goc(a, b) + Math.PI / 2 })) t.choang(d, da.size > 1 ? 0.25 : 0.5); break; }
      } });
    },
    doiCotT(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) {
        const h = y.ngamDat ?? u.g, ds = cot(tr, u).filter(v => kc(v, u) < c.xa && kc(v, u) > 0.6).sort((a, b) => Math.abs(lechGoc(goc(u, a), h)) - Math.abs(lechGoc(goc(u, b), h))), v = ds[0];
        if (!v) { g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y); tr.bao('teLuot', { u: u.ben, huong: g.h }); } else { const x = u.x, z = u.z, st = tr.stChieu(u, 's3'); v.het = 'no'; tr.bao('teTia', { u: u.ben, x, z, x1: v.x, z1: v.z }); hien(tr, u, v.x, v.z); tr.bao('teNo', { u: u.ben, x: v.x, z: v.z, r: c.no }); noTron(tr, u, v.x, v.z, c.no, st, { chieu: 's3', day: c.day }); return tr.thuChieu(u, g); }
      }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, 2.5, 0.18)) tr.thuChieu(u, g);
    },
    baoDienTu(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's4') / 8, giay = u.n.baoDai ? 6 : c.giay; u.no = giay; u.nho.baoHet = tr.t + giay; if (d.mau > 0 && !(d.vang > 0)) camCot(tr, u, diem(d, goc(u, d) + (tr.rnd() < 0.5 ? -1 : 1) * 1.1, 1.7), 1); tr.bao('teBao', { u: u.ben, x: u.x, z: u.z, giay });
      tr.themVat({ loai: 'baoDienT', u: u.ben, x: u.x, z: u.z, song: giay, dat: false, moc: 0.3, tan(t) { const ds = cot(t, u); if (!ds.length || u.mau <= 0) return; const trong = d.mau > 0 && !(d.vang > 0) && trongLuoi(ds, d), s1 = c.set[Math.max(0, u.capC.s4 - 1)] + c.setSmpt * u.cs.smpt; t.bao('teSetCuoi', { u: u.ben, ds: ds.map(v => [v.x, v.z]), x: d.x, z: d.z, trong }); if (trong) for (const v of ds) t.satThuong(u, d, s1, 'phep', { chieu: 's4', huong: goc(v, d) }); }, buoc(t, v) { const ds = cot(t, u); v.ds = ds; v.trong = ds.length > 0 && d.mau > 0 && !(d.vang > 0) && trongLuoi(ds, d); if (v.trong && !t.mien(d)) d.cham.push({ m: 0.3, t: 0.03 }); if ((v.moc -= DT) > 0) return; v.moc = 0.5; if (v.trong) { t.bao('teBaoTrung', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, st, 'phep', { chieu: 's4' }); } } }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'lapNhanh', ten: 'Lắp Nhanh', mota: 'Cắm Cột có 3 lượt' }, { id: 'quaTaiT', ten: 'Quá Tải', mota: 'Cột tích điện trong 1.8s' }, { id: 'dayCaoThe', ten: 'Dây Cao Thế', mota: 'Lưới Điện nối cột cách nhau tới 9 đv' }],
    6: [{ id: 'cuonTesla', ten: 'Cuộn Tesla', mota: 'Cột đầy điện tự phóng sét 3 đv mỗi 3s, 35% sát thương' }, { id: 'cotThep', ten: 'Cột Thép', mota: 'Cột +80% máu' }, { id: 'roDien', ten: 'Rò Điện', mota: 'Đứng gần cột: +15% tốc chạy' }],
    9: [{ id: 'sieuDan', ten: 'Siêu Dẫn', mota: 'Tối đa 6 cột' }, { id: 'sacNguoc', ten: 'Sạc Ngược', mota: 'Cột giật trúng hồi 1.5% máu' }, { id: 'doanMach', ten: 'Đoản Mạch', mota: 'Tê liệt 0.7s' }],
    12: [{ id: 'longFaraday', ten: 'Lồng Faraday', mota: 'Đứng giữa 3 cột: nhận ít hơn 25% sát thương' }, { id: 'cotDiDong', ten: 'Cột Di Động', mota: 'Cột trôi chậm về phía địch' }, { id: 'baoDai', ten: 'Bão Dai', mota: 'Bão Điện Từ kéo dài 6s' }],
  },
  lenh: { ten: 'Đóng cầu dao!', hinh: '⚡', chieu: 's2', mota: 'Nối lưới điện giữa các cột' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [0, 1], 9: [0, 2], 12: [1, 0] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => 4.9,
    chon(o) {
      const { u, d, k, co, tran } = o, ds = cot(tran, u), cap = doi(ds, noiDuoc(u)), nguy = o.sat && k < 2.6;
      if (co('s3') && nguy) { const xa = ds.filter(v => kc(v, u) < 9 && kc(v, d) > 3.6).sort((a, b) => kc(b, d) - kc(a, d))[0]; if (xa) { o.y.ngamDat = goc(u, xa); return 's3'; } if (!ds.length && o.lui > 1.5) { o.y.ngamDat = huongThoat(tran, u, d, 2.5); return 's3'; } }
      if (co('s4') && !o.rinh && ds.length >= 2 && k < 8 && ds.some(v => kc(v, d) < 3.6) && (o.mauD < 0.8 || o.ketD)) return 's4';
      if (co('s2') && (cap.some(([a, b]) => xaDoan(d, a.x, a.z, b.x, b.z) < (o.chamD || o.ketD ? 1.6 : 0.9)) || (!cap.length && o.nhin && k < 5.6 && ds.length === 0 && o.so < 0.1))) return 's2';
      if (co('s1') && k < 9.5 && (ds.length < maxCot(u) || o.so < 0.04)) {
        let tot = null, x = -1e9; for (let i = 0; i < 14; i++) { const p = trongSan(tran, diem(d, tran.rnd() * Math.PI * 2, 0.6 + tran.rnd() * 3), 0.6), q = kc(u, p); if (q > 6) continue; let s = -Math.abs(kc(p, d) - 1.6) * 0.5 - Math.hypot(p.x, p.z) * 0.06; for (const v of ds) { const l = kc(v, p); s += l < 2.4 ? -2.5 : l < noiDuoc(u) - 0.3 ? 1.2 - xaDoan(d, v.x, v.z, p.x, p.z) * 0.5 : -0.4; } if (s > x) { x = s; tot = p; } }
        if (tot) { o.y.ngamDat = goc(u, tot); o.y.xaDat = kc(u, tot); return 's1'; }
      }
      if (co('s3') && o.mauU > 0.45 && !o.rinh && o.so < 0.05) { const v = ds.find(w => kc(w, d) < 2 && kc(w, u) < 9); if (v && !o.sat) { o.y.ngamDat = goc(u, v); return 's3'; } } return null;
    },
  }),
};
