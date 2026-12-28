// THANH NGỌC, PHÙ THỦY VÀ DẠNG ⭐: luật chung của sáu thiếu nữ (DOT_14.md, thay hẳn DOT_8.md).
// Mỗi tướng khai bộ thiếu nữ như thường, thêm `ngoc` (Ô Uế cộng khi dùng S4), `pt` (bộ phù thủy W1–W4 + WP), `sao` (dạng ⭐, chỉ Mira và Seren) hoặc `goi` (Song Tấu của Rinne),
// `cayPT` và `caySao` là hai cây tiến hóa thứ hai. Hàm thieuNu() ghép tất cả thành một tướng.
import { DT, TUONG } from './data.js';
import { goc, kc, kep, diem, lechGoc } from './toan.js';
import { trongSan } from './chieuchung.js';
import { nghiChung, anToan } from './maychung.js';
export const PT = u => u.dang === 'pt', SAO = u => u.dang === 'sao', HOA = {
  giay: 1.2, hoi: 0.25, tieu: 0.02, w4: 4, mat: 0.6, nguong: 100,
  hatMoi: 9, hatSong: 8, hatXa: 3, hat: 15,
  // Người dùng chê hạt cũ "nhặt là tự hủy" (chỉ kéo lùi thanh ngọc): giờ hạt nào nhặt cũng lời, ở mọi dạng
  hatHut: 2, hatMau: 0.06, hatMat: 0.12, hatHoi: 1.5, hatNhanh: 0.2, quang: 0.03, quangMax: 5, quangHoa: 0.04, hatNgung: 4, voOUe: 10,
  saoGiay: 0.8, saoHoi: 0.1, saoLau: 14, saoNghi: 5, saoMat: 0.4, saoHat: 15, saoThem: 1,      // saoThem: đang ở dạng ⭐ mà nhặt hạt thì dạng dài thêm 1 giây (tài liệu không nói hạt lúc này làm gì)
};
const CHO = { kieu: 'ngocCho', phim: 'Shift', hoi: [99], mana: 0, tung: 0.1, thu: 0.1, tuThan: true };
const HET_PT = { kieu: 'hoaPT', ten: 'Hóa Phù Thủy', tung: HOA.giay, thu: 0.12, liLuc: true, tuThan: true, mana: 0 }, HET_SAO = { kieu: 'hoaSao', ten: 'Thức Tỉnh', tung: HOA.saoGiay, thu: 0.1, liLuc: true, tuThan: true, mana: 0 };
const ranh = u => !u.gay || u.gay.pha === 'thu' || (u.gay.ten === 'danh' && u.gay.da);
/** Cộng hoặc trừ Ô Uế ghi ở bảng chiêu thiếu nữ. Đã chọn dạng ⭐ thì mọi số Ô Uế đó bị bỏ, dùng themHV */
export function themOUe(tr, u, v, ep = false) {
  const n = u.nho; if (n.oue === undefined || u.vai || u.dang || n.dangHoa || !v || (n.loaiN === 'sao' && !ep) || (v > 0 && tr.t < n.khoaT)) return;
  const cu = n.oue; n.oue = kep(cu + (v > 0 && !ep ? v * (n.heOUe ?? 1) : v), 0, 100); if (v < 0 && cu > n.oue) tr.bao('ngSach', { u: u.ben, v: cu - n.oue }); if (cu < 70 && n.oue >= 70) tr.bao('ngSam', { u: u.ben, sao: n.loaiN === 'sao' });
}
/** Cộng Hy Vọng, Chấp Niệm: chỉ có tác dụng khi đã chọn dạng ⭐ */
export const themHV = (tr, u, v) => { if (u.nho.loaiN === 'sao') themOUe(tr, u, v, true); };
/** Bắt đầu biến hình: miễn sát thương, sạch khống chế */
export function hoaNgay(tr, u, hoi = HOA.hoi) {
  const n = u.nho, S = n.loaiN === 'sao'; if (u.dang || n.dangHoa || u.mau <= 0) return; n.dangHoa = true; n.hoiHoa = S ? HOA.saoHoi : hoi; const c = S ? HET_SAO : HET_PT; tr.giaiKC(u); u.dots = {}; u.vang = u.tang = u.cao = 0; u.xuyen = false; u.bay = null; u.lai = {};
  u.gay = { ten: 'hoa', c, t: 0, pha: 'tung', xa: 0 }; u.mienST = Math.max(u.mienST, c.tung + 0.05); u.mienKC = Math.max(u.mienKC, c.tung + 0.05); u.khongDay = true; u.no = c.tung + 0.8; if (!S) tr.vat.forEach(v => { if (v.loai === 'hatTT' && v.u === u.ben) v.het = 'tan'; }); tr.bao(S ? 'ngThuc' : 'ngHoa', { u: u.ben, x: u.x, z: u.z, giay: c.tung });
}
export const hat = (tr, u) => tr.vat.find(v => v.loai === 'hatTT' && v.u === u.ben && !v.het);
/** Nhặt hạt: hồi máu, bớt hồi chiêu, chạy nhanh, thêm một tầng Tinh Quang (+3% sát thương tới hết hiệp, giữ cả khi đổi dạng). Phù thủy nhặt thì còn ngưng tự mất máu 4 giây */
function huongHat(t, u) {
  const n = u.nho; n.nhat = (n.nhat || 0) + 1; n.tinhQuang = Math.min(HOA.quangMax, (n.tinhQuang || 0) + 1); u.congTQ = HOA.quang * n.tinhQuang; t.hoiMau(u, HOA.hatMau * u.mauMax + HOA.hatMat * (u.mauMax - u.mau)); for (const k of ['s1', 's2', 's3']) t.bot(u, k, HOA.hatHoi); u.nhanh.push({ m: HOA.hatNhanh, t: 2 }); if (PT(u)) n.ngungMat = t.t + HOA.hatNgung;
}
/** Hạt Thanh Tẩy mọc cách 3 đv, ở phía xa địch. Lại gần 2 đv là hạt tự bay vào tay. Địch giẫm lên thì vỡ, nhưng thiếu nữ được cộng Ô Uế */
function moHat(tr, u) {
  let p = null; for (let i = 0; i < 10 && !p; i++) { const q = diem(u, goc(tr.dich(u), u) + (tr.rnd() - 0.5) * (1.6 + i * 0.5), HOA.hatXa); if (Math.abs(q.x) < tr.bien.w - 0.7 && Math.abs(q.z) < tr.bien.h - 0.7 && !tr.chamVat({ ...q, r: 0.4, ben: u.ben, vq: u.vq })) p = q; } p ??= trongSan(tr, diem(u, goc(u, { x: 0, z: 0 }), HOA.hatXa), 0.7);
  tr.themVat({ loai: 'hatTT', u: u.ben, x: p.x, z: p.z, r: 0.35, song: HOA.hatSong, buoc(t, v) {
    if (u.mau <= 0) return void (v.het = 'tan'); if (v.t < 0.3) return; const n = u.nho; if (kc(u, v) < HOA.hatHut + u.r) v.hut = true; if (v.hut) { const k = kc(v, u), s = Math.min(k, 9 * DT), g = goc(v, u); v.x += Math.sin(g) * s; v.z += Math.cos(g) * s; }
    if (kc(u, v) < u.r + 0.45) { v.het = 'nhat'; t.bao('ngNhat', { u: u.ben, x: v.x, z: v.z, sao: n.loaiN !== 'pt' }); if (SAO(u)) n.saoHet += HOA.saoThem; else themOUe(t, u, n.loaiN === 'pt' ? -HOA.hat : HOA.saoHat, true); huongHat(t, u); return; }
    for (const d of t.dichs(u)) if (!(d.vang > 0) && !(d.cao > 0.4) && kc(d, v) < d.r + 0.35) { v.het = 'vo'; themOUe(t, u, HOA.voOUe, true); t.bao('ngVo', { u: u.ben, d: d.ben, x: v.x, z: v.z }); return; }
  } }); tr.bao('ngMoc', { u: u.ben, x: p.x, z: p.z });
}
/** Đẩy mọi tướng ra khỏi tường vừa dựng đè lên họ, về phía gần nhất còn sàn. Không tính là đòn đẩy */
export function dayRa(tr, v) {
  const c = v.can; for (const e of tr.tuong) {
    if (e.mau <= 0 || c.cua === e.ben || (tr.nhieu && (c.cua - e.ben) % 2 === 0)) continue; const s = c.nua ? kep((e.x - c.x) * c.dx + (e.z - c.z) * c.dz, -c.nua, c.nua) : 0, q = { x: c.x + (c.dx || 0) * s, z: c.z + (c.dz || 0) * s }, m = (c.day || c.r) + e.r + 0.02, k = kc(e, q); if (k >= m) continue;
    let nx = k > 0.02 ? (e.x - q.x) / k : c.dz || 1, nz = k > 0.02 ? (e.z - q.z) / k : -(c.dx || 0); const ngoai = (x, z) => Math.abs(x) > tr.bien.w - e.r * 0.6 || Math.abs(z) > tr.bien.h - e.r * 0.6; if (ngoai(q.x + nx * m, q.z + nz * m)) { nx = -nx; nz = -nz; } e.x = q.x + nx * m; e.z = q.z + nz * m; tr.nhich(e, 0, 0);
  }
}
/** Đổi cả bộ chiêu sang bộ P. Giữ lại bộ cũ để dạng ⭐ còn trở về */
function doiBo(tr, u, P, dang) {
  const n = u.nho; n.cu = { chieu: u.gt.chieu, hoi: { ...u.hoi }, luot: u.luot, danh: u.gt.danh, r: u.r, khangDay: u.khangDay, cs: { ...u.cs } }; u.dang = dang; u.gt.chieu = {}; u.luot = {};
  for (const k of ['s1', 's2', 's3', 's4', 'p']) { const c = u.gt.chieu[k] = { mana: 0, ...structuredClone(P.chieu[k]) }; for (const f in c.theoCap || {}) c[f] = c.theoCap[f][Math.max(0, (u.capC[k] || 1) - 1)]; u.hoi[k] = k === 's4' && dang === 'pt' ? HOA.w4 : 0; }
  P.vao?.(tr, u); for (const k in u.gt.chieu) { const L = u.gt.chieu[k].luot; if (L) u.luot[k] = { n: L, max: L, t: 0, nghi: 0 }; }
}
/** Hết dạng ⭐: trở lại thiếu nữ. Hồi chiêu thiếu nữ đóng băng suốt lúc biến hình, giờ chạy tiếp */
function veThuong(tr, u, T) {
  const n = u.nho, c = n.cu, d0 = n.csDang || {}; u.dang = null; u.gt.chieu = c.chieu; u.gt.danh = c.danh; u.luot = c.luot; u.r = c.r; u.khangDay = c.khangDay; for (const k in d0) u.cs[k] -= d0[k]; n.csDang = null; for (const k of ['s1', 's2', 's3', 's4', 'p']) u.hoi[k] = c.hoi[k] ?? 0; u.lai = {}; u.gay = null; u.khongDay = false; u.bayLa = false;
  n.oue = T.sao.con?.(u) || 0; n.khoaT = tr.t + HOA.saoNghi; n.mauO = u.mau; T.sao.ra?.(tr, u); tr.nhich(u, 0, 0); tr.bao('ngTan', { u: u.ben, x: u.x, z: u.z });
}
/** Cộng chỉ số chỉ trong lúc ở dạng này: trở lại thiếu nữ thì tự trừ ra */
export function csDang(u, o) { u.nho.csDang = o; for (const k in o) u.cs[k] += o[k]; }
const MAC_DINH = { nhan: 1, giam: 1, congST: 0, chan: false, chet: false };
export function thieuNu(T) {
  const P = T.pt, S = T.sao, bo = u => PT(u) ? P : SAO(u) ? S : T, noi = {}; T.so.chieu.p = T.so.chieu.p || { ...CHO, ten: P.chieu.p.ten, mota: 'Chiêu phụ của phù thủy: đầy 100 Ô Uế thì tự hóa và mở khóa' };
  for (const k of new Set([T, P, S].flatMap(b => Object.keys(b?.noi || {})))) if (k !== 'buoc') noi[k] = (tr, u, ...a) => { const f = bo(u).noi?.[k]; return f ? f(tr, u, ...a) : MAC_DINH[k]; };
  noi.buoc = (tr, u) => {
    const n = u.nho; n.gio = tr.t;
    if (n.oue !== undefined && !u.vai && u.mau > 0) {
      if (PT(u)) { const q = (P.tieu ? P.tieu(tr, u) : HOA.tieu) * (n.matDoi > tr.t ? 2 : 1); if (q && u.mau > 1 && !(n.ngungMat > tr.t)) { const mat = Math.min(u.mau - 1, q * u.mauMax * DT); u.mau -= mat; P.matMau?.(tr, u, mat); } }
      else if (SAO(u)) { if (tr.t >= n.saoHet && ranh(u) && !u.bay) veThuong(tr, u, T); }
      else if (!n.dangHoa) {
        if (u.mau < n.mauO) themOUe(tr, u, (n.loaiN === 'sao' ? HOA.saoMat : HOA.mat) * 100 * (n.mauO - u.mau) / u.mauMax * (n.loaiN === 'sao' ? 1 : n.heOUe), true); n.mauO = u.mau;
        if ((n.hatMoi -= DT) <= 0) { n.hatMoi = HOA.hatMoi; if (tr.t >= n.khoaT || n.loaiN === 'pt') moHat(tr, u); }
        if (n.oue >= n.nguong && !u.bay && !u.bat && !(u.hoaVang > 0) && !u.trongBung && !u.phanQ && (ranh(u) || u.choang > 0)) { if (n.loaiN === 'song') { n.oue = 0; T.goi(tr, u); } else return hoaNgay(tr, u, T.hoiHoa?.(u)); }
      }
      if (u.dang && (n.hatMoi -= DT) <= 0) { n.hatMoi = HOA.hatMoi; moHat(tr, u); }
    }
    bo(u).noi?.buoc?.(tr, u);
  };
  const kieu = { ...T.kieu, ...P.kieu, ...S?.kieu, ngocCho(tr, u, g) { tr.thuChieu(u, g); },
    hoaPT(tr, u, g) {
      if (g.pha !== 'tung' || g.t < g.c.tung) return; const n = u.nho; n.dangHoa = false; n.ptLuc = tr.t; n.oue = 100; doiBo(tr, u, P, 'pt'); n.hatMoi = HOA.hatMoi; tr.hoiMau(u, (n.hoiHoa + HOA.quangHoa * (n.tinhQuang || 0)) * u.mauMax); tr.thuChieu(u, g); u.no = 1.2; tr.bao('ngHien', { u: u.ben, x: u.x, z: u.z });
    },
    hoaSao(tr, u, g) {
      if (g.pha !== 'tung' || g.t < g.c.tung) return; const n = u.nho; n.dangHoa = false; n.ptLuc = tr.t; n.oue = 100; n.saoLau = S.lau?.(u) || HOA.saoLau; n.saoHet = tr.t + n.saoLau; doiBo(tr, u, S, 'sao'); tr.hoiMau(u, n.hoiHoa * u.mauMax); tr.thuChieu(u, g); u.no = 1; tr.bao('ngSang', { u: u.ben, x: u.x, z: u.z });
    } };
  const A = T.ai, C = (k, o, mac) => { const f = (PT(o.u) ? P.ai : SAO(o.u) ? S.ai : A)[k]; return f ? f(o) : mac; }, co = k => A[k] || P.ai[k] || S?.ai[k];
  const sap = u => u.nho.loaiN === 'pt' && u.nho.oue + T.ngoc * u.nho.heOUe >= u.nho.nguong, muon = o => o.mauU < 0.35 && o.mauU < o.mauD + 0.05;
  const nghi = nghiChung({ vong: true, neKhien: A.neKhien || 3.5, canChien: o => !o.u.gt.danh.xa || C('canChien', o, false), cuLy: o => C('cuLy', o, 4), tha: co('tha') ? o => C('tha', o, true) : undefined, giu: co('giu') ? (o, k) => { const f = (PT(o.u) ? P.ai : SAO(o.u) ? S.ai : A).giu; return f ? f(o, k) : !!o.u.gt.chieu[k]?.giu; } : undefined, giua: o => C('giua', o, {}), khongDanh: o => C('khongDanh', o, false), giuXa: o => PT(o.u) ? null : C('giuXa', o, null),
    toi(o) {                                                                            // hạt: luôn tranh khi an toàn, trừ lúc sắp hóa phù thủy mà đang yếu máu
      const { u, tran } = o, n = u.nho, h = n.oue !== undefined && !u.vai && hat(tran, u); if (h && kc(u, h) < 7 && (u.dang || n.loaiN !== 'pt' ? tran.t >= n.khoaT || u.dang : !(n.oue > 75 && o.mauU < 0.4)) && anToan(tran, { ...h, r: u.r }) && !(o.sat && kc(o.d, h) < 1.6)) return h; return C('toi', o, null);
    },
    chon(o) {
      const { u } = o, n = u.nho; if (u.dang || n.oue === undefined || u.vai) return C('chon', o, null);
      if (n.loaiN === 'pt' && o.co('s4') && sap(u) && (muon(o) || (n.oue >= 85 && o.mauU < 0.45))) return 's4';
      const k = A.chon(o); return k === 's4' && sap(u) && o.mauU > 0.5 && o.mauU > o.mauD + 0.15 && !o.chet('s4') ? null : k;      // đang thắng thì không tự đẩy mình thành phù thủy
    } });
  const cay = [6, 9, 12], NH = { ...T.nhanh }; for (const c of cay) { NH[100 + c] = T.cayPT[c]; if (T.caySao) NH[200 + c] = T.caySao[c]; } const nm = T.may.nhanh; for (const c of cay) { nm[100 + c] ??= [0, 1]; if (T.caySao) nm[200 + c] ??= [0, 1]; }
  const laiPT = { canLai: PT }, hoaRa = (tr, u, loai) => { if (SAO(u)) veThuong(tr, u, T); u.nho.loaiN = loai; hoaNgay(tr, u); };
  const tap = [{ ten: 'Hóa phù thủy', hinh: '🔮', dang: PT, lam: (tr, u) => PT(u) || hoaRa(tr, u, 'pt') }, ...(S ? [{ ...laiPT, ten: 'Dạng ⭐', hinh: '🌟', dang: SAO, lam: (tr, u) => SAO(u) ? veThuong(tr, u, T) : hoaRa(tr, u, 'sao') }] : T.goi ? [{ ...laiPT, ten: 'Song Tấu', hinh: '🎻', lam(tr, u) { u.nho.loaiN = 'song'; T.goi(tr, u); } }] : []),
    { ...laiPT, ten: 'Về thiếu nữ', hinh: '🎀', lam(tr, u) { if (SAO(u)) veThuong(tr, u, T); } }, { ten: 'Ô Uế lên 90', hinh: '🌑', lam(tr, u) { const n = u.nho; if (!u.dang && !n.dangHoa) { n.khoaT = 0; themOUe(tr, u, 90 - n.oue, true); } } }, { ten: 'Mọc Hạt Thanh Tẩy', hinh: '💠', lam(tr, u) { if (!hat(tr, u)) moHat(tr, u); } }, ...(T.tap || [])];      // nút ở Đấu Tập. canLai: đang là phù thủy thì phải dựng lại trận mới trở về được
  return { ...T, noi, kieu, nghi, nhanh: NH, laThieuNu: true, tap, gap(...a) { gapThieuNu(...a); T.gapRieng?.(...a); }, tenCay: { 1: ['Phù thủy', P.ten], 2: ['Dạng ⭐', T.tenSao] },
    /** Cây thứ hai đang mở là cây nào: 1 phù thủy, 2 dạng ⭐ */
    cayHai: b => T.saoId && b.nhanh[3] !== undefined && T.nhanh[3][b.nhanh[3]]?.id === T.saoId ? 2 : 1,
    tn: u => {
      const n = u.nho, r = bo(u).tn?.(u) || []; if (n.oue === undefined || u.vai) return r; if (n.tinhQuang) r.push({ chu: '✧', mau: '#bff4ff', n: n.tinhQuang, max: HOA.quangMax }); if (PT(u)) return [...r, { chu: '✦', mau: '#ff5a8a', n: 0, max: 0 }];
      const S1 = n.loaiN === 'sao'; return [...r, SAO(u) ? { n: Math.max(0, Math.round(100 * (n.saoHet - (u.nho.gio || 0)) / n.saoLau)), max: 100, mau: S.mau } : { n: Math.round(n.oue), max: 100, mau: S1 ? S.mau : n.oue >= 85 ? '#ff4d6a' : n.oue >= 60 ? '#b06ae0' : '#8a86c8' }];
    },
    duoc: (tr, u, k) => k === 'p' && !u.dang && u.gt.chieu.p.kieu === 'ngocCho' ? false : bo(u).duoc?.(tr, u, k) !== false,
    dau(u) {
      const n = u.nho; if (!u.vai) Object.assign(n, { oue: 0, mauO: u.mau, hatMoi: HOA.hatMoi, khoaT: 0, heOUe: 1, nguong: HOA.nguong, dangHoa: false, saoHet: 0, saoLau: 14, gio: 0, tinhQuang: 0, ngungMat: 0, matDoi: 0, csDang: null, loaiN: T.saoId && u.n[T.saoId] ? S ? 'sao' : 'song' : 'pt' }); else delete n.oue; T.dau?.(u);
    } };
}
/** Máy của ĐỐI THỦ khi gặp thiếu nữ: giẫm hạt lúc ngọc sáng, tránh xa phù thủy và dạng ⭐ cho tới lúc nó hết hạn */
export function gapThieuNu(tran, u, d, m, y, di) {
  if (u.gay && u.gay.ten !== 'danh') return; const n = d.nho, xa = u.gt.danh.xa;
  if (PT(d)) {
    const no = tran.vat.find(v => v.don && (v.u - u.ben) % 2 && !v.het); if (no && !y.chieu && tran.trongTam(u, no)) { y.danh = y.danhKhong = true; y.ngam = goc(u, no); }       // dây nối: chém đứt nút trước
    if (!u.dang && m.loi !== 'laoVao' && d.mau > 0.25 * d.mauMax && !(d.choang > 0) && (xa || u.mau < 0.4 * u.mauMax)) Object.assign(y, di(tran, u, d, m, { cuLy: xa ? Math.max(6.2, u.cs.tam) : 6.5, vong: xa ? m.vong : 0 })); return;
  }
  if (SAO(d)) { if (m.loi !== 'laoVao' && !(d.choang > 0) && d.mau > 0.3 * d.mauMax && u.mau < 0.5 * u.mauMax) Object.assign(y, di(tran, u, d, m, { cuLy: 7.5, vong: xa ? m.vong : 0 })); return; }
  const h = hat(tran, d); if (!h || h.t < 0.4 || m.bo || kc(u, h) > 3.2 || kc(u, h) > kc(d, h) + 0.6 || (!xa && kc(u, d) - d.r < u.cs.tam + 0.4 && u.hoi.danh < 0.2) || (n.loaiN === 'pt' && n.oue < 20) || !anToan(tran, { ...h, r: u.r, ben: u.ben })) return;
  Object.assign(y, di(tran, u, d, m, { cuLy: 1, toi: h }));
}
/** Chọn mình hoặc đồng minh trong tầm. Người chơi ngắm về phía bạn thì chọn bạn, không thì chọn mình; chạm nhanh và máy tự chọn người đang nguy nhất */
export function chonBan(tr, u, y, tam) {
  const ds = tr.bans(u).filter(b => b.mau > 0 && !b.trongBung && kc(b, u) - b.r <= tam); if (!ds.length) return u; if (u.nguoi && y.keo !== false) return ds.find(b => Math.abs(lechGoc(goc(u, b), u.g)) < 0.4) || u;
  const p = b => b.mau / b.mauMax - (tr.t - (b.biDanhLuc ?? -9) < 1 ? 0.35 : 0) - (b.choang > 0 || b.troi > 0 ? 0.2 : 0); return [u, ...ds].sort((a, b) => p(a) - p(b))[0];
}
/** Theo mắt máy: địch có còn chiêu lướt nào sẵn không */
export const conLuot = o => Object.entries(o.d.gt.chieu).some(([k, c]) => c.luotDi && o.hoiD(k) < 0.4);
/** Tướng này đánh xa? Dùng lúc máy chọn nhánh theo đối thủ */
export const danhXa = id => !!TUONG[id]?.danh?.xa;
