// JULY, người gọi đàn. Luật theo DOT_9.md mục 6. Một tiếng tù và, một giây im lặng, rồi cả đàn sơn dương băng qua sân.
import { DT } from '../data.js';
import { goc, kc, diem, xaDoan } from '../toan.js';
import { hetDa, bac, hen, diemNgam, trongSan, luotQua, huongLuot, canPha, nguyDoan, xuyenSan } from '../chieuchung.js';
import { nghiChung, huongThoat, xaTuong } from '../maychung.js';
/** Lối Mòn: dải bụi sau lưng đàn thú */
function loiMon(tr, u, x0, z0, g, dai, nua, toc) {
  return tr.themVat({ loai: 'loiMon', u: u.ben, x: x0, z: z0, g, dai, nua, toc, song: dai / toc + 2.5, dat: false, buoc(t, v) { for (const d of t.dichs(u)) if (!(d.vang > 0) && !t.mien(d) && trenMon(v, d)) d.nho.monLuc = t.t, d.cham.push({ m: u.n.buiMu ? 0.35 : 0.2, t: 0.03 }); } });
}
function trenMon(v, p) { const s = Math.sin(v.g), c = Math.cos(v.g), dx = p.x - v.x, dz = p.z - v.z, a = dx * s + dz * c, dau = Math.min(v.dai, v.toc * v.t), duoi = Math.max(0, v.toc * (v.t - 2.5)); return a > duoi - 0.2 && a < dau + 0.2 && Math.abs(dx * c - dz * s) < v.nua + p.r * 0.4; }
/** Một con sơn dương chạy thẳng */
function tha(tr, u, tu, h, o) {
  loiMon(tr, u, tu.x, tu.z, h, o.dai, o.nuaMon || 0.55, o.toc); return tr.banTen(u, { tu, hinh: 'sonDuong', huong: h, loaiST: 'phep', xuyen: true, cung: true, ...o, khiTrung(t, _, d, p) { u.nho.deDay = t.t; t.bao('juHuc', { u: u.ben, x: d.x, z: d.z, huong: p.huong, to: !!o.to }); o.khiTrung?.(t, u, d, p); } });
}
export default {
  id: 'july',
  so: {
    ten: 'July', mau: 0xe0c27a,
    chiso: { mau: [1400, 160], smvl: [52, 2.8], giap: [25, 3.6], khang: [31, 1.5], tocDanh: [0.64, 1.6], tocChay: 3.4, tam: 5, mana: [400, 48] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 18 }, noiTai: { ten: 'Lối Mòn' }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'sonDuongJ', ten: 'Sơn Dương', phim: 'Q', loai: 'phep', hoi: bac(6, 4), mana: 40, tung: 0.18, dai: 9, rong: 0.42, tocDan: 13, day: 1, st: bac(70, 200), smpt: 0.55, thu: 0.16 },
      s2: { kieu: 'goiDan', ten: 'Tù Và Gọi Đàn', phim: 'E', loai: 'phep', hoi: bac(12, 9), mana: 60, tung: 0.24, bao: 1, so: 8, vao: 3, st: bac(55, 155), smpt: 0.4, thu: 0.16, tuThan: true, di: 0.3 },
      s3: { kieu: 'danHoVe', ten: 'Đàn Hộ Vệ', phim: 'F', loai: 'phep', hoi: bac(14, 10), mana: 50, tung: 0.08, dai: 4, day: 2, st: bac(60, 180), smpt: 0.4, thu: 0.14, tuThan: true, di: 0.3 },
      s4: { kieu: 'daiDiCu', ten: 'Đại Di Cư', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 100, tung: 0.3, xa: 8, bao: 1.2, nua: 3, day: 3.5, st: [480, 720, 960], smpt: 1.55, thu: 0.2 },
      p: { kieu: 'cuoiDauDan', ten: 'Cưỡi Đầu Đàn', phim: 'Shift', luotDi: true, hoi: [16], mana: 0, tung: 0.03, dai: 6, rong: 0.5, toc: 14, st0: 0, thu: 0.08, tuThan: true },
    },
  },
  tn: u => u.n.tiengVong ? [{ n: u.nho.demD || 0, max: 3, mau: '#e0c27a' }] : [{ chu: '🐐', mau: '#e0c27a', n: 0, max: 0 }],
  dau(u) { Object.assign(u.nho, { demD: 0, deDay: -9 }); const C = u.gt.chieu; if (u.n.nhipChay) { C.s2.bao = 0.65; C.s4.bao = 0.78; } if (u.n.danHoang) C.s2.so = 12; if (u.n.hoiTu) C.s2.vao = 5; },
  noi: {
    buoc(tr, u) { if (tr.vat.some(v => v.loai === 'loiMon' && v.u === u.ben && !v.het && trenMon(v, u))) u.nhanh.push({ m: 0.2, t: 0.01 }); },
    trungDanh(tr, u, d) { if (!u.n.tiengVong || ++u.nho.demD < 3) return; u.nho.demD = 0; const h = goc(u, d); tha(tr, u, { x: u.x, z: u.z }, h, { loai: 's1', chieu: 's1', dai: 8, toc: 14, rong: 0.32, st: 0.35 * tr.stChieu(u, 's1'), nho: true, nuaMon: 0.4 }); },
    dapTuong(tr, u, d) { if (u.n.sungCung && tr.t - u.nho.deDay < 1) tr.satThuong(u, d, 0.05 * d.mauMax, 'phep', { chieu: 'mon' }); },
  },
  kieu: {
    sonDuongJ(tr, u, g) { if (!hetDa(g)) return; const c = g.c, to = u.n.dauDan; tr.bao('juHuyt', { u: u.ben, huong: u.g }); tha(tr, u, { x: u.x, z: u.z }, u.g, { loai: 's1', chieu: 's1', dai: c.dai, toc: c.tocDan, rong: to ? 0.6 : c.rong, st: tr.stChieu(u, 's1'), day: c.day, to, khiTrung: (t, _, d) => { if (to) t.choang(d, 0.4); if (u.n.goiSom) t.bot(u, 's2', 1.5); } }); tr.thuChieu(u, g); },
    goiDan(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's2'), ma = u.soChieu, W = tr.bien.w - 1, H = tr.bien.h - 1, ds = [], h0 = tr.rnd() * Math.PI, thay = d.mau > 0 && !(d.vang > 0) && tr.thay(u, d) ? d : diemNgam(tr, u, { xa: 5 }); let trung = 0;
      for (let i = 0; i < c.so; i++) { const vao = i < c.vao, h = h0 + (vao ? i * Math.PI / c.vao + (tr.rnd() - 0.5) * 0.3 : tr.rnd() * 6.28) + (tr.rnd() < 0.5 ? Math.PI : 0), p = vao ? diem(thay, tr.rnd() * 6.28, i ? 0.5 : 0) : { x: (tr.rnd() * 2 - 1) * W, z: (tr.rnd() * 2 - 1) * H }; ds.push(xuyenSan(tr, p, h)); }
      tr.bao('juTuVa', { u: u.ben, x: u.x, z: u.z }); tr.bao('juVet', { u: u.ben, ds, giay: c.bao, tre: 0.1 }); ds.forEach((D, i) => { const L = Math.hypot(D[2] - D[0], D[3] - D[1]), h = Math.atan2(D[2] - D[0], D[3] - D[1]); nguyDoan(tr, u, D, 0.5, c.bao + i * 0.1 + 0.4, 1.1); hen(tr, u, c.bao + i * 0.1, t => { tha(t, u, { x: D[0], z: D[1] }, h, { loai: 's2', chieu: 's2', ma, dai: L, toc: 20, rong: 0.42, xuyenCot: true, st: 0, stVat: st, khiTrung(q, _, e) { if (q.satThuong(u, e, st * (trung++ ? 0.5 : 1), 'phep', { chieu: 's2', huong: h, ma })) q.day(e, h, 1, u); } }); }); }); tr.thuChieu(u, g);
    },
    danHoVe(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's3'), ma = u.soChieu; let n = 0; tr.bao('juGo', { u: u.ben, x: u.x, z: u.z, r: c.dai }); for (let i = 0; i < 4; i++) { const h = u.g + i * Math.PI / 2, tu = { x: u.x, z: u.z }, trung = he => (t, _, e, p) => { if (n++ > (he < 1 ? 1 : 0)) return; if (t.satThuong(u, e, st * he, 'phep', { chieu: 's3', huong: p.huong, ma }) && he === 1) t.day(e, goc(u, e), c.day, u); };
        tha(tr, u, tu, h, { loai: 's3', chieu: 's3', dai: c.dai, toc: 12, rong: 0.62, st: 0, stVat: st, khiTrung: trung(1), khiHet: u.n.vongVay ? (t, _, e, p) => { tha(t, u, { x: p.x, z: p.z }, h + Math.PI, { loai: 's3', chieu: 's3', dai: c.dai, toc: 12, rong: 0.62, st: 0, khiTrung: trung(0.5) }); } : undefined }); } tr.thuChieu(u, g);
    },
    daiDiCu(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, h = u.g, p = diemNgam(tr, u, g, 0.5), D = xuyenSan(tr, p, h, 1), st = tr.stChieu(u, 's4'), ma = u.soChieu; u.no = c.bao + 1.4; tr.bao('juTuVa', { u: u.ben, x: u.x, z: u.z, to: true }); quetDan(tr, u, D, h, c, st, ma, c.bao); if (u.n.luotVe) hen(tr, u, c.bao + 1.9, t => quetDan(t, u, [D[2], D[3], D[0], D[1]], h + Math.PI, c, st * 0.45, ma, 0.4)); tr.thuChieu(u, g);
    },
    cuoiDauDan(tr, u, g, y) { const c = g.c; if (hetDa(g)) { u.g = huongLuot(u, y); g.pha = 'lao'; g.t = 0; if (u.n.daDayJ) tr.taoKhien(u, 0.12 * u.mauMax, 3); loiMon(tr, u, u.x, u.z, u.g, c.dai, 0.55, c.toc); tr.bao('juCuoi', { u: u.ben, huong: u.g }); } if (g.pha !== 'lao') return; canPha(u); u.cao = 0.5; if (luotQua(tr, u, g, c)) { u.cao = 0; tr.thuChieu(u, g); } },
  },
  nhanh: {
    3: [{ id: 'dauDan', ten: 'Đầu Đàn', mota: 'Sơn Dương to hơn, làm choáng 0.4s' }, { id: 'tiengVong', ten: 'Tiếng Vọng', mota: 'Mỗi 3 đòn thường gọi một con nhỏ, 35% sát thương' }, { id: 'chanTha', ten: 'Chăn Thả', mota: '+8% tốc chạy', ap: u => { u.cs.tocChay *= 1.08; } }],
    6: [{ id: 'hoiTu', ten: 'Hội Tụ', mota: 'Tù Và Gọi Đàn có 5 đường đi qua địch' }, { id: 'buiMu', ten: 'Bụi Mù', mota: 'Lối Mòn làm chậm 35%' }, { id: 'vongVay', ten: 'Vòng Vây', mota: 'Đàn Hộ Vệ chạy ra rồi chạy về' }],
    9: [{ id: 'goiSom', ten: 'Gọi Sớm', mota: 'Sơn Dương trúng giảm 1.5s hồi Tù Và Gọi Đàn' }, { id: 'sungCung', ten: 'Sừng Cứng', mota: 'Bị đàn húc vào tường mất thêm 5% máu tối đa' }, { id: 'daDayJ', ten: 'Da Dày', mota: 'Cưỡi Đầu Đàn có khiên 12% máu' }],
    12: [{ id: 'nhipChay', ten: 'Nhịp Chạy', mota: 'Đàn tới nhanh hơn 35%' }, { id: 'luotVe', ten: 'Lượt Về', mota: 'Đại Di Cư quét ngược lại, 45% sát thương' }, { id: 'danHoang', ten: 'Đàn Hoang', mota: 'Tù Và Gọi Đàn có 12 đường' }],
  },
  lenh: { ten: 'Gọi đàn!', hinh: '🐐', chieu: 's2', mota: 'Thổi tù và gọi cả đàn' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [0, 1], 9: [0, 1], 12: [0, 1] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => 5.1,
    giuXa: o => o.co('p') && o.k < 3 ? (o.y.ngamDat = huongThoat(o.tran, o.u, o.d, 6), 'p') : null,
    chon(o) {
      const { u, d, k, co, tran } = o, nguy = o.sat && k < 2.7; if (co('s3') && k < 3 && (nguy || o.tuongD < 2.2)) return 's3'; if (co('p') && nguy && u.hoi.s3 > 0.4 && o.lui > 1) { o.y.ngamDat = huongThoat(tran, u, d, 6); return 'p'; }
      if (co('s4') && !o.rinh && k < 8 && (o.ketD || o.chamD || o.mauD < 0.6) && (o.mauD < 0.85 || o.mauU < 0.5)) { let t = o.h, x = 9; for (const a of [-0.3, -0.15, 0, 0.15, 0.3]) { const l = xaTuong(tran, d, o.h + a, 6); if (l < x) { x = l; t = o.h + a; } } o.y.ngamDat = t; o.y.xaDat = k; return 's4'; }
      if (co('s2') && k < 10 && (o.ketD || o.chamD || o.hoiD('s3') > 0.5 || o.so < 0.12)) return 's2'; if (co('s1') && o.nhin && k < 8 && !o.truocKhien) return 's1'; return null;
    },
  }),
};
/** Cả đàn quét một dải rộng 6 đv qua toàn sân trong 2 giây: xuyên mọi tường; chạm lần đầu 50% và bị cuốn theo, còn lại chia theo nhịp khi còn đứng trong đàn */
function quetDan(tr, u, D, h, c, st, ma, bao) {
  const L = Math.hypot(D[2] - D[0], D[3] - D[1]), A = { x: D[0], z: D[1], g: h }, dan = 9, toc = (L + dan) / 2; tr.bao('juDon', { u: u.ben, ds: D, nua: c.nua, giay: bao }); nguyDoan(tr, u, D, c.nua, bao + 1.2, 1.3);
  hen(tr, u, bao, t => { t.bao('juRam', { u: u.ben }); t.themVat({ loai: 'danDiCu', u: u.ben, x: D[0], z: D[1], g: h, dai: L, nua: c.nua, toc, dan, song: 2, dat: false, lan: new Map(), moc: new Map(), daVat: new Set(), buoc(q, v) {
    const s = Math.sin(h), k = Math.cos(h), dau = toc * v.t, trong = p => { const dx = p.x - A.x, dz = p.z - A.z, a = dx * s + dz * k; return Math.abs(dx * k - dz * s) < c.nua + p.r * 0.5 && a < dau && a > dau - dan; }; for (const w of q.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && !v.daVat.has(w.id) && trong(w)) { v.daVat.add(w.id); q.danhVat(w, st, u); }
    for (const d of q.dichs(u)) { const l = v.lan.get(d) || 0; if (d.mau <= 0 || d.vang > 0 || q.t < (v.moc.get(d) || 0) - 1e-9 || l > 6 || !trong(d)) continue; v.moc.set(d, q.t + 0.2); v.lan.set(d, l + 1); const dauTien = !l; q.bao('juHuc', { u: u.ben, x: d.x, z: d.z, huong: h, dan: !dauTien, to: dauTien }); if (q.satThuong(u, d, st * (dauTien ? 0.5 : 0.5 / 6), 'phep', { chieu: 's4', huong: h, ma }) && dauTien) { u.nho.deDay = q.t; q.day(d, h, c.day, u); } }
  } }); });
}
