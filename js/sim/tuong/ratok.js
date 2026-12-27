// RATOK, đao phủ móc sắt. Luật theo DOT_3.md mục 4.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, quat, luotQua, noTron, nem, keoVe, canPha, bayToi, baoVung, vungCham, phongToi, diemNgam } from '../chieuchung.js';
import { nghiChung, xaTuong } from '../maychung.js';
const moc = (u, tr) => u.nho.moc && u.nho.moc.het > tr.t && !u.nho.moc.dut ? u.nho.moc : null;
export default {
  id: 'ratok',
  so: {
    ten: 'Ratok', mau: 0xa0582a,
    chiso: { mau: [1650, 185], smvl: [62, 3.2], giap: [36, 4.2], khang: [33, 2], tocDanh: [0.62, 2], tocChay: 3.5, tam: 1.8, mana: [300, 40] },
    danh: { tung: 0.28, thu: 0.26, xa: false }, noiTai: { ten: 'Thiết Phá', moi: 12, giapGan: 12 }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'mocSat', ten: 'Móc Sắt', phim: 'Q', ne: true, hoi: bac(14, 10), mana: 55, tung: 0.25, dai: 8, rong: 0.35, tocDan: 18, st: bac(60, 180), smvl: 0.4, giu: false, giay: 1, thu: 0.2 },
      s2: { kieu: 'bocPhaHuc', ten: 'Bộc Phá Húc', phim: 'E', luotDi: true, hoi: bac(11, 8), mana: 50, tung: 0.14, dai: 3.5, rong: 0.5, toc: 18, st: bac(70, 190), smvl: 0.5, choang: 0.5, choangXich: 0.9, day: 1.5, thu: 0.22 },
      s3: { kieu: 'tuXich', ten: 'Tử Xích', phim: 'F', hoi: bac(10, 8), mana: 50, tung: 0.22, vungR: 3, keo: 1.5, st: bac(60, 180), smvl: 0.5, thu: 0.2 },
      s4: { kieu: 'tanPha', ten: 'Tàn Phá Thế Giới', phim: 'R', luotDi: true, hoi: [100, 85, 70], mana: 100, tung: 0.18, xa: 9, bao: 0.75, vungXa: 3.5, st: [300, 450, 600], smvl: 0.8, tungLen: 1, thu: 0.4 },
    },
  },
  tn: (u) => [{ n: u.nho.san ? 1 : 0, max: 1, mau: '#ff8a3a' }],
  dau(u) { Object.assign(u.nho, { tp: 2, g0: u.cs.giap, k0: u.cs.khang, san: false, ben: 0 }); },
  noi: {
    buoc(tr, u) {
      const n = u.nho, d = tr.dich(u), b = kc(u, d) <= 4 && d.mau > 0 ? u.gt.noiTai.giapGan : 0; n.san = tr.t >= n.tp; u.cs.giap = n.g0 + b; u.cs.khang = n.k0 + b; if (u.n.thoSan && moc(u, tr)) u.nhanh.push({ m: 0.2, t: 0.01 });
      if (n.ben > 0) { n.ben -= DT; tr.hoiMau(u, n.benV * DT, true); }
    },
    danh(tr, u, d, o) { const n = u.nho; if (tr.t < n.tp) return; n.tp = tr.t + u.gt.noiTai.moi; o.st += 0.04 * d.mauMax; n.thiet = true; },
    trungDanh(tr, u, d) { const n = u.nho; if (n.thiet) { n.thiet = false; tr.choang(d, 0.5); tr.bao('raPha', { u: u.ben, x: d.x, z: d.z }); } else n.tp -= 1; if (u.n.khiAp) tr.bot(u, 's1', 1.5); },
    biTrung(tr, u) { const n = u.nho; if (u.n.benBi && !n.daBen && u.mau > 0 && u.mau < 0.3 * u.mauMax) { n.daBen = true; n.ben = 4; n.benV = 0.15 * (u.mauMax - u.mau) / 4; tr.bao('raBen', { u: u.ben }); } },
  },
  kieu: {
    mocSat(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; tr.banTen(u, { loai: 's1', hinh: 'mocSat', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's1'), khiTrung(t, _, d) {
        if (d.mau <= 0 || t.mien(d)) return; const m = u.nho.moc = { het: t.t + c.giay, dut: false }; t.bao('raMoc', { u: u.ben, giay: c.giay }); if (u.n.batLe) d.camLuot = Math.max(d.camLuot, 1.5);
        t.themVat({ loai: 'xichCang', u: u.ben, x: d.x, z: d.z, song: c.giay, dat: false, moc: m, buoc(q, v) { v.x = d.x; v.z = d.z; if (m.dut || d.mau <= 0 || u.mau <= 0 || d.vang > 0) { m.dut = true; v.het = 'dut'; return; } const k = kc(u, d); if (k > 8 && !u.gay?.pha?.startsWith('xich')) { const h = goc(d, u); q.nhich(d, Math.sin(h) * (k - 8), Math.cos(h) * (k - 8)); } } });
        t.moLai(u, 's1', c.giay, { kieu: 'keoXich', tung: 0.05, thu: 0.16 });
      } }); tr.thuChieu(u, g);
    },
    keoXich(tr, u, g, y, d) { if (!hetDa(g)) return; const m = moc(u, tr); if (m) { m.dut = true; if (keoVe(tr, u, d)) { tr.bao('raKeo', { u: u.ben }); tr.lamCham(d, 0.3, 1.5); if (u.n.doatMenhR) u.hoi.s1 *= 0.6; } } u.g = goc(u, d); tr.thuChieu(u, g); },
    bocPhaHuc(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.t = 0; const m = moc(u, tr); if (m) { g.pha = 'xich'; g.m = m; m.het = tr.t + 1; delete u.lai.s1; } else g.pha = 'lao'; tr.bao('raHuc', { u: u.ben, huong: u.g, xich: !!m }); }
      if (g.pha === 'xich') { const r = phongToi(tr, u, g, d, 24, 0.6); if (r === false) return; g.m.dut = true; if (r) { if (u.n.khienBoc) tr.taoKhien(u, 0.12 * u.mauMax, 3); tr.bao('raNo', { u: u.ben, x: d.x, z: d.z, r: 2.5 }); noTron(tr, u, u.x, u.z, 2.5, tr.stChieu(u, 's2'), { loai: 'vl', chieu: 's2', sau: t => tr.choang(t, c.choangXich) }); } return tr.thuChieu(u, g); }
      if (g.pha === 'lao' && luotQua(tr, u, g, { ...c, dung: true }, t => { tr.gay(u, t, 's2', u.g); tr.choang(t, c.choang + 0.15); tr.day(t, u.g, c.day, u); })) tr.thuChieu(u, g);
    },
    tuXich(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, co = quat(tr, u, g, { x: u.x, z: u.z, r: c.vungR }, { sau(d) { tr.ngat(d, 'nem'); const q = Math.min(c.keo, kc(u, d) - 1.1); if (q > 0.1) nem(tr, u, d, goc(d, u), q, { giay: 0.2 }); } }); tr.bao('raVong', { u: u.ben, r: c.vungR, trung: co });
      if (u.n.duChan) vungCham(tr, u, u, { loai: 'nutDat', r: 2.4, giay: 2, m: 0.4 }); tr.thuChieu(u, g);
    },
    tanPha(tr, u, g) {
      const c = g.c; if (hetDa(g)) { g.pha = 'neo'; g.t = 0; g.den = diemNgam(tr, u, g, 1); baoVung(tr, u, g.den, c.vungXa, c.bao + 0.26, 2.2); u.no = 1.6; tr.bao('raNeo', { u: u.ben, x: g.den.x, z: g.den.z, giay: c.bao }); }
      if (g.pha === 'neo' && g.t >= c.bao) { g.pha = 'bay'; g.t = 0; } if (g.pha !== 'bay') return; canPha(u); if (!bayToi(tr, u, g, g.den, 0.26, 1.2)) return; const p = { x: u.x, z: u.z }; tr.bao('raGiang', { u: u.ben, ...p, r: c.vungXa });
      noTron(tr, u, p.x, p.z, c.vungXa, tr.stChieu(u, 's4'), { loai: 'vl', chieu: 's4', sau: d => tr.hatTung(d, c.tungLen) }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'khiAp', ten: 'Khí Áp', mota: 'Đánh thường trúng giảm 1,5s hồi Móc Sắt' }, { id: 'gaiGoc', ten: 'Gai Góc', mota: 'Giáp và kháng phép khi có địch gần: +18 thay vì +12', ap(u) { u.gt.noiTai.giapGan = 18; } }, { id: 'thoSan', ten: 'Thợ Săn', mota: '+20% tốc chạy khi có địch bị móc' }],
    6: [{ id: 'xichNang', ten: 'Xích Nặng', mota: 'Móc giữ 1,5s', ap(u) { u.gt.chieu.s1.giay = 1.5; } }, { id: 'duChan', ten: 'Dư Chấn', mota: 'Tử Xích để vũng chậm 40% trong 2s' }, { id: 'lienHoan', ten: 'Liên Hoàn', mota: 'Thiết Phá hồi 8s thay vì 12s', ap(u) { u.gt.noiTai.moi = 8; } }],
    9: [{ id: 'khienBoc', ten: 'Khiên Bộc Phá', mota: 'Bay theo xích thì nhận khiên 12% máu' }, { id: 'thitDay', ten: 'Thịt Dày', mota: '+350 máu', ap(u) { u.mauMax += 350; u.mau += 350; } }, { id: 'doatMenhR', ten: 'Đoạt Mệnh', mota: 'Kéo trúng thì Móc Sắt hoàn 40% hồi chiêu' }],
    12: [{ id: 'batLe', ten: 'Bắt Lẻ', mota: 'Móc xa 10 đv, trúng cấm lướt 1,5s', ap(u) { u.gt.chieu.s1.dai = 10; } }, { id: 'moGiao', ten: 'Mở Giao Tranh', mota: 'Tàn Phá Thế Giới giáng sau 0,45s thay vì 0,75s', ap(u) { u.gt.chieu.s4.bao = 0.45; } }, { id: 'benBi', ten: 'Bền Bỉ', mota: 'Dưới 30% máu: hồi 15% máu đã mất trong 4s (1 lần mỗi hiệp)' }],
  },
  lenh: { ten: 'Móc nó!', hinh: '🪝', chieu: 's1', mota: 'Phóng Móc Sắt ngay khi hồi xong' },
  may: { loi: ['canBang', 'laoVao', 'rinhRap'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 1], 6: [2, 0], 9: [1, 0], 12: [0, 2] } },
  nghi: nghiChung({
    cuLy: o => o.k > 3.4 && o.u.hoi.s1 < 0.6 && o.u.mana > 60 && !o.lao ? 5.6 : 1.4, neKhien: 3.6,
    chon(o) {
      const { u, d, mep, k, co, tran, thay } = o, M = moc(u, tran), C = u.gt.chieu;
      if (M) { if (co('s2') && k > 1.6 && !(tran.san.vuc && xaTuong(tran, d, o.h, 3) < 2.2)) return 's2'; if (o.lai('s1') && (k > 1.7 || M.het - tran.t < 0.25)) return 's1'; }
      if (co('s3') && mep < C.s3.vungR - 0.5 && ((thay && thay.ten !== 'danh' && ['tung', 'tich', 'dam'].includes(thay.pha)) || (mep > 1.3 && u.hoi.danh > 0.3) || o.mauD < 0.3)) return 's3';
      if (co('s4') && !o.rinh && k < 9 && k > 1.5 && (o.ketD || M || (o.mauD < 0.5 && o.chamD) || o.mauD < 0.3)) { o.y.xa = k; return 's4'; }
      if (co('s1') && o.nhin && mep > 1.2 && k < C.s1.dai - 0.5 && !o.truocKhien && (o.ketD || o.chamD || k < 6 || tran.rnd() < 0.03)) return 's1';
      if (co('s2') && !M && mep < 3 && !tran.biChan(u, d, 0.2) && (u.hoi.s1 > 1.2 || o.tuongD < 1.7) && (o.tuongD < 1.7 || mep > 1.2 || u.hoi.danh > 0.4)) return 's2'; return null;
    },
  }),
};
