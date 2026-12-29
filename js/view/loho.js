// LỖ THỦNG THẬT TRÊN SÀN và BIỂN MÂY ĐI ĐƯỢC. Sàn các đảo là khối đặc; tấm vẽ ở đây xóa màu lẫn chiều sâu của sàn trong vùng thủng, nên biển mây dưới vực, người rơi, đá rơi hiện ra đúng như nhìn qua lỗ.
// Muốn chạy đúng thì sàn phải vẽ trước (renderOrder -10, đặt trong dao.js), lỗ vẽ ngay sau (-9), mọi thứ khác vẽ sau nữa.
import { THREE, NHE } from './toon.js';
const N = 14, NHIEU = `float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*4373.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }`, mau = c => ({ value: new THREE.Color(c) });
/** ds: [{x, z, r}] các hình tròn thủng (ngoai: thủng mọi chỗ NGOÀI hình tròn). dat(i, r) đổi bán kính. da: màu vách từ trên xuống; troi: màu nền trời; sau: vách dày mấy đv */
export function loHo(ds, { da = [0xcfccdc, 0x8b87a4, 0x5d587a], troi = 0x6f8cc9, sau = 1.7, vien = 0xf4e3b0, ngoai = false, rong = 0 } = {}) {
  const o = Array.from({ length: N }, (_, i) => new THREE.Vector4(ds[i]?.x ?? 0, ds[i]?.z ?? 0, ds[i]?.r ?? -1, 0)), u = { o: { value: o }, d0: mau(da[0]), d1: mau(da[1]), d2: mau(da[2]), troi: mau(troi), vien: mau(vien), H: { value: sau }, ngoai: { value: ngoai ? 1 : 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, depthFunc: THREE.AlwaysDepth, vertexShader: 'varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    fragmentShader: `uniform mat4 projectionMatrix; uniform vec4 o[${N}]; uniform vec3 d0,d1,d2,troi,vien; uniform float H,ngoai; varying vec3 w; ${NHIEU}
    float sd(vec2 p){ float d=1e3; for(int i=0;i<${N};i++) if(o[i].z>0.) d=min(d,length(p-o[i].xy)-o[i].z); d+=(ns(p*2.3)-.5)*.22; return ngoai>.5?-d:d; }
    void main(){ float e=sd(w.xz); if(e>0.) discard; vec3 r=normalize(w-cameraPosition), c=troi; vec2 k=r.xz/max(.05,-r.y); float hit=0.;
      for(int i=1;i<=16;i++){ float y=H*float(i)/16.; if(sd(w.xz+k*y)>0.){ hit=y; break; } }
      if(hit>0.){ vec2 q=w.xz+k*hit; float n=ns(q*3.+hit*2.)*.35, l=hit/H+n*.4-.1; c = l<.16?d0: l<.55?d1:d2; if(fract(hit*2.6+n)<.12) c*=.72; }
      if(e>-.07) c=vien; gl_FragColor=vec4(c,1.); vec4 P=projectionMatrix*viewMatrix*vec4(w+r/max(.05,-r.y)*hit,1.); gl_FragDepth = hit>0.||e>-.07 ? P.z/P.w*.5+.5 : 1.;\n#include <colorspace_fragment>\n}` });
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const q of ds) { a = Math.min(a, q.x - q.r); b = Math.max(b, q.x + q.r); c = Math.min(c, q.z - q.r); d = Math.max(d, q.z + q.r); } if (rong) { a = -rong; b = rong; c = -rong; d = rong; }
  const g = new THREE.Mesh(new THREE.PlaneGeometry(b - a + 0.6, d - c + 0.6).rotateX(-Math.PI / 2), m); g.position.set((a + b) / 2, 0.02, (c + d) / 2); g.renderOrder = -9; g.userData.lo = true; return Object.assign(g, { dat(i, r) { o[i].z = r; } });
}
/** Biển mây lấp kín các ô tròn: nhiều cụm mây chồng nhau, mỗi ô tự rung, tự tan thành từng cụm rồi rơi xuống vực, tự dâng lên lại.
 *  ds: [{x, z, r}]. dat(i, căng 0…1, rơi): rơi 0 là lành, 0…1 là đang rơi, 2 là mất hẳn, -1…0 là đang dâng lên */
export function bienMay(ds, { sang = 0xffffff, vua = 0xd3dff8, toi = 0x93a6e0, cang = 0x7d6fae } = {}) {
  const A = [], B = [], G = new THREE.InstancedBufferGeometry(), k = new THREE.IcosahedronGeometry(1, NHE ? 2 : 3); G.setAttribute('position', k.attributes.position); G.setAttribute('normal', k.attributes.normal); if (k.index) G.setIndex(k.index);
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, dat = (i, x, z, y, r, det) => { A.push(x, z, y, r); B.push(rnd(), i, det); };
  ds.forEach((q, i) => { const n = Math.round(q.r * q.r * (NHE ? 3.4 : 5.2)); dat(i, 0, 0, -0.42, q.r * 0.97, 0.14); for (let j = 0; j < n; j++) { const a = j * 2.39996 + i, l = q.r * 0.93 * Math.sqrt((j + 0.5) / n), r = 0.42 + rnd() * 0.36, m = l > q.r * 0.72; dat(i, Math.cos(a) * l, Math.sin(a) * l, (m ? -0.2 : -0.36) + rnd() * 0.12, r, 0.56 + rnd() * 0.16); } });
  G.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); G.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(B), 3)); G.instanceCount = B.length / 3;
  const c = Array.from({ length: N }, (_, i) => new THREE.Vector4(ds[i]?.x ?? 0, ds[i]?.z ?? 0, 0, 0)), u = { c: { value: c }, t: { value: 0 }, m0: mau(sang), m1: mau(vua), m2: mau(toi), m3: mau(cang) };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: `uniform vec4 c[${N}]; uniform float t; attribute vec4 a; attribute vec3 b; varying vec3 n, v; varying float cg, q;
    void main(){ int i=int(b.y+.5); vec4 C=c[i]; float s=b.x, k=1., y=a.z; vec2 g=C.xy+a.xy; cg=C.z; q=0.;
      y+=.05*sin(t*1.25+s*40.)-.16*cg; g+=.055*cg*cg*vec2(sin(t*52.+s*60.),cos(t*46.+s*90.));
      if(C.w>0.){ q=clamp(C.w*1.7-s*.7,0.,1.); y-=13.*q*q+.4*q; g+=normalize(a.xy+vec2(.01))*q*1.9; k=(1.-.72*q)*step(q,.995); } else if(C.w<0.){ float e=clamp((1.+C.w)*1.6-s*.6,0.,1.); e=e*e*(3.-2.*e); k=max(.001,e*(1.+.18*sin(e*3.14))); y-=(1.-e)*1.6; }
      vec3 p=position; p*=1.+.07*sin(p.x*5.+s*30.)*sin(p.z*6.+s*17.); p*=a.w*k; p.y*=b.z; n=normalize(normal*vec3(1.,1./b.z,1.)); vec3 w=vec3(g.x,y,g.y)+p; v=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `uniform vec3 m0,m1,m2,m3; uniform float t; varying vec3 n, v; varying float cg, q; ${NHIEU}
    void main(){ float l=dot(normalize(n),normalize(vec3(-.5,.78,.36)))*.5+.5; l+=(ns(v.xz*1.7+t*.05)-.5)*.16+clamp(v.y,-1.,.3)*.22; vec3 c=mix(m2,m1,smoothstep(.5,.6,l)); c=mix(c,m0,smoothstep(.87,.94,l)); c=mix(c,m3*(.75+.6*l),cg*.62); c=mix(c,m2,q*.25); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` });
  const g = new THREE.Mesh(G, m); g.frustumCulled = false; return Object.assign(g, { dat(i, cang, roi) { c[i].z = cang; c[i].w = roi; }, gio(t) { u.t.value = t; } });
}
/** Mặt dung nham chảy, lớn bằng cả vùng ngoài sân */
export function matNham(w, h) {
  const u = { t: { value: 0 }, nong: { value: 0 }, mo: { value: 1 } }, m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 p; void main(){ p=(modelMatrix*vec4(position,1.)).xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float t,nong,mo; varying vec2 p; ${NHIEU} void main(){ float b=mo*1.12-(ns(p*.5)*.72+ns(p*1.9+t*.4)*.28); if(b<0.) discard; vec2 q=p*.42+vec2(ns(p*.35+t*.08),ns(p*.35-t*.07+9.))*2.2; float n=ns(q+t*.12)*.62+ns(q*2.6-t*.2)*.38; vec3 c = n>.76?vec3(1.,.82,.36): n>.62?vec3(1.,.5,.1): n>.38?vec3(.85,.22,.05): vec3(.36,.06,.05); if(mo<1.&&b<.05) c=vec3(1.,.8,.4); gl_FragColor=vec4(c*(1.+nong),1.);\n#include <colorspace_fragment>\n}` });
  return Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), m), { gio(t, n = 0, mo = 1) { u.t.value = t; u.nong.value = n; u.mo.value = mo; } });
}
