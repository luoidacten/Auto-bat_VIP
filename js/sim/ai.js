// MÁY ĐÁNH. Theo AI_CHIEN_DAU.md: chỉ biết thứ nhìn thấy được, có phản xạ trễ, có tỉ lệ bỏ lỡ.
import { vongTuong, dungDia } from './diahinh.js';
import { DT, LUAT } from './data.js';
import { kc, goc, lechGoc, hyp, tiMau } from './toan.js';
import { MD, kcBai, vungNguy, loiRa, reVong, thoang, diThu } from './maydia.js'; export { kcBai };
import { LENH_RIENG } from './do.js';
import { yeuNhat } from './domoi.js';
import { doiNgu, doiNguKhuat } from './maydoi.js';
import { nghiSuong } from './maysuong.js'; import { choDay } from './doidon.js';
import { MA } from './tuong/index.js';
// sàn vực: giu/sat = khoảng cách giữ với mép khi địch còn/hết chiêu đẩy, nang = nặng cỡ nào, giua = kéo về giữa sân
export const MEP = { giu: 3, sat: 1.2, nang: 0.9, giua: 0, mayVao: 2, mayNe: 0.8, maySo: 4 };

const KHO = { de: { px: [0.3, 0.42], lo: 0.5, lech: 0.16, lua: 0.7 }, vua: { px: [0.2, 0.35], lo: 0.3, lech: 0.08, lua: 0.45 }, kho: { px: [0.2, 0.26], lo: 0.15, lech: 0.04, lua: 0.2 } };      // lua: dễ bị ảo ảnh lừa cỡ nào
/** Tướng này đang chạy ra khỏi vùng nguy từ lúc nào, có gấp không. Gắn với tướng, vì đánh nhau và việc trong sương mỗi bên một trí nhớ `m` */
const RA = new WeakMap(), dangRa = u => { let q = RA.get(u); if (!q) RA.set(u, q = { luc: -9, tu: -9, gap: false }); return q; };
const HUONG = Array.from({ length: 20 }, (_, i) => i / 20 * Math.PI * 2);

/** Từ chỗ u, đi thẳng theo góc h thì bao xa mới chạm tường hoặc cột. */
export function xaTuong(tran, u, h, toiDa = 6) {
  const p = { r: u.r, x: u.x, z: u.z, ben: u.ben };
  for (let s = 0; s < toiDa; s += 0.15) { p.x = u.x + Math.sin(h) * s; p.z = u.z + Math.cos(h) * s; const v = tran.chamVat(p); if (v && -(Math.sin(h) * v.nx + Math.cos(h) * v.nz) > LUAT.gocTruot) return s; }
  return toiDa;
}

export function taoMay(kho = 'vua') {
  const K = KHO[kho]; let m = null;
  /** Sân có sương: máy nhìn qua mắt của phe mình (`Tri`), đạn, vật, địch ở ngoài tầm nhìn coi như không có */
  return (tran, u) => { const T = tran.triCua?.(u.phe, kho); if (!T) return nghi(tran, u, null); T.buoc(); return T.quaMat(() => nghi(tran, u, T)); };
  function nghi(tran, u, T) {
    const rnd = tran.rnd, that = tran.dich(u), hs = T?.hs.get(that.ben), mat = (hs ? !hs.thay : !tran.thay(u, that)) || that.vang > 0, kin = !!hs && !hs.thay && !(u.x > 100) && !(hs.an > tran.t && tran.t - hs.t < 2); let d = that;      // kin: địch khuất trong sương, không biết nó ở đâu
    m ??= { nghi: rnd() * 0.3, h: null, giuHuong: 0, y: {}, gayDich: null, px: 0, bo: false, vong: rnd() < 0.5 ? 1 : -1, cho: rnd() * 2, lech: 0, hoi: {}, batTu: 0 };
    if (m.cua !== that) { if (m.cua) { m.bong = null; m.gayDich = null; m.batTu = 0; } m.cua = that; m.hoi = (m.hoiD ??= new Map()).get(that) || {}; m.hoiD.set(that, m.hoi); }      // Võ Đài: đổi người nhắm thì nhớ riêng từng người
    if (kin) { const VM = MA[u.id]?.vet?.(tran, u, that); if (VM) T.dat(hs, VM.x, VM.z); d = T.bong(that.ben); m.bong = { x: d.x, z: d.z }; m.matT = tran.t - hs.t; } else if (mat) { const gia = tran.vat.find(v => v.moi && (v.u - u.ben) % 2); if (gia) m.bong = { x: gia.x, z: gia.z }; const K = tran.cois.length && tran.coiTai(that); if (K && !tran.cungCoi(u, that)) m.bong = { x: K.ngoai.x, z: K.ngoai.z }; m.bong ??= { x: that.x0, z: that.z0 }; const VM = MA[u.id]?.vet?.(tran, u, that); if (VM) m.bong = VM; if (!T && tran.san.bui && !(that.vang > 0) && !(that.tang > 0)) { m.matT = (m.matT || 0) + DT; const b = m.matT > 0.8 && tran.trongBui(that); if (b) m.bong = { x: b.x, z: b.z }; } d = Object.assign(Object.create(that), m.bong, { vx: 0, vz: 0, gay: null, an: true }); } else { m.bong = null; m.matT = 0; }      // địch tàng hình: chỉ nhớ chỗ thấy lần cuối
    const gia = mat && !kin ? null : biLua(tran, u, kin ? d : that, m, K), mo = kin && !gia; if (gia) d = Object.assign(Object.create(that), { x: gia.x, z: gia.z, vx: gia.vx, vz: gia.vz, gay: null });
    // nhìn địch: chỉ nhận ra chiêu sau thời gian phản xạ
    if (d.gay !== m.gayDich && !mat) {
      m.gayDich = d.gay; m.px = K.px[0] + rnd() * (K.px[1] - K.px[0]); m.bo = rnd() < K.lo; m.tu = tran.t;
      if (d.gay?.c?.hoi) { const h = d.gay.c.hoi; m.hoi[d.gay.ten] = tran.t + h[Math.min(h.length, d.capC[d.gay.ten]) - 1] * (0.9 + rnd() * 0.2); }   // tự bấm giờ hồi trong đầu, sai số 10%
    }
    m.lenh = u.lenh && u.lenh.het > tran.t ? u.lenh.k : null; m.loi = m.lenh === 'tatTay' ? 'laoVao' : u.loi; if (m.lenh === 'tatTay') m.bo = true; else if (m.loi === 'rinhRap' && tran.nao?.[u.phe]?.hung[u.ben]) m.loi = 'canBang';
    m.khong = u.choang > 0 || u.bay ? (m.khong || 0) + DT : 0;
    const thay = d.gay && tran.t - m.tu >= m.px ? d.gay : null;
    m.batTu = d.khoaMau > 0 ? m.batTu + DT : 0;
    m.nghi -= DT; m.giuHuong -= DT; m.cho += DT;
    if (m.nghi <= 0) { m.nghi = m.cb ? 0.04 : 0.1; m.vung = K.lo * 0.8; m.y = d.mau <= 0 ? (that.hsCho > 0 && !mat && !u.gay ? choDay(tran, u, d, m, chonHuong) : {}) : mo && !MA[u.id]?.muKhong ? {} : (MA[u.id]?.nghi || (u.gt.danh.xa ? nghiElara : nghiValerius))(tran, u, d, thay, m); if (mat && !(kin && gia)) { m.y.danh = false; if (m.y.chieu && !MA[u.id]?.muKhong?.includes(m.y.chieu)) delete m.y.chieu; } if (u.vai) { if (m.y.chieu === 'p' || m.y.chieu === 's4') delete m.y.chieu; const q = !u.gay && MA[u.idGoc].lat?.(tran, u, d); if (q) m.y.chieu = q; } if (!mat && d.mau > 0) MA[d.id]?.gap?.(tran, u, d, m, m.y, chonHuong); if (T && !gia && d.mau > 0 && !(u.x > 100) && (mo || !mat)) m.y = nghiSuong(tran, T, u, m, d, that, m.y, chonHuong); m.y = theoLenh(tran, u, d, m, m.y); if (tran.dia && !mat && !gia && d.mau > 0 && !(u.x > 100)) dungDia(tran, u, d, m.y, m, chonHuong); if (gia) { m.y.danhKhong = tran.trongTam(u, gia); m.y.ngam = goc(u, gia); } dungDo(tran, u, d, thay, m, m.y); if (!mat) m.timT = 0; else if (!kin && that.tang > 0 && MA[that.id]?.timDau && !u.gay && !m.y.chieu) { m.timT = (m.timT || 0) + 0.1; const p = MA[that.id].timDau(tran, that, m, u); if (p) Object.assign(m.y, chonHuong(tran, u, d, m, { cuLy: 0, toi: p })); } if (mat && !kin && m.matT > 1.2 && !u.gay) Object.assign(m.y, chonHuong(tran, u, d, m, { cuLy: 0, toi: m.bong })); if (tran.doi2 && d.mau > 0 && !u.khach) { const q = T?.nguoi.get(u.ben), di = q?.viec === 'rut' && !mo ? { mx: m.y.mx, mz: m.y.mz } : null; if (mo) doiNguKhuat(tran, u, d, m, m.y, chonHuong); else doiNgu(tran, u, d, m, m.y, chonHuong); if (di && u.viec !== 'cứu bạn') Object.assign(m.y, di); } if (m.y.chieu) m.lech = (rnd() + rnd() - 1) * K.lech * 2; }
    if (tran.lua !== null && tran.lua < 5 && !(u.x > 100) && tran.t - tran.trungCuoi > 4 && !u.gay && d.mau > 0 && tran.biChan(u, d, 0.2)) { const g = goc(u, d) + 1.15, di = d.nguoi || u.ben < d.ben; m.y.mx = di ? Math.sin(g) : 0; m.y.mz = di ? Math.cos(g) : 0; }      // vòng lửa khép rồi mà hai người cứ chạy vòng quanh một gốc cây: một người đứng lại, người kia đi vòng
    if (m.y.chieu && (!u.gay || (u.gay.ten !== m.y.chieu && u.gay.pha !== 'tich')) && dangRa(u).luc > tran.t - 0.12 && !(u.khoaMau > 0.2) && d.mau > 0.12 * d.mauMax) { const c = u.gt.chieu[m.y.chieu]; if (c && !c.luotDi && !c.mienKC && ((c.tung || 0) + (c.tich || 0) * 0.6 > 0.35 || (dangRa(u).gap && tran.t - dangRa(u).tu < 1.2))) delete m.y.chieu; }      // đứng trong vùng nguy mà còn lối ra: ra đã, đừng đứng gồng
    if (m.y.chieu && !u.gay && u.gt.chieu[m.y.chieu]?.luotDi && d.mau > 0.15 * d.mauMax && tran.vat.length && kc(u, d) > 1.5) { const b = vungNguy(tran, u, m, d).filter(v => v.nguyNang >= 1.4); if (b.some(v => kcBai(v, d) < v.nguy && kcBai(v, u) > v.nguy)) delete m.y.chieu; }      // địch đứng trong chỗ sắp nổ của chính nó: đừng lướt vào theo
    if (m.y.danh && dangRa(u).gap && dangRa(u).luc > tran.t - 0.12 && !(u.khoaMau > 0.2) && d.mau > 0.08 * d.mauMax) m.y.danh = false;                     // sét, đá sắp rơi trúng đầu: bỏ nhịp đánh mà chạy
    // hướng ngắm phải mượt nên tính mỗi bước
    if ((u.gay && u.gay.ten !== 'danh') || m.y.chieu) m.y.ngam = m.ngamNhay && m.ngamNhay.het > tran.t && (m.y.chieu === 's3' || u.gay?.ten === 's3') ? m.ngamNhay.g : ngamDon(tran, u, d, m);
    m.y.xa = m.y.xaDat ?? kc(u, d); return m.y;
  }
}

/** Có đang nhầm một ảo ảnh là thật không. Mỗi ảo ảnh chỉ gieo một lần; địch thật vung chiêu trước mắt thì tỉnh ra */
function biLua(tran, u, that, m, K) {
  let gan = null; for (const v of tran.vat) {
    if (!v.ao || (v.u - u.ben) % 2 === 0 || v.het) continue; const q = (m.anh ??= new Map()).get(v.id) || { lua: tran.rnd() < K.lua + (v.nhuThat ? 0.17 : 0), het: tran.t + 1.5 + tran.rnd() * 1.8 }; m.anh.set(v.id, q);
    if (q.lua && !v.lo && that.gay?.c && that.gay.t > 0.12 && tran.thay(u, that)) q.het = Math.min(q.het, tran.t + K.px[0]);
    if (q.lua && !v.lo && tran.t < q.het && kc(u, v) < kc(u, that) + 1.5 && (!gan || kc(u, v) < kc(u, gan))) gan = v;
  } return gan;
}

/** Lối đánh Rình rập: chờ địch tiêu chiêu thủ hoặc chiêu né, hoặc quá 9 giây không có cơ hội */
export const ho = (tran, m) => (m.hoi.s3 || 0) > tran.t + 1 || (m.hoi.p || 0) > tran.t + 1 || tran.t - tran.trungCuoi > 9 || (m.vaoLuc && tran.t - m.vaoLuc < 5);

/** Mệnh lệnh của HLV đè lên ý định của máy */
function theoLenh(tran, u, d, m, y) {
  const L = m.lenh; if (!L || L === 'tatTay' || d.mau <= 0) return y;
  const tich = u.gay?.pha === 'tich';
  if (L === 'rutLui') return { giu: false, huy: tich, ...chonHuong(tran, u, d, m, { cuLy: 11, vong: m.vong }) };
  if (L === 'veGiua') { const O = tran.tamSan(u), X = u.x - O.x, Z = u.z - O.z, l = hyp(X, Z); return l > 0.8 ? { ...y, mx: -X / l, mz: -Z / l } : { ...y, mx: 0, mz: 0 }; }
  if (L === 'dungTB') { if (tran.lienKet(u)) { u.lenh = null; return { ...y, lk: true }; } if (!u.tb || u.hoi.tb > 0) u.lenh = null; return { ...y, tb: true }; }
  const k = L === 'tungCuoi' ? 's4' : LENH_RIENG[u.id].chieu, c = u.gt.chieu[k];
  if (tich && L === 'rieng') return { ...y, giu: u.gay.t < c.tich };
  if (u.gay || !tran.dungDuoc(u, k) || (c.tocDan && tran.biChan(u, d, 0.2))) { if (u.gay?.ten === k || u.hoi[k] > 6) u.lenh = null; return y; }
  return { ...y, chieu: k, giu: !!c.giu, danh: false };
}

/** Phép bổ trợ và trang bị kích hoạt: mỗi món một điều kiện dùng */
function dungDo(tran, u, d, thay, m, y) {
  const L = tran.lienKet(u); if (L?.mayLK(tran, L, u, d)) y.lk = true;
  if (d.mau <= 0 || m.lenh === 'rutLui' && !['tocBien', 'hoiMau', 'laChan'].includes(u.phep?.id)) return; const doB = tran.bans(u).some(b => b.mau < 0.5 * b.mauMax && kc(u, b) < 5);
  const k = kc(u, d), mep = k - d.r, h = goc(u, d), pU = u.mau / u.mauMax, pD = d.mau / d.mauMax, ganh = thay?.c && !m.bo, batTu = d.khoaMau > 0.2, ket = m.khong > 0.22 && u.choang > 0.3;
  const thoat = () => { let t = h + Math.PI, x = -1; for (const g of HUONG) { const c = Math.cos(g - h), l = xaTuong(tran, u, g, 4) * (1 - c); if (l > x) { x = l; t = g; } } return t; };       // hướng vừa thoáng vừa xa địch
  const b = u.bay, sapRot = b && tran.san.vuc && tran.t >= LUAT.raoGiay && m.khong > 0.12 + m.px * 0.3 && !m.bo && (Math.abs(u.x + b.dx * (b.q - b.di)) > tran.bien.w || Math.abs(u.z + b.dz * (b.q - b.di)) > tran.bien.h) && !tran.coTuong({ z: u.z + b.dz * (b.q - b.di) });
  const xa = u.gt.danh.xa, sat = !d.gt.danh.xa;
  const dung = { 
    tocBien: () => b ? sapRot : tran.san.vuc && pU > 0.3 ? false : xa ? (sat && k < 2.6 && pU < 0.6 && (u.hoi.s3 > 0 && u.hoi.p > 0)) || (pU < 0.2 && k < 4) : pD < 0.35 && k > 3.5 && k < 6.5 && pU > pD,
    neo: () => (ganh && ['gio', 'huc'].includes(thay.pha) && k < 3.2) || (b && (sapRot || (!tran.san.vuc && m.khong > 0.05))), hoiMau: () => pU < 0.45, laChan: () => pU < 0.55 && (k < 3 || !!d.gay || tran.dan.some(p => (p.u - u.ben) % 2)),
    thieuDot: () => pD < 0.45 && !batTu, kietSuc: () => k < 5.5 && pU < 0.65 && (!!d.gay || k < 2.5), thanhTay: () => ket, xungLuc: () => mep < 2.8 && (xaTuong(tran, d, h, 3) < 2.8 || (xa && mep < 1.5)),
  }, dungT = {
    dongHoCat: () => pU < 0.25 && !!d.gay, guomTanBao: () => mep < 3.8 && !batTu, daiTenLua: () => !tran.biChan(u, d) && (xa ? k < 3 : k > 2.5) && k < 5, riuLoc: () => mep < 2 && pU < 0.85,
    gangTu: () => mep < 4.8 && (xa ? false : mep > 1.8) && !batTu && !tran.biChan(u, d), loiNguyen: () => pU < 0.6 || doB, dongHoAnHue: () => { const b = yeuNhat(tran, u, 7), p = b.mau / b.mauMax; return p < 0.6 && p > 0.1 && tran.t - b.biDanhLuc < 1; }, tuVaDanLoi: () => (k < 5 && (u.cham.length > 0 || u.troi > 0.3 || (pU < 0.5 && tran.t - u.biDanhLuc < 0.8))) || doB, khanThuyNgan: () => ket, phongThan: () => k < 7.5 && !batTu && (k < 3.5 || pD < 0.7 || !sat),
  };
  for (const o of ['phep', 'phep2']) { const P = u[o] && tran.duocDo(u, o)?.id; if (P && dung[P]?.()) { y[o] = true; if (P === 'tocBien') y.huongDo = b ? Math.atan2(tran.tamSan(u).x - u.x, -u.z) : xa ? thoat() : h; if (o === 'phep') break; } }
  for (const o of ['tb', 'tb2']) { const T = u[o] && tran.duocDo(u, o)?.id; if (T && dungT[T]?.()) { y[o] = true; y.huongDo ??= T === 'phongThan' || (T === 'daiTenLua' && xa) ? thoat() : h; } }
}

/** Ngắm vào chỗ địch sẽ đứng lúc chiêu tới */
function ngamDon(tran, u, d, m) {
  const g = u.gay?.c ? u.gay : { c: u.gt.chieu[m.y.chieu], t: 0 }, c = g.c;
  if (!c) return goc(u, d); if (m.y.ngamDat !== undefined) return m.y.ngamDat;
  if (!c.tocDan && c.kieu !== 'dam' && !c.dai) return goc(u, d);
  const t = (c.tocDan ? kc(u, d) / c.tocDan : 0) + (c.tich ? 0.06 : Math.max(0, c.tung - g.t));
  const K = tran.rieng?.coKeo ? tran.rieng.lech(d, c.tocDan) : null;
  return Math.atan2(d.x + (d.vx + (K ? K.x : 0)) * t - u.x, d.z + (d.vz + (K ? K.z : 0)) * t - u.z) + m.lech;
}

/** Sát thương một chiêu sau khi trừ giáp */
export const uoc = (tran, u, d, k) => tran.stChieu(u, k, d) * 100 / (100 + (u.gt.chieu[k].loai === 'phep' ? d.cs.khang : d.cs.giap)) * (d.gt.noiTai.giam ? 1 - d.gt.noiTai.giam : 1);
/** Địch bất tử và mình đã kịp nhận ra. Trả đúng lúc 0,2 giây cuối. */
export const neBatTu = (d, m) => m.batTu > m.px && d.khoaMau > 0.2;

const that = d => Object.getPrototypeOf(d) === Object.prototype ? d : Object.getPrototypeOf(d);      // d có khi là bóng nhớ lại của địch
/** Chấm điểm 20 hướng đi rồi chọn hướng tốt nhất; đã chọn thì giữ ít nhất 0,4 giây. */
export function chonHuong(tran, u, d, m, { cuLy, vong = 0, tranhDuong = false, tranhNon = 0, toi = null, lao = false, daVach = false }) {
  const trong = m.loi === 'sanMep' ? 0.22 : tran.san.vuc ? MEP.giua : 0;
  const bui = tran.san.bui && kc(u, d) > 3 ? (m.loi === 'rinhRap' || u.mau < 0.4 * u.mauMax ? 0.5 : 0.12) : 0, ban = tran.bans(u), gian = tran.nao?.[u.phe]?.gianMin || 1.8, khac = ban.length || tran.doi2 ? tran.dichs(u).filter(e => e !== that(d)) : [], xaBan = u.gt.danh.xa;
  const coi = tran.cois.length ? tran.coiTai(u) : null, ox = coi ? coi.x : 0, oz = coi ? coi.z : 0, B = tran.sapVo || tran.bien, W = coi ? coi.nua : B.w, H = coi ? coi.nua : B.h, vuc = u.vq || coi ? null : tran.san.vuc, dayDuoc = vuc && ((m.hoi.s3 || 0) < tran.t + 0.5 || (m.hoi.p || 0) < tran.t + 0.5 || tran.dan.some(p => p.day)), xa = goc(d, u), k0 = kc(u, d);
  const da = tran.da.filter(o => o.t > 0.3 && kc(o, u) < 3.2), R = tran.lua === null || coi || (u.vq && !u.vq.cot) ? 999 : tran.lua - 0.9;
  const sg = tran.song && !coi && tran.song.t > 0.3 ? tran.song : null, ds = sg ? tran.san.song.rong / 2 + 0.6 : 0, bai = vungNguy(tran, u, m), nguyDa = da.some(o => kc(o, u) < o.r + 0.5) || bai.some(v => kcBai(v, u) < v.nguy + (v.nguyNang < 0.6 ? 0.5 : 0.3)) || (sg && Math.abs(u.z - sg.z) < ds), nguyLua = hyp(u.x, u.z) > R;
  // đang đứng trong vùng nguy thì ra bằng lối gần nhất; không thì xem đường tới chỗ muốn đến có bị chắn không
  const T = coi || u.vq ? null : tran.tri?.[u.phe], lung = (tran.doi2 || !xaBan || u.mau > 0.35 * u.mauMax) && !lao && !tranhDuong, ra = bai.some(v => (v.nguyNang ?? 1) >= 0.6 && kcBai(v, u) < v.nguy + 0.2) || da.some(o => kc(o, u) < o.r + 0.3) ? loiRa(tran, u, bai, da, R, toi || d) : null;
  if (ra) { toi = ra; const q = dangRa(u); if (!(q.luc > tran.t - 0.3)) q.tu = tran.t; q.luc = tran.t; q.gap = da.length > 0 || bai.some(v => v.nguyNang >= 1.4 && kcBai(v, u) < v.nguy + 0.2); }
  else if (T && !daVach) { const e = toi || (cuLy < k0 - 0.4 || (xaBan && lung && k0 < cuLy + 4 && tran.biChan(u, d, 0.1)) ? d : null), v = e && reVong(tran, u, e, m, bai); if (v) toi = v; }
  else if (!T && tran.san.tuong && !u.vq && cuLy < k0 + 0.6 && !tranhDuong) { const e = toi || d, thap = !!toi || k0 > cuLy + 0.5, v = (thap || !xaBan || tran.biChan(u, d, 0.1)) && vongTuong(tran, u, e, thap); if (v) toi = v; }                     // sân không sương: tường dài chắn đường thì vòng qua đầu tường
  const chay = T && !toi && (vong || cuLy > k0 + 0.8);
  let tot = null, diem = (toi ? kc(u, toi) < 0.3 : Math.abs(k0 - cuLy) < 0.25) && !vong && !tranhDuong && !nguyDa && !nguyLua ? -0.15 : -1e9;
  for (const h0 of HUONG) {
    const h = u.ben % 2 ? h0 + Math.PI : h0;                                     // hai phe xét hướng đối xứng qua tâm sân, để điểm bằng nhau thì không bên nào được lợi
    const p = { r: u.r, ben: u.ben, vq: u.vq || null, x: 0, z: 0 }; let s = -diThu(tran, u, h, p) * MD.matBuoc;
    if (chay) s -= (MD.thoang - thoang(T, u, h)) * MD.thoangNang;                  // đang lùi hoặc thả diều: đừng lùi vào ngõ cụt
    s -= toi ? kc(p, toi) * (ra ? 2.4 : 1.1) : Math.abs(kc(p, d) - cuLy) * 1.1;
    if (vuc) {                                                                   // giữ khoảng cách với mép lớn hơn quãng đẩy của địch, trừ khi địch hết chiêu đẩy
      const K = tran.rieng?.coKeo ? tran.rieng.keo(p) : null, px = K ? p.x + K.x * 0.8 : p.x, pz = K ? p.z + K.z * 0.8 : p.z, l = vuc === 'nua' ? Math.min(H - pz, pz > 0 ? W - Math.abs(px) : 99) : vuc === 'doc' ? H - Math.abs(pz) : Math.min(W - Math.abs(px), H - Math.abs(pz)), can = tran.lap.length && tran.trenLap({ x: p.x, z: p.z, phe: u.phe }, 0.6) ? 0 : Math.min(dayDuoc ? MEP.giu : MEP.sat, H * 0.45); if (l < can) s -= (can - l) * MEP.nang; if (l < 0.35 && can) s -= 2 + (0.35 - l) * 6;
    }
    if (tran.may.length && !u.vq && !coi) {
      for (const q of tran.may) if (!q.hoi && kc(p, q) < 1.3) s -= vong && kc(u, d) < MEP.maySo ? -MEP.mayVao : MEP.mayNe;        // bệ mây: bị dí thì nhảy vào, không thì tránh
    }
    if (tran.ho.length && !u.vq && !coi) for (const q of tran.ho) if (q.mo) { const l = kc(p, q) - q.r, can = dayDuoc ? MEP.giu : MEP.sat; if (l < can) s -= (can - l) * MEP.nang; if (l < 0.4) s -= 2 + (0.4 - l) * 6; }                       // lỗ thủng trên sàn cũng là vực
    if (vong) {
      const mx = Math.max(0, 2.6 - (W - Math.abs(p.x - ox))), mz = Math.max(0, 2.6 - (H - Math.abs(p.z - oz)));
      s -= mx * 0.5 + mz * 0.5 + mx * mz * 0.9;                                  // tránh tường, càng tránh góc
      s += Math.sin(h - xa) * vong * 0.35;                                       // thả diều theo vòng tròn
      if (tran.biChan(p, d, 0.1)) s -= 0.35;
    }
    if (tranhDuong) {                                                            // né đường tên: đi ngang hoặc nấp cột
      const a = d.g, l = Math.abs((p.x - d.x) * Math.cos(a) - (p.z - d.z) * Math.sin(a));
      if (l < 1.3 && !tran.biChan(d, p, 0)) s -= (1.3 - l) * 3;
    }
    if (!ra) { let to = 0, tong = 0; for (const v of bai) { const l = kcBai(v, p); if (l < v.nguy + 0.6) { const q = (v.nguy + 0.6 - l) * 2.2 * (v.nguyNang || 1); tong += q; if (q > to) to = q; } } s -= to + (tong - to) * 0.25; }      // nhiều vũng chồng nhau: lấy vũng nặng nhất, cộng hết thì các vũng triệt tiêu nhau
    if (!ra) for (const o of da) { const l = kc(p, o); if (l < o.r + 0.6) s -= (o.r + 0.6 - l) * 4; }
    if (sg) { const l = Math.abs(p.z - sg.z); if (l < ds) s -= (ds - l) * 1.6; }                              // sóng sắp quét      // đá sắp rơi
    const ngoaiLua = hyp(p.x, p.z) - R; if (ngoaiLua > 0) s -= 1 + ngoaiLua * 5;                                       // vòng lửa
    if (tranhNon && kc(p, d) < tranhNon) s -= (tranhNon - kc(p, d)) * 2;
    if (bui && tran.san.bui.some(q => !q.lo && kc(q, p) < q.r - 0.2)) s += bui;
    for (const q of ban) { const l = kc(p, q); if (l < gian) s -= (gian - l) * (gian > 1.8 ? 0.45 : 0.8); else if (l > 6.5 && gian > 1.8 && !toi) s -= (l - 6.5) * 0.5; }            // Võ Đài: đừng đứng chụm, cũng đừng lạc nhau
    if (!lao) for (const q of khac) { const l = kc(p, q); if (l < (xaBan ? 3.6 : 2)) s -= ((xaBan ? 3.6 : 2) - l) * (xaBan ? 0.7 : 0.3); }
    if (trong) s -= hyp(p.x - ox, p.z - oz) * trong;                                                        // săn mép: đứng phía trong sân
    if (m.h !== null) s += Math.cos(h - m.h) * 0.3;
    if (s > diem) { diem = s; tot = h; }
  }
  if (m.giuHuong > 0 && m.h !== null && !tranhDuong && !tranhNon && !nguyDa && !nguyLua) tot = m.h;
  else if (tot !== m.h) { m.h = tot; m.giuHuong = 0.4; }
  return tot === null ? {} : { mx: Math.sin(tot), mz: Math.cos(tot) };
}

/** Đang có đường bắn dài nhắm vào mình: kéo căng dây gần xong, hoặc chiêu cuối */
export const duongBan = (g, m) => g && !m.bo && ((g.pha === 'tich' && g.t > 0.7) || (g.c?.ne && g.pha === 'tung') || (g.c?.kieu === 'thantien' && g.pha === 'tung')) ? g : null;

function nghiValerius(tran, u, d, thay, m) {
  const k = kc(u, d), h = goc(u, d), C = u.gt.chieu, y = {}, mep = k - d.r, mauU = u.mau / u.mauMax, mauD = tiMau(d);
  const co = t => tran.daRa(u) && tran.dungDuoc(u, t), ban = duongBan(thay, m), dan = tran.dan.find(p => (p.u - u.ben) % 2 && p.loai === 's4');
  const khien = thay && !m.bo && (thay.pha === 'gio' || thay.pha === 'huc'), truocKhien = khien && Math.abs(lechGoc(h + Math.PI, d.g)) < 1.3;
  if (neBatTu(d, m) && u.khoaMau <= 0) {                                          // địch bất tử: chạy, giữ chiêu mạnh
    if (co('p') && k < 4) y.chieu = 'p';
    return Object.assign(y, chonHuong(tran, u, d, m, { cuLy: 9, vong: m.vong }));
  }
  const batTu = u.khoaMau > 0.15, lao = m.loi === 'laoVao', rinh = m.loi === 'rinhRap' && !ho(tran, m), laoS1 = C.s1.kieu === 'hucLao', laoS3 = C.s3.kieu === 'hucLao', nen = C.p.kieu === 'diaChan';
  if (rinh && k > 2.6 && !u.gay) { if (ban && co('s3') && !laoS3 && ban.t > 0.6) return { chieu: 's3', ...chonHuong(tran, u, d, m, { cuLy: 5 }) }; return chonHuong(tran, u, d, m, { cuLy: 6.8, vong: m.vong, tranhDuong: !!ban }); }
  if (m.loi === 'rinhRap' && !m.vaoLuc) m.vaoLuc = tran.t; if (m.vaoLuc && tran.t - m.vaoLuc > 5) m.vaoLuc = 0;
  if (co('s4') && ((mauU < 0.3 && k < 5.5) || (mauU < 0.36 && k < 2.8) || mauU < 0.16 || (dan && !m.bo && u.mau < u.mauMax * 0.7 && kc(dan, u) < 9) || (thay?.ten === 's4' && !m.bo && thay.pha === 'tung' && thay.t > 0.12 && k < 6 && mauU < 0.75))) y.chieu = 's4';      // bật ngay trước chiêu cuối của địch: chặn được nhiều thì Phản Phán càng đau
  else if (co('s3') && laoS3) { if (mep < 3.6 && !tran.biChan(u, d) && !truocKhien) y.chieu = 's3'; }
  else if (co('s3') && !batTu && !truocKhien) {
    const tuong = xaTuong(tran, d, h, 3);
    if (ban && ((ban.pha === 'tich' && ban.t > 0.85) || (ban.c.kieu === 'thantien' && ban.t > 0.15)) && k < 11) y.chieu = 's3';   // giơ khiên đỡ mũi tên lớn
    else if (k < 2.9 && tuong < C.s3.day) y.chieu = 's3';                        // sau lưng địch là tường: húc
    else if (k < 2.3 && m.cho > (lao ? 1.5 : 5) && !co('s1')) y.chieu = 's3';
    if (y.chieu) m.cho = 0;
  }
  const cot = tran.biChan(u, d), ketS2 = co('s2') && uoc(tran, u, d, 's2') > d.mau;
  if (!y.chieu && !truocKhien && !cot) {
    const cham = d.cham.length > 0 || d.choang > 0.15 || d.gay?.pha === 'tich' || (thay && thay.ten !== 'danh');
    if (ketS2 && mep < 4.7) y.chieu = 's2';
    else if (co('p') && (nen ? mep < 4.2 : mep < 2 || (mep > 2.4 && mep < 7 && !ban))) y.chieu = 'p';     // áp sát
    else if (co('s1') && mep < (laoS1 ? 3.7 : 2.1)) y.chieu = 's1';
    else if (co('s2') && mep < 4.5 && (cham || (mep < 1.6 && u.hoi.danh > 0.3) || mauD < 0.35 || lao)) y.chieu = 's2';
  }
  y.danh = !y.chieu && !truocKhien;
  const lui = m.loi === 'thaDieu' && !batTu && u.hoi.s1 > 0.5 && u.hoi.danh > 0.4 && mauU < 0.7;
  const ne = ban && u.hoi.s3 > 0 && k > 3.5 && !batTu;
  return Object.assign(y, chonHuong(tran, u, d, m, { cuLy: u.gay?.pha === 'gio' ? 1 : lui ? 3.2 : 1.6, tranhDuong: !!ne, tranhNon: truocKhien && !batTu ? 3.6 : 0 }));
}

/** Hướng nhảy chéo khi sau lưng là mép hoặc tường: xa địch nhất mà còn trọn quãng nhảy */
export function thoatChe(tran, u, d, h) {
  let tot = null, x = 2.6;
  for (const a of [1, 1.3, 1.6, 1.9]) for (const s of [-1, 1]) { const g = h + Math.PI + a * s; if (xaTuong(tran, u, g, 4) < 3.6) continue; const l = hyp(u.x + Math.sin(g) * 3.5 - d.x, u.z + Math.cos(g) * 3.5 - d.z); if (l > x) { x = l; tot = g; } }
  return tot;
}

function nghiElara(tran, u, d, thay, m) {
  const rnd = tran.rnd, k = kc(u, d), h = goc(u, d), C = u.gt.chieu, y = {}, mauU = u.mau / u.mauMax, mauD = tiMau(d);
  const khien = thay && (thay.pha === 'gio' || thay.pha === 'huc') && !m.bo;
  const truocKhien = khien && Math.abs(lechGoc(h + Math.PI, d.g)) < 1.3;
  const co = t => tran.daRa(u) && tran.dungDuoc(u, t), lui = xaTuong(tran, u, h + Math.PI, 4), ban = duongBan(thay, m);
  const W = tran.bien.w - Math.abs(u.x), H = tran.bien.h - Math.abs(u.z);
  if (Math.min(W, H) < 1.3 && rnd() < 0.05) m.vong *= -1;
  if (neBatTu(d, m)) {                                                            // địch bất tử: chạy vòng, chỉ dùng chiêu làm chậm và đẩy
    if (u.gay?.pha === 'tich') y.giu = d.khoaMau > 0.4 && k > 2.4;
    else if (co('s3') && k < 3.6 && lui > 1.5) y.chieu = 's3';
    else if (co('p') && k < 3) y.chieu = 'p';
    return Object.assign(y, chonHuong(tran, u, d, m, { cuLy: 9.5, vong: m.vong }));
  }
  const nhin = !tran.biChan(u, d, 0.3), cung = d.choang > 0.3 || (d.bay && k > 2.6), sat = !d.gt.danh.xa;
  if (u.gay?.pha === 'tich') {                                                    // đang kéo dây
    const day = u.gay.t >= C.s2.tich, gap = sat && k < 2.8 && u.gay.t > 0.35;
    y.giu = !(gap || (day && !truocKhien && k < C.s2.dai - 0.5));                                   // kéo đầy thì xuyên tường, khỏi cần đường thoáng
  } else if (!khien) {
    const s4 = co('s4') && nhin && k < 15 && !(m.loi === 'rinhRap' && !ho(tran, m) && mauU > 0.4), giet = s4 && uoc(tran, u, d, 's4') > d.mau;
    if (co('p') && k - d.r < 3 && (k < (m.loi === 'sanMep' ? 1.8 : 2.7) || xaTuong(tran, d, h, 2) < C.p.day)) y.chieu = 'p';
    else if (sat && co('s3') && k < 3 && lui > 1.8) y.chieu = 's3';
    else if (tran.san.vuc && sat && co('s3') && k < 2.6 && thoatChe(tran, u, d, h) !== null) { y.chieu = 's3'; m.ngamNhay = { g: thoatChe(tran, u, d, h) + Math.PI, het: tran.t + 0.3 }; }   // hết đường lùi: nhảy chéo vào trong
    else if (s4 && k > 2.4 && (giet || d.choang > 0.45 || (thay?.pha === 'tich' && thay.t < 0.9) || (mauU < 0.35 && k > 3) || mauU < 0.15 || (k > 8 && mauD < 0.8) || (d.cham.length && k > 4 && mauD < 0.6) || (m.loi === 'laoVao' && k > 3))) y.chieu = 's4';
    else if (co('s2') && (nhin || k > 4) && k < C.s2.dai - 2 && (k > 5 || cung || (d.cham.length && k > 3.2) || (!sat && k > 3))) { y.chieu = 's2'; y.giu = true; }
    else if (co('s1') && nhin && k < C.s1.dai - 0.7 && k > 2 && (u.hoi.danh > 0.25 || k > u.cs.tam)) y.chieu = 's1';
    else if (!sat && co('s3') && nhin && k < 4.4 && lui > 2.5) y.chieu = 's3';
  }
  y.danh = !y.chieu && !truocKhien; if (tran.dangNham(u, d) && sat && !u.gay?.pha?.startsWith('tich')) return Object.assign(y, chonHuong(tran, u, d, m, { cuLy: 9, vong: m.vong, tranhDuong: !!ban, tranhNon: khien ? 4 : 0 }));      // đang nhắm: vừa lùi vừa bắn, xa mấy cũng tới
  return Object.assign(y, chonHuong(tran, u, d, m, { cuLy: (!sat && (u.hoi.s3 <= 0 || u.hoi.p <= 0) ? 3.5 : { laoVao: 4.8, thaDieu: 6.2, rinhRap: ho(tran, m) ? 5.4 : 6.8 }[m.loi] || 5.8) + Math.max(0, u.gt.chiso.tam - 6.2) + (u.n.ungNhan ? 0.4 : 0) - Math.min(2, Math.max(0, tran.t - tran.trungCuoi - 4)), vong: m.vong, tranhDuong: !!ban, tranhNon: khien ? 4 : 0 }));
}
