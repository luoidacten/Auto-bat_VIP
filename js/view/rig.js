// Khung xương tạm: các khớp cứng, tư thế là góc xoay từng khớp (độ). Sau này thay bằng mẫu .glb, phần còn lại của game không đổi.
import { THREE, toon } from './toon.js';
const RAD = Math.PI / 180;
export const KHOP = ['than', 'hong', 'nguc', 'dau', 'vt', 'kt', 'tt', 'vp', 'kp', 'tp', 'dt', 'gt', 'bt', 'dp', 'gp', 'bp', 'khien'];
const CHAN = ['dt', 'gt', 'bt', 'dp', 'gp', 'bp'];

/** tư thế: { khớp: [rx, ry, rz], 'khớp.p': [x, y, z] } */
export const tuThe = (nen, them = {}) => ({ ...nen, ...them });

export function dungKhung({ hongY = 0.74, dui = 0.34, ong = 0.33, lung = 0.17, vaiX = 0.27, vaiY = 0.3, co = 0.37, tay = 0.27, cang = 0.25, chanX = 0.13 }, vienSang) {
  const k = {}, goc = new THREE.Group(), chat = toon({ theoDinh: true, vien: vienSang });
  const them = (ten, cha, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); o.userData.p0 = o.position.clone(); (cha ? k[cha] : goc).add(o); k[ten] = o; };
  them('than', null, 0, 0, 0); them('hong', 'than', 0, hongY, 0); them('nguc', 'hong', 0, lung, 0); them('dau', 'nguc', 0, co, 0);
  them('vt', 'nguc', vaiX, vaiY, 0); them('kt', 'vt', 0, -tay, 0); them('tt', 'kt', 0, -cang, 0);
  them('vp', 'nguc', -vaiX, vaiY, 0); them('kp', 'vp', 0, -tay, 0); them('tp', 'kp', 0, -cang, 0);
  them('dt', 'hong', chanX, 0, 0); them('gt', 'dt', 0, -dui, 0); them('bt', 'gt', 0, -ong, 0);
  them('dp', 'hong', -chanX, 0, 0); them('gp', 'dp', 0, -dui, 0); them('bp', 'gp', 0, -ong, 0);
  them('khien', 'nguc', 0, 0, 0);
  return { goc, k, chat };
}

/** Dải vải hoặc tóc: chuỗi đốt lò xo, tự đung đưa theo chuyển động. */
export function dungDai(cha, vi, dot, chat, { cung = 60, can = 9, gio = 0.16, nghi = 0.1, cong = 0 } = {}) {
  const ds = []; let g = cha;
  dot.forEach(({ luoi, dai }, i) => { const o = new THREE.Group(); i ? o.position.set(0, -dot[i - 1].dai, 0) : o.position.set(...vi); g.add(o); o.add(luoi); g = o; ds.push({ o, x: nghi, z: 0, vx: 0, vz: 0 }); });
  return { ds, cung, can, gio, nghi, cong };          // cong: độ uốn ngang sẵn có, cho sừng mũ hề, đuôi
}
export function lacDai(d, dt, vTruoc, vNgang, vXoay, t) {
  dt = Math.min(dt, 1 / 30);
  d.ds.forEach((s, i) => {
    const f = 1 + i * 0.35;
    const mx = Math.max(-0.25, Math.min(0.75, d.nghi / (i + 1) + vTruoc * d.gio / d.ds.length * f + Math.sin(t * 2.2 - i * 0.8) * 0.035)), mz = Math.max(-0.6, Math.min(0.6, (-vNgang * d.gio * 0.7 - vXoay * 0.05) / d.ds.length * f + Math.sin(t * 1.6 - i) * 0.03)) + d.cong;
    s.vx += ((mx - s.x) * d.cung - s.vx * d.can) * dt; s.vz += ((mz - s.z) * d.cung - s.vz * d.can) * dt;
    s.x += s.vx * dt; s.z += s.vz * dt; s.o.rotation.set(s.x, 0, s.z);
  });
}

// ---------- nội suy tư thế ----------
const EM = { ra: x => 1 - (1 - x) ** 3, vao: x => x ** 3, deu: x => x, em: x => x * x * (3 - 2 * x), giat: x => 1 - (1 - x) ** 6 };
/** khoa: [[mốc, tư thế, kiểu], …] theo thứ tự mốc tăng dần */
export function layTuThe(khoa, p) {
  let i = 0; while (i < khoa.length - 1 && p >= khoa[i + 1][0]) i++;
  const [p0, a] = khoa[i], sau = khoa[i + 1]; if (!sau || p <= p0) return a;
  const x = EM[sau[2] || 'em'](Math.min(1, (p - p0) / (sau[0] - p0))), b = sau[1], r = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const u = a[k] || [0, 0, 0], v = b[k] || [0, 0, 0]; r[k] = [u[0] + (v[0] - u[0]) * x, u[1] + (v[1] - u[1]) * x, u[2] + (v[2] - u[2]) * x]; }
  return r;
}

const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const heTruc = (m, d, p) => { v4.copy(p).addScaledVector(d, -p.dot(d)).normalize(); return m.makeBasis(d, v4, new THREE.Vector3().crossVectors(d, v4)); };
/** Tay trái tự với tới điểm nắm trên vũ khí ở tay phải (tọa độ của bàn tay phải), w: độ bám 0..1 */
function namHaiTay(k, nam, w) {
  for (const j of ['vp', 'kp', 'tp']) k[j].updateMatrix();
  v1.set(...nam).applyMatrix4(k.tp.matrix).applyMatrix4(k.kp.matrix).applyMatrix4(k.vp.matrix).sub(k.vt.position);
  const a = -k.kt.position.y, b = -k.tt.position.y + 0.05, d = Math.max(Math.abs(a - b) + 0.02, Math.min(a + b - 0.004, v1.length())), f = Math.PI - Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b))));
  v2.set(0, -a - b * Math.cos(f), b * Math.sin(f)).normalize(); v3.set(0, -1, 0); heTruc(m1, v2, v3); v1.normalize(); v3.set(0.55, -1, -0.25); heTruc(m2, v1, v3);
  q1.setFromRotationMatrix(m2.multiply(m1.transpose())); k.vt.quaternion.slerp(q1, w); q2.setFromAxisAngle(v3.set(1, 0, 0), -f); k.kt.quaternion.slerp(q2, w);
}

export class HoatHinh {
  constructor(khung, bo) { this.k = khung.k; this.bo = bo; this.nay = {}; this.pha = 0; this.di = 0; this.giat = 0; this.dauX = 0; this.dauY = 0; this.nay.ik = [0, 0, 0]; for (const j of KHOP) { this.nay[j] = [0, 0, 0]; this.nay[j + '.p'] = [0, 0, 0]; } this.ap(bo.dung, 1); }
  ap(tt, a) { for (const k in this.nay) { const d = tt[k] || [0, 0, 0], n = this.nay[k]; for (let i = 0; i < 3; i++) n[i] += (d[i] - n[i]) * a; } }
  /** dich: tư thế đích; nhanh: tốc độ bám; di: {vt, vn} vận tốc theo hướng mặt; giuChan: tư thế tự lo phần chân */
  capNhat(dt, dich, { nhanh = 16, vt = 0, vn = 0, giuChan = false, t = 0, ngoi = 0 } = {}) {
    const v = Math.hypot(vt, vn); this.di += ((v > 0.3 ? 1 : 0) - this.di) * (1 - Math.exp(-12 * dt));
    this.pha += v * dt * 2.75;
    this.ap(dich, 1 - Math.exp(-nhanh * dt));
    this.giat *= Math.exp(-9 * dt);
    const n = this.nay, d = giuChan || this.bo.khoaChan ? 0 : this.di, s = Math.sin(this.pha), c = Math.cos(this.pha), huong = vt < -0.2 ? -1 : 1;
    const bien = Math.min(1, v / 3.2) * 42 * (this.bo.buoc || 1), ft = v ? vt / v : 0, fn = v ? vn / v : 0;
    const chan = { dt: [-s * bien * ft - ngoi * 34, 0, s * bien * 0.6 * fn + 4], dp: [s * bien * ft - ngoi * 34, 0, -s * bien * 0.6 * fn - 4], gt: [Math.max(0, c * huong) * 62 + 10 + ngoi * 62, 0, 0], gp: [Math.max(0, -c * huong) * 62 + 10 + ngoi * 62, 0, 0], bt: [-4 - ngoi * 26, 0, 0], bp: [-4 - ngoi * 26, 0, 0] };
    const tho = Math.sin(t * (this.bo.nhipTho || 2)) * (1 - this.di);
    for (const j of KHOP) {
      const o = this.k[j]; let [x, y, z] = n[j]; const p = n[j + '.p'];
      if (d > 0.01 && CHAN.includes(j)) { const q = chan[j]; x += (q[0] - x) * d; y += (q[1] - y) * d; z += (q[2] - z) * d; }
      if (j === 'nguc') { x += tho * 1.5 + this.giat * 26 + this.di * (ft * (this.bo.nghieng || 9)); y += -s * d * 7 * ft; z += -fn * this.di * 5; }
      if (j === 'dau') { x += this.dauX - this.giat * 18; y += this.dauY + s * d * 5 * ft; }
      if (j === 'vt' || j === 'vp') { if (!giuChan && !this.bo.giuTay) x += (j === 'vt' ? s : -s) * bien * 0.7 * ft * d; z += tho * (j === 'vt' ? 1.5 : -1.5); }
      o.rotation.set(x * RAD, y * RAD, z * RAD, 'YXZ');
      o.position.set(o.userData.p0.x + p[0], o.userData.p0.y + p[1], o.userData.p0.z + p[2]);
      if (j === 'than') o.position.y += Math.abs(c) * 0.055 * d - 0.02 * d - ngoi * 0.13;
      if (j === 'hong') o.position.y += tho * 0.006;
    }
    if (this.bo.nam && n.ik[0] > 0.02) namHaiTay(this.k, this.bo.nam, Math.min(1, n.ik[0]));
  }
}
