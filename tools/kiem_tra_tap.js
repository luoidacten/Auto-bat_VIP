// Bài thử ĐẤU TẬP: ?phan=tap. Bấm mọi nút của mọi tướng, rồi đấu tiếp vài giây xem có lỗi, có số hỏng, có nút nào bấm mà không ra gì không.
import { TranDau } from '../js/sim/sim.js';
import { DT, TUONG } from '../js/sim/data.js'; import { SAN, SAN_DA } from './san_cu.js';
import { taoMay } from '../js/sim/ai.js';
import { NHANH } from '../js/sim/do.js';
import { MA } from '../js/sim/tuong/index.js';
import { BanTap, dieuKhienTap, dsBien, bienHinh, epChieu, CAP_TAP } from '../js/sim/tap.js';
const dung = (B, hat = 7, dk = [taoMay(), taoMay()]) => { const t = new TranDau({ ben: B.benDau(), dieuKhien: dk.map(dieuKhienTap), hat, san: B.san }); B.gan(t); Object.assign(t.tuong[0], { x: -2.5, x0: -2.5, z: 0, z0: 0 }); Object.assign(t.tuong[1], { x: 1, x0: 1, z: 0, z0: 0 }); return t; };
const chay = (t, giay, f) => { const sk = []; for (let i = 0; i < giay / DT && !t.xong; i++) { t.suKien = []; t.buoc(); sk.push(...t.suKien); if (f?.(t)) break; } return sk; };
const hong = t => t.tuong.find(u => ![u.x, u.z, u.mau, u.mana, u.cs.smvl, u.cs.smpt, u.cs.giap, u.cs.tocChay].every(Number.isFinite));
export function thuTap(bai) {
  const loi = [], cam = [], khongDang = []; let so = 0;
  for (const id of Object.keys(TUONG)) for (const cap of [3, 9]) {
    const B = new BanTap([id, id === 'ryoma' ? 'elara' : 'ryoma'], SAN_DA, cap); B.ben[0].tap.kieu = 'yen'; const n = dsBien(dung(B).tuong[0]).length;
    for (let i = 0; i < n; i++) {
      so++; let ten = `${id} cấp ${cap}`; try {
        const t = dung(B), u = t.tuong[0]; chay(t, 0.3); const O = dsBien(u)[i]; ten += `: ${O.ten}`; const truoc = O.dang?.(u); const r = bienHinh(t, u, O); if (r === 'lai') { loi.push(`${ten}: đòi dựng lại ngay từ đầu`); continue; }
        let daDang = false; const sk = chay(t, 2, q => { if (O.dang?.(u)) daDang = true; }); if (O.dang && !truoc && !daDang) khongDang.push(ten); if (O.chieu && !sk.some(e => e.k === 'chieu' && e.u === 0 && e.ten === O.chieu)) cam.push(ten);
        B.ben[0].tap.kieu = 'may'; chay(t, 5); B.ben[0].tap.kieu = 'yen'; const h = hong(t); if (h) loi.push(`${ten}: số hỏng ở ${h.id}`); if (t.xong) loi.push(`${ten}: trận tự kết thúc`);
        const r2 = bienHinh(t, u, dsBien(u)[i]); if (r2 !== 'lai') chay(t, 2); if (hong(t)) loi.push(`${ten}: số hỏng khi bấm lần hai`);
      } catch (e) { loi.push(`${ten}: ${e.message} ${(e.stack || '').split('\n')[1]?.trim() || ''}`); B.ben[0].tap.kieu = 'yen'; }
    }
  }
  bai(`Đấu Tập: ${so} lần bấm nút biến hình của ${Object.keys(TUONG).length} tướng, không lỗi, không số hỏng`, !loi.length, loi.slice(0, 12).join(' | '));
  bai('Đấu Tập: nút nào ghi là đổi dạng thì đổi dạng thật', !khongDang.length, khongDang.join(', ')); bai('Đấu Tập: nút chiêu cuối luôn tung được, kể cả cấp 3 và hết tài nguyên', !cam.length, cam.join(', '));
  { const kem = []; for (const id of Object.keys(TUONG)) for (const k of ['s1', 's2', 's3', 's4', 'p']) { const B = new BanTap(['valerius', id], SAN_DA, 9), t = dung(B), d = t.tuong[1]; chay(t, 0.3); if (!epChieu(t, d, k)) continue; const sk = chay(t, 2.4); if (!sk.some(e => e.k === 'chieu' && e.u === 1 && e.ten === k)) kem.push(`${id} ${k}`); } bai('Đấu Tập: ép địch đứng yên tung từng chiêu', kem.filter(x => !/ p$/.test(x)).length === 0, kem.join(', ')); }
  { const B = new BanTap(['koda', 'valerius'], SAN_DA, 9); B.ben[1].tap.kieu = 'yen'; B.ben[1].tap.tuHoi = false; const t = dung(B), d = t.tuong[1]; d.mau = 5; chay(t, 6); const song = !t.xong && d.mau >= 1; B.ben[1].tap.tuHoi = true; B.ben[0].tap.kieu = 'yen'; chay(t, 7); bai('Không chết: bị đánh mãi vẫn còn 1 máu; ngừng tay 3 giây thì tự hồi đầy', song && d.mau > 0.99 * d.mauMax, `${Math.round(d.mau)}/${Math.round(d.mauMax)}`); B.ben[1].tap.khongChet = false; B.ben[1].tap.tuHoi = false; d.mau = 5; B.ben[0].tap.kieu = 'may'; chay(t, 15); bai('Tắt Không chết thì vẫn gục như thường', t.xong?.thang === 0); }
  { const B = new BanTap(['elara', 'valerius'], SAN_DA, 9); B.ben[0].tap.khongHoi = true; const t = dung(B), n = chay(t, 8).filter(e => e.k === 'chieu' && e.u === 0).length; B.ben[0].tap.khongHoi = false; const m = chay(dung(B), 8).filter(e => e.k === 'chieu' && e.u === 0).length; bai('Không hồi chiêu: máy tung chiêu liên tục', n > m * 1.8, `${n} so với ${m} lần trong 8 giây`); }
  { const S = SAN.mieng_hoa_son, chayLau = yen => { const B = new BanTap(['valerius', 'elara'], S, 9); B.sanYen = yen; B.ben[0].tap.kieu = 'yen'; return chay(dung(B), 80).filter(e => ['vongLua', 'daBao', 'songBao', 'sapVo'].includes(e.k)).length; }; const a = chayLau(true), b = chayLau(false); bai('Sân yên: 80 giây không đá rơi, không vỡ rìa', a === 0 && b > 3, `${a} so với ${b}`); }
  { const B = new BanTap(['koda', 'elara'], SAN.dao_thien_khong, 9), t = dung(B), d = t.tuong[1]; chay(t, 5.5); d.x = d.x0 = t.bien.w - 0.4; t.day(d, Math.PI / 2, 4, t.tuong[0]); chay(t, 1.5); bai('Rớt vực lúc bật Không chết thì về giữa sân', d.mau > 0 && !t.ngoai(d) && Math.abs(d.x) < 6, d.x.toFixed(1)); }
  { const B = new BanTap(['mira', 'seren'], SAN_DA, 12), b = B.ben[0], id = MA.mira.saoId, i = NHANH.mira[3].findIndex(x => x.id === id), dat = [B.chonNhanh(b, 206, 0), B.chonNhanh(b, 3, i), B.chonNhanh(b, 206, 0), B.chonNhanh(b, 106, 0)]; const co = B.benDau()[0].nhanh.length; B.chonNhanh(b, 3, i); bai('Bàn tập: chọn nhánh ⭐ thì mở cây ⭐, đóng cây phù thủy; bấm lại là bỏ', dat.join() === 'false,true,true,false' && co === 2 && b.nhanh[3] === undefined, dat.join() + ' ' + co); }
  { const B = new BanTap(['mira', 'elara'], SAN_DA, 15), b = B.ben[0]; let n = 0; for (const x of B.nenMua(b)) if (B.mua(b, x)) n++; bai('Bàn tập: mua đồ miễn phí, vẫn giới hạn ô', n >= 5 && b.vang === 1e6 && b.tui.length <= 6, `${n} món`); const t = dung(B); bai('Bàn tập: đồ mặc lên người', t.tuong[0].do.length === n); }
  bai('Bàn tập có đủ năm cấp', CAP_TAP.join() === '3,6,9,12,15');
}
