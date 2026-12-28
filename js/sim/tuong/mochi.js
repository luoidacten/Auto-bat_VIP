// MOCHI, kèn kẹo ngọt. Luật theo DOT_14.md mục 6: tướng hỗ trợ, ai đứng cạnh cũng đánh giỏi hơn. Phù thủy là Rắn Bánh Ngọt: đánh vào thân chỉ còn nửa, đánh vào đầu mới đau.
import { DT } from '../data.js';
import { goc, kc, kep, diem, lechGoc } from '../toan.js';
import { hetDa, bac, vung, quat, hen, trongSan, bayToi, truocCot, huongLuot, luotQua, nem, noTron, khuat, baoVung } from '../chieuchung.js';
import { huongThoat, dangRaChieu } from '../maychung.js';
import { thieuNu, themOUe, dayRa, chonBan, HOA } from '../ngoc.js';
const phe = (tr, u) => [u, ...tr.bans(u)].filter(b => b.mau > 0 && !b.trongBung), keoCua = (tr, u) => tr.vat.filter(v => v.loai === 'keoNam' && v.u === u.ben && !v.het);
/** Một viên kẹo rơi cạnh Mochi */
function roiKeo(tr, u) {
  const n = u.nho, ds = keoCua(tr, u); if (ds.length >= 5) ds[0].het = 'tan'; n.keoGoc = (n.keoGoc ?? 0.6) + 2.4; const p = trongSan(tr, diem(u, n.keoGoc, 1.5), 0.45);
  tr.themVat({ loai: 'keoNam', u: u.ben, x: p.x, z: p.z, r: 0.3, song: 8, buoc(t, v) {
    if (v.t < 0.25) return; for (const b of phe(t, u)) if (kc(b, v) < b.r + 0.4) {
      v.het = 'an'; t.hoiMau(b, 25 + 5 * u.cap + (u.n.keoSua ? 0.04 : 0.025) * b.mauMax); t.tangTocDanh(b, 'keoMochi', 0.12, 4); b.nhanh.push({ m: 0.08, t: 4 }); t.bao('moAn', { u: b.ben, x: v.x, z: v.z }); if (b === u && u.dang !== 'pt') { themOUe(t, u, -4); if (u.n.anVungM && ++n.keoAn >= 5) { n.keoAn = 0; n.anVung = true; t.bao('moVung', { u: u.ben }); } } return; }
    for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !d.bat && !(d.cao > 0.4) && kc(d, v) < d.r + 0.3) { v.het = 'vo'; t.bao('moDam', { u: u.ben, x: v.x, z: v.z, no: !!u.n.keoCay }); if (u.n.keoCay) { t.satThuong(u, d, 35 + 7 * u.cap + 0.15 * u.cs.smpt, 'phep', { chieu: 'mon', huong: goc(v, d) }); t.lamCham(d, 0.3, 1.2); } return; }
  } });
}
/** Buff của Khúc Kèn Vui */
function buffKen(tr, u, b) { const c = u.gt.chieu.s1, m = c.buff * (b === u && !u.n.phanMinh ? 0.5 : 1), t = u.n.kenTo ? 5.5 : 4; tr.troLuc(b, 'kenMochi', m, t); if (u.n.nhipDon) tr.tangTocDanh(b, 'kenMochi', 0.15, t); b.kenMochi = tr.t + t; tr.bao('moBuff', { u: b.ben, giay: t }); }
/** Bong bóng ôm một người */
function bongOm(tr, u, b, he) {
  const st = (tr.stChieu(u, 's2') + 0.08 * b.mauMax) * he, k = tr.taoKhien(b, st, 3), v0 = k.v; k.bongMo = true; if (!(v0 > 0)) return; tr.bao('moBong', { u: b.ben, giay: 3 });
  tr.themVat({ loai: 'bongOm', u: u.ben, d: b.ben, x: b.x, z: b.z, r: b.r + 0.45, song: 3, dat: false, buoc(t, v) { v.x = b.x; v.z = b.z; if (b.mau <= 0) return void (v.het = 'tat'); if (!b.khien.includes(k) || k.v <= 0) { v.het = 'vo'; no(t, v); } else b.vungLuc = t.t + 0.05; }, tan(t, v) { if (u.n.voKeo && k.v > 0) { t.hoiMau(b, 0.5 * k.v); k.v = 0; } no(t, v); } });
  const no = (t, v) => { t.bao('moBongVo', { u: b.ben, x: v.x, z: v.z }); for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && kc(d, v) < 2 + d.r) t.day(d, goc(v, d), 1, u); };
}
const banhCua = (tr, u) => tr.vat.find(v => v.loai === 'banhTiec' && v.u === u.ben && !v.het);
/** Bánh Khổng Lồ: bánh kem lăn đi 8 đv */
function lanBanh(tr, u, v, h) { v.het = 'lan'; const i = Math.max(0, u.capC.s4 - 1); tr.bao('moLan', { u: u.ben, x: v.x, z: v.z, huong: h }); tr.banTen(u, { tu: v, loai: 's4', hinh: 'banhKem', huong: h, toc: 9, dai: 8, rong: 1.5, st: [200, 300, 400][i] + 0.7 * u.cs.smpt, loaiST: 'phep', chieu: 's4', xuyen: true, xuyenCot: true, day: 2, cung: true, to: 1.2 }); delete u.lai.s4; }
function vunBanh(tr, u, x, z) { const p = trongSan(tr, { x, z }, 0.4); tr.themVat({ loai: 'vunBanh', u: u.ben, x: p.x, z: p.z, r: 0.3, song: 7, buoc(t, v) { if (u.mau <= 0) return void (v.het = 'tan'); if (v.t < 0.5) return; for (const b of phe(t, u)) if (kc(b, v) < b.r + 0.45) { v.het = 'an'; t.hoiMau(b, (u.n.banhLop ? 0.045 : 0.03) * b.mauMax); t.troLuc(b, 'vunBanh', 0.1, 4); t.bao('moAn', { u: b.ben, x: v.x, z: v.z, banh: true }); return; } } }); }
const nhaRa = (tr, b) => { b.trongBung = null; b.vang = 0; b.choang = 0; b.x0 = b.x; b.z0 = b.z; tr.nhich(b, 0, 0); }, dangQuan = (tr, u) => tr.vat.find(v => v.loai === 'vongRan' && v.u === u.ben && !v.het);
export default thieuNu({
  id: 'mochi', ngoc: 20,
  so: {
    ten: 'Mochi', mau: 0xff9ec8,
    chiso: { mau: [1240, 140], smvl: [50, 2.6], giap: [24, 3.7], khang: [31, 1.8], tocDanh: [0.63, 1.5], tocChay: 3.35, tam: 5.2, mana: [400, 48] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 16 }, noiTai: { ten: 'Kẹo Chia Phần' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'khucKen', ten: 'Khúc Kèn Vui', phim: 'Q', loai: 'phep', hoi: bac(9, 7), mana: 45, tung: 0.2, dai: 7, rong: 0.75, tocDan: 12, cham: 0.25, theoCap: { buff: bac(0.12, 0.24) }, st: bac(45, 125), smpt: 0.3, thu: 0.2 },
      s2: { kieu: 'bongOmM', ten: 'Bong Bóng Ôm', phim: 'E', loai: 'phep', hoi: bac(14, 10), mana: 55, tung: 0.14, xa: 7, st: bac(90, 230), smpt: 0.45, thu: 0.12, di: 0.8, banBe: true },
      s3: { kieu: 'keoNhun', ten: 'Kẹo Dẻo Nhún', phim: 'F', luotDi: true, hoi: bac(13, 10), mana: 45, tung: 0.06, dai: 3.5, thu: 0.06, tuThan: true },
      s4: { kieu: 'tiecBanh', ten: 'Đại Tiệc Bánh Ngọt', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 100, tung: 0.35, r: 4, giay: 5, hoiM: [0.05, 0.06, 0.07], tang: [0.2, 0.3, 0.4], st: [220, 330, 440], smpt: 0.75, thu: 0.25, tuThan: true },
    },
  },
  tn: u => u.n.anVungM ? [{ n: u.nho.anVung ? 5 : u.nho.keoAn || 0, max: 5, mau: '#ff9ec8' }] : [],
  dau(u) { Object.assign(u.nho, { keoLuc: 4, keoAn: 0, anVung: false, bungD: null }); },
  noi: {
    buoc(tr, u) { const n = u.nho; if ((n.keoLuc -= DT) <= 0) { n.keoLuc = 4; roiKeo(tr, u); } },
    dungChieu(tr, u, k) { if (k !== 'p' && k in u.gt.chieu) roiKeo(tr, u); },
    trungDanh(tr, u, d) { if (!u.nho.anVung) return; tr.choang(d, 0.5); tr.bao('moDinh', { u: u.ben, x: d.x, z: d.z }); hen(tr, u, 0.01, () => { u.nho.anVung = false; }); },
  },
  kieu: {
    khucKen(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, h = u.g, rong = u.n.kenTo ? 1.25 : c.rong, st = tr.stChieu(u, 's1'), ma = u.soChieu, x = u.x, z = u.z, s = Math.sin(h), q = Math.cos(h); tr.bao('moKen', { u: u.ben, huong: h, dai: c.dai, rong }); buffKen(tr, u, u);
      tr.themVat({ loai: 'bayKeo', u: u.ben, x, z, g: h, r: rong, song: c.dai / c.tocDan, dat: false, da: 1 << u.ben, buoc(t, v) {
        const l = v.t * c.tocDan; v.x = x + s * l; v.z = z + q * l; const trong = e => { const a = (e.x - x) * s + (e.z - z) * q, n = Math.abs((e.x - x) * q - (e.z - z) * s); return !(v.da & 1 << e.ben) && a > -0.3 && a < l + 0.4 && n < rong + e.r * 0.6; };
        for (const b of phe(t, u)) if (trong(b)) { v.da |= 1 << b.ben; buffKen(t, u, b); } for (const w of t.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && !(v.daVat ??= new Set()).has(w.id) && trong({ x: w.x, z: w.z, r: w.r, ben: 31 })) { v.daVat.add(w.id); t.danhVat(w, st, u); }
        for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && trong(d)) { v.da |= 1 << d.ben; if (t.satThuong(u, d, st, 'phep', { chieu: 's1', huong: h, ma })) { t.lamCham(d, c.cham, 1.2); t.bao('moDinh', { u: u.ben, x: d.x, z: d.z }); } } } }); tr.thuChieu(u, g);
    },
    bongOmM(tr, u, g, y) {
      if (!hetDa(g)) return; const b = chonBan(tr, u, y, g.c.xa), ban = tr.bans(u).length; bongOm(tr, u, b, u.n.bongKep2 && !ban ? 1.25 : 1); if (u.n.bongKep2 && ban) { const e = phe(tr, u).filter(q => q !== b && kc(q, b) < 4 + q.r)[0]; if (e) bongOm(tr, u, e, 0.6); } tr.thuChieu(u, g);
    },
    keoNhun(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) {
        const h = huongLuot(u, y), xa = u.n.batCao ? 4.5 : 3; g.pha = 'nhay'; g.t = 0; g.p = truocCot(tr, u, trongSan(tr, diem(u, h, c.dai))); tr.bao('moNhun', { u: u.ben, x: u.x, z: u.z });
        tr.themVat({ loai: 'demDeo', u: u.ben, x: u.x, z: u.z, r: 2, song: 4, dat: false, da: {}, buoc(t, v) {
          for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !t.mien(d) && !(d.cao > 0.3) && kc(d, v) < v.r + d.r * 0.4) d.cham.push({ m: 0.35, t: 0.05 });
          for (const b of phe(t, u)) { const tr0 = kc(b, v) < v.r; if (v.da[b.ben] === undefined) v.da[b.ben] = b === u || tr0 ? 'trong' : 'ngoai'; if (v.da[b.ben] === 'trong' && !tr0) v.da[b.ben] = 'ngoai'; if (!tr0 || v.da[b.ben] !== 'ngoai' || b.bay || b.bat || b.vang > 0 || b.choang > 0 || b.troi > 0 || (b.gay && b.gay.pha !== 'thu') || Math.hypot(b.vx, b.vz) < 1) continue;
            const a = Math.atan2(b.vx, b.vz), p = truocCot(t, b, trongSan(t, diem(b, a, xa))), k = kc(b, p); if (k < 1.2) continue; v.da[b.ben] = 'roi'; b.bay = null; if (!nem(t, u, b, goc(b, p), k, { giay: 0.36, cao: 1.4 })) continue; t.bao('moBat', { u: b.ben, x: b.x, z: b.z }); if (u.n.batCao) t.troLuc(b, 'batCao', 0.15, 2.4); } } });
      } if (g.pha === 'nhay' && bayToi(tr, u, g, g.p, 0.36, 1.7)) { tr.bao('dapDat', { u: u.ben }); tr.thuChieu(u, g); }
    },
    tiecBanh(tr, u, g) {
      const c = g.c; if (g.pha === 'tung' && !g.bao) { g.bao = true; themOUe(tr, u, 20); u.no = 1.5; tr.bao('moChuong', { u: u.ben, huong: u.g }); } if (!hetDa(g)) return; const i = Math.max(0, u.capC.s4 - 1), giay = c.giay + (u.n.tiecDai ? 2 : 0), st = tr.stChieu(u, 's4'); tr.bao('moTiec', { u: u.ben, x: u.x, z: u.z, r: c.r, giay });
      tr.themVat({ loai: 'banhTiec', u: u.ben, x: u.x, z: u.z, r: c.r, nguy: c.r, nguyNang: 0.35, song: giay, dat: false, moc: 0, buoc(t, v) {
        if (u.mau <= 0) return void (v.het = 'tan'); if (u.n.daTiec) { v.x = u.x; v.z = u.z; } for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !t.mien(d) && kc(d, v) < v.r) d.cham.push({ m: 0.25, t: 0.05 }); if ((v.moc -= DT) > 0) return; v.moc += 0.5;
        for (const b of phe(t, u)) if (kc(b, v) < v.r + b.r * 0.5) { t.hoiMau(b, c.hoiM[i] * 0.5 * b.mauMax * (u.n.tiecDai && b.mau < 0.25 * b.mauMax ? 1.5 : 1), 'chieu'); t.troLuc(b, 'tiecBanh', c.tang[i], 0.55); t.tangTocDanh(b, 'tiecBanh', c.tang[i], 0.55); }
      }, tan(t, v) { if (u.n.banhKhong) { const d = t.dichs(u).filter(q => q.mau > 0).sort((a, b) => kc(a, v) - kc(b, v))[0]; return lanBanh(t, u, v, d ? goc(v, d) : u.g); } t.bao('moTiecNo', { u: u.ben, x: v.x, z: v.z, r: v.r }); noTron(t, u, v.x, v.z, v.r, st, { chieu: 's4' }); } });
      tr.thuChieu(u, g); if (u.n.banhKhong) tr.moLai(u, 's4', giay - 0.1, { kieu: 'lanBanhM', ten: 'Đẩy Bánh', mana: 0, tung: 0.08, thu: 0.1 });
    },
    lanBanhM(tr, u, g) { if (!hetDa(g)) return; const v = banhCua(tr, u); if (v) lanBanh(tr, u, v, u.g); tr.thuChieu(u, g); },
  },
  ai: {
    neKhien: 4, cuLy: o => o.tran.bans(o.u).length ? 5 : 4.8,
    giuXa: o => { const v = banhCua(o.tran, o.u); return v ? { x: v.x, z: v.z, r: 2.6 } : null; },
    toi(o) { const { u, tran, k } = o, v = banhCua(tran, u); if (u.gay) return null; if (v && kc(u, v) > 2.4) return v; if (k < 2.6 && o.sat) return null; let t = null; for (const q of keoCua(tran, u)) if (kc(q, u) < 4 && kc(q, o.d) > 1.8 && (!t || kc(q, u) < kc(t, u))) t = q; return t; },
    chon(o) {
      const { u, d, k, co, tran } = o, bans = tran.bans(u), nguy = b => b.mau < 0.6 * b.mauMax || tran.t - (b.biDanhLuc ?? -9) < 0.8; if (co('s2')) { const e = dangRaChieu(o) && k < 8; if ((e && o.so < 0.7) || (o.sat && k < 2.4 && o.mauU < 0.7) || (o.mauU < 0.45 && o.chamD === false && k < 6 && o.sat) || bans.some(b => kc(b, u) < 7 && nguy(b) && (b.mau < 0.5 * b.mauMax || tran.t - (b.biDanhLuc ?? -9) < 0.8) && o.so < 0.35)) return 's2'; }
      if (co('s3') && o.sat && k < 2.5) { o.y.ngamDat = huongThoat(tran, u, d, 3.5); return 's3'; } if (co('s4') && !u.lai.s4 && !o.rinh && k < 7 && (o.mauU < 0.6 || o.mauD < 0.6 || bans.some(b => kc(b, u) < 4.5 && nguy(b))) && (k < 5.4 || o.ketD || bans.some(b => kc(b, u) < 4))) return 's4';
      if (co('s1')) { const b = bans.find(q => kc(q, u) < 6.5 && kc(q, d) < 5 && !(q.kenMochi > tran.t + 0.8)); if (b && Math.abs(lechGoc(goc(u, b), goc(u, d))) * kc(u, b) < 1.4) return 's1'; if (b && o.so < 0.2) { o.y.ngamDat = goc(u, b); return 's1'; } if (k < 6.8 && (o.nhin || o.so < 0.05)) return 's1'; } return null;
    },
  },
  // ---------- RẮN BÁNH NGỌT ----------
  pt: {
    ten: 'Rắn Bánh Ngọt',
    chieu: {
      s1: { kieu: 'canRan', ten: 'Cắn', phim: 'Q', loai: 'phep', luotDi: true, hoi: [5], tung: 0.26, dai: 4, rong: 0.6, toc: 17, st: bac(85, 230), smpt: 0.5, thu: 0.28, ne: true },
      s2: { kieu: 'cuonTron', ten: 'Cuộn Tròn', phim: 'E', loai: 'phep', hoi: [12], tung: 0.2, r: 3, giay: 2.5, thu: 0.15, tuThan: true, di: 0.8 },
      s3: { kieu: 'phunKem', ten: 'Phun Kem', phim: 'F', loai: 'phep', hoi: [9], tung: 0.3, tam: 5, goc: 55, mu: 1, st: bac(55, 150), smpt: 0.35, khien: bac(60, 160), thu: 0.22 },
      s4: { kieu: 'bungAm', ten: 'Bụng Bánh Ấm', phim: 'R', hoi: [30], tung: 0.18, xa: 3, giay: 2, hoiB: [0.25, 0.32, 0.4], hoiM: [0.18, 0.25, 0.32], bung: [220, 330, 440], bungSmpt: 0.7, thu: 0.15, tuThan: true, liLuc: true },
      p: { kieu: 'lotXac', ten: 'Lột Xác', phim: 'Shift', hoi: [12], tung: 0.03, dai: 3, rong: 0.6, toc: 12, thu: 0.08, tuThan: true, luotDi: true, khiKC: true },
    },
    tieu: (tr, u) => u.n.chiaHet && !tr.bans(u).length ? 0.008 : 0.015,
    matMau(tr, u, mat) { if (u.n.chiaHet) for (const b of tr.bans(u)) if (kc(b, u) < 6) tr.hoiMau(b, mat, 'chieu'); },
    vao(tr, u) { const c = u.gt.chieu; u.cs.tocChay *= 3.7 / 3.35; u.cs.tam = 2.2; u.gt.danh = { tung: 0.2, thu: 0.22, xa: false }; u.nho.vunLuc = 3; if (u.n.canHaiLan) c.s1.luot = 2; if (u.n.cuonRong) c.s2.r = 4; if (u.n.anToanM) c.s4.hoi = [20]; },
    noi: {
      buoc(tr, u) {
        const n = u.nho; if ((n.vunLuc -= DT) <= 0) { n.vunLuc = 3; const p = diem(u, u.g + Math.PI, 1.8); vunBanh(tr, u, p.x, p.z); }
        const B = n.bungD; if (!B) return; const b = B.d; B.t += DT; if (b.mau <= 0 || b.trongBung !== B) { n.bungD = null; return; } b.x = b.x0 = u.x; b.z = b.z0 = u.z; b.vang = 0.1; b.hienV = false; b.choang = 0.1; b.vx = b.vz = 0; if ((B.moc -= DT) <= 0) { B.moc += 0.5; const c = u.gt.chieu.s4; b.trongBung = null; tr.hoiMau(b, c.hoiB[Math.max(0, u.capC.s4 - 1)] / 4 * b.mauMax, 'chieu'); b.trongBung = B; }
        if (B.t < 2) return; n.bungD = null; nhaRa(tr, b); const h = u.nguoi ? u.g : goc(tr.dich(u), u), p = truocCot(tr, b, trongSan(tr, diem(u, h, 5))); b.nhanh.push({ m: 0.3, t: 3 }); nem(tr, u, b, goc(u, p), Math.max(0.6, kc(u, p)), { giay: 0.4, cao: 1.3 }); tr.bao('moNha', { u: u.ben, d: b.ben, x: u.x, z: u.z, huong: h });
      },
      giam(tr, u, tu, { huong }) { if (!tu || huong === undefined) return 1; if (dangQuan(tr, u)) return tr.bans(u).length ? 0.5 : 1; const dau = Math.abs(lechGoc(huong + Math.PI, u.g)) < 1.05; if (!dau) tr.bao('moThan', { u: u.ben, x: u.x, z: u.z }); return dau ? 1 : u.n.vayDuong ? 0.4 : 0.5; },
    },
    kieu: {
      canRan(tr, u, g) {
        const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('moCan', { u: u.ben, huong: u.g }); } if (g.pha !== 'lao') return;
        if (luotQua(tr, u, g, { ...c, dung: true }, d => { const he = (d.cham.length ? 1.25 : 1) * (u.n.rangKeo ? 1.2 : 1); tr.bao('moNgoam', { u: u.ben, x: d.x, z: d.z, huong: u.g, to: he > 1.2 }); if (!tr.gay(u, d, 's1', u.g, he)) return; const p = diem(u, u.g + Math.PI, 1.2); vunBanh(tr, u, p.x, p.z); if (u.n.hamDoi && d.mau > 0 && d.mau < 0.06 * d.mauMax) { tr.satThuong(u, d, d.mau * 3 + 200, 'chuan', { chieu: 's1', huong: u.g }); if (d.mau <= 0) tr.hoiMau(u, 0.1 * u.mauMax); } })) tr.thuChieu(u, g);
      },
      cuonTron(tr, u, g) {
        if (!hetDa(g)) return; const c = g.c, b = tr.bans(u).filter(q => q.mau > 0 && kc(q, u) < 5).sort((a, e) => a.mau / a.mauMax - e.mau / e.mauMax)[0], p = b ? { x: b.x, z: b.z } : { x: u.x, z: u.z }; tr.bao('moQuan', { u: u.ben, x: p.x, z: p.z, r: c.r, giay: c.giay });
        tr.themVat({ loai: 'vongRan', u: u.ben, x: p.x, z: p.z, r: c.r, song: c.giay, dat: false, buoc(t, v) {
          if (u.mau <= 0) return void (v.het = 'tan'); for (const e of phe(t, u)) if (kc(e, v) < v.r) e.cheCho = { m: 0.3, het: t.t + 0.05 }; for (const e of t.dichs(u)) if (!(e.vang > 0) && !t.mien(e) && Math.abs(kc(e, v) - v.r) < e.r + 0.5) e.cham.push({ m: 0.45, t: 0.4 });
          for (const q of t.dan) if ((q.u - u.ben) % 2 && !q.het && !q.cung && kc(q, v) < v.r + 0.25 && Math.hypot(q.x0 - v.x, q.z0 - v.z) >= v.r - 0.3 && q.di > 0.6) { q.het = true; t.bao('phaDan', { u: u.ben, x: q.x, z: q.z, huong: q.huong }); } } }); tr.thuChieu(u, g);
      },
      phunKem(tr, u, g) {
        if (!hetDa(g)) return; const c = g.c, bans = tr.bans(u), he = u.n.kemDay ? 1.3 : 1, i = Math.max(0, (u.capC.s3 || 1) - 1); tr.bao('moPhun', { u: u.ben, huong: u.g, tam: c.tam }); quat(tr, u, g, vung(u, { tam: c.tam, goc: c.goc }), { sau: d => { tr.lamMu(d, c.mu); tr.lamCham(d, 0.2, 0.8); } });
        for (const b of bans.length ? bans.filter(q => q.mau > 0 && !q.trongBung && kc(q, u) < c.tam + q.r && Math.abs(lechGoc(goc(u, q), u.g)) < c.goc * Math.PI / 360 + 0.15) : [u]) { tr.taoKhien(b, (c.khien[i] + 0.3 * u.cs.smpt + 0.05 * b.mauMax) * he, 3).kem = true; tr.bao('moKem', { u: b.ben }); } tr.thuChieu(u, g);      // một mình thì kem phủ lên chính con rắn
      },
      bungAm(tr, u, g, y) {
        const c = g.c, i = Math.max(0, u.capC.s4 - 1); if (hetDa(g)) {
          u.no = 3; const b = tr.bans(u).filter(q => q.mau > 0 && !q.trongBung && !q.bay && !q.bat && !(q.hoaVang > 0) && kc(q, u) < c.xa + q.r).sort((a, e) => a.mau / a.mauMax - e.mau / e.mauMax)[0];
          if (b) { tr.ngat(b, 'nuot'); b.trongBung = u.nho.bungD = { u, d: b, t: 0, moc: 0.5, ban: true }; b.vang = 0.1; b.hienV = false; tr.bao('moNuot', { u: u.ben, d: b.ben, giay: c.giay }); return tr.thuChieu(u, g); } g.pha = 'cuon'; g.t = 0; g.moc = 0.5; g.hoi = c.hoiM[i] / 4; tr.bao('moCuon', { u: u.ben, giay: c.giay });
        } if (g.pha !== 'cuon') return; khuat(u); if (g.t >= g.moc && g.moc <= c.giay) { g.moc += 0.5; tr.hoiMau(u, g.hoi * u.mauMax, 'chieu'); } if (g.t < c.giay) return; u.vang = 0; tr.bao('moBung', { u: u.ben, x: u.x, z: u.z }); for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && kc(d, u) < 3 + d.r) { tr.satThuong(u, d, c.bung[i] + c.bungSmpt * u.cs.smpt, 'phep', { chieu: 's4', huong: goc(u, d) }); tr.day(d, goc(u, d), 2, u); } tr.thuChieu(u, g);
      },
      lotXac(tr, u, g, y) {
        const c = g.c; if (hetDa(g)) {
          const h = huongLuot(u, y), g0 = u.g, p = trongSan(tr, diem(u, g0 + Math.PI, 0.4), 0.4); tr.giaiKC(u); u.mienST = Math.max(u.mienST, 0.5); g.pha = 'truon'; g.t = 0; u.g = h; tr.bao('moLot', { u: u.ben, x: p.x, z: p.z, huong: g0 });
          const v = tr.themVat({ loai: 'xacRan', u: u.ben, x: p.x, z: p.z, g: g0, r: 0.4, song: 2, dat: false, can: { x: p.x, z: p.z, dx: Math.sin(g0), dz: Math.cos(g0), nua: 2.5, day: 0.35, cua: u.ben } }); dayRa(tr, v);
        } if (g.pha === 'truon' && luotQua(tr, u, g, c, () => {})) tr.thuChieu(u, g);
      },
    },
    ai: { cuLy: o => o.u.hoi.s1 < 0.6 ? 2.6 : 1.7, chon(o) {
      const { u, d, k, co, mep, tran } = o, bans = tran.bans(u); if (u.nho.bungD) return null; if (co('s4') && (bans.length ? bans.some(b => !b.trongBung && kc(b, u) < 3.2 && b.mau < 0.35 * b.mauMax) : o.mauU < 0.3 && k < 6)) return 's4'; if (co('p') && ((u.choang > 0.4 && o.mauU < 0.7) || (o.sat && k < 2 && o.mauU < 0.25))) { o.y.ngamDat = huongThoat(tran, u, d, 3); return 'p'; }
      if (co('s2') && (bans.some(b => kc(b, u) < 4.5 && b.mau < 0.75 * b.mauMax) || (!bans.length && k < 3.8))) return 's2'; if (co('s3') && mep < 4.4 && o.nhin) return 's3'; if (co('s1') && mep < 3.7 && o.nhin && (o.chamD || o.d.mu > 0 || o.so < 0.3)) return 's1'; return null; } },
  },
  nhanh: {
    3: [{ id: 'kenTo', ten: 'Kèn To', mota: 'Khúc Kèn rộng 2,5 đv, buff kéo dài 5,5s' }, { id: 'keoSua', ten: 'Kẹo Sữa', mota: 'Kẹo hồi thêm 1,5% máu tối đa' }, { id: 'phanMinh', ten: 'Phần Của Mình', mota: 'Mochi tự nhận đủ buff Khúc Kèn' }],
    6: [{ id: 'nhipDon', ten: 'Nhịp Dồn', mota: 'Người đang có buff Khúc Kèn còn +15% tốc đánh' }, { id: 'bongKep2', ten: 'Bong Bóng Kép', mota: 'Bong Bóng bọc thêm một người nữa trong 4 đv, 60%. Đánh một mình: khiên +25%' }, { id: 'keoCay', ten: 'Kẹo Cay', mota: 'Địch giẫm kẹo: 35 +7/cấp +15% SMPT, chậm 30%' }],
    9: [{ id: 'batCao', ten: 'Bật Cao', mota: 'Đệm dẻo bật xa 4,5 đv, đáp xuống +15% sát thương 2s' }, { id: 'voKeo', ten: 'Vỏ Kẹo', mota: 'Bong bóng còn nguyên lúc hết giờ thì phần khiên còn lại thành 50% máu hồi' }, { id: 'anVungM', ten: 'Ăn Vụng', mota: 'Cứ nhặt 5 kẹo: đòn thường kế +100% Đòn Phép, choáng 0,5s' }],
    12: [{ id: 'daTiec', ten: 'Dạ Tiệc Âm Nhạc', mota: 'Đại Tiệc di chuyển theo Mochi' }, { id: 'tiecDai', ten: 'Tiệc Không Tàn', mota: 'Đại Tiệc dài 7s; ai trong vùng dưới 25% máu được hồi gấp rưỡi' }, { id: 'banhKhong', ten: 'Bánh Khổng Lồ', mota: 'Hết tiệc bánh lăn đi 8 đv: 200/300/400 +70% SMPT, đẩy 2 đv. Bấm lại để đẩy bánh sớm theo hướng ngắm' }],
  },
  cayPT: {
    6: [{ id: 'vayDuong', ten: 'Vảy Đường', mota: 'Thân chỉ nhận 40% sát thương' }, { id: 'banhLop', ten: 'Bánh Nhiều Lớp', mota: 'Miếng bánh hồi 4,5%' }, { id: 'rangKeo', ten: 'Răng Kẹo', mota: 'Cắn +20% sát thương' }],
    9: [{ id: 'cuonRong', ten: 'Cuộn Rộng', mota: 'Cuộn Tròn vòng 4 đv' }, { id: 'kemDay', ten: 'Kem Đầy', mota: 'Phun Kem khiên +30%' }, { id: 'canHaiLan', ten: 'Cắn Hai Lần', mota: 'Cắn có 2 lượt' }],
    12: [{ id: 'anToanM', ten: 'Ở Trong Này An Toàn', mota: 'Bụng Bánh Ấm hồi 20s' }, { id: 'chiaHet', ten: 'Chia Hết Cho Bạn', mota: 'Máu rắn tự mất được hồi lại cho đồng minh trong 6 đv. Đánh một mình: tự mất máu còn 0,8%' }, { id: 'hamDoi', ten: 'Hàm Đói', mota: 'Cắn kết liễu kẻ dưới 6% máu, hồi 10% máu' }],
  },
  /** Một mình: cột Một Mình Vẫn Ngọt. Võ Đài: Nhạc Trưởng khi bạn là người gây sát thương, Vú Em khi bạn đỡ đòn */
  chonNhanh: (c, { vd, rnd, ban }) => rnd() < 0.2 ? undefined : c > 12 ? (vd ? 0 : c === 112 ? 1 : 2) : !vd ? 2 : ban?.do ? 1 : 0,
  lenh: { ten: 'Bọc lại!', hinh: '🫧', chieu: 's2', mota: 'Dùng Bong Bóng Ôm ngay' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [2, 0], 6: [2, 1], 9: [2, 1], 12: [2, 1], 106: [0, 2], 109: [0, 2], 112: [1, 0] } },
});
