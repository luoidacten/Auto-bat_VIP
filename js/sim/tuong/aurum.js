// AURUM, giả kim sư. Luật theo DOT_10.md mục 2 (bản THAY_DOI_2: mỗi nguyên chất ba lượt, chiêu cuối Đại Công Trình). Lưu huỳnh (l), thủy ngân (t), muối (m): hai viên, một công thức.
import { DT } from '../data.js';
import { goc, kc, diem, xaDoan } from '../toan.js';
import { hetDa, bac, vung, quat, trongSan, truot, huongLuot, noTron, baoVung, vungCham, ganTuong, hen } from '../chieuchung.js';
import { nghiChung, huongThoat } from '../maychung.js';
export const TEN = { ll: 'LỬA', tt: 'THỦY NGÂN', mm: 'HÓA ĐÁ', lm: 'THUỐC NỔ', lt: 'AXIT', tm: 'HỒI PHỤC' }, MAU = { l: '#ff8a3a', t: '#c8d4e4', m: '#ffffff' };
const HINH = { ll: '🔥', tt: '💧', mm: '🧱', lm: '💥', lt: '🧪', tm: '💚' };
export const congThuc = (a, b) => [a, b].sort().join('') === 'mt' ? 'tm' : [a, b].sort().join('');
const oMax = u => u.n.tamNguyen ? 3 : 2, du = u => u.nho.o.length >= oMax(u);
const cap2 = o => o.length > 2 ? [congThuc(o[0], o[1]), congThuc(o[1], o[2])] : [congThuc(o[0], o[1])];
/** Vòng luyện kim đang mở mà Aurum còn đứng trong */
const trongVong = u => { const v = u.nho.vong; return v && !v.het && kc(u, v) <= v.r; };
/** Kết quả của Đại Công Trình theo số góc đã thắp */
const KET = [null, { st: [180, 270, 360], he: 0.6 }, { st: [380, 570, 760], he: 1.1, vang: [0.8, 0.8, 0.8] }, { st: [650, 950, 1250], he: 1.9, vang: [1.2, 1.4, 1.6] }];
/** Một công thức mới vừa trúng: thắp một góc. Đủ ba góc thì nổ ngay */
function thap(tr, u, k) { const v = u.nho.vong; if (!v || v.het || v.goc.includes(k)) return; v.goc.push(k); if (v.goc.length >= 2) { v.nguy = 7.2; v.nguyNang = 1.1; } tr.bao('auGoc', { u: u.ben, x: v.x, z: v.z, r: v.r, i: v.goc.length - 1, ct: k }); if (v.goc.length >= 3) ketVong(tr, u, v); }
function ketVong(tr, u, v) {
  if (v.xong) return; v.xong = true; v.het = 'tan'; u.nho.vong = null; u.no = 0; const g = Math.min(3, v.goc.length), K = KET[g], cap = Math.max(0, u.capC.s4 - 1); for (const k of ['s1', 's2', 's3']) { u.gt.chieu[k].mana = u.nho.giaA[k]; u.gt.chieu[k].cach = k === 's2' ? 0.6 : 0.2; }
  tr.bao('auKet', { u: u.ben, x: v.x, z: v.z, r: v.r, n: g }); if (!K || u.mau <= 0) return; const st = K.st[cap] + K.he * u.cs.smpt; if (g === 3) { tr.bao('auDa', { u: u.ben, x: v.x, z: v.z, giay: K.vang[cap] }); tr.hoiMau(u, 0.2 * u.mauMax); }
  for (const d of tr.dichs(u)) {
    if (d.mau <= 0 || d.vang > 0 || kc(u, d) > 7 + d.r) continue; if (!K.vang) { tr.bao('auNoVang', { u: u.ben, x: d.x, z: d.z, nho: true }); if (tr.satThuong(u, d, st, 'phep', { chieu: 's4', huong: goc(u, d) })) tr.lamCham(d, 0.4, 1.5); continue; }
    const giay = K.vang[cap]; tr.choang(d, giay); const t0 = d.choang > 0 ? Math.min(d.choang, giay) : 0.15; if (d.choang > 0) { d.nho.vangA = tr.t + t0 + 0.05; tr.bao('auTuong', { u: u.ben, d: d.ben, x: d.x, z: d.z, giay: t0 }); }
    hen(tr, u, t0, t => { if (d.mau <= 0) return; t.bao('auNoVang', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, st, 'phep', { chieu: 's4', huong: goc(u, d) }); });
  }
}
/** Lấy một viên vào ô. Đủ ô rồi thì viên cũ nhất rơi ra, nhờ vậy đổi được công thức */
function lay(tr, u, k) { const o = u.nho.o, n = u.nho; o.push(k); if (o.length > oMax(u)) o.shift(); if (du(u) && trongVong(u)) n.nemNgay = tr.t + 0.12; tr.bao('auLay', { u: u.ben, vien: k, n: o.length, du: du(u), ten: du(u) ? cap2(o).map(q => TEN[q]).join(' + ') : '' }); }
function uong(tr, u, he) { tr.bao('auUong', { u: u.ben, x: u.x, z: u.z }); const v = (70 + 14 * u.cap + 0.4 * u.cs.smpt + 0.04 * u.mauMax) * he, can = u.mauMax - u.mau; tr.hoiMau(u, v); u.nho.muoiHet = tr.t + 3; if (can > v * 0.5) thap(tr, u, 'tm'); }
const R = { ll: 2, tt: 2.5, mm: 1.6, lm: 2.5, lt: 1.7 }, HE = { ll: 1.2, tt: 0.8, mm: 0.8, lm: 1.3, lt: 1 };
/** Bình vỡ tại p */
function vo(tr, u, k, p, he, huong) {
  const d = tr.dich(u), r = R[k] * (u.n.loLon ? 1.25 : 1), goc0 = (60 + 12 * u.cap + 0.45 * u.cs.smpt) * he, st = goc0 * HE[k]; tr.bao('auVo', { u: u.ben, ct: k, x: p.x, z: p.z, r, huong });
  if (u.n.hoaVangA) for (const v of tr.vat) if (v.mauMax && (v.u - u.ben) % 2 && !v.het && kc(v, p) < r + v.r) { tr.danhVat(v, st * 2, u); tr.hoiMau(u, 0.03 * u.mauMax); }
  const trung = noTron(tr, u, p.x, p.z, r, st, { chieu: 's1', day: k === 'lm' ? 2.5 : 0, sau: d2 => {
    u.nho.binhTrung++; thap(tr, u, k); if (u.n.vangRong && u.nho.binhTrung === 5) { u.nhoTran.vangThem = (u.nhoTran.vangThem || 0) + 200; tr.bao('auVang', { u: u.ben }); }
    if (k === 'll') tr.dot(u, d2, 'luaA', goc0 * 0.12, 3, 'phep'); if (k === 'mm') tr.troiChan(d2, 0.8); if (k === 'lm') u.nho.noLuc = tr.t; if (k === 'lt') { d2.khien.length = 0; d2.nho.axitA = { m: u.n.axitDam ? 0.3 : 0.2, het: tr.t + 4 }; tr.bao('auAxit', { u: u.ben, x: d2.x, z: d2.z }); }
  } });
  if (k === 'tt') vungCham(tr, u, p, { loai: 'vungBac', r, giay: 3, m: 0.4 });
  if (k === 'mm') { const q = trongSan(tr, diem(trung ? d : p, huong, trung ? d.r + 0.72 : 0), 0.6); tr.themVat({ loai: 'khoiDa', u: u.ben, x: q.x, z: q.z, r: 0.55, song: 4, dat: false, can: { x: q.x, z: q.z, r: 0.55, chan: true }, buoc(t, v) { t.phaDan(u, { x: v.x, z: v.z, r: 0.6 }); } }); for (const o of [u, d]) if (!o.bay && !o.bat) tr.nhich(o, 0, 0); }
}
function nemBinh(tr, u, d, khoa, huong) {
  const n = u.nho, ds = cap2(n.o), he = (ds.length > 1 ? 0.7 : 1) * (u.n.loLuyen && n.yen >= 1 ? 1.3 : 1) * (trongVong(u) ? 1.3 : 1), nem = ds.filter(k => k !== 'tm'); n.o = []; n.yen = 0; if (nem.length < ds.length) uong(tr, u, he); if (!nem.length) return;
  const bay = k => (0.26 + k * 0.05) * (u.n.tayNhanh ? 0.6 : 1), xa = Math.min(6.5, khoa ? kc(u, d) : 5), t0 = bay(xa), p = trongSan(tr, khoa ? { x: d.x + d.vx * t0 * 0.5, z: d.z + d.vz * t0 * 0.5 } : diem(u, huong, xa), 0.2), giay = bay(kc(u, p)), h = goc(u, p), r = Math.max(...nem.map(k => R[k]));
  baoVung(tr, u, p, r, giay, nem.includes('lm') ? 1.8 : 1.2); tr.bao('auBinh', { u: u.ben, ct: nem[0], ct2: nem[1], ten: ds.map(k => TEN[k]).join(' + '), x: u.x, z: u.z, x1: p.x, z1: p.z, giay, r });
  tr.themVat({ loai: 'henA', u: u.ben, x: p.x, z: p.z, song: giay, dat: false, tan(t) { for (const k of nem) vo(t, u, k, p, he, h); } });
}
/** Công thức hợp lúc này nhất */
function chonCT(tr, u, d) {
  if (trongVong(u)) { const g = u.nho.vong.goc, w = ganTuong(tr, d); if (u.mau < 0.4 * u.mauMax && !g.includes('tm')) return 'tm'; const ds = kc(u, d) < 6.6 ? ['lt', 'mm', w.k < 2.3 ? 'lm' : 'll', 'll', 'lm', 'tt'] : ['ll', 'lt']; const o0 = u.nho.o[0], con = ds.filter(k => !g.includes(k)); return con.find(k => !o0 || k.includes(o0)) || con[0] || 'll'; }
  const mU = u.mau / u.mauMax, k = kc(u, d), w = ganTuong(tr, d), o = u.nho.o; if (mU < 0.45 && u.nho.uongLuc < tr.t - 6) return 'tm'; if (d.khien.some(q => q.v > 40)) return 'lt';
  if (w.k < 2.3 && kc(u, w) > k - 0.3) return 'lm'; if (!d.gt.danh.xa && k < 2.6) return mU < 0.7 ? 'mm' : 'lm'; if (o[0] === 'm') return 'lm'; if (o[0] === 't') return d.nho.axitA?.het > tr.t + 1 ? 'tt' : 'lt'; return d.nho.axitA?.het > tr.t + 1 || d.mau < 0.35 * d.mauMax ? 'll' : tr.rnd() < 0.5 ? 'lt' : 'll';
}
export default {
  id: 'aurum',
  tap: Object.entries(HINH).map(([k, hinh]) => ({ ten: TEN[k][0] + TEN[k].slice(1).toLowerCase(), hinh, dang: u => u.nho.o.length === 2 && cap2(u.nho.o)[0] === k, lam(tr, u) { u.nho.o.length = 0; for (const v of k) lay(tr, u, v); } })),      // nút ở Đấu Tập
  so: {
    ten: 'Aurum', mau: 0xe6b84a,
    chiso: { mau: [1420, 162], smvl: [53, 2.9], giap: [25, 3.7], khang: [31, 1.6], tocDanh: [0.66, 1.8], tocChay: 3.4, tam: 5.2, mana: [400, 48] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 21 }, noiTai: { ten: 'Ba Nguyên Chất' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'luuHuynh', ten: 'Lưu Huỳnh', phim: 'Q', loai: 'phep', luot: 3, hoi: bac(5, 3.5), mana: 25, tung: 0.18, dai: 6, rong: 0.3, st: bac(45, 130), smpt: 0.34, thu: 0.12, di: 0.4 },
      s2: { kieu: 'thuyNgan', ten: 'Thủy Ngân', phim: 'E', loai: 'phep', luotDi: true, luot: 3, cach: 0.6, hoi: bac(9, 7), mana: 28, tung: 0.03, xaLuot: 2.5, st: bac(40, 115), smpt: 0.24, thu: 0.06, tuThan: true },
      s3: { kieu: 'muoiTrang', ten: 'Muối', phim: 'F', loai: 'phep', luot: 3, hoi: bac(10, 8), mana: 28, tung: 0.08, giay: 2, st: bac(50, 150), smpt: 0.26, thu: 0.06, tuThan: true, di: 1 },
      s4: { kieu: 'daTrietGia', ten: 'Đại Công Trình', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 100, tung: 0.6, vungR: 4.5, giay: 7, tuThan: true, thuongThem: 0.25, st: [380, 570, 760], smpt: 1.1, thu: 0.15 },
    },
  },
  tn: u => [{ chu: du(u) ? HINH[cap2(u.nho.o)[0]] : '⚗', mau: '#7a3a10' }, ...Array.from({ length: oMax(u) }, (_, i) => ({ n: i < u.nho.o.length ? 1 : 0, max: 1, mau: MAU[u.nho.o[i]] || '#ffffff' }))],
  dau(u) { Object.assign(u.nho, { o: [], tamGoc: u.cs.tam, yen: 0, muoiHet: 0, uongLuc: -9, duPhong: 0, binhTrung: 0, noLuc: -9, sinhLai: false, vong: null, ngoaiV: 0, nemNgay: 0, giaA: null }); },
  banDanh(tr, u, g, d) {
    const h = g.khoa ? goc(u, d) : u.g; if (du(u)) { if (cap2(u.nho.o).includes('tm')) u.nho.uongLuc = tr.t; return nemBinh(tr, u, g.muc && !g.muc.gt ? g.muc : d, g.khoa, h); }
    tr.banTen(u, { loai: 'thuong', hinh: 'oNghiem', huong: h, st: u.cs.smvl, dich: g.khoa && !(d.tang > 0) ? g.muc && !g.muc.gt ? g.muc : d : null, toc: u.gt.danh.tocDan, dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.13 });
  },
  noi: {
    /** Trong vòng luyện kim: S1–S3 không tốn lượt */
    dungChieu(tr, u, k) { if (u.luot[k] && trongVong(u)) tr.traLuot(u, k); },
    buoc(tr, u) {
      const n = u.nho; n.yen = u.vx || u.vz || u.bay ? 0 : n.yen + DT; u.cs.tam = n.tamGoc + (du(u) ? 0.8 : 0);
      n.giaA ??= { s1: u.gt.chieu.s1.mana, s2: u.gt.chieu.s2.mana, s3: u.gt.chieu.s3.mana }; const V = n.vong, d = tr.dich(u);
      if (V && !V.het) { if (u.mau <= 0) V.het = 'tan'; else if (trongVong(u)) n.ngoaiV = 0; else if ((n.ngoaiV += DT) > 1) ketVong(tr, u, V); }
      if (n.nemNgay && tr.t >= n.nemNgay && !(u.choang > 0) && !(u.gay && u.gay.pha !== 'thu')) { n.nemNgay = 0; if (du(u)) { const tm = cap2(n.o).includes('tm'); if (tm || d.mau > 0) { if (tm) n.uongLuc = tr.t; const thay = d.mau > 0 && !(d.vang > 0) && tr.thay(u, d); nemBinh(tr, u, d, thay && kc(u, d) < 7.5, thay ? goc(u, d) : u.g); } } }
      if (n.sinhLai) { n.sinhLai = false; u.mau = Math.max(u.mau, 0.2 * u.mauMax); } if (u.n.duPhong && u.mau > 0 && u.mau < 0.35 * u.mauMax && tr.t >= n.duPhong) { n.duPhong = tr.t + 25; uong(tr, u, 1); }
    },
    nhan(tr, u, d, { loai, phu }) {
      let m = 1; const A = d.nho.axitA, M = d.nho.anMonA, giam = (A?.het > tr.t ? A.m : 0) + (M?.het > tr.t ? 0.06 * M.n : 0); if (giam && loai !== 'chuan') { const q = Math.max(0, loai === 'phep' ? d.cs.khang : d.cs.giap); m *= (100 + q) / (100 + q * (1 - giam)); }
      if (d.nho.vangA > tr.t) m *= 1 + u.gt.chieu.s4.thuongThem; return m;
    },
    giam: (tr, u, tu, { loai }) => u.nho.muoiHet > tr.t && loai === 'vl' ? (100 + u.cs.giap) / (115 + u.cs.giap) : 1,
    trungDanh(tr, u, d) { if (!u.n.anMon || !d.nho) return; const M = d.nho.anMonA?.het > tr.t ? d.nho.anMonA : (d.nho.anMonA = { n: 0, het: 0 }); M.n = Math.min(3, M.n + 1); M.het = tr.t + 3; },
    dapTuong(tr, u, d) { if (u.n.thuocNoManh && tr.t - u.nho.noLuc < 0.8 && d.mau > 0) tr.choang(d, d.choang + 0.6); },
    chet(tr, u) { if (!u.n.truongSinh || u.nhoTran.truongSinh) return false; u.nhoTran.truongSinh = true; u.nho.sinhLai = true; tr.ngat(u, 'mon'); u.hoaVang = 2; tr.bao('auVangThan', { u: u.ben, x: u.x, z: u.z, giay: 2 }); return true; },
  },
  kieu: {
    luuHuynh(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.bao('auTia', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai }); quat(tr, u, g, vung(u, { dai: c.dai, rong: c.rong }), { huong: u.g }); lay(tr, u, 'l'); tr.thuChieu(u, g); },
    thuyNgan(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'truot'; g.t = 0; g.h = huongLuot(u, y); g.x0 = u.x; g.z0 = u.z; tr.bao('auLuot', { u: u.ben, huong: g.h, x: u.x, z: u.z }); lay(tr, u, 't'); } if (g.pha !== 'truot' || !truot(tr, u, g, g.h, c.xaLuot, 0.18)) return;
      const D = [g.x0, g.z0, u.x, u.z], st = tr.stChieu(u, 's2'), ma = u.soChieu; let da = 0; tr.themVat({ loai: 'vetBac', u: u.ben, x: (D[0] + D[2]) / 2, z: (D[1] + D[3]) / 2, doan: D, nguy: 0.8, nguyNang: 0.5, song: 2, dat: false, buoc(t) { for (const d of t.dichs(u)) { if (d.vang > 0 || xaDoan(d, ...D) > 0.45 + d.r) continue; if (!t.mien(d)) d.cham.push({ m: 0.3, t: 0.03 }); if (!(da & 1 << d.ben)) { da |= 1 << d.ben; t.satThuong(u, d, st, 'phep', { chieu: 's2', ma, huong: g.h }); } } } }); tr.thuChieu(u, g);
    },
    muoiTrang(tr, u, g) { if (!hetDa(g)) return; const cu = u.nho.voMuoi; if (cu) u.khien = u.khien.filter(k => k !== cu); u.nho.voMuoi = null; const n0 = u.khien.length; tr.taoKhien(u, tr.stChieu(u, 's3') + 0.04 * u.mauMax, g.c.giay); if (u.khien.length > n0) u.nho.voMuoi = u.khien[u.khien.length - 1]; tr.bao('auMuoi', { u: u.ben, giay: g.c.giay }); lay(tr, u, 'm'); tr.thuChieu(u, g); },
    /** Vẽ vòng luyện kim dưới chân, vòng đứng yên một chỗ */
    daTrietGia(tr, u, g) {
      if (g.pha === 'tung' && !g.bao) { g.bao = true; tr.bao('auVong', { u: u.ben, giay: g.c.tung, r: g.c.vungR }); } if (!hetDa(g)) return; const c = g.c, n = u.nho; u.no = c.giay; if (n.vong) ketVong(tr, u, n.vong);
      n.vong = tr.themVat({ loai: 'vongLK', u: u.ben, x: u.x, z: u.z, r: c.vungR, goc: [], song: c.giay, dat: false, tan(t, v) { ketVong(t, u, v); } }); n.ngoaiV = 0; for (const k of ['s1', 's2', 's3']) { u.gt.chieu[k].mana = 0; u.gt.chieu[k].cach = 0.35; const L = u.luot[k]; if (L && L.n < 1) { L.n = 1; L.t = tr.hoiCua(u, k); } if (L) L.nghi = 0; } tr.bao('auMoVong', { u: u.ben, x: u.x, z: u.z, r: c.vungR }); if (du(u)) n.nemNgay = tr.t + 0.1; tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'anMon', ten: 'Ăn Mòn', mota: 'Đòn thường −6% giáp và kháng phép 3s, dồn 3 lần' }, { id: 'tayNhanh', ten: 'Tay Nhanh', mota: 'Bình bay nhanh hơn 40%' }, { id: 'loLon', ten: 'Lọ Lớn', mota: 'Vùng bình +25%' }],
    6: [{ id: 'xucTac', ten: 'Xúc Tác', mota: 'Tối đa 4 lượt mỗi chiêu', ap(u) { for (const k of ['s1', 's2', 's3']) u.gt.chieu[k].luot = 4; } }, { id: 'duPhong', ten: 'Dự Phòng', mota: 'Dưới 35% máu tự uống Hồi Phục (mỗi 25s)' }, { id: 'hoaVangA', ten: 'Hóa Vàng', mota: 'Bình trúng công trình, vật triệu hồi: gấp ba sát thương, hồi 3% máu' }],
    9: [{ id: 'loLuyen', ten: 'Lò Luyện', mota: 'Đứng yên 1s thì bình kế +30%' }, { id: 'axitDam', ten: 'Axit Đậm', mota: 'Axit −30% giáp và kháng phép' }, { id: 'thuocNoManh', ten: 'Thuốc Nổ Mạnh', mota: 'Đập tường vì Thuốc Nổ: choáng thêm 0.6s' }],
    12: [{ id: 'tamNguyen', ten: 'Tam Nguyên', mota: '3 ô, bình gộp 2 công thức, mỗi phần 70%' }, { id: 'truongSinh', ten: 'Trường Sinh', mota: 'Đòn chí tử: hóa vàng 2s, còn 20% máu (1 lần mỗi trận)' }, { id: 'vangRong', ten: 'Vàng Ròng', mota: 'Hiệp nào trúng từ 5 bình: +200 vàng' }],
  },
  lenh: { ten: 'Pha đi!', hinh: '⚗️', chieu: 's1', mota: 'Lấy Lưu Huỳnh, gom đủ hai viên thì ném' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['kietSuc', 'tocBien'], nhanh: { 3: [1, 2], 6: [0, 1], 9: [1, 2], 12: [0, 1] } },
  /** Gặp Aurum: vòng đã thắp hai góc thì chạy ra ngoài 7 đv */
  gap(tran, u, d, m, y, di) { const v = d.nho.vong; if (m.bo || u.gay || !v || v.het || v.goc.length < 2) return; if (kc(u, d) < 7.6 && !(d.choang > 0.3)) di(tran, u, d, m, { cuLy: 8.6, vong: m.vong }); },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => trongVong(o.u) ? 4.2 : 4.9, khongDanh: o => false,
    toi(o) { const v = o.u.nho.vong; return v && !v.het && kc(o.u, v) > 2.4 ? { x: v.x, z: v.z } : null; },
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho.o, V = trongVong(u), L = u.luot;
      if (co('s4') && !o.rinh && k < 5.4 && o.nhin && (o.mauD < 0.75 || o.mauU < 0.6) && (o.ketD || o.chamD || o.so < 0.04)) return 's4';
      if (du(u)) { if (V) return null; if (cap2(n).includes('tm')) { if (k > u.cs.tam + 0.5) o.y.danhKhong = true; } return null; }          // đủ ô rồi thì ném đã
      const ct = chonCT(tran, u, d), can = n.length ? (ct[0] === n[n.length - 1] ? ct[1] : ct.includes(n[n.length - 1]) ? ct[0] : null) : null, thu = n.length ? [can, 'l', 't', 'm'] : [ct[0], ct[1], 'l'], nguy = o.sat && k < 2.6, giuT = !V && !nguy && L.s2?.n <= 1;
      for (const q of thu) {
        if (q === 'l' && co('s1') && k < (V ? 9 : 6.2) && (V || o.nhin)) return 's1'; if (q === 'm' && co('s3') && (k < 7 || o.mauU < 0.5)) return 's3';
        if (q === 't' && co('s2') && k < 7.5 && !giuT) { o.y.ngamDat = V && kc(u, u.nho.vong) > 1.5 ? goc(u, u.nho.vong) : nguy || o.sat ? huongThoat(tran, u, d, 2.5) : o.h + (tran.rnd() < 0.5 ? 1 : -1) * 1.5; return 's2'; }
      }
      if (nguy && co('s2')) { o.y.ngamDat = V ? goc(u, u.nho.vong) : huongThoat(tran, u, d, 2.5); return 's2'; } return null;
    },
  }),
};
