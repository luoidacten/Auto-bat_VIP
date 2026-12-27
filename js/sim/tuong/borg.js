// BORG, nắm đấm huyết chiến. Luật theo DOT_2.md mục 5.
import { goc, kc } from '../toan.js';
import { hetDa, vung, quat, luotQua, bac, nem, canPha, rao } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
const gong = (tr, u) => { const c = u.gt.chieu.s3; u.gay = { ten: 's3', c, t: 0, pha: 'tung', xa: 0 }; tr.bao('chieu', { u: u.ben, ten: 's3' }); };
export default {
  id: 'borg',
  so: {
    ten: 'Borg', mau: 0xff7a4a,
    chiso: { mau: [1600, 180], smvl: [63, 3.5], giap: [33, 4], khang: [32, 2], tocDanh: [0.68, 2.5], tocChay: 3.5, tam: 1.45, mana: [0, 0] },
    danh: { tung: 0.2, thu: 0.24, xa: false }, noiTai: { ten: 'Huyết Chiến', them: 0.3 }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'chopQuat', ten: 'Chộp & Quật', phim: 'Q', luotDi: true, hoi: bac(13, 9), mana: 0, tung: 0.16, dai: 4, rong: 0.45, toc: 18, st: bac(80, 220), smvl: 0.6, choang: 0.8, thu: 0.34 },
      s2: { kieu: 'traDon', ten: 'Trả Đòn', phim: 'E', hoi: bac(8, 6), mana: 0, tung: 0.2, tam: 2.6, goc: 90, st: bac(70, 210), smvl: 0.7, day: 2, thu: 0.26 },
      s3: { kieu: 'gongMinh', ten: 'Gồng Mình', phim: 'F', hoi: bac(14, 10), mana: 0, tung: 0.05, giay: 1.5, giam: 0.5, di: 0.55, thu: 0.05, tuThan: true, tam: 1 },
      s4: { kieu: 'voDai', ten: 'Đấu Trường La Mã', phim: 'R', hoi: [90, 75, 60], mana: 0, tung: 0.4, tam: 4.5, giay: 4, st: [100, 150, 200], choang: 0.4, thu: 0.2, tuThan: true },
    },
  },
  tn: u => [{ n: u.nho.hut > 0 ? Math.max(1, Math.min(5, Math.ceil(u.nho.hut / (0.0375 * u.mauMax / 0.4 * 0.4)))) : 0, max: 5, mau: '#ff4a2a' }],
  dau(u) { Object.assign(u.nho, { dem: 0, hut: 0, hutHet: 0, dai: 0, adre: 0 }); },
  noi: {
    nhan: (tr, u) => 1 + u.gt.noiTai.them * Math.min(1, (1 - u.mau / u.mauMax) / 0.7),
    trungDanh(tr, u, d) { const n = u.nho, moc = u.n.mocNhanh ? 2 : 3; if (++n.dem >= moc) { n.dem = 0; tr.choang(d, u.n.mocNhanh ? 0.2 : 0.3); tr.bao('boMoc', { u: u.ben, x: d.x, z: d.z }); } },
    giam: (tr, u) => (u.gay?.pha === 'gong' ? 1 - u.gay.c.giam : 1) * (u.nho.dai > tr.t ? 0.8 : 1),
    biTrung(tr, u, tu, ca) { if (u.gay?.pha === 'gong') { u.nho.hut += ca; tr.bao('boHut', { u: u.ben }); } },
    buoc(tr, u) {
      const n = u.nho; if (n.hut > 0 && n.hutHet && tr.t > n.hutHet) { n.hut = 0; n.hutHet = 0; } if (u.n.adrenaline && u.choang > 0.15 && !u.bay && tr.t > n.adre && u.capC.s3 > 0) { n.adre = tr.t + 20; u.choang = 0; gong(tr, u); }
      if (u.n.kichDong && u.mau < 0.6 * u.mauMax) u.nhanh.push({ m: 0.12, t: 0.01 }); if (u.n.khatMauB) { n.td0 ??= u.cs.tocDanh; u.cs.tocDanh = n.td0 * (1 + 0.5 * Math.min(1, (1 - u.mau / u.mauMax) / 0.7)); }
      if (n.dai > tr.t) { if (u.n.batBai) { u.mienKC = Math.max(u.mienKC, 0.04); u.neo = Math.max(u.neo, 0.04); } if (u.n.vinhCuu) tr.hoiMau(u, 0.02 * u.mauMax / 60, true); }
    },
  },
  kieu: {
    chopQuat(tr, u, g) {
      const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('boLao', { u: u.ben, huong: u.g, dai: c.dai }); } if (g.pha !== 'lao') return;
      if (!luotQua(tr, u, g, { ...c, dung: true }, d => { const nemXa = u.n.nemTuThan, ca = tr.gay(u, d, 's1', u.g); if (!ca || d.mau <= 0) return; if (nemXa) { tr.bao('boNem', { u: u.ben }); tr.day(d, u.g, 4, u); return; } tr.bao('boQuat', { u: u.ben }); if (!nem(tr, u, d, u.g + Math.PI, kc(u, d) + 1.5, { giay: 0.32, cao: 1.7, choang: c.choang })) tr.choang(d, c.choang); g.quat = true; })) return; tr.thuChieu(u, g);
    },
    traDon(tr, u, g) {
      const c = g.c, n = u.nho; if (hetDa(g)) {
        if (u.n.xeBoc && !(n.hut > 0)) { g.pha = 'lao'; g.t = 0; tr.bao('boLao', { u: u.ben, huong: u.g, dai: 5, to: true }); } else {
          const h = n.hut, them = Math.min(0.4 * h, 0.15 * u.mauMax), H = vung(u, { tam: c.tam, goc: c.goc }), co = tr.quetTrung(u, H, tr.stChieu(u, 's2')); n.hut = 0; tr.bao('boTra', { u: u.ben, huong: u.g, manh: h > 0 ? Math.min(1, them / (0.15 * u.mauMax)) : 0, trung: co });
          for (const d of co || []) { const w = goc(u, d); if (tr.satThuong(u, d, tr.stChieu(u, 's2') + them, 'vl', { chieu: 's2', huong: w })) { if (h > 0) { tr.day(d, w, c.day, u); if (u.n.nganCanB) d.choang = Math.max(d.choang, 0.6); } if (u.n.nhietLuong) tr.dot(u, d, 'nhiet', (20 + 4 * u.cap), 3, 'phep'); } } return tr.thuChieu(u, g);
        } }
      if (g.pha === 'lao' && luotQua(tr, u, g, { dai: 5, toc: 20, rong: 0.6, dung: true }, d => { if (tr.gay(u, d, 's2', u.g)) tr.day(d, u.g, 1.5, u); })) tr.thuChieu(u, g);
    },
    gongMinh(tr, u, g) { const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'gong'; g.t = 0; n.hut = 0; n.hutHet = 0; } if (g.pha !== 'gong') return; canPha(u); u.mienKC = 0; if (g.t < c.giay) return; n.hutHet = tr.t + 3; if (u.n.hapThu && n.hut > 0) tr.taoKhien(u, 0.5 * n.hut, 3); tr.bao('boXong', { u: u.ben, hut: n.hut }); tr.thuChieu(u, g); },
    voDai(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, s = u.n.vinhCuu ? 5.5 : c.giay; let da = false; u.nho.dai = tr.t + s; u.no = s; tr.bao('boDai', { u: u.ben });
      rao(tr, u, { loai: 'voDai', x: u.x, z: u.z, r: c.tam, giay: s, khiCham(t, d, a, v) { if (da) return; da = true; t.bao('boDay', { u: u.ben, x: d.x, z: d.z }); if (t.gay(u, d, 's4', a + Math.PI)) { t.choang(d, c.choang); } } }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'kichDong', ten: 'Kích Động', mota: 'Dưới 60% máu: +12% tốc chạy' }, { id: 'coBap', ten: 'Cơ Bắp Thép', mota: '+150 máu, +8% kháng hiệu ứng', ap(u) { u.mauMax += 150; u.mau = u.mauMax; u.cs.khangHU += 0.08; } }, { id: 'mocNhanh', ten: 'Móc Nhanh', mota: 'Choáng mỗi đòn thứ 2, còn 0,2s' }],
    6: [{ id: 'hapThu', ten: 'Hấp Thụ', mota: '50% sát thương hút được thành khiên 3s' }, { id: 'nemTuThan', ten: 'Ném Tử Thần', mota: 'Chộp & Quật thành ném về trước, đẩy 4 đv' }, { id: 'adrenaline', ten: 'Adrenaline', mota: 'Bị khống chế thì tự Gồng (mỗi 20s)' }],
    9: [{ id: 'batBai', ten: 'Bất Bại', mota: 'Trong võ đài không thể cản phá' }, { id: 'nganCanB', ten: 'Ngàn Cân', mota: 'Trả Đòn sau khi Gồng choáng 0,6s' }, { id: 'nhietLuong', ten: 'Nhiệt Lượng', mota: 'Trả Đòn gây thiêu đốt 3s' }],
    12: [{ id: 'xeBoc', ten: 'Xe Bọc Thép', mota: 'Trả Đòn khi chưa Gồng thì lao 5 đv, đẩy 1,5 đv' }, { id: 'khatMauB', ten: 'Khát Máu', mota: 'Càng ít máu đánh càng nhanh, tối đa +50%' }, { id: 'vinhCuu', ten: 'Vĩnh Cửu', mota: 'Võ đài 5,5s, hồi 2% máu mỗi giây' }],
  },
  lenh: { ten: 'Gồng lên!', hinh: '💪', chieu: 's3', mota: 'Gồng Mình ngay khi hồi xong' },
  may: { loi: ['laoVao', 'canBang', 'laoVao'], phep: ['thieuDot', 'laChan'], nhanh: { 3: [1, 0], 6: [0, 2], 9: [1, 0], 12: [1, 2] } },
  nghi: nghiChung({
    cuLy: o => 1.2, neKhien: 3.4,
    chon(o) {
      const { u, d, mep, k, co, tran, thay } = o, C = u.gt.chieu, h = u.nho.hut > 0;
      if (co('s2') && mep < C.s2.tam - 0.35 && (h || u.hoi.s3 > 2.5 || o.ketD || o.chet('s2'))) return 's2'; if (co('s2') && u.n.xeBoc && !h && mep > 1.5 && mep < 4 && o.nhin) return 's2';
      if (co('s4') && k < 3 && !o.rinh && (o.mauD < 0.65 || o.mauU < 0.45 || o.ketD)) return 's4';
      if (co('s3') && k < 6 && ((thay && (thay.ten !== 'danh' || (k < 2.6 && tran.rnd() < 0.25))) || (o.ban && k < 8)) && !o.ketD) return 's3';
      if (co('s1') && o.nhin && mep < C.s1.dai - 0.4 && (mep > 0.9 || u.hoi.danh > 0.35)) return 's1'; return null;
    },
  }),
};
