// RANNATA, thợ đặt ray. Luật theo DOT_9.md mục 5. Đặt ray, thổi còi, tàu chạy hết tuyến và hất kẻ đứng trên ray sang ngang.
import { DT } from '../data.js';
import { goc, kc, diem, xaDoan } from '../toan.js';
import { hetDa, bac, hen, diemNgam, trongSan, noTron, nguyDoan, xuyenSan } from '../chieuchung.js';
import { nghiChung, huongThoat } from '../maychung.js';
const ray = (tr, u) => tr.vat.filter(v => v.loai === 'rayTau' && v.u === u.ben && !v.het);
const tuyen = (tr, u) => ray(tr, u).filter(v => v.tuyen === u.nho.tuyen);
const cuoiRay = v => ({ x: v.doan[2], z: v.doan[3] });
const duongRay = ds => ds.length ? [{ x: ds[0].doan[0], z: ds[0].doan[1] }, ...ds.map(cuoiRay)] : [];
const trenRay = (tr, u, p) => ray(tr, u).some(v => xaDoan(p, ...v.doan) < 0.62);
const xaTuyen = (tr, u, p) => Math.min(99, ...tuyen(tr, u).map(v => xaDoan(p, ...v.doan)));
/** Tàu chạy dọc các điểm trong `duong`, ai đứng trên đường thì bị hất ngang */
function chayTau(tr, u, o) {
  const [a, b] = o.duong; return tr.themVat({ loai: 'tauLua', u: u.ben, x: a.x, z: a.z, g: goc(a, b), r: 0.6, song: 12, dat: false, i: 0, toc: u.n.tocHanhR ? 20 : 15.5, he: 1, da: 0, daVat: new Set(), ...o, buoc(t, v) {
    let s = v.toc * DT; while (s > 0) { const q = v.duong[v.i + 1]; if (!q) { v.het = 'tan'; if (v.no && !v.boRay) { t.bao('raNoTau', { u: u.ben, x: v.x, z: v.z, r: 2.5 }); noTron(t, u, v.x, v.z, 2.5, 120 + 0.5 * u.cs.smpt, { chieu: 'mon', day: 1 }); } return; } const k = kc(v, q); if (k > 1e-6) v.g = goc(v, q); const l = Math.min(s, k); v.x += Math.sin(v.g) * l; v.z += Math.cos(v.g) * l; s -= l + 1e-6; if (k - l < 1e-6) { v.i++; if (v.i === v.nua) { v.he *= 0.5; v.da = 0; } } }
    for (const w of t.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && !v.daVat.has(w.id) && kc(w, v) < w.r + 0.7) { v.daVat.add(w.id); t.danhVat(w, v.st * v.he, u); }
    for (const d of t.dichs(u)) { if (v.da & 1 << d.ben || d.vang > 0 || kc(d, v) > d.r + 0.62) continue; v.da |= 1 << d.ben; const ben = (d.x - v.x) * Math.cos(v.g) - (d.z - v.z) * Math.sin(v.g), h = v.boRay ? v.g : v.g + (ben >= 0 ? 1 : -1) * Math.PI / 2;
    t.bao('raHucTau', { u: u.ben, x: d.x, z: d.z, huong: h }); if (t.satThuong(u, d, v.st * v.he, 'phep', { chieu: v.boRay ? 's3' : 's2', huong: h })) t.day(d, h, 2.5, u); }
  } });
}
export default {
  id: 'rannata',
  so: {
    ten: 'Rannata', mau: 0xc8a060, nl: { ten: 'Than', mau: '#e8a04a' },
    chiso: { mau: [1540, 172], smvl: [58, 3.1], giap: [28, 3.8], khang: [31, 1.6], tocDanh: [0.64, 1.8], tocChay: 3.45, tam: 4.8, mana: [100, 0], hoiNL: 6, nlDau: 100 },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 18 }, noiTai: { ten: 'Trên Ray' }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'datRay', ten: 'Đặt Ray', phim: 'Q', hoi: bac(5, 3.5), mana: 10, tung: 0.12, xa: 6, doan: 4, st: bac(0, 0), thu: 0.1, di: 0.7 },
      s2: { kieu: 'goiTau', ten: 'Gọi Tàu', phim: 'E', loai: 'phep', hoi: bac(8, 5.5), mana: 25, tung: 0.12, bao: 0.4, st: bac(95, 255), smpt: 0.65, thu: 0.14, tuThan: true, di: 0.6 },
      s3: { kieu: 'beGhi', ten: 'Bẻ Ghi', phim: 'F', loai: 'phep', hoi: bac(12, 9), mana: 25, tung: 0.14, dai: 7, rong: 0.28, tocDan: 17, troi: 0.8, st: bac(85, 235), smpt: 0.45, thu: 0.14, di: 0.3 },
      s4: { kieu: 'tauTocHanh', ten: 'Tàu Siêu Tốc', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 40, tung: 0.2, xa: 8, bao: 0.9, rong: 1.25, day: 4.5, st: [550, 825, 1100], smpt: 1.65, thu: 0.2 },
      p: { kieu: 'lenTau', ten: 'Lên Tàu', phim: 'Shift', luotDi: true, hoi: [16], mana: 0, tung: 0.03, thu: 0.05, tuThan: true },
    },
  },
  tn: u => [{ n: u.nho.soRay || 0, max: u.n.mangLuoi ? 7 : 4, mau: '#c8a060' }],
  duoc: (tr, u, k) => k !== 'p' || (!!u.nho.tau && !u.nho.tau.het && kc(u.nho.tau, u) < 9 && u.gay?.pha !== 'cuoi'),
  dau(u) { Object.assign(u.nho, { soRay: 0, tuyen: 0, tau: null, tren: false }); if (u.n.thanTot) u.gt.chiso.hoiNL = 9; if (u.n.rayDai) u.gt.chieu.s1.doan = 5; if (u.n.tocHanhR) u.gt.chieu.s2.bao = 0.25; },
  noi: {
    buoc(tr, u) { const n = u.nho, ds = ray(tr, u), tren = trenRay(tr, u, u); n.soRay = ds.length; if (n.tau?.het) n.tau = null; if (tren) u.nhanh.push({ m: 0.2, t: 0.01 }); if (tren !== n.tren) { n.tren = tren; u.cs.giap += tren ? 15 : -15; } },
    giam: (tr, u) => u.gay?.pha === 'cuoi' ? 0.6 : 1,
  },
  kieu: {
    datRay(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho, p = diemNgam(tr, u, g, 1), L = tuyen(tr, u).at(-1), cu = L && cuoiRay(L), noi = cu && kc(cu, u) < 6.5 && kc(cu, p) > 0.5, tu = noi ? cu : trongSan(tr, u, 0.4), h = kc(tu, p) > 0.3 ? goc(tu, p) : u.g;
      let l = 0; for (let s = 0.2; s <= c.doan + 1e-6; s += 0.2) { const q = diem(tu, h, s); if (Math.abs(q.x) > tr.bien.w - 0.35 || Math.abs(q.z) > tr.bien.h - 0.35 || tr.san.cot.some(k => kc(k, q) < k.r + 0.35)) break; l = s; }
      if (l < 0.9) { if (cu && noi) n.tuyen++; u.mana += c.mana; u.hoi.s1 = 0.4; return tr.thuChieu(u, g); }                    // vướng tường: trả lại than, lần sau mở tuyến mới
      if (!noi) n.tuyen++; const q = diem(tu, h, l), ds = ray(tr, u); if (ds.length >= (u.n.mangLuoi ? 7 : 4)) ds[0].het = 'tan'; tr.bao('raDat', { u: u.ben, x: tu.x, z: tu.z, x1: q.x, z1: q.z });
      tr.themVat({ loai: 'rayTau', u: u.ben, x: (tu.x + q.x) / 2, z: (tu.z + q.z) / 2, g: h, dai: l, doan: [tu.x, tu.z, q.x, q.z], tuyen: n.tuyen, song: u.n.thepTot ? 20 : 14, dat: false, nguy: 0.5, nguyNang: 0.35, moc: 0, buoc(t, v) { for (const d of t.dichs(u)) { if (d.vang > 0 || xaDoan(d, ...v.doan) > 0.55 + d.r * 0.4) continue; if (!t.mien(d)) d.cham.push({ m: 0.15, t: 0.03 }); if (u.n.rayDien && t.t >= (n.dienT || 0)) { n.dienT = t.t + 0.5; t.satThuong(u, d, (15 + 3 * u.cap) / 2, 'phep', { chieu: 'mon' }); } } } }); tr.thuChieu(u, g);
    },
    goiTau(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, ds = tuyen(tr, u), st = tr.stChieu(u, 's2'), n = u.nho; let D = duongRay(ds); if (D.length > 2 && d.mau > 0) { let l = 0, tong = 0, x = 99, tai = 0; for (let i = 1; i < D.length; i++) { const k = xaDoan(d, D[i - 1].x, D[i - 1].z, D[i].x, D[i].z), dai = kc(D[i - 1], D[i]); if (k < x) { x = k; tai = tong + dai / 2; } tong += dai; } l = tong; if (tai > l / 2) D.reverse(); }          // tàu vào tuyến từ đầu gần địch hơn
      let he = 1 + 0.15 * ds.length; const goong = D.length < 2; if (goong) { D = [{ x: u.x, z: u.z }, trongSan(tr, diem(u, u.g, 4.5), 0.3)]; he = 0.6; }
      const kin = u.n.tuyenVong && D.length >= 4 && kc(D[0], D.at(-1)) < 1.8, nua = kin ? D.length : 0; if (kin) D = [...D, ...D]; tr.bao('raBao', { u: u.ben, ds: D.map(p => [p.x, p.z]), giay: c.bao, goong }); let xa = 0; for (let i = 1; i < D.length; i++) { xa += kc(D[i - 1], D[i]); nguyDoan(tr, u, [D[i - 1].x, D[i - 1].z, D[i].x, D[i].z], 0.6, c.bao + xa / 15.5, 1.2); }
      hen(tr, u, c.bao, t => { n.tau = chayTau(t, u, { duong: D, st, he, goong, nua: nua || -1, no: u.n.tratBanh }); t.bao('raChay', { u: u.ben, x: D[0].x, z: D[0].z }); if (u.n.haiDoan && !goong) chayTau(t, u, { duong: [...D].reverse(), st, he: he * 0.45, phu: true }); }); tr.thuChieu(u, g);
    },
    beGhi(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, v = u.nho.tau, st = tr.stChieu(u, 's3'); tr.thuChieu(u, g);
      if (v && !v.het && !v.boRay && !v.to) { const h = d.mau > 0 && !(d.vang > 0) && tr.thay(u, d) ? goc(v, d) : u.g; v.boRay = true; v.da = false; v.st = Math.max(v.st * 0.8, st); v.toc += 4; v.duong = [{ x: v.x, z: v.z }, trongSan(tr, diem(v, h, 5), 0.2)]; v.i = 0; v.nua = -1; v.g = h; tr.bao('raBe', { u: u.ben, x: v.x, z: v.z, huong: h }); return; }
      tr.bao('raNem', { u: u.ben, huong: u.g }); tr.banTen(u, { loai: 's3', hinh: 'coLe', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st, loaiST: 'phep', khiTrung: (t, _, e) => t.troiChan(e, u.n.gaTau && trenRay(t, u, e) ? 1.3 : c.troi) });
    },
    tauTocHanh(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, h = u.g, p = diemNgam(tr, u, g, 0.5), D = xuyenSan(tr, p, h, 1.5), st = tr.stChieu(u, 's4'), ma = u.soChieu, n = u.nho; u.no = c.bao + 0.8; tr.bao('raDon', { u: u.ben, ds: D, nua: c.rong, giay: c.bao }); nguyDoan(tr, u, D, c.rong, c.bao + 0.3, 2);
      hen(tr, u, c.bao, t => {
        const A = { x: D[0], z: D[1] }, B = { x: D[2], z: D[3] }, L = kc(A, B), v = t.themVat({ loai: 'tauTo', to: true, u: u.ben, x: A.x, z: A.z, g: h, r: c.rong, song: L / 30, dat: false, toa: u.n.demTau ? 2 : 0, lan: 0, daVat: new Set(), buoc(q, w) {
          const s = Math.min(L, 30 * w.t); w.x = A.x + Math.sin(h) * s; w.z = A.z + Math.cos(h) * s; const d = q.dich(u), doc = (d.x - A.x) * Math.sin(h) + (d.z - A.z) * Math.cos(h), ben = Math.abs((d.x - A.x) * Math.cos(h) - (d.z - A.z) * Math.sin(h));
          for (const e of q.vat) if (e.mauMax && (e.u - u.ben) % 2 && !e.het && !w.daVat.has(e.id) && xaDoan(e, A.x, A.z, w.x, w.z) < e.r + c.rong) { w.daVat.add(e.id); q.danhVat(e, st, u); }
          if (d.mau <= 0 || d.vang > 0 || ben > c.rong + d.r * 0.6 || w.lan > w.toa || s < doc + w.lan * 2.6) return; w.lan++; q.bao('raHucTau', { u: u.ben, x: d.x, z: d.z, huong: h, to: true }); if (q.satThuong(u, d, st * (w.lan > 1 ? 0.25 : 1), 'phep', { chieu: 's4', huong: h, ma }) && w.lan === 1) q.day(d, h, c.day, u);
        } }); n.tau = v; t.bao('raTo', { u: u.ben, x: A.x, z: A.z, huong: h, dai: L });
      }); tr.thuChieu(u, g);
    },
    lenTau(tr, u, g, y) {
      const v = g.v || u.nho.tau; if (hetDa(g)) { if (!v || v.het) return tr.thuChieu(u, g); g.v = v; g.pha = 'cuoi'; g.t = 0; if (u.n.tauBoc) tr.taoKhien(u, 0.15 * u.mauMax, 3); tr.bao('raLen', { u: u.ben, x: u.x, z: u.z, x1: v.x, z1: v.z }); } if (g.pha !== 'cuoi') return;
      const ngoai = Math.abs(v.x) > tr.bien.w - 0.45 || Math.abs(v.z) > tr.bien.h - 0.45; if (v.het || (g.t > 0.15 && ngoai) || (g.t > 0.25 && y.chieu)) { u.cao = 0; u.xuyen = false; tr.nhich(u, 0, 0); tr.bao('raXuong', { u: u.ben, x: u.x, z: u.z }); return tr.thuChieu(u, g); }
      const q = Math.min(1, g.t / 0.12); u.khongDay = true; u.xuyen = true; u.mienKC = Math.max(u.mienKC, 0.03); u.x += (v.x - u.x) * q; u.z += (v.z - u.z) * q; u.g = v.g; u.cao = (v.to ? 1.5 : 0.95) * q; if (ngoai) tr.nhich(u, 0, 0);
    },
  },
  nhanh: {
    3: [{ id: 'rayDai', ten: 'Ray Dài', mota: 'Mỗi đoạn ray 5 đv' }, { id: 'thanTot', ten: 'Than Tốt', mota: 'Hồi 9 than mỗi giây' }, { id: 'thepTot', ten: 'Thép Tốt', mota: 'Ray tồn tại 20s' }],
    6: [{ id: 'rayDien', ten: 'Ray Điện', mota: 'Địch đứng trên ray mất 15 +3 mỗi cấp máu mỗi giây' }, { id: 'gaTau', ten: 'Ga Tàu', mota: 'Cờ lê trúng kẻ đứng trên ray thì trói 1.3s' }, { id: 'tocHanhR', ten: 'Tốc Hành', mota: 'Tàu chỉ báo trước 0.25s và chạy nhanh hơn 30%' }],
    9: [{ id: 'haiDoan', ten: 'Hai Đoàn', mota: 'Gọi Tàu chạy thêm một tàu ngược chiều, 45% sát thương' }, { id: 'tauBoc', ten: 'Tàu Bọc Thép', mota: 'Lên Tàu có khiên 15% máu' }, { id: 'tuyenVong', ten: 'Tuyến Vòng', mota: 'Ray khép kín thì tàu chạy 2 vòng, vòng sau 50%' }],
    12: [{ id: 'mangLuoi', ten: 'Mạng Lưới', mota: 'Tối đa 7 đoạn ray' }, { id: 'tratBanh', ten: 'Trật Bánh', mota: 'Cuối tuyến tàu nổ 2.5 đv: 120 +50% SMPT' }, { id: 'demTau', ten: 'Đêm Trên Tàu', mota: 'Tàu Siêu Tốc kéo thêm 2 toa, mỗi toa 25% sát thương' }],
  },
  lenh: { ten: 'Tàu tới!', hinh: '🚂', chieu: 's2', mota: 'Gọi tàu chạy hết tuyến ray' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [2, 1], 9: [0, 1], 12: [1, 2] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => 4.4,
    giua: o => o.u.gay?.pha === 'cuoi' && o.k > 4.5 && o.so < 0.2 ? { chieu: 'p' } : {},
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, e = { x: d.x + (d.vx || 0) * 0.5, z: d.z + (d.vz || 0) * 0.5 }, gan = Math.min(xaTuyen(tran, u, d), xaTuyen(tran, u, e)), nguy = o.sat && k < 2.4, ds = tuyen(tran, u);
      if (co('p') && (nguy || o.mauU < 0.35) && n.tau && kc(n.tau, u) < 6) return 'p';
      if (co('s3') && n.tau && !n.tau.boRay && !n.tau.to && kc(n.tau, d) < 5 && (n.tau.da || gan > 1.2 || o.so < 0.05)) return 's3';
      if (co('s4') && !o.rinh && k < 8 && (d.troi > 0.3 || o.ketD || (o.chamD && o.so < 0.3)) && (o.mauD < 0.9 || o.mauU < 0.6)) return 's4';
      if (co('s2') && !n.tau && ((ds.length && gan < (o.ketD ? 1.4 : 0.85)) || (ds.length >= 2 && gan < 3 && u.hoi.s3 <= 0 && u.mana >= 50) || (!ds.length && k < 3.6 && o.nhin))) return 's2';
      if (co('s3') && !n.tau && k < 6.4 && o.nhin && !o.truocKhien && (gan < 0.9 || nguy || o.so < 0.04)) return 's3';
      if (co('s1') && k < 9 && (ds.length < 2 || (gan > 1.1 && u.mana > 40) || u.mana > 80)) { const p = diem(d, o.h + (o.so - 0.5) * 0.8, 1.2); o.y.ngamDat = goc(u, p); o.y.xaDat = Math.min(6, kc(u, p)); return 's1'; } return null;
    },
  }),
};
