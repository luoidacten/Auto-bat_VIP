// DR. VECTOR, kỹ sư laser. Luật theo DOT_4.md mục 4. Tia trúng ngay. Lời người dùng 29/12/2026: đánh thường và chiêu xuyên tường; Radar làm lộ kẻ địch ở gần và xua sương mù.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi, trongVung } from '../toan.js';
import { hetDa, bac, noTron, diemNgam, baoVung, vungCham } from '../chieuchung.js';
import { lapBang, themDan, matDan, buocBang, hetDan } from '../bangdan.js';
import { nghiChung } from '../maychung.js';
const RADAR = { lo: 10, den: 12, giay: 4 }, TUONG = 1.15, bacCua = (u, k, f) => u.gt.chieu[k][f][Math.max(0, u.capC[k] - 1)];
/** Tia đi được bao xa trước khi đụng cột */
export function daiTia(tr, u, h, dai) { for (let i = 0.4; i < dai; i += 0.1) { const p = diem(u, h, i); if (tr.san.cot.some(c => kc(c, p) < c.r)) return i; } return dai; }
export default {
  id: 'vector', muKhong: ['s2'],
  so: {
    ten: 'Dr. Vector', mau: 0x40e0ff,
    chiso: { mau: [1380, 158], smvl: [60, 3.2], giap: [25, 3.7], khang: [30, 1.4], tocDanh: [0.65, 2], tocChay: 3.3, tam: 6.5, mana: [320, 40] },
    danh: { tung: 0.22, thu: 0.2, xa: true, tocDan: 90, xuyenCot: true }, noiTai: { ten: 'Laser Gun', chi: 0.15, sauLung: 0.6 }, uuTien: ['s3', 's1', 's2'],
    chieu: {
      s1: { kieu: 'taiKich', ten: 'Tái Kích', phim: 'Q', hoi: bac(12, 9), mana: 45, tung: 0.12, so: 3, them: bac(0.2, 0.36), st: [0, 0, 0, 0, 0], thu: 0.06, di: 0.8, tuThan: true },
      s2: { kieu: 'radar', ten: 'Radar', phim: 'E', hoi: bac(16, 12), mana: 50, tung: 0.1, khien: bac(80, 220), tamThem: 1.5, nhanh: 0.25, st: [0, 0, 0, 0, 0], thu: 0.08, di: 0.8, tuThan: true },
      s3: { kieu: 'bomTu', ten: 'Bom Từ Tính', phim: 'F', loai: 'phep', hoi: bac(15, 11), mana: 55, tung: 0.2, xa: 7, bay: 0.5, vungXa: 2.5, st: bac(85, 205), smpt: 0.45, choang: 0.8, nhe: bac(0.1, 0.18), thu: 0.18 },
      s4: { kieu: 'phaoHK', ten: 'Pháo Hư Không', phim: 'R', loai: 'phep', ne: true, hoi: [100, 85, 70], mana: 100, giu: true, haiKieu: 'chạm: bắn khi tụ xong; giữ: tụ thêm, đau tới +35%', tung: 0.7, tich: 0.8, them: 0.35, dai: 14, rong: 0.75, st: [500, 725, 950], smpt: 1.45, boGiap: 0.3, thu: 0.35 },
    },
  },
  tn: u => [{ n: u.bang.n, max: u.bang.max, mau: u.nho.tai > 0 ? '#ffffff' : '#40e0ff' }],
  duocDanh: (tr, u) => !hetDan(u),
  dau(u) { u.cs.chiMang = Math.min(1, u.cs.chiMang + u.gt.noiTai.chi); lapBang(u, 8, u.n.tuQuang ? 1.3 : 1.8); Object.assign(u.nho, { tai: 0, radar: 0, nhe: 0, khienR: null, tam0: u.cs.tam, vcDen: null }); },
  banDanh(tr, u, g, d) {
    const n = u.nho, h = g.khoa ? goc(u, d) : u.g, dich = tr.dich(u), H = { x: u.x, z: u.z, g: h, dai: u.cs.tam + 1, rong: 0.12 }; u.g = h; let o = {}, st = u.cs.smvl; if (n.tai > 0) { n.tai--; st *= 1 + bacCua(u, 's1', 'them'); if (!n.tai) o.chi = true; if (u.n.luongTu) o.boGiap = 0.4; } const tai = !!u.nho.taiMax && n.tai < n.taiMax; if (!n.tai) n.taiMax = 0;
    if (u.n.hutNL) o.sau = (t, u2, d2, ca, chi) => { if (chi) u2.mana = Math.min(u2.manaMax, u2.mana + 12); };
    const manhX = u.n.xuyenHH, den = H.dai, sauL = manhX ? 1 : u.gt.noiTai.sauLung, muc = g.khoa ? d : dich, k = kc(u, muc), trung = muc.mau > 0 && !(muc.vang > 0) && !muc.het && k - muc.r <= den && (g.khoa || trongVung({ ...H, dai: den }, muc));
    tr.bao('vcTia', { u: u.ben, huong: h, dai: trung ? k : den, manh: tai, chi: !!o.chi, trung }); if (trung) tr.trungDanh(u, muc, st * (manhX && k > daiTia(tr, u, h, k) + 0.05 ? TUONG : 1), h, o); let sau = false;
    for (const v of tr.vat) if (v !== muc && v.mauMax && (v.u - u.ben) % 2 && !v.het && trongVung({ ...H, dai: den }, v)) tr.danhVat(v, st * sauL, u); if (muc !== dich && dich.mau > 0 && !(dich.vang > 0) && trongVung({ ...H, dai: den }, dich)) sau = true; if (sau) tr.trungDanh(u, dich, st * sauL, h, {}); matDan(tr, u);
  },
  noi: {
    buoc(tr, u) {
      buocBang(tr, u); const n = u.nho, d = tr.dich(u), r = n.radar > tr.t; u.cs.tam = n.tam0 + (r ? u.gt.chieu.s2.tamThem : 0); if (r) for (const e of tr.dichs(u)) if (e.mau > 0 && kc(u, e) < RADAR.lo) { tr.soi(e, 0.2); e.loRo = Math.max(e.loRo || 0, tr.t + 0.2); } if (n.vcDen) { if (r) { n.vcDen.x = u.x; n.vcDen.z = u.z; } else n.vcDen = null; }
      const k = n.khienR; if (k) { if (k.v <= 0) { n.khienR = null; if (u.n.xungDien && k.t > 0) { tr.bao('vcXung', { u: u.ben, r: 3 }); if (kc(u, d) - d.r < 3) tr.lamCham(d, 0.5, 1.5); } } else if (k.t <= 0) n.khienR = null; }
    },
    nhan(tr, u, d, { phu }) { return u.nho.nhe > tr.t && !phu ? 1 + bacCua(u, 's3', 'nhe') : 1; },
  },
  kieu: {
    taiKich(tr, u, g) { if (!hetDa(g)) return; themDan(tr, u); u.nho.tai = u.nho.taiMax = u.n.tangCuong ? 4 : g.c.so; u.hoi.danh = 0; tr.bao('vcTai', { u: u.ben }); tr.thuChieu(u, g); },
    radar(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; u.nho.khienR = tr.taoKhien(u, bacCua(u, 's2', 'khien') + 0.3 * u.cs.smpt + 0.05 * u.mauMax, 3); u.nhanh.push({ m: c.nhanh, t: 2 }); u.nho.radar = tr.t + RADAR.giay; if (tr.suong) u.nho.vcDen = tr.suong.thapDen(u.phe, u.x, u.z, RADAR.den, RADAR.giay, true); tr.bao('vcRadar', { u: u.ben, r: RADAR.lo });
      for (const v of tr.vat) if (v.anh && (v.u - u.ben) % 2) { if (u.n.trietTieuV) v.het = 'vo'; else v.te = tr.t + 2; } tr.thuChieu(u, g);
    },
    bomTu(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), st = tr.stChieu(u, 's3'); tr.bao('vcNem', { u: u.ben, x: p.x, z: p.z, r: c.vungXa, giay: c.bay }); baoVung(tr, u, p, c.vungXa, c.bay, 1.8);
      tr.themVat({ loai: 'hen', u: u.ben, x: p.x, z: p.z, song: c.bay, dat: false, tan(t) { t.bao('vcNo', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); noTron(t, u, p.x, p.z, c.vungXa, st, { chieu: 's3', sau(d) { t.choang(d, c.choang); d.camLuot = Math.max(d.camLuot, 1.5); u.nho.nhe = t.t + 3; } });
        if (u.n.vucTu) vungCham(t, u, p, { loai: 'vucTu', r: c.vungXa, giay: 3, m: 0.15, them: (_, d) => { d.camLuot = Math.max(d.camLuot, 0.1); } }); } }); tr.thuChieu(u, g);
    },
    phaoHK(tr, u, g, y) {
      const c = g.c; if (!g.bao) { g.bao = true; tr.bao('vcTu', { u: u.ben, giay: c.tung, dai: c.dai, rong: c.rong }); } if (g.pha === 'tung' && y.ngam !== undefined && g.t < c.tung - 0.22) u.g = xoayToi(u.g, y.ngam, 1.7 * DT); if (hetDa(g)) { g.pha = 'tich'; g.t = 0; if (y.giu) tr.bao('vcTuThem', { u: u.ben, giay: c.tich }); } if (g.pha !== 'tich') return; if (y.giu && g.t < c.tich) { if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 1.1 * DT); return; } const q = Math.min(1, g.t / c.tich);
      const dai = c.dai, H = { x: u.x, z: u.z, g: u.g, dai, rong: c.rong }, st = tr.stChieu(u, 's4') * (1 + c.them * q), co = tr.quetTrung(u, H, st, { quaCot: true }); tr.bao('vcPhao', { u: u.ben, huong: u.g, dai, rong: c.rong, trung: co, q }); for (const d of co || []) tr.satThuong(u, d, st, 'phep', { chieu: 's4', huong: u.g, boGiap: c.boGiap }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'tuQuang', ten: 'Tụ Quang', mota: 'Nạp 1.3s thay vì 1.8s' }, { id: 'tuyetDoi', ten: 'Tuyệt Đối', mota: '+12% chí mạng', ap(u) { u.cs.chiMang += 0.12; } }, { id: 'giaTocV', ten: 'Gia Tốc', mota: 'S2 tăng 45% tốc chạy', ap(u) { u.gt.chieu.s2.nhanh = 0.45; } }],
    6: [{ id: 'vucTu', ten: 'Vực Từ', mota: 'S3 để lại vùng cấm lướt 3s' }, { id: 'xungDien', ten: 'Xung Điện', mota: 'Khiên S2 vỡ: chậm 50% quanh 3 đv' }, { id: 'tangCuong', ten: 'Tăng Cường', mota: 'S1 cường hóa 4 phát' }],
    9: [{ id: 'trietTieuV', ten: 'Triệt Tiêu', mota: 'S2 xóa sạch ảo ảnh địch' }, { id: 'hutNL', ten: 'Hút Năng Lượng', mota: 'Chí mạng hồi 12 mana' }, { id: 'xuyenHH', ten: 'Xuyên Hoàn Hảo', mota: 'Kẻ đứng sau mục tiêu chịu đủ 100% thay vì 60%; bắn xuyên tường đau thêm 15%' }],
    12: [{ id: 'hyperBeam', ten: 'Hyper-Beam', mota: 'S4 tụ 0.4s thay vì 0.7s', ap(u) { u.gt.chieu.s4.tung = 0.4; } }, { id: 'sieuCuLy', ten: 'Siêu Cự Ly', mota: 'S2 cộng 3 đv tầm', ap(u) { u.gt.chieu.s2.tamThem = 3; } }, { id: 'luongTu', ten: 'Lượng Tử', mota: 'Các phát của S1 bỏ qua 40% giáp' }],
  },
  lenh: { ten: 'Ném bom từ!', hinh: '🧲', chieu: 's3', mota: 'Ném Bom Từ Tính vào chỗ địch' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [2, 1], 9: [2, 1], 12: [0, 2] } },
  /** Không thấy ai mà đoán địch quanh đây: bật Radar */
  suongTim(tran, u, T, h, khuat) { if (khuat > 0.6 && tran.daRa(u) && tran.dungDuoc(u, 's2') && T.trong(h, u.x, u.z, RADAR.lo - 1) > 0.55) return { chieu: 's2' }; return null; },
  nghi: nghiChung({
    tha: o => { const { d, u } = o, con = Math.max(d.choang, d.troi), q = u.gay.t; return !(con > 0.18 && con < 9) && !(o.k > 7 && !o.sat && q < 0.5); },
    vong: true, neKhien: 3.6, cuLy: o => o.u.bang.nap > 0.3 ? 6.8 : 6 + (o.u.nho.radar > o.tran.t ? 1 : 0), an: o => o.co('s2') ? 's2' : null,
    chon(o) {
      const { u, d, k, co } = o, b = u.bang, nguy = o.sat && k < 2.8;
      if (co('s4') && k < 12 && o.nhin && ((d.choang > 0.32 || d.troi > 0.32) || o.mauD < 0.22) && !d.bay) return 's4';
      if (co('s3') && k < 7.2 && (o.ketD || o.chamD || k < 5 || (d.gay && d.gay.ten !== 'danh') || o.m.cho > 3)) { o.y.xa = k; o.m.cho = 0; return 's3'; }
      if (co('s1') && k < 7 && o.nhin && (b.n <= 1 || b.nap > 0.4 || (d.choang > 0.3 && b.n < 8))) return 's1';
      if (co('s2') && (nguy || (k > 6.6 && k < 8.4 && o.mauD < 0.35) || (o.mauU < 0.6 && k < 6 && !!d.gay))) return 's2'; return null;
    },
  }),
};
