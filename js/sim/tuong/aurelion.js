// AURELION, Đại Tội Kiêu Ngạo. Đây là trọn bộ chiêu cũ của Aurelion (DOT_13.md mục 1), đổi chủ từ đợt 16.
// Sáu vũ khí dùng chung lượt chiêu. Mỗi lần đổi, cơ thể dồn chỉ số sang thứ vũ khí đó cần: 1 SMPT = 0,6 SMVL, 1 SMVL = 1,6 SMPT.
// u.cs luôn giữ cả hai chỉ số đã quy đổi (cho trang bị tính ngược), còn chiêu chỉ đọc đúng một thứ theo vũ khí đang cầm.
import { DT } from '../data.js';
import { goc, kc, diem, lechGoc, xoayToi, tuSauLung } from '../toan.js';
import { hetDa, bac, vung, noTron, hen, baoVung, trongSan, luotQua, bayToi, nem, canPha, hien } from '../chieuchung.js';
import { nghiChung, dangRaChieu, huongThoat, uoc } from '../maychung.js';
/** Thứ tự sáng khi giữ S2 luôn cố định cho dễ nhớ */
export const KHO_VK = ['kiem', 'riu', 'khien', 'cung', 'thuong', 'dao'];
export const PHEP_VK = { cung: true, thuong: true, dao: true }, HINH_VK = { kiem: '⚔', riu: '🪓', khien: '🛡', cung: '🏹', thuong: '🔱', dao: '🗡' }, TEN_VK = { kiem: 'Trường Kiếm', riu: 'Rìu', khien: 'Kiếm Khiên', cung: 'Cung', thuong: 'Thương', dao: 'Dao Găm' };
const LA = u => u.nho.vk, laP = u => !!PHEP_VK[u.nho.vk], hoa = s => s[0].toUpperCase() + s.slice(1);
/** Đánh thường: tầm, hệ số, nhịp, đà */
const DANH = {
  kiem: { tam: 2, he: 1, toc: 1, tung: 0.22, thu: 0.22 }, cung: { tam: 5.5, he: 0.45, toc: 1.2, tung: 0.24, thu: 0.16, xa: true, tocDan: 19, di: 0.35 }, thuong: { tam: 2.8, he: 0.57, toc: 1, tung: 0.24, thu: 0.22 },
  riu: { tam: 2, he: 1.25, toc: 0.8, tung: 0.32, thu: 0.26 }, khien: { tam: 1.8, he: 0.85, toc: 1, tung: 0.2, thu: 0.2 }, dao: { tam: 1.5, he: 0.42, toc: 1.3, tung: 0.12, thu: 0.12 },
};
const S1 = {
  kiem: { kieu: 'tramVuong', ten: 'Trảm Vương', tung: 0.2, dai: 4, rong: 0.6, st: bac(50, 135), smvl: 0.48, thu: 0.24, di: 0.3 },
  cung: { kieu: 'xuyenVanA', ten: 'Xuyên Vân', loai: 'phep', tung: 0.4, dai: 9, rong: 0.24, tocDan: 24, st: bac(45, 130), smpt: 0.25, thu: 0.2, di: 0.3 },
  thuong: { kieu: 'kimThuong', ten: 'Kim Thương', loai: 'phep', tung: 0.18, dai: 7, rong: 0.2, tocDan: 20, nhip: 0.12, xoe: 6, st: bac(42, 112), smpt: 0.21, thu: 0.16, di: 0.5 },
  riu: { kieu: 'boNui', ten: 'Bổ Núi', tung: 0.4, xa: 2, vungXa: 2, dai: 4, rong: 1.4, st: bac(60, 150), smvl: 0.52, hat: 0.5, thu: 0.26 },
  khien: { kieu: 'khienXung', ten: 'Khiên Xung', tung: 0.1, dai: 3, toc: 17, rong: 0.6, luotDi: true, st: bac(38, 100), smvl: 0.32, day: 2, thu: 0.18 },
  dao: { kieu: 'baoDaoA', ten: 'Bão Dao', loai: 'phep', tung: 0.14, dai: 4.5, rong: 0.16, tocDan: 22, so: 5, goc: 34, st: bac(42, 120), smpt: 0.23, thu: 0.16, di: 0.6 },
};
const S3 = {
  kiem: { kieu: 'theThuK', ten: 'Thế Thủ', tung: 0.06, gio: 0.8, giam: 0.6, tam: 2.5, goc: 150, choang: 0.5, theThu: true, tuThan: true, vungChan: true, st: bac(60, 160), smvl: 0.5, thu: 0.16 },
  cung: { kieu: 'batLui', ten: 'Bật Lùi', loai: 'phep', tung: 0.06, lui: 4, bay: 0.32, vungR: 2, cham: 0.35, chamGiay: 1.5, luotDi: true, tuThan: true, st: bac(45, 125), smpt: 0.21, thu: 0.1 },
  thuong: { kieu: 'chongThuong', ten: 'Chống Thương', loai: 'phep', tung: 0.1, xa: 4.5, bay: 0.42, vungXa: 1.5, luotDi: true, st: bac(45, 125), smpt: 0.21, thu: 0.14 },
  riu: { kieu: 'gamVang', ten: 'Gầm Vang', tung: 0.16, vungR: 3, tuThan: true, st: bac(0, 0), thu: 0.2, di: 0.4 },
  khien: { kieu: 'khienVang', ten: 'Khiên Vàng', tung: 0.05, gio: 1.5, giam: 0.5, gocDo: 120, chamKhiGio: 0.3, vungR: 2, tuThan: true, st: bac(45, 125), smvl: 0.35, thu: 0.22 },
  dao: { kieu: 'bongVang', ten: 'Bóng Vàng', tung: 0.06, xa: 4, an: 0.4, tang: 1, luotDi: true, st: bac(0, 0), thu: 0.06 },
};
/** Đòn Xuất Trận: 30 +6/cấp +35% SMVL, vũ khí phép thì +21% SMPT */
const xuat = u => 30 + 6 * u.cap + (laP(u) ? 0.21 * u.cs.smpt : 0.35 * u.cs.smvl), loaiVK = u => laP(u) ? 'phep' : 'vl';
/** Chỉ số của ấn ghi theo SMVL; cầm vũ khí phép thì hệ số nhân 0,6 và tính theo SMPT */
const anSt = (u, a, b, k) => a + (b - a) * (Math.max(1, u.capC.s2) - 1) / 4 + (laP(u) ? 0.6 * k * u.cs.smpt : k * u.cs.smvl);
/** Bảng chỉ số đúng như màn hình phải hiện: thứ không dùng tới là 0 */
export const chiSoA = u => ({ smvl: laP(u) ? 0 : u.cs.smvl, smpt: laP(u) ? u.cs.smpt : 0, giap: u.cs.giap, khang: u.cs.khang, tangToc: u.cs.tangToc, chay: u.nho.chayVK, tocDanh: u.nho.tdVK });

/** Dồn chỉ số theo vũ khí đang cầm. Gỡ phần đã cộng lần trước rồi tính lại từ gốc, nên đổi bao nhiêu vòng cũng không phình ra */
function chuyen(u) {
  const n = u.nho, c = u.cs, vk = n.vk, ph = PHEP_VK[vk], mat = n.vq ? 0.5 : 1; n.the = vk; n.chayVK = n.tdVK = 0; if (u.vai) return; for (const k in n.kt) c[k] -= n.kt[k];
  const o = n.kt = { smvl: 0, smpt: 0, giap: 0, khang: 0, tangToc: 0, hutMau: 0, hutPhep: 0, xuyenGiap: 0, xuyenPhep: 0, xuyenGiapSo: 0, xuyenPhepSo: 0 }, H = c.hutMau + c.hutPhep; let V = c.smvl + 0.6 * c.smpt, P = c.smpt + 1.6 * c.smvl;
  const G = ti => { const l = ti * c.giap; o.giap -= l * mat; return l; };
  if (vk === 'kiem') V += 0.5 * G(0.25); else if (vk === 'cung') n.chayVK = Math.min(0.15, 0.002 * G(0.35)); else if (vk === 'thuong') o.tangToc = 0.5 * G(0.25); else if (vk === 'dao') n.tdVK = Math.min(0.25, 0.005 * G(0.4));
  else if (vk === 'riu') { const l = 0.3 * c.khang; o.khang = -l * mat; o.hutMau = Math.min(0.08, 0.0015 * l); } else { const l = 0.25 * V; V -= l * mat; o.giap = o.khang = 0.5 * l; }
  o.smvl = (ph ? 0.6 * P : V) - c.smvl; o.smpt = (ph ? P : 1.6 * V) - c.smpt; o.hutMau += H - c.hutMau; o.hutPhep = (ph ? H : 0) - c.hutPhep;
  if (ph) { o.xuyenPhep = c.xuyenGiap; o.xuyenGiap = -c.xuyenGiap; o.xuyenPhepSo = c.xuyenGiapSo; o.xuyenGiapSo = -c.xuyenGiapSo; } else { o.xuyenGiap = c.xuyenPhep; o.xuyenPhep = -c.xuyenPhep; o.xuyenGiapSo = c.xuyenPhepSo; o.xuyenPhepSo = -c.xuyenPhepSo; }
  for (const k in o) c[k] += o[k];
}
/** Bốc món kế: không ra lại món đang cầm hoặc vừa cất; món nào vắng lâu thì được ưu tiên để không bao giờ vắng quá 8 lần */
function bocKe(tr, u) { const n = u.nho, ds = KHO_VK.filter(k => k !== n.vk && k !== n.cat).sort((a, b) => n.vang[b] - n.vang[a]); return n.vang[ds[0]] >= 7 || (n.vang[ds[0]] >= 6 && n.vang[ds[1]] >= 6) ? ds[0] : ds[Math.floor(tr.rnd() * ds.length)]; }
const datO = (u, k, c, phim) => { const cu = u.gt.chieu[k]; u.gt.chieu[k] = { ...cu, luotDi: false, tuThan: false, theThu: false, vungChan: false, loai: undefined, smvl: 0, smpt: 0, tam: undefined, dai: undefined, xa: undefined, vungXa: undefined, vungR: undefined, gio: undefined, ...c, phim }; };
function capNhatO(u) { const n = u.nho, V = DANH[n.vk]; datO(u, 's1', S1[n.vk], 'Q'); datO(u, 's3', S3[n.vk], 'F'); if (u.vai) return; u.gt.chieu.p = { ...u.gt.chieu.p, kieu: 'bc' + hoa(n.ke), ten: TEN_VK[n.ke] }; u.gt.danh = { tung: V.tung, thu: V.thu, xa: !!V.xa, tocDan: V.tocDan, di: V.di, loai: laP(u) ? 'phep' : 'vl' }; }
/** Đổi sang món kế, bốc món kế nữa */
function doiVK(tr, u) {
  const n = u.nho; n.cat = n.vk; n.catHet = u.n.tayQuen ? tr.t + 2 : 0; n.vk = n.ke; n.camTu = tr.t; for (const k of KHO_VK) n.vang[k] = k === n.vk ? 0 : n.vang[k] + 1; n.daDung.add(n.vk);
  n.ke = n.ke2 && n.ke2 !== n.vk ? n.ke2 : bocKe(tr, u); n.keChon = !!n.ke2; n.ke2 = null; n.chuoi = 2; n.sanTam = 0; chuyen(u); capNhatO(u); if (u.n.rutNhanh) u.nhanh.push({ m: 0.2, t: 1 }); tr.bao('anDoi', { u: u.ben, vk: n.vk, cat: n.cat, x: u.x, z: u.z });
}
const nhanVQ = u => u.nho.vq ? 1.5 : 1;
/** Thưởng của vũ khí vk đang có hiệu lực mạnh cỡ nào (0 là không có) */
const thuong = (tr, u, vk) => u.nho.vk === vk || (u.nho.cat === vk && u.nho.catHet > tr.t) ? nhanVQ(u) : 0;
const coVet = (tr, u, d) => d.nho?.vetVang?.[u.ben] > tr.t;
function datVet(tr, u, d) { if (d.mau <= 0 || !d.nho || d.chanLuc === tr.t) return; const giay = u.n.vetSau ? 4.5 : 3; (d.nho.vetVang ??= {})[u.ben] = tr.t + giay; tr.bao('anVet', { u: u.ben, d: d.ben, x: d.x, z: d.z, giay }); }
/** Khống chế của Aurelion lên một địch: tối đa 2 giây trong mỗi 5 giây, phần dư thành chậm 30% */
function kheKC(tr, u, d, loai, giay) {
  if (d.mau <= 0 || !d.nho || d.chanLuc === tr.t) return; const S = d.nho.kcAnt = (d.nho.kcAnt || []).filter(o => tr.t - o.t < 5), con = Math.max(0, 2 - S.reduce((s, o) => s + o.g, 0)), g = Math.min(giay, con); if (g > 0.05) { S.push({ t: tr.t, g }); if (loai === 'hat') tr.hatTung(d, g); else if (loai === 'troi') tr.troiChan(d, g); else if (loai === 'cam') tr.camLang(d, g); else tr.choang(d, g); }
  if (giay - g > 0.05) tr.lamCham(d, 0.3, giay - g);
}
/** Mỗi địch chỉ bị Bổ Núi hất và Khiên Xung đẩy một lần mỗi 4 giây */
const motLan = (tr, d, ten) => { const o = d.nho.s1Ant ??= {}; if (o[ten] > tr.t) return false; o[ten] = tr.t + 4; return true; };
/** Sát thương S1: dùng lại cùng vũ khí lên cùng địch trong 3 giây còn 75% (trừ Thương). Trúng thì để lại Vết Vàng */
function trungS1(tr, u, d, st, loai, h, vk, ma) {
  const o = d.nho.s1Lap, cu = o && o.vk === vk && o.ma !== ma && tr.t - o.t < 3 && vk !== 'thuong' ? 0.75 : 1; d.nho.s1Lap = { vk, t: tr.t, ma: ma ?? u.soChieu }; const ca = tr.satThuong(u, d, st * cu, loai, { chieu: 's1', huong: h, ma }); if (ca) datVet(tr, u, d); return ca;
}
const hoiP = u => { u.hoi.p = 0; };

// ---------- S2: giữ để chọn món kế ----------
const SANG = 0.2, MOI = 0.75, dsChon = u => KHO_VK.filter(k => k !== u.nho.vk && k !== (u.nho.chon?.lan ? u.nho.ke : null));
/** Món đang sáng trên vòng, null là chưa vào chế độ chọn */
export function monSang(u) { const C = u.nho.chon; if (!C || C.t < SANG) return null; const ds = dsChon(u); return ds[Math.min(ds.length - 1, Math.floor((C.t - SANG) / MOI))]; }
function buong(tr, u) {
  const n = u.nho, C = n.chon, m = monSang(u); n.chon = null; if (C.lan) { if (m) { n.ke2 = m; tr.bao('anChon', { u: u.ben, vk: m, lan: 1 }); } return; }
  const c = u.gt.chieu.s2, L = u.luot.s2; u.mana -= c.mana; if (L.n === L.max) L.t = tr.hoiCua(u, 's2'); L.n--; L.nghi = 0.2; u.hoi.s2 = L.n > 0 ? 0.2 : L.t; hoiP(u); n.an = { vk: n.vk, n: u.n.anKep ? 5 : 3, tong: u.n.anKep ? 5 : 3, het: tr.t + 5 };
  if (m) { n.ke = m; n.keChon = true; capNhatO(u); tr.bao('anChon', { u: u.ben, vk: m, lan: 0 }); if (u.n.moKho) tr.moLai(u, 's2', 1, { kieu: 'anVuKhi', tung: 0, thu: 0, giu: true, lan: 1, di: 1 }); } tr.bao('anAn', { u: u.ben, vk: n.vk, x: u.x, z: u.z }); if (u.vai) { doiVK(tr, u); u.gt.danh = { ...u.gt.danh }; }
}

// ---------- Vương Quốc Hoàng Kim ----------
const PHAN = 0.1;
function moVuongQuoc(tr, u) {
  const n = u.nho, R = 6, giay = [12, 14, 16][Math.max(0, u.capC.s4 - 1)], W = Math.max(0, tr.bien.w - R), H = Math.max(0, tr.bien.h - R), tam = { x: Math.max(-W, Math.min(W, u.x)), z: Math.max(-H, Math.min(H, u.z)) }, ds = tr.tuong.filter(q => q.mau > 0 && !q.rot && (q === u || kc(q, u) - q.r <= 5));
  const V = tr.themVat({ loai: 'vuongQuoc', u: u.ben, x: tam.x, z: tam.z, r: R, song: giay, dat: false, ds, xet: 0, buoc(t, v) {
    if (u.mau <= 0 || !v.ds.some(q => q.phe !== u.phe && q.mau > 0)) { v.het = 'xong'; return dongVQ(t, u, v); }            // `tan` chỉ chạy khi hết giờ, nên chủ gục thì phải tự đóng, không thì người bên trong mù tới hết trận
    if ((v.xet += DT) < 0.1) return; v.xet = 0;
    for (const q of v.ds) {
      if (q.mau <= 0 || q.phanQ || q.batTu || q.khoaMau > 0 || q.mienST > 0 || q.hopKin || q.hoaVang > 0) continue; if (q !== u && q.phe === u.phe) continue; const muc = q === u ? (u.n.ngaiVang ? 0 : 0.05) : u.n.ngaiVang ? 0.07 : PHAN;
      if (muc && q.mau <= muc * q.mauMax + 1e-6) { q.phanQ = { t: 0.8, tu: u, v }; tr.ngat(q, 'tb'); q.gay = null; q.bay = null; q.cao = 0; t.bao('anPhan', { u: u.ben, d: q.ben, x: q.x, z: q.z, giay: 0.8 }); }
    }
  }, tan(t, v) { dongVQ(t, u, v); } });
  for (const q of ds) { q.vq = V; q.bay = null; const k = kc(q, V); if (k > R - q.r) { const h = goc(V, q); q.x = V.x + Math.sin(h) * (R - q.r); q.z = V.z + Math.cos(h) * (R - q.r); } if (q !== u && q.phe !== u.phe) { const kk = kc(q, u); if (kk > 2.2) nem(tr, u, q, goc(q, u), Math.min(1.6, kk - 1.8), { giay: 0.22 }); } }
  n.vq = V; chuyen(u); if (!u.vai) u.gt.chieu.p.hoi = [1]; for (const k of ['s1', 's2']) if (u.luot[k]) u.luot[k].nhanh = 1.25; u.no = giay; tr.bao('anMo', { u: u.ben, x: V.x, z: V.z, r: R, giay }); return V;
}
function dongVQ(tr, u, v) {
  for (const q of v.ds) if (q.vq === v) { q.vq = null; if (q.mau > 0 && !q.bay) { tr.nhich(q, 0, 0); q.x0 = q.x; q.z0 = q.z; } } const n = u.nho; if (n.vq === v) { n.vq = null; chuyen(u); if (!u.vai) u.gt.chieu.p.hoi = [2]; for (const k of ['s1', 's2']) if (u.luot[k]) u.luot[k].nhanh = 1; u.no = 0; n.tang = Math.min(n.tang, 10); } tr.bao('anDong', { u: u.ben, x: v.x, z: v.z, r: v.r });
}

// ---------- Đòn Xuất Trận ----------
/** Trúng một địch bằng Đòn Xuất Trận: có Vết Vàng thì Nối Đòn và xóa vết */
function trungXT(tr, u, d, vk, he = 1) {
  const n = u.nho, noi = he === 1 && coVet(tr, u, d), k = he * (noi && u.n.donNang ? 1.4 : 1) * (noi && vk === 'kiem' ? 1.5 : 1), ca = tr.satThuong(u, d, xuat(u) * k, loaiVK(u), { chieu: 'p', huong: goc(u, d) }); if (!ca || !noi) return ca;
  d.nho.vetVang[u.ben] = 0; n.noiSo = tr.t - n.noiLuc < 3 ? n.noiSo + 1 : 1; n.noiLuc = tr.t; tr.bao('anNoi', { u: u.ben, d: d.ben, x: d.x, z: d.z, vk, so: n.noiSo });
  if (vk === 'kiem') tr.bot(u, 's1', 1); else if (vk === 'cung') kheKC(tr, u, d, 'troi', 0.6); else if (vk === 'thuong') nem(tr, u, d, goc(d, u), Math.min(1.5, Math.max(0.05, kc(u, d) - 1.1)), { giay: 0.2 }); else if (vk === 'riu') kheKC(tr, u, d, 'hat', 0.4); else if (vk === 'khien') tr.day(d, goc(u, d), 1.5, u); else kheKC(tr, u, d, 'cam', 0.5); return ca;
}
function bienChuyen(tr, u, g, y, d) {
  const n = u.nho; if (g.pha === 'tung') { if (y.ngam !== undefined) u.g = y.ngam; if (g.t < 0.15) return; doiVK(tr, u); g.pha = 'rut'; g.t = 0; return; }
  if (g.pha === 'rut') {
    if (g.t < 0.1) return; const vk = g.vk = n.vk, co = d.mau > 0 && !(d.vang > 0) && tr.thay(u, d), k = co ? kc(u, d) - d.r : 99; if (co && k < 7) u.g = goc(u, d); g.pha = 'xuat'; g.t = 0; g.tu = { x: u.x, z: u.z }; tr.bao('anXuat', { u: u.ben, vk, x: u.x, z: u.z, huong: u.g });
    if (u.n.songVu) { const ke = n.ke; hen(tr, u, 0.16, t => { const e = t.dich(u); if (u.mau <= 0 || e.mau <= 0 || kc(u, e) - e.r > 4) return; t.bao('anBong', { u: u.ben, vk: ke, x: e.x, z: e.z, huong: goc(u, e) }); trungXT(t, u, e, ke, 0.4); }); }
    if (vk === 'cung') { tr.banTen(u, { loai: 'p', hinh: 'tenVang', huong: u.g, toc: 24, dai: 7, rong: 0.22, st: 0, stVat: xuat(u), khiTrung(t, _, e) { trungXT(t, u, e, 'cung'); } }); }
    else if (vk === 'thuong') { for (const e of tr.quetTrung(u, vung(u, { dai: 4, rong: 0.5 }), xuat(u)) || []) trungXT(tr, u, e, vk); g.pha = 'thu'; }
    else if (vk === 'dao') { if (k <= 4 && !(u.troi > 0)) { const p = diem(d, d.g + Math.PI, d.r + u.r + 0.15), q = trongSan(tr, p); hien(tr, u, q.x, q.z); u.g = goc(u, d); tr.vuaLuot(u); if (kc(u, d) - d.r < 1.8) trungXT(tr, u, d, vk); g.pha = 'thu'; } else g.lan = 2; }
    else if (vk === 'riu') { const xa = Math.min(3, k < 99 ? Math.max(0.3, k - 0.5) : 2); g.den = trongSan(tr, diem(u, u.g, u.troi > 0 ? 0.05 : xa)); baoVung(tr, u, g.den, 1.5, 0.28, 1); }
    else if (vk === 'khien') tr.taoKhien(u, 40 + 8 * u.cap + 0.03 * u.mauMax, 2);
    if (g.pha === 'thu') return tr.thuChieu(u, g);
  }
  if (g.pha !== 'xuat') return; const vk = g.vk, dung = u.troi > 0;
  if (vk === 'cung') { if (dung || luiLai(tr, u, g, 2.5, 0.2)) tr.thuChieu(u, g); }
  else if (vk === 'riu') { if (bayToi(tr, u, g, g.den, 0.28, 1.2)) { tr.bao('anBo', { u: u.ben, x: u.x, z: u.z, r: 1.5 }); for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r: 1.5 }, xuat(u), { quaCot: true }) || []) trungXT(tr, u, e, vk); tr.thuChieu(u, g); } }
  else if (dung) { const e = tr.quetTrung(u, vung(u, { dai: 1.6, rong: 0.6 }), xuat(u)); if (e && !g.trungNguoi) trungXT(tr, u, e[0], vk); tr.thuChieu(u, g); }
  else if (luotQua(tr, u, g, { dai: vk === 'kiem' ? 2.5 : 2, toc: 17, rong: 0.55, dung: vk !== 'dao' }, e => trungXT(tr, u, e, vk))) tr.thuChieu(u, g);
}
/** Nhảy lùi mà mắt vẫn nhìn địch */
function luiLai(tr, u, g, dai, giay) { u.vuot = tr.t + 0.03; g.di ??= 0; const s = Math.min(dai * DT / giay, dai - g.di), h = u.g + Math.PI, v = tr.nhich(u, Math.sin(h) * s, Math.cos(h) * s); g.di += s; u.cao = Math.sin(Math.min(1, g.di / dai) * Math.PI) * 0.6; if (g.di < dai - 1e-6 && !(v && -(Math.sin(h) * v.nx + Math.cos(h) * v.nz) > 0.7)) return false; u.cao = 0; return true; }

const tuNguoi = 'cung thuong dao'.split(' ');
export default {
  id: 'aurelion',
  tap: KHO_VK.map(k => ({ ten: TEN_VK[k], hinh: HINH_VK[k], dang: u => u.nho.vk === k, lam(tr, u) { if (u.nho.vk === k) return; u.nho.ke = k; doiVK(tr, u); } })),      // nút ở Đấu Tập
  so: {
    ten: 'Aurelion', mau: 0xd9a21b, mauChu: '#ffd86a',
    chiso: { mau: [1520, 172], smvl: [62, 3.5], giap: [30, 3.9], khang: [31, 1.8], tocDanh: [0.68, 2.5], tocChay: 3.45, tam: 2, mana: [330, 40] },
    danh: { tung: 0.22, thu: 0.22, xa: false }, noiTai: { ten: 'Đại Tội: Kiêu Ngạo' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { ...S1.kiem, phim: 'Q', hoi: bac(6, 4.5), mana: 25, cach: 0.4, luot: 3, theoCap: { luot: [3, 3, 4, 4, 5] } },
      s2: { kieu: 'anVuKhi', ten: 'Ấn Vũ Khí', phim: 'E', hoi: bac(11, 8), mana: 40, tung: 0, thu: 0, giu: true, haiKieu: 'chạm: cường hóa 3 đòn; giữ: chọn vũ khí kế tiếp', tuThan: true, giuTang: true, luot: 1, theoCap: { luot: [1, 1, 2, 2, 2] }, di: 1 },
      s3: { ...S3.kiem, phim: 'F', hoi: bac(13, 10), mana: 40 },
      s4: { kieu: 'vuongQuocA', ten: 'Vương Quốc Hoàng Kim', phim: 'R', hoi: [110, 95, 80], mana: 100, tung: 0.7, vungR: 5, tuThan: true, st: [320, 480, 640], thu: 0.25 },
      p: { kieu: 'bcRiu', ten: 'Rìu', phim: 'Shift', hoi: [2], mana: 0, tung: 0.15, thu: 0.08, xa: 4, dai: 4, di: 0.7 },
    },
  },
  /** Huy hiệu: vũ khí đang cầm, vũ khí kế tiếp (cả hai bên đều thấy), tầng Kiêu Ngạo */
  tn(u) { const n = u.nho; if (!n.vk) return []; return [{ chu: HINH_VK[n.vk], mau: PHEP_VK[n.vk] ? '#7a4ab8' : '#b8860f' }, { chu: HINH_VK[n.ke], mau: n.keChon ? '#ffd23a' : '#5a5468' }, { n: Math.floor(n.tang), max: n.vq ? 15 : 10, mau: '#ffd23a', gon: true }]; },
  dauMinh(tr, u) { const n = u.nho, r = [], C = n.chon; if (C && C.t >= SANG) r.push({ hinh: 'chonVK', ds: dsChon(u).map(k => HINH_VK[k]), sang: dsChon(u).indexOf(monSang(u)), q: (C.t - SANG) % MOI / MOI }); return r; },
  dauDich(tr, u, d) { const h = d.nho?.vetVang?.[u.ben] || 0; return h > tr.t ? [{ hinh: 'vetVang', q: (h - tr.t) / (u.n.vetSau ? 4.5 : 3) }] : []; },
  duoc(tr, u, k) { const n = u.nho; if (n.chon || u.phanQ) return false; if (k !== 's4') return true; return !n.vq && tr.dichs(u).some(d => !(d.vang > 0) && !d.vq && kc(u, d) - d.r <= 5); },
  dau(u) {
    Object.assign(u.nho, { vk: 'kiem', cat: null, catHet: 0, ke: 'riu', ke2: null, keChon: false, camTu: 0, vang: Object.fromEntries(KHO_VK.map(k => [k, 0])), daDung: new Set(['kiem']), kt: {}, chayVK: 0, tdVK: 0, chuoi: 2, nhip: { riu: 0, dao: 0 }, sanTam: 0, an: null, chon: null, tang: u.n.ngaoKhi ? 3 : 0, demT: 0, giao: -9, soGiao: u.n.giaoVoTan ? 2 : 1, nem: 0, nemLuc: -99, noiSo: 0, noiLuc: -9, vq: null, bao4: null, bongVet: false, truotT: 0, moDau: false });
    chuyen(u); capNhatO(u);
  },
  /** Luca mượn: cầm đúng món nạn nhân đang cầm; chọn món bằng S2 thì rút ra ngay vì không có nút P */
  nhuDang(tr, u, { the }) { if (the && the !== u.nho.vk) { u.nho.vk = the; u.nho.the = the; capNhatO(u); } },
  duTN(u) { u.nho.nem = Math.min(u.nho.nem, 1); },
  /** Chạy mỗi bước với lệnh đang bấm: giữ S2 để vòng vũ khí chạy, buông là chốt */
  ep(tr, u, y) {
    const n = u.nho, C = n.chon; if (u.phanQ) return {}; if (!C) return null; C.t += DT;
    if (u.choang > 0 || u.cam > 0 || u.bay || u.bat || u.hoaVang > 0) { n.chon = null; tr.bao('anHuy', { u: u.ben }); return null; }
    const m = monSang(u); if (m && m !== C.m) { C.m = m; tr.bao('anTach', { u: u.ben, vk: m }); } if (!y.giu || C.t >= SANG + dsChon(u).length * MOI) buong(tr, u); return { ...y, chieu: undefined };
  },
  duocDanh: (tr, u) => !u.phanQ,
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (!n.vk) return; if (!n.moDau) { n.moDau = true; n.ke = bocKe(tr, u); chuyen(u); capNhatO(u); } const vk = n.vk, V = DANH[vk], ph = laP(u), k = nhanVQ(u);
      if (n.bao4 && u.gay !== n.bao4) { if (n.bao4.pha === 'tung') { u.hoi.s4 *= 0.5; } n.bao4 = null; }
      // Kiêu Ngạo: trong giao tranh thì chồng tầng, rời 5 giây thì tụt
      const tran = n.vq ? 15 : 10; if (tr.t - n.giao < 5) { if ((n.demT += DT) >= (n.vq ? 1.5 : 3)) { n.demT = 0; if (n.tang < tran && ++n.tang === tran) tr.bao('anDay', { u: u.ben, x: u.x, z: u.z }); } } else { n.demT = 0; n.tang = Math.max(0, n.tang - DT); }
      tr.congThu(u, 'kieuNgao', Math.floor(n.tang) * (1.2 + 0.12 * u.cap) + thuong(tr, u, 'khien') * (15 + 1.5 * u.cap), 0.05);
      const d = tr.dich(u); n.kinh = d.mau > 0 && d.mau / d.mauMax < u.mau / u.mauMax;
      const chay = n.chayVK + 0.1 * thuong(tr, u, 'thuong') + 0.12 * thuong(tr, u, 'dao'); if (chay) u.nhanh.push({ m: chay, t: 0.01 }); if (!u.vai) u.nhanhDanh.aurelion = { m: V.toc - 1 + n.tdVK + (n.an?.vk === 'dao' ? 0.4 : 0), het: tr.t + 0.05 }; if (n.an && tr.t > n.an.het) n.an = null;
      // nhịp 3 giây của Rìu và Dao: đầy thì đòn kế với tới 4 đv; Cung thì tầm dài dần
      if (vk in n.nhip) n.nhip[vk] = Math.min(3, n.nhip[vk] + DT); if (vk === 'cung') n.sanTam = Math.min(1.5, Math.floor((tr.t - n.camTu) / 3) * 0.5); const san = n.nhip[vk] >= 3 && !(u.troi > 0) && d.mau > 0 && kc(u, d) - d.r <= 4 && !tr.biChan(u, d, 0.3); if (!u.vai) u.cs.tam = san ? 4 : V.tam + n.sanTam;
      if (n.nem && tr.t - n.nemLuc > 4) n.nem = 0; if (tr.t - n.nemLuc > 15) n.soGiao = u.n.giaoVoTan ? 2 : 1; u.gt.chieu.s1.mana = vk === 'thuong' ? 40 + (u.n.giaoVoTan ? 12 : 20) * n.nem : 25;
      if (n.vq) u.hoi.s3 = Math.max(0, u.hoi.s3 - 0.25 * DT);
    },
    congST(tr, u, d, { chieu }) { const n = u.nho; if (!n.vk) return 0; return 0.08 * thuong(tr, u, 'kiem') + 0.05 * thuong(tr, u, 'cung') + (['s1', 's3', 's4', 'p'].includes(chieu) ? 0.12 * thuong(tr, u, 'thuong') : 0) + (n.vq && ['s1', 's2', 's3', 'an'].includes(chieu) ? [0.1, 0.15, 0.2][Math.max(0, u.capC.s4 - 1)] : 0); },
    nhan(tr, u, d) { const v = u.nho.vq ? 0.18 : 0.1; return d.mau / d.mauMax < u.mau / u.mauMax ? 1 + v : u.n.vuaKhongLui ? 1 + v / 2 : 1; },
    giam(tr, u, tu, { chieu }) {
      const n = u.nho; if (!n.vk) return 1; let k = (1 - 0.08 * thuong(tr, u, 'kiem')) * (1 - 0.1 * thuong(tr, u, 'riu')) * (u.n.khongTheM && n.tang >= (n.vq ? 15 : 10) ? 0.92 : 1);
      if (tu) { const v = n.vq ? 0.18 : 0.1; k *= tu.mau / tu.mauMax < u.mau / u.mauMax ? 1 - v : u.n.vuaKhongLui ? 1 - v / 2 : 1; if (kc(u, tu) > 4) k *= 1 - 0.2 * thuong(tr, u, 'khien'); if (u.gay?.pha === 'the') k *= 1 - S3.kiem.giam; } return k;
    },
    biTrung(tr, u, tu, ca, chieu) { const n = u.nho; if (!tu || tu.phe === u.phe || !ca) return; n.giao = tr.t; if (u.gay?.pha === 'the' && !u.gay.tra && chieu !== 'dot' && chieu !== 'mon') { u.gay.tra = true; u.gay.muc = tu; } },
    daGay(tr, u, d, ca) { if (ca > 0 && d.phe !== u.phe) u.nho.giao = tr.t; },
    trungDanh(tr, u, d, ca) {
      const n = u.nho, A = n.an, vk = n.vk, h = goc(u, d), ph = laP(u); if (!vk || !d.nho) return; const H = thuong(tr, u, 'riu'); if (H) tr.hoiMau(u, 0.1 * H * ca, true); const D = thuong(tr, u, 'dao'); if (D) tr.satThuong(u, d, (6 + u.cap + 0.05 * (ph ? u.cs.smpt : 0)) * D, 'chuan', { chieu: 'an', huong: h });
      if (n.bongVet) { n.bongVet = false; datVet(tr, u, d); } if (!A || d.mau <= 0) return; const cuoi = --A.n === 0, L = loaiVK(u), danh = (st, l = L) => tr.satThuong(u, d, st, l, { chieu: 'an', huong: h }); tr.bao('anDon', { u: u.ben, vk: A.vk, x: d.x, z: d.z, huong: h, con: A.n }); if (cuoi) n.an = null;
      if (A.vk === 'kiem') { danh(anSt(u, 25, 65, 0.2)); tr.lamCham(d, 0.25, 1); }
      else if (A.vk === 'cung') { const st = anSt(u, 20, 60, 0.18); tr.banTen(u, { loai: 'an', hinh: 'tenVang', huong: h + (A.n % 2 ? 0.7 : -0.7), dich: d, toc: 17, dai: 7, rong: 0.25, st, loaiST: L }); }
      else if (A.vk === 'thuong') { const st = anSt(u, 20, 60, 0.2); for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r: 2.5 }, st) || []) tr.satThuong(u, e, st, L, { chieu: 'an', huong: goc(u, e) }); if (cuoi && kc(u, d) > 1.4) nem(tr, u, d, goc(d, u), Math.min(1, kc(u, d) - 1.1), { giay: 0.16 }); }
      else if (A.vk === 'riu') { tr.hoiMau(u, 0.15 * ca, true); danh(0.04 * (d.mauMax - d.mau)); }
      else if (A.vk === 'khien') { tr.taoKhien(u, 25 + 10 * (Math.max(1, u.capC.s2) - 1) + 0.02 * u.mauMax, 3); if (cuoi) kheKC(tr, u, d, 'choang', 0.4); }
      else danh(anSt(u, 12, 36, 0.08), 'chuan'); datVet(tr, u, d);
    },
  },
  /** Mỗi vũ khí một kiểu đánh thường */
  banDanh(tr, u, g, d) {
    const n = u.nho, vk = n.vk, V = DANH[vk], ph = laP(u), st = V.he * (ph ? u.cs.smpt : u.cs.smvl); n.chuoi = (n.chuoi + 1) % 3;
    if (vk === 'cung') { const h = g.khoa ? goc(u, d) : u.g; tr.bao('anDanh', { u: u.ben, vk, dem: n.chuoi, huong: h, trung: true }); tr.banTen(u, { loai: 'thuong', hinh: 'tenVang', st, huong: h, dich: g.khoa && !(d.tang > 0) ? d : null, toc: V.tocDan, dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.12 }); return; }
    const duoc = g.khoa && d.mau > 0 && !d.het && !(d.vang > 0) && tr.trongTam(u, d, 0.6);
    if (duoc && n.nhip[vk] >= 3) { n.nhip[vk] = 0; const k = kc(u, d) - d.r - u.r - 0.1; if (vk === 'dao' && d.g !== undefined && !d.loai) { const p = trongSan(tr, diem(d, d.g + Math.PI, d.r + u.r + 0.1)); hien(tr, u, p.x, p.z); } else if (k > 0.3) tr.luot(u, goc(u, d), k); if (kc(u, d) - d.r > V.tam + 0.6) { u.cs.tam = V.tam; return tr.bao('anDanh', { u: u.ben, vk, dem: n.chuoi, huong: u.g, trung: false }); } u.cs.tam = V.tam; }
    if (duoc) u.g = goc(u, d); tr.bao('anDanh', { u: u.ben, vk, dem: n.chuoi, huong: u.g, trung: !!duoc }); if (!duoc) return; const them = n.chuoi === 2 && (vk === 'thuong' || vk === 'khien') ? tr.quetTrung(u, { x: u.x, z: u.z, r: u.cs.tam }, st, { vat: false }) || [] : [];
    tr.trungDanh(u, d, st, u.g); for (const e of them) if (e !== d) tr.satThuong(u, e, st, loaiVK(u), { chieu: 'danh', huong: goc(u, e) }); if (vk === 'khien' && n.chuoi === 1 && d.nho) tr.lamCham(d, 0.2, 0.5);
  },
  kieu: {
    ...Object.fromEntries(KHO_VK.map(k => ['bc' + hoa(k), bienChuyen])),
    /** Vừa bấm: trả lại giá, mở chế độ giữ. Mana, lượt, ấn đều tính lúc buông */
    anVuKhi(tr, u, g) { const n = u.nho, L = u.luot.s2; if (!g.lai) { u.mana = Math.min(u.manaMax, u.mana + g.c.mana); if (L.n < L.max) { L.n++; if (L.n === L.max) L.t = 0; } L.nghi = 0; } n.chon = { t: g.lai ? SANG : 0, lan: g.c.lan || 0, m: null }; u.gay = null; },
    tramVuong(tr, u, g, y) { const c = g.c; if (g.pha === 'tung' && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 8 * DT); if (!hetDa(g)) return; hoiP(u); const st = tr.stChieu(u, 's1'), ds = tr.quetTrung(u, vung(u, { dai: c.dai, rong: c.rong }), st) || []; tr.bao('anTram', { u: u.ben, huong: u.g, dai: c.dai, trung: !!ds.length }); for (const d of ds) trungS1(tr, u, d, st * (kc(u, d) - d.r > c.dai - 1 - d.r ? 1.25 : 1), 'vl', u.g, 'kiem'); tr.thuChieu(u, g); },
    xuyenVanA(tr, u, g, y) { const c = g.c; if (g.pha === 'tung' && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 7 * DT); if (!hetDa(g)) return; hoiP(u); const st = tr.stChieu(u, 's1'); tr.banTen(u, { loai: 's1', hinh: 'tenXuyen', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, xuyen: true, st: 0, stVat: st, khiTrung(t, _, d, p) { trungS1(t, u, d, st * (1 + 0.25 * Math.min(1, p.di / 7)), 'phep', p.huong, 'cung', p.ma); t.bao('anTrung', { u: u.ben, x: d.x, z: d.z, huong: p.huong, vk: 'cung' }); } }); tr.thuChieu(u, g); },
    /** Kim Thương: trúng từ một nửa số giáo (làm tròn lên) thì trả lượt ngay và lần sau thêm một cây */
    kimThuong(tr, u, g, y) {
      const c = g.c, n = u.nho; if (g.pha === 'tung' && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 9 * DT);
      if (hetDa(g)) { hoiP(u); g.pha = 'dam'; g.t = c.nhip; g.k = 0; g.Z = { n: n.soGiao, trung: 0, xong: 0, st: tr.stChieu(u, 's1'), da: 0, tra: false }; g.h0 = u.g; if (!(tr.t - n.nemLuc < 4)) n.nem = 0; n.nem++; n.nemLuc = tr.t; }
      if (g.pha !== 'dam' || g.t < c.nhip) return; g.t = 0; const Z = g.Z, i = g.k++, max = u.n.giaoVoTan ? 5 : 4, goc0 = u.n.giaoVoTan ? 2 : 1, h = g.h0 + (i - (Z.n - 1) / 2) * c.xoe * Math.PI / 180, can = Math.ceil(Z.n / 2);
      tr.bao('anNem', { u: u.ben, huong: h, i }); tr.banTen(u, { loai: 's1', hinh: 'giaoKN', huong: h, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: Z.st, khiTrung(t, _, d, p) {
        const dau = !(Z.da & 1 << d.ben); Z.da |= 1 << d.ben; trungS1(t, u, d, Z.st * (dau ? 1 : 0.25), 'phep', p.huong, 'thuong', p.ma); t.bao('anTrung', { u: u.ben, x: d.x, z: d.z, huong: p.huong, vk: 'thuong' }); if (++Z.trung === can && !Z.tra) { Z.tra = true; t.traLuot(u, 's1'); n.soGiao = Math.min(max, Z.n + 1); n.truotT = 0; t.bao('anTra', { u: u.ben, so: n.soGiao }); }
      }, khiHet() { if (++Z.xong === Z.n && !Z.trung) { n.soGiao = goc0; n.truotT++; } } }); if (g.k >= Z.n) tr.thuChieu(u, g);
    },
    boNui(tr, u, g, y, d) {
      const c = g.c; if (g.pha === 'tung' && !g.den) { g.den = diem(u, u.g, 2); baoVung(tr, u, g.den, c.vungXa, c.tung, 1.4); tr.bao('anBaoRiu', { u: u.ben, x: g.den.x, z: g.den.z, r: c.vungXa, giay: c.tung }); } if (!hetDa(g)) return; hoiP(u); const st = tr.stChieu(u, 's1'), p = g.den; tr.bao('anBoNui', { u: u.ben, x: p.x, z: p.z, r: c.vungXa });
      for (const e of tr.quetTrung(u, { x: p.x, z: p.z, r: c.vungXa }, st, { quaCot: true }) || []) if (trungS1(tr, u, e, st, 'vl', goc(u, e), 'riu') && motLan(tr, e, 'riu')) kheKC(tr, u, e, 'hat', c.hat); tr.thuChieu(u, g);
    },
    khienXung(tr, u, g) {
      const c = g.c; if (hetDa(g)) { hoiP(u); g.pha = 'lao'; g.t = 0; tr.bao('anUi', { u: u.ben, x: u.x, z: u.z, huong: u.g }); } if (g.pha !== 'lao') return;
      if (luotQua(tr, u, g, { ...c, dung: true }, d => { const ca = trungS1(tr, u, d, tr.stChieu(u, 's1'), 'vl', u.g, 'khien'); tr.bao('anTrung', { u: u.ben, x: d.x, z: d.z, huong: u.g, vk: 'khien' }); if (ca && motLan(tr, d, 'khien')) tr.day(d, u.g, c.day, u); })) tr.thuChieu(u, g);
    },
    baoDaoA(tr, u, g, y) { const c = g.c; if (g.pha === 'tung' && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 12 * DT); if (!hetDa(g)) return; hoiP(u); const st = tr.stChieu(u, 's1') / c.so; tr.bao('anDaoB', { u: u.ben, huong: u.g }); for (let i = 0; i < c.so; i++) tr.banTen(u, { loai: 's1', hinh: 'daoVang', huong: u.g + (i / (c.so - 1) - 0.5) * c.goc * Math.PI / 180, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: st, khiTrung(t, _, d, p) { trungS1(t, u, d, st * (d.g !== undefined && tuSauLung(p.huong, d.g) ? 1.3 : 1), 'phep', p.huong, 'dao', p.ma); t.bao('anTrung', { u: u.ben, x: d.x, z: d.z, huong: p.huong, vk: 'dao', nhe: true }); } }); tr.thuChieu(u, g); },
    /** Thế Thủ: bị đánh trúng thì chém trả ngay */
    theThuK(tr, u, g) {
      const c = g.c; if (hetDa(g)) { hoiP(u); g.pha = 'the'; g.t = 0; tr.bao('anThe', { u: u.ben, giay: c.gio }); } if (g.pha !== 'the') return; if (g.tra) { const e = g.muc; if (e?.mau > 0 && kc(u, e) < 6) u.g = goc(u, e); tr.bao('anTraDon', { u: u.ben, x: u.x, z: u.z, huong: u.g, tam: c.tam }); const st = tr.stChieu(u, 's3'); for (const d of tr.quetTrung(u, vung(u, { tam: c.tam, goc: c.goc }), st) || []) if (tr.gay(u, d, 's3', goc(u, d))) { datVet(tr, u, d); kheKC(tr, u, d, 'choang', c.choang); } return tr.thuChieu(u, g); }
      if (g.t >= c.gio) tr.thuChieu(u, g);
    },
    batLui(tr, u, g) {
      const c = g.c; if (hetDa(g)) { hoiP(u); g.pha = 'lui'; g.t = 0; const p = { x: u.x, z: u.z }, st = tr.stChieu(u, 's3'); tr.bao('anMuaTen', { u: u.ben, x: p.x, z: p.z, r: c.vungR }); baoVung(tr, u, p, c.vungR, 0.35, 1); hen(tr, u, 0.35, t => { t.bao('anMuaNo', { u: u.ben, x: p.x, z: p.z, r: c.vungR }); noTron(t, u, p.x, p.z, c.vungR, st, { chieu: 's3', sau: d => { datVet(t, u, d); t.lamCham(d, c.cham, c.chamGiay); } }); }); }
      if (g.pha === 'lui' && luiLai(tr, u, g, c.lui, c.bay)) tr.thuChieu(u, g);
    },
    chongThuong(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { hoiP(u); g.pha = 'nhay'; g.t = 0; g.den = trongSan(tr, diem(u, u.g, Math.max(1.5, y.keo || u.nguoi ? Math.min(c.xa, g.xa) : c.xa))); tr.bao('anNhay', { u: u.ben, x: u.x, z: u.z, x1: g.den.x, z1: g.den.z, giay: c.bay }); baoVung(tr, u, g.den, c.vungXa, c.bay, 1.2); } if (g.pha !== 'nhay') return; canPha(u);
      if (bayToi(tr, u, g, g.den, c.bay, 2)) { u.khongDay = false; const st = tr.stChieu(u, 's3'); tr.bao('anBo', { u: u.ben, x: u.x, z: u.z, r: c.vungXa }); noTron(tr, u, u.x, u.z, c.vungXa, st, { chieu: 's3', sau: e => datVet(tr, u, e) }); if (d.mau > 0) u.g = goc(u, d); tr.thuChieu(u, g); }
    },
    gamVang(tr, u, g) { const c = g.c; if (!hetDa(g)) return; hoiP(u); u.mienKC = Math.max(u.mienKC, 1.2); tr.hoiMau(u, 0.04 * u.mauMax + 0.12 * (u.mauMax - u.mau)); tr.bao('anGam', { u: u.ben, x: u.x, z: u.z, r: c.vungR }); for (const d of tr.quetTrung(u, { x: u.x, z: u.z, r: c.vungR }, 0, { quaCot: true, vat: false }) || []) tr.lamCham(d, 0.3, 1.5); tr.thuChieu(u, g); },
    khienVang(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { hoiP(u); g.pha = 'gio'; g.t = 0; tr.bao('anGioKhien', { u: u.ben, giay: c.gio }); } if (g.pha !== 'gio') return; if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 5 * DT); tr.phaDan(u, vung(u, { tam: 1.3, goc: c.gocDo })); if (g.t < c.gio) return;
      const st = tr.stChieu(u, 's3'); tr.bao('anDapKhien', { u: u.ben, x: u.x, z: u.z, r: c.vungR }); noTron(tr, u, u.x, u.z, c.vungR, st, { loai: 'vl', chieu: 's3', sau: d => datVet(tr, u, d) }); tr.thuChieu(u, g);
    },
    bongVang(tr, u, g, y, d) { const c = g.c; if (hetDa(g)) { hoiP(u); g.pha = 'an'; g.t = 0; g.den = trongSan(tr, diem(u, u.g, Math.max(0.6, g.xa))); u.vang = c.an; tr.bao('anBien', { u: u.ben, x: u.x, z: u.z }); } if (g.pha !== 'an' || g.t < c.an) return; u.vang = 0; hien(tr, u, g.den.x, g.den.z); if (d.mau > 0) u.g = goc(u, d); tr.anThan(u, c.tang); u.nho.bongVet = true; tr.thuChieu(u, g); },
    vuongQuocA(tr, u, g) {
      const n = u.nho; if (g.pha === 'tung' && !g.bao) { g.bao = true; n.bao4 = g; baoVung(tr, u, u, 5, g.c.tung, 1.2); tr.bao('anQuy', { u: u.ben, x: u.x, z: u.z, r: 5, giay: g.c.tung }); } if (!hetDa(g)) return; const st = g.c.st[Math.max(0, u.capC.s4 - 1)] + (laP(u) ? 0.69 * u.cs.smpt : 1.15 * u.cs.smvl), L = loaiVK(u), V = moVuongQuoc(tr, u);
      for (const d of V.ds) if (d.phe !== u.phe) tr.satThuong(u, d, st, L, { chieu: 's4', huong: goc(u, d) }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'rutNhanh', ten: 'Rút Gươm Nhanh', mota: 'Sau khi đổi vũ khí +20% tốc chạy 1s' }, { id: 'vetSau', ten: 'Vết Sâu', mota: 'Vết Vàng kéo dài 4.5s' }, { id: 'ngaoKhi', ten: 'Ngạo Khí', mota: 'Vào hiệp với 3 tầng Kiêu Ngạo' }],
    6: [{ id: 'tayQuen', ten: 'Tay Quen', mota: 'Thưởng của vũ khí vừa cất còn 2s' }, { id: 'donNang', ten: 'Đòn Nặng', mota: 'Nối Đòn gây thêm 40% sát thương' }, { id: 'khongTheM', ten: 'Không Thèm Né', mota: 'Đủ tầng Kiêu Ngạo thì giảm 8% sát thương nhận' }],
    9: [{ id: 'giaoVoTan', ten: 'Giáo Vô Tận', mota: 'Kim Thương bắt đầu từ 2 cây, tối đa 5; ném tiếp chỉ tốn thêm 12 mana' }, { id: 'anKep', ten: 'Ấn Kép', mota: 'Ấn Vũ Khí cường hóa 5 đòn' }, { id: 'vuaKhongLui', ten: 'Vua Không Lùi', mota: 'Thấp máu hơn địch vẫn còn một nửa Khinh Kẻ Yếu' }],
    12: [{ id: 'moKho', ten: 'Mở Kho', mota: 'Chọn xong món kế, giữ S2 lại trong 1s để chọn luôn món sau nữa' }, { id: 'songVu', ten: 'Song Vũ', mota: 'Đòn Xuất Trận kèm bóng vàng của vũ khí kế, 40% sát thương' }, { id: 'ngaiVang', ten: 'Ngai Vàng', mota: 'Trong Vương Quốc Aurelion không chịu mức 5%; mức của địch còn 7%' }],
  },
  lenh: { ten: 'Quỳ xuống!', hinh: '👑', chieu: 's4', mota: 'Mở Vương Quốc Hoàng Kim ngay khi có địch trong 5 đv' },
  may: { loi: ['laoVao', 'canBang'], phep: ['tocBien', 'laChan'], nhanh: { 3: [1, 2], 6: [1, 0], 9: [1, 2], 12: [1, 2] } },
  /** Gặp Aurelion: cầm Cung hoặc Dao thì lao vào; vòng vũ khí đang chạy là lúc hở; thấy thương thì bước ngang */
  gap(tran, u, d, m, y, di) {
    if (u.gay && u.gay.ten !== 'danh') return; const n = d.nho, k = kc(u, d); if (!n.vk) return;
    if (n.vk === 'thuong' && n.soGiao >= 3 && k > 2.5 && k < 7.5 && !(n.chon) && m.loi !== 'laoVao') Object.assign(y, di(tran, u, d, m, { cuLy: Math.max(2, k), vong: m.vong || 1, tranhDuong: true }));
    else if (d.gay?.pha === 'the' && u.hoi.danh <= 0 && !u.gt.danh.xa) y.danh = false;
  },
  nghi(tran, u, d, thay, m) {
    const n = u.nho, y = nghiA(tran, u, d, thay, m), C = n.chon; if (!C) return y; const muon = n.muon, s = monSang(u);      // máy cũng phải chờ món sáng lên rồi mới buông, có độ trễ phản xạ
    if (!muon) { y.giu = false; return y; } if (s === muon) C.tre = (C.tre ?? 0.14 + 0.3 * tran.rnd()) - DT; y.giu = !(s === muon && C.tre <= 0) && !(C.t > 1.2 && kc(u, d) < 1.8 && dangGap(thay)); return y;
  },
};
const dangGap = thay => !!thay && thay.ten !== 'danh' && ['tung', 'lao'].includes(thay.pha);
/** Món nào hợp với cự ly và giáp của địch lúc này: điểm càng cao càng nên cầm */
function hop(o, vk) {
  const { u, d, mep, tran } = o, giap = d.cs.giap, khang = d.cs.khang; let s = tuNguoi.includes(vk) ? (giap - khang) / 45 : (khang - giap) / 45; const nguy = dangRaChieu(o);
  s += vk === 'cung' ? (mep > 4.5 ? 2 : mep > 3 ? 0.6 : -0.8) : vk === 'thuong' ? (mep > 2 && mep < 6 ? 1.8 : 0.5) : vk === 'riu' ? (mep < 4 ? 1.2 : 0) : vk === 'kiem' ? (mep < 3 ? 1.3 : 0) : vk === 'dao' ? (mep < 4 ? 1.1 : 0) + (o.mauD < 0.35 ? 1 : 0) : (nguy ? 1.6 : 0.4) + (o.tuongD || (tran.san.vuc && Math.min(tran.bien.w - Math.abs(d.x), tran.bien.h - Math.abs(d.z)) < 3) ? 1.4 : 0);
  if (nguy && (vk === 'dao' || vk === 'cung')) s -= 0.8; if (o.mauU < 0.35 && vk === 'cung') s += 1; return s;
}
const nghiA = nghiChung({
  neKhien: 3.2,
  cuLy(o) { const { u, m } = o, vk = u.nho.vk; if (u.nho.chon && !o.ketD) return Math.max(3.5, o.k); return vk === 'cung' ? 5.2 : vk === 'thuong' ? 2.9 : vk === 'dao' ? 1.25 : 1.6; },
  khongDanh: o => o.u.gay?.pha === 'the',
  chon(o) {
    const { u, d, k, mep, co, tran, mauU, mauD } = o, n = u.nho, vk = n.vk; if (!vk || n.chon) return null; const L = u.luot.s1?.n || 0, gan4 = u.hoi.s4 < 5 && u.capC.s4 > 0 && !n.vq, tien = (k2, chua) => u.mana - u.gt.chieu[k2].mana >= chua, chua = gan4 ? 100 : 0;
    if (co('s4') && !o.batTu && k < 4.8 && !(mauU < 0.25 && mauD > 0.15) && ((mauD < 0.55 && mauD > 0.12 && mauU > mauD) || (tran.san.vuc && Math.min(tran.bien.w - Math.abs(u.x), tran.bien.h - Math.abs(u.z)) < 1.5 && mauU > 0.3))) return 's4';
    if (o.lai('s2')) { n.muon = [...KHO_VK].filter(q => q !== vk && q !== n.ke).sort((a, b) => hop(o, b) - hop(o, a))[0]; return 's2'; }
    // bị dồn: lá bài phòng thủ của từng món
    if (co('s3') && tien('s3', 0) && !o.batTu) {
      const nguy = dangRaChieu(o), dan = tran.dan.some(p => (p.u - u.ben) % 2 && kc(p, u) < 5);
      if (vk === 'kiem' && o.sat && k < 2.6 && (nguy || d.gay?.ten === 'danh') && (mauU < 0.8 || o.so < 0.05)) return 's3'; if (vk === 'khien' && (dan || nguy) && k > 1.5 && (mauU < 0.85 || o.so < 0.1)) return 's3'; if (vk === 'riu' && ((mauU < 0.6 && k < 5) || u.cham.length > 1)) return 's3';
      if (vk === 'cung' && o.sat && k < 2.6 && o.lui > 2.5) return 's3'; if (vk === 'dao') { if (mauU < 0.3 && k < 3) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; } if (mep > 2 && mep < 4.6 && o.nhin) return 's3'; } if (vk === 'thuong' && mep > 2 && mep < 4.4 && (o.ketD || o.chamD || o.so < 0.08)) return 's3';
    }
    const giuL = mauD > 0.4 && L <= 1 && vk !== 'thuong', vuaVK = d.nho.s1Lap?.vk === vk && tran.t - d.nho.s1Lap.t < 2.6, vet = coVet(tran, u, d);
    if (co('s1') && tien('s1', mauD < 0.25 ? 0 : chua) && o.nhin && !o.batTu && !(vuaVK && vk !== 'thuong' && u.hoi.p < 0.4)) {
      if (vk === 'kiem' && mep < 3.7 && (o.ketD || o.chamD || mep < 2.6 || o.so < 0.2)) return 's1'; if (vk === 'cung' && mep > 1.5 && mep < 8 && (o.ketD || o.chamD || mep < 5.5 || o.so < 0.15) && (!giuL || o.ketD)) return 's1';
      if (vk === 'thuong' && mep < 6.2 && n.truotT < 2 && (n.soGiao < 3 || o.ketD || o.chamD || mep < 3.4)) return 's1'; if (vk === 'riu' && mep < 3.2 && (o.ketD || o.chamD || mep < 1.8)) return 's1'; if (vk === 'khien' && mep < 2.9 && (o.tuongD || !giuL || mep > 1.8)) return 's1'; if (vk === 'dao' && mep < 3.6 && (mep < 2.4 || o.ketD)) return 's1';
    }
    if (co('s2') && !n.an && tien('s2', chua) && k < 7 && !(tran.t - (n.anLuc ?? -9) < 1)) {
      const xep = KHO_VK.filter(q => q !== vk).sort((a, b) => hop(o, b) - hop(o, a)), tot = xep[0], lech = hop(o, tot) - hop(o, n.ke), rong = o.ketD || k > 3.4 || (u.hoi.p > 0.9 && k > 2.2);
      if (lech > 1.1 && rong) { n.muon = tot; n.anLuc = tran.t; return 's2'; } if (mep < 3.4 && (vk !== 'riu' || mauD < 0.6 || mauU < 0.6)) { n.muon = null; n.anLuc = tran.t; return 's2'; }
    }
    if (co('p') && !o.batTu && tran.t - n.camTu > 0.35) {
      const lui = n.ke === 'cung' && o.lui < 2 && k < 3; if (vet && mep < 5.5 && !lui) return 'p'; if (mep < 6 && (hop(o, n.ke) > hop(o, vk) + 0.3 || L === 0 || vuaVK || tran.t - n.camTu > 4) && !lui) return 'p'; if (mep >= 6 && vk !== 'cung' && tran.t - n.camTu > 1.2) return 'p';
    }
    return null;
  },
  giu: (o, k) => k === 's2' && !!o.u.nho.muon,
});
