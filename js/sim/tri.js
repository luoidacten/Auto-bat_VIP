// TRÍ NHỚ CỦA MÁY TRONG SƯƠNG (AI_SUONG_MU.md mục 1–3, 9): mỗi phe một bản, hai máy cùng đội dùng chung.
// Chỉ ghi thứ phe mình NHÌN THẤY. Địch khuất thì giữ số cũ và đoán bằng bản đồ nghi ngờ (ô 1 đv, cộng lại bằng 1). Không file máy nào được đọc thẳng địch đang khuất: hỏi `bong(ben)`.
import { kc, hyp, kep, xaDoan } from './toan.js';
import { TRI_KHO, LAN, VUNG, DO_TIM } from './triso.js';
import { coMat } from './nguytrang.js';
const BUOC = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], CHEO = Math.SQRT1_2;

export class Tri {
  constructor(tran, phe, kho = 'vua') {
    this.tr = tran; this.phe = phe; this.kho = kho; this.K = TRI_KHO[kho]; this.S = tran.suong; this.hs = new Map(); this.nguoi = new Map(); this.daSoi = new Map(); this.danCu = new Set(); this.t = -1; this.tLan = -1; this.tDuong = -1; this.quen = {}; this.thayQuen = new Map();
    const W = tran.san.w, H = tran.san.h; this.nx = Math.ceil(W); this.nz = Math.ceil(H); this.ox = -this.nx / 2; this.oz = -this.nz / 2; this.n = this.nx * this.nz; this.mx = this.nx * 2; this.mz = this.nz * 2;
    this.lucO = new Float32Array(this.n).fill(-3); this.bui = new Int8Array(this.n).fill(-1); (tran.san.bui || []).forEach((b, i) => { for (let c = 0; c < this.n; c++) if (kc(this.o(c), b) < b.r) this.bui[c] = i; });
    this.capLuoi(); for (const d of tran.tuong) if (d.phe !== phe) { this.hs.set(d.ben, this.hoSo(d)); this.docQuen(tran, d); }
  }
  /** Thói quen của địch từ các hiệp trước (nhohiep.js): Dễ không nhớ, Vừa nhớ một hiệp, Khó nhớ cả trận. nup: bụi nó hay rình trên đúng sân này; phia: hai hiệp liền chạy về cùng một phía */
  docQuen(tran, d) { const L = (tran.thoi?.[d.ben] || []).slice(-this.K.quen || 99); if (!this.K.quen || !L.length) return; const nup = {}; for (const x of L) if (x.san === tran.san.id) for (const i of x.nup) nup[i] = true; const [a, b] = L.slice(-2); this.quen[d.ben] = { nup, phia: b && a.phia && a.phia === b.phia ? a.phia : 0 }; }
  /** Ghi lại thói quen đang thấy: biến mất về phía nào so với mắt mình, chui ra từ bụi nào */
  ghiQuen(h, mat) { const g = this.thayQuen.get(h.ben) || { phia: 0, nup: {} }, d = h.o; this.thayQuen.set(h.ben, g); if (!mat) { const i = this.bui[this.cua(d.x, d.z)]; if (i >= 0 && this.tr.t - h.t > 1.5) g.nup[i] = 1; return; } const u = this.ta[0], v = hyp(h.vx, h.vz); if (!u || v < 1.2) return; const s = (h.vx * (h.z - u.z) - h.vz * (h.x - u.x)) / (v * (kc(u, h) || 1)); if (Math.abs(s) > 0.35) g.phia += s; }
  /** Đầu hiệp ai cũng biết địch đứng ở đầu sân bên kia, đủ máu */
  hoSo(d) { const h = { o: d, ben: d.ben, x: d.x, z: d.z, vx: 0, vz: 0, g: d.g, mau: d.mauMax, mana: d.manaMax ?? d.mana, t: this.tr.t, thay: false, gap: false, hoi: {}, an: 0, G: new Float32Array(this.n) }; h.G[this.cua(d.x, d.z)] = 1; return h; }
  cua(x, z) { return kep(Math.floor(x - this.ox), 0, this.nx - 1) + kep(Math.floor(z - this.oz), 0, this.nz - 1) * this.nx; }
  o(c) { return { x: this.ox + c % this.nx + 0.5, z: this.oz + Math.floor(c / this.nx) + 0.5 }; }
  /** Lưới đi được, ô nửa đv. Chỉ tính lại khi tường hoặc vật cản đổi */
  capLuoi() {
    const tr = this.tr, dau = (tr.san.tuong || []).filter(w => w.vo).length * 100 + tr.can.reduce((a, v) => v.het ? a : a + 1 + (Math.round(v.can.x * 2) * 7 + Math.round(v.can.z * 2)) * 1e4, 0) + (tr.san.cotDoi || 0) * 1000 + tr.ho.filter(q => q.mo).length * 37 + (tr.mam ? 13 : 0); if (dau === this.dauL) return; this.dauL = dau; const L = this.L ??= new Uint8Array(this.mx * this.mz), G = this.G ??= new Float32Array(this.mx * this.mz), D = this.di = new Uint8Array(this.n), W = (tr.san.tuong || []).filter(w => !w.vo && !w.thap), vuc = tr.san.vuc;
    for (let j = 0; j < this.mz; j++) for (let i = 0; i < this.mx; i++) {
      const c = j * this.mx + i, p = { x: this.ox + (i + 0.5) / 2, z: this.oz + (j + 0.5) / 2, r: 0.5, ben: this.phe }, v = tr.chamVat(p); L[c] = v && hyp(v.x - p.x, v.z - p.z) > 0.12 ? 1 : 0; if (!L[c]) D[(j >> 1) * this.nx + (i >> 1)] = 1;
      let g = 0; for (const w of W) for (const s of [-1, 1]) { const k = hyp(p.x - w.x - w.dx * w.nua * s, p.z - w.z - w.dz * w.nua * s); if (k < 2.4) g = Math.max(g, 2.2 - k * 0.75); }                       // mở góc rộng: đi sát đầu tường thì đắt
      if (vuc) { const l = Math.min(vuc === 'doc' ? 99 : tr.san.w / 2 - Math.abs(p.x), tr.san.h / 2 - Math.abs(p.z)); if (l < 2) g += (2 - l) * 0.8; } for (const q of tr.ho) if (q.mo) { const l = hyp(p.x - q.x, p.z - q.z) - q.r; if (l < 1.6) g += (1.6 - l) * 1.4; } G[c] = Math.max(0, g);
    }
  }
  /** Phe mình có đang nhìn rõ ô c không. Bụi thì phải ở cùng bụi, lại gần 2,2 đv hoặc có đèn soi */
  nhinO(c) {
    const p = this.o(c); if (!this.S.thayDiem(this.phe, p)) return false; const i = this.bui[c]; if (i < 0) return true; const b = this.tr.san.bui[i]; if (!b.r) return true; return this.S.soi(this.phe, p) || this.tr.tuong.some(u => u.phe === this.phe && u.mau > 0 && (kc(u, p) < 2.2 || kc(u, b) < b.r));
  }
  /** Lời báo cho đồng đội (AI_SUONG_MU.md mục 8), chỉ khi 2 đấu 2, mỗi loại cách nhau 4 giây. ky: mat, thay, nham, rinh, rut, hoa */
  loi(ky, u, p) { const tr = this.tr, L = this.loiL ??= {}; if (!tr.doi2 || !u || (L[ky] ?? -9) > tr.t - 4) return; L[ky] = tr.t; tr.bao('loiBao', { u: u.ben, ky, x: p.x, z: p.z }); }
  /** Mỗi 0,1 giây nhìn và nhớ; mỗi 0,25 giây bản đồ nghi ngờ lan ra. Máy nào nghĩ trước thì máy đó làm */
  buoc() {
    const tr = this.tr, T = tr.t; if (T - this.t < 0.095 && this.t >= 0) return; this.t = T; const lan = T - this.tLan >= LAN.nhip - 0.01; if (lan) { this.tLan = T; this.capLuoi(); }
    const ta = this.ta = tr.tuong.filter(u => u.phe === this.phe && u.mau > 0);
    for (const h of this.hs.values()) {
      const d = h.o; if (d.mau <= 0) { h.chet = true; h.thay = false; continue; } if (h.chet) { h.chet = false; this.dat(h, d.x, d.z); }
      const thay = !(d.vang > 0) && ta.some(u => tr.thay(u, d)); h.truoc = h.thay; h.thay = thay; if (thay && !h.truoc && h.gap) { this.ghiQuen(h, false); this.loi('thay', ta[0], d); } else if (!thay && h.truoc) { this.ghiQuen(h, true); this.loi('mat', ta[0], h); }
      if (thay) { h.t = T; h.gap = true; h.x = d.x; h.z = d.z; h.vx = d.vx; h.vz = d.vz; h.g = d.g; h.mau = d.mau; h.mana = d.mana; h.toc = d.cs.tocChay; h.an = 0; h.lanDau ??= T; if (d.gay !== h.gay) { h.gay = d.gay; const g = d.gay; if (g?.c?.hoi && g.ten !== 'danh') { h.raK = g.ten; h.raT = T; const H = (g.c.hoi[Math.min(g.c.hoi.length, d.capC[g.ten] || 1) - 1] || 8) * (0.9 + tr.rnd() * 0.2); if (g.c.luot > 1) { const L = (h.luotN ??= {})[g.ten] ??= { n: g.c.luot, t: T }; while (L.n < g.c.luot && T - L.t >= H) { L.n++; L.t += H; } if (L.n >= g.c.luot) L.t = T; L.n = Math.max(0, L.n - 1); h.hoi[g.ten] = L.n > 0 ? T : L.t + H; } else h.hoi[g.ten] = T + H; } } h.sach = true; continue; }
      if (h.truoc) { h.G.fill(0); h.G[this.cua(h.x, h.z)] = 1; h.gay = null; h.an = d.tang > 0 ? T + 6 : 0; h.sach = false; if (!h.an && this.nhinO(this.cua(h.x, h.z))) this.vut(h); }                    // đúng lúc biến mất thì thấy nó tàng hình hay là phóng ra khỏi tầm mắt
      else if (h.sach) { h.G.fill(0); h.G[this.cua(h.x, h.z)] = 1; h.sach = false; }
      if (lan) this.lan(h);
    }
    this.docDan(); if (lan && this.K.vet > 0) this.docMat(ta); this.locLai();
  }
  /** Đạn và vật của địch mà phe mình đang thấy: máy chỉ được đọc hai danh sách này */
  locLai() { const tr = this.tr, p = this.phe, S = this.S; this.soD = tr.dan.length; this.soV = tr.vat.length; this.danL = tr.dan.filter(q => q.u % 2 === p || S.thayDiem(p, q)); this.vatL = tr.vat.filter(v => v.dia || !(v.u >= 0) || v.u % 1 || v.u % 2 === p || S.thayDiem(p, v) || (v.doan && (S.thayDiem(p, { x: v.doan[0], z: v.doan[1] }) || S.thayDiem(p, { x: v.doan[2], z: v.doan[3] })))); }
  /** Chạy f với mắt của phe này: `tran.dan`, `tran.vat`, `tran.dichs` chỉ còn thứ nhìn thấy */
  quaMat(f) { const tr = this.tr, D = tr.dan, V = tr.vat; if (D.length !== this.soD || V.length !== this.soV) this.locLai(); tr.dan = this.danL; tr.vat = this.vatL; tr.loc = this.phe; try { return f(); } finally { tr.dan = D; tr.vat = V; tr.loc = null; } }
  /** Nó vừa lướt hoặc tốc biến ra khỏi tầm mắt: ở các ô khuất gần đó, nghiêng về hướng đang chạy */
  vut(h) { const v = hyp(h.vx, h.vz) || 1; let s = 0; h.G.fill(0); for (let c = 0; c < this.n; c++) { if (!this.di[c] || this.nhinO(c)) continue; const p = this.o(c), k = hyp(p.x - h.x, p.z - h.z); if (k > 9) continue; s += h.G[c] = (1.6 + ((p.x - h.x) * h.vx + (p.z - h.z) * h.vz) / (k * v + 0.1)) / (1 + k * k); } if (s) for (let c = 0; c < this.n; c++) h.G[c] /= s; else h.G[this.cua(h.x, h.z)] = 1; h.rongT = -1; }
  dat(h, x, z) { h.G.fill(0); h.G[this.cua(x, z)] = 1; h.x = x; h.z = z; h.vx = h.vz = 0; h.t = this.tr.t; }
  /** Khả năng lan ra ô kề: nhân theo hướng đang chạy, chỗ nấp, món nó đang cần, tránh phe mình khi yếu */
  lan(h) {
    const tr = this.tr, T = tr.t, { nx, nz, di, bui } = this, G = h.G, N = this.nhap ??= new Float32Array(this.n), khuat = T - h.t, yeu = this.mauTin(h) < LAN.yeu * h.o.mauMax, v = hyp(h.vx, h.vz), hx = v > 1 && khuat < LAN.huongGiay ? h.vx / v : 0, hz = hx || v > 1 && khuat < LAN.huongGiay ? h.vz / v : 0, toc = Math.min(0.92, (h.toc || 3.6) * LAN.nhip * 0.95), hut = this.hut?.(h, yeu) || [], Q = this.quen[h.ben]?.nup, ph = khuat < 4 ? this.quen[h.ben]?.phia || 0 : 0, mt = ph && this.ta[0]; N.fill(0);
    for (let c = 0; c < this.n; c++) {
      const g = G[c]; if (g < 1e-5) continue; const x = c % nx, z = (c - x) / nx, w = []; let s = 0; const bk = bui[c] >= 0 && yeu ? LAN.bui : 1, o = { x: this.ox + x + 0.5, z: this.oz + z + 0.5 };
      for (let k = 0; k < 8; k++) {
        const X = x + BUOC[k][0], Z = z + BUOC[k][1]; if (X < 0 || Z < 0 || X >= nx || Z >= nz) { w.push(0); continue; } const n = Z * nx + X; if (!di[n] || (k & 1 && !(di[z * nx + X] && di[Z * nx + x]))) { w.push(0); continue; }
        let m = k & 1 ? CHEO * 0.7 : 1; const cos = (BUOC[k][0] * hx + BUOC[k][1] * hz) * (k & 1 ? CHEO : 1); if (cos > 0.3) m *= 1 + (LAN.huong - 1) * cos * 1.6; else if (cos < -0.3) m *= 0.35;
        if (bui[n] >= 0) m *= yeu ? LAN.bui : 1.2; if (Q && bui[n] >= 0 && Q[bui[n]]) m *= LAN.quen; if (mt && ((BUOC[k][0] * (o.z - mt.z) - BUOC[k][1] * (o.x - mt.x)) * ph) > 0.35 * hyp(o.x - mt.x, o.z - mt.z)) m *= LAN.phia; const p = { x: o.x + BUOC[k][0], z: o.z + BUOC[k][1] }; for (const q of hut) if (kc(p, q) < kc(o, q)) m *= q.n; if (yeu) for (const u of this.ta) if (kc(u, p) < 7 && kc(u, p) < kc(u, o)) m *= LAN.ganDich;
        w.push(m); s += m;
      }
      const o0 = 3.4 * (hx || hz ? 0.35 : 1) * bk, ra = toc * s / (s + o0 * (1 - toc) + 0.4); N[c] += g * (1 - (s ? ra : 0)); if (s) for (let k = 0; k < 8; k++) if (w[k]) N[(z + BUOC[k][1]) * nx + x + BUOC[k][0]] += g * ra * w[k] / s;
    }
    let tong = 0; const tau = T < h.an; for (let c = 0; c < this.n; c++) { if (N[c] < 1e-5) { N[c] = 0; continue; } if (tau ? this.ta.some(u => kc(u, this.o(c)) < 2) : this.nhinO(c)) { N[c] = 0; this.lucO[c] = T; } else tong += N[c]; }
    const mem = khuat > this.K.giu ? LAN.tron * LAN.nhip * (1 + khuat / 12) : 0;                                                        // quá thời gian nhớ: trộn đều dần khắp sân
    if (tong < 0.02 || mem) { let k = 0; const o1 = []; for (let c = 0; c < this.n; c++) if (di[c] && (tau || !this.nhinO(c))) { o1.push(c); k++; } if (!k) { G.set(N); return; } const m = tong < 0.02 ? 1 : mem; for (let c = 0; c < this.n; c++) N[c] = tong > 0 ? N[c] / tong * (1 - m) : 0; for (const c of o1) N[c] += m / k; tong = 1; }
    for (let c = 0; c < this.n; c++) G[c] = N[c] / tong; h.rongT = -1;
  }
  /** Dấu vết: đạn bay ra từ sương cho biết nó đứng đâu đó ngược đường đạn */
  docDan() {
    const con = new Set(); for (const p of this.tr.dan) {
      if (p.u % 2 === this.phe || p.u % 1) continue; con.add(p.id); if (this.danCu.has(p.id) || !this.S.thayDiem(this.phe, p)) { if (!this.danCu.has(p.id)) con.delete(p.id); continue; }
      const h = this.hs.get(p.u); if (!h || h.thay || h.chet) continue; if (p.huong === undefined || p.di > 14) continue; this.vetDuong(h, p.x, p.z, -Math.sin(p.huong), -Math.cos(p.huong), 12);
    } this.danCu = con;
  }
  /** Con mắt trên đầu: có kẻ ngụy trang quanh đây, không biết phía nào. Người chơi cũng thấy đúng dấu ấy */
  docMat(ta) { const an = [...this.hs.values()].filter(h => !h.chet && !h.thay); if (an.length !== 1) return; for (const u of ta) { const R = coMat(this.tr, u); if (R && this.trong(an[0], u.x, u.z, R) < 0.8) { an[0].an = Math.max(an[0].an, this.tr.t + 1.5); this.don(an[0], p => { const k = hyp(p.x - u.x, p.z - u.z); return k < R && k > 1.2 ? 1 : 0; }, true); an[0].vetT = this.tr.t; return; } } }
  vetDuong(h, x, z, dx, dz, dai) { this.don(h, p => { const s = (p.x - x) * dx + (p.z - z) * dz; return s > -0.5 && s < dai && Math.abs((p.x - x) * dz - (p.z - z) * dx) < 0.9 ? 1 : 0; }); h.vetT = this.tr.t; }
  /** Dấu vết ở một chỗ: cây trụi, thùng nổ… (muc: độ khó nào mới đọc được) */
  vet(x, z, r, muc = 1, ai = null) { if (this.K.vet < muc || !this.S.thayDiem(this.phe, { x, z })) return; const ds = [...this.hs.values()].filter(h => !h.chet && !h.thay && (!ai || h.ben === ai)); if (ds.length !== 1) return; this.don(ds[0], p => { const k = hyp(p.x - x, p.z - z); return k < r + 0.5 ? 1 : 0; }); ds[0].vetT = this.tr.t; }
  /** Dồn khả năng vào các ô hợp dấu vết f, vẫn giữ lại một phần bản đồ cũ */
  don(h, f, caO = false) { const G = h.G, W = []; let s = 0; for (let c = 0; c < this.n; c++) { if (!this.di[c] || (!caO && this.nhinO(c))) continue; const w = f(this.o(c)) * (G[c] + 0.004); if (w > 0) { W.push([c, w]); s += w; } } if (!s) return; const m = LAN.vet; for (let c = 0; c < this.n; c++) G[c] *= 1 - m; for (const [c, w] of W) G[c] += m * w / s; h.t = Math.max(h.t, this.tr.t - 1.5); h.vx = h.vz = 0; h.rongT = -1; }
  /** Máu mình tin là nó đang có */
  mauTin(h) { const l = Math.max(0, this.tr.t - h.t); return h.thay || !this.K.mau ? h.mau : Math.min(h.o.mauMax, h.mau + h.o.mauMax * (0.01 * l + (this.K.mau > 1 ? h.quaCay || 0 : 0))); }
  /** Vùng nghi rộng cỡ nào (đường kính, đv) */
  rong(h) { if (h.thay) return 0; if (h.rongT === this.tLan) return h.rongV; h.rongT = this.tLan; let s = 0; for (const g of h.G) s += g * g; return h.rongV = 2 * Math.sqrt(1 / Math.max(1e-6, s) / Math.PI); }
  /** Khả năng nó ở trong vòng tròn này */
  trong(h, x, z, r) { if (h.thay) return hyp(h.x - x, h.z - z) < r ? 1 : 0; let s = 0; for (let c = 0; c < this.n; c++) if (h.G[c] > 0) { const p = this.o(c); if (hyp(p.x - x, p.z - z) < r + 0.3) s += h.G[c]; } return s; }
  trongBui(i) { let s = 0; for (const h of this.hs.values()) if (!h.chet && !h.thay) { let q = 0; for (let c = 0; c < this.n; c++) if (this.bui[c] === i) q += h.G[c]; s = Math.max(s, q); } return s; }
  /** Vùng 3 × 3 ô đáng tới nhất với u: khả năng trừ quãng đường trừ nguy hiểm */
  vung(h, u, bo = null) {
    const { nx, nz } = this, G = h.G, lua = this.tr.lua; let r = null, x = -1e9; for (let z = 1; z < nz - 1; z++) for (let c = z * nx + 1, e = z * nx + nx - 1; c < e; c++) {
      if (G[c] < 1e-4 || !this.di[c]) continue; let s = 0; for (let j = -nx; j <= nx; j += nx) s += G[c + j - 1] + G[c + j] + G[c + j + 1]; const p = this.o(c); let q = s * VUNG.xs - kc(u, p) * VUNG.xa; if (lua !== null && hyp(p.x, p.z) > lua - 0.6) q -= VUNG.nguy; if (bo?.(p, c)) q -= 40; if (q > x) { x = q; r = { x: p.x, z: p.z, p: s, c }; } }
    return r || { ...this.o(this.cua(h.x, h.z)), p: 0, c: this.cua(h.x, h.z) };
  }
  /** Hết manh mối: chỗ lâu chưa ai nhìn, tiện đường, gần giữa sân */
  vungDo(h, u) {
    const { nx, nz, G, di } = { nx: this.nx, nz: this.nz, G: h.G, di: this.di }, t = this.tr.t, lua = this.tr.lua, D = DO_TIM; let r = null, x = -1e9;
    for (let z = 1; z < nz - 1; z++) for (let c = z * nx + 1 + (z & 1), e = z * nx + nx - 1; c < e; c += 2) { if (!di[c]) continue; const p = this.o(c); if (lua !== null && hyp(p.x, p.z) > lua - 0.8) continue; let s = 0; for (let j = -nx; j <= nx; j += nx) s += G[c + j - 1] + G[c + j] + G[c + j + 1]; const q = s * D.xs + Math.min(D.toiDa, t - this.lucO[c]) * D.moi - kc(u, p) * D.xa - hyp(p.x, p.z) * D.giua; if (q > x) { x = q; r = { x: p.x, z: p.z, p: s, c }; } }
    return r || this.vung(h, u);
  }
  /** Chỗ mình tin nó đang đứng */
  diem(h) { if (h.thay) return { x: h.x, z: h.z, p: 1 }; if (h.dT === this.tLan && h.dV) return h.dV; h.dT = this.tLan; const v = this.vung(h, { x: h.x, z: h.z }); return h.dV = v; }
  /** Bóng của địch đang khuất: máu, mana, trạng thái là số nhớ được, chỗ đứng là chỗ đoán */
  bong(ben) {
    const h = this.hs.get(ben), d = h.o, p = this.diem(h), sach = { an: true, x: p.x, z: p.z, x0: p.x, z0: p.z, vx: 0, vz: 0, g: h.g, mau: this.mauTin(h), mana: h.mana ?? 0, gay: null, bay: null, choang: 0, troi: 0, khoaMau: 0, tang: 0, vang: 0, hoaVang: 0, khien: [], cham: [], loRo: 0, hoi: h.hoiGia ??= new Proxy({}, { get: (_, k) => Math.max(0, (h.hoi[k] || 0) - this.tr.t) }) };
    return Object.assign(Object.create(d), sach);
  }
  /** Đếm chiêu chính địch còn sẵn theo giờ tự bấm */
  conChieu(h) { return ['s1', 's2', 's3', 's4'].filter(k => h.o.gt.chieu[k] && h.o.capC[k] > 0 && (h.hoi[k] || 0) <= this.tr.t).length; }
  conThoat(h) { return ['s1', 's2', 's3', 'p'].some(k => h.o.gt.chieu[k]?.luotDi && h.o.capC[k] > 0 && (h.hoi[k] || 0) <= this.tr.t + 0.4); }
  // ---------- đường đi ----------
  oN(x, z) { return kep(Math.floor((x - this.ox) * 2), 0, this.mx - 1) + kep(Math.floor((z - this.oz) * 2), 0, this.mz - 1) * this.mx; }
  pN(c) { return { x: this.ox + (c % this.mx + 0.5) / 2, z: this.oz + (Math.floor(c / this.mx) + 0.5) / 2 }; }
  /** Đi thẳng từ a tới b có vướng gì không. dat: đường ấy tốn thêm quá mức này thì coi như không thẳng được */
  thong(a, b, them = null, dat = 0.9) { const k = kc(a, b), n = Math.ceil(k / 0.4); for (let i = 1; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n, c = this.oN(x, z); if (this.L[c] && i < n) return false; if (this.G[c] + (them ? them(c) : 0) > dat && i > 1 && i < n) return false; } return true; }
  /** Tìm đường A* trên lưới nửa đv. them(c): phạt thêm của ô (bụi đáng ngờ). Trả về các điểm từ a tới b */
  duong(a, b, them = null) {
    if (this.thong(a, b, them)) return [{ x: b.x, z: b.z }]; const { mx, mz, L, G } = this, N = mx * mz, D = this.D ??= new Float32Array(N), V = this.V ??= new Int32Array(N), Q = [], s = this.oN(a.x, a.z), e = this.oN(b.x, b.z), ex = e % mx, ez = Math.floor(e / mx), lua = this.tr.lua; D.fill(1e9); V.fill(-1); D[s] = 0;
    const day = (c, f) => { let i = Q.length; Q.push([f, c]); while (i) { const p = (i - 1) >> 1; if (Q[p][0] <= Q[i][0]) break; [Q[p], Q[i]] = [Q[i], Q[p]]; i = p; } }, lay = () => { const r = Q[0], x = Q.pop(); if (Q.length) { Q[0] = x; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= Q.length) break; if (c + 1 < Q.length && Q[c + 1][0] < Q[c][0]) c++; if (Q[i][0] <= Q[c][0]) break; [Q[c], Q[i]] = [Q[i], Q[c]]; i = c; } } return r; };
    const h = c => { const x = Math.abs(c % mx - ex), z = Math.abs(Math.floor(c / mx) - ez); return Math.max(x, z) + 0.41 * Math.min(x, z); }; day(s, h(s)); let gan = s, gh = h(s), dem = 0;
    while (Q.length && dem++ < 5000) { const [f, c] = lay(), g = D[c]; if (f - h(c) > g + 1e-3) continue; const q = h(c); if (q < gh) { gh = q; gan = c; } if (c === e) break; const x = c % mx, z = Math.floor(c / mx); for (let k = 0; k < 8; k++) { const X = x + BUOC[k][0], Z = z + BUOC[k][1]; if (X < 0 || Z < 0 || X >= mx || Z >= mz) continue; const n = Z * mx + X; if ((L[n] && n !== e) || (k & 1 && (L[z * mx + X] || L[Z * mx + x]))) continue; let w = (k & 1 ? 1.41 : 1) * (1 + G[n] + (them ? them(n) : 0)); if (lua !== null) { const p = this.pN(n); if (hyp(p.x, p.z) > lua - 0.8) w += 8; } if (g + w < D[n] - 1e-4) { D[n] = g + w; V[n] = c; day(n, g + w + h(n)); } } }
    const r = []; for (let c = gan; c !== s && c >= 0; c = V[c]) r.push(this.pN(c)); r.reverse(); if (gan === e && r.length) r[r.length - 1] = { x: b.x, z: b.z }; return r.length ? r : [{ x: b.x, z: b.z }];
  }
  /** Điểm xa nhất trên đường mà từ u đi thẳng tới được */
  moc(u, D, them = null) { let i = 0, x = kc(u, D[0]); for (let j = 1; j < D.length && j < 24; j++) { const k = kc(u, D[j]); if (k < x - 0.05 && this.thong(u, D[j], null, 99)) { x = k; i = j; } } while (i < D.length - 1 && kc(u, D[i]) < 0.7) i++;      /* đi tiếp từ chỗ gần nhất trên đường, đừng quay về điểm đầu */ let r = D[i]; for (let j = i + 1; j < D.length && kc(u, D[j]) < 6; j++) if (this.thong(u, D[j], them, 0.6)) r = D[j]; return r; }
}
