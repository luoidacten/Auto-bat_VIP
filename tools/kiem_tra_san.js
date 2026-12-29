// Bài thử của BAN_DO_MOI.md và AI_SUONG_MU.md: 15 sân, sương mù, vật thể mới, máy trong sương. Gọi từ kiem_tra.js, phần `san` (chia nhỏ: san1.4 … san4.4).
import { TranDau } from '../js/sim/sim.js';
import { DT, SAN, sanVoDai } from '../js/sim/data.js';
import { SAN_GOC, SAN_THEM } from '../js/sim/bando.js';
import { taoMay } from '../js/sim/ai.js';
import { MA } from '../js/sim/tuong/index.js';
import { kc, goc } from '../js/sim/toan.js';
const im = () => ({}), gan = (a, b, s = 0.02) => Math.abs(a - b) <= s, co1 = (s, k) => s.some(e => e.k === k), dem = (s, k) => s.filter(e => e.k === k).length;
const TAT = [...SAN_GOC, ...SAN_THEM], trong = (s, o = {}) => ({ ...s, cot: [], tuong: [], bui: undefined, thung: [], cong: [], phu: [], may: [], hai: null, song: null, ...o });
/** Dựng trận trên sân mới. ben: danh sách tướng; dk: điều khiển */
const dung = (san, { a = 'valerius', b = 'elara', cap = 9, dk = [im, im], hat = 5, ben, them = {} } = {}) => { const t = new TranDau({ ben: ben || [{ id: a, cap, khongCan: true }, { id: b, cap, khongCan: true }], dieuKhien: dk, san, hat, ...them }); return t; };
const chay = (t, g, dk) => { const s = []; for (let i = 0; i < g / DT - 1e-6 && !t.xong; i++) { t.suKien = []; t.buoc(); s.push(...t.suKien.map(e => ({ ...e, luc: t.t }))); if (dk?.(t)) break; } return s; };
const dat = (u, x, z) => { u.x = u.x0 = x; u.z = u.z0 = z; };

export function thuSan(bai, luot) {
const thu = (ten, f) => { if (!luot()) return; try { f(); } catch (e) { bai(ten + ': lỗi khi chạy', false, e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' ')); } };
// ---------- bước 1: cỡ sân, nhịp hiệp, Hành Quân ----------
thu('Sân: số liệu', () => {
  const loi = [], doi = (ten, ds, soi = false) => { for (const [x, z] of ds || []) if (!ds.some(q => gan(q[0], -x) && (gan(q[1], -z) || soi && gan(q[1], z)))) loi.push(`${ten} (${x}; ${z}) lẻ`); };
  for (const s of TAT) {
    const soi = s.id === 'ngai_vo_than', X = o => o?.map(c => [c.x, c.z]), T = s.id + ' '; doi(T + 'cột', X(s.cot.filter(c => !c.w)), soi); doi(T + 'tường', X(s.tuong), soi); doi(T + 'bụi', X(s.bui), soi); doi(T + 'bệ', X(s.may), soi); for (const k of ['thung', 'cong', 'phu']) doi(T + k, s[k], soi); for (const k in s.mon) doi(T + k, s.mon[k], soi);
    const vat = [...X(s.cot.filter(c => !c.w)), ...X(s.tuong), ...X(s.bui) || [], ...Object.values(s.mon).flat(), ...s.xuatPhat]; for (const [x, z] of vat) if (Math.abs(x) > s.w / 2 || Math.abs(z) > s.h / 2) loi.push(`${T}(${x}; ${z}) ngoài sân`);
    const t = dung(s); for (const p of [...s.xuatPhat, ...Object.values(s.mon).flat()]) { const q = t.chamVat({ x: p[0], z: p[1], r: 0.5 }); if (q && Object.values(s.mon).flat().includes(p) && kc(q, { x: p[0], z: p[1] }) > 1) loi.push(`${T}(${p}) nằm trong vật cản`); if (q && s.xuatPhat.includes(p)) loi.push(`${T}xuất phát trong vật cản`); }
  }
  bai('Mười lăm sân: đối xứng, mọi vật trong sân, không món nào nằm trong tường', TAT.length === 15 && !loi.length, loi.slice(0, 6).join(' · '));
  const V = sanVoDai(SAN.dau_truong_da); bai('Võ Đài phóng 1,25: 40 × 30, cột giữ cỡ, tường dài thêm 1,25', V.w === 40 && V.h === 30 && gan(V.cot[0].r, 0.9) && gan(V.tuong[0].nua, SAN.dau_truong_da.tuong[0].nua * 1.25) && V.xuatPhat.length === 4 && gan(Math.abs(V.xuatPhat[0][1]), 1.5));
});
thu('Nhịp hiệp', () => {
  const t = dung(SAN.dau_truong_da, { hat: 3 }); t.san = { ...t.san, hai: null }; t.t = 59.9; for (const u of t.tuong) dat(u, u.ben ? 1 : -1, 0); const s = chay(t, 41); bai('Vòng lửa: từ giây 60, khép trong 40 giây còn bán kính 4', gan(s.find(e => e.k === 'vongLua')?.luc || 0, 60, 0.05) && gan(t.lua, 4, 0.05), `${s.find(e => e.k === 'vongLua')?.luc} ${t.lua}`);
  const v = dung(SAN.dao_thien_khong); v.t = 59.9; for (const u of v.tuong) dat(u, u.ben ? 1 : -1, 0); const q = chay(v, 35).filter(e => e.k === 'vo'); bai('Rìa vỡ: từ giây 60, mỗi nấc 6,5 giây, đủ năm nấc', q.length === 5 && gan(q[0].luc, 61.5, 0.05) && gan(q[1].luc - q[0].luc, 6.5, 0.05) && gan(v.bien.w, 6) && gan(v.bien.h, 5), q.map(e => e.luc.toFixed(1)).join(' '));
  const d = dung(SAN.dau_truong_da, { ben: [0, 1, 2, 3].map(i => ({ id: 'valerius', cap: 9 })), dk: [im, im, im, im] }); bai('Võ Đài: thu hẹp từ giây 55', d.L.luaTu === 55 && d.L.voTu === 55 && d.L.dietTu === 90);
});
thu('Hành Quân', () => {
  const t = dung(trong(SAN.dau_truong_da), { dk: [() => ({ mx: 1 }), im] }), [u, d] = t.tuong; dat(d, 14, 10); dat(u, -14, -10); const g = u.cs.tocChay; chay(t, 2.8); const a = u.vx / g; chay(t, 0.4); const b = u.vx / g; t.suong = null; chay(t, 0.45); const c = u.vx / g; chay(t, 0.2); bai('Hành Quân: 3 giây yên ổn thì +20% tốc chạy, thấy địch là hết sau 0,5 giây', gan(a, 1) && gan(b, 1.2) && gan(c, 1.2) && gan(u.vx / g, 1), [a, b, c, u.vx / g].map(x => x.toFixed(2)).join(' '));
});
//<<THÊM>>
}
