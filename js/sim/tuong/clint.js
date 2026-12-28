// CLINT, súng ghém giật bay. Luật theo DOT_4.md mục 6. Hai viên nạp từng viên một, bắn nhanh hay chậm là do đạn chứ không do tốc đánh.
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, quat, vung, noTron, bayToi, phongToi, trongSan, huongLuot } from '../chieuchung.js';
import { lapBang, themDan, matDan, buocBang } from '../bangdan.js';
import { nghiChung, huongThoat, xaTuong } from '../maychung.js';
const rong = (u, tr) => u.nho.rong > 0 && u.nho.rongHet > tr.t;
export default {
  id: 'clint',
  so: {
    ten: 'Clint', mau: 0xd0a060,
    chiso: { mau: [1500, 170], smvl: [64, 3.5], giap: [30, 3.9], khang: [31, 1.6], tocDanh: [0.6, 1.5], tocChay: 3.5, tam: 3.4, mana: [320, 40] },
    danh: { tung: 0.3, thu: 0.5, xa: false }, noiTai: { ten: 'Hai Viên Đạn', gan: 1.4, ria: 0.8, goc: 46 }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'bangSung', ten: 'Báng Súng', phim: 'Q', hoi: bac(7, 5), mana: 35, tung: 0.14, tam: 1.8, goc: 120, st: bac(60, 180), smvl: 0.5, cham: 0.35, thu: 0.2, di: 0.5 },
      s2: { kieu: 'napKhan', ten: 'Nạp Khẩn Cấp', phim: 'E', hoi: bac(12, 9), mana: 45, tung: 0.14, dai: 5, rong: 0.35, tocDan: 19, choang: 0.5, st: [0, 0, 0, 0, 0], thu: 0.14, di: 0.5 },
      s3: { kieu: 'banNhay', ten: 'Bắn Nhảy', phim: 'F', luotDi: true, hoi: bac(13, 9), mana: 50, tung: 0.12, xa: 5, vungR: 2, day: 1.5, st: bac(60, 180), smvl: 0.5, thu: 0.1 },
      s4: { kieu: 'hoiRong', ten: "Dragon's Breath", phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.35, so: 2, giay: 8, tam: 6, goc: 44, day: 2.5, gan: [2.5, 1.3], st: [270, 400, 530], smvl: 1, thu: 0.1, di: 0.5, tuThan: true },
    },
  },
  tn: u => [{ n: u.nho.rong > 0 ? u.nho.rong : u.bang.n, max: u.nho.rong > 0 ? u.n.batTan ? 3 : 2 : 2, mau: u.nho.rong > 0 ? '#ff6a2a' : '#ffcf7a' }],
  duocDanh: (tr, u) => rong(u, tr) || u.bang.n > 0,
  /** % tốc đánh từ đồ đổi thành % SMVL; nhịp giữa hai phát cố định 0,5 giây */
  dau(u) { const s = u.gt.chiso, goc0 = s.tocDanh[0] * (1 + s.tocDanh[1] / 100 * (u.cap - 1)); u.cs.smvl *= Math.max(1, u.cs.tocDanh / goc0); u.cs.tocDanh = 2; lapBang(u, 2, u.n.coKep ? 0.85 : 1.1, true); if (u.n.thoSan) u.cs.tam += 0.8; Object.assign(u.nho, { rong: 0, rongHet: 0, chi: false, dacBiet: false, hc: 0, tam0: u.cs.tam }); },
  banDanh(tr, u, g, d) {
    const n = u.nho, h = g.khoa ? goc(u, d) : u.g, dich = tr.dich(u); u.g = h;
    if (rong(u, tr)) { const c = u.gt.chieu.s4, st = tr.stChieu(u, 's4'); n.rong--; const co = tr.quetTrung(u, { x: u.x, z: u.z, g: h, tam: c.tam, goc: c.goc }, st); tr.bao('clRong', { u: u.ben, huong: h, dai: c.tam, trung: co }); for (const e of co || []) { tr.gay(u, e, 's4', h, kc(u, e) - e.r < c.gan[0] ? c.gan[1] : 1); tr.dot(u, e, 'rongC', 14 + 3 * u.cap, 3, 'phep'); tr.day(e, goc(u, e), c.day, u); } return; }
    const t0 = u.cs.tam, H = { x: u.x, z: u.z, g: h, tam: t0, goc: u.gt.noiTai.goc }, k = kc(u, dich) - dich.r, db = n.dacBiet ? 1.8 : 1, st = u.cs.smvl * db, co = tr.quetTrung(u, H, st), o = { chi: n.chi };
    tr.bao('clBan', { u: u.ben, huong: h, dai: t0, trung: co, sat: k < 1.8, to: db > 1 }); n.chi = false; n.dacBiet = false; for (const e of co || []) { const k = kc(u, e) - e.r, he = k < 1.8 ? u.gt.noiTai.gan : k > t0 - 0.8 && !u.n.thoSan ? u.gt.noiTai.ria : 1; tr.trungDanh(u, e, st * he, goc(u, e), o); if (u.n.hatChi && k < 1.8 && tr.t > n.hc) { n.hc = tr.t + 5; tr.choang(e, 0.3); } } matDan(tr, u);
  },
  noi: { buoc(tr, u) { buocBang(tr, u); const n = u.nho; if (n.rong > 0 && !rong(u, tr)) { n.rong = 0; } u.cs.tam = n.rong > 0 ? u.gt.chieu.s4.tam : n.tam0; } },
  kieu: {
    bangSung(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, tam = c.tam * (u.n.bangThep ? 1.3 : 1), co = quat(tr, u, g, vung(u, { tam, goc: c.goc }), { sau(d, h) { tr.lamCham(d, c.cham, 1.5); if (u.n.doatMenhC) tr.day(d, h, 2.5, u); } }); tr.bao('clBang', { u: u.ben, huong: u.g, tam, trung: co, day: !!u.n.doatMenhC }); themDan(tr, u, co && u.n.napKep ? 2 : 1); u.hoi.danh = Math.min(u.hoi.danh, 0.15); tr.thuChieu(u, g);
    },
    napKhan(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, t = u.n.voDanMu ? 0.8 : c.choang; for (const s of [-1, 1]) tr.banTen(u, { loai: 's2', hinh: 'voDan', huong: u.g + s * 0.05, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, khiTrung(t2, _, d) { if (u.nho.choangMa === u.soChieu) return; u.nho.choangMa = u.soChieu; t2.choang(d, t); } });
      themDan(tr, u, 2); u.nho.chi = true; if (u.n.coLon) u.nho.dacBiet = true; u.hoi.danh = 0; tr.bao('clNap', { u: u.ben }); tr.thuChieu(u, g);
    },
    banNhay(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { const h = huongLuot(u, y); g.pha = 'bay'; g.t = 0; g.p = trongSan(tr, diem(u, h, c.xa)); tr.bao('clNhay', { u: u.ben, x: u.x, z: u.z, r: c.vungR, huong: h }); noTron(tr, u, u.x, u.z, c.vungR, tr.stChieu(u, 's3'), { loai: 'vl', chieu: 's3', day: c.day, sau: d => { if (u.n.dapLua) tr.choang(d, 0.5); } }); }
      if (g.pha !== 'bay' || !bayToi(tr, u, g, g.p, 0.4, 1.7)) return; tr.bao('clDap', { u: u.ben }); if (u.n.damGot) tr.moLai(u, 's3', 2.5, { kieu: 'damGotC', tung: 0.05, thu: 0.14, luotDi: true, xa: 4 }); tr.thuChieu(u, g);
    },
    damGotC(tr, u, g, y, d) { if (hetDa(g)) { g.pha = 'lao'; g.t = 0; if (kc(u, d) > 4.6) return tr.thuChieu(u, g); } if (g.pha !== 'lao') return; const r = phongToi(tr, u, g, d, 20, 0.4); u.cao = Math.max(0, 0.9 - g.t * 3); if (r === false) return; u.cao = 0; if (r) { tr.bao('clGot', { u: u.ben, x: d.x, z: d.z }); tr.gay(u, d, 's3', u.g, 0.6); tr.lamCham(d, 0.4, 1); } tr.thuChieu(u, g); },
    hoiRong(tr, u, g) { if (!hetDa(g)) return; const c = g.c, n = u.nho; n.rong = u.n.batTan ? 3 : c.so; n.rongHet = tr.t + c.giay; u.no = c.giay; u.hoi.danh = 0; tr.bao('clMat', { u: u.ben, giay: c.giay }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'coKep', ten: 'Cò Kép', mota: 'Nạp 0.85s mỗi viên' }, { id: 'bangThep', ten: 'Báng Thép', mota: 'S1 rộng hơn 30%' }, { id: 'phanLuc', ten: 'Phản Lực', mota: 'S3 bay xa hơn 30%', ap(u) { u.gt.chieu.s3.xa *= 1.3; } }],
    6: [{ id: 'dapLua', ten: 'Dập Lửa', mota: 'S3 choáng 0.5s kẻ dưới chân' }, { id: 'voDanMu', ten: 'Vỏ Đạn Mù', mota: 'S2 choáng 0.8s' }, { id: 'napKep', ten: 'Nạp Kép', mota: 'S1 trúng thì nạp 2 viên' }],
    9: [{ id: 'doatMenhC', ten: 'Đoạt Mệnh', mota: 'S1 thành cú tọng họng súng, đẩy 2.5 đv' }, { id: 'damGot', ten: 'Dậm Gót', mota: 'Sau S3, dùng lại để bổ xuống địch trong 4 đv' }, { id: 'hatChi', ten: 'Hạt Chì', mota: 'Bắn sát người choáng 0.3s (mỗi 5s)' }],
    12: [{ id: 'batTan', ten: 'Bất Tận', mota: 'S4 có 3 viên rồng' }, { id: 'coLon', ten: 'Cỡ Lớn', mota: 'S2 nạp một viên đặc chế ×1.8' }, { id: 'thoSan', ten: 'Thợ Săn', mota: '+0.8 tầm, rìa không giảm sát thương' }],
  },
  lenh: { ten: 'Nhảy ra!', hinh: '💥', chieu: 's3', mota: 'Bắn xuống sàn mà bay' },
  may: { loi: ['laoVao', 'canBang', 'sanMep'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 2], 6: [2, 1], 9: [2, 1], 12: [2, 0] } },
  nghi: nghiChung({
    canChien: () => true, neKhien: 3.2,
    cuLy: o => { const { u, tran } = o; return rong(u, tran) ? 2.6 : u.bang.n > 0 || u.hoi.s1 < 0.4 || u.hoi.s2 < 0.3 ? 1.45 : 3.9; },
    khongDanh: o => !rong(o.u, o.tran) && o.mep > 2.5 && o.u.cs.smvl * 0.6 < o.d.mau,
    chon(o) {
      const { u, d, k, mep, co, tran } = o, b = u.bang, het = b.n <= 0 && !rong(u, tran);
      if (o.lai('s3') && k < 4.3 && (b.n > 0 || o.mauD < 0.3) && !(o.mauU < 0.25)) return 's3';
      if (co('s4') && !o.rinh && k < 5.2 && o.nhin && !(u.nho.rong > 0) && (o.tuongD < 3 || xaTuong(tran, d, o.h, 4) < 2.6 || o.mauD < 0.6 || o.mauU < 0.5)) return 's4';
      if (co('s1') && mep < 1.65 && b.n < 2) return 's1'; if (co('s2') && k < 4.6 && o.nhin && (b.n === 0 || (b.n < 2 && k > 2.4 && o.sat))) return 's2';
      if (co('s3') && !o.rinh) { if (k > 4 && k < 7.5 && b.n > 0) { o.y.ngamDat = o.h; return 's3'; } if (mep < 1.7 && ((het && u.hoi.s1 > 0.8 && u.hoi.s2 > 0.8 && o.sat) || o.mauU < 0.3)) { o.y.ngamDat = huongThoat(tran, u, d, 5); return 's3'; } if (mep < 1.6 && xaTuong(tran, d, o.h, 3) < 1.5) { o.y.ngamDat = o.h + Math.PI / 2 * o.m.vong; return 's3'; } } return null;
    },
  }),
};
