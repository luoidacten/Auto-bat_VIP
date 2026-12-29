// MÓN CỦA CÁC BIẾN THỂ (người dùng yêu cầu 29/12/2026, xem YEU_CAU_SAN_3.md), cùng kiểu với sanrieng.js: mỗi món một hàm nhận (R, chỗ đặt, sân), trả về { k, buoc() … }.
// Sân nào có món nào khai ở bando.js (`truc`), số ở riengso.js, hình ở view/santhem.js, máy ở maythem.js. Quái, đàn thú, tàu buôn, cây cỏ của Đảo Quỷ nằm ở sanquai.js.
// Mọi món đều phải: báo trước, tắt khi `tr.sanYen` (Đấu Tập), đối xứng hai bên, gây sát thương qua R.danh (phần máu tối đa).
import { DT, raiTuong } from './data.js';
import { kc, goc, hyp, xaDoan } from './toan.js';
import { RG } from './riengso.js';
import { nhip, haiDau } from './sanrieng.js';
const TAU = Math.PI * 2, kep = (v, a, b) => Math.max(a, Math.min(b, v)), song = u => u.mau > 0 && !u.khach && !(u.x > 100);
/** Nhịp ngắn dần khi bo thu */
export const mau = R => 1 - RG.thu.nhanh * R.gat;
/** Đến giờ làm chưa: o.luc là lần tới. Trả về true rồi tự hẹn lần sau */
export const toiGio = (R, o, S) => { const tr = R.tr; o.luc ??= S.tu; if (tr.sanYen || tr.choHoa !== null || tr.t < o.luc) return false; o.luc = tr.t + S.moi * mau(R); return true; };
/** Bốc một tướng còn sống để ngắm; mọi thứ ném vào một người đều có bản đối xứng cho công bằng */
export const boc = tr => { const D = tr.tuong.filter(song); return D[Math.floor(tr.rnd() * D.length)] || tr.tuong[0]; };

/** Thả một thứ từ trên trời xuống chỗ (x, z) sau `tre` giây. Dùng chung cho mọi món (kể cả ác quỷ gọi thiên thạch) */
export function tha(R, G, x, z, tre = 0, o = {}) { const B = R.tr.bien, d = { id: ++R.tr.soDan, x: kep(x, 1 - B.w, B.w - 1), z: kep(z, 1 - B.h, B.h - 1), t: -tre, G, ...o }; (R.troi ??= []).push(d); return d; }
function buocTroi(R) {
  const tr = R.tr; if (!R.troi?.length) return; for (const d of R.troi) {
    const G = d.G; if (!d.da && (d.t += DT) >= 0) { d.da = true; R.baoTron(d.x, d.z, G.r + 0.35, G.bao, { nguyNang: 2 }); tr.bao('daBao', { id: d.id, x: d.x, z: d.z, loai: G.loai, r: G.r, giay: G.bao }); } else if (d.da) d.t += DT;
    if (d.t < G.bao) continue; d.het = true; tr.chu = null; tr.bao('daRoi', { id: d.id, x: d.x, z: d.z, loai: G.loai });
    for (const u of tr.tuong) if (R.dinh(u) && kc(u, d) < G.r + u.r * 0.4) { R.danh(u, G.st, 'giang', goc(d, u), G.lo); if (G.choang) tr.choang(u, G.choang); if (G.day) tr.day(u, kc(u, d) > 0.1 ? goc(d, u) : 0, G.day); }
  } R.troi = R.troi.filter(d => !d.het);
}

export const LUAT_THEM = {
  // ---------- Đấu Trường, biến thể: cưa máy chạy quanh tường ----------
  cuaTuong(R) {
    const tr = R.tr, S = RG.cua, o = { k: 'cuaTuong', hoi: {} };
    /** Điểm trên đường viền quanh bức tường w, cách mặt tường một chút, tính từ quãng s */
    const viTri = (w, s) => { const L = w.nua * 2, a = w.day + 0.12, C = Math.PI * a, P = 2 * L + 2 * C; s = ((s % P) + P) % P; let x, z; if (s < L) { x = s - w.nua; z = a; } else if (s < L + C) { const g = (s - L) / a; x = w.nua + Math.sin(g) * a; z = Math.cos(g) * a; } else if (s < 2 * L + C) { x = w.nua - (s - L - C); z = -a; } else { const g = (s - 2 * L - C) / a; x = -w.nua - Math.sin(g) * a; z = -Math.cos(g) * a; } return { x: w.x + w.dx * x - w.dz * z, z: w.z + w.dz * x + w.dx * z }; };
    o.ds = tr.san.tuong.filter(w => !w.thap).map((w, i) => ({ i, w, s: tr.rnd() < 0 ? 0 : i % 2 * w.nua * 2, h: 1, ...viTri(w, i % 2 * w.nua * 2) })); for (const c of o.ds) c.v = R.baoTron(c.x, c.z, S.r + 0.45, 1e9, { nguyNang: 1.4 });
    o.buoc = () => { const chay = !tr.sanYen && tr.t >= S.tu; o.chay = chay; if (!chay) return; const v = S.toc * (1 + 0.5 * R.gat); tr.chu = null; for (const c of o.ds) { c.s += v * DT; const p = viTri(c.w, c.s); c.x = p.x; c.z = p.z; c.v.x = p.x; c.v.z = p.z; for (const u of tr.tuong) { if ((o.hoi[u.ben] || 0) > tr.t || !R.dinh(u) || u.cao > 0.9 || kc(u, c) > S.r + u.r * 0.55) continue; o.hoi[u.ben] = tr.t + S.hoi; tr.bao('rgCuaTrung', { u: u.ben, x: (u.x + c.x) / 2, z: (u.z + c.z) / 2 }); R.danh(u, S.st, 'cua', goc(c, u), S.loai); tr.day(u, goc(c, u), S.day); } } };
    return o;
  },
  // ---------- bẫy chông dưới đất ----------
  bayGai(R, cho) {
    const tr = R.tr, S = RG.bayGai, o = { k: 'bayGai', ds: cho.filter(([x, z]) => !tr.chamVat({ x, z, r: 0.2, ben: -1 })).map(([x, z], i) => ({ i, x, z, tt: 0, t: 0, da: new Set() })) }; for (const q of o.ds) R.baoTron(q.x, q.z, S.r, 1e9, { nguyNang: 0.8 });
    const tren = (q, u) => R.datChan(u) && kc(u, q) < S.r + u.r * 0.2;
    o.buoc = () => { for (const q of o.ds) {
      q.t += DT; if (q.tt === 0) { if (tr.sanYen || !tr.tuong.some(u => tren(q, u))) continue; q.tt = 1; q.t = 0; tr.bao('rgBgBao', { i: q.i, x: q.x, z: q.z }); }
      else if (q.tt === 1) { if (q.t >= S.bao) { q.tt = 2; q.t = 0; q.da.clear(); tr.bao('rgBgLen', { i: q.i, x: q.x, z: q.z }); } }
      else if (q.tt === 2) { tr.chu = null; for (const u of tr.tuong) if (!q.da.has(u.ben) && tren(q, u)) { q.da.add(u.ben); tr.bao('rgBgTrung', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'bayGai', undefined, S.loai); tr.troiChan(u, S.troi); } if (q.t >= S.dung) { q.tt = 3; q.t = 0; } } else if (q.t >= S.nghi * mau(R)) { q.tt = 0; q.t = 0; }
    } };
    return o;
  },
  // ---------- đồ rơi từ trời: đá, sét, cầu lửa, đạn pháo ----------
  giang(R, ten) {
    const tr = R.tr, D = ten.map(t => ({ ten: t, S: RG.giang[t] })), o = { k: 'giang', D };
    o.buoc = () => { for (const q of D) { if (!toiGio(R, q, q.S)) continue; const S = q.S, W = tr.bien.w - 1, H = tr.bien.h - 1; if (S.cum) { const u = boc(tr), g = tr.rnd() * TAU; for (const s of [1, -1]) for (let i = 0; i < S.cum; i++) { const a = g + i * TAU / (S.cum - 1), k = i ? S.xa * (0.75 + tr.rnd() * 0.5) : 0; tha(R, S, s * (u.x + Math.sin(a) * k), s * (u.z + Math.cos(a) * k), i * 0.13); } continue; }
      let i = 0; for (const u of tr.tuong.filter(song)) { const g = tr.rnd() * TAU, k = Math.sqrt(tr.rnd()) * S.lech; tha(R, S, u.x + Math.sin(g) * k, u.z + Math.cos(g) * k, (S.tre || 0) * i++); } for (let j = 0; j < S.them; j++) tha(R, S, (tr.rnd() * 2 - 1) * W, (tr.rnd() * 2 - 1) * H, (S.tre || 0.1) * i++); tr.bao('rgGiang', { ten: q.ten }); } };
    return o;
  },
  // ---------- đá tảng lăn ----------
  daLan(R) {
    const tr = R.tr, S = RG.daLan, o = { k: 'daLan', ds: [] }, chan = p => !R.trong(p, S.r * 0.6) || tr.san.cot.some(c => !c.w && kc(c, p) < c.r + S.r * 0.8) || tr.san.tuong.some(w => !w.vo && !w.thap && xaDoan(p, ...haiDau(w)) < w.day + S.r * 0.75);
    /** Đường lăn: vào từ một mép sân, hướng về u, dừng ở vật cản đầu tiên */
    const duong = u => { const B = tr.bien; let b = null; for (let i = 0; i < 10; i++) { const g = tr.rnd() * TAU, dx = Math.sin(g), dz = Math.cos(g); let x = u.x, z = u.z, n = 0; while (n < 200 && !chan({ x: x - dx * 0.3, z: z - dz * 0.3 })) { x -= dx * 0.3; z -= dz * 0.3; n++; } let e = 0; while (e < 200 && !chan({ x: x + dx * (e + 1) * 0.3, z: z + dz * (e + 1) * 0.3 })) e++; const vien = Math.min(B.w - Math.abs(x), B.h - Math.abs(z)) < S.r + 0.6, d = e * 0.3 + (vien ? 8 : 0); if (!b || d > b.d) b = { d, dai: e * 0.3, x, z, dx, dz, g }; } return b; };
    o.buoc = () => {
      if (toiGio(R, o, S)) { const D = duong(boc(tr)); if (D.dai > 4) for (const s of [1, -1]) { const q = { id: ++tr.soDan, x: s * D.x, z: s * D.z, dx: s * D.dx, dz: s * D.dz, g: s > 0 ? D.g : D.g + Math.PI, dai: D.dai, di: 0, t: 0, da: new Set() }; o.ds.push(q); q.v = R.bao([q.x, q.z, q.x + q.dx * q.dai, q.z + q.dz * q.dai], S.r + 0.35, S.bao + D.dai / S.toc, { nguyNang: 2 }); tr.bao('rgDlBao', { id: q.id, x: q.x, z: q.z, g: q.g, dai: q.dai, giay: S.bao }); } }
      for (const q of o.ds) { q.t += DT; if (q.t < S.bao) continue; const d = S.toc * DT; q.x += q.dx * d; q.z += q.dz * d; q.di += d; tr.chu = null; for (const u of tr.tuong) if (!q.da.has(u.ben) && R.dinh(u) && !(u.cao > 1.2) && kc(u, q) < S.r + u.r * 0.5) { q.da.add(u.ben); tr.bao('rgDlTrung', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'daLan', q.g, S.loai); tr.choang(u, S.choang); tr.day(u, q.g, S.day); } for (const v of tr.vat) if (v.quai && !v.het && !q.da.has('v' + v.id) && kc(v, q) < S.r + v.r) { q.da.add('v' + v.id); tr.danhVat(v, v.mauMax * 0.6, null, false); } if (q.di >= q.dai || chan(q)) { q.het = true; tr.bao('rgDlVo', { id: q.id, x: q.x, z: q.z, g: q.g }); const w = tr.san.tuong.find(w => w.nut && !w.vo && xaDoan(q, ...haiDau(w)) < w.day + S.r + 0.3); if (w) tr.dia?.trung(w); } } if (o.ds.some(q => q.het)) o.ds = o.ds.filter(q => !q.het);
    };
    return o;
  },
  // ---------- cổng dịch chuyển phải đứng vào ----------
  congDung(R, cho) {
    const tr = R.tr, S = RG.congDung, o = { k: 'congDung', ds: cho.map(([x, z], i) => ({ i, x, z, nghi: 0, giu: 0, tat: false })) }; o.kia = c => o.ds[c.i ^ 1]; const con = c => R.trong(c, 0.4) && (tr.lua === null || hyp(c.x, c.z) < tr.lua); o.dung = c => !c.tat && !(c.nghi > 0);
    o.buoc = () => { for (const c of o.ds) {
      c.tat = !con(c) || !con(o.kia(c)); if (c.nghi > 0) { if ((c.nghi -= DT) <= 0) { c.nghi = 0; tr.bao('rgCdMo', { i: c.i, x: c.x, z: c.z }); } continue; } if (c.tat) { c.giu = 0; continue; }
      const D = tr.tuong.filter(u => R.datChan(u) && kc(u, c) < S.r); if (!D.length) { c.giu = Math.max(0, c.giu - DT * 2); continue; } if (!c.giu) tr.bao('rgCdTu', { i: c.i, x: c.x, z: c.z }); if ((c.giu += DT) < S.giu) continue;
      const k = o.kia(c); c.giu = k.giu = 0; c.nghi = k.nghi = S.nghi; for (const u of D) { const x = u.x, z = u.z; tr.ngat(u, 'cong'); u.x = u.x0 = k.x + (u.x - c.x) * 0.5; u.z = u.z0 = k.z + (u.z - c.z) * 0.5; tr.nhich(u, 0, 0); u.congLuc = tr.t + 1; tr.bao('rgCdSang', { u: u.ben, x, z, x1: u.x, z1: u.z }); }
    } };
    return o;
  },
  // ---------- lò xo mặt sàn: luật ở sim.js (capNhatMay), đây chỉ để hình biết ----------
  may(R) { return { k: 'may', ds: R.tr.may }; },
  // ---------- tường ẩn hiện theo nhịp ----------
  tuong(R) {
    const tr = R.tr, S = RG.tuongAn, W = tr.san.tuong.filter(w => w.an !== undefined); if (!W.length) return null; const o = { k: 'tuongAn', W, nhom: [0, 1].map(i => ({ hien: i === 0, t: 0, bao: false })) };
    const dat = (w, hien) => { w.vo = !hien; const C = tr.san.cot; if (hien) C.push(...raiTuong([w])); else tr.san.cot = C.filter(c => c.w !== w); }; for (const w of W) if (!o.nhom[w.an].hien) dat(w, false);
    o.buoc = () => { if (tr.sanYen) return; o.nhom.forEach((n, i) => { n.t += DT; const L = n.hien ? S.hien : S.an; if (!n.bao && n.t >= L - S.bao) { n.bao = true; tr.bao('rgTaBao', { nhom: i, hien: !n.hien }); } if (n.t < L) return; n.t = 0; n.bao = false; n.hien = !n.hien; for (const w of W) if (w.an === i) dat(w, n.hien); tr.san.cotDoi++; if (n.hien) for (const u of tr.tuong) if (u.mau > 0 && !u.bay && !u.bat && !(u.x > 100)) tr.nhich(u, 0, 0); tr.bao('rgTaDoi', { nhom: i, hien: n.hien, ds: W.filter(w => w.an === i).map(w => [w.x, w.z]) }); }); };
    return o;
  },
  // ---------- Vực Mực: dung nham dâng luôn, chỉ còn bàn đá giữa ----------
  vucMuc(R, cho) {
    const tr = R.tr, S = RG.vucMuc, o = { k: 'vucMuc', r: cho.r0, r0: cho.r0, r1: cho.r1, tt: 0, t: 0, nac: 0 }; o.den = () => cho.r0 + (cho.r1 - cho.r0) * Math.min(S.nac, o.nac + 1) / S.nac;
    o.nap = () => o.tt === 0 && tr.t < S.tu - S.bao - 2 ? null : { lan: 1 + o.nac, den: o.tt === 2 ? 0 : Math.max(0, S.tu - tr.t), co: true, an: p => hyp(p.x, p.z) < (o.sap ? o.den() : o.r) - 0.7, cho: u => { const l = hyp(u.x, u.z) || 1, m = Math.min(l, o.den() - 1.4); return [{ x: u.x / l * m, z: u.z / l * m }, { x: 0, z: 0 }]; } };
    const chim = () => {                                                         // tường, cột nằm ở mép bàn đá thì chìm luôn, để lại là có người bị kẹp giữa tường với mép
      const ra = w => Math.max(...[-1, 1].map(s => hyp(w.x + w.dx * w.nua * s, w.z + w.dz * w.nua * s))) > o.r - 1.5; for (const w of tr.san.tuong || []) if (!w.vo && ra(w)) w.vo = w.chim = true;
      tr.san.cot = tr.san.cot.filter(c => c.w ? !c.w.chim : hyp(c.x, c.z) < o.r - 0.6); };
    const roi = () => { chim(); for (const u of tr.tuong) if (R.dinh(u) && hyp(u.x, u.z) > o.r) { u.bay = null; tr.rotDai(u); } for (const v of tr.vat) if (!v.dia && v.dat !== false && hyp(v.x, v.z) > o.r) { v.het = 'rot'; v.vo?.(tr, v, 'rot'); } };
    o.buoc = () => { if (tr.sanYen) return; if (o.tt === 0 && tr.t >= S.tu - S.bao) { o.tt = 1; tr.bao('rgVmBao', { giay: S.bao, r: o.r }); } if (o.tt === 1 && tr.t >= S.tu) { o.tt = 2; tr.mam = { r: o.r }; tr.san.cotDoi++; tr.bao('rgVmDang', { r: o.r }); roi(); }
      if (o.tt !== 2 || o.nac >= S.nac) return; const moc = S.co0 + (S.co1 - S.co0) * o.nac / (S.nac - 1); if (!o.sap && tr.t >= moc - 1.5) { o.sap = true; tr.bao('rgVmSap', { r: o.den(), giay: 1.5 }); } if (tr.t >= moc) { o.sap = false; o.r = o.den(); o.nac++; tr.mam.r = o.r; chim(); tr.san.cotDoi++; tr.bao('rgVmVo', { r: o.r }); for (const u of tr.tuong) if (R.dinh(u) && !u.bay && hyp(u.x, u.z) > o.r) tr.bat(u, 2.5); } };
    return o;
  },
  // ---------- Ngai: thanh kiếm giữa sân, chiếm được thì mạnh lên mọi mặt ----------
  kiemAn(R) { const tr = R.tr, S = RG.kiemAn; return { k: 'kiemAn', thuong(u) { tr.taoKhien(u, S.khien * u.mauMax, S.giay, true); tr.troLuc(u, 'kiemAn', S.luc, S.giay); tr.congThu(u, 'kiemAn', S.giap, S.giay); tr.tangTocDanh(u, 'kiemAn', S.danh, S.giay); u.nhanh.push({ m: S.chay, t: S.giay }); tr.bao('rgKiem', { u: u.ben, x: u.x, z: u.z }); } }; },
  // ---------- Đồi Gió: lốc xoáy lang thang, hút rồi cuốn người ----------
  locXoay(R) {
    const tr = R.tr, S = RG.locXoay, g0 = tr.rnd() * TAU, ch = tr.rnd() < 0.5 ? 1 : -1, o = { k: 'locXoay', bat: false, x: 0, z: 0, g: g0, ds: [], hoi: {} };
    const dat = () => { const B = tr.bien, a = o.g, r = 0.62 + 0.25 * Math.sin(a * 3); return { x: Math.cos(a) * (B.w - 3) * r, z: Math.sin(a * 2) * (B.h - 3) * 0.72 }; }; Object.assign(o, dat());
    o.keo = p => { if (!o.bat) return null; const k = kc(p, o); if (k > S.hut || k < 0.2) return null; const m = S.keo * (1 - k / S.hut) * (tr.biChan(p, o, 0) ? 0.3 : 1), h = goc(p, o) - 0.7; return { x: Math.sin(h) * m, z: Math.cos(h) * m }; };
    o.buoc = () => {
      if (tr.sanYen) { o.bat = false; return; } if (!o.bat && tr.t >= S.tu) { o.bat = true; o.v = R.baoTron(o.x, o.z, S.r + 1.2, 1e9, { nguyNang: 1.8 }); tr.bao('rgLocToi', { x: o.x, z: o.z }); } if (!o.bat) return;
      const L = hyp((tr.bien.w - 3) * 0.8, tr.bien.h - 3), p0 = { x: o.x, z: o.z }; o.g += ch * S.toc * (1 + 0.4 * R.gat) / L * DT; const p = dat(); o.x = p.x; o.z = p.z; o.v.x = p.x; o.v.z = p.z; const dx = p.x - p0.x, dz = p.z - p0.z; tr.chu = null;
      for (const c of o.ds) { const u = tr.tuong[c.u]; c.t += DT; if (c.t >= S.cuon || !R.dinh(u)) { c.het = true; u.cao = 0; if (R.dinh(u)) { const h = c.g + 1.2; tr.day(u, h, S.nem); tr.bao('rgLocNem', { u: c.u, x: u.x, z: u.z, g: h }); } continue; } c.g += 9 * DT; const r = 0.5 + 0.6 * c.t / S.cuon; u.x = o.x + Math.sin(c.g) * r; u.z = o.z + Math.cos(c.g) * r; tr.nhich(u, dx, dz); u.cao = 1.1 * Math.sin(Math.PI * Math.min(1, c.t / S.cuon)); } if (o.ds.some(c => c.het)) o.ds = o.ds.filter(c => !c.het);
      for (const u of tr.tuong) if (!(o.hoi[u.ben] > tr.t) && R.datChan(u) && !(u.neo > 0) && !(u.mienCung > 0) && !u.khongDay && !tr.mien(u) && kc(u, o) < S.r) { o.hoi[u.ben] = tr.t + S.hoi; tr.ngat(u, 'day'); tr.bao('rgLocCuon', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'locXoay'); tr.choang(u, S.cuon / Math.max(0.3, tr.heKC(u))); o.ds.push({ u: u.ben, t: 0, g: goc(o, u) }); }
    };
    return o;
  },
  // ---------- Con Tàu lắc giữa bão: chỉ là hình ----------
  tauLac() { return { k: 'tauLac' }; },
  // ---------- hố thủng thêm trên đảo ----------
  hoNho(R, cho) { const tr = R.tr, S = RG.hoNho, o = { k: 'hoNho', ds: cho.map(([x, z], i) => ({ i, x, z, r: S.r, mo: true })) }; tr.ho.push(...o.ds); return o; },
  // ---------- sóng năng lượng: lan từ giữa sân, lộ mọi kẻ tàng hình, câm lặng cả sân ----------
  songNL(R, cho) {
    const tr = R.tr, S = RG.songNL, o = { k: 'songNL', cho, tt: 0, t: 0, r: 0, da: new Set() };
    o.buoc = () => { if (o.tt === 0) { if (tr.sanYen || tr.t < (o.luc ??= S.tu) - S.bao) return; o.luc = tr.t + S.moi * mau(R); o.tt = 1; o.t = 0; tr.bao('rgSnBao', { giay: S.bao, ...cho }); return; } o.t += DT; if (o.tt === 1) { if (o.t >= S.bao) { o.tt = 2; o.t = 0; o.r = 0; o.da.clear(); tr.bao('rgSnPhat', { ...cho }); } return; }
      o.r += S.toc * DT; tr.chu = null; for (const u of tr.tuong) if (!o.da.has(u.ben) && u.mau > 0 && !(u.x > 100) && hyp(u.x, u.z) < o.r) { o.da.add(u.ben); if (cho.soi) { tr.soi(u, S.lo); u.loRo = Math.max(u.loRo || 0, tr.t + S.lo); } if (cho.cam) tr.camLang(u, S.cam); tr.bao('rgSnTrung', { u: u.ben, x: u.x, z: u.z }); } if (o.r > hyp(tr.san.w, tr.san.h) / 2 + 1) o.tt = 0; };
    return o;
  },
  // ---------- Học Viện: sách ma thuật bay lạc vào sân, chạm vào thì có chuyện ----------
  sachMa(R) {
    const tr = R.tr, S = RG.sachMa, o = { k: 'sachMa', ds: [], lan: 0 }, LOAI = ['hoi', 'khien', 'hoiChieu', 'nhanh', 'doiCho', 'cauLua'];
    const mo = (u, q) => { const d = tr.dichs0(u).filter(d => R.dinh(d)).sort((a, b) => kc(a, u) - kc(b, u))[0]; let l = q.loai; if ((l === 'doiCho' || l === 'cauLua') && !d || l === 'doiCho' && (tr.mien(d) || u.bay || d.bay)) l = 'hoi'; if (l === 'hoi') tr.hoiMau(u, S.hoi * u.mauMax); else if (l === 'khien') tr.taoKhien(u, S.khien * u.mauMax, 5, true); else if (l === 'hoiChieu') for (const k of ['s1', 's2', 's3', 'p']) tr.bot(u, k, S.bot); else if (l === 'nhanh') u.nhanh.push({ m: S.nhanh, t: S.giay }); else if (l === 'cauLua') for (let i = 0; i < 3; i++) tha(R, RG.giang.thien, d.x + d.vx * 0.5 + (tr.rnd() - 0.5) * 3, d.z + d.vz * 0.5 + (tr.rnd() - 0.5) * 3, i * 0.25); else { const a = [u.x, u.z], b = [d.x, d.z]; tr.ngat(u, 'cong'); tr.ngat(d, 'cong'); [u.x, u.z] = b; [d.x, d.z] = a; for (const v of [u, d]) { v.x0 = v.x; v.z0 = v.z; tr.nhich(v, 0, 0); } } tr.bao('rgSachMo', { u: u.ben, x: q.x, z: q.z, loai: l, d: l === 'doiCho' || l === 'cauLua' ? d.ben : null }); };
    o.buoc = () => { if (toiGio(R, o, S)) { const W = tr.bien.w - 2.5, H = tr.bien.h - 2.5; let p = null; for (let i = 0; i < 24 && !p; i++) { const q = { x: (tr.rnd() * 2 - 1) * W, z: (tr.rnd() * 2 - 1) * H, r: 0.8, ben: -1 }; if (Math.abs(q.x) > 3 && !tr.chamVat(q) && (tr.lua === null || hyp(q.x, q.z) < tr.lua - 1)) p = q; } if (p) { const l = LOAI[Math.floor(tr.rnd() * LOAI.length)]; for (const s of [1, -1]) o.ds.push({ id: ++tr.soDan, x: p.x * s, z: p.z * s, loai: l, het: tr.t + S.giu }); tr.bao('rgSachToi', { x: p.x, z: p.z }); } }
      for (const q of o.ds) { if (tr.t > q.het) { q.xong = true; continue; } const u = tr.tuong.filter(u => R.datChan(u) && !u.khach && kc(u, q) < S.r + u.r * 0.3).sort((a, b) => kc(a, q) - kc(b, q))[0]; if (u) { q.xong = true; mo(u, q); } } if (o.ds.some(q => q.xong)) o.ds = o.ds.filter(q => !q.xong); };
    return o;
  },
  // ---------- Viện Công Nghệ: máy quét lộ hết mọi người ----------
  mayQuet(R) {
    const tr = R.tr, S = RG.mayQuet, o = { k: 'mayQuet', luc: S.moi, t: 0, bao: false }; o.con = () => o.luc - tr.t;
    o.buoc = () => { if (tr.sanYen) { o.luc = tr.t + S.moi; return; } if (!o.bao && o.con() <= S.bao) { o.bao = true; tr.bao('rgMqBao', { giay: S.bao }); } if (o.con() > 0) return; o.bao = false; o.luc += S.moi; for (const u of tr.tuong) if (u.mau > 0) { u.loRo = Math.max(u.loRo || 0, tr.t + S.lo); if (u.tang > 0) tr.soi(u, S.lo); } tr.bao('rgMqQuet', { giay: S.lo }); };
    return o;
  },
  // ---------- Viện Công Nghệ: pháo laser băng qua cả sân ----------
  phaoLaser(R) {
    const tr = R.tr, S = RG.phaoLaser, o = { k: 'phaoLaser', tt: 0, t: 0, ds: [], hoi: {} };
    /** Đường đạn thẳng qua sân, qua điểm p theo hướng g */
    const cat = (p, g) => { const B = tr.san, dx = Math.sin(g), dz = Math.cos(g), W = B.w / 2, H = B.h / 2, t = s => Math.min((dx * s > 0 ? W - p.x : -W - p.x) / (dx || 1e-9), 1e9) , f = s => { const X = dx * s, Z = dz * s; return Math.min(X > 1e-6 ? (W - p.x) / X : X < -1e-6 ? (-W - p.x) / X : 1e9, Z > 1e-6 ? (H - p.z) / Z : Z < -1e-6 ? (-H - p.z) / Z : 1e9); }; const a = f(-1), b = f(1); return [p.x - dx * a, p.z - dz * a, p.x + dx * b, p.z + dz * b]; };
    o.buoc = () => {
      if (o.tt === 0) { if (!toiGio(R, o, S)) return; const u = boc(tr), D = cat({ x: u.x, z: u.z }, Math.floor(tr.rnd() * 4) * Math.PI / 4), m = hyp((D[0] + D[2]) / 2, (D[1] + D[3]) / 2) > 2.2 ? [D, D.map(v => -v)] : [D]; o.ds = R.gat > 0 ? m : [m[0]]; o.tt = 1; o.t = 0; for (const d of o.ds) R.bao(d, S.rong / 2 + 0.35, S.bao + S.giay, { nguyNang: 2.6 }); tr.bao('rgPlBao', { ds: o.ds, giay: S.bao }); return; }
      o.t += DT; if (o.tt === 1) { if (o.t >= S.bao) { o.tt = 2; o.t = 0; o.hoi = {}; tr.bao('rgPlBan', { ds: o.ds, giay: S.giay }); } return; }
      tr.chu = null; for (const u of tr.tuong) if (!(o.hoi[u.ben] > tr.t) && R.dinh(u) && o.ds.some(d => xaDoan(u, ...d) < S.rong / 2 + u.r * 0.3)) { const lai = u.ben in o.hoi; o.hoi[u.ben] = tr.t + S.nhip; tr.bao('rgPlTrung', { u: u.ben, x: u.x, z: u.z }); R.danh(u, lai ? S.st * 0.4 : S.st, 'phaoLaser'); } if (o.t >= S.giay) o.tt = 0;
    };
    return o;
  },
  // ---------- phần chung, luôn đứng cuối ----------
  mon(R) { return { k: 'troi', buoc: () => buocTroi(R) }; },
};
export { nhip };
