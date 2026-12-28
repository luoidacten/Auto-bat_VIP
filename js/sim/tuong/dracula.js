// DRACULA, ma cà rồng. Luật theo DOT_9.md mục 1. Cắn, bám lưng, hút máu; muốn gỡ thì đẩy hắn ra hoặc lướt vào tường.
import { DT } from '../data.js';
import { goc, kc, xoayToi } from '../toan.js';
import { hetDa, bac, vung, quat, noTron, hen, ganTuong, phongToi, truot, huongLuot } from '../chieuchung.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const trang = u => u.nho.trang > 0;
const HUT = u => 0.12 + 0.006 * u.cap;
const traMau = (u, p) => { u.mau = Math.max(1, u.mau * (1 - p)); };
/** Máu hút về. Phần dư trong đêm trăng đỏ thành khiên, tối đa 20% máu (Huyết Tộc 35%) */
function hut(tr, u, v) {
  const du = tr.hoiMau(u, v, true); if (!(du > 0) || !trang(u)) return;
  const n = u.nho; if (!n.kh || n.kh.v <= 0 || !u.khien.includes(n.kh)) n.kh = tr.taoKhien(u, 0, 4); n.kh.v = Math.min((u.n.huyetToc ? 0.35 : u.gt.chieu.s4.khien) * u.mauMax, n.kh.v + du); n.kh.t = 4;
}
function batBam(tr, u, g, d, giay) { g.pha = 'bam'; g.t = 0; g.nhat = 0; g.giay = giay; g.truoc = { x: d.x, z: d.z }; g.lao = 0; u.nho.bam = { g, chac: u.n.bamChac ? 1 : 0 }; tr.bao('drBam', { u: u.ben, giay }); }
function roi(tr, u, choang) { const n = u.nho; n.bam = null; n.bamLuc = tr.t; u.xuyen = false; u.cao = 0; if (u.gay?.pha === 'bam') u.gay = null; if (choang) tr.choang(u, 0.6); tr.bao('drRoi', { u: u.ben, x: u.x, z: u.z, choang }); }
export default {
  id: 'dracula',
  so: {
    ten: 'Dracula', mau: 0xb0102a, nl: { ten: 'Máu', mau: '#ff4a5e' },
    chiso: { mau: [1480, 168], smvl: [59, 3.2], giap: [29, 3.7], khang: [32, 1.8], tocDanh: [0.7, 2.5], tocChay: 3.6, tam: 1.5, mana: [0, 0] },
    danh: { tung: 0.17, thu: 0.2, xa: false }, noiTai: { ten: 'Khát Máu' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'hutMauD', ten: 'Hút Máu', phim: 'Q', loai: 'phep', luotDi: true, hoi: bac(12, 9), mana: 0, tung: 0.16, dai: 4, st: bac(150, 360), smpt: 0.65, thu: 0.14 },
      s2: { kieu: 'mongDem', ten: 'Móng Đêm', phim: 'E', loai: 'phep', hoi: bac(6, 4), mana: 0, tung: 0.14, tam: 2.5, goc: 100, st: bac(110, 250), smpt: 0.55, thu: 0.16, di: 0.5 },
      s3: { kieu: 'bayDoi', ten: 'Bầy Dơi', phim: 'F', loai: 'phep', luotDi: true, hoi: bac(15, 11), mana: 0, tung: 0.08, giay: 1.2, dai: 5, st: bac(50, 150), thu: 0.06, tuThan: true },
      s4: { kieu: 'trangDo', ten: 'Đêm Trăng Đỏ', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 0, tung: 0.3, r: 3.5, giay: 8, khien: 0.2, st: [320, 480, 640], smpt: 1.05, thu: 0.16, tuThan: true, di: 0.4 },
    },
  },
  tn: u => [{ chu: trang(u) ? `🌕 ${Math.ceil(u.nho.trang)}` : '🩸', mau: trang(u) ? '#ff4a5e' : '#ffb0b8', n: 0, max: 0 }],
  duoc: (tr, u) => u.mau > 0.03 * u.mauMax,
  dau(u) { Object.assign(u.nho, { trang: 0, bam: null, kh: null }); if (u.n.aoChoangD) u.gt.thoat = 's3'; },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (n.trang > 0) { n.trang = Math.max(0, n.trang - DT); u.nhanh.push({ m: 0.25, t: 0.01 }); u.no = Math.max(u.no, 0.1); if (u.hoi.s1 > 3) u.hoi.s1 = 3; if (!n.trang) tr.bao('drSang', { u: u.ben }); }
      if (n.bam && u.gay !== n.bam.g) roi(tr, u, !!u.bay || u.tung > 0);                                      // bị đẩy, bị hất tung hay bị choáng thì tuột tay
    },
    biDay(tr, u) { const B = u.nho.bam; if (!B || B.chac <= 0) return; B.chac--; u.bay = null; u.gay = B.g; tr.bao('drGiu', { u: u.ben }); },
    trungDanh(tr, u, d, ca) { hut(tr, u, ca * HUT(u) * (u.mau < 0.4 * u.mauMax ? 1.5 : 1) * (trang(u) ? 2 : 1)); tr.bao('drMau', { u: u.ben, x: d.x, z: d.z, n: 2 }); },
    trungChieu(tr, u, d, k, ca) { hut(tr, u, ca * (HUT(u) * (u.mau < 0.4 * u.mauMax ? 1.5 : 1) + (k === 's1' ? 0.6 : 0)) * (trang(u) ? 2 : 1)); },
    chet(tr, u) { if (!u.n.batTuD || u.nhoTran.batTuD) return false; u.nhoTran.batTuD = true; if (u.nho.bam) roi(tr, u, false); u.gay = u.bay = null; u.vang = u.mienST = u.choang = 1.5; u.hienV = false; hen(tr, u, 1.5, () => { if (u.mau > 0) u.mau = Math.max(u.mau, 0.2 * u.mauMax); tr.bao('drTroLai', { u: u.ben, x: u.x, z: u.z }); }); tr.bao('drSuong', { u: u.ben, x: u.x, z: u.z, giay: 1.5 }); return true; },
  },
  kieu: {
    hutMauD(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { traMau(u, 0.04); g.h = u.g; g.pha = kc(u, d) - d.r < c.dai + 0.7 && tr.thay(u, d) && d.mau > 0 && !(d.vang > 0) ? 'lao' : 'nhay'; g.t = 0; tr.bao('drLao', { u: u.ben, huong: u.g }); }
      if (g.pha === 'nhay') { const het = truot(tr, u, g, g.h, c.dai, 0.26); if (d.mau > 0 && !(d.vang > 0) && kc(u, d) < u.r + d.r + 0.3) return batBam(tr, u, g, d, u.n.khatLau ? 2.8 : 2); if (het) tr.thuChieu(u, g); return; }
      if (g.pha === 'lao') { const r = phongToi(tr, u, g, d, 18, 0.45); if (r === false) return; if (r) batBam(tr, u, g, d, g.giay || (u.n.khatLau ? 2.8 : 2)); else tr.thuChieu(u, g); return; }
      if (g.pha !== 'bam') return;
      if (d.mau <= 0 || d.vang > 0) return roi(tr, u, false); if (d.bay || d.bat || d.tung > 0) return roi(tr, u, true);
      const v = Math.hypot(d.x - g.truoc.x, d.z - g.truoc.z) / DT; g.truoc = { x: d.x, z: d.z }; g.lao = v > 8 ? 0.14 : g.lao - DT; if (g.lao > 0 && ganTuong(tr, d).k < 0.35) return roi(tr, u, true);       // nạn nhân lướt chạm tường: đập kẻ bám vào đó
      u.xuyen = true; u.g = d.g; u.x = d.x - Math.sin(d.g) * 0.42; u.z = d.z - Math.cos(d.g) * 0.42; u.cao = 0.32; tr.nhich(u, 0, 0); if (!tr.mien(d)) d.cham.push({ m: u.n.nocTe ? 0.35 : 0.2, t: 0.03 }); if (u.n.tuHuyetD) tr.giamHoiMau(d, 1, 0.2);
      if (g.t >= 0.25 * (g.nhat + 1) - 1e-6) { g.nhat++; const ca = tr.gay(u, d, 's1', d.g, (u.n.nanhSac ? 1.2 : 1) / 8); tr.bao('drMau', { u: u.ben, x: d.x, z: d.z, n: 1 }); if (!ca && g.nhat === 1) return roi(tr, u, false); }
      if (g.t < g.giay - 1e-6) return; if (u.n.hutTuy && g.giay >= 2) { const l = 0.02 * d.mauMax; d.mauMax -= l; d.mau = Math.min(d.mau, d.mauMax); u.mauMax += l; tr.hoiMau(u, l, true); } u.nho.bam = null; u.nho.bamLuc = tr.t; u.xuyen = false; u.cao = 0; tr.bao('drXong', { u: u.ben, x: u.x, z: u.z }); tr.thuChieu(u, g);
    },
    mongDem(tr, u, g) { if (!hetDa(g)) return; const c = g.c; traMau(u, 0.02); const co = quat(tr, u, g, vung(u, { tam: c.tam, goc: c.goc }), { sau: d => { tr.giamHoiMau(d, 0.3, 3); } }); tr.bao('drCao', { u: u.ben, huong: u.g, tam: c.tam, trung: co }); tr.thuChieu(u, g); },
    bayDoi(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { traMau(u, 0.04); if (u.n.aoChoangD) tr.giaiKC(u); g.pha = 'doi'; g.t = 0; g.di = 0; g.h = huongLuot(u, y); tr.bao('drDoi', { u: u.ben, giay: c.giay, x: u.x, z: u.z }); } if (g.pha !== 'doi') return;
      if (g.t < c.giay) {
        u.vang = Math.max(u.vang, 0.03); u.xuyen = true; if (y.mx || y.mz) g.h = xoayToi(g.h, Math.atan2(y.mx || 0, y.mz || 0), (g.t < 0.35 ? 2 : 6) * DT); const s = Math.min(c.dai - g.di, c.dai * 1.15 / c.giay * DT); g.di += s; tr.nhich(u, Math.sin(g.h) * s, Math.cos(g.h) * s); u.g = g.h;
        if (!g.cham && kc(u, d) < u.r + d.r + 0.35 && d.mau > 0 && !(d.vang > 0)) { g.cham = true; tr.gay(u, d, 's3', g.h); tr.bao('drMau', { u: u.ben, x: d.x, z: d.z, n: 3 }); } return;
      }
      u.vang = 0; u.xuyen = false; tr.bao('drTu', { u: u.ben, x: u.x, z: u.z }); if (u.n.doiBam && u.capC.s1 && d.mau > 0 && !(d.vang > 0) && kc(u, d) < 1.7) { u.gay = { ten: 's1', c: u.gt.chieu.s1, t: 0, pha: 'lao', giay: 1, xa: 0 }; return; } tr.thuChieu(u, g);
    },
    trangDo(tr, u, g) { if (!hetDa(g)) return; const c = g.c; u.nho.trang = u.n.daTiec ? 11 : c.giay; u.hoi.s1 = Math.min(u.hoi.s1, 3); tr.bao('drTrang', { u: u.ben, x: u.x, z: u.z, r: c.r, giay: u.nho.trang }); const co = noTron(tr, u, u.x, u.z, c.r, tr.stChieu(u, 's4'), { chieu: 's4', sau: d => hut(tr, u, 0.5 * tr.stChieu(u, 's4')) }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'nanhSac', ten: 'Nanh Sắc', mota: 'Hút Máu +20% sát thương' }, { id: 'nocTe', ten: 'Nọc Tê Liệt', mota: 'Kẻ bị bám chậm 35%' }, { id: 'demDai', ten: 'Đêm Dài', mota: '+7% tốc chạy', ap: u => { u.cs.tocChay *= 1.07; } }],
    6: [{ id: 'hutTuy', ten: 'Hút Tủy', mota: 'Bám đủ 2s thì lấy 2% máu tối đa của địch tới hết hiệp' }, { id: 'doiBam', ten: 'Dơi Bám', mota: 'Bầy Dơi kết thúc trên người địch thì bám ngay 1s' }, { id: 'bamChac', ten: 'Bám Chắc', mota: 'Phải đẩy 2 lần mới gỡ được' }],
    9: [{ id: 'khatLau', ten: 'Khát Lâu', mota: 'Bám 2.8s' }, { id: 'tuHuyetD', ten: 'Tử Huyết', mota: 'Kẻ bị bám không hồi máu được' }, { id: 'aoChoangD', ten: 'Áo Choàng', mota: 'Bầy Dơi dùng được khi bị khống chế và xóa khống chế' }],
    12: [{ id: 'batTuD', ten: 'Bất Tử', mota: 'Đòn chí tử hóa sương 1.5s rồi trở lại với 20% máu, 1 lần mỗi trận' }, { id: 'huyetToc', ten: 'Huyết Tộc', mota: 'Trong Đêm Trăng Đỏ, máu hồi dư thành khiên tối đa 35%' }, { id: 'daTiec', ten: 'Dạ Tiệc', mota: 'Đêm Trăng Đỏ kéo dài 11s' }],
  },
  lenh: { ten: 'Cắn đi!', hinh: '🦇', chieu: 's1', mota: 'Lao tới bám và hút máu' },
  may: { loi: ['canBang', 'laoVao'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 1], 6: [2, 0], 9: [0, 1], 12: [2, 1] } },
  nghi: nghiChung({
    neKhien: 3.3, cuLy: o => trang(o.u) || o.u.hoi.s1 < 0.6 ? 1.3 : o.mauU < 0.3 ? 3.2 : 1.4,
    giuXa: o => o.co('s3') && o.k < 2.6 ? (o.y.ngamDat = huongThoat(o.tran, o.u, o.d, 5), 's3') : null,
    chon(o) {
      const { u, d, k, mep, co, tran } = o; if (o.mauU < 0.08 && !co('s3')) return null;
      const day = ['s1', 's2', 's3', 'p'].some(t => d.gt.chieu[t]?.day && o.hoiD(t) <= 0) && !u.n.bamChac;
      if (co('s3') && (((dangRaChieu(o) || o.ban) && k < 5 && o.so < 0.5) || (o.mauU < 0.28 && o.sat && k < 2.6))) { if (o.mauU < 0.28) o.y.ngamDat = huongThoat(tran, u, d, 5); else o.y.ngamDat = o.h; return 's3'; }
      if (co('s4') && mep < 3 && o.mauU < 0.68 && !o.rinh) return 's4';
      if (co('s1') && mep < 4.2 && o.nhin && !o.rinh && (!day || o.ketD || trang(u) || o.mauU < 0.4 || o.so < 0.05) && (ganTuong(tran, d).k > 1 || o.so < 0.06)) return 's1';
      if (co('s2') && mep < 2.1) return 's2'; if (co('s3') && k > 3.2 && k < 6 && u.hoi.s1 < 1.5 && o.nhin && !o.rinh && (u.n.doiBam || o.so < 0.05)) { o.y.ngamDat = o.h; return 's3'; } return null;
    },
  }),
};
