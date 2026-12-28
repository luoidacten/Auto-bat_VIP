// KURENA, thương xích đỏ. Luật theo DOT_14.md mục 5. Ăn vặt, ném móc, lao vào; phù thủy là Kỵ Sĩ Đèn Lồng phi ngựa lửa.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, noTron, hen, baoVung, diemNgam, trongSan, luotQua, phongToi, bayToi, keoVe, hien, nguyDoan } from '../chieuchung.js';
import { xaTuong } from '../maychung.js';
import { thieuNu, themOUe, hoaNgay, dayRa, danhXa, HOA } from '../ngoc.js';
const tamRoi = u => u.n.roiDai ? 2.1 : 1.1, cuoiRoi = u => u.n.roiDai ? 1 : 2, matMinh = (tr, u) => u.n.motMinhK && !tr.bans(u).some(b => b.mau > 0 && kc(b, u) < 6);
const trongRao = (tr, u) => u.n.gaiRao && tr.vat.some(v => v.loai === 'raoXichK' && v.u === u.ben && !v.het && kc(u, v) < v.r);
export default thieuNu({
  id: 'kurena', ngoc: 30,
  so: {
    ten: 'Kurena', mau: 0xe8443a,
    chiso: { mau: [1500, 170], smvl: [61, 3.4], giap: [30, 3.8], khang: [31, 1.7], tocDanh: [0.7, 2.5], tocChay: 3.55, tam: 2.4, mana: [320, 40] },
    danh: { tung: 0.18, thu: 0.22, xa: false }, noiTai: { ten: 'Ăn Vặt' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'mocXich', ten: 'Móc Xích', phim: 'Q', luotDi: true, hoi: bac(11, 8), mana: 45, tung: 0.16, dai: 7, rong: 0.28, tocDan: 17, choang: 0.4, st: bac(70, 190), smvl: 0.6, thu: 0.16 },
      s2: { kieu: 'thuongTran', ten: 'Thương Trận', phim: 'E', hoi: bac(9, 7), mana: 50, tung: 0.14, xa: 6, vungXa: 2.5, bao: 0.5, cham: 0.35, st: bac(80, 220), smvl: 0.65, thu: 0.16 },
      s3: { kieu: 'raoXich', ten: 'Rào Xích', phim: 'F', hoi: bac(15, 11), mana: 55, tung: 0.08, r: 2.5, giay: 2, day: 2, st: bac(50, 150), thu: 0.12, tuThan: true, di: 0.6 },
      s4: { kieu: 'hongLien', ten: 'Đại Thương Hồng Liên', phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.8, xa: 7, vungXa: 2.5, tungLen: 0.9, st: [530, 780, 1030], smvl: 1.8, thu: 0.25, ne: true },
    },
  },
  tn: u => [{ n: u.nho.dem || 0, max: cuoiRoi(u) + 1, mau: '#ffb35a' }],
  dau(u) { Object.assign(u.nho, { dem: 0, an: 8, tam0: u.cs.tam, cuoi: false, dungVoLuc: -9, quang: 0 }); },
  /** Hy Sinh Cuối: đòn chí tử thì hóa phù thủy ngay, bất kể Ô Uế */
  giuMang(tr, b, u) { const n = b.nho; if (b !== u || !b.n.hySinhCuoi || n.cuoi || b.vai || b.dang || n.dangHoa || b.bat || b.phanQ) return false; n.cuoi = true; hoaNgay(tr, u, 0.3); return true; },
  noi: {
    buoc(tr, u) { const n = u.nho; if ((n.an -= DT) <= 0 && u.mau < 0.98 * u.mauMax && !(u.choang > 0)) { n.an = 8; tr.hoiMau(u, (u.n.anNo ? 0.035 : 0.02) * u.mauMax); tr.bao('kuAn', { u: u.ben }); } u.cs.tam = n.tam0 + (n.dem === cuoiRoi(u) ? tamRoi(u) : 0); },
    nhan: (tr, u) => matMinh(tr, u) ? 1.1 : 1, giam: (tr, u) => (matMinh(tr, u) ? 0.9 : 1) * (trongRao(tr, u) ? 0.8 : 1),
    trungDanh(tr, u, d) { const n = u.nho; if (n.dem === cuoiRoi(u)) { tr.lamCham(d, 0.25, 1.2); tr.bao('kuRoi', { u: u.ben, x: d.x, z: d.z, huong: u.g }); n.dem = 0; } else n.dem++; },
  },
  kieu: {
    mocXich(tr, u, g, y) {
      const c = g.c; if (g.pha === 'tich') { if (y.huy) { u.gay = null; u.hoi.s1 *= 0.5; return tr.bao('huy', { u: u.ben, ten: 's1' }); } if (y.giu && g.t < c.tich) return; g.giat = g.t >= c.tich; g.pha = 'tung'; g.t = 0; }      // nhánh Móc Giật: giữ thì kéo địch về
      if (hetDa(g)) {
        g.pha = 'cho'; g.t = 0; tr.bao('kuMoc', { u: u.ben, huong: u.g, dai: c.dai }); tr.banTen(u, { loai: 's1', hinh: 'mocXich', huong: u.g, toc: c.tocDan * (u.n.mocNhanhK ? 1.35 : 1), dai: c.dai, rong: c.rong, st: 0, stVat: tr.stChieu(u, 's1'), khiTrung(t, _, e) { if (u.gay === g) { g.trung = true; g.d = e; } }, khiHet(t, _, e, p) { if (u.gay !== g || g.trung) return; const W = t.san.w / 2, H = t.san.h / 2, cot = t.san.cot.some(q => kc(q, p) < q.r + 0.3), tuong = !t.san.vuc && (Math.abs(p.x) > W - 0.3 || Math.abs(p.z) > H - 0.3); g.het = cot || tuong ? trongSan(t, diem(p, p.huong + Math.PI, 0.75), u.r) : true; } }); return;
      } const d = g.d;
      if (g.pha === 'cho') { if (g.trung) { g.trung = false; g.t = 0; if (g.giat) { if (tr.gay(u, d, 's1', u.g)) { keoVe(tr, u, d, { choang: c.choang }); mocTrung(tr, u, d); } tr.bao('kuKeo', { u: u.ben, x: d.x, z: d.z }); return tr.thuChieu(u, g); } g.pha = 'bay'; tr.bao('kuBay', { u: u.ben, x: d.x, z: d.z }); } else if (g.het === true || g.t > 0.9) return tr.thuChieu(u, g); else if (g.het) { g.pha = 'du'; g.t = 0; tr.bao('kuBay', { u: u.ben, x: g.het.x, z: g.het.z }); } }
      if (g.pha === 'du') return void (bayToi(tr, u, g, g.het, 0.12 + kc(u, g.het) * 0.02, 0.6) && tr.thuChieu(u, g));
      if (g.pha === 'bay') { const r = phongToi(tr, u, g, d, 20, 0.7); if (r === false) return; if (r) { if (tr.gay(u, d, 's1', u.g)) { tr.choang(d, c.choang); mocTrung(tr, u, d); } tr.bao('kuDam', { u: u.ben, x: d.x, z: d.z, huong: u.g }); } tr.thuChieu(u, g); }
    },
    thuongTran(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, r = u.n.muoiNgon ? 3.5 : c.vungXa, p = diemNgam(tr, u, g, 0), st = tr.stChieu(u, 's2'); baoVung(tr, u, p, r, c.bao, 1.4); tr.bao('kuBao', { u: u.ben, x: p.x, z: p.z, r, giay: c.bao });
      hen(tr, u, c.bao, t => { const so = u.n.muoiNgon ? 10 : 5; t.bao('kuThuong', { u: u.ben, x: p.x, z: p.z, r, n: so }); noTron(t, u, p.x, p.z, r, st, { loai: 'vl', chieu: 's2', sau: d => t.lamCham(d, c.cham, 1.5) }); if (u.n.giaoConDo) for (let i = 0; i < 5; i++) { const q = trongSan(t, diem(p, i * 1.257, r * 0.75), 0.3); dayRa(t, t.themVat({ loai: 'giaoDung', u: u.ben, x: q.x, z: q.z, g: i * 1.257, r: 0.3, song: 2, dat: false, can: { x: q.x, z: q.z, r: 0.3, cua: u.ben } })); } }); tr.thuChieu(u, g);
    },
    raoXich(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's3'), giay = u.n.gaiRao ? 3 : c.giay; tr.themVat({ loai: 'raoXichK', u: u.ben, x: u.x, z: u.z, r: c.r, nguy: c.r + 0.2, nguyNang: 1.1, song: giay, dat: false, moc: {}, buoc(t, v) {
        for (const p of t.dan) if ((p.u - u.ben) % 2 && !p.het && !p.cung) { const k = kc(p, v), k0 = Math.hypot(p.x0 - v.x, p.z0 - v.z); if (k < v.r + 0.25 && k0 >= v.r - 0.3 && p.di > 0.6) { p.het = true; t.bao('phaDan', { u: u.ben, x: p.x, z: p.z, huong: p.huong }); } }
        for (const d of t.dichs(u)) { const k = kc(d, v); if (d.vang > 0 || t.t < (v.moc[d.ben] || 0) || Math.abs(k - v.r) > d.r + 0.15) continue; v.moc[d.ben] = t.t + 0.8; const h = k >= v.r ? goc(v, d) : goc(d, v); t.bao('kuRao', { u: u.ben, x: d.x, z: d.z }); if (t.satThuong(u, d, st, 'vl', { chieu: 's3', huong: h })) t.day(d, h, c.day, u); }
      } }); tr.bao('kuDung', { u: u.ben, x: u.x, z: u.z, r: c.r, giay }); tr.thuChieu(u, g);
    },
    hongLien(tr, u, g, y, d) {
      const c = g.c; if (g.pha !== 'tung') return; if (!g.bao) { g.bao = true; themOUe(tr, u, 30); u.no = 1.4; g.p = kc(u, d) < c.xa + 0.6 && d.mau > 0 && !(d.vang > 0) && tr.thay(u, d) ? { x: d.x, z: d.z } : diemNgam(tr, u, g, 0); g.v = baoVung(tr, u, g.p, c.vungXa, c.tung, 1.9); g.khoaD = kc(g.p, d) < 0.1; tr.bao('kuSen', { u: u.ben, x: g.p.x, z: g.p.z, r: c.vungXa, giay: c.tung, id: g.v.id }); }
      if (g.khoaD && g.t < 0.35 && !(d.vang > 0)) { const q = trongSan(tr, d); g.p.x = g.v.x = q.x; g.p.z = g.v.z = q.z; } u.g = goc(u, g.p); if (g.t < c.tung) return; const p = g.p, st = tr.stChieu(u, 's4'); tr.bao('kuSenNo', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); noTron(tr, u, p.x, p.z, c.vungXa, st, { loai: 'vl', chieu: 's4', sau: q => tr.hatTung(q, c.tungLen) });
      if (u.n.vuonSen) for (let i = 0; i < 4; i++) { const q = trongSan(tr, diem(p, u.g + Math.PI / 4 + i * Math.PI / 2, 2.7), 0.4); baoVung(tr, u, q, 1.4, 0.35 + i * 0.1, 1.2); hen(tr, u, 0.35 + i * 0.1, t => { t.bao('kuSenNo', { u: u.ben, x: q.x, z: q.z, r: 1.4, nho: true }); noTron(t, u, q.x, q.z, 1.4, st * 0.35, { loai: 'vl', chieu: 's4' }); }); } tr.thuChieu(u, g);
    },
  },
  ai: {
    neKhien: 3.6, cuLy: o => o.co('s1') && o.k > 3 ? 5.6 : o.u.nho.dem === cuoiRoi(o.u) ? 3 : 1.9, tha: o => o.u.gay.t > 0.25, giu: (o, k) => k === 's1' && !!o.u.gt.chieu.s1.giu && (o.mauU > o.mauD || !o.sat),
    chon(o) {
      const { u, d, k, co, tran } = o, bang = tran.dan.some(p => (p.u - u.ben) % 2 && !p.cung && kc(p, u) < 3.6 && (p.st > 90 || p.day)); if (co('s3') && (bang || (k < 2.6 && k > 1.2 && (o.sat || (tran.san.vuc && o.tuongD < 2.5)) && o.so < 0.12) || (o.sat && k < 2.4 && o.mauU < 0.5))) return 's3';
      if (co('s1') && o.nhin && k > 2.8 && k < u.gt.chieu.s1.dai - 0.2 && !o.rinh && (!o.sat || k > 3.4)) return 's1'; if (co('s4') && k < 6.8 && !o.rinh && (o.chamD || o.ketD) && (o.mauD < 0.75 || o.mauU < 0.5)) return 's4'; if (co('s2') && k < 6 && (o.ketD || o.chamD || k < 2.6 || o.so < 0.04)) return 's2'; return null;
    },
  },
  // ---------- KỴ SĨ ĐÈN LỒNG ----------
  pt: {
    ten: 'Kỵ Sĩ Đèn Lồng',
    chieu: {
      s1: { kieu: 'xungPhongK', ten: 'Xung Phong', phim: 'Q', luotDi: true, hoi: [6], tung: 0.24, dai: 8, rong: 0.7, toc: 17, day: 3, st: bac(110, 290), smvl: 0.9, thu: 0.16, ne: true },
      s2: { kieu: 'phanAnhKy', ten: 'Phân Ảnh Kỵ', phim: 'E', hoi: [11], tung: 0.2, st: bac(60, 160), smvl: 0.3, thu: 0.16, tuThan: true, di: 0.8 },      // tài liệu không ghi % SMVL của W2, thêm 30% để chiêu còn lớn theo đồ
      s3: { kieu: 'denLongDo', ten: 'Đèn Lồng Đỏ', phim: 'F', loai: 'phep', hoi: [13], tung: 0.18, xa: 7, vungXa: 3, giay: 4, st: bac(120, 320), smvl: 0.4, thu: 0.16 },
      s4: { kieu: 'doanKyDo', ten: 'Đoàn Kỵ Binh Đỏ', phim: 'R', hoi: [30], tung: 0.9, dai: 14, rong: 2.5, day: 3, st: [500, 740, 980], smvl: 1.75, thu: 0.2 },
      p: { kieu: 'dungVo', ten: 'Dựng Vó', phim: 'Shift', hoi: [8], tung: 0.16, r: 2, choang: 0.5, thu: 0.12, tuThan: true },
    },
    tieu: (tr, u) => u.n.demHoiTan ? 0.012 : HOA.tieu,
    vao(tr, u) { const c = u.gt.chieu; u.cs.tocChay *= 4.4 / 3.55; u.cs.tam = 2.8; u.r = 0.6; Object.assign(u.nho, { luaT: 0, luaDau: {}, quang: 0, qx: u.x, qz: u.z, bongKy: [] }); if (u.n.haiVong) c.s1.luot = 2; if (u.n.duongDai) c.s1.dai = 10; },
    noi: {
      buoc(tr, u) {
        const n = u.nho, q = Math.hypot(u.x - n.qx, u.z - n.qz); if (q < 1.5) n.quang += q; n.qx = u.x; n.qz = u.z; if (tr.t < n.luaT || Math.hypot(u.vx, u.vz) < 1 && u.gay?.pha !== 'lao') return; n.luaT = tr.t + (u.gay?.pha === 'lao' ? 0.07 : 0.24);
        tr.themVat({ loai: 'vetLua', u: u.ben, x: u.x, z: u.z, r: 0.62, nguy: 0.6, nguyNang: 0.6, song: u.n.vetDam ? 3.5 : 2, dat: false, buoc(t, v) { for (const d of t.dichs(u)) { if (d.vang > 0 || t.t < (n.luaDau[d.ben] || 0) || kc(d, v) > v.r + d.r * 0.6) continue; n.luaDau[d.ben] = t.t + 0.5; if (u.n.luaBam) t.giamHoiMau(d, 0.5, 0.7); t.satThuong(u, d, (20 + 4 * u.cap) / 2, 'phep', { chieu: 'mon', huong: goc(v, d) }); } } });
      },
    },
    kieu: {
      xungPhongK(tr, u, g) { const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; u.khongDay = true; g.he = (1 + (u.n.cangPhi ? Math.min(0.4, 0.08 * Math.floor(n.quang / 5)) : 0)) * (tr.t - n.dungVoLuc < 3 ? 1.25 : 1); n.dungVoLuc = -9; n.quang = 0; tr.bao('kuPhi', { u: u.ben, huong: u.g, dai: c.dai, manh: g.he > 1.2 }); } if (g.pha === 'lao' && luotQua(tr, u, g, c, d => { tr.bao('kuDamK', { u: u.ben, x: d.x, z: d.z, huong: u.g }); if (tr.gay(u, d, 's1', u.g, g.he)) tr.day(d, u.g, c.day, u); })) tr.thuChieu(u, g); },
      phanAnhKy(tr, u, g, y, d) {
        if (!hetDa(g)) return; const st = tr.stChieu(u, 's2'), h0 = goc(u, d), ma = u.soChieu, n = u.nho; n.bongKy = []; tr.bao('kuAnh', { u: u.ben }); for (const s of u.n.baBong ? [-1, 0, 1] : [-1, 1]) { const h = h0 + s * 0.95 + (s ? 0 : Math.PI), p = trongSan(tr, diem(d, h + Math.PI, 4.6), 0.3), B = { x: p.x, z: p.z }; n.bongKy.push(B); tr.bao('kuAnhBao', { u: u.ben, x: p.x, z: p.z, huong: goc(p, d), giay: 0.4 }); hen(tr, u, 0.4, t => { t.banTen(u, { tu: p, loai: 'bongKy', hinh: 'bongKy', huong: goc(p, d), toc: 13, dai: 10, rong: 0.6, st, chieu: 's2', ma, xuyen: true, xuyenCot: true, khiBay(_, __, b) { B.x = b.x; B.z = b.z; } }); }); }
        tr.thuChieu(u, g); if (u.n.doiNguaK) tr.moLai(u, 's2', 2, { kieu: 'doiNgua', ten: 'Đổi Ngựa', mana: 0, tung: 0.02, thu: 0.08, tuThan: true });
      },
      doiNgua(tr, u, g, y, d) { if (!hetDa(g)) return; const ds = (u.nho.bongKy || []).map(b => trongSan(tr, b, u.r)), h = y.keo || u.nguoi ? y.ngam : undefined, B = ds.sort((a, b) => h !== undefined ? Math.cos(goc(u, b) - h) - Math.cos(goc(u, a) - h) : kc(a, d) - kc(b, d))[0]; if (B) hien(tr, u, B.x, B.z); tr.thuChieu(u, g); },
      denLongDo(tr, u, g) { if (!hetDa(g)) return; const c = g.c, p0 = diemNgam(tr, u, g), st = tr.stChieu(u, 's3'), bay = 0.42; for (const i of u.n.denTroi ? [0, -1, 1] : [0]) { const p = i ? trongSan(tr, diem(p0, u.g + Math.PI / 2, i * 3.6), 0.6) : p0; baoVung(tr, u, p, c.vungXa, bay, 1); tr.bao('kuDen', { u: u.ben, x: u.x, z: u.z, x1: p.x, z1: p.z, giay: bay }); hen(tr, u, bay, t => { t.bao('kuDenVo', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); chay(t, u, p, c.vungXa, c.giay, st, 's3', d => { t.giamHoiMau(d, u.n.luaBam ? 0.5 : 0.4, 0.6); }); }); } tr.thuChieu(u, g); },
      /** Năm kỵ sĩ lửa phi qua một dải rộng 5 đv, dài 14 đv */
      doanKyDo(tr, u, g) {
        const c = g.c; if (!g.D) { const a = diem(u, u.g + Math.PI, 2.5), b = diem(a, u.g, c.dai); g.D = [a.x, a.z, b.x, b.z]; g.h = u.g; nguyDoan(tr, u, g.D, c.rong, c.tung + 0.5, 2.4); u.no = 2.5; tr.bao('kuHang', { u: u.ben, x: a.x, z: a.z, huong: u.g, dai: c.dai, rong: c.rong, giay: c.tung }); } if (!hetDa(g)) return; const [x, z] = g.D, h = g.h, st = tr.stChieu(u, 's4'), ma = u.soChieu, sx = Math.sin(h), sz = Math.cos(h); tr.bao('kuDoan', { u: u.ben, x, z, huong: h, dai: c.dai, rong: c.rong, giay: c.dai / 24 });
        tr.themVat({ loai: 'doanKyM', u: u.ben, x, z, g: h, r: c.rong, song: c.dai / 24, dat: false, da: 0, lua: 1, buoc(t, v) {
          const l = v.t * 24; v.x = x + sx * l; v.z = z + sz * l; for (const d of t.dichs(u)) { if (v.da & 1 << d.ben || d.mau <= 0) continue; const s = (d.x - x) * sx + (d.z - z) * sz, n = Math.abs((d.x - x) * sz - (d.z - z) * sx); if (s < 0 || s > l + 0.6 || n > c.rong + d.r * 0.5) continue; v.da |= 1 << d.ben; if (d.vang > 0) continue; if (t.satThuong(u, d, st, 'vl', { chieu: 's4', huong: h, ma })) t.day(d, h, c.day, u); }
          if (l > v.lua * 3.4 - 0.8 && v.lua < 5) { const q = { x: x + sx * (v.lua * 3.4 - 1), z: z + sz * (v.lua * 3.4 - 1) }; v.lua++; if (Math.abs(q.x) < t.bien.w && Math.abs(q.z) < t.bien.h) chay(t, u, q, 1.9, 3, (20 + 4 * u.cap) * 3, 'mon', u.n.luaBam ? d => { t.giamHoiMau(d, 0.5, 0.6); } : null); } } }); tr.thuChieu(u, g);
      },
      dungVo(tr, u, g, y) { if (!g.quay) { g.quay = true; u.g = y.ngam ?? (y.mx || y.mz ? Math.atan2(y.mx || 0, y.mz || 0) : goc(u, tr.dich(u))); tr.bao('kuDungVo', { u: u.ben }); } if (!hetDa(g)) return; const c = g.c; tr.bao('kuGiam', { u: u.ben, x: u.x, z: u.z, r: c.r }); noTron(tr, u, u.x, u.z, c.r, 50 + 10 * u.cap + 0.3 * u.cs.smvl, { loai: 'vl', chieu: 'p', sau: d => tr.choang(d, c.choang) }); u.nho.dungVoLuc = tr.t; tr.thuChieu(u, g); },
    },
    ai: { cuLy: o => o.u.hoi.s1 < 0.8 ? 4.6 : o.u.hoi.p < 0.5 ? 1.8 : o.u.hoi.s2 < 0.5 ? 3 : 2.2, chon(o) {
      const { u, d, k, co, tran } = o; if (co('s4') && k < 9 && (o.ketD || o.chamD || xaTuong(tran, d, o.h, 4) < 3 || o.mauD < 0.4)) return 's4'; if (co('p') && k < 2.1 + d.r) return 'p'; if (co('s3') && k < 7 && (o.ketD || o.chamD || o.so < 0.08)) return 's3'; if (o.lai('s2') && k > 4.5) return 's2'; if (co('s2') && !u.lai.s2 && k < 8) return 's2'; if (co('s1') && k > 1.6 && k < u.gt.chieu.s1.dai - 0.6 && o.nhin) return 's1'; return null; } },
  },
  nhanh: {
    3: [{ id: 'mocNhanhK', ten: 'Móc Nhanh', mota: 'Móc bay nhanh hơn 35%, xa 8 đv', ap: u => { u.gt.chieu.s1.dai = 8; } }, { id: 'roiDai', ten: 'Roi Dài', mota: 'Roi xích 4,5 đv, mỗi 2 đòn thay vì 3' }, { id: 'anNo', ten: 'Ăn No', mota: 'Ăn vặt hồi 3,5% máu' }],
    6: [{ id: 'mocGiat', ten: 'Móc Giật', mota: 'Giữ Móc Xích để kéo địch về thay vì bay tới', ap: u => { Object.assign(u.gt.chieu.s1, { giu: true, haiKieu: 'chạm: bay tới; giữ: kéo địch về', tich: 0.22, cham: 0.2, tung: 0.1 }); } }, { id: 'muoiNgon', ten: 'Mười Ngọn', mota: 'Thương Trận rộng 3,5 đv' }, { id: 'gaiRao', ten: 'Gai Rào', mota: 'Rào kéo dài 3s, đứng trong rào giảm 20% sát thương nhận' }],
    9: [{ id: 'thuongLienHoan', ten: 'Thương Liên Hoàn', mota: 'Móc Xích trúng thì Thương Trận hồi ngay' }, { id: 'giaoConDo', ten: 'Giáo Còn Đó', mota: 'Giáo của Thương Trận đứng lại 2s thành vật cản; đẩy địch vào thì tính đập tường' }, { id: 'motMinhK', ten: 'Một Mình Cũng Được', mota: 'Không có đồng minh trong 6 đv: +10% sát thương, giảm 10% sát thương nhận' }],
    12: [{ id: 'dayXichST', ten: 'Dây Xích Sinh Tử', mota: 'Móc Xích trúng nối xích 4s, địch không đi xa quá 5 đv khỏi Kurena' }, { id: 'vuonSen', ten: 'Vườn Sen Đỏ', mota: 'Chiêu cuối nở thêm 4 hoa quanh, mỗi hoa 35% sát thương' }, { id: 'hySinhCuoi', ten: 'Hy Sinh Cuối', mota: 'Đòn chí tử thì hóa phù thủy ngay, bất kể Ô Uế, hồi 30%, mỗi hiệp một lần' }],
  },
  cayPT: {
    6: [{ id: 'duongDai', ten: 'Đường Dài', mota: 'Xung Phong phi 10 đv' }, { id: 'vetDam', ten: 'Vệt Đậm', mota: 'Vệt lửa sống 3,5s' }, { id: 'baBong', ten: 'Ba Bóng', mota: 'Phân Ảnh Kỵ có 3 bóng' }],
    9: [{ id: 'haiVong', ten: 'Hai Vòng', mota: 'Xung Phong có 2 lượt' }, { id: 'luaBam', ten: 'Lửa Bám', mota: 'Đứng trong lửa giảm 50% hồi máu' }, { id: 'doiNguaK', ten: 'Đổi Ngựa', mota: 'Bấm lại Phân Ảnh Kỵ trong 2s để đổi chỗ với một bóng' }],
    12: [{ id: 'cangPhi', ten: 'Càng Phi Càng Mạnh', mota: 'Mỗi 5 đv đã chạy, Xung Phong kế +8% sát thương, tối đa +40%' }, { id: 'denTroi', ten: 'Đèn Trời', mota: 'Đèn Lồng Đỏ ném 3 đèn' }, { id: 'demHoiTan', ten: 'Đêm Hội Tàn', mota: 'Tự mất máu còn 1,2% mỗi giây' }],
  },
  /** Solo: cột Độc Hành, địch bắn xa thì cột Thợ Săn; Võ Đài: cột Rừng Giáo */
  chonNhanh: (c, { vd, dich, rnd }) => c > 12 || rnd() < 0.25 ? undefined : vd ? 1 : dich.some(b => danhXa(b.id)) ? 0 : 2,
  lenh: { ten: 'Móc nó!', hinh: '⛓️', chieu: 's1', mota: 'Dùng Móc Xích ngay' },
  may: { loi: ['canBang', 'laoVao'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [2, 1], 6: [2, 1], 9: [2, 0], 12: [2, 1], 106: [0, 2], 109: [0, 2], 112: [0, 2] } },
});
/** Móc Xích vừa trúng: Thương Liên Hoàn, Dây Xích Sinh Tử */
function mocTrung(tr, u, d) {
  if (u.n.thuongLienHoan) u.hoi.s2 = 0; if (!u.n.dayXichST || d.mau <= 0) return; tr.vat.forEach(v => { if (v.loai === 'xichNoi' && v.u === u.ben) v.het = 'tan'; });
  tr.themVat({ loai: 'xichNoi', u: u.ben, x: d.x, z: d.z, d: d.ben, r: 0.3, song: 4, dat: false, buoc(t, v) { v.x = (u.x + d.x) / 2; v.z = (u.z + d.z) / 2; if (d.mau <= 0 || u.mau <= 0) return void (v.het = 'tan'); const k = kc(u, d); v.cang = k > 4.6; if (k <= 5 || d.vang > 0 || d.bat || d.bay || t.mien(d)) return; const h = goc(d, u), s = Math.min(k - 5, 9 * DT); t.nhich(d, Math.sin(h) * s, Math.cos(h) * s); } });
}
/** Bãi lửa: tổng st chia đều theo nhịp nửa giây */
function chay(tr, u, p, r, giay, st, chieu, them) { const n = giay * 2; tr.bao('kuChay', { u: u.ben, x: p.x, z: p.z, r, giay }); tr.themVat({ loai: 'baiLuaK', u: u.ben, x: p.x, z: p.z, r, nguy: r + 0.1, nguyNang: 1, song: giay + 0.02, dat: false, moc: 0.5, buoc(t, v) { if (them) for (const d of t.dichs(u)) if (!(d.vang > 0) && kc(d, v) < r + d.r * 0.5) them(d); if ((v.moc -= DT) > 0) return; v.moc += 0.5; for (const d of t.quetTrung(u, { x: v.x, z: v.z, r }, st / n, { quaCot: true }) || []) t.satThuong(u, d, st / n, 'phep', { chieu, huong: goc(v, d) }); } }); }
