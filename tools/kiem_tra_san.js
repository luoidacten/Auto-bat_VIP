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
// ---------- bước 2: sương mù ----------
thu('Sương: thấy và khuất', () => {
  const R = trong(SAN.dau_truong_da), t = dung(R), [u, d] = t.tuong, S = t.suong; dat(u, -4, 0); dat(d, 4.9, 0); chay(t, 0.02); const a = t.thay(u, d); dat(d, 5.2, 0); chay(t, 0.02); const b = t.thay(u, d); bai('Sương: thấy trong 9 đv, xa hơn thì khuất', a && !b && !t.thay(d, u));
  const T = (san, x1, z1, x2, z2) => { const q = dung(san); q.t = 5; dat(q.tuong[0], x1, z1); dat(q.tuong[1], x2, z2); chay(q, 0.02); return q.thay(q.tuong[0], q.tuong[1]); }, tg = o => trong(R, { tuong: [{ x: 0, z: 0, nua: 2, day: 0.4, dx: 0, dz: 1, ...o }] });
  bai('Sương: cột, tường cao, tường nứt che mắt; tường thấp và thùng thì không', !T(trong(R, { cot: [{ x: 0, z: 0, r: 0.9 }] }), -3, 0, 3, 0) && !T(tg({}), -3, 0, 3, 0) && !T(tg({ nut: 3 }), -3, 0, 3, 0) && T(tg({ thap: true }), -3, 0, 3, 0) && T(trong(R, { thung: [[0, 0]] }), -3, 0, 3, 0));
  const bui = trong(R, { bui: [{ x: 3, z: 0, r: 1.5 }] }); bai('Sương: bụi phải vào cùng hoặc cách 2,2 đv', !T(bui, 0.5, 0, 3, 0) && T(bui, 0.9, 0, 3, 0) && T(bui, 2, 0.5, 3.8, 0));
  chay(t, 0.2); const c0 = S.cuoi[0].get(1); dat(d, 12, 5); chay(t, 1); const c1 = S.cuoi[0].get(1); bai('Sương: nhớ chỗ thấy lần cuối, không cập nhật khi khuất', !!c0 && gan(c1.x, 4.9, 0.1) && gan(S.khuat(0, 1), t.t - c1.t, 0.001) && S.khuat(0, 1) > 1, `${c1?.x}`);
});
thu('Sương: lộ mình', () => {
  const t = dung(trong(SAN.dau_truong_da), { a: 'elara', b: 'valerius' }), [u, d] = t.tuong; dat(u, -7, 0); dat(d, 7, 0); chay(t, 0.1); const a = t.thay(d, u); t.satThuong(u, d, 50, 'vl', { chieu: 's1' }); chay(t, 0.5); const b = t.thay(d, u), n = t.thay(u, d); chay(t, 0.6); bai('Sương: đánh trúng từ trong sương thì lộ 1 giây', !a && b && !t.thay(d, u), [a, b, t.thay(d, u)].join());
  bai('Elara: kẻ bị Nhắm Chuẩn lộ ra suốt thời gian nhắm dù ở trong sương', n && u.nham?.het > t.t && t.thay(u, d));
  const q = dung(trong(SAN.dau_truong_da), { a: 'valerius', b: 'borg' }), [r, v] = q.tuong; dat(r, -7, 0); dat(v, 7, 0); r.capC.s4 = 1; r.hoi.s4 = 0; r.mana = 999; let l = 0; q.dieuKhien[0] = () => l++ ? {} : { chieu: 's4', ngam: 0 }; chay(q, 0.2); const c = q.thay(v, r); chay(q, 1.2); bai('Sương: dùng chiêu cuối thì lộ 1 giây', c && !q.thay(v, r));
  const e = dung(trong(SAN.dau_truong_da), { a: 'elara' }), [E, D] = e.tuong; dat(E, -13, 0); dat(D, 13, 0.4); E.capC.s4 = 1; E.hoi.s4 = 0; E.mana = 999; l = 0; e.dieuKhien[0] = () => l++ ? {} : { chieu: 's4', ngam: Math.PI / 2 }; let xa = false; chay(e, 2.2, x => { if (x.suong.den.some(o => o.x > -2)) xa = true; }); bai('Elara: Tiễn Thần bay tới đâu sáng tới đó', xa);
  const L = dung(trong(SAN.dau_truong_da), { a: 'lucy' }), [Y, Z] = L.tuong; dat(Y, -13, 0); dat(Z, 13, 0); Y.capC.s4 = 1; Y.hoi.s4 = 0; Y.mana = 999; l = 0; L.dieuKhien[0] = () => l++ ? {} : { chieu: 's4', ngam: 0 }; chay(L, 1.2); bai('Lucy: chiêu cuối xóa sương cả sân', L.thay(Y, Z) && L.suong.thayDiem(0, { x: 10, z: -10 }));
});
thu('Sương: chung mắt', () => {
  const t = dung(sanVoDai(trong(SAN.dau_truong_da)), { ben: ['valerius', 'elara', 'ryoma', 'borg'].map(id => ({ id, cap: 9, khongCan: true })), dk: [im, im, im, im] }), [a, b, c, d] = t.tuong; dat(a, -15, 0); dat(c, 0, 0); dat(b, 6, 0); dat(d, 18, 10); chay(t, 0.1); const x = t.thay(a, b), y = t.thay(a, d); c.mau = 0; chay(t, 0.1); bai('Sương: Võ Đài hai đồng đội thấy chung, đồng đội chết thì mất mắt', x && !y && !t.thay(a, b));
  const r = dung(trong(SAN.dau_truong_da), { a: 'roxie' }), [u, e] = r.tuong; dat(u, -12, 0); dat(e, 6, 0); r.vat.push({ id: 991, u: 0, x: 2, z: 0, x0: 2, z0: 0, r: 0.5, mau: 100, mauMax: 100, song: 99, t: 0 }); chay(r, 0.05); const p = r.thay(u, e); dat(e, 8, 0); chay(r, 0.05); bai('Sương: vật triệu hồi nhìn được 5 đv cho phe mình', p && !r.thay(u, e));
});
// ---------- máy trong sương (AI_SUONG_MU.md mục 11) ----------
const V0 = trong(SAN.dau_truong_da), tg = (x, z, nua, dx, dz) => ({ x, z, nua, day: 0.4, dx, dz }), kieuV = 'valerius';
/** Máy ở phe 0, phe 1 do mình lái. dk1(t) trả về ý định */
const may1 = (san, o = {}, dk1 = im, kho = 'vua') => dung(san, { a: kieuV, b: 'borg', ...o, dk: [taoMay(kho), t => dk1(t)] });
thu('Máy: không gian lận', () => {
  // địch thấy ở bên phải, khuất rồi bị dời sang góc khác mà không để lại dấu vết: máy phải đi về phía cũ
  let dung0 = 0; const n = 8; for (let i = 0; i < n; i++) { const t = may1(V0, { hat: 20 + i }), [u, d] = t.tuong; dat(u, -6, 0); dat(d, 2.4, 3); chay(t, 0.6); const x0 = d.x, z0 = d.z; dat(d, -12, -9); t.suong.o = {}; dat(u, -6, 3); chay(t, 1); const h = t.tri[0].hs.get(1); if (!h.thay && u.x > -5.6 && kc(t.tri[0].diem(h), { x: x0, z: z0 }) < 6) dung0++; }
  bai('Máy: địch khuất rồi bị dời đi chỗ khác, máy vẫn tới chỗ cũ (không nhìn trộm)', dung0 >= n - 1, `${dung0}/${n}`);
  const t = may1(V0, { hat: 3 }), [u, d] = t.tuong; dat(u, -6, 0); dat(d, 2, 0); chay(t, 0.4); dat(d, 13, 9); d.mau = 300; d.hoi.s1 = 77; chay(t, 0.5); const T = t.tri[0], b = T.bong(1); bai('Máy: bóng nhớ lại giữ máu lúc thấy cuối, không đọc máu và hồi chiêu thật', b.mau > 1000 && b.hoi.s1 < 70 && b.x < 8 && b.gay === null, `${Math.round(b.mau)} ${b.hoi.s1}`);
  const q = may1(V0), [a, c] = q.tuong; dat(a, -12, 0); dat(c, 12, 0); q.vat.push({ id: 77, u: 1, x: 12, z: 3, x0: 12, z0: 3, r: 2, nguy: 2, song: 99, t: 0 }); chay(q, 0.2); let thay = 9; q.tri[0].quaMat(() => { thay = q.vat.filter(v => v.id === 77).length + q.dichs(a).length; }); bai('Máy: vật và địch ngoài tầm nhìn không có trong danh sách máy đọc', thay === 0 && q.vat.some(v => v.id === 77), `${thay}`);
});
thu('Máy: bản đồ nghi ngờ', () => {
  const t = may1(V0), [u, d] = t.tuong; dat(u, -14, 0); dat(d, 0, 0); chay(t, 0.3); const T = t.tri[0], h = T.hs.get(1); dat(d, -6, 0); chay(t, 0.2); const a = h.thay; dat(d, 14, 0); h.vx = 0; dat(u, -14, 0); t.dieuKhien[0] = (tr, x) => { T.buoc(); return {}; }; chay(t, 2.5); const tong = h.G.reduce((p, q) => p + q, 0); let xa = 0, nhin = 0; for (let c = 0; c < T.n; c++) if (h.G[c] > 0.001) { const p = T.o(c); xa = Math.max(xa, kc(p, h)); if (T.nhinO(c)) nhin++; }
  bai('Máy: khả năng cộng lại bằng 100%, lan không nhanh hơn tốc chạy, ô đang nhìn mà trống thì về 0', a && gan(tong, 1, 0.01) && xa < 2.5 * 5.2 && xa > 3 && nhin === 0, `tổng ${tong.toFixed(3)} xa ${xa.toFixed(1)} ô nhìn ${nhin}`);
});
thu('Máy: cắt đầu', () => {
  // địch chạy sang phải (z tăng) rồi khuất sau tường: trong 1 giây máy phải đi lệch về phía nó chạy tới
  let dung0 = 0; const n = 8; for (let i = 0; i < n; i++) { const s = trong(V0, { tuong: [tg(1, 6.5, 5, 0, 1)] }), t = may1(s, { hat: 60 + i }, () => ({ mz: 1 })), [u, d] = t.tuong; dat(u, -3.5, 3.4); dat(d, 3.6, -1.4); let k = null, don = false; chay(t, 3.5, x => { const h = x.tri?.[0]?.hs.get(1); if (h?.gap && !h.thay) { k ??= x.t; const q = x.tri[0].nguoi.get(0); if (x.t - k > 0.25 && q.toi && q.toi.z > h.z + 0.8) don = true; } return k && x.t - k > 1; }); if (don) dung0++; } bai('Máy: địch chạy khuất sau tường thì đón đầu phía nó chạy tới', dung0 >= 7, `${dung0}/${n}`);
});
thu('Máy: soi bụi', () => {
  let soi = 0; const n = 10; for (let i = 0; i < n; i++) { const s = trong(V0, { bui: [{ x: 3, z: 0.3, r: 1.5 }] }), t = may1(s, { a: 'elara', hat: 90 + i }), [u, d] = t.tuong; dat(u, -4.5, 0); dat(d, 3, 0); t.t = 5; chay(t, 0.2); const T = t.tri[0], h = T.hs.get(1); h.gap = true; T.dat(h, 3.4, 0.4); h.t = t.t; let gan0 = 99, co = false; chay(t, 4, x => { const q = x.tri[0].nguoi.get(0); if (q?.soi) co = true; if (!x.tri[0].hs.get(1).thay) gan0 = Math.min(gan0, kc(u, s.bui[0])); return x.tri[0].hs.get(1).thay; }); if (co || gan0 > 1.5 + 1.4) soi++; } bai('Máy: khả năng địch trong bụi trên 25% thì soi hoặc đi vòng, ít nhất 7/10 lần', soi >= 7, `${soi}/${n}`);
});
thu('Máy: tên bay từ sương', () => {
  let dung0 = 0; const n = 8; for (let i = 0; i < n; i++) { const t = may1(V0, { b: 'elara', hat: 130 + i }), [u, d] = t.tuong; dat(u, 0, 0); dat(d, 0, 12.5 - 0.5); chay(t, 0.2); const T = t.tri[0], h = T.hs.get(1); T.dat(h, -12, 0); h.gap = true; h.t = t.t - 4; const g = goc(d, u); t.banTen(d, { loai: 's2', huong: g, toc: 18, dai: 16, rong: 0.3, st: 60 }); chay(t, 1); const p = T.diem(h); if (h.thay || (p.z > 5 && Math.abs(p.x) < 4)) dung0++; } bai('Máy: đạn bay ra từ sương thì dồn nghi ngờ ngược đường đạn', dung0 >= 7, `${dung0}/${n}`);
});
thu('Máy: bỏ đuổi', () => {
  // địch nhanh hơn, chạy vòng: đuổi 3 giây không gần thêm thì bỏ, không đứng khựng
  const t = may1(trong(V0, { w: 40, h: 30 }), { b: 'borg', hat: 8 }, x => { const [u, d] = x.tuong; const a = Math.atan2(d.x, d.z) + 0.5; return { mx: Math.sin(a) * 11 - d.x, mz: Math.cos(a) * 11 - d.z }; }), [u, d] = t.tuong; u.capC = { s1: 0, s2: 0, s3: 0, s4: 0, p: 0 }; dat(u, 0, 6); dat(d, 0, 11); d.cs.tocChay = u.cs.tocChay * 1.12; let bo = 0, dungYen = 0, lau = 0; chay(t, 14, x => { d.cs.tocChay = u.cs.tocChay * 1.12; const q = x.tri?.[0]?.nguoi.get(0); if (q?.boT > x.t) bo++; if (Math.hypot(u.vx, u.vz) < 0.4) { dungYen += DT; lau = Math.max(lau, dungYen); } else dungYen = 0; }); bai('Máy: đuổi 3 giây không gần thêm thì bỏ, đi làm việc khác, không đứng khựng quá 0,5 giây', bo > 0 && lau < 0.5, `bỏ ${bo} khựng ${lau.toFixed(2)}`);
});
//<<THÊM>>
}
