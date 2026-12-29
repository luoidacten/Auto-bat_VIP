// KẺ LẠ TRÊN SÂN (người dùng yêu cầu 29/12/2026): cướp biển, quỷ nhỏ, ác quỷ, đàn dê, tàu buôn; và Vùng Hư Ảnh, bão bóng đêm, cây cỏ của Đảo Quỷ.
// Cùng kiểu với santhem.js. Quái là vật trung lập (`u: 0.5`, `quai: true`): cả hai phe đánh được, đạn và chiêu trúng như mọi vật khác, đòn thường tự nhắm tới khi không có tướng địch trong tầm.
import { DT } from './data.js';
import { kc, goc, hyp, lechGoc, xaDoan } from './toan.js';
import { RG } from './riengso.js';
import { bia, nhip } from './sanrieng.js';
import { mau, toiGio, boc, tha } from './santhem.js';
const TAU = Math.PI * 2, kep = (v, a, b) => Math.max(a, Math.min(b, v)), mauTB = tr => { const D = tr.tuong.slice(0, tr.soGoc); return D.reduce((s, u) => s + u.mauMax, 0) / D.length; };
/** Đi một bước tới p, vướng gì thì lách sang bên */
const di = (tr, v, p, toc) => { const g = goc(v, p); let tot = null; for (const l of [0, 0.7, -0.7, 1.4, -1.4]) { const h = g + l * (v.ne || 1), q = { x: v.x + Math.sin(h) * toc * DT, z: v.z + Math.cos(h) * toc * DT, r: v.r, ben: -1 }; if (!tr.chamVat(q)) { tot = [q, h]; if (l) v.neT = tr.t; break; } } if (!tot) { v.ne = -(v.ne || 1); return; } v.x = tot[0].x; v.z = tot[0].z; v.g += lechGoc(tot[1], v.g) * Math.min(1, DT * 9); v.chay = true; };

/** Thả một con quái: chạy tới tướng gần nhất, vung tay có báo trước rồi mới đánh */
export function thaQuai(R, loai, x, z, o = {}) {
  const tr = R.tr, S = RG.quai[loai]; const v = tr.themVat({ loai, quai: true, u: 0.5, dia: true, x, z, r: S.r, mauMax: S.mau * mauTB(tr), g: 0, cho: 0.8, nhipT: 0, giap: 20, ...o,
    buoc(tr, v) {
      v.chay = false; if (v.day) { const d = Math.min(v.day.con, 14 * DT); v.day.con -= d; const q = { x: v.x + v.day.dx * d, z: v.z + v.day.dz * d, r: v.r, ben: -1 }; if (!tr.chamVat(q)) { v.x = q.x; v.z = q.z; } if (v.day.con <= 0) v.day = null; return; }
      if (v.t < v.cho) return; v.nhipT -= DT; if (v.vung !== undefined) { if ((v.vung += DT) < S.bao) return; const u = tr.tuong[v.moi]; v.vung = undefined; v.nhipT = S.nhip; if (u && R.dinh(u) && kc(v, u) < S.tam + u.r + 0.35) { tr.chu = null; tr.bao('rgQuaiCan', { id: v.id, u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'quai', goc(v, u), 'vl'); } return; }
      let b = null, k = 1e9; for (const u of tr.tuong) if (R.dinh(u) && !(u.tang > 0)) { const s = kc(u, v); if (s < k) { k = s; b = u; } } if (!b) return; if (k < S.tam + b.r) { v.g += lechGoc(goc(v, b), v.g) * Math.min(1, DT * 12); if (v.nhipT <= 0) { v.vung = 0; v.moi = b.ben; } } else di(tr, v, b, S.toc);
    },
    vo(tr, v, vi) { const u = vi === 'vo' ? tr.tuong[v.ai] : null; if (u?.mau > 0) tr.hoiMau(u, S.thuong * u.mauMax); tr.bao('rgQuaiGuc', { loai, id: v.id, x: v.x, z: v.z, u: u?.ben }); } }); v.deDay = true; tr.bao('rgQuaiToi', { loai, id: v.id, x, z }); return v;
}
const soQuai = (tr, loai) => tr.vat.reduce((n, v) => n + (v.loai === loai && !v.het ? 1 : 0), 0);
/** Tìm chỗ trống quanh (x, z) */
const choTrong = (R, x, z, r = 0.6) => { const tr = R.tr; for (let i = 0; i < 12; i++) { const g = i * 2.4, k = i * 0.35, p = { x: x + Math.sin(g) * k, z: z + Math.cos(g) * k, r, ben: -1 }; if (R.trong(p, 0.6) && !tr.chamVat(p)) return p; } return null; };

export const LUAT_QUAI = {
  // ---------- Bến Cảng: tàu buôn chạy qua mép, ném hàng lên bến ----------
  tauHang(R) {
    const tr = R.tr, S = RG.tauHang, o = { k: 'tauHang', tau: null, do: [] }, LOAI = ['mau', 'mana', 'khien', 'luc'];
    const nhat = (u, q) => { const l = q.loai === 'mana' && (!u.manaMax || u.gt.nl) ? 'mau' : q.loai; if (l === 'mau') tr.hoiMau(u, S.hoi * u.mauMax); else if (l === 'mana') u.mana = Math.min(u.manaMax, u.mana + S.mana * u.manaMax); else if (l === 'khien') tr.taoKhien(u, S.khien * u.mauMax, 6, true); else tr.troLuc(u, 'tauHang', S.luc, S.lucGiay); tr.bao('rgThNhat', { u: u.ben, x: q.x, z: q.z, loai: l }); };
    o.buoc = () => {
      if (toiGio(R, o, S)) { const s = tr.rnd() < 0.5 ? 1 : -1; o.tau = { s, c: tr.rnd() < 0.5 ? 1 : -1, t: 0, n: 0 }; tr.bao('rgThToi', { s, giay: S.qua }); }
      const T = o.tau; if (T) { T.t += DT; const W = tr.san.w / 2 + 6; T.x = T.c * (-W + 2 * W * T.t / S.qua); if (T.n < S.so && T.t > S.qua * (0.3 + 0.2 * T.n)) { T.n++; const l = LOAI[Math.floor(tr.rnd() * 4)], p = choTrong(R, kep(T.x, 3 - tr.bien.w, tr.bien.w - 3) * 0.9, T.s * (2 + tr.rnd() * (tr.bien.h - 4)), 0.7); if (p) for (const s of [1, -1]) { const q = { id: ++tr.soDan, x: p.x * s, z: p.z * s, loai: l, t: 0, dat: false }; o.do.push(q); R.baoTron(q.x, q.z, S.r, S.bao, { nguyNang: 1 }); tr.bao('rgThNem', { id: q.id, x0: T.x, z0: T.s * (tr.san.h / 2 + 3.5), x: q.x, z: q.z, loai: l, giay: S.bao, r: S.r }); } } if (T.t >= S.qua) o.tau = null; }
      for (const q of o.do) { q.t += DT; if (!q.dat) { if (q.t < S.bao) continue; q.dat = true; tr.chu = null; tr.bao('rgThRoi', { id: q.id, x: q.x, z: q.z }); for (const u of tr.tuong) if (R.datChan(u) && kc(u, q) < S.r + u.r * 0.3) R.danh(u, S.st, 'tauHang', undefined, 'vl'); } if (q.t > S.bao + S.giu) { q.xong = true; continue; } if (q.t < S.bao + 0.25) continue; const u = tr.tuong.filter(u => R.datChan(u) && !u.khach && kc(u, q) < 0.75 + u.r).sort((a, b) => kc(a, q) - kc(b, q))[0]; if (u) { q.xong = true; nhat(u, q); } } if (o.do.some(q => q.xong)) o.do = o.do.filter(q => !q.xong);
    };
    return o;
  },
  // ---------- Con Tàu: cướp biển nhảy lên, không theo phe nào ----------
  phucKich(R) {
    const tr = R.tr, S = RG.phucKich, o = { k: 'phucKich' };
    o.buoc = () => { if (!toiGio(R, o, S)) return; const n = Math.min(S.so, S.toiDa - soQuai(tr, 'cuop')); if (n <= 0) return; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, p = choTrong(R, (tr.rnd() * 2 - 1) * (tr.bien.w - 4), s * (tr.bien.h - 1.6)); if (p) thaQuai(R, 'cuop', p.x, p.z, { cho: 1.1, nhay: s }); } tr.bao('rgPkToi', {}); };
    return o;
  },
  // ---------- Đồng Cỏ: đàn dê hoang (hoặc bầy quỷ) càn ngang sân ----------
  danThu(R, loai) {
    const tr = R.tr, S = RG.danThu[loai], o = { k: 'danThu', loai, S, ds: [] };
    /** Đầu đàn ở quãng q.x, đuôi đàn ở sau đó S.dan đv */
    o.trong = (q, p) => { const X = (p.x - q.x0) * q.dx + (p.z - q.z0) * q.dz, Y = Math.abs((p.x - q.x0) * q.dz - (p.z - q.z0) * q.dx); return Y < S.nua + (p.r || 0) * 0.4 && X < q.x && X > q.x - S.dan; };
    o.buoc = () => {
      if (toiGio(R, o, S)) { const u = boc(tr), doc = tr.rnd() < 0.3, c = tr.rnd() < 0.5 ? 1 : -1, L = (doc ? tr.san.h : tr.san.w) / 2 + 3, z = kep(doc ? u.x : u.z, S.nua - (doc ? tr.bien.w : tr.bien.h), (doc ? tr.bien.w : tr.bien.h) - S.nua), q = { id: ++tr.soDan, x0: doc ? z : -c * L, z0: doc ? -c * L : z, dx: doc ? 0 : c, dz: doc ? c : 0, L: L * 2, x: 0, t: 0, da: {} }; o.ds.push(q); R.bao([q.x0, q.z0, q.x0 + q.dx * q.L, q.z0 + q.dz * q.L], S.nua + 0.3, S.bao + (q.L + S.dan) / S.toc, { nguyNang: 2.2 }); tr.bao('rgDanBao', { id: q.id, loai, x: q.x0, z: q.z0, g: Math.atan2(q.dx, q.dz), dai: q.L, nua: S.nua, giay: S.bao }); }
      for (const q of o.ds) { q.t += DT; if (q.t < S.bao) continue; q.x += S.toc * DT; tr.chu = null; const g = Math.atan2(q.dx, q.dz); for (const u of tr.tuong) if (!q.da[u.ben] && R.dinh(u) && !(u.cao > 1.4) && o.trong(q, u)) { q.da[u.ben] = true; tr.bao('rgDanTrung', { u: u.ben, x: u.x, z: u.z, loai }); R.danh(u, S.st, 'danThu', g, S.loai); tr.day(u, g, S.day); } if (q.x > q.L + S.dan) q.het = true; } if (o.ds.some(q => q.het)) o.ds = o.ds.filter(q => !q.het);
    };
    return o;
  },
  // ---------- Đồng Cỏ, NGÀY ĐỊNH MỆNH: quỷ nhỏ, rồi giây 20 ác quỷ đứng giữa sân ----------
  dinhMenh(R) {
    const tr = R.tr, S = RG.dinhMenh, o = { k: 'dinhMenh', chu: null, xong: false };
    /** Ba chiêu của ác quỷ: phun lửa hình quạt, dậm đất quanh người, gọi thiên thạch */
    const chieu = [
      { ten: 'phun', bao: 1.1, hoi: 1.8, dat(v, u) { v.gC = goc(v, u); const g = v.gC; R.bao([v.x, v.z, v.x + Math.sin(g) * 6.5, v.z + Math.cos(g) * 6.5], 2.6, 1.3, { nguyNang: 2.4 }); }, lam(v) { for (const u of tr.tuong) if (R.dinh(u) && kc(u, v) < 7 + u.r && Math.abs(lechGoc(goc(v, u), v.gC)) < 0.62) R.danh(u, 0.15, 'acQuy', goc(v, u)); } },
      { ten: 'dam', bao: 1, hoi: 1.6, dat(v) { R.baoTron(v.x, v.z, 4.4, 1.1, { nguyNang: 2.4 }); }, lam(v) { for (const u of tr.tuong) if (R.dinh(u) && !(u.cao > 0.6) && kc(u, v) < 4.2 + u.r * 0.4) { R.danh(u, 0.16, 'acQuy', goc(v, u), 'vl'); tr.day(u, goc(v, u), 3.2); } } },
      { ten: 'goi', bao: 0.8, hoi: 2.2, dat() {}, lam(v) { for (const u of tr.tuong) if (u.mau > 0) for (let i = 0; i < 3; i++) tha(R, RG.giang.thien, u.x + u.vx * 0.6 + (tr.rnd() - 0.5) * 4 * (i > 0), u.z + u.vz * 0.6 + (tr.rnd() - 0.5) * 4 * (i > 0), i * 0.35); } },
    ];
    const thaChu = () => { o.chu = tr.themVat({ loai: 'acQuy', quai: true, chu: true, u: 0.5, dia: true, x: 0, z: 0, r: 1.15, mauMax: S.mau * mauTB(tr) * (tr.doi2 ? 1.5 : 1), giap: 35, g: 0, nghi: 2, lan: 0, can: { x: 0, z: 0, r: 1, khongDap: true }, buoc(tr, v) {
      let b = null, k = 1e9; for (const u of tr.tuong) if (R.dinh(u)) { const s = kc(u, v); if (s < k) { k = s; b = u; } } if (!b) return; if (v.lamC) { const c = v.lamC; if ((v.lamT += DT) >= c.bao && !v.daLam) { v.daLam = true; tr.chu = null; tr.bao('rgAqLam', { ten: c.ten, x: v.x, z: v.z, g: v.gC }); c.lam(v); } if (v.lamT >= c.bao + 0.6) { v.lamC = null; v.nghi = c.hoi * mau(R); } return; }
      v.g += lechGoc(goc(v, b), v.g) * Math.min(1, DT * 4); if ((v.nghi -= DT) > 0) return; const c = k < 4 ? (v.lan % 2 ? chieu[0] : chieu[1]) : k < 7 ? (v.lan % 2 ? chieu[2] : chieu[0]) : chieu[2]; v.lan++; v.lamC = c; v.lamT = 0; v.daLam = false; c.dat(v, b); tr.bao('rgAqBao', { ten: c.ten, giay: c.bao, x: v.x, z: v.z, g: v.gC }); },
    vo(tr, v) { o.xong = true; const p = tr.tuong[v.ai]?.phe ?? null; tr.bao('rgAqGuc', { x: v.x, z: v.z, phe: p }); if (p === null) return; for (const u of tr.tuong) if (u.phe === p && u.mau > 0 && !u.khach) { tr.troLuc(u, 'acQuy', S.luc, S.giay); tr.taoKhien(u, S.khien * u.mauMax, S.giay, true); tr.tangTocDanh(u, 'acQuy', S.danh, S.giay); u.nhanh.push({ m: S.chay, t: S.giay }); u.acQuyT = tr.t + S.giay; tr.bao('rgAqBuff', { u: u.ben, giay: S.giay }); } } }); };
    o.buoc = () => {
      if (tr.sanYen) return; if (tr.t >= (o.luc ??= S.quyTu) && !(tr.choHoa !== null)) { o.luc = tr.t + S.quyMoi * mau(R); const n = Math.min(S.quySo, S.quyToiDa - soQuai(tr, 'quyNho')), g = tr.rnd() * TAU; for (let i = 0; i < n; i++) { const p = choTrong(R, Math.sin(g + i * Math.PI) * (tr.bien.w - 3), Math.cos(g + i * Math.PI) * (tr.bien.h - 2)); if (p) thaQuai(R, 'quyNho', p.x, p.z); } }
      if (!o.sap && tr.t >= S.chuTu - S.bao) { o.sap = true; R.baoTron(0, 0, 3, S.bao, { nguyNang: 2 }); tr.bao('rgAqSap', { x: 0, z: 0, giay: S.bao }); R.m.chum?.chayHet(); } if (o.sap && !o.chu && tr.t >= S.chuTu) { thaChu(); tr.chu = null; tr.bao('rgAqToi', { x: 0, z: 0 }); for (const u of tr.tuong) if (R.datChan(u) && hyp(u.x, u.z) < 2.6) { R.danh(u, 0.1, 'acQuy'); tr.day(u, Math.atan2(u.x, u.z), 2.5); } }
    };
    return o;
  },
  // ---------- Đảo Quỷ: Vùng Hư Ảnh ----------
  huAnh(R, cho) {
    const tr = R.tr, S = RG.huAnh, o = { k: 'huAnh', ds: cho.map(([x, z, r], i) => ({ i, x, z, r })), trongT: {} }; o.vung = p => o.ds.find(q => kc(q, p) < q.r && R.trong(q, -q.r)) || null;
    o.buoc = () => { for (const u of tr.tuong) { const q = u.mau > 0 && !(u.x > 100) ? o.vung(u) : null, cu = o.trongT[u.ben]; o.trongT[u.ben] = !!q; if (!q) { if (cu && u.tang > 0) tr.bao('rgHaRa', { u: u.ben, giay: S.giu }); continue; } if (!cu) tr.bao('rgHaVao', { u: u.ben, x: u.x, z: u.z }); tr.cheMat(u, S.nhin, 0.15); if (u.loLuc > tr.t || tr.lanhT !== undefined || tr.t - (u.raLuc ?? -9) < S.nghi || tr.t - (u.hienLuc ?? -9) < S.nghi) continue; if (u.tang > 0) u.tang = Math.max(u.tang, S.giu); else tr.anThan(u, S.giu); } };
    return o;
  },
  // ---------- Đảo Quỷ: bão bóng đêm làm mù cả sân ----------
  baoDem(R) { const tr = R.tr, S = RG.baoDem, o = { k: 'baoDem', tt: 0, t: 0, lan: 0 }; o.buoc = () => { const q = nhip(tr, o, S); if (q === 1) tr.bao('rgBdBao', { giay: S.bao }); else if (q === 2) tr.bao('rgBdToi', { giay: S.giay }); else if (q === 0) tr.bao('rgBdTan', {}); if (o.tt === 2) for (const u of tr.tuong) if (u.mau > 0) tr.cheMat(u, S.nhin, 0.12); }; return o; },
  // ---------- Đảo Quỷ: Nấm Bào Tử và Hoa Ăn Thịt ----------
  thucVat(R, cho) {
    const tr = R.tr, N = RG.thucVat.nam, A = RG.thucVat.an, o = { k: 'thucVat', ds: [], may: [], nhip: {} };
    cho.forEach(([x, z, loai], i) => { const S = RG.thucVat[loai], p = choTrong(R, x, z, S.r); if (!p) return; const q = { i, x: p.x, z: p.z, r: S.r, loai, tt: 0, t: 0, dem: 0, da: new Set() }; o.ds.push(q); q.nguyV = R.baoTron(q.x, q.z, loai === 'nam' ? N.cham + 0.3 : A.tam, 1e9, { nguyNang: 0.9 }); bia(R, q, { loai: loai === 'nam' ? 'namQ' : 'hoaQ' }); q.trung = loai === 'nam' ? u => no(q, u) : () => { if (q.tt === 3 || q.tt === 0 && tr.sanYen) return; if (++q.dem >= A.dem) { q.dem = 0; q.tt = 3; q.t = 0; q.nguyV.nguy = 0; tr.bao('rgTvNgu', { i, x: q.x, z: q.z }); } }; });
    const no = (q, u) => { if (q.tt) return; q.tt = 1; q.t = 0; q.v.mauMax = 0; q.nguyV.nguy = 0; o.may.push({ x: q.x, z: q.z, t: 0 }); R.baoTron(q.x, q.z, N.no + 0.3, N.giay, { nguyNang: 1.8 }); tr.bao('rgTvNo', { u: u?.ben, i: q.i, x: q.x, z: q.z, r: N.no, giay: N.giay }); };
    o.buoc = () => {
      for (const q of o.ds) { q.t += DT; if (q.loai === 'nam') { if (q.tt === 0) { const u = tr.tuong.find(u => R.datChan(u) && kc(u, q) < N.cham); if (u) no(q, u); } else if (q.t >= N.lai) { q.tt = 0; q.v.mauMax = 1; q.nguyV.nguy = N.cham + 0.3; tr.bao('rgTvMoc', { i: q.i, x: q.x, z: q.z }); } continue; }
        if (q.tt === 0) { const u = tr.tuong.find(u => R.datChan(u) && kc(u, q) < A.tam); if (u) { q.tt = 1; q.t = 0; q.g = goc(q, u); tr.bao('rgTvHa', { i: q.i, x: q.x, z: q.z, g: q.g, giay: A.bao }); } } else if (q.tt === 1) { if (q.t < A.bao) continue; q.tt = 2; q.t = 0; tr.chu = null; tr.bao('rgTvCan', { i: q.i, x: q.x, z: q.z, g: q.g }); for (const u of tr.tuong) if (R.datChan(u) && kc(u, q) < A.tam + 0.3 && Math.abs(lechGoc(goc(q, u), q.g)) < 0.9) { R.danh(u, A.st, 'hoaQ', q.g, A.loai); tr.troiChan(u, A.troi); } } else if (q.tt === 2) { if (q.t >= A.nghi) { q.tt = 0; q.t = 0; } } else if (q.t >= A.ngu) { q.tt = 0; q.t = 0; q.nguyV.nguy = A.tam; tr.bao('rgTvMoc', { i: q.i, x: q.x, z: q.z }); } }
      for (const m of o.may) { m.t += DT; tr.chu = null; for (const u of tr.tuong) if (!((o.nhip[u.ben] || 0) > tr.t) && R.dinh(u) && kc(u, m) < N.no + u.r * 0.3) { o.nhip[u.ben] = tr.t + N.nhip; R.danh(u, N.st, 'namQ'); tr.lamCham(u, 0.3, 0.7); } } if (o.may.some(m => m.t > N.giay)) o.may = o.may.filter(m => m.t <= N.giay);
    };
    return o;
  },
};
export { xaDoan };
