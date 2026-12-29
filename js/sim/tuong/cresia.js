// CRESIA, Vũ Công Nhật Nguyệt. Luật theo DOT_16.md mục 7, sửa theo lời người dùng 30/12/2026 (đè lên tài liệu): Ám Lưu chỉ phá Ấn Nhật và mỗi ấn bớt hồi S2,
// Quang Tiễn ra nhanh, Vòng Múa không khóa người nên nối chiêu ngay trong lúc xoay, phá hay gặt ấn thì hồi máu, vừa đổi điệu thì chịu đòn nhẹ đi. Số ở MUA.
// Nhật Cung gieo Ấn Nguyệt, Nguyệt Song Đao gieo Ấn Nhật. Đổi dạng bằng S3 là gặt: ấn trăng thành Mưa Tên, ấn nắng thành choáng, đủ cả hai loại là Nhật Thực.
import { DT } from '../data.js';
import { goc, kc, diem, kep, trongVung } from '../toan.js';
import { hetDa, bac, luotQua, truot, hen, nguyDoan, truocCot, huongLuot } from '../chieuchung.js';
import { nghiChung, huongThoat } from '../maychung.js';
/** Ấn: gốc, mỗi cấp, % SMPT. ng là trăng (Mưa Tên), nh là nắng (Lóe Nắng) */
const MUA = { can: 6, cho: 6, hoi: [0.009, 0.04], hoiToi: 10, boS2: 1, boS1: 0.5, lua: 0.8, giamLua: 0.3, giamDao: 0.1 };      // can, cho: phá mấy ấn, cách mấy giây thì có Nguyệt Luân; hoi: % máu tối đa, % SMPT mỗi ấn; boS2: giây bớt mỗi Ấn Nhật; boS1: đổi dạng bớt nửa hồi S1; lua: giây chịu đòn nhẹ sau khi đổi dạng
const SO = { ng: [8, 1.5, 0.07], nh: [6, 1.2, 0.06] }, HAI = { ng: 'nh', nh: 'ng' }, GIEO = { cung: 'ng', dao: 'nh' }, HOI = { s1: bac(8, 6), s2: bac(12, 8), s3: bac(6, 3.8), s4: [110, 95, 80] };
const BO = {
  cung: {
    s1: { kieu: 'nguyetQuang', ten: 'Nguyệt Quang Tiễn', phim: 'Q', loai: 'phep', hoi: HOI.s1, mana: 40, tung: 0.18, dai: 6.5, rong: 0.6, tam: 6.5, goc: 50, st: bac(25, 75), smpt: 0.25, thu: 0.14, di: 0.3 },
    s2: { kieu: 'quangTien', ten: 'Quang Tiễn', phim: 'E', loai: 'phep', hoi: HOI.s2, mana: 50, tung: 0.26, sang: 0.1, dai: 8, rong: 0.7, tam: 8, mu: bac(0.8, 1.2), them: bac(0.3, 0.5), st: bac(70, 190), smpt: 0.5, thu: 0.1 },
    s3: { kieu: 'buocTrang', ten: 'Bước Trăng', phim: 'F', loai: 'phep', hoi: HOI.s3, mana: 20, tung: 0.02, dai: 3, rong: 0.65, toc: 17, luotDi: true, st: bac(20, 80), smpt: 0.2, thu: 0.05 },
    s4: { kieu: 'nguyetThuc', ten: 'Nguyệt Thực Tiễn', phim: 'R', loai: 'phep', hoi: HOI.s4, mana: 100, tung: 0.6, dai: 12, rong: 0.6, tam: 12, st: [250, 375, 500], smpt: 0.8, thu: 0.25 },
  },
  dao: {
    s1: { kieu: 'vongMuaC', ten: 'Vòng Múa', phim: 'Q', loai: 'phep', hoi: HOI.s1, mana: 40, tung: 0.04, tuThan: true, tam: 2.4, st: bac(30, 85), smpt: 0.28, thu: 0.26, di: 1 },
    s2: { kieu: 'amLuu', ten: 'Ám Lưu', phim: 'E', loai: 'phep', hoi: HOI.s2, mana: 50, tung: 0.12, dai: 4.5, rong: 0.75, toc: 22, luotDi: true, them: bac(0.3, 0.5), st: bac(70, 190), smpt: 0.5, thu: 0.06 },
    s3: { kieu: 'buocNangC', ten: 'Bước Nắng', phim: 'F', loai: 'phep', hoi: HOI.s3, mana: 20, tung: 0.02, lui: 3, bay: 0.28, dai: 7, rong: 0.3, luotDi: true, mu: bac(1, 1.5), st: bac(40, 140), smpt: 0.35, thu: 0.1 },
    s4: { kieu: 'nhatDieu', ten: 'Nhật Diệu Trảm', phim: 'R', loai: 'phep', hoi: HOI.s4, mana: 100, tung: 0.5, dai: 5, rong: 0.8, toc: 22, luotDi: true, st: [250, 375, 500], smpt: 0.8, thu: 0.25 },
  },
};
export const daoC = u => u.nho.crD === 'dao';
const laTuong = d => d.nho && d.cs && d.ben !== undefined, giayAn = u => u.n.nganDu ? 8 : 6, hs = (u, c, k) => (c.st[Math.max(0, u.capC[k] - 1)] || 0) + c.smpt * u.cs.smpt;
const so = (u, d) => u.nho.crAn[d.ben] ??= { ng: 0, nh: 0, tng: 0, tnh: 0, vh: null, nt: -9 };
/** Số ấn loại k của u đang nằm trên d */
export const nAn = (tr, u, d, k) => { const A = u.nho.crAn?.[d.ben]; return A && A['t' + k] > tr.t ? A[k] : 0; };
function gan(tr, u, d, k, n = 1) {
  if (!laTuong(d) || d.mau <= 0 || d.chanLuc === tr.t) return; const A = so(u, d), vh = A.vh?.k === k, cu = nAn(tr, u, d, k); A[k] = vh ? cu + n : Math.min(5, cu + n); A['t' + k] = tr.t + giayAn(u); if (vh) A.vh.t = tr.t; tr.bao('crAn', { u: u.ben, d: d.ben, loai: k, n: A[k] });
}
/** Hai nửa chiêu cuối và ấn thứ 6 trở đi: cộng lại không quá 65% máu tối đa của d */
function tran65(tr, u, d, st, o) { const T = u.nho.crTong[d.ben] || 0, con = 0.65 * d.mauMax - T; if (con <= 0) return 0; const ca = tr.satThuong(u, d, st, 'phep', { ...o, toiDa: con }) || 0; u.nho.crTong[d.ben] = T + ca; return ca; }
/** Choáng của Cresia lên một người: tối đa 2,2 giây mỗi 6 giây, dư ra thì thành làm chậm */
function choangC(tr, u, d, s) { const L = (u.nho.crCh[d.ben] = (u.nho.crCh[d.ben] || []).filter(e => e.t > tr.t - 6)), con = 2.2 - L.reduce((a, e) => a + e.s, 0), c = Math.min(s, con); if (c > 0.05) { tr.choang(d, c); L.push({ t: tr.t, s: c }); } if (s - Math.max(0, c) > 0.05) tr.lamCham(d, 0.3, s); }
function muC(tr, u, d, s) { if ((u.nho.crMu[d.ben] || -9) > tr.t - 4) return; u.nho.crMu[d.ben] = tr.t; tr.lamMu(d, Math.min(1.5, s)); }
/** Nổ n ấn loại k trên d. tu: chiêu nào làm nổ */
function noAn(tr, u, d, k, n, tu, he = 1) {
  if (n <= 0) return; const c = SO[k], moi = (c[0] + c[1] * u.cap + c[2] * u.cs.smpt) * he, st = Math.min(5, n) * moi, du = Math.max(0, n - 5) * moi * 0.7, ma = ++soMa;
  if (k === 'nh') { tr.bao('crLoe', { u: u.ben, d: d.ben, x: d.x, z: d.z, n }); tr.satThuong(u, d, st, 'phep', { chieu: tu, ma: 'crn' + ma }); if (du) tran65(tr, u, d, du, { chieu: tu, ma: 'crn' + ma }); return; }
  tr.bao('crMua', { u: u.ben, d: d.ben, n }); for (let i = 0; i < 3; i++) hen(tr, u, 0.12 + i * 0.13, t => {
    if (u.mau <= 0 || d.mau <= 0 || d.vang > 0 || (d.gay?.c?.luotDi && d.gay.pha !== 'tung' && d.gay.pha !== 'thu')) return; tr.bao('crTen', { u: u.ben, x: d.x, z: d.z, n }); t.satThuong(u, d, st / 3, 'phep', { chieu: tu, ma: 'crt' + ma }); if (du) tran65(t, u, d, du / 3, { chieu: tu, ma: 'crt' + ma });
    if (u.n.trangLan) for (const e of t.dichs(u)) if (e !== d && !(e.vang > 0) && kc(e, d) < 1.5 + e.r) t.satThuong(u, e, st / 6, 'phep', { chieu: tu, ma: 'crt' + ma });
  });
}
let soMa = 0;
/** Vừa phá s ấn: đếm cho Nguyệt Luân, và hồi máu theo số ấn. Còn múa là còn sống */
function demPha(tr, u, s) { if (s <= 0) return; u.nho.crPha = Math.min(2 * MUA.can, u.nho.crPha + s); tr.hoiMau(u, Math.min(MUA.hoiToi, s) * (MUA.hoi[0] * u.mauMax + MUA.hoi[1] * u.cs.smpt)); }
/** Lần dùng lại của S2: động tác nhanh hơn lần đầu */
const s2Lai = (dang, lan) => { const c = BO[dang].s2; return { ...c, lan, tung: c.tung * 0.6 }; };
/** Nguyệt Luân Hộ Thể: giáp ảo và ba lưỡi trăng quay quanh người */
function luanC(tr, u) { const n = u.nho; n.crPha = Math.min(MUA.can, Math.max(0, n.crPha - MUA.can)); n.crLuanT = tr.t + MUA.cho; tr.taoKhien(u, 70 + 13 * u.cap + 0.4 * u.cs.smpt, 4); n.crLuoi = { con: 3, het: tr.t + 6, cham: {} }; tr.bao('crLuan', { u: u.ben, x: u.x, z: u.z }); }
/** Đổi dạng. Mọi chiêu lật sang mặt kia, đòn cường hóa mất trừ nhánh Thông Thạo */
function doiDang(tr, u, dang, im) {
  const n = u.nho; n.crD = dang; n.crTu = tr?.t ?? 0; u.dang = dang === 'dao' ? 'dao' : null; for (const k in BO[dang]) u.gt.chieu[k] = { ...BO[dang][k] }; u.gt.danh = dang === 'dao' ? { tung: 0.15, thu: 0.16, xa: false, di: 0.5 } : { tung: 0.19, thu: 0.2, xa: true, tocDan: 25 }; tamC(u);
  if (im) return; if (!u.n.thongThao) n.crC1 = n.crC2 = null; if (dang === 'dao') tr.tangTocDanh(u, 'crDao', 0.35, 999); else delete u.nhanhDanh.crDao;
  const L = u.lai.s2; if (L) L.c = s2Lai(dang, L.c.lan); n.crLua = tr.t + MUA.lua; if (u.hoi.s1 > 0) u.hoi.s1 *= 1 - MUA.boS1; tr.bao('crDoi', { u: u.ben, x: u.x, z: u.z, dang });
}
const tamC = u => { u.cs.tam = daoC(u) ? (u.nho.crC2 ? 3.4 : 1.7) : (u.n.dayCung ? 6 : 5.5) + (u.nho.crC2 ? 2 : 0) + (u.nho.crTamThem || 0); };
/** Gặt ấn trên mọi địch trong 9 đv, đúng lúc đổi sang `dang` */
function gat(tr, u, dang) {
  const n = u.nho, k = dang === 'dao' ? 'ng' : 'nh', kia = HAI[k]; let tong = 0, nang = false;
  for (const d of tr.dichs(u)) {
    if (d.vang > 0 || kc(u, d) > 9) continue; const A = so(u, d), a = nAn(tr, u, d, k), b = nAn(tr, u, d, kia), nt = a > 0 && b > 0 && tr.t - A.nt >= (u.n.hopNhat ? 2.5 : 5); if (!a && !nt) continue;
    const vh = A.vh?.k === 'nh'; A[k] = 0; if (nt) { A[kia] = 0; A.nt = tr.t; } if (A.vh && (A.vh.k === k || nt)) A.vh = null; const m = nt ? { [k]: a, [kia]: b } : { [k]: a }; tong += a + (nt ? b : 0);
    if (nt) { tr.bao('crNhatThuc', { u: u.ben, d: d.ben, x: d.x, z: d.z, n: a + b }); tr.satThuong(u, d, (15 + 3 * u.cap + 0.005 * d.mauMax) * Math.min(10, a + b), 'chuan', { chieu: 's3', ma: 'crz' + ++soMa }); if (u.n.hopNhat) { tr.bot(u, 's1', 3); tr.bot(u, 's2', 3); } }
    noAn(tr, u, d, 'ng', m.ng || 0, 's3'); noAn(tr, u, d, 'nh', m.nh || 0, 's3'); if (m.nh) { nang = true; choangC(tr, u, d, Math.min(vh ? 1.1 : 0.7, 0.2 + 0.1 * m.nh)); if (u.n.choiLoa && m.nh >= 4) tr.giamThu(d, 'crChoi', 0.2, 0.2, 3); }
    if (u.n.muaTron && m.ng >= 2) gan(tr, u, d, 'ng', Math.min(5, Math.floor(m.ng / 2)));
  }
  if (nang) u.nhanh.push({ m: 0.25, t: 1.5 }); if (u.n.noiNhip && tong >= 5) tr.bot(u, 's3', 1.5); demPha(tr, u, tong); return tong;
}
/** S2 trúng: phá tối đa 2 ấn. Cầm Đao thì chỉ phá Ấn Nhật (ấn do chính đao gieo), mỗi ấn bớt hồi S2; Ấn Nguyệt để dành cho Nhật Thực. Cầm Cung thì lấy Ấn Nhật trước, thiếu mới tới Ấn Nguyệt */
function phaS2(tr, u, d) { if (!laTuong(d)) return 0; const A = so(u, d), a = 'nh', b = 'ng', x = Math.min(2, nAn(tr, u, d, a)), y = daoC(u) ? 0 : Math.min(2 - x, nAn(tr, u, d, b)); if (daoC(u) && x) tr.bot(u, 's2', x * MUA.boS2); A[a] -= x; A[b] -= y; noAn(tr, u, d, a, x, 's2'); noAn(tr, u, d, b, y, 's2'); if (x + y) { demPha(tr, u, x + y); tr.bao('crPha', { u: u.ben, d: d.ben, x: d.x, z: d.z, n: x + y }); } return x + y; }
/** Một người trúng S2: sát thương, phá ấn. Lần hai trở đi còn 60%, lần thứ tư trở đi tính vào trần 65% */
function trungS2(tr, u, g, d) { const c = g.c, lan = c.lan || 1, st = hs(u, c, 's2') * (lan > 1 ? 0.6 : 1), o = { chieu: 's2', huong: u.g }; if (!(lan > 3 ? tran65(tr, u, d, st, o) : tr.satThuong(u, d, st, 'phep', o)) || !laTuong(d)) return; const vh = !!so(u, d).vh; if (phaS2(tr, u, d) >= 2 && (lan < 3 || vh)) g.nua2 = true; }
function xongS2(tr, u, g) { const c = g.c, n = u.nho; n.crC2 = { het: tr.t + 4, m: c.them[Math.max(0, u.capC.s2 - 1)] }; tamC(u); if (g.nua2) { const L = s2Lai(n.crD, (c.lan || 1) + 1); tr.moLai(u, 's2', 3, L); tr.bao('crNhip', { u: u.ben, lan: L.lan }); } }
/** S4 trúng d */
function trungS4(tr, u, g, d, k) {
  const c = g.c, co = laTuong(d) ? nAn(tr, u, d, 'ng') + nAn(tr, u, d, 'nh') : 0, cham = d.cham?.some(e => !e.tuMinh && e.t > 0); if (!tran65(tr, u, d, hs(u, c, 's4'), { chieu: 's4', huong: u.g, cuoi: true }) || !laTuong(d)) return; g.coTrung = true;
  if (k === 'ng') muC(tr, u, d, 1); else { tr.lamCham(d, 0.4, 1.5); if (cham) choangC(tr, u, d, 0.8); } const A = so(u, d); A.vh = { k, t: tr.t }; tr.bao('crVoHan', { u: u.ben, d: d.ben, loai: k });
  if (!g.lai && !g.mo && co > 0) { g.mo = true; const q = nAn(tr, u, d, 'ng') >= nAn(tr, u, d, 'nh') ? 'ng' : 'nh'; A[q]--; u.nho.crNua = { dang: k === 'ng' ? 'dao' : 'cung', het: tr.t + 7 }; }
}
const hetS4 = (tr, u, g) => { if (!g.lai && !g.mo) u.hoi.s4 *= 0.7; };

export default {
  id: 'cresia',
  tap: [{ ten: 'Đổi sang Song Đao', hinh: '🌙', lam: (tr, u) => doiDang(tr, u, 'dao'), dang: daoC }, { ten: 'Địch đủ 5 Ấn Nguyệt', hinh: '🌗', lam: (tr, u) => gan(tr, u, tr.dich(u), 'ng', 5) }, { ten: 'Địch đủ 5 Ấn Nhật', hinh: '☀️', lam: (tr, u) => gan(tr, u, tr.dich(u), 'nh', 5) }],
  so: {
    ten: 'Cresia', mau: 0xec6f8e, mauChu: '#ff9db4',
    chiso: { mau: [1400, 160], smvl: [54, 2.8], giap: [26, 3.6], khang: [31, 1.6], tocDanh: [0.72, 2], tocChay: 3.5, tam: 5.5, mana: [360, 42] },
    danh: { tung: 0.19, thu: 0.2, xa: true, tocDan: 25 }, noiTai: { ten: 'Ấn Nhật Nguyệt' }, uuTien: ['s1', 's3', 's2'],
    chieu: structuredClone(BO.cung),
  },
  tn(u) { const n = u.nho; if (!n.crAn) return []; const r = [{ n: Math.min(MUA.can, n.crPha), max: MUA.can, mau: '#bcd0f2', gon: true }]; if (n.crC2 || n.crC1) r.push({ chu: n.crC2 ? '✦' : '×' + n.crC1.con, mau: daoC(u) ? '#5a74b8' : '#c9832a' }); return r; },
  dauDich(tr, u, d) { const a = nAn(tr, u, d, 'ng'), b = nAn(tr, u, d, 'nh'); return a || b ? [{ hinh: 'anCR', a, b, vh: u.nho.crAn[d.ben].vh?.k, dao: daoC(u) }] : []; },
  dau(u) { Object.assign(u.nho, { crAn: {}, crTong: {}, crCh: {}, crMu: {}, crPha: 0, crLuanT: 0, crLuoi: null, crC1: null, crC2: null, crNua: null, crTamThem: 0, crDaLuan: false, crLua: 0 }); u.nho.crTamThem = Math.max(0, u.cs.tam - 5.5); doiDang(null, u, 'cung', true); },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (!n.crAn || u.mau <= 0) return; if (!n.crDaLuan) { n.crDaLuan = true; n.crPha = MUA.can; } if (n.crPha >= MUA.can && tr.t >= n.crLuanT) luanC(tr, u);
      if (n.crC1 && n.crC1.het <= tr.t) n.crC1 = null; if (n.crC2 && n.crC2.het <= tr.t) { n.crC2 = null; } tamC(u); if (u.bayLa && u.gay?.c?.kieu !== 'buocTrang') { u.bayLa = false; tr.nhich(u, 0, 0); }
      if (daoC(u) && u.n.muiChan) u.nhanh.push({ m: 0.08, t: 0.05 });
      let vh = false; for (const d of tr.dichs(u)) { const A = n.crAn[d.ben]; if (!A?.vh) continue; if (tr.t - A.vh.t <= 2) { vh = true; continue; } const k = A.vh.k, s = nAn(tr, u, d, k); A.vh = null; A[k] = 0; noAn(tr, u, d, k, s, 's4', 0.6); } if (vh) tr.tangTocDanh(u, 'crVH', 0.3, 0.1);
      // nửa còn lại của chiêu cuối: chỉ mở khi đang cầm đúng dạng
      const N = n.crNua; if (N) { if (tr.t >= N.het || u.gay?.ten === 's4' && u.gay.lai) { n.crNua = null; } else if (n.crD === N.dang) { if (!u.lai.s4 && u.gay?.ten !== 's4') tr.moLai(u, 's4', N.het - tr.t, { ...BO[N.dang].s4 }); } else delete u.lai.s4; }
      // ba lưỡi trăng: chặn đạn thường, cắt ai chạm vào và gắn ấn trái với dạng đang cầm
      const L = n.crLuoi; if (L) {
        if (tr.t >= L.het || L.con <= 0) { n.crLuoi = null; return; }
        for (const p of tr.dan) if (p.loai === 'thuong' && (p.u - u.ben) % 2 && !p.het && L.con > 0 && kc(p, u) < 1.75 && kc(p, u) > 0.5) { p.het = true; L.con--; tr.bao('crChan', { u: u.ben, x: p.x, z: p.z }); }
        for (const d of tr.dichs(u)) if (!(d.vang > 0) && !(L.cham[d.ben] > tr.t) && kc(d, u) < 1.95 + d.r * 0.5) { L.cham[d.ben] = tr.t + 1; tr.bao('crLuoi', { u: u.ben, x: d.x, z: d.z }); if (tr.satThuong(u, d, 12 + 2 * u.cap + 0.1 * u.cs.smpt, 'phep', { chieu: 'an' })) { tr.lamCham(d, 0.2, 1); gan(tr, u, d, HAI[GIEO[n.crD]]); } }
      }
    },
    daGay(tr, u, d, ca) { if (u.n.mauNong && daoC(u) && ca > 0 && u.mau > 0) tr.hoiMau(u, 0.12 * ca, true); },
    giam(tr, u) { return (u.nho.crLua > tr.t ? 1 - MUA.giamLua : 1) * (daoC(u) ? 1 - MUA.giamDao : 1); },
  },
  /** Đánh thường: Cung bắn tên, Đao chém 75% sát thương. C1 là đòn cường hóa sau S1, C2 là sau S2 (dùng trước) */
  banDanh(tr, u, g, d) {
    const n = u.nho, C2 = n.crC2, C1 = !C2 && n.crC1, b = u.cs.smvl, i = GIEO[n.crD]; let nAnT = 1; if (C2) n.crC2 = null; else if (C1 && --C1.con <= 0) n.crC1 = null;
    if (!daoC(u)) {
      const h = g.khoa ? goc(u, d) : u.g; if (C1) nAnT = 2; const co = (t, e) => { if (!(u.mu > 0)) gan(t, u, e, i, nAnT); };
      if (C2) { tr.bao('crXuyen', { u: u.ben }); tr.banTen(u, { loai: 'thuong', hinh: 'crSang', st: b * (1 + C2.m), huong: h, toc: 30, dai: u.cs.tam + 2.5, rong: 0.24, xuyen: true, khiTrung: (t, _, e) => co(t, e) }); return true; }
      tr.banTen(u, { loai: 'thuong', hinh: 'crBac', st: b, huong: h, dich: g.khoa && !(d.tang > 0) ? d : null, toc: 25, dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.12, khiTrung: (t, _, e) => co(t, e) });
      if (C1) for (const q of [1, 2]) hen(tr, u, q * 0.06, t => { if (u.mau > 0) t.banTen(u, { loai: 'danPhu', hinh: 'crBac', st: 0, stVat: b * 0.2, huong: h + (q > 1 ? 0.07 : -0.07), dich: g.khoa && d.mau > 0 && !(d.tang > 0) ? d : null, toc: 25, dai: u.cs.tam + 4, rong: 0.12, khiTrung: (t2, _, e) => { if (!(u.mu > 0)) t2.satThuong(u, e, b * 0.2, 'vl', { chieu: 'an', huong: h }); } }); }); return true;
    }
    if (u.n.vuCuoi && u.mau < 0.35 * u.mauMax) { nAnT = 2; if (g.khoa) tr.hoiMau(u, 0.02 * (u.mauMax - u.mau), true); } if (C1) nAnT = 2; const st = b * 0.75 * (C2 ? 1 + C2.m : 1), r = C2 ? 2.6 : C1 ? 2 : 0;
    if (C2 || C1) g.mua = C2 ? 'muaLuot' : 'muaRong'; if (C2 && !(u.troi > 0)) { const h = g.khoa ? goc(u, d) : u.g, x = u.x, z = u.z, q = g.khoa ? Math.min(2, kc(u, d) + 0.9) : 2; u.xuyen = true; for (let j = 0; j < 5; j++) tr.nhich(u, Math.sin(h) * q / 5, Math.cos(h) * q / 5); u.xuyen = false; if (g.khoa) u.g = goc(u, d); tr.bao('crLuotDanh', { u: u.ben, x, z, x1: u.x, z1: u.z }); }
    const trung = g.khoa && d.mau > 0 && !(d.vang > 0) && tr.trongTam(u, d, 1); if (trung) { u.g = goc(u, d); tr.bao('vung', { u: u.ben, dem: g.dem, trung: true }); tr.trungDanh(u, d, st, u.g); if (!(u.mu > 0)) gan(tr, u, d, i, nAnT); } else tr.bao('vung', { u: u.ben, dem: g.dem, trung: false });
    if (r) { tr.bao('crRong', { u: u.ben, x: u.x, z: u.z, r }); for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r }, st, { quaCot: true }) || []) if (!(trung && e === d) && !(u.mu > 0) && tr.satThuong(u, e, st, 'vl', { chieu: 'an', huong: goc(u, e) })) gan(tr, u, e, i, nAnT); } return true;
  },
  kieu: {
    nguyetQuang(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = hs(u, c, 's1'), dem = {}, ma = 'crq' + ++soMa; tr.bao('crQuat', { u: u.ben, huong: u.g });
      for (let i = 0; i < 5; i++) tr.banTen(u, { loai: 'crTien', hinh: 'crBac', st: 0, stVat: st * 0.6, huong: u.g + (i - 2) * c.goc / 4 * Math.PI / 180, toc: 20, dai: c.dai, rong: 0.16, xuyen: true, khiTrung: (t, _, d) => { const q = dem[d.ben] = (dem[d.ben] || 0) + 1; if (q > 3) return; const ca = t.satThuong(u, d, st * (q > 1 ? 0.4 : 1), 'phep', { chieu: 's1', huong: u.g, ma }); if (ca && q === 1) gan(t, u, d, 'ng', 2); } });
      u.nho.crC1 = { con: u.n.dayDut ? 5 : 3, het: tr.t + 5 }; tr.thuChieu(u, g);
    },
    /** Hai vòng chém tự chạy theo người, không khóa người: đang xoay vẫn đánh, lướt, đổi điệu được. Bị khống chế thì đứt vòng */
    vongMuaC(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, ma = 'crv' + u.soChieu; tr.bao('crVong', { u: u.ben, giay: 0.42 }); u.nho.crC1 = { con: 3, het: tr.t + 5 };
      for (const lan of [1, 2]) hen(tr, u, lan > 1 ? 0.24 : 0.01, t => { if (u.mau <= 0 || u.choang > 0 || u.bay) return; t.bao('crVongQuet', { u: u.ben, x: u.x, z: u.z, r: c.tam, lan }); const st = hs(u, c, 's1'); for (const d of t.quetTrung(u, { x: u.x, z: u.z, r: c.tam }, st, { quaCot: true }) || []) if (t.satThuong(u, d, st, 'phep', { chieu: 's1', huong: goc(u, d), ma: ma + lan })) { t.lamCham(d, 0.25, 1); gan(t, u, d, 'nh'); } });
      tr.thuChieu(u, g);
    },
    quangTien(tr, u, g) {
      const c = g.c; if (g.pha === 'tung' && !g.H) { const p = truocCot(tr, u, diem(u, u.g, c.dai)); g.H = { x: u.x, z: u.z, g: u.g, dai: Math.max(0.8, kc(u, p) + 0.3), rong: c.rong }; nguyDoan(tr, u, [u.x, u.z, p.x, p.z], c.rong, c.tung + c.sang + 0.05, 1.8); tr.bao('crBao', { u: u.ben, ...g.H, huong: u.g, giay: c.tung }); }
      if (hetDa(g)) { g.pha = 'sang'; g.t = 0; tr.bao('crSang', { u: u.ben, ...g.H, huong: g.H.g }); if (!(c.lan > 1)) for (const d of tr.quetTrung(u, g.H, 0, { quaCot: true, vat: false }) || []) muC(tr, u, d, c.mu[Math.max(0, u.capC.s2 - 1)]); }
      if (g.pha === 'sang' && g.t >= c.sang) { u.g = g.H.g; tr.bao('crPhong', { u: u.ben, ...g.H, huong: g.H.g }); for (const d of tr.quetTrung(u, g.H, hs(u, c, 's2'), { quaCot: true }) || []) trungS2(tr, u, g, d); xongS2(tr, u, g); tr.thuChieu(u, g); }
    },
    amLuu(tr, u, g) {
      const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.x0 = u.x; g.z0 = u.z; tr.bao('crTan', { u: u.ben, x: u.x, z: u.z, huong: u.g }); }
      if (g.pha === 'lao') u.neDan = tr.t + 0.03; if (g.pha === 'lao' && luotQua(tr, u, g, c, d => trungS2(tr, u, g, d))) { tr.bao('crHien', { u: u.ben, x: g.x0, z: g.z0, x1: u.x, z1: u.z }); xongS2(tr, u, g); tr.thuChieu(u, g); }
    },
    buocTrang(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { u.g = huongLuot(u, y); g.pha = 'lao'; g.t = 0; if (c.hai) g.trungNguoi = c.da; else { doiDang(tr, u, 'dao'); gat(tr, u, 'dao'); } tr.bao('crLuot', { u: u.ben, x: u.x, z: u.z, hai: !!c.hai, huong: u.g }); u.bayLa = true; }
      if (g.pha !== 'lao') return; u.neDan = tr.t + 0.03; const st = hs(u, c, 's3'); if (!luotQua(tr, u, g, c, d => { tr.satThuong(u, d, st, 'phep', { chieu: 's3', huong: u.g }); })) return;
      u.bayLa = false; tr.nhich(u, 0, 0); if (!c.hai) tr.moLai(u, 's3', 1.1, { ...BO.cung.s3, ten: 'Bước Trăng · lần hai', hai: true, da: g.trungNguoi, mana: 0 }); tr.thuChieu(u, g);
    },
    buocNangC(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = y.ngamDat ?? (y.keo === true ? y.ngam : d.mau > 0 ? goc(d, u) : u.g + Math.PI); if (d.mau > 0) u.g = goc(u, d); tr.bao('crNhay', { u: u.ben, x: u.x, z: u.z }); doiDang(tr, u, 'cung'); gat(tr, u, 'cung'); }
      if (g.pha !== 'nhay') return; u.cao = 1.1 * Math.sin(Math.PI * Math.min(1, g.t / c.bay)); u.xuyen = true; const xong = truot(tr, u, g, g.h, c.lui, c.bay) && g.t >= c.bay - 0.02;
      if (!g.ban && g.t >= c.bay * 0.5) { g.ban = true; if (d.mau > 0 && !(d.tang > 0)) u.g = goc(u, d); const st = hs(u, c, 's3'), h = u.g; tr.banTen(u, { loai: 'crNguyet', hinh: 'crNguyet', st: 0, stVat: st, huong: h, toc: 24, dai: c.dai, rong: c.rong, xuyen: true, khiTrung: (t, _, e) => { if (t.satThuong(u, e, st, 'phep', { chieu: 's3', huong: h })) muC(t, u, e, c.mu[Math.max(0, u.capC.s3 - 1)]); } }); }
      if (xong) { u.cao = 0; u.xuyen = false; tr.thuChieu(u, g); }
    },
    nguyetThuc(tr, u, g, y, d) {
      const c = g.c; if (g.pha === 'tung') { if (!g.b) { g.b = true; if (!g.lai) u.nho.crTong = {}; nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(u.g) * c.dai, u.z + Math.cos(u.g) * c.dai], c.rong, c.tung + 0.2, 2.2); tr.bao('crKeo', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai, rong: c.rong, giay: c.tung }); } if (g.t < c.tung) return; }
      if (g.pha !== 'tung') return; tr.bao('crThuc', { u: u.ben, huong: u.g }); tr.banTen(u, { loai: 'crThuc', hinh: 'crThuc', st: 0, stVat: hs(u, c, 's4'), huong: u.g, toc: 36, dai: c.dai, rong: c.rong, xuyen: true, xuyenCot: true, khiTrung: (t, _, e) => trungS4(t, u, g, e, 'ng'), khiHet: () => hetS4(tr, u, g) }); tr.thuChieu(u, g); void y; void d;
    },
    nhatDieu(tr, u, g) {
      const c = g.c; if (g.pha === 'tung' && !g.b) { g.b = true; if (!g.lai) u.nho.crTong = {}; nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(u.g) * c.dai, u.z + Math.cos(u.g) * c.dai], c.rong, c.tung + 0.2, 2.2); tr.bao('crTu', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai, rong: c.rong, giay: c.tung }); }
      if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.x0 = u.x; g.z0 = u.z; tr.bao('crTram', { u: u.ben, x: u.x, z: u.z, huong: u.g }); }
      if (g.pha === 'lao' && luotQua(tr, u, g, c, d => trungS4(tr, u, g, d, 'nh'))) { tr.bao('crChem', { u: u.ben, x: g.x0, z: g.z0, x1: u.x, z1: u.z, trung: !!g.coTrung }); hetS4(tr, u, g); tr.thuChieu(u, g); }
    },
  },
  nhanh: {
    3: [{ id: 'dayCung', ten: 'Dây Cung Bạc', mota: 'Tầm Nhật Cung 5.5→6 đv' }, { id: 'muiChan', ten: 'Mũi Chân', mota: 'Cầm Song Đao: +8% tốc chạy' }, { id: 'nganDu', ten: 'Ngân Dư', mota: 'Ấn kéo dài 8s thay vì 6s' }],
    6: [{ id: 'trangLan', ten: 'Trăng Lan', mota: 'Mưa Tên trúng cả địch khác trong 1.5 đv quanh mục tiêu, 50% sát thương' }, { id: 'mauNong', ten: 'Máu Nóng', mota: 'Cầm Song Đao: hồi máu 12% sát thương gây ra' }, { id: 'noiNhip', ten: 'Nối Nhịp', mota: 'Gặt từ 5 ấn trở lên: Bước Trăng, Bước Nắng hồi nhanh hơn 1.5s' }],
    9: [{ id: 'dayDut', ten: 'Dây Không Dứt', mota: 'Nguyệt Quang Tiễn cường hóa 5 đòn thay vì 3' }, { id: 'choiLoa', ten: 'Chói Lòa', mota: 'Lóe Nắng từ 4 ấn trở lên: giảm 20% giáp và kháng phép trong 3s' }, { id: 'thongThao', ten: 'Thông Thạo', mota: 'Đòn cường hóa của S1 và S2 giữ lại khi đổi dạng' }],
    12: [{ id: 'muaTron', ten: 'Mưa Trăng Tròn', mota: 'Mưa Tên để lại 1 Ấn Nguyệt mỗi 2 ấn đã gặt' }, { id: 'vuCuoi', ten: 'Vũ Điệu Cuối', mota: 'Cầm Song Đao dưới 35% máu: đòn thường gắn 2 Ấn Nhật và hồi 2% máu đã mất' }, { id: 'hopNhat', ten: 'Nhật Nguyệt Hợp Nhất', mota: 'Nhật Thực chờ 2.5s thay vì 5s, mỗi lần Nhật Thực giảm 3s hồi S1, S2' }],
  },
  lenh: { ten: 'Đổi điệu!', hinh: '🌗', chieu: 's3', mota: 'Đổi dạng và gặt mọi ấn' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 1, 2], 6: [1, 2], 9: [0, 1], 12: [0, 1, 2] } },
  /** Gặp Cresia: đủ ấn trăng mà đang cầm Cung thì sắp bị lướt vào, đủ ấn nắng thì sắp bị choáng: lùi ra. Đang mù thì dùng chiêu, đừng đánh thường */
  gap(tran, u, d, m, y, di) { if (u.gay) return; if (u.mu > 0.15 && y.danh) y.danh = false; const a = nAn(tran, d, u, 'ng'), b = nAn(tran, d, u, 'nh'), san = d.hoi.s3 < 0.4; if (!y.chieu && san && u.mau < 0.55 * u.mauMax && ((b >= 4 && daoC(d)) || (a >= 4 && !daoC(d))) && u.gt.danh.xa) Object.assign(y, di(tran, u, d, m, { cuLy: 8, vong: m.vong })); },
  nghi: nghiChung({
    cuLy: o => daoC(o.u) ? 1.1 : 4.7, vong: true, canChien: o => daoC(o.u),
    an: () => null,
    chon(o) {
      const { u, d, k, mep, co, lai, tran, mauU, mauD } = o, n = u.nho, dao = daoC(u), a = nAn(tran, u, d, 'ng'), b = nAn(tran, u, d, 'nh'), tong = a + b, lau = tran.t - n.crTu, sap = u.hoi.s3 < 0.3, vh = n.crAn[d.ben]?.vh, dangMua = d.gay && d.gay.ten !== 'danh' && d.gay.pha !== 'thu', yeuU = mauU < 0.3; if (o.batTu) return dao && co('s3') ? 's3' : null;
      if (lai('s4') && (dao ? k < 5 : k < 9 && o.nhin) && !(d.gay?.c?.luotDi)) return 's4';
      if (lai('s2') && (dao ? b : tong) >= 1 && (dao ? k < 4.6 && !(o.lui < 1) && (b >= 2 || u.lai.s2.t < 0.8) : o.nhin && k < 7.6 && (tong >= 2 || lau > 1))) return 's2';
      if (!dao) {
        if (co('s4') && tong >= 1 && u.hoi.s3 < 2 && k < 8.5 && o.nhin && (mauD < 0.75 || a >= 3)) return 's4';
        if (co('s3') && k < 9 && ((a >= 5 && !(dangMua && mauU < 0.5)) || (a >= 4 && (b > 0 || mauD < 0.4)) || (vh && vh.k === 'ng' && (a >= 9 || tran.t - vh.t > 1.4)) || (o.chet('s3', 1 + a * 0.4) && k < 4.5) || (mauU < 0.4 && mep < 2 && dangMua))) { if (mauU < 0.35 && mauD > mauU && k < 3) { o.y.ngamDat = huongThoat(tran, u, d, 3); } return 's3'; }
        if (co('s1') && k < 5.9 && o.nhin && a < 5) return 's1'; if (co('s2') && o.nhin && k < 7 && tong >= 2 && (!sap || a < 4) && (d.choang > 0 || d.troi > 0 || d.cham.length || d.gay || k < 4)) return 's2'; return null;
      }
      if (lai('s3') && ((k > 2.4 && k < 5) || (dangMua && mep < 2))) { o.y.ngamDat = dangMua && mep < 2 ? huongThoat(tran, u, d, 3) : goc(u, d); return 's3'; }
      if (co('s4') && tong >= 1 && k < 4.6 && u.hoi.s3 < 2) return 's4';
      if (co('s1') && mep < 1.9 && b < 5) return 's1'; if (co('s2') && k < 4.3 && b >= 2 && !(sap && b >= 5 && a)) return 's2';
      if (co('s3') && (b >= 5 || (b >= 4 && lau > 2) || (a && b >= 2 && lau > 1.2) || (dangMua && (d.gay.ten === 's4' || mauU < 0.5)) || yeuU || lau > 4.6) && o.lui > 1.6) return 's3'; void kep; void trongVung; void DT; return null;
    },
  }),
};
