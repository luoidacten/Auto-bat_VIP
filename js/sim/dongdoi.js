// ĐỒNG ĐỘI TỰ ĐÁNH: thân riêng có máu, tự đi, tự vung. Dùng cho Oktava, lính của Victoria… (DOT_7 trở đi)
import { DT } from './data.js';
import { goc, kc, xoayToi } from './toan.js';
import { trongSan } from './chieuchung.js';
/** Đi một bước về phía p, có cột chắn thì vòng qua */
export function diToi(t, v, p, toc) { const h = goc(v, p) + (t.biChan(v, p, 0.35) ? 0.85 * (v.vong ||= t.rnd() < 0.5 ? 1 : -1) : 0); v.vx = Math.sin(h) * toc; v.vz = Math.cos(h) * toc; t.nhich(v, v.vx * DT, v.vz * DT); v.g = xoayToi(v.g, h, 9 * DT); }
/** Bật người lên rồi đáp xuống p sau giay giây, gọi khi(t, v) lúc chạm đất */
export function nhayDen(t, v, p, giay, cao, khi) { const q = trongSan(t, p, v.r); v.viec = { ten: 'nhay', t: 0, giay, cao, x0: v.x, z0: v.z, x1: q.x, z1: q.z, khi }; v.g = goc(v, q); }
/** Lao thẳng tới điểm muc(t, v), chạm địch thì gọi trung(t, v, d) một lần, tới nơi thì xong(t, v) */
export function laoDen(t, v, muc, toc, { trung, xong, lau = 0.9 } = {}) { v.viec = { ten: 'lao', t: 0, muc, toc, trung, xong, lau }; }
/** o: { loai, x, z, r, mau, giap, toc(v), tam: tầm vung tính từ mép, nhip(v), da: đà vung, danh(t, v, d), cho(t, v, d) → điểm muốn đứng hoặc null để áp sát, truoc(t, v, d) → true thì bỏ phần tự đánh, vo } */
export function dongDoi(tr, u, { x, z, mau, giap = u.cs.giap, toc, tam = 0.6, nhip = () => 1, da = 0.22, danh, cho, truoc, ...them }) {
  const p = trongSan(tr, { x, z });
  return tr.themVat({ ban: true, u: u.ben, x: p.x, z: p.z, g: u.g, r: 0.5, mauMax: mau, giap, vx: 0, vz: 0, hoi: 0.6, viec: null, cao: 0, ...them,
    buoc(t, v) {
      const d = t.dich(u); v.vx = v.vz = 0; v.g0 = v.g; if (u.mau <= 0) return void (v.het = 'tat'); v.hoi -= DT; if (truoc?.(t, v, d)) return; const V = v.viec;
      if (V) {
        V.t += DT; if (V.ten === 'nhay') { const q = Math.min(1, V.t / V.giay); v.x = V.x0 + (V.x1 - V.x0) * q; v.z = V.z0 + (V.z1 - V.z0) * q; v.cao = Math.sin(q * Math.PI) * V.cao; if (q >= 1) { v.cao = 0; v.viec = null; t.nhich(v, 0, 0); V.khi?.(t, v); } return; }
        if (V.ten === 'lao') { const p1 = V.muc(t, v), k = kc(v, p1), s = Math.min(k, V.toc * DT); v.g = goc(v, p1); const vuong = t.nhich(v, Math.sin(v.g) * s, Math.cos(v.g) * s); if (!V.da && d.mau > 0 && !(d.vang > 0) && kc(v, d) < v.r + d.r + 0.3) { V.da = true; V.trung?.(t, v, d); } if (k < 0.3 || V.t > V.lau || (vuong && k < 1)) { v.viec = null; V.xong?.(t, v); } return; }
        if (V.ten === 'vung') { if (!V.da && V.t >= da) { V.da = true; if (d.mau > 0 && !(d.vang > 0) && kc(v, d) - d.r - v.r < tamCua(v, tam) + 0.7) danh(t, v, d); } if (V.t >= da + 0.2) v.viec = null; return; }
      }
      if (d.mau <= 0) return; const thay = t.thay(u, d) && !(d.vang > 0), dung = cho?.(t, v, d), k = kc(v, d), T = tamCua(v, tam), voi = thay && k - d.r - v.r < T && !(T > 2 && t.biChan(v, d));
      if (voi) { v.g = xoayToi(v.g, goc(v, d), 10 * DT); if (v.hoi <= 0) { v.hoi = nhip(v); v.viec = { ten: 'vung', t: 0 }; v.vungLuc = t.t; return; } }
      if (dung) { if (kc(v, dung) > 0.35) diToi(t, v, dung, toc(v)); } else if (thay && !voi) diToi(t, v, d, toc(v));
    } });
}
const tamCua = (v, tam) => typeof tam === 'function' ? tam(v) : tam;
