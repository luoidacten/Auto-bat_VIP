// HARIKA, đao phủ. Luật theo DOT_7.md mục 5. Vung rất chậm và báo rất rõ, khóa hướng 0,35 giây cuối; trúng là bay vào tường.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi } from '../toan.js';
import { hetDa, bac, vung, quat, hen, canPha, truot, huongLuot } from '../chieuchung.js';
import { nghiChung, xaTuong, dangRaChieu, huongThoat, anToan } from '../maychung.js';
const KHOA = 0.35, XOAY = Math.PI / 3, BUOC = 0.22;
/** Chỉnh Bước lúc đang nâng đao: trượt 1,5 đv mà không ngắt nhát chém, vùng đỏ đi theo và xoay về phía địch tối đa 60°. Khóa hướng rồi thì không bước được nữa */
function chinhBuoc(tr, u, g, y) {
  if (g.pha !== 'tung') return; const c = u.gt.chieu.p;
  if (y.chieu === 'p' && !g.khoa && !g.buoc && tr.dungDuoc(u, 'p')) { u.hoi.p = tr.hoiCua(u, 'p'); g.buoc = { h: huongLuot(u, y), con: XOAY, t: 0 }; tr.vuaLuot(u); tr.bao('chieu', { u: u.ben, ten: 'p' }); tr.bao('haBuoc', { u: u.ben, x: u.x, z: u.z, huong: g.buoc.h, nang: true }); }
  const B = g.buoc; if (!B || B.xong) return; const d = tr.dich(u), cu = u.g; if (B.con > 0 && d.mau > 0 && !(d.vang > 0) && tr.thay(u, d)) { u.g = xoayToi(u.g, goc(u, d), Math.min(B.con, XOAY / BUOC * DT)); B.con -= Math.abs(lech(u.g, cu)); } if (truot(tr, u, B, B.h, c.dai, BUOC)) B.xong = true;
}
export default {
  id: 'harika',
  so: {
    ten: 'Harika', mau: 0xff4a4a,
    chiso: { mau: [1650, 180], smvl: [70, 3.9], giap: [33, 4], khang: [32, 1.9], tocDanh: [0.55, 1.5], tocChay: 3.3, tam: 2.4, mana: [0, 0] },
    danh: { tung: 0.34, thu: 0.34, xa: false }, noiTai: { ten: 'Lưỡi Đao Phủ', he: 1.3, tuong: 0.05 }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'tramH', ten: 'Trảm', phim: 'Q', hoi: bac(9, 7), mana: 0, tung: 1, tam: 3.5, goc: 100, day: 3.5, st: bac(130, 350), smvl: 1.3, thu: 0.42, di: 0.45, ne: true },
      s2: { kieu: 'thamDo', ten: 'Nhát Thăm Dò', phim: 'E', hoi: bac(8, 6), mana: 0, tung: 0.16, dai: 3, rong: 0.3, st: bac(50, 150), smvl: 0.5, thu: 0.2, di: 0.4 },
      s3: { kieu: 'yChiH', ten: 'Ý Chí Đao Phủ', phim: 'F', hoi: bac(15, 11), mana: 0, tung: 0.03, giay: 2, st: bac(0, 0), thu: 0.04, tuThan: true, di: 1 },
      s4: { kieu: 'phanQuyetH', ten: 'Phán Quyết Định Mệnh', phim: 'R', hoi: [100, 85, 70], mana: 0, tung: 1.2, dai: 14, rong: 1, day: 5, st: [650, 950, 1250], smvl: 2.2, thu: 0.5, ne: true },
      p: { kieu: 'chinhBuocH', ten: 'Chỉnh Bước', phim: 'Shift', luotDi: true, hoi: [6], mana: 0, tung: 0.02, dai: 1.5, thu: 0.05, tuThan: true, di: 0 },
    },
  },
  tn: u => [{ chu: u.nho.nhanhS1 ? '⚡' : u.hoi.s1 <= 0 ? '🗡' : '·', mau: u.nho.nhanhS1 ? '#ffe14d' : '#ff8a8a', n: 0, max: 0 }],
  dau(u) { Object.assign(u.nho, { yChi: 0, an: 0, nhanhS1: false, tuLuc: 0, phanLuc: 0 }); if (u.n.tramRong) Object.assign(u.gt.chieu.s1, { goc: 140, he: 0.85 }); if (u.n.luoiNang) Object.assign(u.gt.chieu.s1, { goc: 80, he: 1.2 }); if (u.n.khongLoi) u.gt.chieu.s4.tung = 0.9; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, g = u.gay; if (u.n.buocNang && u.hoi.s1 <= 0) u.nhanh.push({ m: 0.12, t: 0.01 }); if (n.yChi > tr.t || (u.n.batKhuatH && g && ['tramH', 'phanQuyetH'].includes(g.c?.kieu) && g.pha === 'tung')) canPha(u);
      if (n.yCu && n.yChi <= tr.t) { n.yCu = false; if (!(g && g.pha === 'tung')) u.khongDay = false; tr.bao('haTat', { u: u.ben }); if (u.n.kiemPhanH) { const H = vung(u, { tam: 2.8, goc: 200 }), st = 60 + 0.6 * u.cs.smvl; tr.bao('haQuet', { u: u.ben, huong: u.g, tam: 2.8 }); for (const d of tr.quetTrung(u, H, st) || []) tr.satThuong(u, d, st, 'vl', { chieu: 'mon', huong: goc(u, d) }); } }
    },
    danh(tr, u, d, o) { o.st *= u.gt.noiTai.he; },
    dapTuong(tr, u, d) { const p = u.n.tuongMau ? 0.09 : u.gt.noiTai.tuong; tr.bao('haTuong', { u: u.ben, x: d.x, z: d.z }); tr.satThuong(u, d, p * d.mauMax, 'chuan', { chieu: 'mon' }); },
    giam(tr, u) { const g = u.gay; return (u.nho.yChi > tr.t ? 0.7 : 1) * (u.n.batKhuatH && g?.pha === 'tung' && ['tramH', 'phanQuyetH'].includes(g.c?.kieu) ? 0.7 : 1); },
    biTrung(tr, u, tu, ca) { const n = u.nho; if (n.yChi > tr.t && !n.nhanhS1) { n.an += ca; if (n.an > 0.08 * u.mauMax) { n.nhanhS1 = true; tr.bao('haBung', { u: u.ben }); } } },
  },
  kieu: {
    tramH(tr, u, g, y) {
      if (!g.dat) { g.dat = true; const n = u.nho; let t = g.c.tung; if (n.nhanhS1) { t = 0.6; n.nhanhS1 = false; } else if (n.tuLuc > tr.t) t = 0.75; n.tuLuc = 0; g.c = { ...g.c, tung: t }; tr.bao('haNang', { u: u.ben, giay: t, tam: g.c.tam, goc: g.c.goc }); } const c = g.c; chinhBuoc(tr, u, g, y);
      if (g.pha === 'tung' && g.t < c.tung - KHOA && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 3.4 * DT); if (g.pha === 'tung' && !g.khoa && g.t >= c.tung - KHOA) { g.khoa = true; tr.bao('haKhoa', { u: u.ben }); }
      if (!hetDa(g)) return; const he = c.he || 1, co = quat(tr, u, g, vung(u, { tam: c.tam, goc: c.goc }), { he, sau: (d, h) => { if (u.n.hoiSinhLuc) tr.hoiMau(u, 0.07 * u.mauMax); tr.day(d, u.g + Math.max(-0.5, Math.min(0.5, lech(h, u.g))), c.day, u); } }); tr.bao('haTram', { u: u.ben, huong: u.g, tam: c.tam, goc: c.goc, trung: co }); if (!co && u.n.doanDau) u.hoi.s1 *= 0.6;
      if (u.n.songTram) hen(tr, u, 0.4, t => { if (u.mau <= 0 || u.choang > 0) return; const H = vung(u, { tam: c.tam, goc: c.goc }), st = tr.stChieu(u, 's1') * he * 0.45, trung = t.quetTrung(u, H, st); t.bao('haTram', { u: u.ben, huong: u.g, tam: c.tam, goc: c.goc, trung, hai: true }); for (const d of trung || []) t.satThuong(u, d, st, 'vl', { chieu: 's1', huong: u.g }); }); tr.thuChieu(u, g);
    },
    thamDo(tr, u, g) { if (!hetDa(g)) return; const c = g.c, co = quat(tr, u, g, vung(u, { dai: c.dai, rong: c.rong }), { sau: d => { tr.lamCham(d, 0.45, 1.2); if (u.n.tuLucH) u.nho.tuLuc = tr.t + 4; if (u.n.ghimH && !tr.mien(d)) d.camLuot = Math.max(d.camLuot, 1); } }); tr.bao('haDam', { u: u.ben, huong: u.g, dai: c.dai, trung: co }); tr.thuChieu(u, g); },
    yChiH(tr, u, g) { if (!hetDa(g)) return; const n = u.nho; n.yChi = tr.t + g.c.giay; n.yCu = true; n.an = 0; tr.bao('haYChi', { u: u.ben, giay: g.c.giay }); tr.thuChieu(u, g); },
    chinhBuocH(tr, u, g, y) { if (hetDa(g)) { g.pha = 'truot'; g.t = 0; g.h = huongLuot(u, y); tr.bao('haBuoc', { u: u.ben, x: u.x, z: u.z, huong: g.h }); } if (g.pha === 'truot' && truot(tr, u, g, g.h, g.c.dai, 0.18)) tr.thuChieu(u, g); },
    phanQuyetH(tr, u, g, y) {
      const c = g.c; if (!g.dat) { g.dat = true; u.no = c.tung + 0.6; tr.bao('haDinh', { u: u.ben, giay: c.tung, dai: c.dai, huong: u.g }); } chinhBuoc(tr, u, g, y); if (g.pha === 'tung' && g.t < c.tung - KHOA && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 2 * DT); if (g.pha === 'tung' && !g.khoa && g.t >= c.tung - KHOA) { g.khoa = true; tr.bao('haKhoa', { u: u.ben }); }
      if (!hetDa(g)) return; const co = quat(tr, u, g, vung(u, { dai: c.dai, rong: c.rong }), { quaCot: true, huong: u.g, sau: d => tr.day(d, u.g, c.day, u) }); tr.bao('haBo', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai, trung: co }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'tramRong', ten: 'Trảm Rộng', mota: 'S1 quét 140°, sát thương −15%' }, { id: 'luoiNang', ten: 'Lưỡi Nặng', mota: 'S1 +20% sát thương, chỉ còn 80°' }, { id: 'buocNang', ten: 'Bước Nặng', mota: '+12% tốc chạy khi S1 sẵn sàng' }],
    6: [{ id: 'tuLucH', ten: 'Tụ Lực', mota: 'S2 trúng thì S1 kế chỉ báo 0.75s' }, { id: 'kiemPhanH', ten: 'Kiếm Phản', mota: 'S3 kết thúc bằng một nhát quét' }, { id: 'ghimH', ten: 'Ghìm', mota: 'S2 cấm lướt 1s' }],
    9: [{ id: 'songTram', ten: 'Song Trảm', mota: '0.4s sau S1 có nhát thứ hai 45%, không đẩy' }, { id: 'doanDau', ten: 'Đoạn Đầu Đài', mota: 'S1 trượt thì hoàn 40% hồi chiêu' }, { id: 'hoiSinhLuc', ten: 'Hồi Sinh Lực', mota: 'S1 trúng hồi 7% máu' }],
    12: [{ id: 'tuongMau', ten: 'Tường Máu', mota: 'Địch đập tường mất 9% máu tối đa' }, { id: 'khongLoi', ten: 'Không Lối Thoát', mota: 'S4 chỉ báo 0.9s' }, { id: 'batKhuatH', ten: 'Bất Khuất', mota: 'Đang vung S1, S4 thì không thể cản phá, giảm 30% sát thương' }],
  },
  lenh: { ten: 'Chém!', hinh: '🪓', chieu: 's1', mota: 'Vung Trảm ngay' },
  may: { loi: ['canBang', 'laoVao', 'sanMep'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [2, 1], 6: [0, 2], 9: [2, 0], 12: [2, 0] } },
  /** Máy gặp Harika: vùng đỏ chưa khóa thì đừng phí chiêu lướt, Chỉnh Bước sẽ theo kịp; khóa hướng rồi mới lướt */
  gap(tran, u, d, m, y) { const g = d.gay; if (!y.chieu || !g || g.pha !== 'tung' || g.khoa || !['tramH', 'phanQuyetH'].includes(g.c?.kieu) || d.hoi.p > 0.4 || m.bo) return; if (u.gt.chieu[y.chieu]?.luotDi && kc(u, d) < 5 && g.c.tung - g.t - KHOA < 0.7) delete y.chieu; },
  nghi: nghiChung({
    neKhien: 3.4, cuLy: () => 2.1,
    /** Đang nâng đao: chờ sát lúc khóa hướng, thấy địch sắp thoát vùng đỏ thì bước theo, chọn chỗ mà sau lưng địch là tường hay vực */
    giua(o) {
      const { u, d, tran } = o, g = u.gay, c = g.c; if (g.pha !== 'tung' || g.khoa || g.buoc || !['tramH', 'phanQuyetH'].includes(c?.kieu) || !tran.dungDuoc(u, 'p') || d.vang > 0) return {}; const con = c.tung - KHOA - g.t; if (con > 0.4) return {};
      const S = c.kieu === 'tramH', t = con + KHOA + 0.05, D = { x: d.x + d.vx * t * 0.7, z: d.z + d.vz * t * 0.7, r: d.r }, nua = S ? c.goc * Math.PI / 360 - 0.1 : Math.atan2(c.rong, Math.max(1, kc(u, D))), lot = p => { const k = kc(p, D), l = Math.max(0, Math.abs(lech(goc(p, D), u.g)) - con * (S ? 3.4 : 2)); return [k < (S ? c.tam + d.r - 0.35 : c.dai - 1), l, k]; };
      const [gan0, l0, k0] = lot(u), v = tran.san.vuc, tot0 = gan0 && l0 < nua, day = xaTuong(tran, d, goc(u, D), c.day); if (tot0 && (day < c.day - 0.4 || o.so < 0.9)) return {}; let h = null, x = tot0 ? 1.2 : 0.2;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, p = diem(u, a, 1.5); if (xaTuong(tran, u, a, 1.5) < 1.2 || !anToan(tran, p) || (v && Math.min(tran.bien.w - Math.abs(p.x), tran.bien.h - Math.abs(p.z)) < 0.9)) continue; const [gan, l, k] = lot(p); if (!gan || l - XOAY > nua) continue; const s = 1 - (l > XOAY ? 0.4 : 0) - Math.abs(k - (S ? 2.2 : 3)) * 0.12 + (xaTuong(tran, d, goc(p, D), c.day) < c.day - 0.4 ? 0.6 : 0); if (s > x) { x = s; h = a; } }
      return h === null ? {} : { chieu: 'p', ngamDat: h };
    },
    chon(o) {
      const { u, d, k, mep, co, tran } = o, n = u.nho, nhanh = n.nhanhS1 || n.tuLuc > tran.t, luotD = d.hoi && Object.entries(d.gt.chieu).some(([t, c]) => c.luotDi && !((o.m.hoi[t] || 0) > tran.t));       // địch còn chiêu lướt không
      if (co('s4') && o.nhin && k < 9 && !o.rinh && (d.choang > 0.4 || d.troi > 0.6 || (o.chamD && !luotD && k < 6) || (o.mauD < 0.35 && !luotD))) return 's4'; if (co('s2') && mep < 2.7 && o.nhin) return 's2';
      if (co('p') && u.hoi.s1 > 2 && u.hoi.s4 > 1 && (o.batTu || dangRaChieu(o)) && mep < 3 && o.mauU < 0.7 && o.so < 0.3) { o.y.ngamDat = huongThoat(tran, u, d, 1.5); return 'p'; }
      if (co('s3') && mep < 3.4 && (u.gay || (u.hoi.s1 < 0.4 && mep < 2.6) || dangRaChieu(o))) return 's3'; if (co('s1') && mep < 2.7 && o.nhin && (nhanh || o.chamD || o.ketD || !luotD || n.yChi > tran.t + 0.6 || o.so < 0.02)) return 's1'; return null;
    },
  }),
};
function lech(a, b) { let x = (a - b) % 6.28319; if (x > Math.PI) x -= 6.28319; if (x < -Math.PI) x += 6.28319; return x; }
