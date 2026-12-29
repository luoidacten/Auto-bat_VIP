// KHAN, Cơn Thịnh Nộ của Lửa. Luật theo DOT_12.md mục 1 và LOGIC_DOT_12.md mục 1.
// Dưới 50 Nộ chiêu là bản Phong, từ 50 là bản Hỏa, chạm 100 thì mất kiểm soát. Chiêu cuối cắm đại kiếm, bị chính sợi xích của nó trói lại trong vòng 6 đv.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi } from '../toan.js';
import { hetDa, bac, vung, quat, noTron, hen, baoVung, trongSan, luotQua, phongToi, nem, huongLuot, nguyDoan } from '../chieuchung.js';
import { nghiChung, dangRaChieu, huongThoat, uoc } from '../maychung.js';
const XICH = 6, VE = 3, VIEM = 'viemHinh', PHU = new Set(['mon', 'dot', 'tb', 'donPhep', 'chia', 'tuong', 'lua']);
export const dangViem = u => u.dang === VIEM;
const hoaPhai = u => dangViem(u) || u.mana >= 50;
const lay = (u, k, ds, he) => ds[Math.max(0, u.capC[k] - 1)] + he * u.cs.smvl;
function themNo(tr, u, v) { const n = u.nho; n.giao = tr.t; if (dangViem(u) || u.matLai || n.keo) return; u.mana = Math.min(u.n.tinhTao ? 95 : 100, u.mana + v); }
/** Cháy: mỗi giây 8 +1,5/cấp +5% SMVL phép, ba giây. Nhánh Hỏa Ngục cộng dồn hai tầng */
function chay(tr, u, d) { if (d.mau <= 0 || !d.dots || d.chanLuc === tr.t) return; const C = d.nho.khChay, k = u.n.hoaNguc ? Math.min(2, (C?.het > tr.t ? C.n : 0) + 1) : 1; d.nho.khChay = { n: k, het: tr.t + 3 }; tr.dot(u, d, 'chayKh', (8 + 1.5 * u.cap + 0.05 * u.cs.smvl) * k, 3, 'phep'); }
/** Bản Phong hay Hỏa chốt lúc bấm */
const chot = (u, g) => { if (g.hoa === undefined) { g.hoa = u.mana >= 50; u.nho.banHoa = g.hoa; } return g.hoa; };
const THUONG = {
  s1: { kieu: 'phongTram', ten: 'Phong Trảm', phim: 'Q', hoi: bac(7, 5), mana: 0, tung: 0.2, tam: 3, goc: 120, khiDai: 7, khiRong: 1, tocDan: 15, st: bac(70, 200), smvl: 0.7, stKhi: bac(50, 150), smvlKhi: 0.5, hoaDai: 8.5, stHoa: bac(65, 185), smvlHoa: 0.6, thu: 0.2, di: 0.45 },
  s2: { kieu: 'phaPhong', ten: 'Phá Phong', phim: 'E', luotDi: true, hoi: bac(14, 11), mana: 0, tung: 0.26, vungR: 2, xa: 5, vungXa: 2, bay: 0.8, st1: bac(40, 110), smvl1: 0.35, st: bac(60, 170), smvl: 0.5, st2: bac(50, 140), smvl2: 0.4, thu: 0.18 },
  s3: { kieu: 'phongBo', ten: 'Phong Bộ', phim: 'F', luotDi: true, hoi: bac(13, 10), mana: 0, tung: 0.06, dai: 4, toc: 19, rong: 0.5, hut: 3, khien: bac(75, 215), choang: 0.6, st: bac(0, 0), thu: 0.1 },
  s4: { kieu: 'thamPhan', ten: 'Thẩm Phán', phim: 'R', hoi: [120, 105, 90], mana: 0, tung: 0.5, vungR: 3, tuThan: true, st: [220, 330, 440], smvl: 0.85, thu: 0.2 },
};
const VIEM_HINH = {
  s1: { kieu: 'phiDaoK', ten: 'Phi Dao', phim: 'Q', ne: true, hoi: bac(6, 4.5), mana: 0, tung: 0.14, dai: 5, rong: 0.9, st1: bac(40, 110), smvl1: 0.4, st: bac(60, 160), smvl: 0.5, choang: 0.6, thu: 0.12, di: 0.6 },
  s2: { kieu: 'hoaBo', ten: 'Hỏa Bộ', phim: 'E', luotDi: true, hoi: bac(8, 6), mana: 0, tung: 0.02, dai: 2.5, toc: 19, rong: 0.5, manh: bac(0.15, 0.35), st: bac(0, 0), thu: 0.04, tuThan: true },
  s3: { kieu: 'lienThich', ten: 'Liên Thích', phim: 'F', luotDi: true, hoi: bac(9, 7), mana: 0, tung: 0.06, dai: 3, toc: 21, rong: 0.45, them: [2, 2, 3, 3, 4], st: bac(50, 130), smvl: 0.45, thu: 0.1 },
  s4: { kieu: 'rangBuoc', ten: 'Thẩm Phán – Ràng Buộc', phim: 'R', luotDi: true, hoi: [10], mana: 0, tung: 0.12, xa: 4, chem: 1.2, st: [550, 800, 1050], smvl: 2, thu: 0.05, tuThan: true },
};
const doiBo = (u, B) => { for (const k of ['s1', 's2', 's3', 's4']) u.gt.chieu[k] = { ...B[k] }; u.lai = {}; };
function vaoViem(tr, u) {
  const n = u.nho, i = Math.max(0, u.capC.s4 - 1), pt = [0.15, 0.22, 0.3][i], thu = [15, 25, 35][i]; n.cdN = { s1: u.hoi.s1, s2: u.hoi.s2, s3: u.hoi.s3, s4: u.hoi.s4, luc: tr.t }; u.dang = VIEM; doiBo(u, VIEM_HINH);
  n.kiem = tr.themVat({ loai: 'daiKiem', u: u.ben, x: u.x, z: u.z, r: 0.3, dat: false, xich: XICH }); n.buff = { pt, smvl: u.cs.smvl * pt, thu }; u.cs.smvl += n.buff.smvl; u.cs.giap += thu; u.cs.khang += thu;
  n.vTu = tr.t; n.vHet = u.n.luaThat ? 1e9 : tr.t + 15; n.dao = 0; n.xoay = 0; n.biDay = false; for (const k of ['s1', 's2', 's3']) u.hoi[k] = 0; u.hoi.s4 = u.n.phanKep ? 7 : 10; u.no = u.n.luaThat ? 60 : 15; tr.bao('khViem', { u: u.ben, x: u.x, z: u.z, giay: n.vHet - tr.t });
}
/** Về dạng thường. giuKiem: kiếm còn cắm đó chờ xích kéo Khan về */
function raViem(tr, u, vi, giuKiem = false) {
  const n = u.nho; if (!dangViem(u)) return; if (u.gay && u.gay.ten !== 'danh' && u.gay.ten !== 's4') u.gay = null; u.dang = null; doiBo(u, THUONG); const b = n.buff, c = n.cdN, q = tr.t - c.luc; u.cs.smvl -= b.smvl; u.cs.giap -= b.thu; u.cs.khang -= b.thu; for (const k of ['s1', 's2', 's3', 's4']) u.hoi[k] = Math.max(0, c[k] - q);
  for (const v of tr.vat) if (v.u === u.ben && v.loai === 'phiDaoK') v.het = 'tan'; n.dao = 0; n.xoay = 0; u.mana = 30; u.no = 0; n.giao = tr.t; if (!giuKiem) { n.kiem.het = 'thu'; n.kiem = null; tr.suyYeu(u, 5, true); } tr.bao('khTat', { u: u.ben, x: u.x, z: u.z, vi });
}
function keoVe(tr, u, p, xong, cuoi = false) { const n = u.nho; tr.ngat(u, 'tb'); u.gay = null; u.bay = null; u.quaMep = false; n.keo = { t: 0, x0: u.x, z0: u.z, x1: p.x, z1: p.z, xong, cuoi }; tr.bao('khKeo', { u: u.ben, x: u.x, z: u.z, x1: p.x, z1: p.z, cuoi }); }
/** Chém xong Ràng Buộc: tắt Viêm Hình, xích giật Khan về đại kiếm, choáng 1 giây và Suy Yếu 5 giây */
function traGia(tr, u) {
  const n = u.nho; n.rb = null; if (!dangViem(u)) return; const K = n.kiem; raViem(tr, u, 'rangBuoc', true); u.choang = 0; keoVe(tr, u, K, () => { K.het = 'thu'; n.kiem = null; n.phat = tr.t + (u.n.phanKep ? 0.5 : 1); u.choang = n.phat - tr.t; tr.bao('khPhat', { u: u.ben, x: u.x, z: u.z, giay: u.choang }); tr.suyYeu(u, 5, true); }, true);
}
export default {
  id: 'khan',
  tap: [{ ten: 'Viêm Hình', hinh: '🔥', dang: dangViem, lam: (tr, u) => dangViem(u) ? raViem(tr, u, 'tap') : u.nho.keo || vaoViem(tr, u) }, { ten: 'Ràng Buộc ngay', hinh: '⛓', chieu: 's4', lam(tr, u) { if (u.nho.keo) return; if (!dangViem(u)) vaoViem(tr, u); u.nho.vTu = -99; } }, { ten: '100 Nộ: mất lái', hinh: '💢', lam(tr, u) { if (dangViem(u)) raViem(tr, u, 'tap'); u.mana = 100; } }],      // nút ở Đấu Tập
  so: {
    ten: 'Khan', mau: 0x9a1f24, mauChu: '#ffb08a', nl: { ten: 'Thịnh Nộ', mau: '#ff5a2a', vach: [0.5] },
    chiso: { mau: [1560, 176], smvl: [64, 3.6], giap: [31, 3.9], khang: [32, 1.8], tocDanh: [0.66, 2.5], tocChay: 3.5, tam: 2.2, mana: [100, 0], hoiNL: 0, nlDau: 0 },
    danh: { tung: 0.24, thu: 0.24, xa: false }, noiTai: { ten: 'Thịnh Nộ Trong Tâm' }, uuTien: ['s1', 's3', 's2'], chieu: THUONG,
  },
  tn(u) { const n = u.nho; if (dangViem(u)) return [{ chu: u.n.luaThat ? '🔥' : String(Math.max(0, Math.ceil(n.vCon || 0))), mau: n.moRB ? '#ff2a1a' : '#e07a10' }, { n: Math.min(10, Math.floor(n.vDa || 0)), max: u.n.phanKep ? 7 : 10, mau: '#ff8a3a', gon: true }]; return u.matLai ? [{ chu: '💢', mau: '#ff2a1a' }] : []; },
  duoc(tr, u, k) { const n = u.nho; if (u.matLai || n.keo) return false; if (k !== 's4') return true; if (!dangViem(u)) return u.mana >= 30; const d = tr.dich(u); return tr.t - n.vTu >= (u.n.phanKep ? 7 : 10) - 1e-6 && d.mau > 0 && !(d.vang > 0) && tr.thay(u, d) && kc(u, d) - d.r <= 4.2; },
  duocDanh: (tr, u) => !u.nho.keo,
  dau(u) { Object.assign(u.nho, { tam0: u.cs.tam, cm0: u.cs.chiMang, giao: 0, keo: null, kiem: null, phat: 0, noMa: -1, banHoa: false, rb: null, bao4: null, dao: 0, xoay: 0 }); u.matLai = false; if (u.n.deNoiGian) u.mana = 30; },
  /** Mất kiểm soát: tự lao vào địch gần nhất. Đang bị xích kéo: không làm gì được */
  ep(tr, u) {
    const n = u.nho; if (n.keo) return {}; if (!u.matLai) return null;
    if (tr.t >= (n.xetM || 0)) { n.xetM = tr.t + 0.5; const ds = tr.dichs(u).filter(d => !(d.vang > 0) && tr.thay(u, d)).sort((a, b) => kc(u, a) - kc(u, b)); n.mucM = ds[0] || null; if (tr.doi2 && n.mucM) u.muc = n.mucM; } if (tr.doi2 && n.mucM) u.mucLuc = tr.t + 0.1;
    const d = n.mucM; if (!d || d.mau <= 0 || d.vang > 0) return {}; let h = goc(u, d); if (tr.biChan(u, d, 0.4)) h += u.ben % 2 ? 0.9 : -0.9; const di = kc(u, d) - d.r > 0.9; return { mx: di ? Math.sin(h) : 0, mz: di ? Math.cos(h) : 0, danh: true, ngam: goc(u, d) };
  },
  /** Rớt vực lúc đang Viêm Hình mà có Xích Níu: kiếm kéo lên một lần */
  rot(tr, u) { const n = u.nho; if (!u.n.xichNiu || !dangViem(u) || n.daNiu || !n.kiem) return false; n.daNiu = true; const p = trongSan(tr, n.kiem, 0.8); u.mau = Math.max(1, u.mau - 0.2 * u.mauMax); raViem(tr, u, 'niu'); keoVe(tr, u, p, null); tr.bao('khNiu', { u: u.ben, x: u.x, z: u.z }); return true; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, viem = dangViem(u) && !!n.kiem, K = n.keo; if (n.tam0 === undefined) return;
      if (K) { if (u.bay && !K.cuoi) { n.keo = null; u.xuyen = false; n.biDay = true; } else { K.t += DT; const q = Math.min(1, K.t / 0.4), e = q * q * (3 - 2 * q); u.bay = null; u.x = K.x0 + (K.x1 - K.x0) * e; u.z = K.z0 + (K.z1 - K.z0) * e; u.xuyen = true; u.khongDay = K.cuoi; if (q >= 1) { n.keo = null; u.xuyen = u.khongDay = false; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; K.xong?.(); } } }
      if (n.phat > tr.t) u.choang = Math.max(u.choang, n.phat - tr.t);                       // cái giá của Ràng Buộc: không rút ngắn, không xóa được
      if (n.bao4 && u.gay !== n.bao4) { n.bao4 = null; u.hoi.s4 *= 0.5; } if (n.rb && u.gay !== n.rb) traGia(tr, u);
      if (viem) {
        const C = n.kiem, hut = (u.n.luaThat ? 0.035 : 0.025) * u.mauMax * DT; u.mau = Math.max(1, u.mau - hut); n.vCon = n.vHet - tr.t; n.vDa = tr.t - n.vTu; n.moRB = n.vDa >= (u.n.phanKep ? 7 : 10);
        if (!n.keo) { if ((u.bay && u.bay.nguon !== u) || u.bat) n.biDay = true; else { const k = kc(u, C); if (k > XICH) { const h = goc(C, u); if (n.biDay && k > XICH + 0.02) { const p = trongSan(tr, diem(C, h, VE)); keoVe(tr, u, p, null); } else { const p = diem(C, h, XICH); u.x = p.x; u.z = p.z; tr.nhich(u, 0, 0); } } n.biDay = false; } }
        const ban = u.gay && u.gay.ten !== 'danh'; if (!n.rb && !n.keo && (u.mau < 0.1 * u.mauMax || (tr.t >= n.vHet && !ban))) raViem(tr, u, u.mau < 0.1 * u.mauMax ? 'mau' : 'gio');
      } else if (u.matLai) { u.mana -= 15 * DT; n.giao = tr.t; if (u.mana <= 40) { u.mana = 40; u.matLai = false; tr.bao('khTinh', { u: u.ben }); } }
      else { if (tr.t - n.giao > 5) u.mana = Math.max(0, u.mana - 5 * DT); if (u.mana >= 100 && !u.gay && !n.keo) { u.matLai = true; n.xetM = 0; u.lenh = null; tr.bao('khMat', { u: u.ben, x: u.x, z: u.z }); } }
      const hoa = hoaPhai(u); if (!viem && hoa !== !!n.hoaCu) { n.hoaCu = hoa; if (hoa) tr.bao('khLua', { u: u.ben, x: u.x, z: u.z }); }
      const b = Math.floor(u.mana / 10 + 1e-6) * (u.n.tinhTao ? 0.8 : 1), nha = n.nha = !!u.n.viGiaDinh && (tr.doi2 ? tr.bans(u).some(q => kc(q, u) <= 5 && q.mau < 0.35 * q.mauMax) : u.mau < 0.35 * u.mauMax); n.b = b;
      u.cs.chiMang = Math.min(1, n.cm0 + 0.02 * b); u.nhanhDanh.khan = { m: 0.02 * b + (u.matLai ? 0.3 : 0) + (viem ? n.buff.pt : 0), het: tr.t + 0.05 }; const chayN = 0.008 * b + (viem ? 0.1 : 0) + (nha ? 0.15 : 0); if (chayN) u.nhanh.push({ m: chayN, t: 0.01 });
      u.cs.tam = n.dao > tr.t ? 1.5 : n.tam0 + (u.n.xichDai && !viem ? 0.4 : 0);
    },
    congST: (tr, u) => 0.01 * (u.nho.b || 0) + (u.nho.nha ? 0.15 : 0),
    nhan: (tr, u, d, { chieu }) => chieu === 'danh' && u.nho.dao > tr.t ? 0.8 : 1,
    giam: (tr, u) => (u.matLai ? 0.85 : 1) * (u.n.giuLua && !dangViem(u) && u.mana >= 50 && u.mana <= 80 ? 0.92 : 1),
    danh(tr, u, d, o) { const n = u.nho; n.dangXoay = n.xoay > 0; if (n.dangXoay) { n.xoay--; o.st *= 1 + VIEM_HINH.s2.manh[Math.max(0, u.capC.s2 - 1)]; tr.bao('khXoayT', { u: u.ben, huong: u.g }); } },
    trungDanh(tr, u, d, ca) {
      const n = u.nho, hoa = hoaPhai(u); if (hoa) chay(tr, u, d); if (n.dangXoay) { n.dangXoay = false; tr.hoiMau(u, ca * 0.15, true); for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r: 2.2 }, u.cs.smvl) || []) if (e !== d) { tr.satThuong(u, e, u.cs.smvl * (1 + VIEM_HINH.s2.manh[Math.max(0, u.capC.s2 - 1)]), 'vl', { chieu: 'danh', huong: goc(u, e) }); chay(tr, u, e); } }
      if (u.matLai && u.n.cuongNoK) tr.hoiMau(u, ca * 0.15, true); themNo(tr, u, 5); tr.bao('khDanh', { u: u.ben, x: d.x, z: d.z, huong: u.g, hoa });
    },
    trungChieu(tr, u, d) { const n = u.nho, L = n.khi; if (L) { if (L.hoa) chay(tr, u, d); if (!L.no) { L.no = true; themNo(tr, u, 8); } return; } if (dangViem(u) || n.banHoa) chay(tr, u, d); if (n.noMa !== u.soChieu) { n.noMa = u.soChieu; themNo(tr, u, 8); } },
    biTrung(tr, u, tu, ca, chieu) { const n = u.nho; if (!tu || tu.phe === u.phe || !ca || PHU.has(chieu) || tr.t - (n.dauLuc ?? -1) < 0.1) return; n.dauLuc = tr.t; themNo(tr, u, 3); },
  },
  kieu: {
    // ---------- đại kiếm ----------
    phongTram(tr, u, g, y) {
      const hoa = chot(u, g), c = g.c, n = u.nho; if (g.pha === 'tung' && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 8 * DT); if (!hetDa(g)) return;
      const co = quat(tr, u, g, vung(u, { tam: c.tam, goc: c.goc })) || [], i = Math.max(0, u.capC.s1 - 1), st = (hoa ? c.stHoa : c.stKhi)[i] + (hoa ? c.smvlHoa : c.smvlKhi) * u.cs.smvl, L = { hoa, no: !!co.length }; tr.bao('khTram', { u: u.ben, huong: u.g, hoa, trung: !!co.length, tam: c.tam, goc: c.goc });
      // kiếm khí tách khỏi lưỡi kiếm bay tiếp: xuyên người, dừng ở cột và tường; ai vừa dính nhát chém thì chỉ ăn 40%. Cả nhát chém lẫn kiếm khí chỉ cộng Nộ một lần
      tr.banTen(u, { loai: 's1', hinh: hoa ? 'chuThapK' : 'liemGioK', huong: u.g, toc: c.tocDan, dai: hoa ? c.hoaDai : c.khiDai, rong: c.khiRong, xuyen: true, st: 0, stVat: st * 0.4, khiTrung(t, _, d, p) {
        n.khi = L; const ca = t.satThuong(u, d, st * (co.includes(d) ? 0.4 : 1), 'vl', { chieu: 's1', huong: p.huong, ma: p.ma }); n.khi = null; t.bao('khKhi', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: p.huong, hoa }); if (ca && hoa && u.n.mocXichK && kc(u, d) > 1.3) nem(t, u, d, goc(d, u), Math.min(1.5, kc(u, d) - 1.1), { giay: 0.18 });
      } }); tr.thuChieu(u, g);
    },
    phaPhong(tr, u, g, y, d) {
      const hoa = chot(u, g), c = g.c, dap = (r, st, tung, sk) => { tr.bao(sk, { u: u.ben, x: u.x, z: u.z, r, hoa }); noTron(tr, u, u.x, u.z, r, st, { loai: 'vl', chieu: 's2', sau: e => { if (tung) tr.hatTung(e, tung); } }); };
      if (hetDa(g)) { dap(c.vungR, lay(u, 's2', c.st1, c.smvl1), 0.4, 'khDap'); g.pha = 'len'; g.t = 0; g.tu = { x: u.x, z: u.z }; g.den = null; }
      if (g.pha === 'len') {
        const q = Math.min(1, g.t / c.bay), cho = 0.42; u.cao = Math.sin(Math.min(1, q * 1.02) * Math.PI) * 1.9; u.xuyen = true; if (y.ngam !== undefined && !g.den) u.g = y.ngam;
        if (!g.den && q >= cho) { g.den = trongSan(tr, diem(g.tu, u.g, Math.min(c.xa, y.xa ?? kc(u, d))), 0.55); g.v = baoVung(tr, u, g.den, hoa ? 3 : c.vungXa, c.bay * (1 - cho), 1.5); tr.bao('khNhay', { u: u.ben, x: g.den.x, z: g.den.z, r: c.vungXa, giay: c.bay * (1 - cho), hoa }); }
        if (g.den) { const e = (q - cho) / (1 - cho); u.x = g.tu.x + (g.den.x - g.tu.x) * e; u.z = g.tu.z + (g.den.z - g.tu.z) * e; } if (q < 1) return; u.cao = 0; u.xuyen = false; tr.nhich(u, 0, 0); dap(c.vungXa, tr.stChieu(u, 's2'), 0.5, 'khGiang'); if (!hoa) return tr.thuChieu(u, g); g.pha = 'rut'; g.t = 0;
      }
      if (g.pha === 'rut' && g.t >= 0.2) { dap(3, lay(u, 's2', c.st2, c.smvl2), 0, 'khXoay'); tr.thuChieu(u, g); }
    },
    phongBo(tr, u, g, y) {
      const hoa = chot(u, g), c = g.c, n = u.nho, trung = d => { if (g.daTrung) return; g.daTrung = true; themNo(tr, u, 8); if (u.n.hitSau) { u.mana = Math.max(0, u.mana - 15); tr.hoiMau(u, 0.04 * u.mauMax); } };
      if (hetDa(g)) {
        g.pha = 'lao'; g.t = 0; tr.taoKhien(u, lay(u, 's3', c.khien, 0.3) + 0.05 * u.mauMax, 2); if (!hoa && (y.keo || y.ngamDat !== undefined || u.nguoi)) u.g = huongLuot(u, y); tr.bao('khLuot', { u: u.ben, x: u.x, z: u.z, huong: u.g, hoa }); n.noMa = u.soChieu;
        if (hoa) { u.mienKC = Math.max(u.mienKC, 1); for (const d of tr.quetTrung(u, vung(u, { tam: c.hut, goc: 130 }), 0, { vat: false }) || []) { const k = kc(u, d) - 1.1; if (k > 0.1) nem(tr, u, d, goc(d, u), Math.min(1.8, k), { giay: 0.16 }); trung(d); } }
      }
      if (g.pha === 'lao' && luotQua(tr, u, g, { dai: c.dai, toc: c.toc, rong: c.rong, dung: hoa }, trung)) { if (!hoa) return tr.thuChieu(u, g); g.pha = 'xoayK'; g.t = 0; tr.bao('khAnh', { u: u.ben, x: u.x, z: u.z, r: 2 }); for (const d of tr.quetTrung(u, { x: u.x, z: u.z, r: 2 }, 0) || []) { trung(d); chay(tr, u, d); tr.choang(d, c.choang); } }
      if (g.pha === 'xoayK' && g.t >= 0.12) tr.thuChieu(u, g);
    },
    thamPhan(tr, u, g) {
      const c = g.c, n = u.nho; if (g.pha === 'tung' && !g.bao) { g.bao = true; n.bao4 = g; n.banHoa = true; baoVung(tr, u, u, c.vungR, c.tung, 1.6); tr.bao('khQuy', { u: u.ben, x: u.x, z: u.z, r: c.vungR, giay: c.tung }); } if (!hetDa(g)) return; n.bao4 = null; const st = tr.stChieu(u, 's4');
      tr.bao('khCam', { u: u.ben, x: u.x, z: u.z, r: c.vungR }); noTron(tr, u, u.x, u.z, c.vungR, st, { loai: 'vl', chieu: 's4' }); tr.thuChieu(u, g); if (u.mau > 0) vaoViem(tr, u);
    },
    // ---------- song dao lửa ----------
    phiDaoK(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho, tu = { x: u.x, z: u.z }, h = u.g, den = diem(tu, h, c.dai), RA = 0.5, stD = lay(u, 's1', c.st1, c.smvl1), stN = tr.stChieu(u, 's1'), ma = u.soChieu; n.dao = tr.t + 1.2; tr.bao('khNem', { u: u.ben, huong: h }); nguyDoan(tr, u, [tu.x, tu.z, den.x, den.z], 1.2, RA, 1.2); const Z = { no: false };
      for (const p of [1, -1]) tr.themVat({ loai: 'phiDaoK', u: u.ben, x: tu.x, z: tu.z, r: 0.45, phia: p, song: 1.2, dat: false, da: 0, buoc(t, v) {
        const q = v.t / RA; if (q <= 1) {
          const l = c.dai * q, s = p * 1.7 * Math.sin(q * Math.PI); v.x = tu.x + Math.sin(h) * l + Math.cos(h) * s; v.z = tu.z + Math.cos(h) * l - Math.sin(h) * s; for (const w of t.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && !(v.vat ??= new Set()).has(w.id) && kc(w, v) < w.r + 0.5) { v.vat.add(w.id); t.danhVat(w, stD, u); }
          for (const d of t.dichs(u)) if (!(d.vang > 0) && !(v.da & 1 << d.ben) && kc(d, v) < d.r + 0.5) { v.da |= 1 << d.ben; t.satThuong(u, d, stD, 'vl', { chieu: 's1', huong: h, ma }); } return;
        } if (!Z.no) { Z.no = true; t.bao('khHop', { u: u.ben, x: den.x, z: den.z, r: 1.5 }); noTron(t, u, den.x, den.z, 1.5, stN, { loai: 'vl', chieu: 's1', sau: d => t.choang(d, c.choang) }); } const e = Math.min(1, (v.t - RA) / (1.2 - RA)); v.x = den.x + (u.x - den.x) * e; v.z = den.z + (u.z - den.z) * e; v.ve = true;
      } }); tr.thuChieu(u, g);
    },
    hoaBo(tr, u, g, y) { const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; u.g = huongLuot(u, y); n.xoay = 3; u.nhanh.push({ m: 0.25, t: 3 }); u.hoi.danh = Math.min(u.hoi.danh, 0.1); tr.bao('khLuot', { u: u.ben, x: u.x, z: u.z, huong: u.g, hoa: true }); } if (g.pha === 'lao' && luotQua(tr, u, g, c)) tr.thuChieu(u, g); },
    lienThich(tr, u, g) {
      const c = g.c, lan = c.lan || 0; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('khDam', { u: u.ben, x: u.x, z: u.z, huong: u.g, lan }); } if (g.pha !== 'lao') return; let co = false;
      if (luotQua(tr, u, g, { ...c, dung: true }, d => { co = !!tr.gay(u, d, 's3', u.g, lan ? 0.8 : 1); })) { if (co && lan < VIEM_HINH.s3.them[Math.max(0, u.capC.s3 - 1)]) tr.moLai(u, 's3', 2, { ...VIEM_HINH.s3, lan: lan + 1 }); tr.thuChieu(u, g); }
    },
    rangBuoc(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.muc = d; tr.bao('khKhong', { u: u.ben, x: u.x, z: u.z }); }
      if (g.pha === 'lao') { d = g.muc; const r = phongToi(tr, u, g, d, 24, 0.35); if (r === false) return; if (r === null) { u.gay = null; u.xuyen = false; u.hoi.s4 = 1; return; } g.pha = 'dam'; g.t = 0; g.k = 0; n.rb = g; g.ds = [d]; if (u.n.phanKep) { const e = tr.dichs(u).find(e => e !== d && !(e.vang > 0) && kc(e, d) <= 3); if (e) g.ds.push(e); } for (const e of g.ds) tr.troiChan(e, c.chem + 0.05); u.khongDay = true; tr.bao('khLoan', { u: u.ben, x: d.x, z: d.z, giay: c.chem }); }
      if (g.pha !== 'dam') return; const so = 11, st = tr.stChieu(u, 's4');
      while (g.k < so && g.t >= (g.k + 1) * c.chem / so) { const cuoi = ++g.k === so; for (const e of g.ds) if (e.mau > 0 && !(e.vang > 0) && kc(u, e) < 4.5) { if (e === g.ds[0]) u.g = goc(u, e); tr.satThuong(u, e, st * (cuoi ? 0.4 : 0.06), 'vl', { chieu: 's4', huong: goc(u, e), ma: u.soChieu }); tr.bao('khVet', { u: u.ben, x: e.x, z: e.z, cuoi, so: g.k }); } }
      if (g.k >= so || g.ds.every(e => e.mau <= 0)) { u.khongDay = false; u.gay = null; traGia(tr, u); }
    },
  },
  nhanh: {
    3: [{ id: 'hitSau', ten: 'Hít Sâu', mota: 'S3 trúng địch giảm 15 Nộ, hồi 4% máu' }, { id: 'deNoiGian', ten: 'Dễ Nổi Giận', mota: 'Mỗi hiệp bắt đầu với 30 Nộ' }, { id: 'xichDai', ten: 'Xích Dài', mota: 'Tầm đánh dạng thường +0.4 đv' }],
    6: [{ id: 'giuLua', ten: 'Giữ Lửa', mota: 'Từ 50 tới 80 Nộ giảm 8% sát thương nhận' }, { id: 'hoaNguc', ten: 'Hỏa Ngục', mota: 'Cháy cộng dồn 2 tầng' }, { id: 'mocXichK', ten: 'Móc Xích', mota: 'Kiếm khí của Hỏa Trảm kéo địch lại 1.5 đv' }],
    9: [{ id: 'viGiaDinh', ten: 'Vì Gia Đình', mota: 'Đồng đội trong 5 đv dưới 35% máu: +15% sát thương và tốc chạy. Solo: khi chính Khan dưới 35%' }, { id: 'cuongNoK', ten: 'Cuồng Nộ', mota: 'Mất Kiểm Soát hút máu 15%' }, { id: 'xichNiu', ten: 'Xích Níu', mota: 'Đang Viêm Hình mà rớt vực thì xích kéo lên 1 lần, mất 20% máu, hết Viêm Hình' }],
    12: [{ id: 'tinhTao', ten: 'Tỉnh Táo', mota: 'Không bao giờ Mất Kiểm Soát, Nộ dừng ở 95; thưởng của Nộ còn 80%' }, { id: 'luaThat', ten: 'Lửa Thật', mota: 'Viêm Hình không giới hạn 15s, mất 3.5% máu mỗi giây' }, { id: 'phanKep', ten: 'Thẩm Phán Kép', mota: 'Ràng Buộc mở sau 7s, chém cả địch thứ hai trong 3 đv; Khan bị choáng còn 0.5s' }],
  },
  lenh: { ten: 'Bùng lên!', hinh: '🔥', chieu: 's2', mota: 'Dùng Phá Phong ngay' },
  may: { loi: ['laoVao', 'canBang'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [2, 0], 6: [1, 0], 9: [1, 0], 12: [0, 2] } },
  /** Máy gặp Khan: lúc mất kiểm soát thì lùi thả diều; lúc Viêm Hình thì ra ngoài vòng xích, đừng đứng chờ đủ 10 giây */
  gap(tran, u, d, m, y, di) {
    if (u.gay && u.gay.ten !== 'danh') return; const n = d.nho, xa = u.gt.danh.xa, k = kc(u, d);
    if (d.matLai && (xa || u.mau < 0.6 * u.mauMax) && k < 6) Object.assign(y, di(tran, u, d, m, { cuLy: xa ? 5.8 : 5, vong: m.vong }));
    else if (dangViem(d) && n.kiem && (xa || u.mau < 0.45 * u.mauMax || n.moRB) && m.loi !== 'laoVao' && !(d.mau < 0.2 * d.mauMax)) { const kk = kc(u, n.kiem); if (kk < 7) { const h = kk > 0.4 ? goc(n.kiem, u) : goc(d, u), p = trongSan(tran, diem(n.kiem, h, 7.2), 1.2); if (kc(p, u) > 0.6) Object.assign(y, di(tran, u, d, m, { cuLy: 6, toi: p })); } }
  },
  nghi: nghiChung({
    neKhien: 3.2, cuLy(o) { const u = o.u, n = u.nho; if (u.suy?.het > o.tran.t && u.suy.tu && u.suy.het - o.tran.t > 0.6) return o.sat || o.mauU < 0.5 ? 6 : 3; if (dangViem(u) && n.dao > o.tran.t && o.sat) return 2.6; return 1.6; },
    chon(o) {
      const { u, d, k, mep, co, tran, mauU, mauD } = o, n = u.nho, no = u.mana, yeu = u.suy?.het > tran.t && u.suy.tu;
      if (dangViem(u)) {
        const xaK = n.kiem ? kc(u, n.kiem) : 0, con = n.vHet - tran.t; if (co('s4')) { const giet = uoc(tran, u, d, 's4') * 1.05 > d.mau + d.khien.reduce((s, q) => s + q.v, 0), het = ['s3', 'p', 's4'].every(t => o.hoiD(t) > 1.2); if (!o.batTu && (giet || (het && xaK > 3.2) || con < 1.5 || (u.n.luaThat && mauU < 0.3))) return 's4'; }
        if (o.lai('s3') && mep < 3.4 && o.nhin) return 's3'; if (co('s1') && mep > (o.sat ? 2.6 : 2) && mep < 5.4 && o.nhin && (o.chamD || o.ketD || mep > 3 || o.so < 0.1)) return 's1'; if (co('s3') && mep < 3.2 && (mep > 1.4 || u.hoi.danh > 0.3) && o.nhin) return 's3'; if (co('s2') && (mep < 2 && (mauU < 0.85 || u.hoi.danh < 0.3) || (mep > 2.6 && mep < 4.6))) return 's2'; return null;
      }
      if (yeu) { if (co('s3') && o.sat && k < 2.4) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; } if (co('s1') && mep < 2.7) return 's1'; return null; }
      const E = tran.san.vuc ? Math.min(tran.bien.w - Math.abs(u.x), tran.bien.h - Math.abs(u.z)) : 9, xa = no >= 85;
      if (co('s4') && k < 5 && E > 3.6 && !o.batTu && !(dangRaChieu(o) && k < 3) && ((mauU > 0.55 && (mauD < 0.85 || no >= 70)) || (mauU > 0.35 && mauD < 0.35))) return 's4';
      if (co('s3') && mep > 1.8 && mep < (no >= 50 ? 4.6 : 5.2) && o.nhin) return 's3'; if (co('s1') && o.nhin && (mep < 2.7 || (mep < (no >= 50 ? 7.4 : 6) && k > 3 && (o.ketD || o.chamD || o.so < 0.22 || (d.vx * (d.x - u.x) + d.vz * (d.z - u.z)) / k > 1.2)))) return 's1';
      if (co('s2') && k < 5 && (no >= 50 || mauD < 0.3 || (no < 30 && mep < 1.6 && o.so < 0.04)) && (o.ketD || mep < 2 || o.chamD || k > 2.6 || xa)) return 's2'; if (co('s3') && xa && mep < 3) return 's3'; return null;
    },
  }),
};
