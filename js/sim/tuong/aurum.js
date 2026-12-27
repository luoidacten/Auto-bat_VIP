// AURUM, giả kim sư. Luật theo DOT_10.md mục 2. Lưu huỳnh (l), thủy ngân (t), muối (m): hai viên, một công thức.
import { DT } from '../data.js';
import { goc, kc, diem, xaDoan } from '../toan.js';
import { hetDa, bac, vung, quat, trongSan, truot, huongLuot, noTron, baoVung, vungCham, ganTuong } from '../chieuchung.js';
import { nghiChung, huongThoat } from '../maychung.js';
export const TEN = { ll: 'LỬA', tt: 'THỦY NGÂN', mm: 'HÓA ĐÁ', lm: 'THUỐC NỔ', lt: 'AXIT', tm: 'HỒI PHỤC' }, MAU = { l: '#ff8a3a', t: '#c8d4e4', m: '#ffffff' };
const HINH = { ll: '🔥', tt: '💧', mm: '🧱', lm: '💥', lt: '🧪', tm: '💚' };
export const congThuc = (a, b) => [a, b].sort().join('') === 'mt' ? 'tm' : [a, b].sort().join('');
const oMax = u => u.n.tamNguyen ? 3 : 2, du = u => u.nho.o.length >= oMax(u);
const cap2 = o => o.length > 2 ? [congThuc(o[0], o[1]), congThuc(o[1], o[2])] : [congThuc(o[0], o[1])];
/** Lấy một viên vào ô. Đủ ô rồi thì viên cũ nhất rơi ra, nhờ vậy đổi được công thức */
function lay(tr, u, k) { const o = u.nho.o, n = u.n.xucTac && o.length < oMax(u) - 1 && tr.rnd() < 0.25 ? 2 : 1; for (let i = 0; i < n; i++) { o.push(k); if (o.length > oMax(u)) o.shift(); } tr.bao('auLay', { u: u.ben, vien: k, n: o.length, du: du(u), ten: du(u) ? cap2(o).map(q => TEN[q]).join(' + ') : '' }); }
function uong(tr, u, he) { tr.bao('auUong', { u: u.ben, x: u.x, z: u.z }); tr.hoiMau(u, (70 + 14 * u.cap + 0.4 * u.cs.smpt + 0.04 * u.mauMax) * he); u.nho.muoiHet = tr.t + 3; }
const R = { ll: 2, tt: 2.5, mm: 1.6, lm: 2.5, lt: 1.7 }, HE = { ll: 1.2, tt: 0.8, mm: 0.8, lm: 1.3, lt: 1 };
/** Bình vỡ tại p */
function vo(tr, u, k, p, he, huong) {
  const d = tr.dich(u), r = R[k] * (u.n.loLon ? 1.25 : 1), goc0 = (60 + 12 * u.cap + 0.45 * u.cs.smpt) * he, st = goc0 * HE[k]; tr.bao('auVo', { u: u.ben, ct: k, x: p.x, z: p.z, r, huong });
  if (u.n.hoaVangA) for (const v of tr.vat) if (v.mauMax && (v.u - u.ben) % 2 && !v.het && kc(v, p) < r + v.r) { tr.danhVat(v, st * 2, u); tr.hoiMau(u, 0.03 * u.mauMax); }
  const trung = noTron(tr, u, p.x, p.z, r, st, { chieu: 's1', day: k === 'lm' ? 2.5 : 0, sau: d2 => {
    u.nho.binhTrung++; if (u.n.vangRong && u.nho.binhTrung === 5) { u.nhoTran.vangThem = (u.nhoTran.vangThem || 0) + 200; tr.bao('auVang', { u: u.ben }); }
    if (k === 'll') tr.dot(u, d2, 'luaA', goc0 * 0.12, 3, 'phep'); if (k === 'mm') tr.troiChan(d2, 0.8); if (k === 'lm') u.nho.noLuc = tr.t; if (k === 'lt') { d2.khien.length = 0; d2.nho.axitA = { m: u.n.axitDam ? 0.3 : 0.2, het: tr.t + 4 }; tr.bao('auAxit', { u: u.ben, x: d2.x, z: d2.z }); }
  } });
  if (k === 'tt') vungCham(tr, u, p, { loai: 'vungBac', r, giay: 3, m: 0.4 });
  if (k === 'mm') { const q = trongSan(tr, diem(trung ? d : p, huong, trung ? d.r + 0.72 : 0), 0.6); tr.themVat({ loai: 'khoiDa', u: u.ben, x: q.x, z: q.z, r: 0.55, song: 4, dat: false, can: { x: q.x, z: q.z, r: 0.55, chan: true }, buoc(t, v) { t.phaDan(u, { x: v.x, z: v.z, r: 0.6 }); } }); for (const o of [u, d]) if (!o.bay && !o.bat) tr.nhich(o, 0, 0); }
}
function nemBinh(tr, u, d, khoa, huong) {
  const n = u.nho, ds = cap2(n.o), he = (ds.length > 1 ? 0.7 : 1) * (u.n.loLuyen && n.yen >= 1 ? 1.3 : 1), nem = ds.filter(k => k !== 'tm'); n.o = []; n.yen = 0; if (nem.length < ds.length) uong(tr, u, he); if (!nem.length) return;
  const bay = k => (0.26 + k * 0.05) * (u.n.tayNhanh ? 0.6 : 1), xa = Math.min(6.5, khoa ? kc(u, d) : 5), t0 = bay(xa), p = trongSan(tr, khoa ? { x: d.x + d.vx * t0 * 0.5, z: d.z + d.vz * t0 * 0.5 } : diem(u, huong, xa), 0.2), giay = bay(kc(u, p)), h = goc(u, p), r = Math.max(...nem.map(k => R[k]));
  baoVung(tr, u, p, r, giay, nem.includes('lm') ? 1.8 : 1.2); tr.bao('auBinh', { u: u.ben, ct: nem[0], ct2: nem[1], ten: ds.map(k => TEN[k]).join(' + '), x: u.x, z: u.z, x1: p.x, z1: p.z, giay, r });
  tr.themVat({ loai: 'henA', u: u.ben, x: p.x, z: p.z, song: giay, dat: false, tan(t) { for (const k of nem) vo(t, u, k, p, he, h); } });
}
/** Công thức hợp lúc này nhất */
function chonCT(tr, u, d) {
  const mU = u.mau / u.mauMax, k = kc(u, d), w = ganTuong(tr, d), o = u.nho.o; if (mU < 0.45 && u.nho.uongLuc < tr.t - 6) return 'tm'; if (d.khien.some(q => q.v > 40)) return 'lt';
  if (w.k < 2.3 && kc(u, w) > k - 0.3) return 'lm'; if (!d.gt.danh.xa && k < 2.6) return mU < 0.7 ? 'mm' : 'lm'; if (o[0] === 'm') return 'lm'; if (o[0] === 't') return d.nho.axitA?.het > tr.t + 1 ? 'tt' : 'lt'; return d.nho.axitA?.het > tr.t + 1 || d.mau < 0.35 * d.mauMax ? 'll' : tr.rnd() < 0.5 ? 'lt' : 'll';
}
export default {
  id: 'aurum',
  so: {
    ten: 'Aurum', mau: 0xe6b84a,
    chiso: { mau: [1420, 162], smvl: [53, 2.9], giap: [25, 3.7], khang: [31, 1.6], tocDanh: [0.66, 1.8], tocChay: 3.4, tam: 5.2, mana: [400, 48] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 21 }, noiTai: { ten: 'Ba Nguyên Chất' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'luuHuynh', ten: 'Lưu Huỳnh', phim: 'Q', loai: 'phep', hoi: bac(5, 3.5), mana: 35, tung: 0.18, dai: 6, rong: 0.3, st: bac(55, 155), smpt: 0.4, thu: 0.16, di: 0.4 },
      s2: { kieu: 'thuyNgan', ten: 'Thủy Ngân', phim: 'E', loai: 'phep', luotDi: true, hoi: bac(8, 6), mana: 40, tung: 0.03, xaLuot: 2.5, st: bac(40, 120), smpt: 0.25, thu: 0.06, tuThan: true },
      s3: { kieu: 'muoiTrang', ten: 'Muối', phim: 'F', loai: 'phep', hoi: bac(9, 7), mana: 40, tung: 0.08, giay: 2, st: bac(60, 180), smpt: 0.3, thu: 0.06, tuThan: true, di: 1 },
      s4: { kieu: 'daTrietGia', ten: 'Đá Triết Gia', phim: 'R', loai: 'phep', ne: true, hoi: [100, 85, 70], mana: 100, tung: 0.6, dai: 7, rong: 0.45, tocDan: 18, theoCap: { choang: [1.2, 1.4, 1.6] }, choang: 1.2, them: 0, thuongThem: 0.25, st: [250, 375, 500], smpt: 0.8, thu: 0.25 },
    },
  },
  tn: u => [{ chu: du(u) ? HINH[cap2(u.nho.o)[0]] : '⚗', mau: '#7a3a10' }, ...Array.from({ length: oMax(u) }, (_, i) => ({ n: i < u.nho.o.length ? 1 : 0, max: 1, mau: MAU[u.nho.o[i]] || '#ffffff' }))],
  dau(u) { Object.assign(u.nho, { o: [], tamGoc: u.cs.tam, yen: 0, muoiHet: 0, uongLuc: -9, duPhong: 0, binhTrung: 0, noLuc: -9, sinhLai: false }); },
  banDanh(tr, u, g, d) {
    const h = g.khoa ? goc(u, d) : u.g; if (du(u)) { if (cap2(u.nho.o).includes('tm')) u.nho.uongLuc = tr.t; return nemBinh(tr, u, g.muc && !g.muc.gt ? g.muc : d, g.khoa, h); }
    tr.banTen(u, { loai: 'thuong', hinh: 'oNghiem', huong: h, st: u.cs.smvl, dich: g.khoa && !(d.tang > 0) ? g.muc && !g.muc.gt ? g.muc : d : null, toc: u.gt.danh.tocDan, dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.13 });
  },
  noi: {
    buoc(tr, u) {
      const n = u.nho; n.yen = u.vx || u.vz || u.bay ? 0 : n.yen + DT; u.cs.tam = n.tamGoc + (du(u) ? 0.8 : 0);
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
    muoiTrang(tr, u, g) { if (!hetDa(g)) return; tr.taoKhien(u, tr.stChieu(u, 's3') + 0.05 * u.mauMax, g.c.giay); tr.bao('auMuoi', { u: u.ben, giay: g.c.giay }); lay(tr, u, 'm'); tr.thuChieu(u, g); },
    daTrietGia(tr, u, g, y, d) {
      if (g.pha === 'tung' && !g.bao) { g.bao = true; tr.bao('auVong', { u: u.ben, giay: g.c.tung }); } if (!hetDa(g)) return; const c = g.c; u.no = 1.4;
      u.nho.o = []; const k = chonCT(tr, u, d), ct = k === 'tm' && u.mau > 0.3 * u.mauMax ? 'lt' : k; u.nho.o = ct.split(''); if (u.n.tamNguyen) u.nho.o.push('l'); tr.bao('auLay', { u: u.ben, vien: ct[1], n: u.nho.o.length, du: true, ten: cap2(u.nho.o).map(q => TEN[q]).join(' + ') });
      tr.banTen(u, { loai: 's4', hinh: 'daTriet', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's4'), loaiST: 'phep', khiTrung(t, _, d2) { if (t.mien(d2) || d2.mau <= 0) return; t.choang(d2, c.choang); if (!(d2.choang > 0)) return; d2.nho.vangA = t.t + d2.choang; t.bao('auTuong', { u: u.ben, x: d2.x, z: d2.z, giay: d2.choang }); } }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'anMon', ten: 'Ăn Mòn', mota: 'Đòn thường −6% giáp và kháng phép 3s, dồn 3 lần' }, { id: 'tayNhanh', ten: 'Tay Nhanh', mota: 'Bình bay nhanh hơn 40%' }, { id: 'loLon', ten: 'Lọ Lớn', mota: 'Vùng bình +25%' }],
    6: [{ id: 'xucTac', ten: 'Xúc Tác', mota: '25% lấy 2 viên cùng lúc' }, { id: 'duPhong', ten: 'Dự Phòng', mota: 'Dưới 35% máu tự uống Hồi Phục (mỗi 25s)' }, { id: 'hoaVangA', ten: 'Hóa Vàng', mota: 'Bình trúng công trình, vật triệu hồi: gấp ba sát thương, hồi 3% máu' }],
    9: [{ id: 'loLuyen', ten: 'Lò Luyện', mota: 'Đứng yên 1s thì bình kế +30%' }, { id: 'axitDam', ten: 'Axit Đậm', mota: 'Axit −30% giáp và kháng phép' }, { id: 'thuocNoManh', ten: 'Thuốc Nổ Mạnh', mota: 'Đập tường vì Thuốc Nổ: choáng thêm 0.6s' }],
    12: [{ id: 'tamNguyen', ten: 'Tam Nguyên', mota: '3 ô, bình gộp 2 công thức, mỗi phần 70%' }, { id: 'truongSinh', ten: 'Trường Sinh', mota: 'Đòn chí tử: hóa vàng 2s, còn 20% máu (1 lần mỗi trận)' }, { id: 'vangRong', ten: 'Vàng Ròng', mota: 'Hiệp nào trúng từ 5 bình: +200 vàng' }],
  },
  lenh: { ten: 'Pha đi!', hinh: '⚗️', chieu: 's1', mota: 'Lấy Lưu Huỳnh, gom đủ hai viên thì ném' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['kietSuc', 'tocBien'], nhanh: { 3: [1, 2], 6: [0, 1], 9: [1, 2], 12: [0, 1] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => 4.9, khongDanh: o => false,
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho.o;
      if (co('s4') && !o.rinh && k < 6.4 && o.nhin && (o.ketD || o.mauD < 0.7) && (o.ketD || o.chamD || k < 4 || o.so < 0.2)) return 's4';
      if (du(u)) { if (cap2(n).includes('tm')) { if (k > u.cs.tam + 0.5) o.y.danhKhong = true; } return null; }          // đủ ô rồi thì ném đã
      const ct = chonCT(tran, u, d), can = n.length ? (ct[0] === n[n.length - 1] ? ct[1] : ct.includes(n[n.length - 1]) ? ct[0] : null) : null, thu = n.length ? [can, 'l', 't', 'm'] : [ct[0], ct[1], 'l'], nguy = o.sat && k < 2.6;
      for (const q of thu) {
        if (q === 'l' && co('s1') && k < 6.2 && o.nhin) return 's1'; if (q === 'm' && co('s3') && (k < 7 || o.mauU < 0.5)) return 's3';
        if (q === 't' && co('s2') && k < 7.5) { o.y.ngamDat = nguy || o.sat ? huongThoat(tran, u, d, 2.5) : o.h + (tran.rnd() < 0.5 ? 1 : -1) * 1.5; return 's2'; }
      }
      if (nguy && co('s2')) { o.y.ngamDat = huongThoat(tran, u, d, 2.5); return 's2'; } return null;
    },
  }),
};
