// Bài thử của Đợt A: khóa mục tiêu, chiêu tự ngắm, phép có hướng, thanh trạng thái biết chiêu nào gây ra. Chạy riêng: ?phan=ngam
import { TranDau } from '../js/sim/sim.js';
import { DT, TUONG, LUAT } from '../js/sim/data.js'; import { SAN } from './san_cu.js';
import { kc, goc } from '../js/sim/toan.js';
import { PHEP } from '../js/sim/do.js';
import { nen, giai } from '../js/dongbo.js';
import * as NG from '../js/ngam.js';
import { SoNguon, SoTrangThai } from '../js/view/trangthai.js';
import { taoMay } from '../js/sim/ai.js';
const im = () => ({}), SD = { ...SAN.dau_truong_da, daLo: false, cot: [], tuong: [], phu: [], hai: null }, gan = (a, b, s = 0.02) => Math.abs(a - b) <= s;
const dung = (ids, cho, o = {}) => { const t = new TranDau({ ben: ids.map(id => ({ id, cap: 9, khongCan: true, nhanh: [], do: [], ...(o.ben || {}) })), dieuKhien: ids.map(() => im), hat: 5, san: SD, tinhDau: { trung: true } }); cho.forEach(([x, z], i) => { const u = t.tuong[i]; u.x = u.x0 = x; u.z = u.z0 = z; }); t.sanYen = true; t.tuong[0].nguoi = true; return t; };
const chay = (t, g) => { const s = []; for (let i = 0; i < g / DT - 1e-6 && !t.xong; i++) { t.suKien = []; t.buoc(); s.push(...t.suKien); } return s; };
export function thuNgam(bai) {
  const thu = f => { try { f(); } catch (e) { bai('Đợt A: lỗi khi chạy', false, e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')); } };
  thu(() => {                                                                      // khóa rồi thì chỉ đánh kẻ bị khóa, dù có người gần hơn
    const t = dung(['elara', 'valerius', 'valerius', 'borg'], [[0, 0], [2, -2], [-9, 5], [4.5, 1]]), [u, a, , b] = t.tuong; for (const d of [a, b]) d.mau = d.mauMax = 9e4;
    t.dieuKhien[0] = () => ({ khoaDich: 3, danh: true }); chay(t, 3); bai('Khóa mục tiêu: đánh thường chỉ trúng kẻ bị khóa', u.nhamKhoa?.d === 3 && a.mau === a.mauMax && b.mau < b.mauMax, `${Math.round(a.mauMax - a.mau)} ${Math.round(b.mauMax - b.mau)}`);
    t.dieuKhien[0] = () => ({ khoaDich: -1 }); chay(t, 0.1); bai('Khóa mục tiêu: bỏ khóa được', !u.nhamKhoa); t.dieuKhien[0] = () => ({ khoaDich: 2 }); chay(t, 0.1); bai('Khóa mục tiêu: không khóa được đồng đội', !u.nhamKhoa);
  });
  thu(() => {
    const ben = () => { const t = dung(['elara', 'valerius'], [[0, 0], [5, 0]]); t.datKhoa(t.tuong[0], 1); return t; }, conKhoa = t => !!t.tuong[0].nhamKhoa;
    let t = ben(); chay(t, 0.5); const giu = conKhoa(t); t.tuong[1].tang = 9; chay(t, LUAT.khoaKhuat - 0.3); const ngan = conKhoa(t); chay(t, 0.7); bai('Khóa mục tiêu: khuất quá 2 giây thì tự bỏ', giu && ngan && !conKhoa(t));
    t = ben(); t.tuong[1].x = 10.5; t.tuong[0].x = -5; chay(t, 0.1); bai('Khóa mục tiêu: xa quá 14 đv thì tự bỏ', !conKhoa(t)); t = ben(); t.tuong[1].mau = 0; chay(t, 0.05); bai('Khóa mục tiêu: địch gục thì tự bỏ', !conKhoa(t)); t = ben(); t.tuong[0].nguoi = false; chay(t, 0.05); bai('Khóa mục tiêu: máy cầm thay thì bỏ khóa', !conKhoa(t));
  });
  thu(() => { const y = v => giai(nen({ mx: 0.5, mz: -0.5, danh: true, khoaDich: v }, 3)); bai('Khóa mục tiêu đi qua mạng nguyên vẹn', y(3).khoaDich === 3 && y(-1).khoaDich === -1 && giai(nen({ mx: 0 }, 0)).khoaDich === undefined, JSON.stringify([y(3).khoaDich, y(-1).khoaDich])); });
  thu(() => {                                                                      // tự ngắm
    const t = dung(['elara', 'valerius', 'valerius', 'borg'], [[0, 0], [4, 0], [-9, 5], [0, 4]]), [u, a, , b] = t.tuong, c = Object.values(u.gt.chieu).find(c => c.st0 && !c.luotDi && NG.tamChieu(u, c) > 5) || u.gt.chieu.s1; b.mau = 0.2 * b.mauMax;
    bai('Chiêu tự ngắm: ưu tiên kẻ yếu máu trong tầm', NG.chonDich(t, u, c) === b); t.datKhoa(u, 1); bai('Chiêu tự ngắm: đang khóa thì ngắm kẻ bị khóa', NG.chonDich(t, u, c) === a);
    const d = { x: 0, z: 6, vx: 3, vz: 0 }; bai('Chiêu tự ngắm: đón đầu kẻ đang chạy', NG.donDau({ x: 0, z: 0 }, d, { tocDan: 12 }) > 0.15 && gan(NG.donDau({ x: 0, z: 0 }, d, {}), 0));
    bai('Khóa theo hướng kéo: chọn kẻ nằm đúng hướng', NG.khoaTheoHuong(t, u, goc(u, b)) === b && NG.khoaTheoHuong(t, u, goc(u, a)) === a && !NG.khoaTheoHuong(t, u, -2.4));
  });
  thu(() => {
    const t = dung(['ryoma', 'valerius'], [[0, 0], [5, 0]]), [u] = t.tuong, c = Object.values(u.gt.chieu).find(c => NG.laLuot(c)); u.g = 1; const can = NG.tuNgam(t, u, c, [0, -1]), dung0 = NG.tuNgam(t, u, c, null); t.datKhoa(u, 1); const khoa = NG.tuNgam(t, u, c, [0, -1]), g = q => q.g;
    bai('Chiêu lướt: theo cần chạy, đứng yên thì theo hướng mặt, đang khóa thì lao vào kẻ bị khóa', gan(Math.abs(g(can)), Math.PI) && gan(g(dung0), 1) && gan(g(khoa), goc(u, t.tuong[1])), [can, dung0, khoa].map(q => JSON.stringify(q)).join(' '));
  });
  thu(() => { const t = dung(['elara', 'valerius', 'valerius', 'borg'], [[0, 0], [2, 0], [-9, 5], [-1.5, 1]]), [u, a, , b] = t.tuong; u.phep = { id: 'xungLuc', ...PHEP.xungLuc }; u.hoi.phep = 0; const k = [kc(u, a), kc(u, b)]; t.dungDo(u, 'phep', {}); chay(t, 0.4); bai('Sóng Xung Lực đẩy mọi địch trong 3 đv', kc(u, a) > k[0] + 0.8 && kc(u, b) > k[1] + 0.8, `${kc(u, a).toFixed(1)} ${kc(u, b).toFixed(1)}`); });
  thu(() => {                                                                      // thanh trạng thái
    const t = dung(['valerius', 'elara'], [[0, 0], [2, 0]]), [u, d] = t.tuong, so = new SoTrangThai(); t.soNg = new SoNguon(); chay(t, 0.1); u.capChieu && (u.capChieu.s4 ||= 1); u.hoi.s4 = 0; u.mana = u.manaMax; let l = 0; t.dieuKhien[0] = () => l++ ? {} : { chieu: 's4', ngam: goc(u, d) }; let o; for (let i = 0; i < 90 && !o; i++) { chay(t, DT); o = so.ds(t, u).find(q => q.o); }
    bai('Thanh trạng thái: thứ do chiêu gây ra mang hình của chính chiêu đó', o?.o.kieu === u.gt.chieu.s4.kieu && o.ten === u.gt.chieu.s4.ten, JSON.stringify(so.ds(t, u).map(q => [q.id, q.ten])));
    t.taoKhien(u, 200, 5, true); t.choang(d, 1); t.lamCham(d, 0.3, 2); chay(t, DT); so.ds(t, d); so.ds(t, u); chay(t, 0.2); const D = so.ds(t, d), U = so.ds(t, u); bai('Thanh trạng thái: khống chế đứng đầu và giữ hình chung, khiên từ đồ giữ hình chung', D[0].id === 'choang' && !D[0].o && D.some(q => q.id === 'cham' && !q.o) && U.some(q => q.id === 'khien' && !q.o), JSON.stringify([D.map(q => q.id), U.map(q => q.id)]));
  });
  thu(() => {                                                                      // sổ ghi nguồn không được đổi kết quả trận
    const vet = so => { const t = new TranDau({ ben: [{ id: 'roxie', cap: 12 }, { id: 'khan', cap: 12 }], dieuKhien: [taoMay('kho'), taoMay('kho')], hat: 77, san: SAN.dau_truong_da }); if (so) t.soNg = new SoNguon(); for (let i = 0; i < 1500 && !t.xong; i++) { t.suKien = []; t.buoc(); } return JSON.stringify(t.tuong.map(u => [u.x, u.z, u.mau, u.mana])); }; bai('Sổ trạng thái chỉ đọc: trận có sổ và không có sổ giống hệt nhau', vet(false) === vet(true));
  });
}
