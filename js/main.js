// Khởi động, vòng lặp, camera, điều khiển, nối sự kiện của luật đấu với hình và tiếng.
import { datTuNgang, toanManHinh } from './ngang.js';                                    // phải đứng đầu
import { GapGo } from './view/gapgo.js';
import * as THREE from 'three';
import { DT, SAN, SAN_DA, TUONG, LUAT, xepSan } from './sim/data.js';
import { VoDai, VD, chonDoi } from './sim/vodai.js';
import { TranDau } from './sim/sim.js';
import { taoMay } from './sim/ai.js';
import { Solo, raLenh, HIEP } from './sim/solo.js';
import { NHANH, MON } from './sim/do.js';
import { ChuanBi, lenhCua } from './view/chuanbi.js';
import { khungHinh, doDayMuc } from './view/toon.js';
import { dungSan } from './view/san.js';
import { dungNgoai } from './view/ngoaisan.js';
import { dungDao } from './view/dao.js';
import { dungRung } from './view/rung.js';
import { dungNgai } from './view/ngai.js';
import { DoiVat, XL_DOI } from './view/doivat.js';
import { DanBong, XL_BONG } from './view/bong.js';
import { LENH_DOI, raLenhDoi, CACH_DOI } from './sim/naodoi.js';
import { DiaHinhVe, XL_DIA } from './view/diahinh.js'; import { MonSanVe, XL_MON, veMonNho } from './view/monsan.js'; import { SanRiengVe, XL_RIENG, veRiengNho } from './view/sanrieng.js';
import { veKetVong, veCD } from './view/ketvong.js';
import { VongLua, DaLo, Song } from './view/moitruong.js';
import { VanMang } from './dongbo.js';
import { Mang, khungTre } from './mang.js';
import { SanhPhong } from './view/phong.js';
import { HieuUng, thaHinh, tuyChon, BAN, DICH, datPhe } from './view/hieuung.js';
import { noLon } from './view/danchung.js';
import { ChamTay } from './chamtay.js'; import * as NG from './ngam.js'; import { NgamVe } from './view/ngamve.js';
import { MAT_AVATAR, CO } from './view/avatar.js';
import { BO_ANH } from './view/boanh.js';
import { coAnh, coAv, nenSplash, napDu, oVe, moTa, TAM, avatarCua } from './view/anh.js';
import { manVS } from './view/manvs.js';
import { CHE_DO, theCheDo, theMang, theSan, theCam, locVaiTro, nhomVai, vaiRo, boDau, HINH_VAI } from './view/sanh.js';
import { TuongHinh, hinhVung, xaMep } from './view/tuonghinh.js';
import { SuongVe } from './view/suongve.js';
import { XemTri } from './view/xemtri.js';
import { noiTinh } from './sim/tinhcach.js';
import { VE } from './view/tuong/index.js';
import { DAN, VAT } from './view/danvat.js';
import { dungSanAnh } from './view/aoanh.js';
import { HoatHinh } from './view/rig.js';
import { GiaoDien, hinhO, HINH_DANH } from './view/giaodien.js'; import { BangSo } from './view/bangso.js';
import { XL_SUNG } from './view/sung.js';
import { XL_DO } from './view/domoi.js';
import { MA } from './sim/tuong/index.js';
import { maGoc, tenPhim } from './tuychinh.js';
import { CaiDat } from './view/caidat.js';
import { iconLenh } from './view/icon.js';
import { BanTap, dieuKhienTap, dsBien, bienHinh } from './sim/tap.js';
import { BangTap } from './view/tap.js';
import { keu, moAm, amThanh } from './view/am.js';
const el = id => document.getElementById(id);

function taoMayVe() { try { return new THREE.WebGLRenderer({ canvas: el('canh'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.querySelector('#menu').innerHTML = '<div class="hop"><h1>Auto Battle</h1><p>Trình duyệt này chưa vẽ được 3D (WebGL đang tắt). Hãy mở game bằng Chrome hoặc Edge, và bật "Sử dụng khả năng tăng tốc đồ họa" trong cài đặt trình duyệt.</p></div>'; throw e; } }
const may = taoMayVe(); if (may) may.debug.checkShaderErrors = false;
may.shadowMap.enabled = true; may.shadowMap.type = THREE.PCFShadowMap;
const canh = new THREE.Scene(); canh.background = new THREE.Color(0x23253a);
const denTroi = new THREE.HemisphereLight(0xc4c0ff, 0x7a6a96, 2.0), nang = new THREE.DirectionalLight(0xfff0d2, 3.3);
nang.position.set(-9, 16, 6); nang.castShadow = true; nang.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048); Object.assign(nang.shadow.camera, { left: -15, right: 15, top: 12, bottom: -12, near: 1, far: 45 }); nang.shadow.normalBias = 0.03; canh.add(denTroi, nang, nang.target);
const mat = new THREE.PerspectiveCamera(30, 1, 0.5, 120), he = new HieuUng(canh), lua = new VongLua(canh, SAN_DA), da = new DaLo(canh, he), song = new Song(canh, he), gd = new GiaoDien(el('hud'), el('ve')), bs = gd.bs = new BangSo(el('bangso')), dv = new DoiVat(canh, he), sv = new SuongVe(canh), mv = new MonSanVe(canh, he), rv = new SanRiengVe(canh, he), xt = new XemTri(), gap = new GapGo(), dhv = new DiaHinhVe(canh, he), nv = new NgamVe(canh);

const DS_SAN = { dau_truong_da: dungSan, den_sam_set: dungSan, me_cung_nguyet: dungSan, dao_thien_khong: dungDao, mieng_hoa_son: dungDao, ben_cang_bao_to: dungDao, rung_co_thu: dungRung, ngai_vo_than: dungNgai, xuong_co_khi: dungDao, doi_gio: dungDao, tau_lucas: dungDao, dao_latter: dungDao, dao_rune: dungSan, hoc_vien: dungSan, dong_co_gvant: dungRung, vien_cong_nghe: dungSan, dao_quy: dungDao }, daDung = {}; let san = null;        // sân dựng lần đầu gặp rồi giữ lại
/** Gắn khung cảnh ngoài sân vào sân vừa dựng */
function coNgoai(s, S) { const n = dungNgoai(s.nhom, S), c = s.capNhat; let v = 0; const h = s.hoReo; s.hoReo = k => { v = Math.max(v, k ?? 1); h.call(s, k); }; s.capNhat = (...q) => { v *= Math.exp(-1.1 * q[0]); c.apply(s, q); n(q[0], q[1], v); }; return s; }
function doiSan(S) {
  const id = S.id + (S.phong ? '_to' : ''), s = daDung[id] ??= coNgoai(DS_SAN[S.id](canh, S), S); for (const k in daDung) daDung[k].nhom.visible = daDung[k] === s; san = s; for (const q of s.cot || []) q.o.visible = true; canh.background.setHex(s.troi); lua.vua(S);
  const k = S.w / 22, c = nang.shadow.camera; if (c.right !== 15 * k) { Object.assign(c, { left: -15 * k, right: 15 * k, top: 12 * k, bottom: -12 * k, far: 45 * k }); c.updateProjectionMatrix(); nang.position.set(-9 * k, 16 * k, 6 * k); }                       // sân Võ Đài rộng hơn nên đèn phải phủ rộng hơn
}
/** Sân của cả trận, mỗi hiệp một sân: bạn chọn sân mở màn và cấm một sân, máy cấm một sân */
function bocSan() { const voDai = chon.che === 'vodai', con = Object.keys(SAN).filter(k => k !== chon.cam && k !== chon.san && (voDai || !SAN[k].voDai)); return xepSan(Math.random, { dau: chon.san === 'ngau' ? null : chon.san, cam: [chon.cam, con[Math.floor(Math.random() * con.length)]], voDai }); }

// ---------- chân dung chụp từ chính mẫu 3D ----------
const chanDung = {}, CHUP = location.search.includes('chup');            // kho avatar: 6 biến thể mỗi tướng, thêm khóa 'id:dạng' cho các dạng khác
/** Chụp chân dung từ mẫu 3D. dayDu: đủ 6 biến thể, chỉ làm khi tướng vào trận */
function chupChanDung(ds, dayDu) {
  if (!CHUP) for (const id of ds) if (coAv(id) && dayDu) napDu(chanDung, id).then(() => veAnh(id));
  ds = ds.filter(id => CHUP || !coAv(id) || !chanDung[id]).filter(id => !chanDung[id] || (dayDu && chanDung[id].length < 6)); if (!ds.length) return;
  may.setPixelRatio(1); may.setSize(CO, CO, false); khungHinh.value.set(CO, CO);
  for (const id of ds) {
    const s = new THREE.Scene(), m = VE[id].dung(), k0 = VE[id].chup || {}, c = new THREE.PerspectiveCamera(24, 1, 0.1, 20), n = nang.clone();  n.castShadow = false; s.add(denTroi.clone(), n, m.goc); m.k.khien.visible = false;
    const h = new HoatHinh(m, m.bo); h.capNhat(0.001, m.bo.dung, {}); m.goc.updateMatrixWorld(true);
    const d = m.k.dau.getWorldPosition(new THREE.Vector3()); n.position.set(d.x + 1.6, d.y + 2.4, d.z + 5); n.target = new THREE.Object3D(); n.target.position.copy(d); s.add(n.target);      // đèn gần chính diện để mặt không bị bóng che nửa
    chanDung[id] = (dayDu && !coAv(id) ? MAT_AVATAR : MAT_AVATAR.slice(0, 1)).map((ten, i) => {
      const no = i > 2, muc = i % 3; m.mat(ten === 'thuong' && k0.mat || ten); s.background = new THREE.Color(no ? 0xffb52e : muc === 2 ? 0x7a2233 : TUONG[id].mau).multiplyScalar(no ? 0.8 : [0.55, 0.38, 0.7][muc]);
      c.position.set(d.x + 0.4 - muc * 0.25, d.y + 0.3 + muc * 0.18, d.z + (no ? 1.75 : 2.05) * (k0.xa || 1)); c.lookAt(d.x, d.y + 0.15 + (k0.y || 0), d.z); c.rotateZ([0, 0.06, 0.14][muc] * (no ? -1 : 1)); may.render(s, c);
      const v = document.createElement('canvas'); v.width = v.height = CO; v.getContext('2d').drawImage(may.domElement, 0, 0); return v;
    }); veAnh(id); thaHinh(m.goc);
  }
  doiCo();
}

/** Tướng chưa có splash: chụp mẫu 3D đứng nửa người làm ảnh nền tạm */
function splashTam(id) {
  if (coAnh(id) || TAM[id] || !VE[id]) return; const W = 1280, H = 720; may.setPixelRatio(1); may.setSize(W, H, false); khungHinh.value.set(W, H); const day0 = doDayMuc.value; doDayMuc.value = 2;
  const s = new THREE.Scene(), m = VE[id].dung(), n = nang.clone(), c = new THREE.PerspectiveCamera(26, W / H, 0.1, 30), M = new THREE.Color(TUONG[id].mau); n.castShadow = false; s.add(denTroi.clone(), n, m.goc); m.k.khien.visible = false; s.background = M.clone().multiplyScalar(0.28);
  const h = new HoatHinh(m, m.bo); h.capNhat(0.001, m.bo.dung, {}); m.goc.rotation.y = -0.35; m.goc.updateMatrixWorld(true); m.mat(VE[id].chup?.mat || 'tuTin'); const d = m.k.dau.getWorldPosition(new THREE.Vector3()), y = d.y * 0.72;
  for (let i = 0; i < 9; i++) { const g = new THREE.Mesh(new THREE.PlaneGeometry(0.5 + i % 3 * 0.5, 14), new THREE.MeshBasicMaterial({ color: M.clone().multiplyScalar(0.36 + i % 2 * 0.12), transparent: true, opacity: 0.5 })); g.position.set(-5 + i * 1.3, y, -3.5); g.rotation.z = -0.5; s.add(g); }
  n.position.set(d.x + 2, d.y + 2.6, d.z + 5); n.target = new THREE.Object3D(); n.target.position.copy(d); s.add(n.target); c.position.set(d.x + 0.2, y + 0.35, d.z + 5.4 * (VE[id].chup?.xa || 1)); c.lookAt(d.x, y, d.z); may.render(s, c); TAM[id] = may.domElement.toDataURL('image/webp', 0.85); s.remove(m.goc); thaHinh(m.goc); doDayMuc.value = day0; doiCo();
}

// ---------- camera ----------
const cam = { x: 0, z: 0, d: 24, rung: 0, luc: 0, dai: 1 }, NGHIENG = 50 * Math.PI / 180, vA = new THREE.Vector3();
// chất lượng tự hạ khi máy không theo kịp: độ nét trước, rồi tới bóng đổ
const CHAM = matchMedia('(pointer: coarse)').matches, muc = { net: CHAM ? 1.5 : 2, bac: 0, dem: 0, hinh: 0, kem: 0 };
function tuHa(d) {
  if (dung || !tran || document.hidden) return; muc.dem += d; muc.hinh++; if (muc.dem < 2) return;
  const kem = muc.hinh / muc.dem < 42; muc.dem = muc.hinh = 0; muc.kem = kem ? muc.kem + 1 : 0; if (muc.kem < 2 || muc.bac >= 4) return; muc.kem = 0; muc.bac++;   // phải chậm hai lượt liền, một cú khựng không tính
  if (muc.bac === 3) { nang.shadow.mapSize.set(512, 512); nang.shadow.map?.dispose(); nang.shadow.map = null; } else if (muc.bac === 4) { nang.castShadow = false; tuyChon.day = false; } else muc.net = Math.max(0.8, Math.min(muc.net, devicePixelRatio || 1) * 0.75);
  doiCo();
}
function doiCo() { const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 2); may.setPixelRatio(Math.min(devicePixelRatio || 1, muc.net)); may.setSize(w, h, false); khungHinh.value.set(w, h); doDayMuc.value = h < 500 ? 1.15 : 1.6; mat.aspect = w / h; mat.updateProjectionMatrix(); gd.doiCo(w, h, r); }
/** Những người khung hình phải ôm: ai còn sống, và ai đang nằm chờ cứu */
const xa0 = () => { let ds = tran.doi2 ? hinh.filter((h, i) => tran.tuong[i].mau > 0 || tran.doi.hon.some(o => o.u === i)) : hinh.length > tran.soGoc ? hinh.filter((h, i) => i < tran.soGoc || tran.tuong[i].mau > 0) : hinh; if (tran.cois.length) ds = ds.filter(h => tran.coiTai(tran.tuong[hinh.indexOf(h)]) === cam.coi); if (tran.suong && sv.nhin !== null) ds = ds.filter(h => sv.thayU(tran.tuong[hinh.indexOf(h)])); return ds.length ? ds : hinh.slice(0, tran.soGoc); };
/** Người xem đang nhìn vào đấu trường nào: cõi riêng (js/sim/coi.js) hay sân thật (null). Tự chơi thì theo tướng của mình, ngồi xem thì vào cõi khi mọi người còn sống đều ở trong đó */
function coiNhin() { if (!tran.cois.length) return null; const k = nguoi ?? hlv, u = k === null ? null : tran.tuong[k].mau > 0 ? tran.tuong[k] : tran.tuong.find(b => b.phe === ta && b.mau > 0); if (u) return tran.coiTai(u); const s = tran.tuong.filter(b => b.mau > 0), V = s.length ? tran.coiTai(s[0]) : null; return V && s.every(b => tran.coiTai(b) === V) ? V : null; }
/** Đổi đấu trường: camera nhảy đúng quãng của tướng nên trên màn hình không giật; đèn, bóng đổ, nền trời đổi theo */
function doiCoi() {
  const V = coiNhin(), c = cam.coi || null; if (V === c) return; const L = q => q ? [q.x - q.ngoai.x, q.z - q.ngoai.z] : [0, 0], [a, b] = L(V), [x, z] = L(c); cam.x += a - x; cam.z += b - z; cam.coi = gd.lop = V; if (cam.hx !== undefined) { cam.hx += a - x; cam.hz += b - z; }
  const k = tran.san.w / 22, tx = V ? V.x : 0, tz = V ? V.z : 0; nang.target.position.set(tx, 0, tz); nang.position.set(tx - 9 * k, 16 * k, tz + 6 * k); nang.target.updateMatrixWorld(); canh.background.setHex(V ? 0x0b0920 : tran.san.troi ?? san.troi); lua.g && (lua.g.visible = !V);
}
/** Camera điện thoại: khóa vào tướng của mình, độ xa cố định theo cài đặt, chỉ ngả một phần về phía địch. Trả về false nếu lúc này không dùng tới */
const KHUNG = { gan: 16.6, vua: 18.9, xa: 21.6 }, KHUNG_MAY = { gan: 21, vua: 24, xa: 27 };      // xa hơn bản cũ 15% (BAN_DO_MOI mục 1.1); màn máy tính, màn dọc thì lùi thêm
function camKhoa(dt, ngay, th) {
  const u0 = tran.tuong[nguoi], u = u0.mau > 0 ? u0 : tran.bans(u0).find(b => b.mau > 0) || u0, h = hinh[u.ben], d = tran.dich(u), hd = hinh[d.ben], thay = d.mau > 0 && hd?.goc.visible && (hd.moCu ?? 1) > 0.02, V = cam.coi, B = V ? { w: V.nua, h: V.nua } : tran.bien, kep = (v, m, o = 0) => o + Math.max(-m, Math.min(m, v - o));      // trong cõi riêng thì kẹp quanh tâm cõi, không phải tâm sân thật
  let vx = thay ? hd.x - h.x : 0, vz = thay ? hd.z - h.z : 0; const l = Math.hypot(vx, vz) || 1, f = Math.min(l * (vx > 0 ? 0.5 : 0.42), vx > 0 ? 4.4 : 3.6) / l, tx = kep(h.x + vx * f, Math.max(0, B.w - 4.5), V?.x), tz = kep(h.z + vz * f, Math.max(0, B.h - 3.2), V?.z), lon = (tran.doi2 ? 1.1 : 1) * (mat.aspect < 1 ? 1.9 : 1), goc = ((dungCham ? KHUNG : KHUNG_MAY)[tuyChon.goc] || KHUNG.vua) * lon;
  const ox = thay ? Math.abs(hd.x - tx) : 0, oz = thay ? Math.abs(hd.z - tz) : 0, can = Math.max((ox + 1.2) / (0.86 * th * mat.aspect), (oz + 1.6) * Math.sin(NGHIENG) / (0.9 * th)), xa = Math.max(goc, Math.min(goc * 1.2, can));
  const nx = h.x - (cam.hx ?? h.x), nz = h.z - (cam.hz ?? h.z); if (!ngay && cam.lx !== undefined && cam.ai === u.ben && nx * nx + nz * nz > 0.8) { cam.lx -= nx; cam.lz -= nz; } cam.hx = h.x; cam.hz = h.z;       // tướng vừa dịch chuyển: camera lướt theo chứ không nhảy theo
  if (ngay || cam.lx === undefined || cam.ai !== u.ben) { if (ngay || cam.lx === undefined) { cam.lx = tx - h.x; cam.lz = tz - h.z; } else { cam.lx = cam.x - h.x; cam.lz = cam.z - h.z; } cam.ai = u.ben; }
  const kl = ngay ? 1 : 1 - Math.exp(-(2.8 + 1.1 * Math.min(4, Math.max(0, Math.hypot(tx - h.x - cam.lx, tz - h.z - cam.lz) - 1.5))) * dt), kd = ngay ? 1 : 1 - Math.exp(-(xa > cam.d ? 2.4 : 1.2) * dt); cam.lx += (tx - h.x - cam.lx) * kl; cam.lz += (tz - h.z - cam.lz) * kl; const k = ngay ? 1 : 1 - Math.exp(-14 * dt); cam.x += (h.x + cam.lx - cam.x) * k; cam.z += (h.z + cam.lz - cam.z) * k; cam.d += (xa - cam.d) * kd;
}
function capNhatCam(dt, ngay = false) {
  if (tran.cois.length || cam.coi) doiCoi();
  const nutChe = dungCham && nguoi !== null && !tran.xong && innerWidth > innerHeight, khoa = nguoi !== null && !tran.xong, ds = xa0(), xa = tran.xong && hinh.find(h => h.thang), X0 = Math.min(...ds.map(h => h.x)), X1 = Math.max(...ds.map(h => h.x)), Z0 = Math.min(...ds.map(h => h.z)), Z1 = Math.max(...ds.map(h => h.z)), dx = xa ? 3 + hinh.filter(h => h.thang).length : X1 - X0, dz = xa ? 2 : Z1 - Z0, th = Math.tan(mat.fov * Math.PI / 360);
  const d = Math.max(khoa || xa ? 14 : 23, Math.min(mat.aspect < 1 ? 80 : tran.doi2 ? 48 : 40, Math.max((dx + 4.6) / (2 * th * mat.aspect * (nutChe ? 0.72 : 1)), (dz * Math.sin(NGHIENG) + 5.2) / (2 * th) + dz * 0.3))), sat = xa ? 0 : Math.max(...ds.map(h => { vA.set(h.x, 1, h.z).project(mat); return Math.max(Math.abs(vA.x), Math.abs(vA.y)); })), k = ngay ? 1 : 1 - Math.exp(-(3.2 + 8 * Math.max(0, Math.min(1, (sat - 0.6) / 0.3))) * dt);   // ai sắp ra khỏi khung thì đuổi nhanh hơn
  gd.mep = khoa; if (khoa) camKhoa(dt, ngay, th); else { cam.lx = undefined; cam.x += ((xa ? xa.x : (X0 + X1) / 2) - cam.x) * k; cam.z += ((xa ? xa.z : (Z0 + Z1) / 2) - cam.z) * k; cam.d += (d - cam.d) * k * (d > cam.d ? 1 : 0.6); }
  mat.position.set(cam.x, Math.sin(NGHIENG) * cam.d + 0.6, cam.z + Math.cos(NGHIENG) * cam.d); mat.lookAt(cam.x, 0.6, cam.z);
  if (innerHeight < 500) mat.translateY(cam.d * 0.035);
  if (nutChe) mat.translateX(2 * th * cam.d * mat.aspect * 0.04);                // đẩy hai tướng sang trái, khỏi bị cụm nút che
  cam.rung = Math.max(0, cam.rung - dt);
  if (cam.rung > 0 && tuyChon.rung) { const p = cam.luc * cam.rung / cam.dai * (2 * th * cam.d / innerHeight), t = performance.now() / 1000; mat.translateX(Math.sin(t * 91) * p); mat.translateY(Math.cos(t * 77) * p); }
  mat.updateMatrixWorld();
}
const rung = (px, giay) => { if (tran?.doi2) px *= 0.5; if (khacLop) return; if (px >= cam.luc * cam.rung / cam.dai) { cam.luc = px; cam.rung = cam.dai = giay; } };
/** Tầm nhìn bị che (khói, Màn Đêm): tối dần từ rìa màn hình, chừa vòng sáng quanh tướng của mình */
const dem = Object.assign(document.createElement('div'), { id: 'dem' }); document.querySelector('#canh').after(dem); let demMo = 0;
function veDem(dt) {
  const k = nguoi ?? hlv, u = k === null || (tran.doi2 && nguoi === null) ? tran.tuong.find(x => x.toiMat?.t > 0 && x.toiMat.k > 3 && (k === null || x.phe === ta)) : tran.tuong[k], co = u?.toiMat?.t > 0 && !tran.xong; demMo += ((co ? k === null ? 0.5 : 0.94 : 0) - demMo) * (1 - Math.exp(-7 * dt)); dem.style.opacity = demMo < 0.01 ? 0 : demMo; if (!co) return;
  const h = hinh[tran.tuong.indexOf(u)], a = chieu(h.x, 0, h.z), b = chieu(h.x + u.toiMat.k, 0, h.z), r = Math.abs(b.x - a.x); dem.style.background = `radial-gradient(ellipse ${r * 1.5}px ${r * 1.15}px at ${a.x}px ${a.y - r * 0.12}px,transparent 55%,rgba(10,10,28,.72) 78%,rgb(8,8,22) 100%)`;
}
const chieu = (x, y, z) => { vA.set(x, y, z).project(mat); return { x: (vA.x + 1) / 2 * innerWidth, y: (1 - vA.y) / 2 * innerHeight }; };

// ---------- điều khiển ----------
const phim = new Set(), chuot = { x: innerWidth / 2, y: innerHeight / 2, trai: false }; let cho = null;
const PHIM = { KeyQ: 's1', KeyE: 's2', KeyF: 's3', KeyR: 's4', ShiftLeft: 'p', ShiftRight: 'p' }, tia = new THREE.Raycaster(), matDat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), diem = new THREE.Vector3();
let giuPhim = null, bamDo = null, giuPhep = null, khoaMoi = null;                          // giuPhep: phép đang giữ phím để xem trước, thả phím mới dùng
const khoaChuot = () => { if (!dangDau() || nguoi === null || dungCham) return; const v = NG.khoaTai(tran, tran.tuong[nguoi], diemChuot()); if (v !== null) { khoaMoi = { v, het: performance.now() + 250 }; keu('bam'); } };
const diemChuot = () => { tia.setFromCamera({ x: chuot.x / innerWidth * 2 - 1, y: 1 - chuot.y / innerHeight * 2 }, mat); return tia.ray.intersectPlane(matDat, diem) ? { x: diem.x, z: diem.z } : null; };
const thaPhep = k => { if (giuPhep?.k !== k) return; giuPhep = null; bamDo = { k, het: performance.now() + 250 }; };
const bamChieu = (k, ma) => { if (dangDau()) { cho = { k, het: performance.now() + 300, luc: performance.now() }; giuPhim = ma; } };
const caiDat = new CaiDat(el('caidat'), el('suanut'), { keu, doi: () => { cham.xep(); veHD(); if (tran && nguoi !== null && document.body.classList.contains('dau')) gd.phimMoi(); } });
const moBang = v => { if (!v || (document.body.classList.contains('dau') && tran && !tran.xong && el('ket').hidden && el('vs').hidden && el('chuanbi').hidden)) bs.dat(v); };
addEventListener('blur', () => moBang(false));
addEventListener('keydown', e0 => { if (e0.code === 'Tab' && document.body.classList.contains('dau')) e0.preventDefault(); if (e0.repeat || e0.metaKey || (e0.ctrlKey && !maGoc(e0.code).match(/^Key[QEFR]$|^Shift|^Space$|^Danh$/))) return; const e = { code: maGoc(e0.code), target: e0.target, preventDefault: () => e0.preventDefault() }; if (!e.code) return; phim.add(e.code); if (PHIM[e.code]) bamChieu(PHIM[e.code], e.code); if (dangDau()) { if (e.code === 'Digit1' && nguoi !== null && tran.lienKet(tran.tuong[nguoi])) bamDo = { k: 'lk', het: performance.now() + 250 }; else if (e.code === 'Space') giuPhep = { k: 'phep', ma: e.code }; if (e.code === 'KeyT') khoaChuot(); for (const [ma, k] of [['Digit1', 'tb'], ['Digit2', 'tb2'], ['KeyC', 'phep2']]) if (e.code === ma && bamDo?.k !== 'lk' && nguoi !== null && tran.tuong[nguoi][k]) { if (k === 'phep2') giuPhep = { k, ma }; else bamDo = { k, het: performance.now() + 250 }; } const n = +e.code.slice(5); if (hlv !== null && e.code.startsWith('Digit') && n > 0 && n < (lenhVD() ? 5 : 4)) lenhHLV(n - 1); if (hlv === null && lenhVD()) { const i = ['KeyZ', 'KeyX', 'KeyV', 'KeyB'].indexOf(e.code); if (i >= 0) lenhDoiVD(i); } if (e.code === 'KeyG' && hlv !== null && tran.doi2) doiHLV(hlv ^ 2); } if (e.code === 'Tab') moBang(true);
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.target.closest?.('input')) doiDung(); if (e.code === 'Space' && dangDau()) e.preventDefault(); });
addEventListener('keyup', e => { const ma = maGoc(e.code); phim.delete(ma); if (giuPhep?.ma === ma) thaPhep(giuPhep.k); if (ma === 'Tab') moBang(false); if (giuPhim === ma) giuPhim = null; });
addEventListener('blur', () => { cham.buong(); phim.clear(); chuot.trai = false; giuPhim = giuPhep = null; });
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; chuot.x = e.clientX; chuot.y = e.clientY; gd.tro = chuot; });
addEventListener('pointerdown', e => { if (chiAi && !e.target.closest?.('#lenh')) { const b = e.target.closest?.('.bang'), i = b ? gd.bang.findIndex(x => x.b === b) : -1, u = tran.tuong[i]; if (u && u.mau > 0 && (chiAi.can === 'dich') === (u.phe !== ta) ? (lenhDoiVD(chiAi.i, u), true) : chiVao(e.clientX, e.clientY)) { e.preventDefault(); e.stopPropagation(); return; } } }, true);
addEventListener('pointerdown', e => { moAm(); if (e.pointerType === 'touch') batCham(); if (e.target.id !== 'canh' || e.pointerType === 'touch') return; chuot.x = e.clientX; chuot.y = e.clientY; if (e.button === 0) chuot.trai = true; if (e.button === 1) { e.preventDefault(); khoaChuot(); } if (e.button === 2) { if (giuPhep) giuPhep = null; else bamChieu('p', 'chuot2'); } });      // đang giữ phím phép mà bấm chuột phải là hủy
addEventListener('mousedown', e => { if (e.button === 1 && e.target.id === 'canh') e.preventDefault(); });
addEventListener('pointerup', e => { moAm(); if (e.button === 0) chuot.trai = false; if (e.button === 2 && giuPhim === 'chuot2') giuPhim = null; });
addEventListener('contextmenu', e => { if (tran && document.body.classList.contains('dau')) e.preventDefault(); });
const cham = new ChamTay(el('cham')); let dungCham = false, xemTruoc = null;
function batCham() { if (dungCham) return; dungCham = true; document.body.classList.add('cham'); gd.cham = true; veHD(); }
function nguoiChoi(tr, u) {
  if (dungCham) return cham.doc(tr, u);
  const c = k => phim.has(k) ? 1 : 0, y = { mx: c('KeyD') + c('ArrowRight') - c('KeyA') - c('ArrowLeft'), mz: c('KeyS') + c('ArrowDown') - c('KeyW') - c('ArrowUp') };
  tia.setFromCamera({ x: chuot.x / innerWidth * 2 - 1, y: 1 - chuot.y / innerHeight * 2 }, mat);
  if (tia.ray.intersectPlane(matDat, diem)) { y.ngam = Math.atan2(diem.x - u.x, diem.z - u.z); y.xa = Math.hypot(diem.x - u.x, diem.z - u.z); }
  if (khoaMoi) { if (performance.now() > khoaMoi.het) khoaMoi = null; else y.khoaDich = khoaMoi.v; }
  y.danh = y.danhKhong = chuot.trai || phim.has('Danh');
  if (bamDo) { if (performance.now() > bamDo.het || u.hoi[bamDo.k] > 0) bamDo = null; else { y[bamDo.k] = true; if (bamDo.k === 'lk' && !(u.choang > 0)) bamDo = null; } }
  if (cho && u.gay && performance.now() - cho.luc < 900) cho.het = Math.max(cho.het, performance.now() + 150);        // đang vung dở hay đang ra chiêu thì giữ lệnh, xong là nối ngay
  NG.tuApSat(tr, u, y);
  if (cho) { if (performance.now() > cho.het) cho = null; else if (u.gt.chieu[cho.k]) y.chieu = cho.k; }
  y.giu = giuPhim !== null; y.dangGiu = {}; for (const k in PHIM) if (phim.has(k)) y.dangGiu[PHIM[k]] = true; if (giuPhim === 'chuot2') y.dangGiu.p = true; return y;
}

// ---------- trận ----------
const chon = { che: 'solo', tuong: 'valerius', dich: 'ngau', ai: 'choi', kho: 'vua', doi: 'yen', cap: 9, san: 'ngau', cam: '', ban: 'ngau', vd: 'hlv' }; let solo = null, hlv = null, phu = null, van = null, ta = 0;   // hlv: phe mà bạn đang chỉ đạo
let doiThu = 'elara', tran = null, hinh = [], nguoi = null, dung = false, tocDo = 1, tich = 0, khung = 0, quayCham = 0, ketThuc = 0, tk = null, hat = 1;
const dangDau = () => tran && !tran.xong && !dung && !(van && !el('dung').hidden), doiTa = () => van ? van.toi >> 1 : 0;      // van: ván qua mạng (dongbo.js). ta: phe của mình trên sân
/** Đối thủ: người chơi chọn hoặc bốc ngẫu nhiên, đánh lại thì giữ nguyên */
function bocTuong() { const ds = Object.keys(TUONG).filter(k => VE[k] && k !== chon.tuong); doiThu = VE[chon.dich] ? chon.dich : ds[Math.floor(Math.random() * ds.length)]; }
function vaoTran() {
  bocTuong(); phu = null;
  if (chon.che === 'vodai') { const con = Object.keys(TUONG).filter(k => VE[k] && k !== chon.tuong); solo = new VoDai(chonDoi([chon.tuong, chon.ban !== chon.tuong && VE[chon.ban] ? chon.ban : con[Math.floor(Math.random() * con.length)]]), Math.random, bocSan(), { kho: chon.kho }); return chuanBi(); }
  if (chon.che === 'thu') { const S = bocSan()[0], kieu = chon.ai === 'xem' ? 'may' : chon.doi; if (banTap?.ben[0].id !== chon.tuong || banTap.ben[1].id !== doiThu) banTap = new BanTap([chon.tuong, doiThu], S, chon.cap, kieu); else { banTap.san = S; banTap.datCap(chon.cap); banTap.ben[1].tap.kieu = kieu; } }
  solo = chon.che === 'thu' ? null : new Solo([{ id: chon.tuong }, { id: doiThu, may: true }], Math.random, bocSan()); lichSu = []; solo ? chuanBi() : batDau();
}
let lichSu = [], banTap = null;                                                                     // banTap: đồ, nhánh, công tắc của Đấu Tập, giữ nguyên qua mỗi lần dựng lại
const dangTap = () => chon.che === 'thu' ? banTap : null;
/** Đấu Tập: mở màn cấp, nhánh, đồ ngay giữa trận. Bấm Vào sân thì dựng trận mới */
function samTap() { dung = true; giuPhim = null; cham.buong(); document.body.classList.remove('dau'); cb.demGio = false; cb.mo(banTap, false, chanDung); }
/** Dựng lại trận tập, giữ chỗ đứng. nut: bấm nút biến hình này ngay khi vào */
function laiTap(o) { const cho0 = o && tran.tuong.map(u => ({ x: u.x, z: u.z, mau: u.mau / u.mauMax })); batDau(); if (!o) return; tran.tuong.forEach((u, i) => { u.x = u.x0 = cho0[i].x; u.z = u.z0 = cho0[i].z; if (cho0[i].mau > 0) u.mau = Math.max(1, u.mauMax * Math.min(1, cho0[i].mau)); hinh[i].x = u.x; hinh[i].z = u.z; }); const u = tran.tuong[o.ben], B = dsBien(u)[o.nut]; if (!/^Về/.test(B.ten)) bienHinh(tran, u, B); }
function chuanBi() { datDung(false); el('menu').hidden = el('ket').hidden = true; el('lenh').hidden = true; cham.dung(null); document.body.classList.remove('dau'); cb.demGio = tuyChon.gio !== false; cb.mo(solo, chon.che === 'solo' || (chon.che === 'vodai' && chon.vd === 'hlv'), chanDung); }
const cb = new ChuanBi(el('chuanbi'), { keu, xong: () => { if (van) { van.sanSang(); return cb.choMang(); } cb.dong(); batDau(); } }), bangTap = new BangTap(el('tap'), { keu, tran: () => tran, ban: dangTap, lai: laiTap, sam: samTap, anh: chanDung });
/** Võ Đài: đổi tướng đang nhận lệnh. Tướng kia gục thì tự chuyển */
function doiHLV(i) { if (!tran.tuong[i] || i === hlv || van?.chungDoi) return; hlv = i; keu('bam'); veLenh(); }
/** Võ Đài: 4 lệnh chung của đội. Lệnh cần chỉ vào ai thì chờ bạn bấm vào tướng đó; bấm lại nút thì máy tự đoán */
let chiAi = null;
const lenhVD = () => tran?.doi2 && solo?.voDai && (nguoi ?? hlv) !== null ? solo.doi[doiTa()].lenh : null;
/** Lượt ra lệnh còn lại: hai người chung một đội thì mỗi người một phần riêng */
const luotLenh = () => van?.chungDoi && van.cua ? van.cua.cua(van.toi) : tran.lenhDoi[ta];
/** Tướng nhận lệnh riêng: đang chỉ đạo ai thì người đó, tự đánh thì là đồng đội */
const nhanLenh = () => hlv ?? (van?.chungDoi ? nguoi : nguoi ^ 2);
function lacLenh(i) { const b = el('lenh').querySelector(`[data-i="${i}"]`); if (!b) return; b.classList.remove('lac'); void b.offsetWidth; b.classList.add('lac'); }
function lenhDoiVD(i, ai = null) {
  const ds = lenhVD(), k = ds?.[i], P = LENH_DOI[k]; if (!k || !dangDau()) return; const Q = luotLenh(); if (Q.luot <= 0 || tran.t < Q.sau) return lacLenh(i);
  if (P) { if (P.can && !ai && chiAi?.i !== i) { chiAi = { i, can: P.can, het: performance.now() + 5000 }; keu('bam'); return; } chiAi = null; if (van) van.raLenh(k, ai ? ai.ben : -1); else if (!raLenhDoi(tran, 0, k, ai)) lacLenh(i); return; }
  const u = tran.tuong[nhanLenh()]; chiAi = null; if (!u || u.guc) return lacLenh(i); if (van) return van.raLenh(k, u.ben); u.luotLenh = Q.luot; u.lenhSau = 0; const cu = u.luotLenh; if (!raLenh(tran, u, k)) return lacLenh(i); Q.luot = u.luotLenh; if (u.luotLenh < cu) Q.sau = tran.t + CACH_DOI; const N = tran.nao?.[0]; if (N?.lenh) N.lenh = null;
}
/** Bấm vào một tướng trên sân hoặc bảng tên để chỉ cho lệnh đội */
function chiVao(x, y) { if (!chiAi || !tran) return false; let r = null, m = 95; for (const u of tran.tuong) { if (u.mau <= 0 || (chiAi.can === 'dich') !== (u.phe !== ta)) continue; const h = hinh[u.ben], p = chieu(h.x, 1, h.z), l = Math.hypot(p.x - x, p.y - y); if (l < m) { m = l; r = u; } } if (!r) return false; lenhDoiVD(chiAi.i, r); return true; }
function lenhHLV(i) { if (lenhVD()) return lenhDoiVD(i); const u = tran?.tuong[hlv], k = u?.lenhMang[i]; if (k && dangDau() && !(van ? (van.raLenh(k), true) : raLenh(tran, u, k))) { const b = el('lenh').querySelector(`[data-i="${i}"]`); b.classList.remove('lac'); void b.offsetWidth; b.classList.add('lac'); } }
function veLenh() {
  const e = el('lenh'), V = lenhVD(), u = hlv === null ? null : tran.tuong[hlv]; chiAi = null; e.classList.toggle('nho', !!V && !u); e.hidden = !u && !V; if (e.hidden) return;
  if (V) e.innerHTML = (u ? `<div class="aihlv">${(van?.chungDoi ? [hlv] : [ta, ta + 2]).map(k => `<button data-ai="${k}" aria-pressed="${k === hlv}" title="${tran.tuong[k].gt.ten}"></button>`).join('')}</div>` : '') + V.map((k, i) => { const p = lenhCua(tran.tuong[nhanLenh()].id, k); return `<button data-i="${i}" title="${p.ten} ${p.mota}"><kbd>${u ? i + 1 : 'ZXVB'[i]}</kbd><em>${iconLenh(tran.tuong[nhanLenh()], k, p)}</em><span>${p.ten}</span></button>`; }).join('') + '<p></p>'; else
  e.innerHTML = (tran.doi2 ? `<div class="aihlv">${(van?.chungDoi ? [hlv] : [ta, ta + 2]).map(k => `<button data-ai="${k}" aria-pressed="${k === hlv}" title="${tran.tuong[k].gt.ten}"></button>`).join('')}</div>` : '') + u.lenhMang.map((k, i) => { const p = lenhCua(u.id, k); return `<button data-i="${i}" title="${p.mota}"><kbd>${tenPhim(String(i + 1))}</kbd><em>${iconLenh(u, k, p)}</em>${p.ten}</button>`; }).join('') + '<p></p>';
  for (const b of e.querySelectorAll('[data-ai]')) { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(chanDung[tran.tuong[b.dataset.ai].id][0], 0, 0, 64, 64); b.append(c); }
}
function capLenh() {
  const V = lenhVD(); if (V) {
    if (hlv !== null && tran.tuong[hlv].guc && !tran.tuong[hlv ^ 2].guc) doiHLV(hlv ^ 2); if (chiAi && performance.now() > chiAi.het) chiAi = null; const e = el('lenh'), Q = luotLenh(), cho = Math.max(0, Q.sau - tran.t), N = tran.nao?.[ta]; for (const b of e.querySelectorAll('[data-ai]')) b.disabled = tran.tuong[b.dataset.ai].guc;
    V.forEach((k, i) => { const b = e.querySelector(`[data-i="${i}"]`), u = tran.tuong[nhanLenh()], dang = LENH_DOI[k] ? N?.lenh?.k === k : k === 'giuCuoi' ? u.khoaCuoi : u.lenh?.k === k && u.lenh.het > tran.t; b.classList.toggle('dang', !!dang); b.classList.toggle('chi', chiAi?.i === i); b.disabled = !dang && (Q.luot <= 0 || cho > 0); });
    const chu = chiAi ? `<mark>Bấm vào ${chiAi.can === 'dich' ? 'một địch' : 'một tướng mình'}</mark>` : `${Q.luot} lượt${cho > 0 && Q.luot ? `<br>chờ ${Math.ceil(cho)}s` : ''}`; if (e.lastChild.innerHTML !== chu) e.lastChild.innerHTML = chu; document.body.classList.toggle('chiai', !!chiAi); return;
  }
  if (tran.doi2) { if (tran.tuong[hlv].guc && !tran.tuong[hlv ^ 2].guc) doiHLV(hlv ^ 2); for (const b of el('lenh').querySelectorAll('[data-ai]')) b.disabled = tran.tuong[b.dataset.ai].guc; }
  const u = tran.tuong[hlv], cho = Math.max(0, u.lenhSau - tran.t), e = el('lenh'), chu = `${u.luotLenh} lượt${cho > 0 && u.luotLenh ? `<br>chờ ${Math.ceil(cho)}s` : ''}`;
  u.lenhMang.forEach((k, i) => { const b = e.querySelector(`[data-i="${i}"]`), dang = k === 'giuCuoi' ? u.khoaCuoi : u.lenh?.k === k && u.lenh.het > tran.t; b.classList.toggle('dang', !!dang); b.disabled = !dang && (u.luotLenh <= 0 || cho > 0); });
  if (e.lastChild.innerHTML !== chu) e.lastChild.innerHTML = chu;
}
el('lenh').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { moAm(); b.dataset.ai ? doiHLV(+b.dataset.ai) : lenhHLV(+b.dataset.i); b.blur(); } });
/** Dọn trận cũ, chuẩn bị ảnh và sân cho trận mới */
function donSan(id, sanNay) { hinh.forEach(h => h.bo()); danBong.xoa(); he.xoa(); da.xoa(); song.xoa(); lua.dat(null, 0); cho = bamDo = giuPhep = khoaMoi = null; giuPhim = null; nv.an(); chuot.trai = false; xoaVat(); chupChanDung(id, true); doiSan(sanNay); mua.length = 0; }
function batDau() {
  const VO = solo?.voDai ? solo : null, cap = VO?.tranToi, ben = VO ? VO.benTran(cap) : null;
  ta = 0; datPhe(0); const id = ben ? ben.map(b => b.id) : [chon.tuong, doiThu]; nguoi = chon.che === 'tay' || (VO && chon.vd === 'tay') || (chon.che === 'thu' && chon.ai === 'choi') ? 0 : null; hlv = chon.che === 'solo' || (VO && chon.vd === 'hlv') ? 0 : null; const TAP = solo ? null : dangTap(), ganNhau = TAP && nguoi !== null && TAP.ben[1].tap.kieu !== 'may';
  if (ben && nguoi === 0) ben[0].nguoi = true;
  hat = Math.floor(Math.random() * 1e9); const sanNay = solo ? solo.san : TAP ? TAP.san : bocSan()[0]; donSan(id, sanNay);
  { const c2 = VO?.cap2.find(c => c !== cap); phu = c2 ? { c: c2, tran: VO.tranNgam(c2) } : null; }                                     // cặp máy đấu máy chạy ngầm trong lúc bạn đánh
  if (VO) tran = new TranDau({ ben, ...VO.doiTran(cap), dieuKhien: [nguoi === null ? taoMay() : nguoiChoi, taoMay(chon.kho), taoMay(), taoMay(chon.kho)], hat, san: sanNay });
  else tran = new TranDau({ ben: solo ? solo.benDau() : TAP ? TAP.benDau().map((o, i) => chon.nhanhThu?.[i] ? { ...o, nhanh: chon.nhanhThu[i] } : o) : id.map((x, i) => ({ id: x, cap: chon.cap, ...(chon.nhanhThu?.[i] && { nhanh: chon.nhanhThu[i] }) })), dieuKhien: [nguoi === null ? taoMay() : nguoiChoi, taoMay(chon.kho)].map(f => TAP ? dieuKhienTap(f) : f), hat, san: sanNay });
  if (nguoi === 0) tran.tuong[0].nguoi = true;                                    // chiêu nào hỏi 'có phải người cầm không' (hướng, độ xa ngắm) thì Solo và Đấu Tập cũng phải đúng như Võ Đài
  if (TAP) TAP.gan(tran); if (ganNhau) tran.tuong.forEach((u, i) => { u.x = i ? 2 : -2.5; u.z = 0; tran.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; });
  dungHinh({ thang: VO ? null : solo?.thang, hiep: VO ? '' : solo ? `Hiệp ${solo.hiep + 1}` : `Cấp ${TAP?.cap ?? chon.cap}`, doi: VO && { a: VO.doi[cap.a], b: VO.doi[cap.b], ma: cap.ma, vong: VO.vong + 1 } }); bangTap.dung(!!TAP);
}
/** Vẽ thử một khung với những thứ sắp dùng (hiệu ứng chung, vật nặng mà file tướng khai ở `ham()`), để card màn hình dịch xong chương trình đổ bóng ngay từ lúc vào trận, giữa trận không đứng hình. Khung vẽ thử bị khung kế đè lên nên không ai thấy */
const daHam = new Set();
function hamTruoc() {
  const g = new THREE.Group(), x = cam.x, z = cam.z; for (const u of tran.tuong) { const f = VE[u.id].ham; if (!f || daHam.has(u.id)) continue; daHam.add(u.id); for (const o of f()) g.add(o); } if (!g.children.length && daHam.has('chung')) return;
  const cu = [...he.ds]; g.position.set(x, 0.5, z); canh.add(g); if (!daHam.has('chung')) { daHam.add('chung'); he.vet(x, z, 0, 2, 0.4, 0xffffff, {}); he.chem(x, z, 0, 2, 1, -1, 0xffffff, {}); he.vong(x, z, 1, 0xffffff, {}); he.no(x, 1, z, 0xffffff, 1); he.vun(x, 1, z, 4, [0xffffff], {}); he.bui(x, z, 3, {}); he.nutSan(x, z, 1); he.hinh('sao4', 0xffffff, x, 1, z, 1, {}); he.hinh('tia', 0xffffff, x, 1, z, 1, {}); he.capNhat(0.016); }
  for (const h of hinh) { h.vo.visible = true; h.vo.position.set(x, 1, z); }                                // vỏ khiên: dịch sẵn, không thì khựng ở lần nhận khiên đầu tiên
  may.render(canh, mat); canh.remove(g); thaHinh(g); for (const h of hinh) h.vo.visible = false; for (const e of he.ds) if (!cu.includes(e)) { canh.remove(e.o); thaHinh(e.o); } he.ds = cu; may.render(canh, mat);
}
const danBong = new DanBong(), taoHinh = u => { const h = new TuongHinh(canh, he, u); h.x = u.x; h.z = u.z; h.nhinPhe = (nguoi ?? hlv) === null ? null : ta; h.xemMay = nguoi === null; h.sw = sv; h.C = C; return h; }, dongHinh = () => { if (tran.tuong.length > tran.soGoc) danBong.dongBo(tran, hinh, taoHinh); };
/** Dựng hình, bảng máu, nút bấm cho trận đang có trong `tran` */
function dungHinh(bang) {
  sv.kho = chanDung; sv.dung(tran, ta, (c, k) => chanDung[(c.ao ? c.id : tran.tuong[k].idGoc) || c.id]?.[0]); hinh = tran.tuong.slice(0, tran.soGoc).map(taoHinh); danBong.chuan(tran, taoHinh); dongHinh();
  tran.tuong.slice(0, tran.soGoc).forEach(u => { const a = VE[u.id].anh; if (a) for (const k of a.dich ? tran.dichs(u).map(q => q.id) : [u.id]) for (const g of a.dang || ['']) dungSanAnh(g ? k + ':' + g : k, a.n); });                 // ảo ảnh dựng sẵn
  cam.coi = gd.lop = null; cam.hx = cam.hz = undefined; nang.target.position.set(0, 0, 0); nang.position.set(-9 * tran.san.w / 22, 16 * tran.san.w / 22, 6 * tran.san.w / 22);
  tich = khung = quayCham = ketThuc = 0; xemTruoc?.tat(); xemTruoc = null; cham.dung(nguoi === null ? null : tran.tuong[nguoi], tran); tk = { tuong: [0, 0, 0, 0], day: [0, 0, 0, 0] }; datDung(false); dv.dung(tran); mv.dung(tran); dhv.dung(tran); rv.dung(tran); gap.dung(tran); gd.dung(tran, chanDung, nguoi, { hlv, ...bang }); veLenh(); el('vs').hidden = true; el('nlai').hidden = el('dlai').hidden = !!solo; el('menu').hidden = el('ket').hidden = true; document.body.classList.add('dau'); capNhatCam(0, true); hamTruoc(); for (const k of ['ntoc', 'dtoc']) el(k).hidden = !!van; veNutMat(); el('ndung').lastChild.textContent = van ? 'Menu' : 'Tạm dừng'; el('nmenu').hidden = !!van; el('dmenu').textContent = van ? 'Rời phòng' : 'Về sảnh'; el('dung').querySelector('h2').textContent = van ? 'Đang chơi mạng' : 'Tạm dừng'; window.__g = { tran, hinh, he, cam };
}
/** Nút con mắt: chỉ người ngồi xem mới bật được cả sân; huấn luyện viên và người chơi thấy theo mắt phe mình */
function veNutMat() { const xem = !!tran?.suong && nguoi === null && hlv === null; if (!xem) sv.caSan = false; el('nmat').hidden = !xem; el('nmat').lastChild.textContent = sv.caSan ? 'Cả sân' : 'Mắt phe xanh'; el('nmat').classList.toggle('bat', sv.caSan); }
const doiDung = () => datDung(van ? el('dung').hidden : !dung);
function datDung(v) { if (van) { dung = false; el('dung').hidden = !(v && tran && !tran.xong && el('chuanbi').hidden); return; } if (!tran || tran.xong || !el('menu').hidden) v = false; dung = v; el('dung').hidden = !v; el('ndung').lastChild.textContent = v ? 'Tiếp tục' : 'Tạm dừng'; }
function veMenu() { if (van) roiVan(); datDung(false); bangTap.dung(false); el('vs').hidden = true; solo = phu = null; cb.dong(); el('ket').hidden = true; el('menu').hidden = false; document.body.classList.remove('dau'); }

const rungMay = ms => { if (dungCham && tuyChon.rung) navigator.vibrate?.(ms); };
const mua = [], goc2 = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);                   // mua: vùng Mưa Băng đang rơi
function capMua(dt) { for (const m of mua) { m.t += dt; m.nhip -= dt; if (m.nhip <= 0 && m.t < m.giay) { m.nhip = 0.09; const g = Math.random() * 6.28, k = Math.sqrt(Math.random()) * m.r, x = m.x + Math.sin(g) * k, z = m.z + Math.cos(g) * k; he.saoBang(x, 3, z, x, z, 0.2, () => he.hinh('sao4', 0xbff2ff, x, 0.15, z, 0.6, { song: 0.25 })); } } while (mua.length && mua[0].t >= mua[0].giay) mua.shift(); }
const giua = (a, b, k = 0.5) => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k });
/** Đồ nghề đưa cho phần hình riêng của từng tướng */
let toiT = 0, toiMuc = 0;                                                              // sân tối đi trong lúc tung chiêu lớn
/** Đạn vừa bắn từ người thì dời điểm xuất phát về đúng đầu vũ khí */
const tuNong = (e, u) => { const p = tran.dan.find(q => q.id === e.id), h = hinh[u.ben]; if (p && h && !u.guc && Math.hypot(p.x0 - u.x, p.z0 - u.z) < 1) { he.lechTen(e.id, p, h.nong()); h.hh.kick = 1; } };
/** Vệt sét gãy khúc nối hai điểm trên sàn, cao ngang ngực */
const setNoi = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.ceil(l / 0.7)), g = Math.atan2(x1 - x0, z1 - z0), px = Math.cos(g), pz = -Math.sin(g); for (const [lop, mau, rong] of [[0, 0x6fc4ff, 0.5], [1, 0xffffff, 0.2]]) { let a = [x0, z0]; for (let i = 1; i <= n; i++) { const k = i / n, d = i === n ? 0 : (i % 2 ? 1 : -1) * (0.16 + 0.16 * Math.random()), b = [x0 + (x1 - x0) * k + px * d, z0 + (z1 - z0) * k + pz * d]; he.vet(a[0], a[1], Math.atan2(b[0] - a[0], b[1] - a[1]), Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.06, rong, mau, { y: 1 + lop * 0.02, song: 0.3 + 0.12 * k, vuong: 1 }); a = b; } } };
/** Gỡ hết thứ xấu: vòng sáng hất văng các biểu tượng đang dính */
const tayXau = u => { gd.vangXau(u.ben); he.vong(u.x, u.z, 2.1, 0xffffff, { song: 0.45 }); he.vong(u.x, u.z, 1.4, 0xbdf5ff, { song: 0.35 }); he.no(u.x, 1, u.z, 0xe8fbff, 1.5); keu('tapTrung'); };
const C = { sw: sv, rv, get nguoi() { return nguoi; }, nong: u => { const h = hinh[u?.ben]; return h && !u.guc && Math.hypot(h.x - u.x, h.z - u.z) < 1 ? h.nong() : null; }, toi(giay) { if (tuyChon.chop) toiT = Math.max(toiT, giay); }, he, gd, keu, rung, rungMay, THREE, vA: 0, get san() { return san; }, get tran() { return tran; }, get hinh() { return hinh; }, khung(v) { if (!khacLop) khung = Math.max(khung, v); }, cham(v) { quayCham = Math.max(quayCham, v); }, mep: (x, z, g) => xaMep(tran.san, x, z, g),
  hinhCua: i => hinh[i], noi(u, s, giay) { gd.themLoi(u.ben, s, giay); }, chu(u, s, mau = '#ffffff', co = 0.95) { if (u) gd.themSo(u.x, 2.45, u.z, s, mau, co); }, to(u, s, mau, co = 1) { if (u) gd.chuTo(u.x, 2.7, u.z, s, mau, co); } };
const vatHinh = new Map();                                                          // vật trên sân: ụ pháo, robot, bãi lửa…
function xoaVat() { for (const o of vatHinh.values()) { canh.remove(o.g); thaHinh(o.g); } vatHinh.clear(); }
const XL = {
  vatMoi(e, u) { const v = tran.vat.find(q => q.id === e.id), f = VAT[e.loai]; if (!f || !v) return; const o = f(C, v, u); if (!o) return; canh.add(o.g); o.g.position.set(v.x, 0, v.z); vatHinh.set(e.id, Object.assign(o, { v })); },
  vatMat(e, u) { const o = vatHinh.get(e.id); if (!o) return; vatHinh.delete(e.id); canh.remove(o.g); thaHinh(o.g); o.tat?.(e.vi, u); },
  vatTrung(e) { gd.themSo(e.x, 1.7, e.z, String(Math.max(1, Math.round(e.st))), '#d5dde8', 0.8); he.vun(e.x, 0.8, e.z, 4, [0xffe08a, 0xffffff], { toa: 2, len: 3, co: 0.05, song: 0.35 }); vatHinh.get(e.id)?.trung?.(); keu('tenCam'); },
  noDan(e, u, d) { const f = DAN[e.hinh]?.no; if (f) return f(C, e, u, d); keu('no'); he.no(e.x, 0.9, e.z, u.gt.mau, e.r * 0.9); he.vong(e.x, e.z, e.r, u.gt.mau, { song: 0.32 }); he.bui(e.x, e.z, 6, { co: 0.6, toa: e.r * 0.6 }); },
  suyYeu(e, u) { gd.themSo(u.x, 2.5, u.z, 'SUY YẾU', '#c3cedb', 0.95); keu('toi'); he.vong(u.x, u.z, 0.4, 0x9aa3b5, { song: 0.4, r0: 1.5 }); for (let i = 0; i < 4; i++) he.hinh('khoi', 0xaab2c4, u.x + (Math.random() - 0.5) * 0.7, 1.7 - i * 0.35, u.z + 0.2, 0.55, { song: 0.5 + i * 0.1, no: 1.6, mo: 0.6 }); },
  phaDan(e, u) { he.no(e.x, 1.05, e.z, u.gt.mau, 0.8); he.vun(e.x, 1.05, e.z, 6, [0xffffff, u.gt.mau], { toa: 2.4, len: 2, co: 0.06, song: 0.4 }); keu('tenCam'); },
  /** Ẩn: tan thành khói từ chân lên đầu. Hiện: lớp kính quanh người nứt ra rồi vỡ */
  anThan(e, u) { keu('gio'); for (let i = 0; i < 9; i++) { const a = i * 2.4, k = 0.18 + 0.32 * Math.random(); he.hinh('khoi', i % 3 ? 0x4a3d72 : 0x9fb8e8, u.x + Math.sin(a) * k, 0.25 + i * 0.19, u.z + Math.cos(a) * k + 0.15, 0.75 + 0.3 * Math.random(), { song: 0.45 + 0.03 * i, no: 1.9, mo: 0.75, tre: i * 0.022, thuong: true }); } he.vong(u.x, u.z, 0.3, 0x8fd8ff, { song: 0.3, r0: 1.3 }); },
  hienHinh(e, u) { keu('vo'); he.kinhVo(u.x, 1, u.z); },
  doiCho(e, u, d) { const l = Math.hypot(e.x1 - e.x, e.z1 - e.z), g = Math.atan2(e.x1 - e.x, e.z1 - e.z); if (l > 0.3) { he.vet(e.x, e.z, g, l, 0.5, u.gt.mau, { y: 1.1, song: 0.3 }); he.vet(e.x1, e.z1, g + Math.PI, l, 0.5, e.nguoi ? d.gt.mau : 0xffffff, { y: 0.7, song: 0.3 }); } for (const [x, z, m] of [[e.x, e.z, u.gt.mau], [e.x1, e.z1, e.nguoi ? d.gt.mau : u.gt.mau]]) { he.bui(x, z, 8, { co: 0.8, toa: 0.7, y: 0.6, mau: m }); he.vong(x, z, 1.3, m, { song: 0.35 }); he.hinh('sao4', 0xffffff, x, 1.1, z, 1.5, { song: 0.2 }); } keu('gio'); keu('nhay'); if (e.nguoi) { khung = Math.max(khung, 0.07); rung(4, 0.14); } },
  hienRa(e, u) { he.bui(e.x, e.z, 6, { co: 0.7, toa: 0.6, y: 0.5, mau: 0x4a3f70 }); he.no(u.x, 1, u.z, u.gt.mau, 1); he.bui(u.x, u.z, 5, { co: 0.6, toa: 0.6 }); keu('nhay'); },
  troi(e, u) { he.vong(u.x, u.z, 0.9, 0xb7e07a, { song: 0.6, r0: 1.8 }); he.nutSan(u.x, u.z, 1.4); keu('choang'); },
  mu(e, u) { gd.themSo(u.x, 2.3, u.z, 'MÙ', '#c9c2e8', 0.9); he.bui(u.x, u.z, 5, { co: 0.6, toa: 0.4, y: 1.4, mau: 0x3b2f5c }); },
  truot(e, u) { gd.themSo(u.x, 2.2, u.z, 'TRƯỢT', '#c9c2e8', 0.85); },
  moLai() {},
  vung(e, u) { if (e.pk) { he.no(u.x + Math.sin(u.g) * 1.2, 1, u.z + Math.cos(u.g) * 1.2, 0xffcf5a, 0.7 + e.pk * 0.25); } const V = hinh[u.ben].vetDanh(e.dem), T = u.cs.tam + 0.45; if (V.kieu === 'chem') he.chem(u.x, u.z, u.g, T, V.a0, V.a1, u.gt.mau, { nghieng: V.nghieng, y: V.y }); else { const s = Math.sin(u.g), c = Math.cos(u.g), x = u.x + c * V.x * 0.5, z = u.z - s * V.x * 0.5; he.vet(x + s * 0.45, z + c * 0.45, u.g, T - 0.2, 0.3, u.gt.mau, { y: V.y, song: 0.16 }); he.vet(x + s * 0.7, z + c * 0.7, u.g, T - 0.5, 0.12, 0xffffff, { y: V.y + 0.01, song: 0.12 }); if (e.trung) he.hinh('sao4', 0xffffff, u.x + s * (T - 0.1), V.y, u.z + c * (T - 0.1), 0.95, { song: 0.12 }); } keu(VE[u.id].tieng?.vung || 'vungKiem'); },
  lao(e, u) { keu('huc'); he.bui(u.x, u.z, 7, { co: 0.6, hx: -Math.sin(e.huong) * 0.8, hz: -Math.cos(e.huong) * 0.8 }); he.vet(u.x, u.z, e.huong, Math.min(e.dai + 0.4, xaMep(tran.san, u.x, u.z, e.huong)), 1.05, u.gt.mau, { y: 0.6, song: 0.36 }); },
  laoTrung(e, u, d) { const p = giua(u, d, 0.6); if (e.day) { he.khienNo(p.x, p.z, e.huong, u.gt.mau); keu('hucTrung'); } else { he.chem(u.x, u.z, e.huong, 2.4, 1.3, -1.3, 0xffffff, { day: 0.7, song: 0.26, y: 1 }); keu('quet'); } he.no(p.x, 1.05, p.z, u.gt.mau, 1.4); khung = Math.max(khung, 0.06); rung(3, 0.1); },
  diaChan(e, u) { const s = Math.sin(e.huong), c = Math.cos(e.huong); keu('tuong'); rung(6, 0.22); rungMay(28); for (let i = 1; i <= 4; i++) { const k = i * 1.05; he.nutSan(u.x + s * k, u.z + c * k, 1.7); he.vun(u.x + s * k, 0.3, u.z + c * k, 6, [0x8d97a8, 0x5b6472, 0xffcf5a], { toa: 1.4, len: 4.5, co: 0.11, song: 0.7 }); he.bui(u.x + s * k, u.z + c * k, 3, { co: 0.55 }); } he.vet(u.x + s * 0.5, u.z + c * 0.5, e.huong, 4.2, 0.5, 0xffcf5a, { y: 0.12, song: 0.35 }); },
  hut(e, u) { keu('gio'); he.vong(u.x, u.z, 0.4, 0xb8ffc9, { song: 0.3, r0: 2.4 }); },
  muaBang(e) { he.vong(e.x, e.z, e.r, 0x9fe8ff, { song: 0.4 }); mua.push({ ...e, t: 0, nhip: 0 }); },
  hoi(e, u) { gd.themSo(u.x, hinh[e.u].m.cao, u.z, '+' + Math.round(e.v), 'hoi', 1.05); for (let i = 0; i < 5; i++) he.hinh('sao4', 0x7ff0a8, u.x + Math.random() - 0.5, 0.4 + Math.random(), u.z + Math.random() - 0.5, 0.5, { song: 0.5, no: 0.6 }); keu('hoi'); },
  khien(e, u) { keu('khienLen'); he.vong(u.x, u.z, 1.2, 0x9fd4ff, { song: 0.3 }); },
  coPhep(e, u) { he.vong(u.x, u.z, 1, 0xbdf5ff, { song: 0.35, r0: 1.7 }); keu('khienLen'); },
  voKhien(e, u) { keu('vo'); he.vun(u.x, 1, u.z, 12, [0xffffff, 0x9fd4ff], { toa: 2.6, len: 3, co: 0.08, song: 0.5 }); },
  mienST(e, u) { gd.themSo(u.x, 2.2, u.z, 'MIỄN', '#ffcf5a', 0.85); keu('chanKhien'); },
  chanChieu(e, u) { if (u.chuChan === tran.t) return; u.chuChan = tran.t; gd.themSo(u.x, 2.3, u.z, 'CHẶN CHIÊU', '#d9b8ff', 0.9); he.vong(u.x, u.z, 1.4, 0xb58cff, { song: 0.35 }); keu('chanKhien'); },
  yChi(e, u) { gd.chuTo(u.x, 2.9, u.z, 'BẤT DIỆT!', '#ffcf5a', 0.9); keu('batTu'); he.no(u.x, 1, u.z, 0xffcf5a, 2); rung(5, 0.2); },
  kichMon(e, u) { gd.nayMon(u.ben, e.id); },
  lenh(e, u) { const p = lenhCua(u.id, e.lenh); gd.themSo(u.x, 2.5, u.z, (e.tat ? 'Mở chiêu cuối' : p.ten).toUpperCase(), '#ffcf5a', 0.95); keu('lenh'); },
  luot(e, u) { hinh[u.ben].luotMuot(e.x, e.z, e.x1, e.z1, 0.1); const g = Math.atan2(e.x1 - e.x, e.z1 - e.z), l = Math.hypot(e.x1 - e.x, e.z1 - e.z), m = e.xuyen ? 0xffe08a : u.gt.mau; if (l > 0.2) he.vet(e.x, e.z, g, l, 0.8, m, { y: 0.9, song: 0.32 }); he.bui(e.x, e.z, 5, { co: 0.5 }); he.no(e.x1, 1, e.z1, m, 1.1); keu('nhay'); },
  dungDo(e, u, d) {                                                                  // hình riêng của từng phép và trang bị
    gd.nayMon(u.ben, e.id, 1.25); const X = Math.sin(e.huong), Z = Math.cos(e.huong);
    ({ tocBien() { const c = [[e.x, e.z], [u.x, u.z]]; setNoi(c[0][0], c[0][1], c[1][0], c[1][1]); he.hinh('tia', 0xffffff, e.x, 1, e.z, 1.5, { song: 0.16 }); he.vong(u.x, u.z, 1.1, 0x9fe4ff, { song: 0.35 }); he.vun(u.x, 1, u.z, 10, [0xffffff, 0x8fd8ff, 0xffe08a], { toa: 2.4, len: 3, co: 0.07, song: 0.45 }); keu('set'); }, laChan() { he.vong(u.x, u.z, 1.3, 0xcfeaff, { song: 0.4, r0: 2 }); he.hinh('tia', 0xe6f6ff, u.x, 1, u.z, 1.8, { song: 0.16 }); keu('khienLen'); }, hoiMau() { he.vong(u.x, u.z, 1.3, 0x8df08a, { song: 0.45 }); for (let i = 0; i < 7; i++) he.hinh('sao4', i % 2 ? 0xb9ff9a : 0xffffff, u.x + (Math.random() - 0.5) * 1.1, 0.4 + Math.random() * 1.4, u.z + 0.3, 0.45, { song: 0.4 + i * 0.05, tre: i * 0.03 }); },
      neo() { he.nutSan(u.x, u.z, 1.8); he.vong(u.x, u.z, 1.1, 0x8fb4ff, { song: 0.5 }); keu('daRoi'); }, thieuDot() { he.vet(u.x, u.z, goc2(u, d), Math.hypot(d.x - u.x, d.z - u.z), 0.35, 0xff7a3a, { y: 1.1, song: 0.3 }); keu('lua'); }, kietSuc() { he.vet(u.x, u.z, goc2(u, d), Math.hypot(d.x - u.x, d.z - u.z), 0.3, 0xc06ad6, { y: 1.1, song: 0.3 }); he.vong(d.x, d.z, 1.1, 0xc06ad6, { song: 0.5 }); keu('saoRoi'); },
      thanhTay() { tayXau(u); }, khanThuyNgan() { tayXau(u); }, xungLuc() { he.vong(u.x, u.z, 3.4, 0xffffff, { song: 0.4 }); he.vong(u.x, u.z, 3, 0x8fb4ff, { song: 0.5 }); he.bui(u.x, u.z, 9, { co: 0.7, toa: 2.4 }); rung(5, 0.18); keu('hucTrung'); },
      dongHoCat() { he.no(u.x, 1, u.z, 0xffcf5a, 1.8); keu('goKhien'); }, guomTanBao() { he.chem(d.x, d.z, e.huong, 1.6, 1.2, -1.2, 0xff4d6a, { day: 0.8, song: 0.32, y: 1 }); keu('quet'); }, riuLoc() { he.chem(u.x, u.z, u.g, 2.7, 2.6, -3.68, 0xffa04d, { day: 0.8, y: 0.9, song: 0.36 }); keu('xoay'); },
      daiTenLua() { for (let i = -2; i <= 2; i++) he.vet(u.x, u.z, e.huong + i * 0.22, 3, 0.3, 0xff7a3a, { y: 1, song: 0.34 }); keu('banManh'); }, gangTu() { he.vet(d.x, d.z, goc2(d, u), Math.hypot(d.x - u.x, d.z - u.z), 0.45, 0xc7a2ff, { y: 1, song: 0.4 }); keu('gio'); },
      tuVaDanLoi() { for (const [r, c, s] of [[6, 0xffd98a, 0.6], [4, 0xffffff, 0.45], [2, 0xffd98a, 0.35]]) he.vong(u.x, u.z, r, c, { song: s }); for (const b of [u, ...tran.bans(u)]) if (b.mau > 0 && Math.hypot(b.x - u.x, b.z - u.z) <= 6) he.vet(b.x, b.z, b.g, 1.6, 0.5, 0xffe9b8, { y: 0.4, song: 0.5 }); keu('chuong'); keu('gio'); } })[e.id]?.();
  },
  huy(e, u) { gd.themSo(u.x, 2.3, u.z, 'HỦY', '#ffffff', 0.8); },
  chieu(e, u, d) { if (cham.lenh?.k === e.ten && u.ben === nguoi) cham.lenh = null; if (cho && u.ben === nguoi && cho.k === e.ten) cho = null; const K = (e.lai ? u.gay?.c : u.gt.chieu[e.ten])?.kieu; VE[u.id].chieu?.[K]?.(e, u, d, C); if (e.ten === 's4' && !e.lai && K !== 'battu' && K !== 'thantien') { gd.themSo(u.x, 2.4, u.z, u.gt.chieu.s4.ten.toUpperCase(), u.gt.mauChu || '#ffe08a', 1.05); he.vong(u.x, u.z, 1.7, u.gt.mau, { song: 0.55 }); keu('tuThan'); } if (K === 'khien') { keu('gioKhien'); he.bui(u.x, u.z, 4, { co: 0.4 }); he.vong(u.x, u.z, 1.3, u.gt.mau); } if (K === 'keo') keu('keoDay'); if (K === 'battu') { keu('goKhien'); gd.themSo(u.x, 2.3, u.z, u.gt.chieu.s4.ten.toUpperCase(), '#ffcf5a', 1); } if (K === 'thantien') { keu('tuThan'); gd.themSo(u.x, 2.3, u.z, u.gt.chieu.s4.ten.toUpperCase(), '#ffe08a', 1); he.vong(u.x, u.z, 1.6, 0xffe08a, { song: 0.6 }); } },
  quet(e, u) { const c = u.gt.chieu.s1, a = c.goc * Math.PI / 360; keu('quet'); he.chem(u.x, u.z, e.huong, c.tam + 0.45, a, -a, u.gt.mau, { day: 1.15, song: 0.3, y: 0.85, nghieng: 0.1 }); he.chem(u.x, u.z, e.huong, c.tam * 0.72, a * 0.8, -a * 0.9, 0xffffff, { day: 0.35, song: 0.22, y: 0.95, nghieng: 0.1 }); he.bui(u.x + Math.sin(e.huong) * 1.6, u.z + Math.cos(e.huong) * 1.6, 4, { co: 0.4, toa: 1.2 }); },
  dam(e, u) { const c = u.gt.chieu.s2, s = Math.sin(e.huong), n = Math.cos(e.huong), m = new THREE.Color(u.gt.mau).lerp(new THREE.Color(0xff3b3b), Math.min(1, e.thap * 1.1)).getHex(), l = Math.min(c.dai, xaMep(tran.san, u.x, u.z, e.huong)); keu('dam'); he.hinh('sao4', 0xffffff, u.x + s * 0.8, 1, u.z + n * 0.8, 1.3, { song: 0.14 }); he.vet(u.x + s * 0.4, u.z + n * 0.4, e.huong, l, 0.62, m, { y: 0.95, song: 0.3 }); he.vet(u.x + s * 0.4, u.z + n * 0.4, e.huong, l * 0.8, 0.22, 0xffffff, { y: 1, song: 0.22 }); he.bui(u.x - s * 0.3, u.z - n * 0.3, 5, { co: 0.45, hx: -s, hz: -n }); },
  xoay(e, u) { const r = u.gt.chieu.p.tam + 0.45; keu('xoay'); for (const [q, y, m] of [[1, 0.8, u.gt.mau], [0.7, 1.15, 0xffffff]]) he.chem(u.x, u.z, u.g, r * q, 2.6, -3.68, m, { day: q === 1 ? 0.85 : 0.3, y, song: 0.36 }); he.bui(u.x, u.z, 8, { co: 0.5, toa: r }); he.vong(u.x, u.z, r, 0xdfe8f5, { song: 0.32 }); },
  phanPhan(e, u) { keu('chemManh'); keu('noTo'); rung(12, 0.4); rungMay(60); he.nutSan(e.x, e.z, e.r); he.vong(e.x, e.z, e.r, 0xffcf5a, { song: 0.45 }); he.no(e.x, 1.1, e.z, 0xffcf5a, e.r); he.vun(e.x, 0.6, e.z, 18, [0xffcf5a, 0xfff3c9, 0xff7a4a], { toa: 4, len: 5, co: 0.1, song: 0.8 }); C.to(u, 'PHẢN PHÁN!', '#ffcf5a', 1.2); },
  batTu(e, u) { keu('batTu'); rung(5, 0.25); rungMay(30); he.nutSan(u.x, u.z, 3.4); he.vong(u.x, u.z, 3, 0xffcf5a, { song: 0.5 }); he.no(u.x, 1.1, u.z, 0xffcf5a, 2.2); he.vun(u.x, 0.6, u.z, 14, [0xffcf5a, 0xfff3c9, 0xc98a1c], { toa: 3, len: 5, co: 0.09, song: 0.9 }); san.hoReo(1.4); u.dangBatTu = true; },
  nhay(e, u) { keu('nhay'); he.bui(u.x, u.z, 6, { co: 0.5, hx: Math.sin(e.huong) * 0.5, hz: Math.cos(e.huong) * 0.5 }); },
  saoNon(e, u) { const c = u.gt.chieu.s3; for (let i = -1; i <= 1; i++) { const g = e.huong + i * c.goc * Math.PI / 540, k = c.tam * (i ? 0.68 : 0.82), x = e.x + Math.sin(g) * k, z = e.z + Math.cos(g) * k; he.saoBang(u.x, 2.3, u.z, x, z, 0.13 + Math.abs(i) * 0.03, () => { he.no(x, 0.35, z, 0x9fe8ff, 0.9); he.vun(x, 0.3, z, 6, [0xbff2ff, 0xffffff, 0xffe08a], { toa: 2, len: 3, co: 0.08, song: 0.5 }); he.vong(x, z, 1, 0x9fe8ff, { song: 0.35 }); }); } keu('saoRoi'); const v = he.vungBao({ kieu: 1, dai: c.tam + 0.3, goc: c.goc, mau: u.ben % 2 ? DICH : BAN }); v.dat(e.x, e.z, e.huong, 1); v.tat(); },
  dapDat(e, u) { keu('dapDat'); he.bui(u.x, u.z, 4, { co: 0.4 }); },
  cham(e, u) { he.bang(u.x, u.z); },
  /** Elara lách sang bên thành vệt lá, để lại chữ Né */
  neDon(e, u) { keu('tapTrung'); keu('gio'); gd.themSo(u.x, hinh[e.u].m.cao, u.z, 'NÉ', '#b8ffc9', 1.15); const g = (e.huong ?? 0) + Math.PI / 2; he.vet(u.x - Math.sin(g) * 0.9, u.z - Math.cos(g) * 0.9, g, 1.8, 0.7, 0x7ad67a, { y: 0.9, song: 0.32 }); he.vun(u.x, 1.1, u.z, 12, [0x7ad67a, 0xb8ffc9, 0x4fa85a], { hx: Math.sin(g) * 2.4, hz: Math.cos(g) * 2.4, toa: 1.4, len: 2, co: 0.09, song: 0.9, dep: 0.2 }); },
  nhamChuan(e, u) { const b = tran.tuong[e.d]; keu('tapTrung'); he.hinh('sao4', 0xb8ffc9, b.x, 1.7, b.z, 1.5, { song: 0.35, no: 0.6 }); he.vong(b.x, b.z, 1.1, 0x7ad67a, { song: 0.4 }); },
  tapTrung(e, u) { keu('tapTrung'); he.hinh('sao4', 0xffe08a, u.x, 1.5, u.z, 1.2, { song: 0.4, no: 0.6 }); },
  vongLua() { keu('lua'); rung(5, 0.4); rungMay(40); gd.chuTo(cam.x, 1, cam.z, 'VÒNG LỬA!', '#ff8a2b', 0.9); san.hoReo(1.2); },
  daBao(e) { da.bao(e.id, e.x, e.z, e.r, e.giay, e.loai); },
  songBao(e) { keu('gio'); gd.chuTo(-e.chieu * tran.bien.w * 0.5, 1, e.z, 'SÓNG!', '#8fd8ff', 0.8); },
  songToi() { keu('song'); rung(3, 0.5); },
  daRoi(e) {
    if (e.loai === 'set') { da.roi(e.id); keu('set'); rung(4, 0.16); let x = e.x + 0.8, y = 9; for (let i = 0; i < 6; i++) { const X = i === 5 ? e.x : e.x + (Math.random() - 0.5) * 1.6, Y = 9 - (i + 1) * 1.5; he.tiaSet(x, y, X, Y, e.z, i); x = X; y = Y; } he.no(e.x, 0.6, e.z, 0xd9c2ff, 2); he.vong(e.x, e.z, 1.7, 0xc9a2ff, { song: 0.35 }); he.vun(e.x, 0.3, e.z, 8, [0xffffff, 0xd9c2ff], { toa: 2.6, len: 4, co: 0.07, song: 0.5 }); return; }
    if (e.loai === 'phao') { da.roi(e.id); keu('phao'); noLon(C, e.x, e.z, 1.9, { mau: 0xff8a3a, khoi: 0x4a4048, vun: [0xa9794e, 0x5a3b28, 0xffb04a] }); he.vun(e.x, 0.4, e.z, 12, [0xa9794e, 0x5a3b28, 0xffb04a], { toa: 3.4, len: 5, co: 0.14, song: 0.8 }); he.nutSan(e.x, e.z, 2.8); rung(7, 0.25); return; }
    if (e.loai === 'dungNham') { da.roi(e.id); keu('chay'); keu('daRoi'); rung(3, 0.14); for (let i = 0; i < 3; i++) he.hinh('sao4', [0xffe08a, 0xff9a3d, 0xff5a2a][i], e.x, 0.5 + i * 0.7, e.z, 2.2 - i * 0.4, { song: 0.4, no: 1 }); he.vong(e.x, e.z, 1.8, 0xff7a3a, { song: 0.4 }); he.vun(e.x, 0.3, e.z, 16, [0xffe08a, 0xff9a3d, 0xff5a2a, 0x3f3440], { toa: 2.2, len: 8, co: 0.14, song: 1 }); return; }
 da.roi(e.id); keu('daRoi'); rung(3, 0.14); he.nutSan(e.x, e.z, 2.6); he.vun(e.x, 0.4, e.z, 14, [0x8d97a8, 0x5b6472, 0x3d4452], { toa: 3, len: 5, co: 0.15, song: 0.8 }); he.bui(e.x, e.z, 8, { co: 0.75, toa: 1.5, mau: 0xb4bccb }); },
  huc(e, u) { keu('huc'); he.bui(u.x - Math.sin(e.huong) * 0.4, u.z - Math.cos(e.huong) * 0.4, 7, { co: 0.6, hx: -Math.sin(e.huong) * 0.8, hz: -Math.cos(e.huong) * 0.8 }); he.vet(u.x, u.z, e.huong, 2.7, 1.1, u.gt.mau, { y: 0.55, song: 0.32 }); },
  hucTrung(e, u, d) { const p = giua(u, d, 0.6); he.khienNo(p.x, p.z, e.huong, u.gt.mau); he.no(p.x, 1.05, p.z, u.gt.mau, 1.5); he.vun(p.x, 1, p.z, 8, [0xffffff, 0x5aa9ff, 0xffcf5a], { hx: Math.sin(e.huong) * 4, hz: Math.cos(e.huong) * 4, co: 0.07, song: 0.45 }); keu('hucTrung'); khung = Math.max(khung, 0.06); rung(3, 0.1); },
  tichDay(e, u) { const s = Math.sin(u.g), c = Math.cos(u.g); he.hinh('sao4', 0xffe08a, u.x + s * 0.75, 1.15, u.z + c * 0.75, 1.5, { song: 0.28, quay: 0.4 }); he.vong(u.x, u.z, 1.2, 0xffe08a, { song: 0.3 }); keu('tichDay'); },
  non(e, u) { const C = u.gt.chieu.p; for (let i = -2; i <= 2; i++) he.vet(u.x + Math.sin(e.huong) * 0.5, u.z + Math.cos(e.huong) * 0.5, e.huong + i * C.goc * Math.PI / 180 / 4.6, C.tam - 0.4, i ? 0.3 : 0.44, i % 2 ? 0xffe08a : u.gt.mau, { y: 0.95, song: 0.26 }); const v = he.vungBao({ kieu: 1, dai: C.tam, goc: C.goc, mau: u.ben % 2 ? DICH : BAN }); v.dat(u.x, u.z, e.huong, 1); v.tat(); he.bui(u.x + Math.sin(e.huong), u.z + Math.cos(e.huong), 5, { hx: Math.sin(e.huong) * 1.6, hz: Math.cos(e.huong) * 1.6, co: 0.45 }); keu('gio'); },
  ban(e, u) { const hp = e.hinh || (e.loai === 'thuong' && VE[u.id].dan); if (hp && DAN[hp]) { const p = tran.dan.find(q => q.id === e.id) || {}; he.taoTenRieng(e.id, DAN[hp](C, u, p, e)); tuNong(e, u); keu(DAN[hp].tieng || 'bungDay'); return; } const K = u.gt.chieu[e.loai]?.kieu; he.taoTen(e.id, K || 'thuong', e.tapTrung ? 0xffe08a : u.gt.mau, e.day || e.tapTrung); tuNong(e, u); if (K === 'thantien') { keu('banThan'); rung(6, 0.2); rungMay(30); he.no(u.x + Math.sin(e.huong), 1.05, u.z + Math.cos(e.huong), 0xffe08a, 1.8); he.vong(u.x, u.z, 2.4, 0x9cf0b4, { song: 0.4 }); he.bui(u.x, u.z, 7, { co: 0.6, hx: -Math.sin(e.huong), hz: -Math.cos(e.huong) }); san.hoReo(1.4); } else if (K === 'keo') { keu('banManh'); he.vong(u.x + Math.sin(e.huong) * 0.6, u.z + Math.cos(e.huong) * 0.6, 1, 0xffffff, { song: 0.22 }); he.bui(u.x, u.z, 3, { co: 0.4 }); } else keu('bungDay'); },
  hetTen(e) { he.xoaTen(e.id); },
  tenCam(e, u) { if (u === undefined && he.ten.get(e.id)?.rieng) return; he.vun(e.x, 1.05, e.z, 5, [0x8d97a8, 0xffe08a], { hx: -Math.sin(e.huong) * 2, hz: -Math.cos(e.huong) * 2, toa: 1.6, len: 2.5, co: 0.06, song: 0.4 }); he.hinh('tia', 0xffffff, e.x, 1.05, e.z, 0.6, { song: 0.1 }); keu('tenCam'); },
  trung(e, u, d) {                                                                   // u: người trúng, d: người đánh
    if (e.chieu === 'lua') { u.gopLua = (u.gopLua || 0) + e.st; he.hinh('sao4', 0xff8a2b, u.x, 0.6, u.z, 0.8, { song: 0.2 }); if ((u.demLua = (u.demLua || 0) + 1) % 3 === 0) { gd.themSo(u.x, hinh[e.u].m.cao, u.z, String(Math.round(u.gopLua)), '#ff8a2b', 0.9); u.gopLua = 0; keu('chay'); } return; }
    if (e.vo) { gd.themSo(u.x, hinh[e.u].m.cao - 0.1, u.z, String(Math.max(1, Math.round(e.st))), '#c3cedb', 1); he.vun(u.x, 1.1, u.z, 5, [0xffe08a, 0xffffff, 0xffb030], { toa: 2.4, len: 3, co: 0.05, song: 0.4 }); hinh[e.u].chop = tuyChon.chop ? 0.7 : 0.25; hinh[e.u].hh.giat = 0.35; keu('chanKhien'); return; }
    if (e.khoa || u.noMau?.yen()) { he.vun(u.x, 1, u.z, 6, [0xffcf5a, 0xfff3c9], { toa: 2, len: 3, co: 0.07, song: 0.5 }); if (u.ghiNo !== null || u.noMau?.yen()) { gd.themSo(u.x, hinh[e.u].m.cao - 0.1, u.z, String(Math.max(1, Math.round(e.st))), '#b9b6c4', 0.95); keu('chanKhien'); hinh[e.u].chop = tuyChon.chop ? 0.6 : 0.2; return; } }                    // Valerius đang bất tử: số bị chặn màu xám
    if (e.chieu === 'donPhep') { gd.themSo(u.x + 0.45, hinh[e.u].m.cao - 0.3, u.z, String(Math.max(1, Math.round(e.st))), '#d3a8ff', 0.95); return; }
    if (e.chieu === 'dot' || e.chieu === 'mon' || e.chieu === 'chia') { gd.themSo(u.x + 0.4, hinh[e.u].m.cao - 0.45, u.z, String(Math.max(1, Math.round(e.st))), e.loai, 0.75); if (e.chieu === 'dot') he.hinh('sao4', 0xff8a2b, u.x, 0.8, u.z, 0.7, { song: 0.2 }); return; }
    if (['set', 'dungNham', 'song', 'vo'].includes(e.chieu)) { gd.themSo(u.x, hinh[e.u].m.cao - 0.1, u.z, String(Math.round(e.st)), e.loai, 1.2); hinh[e.u].dau = 0.3; hinh[e.u].chop = tuyChon.chop ? 1 : 0.35; return; }
    const K = d.gt.chieu[e.chieu]?.kieu;
    const h = hinh[e.u], g = e.huong ?? 0, x = u.x - Math.sin(g) * 0.35, z = u.z - Math.cos(g) * 0.35; const to = e.chieu !== 'danh';
    gd.themSo(u.x, h.m.cao - 0.1, u.z, Math.max(1, Math.round(e.st)) + (e.chi > 1 ? ' KÉP!' : e.chi ? '!' : ''), e.chi > 1 ? '#ffc21a' : e.chi ? '#ffe14d' : e.loai, e.chi > 1 ? 2 : e.chi ? 1.6 : to ? 1.35 : 1); if (e.chi) khung = Math.max(khung, 0.06);
    if (e.chan) { he.loeKhien(); keu('chanKhien'); const kx = u.x + Math.sin(u.g) * 1.05, kz = u.z + Math.cos(u.g) * 1.05; he.no(kx, 1, kz, 0x5aa9ff, 0.8); he.vun(kx, 1, kz, 5, [0xffffff, 0x5aa9ff], { co: 0.05, song: 0.35 }); return; }
    h.dau = to ? 0.3 : 0.16; h.chop = tuyChon.chop ? 1 : 0.35; h.hh.giat = to ? 1 : 0.55;
    if (e.chieu === 'tuong') return;
    if (K === 'thantien') { const X = Math.sin(g), Z = Math.cos(g); khung = 0.12; quayCham = Math.max(quayCham, 0.35); rung(10, 0.35); rungMay(50); keu('trungThan'); he.hinhSan('ung', 0xb8ffc9, u.x - X * 1.5, 1.3, u.z - Z * 1.5, g, 3.6, { song: 0.5, di: 4.5 }); he.no(x, 1, z, 0xffe08a, 2.4); he.vong(u.x, u.z, 2.6, 0xffe08a); he.vun(x, 1, z, 18, [0xffffff, 0xffe08a, 0x9cf0b4], { hx: X * 4, hz: Z * 4, toa: 3, len: 4, co: 0.08, song: 0.7 }); return; }
    if (K !== 'khien') { he.no(x, 1.05, z, d.gt.mau, to ? 1.2 : 0.75); he.vun(x, 1.05, z, to ? 6 : 3, [0xffffff, d.gt.mau], { hx: Math.sin(g) * 3, hz: Math.cos(g) * 3, toa: 1.6, len: 2.5, co: 0.05, song: 0.35 }); keu(VE[d.id].tieng?.trung || (d.gt.danh.xa ? 'tenTrung' : 'chemTrung')); VE[d.id].trung?.(e, u, d, C, K); khung = Math.max(khung, VE[d.id].khung?.[K] ?? ({ keo: 0.06, quet: 0.055, dam: 0.05, xoay: 0.04 }[K] || 0.03)); if (K === 'keo' || K === 'quet' || K === 'dam') rung(3, 0.1); if (K === 'dam') he.vet(u.x, u.z, g, 1.8, 0.35, 0xffffff, { y: 1, song: 0.18 }); }
  },
  day(e, u) { tk.day[e.tu ?? 1 - e.u]++; he.bui(u.x, u.z, 5, { co: 0.5, hx: Math.sin(e.huong) * 0.6, hz: Math.cos(e.huong) * 0.6 }); vetTruot(u, e); },
  dungBay(e, u) { he.bui(u.x, u.z, 3, { co: 0.4 }); },
  dapTuong(e, u) { tk.tuong[e.tu ?? 1 - e.u]++; if (e.vat === 'vohinh') { he.vong(u.x, u.z, 1.5, 0xa8e8ff, { song: 0.35 }); he.hinhSan('sao4', 0xa8e8ff, e.x, 1, e.z, Math.atan2(e.nx, e.nz), 2.2, { song: 0.3 }); } else he.nutTuong(e.x, e.z, e.nx, e.nz, 2.2, e.vat === 'cot' || e.nz > 0 ? 0.85 : 0.5); he.vun(e.x, 0.9, e.z, 16, [0x8d97a8, 0x5b6472, 0x3d4452], { hx: e.nx * 3, hz: e.nz * 3, toa: 2.6, len: 5, co: 0.13, song: 0.9 }); he.bui(e.x, e.z, 8, { co: 0.8, toa: 1.4, mau: 0xb4bccb, hx: e.nx * 0.6, hz: e.nz * 0.6 }); he.no(e.x + e.nx * 0.3, 0.95, e.z + e.nz * 0.3, 0xffffff, 1.7); gd.chuTo(u.x + e.nx * 0.6, 2.9, u.z, 'RẦM!', '#ff9a3d'); keu('tuong'); khung = Math.max(khung, 0.1); rung(6, 0.2); rungMay(28); san.hoReo(1); },
  rotDai(e, u) { khung = 0.06; quayCham = 1.5; rungMay(60); cham.buong(); gd.chuTo(u.x, 2.6, u.z, 'RỚT ĐÀI!', '#8fd8ff', 1.2); keu('rotDai'); he.bui(u.x, u.z, 6, { co: 0.5 }); },
  chamRao(e, u) { he.vong(e.x, e.z, 1.2, 0x9fd4ff, { song: 0.35 }); he.no(e.x, 1, e.z, 0x9fd4ff, 1.2); keu('chanKhien'); },
  sapVo() { keu('daRoi'); rung(3, 0.4); if (!tran.nacVo) gd.chuTo(cam.x, 1, cam.z, 'RÌA SẮP VỠ!', '#ff6a4a', 0.9); },
  vo(e) { keu('tuong'); rung(7, 0.35); rungMay(35); for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, x = i < 4 ? s * e.w : (Math.random() - 0.5) * 2 * e.w, z = i < 4 ? (Math.random() - 0.5) * 2 * e.h : s * e.h; he.bui(x, z, 3, { co: 0.7 }); he.vun(x, 0.2, z, 5, [0xb9b6c9, 0x77759a, 0x6d6890], { toa: 2, len: 3, co: 0.14, song: 0.8 }); } },
  bat(e, u) { if (e.may) { san.nay(u.x, u.z); gd.themSo(u.x, 2.2, u.z, 'BẬT!', '#8fd8ff', 0.9); } he.bui(u.x, u.z, 8, { co: 0.6, toa: 1.2 }); he.vong(u.x, u.z, 1.4, 0xffffff, { song: 0.35 }); keu('nhay'); },
  chamTuong(e) { he.bui(e.x, e.z, 4); },
  choang(e) { if (e.giay >= 0.5) keu('choang'); },
  phanUng(e, u) { if (e.th !== 'L') return; hinh[e.u]?.giatMinh(e.kieu); if (!an0()) gd.themSo(u.x, 2.5, u.z, e.kieu === 'cuoi' ? '…' : '!', e.kieu === 'hoang' ? '#8cc4ff' : '#ffd84a', 0.6); },
  nghiNgo(e, u) { if (!an0()) gd.themSo(u.x, 2.5, u.z, '?', '#cfa8ff', 0.7); }, nghiTrung(e, u) { if (!an0()) gd.themSo(u.x, 2.5, u.z, '!', '#ffd84a', 0.8); },
  lamDang(e, u) { const h = hinh[e.u]; if (h) h.tuTin = tran.t + 1.2; },
  hoangSo(e, u) { keu('choang'); gd.themSo(u.x, 2.3, u.z, 'HOẢNG SỢ', '#ff8a9a', 1); he.vong(u.x, u.z, 0.8, 0xff6a7c, { song: 0.4 }); he.bui(u.x, u.z, 6, { co: 0.5 }); },
  chanDay(e, u) { gd.themSo(u.x, 2.3, u.z, 'KHÔNG ĐẨY ĐƯỢC', '#bfe0ff', 0.8); he.loeKhien(); },
  guc(e, u) { bs.ghiHa(u); if (e.con) { keu('guc'); khung = 0.05; rung(8, 0.25); if (e.u === nguoi) { cham.buong(); rungMay(60); } if (!u.rot) { he.no(u.x, 1, u.z, 0xffffff, 1.8); he.bui(u.x, u.z, 7, { co: 0.6, toa: 1.2 }); gd.chuTo(u.x, 2.9, u.z, e.u === nguoi ? 'BẠN ĐÃ GỤC!' : 'HẠ GỤC!', '#ffcf5a', 0.8); } san.hoReo(1.2); return; } if (u.rot) { keu('guc'); san.hoReo(2.2); return; } khung = 0.12; rung(10, 0.35); quayCham = 1.1; cham.buong(); rungMay(60); he.no(u.x, 1, u.z, 0xffffff, 2.2); he.bui(u.x, u.z, 9, { co: 0.7, toa: 1.4 }); gd.chuTo(u.x, 2.9, u.z, 'HẠ GỤC!', '#ffcf5a', 1.1); keu('guc'); san.hoReo(2.2); },
};
function vetTruot(u, e) { for (const s of [-0.18, 0.18]) { const g = new THREE.PlaneGeometry(0.13, 1); g.userData.rieng = true; g.translate(0, 0.5, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x23263a, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })), x0 = u.x, z0 = u.z, c = Math.cos(e.huong), n = Math.sin(e.huong); m.rotation.set(-Math.PI / 2, 0, e.huong + Math.PI); m.position.set(x0 + c * s, 0.02, z0 - n * s); let dai = 0; he.them(m, 1, p => { dai = Math.max(dai, Math.min(e.q, Math.hypot(u.x - x0, u.z - z0) * (p < 0.4 ? 1 : 0))); m.scale.y = Math.max(0.01, dai); m.material.opacity = 0.5 * Math.min(1, (1 - p) * 2); }).o.renderOrder = 1; } }
Object.assign(XL, XL_SUNG, XL_DOI, XL_DIA, XL_MON, XL_RIENG, XL_DO, XL_BONG); for (const id in VE) Object.assign(XL, VE[id].xl);                                   // tên sự kiện riêng của mỗi tướng không trùng nhau
function xuLy() { dongHinh(); for (const e of tran.suKien) { const u = tran.tuong[e.u]; const an = !!tran.suong && e.k !== 'guc' && sv.anSuKien(e, u); he.an = amThanh.nin = an; gd.nin = an && e.k !== 'trung'; khacLop = an || (!!u && tran.cois.length > 0 && tran.coiTai(u) !== coiNhin()); XL[e.k]?.(e, u, !u ? u : !tran.doi2 ? tran.dich(u) : e.tu >= 0 && e.tu !== null && typeof e.tu === 'number' ? tran.tuong[e.tu] : u.trungT === e.t ? tran.tuong[u.trungD] : tran.dich(u), C); } khacLop = he.an = amThanh.nin = gd.nin = false; tran.suKien = []; }
let khacLop = false; const an0 = () => gd.nin;                                                                // sự kiện của người ở đấu trường khác: không rung màn, không khựng hình của mình

function hienKet() {
  if (solo?.voDai) return ketVoDai();
  if (!solo && dangTap()) { const w = tran.xong.thang; if (w !== null) hinh[w].thang = true; keu('thang'); return; }              // Đấu Tập: không hiện bảng kết quả, vài giây sau tự dựng lại
  el('lenh').hidden = true; const hiepNay = solo?.hiep; if (solo) { lichSu.push({ hiep: solo.hiep + 1, w: tran.xong.thang, t: tran.t }); van ? van.ketHiep() : solo.ketHiep(tran); gd.goc.querySelectorAll('.tiso span').forEach((e, b) => [...e.children].forEach((i, k) => i.classList.toggle('co', k < solo.thang[b ^ ta]))); }
  const w = tran.xong.thang, u = w === null ? null : tran.tuong[w], k = el('ket'); if (u) hinh[w].thang = true; keu('thang');
  veBia(k, w === null ? null : tran.tuong[w], w === null ? 'hoa' : nguoi === null && !solo ? 'xem' : w === ta ? 'thang' : 'thua'); k.querySelector('h2').textContent = w === null ? 'Hai bên cùng gục' : solo && !solo.xong ? `Hiệp ${hiepNay + 1}: ${w === ta ? 'bạn thắng' : 'bạn thua'}` : solo ? `${w === ta ? 'Bạn thắng' : 'Bạn thua'} trận ${solo.thang[ta]} – ${solo.thang[1 - ta]}` : nguoi === null ? `${u.gt.ten} thắng` : w === nguoi ? 'Bạn thắng!' : 'Bạn thua'; el('klai').textContent = !solo ? 'Đánh lại' : solo.xong ? 'Trận mới' : w === null ? `Đánh lại hiệp ${solo.hiep + 1}` : `Chuẩn bị hiệp ${solo.hiep + 1}`; const s = Math.floor(tran.t);
  const TH = [tran.tuong[ta], tran.tuong[1 - ta]];
  const so = [['Sát thương gây ra', TH.map(x => Math.round(x.gayRa))], ['Lần đẩy lùi', [tk.day[ta], tk.day[1 - ta]]], ['Đập địch vào tường', [tk.tuong[ta], tk.tuong[1 - ta]]], ['Máu còn lại', TH.map(x => Math.max(0, Math.ceil(x.mau)))]];
  k.querySelector('table').innerHTML = `<tr class="doi2"><th><canvas data-cd="${TH[0].idGoc || TH[0].id}"></canvas>${TH[0].gt.ten}</th><th class="gio">${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</th><th><canvas data-cd="${TH[1].idGoc || TH[1].id}"></canvas>${TH[1].gt.ten}</th></tr>` + so.map(([t, [x, y]]) => { const m = Math.max(x, y, 1); return `<tr><td class="ban${x >= y ? ' hon' : ''}"><b>${x}</b><i style="width:${x / m * 100}%"></i></td><td>${t}</td><td class="dich${y >= x ? ' hon' : ''}"><b>${y}</b><i style="width:${y / m * 100}%"></i></td></tr>`; }).join(''); veCD(k, chanDung);
  hienBang(k);
}

/** Bìa của bảng kết quả: splash người thắng, chữ lớn thắng hay thua */
function veBia(k, u, kq) {
  const h = k.querySelector('.hop'), id = u && (u.idGoc || u.id); h.classList.remove('thang', 'thua', 'hoa', 'xem', 'vd'); h.classList.add(kq); if (id && !coAnh(id)) splashTam(id); k.querySelector('.bia').style.cssText = id ? nenSplash(id) : '';
  k.querySelector('.phuket').textContent = { thang: 'CHIẾN THẮNG', thua: 'THẤT BẠI', hoa: 'HÒA', xem: 'KẾT THÚC' }[kq];
}

/** Ai còn sống bên thắng thì ăn mừng */
function mungThang() { const w = tran.xong.thang; tran.tuong.forEach((u, i) => { if (w !== null && u.phe === w && i < tran.soGoc && (u.mau > 0 || !tran.doi2)) hinh[i].thang = true; }); keu('thang'); }
/** Hiện bảng kết quả sau dáng thắng. Chơi mạng thì đếm ngược rồi tự sang hiệp sau */
function hienBang(k) { const T = tran; if (van) { nutKet = el('klai').textContent = solo.xong ? 'Về phòng' : el('klai').textContent; denGio = solo.xong ? 0 : 13; } el('kmenu').textContent = van ? 'Rời phòng' : 'Về sảnh'; setTimeout(() => { if (tran === T && tran.xong && el('menu').hidden && el('chuanbi').hidden) k.hidden = false; }, 900); }
/** Hết một vòng Võ Đài: chạy nốt trận bên kia, trừ máu đội, hiện bảng xếp hạng */
function ketVoDai() {
  el('lenh').hidden = true; const VO = solo, vong = VO.vong + 1, hp0 = VO.doi.map(d => d.hp), T = van && tkCua?.tran || tran, TK = van && tkCua?.tk || tk, phe = van && tkCua ? tkCua.ta : ta, w = T.xong.thang, dt = doiTa(); let cap2, het;
  if (van) { het = van.ketHiep(); cap2 = van.cap2; } else { VO.ghi(VO.tranToi, tran); if (phu) { chayPhu(1e9); VO.ghi(phu.c, phu.tran); } cap2 = VO.cap2; het = VO.ketVong(); mungThang(); } phu = null; const cua = cap2.some(c => c.a === dt || (c.b === dt && !c.ma));
  const k = el('ket'); veKetVong(k, { VO, tran: T, tk: TK, w, vong, hp0, cap2, het, anh: chanDung, ta: dt, phe }); el('klai').textContent = het ? 'Võ Đài mới' : `Chuẩn bị vòng ${VO.vong + 1}`; veBia(k, w === null ? null : T.tuong.find(u => u.phe === w && u.mau > 0) || T.tuong[w], het ? (VO.xong.thang === dt ? 'thang' : 'thua') : w === null ? 'hoa' : !cua ? 'xem' : w === phe ? 'thang' : 'thua'); k.querySelector('.hop').classList.add('vd');
  hienBang(k);
}
/** Chạy trận ngầm trong tối đa ms mili giây */
function chayPhu(ms) { const T = phu?.tran; if (!T) return; const h = performance.now() + ms; while (!T.xong && performance.now() < h) for (let i = 0; i < 8 && !T.xong; i++) { T.buoc(); T.suKien.length = 0; } }

// ---------- hình ngắm ----------
/** Vòng khóa, bóng mờ chỗ đáp, vòng tầm của phép đang giữ; phần hiện trên thanh máu gửi qua gd.xem */
function veNgam(u, x, qd, dt) {
  const q = {}, X = gd.xem = u ? { sang: null, hoi: 0, khien: 0, xoa: false } : null; if (!u) return nv.capNhat(tran, null, () => null, dt, q);
  q.khoa = u.nhamKhoa ? tran.tuong[u.nhamKhoa.d] : null; if (dungCham) { q.nham = cham.nhamKeo(); cham.veKhoa(tran, u, d => avatarCua(chanDung, d)?.[0]); }
  if (dungCham) {                                                                                // như Liên Quân, Tốc Chiến: bấm đánh thường hiện tầm đánh, giữ chiêu hiện tầm chiêu và người sẽ trúng
    const m = tuyChon.tamd ? cham.hienTam : 0, R = e => Math.hypot(e.x - u.x, e.z - u.z) - e.r; q.danh = { r: u.cs.tam, muc: m, toi: m > 0 && tran.dichs(u).some(e => e.mau > 0 && tran.thay(u, e) && R(e) <= u.cs.tam && !(u.gt.danh.xa && tran.biChan(u, e))) }; if (q.nham) q.noi = q.nham;
    if (x) { const HV = hinhVung(x.c, 0.5), r = HV.lech ? x.c.xa || 0 : qd !== null ? Math.abs(qd) : HV.kieu === 2 ? 0 : HV.dai; if (r) q.chieu = { r, huy: x.huy }; if (!x.keo && qd === null) { const e = NG.chonDich(tran, u, x.c); if (e.mau > 0 && R(e) <= NG.tamChieu(u, x.c)) q.nham ??= e; } }
  }
  if (x && qd !== null && !x.huy) { const P = MA[u.id]?.dapToi?.(tran, u, x.c, x.huong, qd); q.dap = P ? { id: x.k, g: Math.atan2(P.x - u.x, P.z - u.z), dai: Math.hypot(P.x - u.x, P.z - u.z), bay: true } : { id: x.k, g: x.huong, dai: qd, bay: !!x.c.bay || !!x.c.vungXa }; }
  let D = dungCham ? cham.xemDo(tran, u) : null; if (giuPhep && u[giuPhep.k]) { const p = diemChuot(); D = { k: giuPhep.k, P: u[giuPhep.k], huong: p ? Math.atan2(p.x - u.x, p.z - u.z) : u.g }; } if (D && u.hoi[D.k] > 0) D = null;
  if (D) {
    const P = D.P, d = tran.dich(u), gan = r => tran.dichs(u).filter(e => e.mau > 0 && tran.thay(u, e) && r(e));
    if (P.id === 'tocBien') q.dap = { id: D.k, g: D.huong, dai: 4, bay: true }; else if (P.id === 'phongThan' || P.id === 'daiTenLua') q.dap = { id: D.k, g: D.huong, dai: 3, bay: false };
    else if (P.id === 'thieuDot' || P.id === 'kietSuc') { q.tam = 6.5; q.mauTam = P.id === 'thieuDot' ? 0xff8a4a : 0xc890ff; if (d.mau > 0 && tran.thay(u, d) && Math.hypot(d.x - u.x, d.z - u.z) <= 6.5) { X.sang = d.ben; q.nham = d; } }
    else if (P.id === 'xungLuc') { q.tam = 3.5; q.mauTam = 0x9fc4ff; q.day = gan(e => Math.hypot(e.x - u.x, e.z - u.z) - e.r <= 3); }
    else if (P.id === 'hoiMau') X.hoi = Math.max(0, Math.min(u.mauMax * (1 - tran.khoaMax(u)) - u.mau, 0.15 * u.mauMax * (1 + u.cs.nhanHoi) * (1 - tran.catHoi(u)))); else if (P.id === 'laChan') X.khien = tran.heKhien(u, (150 + 20 * u.cap + 0.07 * u.mauMax) * (1 + u.cs.nhanHoi)); else if (P.id === 'thanhTay') X.xoa = true; else if (P.id === 'neo') { q.tam = 1.1; q.mauTam = 0x8fb4ff; }
  }
  nv.capNhat(tran, u, b => hinh[b.ben], dt, q);
}

// ---------- vòng lặp ----------
let truoc = performance.now(), fps = 60;
/** Bụi cuốn dưới chân người đang Hành Quân */
let hqDem = 0; function buiHQ(dt) { if ((hqDem -= dt) > 0) return; hqDem = 0.13; for (const u of tran.tuong) { const h = hinh[u.ben]; if (!(u.hanhQuan > tran.t) || !h?.goc.visible || Math.hypot(u.vx, u.vz) < 1) continue; const g = Math.atan2(u.vx, u.vz); he.bui(h.x - Math.sin(g) * 0.5, h.z - Math.cos(g) * 0.5, 1, { co: 0.34, toa: 0.3 }); he.vet(h.x - Math.sin(g) * 0.7 + (Math.random() - 0.5) * 0.7, h.z - Math.cos(g) * 0.7, g, 0.9, 0.05, 0xffffff, { song: 0.2 }); } }
function buocHinh(dtThat, that = dtThat) {
  let dt = dung ? 0 : dtThat * (van ? 1 : tocDo), leMang = 1; if (van) { van.ngam(4); if (!tran?.xong) khung = quayCham = 0; } if (tran?.doi2 && !tran.xong) quayCham = 0; if (quayCham > 0) { quayCham -= dtThat; dt *= 0.3; }
  if (toiT > 0 || toiMuc > 0.01) { toiT -= dtThat; toiMuc += ((toiT > 0 ? 1 : 0) - toiMuc) * (1 - Math.exp(-9 * dtThat)); denTroi.intensity = 2 - 1.35 * toiMuc; nang.intensity = 3.3 - 2.3 * toiMuc; }
  let dtTuong = dt; if (khung > 0) { khung -= tran?.doi2 ? dt * 2 : dt; dtTuong = 0; } if (phu && !dung) chayPhu(2.5);
  if (tran) {
    if (!tran.xong) { if (van) { leMang = van.tien(that, phimMang, xuLy); khung = 0; if (van.cho?.giay > 0.15) dtTuong = 0; } else tich += dtTuong; while (!van && tich >= DT && !tran.xong) { tich -= DT; tran.buoc(); xuLy(); if (khung > 0) { tich = Math.min(tich, DT * 0.99); break; } } if (tran.xong) { tich = 0; for (const u of tran.tuong) { u.x0 = u.x; u.z0 = u.z; u.g0 = u.g; u.vx = u.vz = 0; u.khien = []; } } }
    else { ketThuc += dt; if (van) hetTranMang(); else if (ketThuc > 0.75 && ketThuc - dt <= 0.75) hienKet(); if (ketThuc > 3.4 && !solo && dangTap() && !window.__thu.tay) laiTap(); }
    const a = tran.xong ? 1 : van ? leMang : tich / DT;
    dongHinh(); tran.tuong.forEach((u, i) => hinh[i].capNhat(tran, u, a, dtTuong));
    for (const p of tran.dan) he.datTen(p, p.x0 + (p.x - p.x0) * a, p.z0 + (p.z - p.z0) * a);
    for (const o of vatHinh.values()) { const v = o.v; o.g.position.set(v.x0 + (v.x - v.x0) * a, o.g.position.y, v.z0 + (v.z - v.z0) * a); o.cap?.(dtTuong, v, a); } sv.capNhat(tran, hinh, dt, vatHinh, he);
    const v = tran.tuong.findIndex(u => u.gay?.c?.kieu === 'khien' && u.gay.pha === 'gio'); he.datKhien(...(v >= 0 ? [hinh[v].x, hinh[v].z, hinh[v].g, true] : [undefined, 0, 0, false]), dt);
    // giữ nút chiêu: hiện trước vùng trúng theo hướng đang xoay, bóng mờ chỗ đáp; giữ phép: hiện trước kết quả
    const toi = nguoi !== null && !tran.xong && !dung && tran.tuong[nguoi].mau > 0 ? tran.tuong[nguoi] : null, x = dungCham && toi ? cham.xem(tran, toi) : null, qd = x ? NG.quangLuot(toi, x.c, x.xa) : null, coVung = x && (qd === null || x.c.st);
    if (xemTruoc && (!coVung || xemTruoc.k !== x.k)) { xemTruoc.tat(); xemTruoc = null; }
    if (coVung) { const HV = hinhVung(x.c, 0.5), L = HV.lech ? x.xa || 0 : 0; xemTruoc ??= Object.assign(he.vungBao({ ...HV, mau: ta ? DICH : BAN }), { k: x.k }); xemTruoc.m.material.uniforms.mau.value.set(x.huy ? 0xff4b3e : ta ? DICH : BAN); xemTruoc.dat(hinh[nguoi].x + Math.sin(x.huong) * L, hinh[nguoi].z + Math.cos(x.huong) * L, x.huong, 1, HV.kieu === 2 ? HV.dai : Math.min(HV.dai, xaMep(tran.san, hinh[nguoi].x, hinh[nguoi].z, x.huong))); }
    veNgam(toi, x, qd, dt);
    if (dtTuong) capMua(dtTuong); if (hlv !== null || lenhVD()) capLenh(); lua.dat(tran.lua, tran.t); dv.capNhat(tran, hinh, dtTuong); gap.cap(dtTuong, C); dhv.capNhat(tran, hinh, dtTuong); mv.capNhat(tran, hinh, dtTuong, C); rv.capNhat(tran, hinh, dtTuong, C); buiHQ(dtTuong); da.capNhat(dtTuong); song.capNhat(tran, dtTuong); for (const u of tran.tuong) if (u.dangBatTu && u.khoaMau <= 0) { u.dangBatTu = false; keu('vo'); he.vun(u.x, 1.6, u.z, 20, [0xffcf5a, 0xfff3c9, 0xc98a1c], { toa: 2.6, len: 4, co: 0.09, song: 0.9 }); }   // bóng kỵ sĩ vỡ thành tro vàng
    veDem(dt); san.capNhat(dt, performance.now() / 1000, hinh, tran, thayTrongBui); he.capNhat(dt); capNhatCam(dung ? 0 : dtThat); gd.capNhat(tran, hinh, chieu, dt, nguoi !== null ? cham.o : []); bangTap.cap(dtThat); xt.capNhat(tran, dtThat);
  }
}
/** Người xem có đang thấy tướng u không, để bụi rậm biết lúc nào nên mờ đi */
const thayTrongBui = u => (nguoi ?? hlv) === null || nguoi === null || u.phe === ta || tran.dichs(u).some(q => tran.thay(q, u));
/** Giữ mọi chương trình đổ bóng đã dịch: Three bỏ chúng khi vật liệu cuối cùng dùng tới bị dọn, rồi trận sau lại dịch lại và đứng hình */
let soDoBong = 0; function giuDoBong() { const P = may.info.programs; if (!P || P.length === soDoBong) return; soDoBong = P.length; for (const p of P) if (!p.giu) { p.giu = true; p.usedTimes++; } }
function vong(t) { requestAnimationFrame(vong); giuDoBong(); if (!document.hidden) cb.tick(Math.min(0.5, (t - truoc) / 1000)); const that = (t - truoc) / 1000, d = Math.min(0.05, that); truoc = t; if (d <= 0 || window.__thu.tay) return; if (van && !vongMang(that)) return may.render(canh, mat); if (!el('menu').hidden) return ve3D(d); fps += (1 / d - fps) * 0.05; tuHa(Math.min(1, that)); buocHinh(d, Math.min(0.5, that)); may.render(canh, mat); }

// ---------- chơi qua mạng ----------
let tkCua = null, denGio = 0, nutKet = '', demBam = 0, daKet = false, henAn = 0, chuMang = { s: '', het: 0 }, nhipMang = 0, treGiam = 0; const daSan = new Set();
const mang = new Mang({ nhan: tinMang, doi: doiMang }), ghiMang = (s, giay = 2.5) => { chuMang = { s, het: performance.now() + giay * 1000 }; };
const phong = new SanhPhong(el('phong'), { mang, keu, tuong: () => chon.tuong, ds: Object.keys(TUONG).filter(k => VE[k]), ve: e => veCD(e, chanDung), dong: () => { phong.an(); if (!phong.P) mang.ngat(false); } });
const dayMang = { gui: t => mang.gui(t), bao: baoMang }, gheToi = bd => bd.nguoi.find(n => n.so === phong.P.toi)?.ghe ?? 0;
function tinMang(m) {
  if (m.k === 'phong') { phong.nhan(m); cb.veAi(); if (!m.dang && !van && el('menu').hidden === false && !phong.hien) phong.mo(); return; }
  if (m.k === 'loi') { if (m.ma === 'mat' && van) { roiVan(false); veMenu(); phong.mo(); } return phong.nhan(m); }
  if (m.k === 'bd') { van = new VanMang(m, gheToi(m), dayMang); vaoVan(); chuanBiMang(); if (tuyChon.vs !== false) moVS(); return; }
  if (m.k === 'lai') { if (van && !van.dangBu && van.noiLai(m)) { ghiMang('Đã nối lại', 1.5); return; } van = VanMang.lai(m, gheToi(m.bd), dayMang); vaoVan(); return; }      // tải lại trang: tính bù từ đầu hiệp, xem vongMang
  van?.nhan(m);
}
function doiMang(noi) { if (van && !noi) van.noi = false; if (phong.hien) phong.ve(); }
function vaoVan() { solo = van.S; daSan.clear(); daKet = false; tkCua = null; lichSu = []; denGio = 0; chon.vd = van.cfg.kieu; phong.an(); bangTap.dung(false); cb.dong(); el('menu').hidden = el('ket').hidden = true; bat3D(null); }
/** Bỏ ván đang chơi. roi: báo máy chủ là rời phòng luôn */
function roiVan(roi = true) { van = null; ta = 0; datPhe(0); denGio = 0; if (roi) { mang.roi(); phong.P = null; } el('dung').hidden = true; }
/** Tin từ ván đấu: mở hiệp, ai vừa sẵn sàng, ai vừa rớt */
function baoMang(k, m) {
  const ten = van?.nguoi.get(m?.s)?.ten;
  if (k === 'du') { daSan.clear(); daKet = false; tkCua = null; if (van && !van.dangBu) { solo = van.S; cb.dong(); batDauMang(); } } else if (k === 'san') { daSan.add(m.s); cb.veAi(); }
  else if (k === 'roi' && m.s !== van?.toi) ghiMang(`${ten} rớt mạng, máy đánh thay`); else if (k === 'tro' && m.s !== van?.toi) ghiMang(`${ten} đã vào lại`); else if (k === 'lech') ghiMang('Hai máy tính ra khác nhau, đánh lại hiệp này', 4);
  else if (k === 'tuChoi') lacLenh((lenhVD() || tran.tuong[hlv]?.lenhMang || []).indexOf(m));
}
function chuanBiMang() {
  denGio = 0; el('menu').hidden = el('ket').hidden = el('lenh').hidden = true; cham.dung(null); document.body.classList.remove('dau'); el('dung').hidden = true; solo = van.S; if (!van.conToi) { van.sanSang(); document.body.classList.add('dau'); return; }
  cb.demGio = true; cb.mo(solo, van.cfg.kieu === 'hlv', chanDung, { cua: van.cuaToi, toi: van.toi, chu: !van.chungDoi || !(van.toi & 1), ten: g => van.nguoi.get(g)?.ten || 'Máy', ds: () => van.bd.nguoi.map(n => ({ ten: n.ten, san: daSan.has(n.ghe), noi: !!phong.P?.nguoi.find(x => x.so === n.so)?.noi })) });
}
/** Trận đang xem (của mình, hoặc của đội khác khi mình đã xong) */
function batDauMang() {
  const k = van.xem, c = k.cap, D = solo.doi, i = k === van.cua ? van.i : null, tay = van.cfg.kieu === 'tay'; tran = k.tran; phu = null; nguoi = tay ? i : null; hlv = tay ? null : i; ta = (i ?? 0) % 2; datPhe(ta); donSan(tran.tuong.map(u => u.idGoc || u.id), solo.san);
  dungHinh({ hiep: c ? '' : `Hiệp ${solo.hiep + 1}`, thang: c ? null : [solo.thang[ta], solo.thang[1 - ta]], doi: c && { a: D[ta ? c.b : c.a], b: D[ta ? c.a : c.b], ma: c.ma, vong: solo.vong + 1 }, ten: tran.tuong.map((_, i) => { const o = k.o.find(o => o.i === i); return !o ? 'Máy' : o.ghe === van.toi ? 'Bạn' : van.nguoi.get(o.ghe)?.ten; }) });
  if (tran.t > 0) for (const v of tran.vat) if (!v.het && !vatHinh.has(v.id)) XL.vatMoi({ id: v.id, loai: v.loai }, tran.tuong[v.u]);      // vào giữa chừng thì dựng những vật đã có sẵn
}
/** Phím của mình để gửi đi. lanBam: mỗi lần bấm chiêu một số riêng, để phím đang trên đường không bị tính hai lần */
function phimMang(tr, u) { if (!el('dung').hidden) return {}; if (window.__thu.phimThu) return window.__thu.phimThu(tr, u); const y = nguoiChoi(tr, u), L = dungCham ? cham.lenh : cho; if (y.chieu) y.lanBam = L ? L.so ??= ++demBam : demBam; return y; }
/** Trận đang xem đã xong: ăn mừng, chờ trận bên kia (hoặc sang xem), rồi hiện kết quả */
function hetTranMang() {
  if (ketThuc <= 0.75 || daKet) return; if (tkCua?.xem !== tran) { mungThang(); tkCua = { ...(van.cua && tran !== van.cua.tran ? tkCua : { tran, tk, ta }), xem: tran }; el('dung').hidden = true; el('lenh').hidden = true; }
  if (van.hetHiep) { daKet = true; hienKet(); } else if (ketThuc > 3.2) { const k = van.kenh.find(k => !k.tran.xong); if (k) { van.xem = k; batDauMang(); } }
}
function tiepMang() { denGio = 0; el('ket').hidden = true; if (!solo.xong) return chuanBiMang(); mang.gui({ k: 'xong' }, true); roiVan(false); veMenu(); phong.mo(); }
/** Mỗi khung hình khi đang trong ván mạng. Trả về false nếu chưa có trận nào của ván để chạy (đang chuẩn bị hiệp đầu, đang tính bù) */
function vongMang(giay) {
  const T = performance.now(), c = van.cho, e = el('mangbao'); let s = '';
  if (!mang.noi) s = 'Mất mạng, đang nối lại…'; else if (van.dangBu) s = 'Đang vào lại trận…'; else if (c?.giay > 0.6) { s = `Đang chờ ${c.ghe.map(g => van.nguoi.get(g)?.ten).filter(Boolean).join(', ')}…`; if (c.giay > 6 && T - nhipMang > 900) { nhipMang = T; for (const g of c.ghe) if (g !== van.toi) mang.gui({ k: 'cham', s: g }); } }
  else if (T < chuMang.het) s = chuMang.s; else if (document.body.classList.contains('dau') && el('ket').hidden) { if (!van.conToi && van.daGui) s = 'Đội bạn đã dừng bước. Chờ các đội khác chuẩn bị…'; else if (tran && van.xem?.tran === tran && van.xem !== van.cua && !tran.xong) s = 'Đang xem trận của đội khác'; }
  if (e.textContent !== s) e.textContent = s; e.hidden = !s;
  const m = khungTre(mang.max, van.cfg.kieu === 'hlv'); if (m >= van.tre) { van.tre = m; treGiam = 0; } else if ((treGiam += giay) > 2) { van.tre--; treGiam = 0; }
  if (denGio > 0 && !el('ket').hidden) { denGio -= giay; const chu = `${nutKet} (${Math.max(0, Math.ceil(denGio))})`; if (el('klai').textContent !== chu) el('klai').textContent = chu; if (denGio <= 0) tiepMang(); }
  if (!van?.dangBu) return !van || van.xem?.tran === tran; if (!van.bu(24)) return false; van.dangBu = false; solo = van.S;
  if (!van.kenh.length) chuanBiMang(); else if (van.hetHiep) { van.ketHiep(); if (solo.xong) tiepMang(); else chuanBiMang(); } else { if (van.xem.tran.xong) van.xem = van.kenh.find(k => !k.tran.xong); batDauMang(); } return false;
}
document.addEventListener('visibilitychange', () => { clearTimeout(henAn); if (document.hidden) { if (van) henAn = setTimeout(() => mang.ngat(false), 3000); } else if (van || phong.hien) mang.mo(); });      // thẻ bị ẩn thì trận của mình đứng lại, nên nhường máy đánh thay
const maTrenThanh = () => { const m = /^#(\d{4})$/.exec(location.hash)?.[1]; if (m) history.replaceState(null, '', location.pathname + location.search); return m; };
function moTuDuongDan() { const m = maTrenThanh(); if (m && mang.phong && mang.phong.ma !== m) mang.quen(); if ((m || mang.phong) && !van) phong.mo(mang.phong ? '' : m); }
addEventListener('hashchange', moTuDuongDan);

// ---------- xem mẫu 3D ngay ở sảnh ----------
let xem3 = null;                                                                     // { id, s, c, m, h, g } khi đang bật
function bat3D(id) {
  if (xem3) { xem3.s.remove(xem3.m.goc); thaHinh(xem3.m.goc); xem3 = null; } document.body.classList.toggle('xem3d', !!id); if (!id) return;
  const s = new THREE.Scene(), m = VE[id].dung(), c = new THREE.PerspectiveCamera(28, innerWidth / innerHeight, 0.1, 60), n = nang.clone(), M = new THREE.Color(TUONG[id].mau); n.castShadow = false; n.position.set(3, 6, 7); m.k.khien.visible = false; s.background = M.clone().multiplyScalar(0.2);
  const de = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.24, 48), new THREE.MeshLambertMaterial({ color: M.clone().multiplyScalar(0.55) })), vong = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.035, 8, 64), new THREE.MeshBasicMaterial({ color: M })); de.position.y = -0.12; vong.rotation.x = Math.PI / 2; s.add(denTroi.clone(), n, m.goc, de, vong); m.mat(VE[id].chup?.mat || 'tuTin');
  xem3 = { id, s, c, m, h: new HoatHinh(m, m.bo), g: 0.3 };
}
function ve3D(dt) {
  const X = xem3; if (!X) return; if (X.keo === undefined) X.g += dt * 0.5; X.m.goc.rotation.y = X.g; X.h.capNhat(dt, X.m.bo.dung, {}); const doc = innerWidth < innerHeight, xa = (doc ? 12 : 6.6) * Math.max(1, X.m.cao / 2.1); X.c.aspect = innerWidth / innerHeight; X.c.updateProjectionMatrix();
  X.c.position.set(0, 1.9, xa); X.c.lookAt(0, X.m.cao * 0.5 - (doc ? 1.25 : 0), 0); if (!doc) X.c.setViewOffset(innerWidth, innerHeight, innerWidth * (innerHeight < 500 ? 0.03 : -0.015), 0, innerWidth, innerHeight); may.render(X.s, X.c);
}

// ---------- nút bấm ----------
/** Lựa chọn lần trước được nhớ lại trong máy */
const NHO = ['che', 'tuong', 'dich', 'ban', 'kho', 'san', 'cam', 'vd', 'ai', 'doi', 'cap'];
try { const n = JSON.parse(localStorage.getItem('ab_chon') || '{}'), T = id => TUONG[id] && VE[id]; for (const k of NHO) if (n[k] !== undefined && (k === 'tuong' ? T(n[k]) : k === 'dich' || k === 'ban' ? n[k] === 'ngau' || T(n[k]) : k === 'san' ? n[k] === 'ngau' || SAN[n[k]] : k === 'cam' ? !n[k] || SAN[n[k]] : k === 'che' ? CHE_DO[n[k]] : typeof n[k] === typeof chon[k])) chon[k] = n[k]; } catch { /* chưa lưu lần nào */ }
const nhoChon = () => { try { localStorage.setItem('ab_chon', JSON.stringify(Object.fromEntries(NHO.map(k => [k, chon[k]])))); } catch { /* không lưu được thì thôi */ } };
el('cacche').innerHTML = theCheDo(); el('omang').outerHTML = theMang(); document.querySelector('[data-chon=san]').innerHTML = theSan(chon.san); document.querySelector('[data-chon=cam]').innerHTML = theCam(chon.cam);
for (const nh of document.querySelectorAll('[data-chon]')) for (const b of nh.children) b.setAttribute('aria-pressed', b.value === String(chon[nh.dataset.chon]));
/** Sảnh có ba bước: 'bia' màn mở đầu, 'nha' chọn chế độ, 'chon' chọn tướng */
let henBia = 0;
function buocSanh(b) { const m = el('menu'); m.dataset.buoc = b; clearInterval(henBia); if (b !== 'chon') { bat3D(null); for (const d of m.querySelectorAll('details[open]')) d.open = false; } if (b === 'bia') { doiBia(chon.tuong); henBia = setInterval(() => { if (!document.hidden && !el('menu').hidden && !phong.hien && !caiDat.hien) doiBia(); }, 9000); } veNha(); veHoSo(); }
/** Màn mở đầu: mỗi 9 giây đổi sang tranh của một tướng khác */
function doiBia(id) { const ds = Object.keys(BO_ANH).filter(k => TUONG[k] && VE[k] && coAnh(k) && k !== nenCu); id = coAnh(id) ? id : ds[Math.random() * ds.length | 0]; const i = new Image(); i.src = `anh/splash/${id}.webp`; i.decode().catch(() => 0).then(() => { if (el('menu').dataset.buoc !== 'bia') return; datNen(id); el('tenbia').innerHTML = `<b>${TUONG[id].ten}</b><span>${HINH_VAI[nhomVai(id)] || ''}${vaiRo(id)}</span>`; el('menu').style.setProperty('--m', '#' + TUONG[id].mau.toString(16).padStart(6, '0')); }); }
/** Tên chế độ trên thanh đầu và ô "Chơi tiếp" */
function veNha() {
  const C = CHE_DO[chon.che], t = TUONG[chon.tuong], q = el('nhanh'), gap = chon.che === 'vodai' ? `cùng ${TUONG[chon.ban]?.ten || 'đồng đội bất kỳ'}` : chon.che === 'thu' ? '' : `gặp ${TUONG[chon.dich]?.ten || 'đối thủ bất kỳ'}`;
  const [b, n] = el('tenche').children; b.textContent = C.ten; n.textContent = C.ngan; q.querySelector('b').textContent = t.ten; q.querySelector('em').textContent = [C.ten, gap].filter(Boolean).join(' · '); const c = q.querySelector('canvas'); if (c.dataset.anh !== chon.tuong) { c.dataset.anh = chon.tuong; c.width = c.height = CO; if (chanDung[chon.tuong]) veAnh(chon.tuong); }
}
/** Tên lựa chọn đang dùng hiện ngay trên nút của mỗi mục */
function veTom() { for (const h of document.querySelectorAll('.hang')) { const b = h.querySelector('[aria-pressed=true]'); if (b) h.querySelector('summary b').textContent = b.dataset.ten || b.textContent; } }
const dongTuy = tru => { for (const d of document.querySelectorAll('#menu details[open]')) if (d !== tru) d.open = false; };
for (const nh of document.querySelectorAll('[data-chon]')) nh.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; keu('bam'); chon[nh.dataset.chon] = isNaN(b.value) || b.value === '' ? b.value : +b.value; for (const x of nh.children) x.setAttribute('aria-pressed', x === b); dongTuy(); veHD(); if (nh.dataset.chon === 'che') buocSanh('chon'); });
el('menu').addEventListener('click', e => dongTuy(e.target.closest('details'))); for (const d of document.querySelectorAll('#menu details')) d.addEventListener('toggle', () => { if (d.open) dongTuy(d); });
let oDang = 'tuong', vdCu = false, locVai = '', tim = '';
const HLV = 'Tướng tự đánh. Bạn mua đồ, chọn nhánh và lối đánh giữa các hiệp, rồi ra <b>mệnh lệnh</b> trong trận: bấm nút dưới màn hình hoặc phím <b>1 2 3</b>.';
const HVD = { hlv: 'Bốn đội, mỗi đội hai tướng, 100 máu đội. Bạn mua đồ, chọn Lõi và ra lệnh cho <b>cả hai tướng</b>: phím <b>G</b> hoặc bấm ảnh để đổi tướng, <b>1 2 3</b> ra lệnh.', tay: 'Bốn đội, mỗi đội hai tướng. Bạn tự đánh <b>tướng thứ nhất</b>, máy đánh giúp đồng đội. Đứng trong vòng hồn 3 giây để cứu bạn.' };
const HDP = { xem: 'Hai máy tự đánh nhau, bạn chỉ xem.' };
/** Dòng hướng dẫn phím hoặc cách chạm, ghép từ bộ chiêu của tướng */
const huongDan = t => dungCham ? `Kéo bên <b>trái</b> để chạy, giữ <b>nút lớn</b> để đánh. Giữ một <b>nút chiêu</b> rồi <b>kéo để xoay hướng</b>, thả ra để dùng, kéo vào <b>✕</b> để hủy. Chạm nhanh thì tự ngắm.${Object.values(t.chieu).some(c => c.giu) ? ` ${Object.values(t.chieu).filter(c => c.giu).map(c => `<b>${c.ten}</b>`).join(', ')}: ${Object.values(t.chieu).find(c => c.haiKieu)?.haiKieu || 'giữ để tích, thả để tung'}.` : ''}`
  : `<b>${['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(tenPhim).join(' ')}</b> chạy · <b>chuột trái</b>${tenPhim('Danh') ? ` hoặc <b>${tenPhim('Danh')}</b>` : ''} đánh · ${Object.entries(t.chieu).map(([k, c]) => `${c.giu && !c.haiKieu ? 'giữ rồi thả ' : ''}<b>${k === 'p' ? tenPhim('Shift') + '</b> hoặc <b>chuột phải' : tenPhim(c.phim)}</b> ${c.ten}${c.haiKieu ? ` (${c.haiKieu})` : ''}`).join(' · ')}`;
const THEM = () => dungCham ? ' Hai nút có hình là <b>phép bổ trợ</b> và <b>trang bị</b>, chạm là dùng, bay theo hướng cần chạy.' : ` · <b>${tenPhim('Space')}</b> phép bổ trợ · <b>${tenPhim('1')}</b> trang bị`;
function veHD() {
  document.body.dataset.che = chon.che;
  const thu = chon.che === 'thu', VO = chon.che === 'vodai'; el('hangvd').hidden = !VO; for (const b of document.querySelectorAll('.chivd')) b.hidden = !VO; if (!VO) for (const k of ['san', 'cam']) if (SAN[chon[k]]?.voDai) { chon[k] = k === 'san' ? 'ngau' : ''; for (const b of document.querySelector(`[data-chon="${k}"]`).children) b.setAttribute('aria-pressed', b.value === chon[k]); }
  if (VO !== vdCu) { vdCu = VO; if (oDang !== 'tuong') oDang = VO ? 'ban' : 'dich'; veTuong(); }
  el('hangai').hidden = el('hangcap').hidden = !thu; el('hangcam').hidden = thu && chon.san !== 'ngau'; el('hangcam').previousElementSibling.querySelector('summary span').textContent = thu ? 'Sân' : 'Sân mở màn'; el('hangdoi').hidden = !thu || chon.ai === 'xem'; el('hangkho').hidden = thu && chon.ai !== 'xem' && chon.doi === 'yen';
  nhoChon(); veNha();
  el('phimtat').innerHTML = VO ? HVD[chon.vd] + (chon.vd === 'tay' ? '<br>' + huongDan(TUONG[chon.tuong]) + THEM() : '') : chon.che === 'solo' ? HLV : thu && chon.ai === 'xem' ? HDP.xem : huongDan(TUONG[chon.tuong]) + (thu ? '' : THEM()); veTom();
}
const bam = (id, f) => el(id).addEventListener('click', e => { moAm(); keu('bam'); f(e.currentTarget); e.currentTarget.blur(); });
bam('nmang', () => phong.mo()); bam('nlui', () => buocSanh(el('menu').dataset.buoc === 'chon' ? 'nha' : 'bia')); bam('nchoi', () => buocSanh('nha')); for (const n of ['ncaidat', 'ncaidat2']) bam(n, () => caiDat.mo('chung')); bam('dcaidat', () => { el('dung').hidden = true; caiDat.khiDong = () => { caiDat.khiDong = null; if (dung || van) el('dung').hidden = false; }; caiDat.mo(dungCham ? 'nut' : 'phim'); }); bam('nnhanh', () => el('vao').click()); bam('vao', () => { toanManHinh(); bat3D(null); vaoTran(); if (tuyChon.vs !== false && chon.che !== 'thu') moVS(); });
/** Màn VS trước trận: hai splash đối đầu, chạm để bỏ qua. Đồng hồ chuẩn bị đứng chờ */
function moVS() {
  const V = solo?.voDai ? solo : null, dt = doiTa(), c = V && V.cap2.find(c => c.a === dt || (c.b === dt && !c.ma)), hai = V && (c.a === dt ? [c.a, c.b] : [c.b, c.a]), ds = V ? hai.map(d => V.doi[d].ben.map(b => b.id)) : van ? [[solo.ben[van.toi].id], [solo.ben[1 - van.toi].id]] : [[chon.tuong], [doiThu]], S = V || solo ? (solo.san) : SAN[tran.san.id] || tran.san; for (const id of ds.flat()) if (!coAnh(id)) splashTam(id);
  const gio = cb.demGio; cb.demGio = false; const d0 = dung; dung = !van; manVS(el('vs'), { ds, ten: V ? hai.map(d => V.doi[d].ten) : van ? [van.toi, 1 - van.toi].map(g => van.nguoi.get(g)?.ten || 'Máy') : null, san: `${S.vuc ? '🕳' : '🧱'} ${S.ten}`, che: { solo: 'Huấn luyện viên', tay: 'Tự điều khiển', vodai: 'Võ Đài 2v2', thu: 'Đấu Tập' }[van ? (V ? 'vodai' : van.cfg.kieu === 'hlv' ? 'solo' : 'tay') : chon.che], keu, xong: () => { cb.demGio = gio; dung = d0; } });
} bam('ndung', doiDung); bam('nbang', () => moBang(!bs.mo)); bam('ntiep', () => datDung(false)); bam('nlai', batDau); bam('klai', () => van ? tiepMang() : !solo || solo.xong ? vaoTran() : chuanBi()); bam('dlai', batDau); bam('kmenu', veMenu); bam('nmenu', () => van ? datDung(true) : veMenu()); bam('dmenu', veMenu);
bam('dtri', () => { el('dtri').textContent = '🧠 Xem máy nghĩ gì: ' + (xt.doi() ? 'bật' : 'tắt'); }); gd.sw = gd.bdn.sw = sv; gd.bdn.them = (g, t) => { veRiengNho(gd.bdn, g, t); veMonNho(gd.bdn, g, t); }; bam('nmat', () => { sv.caSan = !sv.caSan; veNutMat(); });
for (const n of ['ntoc', 'dtoc']) bam(n, () => { tocDo = { 1: 2, 2: 0.5, 0.5: 1 }[tocDo]; const t = String(tocDo).replace('.', ',') + '×'; el('ntoc').lastChild.textContent = t; el('dtoc').textContent = 'Tốc độ ' + t; });
for (const i of document.querySelectorAll('[data-tuy]')) { const k = i.dataset.tuy; const doc = () => k === 'am' ? amThanh.bat = i.checked : tuyChon[k] = i.checked; try { const v = localStorage.getItem('ab_' + k); if (v !== null) i.checked = v === '1'; } catch { /* không lưu được thì thôi */ } doc(); if (k === 'ngang') datTuNgang(i.checked); i.addEventListener('change', () => { doc(); if (k === 'ngang') datTuNgang(i.checked); try { localStorage.setItem('ab_' + k, i.checked ? '1' : '0'); } catch { /* như trên */ } }); }

{ const o = el('gocnhin'); try { const v = localStorage.getItem('ab_goc'); if (KHUNG[v]) o.value = v; } catch { /* như trên */ } tuyChon.goc = o.value; o.addEventListener('change', () => { tuyChon.goc = o.value; try { localStorage.setItem('ab_goc', o.value); } catch { /* như trên */ } }); }

function veAnh(id) { if (chanDung[id]) document.querySelectorAll(`[data-anh="${id}"]`).forEach(c => { c.width = c.height = CO; c.getContext('2d').drawImage(chanDung[id][0], 0, 0); }); if (chanDung[id]) for (const c of document.querySelectorAll(`canvas[data-cd="${id}"]`)) { c.width = c.height = CO; c.getContext('2d').drawImage(chanDung[id][0], 0, 0); } }
// chọn tướng: bấm ô của bạn hoặc ô đối thủ rồi chọn trong lưới chung, có lọc theo vai trò
const coHinh = Object.keys(TUONG).filter(k => VE[k]);
el('luoitu').innerHTML = `<button value="ngau"><em>🎲</em><span>Bất kỳ</span></button>` + coHinh.map(id => `<button value="${id}" title="${TUONG[id].ten}, ${vaiRo(id)}" style="--m:#${TUONG[id].mau.toString(16).padStart(6, '0')}"><canvas data-anh="${id}"></canvas><i>${HINH_VAI[nhomVai(id)] || ''}</i><span>${TUONG[id].ten}</span></button>`).join('');
const veLoc = () => { el('locvai').innerHTML = locVaiTro(coHinh, locVai, k => `value="${k}"`); }; veLoc();
/** Mọi bộ chiêu của một tướng: bộ chính, các dạng, các thế */
function cacBo(id) { const t = TUONG[id], A = MA[id] || {}, r = []; if (A.cacBo) return A.cacBo.map(([ten, c]) => ({ ten, c })); if (A.phai) return Object.values(A.phai).filter(p => p.chieu).length ? Object.values(A.phai).map(p => ({ ten: p.ten, c: p.chieu })) : [{ ten: '', c: t.chieu }]; r.push({ ten: A.pt ? 'Thiếu nữ' : '', c: t.chieu }); if (A.pt) r.push({ ten: 'Phù thủy', c: A.pt.chieu, dang: 'pt' }); if (A.sao) r.push({ ten: id === 'rinne' ? 'Song Tấu' : '⭐ Dạng khác', c: A.sao.chieu, dang: 'sao' }); return r; }
let boDang = 0, oChon = 's1', nenCu = '';
const soGon = v => Array.isArray(v) ? [...new Set(v)].length > 1 ? `${v[0]}→${v[v.length - 1]}` : v[0] : v;
/** Tranh nền của sảnh, dịch ngang cho khuôn mặt lọt vào chỗ trống: giữa hai bảng lúc chọn tướng, bên phải ở màn mở đầu */
function datNen(n) {
  if (nenCu !== n) { nenCu = n; const [a, b] = el('nenmenu').children, moi = a.classList.contains('hien') ? b : a, cu = moi === a ? b : a; if (n && !coAnh(n)) splashTam(n); moi.style.cssText = n ? nenSplash(n) : ''; moi.classList.toggle('trong', !n); moi.classList.add('hien'); cu.classList.remove('hien'); }
  const bia = el('menu').dataset.buoc === 'bia', nay = el('nenmenu').querySelector('.hien'); nay?.style.setProperty('--dx', n && coAnh(n) && innerWidth > innerHeight ? Math.max(bia ? 0 : -17, Math.min(bia ? 22 : 17, (bia ? 66 : innerHeight < 500 ? 44 : 47) - BO_ANH[n].mat[0])) : 0);
}
let hsCu = '';
function veHoSo() {
  const id = chon[oDang], t = TUONG[id], n = t ? id : ''; if (el('menu').dataset.buoc !== 'bia') datNen(n); if (hsCu !== n) { hsCu = n; boDang = 0; oChon = 's1'; if (xem3 && n) bat3D(n); else if (!n) bat3D(null); if (n && !CHUP) napDu(chanDung, n).then(() => veAnh(n)); }
  el('menu').style.setProperty('--m', t ? '#' + t.mau.toString(16).padStart(6, '0') : '#f2c65c');
  if (!t) { el('tentuong').innerHTML = `<h2>Bất kỳ</h2><p>${vdCu ? 'Bốc một đồng đội ngẫu nhiên' : 'Mỗi trận gặp một tướng khác nhau'}</p>`; el('bodang').innerHTML = el('bochieu').innerHTML = el('motachieu').innerHTML = ''; return; }
  el('tentuong').innerHTML = `<h2>${t.ten}</h2><p><i>${HINH_VAI[nhomVai(id)] || ''}${vaiRo(id)}</i>${noiTinh(id) ? `<span class="nettinh" title="${noiTinh(id).cau}">${noiTinh(id).nut.join(' · ')}</span>` : ''}<button id="nut3d" aria-pressed="${!!xem3}">${xem3 ? 'Xem tranh' : 'Xem 3D'}</button></p>`; el('nut3d').onclick = e => { e.stopPropagation(); keu('bam'); bat3D(xem3 ? null : id); veHoSo(); };
  const B = cacBo(id), b = B[boDang] || B[0]; el('bodang').innerHTML = B.length > 1 ? B.map((q, i) => `<button data-bo="${i}" aria-pressed="${q === b}">${q.ten}</button>`).join('') : '';
  const ds = [['nt', { ten: t.noiTai?.ten, kieu: 'nt' }], ...['p', 's1', 's2', 's3', 's4'].filter(k => b.c[k] || t.chieu[k]).map(k => [k, b.c[k] || t.chieu[k]])]; if (!ds.some(([k]) => k === oChon)) oChon = 's1';
  el('bochieu').innerHTML = ds.map(([k, c]) => `<button data-o="${k}" class="${k}" aria-pressed="${k === oChon}" title="${c.ten || ''}"><span>${k === 'nt' ? oVe(id, 'nt') || HINH_DANH[t.danh.xa ? 'xa' : 'gan'] : hinhO(id, c.kieu)}</span><kbd>${k === 'nt' ? 'Nội tại' : tenPhim(k === 'p' ? 'Shift' : c.phim || 'P')}</kbd></button>`).join('');
  const c = ds.find(([k]) => k === oChon)[1], mt = moTa(id, c.ten); el('motachieu').innerHTML = `<h3>${c.ten || 'Nội tại'}</h3>${c.hoi ? `<p class="soc">Hồi <b>${soGon(c.hoi)}s</b>${c.mana ? ` · ${t.nl?.ten || 'Mana'} <b>${soGon(c.mana)}</b>` : ''}</p>` : ''}<p>${mt || 'Chưa có mô tả.'}</p>${k0(id) && oChon === 'nt' ? HAT_MOTA : ''}${oChon === 'nt' && noiTinh(id) ? `<p class="soc">Tính nết: ${noiTinh(id).cau}</p>` : ''}`;
}
const k0 = id => MA[id]?.laThieuNu, HAT_MOTA = '<p>💠 <b>Hạt Thanh Tẩy</b> mọc sau lưng mỗi 9s, lại gần 2 đv là tự bay vào tay. Mỗi hạt: hồi 6% máu tối đa và 12% máu đã mất, S1 S2 S3 bớt 1.5s hồi, +20% tốc chạy 2s, và một tầng <b>Tinh Quang</b> (+3% sát thương tới hết hiệp, tối đa 5, giữ cả khi biến hình; hóa phù thủy hồi thêm 4% máu mỗi tầng). Phù thủy nhặt thì ngưng tự mất máu 4s.</p>';
el('bochieu').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; keu('bam'); const dong = innerHeight < 500 && oChon === b.dataset.o && document.body.classList.contains('momota'); oChon = b.dataset.o; document.body.classList.toggle('momota', !dong); veHoSo(); });
el('motachieu').addEventListener('click', () => document.body.classList.remove('momota')); el('bodang').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { keu('bam'); boDang = +b.dataset.bo; veHoSo(); } });
function veTuong() {
  const hai = vdCu ? 'ban' : 'dich'; el('odich').classList.toggle('dich', !vdCu); el('odich').classList.toggle('ban', vdCu); document.querySelector('.doidau>b').textContent = vdCu ? '+' : 'VS'; document.body.classList.remove('momota');
  for (const [o, k, nhan] of [['oban', 'tuong', vdCu ? 'Tướng thứ nhất' : 'Tướng của bạn'], ['odich', hai, vdCu ? 'Đồng đội' : 'Đối thủ']]) { const id = chon[k], t = TUONG[id], b = el(o); b.setAttribute('aria-pressed', oDang === k); b.innerHTML = `${t ? `<canvas data-anh="${id}"></canvas>` : '<em>🎲</em>'}<span><small>${nhan}</small><b>${t ? t.ten : 'Bất kỳ'}</b></span>`; if (chanDung[id]) veAnh(id); }
  for (const b of el('luoitu').children) { b.hidden = b.value === 'ngau' ? oDang === 'tuong' || !!tim : (!!locVai && nhomVai(b.value) !== locVai) || (!!tim && !boDau(TUONG[b.value].ten).includes(tim)); b.setAttribute('aria-pressed', b.value === chon[oDang]); b.classList.toggle('kia', b.value === chon[oDang === 'tuong' ? hai : 'tuong']); }
  for (const b of el('locvai').children) b.setAttribute('aria-pressed', b.value === locVai); el('luoitu').classList.toggle('khong', ![...el('luoitu').children].some(b => !b.hidden)); veHoSo();
}
el('luoitu').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; keu('bam'); if (vdCu && b.value !== 'ngau') { const kia = oDang === 'tuong' ? 'ban' : 'tuong'; if (chon[kia] === b.value) chon[kia] = kia === 'ban' ? 'ngau' : chon.tuong; if (oDang === 'ban' && b.value === chon.tuong) return; }     // hai tướng trong đội không trùng nhau
  chon[oDang] = b.value; veTuong(); veHD(); });
el('locvai').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; keu('bam'); locVai = b.value; el('luoitu').scrollTop = 0; veTuong(); });
for (const o of ['oban', 'odich']) el(o).addEventListener('click', () => { keu('bam'); oDang = o === 'oban' ? 'tuong' : vdCu ? 'ban' : 'dich'; veTuong(); });
el('timtuong').addEventListener('input', e => { tim = boDau(e.target.value.trim()); el('luoitu').scrollTop = 0; veTuong(); }); el('timtuong').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { const b = [...el('luoitu').children].find(b => !b.hidden); if (b) { b.click(); e.target.blur(); } } });
addEventListener('keydown', e => { const b = el('menu').dataset.buoc; if (e.key === 'Escape' && !el('menu').hidden && !phong.hien && b !== 'bia') buocSanh(b === 'chon' ? 'nha' : 'bia'); });
veTuong(); veHD(); buocSanh('bia'); if (CHAM) batCham();
/** Chân dung chụp dần từng tướng để mở game không bị khựng */
/** Ảnh chân dung chụp sẵn (tools/may/chandung.py) để menu hiện ngay; tướng chưa có trong ảnh thì chụp từ mẫu 3D như cũ */
async function napSan() {
  if (CHUP) return;
  try {
    const { ds, co, cot } = await (await fetch('anh/chandung.json')).json(), a = new Image(); a.src = 'anh/chandung.webp'; await a.decode();
    ds.forEach((id, i) => { if (chanDung[id] || !TUONG[id]) return; const v = document.createElement('canvas'); v.width = v.height = CO; v.getContext('2d').drawImage(a, i % cot * co, Math.floor(i / cot) * co, co, co, 0, 0, CO, CO); chanDung[id] = [v]; veAnh(id); });
  } catch { /* thiếu ảnh thì chụp từng tướng */ }
}
function chupDan() { const id = coHinh.find(k => !chanDung[k]); if (!id) return; if (!document.body.classList.contains('dau')) chupChanDung([id], false); setTimeout(chupDan, 30); }
doiCo(); addEventListener('resize', () => { doiCo(); cham.xep(); }); batDau(); veMenu(); napSan().then(chupDan); el('lenh').hidden = true; requestAnimationFrame(vong); moTuDuongDan();
setTimeout(() => { if (!van && !el('menu').hidden) { may.render(canh, mat); giuDoBong(); } }, 700);                                      // vẽ thử một khung lúc còn ở sảnh để dịch sẵn đổ bóng, trận đầu khỏi đứng hình
// dùng khi kiểm thử: đẩy trận tới trước mà không cần chờ
window.__thu = { cacBo, mat, get van() { return van; }, mang, phong, get nguoi() { return nguoi; }, get hlv() { return hlv; }, get ta() { return ta; }, MON, chanDung, gan(i, d = 5, cao = 1.5, goc = null, nhin = 0.95) { const h = hinh[i], g = goc === null ? 0 : h.g + goc; mat.position.set(h.x + Math.sin(g) * d, cao + 0.7, h.z + Math.cos(g) * d); mat.lookAt(h.x, nhin, h.z); mat.updateMatrixWorld(); may.render(canh, mat); }, tay: false, chon, batDau, vaoTran, chuanBi, cb, he, may, VE, bat3D, moVS, splashTam, napDu, dat(a, b, them) { Object.assign(chon, { tuong: a, dich: b }, them); doiThu = b; }, get solo() { return solo; }, toi(giay, dk) { let i = 0; for (; i < giay * 60 && !dk?.(tran, tran.tuong); i++) buocHinh(1 / 60); may.render(canh, mat); return i / 60; }, get fps() { return fps; }, muc, cham, dem: () => may.info.render };
