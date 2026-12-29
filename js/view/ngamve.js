// HÌNH NGẮM: vòng khóa dưới chân địch, bóng mờ chỗ sẽ đáp, mũi tên đường lướt, vòng tầm của phép bổ trợ.
// Chỉ đọc trận. Mỗi khung gọi capNhat một lần; không có gì để hiện thì mọi thứ tự ẩn.
import * as THREE from 'three';
import { choDap } from '../ngam.js';
const XANH = 0x7fe3ff, DO = 0xff4b3e, MUC = 0x14121f, chat = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
const nam = (geo, mat, y, thu = 3) => { geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, mat); m.position.y = y; m.renderOrder = thu; m.frustumCulled = false; return m; };
/** Bốn cung tròn và bốn mũi nhọn chỉ vào trong; viền mực nằm dưới */
function vongNgam() {
  const g = new THREE.Group(), mo = chat(DO), vien = chat(MUC, 0.85);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.28, d = Math.PI / 2 - 0.56; g.add(nam(new THREE.RingGeometry(0.78, 0.96, 14, 1, a - 0.05, d + 0.1), vien, 0.045), nam(new THREE.RingGeometry(0.82, 0.92, 14, 1, a, d), mo, 0.05, 4)); }
  for (let i = 0; i < 4; i++) for (const [k, mat, y, t] of [[1.35, vien, 0.045, 3], [1, mo, 0.05, 4]]) { const s = new THREE.Shape(); s.moveTo(0, -0.17 * k); s.lineTo(0.13 * k, 0.12 * k); s.lineTo(-0.13 * k, 0.12 * k); s.closePath(); const q = nam(new THREE.ShapeGeometry(s), mat, y, t), o = new THREE.Group(); q.position.z = -0.94; o.rotation.y = i * Math.PI / 2; o.add(q); g.add(o); }
  g.userData.mo = mo; return g;
}
/** Chất bóng mờ: rìa sáng, lòng trong */
const chatBong = () => new THREE.ShaderMaterial({ transparent: true, uniforms: { mau: { value: new THREE.Color(XANH) }, mo: { value: 1 } },
  vertexShader: 'varying float v;void main(){vec3 n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=1.-abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform vec3 mau;uniform float mo;varying float v;void main(){gl_FragColor=vec4(mix(mau*.75,vec3(1.),v*v*.7),mo*mix(.3,.9,v*v));}' });
/** Chép dáng đang đứng của một tướng, dùng chung khối hình, chỉ thay chất */
function saoDang(o, mat) {
  if (!o.visible || o.userData.laVien || o.isSprite || o.isInstancedMesh || o.isSkinnedMesh || o.isLight) return null; const M = Array.isArray(o.material) ? o.material[0] : o.material, m = o.isMesh && !(M?.transparent && M.opacity < 0.7 && !M.userData.trong0) ? new THREE.Mesh(o.geometry, mat) : new THREE.Group(); m.userData.muon = true; m.frustumCulled = false; m.renderOrder = 7;
  m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); for (const c of o.children) { const q = saoDang(c, mat); if (q) m.add(q); } return m;
}
export class NgamVe {
  constructor(s) {
    this.s = s; this.g = new THREE.Group(); s.add(this.g); this.t = 0; this.vong = vongNgam(); this.nham = vongNgam(); this.nham.userData.mo.color.setHex(0xffd873); this.g.add(this.vong, this.nham);
    this.mat = chatBong(); this.bong = null; this.than = nam(new THREE.PlaneGeometry(1, 1), chat(XANH, 0.42), 0.05); const s1 = new THREE.Shape(); s1.moveTo(0, 0.42); s1.lineTo(0.42, -0.2); s1.lineTo(-0.42, -0.2); this.dau = nam(new THREE.ShapeGeometry(s1), this.than.material, 0.05); this.mt = new THREE.Group(); this.mt.add(this.than, this.dau); this.g.add(this.mt);
    this.tam = nam(new THREE.RingGeometry(0.985, 1, 72), chat(0xffffff, 0.75), 0.05); this.long = nam(new THREE.CircleGeometry(0.985, 72), chat(0xffffff, 0.09), 0.04, 2); this.vt = new THREE.Group(); this.vt.add(this.tam, this.long); this.g.add(this.vt);
    this.day = [0, 1].map(() => { const g = new THREE.Group(), m = chat(0x9fc4ff, 0.85), a = nam(new THREE.PlaneGeometry(0.34, 1.5), m, 0.06), b = nam(new THREE.ShapeGeometry(s1), m, 0.06); a.position.z = 1.35; b.rotation.y = Math.PI; b.position.z = 2.4; g.add(a, b); this.g.add(g); return g; }); this.an();
  }
  an() { this.vong.visible = this.nham.visible = this.mt.visible = this.vt.visible = false; for (const o of this.day) o.visible = false; this.boBong(); }
  boBong() { if (this.bong) this.g.remove(this.bong); this.bong = null; this.cua = null; }
  /** Bóng mờ và mũi tên: đi `dai` đv theo hướng g. khoa: đổi khóa thì chép lại dáng */
  dap(tran, u, h, khoa, g, dai, bay) {
    const D = choDap(tran, u, g, dai, bay), xau = D.xau, m = xau ? DO : XANH; if (this.cua !== khoa) { this.boBong(); this.cua = khoa; const b = saoDang(h.goc, this.mat) || new THREE.Group(); b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); this.bong = new THREE.Group(); this.bong.add(b); this.g.add(this.bong); }
    this.bong.position.set(D.x, xau === 'vuc' ? -0.35 : 0, D.z); this.bong.rotation.y = h.g ?? g; this.mat.uniforms.mau.value.setHex(m); this.mat.uniforms.mo.value = 0.8 + 0.2 * Math.sin(this.t * 7); const dx = D.x - h.x, dz = D.z - h.z, l = Math.hypot(dx, dz);
    this.mt.visible = l > 0.9; this.mt.position.set(h.x, 0, h.z); this.mt.rotation.y = Math.atan2(dx, dz); this.than.scale.set(0.3, 1, Math.max(0.05, l - 0.95)); this.than.position.z = 0.55 + (l - 0.95) / 2; this.dau.rotation.y = Math.PI; this.dau.position.z = l - 0.2; this.than.material.color.setHex(m); return D;
  }
  /**
   * q: { khoa: địch đang bị khóa, nham: địch sắp khóa nếu thả tay, dap: { id, g, dai, bay }, tam: bán kính vòng tầm, mauTam, day: [địch sẽ bị hất] }
   * cho(u) trả về mẫu 3D của tướng
   */
  capNhat(tran, u, cho, dt, q) {
    this.t += dt; const dat = (o, d, k) => { const h = d && cho(d); o.visible = !!h && h.goc.visible; if (!o.visible) return; o.position.set(h.x, 0, h.z); o.rotation.y = this.t * 0.9; o.scale.setScalar((d.r / 0.5) * k); };
    dat(this.vong, q.khoa, 1.08 + 0.05 * Math.sin(this.t * 6)); dat(this.nham, q.nham !== q.khoa ? q.nham : null, 1.3); const h = u && cho(u);
    if (q.dap && h) this.dapXau = this.dap(tran, u, h, q.dap.id, q.dap.g, q.dap.dai, q.dap.bay).xau; else { this.mt.visible = false; this.boBong(); this.dapXau = ''; }
    this.vt.visible = !!q.tam && !!h; if (this.vt.visible) { this.vt.position.set(h.x, 0, h.z); this.vt.scale.set(q.tam, 1, q.tam); this.tam.material.color.setHex(q.mauTam || 0xffffff); this.long.material.color.setHex(q.mauTam || 0xffffff); }
    this.day.forEach((o, i) => { const d = q.day?.[i], e = d && cho(d); o.visible = !!e; if (e) { o.position.set(e.x, 0, e.z); o.rotation.y = Math.atan2(e.x - h.x, e.z - h.z); } });
  }
}
