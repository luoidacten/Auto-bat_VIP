// DR. CAELUS, nhà tính toán thời không. Luật theo DOT_6.md mục 4. Ghi lại vị trí và máu của cả hai trong 3 giây gần nhất để tua.
import { DT } from '../data.js';
import { goc, kc, diem, lechGoc } from '../toan.js';
import { hetDa, bac, quat, vung, trongSan, diemNgam, baoVung, noTron, hen } from '../chieuchung.js';
import { nghiChung, xaTuong } from '../maychung.js';
const LUI = 30;                                                                                     // 30 mẫu, mỗi mẫu 0,1 giây
const trongMT = (tr, u, p) => tr.vat.find(v => v.loai === 'maTranC' && v.u === u.ben && !v.het && kc(v, p) < v.r + p.r);
/** Dời người về một chỗ cũ, kèm vệt bóng */
function tua(tr, u, x, V, giay) { const x0 = x.x, z0 = x.z; tr.ngat(x, 'tua'); x.bay = x.bat = null; x.quaMep = false; const p = trongSan(tr, V); x.x = p.x; x.z = p.z; tr.nhich(x, 0, 0); x.x0 = x.x; x.z0 = x.z; tr.bao('caTua', { u: u.ben, ai: x.ben, x: x0, z: z0, x1: x.x, z1: x.z, giay }); }
function tuaMinh(tr, u, he) { const V = u.nho.vet.at(-LUI) || u.nho.vet[0]; if (!V) return; tua(tr, u, u, V, 3); tr.giaiKC(u); tr.hoiMau(u, Math.max(0, V.mau - u.mau) * he); }
export default {
  id: 'caelus',
  so: {
    ten: 'Dr. Caelus', mau: 0x4ad0ff,
    chiso: { mau: [1380, 160], smvl: [52, 2.8], giap: [24, 3.6], khang: [31, 1.5], tocDanh: [0.62, 1.5], tocChay: 3.35, tam: 5.8, mana: [420, 50] },
    danh: { tung: 0.22, thu: 0.2, xa: true, tocDan: 20 }, noiTai: { ten: 'Điểm Xác Suất' }, uuTien: ['s3', 's1', 's2'],
    chieu: {
      s1: { kieu: 'maTran', ten: 'Ma Trận', phim: 'Q', loai: 'phep', hoi: bac(12, 9), mana: 60, tung: 0.14, xa: 8, vungXa: 2.5, bao: 0.6, choang: 0.9, st: bac(70, 210), smpt: 0.55, thu: 0.14 },
      s2: { kieu: 'phanXaC', ten: 'Phản Xạ Lượng Tử', phim: 'E', loai: 'phep', hoi: bac(14, 10), mana: 50, tung: 0.05, giay: 2, st: bac(60, 180), smpt: 0.4, thu: 0.08, tuThan: true, di: 0.6 },
      s3: { kieu: 'tiaRa', ten: 'Tia Phân Rã', phim: 'F', loai: 'phep', hoi: bac(9, 7), mana: 60, tung: 0.5, dai: 10, rong: 0.35, st: bac(90, 250), smpt: 0.75, thu: 0.22, di: 0.25 },
      s4: { kieu: 'nghichDao', ten: 'Nghịch Đảo', phim: 'R', loai: 'phep', hoi: [110, 95, 80], mana: 100, tung: 0.12, tamXa: 8, bao: 0.5, hoiLai: [0.5, 0.65, 0.8], st: [250, 375, 500], smpt: 0.8, thu: 0.16 },
    },
  },
  tn: u => [{ n: Math.floor(u.nho.diem / 10), max: 10, mau: u.nho.diem >= 100 ? '#ffe14d' : '#4ad0ff' }],
  dau(u) { Object.assign(u.nho, { diem: 0, vet: [], vetD: [], moc: 0, manh: -1, manaG: Object.fromEntries(['s1', 's2', 's3', 's4'].map(k => [k, u.gt.chieu[k].mana])) }); if (u.n.buocNhayC) u.cs.tocChay *= 1.08; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, d = tr.dich(u), he = u.n.duLieu ? 1.5 : 1; if ((n.moc -= DT) <= 0) { n.moc = 0.1; for (const [a, x] of [[n.vet, u], [n.vetD, d]]) { a.push({ x: x.x, z: x.z, mau: x.mau }); if (a.length > LUI + 1) a.shift(); } }
      const cu = n.diem; if (d.mau > 0 && kc(u, d) < 10) { if (Math.hypot(d.vx || 0, d.vz || 0) > 0.8) n.diem += 4 * he * DT; const g = d.gay; if (g && g !== n.gayD && g.c?.luotDi) { n.gayD = g; n.diem += 10 * he; n.luotD = tr.t; tr.bao('caGhi', { u: u.ben, x: d.x, z: d.z }); } }
      n.diem = Math.min(100, n.diem); if (cu < 100 && n.diem >= 100) tr.bao('caDay', { u: u.ben }); for (const k in n.manaG) u.gt.chieu[k].mana = n.diem >= 100 ? 0 : n.manaG[k];
      if (u.n.khoiDong && !n.khoiDong && u.mau > 0 && u.mau < 0.2 * u.mauMax) { n.khoiDong = true; tuaMinh(tr, u, 0.65); }
    },
    dungChieu(tr, u, ten) { if (u.nho.diem >= 100 && ten in u.nho.manaG) { u.nho.diem = 0; u.nho.manh = u.soChieu; tr.bao('caXa', { u: u.ben }); } },
    nhan(tr, u, d, { chieu, phu }) { return (!phu && chieu !== 'danh' && u.nho.manh === u.soChieu ? 1.25 : 1) * (u.n.diemYeu && tr.t - (u.nho.luotD ?? -9) < 2 ? 1.1 : 1); },
  },
  kieu: {
    maTran(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), r = u.n.cuongHoa ? 3 : c.vungXa, bao = u.n.duDoan ? 0.4 : c.bao, st = tr.stChieu(u, 's1'); baoVung(tr, u, p, r, bao, 1.8); tr.bao('caLuoi', { u: u.ben, x: p.x, z: p.z, r, giay: bao });
      hen(tr, u, bao, t => { t.bao('caSap', { u: u.ben, x: p.x, z: p.z, r }); noTron(t, u, p.x, p.z, r, st, { chieu: 's1', sau: d => t.choang(d, c.choang) }); t.themVat({ loai: 'maTranC', u: u.ben, x: p.x, z: p.z, r, nguy: r, nguyNang: 0.3, song: 3, dat: false, buoc(q, v) { const d = q.dich(u); if (d.mau > 0 && !(d.vang > 0) && !q.mien(d) && kc(d, v) < r + d.r * 0.5) d.camLuot = Math.max(d.camLuot, 0.05); } }); }); tr.thuChieu(u, g);
    },
    phanXaC(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; if (u.nho.tam) u.nho.tam.het = 'tan';
      u.nho.tam = tr.themVat({ loai: 'tamC', u: u.ben, x: u.x, z: u.z, r: 1.6, song: c.giay, dat: false, hai: !!u.n.tuongLua, buoc(t, v) { v.x = u.x; v.z = u.z; v.g = goc(u, t.dich(u)); if (u.mau <= 0) return v.het = 'tan'; for (const p of t.dan) { if ((p.u - u.ben) % 2 === 0 || p.het || p.cung || Math.hypot(p.x - u.x, p.z - u.z) > v.r) continue; const a = Math.abs(lechGoc(goc(u, p), v.g)); if (a > 1.25 && !(v.hai && a > 1.9)) continue; p.het = true; t.bao('phaDan', { u: u.ben, x: p.x, z: p.z, huong: p.huong }); t.bao('caChan', { u: u.ben, x: p.x, z: p.z }); if (u.n.hapThuC) t.taoKhien(u, 0.4 * (p.st || p.stVat || 40), 3); } } });
      tr.moLai(u, 's2', c.giay, { kieu: 'dayTam', tung: 0.06, thu: 0.16, loai: 'phep' }); tr.bao('caTam', { u: u.ben, giay: c.giay }); tr.thuChieu(u, g);
    },
    dayTam(tr, u, g) { if (!hetDa(g)) return; if (u.nho.tam) u.nho.tam.het = 'day'; tr.bao('caDayTam', { u: u.ben, huong: u.g }); quat(tr, u, g, vung(u, { r: 3.1, goc: 110 }), { huong: u.g, sau: d => tr.day(d, u.g, 2.5, u) }); tr.thuChieu(u, g); },
    tiaRa(tr, u, g, y) {
      const c = g.c; if (g.pha === 'tung' && !g.bao) { g.bao = true; tr.bao('caTu', { u: u.ben, giay: c.tung }); } if (g.pha === 'tung' && g.t < c.tung * 0.7 && y.ngam !== undefined) u.g = y.ngam; if (!hetDa(g)) return;
      const d = tr.dich(u), mt = trongMT(tr, u, d); tr.bao('caTia', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai }); quat(tr, u, g, vung(u, { dai: c.dai, rong: c.rong }), { he: mt ? 1.25 : 1, huong: u.g, sau: q => { tr.bao('caRa', { u: u.ben, x: q.x, z: q.z, to: !!mt }); if (mt) mt.song += 1; } }); tr.thuChieu(u, g);
    },
    /** Ngắm về phía địch thì tua địch, ngắm chỗ khác thì tua chính mình */
    nghichDao(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, i = u.capC.s4 - 1, minh = kc(u, d) > c.tamXa + 0.5 || d.mau <= 0 || d.vang > 0 || !tr.thay(u, d) || Math.abs(lechGoc(goc(u, d), u.g)) > 1.05; u.no = 0.9;
      if (minh) { tuaMinh(tr, u, c.hoiLai[i]); u.g = goc(u, d); return tr.thuChieu(u, g); }
      const st = tr.stChieu(u, 's4'); tr.bao('caKhoa', { u: u.ben, giay: c.bao }); hen(tr, u, c.bao, t => { if (d.mau <= 0 || d.vang > 0) return; const V = u.nho.vetD.at(-LUI) || u.nho.vetD[0]; const duoc = !t.mien(d) && !(d.neo > 0) && !d.khongDay; if (!t.satThuong(u, d, st, 'phep', { chieu: 's4', huong: goc(u, d) }) || d.mau <= 0) return; if (duoc && V) tua(t, u, d, V, 3); t.lamCham(d, 0.4, 2); if (u.n.khoaC) d.camLuot = Math.max(d.camLuot, 2); if (u.n.vongLap) { u.hoi.s1 = u.hoi.s3 = 0; } }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'duLieu', ten: 'Dữ Liệu', mota: 'Điểm tích nhanh +50%' }, { id: 'buocNhayC', ten: 'Bước Nhảy', mota: '+8% tốc chạy' }, { id: 'cuongHoa', ten: 'Cường Hóa', mota: 'S1 rộng 3 đv' }],
    6: [{ id: 'khoaC', ten: 'Khóa', mota: 'Kẻ bị tua cấm lướt 2s' }, { id: 'tuongLua', ten: 'Tường Lửa', mota: 'S2 chắn cả trước lẫn sau' }, { id: 'hapThuC', ten: 'Hấp Thụ', mota: 'S2 chặn đạn cho khiên bằng 40% sức đạn' }],
    9: [{ id: 'baoMon', ten: 'Bào Mòn', mota: 'Xuyên thêm 25% kháng phép', ap(u) { u.cs.xuyenPhep = 1 - (1 - u.cs.xuyenPhep) * 0.75; } }, { id: 'duDoan', ten: 'Dự Đoán', mota: 'S1 chỉ báo trước 0.4s' }, { id: 'diemYeu', ten: 'Điểm Yếu', mota: '+10% sát thương lên kẻ vừa lướt' }],
    12: [{ id: 'khoiDong', ten: 'Khởi Động Lại', mota: 'Dưới 20% máu tự tua mình (1 lần mỗi hiệp)' }, { id: 'vongLap', ten: 'Vòng Lặp', mota: 'S4 lên địch làm mới S1 và S3' }, { id: 'toiUu', ten: 'Tối Ưu', mota: '+20 tăng tốc chiêu', ap(u) { u.cs.tangToc += 20; } }],
  },
  lenh: { ten: 'Tua lại!', hinh: '⏳', chieu: 's4', mota: 'Nghịch Đảo ngay' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [2, 0], 6: [0, 2], 9: [1, 0], 12: [0, 1] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: () => 5.9,
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, V = n.vet[0], VD = n.vetD[0], mat = V ? (V.mau - u.mau) / u.mauMax : 0, nguy = o.sat && k < 2.8;
      if (co('s4')) { if (mat > 0.28 && o.mauU < 0.6) { o.y.ngamDat = o.h + Math.PI; return 's4'; } if (VD && k < 7.8 && !o.rinh && o.mauD < 0.85) { const cu = kc(VD, u); if ((o.sat && k < 3.4 && cu > k + 2) || o.chet('s4', 0.95) || (!o.sat && o.mauD < 0.35)) return 's4'; } }
      if (o.lai('s2') && k < 3 + d.r - 0.3 && (nguy || o.tuongD < 2.6)) return 's2';
      if (co('s3') && o.nhin && k < 9 && (o.ketD || trongMT(tran, u, d) || (o.chamD && k > 3) || (k > 4 && o.so < 0.05))) return 's3';
      if (co('s1') && k < 7.6 && !o.rinh) { const vx = d.vx || 0, vz = d.vz || 0, p = { x: d.x + vx * 0.5, z: d.z + vz * 0.5 }; o.y.ngamDat = goc(u, p); o.y.xa = kc(u, p); return 's1'; }
      if (co('s2') && ((o.ban && k > 2) || (nguy && !(u.hoi.s1 <= 0)))) return 's2'; return null;
    },
  }),
};
