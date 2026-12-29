// Nối một tướng trong luật đấu với mẫu 3D: chọn tư thế theo việc đang làm, vòng chân, sao choáng, vùng báo.
import { tamKeo } from '../sim/toan.js';
import { THREE, luoi, mucMau } from './toon.js';
import { noBuom } from './tiemmay.js';
import { anhVe } from './phepchung.js';
import { HoatHinh, layTuThe, lacDai } from './rig.js';
import { VE } from './tuong/index.js';
import { MA } from '../sim/tuong/index.js';
import { BAN, DICH, anhSao, ANH, thaHinh } from './hieuung.js';
import { lechGoc, goc, kc } from '../sim/sim.js';
import { LUAT } from '../sim/data.js';
import { vongLo, biThay } from '../sim/nguytrang.js';

/** Hình vùng trúng của một chiêu, dùng cho cả lúc gồng lẫn lúc giữ nút xem trước */
export const hinhVung = (C, r) => C.khiDai ? { kieu: 0, dai: C.khiDai, rong: C.khiRong * 2 } : C.xa ? { kieu: 2, dai: C.vungXa || 1.2, lech: C.xa } : C.huc ? { kieu: 0, dai: C.huc + r + 0.15, rong: C.rong * 2 } : C.goc ? { kieu: 1, dai: C.tam + r, goc: C.goc } : C.dai ? { kieu: 0, dai: C.dai, rong: Math.max(0.5, C.rong * 2) } : { kieu: 2, dai: C.tam ? C.tam + r : 0.9 };
/** Từ (x,z) đi theo hướng g thì bao xa tới mép sân, để vùng báo không tràn ra ngoài */
export const xaMep = (san, x, z, g) => { if (x > 100) { x -= 200 + 60 * Math.round((x - 200) / 60); san = COI5; } const s = Math.sin(g), c = Math.cos(g); return Math.max(0.3, Math.min(s ? (Math.sign(s) * san.w / 2 - x) / s : 99, c ? (Math.sign(c) * san.h / 2 - z) / c : 99)); };
const COI5 = { w: 10, h: 10 };                                                       // trong cõi riêng của Euclid
export const CO_TUONG = 0.86;     // tướng nhỏ lại cho vừa mắt, luật không đổi

/** Dấu Trợ Lực trên vũ khí: quầng đỏ, một hoặc hai vạch mực */
const veTroLuc = n => g => { const l = g.createRadialGradient(0, 0, 0.1, 0, 0, 1); l.addColorStop(0, 'rgba(255,90,60,.75)'); l.addColorStop(0.55, 'rgba(224,60,50,.3)'); l.addColorStop(1, 'rgba(224,60,50,0)'); g.fillStyle = l; g.fillRect(-1, -1, 2, 2); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.42; for (const [w, c] of [[0.27, '#14121f'], [0.15, '#ff5a44']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x + 0.16, -0.55); g.quadraticCurveTo(x - 0.02, -0.05, x - 0.14, 0.55); g.stroke(); } } }, vTL = new THREE.Vector3();
const XANH_BANG = new THREE.Color(0x58d4ff), K0 = g => g.c?.kieu, SAI = new Set();
const vM = new THREE.Matrix4(), mB = new THREE.Matrix4(), hopB = new THREE.Box3();
const MA_XANH = new THREE.Color(0x6fe89c);
const MAT_TAM = { hang: 'tuTin', cay: 'no', chun: 'nguy', chac: 'ngam', cung: 'gong', matBan: 'no' };                                         // nét mặt theo tâm trạng (maytinh.js)
const dangHoang = B => ({ ...B.dung, hong: [0, 0, 0], nguc: [-10, 0, 0], dau: [-16, 0, 0], vt: [-150, 0, 26], kt: [-34, 0, 0], vp: [-150, 0, -26], kp: [-34, 0, 0], kiem: undefined, kiem2: undefined, ik: [0, 0, 0] });
/** Đang nằm: gục hẳn, hoặc chờ Hồi Sinh của Hoa Sinh Mệnh */
const nam = u => u.guc || u.hsCho > 0;
/** Viền Ngụy Trang: vòng nét đứt bán kính r, địch bước vào trong là thấy; bên trong phủ một lớp rất mờ */
const vienNT = r => {
  const N = Math.max(10, Math.round(r * 9)), P = [], I = []; for (let i = 0; i < N; i++) for (let j = 0; j <= 4; j++) { const a = (i + j / 4 * 0.62) / N * 6.2832; for (const q of [r - 0.075, r]) P.push(Math.cos(a) * q, 0, Math.sin(a) * q); if (j < 4) { const b = (i * 5 + j) * 2; I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
  const v = new THREE.BufferGeometry(); v.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); v.setIndex(I); const m = (g, o) => { const x = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xb48cff, transparent: true, opacity: o, depthWrite: false, side: 2 })); x.renderOrder = 1; return x; }, nen = m(new THREE.CircleGeometry(r, 48), 0.09); nen.rotation.x = -Math.PI / 2;
  const g = new THREE.Group(); g.add(m(v, 0.95), nen); g.userData.r = r; return g;
};
const TIM = new THREE.Color(0xb48cff), DO_NT = new THREE.Color(0xff5a6a);
/** Một ngọn lửa nhỏ viền mực */
const veLuaT = g => { const R = 2; g.translate(-1, -1); const n = (k, mau) => { g.beginPath(); g.moveTo(R * 0.52, R * (0.95 - 0.86 * k)); g.bezierCurveTo(R * (0.5 + 0.16 * k), R * (0.95 - 0.52 * k), R * (0.5 + 0.42 * k), R * (0.95 - 0.45 * k), R * (0.5 + 0.32 * k), R * (0.95 - 0.16 * k)); g.bezierCurveTo(R * (0.5 + 0.2 * k), R * 0.97, R * (0.5 - 0.2 * k), R * 0.97, R * (0.5 - 0.33 * k), R * (0.95 - 0.18 * k)); g.bezierCurveTo(R * (0.5 - 0.42 * k), R * (0.95 - 0.44 * k), R * (0.5 - 0.1 * k), R * (0.95 - 0.5 * k), R * 0.52, R * (0.95 - 0.86 * k)); g.closePath(); g.fillStyle = mau; g.fill(); }; n(1, '#3a0f14'); n(0.9, '#ff5a1f'); n(0.64, '#ffb02e'); n(0.36, '#fff3b0'); };
/** Ba mắt xích khói buộc vào cổ chân, võng xuống rồi găm vào sàn */
const veXichK = g => { const R = 2; g.translate(-1, -1); g.lineCap = 'round'; for (const [day, mau] of [[0.14, '#17121f'], [0.085, '#8a78b8'], [0.03, '#d8ccf4']]) { g.lineWidth = R * day; g.strokeStyle = mau; [[0.2, 0.3, 0.7], [0.42, 0.55, 1.0], [0.66, 0.74, 0.65], [0.86, 0.86, 1.1]].forEach(([x, y, a], i) => { g.beginPath(); g.ellipse(R * x, R * y, R * 0.14, R * (i % 2 ? 0.045 : 0.085), a, 0, 7); g.stroke(); }); } };
export class TuongHinh {
  constructor(scene, he, u) {
    this.s = scene; this.he = he; this.V = VE[u.id]; this.m = this.m0 = this.V.dung(); this.CO = CO_TUONG * (u.co || 1); this.m0.cao *= this.CO; this.dangCu = null; this.goc = new THREE.Group(); this.goc.add(this.m.goc); this.goc.scale.setScalar(this.CO); scene.add(this.goc);
    const [bh, bm] = this.V.bong || ['canh', u.gt.mau]; this.bong = new THREE.Sprite(new THREE.SpriteMaterial({ map: ANH[bh], color: bm, transparent: true, depthWrite: false, opacity: 0 })); this.bong.renderOrder = 1; scene.add(this.bong);   // bóng kỵ sĩ hoặc đôi cánh sau lưng
    this.hh = new HoatHinh(this.m, this.m.bo); this.g = u.g; this.gt = u.g; this.chop = 0; this.phe = u.ben % 2 ? DICH : BAN; this.vb = null; this.thang = false; this.t = u.ben * 1.7; this.dau = 0; this.chopMat = 2 + u.ben; this.camXuc = 'thuong';
    const vong = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.68, 40), new THREE.MeshBasicMaterial({ color: this.phe, transparent: true, opacity: 0.9, depthWrite: false })); vong.rotation.x = -Math.PI / 2; vong.position.y = 0.025; vong.renderOrder = 1; vong.scale.setScalar(u.co || 1); this.vong = vong; scene.add(vong);
    const mui = new THREE.Mesh(new THREE.CircleGeometry(0.17, 3, Math.PI / 2), vong.material); mui.position.y = -0.8; mui.rotation.z = Math.PI; vong.add(mui); this.mui = mui;
    if (u.n?.dauSi) this.m.k.khien.visible = false; this.m.khiNhanh?.(u.n);
    this.vo = new THREE.Mesh(new THREE.SphereGeometry(1.02, 24, 16), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { mo: { value: 0 }, nut: { value: 0 } }, vertexShader: 'varying float f; varying vec3 q; void main(){ q = position; vec4 v = modelViewMatrix*vec4(position,1.); f = 1.-abs(dot(normalize(normalMatrix*normal), normalize(-v.xyz))); gl_Position = projectionMatrix*v; }', fragmentShader: `uniform float mo, nut; varying float f; varying vec3 q; vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
      void main(){ float a = smoothstep(.45,.95,f), k = 0.; if (nut > .04) { vec2 p = vec2(atan(q.x, q.z) * 1.75, q.y * 2.6 + 9.), i = floor(p), w = fract(p); float d1 = 9., d2 = 9.; vec2 c; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(x, y), o = h2(i + g), r = g + o - w; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; c = i + g; } else if (d < d2) d2 = d; }
        k = (1. - smoothstep(.02, .085, sqrt(d2) - sqrt(d1))) * step(h2(c + 3.).x, nut * 1.15) * smoothstep(.04, .3, nut); }
        gl_FragColor = vec4(mix(mix(vec3(.55,.8,1.), vec3(1.), step(.86,f)), vec3(1.), k), max(a*.75+.07, k*.95)*mo); }` })); this.vo.renderOrder = 7; this.vo.visible = false; scene.add(this.vo);   // vỏ khiên
    for (const k of this.V.somDang?.(u) || []) (this.kho ??= {})[k] = Object.assign(this.V.dang[k](), { moi: true });      // dạng nặng thì dựng sẵn từ lúc vào trận, khỏi khựng lúc biến hình
    this.sao = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: anhSao, transparent: true, depthWrite: false })); s.renderOrder = 9; s.visible = false; scene.add(s); return s; });
  }
  /** Đổi thân khi lên robot, hóa trứng…: mẫu có sẵn thì thay hẳn, không thì mẫu tự gắn thêm đồ */
  doiDang(u) {
    this.dangCu = u.dang; const f = this.V.dang?.[u.dang], m = f ? (this.kho ??= {})[u.dang] ??= Object.assign(f(), { moi: true }) : this.m0; if (m.moi) { m.moi = false; m.cao *= this.CO; }
    if (m !== this.m) { this.goc.remove(this.m.goc); this.goc.add(m.goc); const cu = this.hh; this.m = m; this.hh = new HoatHinh(m, m.bo); this.hh.dauX = cu.dauX; this.hh.dauY = cu.dauY; } this.m.khiDang?.(u.dang);
  }
  /** Luca cải trang: thay hẳn sang mẫu của nạn nhân, gắn nơ hồng để người xem phân biệt */
  doiNguoi(u) {
    this.nguoi ??= { [u.idGoc]: this.m0 }; this.idNay = u.id; this.V = VE[u.id]; const cu = this.hh; let m = this.nguoi[u.id];
    if (!m) { m = this.nguoi[u.id] = this.V.dung(); m.cao *= this.CO; const n = luoi(noBuom([0, 0, 0], 2, 0xff5a9a, 0xffe08a), m.chat); n.position.set(0.13, 0.53, 0.05); n.rotation.set(-0.2, 0, -0.25); m.k.dau.add(n); m.khiNhanh?.(u.n); }
    this.goc.remove(this.m.goc); this.goc.add(m.goc); this.m = this.m0 = m; this.kho = null; this.dangCu = null; this.moCu = undefined; this.hh = new HoatHinh(m, m.bo); this.hh.dauX = cu.dauX; this.hh.dauY = cu.dauY; this.khoaThang = null;
  }
  /** Tàng hình: 1 là thấy rõ. Mờ thì bỏ viền mực cho ra dáng bóng ma */
  /** Viền sáng của người đang tàng hình, chỉ phe mình thấy: xanh lơ, sắp bị lộ thì chớp đỏ */
  vienAn(bat, lo) {
    if (!bat && !this.anV) return; if (bat !== !!this.anV || (bat && this.anM !== this.m)) { this.vA ??= Object.assign(mucMau(0x8fe4ff), { transparent: true }); this.vA.uniforms.day = { value: 3 }; const M = this.anM && this.anM !== this.m ? [this.anM, this.m] : [this.m]; for (const m of M) m.goc.traverse(o => { if (!o.userData.laVien) return; if (bat && m === this.m) { o.userData.muc0 ??= o.material; o.material = this.vA; o.renderOrder = 3; o.visible = true; } else if (o.userData.muc0) { o.material = o.userData.muc0; o.userData.muc0 = null; o.renderOrder = 0; o.visible = (this.moCu ?? 1) > 0.95; } }); this.anV = bat; this.anM = bat ? this.m : null; }
    if (bat) this.vA.uniforms.mau.value.setHex(0x8fe4ff).lerp(DO_NT, lo ? 0.5 + 0.5 * Math.sin(this.t * 16) : 0);
  }
  /** Lửa Thiêu Đốt bám người, xích khói Kiệt Sức kéo chân */
  batLoi(u, x, z, dt) {
    const an = nam(u) || this.thang || !this.goc.visible || (this.moCu ?? 1) < 0.35, lua = !an && !!u.dots?.thieu, xich = !an && u.kiet > 0; if (!lua && !xich && !this.luaD?.visible && !this.xichD?.visible) return;
    const nhan = (hinh, ve, n) => { const G = new THREE.Group(); for (let i = 0; i < n; i++) { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: anhVe(hinh, ve, 128), transparent: true, depthWrite: false })); o.renderOrder = 6; G.add(o); } this.s.add(G); return G; };
    if (lua) this.luaD ??= nhan('luaThieu', veLuaT, 6); if (xich) this.xichD ??= nhan('xichKiet', veXichK, 2);
    if (this.luaD && (this.luaD.visible = lua)) { this.luaD.position.set(x, u.cao || 0, z); this.luaD.children.forEach((o, i) => { const p = (this.t * 1.5 + i / 6) % 1, a = i * 2.4 + this.t * 0.6, c = (0.62 - 0.32 * p) * (0.9 + 0.12 * Math.sin(this.t * 21 + i * 2)); o.position.set(Math.sin(a) * 0.36, 0.25 + p * this.m.cao * 0.75, Math.cos(a) * 0.3 + 0.18); o.scale.set(c * 0.8, c * 1.15, 1); o.material.opacity = Math.min(1, p * 6) * (1 - p) * 1.4; o.material.rotation = 0.18 * Math.sin(this.t * 9 + i); }); }
    if (this.xichD && (this.xichD.visible = xich)) { this.xichD.position.set(x, 0, z); this.xichD.children.forEach((o, i) => { const s = i ? -1 : 1, k = 0.05 * Math.sin(this.t * 5 + i * 2); o.position.set(s * 0.42, 0.24 + k * 0.5, 0.3); o.scale.set(s * (0.95 + k), 0.62, 1); o.material.opacity = 0.92; }); if ((this.xichN = (this.xichN || 0) + dt) > 0.16) { this.xichN = 0; this.he.hinh('khoi', 0x6a5a8c, x + (Math.random() - 0.5) * 0.9, 0.15, z + 0.2, 0.6, { song: 0.55, no: 1.5, mo: 0.5, thuong: true }); } }
  }
  mo(v) { if (Math.abs(v - (this.moCu ?? 1)) < 0.01) return; this.moCu = v; this.m.goc.traverse(o => { if (o.userData.laVien) o.visible = v > 0.95 || !!this.anV; else if (o.material && !o.userData.giuMo) { for (const m of Array.isArray(o.material) ? o.material : [o.material]) { m.userData.trong0 ??= m.transparent; m.transparent = v < 0.99 || m.userData.trong0; m.opacity = v; } o.castShadow &&= v > 0.5; if (v > 0.99 && o.userData.bong0) o.castShadow = true; else if (o.castShadow) o.userData.bong0 = true; } }); }
  bo() { for (const o of [this.goc, this.vo, this.vong, this.bong, ...this.sao, this.troL, this.ntV, this.luaD, this.xichD]) if (o) { this.s.remove(o); thaHinh(o); } this.vb?.tat(); }
  /** Hiệu ứng đi kèm dáng thắng: Valerius cắm kiếm nứt sàn, Elara có sao rơi quanh mình */
  hinhThang(u, a, b, x, z) {
    const qua = t => a < t && b >= t; if (this.V.thang) return this.V.thang(this.he, { u, a, b, x, z, qua, h: this });
    if (u.id === 'valerius') { if (qua(0.5)) this.he.no(x, 2.4, z, 0xffcf5a, 1.3); if (qua(1.25)) { this.he.nutSan(x, z, 2.2); this.he.bui(x, z, 7, { co: 0.6, toa: 1.2 }); this.he.vong(x, z, 1.8, this.m.mauChu || 0x5aa9ff, { song: 0.4 }); } }
    else if (Math.floor(a / 0.22) !== Math.floor(b / 0.22) && b > 0.6 && b < 5) { const g = Math.random() * 6.28, k = 0.6 + Math.random() * 1.2, X = x + Math.sin(g) * k, Z = z + Math.cos(g) * k; this.he.saoBang(X - 0.5, 3.2, Z, X, Z, 0.55, () => this.he.hinh('sao4', 0xffe08a, X, 0.2, Z, 0.7, { song: 0.35 })); }
  }
  /** Luật dời người trong một bước, hình thì trượt từ chỗ cũ (x0, z0) tới trong `giay` giây */
  luotMuot(x0, z0, x1, z1, giay = 0.11) { this.bu = { dx: x0 - x1, dz: z0 - z1, t: 0, giay }; }
  /** Đầu vũ khí theo trục +Z của một bàn tay (tọa độ bàn tay). Không cầm gì thì là lòng bàn tay */
  dauVK(j) {
    const tay = this.m.k[j]; if (tay.userData.nong) return tay.userData.nong; let z = 0, P = null; vM.copy(tay.matrixWorld).invert();
    tay.traverseVisible(o => { if (!o.isMesh || o.userData.laVien) return; const g = o.geometry; g.boundingBox || g.computeBoundingBox(); hopB.copy(g.boundingBox).applyMatrix4(mB.multiplyMatrices(vM, o.matrixWorld)); if (hopB.max.z > z) { z = hopB.max.z; P = [(hopB.min.x + hopB.max.x) / 2, (hopB.min.y + hopB.max.y) / 2, z]; } });
    return z > 0.2 ? P : [0, -0.09, 0.05];
  }
  /** Chỗ đạn bay ra: đầu vũ khí hoặc bàn tay đang vươn ra trước nhất */
  nong() {
    this.goc.updateMatrixWorld(true); const s = Math.sin(this.g), c = Math.cos(this.g); let tot = null, xa = -9;
    for (const j of ['tp', 'tt']) { const p = new THREE.Vector3(...this.dauVK(j)); this.m.k[j].localToWorld(p); const d = (p.x - this.x) * s + (p.z - this.z) * c; if (d > xa) { xa = d; tot = p; } }
    return xa > 0.15 && tot.y > 0.25 ? tot : null;
  }
  /** Đường đi thật của vũ khí trong đòn đánh thứ i, để vệt chém khớp với động tác: chém ngang, bổ dọc hay đâm thẳng */
  vetDanh(i) {
    const B = this.m.bo, K = B.danh[i] || B.danh[0], kho = this.khoVet ??= new Map(); if (kho.has(K)) return kho.get(K);
    const h = new HoatHinh(this.m, B), D = {}; for (const j of ['tp', 'tt']) D[j] = []; const g0 = this.goc.position.clone(), r0 = this.goc.rotation.clone(), G = this.m.goc, gr = G.rotation.clone(), gp = G.position.clone(); this.goc.position.set(0, 0, 0); this.goc.rotation.set(0, 0, 0); G.rotation.set(0, 0, 0); G.position.set(0, 0, 0);
    let M = null; for (const p of [0.62, 0.75, 0.88, 1, 1.12, 1.25, 1.35]) { const t = layTuThe(K, p); h.ap(t, 1); h.capNhat(0, t, { giuChan: true }); this.goc.updateMatrixWorld(true); M ??= { tp: this.dauVK('tp'), tt: this.dauVK('tt') }; for (const j in D) D[j].push(this.m.k[j].localToWorld(new THREE.Vector3(...M[j]))); }
    this.goc.position.copy(g0); this.goc.rotation.copy(r0); G.rotation.copy(gr); G.position.copy(gp);
    const dai = ds => ds.reduce((s, p, q) => q ? s + p.distanceTo(ds[q - 1]) : 0, 0), P = dai(D.tt) > dai(D.tp) * 1.15 ? D.tt : D.tp, kep = (x, a) => Math.max(-a, Math.min(a, x)), goc_ = P.map(p => Math.atan2(p.x, p.z)); for (let q = 1; q < goc_.length; q++) goc_[q] = goc_[q - 1] + lechGoc(goc_[q], goc_[q - 1]);
    const n = P.length - 1, bu = goc_[3] - lechGoc(goc_[3], 0), a0 = goc_[0] - bu, a1 = goc_[n] - bu, y = P[3].y, dy = P[n].y - P[0].y, nga = P.map(p => Math.atan2(p.y - 1.1, Math.hypot(p.x, p.z) * Math.sign(p.z || 1)));
    const r = Math.abs(a1 - a0) > 0.75 && Math.abs(dy) < 1.5 ? { kieu: 'chem', a0: kep(a0, 2), a1: kep(a1, 2), y, nghieng: kep(Math.asin(kep(dy / (1.6 * (Math.sin(kep(a1, 1.5)) - Math.sin(kep(a0, 1.5))) || 1), 0.6)), 0.6) } : Math.abs(nga[n] - nga[0]) > 0.8 ? { kieu: 'chem', a0: kep(nga[0], 1.9), a1: kep(nga[n], 1.4), y: 1, nghieng: 1.45 } : { kieu: 'dam', y, x: P[3].x };
    kho.set(K, r); return r;
  }
  /** Bị đánh lén: hoang giật lùi giơ tay, quay phắt lại, cuoi cười nhạt */
  giatMinh(kieu) { this.gm = { kieu, t: 0, dai: kieu === 'quay' ? 0.32 : 0.5 }; }
  /** a: tỉ lệ nội suy giữa hai bước; dt = 0 khi đang khựng đòn */
  capNhat(tran, u, a, dt) {
    if (u.id !== (this.idNay ??= u.id)) this.doiNguoi(u); if (u.dang !== this.dangCu && (u.dang || this.dangCu)) this.doiDang(u); let x = u.x0 + (u.x - u.x0) * a, z = u.z0 + (u.z - u.z0) * a; if (this.bu) { const b = this.bu, p = (b.t += dt) / b.giay; if (p >= 1) this.bu = null; else { x += b.dx * (1 - p) ** 2; z += b.dz * (1 - p) ** 2; } } const d = tran.dich(u), g = u.gay, B = this.m.bo, dong = u.nho.ngung > tran.t && u.choang > 0 && !u.bay; const tuongV = u.nho.vangA > tran.t && u.choang > 0 && !u.bay, dt0 = dt; if (dong || tuongV) dt = 0; this.xam = (this.xam || 0) + ((dong ? 0.92 : u.suy?.het > tran.t && !nam(u) ? 0.34 : 0) - (this.xam || 0)) * 0.25; if (this.m.chat.userData.xam) this.m.chat.userData.xam.value = this.xam; this.x = x; this.z = z; this.t += dt;
    // hướng mặt: rảnh tay mà gần địch thì luôn nhìn địch, chân tự bước ngang hoặc lùi
    let h = u.g0 + lechGoc(u.g, u.g0) * a;
    const ranh = !g && !u.bay && !u.bat && !u.choang && !nam(u) && d.mau > 0;
    if (ranh && !(d.tang > 0) && !(this.lung ??= tran.tuong.some(q => MA[q.id]?.lung)) && (this.m.luonNhin || kc(u, d) < 4)) h = goc(u, d);
    if (this.thang) h = 0;
    if (this.gm && ((this.gm.t += dt) > this.gm.dai || nam(u))) this.gm = null; const gm = this.gm; if (gm && ranh) h = goc(u, d);
    this.g += lechGoc(h, this.g) * (1 - Math.exp(-(g || gm?.kieu === 'quay' ? 40 : this.thang ? 5 : 15) * dt));
    this.goc.position.set(x, u.tung > 0 && !this.thang ? (0.6 + 0.7 * (u.tungLau || 0.75)) * Math.sin(Math.PI * Math.min(1, u.tung / (u.tungLau || 0.75))) : u.bat ? 1.5 * Math.sin(Math.PI * Math.min(1, u.bat.t / (u.bat.giay || LUAT.mayGiay))) * (u.bat.giay ? 1.7 : 1) : (this.caoV = (this.caoV || 0) + ((this.thang ? 0 : u.cao || 0) - (this.caoV || 0)) * (1 - Math.exp(-32 * dt))), z); this.goc.rotation.y = this.g; if (this.moc > 0) { this.moc -= dt; this.goc.position.y -= 2.3 * Math.max(0, this.moc / 0.7) ** 2; } this.m.uT = u;                             // xác trồi lên từ mộ
    this.m.nhip?.(u, dt, this, this.C);
    if (u.phong) { this.phong = (this.phong || 1) + (u.phong - (this.phong || 1)) * (1 - Math.exp(-7 * dt0)); this.cao0 ??= this.m.cao; this.m.cao = this.cao0 * this.phong; this.goc.scale.setScalar(this.CO * this.phong); this.vong.scale.setScalar((u.co || 1) * this.phong); }      // ăn càng nhiều càng to (Gorm)
    if (u.rot) {                                                                      // rớt đài: văng thêm ra ngoài, xoay, nhỏ dần rồi lóe ở đáy
      const r = this.tRot = (this.tRot || 0) + dt, o = this.goc; o.position.set(x + u.rot.dx * r * 2.6, 0.5 * r - 6.5 * r * r, z + u.rot.dz * r * 2.6); o.rotation.x = -r * 3; o.scale.setScalar(Math.max(0.01, this.CO * (1 - r * 0.42))); o.visible = r < 1.5;
      if (r >= 1.5 && !this.loe) { this.loe = true; this.he.hinh('sao4', 0xffffff, o.position.x, -9, o.position.z, 4, { song: 0.5, no: 1 }); }
    }
    const c = Math.cos(this.g), s = Math.sin(this.g), vt = u.vx * s + u.vz * c, vn = u.vx * c - u.vz * s;

    const rieng = B.chon?.(u, tran); let dich = rieng ? rieng[0] : u.nho.bam && B.tua ? B.tua : B.dung, nhanh = rieng?.[1] || 16, giu = !!rieng?.[2], ngoi = 0, keo = 0, coTen = false, lon = 0, quay = 0, ngamT = 0;
    if (u.rot || u.bat) { dich = B.bay; nhanh = 20; giu = true; }
    else if (nam(u)) { dich = B.guc; nhanh = 9; giu = true; }
    else if (this.thang) { const truoc = this.tThang || 0; this.tThang = truoc + dt; this.khoaThang ??= B.thangDong(); dich = this.tThang < 1.8 ? layTuThe(this.khoaThang, this.tThang) : B.thang; nhanh = this.tThang < 1.8 ? 26 : 6; giu = true; this.hinhThang(u, truoc, this.tThang, x, z); }
    else if (u.bay) { dich = B.bay; nhanh = 34; giu = true; }
    else if (u.choang > 0) { if (!rieng?.[2]) { dich = B.choang; nhanh = 13; } giu = true; }
    else if (u.hoangS) dich = this.dangHoang ??= dangHoang(B);      // hoảng sợ: giơ hai tay chạy
    else if (g) {
      nhanh = 45;
      if (g.ten === 'danh') { const p = g.t < g.tung ? g.t / g.tung : 1 + (g.t - g.tung) / (g.het - g.tung); dich = layTuThe(B.danh[g.dem], p); giu = p < 1.4; keo = p < 1 ? p * 0.6 : 0; coTen = p < 1; if (u.gt.danh.xa) ngamT = Math.min(1, Math.max(0, p < 1.2 ? (p - 0.3) / 0.3 : (1.6 - p) / 0.4)); }
      else {
        let p = 0; const C = g.c, K = C.kieu;
        if (K === 'khien') p = g.pha === 'gio' ? Math.min(1, g.t / C.gio) : g.pha === 'huc' ? 1 + Math.min(1, g.di / C.huc) : 2 + g.t / C.thu;
        else if (K === 'keo') { p = g.pha === 'tich' ? Math.min(1, g.t / C.tich) : 1 + g.t / C.thu; if (g.pha === 'tich') { keo = p; coTen = true; ngoi = p; } }
        else if (K === 'lien') p = g.pha === 'tung' ? Math.min(1, g.t / (C.tung + (C.so - 1) * C.nhip)) : 1 + g.t / C.thu;
        else if (K === 'nhay') p = g.pha === 'tung' ? 0 : g.pha === 'nhay' ? Math.min(1, g.t / C.bay) : 1 + g.t / C.thu;
        else if (K === 'hucLao') p = g.pha === 'tung' ? g.t / C.tung : g.pha === 'lao' ? 1 + 0.5 * Math.min(1, g.di / C.dai) : 1.5 + 0.5 * g.t / C.thu;
        else if (this.V.tien?.[K]) p = this.V.tien[K](g, C);
        else p = g.pha === 'tung' ? g.t / C.tung : g.pha === 'tich' ? Math.min(1, g.t / C.tich) : g.pha === 'lao' ? 1 + 0.5 * Math.min(1, (g.di || 0) / (C.dai || C.xa || 5)) : g.pha === 'thu' ? (g.di ? 1.5 + 0.5 * Math.min(1, g.t / C.thu) : 1 + Math.min(1, g.t / C.thu)) : 1.2;
        if (!Number.isFinite(p)) { if (!SAI.has(K)) { SAI.add(K); console.warn('tiến độ hỏng ở chiêu ' + K + ' pha ' + g.pha); } p = 1.2; }        // một số hỏng ở đây là cả người biến mất tới hết trận
        if (g.pha === 'tung' && (K === 'non' || K === 'lien' || K === 'thantien')) { keo = K === 'non' ? p * 0.6 : K === 'lien' ? 0.55 : p; coTen = true; }
        const LN = B.lonN?.[K]; if (LN && g.pha === LN[0]) lon = Math.min(1, g.t / LN[1]) * (Math.cos(lechGoc(g.h ?? this.g, this.g)) > -0.3 ? -1 : 1);                                                  // lộn nhào về phía đang lướt: tới thì lộn xuôi, lui thì lộn ngược
        if (C.dai && C.tocDan) ngamT = Math.min(1, Math.max(0, p < 1.2 ? (p - 0.3) / 0.3 : (1.6 - p) / 0.4)); if (K === 'nhay' && g.pha === 'nhay') lon = p; if (K === 'xoay') quay = Math.min(1, g.pha === 'tung' ? p * 0.3 : 0.3 + (p - 1) * 0.75);
        dich = K === 'hucLao' ? (g.ten === 's1' ? layTuThe(B.s3, p < 1 ? 0.75 + p * 0.25 : p < 1.5 ? 1 + (p - 1) * 2 : 2 + (p - 1.5) * 2) : layTuThe(B.s2, p)) : K === 'diaChan' ? layTuThe(B.s3, p < 1 ? 0.2 + p * 0.8 : p + 0.15) : layTuThe(B[K] || B[g.ten] || [[0, B.dung]], p); const di = Math.hypot(u.vx, u.vz) > 0.3; giu = !((g.pha === 'gio' || g.pha === 'tich' || K === 'xoay' || C.di) && di); if (!di) ngoi = 0; else ngoi = Math.max(ngoi, K === 'khien' ? 0.7 : ngoi);
      }
    }
    // lộ ý định 0,28 giây trước khi làm (chỉ là dáng, không làm chậm đòn): nhát thì ngoái lại rồi chạy, máu chiến thì cúi người lấy đà, hay rình thì khom xuống
    const vc = u.tc && !g ? tran.tri?.[u.phe]?.nguoi.get(u.ben)?.viec : null; if (vc !== this.vcu) { this.vcu = vc; const N = u.tc?.n; this.y0 = !N ? null : vc === 'rut' && N.gan <= 4 ? { k: 'ngoai', t: 0 } : (vc === 'danh' || vc === 'truy') && Math.max(N.gan, N.lieu) >= 8 ? { k: 'da', t: 0 } : vc === 'rinh' && N.rinh >= 7 ? { k: 'khom', t: 0 } : null; }
    const yd = this.y0; if (yd && (yd.t += dt) > 0.28 && yd.k !== 'khom') this.y0 = null; if (yd?.k === 'khom' && !g) ngoi = Math.max(ngoi, 0.75); this.ngaY = (this.ngaY || 0) + ((nam(u) || g ? 0 : gm ? { hoang: -0.3, quay: 0.2, cuoi: -0.12 }[gm.kieu] : yd?.k === 'da' ? 0.3 : yd?.k === 'khom' ? 0.16 : 0) - (this.ngaY || 0)) * (1 - Math.exp(-16 * dt)); if (gm?.kieu === 'hoang' && !g && !giu) { dich = this.dangHoang ??= dangHoang(B); nhanh = 30; }
    // múa: chiêu nào khai trong BO.quay thì xoay trọn một vòng, có bị nối sang chiêu khác cũng xoay cho hết
    { const Q = g && (g !== this.quayG || (g.mua && !this.quayM)) && B.quay?.[g.mua || K0(g)]; if (g !== this.quayG) this.quayM = false; if (Q) { this.quayG = g; this.quayM = !!g.mua; this.quayT = 0.0001; this.quayL = Q[0] || Q; this.quayN = Q[1] || 1; } if (this.quayT) { this.quayT += dt / this.quayL; if (this.quayT >= 1) this.quayT = 0; else if (!nam(u) && !u.bay && !(u.choang > 0)) quay = this.quayT * this.quayT * (3 - 2 * this.quayT) * this.quayN; } }
    // mặt: chọn cảm xúc, nhìn theo địch, chớp mắt; đầu hơi ngước và nghiêng về phía người xem
    this.dau = Math.max(0, this.dau - dt); const p0 = u.mau / u.mauMax, no = u.no > 0;
    this.camXuc = dong || tuongV ? this.camXuc : u.rot ? 'hoang' : nam(u) ? 'guc' : this.thang ? B.thangMat.find(m => (this.tThang || 0) < m[0])[1] : u.bay ? 'hoang' : u.choang > 0 ? 'choang' : u.hoangS ? 'hoang' : gm ? gm.kieu === 'hoang' ? 'hoang' : gm.kieu === 'cuoi' ? 'tuTin' : 'quyet' : this.dau > 0 ? 'dau' : u.matLai || u.khach ? 'no3' : no ? 'no' : g && g.ten !== 'danh' && (g.pha !== 'thu' || g.t < 0.2) ? (B.matChieu?.[K0(g)] || B.matChieu?.[g.ten] || ['gong', 'thet'])[['tung', 'gio', 'tich'].includes(g.pha) ? 0 : 1] : d.guc || this.tuTin > tran.t ? 'tuTin' : MAT_TAM[u.tc?.tam?.k] || p0 < 0.25 ? MAT_TAM[u.tc?.tam?.k] || 'nguy' : u.suy?.tu && u.suy.het > tran.t ? 'met' : g ? B.matNen || 'quyet' : p0 < 0.6 ? 'met' : kc(u, d) < 7 ? B.matNen || 'quyet' : B.matXa || 'thuong';       // matNen: nét mặt thường trực của tướng (Alice, Joker lúc nào cũng cười mỉm)
    const ve0 = lechGoc(0, this.g), dY = nam(u) || this.thang ? 0 : Math.abs(ve0) > 2.5 ? 0 : this.y0?.k === 'ngoai' && kc(u, d) < 9 && (!this.sw || this.sw.thayU(d)) ? Math.max(-75, Math.min(75, lechGoc(goc(u, d), this.g) * 57.3)) : Math.max(-20, Math.min(20, ve0 * 15)); if (dt) { const q = 1 - Math.exp(-8 * dt); this.hh.dauY += (dY - this.hh.dauY) * q; this.hh.dauX += ((nam(u) ? 0 : -11) - this.hh.dauX) * q; }
    this.chopMat -= dt; if (this.chopMat < -0.11) this.chopMat = 1.8 + (this.t * 7.3 % 1) * 3;
    const ld = lechGoc(goc(u, d), this.g) - this.hh.dauY * Math.PI / 180; this.m.mat(this.camXuc, { nhin: this.camXuc === 'choang' ? { x: this.t * 2 % 2, y: 0 } : this.thang ? { x: 0, y: 0 } : { x: Math.max(-1, Math.min(1, Math.sin(ld) * 1.5)), y: 0.2 }, chop: this.chopMat < 0 });
    // lộn ngược quanh hông, hoặc xoay một vòng
    { const a = -lon * Math.PI * 2, H = 0.9, o = this.m.goc; o.rotation.set(a + (this.thang ? 0 : this.ngaY || 0), -quay * Math.PI * 2, 0); const l = Math.abs(lon); o.position.set(0, H - H * Math.cos(a) + 4 * l * (1 - l) * 0.75, -H * Math.sin(a)); }
    this.hh.capNhat(dt, dich, { nhanh, vt, vn, giuChan: giu, t: this.t, ngoi, ngam: ngamT });
    const xoay = dt ? lechGoc(this.g, this.gt) / dt : 0; this.gt = this.g;
    const bx = u.bay ? u.bay.dx * 9 : u.vx, bz = u.bay ? u.bay.dz * 9 : u.vz;
    if (dt) for (const dd of this.m.dai) lacDai(dd, dt, nam(u) ? 0 : bx * s + bz * c, bx * c - bz * s, Math.max(-12, Math.min(12, xoay)), this.t);
    this.m.capNhatDay?.(keo, coTen, g?.ten && !coTen && g.t < 0.5 ? Math.sin(this.t * 90) * 0.025 : 0);
    if (this.m.kyHieu) { const p = g?.pha === 'gio' ? g.t / g.c.gio : 0, n = Math.floor(p * 3 + 0.001) / 3; this.m.kyHieu.color.setHex(p ? 0xffffff : 0xeaf4ff); this.m.kyHieu.emissive.setRGB(0.25 * n, 0.55 * n, 1 * n); }
    this.chop = Math.max(0, this.chop - (dong || tuongV ? 1 / 60 : dt) * 9); const V = u.khoaMau > 0 ? 1 : u.hoaVang > 0 || tuongV ? 1.7 : 0, nhay = 0.5 + 0.5 * Math.sin(this.t * 9); this.vang = (this.vang || 0) + (V - (this.vang || 0)) * (1 - Math.exp(-10 * dt0)); const e = this.chop * 0.7, w = this.vang;
    this.m.chat.emissive.setRGB(e + w * (0.36 + 0.1 * nhay), e + w * (0.23 + 0.07 * nhay), e); this.m.chat.color.setRGB(1 + w * 0.15, 1 - w * 0.06, 1 - w * 0.5); this.m.nhuom?.(u, this.m.chat); { const b = u.nho.tenBang, n = b?.het > tran.t ? b.n : 0; this.lanhMau = (this.lanhMau || 0) + (n * 0.09 - (this.lanhMau || 0)) * (1 - Math.exp(-8 * dt0)); if (this.lanhMau > 0.01) this.m.chat.color.lerp(XANH_BANG, this.lanhMau); } if ((u.khach || u.tanHon) && !nam(u)) { this.m.chat.color.lerp(MA_XANH, u.khach ? 0.62 : 0.4); this.m.chat.emissive.g += 0.13 + 0.06 * nhay; this.m.chat.emissive.b += 0.05; if (dt && Math.random() < 0.14) this.he.vun(x + Math.random() - 0.5, 0.5 + Math.random(), z + Math.random() - 0.5, 1, [0x5fd08a, 0xc4ffd8], { toa: 0.2, len: 1.4, co: 0.06, song: 0.7, dep: 0 }); }          // giáp phủ vàng; Nô Lệ, Tử Ảnh, Tàn Hồn nhuộm xanh ma
    const s4 = this.V.bong && g?.ten === 's4' && g.pha === 'tung' ? Math.min(1, g.t / g.c.tung) : 0, kn = this.V.bong?.[0] === 'kySi', mo = !this.V.bong ? 0 : kn ? Math.max(s4 * 0.5, (u.khoaMau > 0 ? w : 0) * (0.5 + 0.12 * nhay)) : Math.max(s4 * 0.9, u.no > 0 && !u.choang ? Math.min(1, u.no) * 0.7 : 0);
    this.bongMo = (this.bongMo || 0) + ((nam(u) ? 0 : mo) - (this.bongMo || 0)) * (1 - Math.exp(-14 * dt)); this.bong.visible = this.bongMo > 0.02; this.bong.material.opacity = this.bongMo; const cb = kn ? 3.5 : 2.2 + s4 * 1.1; this.bong.scale.set(cb, cb, 1); this.bong.position.set(x - (kn ? 0 : s * 0.4), kn ? 2.05 : 1.35, z - (kn ? 0.75 : 0.35));

    if (u.kPhep?.length || this.voP) {                                                     // Khiên Phép: vỏ lục giác mỏng, hai lớp thì hai vỏ
      if (!this.voP) { this.voP = new THREE.Group(); for (const r of [0.86, 0.98]) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(r, 1)), new THREE.LineBasicMaterial({ color: 0xbdf5ff, transparent: true, opacity: 0.42 })); e.scale.y = 1.15; this.voP.add(e); } this.voP.position.y = 0.95; this.m.goc.add(this.voP); }
      const n = nam(u) ? 0 : u.kPhep?.length || 0; this.voP.visible = n > 0; this.voP.children[1].visible = n > 1; this.voP.children[0].rotation.y += dt * 0.6; this.voP.children[1].rotation.y -= dt * 0.8;
    }
    const kh = nam(u) ? 0 : u.khien.reduce((q, k) => q + k.v, 0); this.voMo = (this.voMo || 0) + ((kh > 1 ? 1 : 0) - (this.voMo || 0)) * (1 - Math.exp(-14 * dt)); this.vo.visible = this.voMo > 0.03; this.vo.material.uniforms.mo.value = this.voMo; { this.khTop = kh > 1 ? Math.max(this.khTop || 0, kh) : this.vo.visible ? this.khTop : 0; const N = this.vo.material.uniforms.nut, c = this.khTop ? 1 - kh / this.khTop : 0; N.value = kh > 1 ? c : Math.max(N.value, c); if (!this.vo.visible) N.value = 0; } this.vo.position.set(x, 0.9, z);
    this.vong.position.set(x, 0.025, z); this.vong.rotation.z = this.g; this.vong.visible = !nam(u) && (!(u.vang > 0) || u.hienV); const nh = this.nhinPhe ?? null, tranTa = nh !== null && u.phe !== nh, thay = tranTa && tran.doi2 ? tran.dichs(u).some(q => tran.thayMo(q, u)) : tran.thayMo(d, u), bui = !!tran.san.bui && !thay && (tranTa || nh === null) && !!tran.trongBui(u), sg = this.sg = !!this.sw && !this.sw.thayU(u), an = sg || u.tang > 0 || bui || (d.toiMat?.t > 0 && !thay); this.sgMo = tran.t < 0.1 ? +!sg : Math.max(0, Math.min(1, (this.sgMo ?? 1) + (sg ? -7 : 9) * (dt0 || dt)));       // sương che: mờ hẳn trong 0,15 giây
    const che = an && !(u.tang > 0) && !bui; this.mo(sg || (this.sgMo < 1 && !an) ? this.sgMo : !an || (che && u.phe === nh) ? 1 : che && nh === null ? 0.62 : u.phe === nh ? 0.4 : thay ? 0.3 : bui && (nh === null || this.xemMay) ? 0.45 : nh === null || this.xemMay ? 0.13 : 0); this.goc.visible = !(u.vang > 0 && !u.hienV && !this.m.hienKhiVang) && !u.hopKin && !u.anHinh && !(u.khach && nam(u)) && (this.goc.visible || !u.rot) && !(an && this.moCu === 0 && (sg || !this.m.loTia)); if (sg || (an && this.moCu === 0)) this.vong.visible = false;
    { const r = nam(u) || this.thang || (nh !== null && u.phe !== nh) ? 0 : vongLo(u); if (r && this.ntV?.userData.r !== r) { if (this.ntV) { this.s.remove(this.ntV); thaHinh(this.ntV); } this.s.add(this.ntV = vienNT(r)); this.ntM = 0; } if (this.ntV) { const k = this.ntM = Math.max(0, Math.min(1, this.ntM + (r ? 5 : -6) * dt)), V = this.ntV; V.visible = k > 0.02; if (V.visible) { V.position.set(x, 0.045, z); V.rotation.y += dt * 0.35; V.scale.setScalar(0.8 + 0.2 * k); const lo = r && biThay(tran, u), [vi, nen] = V.children; vi.material.color.lerp(lo ? DO_NT : TIM, Math.min(1, dt * 12)); nen.material.color.copy(vi.material.color); vi.material.opacity = k * (lo ? 0.8 + 0.2 * Math.sin(this.t * 14) : 0.9); nen.material.opacity = k * (lo ? 0.16 : 0.09); } } }          // viền Ngụy Trang, chỉ phe mình thấy; đang bị thấy thì đỏ
    const ch = u.choang > 0 && !u.bay && !nam(u) && !dong && !tuongV;
    { const bat = u.tang > 0 && !nam(u) && !this.thang && !sg && (nh === null || u.phe === nh); this.vienAn(bat, bat && (u.tang < 0.9 || biThay(tran, u) || (r => r > 0 && tran.dichs(u).some(q => kc(u, q) < r + 1.3))(vongLo(u)))); this.batLoi(u, x, z, dt); }
    { const m = u.troLucs && !nam(u) && !this.thang && this.goc.visible && (this.moCu ?? 1) > 0.5 ? tran.troLucCua(u) : 0; if (m > 0 || this.troL?.visible) { const S = this.troL ??= (o => { o.renderOrder = 8; this.s.add(o); return o; })(new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false }))), n = m >= 0.12 ? 2 : 1; S.visible = m > 0; if (m > 0) { const v = this.m.khoiVuKhi || this.m.k.tp; S.material.map = anhVe('troLuc' + n, veTroLuc(n), 128); v.getWorldPosition(vTL); S.position.set(vTL.x, vTL.y + 0.12, vTL.z + 0.1); const c = 0.72 + 0.07 * Math.sin(this.t * 7); S.scale.set(c, c, 1); } } }
    this.sao.forEach((o, i) => { o.visible = ch; if (ch) { const w = this.t * 4.5 + i * 2.094; o.position.set(x + Math.cos(w) * 0.42 + Math.sin(this.g) * 0.25, this.m.cao + 0.12 + Math.sin(w * 2) * 0.05, z + Math.sin(w) * 0.42 + Math.cos(this.g) * 0.25); const k = 0.27 + 0.06 * Math.sin(w); o.scale.set(k, k, 1); } });

    // vùng báo sống đúng bằng thời gian gồng
    const can = g && !this.sg && !(g.c?.haiKieu && g.t < g.c.tich) && (g.pha === 'gio' || g.pha === 'tich' || (g.pha === 'tung' && (g.c?.kieu === 'thantien' || g.c?.ne || (g.c?.tung >= 0.3 && !g.c.tuThan && (g.c.dai || g.c.goc) && !this.V.koBao)))) ? g : null;
    if (this.vb && this.vbG !== can) { this.vb.tat(); this.vb = null; this.vb2?.tat(); this.vb2 = null; }
    if (can && !this.vb) { this.vbG = can; this.vb = this.he.vungBao({ ...hinhVung(can.c, u.r), mau: this.phe }); if (can.c.vungBan) this.vb2 = this.he.vungBao({ kieu: 2, dai: can.c.vungBan, mau: 0xffd880 }); }
    const L = can && hinhVung(can.c, u.r).lech ? can.xa || 0 : 0; this.vb?.dat(x + Math.sin(this.g) * L, z + Math.cos(this.g) * L, this.g, can ? Math.min(1, can.t / (can.c.gio || can.c.tich || can.c.tung)) : 1, can && hinhVung(can.c, u.r).kieu === 2 ? hinhVung(can.c, u.r).dai : Math.min(can ? can.c.daiDau ? tamKeo(can.c, can.t) : hinhVung(can.c, u.r).dai : 1, xaMep(tran.san, x, z, this.g))); this.vb2?.dat(x + Math.sin(this.g) * L, z + Math.cos(this.g) * L, this.g, 0);
  }
}
