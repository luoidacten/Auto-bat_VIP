// ROXIE & T-ZERO, thợ máy. Luật theo 6_TUONG_MAU.md mục 6.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi } from '../toan.js';
import { hetDa, vung, quat, luotQua, noTron } from '../chieuchung.js';
import { nghiChung, xaTuong } from '../maychung.js';

const capR = u => Math.max(1, u.nho.capR || u.capC.s4), SO = { dam: [50, 80, 110], lua: [100, 150, 200], huc: [70, 110, 150], mau: [500, 850, 1200], thu: [50, 70, 90], no: [120, 180, 240] };
const mauRobot = u => (SO.mau[capR(u) - 1] + 0.5 * u.cs.smpt) * (u.n.giaCo ? 1.3 : 1);
const uPhao = (tr, u) => tr.vat.filter(v => v.loai === 'uPhao' && v.u === u.ben && !v.het);
const robot = (tr, u) => tr.vat.find(v => v.loai === 'tzero' && v.u === u.ben && !v.het);
const coRobot = (tr, u) => u.dang === 'tzero' || !!robot(tr, u);
const roiBanh = (tr, u, x, z) => {
  const W = tr.bien.w - 0.8, H = tr.bien.h - 0.8; tr.themVat({
    loai: 'banhRang', u: u.ben, x: Math.max(-W, Math.min(W, x)), z: Math.max(-H, Math.min(H, z)), r: 0.35, song: 15, dat: false, buoc(t, v) {
      const n = u.nho, k = kc(u, v), d = t.dich(u); if (u.mau <= 0) return; if (v.t < 0.25) return;
      if (n.banh < 6 && u.n.tuTinh && k < 3 && k > 0.5) { v.x += (u.x - v.x) / k * 7 * DT; v.z += (u.z - v.z) / k * 7 * DT; }
      if (k < 0.85 && n.banh < 6) { n.banh++; v.het = 'nhat'; t.bao('roNhat', { u: u.ben }); } else if (d.mau > 0 && !(d.vang > 0) && kc(d, v) < 0.7) v.het = 'giam';
    } });
};
function dungU(tr, u) {
  const ds = uPhao(tr, u), phu = ds.length > 0, p = diem(u, u.g, 1.1), v = tr.themVat({
    loai: 'uPhao', u: u.ben, x: p.x, z: p.z, r: 0.45, mauMax: 350 + 50 * u.cap, giap: 25, song: 20, ban: 0.4, buoc(t, w) {
      const d = t.dich(u); if (u.mau <= 0) return void (w.het = 'tan'); if ((w.ban -= DT) > 0 || d.mau <= 0 || d.vang > 0 || !t.thay(w, d) || kc(w, d) > 7.2 || t.biChan(w, d)) return; w.ban = 1; w.g = goc(w, d); w.giat = t.t;
      t.banTen(u, { tu: w, loai: 'uPhao', hinh: 'phaoNho', huong: w.g, dich: d, toc: 17, dai: 9, rong: 0.15, st: (12 + 2 * u.cap + 0.2 * u.cs.smpt) * (phu ? 0.6 : 1), loaiST: 'phep' });
    } }); tr.chamVat(v) && tr.nhich(v, 0, 0); return v;
}
/** Nổ robot: dùng cho cả lúc hết máu lẫn Tự Hủy */
function noRobot(tr, u, x, z, he = 1) { const r = 3 * (u.n.quaTai ? 1.5 : 1); tr.bao('roNoLon', { u: u.ben, x, z, r }); noTron(tr, u, x, z, r, (SO.no[capR(u) - 1] + 0.4 * u.cs.smpt) * he, { chieu: 'p', day: u.n.quaTai ? 3 : 0 }); }

const boRobot = u => ({
  s1: { kieu: 'tzDam', ten: 'Đấm Thép', phim: 'Q', loai: 'phep', hoi: [1.6 * 0.75], mana: 0, tung: 0.25, tam: 2.4, goc: 100, st: SO.dam, smpt: 0.25, day: 1, thu: 0.25 },
  s2: { kieu: 'tzLua', ten: 'Phun Lửa', phim: 'E', loai: 'phep', hoi: [6 * 0.75], mana: 0, tung: 0.3, tam: 4, goc: 60, st: SO.lua, smpt: 0.4, giay: 1, thu: 0.2, di: 0.4 },
  s3: { kieu: 'tzHuc', ten: 'Húc', phim: 'F', loai: 'phep', luotDi: true, hoi: [9 * 0.75], mana: 0, tung: 0.3, dai: 4, rong: 0.7, toc: 15, st: SO.huc, smpt: 0.3, day: 2.5, thu: 0.3 },
  s4: { ...u.gt.chieu.s4 }, p: { ...u.gt.chieu.p, ten: 'Tự Hủy' },
});
function vaoRobot(tr, u) {
  const n = u.nho, m = mauRobot(u), t = SO.thu[capR(u) - 1]; n.capR = u.capC.s4; n.cu = { chieu: u.gt.chieu, danh: u.gt.danh, tam: u.cs.tam, toc: u.cs.tocChay, capC: u.capC, hoi: { ...u.hoi }, luc: tr.t };
  u.gt.chieu = boRobot(u); u.capC = { s1: n.capR, s2: n.capR, s3: n.capR, s4: n.capR, p: 1 }; Object.assign(u.hoi, { danh: 0.3, s1: 0.3, s2: 0.5, s3: 0.8, p: 1 }); u.gt.danh = { tung: 0.3, thu: 0.3, xa: false }; u.cs.tam = 2; u.cs.tocChay = 3.2; u.dang = 'tzero';
  u.vo = { mau: m, mauMax: m, giap: t, khang: t, khangDay: 0.4, rot: true, no: (t2, w, roi) => raRobot(t2, w, roi) }; tr.bao('doiBo', { u: u.ben, dang: 'tzero' });
}
function raRobot(tr, u, roi = false) {
  const n = u.nho, c = n.cu; if (!c) return; n.cu = null; const qua = tr.t - c.luc, x = u.x, z = u.z; u.vo = null; u.dang = null; u.gay = null; u.bay = null; tr.giaiKC(u);
  u.gt.chieu = c.chieu; u.gt.danh = c.danh; u.cs.tam = c.tam; u.cs.tocChay = c.toc; u.capC = c.capC; for (const k in c.hoi) if (k !== 'phep' && k !== 'tb') u.hoi[k] = Math.max(0, c.hoi[k] - qua); u.hoi.s4 = tr.hoiCua(u, 's4'); u.hoi.p = 1; u.mienST = 0.5;
  tr.bao('doiBo', { u: u.ben, dang: null }); if (roi) return; noRobot(tr, u, x, z); tr.luot(u, goc(tr.dich(u), u), 3); u.tung = u.tungLau = 0.5;
}
/** Đấu Tập: gọi T-Zero theo kiểu nào cũng được, không cần chọn nhánh */
function tapTZ(tr, u, kieu) {
  if (u.dang === 'tzero') raRobot(tr, u, true); const r = robot(tr, u); if (r) r.het = 'tat'; for (const k of ['tuHanh', 'cyborg', 'buongLai']) u.n[k] = k === kieu; u.capC.s4 = Math.max(1, u.capC.s4); u.nho.capR = u.capC.s4; u.nho.manh = 3; u.epC = { k: 's4', t: 0 };
}
/** T-Zero tự đánh: thân thứ hai có máu riêng */
function thaRobot(tr, u) {
  const m = mauRobot(u) * 0.8, t = SO.thu[capR(u) - 1], p = diem(u, u.g, 1.3), L = capR(u) - 1, X = 0.8, st = (k, h) => (SO[k][L] + h * u.cs.smpt) * X;
  const v = tr.themVat({ loai: 'tzero', lon: true, u: u.ben, x: p.x, z: p.z, g: u.g, r: 0.65, mauMax: m, giap: t, hoi: { dam: 0.8, lua: 1.5, huc: 1 }, viec: null, vx: 0, vz: 0,
    vo(t2, w) { if (w.het !== 'rot') noRobot(t2, u, w.x, w.z, 0.8); u.hoi.s4 = t2.hoiCua(u, 's4'); },
    buoc(t2, w) {
      const d = t2.dich(u); w.g0 = w.g; w.vx = w.vz = 0; if (u.mau <= 0) return void (w.het = 'tat'); for (const k in w.hoi) w.hoi[k] -= DT; if (w.t < 0.6 || d.mau <= 0 || d.vang > 0) return; const V = w.viec, k = kc(w, d), mep = k - d.r - w.r;
      if (V) {
        V.t += DT; const H = o => ({ x: w.x, z: w.z, g: w.g, ...o }), danh = (s, day, e = d) => { t2.satThuong(u, e, s, 'phep', { chieu: 'tzero', huong: w.g }); if (day) t2.day(e, w.g, day, u); };
        if (V.ten === 'dam') { if (!V.da && V.t > 0.25) { V.da = true; const c = t2.quetTrung(u, H({ tam: 2.4, goc: 100 }), 0, { vat: false }); t2.bao('tzDam', { u: u.ben, x: w.x, z: w.z, huong: w.g, trung: c }); for (const e of c || []) danh(st('dam', 0.25), 1, e); } if (V.t > 0.5) w.viec = null; }
        if (V.ten === 'lua') { if (V.t > 0.3 + (V.n || 0) * 0.25) { V.n = (V.n || 0) + 1; w.g = xoayToi(w.g, goc(w, d), 0.25); const tron = u.n.vongXoay && t2.t - (w.hucLuc || -9) < 3, h = tron ? { x: w.x, z: w.z, r: 3 } : H({ tam: 4, goc: 60 }); t2.bao('tzLua', { u: u.ben, x: w.x, z: w.z, huong: w.g, tron }); for (const e of t2.quetTrung(u, h, 0, { vat: false }) || []) { danh(st('lua', 0.4) / 4, 0, e); if (tron && V.n === 1) t2.hatTung(e, 0.75); } } if (V.t > 1.3) w.viec = null; }
        if (V.ten === 'huc') { if (V.t > 0.3 && !V.xong) { if (!V.di) t2.bao('tzHuc', { u: u.ben, x: w.x, z: w.z, huong: w.g }); const s = 15 * DT, vuong = t2.nhich(w, Math.sin(w.g) * s, Math.cos(w.g) * s); V.di = (V.di || 0) + s; w.hucLuc = t2.t; if (kc(w, d) < w.r + d.r + 0.25) { V.xong = true; V.t = 1; t2.bao('tzTrung', { u: u.ben, x: d.x, z: d.z, huong: w.g }); danh(st('huc', 0.3), 2.5); } else if (V.di >= 4 || vuong) { V.xong = true; V.t = 1; } } if (V.t > 1.25) w.viec = null; }
        return;
      }
      const thay = t2.thay(w, d); if (!thay) return; w.g = xoayToi(w.g, goc(w, d), 6 * DT); const gan = t2.biChan(w, d, 0.4);
      if (w.hoi.huc <= 0 && mep > 0.8 && mep < 3.4 && !gan) { w.viec = { ten: 'huc', t: 0 }; w.hoi.huc = 9; w.g = goc(w, d); } else if (w.hoi.lua <= 0 && mep < 2.6) { w.viec = { ten: 'lua', t: 0 }; w.hoi.lua = 6; w.g = goc(w, d); } else if (w.hoi.dam <= 0 && mep < 1.3) { w.viec = { ten: 'dam', t: 0 }; w.hoi.dam = 1.6; w.g = goc(w, d); }
      else if (mep > 0.7 && !phaoDai(t2, u, w, d)) { const g = goc(w, d) + (gan ? 0.8 : 0); w.vx = Math.sin(g) * 3.2; w.vz = Math.cos(g) * 3.2; t2.nhich(w, w.vx * DT, w.vz * DT); }
    } }); v.g0 = v.g; return v;
}
/** Pháo Đài: robot (hoặc vai Cyborg) bắn pháo xa. Trả về true nếu đang đứng yên để bắn */
function phaoDai(tr, u, v, d, nhip = 1.5) {
  if (!u.n.phaoDai || kc(v, d) > 10 || kc(v, d) < 4.2 || tr.biChan(v, d) || !tr.thay(u, d)) return false; const n = u.nho; n.phao ??= 0; if (tr.t >= n.phao) { n.phao = tr.t + nhip; tr.banTen(u, { tu: v, loai: 'phaoDai', hinh: 'phaoTo', huong: goc(v, d), toc: 20, dai: 10.5, rong: 0.3, st: 0, no: { r: 1.2, st: 100 + 0.35 * u.cs.smpt, chieu: 'phaoDai' } }); } return true;
}

export default {
  id: 'roxie',
  tap: [{ ten: 'Ngồi lái T-Zero', hinh: '🤖', dang: u => u.dang === 'tzero', canLai: u => u.dang === 'cyborg', lam: (tr, u) => u.dang === 'tzero' ? raRobot(tr, u) : tapTZ(tr, u, 'buongLai') }, { ten: 'T-Zero tự đánh', hinh: '🦾', canLai: u => u.dang === 'cyborg', lam: (tr, u) => tapTZ(tr, u, 'tuHanh') }, { ten: 'Cyborg', hinh: '⚙️', dang: u => u.dang === 'cyborg', canLai: u => u.dang === 'cyborg', lam: (tr, u) => tapTZ(tr, u, 'cyborg') }, { ten: 'Đủ mảnh ghép', hinh: '🔩', lam(tr, u) { u.nho.manh = 3; u.nho.banh = 6; } }],      // nút ở Đấu Tập
  so: {
    ten: 'Roxie', mau: 0xffb030,
    chiso: { mau: [1400, 165], smvl: [58, 3], giap: [28, 3.9], khang: [30, 1.5], tocDanh: [0.63, 1.5], tocChay: 3.35, tam: 5, mana: [0, 0] },
    danh: { tung: 0.22, thu: 0.24, xa: true, tocDan: 18 }, noiTai: { ten: 'Bánh Răng' }, uuTien: ['s1', 's2', 's3'], thoat: 's3',
    chieu: {
      s1: { kieu: 'khaiHoa', ten: 'Khai Hỏa', phim: 'Q', loai: 'phep', hoi: [3], mana: 0, tung: 0.12, dai: 7, rong: 0.3, no: 1.1, tocDan: 18, st: [70, 95, 120, 145, 170], smpt: 0.5, thu: 0.22 },
      s2: { kieu: 'khaiTam', ten: 'Khai Tâm', phim: 'E', loai: 'phep', hoi: [7, 6.5, 6, 5.5, 5], mana: 0, tung: 0.1, dai: 5.5, rong: 0.3, tocDan: 13, no: 2.5, st: [90, 130, 170, 210, 250], smpt: 0.5, day: 2, thu: 0.2 },
      s3: { kieu: 'batNgo', ten: 'Bất Ngờ Chưa', phim: 'F', loai: 'phep', hoi: [14, 13, 12, 11, 10], mana: 0, tung: 0.05, lui: 3, bay: 0.32, tam: 2, st: [80, 120, 160, 200, 240], smpt: 0.4, choang: 0.7, thu: 0.2 },
      s4: { kieu: 'goiTZ', ten: 'Thiết Vệ T-Zero', phim: 'R', loai: 'phep', hoi: [70, 60, 50], mana: 0, tung: 0.6, st: [200, 300, 400], smpt: 0.7, vungXa: 3, day: 2, thu: 0.2, tuThan: true, liLuc: true },
      p: { kieu: 'giaCong', ten: 'Gia Công', phim: 'Shift', hoi: [3], mana: 0, tung: 0.25, st0: 0, stCap: 0, thu: 0.1, di: 0.7, tuThan: true },
    },
  },
  tn: u => [{ n: u.nho.banh, max: 6, mau: '#ffb030' }, { n: u.nho.manh, max: 3, mau: '#8fd8ff' }],
  duTN(u) { u.nho.banh = Math.max(u.nho.banh, 3); },
  dau(u) { Object.assign(u.nho, { banh: 3, manh: u.cap >= 6 ? 2 : 0, roi: 3, capR: 0 }); if (!u.n.tuHanh && !u.n.cyborg) u.n.buongLai = true; },
  duoc(tr, u, k) { const n = u.nho; return k === 's4' ? n.manh >= 3 && !coRobot(tr, u) && !n.cyb : k === 'p' ? coRobot(tr, u) || (n.cyb && u.n.quaTai && u.khien.includes(n.cyb)) || (n.banh >= 3 && n.manh < 3) : true; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, d = tr.dich(u); if ((n.roi -= DT) <= 0) { n.roi = 3; const g = tr.rnd() * 6.28, k = 1.2 + tr.rnd() * 1.4; roiBanh(tr, u, u.x + Math.sin(g) * k, u.z + Math.cos(g) * k); }
      if (n.toc !== n.banh) { n.toc = n.banh; n.nhanh ??= { m: 0, t: 1e9 }; n.nhanh.m = 0.03 * n.banh; if (!u.nhanh.includes(n.nhanh)) u.nhanh.push(n.nhanh); }
      if (coRobot(tr, u)) u.hoi.s4 = Math.max(u.hoi.s4, 1);
      if (u.dang === 'tzero' && !u.gay && Math.hypot(u.vx, u.vz) < 0.1 && d.mau > 0) phaoDai(tr, u, u, d);
      if (n.cyb && d.mau > 0) { phaoDai(tr, u, u, d, 2.5); if (u.n.vongXoay && tr.t >= (n.vong || 0) && kc(u, d) < 3.2) { n.vong = tr.t + 6; tr.bao('tzLua', { u: u.ben, x: u.x, z: u.z, huong: u.g, tron: true }); noTron(tr, u, u.x, u.z, 3, SO.lua[capR(u) - 1] * 0.6 + 0.3 * u.cs.smpt, { chieu: 'mon', sau: e => tr.hatTung(e, 0.5) }); } }
    },
    danh(tr, u, d, o) { if (u.nho.cyb) o.st += 0.3 * u.cs.smpt; },
    trungChieu(tr, u, d) { if (u.n.tuTruong && tr.t >= (u.nho.tuT || 0)) { u.nho.tuT = tr.t + 3; const g = goc(d, u); roiBanh(tr, u, d.x + Math.sin(g) * 1.6, d.z + Math.cos(g) * 1.6); } },
  },
  kieu: {
    khaiHoa(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho, can = u.n.lapRap ? 1 : 2, ds = uPhao(tr, u); if (n.banh >= can && ds.length < (u.n.toiTan ? 2 : 1)) { n.banh -= can; dungU(tr, u); tr.bao('roDungU', { u: u.ben }); }
      tr.banTen(u, { loai: 's1', hinh: 'phaoTo', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, no: { r: c.no, st: tr.stChieu(u, 's1') } }); tr.thuChieu(u, g);
    },
    khaiTam(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, ds = uPhao(tr, u), st = tr.stChieu(u, 's2');
      if (ds.length) { const v = ds.sort((a, b) => kc(a, tr.dich(u)) - kc(b, tr.dich(u)))[0]; v.het = 'no'; tr.bao('roNo', { u: u.ben, x: v.x, z: v.z, r: c.no }); noTron(tr, u, v.x, v.z, c.no, st, { chieu: 's2', day: c.day }); u.nho.banh = Math.min(6, u.nho.banh + 2); }
      else tr.banTen(u, { loai: 's2', hinh: 'min', huong: u.g, toc: c.tocDan, dai: Math.min(c.dai, Math.max(2, g.xa)), rong: c.rong, no: { r: 2, st: st * 0.6 } }); tr.thuChieu(u, g);
    },
    batNgo(tr, u, g) {
      const c = g.c; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; const x = u.x, z = u.z, st = tr.stChieu(u, 's3'); tr.bao('nhay', { u: u.ben, huong: u.g }); tr.themVat({ loai: 'hopQua', u: u.ben, x, z, r: 0.4, nguy: c.tam, song: 0.4, dat: false, tan(t) { t.bao('roNo', { u: u.ben, x, z, r: c.tam, qua: true }); noTron(t, u, x, z, c.tam, st, { chieu: 's3', sau: d => t.choang(d, u.n.xungDien ? 1.1 : c.choang) }); } }); }
      if (g.pha !== 'nhay') return; const s = c.lui * DT / c.bay; tr.nhich(u, -Math.sin(u.g) * s, -Math.cos(u.g) * s); if (g.t >= c.bay) { tr.bao('dapDat', { u: u.ben }); tr.thuChieu(u, g); }
    },
    giaCong(tr, u, g) {
      if (!hetDa(g)) return; const n = u.nho; if (u.dang === 'tzero') return raRobot(tr, u); const r = robot(tr, u); if (r) { r.het = 'vo'; r.vo(tr, r); } else if (n.cyb && u.khien.includes(n.cyb)) { const v = n.cyb.v; n.cyb.v = 0; tr.bao('roNoLon', { u: u.ben, x: u.x, z: u.z, r: 4.5 }); noTron(tr, u, u.x, u.z, 4.5, v * 0.6, { chieu: 'p', day: 3 }); }
      else { n.banh -= 3; n.manh++; tr.bao('roGhep', { u: u.ben, n: n.manh }); } tr.thuChieu(u, g);
    },
    goiTZ(tr, u, g) {
      if (!hetDa(g)) return; const n = u.nho; n.manh = 0; n.capR = u.capC.s4; tr.bao('roGoi', { u: u.ben, cach: u.n.tuHanh ? 'tuHanh' : u.n.cyborg ? 'cyborg' : 'buongLai' }); u.no = 1.5; tr.thuChieu(u, g); const R = u.n.tuHanh ? diem(u, u.g, 1.3) : { x: u.x, z: u.z }; tr.bao('roDap', { u: u.ben, x: R.x, z: R.z, r: g.c.vungXa }); noTron(tr, u, R.x, R.z, g.c.vungXa, tr.stChieu(u, 's4'), { chieu: 's4', day: g.c.day });
      if (u.n.tuHanh) thaRobot(tr, u); else if (u.n.cyborg) { n.cyb = tr.taoKhien(u, mauRobot(u) * 0.6, 999); u.cs.giap += 20; u.cs.khang += 20; u.cs.tam = 2; u.gt.danh = { tung: 0.24, thu: 0.24, xa: false }; u.dang = 'cyborg'; tr.bao('doiBo', { u: u.ben, dang: 'cyborg' }); } else vaoRobot(tr, u);
    },
    // --- lúc ngồi trong T-Zero ---
    tzDam(tr, u, g) { if (!hetDa(g)) return; const co = quat(tr, u, g, vung(u, { tam: g.c.tam, goc: g.c.goc }), { sau: (d, h) => tr.day(d, h, g.c.day, u) }); tr.bao('tzDam', { u: u.ben, x: u.x, z: u.z, huong: u.g, trung: co }); tr.thuChieu(u, g); },
    tzLua(tr, u, g, y) {
      const c = g.c; if (y.ngam !== undefined && g.pha !== 'thu') u.g = xoayToi(u.g, y.ngam, 3 * DT); if (hetDa(g)) { g.pha = 'phun'; g.t = 0; g.n = 0; g.tron = u.n.vongXoay && tr.t - (u.nho.hucLuc || -9) < 3; } if (g.pha !== 'phun') return;
      if (g.n < 4 && g.t >= g.n * 0.25) { g.n++; tr.bao('tzLua', { u: u.ben, x: u.x, z: u.z, huong: u.g, tron: g.tron }); quat(tr, u, g, g.tron ? { x: u.x, z: u.z, r: 3 } : vung(u, { tam: c.tam, goc: c.goc }), { he: 0.25, sau: d => g.tron && g.n === 1 && tr.hatTung(d, 0.75) }); } if (g.t >= c.giay) tr.thuChieu(u, g);
    },
    tzHuc(tr, u, g) {
      if (hetDa(g)) { g.pha = 'lao'; g.t = 0; u.nho.hucLuc = tr.t; tr.bao('tzHuc', { u: u.ben, x: u.x, z: u.z, huong: u.g }); }
      if (g.pha === 'lao' && luotQua(tr, u, g, { ...g.c, dung: true }, d => { tr.bao('tzTrung', { u: u.ben, x: d.x, z: d.z, huong: u.g }); if (tr.gay(u, d, 's3', u.g)) tr.day(d, u.g, g.c.day, u); })) tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'tuTinh', ten: 'Từ Tính', mota: 'Hút bánh răng trong 3 đv' }, { id: 'lapRap', ten: 'Lắp Ráp Nhanh', mota: 'Ụ pháo chỉ tốn 1 bánh răng' }, { id: 'xungDien', ten: 'Xung Điện', mota: 'Hộp quà choáng 1,1s' }],
    6: [{ id: 'buongLai', ten: 'Buồng Lái', mota: 'Roxie ngồi trong T-Zero, robot hứng trọn sát thương' }, { id: 'tuHanh', ten: 'Tự Hành', mota: 'T-Zero tự đánh, máu và sát thương còn 80%, Roxie vẫn ở ngoài' }, { id: 'cyborg', ten: 'Cyborg', mota: 'Lắp Mảnh lên người: khiên 60% máu T-Zero, đấm gần thêm 30% SMPT, +20 giáp và kháng phép' }],
    9: [{ id: 'giaCo', ten: 'Gia Cố Khung Gầm', mota: 'T-Zero +30% máu' }, { id: 'toiTan', ten: 'Tối Tân', mota: 'Giữ được 2 ụ, ụ thứ hai bắn 60%' }, { id: 'quaTai', ten: 'Lõi Quá Tải', mota: 'Tự Hủy rộng gấp rưỡi, đẩy 3 đv' }],
    12: [{ id: 'vongXoay', ten: 'Vòng Xoáy Lửa', mota: 'Phun Lửa ngay sau Húc thì xoay tròn, hất tung 0,75s' }, { id: 'phaoDai', ten: 'Pháo Đài', mota: 'Đứng yên thì bắn pháo 100 +35% SMPT mỗi 1,5s, tầm 10 đv' }, { id: 'tuTruong', ten: 'Từ Trường', mota: 'Chiêu trúng tướng rơi 1 bánh răng (mỗi 3s)' }],
  },
  lenh: { ten: 'Gọi T-Zero!', hinh: '🤖', chieu: 's4', mota: 'Gọi robot ngay khi đủ 3 Mảnh' },
  may: { loi: ['canBang', 'thaDieu', 'canBang'], phep: ['kietSuc', 'tocBien'], nhanh: { 3: [1, 0], 6: [0, 1], 9: [0, 0], 12: [0, 2] } },
  nghi: nghiChung({
    vong: true, canChien: o => o.u.dang, neKhien: 4, cuLy: o => o.u.dang ? 1.5 : 4.9,
    toi(o) { const { u, tran, d, k } = o; if (u.dang || u.nho.banh >= 6) return null; let v = null, x = 5; for (const b of tran.vat) if (b.loai === 'banhRang' && b.u === u.ben) { const l = kc(b, u) - (kc(b, d) - 3) * 0.3; if (l < x && kc(b, d) > (o.sat ? 2.6 : 1.5)) { x = l; v = b; } } return v && (!o.sat || k > 2.8) ? v : null; },
    giuXa: o => o.u.dang ? null : o.co('s3') && o.k < 3 ? 's3' : null,
    chon(o) {
      const { u, d, k, mep, co, tran } = o, n = u.nho;
      if (u.dang === 'tzero') { if (co('p') && u.vo.mau < u.vo.mauMax * 0.12 && k < 3) return 'p'; if (co('s3') && mep > 1.2 && mep < 3.6 && o.nhin) return 's3'; if (co('s2') && mep < 2.6 && tran.t - (n.hucLuc || -9) < 9) return 's2'; if (co('s1') && mep < 1.9) return 's1'; return null; }
      if (co('s4') && k < 9 && (o.mauU < 0.85 || k < 4 || u.n.cyborg || tran.t > 12)) return 's4'; const us = uPhao(tran, u), canU = us.length < (u.n.toiTan ? 2 : 1) && n.banh >= (u.n.lapRap ? 1 : 2);
      if (co('s3') && o.sat && k < 2.5 && o.lui > 1.2 && !u.dang) return 's3';
      if (co('s2') && us.some(v => kc(v, d) < 2.4) && (o.mauD < 0.5 || n.banh < 3 || o.sat || us.some(v => v.mau < v.mauMax * 0.3))) return 's2';
      if (co('p') && !coRobot(tran, u) && !n.cyb && n.banh >= 3 && u.capC.s4 && (us.length || n.manh === 2) && k > 2.5) return 'p';
      if (co('s1') && (o.nhin && k < 6.8 || (canU && k < 8))) return 's1'; if (co('s2') && !us.length && !canU && o.nhin && k < 5.5) return 's2'; return null;
    },
  }),
};
