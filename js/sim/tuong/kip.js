// KIP, kẻ trượt không gian. Luật theo DOT_5.md mục 6. Điểm Hư Không là thanh năng lượng, tự đầy lại.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, noTron, trongSan, truocCot } from '../chieuchung.js';
import { xaMepSan } from '../aoanh.js';
import { nghiChung, dangRaChieu, huongThoat, xaTuong } from '../maychung.js';
/** Dịch chuyển tới p, mọi chiêu của Kip đều đi qua đây */
function dich(tr, u, p) {
  const n = u.nho, cu = { x: u.x, z: u.z }; u.x = p.x; u.z = p.z; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; n.gia = tr.t + 4; u.nhanh.push({ m: 0.15, t: 2 }); if (u.n.doiPha) u.cham = []; u.hoi.danh = Math.min(u.hoi.danh, 0.08); tr.bao('kiDich', { u: u.ben, x: cu.x, z: cu.z, x1: u.x, z1: u.z });
  const K = n.gioi; if (K && !K.het) { const st = tr.stChieu(u, 's4'); K.dem = (K.dem || 0) + 1; const so = (K.dem - 1) % 3 + 1; tr.themVat({ loai: 'tanAnhK', so, u: u.ben, x: cu.x, z: cu.z, r: 1.5, nguy: 1.6, nguyNang: 0.8, song: 0.5, dat: false, tan(t, v) { t.bao('kiNo', { u: u.ben, x: v.x, z: v.z, r: 1.7 }); noTron(t, u, v.x, v.z, 1.7, st, { loai: 'vl', chieu: 's4' }); } }); }
}
/** Trốn Tìm chạy hết giờ mà Kip còn ở trong: hiện sau lưng kẻ gần nhất, chém một nhát */
function chemKet(tr, u, K) {
  if (u.mau <= 0 || u.choang > 0 || u.bay || u.bat) return; const d = tr.dichs(u).filter(e => e.mau > 0 && !(e.vang > 0) && kc(e, K) < K.r + e.r).sort((a, b) => kc(a, u) - kc(b, u))[0]; if (!d) return; const c = u.gt.chieu.s4;
  dich(tr, u, trongSan(tr, diem(d, d.g + Math.PI, 1.2), 0.45)); u.g = goc(u, d); tr.bao('kiKet', { u: u.ben, x: d.x, z: d.z, huong: u.g }); tr.satThuong(u, d, c.ket[u.capC.s4 - 1] + c.ketSmvl * u.cs.smvl, 'vl', { chieu: 's4', huong: u.g });
}
const chiPhi = u => u.nho.gioi && !u.nho.gioi.het ? 0 : 1;
export default {
  id: 'kip',
  so: {
    ten: 'Kip', mau: 0x7a6aff, nl: { ten: 'Điểm Hư Không', mau: '#9a8aff' },
    chiso: { mau: [1450, 165], smvl: [60, 3.4], giap: [28, 3.6], khang: [31, 1.5], tocDanh: [0.75, 3], tocChay: 3.7, tam: 1.4, mana: [3, 0], hoiNL: 1 / 6, nlDau: 3 },
    danh: { tung: 0.16, thu: 0.2, xa: false }, noiTai: { ten: 'Gia Tốc', them: 0.25 }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'vetNut', ten: 'Vết Nứt', phim: 'Q', luotDi: true, hoi: [1.5], mana: 1, tung: 0.05, xa: 5, giay: 3, thu: 0.04, tuThan: true },
      s2: { kieu: 'daoToaDo', ten: 'Phi Đao Tọa Độ', phim: 'E', hoi: bac(10, 7), mana: 0, tung: 0.16, dai: 9, rong: 0.2, tocDan: 24, st: bac(70, 190), smvl: 0.6, st1: bac(40, 100), smvl1: 0.4, thu: 0.14 },
      s3: { kieu: 'vomXoay', ten: 'Vòm Xoáy', phim: 'F', hoi: bac(14, 10), mana: 1, tung: 0.08, giay: 1.8, vungR: 2.5, day: 2.5, st: bac(70, 190), smvl: 0.5, thu: 0.08, tuThan: true, di: 0.6 },
      s4: { kieu: 'tronTim', ten: 'Trốn Tìm', phim: 'R', hoi: [100, 85, 70], mana: 0, tung: 0.25, vungR: 7, giay: 6, st: [85, 125, 165], smvl: 0.35, ket: [200, 300, 400], ketSmvl: 0.8, thu: 0.08, tuThan: true, di: 0.4 },
    },
  },
  tn: u => [{ n: Math.floor(u.mana + 0.001), max: u.manaMax, mau: '#9a8aff' }],
  dau(u) { Object.assign(u.nho, { gia: 0, gioi: null, nut: null, choDan: 0, phanXaK: !!u.n.phanXaK }); },
  noi: {
    buoc(tr, u) {
      const n = u.nho, c = u.gt.chieu.s1, K = n.gioi; if (K && (K.het || kc(u, K) > K.r + 0.6)) { const het = K.het === 'tan' && kc(u, K) <= K.r + 0.6; K.het ??= 'roi'; n.gioi = null; u.no = 0; tr.bao('kiHet', { u: u.ben }); if (het) chemKet(tr, u, K); } const m = chiPhi(u); if (c.mana !== m) { c.mana = m; c.hoi = [m ? 1.5 : 1]; if (!m) u.hoi.s1 = Math.min(u.hoi.s1, 0.2); }
      const v = n.vom; if (v && v.het) n.vom = null;
    },
    danh(tr, u, d, o) { const n = u.nho; if (n.gia > tr.t) { n.gia = 0; o.st *= 1 + u.gt.noiTai.them; if (u.n.vetCat) o.boGiap = 0.4; tr.bao('kiChem', { u: u.ben, x: d.x, z: d.z, huong: u.g }); } },
    chan(tr, u, tu, { chieu }) { const n = u.nho; if (!n.phanXaK || !tu || chieu === 'lua') return false; n.phanXaK = false; tr.bao('kiPhan', { u: u.ben }); return true; },
  },
  kieu: {
    vetNut(tr, u, g, y) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho, h = y.ngamDat ?? (y.keo ? y.ngam : y.mx || y.mz ? Math.atan2(y.mx || 0, y.mz || 0) : u.g), xa = c.xa + (u.n.xuyenDay ? 2 : 0), p0 = trongSan(tr, diem(u, h, xa), 0.45), p = u.n.xuyenDay ? p0 : truocCot(tr, u, p0), cu = { x: u.x, z: u.z }; dich(tr, u, p);
      if (n.nut) n.nut.het = 'tan'; const nut = n.nut = tr.themVat({ loai: 'nutHu', u: u.ben, ...cu, r: 0.4, song: c.giay, dat: false, tan(t, v) { if (u.n.noCham) { t.bao('kiNo', { u: u.ben, x: v.x, z: v.z, r: 1.8 }); noTron(t, u, v.x, v.z, 1.8, 60 + 8 * u.cap, { loai: 'vl', chieu: 'mon' }); } } });
      if (n.lan2 !== tr.t) tr.moLai(u, 's1', c.giay - 0.05, { kieu: 'veNut', luotDi: true, tung: 0.04, thu: 0.05, tuThan: true, nut }); tr.thuChieu(u, g);
    },
    veNut(tr, u, g, y, d) { if (!hetDa(g)) return; const v = g.c.nut; if (v && !v.het) { dich(tr, u, v); v.het = 've'; tr.bao('kiVe', { u: u.ben, x: u.x, z: u.z }); if (d.mau > 0 && !(d.vang > 0) && kc(u, d) < 1.9 + d.r) tr.choang(d, 0.3); } u.hoi.s1 = Math.max(u.hoi.s1, 0.4); tr.thuChieu(u, g); },
    daoToaDo(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; tr.banTen(u, { loai: 's2', hinh: 'daoKip', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's2'), khiTrung: (t, _, d) => { if (d.mau > 0 && d.chanLuc !== t.t) { t.bao('kiCam', { u: u.ben, x: d.x, z: d.z, nguoi: true }); t.moLai(u, 's2', 3, { kieu: 'hienLung', tung: 0.05, thu: 0.1, tuThan: true }); } },
        khiHet: (t, _, d, p) => { if (p.trung || p.di >= p.dai - 0.05) return; const q = trongSan(t, diem(p, p.huong, -0.7), 0.5), v = t.themVat({ loai: 'neoKip', u: u.ben, ...q, r: 0.3, song: 5, dat: false }); t.moLai(u, 's2', 5, { kieu: 'hienNeo', luotDi: true, tung: 0.05, thu: 0.08, tuThan: true, neo: v }); } }); tr.thuChieu(u, g);
    },
    hienLung(tr, u, g, y, d) {
      if (!hetDa(g)) return; if (d.mau <= 0 || d.vang > 0) return tr.thuChieu(u, g); const c = u.gt.chieu.s2, i = u.capC.s2 - 1, p = trongSan(tr, diem(d, d.g + Math.PI, 1.15), 0.4); dich(tr, u, p); u.g = goc(u, d); tr.bao('kiLung', { u: u.ben, x: d.x, z: d.z, huong: u.g });
      const chi = !!u.n.diemMu, st = (c.st1[i] + c.smvl1 * u.cs.smvl) * (chi ? u.cs.satChi : 1); tr.satThuong(u, d, st, 'vl', { chieu: 's2', huong: u.g, chi, boGiap: u.n.vetCat ? 0.4 : 0 }); tr.lamCham(d, 0.4, 1); tr.thuChieu(u, g);
    },
    hienNeo(tr, u, g) { if (!hetDa(g)) return; const v = g.c.neo; if (v && !v.het) { dich(tr, u, v); v.het = 've'; } tr.thuChieu(u, g); },
    vomXoay(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's3'); u.nho.vom = tr.themVat({ loai: 'vomKip', u: u.ben, x: u.x, z: u.z, r: c.vungR, nguy: c.vungR + 0.2, nguyNang: 0.9, song: c.giay, dat: false, an: 0, buoc(t, v) { v.x = u.x; v.z = u.z; if (u.mau <= 0) { v.het = 'tan0'; return; } const k = t.phaDan(u, v); if (k) { v.an += k; t.bao('kiNuot', { u: u.ben, x: v.x, z: v.z }); if (u.n.nuotDan) t.hoiMau(u, k * (20 + 3 * u.cap + 0.008 * u.mauMax)); } }, tan(t, v) { t.bao('kiVom', { u: u.ben, x: v.x, z: v.z, r: c.vungR }); noTron(t, u, v.x, v.z, c.vungR, st, { loai: 'vl', chieu: 's3', day: c.day }); } }); tr.bao('kiXoay', { u: u.ben, giay: c.giay }); tr.thuChieu(u, g);
    },
    tronTim(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, giay = c.giay + (u.n.voAnh ? 3 : 0); u.nho.gioi = tr.themVat({ loai: 'gioiKip', u: u.ben, x: u.x, z: u.z, r: c.vungR, song: giay, dat: false }); u.no = giay; tr.bao('kiGioi', { u: u.ben, x: u.x, z: u.z, r: c.vungR }); if (u.n.nghichTrong && d.mau > 0 && !(d.vang > 0) && kc(u, d) < 4 + d.r) tr.hatTung(d, 0.7); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'huAo', ten: 'Hư Ảo', mota: 'Tối đa 4 điểm', ap(u) { u.manaMax = 4; u.mana = 4; } }, { id: 'tocHanhK', ten: 'Tốc Hành', mota: '+8% tốc chạy', ap(u) { u.cs.tocChay *= 1.08; } }, { id: 'xuyenDay', ten: 'Xuyên Dày', mota: 'S1 xa 7 đv, qua mọi vật cản' }],
    6: [{ id: 'diemMu', ten: 'Điểm Mù', mota: 'Hiện sau lưng luôn chí mạng' }, { id: 'nuotDan', ten: 'Nuốt Đạn', mota: 'Mỗi viên đạn nuốt được hồi 20 +3/cấp +0,8% máu tối đa' }, { id: 'noCham', ten: 'Nổ Chậm', mota: 'Vết nứt tan thì nổ 60 +8/cấp' }],
    9: [{ id: 'kheNut', ten: 'Khe Nứt Bất Tận', mota: 'Hồi 1 điểm mỗi 4.5s', ap(u) { u.gt.chiso.hoiNL = 1 / 4.5; } }, { id: 'vetCat', ten: 'Vết Cắt', mota: 'Đòn sau khi dịch chuyển xuyên 40% giáp' }, { id: 'doiPha', ten: 'Đổi Pha', mota: 'Dịch chuyển xóa làm chậm' }],
    12: [{ id: 'voAnh', ten: 'Vô Ảnh', mota: 'Kết giới 9s' }, { id: 'nghichTrong', ten: 'Nghịch Trọng Trường', mota: 'Mở S4 hất tung địch trong 4 đv 0.7s' }, { id: 'phanXaK', ten: 'Phản Xạ', mota: 'Đòn đầu tiên nhận vào mỗi hiệp bị vô hiệu' }],
  },
  lenh: { ten: 'Biến!', hinh: '🌀', chieu: 's1', mota: 'Dịch chuyển ngay' },
  may: { loi: ['canBang', 'rinhRap', 'laoVao'], phep: ['thieuDot', 'laChan'], nhanh: { 3: [0, 1], 6: [0, 2], 9: [0, 1], 12: [0, 1] } },
  nghi: nghiChung({
    neKhien: 3.4, cuLy: o => { const { u, tran } = o, K = u.nho.gioi; return K || u.nho.gia > tran.t || u.lai.s2 || o.mauD < 0.35 || u.hoi.s2 < 0.3 || !o.sat || u.mana >= 2 ? 1.3 : 3.2; },
    chon(o) {
      const { u, d, k, mep, co, tran } = o, n = u.nho, K = n.gioi, nguy = (dangRaChieu(o) && k < 3.4) || (o.mauU < 0.35 && k < 2.6), an = p => xaMepSan(tran, p) > 1.5 || !tran.san.vuc, chet = o.chet('s2', 0.9);
      if (o.lai('s2')) { const L = u.lai.s2.c; if (L.kieu === 'hienLung' && !o.truocKhien && !(dangRaChieu(o) && k < 3) && an(diem(d, d.g + Math.PI, 1.15))) return 's2'; if (L.kieu === 'hienNeo' && nguy && L.neo && !L.neo.het && kc(L.neo, d) > 3.5 && an(L.neo)) return 's2'; }
      if (o.lai('s1') && u.lai.s1.c.kieu === 'veNut' && u.lai.s1.c.nut && !u.lai.s1.c.nut.het) { const v = u.lai.s1.c.nut, kv = kc(v, d); if (an(v) && ((nguy && kv > 3) || (K && kv < 1.8 && k > 2) || (o.mauU < 0.3 && kv > k + 2))) return 's1'; }
      if (co('s3') && (tran.dan.some(p => (p.u - u.ben) % 2 && !p.cung && p.loai !== 'thuong' && kc(p, u) < 4.5) || (k < 2 && (o.tuongD < 2.6 || (u.mana >= 2 && o.mauD < 0.8))))) return 's3';
      if (co('s4') && k < 4.5 && !o.rinh && (o.mauD < 0.75 || o.mauU < 0.55)) return 's4';
      if (co('s1')) { const giu = K ? 0 : 1; if (nguy && u.mana >= 1) { o.y.ngamDat = huongThoat(tran, u, d, 5); return 's1'; } if (K && k < 6) { const h = o.h + (tran.rnd() < 0.5 ? 0.35 : -0.35); if (k > 2.2 || u.hoi.danh > 0.35) { const p = diem(u, h, 5); if (an(trongSan(tran, p))) { o.y.ngamDat = h; return 's1'; } } } else if (u.mana - 1 > giu && k > 3.6 && k < 6.8 && (u.hoi.s2 > 1.5 || chet) && !o.rinh && xaTuong(tran, u, o.h, 5) > 3) { o.y.ngamDat = o.h; return 's1'; } }
      if (co('s2') && o.nhin && k < 8 && k > 1.2 && !o.truocKhien) return 's2'; return null;
    },
  }),
};
