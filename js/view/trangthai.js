// THANH TRẠNG THÁI: ai đang dính gì, còn mấy giây, mấy tầng. Một hàng gọn trên đầu mọi tướng, một hàng đủ trên cụm chiêu của mình.
// Chỉ đọc trận. Thêm trạng thái mới: thêm một dòng trong doc() và một hình trong TT.
import { net, hangCua } from './thanhmau.js';
import { moTa, oAnh, choO } from './anh.js';
const MUC = '#0b0a14', VIEN = { loi: '#4fd06a', hai: '#ff5548', noi: '#ffcf3a' }, PI2 = Math.PI * 2;
const ve = (g, r, ds) => { net(g, r, ds); g.stroke(); }, tron = (g, r, x, y, k) => { g.beginPath(); g.arc(x * r, y * r, k * r, 0, 7); }, khienH = (g, r, k = 1) => { net(g, r, [[0, -0.68 * k], [0.56 * k, -0.45 * k], [0.5 * k, 0.15 * k], [0, 0.7 * k], [-0.5 * k, 0.15 * k], [-0.56 * k, -0.45 * k]], 1); }, timH = (g, r, k = 1) => { g.beginPath(); g.moveTo(0, 0.65 * r * k); g.bezierCurveTo(-1.15 * r * k, -0.1 * r * k, -0.55 * r * k, -0.95 * r * k, 0, -0.32 * r * k); g.bezierCurveTo(0.55 * r * k, -0.95 * r * k, 1.15 * r * k, -0.1 * r * k, 0, 0.65 * r * k); };
/** [màu, hàm vẽ trong ô bán kính r] */
const TT = {
  choang: ['#ffd84a', (g, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const k = i % 2 ? 0.3 : 0.72, a = i * 0.628 - 1.57; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k * r, Math.sin(a) * k * r); } g.closePath(); g.fill(); }],
  hoang: ['#c08aff', (g, r) => { g.beginPath(); g.arc(0, -0.1 * r, 0.55 * r, Math.PI, 0); g.lineTo(0.35 * r, 0.6 * r); g.lineTo(-0.35 * r, 0.6 * r); g.closePath(); g.fill(); g.fillStyle = MUC; for (const s of [-1, 1]) { tron(g, r, s * 0.23, -0.05, 0.14); g.fill(); } }],
  cam: ['#ff9ae0', (g, r) => { g.beginPath(); g.roundRect(-0.6 * r, -0.55 * r, 1.2 * r, 0.8 * r, 0.25 * r); g.stroke(); ve(g, r, [[-0.6, 0.65], [0.6, -0.65]]); }],
  troi: ['#7ae06a', (g, r) => { for (const x of [-0.3, 0.3]) { g.beginPath(); g.ellipse(x * r, 0, 0.4 * r, 0.26 * r, 0.6, 0, 7); g.stroke(); } }],
  mu: ['#b8bccc', (g, r) => { g.beginPath(); g.ellipse(0, 0, 0.65 * r, 0.38 * r, 0, 0, 7); g.stroke(); ve(g, r, [[-0.6, 0.6], [0.6, -0.6]]); }],
  khieu: ['#ff6a4a', (g, r) => { ve(g, r, [[0, -0.65], [0, 0.15]]); tron(g, r, 0, 0.55, 0.14); g.fill(); }],
  cham: ['#7ab8ff', (g, r) => { for (const y of [-0.45, 0.1]) ve(g, r, [[-0.5, y], [0, y + 0.42], [0.5, y]]); }],
  yeu: ['#e0b0a0', (g, r) => { ve(g, r, [[-0.55, -0.55], [0, 0], [-0.1, 0.2]]); ve(g, r, [[0.15, 0.1], [0.55, 0.55]]); }],
  hoa: ['#ff9cc0', (g, r) => { for (let i = 0; i < 5; i++) { const a = i * 1.257; tron(g, r, Math.sin(a) * 0.38, -Math.cos(a) * 0.38, 0.27); g.fill(); } g.fillStyle = '#ffe08a'; tron(g, r, 0, 0, 0.2); g.fill(); }],
  manh: ['#ff9a4a', (g, r) => { ve(g, r, [[-0.5, 0.1], [0, -0.5], [0.5, 0.1]]); ve(g, r, [[-0.5, 0.6], [0, 0], [0.5, 0.6]]); }],
  an: ['#a8d0ff', (g, r) => { g.setLineDash([2, 2]); tron(g, r, 0, 0, 0.6); g.stroke(); g.setLineDash([]); tron(g, r, 0, 0, 0.2); g.fill(); }],
  lua: ['#ff8a3a', (g, r) => { g.beginPath(); g.moveTo(0.05 * r, -0.75 * r); g.bezierCurveTo(0.2 * r, -0.3 * r, 0.65 * r, -0.1 * r, 0.5 * r, 0.35 * r); g.bezierCurveTo(0.4 * r, 0.75 * r, -0.4 * r, 0.75 * r, -0.52 * r, 0.32 * r); g.bezierCurveTo(-0.6 * r, 0, -0.3 * r, -0.05 * r, -0.28 * r, -0.35 * r); g.bezierCurveTo(-0.1 * r, -0.25 * r, 0, -0.45 * r, 0.05 * r, -0.75 * r); g.fill(); }],
  catHoi: ['#ff7a9a', (g, r) => { timH(g, r, 0.95); g.fill(); g.strokeStyle = MUC; ve(g, r, [[0.1, -0.5], [-0.15, -0.05], [0.12, 0.1], [-0.05, 0.6]]); }],
  khoaMau: ['#ff5a86', (g, r) => { timH(g, r, 0.95); g.stroke(); ve(g, r, [[-0.6, 0.55], [0.6, -0.55]]); }],
  vo: ['#ffb08a', (g, r) => { khienH(g, r); g.stroke(); ve(g, r, [[0.12, -0.6], [-0.18, -0.1], [0.15, 0.1], [-0.05, 0.6]]); }],
  toi: ['#8f86c8', (g, r) => { g.beginPath(); g.arc(0, 0, 0.62 * r, 0.7, 5.2); g.quadraticCurveTo(-0.15 * r, 0, 0.47 * r, 0.4 * r); g.closePath(); g.fill(); }],
  lo: ['#ffe27a', (g, r) => { g.beginPath(); g.ellipse(0, 0, 0.68 * r, 0.42 * r, 0, 0, 7); g.stroke(); tron(g, r, 0, 0, 0.2); g.fill(); }],
  ket: ['#e8c040', (g, r) => { tron(g, r, 0, 0, 0.6); g.stroke(); ve(g, r, [[-0.25, -0.25], [0.25, 0.25]]); ve(g, r, [[0.25, -0.25], [-0.25, 0.25]]); }],
  chay: ['#8df0b0', (g, r) => { for (const x of [-0.45, 0.1]) ve(g, r, [[x, -0.5], [x + 0.42, 0], [x, 0.5]]); }],
  danh: ['#ffd08a', (g, r) => { ve(g, r, [[-0.6, 0.6], [0.55, -0.6]]); ve(g, r, [[0.6, 0.6], [-0.55, -0.6]]); ve(g, r, [[-0.62, 0.2], [-0.22, 0.6]]); ve(g, r, [[0.62, 0.2], [0.22, 0.6]]); }],
  giap: ['#a8c8ff', (g, r) => { khienH(g, r); g.stroke(); ve(g, r, [[0, -0.3], [0, 0.3]]); ve(g, r, [[-0.27, 0], [0.27, 0]]); }],
  khien: ['#eef2ff', (g, r) => { khienH(g, r); g.fill(); }],
  phepK: ['#c9a0ff', (g, r) => { khienH(g, r); g.stroke(); net(g, r, [[0, -0.4], [0.12, -0.08], [0.36, 0], [0.12, 0.08], [0, 0.4], [-0.12, 0.08], [-0.36, 0], [-0.12, -0.08]], 1); g.fill(); }],
  mien: ['#ffffff', (g, r) => { tron(g, r, 0, 0, 0.62); g.stroke(); ve(g, r, [[-0.3, 0], [-0.06, 0.26], [0.32, -0.24]]); }],
  batTu: ['#ffdf6a', (g, r) => { timH(g, r, 0.8); g.fill(); tron(g, r, 0, 0, 0.78); g.stroke(); }],
  neo: ['#9fc0ff', (g, r) => { tron(g, r, 0, -0.5, 0.17); g.stroke(); ve(g, r, [[0, -0.3], [0, 0.62]]); g.beginPath(); g.arc(0, 0.08 * r, 0.55 * r, 0.3, Math.PI - 0.3); g.stroke(); }],
  noi: ['#ffd23a', (g, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const k = i % 2 ? 0.24 : 0.74, a = i * Math.PI / 4 - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k * r, Math.sin(a) * k * r); } g.closePath(); g.fill(); }],
};
const pt = v => Math.round(v * 100) + '%', giay = v => v.toFixed(1).replace('.', ',');
/** Sổ ghi trạng thái nào do chiêu nào gây ra (`tr.soNg`). Luật gọi chot() mỗi khi đổi người gây: thứ gì mới xuất hiện là của người vừa rồi */
const SO_CO = ['choang', 'troi', 'cam', 'mu', 'moMat', 'kiet', 'phaK', 'loRo', 'vanRui', 'tang', 'khoaMau', 'mienST', 'mienKC', 'neo'], VAT_CO = ['giamHoi', 'khoaTD', 'deVo', 'suy', 'yeu', 'giamKhien', 'toiMat', 'hoangS', 'kk', 'giamGiap'], DS_CO = ['khien', 'nhanh', 'cham', 'kPhep', 'dots', 'troLucs', 'thuCong', 'thuGiam', 'nhanhDanh'];
export class SoNguon {
  constructor() { this.m = new WeakMap(); this.s = []; }
  chot(tr, ng) {
    for (const u of tr.tuong) {
      for (const k of DS_CO) { const D = u[k]; if (!D) continue; for (const i in D) { const o = D[i]; if (o && !this.m.has(o)) this.m.set(o, ng); } }
      for (const k of VAT_CO) { const o = u[k]; if (o && !this.m.has(o)) this.m.set(o, ng); }
      const S = this.s[u.ben] ??= {}; for (const k of SO_CO) { const v = +u[k] || 0, c = S[k] ??= { v: 0, ng: null }; if (v > c.v + 1e-6) c.ng = ng; c.v = v; }
    }
  }
  /** Chiêu đã gây ra: o là vật (khiên, làm chậm…) hoặc tên một số của tướng u */
  cua(o, u) { return typeof o === 'string' ? this.s[u.ben]?.[o]?.ng : this.m.get(o); }
}
/** Khống chế và các tật chung (chậm, giảm hồi máu, rách giáp…) giữ hình chung để ai cũng nhận ra ngay; còn lại thì lấy hình của chính chiêu gây ra */
const CHUNG = new Set(['choang', 'hoang', 'khieu', 'troi', 'cam', 'mu', 'moMat', 'cham', 'catHoi', 'giamGiap', 'phaK', 'giamKhien']);
/** Đọc mọi trạng thái của u lúc này. Mỗi mục { id, hinh, loai: loi | hai | noi, ten, ta, con (giây, thiếu là không đếm được), tang, nang (khống chế cứng), ai (số bên kẻ gây ra) } */
function doc(tr, u) {
  const t = tr.t, R = [], G = new Map(), so = tr.soNg, NG = o => o && so?.cua(o, u) || null;
  /** nguon: vật hoặc tên số để tra chiêu gây ra. Nhiều lợi ích từ cùng một chiêu thì gộp về một ô mang hình chiêu đó */
  const them = (id, hinh, loai, ten, ta, con, o, nguon) => {
    const ng = NG(nguon), m = { id, hinh, loai, ten, ta, con, ...o }; if (ng) { m.tuC = ng; m.ai ??= ng.u; } if (!ng || CHUNG.has(id) || !choO(ng.id, ng.kieu)) return R.push(m);
    const k = `c${ng.u}${ng.kieu}${loai}`, c = G.get(k); if (c) { c.ta += `<br>${ten}: ${ta}`; if (con !== undefined) c.con = Math.max(c.con ?? 0, con); if (o?.tang) c.tang = o.tang; return; } m.o = ng; m.id = k; m.ta = `${ten}: ${ta}`; m.ten = ng.ten || ten; G.set(k, m); R.push(m);
  };
  /** Tách một danh sách theo chiêu gây ra, thứ không rõ gốc thì đi chung */
  const chia = ds => { const M = new Map(); for (const o of ds) { const ng = NG(o), k = ng ? `${ng.u}${ng.kieu}` : ''; M.has(k) ? M.get(k).push(o) : M.set(k, [o]); } return [...M.values()]; };
  const CC = { nang: true, ai: u.ccTu }, xa = m => Object.values(m || {}).filter(o => o.het > t && Number.isFinite(o.het));
  if (u.choang > 0) them('choang', 'choang', 'hai', 'Choáng', 'Không đi, không đánh, không ra chiêu được', u.choang, CC, 'choang');
  if (u.hoangS) them('hoang', 'hoang', 'hai', 'Hoảng sợ', 'Tự bỏ chạy ra xa kẻ gây sợ', u.hoangS.het - t, { nang: true, ai: u.hoangS.tu.ben }, u.hoangS);
  if (u.kk) them('khieu', 'khieu', 'hai', 'Bị khiêu khích', 'Không ra chiêu được, chỉ đánh thường được vào kẻ khiêu khích', u.kk.het - t, { nang: true, ai: u.kk.tu.ben }, u.kk);
  if (u.troi > 0) them('troi', 'troi', 'hai', 'Trói', 'Không đi và không lướt được, vẫn đánh và ra chiêu được', u.troi, CC, 'troi');
  if (u.cam > 0 && !u.kk && !u.hoangS) them('cam', 'cam', 'hai', 'Câm lặng', 'Không ra chiêu được', u.cam, CC, 'cam');
  if (u.mu > 0) them('mu', 'mu', 'hai', 'Mù', 'Đánh thường trượt hết', u.mu, null, 'mu'); if (u.moMat > t) them('moMat', 'mu', 'hai', 'Mờ mắt', 'Nửa số đòn đánh thường bị trượt', u.moMat - t, null, 'moMat');
  const ch = u.cham.filter(o => !o.tuMinh); if (ch.length) { const m = Math.max(...ch.map(o => o.m)); them('cham', 'cham', 'hai', 'Làm chậm', `Tốc chạy −${pt(m)}`, Math.max(...ch.map(o => o.t)), null, ch.find(o => o.m === m)); }
  for (const k in u.dots) { const o = u.dots[k]; if (o) them('dot' + k, 'lua', 'hai', k === 'thieu' ? 'Thiêu Đốt' : 'Đang bị đốt', `Mất ${Math.round(o.st)} máu mỗi giây`, o.t, { ai: o.tu }, o); }
  if (u.kiet > 0) them('kiet', 'yeu', 'hai', 'Kiệt Sức', 'Gây ít hơn 35% sát thương', u.kiet, null, 'kiet'); if (u.suy?.het > t) them('suy', 'yeu', 'hai', 'Suy yếu', 'Gây ít hơn 25% sát thương, chậm 15%', u.suy.het - t, null, u.suy); if (u.yeu?.het > t) them('yeu', 'yeu', 'hai', 'Đánh yếu đi', `Gây ít hơn ${pt(u.yeu.m)} sát thương`, u.yeu.het - t, null, u.yeu);
  if (u.giamHoi) them('catHoi', 'catHoi', 'hai', 'Giảm hồi máu', `Hồi máu nhận được −${pt(u.giamHoi.m)}`, u.giamHoi.t, null, u.giamHoi); if (u.khoaTD) them('khoaTD', 'khoaMau', 'hai', 'Khóa máu tối đa', `${pt(u.khoaTD.m)} thanh máu mất rồi thì không hồi lại được`, u.khoaTD.t, null, u.khoaTD);
  if (u.giamGiap) them('giamGiap', 'vo', 'hai', 'Rách giáp', `Giáp −${4 * u.giamGiap.n}%`, u.giamGiap.t, { tang: u.giamGiap.n }, u.giamGiap); if (u.deVo?.het > t) them('deVo', 'vo', 'hai', 'Dễ vỡ', `Nhận thêm ${pt(u.deVo.m)} sát thương`, u.deVo.het - t, null, u.deVo); if (u.phaK > t) them('phaK', 'vo', 'hai', 'Phá Khiên', 'Khiên mới ít đi 35%, khiên đang có vỡ nhanh hơn', u.phaK - t, null, 'phaK'); if (u.giamKhien) them('giamKhien', 'vo', 'hai', 'Cắt khiên', `Khiên mới nhận −${pt(u.giamKhien.m)}`, u.giamKhien.t, null, u.giamKhien);
  if (u.toiMat) them('toiMat', 'toi', 'hai', 'Che mắt', `Chỉ thấy địch trong ${giay(u.toiMat.k)} đv`, u.toiMat.t, null, u.toiMat); if (u.loRo > t) them('loRo', 'lo', 'hai', 'Bị lộ', 'Cả phe địch thấy mình, nấp cũng không được', u.loRo - t, null, 'loRo'); if (u.vanRui > t) them('vanRui', 'ket', 'hai', 'Vận Rủi', 'Chiêu thường kế tiếp bị kẹt', u.vanRui - t, null, 'vanRui');
  if (u.tang > 0) them('an', 'an', 'loi', 'Tàng hình', 'Địch không thấy mình. Đánh thường hoặc trúng chiêu thì lộ', u.tang, null, 'tang'); if (u.khoaMau > 0) them('batTu', 'batTu', 'loi', 'Bất tử', 'Máu không xuống dưới 1', u.khoaMau, null, 'khoaMau'); else if (u.mienST > 0) them('batTu', 'batTu', 'loi', 'Miễn sát thương', 'Không mất máu', u.mienST, null, 'mienST');
  if (u.mienKC > 0) them('mienKC', 'mien', 'loi', 'Miễn khống chế', 'Không bị choáng, trói, câm lặng, làm chậm', u.mienKC, null, 'mienKC'); if (u.neo > 0) them('neo', 'neo', 'loi', 'Neo', 'Không thể bị đẩy, kéo hay hất tung', u.neo, null, 'neo'); const kp = u.kPhep?.filter(o => o.het > t); if (kp?.length) them('phepK', 'phepK', 'loi', 'Khiên Phép', 'Chặn trọn một lần ra chiêu của địch', Math.min(...kp.map(o => o.het - t)), null, kp[0]);
  for (const D of chia(u.khien.filter(k => k.t > 0))) { const kh = D.reduce((s, k) => s + k.v, 0); if (kh > 1) them('khien', 'khien', 'loi', 'Khiên', `đỡ thêm ${Math.round(kh)} sát thương`, Math.max(...D.map(k => k.t)), null, D[0]); }
  if (u.sucCay?.het > t) them('sucCay', 'manh', 'loi', 'Sức Mạnh của Cây', 'Mạnh hơn, cứng hơn, chạy nhanh hơn theo số tầng', u.sucCay.het - t, { tang: u.sucCay.n }); if (u.hoaHS) them('hoaHS', 'hoa', 'loi', 'Hoa Sinh Mệnh', 'Gục thì được đứng dậy một lần');
  const tl = tr.troLucCua(u); if (tl > 0) { const L = xa(u.troLucs), a = L.reduce((q, o) => o.m > (q?.m ?? 0) ? o : q, null); them('troLuc', 'manh', 'loi', 'Trợ lực', `gây thêm ${pt(tl)} sát thương`, Math.max(...L.map(o => o.het - t)), null, a); } for (const D of chia(u.nhanh.filter(o => o !== u.sucCay?.o))) { const nh = D.reduce((s, o) => s + o.m, 0); if (nh > 0.095) them('chay', 'chay', 'loi', 'Chạy nhanh', `tốc chạy +${pt(nh)}`, Math.max(...D.map(o => o.t)), null, D[0]); }
  for (const D of chia(xa(u.nhanhDanh))) them('danh', 'danh', 'loi', 'Đánh nhanh', `tốc đánh +${pt(D.reduce((s, o) => s + o.m, 0))}`, Math.max(...D.map(o => o.het - t)), null, D[0]); for (const D of chia(xa(u.thuCong).filter(o => o !== u.thuCong?.sucCay))) them('giap', 'giap', 'loi', 'Thêm giáp', `giáp, kháng phép +${Math.round(D.reduce((s, o) => s + o.v, 0))}`, Math.max(...D.map(o => o.het - t)), null, D[0]);
  for (const D of chia(xa(u.thuGiam))) { const g = D.reduce((s, o) => s + (o.giap || 0), 0), k = D.reduce((s, o) => s + (o.khang || 0), 0); if (g > 0.005 || k > 0.005) them('thuGiam', 'vo', 'hai', 'Giảm thủ', [g > 0.005 && `giáp −${pt(g)}`, k > 0.005 && `kháng phép −${pt(k)}`].filter(Boolean).join(', '), Math.max(...D.map(o => o.het - t)), null, D[0]); }
  return R;
}
/** Nội tại của tướng mình: gom hàng dưới thanh máu thành một ô vàng */
function noiTai(u, t) { const q = hangCua(u, t)?.find(q => q.k === 'hat' || q.k === 'so' || q.k === 'bat' || q.k === 'thanh' || q.k === 'dh'); if (!q) return null; const day = q.k === 'hat' ? q.n >= q.max : q.p >= 1; return { id: 'noi', o: choO(u.id, 'nt') ? { id: u.id, kieu: 'nt' } : null, hinh: 'noi', loai: 'noi', ten: u.gt.noiTai?.ten || 'Nội tại', noi: true, tang: q.k === 'hat' || q.k === 'so' ? q.n : undefined, p: q.k === 'hat' ? q.n / q.max : q.k === 'so' ? 1 : q.p, day }; }
/** Sổ của một trận: nhớ mỗi trạng thái dài bao lâu để vẽ vòng đếm giờ, bỏ thứ chỉ chớp qua một khung */
export class SoTrangThai {
  constructor() { this.so = new Map(); }
  ds(tr, u) {
    let N = this.so.get(u.ben); if (!N) this.so.set(u.ben, N = { luc: -1, m: new Map(), ra: [] }); if (N.luc === tr.t) return N.ra; N.luc = tr.t; const R = [];
    for (const o of doc(tr, u)) { let c = N.m.get(o.id); if (!c || tr.t - c.cuoi > 0.25 || tr.t < c.cuoi) N.m.set(o.id, c = { tu: tr.t, tong: 0, cu: 0 }); c.cuoi = tr.t; if (o.con !== undefined) { if (o.con > c.cu + 0.05) c.tong = o.con; c.cu = o.con; if (o.con < 0.12 && c.tong < 0.12 || o.con > 90) o.con = undefined; else o.p = Math.min(1, o.con / (c.tong || 1)); } if (o.nang || tr.t - c.tu > 0.12) R.push(o); }
    R.sort((a, b) => (b.nang ? 1 : 0) - (a.nang ? 1 : 0) || (a.loai === 'hai' ? 0 : 1) - (b.loai === 'hai' ? 0 : 1)); return N.ra = R;
  }
}
/** Một ô: nền mực, viền theo loại, vòng đếm giờ chạy quanh viền, số tầng ở góc */
export function veO(g, r, o) {
  const [mau, h] = TT[o.hinh], v = VIEN[o.loai], L = r * 0.92; g.beginPath(); g.roundRect(-r, -r, 2 * r, 2 * r, r * 0.42); g.fillStyle = MUC; g.fill(); const A = o.o && oAnh(o.o.id, o.o.kieu); if (A) { g.save(); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(A.a, A.x, A.y, A.w, A.h, -r, -r, 2 * r, 2 * r); g.restore(); } g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = v; g.lineWidth = Math.max(1.5, r * 0.17); g.globalAlpha = o.p === undefined ? 1 : 0.3; g.beginPath(); g.roundRect(-L, -L, 2 * L, 2 * L, r * 0.36); g.stroke(); g.globalAlpha = 1; if (o.p > 0) { const c = 8 * L * 0.93; g.save(); g.setLineDash([c * o.p, c]); g.lineCap = 'butt'; g.beginPath(); g.moveTo(0, -L); g.lineTo(-L, -L); g.lineTo(-L, L); g.lineTo(L, L); g.lineTo(L, -L); g.closePath(); g.stroke(); g.restore(); }
  if (!A) { g.strokeStyle = g.fillStyle = mau; g.lineWidth = Math.max(1.3, r * 0.2); h(g, r * 0.88); }
  if (o.tang > 1) { const c = Math.max(8, r * 0.95); g.font = `900 ${c}px "Segoe UI",Roboto,system-ui,sans-serif`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.strokeStyle = MUC; g.lineWidth = c * 0.32; g.strokeText(o.tang, r * 1.12, r * 1.12); g.fillStyle = '#fff'; g.fillText(o.tang, r * 1.12, r * 1.12); }
}
/** Hàng gọn trên đầu tướng, đáy ở y. Trả về chiều cao đã dùng. oTro: nơi ghi chỗ từng ô để rê chuột đọc được */
export function veHangTT(g, K, x, y, ds, oTro) {
  const n = Math.min(5, ds.length), du = ds.length - n, r0 = K.R * 0.62, rs = ds.slice(0, n).map(o => o.nang ? r0 * 1.35 : r0), W = rs.reduce((s, r) => s + 2 * r + 3, du ? r0 * 1.8 : -3), cao = Math.max(...rs) * 2; let X = x - W / 2;
  for (let i = 0; i < n; i++) { const r = rs[i]; g.save(); g.translate(X + r, y - r); veO(g, r, ds[i]); g.restore(); oTro?.push({ x: X + r, y: y - r, r: r + 2, o: ds[i] }); X += 2 * r + 3; }
  if (du) { const c = Math.max(9, r0 * 1.35); g.font = `900 ${c}px "Segoe UI",Roboto,system-ui,sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = MUC; g.lineWidth = c * 0.32; g.strokeText('+' + du, X, y - r0); g.fillStyle = '#fff'; g.fillText('+' + du, X, y - r0); } return cao;
}
const tao = (l, h = '') => { const e = document.createElement('div'); e.className = l; e.innerHTML = h; return e; };
/** Hàng của mình trên cụm chiêu, và bảng nhỏ đọc chi tiết khi bấm giữ hoặc rê chuột */
export class HangMinh {
  constructor(goc, doi2) { this.hang = tao('ttm' + (doi2 ? ' doi2' : '')); goc.append(this.hang); this.bang = tao('ttb'); this.bang.hidden = true; goc.append(this.bang); this.o = []; this.tro = null; this.giu = null; }
  oMoi(i) {
    const e = tao('tto', '<canvas width="60" height="60"></canvas><b></b>'), o = { e, g: e.firstChild.getContext('2d'), so: e.lastChild, d: null }; this.hang.append(e); this.o[i] = o; const mo = () => { this.giu = o; }, tat = () => { if (this.giu === o) this.giu = null; };
    e.addEventListener('pointerdown', x => { x.stopPropagation(); mo(); }); e.addEventListener('pointerenter', mo); for (const k of ['pointerleave', 'pointerup', 'pointercancel']) e.addEventListener(k, x => { if (k !== 'pointerup' || x.pointerType !== 'mouse') tat(); }); return o;
  }
  /** ds: hàng của mình; oTro: các ô đã vẽ trên đầu mọi tướng; tro: chỗ con chuột; ten(i): tên tướng số i */
  capNhat(tr, u, ds, oTro, tro, ten) {
    const n = u && noiTai(u, tr.t), D = u ? n ? [...ds, n] : ds : []; for (let i = 0; i < Math.max(D.length, this.o.length); i++) {
      const d = D[i], o = this.o[i] || this.oMoi(i); if (!d) { if (o.d) { o.d = null; o.e.hidden = true; } continue; } if (!o.d) o.e.hidden = false; o.d = d; const ky = `${d.id}|${d.p === undefined ? '' : Math.round(d.p * 60)}|${d.tang ?? ''}|${d.day ? 1 : 0}|${d.o && !oAnh(d.o.id, d.o.kieu) ? 0 : 1}`;
      if (o.ky !== ky) { o.ky = ky; const g = o.g; g.clearRect(0, 0, 60, 60); g.save(); g.translate(30, 30); veO(g, d.nang ? 28 : 24, d); g.restore(); } const s = d.con > 0 ? d.con < 1 ? giay(d.con) : String(Math.ceil(d.con)) : ''; if (o.s !== s) o.so.textContent = o.s = s;
    }
    let d = this.giu?.d, X, Y; if (d) { const r = this.giu.e.getBoundingClientRect(); X = r.left + r.width / 2; Y = r.top; } else if (tro) { const q = oTro.find(q => Math.abs(q.x - tro.x) < q.r && Math.abs(q.y - tro.y) < q.r); if (q) { d = q.o; X = q.x; Y = q.y - q.r; } }
    if (!d) { if (!this.bang.hidden) this.bang.hidden = true; return; }
    const ta = d.noi ? (moTa(u.id, u.gt.noiTai?.ten) || u.gt.noiTai?.mota || (d.day ? 'Đã đầy' : 'Đang tích')) : d.ta, h = `<b style="color:${VIEN[d.loai]}">${d.ten}${d.tang > 1 ? ' ×' + d.tang : ''}</b><span>${ta}</span>${d.con > 0 || d.ai !== undefined ? `<i>${d.con > 0 ? `Còn ${giay(d.con)} giây` : ''}${d.ai !== undefined && ten(d.ai) ? `${d.con > 0 ? ', ' : ''}do ${d.tuC?.ten && d.tuC.ten !== d.ten ? d.tuC.ten + ' của ' : ''}${ten(d.ai)}` : ''}</i>` : ''}`;
    if (this.bh !== h) this.bang.innerHTML = this.bh = h; this.bang.hidden = false; const w = this.bang.offsetWidth, cao = this.bang.offsetHeight; this.bang.style.left = Math.max(6, Math.min(innerWidth - w - 6, X - w / 2)) + 'px'; this.bang.style.top = Math.max(6, Y - cao - 8) + 'px';
  }
}
