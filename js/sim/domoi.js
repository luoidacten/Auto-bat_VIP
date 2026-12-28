// TRANG BỊ MỚI theo VAI_TRO_VA_TRANG_BI.md mục 4. Gộp vào MON ở do.js. Cách viết nội tại xem đầu file do.js, thêm các móc:
//   donPhep(tr,u,d,st): cộng thêm vào Đòn Phép   chot(tr,u,tu,ca,o): sửa sát thương sau khi trừ giáp   vuaLuot(tr,u): vừa lướt, dịch chuyển, hiện hình
//   batDau(u): lúc dựng tướng, sau khi cộng chỉ số   csTheo: { vl, phep } chỉ số tùy hệ của tướng   nhom: mỗi nhóm chỉ mang 1 món   tich: giữ số tích qua các hiệp
import { kc, goc } from './toan.js';
const laChieu = (u, k) => k in u.gt.chieu;
/** Dưới ngưỡng máu thì làm f, nghỉ `nghi` giây */
const duoi = (ma, p, nghi, f) => (tr, u) => { const n = u.nho; if (u.mau > 0 && u.mau < p * u.mauMax && tr.t >= (n[ma] || 0)) { n[ma] = tr.t + nghi; f(tr, u); } };
/** Mình hay đồng đội còn sống trong tầm, ai ít phần trăm máu hơn */
export const yeuNhat = (tr, u, tam) => [u, ...tr.bans(u).filter(b => b.mau > 0 && kc(u, b) <= tam)].sort((a, b) => a.mau / a.mauMax - b.mau / b.mauMax)[0];
/** Số tích giữ qua các hiệp của một món */
export const tichCua = (u, id) => (u.nhoTran.tich ??= {})[id] || 0;
const themTich = (u, id, v, hiep, tran) => { const n = u.nho, k = 'tich_' + id, co = tichCua(u, id), them = Math.min(v, hiep - (n[k] || 0), tran - co); if (them <= 0) return 0; n[k] = (n[k] || 0) + them; u.nhoTran.tich[id] = co + them; return them; };

/** Gương Trả Lễ: trả lại phần đã tích */
function xaGuong(tr, u, d) { const n = u.nho, v = n.guongTL || 0; if (v < 20 || tr.t < (n.guongNghi || 0)) return; n.guongTL = 0; n.guongNghi = tr.t + 6; tr.bao('guongTra', { u: u.ben, d: d.ben, x: d.x, z: d.z }); tr.satThuong(u, d, v, 'phep', { chieu: 'mon', huong: goc(u, d) }); }

export const MON_MOI = {
  // --- xạ thủ VL
  sungBao: { ten: 'Súng Bão', gia: 2900, loai: 'xa', cs: { smvl: 30, tocDanhPt: 0.3 }, mota: 'Mỗi đòn trúng +4% tốc đánh, tối đa 6 lần, 3s', trungDanh(tr, u) { const o = u.nhanhDanh.sungBao; tr.tangTocDanh(u, 'sungBao', Math.min(0.24, (o?.het > tr.t ? o.m : 0) + 0.04), 3); } },
  khienSinhTu: { ten: 'Khiên Sinh Tử', gia: 2800, loai: 'xa', cs: { smvl: 35, chiMang: 0.2 }, mota: 'Dưới 30% máu: khiên 150 +15/cấp +5% máu tối đa trong 3s (mỗi 40s)', biTrung: duoi('ksTu', 0.3, 40, (tr, u) => tr.taoKhien(u, 150 + 15 * u.cap + 0.05 * u.mauMax, 3, true)) },
  // --- xạ thủ PT
  nanhHuVo: { ten: 'Nanh Hư Vô', gia: 3000, loai: 'xaPT', cs: { smpt: 50, tocDanhPt: 0.35 }, mota: 'Đánh thường thêm 15 +12% SMPT phép', donPhep: (tr, u) => 15 + 0.12 * u.cs.smpt },
  cungTinhTu: { ten: 'Cung Tinh Tú', gia: 2900, loai: 'xaPT', cs: { smpt: 55, tocDanhPt: 0.3 }, dau: true, mota: 'Cứ đòn thứ 3: Đòn Phép kích thêm 1 lần, 60% sức mạnh', donPhep(tr, u, d, st) { const n = u.nho; n.tinhTu = (n.tinhTu || 0) + 1; if (n.tinhTu < 3) return 0; n.tinhTu = 0; return 0.6 * st; } },
  kinhNguyet: { ten: 'Kính Nguyệt', gia: 2700, loai: 'xaPT', cs: { smpt: 45, tocDanhPt: 0.3 }, mota: 'Đòn Phép giảm 4% kháng phép địch, tối đa 5 lần, 5s', daGay(tr, u, d, ca, chieu) { if (chieu === 'donPhep') tr.giamThu(d, 'kinhNguyet', 0, Math.min(0.2, (d.thuGiam.kinhNguyet?.khang || 0) + 0.04), 5); } },
  // --- đấu sĩ VL
  giapCuongChien: { ten: 'Giáp Cuồng Chiến', gia: 2900, loai: 'vl', cs: { smvl: 30, mau: 400 }, mota: 'Dưới 50% máu: giảm 10% sát thương nhận, +10% tốc chạy', giam: (tr, u) => u.mau < 0.5 * u.mauMax ? 0.9 : 1, buoc(tr, u) { if (u.mau < 0.5 * u.mauMax) u.nhanh.push({ m: 0.1, t: 0.01 }); } },
  buaTamHop: { ten: 'Búa Tam Hợp', gia: 3000, loai: 'vl', cs: { smvl: 25, tocDanhPt: 0.2, mau: 250 }, mota: 'Mỗi 5 đòn trúng: đòn kế gây thêm 5% máu tối đa địch', danh(tr, u, d, o) { if (u.nho.bua >= 5) { u.nho.bua = -1; o.st += 0.05 * d.mauMax; } }, trungDanh(tr, u) { u.nho.bua = (u.nho.bua || 0) + 1; } },
  // --- đấu sĩ PT
  huyetThu: { ten: 'Huyết Thư', gia: 3000, loai: 'dauPT', cs: { smpt: 60, mau: 300, hutPhep: 0.12 }, mota: 'Hút máu phép tính cả Đòn Phép' },
  maVucChuy: {
    ten: 'Ma Vực Chùy', gia: 2800, loai: 'dauPT', cs: { smpt: 55, mau: 300 }, mota: 'Mỗi giây giao tranh +2% sát thương, tối đa 10%; đủ 10% thì thêm 8% hút máu phép',
    buoc(tr, u, dt) { const n = u.nho, vao = tr.t - Math.max(n.maLuc ?? -9, u.biDanhLuc) < 3 && tr.t > 1; n.maVuc = vao ? Math.min(5, (n.maVuc || 0) + dt) : 0; u.hutThem = n.maVuc >= 5 ? 0.08 : 0; }, daGay(tr, u, d) { if (d !== u) u.nho.maLuc = tr.t; }, nhan: (tr, u) => 1 + 0.02 * Math.floor(u.nho.maVuc || 0),
  },
  giapPhuVan: { ten: 'Giáp Phù Văn', gia: 2800, loai: 'dauPT', cs: { smpt: 45, giap: 45, mau: 200 }, mota: 'Nhận SMPT bằng 2% máu tối đa', batDau(u) { u.cs.smpt += 0.02 * u.mauMax * (1 + u.cs.smptPt); } },
  // --- sát thủ VL
  vuotTrang: {
    ten: 'Vuốt Trăng', gia: 2900, loai: 'sat', cs: { smvl: 45, xuyenGiapSo: 12 }, mota: 'Gây trên 25% máu tối đa địch trong 3s: khiên 100 +12/cấp +4% máu tối đa, +20% tốc chạy 2s (mỗi 20s)',
    daGay(tr, u, d, ca) { const n = u.nho; if (tr.t < (n.vtNghi || 0) || d === u) return; const V = n.vtGay ??= []; V.push([tr.t, ca, d.ben]); while (V[0][0] < tr.t - 3) V.shift(); if (V.reduce((s, x) => s + (x[2] === d.ben ? x[1] : 0), 0) < 0.25 * d.mauMax) return; n.vtGay = []; n.vtNghi = tr.t + 20; tr.taoKhien(u, 100 + 12 * u.cap + 0.04 * u.mauMax, 2, true); u.nhanh.push({ m: 0.2, t: 2 }); },
  },
  aoChoangDem: { ten: 'Áo Choàng Đêm', gia: 2800, loai: 'sat', cs: { smvl: 40, khang: 35 }, chanChieu: 30, mota: 'Mỗi 30s chặn 1 chiêu' },
  // --- sát thủ PT
  kiemPhuPhep: { ten: 'Kiếm Phù Phép', gia: 3000, loai: 'satPT', nhom: 'donKe', cs: { smpt: 75, tangToc: 10 }, dau: true, mota: 'Dùng chiêu xong, đòn đánh kế thêm 40% SMPT phép (mỗi 1,5s)', dungChieu(tr, u) { if (tr.t >= (u.nho.phuNghi || 0)) u.nho.phuPhep = tr.t + 4; }, donPhep(tr, u) { const n = u.nho; if (!(n.phuPhep > tr.t)) return 0; n.phuPhep = 0; n.phuNghi = tr.t + 1.5; return 0.4 * u.cs.smpt; } },
  daoNguyetThuc: { ten: 'Dao Nguyệt Thực', gia: 2900, loai: 'satPT', cs: { smpt: 70, xuyenPhepSo: 12 }, mota: 'Vừa lướt, dịch chuyển hoặc hiện hình: +12% sát thương phép 2s (mỗi 6s)', vuaLuot(tr, u) { const n = u.nho; if (tr.t < (n.nguyetNghi || 0)) return; n.nguyetNghi = tr.t + 6; n.nguyet = tr.t + 2; }, nhan: (tr, u, d, { loai }) => loai === 'phep' && u.nho.nguyet > tr.t ? 1.12 : 1 },
  hoaTuDa: { ten: 'Hoa Tử Dạ', gia: 3000, loai: 'satPT', cs: { smpt: 80 }, mota: 'Địch dưới 35% máu: +14% sát thương phép', nhan: (tr, u, d, { loai }) => loai === 'phep' && d.mau < 0.35 * d.mauMax ? 1.14 : 1 },
  // --- hỗ trợ buff
  luHuong: { ten: 'Lư Hương Nhiệt Huyết', gia: 2500, loai: 'buff', cs: { smpt: 45, tangToc: 15 }, mota: 'Hồi máu hoặc tạo khiên cho ai (kể cả mình): người đó +20% tốc đánh, đòn đánh thêm 15 +2/cấp phép, 4s' },
  chenThanh: { ten: 'Chén Thánh', gia: 2500, loai: 'buff', cs: { smpt: 45, khang: 40 }, mota: 'Hồi máu và khiên tạo ra +18%' },
  coLenh: { ten: 'Cờ Lệnh', gia: 2700, loai: 'buff', cs: { mau: 300 }, csTheo: { vl: { smvl: 30 }, phep: { smpt: 60 } }, mota: 'Vật triệu hồi +25% máu và +20% sát thương', nhan: (tr, u) => u.vo || tr.trieu ? 1.2 : 1 },
  dayDongTam: { ten: 'Dây Đồng Tâm', gia: 2500, loai: 'buff', cs: { mau: 350, tangToc: 15 }, mota: 'Võ Đài: nhận thay đồng đội 12% sát thương. Solo: khi có khiên giảm thêm 8% sát thương nhận', giam: (tr, u) => !tr.doi2 && u.khien.length ? 0.92 : 1 },
  // --- hỗ trợ đỡ đòn
  chuongPhanXu: { ten: 'Chuông Phán Xử', gia: 2600, loai: 'thu', cs: { mau: 350, giap: 40 }, mota: 'Kẻ bị bạn choáng, trói hoặc hất tung nhận +8% sát thương 3s' },
  xichKimHam: { ten: 'Xích Kìm Hãm', gia: 2600, loai: 'thu', cs: { mau: 350, khang: 40 }, mota: 'Chiêu trúng giảm 25% tốc đánh địch 3s', trungChieu(tr, u, d) { tr.chamTocDanh(d, 0.25, 3); } },
  tuongThanh: { ten: 'Tường Thành', gia: 2900, loai: 'thu', cs: { mau: 400, giap: 30, khang: 30 }, mota: 'Dùng chiêu cuối: khiên 12% máu tối đa cho mình và đồng đội trong 5 đv, 3s', dungChieu(tr, u, k) { if (k === 's4') for (const b of [u, ...tr.bans(u).filter(b => kc(u, b) <= 5)]) tr.taoKhien(b, 0.12 * u.mauMax, 3, true); } },
  // --- pháp sư dồn
  nhanBungNo: { ten: 'Nhẫn Bùng Nổ', gia: 3000, loai: 'phep', cs: { smpt: 90 }, mota: 'Trúng 3 chiêu hoặc Đòn Phép trong 3s: nổ 70 +10/cấp +20% SMPT (mỗi 12s)', daGay(tr, u, d, ca, chieu) { const n = u.nho; if (tr.t < (n.noNghi || 0) || !(chieu === 'donPhep' || laChieu(u, chieu)) || d === u) return; const ma = chieu + (chieu === 'donPhep' ? tr.t : u.soChieu), N = n.noDem ??= []; if (N.some(x => x[1] === ma)) return; N.push([tr.t, ma]); while (N[0][0] < tr.t - 3) N.shift(); if (N.length < 3) return; n.noDem = []; n.noNghi = tr.t + 12; tr.bao('bungNo', { u: u.ben, x: d.x, z: d.z }); tr.satThuong(u, d, 70 + 10 * u.cap + 0.2 * u.cs.smpt, 'phep', { chieu: 'mon' }); } },
  cauTichTu: { ten: 'Cầu Tích Tụ', gia: 2800, loai: 'phep', cs: { smpt: 80, xuyenPhepSo: 10 }, mota: '5s không dùng chiêu: chiêu kế +18% sát thương', dungChieu(tr, u, k) { const n = u.nho; n.cau = tr.t - (n.cauLuc ?? -9) >= 5 ? { k, het: tr.t + 4 } : null; n.cauLuc = tr.t; }, nhan: (tr, u, d, { chieu }) => u.nho.cau && u.nho.cau.k === chieu && u.nho.cau.het > tr.t ? 1.18 : 1 },
  // --- pháp sư cấu rỉa
  loiLinhHai: { ten: 'Lõi Linh Hải', gia: 2800, loai: 'phep', cs: { smpt: 60, mana: 400 }, mota: 'Dùng chiêu: chiêu đó mạnh thêm theo mana đang có, tối đa +10% sát thương khi đầy mana', nhan: (tr, u, d, { chieu }) => laChieu(u, chieu) && !u.gt.nl && u.manaMax > 0 ? 1 + 0.1 * u.mana / u.manaMax : 1 },
  giapSuoiNguon: { ten: 'Giáp Suối Nguồn', gia: 2700, loai: 'phep', cs: { mau: 300, giap: 40, mana: 300 }, mota: 'Mỗi lần dùng chiêu: khiên 20 cộng 4% mana tối đa trong 3s (nghỉ 4s)', dungChieu(tr, u) { const n = u.nho; if (u.gt.nl || tr.t < (n.suoiNghi || 0)) return; n.suoiNghi = tr.t + 4; tr.taoKhien(u, 20 + 0.04 * u.manaMax, 3, true); } },
  sachVanTrang: { ten: 'Sách Vạn Trang', gia: 2700, loai: 'phep', cs: { smpt: 55, mana: 300, tangToc: 10 }, mota: 'Mỗi chiêu trúng +4 SMPT tới hết hiệp, tối đa +60', trungChieu(tr, u, d, k) { const n = u.nho, ma = u.soChieu + k; if (n.trangMa === ma || n.trang2 >= 60) return; n.trangMa = ma; n.trang2 = (n.trang2 || 0) + 4; u.cs.smpt += 4 * (1 + u.cs.smptPt); } },
  denULinh: { ten: 'Đèn U Linh', gia: 2800, loai: 'phep', cs: { smpt: 65, tangToc: 20 }, mota: 'Chiêu trúng địch cách trên 5 đv: +10% sát thương, +15% tốc chạy 1,5s', nhan: (tr, u, d, { chieu }) => laChieu(u, chieu) && kc(u, d) > 5 ? 1.1 : 1, trungChieu(tr, u, d) { if (kc(u, d) > 5 && tr.t > (u.nho.denLuc || 0)) { u.nho.denLuc = tr.t + 1.4; u.nhanh.push({ m: 0.15, t: 1.5 }); } } },
  // --- khắc chế
  daoCatMach: { ten: 'Đao Cắt Mạch', gia: 2700, loai: 'vl', cs: { smvl: 40, tangToc: 10 }, mota: 'Gây sát thương vật lý: giảm 40% hồi máu địch 3s', daGay(tr, u, d, ca, chieu, loai) { if (loai === 'vl') tr.giamHoiMau(d, 0.4, 3); } },
  sachNguyen: { ten: 'Sách Nguyền', gia: 2700, loai: 'phep', cs: { smpt: 65, mau: 200 }, mota: 'Chiêu và Đòn Phép giảm 40% hồi máu địch 3s', daGay(tr, u, d, ca, chieu) { if (chieu === 'donPhep' || laChieu(u, chieu)) tr.giamHoiMau(d, 0.4, 3); } },
  // --- THAY_DOI_1.md mục 4: giảm hồi máu
  noTamDoc: { ten: 'Nỏ Tẩm Độc', gia: 2800, loai: 'xa', cs: { tocDanhPt: 0.3, chiMang: 0.15 }, csTheo: { vl: { smvl: 25 }, phep: { smpt: 45 } }, mota: 'Đòn thường giảm 40% hồi máu 3s; trúng 4 đòn liền thì thành 55%', trungDanh(tr, u, d) { const n = u.nho, N = n.tamDoc = n.tamDoc?.d === d.ben && n.tamDoc.het > tr.t ? n.tamDoc : { d: d.ben, n: 0 }; N.n++; N.het = tr.t + 3; tr.giamHoiMau(d, N.n >= 4 ? 0.55 : 0.4, 3); } },
  rangHutMach: { ten: 'Răng Hút Mạch', gia: 2900, loai: 'vl', cs: { smvl: 40, mau: 200, hutMau: 0.08 }, mota: 'Sát thương vật lý giảm 40% hồi máu 3s; bạn hồi bằng 30% lượng máu bị chặn', daGay(tr, u, d, ca, chieu, loai) { if (loai !== 'vl' || d === u) return; tr.giamHoiMau(d, 0.4, 3); d.hutMach = { tu: u, het: tr.t + 3 }; } },
  denDichHach: {
    ten: 'Đèn Dịch Hạch', gia: 2800, loai: 'phep', cs: { smpt: 70, tangToc: 15 }, mota: 'Chiêu trúng giảm 40% hồi máu 4s, lây sang địch trong 3 đv. Kẻ dính mà được hồi: nhận sát thương phép bằng 25% lượng hồi',
    daGay(tr, u, d, ca, chieu) { if (!laChieu(u, chieu) || d === u) return; for (const e of tr.dichs(u)) if (e.mau > 0 && (e === d || kc(e, d) <= 3)) { tr.giamHoiMau(e, 0.4, 4); if (!(e.dichHach?.het > tr.t)) tr.bao('dichHach', { u: e.ben }); e.dichHach = { tu: u.ben, het: tr.t + 4, no: e.dichHach?.no || 0 }; } },
    buoc(tr, u) { const n = u.nho; if (tr.t < (n.dichNghi || 0)) return; n.dichNghi = tr.t + 0.5; for (const d of tr.dichs(u)) { const D = d.dichHach; if (!D || D.tu !== u.ben || D.no < 1 || d.mau <= 0) continue; const v = D.no; D.no = 0; tr.satThuong(u, d, v, 'phep', { chieu: 'mon' }); } },
  },
  giapOnDich: { ten: 'Giáp Ôn Dịch', gia: 2700, loai: 'thu', cs: { mau: 400, khang: 40 }, mota: 'Mọi địch trong 4 đv bị giảm 40% hồi máu, không cần đánh trúng', buoc(tr, u) { if (u.mau > 0) for (const d of tr.dichs(u)) if (kc(u, d) <= 4) tr.giamHoiMau(d, 0.4, 0.3); } },
  // --- Phá Khiên
  buaNghienGiap: { ten: 'Búa Nghiền Giáp', gia: 3000, loai: 'vl', nhom: 'phaGiap', cs: { smvl: 40, tocDanhPt: 0.15 }, mota: 'Sát thương vật lý: −5% giáp địch, tối đa 5 tầng, 5s. Phá Khiên 3s: khiên mới nhận −35%, khiên đang có vỡ nhanh hơn 35%', daGay(tr, u, d, ca, chieu, loai) { if (loai !== 'vl' || d === u) return; const n = u.nho, co = d.thuGiam.nghienGiap; if (n.nghienLuc !== tr.t) { n.nghienLuc = tr.t; tr.giamThu(d, 'nghienGiap', Math.min(0.25, (co?.het > tr.t ? co.giap : 0) + 0.05), 0, 5); } tr.phaKhien(d, 3); } },
  truongXeMan: { ten: 'Quyền Trượng Xé Màn', gia: 3000, loai: 'phep', cs: { smpt: 75, mau: 200 }, mota: 'Chiêu và Đòn Phép: −10% giáp và kháng phép 4s. Phá Khiên 3s: khiên mới nhận −35%, khiên đang có vỡ nhanh hơn 35%', daGay(tr, u, d, ca, chieu) { if (d === u || !(chieu === 'donPhep' || laChieu(u, chieu))) return; tr.giamThu(d, 'xeMan', 0.1, 0.1, 4); tr.phaKhien(d, 3); } },
  // --- hỗ trợ. Chuông Ban Mai, Áo Choàng Hộ Giới và phần tích của Gương Trả Lễ nằm trong hoiMau, taoKhien của sim.js
  chuongBanMai: { ten: 'Chuông Ban Mai', gia: 2700, loai: 'buff', cs: { smpt: 50, mau: 250 }, mota: 'Hồi máu và khiên từ chiêu của bạn cộng thêm 3% máu tối đa người nhận (mỗi người 1 lần mỗi 4s)' },
  mienTranDay: { ten: 'Vương Miện Tràn Đầy', gia: 2700, loai: 'buff', cs: { smpt: 45, tangToc: 15, mau: 150 }, mota: 'Hồi máu dư thành khiên 4s, tối đa 10% máu tối đa người nhận. Hết giờ mà chưa vỡ: hồi lại 30% phần còn', hoiThua(tr, s, u, v, chieu) { if (chieu) tr.gopKhien(u, 'tranDay', v, 0.1 * u.mauMax, 4, { khiHet(t, q, k) { t.hoiMau(q, 0.3 * k.v, true); } }); } },
  aoHoGioi: { ten: 'Áo Choàng Hộ Giới', gia: 2600, loai: 'buff', cs: { mau: 350, giap: 25, khang: 25 }, mota: 'Người nhận khiên của bạn: +15 giáp và kháng phép, +20% kháng hiệu ứng khi khiên còn' },
  guongTraLe: { ten: 'Gương Trả Lễ', gia: 2800, loai: 'buff', cs: { smpt: 70, tangToc: 10 }, mota: 'Tích 25% lượng hồi và khiên từ chiêu của bạn, tối đa 80 +14/cấp. Chiêu hoặc đòn thường kế trúng tướng xả hết thành sát thương phép (mỗi 6s)', trungDanh: xaGuong, trungChieu: xaGuong },
  // --- giày, kích hoạt
  giayTinhTam: { ten: 'Giày Tĩnh Tâm', gia: 1100, loai: 'giay', cs: { tocChay: 0.35, tangToc: 20 } },
  sungMaThuat: { ten: 'Súng Ma Thuật', gia: 2600, loai: 'tb', hoi: 35, cs: { smpt: 55, tocDanhPt: 0.2 }, mota: 'Bấm: bắn địch trong 5,5 đv, 120 +30% SMPT phép, chậm 40% trong 1,5s', dung(tr, u, d) { if (kc(u, d) - d.r > 5.5 || d.mau <= 0 || d.vang > 0) return false; tr.satThuong(u, d, 120 + 0.3 * u.cs.smpt, 'phep', { chieu: 'tb', huong: goc(u, d) }); tr.lamCham(d, 0.4, 1.5); } },
  thanhLuy: { ten: 'Thành Lũy', gia: 2600, loai: 'tb', hoi: 50, cs: { mau: 300, giap: 30, khang: 30 }, mota: 'Bấm: khiên 100 +15/cấp +7% máu tối đa cho mình và đồng đội trong 5 đv, 2,5s', dung(tr, u) { for (const b of [u, ...tr.bans(u).filter(b => kc(u, b) <= 5)]) tr.taoKhien(b, 100 + 15 * u.cap + 0.07 * b.mauMax, 2.5, true); } },
  dongHoAnHue: {
    ten: 'Đồng Hồ Ân Huệ', gia: 2600, loai: 'tb', hoi: 45, cs: { smpt: 45, mau: 250 }, mota: 'Bấm: chọn mình hoặc đồng đội trong 7 đv (ai yếu máu hơn). 2,5s sau hồi 45% lượng máu người đó vừa mất trong khoảng đó, ít nhất 7% máu tối đa',
    dung(tr, u) { const b = yeuNhat(tr, u, 7), m0 = b.matMau; tr.bao('anHue', { u: u.ben, d: b.ben, giay: 2.5 }); tr.themVat({ loai: 'hen', u: u.ben, x: b.x, z: b.z, song: 2.5, dat: false, tan(t) { if (b.mau <= 0 || b.guc) return; t.bao('anHueHoi', { u: u.ben, d: b.ben }); t.hoiMau(b, Math.max(0.45 * (b.matMau - m0), 0.07 * b.mauMax), false, true); } }); },
  },
  tuVaDanLoi: { ten: 'Tù Và Dẫn Lối', gia: 2600, loai: 'tb', hoi: 40, cs: { mau: 300, tangToc: 20 }, mota: 'Bấm: mình và đồng đội trong 6 đv xóa làm chậm và trói, +35% tốc chạy 2s, khiên 60 +10/cấp +6% máu tối đa trong 2,5s', dung(tr, u) { for (const b of [u, ...tr.bans(u).filter(b => kc(u, b) <= 6)]) { b.cham = []; b.troi = 0; b.nhanh.push({ m: 0.35, t: 2 }); tr.taoKhien(b, 60 + 10 * u.cap + 0.06 * b.mauMax, 2.5, true); } } },
  // --- tích theo trận: bán đi là mất phần đã tích
  huyetTamCo: { ten: 'Huyết Tâm Cổ', gia: 2600, loai: 'tich', nhom: 'tichTran', tich: true, cs: { mau: 300, tangToc: 10 }, mota: 'Mỗi chiêu trúng tướng +12 máu tối đa, giữ qua các hiệp. Mỗi hiệp tối đa 120, cả trận 480', batDau(u) { const v = tichCua(u, 'huyetTamCo'); u.mauMax += v; u.mau += v; }, trungChieu(tr, u, d, k) { const n = u.nho, ma = u.soChieu + k; if (n.tamMa === ma) return; n.tamMa = ma; const v = themTich(u, 'huyetTamCo', 12, 120, 480); if (v) tr.themMauMax(u, v); } },
  luoiGatHon: { ten: 'Lưỡi Gặt Hồn', gia: 2700, loai: 'tich', nhom: 'tichTran', tich: true, cs: { smvl: 30, tocDanhPt: 0.15 }, mota: 'Mỗi 4 đòn thường trúng tướng +1 SMVL, giữ qua các hiệp. Mỗi hiệp tối đa 10, cả trận 40', batDau(u) { u.cs.smvl += tichCua(u, 'luoiGatHon'); }, trungDanh(tr, u) { const n = u.nho; if ((n.gat = (n.gat || 0) + 1) < 4) return; n.gat = 0; u.cs.smvl += themTich(u, 'luoiGatHon', 1, 10, 40); } },
  truongThoiDai: { ten: 'Trượng Thời Đại', gia: 2700, loai: 'tich', nhom: 'tichTran', tich: true, moiHiep: 4, cs: { smpt: 45, mau: 200 }, mota: 'Sau mỗi hiệp +15 SMPT và +70 máu, tối đa 4 lần', batDau(u) { const n = tichCua(u, 'truongThoiDai'); u.cs.smpt += 15 * n * (1 + u.cs.smptPt); u.mauMax += 70 * n; u.mau += 70 * n; } },
  // --- tích trong hiệp
  giapVayRong: { ten: 'Giáp Vảy Rồng', gia: 2700, loai: 'tich', cs: { mau: 250, giap: 25, khang: 25 }, mota: 'Mỗi lần trúng đòn hoặc chiêu của tướng: +2 giáp và kháng phép, tối đa +40', biTrung(tr, u, tu, ca, chieu) { const n = u.nho; if (!tu || !(chieu === 'danh' || laChieu(tu, chieu)) || n.vay >= 40 || n.vayLuc === tr.t) return; n.vayLuc = tr.t; n.vay = (n.vay || 0) + 2; u.cs.giap += 2; u.cs.khang += 2; } },
  mongSanMoi: { ten: 'Móng Săn Mồi', gia: 2800, loai: 'tich', cs: { smvl: 35, tangToc: 10 }, mota: 'Mỗi chiêu trúng tướng +3 SMVL tới hết hiệp, tối đa +36', trungChieu(tr, u, d, k) { const n = u.nho, ma = u.soChieu + k; if (n.mongMa === ma || n.mong >= 36) return; n.mongMa = ma; n.mong = (n.mong || 0) + 3; u.cs.smvl += 3; } },
  gangNhipPhep: { ten: 'Găng Nhịp Phép', gia: 2800, loai: 'tich', cs: { smpt: 45, tocDanhPt: 0.25 }, mota: 'Mỗi 3 đòn thường trúng tướng +4 SMPT tới hết hiệp, tối đa +56', trungDanh(tr, u) { const n = u.nho; if (n.nhip2 >= 56 || (n.nhip3 = (n.nhip3 || 0) + 1) < 3) return; n.nhip3 = 0; n.nhip2 = (n.nhip2 || 0) + 4; u.cs.smpt += 4 * (1 + u.cs.smptPt); } },
  // --- sinh tồn
  giapSinhMenh: {
    ten: 'Giáp Sinh Mệnh', gia: 3200, loai: 'song', nhom: 'giuMang', cs: { mau: 250, giap: 30 }, mota: 'Khi chết, hóa kén 2s rồi sống lại với 25% máu. 1 lần mỗi hiệp. Rớt vực thì vô dụng',
    chet(tr, u) { const n = u.nho; if (n.daKen || tr.ngoai(u)) return false; n.daKen = true; n.kenGiap = 2; tr.ngat(u, 'mon'); u.gay = u.bay = u.bat = null; u.quaMep = false; tr.giaiKC(u); u.dots = {}; u.khien = []; u.hoaVang = u.vang = 2; u.hienV = true; u.cao = 0; tr.nhich(u, 0, 0); tr.bao('hoaKen', { u: u.ben, x: u.x, z: u.z, giay: 2 }); return true; },
    buoc(tr, u, dt) { const n = u.nho; if (!(n.kenGiap > 0)) return; u.hienV = true; if ((n.kenGiap -= dt) > 0) { u.hoaVang = Math.max(u.hoaVang, 0.05); u.vang = Math.max(u.vang, 0.05); return; } u.hoaVang = u.vang = 0; tr.giaiKC(u); u.dots = {}; u.mau = Math.max(u.mau, 0.25 * u.mauMax); tr.bao('noKen', { u: u.ben, x: u.x, z: u.z }); },
  },
  huyetGiap: { ten: 'Huyết Giáp', gia: 3100, loai: 'song', nhom: 'giuMang', cs: { mau: 200, hutMau: 0.08, hutPhep: 0.08 }, csTheo: { vl: { smvl: 25 }, phep: { smpt: 50 } }, mota: 'Đòn chí tử chỉ để lại 1 máu; 0,5s không nhận sát thương rồi khiên 15% máu tối đa trong 2,5s. 1 lần mỗi hiệp. Rớt vực thì vô dụng', chet(tr, u) { const n = u.nho; if (n.daHuyetG || tr.ngoai(u)) return false; n.daHuyetG = true; u.mienST = 0.5; tr.bao('huyetChan', { u: u.ben, x: u.x, z: u.z }); n.huyetCho = tr.t + 0.5; return true; }, buoc(tr, u) { const n = u.nho; if (n.huyetCho && tr.t >= n.huyetCho) { n.huyetCho = 0; tr.taoKhien(u, 0.15 * u.mauMax, 2.5, true); } } },
  giapHoanTu: {
    ten: 'Giáp Hoãn Tử', gia: 3000, loai: 'song', cs: { smvl: 25, giap: 35, tangToc: 10 }, mota: '25% sát thương nhận chuyển thành chảy máu trong 3s. Hạ gục hoặc đẩy địch đập tường thì xóa phần còn lại',
    chot(tr, u, tu, ca) { if (!tu || tu === u) return ca; const H = u.nho.hoan ??= { con: 0, t: 0, dem: 0 }; H.con += 0.25 * ca; H.t = 3; return 0.75 * ca; }, dapTuong(tr, u) { u.nho.hoan = null; },
    buoc(tr, u, dt) { const n = u.nho, H = n.hoan; if (!H) return; if (tr.doi2 && tr.tuong.some(d => d.phe !== u.phe && d.guc && !d.khach && !d.trong && !(n.hoanGuc & 1 << d.ben) && (n.hoanGuc |= 1 << d.ben, d.hanTu === u.ben))) return void (n.hoan = null); if ((H.dem += dt) < 0.5) return; H.dem = 0; const v = Math.min(H.con, H.con * 0.5 / Math.max(0.5, H.t)); H.con -= v; H.t -= 0.5; if (H.t <= 0) n.hoan = null; tr.satThuong(null, u, v, 'chuan', { chieu: 'dot', xuyenKhien: true }); },
  },
  voHoMenh: { ten: 'Vòng Hộ Mệnh', gia: 2800, loai: 'song', cs: { smpt: 60, khang: 40 }, mota: 'Dưới 35% máu: khiên 140 +14/cấp +5% máu tối đa trong 3s, +15% tốc chạy (mỗi 40s)', biTrung: duoi('voHoNghi', 0.35, 40, (tr, u) => { tr.taoKhien(u, 140 + 14 * u.cap + 0.05 * u.mauMax, 3, true); u.nhanh.push({ m: 0.15, t: 3 }); }) },
  aoDaPhien: { ten: 'Áo Đá Phiến', gia: 2700, loai: 'song', cs: { mau: 400, khang: 30 }, mota: 'Một đòn gây trên 12% máu tối đa: giảm 35% sát thương đòn đó (mỗi 8s)', chot(tr, u, tu, ca) { if (ca < 0.12 * u.mauMax || tr.t < (u.nho.daPhien || 0)) return ca; u.nho.daPhien = tr.t + 8; tr.bao('daPhien', { u: u.ben, x: u.x, z: u.z }); return 0.65 * ca; } },
};
export const HINH_MOI = {
  sungBao: '🌬️', khienSinhTu: '🔰', nanhHuVo: '🦷', cungTinhTu: '🌠', kinhNguyet: '🌗', giapCuongChien: '🦺', buaTamHop: '⚒️', huyetThu: '📕', maVucChuy: '🔱', giapPhuVan: '🧿', vuotTrang: '🐾', aoChoangDem: '🌃', kiemPhuPhep: '🪄', daoNguyetThuc: '🌘', hoaTuDa: '🌺',
  luHuong: '🏺', chenThanh: '🏆', coLenh: '🚩', dayDongTam: '🪢', chuongPhanXu: '🛎️', xichKimHam: '⛓️', tuongThanh: '🏰', nhanBungNo: '💍', cauTichTu: '🔵', sachVanTrang: '📖', loiLinhHai: '💠', giapSuoiNguon: '⛲', denULinh: '🏮', daoCatMach: '🩹', sachNguyen: '📓', noTamDoc: '🦂', rangHutMach: '🧛', denDichHach: '🕯️', giapOnDich: '☣️', buaNghienGiap: '🏗️', truongXeMan: '🪡', chuongBanMai: '🌅', mienTranDay: '👑', aoHoGioi: '🥻', guongTraLe: '🪞', dongHoAnHue: '⏱️', tuVaDanLoi: '📯', giayTinhTam: '🩰', sungMaThuat: '🔫', thanhLuy: '🏯',
  huyetTamCo: '🫀', luoiGatHon: '💀', truongThoiDai: '⌛', giapVayRong: '🐉', mongSanMoi: '🦅', gangNhipPhep: '🧤', giapSinhMenh: '🌿', huyetGiap: '💉', giapHoanTu: '🕰️', voHoMenh: '📿', aoDaPhien: '🗿',
};
