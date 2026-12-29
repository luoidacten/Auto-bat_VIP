// Chất liệu: ba tông chuyển mềm, da ửng ấm, tóc có sợi, thép có phản chiếu, viền mực mảnh ăn theo màu từng mảng.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const MUC = 0x14121f;
const muotB = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// bậc sáng: tối → nửa sáng quanh đường giáp bóng → sáng hẳn, chuyển mềm nên khối nhìn tròn
const tong = new THREE.DataTexture(new Uint8Array(Array.from({ length: 256 }, (_, i) => { const x = i / 255, v = Math.round(255 * (0.58 * muotB(0.46, 0.54, x) + 0.42 * muotB(0.62, 0.86, x))); return [v, v, v, 255]; }).flat()), 256, 1);
tong.minFilter = tong.magFilter = THREE.LinearFilter; tong.needsUpdate = true;

const NHIEU = `float bam(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float nhieu(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(bam(i), bam(i + vec3(1,0,0)), f.x), mix(bam(i + vec3(0,1,0)), bam(i + vec3(1,1,0)), f.x), f.y), mix(mix(bam(i + vec3(0,0,1)), bam(i + vec3(1,0,1)), f.x), mix(bam(i + vec3(0,1,1)), bam(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
/** Sương mù: ảnh sáng tối của sân (suongve.js ghi), mọi chất tô 2 tông đều đọc. `bat` chỉ là 1 trong lúc vẽ cảnh trận đấu */
export const SW = { anh: { value: null }, khung: { value: new THREE.Vector4(0, 0, 1, 1) }, bat: { value: 0 } }; { const t = new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat); t.needsUpdate = true; SW.anh.value = t; }
const phuSuong = s => {
  s.uniforms.swAnh = SW.anh; s.uniforms.swKhung = SW.khung; s.uniforms.swBat = SW.bat;
  s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vSw;\nvoid main() {').replace('#include <project_vertex>', `#include <project_vertex>
    { vec4 q = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
      q = instanceMatrix * q;
    #endif
    vSw = (modelMatrix * q).xz; }`);
  s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D swAnh; uniform vec4 swKhung; uniform float swBat; varying vec2 vSw;\nvoid main() {').replace('#include <opaque_fragment>', `#include <opaque_fragment>
    if (swBat > 0.5) { float sw = smoothstep(0.04, 0.96, texture2D(swAnh, (vSw - swKhung.xy) * swKhung.zw).r); vec3 c = gl_FragColor.rgb, x = vec3(dot(c, vec3(0.3, 0.59, 0.11))); gl_FragColor.rgb = mix(mix(x, c, 0.5) * vec3(0.19, 0.22, 0.34) + vec3(0.004, 0.006, 0.016), c, sw); }`);
};
export function toon({ mau = 0xffffff, theoDinh = false, map = null, vien = null, doVien = 0.55, trong = false, ngoai = false } = {}) {
  const m = new THREE.MeshToonMaterial({ color: mau, vertexColors: theoDinh, map, gradientMap: tong, transparent: trong });
  if (vien !== null) {
    m.defines = { ...m.defines, CO_SANG: 1 };
    m.userData.vien = { value: new THREE.Color(vien) }; m.userData.xam = { value: 0 };   // xam: 1 là mất hết màu (bị ngưng thời gian)
    m.onBeforeCompile = s => { phuSuong(s);
      s.uniforms.mauVien = m.userData.vien; s.uniforms.xam = m.userData.xam;
      s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float sang; varying float vSang; varying vec3 vP;\nvoid main() { vSang = sang; vP = position;');
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 mauVien; uniform float xam; varying float vSang; varying vec3 vP;\n' + NHIEU + 'void main() {')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        #if NUM_DIR_LIGHTS > 0
        if (vSang > 2.5) normal = normalize(mix(normal, directionalLights[0].direction, 0.36));      // da: bóng đổ nhẹ, mặt không bị cắt đôi
        #endif`)
        .replace('#include <opaque_fragment>', `vec3 nhinV = normalize(vViewPosition), mauG = diffuseColor.rgb; float mep = 1.0 - max(dot(nhinV, normal), 0.0);
        outgoingLight += mauVien * smoothstep(0.56, 0.80, mep) * smoothstep(0.05, 0.5, normal.y) * ${(doVien * 0.8).toFixed(2)};
        #if NUM_DIR_LIGHTS > 0
        vec3 Lb = directionalLights[0].direction; float nl = dot(normal, Lb), nh = max(dot(normal, normalize(Lb + nhinV)), 0.0);
        if (vSang > 2.5) {                                                                            // da: ửng hồng ở chỗ giáp bóng, bóng dầu nhẹ
          outgoingLight += mauG * vec3(0.26, 0.05, 0.02) * smoothstep(-0.2, 0.15, nl) * (1.0 - smoothstep(0.15, 0.6, nl)); outgoingLight += vec3(0.09, 0.07, 0.06) * smoothstep(0.93, 0.99, nh);
        } else if (vSang > 1.5) {                                                                     // tóc: sợi dọc và vành sáng răng cưa
          float a = atan(vP.x, vP.z + 0.03), s1 = 0.5 + 0.5 * sin(a * 31.0 + 2.2 * sin(a * 11.0) + vP.y * 3.0), s2 = 0.5 + 0.5 * sin(a * 77.0 - vP.y * 5.0), v = nh + (s1 - 0.5) * 0.07;
          outgoingLight *= 0.84 + 0.20 * s1 + 0.07 * s2; outgoingLight += (mauG * 0.6 + 0.07) * smoothstep(0.82, 0.87, v) * (1.0 - smoothstep(0.92, 0.965, v)) * smoothstep(0.0, 0.25, nl);
        } else if (vSang > 1.04) {                                                                    // kim loại nặng (thep.js): sơn sờn cạnh lòi thép, xước, dầu bám, phản chiếu gắt
          float canh = clamp((vSang - 1.1) / 0.3, 0.0, 1.0), n1 = nhieu(vP * 7.0), n2 = nhieu(vP * 26.0), xu = nhieu(vec3(vP.x * 9.0 + vP.y * 58.0, vP.y * 9.0 - vP.z * 52.0, vP.z * 7.0 + vP.x * 44.0));
          float mon = smoothstep(0.44, 0.64, canh * 0.60 + n1 * 0.26 + n2 * 0.16 - 0.10), xuoc = smoothstep(0.80, 0.86, xu) * smoothstep(0.50, 0.68, n1) * 0.8, dau = smoothstep(0.38, 0.78, n1 * 0.7 + n2 * 0.3) * (1.0 - canh);
          float lum = dot(mauG, vec3(0.3, 0.59, 0.11)), do_ = dot(outgoingLight, vec3(0.3334)) / max(0.02, dot(mauG, vec3(0.3334)));
          vec3 tran = mix(mauG * 1.5, vec3(0.17 + lum * 1.05) * vec3(0.96, 1.0, 1.08), 0.55) * 1.15, son = mauG * (0.80 + 0.34 * n2); son = mix(son, mauG * vec3(0.40, 0.33, 0.30), dau * 0.62); son = mix(son, tran, clamp(mon + xuoc * 0.55, 0.0, 1.0));
          float ry = reflect(-nhinV, normal).y, pc = 0.50 + 0.52 * smoothstep(-0.35, 0.02, ry) - 0.46 * smoothstep(0.06, 0.20, ry) + 0.80 * smoothstep(0.38, 0.82, ry);
          outgoingLight = son * do_ * mix(1.0, pc, 0.92); outgoingLight += mix(mauG, vec3(1.0), 0.45) * (0.45 + 0.55 * mon) * (0.55 + 0.7 * n2) * smoothstep(0.0, 0.2, nl) * (0.30 * smoothstep(0.78, 0.92, nh) + 0.85 * smoothstep(0.955, 0.98, nh));
        } else if (vSang > 0.0) {                                                                     // thép, da thuộc: phản chiếu trời đất, đốm sáng
          float ry = reflect(-nhinV, normal).y, kl = smoothstep(0.35, 1.0, vSang), pc = 0.62 + 0.55 * smoothstep(-0.25, 0.05, ry) - 0.34 * smoothstep(0.10, 0.22, ry) + 0.62 * smoothstep(0.42, 0.80, ry);
          outgoingLight *= mix(1.0, pc, kl * 0.75); outgoingLight += vSang * smoothstep(0.0, 0.2, nl) * (0.16 * smoothstep(0.84, 0.95, nh) + 0.62 * smoothstep(0.962, 0.985, nh));
        } else outgoingLight *= 0.95 + 0.075 * (0.5 + 0.5 * sin(vP.y * 34.0 + 1.8 * sin(vP.x * 19.0) + vP.z * 23.0));      // vải: nếp mờ
        #endif
        outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(0.3, 0.59, 0.11))) * vec3(0.84, 0.92, 1.12), xam);
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'vien4' + doVien;
  } else if (!ngoai) { m.onBeforeCompile = phuSuong; m.customProgramCacheKey = () => 'sw1'; }
  return m;
}

// Viền mực: vẽ mặt sau phồng ra theo pháp tuyến đã làm mượt, độ dày tính bằng điểm ảnh nên xa gần đều nhau. Màu mực pha theo màu mảng đang viền.
export const khungHinh = { value: new THREE.Vector2(1, 1) }, doDayMuc = { value: 1.6 };
const muc = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { khung: khungHinh, day: doDayMuc, mau: { value: new THREE.Color(MUC) }, pha: { value: 1 } },
  vertexShader: `attribute vec3 muot; attribute vec3 color; uniform vec2 khung; uniform float day; varying vec3 vC;
    void main(){ vC = color; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * muot);
      p.xy += n.xy * day * 2.0 / khung * p.w; p.z += 0.0004 * p.w; gl_Position = p; }`,
  fragmentShader: 'uniform vec3 mau; uniform float pha; varying vec3 vC; void main(){ gl_FragColor = vec4(mix(mau, mau * 0.6 + vC * vC * 0.16, pha), 1.0);\n#include <colorspace_fragment>\n}',
});

/** Viền mực màu khác, cho người đang nổi điên (Khan). Mỗi lần gọi là một chất riêng */
export const mucMau = mau => { const m = muc.clone(); m.uniforms.khung = khungHinh; m.uniforms.day = doDayMuc; m.uniforms.mau = { value: new THREE.Color(mau) }; m.uniforms.pha = { value: 0 }; return m; };

// Độ bóng theo màu vật liệu: 0 vải, 0,3 da thuộc, 1 thép; 2 là tóc (sợi và vành sáng), 3 là da người.
const SANG = new Map(); export const doSang = o => { for (const k in o) SANG.set(+k, o[k]); };
/** Gộp nhiều khối [hình, màu, {p,r,s}] thành một lưới có màu theo đỉnh. */
export function gop(ds) {
  return mergeGeometries(ds.map(([g0, mau, o = {}]) => {
    let g = o.phang && g0.index ? g0.toNonIndexed() : g0.clone(); const vat = g.attributes.canh?.array;                 // mặt vát của khối thép
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.morphAttributes = {}; g.clearGroups(); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...(o.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]))), new THREE.Vector3(...(typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s || [1, 1, 1])));
    g.applyMatrix4(m);
    if (m.determinant() < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } }
    if (o.phang) g.computeVertexNormals();
    const n = g.attributes.position.count, c = new THREE.Color(mau), mc = new Float32Array(n * 3);
    g.computeBoundingBox(); const y0 = g.boundingBox.min.y, yc = Math.max(1e-4, g.boundingBox.max.y - y0), P = g.attributes.position;
    for (let i = 0; i < n; i++) { const k = o.deu ? 1 : 0.8 + 0.2 * muotB(0, 0.75, (P.getY(i) - y0) / yc); mc[i * 3] = c.r * k; mc[i * 3 + 1] = c.g * k; mc[i * 3 + 2] = c.b * k; }   // chân mỗi mảng tối hơn chút cho có khối
    g.setAttribute('sang', new THREE.BufferAttribute(new Float32Array(n).fill(o.sang ?? (mau.isColor ? mau.sang ?? 0 : SANG.get(mau) ?? 0)), 1)); if (vat) { const s = g.attributes.sang.array; for (let i = 0; i < n; i++) if (s[i] > 1.04 && s[i] < 1.5) s[i] += 0.3 * vat[i]; }
    g.setAttribute('color', new THREE.BufferAttribute(mc, 3)); g.setAttribute('muot', lamMuot(g));
    return g;
  }));
}
function lamMuot(g) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, N = p.length / 3, t = new Map(), k = new Float64Array(N), Q = x => Math.round(x * 2e3) + 65536;
  for (let i = 0; i < N; i++) { const a = i * 3, q = k[i] = (Q(p[a]) * 131072 + Q(p[a + 1])) * 131072 + Q(p[a + 2]); let v = t.get(q); if (!v) t.set(q, v = [0, 0, 0, []]); let co = false; for (const h of v[3]) if (n[a] * h[0] + n[a + 1] * h[1] + n[a + 2] * h[2] > 0.995) { co = true; break; } if (!co) { v[3].push([n[a], n[a + 1], n[a + 2]]); v[0] += n[a]; v[1] += n[a + 1]; v[2] += n[a + 2]; } }
  const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const v = t.get(k[i]), l = Math.hypot(v[0], v[1], v[2]) || 1; a[i * 3] = v[0] / l; a[i * 3 + 1] = v[1] / l; a[i * 3 + 2] = v[2] / l; }
  return new THREE.BufferAttribute(a, 3);
}
export function luoi(ds, chat, { bong = true, vien = true } = {}) {
  const g = gop(ds), m = new THREE.Mesh(g, chat); m.castShadow = bong; m.receiveShadow = true;
  if (vien) { const v = new THREE.Mesh(g, muc); v.userData.laVien = true; m.add(v); }
  return m;
}

// ---- khối dựng hình: cạnh nào cũng bo tròn, mặt cong trơn ----
/** Hộp bo tròn. vat: độ bo 0..0,5 */
export const hop = (x, y, z, vat = 0.12) => {
  const nho = Math.min(x, y, z), r = Math.min(nho * 0.49, nho * (0.14 + vat * 1.05)), n = nho > 0.09 ? 5 : 3, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), P = g.attributes.position, N = g.attributes.normal, h = [x / 2 - r, y / 2 - r, z / 2 - r], k = (n - 1) / 2;
  for (let i = 0; i < P.count; i++) { let d = [0, 0, 0], t = [0, 0, 0]; for (let j = 0; j < 3; j++) { const v = Math.round((P.getComponent(i, j) + 0.5) * n) - n / 2, a = Math.abs(v) - 0.5, s = Math.sign(v); t[j] = s * h[j]; d[j] = s * a / k; } const l = Math.hypot(...d) || 1; for (let j = 0; j < 3; j++) { d[j] /= l; P.setComponent(i, j, t[j] + d[j] * r); N.setComponent(i, j, d[j]); } }
  return g;
};
/** Máy chạm (điện thoại): ít mặt hơn khoảng một phần ba, nhìn ở cỡ màn đó không khác */
export const NHE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, it_ = n => NHE ? Math.max(6, Math.round(n * 0.7)) : n;
const tronHon = (r, n, it, nh) => n < 7 ? n : r < 0.03 ? Math.max(n, it_(it)) : Math.max(n, it_(nh));
export const tru = (r1, r2, h, n = 10) => new THREE.CylinderGeometry(r1, r2, h, tronHon(Math.max(r1, r2), n, 8, 16));
export const cau = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a < 7 ? Math.max(a, 8) : tronHon(r, a, 10, r > 0.12 ? 22 : 14), a < 7 ? Math.max(b, 6) : Math.max(b, it_(r > 0.12 ? 15 : r > 0.05 ? 10 : 7)));
export const nang = (r, h) => new THREE.CapsuleGeometry(r, h, NHE ? 3 : 5, it_(14));
// tự đảo chiều nếu biên dạng khai từ trên xuống, để mặt ngoài luôn quay ra ngoài
export const tien = (ds, n = 12) => { const dt = ds.reduce((s, [x, y], i) => { const [a, b] = ds[(i + 1) % ds.length]; return s + x * b - a * y; }, 0); return new THREE.LatheGeometry((dt < 0 ? [...ds].reverse() : ds).map(p => new THREE.Vector2(...p)), n < 7 ? n : Math.max(n, it_(22))); };
export const tam = (ds, day, vat = 0.02) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(ds.map(p => new THREE.Vector2(...p))), { depth: day, bevelEnabled: vat > 0, bevelThickness: vat, bevelSize: vat, bevelSegments: vat > 0.004 ? 2 : 1 }); g.translate(0, 0, -day / 2); return toCreasedNormals(g, 0.85); };
/** Chóp cong như ngọn lửa, lọn tóc: đáy tròn, thuôn dần về ngọn */
export const non = (r, h, n = 8) => new THREE.LatheGeometry([[0, 0], [0.8, 0], [0.97, 0.05], [0.95, 0.2], [0.8, 0.42], [0.57, 0.64], [0.3, 0.83], [0.1, 0.95], [0, 1]].map(([x, y]) => new THREE.Vector2(x * r, (y - 0.5) * h)), n < 4 ? n : Math.max(n, 9));
/** Khối thịt: mặt cong trơn đi qua các vòng elip [y, nửa ngang, nửa sâu, lệch trước, lệch ngang, độ vuông 2..5]. truc 'z' thì y là chiều dài về phía trước; truc 'x' thì y chạy ngang, hai số sau là [nửa sâu, nửa cao] */
export function khoi(ds, { n = 16, m = 3, truc = 'y' } = {}) {
  n = it_(n); if (NHE && m > 2) m--;
  const V = ds.map(d => [d[0], d[1], d[2], d[3] || 0, d[4] || 0, d[5] || 2]), P = [], I = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), L = [];
  for (let i = 0; i < V.length - 1; i++) for (let j = 0; j < m; j++) { const a = V[Math.max(0, i - 1)], b = V[i], c = V[i + 1], d = V[Math.min(V.length - 1, i + 2)], t = j / m; L.push(b.map((_, k) => k === 0 || k > 2 ? k === 0 ? b[0] + (c[0] - b[0]) * t : cr(a[k], b[k], c[k], d[k], t) : Math.max(0.001, cr(a[k], b[k], c[k], d[k], t)))); } L.push(V[V.length - 1]);
  const them = (x, y, z) => truc === 'z' ? P.push(x, z, y) : truc === 'x' ? P.push(y, z, x) : P.push(x, y, z), mu = L[0][0] > L[L.length - 1][0];
  for (const [y, rx, rz, dz, dx, e] of L) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), q = 2 / Math.max(1.2, e); them(dx + rx * Math.sign(s) * Math.abs(s) ** q, y, dz + rz * Math.sign(c) * Math.abs(c) ** q); }
  const lat = (truc === 'z') !== mu, day = (a, b, c) => lat ? I.push(a, c, b) : I.push(a, b, c);
  for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, c = a + n, d = b + n; day(a, b, d); day(a, d, c); }
  const A = P.length / 3; them(L[0][4], L[0][0], L[0][3]); const B = A + 1, z = L.length - 1; them(L[z][4], L[z][0], L[z][3]); for (let i = 0; i < n; i++) { const k = (i + 1) % n; day(A, k, i); day(B, z * n + i, z * n + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** Ống cong qua các điểm, thuôn từ r0 về r1 (ngón tay, lọn tóc, sừng) */
export function ongCong(ds, r0, r1 = r0, { n = 7, m = 6, det = 1 } = {}) {
  const c = new THREE.CatmullRomCurve3(ds.map(d => new THREE.Vector3(...d))), g = new THREE.TubeGeometry(c, m, 1, n, false), P = g.attributes.position, q = new THREE.Vector3();
  for (let j = 0; j <= m; j++) { const t = j / m; c.getPointAt(t, q); const r = (r0 + (r1 - r0) * t) * (j === m ? 0.35 : 1); for (let i = 0; i <= n; i++) { const k = j * (n + 1) + i; P.setXYZ(k, q.x + (P.getX(k) - q.x) * r, q.y + (P.getY(k) - q.y) * r * det, q.z + (P.getZ(k) - q.z) * r); } } g.computeVertexNormals(); return g;
}
export { THREE };
