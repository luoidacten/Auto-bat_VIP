// Bấm từng chiêu như người chơi (chạm, giữ; địch gần, địch xa), chiêu nào bấm lại được thì bấm lại ngay tới hai lần, rồi bỏ tay chạy đi: chiêu nào giữ tướng quá lâu là quên gọi thuChieu. Chỉ dùng cho tools/kiem_tra.js
import { TranDau } from './sim.js';
import { SAN_DA, DT, TUONG } from './data.js';
import { MA } from './tuong/index.js';
import { DIEU_KIEN } from './tap.js';
export function thuKet(ds = Object.keys(TUONG), han = 7) {
  const ra = [];
  for (const id of ds) for (const bien of [null, ...(MA[id]?.tap || []).filter(b => b.lam)]) for (const k of ['s1', 's2', 's3', 's4', 'p']) for (const xa of [2, 7]) for (const giu of [0, 1]) {
    let bam = true, n = 0, san = false; const nguoi = () => { if (!san) return {}; if (bam && n++ < 30) return { chieu: k, ngam: Math.PI / 2, giu: true, keo: false }; bam = false; return { ngam: Math.PI / 2, mx: -1, mz: 0, giu: giu && lau < 1.6 }; };
    let lau = 0, dai = 0, t0 = null, lan = 0; const t = new TranDau({ ben: [{ id, cap: 15, khongCan: true }, { id: 'valerius', cap: 15, khongCan: true }], dieuKhien: [nguoi, () => ({})], san: { ...SAN_DA, daLo: false } }), [u, d] = t.tuong; u.nguoi = true; u.x = 2; u.z = 0; d.x = 2 + xa; d.z = 0; d.mau = d.mauMax = 1e6; u.mana = u.manaMax; if (bien) { bien.lam(t, u); for (let i = 0; i < 90; i++) t.buoc(); u.x = 2; u.z = 0; d.x = 2 + xa; d.z = 0; } if (!u.gt.chieu[k]) continue; DIEU_KIEN[id]?.(u, k, t); u.capC[k] = Math.max(1, u.capC[k] || 0); u.hoi[k] = 0; if (u.luot[k]) u.luot[k].n = u.luot[k].max; u.mana = Math.max(u.mana, u.gt.chieu[k].mana || 0); san = true; n = 0; bam = true; const t1 = t.t;
    for (let i = 0; i < (han + 1) / DT && !t.xong; i++) { t.suKien = []; t.buoc(); if (u.gay && u.gay.ten !== 'danh') { bam = false; if (u.gay !== t0) { t0 = u.gay; lau = 0; } lau += DT; dai = Math.max(dai, lau); } else if (!bam && u.lai[k] && lan < 2) { lan++; bam = true; n = 0; t0 = null; } else if (!bam && t.t - t1 > 0.6) break; }
    ra.push({ id, k, bien: bien?.ten || '', xa, giu, lan, dai: +dai.toFixed(2) });
  }
  return ra;
}
