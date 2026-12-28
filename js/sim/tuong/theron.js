// THERON, thương binh ủi tường. Luật theo DOT_2.md mục 1.
import { goc, kc, diem } from '../toan.js';
import { hetDa, vung, quat, bac, canPha, khuat, nhieuNhat, satTuong } from '../chieuchung.js';
import { nghiChung, xaTuong } from '../maychung.js';
import { DT } from '../data.js';

/** Hướng ủi tốt nhất quanh địch: tường gần nhất phía sau nó */
function uiHuong(tr, u, d) { const h = goc(u, d); let tot = null, x = 9; for (let i = -6; i <= 6; i++) { const g = h + i * 0.26, l = xaTuong(tr, d, g, 6); if (l < 4.6 && l + Math.abs(i) * 0.35 < x) { x = l + Math.abs(i) * 0.35; tot = g; } } return tot; }
export default {
  id: 'theron',
  so: {
    ten: 'Theron', mau: 0xe0c070,
    chiso: { mau: [1500, 170], smvl: [62, 3.3], giap: [32, 4], khang: [32, 1.8], tocDanh: [0.68, 2], tocChay: 3.5, tam: 2.3, mana: [300, 36] },
    danh: { tung: 0.22, thu: 0.24, xa: false }, noiTai: { ten: 'Xuyên Phá', chuan: 0.15 }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'lienDam', ten: 'Liên Hoàn Đâm', phim: 'Q', hoi: bac(8, 6), mana: 45, tung: 0.12, so: 3, nhip: 0.17, dai: 4.5, rong: 0.35, st: bac(28, 76), smvl: 0.3, di: 0.35, thu: 0.16 },
      s2: { kieu: 'xungPhong', ten: 'Xung Phong', phim: 'E', luotDi: true, ne: true, hoi: bac(14, 10), mana: 60, tung: 0.25, dai: 7, rong: 0.5, toc: 17, st: bac(80, 220), smvl: 0.7, ghim: 1.3, hat: 0.4, thu: 0.28 },
      s3: { kieu: 'thuongNhay', ten: 'Chống Thương Nhảy', phim: 'F', hoi: bac(13, 9), mana: 50, tung: 0.08, bay: 1, tam: 2.5, st: bac(60, 180), smvl: 0.4, cham: 0.4, chamGiay: 1.5, di: 0.75, thu: 0.18, tuThan: true },
      s4: { kieu: 'muaThuong', ten: 'Mưa Thương', phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.4, xa: 7, vungXa: 4, giay: 3, st: [480, 720, 960], smvl: 1.55, tuong: 1.2, troi: 0.75, thu: 0.25 },
      p: { kieu: 'quetChan', ten: 'Quét Chân', phim: 'Shift', hoi: [11], mana: 30, tung: 0.14, tam: 2.6, st0: 35, stCap: 7, smvl: 0.4, nga: 0.4, thu: 0.2, tuThan: true },
    },
  },
  noi: {
    nhan: (tr, u, d, { chieu }) => chieu === 'danh' ? 1 - u.gt.noiTai.chuan : u.n.tuThanT && chieu === 's1' ? 0.75 : 1,
    danh(tr, u, d) { const H = vung(u, { dai: u.cs.tam + 1.5, rong: 0.3 }); for (const v of tr.vat) if (v.mauMax && (v.u - u.ben) % 2 && !v.het && v !== d && kc(u, v) < H.dai) tr.danhVat(v, u.cs.smvl * 0.5, u); },
    trungDanh(tr, u, d) { tr.satThuong(u, d, u.gt.noiTai.chuan * u.cs.smvl, 'chuan', { chieu: 'mon' }); },
    trungChieu(tr, u, d, k) { if (k === 's1' && u.n.tuThanT) tr.satThuong(u, d, 0.25 * tr.stChieu(u, 's1'), 'chuan', { chieu: 'mon' }); },
    giam: (tr, u) => (u.n.phalanx ? 0.85 : 1) * (u.n.batDiet && u.gay?.pha === 'lao' ? 0.7 : 1),
  },
  kieu: {
    lienDam(tr, u, g, y) { if (u.n.khienSparta && g.pha !== 'thu') tr.phaDan(u, vung(u, { tam: 1.7, goc: 120 })); nhieuNhat(tr, u, g, y, n => tr.bao('thDam', { u: u.ben, huong: u.g, dai: g.c.dai, n, trung: quat(tr, u, g, vung(u, { dai: g.c.dai, rong: g.c.rong })) })); },
    xungPhong(tr, u, g, y, d) {
      const c = g.c; if (u.n.batDiet && g.pha !== 'thu') canPha(u); if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.di = 0; g.bo = null; tr.bao('thLao', { u: u.ben, huong: u.g, dai: c.dai }); } if (g.pha !== 'lao') return;
      const s = Math.min(c.toc * DT, c.dai - g.di), sx = Math.sin(u.g), sz = Math.cos(u.g), di = (w, x, z) => { w.x = x; w.z = z; const v = tr.chamVat(w); if (v?.vat === 'cot' && u.n.xuyenVan) return { v, qua: true }; if (v) { w.x = v.x; w.z = v.z; } return { v }; };
      g.di += s; u.xuyen = true; const a = di(u, u.x + sx * s, u.z + sz * s), het = (ghim, v) => {
        u.xuyen = false; if (g.xien && d.mau > 0) { d.choang = Math.min(d.choang, 0.05); if (u.n.voGiap && ghim) d.khien = []; const ca = tr.gay(u, d, 's2', u.g, ghim ? 1 : 0.6); if (ghim) { if (ca) { tr.choang(d, u.n.voGiap ? 1.6 : c.ghim); for (const m of u.mon) m.dapTuong?.(tr, u, d); } } else if (ca) tr.hatTung(d, c.hat); if (u.n.kyLuat) u.hoi.s1 = 0; } tr.bao(ghim ? 'thGhim' : 'thTha', { u: u.ben, x: d.x, z: d.z, nx: v?.nx, nz: v?.nz, trung: !!g.xien }); tr.thuChieu(u, g); };
      if (!g.xien && d.mau > 0 && !(d.vang > 0) && !d.bay && quetGan(u, d, c.rong + 0.1)) { g.xien = true; if (d.neo > 0 || d.khongDay || d.vo?.nang || tr.mien(d)) { g.di = c.dai; return het(false); } tr.ngat(d, 'xien'); tr.bao('thXien', { u: u.ben }); }
      if (g.xien) {
        d.choang = Math.max(d.choang, 0.06); d.vx = d.vz = 0; const b = di(d, u.x + sx * 1.05, u.z + sz * 1.05); if (d.mau <= 0) return het(false);
        if (b.v && b.v.vat !== 'mep' && -(sx * b.v.nx + sz * b.v.nz) > 0.5) { if (!b.qua) return het(true, b.v); if (g.cotCu !== b.v.nx) { if (!g.nghiCot || g.di > g.nghiCot) { g.nghiCot = g.di + 1.6; tr.gay(u, d, 's2', u.g); tr.bao('thGhim', { u: u.ben, x: d.x, z: d.z, nx: b.v.nx, nz: b.v.nz, trung: true }); } } }
        else if (b.v?.vat === 'mep') return het(false);
      }
      if (g.di >= c.dai - 1e-6 || (a.v && !a.qua && -(sx * a.v.nx + sz * a.v.nz) > 0.7)) het(false, a.v);
    },
    thuongNhay(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'tren'; g.t = 0; tr.bao('thBay', { u: u.ben }); if (u.n.giaoNem) tr.moLai(u, 's3', c.bay - 0.1, c); }
      if (g.pha !== 'tren') return; const p = g.t / c.bay; khuat(u, 2.4 * Math.min(1, Math.sin(Math.PI * Math.min(1, p)) * 1.5)); if (y.ngam !== undefined) u.g = y.ngam;
      if (u.n.giaoNem && y.chieu === 's3' && !g.nem && g.t > 0.2) { g.nem = true; delete u.lai.s3; tr.bao('chieu', { u: u.ben, ten: 's3', lai: true }); tr.banTen(u, { loai: 's3', hinh: 'giao', huong: u.g, toc: 18, dai: 6, rong: 0.35, st: tr.stChieu(u, 's3') * 0.6, khiTrung: (t, _, d) => t.choang(d, 0.6) }); }
      if (g.t < c.bay) return; delete u.lai.s3; u.vang = 0; u.cao = 0; tr.bao('thDap', { u: u.ben, r: c.tam, trung: quat(tr, u, g, { x: u.x, z: u.z, r: c.tam }, { sau: d => tr.lamCham(d, c.cham, c.chamGiay) }) }); tr.thuChieu(u, g);
    },
    muaThuong(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diem(u, u.g, g.xa), st = tr.stChieu(u, 's4') / 10; let nhip = 0.2, dau = 0; u.no = 1.4; const troi = u.n.tranDia ? 1.25 : c.troi;
      tr.themVat({ loai: 'muaThuong', u: u.ben, x: p.x, z: p.z, r: c.vungXa, nguy: c.vungXa, nguyNang: 1.6, song: c.giay + 0.1, dat: false, buoc(t, v) { if ((nhip += DT) < 0.3) return; nhip = 0; for (const d of t.quetTrung(u, { x: v.x, z: v.z, r: c.vungXa }, st, { quaCot: true }) || []) { t.satThuong(u, d, satTuong(t, d) ? st * c.tuong : st, 'vl', { chieu: 's4', huong: goc(v, d) }); if (!(dau & 1 << d.ben)) { dau |= 1 << d.ben; t.troiChan(d, troi); } } } }); tr.thuChieu(u, g);
    },
    quetChan(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.bao('thQuet', { u: u.ben, r: c.tam, trung: quat(tr, u, g, { x: u.x, z: u.z, r: c.tam }, { sau: d => tr.choang(d, c.nga) }) }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'kinhLuc', ten: 'Kình Lực', mota: 'Liên Hoàn Đâm xa hơn 25%', ap(u) { u.gt.chieu.s1.dai *= 1.25; } }, { id: 'batNhay', ten: 'Bật Nhảy Kỷ Luật', mota: 'Chống Thương Nhảy ở trên không 1,5s', ap(u) { u.gt.chieu.s3.bay = 1.5; } }, { id: 'quetTru', ten: 'Quét Trụ', mota: 'Quét Chân hồi 8s', ap(u) { u.gt.chieu.p.hoi = [8]; } }],
    6: [{ id: 'voGiap', ten: 'Vỡ Giáp', mota: 'Ghim tường phá mọi khiên, choáng 1,6s' }, { id: 'khienSparta', ten: 'Khiên Sparta', mota: 'Đang Liên Hoàn Đâm thì chặn đạn phía trước' }, { id: 'giaoNem', ten: 'Giáo Ném', mota: 'Đang trên không, dùng lại để phóng giáo 6 đv, choáng 0,6s' }],
    9: [{ id: 'tranDia', ten: 'Trận Địa', mota: 'Mưa Thương trói 1,25s' }, { id: 'tuThanT', ten: 'Tử Thần', mota: '25% sát thương các đòn đâm là chuẩn', ap(u) { u.gt.noiTai.chuan = 0.25; } }, { id: 'batDiet', ten: 'Sparta Bất Diệt', mota: 'Xung Phong không thể cản phá, giảm 30% sát thương khi lao' }],
    12: [{ id: 'xuyenVan', ten: 'Xuyên Vạn Quân', mota: 'Xung Phong đi xuyên cột, mỗi cột tính như một lần ghim' }, { id: 'phalanx', ten: 'Phalanx', mota: 'Giảm 15% sát thương, chạy chậm 10%', ap(u) { u.cs.tocChay *= 0.9; } }, { id: 'kyLuat', ten: 'Kỷ Luật', mota: 'Xung Phong trúng thì Liên Hoàn Đâm hồi ngay' }],
  },
  lenh: { ten: 'Ủi vào tường!', hinh: '🔱', chieu: 's2', mota: 'Xung Phong ngay khi hồi xong' },
  may: { loi: ['canBang', 'laoVao', 'sanMep'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 2], 6: [0, 1], 9: [0, 1], 12: [2, 1] } },
  nghi: nghiChung({
    cuLy: o => 2.1, neKhien: 3.8,
    toi(o) { const { u, d, tran } = o; if (u.gay || !(u.hoi.s2 < 0.8) || o.k > 6 || tran.san.vuc) return null; const g = uiHuong(tran, u, d); return g === null ? null : diem(d, g + Math.PI, 2.5); },
    giuXa: o => o.k < 3 && o.co('p') ? 'p' : null,
    giua: o => o.u.gay.pha === 'tren' && o.u.lai.s3 && o.k < 5.6 && o.u.gay.t > 0.3 ? { chieu: 's3' } : null,
    chon(o) {
      const { u, d, mep, k, co, tran } = o, C = u.gt.chieu, t = xaTuong(tran, d, o.h, 6.4);
      if (co('p') && mep < 2.3 && (['tich', 'gio'].includes(d.gay?.pha) || (co('s2') && !o.ketD) || o.mauU < 0.5)) return 'p';
      if (co('s2') && o.nhin && mep > 0.2 && mep + t < C.s2.dai - 0.4 && !tran.san.vuc && (t < 5 || o.ketD)) return 's2'; if (co('s2') && o.nhin && mep > 2.2 && mep < 5 && (tran.san.vuc || o.mauD < 0.35 || tran.rnd() < 0.02)) return 's2';
      if (co('s4') && k < 7 && !o.rinh && (o.ketD || o.mauD < 0.5 || o.mauU < 0.4 || o.chet('s4', 0.7))) return 's4';
      if (co('s1') && o.nhin && mep < C.s1.dai - 0.7 && (u.hoi.danh > 0.2 || mep > 2.2 || o.ketD)) return 's1';
      if (co('s3') && ((o.ban && k < 7) || (mep < 1.8 && (o.mauU < 0.45 || d.gay?.ten === 's4')) || (mep > 2.4 && mep < 4 && tran.rnd() < 0.03))) return 's3'; return null;
    },
  }),
};
function quetGan(u, d, rong) { const s = Math.sin(u.g), c = Math.cos(u.g), dx = d.x - u.x, dz = d.z - u.z, doc = dx * s + dz * c; return doc > -0.3 && doc < 1.15 && Math.abs(dx * c - dz * s) < rong + d.r; }
