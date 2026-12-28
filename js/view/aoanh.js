// HÌNH ẢO ẢNH: mượn đúng mẫu 3D của tướng, chạy và vung tay như thật. Dấu để nhận ra: bóng và vòng chân nhạt hơn. Rối Đen là bản nhuộm tím treo dây.
import { THREE } from './toon.js';
import { HoatHinh, layTuThe, lacDai } from './rig.js';
import { VE } from './tuong/index.js';
import { BAN, DICH } from './hieuung.js';
import { goc, lechGoc } from '../sim/toan.js';
import { CO_TUONG } from './tuonghinh.js';
const KHO = new Map(), ds = id => KHO.get(id) || KHO.set(id, []).get(id);
function tao(id) {
  const [i, dg] = id.split(':'), m = dg ? VE[i].dang[dg]() : VE[i].dung(), g = new THREE.Group(), than = new THREE.Group(); than.add(m.goc); than.scale.setScalar(CO_TUONG); than.traverse(o => { o.castShadow = false; });
  const bong = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: 0x14121f, transparent: true, opacity: 0.16, depthWrite: false })), vong = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.68, 40), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false }));
  for (const [o, y] of [[bong, 0.022], [vong, 0.025]]) { o.rotation.x = -Math.PI / 2; o.position.y = y; o.renderOrder = 1; g.add(o); } g.add(than); return { id, m, g, than, vong, bong, hh: new HoatHinh(m, m.bo), mo: 1 };
}
/** Dựng sẵn n bản để lúc phân thân không bị khựng hình */
export const dungSanAnh = (id, n) => { if (VE[id.split(':')[0]]) while (ds(id).length < n) ds(id).push(tao(id)); };
function mo(o, v) { if (Math.abs(o.mo - v) < 0.01) return; o.mo = v; o.than.traverse(q => { if (q.userData.laVien) q.visible = v > 0.95; else if (q.material && !q.userData.giuMo) { q.material.userData.trong0 ??= q.material.transparent; q.material.transparent = v < 0.99 || q.material.userData.trong0; q.material.opacity = v; } }); }
function dung(C, v, roi) {
  const id = VE[v.cua] ? v.cua : 'valerius', kho = v.dangAnh && VE[id].dang?.[v.dangAnh] ? id + ':' + v.dangAnh : id, o = ds(kho).pop() || tao(kho), { m, hh, than } = o, B = m.bo, u = C.tran.tuong[v.u], that = C.tran.tuong.find(q => q.id === id) || u, phe = C.hinh?.[0]?.nhinPhe ?? null, gia = Object.create(that, { gay: { value: null, writable: true }, tang: { value: 0, writable: true }, vang: { value: 0, writable: true } }), h = { goc: than, m, hh, g: v.g, thang: false };
  const bong = o.bong.material; o.g.visible = true; let t = v.id * 1.3, chop = 1.5, day = null, hong = false; o.vong.material.color.setHex(v.u % 2 ? DICH : BAN); m.chat.color.setRGB(...(roi ? [0.42, 0.3, 0.6] : v.hon ? [0.62, 0.86, 1] : [1, 1, 1])); m.chat.emissive.setRGB(...(roi ? [0.09, 0.01, 0.17] : v.hon ? [0.18, 0.3, 0.42] : [0, 0, 0])); mo(o, v.hon ? 0.5 : roi || v.u !== phe || v.nhuThat || v.thanh ? 1 : 0.55);
  if (roi) { day = new THREE.Group(); for (const [x, z] of [[0.34, 0.1], [-0.34, 0.1], [0.1, -0.1], [-0.1, -0.1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 3.4, 4), new THREE.MeshBasicMaterial({ color: 0xc060ff, transparent: true, opacity: 0.7, depthWrite: false })); l.geometry.userData.rieng = true; l.position.set(x, 2.9, z); l.rotation.z = -x * 0.12; day.add(l); } o.g.add(day); }
  than.rotation.set(0, v.g, 0); than.position.set(0, 0, 0); than.scale.setScalar(CO_TUONG); hh.ap(B.dung, 1);
  return { g: o.g, cao: m.cao * CO_TUONG,
    cap(dt, w) {
      t += dt; const lo = w.lo ? 0.5 : 1; if (w.lo && !hong) mo(o, 0.5 * lo); h.g += lechGoc(w.g, h.g) * (1 - Math.exp(-15 * dt)); than.rotation.y = h.g; const c = Math.cos(h.g), s = Math.sin(h.g), vx = w.vx || 0, vz = w.vz || 0, vt = vx * s + vz * c, vn = vx * c - vz * s, k = w.chem ? C.tran.t - w.chem : 9, danh = k < 0.52;
      if (!hong && m.nhip) try { gia.g = w.g; gia.x = w.x; gia.z = w.z; m.nhip(gia, dt, h); } catch { hong = true; }
      hh.capNhat(dt, danh ? layTuThe(B.danh[Math.floor(w.chem * 1.7) % 2], k < 0.2 ? k / 0.2 : 1 + (k - 0.2) / 0.32) : B.dung, { nhanh: danh ? 45 : 16, vt, vn, giuChan: danh && !vt && !vn, t });
      if (roi) { m.k.dau.rotation.x += 0.34 + Math.sin(t * 2.3) * 0.1; m.k.dau.rotation.z += 0.2 * Math.sin(t * 1.7); than.position.y = 0.05 + Math.abs(Math.sin(t * 5)) * 0.06; day.rotation.y = h.g; day.visible = !w.lao; } if (v.hon) { than.position.y = 0.22 + Math.sin(t * 2.2) * 0.08; m.k.dau.rotation.x += 0.3; } chop -= dt; if (chop < -0.11) chop = 2 + (t * 7.3 % 1) * 3;
      const d = C.tran.dich(C.tran.tuong[w.u]), ld = lechGoc(goc(w, d), h.g); m.mat(roi ? 'choang' : v.hon ? 'hoang' : 'quyet', { nhin: { x: roi ? t % 2 : Math.max(-1, Math.min(1, Math.sin(ld) * 1.5)), y: 0.2 }, chop: chop < 0 }); if (dt) for (const q of m.dai) lacDai(q, dt, vt, vn, 0, t); m.capNhatDay?.(0, false, 0);
      const ra = Math.min(1, w.t * 7); than.scale.setScalar(CO_TUONG * (0.6 + 0.4 * ra)); o.vong.material.opacity = (w.nhuThat || w.thanh ? 0.9 : 0.42) * ra; bong.opacity = w.nhuThat || w.thanh ? 0.34 : 0.16; o.g.visible = !(w.anMat > C.tran.t); },
    trung() { hh.giat = 0.7; },
    tat(vi) { if (day) o.g.remove(day); ds(kho).push(o); if (vi !== 'cuop') C.he.bui(v.x, v.z, 5, { co: 0.6, toa: 0.5, y: 0.7, mau: roi ? 0x3a1a56 : u.gt.mau }); } };
}
export const VAT_ANH = { aoAnh: (C, v) => dung(C, v, false), roiDen: (C, v) => dung(C, v, true), lungSen: (C, v) => dung(C, v, false) };                 // lungSen: người ở thời đại kia đứng tựa lưng trong Liên Hoa Thời Không
