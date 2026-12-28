// LAZARUS, Trỗi Dậy. Luật theo DOT_17.md mục 1.
// Vong Linh tích cả trận (u.nhoTran.lzVong), đủ 10 / 25 / 45 thì S1 / S2 / S3 đổi dạng. Linh là vật biết đi biết đánh (dongdoi.js). Chiêu cuối gọi hẳn một tướng ra sân (bong.js).
import { DT } from '../data.js';
import { goc, kc, diem, lechGoc, trongVung } from '../toan.js';
import { hetDa, bac, luotQua, trongSan, diemNgam, baoVung, nguyDoan, danDi, nem } from '../chieuchung.js';
import { nghiChung, huongThoat } from '../maychung.js';
import { dongDoi, laoDen } from '../dongdoi.js';
import { that } from '../bong.js';
const MOC = { s1: 10, s2: 25, s3: 45 }, hang = (u, k) => Math.max(0, u.capC[k] - 1), laTuong = d => !!d.nho && !!d.cs && !d.khach;
/** Dạng Vong của ba chiêu: chép đè lên chiêu thường khi đủ mốc */
const VONG = {
  s1: { kieu: 'nghiaDiaLZ', ten: 'Nghĩa Địa', dai: 8, bop: 1.5, troi: 0.7, hat: 0.5, linh: 2 },
  s2: { kieu: 'quanDoanLZ', ten: 'Quân Đoàn' },
  s3: { kieu: 'voHinhLZ', ten: 'Vô Hình Vô Xác' },
};
/** Số Vong Linh đang có, giữ qua các hiệp */
export const vongLZ = u => u.nhoTran?.lzVong || 0;
export const linhLZ = (tr, u) => tr.vat.filter(v => v.loai === 'linhLZ' && v.u === u.ben && !v.het);
const manhL = u => 1 + 0.006 * vongLZ(u), daVong = (u, k) => vongLZ(u) >= MOC[k], KYSI = u => u.gt.chieu.s2.kieu === 'quanDoanLZ';
function doiDang(tr, u, k) { const c = u.gt.chieu[k]; if (c?.kieu === VONG[k].kieu || !['tayMoLZ', 'goiDanLZ', 'doiXacLZ'].includes(c?.kieu)) return; Object.assign(c, VONG[k]); if (k === 's1' && u.n.tayDaiLZ) c.dai += 1; tr?.bao('lzDang', { u: u.ben, o: k }); }
function themVong(tr, u, v) { u.nhoTran.lzVong = vongLZ(u) + v; u.cs.smpt += 0.8 * v; for (const k in MOC) if (daVong(u, k)) doiDang(tr, u, k); tr.bao('lzVong', { u: u.ben, so: vongLZ(u), them: v }); }
/** Mỗi lần bấm chiêu tối đa một Vong Linh. g là chỗ nhớ của lần bấm ấy */
const anVong = (tr, u, g, d, v = 1) => { if (g.lzV || !laTuong(d)) return; g.lzV = true; themVong(tr, u, v); };
const matLinh = (t, v) => { const u = t.tuong[v.u]; if (u.mau > 0 && u.n.leVat && kc(u, v) <= 6) t.hoiMau(u, 0.015 * u.mauMax, 'chieu'); };

/** Gọi một linh trồi lên ở p. to: Tướng Xương */
function themLinh(tr, u, p, { to = false } = {}) {
  const ds = linhLZ(tr, u), tran = u.n.dongDuc ? 5 : 4; if (!to && ds.length >= tran) { const cu = ds.find(v => !v.to) || ds[0]; cu.het = 'tat'; }
  const ky = !to && KYSI(u), so = to ? 5 : 1, mau = (160 + 22 * u.cap) * manhL(u) * (ky ? 1.4 : 1) * (u.n.xuongCung ? 1.25 : 1) * so;
  const v = dongDoi(tr, u, { loai: 'linhLZ', x: p.x, z: p.z, r: to ? 0.7 : 0.4, mau, giap: 10 + 2 * u.cap, tam: to ? 1.3 : 0.7, toc: () => to ? 3.3 : ky ? 4.2 : 3.7, nhip: () => 1, da: 0.2, ky, to, song: 10 + (u.n.moLanh && !tr.doi2 ? 2 : 0), te: tr.t + (to ? 0.6 : 0.35), deDay: true,
    truoc(t, w) { if (w.noLuc === undefined) return false; if (t.t >= w.noLuc) { delete w.noLuc; w.khiNo(t, w); } return true; },
    danh(t, w, d) {
      const st = (8 + 1.5 * u.cap + 0.08 * u.cs.smpt) * manhL(u) * so, g = goc(w, d), ds = to ? t.dichs(u).filter(e => !(e.vang > 0) && kc(e, w) - e.r <= 2 && Math.abs(lechGoc(goc(w, e), g)) < 1.5) : [d]; t.bao('lzVung', { u: u.ben, id: w.id, x: w.x, z: w.z, huong: g, to, ky });
      for (const e of ds) { if (!t.satThuong(u, e, st, 'phep', { chieu: 'linh', huong: g })) continue; e.nho.lzBi = { u: u.ben, t: t.t + 1.3 }; if (ky) { const K = e.nho.lzKy ??= { n: 0, het: 0 }; K.n = K.het > t.t ? Math.min(5, K.n + 1) : 1; K.het = t.t + 4; t.giamThu(e, 'lzKy', 0, 0.04 * K.n, 4); } }
    },
    vo(t, w, vi) { if (vi !== 'rot') matLinh(t, w); }, tan: matLinh,
  });
  tr.bao('lzMoc', { u: u.ben, id: v.id, x: v.x, z: v.z, ky, to }); const d = tr.dich(u); if (ky && d.mau > 0) { const h = goc(v, d), q = trongSan(tr, diem(v, h, 3)); v.g = h; if (kc(v, d) > 1.6) laoDen(tr, v, () => q, 9, {}); } return v;
}
/** Một linh nổ tung tại chỗ. dem: ai đã chịu mấy con; giu: nổ xong vẫn còn */
function noLinh(tr, u, v, g, ten, r, { dem = null, giu = false, cham = 0 } = {}) {
  const st = tr.stChieu(u, ten); tr.bao('lzNo', { u: u.ben, id: v.id, x: v.x, z: v.z, r: v.to ? r * 1.4 : r, to: v.to, giu });
  for (const d of tr.quetTrung(u, { x: v.x, z: v.z, r: v.to ? r * 1.4 : r }, st, { quaCot: true }) || []) {
    const da = dem?.[d.ben] || 0, he = dem ? Math.min(v.to ? 3 : 1, 3 - da) : 1; if (he <= 0) continue; if (dem) dem[d.ben] = da + he;
    if (tr.satThuong(u, d, st * he, 'phep', { chieu: ten, huong: goc(v, d) })) { if (cham) tr.lamCham(d, cham, 1); anVong(tr, u, g, d); }
  }
  if (giu) { v.viec = null; v.mau = Math.max(v.mau, 0.3 * v.mauMax); } else { v.het = 'no'; matLinh(tr, v); }
}
const KEO_TAY = 0.3;
/** Một đường tay xương trồi lên dần từ gần ra xa */
function duongTay(tr, u, g, h, dem) {
  const c = { ...g.c }, st = tr.stChieu(u, 's1'), H = { x: u.x, z: u.z, g: h, rong: c.rong }, da = new Set(), chay = 0.24; tr.quetTrung(u, { ...H, dai: c.dai }, st, { quaCot: true });
  nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(h) * c.dai, u.z + Math.cos(h) * c.dai], c.rong + 0.35, chay, 1.4); const cuoi = diem(H, h, c.dai - (c.bop || 0) * 0.6);
  tr.themVat({ loai: 'tayMoLZ', u: u.ben, x: H.x, z: H.z, g: h, dai: c.dai, rong: c.rong, bop: c.bop || 0, song: c.bop ? chay + 0.75 : chay + 0.05, dat: false, buoc(t, v) {
    const q = Math.min(1, v.t / chay); for (const d of t.dichs(u)) { if (da.has(d) || d.vang > 0 || !trongVung({ ...H, dai: 0.3 + c.dai * q }, d)) continue; da.add(d); trungTay(t, u, g, d, st * (dem.has(d.ben) ? 0.4 : 1), h, !dem.has(d.ben)); dem.add(d.ben); }
    if (c.bop && !v.bopXong && v.t >= chay + 0.16) { v.bopXong = true; const giua = diem(H, h, c.dai * 0.5); t.bao('lzBop', { u: u.ben, x: cuoi.x, z: cuoi.z, r: c.bop, x1: giua.x, z1: giua.z, giay: KEO_TAY }); for (const d of t.dichs(u)) if (!(d.vang > 0) && kc(d, cuoi) <= c.bop + d.r * 0.5 && t.satThuong(u, d, st * 0.4, 'phep', { chieu: 's1', huong: goc(cuoi, d) })) { const q = kc(d, giua); if (d.mau > 0 && q > 0.2) nem(t, u, d, goc(d, giua), Math.min(4.5, q), { giay: KEO_TAY }); t.troiChan(d, KEO_TAY + c.troi); anVong(t, u, g, d); } }      // bàn tay khổng lồ tóm người cuối đường, lôi về giữa đường
  } });
}
function trungTay(tr, u, g, d, st, h, dau) {
  if (!tr.satThuong(u, d, st, 'phep', { chieu: 's1', huong: h })) return; tr.lamCham(d, g.c.cham, 1); if (!dau) return; anVong(tr, u, g, d, u.n.thuHoach && d.mau < 0.35 * d.mauMax ? 2 : 1);
  if (g.c.hat) tr.hatTung(d, g.c.hat); tr.troiChan(d, g.c.hat ? g.c.hat + 0.3 : g.c.troi);                                       // nắm đấm xương thoi lên từ đất (dạng Vong), hoặc tay xương giữ chân
  if (laTuong(d) && !g.lzMoc) { g.lzMoc = true; if (u.n.kheUoc) tr.hoiMau(u, 0.04 * (u.mauMax - u.mau), 'chieu'); for (let i = 0; i < (g.c.linh || 1); i++) themLinh(tr, u, diem(d, h + Math.PI + (i ? -1.3 : 1.3), 1.1)); }
}
/** Xác, hoặc địch còn sống, mà Trỗi Dậy sẽ nhắm vào. Trả về { loai: 'dich' | 'ban' | 'song', x, z, d, v } */
function chonMo(tr, u, y, xa) {
  const c = u.gt.chieu.s4, ds = []; for (const v of tr.vat) if (v.loai === 'xacLZ' && v.u === u.ben && !v.het && kc(u, v) <= c.xa + 0.5) { const d = tr.tuong[v.cua]; if (!d.guc) continue; ds.push({ loai: d.phe === u.phe ? 'ban' : 'dich', x: v.x, z: v.z, d, v }); }
  for (const d of tr.dichs(u)) if (laTuong(d) && !(d.vang > 0) && kc(u, d) - d.r <= c.xa) ds.push({ loai: 'song', x: d.x, z: d.z, d }); if (!ds.length) return null;
  if (y.keo === false) return ds.sort((a, b) => TT[a.loai] - TT[b.loai])[0]; const p = diem(u, u.g, xa); return ds.sort((a, b) => kc(a, p) + TT[a.loai] * 0.5 - kc(b, p) - TT[b.loai] * 0.5)[0];
}
const TT = { dich: 0, ban: 1, song: 2 };
function troiDay(tr, u, M) {
  const c = u.gt.chieu.s4, i = hang(u, 's4'), d = M.d, them = u.n.doiQuan ? 4 : 0; if (M.v) M.v.het = 'day';
  if (M.loai === 'ban') { d.x = M.x; d.z = M.z; tr.tanHonDay(d, u, c.tanHon[i], 10); tr.nhich(d, 0, 0); }
  else if (M.loai === 'dich') tr.goiBong(u, { id: d.idGoc, cap: d.cap, do: d.do, nhanh: Object.keys(d.n).filter(k => !d.do.includes(k) && !d.loiNC.includes(k)), phai: d.phai, nhoTran: { ...d.nhoTran }, x: M.x, z: M.z, giay: 12 + them, loai: 'no', sua(b) { b.mauMax = b.mau = Math.round(c.noLe[i] * d.mauMax); } });
  else {
    const q = trongSan(tr, diem(d, goc(u, d), 1.5)), st = tr.stChieu(u, 's4'); tr.bao('lzMo', { u: u.ben, x: q.x, z: q.z, r: 2 });
    for (const e of tr.quetTrung(u, { x: q.x, z: q.z, r: 2 }, st, { quaCot: true }) || []) if (tr.satThuong(u, e, st, 'phep', { chieu: 's4', huong: goc(q, e), cuoi: true }) && e.mau > 0) danDi(tr, u, e, 0.8, () => q, { nguoc: true, toc: 0.9 });
    if (d.mau > 0) tr.goiBong(u, { id: d.idGoc, cap: d.cap, phai: d.phai, x: q.x, z: q.z, g: goc(q, d), giay: 10 + them, loai: 'anh', st: c.anh[i], du: true, sua(b) { Object.assign(b.cs, d.cs); b.cs.tocChay *= 0.9; b.mauMax = b.mau = Math.round(c.anh[i] * d.mauMax); b.capC = { ...b.capC, s1: Math.max(1, d.capC.s1), s2: 0, s3: 0 }; } });
  }
  for (const v of linhLZ(tr, u)) { v.mau = v.mauMax; v.song += 6; } if (u.n.doiQuan) u.hoi.s4 *= 0.6; tr.bao('lzTroi', { u: u.ben, d: d.ben, loai: M.loai, x: M.x, z: M.z });
}
/** Gọi linh ở khoảng giữa mình và địch để chúng chen vào */
const giuaD = o => Math.min(5, Math.max(1.2, o.k - 1));

const LZ = {
  id: 'lazarus',
  tap: [{ ten: 'Thêm 10 Vong Linh', hinh: '👻', lam: (tr, u) => themVong(tr, u, 10) }, { ten: 'Gọi đủ đàn linh', hinh: '💀', lam: (tr, u) => { while (linhLZ(tr, u).length < (u.n.dongDuc ? 5 : 4)) { const i = linhLZ(tr, u).length; themLinh(tr, u, diem(u, u.g + (i - 1.5) * 0.7, 1.8)); } } }],
  so: {
    ten: 'Lazarus', mau: 0x5fd08a, mauChu: '#8ff0b4',
    chiso: { mau: [1400, 162], smvl: [52, 2.8], giap: [24, 3.7], khang: [30, 1.5], tocDanh: [0.64, 1.7], tocChay: 3.35, tam: 5.2, mana: [420, 48] },
    danh: { tung: 0.26, thu: 0.26, xa: true, tocDan: 12 }, noiTai: { ten: 'Vong Linh' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'tayMoLZ', ten: 'Tay Mộ', phim: 'Q', loai: 'phep', hoi: bac(7, 5), mana: 40, tung: 0.35, dai: 7, rong: 0.5, st: bac(60, 180), smpt: 0.6, cham: 0.25, troi: 0.6, thu: 0.16 },
      s2: { kieu: 'goiDanLZ', ten: 'Gọi Đàn', phim: 'E', loai: 'phep', hoi: bac(13, 9), mana: 55, tung: 0.3, xa: 5, vungXa: 1, so: 2, st: bac(45, 115), smpt: 0.28, thu: 0.12, di: 0.4 },
      s3: { kieu: 'doiXacLZ', ten: 'Đổi Xác', phim: 'F', loai: 'phep', luotDi: true, hoi: bac(16, 12), mana: 45, tung: 0.08, xa: 7, vungXa: 1.5, troiD: 3, no: 0.5, st: bac(50, 150), smpt: 0.4, giap: bac(60, 160), giapPT: 0.35, thu: 0.08 },
      s4: { kieu: 'troiDayLZ', ten: 'Trỗi Dậy', phim: 'R', loai: 'phep', hoi: [110, 95, 80], mana: 100, tung: 0.6, xa: 8, vungXa: 2, st: [250, 375, 500], smpt: 0.8, noLe: [0.6, 0.75, 0.9], tanHon: [0.5, 0.6, 0.7], anh: [0.4, 0.5, 0.6], thu: 0.3 },
    },
  },
  tn(u) { return [{ chu: String(vongLZ(u)), mau: '#2f7a4e' }]; },
  duoc(tr, u, k) { return !(u.nho.lzTro > tr.t) && (k !== 's4' || !!chonMo(tr, u, { keo: false }, 0)); },
  duocDanh: (tr, u) => !(u.nho.lzTro > tr.t),
  dau(u) { Object.assign(u.nho, { lzHien: false, lzTro: 0, lzXac: {}, lzHa: {}, lzNiem: false, lzGop: 0, lzMau: 0 }); u.cs.smpt += 0.8 * vongLZ(u); if (u.n.tayDaiLZ) u.gt.chieu.s1.dai += 1; for (const k in MOC) if (daVong(u, k)) doiDang(null, u, k); },
  /** Đang là đống tro: không làm gì được. Nhớ luôn lần bấm này có kéo nút hay chỉ chạm (điện thoại) */
  ep(tr, u, y) { if (y.chieu) u.nho.lzKeo = y.keo; return u.nho.lzTro > tr.t ? {} : null; },
  /** Giết được Tử Ảnh thì Lazarus mất 5% máu */
  bongChet(tr, u) { if (u.mau > 1) tr.satThuong(null, u, Math.min(0.05 * u.mauMax, u.mau - 1), 'chuan', { chieu: 'mon' }); },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (n.lzHien === undefined) return;
      if (n.lzTro && tr.t >= n.lzTro) { n.lzTro = 0; u.mau = Math.max(u.mau, n.lzMau * u.mauMax); u.vang = 0; u.mienST = 0.15; tr.bao('lzDay', { u: u.ben, x: u.x, z: u.z }); }
      if (n.lzNiem && u.gay?.c?.kieu !== 'troiDayLZ') { n.lzNiem = false; u.hoi.s4 *= 0.5; }
      if (u.lai.s2?.c.kieu === 'noLinhLZ' && !u.gay && !linhLZ(tr, u).length) delete u.lai.s2;
      for (const d of tr.tuong) if (that(d) && d !== u) {
        if (d.mau > 0) { n.lzHa[d.ben] = false; continue; }
        if (d.phe !== u.phe && !n.lzHa[d.ben]) { n.lzHa[d.ben] = true; if (tr.gop(d, u.ben)) themVong(tr, u, 5); }
        if (tr.doi2 && d.guc && !d.rot && n.lzXac[d.ben] !== d.gucLuc) { n.lzXac[d.ben] = d.gucLuc; const con = (u.n.moLanh ? 12 : 8) - (tr.t - d.gucLuc); if (con > 0.5 && tr.cungCoi(u, d)) tr.themVat({ loai: 'xacLZ', u: u.ben, cua: d.ben, x: d.x, z: d.z, r: 0.5, song: con, dat: false, buoc(t, v) { if (t.tuong[v.cua].mau > 0) v.het = 'day'; } }); }
      }
      if (u.n.tuongXuongLZ) { const ds = linhLZ(tr, u).filter(v => !v.to && v.noLuc === undefined && v.viec?.ten !== 'lao'); if (ds.length >= 4 && !linhLZ(tr, u).some(v => v.to)) { if ((n.lzGop += DT) >= 3) { n.lzGop = 0; const p = { x: ds.reduce((s, v) => s + v.x, 0) / ds.length, z: ds.reduce((s, v) => s + v.z, 0) / ds.length }; for (const v of ds.slice(0, 4)) v.het = 'gop'; themLinh(tr, u, p, { to: true }); tr.bao('lzGop', { u: u.ben, x: p.x, z: p.z }); } } else n.lzGop = 0; }
    },
    /** Chưa Tới Lượt Ta: hiến hết linh để đứng dậy, một lần mỗi hiệp */
    chet(tr, u) {
      const n = u.nho; if (n.lzHien !== false || u.khach) return false; const L = linhLZ(tr, u); if (!L.some(v => kc(v, u) <= 8)) return false;
      n.lzHien = true; const moi = u.n.haiLanChon ? 0.1 : 0.07, so = L.reduce((s, v) => s + (v.to ? 4 : 1), 0); n.lzMau = Math.min(u.n.haiLanChon ? 0.4 : 0.28, moi * so); n.lzTro = tr.t + 1.2; tr.bao('lzTro', { u: u.ben, x: u.x, z: u.z, giay: 1.2, ds: L.map(v => [v.x, v.z]) });
      for (const v of L) v.het = 'hien'; tr.ngat(u, 'tro'); u.gay = u.bay = null; u.xuyen = false; u.vang = 1.2; u.mienST = 1.25; u.dots = {}; u.cham = []; u.choang = u.troi = u.cam = u.mu = 0; u.lai = {}; return true;
    },
  },
  kieu: {
    tayMoLZ(tr, u, g) {
      if (!g.bao) { g.bao = true; const c = g.c; nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(u.g) * c.dai, u.z + Math.cos(u.g) * c.dai], c.rong + 0.35, c.tung, 1.4); tr.bao('lzGo', { u: u.ben, x: u.x, z: u.z, huong: u.g, giay: c.tung }); }
      if (!hetDa(g)) return; const dem = new Set(); for (const l of u.n.bienTay ? [0, 0.38, -0.38] : [0]) duongTay(tr, u, g, u.g + l, dem); tr.thuChieu(u, g);
    },
    nghiaDiaLZ(tr, u, g, y, d) { LZ.kieu.tayMoLZ(tr, u, g, y, d); },
    goiDanLZ(tr, u, g) {
      if (!hetDa(g)) return; const p = diemNgam(tr, u, g), h = goc(u, p); for (let i = 0; i < g.c.so; i++) themLinh(tr, u, diem(p, h + (i ? -1.57 : 1.57), 0.65)); tr.bao('lzGoi', { u: u.ben, x: p.x, z: p.z });
      tr.moLai(u, 's2', 8, { kieu: 'noLinhLZ', ten: 'Đàn Nổ', tung: 0.12, thu: 0.1, xa: 9, vungXa: 1.2, di: 0.6, loai: 'phep' }); tr.thuChieu(u, g);
    },
    quanDoanLZ(tr, u, g, y, d) { LZ.kieu.goiDanLZ(tr, u, g, y, d); },
    noLinhLZ(tr, u, g) {
      if (!hetDa(g)) return; const p = diemNgam(tr, u, g), L = linhLZ(tr, u).filter(v => v.noLuc === undefined), dem = {}, toc = u.n.menhLenh ? 20 : 10, o = { dem, cham: u.n.menhLenh ? 0.3 : 0 }, N = {}, giu = KYSI(u) ? L.slice().sort((a, b) => b.mau - a.mau)[0] : null; if (L.length) baoVung(tr, u, p, 1.4, Math.min(0.9, Math.max(...L.map(v => kc(v, p))) / toc), 1.3);
      L.forEach((v, i) => { delete v.te; v.song = Math.max(v.song, v.t + 1.6); const q = diem(p, i * 2.1, L.length > 1 ? 0.35 : 0); laoDen(tr, v, () => q, toc, { lau: 1.2, xong: (t, w) => noLinh(t, u, w, N, 's2', 1.2, { ...o, giu: v === giu }) }); }); tr.bao('lzLao', { u: u.ben, x: p.x, z: p.z, so: L.length }); tr.thuChieu(u, g);
    },
    doiXacLZ(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) {
        const p = diem(u, u.g, g.xa), ds = linhLZ(tr, u).filter(v => kc(u, v) <= c.xa + 0.3 && v.noLuc === undefined && !tr.ngoai(v)), v = (u.nho.lzKeo === false ? ds.sort((a, b) => kc(b, d) - kc(a, d)) : ds.sort((a, b) => kc(a, p) - kc(b, p)))[0];
        const cu = { x: u.x, z: u.z }, vong = c.kieu === 'voHinhLZ'; if (vong) tr.taoKhien(u, c.giap[hang(u, 's3')] + c.giapPT * u.cs.smpt, 3);
        if (v) { const N = {}; u.x = u.x0 = v.x; u.z = u.z0 = v.z; tr.nhich(u, 0, 0); v.x = v.x0 = cu.x; v.z = v.z0 = cu.z; v.viec = null; v.cao = 0; v.song = Math.max(v.song, v.t + c.no + 0.2); v.noLuc = tr.t + c.no; v.khiNo = (t, w) => noLinh(t, u, w, N, 's3', c.vungXa, { giu: vong }); baoVung(tr, u, cu, c.vungXa, c.no, 1.2); tr.bao('lzDoi', { u: u.ben, id: v.id, x: cu.x, z: cu.z, x1: u.x, z1: u.z, r: c.vungXa, giay: c.no, vong }); u.hoi.danh = Math.min(u.hoi.danh, 0.1); return tr.thuChieu(u, g); }
        g.pha = 'lao'; g.t = 0; tr.bao('lzTroiD', { u: u.ben, x: u.x, z: u.z, huong: u.g });
      }
      if (g.pha === 'lao' && luotQua(tr, u, g, { dai: c.troiD, toc: 13, rong: 0.1 })) tr.thuChieu(u, g);
    },
    voHinhLZ(tr, u, g, y, d) { LZ.kieu.doiXacLZ(tr, u, g, y, d); },
    troiDayLZ(tr, u, g) {
      const n = u.nho; if (!g.muc0) { g.muc0 = chonMo(tr, u, { keo: n.lzKeo }, g.xa); if (!g.muc0) { u.hoi.s4 = 1; u.mana = Math.min(u.manaMax, u.mana + g.c.mana); return tr.thuChieu(u, g); } n.lzNiem = true; tr.bao('lzNiem', { u: u.ben, d: g.muc0.d.ben, loai: g.muc0.loai, x: g.muc0.x, z: g.muc0.z, giay: g.c.tung }); }
      const M = g.muc0; if (M.loai === 'song' && M.d.mau > 0) { M.x = M.d.x; M.z = M.d.z; } if (kc(u, M) > 0.2) u.g = goc(u, M); if (!hetDa(g)) return; n.lzNiem = false;
      if (M.v ? M.v.het || M.d.mau > 0 : M.d.mau <= 0 || M.d.vang > 0) { u.hoi.s4 *= 0.5; tr.bao('lzHut', { u: u.ben }); } else troiDay(tr, u, M); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'tayDaiLZ', ten: 'Tay Dài', mota: 'Tay Mộ dài thêm 1 đv' }, { id: 'xuongCung', ten: 'Xương Cứng', mota: 'Linh +25% máu' }, { id: 'moLanh', ten: 'Mộ Chưa Lạnh', mota: 'Linh sống thêm 2s', motaVD: 'Xác nằm lại 12s thay vì 8s' }],
    6: [{ id: 'kheUoc', ten: 'Khế Ước Máu', mota: 'Tay Mộ trúng tướng thì hồi 4% máu đã mất' }, { id: 'dongDuc', ten: 'Đông Đúc', mota: 'Gọi được tối đa 5 linh' }, { id: 'leVat', ten: 'Lễ Vật', mota: 'Linh chết trong 6 đv thì hồi 1.5% máu tối đa' }],
    9: [{ id: 'thuHoach', ten: 'Thu Hoạch', mota: 'Tay Mộ trúng địch dưới 35% máu cho 2 Vong Linh' }, { id: 'menhLenh', ten: 'Mệnh Lệnh', mota: 'Lúc lao vào nổ, linh nhanh gấp đôi và làm chậm địch 30%' }, { id: 'haiLanChon', ten: 'Hai Lần Chôn', mota: 'Hiến linh hồi 10% máu mỗi con thay vì 7%, tối đa 40%' }],
    12: [{ id: 'bienTay', ten: 'Biển Tay', mota: 'Tay Mộ trồi ba đường hình quạt, đường thứ hai lên cùng một người chỉ 40%' }, { id: 'tuongXuongLZ', ten: 'Tướng Xương', mota: '4 linh cùng tồn tại đủ 3s thì nhập thành một Tướng Xương: máu và sát thương bằng 5 con, đòn quét 2 đv' }, { id: 'doiQuan', ten: 'Đội Quân Của Kẻ Chết', mota: 'Trỗi Dậy thành công thì giảm 40% hồi chiêu; Tử Ảnh kéo dài thêm 4s', motaVD: 'Trỗi Dậy thành công thì giảm 40% hồi chiêu; Nô Lệ và Tử Ảnh kéo dài thêm 4s' }],
  },
  lenh: { ten: 'Trỗi dậy!', hinh: '⚰️', chieu: 's4', mota: 'Gọi xác đứng lên, hoặc gọi Tử Ảnh của địch' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1, 2], 6: [0, 1, 2], 9: [0, 1, 2], 12: [0, 1, 2] } },
  /** Gặp Lazarus: sắp giết được mà nó còn linh để hiến thì dọn linh trước */
  gap(tran, u, d, m, y) {
    if (d.nho.lzHien !== false || d.mau > 0.16 * d.mauMax || u.gay) return; const L = linhLZ(tran, d).filter(v => kc(v, d) < 8); if (!L.length || L.length > 2) return; const v = L.sort((a, b) => kc(u, a) - kc(u, b))[0];
    if (kc(u, v) - v.r <= u.cs.tam && v.mau < 3.2 * u.cs.smvl) { y.danh = false; y.danhKhong = true; y.ngam = goc(u, v); }
  },
  nghi: nghiChung({
    cuLy: o => (o.sat ? 5.6 : 5) - (o.u.hoi.s1 > 2 && linhLZ(o.tran, o.u).length > 1 ? 0.5 : 0), vong: true,
    toi(o) { const { u, d, tran, k } = o; if (u.gay || o.sat || k > 7) return null; if (tran.san.vuc && Math.min(tran.bien.w - Math.abs(u.x), tran.bien.h - Math.abs(u.z)) < 1.6) return diem(u, goc(u, { x: 0, z: 0 }), 2.5); return null; },
    chon(o) {
      const { u, d, k, mep, co, lai, tran, mauU, mauD, m } = o, n = u.nho, c = u.gt.chieu, L = linhLZ(tran, u), giu = mauU < 0.25 && n.lzHien === false && !KYSI(u);
      if (co('s4')) {
        if (tran.doi2) {
          const X = tran.vat.filter(v => v.loai === 'xacLZ' && v.u === u.ben && !v.het && kc(u, v) <= 8), xd = X.filter(v => tran.tuong[v.cua].phe !== u.phe).sort((a, b) => tran.tuong[b.cua].gayRa - tran.tuong[a.cua].gayRa)[0], xb = X.find(v => tran.tuong[v.cua].phe === u.phe && mauU > 0.4 && tran.dichs(u).some(e => e.mau < 0.5 * e.mauMax)), v = xd || xb;
          if (v) { o.y.ngamDat = goc(u, v); o.y.xaDat = kc(u, v); return 's4'; }
        }
        const lao = ['s1', 's2', 's3', 'p'].some(q => d.gt.chieu[q]?.luotDi && (m.hoi[q] || 0) > tran.t + 1), ganVo = tran.tuong.filter(e => e.phe !== u.phe && that(e) && e.mau > 0).length > 1;
        if (mep < 7.4 && !o.batTu && !ganVo && ((mauD < 0.7 && (lao || k < 4)) || mauD < 0.5 || mauU < 0.4)) { o.y.ngamDat = goc(u, d); o.y.xaDat = k; return 's4'; }
      }
      if (co('s3') && L.length && (o.sat || (k < 2.7 && d.gay))) { const v = L.filter(v => kc(u, v) <= 7 && !tran.ngoai(v)).sort((a, b) => kc(b, d) - kc(a, d))[0]; if (v && kc(v, d) > k + 1.5) { o.y.ngamDat = goc(u, v); o.y.xaDat = kc(u, v); return 's3'; } }
      if (co('s3') && !L.length && k < 2.3 && mauU < 0.6) { o.y.ngamDat = huongThoat(tran, u, d, 3); return 's3'; }
      if (lai('s2') && L.length && !giu && !o.batTu) { const gan = L.filter(v => kc(v, d) <= 2 || (v.viec === null && kc(v, d) < 3.2 && d.choang + d.troi > 0.3)).length, sapHet = L.some(v => v.song - v.t < 1.2) || u.lai.s2.t < 0.8; if (gan >= Math.min(2, L.length) && (gan > 1 || o.ketD || sapHet || mauD < 0.35)) { o.y.ngamDat = goc(u, d); o.y.xaDat = k; return 's2'; } }
      if (co('s1') && k < c.s1.dai - 0.3 && !o.batTu && (k < c.s1.dai - 1.2 || d.choang + d.troi > 0.2 || mauD < 0.4)) return 's1';
      if (co('s2') && !lai('s2') && k < 8 && L.length < 3) { o.y.ngamDat = goc(u, d); o.y.xaDat = giuaD(o); return 's2'; }
      return null;
    },
  }),
};
export default LZ;
