// Nối một tướng trong luật đấu với mẫu 3D: chọn tư thế theo việc đang làm, vòng chân, sao choáng, vùng báo.
import { THREE, luoi } from './toon.js';
import { noBuom } from './tiemmay.js';
import { anhVe } from './phepchung.js';
import { HoatHinh, layTuThe, lacDai } from './rig.js';
import { VE } from './tuong/index.js';
import { MA } from '../sim/tuong/index.js';
import { BAN, DICH, anhSao, ANH, thaHinh } from './hieuung.js';
import { lechGoc, goc, kc } from '../sim/sim.js';
import { LUAT } from '../sim/data.js';

/** Hình vùng trúng của một chiêu, dùng cho cả lúc gồng lẫn lúc giữ nút xem trước */
export const hinhVung = (C, r) => C.khiDai ? { kieu: 0, dai: C.khiDai, rong: C.khiRong * 2 } : C.xa ? { kieu: 2, dai: C.vungXa || 1.2, lech: C.xa } : C.huc ? { kieu: 0, dai: C.huc + r + 0.15, rong: C.rong * 2 } : C.goc ? { kieu: 1, dai: C.tam + r, goc: C.goc } : C.dai ? { kieu: 0, dai: C.dai, rong: Math.max(0.5, C.rong * 2) } : { kieu: 2, dai: C.tam ? C.tam + r : 0.9 };
/** Từ (x,z) đi theo hướng g thì bao xa tới mép sân, để vùng báo không tràn ra ngoài */
export const xaMep = (san, x, z, g) => { const s = Math.sin(g), c = Math.cos(g); return Math.max(0.3, Math.min(s ? (Math.sign(s) * san.w / 2 - x) / s : 99, c ? (Math.sign(c) * san.h / 2 - z) / c : 99)); };
export const CO_TUONG = 0.86;     // tướng nhỏ lại cho vừa mắt, luật không đổi

/** Dấu Trợ Lực trên vũ khí: quầng đỏ, một hoặc hai vạch mực */
const veTroLuc = n => g => { const l = g.createRadialGradient(0, 0, 0.1, 0, 0, 1); l.addColorStop(0, 'rgba(255,90,60,.75)'); l.addColorStop(0.55, 'rgba(224,60,50,.3)'); l.addColorStop(1, 'rgba(224,60,50,0)'); g.fillStyle = l; g.fillRect(-1, -1, 2, 2); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.42; for (const [w, c] of [[0.27, '#14121f'], [0.15, '#ff5a44']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x + 0.16, -0.55); g.quadraticCurveTo(x - 0.02, -0.05, x - 0.14, 0.55); g.stroke(); } } }, vTL = new THREE.Vector3();
const XANH_BANG = new THREE.Color(0x58d4ff), K0 = g => g.c?.kieu, SAI = new Set();
export class TuongHinh {
  constructor(scene, he, u) {
    this.s = scene; this.he = he; this.V = VE[u.id]; this.m = this.m0 = this.V.dung(); this.CO = CO_TUONG * (u.co || 1); this.m0.cao *= this.CO; this.dangCu = null; this.goc = new THREE.Group(); this.goc.add(this.m.goc); this.goc.scale.setScalar(this.CO); scene.add(this.goc);
    const [bh, bm] = this.V.bong || ['canh', u.gt.mau]; this.bong = new THREE.Sprite(new THREE.SpriteMaterial({ map: ANH[bh], color: bm, transparent: true, depthWrite: false, opacity: 0 })); this.bong.renderOrder = 1; scene.add(this.bong);   // bóng kỵ sĩ hoặc đôi cánh sau lưng
    this.hh = new HoatHinh(this.m, this.m.bo); this.g = u.g; this.gt = u.g; this.chop = 0; this.phe = u.ben % 2 ? DICH : BAN; this.vb = null; this.thang = false; this.t = u.ben * 1.7; this.dau = 0; this.chopMat = 2 + u.ben; this.camXuc = 'thuong';
    const vong = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.68, 40), new THREE.MeshBasicMaterial({ color: this.phe, transparent: true, opacity: 0.9, depthWrite: false })); vong.rotation.x = -Math.PI / 2; vong.position.y = 0.025; vong.renderOrder = 1; vong.scale.setScalar(u.co || 1); this.vong = vong; scene.add(vong);
    const mui = new THREE.Mesh(new THREE.CircleGeometry(0.17, 3, Math.PI / 2), vong.material); mui.position.y = -0.8; mui.rotation.z = Math.PI; vong.add(mui); this.mui = mui;
    if (u.n?.dauSi) this.m.k.khien.visible = false; this.m.khiNhanh?.(u.n);
    this.vo = new THREE.Mesh(new THREE.SphereGeometry(1.02, 24, 16), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { mo: { value: 0 } }, vertexShader: 'varying float f; void main(){ vec4 v = modelViewMatrix*vec4(position,1.); f = 1.-abs(dot(normalize(normalMatrix*normal), normalize(-v.xyz))); gl_Position = projectionMatrix*v; }', fragmentShader: 'uniform float mo; varying float f; void main(){ float a = smoothstep(.45,.95,f); gl_FragColor = vec4(mix(vec3(.55,.8,1.),vec3(1.),step(.86,f)), (a*.75+.07)*mo); }' })); this.vo.renderOrder = 7; this.vo.visible = false; scene.add(this.vo);   // vỏ khiên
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
  mo(v) { if (Math.abs(v - (this.moCu ?? 1)) < 0.01) return; this.moCu = v; this.m.goc.traverse(o => { if (o.userData.laVien) o.visible = v > 0.95; else if (o.material && !o.userData.giuMo) { o.material.userData.trong0 ??= o.material.transparent; o.material.transparent = v < 0.99 || o.material.userData.trong0; o.material.opacity = v; o.castShadow &&= v > 0.5; if (v > 0.99 && o.userData.bong0) o.castShadow = true; else if (o.castShadow) o.userData.bong0 = true; } }); }
  bo() { for (const o of [this.goc, this.vo, this.vong, this.bong, ...this.sao, this.troL]) if (o) { this.s.remove(o); thaHinh(o); } this.vb?.tat(); }
  /** Hiệu ứng đi kèm dáng thắng: Valerius cắm kiếm nứt sàn, Elara có sao rơi quanh mình */
  hinhThang(u, a, b, x, z) {
    const qua = t => a < t && b >= t; if (this.V.thang) return this.V.thang(this.he, { u, a, b, x, z, qua, h: this });
    if (u.id === 'valerius') { if (qua(0.5)) this.he.no(x, 2.4, z, 0xffcf5a, 1.3); if (qua(1.25)) { this.he.nutSan(x, z, 2.2); this.he.bui(x, z, 7, { co: 0.6, toa: 1.2 }); this.he.vong(x, z, 1.8, this.m.mauChu || 0x5aa9ff, { song: 0.4 }); } }
    else if (Math.floor(a / 0.22) !== Math.floor(b / 0.22) && b > 0.6 && b < 5) { const g = Math.random() * 6.28, k = 0.6 + Math.random() * 1.2, X = x + Math.sin(g) * k, Z = z + Math.cos(g) * k; this.he.saoBang(X - 0.5, 3.2, Z, X, Z, 0.55, () => this.he.hinh('sao4', 0xffe08a, X, 0.2, Z, 0.7, { song: 0.35 })); }
  }
  /** Luật dời người trong một bước, hình thì trượt từ chỗ cũ (x0, z0) tới trong `giay` giây */
  luotMuot(x0, z0, x1, z1, giay = 0.11) { this.bu = { dx: x0 - x1, dz: z0 - z1, t: 0, giay }; }
  /** a: tỉ lệ nội suy giữa hai bước; dt = 0 khi đang khựng đòn */
  capNhat(tran, u, a, dt) {
    if (u.id !== (this.idNay ??= u.id)) this.doiNguoi(u); if (u.dang !== this.dangCu && (u.dang || this.dangCu)) this.doiDang(u); let x = u.x0 + (u.x - u.x0) * a, z = u.z0 + (u.z - u.z0) * a; if (this.bu) { const b = this.bu, p = (b.t += dt) / b.giay; if (p >= 1) this.bu = null; else { x += b.dx * (1 - p) ** 2; z += b.dz * (1 - p) ** 2; } } const d = tran.dich(u), g = u.gay, B = this.m.bo, dong = u.nho.ngung > tran.t && u.choang > 0 && !u.bay; const tuongV = u.nho.vangA > tran.t && u.choang > 0 && !u.bay, dt0 = dt; if (dong || tuongV) dt = 0; this.xam = (this.xam || 0) + ((dong ? 0.92 : u.suy?.het > tran.t && !u.guc ? 0.34 : 0) - (this.xam || 0)) * 0.25; if (this.m.chat.userData.xam) this.m.chat.userData.xam.value = this.xam; this.x = x; this.z = z; this.t += dt;
    // hướng mặt: rảnh tay mà gần địch thì luôn nhìn địch, chân tự bước ngang hoặc lùi
    let h = u.g0 + lechGoc(u.g, u.g0) * a;
    const ranh = !g && !u.bay && !u.bat && !u.choang && !u.guc && d.mau > 0;
    if (ranh && !(d.tang > 0) && !(this.lung ??= tran.tuong.some(q => MA[q.id]?.lung)) && (this.m.luonNhin || kc(u, d) < 4)) h = goc(u, d);
    if (this.thang) h = 0;
    this.g += lechGoc(h, this.g) * (1 - Math.exp(-(g ? 40 : this.thang ? 5 : 15) * dt));
    this.goc.position.set(x, u.tung > 0 && !this.thang ? (0.6 + 0.7 * (u.tungLau || 0.75)) * Math.sin(Math.PI * Math.min(1, u.tung / (u.tungLau || 0.75))) : u.bat ? 1.5 * Math.sin(Math.PI * Math.min(1, u.bat.t / LUAT.mayGiay)) : (this.caoV = (this.caoV || 0) + ((this.thang ? 0 : u.cao || 0) - (this.caoV || 0)) * (1 - Math.exp(-32 * dt))), z); this.goc.rotation.y = this.g; this.m.uT = u; this.m.nhip?.(u, dt, this, this.C);
    if (u.phong) { this.phong = (this.phong || 1) + (u.phong - (this.phong || 1)) * (1 - Math.exp(-7 * dt0)); this.cao0 ??= this.m.cao; this.m.cao = this.cao0 * this.phong; this.goc.scale.setScalar(this.CO * this.phong); this.vong.scale.setScalar((u.co || 1) * this.phong); }      // ăn càng nhiều càng to (Gorm)
    if (u.rot) {                                                                      // rớt đài: văng thêm ra ngoài, xoay, nhỏ dần rồi lóe ở đáy
      const r = this.tRot = (this.tRot || 0) + dt, o = this.goc; o.position.set(x + u.rot.dx * r * 2.6, 0.5 * r - 6.5 * r * r, z + u.rot.dz * r * 2.6); o.rotation.x = -r * 3; o.scale.setScalar(Math.max(0.01, this.CO * (1 - r * 0.42))); o.visible = r < 1.5;
      if (r >= 1.5 && !this.loe) { this.loe = true; this.he.hinh('sao4', 0xffffff, o.position.x, -9, o.position.z, 4, { song: 0.5, no: 1 }); }
    }
    const c = Math.cos(this.g), s = Math.sin(this.g), vt = u.vx * s + u.vz * c, vn = u.vx * c - u.vz * s;

    const rieng = B.chon?.(u, tran); let dich = rieng ? rieng[0] : u.nho.bam && B.tua ? B.tua : B.dung, nhanh = rieng?.[1] || 16, giu = !!rieng?.[2], ngoi = 0, keo = 0, coTen = false, lon = 0, quay = 0;
    if (u.rot || u.bat) { dich = B.bay; nhanh = 20; giu = true; }
    else if (u.guc) { dich = B.guc; nhanh = 9; giu = true; }
    else if (this.thang) { const truoc = this.tThang || 0; this.tThang = truoc + dt; this.khoaThang ??= B.thangDong(); dich = this.tThang < 1.8 ? layTuThe(this.khoaThang, this.tThang) : B.thang; nhanh = this.tThang < 1.8 ? 26 : 6; giu = true; this.hinhThang(u, truoc, this.tThang, x, z); }
    else if (u.bay) { dich = B.bay; nhanh = 34; giu = true; }
    else if (u.choang > 0) { if (!rieng?.[2]) { dich = B.choang; nhanh = 13; } giu = true; }
    else if (g) {
      nhanh = 45;
      if (g.ten === 'danh') { const p = g.t < g.tung ? g.t / g.tung : 1 + (g.t - g.tung) / (g.het - g.tung); dich = layTuThe(B.danh[g.dem], p); giu = p < 1; keo = p < 1 ? p * 0.6 : 0; coTen = p < 1; }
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
        if (K === 'nhay' && g.pha === 'nhay') lon = p; if (K === 'xoay') quay = Math.min(1, g.pha === 'tung' ? p * 0.3 : 0.3 + (p - 1) * 0.75);
        dich = K === 'hucLao' ? (g.ten === 's1' ? layTuThe(B.s3, p < 1 ? 0.75 + p * 0.25 : p < 1.5 ? 1 + (p - 1) * 2 : 2 + (p - 1.5) * 2) : layTuThe(B.s2, p)) : K === 'diaChan' ? layTuThe(B.s3, p < 1 ? 0.2 + p * 0.8 : p + 0.15) : layTuThe(B[K] || B[g.ten] || [[0, B.dung]], p); const di = Math.hypot(u.vx, u.vz) > 0.3; giu = !((g.pha === 'gio' || g.pha === 'tich' || K === 'xoay' || C.di) && di); if (!di) ngoi = 0; else ngoi = Math.max(ngoi, K === 'khien' ? 0.7 : ngoi);
      }
    }
    // múa: chiêu nào khai trong BO.quay thì xoay trọn một vòng, có bị nối sang chiêu khác cũng xoay cho hết
    { const Q = g && (g !== this.quayG || (g.mua && !this.quayM)) && B.quay?.[g.mua || K0(g)]; if (g !== this.quayG) this.quayM = false; if (Q) { this.quayG = g; this.quayM = !!g.mua; this.quayT = 0.0001; this.quayL = Q; } if (this.quayT) { this.quayT += dt / this.quayL; if (this.quayT >= 1) this.quayT = 0; else if (!u.guc && !u.bay && !(u.choang > 0)) quay = this.quayT * this.quayT * (3 - 2 * this.quayT); } }
    // mặt: chọn cảm xúc, nhìn theo địch, chớp mắt; đầu hơi ngước và nghiêng về phía người xem
    this.dau = Math.max(0, this.dau - dt); const p0 = u.mau / u.mauMax, no = u.no > 0;
    this.camXuc = dong || tuongV ? this.camXuc : u.rot ? 'hoang' : u.guc ? 'guc' : this.thang ? B.thangMat.find(m => (this.tThang || 0) < m[0])[1] : u.bay ? 'hoang' : u.choang > 0 ? 'choang' : this.dau > 0 ? 'dau' : u.matLai ? 'no3' : no ? 'no' : g && g.ten !== 'danh' && (g.pha !== 'thu' || g.t < 0.2) ? (B.matChieu?.[K0(g)] || B.matChieu?.[g.ten] || ['gong', 'thet'])[['tung', 'gio', 'tich'].includes(g.pha) ? 0 : 1] : d.guc ? 'tuTin' : p0 < 0.25 ? 'nguy' : u.suy?.tu && u.suy.het > tran.t ? 'met' : g ? B.matNen || 'quyet' : p0 < 0.6 ? 'met' : kc(u, d) < 7 ? B.matNen || 'quyet' : B.matXa || 'thuong';       // matNen: nét mặt thường trực của tướng (Alice, Joker lúc nào cũng cười mỉm)
    const ve0 = lechGoc(0, this.g), dY = u.guc || this.thang ? 0 : Math.abs(ve0) > 2.5 ? 0 : Math.max(-20, Math.min(20, ve0 * 15)); if (dt) { const q = 1 - Math.exp(-8 * dt); this.hh.dauY += (dY - this.hh.dauY) * q; this.hh.dauX += ((u.guc ? 0 : -11) - this.hh.dauX) * q; }
    this.chopMat -= dt; if (this.chopMat < -0.11) this.chopMat = 1.8 + (this.t * 7.3 % 1) * 3;
    const ld = lechGoc(goc(u, d), this.g) - this.hh.dauY * Math.PI / 180; this.m.mat(this.camXuc, { nhin: this.camXuc === 'choang' ? { x: this.t * 2 % 2, y: 0 } : this.thang ? { x: 0, y: 0 } : { x: Math.max(-1, Math.min(1, Math.sin(ld) * 1.5)), y: 0.2 }, chop: this.chopMat < 0 });
    // lộn ngược quanh hông, hoặc xoay một vòng
    { const a = -lon * Math.PI * 2, H = 0.9, o = this.m.goc; o.rotation.set(a, -quay * Math.PI * 2, 0); const l = Math.abs(lon); o.position.set(0, H - H * Math.cos(a) + 4 * l * (1 - l) * 0.75, -H * Math.sin(a)); }
    this.hh.capNhat(dt, dich, { nhanh, vt, vn, giuChan: giu, t: this.t, ngoi });
    const xoay = dt ? lechGoc(this.g, this.gt) / dt : 0; this.gt = this.g;
    const bx = u.bay ? u.bay.dx * 9 : u.vx, bz = u.bay ? u.bay.dz * 9 : u.vz;
    if (dt) for (const dd of this.m.dai) lacDai(dd, dt, u.guc ? 0 : bx * s + bz * c, bx * c - bz * s, Math.max(-12, Math.min(12, xoay)), this.t);
    this.m.capNhatDay?.(keo, coTen, g?.ten && !coTen && g.t < 0.5 ? Math.sin(this.t * 90) * 0.025 : 0);
    if (this.m.kyHieu) { const p = g?.pha === 'gio' ? g.t / g.c.gio : 0, n = Math.floor(p * 3 + 0.001) / 3; this.m.kyHieu.color.setHex(p ? 0xffffff : 0xeaf4ff); this.m.kyHieu.emissive.setRGB(0.25 * n, 0.55 * n, 1 * n); }
    this.chop = Math.max(0, this.chop - (dong || tuongV ? 1 / 60 : dt) * 9); const V = u.khoaMau > 0 ? 1 : u.hoaVang > 0 || tuongV ? 1.7 : 0, nhay = 0.5 + 0.5 * Math.sin(this.t * 9); this.vang = (this.vang || 0) + (V - (this.vang || 0)) * (1 - Math.exp(-10 * dt0)); const e = this.chop * 0.7, w = this.vang;
    this.m.chat.emissive.setRGB(e + w * (0.36 + 0.1 * nhay), e + w * (0.23 + 0.07 * nhay), e); this.m.chat.color.setRGB(1 + w * 0.15, 1 - w * 0.06, 1 - w * 0.5); this.m.nhuom?.(u, this.m.chat); { const b = u.nho.tenBang, n = b?.het > tran.t ? b.n : 0; this.lanhMau = (this.lanhMau || 0) + (n * 0.09 - (this.lanhMau || 0)) * (1 - Math.exp(-8 * dt0)); if (this.lanhMau > 0.01) this.m.chat.color.lerp(XANH_BANG, this.lanhMau); }          // giáp phủ vàng
    const s4 = this.V.bong && g?.ten === 's4' && g.pha === 'tung' ? Math.min(1, g.t / g.c.tung) : 0, kn = this.V.bong?.[0] === 'kySi', mo = !this.V.bong ? 0 : kn ? Math.max(s4 * 0.5, (u.khoaMau > 0 ? w : 0) * (0.5 + 0.12 * nhay)) : Math.max(s4 * 0.9, u.no > 0 && !u.choang ? Math.min(1, u.no) * 0.7 : 0);
    this.bongMo = (this.bongMo || 0) + ((u.guc ? 0 : mo) - (this.bongMo || 0)) * (1 - Math.exp(-14 * dt)); this.bong.visible = this.bongMo > 0.02; this.bong.material.opacity = this.bongMo; const cb = kn ? 3.5 : 2.2 + s4 * 1.1; this.bong.scale.set(cb, cb, 1); this.bong.position.set(x - (kn ? 0 : s * 0.4), kn ? 2.05 : 1.35, z - (kn ? 0.75 : 0.35));

    const kh = u.guc ? 0 : u.khien.reduce((q, k) => q + k.v, 0); this.voMo = (this.voMo || 0) + ((kh > 1 ? 1 : 0) - (this.voMo || 0)) * (1 - Math.exp(-14 * dt)); this.vo.visible = this.voMo > 0.03; this.vo.material.uniforms.mo.value = this.voMo; this.vo.position.set(x, 0.9, z);
    this.vong.position.set(x, 0.025, z); this.vong.rotation.z = this.g; this.vong.visible = !u.guc && (!(u.vang > 0) || u.hienV); const nh = this.nhinPhe ?? null, tranTa = nh !== null && u.phe !== nh, thay = tranTa && tran.doi2 ? tran.dichs(u).some(q => tran.thayMo(q, u)) : tran.thayMo(d, u), bui = !!tran.san.bui && !thay && (tranTa || nh === null) && !!tran.trongBui(u), an = u.tang > 0 || bui || (d.toiMat?.t > 0 && !thay); const che = an && !(u.tang > 0) && !bui; this.mo(!an || (che && u.phe === nh) ? 1 : che && nh === null ? 0.62 : u.phe === nh ? 0.4 : thay ? 0.3 : bui && (nh === null || this.xemMay) ? 0.45 : nh === null || this.xemMay ? 0.13 : 0); this.goc.visible = !(u.vang > 0 && !u.hienV && !this.m.hienKhiVang) && !u.hopKin && (this.goc.visible || !u.rot) && !(an && this.moCu === 0 && !this.m.loTia); if (an && this.moCu === 0) this.vong.visible = false;
    const ch = u.choang > 0 && !u.bay && !u.guc && !dong && !tuongV;
    { const m = u.troLucs && !u.guc && !this.thang && this.goc.visible && (this.moCu ?? 1) > 0.5 ? tran.troLucCua(u) : 0; if (m > 0 || this.troL?.visible) { const S = this.troL ??= (o => { o.renderOrder = 8; this.s.add(o); return o; })(new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false }))), n = m >= 0.12 ? 2 : 1; S.visible = m > 0; if (m > 0) { const v = this.m.khoiVuKhi || this.m.k.tp; S.material.map = anhVe('troLuc' + n, veTroLuc(n), 128); v.getWorldPosition(vTL); S.position.set(vTL.x, vTL.y + 0.12, vTL.z + 0.1); const c = 0.72 + 0.07 * Math.sin(this.t * 7); S.scale.set(c, c, 1); } } }
    this.sao.forEach((o, i) => { o.visible = ch; if (ch) { const w = this.t * 4.5 + i * 2.094; o.position.set(x + Math.cos(w) * 0.42 + Math.sin(this.g) * 0.25, this.m.cao + 0.12 + Math.sin(w * 2) * 0.05, z + Math.sin(w) * 0.42 + Math.cos(this.g) * 0.25); const k = 0.27 + 0.06 * Math.sin(w); o.scale.set(k, k, 1); } });

    // vùng báo sống đúng bằng thời gian gồng
    const can = g && !(g.c?.haiKieu && g.t < g.c.tich) && (g.pha === 'gio' || g.pha === 'tich' || (g.pha === 'tung' && (g.c?.kieu === 'thantien' || g.c?.ne || (g.c?.tung >= 0.3 && !g.c.tuThan && (g.c.dai || g.c.goc) && !this.V.koBao)))) ? g : null;
    if (this.vb && this.vbG !== can) { this.vb.tat(); this.vb = null; this.vb2?.tat(); this.vb2 = null; }
    if (can && !this.vb) { this.vbG = can; this.vb = this.he.vungBao({ ...hinhVung(can.c, u.r), mau: this.phe }); if (can.c.vungBan) this.vb2 = this.he.vungBao({ kieu: 2, dai: can.c.vungBan, mau: 0xffd880 }); }
    const L = can && hinhVung(can.c, u.r).lech ? can.xa || 0 : 0; this.vb?.dat(x + Math.sin(this.g) * L, z + Math.cos(this.g) * L, this.g, can ? Math.min(1, can.t / (can.c.gio || can.c.tich || can.c.tung)) : 1, can && hinhVung(can.c, u.r).kieu === 2 ? hinhVung(can.c, u.r).dai : Math.min(can ? hinhVung(can.c, u.r).dai : 1, xaMep(tran.san, x, z, this.g))); this.vb2?.dat(x + Math.sin(this.g) * L, z + Math.cos(this.g) * L, this.g, 0);
  }
}
