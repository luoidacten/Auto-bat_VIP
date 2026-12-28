// GORM, con quái vật bụng phệ. Luật theo DOT_11.md mục 2. Người bị nuốt có d.trongBung = n.bung = { u, d, t }, lõi trận đấu chặn hết sát thương lên nó.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, noTron, luotQua, baoVung, vungCham, bayToi, trongSan, keoVe } from '../chieuchung.js';
import { nghiChung, dangRaChieu, xaTuong } from '../maychung.js';
const bacC = (u, k, a) => a[Math.max(0, u.capC[k] - 1)], GIU = 1.2, PHUN = { kieu: 'phunNguoi', ten: 'Phun', tung: 0.3, thu: 0.2, di: 0.2, liLuc: true };
/** Trúng tướng một chiêu là lớn thêm một nấc */
function anThem(tr, u) {
  const n = u.nho; if (n.maAn === u.soChieu || (n.an >= 15 && !u.n.dayKhongDay)) return; n.maAn = u.soChieu; n.an++;
  tr.themMauMax(u, (15 + 2 * u.cap) * (u.n.hauDoi ? 1.3 : 1) * (n.an > 15 ? 0.5 : 1)); u.phong = 1 + 0.25 * Math.min(1, n.an / 15); u.r = n.r0 * u.phong; tr.bao('gmLon', { u: u.ben, n: n.an });
}
/** Nhả người trong bụng ra trước mặt */
function nha(tr, u, h, xa = 0.15) { const B = u.nho.bung; if (!B) return null; const d = B.d; u.nho.bung = null; d.trongBung = null; d.vang = 0; d.choang = 0; const p = diem(u, h, u.r + d.r + xa); d.x = p.x; d.z = p.z; tr.nhich(d, 0, 0); d.x0 = d.x; d.z0 = d.z; delete u.lai.s3; return d; }
const khoNuot = (tr, d) => tr.mien(d) || d.mienCung > 0 || d.khongDay || d.neo > 0 || !!d.vo || !!d.bat || d.khoaMau > 0;
const nuotDuoc = v => v.mauMax && !v.dia && !v.can && !v.ao && v.r <= 0.56 && !v.don && v.loai !== 'oktava' && v.loai !== 'coHieu';
/** Hướng phun: vực trong 3 đv, rồi tường trong 3 đv, rồi bãi nguy hiểm, cuối cùng là chỗ xa nhất */
export function huongPhun(tr, u) {
  let tot = u.g, x = -1; const vuc = tr.san.vuc && tr.t > 5; for (let i = 0; i < 24; i++) {
    const h = i * Math.PI / 12, l = xaTuong(tr, u, h, 5), p = diem(u, h, 4.2); let s = 0; const ra = Math.abs(p.x) > tr.bien.w + 0.05 || Math.abs(p.z) > tr.bien.h + 0.05;
    if (vuc && ra && !tr.coTuong(p) && !tr.biChan(u, p, 0.3)) s = 9; else if (l < 3.6 && !(ra && tr.san.vuc && !tr.coTuong(p) && !tr.biChan(u, p, 0.3))) s = 6 - l * 0.4; else if (tr.vat.some(v => v.u === u.ben && v.nguy && kc(v, p) < v.nguy)) s = 2.4; else s = 1 - Math.abs(Math.atan2(Math.sin(h - u.g), Math.cos(h - u.g))) * 0.2;
    if (s > x) { x = s; tot = h; }
  } return tot;
}
export default {
  id: 'gorm',
  tap: [{ ten: 'Ăn no 15 lần', hinh: '🍖', dang: u => u.nho.an >= 15, lam(tr, u) { while (u.nho.an < 15) { u.nho.maAn = -1; anThem(tr, u); } } }],      // nút ở Đấu Tập
  so: {
    ten: 'Gorm', mau: 0x8a3f7a,
    chiso: { mau: [1550, 170], smvl: [55, 2.9], giap: [31, 3.8], khang: [32, 1.8], tocDanh: [0.65, 2], tocChay: 3.4, tam: 1.8, mana: [320, 40] },
    danh: { tung: 0.24, thu: 0.32, xa: false, di: 0.5 }, noiTai: { ten: 'Đại Tội: Phàm Ăn' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'dichNhay', ten: 'Dịch Nhầy', phim: 'Q', loai: 'phep', hoi: bac(9, 7), mana: 45, tung: 0.24, dai: 7, rong: 0.42, tocDan: 14, st: bac(60, 180), smpt: 0.45, giam: bac(0.15, 0.25), thu: 0.16, di: 0.6 },
      s2: { kieu: 'nghienNat', ten: 'Nghiền Nát', phim: 'E', loai: 'phep', luotDi: true, hoi: bac(13, 10), mana: 55, tung: 0.12, xa: 5, vungXa: 2, bay: 0.5, st: bac(80, 220), smpt: 0.55, theoMau: 0.03, choang: bac(0.7, 1), thu: 0.26 },
      s3: { kieu: 'hapThu', ten: 'Hấp Thụ', phim: 'F', loai: 'phep', luotDi: true, hoi: bac(17, 13), mana: 60, tung: 0.35, dai: 5, toc: 13, rong: 0.55, khien: bac(80, 220), st: bac(70, 210), smpt: 0.5, day: 3, thu: 0.16, di: 0.4 },
      s4: { kieu: 'duoiAn', ten: 'Ăn!', phim: 'R', loai: 'phep', hoi: [110, 95, 80], mana: 100, tung: 0.5, dai: 7, rong: 0.38, tocDan: 26, st: [450, 650, 850], smpt: 1.25, theoMau: 0.06, hoiHa: 0.25, ket: [0.12, 0.16, 0.2], thu: 0.3 },
    },
  },
  tn: u => [{ n: Math.min(15, u.nho.an || 0), max: 15, mau: '#c86ab0' }, ...(u.nho.bung ? [{ chu: '😋', mau: '#8a3f7a', n: 0, max: 0 }] : [])],
  dau(u) {
    const n = u.nho; Object.assign(n, { an: 0, maAn: -1, r0: u.r, sp: u.cs.smpt, donLuc: 0, bung: null, dan: 0, lien: false }); u.phong = 1;
    const them = 1.5 * u.cs.smpt + 40 * Math.min(5, u.nhoTran.gmMang || 0); u.mauMax += them; u.mau += them;                 // Cơ Thể Bất Diệt, và những mạng đã ăn từ các hiệp trước
  },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (u.cs.smpt !== n.sp) { tr.themMauMax(u, 1.5 * (u.cs.smpt - n.sp)); n.sp = u.cs.smpt; u.mau = Math.max(1, u.mau); }
      const lien = tr.t - n.donLuc > (u.n.tieuHoa ? 2.5 : 4) && u.mau < u.mauMax; if (lien && !n.lien) tr.bao('gmLien', { u: u.ben }); n.lien = lien; if (lien) tr.hoiMau(u, (0.015 + 0.00006 * u.cs.smpt) * u.mauMax * DT, true);
      if (u.n.muiMau) { const d = tr.dich(u); if (d.mau > 0 && d.mau < 0.4 * d.mauMax && (u.vx * (d.x - u.x) + u.vz * (d.z - u.z)) > 0) u.nhanh.push({ m: 0.2, t: 0.02 }); }
      const B = n.bung; if (!B) return; const d = B.d; B.t += DT;
      if (d.mau <= 0 || B.thoat || u.choang > 0 || u.bay) { const x = nha(tr, u, u.g); if (x && x.mau > 0) tr.bao('gmNha', { u: u.ben, d: x.ben, x: x.x, z: x.z }); if (u.gay?.c === PHUN) u.gay = null; return; }
      d.x = u.x; d.z = u.z; d.vang = 0.1; d.hienV = false; d.choang = Math.max(d.choang, Math.max(0.05, GIU + 0.35 - B.t)); d.vx = d.vz = 0; u.cham.push({ m: 0.3, t: 0.03 });
      if (tr.san.vuc && !tr.coTuong(u)) { const p = trongSan(tr, u, 1.5), k = kc(u, p); if (k > 0.001) { const s = Math.min(1, 6 * DT / k); u.x += (p.x - u.x) * s; u.z += (p.z - u.z) * s; } }     // ngậm người thì không được đứng sát mép
      if (B.t >= GIU && u.gay?.c !== PHUN) { delete u.lai.s3; u.gay = { ten: 's3', c: PHUN, t: 0, pha: 'tung', lai: true }; tr.bao('chieu', { u: u.ben, ten: 's3', lai: true }); }
    },
    biTrung(tr, u) { u.nho.donLuc = tr.t; },
    giam: (tr, u) => u.n.moDay && u.nho.an >= 8 ? 0.9 : 1,
    trungChieu(tr, u) { anThem(tr, u); },
    daGay(tr, u, d) { if (d.mau <= 0 && d !== u && !d.nho.gmDaAn) { d.nho.gmDaAn = true; const T = u.nhoTran; if ((T.gmMang || 0) < 5) { T.gmMang = (T.gmMang || 0) + 1; tr.themMauMax(u, 40); } } },
    dapTuong(tr, u, d) { if (u.n.danNguoi && !tr.doi2) tr.choang(d, d.choang + 0.3); },
  },
  kieu: {
    dichNhay(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, m = bacC(u, 's1', c.giam); u.nhanh.push({ m: 0.2, t: 2 }); tr.bao('gmPhun', { u: u.ben, huong: u.g });
      tr.banTen(u, { loai: 's1', hinh: 'nhayGm', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's1'), loaiST: 'phep', khiTrung(t, _, d) { if (t.mien(d)) return; t.giamThu(d, 'dichNhay', m, m, 4); d.yeu = { m: 0.12, het: t.t + 4 }; t.chamTocDanh(d, 0.2, 4); t.dot(u, d, 'nhayG', 0.01 * d.mauMax, 4, 'phep'); t.bao('gmDinh', { u: u.ben, d: d.ben, giay: 4 }); }, khiHet(t, _, d, p) { if (u.n.nhayDinh) vungCham(t, u, trongSan(t, p), { loai: 'vungNhay', r: 1.8, giay: 2.5, m: 0.25 }); } }); tr.thuChieu(u, g);
    },
    nghienNat(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.p = trongSan(tr, diem(u, u.g, Math.max(0.3, Math.min(c.xa, g.xa))), 0.6); g.pha = 'bay'; g.t = 0; baoVung(tr, u, g.p, c.vungXa, c.bay, 1.7); tr.bao('gmNhay', { u: u.ben, x: g.p.x, z: g.p.z, r: c.vungXa, giay: c.bay }); }
      if (g.pha !== 'bay' || !bayToi(tr, u, g, g.p, c.bay, 2.6)) return; const he = g.lai ? 0.5 : 1, S = u.gt.chieu.s2, st = (tr.stChieu(u, 's2') + S.theoMau * u.mauMax) * he, cho = g.lai ? 0.4 : bacC(u, 's2', S.choang);
      tr.bao('gmDap', { u: u.ben, x: u.x, z: u.z, r: c.vungXa }); noTron(tr, u, u.x, u.z, c.vungXa, st, { chieu: 's2', sau: d => tr.choang(d, cho) }); if (u.n.diaChanG && !g.lai) tr.moLai(u, 's2', 3, { ...S, tung: 0.08, mana: 0 }); tr.thuChieu(u, g);
    },
    hapThu(tr, u, g) {
      const c = g.c, n = u.nho; if (g.pha === 'tung' && !g.bao) { g.bao = true; n.dan = 0; n.vatNuot = 0; tr.bao('gmHa', { u: u.ben, giay: c.tung }); }
      if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.taoKhien(u, bacC(u, 's3', c.khien) + 0.06 * u.mauMax, 3); tr.bao('gmLao', { u: u.ben, huong: u.g, dai: c.dai }); }
      if (g.pha !== 'lao') return; n.dan += tr.phaDan(u, { x: u.x + Math.sin(u.g) * 0.5, z: u.z + Math.cos(u.g) * 0.5, r: 1.05 });
      for (const v of tr.vat) if (!v.het && (v.u - u.ben) % 2 && nuotDuoc(v) && kc(u, v) < v.r + 0.95) { v.mau = 0; v.het = 'vo'; v.vo?.(tr, v, 'vo'); n.vatNuot++; tr.bao('gmNuotVat', { u: u.ben, x: v.x, z: v.z }); }
      let d = null; const xong = luotQua(tr, u, g, { dai: c.dai, toc: c.toc, rong: c.rong, dung: true }, e => { d = e; }); if (!xong) return; u.xuyen = false;
      if (d && khoNuot(tr, d)) { tr.gay(u, d, 's3', u.g); tr.bao('gmNghen', { u: u.ben, x: d.x, z: d.z }); return tr.thuChieu(u, g); }                      // nuốt không trôi: chỉ ăn sát thương
      if (d) { tr.ngat(d, 'nuot'); d.bay = d.bat = null; d.trongBung = n.bung = { u, d, t: 0 }; d.vang = 0.1; d.hienV = false; tr.bao('gmNuot', { u: u.ben, d: d.ben, giay: GIU }); tr.moLai(u, 's3', GIU + 0.05, PHUN); } else if (n.dan + n.vatNuot > 0) tr.moLai(u, 's3', 3, { ...PHUN, tung: 0.16 });
      tr.thuChieu(u, g);
    },
    phunNguoi(tr, u, g, y) {
      const n = u.nho; if (g.pha !== 'tung') return; if (!g.bao) { g.bao = true; if (y.ngam !== undefined) u.g = y.ngam; tr.bao('gmNgam', { u: u.ben, huong: u.g, giay: g.c.tung, nguoi: !!n.bung }); } if (g.t < g.c.tung) return;
      const c = u.gt.chieu.s3, he = 1 + (u.n.nhoTra ? 0.1 * Math.min(5, n.dan) : 0), st = tr.stChieu(u, 's3') * he; if (n.bung) {
        const d = nha(tr, u, u.g); tr.bao('gmPhunRa', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: u.g }); tr.satThuong(u, d, st, 'phep', { chieu: 's3', huong: u.g }); if (u.n.nhaiG) tr.satThuong(u, d, (60 + 8 * u.cap) * (u.gt.can?.[1] || 1), 'phep', { chieu: 'mon' });
        if (d.mau > 0) { tr.day(d, u.g, c.day, u); if (u.n.danNguoi && d.bay) d.bay.dan = true; }
      } else tr.banTen(u, { loai: 's3', hinh: 'nhayGm', huong: u.g, toc: 17, dai: 6, rong: 0.4, st: 0.6 * st, loaiST: 'phep', day: 1.5 });                       // chỉ nuốt được đạn, đồ vật: nhổ trả một cục
      tr.thuChieu(u, g);
    },
    duoiAn(tr, u, g) {
      const c = g.c; if (g.pha === 'tung' && !g.bao) { g.bao = true; u.no = 1.6; tr.bao('gmDuoi', { u: u.ben, huong: u.g, giay: c.tung, dai: c.dai }); }
      if (hetDa(g)) { g.pha = 'phong'; g.t = 0; tr.banTen(u, { loai: 's4', hinh: 'duoiGm', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, khiTrung(t, _, d) { if (t.mien(d)) return; g.d = d; g.keo = tr.t + (keoVe(t, u, d) ? 0.26 : 0.1); t.bao('gmQuan', { u: u.ben, d: d.ben }); }, khiHet() { g.hut = !g.d; } }); }
      if (g.pha !== 'phong') return; if (!g.d) { if (g.hut || g.t > 0.6) tr.thuChieu(u, g); return; } if (tr.t < g.keo) return;
      const d = g.d; if (d.mau > 0 && !(d.vang > 0)) {
        u.g = goc(u, d); tr.bao('gmNgoam', { u: u.ben, d: d.ben, x: d.x, z: d.z }); const ca = tr.satThuong(u, d, tr.stChieu(u, 's4') + c.theoMau * u.mauMax, 'phep', { chieu: 's4', huong: u.g }); if (ca) { tr.choang(d, 0.25); if (u.n.daiTiec) tr.hoiMau(u, 0.2 * u.mauMax); }
        if (ca && d.mau > 0 && d.mau < Math.min(0.2, bacC(u, 's4', c.ket) + (u.n.daiTiec ? 0.04 : 0)) * d.mauMax && !d.batTu && !(d.khoaMau > 0)) { const kh = d.khien.reduce((s, k) => s + k.v, 0); tr.satThuong(u, d, 3 * d.mau + kh + 50, 'chuan', { chieu: 'mon' }); if (d.mau <= 0) tr.bao('gmAnGon', { u: u.ben, x: d.x, z: d.z }); }
        if (d.mau <= 0) { u.hoi.s4 *= 0.5; tr.hoiMau(u, c.hoiHa * u.mauMax); }
      } tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'hauDoi', ten: 'Háu Đói', mota: 'Mỗi lần ăn: +30% máu tối đa nhận được' }, { id: 'nhayDinh', ten: 'Nhầy Dính', mota: 'S1 để lại vũng 1.8 đv trong 2.5s, làm chậm 25%' }, { id: 'rangNhon', ten: 'Răng Nhọn', mota: 'Đòn Phép +0.4% máu tối đa của Gorm' }],
    6: [{ id: 'moDay', ten: 'Mỡ Dày', mota: 'Ăn đủ 8 lần: nhận ít hơn 10% sát thương' }, { id: 'danNguoi', ten: 'Đạn Người', mota: 'Kẻ bị phun đập tường thì choáng thêm 0.3s', motaVD: 'Kẻ bị phun trúng người khác: cả hai choáng 0.6s' }, { id: 'nhaiG', ten: 'Nhai', mota: 'Kẻ trong bụng chịu thêm 60 +8/cấp' }],
    9: [{ id: 'tieuHoa', ten: 'Tiêu Hóa', mota: 'Cơ Thể Bất Diệt chỉ cần yên 2.5s' }, { id: 'nhoTra', ten: 'Nhổ Trả', mota: 'Mỗi viên đạn nuốt được: +10% sát thương phun, tối đa 50%' }, { id: 'muiMau', ten: 'Mùi Máu', mota: '+20% tốc chạy về phía địch dưới 40% máu' }],
    12: [{ id: 'dayKhongDay', ten: 'Đáy Không Đáy', mota: 'Không giới hạn số lần ăn, từ lần 16 chỉ còn 50%' }, { id: 'diaChanG', ten: 'Địa Chấn', mota: 'S2 dùng được lần hai trong 3s: 50% sát thương, choáng 0.4s' }, { id: 'daiTiec', ten: 'Đại Tiệc', mota: 'S4 trúng hồi 20% máu tối đa, ngưỡng kết liễu +4%' }],
  },
  lenh: { ten: 'Nuốt nó!', hinh: '👄', chieu: 's3', mota: 'Há miệng lao tới nuốt địch' },
  may: { loi: ['laoVao', 'canBang', 'sanMep'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 2], 6: [2, 0], 9: [2, 0], 12: [2, 0] } },
  nghi: nghiChung({
    neKhien: 3,
    cuLy: o => o.u.nho.bung ? 1 : o.mauU < 0.3 && o.mauD > 0.3 && ['s1', 's2', 's3'].every(k => o.u.hoi[k] > 1.5) ? 6 : 1.4,
    khongDanh: o => !!o.u.nho.bung,
    chon(o) {
      const { u, d, k, mep, co, tran } = o;
      if (o.lai('s3')) { const B = u.nho.bung; if (B) { const h = huongPhun(tran, u), p = diem(u, h, 3.4), gan = xaTuong(tran, u, h, 5) < 3.4 || Math.abs(p.x) > tran.bien.w || Math.abs(p.z) > tran.bien.h; if (gan || B.t > 0.8) { o.y.ngamDat = h; return 's3'; } return null; } if (k < 5.6 && o.nhin) return 's3'; }
      if (u.nho.bung) return null; if (o.lai('s2') && k < 5) return 's2';
      if (co('s4') && k < 6.6 && k > 1 && !tran.biChan(u, d, 0.42) && (o.mauD < 0.4 || o.chet('s4', 1.1) || (k > 3.6 && !o.sat && o.mauD < 0.75)) && !(d.mienCung > 0)) return 's4';
      if (co('s3') && !o.rinh && k < 5 && k > 0.8 && o.nhin && !tran.biChan(u, d, 0.5) && !khoNuot(tran, d)) { const mepVuc = tran.san.vuc && xaTuong(tran, u, o.h, 6) < 5 && !o.ketD; if (!mepVuc && (o.ketD || o.chamD || k < 2.6 || dangRaChieu(o))) return 's3'; }
      if (co('s2') && !o.rinh && k < 5.6 && k > 0.8 && (o.ketD || o.chamD || dangRaChieu(o) || d.dots.nhayG || k > 2.6)) { const q = diem(d, Math.atan2(d.vx, d.vz), Math.hypot(d.vx, d.vz) * 0.32); o.y.xaDat = Math.min(5, kc(u, q)); o.y.ngamDat = goc(u, q); return 's2'; }
      if (co('s1') && k < 6.8 && o.nhin) return 's1'; return null;
    },
  }),
};
