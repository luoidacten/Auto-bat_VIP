// WUKONG, hầu vương. Luật theo DOT_3.md mục 2.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, vung, bac, quat, noTron, khuat, canPha, nem, baoVung, vungCham, phongToi, trongSan, diemNgam } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
const con = (u, v) => { u.mana = Math.min(u.manaMax, u.mana + v); }, soAn = (u, tr) => u.nho.an && u.nho.an.het > tr.t ? u.nho.an.n : 0, thanh = (u, tr) => u.nho.thanh > tr.t;
export default {
  id: 'wukong',
  so: {
    ten: 'Wukong', mau: 0xe0a030, nl: { ten: 'Côn Thức', mau: '#ffc94a' },
    chiso: { mau: [1500, 170], smvl: [60, 3.3], giap: [32, 3.9], khang: [32, 1.8], tocDanh: [0.7, 2.5], tocChay: 3.55, tam: 2, mana: [100, 0], hoiNL: 0, nlDau: 0 },
    danh: { tung: 0.22, thu: 0.24, xa: false }, noiTai: { ten: 'Côn Thức Vũ' }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'phongCon', ten: 'Toàn Phong Côn', phim: 'Q', hoi: bac(7, 5), mana: 0, tung: 0.06, giay: 0.5, vungR: 2.3, di: 0.6, st: bac(70, 190), smvl: 0.6, thu: 0.12 },
      s2: { kieu: 'trucThich', ten: 'Trực Thích', phim: 'E', hoi: bac(9, 7), mana: 0, tung: 0.18, dai: 4, daiMa: 7, rong: 0.4, st: bac(70, 190), smvl: 0.6, day: 2, thu: 0.2 },
      s3: { kieu: 'kinhThien', ten: 'Kình Thiên Trụ', phim: 'F', luotDi: true, hoi: bac(14, 10), mana: 0, tung: 0.08, xa: 5, bay: 0.8, lo: 0.3, vungXa: 2, st: bac(80, 220), smvl: 0.6, tungLen: 0.6, thu: 0.24 },
      s4: { kieu: 'daiThanh', ten: 'Đại Thánh Hàng Thế', phim: 'R', hoi: [100, 85, 70], mana: 0, tung: 0.4, vungR: 3.5, giay: 7, them: 0.2, st: [350, 500, 650], smvl: 1.2, day: 2.5, thu: 0.2 },
      p: { kieu: 'dinhThan', ten: 'Định Thân Thuật', phim: 'Shift', hoi: [10], mana: 0, tung: 0.12, tam: 5, giay: 1.3, thu: 0.14 },
    },
  },
  dau(u) { Object.assign(u.nho, { thanh: 0, cuong: false, gan: -1, ck: 0, truc: -9 }); },
  duoc: (tr, u, k) => k !== 'p' || (soAn(u, tr) === 2 && kc(u, tr.dich(u)) - 0.5 <= 5 && !(tr.dich(u).vang > 0)),
  noi: {
    dungChieu(tr, u, k) { const n = u.nho; n.cuong = false; if (!['s1', 's2', 's3'].includes(k)) return; if (thanh(u, tr)) n.cuong = true; else if (u.mana >= 50) { u.mana -= 50; n.cuong = true; } if (n.cuong) tr.bao('wkCuong', { u: u.ben, ten: k }); },
    congST: (tr, u) => thanh(u, tr) ? u.gt.chieu.s4.them : 0,
    trungDanh(tr, u) { con(u, u.n.nhapMon ? 9 : 6); },
    biTrung(tr, u, tu, ca, chieu) { if (tu && !['dot', 'mon', 'lua'].includes(chieu)) con(u, 4); },
    trungChieu(tr, u, d) { const n = u.nho; con(u, 8); if (!n.cuong || n.gan === u.soChieu || d.mau <= 0) return; n.gan = u.soChieu; n.an = { n: Math.min(2, soAn(u, tr) + 1), het: tr.t + 5 }; tr.bao('wkAn', { u: u.ben, n: n.an.n }); },
    dapTuong(tr, u, d) { if (u.n.thucGay && tr.t - u.nho.truc < 0.8) tr.choang(d, d.choang + 0.6); },
    chan(tr, u, tu, { chieu }) { const g = u.gay; if (!u.n.kimCang || g?.pha !== 'xoay' || g.kc || chieu === 'lua') return false; g.kc = true; tr.bao('wkChan', { u: u.ben }); return true; },
    giam(tr, u) { return u.n.batHoai && thanh(u, tr) ? 0.75 : 1; },
    buoc(tr, u) {
      const n = u.nho; if (thanh(u, tr)) { canPha(u); u.nhanh.push({ m: 0.25, t: 0.01 }); n.dang = true; } else if (n.dang) { n.dang = false; u.khongDay = false; }
      if (u.n.conKhi && u.mana >= 100 && tr.t >= n.ck) { n.ck = tr.t + 20; for (const k of ['s1', 's2', 's3']) u.hoi[k] = 0; tr.bao('wkKhi', { u: u.ben }); }
    },
  },
  kieu: {
    phongCon(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.pha = 'xoay'; g.t = 0; tr.bao('wkXoay', { u: u.ben, r: c.vungR, ma: u.nho.cuong }); } if (g.pha !== 'xoay') return; const H = { x: u.x, z: u.z, r: c.vungR };
      if (u.n.canDan) { for (const p of tr.dan) if ((p.u - u.ben) % 2 && !p.het && kc(p, u) < 3) { p.het = true; tr.bao('phaDan', { u: u.ben, x: p.x, z: p.z, huong: p.huong }); } } else tr.phaDan(u, H);
      if (!g.da && g.t >= 0.14) { g.da = true; quat(tr, u, g, H, { ten: 's1', sau: t => { if (u.nho.cuong && kc(u, t) > 1.3) nem(tr, u, t, goc(t, u), kc(u, t) - 1.1, { giay: 0.2 }); } }); } if (g.t >= c.giay) tr.thuChieu(u, g);
    },
    trucThich(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, ma = u.nho.cuong, dai = ma ? c.daiMa : c.dai, co = quat(tr, u, g, vung(u, { dai, rong: c.rong }), { quaCot: ma, sau(d, h) { u.nho.truc = tr.t; tr.day(d, h, c.day, u); if (u.n.hoanhTao) tr.moLai(u, 's2', 2, { kieu: 'hoanhTao', tung: 0.05, thu: 0.16, luotDi: true }); } });
      tr.bao('wkThuc', { u: u.ben, huong: u.g, dai, trung: co, ma }); tr.thuChieu(u, g);
    },
    hoanhTao(tr, u, g, y, d) { if (hetDa(g)) { g.pha = 'truot'; g.t = 0; if (kc(u, d) > 7) return tr.thuChieu(u, g); } if (g.pha !== 'truot') return; const r = phongToi(tr, u, g, d, 24, 0.5); if (r === false) return; if (r) { tr.bao('wkQuet', { u: u.ben, huong: u.g }); tr.gay(u, d, 's2', u.g, 0.35); tr.hatTung(d, 0.4); } tr.thuChieu(u, g); },
    /** Đứng trên đầu côn 0,8 giây; đi được điểm đáp cho tới 0,3 giây cuối */
    kinhThien(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'tru'; g.t = 0; g.goc = { x: u.x, z: u.z }; g.den = diemNgam(tr, u, g); tr.bao('wkTru', { u: u.ben, giay: c.bay }); } if (g.pha !== 'tru') return; khuat(u, Math.min(3, g.t * 16));
      if (!g.chot) { const l = Math.hypot(y.mx || 0, y.mz || 0); if (l > 0.1) { let p = { x: g.den.x + y.mx / l * 6 * DT, z: g.den.z + y.mz / l * 6 * DT }; if (kc(g.goc, p) > c.xa) p = diem(g.goc, goc(g.goc, p), c.xa); g.den = trongSan(tr, p); } if (kc(u, g.den) > 0.3) u.g = goc(u, g.den); }
      const r = c.vungXa * (u.nho.cuong ? 1.5 : 1); if (!g.chot && g.t >= c.bay - c.lo) { g.chot = true; baoVung(tr, u, g.den, r, c.lo, 1.8); }
      if (g.t > c.bay - 0.12) { const q = (g.t - c.bay + 0.12) / 0.12; u.x = g.goc.x + (g.den.x - g.goc.x) * Math.min(1, q); u.z = g.goc.z + (g.den.z - g.goc.z) * Math.min(1, q); u.cao = 3 * Math.max(0, 1 - q); } if (g.t < c.bay) return;
      u.vang = 0; u.cao = 0; u.x = g.den.x; u.z = g.den.z; tr.nhich(u, 0, 0); const p = { x: u.x, z: u.z }; tr.bao('wkBo', { u: u.ben, ...p, r, ma: u.nho.cuong });
      noTron(tr, u, p.x, p.z, r, tr.stChieu(u, 's3'), { loai: 'vl', chieu: 's3', sau: d => tr.hatTung(d, c.tungLen) }); if (u.n.rungChan) vungCham(tr, u, p, { loai: 'nutDat', r, giay: 3, m: 0.4 });
      if (u.n.phanThan) { let nhip = 0; tr.themVat({ loai: 'phanThanW', anh: true, u: u.ben, ...p, r: 2.3, nguy: 2.3, nguyNang: 0.8, song: 1.5, dat: false, buoc(t, v) { if ((nhip += DT) < 0.45) return; nhip = 0; for (const d of t.quetTrung(u, { x: v.x, z: v.z, r: 2.3 }, 0, { quaCot: true }) || []) t.satThuong(u, d, t.stChieu(u, 's1') * 0.35, 'vl', { chieu: 's1', huong: goc(v, d) }); } }); } tr.thuChieu(u, g);
    },
    daiThanh(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho; n.thanh = tr.t + c.giay; u.no = c.giay; tr.bao('wkThanh', { u: u.ben, r: c.vungR, giay: c.giay }); noTron(tr, u, u.x, u.z, c.vungR, tr.stChieu(u, 's4'), { loai: 'vl', chieu: 's4', day: c.day });
      if (u.n.kimBong) { const H = vung(u, { dai: 8, rong: 1.5 }), co = tr.quetTrung(u, H, 100, { quaCot: true }); tr.bao('wkBong', { u: u.ben, huong: u.g }); for (const d of co || []) { tr.gay(u, d, 's4', u.g, 0.4); tr.choang(d, 0.8 + (d.bay ? 0.2 : 0)); } } tr.thuChieu(u, g);
    },
    dinhThan(tr, u, g, y, d) { if (!hetDa(g)) return; u.nho.an = null; if (d.mau > 0 && !(d.vang > 0) && !tr.mien(d)) { tr.choang(d, g.c.giay); tr.bao('wkDa', { u: u.ben, giay: g.c.giay }); } tr.thuChieu(u, g); },
  },
  tn: () => [],
  nhanh: {
    3: [{ id: 'nhapMon', ten: 'Nhập Môn', mota: 'Đánh trúng +9 Côn Thức thay vì +6' }, { id: 'khiDot', ten: 'Khỉ Đột', mota: 'Kình Thiên Trụ đáp xa hơn 25%', ap(u) { u.gt.chieu.s3.xa *= 1.25; } }, { id: 'saiCon', ten: 'Sải Côn', mota: 'Toàn Phong Côn và Trực Thích +20% tầm', ap(u) { const c = u.gt.chieu; c.s1.vungR *= 1.2; c.s2.dai *= 1.2; c.s2.daiMa *= 1.2; } }],
    6: [{ id: 'canDan', ten: 'Cản Đạn', mota: 'Toàn Phong Côn phá mọi đạn trong 3 đv, kể cả đạn chiêu cuối' }, { id: 'rungChan', ten: 'Rung Chấn', mota: 'Kình Thiên Trụ để vùng chậm 40% trong 3s' }, { id: 'thucGay', ten: 'Thúc Gãy Xương', mota: 'Trực Thích làm đập tường: choáng thêm 0,6s' }],
    9: [{ id: 'hoanhTao', ten: 'Hoành Tảo', mota: 'Trực Thích trúng, dùng lại để trượt tới hất tung 0,4s' }, { id: 'kimCang', ten: 'Kim Cang', mota: 'Toàn Phong Côn chặn 1 đòn bất kỳ' }, { id: 'conKhi', ten: 'Côn Khí', mota: 'Đủ 100 Côn Thức thì hồi ngay ba chiêu đầu (mỗi 20s)' }],
    12: [{ id: 'phanThan', ten: 'Phân Thân', mota: 'Kình Thiên Trụ để lại phân thân xoay côn 1,5s' }, { id: 'kimBong', ten: 'Kim Bổng', mota: 'Đại Thánh thêm cây côn khổng lồ 8 × 3 đv, choáng 0,8s' }, { id: 'batHoai', ten: 'Bất Hoại', mota: 'Trong Đại Thánh nhận ít hơn 25% sát thương' }],
  },
  lenh: { ten: 'Lên cột!', hinh: '🐒', chieu: 's3', mota: 'Bật lên Kình Thiên Trụ ngay' },
  may: { loi: ['canBang', 'laoVao', 'rinhRap'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 2], 6: [2, 1], 9: [2, 0], 12: [0, 2] } },
  nghi: nghiChung({
    cuLy: o => 1.9, neKhien: 3.6,
    giua(o) { const g = o.u.gay; if (g?.pha !== 'tru' || g.chot) return null; const a = goc(g.den, o.d), k = kc(g.den, o.d); return k > 0.4 ? { mx: Math.sin(a), mz: Math.cos(a) } : null; },
    chon(o) {
      const { u, d, mep, k, co, tran, thay } = o, C = u.gt.chieu, an = soAn(u, tran), day = u.mana >= 50 || thanh(u, tran), sapDay = u.mana >= 38 && !day;
      if (o.lai('s2') && k < 6.5 && k > 1.3 && !d.bay) return 's2'; if (co('p') && d.choang < 0.15 && !d.bay) return 'p';
      if (co('s3') && thay && thay.ten !== 'danh' && ['tung', 'tich'].includes(thay.pha) && k < 6 && (thay.ten === 's4' || o.mauU < 0.5)) return 's3';
      if (co('s4') && k < 3.4 && !o.rinh && (o.mauD < 0.65 || o.mauU < 0.45 || o.ketD || an === 1)) return 's4';
      if (sapDay && mep < 1.8 && !an && u.hoi.danh < 0.4) return null;                               // đợi thêm một gậy cho đủ 50
      if (co('s2') && o.nhin && mep < (day ? C.s2.daiMa : C.s2.dai) - 0.4 && (day || mep > 1.6 || o.tuongD < 2.2 || u.hoi.danh > 0.4)) return 's2';
      if (co('s1') && mep < C.s1.vungR - 0.5) return 's1'; if (co('s3') && k < 5.6 && (day || o.ketD || mep > 2.4 || o.mauU < 0.3)) { o.y.xa = k; return 's3'; } return null;
    },
  }),
};
