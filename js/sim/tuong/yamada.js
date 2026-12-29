// YAMADA, Lưỡi Gươm Báo Thù. Luật theo DOT_16.md mục 4.
// Người dùng sửa 28/12/2026: mở S3 thì đứng yên một chỗ (nhánh Bước Theo mới đi chậm được), chém liên tục, bấm S2 giữa chừng thì cả vùng dời theo.
// 29/12/2026, người dùng chê cực phế: mọi số tăng, nhát mạnh lôi địch lại gần, và Kiếm Trủng giờ là cái lồng kiếm: nhốt địch, cứ 0,6 giây kiếm dưới đất đâm lên, Yamada ở trong thì mạnh hẳn.
// Ai đánh mình trước thì mang Dấu Báo Thù. S3 mở Vùng Cấm Kiếm: địch bước vào, lướt hay dùng chiêu trong vùng là bị rút kiếm chém. S4 biến cả khoảng sân thành vùng ấy.
import { DT } from '../data.js';
import { goc, hyp, kc, kep } from '../toan.js';
import { hetDa, bac, luotQua, canPha, truot, trongSan } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
export const mangDau = (u, d) => u.nho.ymDau?.d === d.ben;
const kiemY = u => kep((1 - u.mau / u.mauMax) / (1 - (u.n.mauNong ? 0.45 : 0.35)), 0, 1), dangTuc = (u, t) => u.nho.ymVung && !u.nho.ymVung.het && u.nho.ymVung.mo;
function khac(tr, u, d) { if (d.mau <= 0 || !d.nho) return; const cu = u.nho.ymDau, dai = u.n.daiDang ? 8 : 6; u.nho.ymDau = { d: d.ben, het: tr.t + dai, dai, gay: cu?.d === d.ben ? cu.gay : 0, tra: cu?.d === d.ben && cu.tra }; tr.bao('ymKhac', { u: u.ben, d: d.ben, moi: cu?.d !== d.ben }); }
const botHoi = (tr, u, m) => { for (const k of ['s1', 's2', 's3']) u.hoi[k] *= 1 - m; };
/** Địch vừa làm gì trong vùng: 'vao' bước vào, 'luot' lướt, 'chieu' dùng chiêu */
function xetVung(v, d) {
  const S = v.theo[d.ben] ??= { trong: kc(d, v) < v.r, so: d.soChieu }, trong = kc(d, v) < v.r; let r = null; if (d.soChieu !== S.so) { S.so = d.soChieu; if (trong) r = d.gay?.c?.luotDi || d.gay?.c?.kieu === 'luot' ? 'luot' : 'chieu'; } if (trong && !S.trong) r = d.gay?.c?.luotDi ? 'luotVao' : 'vao'; S.trong = trong; return r;
}
function dongVung(tr, u, vi, hoi) { const v = u.nho.ymVung; if (!v || v.het) return; v.het = vi; u.nho.ymVung = null; delete u.lai.s3; if (hoi) u.hoi.s3 *= hoi; tr.bao('ymDong', { u: u.ben, x: v.x, z: v.z, r: v.r, vo: vi === 'vo' }); }
/** Trong vùng: cứ 0,3 giây một nhát nhẹ vào mọi địch. Nhát cực mạnh (chemVung): ngay khi bước vào, rồi tự lặp mỗi 3 giây không cần điều kiện gì (S.nhip); lướt thì ăn thêm một nhát và đứng lại; chạy nhiều trong vùng ăn thêm, tối đa v.con lần */
function xetChem(tr, u, v, d) {
  const vi = xetVung(v, d), S = v.theo[d.ben]; if (!S.trong) { S.di = 0; S.px = d.x; S.pz = d.z; if (vi !== 'luot' && vi !== 'luotVao') return; }
  const b = hyp(d.x - (S.px ?? d.x), d.z - (S.pz ?? d.z)); S.px = d.x; S.pz = d.z; if (b < 1) S.di = (S.di || 0) + b; const luot = vi === 'luot' || vi === 'luotVao', nhip = tr.t >= (S.nhip ??= v.t < 0.1 ? tr.t + 0.3 : tr.t), di = !luot && !nhip && v.con > 0 && S.di >= 3;
  if ((luot || nhip || di) && chemVung(tr, u, v, d, vi)) { S.di = 0; if (di) v.con--; if (nhip || vi === 'luotVao') S.nhip = tr.t + u.gt.chieu.s3.nhip; S.nhe = tr.t + 0.3; return; }
  if ((S.nhe ??= tr.t + 0.12) > tr.t) return; S.nhe = tr.t + 0.3; const c = u.gt.chieu.s3, i = Math.max(0, u.capC.s3 - 1), h = goc(u, d); u.g = h; u.nho.ymNhe = tr.t; v.dem = (v.dem || 0) + 1; (u.nho.ymVuaChem ??= {})[d.ben] = tr.t + 3;
  tr.bao('ymNhe', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: h, lan: v.dem }); tr.satThuong(u, d, c.nhe[i] + c.nheVL * u.cs.smvl, 'vl', { chieu: 's3', huong: h, ma: 'ymn' + v.ma + '_' + v.dem }); tr.lamCham(d, 0.2, 0.5);
}
/** Nhát cực mạnh: lướt thì bị chặn đứng lại. Nhát mạnh thứ 3 lên kẻ mang Dấu là Đoạn Tội */
function chemVung(tr, u, v, d, vi) {
  const c = u.gt.chieu.s3, i = Math.max(0, u.capC.s3 - 1), T = v.theo[d.ben]; if (tr.t - (T.luc ?? -9) < 0.4) return false; T.luc = tr.t; T.manh = (T.manh || 0) + 1; const cuoi = mangDau(u, d) && (T.manh === 3 || (T.manh === 4 && u.n.bonNhat)), h = goc(u, d); u.g = h; u.nho.ymChem = tr.t; T.trung = true; (u.nho.ymVuaChem ??= {})[d.ben] = tr.t + 3;
  if (vi === 'luot' || vi === 'luotVao') { if (d.gay && !d.gay.c?.liLuc) { d.gay = null; d.xuyen = false; d.cao = 0; } if (vi === 'luotVao') { const a = goc(v, d); d.x = v.x + Math.sin(a) * (v.r - 0.5); d.z = v.z + Math.cos(a) * (v.r - 0.5); tr.nhich(d, 0, 0); } }
  tr.bao('ymChem', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: h, cuoi }); tr.satThuong(u, d, tr.stChieu(u, 's3'), 'vl', { chieu: 's3', huong: h, ma: 'ymv' + v.ma + '_' + T.manh }); tr.lamCham(d, 0.35, 1); if (!cuoi && !tr.mien(d)) { const l = Math.min(0.9, kc(u, d) - 1.3); if (l > 0.15) tr.day(d, goc(d, u), l, u); }
  if (cuoi) { tr.satThuong(u, d, c.doan[i] + 0.03 * d.mauMax, 'chuan', { chieu: 's3', huong: h, ma: 'ymd' + v.ma + '_' + T.manh }); tr.day(d, h, 1.5, u); tr.bao('ymDoan', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: h }); } return true;
}
let maV = 0;
function moVung(tr, u) {
  const c = u.gt.chieu.s3; u.nho.ymVung = tr.themVat({ loai: 'camKiem', u: u.ben, x: u.x, z: u.z, r: c.vungR, mo: true, con: 2, ma: ++maV, theo: {}, dat: false, nguy: c.vungR + 0.4, nguyNang: 1.1, song: c.giu, buoc(t, v) {
    if (u.mau <= 0) { v.het = 'tan'; return; } const phaDuoc = !(u.n.khongBuong && u.mau < 0.35 * u.mauMax);
    if (u.gay?.c?.kieu === 'truyHonY' && u.gay.pha === 'luot' || v.theoY > t.t) { v.x = u.x; v.z = u.z; }           // Truy Hồn Bộ: cả vùng trượt theo người, lướt qua ai là người đó bị tính như vừa bước vào
    for (const d of t.dichs(u)) { if (d.vang > 0) continue; xetChem(t, u, v, d); if (v.het) return; }
    if ((u.choang > 0 || u.tung > 0) && phaDuoc) return dongVung(t, u, 'vo', 0.6); if (kc(u, v) > v.r) { if (u.bat || u.tung > 0) { if (phaDuoc) dongVung(t, u, 'vo', 0.6); } else if (!u.bay) dongVung(t, u, 'di'); return; } u.cham.push({ m: u.n.buocTheo ? 0.5 : 1, t: 0.05, tuMinh: true });
  }, tan(t) { if (u.nho.ymVung === this) { u.nho.ymVung = null; delete u.lai.s3; } } }); tr.bao('ymMo', { u: u.ben, x: u.x, z: u.z, r: c.vungR, giay: c.giu });
  tr.moLai(u, 's3', c.giu, { kieu: 'thuKiem', ten: 'Thu Thế', phim: 'F', tung: 0.01, thu: 0.02, tuThan: true });
}
/** Tàn ảnh của kiếm trận: mỗi người tối đa 4 lần, cách nhau 0,6 giây */
function tanAnh(tr, u, v, d) { const T = v.theo[d.ben], S3 = u.nho.ymVung; if (S3 && S3.theo[d.ben]?.luc === tr.t) return; if (T.luc && tr.t - T.luc < 0.6) return; if ((T.n || 0) >= v.lan) return; T.luc = tr.t; T.n = (T.n || 0) + 1; const c = u.gt.chieu.s4, i = u.capC.s4 - 1; (u.nho.ymVuaChem ??= {})[d.ben] = tr.t + 3; tr.bao('ymTan', { u: u.ben, d: d.ben, x: d.x, z: d.z }); danh4(tr, u, v, d, c.tan[i] + 0.2 * u.cs.smvl, 'a' + T.n); }
function danh4(tr, u, v, d, st, ma) { const T = v.tong[d.ben] || 0, con = 0.65 * d.mauMax - T; if (con <= 0) return; const ca = tr.satThuong(u, d, st, 'vl', { chieu: 's4', toiDa: con, huong: goc(v, d), ma: 'ym4' + v.ma + ma }); v.tong[d.ben] = T + (ca || 0); return ca; }
/** Đang đứng trong Kiếm Trủng của mình */
const trongTrung = u => { const v = u.nho.ymTran; return !!v && !v.het && kc(u, v) < v.r + 0.3; };
/** Kiếm chôn dưới đất đâm lên, 0,6 giây một nhịp, vào mọi địch trong vùng */
function kiemDam(tr, u, v, d, T) { T.dam = tr.t + NHIP_TRUNG; T.nd = (T.nd || 0) + 1; const c = u.gt.chieu.s4, i = u.capC.s4 - 1; (u.nho.ymVuaChem ??= {})[d.ben] = tr.t + 3; tr.bao('ymDam', { u: u.ben, d: d.ben, x: d.x, z: d.z, lan: T.nd }); danh4(tr, u, v, d, c.dam[i] + c.damVL * u.cs.smvl, 'd' + T.nd); tr.lamCham(d, 0.25, 0.5); }
/** Hàng rào kiếm: đã vào thì không bước, không lướt ra được. Dịch chuyển tức thời hoặc đang miễn khống chế thì thoát */
function raoKiem(tr, u, v, d, T) {
  const k = kc(d, v), m = v.r - d.r * 0.6, b = hyp(d.x - (T.rx ?? d.x), d.z - (T.rz ?? d.z)); if (k < m - 0.4) T.kin = true; else if (T.kin && k > m) {
    if (b > 1.2 || tr.mien(d)) T.kin = false; else { const a = goc(v, d); d.x = v.x + Math.sin(a) * m; d.z = v.z + Math.cos(a) * m; tr.nhich(d, 0, 0); d.bay = null; if (d.gay?.c?.luotDi && !d.gay.c.liLuc) { d.gay = null; d.xuyen = false; d.cao = 0; } if (!(T.rao > tr.t)) { T.rao = tr.t + 0.8; tr.bao('ymRao', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: a }); tanAnh(tr, u, v, d); } } }
  T.rx = d.x; T.rz = d.z;
}
const NHIP_TRUNG = 0.6;
function khep(tr, u) { const v = u.nho.ymTran; if (!v || v.het || v.khep > 0) return; delete u.lai.s4; if (u.n.truyHonTram) { const d = tr.dichs(u).find(q => mangDau(u, q) && kc(q, v) < v.r); if (d) { const h = goc(d, u), p = trongSan(tr, { x: d.x + Math.sin(h) * 1.1, z: d.z + Math.cos(h) * 1.1 }, u.r); u.x = p.x; u.z = p.z; u.g = goc(u, d); tr.nhich(u, 0, 0); v.x = d.x; v.z = d.z; } } v.khep = 0.6; v.song = v.t + 0.7; tr.bao('ymKhep', { u: u.ben, x: v.x, z: v.z, r: v.r, giay: 0.6 }); }
function moTran(tr, u) {
  const c = u.gt.chieu.s4, i = u.capC.s4 - 1, giay = u.n.batDong ? 7 : 5; u.nho.ymTran = tr.themVat({ loai: 'kiemTrung', u: u.ben, x: u.x, z: u.z, r: c.vungR, ma: ++maV, theo: {}, tong: {}, lan: u.n.batDong ? 8 : 5, dat: false, nguy: c.vungR + 0.3, nguyNang: 1.2, song: giay + 1, giay, buoc(t, v) {
    if (u.mau <= 0) { v.het = 'tan'; return; }
    for (const d of t.dichs(u)) { if (d.vang > 0) continue; const vi = xetVung(v, d), k = kc(d, v), T = v.theo[d.ben]; if (!(v.khep > 0)) { if (k < v.r && t.t >= (T.dam ??= t.t + 0.3)) kiemDam(t, u, v, d, T); if ((vi && vi !== 'vao') || v.danh?.has(d.ben)) tanAnh(t, u, v, d); raoKiem(t, u, v, d, T); } if (k < v.r && k > v.r - 1 && !t.mien(d)) d.cham.push({ m: 0.3, t: 0.05 }); } v.danh?.clear();
    if (!(v.khep > 0)) { if (v.t >= giay) khep(t, u); return; } if ((v.khep -= DT) > 0) return;
    v.het = 'xong'; u.nho.ymTran = null; t.bao('ymTram', { u: u.ben, x: v.x, z: v.z, r: v.r }); let ha = false; for (const d of t.dichs(u)) if (!(d.vang > 0) && kc(d, v) < v.r + d.r * 0.3) { danh4(t, u, v, d, t.stChieu(u, 's4') + c.mat[i] * (d.mauMax - d.mau), 'z'); if (d.mau <= 0 && mangDau(u, d)) ha = true; }
    if (u.nho.ymHon) { u.nho.ymHon = false; u.khoaMau = 0; if (ha) { u.mau = 0.2 * u.mauMax; t.bao('ymSong', { u: u.ben }); } else { u.mau = 0; } }
  } }); tr.moLai(u, 's4', giay, { kieu: 'tramBaoThu', ten: 'Trảm Báo Thù', phim: 'R', tung: 0.05, thu: 0.5, tuThan: true, liLuc: true }); tr.bao('ymTrung', { u: u.ben, x: u.x, z: u.z, r: c.vungR, giay });
}

export default {
  id: 'yamada',
  tap: [{ ten: 'Khắc Dấu lên địch', hinh: '仇', lam: (tr, u) => khac(tr, u, tr.dich(u)) }, { ten: 'Còn 35% máu', hinh: '🩸', lam: (tr, u) => { u.mau = 0.35 * u.mauMax; } }],
  so: {
    ten: 'Yamada', mau: 0xb3202c, mauChu: '#ff7a80',
    chiso: { mau: [1600, 178], smvl: [66, 3.7], giap: [33, 4.1], khang: [33, 1.9], tocDanh: [0.72, 2.8], tocChay: 3.6, tam: 2.2, mana: [320, 40] },
    danh: { tung: 0.19, thu: 0.22 }, noiTai: { ten: 'Oán Niệm Trỗi Dậy' }, uuTien: ['s3', 's2', 's1'],
    chieu: {
      s1: { kieu: 'doanNghia', ten: 'Đoạn Nghĩa Trảm', phim: 'Q', loai: 'vl', hoi: bac(5.5, 4), mana: 25, tung: 0.2, dai: 5.5, daiV: 7, rong: 0.55, keo: 1.4, st: bac(75, 195), smvl: 0.75, thu: 0.16, di: 0.4 },
      s2: { kieu: 'truyHonY', ten: 'Truy Hồn Bộ', phim: 'E', loai: 'vl', luotDi: true, hoi: bac(8.5, 6), mana: 35, tung: 0.08, dai: 4.4, toc: 24, rong: 0.65, st: bac(85, 220), smvl: 0.75, mat: bac(0.08, 0.13), thu: 0.1 },
      s3: { kieu: 'camKiemY', ten: 'Vùng Cấm Kiếm', phim: 'F', loai: 'vl', hoi: bac(12, 9), mana: 40, tung: 0.05, lui: 2.5, bay: 0.22, giu: 6.2, nhip: 3, vungR: 4.2, tuThan: true, tam: 4.2, st: bac(70, 180), smvl: 0.7, nhe: bac(18, 44), nheVL: 0.25, doan: bac(40, 110), thu: 0.05 },
      s4: { kieu: 'kiemTrungY', ten: 'Kiếm Trủng Trỗi Dậy', phim: 'R', loai: 'vl', hoi: [100, 85, 70], mana: 100, tung: 0.5, tuThan: true, vungR: 6, tam: 6, st: [270, 405, 540], smvl: 1, mat: [0.14, 0.18, 0.22], tan: [50, 75, 100], dam: [38, 58, 78], damVL: 0.2, thu: 0.2, di: 0 },
    },
  },
  duocDanh: (tr, u) => !dangTuc(u),
  dauDich(tr, u, d) { const D = u.nho.ymDau; return D?.d === d.ben ? [{ hinh: 'baoThu', q: (D.het - tr.t) / D.dai, tra: D.tra }] : []; },
  dau(u) { Object.assign(u.nho, { ymDau: null, ymCho: 0, ymVung: null, ymTran: null, ymVuaChem: {}, ymChem: -9, ymHon: false, ymDa: false }); if (u.n.bonNhat) u.gt.chieu.s3.giu += 3; if (u.n.vungRongY) { u.gt.chieu.s3.vungR = 4.7; u.gt.chieu.s3.tam = 4.7; } if (u.n.songHon) { u.gt.chieu.s2.tich = undefined; u.luot.s2 = { n: 2, max: 2, t: 0 }; u.gt.chieu.s2.hoi = u.gt.chieu.s2.hoi.map(x => x + 2); } },
  noi: {
    buoc(tr, u) {
      const n = u.nho, D = n.ymDau; if (u.mau > 0 && trongTrung(u)) { tr.tangTocDanh(u, 'kiemTrungY', 0.4, 0.1); for (const k of ['s1', 's2', 's3']) if (u.hoi[k] > 0) u.hoi[k] = Math.max(0, u.hoi[k] - 1.5 * DT); } if (!D || u.mau <= 0) return; const d = tr.tuong[D.d]; if (!d || d.mau <= 0) { n.ymDau = null; n.ymCho = tr.t + 3; tr.hoiMau(u, 0.15 * u.mauMax, 'chieu'); botHoi(tr, u, 0.5); tr.bao('ymNo', { u: u.ben, d: D.d, ha: true }); return; } if (D.het <= tr.t) { n.ymDau = null; n.ymCho = tr.t + 3; return; }
      if (!D.tra && D.gay >= 0.15 * d.mauMax) { D.tra = true; tr.hoiMau(u, 0.05 * u.mauMax, 'chieu'); botHoi(tr, u, 0.2); tr.bao('ymNo', { u: u.ben, d: D.d, ha: false }); }
    },
    nhan: (tr, u, d) => (1 + 0.2 * kiemY(u)) * (mangDau(u, d) ? 1.12 : 1) * (trongTrung(u) ? 1.12 : 1),
    giam: (tr, u, tu) => (dangTuc(u) && tu && kc(tu, u.nho.ymVung) < u.nho.ymVung.r ? 1 - (u.n.tinhTam ? 0.45 : 0.35) : 1) * (trongTrung(u) ? 0.75 : 1),
    biTrung(tr, u, tu) { if (!tu || tu === u || !tu.nho || tu.mau <= 0) return; const v = u.nho.ymTran; if (v && !v.het && kc(tu, v) < v.r) (v.danh ??= new Set()).add(tu.ben); if (!u.nho.ymDau && tr.t >= (u.nho.ymCho || 0)) khac(tr, u, tu); },
    daGay(tr, u, d, ca, chieu) { if (d.loai) return; const D = u.nho.ymDau; if (D?.d === d.ben) D.gay += ca; const h = 0.08 + 0.17 * kiemY(u) + (trongTrung(u) ? 0.1 : 0); if (h > 0.005 && chieu !== 'mon') tr.hoiMau(u, ca * h, true); },
    chet(tr, u) { const n = u.nho, v = n.ymTran; if (!u.n.chetCungDoi || n.ymDa || !v || v.het) return false; n.ymDa = n.ymHon = true; u.khoaMau = 9; u.mau = 1; tr.bao('ymOan', { u: u.ben }); khep(tr, u); return true; },
  },
  kieu: {
    doanNghia(tr, u, g, y) {
      const c = g.c; if (g.pha === 'tung' && !hetDa(g)) return; if (g.pha !== 'tung') return; const dai = dangTuc(u) ? c.daiV : c.dai; tr.bao('ymKhi', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai, rong: c.rong });
      for (const d of tr.quetTrung(u, { x: u.x, z: u.z, g: u.g, dai, rong: c.rong }, tr.stChieu(u, 's1')) || []) if (tr.satThuong(u, d, tr.stChieu(u, 's1'), 'vl', { chieu: 's1', huong: u.g }) && d.chanLuc !== tr.t) { const l = Math.min(c.keo, kc(u, d) - 1); if (l > 0.1 && !tr.mien(d)) tr.day(d, goc(d, u), l, u); if (u.n.uongHan && mangDau(u, d)) tr.hoiMau(u, 0.04 * (u.mauMax - u.mau), 'chieu'); }
      tr.thuChieu(u, g); void y;
    },
    truyHonY(tr, u, g) {
      const c = g.c, i = u.capC.s2 - 1; if (hetDa(g)) { g.pha = 'luot'; g.t = 0; if (dangTuc(u)) { const v = u.nho.ymVung; v.x = u.x; v.z = u.z; v.theoY = tr.t + c.dai / c.toc + 0.15; v.song = Math.max(v.song, v.t + 1.5); if (u.lai.s3) u.lai.s3.t = Math.max(u.lai.s3.t, 1.5); tr.bao('ymDoi', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai, r: v.r }); } tr.bao('ymLuot', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai }); }
      if (g.pha === 'luot' && luotQua(tr, u, g, { dai: c.dai, toc: c.toc, rong: c.rong }, d => { const vua = u.nho.ymVuaChem[d.ben] > tr.t; if (!tr.satThuong(u, d, tr.stChieu(u, 's2') + (vua ? c.mat[i] * (d.mauMax - d.mau) : 0), 'vl', { chieu: 's2', huong: u.g })) return; if (d.nho && d.chanLuc !== tr.t) { khac(tr, u, d); if (vua) { u.nho.ymVuaChem[d.ben] = 0; u.hoi.s2 *= 0.5; if (u.luot.s2) u.luot.s2.t *= 0.5; } } tr.bao('ymXuyen', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: u.g }); })) tr.thuChieu(u, g);
    },
    camKiemY(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.pha = 'lui'; g.t = 0; const e = tr.ganNhat(u, u) || d; g.h = goc(e, u); u.g = goc(u, e); let L = c.lui; if (tr.san.vuc) for (; L > 0 && !tr.trongSan?.(u.x + Math.sin(g.h) * (L + 0.5), u.z + Math.cos(g.h) * (L + 0.5)); L -= 0.25); const p = trongSan(tr, { x: u.x + Math.sin(g.h) * L, z: u.z + Math.cos(g.h) * L }, u.r + 0.5); g.L = Math.max(0, Math.min(L, kc(u, p))); tr.bao('ymLui', { u: u.ben, x: u.x, z: u.z }); }
      if (g.pha === 'lui' && (g.L < 0.1 || truot(tr, u, g, g.h, g.L, c.bay))) { tr.thuChieu(u, g); moVung(tr, u); } void y;
    },
    thuKiem(tr, u, g) { if (g.pha === 'thu') return; dongVung(tr, u, 'di'); tr.thuChieu(u, g); },
    kiemTrungY(tr, u, g) { canPha(u); if (g.pha !== 'tung') return; if (!g.bao) { g.bao = true; tr.bao('ymCam', { u: u.ben, x: u.x, z: u.z, r: g.c.vungR, giay: g.c.tung }); } if (g.t < g.c.tung) return; moTran(tr, u); tr.thuChieu(u, g); },
    tramBaoThu(tr, u, g) { if (!hetDa(g)) return; khep(tr, u); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'vungRongY', ten: 'Vùng Rộng', mota: 'Vùng Cấm Kiếm bán kính 4.7 đv thay vì 4.2' }, { id: 'daiDang', ten: 'Dai Dẳng', mota: 'Dấu Báo Thù kéo dài 8s thay vì 6s' }, { id: 'mauNong', ten: 'Máu Nóng', mota: 'Kiếm Ý đạt tối đa ngay từ 45% máu' }],
    6: [{ id: 'tinhTam', ten: 'Tĩnh Tâm', mota: 'Trong Vùng Cấm Kiếm giảm 45% sát thương thay vì 35%' }, { id: 'buocTheo', ten: 'Bước Theo', mota: 'Đang mở Vùng Cấm Kiếm vẫn đi chậm được (50% tốc chạy), không phải đứng yên' }, { id: 'uongHan', ten: 'Uống Hận', mota: 'Đoạn Nghĩa Trảm trúng kẻ mang Dấu hồi 4% máu đã mất' }],
    9: [{ id: 'bonNhat', ten: 'Bốn Nhát', mota: 'Vùng Cấm Kiếm dài thêm 3s nên có nhịp chém mạnh thứ tư, nhát mạnh thứ 4 lên kẻ mang Dấu cũng là Đoạn Tội' }, { id: 'songHon', ten: 'Song Hồn', mota: 'Truy Hồn Bộ có 2 lượt, hồi lâu hơn 2s' }, { id: 'khongBuong', ten: 'Không Buông', mota: 'Dưới 35% máu, khống chế không phá được Vùng Cấm Kiếm' }],
    12: [{ id: 'batDong', ten: 'Kiếm Trủng Bất Động', mota: 'Kiếm Trủng kéo dài 7s, tàn ảnh chém tối đa 8 lần' }, { id: 'truyHonTram', ten: 'Truy Hồn Trảm', mota: 'Bấm lại chiêu cuối: dịch tới kẻ mang Dấu, vùng khép quanh kẻ đó' }, { id: 'chetCungDoi', ten: 'Chết Cũng Đòi', mota: 'Gục khi Kiếm Trủng đang mở: thành oan hồn chém nốt Trảm Báo Thù. Hạ được kẻ mang Dấu thì sống lại với 20% máu' }],
  },
  lenh: { ten: 'Tra kiếm!', hinh: '⛩️', chieu: 's3', mota: 'Lùi lại mở Vùng Cấm Kiếm' },
  may: { loi: ['laoVao', 'rinhRap'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 2], 6: [0, 2], 9: [0, 1], 12: [0, 1, 2] } },
  /** Gặp Yamada đang tra kiếm: đánh xa thì đứng ngoài mà bắn, đánh gần thì đừng bước vào; lỡ ở trong thì đừng lướt, gần rìa thì bước ra */
  gap(tran, u, d, m, y, di) {
    const v = d.nho?.ymVung, w = d.nho?.ymTran; if (v && !v.het) { const k = kc(u, v); if (k < v.r) { if (u.gt.chieu[y.chieu]?.luotDi && tran.rnd() < 0.8) delete y.chieu; if (!u.gay && !y.chieu && (u.gt.danh.xa || v.r - k < 1.4) && v.t < v.song - 0.5) Object.assign(y, di(tran, u, d, m, { cuLy: v.r + 1.2 })); } else if (!u.gay && k < v.r + 3) { if (u.gt.chieu[y.chieu]?.luotDi) delete y.chieu; if (!u.gt.danh.xa || k < v.r + 0.8) Object.assign(y, di(tran, u, d, m, { cuLy: v.r + 1.2 })); } }
    else if (w && !w.het && kc(u, w) < w.r + 0.4) { const con = w.khep > 0 ? w.khep : w.giay - w.t; if (con < 2.2 && !u.gay) { if (y.chieu && !u.gt.chieu[y.chieu]?.luotDi) delete y.chieu; const a = goc(w, u); y.mx = Math.sin(a); y.mz = Math.cos(a); } else if (y.chieu && tran.rnd() < 0.5) delete y.chieu; }
  },
  nghi: nghiChung({
    cuLy: o => !o.u.nho.ymDau && !o.d.gt.danh.xa && o.tran.t < 4 && o.mauU > 0.98 ? 5.2 : 1.3, canChien: () => true, neKhien: 3.4,
    khongDanh: o => dangTuc(o.u), toi(o) { const v = dangTuc(o.u) && o.u.nho.ymVung; if (!v || !o.u.n.buocTheo) return null; const k = kc(o.d, v), m = Math.max(0, Math.min(k - 1.4, v.r - 0.7)), h = goc(v, o.d); return { x: v.x + Math.sin(h) * m, z: v.z + Math.cos(h) * m }; },
    chon(o) {
      const { u, d, k, mep, co, lai, tran, mauU, mauD } = o, v = u.nho.ymVung, w = u.nho.ymTran, vua = u.nho.ymVuaChem?.[d.ben] > tran.t, dich = kc(d, u);
      if (w && !w.het && lai('s4')) { const xa = kc(d, w), con = w.giay - w.t; if (o.chet('s4', 1) || con < 0.7) return 's4'; }
      if (dangTuc(u)) { const kv = kc(d, v); if (co('s2') && kv > v.r - 0.4 && k < v.r + 3.6 && v.song - v.t > 1 && !(o.mepSan < 1 && k > 3)) return 's2'; if (co('s1') && kv > v.r + 0.2 && kv < Math.min(v.r + 1.5, 7)) { o.y.ngamDat = undefined; return 's1'; } if (vua && co('s2') && mep < 3.8) return 's2'; if (lai('s3') && ((vua && u.hoi.s2 < 0.3 && k < 5) || (kv > v.r + 0.9 && v.t > 0.8 && u.hoi.s2 > 0.8))) return 's3'; return null; }
      if (o.batTu) return co('s3') && k < 3.5 ? 's3' : null;
      if (co('s4') && k < 4 && (mauD < 0.6 || mauU < 0.5)) return 's4';
      if (co('s2') && mep < (d.gt.danh.xa ? 4.4 : 3.7) && (d.gt.danh.xa || vua || u.nho.ymDau || tran.t > 4 || mauU < 0.95) && !(o.mepSan < 1 && k > 3)) return 's2';
      if (co('s3') && o.lui > 0.6 && k < (d.gt.danh.xa ? 2.6 : 4.2) && (u.hoi.s2 > 1.2 || (d.gay?.c?.luotDi && k < 5) || (k < 3.2 && tran.rnd() < 0.25))) return 's3';
      if (co('s1') && mep < 5 && (k > 1.6 || mauD < 0.4)) return 's1'; void dich; return null;
    },
  }),
};
