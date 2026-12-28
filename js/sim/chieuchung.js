// Mảnh ghép chiêu dùng chung cho nhiều tướng.
import { DT } from './data.js';
import { goc, kc, kep, diem, trongVung, xoayToi } from './toan.js';
/** Dãy số tăng đều từ a tới b, n cấp chiêu */
export const bac = (a, b, n = 5) => Array.from({ length: n }, (_, i) => +(a + (b - a) * i / (n - 1)).toFixed(2));
export const vung = (u, o) => ({ x: u.x, z: u.z, g: u.g, ...o });
/** Hết đà thì trả về true đúng một lần */
export const hetDa = g => g.pha === 'tung' && g.t >= g.c.tung;
/** Quét vùng H một nhát: trúng thì gây sát thương chiêu, gọi sau(d, hướng) */
export function quat(tr, u, g, H, { he = 1, huong, sau, ten = g.ten, quaCot } = {}) {
  const co = tr.quetTrung(u, H, tr.stChieu(u, ten, tr.dich(u)) * he, { quaCot });
  for (const d of co || []) { const h = huong ?? (H.dai ? H.g : kc(H, d) > 0.3 ? goc(H, d) : u.g), ca = tr.gay(u, d, ten, h, he); if (ca) sau?.(d, h); }
  return co;
}
/** Lướt theo hướng u.g, gọi mỗi bước khi g.pha === 'lao'. Trúng ai trên đường thì gọi khiTrung một lần. Trả về true khi dừng. */
export function luotQua(tr, u, g, { dai, toc, rong, dung = false }, khiTrung) {
  if (u.trongHo > tr.t) dai *= 0.6; u.vuot = tr.t + 0.03; g.di ??= 0; const s = Math.min(toc * DT, dai - g.di), sx = Math.sin(u.g), sz = Math.cos(u.g), v = tr.nhich(u, sx * s, sz * s); g.di += s; u.xuyen = !dung;
  for (const d of tr.dichs(u)) if (!(g.trungNguoi & 1 << d.ben) && !(d.vang > 0) && trongVung({ x: u.x - sx * s, z: u.z - sz * s, g: u.g, dai: s + u.r + 0.1, rong }, d)) { g.trungNguoi |= 1 << d.ben; khiTrung?.(d); if (dung) { u.xuyen = false; return true; } }
  for (const w of tr.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && !(g.daVat ??= new Set()).has(w.id) && kc(u, w) < rong + w.r + 0.3) { g.daVat.add(w.id); tr.danhVat(w, tr.stChieu(u, g.ten), u); }
  if (g.di >= dai - 1e-6 || (v && v.nx * sx + v.nz * sz < -0.7)) { u.xuyen = false; return true; } return false;
}
/** Nổ tròn tại (x, z) */
/** tam: [bán kính lõi, hệ số] cho địch đứng giữa tâm nổ */
export function noTron(tr, u, x, z, r, st, { loai = 'phep', chieu, day = 0, sau, tam, cuoi } = {}) {
  const co = tr.quetTrung(u, { x, z, r }, st, { quaCot: true }); if (!co) return false;
  for (const d of co) { const h = Math.hypot(d.x - x, d.z - z) > 0.25 ? Math.atan2(d.x - x, d.z - z) : goc(u, d); tr.satThuong(u, d, tam && kc(d, { x, z }) < tam[0] ? st * tam[1] : st, loai, { chieu, huong: h, cuoi: cuoi ?? chieu === 's4' }); if (day) tr.day(d, h, day, u); sau?.(d, h); } return co;
}
/** Nhảy tức thời tới (x, z), tự chỉnh vào chỗ đứng được */
export function hien(tr, u, x, z) { const cu = { x: u.x, z: u.z }; u.x = x; u.z = z; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; tr.bao('hienRa', { u: u.ben, x: cu.x, z: cu.z, x1: u.x, z1: u.z }); }
/** Kéo điểm p vào trong sân */
export const trongSan = (tr, p, r = 0.5) => { const V = tr.cois.length && tr.coiTai(p); if (V) { const m = V.nua - r; return { x: V.x + kep(p.x - V.x, -m, m), z: V.z + kep(p.z - V.z, -m, m) }; } return { x: kep(p.x, r - tr.bien.w, tr.bien.w - r), z: kep(p.z, r - tr.bien.h, tr.bien.h - r) }; };
/** Điểm đang ngắm: theo hướng u.g, cách g.xa (g.xa đã bị chặn ở c.xa) */
export const diemNgam = (tr, u, g, gan = 0.4) => trongSan(tr, diem(u, u.g, Math.max(gan, g.xa)));
/** Đi từ u tới p, dừng trước cột đầu tiên */
export function truocCot(tr, u, p) { const k = kc(u, p), g = goc(u, p); for (let i = 0; i < k; i += 0.15) { const q = diem(u, g, i); if (tr.san.cot.some(c => kc(c, q) < c.r + u.r)) return diem(u, g, Math.max(0, i - 0.15)); } return p; }
/** Bay vòng cung tới p trong `giay` giây. Gọi mỗi bước, trả về true khi chạm đất */
export function bayToi(tr, u, g, p, giay, cao = 1.6) {
  g.bayTu ??= { x: u.x, z: u.z }; g.bayT = (g.bayT || 0) + DT; const q = Math.min(1, g.bayT / giay); u.x = g.bayTu.x + (p.x - g.bayTu.x) * q; u.z = g.bayTu.z + (p.z - g.bayTu.z) * q; u.cao = Math.sin(q * Math.PI) * cao; u.xuyen = true;
  if (q < 1) return false; u.cao = 0; u.xuyen = false; tr.nhich(u, 0, 0); g.bayTu = null; g.bayT = 0; return true;
}
/** Vòng báo trước một cú giáng: máy thấy thì né. to: né mạnh cỡ nào */
export const baoVung = (tr, u, p, r, giay, to = 1.6) => tr.themVat({ loai: 'baoVung', u: u.ben, x: p.x, z: p.z, r, nguy: r + 0.3, nguyNang: to, song: giay, dat: false });
/** Vùng chậm nằm lại trên sàn */
export const vungCham = (tr, u, p, { loai, r, giay, m, them }) => tr.themVat({ loai, u: u.ben, x: p.x, z: p.z, r, nguy: r, nguyNang: 0.4, song: giay, dat: false, buoc(t, v) { for (const d of t.dichs(u)) if (!(d.vang > 0 || t.mien(d) || kc(d, v) > r + d.r * 0.5)) { d.cham.push({ m, t: 0.03 }); them?.(t, d, v); } } });
/** Phóng người tới sát d. Trả về true khi tới nơi, null khi hụt (địch biến mất hoặc quá lâu) */
export function phongToi(tr, u, g, d, toc, lau = 0.7) {
  if (d.mau <= 0 || d.vang > 0 || g.t > lau) { u.xuyen = false; return null; } u.g = goc(u, d); const k = kc(u, d) - d.r - u.r - 0.12; if (k <= 0.05) { u.xuyen = false; return true; }
  const s = Math.min(k, toc * DT); u.xuyen = true; tr.nhich(u, Math.sin(u.g) * s, Math.cos(u.g) * s); return false;
}
/** Không thể cản phá: gọi mỗi bước. Miễn khống chế, không bị đẩy */
export function canPha(u) { u.mienKC = Math.max(u.mienKC, 0.04); u.khongDay = true; }
/** Không bị chọn nhưng vẫn thấy hình; cao: độ cao so với sàn */
export function khuat(u, cao = 0, t = 0.04) { u.vang = Math.max(u.vang, t); u.hienV = true; u.cao = cao; }
/** Quăng, kéo: bay theo hướng, không tính Kháng Đẩy. Trả về false nếu người đó không dời được */
export function nem(tr, u, d, huong, quang, { giay = 0.16 + 0.05 * quang, cao = 0, choang = 0 } = {}) {
  if (d.mau <= 0 || tr.mien(d) || d.neo > 0 || d.khongDay || (d.vungLuc > tr.t && u.ben % 2 !== d.ben % 2) || d.bat || d.vo?.nang) return false;
  tr.ngat(d, 'nem'); d.bay = { dx: Math.sin(huong), dz: Math.cos(huong), q: quang, di: 0, t: 0, dai: giay, nguon: u, cao }; d.vx = d.vz = 0; if (choang) tr.choang(d, choang + giay); tr.bao('nem', { u: d.ben, q: quang, huong }); return true;
}
/** Kéo d về sát u */
export const keoVe = (tr, u, d, o = {}) => nem(tr, u, d, goc(d, u), Math.max(0.05, kc(u, d) - 1.1), { giay: 0.24, ...o });
/** Báo cho máy một dải thẳng sắp nguy hiểm: D = [x0, z0, x1, z1], nua: nửa bề rộng. Không có hình */
export const nguyDoan = (tr, u, D, nua, giay, nang = 1.4) => tr.themVat({ loai: 'nguyDoan', u: u.ben, x: (D[0] + D[2]) / 2, z: (D[1] + D[3]) / 2, doan: D, nguy: nua + 0.35, nguyNang: nang, song: giay, dat: false });
/** Đường thẳng qua p theo hướng h, kéo dài tới hai mép sân: [x0, z0, x1, z1] */
export function xuyenSan(tr, p, h, du = 0) { const V = tr.cois.length && tr.coiTai(p); if (V) { const L = V.nua * 1.42 + du, S = Math.sin(h) * L, C = Math.cos(h) * L; return [p.x - S, p.z - C, p.x + S, p.z + C]; } const s = Math.sin(h), c = Math.cos(h), W = tr.san.w / 2 + du, H = tr.san.h / 2 + du; const di = k => { let l = 99; if (Math.abs(s) > 1e-6) l = Math.min(l, (W - Math.sign(s) * k * p.x) / Math.abs(s)); if (Math.abs(c) > 1e-6) l = Math.min(l, (H - Math.sign(c) * k * p.z) / Math.abs(c)); return Math.max(0, l); }, a = di(-1), b = di(1); return [p.x - s * a, p.z - c * a, p.x + s * b, p.z + c * b]; }
/** Sau t giây thì chạy f(trận, vật) */
export const hen = (tr, u, t, f) => tr.themVat({ loai: 'hen', u: u.ben, x: u.x, z: u.z, song: t, dat: false, tan: f });
/** Rào nhốt địch trong vòng tròn. khiCham(trận, địch, hướng) mỗi lần chạm */
export function rao(tr, u, { loai, x, z, r, giay, khiCham, buoc }) {
  return tr.themVat({ loai, u: u.ben, x, z, r, song: giay, dat: false, nhot: {}, buoc(t, v) {
    buoc?.(t, v); for (const d of t.dichs(u)) { const k = kc(d, v), m = r - d.r; v.nhot[d.ben] ??= k <= r; if (!v.nhot[d.ben] || k <= m || d.vang > 0) continue;
    const a = goc(v, d); d.x = v.x + Math.sin(a) * m; d.z = v.z + Math.cos(a) * m; if (d.bay) { d.bay = null; d.quaMep = false; t.bao('dungBay', { u: d.ben }); } khiCham?.(t, d, a, v); }
  } });
}
/** Chỗ tường, cột hoặc mép gần p nhất: { k: khoảng cách tới mép người, x, z: chỗ đứng sát, nx, nz: pháp tuyến ra ngoài } */
export function ganTuong(tr, p) {
  const V = tr.cois.length && tr.coiTai(p), W = (V ? V.nua : tr.bien.w) - p.r, H = (V ? V.nua : tr.bien.h) - p.r, ox = V ? V.x : 0, oz = V ? V.z : 0; let t = null; const xet = (x, z, nx, nz) => { const k = Math.hypot(p.x - x, p.z - z); if (!t || k < t.k) t = { k, x, z, nx, nz }; };
  xet(ox - W, p.z, 1, 0); xet(ox + W, p.z, -1, 0); xet(p.x, oz - H, 0, 1); xet(p.x, oz + H, 0, -1); for (const c of tr.san.cot) { const l = kc(c, p) || 1, nx = (p.x - c.x) / l, nz = (p.z - c.z) / l; xet(c.x + nx * (c.r + p.r), c.z + nz * (c.r + p.r), nx, nz); } return t;
}
/** p có đứng sát tường, cột hay mép sân kín không */
export const satTuong = (tr, p, xa = 0.6) => { const V = tr.cois.length && tr.coiTai(p); if (V) return Math.min(V.nua - Math.abs(p.x - V.x), V.nua - Math.abs(p.z - V.z)) < p.r + xa; return tr.san.cot.some(c => kc(c, p) < c.r + p.r + xa) || (!tr.san.vuc && Math.min(tr.bien.w - Math.abs(p.x), tr.bien.h - Math.abs(p.z)) < p.r + xa); };
/** Nhiều nhát liền: mỗi c.nhip giây một nhát, đủ c.so thì thu. nhat(n) */
export function nhieuNhat(tr, u, g, y, nhat) {
  const c = g.c; if (hetDa(g)) { g.pha = 'dam'; g.t = c.nhip; g.n = 0; } if (g.pha !== 'dam') return; if (y.ngam !== undefined && g.n) u.g = xoayToi(u.g, y.ngam, 0.07);
  if (g.t >= c.nhip) { g.t = 0; nhat(++g.n); if (g.n >= c.so) tr.thuChieu(u, g); }
}

/** Trượt theo hướng h mà mặt vẫn nhìn u.g. Gọi mỗi bước, trả về true khi hết quãng hoặc đụng vật */
export function truot(tr, u, g, h, dai, giay) { u.vuot = tr.t + 0.03; g.di ??= 0; const s = Math.min(dai * DT / giay, dai - g.di), v = tr.nhich(u, Math.sin(h) * s, Math.cos(h) * s); g.di += s; return g.di >= dai - 1e-6 || !!(v && -(Math.sin(h) * v.nx + Math.cos(h) * v.nz) > 0.7); }
/** Hướng của chiêu "lướt hướng bất kỳ": kéo ngắm trên màn chạm > hướng đang chạy > hướng ngắm */
export const huongLuot = (u, y) => y.ngamDat ?? (y.keo ? y.ngam : y.mx || y.mz ? Math.atan2(y.mx || 0, y.mz || 0) : y.ngam ?? u.g);
/** Mê hoặc hoặc khiếp sợ: không điều khiển được, bước thẫn thờ về phía muc() (nguoc: chạy ra xa) */
export function danDi(tr, u, d, giay, muc, { toc = 0.55, nguoc = false } = {}) {
  if (d.mau <= 0 || tr.mien(d)) return false; tr.choang(d, giay); if (!(d.choang > 0)) return false; tr.bao('danDi', { u: d.ben, giay: d.choang, nguoc });
  tr.themVat({ loai: 'danDi', u: u.ben, x: d.x, z: d.z, song: d.choang, dat: false, buoc(t, v) { if (!(d.choang > 0) || d.bay || d.bat || d.mau <= 0) return void (v.het = 'tan'); const p = muc(), k = kc(d, p); if (k < 1.3 && !nguoc) return; const h = goc(d, p) + (nguoc ? Math.PI : 0), s = d.cs.tocChay * toc * (d.troi > 0 ? 0 : 1); d.g = xoayToi(d.g, h, 9 * DT); d.vx = Math.sin(h) * s; d.vz = Math.cos(h) * s; tr.nhich(d, d.vx * DT, d.vz * DT); } }); return true;
}
/** Ru ngủ: đứng im, bị đánh thì tỉnh. them: đòn đánh thức đau thêm bao nhiêu. Người ru phải gọi tinhNgu trong noi.nhan */
export function ruNgu(tr, u, d, giay, them = 0) { if (d.mau <= 0 || tr.mien(d)) return; tr.choang(d, giay); if (!(d.choang > 0)) return; d.nho.ngu = { tu: tr.t + 0.12, het: tr.t + d.choang, them }; tr.bao('tpNgu', { u: u.ben, giay: d.choang }); }
export function tinhNgu(tr, d, phu) { const N = d.nho.ngu; if (!N || phu || tr.t <= N.tu) return 1; d.nho.ngu = null; if (tr.t >= N.het) return 1; d.choang = Math.min(d.choang, 0.08); tr.bao('tpTinh', { u: d.ben, x: d.x, z: d.z }); return 1 + N.them; }
/** Trả lại mana cho u, tính cả thưởng riêng của tướng (Antony nhận gấp rưỡi) */
export const traMana = (u, v) => { const cu = u.mana; if (!u.gt.nl) u.mana = Math.min(u.manaMax, u.mana + v * (u.heMana || 1)); return u.mana - cu; };
