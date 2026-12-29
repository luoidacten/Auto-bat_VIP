// RYOMA, kiếm khách liên hoàn. Luật theo LAM_LAI.md mục 6 (bản cũ ở 6_TUONG_MAU.md).
import { goc, kc, lechGoc } from '../toan.js';
import { hetDa, vung, quat, luotQua, hien } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
const CAP = { s1s1: 'TRÒN', s1s2: 'LƯỚT', s1s3: 'ẢNH', s2s2: 'XUYÊN', s2s3: 'XUNG', s3s3: 'CHÉO' };

/** Nổ combo theo cặp chiêu */
function noCombo(tr, u, cap, k) {
  const n = u.nho, co3 = cap.includes('s3'), rong = co3 && u.n.hTrungKich ? 1.35 : 1, he = co3 && u.n.hTrungKich ? 1.5 : 1, d = tr.dich(u);
  if (kc(u, d) < 6 && d.mau > 0 && tr.thay(u, d)) u.g = goc(u, d);
  if (cap === 's1s2') for (let i = 0; i < 12 && kc(u, d) > 1.3; i++) tr.nhich(u, Math.sin(u.g) * 0.14, Math.cos(u.g) * 0.14);
  const giua = n.lan || [u, u], H = { s1s1: { x: u.x, z: u.z, r: 3 }, s1s2: { x: u.x, z: u.z, r: 2 }, s1s3: { x: u.x + Math.sin(u.g) * 1.2, z: u.z + Math.cos(u.g) * 1.2, r: 2.1 * rong }, s2s2: vung(u, { dai: 4.5, rong: 0.45 }), s2s3: vung(u, { dai: 5 * rong, rong: 0.6 }), s3s3: { x: (giua[0].x + giua[1].x) / 2, z: (giua[0].z + giua[1].z) / 2, r: 2 * rong } }[cap];
  const st = (30 + 4 * u.cap + 0.3 * u.cs.smvl) * he, tr1 = tr.quetTrung(u, H, st, { quaCot: true }); tr.bao('ryCombo', { u: u.ben, cap, chu: CAP[cap], H, trung: tr1 });
  n.kk = Math.min(3, n.kk + 1); tr.bot(u, 's4', u.n.tamKiem ? 5 : 3); if (u.n.hopNhat) tr.traLuot(u, u.luot.s1.n <= u.luot.s2.n ? 's1' : 's2');
  for (const d of tr1 || []) { const h = H.dai ? u.g : goc(u, d); if (!tr.satThuong(u, d, st, 'vl', { chieu: k, huong: h })) continue;
  if (cap === 's2s2') { tr.choang(d, 0.5); if (u.n.chanXung) n.ke = 1.4; } if (cap === 's2s3') tr.day(d, h, 1.5, u); if (cap === 's3s3') tr.lamCham(d, 0.4, 1.5); }
}

const RYOMA = {
  id: 'ryoma',
  so: {
    ten: 'Ryoma', mau: 0xff5a7a,
    chiso: { mau: [1500, 175], smvl: [60, 3.3], giap: [31, 3.8], khang: [32, 2], tocDanh: [0.72, 2.5], tocChay: 3.55, tam: 1.6, mana: [0, 0] },
    danh: { tung: 0.22, thu: 0.24, xa: false }, noiTai: { ten: 'Liên Hoàn' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'nhatDao', ten: 'Nhất Đao', phim: 'Q', luot: 2, hoi: [4, 3.8, 3.6, 3.5, 3.4], mana: 0, tung: 0.12, tam: 2.2, goc: 140, st: [50, 70, 90, 110, 130], smvl: 0.5, thu: 0.2 },
      s2: { kieu: 'dotThich', ten: 'Đột Thích', phim: 'E', luot: 2, hoi: [7, 6.5, 6, 5.5, 5], mana: 0, tung: 0.12, dai: 4, rong: 0.35, st: [40, 60, 80, 100, 120], smvl: 0.55, day: 0.6, thu: 0.22 },
      s3: { kieu: 'thuanBo', ten: 'Thuấn Bộ', phim: 'F', luot: 2, luotDi: true, hoi: [8, 7.5, 7, 6.5, 6], mana: 0, tung: 0.04, dai: 3.5, rong: 0.5, toc: 30, st: [40, 60, 80, 100, 120], smvl: 0.35, thu: 0.12 },
      s4: { kieu: 'voAnh', ten: 'Vô Ảnh Trảm', phim: 'R', hoi: [90, 75, 60], mana: 0, tung: 0.5, tam: 5, nhat: [40, 60, 80], nhatSmvl: 0.18, st: [250, 375, 500], smvl: 0.9, mauMat: 0.15, day: 3, thu: 0.45 },
      p: { kieu: 'kiemKhi', ten: 'Kiếm Khí', phim: 'Shift', hoi: [1], mana: 0, tung: 0.08, dai: 7, rong: 0.45, tocDan: 19, st0: 22, stCap: 2, smvl: 0.4, thu: 0.15 },
    },
  },
  tn: u => [{ n: u.nho.kk, max: 3, mau: '#ff5a7a' }],
  dau(u) { u.nho.kk = 0; },
  duoc: (tr, u, k) => k === 'p' ? u.nho.kk > 0 : k === 's4' ? kc(u, tr.dich(u)) - 0.5 <= 5 && !(tr.dich(u).vang > 0) && tr.thay(u, tr.dich(u)) : true,
  noi: {
    dungChieu(tr, u, k) {
      if (k === 'p' || k === 's4') return; const n = u.nho; if (k === 's3') n.lan = [n.lan?.[1] || u, { x: u.x + Math.sin(u.g) * 1.7, z: u.z + Math.cos(u.g) * 1.7 }];
      if (n.truoc && tr.t - n.truocLuc < 2) { n.cho = { cap: [n.truoc, k].sort().join(''), k }; n.truoc = null; } else { n.truoc = k; n.truocLuc = tr.t; }
    },
    buoc(tr, u) { const c = u.nho.cho; if (!c || (u.gay && u.gay.pha !== 'thu')) return; u.nho.cho = null; if (!u.choang && !u.bay) noCombo(tr, u, c.cap, c.k); },
    /** Hút máu sẵn có 8% +0,4% mỗi cấp; riêng Kiếm Khí hồi trọn sát thương, không cộng thêm */
    daGay(tr, u, d, ca, chieu) { if (ca <= 0 || chieu === 'dot') return; const kk = chieu === 'p'; tr.hoiMau(u, ca * (kk ? 1 : 0.08 + 0.004 * u.cap), !kk); if (kk) tr.bao('ryHut', { u: u.ben, d: d.ben }); },
    danh(tr, u, d, o) { if (u.nho.ke) { o.st *= u.nho.ke; u.nho.ke = 0; } },
  },
  kieu: {
    nhatDao(tr, u, g) { if (!hetDa(g)) return; const H = vung(u, { tam: g.c.tam, goc: g.c.goc }); tr.bao('ryChem', { u: u.ben, huong: u.g, trung: quat(tr, u, g, H) }); tr.thuChieu(u, g); },
    dotThich(tr, u, g) { if (!hetDa(g)) return; const H = vung(u, { dai: g.c.dai, rong: g.c.rong }); tr.bao('ryDam', { u: u.ben, huong: u.g, dai: g.c.dai, trung: quat(tr, u, g, H, { sau: (d, h) => tr.day(d, h, g.c.day, u) }) }); tr.thuChieu(u, g); },
    thuanBo(tr, u, g) {
      if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.cu = { x: u.x, z: u.z }; tr.bao('ryLuot', { u: u.ben, huong: u.g, dai: g.c.dai }); }
      if (g.pha === 'lao' && luotQua(tr, u, g, g.c, d => tr.gay(u, d, 's3', u.g))) { if (u.n.theThanR) tr.moLai(u, 's3', 1.5, { kieu: 'giatVe', tung: 0.05, thu: 0.12 }, g.cu); tr.thuChieu(u, g); }
    },
    giatVe(tr, u, g) { if (!hetDa(g)) return; const H = { x: u.x, z: u.z, r: 2 }; tr.bao('ryCombo', { u: u.ben, cap: 'anh', H, trung: quat(tr, u, g, H, { ten: 's3' }) }); hien(tr, u, g.L.x, g.L.z); RYOMA.noi.dungChieu(tr, u, 's3'); tr.thuChieu(u, g); },
    /** Cư Hợp: tra kiếm rồi lướt chém xuyên */
    cuHop(tr, u, g, y) { if (g.pha === 'tung' && y.ngam !== undefined) u.g = y.ngam; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('ryLuot', { u: u.ben, huong: u.g, dai: g.c.dai, to: true }); } if (g.pha === 'lao' && luotQua(tr, u, g, g.c, d => tr.gay(u, d, 's2', u.g, 1.6))) tr.thuChieu(u, g); },
    kiemKhi(tr, u, g) {
      if (!hetDa(g)) return; u.nho.kk--; const st = tr.stChieu(u, 'p'), nhom = { n: 0 };
      for (const l of u.n.tamTrong ? [0, -0.24, 0.24] : [0]) tr.banTen(u, { loai: 'p', hinh: 'kiemKhi', huong: u.g + l, toc: g.c.tocDan, dai: g.c.dai, rong: g.c.rong, st: 0, xuyen: true, khiBay: (t, _, p) => t.phaDan(u, { x: p.x, z: p.z, r: 0.6 }), khiTrung(t, _, d, p) { t.satThuong(u, d, st * (nhom.n++ ? 0.5 : 1), 'vl', { chieu: 'p', huong: p.huong, ma: p.ma }); if (u.n.xuyenGiac) t.camLang(d, 0.75); } });
      if (u.n.voTan && tr.t >= (u.nho.voTan || 0)) { u.nho.voTan = tr.t + 3; tr.traLuot(u, 's3'); } tr.thuChieu(u, g);
    },
    voAnh(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { if (d.mau <= 0 || d.vang > 0 || kc(u, d) - d.r > c.tam + 1.5) return tr.thuChieu(u, g); g.pha = 'tram'; g.t = 0; g.n = 0; g.huong = goc(u, d); u.vang = 1.35; u.no = 1.4; tr.bao('ryVoAnh', { u: u.ben }); }
      if (g.pha !== 'tram') return; u.vang = Math.max(u.vang, 0.05); u.x = d.x; u.z = d.z;
      if (g.n < 5 && g.t >= 0.12 + g.n * 0.16) { g.n++; tr.bao('ryNhat', { u: u.ben, n: g.n }); tr.satThuong(u, d, c.nhat[u.capC.s4 - 1] + c.nhatSmvl * u.cs.smvl, 'vl', { chieu: 's4', huong: g.huong + g.n * 1.26 }); }
      if (g.t < 1.2 && d.mau > 0) return; u.vang = 0; hien(tr, u, d.x - Math.sin(g.huong) * 1.1, d.z - Math.cos(g.huong) * 1.1); u.g = goc(u, d); tr.bao('ryKet', { u: u.ben });
      if (d.mau > 0) { tr.gay(u, d, 's4', g.huong); tr.day(d, g.huong, c.day, u); } tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'luuThuy', ten: 'Lưu Thủy', mota: 'Thuấn Bộ nạp nhanh hơn 1,5s', ap(u) { const c = u.gt.chieu.s3; c.hoi = c.hoi.map(x => x - 1.5); } }, { id: 'khaiKiem', ten: 'Khai Kiếm', mota: 'Nhất Đao xa hơn 20%', ap(u) { u.gt.chieu.s1.tam *= 1.2; } }, { id: 'thauKinh', ten: 'Thấu Kính', mota: 'Đột Thích xa hơn 25%', ap(u) { u.gt.chieu.s2.dai *= 1.25; } }],
    6: [{ id: 'hTrungKich', ten: 'Hư Ảnh Trùng Kích', mota: 'Combo có Thuấn Bộ rộng +35%, mạnh +50%' }, { id: 'xuyenGiac', ten: 'Trảm Khí Xuyên Giác', mota: 'Kiếm Khí câm lặng 0,75s' }, { id: 'chanXung', ten: 'Chấn Xung Lực', mota: 'Sau hai lần Đột Thích, đòn đánh kế +40%' }],
    9: [{ id: 'tamKiem', ten: 'Tâm Kiếm Độc Tôn', mota: 'Combo giảm 5s hồi chiêu cuối thay vì 3s' }, { id: 'theThanR', ten: 'Thế Thân', mota: 'Trong 1,5s sau Thuấn Bộ, dùng lại để giật về chỗ cũ, tàn ảnh chém quét' }, { id: 'voTan', ten: 'Kiếm Vô Tận', mota: 'Dùng Kiếm Khí hồi 1 lượt Thuấn Bộ (mỗi 3s)' }],
    12: [{ id: 'tamTrong', ten: 'Tam Trọng Trảm Khí', mota: 'Kiếm Khí thành 3 luồng, từ luồng thứ hai còn 50%' }, { id: 'cuHop', ten: 'Cư Hợp', mota: 'Đột Thích thành tụ 0,6s rồi lướt chém xuyên 7 đv, sát thương ×1,6', ap(u) { Object.assign(u.gt.chieu.s2, { kieu: 'cuHop', tung: 0.6, dai: 7, rong: 0.6, toc: 36, luotDi: true, ne: true }); } }, { id: 'hopNhat', ten: 'Tâm Kiếm Hợp Nhất', mota: 'Combo hồi 1 lượt Nhất Đao hoặc Đột Thích' }],
  },
  lenh: { ten: 'Kiếm khí!', hinh: '🌙', chieu: 'p', mota: 'Phóng Kiếm Khí nếu đang có' },
  may: { loi: ['canBang', 'laoVao', 'sanMep'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 1], 6: [0, 1], 9: [0, 2], 12: [2, 0] } },
  nghi: nghiChung({
    cuLy: o => o.u.nho.kk && o.u.hoi.p <= 0.3 && !o.lao && o.u.luot.s1.n + o.u.luot.s2.n < 1 ? 2.6 : 1.45, neKhien: 3.6,
    giuXa: o => o.co('p') && o.nhin ? 'p' : o.co('s3') && o.k < 3 ? (o.y.ngamDat = o.h + Math.PI, 's3') : null,
    chon(o) {
      const { u, mep, k, co, tran, m } = o, n = u.nho, L = u.luot, noi = n.truoc && tran.t - n.truocLuc < 1.85, du = L.s1.n + L.s2.n + L.s3.n;
      if (o.lai('s3') && ((o.mauU < 0.35 && k < 2.5) || (mep < 1.6 && !co('s1') && !co('s2')))) return 's3';
      if (co('s4') && k < 4.8 && !o.rinh && (o.mauD < 0.5 || o.ketD || (o.mauU < 0.4 && k < 3) || o.chet('s4', 1.4))) return 's4';
      if (co('p') && o.nhin && k < 6.6 && (tran.dan.some(p => (p.u - u.ben) % 2 && p.loai !== 'thuong' && kc(p, u) < 5) || n.kk === 3 || (o.mauU < 0.6 && (o.mauU > 0.35 || n.kk > 1 || k < 3.5)) || (o.mauU > 0.35 && (k > 2.6 || u.hoi.danh > 0.3)))) return 'p';
      if (!o.nhin) return null; const mo = noi || du >= 3 || o.mauD < 0.4 || o.lao;                // mở đầu khi đủ chiêu nối thành cặp
      if (co('s2') && mep < u.gt.chieu.s2.dai - 0.35 && (noi || mo) && (mep > 1.4 || o.tuongD < 1.4 || !co('s1'))) return 's2';
      if (co('s1') && mep < u.gt.chieu.s1.tam - 0.25 && (mo || u.hoi.danh > 0.35)) return 's1';
      if (co('s3') && mep > 1.6 && mep < 4.6 && (mo || !o.sat) && !o.ban) return 's3';
      if (co('s3') && noi && mep < 2 && !co('s1') && !co('s2')) return 's3'; if (o.ban && co('s3') && o.ban.t > 0.8) { o.y.ngamDat = o.h + 1.4 * m.vong; return 's3'; } return null;
    },
  }),
};
export default RYOMA;
