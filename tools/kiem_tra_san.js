// Bài thử của BAN_DO_MOI.md và AI_SUONG_MU.md: 15 sân, sương mù, vật thể mới, máy trong sương. Gọi từ kiem_tra.js, phần `san` (chia nhỏ: san1.4 … san4.4).
import { TranDau } from '../js/sim/sim.js';
import { DT, SAN, sanVoDai } from '../js/sim/data.js';
import { SAN_GOC, SAN_THEM } from '../js/sim/bando.js';
import { taoMay } from '../js/sim/ai.js';
import { MA } from '../js/sim/tuong/index.js';
import { kc, goc } from '../js/sim/toan.js';
const im = () => ({}), gan = (a, b, s = 0.02) => Math.abs(a - b) <= s, co1 = (s, k) => s.some(e => e.k === k), dem = (s, k) => s.filter(e => e.k === k).length;
const TAT = [...SAN_GOC, ...SAN_THEM], trong = (s, o = {}) => ({ ...s, cot: [], tuong: [], bui: undefined, thung: [], cong: [], phu: [], may: [], hai: null, song: null, mon: {}, ...o });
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
// ---------- bước 4: bốn vật thể ----------
const MON1 = (mon, o = {}) => trong(V0, { mon, ...o }), dung1 = (t, n) => { t.t = n; if (t.monSan) t.monSan.buoc(); };
thu('Cây Sức Mạnh', () => {
  const t = dung(MON1({ suc: [[0, 0]] }), { a: 'elara', b: 'valerius' }), [u, d] = t.tuong, o = t.monSan.ds[0]; dat(u, 2, 0); dat(d, 0, 9); dung1(t, 15.1); u.hoi.s1 = 8; u.mau = u.mauMax * 0.5; const nh = { danh: true, danhKhong: true }; let luc = 0; t.dieuKhien[0] = (x, u) => ({ ...nh, ngam: goc(u, o) });
  const m0 = u.mau, s = chay(t, 6, x => o.con === 0); luc = s.at(-1)?.luc - 15.1; bai('Cây Sức Mạnh: ba đòn thường bớt 25% phần hồi còn lại mỗi đòn, hồi 3% máu mỗi đòn', dem(s, 'msSuc') === 3 && u.hoi.s1 < 3.45 && u.hoi.s1 > 3.38 - luc && u.mau - m0 > 0.085 * u.mauMax, `còn ${u.hoi.s1.toFixed(2)}s sau ${luc.toFixed(1)}s`);
  bai('Cây Sức Mạnh: +12 giáp mỗi lượt cộng dồn ba, hết trái thì 35 giây mới mọc', u.thuCong.sucCay?.v === 36 && !o.co && Math.abs(o.luc - t.t - 35) < 0.1, `${u.thuCong.sucCay?.v}`);
  const t2 = dung(MON1({ suc: [[0, 0]] }), { a: 'elara', b: 'valerius' }), [u2, d2] = t2.tuong, o2 = t2.monSan.ds[0]; dat(u2, 5, 0); dat(d2, 0, 9); dung1(t2, 15.1); t2.dieuKhien[0] = (x, u) => ({ ...nh, ngam: goc(u, o2) }); chay(t2, 3); const con1 = o2.con; dat(u2, 2.4, 0); t2.dieuKhien[0] = (x, u) => ({ chieu: 's2', ngam: goc(u, o2) }); chay(t2, 2); bai('Cây Sức Mạnh: bắn từ 5 đv và trúng chiêu đều không ăn', con1 === 3 && o2.con === 3, `${con1}, ${o2.con}`);
  dat(d2, 1, 0); dat(u2, -2, 0); t2.dieuKhien[0] = (x, u) => (o2.con > 1 ? { ...nh, ngam: goc(u, o2) } : {}); const a = chay(t2, 5, () => o2.con === 1); t2.dieuKhien = [im, (x, u) => ({ ...nh, ngam: goc(u, o2) })]; d2.cs.tam = 0.6; const b = chay(t2, 3, () => o2.con === 0); bai('Cây Sức Mạnh: hai lượt đầu của A, lượt cuối B giành được', a.filter(e => e.k === 'msSuc' && e.u === 0).length === 2 && b.some(e => e.k === 'msSuc' && e.u === 1), '');
  const t3 = dung(MON1({ suc: [[0, 0]] }), { a: 'vesper', b: 'valerius' }), [u3] = t3.tuong, o3 = t3.monSan.ds[0]; dat(u3, 1, 0); dung1(t3, 15.1); u3.tang = 5; t3.dieuKhien[0] = (x, u) => ({ ...nh, ngam: goc(u, o3) }); chay(t3, 1.5); bai('Cây Sức Mạnh: đánh cây không lộ tàng hình', o3.con < 3 && u3.tang > 0, `còn ${o3.con}, tàng ${u3.tang.toFixed(1)}`);
});
thu('Cây Sự Sống', () => {
  const t = dung(MON1({ song: [[0, 0]] }), { a: 'elara', b: 'valerius' }), [u, d] = t.tuong, o = t.monSan.ds[0]; dat(u, 4, 0); dat(d, 0, 9); chay(t, 0.1); const truoc = o.co; dung1(t, 10.1); u.mau = 0.5 * u.mauMax; u.mana = 0; t.dieuKhien[0] = (x, u) => ({ danh: !x.monSan.qua.length && o.co, danhKhong: true, ngam: goc(u, o) }); const s = chay(t, 2, () => !o.co); const Q = [...t.monSan.qua]; bai('Cây Sự Sống: từ giây 10, trúng một đòn thì rụng 4 quả xanh 1 quả vàng trong 2 đv', !truoc && Q.length === 5 && Q.filter(q => q.vang).length === 1 && Q.every(q => kc(q, o) < 2.01), `${Q.length}`);
  t.dieuKhien[0] = im; const m0 = u.mauMax, xanh = Q.find(q => !q.vang), vang = Q.find(q => q.vang); chay(t, 0.3); const a = u.mau; dat(u, xanh.x * 1.05, xanh.z * 1.05); chay(t, 0.05); const hoi = (u.mau - a) / u.mauMax, mn = u.mana / u.manaMax; dat(u, vang.x, vang.z); chay(t, 0.05); bai('Cây Sự Sống: quả xanh 3% máu và mana, quả vàng +1% máu tối đa, giữ trong nhoTran', hoi > 0.028 && hoi < 0.07 && mn > 0.025 && u.nhoTran.sucManh === 1 && Math.abs(u.mauMax / m0 - 1.01) < 1e-6, `${hoi.toFixed(3)} ${mn.toFixed(3)} ${u.nhoTran.sucManh}`);
  dat(u, 12, 0); chay(t, 8.2); bai('Cây Sự Sống: quả nằm 8 giây rồi mất, cây 25 giây mọc lại', !t.monSan.qua.length && !o.co && Math.abs(o.luc - s.at(-1).luc - 25) < 0.1, '');
  const t2 = dung(V0, { them: {}, ben: [{ id: 'valerius', cap: 9, khongCan: true, nhoTran: { sucManh: 10 } }, { id: 'elara', cap: 9, khongCan: true }] }), t1 = dung(V0), [w, e] = t2.tuong, x0 = t1.tuong[1].mau; t2.satThuong(w, e, 100, 'chuan', { chieu: 'danh' }); t1.satThuong(t1.tuong[0], t1.tuong[1], 100, 'chuan', { chieu: 'danh' }); bai('Sức Mạnh 10: sát thương +10%, máu +10%, sang hiệp sau vẫn còn', Math.abs((e.mauMax - e.mau) / (x0 - t1.tuong[1].mau) - 1.1) < 0.01 && Math.abs(w.mauMax / t1.tuong[0].mauMax - 1.1) < 1e-6, '');
});
thu('Đá Tỏa Sáng', () => {
  const s = MON1({ sang: [[0, 0]] }, { bui: [{ x: 3, z: 0, r: 1.4 }] }), t = dung(s, { a: 'elara', b: 'valerius' }), [u, d] = t.tuong, o = t.monSan.ds[0]; dat(u, -9, 0); dat(d, 3, 0); dung1(t, 10.1); chay(t, 0.1); const a = t.thay(u, d); t.danhVat(o.v, 10, u, true); chay(t, 0.1); const b = t.thay(u, d), xa = t.suong.thayDiem(0, { x: 6, z: 3 }), kia = t.suong.thayDiem(1, { x: -6, z: 3 }); chay(t, 6.1); bai('Đá Tỏa Sáng: sáng 8 đv trong 6 giây cho phe vừa đánh, thấy cả trong bụi', !a && b && xa && !kia && !t.thay(u, d) && !t.suong.thayDiem(0, { x: 6, z: 3 }), `${a} ${b} ${xa} ${kia}`);
  dung1(t, t.L.luaTu + 0.1); chay(t, 0.05); bai('Đá Tỏa Sáng: lúc sân bắt đầu thu hẹp thì sáng cho cả hai bên', t.suong.thayDiem(1, { x: -6, z: 0 }) && t.suong.thayDiem(0, { x: 6, z: 3 }), '');
});
thu('Hoa Sinh Mệnh', () => {
  const S = o => MON1({ hoa: [[0, 0]] }, o), moi = (o, them) => { const t = dung(S(o), them), [u, d] = t.tuong; dat(u, 0, 0.3); dat(d, 0, 9); t.monSan.hoa.tt = 'nu'; dung1(t, 35.1); return t; };
  { const t = moi(), [u, d] = t.tuong, H = t.monSan.hoa; chay(t, 2.9); const a = u.anHoa, lo = t.suong.thayTuong(1, u); t.satThuong(d, u, 5, 'vl', { chieu: 'danh' }); chay(t, 0.2); const b = u.anHoa; u.mau = 0.4 * u.mauMax; chay(t, 2.9); const c = u.hoaHS; chay(t, 3.2); bai('Hoa: ăn 2,9 giây trúng đòn thì ăn lại từ đầu, đang ăn thì lộ cho cả sân, ăn xong hồi 20% máu', a > 2.8 && b < 0.3 && lo && c && H.tt === 'het' && u.mau > 0.58 * u.mauMax && u.mau < 0.66 * u.mauMax, `${a} ${b} ${lo} ${c} ${(u.mau / u.mauMax).toFixed(2)}`);
    t.satThuong(d, u, 1e5, 'chuan', { chieu: 'danh' }); chay(t, 1.9); const nam = u.mau <= 0 && !t.xong; chay(t, 0.3); bai('Hồi Sinh: gục 2 giây rồi đứng dậy với 30% máu, chỉ một lần', nam && Math.abs(u.mau / u.mauMax - 0.3) < 0.03 && !u.hoaHS, `${nam} ${(u.mau / u.mauMax).toFixed(2)}`); u.mienST = 0; chay(t, 0.5); t.satThuong(d, u, 1e5, 'chuan', { chieu: 'danh' }); chay(t, 0.4); bai('Hồi Sinh: lần chết sau thì chết thật', t.xong?.thang === 1, ''); }
  { const t = moi({ vuc: true }), [u] = t.tuong; u.hoaHS = true; u.mau = 0; u.rot = { dx: 1, dz: 0 }; chay(t, 0.5); bai('Hồi Sinh: rớt vực thì chết hẳn', t.xong?.thang === 1, ''); }
  { const t = moi(), [u, d] = t.tuong, H = t.monSan.hoa; dat(u, -0.6, 0); dat(d, 0.6, 0); const s = chay(t, 3.2); const khong = !u.hoaHS && !d.hoaHS && co1(s, 'msHoaHuy'), luc = H.luc - s.find(e => e.k === 'msHoaHuy')?.luc; bai('Hoa: hai người ăn xong cùng lúc thì không ai được, 5 giây sau mọc lại', khong && Math.abs(luc - 5) < 0.05, `${khong} ${luc}`); dat(d, 9, 9); chay(t, 5.2); chay(t, 1); dat(d, 0.6, 0); dat(u, -0.6, 0); chay(t, 2.4); bai('Hoa: ai đủ 3 giây trước thì được', u.hoaHS && !d.hoaHS, `${u.hoaHS} ${d.hoaHS}`); }
  { const kq = []; for (const [id, o] of [['valerius', { do: ['giapSinhMenh'] }], ['zafir', { do: ['huyetGiap'] }], ['livor', { cap: 15 }]]) { const t = dung(S(), { ben: [{ id, cap: 12, khongCan: true, ...o }, { id: 'elara', cap: 9, khongCan: true }] }), [u, d] = t.tuong; u.hoaHS = true; chay(t, 0.2); const cuu = !!MA[id]?.giuMang || u.mon.some(m => m.chet); t.satThuong(d, u, 1e5, 'chuan', { chieu: 'danh' }); const con = u.mau > 0; chay(t, 0.1); kq.push(`${id}: ${cuu ? (con ? u.hoaHS ? 'của mình trước' : 'MẤT CẢ HAI' : 'không cứu') : 'không có'}`); } bai('Hồi Sinh: đồ và nội tại giữ mạng của tướng dùng trước, Hồi Sinh còn nguyên', !kq.some(x => x.includes('MẤT')) && kq.some(x => x.includes('trước')), kq.join('; ')); }
});
thu('Máy với vật thể', () => {
  let an = 0, tr1 = 0; const n = 5; for (let i = 0; i < n; i++) { const t = may1(MON1({ hoa: [[0, 0]] }), { a: 'valerius', b: 'elara', hat: 300 + i }), [u, d] = t.tuong; dat(u, -4, 0); dat(d, 12, 11); u.mau = 0.5 * u.mauMax; t.monSan.hoa.tt = 'nu'; t.t = 34; const T = t.triCua(0, 'vua'), h = T.hs.get(1); h.t = 20; h.gap = true; T.dat(h, 11, 10); chay(t, 8, () => u.hoaHS); if (u.hoaHS) an++; } bai('Máy: yếu máu, không thấy địch thì tới ăn hoa', an >= 4, `${an}/${n}`);
  for (let i = 0; i < n; i++) { const t = may1(MON1({ suc: [[-3, 0]] }), { a: 'valerius', b: 'elara', cap: 9, hat: 320 + i }), [u, d] = t.tuong; dat(u, -6, 0); dat(d, 12, 11); t.t = 15.1; u.hoi.s1 = 9; u.hoi.s2 = 9; u.hoi.s3 = 9; const s = chay(t, 2.6, x => x.monSan.ds[0].con < 3 && x.monSan.ds[0].co); if (co1(s, 'msSuc')) tr1++; } bai('Máy: vừa phí hết chiêu, cây cách 3 đv thì tới đánh cây', tr1 >= 4, `${tr1}/${n}`);
  { const t = may1(MON1({ song: [[-3, 0]] }), { a: 'valerius', b: 'elara', hat: 341 }), [u, d] = t.tuong; dat(u, -6, 0); dat(d, 12, 11); u.mau = 0.4 * u.mauMax; t.t = 10.1; const s = chay(t, 9); bai('Máy: yếu máu thì hái Cây Sự Sống rồi nhặt quả', co1(s, 'msCay') && s.filter(e => e.k === 'msNhat' && e.u === 0).length >= 3, `nhặt ${s.filter(e => e.k === 'msNhat').length}`); }
  { let p = 0; for (let i = 0; i < n; i++) { const t = may1(MON1({ hoa: [[0, 0]] }), { a: 'valerius', b: 'elara', hat: 360 + i }), [u, d] = t.tuong; dat(u, -7, 0); dat(d, 0, 0.2); t.monSan.hoa.tt = 'nu'; t.t = 35.1; chay(t, 4); if (!d.hoaHS) p++; } bai('Máy: địch đang ăn hoa thì chạy tới phá', p >= 4, `${p}/${n}`); }
});
thu('Đổi đòn', () => {
  const S = () => trong(SAN.dau_truong_da, { hai: null }), n = 8, VE = Math.PI / 2; let vao = 0, so = 0;
  for (let i = 0; i < n; i++) { const t = dung(S(), { a: 'valerius', b: 'aurum', cap: 12, hat: 500 + i, dk: [taoMay('kho'), im] }), [u, d] = t.tuong; dat(u, -3.5, 0); dat(d, 2, 0); d.capC.s2 = 1; d.mau = d.mauMax; chay(t, 0.3); const L = d.luot.s2?.n || 1; for (let j = 0; j < L; j++) { t.dieuKhien[1] = () => ({ chieu: 's2', ngam: -VE, ngamDat: j % 2 ? VE : -VE, xaDat: 1 }); chay(t, 0.05); t.dieuKhien[1] = im; chay(t, 0.75); } if (t.tri[0].conThoat(t.tri[0].hs.get(1))) continue; so++; const x0 = kc(u, d); let ok = x0 < 2.6; chay(t, 1, () => (ok ||= kc(u, d) < Math.max(2.6, x0 - 2))); if (ok) vao++; }
  bai('Đổi đòn: địch dùng hết lượt lướt thì máy đủ chiêu vào trong 1 giây', so >= 6 && vao / so >= 0.7, `${vao}/${so}`);
  { const t = dung(S(), { a: 'elara', b: 'valerius', cap: 9, hat: 520, dk: [taoMay('kho'), im] }), [u, d] = t.tuong; dat(u, -4, 0); dat(d, 2, 0); d.hoaHS = true; d.mau = 0.3 * d.mauMax; d.batTu = true; u.capC.s4 = 1; u.hoi.s4 = 0; const s = chay(t, 4, () => { d.mau = 0.3 * d.mauMax; }); const giu = !s.some(e => e.chieu === 's4' || (e.k === 'gay' && e.ten === 's4')) && u.hoi.s4 <= 0; d.batTu = false; d.mau = 0; chay(t, 0.05); const cho = d.hsCho > 0; chay(t, 1.7); const k = kc(u, d); bai('Đổi đòn: địch còn Hồi Sinh thì giữ chiêu cuối, nó ngã thì đứng sẵn trong tầm', giu && cho && k < u.cs.tam + 0.6 && t.thay(u, d), `${giu} ${cho} ${k.toFixed(1)}`); }
  { let du = 0; for (let i = 0; i < 4; i++) { const t = dung(S(), { a: 'valerius', b: 'ryoma', cap: 12, hat: 540 + i, dk: [taoMay('kho'), im] }); dat(t.tuong[0], -6, 0); dat(t.tuong[1], 3, 0); let x = 0; chay(t, 6, () => { x = Math.max(x, t.tri?.[0]?.nguoi.get(0)?.dd?.du || 0); }); du = Math.max(du, x); } bai('Đổi đòn: dụ chiêu không quá hai lần liền', du <= 2, `${du}`); }
});
//<<THÊM>>
}
