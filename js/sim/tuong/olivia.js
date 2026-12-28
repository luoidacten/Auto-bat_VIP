// OLIVIA, nữ tu ban phước. Luật theo DOT_6.md mục 6 và THAY_DOI_1.md, riêng S1 giữ theo yêu cầu 25/12/2026: chạm nhanh ném chuỗi hạt, giữ thì đặt Thánh Cầu. Đấu trên thảm nến của mình: mình hồi máu, địch mất khiên.
import { DT } from '../data.js';
import { goc, kc, lechGoc } from '../toan.js';
import { hetDa, bac, diemNgam, noTron, nem } from '../chieuchung.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
/** Võ Đài: khiên và máu chia cho hai người, mỗi người nhận 35% (để 60% thì đội có Olivia thắng 79%) */
const CHIA = 0.35, chia = tr => tr.doi2 ? CHIA : 1;
const trongLe = (tr, u, p) => tr.vat.find(v => v.loai === 'thanhLe' && v.u === u.ben && !v.het && kc(v, p) < v.r + p.r * 0.4);
/** Hồi máu, phần dư nổ quanh mình nếu có nhánh Phán Xét */
function chua(tr, u, v, im) { const du = tr.hoiMau(u, v, im); if (u.n.phanXet && du > 1) { const n = u.nho; n.du = (n.du || 0) + du * 0.3; if (n.du > 25 && kc(u, tr.dich(u)) < 3.2) { const st = n.du; n.du = 0; tr.bao('olXet', { u: u.ben, x: u.x, z: u.z }); noTron(tr, u, u.x, u.z, 3, st, { chieu: 'mon', loai: 'chuan' }); } } }
function moLe(tr, u, p, giay, he = 1) {
  const c = u.gt.chieu.s3, i = Math.max(0, u.capC.s3 - 1), st = tr.stChieu(u, 's3') / 8 * he; tr.bao('olLe', { u: u.ben, x: p.x, z: p.z, r: c.vungXa });
  return tr.themVat({ loai: 'thanhLe', u: u.ben, x: p.x, z: p.z, r: c.vungXa, nguy: c.vungXa + 0.1, nguyNang: 0.9, song: giay, dat: false, moc: 0.25, buoc(t, v) {
    const ds = t.dichs(u).filter(d => !(d.vang > 0) && kc(d, v) < v.r + d.r * 0.5); for (const d of ds) { if (d.khien.some(k => k.v > 0) && !t.mien(d)) { d.khien = []; t.bao('olBoc', { u: u.ben, x: d.x, z: d.z }); } d.nhanh = d.nhanh.filter(n => n.t <= 0.02); if (u.n.thanhTrung) d.nho.camKhien = t.t + 2; }
    if ((v.moc -= DT) > 0) return; v.moc = 0.5; if (u.mau > 0 && kc(u, v) < v.r) chua(t, u, c.hoiPt[i] * u.mauMax * 0.5 * chia(t), 'chieu'); for (const b of t.bans(u)) if (kc(b, v) < v.r) t.hoiMau(b, c.hoiPt[i] * b.mauMax * 0.5 * chia(t), 'chieu'); for (const d of ds) t.satThuong(u, d, st, 'phep', { chieu: 's3', huong: goc(v, d) });
  } });
}
// ---------- S1: chuỗi hạt, Thánh Cầu và nút Liên Kết ----------
const bacS1 = u => Math.max(0, u.capC.s1 - 1), ganNhat = (ds, p) => ds.reduce((x, e) => Math.min(x, kc(e, p)), 99);
/** Đang bay ra khỏi mép vực, để yên là rớt */
const sapRot = (t, b) => { const B = b.bay; return !!B && B.t > 0.08 && t.san.vuc && (Math.abs(b.x + B.dx * (B.q - B.di)) > t.bien.w || Math.abs(b.z + B.dz * (B.q - B.di)) > t.bien.h) && !t.coTuong({ z: b.z + B.dz * (B.q - B.di) }); };
const dangLao = b => !!b.gay && b.gay.ten !== 'danh' && (['lao', 'bam', 'nhay'].includes(b.gay.pha) || !!b.gay.bayTu);
/** Lướt vòng cung về chỗ p(), băng qua cả tường lẫn mép vực, tới nơi thì gọi xong */
function luotVe(tr, u, b, p, xong) {
  const x0 = b.x, z0 = b.z, q0 = p(), giay = Math.min(0.42, 0.17 + 0.032 * Math.hypot(q0.x - x0, q0.z - z0)); let k = 0;
  b.bay = null; b.quaMep = false; b.nho.olLuot = tr.t + giay; tr.vuaLuot(b); tr.bao('olLuot', { u: b.ben, x: x0, z: z0, x1: q0.x, z1: q0.z, giay });
  tr.themVat({ loai: 'hen', u: u.ben, x: x0, z: z0, song: giay + 0.1, dat: false, buoc(t, v) {
    if (b.mau <= 0 || b.bat || b.trongBung) { v.het = 'tan'; return; } b.bay = null; k = Math.min(1, k + DT / giay); const q = p(), e = 1 - (1 - k) * (1 - k); b.x = x0 + (q.x - x0) * e; b.z = z0 + (q.z - z0) * e; b.cao = Math.sin(k * Math.PI) * 0.7; b.xuyen = true;
    if (k >= 1) { v.het = 'tan'; b.cao = 0; b.xuyen = false; t.nhich(b, 0, 0); xong?.(t); }
  } });
}
/** Dây nối hai người: song giáp và hồi máu liên tục. Solo thì b là chính Olivia, ngắn hơn và hồi một nửa */
function noiDay(tr, u, b) {
  const c = u.gt.chieu.s1, i = bacS1(u), rieng = b === u, giay = rieng ? c.noiSolo : c.noi, hoi = (c.hoiBan[i] + 0.35 * u.cs.smpt) * (rieng ? 0.5 : chia(tr)) / Math.round(giay); for (const v of tr.vat) if (v.loai === 'dayNoiO' && v.u === u.ben) v.het = 'tan';
  tr.bao('olNoi', { u: u.ben, b: b.ben, rieng });
  return tr.themVat({ loai: 'dayNoiO', u: u.ben, b: b.ben, x: b.x, z: b.z, song: giay, dat: false, moc: 0.5, buoc(t, v) {
    v.x = (u.x + b.x) / 2; v.z = (u.z + b.z) / 2; if (b.mau <= 0 || u.mau <= 0 || kc(u, b) > c.dut) { v.het = 'dut'; t.bao('olDutNoi', { u: u.ben, b: b.ben, x: v.x, z: v.z }); return; }
    const ds = rieng ? [u] : [u, b]; for (const q of ds) t.congThu(q, 'dayO', c.songGiap[i] * (rieng ? 1 : chia(t)), 0.1); if ((v.moc -= DT) <= 0) { v.moc += 1; for (const q of ds) t.hoiMau(q, hoi); }
  },
  nhanLK: q => q === u ? 'Kéo bạn về' : 'Về Olivia', lk: (t, v, q) => !rieng && !v.daKeo && (q === b || q === u) && kc(u, b) > 1.7 && !b.trongBung && !(b.hoaVang > 0) && !b.bat && !dangLao(b),
  dungLK(t, v) { v.daKeo = true; luotVe(t, u, b, () => { const h = goc(u, b); return { x: u.x + Math.sin(h) * 1.05, z: u.z + Math.cos(h) * 1.05 }; }, () => t.bao('olToi', { u: b.ben, x: b.x, z: b.z })); },
  mayLK(t, v, q) { if (sapRot(t, b)) return true; if (q === u && (b.nguoi || !(b.choang > 0.35 || b.troi > 0.35))) return false; const ds = t.dichs(u), g = ganNhat(ds, b); return b.mau < 0.45 * b.mauMax && g < 3.2 && ganNhat(ds, u) > g + 1 && kc(u, b) > 2.5; } });
}
/** Thánh Cầu: nằm chờ, địch lại gần thì khóa mọi kẻ trong vòng, 0,5 giây sau phóng xích kéo cả đám vào giữa */
function datThanhCau(tr, u, g) {
  const c = g.c, i = bacS1(u), st = tr.stChieu(u, 's1'), p = diemNgam(tr, u, g, 0.5), sach = tr.chamVat({ x: p.x, z: p.z, r: 0.35 }) || p, he = 0.6, toi = 0.16 + 0.03 * kc(u, p);
  return tr.themVat({ loai: 'thanhCauO', u: u.ben, x: sach.x, z: sach.z, r: c.vungXa, rBan: c.vungBan, tu: { x: u.x, z: u.z }, toi, pha: 'bay', nguy: c.vungXa + 0.2, nguyNang: 0.7, song: c.cauSong, dat: false, xai: {}, buoc(t, v) {
    if (v.t < toi) return; if (v.pha === 'bay') { v.pha = 'cho'; t.bao('olDat', { u: u.ben, x: v.x, z: v.z, r: v.r }); }
    if (v.pha === 'cho') { const ds = t.dichs(u).filter(d => !(d.vang > 0) && kc(d, v) <= v.r + d.r * 0.5); if (!ds.length) return; v.pha = 'khoa'; v.luc = t.t; v.muc = ds; v.song = v.t + c.khoa + c.cauDu; t.bao('olKhoa', { u: u.ben, x: v.x, z: v.z, ds: ds.map(d => d.ben), giay: c.khoa }); }
    if (v.pha !== 'khoa' || t.t - v.luc < c.khoa) return; v.pha = 'xong'; const ds = v.muc.filter(d => d.mau > 0 && !(d.vang > 0) && kc(d, v) < c.xich); v.nguy = 0; t.bao('olXich', { u: u.ben, x: v.x, z: v.z, ds: ds.map(d => d.ben) });
    for (const d of ds) { const k = kc(d, v), h = goc(d, v), ca = t.satThuong(u, d, st, 'phep', { chieu: 's1', huong: h }); if (!ca || d.mau <= 0 || t.mien(d)) continue; const giay = 0.14 + 0.03 * k; if (!nem(t, u, d, h, Math.max(0.05, k - 0.55), { giay, choang: c.choang[i] })) t.choang(d, c.choang[i]); t.lamCham(d, c.chamDu, giay + c.choang[i] + c.chamGiay); }
  },
  nhanLK: () => 'Về Thánh Cầu', lk: (t, v, q) => v.pha !== 'bay' && (q.ben - u.ben) % 2 === 0 && !v.xai[q.ben] && kc(q, v) <= v.rBan && kc(q, v) > 0.9 && !q.bat && !dangLao(q),
  dungLK(t, v, q) { v.xai[q.ben] = true; luotVe(t, u, q, () => v, () => { t.congThu(q, 'cauO', c.songGiap[i] * he, 3); t.hoiMau(q, c.hoiMat[i] * he * (q.mauMax - q.mau)); t.bao('olToi', { u: q.ben, x: q.x, z: q.z, cau: true }); }); },
  mayLK(t, v, q, d) {
    if (sapRot(t, q)) return true; const mat = 1 - q.mau / q.mauMax, ds = t.dichs(q), nguy = ds.some(e => kc(e, v) < 2.8 && !(e.choang > 0.45)), biDi = ganNhat(ds, q) < 3.4;
    return (!nguy && mat > 0.28 && biDi && ganNhat(ds, v) > ganNhat(ds, q) + 1) || (!nguy && mat > 0.2 && v.song - v.t < 0.5) || (!q.gt.danh.xa && d.choang > 0.5 && kc(d, v) < 1.4 && kc(q, d) > 2.2);
  } });
}
/** Ném chuỗi hạt. Chạm nhanh không kéo hướng: địch trong tầm thì nhắm địch, không thì nhắm đồng đội */
function nemChuoi(tr, u, g, y) {
  const c = g.c, i = bacS1(u), st = tr.stChieu(u, 's1'), ban = tr.bans(u).filter(b => kc(u, b) < c.dai + 1.2 && !b.trongBung).sort((p, q) => kc(u, p) - kc(u, q)), dich = tr.dichs(u).filter(d => !(d.vang > 0) && tr.thay(u, d) && kc(u, d) < c.dai + 0.6 && !tr.biChan(u, d, 0.2));
  if (y.keo === false && ban[0] && !dich.length) u.g = goc(u, ban[0]); const lech = q => Math.abs(lechGoc(goc(u, q), u.g)), b = ban.filter(b => lech(b) < 0.3 && !dich.some(d => lech(d) < 0.12 && kc(u, d) < kc(u, b))).sort((p, q) => lech(p) - lech(q))[0];
  if (b) return tr.banTen(u, { loai: 's1', hinh: 'chuoiHat', huong: goc(u, b), toc: c.tocDan * 1.2, dai: 13, rong: c.rong, st: 0, dich: b, xuyenCot: true, khiBay(t, _, p) { if (p.het || kc(p, b) > b.r + 0.35) return; p.het = true; if (b.mau > 0 && u.mau > 0) noiDay(t, u, b); } });
  tr.banTen(u, { loai: 's1', hinh: 'chuoiHat', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: st, khiTrung: (t, _, d, p) => {
    const lao = u.n.thanPhat && (d.gay?.c?.luotDi || d.gay?.pha === 'lao'), ca = t.satThuong(u, d, st * (lao ? 1.4 : 1), 'phep', { chieu: 's1', huong: p.huong, ma: p.ma }); if (!ca) return; if (!t.doi2 && u.mau > 0) noiDay(t, u, u); if (d.mau <= 0) return;
    if (lao) t.ngat(d, 'choang'); t.troiChan(d, c.troi[i]); t.bao('olTroi', { u: u.ben, x: d.x, z: d.z, giay: c.troi[i] });
  } });
}
export default {
  id: 'olivia', lienKet: true, uuTienDiet: 2,
  so: {
    ten: 'Olivia', mau: 0xffe9a0,
    chiso: { mau: [1250, 140], smvl: [52, 2.8], giap: [27, 3.8], khang: [32, 1.8], tocDanh: [0.63, 1.5], tocChay: 3.35, tam: 5.5, mana: [400, 48] },
    danh: { tung: 0.22, thu: 0.2, xa: true, tocDan: 19 }, noiTai: { ten: 'Thánh Ý', giay: 15 }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: {                       // haiKieu: chạm nhanh ném chuỗi hạt, giữ quá 'tich' giây thì thành đặt Thánh Cầu
        kieu: 'dayThanh', ten: 'Dây Dẫn Thánh Linh', phim: 'Q', loai: 'phep', giu: true, haiKieu: 'chạm nhanh là ném chuỗi hạt, giữ rồi thả là đặt Thánh Cầu', hoi: bac(12, 9), mana: 55, tich: 0.28, cham: 0.35, thu: 0.16, st: bac(75, 215), smpt: 0.55,
        dai: 7, rong: 0.22, tocDan: 18, troi: bac(0.9, 1.3), noi: 5, noiSolo: 3, dut: 11, songGiap: bac(15, 35), hoiBan: bac(60, 180),
        xa: 6, vungXa: 2.3, vungBan: 4.6, cauSong: 7, khoa: 0.5, xich: 5.5, cauDu: 2.5, choang: bac(0.6, 0.9), chamDu: 0.35, chamGiay: 1.5, hoiMat: bac(0.12, 0.2),
      },
      s2: { kieu: 'thanhThe', ten: 'Thánh Hộ Thể', phim: 'E', loai: 'phep', hoi: bac(14, 10), mana: 60, tung: 0.06, giay: 3, no: bac(50, 150), st: bac(80, 220), smpt: 0.45, mauNhan: 0.08, noThem: 0.25, thu: 0.08, tuThan: true, di: 0.8 },
      s3: { kieu: 'thanhLeO', ten: 'Thánh Lễ', phim: 'F', loai: 'phep', hoi: bac(13, 10), mana: 60, tung: 0.14, xa: 5, vungXa: 3.5, giay: 4, hoiPt: [0.02, 0.023, 0.026, 0.029, 0.032], st: bac(80, 240), smpt: 0.6, thu: 0.12 },
      s4: { kieu: 'banPhuoc', ten: 'Ban Phước', phim: 'R', hoi: [110, 95, 80], mana: 100, tung: 0.12, st: [300, 450, 600], smpt: 0.85, mauNhan: [0.16, 0.19, 0.22], thu: 0.15, tuThan: true, di: 0.6 },
      p: { kieu: 'cauNguyen', ten: 'Ý Chí Thần Quan', phim: 'Shift', hoi: [20], mana: 0, tung: 0.1, giay: 2.5, thu: 0.1, tuThan: true },
    },
  },
  tn: u => [{ n: u.nho.dem || 0, max: 3, mau: '#ffe9a0' }],
  dau(u) { Object.assign(u.nho, { yLuc: 0.4, dem: 0, du: 0, hy: 0 }); },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if ((n.yLuc -= DT) <= 0) { n.yLuc = u.gt.noiTai.giay; tr.taoKhien(u, (60 + 10 * u.cap + 0.05 * u.mauMax) * (u.n.thanhYO ? 1.4 : 1), 8); tr.bao('olY', { u: u.ben }); }
      const K = n.khienO; if (K && (K.v <= 0 || K.t <= 0)) { n.khienO = null; const c = u.gt.chieu.s2, st = c.no[Math.max(0, u.capC.s2 - 1)] + 0.35 * u.cs.smpt + c.noThem * (K.chan || 0); tr.bao('olNo', { u: u.ben, x: u.x, z: u.z }); if (u.mau > 0) noTron(tr, u, u.x, u.z, 2.5, st, { chieu: 's2', sau: d => { if (u.n.cuuRoi) tr.choang(d, 0.5); } }); }
      const d = tr.dich(u); if (d.nho.camKhien > tr.t && d.khien.length) d.khien = [];
      for (const b of tr.bans(u)) if (trongLe(tr, u, b)) b.tangST = { m: 0.15, het: Math.max(tr.t + 0.05, b.tangST?.het || 0) };
      if (u.n.hySinh && !tr.doi2 && !n.hyDung && u.mau > 0 && u.mau < 0.25 * u.mauMax) { n.hyDung = true; n.hy = tr.t + 8; tr.hoiMau(u, 0.1 * u.mauMax); tr.bao('olCanh', { u: u.ben, giay: 8 }); }
    },
    guc(tr, u, ds) { if (u.n.hySinh) for (const b of ds) { tr.hoiMau(b, 0.25 * b.mauMax); b.tangST = { m: 0.15, het: tr.t + 8 }; tr.bao('olCanh', { u: b.ben, giay: 8 }); } },
        nhan(tr, u, d, { loai, phu }) { return (trongLe(tr, u, u) ? 1.15 : 1) * (u.nho.hy > tr.t ? 1.15 : 1) * (loai === 'phep' && u.n.xuyenThauO && u.nho.xuyen > tr.t ? (100 + d.cs.khang) / (100 + 0.88 * d.cs.khang) : 1); },
    /** Ân Huệ Tràn: chiêu hồi máu dư thì phần dư thành khiên */
    hoiThua(tr, u, q, du, chieu) { if (chieu && u.id === 'olivia') tr.gopKhien(q, 'anHue', du, 0.12 * q.mauMax * chia(tr), 3); },
    giam(tr, u) { return u.n.khangBoc && u.nho.khienO ? 0.9 : 1; },
    trungDanh(tr, u, d, ca) { const n = u.nho; if (u.n.xuyenThauO) n.xuyen = tr.t + 3; if (++n.dem >= 3) { n.dem = 0; chua(tr, u, 0.025 * u.mauMax); } if (u.n.cuongTin && trongLe(tr, u, u)) chua(tr, u, ca * 0.12, true); },
    trungChieu(tr, u, d, k, ca) { if (u.n.cuongTin && trongLe(tr, u, u)) chua(tr, u, ca * 0.12, true); },
    biTrung(tr, u, tu, ca, chieu) { if (u.gay?.pha === 'cau' && tu && chieu !== 'dot') { tr.bao('olDut', { u: u.ben }); u.gay = null; } },
  },
  kieu: {
    dayThanh(tr, u, g, y) {
      const c = g.c, n = u.nho, may = y.datCau !== undefined || g.hai; if (g.pha !== 'tich') return; if (y.huy) { u.gay = null; u.hoi.s1 *= 0.5; tr.bao('huy', { u: u.ben, ten: 's1' }); return; }
      const cau = g.hai ? n.olCauCu : g.t >= c.tich; if (!may) { if (y.ngam !== undefined) u.g = y.ngam; if (y.xa !== undefined) g.xa = Math.min(c.xa, y.xa); }
      if (!g.hai && ((y.giu && g.t < c.tich + 2.5) || (!cau && g.t < 0.1))) return; n.olCauCu = cau; if (cau) datThanhCau(tr, u, g); else nemChuoi(tr, u, g, y); tr.thuChieu(u, g);
    },
    thanhThe(tr, u, g) { if (!hetDa(g)) return; const c = g.c; const giap = q => (tr.stChieu(u, 's2') + c.mauNhan * q.mauMax + 0.1 * (q.mauMax - q.mau)) * chia(tr); u.nho.khienO = tr.taoKhien(u, giap(u), c.giay); tr.bao('olHo', { u: u.ben, giay: c.giay });
      for (const b of tr.bans(u)) if (kc(u, b) <= 5) { const K = tr.taoKhien(b, giap(b), c.giay), no = c.no[Math.max(0, u.capC.s2 - 1)] + 0.35 * u.cs.smpt; tr.bao('olHo', { u: b.ben, giay: c.giay }); tr.themVat({ loai: 'hen', u: u.ben, x: b.x, z: b.z, song: c.giay + 0.3, dat: false, buoc(t, v) { if (K && K.v > 0 && K.t > 0) return; v.het = 'tan'; if (b.mau <= 0) return; t.bao('olNo', { u: b.ben, x: b.x, z: b.z }); noTron(t, u, b.x, b.z, 2.5, no + c.noThem * (K.chan || 0), { chieu: 's2', sau: d => { if (u.n.cuuRoi) t.choang(d, 0.5); } }); } }); }
      tr.thuChieu(u, g); },
    thanhLeO(tr, u, g) { if (!hetDa(g)) return; moLe(tr, u, diemNgam(tr, u, g, 0), g.c.giay); tr.thuChieu(u, g); },
    banPhuoc(tr, u, g) { if (!hetDa(g)) return; const uon = q => (tr.stChieu(u, 's4') + u.gt.chieu.s4.mauNhan[Math.max(0, u.capC.s4 - 1)] * q.mauMax) * (q.mau < 0.4 * q.mauMax ? 1.3 : 1) * chia(tr); chua(tr, u, uon(u)); u.nhanh.push({ m: 0.3, t: 3 }); tr.giaiKC(u); u.mienKC = Math.max(u.mienKC, 1.5); u.no = 1.5; tr.bao('olPhuoc', { u: u.ben, x: u.x, z: u.z }); for (const b of tr.bans(u)) { tr.hoiMau(b, uon(b)); b.nhanh.push({ m: 0.3, t: 3 }); tr.giaiKC(b); b.mienKC = Math.max(b.mienKC, 1.5); tr.bao('olPhuoc', { u: b.ben, x: b.x, z: b.z }); } if (u.n.toiCao) moLe(tr, u, { x: u.x, z: u.z }, 4, 0.6); tr.thuChieu(u, g); },
    cauNguyen(tr, u, g) { const c = g.c, lau = u.n.voiVa ? 1.5 : c.giay, he = u.n.voiVa ? 5 / 3 : 1; if (hetDa(g)) { g.pha = 'cau'; g.t = 0; g.moc = 0.25; tr.bao('olCau', { u: u.ben, giay: lau }); } if (g.pha !== 'cau') return; if ((g.moc -= DT) <= 0) { g.moc += 0.25; tr.hoiMau(u, (0.04 + (u.n.thanhTinh ? 0.015 : 0)) * u.mauMax * 0.25 * he, true); u.mana = Math.min(u.manaMax, u.mana + 0.02 * u.manaMax * he); } if (g.t >= lau) { tr.bao('olXong', { u: u.ben }); tr.thuChieu(u, g); } },
  },
  nhanh: {
    3: [{ id: 'xuyenThauO', ten: 'Xuyên Thấu', mota: 'Đòn thường làm địch giảm 12% kháng phép 3s' }, { id: 'thanhYO', ten: 'Thánh Ý', mota: 'Khiên nội tại +40%' }, { id: 'thanhTinh', ten: 'Thanh Tịnh', mota: 'P hồi thêm 1.5% máu mỗi giây' }],
    6: [{ id: 'khangBoc', ten: 'Kháng Bộc Phá', mota: 'Có khiên S2 thì giảm 10% sát thương nhận' }, { id: 'thanPhat', ten: 'Thần Phạt', mota: 'S1 trúng kẻ đang lướt: +40% sát thương và chặn đứng cú lướt' }, { id: 'voiVa', ten: 'Vội Vã', mota: 'P chỉ cần 1.5s, hồi đủ như cũ' }],
    9: [{ id: 'thanhTrung', ten: 'Thanh Trừng', mota: 'Kẻ trong S3 không nhận được khiên mới 2s' }, { id: 'cuongTin', ten: 'Cuồng Tín', mota: 'Đứng trong S3 hút máu 12%' }, { id: 'cuuRoi', ten: 'Cứu Rỗi', mota: 'Khiên S2 nổ choáng 0.5s' }],
    12: [{ id: 'toiCao', ten: 'Tối Cao', mota: 'S4 mở thêm một Thánh Lễ dưới chân' }, { id: 'phanXet', ten: 'Phán Xét', mota: 'Hồi máu dư thành 30% sát thương chuẩn quanh mình' }, { id: 'hySinh', ten: 'Hy Sinh', mota: 'Dưới 25% máu: hồi 10% máu, +15% sát thương 8s (1 lần mỗi hiệp)', motaVD: 'Khi gục, đồng đội hồi 25% máu, +15% sát thương 8s' }],
  },
  lenh: { ten: 'Ban phước!', hinh: '🕊️', chieu: 's4', mota: 'Hồi máu ngay' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['laChan', 'thieuDot'], nhanh: { 3: [0, 1], 6: [0, 1], 9: [1, 2], 12: [0, 2] } },
  nghi: nghiChung({
    vong: true, giu: (o, k) => k === 's1' && o.m.olDat, tha: o => !o.m.olDat || o.u.gay.t > o.u.gay.c.tich + 0.02, giua: o => ({ datCau: !!o.m.olDat }), neKhien: 3.5, cuLy: o => trongLe(o.tran, o.u, o.u) ? 4 : 5, dungYen: o => o.u.gay?.pha === 'cau',
    toi: o => { const v = o.tran.vat.find(v => v.loai === 'thanhLe' && v.u === o.u.ben && !v.het); return v && v.song - v.t > 0.8 && kc(v, o.u) > v.r - 0.6 && kc(v, o.d) > 1.5 ? v : null; },
    an: o => o.co('p') && (o.mauU < 0.9 || o.u.mana < 200) ? 'p' : null,
    chon(o) {
      const { u, d, k, co, tran } = o, lon = dangRaChieu(o);
      if (co('s4') && o.mauU < 0.42) return 's4'; if (co('s2') && o.mauU < 0.8 && (lon || (o.sat && k < 2.6) || o.mauU < 0.45)) return 's2';
      if (co('p') && (o.mauU < 0.8 || u.mana < 120) && (k > 8 || (o.ketD && k > 3.5 && o.sat && d.choang + d.troi > 0.8))) return 'p';
      if (co('s1') && !o.batTu) {
        const y = o.y, m = o.m, dat = (h, xa) => { m.olDat = y.datCau = true; y.ngamDat = h; y.xaDat = xa; return 's1'; };
        if (o.sat && k < 3 && o.mauU < 0.65 && o.lui > 2.6 && !o.ketD) return dat(huongThoat(tran, u, d, 4.4), Math.min(4.2, o.lui - 0.3));                 // bị dí: ném cầu ra sau lưng rồi bấm Liên Kết mà chạy
        if (k < 6.8 && ((o.ketD && Math.max(d.choang, d.troi) > 0.7) || (o.sat && k > 2.4 && tran.rnd() < 0.5) || (!o.nhin && k < 6))) return dat(o.h, o.sat && !o.ketD ? Math.max(1.4, k - 1.5) : k);      // chặn đầu kẻ đang lao vào, bồi lên kẻ đang bị trói, hoặc ném qua vật cản
        if (o.nhin && k < 6.4 && !o.truocKhien) { m.olDat = y.datCau = false; return 's1'; }
      }
      if (co('s3') && k < 6 && !trongLe(tran, u, u) && (o.ketD || k < 4.6)) { o.y.xa = k * 0.5; return 's3'; } return null;
    },
  }),
};
