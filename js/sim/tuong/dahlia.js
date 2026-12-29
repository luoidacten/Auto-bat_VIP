// DAHLIA, thược dược đen. Luật theo DOT_5.md mục 4 (bản THAY_DOI_2). Đủ năm cánh độc thì câm lặng; rối nào chết cũng nổ và để lại vũng độc.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi } from '../toan.js';
import { hetDa, bac, truot, huongLuot, trongSan } from '../chieuchung.js';
import { diAnh, doiCho, taoAnh, xaMepSan, kepSan } from '../aoanh.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const tang = (d, tr) => d.nho.docD && d.nho.docD.het > tr.t ? d.nho.docD.n : 0;
/** Gắn n cánh độc */
function doc(tr, u, d, n = 1) {
  if (d.mau <= 0 || d.vang > 0) return; const cu = tang(d, tr), D = d.nho.docD = { n: Math.min(5, cu + n), het: tr.t + 5 }; tr.dot(u, d, 'docD', (4 + 0.8 * u.cap + 0.02 * u.cs.smpt) * D.n * (u.n.phanDay ? 1.3 : 1), 5, 'phep'); if (u.n.heoUa) tr.giamHoiMau(d, 0.3, 5); tr.bao('daDoc', { u: u.ben, n: D.n, cu });
  if (D.n >= 5 && cu < 5 && !(d.nho.docNghi > tr.t)) { d.nho.docNghi = tr.t + 8; tr.camLang(d, u.n.khoaMoi ? 1.4 : 1); tr.bao('daNo', { u: u.ben, x: d.x, z: d.z }); }
}
/** Đứng trong vùng độc: mỗi giây 1 cánh, gộp chung mọi vùng */
const vungDoc = (tr, u, v) => { for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && kc(d, v) < v.r + d.r * 0.5) { d.cham.push({ m: 0.15, t: 0.03 }); if (tr.t >= (d.nho.daVung || 0)) { d.nho.daVung = tr.t + 1; doc(tr, u, d, 1); } } };
/** Xác Rối: rối chết kiểu gì cũng nổ 1,8 đv rồi loang ra vũng độc 3 giây */
function xacRoi(tr, u, p) {
  const st = 40 + 8 * u.cap + 0.25 * u.cs.smpt; tr.bao('daRoiNo', { u: u.ben, x: p.x, z: p.z });
  for (const d of tr.quetTrung(u, { x: p.x, z: p.z, r: 1.8 }, st, { quaCot: true }) || []) { const lap = tr.t - (d.nho.daXac ?? -9) < 1; if (!lap) d.nho.daXac = tr.t; tr.satThuong(u, d, st * (lap ? 0.5 : 1), 'phep', { chieu: 'mon', huong: goc(p, d) }); }
  tr.themVat({ loai: 'vungDocD', u: u.ben, x: p.x, z: p.z, r: 1.8, nguy: 1.8, nguyNang: 0.6, song: 3, dat: false, buoc(t, v) { vungDoc(t, u, v); } });
}
const cacRoi = (tr, u) => tr.vat.filter(v => v.loai === 'roiDen' && v.u === u.ben && !v.het), cacThan = (tr, u) => tr.vat.filter(v => v.than && v.u === u.ben && !v.het), moiRoi = (tr, u) => [...cacRoi(tr, u), ...cacThan(tr, u)];
const cuopDuoc = (tr, u) => tr.vat.filter(v => v.mauMax && !v.dia && !v.khongCuop && (v.u - u.ben) % 2 && !v.het && kc(u, v) < u.gt.chieu.s2.tamXa + 0.5);
/** Vật lớn hết 3 giây thì về lại chủ cũ, giữ máu còn lại */
function traLai(tr, g, v) { const chu = tr.tuong[g.u]; if (!chu || chu.mau <= 0 || tr.vat.some(w => w.loai === g.loai && w.u === g.u && !w.het && w.so === g.so && !w.guong)) return; g.het = null; g.x = g.x0 = v.x; g.z = g.z0 = v.z; g.mau = Math.max(1, v.mau); tr.vat.push(g); tr.bao('vatMoi', { u: g.u, id: g.id, loai: g.loai, x: g.x, z: g.z, r: g.r }); tr.bao('daTra', { u: chu.ben, x: g.x, z: g.z }); }
/** Một chạm là nổ (người dùng 30/12/2026): địch đụng vào rối thì rối vỡ ngay, nổ và để lại vũng độc */
function cham1(t, u, v) { if (!t.dichs(u).some(d => d.mau > 0 && !(d.vang > 0) && kc(d, v) < d.r + 0.6)) return false; v.het = 'vo'; xacRoi(t, u, v); return true; }
/** Rối Đen: một máu, trừ vật lớn bị cướp. cuop: vật bị cướp (lao vào đánh gần, giữ máu của nó); không có thì là rối mang hình tướng địch, có 10% chỉ số, biết giữ khoảng cách */
function themRoi(tr, u, p, song, cuop) {
  const ds = cacRoi(tr, u), d0 = tr.dich(u), phan = u.n.chuRap ? 0.18 : 0.1; if (ds.length >= (u.n.chuRap ? 3 : 2)) ds[0].song = ds[0].t; const vong = tr.rnd() < 0.5 ? 1 : -1;
  const r = tr.themVat({ loai: 'roiDen', cua: cuop?.ao ? cuop.cua : d0.idGoc, u: u.ben, x: p.x, z: p.z, g: goc(p, d0), r: 0.45, mauMax: cuop?.lon ? cuop.mauMax : 1, giap: cuop?.lon ? cuop.giap || 0 : 0, song, hoi: 0.4, vx: 0, vz: 0, docLuc: 0,
    buoc(t, v) {
      const d = t.dich(u), k = kc(v, d); v.vx = v.vz = 0; if (d.mau <= 0) return; const h = goc(v, d); v.g = xoayToi(v.g, h, 8 * DT); if (v.lao) { if (k > d.r + 0.5) diAnh(t, v, h, 13); return; } if (v.t < 0.35) return; if (!cuop?.lon && cham1(t, u, v)) return; v.hoi -= DT; const gan = () => { if (t.t >= v.docLuc) { v.docLuc = t.t + 2; doc(t, u, d, 1); } };
      if (cuop) { if (k > 1.5) return diAnh(t, v, v.g, 3.9); if (v.hoi <= 0 && !(d.vang > 0)) { v.hoi = 0.95; v.chem = t.t; t.satThuong(u, d, 0.35 * d.cs.smvl + 0.1 * u.cs.smpt, 'phep', { chieu: 'mon', huong: v.g }); gan(); } return; }
      if (k < 3 && xaMepSan(t, v) > 0.7) diAnh(t, v, h + Math.PI, 3.4); else if (k > 4.5) diAnh(t, v, h, 3.6); else diAnh(t, v, h + 1.57 * vong, 1.4);
      if (v.hoi <= 0 && k < 5 + d.r && !(d.vang > 0) && !t.biChan(v, d)) { v.hoi = 1.1; v.chem = t.t; t.banTen(u, { tu: v, loai: 'roiD', hinh: 'canhNho', huong: h, dich: d.tang > 0 ? null : d, toc: 17, dai: 8, rong: 0.12, st: 0, khiTrung: (q, _, e, b) => { if (e.mau > 0 && q.satThuong(u, e, phan * (d0.cs.smvl + 0.6 * d0.cs.smpt), 'phep', { chieu: 'mon', huong: b.huong })) gan(); } }); }
    }, vo(t, v, vi) { if (vi !== 'rot') xacRoi(t, u, v); }, tan(t, v) { if (cuop?.lon) traLai(t, cuop, v); else xacRoi(t, u, v); } });
  if (cuop?.lon) r.mau = Math.min(r.mauMax, Math.max(1, cuop.mau)); return r;
}
const LAI3 = { kieu: 'doiRoi', giuTang: true, tung: 0.02, thu: 0.03, tuThan: true, di: 1 };
/** Rối Bản Thân: giống hệt Dahlia, chỉ thiếu cánh hoa rơi sau bước chân. Một máu, chạm là vỡ */
const roiThan = (tr, u, o) => taoAnh(tr, u, { than: true, nhuThat: true, kieu: 'dung', song: 5, tamDanh: 6, mauMax: 1, giap: 0, vo: (t, v, vi) => { if (vi !== 'rot') xacRoi(t, u, v); }, tan: (t, v) => xacRoi(t, u, v), buoc(t, v, d, k) { if (v.t > 0.35 && cham1(t, u, v)) return; if (v.lao) { v.g = goc(v, d); if (k > d.r + 0.5) diAnh(t, v, v.g, 13); } }, ...o });
export default {
  id: 'dahlia',
  so: {
    ten: 'Dahlia', mau: 0xc040ff,
    chiso: { mau: [1400, 160], smvl: [54, 2.9], giap: [26, 3.6], khang: [31, 1.6], tocDanh: [0.72, 2.5], tocChay: 3.5, tam: 5, mana: [400, 48] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 19 }, noiTai: { ten: 'Phấn Đen' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'canhDoc', ten: 'Cánh Hoa Độc', phim: 'Q', loai: 'phep', hoi: bac(7, 5), mana: 45, tung: 0.18, dai: 7, rong: 0.22, tocDan: 18, st: bac(35, 95), smpt: 0.25, thu: 0.16 },
      s2: { kieu: 'doatRoi', ten: 'Đoạt Rối', phim: 'E', hoi: bac(14, 10), mana: 50, tung: 0.18, tamXa: 7, giay: 8, thu: 0.14, tuThan: true, di: 0.4 },
      s3: { kieu: 'buocMan', ten: 'Bước Màn Nhung', phim: 'F', luotDi: true, hoi: bac(13, 10), mana: 50, tung: 0.05, xa: 4, giay: 5, st: bac(60, 140), smpt: 0.3, loai: 'phep', thu: 0.06 },
      s4: { kieu: 'haMan', ten: 'Hạ Màn', phim: 'R', loai: 'phep', hoi: [90, 75, 60], mana: 100, tung: 0.12, tamXa: 7, bao: 0.6, vungR: 1.9, cam: [1, 1.1, 1.2], st: [400, 600, 800], smpt: 1.25, moiRoi: 0.15, toiDaRoi: 4, ket: 0.15, thu: 0.2, tuThan: true },
      p: { kieu: 'truyVetD', ten: 'Rối Truy Vết', phim: 'Shift', hoi: [14], mana: 0, tung: 0.12, dai: 9, rong: 0.6, giay: 3.5, thay: 5, thu: 0.08, di: 0.6 },
    },
  },
  tn: () => [],
  duoc: (tr, u, k) => { const d = tr.dich(u); return k === 's4' ? kc(u, d) < u.gt.chieu.s4.tamXa + 0.5 && tr.thay(u, d) && !(d.vang > 0) : k !== 's2' || cuopDuoc(tr, u).length > 0 || (kc(u, d) < u.gt.chieu.s2.tamXa + 0.5 && d.mau > 0); },
  dau(u) { Object.assign(u.nho, { nhung: 0, than: null, doiLan: 0, lenDoi: false }); },
  noi: {
    buoc(tr, u) {
      const d = tr.dich(u); if (u.n.rutNhua && tang(d, tr) >= 5) tr.hoiMau(u, 0.01 * u.mauMax * DT, true); if (u.n.guongVo) for (const v of tr.vat) if (v.ao && (v.u - u.ben) % 2 && !v.het && !v.lo && kc(v, u) < 3) { v.lo = true; tr.bao('daLo', { u: u.ben, id: v.id, x: v.x, z: v.z }); tr.danhVat(v, 10 * (4 + 0.8 * u.cap + 0.02 * u.cs.smpt), u); }
      if (u.lai.s3 && (!u.nho.than || u.nho.than.het)) delete u.lai.s3;
    },
    nhan(tr, u, d, { chieu }) { return u.n.tanNhan && d.cam > 0 ? 1.15 : 1; },
    danh(tr, u, d, o) { const n = u.nho; if (n.nhung > tr.t) { n.nhung = 0; o.phep = (o.phep || 0) + tr.stChieu(u, 's3'); tr.bao('daNhung', { u: u.ben, x: d.x, z: d.z }); } },
    trungDanh(tr, u, d) { const n = u.nho; doc(tr, u, d, n.haiTang ? 2 : 1); n.haiTang = false; },
    trungChieu(tr, u, d, k) { if (k === 's1') return; if (u.nho.maTrung !== u.soChieu) { u.nho.maTrung = u.soChieu; doc(tr, u, d, 1); } },
  },
  kieu: {
    canhDoc(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1'), ma = { n: 0 }; for (let i = -1; i <= 1; i++) tr.banTen(u, { loai: 's1', hinh: 'canhDa', huong: u.g + i * 0.17, toc: c.tocDan, dai: c.dai + (u.n.canhDai ? 1.5 : 0), rong: c.rong, st: 0, stVat: st, khiTrung: (t, _, d, p) => { const ca = t.satThuong(u, d, st * (ma.n++ ? 0.5 : 1), 'phep', { chieu: 's1', huong: p.huong, ma: p.ma }); if (ca) doc(t, u, d, 1); } }); tr.bao('daQuat', { u: u.ben, huong: u.g }); tr.thuChieu(u, g);
    },
    doatRoi(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, ds = cuopDuoc(tr, u).sort((a, b) => (b.lon ? 1 : 0) - (a.lon ? 1 : 0) || b.mauMax - a.mauMax); const v = ds[0];
      if (v) { v.het = 'cuop'; const r = themRoi(tr, u, v, v.lon ? 3 : c.giay, v); tr.bao('daCuop', { u: u.ben, x: v.x, z: v.z, id: r.id, that: true }); }
      else if (d.mau > 0) { const r = themRoi(tr, u, trongSan(tr, diem(d, goc(d, u) + 0.7, 1.6)), c.giay); tr.bao('daCuop', { u: u.ben, x: r.x, z: r.z, id: r.id }); } tr.thuChieu(u, g);
    },
    /** Lướt qua rèm, để lại một Dahlia giả vẫn phe phẩy quạt. Bấm lại trong nửa giây tàng hình thì đổi chỗ mà không ai thấy */
    buocMan(tr, u, g, y) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y); n.nhung = tr.t + 5; n.haiTang = true; n.doiLan = u.n.manDai ? 2 : 1; n.lenDoi = tr.rnd() < 0.5; n.than = roiThan(tr, u, { x: u.x, z: u.z, song: c.giay, g: u.g }); tr.bao('daMan', { u: u.ben, x: u.x, z: u.z, huong: g.h }); tr.anThan(u, 0.5); if (u.n.nhungEm) u.nhanh.push({ m: 0.25, t: 2 }); u.hoi.danh = 0; tr.moLai(u, 's3', c.giay, LAI3); }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, c.xa, 0.2)) tr.thuChieu(u, g);
    },
    doiRoi(tr, u, g) {
      if (!hetDa(g)) return; const n = u.nho, v = n.than; if (v && !v.het) { doiCho(tr, u, v, u.tang > 0); if (tr.san.vuc) { const p = kepSan(tr, u); u.x = u.x0 = p.x; u.z = u.z0 = p.z; } if (--n.doiLan > 0 && v.song - v.t > 0.4) tr.moLai(u, 's3', v.song - v.t, LAI3); } tr.thuChieu(u, g);
    },
    /** Hai Dahlia bước ra hai bên, chạy thẳng về trước; thấy địch trong 5 đv thì lao vào, chạm là nổ */
    truyVetD(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, so = u.n.truyVetDong ? 3 : 2, toc = u.cs.tocChay * 1.3; tr.bao('daThaRoi', { u: u.ben, huong: u.g });
      for (let i = 0; i < so; i++) { const l = i - (so - 1) / 2, h = u.g + l * 0.42; roiThan(tr, u, { ...diem(u, u.g + (l || 0.01) * 1.5, l ? 0.8 : 1), g: h, song: c.giay, tamDanh: 0.01, huongT: h, buoc(t, v, d, k) { const lao = v.lao || (k < c.thay && d.mau > 0 && !(d.vang > 0) && t.thay(u, d)); if (d.mau > 0 && !(d.vang > 0) && k < d.r + 0.6) { v.het = 'vo'; return xacRoi(t, u, v); } if (lao) v.huongT = goc(v, d); else if (xaMepSan(t, v) < 0.7) v.huongT = goc(v, d); diAnh(t, v, v.huongT, v.lao ? 13 : lao ? toc * 1.25 : toc); v.g = v.huongT; } }); } tr.thuChieu(u, g);
    },
    haMan(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, i = u.capC.s4 - 1, st = tr.stChieu(u, 's4'); tr.bao('daTat', { u: u.ben, x: d.x, z: d.z, r: c.vungR, giay: c.bao }); for (const v of moiRoi(tr, u)) v.lao = true;
      tr.themVat({ loai: 'remDen', u: u.ben, x: d.x, z: d.z, r: c.vungR, nguy: c.vungR + 0.3, nguyNang: 2.2, song: c.bao, dat: false, tan(t, v) {
        const ds = moiRoi(t, u).filter(w => kc(w, v) < 4.5).slice(0, c.toiDaRoi), trung = d.mau > 0 && !(d.vang > 0) && kc(d, v) < c.vungR + d.r * 0.5; for (const w of ds) { w.het = 'vo'; xacRoi(t, u, w); }
        t.bao('daHa', { u: u.ben, x: v.x, z: v.z, r: c.vungR, trung }); if (trung && d.mau > 0) { t.satThuong(u, d, st * (1 + c.moiRoi * ds.length), 'phep', { chieu: 's4', huong: goc(u, d) }); t.camLang(d, c.cam[i]); if (d.mau > 0 && d.mau < c.ket * d.mauMax && !d.batTu && !(d.khoaMau > 0)) { t.bao('daKet', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, 3 * d.mau + d.khien.reduce((s, k) => s + k.v, 0) + 50, 'chuan', { chieu: 'mon' }); } }
        if (trung && d.mau <= 0) for (const k of ['s1', 's2', 's3', 'p']) u.hoi[k] = 0;
        if (u.n.vuonDen) t.themVat({ loai: 'vuonDen', u: u.ben, x: v.x, z: v.z, r: 3, nguy: 3, nguyNang: 0.7, song: 4, dat: false, buoc(q, w) { vungDoc(q, u, w); } });
      } }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'phanDay', ten: 'Phấn Dày', mota: 'Độc +30%' }, { id: 'canhDai', ten: 'Cánh Dài', mota: 'S1 xa 8.5 đv' }, { id: 'nhungEm', ten: 'Nhung Êm', mota: 'S3 +25% tốc chạy 2s' }],
    6: [{ id: 'khoaMoi', ten: 'Khóa Môi', mota: 'Đủ 5 cánh thì câm lặng 1.4s' }, { id: 'truyVetDong', ten: 'Truy Vết Đông', mota: 'P thả 3 rối' }, { id: 'guongVo', ten: 'Gương Vỡ', mota: 'Ảo ảnh địch cách Dahlia 3 đv tự nhận 2 tầng độc và lộ là giả' }],
    9: [{ id: 'rutNhua', ten: 'Rút Nhựa', mota: 'Địch đủ 5 cánh: hồi 1% máu mỗi giây' }, { id: 'manDai', ten: 'Màn Kịch Dài', mota: 'Rối Bản Thân của S3 đổi chỗ được 2 lần' }, { id: 'heoUa', ten: 'Héo Úa', mota: 'Kẻ trúng độc hồi máu kém 30%' }],
    12: [{ id: 'vuonDen', ten: 'Vườn Đen', mota: 'S4 để vườn hoa 3 đv trong 4s, mỗi giây 1 cánh độc' }, { id: 'chuRap', ten: 'Chủ Rạp', mota: 'Rối từ tướng có 18% chỉ số, tối đa 3 Rối Đen' }, { id: 'tanNhan', ten: 'Tàn Nhẫn', mota: 'Kẻ đang câm lặng nhận +15% sát thương' }],
  },
  lenh: { ten: 'Khóa miệng nó!', hinh: '🥀', chieu: 's1', mota: 'Phóng cánh hoa độc ngay' },
  may: { loi: ['canBang', 'rinhRap', 'thaDieu'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 2], 6: [0, 1], 9: [1, 0], 12: [2, 0] } },
  /** Đang dính bốn cánh hoa: tung chiêu ngay kẻo bị khóa miệng, không có chiêu thì lùi cho hoa tan */
  gap(tran, u, d, m, y, di) { if (u.gay || y.chieu || tang(u, tran) !== 4 || u.nho.docNghi > tran.t || kc(u, d) > 6.5 || d.mau < 0.2 * d.mauMax) return; Object.assign(y, di(tran, u, d, m, { cuLy: 7.2, vong: m.vong })); },
  nghi: nghiChung({
    vong: true, neKhien: 3.5, cuLy: o => o.u.tang > 0 || o.u.nho.nhung > o.tran.t ? 4 : 4.7,
    chon(o) {
      const { u, d, k, co, tran } = o, n = tang(d, tran), nguy = o.sat && k < 2.6, lon = dangRaChieu(o) || o.thay?.pha === 'tich', so = moiRoi(tran, u).length, N = u.nho;
      if (co('s4') && k < 7 && !o.rinh && (o.mauD < 0.22 || (o.mauD < 0.45 && so >= 2) || (o.mauU < 0.3 && so))) return 's4';
      if (o.lai('s3') && N.than && !N.than.het) { if (u.tang > 0 ? N.lenDoi && u.tang < 0.3 : nguy && kc(N.than, d) > k + 1.5) { N.lenDoi = false; return 's3'; } }
      if (co('p') && o.nhin && k < 7.5 && k > 1.5 && (u.hoi.s3 < 2 || k > 4)) return 'p';
      if (co('s3')) { if (n >= 3 && k < 5.4 && (lon || d.gay?.c || n === 4)) { if (o.sat) o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; } if (nguy && o.lui > 1.6) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; } }
      if (co('s2') && k < 6.8 && cuopDuoc(tran, u).length) return 's2'; if (co('s1') && o.nhin && k < 6.4 && !o.truocKhien) return 's1'; if (co('s2') && k < 6.8 && u.mana > 130) return 's2'; return null;
    },
  }),
};
