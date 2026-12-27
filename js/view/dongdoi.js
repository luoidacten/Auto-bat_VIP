// HÌNH ĐỒNG ĐỘI TỰ ĐÁNH: gắn mẫu người dựng sẵn vào một vật trên sân, lo hướng mặt, bước chân, đòn vung, thanh máu nhỏ.
import { THREE } from './toon.js';
import { HoatHinh, layTuThe } from './rig.js';
import { BAN, DICH } from './hieuung.js';
import { lechGoc } from '../sim/toan.js';
const tamGiac = (w, h, c, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true })); m.renderOrder = z; m.geometry.userData.rieng = true; return m; };
/** o: { co, caoThanh, rongThanh, vong: bán kính vòng chân, da: đà vung giống bên luật, khoa(w, V) → [động tác, tiến độ] riêng, mat(w, V) → tên nét mặt, xuat: kiểu xuất hiện 'roi' | 'hien', moi(dt, w, o) chạy thêm mỗi khung, vo(C, w, vi) lúc tan } */
export function hinhDongDoi(C, v, u, m, { co = 0.84, caoThanh = 2.4, rongThanh = 1, vong = 0.55, da = 0.22, khoa, mat, xuat = 'hien', moi, vo } = {}) {
  const hh = new HoatHinh(m, m.bo), g = new THREE.Group(), mau = u.ben % 2 ? DICH : BAN; g.add(m.goc); let G = v.g, t = u.ben, chop = 0, lon = co, chopMat = 1.5; const r = new THREE.Mesh(new THREE.RingGeometry(vong, vong + 0.09, 32), new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: 0.75, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.y = 0.03; r.renderOrder = 1; r.geometry.userData.rieng = true; g.add(r);
  const nen = tamGiac(rongThanh + 0.08, 0.14, 0x14121f, 20), ruot = tamGiac(rongThanh, 0.085, mau, 21), cot = new THREE.Group(); cot.add(nen, ruot); cot.position.y = caoThanh; g.add(cot);
  return { g, m, hh, trung() { chop = 1; hh.giat = 0.35; }, cap(dt, w) {
    t += dt; const V = w.viec, p = Math.min(1, w.t / 0.4); lon += (co * (w.to ? w.toCo || 1.35 : 1) - lon) * Math.min(1, dt * 9); m.goc.scale.setScalar(lon * (xuat === 'hien' ? 0.2 + 0.8 * p : 1)); m.goc.position.y = (w.cao || 0) + (xuat === 'roi' ? (1 - p) * (1 - p) * 7 : 0);
    G += lechGoc(w.g, G) * (1 - Math.exp(-14 * dt)); m.goc.rotation.y = G; cot.position.y = (caoThanh * lon / co) + (w.cao || 0); const q = Math.max(0, Math.min(1, w.mau / w.mauMax)); ruot.scale.x = Math.max(0.001, q); ruot.position.x = -rongThanh / 2 * (1 - q); chop = Math.max(0, chop - dt * 8); m.chat.emissive.setScalar(chop * 0.5);
    let [K, P] = khoa?.(w, V) || []; const B = m.bo; if (!K && V) { K = V.ten === 'vung' ? B.danh[0] : V.ten === 'nhay' ? B.nhayD || B.nhayBo : B.laoD || B.lao; P = V.ten === 'vung' ? (V.t < da ? V.t / da : 1 + Math.min(1, (V.t - da) / 0.2)) : V.ten === 'nhay' ? V.t / V.giay : 1 + Math.min(0.5, V.t); }
    chopMat -= dt; if (chopMat < -0.11) chopMat = 2 + (t * 7.3 % 1) * 3; m.mat?.(mat?.(w, V) || (V ? 'thet' : chop > 0.3 ? 'dau' : 'thuong'), { nhin: { x: 0, y: 0.1 }, chop: chopMat < 0 });
    hh.capNhat(dt, K ? layTuThe(K, P) : B.dung, { nhanh: V ? 40 : 14, vt: V?.ten === 'nhay' ? 0 : w.vx * Math.sin(G) + w.vz * Math.cos(G), vn: w.vx * Math.cos(G) - w.vz * Math.sin(G), giuChan: !!V, t }); moi?.(dt, w, { g, G, t, lon });
  }, tat(vi) { vo?.(C, v, vi); } };
}
