// MÁY VỚI BẢY SÂN MỚI: việc riêng của từng sân, mayrieng.js gọi. Chỉ đọc chỗ đứng của địch khi đang thấy; không thấy thì dùng bản đồ nghi ngờ.
// Đồi Gió, Con Tàu không cần việc riêng: máy đã tính sàn trôi (rieng.keo), gió bẻ đạn (rieng.lech) và né vùng báo (R.bao) trong chonHuong.
import { kc, hyp, xaDoan } from './toan.js';
import { VIEC } from './triso.js';
import { BAY, RG } from './riengso.js';
import { danhBia, veAnToan, doan } from './mayrieng.js';

/** Tới một chỗ tránh rồi thôi: con() còn đúng thì đi tiếp, vẫn đánh được dọc đường */
const tranh = (p, con, ten) => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => { if (!con()) { q.nghiT = -9; return null; } q.toi = p; const r = { ...y, mon: ten, mx: 0, mz: 0 }; if (u.gt.chieu[r.chieu]?.luotDi) delete r.chieu; return kc(u, p) < 0.3 ? r : { ...r, ...diToi(tran, T, u, m, q, d, p, chonHuong) }; };

export const VIEC_MOI = [
  // Xưởng: băng sắp (hoặc đang) tăng tốc mà mình đứng trên băng, gần cuối băng thì về lối thép; đã ở lối thép thì giữ chân ở đó
  function xuong(tran, T, u, m, q, h, them) {
    const M = tran.rieng.m.xuong; if (!M?.tt || !M.nhanh()) return; const S = RG.xuong, N = S.nhip, B = tran.bien, s = u.z > 0 ? -1 : 1, con = (B.w - s * u.x) / Math.min(S.toiDa, S.toc * N.nhanh), an = p => Math.abs(p.z) < S.giua - 0.15 || (Math.abs(p.z) > S.ngoai + 0.15 && Math.abs(p.z) < B.h - 0.7);
    if (con > N.giay + 1.5 && M.tren(u)) return; them('nap', M.tren(u) ? BAY.nap : VIEC.danh.goc + 30, { lam: veAnToan({ nap: () => M.tt && M.nhanh() ? { lan: M.lanN, den: 3, co: true, an, cho: () => [{ x: u.x - s, z: 0 }, { x: u.x - s, z: Math.sign(u.z || 1) * (S.ngoai + 1.1) }].filter(p => !tran.chamVat({ ...p, r: u.r, ben: u.ben })) } : null }, 'lên lối thép') });
  },
  // Học Viện: tia sắp quét tới thì nép ra sau bức tường gần nhất, nếu còn kịp
  function laser(tran, T, u, m, q, h, them) {
    const M = tran.rieng.m.laser; if (!M?.bat || M.con(u) > 2.4) return; let b = null, x = 1e9; for (const p of M.cho(u)) { const k = kc(u, p); if (k < x) { x = k; b = p; } } if (!b || x / u.cs.tocChay > M.con(u) + 0.4) return;
    them('nap', BAY.nap, { lam: tranh(b, () => { const c = M.con(u); return c < 3 || kc(u, b) > 0.4 && kc(u, b) < 6 && c < 99; }, 'nép tia') });
  },
  // Đảo Rune: tới bệ đang sáng (hoặc sắp sáng), vào vòng rồi thì vừa đánh vừa giữ chân trong vòng
  function rune(tran, T, u, m, q, h, them) {
    const M = tran.rieng.m.rune; if (!M?.tt) return; const S = RG.rune, V = VIEC.rune, b = M.be(), p = M.tt === 2 ? M.giuT / S.giu : 0, s = V.goc + (M.phe === u.phe ? V.minh : M.phe >= 0 ? V.dich : 0) * p + V.dv * Math.max(0, kc(u, b) - S.r) + (u.mau < 0.3 * u.mauMax ? V.yeu : 0);
    them('rune', s, { lam: veAnToan({ nap: () => M.tt && M.be() === b ? { lan: M.lan, den: 3, co: true, an: p => kc(p, b) < S.r - 0.35, cho: () => [{ x: b.x, z: b.z }] } : null }, 'giành rune') });
  },
  // Đồng Cỏ: địch ở trong (hoặc rất có thể đang nấp trong) cánh cỏ mà mình ở ngoài thì đánh đổ chum lửa
  function chum(tran, T, u, m, q, h, them, { e }) {
    const M = tran.rieng.m.chum; if (!M) return; for (const o of M.ds) { if (!o.lua || kc(u, o) > 9) continue; o.vg ??= M.vung(o); if (o.vg.some(b => b.chay || kc(b, u) < b.r0 + 0.3)) continue; const d = e && doan(e, 0.8), tin = e ? o.vg.some(b => kc(b, d) < b.r0 - 0.2) ? 1 : 0 : Math.min(1, o.vg.reduce((s, b) => s + (T.trongBui(M.bui.indexOf(b)) || 0), 0)); if (tin < 0.45) continue; them('bay', VIEC.bay.goc + VIEC.bay.trung * tin - 3 * Math.max(0, kc(u, o) - u.cs.tam), { lam: danhBia(o, false, () => o.lua, 'đốt cỏ'), vatM: o }); }
  },
  // Đảo Latter: gió đang thổi mà địch (hoặc chỗ nghi có địch) ở bờ bên kia thì nhảy qua; sắp chết mà địch sát bên thì cũng nhảy
  function nhay(tran, T, u, m, q, h, them, { e }) {
    const M = tran.rieng.m.ho; if (!M) return; e ||= h.gap && tran.t - h.t < 5 ? T.diem(h) : T.vung(h, u); if (!e || M.con() < 1.2) return; const l = hyp(u.x, u.z), bo = l - M.r; if (bo > 6 || bo / u.cs.tocChay > M.con() - 0.6) return; const k = kc(u, e), yeu = u.mau < 0.4 * u.mauMax, qua = xaDoan({ x: 0, z: 0 }, u.x, u.z, e.x, e.z) < M.r * 0.95 && k > Math.max(u.cs.tam, 5) && !yeu, chay = yeu && k < 5 && hyp(e.x, e.z) > l - 0.5; if (!qua && !chay) return;
    them('nhay', VIEC.nhay.goc - 4 * bo, { lam: (tran, T, u, m, q, d, h, y) => { const l = hyp(u.x, u.z) || 1; if (M.con() < 0.35 || u.bat) { q.nghiT = -9; return null; } return { ...y, mon: 'nhảy giếng gió', mx: -u.x / l, mz: -u.z / l, chieu: undefined }; } });
  },
];
