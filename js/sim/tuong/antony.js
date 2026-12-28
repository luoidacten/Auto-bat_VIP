// ANTONY, Ngọn Giáo Hoàng Kim. Gốc là DOT_16.md mục 1; người dùng làm lại 28/12/2026: giáo tan thành vũng vàng loang nối nhau như nước, S3 dựng khối vàng, S2 đẩy khối và cho cả biển vàng phóng giáo.
// Gọi giáo, ném trúng từ một nửa thì gọi tiếp ngay với gấp đôi số cây vừa trúng, không trần. Ném hết: từ khối cầu sau lưng bắn liên thanh vào một điểm, còn vài cây thì phóng nốt một lượt.
import { DT } from '../data.js';
import { goc, kc, diem, kep, xaDoan, lechGoc, xoayToi } from '../toan.js';
import { hetDa, bac, vung, canPha, diemNgam, trongSan, truot, traMana } from '../chieuchung.js';
import { nghiChung, dangRaChieu } from '../maychung.js';
const GIO_DUNG = 6, NHO = 8, BOT2 = [0.25, 0.4, 0.6, 0.8, 1], tuongD = d => !!d.cs && !d.loai;
/** VAI: còn từng này cây thì phóng nốt một lượt; NHIP: giây giữa hai phát liên thanh; PHAT: nhiều nhất bao nhiêu phát một tràng; XOAY: xoay ngắm lúc đang bắn, độ mỗi giây tính bằng radian */
const VAI = 4, NHIP = 0.08, PHAT = 26, XOAY = 0.8;
/** Vũng: sống bao lâu, lâu nhất khi được tiếp thêm, nhiều nhất mấy vũng, hút trong mấy đv, mana mỗi cây trong vũng */
const VUNG = { giay: 6, lau: 14, max: 22, hut: 3, mana: 2.5, noi: 1.5 }, KHOI = { giay: 4, day: 6, toc: 12, so: 9 };
/** Cây thứ i (đếm từ 1) trúng cùng một người thì gây bao nhiêu phần: 1–4 đủ, mỗi lần gấp đôi số cây lại giảm một nửa (100, 50, 25, 12, 6…) */
export const nacGiao = i => i <= 4 ? 1 : i <= 8 ? 0.5 : i <= 16 ? 0.25 : i <= 32 ? 0.12 : 0.06 / 2 ** Math.max(0, Math.ceil(Math.log2(i / 64) - 1e-9));
const soGoc = u => u.gt.chieu.s1.so[Math.max(0, u.capC.s1 - 1)] + (u.n.sanTrongDat ? 1 : 0), giaCay = u => u.n.cuaReA && u.nho.gChuoi > 0 ? 8 : 10;
/** Đánh thường lúc còn k cây thì phóng mấy cây */
export const loatThuong = k => Math.min(k, 1 + Math.floor((k - 1) / 5));
/** Hai chỗ có cùng ở sân thật, hoặc cùng một cõi riêng không */
const cung = (a, b) => (a.x > 100) === (b.x > 100) && (a.x < 100 || Math.abs(a.x - b.x) < 30);
export const vungA = (tr, u, o = u) => tr.vat.filter(v => v.loai === 'vungVang' && v.u === u.ben && !v.het && cung(v, o));
export const khoiA = (tr, u) => tr.vat.find(v => v.loai === 'khoiVangA' && v.u === u.ben && !v.het && cung(v, u)) || null;
const bienA = (tr, u, o = u) => tr.vat.find(v => v.loai === 'bienVangA' && v.u === u.ben && !v.het && cung(v, o)) || null;
export const giaoDungA = u => u.nho.gDung || 0, giaoVungA = (tr, u) => vungA(tr, u).reduce((s, v) => s + v.so, 0);
const NHO0 = { gL: null, gDung: 0, gX: 0, gNho: 0, gChuoi: 0, gMana: 0, gKyLuc: 0, dem10: 0, s2Luc: -9 };
const coNho = u => { if (u.nho.gX === undefined) Object.assign(u.nho, NHO0, { tam0: u.cs.tam }); return u.nho; };       // Luca mượn chiêu thì chưa có sẵn

// ---------- giáo ----------
/** Giáo rời tay: một viên đạn thay cho `so` cây (nhiều quá thì gộp để máy yếu khỏi giật, vẫn đếm đủ). Trúng ai hoặc hết đường thì tan thành vũng ngay chỗ đó, không xuyên */
function phongGiao(tr, u, L, huong, o = {}, so = 1) {
  const st = tr.stChieu(u, 's1');
  tr.banTen(u, { loai: 's1', hinh: 'giaoVang', huong, toc: 19, dai: 9, rong: 0.14, st: 0, stVat: st * so, so, ma: L.ma, ...o,
    khiTrung(t, _, e, p) { p.tanO = { x: e.x, z: e.z }; o.khiTrung?.(t, _, e, p); giaoTrung(t, u, L, e, p, so); },
    khiHet(t, _, e, p) { L.con -= so; const q = p.tanO || p; doVang(t, u, q.x, q.z, so); if (L.con <= 0) chotSo(t, u, L); } });
}
/** Phóng k cây cùng một lúc, mọi cây chụm về điểm P */
function loatGiao(tr, u, L, P, k, vienMax, xoe, o = () => ({})) {
  const vien = Math.min(k, vienMax), h = goc(u, P);
  for (let i = 0; i < vien; i++) { const so = Math.floor(k * (i + 1) / vien) - Math.floor(k * i / vien), le = vien > 1 ? (i / (vien - 1) - 0.5) * xoe : 0, tu = { x: u.x + Math.cos(h) * le, z: u.z - Math.sin(h) * le }; phongGiao(tr, u, L, goc(tu, P), { tu, le, ...o(i) }, so); }
}
function giaoTrung(tr, u, L, d, p, so) {
  const cu = L.dem[d.ben] || 0; let he = 0; for (let i = 1; i <= so; i++) he += nacGiao(cu + i); L.dem[d.ben] = cu + so;
  const st = tr.stChieu(u, 's1'); tr.satThuong(u, d, st * he, 'phep', { chieu: 's1', huong: p.huong, ma: L.ma }); if (!tuongD(d) || d.chanLuc === tr.t) { L.dem[d.ben] = cu; return; }
  L.trung += so; tr.bao('agTrung', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: p.huong, so, tong: L.trung }); tr.bot(u, 's2', so * BOT2[Math.max(0, u.capC.s2 - 1)]); demS3(tr, u, so);
  if (u.n.thienGiao && cu < 8 && cu + so >= 8) tr.giamThu(d, 'thienGiao', 0, 0.2, 3); if (d.mau <= 0) hoanMana(tr, u);
}
const hoanMana = (tr, u) => { const v = traMana(u, 0.6 * u.nho.gMana); if (v > 0) tr.bao('agTraMana', { u: u.ben, v }); };
function demS3(tr, u, so) { const n = u.nho; n.dem10 += so; if (!(u.capC.s3 > 0) || u.hoi.s3 <= 0) { n.dem10 = Math.min(10, n.dem10); return; } while (n.dem10 >= 10 && u.hoi.s3 > 0) { n.dem10 -= 10; u.hoi.s3 = 0; tr.bao('agHoiS3', { u: u.ben }); } n.dem10 = Math.min(10, n.dem10); }
/** Cây cuối cùng đã trúng, trượt hoặc hết giờ */
function chotSo(tr, u, L) {
  const n = u.nho; if (n.gL !== L) return; n.gL = null; n.gDung = 0; delete u.lai.s1; const can = Math.ceil(L.n * (u.n.bayNhieu ? 0.4 : 0.5) - 1e-9);
  if (L.trung >= can && L.trung > 0) { n.gX = Math.max(soGoc(u), 2 * L.trung); n.gNho = NHO; n.gChuoi++; n.gKyLuc = Math.max(n.gKyLuc, n.gX); u.hoi.s1 = 0; tr.bao('agChuoi', { u: u.ben, x: n.gX, trung: L.trung, tren: L.n }); }
  else { if (n.gChuoi || L.trung) tr.bao('agDut', { u: u.ben, trung: L.trung, tren: L.n }); dutChuoi(u); u.hoi.s1 = tr.hoiCua(u, 's1'); }
}
const dutChuoi = u => Object.assign(u.nho, { gX: 0, gNho: 0, gChuoi: 0, gMana: 0 });
/** Khối cầu giáo rã xuống ngay sau lưng: hết giờ chờ, hoặc bị choáng lúc đang bắn */
function roiXuong(tr, u) { const n = u.nho, L = n.gL, k = n.gDung; if (!L || !k) return; n.gDung = 0; L.con -= k; const p = diem(u, u.g + Math.PI, 0.9); doVang(tr, u, p.x, p.z, k); if (L.con <= 0) chotSo(tr, u, L); }

// ---------- biển vàng: mỗi vũng là một vật, `bienVangA` giữ cả đám, nối lạch, đốt, phóng giáo ----------
const rMax = u => u.n.loangRong ? 2.7 : 2.2, rCua = (u, so) => Math.min(rMax(u), 0.35 + 0.3 * Math.sqrt(so));
/** Đổ `so` cây giáo thành vàng lỏng ở (x, z). Rơi vào vũng có sẵn thì vũng đó đầy lên */
export function doVang(tr, u, x, z, so, r0 = 0) {
  if (u.mau <= 0) return null; const p = trongSan(tr, { x, z }, 0.3), ds = vungA(tr, u, p); let g = null, m = 1e9; for (const v of ds) { const k = kc(v, p) - v.r * 0.55; if (k < m) { m = k; g = v; } }
  if (g && (m < 0 || ds.length >= VUNG.max)) { g.so += so; g.r0 = Math.max(g.r0, r0); g.song = Math.max(g.song, Math.min(VUNG.lau, g.t + VUNG.giay)); return g; }
  if (!bienA(tr, u, p)) { const V = tr.coiTai(p); tr.themVat({ loai: 'bienVangA', u: u.ben, x: V ? V.x : 0, z: V ? V.z : 0, r: 0.1, dat: false, bao: 0, nhip: 0, tinh: 0, giot: [], lach: [], ma2: 0, buoc: buocBien }); }
  return tr.themVat({ loai: 'vungVang', u: u.ben, x: p.x, z: p.z, r: 0.2, r0, so, dam: so, n: 1, nguy: 0.4, nguyNang: 0.4, song: VUNG.giay, cung: 0, daCung: false, dat: false });
}
/** Vũng ở gần nhau thì nối thành một dòng: chảy lạch sang nhau, cùng loang rộng, cùng khô */
function noiLach(u, h, ds) {
  const cha = ds.map((_, i) => i), dau = i => { while (cha[i] !== i) i = cha[i]; return i; }, cap = [], cu = new Map(h.lach.map(l => [l.ma, l])), moi = [];
  for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) { const k = kc(ds[i], ds[j]) - ds[i].r - ds[j].r; if (k < VUNG.noi) cap.push([k, i, j]); }
  cap.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]); for (const [, i, j] of cap) { const a = dau(i), b = dau(j); if (a === b) continue; cha[b] = a; const ma = ds[i].id + '-' + ds[j].id; moi.push(cu.get(ma) || { ma, a: ds[i], b: ds[j], k: 0 }); }
  h.lach = moi; const nhom = new Map(); ds.forEach((v, i) => { const g = dau(i), o = nhom.get(g) || { n: 0, so: 0, con: 0 }; o.n++; o.so += v.so; o.con = Math.max(o.con, v.song - v.t); nhom.set(g, o); });
  ds.forEach((v, i) => { const o = nhom.get(dau(i)); v.n = o.n; v.dam = o.so; v.song = Math.max(v.song, Math.min(VUNG.lau, v.t + o.con)); v.rd = Math.max(v.r0, rCua(u, v.so)) * (1 + Math.min(0.4, 0.07 * (o.n - 1))); });
}
/** Vàng loang kiểu giọt nước hút nhau: cộng sức của mọi giọt và lạch, quá ngưỡng là có vàng. Hình vẽ dùng đúng công thức này */
export const NGUONG = 0.371, LOANG = 1.6;
export function trongVang(h, p, nong = 0.2) { let f = 0; for (const a of h.giot) { const d = Math.max(0, xaDoan(p, a.x, a.z, a.x1, a.z1) - nong), R = a.r * LOANG, q = 1 - d * d / (R * R); if (q > 0 && (f += q * q) >= NGUONG) return true; } return false; }
function buocBien(tr, h) {
  const u = tr.tuong[h.u], c = u.gt.chieu.s2, ds = vungA(tr, u, h); if (!ds.length) { h.het = 'tan'; return; } if ((h.tinh -= DT) <= 0) { h.tinh = 0.15; noiLach(u, h, ds); }
  h.giot = ds.map(v => { v.r += kep((v.rd || 0.4) - v.r, -0.8 * DT, 3 * DT); if (v.cung > 0) v.cung -= DT; const r = v.r * Math.min(1, (v.song - v.t) / 0.7 + 0.05); v.nguy = r; v.nguyNang = h.bao > 0 ? 1.4 : 0.4; return { x: v.x, z: v.z, x1: v.x, z1: v.z, r: Math.max(0.05, r), cung: v.cung > 0 ? 1 : 0 }; });
  for (const l of h.lach) { if (l.a.het || l.b.het) continue; l.k = Math.min(1, l.k + 2.4 * DT); h.giot.push({ x: l.a.x, z: l.a.z, x1: l.a.x + (l.b.x - l.a.x) * l.k, z1: l.a.z + (l.b.z - l.a.z) * l.k, r: 0.42 * Math.min(l.a.r, l.b.r), cung: l.a.cung > 0 && l.b.cung > 0 ? 1 : 0 }); }
  const trong = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && trongVang(h, d)), gan = p => ds.reduce((g, v) => kc(v, p) - v.r < kc(g, p) - g.r ? v : g, ds[0]);
  for (const d of trong) { const v = gan(d); if (!(v.cung > 0) && !tr.mien(d)) { d.cham.push({ m: Math.min(0.35, 0.2 + 0.012 * v.dam), t: 0.03 }); if (u.n.vangNung) tr.giamHoiMau(d, 0.3, 0.3); } }
  if ((h.nhip += DT) >= 0.5 - 1e-9) { h.nhip -= 0.5; const st = (c.stV[Math.max(0, u.capC.s2 - 1)] + 0.06 * u.cs.smpt) / 2 * (u.n.vangNung ? 1.5 : 1); for (const d of trong) tr.satThuong(u, d, st, 'phep', { chieu: 'dot' }); }
  if (h.bao > 0 && (h.bao -= DT) <= 1e-9) { h.bao = 0; phunGiao(tr, u, h, ds, trong, gan); }
}
/** Cả biển vàng phóng giáo lên; xong thì vũng nào gần Antony chảy về người, trả mana */
function phunGiao(tr, u, h, ds, trong, gan) {
  const st = tr.stChieu(u, 's2'); tr.bao('agTroi', { u: u.ben, x: ds[0].x, z: ds[0].z, r: ds[0].r, ds: h.giot.map(a => [a.x, a.z, a.x1, a.z1, a.r]), co: trong.length > 0 });
  for (const d of trong) { const v = gan(d); tr.satThuong(u, d, st * (1 + Math.min(0.45, 0.03 * v.dam)), 'phep', { chieu: 's2', huong: goc(v, d), ma: h.ma2 }); if (d.mau <= 0 && tuongD(d)) hoanMana(tr, u); }
  for (const w of tr.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && trongVang(h, w, w.r)) tr.danhVat(w, st, u);
  if (u.mau <= 0) return; const ve = ds.filter(v => kc(v, u) < VUNG.hut + v.r * 0.6), so = ve.reduce((s, v) => s + v.so, 0); for (const v of ve) v.het = 'hut'; if (so) tr.bao('agHut', { u: u.ben, ds: ve.map(v => [v.x, v.z, v.r]), so, v: traMana(u, VUNG.mana * so) });
}

// ---------- khối vàng ----------
const rKhoi = u => u.n.khoiDac ? 1.35 : 1.05;
/** Khối vàng chặn người và đạn của địch, phe mình đi xuyên được. Hết giờ thì chảy thành vũng */
function dungKhoi(tr, u, p) {
  const cu = khoiA(tr, u); if (cu) { cu.het = 'tan'; tanKhoi(tr, cu); } const r = rKhoi(u), v = tr.themVat({ loai: 'khoiVangA', u: u.ben, x: p.x, z: p.z, r, g: u.g, song: KHOI.giay + (u.n.khoiDac ? 1.5 : 0), dat: false, truotK: null, can: { x: p.x, z: p.z, r, cua: u.ben, chan: true }, buoc: truotKhoi, tan: tanKhoi });
  for (const d of tr.dichs(u)) { const k = kc(d, v); if (d.mau > 0 && k < r + d.r) tr.day(d, k > 0.05 ? goc(v, d) : u.g, r + d.r - k + 0.5, u); } return v;
}
function tanKhoi(tr, v) { const u = tr.tuong[v.u]; tr.bao('agKhoiTan', { u: v.u, x: v.x, z: v.z, r: v.r }); if (u.mau > 0) doVang(tr, u, v.x, v.z, KHOI.so, v.r * 1.3); }
/** Đạn địch bay vào khối thì cắm lại, tắt luôn (đường ngắm và tia đã có `can.chan` lo) */
function khoiDo(tr, v) { for (const p of tr.dan) if ((p.u - v.u) % 2 && !p.het && !p.cung && xaDoan(v, p.x0, p.z0, p.x, p.z) < v.r * 0.95 + (p.rong || 0)) { p.het = true; p.no = null; p.khiHet = null; tr.bao('agChanDan', { u: v.u, x: p.x, z: p.z, huong: p.huong }); } }
/** Khối trượt: húc ai thì đẩy người đó đi trước, để lại vệt vàng lỏng. Gặp tường, cột thì dừng */
function truotKhoi(tr, v) {
  khoiDo(tr, v);
  const T = v.truotK, u = tr.tuong[v.u]; if (!T) return; const s = Math.min(T.con, KHOI.toc * DT), q = diem(v, T.h, s), w = trongSan(tr, q, v.r * 0.6), chan = kc(w, q) > 1e-6 || tr.san.cot.some(c => { const k = kc(q, c); return k < c.r + v.r * 0.85 && k < kc(v, c); });
  if (chan) T.con = 0; else { v.x = v.can.x = q.x; v.z = v.can.z = q.z; T.con -= s; if ((T.vet += s) >= 1.1) { T.vet -= 1.1; doVang(tr, u, v.x, v.z, 2, 0.95); } }
  const st = 0.6 * tr.stChieu(u, 's2'); for (const d of tr.dichs(u)) if (d.mau > 0 && !(T.da & 1 << d.ben) && !(d.vang > 0) && kc(d, v) < v.r + d.r + 0.15 && Math.cos(lechGoc(goc(v, d), T.h)) > -0.1) { T.da |= 1 << d.ben; tr.satThuong(u, d, st, 'phep', { chieu: 's2', huong: T.h, ma: T.ma }); tr.day(d, T.h, Math.min(3.5, T.con + 0.9), u); tr.bao('agHuc', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: T.h }); }
  for (const e of tr.vat) if (e.mauMax && (e.u - u.ben) % 2 && !e.het && !T.vat.has(e.id) && kc(e, v) < v.r + e.r + 0.1) { T.vat.add(e.id); tr.danhVat(e, st, u); }
  if (T.con <= 1e-6) { v.truotK = null; tr.bao('agKhoiDung', { u: u.ben, x: v.x, z: v.z, r: v.r, huong: T.h, chan }); }
}

export default {
  id: 'antony',
  tap: [{ ten: 'Gọi 24 giáo', hinh: '🔱', lam(tr, u) { if (!u.nho.gL) { u.nho.gX = 24; u.nho.gNho = NHO; u.nho.gChuoi = 2; u.mana = u.manaMax; u.hoi.s1 = 0; } } }, { ten: 'Đổ vàng ra sàn', hinh: '💧', lam(tr, u) { const d = tr.dich(u); for (let i = 0; i < 7; i++) { const p = diem(d, i * 0.9, 0.8 + (i % 3) * 0.9); doVang(tr, u, p.x, p.z, 1 + i % 3); } } }],
  so: {
    ten: 'Antony', mau: 0xffc53a, mauChu: '#ffd76a',
    chiso: { mau: [1400, 160], smvl: [53, 2.8], giap: [25, 3.6], khang: [30, 1.5], tocDanh: [0.7, 1.8], tocChay: 3.4, tam: 5.5, mana: [480, 55], hoiManaPt: 0.02 },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 24, di: 0.45, loai: 'phep' }, noiTai: { ten: 'Linh Lực Cuồn Trào' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'goiGiao', ten: 'Ngọn Giáo Hoàng Kim', phim: 'Q', loai: 'phep', hoi: bac(7, 5), mana: 0, so: [3, 3, 4, 4, 5], tung: 0.16, tuThan: true, tam: 7, st: bac(18, 40), smpt: 0.1, thu: 0.08, di: 0.7 },
      s2: { kieu: 'troiLenA', ten: 'Trồi Lên', phim: 'E', loai: 'phep', hoi: bac(14, 11), mana: 70, tung: 0.2, xa: 7, vungXa: 2.2, cho: 0.7, st: bac(80, 210), stV: bac(15, 30), smpt: 0.75, thu: 0.14, di: 0.4 },
      s3: { kieu: 'khoiHoangKim', ten: 'Khối Hoàng Kim', phim: 'F', loai: 'phep', hoi: bac(14, 10), mana: 40, tung: 0.08, xa: 3.2, vungXa: 1.05, lui: 2.2, bay: 0.2, luotDi: true, khien: bac(45, 135), thu: 0.1 },
      s4: { kieu: 'binhMinhA', ten: 'Bình Minh Tuyệt Diệt', phim: 'R', loai: 'phep', hoi: [110, 95, 80], mana: 120, tung: 0.05, lui: 3, bay: 0.22, itNhat: 1, nhieuNhat: 2.5, khoa: 0.4, dai: 14, rong: 0.7, liLuc: true, haiKieu: 'bấm lại để ném', st: [320, 470, 620], smpt: 0.9, thu: 0.8, di: 0 },
      p: { kieu: 'rangBuocA', ten: 'Ràng Buộc', phim: 'Shift', loai: 'phep', hoi: [10], mana: 30, tung: 0.06, troi: 0.9, tuThan: true, thu: 0.1, di: 0.6 },
    },
  },
  tn(u) { const n = u.nho, r = []; if (n.gDung) r.push({ n: n.gDung, max: Math.max(n.gDung, n.gL?.n || 1), mau: '#ffd76a', gon: true }); else if (n.gChuoi && n.gX) r.push({ chu: '×' + n.gX, mau: '#ffd76a' }); return r; },
  /** Trên đầu: số giáo đang đứng */
  dauMinh: (tr, u) => u.nho.gDung ? [{ hinh: 'soGiao', n: u.nho.gDung, max: GIO_DUNG, t: u.lai.s1?.t || 0 }] : [],
  duoc(tr, u, k) { const n = u.nho; if (k === 's1') return !n.gL && u.mana >= soGoc(u) * giaCay(u); if (k === 's2') return tr.t - n.s2Luc >= 1.5; if (k === 'p') return vungA(tr, u).some(v => !v.daCung); return true; },
  dau(u) {
    const them = 0.5 * (u.cs.mana || 0), cong = 1.5 * (u.cs.mana || 0); u.manaMax += them; u.mana += them; u.heMana = 1.5; u.cs.smpt += (u.n.vuotTroi ? 7 : 5) * cong / 100;
    Object.assign(u.nho, NHO0, { tam0: u.cs.tam }); u.gt.chieu.s1.manaTram = 10 * soGoc(u); if (u.n.haiTang) u.gt.chieu.p.luot = 2; if (u.n.loangRong) u.gt.chieu.s2.vungXa = 2.7; if (u.n.khoiDac) u.gt.chieu.s3.vungXa = 1.35;
  },
  duTN(u) { u.nho.dem10 = 0; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, L = n.gL; if (n.gX === undefined) return; if (!u.vai) u.cs.tam = n.gDung > 0 ? 6.5 : n.tam0;
      if (n.dem10 >= 10 && u.capC.s3 > 0 && u.hoi.s3 > 0) { n.dem10 -= 10; u.hoi.s3 = 0; tr.bao('agHoiS3', { u: u.ben }); }
      if (L) { if (u.choang > 0 && u.lai.s1) u.lai.s1.t = Math.min(GIO_DUNG, u.lai.s1.t + DT); if (n.gDung > 0 && !u.lai.s1 && u.gay?.c?.kieu !== 'nemGiaoHet') roiXuong(tr, u); }
      else if (n.gNho > 0 && (n.gNho -= DT) <= 0) dutChuoi(u);
    },
    nhan(tr, u, d) { if (!d.mauMax || !d.cs) return 1; return 1 + (u.n.nhinXuong ? 0.35 : 0.25) * Math.min(1, (1 - d.mau / d.mauMax) / 0.7); },
    giam: (tr, u) => u.gay?.c?.kieu === 'binhMinhA' && u.gay.pha !== 'thu' ? 0.5 : 1,
    chet(tr, u) { u.nho.gDung = 0; return false; },
  },
  /** Đánh thường: còn giáo thì phóng giáo bay theo, càng nhiều giáo càng phóng nhiều cây một lúc; hết thì tia vàng */
  banDanh(tr, u, g, d) {
    const n = u.nho, st = u.cs.smvl + 0.15 * u.cs.smpt, huong = g.khoa ? goc(u, d) : u.g, dich = g.khoa && !(d.tang > 0) ? d : null; u.tapTrung = false;
    if (n.gDung > 0 && n.gL) {
      const L = n.gL, k = loatThuong(n.gDung); n.gDung -= k; tr.bao('agGay', { u: u.ben, huong, so: k }); if (!n.gDung) delete u.lai.s1; let da = false;
      loatGiao(tr, u, L, diem(u, huong, dich ? Math.max(1.2, kc(u, d)) : 6), k, 6, Math.min(1.5, 0.34 * k), () => ({ dich, dai: 6.5 + (dich ? 5 : 0.5), toc: 20, khiTrung: (t, _, e, p) => { if (da) return; da = true; t.trungDanh(u, e, st, p.huong); } })); return;
    }
    tr.banTen(u, { loai: 'thuong', hinh: 'tiaVangA', st, huong, dich, toc: 24, dai: u.cs.tam + (dich ? 5 : 0.5), rong: 0.12 });
  },
  kieu: {
    goiGiao(tr, u, g) {
      if (!hetDa(g)) return; const n = coNho(u), gia = giaCay(u), x = Math.min(Math.max(n.gX || 0, soGoc(u)), Math.floor(u.mana / gia + 1e-6)); if (x < 1) return tr.thuChieu(u, g);
      u.mana -= x * gia; n.gMana += x * gia; n.gL = { n: x, con: x, trung: 0, dem: {}, ma: u.soChieu }; n.gDung = x; tr.bao('agGoi', { u: u.ben, x: u.x, z: u.z, so: x });
      tr.moLai(u, 's1', GIO_DUNG, { kieu: 'nemGiaoHet', ten: 'Mưa Giáo', phim: 'Q', loai: 'phep', tung: 0.12, xa: 8, vungXa: 0.5, thu: 0.16, di: 0.55 }); tr.thuChieu(u, g);
    },
    /** Mưa Giáo: từ khối cầu sau lưng bắn liên thanh từng cây, mọi cây lao thẳng vào một điểm; còn VAI cây thì phóng nốt một lượt. Vừa đi chậm vừa rê điểm ngắm được */
    nemGiaoHet(tr, u, g, y) {
      const n = u.nho, L = n.gL; if (g.pha === 'tung') { if (y.ngam !== undefined) u.g = y.ngam; if (!hetDa(g)) return; if (!n.gDung || !L) return tr.thuChieu(u, g); const k = n.gDung, than = Math.max(0, k - VAI); g.pha = 'ban'; g.t = 0; g.nhip = 0; g.phat = 0; g.moi = Math.max(1, Math.ceil(than / PHAT)); tr.bao('agNem', { u: u.ben, so: k, huong: u.g, giay: Math.ceil(than / g.moi) * NHIP }); }
      if (g.pha !== 'ban') return; if (!n.gDung || !L) return tr.thuChieu(u, g); if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, XOAY * DT); if ((g.nhip -= DT) > 1e-9) return;
      const d = tr.dichs(u).filter(e => e.mau > 0 && Math.abs(lechGoc(goc(u, e), u.g)) < 0.4).reduce((a, e) => !a || kc(u, e) < kc(u, a) ? e : a, null), P = diem(u, u.g, d ? kep(kc(u, d), 1.6, 8.5) : kep(y.xa ?? g.xa ?? 6, 2.5, 8.5)), het = n.gDung <= VAI, k = het ? n.gDung : Math.min(g.moi, n.gDung - VAI);
      n.gDung -= k; g.nhip += NHIP; g.phat++; if (het) loatGiao(tr, u, L, P, k, 4, 1.5); else { const le = [0, 0.34, -0.34, 0.18, -0.18, 0.46, -0.46][g.phat % 7], vien = Math.min(3, k), h = goc(u, P); for (let i = 0; i < vien; i++) { const so = Math.floor(k * (i + 1) / vien) - Math.floor(k * i / vien), l = le + (vien > 1 ? (i - (vien - 1) / 2) * 0.4 : 0), tu = { x: u.x + Math.cos(h) * l, z: u.z - Math.sin(h) * l }; phongGiao(tr, u, L, goc(tu, P), { tu, le: l }, so); } }
      tr.bao('agBan', { u: u.ben, so: k, huong: u.g, het });
    },
    /** Trồi Lên: có khối vàng thì đẩy khối theo hướng nhìn, không thì đổ một vũng ở chỗ ngắm. Rồi mọi vũng cùng phóng giáo */
    troiLenA(tr, u, g, y) {
      const c = g.c, n = coNho(u); if (g.pha === 'tung' && y.ngam !== undefined) u.g = y.ngam; if (!hetDa(g)) return; n.s2Luc = tr.t; const p = diemNgam(tr, u, g), r = c.vungXa, K = khoiA(tr, u);
      if (K) { K.truotK = { h: u.g, con: KHOI.day, vet: 0.6, da: 0, vat: new Set(), ma: u.soChieu }; K.song = Math.max(K.song, K.t + 1.2); tr.bao('agDay', { u: u.ben, x: K.x, z: K.z, huong: u.g }); doVang(tr, u, K.x, K.z, 2, 0.95); } else doVang(tr, u, p.x, p.z, 6, r);
      if (u.n.bienVang) { const q = K ? p : diem(p, u.g, 2.5); doVang(tr, u, q.x, q.z, 4, r * 0.8); }
      const h = bienA(tr, u); if (h) { h.bao = c.cho; h.ma2 = u.soChieu + 0.5; h.tinh = 0; } for (const v of vungA(tr, u)) v.song = Math.max(v.song, v.t + c.cho + 1.5); tr.bao('agVung', { u: u.ben, x: K ? K.x : p.x, z: K ? K.z : p.z, r }); tr.thuChieu(u, g);
    },
    rangBuocA(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, h = bienA(tr, u), ds = vungA(tr, u).filter(v => !v.daCung); for (const v of ds) { v.daCung = true; v.cung = c.troi; v.song = Math.max(v.song, v.t + 3); }
      if (h && ds.length) { tr.bao('agCung', { u: u.ben, ds: ds.map(v => [v.x, v.z, v.r]) }); for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && trongVang(h, d)) tr.troiChan(d, c.troi); } tr.thuChieu(u, g);
    },
    /** Khối Hoàng Kim: dựng khối ở chỗ ngắm rồi lùi một nhịp */
    khoiHoangKim(tr, u, g, y) {
      const c = g.c; coNho(u); if (g.pha === 'tung' && y.ngam !== undefined) u.g = y.ngam;
      if (hetDa(g)) { g.pha = 'lui'; g.t = 0; g.h = u.g + Math.PI; const r = rKhoi(u), p = trongSan(tr, diem(u, u.g, kep(g.xa, r + 0.75, c.xa)), r * 0.6); dungKhoi(tr, u, p); tr.bao('agKhoi', { u: u.ben, x: p.x, z: p.z, r, huong: u.g }); tr.taoKhien(u, c.khien[u.capC.s3 - 1] + 0.3 * u.cs.smpt, 2.5); }
      if (g.pha === 'lui' && truot(tr, u, g, g.h, c.lui, c.bay)) tr.thuChieu(u, g);
    },
    binhMinhA(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (g.pha === 'thu') return; canPha(u); u.no = Math.max(u.no, 0.1);
      if (g.pha === 'tung') { if (g.t < c.tung) return; g.pha = 'lui'; g.t = 0; g.h = goc(tr.ganNhat(u, u), u); u.g = g.h + Math.PI; g.hut = { dung: n.gDung, cam: 0, vung: 0 }; if (n.gL) { n.gL.con -= n.gDung; if (n.gL.con <= 0) n.gL = null; } n.gDung = 0; delete u.lai.s1; tr.bao('agTu', { u: u.ben, x: u.x, z: u.z, dung: g.hut.dung, giay: c.nhieuNhat }); }
      const H = g.hut, K = khoiA(tr, u); for (const v of vungA(tr, u)) { v.het = 'hut'; H.cam += v.so; H.vung++; } if (K) { K.het = 'hut'; H.cam += KHOI.so; H.vung++; }
      if (g.pha === 'lui') { if (truot(tr, u, g, g.h, c.lui, c.bay)) { g.pha = 'tu'; g.t = 0; g.lau = 0; } return; }
      g.lau += DT; const them = 0.05 * H.dung + 0.02 * H.cam + 0.04 * H.vung, co = 0.04 * H.dung + 0.02 * H.cam + 0.04 * H.vung; g.them = Math.min(1, them); g.nua = Math.min(1.75, c.rong * (1 + co));
      if (g.pha === 'tu') { if (y.ngam !== undefined) u.g = y.ngam; if ((y.chieu === 's4' && g.lau >= c.itNhat - c.khoa) || g.lau >= c.nhieuNhat - c.khoa) { g.pha = 'khoaH'; g.t = 0; tr.bao('agKhoa', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai, nua: g.nua, giay: c.khoa }); } return; }
      if (g.t < c.khoa) return; const st = tr.stChieu(u, 's4') * (1 + g.them), V = vung(u, { dai: c.dai, rong: g.nua }); u.khongDay = false; tr.bao('agBinhMinh', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai, nua: g.nua, them: g.them });
      for (const w of tr.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && !w.dia) { const q = { x: w.x, z: w.z, r: w.r }, s = Math.sin(u.g), k = Math.cos(u.g), dx = q.x - u.x, dz = q.z - u.z, doc = dx * s + dz * k; if (doc > 0 && doc < c.dai && Math.abs(dx * k - dz * s) < g.nua + q.r) { w.mau = 0; w.het = 'vo'; w.vo?.(tr, w, 'vo'); } }
      for (const e of tr.quetTrung(u, V, st, { quaCot: true, vat: false }) || []) tr.satThuong(u, e, st, 'phep', { chieu: 's4', huong: u.g });
      dutChuoi(u); n.gL = null; u.hoi.s1 = Math.max(u.hoi.s1, 0.5); if (u.n.binhMinh2 && H.dung + H.cam >= 12) { u.hoi.s4 *= 0.6; tr.taoKhien(u, 0.15 * u.mauMax, 3); } u.no = 0; tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'sanTrongDat', ten: 'Sẵn Trong Đất', mota: 'Số giáo gốc +1' }, { id: 'loangRong', ten: 'Loang Rộng', mota: 'Vũng vàng loang rộng nhất 2.7 đv thay vì 2.2' }, { id: 'vuotTroi', ten: 'Vượt Trội', mota: 'Mỗi 100 mana cộng thêm cho 7 SMPT thay vì 5' }],
    6: [{ id: 'cuaReA', ten: 'Của Rẻ', mota: 'Từ lượt thứ hai của chuỗi, mỗi cây giáo tốn 8 mana' }, { id: 'vangNung', ten: 'Vàng Nung', mota: 'Vũng vàng đau thêm 50% và giảm 30% hồi máu của kẻ đứng trong' }, { id: 'khoiDac', ten: 'Đúc Đặc', mota: 'Khối Hoàng Kim to hơn 30%, đứng lâu thêm 1.5s' }],
    9: [{ id: 'bayNhieu', ten: 'Bấy Nhiêu Là Đủ', mota: 'Chỉ cần trúng 40% số giáo là giữ được chuỗi' }, { id: 'haiTang', ten: 'Hai Tầng Xiềng', mota: 'Ràng Buộc tích được 2 lượt' }, { id: 'nhinXuong', ten: 'Nhìn Xuống', mota: 'Thưởng lên kẻ thấp máu tối đa 35% thay vì 25%' }],
    12: [{ id: 'thienGiao', ten: 'Thiên Giáo', mota: 'Một địch trúng 8 cây trong một lượt: giảm 20% kháng phép 3s' }, { id: 'bienVang', ten: 'Biển Vàng', mota: 'Trồi Lên đổ thêm một vũng nữa, cách 2.5 đv (đang đẩy khối thì đổ ở chỗ ngắm)' }, { id: 'binhMinh2', ten: 'Bình Minh Thứ Hai', mota: 'Chiêu cuối hút từ 12 cây giáo: hoàn 40% hồi chiêu, khiên 15% máu tối đa 3s' }],
  },
  lenh: { ten: 'Ném hết!', hinh: '🔱', chieu: 's1', mota: 'Gọi giáo, đang có giáo thì trút hết' },
  may: { loi: ['thaDieu', 'canBang'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 2], 6: [0, 1], 9: [0, 2], 12: [1, 2] } },
  /** Gặp Antony: mưa giáo thì chạy ngang; đứt chuỗi thì lao vào; thấy đường S4 thì chạy ngang */
  gap(tran, u, d, m, y, di) {
    if (u.gay && u.gay.ten !== 'danh') return; const n = d.nho, g = d.gay, h = goc(d, u), ngang = h + (m.vong || 1) * 1.571;
    if (g?.c?.kieu === 'binhMinhA' && g.pha !== 'thu') { Object.assign(y, { mx: Math.sin(ngang), mz: Math.cos(ngang) }); if (g.pha === 'khoaH' && y.chieu && u.gt.chieu[y.chieu]?.luotDi) y.ngamDat = ngang; return; }
    if (g?.c?.kieu === 'nemGiaoHet' && g.pha !== 'thu') return void Object.assign(y, { mx: Math.sin(ngang), mz: Math.cos(ngang) });
    if (!u.gt.danh.xa && !n.gL && d.hoi.s1 > 2 && u.mau > 0.25 * u.mauMax) Object.assign(y, di(tran, u, d, m, { cuLy: 1.2 }));
  },
  nghi: nghiChung({
    vong: true, cuLy(o) { const n = o.u.nho; return o.u.gay?.c?.kieu === 'binhMinhA' ? 6 : n.gDung > 7 ? 3.9 : 4.7; },
    /** Đang tụ S4: địch lướt giỏi thì ném sớm, địch bị giữ chân thì ném ngay */
    giua(o) { const g = o.u.gay; if (g.c?.kieu === 'nemGiaoHet') { const t = 0.7 * o.k / 19; return { ngam: goc(o.u, { x: o.d.x + o.d.vx * t, z: o.d.z + o.d.vz * t }), xa: o.k }; } if (g.c?.kieu !== 'binhMinhA' || g.pha !== 'tu') return null; const luotD = Object.values(o.d.gt.chieu).some(c => c.luotDi); return { ngam: o.h, ...(g.lau > 0.6 && (o.ketD || (g.lau > (luotD ? 0.8 : 1.6) && Math.hypot(o.d.vx, o.d.vz) < 2.4)) ? { chieu: 's4' } : null) }; },
    chon(o) {
      const { u, d, k, mep, co, lai, tran, mauU, mauD } = o, n = u.nho, hut = Object.values(d.gt.chieu).some(c => c.luotDi), dungYen = o.ketD || o.chamD || !!d.gay || Math.hypot(d.vx, d.vz) < 1.2, V = vungA(tran, u), cam = V.reduce((s, v) => s + v.so, 0), H = bienA(tran, u), ngap = !!H && trongVang(H, d), trongV = ngap && V.some(v => !v.daCung && kc(d, v) < v.r + 0.6), K = khoiA(tran, u), veDuoc = V.reduce((s, v) => s + (kc(v, u) < VUNG.hut + v.r * 0.6 ? v.so : 0), 0);
      if (co('p') && trongV && !o.ketD) return 'p';
      if (co('s4') && k < 9 && !o.batTu) { const so = n.gDung + cam, du = so >= 8 || (V.length && so >= 4); if ((du && (o.ketD || mauD < 0.6)) || (o.chet('s4', 1 + 0.05 * n.gDung + 0.02 * cam) && so >= 3 && mauD < 0.65)) return 's4'; }
      if (lai('s1') && n.gDung) { const t = u.lai.s1.t; if (mep < 7.4 && o.nhin && (o.ketD || (dungYen && k < 5.2) || k < 3.4 || t < 1.6 || (!hut && k < 4.6 && o.so < 0.06))) return 's1'; }
      if (co('s2') && K && k < 9.5 && kc(K, d) < 6 && !o.batTu) { o.y.ngamDat = goc(K, d); return 's2'; }
      if (co('s3') && !K && ((mep < 2 && o.sat) || (mauU < 0.4 && mep < 3.2) || (k > 2.2 && k < 7 && dangRaChieu(o)) || (k > 2.4 && k < 5.4 && co('s2') && u.mana > 0.45 * u.manaMax && o.nhin))) { o.y.ngamDat = o.h; o.y.xa = Math.max(1.7, Math.min(3.2, k * 0.55)); return 's3'; } if (o.batTu) return null;
      if (co('s2') && !(co('p') && trongV)) { if ((ngap && (o.ketD || o.chamD || k < 6)) || (k < 7 && (o.ketD || k < 4.4)) || (veDuoc >= 6 && u.mana < 0.6 * u.manaMax)) return 's2'; }
      const chua = (u.capC.s4 && u.hoi.s4 < 6 ? 120 : 0) + 40, x = Math.max(n.gX || 0, soGoc(u)); if (co('s1') && mep < 6.8 && o.nhin && (n.gChuoi && (x >= 12 || mauD < 0.4) || u.mana - x * giaCay(u) >= chua || u.mana > 0.7 * u.manaMax)) return 's1';
      return null;
    },
  }),
};
