// CLASSIC, quả bóng đầu tiên. Luật theo DOT_10.md mục 3. Không có gì đặc biệt, chỉ là đánh càng lâu càng đau.
import { DT } from '../data.js';
import { goc, kc } from '../toan.js';
import { hetDa, bac, vung, quat, luotQua, noTron } from '../chieuchung.js';
import { nghiChung, dangRaChieu } from '../maychung.js';
const tran0 = u => u.n.khongTran ? 30 : u.gt.noiTai.max;
function them(tr, u, n) { const o = u.nho, cu = o.tang; o.tang = Math.min(tran0(u), o.tang + n); o.trungLuc = tr.t; if (o.tang !== cu) tr.bao('csTang', { u: u.ben, n: o.tang, nguong: (cu < 15 && o.tang >= 15) || (cu < tran0(u) && o.tang >= tran0(u)) }); }
const hut = (tr, u, ca) => { if (u.n.laySuc && u.nho.tang >= 20) tr.hoiMau(u, ca * 0.1, true); };
export default {
  id: 'classic',
  tap: [{ ten: '15 tầng', hinh: '🥊', lam: (tr, u) => them(tr, u, 15) }],      // nút ở Đấu Tập
  so: {
    ten: 'Classic', mau: 0xf0f0f0,
    chiso: { mau: [1520, 170], smvl: [61, 3.4], giap: [31, 3.9], khang: [32, 1.8], tocDanh: [0.7, 2.5], tocChay: 3.5, tam: 1.7, mana: [320, 40] },
    danh: { tung: 0.2, thu: 0.22 }, noiTai: { ten: 'Càng Chạm Càng Đau', moi: 0.015, max: 20, giu: 6 }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'damThang', ten: 'Đấm Thẳng', phim: 'Q', hoi: bac(6, 4), mana: 35, tung: 0.2, dai: 3, rong: 0.45, st: bac(70, 200), smvl: 0.7, thu: 0.2, di: 0.3 },
      s2: { kieu: 'lanBong', ten: 'Lăn Bóng', phim: 'E', ne: true, luotDi: true, hoi: bac(11, 8), mana: 45, tung: 0.16, dai: 5, toc: 13, rong: 0.6, day: 1.5, st: bac(60, 180), smvl: 0.55, thu: 0.16 },
      s3: { kieu: 'phongLen', ten: 'Phồng Lên', phim: 'F', hoi: bac(14, 10), mana: 45, tung: 0.08, giay: 1.5, giam: 0.35, no: 2.5, day: 1.5, st: bac(40, 120), smvl: 0.3, thu: 0.2, di: 0.6, tuThan: true },
      s4: { kieu: 'chamCuoi', ten: 'Cú Chạm Cuối', phim: 'R', ne: true, luotDi: true, hoi: [90, 75, 60], mana: 100, tung: 0.35, dai: 6, toc: 21, rong: 0.6, choang: 0.7, moi: 0.03, st: [430, 630, 830], smvl: 1.5, thu: 0.35 },
    },
  },
  tn: u => [{ chu: String(u.nho.tang || 0), mau: u.nho.tang >= 15 ? '#e02a2a' : '#2a2840' }, { n: u.nho.tang || 0, max: tran0(u), mau: u.nho.tang >= 15 ? '#ff5a4a' : '#ffffff' }],
  dau(u) { Object.assign(u.nho, { tang: u.n.khoiDauNong ? 10 : 0, trungLuc: 0, tut: 0, cuu: false }); },
  noi: {
    buoc(tr, u) {
      const o = u.nho, giu = u.n.nhoDon ? 9 : u.gt.noiTai.giu; if (o.tang > 0 && tr.t - o.trungLuc > giu) { if ((o.tut += DT) >= 0.2) { o.tut = 0; o.tang--; } } else o.tut = 0;
      if (u.n.batDiet && !o.cuu && u.mau > 0 && u.mau < 0.2 * u.mauMax && o.tang) { o.cuu = true; tr.taoKhien(u, 0.01 * o.tang * u.mauMax, 5); tr.bao('csCuu', { u: u.ben, x: u.x, z: u.z }); }
    },
    nhan: (tr, u) => 1 + u.gt.noiTai.moi * u.nho.tang,
    giam: (tr, u) => u.gay?.pha === 'phong' ? 1 - u.gt.chieu.s3.giam : 1,
    trungDanh(tr, u, d, ca) { if (!d.gt) return; them(tr, u, 1); hut(tr, u, ca); }, trungChieu(tr, u, d, k, ca) { them(tr, u, k === 's1' ? 2 : 1); hut(tr, u, ca); },
    biTrung(tr, u, tu, ca, chieu) { if (u.n.danHoi && u.gay?.pha === 'phong' && tu && !['mon', 'dot', 'lua'].includes(chieu)) tr.satThuong(u, tu, ca * 0.25, 'vl', { chieu: 'mon' }); },
  },
  kieu: {
    damThang(tr, u, g) {
      if (hetDa(g)) { g.pha = 'dam'; g.t = 0; g.n = 0; } if (g.pha !== 'dam') return; const c = g.c, so = u.n.damDoi ? 2 : 1;
      if (g.n < so && g.t >= g.n * 0.2) { tr.bao('csDam', { u: u.ben, x: u.x, z: u.z, huong: u.g, n: g.n, tang: u.nho.tang }); quat(tr, u, g, vung(u, { dai: c.dai, rong: c.rong }), { huong: u.g, he: g.n ? 0.4 : 1 }); g.n++; } if (g.n >= so && g.t >= (so - 1) * 0.2 + 0.05) tr.thuChieu(u, g);
    },
    lanBong(tr, u, g) {
      const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.nay = u.n.nayMai ? 3 : 1; g.lan = 0; tr.bao('csLan', { u: u.ben, huong: u.g }); } if (g.pha !== 'lao') return; u.khongDay = true;
      const xong = luotQua(tr, u, g, { dai: c.dai, toc: c.toc, rong: c.rong }, d => { if (tr.gay(u, d, 's2', u.g, g.lan ? 0.6 : 1)) { if (u.n.bongThep) tr.choang(d, 0.5); tr.day(d, u.g, c.day, u); } }); if (!xong) return;
      const v = g.di < c.dai - 0.05 || g.nay ? tr.chamVat({ x: u.x + Math.sin(u.g) * 0.12, z: u.z + Math.cos(u.g) * 0.12, r: u.r }) : null, vao = v && v.vat !== 'mep' ? Math.sin(u.g) * v.nx + Math.cos(u.g) * v.nz : 0;
      if (vao < -0.3 && g.nay > 0) { g.nay--; g.lan++; g.di = 0; g.trungNguoi = false; u.g = Math.atan2(Math.sin(u.g) - 2 * vao * v.nx, Math.cos(u.g) - 2 * vao * v.nz); tr.bao('csNay', { u: u.ben, x: u.x - v.nx * u.r, z: u.z - v.nz * u.r, nx: v.nx, nz: v.nz, huong: u.g }); return; }
      u.khongDay = false; tr.thuChieu(u, g);
    },
    phongLen(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'phong'; g.t = 0; tr.bao('csPhong', { u: u.ben, giay: c.giay }); } if (g.pha !== 'phong') return; u.khongDay = true;
      if (g.t < c.giay && !(y.chieu === 's3' && g.t > 0.4)) return; u.khongDay = false; tr.bao('csXi', { u: u.ben, x: u.x, z: u.z, r: c.no }); noTron(tr, u, u.x, u.z, c.no, tr.stChieu(u, 's3'), { loai: 'vl', chieu: 's3', day: c.day }); tr.thuChieu(u, g);
    },
    chamCuoi(tr, u, g) {
      const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.k = u.nho.tang; u.no = 0.6; tr.bao('csLao', { u: u.ben, huong: u.g, n: g.k }); } if (g.pha !== 'lao') return; u.khongDay = true;
      const xong = luotQua(tr, u, g, { dai: c.dai, toc: c.toc, rong: c.rong, dung: true }, d => { g.trung = d; }); if (!xong) return; u.khongDay = false; const d = g.trung;
      if (d) { tr.bao('csCuoi', { u: u.ben, x: d.x, z: d.z, huong: u.g, n: g.k }); if (tr.gay(u, d, 's4', u.g, 1 + c.moi * g.k)) { tr.choang(d, c.choang); if (u.n.huyenThoai) { if (g.k >= tran0(u)) u.hoi.s4 *= 0.5; them(tr, u, 4); } } } tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'nhoDon', ten: 'Nhớ Đòn', mota: 'Giữ tầng 9s thay vì 6s' }, { id: 'chacNich', ten: 'Chắc Nịch', mota: '+200 máu', ap(u) { u.mauMax += 200; u.mau += 200; } }, { id: 'nhanhNhen', ten: 'Nhanh Nhẹn', mota: '+8% tốc chạy', ap(u) { u.cs.tocChay *= 1.08; } }],
    6: [{ id: 'nayMai', ten: 'Nảy Mãi', mota: 'Lăn Bóng nảy tới 3 lượt' }, { id: 'damDoi', ten: 'Đấm Đôi', mota: 'Đấm Thẳng hai cú, cú sau 40%' }, { id: 'danHoi', ten: 'Đàn Hồi', mota: 'Phồng Lên phản 25% sát thương' }],
    9: [{ id: 'khongTran', ten: 'Không Trần', mota: 'Tối đa 30 tầng' }, { id: 'laySuc', ten: 'Lấy Sức', mota: 'Từ 20 tầng: hút máu 10%' }, { id: 'bongThep', ten: 'Bóng Thép', mota: 'Lăn Bóng choáng 0.5s' }],
    12: [{ id: 'huyenThoai', ten: 'Huyền Thoại', mota: 'Cú Chạm Cuối trúng: +5 tầng, đủ tầng thì hoàn 50% hồi' }, { id: 'khoiDauNong', ten: 'Khởi Đầu Nóng', mota: 'Bắt đầu hiệp với 10 tầng' }, { id: 'batDiet', ten: 'Bất Diệt', mota: 'Dưới 20% máu: khiên 1% máu mỗi tầng (1 lần mỗi hiệp)' }],
  },
  lenh: { ten: 'Đấm đi!', hinh: '👊', chieu: 's1', mota: 'Đấm Thẳng ngay' },
  may: { loi: ['canBang', 'laoVao'], phep: ['thieuDot', 'thanhTay'], nhanh: { 3: [1, 0], 6: [1, 2], 9: [0, 2], 12: [1, 0] } },
  nghi: nghiChung({
    neKhien: 3.6, cuLy: o => 1.4,
    giua(o) { const g = o.u.gay; return g.pha === 'phong' && g.t > 0.45 && o.mep < 1.9 && !o.thay && o.so < 0.25 ? { chieu: 's3' } : {}; },
    chon(o) {
      const { u, d, k, mep, co, tran } = o, T = u.nho.tang, coDich = mep < 4.4 && Math.abs(Math.sin(goc(u, d) - o.h)) < 0.2;
      if (co('s4') && !o.rinh && mep < 5.2 && o.nhin && (o.chet('s4', 1 + 0.03 * T) || (T >= 12 && (o.ketD || o.mauD < 0.7)))) return 's4';
      if (co('s3') && mep < 3.2 && (dangRaChieu(o) && o.so < 0.7 || (o.mauU < 0.75 && mep < 1.8 && o.so < 0.12) || (tran.san.vuc && o.lui < 1.6 && mep < 1.8))) return 's3';
      if (co('s1') && mep < 2.6 && !o.truocKhien) return 's1'; if (co('s2') && o.nhin && (coDich ? mep > 1.6 || o.tuongD < 1.8 || o.ketD : false)) return 's2'; return null;
    },
  }),
};
