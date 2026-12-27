// Chất liệu truyện tranh: 2 tông sáng tối, viền mực, viền sáng ở mép.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const MUC = 0x14121f;
const tong = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0, 255, 255, 255, 255].flatMap(v => [v, v, v, 255])), 8, 1);
tong.minFilter = tong.magFilter = THREE.NearestFilter; tong.needsUpdate = true;

export function toon({ mau = 0xffffff, theoDinh = false, map = null, vien = null, doVien = 0.55, trong = false } = {}) {
  const m = new THREE.MeshToonMaterial({ color: mau, vertexColors: theoDinh, map, gradientMap: tong, transparent: trong });
  if (vien !== null) {
    m.defines = { ...m.defines, CO_SANG: 1 };
    m.userData.vien = { value: new THREE.Color(vien) }; m.userData.xam = { value: 0 };   // xam: 1 là mất hết màu (bị ngưng thời gian)
    m.onBeforeCompile = s => {
      s.uniforms.mauVien = m.userData.vien; s.uniforms.xam = m.userData.xam;
      s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float sang; varying float vSang;\nvoid main() { vSang = sang;');
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 mauVien; uniform float xam; varying float vSang;\nvoid main() {')
        .replace('#include <opaque_fragment>', `float vienSang = 1.0 - max(dot(normalize(vViewPosition), normal), 0.0);
        outgoingLight += mauVien * step(0.66, vienSang) * step(0.25, normal.y) * ${doVien.toFixed(2)};
        #if NUM_DIR_LIGHTS > 0
        vec3 Lb = directionalLights[0].direction; float nl = dot(normal, Lb), nh = max(dot(normal, normalize(Lb + normalize(vViewPosition))), 0.0);
        if (vSang > 1.5) outgoingLight *= 1.0 + 0.3 * smoothstep(0.80, 0.82, nh) * (1.0 - smoothstep(0.91, 0.93, nh)) * step(0.1, nl);   // vành sáng trên tóc
        else if (vSang > 0.0) outgoingLight += vSang * step(0.12, nl) * (0.2 * smoothstep(0.90, 0.92, nh) + 0.5 * smoothstep(0.972, 0.98, nh));  // vệt bóng kim loại, mép cứng
        #endif
        outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(0.3, 0.59, 0.11))) * vec3(0.84, 0.92, 1.12), xam);
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'vien' + doVien;
  }
  return m;
}

// Viền mực: vẽ mặt sau phồng ra theo pháp tuyến đã làm mượt, độ dày tính bằng điểm ảnh nên xa gần đều nhau.
export const khungHinh = { value: new THREE.Vector2(1, 1) }, doDayMuc = { value: 2.4 };
const muc = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { khung: khungHinh, day: doDayMuc, mau: { value: new THREE.Color(MUC) } },
  vertexShader: `attribute vec3 muot; uniform vec2 khung; uniform float day;
    void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * muot);
      p.xy += n.xy * day * 2.0 / khung * p.w; p.z += 0.0004 * p.w; gl_Position = p; }`,
  fragmentShader: 'uniform vec3 mau; void main(){ gl_FragColor = vec4(mau, 1.0);\n#include <colorspace_fragment>\n}',
});

/** Viền mực màu khác, cho người đang nổi điên (Khan). Mỗi lần gọi là một chất riêng */
export const mucMau = mau => { const m = muc.clone(); m.uniforms.khung = khungHinh; m.uniforms.day = doDayMuc; m.uniforms.mau = { value: new THREE.Color(mau) }; return m; };

// Độ bóng theo màu vật liệu: 0 vải, 0,3 da thuộc, 1 thép; 2 là tóc (vành sáng thay cho đốm).
const SANG = new Map(); export const doSang = o => { for (const k in o) SANG.set(+k, o[k]); };
/** Gộp nhiều khối [hình, màu, {p,r,s}] thành một lưới có màu theo đỉnh. */
export function gop(ds) {
  return mergeGeometries(ds.map(([g0, mau, o = {}]) => {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...(o.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]))), new THREE.Vector3(...(typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s || [1, 1, 1])));
    g.applyMatrix4(m);
    if (m.determinant() < 0) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) [a[i + 3 + k], a[i + 6 + k]] = [a[i + 6 + k], a[i + 3 + k]]; }
    if (o.phang || m.determinant() < 0) g.computeVertexNormals();
    const n = g.attributes.position.count, c = new THREE.Color(mau), mc = new Float32Array(n * 3);
    g.computeBoundingBox(); const y0 = g.boundingBox.min.y, yc = Math.max(1e-4, g.boundingBox.max.y - y0), P = g.attributes.position;
    for (let i = 0; i < n; i++) { const k = o.deu ? 1 : 0.86 + 0.14 * Math.min(1, (P.getY(i) - y0) / yc * 1.4); mc[i * 3] = c.r * k; mc[i * 3 + 1] = c.g * k; mc[i * 3 + 2] = c.b * k; }   // chân mỗi mảng tối hơn chút cho có khối
    g.setAttribute('sang', new THREE.BufferAttribute(new Float32Array(n).fill(o.sang ?? (mau.isColor ? 0 : SANG.get(mau) ?? 0)), 1));
    g.setAttribute('color', new THREE.BufferAttribute(mc, 3)); g.setAttribute('muot', lamMuot(g));
    return g;
  }));
}
function lamMuot(g) {
  const p = g.attributes.position, n = g.attributes.normal, t = new Map(), khoa = i => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`;
  for (let i = 0; i < p.count; i++) { const k = khoa(i), v = t.get(k) || [new THREE.Vector3(), new Set()], h = [n.getX(i), n.getY(i), n.getZ(i)].map(x => x.toFixed(2)).join(); if (!v[1].has(h)) { v[1].add(h); v[0].x += n.getX(i); v[0].y += n.getY(i); v[0].z += n.getZ(i); } t.set(k, v); }
  const a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) t.get(khoa(i))[0].clone().normalize().toArray(a, i * 3);
  return new THREE.BufferAttribute(a, 3);
}
export function luoi(ds, chat, { bong = true, vien = true } = {}) {
  const g = gop(ds), m = new THREE.Mesh(g, chat); m.castShadow = bong; m.receiveShadow = true;
  if (vien) { const v = new THREE.Mesh(g, muc); v.userData.laVien = true; m.add(v); }
  return m;
}

// ---- khối dựng hình ----
export const hop = (x, y, z, vat = 0.12) => {
  const v = Math.min(vat * Math.min(x, y, z) * 2, Math.min(x, y, z) * 0.45), s = new THREE.Shape(), a = x / 2 - v, b = y / 2 - v, o = v;
  s.moveTo(-a - o, -b); s.lineTo(-a, -b - o); s.lineTo(a, -b - o); s.lineTo(a + o, -b); s.lineTo(a + o, b); s.lineTo(a, b + o); s.lineTo(-a, b + o); s.lineTo(-a - o, b);
  const g = new THREE.ExtrudeGeometry(s, { depth: z - 2 * v, bevelEnabled: true, bevelThickness: v, bevelSize: v * 0.6, bevelOffset: -v * 0.6, bevelSegments: 1 });
  g.translate(0, 0, -z / 2 + v); return g;
};
export const tru = (r1, r2, h, n = 10) => new THREE.CylinderGeometry(r1, r2, h, n);
export const cau = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b);
export const nang = (r, h) => new THREE.CapsuleGeometry(r, h, 4, 10);
// tự đảo chiều nếu biên dạng khai từ trên xuống, để mặt ngoài luôn quay ra ngoài
export const tien = (ds, n = 12) => { const dt = ds.reduce((s, [x, y], i) => { const [a, b] = ds[(i + 1) % ds.length]; return s + x * b - a * y; }, 0); return new THREE.LatheGeometry((dt < 0 ? [...ds].reverse() : ds).map(p => new THREE.Vector2(...p)), n); };
export const tam = (ds, day, vat = 0.02) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(ds.map(p => new THREE.Vector2(...p))), { depth: day, bevelEnabled: vat > 0, bevelThickness: vat, bevelSize: vat, bevelSegments: 1 }); g.translate(0, 0, -day / 2); return g; };
export const non = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);
export { THREE };
