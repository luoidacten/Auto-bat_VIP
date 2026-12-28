// ARIA & OKTAVA, cô bé và người khổng lồ. Luật theo DOT_7.md mục 1. Mỗi chiêu là một nốt; ba nốt thành Hòa Âm.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, diemNgam, noTron, trongSan, danDi, ruNgu, tinhNgu } from '../chieuchung.js';
import { dongDoi, nhayDen, laoDen } from '../dongdoi.js';
import { nghiChung } from '../maychung.js';
export const okt = (tr, u) => tr.vat.find(v => v.loai === 'oktava' && v.u === u.ben && !v.het);
const manh = u => u.n.songTau ? 1.35 : 1, cuoi = (tr, u) => u.nho.cuoi > tr.t && !!okt(tr, u), hung = (tr, u) => u.nho.hung > tr.t;
function goiOkt(tr, u, p, ti = 1) {
  const mau = (0.62 * u.mauMax + 300) * manh(u), v = dongDoi(tr, u, { loai: 'oktava', lon: true, x: p.x, z: p.z, r: 0.7, mau, giap: u.cs.giap + 20, tam: 0.75, da: 0.28, toc: () => 3.6 * (u.nho.nhanhO > tr.t ? 1 + u.nho.nhanhM : 1) * (u.n.dongVong ? 1.07 : 1), nhip: () => 1.3 / (hung(tr, u) ? 1.5 : 1),
    danh(t, w, d) { const he = manh(u) * (hung(t, u) ? 1.8 : 1), st = (17 + 3.1 * u.cap + 0.13 * u.cs.smpt) * he, to = u.n.nhapThe && cuoi(t, u); t.bao('okDam', { u: u.ben, x: w.x, z: w.z, huong: goc(w, d), to }); if (to) for (const e of t.quetTrung(u, { x: w.x, z: w.z, r: 2.8 }, st) || []) if (e !== d) t.satThuong(u, e, st, 'phep', { chieu: 'mon', huong: goc(w, e) }); t.satThuong(u, d, st * (to ? 1.25 : 1), 'phep', { chieu: 'mon', huong: goc(w, d) }); },
    cho(t, w, d) { const k = kc(u, d); if (k < 6.6) return null; return diem(u, goc(u, d), Math.min(2.2, k - 1.5)); },                       // luôn đứng giữa Aria và địch
    truoc(t, w, d) { w.to = u.n.nhapThe && cuoi(t, u); if (!cuoi(t, u)) return false; w.viec = w.viec?.ten === 'vung' ? w.viec : null; w.cao = 0; w.x = u.x; w.z = u.z; w.vx = u.vx; w.vz = u.vz; if (Math.hypot(u.vx, u.vz) > 0.3) w.g = u.g; const V = w.viec; if (V) return false; return kc(w, d) - d.r - w.r > 1.4; },
    vo(t, w) { u.nho.cuoi = 0; u.nho.okVe = t.t + (u.n.taiSinhA ? 12 : 18); t.bao('okGuc', { u: u.ben, x: w.x, z: w.z }); } });
  v.mau = mau * ti; return v;
}
/** Gõ thêm một nốt. Trả về tên Hòa Âm nếu vừa đủ ba */
function goNot(tr, u, k) { const n = u.nho; n.not.push({ k, t: tr.t }); tr.bao('arNot', { u: u.ben, not: k, n: n.not.length }); if (n.not.length < 3) return ''; const s = n.not.map(x => x.k).join(''); n.not = []; const loai = s === 'DDD' || s === 'XXX' || s === 'VVV' ? s : new Set(s).size === 3 ? u.n.ruNguA && s === 'DXV' ? 'NGU' : 'ME' : 'LAC'; if (loai !== 'LAC') n.bai++; tr.bao('arHoa', { u: u.ben, loai }); return loai; }
function hoaAm(tr, u, loai, p) {
  const d = tr.dich(u), O = okt(tr, u), muc = () => okt(tr, u) || u;
  if (loai === 'DDD') { const q = O || p || u; tr.bao('okDapA', { u: u.ben, x: q.x, z: q.z, r: 2.6 }); for (const d of tr.quetTrung(u, { x: q.x, z: q.z, r: 2.6 }, 0, { quaCot: true }) || []) { if (u.n.trungKich) d.khien = []; tr.choang(d, u.n.trungKich ? 1.1 : 0.8); } }
  if (loai === 'XXX') { u.nhanh.push({ m: 0.35, t: 3 }); u.nho.nhanhO = tr.t + 3; u.nho.nhanhM = 0.35; tr.anThan(u, 1); } if (loai === 'VVV') { for (const b of [u, ...tr.bans(u).filter(b => kc(u, b) <= 5)]) tr.taoKhien(b, 120 + 15 * u.cap + 0.08 * b.mauMax, 4); if (O) O.khien = Math.min(0.5 * O.mauMax, (O.khien || 0) + 120 + 15 * u.cap + 0.08 * O.mauMax); }
  if (loai === 'ME' && kc(u, d) < 9 && !(d.vang > 0)) danDi(tr, u, d, 0.9 * (u.n.meMuoi ? 1.4 : 1), muc); if (loai === 'NGU' && kc(u, d) < 9 && !(d.vang > 0)) ruNgu(tr, u, d, 1.1);
}
const can = u => u.n.khaiHoan ? 1 : 2;
/** Nốt Âm: 2 nốt, thêm 1 mỗi điểm chiêu cuối, nốt nào hồi riêng nốt nấy */
export const soAm = u => 2 + (u.capC?.s4 || 0), amSan = u => (u.nho.am || []).slice(0, soAm(u)).filter(t => t <= 0).length;
export default {
  id: 'aria',
  so: {
    ten: 'Aria & Oktava', mau: 0x7ae0a0,
    chiso: { mau: [1180, 134], smvl: [50, 2.6], giap: [24, 3.6], khang: [30, 1.5], tocDanh: [0.63, 1.5], tocChay: 3.35, tam: 5, mana: [380, 46] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 18 }, noiTai: { ten: 'Bản Nhạc', amHoi: 20, mota: 'Nốt Âm: có 2 nốt, thêm 1 mỗi điểm chiêu cuối, mỗi nốt hồi riêng 20 giây. Dùng chiêu cơ bản thì một nốt vang lên, làm mới ngay chiêu vừa dùng' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'notDo', ten: 'Nốt Đỏ', phim: 'Q', loai: 'phep', hoi: bac(6, 4), mana: 40, tung: 0.12, xa: 7, vungXa: 2, st: bac(70, 190), smpt: 0.5, day: 1, thu: 0.12, di: 0.5 },
      s2: { kieu: 'notXanh', ten: 'Nốt Xanh', phim: 'E', hoi: bac(9, 7), mana: 40, tung: 0.04, thu: 0.05, tuThan: true, di: 0.9 },
      s3: { kieu: 'notVang', ten: 'Nốt Vàng', phim: 'F', hoi: bac(10, 8), mana: 45, tung: 0.06, choang: 0.5, st: bac(70, 200), smpt: 0.4, mauNhan: 0.07, giay: 3, thu: 0.08, tuThan: true, di: 0.8 },
      s4: { kieu: 'giaoHuong', ten: 'Giao Hưởng', phim: 'R', loai: 'phep', hoi: [90, 75, 60], mana: 100, tung: 0.4, dai: 8, rong: 1.2, tocDan: 13, me: 1.4, giay: 8, st: [350, 525, 700], smpt: 1.15, thu: 0.2 },
      p: { kieu: 'ganKet', ten: 'Gắn Kết', phim: 'Shift', hoi: [16], mana: 0, tung: 0.05, giay: 4, thu: 0.05, tuThan: true, di: 0.8 },
    },
  },
  tn(u) { const ds = u.nho.not || [], M = { D: '#ff5a6a', X: '#5ab8ff', V: '#ffd84a' }; return [...[0, 1, 2].map(i => ({ n: ds[i] ? 1 : 0, max: 1, mau: M[ds[i]?.k] || '#8a90a8' })), { n: amSan(u), max: soAm(u), mau: '#ffe9a8' }, { chu: (u.nho.bai || 0) >= can(u) ? '♪!' : `♪${can(u) - (u.nho.bai || 0)}`, mau: (u.nho.bai || 0) >= can(u) ? '#7ae0a0' : '#c0c8d8', n: 0, max: 0 }]; },
  duoc: (tr, u, k) => k === 's4' ? u.nho.bai >= can(u) : k === 'p' ? !!okt(tr, u) : true,
  dau(u) { Object.assign(u.nho, { am: [0, 0, 0, 0, 0], not: [], bai: 0, okVe: 0.01, dauO: true, cuoi: 0, hung: 0, nhanhO: 0, nhanhM: 0 }); if (u.n.dongVong) u.cs.tocChay *= 1.07; },
  noi: {
    dungChieu(tr, u, k) { if (k !== 's1' && k !== 's2' && k !== 's3') return; const n = u.nho, i = n.am.findIndex((t, j) => j < soAm(u) && t <= 0); if (i < 0) return; n.am[i] = u.gt.noiTai.amHoi * 100 / (100 + u.cs.tangToc); u.hoi[k] = 0.3; tr.bao('arAm', { u: u.ben, so: i, ten: k }); },
    buoc(tr, u) {
      const n = u.nho; for (let i = 0; i < 5; i++) if (n.am[i] > 0) n.am[i] = Math.max(0, n.am[i] - DT); if (!okt(tr, u) && tr.t >= n.okVe) { goiOkt(tr, u, diem(u, goc(u, tr.dich(u)), 1.4), n.dauO ? 1 : 0.6); tr.bao('okVe', { u: u.ben, dau: n.dauO }); n.dauO = false; n.okVe = 1e9; }
      if (!u.n.vongAm && n.not.length && tr.t - n.not[0].t > 6) { n.not.shift(); tr.bao('arTan', { u: u.ben }); } if (cuoi(tr, u)) { u.cao = 1.25; u.nhanh.push({ m: 0.1, t: 0.01 }); } else if (n.cuoi) { n.cuoi = 0; u.cao = 0; tr.bao('arXuong', { u: u.ben }); }
      const K = n.khienA; if (K && (K.t <= DT * 1.5 || K.v <= 0)) { if (u.n.hoMenhA && K.v > 0) tr.hoiMau(u, K.v); n.khienA = null; }
    },
    nhan: (tr, u, d, { phu }) => tinhNgu(tr, d, phu),
    chan(tr, u, tu, { luong }) { if (!cuoi(tr, u)) return false; const O = okt(tr, u); tr.bao('okChe', { u: u.ben }); tr.danhVat(O, luong, tu); return true; },
  },
  kieu: {
    notDo(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g, 0), st = tr.stChieu(u, 's1'), O = okt(tr, u), hoa = goNot(tr, u, 'D'), ma = u.soChieu; tr.thuChieu(u, g);
      if (!O) { tr.banTen(u, { loai: 's1', hinh: 'notDan', huong: u.g, toc: 16, dai: 7, rong: 0.25, st: st * 0.5, loaiST: 'phep' }); return hoaAm(tr, u, hoa, p); }                      // Oktava đang gục: chỉ còn nốt nhạc bay ra
      u.nho.cuoi = 0; tr.themVat({ loai: 'baoVung', u: u.ben, x: p.x, z: p.z, r: c.vungXa, nguy: c.vungXa + 0.3, nguyNang: 1.2, song: 0.42, dat: false }); tr.bao('okNhay', { u: u.ben, x: p.x, z: p.z, r: c.vungXa });
      nhayDen(tr, O, p, 0.42, 2.2, (t, v) => { t.bao('okDap', { u: u.ben, x: v.x, z: v.z, r: c.vungXa }); for (const d of t.quetTrung(u, { x: v.x, z: v.z, r: c.vungXa }, st, { quaCot: true }) || []) { const h = goc(v, d); t.satThuong(u, d, st, 'phep', { chieu: 's1', huong: h, ma }); if (hoa !== 'DDD') t.day(d, h, c.day, u); } hoaAm(t, u, hoa, v); });
    },
    notXanh(tr, u, g) { if (!hetDa(g)) return; const n = u.nho; u.nhanh.push({ m: 0.25, t: 2 }); n.nhanhO = Math.max(n.nhanhO, tr.t + 2); n.nhanhM = Math.max(0.25, n.nhanhO > tr.t ? n.nhanhM : 0); u.cham = []; u.mienST = Math.max(u.mienST, 0.3); tr.bao('arXanh', { u: u.ben }); hoaAm(tr, u, goNot(tr, u, 'X')); tr.thuChieu(u, g); },
    notVang(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, O = okt(tr, u), d0 = tr.dich(u); u.nho.khienA = tr.taoKhien(u, tr.stChieu(u, 's3') + c.mauNhan * u.mauMax, c.giay); tr.bao('arVang', { u: u.ben, giay: c.giay }); if (u.n.songPhanXa && tr.phaDan(u, { x: u.x, z: u.z, r: 3.5 })) tr.bao('arPha', { u: u.ben });
      if (O && !cuoi(tr, u) && kc(O, u) > 1.6) laoDen(tr, O, () => diem(u, goc(u, d0), 1.3), 15, { trung: (t, v, d) => { t.choang(d, c.choang); t.bao('okHuc', { u: u.ben, x: d.x, z: d.z }); } }); hoaAm(tr, u, goNot(tr, u, 'V')); tr.thuChieu(u, g);
    },
    giaoHuong(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's4'), me = c.me * (u.n.meMuoi ? 1.4 : 1); u.nho.hung = tr.t + c.giay; u.no = 1.2; const K = okt(tr, u); if (K) K.mau = K.mauMax; else { const p = trongSan(tr, diem(u, u.g + 1.2, 1.4)); goiOkt(tr, u, p); u.nho.okVe = 1e9; } tr.bao('arDay', { u: u.ben }); tr.bao('arGiao', { u: u.ben, huong: u.g });
      tr.banTen(u, { loai: 's4', hinh: 'songNhac', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, xuyen: true, xuyenCot: true, st: 0, stVat: st, khiTrung: (t, _, d, p) => { if (t.satThuong(u, d, st, 'phep', { chieu: 's4', huong: p.huong, ma: p.ma })) danDi(t, u, d, me, () => okt(t, u) || u); } }); tr.thuChieu(u, g);
    },
    ganKet(tr, u, g) {
      if (!hetDa(g)) return; const O = okt(tr, u), c = g.c; tr.thuChieu(u, g); if (!O) return;
      if (u.n.doiChoA && kc(u, O) > 3) { const a = { x: u.x, z: u.z }; u.x = O.x; u.z = O.z; O.x = a.x; O.z = a.z; O.viec = null; tr.nhich(u, 0, 0); tr.nhich(O, 0, 0); u.x0 = u.x; u.z0 = u.z; O.x0 = O.x; O.z0 = O.z; tr.bao('arDoi', { u: u.ben, x: a.x, z: a.z, x1: u.x, z1: u.z }); u.hoi.p *= 0.6; return; }
      O.viec = null; O.x = u.x; O.z = u.z; u.nho.cuoi = tr.t + c.giay; tr.bao('arCuoi', { u: u.ben, giay: c.giay });
    },
  },
  nhanh: {
    3: [{ id: 'taiSinhA', ten: 'Tái Sinh', mota: 'Oktava trở lại sau 12s' }, { id: 'dongVong', ten: 'Đồng Vọng', mota: 'Cả hai +7% tốc chạy' }, { id: 'vongAm', ten: 'Vọng Âm', mota: 'Nốt nhạc không tan theo thời gian' }],
    6: [{ id: 'trungKich', ten: 'Trùng Kích', mota: 'Đỏ Đỏ Đỏ choáng 1.1s và phá khiên' }, { id: 'meMuoi', ten: 'Mê Muội', mota: 'Mê hoặc dài hơn 40%' }, { id: 'songPhanXa', ten: 'Sóng Phản Xạ', mota: 'S3 phá đạn quanh 3.5 đv' }],
    9: [{ id: 'nhapThe', ten: 'Nhập Thể', mota: 'Cưỡi thì Oktava to ra, đấm quét quanh 2.8 đv' }, { id: 'khaiHoan', ten: 'Khải Hoàn', mota: 'S4 chỉ cần 1 Bản Nhạc' }, { id: 'hoMenhA', ten: 'Hộ Mệnh', mota: 'Khiên S3 còn thừa thành hồi máu' }],
    12: [{ id: 'doiChoA', ten: 'Đổi Chỗ', mota: 'P khi ở xa Oktava thì hai người hoán đổi chỗ' }, { id: 'songTau', ten: 'Song Tấu', mota: 'Oktava +35% máu và sát thương' }, { id: 'ruNguA', ten: 'Ru Ngủ', mota: 'Gõ đúng Đỏ → Xanh → Vàng thì ngủ 1.1s' }],
  },
  lenh: { ten: 'Oktava, dậm!', hinh: '🎵', chieu: 's1', mota: 'Gõ Nốt Đỏ, Oktava nhảy vào địch' },
  may: { loi: ['thaDieu', 'canBang'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [1, 0], 9: [1, 0], 12: [1, 2] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => okt(o.tran, o.u) ? cuoi(o.tran, o.u) ? 2.2 : 5.2 : 7.6,
    giuXa: o => o.co('s2') && o.k < 4 ? 's2' : null,
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, O = okt(tran, u), ds = n.not.map(x => x.k), nguy = o.sat && k < 2.7, am = amSan(u), nham = am + ds.filter(q => q === ds[0]).length >= 3 || (ds.length && ds.every(q => q === ds[0]) && am + ds.length >= 3) ? ds[0] || (nguy ? 'V' : k < 6.8 ? 'D' : 'X') : null, S = { D: 's1', X: 's2', V: 's3' };
      const hop = q => nham ? q === nham : ds.length < 2 ? ds.length === 0 || ds[0] !== q || u.hoi[S.X] + u.hoi[S.V] > 9 : ds[0] === ds[1] ? q === ds[0] : !ds.includes(q);          // nốt này có đưa tới Hòa Âm không
      if (co('p') && O && O.mau > O.mauMax * 0.2 && (nguy || (o.mauU < 0.3 && k < 5))) return 'p'; if (co('s4') && o.nhin && k < 6.8 && !o.truocKhien && !o.rinh && (!O || kc(O, d) < 4)) return 's4';
      if (co('s1') && k < 6.8 && (hop('D') || u.hoi.s2 + u.hoi.s3 > 6) && !(O?.viec?.ten === 'nhay')) return 's1'; if (co('s3') && (nguy || (hop('V') && (k < 5 || ds.length === 2))) && (!O || hop('V') || k < 3)) return 's3';
      if (co('s2') && ((u.cham.length && k < 4.5) || nguy || (hop('X') && ds.length === 2) || (ds.length === 1 && hop('X') && k < 6))) return 's2'; return null;
    },
  }),
};
