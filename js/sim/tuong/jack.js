// JACK "SÁU LỖ", tay chơi xúc xắc. Luật theo DOT_4.md mục 5. Mỗi lần nạp đầy ổ là gieo một mặt, mặt đó theo cả ổ.
import { DT } from '../data.js';
import { goc, kc, xoayToi } from '../toan.js';
import { hetDa, bac, noTron, truot, huongLuot } from '../chieuchung.js';
import { lapBang, themDan, matDan, buocBang, hetDan } from '../bangdan.js';
import { nghiChung, huongThoat, dangRaChieu } from '../maychung.js';
const THEM = [0, 0, 0.05, 0.1, 0.15, 0.2, 0], bacCua = (u, k, f) => u.gt.chieu[k][f][Math.max(0, u.capC[k] - 1)], cai = (u, tr) => u.nho.cai > tr.t;
function gieo(tr, u) {
  const n = u.nho; const mot = () => u.n.tangTyLe ? Math.min(6, 1 + Math.floor(tr.rnd() * 7)) : 1 + Math.floor(tr.rnd() * 6); let x = mot(); if (x === 1 && u.n.tayBai) x = mot(); if (u.n.gianLan) x = Math.max(3, x); if (cai(u, tr)) x = 6; n.xx = x;
  tr.bao('jaGieo', { u: u.ben, n: x }); if (x === 1 && !u.n.chuyenNghiep) { const m = Math.min(u.mau - 1, 0.03 * u.mauMax); if (m > 0) { u.mau -= m; tr.bao('jaXui', { u: u.ben, st: m }); } }
}
const he = (tr, u) => (1 + THEM[u.nho.xx]) * (cai(u, tr) ? 1 + bacCua(u, 's4', 'manh') + (u.nho.cuoc ? u.gt.chieu.s4.cuoc[1] : 0) : 1);
/** Mỗi phát bắn ra đều tính một lượt Cò Quay Nga. Trả về true nếu là Viên Định Mệnh */
function coQuay(tr, u) { const q = u.nho.quay; if (!q) return false; q.dem++; if (q.dem === q.vien) { u.nho.quay = null; return true; } tr.bao('jaTach', { u: u.ben, n: q.dem }); if (u.n.mayMan) tr.taoKhien(u, 30 + 5 * u.cap + 0.015 * u.mauMax, 4); return false; }
function dinhMenh(tr, u, d) { if (d.mau <= 0) return; tr.bao('jaTrung', { u: u.ben, x: d.x, z: d.z }); tr.satThuong(u, d, tr.stChieu(u, 's2'), 'vl', { chieu: 's2', huong: goc(u, d) }); tr.choang(d, u.gt.chieu.s2.choang); }
export default {
  id: 'jack',
  so: {
    ten: 'Jack "Sáu Lỗ"', mau: 0xc0a080,
    chiso: { mau: [1450, 165], smvl: [61, 3.3], giap: [27, 3.8], khang: [30, 1.4], tocDanh: [0.7, 2.5], tocChay: 3.35, tam: 5.8, mana: [320, 40] },
    danh: { tung: 0.18, thu: 0.2, xa: true, tocDan: 27 }, noiTai: { ten: 'Gieo Xúc Xắc' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'quatCo', ten: 'Quạt Cò', phim: 'Q', hoi: bac(9, 7), mana: 45, tung: 0.16, nhip: 0.055, tam: 4.5, goc: 46, st: bac(8, 24), smvl: 0.4, thu: 0.24 },
      s2: { kieu: 'coQuay', ten: 'Cò Quay Nga', phim: 'E', hoi: bac(14, 10), mana: 50, tung: 0.24, st: bac(120, 320), smvl: 1.2, choang: 0.8, thu: 0.08, di: 0.7, tuThan: true },
      s3: { kieu: 'lanNe', ten: 'Lăn Né', phim: 'F', luotDi: true, hoi: bac(11, 8), mana: 35, tung: 0.02, xa: 3.5, ne: false, thu: 0.05 },
      s4: { kieu: 'nhaCai', ten: 'Nhà Cái Trả Thưởng', phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.3, giay: 7, manh: [0.3, 0.45, 0.6], cuoc: [0.35, 0.2, 0.15], st: [0, 0, 0], thu: 0.1, di: 0.6, tuThan: true },
    },
  },
  tn: u => [{ n: u.bang.n, max: u.bang.max, mau: u.nho.xx === 6 ? '#ffd23a' : u.nho.xx === 1 ? '#8a8f9a' : '#e8c79a' }],
  duoc: (tr, u, k) => k !== 's1' || !hetDan(u), duocDanh: (tr, u) => !hetDan(u),
  dau(u) { lapBang(u, u.n.gianLan ? 8 : 6, 1.8); Object.assign(u.nho, { xx: 0, cai: 0, quay: null, chi0: u.cs.chiMang }); },
  banDanh(tr, u, g, d) {
    const st = u.cs.smvl * he(tr, u) * (u.n.danNang ? 1.08 : 1), dm = coQuay(tr, u); tr.banTen(u, { loai: 'thuong', hinh: dm ? 'danMenh' : u.nho.xx === 6 ? 'danVang' : 'danDong', huong: g.khoa ? goc(u, d) : u.g, st, dich: g.khoa && !(d.tang > 0) ? d : null, toc: u.gt.danh.tocDan, dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.12, o: { chi: u.nho.xx === 6, sau: dm ? (t, u2, d2) => dinhMenh(t, u2, d2) : null } }); matDan(tr, u);
  },
  noi: {
    buoc(tr, u) { const n = u.nho; if (!n.xx) gieo(tr, u); if (n.cai && !cai(u, tr)) { n.cai = 0; if (n.xx === 6) n.xx = 4; } buocBang(tr, u, () => gieo(tr, u)); if (u.bang.nap > 0 && u.n.thayDanJ) u.nhanh.push({ m: 0.3, t: 0.01 }); u.cs.chiMang = Math.min(1, n.chi0 + (u.n.tatTayJ && u.mau < 0.4 * u.mauMax ? 0.25 : 0)); },
    daGay(tr, u, d, ca) { if (u.nho.cuoc && cai(u, tr) && d !== u) tr.hoiMau(u, u.gt.chieu.s4.cuoc[2] * ca, true); },
    chet(tr, u, tu) { if (!u.n.mangHai || u.nhoTran.mangHai) return false; u.nhoTran.mangHai = true; const d = tr.dich(u); u.gay = null; tr.giaiKC(u); u.dots = {}; tr.luot(u, huongThoat(tr, u, d, 5), 5); tr.taoKhien(u, 150 + 0.05 * u.mauMax, 4); u.mienST = Math.max(u.mienST, 0.3); tr.bao('jaMang', { u: u.ben }); return true; },
  },
  kieu: {
    quatCo(tr, u, g, y) {
      const c = g.c, xa = u.n.banNhanhJ; if (hetDa(g)) { g.pha = 'xa'; g.t = c.nhip; g.n = 0; g.tong = Math.max(1, u.bang.n); tr.bao('jaQuat', { u: u.ben, n: g.tong, xa: !!xa }); if (xa) g.moi = g.tong / 3; } if (g.pha !== 'xa') return; if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 3 * DT); const chi = u.nho.xx === 6;
      if (xa) { if (g.t < 0.09) return; g.t = 0; g.n++; const st = tr.stChieu(u, 's1') * he(tr, u) * g.moi * (chi ? u.cs.satChi : 1), dm = coQuay(tr, u); tr.banTen(u, { loai: 's1', hinh: dm ? 'danMenh' : chi ? 'danVang' : 'danDong', huong: u.g, st, chi, toc: 28, dai: 7, rong: 0.2, khiTrung: (t, _, d) => { if (dm) dinhMenh(t, u, d); if (g.n >= 3 && u.n.xaHet) t.choang(d, 0.5); } }); tr.nhich(u, -Math.sin(u.g) * 0.66, -Math.cos(u.g) * 0.66); if (g.n >= 3) { matDan(tr, u, 99); tr.thuChieu(u, g); } return; }
      while (g.t >= c.nhip && u.bang.n > 0) {
        g.t -= c.nhip; g.n++; const cuoi = u.bang.n === 1, st = tr.stChieu(u, 's1') * he(tr, u) * (chi ? u.cs.satChi : 1), dm = coQuay(tr, u), co = tr.quetTrung(u, { x: u.x, z: u.z, g: u.g, tam: c.tam, goc: c.goc }, st), d = tr.dich(u); tr.bao('jaNo', { u: u.ben, huong: u.g + (tr.rnd() - 0.5) * 0.6, vang: chi, i: g.n });
        for (const d of co || []) { tr.satThuong(u, d, st, 'vl', { chieu: 's1', huong: goc(u, d), chi }); if (dm) dinhMenh(tr, u, d); if (cuoi && u.n.xaHet) tr.choang(d, 0.5); } matDan(tr, u);
      }
      if (u.bang.n <= 0) tr.thuChieu(u, g);
    },
    coQuay(tr, u, g) { if (!hetDa(g)) return; u.nho.quay = { vien: 1 + Math.floor(tr.rnd() * 6), dem: 0 }; tr.bao('jaQuay', { u: u.ben }); tr.thuChieu(u, g); },
    lanNe(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y); u.mienST = Math.max(u.mienST, 0.25); tr.bao('jaLan', { u: u.ben, huong: g.h }); themDan(tr, u, u.n.lieuLinh ? 99 : 2); }
      if (g.pha !== 'nhay' || !truot(tr, u, g, g.h, c.xa, 0.28)) return; if (u.n.lieuLinh) { tr.bao('jaVong', { u: u.ben, r: 3 }); noTron(tr, u, u.x, u.z, 3, u.cs.smvl * he(tr, u), { loai: 'vl', chieu: 's3' }); } u.hoi.danh = Math.min(u.hoi.danh, 0.1); tr.thuChieu(u, g);
    },
    nhaCai(tr, u, g) { if (!hetDa(g)) return; const n = u.nho; n.cai = tr.t + g.c.giay; n.cuoc = u.mau < g.c.cuoc[0] * u.mauMax; n.xx = 6; u.no = g.c.giay; themDan(tr, u); u.hoi.danh = 0; tr.bao('jaCai', { u: u.ben, giay: g.c.giay, cuoc: n.cuoc }); tr.bao('jaGieo', { u: u.ben, n: 6 }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'chuyenNghiep', ten: 'Chuyên Nghiệp', mota: 'Gieo ⚀ không mất máu' }, { id: 'thayDanJ', ten: 'Thay Đạn', mota: '+30% tốc chạy khi đang nạp' }, { id: 'danNang', ten: 'Đạn Nặng', mota: 'Đòn thường +8%' }],
    6: [{ id: 'tangTyLe', ten: 'Tăng Tỷ Lệ', mota: '⚅ gấp đôi cơ hội' }, { id: 'xaHet', ten: 'Xả Hết Vốn', mota: 'Viên cuối của S1 choáng 0.5s' }, { id: 'mayMan', ten: 'May Mắn', mota: 'Mỗi phát trượt của S2 cho khiên 30 +5/cấp' }],
    9: [{ id: 'lieuLinh', ten: 'Liều Lĩnh', mota: 'S3 nạp đầy ổ và bắn một vòng quanh 3 đv' }, { id: 'banNhanhJ', ten: 'Bắn Nhanh', mota: 'S1 thành 3 viên thẳng tầm 7 đv, Jack tự lùi 2 đv' }, { id: 'tayBai', ten: 'Tẩy Bài', mota: 'Gieo ra ⚀ thì được gieo lại' }],
    12: [{ id: 'tatTayJ', ten: 'Tất Tay', mota: 'Dưới 40% máu: +25% chí mạng' }, { id: 'gianLan', ten: 'Gian Lận', mota: 'Ổ 8 viên, luôn từ ⚂ trở lên' }, { id: 'mangHai', ten: 'Mạng Thứ Hai', mota: 'Đòn chí tử: lùi 5 đv, còn 1 máu và khiên 150 (1 lần mỗi trận)' }],
  },
  lenh: { ten: 'Đặt cược!', hinh: '🎲', chieu: 's2', mota: 'Nạp Viên Định Mệnh ngay' },
  may: { loi: ['canBang', 'laoVao', 'thaDieu'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [2, 0], 6: [0, 1], 9: [0, 2], 12: [1, 2] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => { const x = o.u.nho.xx; return o.u.bang.nap > 0.3 ? 6 : x >= 5 ? (o.u.hoi.s1 <= 0.6 ? 2.7 : 4) : x <= 2 && x ? 5.5 : 4.7; },
    chon(o) {
      const { u, d, k, co, tran, mep } = o, b = u.bang, n = u.nho, nguy = o.sat && k < 2.3;
      if (co('s4') && !o.rinh && k < 6 && o.nhin && o.mauD < 0.65) return 's4';
      if (co('s3') && ((dangRaChieu(o) && k < 4.5) || (nguy && (b.nap > 0.4 || b.n <= 1)) || (b.nap > 1 && k < 6))) { o.y.ngamDat = nguy || o.sat ? huongThoat(tran, u, d, 3.5) : o.h + 1.5 * o.m.vong; return 's3'; }
      if (co('s1') && o.nhin && mep < (u.n.banNhanhJ ? 6 : 3) && b.n >= 3 && !(n.quay && mep > 3.6) && (o.ketD || mep < 2.6 || o.chet('s1', b.n * 0.8))) return 's1';
      if (co('s2') && !n.quay && b.n >= b.max - 1 && b.nap <= 0 && k < 7) return 's2'; return null;
    },
  }),
};
