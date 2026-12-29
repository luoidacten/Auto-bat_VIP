// ARTHUR, Vị Vua Được Chọn. Luật theo DOT_17.md mục 2.
// Excalibur cắm trong tảng đá giữa sân (vật `daKiemA`). Đủ 100 Xứng Đáng (u.nho.xdA) thì tới rút (phím chiêu phụ). Cầm kiếm: u.nho.kiemA, bốn chiêu đổi sang bản Excalibur, mỗi đòn tự chọn loại sát thương địch chống kém hơn.
import { DT } from '../data.js';
import { goc, kc, diem, hyp, xaDoan } from '../toan.js';
import { hetDa, bac, luotQua, nguyDoan } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
import { gayKC } from '../naodoi.js';
const DU = 100, laTuong = d => !!d.nho && !!d.cs, hang = (u, k) => Math.max(0, u.capC[k] - 1);
/** Hai bộ chiêu dùng chung giờ hồi, đổi khi cầm hay trả kiếm */
const THUONG = { s1: { kieu: 'kiemHiepSiA', ten: 'Kiếm Hiệp Sĩ' }, s2: { kieu: 'banTronA', ten: 'Bàn Tròn' }, s3: { kieu: 'buocToiA', ten: 'Bước Tới' }, s4: { kieu: 'dapLoiA', ten: 'Đáp Lời Ta', tung: 0.4, thu: 0.15, di: 0.5, tuThan: true, dai: 0, rong: 0, st: [150, 225, 300], smvl: 0.5 } };
const VUA = { s1: { kieu: 'kiemQuangA', ten: 'Kiếm Quang' }, s2: { kieu: 'muoiHaiGheA', ten: 'Mười Hai Ghế' }, s3: { kieu: 'vuongDaoA', ten: 'Vương Đạo' }, s4: { kieu: 'phanQuyetKA', ten: 'Phán Quyết Của Vua', tung: 1, thu: 0.4, di: 0, tuThan: false, dai: 10, rong: 1.2, st: [600, 900, 1200], smvl: 1.7 } };
const nho = u => { const n = u.nho; if (n.xdA === undefined) Object.assign(n, { xdA: 0, kiemA: false, kiemHet: 0, goiA: false, bayA: false, pqA: false, voA: 0, biA: 0, biAT: 0, daA: null, cuuA: {} }); return n; };
const daCua = (tr, u) => tr.vat.find(v => v.loai === 'daKiemA' && v.u === u.ben && !v.het) || null;
/** Chỗ trống gần giữa sân nhất, đứng quanh được. Lệch theo chiều dọc để hai bên trái phải xa đá như nhau */
const DOC = [0, 180], VONG_DA = [0, 180, 20, 200, 40, 220, 60, 240, 90, 270];
function choDa(tr) {
  const s = tr.san, trong = (p, H) => s.cot.every(c => c.w?.xoay || kc(c, p) > c.r + H) && (s.tuong || []).every(w => w.vo || (w.xoay ? kc(w, p) > w.nua + 1.1 : xaDoan(p, w.x - w.dx * w.nua, w.z - w.dz * w.nua, w.x + w.dx * w.nua, w.z + w.dz * w.nua) > w.day + H)) && (s.phu || []).every(([x, z]) => hyp(x - p.x, z - p.z) > 1.35) && tr.vat.every(v => v.loai !== 'daKiemA' || kc(v, p) > 2) && (!s.an || hyp((s.an.x ?? s.an[0]) - p.x, (s.an.z ?? s.an[1]) - p.z) > 1.8);
  for (const [H, G] of [[1.35, DOC], [1.05, DOC], [1.05, VONG_DA]]) for (let i = 0; i < 22; i++) for (const g of i ? G : [0]) { const p = { x: Math.sin(g * Math.PI / 180) * i * 0.25, z: Math.cos(g * Math.PI / 180) * i * 0.25 }; if (Math.abs(p.z) < s.h / 2 - 1.5 && trong(p, H)) return p; } return { x: 0, z: 0 };
}
/** Loại sát thương mà d chống kém hơn, sau xuyên giáp, xuyên phép. d có lớp chặn riêng một loại thì chọn loại kia */
function loaiKem(tr, u, d) {
  if (!u.nho.kiemA || !laTuong(d)) return 'vl'; const them = tr.thuThem(d), c = u.cs, g = Math.max(0, (d.cs.giap + them) * (1 - 0.04 * (d.giamGiap?.n || 0)) * tr.beThu(d, 'giap') * (1 - c.xuyenGiap) - c.xuyenGiapSo), k = Math.max(0, (d.cs.khang + them) * tr.beThu(d, 'khang') * (1 - c.xuyenPhep) - c.xuyenPhepSo), chan = l => d.khien.some(q => q.loai === l && q.v > 0) ? 1e4 : 0;
  return k + chan('phep') < g + chan('vl') ? 'phep' : 'vl';
}
function xung(tr, u, v) { const n = nho(u); if (n.kiemA || n.xdA >= DU || u.khach) return; n.xdA = Math.min(DU, n.xdA + v); if (n.xdA >= DU) tr.bao('arDu', { u: u.ben }); }
/** Bạn đang yếu máu bị d đánh mà mình trúng d: +15 */
function cuuBan(tr, u, d) { if (!tr.doi2) return; const n = nho(u); for (const b of tr.bans(u)) if (b !== u && b.mau > 0 && b.mau < 0.4 * b.mauMax && kc(b, u) < 5 && tr.t - (b.biTu?.[d.ben] ?? -9) < 2 && !(n.cuuA[b.ben] > tr.t)) { n.cuuA[b.ben] = tr.t + 2; xung(tr, u, 15); } }
/** Một đòn chiêu: tự chọn loại sát thương, cộng Xứng Đáng một lần cho mỗi người mỗi lần bấm */
function danhA(tr, u, g, d, st, k, huong) {
  const ca = tr.satThuong(u, d, st, loaiKem(tr, u, d), { chieu: k, huong }); if (ca && laTuong(d) && !((g.xdDa || 0) & 1 << d.ben)) { g.xdDa = (g.xdDa || 0) | 1 << d.ben; xung(tr, u, 12); cuuBan(tr, u, d); } return ca;
}
const dungChieuA = (u, B) => { for (const k in B) if (u.gt.chieu[k]) u.gt.chieu[k] = { ...u.gt.chieu[k], ...B[k] }; };
/** Kiếm vào tay. giay: cầm được bao lâu; goi: gọi bằng chiêu cuối nên hết giờ thì phải trả */
function camKiem(tr, u, { giay = Infinity, goi = false } = {}) { const n = nho(u); if (n.kiemA) return; Object.assign(n, { kiemA: true, bayA: false, kiemHet: tr.t + giay, goiA: goi, tuA: false }); u.cs.tam += 0.5; dungChieuA(u, VUA); { const c = u.cs, D = n.csA = { smvl: 0.12 * c.smvl, giap: 10 + u.cap, khang: 10 + u.cap, tocDanh: 0.12 * c.tocDanh, tocChay: 0.15 }; for (const k in D) c[k] += D[k]; tr.taoKhien(u, (80 + 12 * u.cap + 0.08 * u.mauMax) * (goi ? 0.6 : 1), 5); } if (goi) tr.moLai(u, 's4', giay, { ...u.gt.chieu.s4 }); tr.bao('arCam', { u: u.ben, x: u.x, z: u.z, goi }); }
function traKiem(tr, u) { const n = nho(u); if (!n.kiemA) return; const da = daCua(tr, u); n.kiemA = n.goiA = false; u.cs.tam -= 0.5; for (const k in n.csA || {}) u.cs[k] -= n.csA[k]; n.csA = null; dungChieuA(u, THUONG); delete u.lai.s4; tr.bao('arTra', { u: u.ben, x: u.x, z: u.z, x1: da?.x ?? 0, z1: da?.z ?? 0 }); }
/** Kiếm tự bay từ đá về tay, xuyên qua mọi thứ */
function goiKiem(tr, u, st, o) {
  const n = nho(u), da = daCua(tr, u) || { x: 0, z: 0 }, g = { xdDa: 0 }, da2 = new Set(); n.bayA = true; tr.bao('arGoi', { u: u.ben, x: da.x, z: da.z });
  if (st) nguyDoan(tr, u, [da.x, da.z, u.x, u.z], 0.7, kc(u, da) / 16, 1.5);
  tr.themVat({ loai: 'kiemBayA', u: u.ben, x: da.x, z: da.z, r: 0.3, g: goc(da, u), song: 6, dat: false, buoc(t, v) {
    if (u.mau <= 0) { v.het = 'tat'; n.bayA = false; return; } const k = kc(v, u), s = Math.min(k, 16 * DT), x = v.x, z = v.z; v.g = goc(v, u); v.x += Math.sin(v.g) * s; v.z += Math.cos(v.g) * s;
    if (st) for (const d of t.dichs(u)) if (!da2.has(d) && !(d.vang > 0) && xaDoan(d, x, z, v.x, v.z) < d.r + 0.35) { da2.add(d); danhA(t, u, g, d, st, 's4', v.g); }
    if (k - s < 0.35) { v.het = 'toi'; camKiem(t, u, o); }
  } });
}
/** Vung nửa vòng, trả về những ai trúng */
function nuaVong(tr, u, g) {
  const c = g.c, r = c.vung, st = tr.stChieu(u, 's1'), ds = []; for (const d of tr.quetTrung(u, { x: u.x, z: u.z, g: u.g, tam: r, goc: 180 }, st) || []) if (danhA(tr, u, g, d, st, 's1', goc(u, d))) ds.push(d);
  tr.tangTocDanh(u, 'kiemA', 1, 2); u.hoi.danh = Math.min(u.hoi.danh, 0.12); u.nho.nhanhA = true; tr.bao('arChem', { u: u.ben, huong: u.g, r, vua: !!u.nho.kiemA }); return ds;
}
function moBan(tr, u, g, vua) {
  const i = hang(u, 's2'), R = g.c.vungXa, giam = 0.12 + 0.02 * i, da = new Set(), B = [u, ...tr.bans(u).filter(b => b !== u)], g2 = { xdDa: 0 };
  tr.themVat({ loai: 'banTronA', u: u.ben, x: u.x, z: u.z, r: R, vua, song: u.n.gheTrong ? 6.5 : 5, dat: false, theo: !!u.n.cungBan, buoc(t, v) {
    if (v.theo && u.mau > 0) { v.x = u.x; v.z = u.z; }
    for (const b of B) if (b.mau > 0 && kc(b, v) <= R) { if (!(b.cheCho?.het > t.t) || b.cheCho.m <= giam) b.cheCho = { m: giam, het: t.t + 2.5 * DT }; if (u.n.loiThe && !da.has(b)) { da.add(b); t.taoKhien(b, 60 + 10 * u.cap, 3); } }
    for (const d of t.dichs(u)) if (kc(d, v) <= R) { d.banTron = t.t + 2.5 * DT; t.giamTaoKhien(d, 0.4, 0.1); }
  } });
  tr.bao('arBan', { u: u.ben, x: u.x, z: u.z, r: R, vua }); if (!vua) return;
  const st = VS2.st[i] + VS2.smvl * u.cs.smvl; for (const d of tr.quetTrung(u, { x: u.x, z: u.z, r: R }, st, { quaCot: true }) || []) if (danhA(tr, u, g2, d, st, 's2', goc(d, u))) tr.lamCham(d, 0.35, 1);
}
const VS2 = { st: bac(70, 190), smvl: 0.5 };
const coDa = (tr, u) => { const n = nho(u), v = daCua(tr, u); return !n.kiemA && !n.bayA && n.xdA >= DU && v && kc(u, v) <= 1.5 ? v : null; };
/** Đang nắm chuôi kiếm. Bị khống chế, bị đẩy thì cả chiêu bị ngắt nên phải rút lại từ đầu */
function rut(tr, u, g) { const v = coDa(tr, u); if (!v) return tr.thuChieu(u, g); u.g = goc(u, v); if (g.t < g.canA) return; camKiem(tr, u); tr.bao('arRutXong', { u: u.ben, x: v.x, z: v.z }); tr.thuChieu(u, g); }
function batRut(tr, u, g, giay) { g.pha = 'rut'; g.t = 0; g.canA = giay; tr.bao('arRut', { u: u.ben, giay }); }

export default {
  id: 'arthur',
  tap: [{ ten: 'Đủ 100 Xứng Đáng', hinh: '👑', lam: (tr, u) => { if (!nho(u).kiemA) xung(tr, u, DU); } }, { ten: 'Cầm Excalibur', hinh: '🗡️', lam: (tr, u) => camKiem(tr, u), dang: u => !!u.nho.kiemA }, { ten: 'Trả kiếm về đá', hinh: '🪨', lam: (tr, u) => { traKiem(tr, u); u.nho.xdA = 0; } }],
  so: {
    ten: 'Arthur', mau: 0x2f5fc4, mauChu: '#7fa8ff',
    chiso: { mau: [1530, 172], smvl: [62, 3.5], giap: [31, 3.9], khang: [32, 1.8], tocDanh: [0.66, 2.5], tocChay: 3.45, tam: 2, mana: [330, 40] },
    danh: { tung: 0.24, thu: 0.26 }, noiTai: { ten: 'Thanh Kiếm Trong Đá' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { ...THUONG.s1, phim: 'Q', hoi: bac(7, 5), mana: 30, tung: 0.2, thu: 0.16, di: 0.4, vung: 2.6, st: bac(55, 150), smvl: 0.6 },
      s2: { ...THUONG.s2, phim: 'E', hoi: bac(15, 11), mana: 45, tung: 0.2, thu: 0.12, di: 0.5, vungXa: 3.5, tuThan: true, st: bac(0, 0) },
      s3: { ...THUONG.s3, phim: 'F', luotDi: true, hoi: bac(14, 10), mana: 40, tung: 0.1, thu: 0.12, dai: 4.5, st: bac(50, 140), smvl: 0.45, choang: 0.6 },
      s4: { ...THUONG.s4, phim: 'R', hoi: [115, 100, 85], mana: 100 },
      p: { kieu: 'rutKiemA', ten: 'Rút Kiếm', phim: 'Shift', hoi: [0.5], mana: 0, tung: 0.01, thu: 0.05, tuThan: true, di: 0 },
    },
  },
  tn(u) { const n = u.nho, s = n.xdA || 0; return [n.kiemA ? { chu: '⚔', mau: '#e3b23c' } : { chu: s >= DU ? '✦' : String(Math.floor(s)), mau: s >= DU ? '#e3b23c' : '#2f5fc4' }]; },
  dauMinh(tr, u) { const n = u.nho; if (n.xdA === undefined || u.khach) return []; return n.kiemA ? (Number.isFinite(n.kiemHet) ? [{ hinh: 'xdA', p: Math.max(0, Math.min(1, (n.kiemHet - tr.t) / 12)), vua: true }] : []) : [{ hinh: 'xdA', p: n.xdA / DU }]; },
  duoc(tr, u, k) { return k === 'p' ? !!coDa(tr, u) : k !== 's4' || !nho(u).bayA; },
  dau(u) { const n = nho(u); if (u.n.dongMau) n.xdA = 25; if (u.n.maiKiem) u.gt.chieu.s1.vung = 3; },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (n.xdA === undefined) return; if (!n.daA && !u.khach) { n.daA = true; const p = choDa(tr); tr.themVat({ loai: 'daKiemA', u: u.ben, x: p.x, z: p.z, r: 0.5, song: 1e6, dat: false, can: { x: p.x, z: p.z, r: 0.5, khongDap: true } }); }
      if (n.pqA && u.gay?.c?.kieu !== 'phanQuyetKA') { n.pqA = false; u.hoi.s4 *= 0.5; tr.bao('arHuy', { u: u.ben }); }
      if (n.kiemA && tr.t >= n.kiemHet && !n.pqA) { if (n.goiA && n.xdA >= DU) { n.goiA = false; n.kiemHet = Infinity; } else { if (n.goiA) u.hoi.s4 = Math.max(0, u.hoi.s4 - 0.3 * tr.hoiCua(u, 's4')); if (n.tuA) n.xdA = 0; traKiem(tr, u); } }
      if (u.n.vuaMotNgay && n.xdA >= DU && !n.kiemA && !n.bayA) { n.xdA = 0; goiKiem(tr, u, 0, { giay: 14 }); }
      for (const o in u.dots) if (u.dots[o]?.t > 2) u.dots[o].t = 2;                         // Vỏ Kiếm Avalon: chảy máu, cháy, độc không quá 2 giây
      if (!n.voDung && u.mau < 0.35 * u.mauMax) { n.voDung = true; n.voA = 4; tr.bao('arAvalon', { u: u.ben }); if (u.n.avalonA) tr.giaiKC(u); } if (n.voA > 0) { n.voA -= DT; tr.hoiMau(u, (u.n.avalonA ? 0.2 : 0.12) * u.mauMax * DT / 4, 'chieu'); }
      if (u.n.khongLui && hyp(u.vx, u.vz) > 0.4) { const d = tr.dich(u); if (d.mau > 0 && (u.vx * (d.x - u.x) + u.vz * (d.z - u.z)) / (hyp(u.vx, u.vz) * (kc(u, d) || 1)) > 0.4) u.nhanh.push({ m: 0.1, t: 1.5 * DT }); }
    },
    danh(tr, u, d, o) { const n = u.nho; if (n.nhanhA) { n.nhanhA = false; delete u.nhanhDanh.kiemA; } if (!n.kiemA) return; o.st += 10 + 2 * u.cap + 0.2 * u.cs.smvl; o.loai = loaiKem(tr, u, d); },
    trungDanh(tr, u, d, ca) { if (!laTuong(d) || u.nho.xdA === undefined) return; xung(tr, u, 6); cuuBan(tr, u, d); if (u.n.anhSangHo && u.nho.kiemA) tr.hoiMau(u, 0.1 * ca); },
    biTrung(tr, u, tu, ca, chieu) { const n = u.nho; if (n.xdA === undefined || !tu || !laTuong(tu) || (chieu !== 'danh' && !(chieu in tu.gt.chieu))) return; if (tr.t > n.biAT) { n.biAT = tr.t + 1; n.biA = 0; } const v = Math.min(4, 12 - n.biA); if (v > 0) { n.biA += v; xung(tr, u, v); } },
    giam: (tr, u) => u.nho.pqA ? 0.7 : 1,
  },
  kieu: {
    kiemHiepSiA(tr, u, g) { if (!hetDa(g)) return; nuaVong(tr, u, g); tr.thuChieu(u, g); },
    kiemQuangA(tr, u, g) {
      if (!hetDa(g)) return; const trung = new Set(nuaVong(tr, u, g)), st = tr.stChieu(u, 's1'), h = u.g; if (u.n.kiemGoiChu && [...trung].some(laTuong)) { g.goiA = true; tr.bot(u, 's3', 1); }
      tr.banTen(u, { loai: 'songA', hinh: 'songKiemA', huong: h, toc: 15, dai: g.c.vung + 6, rong: 0.8, st: 0, stVat: 0.6 * st, xuyen: true, chieu: 's1', khiTrung(t, q, d) { if (danhA(t, u, g, d, st * (trung.has(d) ? 0.3 : 0.6), 's1', h) && u.n.kiemGoiChu && laTuong(d) && !g.goiA) { g.goiA = true; t.bot(u, 's3', 1); } } });
      nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(h) * (g.c.vung + 6), u.z + Math.cos(h) * (g.c.vung + 6)], 0.8, 0.5, 1.2); tr.thuChieu(u, g);
    },
    banTronA(tr, u, g) { if (!hetDa(g)) return; moBan(tr, u, g, false); tr.thuChieu(u, g); },
    muoiHaiGheA(tr, u, g) { if (!hetDa(g)) return; moBan(tr, u, g, true); tr.thuChieu(u, g); },
    buocToiA(tr, u, g) {
      if (g.pha === 'rut') return rut(tr, u, g); if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.trungNguoi ??= 0; tr.bao('arLao', { u: u.ben, huong: u.g }); }
      if (g.pha === 'lao' && luotQua(tr, u, g, { dai: g.c.dai, toc: 17, rong: 0.5, dung: true }, d => { if (danhA(tr, u, g, d, tr.stChieu(u, 's3'), 's3', u.g)) { tr.choang(d, g.c.choang); tr.bao('arHuc', { u: u.ben, d: d.ben, x: d.x, z: d.z }); } })) { if (coDa(tr, u)) return batRut(tr, u, g, 0.4); tr.thuChieu(u, g); }
    },
    vuongDaoA(tr, u, g) {
      if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.trungNguoi ??= 0; g.tuA = { x: u.x, z: u.z }; tr.bao('arLao', { u: u.ben, huong: u.g, vua: true }); }
      if (g.pha !== 'lao' || !luotQua(tr, u, g, { dai: g.c.dai, toc: 19, rong: 0.6 }, d => { if (danhA(tr, u, g, d, tr.stChieu(u, 's3'), 's3', u.g)) { tr.choang(d, g.c.choang); tr.bao('arHuc', { u: u.ben, d: d.ben, x: d.x, z: d.z }); } })) return;
      const D = [g.tuA.x, g.tuA.z, u.x, u.z], B = [u, ...tr.bans(u).filter(b => b !== u)]; if (hyp(D[0] - D[2], D[1] - D[3]) > 0.5) tr.themVat({ loai: 'vetVuongA', u: u.ben, x: (D[0] + D[2]) / 2, z: (D[1] + D[3]) / 2, doan: D, song: 3, dat: false, buoc(t) { for (const b of B) if (b.mau > 0 && xaDoan(b, ...D) < 1) b.nhanh.push({ m: 0.25, t: 1.5 * DT }); } }); tr.thuChieu(u, g);
    },
    rutKiemA(tr, u, g) { if (g.pha === 'rut') return rut(tr, u, g); if (hetDa(g)) coDa(tr, u) ? batRut(tr, u, g, 1) : tr.thuChieu(u, g); },
    /** Bước 1: gọi kiếm về tay, trong 12 giây được chém */
    dapLoiA(tr, u, g) { if (!g.goiA) { g.goiA = true; const da = daCua(tr, u); tr.bao('arGio', { u: u.ben, x: da?.x ?? 0, z: da?.z ?? 0, giay: g.c.tung }); } if (!hetDa(g)) return; goiKiem(tr, u, tr.stChieu(u, 's4'), { giay: 12, goi: true }); tr.thuChieu(u, g); },
    /** Bước 2: đứng yên tụ 1 giây rồi bổ xuống */
    phanQuyetKA(tr, u, g, y, d) {
      const n = nho(u), c = g.c, L = c.dai, dai = () => [u.x, u.z, u.x + Math.sin(u.g) * L, u.z + Math.cos(u.g) * L];
      if (!g.batA) { g.batA = true; n.pqA = true; tr.bao('arTu', { u: u.ben, giay: c.tung, dai: L, rong: c.rong }); nguyDoan(tr, u, dai(), c.rong, c.tung - 0.3, 2.2); }
      if (g.pha === 'tung' && g.t < c.tung - 0.3) { if (y.ngam !== undefined) u.g = y.ngam; else if (!u.nguoi && d.mau > 0) u.g = goc(u, d); } else if (!g.khoaA) { g.khoaA = true; nguyDoan(tr, u, dai(), c.rong, 0.3, 2.6); tr.bao('arKhoa', { u: u.ben, huong: u.g }); }
      if (!hetDa(g)) return; const st = tr.stChieu(u, 's4'); let trung = false; for (const e of tr.quetTrung(u, { x: u.x, z: u.z, g: u.g, dai: L, rong: c.rong }, st, { quaCot: true }) || []) if (danhA(tr, u, g, e, st, 's4', u.g) && laTuong(e)) trung = true;
      n.pqA = false; n.xdA = 0; tr.bao('arChemVua', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: L, rong: c.rong, trung }); if (trung && u.n.hiepSiBan) for (const b of [u, ...tr.bans(u).filter(b => b !== u)]) if (b.mau > 0) tr.troLuc(b, 'hiepSiA', 0.2, 5);
      if (u.n.haiNhatVua) { n.goiA = false; n.kiemHet = tr.t + 5; delete u.lai.s4; } else traKiem(tr, u); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'maiKiem', ten: 'Mài Kiếm', mota: 'Kiếm Hiệp Sĩ, Kiếm Quang rộng 3 đv thay vì 2.6' }, { id: 'gheTrong', ten: 'Ghế Trống', mota: 'Bàn Tròn kéo dài 6.5s' }, { id: 'dongMau', ten: 'Dòng Máu', mota: 'Đầu hiệp có sẵn 25 Xứng Đáng' }],
    6: [{ id: 'anhSangHo', ten: 'Ánh Sáng Hồ', mota: 'Đòn thường bằng Excalibur hồi máu 10% sát thương' }, { id: 'loiThe', ten: 'Lời Thề', mota: 'Vào Bàn Tròn thì nhận giáp ảo 60 +10/cấp trong 3s', motaVD: 'Bạn và đồng đội vào Bàn Tròn thì nhận giáp ảo 60 +10/cấp trong 3s' }, { id: 'khongLui', ten: 'Không Lùi', mota: 'Đi về phía địch gần nhất nhanh hơn 10%' }],
    9: [{ id: 'kiemGoiChu', ten: 'Kiếm Gọi Chủ', mota: 'Cầm Excalibur, Kiếm Quang trúng tướng giảm 1s hồi Vương Đạo' }, { id: 'cungBan', ten: 'Cùng Bàn', mota: 'Bàn Tròn đi theo Arthur' }, { id: 'avalonA', ten: 'Avalon', mota: 'Vỏ Kiếm hồi 20% máu và xóa khống chế' }],
    12: [{ id: 'haiNhatVua', ten: 'Hai Nhát Vua', mota: 'Phán Quyết xong vẫn giữ kiếm thêm 5s' }, { id: 'hiepSiBan', ten: 'Hiệp Sĩ Bàn Tròn', mota: 'Phán Quyết trúng thì +20% sát thương trong 5s', motaVD: 'Phán Quyết trúng thì cả đội +20% sát thương trong 5s' }, { id: 'vuaMotNgay', ten: 'Vua Một Ngày', mota: 'Đủ 100 Xứng Đáng thì kiếm tự về tay, không cần tảng đá, nhưng chỉ cầm 14s' }],
  },
  lenh: { ten: 'Giành lấy kiếm!', hinh: '🗡️', chieu: 's4', mota: 'Gọi Excalibur về tay, hoặc đang cầm thì chém Phán Quyết' },
  may: { loi: ['canBang', 'laoVao'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1, 2], 6: [0, 1, 2], 9: [0, 1, 2], 12: [0, 1, 2] } },
  /** Gặp Arthur: thấy đang rút kiếm hay đang tụ Phán Quyết thì ném ngay chiêu khống chế; sắp đủ 100 thì đánh ở xa giữa sân */
  gap(tran, u, d, m, y, di) {
    const n = d.nho; if (n.xdA === undefined || u.gay || m.bo) return; const rutK = d.gay?.pha === 'rut', k = kc(u, d);
    if (rutK || n.pqA) { for (const q of ['s1', 's2', 's3', 'p']) { const c = u.gt.chieu[q]; if (c && gayKC(u, q, 1) && tran.dungDuoc(u, q) && k < (c.dai || c.xa || c.vung || 2.4)) { y.chieu = q; y.ngam = goc(u, d); y.xa = k; return; } } return; }
    const v = !n.kiemA && n.xdA > 55 && daCua(tran, d); if (v && !u.gt.danh.canChien && u.cs.tam > 3.5 && kc(d, v) < 4 && k > 3) di(tran, u, d, m, { cuLy: Math.min(8, u.cs.tam + 1), vong: m.vong });
  },
  nghi: nghiChung({
    cuLy: o => o.u.nho.kiemA ? 1.7 : 1.35, quaKhien: true,
    /** Từ 60 Xứng Đáng thì kéo trận về giữa sân, đủ 100 mà rảnh tay thì đi thẳng tới đá */
    toi(o) {
      const { u, d, tran, k } = o, n = u.nho, v = !n.kiemA && daCua(tran, u); if (!v || n.bayA || u.gay) return null; const q = kc(u, v);
      if (n.xdA >= DU) { if (q > 1.3 && (k > 3.2 || d.choang > 0.5 || kc(d, v) > q + 0.5 || !o.co('s3'))) return diem(v, goc(v, u), 1.1); return null; } if (n.xdA >= 60 && q > 4 && k > 1.8) return diem(v, goc(v, u), 2.5); return null;
    },
    chon(o) {
      const { u, d, k, mep, co, lai, mauU, mauD, tran, y } = o, n = u.nho, v = daCua(tran, u), q = v ? kc(u, v) : 99, kcd = d.choang > 0.3 || d.troi > 0.4, ban = tran.vat.some(w => w.loai === 'banTronA' && w.u === u.ben && !w.het && kc(u, w) < w.r);
      const nguy = k < 3.4 && !kcd && ['s1', 's2', 's3', 'p'].some(c => d.capC[c] > 0 && gayKC(d, c, 1) && o.hoiD(c) < 0.4);
      if (!n.kiemA && !n.bayA && n.xdA >= DU && v) {
        if (co('p') && (!nguy || ban || mauU < 0.3)) return 'p'; if (co('s3') && q > 1.5 && q < 5.2) { y.ngamDat = goc(u, v); return 's3'; } if (co('s2') && q < 2.2 && nguy) return 's2';
      }
      if (n.kiemA && (co('s4') || lai('s4')) && !o.batTu && k < 8.5 && o.nhin !== undefined) { const st = tran.stChieu(u, 's4') * 0.62, het = n.kiemHet - tran.t; if ((kcd && (mauD < 0.75 || st > d.mau)) || (st > d.mau && (k < 5 || d.gay)) || (n.goiA && het < 3 && n.xdA < DU) || (mauU < 0.2 && k < 5)) { y.ngamDat = goc(u, d); return 's4'; } }
      if (!n.kiemA && co('s4') && v && mauU < 0.55 && k < 9 && n.xdA < 85 && (xaDoan(d, v.x, v.z, u.x, u.z) < 1 || mauU < 0.35)) return 's4';
      if (co('s2') && k < 3.4 && (d.nhanh.some(x => x.m > 0.1) || d.khien.length || (n.kiemA && mep < 3) || mauU < 0.5)) return 's2';
      if (co('s3') && !o.batTu && k > (n.kiemA ? 1.2 : 2) && k < 4.6 && (n.kiemA || n.xdA < 80 || q > 6)) return 's3';
      if (co('s1') && !o.batTu && (mep < 2.4 || (n.kiemA && k < 7.4 && (k < 5 || kcd)))) return 's1'; return null;
    },
  }),
};
