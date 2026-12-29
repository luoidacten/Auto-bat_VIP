// Vật chung của trận 2 đấu 2: vòng hồn của người gục, hoa hồi máu, Ấn Võ Thần, dấu sức mạnh trên người giữ Ấn. Luật ở sim/sandoi.js.
import { THREE, toon, luoi, tam, tien, cau } from './toon.js';
import { BAN, DICH, ANH, thaHinh, laDich } from './hieuung.js';
import { LENH_DOI } from '../sim/naodoi.js';
import { DOI } from '../sim/sandoi.js';
import { keu } from './am.js';
import { VE } from './tuong/index.js';
const VANG = 0xffcf5a, mauPhe = p => p % 2 ? DICH : BAN;
/** Vòng tròn sàn: nen là đĩa mờ, con là cung còn lại, day là phần đã giữ được */
const chatVong = mau => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: new THREE.Color(mau) }, con: { value: 1 }, day: { value: 0 }, t: { value: 0 }, mo: { value: 1 }, ky: { value: 0 } }, vertexShader: 'varying vec2 p; void main(){ p=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 m; uniform float con,day,t,mo,ky; varying vec2 p; void main(){ float r=length(p); if(r>1.) discard; float a=atan(p.x,p.y)/6.28318; a=a<0.?a+1.:a; float v=0.; vec3 c=m;
    if(r>.9) v = a<con ? .95 : .22; else if(r>.84) v=0.; else { float g=step(.5,fract(a*12.+t*.12)); v=.13; if(r>.7&&r<.78) v = g>.5 ? .55 : .13; if(r<day*.84){ v=max(v,.46); if(r>day*.84-.05) { v=.95; c=mix(m,vec3(1.),.6); } } if(ky>.5 && r<.62){ float s=abs(p.x)*.55+abs(p.y); if(s<.2) v=.0; } }
    if(v<.01) discard; gl_FragColor=vec4(c,v*mo);\n#include <colorspace_fragment>\n}` });
const tamSan = (r, chat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), chat); m.rotation.x = -Math.PI / 2; m.position.y = 0.04; m.renderOrder = 2; return m; };
function dungHoa() {
  const g = new THREE.Group(), D = [], V = 0xf7a8c8; for (let i = 0; i < 6; i++) { const a = i * 1.047; D.push([cau(0.2, 9, 7), i % 2 ? V : 0xffc4da, { p: [Math.cos(a) * 0.22, 0.62, Math.sin(a) * 0.22], r: [0, -a, 0.5], s: [1.15, 0.42, 0.75] }]); }
  D.push([cau(0.14, 10, 8), 0xffe08a, { p: [0, 0.7, 0], s: [1, 0.8, 1] }], [tien([[0, 0], [0.05, 0], [0.035, 0.6], [0, 0.6]], 6), 0x5f8453]); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; D.push([cau(0.2, 8, 6), i % 2 ? 0x5f8453 : 0x6f9a5c, { p: [Math.cos(a) * 0.24, 0.12, Math.sin(a) * 0.24], r: [0, -a, 0.35], s: [1.4, 0.22, 0.6] }]); }
  g.add(luoi(D, toon({ theoDinh: true }))); const v = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.57, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7ff0a8, transparent: true, depthWrite: false })); v.position.y = 0.03; g.add(v); g.vong = v; return g;
}
function dungAn(r) {
  const g = new THREE.Group(), ch = chatVong(VANG); ch.uniforms.ky.value = 1; const s = tamSan(r, ch), kiem = luoi([[tam([[-0.13, 0.5], [0.13, 0.5], [0.16, 1.5], [0, 1.78], [-0.16, 1.5]], 0.07, 0.015), 0xeaf2ff], [tam([[-0.03, 0.55], [0.03, 0.55], [0.03, 1.4], [0, 1.52], [-0.03, 1.4]], 0.09, 0), VANG], [tam([[-0.44, 0.36], [0.44, 0.36], [0.36, 0.52], [-0.36, 0.52]], 0.13, 0.02), VANG], [tam([[-0.06, 0], [0.06, 0], [0.06, 0.36], [-0.06, 0.36]], 0.11, 0.01), 0x7a3f58], [cau(0.1, 8, 6), VANG, { p: [0, -0.04, 0] }]], toon({ theoDinh: true }));
  kiem.rotation.x = Math.PI; g.add(s, kiem); return Object.assign(g, { ch, kiem });
}
export class DoiVat {
  constructor(scene, he, gd) { this.s = scene; this.he = he; this.gd = gd; this.hon = new Map(); this.hoa = []; this.an = null; this.vong = []; this.t = 0; }
  dung(tran) { this.xoa(); const D = tran.doi; if (!D) return; this.hoa = D.hoa.map(h => { const g = dungHoa(); g.position.set(h.x, 0, h.z); g.scale.setScalar(0.001); this.s.add(g); return { g, k: 0 }; }); if (D.an) { this.an = dungAn(D.an.r); this.an.position.set(D.an.x, 0, D.an.z); this.s.add(this.an); }
    this.vong = tran.tuong.map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.9, 6), new THREE.MeshBasicMaterial({ color: VANG, transparent: true, opacity: 0.85, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; m.visible = false; m.renderOrder = 1; this.s.add(m); return m; }); }
  xoa() { for (const o of [...this.hon.values()].map(h => h.g)) { this.s.remove(o); thaHinh(o); } for (const o of [...this.hoa.map(h => h.g), this.an, ...this.vong]) if (o) { this.s.remove(o); thaHinh(o); } this.hon.clear(); this.hoa = []; this.an = null; this.vong = []; }
  moHon(h, u) {
    const g = new THREE.Group(), ch = chatVong(mauPhe(h.phe)), s = tamSan(h.r, ch), v = new THREE.Sprite(new THREE.SpriteMaterial({ map: ANH.tia, color: mauPhe(h.phe), transparent: true, depthWrite: false })), n = new THREE.Sprite(new THREE.SpriteMaterial({ map: ANH[VE[u.id].bong?.[0]] || ANH.sao4, color: 0xffffff, transparent: true, depthWrite: false })); v.renderOrder = n.renderOrder = 8; v.scale.setScalar(1.5); n.scale.setScalar(0.62); g.add(s, v, n); g.position.set(h.x, 0, h.z); this.s.add(g); this.hon.set(h.id, { g, ch, v, n });
  }
  capNhat(tran, hinh, dt) {
    const D = tran.doi; if (!D) return; this.t += dt; const con = new Set();
    for (const h of D.hon) { con.add(h.id); if (!this.hon.has(h.id)) this.moHon(h, tran.tuong[h.u]); const o = this.hon.get(h.id), U = o.ch.uniforms, y = 1.05 + Math.sin(this.t * 2.6) * 0.12 + h.dem / DOI.honCuu * 0.5; U.con.value = h.t / DOI.honGiay; U.day.value = h.dem / DOI.honCuu; U.t.value = this.t; U.mo.value = h.chan ? 0.35 + 0.35 * Math.sin(this.t * 22) : h.t < 3 && h.cuu === null ? 0.55 + 0.45 * Math.sin(this.t * 14) : 1; o.v.position.y = o.n.position.y = y; o.v.material.rotation += dt * 2; o.v.scale.setScalar(1.35 + 0.15 * Math.sin(this.t * 6)); if (h.cuu !== null && dt && Math.random() < dt * 14) this.he.hinh('sao4', 0xffffff, h.x + (Math.random() - 0.5) * 1.8, 0.2 + Math.random() * 1.2, h.z + (Math.random() - 0.5) * 1.8, 0.45, { song: 0.4, no: 0.5 }); }
    for (const [id, o] of this.hon) if (!con.has(id)) { this.s.remove(o.g); thaHinh(o.g); this.hon.delete(id); }
    this.hoa.forEach((o, i) => { const h = D.hoa[i], ngoai = Math.abs(h.x) > tran.bien.w || Math.abs(h.z) > tran.bien.h; o.k += ((h.co && !ngoai ? 1 : 0) - o.k) * (1 - Math.exp(-7 * dt)); o.g.visible = o.k > 0.02; o.g.scale.setScalar(Math.max(0.001, o.k * (1.15 + 0.05 * Math.sin(this.t * 3 + i)))); o.g.rotation.y = this.t * 0.6 + i; o.g.vong.material.opacity = 0.5 + 0.3 * Math.sin(this.t * 4 + i); });
    if (this.an) { const A = D.an, mo = tran.t >= A.mo, U = this.an.ch.uniforms, giu = A.giu / (A.can || DOI.anGiu), k = this.an.kiem; U.day.value = giu; U.con.value = mo ? 1 : Math.max(0, 1 - (A.mo - tran.t) / DOI.anHoi); U.t.value = this.t * (mo ? 2 : 0.4); U.mo.value = mo ? 1 : 0.4; U.m.value.setHex(giu > 0 && A.phe !== null ? mauPhe(A.phe) : VANG); k.position.y += ((mo ? 2.35 + 0.1 * Math.sin(this.t * 2) - giu * 0.5 : 1.78) - k.position.y) * (1 - Math.exp(-6 * dt)); k.rotation.y = this.t * (mo ? 1.4 + giu * 9 : 0); k.scale.setScalar(mo ? 1 : 0.86); }
    tran.tuong.forEach((u, i) => { const m = this.vong[i]; if (!m) return; m.visible = u.anT > 0 && u.mau > 0; if (!m.visible) return; m.position.set(hinh[i].x, 0.03, hinh[i].z); m.rotation.z = this.t * 1.6; m.material.opacity = u.anT < 1.5 ? 0.4 + 0.4 * Math.sin(this.t * 16) : 0.85; if (dt && Math.random() < dt * 9) this.he.hinh('sao4', VANG, hinh[i].x + (Math.random() - 0.5), 0.3 + Math.random() * 1.3, hinh[i].z + (Math.random() - 0.5), 0.5, { song: 0.4, no: 0.6 }); });
  }
}
/** Hình và tiếng của các sự kiện hai đấu hai và Lõi nâng cấp */
const HINH_LOI = { mat: '❓', thay: '❗', nham: '🎯', rinh: '🌫️', rut: '🏃', hoa: '🌺' };
const HINH_THE = { cho: '👀', vao: '⚔️', giu: '✊', rut: '🏃', cuu: '💚' };
export const XL_DOI = {
  loiBao(e, u, d, C) { if (laDich(e.u)) return; const h = HINH_LOI[e.ky]; C.gd.themSo(e.x, 2.9, e.z, h, '#ffffff', 1.1); (C.gd.bdn.loi ??= []).push({ x: e.x, z: e.z, h, luc: C.tran.t }); },             // lời báo của đồng đội: trên sân và trên bản đồ nhỏ
  theDoi(e, u, d, C) { if (e.the !== 'giu') C.gd.themSo(u.x, 2.75, u.z, HINH_THE[e.the], '#ffffff', 1.25); },                          // hai tướng đang bàn gì
  lenhDoi(e, u, d, C) { C.keu('lenh'); const p = LENH_DOI[e.lenh], q = e.d !== undefined ? C.tran.tuong[e.d] : null; for (const b of C.tran.tuong) if (b.phe === u.phe && b.mau > 0) C.gd.themSo(b.x, 2.6, b.z, `${p.hinh} ${p.ten.toUpperCase()}`, '#ffcf5a', 0.95); if (q) { C.he.vong(q.x, q.z, 0.8, 0xff5a4d, { song: 0.6, r0: 2.6 }); C.gd.themSo(q.x, 2.4, q.z, '🎯', '#ffffff', 1.4); } },
  khangKC(e, u, d, C) { C.gd.themSo(u.x, 2.4, u.z, 'KHÁNG KHỐNG CHẾ', '#ffe08a', 0.85); C.he.vong(u.x, u.z, 1.4, 0xffe08a, { song: 0.4 }); C.keu('tapTrung'); },
  honMoi(e, u, d, C) { C.he.vong(e.x, e.z, e.r, mauPhe(e.u), { song: 0.5 }); C.chu(u, 'CỨU ĐỒNG ĐỘI!', '#d5ecff', 0.85); },
  honCuu(e, u, d, C) { C.keu('tapTrung'); C.he.vong(u.x, u.z, 1.3, mauPhe(e.u), { song: 0.4 }); },
  honTan(e, u, d, C) { C.he.bui(e.x, e.z, 6, { co: 0.6, toa: 0.7, mau: 0x6a6488 }); },
  hoiSinh(e, u, d, C) { C.gd.bs?.ghiCuu(e.u ^ 2); C.keu('tuThan'); C.keu('hoi'); C.to(u, 'HỒI SINH!', '#9cf0b4', 1); C.he.no(e.x, 1, e.z, 0x9cf0b4, 2.2); C.he.vong(e.x, e.z, 2, 0xffffff, { song: 0.5 }); for (let i = 0; i < 9; i++) C.he.hinh('sao4', i % 2 ? 0xffffff : 0x9cf0b4, e.x + (Math.random() - 0.5) * 1.6, 0.2 + i * 0.22, e.z + (Math.random() - 0.5) * 1.2, 0.8, { song: 0.5, no: 0.6 }); C.san.hoReo(1.6); },
  hoaMoc(e, u, d, C) { C.he.vong(e.x, e.z, 0.9, 0x7ff0a8, { song: 0.5 }); C.he.vun(e.x, 0.3, e.z, 5, [0xffc4da, 0x7ff0a8], { toa: 1.2, len: 2.4, co: 0.07, song: 0.6 }); },
  hoaAn(e, u, d, C) { C.keu('hoi'); C.he.vun(e.x, 0.6, e.z, 12, [0xffc4da, 0xf7a8c8, 0xffe08a], { toa: 2.2, len: 3, co: 0.09, song: 0.7 }); C.he.vong(e.x, e.z, 1.2, 0x7ff0a8, { song: 0.4 }); },
  anGiu(e, u, d, C) { C.keu('goKhien'); C.gd.themSo(u.x, 2.5, u.z, 'GIỮ ẤN', '#ffcf5a', 0.9); },
  anXong(e, u, d, C) { C.keu('batTu'); C.to(u, 'ẤN VÕ THẦN!', '#ffcf5a', 1); C.he.no(u.x, 1.1, u.z, VANG, 2.2); C.he.vong(e.x, e.z, 2.6, VANG, { song: 0.5 }); C.he.vun(u.x, 0.6, u.z, 12, [VANG, 0xfff3c9], { toa: 2.6, len: 5, co: 0.09, song: 0.8 }); C.rung(4, 0.2); C.san.hoReo(1.4); },
  bida(e, u, d, C) { C.keu('hucTrung'); C.to(u, 'BI-DA!', '#9cf0b4', 0.95); C.he.no(u.x, 1, u.z, 0xffffff, 1.7); C.khung(0.08); C.rung(5, 0.16); },
  timSat(e, u, d, C) { C.keu('khienLen'); C.gd.themSo(u.x, 2.5, u.z, 'TIM SẮT', '#cfe4ff', 0.95); C.he.vong(u.x, u.z, 1.5, 0xcfe4ff, { song: 0.4 }); },
  bomGan(e, u, d, C) { C.keu('napDan'); const m = luoi([[cau(0.17, 12, 9), 0x2a2840], [tien([[0, 0], [0.06, 0], [0.06, 0.08], [0, 0.08]], 8), 0x8d97a8, { p: [0, 0.15, 0] }], [cau(0.05, 6, 5), 0xffb04a, { p: [0.02, 0.27, 0] }]], toon({ theoDinh: true })); C.he.them(m, e.giay, p => { m.position.set(u.x, 2 + 0.08 * Math.sin(p * 40), u.z); m.scale.setScalar(1 + 0.35 * Math.max(0, Math.sin(p * p * 60))); }); },
  bomNo(e, u, d, C) { C.keu('noBan'); C.he.no(e.x, 1.2, e.z, 0xff9a3d, 1.9); C.he.vong(e.x, e.z, 1.6, 0xff9a3d, { song: 0.35 }); C.he.bui(e.x, e.z, 6, { co: 0.7, toa: 1.1, y: 0.8 }); C.rung(3, 0.14); },
  btDieu(e, u, d, C) { C.keu('phunLua'); C.keu('tuThan'); C.to(u, 'BẤT TỬ ĐIỂU!', '#ff9a3d', 1); C.he.hinhSan('ung', 0xffa04d, u.x, 1.3, u.z, 0, 3.4, { song: 0.7, di: 0 }); C.he.no(u.x, 1, u.z, 0xff9a3d, 2.4); C.he.vong(u.x, u.z, 2.2, 0xffcf5a, { song: 0.5 }); C.he.vun(u.x, 0.5, u.z, 16, [0xffe08a, 0xff9a3d, 0xff5a2a], { toa: 2.4, len: 6, co: 0.1, song: 0.9 }); C.toi(0.35); },
  olBan(e, u, d, C) { C.keu('hoi'); C.he.vong(e.x, e.z, 1.2, 0xffe9a8, { song: 0.4 }); for (let i = 0; i < 4; i++) C.he.hinh('sao4', 0xffe9a8, e.x + (Math.random() - 0.5), 0.4 + i * 0.3, e.z + (Math.random() - 0.5), 0.6, { song: 0.4, no: 0.6 }); },
};
