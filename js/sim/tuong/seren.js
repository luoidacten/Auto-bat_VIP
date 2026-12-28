// SEREN, người dừng đồng hồ. Luật theo DOT_14.md mục 2. Đạn bắn vào kẻ bị ngưng thời treo lại giữa không, hết giờ cùng đâm vào một lượt. Phù thủy: Đoàn Rước Đêm; dạng ⭐: Kẻ Cắp Bình Minh.
import { DT, TUONG } from '../data.js';
import { goc, kc, diem, xaDoan } from '../toan.js';
import { hetDa, bac, quat, noTron, hen, hien, diemNgam, trongSan, luotQua, baoVung } from '../chieuchung.js';
import { huongThoat, dangRaChieu } from '../maychung.js';
import { thieuNu, themOUe, themHV, csDang, conLuot, hat, HOA, PT, SAO } from '../ngoc.js';
const biNgung = (tr, d) => d.nho.ngung > tr.t && d.choang > 0;
const luotGio = (tr, u) => { if (u.n.luotGiuaGio) { u.nhanh.push({ m: 0.3, t: 2.5 }); tr.tangTocDanh(u, 'luotGio', 0.3, 2.5); } };
/** Ngưng thời: đứng khựng hoàn toàn. Vừa bị ngưng thì miễn 5 giây. Trả về số giây ngưng được */
function ngung(tr, u, d, giay) {
  if (d.mau <= 0 || d.vang > 0 || d.nho.ngungMien > tr.t || tr.mien(d)) return 0; tr.choang(d, giay); if (!(d.choang > 0)) return 0; const t = d.choang; d.nho.ngung = tr.t + t; d.nho.ngungMien = tr.t + t + 5; u.nho.giuTG.push({ d, het: tr.t + t }); themHV(tr, u, 10); tr.bao('seNgung', { u: u.ben, d: d.ben, giay: t, x: d.x, z: d.z }); return t;
}
/** Treo một viên quanh địch, chờ thời gian chạy lại */
function treo(tr, u, d, o) { const n = u.nho, a = (n.treo.length * 2.4) % 6.283; n.treo.push({ a, ...o, d }); tr.bao('seTreo', { u: u.ben, d: d.ben, a, to: o.k === 's4' }); }
function tha(tr, u, d) {
  const n = u.nho, ds = n.treo.filter(o => o.d === d); n.treo = n.treo.filter(o => o.d !== d); d.nho.ngung = 0; tr.bao('seTha', { u: u.ben, d: d.ben, n: ds.length, x: d.x, z: d.z }); n.dangTha = true;
  for (const o of ds) { if (d.mau <= 0) break; const h = o.a + Math.PI; if (o.k === 'danh') tr.trungDanh(u, d, u.cs.smvl, h); else tr.satThuong(u, d, o.st, 'phep', { chieu: o.k, huong: h, ma: o.ma }); } n.dangTha = false;
  for (const v of tr.vat) if (v.loai === 'bomGio' && v.u === u.ben && !v.het && kc(v, d) < v.r + 1.5) v.kich = true; if (u.n.ketKim) tr.lamCham(d, 0.4, 1.5); luotGio(tr, u);
}
const chayGio = (tr, u) => { const n = u.nho; if (!n.giuTG.length) return; const het = n.giuTG.filter(g => tr.t >= g.het || !(g.d.choang > 0) || g.d.mau <= 0); if (het.length) { n.giuTG = n.giuTG.filter(g => !het.includes(g)); for (const g of het) tha(tr, u, g.d); } };
const bupBe = (tr, u) => tr.vat.filter(v => v.loai === 'bupBe' && v.u === u.ben && !v.het).sort((a, b) => a.so - b.so);
/** Đặt một quả bom hẹn giờ tại p, nổ sau giay giây hoặc khi ngưng thời kết thúc */
const datBom = (tr, u, p, giay, st, r) => { const d0 = tr.dich(u); tr.themVat({ loai: 'bomGio', u: u.ben, x: p.x, z: p.z, r, nguy: r + 0.3, nguyNang: 1.3, song: 4, dat: false, giay, dinh: u.n.bomDinh && d0.mau > 0 && kc(d0, p) < 1.2 ? d0 : null, buoc(q, v) { const d = v.dinh || q.dich(u); if (v.dinh && d.mau > 0) { v.x = d.x; v.z = d.z; } if (!v.kich && (v.t < v.giay || q.t < (biNgung(q, d) && kc(v, d) < v.r + 1 ? d.nho.ngung : 0))) return; v.het = 'no'; q.bao('seNo', { u: u.ben, x: v.x, z: v.z, r: v.r }); noTron(q, u, v.x, v.z, v.r, st, { chieu: 's1' }); } }); };
/** Con búp bê thứ i của đoàn, đi theo đúng vệt đường phù thủy vừa đi; đang Đêm Hành Hình thì đứng vào vòng */
function themBup(tr, u, i) {
  const c = bupBe(tr, u).at(-1) || u; tr.themVat({ loai: 'bupBe', u: u.ben, so: i, vi: i, x: c.x, z: c.z, r: 0.34, mauMax: (120 + 20 * u.cap) * (u.n.goCung ? 1.6 : 1), giap: u.cs.giap * 0.5, dat: false, khongCuop: true, buoc(t, v) {
    if (u.mau <= 0) return void (v.het = 'tat'); const n = u.nho, D = n.duong, H = n.hinh; let q;
    if (H) { const a = H.a + v.vi * 6.283 / Math.max(1, n.soBup); q = diem(H, a, H.r); } else { let can = 0.95 * (v.vi + 1); q = D[D.length - 1]; for (let j = D.length - 1; j > 0 && can > 0; j--) { const l = kc(D[j], D[j - 1]); if (l >= can) { const p = can / l; q = { x: D[j].x + (D[j - 1].x - D[j].x) * p, z: D[j].z + (D[j - 1].z - D[j].z) * p }; can = 0; } else { can -= l; q = D[j - 1]; } } }
    const k = kc(v, q); if (k > 0.02) { const s = Math.min(k, (4 + k * (H ? 14 : 6)) * DT); v.g = H ? goc(v, H) : goc(v, q); const h = goc(v, q); v.x += Math.sin(h) * s; v.z += Math.cos(h) * s; v.di = k > 0.05; } else v.di = false;
    for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && t.t >= (n.cham[d.ben] || 0) && kc(d, v) < d.r + v.r + 0.1) { n.cham[d.ben] = t.t + 0.8; t.satThuong(u, d, 30 + 5 * u.cap, 'phep', { chieu: 'mon', huong: goc(v, d) }); t.lamCham(d, 0.3, 1); t.bao('seCham', { u: u.ben, x: v.x, z: v.z }); }
  }, vo(t, v) { if (u.n.damTang && u.mau > 0) { t.bao('seTang', { u: u.ben, x: v.x, z: v.z, r: 1.5 }); noTron(t, u, v.x, v.z, 1.5, 50 + 8 * u.cap, { chieu: 'mon', sau: d => t.lamCham(d, 0.4, 1.2) }); } } });
}
/** Đổi hướng trọng lực trong Đêm Không Sáng */
const NGHIENG = { kieu: 'nghiengSan', ten: 'Nghiêng Sân', phim: 'R', hoi: [0], mana: 0, tung: 0, thu: 0.06, di: 1, khiKC: true };
/** Địch có bị dời chỗ được không: đang không thể cản phá thì không */
const chuyenDuoc = (tr, d) => !(tr.mien(d) || d.khongDay || d.neo > 0 || d.bat || d.rot || d.hoaVang > 0 || d.hopKin || d.trongBung || d.vo?.nang || d.gay?.c?.liLuc);
export default thieuNu({
  id: 'seren', ngoc: 30, saoId: 'keCapBM', tenSao: 'Kẻ Cắp Bình Minh',
  so: {
    ten: 'Seren', mau: 0xa7a3c9,
    chiso: { mau: [1350, 155], smvl: [50, 2.6], giap: [24, 3.6], khang: [30, 1.4], tocDanh: [0.68, 2.5], tocChay: 3.45, tam: 5.8, mana: [320, 40] },
    danh: { tung: 0.17, thu: 0.2, xa: true, tocDan: 24 }, noiTai: { ten: 'Khiên Đồng Hồ' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'bomGioS', ten: 'Bom Hẹn Giờ', phim: 'Q', loai: 'phep', hoi: bac(8, 6), mana: 45, tung: 0.14, xa: 6, vungXa: 2, giay: 1.5, st: bac(80, 240), smpt: 0.5, thu: 0.14 },
      s2: { kieu: 'baNong', ten: 'Súng Ba Nòng', phim: 'E', loai: 'phep', hoi: bac(9, 7), mana: 50, tung: 0.16, dai: 5, rong: 0.16, tocDan: 23, so: 3, st: bac(40, 110), smpt: 0.26, thu: 0.18 },
      s3: { kieu: 'tuaLaiS', ten: 'Tua Lại', phim: 'F', luotDi: true, hoi: bac(16, 12), mana: 55, tung: 0.08, lui: 2, theoCap: { hoiPt: bac(0.4, 0.6) }, thu: 0.08, tuThan: true },
      s4: { kieu: 'muaDanTG', ten: 'Mưa Đạn Thời Gian', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 100, tung: 0.5, tam: 6, goc: 360, ne: true, theoCap: { ngung: [1.2, 1.4, 1.6] }, st: [450, 675, 900], smpt: 1.4, thu: 0.2 },
    },
  },
  tn: u => [{ chu: u.nho.dem >= (u.n.nhipNhanhS ? 6 : 8) ? '⏱' : String((u.n.nhipNhanhS ? 6 : 8) - (u.nho.dem || 0)), mau: '#8a7ac8', n: 0, max: 0 }],
  dau(u) { Object.assign(u.nho, { dem: 0, vet: [], moc: 0, treo: [], giuTG: [], dangTha: false, vong: false, xepS4: null, hinh: null, cham: {} }); },
  /** Vòng Lặp: đòn chí tử thì tua về 3 giây trước. Dùng được ở cả ba dạng */
  giuMang(tr, b, u) { const n = b.nho; if (b !== u || !b.n.vongLapS || n.vong || b.vai || !n.vet) return false; n.vong = true; const h = n.vet[0] || u; tr.bao('seTua', { u: u.ben, x: u.x, z: u.z, x1: h.x, z1: h.z, chet: true }); hen(tr, u, 0.02, t => { if (u.mau <= 0) return; t.giaiKC(u); u.bay = null; if (u.gay?.ten !== 'hoa') u.gay = null; u.x = u.x0 = h.x; u.z = u.z0 = h.z; t.nhich(u, 0, 0); u.mau = Math.max(0.2 * u.mauMax, Math.min(h.mau || 0, 0.4 * u.mauMax)); u.mienST = Math.max(u.mienST, 0.4); n.mauO = u.mau; if (n.loaiN === 'sao') themHV(t, u, 25); else themOUe(t, u, 50, true); }); return true; },
  noi: {
    buoc(tr, u) { ghiVet(tr, u); chayGio(tr, u); },
    nhan: (tr, u, d) => u.n.khoanhKhac && (u.nho.dangTha || biNgung(tr, d)) ? 1.35 : 1,
  },
  banDanh(tr, u, g, d) {
    const n = u.nho, can = u.n.nhipNhanhS ? 6 : 8, dem = !u.dang;
    tr.banTen(u, { loai: 'danhSe', hinh: dem ? 'danSe' : 'kimBay', st: 0, stVat: u.cs.smvl, huong: g.khoa ? goc(u, d) : u.g, dich: g.khoa && !(d.tang > 0) ? d : null, toc: 24, dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.12, khiTrung(t, _, e, p) {
      const X = n.xepS4; if (biNgung(t, e)) { treo(t, u, e, { k: 'danh' }); if (X && X.het > t.t && X.con > 0) { X.con--; treo(t, u, e, { k: 's4', st: X.st, ma: X.ma }); } return; }      // Một Giây Dài: mỗi đòn trong lúc S4 xếp thêm một viên
      if (dem && n.dem >= can && !(e.nho.ngungMien > t.t)) { n.dem = 0; if (ngung(t, u, e, 0.6)) return treo(t, u, e, { k: 'danh' }); } t.trungDanh(u, e, u.cs.smvl, p.huong); if (dem) n.dem = Math.min(can, n.dem + 1);
    } });
  },
  kieu: {
    bomGioS(tr, u, g) { if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), st = tr.stChieu(u, 's1'); tr.bao('seNem', { u: u.ben, x: u.x, z: u.z, x1: p.x, z1: p.z, giay: 0.28 }); hen(tr, u, 0.28, t => datBom(t, u, p, c.giay - 0.28, st, c.vungXa)); tr.thuChieu(u, g); },
    baNong(tr, u, g) { if (!hetDa(g)) return; const c = g.c, so = u.n.danHoaCai ? 5 : c.so, st = tr.stChieu(u, 's2'), dem = {}; tr.bao('seBan', { u: u.ben, huong: u.g, so }); for (let i = 0; i < so; i++) tr.banTen(u, { loai: 's2', hinh: 'danSe', huong: u.g + (i - (so - 1) / 2) * 0.15, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: st, khiTrung(t, _, d, p) { const s = st * ((dem[d.ben] = (dem[d.ben] || 0) + 1) > 1 ? 0.6 : 1); if (biNgung(t, d)) treo(t, u, d, { k: 's2', st: s, ma: p.ma }); else t.satThuong(u, d, s, 'phep', { chieu: 's2', huong: p.huong, ma: p.ma }); } }); tr.thuChieu(u, g); },
    tuaLaiS(tr, u, g) {
      if (!hetDa(g)) return; const n = u.nho, lui = u.n.tuaSau ? 3 : g.c.lui, h = n.vet.find(q => q.t >= tr.t - lui) || n.vet[0] || u, mat = Math.max(0, (h.mau || 0) - u.mau); tr.bao('seTua', { u: u.ben, x: u.x, z: u.z, x1: h.x, z1: h.z }); u.x = u.x0 = h.x; u.z = u.z0 = h.z; tr.nhich(u, 0, 0); if (u.n.tuaSau) tr.giaiKC(u); if (mat) tr.hoiMau(u, mat * g.c.hoiPt); themOUe(tr, u, 8); themHV(tr, u, 10); luotGio(tr, u); tr.thuChieu(u, g);
    },
    muaDanTG(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's4'), n = u.nho; themOUe(tr, u, 30); themHV(tr, u, 25); u.no = 1; tr.phaVat(u, { x: u.x, z: u.z, r: c.tam }, 's4'); let hut = true;
      for (const d of tr.dichs(u)) {
        if (!(d.mau > 0) || d.vang > 0 || kc(u, d) - d.r > c.tam) continue; hut = false; const t0 = ngung(tr, u, d, c.ngung + (u.n.motGiayDai ? 0.3 : 0)); u.no = t0 + 0.6; tr.bao('seMua', { u: u.ben, d: d.ben, giay: t0 || 0.35 });
        if (t0) { for (let i = 0; i < 12; i++) treo(tr, u, d, { k: 's4', st: st / 12, a: i * Math.PI / 6, ma: u.soChieu }); if (u.n.motGiayDai) n.xepS4 = { con: 5, st: st / 12, het: tr.t + t0, ma: u.soChieu }; } else hen(tr, u, 0.35, t => { if (d.mau > 0) { t.bao('seTha', { u: u.ben, d: d.ben, n: 12, x: d.x, z: d.z }); t.satThuong(u, d, st, 'phep', { chieu: 's4', huong: goc(u, d) }); } });
        if (u.n.khoVuKhi) { const b = u.gt.chieu.s1, sb = (b.st[Math.max(0, u.capC.s1 - 1)] + b.smpt * u.cs.smpt) * 0.5; for (let i = 0; i < 3; i++) datBom(tr, u, trongSan(tr, diem(d, i * 2.094, 0.7), 0.3), t0 || 0.4, sb, 2); }          // Kho Vũ Khí: ba quả bom chồng nhau nên mỗi quả một nửa
      } if (hut) tr.bao('seMua', { u: u.ben, d: tr.dich(u).ben, giay: 0.35, hut: true }); tr.thuChieu(u, g);
    },
  },
  ai: {
    neKhien: 4.4, cuLy: () => 5.1,
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, treoD = biNgung(tran, d), can = u.n.nhipNhanhS ? 6 : 8, bom = tran.vat.some(v => v.loai === 'bomGio' && v.u === u.ben && kc(v, d) < 2), h = n.vet.find(q => q.t >= tran.t - 2) || n.vet[0];
      if (co('s3') && h && h.mau - u.mau > 0.17 * u.mauMax && (u.mau < 0.75 * u.mauMax || k < 3) && !(tran.lua !== null && Math.hypot(h.x, h.z) > tran.lua - 0.5) && Math.abs(h.x) < tran.bien.w && Math.abs(h.z) < tran.bien.h) return 's3';
      if (treoD) return co('s2') && o.nhin && k < 5.2 ? 's2' : co('s1') && k < 6.2 && d.nho.ngung - tran.t > 0.3 ? 's1' : null;
      if (co('s4') && k < 5.8 && !o.rinh && !(d.nho.ngungMien > tran.t) && (bom || o.chet('s4') || !conLuot(o) || o.so < 0.03) && o.mauD < 0.85) return 's4'; if (co('s1') && k < 6.2 && (n.dem >= can - 1 || o.ketD || o.chamD || k < 3 || o.so < 0.05)) return 's1'; if (co('s2') && o.nhin && k < 4.8) return 's2'; return null;
    },
  },
  // ---------- ĐOÀN RƯỚC ĐÊM ----------
  pt: {
    ten: 'Đoàn Rước Đêm',
    chieu: {
      s1: { kieu: 'kimQuet', ten: 'Kim Đồng Hồ', phim: 'Q', loai: 'phep', hoi: [6], tung: 0.24, tam: 3, goc: 360, st: bac(90, 250), smpt: 0.55, thu: 0.2, di: 0.6, tuThan: true },
      s2: { kieu: 'dieuHanh', ten: 'Diễu Hành', phim: 'E', loai: 'phep', luotDi: true, hoi: [10], tung: 0.2, dai: 7, rong: 0.6, toc: 14, choang: 0.8, st: bac(60, 160), smpt: 0.3, thu: 0.15 },      // tài liệu không ghi sát thương của W2, tự chọn mức nhẹ
      s3: { kieu: 'gioChet', ten: 'Giờ Chết', phim: 'F', loai: 'phep', hoi: [14], tung: 0.4, ngung: 0.8, thu: 0.2, tuThan: true, di: 0.6 },
      s4: { kieu: 'demHanhHinh', ten: 'Đêm Hành Hình', phim: 'R', loai: 'phep', hoi: [30], tung: 0.8, xa: 7, vungXa: 4, giay: 1.5, st: [500, 750, 1000], smpt: 1.55, choang: 0.8, thu: 0.2, liLuc: true },
      p: { kieu: 'diemDanh', ten: 'Điểm Danh', phim: 'Shift', hoi: [10], tung: 0.12, thu: 0.1, tuThan: true, luotDi: true },
    },
    tn: u => [{ chu: `🪆${u.nho.soBup ?? 0}`, mau: '#a7a3c9', n: 0, max: 0 }],
    tieu: (tr, u) => u.n.dongHoDung && tr.t - u.nho.ptLuc < 8 ? 0 : HOA.tieu,
    vao(tr, u) { u.cs.giap += 20; u.cs.khang += 20; const n = u.nho, c = u.gt.chieu; if (u.n.kimSac) c.s1.tam = 3.8; if (u.n.trongDon) { u.cs.tocChay *= 1.15; c.s2.choang = 1; } if (u.n.lenDayCot) c.s3.ngung = 1.1; n.duong = [{ x: u.x, z: u.z }]; n.cham = {}; n.hinh = null; n.maxBup = n.soBup = u.n.tuyTungMoi ? 8 : 6; for (let i = 0; i < n.soBup; i++) themBup(tr, u, i); },
    noi: {
      buoc(tr, u) { const n = u.nho, D = n.duong, c = D[D.length - 1]; ghiVet(tr, u); if (kc(c, u) > 0.12) { D.push({ x: u.x, z: u.z }); if (D.length > 110) D.shift(); } const ds = bupBe(tr, u); n.soBup = ds.length; ds.forEach((v, i) => { v.vi = i; }); chayGio(tr, u); },
      nhan: (tr, u, d) => u.n.khoanhKhac && (u.nho.dangTha || biNgung(tr, d)) ? 1.35 : 1,
      giam: (tr, u, tu) => tu && u.nho.soBup > 0 ? 0.6 : 1,
      biTrung(tr, u, tu, ca) { if (!tu) return; const v = bupBe(tr, u).at(-1); if (!v) return; v.mau -= ca * 2 / 3; tr.bao('seDo', { u: u.ben, x: v.x, z: v.z }); if (v.mau <= 0) { v.het = 'vo'; v.vo(tr, v); } },
    },
    kieu: {
      kimQuet(tr, u, g) { if (!hetDa(g)) return; tr.bao('seKim', { u: u.ben, r: g.c.tam, huong: u.g }); quat(tr, u, g, { x: u.x, z: u.z, r: g.c.tam }); tr.thuChieu(u, g); },
      dieuHanh(tr, u, g) { const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('seDieu', { u: u.ben, huong: u.g, dai: c.dai }); } if (g.pha === 'lao' && luotQua(tr, u, g, c, d => { if (tr.gay(u, d, 's2', u.g)) { tr.choang(d, c.choang); if (u.n.duoiCung) u.hoi.s1 = 0; } })) tr.thuChieu(u, g); },
      gioChet(tr, u, g) { if (!hetDa(g)) return; const c = g.c, ds = trongVongBup(tr, u); tr.bao('seGio', { u: u.ben, x: ds[0]?.x ?? u.x, z: ds[0]?.z ?? u.z, trung: ds.length > 0 }); for (const d of ds) ngung(tr, u, d, c.ngung); tr.thuChieu(u, g); },
      demHanhHinh(tr, u, g) {
        const c = g.c, n = u.nho; if (!g.p) { const d = tr.dich(u); g.p = d.mau > 0 && !(d.vang > 0) && kc(u, d) < c.xa + 0.5 ? trongSan(tr, d, 0.5) : diemNgam(tr, u, g, 0); n.hinh = { x: g.p.x, z: g.p.z, r: c.vungXa, a: goc(g.p, u) }; baoVung(tr, u, g.p, c.vungXa, c.tung, 2.4); u.no = 3; tr.bao('seTrong', { u: u.ben, x: g.p.x, z: g.p.z, r: c.vungXa, giay: c.tung }); }
        if (!hetDa(g)) return; const H = n.hinh, st = tr.stChieu(u, 's4'), so0 = bupBe(tr, u).length, ma = u.soChieu; tr.thuChieu(u, g); if (!H) return; const nhot = tr.dichs(u).filter(d => d.mau > 0 && kc(d, H) < c.vungXa); tr.bao('seHinh', { u: u.ben, x: H.x, z: H.z, r: c.vungXa, giay: c.giay });
        const khep = (t, he) => { t.bao('seKhep', { u: u.ben, x: H.x, z: H.z, r: 2 }); noTron(t, u, H.x, H.z, 2, st * he, { chieu: 's4', sau: d => { if (he === 1) t.choang(d, c.choang); } }); };
        tr.themVat({ loai: 'vongHinh', u: u.ben, x: H.x, z: H.z, r: c.vungXa, nguy: c.vungXa + 0.3, nguyNang: 2, song: c.giay, dat: false, buoc(t, v) { if (u.mau <= 0) { v.het = 'tat'; return; } v.r = H.r = c.vungXa - (c.vungXa - 1.5) * v.t / c.giay; const kin = so0 >= 3 && bupBe(t, u).length >= so0; v.kin = kin; if (kin) for (const d of nhot) { const k = kc(d, v), m = v.r - d.r * 0.5; if (d.mau <= 0 || d.vang > 0 || d.vuot > t.t || d.bay || k <= m || k > v.r + 1.1) continue; const h = goc(v, d); d.x = v.x + Math.sin(h) * m; d.z = v.z + Math.cos(h) * m; t.nhich(d, 0, 0); } }, tan(t) { n.hinh = null; khep(t, 1); if (u.n.luoiRoi) hen(t, u, 0.6, q => { if (u.mau > 0) khep(q, 0.5); }); } });
      },
      diemDanh(tr, u, g) {
        if (!hetDa(g)) return; const n = u.nho; let so = bupBe(tr, u).length; for (let i = 0; i < 2 && so < n.maxBup; i++, so++) themBup(tr, u, 100 + tr.soDan); const ds = bupBe(tr, u), v = ds.at(-1); ds.forEach((w, i) => { w.vi = i; }); n.soBup = ds.length;
        if (v) { const a = { x: u.x, z: u.z }; n.duong.reverse(); u.x = u.x0 = v.x; u.z = u.z0 = v.z; tr.nhich(u, 0, 0); v.x = v.x0 = a.x; v.z = v.z0 = a.z; n.duong.push({ x: u.x, z: u.z }); tr.bao('seDiem', { u: u.ben, x: a.x, z: a.z, x1: u.x, z1: u.z }); } tr.thuChieu(u, g);
      },
    },
    ai: { cuLy: o => o.u.hoi.s1 < 1 || o.u.hoi.s3 < 1 ? 2 : 3.4, chon(o) {
      const { u, d, k, co, tran } = o, mien = d.nho.ngungMien > tran.t; if (co('s4') && k < 6.5 && u.nho.soBup >= 3 && (!conLuot(o) || o.ketD || o.chet('s4'))) return 's4'; if (co('p') && (u.nho.maxBup - u.nho.soBup >= 2 || (o.mauU < 0.3 && k < 2.5))) return 'p'; if (co('s3') && !mien && trongVongBup(tran, u).includes(d)) return 's3'; if (co('s1') && k - d.r < u.gt.chieu.s1.tam - 0.2) return 's1'; if (co('s2') && k > 1.5 && k < 7 && o.nhin) return 's2'; return null; } },
  },
  // ---------- ⭐ KẺ CẮP BÌNH MINH ----------
  sao: {
    mau: '#b98cff',
    chieu: {
      s1: { kieu: 'xoayTrang', ten: 'Xoay Trang', phim: 'Q', loai: 'phep', hoi: [6], tung: 0.4, xa: 7, vungXa: 2.5, st: bac(80, 220), smpt: 0.5, thu: 0.12 },
      s2: { kieu: 'vietLai', ten: 'Viết Lại', phim: 'E', loai: 'phep', hoi: [10], tung: 0.12, xa: 7, giay: 2, choang: 0.5, st: bac(80, 220), smpt: 0.5, thu: 0.12 },
      s3: { kieu: 'gapSan', ten: 'Gấp Sân', phim: 'F', loai: 'phep', luotDi: true, giu: true, haiKieu: 'chạm: tới đó ngay; giữ: kéo địch trên đường gấp về mình', hoi: [8], tich: 0.3, cham: 0.2, tung: 0.08, xa: 8, keo: 4, rong: 0.9, st: bac(60, 170), smpt: 0.4, thu: 0.1 },
      s4: { kieu: 'demKhongSang', ten: 'Đêm Không Sáng', phim: 'R', loai: 'phep', hoi: [99], tung: 0.8, tam: 6.5, goc: 360, giay: 5, truot: 1.4, stMep: [60, 90, 120], smptMep: 0.18, st: [420, 630, 840], smpt: 1.3, thu: 0.15, tuThan: true, liLuc: true },
      p: { kieu: 'buongTay', ten: 'Búng Tay', phim: 'Shift', loai: 'phep', hoi: [12], tung: 0, tam: 6, goc: 360, thu: 0.1, tuThan: true },
    },
    lau: u => u.n.theGioiMoi ? 20 : 0, ra(tr, u) { if (u.n.chuocToi) { tr.hoiMau(u, 0.15 * u.mauMax); u.hoi.s3 = 0; } },
    vao(tr, u) { csDang(u, { giap: 15, khang: 15, tocChay: 0.1 * u.cs.tocChay, hutPhep: 0.1 }); if (u.n.netButNhanh) u.gt.chieu.s2.giay = 1.4; if (u.n.vietHaiDong) u.gt.chieu.s2.luot = 2; if (u.n.gapDoi) u.gt.chieu.s3.luot = 2; if (u.n.trangRong) u.gt.chieu.s1.vungXa = 3.5; u.nho.demL = 0; },
    noi: {
      buoc(tr, u) {
        ghiVet(tr, u); chayGio(tr, u); const R = u.n.lanhDiaRong ? 6.5 : 5, m = u.n.binhMinhTre ? 0.4 : 0.3; for (const d of tr.dichs(u)) { if (d.mau <= 0 || kc(u, d) > R) continue; for (const k of ['s1', 's2', 's3', 's4', 'p']) { const L = d.luot[k]; if (L) { if (L.n < L.max && L.t > 0) L.t += DT * m; } else if (d.hoi[k] > 0) d.hoi[k] += DT * m; } } const h = hat(tr, u); if (h && kc(u, h) < R) h.hut = true;
      },
      nhan: (tr, u, d) => u.n.khoanhKhac && (u.nho.dangTha || biNgung(tr, d)) ? 1.35 : 1,
      /** Mỗi đòn thường thứ ba phóng thêm năm lông kim giờ */
      trungDanh(tr, u, d) { const n = u.nho; if (++n.demL < 3) return; n.demL = 0; const h = goc(u, d), st = 12 + 2 * u.cap + 0.09 * u.cs.smpt; tr.bao('sePhay', { u: u.ben, huong: h }); for (let i = 0; i < 5; i++) tr.banTen(u, { loai: 'longSe', hinh: 'longKim', huong: h + (i - 2) * 0.19, toc: 20, dai: 6, rong: 0.18, st, loaiST: 'phep', chieu: 'donPhep' }); },
    },
    kieu: {
      /** Mảnh sân xoay nửa vòng: địch, đạn địch, vật triệu hồi của địch sang phía đối diện và quay lưng lại */
      xoayTrang(tr, u, g) {
        const c = g.c; if (!g.p) { g.p = diemNgam(tr, u, g, 0); baoVung(tr, u, g.p, c.vungXa, c.tung, 1.3); tr.bao('seXoayBao', { u: u.ben, x: g.p.x, z: g.p.z, r: c.vungXa, giay: c.tung }); } if (!hetDa(g)) return; const p = g.p, R = c.vungXa, st = tr.stChieu(u, 's1'), doi = q => ({ x: 2 * p.x - q.x, z: 2 * p.z - q.z }); tr.bao('seXoay', { u: u.ben, x: p.x, z: p.z, r: R });
        for (const d of tr.dichs(u)) {
          if (d.mau <= 0 || d.vang > 0 || kc(d, p) > R + d.r * 0.5) continue; const h0 = goc(p, d); if (chuyenDuoc(tr, d)) { const q = trongSan(tr, doi(d), d.r + 0.1), a = { x: d.x, z: d.z }; d.x = q.x; d.z = q.z; if (tr.san.cot.some(k => !k.w && kc(k, d) < k.r + 0.05)) d.x += 0.1; tr.nhich(d, 0, 0); d.x0 = d.x; d.z0 = d.z; d.g += Math.PI; if (d.bay) { d.bay.dx *= -1; d.bay.dz *= -1; } const G = d.gay; if (G) { if (G.h !== undefined) G.h += Math.PI; if (G.khoa) G.khoa = false; } tr.bao('seBiXoay', { u: u.ben, d: d.ben, x: a.x, z: a.z, x1: d.x, z1: d.z }); }
          tr.satThuong(u, d, st, 'phep', { chieu: 's1', huong: h0 });
        }
        for (const o of tr.dan) if ((o.u - u.ben) % 2 && !o.het && kc(o, p) < R) { const q = doi(o); o.x = o.x0 = q.x; o.z = o.z0 = q.z; o.huong += Math.PI; o.dich = null; o.da = 0; }
        for (const v of tr.vat) if (v.mauMax && (v.u - u.ben) % 2 && !v.het && !v.can && !v.dia && kc(v, p) < R) { const q = trongSan(tr, doi(v), 0.4); v.x = v.x0 = q.x; v.z = v.z0 = q.z; if (v.g !== undefined) v.g += Math.PI; tr.danhVat(v, st, u); } tr.thuChieu(u, g);
      },
      vietLai(tr, u, g) {
        if (!hetDa(g)) return; const c = g.c, ds = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && tr.thay(u, d) && kc(u, d) - d.r < c.xa), p0 = diem(u, u.g, Math.min(g.xa, c.xa)), d = ds.sort((a, b) => kc(a, p0) - kc(b, p0))[0]; if (!d) { u.hoi.s2 *= 0.3; return tr.thuChieu(u, g); }
        const st = tr.stChieu(u, 's2'), ma = u.soChieu, p = { x: d.x, z: d.z }; tr.bao('seViet', { u: u.ben, d: d.ben, x: p.x, z: p.z, giay: c.giay });
        tr.themVat({ loai: 'cauChu', u: u.ben, x: p.x, z: p.z, r: 0.8, d: d.ben, song: c.giay, dat: false, tan(t) {
          if (d.mau <= 0 || u.mau <= 0) return; const cu = { x: d.x, z: d.z }; if (d.vang > 0 || d.bat || t.mien(d) || d.neo > 0 || d.hopKin) return void t.bao('seHutViet', { u: u.ben, x: p.x, z: p.z }); t.ngat(d, 'viet'); d.bay = null; t.choang(d, c.choang + 0.18); t.bao('seKeo', { u: u.ben, d: d.ben, x: cu.x, z: cu.z, x1: p.x, z1: p.z });
          t.themVat({ loai: 'danDi', u: u.ben, x: d.x, z: d.z, song: 0.18, dat: false, buoc(q, v) { if (d.mau <= 0 || d.bay || d.bat) return void (v.het = 'tan'); const s = Math.min(1, v.t / 0.17); d.x = cu.x + (p.x - cu.x) * s; d.z = cu.z + (p.z - cu.z) * s; }, tan(q) { if (d.mau <= 0) return; d.x = p.x; d.z = p.z; q.nhich(d, 0, 0); q.satThuong(u, d, st, 'phep', { chieu: 's2', ma }); if (u.n.ketCucKhac && d.chieuCuoi) { const k = d.chieuCuoi, L = d.luot[k]; if (L) { if (L.n < L.max) L.t += 3; } else if (d.hoi[k] > 0) d.hoi[k] += 3; } } });
        } }); tr.thuChieu(u, g);
      },
      /** Chạm: Seren tới đó ngay. Giữ: địch trên đường gấp bị kéo về */
      gapSan(tr, u, g, y) {
        const c = g.c; if (g.pha === 'tich') { if (y.huy) { u.gay = null; u.hoi.s3 *= 0.3; return tr.bao('huy', { u: u.ben, ten: 's3' }); } if (y.giu && g.t < 3) { g.tayKeo = y.chuaKeo === false; return; } g.keo = g.t >= c.tich && !g.tayKeo; g.pha = 'tung'; g.t = 0; } if (!hetDa(g)) return;
        const st = tr.stChieu(u, 's3'), h = u.g, xa = Math.max(1.5, Math.min(c.xa, g.keo ? c.xa : g.xa)), a = { x: u.x, z: u.z }, ds = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && xaDoan(d, a.x, a.z, a.x + Math.sin(h) * (xa + 0.6), a.z + Math.cos(h) * (xa + 0.6)) < c.rong + d.r);
        if (g.keo) { tr.bao('seGap', { u: u.ben, x: a.x, z: a.z, huong: h, dai: xa, keo: true }); for (const d of ds) { const k = kc(u, d), q = Math.min(c.keo * (1 - Math.min(0.6, d.khangDay)), k - 2); if (q > 0.1 && chuyenDuoc(tr, d)) { tr.ngat(d, 'gap'); const p = trongSan(tr, diem(d, goc(d, u), q), d.r); d.bay = null; d.x = d.x0 = p.x; d.z = d.z0 = p.z; tr.nhich(d, 0, 0); } tr.satThuong(u, d, st, 'phep', { chieu: 's3', huong: goc(d, u) }); } }
        else { const d = ds.sort((p, q) => Math.abs(kc(u, p) - xa) - Math.abs(kc(u, q) - xa))[0], q = trongSan(tr, d && Math.abs(kc(u, d) - xa) < 1.6 ? diem(u, goc(u, d), Math.max(0.5, kc(u, d) - 1.4)) : diem(u, h, xa), u.r); hien(tr, u, q.x, q.z); tr.vuaLuot(u); tr.bao('seGap', { u: u.ben, x: a.x, z: a.z, huong: h, dai: kc(a, u), x1: u.x, z1: u.z }); for (const e of ds) tr.satThuong(u, e, st, 'phep', { chieu: 's3', huong: h }); } tr.thuChieu(u, g);
      },
      /** Cắt rời mảnh sân: rìa là vách, Seren chọn hướng trọng lực, bấm lại để đổi, mỗi giây một lần */
      demKhongSang(tr, u, g, y) {
        const c = g.c; if (!g.bao) { g.bao = true; baoVung(tr, u, u, c.tam, c.tung, 1.8); u.no = c.tung + c.giay; tr.bao('seTra', { u: u.ben, x: u.x, z: u.z, r: c.tam, giay: c.tung }); } if (!hetDa(g)) return; const st = tr.stChieu(u, 's4'), cap = Math.max(0, u.capC.s4 - 1), V = { x: u.x, z: u.z, r: c.tam, cot: true }, trong = tr.tuong.filter(q => q.mau > 0 && !q.vq && !q.rot && kc(q, V) < V.r + q.r * 0.5), luc = {};
        for (const q of trong) { q.vq = V; if (q.bay) q.bay = null; q.quaMep = false; } const tan = t => { for (const q of trong) if (q.vq === V) { q.vq = null; if (q.mau > 0) { const o = trongSan(t, q, q.r); q.x = q.x0 = o.x; q.z = q.z0 = o.z; if (q.bay) q.bay = null; t.nhich(q, 0, 0); } } delete u.lai.s4; if (u.nho.doc) u.nho.doc = null; };
        tr.bao('seDem', { u: u.ben, x: V.x, z: V.z, r: V.r, giay: c.giay }); const v = u.nho.doc = tr.themVat({ loai: 'vungDem', u: u.ben, x: V.x, z: V.z, r: V.r, nguy: 0, song: c.giay, dat: false, bat: 0, h: u.g, doiLuc: -9, buoc(t, w) {
          if (u.mau <= 0) { tan(t); w.het = 'tat'; return; } if (!u.lai.s4 && t.t >= w.doiLuc + 1) t.moLai(u, 's4', w.song - w.t, NGHIENG);
          for (const e of t.tuong) if (!trong.includes(e) && e.mau > 0 && !(e.vang > 0)) { const k = kc(e, V), m = V.r + e.r; if (k < m) { const h = goc(V, e); e.x = V.x + Math.sin(h) * m; e.z = V.z + Math.cos(h) * m; if (e.bay) e.bay = null; t.nhich(e, 0, 0); } }
          for (const d of trong) { if (d === u || (d.ben - u.ben) % 2 === 0 || d.mau <= 0 || d.vang > 0) continue; if (chuyenDuoc(t, d)) { const s = c.truot * (1 - Math.min(0.6, d.khangDay)) * DT; t.nhich(d, Math.sin(w.h) * s, Math.cos(w.h) * s); } if (kc(d, V) > V.r - d.r - 0.04 && t.t >= (luc[d.ben] || 0)) { luc[d.ben] = t.t + 1; t.bao('seMep', { u: u.ben, x: d.x, z: d.z, huong: goc(V, d) }); t.satThuong(u, d, c.stMep[cap] + c.smptMep * u.cs.smpt, 'phep', { chieu: 's4', huong: goc(d, V) }); if (d.mau > 0) t.choang(d, 0.3); } }
          for (const p of t.dan) if ((p.u - u.ben) % 2 && !p.het && kc(p, w) < w.r) { p.het = true; p.no = null; p.khiHet = null; w.bat++; t.bao('seKhung', { u: u.ben, x: p.x, z: p.z, huong: p.huong }); } }, tan(t, w) { tan(t); t.bao('seRoi', { u: u.ben, x: w.x, z: w.z, r: w.r, n: 14 + w.bat }); for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && kc(d, w) < w.r + 0.6) t.satThuong(u, d, st * (1 + Math.min(0.25, 0.05 * w.bat)), 'phep', { chieu: 's4', huong: goc(w, d) }); } }); tr.thuChieu(u, g); void v;
      },
      nghiengSan(tr, u, g) { if (!hetDa(g)) return; const w = u.nho.doc; if (w && !w.het) { w.h = u.g; w.doiLuc = tr.t; tr.bao('seNghieng', { u: u.ben, x: w.x, z: w.z, r: w.r, huong: w.h }); } tr.thuChieu(u, g); },
      buongTay(tr, u, g) {
        if (!hetDa(g)) return; let trung = false; for (const d of tr.dichs(u)) { if (d.mau <= 0 || d.vang > 0 || kc(u, d) - d.r > g.c.tam || !tr.thay(u, d)) continue; const q = d.gay; if (q && q.ten !== 'danh' && ['tung', 'tich'].includes(q.pha) && !q.c?.liLuc && !tr.mien(d)) { trung = true; tr.ngat(d, 'bung'); d.gay = null; d.khongDay = false; tr.camLang(d, 0.7); tr.bao('seBung', { u: u.ben, d: d.ben, x: d.x, z: d.z }); } else tr.lamCham(d, 0.2, 1); } tr.bao('seTach', { u: u.ben, x: u.x, z: u.z, trung }); tr.thuChieu(u, g);
      },
    },
    /** Giữ địch trong vòng 5 đv; đang nghiêng sân thì đổi hướng khi địch vừa quen chạy ngược */
    ai: { cuLy: () => 4.3, giu: (o, k) => k === 's3' && !!o.u.nho.muonKeo, tha: o => o.u.gay.t > 0.32, chon(o) {
      const { u, d, k, co, tran, thay } = o, con = u.nho.saoHet - tran.t, T = thay, mepD = Math.min(tran.bien.w - Math.abs(d.x), tran.bien.h - Math.abs(d.z)), w = u.nho.doc, G = d.gay; if (co('p') && k < 6 && T && T.ten !== 'danh' && ['tung', 'tich'].includes(T.pha) && (T.ten === 's4' || T.pha === 'tich' || o.so < 0.3)) return 'p';
      if (o.lai('s4') && w && !w.het && u.lai.s4.c === NGHIENG) { const r = goc(w, d), nguoc = Math.cos(goc(d, { x: d.x + d.vx, z: d.z + d.vz }) - w.h) < -0.3 && Math.hypot(d.vx, d.vz) > 1; if (tran.t - w.doiLuc > 1.2 && (nguoc || Math.cos(r - w.h) < 0.5) && kc(d, w) > 1) { o.y.ngamDat = r + (o.so - 0.5) * 0.6; return 's4'; } }
      if (co('s4') && k < 5.4 && !u.vq && (con < 7 || o.chet('s4') || tran.dan.filter(p => (p.u - u.ben) % 2).length > 2 || (o.mauD < 0.6 && o.so < 0.1))) return 's4';
      if (co('s2') && k < 7 && (o.tuongD < 1.2 || (tran.san.vuc && mepD < 1.8) || o.ketD || o.so < 0.06)) return 's2';
      if (co('s1') && k < 7 && ((G && G.ten !== 'danh' && ['tung', 'lao', 'tich'].includes(G.pha) && G.t > 0.12) || (o.so < 0.05 && k < 5) || o.ketD)) { o.y.xa = Math.max(0.5, G?.pha === 'lao' ? k - 1.2 : k + (o.sat && k < 3 ? 1.2 : -0.6)); return 's1'; }
      if (co('s3') && k < 8) { if (k > 4.6 && o.nhin && (o.mauD < o.mauU + 0.1 || o.so < 0.1)) { u.nho.muonKeo = true; o.y.xa = k; return 's3'; } if (o.sat && k < 2.4 && (dangRaChieu(o) || o.mauU < 0.5)) { u.nho.muonKeo = false; o.y.ngamDat = huongThoat(tran, u, d, 6); o.y.xa = 6; return 's3'; } }
      return null; } },
  },
  nhanh: {
    3: [{ id: 'nhipNhanhS', ten: 'Nhịp Nhanh', mota: 'Nội tại cần 6 đòn thay vì 8' }, { id: 'bomDoi', ten: 'Bom Đôi', mota: 'Bom Hẹn Giờ có 2 lượt', ap: u => { u.gt.chieu.s1.luot = 2; } }, { id: 'keCapBM', ten: '⭐ Kẻ Cắp Bình Minh', mota: 'Không bao giờ hóa phù thủy. Ngọc đầy thì mọc cánh kim đồng hồ 14 giây, bộ chiêu mới, dùng lại nhiều lần mỗi hiệp' }],
    6: [{ id: 'khoanhKhac', ten: 'Khoảnh Khắc', mota: 'Đánh kẻ đang bị ngưng thời +35% sát thương' }, { id: 'bomDinh', ten: 'Bom Dính', mota: 'Bom ném trúng thì bám theo người' }, { id: 'tuaSau', ten: 'Tua Sâu', mota: 'Tua Lại về 3s trước và xóa khống chế' }],
    9: [{ id: 'ketKim', ten: 'Kẹt Kim', mota: 'Hết ngưng thời, địch chậm 40% 1,5s' }, { id: 'danHoaCai', ten: 'Đạn Hoa Cải', mota: 'Súng Ba Nòng bắn 5 viên' }, { id: 'luotGiuaGio', ten: 'Lướt Giữa Giờ', mota: 'Sau khi ngưng thời hoặc Tua Lại: +30% tốc chạy và tốc đánh 2,5s' }],
    12: [{ id: 'motGiayDai', ten: 'Một Giây Dài', mota: 'Chiêu cuối ngưng thêm 0,3s; đánh thường lúc đó xếp thêm đạn, tối đa 5 viên' }, { id: 'khoVuKhi', ten: 'Kho Vũ Khí', mota: 'Chiêu cuối kèm 3 Bom Hẹn Giờ nổ cùng loạt đạn' }, { id: 'vongLapS', ten: 'Vòng Lặp', mota: 'Đòn chí tử thì tua về 3s trước, còn ít nhất 20% máu, ngọc +50 (dạng ⭐ +25), mỗi hiệp một lần' }],
  },
  cayPT: {
    6: [{ id: 'tuyTungMoi', ten: 'Tùy Tùng Mới', mota: '8 búp bê' }, { id: 'kimSac', ten: 'Kim Sắc', mota: 'Kim Đồng Hồ rộng 3,8 đv' }, { id: 'trongDon', ten: 'Trống Dồn', mota: 'Tốc chạy +15%, Diễu Hành choáng 1s' }],
    9: [{ id: 'goCung', ten: 'Gỗ Cứng', mota: 'Búp bê +60% máu' }, { id: 'duoiCung', ten: 'Đuổi Cùng', mota: 'Diễu Hành trúng thì Kim Đồng Hồ hồi ngay' }, { id: 'lenDayCot', ten: 'Lên Dây Cót', mota: 'Giờ Chết ngưng 1,1s' }],
    12: [{ id: 'damTang', ten: 'Đám Tang Lớn', mota: 'Mỗi búp bê gãy nổ 1,5 đv: 50 +8/cấp, chậm 40%' }, { id: 'luoiRoi', ten: 'Lưỡi Rơi Hai Lần', mota: 'Đêm Hành Hình khép thêm lần nữa sau 0,6s, 50% sát thương' }, { id: 'dongHoDung', ten: 'Đồng Hồ Đứng', mota: '8s đầu sau khi hóa không tự mất máu' }],
  },
  caySao: {
    6: [{ id: 'lanhDiaRong', ten: 'Lãnh Địa Rộng', mota: 'Vòng nội tại rộng 6,5 đv' }, { id: 'netButNhanh', ten: 'Nét Bút Nhanh', mota: 'Viết Lại chỉ chờ 1,4s' }, { id: 'trangRong', ten: 'Trang Rộng', mota: 'Xoay Trang rộng 3,5 đv' }],
    9: [{ id: 'binhMinhTre', ten: 'Bình Minh Trễ', mota: 'Địch trong vòng hồi chiêu chậm 40%' }, { id: 'vietHaiDong', ten: 'Viết Hai Dòng', mota: 'Viết Lại có 2 lượt' }, { id: 'gapDoi', ten: 'Gấp Đôi', mota: 'Gấp Sân có 2 lượt' }],
    12: [{ id: 'theGioiMoi', ten: 'Thế Giới Mới', mota: 'Dạng kéo dài 20s' }, { id: 'ketCucKhac', ten: 'Kết Cục Khác', mota: 'Kéo về còn cộng 3s vào hồi chiêu mà địch vừa dùng' }, { id: 'chuocToi', ten: 'Chuộc Tội', mota: 'Hết dạng ⭐: hồi 15% máu và Tua Lại hồi ngay' }],
  },
  /** Địch có chiêu tụ thì ⭐ để Búng Tay; còn lại Nhịp Nhanh */
  chonNhanh: (c, { dich, rnd }) => c !== 3 || rnd() < 0.2 ? undefined : dich.some(b => Object.values(TUONG[b.id].chieu).some(q => q.tich >= 0.8 || q.tung >= 0.6)) ? 2 : 0,
  lenh: { ten: 'Dừng lại!', hinh: '⏱', chieu: 's4', mota: 'Dùng chiêu cuối khi có thể' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 2], 6: [0, 1], 9: [1, 0], 12: [2, 0], 106: [0, 1], 109: [1, 0], 112: [1, 2], 206: [0, 2], 209: [0, 1], 212: [0, 2] } },
});
/** Ghi vết đường đi và máu để Tua Lại, Vòng Lặp */
function ghiVet(tr, u) { const n = u.nho; if ((n.moc -= DT) <= 0) { n.moc = 0.1; n.vet.push({ x: u.x, z: u.z, mau: u.mau, t: tr.t }); while (n.vet[0].t < tr.t - 3.05) n.vet.shift(); } }
/** Địch đang nằm trong vòng búp bê: ít nhất 3 con ở gần, hoặc đứng sát phù thủy */
function trongVongBup(tr, u) { const ds = bupBe(tr, u); return tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && (ds.filter(v => kc(v, d) < 2.6).length >= 3 || (ds.length && kc(u, d) < 2.4))); }
