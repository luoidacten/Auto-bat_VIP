// BORG, nắm đấm huyết chiến. Luật theo DOT_2.md mục 5 (bản THAY_DOI_2: Máu Nóng, mọi chiêu đẩy lùi, Đấu Trường nhốt một người).
import { DT } from '../data.js';
import { goc, kc, diem, lechGoc, xoayToi } from '../toan.js';
import { hetDa, vung, luotQua, bac, nem, canPha, noTron, bayToi, baoVung, diemNgam, trongSan } from '../chieuchung.js';
import { nghiChung, xaTuong } from '../maychung.js';
const gong = (tr, u) => { const c = u.gt.chieu.s3; u.gay = { ten: 's3', c, t: 0, pha: 'tung', xa: 0 }; tr.bao('chieu', { u: u.ben, ten: 's3' }); };
/** Nối thẳng sang Trả Đòn khi bấm E giữa lúc lao hoặc đang Gồng */
const noiE = (tr, u, y) => { const c = u.gt.chieu.s2; u.gay = null; if (tr.dungDuoc(u, 's2')) tr.batDauChieu(u, 's2', c, y); };
/** Mọi cú đẩy của Borg xa thêm 1 đv khi đứng trong võ đài */
const dayB = (tr, u, d, h, q) => tr.day(d, h, q + (u.nho.dai > tr.t ? 1 : 0), u);
const TRAN = 0.3, noTo = u => Math.min(1, u.nho.hut / (TRAN * u.mauMax));
/** Dây võ đài hất Borg về phía địch */
const BAT = { kieu: 'batDay', tung: 0, thu: 0.12, toc: 21, dai: 9, rong: 0.6, tuThan: true, mana: 0 };
/** Mở võ đài quanh p, nhốt Borg và d. Người khác bị đẩy ra ngoài, không vào được */
function moDai(tr, u, d, p, giay) {
  const R = 4.5, V = { x: p.x, z: p.z, r: R, cot: true }, hai = [u, d], cap = Math.max(0, u.capC.s4 - 1); let lucB = 0, lucD = 0; u.nho.dai = tr.t + giay; u.no = giay;
  for (const q of hai) { q.vq = V; q.bay = null; q.quaMep = false; const k = kc(q, V); if (k > R - q.r) { const h = goc(V, q); q.x = V.x + Math.sin(h) * (R - q.r); q.z = V.z + Math.cos(h) * (R - q.r); } }
  for (const e of tr.tuong) if (!hai.includes(e) && e.mau > 0 && !(e.vang > 0) && kc(e, V) < R + 1) { const h0 = goc(V, e); let q = null; for (let i = 0; i < 16 && !q; i++) { const a = h0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.4, o = diem(V, a, R + 1), s = trongSan(tr, o, e.r); if (kc(o, s) < 0.3) q = s; } q ??= trongSan(tr, diem(V, h0, R + 1), e.r); tr.bao('boVang', { u: u.ben, x: e.x, z: e.z, x1: q.x, z1: q.z }); e.bay = null; e.x = q.x; e.z = q.z; tr.nhich(e, 0, 0); }
  const tan = t => { for (const q of hai) if (q.vq === V) { q.vq = null; if (q.mau > 0) { const o = trongSan(t, q, q.r); q.x = o.x; q.z = o.z; if (q.bay) q.bay = null; t.nhich(q, 0, 0); q.x0 = q.x; q.z0 = q.z; } } u.nho.dai = 0; if (u.no > 0) u.no = 0; t.bao('boTan', { u: u.ben, x: V.x, z: V.z, r: R }); };
  tr.bao('boDai', { u: u.ben, x: p.x, z: p.z, r: R, giay });
  return tr.themVat({ loai: 'voDai', u: u.ben, x: p.x, z: p.z, r: R, song: giay, dat: false, buoc(t, v) {
    if (u.mau <= 0 || d.mau <= 0) { tan(t); v.het = 'tan'; v.tan = null; return; }
    for (const e of t.tuong) if (!hai.includes(e) && e.mau > 0) { const k = kc(e, V), m = R + e.r; if (k < m) { const h = goc(V, e); e.x = V.x + Math.sin(h) * m; e.z = V.z + Math.cos(h) * m; if (e.bay) e.bay = null; t.nhich(e, 0, 0); } }
    const cham = q => kc(q, V) > R - q.r - 0.03, vao = q => goc(q, V);
    if (!(d.vang > 0) && t.t >= lucD && !d.bay && cham(d)) { lucD = t.t + 0.6; t.bao('boDay', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, [80, 120, 160][cap] + 0.25 * u.cs.smvl, 'vl', { chieu: 's4', huong: vao(d) }); if (d.mau > 0) nem(t, u, d, vao(d), 1.5, { giay: 0.2 }); }
    if (t.t >= lucB && !u.bay && !(u.choang > 0) && !(u.troi > 0) && (!u.gay || u.gay.ten === 'danh' || u.gay.pha === 'thu') && cham(u) && !(d.vang > 0)) { lucB = t.t + 1.2; u.g = goc(u, d); u.gay = { ten: 's4', c: BAT, t: 0, pha: 'lao', xa: 9, trungNguoi: 0 }; t.bao('boBat', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: Math.min(9, kc(u, d)) }); }
  }, tan });
}
export default {
  id: 'borg',
  so: {
    ten: 'Borg', mau: 0xff7a4a, nl: { ten: 'Máu Nóng', mau: '#ff4a2a' },
    chiso: { mau: [1600, 180], smvl: [63, 3.5], giap: [33, 4], khang: [32, 2], tocDanh: [0.68, 2.5], tocChay: 3.5, tam: 1.45, mana: [100, 0], hoiNL: 0, nlDau: 0 },
    danh: { tung: 0.2, thu: 0.24, xa: false }, noiTai: { ten: 'Huyết Chiến', them: 0.3 }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'chopQuat', ten: 'Chộp & Quật', phim: 'Q', luotDi: true, hoi: bac(11, 8), mana: 0, tung: 0.16, dai: 4.5, rong: 0.45, toc: 18, st: bac(80, 220), smvl: 0.6, choang: 0.7, day: 1.5, thu: 0.24 },
      s2: { kieu: 'traDon', ten: 'Trả Đòn', phim: 'E', hoi: bac(8, 6), mana: 0, tung: 0.45, tam: 4, goc: 50, giua: 0.5, st: bac(80, 220), smvl: 0.7, them: 0.35, khien: 0.6, day: 1.5, thu: 0.16, di: 0.45 },
      s3: { kieu: 'gongMinh', ten: 'Gồng Mình', phim: 'F', hoi: bac(13, 9), mana: 0, tung: 0.05, giay: 1.5, giam: 0.5, di: 0.75, thu: 0.05, tuThan: true, vungR: 2.5, st: bac(40, 120), smvl: 0.3, day: 1 },
      s4: { kieu: 'voDai', ten: 'Đấu Trường La Mã', phim: 'R', luotDi: true, hoi: [90, 75, 60], mana: 0, tung: 0.14, bay: 0.7, xa: 7, vungXa: 3, giay: [6, 6.5, 7], st: [450, 650, 850], smvl: 1.4, choang: 0.6, thu: 0.2 },
    },
  },
  tn: () => [],
  dau(u) { Object.assign(u.nho, { dem: 0, hut: 0, hutLuc: 0, dai: 0, adre: 0, bam: false }); },
  noi: {
    nhan: (tr, u) => 1 + u.gt.noiTai.them * Math.min(1, (1 - u.mau / u.mauMax) / 0.7),
    trungDanh(tr, u, d) { const n = u.nho, moc = u.n.mocNhanh ? 2 : 3; if (++n.dem >= moc) { n.dem = 0; tr.choang(d, u.n.mocNhanh ? 0.2 : 0.3); tr.bao('boMoc', { u: u.ben, x: d.x, z: d.z }); } },
    giam: (tr, u) => (u.gay?.pha === 'gong' ? 1 - u.gay.c.giam : 1) * (u.nho.dai > tr.t ? 0.8 : 1),
    biTrung(tr, u, tu, ca) { const n = u.nho, g = u.gay?.pha === 'gong'; n.hut = Math.min(TRAN * u.mauMax, n.hut + ca * (g ? 1.2 : 0.6)); n.hutLuc = tr.t; if (g) tr.bao('boHut', { u: u.ben }); },
    buoc(tr, u) {
      const n = u.nho; if (n.hut > 0 && tr.t - n.hutLuc > 4) n.hut = Math.max(0, n.hut - 0.1 * u.mauMax * DT); u.mana = u.manaMax * noTo(u); if (u.n.adrenaline && u.choang > 0.15 && !u.bay && tr.t > n.adre && u.capC.s3 > 0) { n.adre = tr.t + 20; u.choang = 0; gong(tr, u); }
      if (u.n.kichDong && u.mau < 0.6 * u.mauMax) u.nhanh.push({ m: 0.12, t: 0.01 }); if (u.n.khatMauB) { n.td0 ??= u.cs.tocDanh; u.cs.tocDanh = n.td0 * (1 + 0.5 * Math.min(1, (1 - u.mau / u.mauMax) / 0.7)); }
      if (n.dai > tr.t) { if (u.n.batBai) { u.mienKC = Math.max(u.mienKC, 0.04); u.neo = Math.max(u.neo, 0.04); } if (u.n.vinhCuu) tr.hoiMau(u, 0.02 * u.mauMax / 60, true); }
    },
  },
  kieu: {
    chopQuat(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('boLao', { u: u.ben, huong: u.g, dai: c.dai }); } if (g.pha !== 'lao') return; if (y.chieu === 's2') g.noi = true;
      if (!g.doi && y.chieu === 's1' && g.di > 0.4 && y.ngam !== undefined && Math.abs(lechGoc(u.g, y.ngam)) > 0.12) { g.doi = true; u.g = y.ngam; tr.bao('boLao', { u: u.ben, huong: u.g, dai: c.dai - g.di }); }      // bấm lại Q giữa đường: đổi hướng một lần
      if (!luotQua(tr, u, g, { ...c, dung: true }, d => { const ca = tr.gay(u, d, 's1', u.g); if (!ca || d.mau <= 0) return; if (u.n.nemTuThan) { tr.bao('boNem', { u: u.ben }); tr.day(d, u.g, 3.5, u); tr.choang(d, c.choang); return; } tr.bao('boQuat', { u: u.ben }); if (!nem(tr, u, d, u.g + Math.PI, kc(u, d) + c.day + (u.nho.dai > tr.t ? 1 : 0), { giay: 0.3, cao: 1.7, choang: c.choang })) tr.choang(d, c.choang); u.g += Math.PI; })) return; if (g.noi) return noiE(tr, u, { ...y, ngam: goc(u, tr.dich(u)) }); tr.thuChieu(u, g);
    },
    traDon(tr, u, g, y) {
      const c = g.c, n = u.nho;
      if (!g.an) { g.an = true; g.nong = n.hut; g.day = noTo(u); n.hut = 0; if (g.nong > 5) { tr.taoKhien(u, g.nong * (u.n.hapThu ? 0.9 : c.khien), 2.5); tr.bao('boNong', { u: u.ben, manh: g.day }); } }
      if (g.pha === 'tung' && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 0.11); if (hetDa(g)) { if (u.n.xeBoc) { g.pha = 'lao'; g.t = 0; tr.bao('boLao', { u: u.ben, huong: u.g, dai: 3, to: true }); } else g.pha = 'dam'; }
      if (g.pha === 'lao') { if (kc(u, tr.dich(u)) > 1.5 && !luotQua(tr, u, g, { dai: 3, toc: 20, rong: 0.4, dung: true })) return; g.pha = 'dam'; } if (g.pha !== 'dam') return;
      const st = tr.stChieu(u, 's2') + c.them * g.nong, co = tr.quetTrung(u, vung(u, { tam: c.tam, goc: c.goc }), st); let giua = false;
      for (const d of co || []) { const w = goc(u, d), k = kc(u, d), g2 = Math.abs(Math.sin(w - u.g)) * k < c.giua + d.r * 0.35; giua ||= g2; if (tr.satThuong(u, d, st, g2 ? 'chuan' : 'vl', { chieu: 's2', huong: w })) { dayB(tr, u, d, w, c.day); if (u.n.nganCanB && g.day >= 0.5) tr.choang(d, 0.6); if (u.n.nhietLuong) tr.dot(u, d, 'nhiet', 20 + 4 * u.cap, 3, 'phep'); } }
      tr.bao('boTra', { u: u.ben, huong: u.g, manh: g.day, trung: co, giua, dai: c.tam }); tr.thuChieu(u, g);
    },
    gongMinh(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'gong'; g.t = 0; } if (g.pha !== 'gong') return; canPha(u); u.mienKC = 0; const noi = y.chieu === 's2' && g.t > 0.12; if (g.t < c.giay && !noi && !(g.t > 0.25 && y.chieu === 's3')) return;
      tr.bao('boBung', { u: u.ben, x: u.x, z: u.z, r: c.vungR, manh: noTo(u) }); noTron(tr, u, u.x, u.z, c.vungR, tr.stChieu(u, 's3'), { loai: 'vl', chieu: 's3', sau: (d, h) => { if (!noi) dayB(tr, u, d, h, c.day); } }); if (noi) return noiE(tr, u, y); tr.thuChieu(u, g);
    },
    voDai(tr, u, g) {
      const c = g.c; if (hetDa(g)) { g.pha = 'bay'; g.t = 0; g.den = diemNgam(tr, u, g); tr.bao('boNhay', { u: u.ben, x: u.x, z: u.z, x1: g.den.x, z1: g.den.z, giay: c.bay, r: c.vungXa }); baoVung(tr, u, g.den, c.vungXa, c.bay, 2.2); }
      if (g.pha !== 'bay') return; canPha(u); u.vang = Math.max(u.vang, 0.03); u.hienV = true; if (!bayToi(tr, u, g, g.den, c.bay, 7)) return; u.vang = 0; const p = { x: u.x, z: u.z }; tr.bao('boDap', { u: u.ben, ...p, r: c.vungXa });
      const gan = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && !d.vq && kc(d, p) < c.vungXa + d.r).sort((a, b) => kc(a, p) - kc(b, p))[0]; noTron(tr, u, p.x, p.z, c.vungXa, tr.stChieu(u, 's4'), { loai: 'vl', chieu: 's4', sau: d => tr.choang(d, c.choang) });
      if (gan && gan.mau > 0) moDai(tr, u, gan, p, c.giay[Math.max(0, u.capC.s4 - 1)] + (u.n.vinhCuu ? 2 : 0)); else if (!gan) tr.bot(u, 's4', 0.4 * tr.hoiCua(u, 's4')); tr.thuChieu(u, g);
    },
    batDay(tr, u, g) { const c = g.c, cap = Math.max(0, u.capC.s4 - 1); if (g.pha !== 'lao') return; canPha(u); if (luotQua(tr, u, g, { ...c, dung: true }, d => { if (tr.satThuong(u, d, [100, 150, 200][cap] + 0.4 * u.cs.smvl, 'vl', { chieu: 's4', huong: u.g })) { tr.bao('boTong', { u: u.ben, x: d.x, z: d.z }); dayB(tr, u, d, u.g, 2); } })) tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'kichDong', ten: 'Kích Động', mota: 'Dưới 60% máu: +12% tốc chạy' }, { id: 'coBap', ten: 'Cơ Bắp Thép', mota: '+150 máu, +8% kháng hiệu ứng', ap(u) { u.mauMax += 150; u.mau = u.mauMax; u.cs.khangHU += 0.08; } }, { id: 'mocNhanh', ten: 'Móc Nhanh', mota: 'Choáng mỗi đòn thứ 2, còn 0,2s' }],
    6: [{ id: 'hapThu', ten: 'Hấp Thụ', mota: 'Khiên của Trả Đòn bằng 90% Máu Nóng thay vì 60%' }, { id: 'nemTuThan', ten: 'Ném Tử Thần', mota: 'Chộp & Quật thành ném về trước, đẩy 3,5 đv' }, { id: 'adrenaline', ten: 'Adrenaline', mota: 'Bị khống chế thì tự Gồng (mỗi 20s)' }],
    9: [{ id: 'batBai', ten: 'Bất Bại', mota: 'Trong võ đài không thể cản phá' }, { id: 'nganCanB', ten: 'Ngàn Cân', mota: 'Trả Đòn từ nửa thanh Máu Nóng choáng 0,6s' }, { id: 'nhietLuong', ten: 'Nhiệt Lượng', mota: 'Trả Đòn gây thiêu đốt 3s' }],
    12: [{ id: 'xeBoc', ten: 'Xe Bọc Thép', mota: 'Trả Đòn lao tới 3 đv trước khi đấm' }, { id: 'khatMauB', ten: 'Khát Máu', mota: 'Càng ít máu đánh càng nhanh, tối đa +50%' }, { id: 'vinhCuu', ten: 'Vĩnh Cửu', mota: 'Võ đài thêm 2s, trong đó hồi 2% máu mỗi giây' }],
  },
  lenh: { ten: 'Gồng lên!', hinh: '💪', chieu: 's3', mota: 'Gồng Mình ngay khi hồi xong' },
  may: { loi: ['laoVao', 'canBang', 'laoVao'], phep: ['thieuDot', 'laChan'], nhanh: { 3: [1, 0], 6: [0, 2], 9: [1, 0], 12: [1, 2] } },
  /** Gặp Borg: đang Gồng thì ngừng tay lùi ra; bị nhốt trong võ đài thì giữ mình ở giữa, đừng để lưng gần dây */
  gap(tran, u, d, m, y, di) {
    if (m.bo || u.gay) return; if (d.gay?.pha === 'gong') { y.danh = false; if (!y.chieu || !u.gt.chieu[y.chieu]?.luotDi) delete y.chieu; di(tran, u, d, m, { cuLy: 4.6, vong: m.vong }); return; }
    if (u.vq?.cot && kc(u, u.vq) > 2.7) di(tran, u, d, m, { cuLy: 2, toi: { x: u.vq.x, z: u.vq.z } });
  },
  nghi: nghiChung({
    cuLy: o => 1.2, neKhien: 3.4,
    /** Trong võ đài mà địch chạy xa, dây lại ở sát lưng: lùi vào dây để được bật tới */
    toi(o) { const { u, k, tran } = o, V = u.vq; if (!V?.cot || k < 3.4 || u.hoi.s1 <= 0 || u.gay) return null; const h = goc(V, u); return kc(u, V) > 2.2 ? diem(V, h, V.r) : null; },
    giua(o) {
      const { u, d, k, thay } = o, g = u.gay; if (g.ten === 's1' && g.pha === 'lao') { const l = Math.abs(lechGoc(u.g, goc(u, d))); return !g.doi && l > 0.3 && k < 4 ? { chieu: 's1' } : u.hoi.s2 <= 0 && u.nho.hut > 0.12 * u.mauMax && !u.n.nemTuThan ? { chieu: 's2' } : null; }
      if (g.pha === 'gong' && g.t > 0.35) { if (u.hoi.s2 <= 0 && k < 3.6 && (noTo(u) > 0.75 || g.t > 1.2)) return { chieu: 's2' }; if (g.t > 0.7 && k < 2.4 && !thay) return { chieu: 's3' }; } return null;
    },
    chon(o) {
      const { u, d, mep, k, co, tran, thay } = o, C = u.gt.chieu, h = noTo(u), dai = u.vq?.cot;
      if (co('s4') && k < 7.4 && !o.rinh && !d.vq && (o.ketD || o.hoiD('p') > 0.5 || o.so < 0.03) && (o.mauD < 0.75 || o.mauU < 0.5 || o.ketD)) { o.y.xa = k; return 's4'; }
      if (co('s2') && mep < C.s2.tam - 0.7 && (h > 0.4 || o.ketD || o.chet('s2') || (dai && xaTuong(tran, d, o.h, 3) < 2) || (h > 0.15 && u.hoi.s3 > 3))) return 's2';
      if (co('s1') && o.nhin && mep < C.s1.dai - 0.4 && (mep > 0.9 || u.hoi.danh > 0.35)) return 's1';
      if (co('s3') && k < 5 && ((thay && (thay.ten !== 'danh' || (k < 2.6 && tran.rnd() < 0.3))) || (o.ban && k < 8)) && !o.ketD) return 's3'; return null;
    },
  }),
};
