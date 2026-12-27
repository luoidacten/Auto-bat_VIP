// DEATH, người gặt hồn. Luật theo DOT_2.md mục 6.
import { goc, kc, diem } from '../toan.js';
import { hetDa, vung, bac, keoVe, hien, hen } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
import { DT } from '../data.js';
const thap = (u, d) => d.mau < d.mauMax * (u.n.anTu ? 0.4 : 0.3);
export default {
  id: 'death',
  so: {
    ten: 'Death', mau: 0x8a7aa8,
    chiso: { mau: [1550, 170], smvl: [62, 3.2], giap: [31, 3.8], khang: [32, 1.8], tocDanh: [0.65, 2], tocChay: 3.5, tam: 2.2, mana: [320, 40] },
    danh: { tung: 0.26, thu: 0.26, xa: false }, noiTai: { ten: 'Lưỡi Hái', them: 0.15, tu: 0.5 }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'doatMenh', ten: 'Đoạt Mệnh', phim: 'Q', loai: 'phep', ne: true, hoi: bac(13, 9), mana: 50, tung: 0.28, dai: 7, rong: 0.35, tocDan: 16, st: bac(95, 215), smpt: 0.45, thu: 0.2 },
      s2: { kieu: 'phanQuyet', ten: 'Phán Quyết', phim: 'E', loai: 'phep', hoi: bac(8, 6), mana: 45, tung: 0.26, dai: 6, rong: 0.45, tocDan: 15, st: bac(115, 255), smpt: 0.6, them: 0.4, thu: 0.24 },
      s3: { kieu: 'xoayLiem', ten: 'Xoay Liềm', phim: 'F', loai: 'phep', hoi: bac(13, 10), mana: 55, tung: 0.16, xa: 6, vungXa: 1.9, giay: 2, st: bac(112, 272), smpt: 0.5, cham: 0.25, thu: 0.14 },
      s4: { kieu: 'goiHon', ten: 'Gọi Hồn', phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.4, tam: 7, giay: 5, st: [0, 0, 0], phan: [0.3, 0.35, 0.4], cham: 0.2, thu: 0.15, tuThan: true },
    },
  },
  tn: u => u.n.oanHon ? [{ n: u.nho.hon, max: 2, mau: '#c9b8ff' }] : [],
  dau(u) { Object.assign(u.nho, { hon: 0, goi: 0, hoi2: 0 }); },
  duoc: (tr, u, k) => k !== 's4' || (kc(u, tr.dich(u)) < 7.5 && !(tr.dich(u).vang > 0) && tr.thay(u, tr.dich(u))),
  noi: {
    nhan(tr, u, d, { chieu }) { if (chieu === 'danh') { if (kc(u, d) - d.r > u.cs.tam * u.gt.noiTai.tu) { u.nho.luoi = tr.t; return 1 + u.gt.noiTai.them; } return 1; } if (chieu === 's2' && thap(u, d)) { u.nho.phan = tr.t; return 1 + u.gt.chieu.s2.them; } return 1; },
    trungDanh(tr, u, d, ca) { if (u.nho.luoi === tr.t) { tr.hoiMau(u, 8 + 2 * u.cap + 0.006 * u.mauMax); tr.bao('deHon', { u: u.ben, x: d.x, z: d.z }); } lap(tr, u, d, ca); },
    trungChieu(tr, u, d, k, ca) { if (u.nho.phan === tr.t) tr.bao('dePhan', { u: u.ben, x: d.x, z: d.z }); if (k === 's2') { if (u.n.oanHon) u.nho.hon = Math.min(2, u.nho.hon + 1); if (u.n.tramQuyet && d.mau > 0 && d.mau < 0.08 * d.mauMax) { tr.bao('deTram', { u: u.ben, x: d.x, z: d.z }); tr.satThuong(u, d, d.mau * 3 + 50, 'chuan', { chieu: 'mon' }); } } lap(tr, u, d, ca); },
    chan(tr, u, tu, { chieu }) { if (chieu !== 'danh' || !(u.nho.hon > 0)) return false; u.nho.hon--; tr.bao('deChan', { u: u.ben }); return true; },
    buoc(tr, u) { const d = tr.dich(u), k = kc(u, d); if (u.n.muiMau && d.mau < d.mauMax * 0.5) u.nhanh.push({ m: 0.2, t: 0.01 }); if (u.n.hoiTho && k < 3 && !tr.mien(d)) d.cham.push({ m: 0.12, t: 0.03 }); if (u.nho.goi > tr.t && d.mau > 0 && !tr.mien(d)) d.cham.push({ m: u.gt.chieu.s4.cham, t: 0.03 }); },
  },
  kieu: {
    doatMenh(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; tr.banTen(u, { loai: 's1', hinh: 'liemMoc', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's1'), loaiST: 'phep', khiTrung(t, _, d) { if (d.mau <= 0) return; t.bao('deMoc', { u: u.ben }); keoVe(t, u, d, { choang: 0.12 }); if (u.n.luoiTan) t.troiChan(d, 0.75); } }); tr.thuChieu(u, g);
    },
    phanQuyet(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's2'), H = vung(u, { tam: 2.1, goc: 100 }), co = tr.quetTrung(u, H, st); tr.bao('deBo', { u: u.ben, huong: u.g, trung: co }); for (const e of co || []) tr.gay(u, e, 's2', goc(u, e));
      tr.banTen(u, { loai: 's2', hinh: 'cauAm', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st, loaiST: 'phep', trung: co }); tr.thuChieu(u, g);
    },
    xoayLiem(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diem(u, u.g, Math.max(0.6, g.xa)), st = tr.stChieu(u, 's3') / 8; let nhip = 0.1; const W = tr.bien.w - 0.5, H = tr.bien.h - 0.5, x = Math.max(-W, Math.min(W, p.x)), z = Math.max(-H, Math.min(H, p.z));
      const v = tr.themVat({ loai: 'liemXoay', u: u.ben, x, z, r: c.vungXa, nguy: c.vungXa, nguyNang: 1, song: c.giay + 0.05, dat: false, buoc(t, w) { if (u.n.xoayHon) for (const d of t.dichs(u)) if (!d.bay && !(d.vang > 0) && !t.mien(d) && d.neo <= 0 && kc(d, w) < c.vungXa + 0.8 && kc(d, w) > 0.3) { const h = goc(d, w); t.nhich(d, Math.sin(h) * 0.022, Math.cos(h) * 0.022); } if ((nhip += DT) < 0.25) return; nhip = 0; for (const d of t.quetTrung(u, { x: w.x, z: w.z, r: c.vungXa }, st, { quaCot: true }) || []) { t.satThuong(u, d, st, 'phep', { chieu: 's3', huong: goc(w, d) }); if (!d.cham.some(o => o.m === c.cham)) t.lamCham(d, c.cham, 0.5); } } });
      tr.moLai(u, 's3', c.giay, { kieu: 'toiLiem', tung: 0.06, thu: 0.1, luotDi: true }, { v }); tr.thuChieu(u, g);
    },
    toiLiem(tr, u, g, y, d) { if (!hetDa(g)) return; const v = g.L.v, x0 = { x: u.x, z: u.z }; hien(tr, u, v.x, v.z); if (u.n.thuHoi && d.mau > 0 && gan(x0, u, d) < 1.1) { tr.bao('deMoc', { u: u.ben }); keoVe(tr, u, d); } u.g = goc(u, d); tr.thuChieu(u, g); },
    goiHon(tr, u, g, y, d) { if (!hetDa(g)) return; const c = g.c; if (kc(u, d) > 8.5) { u.hoi.s4 *= 0.3; return tr.thuChieu(u, g); } u.nho.goi = tr.t + c.giay; u.no = c.giay; tr.bao('deGoi', { u: u.ben, giay: c.giay }); tr.themVat({ loai: 'bongMa', u: u.ben, x: d.x, z: d.z, so: u.n.tamVi ? 3 : 2, song: c.giay, dat: false, buoc(t, v) { v.x = d.x; v.z = d.z; if (d.mau <= 0) v.het = 'tan'; } }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'luoiDai', ten: 'Lưỡi Dài', mota: 'Phần lưỡi hái tính từ 40% tầm', ap(u) { u.gt.noiTai.tu = 0.4; } }, { id: 'muiMau', ten: 'Mùi Máu', mota: '+20% tốc chạy khi địch dưới 50% máu' }, { id: 'gatNhanh', ten: 'Gặt Nhanh', mota: 'Phán Quyết hồi nhanh hơn 1,5s', ap(u) { const c = u.gt.chieu.s2; c.hoi = c.hoi.map(x => x - 1.5); } }],
    6: [{ id: 'xoayHon', ten: 'Xoáy Hồn', mota: 'Xoay Liềm hút địch về tâm' }, { id: 'luoiTan', ten: 'Lưỡi Tàn Phế', mota: 'Đoạt Mệnh trúng trói thêm 0,5s' }, { id: 'hoiTho', ten: 'Hơi Thở', mota: 'Địch trong 3 đv chậm 12%' }],
    9: [{ id: 'anTu', ten: 'Án Tử', mota: 'Phán Quyết tăng sát thương từ 40% máu' }, { id: 'tamVi', ten: 'Tam Vị', mota: '3 bóng ma, lặp thêm 10%' }, { id: 'thuHoi', ten: 'Thu Hồi', mota: 'Dịch tới liềm thì kéo theo địch trên đường' }],
    12: [{ id: 'tramQuyet', ten: 'Trảm Quyết', mota: 'Phán Quyết kết liễu kẻ dưới 8% máu' }, { id: 'xichLiem', ten: 'Xích Liềm', mota: '+0,8 tầm đánh, Đoạt Mệnh bay 9 đv', ap(u) { u.cs.tam += 0.8; u.gt.chieu.s1.dai = 9; } }, { id: 'oanHon', ten: 'Oan Hồn', mota: 'Phán Quyết trúng cho 1 linh hồn, chặn 1 đòn đánh thường (tối đa 2)' }],
  },
  lenh: { ten: 'Kéo nó lại!', hinh: '⛓', chieu: 's1', mota: 'Đoạt Mệnh ngay khi hồi xong' },
  may: { loi: ['canBang', 'laoVao', 'rinhRap'], phep: ['thieuDot', 'laChan'], nhanh: { 3: [0, 2], 6: [1, 0], 9: [0, 1], 12: [0, 1] } },
  nghi: nghiChung({
    cuLy: o => 2.15, neKhien: 3.6, khongDanh: o => false,
    chon(o) {
      const { u, d, mep, k, co, tran } = o, C = u.gt.chieu;
      if (o.lai('s3') && u.lai.s3.v && k > 3.4 && kc(u.lai.s3.v, d) < k - 1.2 && o.mauU > 0.3) return 's3'; if (o.lai('s3') && u.lai.s3.v && o.mauU < 0.3 && kc(u.lai.s3.v, d) > k + 1.5) return 's3';
      if (co('s4') && k < 6 && !o.rinh && (u.hoi.s2 < 1 || u.hoi.s1 < 1) && (o.mauD < 0.7 || o.ketD)) return 's4';
      if (co('s2') && ((mep < 1.9 && !(o.mauD > 0.3 && o.mauD < 0.36 && mep < 1.9 && u.hoi.danh < 0.3)) || (o.nhin && k < 5.4 && (o.mauD < 0.3 || o.ketD)))) return 's2';
      if (co('s1') && o.nhin && mep > 1.3 && k < C.s1.dai - 0.4 && !o.truocKhien) return 's1'; if (co('s3') && k < 6.6 && (o.ketD || (mep < 3 && u.hoi.danh > 0.3))) { o.y.xa = k + 0.1; return 's3'; } return null;
    },
  }),
};
function lap(tr, u, d, ca) { const n = u.nho; if (!(n.goi > tr.t) || !(ca > 0)) return; const he = u.gt.chieu.s4.phan[u.capC.s4 - 1] + (u.n.tamVi ? 0.1 : 0); hen(tr, u, 0.12, t => { if (d.mau <= 0) return; t.bao('deLap', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, ca * he, 'chuan', { chieu: 'mon' }); }); }
function gan(a, b, p) { const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1, s = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / l)); return Math.hypot(a.x + dx * s - p.x, a.z + dz * s - p.z); }
