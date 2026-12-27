// Khởi động, vòng lặp, camera, điều khiển, nối sự kiện của luật đấu với hình và tiếng.
import { GapGo } from './view/gapgo.js';
import * as THREE from 'three';
import { DT, SAN, SAN_DA, TUONG, LUAT, sanVoDai } from './sim/data.js';
import { VoDai, VD, chonDoi } from './sim/vodai.js';
import { TranDau } from './sim/sim.js';
import { taoMay } from './sim/ai.js';
import { Solo, raLenh, HIEP } from './sim/solo.js';
import { HINH_DO, NHANH, MON } from './sim/do.js';
import { ChuanBi, lenhCua } from './view/chuanbi.js';
import { khungHinh, doDayMuc } from './view/toon.js';
import { dungSan } from './view/san.js';
import { dungDao } from './view/dao.js';
import { dungRung } from './view/rung.js';
import { dungNgai } from './view/ngai.js';
import { DoiVat, XL_DOI } from './view/doivat.js';
import { LENH_DOI, raLenhDoi, CACH_DOI } from './sim/naodoi.js';
import { DiaHinhVe, XL_DIA } from './view/diahinh.js';
import { veKetVong } from './view/ketvong.js';
import { VongLua, DaLo, Song } from './view/moitruong.js';
import { HieuUng, thaHinh, tuyChon, BAN, DICH } from './view/hieuung.js';
import { ChamTay, tuApSat } from './chamtay.js';
import { taiAvatar, MAT_AVATAR, CO } from './view/avatar.js';
import { TuongHinh, hinhVung, xaMep } from './view/tuonghinh.js';
import { VE } from './view/tuong/index.js';
import { DAN, VAT } from './view/danvat.js';
import { dungSanAnh } from './view/aoanh.js';
import { HoatHinh } from './view/rig.js';
import { GiaoDien, HINH } from './view/giaodien.js';
import { XL_SUNG } from './view/sung.js';
import { XL_DO } from './view/domoi.js';
import { VAI } from './sim/vaitro.js';
import { keu, moAm, amThanh } from './view/am.js';
const el = id => document.getElementById(id);

function taoMayVe() { try { return new THREE.WebGLRenderer({ canvas: el('canh'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.querySelector('#menu .hop').innerHTML = '<h1>Auto Battle</h1><p>Trình duyệt này chưa vẽ được 3D (WebGL đang tắt). Hãy mở game bằng Chrome hoặc Edge, và bật "Sử dụng khả năng tăng tốc đồ họa" trong cài đặt trình duyệt.</p>'; throw e; } }
const may = taoMayVe();
may.shadowMap.enabled = true; may.shadowMap.type = THREE.PCFShadowMap;
const canh = new THREE.Scene(); canh.background = new THREE.Color(0x23253a);
const denTroi = new THREE.HemisphereLight(0xc4c0ff, 0x7a6a96, 2.0), nang = new THREE.DirectionalLight(0xfff0d2, 3.3);
nang.position.set(-9, 16, 6); nang.castShadow = true; nang.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048); Object.assign(nang.shadow.camera, { left: -15, right: 15, top: 12, bottom: -12, near: 1, far: 45 }); nang.shadow.normalBias = 0.03; canh.add(denTroi, nang);
const mat = new THREE.PerspectiveCamera(30, 1, 0.5, 120), he = new HieuUng(canh), lua = new VongLua(canh, SAN_DA), da = new DaLo(canh, he), song = new Song(canh, he), gd = new GiaoDien(el('hud'), el('ve')), dv = new DoiVat(canh, he), gap = new GapGo(), dhv = new DiaHinhVe(canh, he);

const DS_SAN = { dau_truong_da: dungSan, den_sam_set: dungSan, me_cung_nguyet: dungSan, dao_thien_khong: dungDao, mieng_hoa_son: dungDao, ben_cang_bao_to: dungDao, rung_co_thu: dungRung, ngai_vo_than: dungNgai }, daDung = {}; let san = null;        // sân dựng lần đầu gặp rồi giữ lại
function doiSan(S) {
  const id = S.id + (S.phong ? '_to' : ''), s = daDung[id] ??= DS_SAN[S.id](canh, S); for (const k in daDung) daDung[k].nhom.visible = daDung[k] === s; san = s; for (const q of s.cot || []) q.o.visible = true; canh.background.setHex(s.troi); lua.vua(S);
  const k = S.w / 22, c = nang.shadow.camera; if (c.right !== 15 * k) { Object.assign(c, { left: -15 * k, right: 15 * k, top: 12 * k, bottom: -12 * k, far: 45 * k }); c.updateProjectionMatrix(); nang.position.set(-9 * k, 16 * k, 6 * k); }                       // sân Võ Đài rộng hơn nên đèn phải phủ rộng hơn
}
/** Ngẫu nhiên: bạn cấm một sân, máy cấm một sân, bốc trong số còn lại */
function bocSan() { if (chon.san !== 'ngau') return chon.san; const boc = ds => ds[Math.floor(Math.random() * ds.length)], con = Object.keys(SAN).filter(k => k !== chon.cam && (chon.che === 'vodai' || !SAN[k].voDai)), may = boc(con); return boc(con.filter(k => k !== may)); }

// ---------- chân dung chụp từ chính mẫu 3D ----------
const chanDung = {};
/** Chụp chân dung từ mẫu 3D. dayDu: đủ 6 biến thể, chỉ làm khi tướng vào trận */
function chupChanDung(ds, dayDu) {
  ds = ds.filter(id => !chanDung[id] || (dayDu && chanDung[id].length < 6)); if (!ds.length) return;
  may.setPixelRatio(1); may.setSize(CO, CO, false); khungHinh.value.set(CO, CO);
  for (const id of ds) {
    const s = new THREE.Scene(), m = VE[id].dung(), k0 = VE[id].chup || {}, c = new THREE.PerspectiveCamera(24, 1, 0.1, 20), n = nang.clone();  n.castShadow = false; s.add(denTroi.clone(), n, m.goc); m.k.khien.visible = false;
    const h = new HoatHinh(m, m.bo); h.capNhat(0.001, m.bo.dung, {}); m.goc.updateMatrixWorld(true);
    const d = m.k.dau.getWorldPosition(new THREE.Vector3()); n.position.set(d.x + 1.6, d.y + 2.4, d.z + 5); n.target = new THREE.Object3D(); n.target.position.copy(d); s.add(n.target);      // đèn gần chính diện để mặt không bị bóng che nửa
    chanDung[id] = (dayDu ? MAT_AVATAR : MAT_AVATAR.slice(0, 1)).map((ten, i) => {
      const no = i > 2, muc = i % 3; m.mat(ten === 'thuong' && k0.mat || ten); s.background = new THREE.Color(no ? 0xffb52e : muc === 2 ? 0x7a2233 : TUONG[id].mau).multiplyScalar(no ? 0.8 : [0.55, 0.38, 0.7][muc]);
      c.position.set(d.x + 0.4 - muc * 0.25, d.y + 0.3 + muc * 0.18, d.z + (no ? 1.75 : 2.05) * (k0.xa || 1)); c.lookAt(d.x, d.y + 0.15 + (k0.y || 0), d.z); c.rotateZ([0, 0.06, 0.14][muc] * (no ? -1 : 1)); may.render(s, c);
      const v = document.createElement('canvas'); v.width = v.height = CO; v.getContext('2d').drawImage(may.domElement, 0, 0); return v;
    }); veAnh(id); thaHinh(m.goc);
  }
  doiCo();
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
function doiCo() { const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 2); may.setPixelRatio(Math.min(devicePixelRatio || 1, muc.net)); may.setSize(w, h, false); khungHinh.value.set(w, h); doDayMuc.value = h < 500 ? 1.7 : 2.4; mat.aspect = w / h; mat.updateProjectionMatrix(); gd.doiCo(w, h, r); }
/** Những người khung hình phải ôm: ai còn sống, và ai đang nằm chờ cứu */
const xa0 = () => { const ds = tran.doi2 ? hinh.filter((h, i) => tran.tuong[i].mau > 0 || tran.doi.hon.some(o => o.u === i)) : hinh; return ds.length ? ds : hinh; };
/** Camera điện thoại: khóa vào tướng của mình, độ xa cố định theo cài đặt, chỉ ngả một phần về phía địch. Trả về false nếu lúc này không dùng tới */
const KHUNG = { gan: 14.4, vua: 16.4, xa: 18.8 };
function camKhoa(dt, ngay, th) {
  const u0 = tran.tuong[nguoi], u = u0.mau > 0 ? u0 : tran.bans(u0).find(b => b.mau > 0) || u0, h = hinh[u.ben], d = tran.dich(u), hd = hinh[d.ben], thay = d.mau > 0 && hd?.goc.visible && (hd.moCu ?? 1) > 0.02, B = tran.bien, kep = (v, m) => Math.max(-m, Math.min(m, v));
  let vx = thay ? hd.x - h.x : 0, vz = thay ? hd.z - h.z : 0; const l = Math.hypot(vx, vz) || 1, f = Math.min(l * (vx > 0 ? 0.5 : 0.42), vx > 0 ? 4.4 : 3.6) / l, tx = kep(h.x + vx * f, Math.max(0, B.w - 4.5)), tz = kep(h.z + vz * f, Math.max(0, B.h - 3.2)), lon = tran.doi2 ? 1.1 : 1, goc = (KHUNG[tuyChon.goc] || KHUNG.vua) * lon;
  const ox = thay ? Math.abs(hd.x - tx) : 0, oz = thay ? Math.abs(hd.z - tz) : 0, can = Math.max((ox + 1.2) / (0.86 * th * mat.aspect), (oz + 1.6) * Math.sin(NGHIENG) / (0.9 * th)), xa = Math.max(goc, Math.min(goc * 1.2, can));
  if (ngay || cam.lx === undefined || cam.ai !== u.ben) { if (ngay || cam.lx === undefined) { cam.lx = tx - h.x; cam.lz = tz - h.z; } else { cam.lx = cam.x - h.x; cam.lz = cam.z - h.z; } cam.ai = u.ben; }
  const kl = ngay ? 1 : 1 - Math.exp(-2.8 * dt), kd = ngay ? 1 : 1 - Math.exp(-(xa > cam.d ? 2.4 : 1.2) * dt); cam.lx += (tx - h.x - cam.lx) * kl; cam.lz += (tz - h.z - cam.lz) * kl; const k = ngay ? 1 : 1 - Math.exp(-14 * dt); cam.x += (h.x + cam.lx - cam.x) * k; cam.z += (h.z + cam.lz - cam.z) * k; cam.d += (xa - cam.d) * kd;
}
function capNhatCam(dt, ngay = false) {
  const nutChe = dungCham && nguoi !== null && !tran.xong && innerWidth > innerHeight, ds = xa0(), xa = tran.xong && hinh.find(h => h.thang), X0 = Math.min(...ds.map(h => h.x)), X1 = Math.max(...ds.map(h => h.x)), Z0 = Math.min(...ds.map(h => h.z)), Z1 = Math.max(...ds.map(h => h.z)), dx = xa ? 3 + hinh.filter(h => h.thang).length : X1 - X0, dz = xa ? 2 : Z1 - Z0, th = Math.tan(mat.fov * Math.PI / 360);
  const d = Math.max(14, Math.min(mat.aspect < 1 ? 80 : tran.doi2 ? 40 : 34, Math.max((dx + 4.6) / (2 * th * mat.aspect * (nutChe ? 0.72 : 1)), (dz * Math.sin(NGHIENG) + 5.2) / (2 * th) + dz * 0.3))), sat = xa ? 0 : Math.max(...ds.map(h => { vA.set(h.x, 1, h.z).project(mat); return Math.max(Math.abs(vA.x), Math.abs(vA.y)); })), k = ngay ? 1 : 1 - Math.exp(-(3.2 + 8 * Math.max(0, Math.min(1, (sat - 0.6) / 0.3))) * dt);   // ai sắp ra khỏi khung thì đuổi nhanh hơn
  gd.mep = nutChe; if (nutChe) camKhoa(dt, ngay, th); else { cam.lx = undefined; cam.x += ((xa ? xa.x : (X0 + X1) / 2) - cam.x) * k; cam.z += ((xa ? xa.z : (Z0 + Z1) / 2) - cam.z) * k; cam.d += (d - cam.d) * k * (d > cam.d ? 1 : 0.6); }
  mat.position.set(cam.x, Math.sin(NGHIENG) * cam.d + 0.6, cam.z + Math.cos(NGHIENG) * cam.d); mat.lookAt(cam.x, 0.6, cam.z);
  if (innerHeight < 500) mat.translateY(cam.d * 0.035);
  if (nutChe) mat.translateX(2 * th * cam.d * mat.aspect * 0.04);                // đẩy hai tướng sang trái, khỏi bị cụm nút che
  cam.rung = Math.max(0, cam.rung - dt);
  if (cam.rung > 0 && tuyChon.rung) { const p = cam.luc * cam.rung / cam.dai * (2 * th * cam.d / innerHeight), t = performance.now() / 1000; mat.translateX(Math.sin(t * 91) * p); mat.translateY(Math.cos(t * 77) * p); }
  mat.updateMatrixWorld();
}
const rung = (px, giay) => { if (tran?.doi2) px *= 0.5; if (px >= cam.luc * cam.rung / cam.dai) { cam.luc = px; cam.rung = cam.dai = giay; } };
/** Tầm nhìn bị che (khói, Màn Đêm): tối dần từ rìa màn hình, chừa vòng sáng quanh tướng của mình */
const dem = Object.assign(document.createElement('div'), { id: 'dem' }); document.querySelector('#canh').after(dem); let demMo = 0;
function veDem(dt) {
  const k = nguoi ?? hlv, u = k === null || (tran.doi2 && nguoi === null) ? tran.tuong.find(x => x.toiMat?.t > 0 && x.toiMat.k > 3 && (k === null || x.phe === 0)) : tran.tuong[k], co = u?.toiMat?.t > 0 && !tran.xong; demMo += ((co ? k === null ? 0.5 : 0.94 : 0) - demMo) * (1 - Math.exp(-7 * dt)); dem.style.opacity = demMo < 0.01 ? 0 : demMo; if (!co) return;
  const h = hinh[tran.tuong.indexOf(u)], a = chieu(h.x, 0, h.z), b = chieu(h.x + u.toiMat.k, 0, h.z), r = Math.abs(b.x - a.x); dem.style.background = `radial-gradient(ellipse ${r * 1.5}px ${r * 1.15}px at ${a.x}px ${a.y - r * 0.12}px,transparent 55%,rgba(10,10,28,.72) 78%,rgb(8,8,22) 100%)`;
}
const chieu = (x, y, z) => { vA.set(x, y, z).project(mat); return { x: (vA.x + 1) / 2 * innerWidth, y: (1 - vA.y) / 2 * innerHeight }; };

// ---------- điều khiển ----------
const phim = new Set(), chuot = { x: innerWidth / 2, y: innerHeight / 2, trai: false }; let cho = null;
const PHIM = { KeyQ: 's1', KeyE: 's2', KeyF: 's3', KeyR: 's4', ShiftLeft: 'p', ShiftRight: 'p' }, tia = new THREE.Raycaster(), matDat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), diem = new THREE.Vector3();
let giuPhim = null, bamDo = null;
const bamChieu = (k, ma) => { if (dangDau()) { cho = { k, het: performance.now() + 300, luc: performance.now() }; giuPhim = ma; } };
addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey) return; phim.add(e.code); if (PHIM[e.code]) bamChieu(PHIM[e.code], e.code); if (dangDau()) { if (e.code === 'Digit1' && nguoi !== null && tran.lienKet(tran.tuong[nguoi])) bamDo = { k: 'lk', het: performance.now() + 250 }; else if (e.code === 'Space') bamDo = { k: 'phep', het: performance.now() + 250 }; for (const [ma, k] of [['Digit1', 'tb'], ['Digit2', 'tb2'], ['KeyC', 'phep2']]) if (e.code === ma && bamDo?.k !== 'lk' && nguoi !== null && tran.tuong[nguoi][k]) bamDo = { k, het: performance.now() + 250 }; const n = +e.code.slice(5); if (hlv !== null && e.code.startsWith('Digit') && n > 0 && n < (lenhVD() ? 5 : 4)) lenhHLV(n - 1); if (hlv === null && lenhVD()) { const i = ['KeyZ', 'KeyX', 'KeyV', 'KeyB'].indexOf(e.code); if (i >= 0) lenhDoiVD(i); } if (e.code === 'Tab' && hlv !== null && tran.doi2) { e.preventDefault(); doiHLV(hlv ^ 2); } }
  if (e.code === 'Escape' || e.code === 'KeyP') datDung(!dung); if (e.code === 'Space' && dangDau()) e.preventDefault(); });
addEventListener('keyup', e => { phim.delete(e.code); if (giuPhim === e.code) giuPhim = null; });
addEventListener('blur', () => { cham.buong(); phim.clear(); chuot.trai = false; giuPhim = null; });
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; chuot.x = e.clientX; chuot.y = e.clientY; });
addEventListener('pointerdown', e => { if (chiAi && !e.target.closest?.('#lenh')) { const b = e.target.closest?.('.bang'), i = b ? gd.bang.findIndex(x => x.b === b) : -1, u = tran.tuong[i]; if (u && u.mau > 0 && (chiAi.can === 'dich') === (u.phe === 1) ? (lenhDoiVD(chiAi.i, u), true) : chiVao(e.clientX, e.clientY)) { e.preventDefault(); e.stopPropagation(); return; } } }, true);
addEventListener('pointerdown', e => { moAm(); if (e.pointerType === 'touch') batCham(); if (e.target.id !== 'canh' || e.pointerType === 'touch') return; chuot.x = e.clientX; chuot.y = e.clientY; if (e.button === 0) chuot.trai = true; if (e.button === 2) bamChieu('p', 'chuot2'); });
addEventListener('pointerup', e => { moAm(); if (e.button === 0) chuot.trai = false; if (e.button === 2 && giuPhim === 'chuot2') giuPhim = null; });
addEventListener('contextmenu', e => { if (tran && document.body.classList.contains('dau')) e.preventDefault(); });
const cham = new ChamTay(el('cham')); let dungCham = false, xemTruoc = null;
function batCham() { if (dungCham) return; dungCham = true; document.body.classList.add('cham'); veHD(); }
function nguoiChoi(tr, u) {
  if (dungCham) return cham.doc(tr, u);
  const c = k => phim.has(k) ? 1 : 0, y = { mx: c('KeyD') + c('ArrowRight') - c('KeyA') - c('ArrowLeft'), mz: c('KeyS') + c('ArrowDown') - c('KeyW') - c('ArrowUp') };
  tia.setFromCamera({ x: chuot.x / innerWidth * 2 - 1, y: 1 - chuot.y / innerHeight * 2 }, mat);
  if (tia.ray.intersectPlane(matDat, diem)) { y.ngam = Math.atan2(diem.x - u.x, diem.z - u.z); y.xa = Math.hypot(diem.x - u.x, diem.z - u.z); }
  y.danh = y.danhKhong = chuot.trai;
  if (bamDo) { if (performance.now() > bamDo.het || u.hoi[bamDo.k] > 0) bamDo = null; else { y[bamDo.k] = true; if (bamDo.k === 'lk' && !(u.choang > 0)) bamDo = null; } }
  if (cho && u.gay && performance.now() - cho.luc < 900) cho.het = Math.max(cho.het, performance.now() + 150);        // đang vung dở hay đang ra chiêu thì giữ lệnh, xong là nối ngay
  tuApSat(tr, u, y);
  if (cho) { if (performance.now() > cho.het) cho = null; else if (u.gt.chieu[cho.k]) y.chieu = cho.k; }
  y.giu = giuPhim !== null; return y;
}

// ---------- trận ----------
const chon = { che: 'solo', tuong: 'valerius', dich: 'ngau', ai: 'choi', kho: 'vua', doi: 'may', cap: 9, san: 'ngau', cam: '', ban: 'ngau', vd: 'hlv' }; let solo = null, hlv = null, phu = null;   // hlv: phe mà bạn đang chỉ đạo
let doiThu = 'elara', tran = null, hinh = [], nguoi = null, dung = false, tocDo = 1, tich = 0, khung = 0, quayCham = 0, ketThuc = 0, tk = null, hat = 1;
const dangDau = () => tran && !tran.xong && !dung;
/** Đối thủ: người chơi chọn hoặc bốc ngẫu nhiên, đánh lại thì giữ nguyên */
function bocTuong() { const ds = Object.keys(TUONG).filter(k => VE[k] && k !== chon.tuong); doiThu = VE[chon.dich] ? chon.dich : ds[Math.floor(Math.random() * ds.length)]; }
function vaoTran() {
  bocTuong(); phu = null;
  if (chon.che === 'vodai') { const con = Object.keys(TUONG).filter(k => VE[k] && k !== chon.tuong), S = SAN[bocSan()]; solo = new VoDai(chonDoi([chon.tuong, chon.ban !== chon.tuong && VE[chon.ban] ? chon.ban : con[Math.floor(Math.random() * con.length)]]), Math.random, sanVoDai(S), { kho: chon.kho }); return chuanBi(); }
  solo = chon.che === 'thu' ? null : new Solo([{ id: chon.tuong }, { id: doiThu, may: true }], Math.random, SAN[bocSan()]); lichSu = []; solo ? chuanBi() : batDau();
}
let lichSu = [];
function chuanBi() { datDung(false); el('menu').hidden = el('ket').hidden = true; el('lenh').hidden = true; cham.dung(null); document.body.classList.remove('dau'); cb.demGio = tuyChon.gio !== false; cb.mo(solo, chon.che === 'solo' || (chon.che === 'vodai' && chon.vd === 'hlv'), chanDung); }
const cb = new ChuanBi(el('chuanbi'), { keu, xong: () => { cb.dong(); batDau(); } });
/** Võ Đài: đổi tướng đang nhận lệnh. Tướng kia gục thì tự chuyển */
function doiHLV(i) { if (!tran.tuong[i] || i === hlv) return; hlv = i; keu('bam'); veLenh(); }
/** Võ Đài: 4 lệnh chung của đội. Lệnh cần chỉ vào ai thì chờ bạn bấm vào tướng đó; bấm lại nút thì máy tự đoán */
let chiAi = null;
const lenhVD = () => tran?.doi2 && solo?.voDai ? solo.doi[0].lenh : null;
function lacLenh(i) { const b = el('lenh').querySelector(`[data-i="${i}"]`); if (!b) return; b.classList.remove('lac'); void b.offsetWidth; b.classList.add('lac'); }
function lenhDoiVD(i, ai = null) {
  const ds = lenhVD(), k = ds?.[i], Q = tran.lenhDoi[0], P = LENH_DOI[k]; if (!k || !dangDau()) return; if (Q.luot <= 0 || tran.t < Q.sau) return lacLenh(i);
  if (P) { if (P.can && !ai && chiAi?.i !== i) { chiAi = { i, can: P.can, het: performance.now() + 5000 }; keu('bam'); return; } chiAi = null; if (!raLenhDoi(tran, 0, k, ai)) lacLenh(i); return; }
  const u = tran.tuong[hlv ?? 2]; chiAi = null; if (!u || u.guc) return lacLenh(i); u.luotLenh = Q.luot; u.lenhSau = 0; const cu = u.luotLenh; if (!raLenh(tran, u, k)) return lacLenh(i); Q.luot = u.luotLenh; if (u.luotLenh < cu) Q.sau = tran.t + CACH_DOI; const N = tran.nao?.[0]; if (N?.lenh) N.lenh = null;
}
/** Bấm vào một tướng trên sân hoặc bảng tên để chỉ cho lệnh đội */
function chiVao(x, y) { if (!chiAi || !tran) return false; let r = null, m = 95; for (const u of tran.tuong) { if (u.mau <= 0 || (chiAi.can === 'dich') !== (u.phe === 1)) continue; const h = hinh[u.ben], p = chieu(h.x, 1, h.z), l = Math.hypot(p.x - x, p.y - y); if (l < m) { m = l; r = u; } } if (!r) return false; lenhDoiVD(chiAi.i, r); return true; }
function lenhHLV(i) { if (lenhVD()) return lenhDoiVD(i); const u = tran?.tuong[hlv], k = u?.lenhMang[i]; if (k && dangDau() && !raLenh(tran, u, k)) { const b = el('lenh').querySelector(`[data-i="${i}"]`); b.classList.remove('lac'); void b.offsetWidth; b.classList.add('lac'); } }
function veLenh() {
  const e = el('lenh'), V = lenhVD(), u = hlv === null ? null : tran.tuong[hlv]; chiAi = null; e.classList.toggle('nho', !!V && !u); e.hidden = !u && !V; if (e.hidden) return;
  if (V) e.innerHTML = (u ? `<div class="aihlv">${[0, 2].map(k => `<button data-ai="${k}" aria-pressed="${k === hlv}" title="${tran.tuong[k].gt.ten}"></button>`).join('')}</div>` : '') + V.map((k, i) => { const p = lenhCua(tran.tuong[hlv ?? 2].id, k); return `<button data-i="${i}" title="${p.ten} ${p.mota}"><kbd>${u ? i + 1 : 'ZXVB'[i]}</kbd><em>${p.hinh}</em><span>${p.ten}</span></button>`; }).join('') + '<p></p>'; else
  e.innerHTML = (tran.doi2 ? `<div class="aihlv">${[0, 2].map(k => `<button data-ai="${k}" aria-pressed="${k === hlv}" title="${tran.tuong[k].gt.ten}"></button>`).join('')}</div>` : '') + u.lenhMang.map((k, i) => { const p = lenhCua(u.id, k); return `<button data-i="${i}" title="${p.mota}"><kbd>${i + 1}</kbd><em>${p.hinh}</em>${p.ten}</button>`; }).join('') + '<p></p>';
  for (const b of e.querySelectorAll('[data-ai]')) { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(chanDung[tran.tuong[b.dataset.ai].id][0], 0, 0, 64, 64); b.append(c); }
}
function capLenh() {
  const V = lenhVD(); if (V) {
    if (hlv !== null && tran.tuong[hlv].guc && !tran.tuong[hlv ^ 2].guc) doiHLV(hlv ^ 2); if (chiAi && performance.now() > chiAi.het) chiAi = null; const e = el('lenh'), Q = tran.lenhDoi[0], cho = Math.max(0, Q.sau - tran.t), N = tran.nao?.[0]; for (const b of e.querySelectorAll('[data-ai]')) b.disabled = tran.tuong[b.dataset.ai].guc;
    V.forEach((k, i) => { const b = e.querySelector(`[data-i="${i}"]`), u = tran.tuong[hlv ?? 2], dang = LENH_DOI[k] ? N?.lenh?.k === k : k === 'giuCuoi' ? u.khoaCuoi : u.lenh?.k === k && u.lenh.het > tran.t; b.classList.toggle('dang', !!dang); b.classList.toggle('chi', chiAi?.i === i); b.disabled = !dang && (Q.luot <= 0 || cho > 0); });
    const chu = chiAi ? `<mark>Bấm vào ${chiAi.can === 'dich' ? 'một địch' : 'một tướng mình'}</mark>` : `${Q.luot} lượt${cho > 0 && Q.luot ? `<br>chờ ${Math.ceil(cho)}s` : ''}`; if (e.lastChild.innerHTML !== chu) e.lastChild.innerHTML = chu; document.body.classList.toggle('chiai', !!chiAi); return;
  }
  if (tran.doi2) { if (tran.tuong[hlv].guc && !tran.tuong[hlv ^ 2].guc) doiHLV(hlv ^ 2); for (const b of el('lenh').querySelectorAll('[data-ai]')) b.disabled = tran.tuong[b.dataset.ai].guc; }
  const u = tran.tuong[hlv], cho = Math.max(0, u.lenhSau - tran.t), e = el('lenh'), chu = `${u.luotLenh} lượt${cho > 0 && u.luotLenh ? `<br>chờ ${Math.ceil(cho)}s` : ''}`;
  u.lenhMang.forEach((k, i) => { const b = e.querySelector(`[data-i="${i}"]`), dang = k === 'giuCuoi' ? u.khoaCuoi : u.lenh?.k === k && u.lenh.het > tran.t; b.classList.toggle('dang', !!dang); b.disabled = !dang && (u.luotLenh <= 0 || cho > 0); });
  if (e.lastChild.innerHTML !== chu) e.lastChild.innerHTML = chu;
}
el('lenh').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { moAm(); b.dataset.ai ? doiHLV(+b.dataset.ai) : lenhHLV(+b.dataset.i); b.blur(); } });
function batDau() {
  hinh.forEach(h => h.bo()); he.xoa(); da.xoa(); song.xoa(); lua.dat(null, 0); cho = null; giuPhim = null; chuot.trai = false;
  const VO = solo?.voDai ? solo : null, cap = VO?.tranToi, ben = VO ? VO.benTran(cap) : null;
  bamDo = null; const id = ben ? ben.map(b => b.id) : [chon.tuong, doiThu]; xoaVat(); chupChanDung(id, true); nguoi = chon.che === 'tay' || (VO && chon.vd === 'tay') || (chon.che === 'thu' && chon.ai === 'choi') ? 0 : null; hlv = chon.che === 'solo' || (VO && chon.vd === 'hlv') ? 0 : null; const yen = !solo && nguoi !== null && chon.doi === 'yen';
  if (ben && nguoi === 0) ben[0].nguoi = true;
  hat = Math.floor(Math.random() * 1e9); const sanNay = solo ? solo.san : SAN[bocSan()]; doiSan(sanNay); mua.length = 0;
  { const c2 = VO?.cap2.find(c => c !== cap); phu = c2 ? { c: c2, tran: VO.tranNgam(c2) } : null; }                                     // cặp máy đấu máy chạy ngầm trong lúc bạn đánh
  if (VO) tran = new TranDau({ ben, ...VO.doiTran(cap), dieuKhien: [nguoi === null ? taoMay() : nguoiChoi, taoMay(chon.kho), taoMay(), taoMay(chon.kho)], hat, san: sanNay });
  else tran = new TranDau({ ben: solo ? solo.benDau() : id.map((x, i) => ({ id: x, cap: chon.cap, batTu: yen && i === 1, nhanh: chon.nhanhThu?.[i] })), dieuKhien: [nguoi === null ? taoMay() : nguoiChoi, yen ? () => ({}) : taoMay(chon.kho)], hat, san: sanNay });
  if (!VO) tran.tuong[1].dungYen = yen; if (yen) { tran.tuong[1].x = tran.tuong[1].x0 = 2; tran.tuong[0].x = tran.tuong[0].x0 = -2.5; }
  hinh = tran.tuong.map(u => { const h = new TuongHinh(canh, he, u); h.x = u.x; h.z = u.z; h.nhinPhe = nguoi ?? hlv; h.xemMay = nguoi === null; h.C = C; return h; });
  tran.tuong.forEach((u, i) => { const a = VE[u.id].anh; if (a) for (const k of a.dich ? tran.dichs(u).map(q => q.id) : [u.id]) for (const g of a.dang || ['']) dungSanAnh(g ? k + ':' + g : k, a.n); });                 // ảo ảnh dựng sẵn
  tich = khung = quayCham = ketThuc = 0; xemTruoc?.tat(); xemTruoc = null; cham.dung(nguoi === null ? null : tran.tuong[nguoi], tran); tk = { tuong: [0, 0, 0, 0], day: [0, 0, 0, 0] }; datDung(false); dv.dung(tran); dhv.dung(tran); gap.dung(tran); gd.dung(tran, chanDung, nguoi, { thang: VO ? null : solo?.thang, hlv, doi: VO && { a: VO.doi[cap.a], b: VO.doi[cap.b], ma: cap.ma, vong: VO.vong + 1 } }); veLenh(); el('nlai').hidden = el('dlai').hidden = !!solo; el('menu').hidden = el('ket').hidden = true; document.body.classList.add('dau'); capNhatCam(0, true); window.__g = { tran, hinh, he, cam };
}
function datDung(v) { if (!tran || tran.xong || !el('menu').hidden) v = false; dung = v; el('dung').hidden = !v; el('ndung').textContent = v ? 'Tiếp tục' : 'Tạm dừng'; }
function veMenu() { datDung(false); solo = phu = null; cb.dong(); el('ket').hidden = true; el('menu').hidden = false; document.body.classList.remove('dau'); }

const rungMay = ms => { if (dungCham && tuyChon.rung) navigator.vibrate?.(ms); };
const mua = [], goc2 = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);                   // mua: vùng Mưa Băng đang rơi
function capMua(dt) { for (const m of mua) { m.t += dt; m.nhip -= dt; if (m.nhip <= 0 && m.t < m.giay) { m.nhip = 0.09; const g = Math.random() * 6.28, k = Math.sqrt(Math.random()) * m.r, x = m.x + Math.sin(g) * k, z = m.z + Math.cos(g) * k; he.saoBang(x, 3, z, x, z, 0.2, () => he.hinh('sao4', 0xbff2ff, x, 0.15, z, 0.6, { song: 0.25 })); } } while (mua.length && mua[0].t >= mua[0].giay) mua.shift(); }
const giua = (a, b, k = 0.5) => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k });
/** Đồ nghề đưa cho phần hình riêng của từng tướng */
let toiT = 0, toiMuc = 0;                                                              // sân tối đi trong lúc tung chiêu lớn
const C = { toi(giay) { if (tuyChon.chop) toiT = Math.max(toiT, giay); }, he, gd, keu, rung, rungMay, THREE, vA: 0, get san() { return san; }, get tran() { return tran; }, get hinh() { return hinh; }, khung(v) { khung = Math.max(khung, v); }, cham(v) { quayCham = Math.max(quayCham, v); }, mep: (x, z, g) => xaMep(tran.san, x, z, g),
  chu(u, s, mau = '#ffffff', co = 0.95) { gd.themSo(u.x, 2.45, u.z, s, mau, co); }, to(u, s, mau, co = 1) { gd.chuTo(u.x, 2.7, u.z, s, mau, co); } };
const vatHinh = new Map();                                                          // vật trên sân: ụ pháo, robot, bãi lửa…
function xoaVat() { for (const o of vatHinh.values()) { canh.remove(o.g); thaHinh(o.g); } vatHinh.clear(); }
const XL = {
  vatMoi(e, u) { const v = tran.vat.find(q => q.id === e.id), f = VAT[e.loai]; if (!f || !v) return; const o = f(C, v, u); if (!o) return; canh.add(o.g); o.g.position.set(v.x, 0, v.z); vatHinh.set(e.id, Object.assign(o, { v })); },
  vatMat(e, u) { const o = vatHinh.get(e.id); if (!o) return; vatHinh.delete(e.id); canh.remove(o.g); thaHinh(o.g); o.tat?.(e.vi, u); },
  vatTrung(e) { gd.themSo(e.x, 1.7, e.z, String(Math.max(1, Math.round(e.st))), '#d5dde8', 0.8); he.vun(e.x, 0.8, e.z, 4, [0xffe08a, 0xffffff], { toa: 2, len: 3, co: 0.05, song: 0.35 }); vatHinh.get(e.id)?.trung?.(); keu('tenCam'); },
  noDan(e, u, d) { const f = DAN[e.hinh]?.no; if (f) return f(C, e, u, d); keu('no'); he.no(e.x, 0.9, e.z, u.gt.mau, e.r * 0.9); he.vong(e.x, e.z, e.r, u.gt.mau, { song: 0.32 }); he.bui(e.x, e.z, 6, { co: 0.6, toa: e.r * 0.6 }); },
  suyYeu(e, u) { gd.themSo(u.x, 2.5, u.z, 'SUY YẾU', '#c3cedb', 0.95); keu('toi'); he.vong(u.x, u.z, 0.4, 0x9aa3b5, { song: 0.4, r0: 1.5 }); for (let i = 0; i < 4; i++) he.hinh('khoi', 0xaab2c4, u.x + (Math.random() - 0.5) * 0.7, 1.7 - i * 0.35, u.z + 0.2, 0.55, { song: 0.5 + i * 0.1, no: 1.6, mo: 0.6 }); },
  phaDan(e, u) { he.no(e.x, 1.05, e.z, u.gt.mau, 0.8); he.vun(e.x, 1.05, e.z, 6, [0xffffff, u.gt.mau], { toa: 2.4, len: 2, co: 0.06, song: 0.4 }); keu('tenCam'); },
  anThan(e, u) { keu('gio'); for (let i = 0; i < 3; i++) he.bui(u.x, u.z, 5, { co: 0.8, toa: 0.8, y: 0.3 + i * 0.5, mau: 0x3b2f5c }); },
  hienHinh(e, u) { he.bui(u.x, u.z, 6, { co: 0.7, toa: 0.8, y: 0.5, mau: 0x5a4a8a }); },
  doiCho(e, u, d) { const l = Math.hypot(e.x1 - e.x, e.z1 - e.z), g = Math.atan2(e.x1 - e.x, e.z1 - e.z); if (l > 0.3) { he.vet(e.x, e.z, g, l, 0.5, u.gt.mau, { y: 1.1, song: 0.3 }); he.vet(e.x1, e.z1, g + Math.PI, l, 0.5, e.nguoi ? d.gt.mau : 0xffffff, { y: 0.7, song: 0.3 }); } for (const [x, z, m] of [[e.x, e.z, u.gt.mau], [e.x1, e.z1, e.nguoi ? d.gt.mau : u.gt.mau]]) { he.bui(x, z, 8, { co: 0.8, toa: 0.7, y: 0.6, mau: m }); he.vong(x, z, 1.3, m, { song: 0.35 }); he.hinh('sao4', 0xffffff, x, 1.1, z, 1.5, { song: 0.2 }); } keu('gio'); keu('nhay'); if (e.nguoi) { khung = Math.max(khung, 0.07); rung(4, 0.14); } },
  hienRa(e, u) { he.bui(e.x, e.z, 6, { co: 0.7, toa: 0.6, y: 0.5, mau: 0x4a3f70 }); he.no(u.x, 1, u.z, u.gt.mau, 1); he.bui(u.x, u.z, 5, { co: 0.6, toa: 0.6 }); keu('nhay'); },
  troi(e, u) { he.vong(u.x, u.z, 0.9, 0xb7e07a, { song: 0.6, r0: 1.8 }); he.nutSan(u.x, u.z, 1.4); keu('choang'); },
  mu(e, u) { gd.themSo(u.x, 2.3, u.z, 'MÙ', '#c9c2e8', 0.9); he.bui(u.x, u.z, 5, { co: 0.6, toa: 0.4, y: 1.4, mau: 0x3b2f5c }); },
  truot(e, u) { gd.themSo(u.x, 2.2, u.z, 'TRƯỢT', '#c9c2e8', 0.85); },
  moLai() {},
  vung(e, u) { if (e.pk) { he.no(u.x + Math.sin(u.g) * 1.2, 1, u.z + Math.cos(u.g) * 1.2, 0xffcf5a, 0.7 + e.pk * 0.25); } const w = e.dem ? [1.15, -1.1] : [-1.15, 1.1]; he.chem(u.x, u.z, u.g, u.cs.tam + 0.45, w[0], w[1], u.gt.mau, { nghieng: e.dem ? 0.22 : -0.22, y: 0.95 }); keu(VE[u.id].tieng?.vung || 'vungKiem'); },
  lao(e, u) { keu('huc'); he.bui(u.x, u.z, 7, { co: 0.6, hx: -Math.sin(e.huong) * 0.8, hz: -Math.cos(e.huong) * 0.8 }); he.vet(u.x, u.z, e.huong, Math.min(e.dai + 0.4, xaMep(tran.san, u.x, u.z, e.huong)), 1.05, u.gt.mau, { y: 0.6, song: 0.36 }); },
  laoTrung(e, u, d) { const p = giua(u, d, 0.6); if (e.day) { he.khienNo(p.x, p.z, e.huong, u.gt.mau); keu('hucTrung'); } else { he.chem(u.x, u.z, e.huong, 2.4, 1.3, -1.3, 0xffffff, { day: 0.7, song: 0.26, y: 1 }); keu('quet'); } he.no(p.x, 1.05, p.z, u.gt.mau, 1.4); khung = Math.max(khung, 0.06); rung(3, 0.1); },
  diaChan(e, u) { const s = Math.sin(e.huong), c = Math.cos(e.huong); keu('tuong'); rung(6, 0.22); rungMay(28); for (let i = 1; i <= 4; i++) { const k = i * 1.05; he.nutSan(u.x + s * k, u.z + c * k, 1.7); he.vun(u.x + s * k, 0.3, u.z + c * k, 6, [0x8d97a8, 0x5b6472, 0xffcf5a], { toa: 1.4, len: 4.5, co: 0.11, song: 0.7 }); he.bui(u.x + s * k, u.z + c * k, 3, { co: 0.55 }); } he.vet(u.x + s * 0.5, u.z + c * 0.5, e.huong, 4.2, 0.5, 0xffcf5a, { y: 0.12, song: 0.35 }); },
  hut(e, u) { keu('gio'); he.vong(u.x, u.z, 0.4, 0xb8ffc9, { song: 0.3, r0: 2.4 }); },
  muaBang(e) { he.vong(e.x, e.z, e.r, 0x9fe8ff, { song: 0.4 }); mua.push({ ...e, t: 0, nhip: 0 }); },
  hoi(e, u) { gd.themSo(u.x, hinh[e.u].m.cao, u.z, '+' + Math.round(e.v), 'hoi', 1.05); for (let i = 0; i < 5; i++) he.hinh('sao4', 0x7ff0a8, u.x + Math.random() - 0.5, 0.4 + Math.random(), u.z + Math.random() - 0.5, 0.5, { song: 0.5, no: 0.6 }); keu('hoi'); },
  khien(e, u) { keu('khienLen'); he.vong(u.x, u.z, 1.2, 0x9fd4ff, { song: 0.3 }); },
  voKhien(e, u) { keu('vo'); he.vun(u.x, 1, u.z, 12, [0xffffff, 0x9fd4ff], { toa: 2.6, len: 3, co: 0.08, song: 0.5 }); },
  mienST(e, u) { gd.themSo(u.x, 2.2, u.z, 'MIỄN', '#ffcf5a', 0.85); keu('chanKhien'); },
  chanChieu(e, u) { if (u.chuChan === tran.t) return; u.chuChan = tran.t; gd.themSo(u.x, 2.3, u.z, 'CHẶN CHIÊU', '#d9b8ff', 0.9); he.vong(u.x, u.z, 1.4, 0xb58cff, { song: 0.35 }); keu('chanKhien'); },
  yChi(e, u) { gd.chuTo(u.x, 2.9, u.z, 'BẤT DIỆT!', '#ffcf5a', 0.9); keu('batTu'); he.no(u.x, 1, u.z, 0xffcf5a, 2); rung(5, 0.2); },
  lenh(e, u) { const p = lenhCua(u.id, e.lenh); gd.themSo(u.x, 2.5, u.z, (e.tat ? 'Mở chiêu cuối' : p.ten).toUpperCase(), '#ffcf5a', 0.95); keu('lenh'); },
  luot(e, u) { hinh[u.ben].luotMuot(e.x, e.z, e.x1, e.z1, 0.1); const g = Math.atan2(e.x1 - e.x, e.z1 - e.z), l = Math.hypot(e.x1 - e.x, e.z1 - e.z), m = e.xuyen ? 0xffe08a : u.gt.mau; if (l > 0.2) he.vet(e.x, e.z, g, l, 0.8, m, { y: 0.9, song: 0.32 }); he.bui(e.x, e.z, 5, { co: 0.5 }); he.no(e.x1, 1, e.z1, m, 1.1); keu('nhay'); },
  dungDo(e, u, d) {                                                                  // hình riêng của từng phép và trang bị
    gd.themSo(u.x, 2.5, u.z, u[e.loai].ten.toUpperCase(), '#ffffff', 0.8); const X = Math.sin(e.huong), Z = Math.cos(e.huong);
    ({ neo() { he.nutSan(u.x, u.z, 1.8); he.vong(u.x, u.z, 1.1, 0x8fb4ff, { song: 0.5 }); keu('daRoi'); }, thieuDot() { he.vet(u.x, u.z, goc2(u, d), Math.hypot(d.x - u.x, d.z - u.z), 0.35, 0xff7a3a, { y: 1.1, song: 0.3 }); keu('lua'); }, kietSuc() { he.vet(u.x, u.z, goc2(u, d), Math.hypot(d.x - u.x, d.z - u.z), 0.3, 0xc06ad6, { y: 1.1, song: 0.3 }); he.vong(d.x, d.z, 1.1, 0xc06ad6, { song: 0.5 }); keu('saoRoi'); },
      thanhTay() { he.vong(u.x, u.z, 1.5, 0xffffff, { song: 0.4 }); keu('tapTrung'); }, khanThuyNgan() { he.vong(u.x, u.z, 1.5, 0xffffff, { song: 0.4 }); keu('tapTrung'); }, xungLuc() { he.vong(u.x, u.z, 3.4, 0xffffff, { song: 0.4 }); he.vong(u.x, u.z, 3, 0x8fb4ff, { song: 0.5 }); he.bui(u.x, u.z, 9, { co: 0.7, toa: 2.4 }); rung(5, 0.18); keu('hucTrung'); },
      dongHoCat() { he.no(u.x, 1, u.z, 0xffcf5a, 1.8); keu('goKhien'); }, guomTanBao() { he.chem(d.x, d.z, e.huong, 1.6, 1.2, -1.2, 0xff4d6a, { day: 0.8, song: 0.32, y: 1 }); keu('quet'); }, riuLoc() { he.chem(u.x, u.z, u.g, 2.7, 2.6, -3.68, 0xffa04d, { day: 0.8, y: 0.9, song: 0.36 }); keu('xoay'); },
      daiTenLua() { for (let i = -2; i <= 2; i++) he.vet(u.x, u.z, e.huong + i * 0.22, 3, 0.3, 0xff7a3a, { y: 1, song: 0.34 }); keu('banManh'); }, gangTu() { he.vet(d.x, d.z, goc2(d, u), Math.hypot(d.x - u.x, d.z - u.z), 0.45, 0xc7a2ff, { y: 1, song: 0.4 }); keu('gio'); },
      tuVaDanLoi() { for (const [r, c, s] of [[6, 0xffd98a, 0.6], [4, 0xffffff, 0.45], [2, 0xffd98a, 0.35]]) he.vong(u.x, u.z, r, c, { song: s }); for (const b of [u, ...tran.bans(u)]) if (b.mau > 0 && Math.hypot(b.x - u.x, b.z - u.z) <= 6) he.vet(b.x, b.z, b.g, 1.6, 0.5, 0xffe9b8, { y: 0.4, song: 0.5 }); keu('chuong'); keu('gio'); } })[e.id]?.();
  },
  huy(e, u) { gd.themSo(u.x, 2.3, u.z, 'HỦY', '#ffffff', 0.8); },
  chieu(e, u, d) { if (cham.lenh?.k === e.ten && u.ben === nguoi) cham.lenh = null; if (cho && u.ben === nguoi && cho.k === e.ten) cho = null; const K = (e.lai ? u.gay?.c : u.gt.chieu[e.ten])?.kieu; VE[u.id].chieu?.[K]?.(e, u, d, C); if (e.ten === 's4' && !e.lai && K !== 'battu' && K !== 'thantien') { gd.themSo(u.x, 2.4, u.z, u.gt.chieu.s4.ten.toUpperCase(), u.gt.mauChu || '#ffe08a', 1.05); he.vong(u.x, u.z, 1.7, u.gt.mau, { song: 0.55 }); keu('tuThan'); } if (K === 'khien') { keu('gioKhien'); he.bui(u.x, u.z, 4, { co: 0.4 }); he.vong(u.x, u.z, 1.3, u.gt.mau); } if (K === 'keo') keu('keoDay'); if (K === 'battu') { keu('goKhien'); gd.themSo(u.x, 2.3, u.z, u.gt.chieu.s4.ten.toUpperCase(), '#ffcf5a', 1); } if (K === 'thantien') { keu('tuThan'); gd.themSo(u.x, 2.3, u.z, u.gt.chieu.s4.ten.toUpperCase(), '#ffe08a', 1); he.vong(u.x, u.z, 1.6, 0xffe08a, { song: 0.6 }); } },
  quet(e, u) { const c = u.gt.chieu.s1, a = c.goc * Math.PI / 360; keu('quet'); he.chem(u.x, u.z, e.huong, c.tam + 0.45, a, -a, u.gt.mau, { day: 1.15, song: 0.3, y: 0.85, nghieng: 0.1 }); he.chem(u.x, u.z, e.huong, c.tam * 0.72, a * 0.8, -a * 0.9, 0xffffff, { day: 0.35, song: 0.22, y: 0.95, nghieng: 0.1 }); he.bui(u.x + Math.sin(e.huong) * 1.6, u.z + Math.cos(e.huong) * 1.6, 4, { co: 0.4, toa: 1.2 }); },
  dam(e, u) { const c = u.gt.chieu.s2, s = Math.sin(e.huong), n = Math.cos(e.huong), m = new THREE.Color(u.gt.mau).lerp(new THREE.Color(0xff3b3b), Math.min(1, e.thap * 1.1)).getHex(), l = Math.min(c.dai, xaMep(tran.san, u.x, u.z, e.huong)); keu('dam'); he.hinh('sao4', 0xffffff, u.x + s * 0.8, 1, u.z + n * 0.8, 1.3, { song: 0.14 }); he.vet(u.x + s * 0.4, u.z + n * 0.4, e.huong, l, 0.62, m, { y: 0.95, song: 0.3 }); he.vet(u.x + s * 0.4, u.z + n * 0.4, e.huong, l * 0.8, 0.22, 0xffffff, { y: 1, song: 0.22 }); he.bui(u.x - s * 0.3, u.z - n * 0.3, 5, { co: 0.45, hx: -s, hz: -n }); },
  xoay(e, u) { const r = u.gt.chieu.p.tam + 0.45; keu('xoay'); for (const [q, y, m] of [[1, 0.8, u.gt.mau], [0.7, 1.15, 0xffffff]]) he.chem(u.x, u.z, u.g, r * q, 2.6, -3.68, m, { day: q === 1 ? 0.85 : 0.3, y, song: 0.36 }); he.bui(u.x, u.z, 8, { co: 0.5, toa: r }); he.vong(u.x, u.z, r, 0xdfe8f5, { song: 0.32 }); },
  batTu(e, u) { keu('batTu'); rung(5, 0.25); rungMay(30); he.nutSan(u.x, u.z, 3.4); he.vong(u.x, u.z, 3, 0xffcf5a, { song: 0.5 }); he.no(u.x, 1.1, u.z, 0xffcf5a, 2.2); he.vun(u.x, 0.6, u.z, 14, [0xffcf5a, 0xfff3c9, 0xc98a1c], { toa: 3, len: 5, co: 0.09, song: 0.9 }); san.hoReo(1.4); u.dangBatTu = true; },
  nhay(e, u) { keu('nhay'); he.bui(u.x, u.z, 6, { co: 0.5, hx: Math.sin(e.huong) * 0.5, hz: Math.cos(e.huong) * 0.5 }); },
  saoNon(e, u) { const c = u.gt.chieu.s3; for (let i = -1; i <= 1; i++) { const g = e.huong + i * c.goc * Math.PI / 540, k = c.tam * (i ? 0.68 : 0.82), x = e.x + Math.sin(g) * k, z = e.z + Math.cos(g) * k; he.saoBang(u.x, 2.3, u.z, x, z, 0.13 + Math.abs(i) * 0.03, () => { he.no(x, 0.35, z, 0x9fe8ff, 0.9); he.vun(x, 0.3, z, 6, [0xbff2ff, 0xffffff, 0xffe08a], { toa: 2, len: 3, co: 0.08, song: 0.5 }); he.vong(x, z, 1, 0x9fe8ff, { song: 0.35 }); }); } keu('saoRoi'); const v = he.vungBao({ kieu: 1, dai: c.tam + 0.3, goc: c.goc, mau: u.ben ? DICH : BAN }); v.dat(e.x, e.z, e.huong, 1); v.tat(); },
  dapDat(e, u) { keu('dapDat'); he.bui(u.x, u.z, 4, { co: 0.4 }); },
  cham(e, u) { he.bang(u.x, u.z); },
  tapTrung(e, u) { keu('tapTrung'); he.hinh('sao4', 0xffe08a, u.x, 1.5, u.z, 1.2, { song: 0.4, no: 0.6 }); },
  vongLua() { keu('lua'); rung(5, 0.4); rungMay(40); gd.chuTo(cam.x, 1, cam.z, 'VÒNG LỬA!', '#ff8a2b', 0.9); san.hoReo(1.2); },
  daBao(e) { da.bao(e.id, e.x, e.z, e.r, e.giay, e.loai); },
  songBao(e) { keu('gio'); gd.chuTo(-e.chieu * tran.bien.w * 0.5, 1, e.z, 'SÓNG!', '#8fd8ff', 0.8); },
  songToi() { keu('song'); rung(3, 0.5); },
  daRoi(e) {
    if (e.loai === 'set') { da.roi(e.id); keu('set'); rung(4, 0.16); let x = e.x + 0.8, y = 9; for (let i = 0; i < 6; i++) { const X = i === 5 ? e.x : e.x + (Math.random() - 0.5) * 1.6, Y = 9 - (i + 1) * 1.5; he.tiaSet(x, y, X, Y, e.z, i); x = X; y = Y; } he.no(e.x, 0.6, e.z, 0xd9c2ff, 2); he.vong(e.x, e.z, 1.7, 0xc9a2ff, { song: 0.35 }); he.vun(e.x, 0.3, e.z, 8, [0xffffff, 0xd9c2ff], { toa: 2.6, len: 4, co: 0.07, song: 0.5 }); return; }
    if (e.loai === 'dungNham') { da.roi(e.id); keu('chay'); keu('daRoi'); rung(3, 0.14); for (let i = 0; i < 3; i++) he.hinh('sao4', [0xffe08a, 0xff9a3d, 0xff5a2a][i], e.x, 0.5 + i * 0.7, e.z, 2.2 - i * 0.4, { song: 0.4, no: 1 }); he.vong(e.x, e.z, 1.8, 0xff7a3a, { song: 0.4 }); he.vun(e.x, 0.3, e.z, 16, [0xffe08a, 0xff9a3d, 0xff5a2a, 0x3f3440], { toa: 2.2, len: 8, co: 0.14, song: 1 }); return; }
 da.roi(e.id); keu('daRoi'); rung(3, 0.14); he.nutSan(e.x, e.z, 2.6); he.vun(e.x, 0.4, e.z, 14, [0x8d97a8, 0x5b6472, 0x3d4452], { toa: 3, len: 5, co: 0.15, song: 0.8 }); he.bui(e.x, e.z, 8, { co: 0.75, toa: 1.5, mau: 0xb4bccb }); },
  huc(e, u) { keu('huc'); he.bui(u.x - Math.sin(e.huong) * 0.4, u.z - Math.cos(e.huong) * 0.4, 7, { co: 0.6, hx: -Math.sin(e.huong) * 0.8, hz: -Math.cos(e.huong) * 0.8 }); he.vet(u.x, u.z, e.huong, 2.7, 1.1, u.gt.mau, { y: 0.55, song: 0.32 }); },
  hucTrung(e, u, d) { const p = giua(u, d, 0.6); he.khienNo(p.x, p.z, e.huong, u.gt.mau); he.no(p.x, 1.05, p.z, u.gt.mau, 1.5); he.vun(p.x, 1, p.z, 8, [0xffffff, 0x5aa9ff, 0xffcf5a], { hx: Math.sin(e.huong) * 4, hz: Math.cos(e.huong) * 4, co: 0.07, song: 0.45 }); keu('hucTrung'); khung = Math.max(khung, 0.06); rung(3, 0.1); },
  tichDay(e, u) { const s = Math.sin(u.g), c = Math.cos(u.g); he.hinh('sao4', 0xffe08a, u.x + s * 0.75, 1.15, u.z + c * 0.75, 1.5, { song: 0.28, quay: 0.4 }); he.vong(u.x, u.z, 1.2, 0xffe08a, { song: 0.3 }); keu('tichDay'); },
  non(e, u) { const C = u.gt.chieu.p; for (let i = -2; i <= 2; i++) he.vet(u.x + Math.sin(e.huong) * 0.5, u.z + Math.cos(e.huong) * 0.5, e.huong + i * C.goc * Math.PI / 180 / 4.6, C.tam - 0.4, i ? 0.3 : 0.44, i % 2 ? 0xffe08a : u.gt.mau, { y: 0.95, song: 0.26 }); const v = he.vungBao({ kieu: 1, dai: C.tam, goc: C.goc, mau: u.ben ? DICH : BAN }); v.dat(u.x, u.z, e.huong, 1); v.tat(); he.bui(u.x + Math.sin(e.huong), u.z + Math.cos(e.huong), 5, { hx: Math.sin(e.huong) * 1.6, hz: Math.cos(e.huong) * 1.6, co: 0.45 }); keu('gio'); },
  ban(e, u) { const hp = e.hinh || (e.loai === 'thuong' && VE[u.id].dan); if (hp && DAN[hp]) { const p = tran.dan.find(q => q.id === e.id) || {}; he.taoTenRieng(e.id, DAN[hp](C, u, p, e)); keu(DAN[hp].tieng || 'bungDay'); return; } const K = u.gt.chieu[e.loai]?.kieu; he.taoTen(e.id, K || 'thuong', e.tapTrung ? 0xffe08a : u.gt.mau, e.day || e.tapTrung); if (K === 'thantien') { keu('banThan'); rung(6, 0.2); rungMay(30); he.no(u.x + Math.sin(e.huong), 1.05, u.z + Math.cos(e.huong), 0xffe08a, 1.8); he.vong(u.x, u.z, 2.4, 0x9cf0b4, { song: 0.4 }); he.bui(u.x, u.z, 7, { co: 0.6, hx: -Math.sin(e.huong), hz: -Math.cos(e.huong) }); san.hoReo(1.4); } else if (K === 'keo') { keu('banManh'); he.vong(u.x + Math.sin(e.huong) * 0.6, u.z + Math.cos(e.huong) * 0.6, 1, 0xffffff, { song: 0.22 }); he.bui(u.x, u.z, 3, { co: 0.4 }); } else keu('bungDay'); },
  hetTen(e) { he.xoaTen(e.id); },
  tenCam(e, u) { if (u === undefined && he.ten.get(e.id)?.rieng) return; he.vun(e.x, 1.05, e.z, 5, [0x8d97a8, 0xffe08a], { hx: -Math.sin(e.huong) * 2, hz: -Math.cos(e.huong) * 2, toa: 1.6, len: 2.5, co: 0.06, song: 0.4 }); he.hinh('tia', 0xffffff, e.x, 1.05, e.z, 0.6, { song: 0.1 }); keu('tenCam'); },
  trung(e, u, d) {                                                                   // u: người trúng, d: người đánh
    if (e.chieu === 'lua') { u.gopLua = (u.gopLua || 0) + e.st; he.hinh('sao4', 0xff8a2b, u.x, 0.6, u.z, 0.8, { song: 0.2 }); if ((u.demLua = (u.demLua || 0) + 1) % 3 === 0) { gd.themSo(u.x, hinh[e.u].m.cao, u.z, String(Math.round(u.gopLua)), '#ff8a2b', 0.9); u.gopLua = 0; keu('chay'); } return; }
    if (e.vo) { gd.themSo(u.x, hinh[e.u].m.cao - 0.1, u.z, String(Math.max(1, Math.round(e.st))), '#c3cedb', 1); he.vun(u.x, 1.1, u.z, 5, [0xffe08a, 0xffffff, 0xffb030], { toa: 2.4, len: 3, co: 0.05, song: 0.4 }); hinh[e.u].chop = tuyChon.chop ? 0.7 : 0.25; hinh[e.u].hh.giat = 0.35; keu('chanKhien'); return; }
    if (e.khoa) { he.vun(u.x, 1, u.z, 6, [0xffcf5a, 0xfff3c9], { toa: 2, len: 3, co: 0.07, song: 0.5 }); }
    if (e.chieu === 'donPhep') { gd.themSo(u.x + 0.45, hinh[e.u].m.cao - 0.3, u.z, String(Math.max(1, Math.round(e.st))), '#d3a8ff', 0.95); return; }
    if (e.chieu === 'dot' || e.chieu === 'mon' || e.chieu === 'chia') { gd.themSo(u.x + 0.4, hinh[e.u].m.cao - 0.45, u.z, String(Math.max(1, Math.round(e.st))), e.loai, 0.75); if (e.chieu === 'dot') he.hinh('sao4', 0xff8a2b, u.x, 0.8, u.z, 0.7, { song: 0.2 }); return; }
    if (['set', 'dungNham', 'song', 'vo'].includes(e.chieu)) { gd.themSo(u.x, hinh[e.u].m.cao - 0.1, u.z, String(Math.round(e.st)), e.loai, 1.2); hinh[e.u].dau = 0.3; hinh[e.u].chop = tuyChon.chop ? 1 : 0.35; return; }
    const K = d.gt.chieu[e.chieu]?.kieu;
    const h = hinh[e.u], g = e.huong ?? 0, x = u.x - Math.sin(g) * 0.35, z = u.z - Math.cos(g) * 0.35; const to = e.chieu !== 'danh';
    gd.themSo(u.x, h.m.cao - 0.1, u.z, Math.max(1, Math.round(e.st)) + (e.chi ? '!' : ''), e.chi ? '#ffe14d' : e.loai, e.chi ? 1.6 : to ? 1.35 : 1); if (e.chi) khung = Math.max(khung, 0.06);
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
  chanDay(e, u) { gd.themSo(u.x, 2.3, u.z, 'KHÔNG ĐẨY ĐƯỢC', '#bfe0ff', 0.8); he.loeKhien(); },
  guc(e, u) { if (e.con) { keu('guc'); khung = 0.05; rung(8, 0.25); if (e.u === nguoi) { cham.buong(); rungMay(60); } if (!u.rot) { he.no(u.x, 1, u.z, 0xffffff, 1.8); he.bui(u.x, u.z, 7, { co: 0.6, toa: 1.2 }); gd.chuTo(u.x, 2.9, u.z, e.u === nguoi ? 'BẠN ĐÃ GỤC!' : 'HẠ GỤC!', '#ffcf5a', 0.8); } san.hoReo(1.2); return; } if (u.rot) { keu('guc'); san.hoReo(2.2); return; } khung = 0.12; rung(10, 0.35); quayCham = 1.1; cham.buong(); rungMay(60); he.no(u.x, 1, u.z, 0xffffff, 2.2); he.bui(u.x, u.z, 9, { co: 0.7, toa: 1.4 }); gd.chuTo(u.x, 2.9, u.z, 'HẠ GỤC!', '#ffcf5a', 1.1); keu('guc'); san.hoReo(2.2); },
};
function vetTruot(u, e) { for (const s of [-0.18, 0.18]) { const g = new THREE.PlaneGeometry(0.13, 1); g.userData.rieng = true; g.translate(0, 0.5, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x23263a, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })), x0 = u.x, z0 = u.z, c = Math.cos(e.huong), n = Math.sin(e.huong); m.rotation.set(-Math.PI / 2, 0, e.huong + Math.PI); m.position.set(x0 + c * s, 0.02, z0 - n * s); let dai = 0; he.them(m, 1, p => { dai = Math.max(dai, Math.min(e.q, Math.hypot(u.x - x0, u.z - z0) * (p < 0.4 ? 1 : 0))); m.scale.y = Math.max(0.01, dai); m.material.opacity = 0.5 * Math.min(1, (1 - p) * 2); }).o.renderOrder = 1; } }
Object.assign(XL, XL_SUNG, XL_DOI, XL_DIA, XL_DO); for (const id in VE) Object.assign(XL, VE[id].xl);                                   // tên sự kiện riêng của mỗi tướng không trùng nhau
function xuLy() { for (const e of tran.suKien) { const u = tran.tuong[e.u]; XL[e.k]?.(e, u, !u ? u : !tran.doi2 ? tran.dich(u) : e.tu >= 0 && e.tu !== null && typeof e.tu === 'number' ? tran.tuong[e.tu] : u.trungT === e.t ? tran.tuong[u.trungD] : tran.dich(u), C); } tran.suKien = []; }

function hienKet() {
  if (solo?.voDai) return ketVoDai();
  el('lenh').hidden = true; const hiepNay = solo?.hiep; if (solo) { lichSu.push({ hiep: solo.hiep + 1, w: tran.xong.thang, t: tran.t }); solo.ketHiep(tran); gd.goc.querySelectorAll('.tiso span').forEach((e, b) => [...e.children].forEach((i, k) => i.classList.toggle('co', k < solo.thang[b]))); }
  const w = tran.xong.thang, u = w === null ? null : tran.tuong[w], k = el('ket'); if (u) hinh[w].thang = true; keu('thang');
  k.querySelector('h2').textContent = w === null ? 'Hai bên cùng gục' : solo && !solo.xong ? `Hiệp ${hiepNay + 1}: ${w === 0 ? 'bạn thắng' : 'bạn thua'}` : solo ? `${w === 0 ? 'Bạn thắng' : 'Bạn thua'} trận ${solo.thang.join(' – ')}` : nguoi === null ? `${u.gt.ten} thắng` : w === nguoi ? 'Bạn thắng!' : 'Bạn thua'; el('klai').textContent = !solo ? 'Đánh lại' : solo.xong ? 'Trận mới' : w === null ? `Đánh lại hiệp ${solo.hiep + 1}` : `Chuẩn bị hiệp ${solo.hiep + 1}`; const s = Math.floor(tran.t);
  k.querySelector('table').innerHTML = `<tr><th></th>${tran.tuong.map(x => `<th>${x.gt.ten}</th>`).join('')}</tr>` + [['Sát thương gây ra', tran.tuong.map(x => Math.round(x.gayRa))], ['Lần đẩy lùi', tk.day], ['Đập địch vào tường', tk.tuong], ['Máu còn lại', tran.tuong.map(x => Math.max(0, Math.ceil(x.mau)))]].map(([a, b]) => `<tr><td>${a}</td>${b.map(v => `<td>${v}</td>`).join('')}</tr>`).join('') + `<tr><td>Thời gian</td><td colspan="2">${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</td></tr>`;
  setTimeout(() => { if (tran.xong && el('menu').hidden) k.hidden = false; }, 900);
}

/** Hết một vòng Võ Đài: chạy nốt trận bên kia, trừ máu đội, hiện bảng xếp hạng */
function ketVoDai() {
  el('lenh').hidden = true; const VO = solo, c = VO.tranToi, vong = VO.vong + 1, hp0 = VO.doi.map(d => d.hp), w = tran.xong.thang; VO.ghi(c, tran); if (phu) { chayPhu(1e9); VO.ghi(phu.c, phu.tran); }
  const cap2 = VO.cap2, het = VO.ketVong(); tran.tuong.forEach((u, i) => { if (w !== null && u.phe === w && u.mau > 0) hinh[i].thang = true; }); keu('thang'); phu = null;
  const k = el('ket'); veKetVong(k, { VO, tran, tk, w, vong, hp0, cap2, het, anh: chanDung }); el('klai').textContent = het ? 'Võ Đài mới' : `Chuẩn bị vòng ${VO.vong + 1}`; k.querySelector('.hop').classList.add('vd');
  setTimeout(() => { if (tran.xong && el('menu').hidden) k.hidden = false; }, 900);
}
/** Chạy trận ngầm trong tối đa ms mili giây */
function chayPhu(ms) { const T = phu?.tran; if (!T) return; const h = performance.now() + ms; while (!T.xong && performance.now() < h) for (let i = 0; i < 8 && !T.xong; i++) { T.buoc(); T.suKien.length = 0; } }

// ---------- vòng lặp ----------
let truoc = performance.now(), fps = 60;
function buocHinh(dtThat) {
  let dt = dung ? 0 : dtThat * tocDo; if (tran?.doi2 && !tran.xong) quayCham = 0; if (quayCham > 0) { quayCham -= dtThat; dt *= 0.3; }
  if (toiT > 0 || toiMuc > 0.01) { toiT -= dtThat; toiMuc += ((toiT > 0 ? 1 : 0) - toiMuc) * (1 - Math.exp(-9 * dtThat)); denTroi.intensity = 2 - 1.35 * toiMuc; nang.intensity = 3.3 - 2.3 * toiMuc; }
  let dtTuong = dt; if (khung > 0) { khung -= tran?.doi2 ? dt * 2 : dt; dtTuong = 0; } if (phu && !dung) chayPhu(2.5);
  if (tran) {
    if (!tran.xong) { tich += dtTuong; while (tich >= DT && !tran.xong) { tich -= DT; tran.buoc(); xuLy(); if (khung > 0) { tich = Math.min(tich, DT * 0.99); break; } } if (tran.xong) { tich = 0; for (const u of tran.tuong) { u.x0 = u.x; u.z0 = u.z; u.g0 = u.g; u.vx = u.vz = 0; u.khien = []; } } }
    else { ketThuc += dt; if (ketThuc > 0.75 && ketThuc - dt <= 0.75) hienKet(); }
    const a = tran.xong ? 1 : tich / DT;
    tran.tuong.forEach((u, i) => hinh[i].capNhat(tran, u, a, dtTuong));
    for (const p of tran.dan) he.datTen(p, p.x0 + (p.x - p.x0) * a, p.z0 + (p.z - p.z0) * a);
    for (const o of vatHinh.values()) { const v = o.v; o.g.position.set(v.x0 + (v.x - v.x0) * a, o.g.position.y, v.z0 + (v.z - v.z0) * a); o.cap?.(dtTuong, v, a); }
    const v = tran.tuong.findIndex(u => u.gay?.c?.kieu === 'khien' && u.gay.pha === 'gio'); he.datKhien(...(v >= 0 ? [hinh[v].x, hinh[v].z, hinh[v].g, true] : [undefined, 0, 0, false]), dt);
    // giữ nút chiêu: hiện trước vùng trúng theo hướng đang xoay
    const x = dungCham && nguoi !== null && !tran.xong && !dung ? cham.xem(tran, tran.tuong[nguoi]) : null;
    if (xemTruoc && xemTruoc.k !== x?.k) { xemTruoc.tat(); xemTruoc = null; }
    if (x) { const HV = hinhVung(x.c, 0.5), L = HV.lech ? x.xa : 0; xemTruoc ??= Object.assign(he.vungBao({ ...HV, mau: BAN }), { k: x.k }); xemTruoc.dat(hinh[nguoi].x + Math.sin(x.huong) * L, hinh[nguoi].z + Math.cos(x.huong) * L, x.huong, 1, HV.kieu === 2 ? HV.dai : Math.min(HV.dai, xaMep(tran.san, hinh[nguoi].x, hinh[nguoi].z, x.huong))); }
    if (dtTuong) capMua(dtTuong); if (hlv !== null || lenhVD()) capLenh(); lua.dat(tran.lua, tran.t); dv.capNhat(tran, hinh, dtTuong); gap.cap(dtTuong, C); dhv.capNhat(tran, hinh, dtTuong); da.capNhat(dtTuong); song.capNhat(tran, dtTuong); for (const u of tran.tuong) if (u.dangBatTu && u.khoaMau <= 0) { u.dangBatTu = false; keu('vo'); he.vun(u.x, 1.6, u.z, 20, [0xffcf5a, 0xfff3c9, 0xc98a1c], { toa: 2.6, len: 4, co: 0.09, song: 0.9 }); }   // bóng kỵ sĩ vỡ thành tro vàng
    veDem(dt); san.capNhat(dt, performance.now() / 1000, hinh, tran, thayTrongBui); he.capNhat(dt); capNhatCam(dung ? 0 : dtThat); gd.capNhat(tran, hinh, chieu, dt, nguoi !== null ? cham.o : []);
  }
}
/** Người xem có đang thấy tướng u không, để bụi rậm biết lúc nào nên mờ đi */
const thayTrongBui = u => (nguoi ?? hlv) === null || nguoi === null || u.phe === 0 || tran.dichs(u).some(q => tran.thay(q, u));
function vong(t) { requestAnimationFrame(vong); if (!document.hidden) cb.tick(Math.min(0.5, (t - truoc) / 1000)); const that = (t - truoc) / 1000, d = Math.min(0.05, that); truoc = t; if (d <= 0 || window.__thu.tay) return; fps += (1 / d - fps) * 0.05; tuHa(Math.min(1, that)); buocHinh(d); may.render(canh, mat); }

// ---------- nút bấm ----------
for (const nh of document.querySelectorAll('[data-chon]')) nh.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; keu('bam'); chon[nh.dataset.chon] = isNaN(b.value) ? b.value : +b.value; for (const x of nh.children) x.setAttribute('aria-pressed', x === b); veHD(); });
let oDang = 'tuong', vdCu = false, locVai = '';
const HLV = 'Tướng tự đánh. Bạn mua đồ, chọn nhánh và lối đánh giữa các hiệp, rồi ra <b>mệnh lệnh</b> trong trận: bấm nút dưới màn hình hoặc phím <b>1 2 3</b>.';
const HVD = { hlv: 'Bốn đội, mỗi đội hai tướng, 100 máu đội. Bạn mua đồ, chọn Lõi và ra lệnh cho <b>cả hai tướng</b>: phím <b>Tab</b> hoặc bấm ảnh để đổi tướng, <b>1 2 3</b> ra lệnh.', tay: 'Bốn đội, mỗi đội hai tướng. Bạn tự đánh <b>tướng thứ nhất</b>, máy đánh giúp đồng đội. Đứng trong vòng hồn 3 giây để cứu bạn.' };
const HDP = { xem: 'Hai máy tự đánh nhau, bạn chỉ xem.' };
/** Dòng hướng dẫn phím hoặc cách chạm, ghép từ bộ chiêu của tướng */
const huongDan = t => dungCham ? `Kéo bên <b>trái</b> để chạy, giữ <b>nút lớn</b> để đánh. Giữ một <b>nút chiêu</b> rồi <b>kéo để xoay hướng</b>, thả ra để dùng, kéo vào <b>✕</b> để hủy. Chạm nhanh thì tự ngắm.${Object.values(t.chieu).some(c => c.giu) ? ` ${Object.values(t.chieu).filter(c => c.giu).map(c => `<b>${c.ten}</b>`).join(', ')}: ${Object.values(t.chieu).find(c => c.haiKieu)?.haiKieu || 'giữ để tích, thả để tung'}.` : ''}`
  : `<b>WASD</b> chạy · <b>chuột trái</b> đánh · ${Object.entries(t.chieu).map(([k, c]) => `${c.giu && !c.haiKieu ? 'giữ rồi thả ' : ''}<b>${k === 'p' ? 'Shift</b> hoặc <b>chuột phải' : c.phim}</b> ${c.ten}${c.haiKieu ? ` (${c.haiKieu})` : ''}`).join(' · ')}`;
const THEM = () => dungCham ? ' Hai nút có hình là <b>phép bổ trợ</b> và <b>trang bị</b>, chạm là dùng, bay theo hướng cần chạy.' : ' · <b>Space</b> phép bổ trợ · <b>1</b> trang bị';
function veHD() {
  const thu = chon.che === 'thu', VO = chon.che === 'vodai'; el('hangvd').hidden = !VO; for (const b of document.querySelectorAll('.chivd')) b.hidden = !VO; if (!VO) for (const k of ['san', 'cam']) if (SAN[chon[k]]?.voDai) { chon[k] = k === 'san' ? 'ngau' : ''; for (const b of document.querySelector(`[data-chon="${k}"]`).children) b.setAttribute('aria-pressed', b.value === chon[k]); }
  if (VO !== vdCu) { vdCu = VO; if (oDang !== 'tuong') oDang = VO ? 'ban' : 'dich'; veTuong(); }
  el('hangai').hidden = el('hangcap').hidden = !thu; el('hangcam').hidden = chon.san !== 'ngau'; el('hangdoi').hidden = !thu || chon.ai === 'xem'; el('hangkho').hidden = thu && chon.ai !== 'xem' && chon.doi === 'yen';
  el('phimtat').innerHTML = VO ? HVD[chon.vd] + (chon.vd === 'tay' ? '<br>' + huongDan(TUONG[chon.tuong]) + THEM() : '') : chon.che === 'solo' ? HLV : thu && chon.ai === 'xem' ? HDP.xem : huongDan(TUONG[chon.tuong]) + (thu ? '' : THEM());
}
/** Điện thoại: toàn màn hình và khóa ngang, máy nào không cho thì thôi */
async function vaoToanManHinh() { if (!dungCham || document.fullscreenElement) return; try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* iPhone không hỗ trợ */ } }
const bam = (id, f) => el(id).addEventListener('click', e => { moAm(); keu('bam'); f(e.currentTarget); e.currentTarget.blur(); });
bam('vao', () => { vaoToanManHinh(); vaoTran(); }); bam('ndung', () => datDung(!dung)); bam('ntiep', () => datDung(false)); bam('nlai', batDau); bam('klai', () => !solo || solo.xong ? vaoTran() : chuanBi()); bam('dlai', batDau); bam('kmenu', veMenu); bam('nmenu', veMenu); bam('dmenu', veMenu);
for (const n of ['ntoc', 'dtoc']) bam(n, () => { tocDo = { 1: 2, 2: 0.5, 0.5: 1 }[tocDo]; for (const k of ['ntoc', 'dtoc']) el(k).textContent = 'Tốc độ ' + String(tocDo).replace('.', ',') + '×'; });
for (const i of document.querySelectorAll('[data-tuy]')) { const k = i.dataset.tuy; const doc = () => k === 'am' ? amThanh.bat = i.checked : tuyChon[k] = i.checked; try { const v = localStorage.getItem('ab_' + k); if (v !== null) i.checked = v === '1'; } catch { /* không lưu được thì thôi */ } doc(); i.addEventListener('change', () => { doc(); try { localStorage.setItem('ab_' + k, i.checked ? '1' : '0'); } catch { /* như trên */ } }); }

{ const o = el('gocnhin'); try { const v = localStorage.getItem('ab_goc'); if (KHUNG[v]) o.value = v; } catch { /* như trên */ } tuyChon.goc = o.value; o.addEventListener('change', () => { tuyChon.goc = o.value; try { localStorage.setItem('ab_goc', o.value); } catch { /* như trên */ } }); }

function veAnh(id) { document.querySelectorAll(`[data-anh="${id}"]`).forEach(c => { c.width = c.height = CO; c.getContext('2d').drawImage(chanDung[id][0], 0, 0); }); }
// chọn tướng: bấm ô của bạn hoặc ô đối thủ rồi chọn trong lưới chung, có lọc theo vai trò
const coHinh = Object.keys(TUONG).filter(k => VE[k]);
el('luoitu').innerHTML = `<button value="ngau"><em>🎲</em>Bất kỳ</button>` + coHinh.map(id => `<button value="${id}"><canvas data-anh="${id}"></canvas>${TUONG[id].ten}</button>`).join('');
el('locvai').innerHTML = [['', 'Tất cả'], ...Object.values(VAI).map(v => [v.ten, v.ten]).filter(([v]) => coHinh.some(id => TUONG[id].vai === v))].map(([v, t]) => `<button value="${v}">${t} <small>${v ? coHinh.filter(id => TUONG[id].vai === v).length : coHinh.length}</small></button>`).join('');
function veTuong() {
  const hai = vdCu ? 'ban' : 'dich'; el('odich').classList.toggle('dich', !vdCu); el('odich').classList.toggle('ban', vdCu); document.querySelector('.doidau>b').textContent = vdCu ? '+' : 'VS';
  for (const [o, k, nhan] of [['oban', 'tuong', vdCu ? 'Tướng thứ nhất' : 'Tướng của bạn'], ['odich', hai, vdCu ? 'Đồng đội' : 'Đối đầu']]) { const id = chon[k], t = TUONG[id], b = el(o); b.setAttribute('aria-pressed', oDang === k); b.innerHTML = `<small>${nhan}</small>${t ? `<canvas data-anh="${id}"></canvas><b>${t.ten}</b><i>${t.vai}</i>` : '<em>🎲</em><b>Bất kỳ</b><i>bốc ngẫu nhiên</i>'}`; if (chanDung[id]) veAnh(id); }
  for (const b of el('luoitu').children) { b.hidden = b.value === 'ngau' ? oDang === 'tuong' : !!locVai && TUONG[b.value].vai !== locVai; b.setAttribute('aria-pressed', b.value === chon[oDang]); b.classList.toggle('kia', b.value === chon[oDang === 'tuong' ? hai : 'tuong']); }
  for (const b of el('locvai').children) b.setAttribute('aria-pressed', b.value === locVai);
  const t = TUONG[chon[oDang]]; el('bochieu').innerHTML = t ? Object.values(t.chieu).map(c => `<span><em>${HINH[c.kieu] || ''}</em>${c.ten}</span>`).join('') : `<span>${vdCu ? 'Bốc một đồng đội bất kỳ.' : 'Mỗi trận gặp một tướng khác nhau.'}</span>`;
}
el('luoitu').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; keu('bam'); if (vdCu && b.value !== 'ngau') { const kia = oDang === 'tuong' ? 'ban' : 'tuong'; if (chon[kia] === b.value) chon[kia] = kia === 'ban' ? 'ngau' : chon.tuong; if (oDang === 'ban' && b.value === chon.tuong) return; }     // hai tướng trong đội không trùng nhau
  chon[oDang] = b.value; veTuong(); veHD(); });
el('locvai').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; keu('bam'); locVai = b.value; el('luoitu').scrollTop = 0; veTuong(); });
for (const o of ['oban', 'odich']) el(o).addEventListener('click', () => { keu('bam'); oDang = o === 'oban' ? 'tuong' : vdCu ? 'ban' : 'dich'; veTuong(); });
veTuong(); veHD(); if (CHAM) batCham();
/** Chân dung chụp dần từng tướng để mở game không bị khựng */
/** Ảnh chân dung chụp sẵn (tools/may/chandung.py) để menu hiện ngay; tướng chưa có trong ảnh thì chụp từ mẫu 3D như cũ */
async function napSan() {
  if (location.search.includes('chup')) return;
  try {
    const { ds, co, cot } = await (await fetch('anh/chandung.json')).json(), a = new Image(); a.src = 'anh/chandung.webp'; await a.decode();
    ds.forEach((id, i) => { if (chanDung[id] || !TUONG[id]) return; const v = document.createElement('canvas'); v.width = v.height = CO; v.getContext('2d').drawImage(a, i % cot * co, Math.floor(i / cot) * co, co, co, 0, 0, CO, CO); chanDung[id] = [v]; veAnh(id); });
  } catch { /* thiếu ảnh thì chụp từng tướng */ }
}
function chupDan() { const id = coHinh.find(k => !chanDung[k]); if (!id) return; if (!document.body.classList.contains('dau')) chupChanDung([id], false); setTimeout(chupDan, 30); }
doiCo(); addEventListener('resize', doiCo); batDau(); veMenu(); napSan().then(chupDan); el('lenh').hidden = true; requestAnimationFrame(vong);
// dùng khi kiểm thử: đẩy trận tới trước mà không cần chờ
window.__thu = { MON, chanDung, gan(i, d = 5, cao = 1.5, goc = null, nhin = 0.95) { const h = hinh[i], g = goc === null ? 0 : h.g + goc; mat.position.set(h.x + Math.sin(g) * d, cao + 0.7, h.z + Math.cos(g) * d); mat.lookAt(h.x, nhin, h.z); mat.updateMatrixWorld(); may.render(canh, mat); }, tay: false, chon, batDau, vaoTran, chuanBi, cb, he, may, VE, dat(a, b, them) { Object.assign(chon, { tuong: a, dich: b }, them); doiThu = b; }, get solo() { return solo; }, toi(giay, dk) { let i = 0; for (; i < giay * 60 && !dk?.(tran, tran.tuong); i++) buocHinh(1 / 60); may.render(canh, mat); return i / 60; }, get fps() { return fps; }, muc, cham, dem: () => may.info.render };
