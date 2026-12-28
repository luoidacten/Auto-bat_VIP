// ARISTON, phán quan đại đao. Luật theo DOT_3.md mục 3.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, vung, bac, quat, noTron, bayToi, truocCot, diemNgam, trongSan } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
const phu = ['dot', 'mon', 'lua'], tin = (tr, u, v) => { const n = u.nho, cu = Math.floor(n.duc / 20); n.duc = Math.min(100, n.duc + v); if (Math.floor(n.duc / 20) > cu) tr.bao('arNen', { u: u.ben, n: Math.floor(n.duc / 20) }); };
const thu = (u, tr) => u.nho.thu > tr.t, nguyen = (u, tr) => u.nho.nguyen > tr.t, daGay = (u, tr) => u.nho.so.reduce((s, o) => s + (tr.t - o.t < 5 ? o.v : 0), 0);
function tatNguyen(tr, u) { u.nho.nguyen = 0; delete u.lai.s3; tr.bao('arTat', { u: u.ben }); }
export default {
  id: 'ariston',
  tap: [{ ten: 'Đầy Đức Tin', hinh: '✨', lam: (tr, u) => tin(tr, u, 100) }],      // nút ở Đấu Tập
  so: {
    ten: 'Ariston', mau: 0xe8c060,
    chiso: { mau: [1500, 168], smvl: [64, 3.4], giap: [35, 4.2], khang: [33, 2], tocDanh: [0.6, 1.5], tocChay: 3.45, tam: 2.5, mana: [320, 40] },
    danh: { tung: 0.3, thu: 0.28, xa: false }, noiTai: { ten: 'Đức Tin', giapMoi: 5 }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'thietTram', ten: 'Thiết Trảm', phim: 'Q', hoi: bac(9, 7), mana: 45, tung: 0.26, tam: 3.2, goc: 160, st: bac(70, 190), smvl: 0.65, cham: 0.3, st2: bac(60, 180), smvl2: 0.5, choang: 0.7, xa: 4, thu: 0.2 },
      s2: { kieu: 'theThuA', ten: 'Thế Thủ Thánh Quan', phim: 'E', theThu: true, vungChan: true, hoi: bac(14, 10), mana: 50, tung: 0.02, giay: 1.75, giam: 0.55, di: 0.2, thu: 0.14 },
      s3: { kieu: 'loiNguyen', ten: 'Lời Nguyện Bất Diệt', phim: 'F', hoi: [12], mana: 30, tung: 0.12, giay: 5, hoiMau: bac(2, 3.8).map(x => x / 100), ton: 15, thu: 0.1, tuThan: true },
      s4: { kieu: 'phanQuyetA', ten: 'Đại Phán Quyết', phim: 'R', hoi: [60, 50, 40], mana: 0, tung: 0.6, tam: 5, st: [420, 600, 780], smvl: 1.4, tra: [0.4, 0.5, 0.6], traMax: 0.25, thu: 0.35 },
    },
  },
  tn: u => [{ n: Math.floor(u.nho.duc / 20), max: 5, mau: '#ffe08a' }],
  dau(u) { Object.assign(u.nho, { duc: 0, so: [], g0: u.cs.giap, k0: u.cs.khang, thu: 0, nguyen: 0, chan: 0, yen: 0 }); if (u.n.nangTrich) { u.cs.tocDanh = u.gt.chiso.tocDanh[0]; u.nho.nang = 1 + u.cs.tocDanhPt + 0.015 * (u.cap - 1); } },
  duoc: (tr, u, k) => k !== 's4' || (u.nho.duc >= 100 && kc(u, tr.dich(u)) - 0.5 <= 5 && !(tr.dich(u).vang > 0) && tr.thay(u, tr.dich(u))),
  noi: {
    nhan(tr, u, d, { chieu }) { return (1 + 0.04 * Math.floor(u.nho.duc / 20)) * (chieu === 'danh' && u.nho.nang ? u.nho.nang : 1); },
    giam(tr, u, tu, { chieu }) { let k = 1; if (thu(u, tr) && chieu !== 'lua') k *= 1 - u.gt.chieu.s2.giam; if (u.n.phaoDai && nguyen(u, tr)) k *= 0.8; return k; },
    biTrung(tr, u, tu, ca, chieu) {
      const n = u.nho; if (!tu) return; n.so.push({ t: tr.t, v: ca }); if (n.so.length > 40) n.so = n.so.filter(o => tr.t - o.t < 5); if (phu.includes(chieu)) return; n.yen = tr.t; tin(tr, u, ca > 0.08 * u.mauMax ? 10 : 4); if (!thu(u, tr)) return;
      tin(tr, u, 8); n.chan += ca / (1 - u.gt.chieu.s2.giam) * u.gt.chieu.s2.giam; tr.bao('arDo', { u: u.ben, huong: goc(u, tu) }); if (kc(u, tu) < 3 && !tu.gt.danh.xa) { tr.lamCham(tu, 0.3, 1); tr.satThuong(u, tu, ca / (1 - u.gt.chieu.s2.giam) * 0.15, 'phep', { chieu: 'mon' }); }
    },
    buoc(tr, u) {
      const n = u.nho, b = Math.floor(n.duc / 20) * u.gt.noiTai.giapMoi; u.cs.giap = n.g0 + b; u.cs.khang = n.k0 + b; if (!u.n.batTan && tr.t - n.yen > 6) n.duc = Math.max(0, n.duc - 16 * DT); if (!n.nguyen) return; const c = u.gt.chieu.s3;
      if (tr.t >= n.nguyen || u.mana <= 0) return tatNguyen(tr, u); u.mana = Math.max(0, u.mana - c.ton * DT); const v = c.hoiMau[u.capC.s3 - 1] * u.mauMax; if (u.choang > 0) return; tr.hoiMau(u, v * DT, 'chieu'); if ((n.nhip = (n.nhip || 0) + DT) < 0.5) return; n.nhip = 0; tr.bao('hoi', { u: u.ben, v: v / 2 });
      const d = tr.dich(u); if (u.n.lanToa && kc(u, d) < 3.2 && d.mau > 0 && !(d.vang > 0)) { tr.satThuong(u, d, v * 0.25, 'phep', { chieu: 'mon' }); tr.bao('arToa', { u: u.ben, r: 3.2 }); }
    },
  },
  kieu: {
    thietTram(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, H = vung(u, { tam: c.tam, goc: c.goc }); if (u.n.chanDong) for (const d of tr.quetTrung(u, H, 0, { vat: false }) || []) { if (d.khien.length) tr.bao('voKhien', { u: d.ben }); d.khien = []; }
      tr.bao('arQuet', { u: u.ben, huong: u.g, trung: quat(tr, u, g, H, { sau: d => tr.lamCham(d, c.cham, 1.5) }) }); tr.moLai(u, 's1', 2, { kieu: 'boDao', tung: 0.1, xa: c.xa, thu: 0.26, luotDi: true }); tr.thuChieu(u, g);
    },
    boDao(tr, u, g) {
      const c = u.gt.chieu.s1; if (hetDa(g)) { g.pha = 'bay'; const p = trongSan(tr, diem(u, u.g, Math.max(0.6, Math.min(c.xa, g.xa ?? c.xa)))); g.den = u.n.xuyenTuong ? p : truocCot(tr, u, p); tr.bao('nhay', { u: u.ben, huong: u.g }); } if (g.pha !== 'bay' || !bayToi(tr, u, g, g.den, 0.32, 1.8)) return;
      const p = diem(u, u.g, 0.5); tr.bao('arBo', { u: u.ben, x: p.x, z: p.z, huong: u.g }); noTron(tr, u, p.x, p.z, 1.6, c.st2[u.capC.s1 - 1] + c.smvl2 * u.cs.smvl, { loai: 'vl', chieu: 's1', sau: d => tr.choang(d, c.choang) }); tr.thuChieu(u, g);
    },
    theThuA(tr, u, g) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'thuThe'; g.t = 0; n.thu = tr.t + c.giay; n.chan = 0; tr.bao('arCong', { u: u.ben, giay: c.giay }); } if (g.pha !== 'thuThe') return; u.khongDay = true; const d = tr.dich(u); if (tr.thay(u, d)) u.g = goc(u, d); if (g.t < c.giay) return; n.thu = 0;
      if (u.n.phanKichA && n.chan > 0) { const H = vung(u, { tam: 3.2, goc: 170 }), co = tr.quetTrung(u, H, n.chan * 0.25); tr.bao('arQuet', { u: u.ben, huong: u.g, trung: co }); for (const d of co || []) tr.satThuong(u, d, n.chan * 0.25, 'vl', { chieu: 's2', huong: goc(u, d) }); } tr.thuChieu(u, g);
    },
    loiNguyen(tr, u, g) { if (!hetDa(g)) return; const c = g.c; if (u.n.tayTran) tr.giaiKC(u); u.nho.nguyen = tr.t + c.giay; u.nho.nhip = 0; tr.bao('arNguyen', { u: u.ben, giay: c.giay }); tr.moLai(u, 's3', c.giay, { kieu: 'tatNguyen', tung: 0.01, thu: 0.02 }); tr.thuChieu(u, g); },
    tatNguyen(tr, u, g) { if (!hetDa(g)) return; tatNguyen(tr, u); tr.thuChieu(u, g); },
    phanQuyetA(tr, u, g, y, d) {
      if (!g.bao) { g.bao = true; tr.bao('arCan', { u: u.ben, giay: g.c.tung }); } if (g.pha === 'tung' && d.mau > 0 && !(d.vang > 0)) u.g = goc(u, d); if (!hetDa(g)) return; const c = g.c, i = u.capC.s4 - 1; u.nho.duc = 0; u.no = 1; if (d.mau <= 0 || d.vang > 0 || kc(u, d) > 8) return tr.thuChieu(u, g);
      const them = Math.min(daGay(u, tr) * c.tra[i], c.traMax * u.mauMax); tr.bao('arPhan', { u: u.ben, x: d.x, z: d.z }); tr.gay(u, d, 's4', goc(u, d)); if (them > 1) { tr.satThuong(u, d, them, 'chuan', { chieu: 's4', huong: goc(u, d) }); tr.hoiMau(u, them); } if (u.n.cuongTin && d.mau > 0 && d.mau < 0.1 * d.mauMax) tr.satThuong(u, d, d.mau * 3 + 50, 'chuan', { chieu: 'mon' }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'kienCo', ten: 'Kiên Cố', mota: 'Mỗi 20 Đức Tin: +7 giáp và kháng phép thay vì +5', ap(u) { u.gt.noiTai.giapMoi = 7; } }, { id: 'nangTrich', ten: 'Nặng Trịch', mota: 'Phần trăm tốc đánh đổi thành phần trăm sát thương đánh thường' }, { id: 'tuSi', ten: 'Tu Sĩ', mota: 'Lời Nguyện tốn ít hơn 30% mana', ap(u) { const c = u.gt.chieu.s3; c.ton *= 0.7; c.mana *= 0.7; } }],
    6: [{ id: 'chanDong', ten: 'Chấn Động', mota: 'Thiết Trảm phá khiên' }, { id: 'phanKichA', ten: 'Phản Kích', mota: 'Hết Thế Thủ thì quét ngược 25% sát thương đã chặn' }, { id: 'lanToa', ten: 'Lan Tỏa', mota: 'Trong Lời Nguyện, địch trong 3 đv chịu sát thương phép bằng 50% lượng hồi' }],
    9: [{ id: 'xuyenTuong', ten: 'Xuyên Tường', mota: 'Nhát nhảy của Thiết Trảm qua được cột' }, { id: 'tayTran', ten: 'Tẩy Trần', mota: 'Lời Nguyện bật được khi đang choáng và giải mọi khống chế', ap(u) { u.gt.thoat = 's3'; } }, { id: 'batTan', ten: 'Bất Tận', mota: 'Đức Tin không tụt' }],
    12: [{ id: 'cuongTin', ten: 'Cuồng Tín', mota: 'Đại Phán Quyết kết liễu kẻ còn dưới 10% máu' }, { id: 'phaoDai', ten: 'Pháo Đài', mota: 'Trong Lời Nguyện nhận ít hơn 20% sát thương' }, { id: 'thanhKhi', ten: 'Thánh Khí', mota: '+30 giáp và kháng phép', ap(u) { u.cs.giap += 30; u.cs.khang += 30; } }],
  },
  lenh: { ten: 'Phán quyết!', hinh: '⚖️', chieu: 's4', mota: 'Đại Phán Quyết ngay khi đủ 5 nến' },
  may: { loi: ['laoVao', 'canBang'], phep: ['thieuDot', 'laChan'], nhanh: { 3: [0, 1], 6: [1, 2], 9: [2, 1], 12: [1, 0] } },
  nghi: nghiChung({
    cuLy: o => 2.1, neKhien: 3.8,
    chon(o) {
      const { u, d, mep, k, co, tran, thay } = o, n = u.nho; if (u.n.tayTran && u.choang > 0.3 && co('s3')) return 's3'; if (co('s4') && !(d.khoaMau > 0)) return 's4';
      if (o.lai('s1') && mep < 3.9 && mep > 0.4 && (!tran.biChan(u, d) || u.n.xuyenTuong)) { o.y.xa = k; return 's1'; }
      if (co('s2') && mep < 3.2 && thay && ((thay.ten !== 'danh' && ['tung', 'dam', 'xoay', 'lao'].includes(thay.pha)) || (thay.ten === 'danh' && tran.rnd() < 0.1))) return 's2'; if (co('s2') && tran.dan.some(p => (p.u - u.ben) % 2 && p.loai !== 'thuong' && kc(p, u) < 3.4)) return 's2';
      if (co('s3') && !nguyen(u, tran) && o.mauU < 0.62 && u.mana > 90) return 's3'; if (co('s1') && mep < u.gt.chieu.s1.tam - 0.3) return 's1'; return null;
    },
  }),
};
