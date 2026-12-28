// GIDEON, điểm ngọt mũi kiếm. Luật theo DOT_2.md mục 3.
import { goc, kc, diem } from '../toan.js';
import { hetDa, vung, quat, bac, canPha, khuat, rao } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
const mui = (u, d, dai) => kc(u, d) - d.r > dai * 0.66;
export default {
  id: 'gideon',
  so: {
    ten: 'Gideon', mau: 0xffd24a,
    chiso: { mau: [1550, 175], smvl: [68, 3.8], giap: [35, 4.2], khang: [32, 2], tocDanh: [0.6, 0], tocChay: 3.4, tam: 2.7, mana: [300, 40] },
    danh: { tung: 0.34, thu: 0.34, xa: false }, noiTai: { ten: 'Điểm Ngọt', them: 0.3, bot: 0.3, cham: 0.2, quy: 1 }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'quetNgang', ten: 'Quét Ngang', phim: 'Q', hoi: bac(9, 7), mana: 45, tung: 0.5, do: 0.35, tam: 3, goc: 180, st: bac(80, 220), smvl: 0.8, di: 0.45, thu: 0.3 },
      s2: { kieu: 'boDoc', ten: 'Bổ Dọc', phim: 'E', ne: true, hoi: bac(11, 8), mana: 55, tung: 0.36, dai: 5.5, rong: 0.45, st: bac(90, 250), smvl: 0.9, theoCap: { troi: bac(0.6, 1.2) }, thu: 0.35 },
      s3: { kieu: 'diaChanG', ten: 'Địa Chấn', phim: 'F', giu: true, hoi: bac(16, 12), mana: 60, tich: 1.6, cham: 0.75, do: 0.4, tam: 3.5, st: bac(60, 200), smvl: 0.5, hat: [0.5, 0.9], thu: 0.3, tuThan: true },
      s4: { kieu: 'khaiThien', ten: 'Khai Thiên Lập Địa', phim: 'R', hoi: [100, 85, 70], mana: 100, tung: 0.25, bay: 0.9, xa: 9, vungXa: 3, ria: 6, riaHe: 0.45, st: [600, 850, 1100], smvl: 1.8, hat: 1, thu: 0.4 },
      p: { kieu: 'canKiem', ten: 'Cán Kiếm', phim: 'Shift', hoi: [9], mana: 25, tung: 0.12, tam: 1.6, goc: 110, st0: 30, stCap: 6, smvl: 0.2, choang: 0.4, day: 2.7, thu: 0.22 },
    },
  },
  dau(u) { u.cs.tocDanh = u.gt.chiso.tocDanh[0]; u.nho.heDanh = 1 + u.cs.tocDanhPt * u.gt.noiTai.quy; u.nho.gayLuc = 0; },
  noi: {
    nhan(tr, u, d, { chieu }) { if (chieu !== 'danh') return 1; const n = u.gt.noiTai, m = kc(u, d) - d.r, T = u.cs.tam; if (m >= T * 0.62) { u.nho.ngot = tr.t; return u.nho.heDanh * (1 + n.them); } return u.nho.heDanh * (m < T * 0.36 ? 1 - n.bot : 1); },
    trungDanh(tr, u, d) { if (u.nho.ngot !== tr.t) return; tr.lamCham(d, u.gt.noiTai.cham, 1.2); tr.bao('giNgot', { u: u.ben, x: d.x, z: d.z }); if (u.n.gayBinh) u.nho.gayLuc = tr.t + 3; },
    giam(tr, u, tu) { const g = u.gay; return (g && g.c?.do && ['tung', 'tich'].includes(g.pha) ? 1 - g.c.do : 1) * (tu && u.nho.gayLuc > tr.t ? 0.8 : 1); },
    dapTuong(tr, u, d) { if (u.n.hucVang && d.nho.vang6 > tr.t) tr.choang(d, d.choang + 0.6); },
    buoc(tr, u) { if (u.n.kienCo && u.gay?.c?.do && ['tung', 'tich'].includes(u.gay.pha)) tr.hoiMau(u, 0.02 * u.mauMax / 60, true); },
  },
  kieu: {
    quetNgang(tr, u, g, y) { if (g.pha === 'tung' && g.t < 0.35 && y.ngam !== undefined) u.g = y.ngam; if (!hetDa(g)) return; const c = g.c; tr.bao('giQuet', { u: u.ben, huong: u.g, trung: quat(tr, u, g, vung(u, { tam: c.tam, goc: c.goc })) }); tr.thuChieu(u, g); },
    boDoc(tr, u, g) { if (!hetDa(g)) return; const c = g.c, co = quat(tr, u, g, vung(u, { dai: c.dai, rong: c.rong }), { sau: d => { if (!mui(u, d, c.dai)) return; g.mui = true; tr.troiChan(d, c.troi); if (u.n.troiDinh) d.nho.camLuot = tr.t + 1.5; } }); tr.bao('giBo', { u: u.ben, huong: u.g, dai: c.dai, trung: co, mui: g.mui }); tr.thuChieu(u, g); },
    diaChanG(tr, u, g, y) {
      const c = g.c; if (g.pha !== 'tich') return; canPha(u); const p = Math.min(1, g.t / c.tich); if (p >= 1 && !g.day) { g.day = true; tr.bao('tichDay', { u: u.ben }); } if ((y.giu && g.t < c.tich + 0.5) || g.t < 0.25) return;
      const r = 2 + (c.tam - 2) * p, x = u.x, z = u.z, co = quat(tr, u, g, { x, z, r }, { sau: d => tr.hatTung(d, c.hat[0] + (c.hat[1] - c.hat[0]) * p) }); tr.bao('giDat', { u: u.ben, x, z, r, trung: co, day: p >= 1 });
      if (u.n.bocPha) tr.themVat({ loai: 'baiDa', u: u.ben, x, z, r, nguy: r, nguyNang: 0.4, song: 3, dat: false, buoc(t, v) { if (v.nhip > t.t) return; for (const d of t.dichs(u)) if (kc(d, v) < r) { v.nhip = t.t + 0.3; t.lamCham(d, 0.4, 0.35); } } }); tr.thuChieu(u, g);
    },
    khaiThien(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { const p = diem(u, u.g, g.xa), W = tr.bien.w - 0.6, H = tr.bien.h - 0.6; g.dx = Math.max(-W, Math.min(W, p.x)); g.dz = Math.max(-H, Math.min(H, p.z)); g.pha = 'bay'; g.t = 0; u.no = 1.6; g.x0 = u.x; g.z0 = u.z; tr.bao('giNhay', { u: u.ben, x: g.dx, z: g.dz, r: c.vungXa, ria: c.ria, giay: c.bay }); }
      if (g.pha !== 'bay') return; const p = Math.min(1, g.t / c.bay); khuat(u, 9 * Math.sqrt(Math.sin(Math.PI * Math.min(1, p)))); const q = Math.min(1, p * 1.3); u.x = g.x0 + (g.dx - g.x0) * q; u.z = g.z0 + (g.dz - g.z0) * q; if (g.t < c.bay) return; u.vang = 0; u.cao = 0; tr.nhich(u, 0, 0);
      const x = u.x, z = u.z, st = tr.stChieu(u, 's4'), tam = tr.quetTrung(u, { x, z, r: c.vungXa }, st, { quaCot: true }), ria = (tr.quetTrung(u, { x, z, r: c.ria }, st * c.riaHe, { quaCot: true, vat: false }) || []).filter(e => !tam || !tam.includes(e)), H = e => kc(u, e) > 0.2 ? goc(u, e) : u.g; tr.bao('giRoi', { u: u.ben, x, z, r: c.vungXa, ria: c.ria, trung: !!tam || ria.length > 0 });
      for (const e of tam || []) if (tr.satThuong(u, e, st, 'vl', { chieu: 's4', huong: H(e) })) tr.hatTung(e, c.hat); for (const e of ria) if (tr.satThuong(u, e, st * c.riaHe, 'vl', { chieu: 's4', huong: H(e) })) tr.lamCham(e, 0.5, 1.5);
      if (u.n.vachDa) rao(tr, u, { loai: 'vachDa', x, z, r: 3.6, giay: 3 }); if (u.n.xungTran) for (const k of ['s1', 's2', 's3']) u.hoi[k] = 0; tr.thuChieu(u, g);
    },
    canKiem(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.bao('giCan', { u: u.ben, huong: u.g, trung: quat(tr, u, g, vung(u, { tam: c.tam, goc: c.goc }), { sau: (d, h) => { const l = u.n.hucVang && d.hoiTuong <= 0; tr.day(d, goc(u, d), c.day, u); if (l) d.nho.vang6 = tr.t + 0.8; if (!d.bay) tr.choang(d, c.choang); else d.choang = Math.max(d.choang, c.choang); } }) }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'chuanXacG', ten: 'Chuẩn Xác', mota: 'Điểm Ngọt +45% thay vì +30%', ap(u) { u.gt.noiTai.them = 0.45; } }, { id: 'trongLucG', ten: 'Trọng Lực', mota: 'Điểm Ngọt làm chậm 35%', ap(u) { u.gt.noiTai.cham = 0.35; } }, { id: 'thietThan', ten: 'Thiết Thân', mota: '+25% Kháng Đẩy, +150 máu', ap(u) { u.khangDay += 0.25; u.mauMax += 150; u.mau = u.mauMax; } }],
    6: [{ id: 'troiDinh', ten: 'Trói Đinh', mota: 'Bổ Dọc đúng mũi kiếm: trói lâu hơn 0,4s', ap(u) { const c = u.gt.chieu.s2; c.troi += 0.4; } }, { id: 'hucVang', ten: 'Húc Văng', mota: 'Cán Kiếm làm địch đập tường thì choáng thêm 0,6s' }, { id: 'kienCo', ten: 'Kiên Cố', mota: 'Đang gồng: hồi 2% máu mỗi giây' }],
    9: [{ id: 'bocPha', ten: 'Bộc Phá', mota: 'Địa Chấn để lại bãi đá, chậm 40% trong 3s' }, { id: 'doGat', ten: 'Đỡ Gạt', mota: 'Quét Ngang giảm 60% sát thương khi gồng', ap(u) { u.gt.chieu.s1.do = 0.6; } }, { id: 'nganCan', ten: 'Ngàn Cân', mota: 'Quy đổi tốc đánh thành sát thương ×1,25', ap(u) { u.gt.noiTai.quy = 1.25; u.nho.heDanh = 1 + u.cs.tocDanhPt * 1.25; } }],
    12: [{ id: 'vachDa', ten: 'Vách Đá', mota: 'Khai Thiên dựng vòng đá nhốt địch 3s' }, { id: 'xungTran', ten: 'Xung Trận', mota: 'Khai Thiên hồi lại ba chiêu thường' }, { id: 'gayBinh', ten: 'Gãy Binh Khí', mota: 'Điểm Ngọt: địch gây ít hơn 20% sát thương lên bạn trong 3s' }],
  },
  lenh: { ten: 'Địa chấn!', hinh: '⛰', chieu: 's3', mota: 'Cắm kiếm gồng ngay' },
  may: { loi: ['canBang', 'thaDieu', 'sanMep'], phep: ['laChan', 'thieuDot'], nhanh: { 3: [0, 2], 6: [1, 2], 9: [1, 0], 12: [2, 0] } },
  nghi: nghiChung({
    cuLy: o => 2.95, neKhien: 3.8,
    tha: o => { const g = o.u.gay, r = 2 + 1.5 * Math.min(1, g.t / 1.6); return g.t >= 1.6 || (g.t > 0.4 && o.mep < r - 0.2 && (o.ketD || o.mep > r - 0.9 || o.chet('s3'))); },
    giuXa: o => o.k < 2.6 && o.co('p') ? 'p' : null, khongDanh: o => o.mep < 0.9 && o.u.hoi.p < 0.5 && !o.ketD,
    chon(o) {
      const { u, d, mep, k, co, tran, thay } = o, C = u.gt.chieu;
      if (co('p') && mep < 1.2 && !o.ketD) return 'p'; if (co('s4') && k < 8.8 && !o.rinh && (o.ketD || (o.chamD && k > 3) || o.mauD < 0.45 || o.mauU < 0.35)) return 's4';
      if (co('s2') && o.nhin && mep < C.s2.dai - 0.5 && (o.ketD || (mep > 2.4 && (d.gay || o.chamD || tran.rnd() < 0.05)))) return 's2';
      if (co('s3') && mep < 2.2 && ((thay && thay.ten !== 'danh') || o.ketD || o.mauU < 0.5)) return 's3'; if (co('s1') && mep < C.s1.tam - 0.3 && (u.hoi.danh > 0.3 || o.ketD || mep < 1.3)) return 's1'; return null;
    },
  }),
};
