// CASSIA, Ác Quỷ của Máu và Chiến Tranh. Luật theo LAM_LAI.md mục 2 (bản cũ ở DOT_13.md).
// Chiêu nào cũng đòi máu: Bể Máu đủ thì bể trả nửa giá và ra bản Huyết, không đủ thì trừ máu thật. Trúng tướng luôn hồi lại hơn phần đã mất.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi } from '../toan.js';
import { hetDa, bac, vung, quat, noTron, baoVung, trongSan, luotQua, bayToi, canPha } from '../chieuchung.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
/** [giá máu thật, giá khi bể gánh, hồi khi trúng], tính theo máu tối đa */
const GIA = { s1: [0.04, 0.02, 0.05], s2: [0.02, 0.01, 0.025], s2c: [0.02, 0.01, 0.03], s3: [0.04, 0.02, 0.05] };
const NAP = [0, 0.04, 0.05, 0.08], QUAT = { cho: 1, khoa: 0.3, goc: 100, tam: 3.5, tamH: 4.5, st: bac(65, 185), smpt: 0.5, choang: 0.7 };
/** Máu Xám: phần mượn thêm theo cấp chiêu cuối, giây đầu cạn bao nhiêu, mỗi giây sau thêm bao nhiêu, trần máu thật kiếm được trong dạng quỷ */
const XAM = { muon: [0.15, 0.2, 0.25], can: 0.06, canThem: 0.02, tran: 0.6 };
export const laQuy = u => u.dang === 'quyMau' && !!u.nho.quy;
const cap = (u, k, ds, he) => ds[Math.max(0, u.capC[k] - 1)] + he * u.cs.smpt, tuongD = d => !!d.cs && !d.loai;
const suc = u => u.nho.daHS ? (u.n.khongRoi ? 0.3 : 0) : [0.3, 0.5, 1, 1.5][u.capC.s4 || 0];
function nap(tr, u, ti) { if (laQuy(u) || !(ti > 0)) return; const cu = u.mana; u.mana = Math.min(u.manaMax, u.mana + ti * u.mauMax); if (cu < 0.99 * u.manaMax && u.mana >= 0.99 * u.manaMax && u.capC.s4 > 0) tr.bao('csDay', { u: u.ben, x: u.x, z: u.z }); }
const thuong2 = u => { u.heHoi = (1 + Math.min(0.7, 1 - u.mau / u.mauMax)) * (u.nho.daHS ? (u.n.yeuThuong ? 0.75 : 0.5) : 1); };
/** Trả giá máu đúng lúc đòn tung ra. Trả về sổ nợ của lần bấm: h (bản Huyết), mat (máu thật vừa mất) */
function traGia(tr, u, k) {
  const [that, be] = GIA[k]; if (laQuy(u)) return { k, h: true, mat: 0 }; if (u.mana >= be * u.mauMax - 1e-6 && u.manaMax > 0) { u.mana -= be * u.mauMax; return { k, h: true, mat: 0 }; }
  const mat = Math.max(0, Math.min(that * u.mauMax, u.mau - 0.01 * u.mauMax)); u.mau -= mat; thuong2(u); if (mat >= 1) tr.bao('csGia', { u: u.ben, v: mat }); return { k, h: false, mat };
}
/** Hồi khi trúng tướng: không bao giờ dưới 110% số máu thật vừa mất, kể cả khi đang bị giảm hồi máu */
function hoiTra(tr, u, ti, mat) { if (u.mau <= 0) return; thuong2(u); const cu = u.mau; tr.hoiMau(u, ti * u.mauMax, 'chieu'); const san = 1.1 * mat, duoc = u.mau - cu; if (duoc < san) u.mau = Math.max(u.mau, Math.min(u.mauMax * (1 - tr.khoaMax(u)), cu + san)); tr.bao('csHoi', { u: u.ben, v: u.mau - cu }); }
/** Một lần bấm chỉ hồi một lần dù trúng mấy tướng */
function trungTuong(tr, u, L, d) {
  if (!tuongD(d) || d.chanLuc === tr.t) return; if (!L.da) { L.da = true; if (L.k) hoiTra(tr, u, GIA[L.k][2] + (L.k === 's2c' ? 0.06 * (1 - u.mau / u.mauMax) : 0) * 1, L.mat); if (L.hoi) hoiTra(tr, u, L.hoi, 0); if (L.k === 's2c' && L.h) hoiTra(tr, u, 0.3 * GIA.s2c[2], 0); if (L.nap) nap(tr, u, L.nap); if (laQuy(u) && u.n.quyDoi && L.k !== null) u.nho.xam += 0.04 * u.mauMax; }
}
function hienTrung(tr, u, d) { const H = u.nho.hien; if (!H || H.da || !tuongD(d) || d.chanLuc === tr.t || tr.t > H.het) return; H.da = true; hoiTra(tr, u, 0.14, H.mat); tr.bao('csLay', { u: u.ben, x: d.x, z: d.z }); }
const HUYET = 1.2;

// ---------- dạng quỷ ----------
/** Mượn trước, trả sau: máu thật và Bể Máu đổi hết thành Máu Xám, Morvath cho mượn thêm. Máu thật về 0 (giữ 1 cho luật chung), phải đánh trúng để kiếm lại */
function vaoQuy(tr, u, day) {
  const n = u.nho, i = Math.max(0, u.capC.s4 - 1); u.dang = 'quyMau'; n.quy = { day, t: 0, yen: day && u.n.chanThan ? 6.5 : 5, nhip: 0, st: [0.15, 0.22, 0.3][i], chay: [0.2, 0.25, 0.3][i] }; n.xam = n.xam0 = u.mau + u.mana + XAM.muon[i] * u.mauMax; u.mau = 1; u.mana = 0;
  const tru = ca => { if (!tru.yen()) n.xam -= ca; }; tru.yen = () => !!n.quy?.day && n.quy.t < n.quy.yen; u.noMau = tru; u.no = 99; u.khongDay = false; n.co = u.n.chanThan && day ? 1.2 : 1; if (n.co > 1) u.phong = 1.2;
  tr.bao('csQuy', { u: u.ben, x: u.x, z: u.z, day });
}
function raQuy(tr, u, vi) { const n = u.nho; if (!laQuy(u)) return; const chanT = u.n.chanThan && n.quy.day; u.dang = null; n.quy = null; n.xam = 0; u.noMau = null; u.khoaMau = 0; u.no = 0; u.phong = 0; u.mienST = Math.max(u.mienST, 0.3); u.hoi.s4 = tr.hoiCua(u, 's4'); if (chanT) tr.lamCham(u, 0.25, 3); tr.bao('csHetQuy', { u: u.ben, x: u.x, z: u.z, vi }); }
/** Hết 5 giây đầu thì Máu Xám tự cạn, giây sau nhanh hơn giây trước. Cạn mà có máu thật thì thành người lại, không có thì hóa tro */
function canXam(tr, u) {
  const n = u.nho, Q = n.quy; Q.t += DT; u.khoaMau = Math.max(u.khoaMau, 0.03); u.mau = Math.min(u.mau, Math.max(1, XAM.tran * u.mauMax));
  if (Q.t >= Q.yen) { if (!Q.lua) { Q.lua = true; tr.bao('csLua', { u: u.ben, x: u.x, z: u.z }); } if ((Q.nhip += DT) >= 0.25 - 1e-9) { Q.nhip -= 0.25; n.xam -= (XAM.can + XAM.canThem * Math.max(0, Math.floor(Q.t - Q.yen - 0.001))) * 0.25 * u.mauMax; } }
  if (n.xam > 0) return; if (u.mau > 1.5) return raQuy(tr, u, 'can'); u.mau = 0; n.xam = 0; u.khoaMau = 0; u.noMau = null; tr.bao('csTuDot', { u: u.ben, x: u.x, z: u.z });
}
// ---------- thương ----------
function veTay(tr, u) { const n = u.nho; if (n.thuong) { n.thuong.het = 've'; n.thuong = null; } if (n.tayKhong) { n.tayKhong = false; u.hoi.s3 = tr.hoiCua(u, 's3'); tr.bao('csVeTay', { u: u.ben, x: u.x, z: u.z }); } }
function camThuong(tr, u, x, z, h, L) {
  const n = u.nho; if (!n.tayKhong || n.thuong || u.mau <= 0) return; const p = trongSan(tr, { x, z }, 0.4); n.thuong = tr.themVat({ loai: 'thuongCam', u: u.ben, x: p.x, z: p.z, r: 0.3, huong: h, song: 3.4, dat: false }); tr.moLai(u, 's3', 3, { kieu: 'laoThuong', ten: 'Thu Thương', phim: 'F', loai: 'phep', tung: 0.05, thu: 0.16, toc: 24, tuThan: true, luotDi: true, vungR: L.h ? 3.2 : 2.5, st: bac(50, 140), smpt: 0.4, day: 2 }, { L });
}
const S2 = [null,
  { kieu: 'huyetVuC', ten: 'Huyết Vũ', lan: 1, tung: 0.14, dai: 3, rong: 0.55, st: bac(40, 110), smpt: 0.3, thu: 0.14, di: 0.4 },
  { kieu: 'huyetVuC', ten: 'Huyết Vũ ②', lan: 2, tung: 0.14, vungR: 2.5, tuThan: true, st: bac(45, 125), smpt: 0.35, thu: 0.14, di: 0.5 },
  { kieu: 'huyetVuC', ten: 'Huyết Vũ ③', lan: 3, tung: 0.08, xa: 3, vungXa: 2, bay: 0.42, st: bac(60, 170), smpt: 0.45, thu: 0.18, luotDi: true },
  { kieu: 'huyetVuC', ten: 'Vũ Điệu ④', lan: 4, tung: 0.14, vungR: 3.5, tuThan: true, st: bac(90, 210), smpt: 0.5, thu: 0.2 }].map(c => c && { loai: 'phep', phim: 'E', mana: 0, ...c });

export default {
  id: 'cassia',
  tap: [{ ten: 'Quỷ Máu, bể đầy', hinh: '👹', dang: u => laQuy(u) && !!u.nho.quy?.day, lam(tr, u) { if (laQuy(u)) { const cu = !!u.nho.quy?.day; raQuy(tr, u, 'gio'); u.mau = Math.max(u.mau, 0.6 * u.mauMax); if (cu) return; } u.mana = u.manaMax; vaoQuy(tr, u, true); } }, { ten: 'Quỷ Máu, bể chưa đầy', hinh: '🩸', dang: u => laQuy(u) && !u.nho.quy?.day, lam(tr, u) { if (laQuy(u)) { const cu = !u.nho.quy?.day; raQuy(tr, u, 'gio'); u.mau = Math.max(u.mau, 0.6 * u.mauMax); if (cu) return; } u.mana = 0.4 * u.manaMax; vaoQuy(tr, u, false); } }, { ten: 'Đầy Bể Máu', hinh: '🫙', lam(tr, u) { u.mana = u.manaMax; } }],      // nút ở Đấu Tập
  so: {
    ten: 'Cassia', mau: 0xb3122e, mauChu: '#ff8a9a', nl: { ten: 'Bể Máu', mau: '#d01a38' },
    chiso: { mau: [1550, 170], smvl: [54, 2.9], giap: [28, 3.8], khang: [31, 1.8], tocDanh: [0.68, 2.5], tocChay: 3.45, tam: 2.2, mana: [465, 0], hoiNL: 0, nlDau: 0 },
    danh: { tung: 0.22, thu: 0.22, xa: false }, noiTai: { ten: 'Khế Ước Quỷ Dữ' }, uuTien: ['s3', 's2', 's1'],
    chieu: {
      s1: { kieu: 'huyetTram', ten: 'Huyết Trảm', phim: 'Q', loai: 'phep', hoi: bac(9, 7), mana: 0, tung: 0.12, dai: 5, rong: 0.16, tocDan: 15, goc: 64, st: bac(35, 95), smpt: 0.25, cham: 0.3, chamGiay: 1.5, thu: 0.1, di: 0.8 },
      s2: { ...S2[1], hoi: bac(13, 10) },
      s3: { kieu: 'thuongMorvath', ten: 'Thương Morvath', phim: 'F', loai: 'phep', hoi: bac(14, 11), mana: 0, giu: true, haiKieu: 'chạm: đâm; giữ: ném thương', tich: 0.4, cham: 0.4, tung: 0.13, dai: 3.5, daiNem: 8, rong: 0.5, tocDan: 20, st: bac(60, 160), smpt: 0.45, stNem: bac(50, 140), smptNem: 0.4, choang: 0.6, thu: 0.18 },
      s4: { kieu: 'quyChien', ten: 'Tiếng Gọi Chiến Tranh', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 0, tung: 0.5, vungR: 3.5, tuThan: true, liLuc: true, st: [280, 420, 560], smpt: 0.95, thu: 0.2 },
      p: { kieu: 'hienTe', ten: 'Hiến Tế', phim: 'Shift', hoi: [10], mana: 0, tung: 0.2, thu: 0.12, tuThan: true, di: 0.6 },
    },
  },
  tn(u) { const n = u.nho, r = []; if (n.quy) r.push({ chu: '👹', mau: n.quy.lua ? '#ff3a3a' : '#7a1026' }); else if (n.daHS) r.push({ chu: '💔', mau: '#5a5058' }); else if (u.capC.s4 && u.mana >= 0.99 * u.manaMax) r.push({ chu: '🩸', mau: '#d01a38' }); if (n.hien && !n.hien.da && n.hien.con > 0) r.push({ n: Math.ceil(n.hien.con), max: 4, mau: '#ff6a7a', gon: true }); return r; },
  duoc(tr, u, k) { const n = u.nho; if (n.hs) return false; if (k === 's2') return !n.tayKhong; if (k === 's3') return !n.tayKhong; if (k === 's4') return !n.daHS && !laQuy(u); if (k === 'p') return (!n.daHS || !!u.n.khongRoi) && !laQuy(u) && u.mau > 0.2 * u.mauMax; return true; },
  dau(u) { Object.assign(u.nho, { daHS: false, hs: null, quy: null, xam: 0, hien: null, thuong: null, tayKhong: false, giao: -9, quat: null, s2Dem: 0, tam0: u.cs.tam, chuoi: 0, co: 1 }); u.manaMax = suc(u) * u.mauMax; u.mana = 0; },
  duTN(u) { const n = u.nho; u.manaMax = Math.max(1, 0.3 * u.mauMax); u.mana = u.manaMax; n.daHS = false; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, d = tr.dich(u); if (n.tam0 === undefined) return; if (!u.vai) { u.manaMax = Math.max(1e-3, suc(u) * u.mauMax); u.mana = Math.min(u.mana, u.manaMax); } thuong2(u);
      if (n.hs) { const H = n.hs; H.t += DT; u.choang = Math.max(u.choang, 0.05); u.mienST = Math.max(u.mienST, 0.05); u.khongDay = true; u.gay = null; u.mau = Math.max(u.mau, H.mau); if (H.t >= 1) { n.hs = null; u.khongDay = false; u.choang = 0; tr.bao('csDay2', { u: u.ben, x: u.x, z: u.z }); } return; }
      if (laQuy(u)) { canXam(tr, u); if (u.mau <= 0) return; if (laQuy(u)) { u.nhanh.push({ m: n.quy.chay, t: 0.01 }); for (const k of ['s1', 's2', 's3']) if (!u.lai[k]) u.hoi[k] = Math.max(0, u.hoi[k] - 0.3 * DT); u.hoi.s4 = Math.max(u.hoi.s4, 1); } }
      else if (tr.t - n.giao > 4 && u.mana > 0 && u.mau < u.mauMax) { const v = Math.min(u.mana, 0.05 * u.mauMax * DT, u.mauMax * (1 - tr.khoaMax(u)) - u.mau); if (v > 0) { u.mana -= v; u.mau += v; } }
      if (n.hien) { n.hien.con = n.hien.het - tr.t; if (n.hien.con <= 0) n.hien = null; else u.nhanh.push({ m: 0.2, t: 0.01 }); }
      if (u.n.muiMau && d.mau > 0 && d.mau < 0.4 * d.mauMax && (u.vx * (d.x - u.x) + u.vz * (d.z - u.z)) > 0) u.nhanh.push({ m: 0.15, t: 0.01 });
      if (n.tayKhong && n.thuong && !u.lai.s3 && u.gay?.c?.kieu !== 'laoThuong') veTay(tr, u); if (u.lai.s2) u.hoi.s2 = tr.hoiCua(u, 's2'); if (u.lai.s3) u.hoi.s3 = tr.hoiCua(u, 's3');
      if (!u.vai) u.cs.tam = n.tayKhong ? 1.5 : laQuy(u) ? 3 : n.tam0;
    },
    congST: (tr, u) => (u.nho.quy?.st || 0) + (u.nho.hien ? 0.12 : 0),
    nhan: (tr, u, d, { chieu }) => chieu === 'danh' && u.nho.tayKhong ? 0.85 : 1,
    biTrung(tr, u, tu, ca) { if (tu && tu.phe !== u.phe) u.nho.giao = tr.t; },
    daGay(tr, u, d, ca, chieu) { u.nho.giao = tr.t; if (chieu === 'donPhep' && ca > 0) tr.hoiMau(u, 0.15 * ca, true); },
    trungDanh(tr, u, d, ca) { const n = u.nho; if (!tuongD(d)) return; nap(tr, u, u.n.mauDac ? 0.025 : 0.015); hienTrung(tr, u, d); tr.bao('csGiot', { u: u.ben, x: d.x, z: d.z }); },
    trungChieu(tr, u, d) { hienTrung(tr, u, d); },
    /** Không Cho Ngã: đốt hết bể để đứng dậy, một lần mỗi hiệp */
    chet(tr, u) {
      const n = u.nho; if (n.daHS || n.hs || laQuy(u) || u.vai || u.mana < 0.1 * u.mauMax) return false; const mau = Math.min(0.5 * u.mauMax, u.mana); n.daHS = true; n.hs = { t: 0, mau }; u.mana = 0; tr.giaiKC(u); u.dots = {}; u.gay = u.bay = u.bat = null; u.cao = 0; u.xuyen = false; u.vx = u.vz = 0; u.khoaCuoi = true; u.mienST = 1; u.lai = {}; if (n.quat) { n.quat.het = 'huy'; n.quat = null; } if (n.tayKhong) veTay(tr, u);
      tr.bao('csHoiSinh', { u: u.ben, x: u.x, z: u.z, mau }); return true;
    },
  },
  kieu: {
    huyetTram(tr, u, g, y) {
      const c = g.c, n = u.nho; if (g.pha === 'tung' && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 10 * DT); if (!hetDa(g)) return; const L = traGia(tr, u, 's1'), so = L.h ? 9 : 5, st = tr.stChieu(u, 's1') * (L.h ? 1.25 : 1), dinh = {}, ma = u.soChieu, tam = L.h ? QUAT.tamH : QUAT.tam; tr.bao('csVay', { u: u.ben, x: u.x, z: u.z, huong: u.g, h: L.h });
      for (let i = 0; i < so; i++) tr.banTen(u, { loai: 's1', hinh: 'giotMau', huong: u.g + (i / (so - 1) - 0.5) * c.goc * Math.PI / 180, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: st * 0.5, khiTrung(t, _, d, p) { const q = dinh[d.ben] = (dinh[d.ben] || 0) + 1; if (q > 2) return; if (t.satThuong(u, d, st * (q > 1 ? 0.4 : 1), 'phep', { chieu: 's1', huong: p.huong, ma })) { t.lamCham(d, u.n.muaMau ? 0.45 : c.cham, c.chamGiay); trungTuong(t, u, L, d); } } });
      if (n.quat) n.quat.het = 'huy'; const stQ = cap(u, 's1', QUAT.st, QUAT.smpt) * (L.h ? 1.25 : 1); n.quat = tr.themVat({ loai: 'quatMau', u: u.ben, x: u.x, z: u.z, r: tam, g: u.g, goc: QUAT.goc, h: L.h, nguy: tam + 0.2, nguyNang: 1.1, song: QUAT.cho + 0.02, tong: QUAT.cho, dat: false, buoc(t, v) {
        if (u.mau <= 0 || u.choang > 0.05 || u.bay) { v.het = 'huy'; if (n.quat === v) n.quat = null; if (u.mau > 0) t.bao('csMatQuat', { u: u.ben }); return; } v.x = u.x; v.z = u.z; if (v.t < QUAT.cho - QUAT.khoa) { const e = t.dich(u); v.g = xoayToi(v.g, u.nguoi ? u.g : e.mau > 0 ? goc(u, e) : u.g, 9 * DT); }
        if (v.t < QUAT.cho) return; v.het = 'quet'; if (n.quat === v) n.quat = null; if (n.tayKhong) return t.bao('csMatQuat', { u: u.ben }); t.bao('csQuet', { u: u.ben, x: v.x, z: v.z, huong: v.g, tam: v.r, goc: v.goc, h: L.h });
        for (const d of t.quetTrung(u, { x: v.x, z: v.z, g: v.g, tam: v.r, goc: v.goc }, stQ) || []) { const kcD = d.choang > 0 || d.troi > 0 || d.bay || d.cham?.length > 0; if (t.satThuong(u, d, stQ * (u.n.tuChien && kcD ? 1.35 : 1), 'phep', { chieu: 's1', huong: v.g, ma: ma + 0.5 })) { t.choang(d, QUAT.choang); const moi = !L.da; trungTuong(t, u, L, d); if (!L.q) { L.q = true; hoiTra(t, u, 0.02, 0); } } }
      } }); tr.thuChieu(u, g);
    },
    huyetVuC(tr, u, g, y, d) {
      const c = g.c, n = u.nho, lan = c.lan; if (g.pha === 'tung' && y.ngam !== undefined && lan < 3) u.g = xoayToi(u.g, y.ngam, 10 * DT);
      if (hetDa(g)) {
        const L = g.L2 = lan === 4 ? { k: null, h: true, mat: 0 } : traGia(tr, u, lan === 3 ? 's2c' : 's2'); L.nap = NAP[lan] || 0; const st = g.st = cap(u, 's2', c.st, c.smpt) * (L.h && lan < 4 ? HUYET : 1); if (lan === 1) n.s2Dem = 0; g.co = false;
        const trung = d => { if (tr.satThuong(u, d, st, 'phep', { chieu: 's2', huong: lan === 1 ? u.g : goc(u, d) })) { if (!g.co) { g.co = true; n.s2Dem++; } trungTuong(tr, u, L, d); if (lan === 3) { tr.hatTung(d, 0.6); if (u.n.uongCan && tuongD(d)) hoiTra(tr, u, 0.04, 0); } } }; g.trung = trung;
        if (lan === 1) { tr.bao('caDam', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai, h: L.h }); const k = kc(u, d) - d.r - u.r - 0.2; for (const e of tr.quetTrung(u, vung(u, { dai: c.dai, rong: c.rong }), st) || []) trung(e); if (!(u.troi > 0)) tr.luot(u, u.g, Math.max(0, Math.min(1.5, k))); }
        else if (lan === 3) { const xa = Math.min(c.xa, Math.max(0.3, y.keo || u.nguoi ? g.xa : kc(u, d) - 0.4)); g.den = trongSan(tr, diem(u, u.g, u.troi > 0 ? 0.05 : xa)); g.pha = 'nhay'; g.t = 0; g.R = c.vungXa * (laQuy(u) && u.n.chanThan ? 1.5 : 1); baoVung(tr, u, g.den, g.R, c.bay, 1.5); tr.bao('csNhay', { u: u.ben, x: g.den.x, z: g.den.z, giay: c.bay }); return; }
        else { tr.bao('csXoay', { u: u.ben, x: u.x, z: u.z, r: c.vungR, h: L.h, bon: lan === 4 }); for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r: c.vungR }, st) || []) trung(e); }
        return ketS2(tr, u, g, lan);
      }
      if (g.pha === 'nhay' && bayToi(tr, u, g, g.den, c.bay, 2.1)) { tr.bao('csGiam', { u: u.ben, x: u.x, z: u.z, r: g.R, h: g.L2.h }); for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r: g.R }, g.st, { quaCot: true }) || []) g.trung(e); ketS2(tr, u, g, lan); }
    },
    thuongMorvath(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (y.ngam !== undefined && g.pha !== 'thu') u.g = xoayToi(u.g, y.ngam, 9 * DT);
      if (g.pha === 'tich') { if (y.huy) { u.gay = null; u.hoi.s3 *= 0.5; return tr.bao('huy', { u: u.ben, ten: 's3' }); } if (y.giu && g.t < 1.5) { if (g.t >= 0.25 && !g.the) { g.the = true; tr.bao('csTheNem', { u: u.ben }); } return; } g.nem = g.t >= 0.25; g.pha = g.nem ? 'nem' : 'dam'; g.t = g.nem ? c.tung - 0.06 : 0; return; }
      if (g.pha === 'dam' && g.t >= c.tung) {
        const L = traGia(tr, u, 's3'); L.nap = 0.08; const st = tr.stChieu(u, 's3') * (L.h ? HUYET : 1); tr.bao('caDamTo', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai, h: L.h }); const ds = tr.quetTrung(u, vung(u, { dai: c.dai, rong: c.rong }), st) || [];
        for (const e of (L.h ? ds : ds.sort((a, b) => kc(u, a) - kc(u, b)).slice(0, 1))) if (tr.satThuong(u, e, st, 'phep', { chieu: 's3', huong: u.g })) { tr.choang(e, c.choang); trungTuong(tr, u, L, e); } return tr.thuChieu(u, g);
      }
      if (g.pha === 'nem' && g.t >= c.tung) {
        const L = traGia(tr, u, 's3'); L.nap = 0.06; const st = cap(u, 's3', c.stNem, c.smptNem) * (L.h ? HUYET : 1); n.tayKhong = true; n.thuong = null; tr.bao('csNem', { u: u.ben, huong: u.g, x: u.x, z: u.z });
        tr.banTen(u, { loai: 's3', hinh: 'thuongBay', huong: u.g, toc: c.tocDan, dai: u.n.thuongDai ? 10 : c.daiNem, rong: 0.24, xuyen: L.h, st: 0, stVat: st, khiTrung(t, _, e, p) { if (t.satThuong(u, e, st, 'phep', { chieu: 's3', huong: p.huong, ma: p.ma })) { if (u.n.thuongDai) t.choang(e, 0.4); trungTuong(t, u, L, e); } t.bao('csThuongTrung', { u: u.ben, x: e.x, z: e.z, huong: p.huong }); if (L.h) p.dai = Math.min(p.dai, p.di + 1.6); },
          khiHet(t, _, e, p) { const q = diem(p, p.huong, -0.35); camThuong(t, u, q.x, q.z, p.huong, L); } }); return tr.thuChieu(u, g);
      }
    },
    /** Bấm lại: lao theo sợi máu tới cây thương, quét một vòng */
    laoThuong(tr, u, g) {
      const c = g.c, n = u.nho, L0 = g.L?.L || { h: false }; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('caLao', { u: u.ben, x: u.x, z: u.z }); } if (g.pha !== 'lao') return; const V = n.thuong; if (!V || V.het) { veTay(tr, u); return tr.thuChieu(u, g); } canPha(u); u.g = goc(u, V); u.xuyen = true; u.vuot = tr.t + 0.03; const k = kc(u, V), s = Math.min(k, c.toc * DT), v = tr.nhich(u, Math.sin(u.g) * s, Math.cos(u.g) * s);
      if (k - s > 0.15 && g.t < 0.7 && !(v && g.t > 0.35)) return; u.xuyen = false; u.khongDay = false; tr.nhich(u, 0, 0); veTay(tr, u); const L = { k: null, h: L0.h, mat: 0, hoi: 0.02, nap: 0.08 }, st = cap(u, 's3', c.st, c.smpt) * (L.h ? HUYET : 1); u.nhanh.push({ m: 0.3, t: 2 }); tr.bao('csXoay', { u: u.ben, x: u.x, z: u.z, r: c.vungR, h: L.h, bon: true });
      for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r: c.vungR }, st) || []) if (tr.satThuong(u, e, st, 'phep', { chieu: 's3', huong: goc(u, e) })) { trungTuong(tr, u, L, e); tr.day(e, kc(u, e) > 0.2 ? goc(u, e) : u.g, c.day, u); } tr.thuChieu(u, g);
    },
    hienTe(tr, u, g) { if (!hetDa(g)) return; const n = u.nho, mat = 0.12 * u.mauMax; u.mau -= mat; thuong2(u); nap(tr, u, 0.12 * (u.n.vetCatSau ? 1.3 : 1)); n.hien = { het: tr.t + 4, con: 4, mat, da: false }; tr.bao('csHien', { u: u.ben, x: u.x, z: u.z }); tr.thuChieu(u, g); },
    quyChien(tr, u, g) {
      const c = g.c; if (g.pha === 'tung') { canPha(u); if (!g.bao) { g.bao = true; g.day = u.mana >= 0.99 * u.manaMax; tr.bao('csGoi', { u: u.ben, x: u.x, z: u.z, giay: c.tung }); } } if (!hetDa(g)) return; u.khongDay = false; const st = tr.stChieu(u, 's4'), L = { k: null, h: true, mat: 0, hoi: 0.08 }; vaoQuy(tr, u, g.day); noTron(tr, u, u.x, u.z, c.vungR, st, { chieu: 's4', sau: d => trungTuong(tr, u, L, d) }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'mauDac', ten: 'Máu Đặc', mota: 'Đòn thường nạp 2.5% thay vì 1.5%' }, { id: 'muaMau', ten: 'Mưa Máu', mota: 'Giọt máu S1 làm chậm 45%' }, { id: 'vetCatSau', ten: 'Vết Cắt Sâu', mota: 'P chuyển vào bể gấp 1.3 lần máu mất' }],
    6: [{ id: 'uongCan', ten: 'Uống Cạn', mota: 'Lần ③ của S2 hồi thêm 4% máu tối đa mỗi tướng trúng' }, { id: 'thuongDai', ten: 'Thương Dài', mota: 'S3 ném xa 10 đv, choáng 0.4s khi trúng' }, { id: 'muiMau', ten: 'Mùi Máu', mota: 'Địch dưới 40% máu thì +15% tốc chạy về phía họ' }],
    9: [{ id: 'yeuThuong', ten: 'Yêu Thương Méo Mó', mota: 'Hồi sinh thì chỉ bị giảm hồi máu 25%' }, { id: 'tuChien', ten: 'Tử Chiến', mota: 'Nhát quét S1 trúng kẻ đang bị khống chế +35% sát thương' }, { id: 'quyDoi', ten: 'Quỷ Đói', mota: 'Trong dạng quỷ, mỗi chiêu trúng tướng mượn thêm 4% máu tối đa Máu Xám' }],
    12: [{ id: 'khongRoi', ten: 'Không Rời Nhau', mota: 'Hồi sinh thì không khóa P, còn bể sức chứa 30%' }, { id: 'vuDieu', ten: 'Vũ Điệu Bất Tận', mota: 'S2 đủ ba lần trúng thì bấm được lần ④: quét tròn 3.5 đv' }, { id: 'chanThan', ten: 'Chân Thân', mota: 'Bể đầy thì 6.5s đầu không nhận sát thương, thân to hơn 20%, S2 ③ rộng gấp rưỡi; hết dạng bị chậm 25% 3s' }],
  },
  lenh: { ten: 'Đổ máu đi!', hinh: '🩸', chieu: 'p', mota: 'Hiến Tế ngay' },
  may: { loi: ['laoVao', 'canBang'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 2], 6: [0, 1], 9: [1, 2], 12: [1, 2] } },
  /** Gặp Cassia: quạt đỏ thì bước ra; hóa quỷ thì chạy, thả diều */
  gap(tran, u, d, m, y, di) {
    if (u.gay && u.gay.ten !== 'danh') return; const n = d.nho, k = kc(u, d), Q = n.quy; if (n.hs) return void Object.assign(y, di(tran, u, d, m, { cuLy: u.gt.danh.xa ? 5 : 2 }));
    if (Q && n.xam > 0.12 * d.mauMax && m.loi !== 'laoVao' && (u.gt.danh.xa || u.mau < 0.55 * u.mauMax)) Object.assign(y, di(tran, u, d, m, { cuLy: u.gt.danh.xa ? 6 : 6.5, vong: m.vong }));
    else if (n.quat && !u.gt.danh.xa && k < n.quat.r + 0.6 && n.quat.t > 0.35 && !n.tayKhong) { const h = goc(d, u) + (m.vong || 1) * 1.2; Object.assign(y, { mx: Math.sin(h), mz: Math.cos(h) }); }
  },
  nghi: nghiChung({
    neKhien: 3.2, cuLy(o) { const { u } = o, n = u.nho; if (n.tayKhong) return o.sat ? 3 : 1.4; if (n.daHS && o.mauU < 0.25 && !u.gt.danh.xa) return 3; if (laQuy(u) && u.mau > 0.45 * u.mauMax && n.quy.lua) /* đã gom đủ máu thật: lùi, chờ hết dạng */ return 4.4; return n.quat ? 1.8 : 1.6; },
    tha(o) { const g = o.u.gay; return o.u.nho.nemM ? g.t >= 0.34 && (o.nhin || g.t > 1) : true; },
    chon(o) {
      const { u, d, k, mep, co, tran, mauU, mauD } = o, n = u.nho, be = u.mana / Math.max(1, u.mauMax), day = u.mana >= 0.99 * u.manaMax, quy = laQuy(u), re = quy || be > 0.05, E = tran.san.vuc && !u.vq ? Math.min(tran.bien.w - Math.abs(u.x), tran.bien.h - Math.abs(u.z)) : 9;
      if (co('s4') && k < 5.5 && !(E < 3 && ['s1', 's2', 's3', 'p', 's4'].some(t => d.gt.chieu[t]?.day && o.hoiD(t) <= 0.3))) { if (day && (mauU < 0.6 || (d.no > 0 && mauU < 0.85) || (dangRaChieu(o) && o.thay.ten === 's4'))) return 's4'; if (!day && mauU + be > 0.3 && mauU < 0.45 && k < 3.8 && (o.ketD || o.chamD || ['s1', 's2', 's3'].filter(t => co(t)).length > 1)) return 's4'; }
      if (o.lai('s3') && n.thuong) { const kt = kc(n.thuong, d), q = n.quat; if ((kt < 3 || (o.so < 0.05 && mauU > 0.4 && !o.sat)) && (!q || q.t > 0.12) && !(tran.san.vuc && E < 1 && kt > 4)) return 's3'; }
      if (n.tayKhong) return co('s1') && mep < 3.4 && u.lai.s3?.t > 0.8 && !n.quat ? 's1' : null;
      if (o.lai('s2') && !o.batTu) { const l = u.lai.s2.c.lan; if (l === 2 && mep < 2.2) return 's2'; if (l === 3 && mep < 3.4 && (o.ketD || o.chamD || mep < 2 || u.lai.s2.t < 0.8)) return 's2'; if (l === 4 && mep < 3.2) return 's2'; }
      if (co('p') && !quy && (mauU > 0.35 || (be + 0.12 >= suc(u) * 0.99 && u.capC.s4 && mauU > 0.25)) && mep < 3.2 && (u.hoi.s2 < 0.5 || u.hoi.s3 < 0.5 || u.hoi.s1 < 0.5) && !day) return 'p'; if (o.batTu) return null;
      if (n.daHS && mauU < 0.3 && k < 3 && co('s3') && o.sat && o.so < 0.03) { n.nemM = true; o.y.ngamDat = huongThoat(tran, u, d, 7); return 's3'; }
      if (co('s1') && mep < 3.2 && !n.quat && (re || mauU > 0.25 || o.ketD)) return 's1';
      if (co('s3') && o.nhin) { if (mep < 3 && (n.quat || !co('s1')) && (o.ketD || o.chamD || mep < 2.2)) { n.nemM = false; return 's3'; } if (mep > 3.6 && mep < 7.2 && (o.chamD || o.ketD || o.so < 0.12)) { n.nemM = true; return 's3'; } }
      if (co('s2') && mep < 2.6 && (o.ketD || o.chamD || mep < 1.6)) return 's2'; return null;
    },
    giu: (o, k) => k === 's3' && !!o.u.nho.nemM,
  }),
};
/** Xong một nhịp Huyết Vũ thì mở nhịp kế trong 3 giây */
function ketS2(tr, u, g, lan) { const n = u.nho; if (lan < 3) tr.moLai(u, 's2', 3, S2[lan + 1]); else if (lan === 3 && u.n.vuDieu && n.s2Dem >= 3) tr.moLai(u, 's2', 3, S2[4]); u.hoi.s2 = tr.hoiCua(u, 's2'); tr.thuChieu(u, g); }
