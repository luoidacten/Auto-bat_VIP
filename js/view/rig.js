// Khung xương tạm: các khớp cứng, tư thế là góc xoay từng khớp (độ). Sau này thay bằng mẫu .glb, phần còn lại của game không đổi.
import { THREE, toon } from './toon.js';
const RAD = Math.PI / 180;
export const KHOP = ['than', 'hong', 'nguc', 'dau', 'vt', 'kt', 'tt', 'vp', 'kp', 'tp', 'dt', 'gt', 'bt', 'dp', 'gp', 'bp', 'khien'];
const CHAN = ['dt', 'gt', 'bt', 'dp', 'gp', 'bp'];

/** tư thế: { khớp: [rx, ry, rz], 'khớp.p': [x, y, z], kiem: [quay, ngẩng, 1] hướng vũ khí tay phải (0,0 là thẳng vào địch; quay dương là sang tay trái), kiem2: tay trái } */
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
/** Biến mảnh phẳng thành vải: chia nhỏ theo bề ngang, uốn cong ôm lấy người, gợn nếp rõ dần về gấu. s0: mảnh này cách chỗ treo bao xa, dai: cả dải dài bao nhiêu */
function hoaVai(luoi, w, s0, dai, dau, cuoi) {
  const g = luoi.geometry, ten = Object.keys(g.attributes), D = {}, co = {}; for (const t of ten) { D[t] = [...g.attributes[t].array]; co[t] = g.attributes[t].itemSize; }
  let I = g.index ? [...g.index.array] : Array.from({ length: g.attributes.position.count }, (_, q) => q); const buoc = Math.max(0.028, w / 14);
  for (let v = 0; v < 4; v++) {
    const J = [], giua = new Map(), P = D.position, mid = (a, b) => { const k = a < b ? a * 1e5 + b : b * 1e5 + a; let m = giua.get(k); if (m === undefined) { m = D.position.length / 3; for (const t of ten) for (let q = 0; q < co[t]; q++) D[t].push((D[t][a * co[t] + q] + D[t][b * co[t] + q]) / 2); giua.set(k, m); } return m; }, xa = (a, b) => Math.abs(P[a * 3] - P[b * 3]) > buoc; let doi = false;
    for (let q = 0; q < I.length; q += 3) { const [a, b, c] = [I[q], I[q + 1], I[q + 2]], ab = xa(a, b), bc = xa(b, c), ca = xa(c, a), n = ab + bc + ca; if (!n) { J.push(a, b, c); continue; } doi = true;
      if (n === 1) { const [x, y, z] = ab ? [a, b, c] : bc ? [b, c, a] : [c, a, b], m = mid(x, y); J.push(x, m, z, m, y, z); } else if (n === 2) { const [x, y, z] = !ab ? [c, a, b] : !bc ? [a, b, c] : [b, c, a], m = mid(x, y), k = mid(z, x); J.push(x, m, k, m, y, z, m, z, k); } else { const m = mid(a, b), k = mid(b, c), l = mid(c, a); J.push(a, m, l, m, b, k, l, k, c, m, k, l); } }
    I = J; if (!doi) break;
  }
  const P = D.position, cong = 0.62 / w, so = Math.max(1, Math.round(w / 0.13)), k = so * 6.2832 / w, bien = w < 0.14 ? 0 : Math.min(0.022, w * 0.06);
  for (let q = 0; q < P.length; q += 3) {
    const x = P[q], y = P[q + 1], t = Math.min(1, Math.max(0, (s0 - y) / dai)), a = bien * (0.25 + 0.75 * t), lac = 0.6 * t, fx = 2 * cong * x - a * k * Math.sin(k * x + lac); P[q + 2] += cong * x * x + a * Math.cos(k * x + lac);
    for (const n of ['normal', 'muot']) if (D[n]) { const ny = D[n][q + 1]; if (Math.abs(ny) > 0.02 && !(ny > 0 ? dau : cuoi)) { D[n][q + 1] = 0; const h = Math.hypot(D[n][q], D[n][q + 2]); if (h < 0.3) { D[n][q] = 0; D[n][q + 2] = D.normal[q + 2] < 0 || (h < 0.02 && P[q + 2] < cong * x * x) ? -1 : 1; } else { D[n][q] /= h; D[n][q + 2] /= h; } }      // chỗ nối hai đoạn vải: không bo, không viền
      const X = D[n][q] - fx * D[n][q + 2], Y = D[n][q + 1], Z = D[n][q + 2], l = Math.hypot(X, Y, Z) || 1; D[n][q] = X / l; D[n][q + 1] = Y / l; D[n][q + 2] = Z / l; }
  }
  for (const t of ten) g.setAttribute(t, new THREE.BufferAttribute(new g.attributes[t].array.constructor(D[t]), co[t], g.attributes[t].normalized)); g.setIndex(I); g.boundingBox = g.boundingSphere = null;
}
export function dungDai(cha, vi, dot, chat, { cung = 60, can = 9, gio = 0.16, nghi = 0.1, cong = 0 } = {}) {
  const ds = [], tong = dot.reduce((s, d) => s + d.dai, 0); let g = cha, s0 = 0, rong = 0;
  dot.forEach(({ luoi, dai }, i) => {
    const o = new THREE.Group(); i ? o.position.set(0, -dot[i - 1].dai, 0) : o.position.set(...vi); g.add(o); o.add(luoi); g = o; ds.push({ o, x: nghi, z: 0, vx: 0, vz: 0 });
    if (luoi.isMesh) { const q = luoi.geometry; q.computeBoundingBox(); const b = q.boundingBox, w = Math.max(-b.min.x, b.max.x) * 2, d = b.max.z - b.min.z, h = b.max.y - b.min.y; if (w > 0.075 && d < 0.13 && w > d * 1.7 && h > d * 1.6) { hoaVai(luoi, w, s0, tong, !i, i === dot.length - 1); rong = Math.max(rong, w); } } s0 += dai;
  });
  return { ds, cung, can, gio, nghi, cong, ru: rong > 0.15 && nghi < 0.32 };          // cong: độ uốn ngang sẵn có, cho sừng mũ hề, đuôi. ru: vải nặng, rủ xuống ở phần dưới
}
export function lacDai(d, dt, vTruoc, vNgang, vXoay, t) {
  dt = Math.min(dt, 1 / 30);
  d.ds.forEach((s, i) => {
    const f = 1 + i * 0.35;
    const mx = Math.max(-0.25, Math.min(0.75, (d.ru && i ? -d.nghi * 0.42 / i : d.nghi / (i + 1)) + vTruoc * d.gio / d.ds.length * f + Math.sin(t * 2.2 - i * 0.8) * 0.035)), mz = Math.max(-0.6, Math.min(0.6, (-vNgang * d.gio * 0.7 - vXoay * 0.05) / d.ds.length * f + Math.sin(t * 1.6 - i) * 0.03)) + d.cong;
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
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { if (k === 'kiem' || k === 'kiem2') { const u = a[k]?.[2] ? a[k] : [b[k]?.[0] || 0, b[k]?.[1] || 0, 0], v = b[k]?.[2] ? b[k] : [u[0], u[1], 0]; r[k] = [u[0] + (v[0] - u[0]) * x, u[1] + (v[1] - u[1]) * x, u[2] + (v[2] - u[2]) * x]; continue; } const u = a[k] || [0, 0, 0], v = b[k] || [0, 0, 0]; r[k] = [u[0] + (v[0] - u[0]) * x, u[1] + (v[1] - u[1]) * x, u[2] + (v[2] - u[2]) * x]; }
  return r;
}

const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const heTruc = (m, d, p) => { v4.copy(p).addScaledVector(d, -p.dot(d)).normalize(); return m.makeBasis(d, v4, new THREE.Vector3().crossVectors(d, v4)); };
const mG = new THREE.Matrix4(), qG = new THREE.Quaternion(), qH = new THREE.Quaternion(), qV = new THREE.Quaternion(), qK = new THREE.Quaternion(), qF = new THREE.Quaternion(), qN = new THREE.Quaternion(), vP = new THREE.Vector3(), vD = new THREE.Vector3(), vU = new THREE.Vector3(), vZ = new THREE.Vector3(), vH = new THREE.Vector3(), GIUA = new THREE.Vector3(-0.007, -0.068, 0), quayS = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), BANG = [0, -0.062, 0.05],
  DO_SUNG = { q: quayS(0, 0, -Math.PI / 2 - 0.55), p: GIUA }, OM_BANG = { q: quayS(-Math.PI / 2, 0.3, 0), p: new THREE.Vector3(-0.044, -0.056, 0.004) };
const RUT = Math.PI / 180, qC = new THREE.Quaternion(), qT = new THREE.Quaternion(), qD = new THREE.Quaternion(), DUOI = { vp: ['vp', 'kp', 'tp'], vt: ['vt', 'kt', 'tt'] };
/** Hai đốt tay với cổ tay tới đúng điểm `dich` (tọa độ của ngực): ra qV (vai), qK (khuỷu), qF (cẳng tay). x: khuỷu ngả sang bên nào */
function giaiTay(k, [vai, khuyu, tay], dich, b, x, cuc) {
  const a = -k[khuyu].position.y; v1.copy(dich).sub(k[vai].position); const d = Math.max(Math.abs(a - b) + 0.02, Math.min(a + b - 0.004, v1.length())), f = Math.PI - Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b))));
  v2.set(0, -a - b * Math.cos(f), b * Math.sin(f)).normalize(); v3.set(0, -1, 0); heTruc(m1, v2, v3); v1.normalize(); if (cuc) v3.copy(cuc); else v3.set(x, -1, -0.25); heTruc(m2, v1, v3);
  qV.setFromRotationMatrix(m2.multiply(m1.transpose())); qK.setFromAxisAngle(v3.set(1, 0, 0), -f); qF.copy(qV).multiply(qK);
}
/** Trục Z theo `z`, đầu ngẩng theo `u`: súng không bao giờ nằm nghiêng */
const nhinTheo = (q, z, u) => { v1.crossVectors(u, z); if (v1.lengthSq() < 1e-4) v1.set(1, 0, 0); v1.normalize(); v2.crossVectors(z, v1); return q.setFromRotationMatrix(m1.makeBasis(v1, v2, z)); };
const nghichNguc = k => qN.copy(k.than.quaternion).multiply(k.hong.quaternion).multiply(k.nguc.quaternion).invert();
/** Súng dài: báng tì vai (hoặc kẹp hông), khuỷu phải co lại. ti: [vào trong, cao, xa, cao lúc ngắm so với cổ] tính từ vai phải. ngam: nâng ngang tầm mắt, má kề báng. kick: vừa giật */
function tiVai(k, [x, y, xa, cao = 0.03], w, ngam, kick) {
  nghichNguc(k); qG.copy(k.vp.quaternion).multiply(k.kp.quaternion).multiply(k.tp.quaternion);
  vU.set(0, 1, 0).applyQuaternion(qN); vH.set(0, 0, 1).applyQuaternion(qG).addScaledVector(vU, kick * 0.08).normalize(); nhinTheo(qH, vH, vU);
  vP.set(x, y, 0).applyQuaternion(qN).add(k.vp.position); if (ngam > 0) vP.addScaledVector(vU, (vD.copy(k.dau.position).sub(vP).dot(vU) + cao) * ngam); vP.addScaledVector(vH, xa + 0.05 * ngam - kick * 0.06);
  giaiTay(k, DUOI.vp, vP, -k.tp.position.y, -0.6 - ngam * 0.5); k.vp.quaternion.slerp(qV, w); k.kp.quaternion.slerp(qK, w); k.tp.quaternion.slerp(qF.invert().multiply(qH), w);
}
/** Súng lục: tay duỗi thẳng, súng ngang tầm mắt. Hai khẩu thì mỗi tay một khẩu; một khẩu thì tay kia ôm báng, trừ khi đang bận (kieu 'mot') */
function nangSung(k, w, kick) {
  const L = k.tt.userData, doi = !!L.sung && L.vat.visible, mot = k.tp.userData.kieu === 'mot'; nghichNguc(k); const u = vU.set(0, 1, 0).applyQuaternion(qN);
  for (const [s, vai] of doi ? [[-1, 'vp'], [1, 'vt']] : [[-1, 'vp']]) {
    vH.set(0, Math.sin(kick * 0.17), Math.cos(kick * 0.17)).applyQuaternion(qN); vP.set(doi ? s * 0.13 : mot ? -0.12 : -0.035, 0, 0).applyQuaternion(qN).add(k.dau.position).addScaledVector(u, doi || mot ? 0.05 : 0.09).addScaledVector(vH, 0.52 - kick * 0.08);
    nhinTheo(qH, vH, u); giaiTay(k, DUOI[vai], vP, -k[DUOI[vai][2]].position.y, s * 0.7); const [a, b, c] = DUOI[vai]; k[a].quaternion.slerp(qV, w); k[b].quaternion.slerp(qK, w); k[c].quaternion.slerp(qF.invert().multiply(qH), w);
  }
  if (!doi && !mot) namHaiTay(k, BANG, w, OM_BANG);
}
/** Tay trái tự với tới điểm nắm trên vũ khí ở tay phải (tọa độ của bàn tay phải), lòng tay ôm đúng cán. sung: kiểu đặt tay cố định theo súng (đỡ ngửa dưới ốp, ôm báng). w: độ bám 0..1 */
function namHaiTay(k, nam, w, sung) {
  for (const j of ['vp', 'kp', 'tp']) k[j].updateMatrix();
  mG.copy(k.vp.matrix).multiply(k.kp.matrix).multiply(k.tp.matrix); qG.setFromRotationMatrix(mG); vP.set(...nam).applyMatrix4(mG); const b = -k.tt.position.y;
  giaiTay(k, DUOI.vt, vP, b + 0.05, 0.55);
  for (let i = 0; i < 2; i++) {
    if (sung) qH.copy(qG).multiply(sung.q); else { vZ.set(0, 0, 1).applyQuaternion(qF); vD.set(0, 0, 1).applyQuaternion(qG); qH.setFromUnitVectors(vZ, vD).multiply(qF); }
    giaiTay(k, DUOI.vt, vD.copy(sung ? sung.p : GIUA).applyQuaternion(qH).negate().add(vP), b, 0.55);
  }
  k.vt.quaternion.slerp(qV, w); k.kt.quaternion.slerp(qK, w); k.tt.quaternion.slerp(qF.invert().multiply(qH), w);
}
/** Lái vũ khí: xoay cổ tay để trục +Z của bàn tay chỉ đúng hướng (quay, ngẩng) tính theo mặt tướng. w: độ bám 0..1 */
function laiVuKhi(k, vai, [quay, ngang, w]) {
  const [a, b, c] = DUOI[vai]; qC.copy(k.than.quaternion).multiply(k.hong.quaternion).multiply(k.nguc.quaternion).multiply(k[a].quaternion).multiply(k[b].quaternion); qT.copy(qC).multiply(k[c].quaternion);
  const y = quay * RUT, x = ngang * RUT; vH.set(Math.sin(y) * Math.cos(x), Math.sin(x), Math.cos(y) * Math.cos(x));
  if (!k[c].userData.sung && !k[c].userData.nguoc) thuanTay(k, vai, w);
  if (k[c].userData.sung) nhinTheo(qT, vH, vU.set(0, 1, 0)); else { vZ.set(0, 0, 1).applyQuaternion(qT); qD.setFromUnitVectors(vZ, vH); qT.premultiply(qD); }
  qC.invert().multiply(qT); k[c].quaternion.slerp(qC, w);
}

/** Cổ tay người chỉ gập được chừng ấy: giữa cẳng tay và lưỡi vũ khí không bao giờ quá GAP_MAX. Sắp quá thì khuỷu xoay ra phía sau lưỡi trước, còn thiếu mới bớt góc của lưỡi. Dùng và sửa vH, qC, qT của laiVuKhi */
const GAP_MAX = 1.75, GAP_TU = 1.15, vC = new THREE.Vector3(), vT = new THREE.Vector3();
function thuanTay(k, vai, w) {
  const [a, b, c] = DUOI[vai]; vC.set(0, -1, 0).applyQuaternion(qC); let g = Math.acos(Math.max(-1, Math.min(1, vC.dot(vH)))); if (g < GAP_TU) return;
  nghichNguc(k); vT.copy(vH).applyQuaternion(qN).negate(); vP.copy(k[c].position).applyQuaternion(k[b].quaternion).add(k[b].position).applyQuaternion(k[a].quaternion).add(k[a].position);
  giaiTay(k, DUOI[vai], vP, -k[c].position.y, 0, vT); const s = Math.min(1, (g - GAP_TU) / 0.5) * w; k[a].quaternion.slerp(qV, s); k[b].quaternion.slerp(qK, s);
  qC.copy(k.than.quaternion).multiply(k.hong.quaternion).multiply(k.nguc.quaternion).multiply(k[a].quaternion).multiply(k[b].quaternion); qT.copy(qC).multiply(k[c].quaternion);
  vC.set(0, -1, 0).applyQuaternion(qC); g = Math.acos(Math.max(-1, Math.min(1, vC.dot(vH)))); if (g > GAP_MAX) { vT.crossVectors(vC, vH); if (vT.lengthSq() < 1e-6) vT.set(1, 0, 0); vH.copy(vC).applyAxisAngle(vT.normalize(), GAP_MAX); }
}
/** Dáng cầm vũ khí theo mẫu người thật: khai chỗ bàn tay đứng và lưỡi chĩa hướng nào, hàm tự tính vai, khuỷu, cổ tay rồi trả về tư thế có góc khớp như thường.
 *  p: [x, y, z] tay phải (gốc ở giữa hai bàn chân, mặt nhìn +Z, tay phải là x âm; hông 0,75, rốn 0,9, vai 1,2, thái dương 1,45), kiem: [quay, ngẩng]; t, kiem2: tay trái; khuyu, khuyu2: khuỷu ngả sang bên */
export function theCam(dung, { p, kiem, khuyu = -0.5, t, kiem2, khuyu2 = 0.5 }, kich = {}) {
  const K = dungKhung(kich), k = K.k, h = new HoatHinh(K, { dung }), r = { ...dung }; h.capNhat(1, dung, { nhanh: 99, giuChan: true }); const E = new THREE.Euler();
  for (const [vai, dich, huong, x] of [['vp', p, kiem, khuyu], ['vt', t, kiem2, khuyu2]]) {
    if (!dich) continue; const [a, b, c] = DUOI[vai]; k[a].updateWorldMatrix(true, false); vP.set(...dich); k.nguc.worldToLocal(vP); giaiTay(k, DUOI[vai], vP, -k[c].position.y, x); k[a].quaternion.copy(qV); k[b].quaternion.copy(qK); k[c].quaternion.identity(); if (huong) laiVuKhi(k, vai, [...huong, 1]);
    for (const j of [a, b, c]) { E.setFromQuaternion(k[j].quaternion, 'YXZ'); r[j] = [E.x, E.y, E.z].map(v => Math.round(v / RAD * 10) / 10); }
  }
  return r;
}

/** Vũ khí tay phải đang lệch khỏi hướng mặt bao nhiêu rad */
function gocLech(k) { qC.copy(k.than.quaternion); for (const j of ['hong', 'nguc', 'vp', 'kp', 'tp']) qC.multiply(k[j].quaternion); vZ.set(0, 0, 1).applyQuaternion(qC); return Math.acos(Math.max(-1, Math.min(1, vZ.z))); }
export class HoatHinh {
  constructor(khung, bo) { this.k = khung.k; this.bo = bo; this.nay = {}; this.pha = 0; this.di = 0; this.giat = 0; this.kick = 0; this.dauX = 0; this.dauY = 0; this.nay.ik = [0, 0, 0]; this.nay.kiem = [0, 0, 0]; this.nay.kiem2 = [0, 0, 0]; for (const j of KHOP) { this.nay[j] = [0, 0, 0]; this.nay[j + '.p'] = [0, 0, 0]; } this.ap(bo.dung, 1); }
  ap(tt, a) { const q = this.nay.than, e = (tt.than?.[0] || 0) - q[0]; if (Math.abs(e) > 300) q[0] += Math.sign(e) * 360;      // vừa lộn trọn một vòng thì khỏi lộn ngược lại
    for (const k in this.nay) { const n = this.nay[k], K = k === 'kiem' || k === 'kiem2', d = K ? (tt[k]?.[2] ? tt[k] : [n[0], n[1], 0]) : tt[k] || [0, 0, 0]; if (K && n[2] < 0.05) { n[0] = d[0]; n[1] = d[1]; } for (let i = 0; i < 3; i++) n[i] += (d[i] - n[i]) * a; } }
  /** dich: tư thế đích; nhanh: tốc độ bám; di: {vt, vn} vận tốc theo hướng mặt; giuChan: tư thế tự lo phần chân */
  capNhat(dt, dich, { nhanh = 16, vt = 0, vn = 0, giuChan = false, t = 0, ngoi = 0, ngam = 0 } = {}) {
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
    const S = this.k.tp.userData, w = Math.min(1, n.ik[0]), lech = ngam > 0.02 ? gocLech(this.k) : 0; this.kick *= Math.exp(-11 * dt);
    if (n.kiem[2] > 0.02) laiVuKhi(this.k, 'vp', n.kiem); else if (ngam > 0.02 && lech < (S.sung ? 1.75 : 1.05)) laiVuKhi(this.k, 'vp', [0, 0, ngam]);      // vũ khí đang chĩa gần đúng thì nắn cho thẳng hẳn vào địch
    if (n.kiem2[2] > 0.02) laiVuKhi(this.k, 'vt', n.kiem2);
    if (S.sung && S.nam) { if (w > 0.02) { const g = lech < 1.75 ? ngam : 0; this.k.dau.rotation.z += 0.16 * g; this.k.dau.rotation.x += 0.05 * g; tiVai(this.k, S.ti, w, g, this.kick); namHaiTay(this.k, S.nam, w, DO_SUNG); } }
    else if (S.sung) { const g = ngam * Math.max(0, Math.min(1, (1.95 - lech) / 0.4)); if (g > 0.02) nangSung(this.k, g, this.kick); }
    else if (this.bo.nam && w > 0.02) namHaiTay(this.k, this.bo.nam, w);
  }
}
