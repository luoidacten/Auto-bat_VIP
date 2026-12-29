// EUCLID: Kẻ Bẻ Gãy Không Gian, sát thủ phép. Ném khối nở ra vùng 3 × 3 ô rồi bước vào đánh kiếm trong đó; dời ô, kích nổ ô, kéo một địch sang Thiên Lao 5 × 5, một đấu trường khác hẳn.
// Vùng là vật `khongGianEU` {x, z, nua, so, con, oo: [ô]}; mỗi ô {chet, no, cot, khoa}. Chiêu có hai mặt: u.nho.euC.ngoai và .trong, đổi vào u.gt.chieu khi ra vào vùng.
// S4 là một CÕI RIÊNG (js/sim/coi.js): Euclid và một địch đứng ở sân khác, sân thật chỉ còn vật `hopEU` là cái hộp nhỏ. Nhánh Hộp Kín nhốt địch trong vùng S1 bằng tr.hopV (sim.js).
import { DT } from '../data.js';
import { hyp, kc, goc, lechGoc, kep, diem } from '../toan.js';
import { bac, hetDa, vung, noTron, trongSan, hien, diemNgam } from '../chieuchung.js';
import { nghiChung, dangRaChieu } from '../maychung.js';
export const O = 2, KHOI = ['khien', 'sung', 'ngam', 'phao'];
const PHEP = { s1: 'phep' }, bacS = (u, k, a, b) => a + (b - a) * (Math.max(1, u.capC[k]) - 1) / 4, cs = (u, a, b, h) => a + b * u.cap + h * u.cs.smpt;
export const vungCua = u => u.nho.euV && !u.nho.euV.het ? u.nho.euV : null;
export const trongVung = (V, p) => !!V && Math.abs(p.x - V.x) < V.nua && Math.abs(p.z - V.z) < V.nua;
export const tamO = (V, i) => ({ x: V.x + (i % V.so - (V.so - 1) / 2) * O, z: V.z + (Math.floor(i / V.so) - (V.so - 1) / 2) * O });
export const oTai = (V, p) => { const c = Math.floor((p.x - V.x + V.nua) / O), h = Math.floor((p.z - V.z + V.nua) / O); return c < 0 || h < 0 || c >= V.so || h >= V.so ? -1 : h * V.so + c; };
const cachO = (V, a, b) => Math.max(Math.abs(a % V.so - b % V.so), Math.abs(Math.floor(a / V.so) - Math.floor(b / V.so)));
const oGoc = (V, i) => { const c = i % V.so, h = Math.floor(i / V.so); return (c === 0 || c === V.so - 1) && (h === 0 || h === V.so - 1); };
/** Ô có hơn nửa diện tích không có sàn là ô chết */
function oChet(tr, V, i) { if (V.lao) return false; const p = tamO(V, i); let n = 0; for (const a of [-0.66, 0, 0.66]) for (const b of [-0.66, 0, 0.66]) if (Math.abs(p.x + a) > tr.bien.w || Math.abs(p.z + b) > tr.bien.h) n++; return n > 4; }
/** Khống chế từ Euclid lên một người: tối đa 2,5 giây trong 6 giây, vượt thì thành chậm 30% */
function kcE(tr, u, d, kieu, giay) { const n = d.nho; if (!(n.euKCt > tr.t)) { n.euKCt = tr.t + 6; n.euKC = 0; } const con = Math.max(0, 2.5 - n.euKC), g = Math.min(giay, con); if (g > 0.05) { n.euKC += g; if (kieu === 'troi') tr.troiChan(d, g); else if (kieu === 'cam') tr.camLang(d, g); else tr.choang(d, g); } if (giay - g > 0.1) tr.lamCham(d, 0.3, giay - g); }
const gay = (tr, u, d, st, k, o = {}) => tr.satThuong(u, d, st, 'phep', { chieu: k, huong: goc(u, d), ...o });
// ---------- vùng ----------
function dongVung(tr, u) { const V = vungCua(u); if (!V) return; V.het = 'tan'; tanVung(tr, u, V); }
function tanVung(tr, u, V) { for (const v of tr.vat) if ((v.loai === 'cotEU' || v.loai === 'khoiVK') && v.V === V) v.het = 'tan'; if (tr.hopV) tr.hopV = tr.hopV.filter(h => h !== V); if (u.nho.euV === V) u.nho.euV = null; if (V.lao) tr.raCoi(V); }
function moVung(tr, u, p, { so = 3, giay = 12, bom = 1, cot = 1, lao = false, ngoai = null, tranh = tr.tuong } = {}) {
  dongVung(tr, u); const V = tr.themVat({ loai: 'khongGianEU', u: u.ben, x: p.x, z: p.z, r: so, nua: so, so, con: giay, tran: giay + 6, dat: false, lao, ngoai, dem: 0, oo: [], nguy: so * 0.9, nguyNang: 0.35, buoc: (t, v) => buocVung(t, u, v) });
  for (let i = 0; i < so * so; i++) V.oo.push({ chet: oChet(tr, V, i), no: false, cot: null, khoa: 0 });
  const trong = () => { const ds = V.oo.map((o, i) => i).filter(i => !V.oo[i].chet && !V.oo[i].no && !V.oo[i].cot && !tranh.some(e => !(e.mau <= 0) && oTai(V, e) === i)); return ds.length ? ds[Math.floor(tr.rnd() * ds.length)] : -1; };
  for (let i = 0; i < bom; i++) { const k = trong(); if (k >= 0) V.oo[k].no = true; }
  for (let i = 0; i < cot; i++) { const k = trong(); if (k >= 0) { const q = tamO(V, k); V.oo[k].cot = tr.themVat({ loai: 'cotEU', u: u.ben, x: q.x, z: q.z, r: 0.7, V, mauMax: 0.25 * u.mauMax, dat: false, can: { x: q.x, z: q.z, r: 0.7, cua: u.ben, chan: true }, vo(t, v) { const i = V.oo.findIndex(o => o.cot === v); if (i >= 0) V.oo[i].cot = null; } }); } }
  u.nho.euV = V; tr.bao('euMo', { u: u.ben, x: p.x, z: p.z, so }); if (u.n.hopNhot && !lao) { V.nhot = NHOT; V.mo = true; V.trong = 0; (tr.hopV ??= []).push(V); giuTrong(tr, u, V); } return V;
}
/** Hộp Kín: ai lọt vào vùng trong 5 giây đầu thì vách khép lại sau lưng, lướt hay dịch chuyển cũng không ra được */
const NHOT = 5;
function giuTrong(tr, u, V) { for (const e of tr.dichs(u)) if (e.mau > 0 && !(V.trong & 1 << e.ben) && !(e.vang > 0) && Math.max(Math.abs(e.x - V.x), Math.abs(e.z - V.z)) < V.nua - e.r * 0.5) { V.trong |= 1 << e.ben; tr.bao('euKin', { u: u.ben, d: e.ben, x: V.x, z: V.z, r: V.nua }); tr.nhich(e, 0, 0); } }
function dat(V) { V.oo.forEach((o, i) => { if (o.cot) { const q = tamO(V, i); o.cot.x = o.cot.can.x = q.x; o.cot.z = o.cot.can.z = q.z; } }); }
function buocVung(tr, u, V) {
  if (u.mau <= 0) { V.het = 'tan'; return tanVung(tr, u, V); } const minh = trongVung(V, u);
  if (V.nhot > 0) { V.nhot -= DT; if (V.nhot > 0 && !V.het) giuTrong(tr, u, V); else { V.nhot = 0; tr.hopV = tr.hopV.filter(h => h !== V); tr.bao('euMoKin', { u: u.ben, x: V.x, z: V.z, r: V.nua }); } }
  if (u.n.khoiMang && !V.lao && !V.dung && !(V.nhot > 0)) { const dx = u.x - V.x, dz = u.z - V.z; if (dx || dz) { for (const v of tr.vat) if (v.loai === 'khoiVK' && v.V === V) { v.x += dx; v.z += dz; } V.x = u.x; V.z = u.z; V.oo.forEach((o, i) => { o.chet = oChet(tr, V, i); }); dat(V); } }
  V.con -= DT * (minh || V.lao || V.nhot > 0 ? 1 : 1.5); for (const o of V.oo) if (o.khoa > 0) { o.khoa -= DT; } 
  for (const e of tr.dichs(u)) { if (!(e.mau > 0)) continue; const i = oTai(V, e), k = i >= 0 && V.oo[i].khoa > 0; if (k && (e.nho.euCam || 0) < 1 && !tr.mien(e)) { e.nho.euCam = (e.nho.euCam || 0) + DT; e.cam = Math.max(e.cam || 0, 0.05); } }
  // khối vũ khí rơi: báo trước một giây, tối đa hai khối
  const moi = V.lao ? 2 : u.n.dungHen ? 2.2 : 3; if ((V.dem += DT) >= moi - 1 && !V.cho && tr.vat.filter(v => v.loai === 'khoiVK' && v.V === V && !v.het).length < 2) thaKhoi(tr, u, V, null); if (V.dem >= moi) { V.dem = 0; V.cho = false; }
  if (V.con <= 0 && !V.sup) { if (V.lao) return sup(tr, u, V); V.het = 'tan'; tanVung(tr, u, V); }
}
function layKhoi(u) { const n = u.nho, k = KHOI[(n.euTT || 0) % 4]; n.euTT = (n.euTT || 0) + 1; return k; }
export const khoiKe = u => KHOI[(u.nho.euTT || 0) % 4];
function thaKhoi(tr, u, V, o, bao = 1) {
  if (o === null) { const ds = V.oo.map((q, i) => i).filter(i => !V.oo[i].chet && !V.oo[i].cot && !V.oo[i].no && !tr.vat.some(v => v.loai === 'khoiVK' && !v.het && oTai(V, v) === i)); if (!ds.length) return; o = ds[Math.floor(tr.rnd() * ds.length)]; } V.cho = true; const p = tamO(V, o), loaiK = layKhoi(u);
  tr.themVat({ loai: 'khoiVK', u: u.ben, x: p.x, z: p.z, r: 0.45, V, k: loaiK, bao, dat: false, buoc(t, v) { if (v.t < v.bao) return; for (const e of t.tuong) if (e.mau > 0 && kc(e, v) < e.r + v.r) { if (e === u) { v.het = 'nhat'; nhanKhoi(t, u, v.k); return; } if ((e.ben - u.ben) % 2) { v.het = 'vo'; t.bao('euVoKhoi', { u: u.ben, x: v.x, z: v.z }); return; } } } });
}
function nhanKhoi(tr, u, k) { u.nho.euVK = { k, t: 6, con: u.n.hopDoi ? 2 : 1, dau: true }; tr.bao('euNhat', { u: u.ben, vk: k }); datTam(tr, u); }
/** Tầm và kiểu đánh theo chỗ đứng và khối đang cầm */
function datTam(tr, u) {
  const n = u.nho, V = vungCua(u), w = n.euVK?.k, trong = trongVung(V, u); if (n.euTrong !== trong || !n.euTamDa) { n.euTrong = trong; n.euTamDa = true; const C = n.euC; if (C) for (const k of ['s1', 's2', 's3']) u.gt.chieu[k] = C[trong ? 'trong' : 'ngoai'][k]; tr.bao('euDoi', { u: u.ben, trong }); }
  u.cs.tam = w === 'khien' ? 2.8 : w === 'sung' ? 5.6 : w === 'ngam' ? 7.4 : w === 'phao' ? 6.4 : trong ? 2.4 : 5; u.gt.danh.xa = w ? w !== 'khien' : !trong;
}
// ---------- đánh thường ----------
function danhKhoi(tr, u, g, d, k, he) {
  const h = g.khoa ? goc(u, d) : u.g; u.g = h; tr.bao('euBan', { u: u.ben, vk: k, huong: h });
  if (k === 'khien') { u.nho.euHuc = { t: 0.13, h, st: cs(u, 30, 5, 0.3) * he, da: false }; tr.taoKhien(u, cs(u, 50, 10, 0.3) * he, 3); return; }
  if (k === 'sung') { const V = vungCua(u); for (const l of [-0.14, 0, 0.14]) tr.banTen(u, { loai: 'an', hinh: 'danEU', huong: h + l, toc: 17, dai: 6, rong: 0.13, st: cs(u, 14, 3, 0.15) * he, loaiST: 'phep', V: trongVung(V, u) ? V : null, khiBay(t, _, p) { if (!p.V || p.nay || p.V.het) return; const x = p.x - p.V.x, z = p.z - p.V.z; if (Math.abs(x) > p.V.nua || Math.abs(z) > p.V.nua) { p.nay = true; const s = Math.sin(p.huong), c = Math.cos(p.huong); p.huong = Math.abs(x) > p.V.nua ? Math.atan2(-s, c) : Math.atan2(s, -c); t.bao('euNay', { x: p.x, z: p.z }); } } }); return; }
  if (k === 'ngam') { let dau = true; tr.bao('euTia', { u: u.ben, x: u.x, z: u.z, huong: h, dai: 8 }); for (const e of tr.dichs(u).filter(e => e.mau > 0).sort((a, b) => kc(a, u) - kc(b, u))) { const dx = e.x - u.x, dz = e.z - u.z, doc = dx * Math.sin(h) + dz * Math.cos(h), ngang = Math.abs(dx * Math.cos(h) - dz * Math.sin(h)); if (doc < 0 || doc > 8 + e.r || ngang > e.r + 0.16) continue; if (tr.satThuong(u, e, cs(u, 45, 8, 0.45) * he, 'phep', { chieu: 'an', huong: h }) && dau) { dau = false; kcE(tr, u, e, 'troi', 0.5); } } return; }
  const V = vungCua(u), i = trongVung(V, d) ? oTai(V, d) : -1, tam = i >= 0 ? tamO(V, i) : { x: d.x, z: d.z }, so = {}, st = cs(u, 25, 4, 0.25) * he, ds = [tam, ...[[O, 0], [-O, 0], [0, O], [0, -O]].map(([x, z]) => ({ x: tam.x + x, z: tam.z + z })).filter(p => i < 0 || (oTai(V, p) >= 0 && !V.oo[oTai(V, p)].chet)).sort((a, b) => kc(a, { x: d.x + d.vx * 0.6, z: d.z + d.vz * 0.6 }) - kc(b, { x: d.x + d.vx * 0.6, z: d.z + d.vz * 0.6 })).slice(0, 2)];
  ds.forEach((p, j) => tr.themVat({ loai: 'phaoEU', u: u.ben, x: p.x, z: p.z, r: 1, nguy: 1.2, nguyNang: 1, song: 0.6 + j * 0.12, dat: false, tan(t, v) { t.bao('euPhao', { x: v.x, z: v.z }); for (const e of t.dichs(u)) if (e.mau > 0 && Math.abs(e.x - v.x) < 1 + e.r * 0.5 && Math.abs(e.z - v.z) < 1 + e.r * 0.5 && (so[e.ben] = (so[e.ben] || 0) + 1) <= 2) t.satThuong(u, e, st, 'phep', { chieu: 'an', huong: goc(v, e) }); } }));
}
/** Đòn thứ ba của kiếm: chém cả hàng ô trước mặt */
function hangTruoc(V, u, h) { const s = Math.sin(h), c = Math.cos(h), ngang = Math.abs(s) > Math.abs(c), i = oTai(V, u), q = tamO(V, i); return ngang ? { ngang, z: q.z, dau: Math.sign(s), V } : { ngang, x: q.x, dau: Math.sign(c), V }; }
const trongHang = (H, e, u) => H.ngang ? Math.abs(e.z - H.z) < 1 + e.r * 0.6 && (e.x - u.x) * H.dau > -0.4 && Math.abs(e.x - H.V.x) < H.V.nua + e.r * 0.5 : Math.abs(e.x - H.x) < 1 + e.r * 0.6 && (e.z - u.z) * H.dau > -0.4 && Math.abs(e.z - H.V.z) < H.V.nua + e.r * 0.5;
// ---------- S4 ----------
function sup(tr, u, V, nhanh = false) {
  if (V.sup) return; V.sup = true; V.con = 9; delete u.lai.s4; tr.bao('euSup', { u: u.ben, x: V.x, z: V.z, r: V.nua, giay: nhanh ? 0.05 : 0.8 }); V.nguyNang = 3;
  if (!nhanh && u.n.cungSup) tr.moLai(u, 's4', 0.75, { ...u.gt.chieu.s4, kieu: 'cungSup', ten: 'Cùng Sụp Đổ', tung: 0.01, thu: 0.1, giu: false });
  tr.themVat({ loai: 'hen', u: u.ben, x: V.x, z: V.z, song: nhanh ? 0.05 : 0.8, dat: false, buoc(t, v) { if (V.noRoi) v.het = 'xong'; }, tan: t => noSup(t, u, V, nhanh ? 1.35 : 1) });
}
function noSup(tr, u, V, he) {
  if (V.noRoi || V.het) return; V.noRoi = true; const st = tr.stChieu(u, 's4') * he; tr.bao('euNoSup', { u: u.ben, x: V.x, z: V.z, r: V.nua });
  for (const e of tr.dichs(u)) { if (!(e.mau > 0) || !trongVung(V, e)) continue; const g = oGoc(V, oTai(V, e)), k = u.n.khoaLuoi; if (!g && !tr.mien(e)) { const q = { x: V.x + (e.x - V.x) * 0.12, z: V.z + (e.z - V.z) * 0.12 }; e.x = q.x; e.z = q.z; tr.nhich(e, 0, 0); } if (gay(tr, u, e, tranS4(u, e, st * (g ? k ? 0.75 : 0.5 : 1)), 's4') && !g) kcE(tr, u, e, 'choang', 0.9); }
  if (he > 1) for (const k of KHOI) { const d = tr.dich(u); if (d?.mau > 0) danhKhoi(tr, u, { khoa: true }, d, k, 1); } V.het = 'tan'; tanVung(tr, u, V);
}
/** Hai bước của S4 cộng lại không quá 65% máu tối đa */
function tranS4(u, e, st) { const n = e.nho; if (!(n.euS4t > u.soCuoi - 1) || n.euS4t !== u.soCuoi) { n.euS4t = u.soCuoi; n.euS4 = 0; } const s = Math.max(0, Math.min(st, 0.65 * e.mauMax - n.euS4)); n.euS4 += s; return s; }
/** Ô nên chọn: người chơi thì theo chỗ ngắm, máy thì tự tính */
const oNgam = (tr, V, u, g, y) => u.nguoi && y.ngam !== undefined && y.keo !== false ? oTai(V, diem(u, y.ngam, Math.min(g.c.xa, y.xa ?? 2))) : -1;
const dichVung = (tr, u, V) => tr.dichs(u).filter(e => e.mau > 0 && trongVung(V, e)).sort((a, b) => kc(a, u) - kc(b, u))[0];
function chonDoi(tr, u, V, o) {
  const e = dichVung(tr, u, V), a = oTai(V, e || u); if (a < 0) return null; const ok = i => i >= 0 && i !== a && !V.oo[i].chet && cachO(V, a, i) <= 2; if (ok(o)) return [a, o];
  const bom = V.oo.map((q, i) => i).filter(i => V.oo[i].no && ok(i)); if (bom.length && e) return [a, bom[0]]; const giua = Math.floor(V.so * V.so / 2); if (ok(giua) && !V.oo[giua].cot) return [a, giua]; const ds = V.oo.map((q, i) => i).filter(i => ok(i) && !V.oo[i].cot).sort((x, y) => cachO(V, y, a) - cachO(V, x, a)); return ds.length ? [a, ds[0]] : null;
}
/** Tráo mọi thứ đang đứng trên hai ô */
function trao(tr, u, [a, b]) {
  const V = vungCua(u); if (!V || V.sup) return; const A = tamO(V, a), B = tamO(V, b), dx = B.x - A.x, dz = B.z - A.z, st = tr.stChieu(u, 's2'); tr.bao('euTrao', { u: u.ben, a, b, x: A.x, z: A.z, x1: B.x, z1: B.z, id: V.id });
  const ai = tr.tuong.filter(e => e.mau > 0 && !e.bay && !(e.trongBung)).map(e => [e, oTai(V, e)]), vk = tr.vat.filter(v => v.loai === 'khoiVK' && v.V === V && !v.het).map(v => [v, oTai(V, v)]); [V.oo[a], V.oo[b]] = [V.oo[b], V.oo[a]]; V.oo[a].chet = oChet(tr, V, a); V.oo[b].chet = oChet(tr, V, b); dat(V);
  for (const [v, o] of vk) if (o === a) { v.x += dx; v.z += dz; } else if (o === b) { v.x -= dx; v.z -= dz; }
  for (const [e, o] of ai) { const s = o === a ? 1 : o === b ? -1 : 0; if (!s) continue; const dich = (e.ben - u.ben) % 2; if (dich && tr.mien(e)) { gay(tr, u, e, st, 's2'); continue; } hien(tr, e, e.x + dx * s, e.z + dz * s); if (dich) { if (gay(tr, u, e, st, 's2')) { kcE(tr, u, e, 'choang', 0.6); if (u.n.nenLun) tr.lamCham(e, 0.3, 2.1); } } }
}
function chonNo(tr, u, V, o) {
  const e = dichVung(tr, u, V), ra = [], them = i => { if (i >= 0 && !V.oo[i].chet && !ra.includes(i) && ra.length < 2) ra.push(i); }; them(o); if (e) { them(oTai(V, e)); them(oTai(V, { x: e.x + e.vx * 0.5, z: e.z + e.vz * 0.5 })); const q = tamO(V, oTai(V, e)), dx = e.x - q.x, dz = e.z - q.z; them(oTai(V, Math.abs(dx) > Math.abs(dz) ? { x: q.x + Math.sign(dx) * O, z: q.z } : { x: q.x, z: q.z + Math.sign(dz) * O })); } else them(oTai(V, u)); 
  const bom = V.oo.map((q, i) => i).filter(i => V.oo[i].no).sort((a, b) => e ? kc(tamO(V, a), e) - kc(tamO(V, b), e) : 0)[0]; return { ds: ra.filter(i => i !== bom), bom };
}
/** Người dùng chê quá yếu (29/12/2026): đánh ra máu, chịu đòn khá hơn, và trong Thiên Lao thì là sân nhà thật sự. [ngoài vùng, trong vùng, trong Thiên Lao] */
const HUT = [0.08, 0.16, 0.28], DAU = [1, 1.14, 1.28], DO = [1, 0.84, 0.68], NHANH = [0, 0.3, 0.5], HOI = [0, 0.25, 0.6];
const mucEU = u => vungCua(u)?.lao ? 2 : u.nho.euTrong ? 1 : 0;
/** Vùng tồn tại bao lâu theo cấp S1: 12 / 14 / 16 / 18 / 20 giây, cộng thêm nhờ Tam Trảm thì tối đa thêm 6 */
const giayVung = u => NGOAI.s1.giay[Math.max(1, u.capC.s1) - 1];
const NGOAI = {
  s1: { kieu: 'gieoKhoi', ten: 'Gieo Khối', phim: 'Q', loai: 'phep', hoi: bac(8, 6), mana: 35, tung: 0.14, thu: 0.24, xa: 6, dai: 6, rong: 0.28, giay: bac(12, 20), st: bac(50, 150), smpt: 0.5 },
  s2: { kieu: 'hoanDoi', ten: 'Hoán Đổi', phim: 'E', loai: 'phep', hoi: bac(12, 8), mana: 40, tung: 0.14, thu: 0.22, xa: 5, st: bac(70, 190), smpt: 0.5 },
  s3: { kieu: 'buocGay', ten: 'Bước Gãy', phim: 'F', loai: 'phep', luotDi: true, hoi: bac(12, 8), mana: 40, tung: 0.05, thu: 0.16, xa: 3.5, dai: 3.5, khien: bac(60, 180), smptK: 0.35, st: bac(40, 120), smpt: 0.3 },
};
const TRONG = {
  s1: { kieu: 'tamTram', ten: 'Tam Trảm', phim: 'Q', loai: 'phep', luotDi: true, tuThan: true, hoi: bac(8, 6), mana: 35, tung: 0.08, thu: 0.2, xa: 6, nhip: 0.12, st: bac(40, 110), smpt: 0.35 },
  s2: { kieu: 'doiO', ten: 'Dời Ô', phim: 'E', loai: 'phep', hoi: bac(12, 8), mana: 40, tung: 0.3, thu: 0.16, xa: 6, st: bac(70, 190), smpt: 0.5 },
  s3: { kieu: 'kichNo', ten: 'Kích Nổ', phim: 'F', loai: 'phep', hoi: bac(12, 8), mana: 40, tung: 0.12, thu: 0.16, xa: 6, bao: 0.5, st: bac(60, 180), smpt: 0.5 },
};
/** Nhánh Dời Từ Xa: đứng ngoài, trong 6 đv, giữ nút thì ra mặt trong. Trả về false khi còn đang giữ */
function giuNgoai(tr, u, g, y) { if (g.pha !== 'tich') return true; if (y.giu && g.t < g.c.tich) return false; const V = vungCua(u), giu = g.t >= g.c.tich && V && Math.max(Math.abs(u.x - V.x), Math.abs(u.z - V.z)) < V.nua + 6; if (giu) g.c = u.nho.euC.trong[g.ten]; g.pha = 'tung'; g.t = 0; return true; }
export default {
  id: 'euclid',
  tap: [{ ten: 'Mở vùng', hinh: '🧊', lam: (tr, u) => moVung(tr, u, trongSan(tr, diem(u, u.g, 2), 1), { bom: u.n.themBom ? 2 : 1, giay: 20 }), dang: u => !!vungCua(u) }, { ten: 'Khối kế tiếp', hinh: '🛡', lam: (tr, u) => nhanKhoi(tr, u, layKhoi(u)) }],
  so: {
    ten: 'Euclid', mau: 0x2fd6d0, mauChu: '#6feee8', chiso: { mau: [1400, 160], smvl: [53, 2.8], giap: [25, 3.6], khang: [31, 1.6], tocDanh: [0.68, 0.02], tocChay: 3.45, tam: 5, mana: [400, 45] },
    danh: { tung: 0.22, thu: 0.32, xa: true, tocDan: 15 }, noiTai: { ten: 'Không Gian Lập Thể' }, uuTien: ['s1', 's3', 's2'],
    chieu: { ...structuredClone(NGOAI), p: { kieu: 'tiepTe', ten: 'Tiếp Tế', phim: 'Shift', loai: 'phep', hoi: [16], mana: 0, tung: 0.01, thu: 0.05, tuThan: true, tuDo: false },
      s4: { kieu: 'thienLao', ten: 'Thiên Lao Lập Thể', phim: 'R', loai: 'phep', hoi: [120, 105, 90], mana: 100, tung: 0.24, bao: 0.8, thu: 0.24, xa: 8, vungXa: 5, vungR: 5, st1: [150, 225, 300], smpt1: 0.5, st: [300, 450, 600], smpt: 1 } },
  },
  tn(u) { const V = vungCua(u), r = []; if (V) r.push({ chu: Math.ceil(V.con) + 's', mau: u.nho.euTrong ? '#6feee8' : '#ff9a6a' }); return r; },
  dauMinh: (tr, u) => [{ hinh: 'khoiEU', nay: u.nho.euVK, ke: khoiKe(u) }],
  duoc(tr, u, k) {
    const V = vungCua(u); if (k === 's4') return !V?.lao; if (!u.nho.euTrong && k === 's2') return (V && trongVung(V, V) && !V.oo[Math.floor(V.so * V.so / 2)].chet && kc(u, V) < 9) || tr.dichs(u).some(e => e.mau > 0 && tr.thay(u, e) && kc(u, e) - e.r <= 5 && !e.bay); return !V?.sup || k === 'p';
  },
  banDanh(tr, u, g, d) {
    const n = u.nho, w = n.euVK; if (w && w.t > 0) { danhKhoi(tr, u, g, d, w.k, w.dau ? 1 : 0.6); w.dau = false; if (--w.con <= 0) n.euVK = null; n.euDemT = tr.t + 3; if (g.khoa && !d.loai) tr.bao('euDon', { u: u.ben, vk: w.k }); return; }
    n.euDem = n.euDemT > tr.t ? (n.euDem || 0) + 1 : 1; n.euDemT = tr.t + 3; const ba = n.euDem >= 3; if (ba) n.euDem = 0; const V = vungCua(u), trong = trongVung(V, u) || n.euTrong; n.euBa = ba && trong;
    if (!trong) { const dich = g.khoa && !(d.tang > 0) ? d : null, h = dich ? goc(u, d) : u.g; u.g = h; tr.banTen(u, { loai: 'thuong', hinh: 'khoiNem', st: u.cs.smvl, huong: h, dich, toc: 15, dai: 5 + (dich ? 4 : 0.5), rong: 0.16 }); return; }
    const h = g.khoa ? goc(u, d) : u.g; u.g = h; const H = ba && trongVung(V, u) ? hangTruoc(V, u, h) : null; tr.bao('euChem', { u: u.ben, huong: h, ba: !!H, ngang: H?.ngang, x: H ? (H.ngang ? V.x : H.x) : 0, z: H ? (H.ngang ? H.z : V.z) : 0, nua: V?.nua || 3, dem: g.dem });
    const trung = new Set(); if (g.khoa && tr.trongTam(u, d, 0.7)) trung.add(d); if (H) for (const e of tr.dichs(u)) if (e.mau > 0 && trongHang(H, e, u)) trung.add(e); for (const e of trung) tr.trungDanh(u, e, u.cs.smvl, goc(u, e)); n.euBa = false;
  },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (!n.euC) { n.euC = { ngoai: { s1: u.gt.chieu.s1, s2: u.gt.chieu.s2, s3: u.gt.chieu.s3 }, trong: structuredClone(TRONG) }; if (u.n.doiXa) for (const k of ['s2', 's3']) Object.assign(n.euC.ngoai[k], { giu: true, haiKieu: 'chạm: mặt ngoài; giữ: dùng ' + TRONG[k].ten + ' từ xa', tich: 0.26, cham: 0.2 }); }
      if (n.euVK && (n.euVK.t -= DT) <= 0) n.euVK = null; if (!u.gay || u.gay.ten !== 'danh') datTam(tr, u);
      const M = mucEU(u); if (M) { tr.tangTocDanh(u, 'kiemEU', NHANH[M], 0.1); for (const k of ['s1', 's2', 's3', 'p', ...(M < 2 ? ['s4'] : [])]) if (u.hoi[k] > 0) u.hoi[k] = Math.max(0, u.hoi[k] - HOI[M] * DT); }
      if (M === 2 && !n.euVK && !u.gay && !vungCua(u).sup && (n.euTuVK = (n.euTuVK || 0) + DT) >= 1.4) { n.euTuVK = 0; nhanKhoi(tr, u, layKhoi(u)); }                  // trong Thiên Lao, khối vũ khí tự bay vào tay
      const H = n.euHuc; if (H) { H.t -= DT; tr.nhich(u, Math.sin(H.h) * 2 * DT / 0.13, Math.cos(H.h) * 2 * DT / 0.13); if (!H.da) for (const e of tr.dichs(u)) if (e.mau > 0 && kc(e, u) < e.r + u.r + 0.35 && Math.abs(lechGoc(goc(u, e), H.h)) < 1.2) { H.da = true; tr.satThuong(u, e, H.st, 'phep', { chieu: 'an', huong: H.h }); tr.bao('euHucT', { u: u.ben, x: e.x, z: e.z }); break; } if (H.t <= 0) n.euHuc = null; }
      const V = vungCua(u); if (V) for (const e of tr.dichs(u)) { const i = oTai(V, e); if (i < 0 || !(V.oo[i].khoa > 0)) e.nho.euCam = 0; }
    },
    nhan: (tr, u) => DAU[mucEU(u)], giam: (tr, u) => DO[mucEU(u)],
    /** Hút máu mọi sát thương gây lên tướng: 8% ngoài vùng, 16% trong vùng, 28% trong Thiên Lao */
    daGay(tr, u, d, ca, chieu) { if (u.mau > 0 && d.cs && d !== u && !d.loai && chieu !== 'mon') tr.hoiMau(u, ca * HUT[mucEU(u)], true); },
    trungDanh(tr, u, d, ca) { if (u.nho.euTrong && u.n.nhaCuaTa) tr.hoiMau(u, ca * 0.12, true); },
    chet(tr, u) { dongVung(tr, u); return false; },
  },
  kieu: {
    gieoKhoi(tr, u, g, y, d) {
      if (y.ngam !== undefined && g.pha === 'tung') { u.g = y.ngam; if (y.xa) g.xa = Math.min(6, y.xa); } if (!hetDa(g)) return; const c = g.c, xa = u.nguoi && y.keo !== false ? Math.max(1.2, g.xa) : 6; tr.bao('euGieo', { u: u.ben });
      tr.banTen(u, { loai: 's1', hinh: 'khoiGieo', huong: u.g, toc: 6 / 0.35, dai: xa, rong: c.rong, st: 0, stVat: tr.stChieu(u, 's1'), khiTrung: (t, _, e, p) => gay(t, u, e, t.stChieu(u, 's1'), 's1', { huong: p.huong, ma: p.ma }), khiHet: (t, _, e, p) => { if (u.mau > 0) moVung(t, u, trongSan(t, p, 0.2), { giay: giayVung(u) * (u.n.khoiMang ? 0.6 : 1), bom: u.n.themBom ? 2 : 1 }); } }); tr.thuChieu(u, g);
    },
    tamTram(tr, u, g, y, d) {
      const c = g.c, V = vungCua(u); if (hetDa(g)) { g.pha = 'tramE'; g.t = c.nhip; g.n = 0; g.da = {}; g.max = u.n.tuTram ? 4 : 3; g.dau = V ? oNgam(tr, V, u, g, y) : -1; u.xuyen = true; } if (g.pha !== 'tramE') return; if (u.choang > 0 || !V) { u.xuyen = false; return tr.thuChieu(u, g); } if (g.t < c.nhip) return; g.t = 0;
      const ds = tr.dichs(u).filter(e => e.mau > 0 && trongVung(V, e) && !(e.vang > 0)).map(e => ({ e, o: oTai(V, e) })), khac = ds.filter(q => !g.da[q.o]), q = (khac.length ? khac : ds).sort((a, b) => (b.o === g.dau) - (a.o === g.dau) || kc(a.e, u) - kc(b.e, u))[0];
      if (!q) { if (!g.n) { const o = g.dau >= 0 && !V.oo[g.dau].chet ? g.dau : Math.floor(V.so * V.so / 2); if (!V.oo[o].chet) { const p = tamO(V, o); hien(tr, u, p.x, p.z); } u.hoi.s1 *= 0.5; tr.bao('euTram', { u: u.ben, x: u.x, z: u.z, n: 0 }); } u.xuyen = false; if (!V.lao) V.con = Math.min(Math.max(V.con, V.tran), V.con + (g.n ? 2 : 0)); return tr.thuChieu(u, g); }
      const e = q.e, h = goc(u, e), cu = { x: u.x, z: u.z }, p = diem(e, h + (g.n % 2 ? 0.5 : -0.5), e.r + u.r + 0.35); if (oTai(V, p) >= 0 && !V.oo[oTai(V, p)].chet) hien(tr, u, p.x, p.z); else { const r = diem(e, h + Math.PI, e.r + u.r + 0.3); hien(tr, u, r.x, r.z); } u.g = goc(u, e); g.da[q.o] = true; g.n++; const o = tamO(V, q.o); tr.bao('euTram', { u: u.ben, x: cu.x, z: cu.z, x1: u.x, z1: u.z, ox: o.x, oz: o.z, n: g.n });
      const st = tr.stChieu(u, 's1'); for (const a of ds) if (a.o === q.o) { const k = 'l' + a.e.ben; gay(tr, u, a.e, st * (g[k] ? u.n.tuTram ? 0.6 : 0.5 : 1), 's1'); g[k] = true; } if (g.n >= g.max) { u.xuyen = false; if (!V.lao) V.con = Math.min(Math.max(V.con, V.tran), V.con + 2); tr.thuChieu(u, g); }
    },
    hoanDoi(tr, u, g, y) {
      if (!giuNgoai(tr, u, g, y)) return; if (g.c.kieu !== 'hoanDoi') return; if (!hetDa(g)) return; const V = vungCua(u), e = tr.dichs(u).filter(e => e.mau > 0 && tr.thay(u, e) && !e.bay && !e.quaMep && !(e.vang > 0) && kc(u, e) - e.r <= 5).sort((a, b) => kc(u, a) - kc(u, b))[0];
      if (e) { const a = { x: u.x, z: u.z }, b = { x: e.x, z: e.z }, mien = tr.mien(e); tr.bao('euDoiCho', { u: u.ben, d: e.ben, x: a.x, z: a.z, x1: b.x, z1: b.z }); if (!mien) { u.x = b.x; u.z = b.z; e.x = a.x; e.z = a.z; for (const q of [u, e]) { q.x0 = q.x; q.z0 = q.z; tr.nhich(q, 0, 0); } } u.g = goc(u, e); if (gay(tr, u, e, tr.stChieu(u, 's2'), 's2')) kcE(tr, u, e, 'choang', 0.5); }
      else if (V) { const o = Math.floor(V.so * V.so / 2), p = tamO(V, o); if (!V.oo[o].chet) { hien(tr, u, p.x, p.z); tr.bao('euXuyen', { u: u.ben, x: u.x, z: u.z }); for (const q of tr.dichs(u)) if (q.mau > 0 && oTai(V, q) === o && gay(tr, u, q, tr.stChieu(u, 's2') * 0.5, 's2')) kcE(tr, u, q, 'choang', 0.5); } }
      tr.thuChieu(u, g);
    },
    doiO(tr, u, g, y) {
      const V = vungCua(u); if (g.pha === 'tung' && !g.cap) { if (!V || V.sup) return tr.thuChieu(u, g); g.cap = chonDoi(tr, u, V, oNgam(tr, V, u, g, y)); if (!g.cap) { u.hoi.s2 *= 0.5; return tr.thuChieu(u, g); } g.V = V; const [a, b] = g.cap.map(i => tamO(V, i)); u.g = goc(u, a); tr.bao('euBaoO', { u: u.ben, ds: g.cap, id: V.id, giay: g.c.tung, mau: 0 }); for (const p of [a, b]) tr.themVat({ loai: 'nguyO', u: u.ben, x: p.x, z: p.z, r: 1, nguy: 1.1, nguyNang: 1.2, song: g.c.tung, dat: false }); }
      if (!hetDa(g)) return; if (g.V === V) trao(tr, u, g.cap); tr.thuChieu(u, g);
    },
    buocGay(tr, u, g, y) {
      if (!giuNgoai(tr, u, g, y)) return; if (g.c.kieu !== 'buocGay') return; if (y.ngam !== undefined && g.pha === 'tung') u.g = y.ngam; if (!hetDa(g)) return; const cu = { x: u.x, z: u.z }, p = trongSan(tr, diem(u, u.nguoi || y.mx === undefined ? u.g : u.g, u.nguoi && y.keo !== false ? Math.min(3.5, Math.max(1, g.xa)) : 3.5), u.r + (tr.san.vuc ? 0.35 : 0)); hien(tr, u, p.x, p.z); tr.taoKhien(u, g.c.khien[u.capC.s3 - 1] + g.c.smptK * u.cs.smpt, 2.5); tr.bao('euBuoc', { u: u.ben, x: cu.x, z: cu.z, x1: u.x, z1: u.z });
      const st = tr.stChieu(u, 's3'); tr.themVat({ loai: 'khoiVoEU', u: u.ben, x: cu.x, z: cu.z, r: 1.5, nguy: 1.7, nguyNang: 1, song: 0.5, dat: false, tan: (t, v) => { t.bao('euVo', { x: v.x, z: v.z, r: 1.5 }); noTron(t, u, v.x, v.z, 1.5, st, { chieu: 's3' }); } }); tr.thuChieu(u, g);
    },
    kichNo(tr, u, g, y) {
      if (!hetDa(g)) return; const V = vungCua(u); if (!V || V.sup) return tr.thuChieu(u, g); const { ds, bom } = chonNo(tr, u, V, oNgam(tr, V, u, g, y)), het = [...ds, ...(bom === undefined ? [] : [bom])], c = g.c, st = tr.stChieu(u, 's3'); tr.bao('euBaoO', { u: u.ben, ds: het, id: V.id, giay: c.bao, mau: 1 }); u.nho.euKN = (u.nho.euKN || 0) + 1;
      const o = het.map(i => V.oo[i]); for (const q of o) { const p = tamO(V, V.oo.indexOf(q)); tr.themVat({ loai: 'nguyO', u: u.ben, x: p.x, z: p.z, r: 1, nguy: 1.15, nguyNang: 1.4, song: c.bao, dat: false }); }
      tr.themVat({ loai: 'hen', u: u.ben, x: V.x, z: V.z, song: c.bao, dat: false, tan: t => { if (V.het) return; for (const q of o) { const i = V.oo.indexOf(q), p = tamO(V, i), nong = q.no; q.no = false; q.khoa = 2; if (nong) q.khoa = 2; t.bao('euNoO', { u: u.ben, x: p.x, z: p.z, bom: nong }); if (q.cot) { t.danhVat; } for (const e of t.dichs(u)) if (e.mau > 0 && oTai(V, e) === i && gay(t, u, e, st * (nong ? 1.5 : 1), 's3') && nong) { kcE(t, u, e, 'choang', 0.5); u.nho.euKNb = (u.nho.euKNb || 0) + 1; } } } }); tr.thuChieu(u, g);
    },
    tiepTe(tr, u, g) {
      if (g.pha === 'thu') return;
      const V = vungCua(u), n = u.nho; if (g.lai) { const v = n.euThaP; n.euThaP = null; const k = layKhoi(u); if (v?.loai && !v.het) { v.k = k; tr.bao('euNhat', { u: u.ben, vk: k, doi: true }); } else if (n.euVK) nhanKhoi(tr, u, k); return tr.thuChieu(u, g); }
      if (trongVung(V, u) && !V.sup) { const a = oTai(V, u), ds = V.oo.map((q, i) => i).filter(i => i !== a && cachO(V, a, i) === 1 && !V.oo[i].chet && !V.oo[i].cot && !tr.dichs(u).some(e => oTai(V, e) === i)), cho = V.cho; thaKhoi(tr, u, V, ds.length ? ds.sort((x, y) => (V.oo[x].no - V.oo[y].no) || kc(tamO(V, x), u) - kc(tamO(V, y), u))[0] : null, 0.15); V.cho = cho; n.euThaP = tr.vat[tr.vat.length - 1]; } else nhanKhoi(tr, u, layKhoi(u)); if (u.n.chonMon) tr.moLai(u, 'p', 1, { ...g.c }); tr.thuChieu(u, g);
    },
    thienLao(tr, u, g, y) {
      const c = g.c; if (g.lai) { const V = vungCua(u); if (V?.lao) sup(tr, u, V); return tr.thuChieu(u, g); }
      if (y.ngam !== undefined && g.pha === 'tung') { u.g = y.ngam; if (y.xa) g.xa = Math.min(c.xa, y.xa); } if (hetDa(g)) { const e = tr.dich(u); g.pha = 'giamE'; g.t = 0; g.den = u.nguoi && y.keo !== false ? diemNgam(tr, u, g) : trongSan(tr, { x: e.x + e.vx * 0.5, z: e.z + e.vz * 0.5 }, 1); tr.bao('euGiam', { u: u.ben, x: g.den.x, z: g.den.z, giay: c.bao }); tr.themVat({ loai: 'nguyO', u: u.ben, x: g.den.x, z: g.den.z, r: 5, nguy: 5, nguyNang: 1.6, song: c.bao, dat: false }); return; }
      if (g.pha !== 'giamE' || g.t < c.bao) return; const p = g.den, i = Math.max(1, u.capC.s4) - 1, e = tr.dichs(u).filter(e => e.mau > 0 && !(e.vang > 0) && !e.trongBung && !e.hopKin && Math.max(Math.abs(e.x - p.x), Math.abs(e.z - p.z)) < 5 + e.r * 0.5).sort((a, b) => kc(a, p) - kc(b, p))[0];
      if (!e) { u.hoi.s4 *= 0.5; tr.bao('euHutLao', { u: u.ben, x: p.x, z: p.z }); return tr.thuChieu(u, g); }                      // không bắt được ai: khối vỡ, trả nửa hồi chiêu
      const q = tr.choCoi(u.ben), dx = q.x - p.x, dz = q.z - p.z, V = moVung(tr, u, q, { so: 5, giay: 9, bom: 4, cot: 3, lao: true, ngoai: { x: p.x, z: p.z }, tranh: [u, e].map(a => ({ x: q.x + kep(a.x - p.x, -4.5, 4.5), z: q.z + kep(a.z - p.z, -4.5, 4.5) })) }), st = c.st1[i] + c.smpt1 * u.cs.smpt;
      V.tanCoi = () => { V.het = 'tan'; tanVung(tr, u, V); }; tr.bao('euKhep', { u: u.ben, d: e.ben, x: p.x, z: p.z, dx, dz, r: 5 }); tr.vaoCoi(V, [u, e]); tr.themVat({ loai: 'hopEU', u: u.ben, x: p.x, z: p.z, r: 0.95, V, ds: [u.ben, e.ben], dat: false, buoc(t, v) { if (V.het) v.het = 'tan'; } });
      gay(tr, u, e, tranS4(u, e, st), 's4'); tr.hoiMau(u, 0.12 * u.mauMax + 0.1 * (u.mauMax - u.mau), 'chieu'); tr.taoKhien(u, 0.12 * u.mauMax + 0.6 * u.cs.smpt, 5); for (const k of ['s1', 's2', 's3']) u.hoi[k] = 0; u.nho.euTuVK = 0; nhanKhoi(tr, u, layKhoi(u)); if (!V.het) tr.moLai(u, 's4', 9, { ...c, luotDi: false, xa: 0, tung: 0.01, thu: 0.1 }, { sau: 3 }); u.gay = g; tr.thuChieu(u, g);
    },
    cungSup(tr, u, g) { if (g.pha === 'thu') return; const V = vungCua(u); if (V?.lao && !V.noRoi) { tr.bao('euCung', { u: u.ben }); u.mau = Math.max(1, u.mau * 0.75); noSup(tr, u, V, 1.35); } tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'luoiMong', ten: 'Lưỡi Mỏng', mota: 'Đòn kiếm thứ ba thêm 15% SMPT' }, { id: 'themBom', ten: 'Thêm Bom', mota: 'Vùng thường có 2 Ô Nổ' }, { id: 'dungHen', ten: 'Đúng Hẹn', mota: 'Khối vũ khí rơi mỗi 2,2s' }],
    6: [{ id: 'nhaCuaTa', ten: 'Nhà Của Ta', mota: 'Trong vùng, đòn kiếm hồi thêm 12% sát thương gây ra' }, { id: 'nenLun', ten: 'Nền Lún', mota: 'Địch vừa bị dời bị chậm 30% trong 1,5s sau khi hết choáng' }, { id: 'hopDoi', ten: 'Hộp Đôi', mota: 'Mỗi khối vũ khí dùng được 2 đòn, đòn sau 60%' }, { id: 'hopNhot', ten: 'Hộp Kín', mota: 'Địch đứng trong vùng, hoặc bước vào, trong 5s đầu thì bị nhốt lại: đi, lướt, dịch chuyển đều không ra được cho tới khi hết 5s đó' }],
    9: [{ id: 'tuTram', ten: 'Tứ Trảm', mota: 'Tam Trảm thêm 1 nhát, trúng cùng người thì 60% thay vì 50%' }, { id: 'doiXa', ten: 'Dời Từ Xa', mota: 'Đứng ngoài vùng trong 6 đv, giữ nút thì vẫn dùng được Dời Ô và Kích Nổ' }, { id: 'chonMon', ten: 'Chọn Món', mota: 'Bấm Tiếp Tế lần hai trong 1s để bỏ qua khối đó, lấy khối sau' }],
    12: [{ id: 'khoiMang', ten: 'Khối Mang Theo', mota: 'Vùng thường đi theo Euclid, nhưng thời gian còn 60%' }, { id: 'khoaLuoi', ten: 'Khóa Cả Lưới', mota: 'Ô góc không còn an toàn: Sụp Đổ gây 75% ở góc' }, { id: 'cungSup', ten: 'Cùng Sụp Đổ', mota: 'Trong lúc Sụp Đổ đang báo, bấm S4 lần nữa: trả 25% máu hiện có, vùng gấp ngay, đau thêm 35%, bốn khối vũ khí bắn cùng lúc' }],
  },
  lenh: { ten: 'Mở vùng', hinh: '🧊', chieu: 's1', mota: 'Gieo Khối rồi bước vào đánh trong đó' },
  may: { loi: ['apSat', 'canBang'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 1], 6: [3, 0], 9: [0, 0], 12: [0, 1] } },
  /** Địch của Euclid: vùng nở thì bước ra; bị nhốt thì đứng ô góc khi sắp sụp */
  gap(tran, u, d, m, y, di) {
    const V = vungCua(d); if (!V || !trongVung(V, u) || u.gay || u.mau <= 0) return; if (V.sup) { const g = [0, V.so - 1, V.so * (V.so - 1), V.so * V.so - 1].filter(i => !V.oo[i].chet).map(i => tamO(V, i)).sort((a, b) => kc(a, u) - kc(b, u))[0]; if (g) Object.assign(y, di(tran, u, d, m, { cuLy: 1, toi: g })); return; }
    if (V.lao || V.nhot > 0.6 || (!u.gt.danh.xa && kc(u, d) < 3)) return; const x = u.x - V.x, z = u.z - V.z, q = Math.abs(x) > Math.abs(z) ? { x: V.x + Math.sign(x || 1) * (V.nua + 1.2), z: u.z } : { x: u.x, z: V.z + Math.sign(z || 1) * (V.nua + 1.2) }; if (Math.abs(q.x) < tran.bien.w - 0.7 && Math.abs(q.z) < tran.bien.h - 0.7) Object.assign(y, di(tran, u, d, m, { cuLy: 1, toi: q }));
  },
  nghi: nghiChung({
    vong: true, neKhien: 3.4, quaKhien: true, tha: o => o.u.gay.t > 0.3, giu: o => !!o.y.euGiu,
    cuLy(o) { return o.u.nho.euVK ? o.u.cs.tam - 0.4 : o.u.nho.euTrong || vungCua(o.u) ? 1.6 : o.u.hoi.s1 < 0.6 ? 3.6 : 4.8; },
    toi(o) {
      const { u, d, tran, k } = o, V = vungCua(u); if (!V) return null; const gan = Math.max(Math.abs(d.x - V.x), Math.abs(d.z - V.z)) < V.nua + 1.4, vk = !u.nho.euVK && tran.vat.filter(v => v.loai === 'khoiVK' && v.V === V && !v.het && v.t > v.bao - 0.5 && kc(v, u) < 3.6 && kc(v, d) > 1.1).sort((a, b) => kc(a, u) - kc(b, u))[0];
      if (vk && (k > 2.2 || kc(vk, u) < 1.3)) return { x: vk.x, z: vk.z }; if (!gan || !trongVung(V, u)) { if (gan && trongVung(V, d)) return null; return { x: V.x + kep(d.x - V.x, -V.nua + 0.9, V.nua - 0.9) * 0.6, z: V.z + kep(d.z - V.z, -V.nua + 0.9, V.nua - 0.9) * 0.6 }; } return null;
    },
    chon(o) {
      const { u, d, k, co, y, mauU, mauD, mep } = o, V = vungCua(u), kk = k - d.r, trong = u.nho.euTrong, dt = V && trongVung(V, d), kcd = d.choang > 0.15 || d.troi > 0.15; y.euGiu = false;
      if (V?.lao && !V.sup && u.lai.s4 && V.t > 3 && dt && !oGoc(V, oTai(V, d)) && (kcd || d.cam > 0 || V.con < 1.4 || mauD < 0.3)) return 's4'; if (V?.lao && V.sup && u.lai.s4 && mauU > 0.5 && dt && mauD < 0.45 && !oGoc(V, oTai(V, d))) return 's4';
      if (co('s4') && !V?.lao && kk < 8 && mauU > 0.35 && mauD < 0.75 && mauD > 0.12 && (kcd || kk < 3 || !Object.entries(d.gt.chieu).some(([q, c]) => c.luotDi && o.hoiD(q) < 0.5))) return 's4';
      if (co('p') && !u.nho.euVK && kk < 6.5) return 'p';
      if (trong) { const bom = V && V.oo.some(q => q.no), od = dt ? oTai(V, d) : -1; if (dt) { if (co('s3') && (kcd || (od >= 0 && V.oo[od].no) || d.gay || (!bom && kk < 3))) return 's3'; if (co('s2') && (!co('s3') || bom) && !(od >= 0 && V.oo[od].no)) return 's2'; if (co('s1')) return 's1'; if (co('s3')) return 's3'; } return null; }
      if (co('s2') && !V && kk < 2.6 && (dangRaChieu(o) || mauU < 0.7 || !d.gt.danh.xa) && !(mep !== undefined && o.tran.san.vuc && mep < 2.2)) return 's2'; if (co('s2') && V && !dt && kk > 5 && kc(u, V) < 8 && kc(u, V) > 3.4) return 's2';
      if (co('s1') && !V && kk < (d.gay || kcd ? 5.6 : 4.3) && o.nhin) return 's1'; if (co('s3') && kk < 2.4 && mauU < 0.5) return 's3'; return null;
    },
  }),
};
