// Thứ trong sân gây hại: vòng lửa khép lại và đá lở. Luật ở sim.js, đây chỉ là hình.
import { THREE, luoi, toon } from './toon.js';
const NHIEU = `float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*4373.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }`;

export class VongLua {
  constructor(scene, san) {
    const u = this.u = { r: { value: 99 }, t: { value: 0 }, w: { value: san.w / 2 }, hh: { value: san.h / 2 } }, chung = { transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u };
    // nền cháy ngoài vòng: ba mảng màu cứng
    this.nen = new THREE.Mesh(new THREE.PlaneGeometry(san.w, san.h), new THREE.ShaderMaterial({ ...chung, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float r,t; varying vec2 p; ${NHIEU} void main(){ float d=length(p)-r+(ns(p*2.2+t*.6)-.5)*.35; if(d<0.) discard; float n=ns(p*1.7+vec2(t*.5,-t*.8))*.65+ns(p*4.+vec2(-t,t*.7))*.35; vec3 c = d<.16 ? vec3(1.,.88,.45) : n>.7 ? vec3(.96,.5,.14) : n>.52 ? vec3(.62,.17,.1) : vec3(.2,.07,.12); gl_FragColor=vec4(c, d<.16?.95: n>.52?.66:.55);\n#include <colorspace_fragment>\n}` }));
    this.nen.rotation.x = -Math.PI / 2; this.nen.position.y = 0.035; this.nen.renderOrder = 1;
    // lưỡi lửa dựng đứng quanh mép vòng
    const g = new THREE.CylinderGeometry(1, 1, 1, 96, 1, true); g.translate(0, 0.5, 0);
    this.lua = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...chung, vertexShader: 'uniform float r; varying vec3 q; varying float a; void main(){ a=atan(position.x,position.z); q=vec3(position.x*r,position.y,position.z*r); gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x,position.y*1.15,q.z,1.); }',
      fragmentShader: `uniform float r,t,w,hh; varying vec3 q; varying float a; ${NHIEU} void main(){ if(abs(q.x)>w||abs(q.z)>hh) discard; float x=a*r*1.5, n=ns(vec2(x,q.y*2.-t*3.2))*.6+ns(vec2(x*2.7,q.y*3.-t*5.))*.4, c=n*1.25-q.y; if(c<.0) discard; vec3 m = c>.62 ? vec3(1.,.93,.6) : c>.3 ? vec3(1.,.66,.18) : vec3(.93,.31,.1); gl_FragColor=vec4(m,.88);\n#include <colorspace_fragment>\n}` }));
    this.lua.frustumCulled = false; this.lua.renderOrder = 4; scene.add(this.nen, this.lua); this.dat(null, 0);
  }
  /** Sân to nhỏ khác nhau thì nền cháy theo khổ sân */
  vua(san) { if (this.kho === san.w) return; this.kho = san.w; this.u.w.value = san.w / 2; this.u.hh.value = san.h / 2; this.nen.geometry.dispose(); this.nen.geometry = new THREE.PlaneGeometry(san.w, san.h); }
  dat(r, t) { const co = r !== null; this.nen.visible = this.lua.visible = co; if (co) { this.u.r.value = r; this.u.t.value = t; } }
}

export class DaLo {
  constructor(scene, he) { this.s = scene; this.he = he; this.ds = new Map(); this.chat = toon({ theoDinh: true }); }
  bao(id, x, z, r, giay, loai = 'da') {
    const v = this.he.vungBao({ kieu: 2, dai: r, mau: { set: 0xc9a2ff, dungNham: 0xff5a2a }[loai] || 0xff9a3d }); if (loai === 'set') { v.dat(x, z, 0, 0); this.ds.set(id, { v, o: new THREE.Group(), x, z, t: 0, giay }); return; } v.dat(x, z, 0, 0);
    const o = loai === 'phao' ? luoi([[new THREE.IcosahedronGeometry(0.34, 2), 0x2a2c36], [new THREE.IcosahedronGeometry(0.13, 1), 0x8e98a8, { p: [-0.14, 0.2, 0.16] }]], this.chat) : loai === 'dungNham' ? luoi([[new THREE.IcosahedronGeometry(0.5, 1), 0xff7a1e, { phang: true }], [new THREE.IcosahedronGeometry(0.3, 0), 0xffe07a, { p: [0.2, 0.1, 0.26] }], [new THREE.IcosahedronGeometry(0.28, 0), 0x5a2a24, { p: [-0.3, -0.1, 0.24], phang: true }], [new THREE.ConeGeometry(0.42, 1.5, 9), 0xff9a2a, { p: [0, 0.95, 0] }], [new THREE.ConeGeometry(0.24, 2.1, 9), 0xffd24a, { p: [0.1, 1.2, 0] }]], this.chat, { vien: false }) : luoi([[new THREE.IcosahedronGeometry(0.62, 0), 0x6b7485, { s: [1, 0.85, 1.1], phang: true }], [new THREE.IcosahedronGeometry(0.34, 0), 0x565f70, { p: [0.42, -0.1, 0.2], phang: true }], [new THREE.IcosahedronGeometry(0.28, 0), 0x7d879a, { p: [-0.38, 0.2, 0.1], phang: true }]], this.chat); this.s.add(o); this.ds.set(id, { v, o, x, z, t: 0, giay, thang: loai === 'dungNham' });
  }
  capNhat(dt) { for (const d of this.ds.values()) { d.t += dt; const p = Math.min(1, d.t / d.giay), q = Math.max(0, (d.t - d.giay + 0.45) / 0.45); d.v.dat(d.x, d.z, 0, p); d.o.visible = q > 0; d.o.position.set(d.x, 0.5 + 13 * (1 - q * q), d.z); if (d.thang) { d.o.rotation.y = d.t * 9; if (q > 0 && dt) this.he.vun(d.x, d.o.position.y + 0.8, d.z, 1, [0xffb02e, 0xff6a1e], { toa: 0.8, len: 2, co: 0.14, song: 0.4 }); } else d.o.rotation.set(d.t * 5, d.t * 3, 0); } }
  roi(id) { const d = this.ds.get(id); if (!d) return; this.ds.delete(id); d.v.tat(); this.go(d.o); }
  go(o) { this.s.remove(o); o.traverse(x => x.geometry?.dispose()); }
  xoa() { for (const d of this.ds.values()) { d.v.tat(); this.go(d.o); } this.ds.clear(); }
}

/** Sóng quét ngang ở Bến Cảng: dải báo trước, rồi một bức sóng chạy qua */
export class Song {
  constructor(scene, he) {
    this.he = he; this.v = null; const g = new THREE.Group(), c = toon({ theoDinh: true });
    const hinh = new THREE.Shape([[-1.5, 0], [-0.7, 0.35], [0, 1.15], [0.55, 1.45], [0.95, 1.2], [0.6, 1.05], [0.55, 0.5], [0.8, 0]].map(p => new THREE.Vector2(...p))), k = new THREE.ExtrudeGeometry(hinh, { depth: 1, bevelEnabled: false }); k.translate(0, 0, -0.5);
    g.add(luoi([[k, 0x4f9cc4]], c)); const bot = []; for (let i = 0; i < 9; i++) bot.push([new THREE.IcosahedronGeometry(0.2 + (i % 3) * 0.05, 1), 0xf0faff, { p: [0.72, 1.28, -0.46 + i * 0.115], s: [1, 1, 0.25] }]); g.add(luoi(bot, c, { vien: false })); g.visible = false; scene.add(g); this.g = g; this.bui = 0;
  }
  capNhat(tran, dt) {
    const s = tran.song, S = tran.san.song; if (s && s.t < S.bao) { const W = tran.san.w; this.v ??= this.he.vungBao({ kieu: 0, dai: W, rong: S.rong, mau: 0x5cc4f0 }); this.v.dat(-s.chieu * W / 2, s.z, s.chieu * Math.PI / 2, s.t / S.bao); } else if (this.v) { this.v.tat(); this.v = null; }
    const co = !!s && s.x !== null; this.g.visible = co; if (!co) return; this.g.position.set(s.x, 0, s.z); this.g.scale.set(1.3, 1.2, S.rong); this.g.rotation.y = 0; this.g.children.forEach(o => { o.scale.x = s.chieu; });
    if ((this.bui -= dt) <= 0) { this.bui = 0.05; for (let i = 0; i < 2; i++) this.he.bui(s.x - s.chieu, s.z + (Math.random() - 0.5) * S.rong, 1, { co: 0.5, mau: 0xdff4ff }); }
  }
  xoa() { this.v?.tat(); this.v = null; this.g.visible = false; }
}
