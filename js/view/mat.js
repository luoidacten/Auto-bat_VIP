// KHUÔN MẶT: vẽ 2D lên một mảnh cong trước mặt, đổi theo cảm xúc. Chỉ vẽ lại khi nét mặt thật sự đổi.
// Toạ độ vẽ: -1..1, x sang phải (tay trái của tướng), y xuống dưới, (0,0) là giữa hai mắt.
import { THREE, toon } from './toon.js';
const MUC = '#14121f';

// mi: mi trên khép bao nhiêu, duoi: mi dưới, xech: mày và mi chúc vào trong (dữ) hay ra ngoài (lo), may: mày nhướng, ti: cỡ con ngươi
export const CAM_XUC = {
  thuong: { mi: 0.2, duoi: 0, xech: 0.05, may: 0, ti: 1, mieng: 'thang' },
  quyet: { mi: 0.3, duoi: 0.08, xech: 0.34, may: -0.03, ti: 0.95, mieng: 'mim' },
  gong: { mi: 0.34, duoi: 0.14, xech: 0.5, may: -0.05, ti: 0.85, mieng: 'nghien', sang: 0.6 },
  no: { mi: 0.3, duoi: 0.1, xech: 0.56, may: -0.05, ti: 1, mieng: 'het', sang: 1, toi: true },
  no2: { mi: 0.32, duoi: 0.12, xech: 0.58, may: -0.05, ti: 1, mieng: 'het', sang: 1, toi: true, xuoc: 1 },
  no3: { mi: 0.36, duoi: 0.16, xech: 0.62, may: -0.05, ti: 1, mieng: 'nghien', sang: 1, toi: true, xuoc: 2, moHoi: true },
  dau: { kieu: 'dau', xech: 0.4, may: 0, mieng: 'nghien' },
  hoang: { mi: 0, duoi: 0, xech: -0.3, may: 0.13, ti: 0.5, mieng: 'ha', moHoi: true },
  choang: { kieu: 'xoay', xech: -0.2, may: 0.08, mieng: 'meo' },
  met: { mi: 0.34, duoi: 0.05, xech: 0.2, may: 0, ti: 0.9, mieng: 'tho', moHoi: true, xuoc: 1 },
  nguy: { mi: 0.4, duoi: 0.2, xech: 0.3, may: 0.02, ti: 0.72, mieng: 'nghien', moHoi: true, xuoc: 2, nheo: true },
  guc: { kieu: 'nham', xech: -0.15, may: 0.02, mieng: 'meo', xuoc: 2 },
  thet: { mi: 0.16, duoi: 0.06, xech: 0.52, may: -0.02, ti: 0.75, mieng: 'het' },                     // tung đòn
  lanh: { mi: 0.46, duoi: 0.1, xech: 0.3, may: -0.02, ti: 1, mieng: 'mim' },                          // lì, chờ đòn
  ngam: { mi: 0.26, duoi: 0.16, xech: 0.3, may: 0, ti: 0.7, mieng: 'mim', nham: -1, sang: 0.6 },       // nheo một mắt để ngắm
  quyenRu: { mi: 0.36, duoi: 0.08, xech: -0.04, may: 0.07, ti: 1, mieng: 'nhech' },                   // mắt lim dim, cười nửa miệng
  nhayMat: { mi: 0.24, duoi: 0.06, xech: 0.02, may: 0.09, ti: 1, mieng: 'cuoi', nham: 1 },            // nháy một mắt
  nham: { kieu: 'nham', xech: -0.06, may: 0.06, mieng: 'mim' },                                      // khẽ nhắm mắt
  tuTin: { mi: 0.28, duoi: 0.06, xech: 0.16, may: 0.05, ti: 1, mieng: 'nhech' },                      // nhếch mép
  buonNgu: { mi: 0.54, duoi: 0.12, xech: -0.1, may: 0.01, ti: 0.95, mieng: 'thang' },                // mí sụp, nhìn cho có (Belphegor)
  ngap: { kieu: 'nham', xech: -0.2, may: 0.07, mieng: 'ha', moHoi: false },                           // ngáp dài
  ngu: { kieu: 'nham', xech: -0.08, may: 0.02, mieng: 'tho' },
  thang: { kieu: 'cuoi', xech: -0.08, may: 0.08, mieng: 'cuoi' },
};

const net = (g, day, mau = MUC) => { g.lineWidth = day; g.strokeStyle = mau; g.lineCap = g.lineJoin = 'round'; };
const duong = (g, ds, dong = false) => { g.beginPath(); ds.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (dong) g.closePath(); };

/** Mắt hai chấm của mặt nạ bóng: chấm đen bầu dục, giận thì bị vát chéo, sợ thì co nhỏ, nộ thì đỏ rực */
function veCham(g, s, e, c, nhin, chop) {
  const kieu = chop || e.nham === s ? 'nham' : e.kieu, w = c.matW * 0.56, h = c.matH; g.save(); g.translate(s * 0.34 + nhin.x * 0.09, nhin.y * 0.06);
  if (kieu === 'dau') { net(g, 0.1); duong(g, [[s * w, -h * 0.55], [-s * w * 0.8, 0], [s * w, h * 0.55]]); g.stroke(); }
  else if (kieu === 'nham') { net(g, 0.09); duong(g, [[-w * 1.1, 0.02], [w * 1.1, 0.02]]); g.stroke(); }
  else if (kieu === 'cuoi') { net(g, 0.1); g.beginPath(); g.moveTo(-w * 1.25, h * 0.3); g.quadraticCurveTo(0, -h * 0.95, w * 1.25, h * 0.3); g.stroke(); }
  else if (kieu === 'xoay') { net(g, 0.055); g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.42 * s + nhin.x * 3, r = i / 40; g.lineTo(Math.cos(a) * r * h * 0.85, Math.sin(a) * r * h * 0.85); } g.stroke(); }
  else {
    const co = e.ti < 0.6 ? 0.62 : 1, W = w * co, H = h * co * (1 - e.mi * 0.35), x = e.xech, gian = x > 0.25, do1 = e.sang === 1; g.beginPath(); if (gian) { const k = -s * x * 0.75; g.moveTo(-W * 1.15, -H * 0.5 + k * -W); g.lineTo(W * 1.15, -H * 0.5 + k * W); g.quadraticCurveTo(W * 1.2, H, 0, H); g.quadraticCurveTo(-W * 1.2, H, -W * 1.15, -H * 0.5 + k * -W); } else g.ellipse(0, 0, W, H, 0, 0, 7);
    g.fillStyle = do1 ? c.no : MUC; g.fill(); if (do1) { net(g, 0.03); g.stroke(); } g.fillStyle = do1 ? '#ffe0a0' : '#fff'; g.beginPath(); g.ellipse(-W * 0.28, gian ? 0 : -H * 0.42, W * 0.3, H * 0.2, 0, 0, 7); g.fill();
    if (x < -0.2) { net(g, 0.05); duong(g, [[-s * W * 1.3, -H - 0.17], [s * W * 1.3, -H - 0.08]]); g.stroke(); } if (e.mieng === 'nhech' && s > 0) { net(g, 0.055); duong(g, [[-W * 1.1, -H - 0.1], [W * 1.4, -H - 0.17]]); g.stroke(); }
  }
  g.restore();
}
function veMat(g, s, e, c, nhin, chop) {
  if (c.cham) return veCham(g, s, e, c, nhin, chop);
  const lech = c.lech ? (s > 0 ? c.lech : 0.78) : 1, w = c.matW * lech, h = c.matH * lech; g.save(); g.translate(s * 0.4, 0);                 // lech: mắt trái to hơn mắt phải
  const kieu = chop || e.nham === s ? 'nham' : e.kieu;
  if (kieu === 'dau') { net(g, 0.075); duong(g, [[s * w * 0.95, -h * 0.75], [-s * w * 0.75, 0.02], [s * w * 0.95, h * 0.7]]); g.stroke(); }
  else if (kieu === 'nham') { net(g, 0.07); g.beginPath(); g.moveTo(-w, 0.02); g.quadraticCurveTo(0, h * 0.62, w, 0.02); g.stroke(); if (c.mi) { net(g, 0.045); duong(g, [[s * w, 0.02], [s * w * 1.35, 0.09]]); g.stroke(); } }
  else if (kieu === 'cuoi') { net(g, 0.075); g.beginPath(); g.moveTo(-w, h * 0.3); g.quadraticCurveTo(0, -h * 0.85, w, h * 0.3); g.stroke(); if (c.mi) { net(g, 0.045); duong(g, [[s * w, h * 0.3], [s * w * 1.3, h * 0.05]]); g.stroke(); } }
  else if (kieu === 'xoay') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.fill(); net(g, 0.045); g.stroke(); g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.42 * s + nhin.x * 3, r = i / 40 * 0.85; g.lineTo(Math.cos(a) * w * r, Math.sin(a) * h * r); } net(g, 0.045); g.stroke(); }
  else {
    const nheo = e.nheo && s > 0 ? 0.2 : 0, mi = Math.min(0.8, e.mi + nheo), yT = -h + 2 * h * mi, yD = h - 2 * h * (e.duoi + nheo * 0.5), k = -s * e.xech * 0.55;
    const len = x => yT + k * x;                                                     // đường mi trên
    g.save(); g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.clip();
    g.beginPath(); g.moveTo(-w, len(-w)); g.lineTo(w, len(w)); g.lineTo(w, yD); g.quadraticCurveTo(0, yD + h * 0.12, -w, yD); g.closePath(); g.clip();
    g.fillStyle = '#fff'; g.fillRect(-w, -h, 2 * w, 2 * h);
    const rx = w * 0.62 * e.ti, ry = Math.min(h * 0.8, w * 0.86) * e.ti, ix = nhin.x * w * 0.42, iy = Math.max(nhin.y * h * 0.3 + yT * 0.12 + h * 0.08, 0);
    if (e.sang >= 1) {                                                               // nộ: mắt rực
      g.fillStyle = c.no; g.fillRect(-w, -h, 2 * w, 2 * h); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix, iy, rx * 0.75, ry * 0.75, 0, 0, 7); g.fill();
    } else {
      g.fillStyle = MUC; g.beginPath(); g.ellipse(ix, iy, rx + 0.022, ry + 0.022, 0, 0, 7); g.fill();
      g.fillStyle = c.trong; g.beginPath(); g.ellipse(ix, iy, rx, ry, 0, 0, 7); g.fill();
      g.fillStyle = e.sang ? c.no : c.trongSang; g.beginPath(); g.ellipse(ix, iy + ry * 0.42, rx * 0.72, ry * 0.45, 0, 0, 7); g.fill();
      g.fillStyle = MUC; g.beginPath(); g.ellipse(ix, iy, rx * 0.45, ry * 0.5, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - rx * 0.36, iy - ry * 0.36, rx * 0.32, ry * 0.3, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(ix + rx * 0.4, iy + ry * 0.42, rx * 0.15, ry * 0.14, 0, 0, 7); g.fill();
    }
    g.fillStyle = 'rgba(40,30,70,.22)'; duong(g, [[-w, len(-w)], [w, len(w)], [w, len(w) + h * 0.26], [-w, len(-w) + h * 0.26]], true); g.fill();   // bóng mi
    g.restore();
    // viền: mi trên dày, mi dưới mảnh. Tính đúng chỗ đường mi gặp vành mắt.
    const mep = x => Math.sqrt(Math.max(0, 1 - x * x / (w * w))) * h, tren = []; for (let i = 0; i <= 16; i++) { const x = -w + 2 * w * i / 16; tren.push([x, Math.max(-mep(x), Math.min(mep(x), len(x)))]); }
    const duoi = tren.map(([x]) => [x, Math.min(mep(x), yD + h * 0.05)]); net(g, 0.026); duong(g, duoi); g.stroke(); net(g, c.mi ? 0.075 : 0.065); duong(g, tren); g.stroke();
    if (c.mi) { const m = s > 0 ? tren[16] : tren[0]; net(g, 0.055); duong(g, [m, [m[0] + s * 0.1, m[1] - 0.09]]); g.stroke(); net(g, 0.04); const n = s > 0 ? tren[14] : tren[2]; duong(g, [n, [n[0] + s * 0.09, n[1] - 0.1]]); g.stroke(); }
    if (e.sang >= 1) { g.globalAlpha = 0.9; g.fillStyle = c.no; duong(g, [[s * w * 0.9, -h * 0.15], [s * (w + 0.36), -h * 1.25], [s * w * 1.02, h * 0.25]], true); g.fill(); g.globalAlpha = 1; }
  }
  // lông mày
  const by = -h - 0.1 - e.may, kb = -s * e.xech * 0.75, d = c.may, bw = w * 1.12; g.fillStyle = c.mayMau; net(g, 0.02);
  duong(g, [[-s * bw, by - kb * s * bw - d], [s * bw * 0.35, by + kb * s * bw * 0.35 - d * 1.05 - 0.02], [s * bw * 1.15, by + kb * s * bw * 1.15 + 0.03], [-s * bw, by - kb * s * bw + d * 0.75]], true); g.fill(); g.stroke();
  g.restore();
}

function veMieng(g, k, c) {
  g.save(); g.translate(0, c.miengY); const w = c.miengW; net(g, 0.045);
  const hop = (a, b, mau) => { g.beginPath(); g.roundRect(-a, -b, 2 * a, 2 * b, Math.min(a, b) * 0.6); g.fillStyle = mau; g.fill(); g.stroke(); };
  if (k === 'thang') { duong(g, [[-w * 0.6, 0], [w * 0.6, 0]]); g.stroke(); }
  if (k === 'nhech') { g.beginPath(); g.moveTo(-w * 0.7, 0.05); g.quadraticCurveTo(w * 0.2, 0.09, w * 0.9, -0.07); g.stroke(); net(g, 0.03); duong(g, [[w * 0.82, -0.11], [w * 1.02, -0.04]]); g.stroke(); }
  if (k === 'mim') { g.beginPath(); g.moveTo(-w * 0.7, 0.03); g.quadraticCurveTo(0, -0.04, w * 0.7, 0.03); g.stroke(); }
  if (k === 'nghien') { hop(w, 0.085, '#fff'); net(g, 0.022); for (let i = -1; i <= 1; i++) { duong(g, [[i * w * 0.5, -0.08], [i * w * 0.5, 0.08]]); g.stroke(); } duong(g, [[-w, 0], [w, 0]]); g.stroke(); }
  if (k === 'het') { hop(w * 1.05, 0.15, '#5a1626'); g.fillStyle = '#fff'; g.fillRect(-w * 0.8, -0.13, w * 1.6, 0.065); g.fillStyle = '#d8606a'; g.beginPath(); g.ellipse(0, 0.1, w * 0.55, 0.05, 0, 0, 7); g.fill(); }
  if (k === 'ha') { g.beginPath(); g.ellipse(0, 0.03, w * 0.55, 0.15, 0, 0, 7); g.fillStyle = '#5a1626'; g.fill(); g.stroke(); }
  if (k === 'tho') { g.beginPath(); g.ellipse(0, 0.01, w * 0.55, 0.07, 0, 0, 7); g.fillStyle = '#5a1626'; g.fill(); g.stroke(); }
  if (k === 'meo') { g.beginPath(); g.moveTo(-w, 0.02); g.quadraticCurveTo(-w * 0.5, -0.08, 0, 0.02); g.quadraticCurveTo(w * 0.5, 0.11, w, 0); g.stroke(); }
  if (k === 'cuoi') { g.beginPath(); g.moveTo(-w, -0.04); g.quadraticCurveTo(0, 0.05, w, -0.04); g.quadraticCurveTo(0, 0.28, -w, -0.04); g.fillStyle = '#fff'; g.fill(); g.stroke(); }
  g.restore();
}

/** Vẽ trọn khuôn mặt vào canvas vuông cỡ n. */
export function veMatMui(g, n, ten, c, { nhin = { x: 0, y: 0 }, chop = false } = {}) {
  const e = CAM_XUC[ten]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); g.setTransform(n / 2, 0, 0, n / 2, n / 2, n / 2);
  if (e.toi) { const b = g.createLinearGradient(0, -0.75, 0, 0.35); b.addColorStop(0, 'rgba(30,20,60,.5)'); b.addColorStop(1, 'rgba(30,20,60,0)'); g.fillStyle = b; g.beginPath(); g.ellipse(0, -0.12, 0.92, 0.72, 0, 0, 7); g.fill(); }
  c.nen?.(g, ten);
  if (ten === 'thang' && c.ma) { g.fillStyle = c.ma; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.56, 0.36, 0.13, 0.07, 0, 0, 7); g.fill(); } }
  for (const s of [-1, 1]) veMat(g, s, e, c, nhin, chop && !e.kieu);
  if (!c.cham || ['het', 'ha', 'cuoi', 'meo', 'nhech'].includes(e.mieng)) veMieng(g, e.mieng, c); c.tren?.(g, ten);
  if (e.xuoc) { net(g, 0.035, '#b5443f'); for (const [a, b, x, y] of [[0.5, 0.33, 0.68, 0.44], [0.47, 0.44, 0.6, 0.52], ...(e.xuoc > 1 ? [[-0.7, 0.28, -0.55, 0.47], [-0.2, -0.55, -0.04, -0.68]] : [])]) { duong(g, [[a, b], [x, y]]); g.stroke(); } }
  if (e.moHoi) { g.fillStyle = '#a9e4ff'; net(g, 0.025); for (const [x, y, k] of [[-0.8, -0.22, 1], [0.78, 0.02, 0.75]]) { g.beginPath(); g.moveTo(x, y - 0.15 * k); g.quadraticCurveTo(x + 0.11 * k, y + 0.04, x, y + 0.08 * k); g.quadraticCurveTo(x - 0.11 * k, y + 0.04, x, y - 0.15 * k); g.fill(); g.stroke(); } }
}

/** Gắn mặt vào khớp đầu. Trả về hàm dat(tên cảm xúc, {nhin, chop}). */
export const CO_DAU = 1.0;            // cỡ đầu so với thân, chung cho mọi tướng
export function ganMat(dau, c) {
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.rieng = true;
  const chat = toon({ map: t, trong: true }); chat.emissive.setScalar(0.3); chat.emissiveMap = t; chat.alphaTest = 0.02; chat.depthWrite = false; chat.polygonOffset = true; chat.polygonOffsetFactor = -2; chat.polygonOffsetUnits = -2;
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20, Math.PI / 2 - 1.05, 2.1, Math.PI / 2 - 0.85, 1.7), chat); m.position.set(...c.p); m.scale.set(...c.s); m.renderOrder = 3; dau.add(m); dau.scale.setScalar(CO_DAU);
  let khoa = '';
  const dat = (ten, { nhin = { x: 0, y: 0 }, chop = false } = {}) => { const q = { x: Math.round(nhin.x * 5) / 5, y: Math.round(nhin.y * 3) / 3 }, k = `${ten}|${q.x}|${q.y}|${chop}`; if (k === khoa) return; khoa = k; veMatMui(g, N, ten, c, { nhin: q, chop }); t.needsUpdate = true; }; dat.ve = () => { khoa = ''; }; return dat;                 // ve(): vẽ lại lần tới dù cảm xúc không đổi
}
