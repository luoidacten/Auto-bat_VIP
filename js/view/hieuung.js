// Hiệu ứng 2D đặt trong cảnh 3D: vùng báo, vệt chính, điểm trúng, mảnh vụn, dấu còn lại.
import { THREE } from './toon.js';
import { DANG_KHIEN } from './valerius.js';
export const tuyChon = { rung: true, chop: true, day: true, tamd: true };
export let BAN = 0x3fa7ff, DICH = 0xff4d4d, PHE = 0;                                   // màu của phe 0 và phe 1. PHE: phe của người đang ngồi trước máy
/** Chơi mạng mà mình ở phe 1 thì đổi hai màu cho nhau, để phe mình luôn xanh */
export function datPhe(p) { PHE = p; [BAN, DICH] = p ? [0xff4d4d, 0x3fa7ff] : [0x3fa7ff, 0xff4d4d]; }
export const mauPhe = i => i % 2 === PHE ? '#3fa7ff' : '#ff4d4d', laDich = i => i % 2 !== PHE;
const M = c => new THREE.Color(c), anh = (n, ve) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.translate(n / 2, n / 2); ve(g, n / 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
let hat = 3; const r = () => (hat = hat * 16807 % 2147483647) / 2147483647, kh = (a, b) => a + r() * (b - a);

const A = {
  tia: anh(256, (g, R) => { const n = 7; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, k = i % 2 ? 0.24 : (i % 4 ? 0.66 : 0.97); g.lineTo(Math.cos(a) * R * k, Math.sin(a) * R * k); } g.fill(); }),
  khoi: anh(128, (g, R) => { for (const [x, y, s] of [[-.3, .12, .5], [.28, .16, .48], [0, -.2, .56], [-.05, .25, .5]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x * R, y * R, s * R, 0, 7); g.fill(); } g.fillStyle = 'rgba(150,150,185,.5)'; g.beginPath(); g.arc(.02 * R, .42 * R, .42 * R, 0, 3.14); g.fill(); }),
  nut: anh(512, (g, R) => { g.strokeStyle = '#14121f'; g.lineCap = 'round'; const n = 11, G = [...Array(n)].map((_, i) => (i + kh(-.25, .25)) / n * 6.283); const P = (i, q) => { const a = G[(i + n) % n], k = q * R; return [Math.cos(a) * k, Math.sin(a) * k]; };
    G.forEach((a, i) => { const d = kh(.62, .97); g.lineWidth = 9; let x = 0, y = 0; for (let s = 1; s <= 5; s++) { const [u, v] = P(i, d * s / 5), nx = u + kh(-9, 9), ny = v + kh(-9, 9); g.lineWidth = 11 - s * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; } });
    for (const q of [.2, .38, .58]) for (let i = 0; i < n; i++) if (r() < .8) { g.lineWidth = 4.5 - q * 4; const [a, b] = P(i, q * kh(.9, 1.1)), [c, d] = P(i + 1, q * kh(.9, 1.1)); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.fillStyle = '#14121f'; g.beginPath(); g.arc(0, 0, R * .09, 0, 7); g.fill(); }),
  sao: anh(96, (g, R) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.5708, k = i % 2 ? .4 : .88; g.lineTo(Math.cos(a) * R * k, Math.sin(a) * R * k); } g.closePath(); g.fillStyle = '#ffd84a'; g.strokeStyle = '#14121f'; g.lineWidth = 8; g.lineJoin = 'round'; g.stroke(); g.fill(); }),
  // bóng kỵ sĩ: mũ trụ có chỏm lông, vai rộng, khiên trước ngực
  kySi: anh(512, (g, R) => { const P = (ds, k = 1) => { g.beginPath(); ds.forEach(([x, y]) => g.lineTo(x * R * k, y * R)); g.closePath(); g.fill(); }; g.globalAlpha = .62; g.fillStyle = '#fff'; P([[-.92, .98], [-.86, .1], [-.62, -.16], [-.26, -.22], [.26, -.22], [.62, -.16], [.86, .1], [.92, .98]]); P([[-.24, -.2], [-.27, -.62], [-.12, -.8], [0, -.84], [.12, -.8], [.27, -.62], [.24, -.2], [0, -.08]]); P([[-.06, -.8], [.02, -.99], [.3, -.95], [.5, -.72], [.44, -.5], [.3, -.72], [.08, -.8]]);
    g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; P([[-.19, -.55], [-.03, -.5], [-.03, -.43], [-.17, -.47]]); P([[.19, -.55], [.03, -.5], [.03, -.43], [.17, -.47]]); g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .6 * R, -.12 * R); g.quadraticCurveTo(s * .5 * R, .2 * R, s * .62 * R, .9 * R); g.stroke(); }
    const b = g.createLinearGradient(0, .3 * R, 0, R); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(1, '#000'); g.fillStyle = b; g.fillRect(-R, .3 * R, 2 * R, .7 * R); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .95; g.fillStyle = '#fff'; g.beginPath(); DANG_KHIEN.forEach(([x, y]) => g.lineTo(x * R * .8, (.42 - y * .72) * R)); g.closePath(); g.lineWidth = 14; g.strokeStyle = '#fff'; g.stroke(); g.globalAlpha = .35; g.fill(); }),
  // đôi cánh xòe
  canh: anh(512, (g, R) => { g.fillStyle = '#fff'; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = (-.62 + i * .23), l = R * (.96 - i * .09); g.save(); g.scale(s, 1); g.translate(.06 * R, .12 * R); g.rotate(a); g.globalAlpha = .9 - i * .07; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -R * .15, l, -R * .02); g.quadraticCurveTo(l * .55, R * .1, 0, R * .05); g.fill(); g.restore(); } }),
  // chim ưng lao tới, nhìn từ trên
  // đầu báo nhìn thẳng: tai tròn, má phồng, mắt xếch và nanh là chỗ trống
  bao: anh(512, (g, R) => { const P = (ds, k = 1) => { g.beginPath(); ds.forEach(([x, y]) => g.lineTo(x * R * k, y * R)); g.closePath(); g.fill(); }; g.fillStyle = '#fff'; P([[-.62, -.86], [-.3, -.62], [0, -.68], [.3, -.62], [.62, -.86], [.78, -.6], [.74, -.3], [.86, .02], [.7, .3], [.44, .46], [.3, .72], [0, .84], [-.3, .72], [-.44, .46], [-.7, .3], [-.86, .02], [-.74, -.3], [-.78, -.6]]);
    g.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]) { P([[.16 * s, -.06], [.58 * s, -.26], [.5 * s, -.02], [.3 * s, .06]]); P([[.2 * s, .4], [.34 * s, .4], [.26 * s, .68]]); P([[.08 * s, .4], [.17 * s, .4], [.12 * s, .52]]); P([[.05 * s, .42], [.05 * s, .36], [.4 * s, .3], [.42 * s, .36]]); } P([[-.12, .14], [.12, .14], [0, .28]]); g.globalCompositeOperation = 'source-over'; }),
  ung: anh(512, (g, R) => { g.fillStyle = '#fff'; const P = ds => { g.beginPath(); ds.forEach(([x, y]) => g.lineTo(x * R, y * R)); g.closePath(); g.fill(); }; P([[0, -.95], [.1, -.7], [.13, -.3], [.09, .3], [.24, .85], [0, .7], [-.24, .85], [-.09, .3], [-.13, -.3], [-.1, -.7]]); for (const s of [-1, 1]) P([[.08, -.42], [.42, -.62], [.98, -.2], [.72, -.18], [.86, .1], [.56, -.02], [.62, .28], [.36, .08], [.1, .16]].map(([x, y]) => [x * s, y])); }),
  tim: anh(128, (g, R) => { const v = k => { g.beginPath(); g.moveTo(0, R * .82 * k); g.bezierCurveTo(-R * 1.25 * k, -R * .1, -R * .72 * k, -R * 1.02 * k, 0, -R * .36 * k); g.bezierCurveTo(R * .72 * k, -R * 1.02 * k, R * 1.25 * k, -R * .1, 0, R * .82 * k); }; g.lineJoin = 'round'; g.strokeStyle = '#14121f'; g.lineWidth = 14; v(.9); g.stroke(); g.fillStyle = '#fff'; g.fill(); }),
  // đầu lâu: sọ tròn, hốc mắt, răng
  dauLau: anh(256, (g, R) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -.16 * R, .7 * R, 0, 7); g.fill(); g.beginPath(); g.roundRect(-.42 * R, .2 * R, .84 * R, .62 * R, .14 * R); g.fill(); g.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * .3 * R, -.08 * R, .2 * R, .24 * R, s * .25, 0, 7); g.fill(); g.fillRect(s * .15 * R - .025 * R, .5 * R, .05 * R, .36 * R); } g.fillRect(-.025 * R, .5 * R, .05 * R, .36 * R); g.beginPath(); g.moveTo(0, .16 * R); g.lineTo(.09 * R, .36 * R); g.lineTo(-.09 * R, .36 * R); g.fill(); g.globalCompositeOperation = 'source-over'; }),
  sao4: anh(256, (g, R) => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = i % 2 ? .1 : .98; g.lineTo(Math.cos(a) * R * k, Math.sin(a) * R * k); } g.fill(); }),
};

// nét cọ: đầu nhọn, đuôi xơ, lõi trắng. cong=1 là cung tròn, cong=0 là vệt thẳng.
const HN = new THREE.PlaneGeometry(1, 1, 48, 1); HN.userData.chung = true;
const netCo = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { mau: { value: M(0xffffff) }, dau: { value: 0 }, duoi: { value: 0 }, r0: { value: 1 }, r1: { value: 2 }, a0: { value: 0 }, a1: { value: 1 }, cong: { value: 1 }, vuong: { value: 0 }, mo: { value: 1 }, hat: { value: 0 } },
  vertexShader: `uniform float r0,r1,a0,a1,cong; varying vec2 k; void main(){ k = uv; float a = mix(a0,a1,uv.x), r = mix(r0,r1,uv.y);
    vec3 p = cong > .5 ? vec3(sin(a)*r, 0., cos(a)*r) : vec3((uv.y-.5)*r1, 0., uv.x*r0); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
  fragmentShader: `uniform vec3 mau; uniform float dau,duoi,vuong,mo,hat; varying vec2 k;
    float h(float n){ return fract(sin(n*91.7+hat)*4373.5); } float ns(float x){ float i=floor(x),f=fract(x); return mix(h(i),h(i+1.),f*f*(3.-2.*f)); }
    void main(){ if(k.x>dau||k.x<duoi) discard; float s=(k.x-duoi)/max(.001,dau-duoi), d=abs(k.y-.5)*2.;
      float w = mix(pow(s,.7)*(1.-smoothstep(.9,1.,s)*.85), smoothstep(0.,.55,s), vuong);
      float so = (ns(k.y*17.)*.6+ns(k.y*41.)*.4); if(d>w || so*(1.-s)*1.25 > s+.16) discard;
      vec3 c = d < w*.42 ? vec3(1.) : mau; if(d > w*.86) c = mau*.45; gl_FragColor = vec4(c,mo);\n#include <colorspace_fragment>\n}`,
});
// vùng báo trên sàn. kieu 0: dải dài×rộng, 1: quạt bán kính/góc, 2: tròn
const bao = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  uniforms: { mau: { value: M(BAN) }, dai: { value: 1 }, rong: { value: 1 }, goc: { value: 1 }, kieu: { value: 0 }, day: { value: 0 }, mo: { value: 1 } },
  vertexShader: `uniform float dai,rong,kieu; varying vec2 p; void main(){ p = kieu<.5 ? vec2(position.x*rong, uv.y*dai) : position.xy*2.*dai; gl_Position = projectionMatrix*modelViewMatrix*vec4(p.x,0.,p.y,1.); }`,
  fragmentShader: `uniform vec3 mau; uniform float dai,rong,goc,kieu,day,mo; varying vec2 p; void main(){ float m,q;
      if(kieu<.5){ m=min(min(rong*.5-abs(p.x),p.y),dai-p.y); q=p.y/dai; }
      else { float r=length(p); m=dai-r; q=r/dai; if(kieu<1.5){ float a=abs(atan(p.x,p.y)); if(a>goc) discard; m=min(m, r*sin(min(1.57,goc-a))); } }
      if(m<0.) discard; float vien=step(m,.07); gl_FragColor=vec4(mau, mo*max(vien*.95, q<day?.38:.14));\n#include <colorspace_fragment>\n}`,
});
const HB = new THREE.PlaneGeometry(1, 1); HB.userData.chung = true;
const luoiGiac = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { mau: { value: M(0x5aa9ff) }, mo: { value: 0 }, loe: { value: 0 }, t: { value: 0 } },
  vertexShader: 'varying vec2 k; void main(){ k=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 mau; uniform float mo,loe,t; varying vec2 k; float hx(vec2 p){ p=abs(p); return max(dot(p,vec2(.5,.8660254)),p.x); }
    void main(){ vec2 p=k*vec2(11.,5.), s=vec2(1.,1.7320508), h=s*.5, a=mod(p,s)-h, b=mod(p-h,s)-h, g=dot(a,a)<dot(b,b)?a:b; float e=hx(g), v=smoothstep(.4,.44,e), r=min(min(k.x,1.-k.x)*6.,min(k.y,1.-k.y)*4.); float q=clamp(r,0.,1.);
      vec3 c=mix(mau,vec3(1.),v*.55+loe*.7); gl_FragColor=vec4(c, mo*q*(v*.85+.16+loe*.5+.12*sin(t*6.+k.y*9.)));\n#include <colorspace_fragment>\n}`,
});

/** Trả bộ nhớ đồ họa của hình vừa gỡ khỏi sân. Khuôn dùng chung lỡ bị trả thì three tự nạp lại */
/** Trả bộ nhớ hình khối (và ảnh mặt vẽ riêng) của một vật đã bỏ khỏi cảnh. Khối dùng chung lỡ bị trả thì Three tự nạp lại */
export const thaHinh = g => g.traverse(o => { if (!o.isMesh || o.userData.muon) return; if (!o.geometry.userData.chung) o.geometry.dispose(); const a = o.material?.map || o.material?.uniforms?.map?.value; if (a?.userData?.rieng) a.dispose(); });
export class HieuUng {
  constructor(scene) {
    this.s = scene; this.ds = []; this.ten = new Map();
    // mảnh vụn: một lưới dùng chung
    this.NM = 160; this.manh = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshBasicMaterial(), this.NM); this.manh.frustumCulled = false; this.manh.castShadow = false; scene.add(this.manh);
    this.pm = Array.from({ length: this.NM }, () => ({ l: 0 })); this.im = 0; this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3();
    this._m.makeScale(0, 0, 0); for (let i = 0; i < this.NM; i++) { this.manh.setColorAt(i, M(0xffffff)); this.manh.setMatrixAt(i, this._m); }
    const cg = new THREE.CylinderGeometry(1.05, 1.05, 1.35, 20, 1, true, -1.15, 2.3); this.khien = new THREE.Mesh(cg, luoiGiac); this.khien.visible = false; this.khien.renderOrder = 6; scene.add(this.khien);
  }
  them(o, song, ham, tre = 0) { o.renderOrder = o.renderOrder || 5; o.visible = tre <= 0; this.s.add(o); if (this.an) o.traverse(c => c.layers.set(5)); const e = { o, song, ham, t: -tre }; this.ds.push(e); ham?.(0, o, 0); return e; }
  bo(e) { e.t = e.song = Math.min(e.song, 0.0001); }
  capNhat(dt) {
    const cu = this.ds; this.ds = [];                          // hiệu ứng có thể sinh thêm hiệu ứng khác ngay trong lúc này
    const con = cu.filter(e => { e.t += dt; if (e.t < 0) return true; e.o.visible = true; const p = e.t / e.song; if (p >= 1) { e.xong?.(); this.s.remove(e.o); e.o.traverse(x => { if (x.material && x.material !== luoiGiac && !Array.isArray(x.material)) x.material.dispose(); }); thaHinh(e.o); return false; } e.ham?.(p, e.o, dt); return true; }); this.ds = con.concat(this.ds);
    this.pm.forEach((p, i) => { if (p.l <= 0) { if (p.v) { this._m.makeScale(0, 0, 0); this.manh.setMatrixAt(i, this._m); p.v = 0; } return; } p.l -= dt; p.vy -= 19 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.05) { p.y = 0.05; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; } p.q += p.w * dt; this._e.set(p.q, p.q * 0.7, 0); const s = p.s * Math.min(1, p.l * 5); this._m.compose(this._v.set(p.x, p.y, p.z), this._q.setFromEuler(this._e), this._s.set(s, s, s * (p.dep || 1))); this.manh.setMatrixAt(i, this._m); });
    this.manh.instanceMatrix.needsUpdate = true; luoiGiac.uniforms.t.value += dt;
    luoiGiac.uniforms.loe.value *= Math.exp(-9 * dt);
  }
  xoa() { for (const e of this.ds) { this.s.remove(e.o); thaHinh(e.o); } this.ds = []; for (const o of this.ten.values()) this.s.remove(o.g); this.ten.clear(); this.pm.forEach(p => p.l = 0); this.khien.visible = false; for (const m of this.vb || []) this.s.remove(m); this.vb = new Set(); }

  hinh(ten, mau, x, y, z, co, { song = 0.13, no = 1.5, quay = kh(0, 6), mo = 1, bam = 0.35, tre = 0, thuong = false } = {}) {
    if (!(co < 30)) { console.warn('hiệu ứng quá to, chắc truyền nhầm chỗ màu và cỡ:', ten, co); co = 1; }      // từng làm pháo của Euclid chớp trắng cả màn hình
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: A[ten], color: mau, transparent: true, depthWrite: false, depthTest: !thuong, rotation: quay })); s.position.set(x, y, z); s.renderOrder = 8;
    return this.them(s, song, (p, o) => { const k = co * (bam + (1 - bam) * Math.min(1, p * 3)) * (1 + (no - 1) * p); o.scale.set(k, k, 1); o.material.opacity = mo * (p < 0.5 ? 1 : 2 - 2 * p); }, tre);
  }
  no(x, y, z, mau, co = 1) { this.hinh('tia', mau, x, y, z, 1.5 * co, { song: 0.15 }); if (tuyChon.chop) this.hinh('tia', 0xffffff, x, y, z, 0.95 * co, { song: 0.1 }); }
  bui(x, z, n = 4, { co = 0.55, toa = 0.9, mau = 0x9aa3b5, y = 0.15, hx = 0, hz = 0 } = {}) {
    if (!tuyChon.day) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) { const a = kh(0, 6.28), k = kh(0.4, 1) * toa, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: A.khoi, color: mau, transparent: true, depthWrite: false, rotation: kh(-.5, .5) })), c = co * kh(.7, 1.3); this.them(s, kh(.3, .55), p => { const q = 1 - (1 - p) ** 2; s.position.set(x + (Math.cos(a) * k + hx) * q, y + q * .35, z + (Math.sin(a) * k + hz) * q); const w = c * (.45 + q * .75); s.scale.set(w, w, 1); s.material.opacity = .62 * (1 - p); }); }
  }
  vun(x, y, z, n, mau, { hx = 0, hz = 0, toa = 3, len = 4, co = .1, song = .7, dep = 1 } = {}) { if (this.an) return; if (!tuyChon.day) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const p = this.pm[this.im]; Object.assign(p, { x, y, z, vx: hx + kh(-toa, toa), vy: kh(.3, 1) * len, vz: hz + kh(-toa, toa), s: co * kh(.6, 1.5), q: kh(0, 6), w: kh(-16, 16), l: song * kh(.7, 1.2), v: 1, dep }); this.manh.setColorAt(this.im, M(Array.isArray(mau) ? mau[i % mau.length] : mau)); this.im = (this.im + 1) % this.NM; } this.manh.instanceColor.needsUpdate = true; }
  /** cung chém quét từ góc a0 tới a1 quanh hướng g, mép ngoài đúng bằng tầm */
  chem(x, z, g, tam, a0, a1, mau, { y = 1, day = .75, song = .26, nghieng = 0, vuong = 1, mo = 1 } = {}) {
    const m = new THREE.Mesh(HN, netCo()), u = m.material.uniforms, G = new THREE.Group(); m.rotation.z = nghieng; G.add(m); G.position.set(x, y, z); G.rotation.y = g; m.frustumCulled = false; m.renderOrder = 6;
    u.mau.value = M(mau); u.r1.value = tam; u.r0.value = tam - day; u.a0.value = a0; u.a1.value = a1; u.vuong.value = vuong; u.hat.value = kh(0, 50); u.mo.value = mo;
    return this.them(G, song, p => { u.dau.value = Math.min(1, p * 2.6); u.duoi.value = Math.max(0, p * 1.7 - .7); });
  }
  vet(x, z, g, dai, rong, mau, { y = 1, song = .3, vuong = 0 } = {}) { const m = new THREE.Mesh(HN, netCo()), u = m.material.uniforms; m.position.set(x, y, z); m.rotation.y = g; m.frustumCulled = false; u.cong.value = 0; u.mau.value = M(mau); u.r0.value = dai; u.r1.value = rong; u.vuong.value = vuong; u.hat.value = kh(0, 50); return this.them(m, song, p => { u.dau.value = 1; u.duoi.value = p * p; u.mo.value = 1 - p * p; }); }
  /** Một đoạn tia sét trong mặt phẳng đứng z */
  tiaSet(x0, y0, x1, y1, z, i = 0, vo = 0xb58cff) { for (const [co, mau] of [[0.3, vo], [0.12, 0xffffff]]) { const l = Math.hypot(x1 - x0, y1 - y0) + 0.1, g = new THREE.PlaneGeometry(co, l), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: mau, transparent: true, depthWrite: false, side: 2 })); g.userData.rieng = true; m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + (co < 0.2 ? 0.02 : 0)); m.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2; m.renderOrder = 6; this.them(m, 0.22 + i * 0.012, p => { m.material.opacity = Math.floor(p * 7) % 2 ? 0.5 : 1; }); } }
  vong(x, z, r1, mau, { song = .35, day = .5, y = .06, r0 = .2 } = {}) { const g = new THREE.RingGeometry(.91, 1, 48), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: mau, transparent: true, depthWrite: false, side: 2 })); g.userData.rieng = true; m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return this.them(m, song, p => { const k = r0 + (r1 - r0) * (1 - (1 - p) ** 3); m.scale.set(k, k, 1); m.material.opacity = (1 - p) * day * 1.8; }); }
  /** vòng xung kích hình chiếc khiên, bay theo hướng húc */
  khienNo(x, z, g, mau) { const ngoai = new THREE.Shape(DANG_KHIEN.map(p => new THREE.Vector2(...p))); ngoai.holes.push(new THREE.Path(DANG_KHIEN.map(([a, b]) => new THREE.Vector2(a * .82, b * .82)))); const geo = new THREE.ShapeGeometry(ngoai); geo.userData.rieng = true;
    for (const [tre, c, co] of [[0, 0xffffff, 1.5], [.05, mau, 2.2]]) { const m = new THREE.Mesh(geo.clone(), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: 2 })); m.geometry.userData.rieng = true; m.rotation.y = g; this.them(m, .32, p => { const q = 1 - (1 - p) ** 3; m.position.set(x + Math.sin(g) * q * 1.1, 1, z + Math.cos(g) * q * 1.1); m.scale.setScalar(.7 + q * co); m.material.opacity = 1 - p * p; }, tre); } }
  /** Lớp kính quanh người vỡ: mấy mảnh to văng ra, xoay rồi mờ dần, kèm vết nứt lóe lên một nhịp */
  kinhVo(x, y, z, mau = 0xbfe9ff) {
    if (this.an) return; const n = tuyChon.day ? 9 : 5; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + kh(-.25, .25), h = y + kh(-.6, .7), s = new THREE.Shape(), r = kh(.16, .3); s.moveTo(0, r); s.lineTo(r * kh(.5, .9), -r * kh(0, .5)); s.lineTo(-r * kh(.4, .9), -r * kh(.4, .9)); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: i % 3 ? mau : 0xffffff, transparent: true, opacity: .85, depthWrite: false, side: 2 })), dx = Math.sin(a), dz = Math.cos(a), q = kh(3, 8); m.geometry.userData.rieng = true;
      this.them(m, .5, p => { const k = .42 + 1.25 * (1 - (1 - p) ** 2); m.position.set(x + dx * k, h + .5 * p - 1.5 * p * p, z + dz * k); m.rotation.set(p * q, a + p * q * .6, p * 2); m.material.opacity = .85 * (1 - p * p); }); }
    this.hinh('nut', mau, x, y, z + .3, 2, { song: .16, no: 1.15 }); this.hinh('tia', 0xffffff, x, y, z + .3, 1.5, { song: .12 });
  }
  nutTuong(x, z, nx, nz, co = 2.1, cao = .8) { const m = new THREE.Mesh(HB, new THREE.MeshBasicMaterial({ map: A.nut, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.position.set(x + nx * .06, cao, z + nz * .06); m.rotation.y = Math.atan2(nx, nz); this.them(m, 1.1, p => { const k = co * Math.min(1, .5 + p * 9); m.scale.set(k, Math.min(k, cao * 2.1), 1); m.material.opacity = Math.min(1, (1 - p) * 2.4); }); const s = new THREE.Mesh(HB, m.material.clone()); s.rotation.x = -Math.PI / 2; s.position.set(x + nx * .35, .03, z + nz * .35); this.them(s, 1.1, p => { const k = co * .9 * Math.min(1, .5 + p * 9); s.scale.set(k, k, 1); s.material.opacity = Math.min(1, (1 - p) * 2.4) * .8; }); }
  /** hình phẳng nằm trên mặt sàn, xoay theo hướng g */
  hinhSan(ten, mau, x, y, z, g, co, { song = .35, di = 0, no = 1.2, mo = 1 } = {}) { const m = new THREE.Mesh(HB, new THREE.MeshBasicMaterial({ map: A[ten], color: mau, transparent: true, depthWrite: false, side: 2 })), G = new THREE.Group(); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI; m.renderOrder = 8; G.add(m); G.rotation.y = g; return this.them(G, song, p => { const q = 1 - (1 - p) ** 2; G.position.set(x + Math.sin(g) * di * q, y, z + Math.cos(g) * di * q); m.scale.setScalar(co * (1 + (no - 1) * p)); m.material.opacity = mo * (1 - p * p); }); }
  nutSan(x, z, co) { const s = new THREE.Mesh(HB, new THREE.MeshBasicMaterial({ map: A.nut, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); s.rotation.set(-Math.PI / 2, 0, kh(0, 6)); s.position.set(x, .03, z); s.renderOrder = 1; this.them(s, 1.6, p => { const k = co * Math.min(1, .5 + p * 12); s.scale.set(k, k, 1); s.material.opacity = Math.min(1, (1 - p) * 2) * .8; }).o.renderOrder = 1; }
  /** sao băng bay từ (x0,y0,z0) xuống sàn, tới nơi thì gọi xong() */
  saoBang(x0, y0, z0, x, z, giay, xong) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: A.sao4, color: 0xffe08a, transparent: true, depthWrite: false })); s.renderOrder = 8; let da = false; this.them(s, giay + .04, (p, o, dt) => { const q = Math.min(1, p * (giay + .04) / giay); s.position.set(x0 + (x - x0) * q, y0 + (.25 - y0) * q, z0 + (z - z0) * q); s.scale.setScalar(1.1); s.material.rotation += dt * 14; if (tuyChon.day) this.hinh('sao4', 0x9fe8ff, s.position.x, s.position.y, s.position.z, .55, { song: .2, no: .3, bam: 1 }); if (q >= 1 && !da) { da = true; xong(); } }); }
  /** vệt làm chậm bám chân */
  bang(x, z, mau = 0x9fdcff) { for (let i = 0; i < 3; i++) { const a = kh(0, 6.28), d = kh(.25, .6); this.hinh('sao4', mau, x + Math.cos(a) * d, kh(.1, .5), z + Math.sin(a) * d, kh(.25, .5), { song: .4, no: .6, bam: 1 }); } }
  /** vùng báo, trả về tay cầm để cập nhật */
  vungBao({ kieu, dai, rong = 1, goc = 0, mau }) { const m = new THREE.Mesh(HB, bao()), u = m.material.uniforms; u.kieu.value = kieu; u.dai.value = dai; u.rong.value = rong; u.goc.value = goc * Math.PI / 360; u.mau.value = M(mau); m.position.y = .04; m.renderOrder = 2; m.frustumCulled = false; this.s.add(m); (this.vb ??= new Set()).add(m); const o = { m, dat: (x, z, g, p, d) => { if (d) u.dai.value = d; m.position.set(x, .04, z); m.rotation.y = g; u.day.value = p; }, tat: () => { this.vb.delete(m); let t = .12; const e = this.them(m, t, p => { u.mo.value = 1 - p; }); m.renderOrder = 2; return e; } }; return o; }
  // tên đang bay
  taoTen(id, loai, mau, manh) {
    if (loai === 'thantien') {
      const g = new THREE.Group(), vs = [[1.5, mau], [.7, 0xffe08a]].map(([r, m], i) => { const v = new THREE.Mesh(HN, netCo()), u = v.material.uniforms; u.cong.value = 0; u.mau.value = M(m); u.dau.value = 1; u.r1.value = r; u.hat.value = kh(0, 50); v.position.y = i * .03; v.frustumCulled = false; v.renderOrder = 6 + i; g.add(v); return { v, u }; });
      const d = new THREE.Mesh(new THREE.ConeGeometry(.32, 1.3, 4), new THREE.MeshBasicMaterial({ color: 0xfff6cf })), c = new THREE.Sprite(new THREE.SpriteMaterial({ map: A.sao4, color: 0xfff6cf, transparent: true, depthWrite: false })); d.rotation.x = Math.PI / 2; d.position.z = .3; c.scale.set(2.3, 2.3, 1); c.position.z = .5; c.renderOrder = 8; g.add(d, c); this.s.add(g); this.ten.set(id, { g, v: vs[0].v, u: vs[0].u, vs, sao: c, to: true, manh: true, lon: true }); return;
    }
    loai = loai === 'keo' ? 's2' : loai;
    const g = new THREE.Group(), v = new THREE.Mesh(HN, netCo()), u = v.material.uniforms, to = loai === 's2'; u.cong.value = 0; u.mau.value = M(mau); u.dau.value = 1; u.duoi.value = 0; u.hat.value = kh(0, 50); u.r1.value = to ? (manh ? .62 : .42) : .2; v.frustumCulled = false; g.add(v);
    const d = new THREE.Mesh(new THREE.ConeGeometry(to ? .13 : .07, to ? .5 : .32, 4), new THREE.MeshBasicMaterial({ color: manh ? 0xffe08a : 0xffffff })); d.rotation.x = Math.PI / 2; g.add(d); g.renderOrder = v.renderOrder = 6; this.s.add(g); this.ten.set(id, { g, v, u, to, manh });
  }
  /** Đạn có hình riêng: o = { g, cap(p, x, z), tat(x, z) } */
  taoTenRieng(id, o) { this.s.add(o.g); o.rieng = true; this.ten.set(id, o); }
  /** Đạn ra từ đúng miệng nòng (đầu trượng, bàn tay…) rồi nhập vào đường bay thật trong khoảng 2 đv đầu */
  lechTen(id, p, M) { const o = this.ten.get(id); if (!o || !M) return; const x = M.x - p.x, z = M.z - p.z, y = M.y - (o.rieng ? o.y ?? 1.05 : 1.05); if (Math.hypot(x, z) < 1.9 && Math.abs(y) < 1.4) o.lech = { x, y, z, di: p.di }; }
  datTen(p, x, z) { const o = this.ten.get(p.id); if (!o) return; let ly = 0; if (o.lech) { const L = o.lech, k = Math.max(0, 1 - (p.di - L.di) / 2.2); if (k <= 0) o.lech = null; else { const w = k * k * (3 - 2 * k); x += L.x * w; z += L.z * w; ly = L.y * w; } } if (o.rieng) { o.g.position.set(x, (o.y ?? 1.05) + ly, z); o.g.rotation.y = p.huong; o.cap?.(p, x, z); return; } o.g.position.set(x, 1.05 + ly, z); o.g.rotation.y = p.huong; const l = Math.min(p.di - .3, o.lon ? 9 : o.to ? 5 : 1.9); if (o.lon) { for (const q of o.vs) { q.u.r0.value = Math.max(.1, l); q.v.position.z = -Math.max(.1, l); } o.sao.material.rotation += .25; this.hinh('sao', 0xffffff, x + kh(-.7, .7), kh(.5, 1.6), z + kh(-.7, .7), kh(.2, .42), { song: .5, no: .4, bam: 1 }); } o.u.r0.value = Math.max(.1, l); o.v.position.z = -Math.max(.1, l); if (o.manh && r() < .6 && tuyChon.day) this.vun(x, 1.05, z, 1, [0xffe08a, 0x7ad67a, 0xffffff], { toa: 1.2, len: 1, co: .05, song: .4 }); }
  xoaTen(id) { const o = this.ten.get(id); if (!o) return; this.ten.delete(id); if (o.rieng) { this.s.remove(o.g); thaHinh(o.g); o.tat?.(o.g.position.x, o.g.position.z); return; } const p = o.g.position, l = o.u.r0.value; if (o.to) this.vet(p.x - Math.sin(o.g.rotation.y) * l, p.z - Math.cos(o.g.rotation.y) * l, o.g.rotation.y, l, o.u.r1.value, o.u.mau.value, { y: 1.05, song: .18 }); this.s.remove(o.g); }
  datKhien(x, z, g, bat, dt) { const u = luoiGiac.uniforms; u.mo.value += ((bat ? .95 : 0) - u.mo.value) * (1 - Math.exp(-(bat ? 22 : 14) * dt)); this.khien.visible = u.mo.value > .03; if (x !== undefined) { this.khien.position.set(x, .8, z); this.khien.rotation.y = g; } }
  loeKhien() { luoiGiac.uniforms.loe.value = 1; }
}
export const anhSao = A.sao, ANH = A;
