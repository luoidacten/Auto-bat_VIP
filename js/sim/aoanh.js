// ẢO ẢNH: hình giả đứng, chạy, vung tay như thật. Địch không biết thật giả, máy bị lừa theo tỉ lệ (xem ai.js). Dùng từ DOT_5.
import { DT } from './data.js';
import { goc, kc, kep, xoayToi } from './toan.js';
import { trongSan } from './chieuchung.js';
/** Ảo ảnh còn sống của phe u */
export const cacAnh = (tr, u) => tr.vat.filter(v => v.ao && v.u === u.ben && !v.het);
/** Đi một bước theo hướng h, không xuyên cột, không ra khỏi sân */
export function diAnh(t, v, h, toc) { v.x += Math.sin(h) * toc * DT; v.z += Math.cos(h) * toc * DT; const c = t.chamVat(v); if (c) { v.x = c.x; v.z = c.z; } v.vx = Math.sin(h) * toc; v.vz = Math.cos(h) * toc; }
/** o: { x, z, g, mau: tỉ lệ máu, song, kieu: 'dung' | 'toi' | 'tan' (chạy loạn theo huongT), đổi được giữa chừng; cuLy, toc, chem(t, v, d): vung trúng, buoc(t, v, d, k), vo(t, v, vì), tan(t, v) } */
export function taoAnh(tr, u, { x = u.x, z = u.z, mau = 0.25, song = 5, kieu = 'dung', cuLy = 1.6, toc = u.cs.tocChay, chem, buoc, ...them } = {}) {
  const p = trongSan(tr, { x, z }), vong = tr.rnd() < 0.5 ? 1 : -1;
  return tr.themVat({ loai: 'aoAnh', ao: true, cua: u.id, u: u.ben, x: p.x, z: p.z, g: u.g, r: 0.5, mauMax: Math.max(40, u.mauMax * mau), giap: u.cs.giap, song, kieu, vx: 0, vz: 0, hoi: 0.5, ...them,
    buoc(t, v) {
      const d = t.dich(u), k = kc(v, d), kieu = v.kieu; v.vx = v.vz = 0; if (v.lao) return void buoc?.(t, v, d, k); if (d.mau <= 0) return;
      if (kieu === 'tan') { const h = v.huongT ??= t.rnd() * 6.283, q = { x: v.x + Math.sin(h) * 1.1, z: v.z + Math.cos(h) * 1.1 }; if (xaMepSan(t, q) < 0.5 || t.chamVat({ ...q, r: v.r })) v.huongT = goc(v, { x: 0, z: 0 }) + (t.rnd() - 0.5) * 1.9; diAnh(t, v, v.huongT, toc * (1.2 + (v.id % 4) * 0.12)); v.g = xoayToi(v.g, v.huongT, 11 * DT); return void buoc?.(t, v, d, k); }
       const h = goc(v, d); v.g = xoayToi(v.g, h, 8 * DT); v.hoi -= DT;
      if (kieu === 'toi') { if (k > cuLy + 0.25) diAnh(t, v, h, toc); else if (k < cuLy - 0.5) diAnh(t, v, h + Math.PI, toc * 0.7); else diAnh(t, v, h + 1.57 * vong, toc * 0.45); }
      if (k < (v.tamDanh || cuLy + 0.8) && v.hoi <= 0) { v.hoi = v.nhip0 || 1.25; v.chem = t.t; chem?.(t, v, d); }                 // vung tay cho giống thật
      buoc?.(t, v, d, k);
    } });
}
/** Đổi chỗ tướng (hoặc vật) a với tướng hoặc vật b. Trả về false nếu b đang không dời được. kin: đổi lén, không để lại dấu gì */
export function doiCho(tr, a, b, kin) {
  if (b.cs) { if (b.mau <= 0 || b.vang > 0 || b.neo > 0 || b.bat || b.rot || b.khongDay || b.hoaVang > 0 || b.vo?.nang || b.gay?.bayTu || tr.mien(b)) return false; if (b.bay) { b.bay = null; b.quaMep = false; } }
  const A = { x: a.x, z: a.z }, B = { x: b.x, z: b.z }, dat = (o, p) => { o.x = p.x; o.z = p.z; const c = tr.chamVat(o); if (c) { o.x = c.x; o.z = c.z; } o.x0 = o.x; o.z0 = o.z; };
  dat(a, B); dat(b, A); if (!kin) tr.bao('doiCho', { u: a.ben ?? a.u, x: A.x, z: A.z, x1: B.x, z1: B.z, nguoi: !!b.cs }); return true;
}
/** Quay về một điểm có cách mép ít nhất r không */
export const xaMepSan = (tr, p) => tr.san.vuc === 'nua' ? Math.min(tr.bien.h - p.z, p.z > 0 ? tr.bien.w - Math.abs(p.x) : 99) : Math.min(tr.bien.w - Math.abs(p.x), tr.bien.h - Math.abs(p.z));
export const kepSan = (tr, p, r = 0.6) => ({ x: kep(p.x, r - tr.bien.w, tr.bien.w - r), z: kep(p.z, r - tr.bien.h, tr.bien.h - r) });
