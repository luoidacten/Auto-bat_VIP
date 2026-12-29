// Thanh trên đầu tướng (DO_HOA.md mục 8.1): tên, ô cấp bát giác, máu, khiên, mana, và hàng nội tại ở dưới cùng.
// Chỉ vẽ, không sửa gì trong trận. Ai được thấy thanh nào là việc của giaodien.js.
import { MA } from '../sim/tuong/index.js';
import { vatSH, bacXu } from '../sim/tuong/pactum.js';
import { HINH_VK } from '../sim/tuong/aurelion.js';
const MUC = '#0b0a14', NEN = '#15181f', XANH = '#5fe03a', DO = '#e0201b', XAM = '#d6d9e0', MANA = '#2f8df5', CHU = '"Segoe UI",Roboto,system-ui,sans-serif';
export const mauThanh = dich => dich ? DO : XANH;
const kep = v => v < 0 ? 0 : v > 1 ? 1 : v;

// ---------- hàng nội tại ----------
// Sáu kiểu: hat (tầng ≤ 10), thanh (phần trăm), so (tích không trần), dh (đồng hồ hồi theo giây), dang (đang ở dạng nào), bat (hiệu ứng rút dần theo giờ).
const hat = (n, max, mau) => ({ k: 'hat', n, max, mau }), thanh = (p, mau) => ({ k: 'thanh', p: kep(p), mau }), so = (hinh, n, mau) => ({ k: 'so', hinh, n, mau }), dh = (p, mau) => ({ k: 'dh', p: kep(p), mau }), dang = (hinh, mau) => ({ k: 'dang', hinh, mau }), bat = (p, mau) => ({ k: 'bat', p: kep(p), mau });
const neTinh = (u, t, mau) => u.gt.noiTai?.neHoi ? [dh(1 - ((u.neLuc || 0) - t) / u.gt.noiTai.neHoi, mau)] : [];
const HANG = {
  arthur: (u, t) => u.nho.kiemA ? [dang('kiem', '#ffd23a'), ...(Number.isFinite(u.nho.kiemHet) ? [bat((u.nho.kiemHet - t) / 12, '#ffd23a')] : [])] : [thanh((u.nho.xdA || 0) / 100, '#ffd23a')],
  augustus: u => [dh(u.kPhep?.some(o => o.ten === 'agNoi') ? 1 : 1 - (u.nho.agPhep || 0) / 15, '#ffe9a0'), ...(u.nhoTran?.agToi ? [so('kiem', Math.floor(u.nhoTran.agToi), '#e8c08a')] : [])],
  aurelion: u => u.nho.vk ? [dang(HINH_VK[u.nho.vk], '#ffd23a'), hat(Math.floor(u.nho.tang), u.nho.vq ? 15 : 10, '#ffd23a')] : [],
  belphegor: u => [dang(u.dang === 'trang' ? 'trang' : 'den', '#c8b8ff'), hat(Math.floor(u.nho.iB || 0), 5, u.dang === 'trang' ? '#f0ebe0' : '#8a7fd0')],
  cassia: (u, t) => u.nho.quy ? [] : null,
  cresia: u => u.nho.crAn ? [dang(u.nho.crD === 'dao' ? 'dao' : 'cung', '#bcd0f2'), hat(Math.min(8, u.nho.crPha), 8, '#bcd0f2')] : [],
  euclid: (u, t) => { const v = u.nho.euVK, r = MA.euclid.tn(u).map(q => so('khoi', q.chu, q.mau)); return v ? [dang('khoi', '#6feee8'), bat(v.t / 6, '#6feee8'), ...r] : r; },
  grimm: (u, t) => u.nho.grKM === undefined ? [] : [dang('matNa', u.nho.grSan && (u.tang > 0 || t < u.nho.grDK) ? '#ff4a60' : '#4a3a44')],
  kestrel: (u, t) => u.nho.kdTT === undefined ? [] : u.nho.kdMo && u.nho.kdSan > t ? [bat((u.nho.kdSan - t) / 5, '#fff0b0')] : [hat(u.nho.kdTT, 5, '#ffab4a')],
  lazarus: u => MA.lazarus.tn(u).map(q => so('hon', q.chu, '#6fe0a0')),
  livor: () => [],
  lucy: (u, t) => neTinh(u, t, '#8fe06a'),
  elara: (u, t) => [...neTinh(u, t, '#7ae0ff'), ...(u.tapTrung ? [dang('thoi', '#ffe08a')] : [])],
  valerius: u => u.gt.noiTai.tang ? [hat(u.phanKich, u.gt.noiTai.tang, '#ffcf5a')] : [],
  pactum: u => [dang('xu', ['#e8a868', '#dfe6f0', '#ffd23a', '#ffb81c'][bacXu(u)]), so('', vatSH(u), '#ffe08a')],
  roxie: u => [hat(Math.floor(u.mana + 1e-6), u.manaMax, '#ffb030'), ...MA.roxie.tn(u).slice(0, 1).map(q => so('oc', q.chu, '#8fd8ff'))],
  so7: u => u.nho.b7san ? [dang(u.nho.the === 'dao' ? 'dao' : 'keo', u.nho.the === 'dao' ? '#c58bff' : '#dfe6f0'), ...MA.so7.tn(u).map(q => so('manh', q.chu, '#dfe6f0'))] : [],
  yamada: (u, t) => u.nho.ymDau?.het > t ? [bat((u.nho.ymDau.het - t) / u.nho.ymDau.dai, '#ff3a3a')] : [],
  zafir: u => MA.zafir.tn(u).map(q => so('nanh', q.chu, '#fff2d0')),
};
/** Tướng chưa ghi riêng: dịch từ dấu đếm sẵn có (`tn`) */
const chung = u => { const r = []; for (const q of MA[u.id]?.tn?.(u) || []) { if (q.chu !== undefined && q.chu !== '') r.push(/^[\d×+♪]/.test(q.chu) ? so('', q.chu, q.mau) : dang(q.chu, q.mau)); if (q.max > 0) r.push(q.max > 10 ? thanh(q.n / q.max, q.mau) : hat(q.n, q.max, q.mau)); } return r; };
/** Tài nguyên riêng đếm được từng viên (Roxie, Kip, Lan) thì nằm ở hàng nội tại, không vẽ vạch mana */
export const coMana = u => u.manaMax > 0 && !(u.gt.nl && u.manaMax <= 10);
export const hangCua = (u, t) => HANG[u.id]?.(u, t) ?? chung(u);

// ---------- hình nhỏ ----------
const net = (g, r, ds, kin) => { g.beginPath(); ds.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] * r, p[1] * r)); if (kin) g.closePath(); };
const to = (g, mau) => { g.strokeStyle = MUC; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(); g.fillStyle = mau; g.fill(); };
const HV = {
  kiem(g, r, m) { net(g, r, [[-0.18, 0.35], [-0.18, -0.75], [0, -1], [0.18, -0.75], [0.18, 0.35], [0.6, 0.35], [0.6, 0.55], [0.15, 0.55], [0.15, 1], [-0.15, 1], [-0.15, 0.55], [-0.6, 0.55], [-0.6, 0.35]], 1); to(g, m); },
  dao(g, r, m) { net(g, r, [[-0.5, 1], [-0.1, 0.3], [0.2, -0.4], [0.35, -1], [0.7, -0.3], [0.45, 0.4], [-0.15, 1]], 1); to(g, m); },
  cung(g, r, m) { g.beginPath(); g.arc(-0.5 * r, 0, r, -1.15, 1.15); g.strokeStyle = MUC; g.lineWidth = 4; g.stroke(); g.strokeStyle = m; g.lineWidth = 2; g.stroke(); net(g, r, [[-0.1, -0.9], [-0.1, 0.9]]); g.lineWidth = 1; g.stroke(); },
  keo(g, r, m) { for (const s of [-1, 1]) { net(g, r, [[s * 0.55, -1], [s * 0.15, -0.9], [-s * 0.35, 0.35], [-s * 0.1, 0.45]], 1); to(g, m); g.beginPath(); g.arc(-s * 0.4 * r, 0.7 * r, 0.3 * r, 0, 7); g.strokeStyle = MUC; g.lineWidth = 3; g.stroke(); g.strokeStyle = m; g.lineWidth = 1.5; g.stroke(); } },
  den(g, r) { g.beginPath(); g.arc(0, 0, r * 0.9, 0, 7); to(g, '#2a2440'); g.beginPath(); g.arc(0, 0, r * 0.55, 0, 7); g.strokeStyle = '#a99bff'; g.lineWidth = 1.5; g.stroke(); },
  trang(g, r) { g.beginPath(); g.arc(0, 0, r * 0.9, 0, 7); to(g, '#fffaf0'); g.beginPath(); g.arc(0, 0, r * 0.5, 0, 7); g.strokeStyle = '#d8b860'; g.lineWidth = 1.5; g.stroke(); },
  khoi(g, r, m) { net(g, r, [[0, -1], [0.87, -0.5], [0.87, 0.5], [0, 1], [-0.87, 0.5], [-0.87, -0.5]], 1); to(g, m); net(g, r, [[-0.87, -0.5], [0, 0], [0.87, -0.5]]); g.moveTo(0, 0); g.lineTo(0, r); g.strokeStyle = MUC; g.lineWidth = 1.2; g.stroke(); },
  matNa(g, r, m) { net(g, r, [[-0.8, -0.8], [0.8, -0.8], [0.7, 0.3], [0, 1], [-0.7, 0.3]], 1); to(g, m); g.fillStyle = MUC; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.33 * r, -0.2 * r, 0.2 * r, 0.13 * r, s * 0.4, 0, 7); g.fill(); } },
  hon(g, r, m) { g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r, -0.2 * r, 0.8 * r, r, 0, r); g.bezierCurveTo(-0.8 * r, r, -r, -0.2 * r, 0, -r); to(g, m); },
  thoi(g, r, m) { net(g, r, [[0, -1], [0.75, 0], [0, 1], [-0.75, 0]], 1); to(g, m); },
  xu(g, r, m) { g.beginPath(); g.arc(0, 0, r * 0.95, 0, 7); to(g, m); g.beginPath(); g.arc(0, 0, r * 0.55, 0, 7); g.strokeStyle = 'rgba(60,30,0,.65)'; g.lineWidth = 1.4; g.stroke(); },
  oc(g, r, m) { g.beginPath(); for (let i = 0; i < 6; i++) g[i ? 'lineTo' : 'moveTo'](Math.cos(i * 1.0472) * r, Math.sin(i * 1.0472) * r); g.closePath(); to(g, m); g.beginPath(); g.arc(0, 0, r * 0.4, 0, 7); g.fillStyle = MUC; g.fill(); },
  manh(g, r, m) { net(g, r, [[-0.2, -1], [0.55, -0.3], [0.2, 1], [-0.5, 0.2]], 1); to(g, m); },
  nanh(g, r, m) { g.beginPath(); g.moveTo(-0.6 * r, -0.8 * r); g.quadraticCurveTo(0, -1.05 * r, 0.6 * r, -0.8 * r); g.quadraticCurveTo(0.45 * r, 0.3 * r, 0, r); g.quadraticCurveTo(-0.45 * r, 0.3 * r, -0.6 * r, -0.8 * r); to(g, m); },
};
const veHinh = (g, h, x, y, r, m) => { g.save(); g.translate(x, y); if (HV[h]) HV[h](g, r, m); else { g.font = `900 ${r * 2}px "Segoe UI Symbol",${CHU}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = MUC; g.lineWidth = 3; g.strokeText(h, 0, 0.5); g.fillStyle = m; g.fillText(h, 0, 0.5); } g.restore(); };
const veChu = (g, s, x, y, co, mau, can = 'center') => { g.font = `900 ${co}px ${CHU}`; g.textAlign = can; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = MUC; g.lineWidth = co * 0.3; g.strokeText(s, x, y); g.fillStyle = mau; g.fillText(s, x, y); };

// ---------- trạng thái ----------
const o14 = (g, r, m) => { g.beginPath(); g.roundRect(-r, -r, 2 * r, 2 * r, r * 0.4); g.fillStyle = MUC; g.fill(); g.strokeStyle = m; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = g.fillStyle = m; g.lineWidth = Math.max(1.4, r * 0.24); g.lineCap = g.lineJoin = 'round'; };
const TT = {
  choang: ['#ffd84a', (g, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const k = i % 2 ? 0.3 : 0.72, a = i * 0.628 - 1.57; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k * r, Math.sin(a) * k * r); } g.closePath(); g.fill(); }],
  hoang: ['#c08aff', (g, r) => { g.beginPath(); g.arc(0, -0.1 * r, 0.55 * r, Math.PI, 0); g.lineTo(0.35 * r, 0.6 * r); g.lineTo(-0.35 * r, 0.6 * r); g.closePath(); g.fill(); g.fillStyle = MUC; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 0.23 * r, -0.05 * r, 0.14 * r, 0, 7); g.fill(); } }],
  cam: ['#ff9ae0', (g, r) => { g.beginPath(); g.roundRect(-0.6 * r, -0.55 * r, 1.2 * r, 0.8 * r, 0.25 * r); g.stroke(); net(g, r, [[-0.6, 0.65], [0.6, -0.65]]); g.stroke(); }],
  troi: ['#7ae06a', (g, r) => { for (const x of [-0.3, 0.3]) { g.beginPath(); g.ellipse(x * r, 0, 0.4 * r, 0.26 * r, 0.6, 0, 7); g.stroke(); } }],
  mu: ['#b8bccc', (g, r) => { g.beginPath(); g.ellipse(0, 0, 0.65 * r, 0.38 * r, 0, 0, 7); g.stroke(); net(g, r, [[-0.6, 0.6], [0.6, -0.6]]); g.stroke(); }],
  khieu: ['#ff6a4a', (g, r) => { net(g, r, [[0, -0.65], [0, 0.15]]); g.stroke(); g.beginPath(); g.arc(0, 0.55 * r, 0.14 * r, 0, 7); g.fill(); }],
  cham: ['#7ab8ff', (g, r) => { for (const y of [-0.45, 0.1]) { net(g, r, [[-0.5, y], [0, y + 0.42], [0.5, y]]); g.stroke(); } }],
  yeu: ['#e0b0a0', (g, r) => { net(g, r, [[-0.55, -0.55], [0, 0], [-0.1, 0.2]]); g.stroke(); net(g, r, [[0.15, 0.1], [0.55, 0.55]]); g.stroke(); }],
  hoa: ['#ff9cc0', (g, r) => { for (let i = 0; i < 5; i++) { const a = i * 1.257; g.beginPath(); g.arc(Math.sin(a) * 0.38 * r, -Math.cos(a) * 0.38 * r, 0.27 * r, 0, 7); g.fill(); } g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(0, 0, 0.2 * r, 0, 7); g.fill(); }],
  manh: ['#ff9a4a', (g, r) => { net(g, r, [[-0.5, 0.1], [0, -0.5], [0.5, 0.1]]); g.stroke(); net(g, r, [[-0.5, 0.6], [0, 0], [0.5, 0.6]]); g.stroke(); }],
  an: ['#a8d0ff', (g, r) => { g.setLineDash([2, 2]); g.beginPath(); g.arc(0, 0, 0.6 * r, 0, 7); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(0, 0, 0.2 * r, 0, 7); g.fill(); }],
};
// ---------- tâm trạng ----------
// Khuôn mặt nhỏ cạnh tên (PHAN_UNG_TUONG.md mục 6): hang hăng, cay cay cú, chun chùn, chac chắc thắng, cung đường cùng, matBan mất bạn.
const matTam = (mau, may, mieng, them) => (g, r) => {
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = mau; g.strokeStyle = MUC; g.lineWidth = 3; g.stroke(); g.fill(); g.strokeStyle = g.fillStyle = MUC; g.lineCap = 'round'; g.lineWidth = Math.max(1.3, r * 0.2);
  for (const s of [-1, 1]) { if (may) { g.beginPath(); g.moveTo(s * 0.62 * r, may[0] * r); g.lineTo(s * 0.16 * r, may[1] * r); g.stroke(); g.beginPath(); g.arc(s * 0.36 * r, -0.05 * r, 0.13 * r, 0, 7); g.fill(); } else { g.beginPath(); g.arc(s * 0.36 * r, -0.14 * r, 0.2 * r, 0.3, 2.84); g.stroke(); } }
  g.beginPath(); g.moveTo(-0.4 * r, mieng[0] * r); g.quadraticCurveTo(0, mieng[1] * r, 0.4 * r, mieng[0] * r); g.stroke(); them?.(g, r);
};
const TAMV = {
  hang: matTam('#ff9f3a', [-0.5, -0.28], [0.34, 0.78]), cay: matTam('#ff4d43', [-0.56, -0.2], [0.62, 0.22]), chac: matTam('#7fd86a', null, [0.3, 0.72]),
  chun: matTam('#8cc4ff', [-0.28, -0.52], [0.6, 0.3], (g, r) => { g.beginPath(); g.moveTo(0.86 * r, -0.95 * r); g.quadraticCurveTo(1.3 * r, -0.2 * r, 0.86 * r, -0.15 * r); g.quadraticCurveTo(0.45 * r, -0.2 * r, 0.86 * r, -0.95 * r); g.fillStyle = '#fff'; g.lineWidth = 1.2; g.stroke(); g.fill(); }),
  cung(g, r) { g.beginPath(); g.moveTo(0, -1.3 * r); g.bezierCurveTo(0.25 * r, -0.6 * r, r, -0.35 * r, 0.9 * r, 0.35 * r); g.bezierCurveTo(0.8 * r, 1.05 * r, -0.8 * r, 1.05 * r, -0.9 * r, 0.35 * r); g.bezierCurveTo(-0.95 * r, -0.1 * r, -0.5 * r, -0.2 * r, -0.45 * r, -0.65 * r); g.bezierCurveTo(-0.2 * r, -0.5 * r, -0.05 * r, -0.9 * r, 0, -1.3 * r); to(g, '#ff5a2a'); g.beginPath(); g.ellipse(0.05 * r, 0.45 * r, 0.38 * r, 0.42 * r, 0, 0, 7); g.fillStyle = '#ffd84a'; g.fill(); },
  matBan(g, r) { g.beginPath(); g.moveTo(0, 0.95 * r); g.bezierCurveTo(-1.5 * r, -0.1 * r, -0.75 * r, -1.25 * r, 0, -0.45 * r); g.bezierCurveTo(0.75 * r, -1.25 * r, 1.5 * r, -0.1 * r, 0, 0.95 * r); to(g, '#c86bff'); net(g, r, [[0, -0.45], [0.22, -0.1], [-0.18, 0.2], [0.05, 0.55]]); g.strokeStyle = MUC; g.lineWidth = 1.8; g.stroke(); },
};
/** Tối đa ba trạng thái, nặng xếp trước */
export const trangThai = (u, t) => [u.choang > 0 && 'choang', u.hoangS && 'hoang', u.kk && 'khieu', u.cam > 0 && 'cam', u.troi > 0 && 'troi', u.mu > 0 && 'mu', u.cham.some(o => !o.tuMinh) && 'cham', u.suy?.het > t && 'yeu', u.tang > 0 && 'an', u.hoaHS && 'hoa', u.sucCay?.het > t && 'manh'].filter(Boolean).slice(0, 3);

/** Kích thước theo màn: tài liệu tính trên màn cao 1080, điện thoại nhân 1,2; không để nhỏ quá mức đọc được */
export function coThanh(h, dt, doi) { const k = h / 1080 * (dt ? 1.2 : 1), W = Math.round(Math.max(dt ? doi ? 64 : 72 : doi ? 88 : 98, Math.min(130, 120 * k))), q = W / 120; return { W, H: Math.round(Math.max(7, 10 * q)), M: Math.max(3, Math.round(4 * q)), N: Math.max(5, Math.round(7 * q)), R: Math.max(9, 13 * q), chu: Math.max(10, Math.round(14 * q)) }; }
/**
 * Vẽ một khung. K: kết quả coThanh; x, y: mép trái, mép trên của thanh máu; u: tướng; o: { dich, toi, ten, p, tre, V, kM, mana, nho }
 * V: máy móc đang lái đỡ đòn hộ; kM: phần máu tối đa bị khóa; nho: chỗ nhớ riêng cho số nảy, dạng lật.
 */
export function veThanh(g, K, x, y, u, t, dt, o) {
  const { W, H, M, N, R } = K, V = o.V, max = V ? V.mauMax : u.mauMax, mau = Math.max(0, V ? V.mau : o.p * u.mauMax), rM = mau > 0 ? Math.max(3, mau * W / Math.max(max, mau + (V ? 0 : o.khien ?? u.khien.reduce((q, k) => q + k.v, 0)))) : 0, kh = V ? 0 : o.khien ?? u.khien.reduce((q, k) => q + k.v, 0), tong = Math.max(max, mau + kh), s = W / tong, mn = o.mana ?? coMana(u), cao = H + (mn || V ? M + 1 : 0), xam = !V && u.nho?.xam || 0;
  if (o.toi) { g.save(); g.shadowColor = '#ffd23a'; g.shadowBlur = 7; g.strokeStyle = '#ffcf4a'; g.lineWidth = 1.5; g.strokeRect(x - 3, y - 3, W + 6, cao + 6); g.restore(); }
  g.fillStyle = MUC; g.fillRect(x - 2, y - 2, W + 4, cao + 4); g.fillStyle = NEN; g.fillRect(x, y, W, cao);
  if (!V && o.tre > o.p) { g.fillStyle = '#ffd36a'; g.globalAlpha = 0.85; g.fillRect(x, y, Math.min(W, o.tre * u.mauMax * s), H); g.globalAlpha = 1; }      // máu vừa mất: vàng, để không lẫn với giáp ảo màu xám trắng
  g.fillStyle = V ? '#c3cedb' : mauThanh(o.dich); g.fillRect(x, y, rM, H); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x, y, rM, Math.max(1, H * 0.28)); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x, y + H - 2, rM, 2);
  if (xam > 0) { const h = Math.round(H * 0.62), q = xam / u.mauMax; g.fillStyle = '#a39ca8'; g.fillRect(x, y, W * Math.min(1, q), h); if (q > 1) { g.fillStyle = '#e8e3ea'; g.fillRect(x, y, W * Math.min(1, q - 1), h); } g.fillStyle = MUC; g.fillRect(x, y + h - 1, W, 1.5); }      // Cassia hóa quỷ: Máu Xám ở trên, máu thật kiếm được ở dưới
  if (o.kM > 0 && !V) { const w = u.mauMax * o.kM * s, X = x + u.mauMax * s - w; g.save(); g.beginPath(); g.rect(X, y, w, H); g.clip(); g.fillStyle = 'rgba(58,10,32,.78)'; g.fillRect(X, y, w, H); g.strokeStyle = '#d8487a'; g.lineWidth = 2; g.beginPath(); for (let q = X - H; q < X + w; q += 6) { g.moveTo(q, y + H); g.lineTo(q + H, y); } g.stroke(); g.restore(); g.fillStyle = '#ffd0dc'; g.fillRect(X - 1, y - 1, 2, H + 2); }   // máu tối đa bị khóa
  if (kh > 1) { const X = x + mau * s, w = kh * s, vo = u.phaK > t; g.fillStyle = vo ? '#ffb08a' : XAM; g.fillRect(X, y, w, H); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(X, y, w, Math.max(1, H * 0.28)); if (vo) { g.strokeStyle = MUC; g.lineWidth = 1.5; g.beginPath(); for (let q = X + 5; q < X + w - 2; q += 11) { g.moveTo(q, y); g.lineTo(q + 3, y + H * 0.45); g.lineTo(q - 1, y + H * 0.6); g.lineTo(q + 2, y + H); } g.stroke(); } }                        // khiên nối ngay sau máu; đang bị Phá Khiên thì ngả cam và nứt
  g.fillStyle = 'rgba(11,10,20,.72)'; for (let m = 250; m < max; m += 250) { const to0 = m % 1000 === 0; g.fillRect(Math.round(x + m * s) - (to0 ? 1 : 0), y, to0 ? 2 : 1, to0 ? H : H * 0.55); }
  if (mn || V) { const Y = y + H + 1; g.fillStyle = V ? mauThanh(o.dich) : u.gt.nl?.mau || MANA; g.fillRect(x, Y, W * (V ? o.p : kep(u.mana / u.manaMax)), M); if (V?.rx) { const q = Math.max(0, o.p - (u.n.gheEm ? 0.6 : 0.8) * u.nho.mauLen / u.mauMax); g.fillStyle = '#ff3a3a'; g.fillRect(Math.round(x + W * q) - 1, Y - 2, 3, M + 4); } for (const k of (!V && u.gt.nl?.vach) || []) { g.fillStyle = '#fff'; g.fillRect(Math.round(x + W * (k > 1 ? k / u.manaMax : k)) - 1, Y - 1, 2, M + 2); } if (u.id === 'so7' && u.mana >= u.manaMax && Math.sin(t * 12) > 0) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x, Y, W, M); } }
  // ô cấp bát giác chồng lên đầu trái
  { const X = x - R * 0.55, Y = y + cao / 2; g.beginPath(); for (let k = 0; k < 8; k++) g[k ? 'lineTo' : 'moveTo'](X + Math.cos(k * 0.7854 + 0.3927) * R, Y + Math.sin(k * 0.7854 + 0.3927) * R); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = MUC; g.lineWidth = 4.5; g.stroke(); g.fillStyle = '#1c2333'; g.fill(); g.strokeStyle = o.dich ? '#e8443c' : '#d9a62e'; g.lineWidth = 1.8; g.stroke(); veChu(g, u.cap, X, Y + 0.5, R * 1.15, '#fff'); }
  if (o.ten) { const Y = y - K.chu * 0.72 - 2, T = TAMV[o.tam], r = K.chu * 0.5, s0 = 1; veChu(g, o.ten, x + W / 2 - (T ? r + 1 : 0), Y, K.chu, '#fff'); const c = o.nho ? o.nho.tam ??= {} : {}; if (c.k !== o.tam) { c.k = o.tam; c.nay = 0.45; } c.nay = Math.max(0, (c.nay || 0) - dt); if (T) { g.save(); const s = s0 + 0.8 * (c.nay / 0.45); g.translate(x + W / 2 + g.measureText(o.ten).width / 2 + 4 + r * (s - 1), Y - r * (s - 1)); g.scale(s, s); T(g, r); g.restore(); } }
  const ds = o.hang; if (ds?.length) veHang(g, K, x + R * 0.45, y + cao + 4 + N / 2, W - R * 0.45, ds, t, dt, o.nho);
  return cao;
}
/** Hàng nội tại: các mục nối nhau từ trái sang */
function veHang(g, K, x, y, W, ds, t, dt, nho) {
  const { N } = K, r = N * 0.72; let X = x; const cho = ds.reduce((s, q) => s + (q.k === 'so' ? N * 3 : q.k === 'dang' || q.k === 'dh' ? N * 2 : 0), 0), dai = ds.filter(q => q.k === 'thanh' || q.k === 'bat').length, H = ds.filter(q => q.k === 'hat').reduce((s, q) => s + q.max, 0), rong = W - cho;
  ds.forEach((q, i) => {
    const c = nho ? nho[i] ??= {} : {};
    if (q.k === 'hat') { const b = Math.min(N * 1.35, rong / Math.max(1, H)), day = q.n >= q.max && q.max > 1, a = Math.min(r, b * 0.62), sang = day && Math.sin(t * 9) > 0; for (let k = 0; k < q.max; k++) { const Xk = X + b * (k + 0.5); g.beginPath(); g.moveTo(Xk, y - r); g.lineTo(Xk + a, y); g.lineTo(Xk, y + r); g.lineTo(Xk - a, y); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = MUC; g.lineWidth = 2.2; g.stroke(); g.fillStyle = k < q.n ? sang ? '#fff' : q.mau : '#2b2c3a'; g.fill(); } X += b * q.max + 3; }
    else if (q.k === 'thanh' || q.k === 'bat') { const w = Math.max(20, rong / Math.max(1, dai) - 4), h = N * 0.6; g.fillStyle = MUC; g.fillRect(X - 1.5, y - h / 2 - 1.5, w + 3, h + 3); g.fillStyle = '#2b2c3a'; g.fillRect(X, y - h / 2, w, h); g.fillStyle = q.p >= 1 && q.k === 'thanh' ? Math.sin(t * 9) > 0 ? '#fff' : q.mau : q.mau; g.fillRect(X, y - h / 2, w * q.p, h); if (q.k === 'bat') { g.fillStyle = '#fff'; g.fillRect(X + w * q.p - 1, y - h / 2 - 1, 2, h + 2); } X += w + 5; }
    else if (q.k === 'so') { if (c.n !== q.n) { c.nay = c.n === undefined ? 0 : 0.3; c.n = q.n; } c.nay = Math.max(0, (c.nay || 0) - dt); if (q.hinh) { veHinh(g, q.hinh, X + r, y, r, q.mau); X += r * 2 + 2; } const co = N * 1.45 * (1 + 0.5 * (c.nay || 0) / 0.3); veChu(g, String(q.n), X, y - (c.nay || 0) * 12, co, q.mau, 'left'); X += g.measureText(String(q.n)).width + 5; }
    else if (q.k === 'dh') { const m = X + r; g.beginPath(); g.arc(m, y, r, 0, 7); g.fillStyle = MUC; g.strokeStyle = MUC; g.lineWidth = 3; g.stroke(); g.fill(); if (q.p >= 1) { g.save(); g.shadowColor = q.mau; g.shadowBlur = 6; g.beginPath(); g.arc(m, y, r * 0.85, 0, 7); g.fillStyle = q.mau; g.fill(); g.restore(); } else { g.beginPath(); g.arc(m, y, r * 0.8, -Math.PI / 2, -Math.PI / 2 + 6.283 * q.p); g.strokeStyle = q.mau; g.lineWidth = 1.8; g.stroke(); } X += r * 2 + 4; }
    else { if (c.h !== q.hinh) { c.lat = c.h === undefined ? 0 : 0.3; c.h = q.hinh; } c.lat = Math.max(0, (c.lat || 0) - dt); const m = X + r; g.save(); g.translate(m, y); g.scale(Math.max(0.08, Math.abs(Math.cos(Math.PI * (c.lat || 0) / 0.3))), 1); veHinh(g, q.hinh, 0, 0, r * 1.1, q.mau); g.restore(); X += r * 2 + 4; }
  });
}
/** Hàng biểu tượng trạng thái, tâm ở (x, y) */
export function veTrangThai(g, K, x, y, ds) { const r = K.R * 0.72, b = r * 2 + 3; ds.forEach((k, i) => { g.save(); g.translate(x + (i - (ds.length - 1) / 2) * b, y); o14(g, r, TT[k][0]); TT[k][1](g, r); g.restore(); }); return r; }
