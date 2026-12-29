// MÁY MUA ĐỒ: bộ gợi ý theo vai trò, đổi món theo đối thủ, theo hiệp. Theo VAI_TRO_VA_TRANG_BI.md mục 5.
import { TUONG } from './data.js';
import { MON, NHANH, DO_MAY } from './do.js';
import { VAI, vaiCua, laPT } from './vaitro.js';
/** giày ('tuy': Thép hay Thủy Ngân tùy địch), bốn món theo thứ tự, trang bị kích hoạt, món tích theo trận */
export const BO = {
  xaVL: { giay: 'giayCuongNo', mon: ['voCuc', 'sungBao', 'xuyenTam', 'khienSinhTu'], tb: 'phongThan', tich: 'luoiGatHon' },
  xaPT: { giay: 'giayCuongNo', mon: ['nanhHuVo', 'cungTinhTu', 'muDaiPhap', 'kinhNguyet'], tb: 'sungMaThuat' },
  dauVL: { giay: 'tuy', mon: ['riuDoTe', 'giapCuongChien', 'huyetKiem', 'buaTamHop'], tb: 'riuLoc', tich: 'luoiGatHon' },
  dauPT: { giay: 'tuy', mon: ['huyetThu', 'maVucChuy', 'giapPhuVan', 'hukhong'], tb: 'daiTenLua' },
  dauHH: { giay: 'tuy', mon: ['maVucChuy', 'kiemSongSinh', 'giapPhuVan', 'giapCuongChien'], tb: 'riuLoc' },
  satVL: { giay: 'giayThuyNgan', mon: ['daoGam', 'vuotTrang', 'kiemSongSinh', 'luoiHai'], tb: 'guomTanBao' },
  satPT: { giay: 'giayPhapSu', mon: ['kiemPhuPhep', 'daoNguyetThuc', 'muDaiPhap', 'hoaTuDa'], tb: 'dongHoCat' },
  buff: { giay: 'giayTinhTam', mon: ['luHuong', 'chenThanh', 'dayDongTam', 'tiengVong'], tb: 'loiNguyen', tbKhac: ['dongHoAnHue', 'tuVaDanLoi'], tich: 'truongThoiDai' },
  dps: { giay: 'giayCuongNo', mon: ['voCuc', 'sungBao', 'xuyenTam', 'khienSinhTu'], tb: 'phongThan' },
  tank: { giay: 'tuy', mon: ['banThach', 'chuongPhanXu', 'tuongThanh', 'traiTimNui'], tb: 'gangTu', tich: 'huyetTamCo' },
  don: { giay: 'giayPhapSu', mon: ['cauTichTu', 'muDaiPhap', 'nhanBungNo', 'hukhong'], tb: 'dongHoCat', tich: 'truongThoiDai' },
  ria: { giay: 'giayTinhTam', mon: ['sachVanTrang', 'matNa', 'denULinh', 'hukhong'], tb: 'dongHoCat', tich: 'truongThoiDai' },
};
const HOI = new Set(['dracula', 'olivia', 'rinne', 'boran', 'ariston', 'gorm', 'regina', 'lan', 'cassia', 'mochi', 'augustus', 'livor']);                 // địch hồi máu nhiều
/** Địch sống nhờ khiên: mua đồ có Phá Khiên */
const KHIEN = new Set(['justus', 'lyra', 'olivia', 'lan', 'aria', 'regina', 'boran', 'borg', 'galo', 'roxie', 'bachdiep', 'july']), MON_KHIEN = new Set(['khienSinhTu', 'huyetKiem', 'thanhLuy', 'tuongThanh', 'voHoMenh', 'vuotTrang', 'huyetGiap', 'mienTranDay', 'aoHoGioi', 'tuVaDanLoi']);
/** Món giảm hồi máu hợp vai: [món mới, món cũ], bốc một trong hai để trận nào cũng khác */
const CHAN_HOI = { dps: ['noTamDoc', 'daoCatMach'], xaVL: ['noTamDoc', 'daoCatMach'], xaPT: ['noTamDoc', 'sachNguyen'], dauVL: ['rangHutMach', 'daoCatMach'], dauHH: ['rangHutMach', 'denDichHach'], satVL: ['rangHutMach', 'daoCatMach'], dauPT: ['denDichHach', 'giapOnDich'], satPT: ['denDichHach', 'sachNguyen'], don: ['denDichHach', 'sachNguyen'], ria: ['denDichHach', 'sachNguyen'], buff: ['giapOnDich', 'denDichHach'], tank: ['giapOnDich', 'giapGai'] };
const TU_SONG = new Set(['valerius', 'boran', 'regina', 'cassia']);                                                   // đã có cách thoát chết riêng
const coNhanh = (b, id) => Object.entries(b.nhanh || {}).some(([c, i]) => NHANH[b.id]?.[c]?.[i]?.id === id);
/** Ngoại lệ theo tướng: sửa danh sách bốn món; trả về ghi đè { tb, giay, tich } nếu có */
const RIENG = {
  gideon: () => ({ mon: ['riuDoTe', 'banThach', 'chuongPhanXu', 'tuongThanh'] }),                            // không hưởng tốc đánh, đổi thành sát thương: lên SMVL trước
  clint: () => ({ mon: ['huyetKiem', 'riuDoTe', 'giapCuongChien', 'buaTamHop'] }),
  raven: b => ({ mon: ['voCuc', 'xuyenTam', 'dietKhongLo', coNhanh(b, 'bangLon') ? 'sungBao' : 'luoiHai'] }),
  sniper: () => ({ mon: ['voCuc', 'dietKhongLo', 'xuyenTam', 'khienSinhTu'] }),
  helsa: b => coNhanh(b, 'bongDemH') ? { mon: ['nanhHuVo', 'cungTinhTu', 'muDaiPhap', 'daoNguyetThuc'] } : null,
  gorm: (b, o) => ({ mon: ['giapPhuVan', 'huyetThu', 'maVucChuy', o.khang >= 80 ? 'hukhong' : 'traiTimNui'], tich: 'huyetTamCo' }),
  regina: (b, o) => ({ mon: o.vd ? ['dayDongTam', 'banThach', 'tuongThanh', 'aoTinhLinh'] : ['banThach', 'buaTamHop', 'chuongPhanXu', 'giapCuongChien'] }),                       // Solo không có ai để che: cần đồ gây sát thương, không thì đánh dai mãi không xong
  lan: (b, o) => ({ mon: o.vd ? ['luHuong', 'chenThanh', 'sachVanTrang', 'tiengVong'] : ['matNa', 'sachVanTrang', 'denULinh', 'hukhong'], tich: 'truongThoiDai' }),                    // Solo không có ai để buff: cần Sức mạnh phép và Tăng tốc chiêu
  cresia: () => ({ giay: 'giayPhapSu', mon: ['kiemPhuPhep', 'daoNguyetThuc', 'muDaiPhap', 'hukhong'], tb: 'daiTenLua' }),
  lazarus: () => ({ giay: 'giayTinhTam', mon: ['coLenh', 'sachVanTrang', 'matNa', 'hukhong'], tb: 'dongHoCat' }),
  arthur: b => ({ giay: (b.cap || 0) % 2 ? 'giayThep' : 'giayThuyNgan', mon: ['kiemSongSinh', 'giapCuongChien', 'huyetKiem', 'luoiHai'], tb: 'riuLoc' }),
  belphegor: () => ({ giay: 'giayPhapSu', mon: ['cauTichTu', 'muDaiPhap', 'nhanBungNo', 'hukhong'], tb: 'dongHoCat' }),
  zafir: () => ({ giay: 'giayThuyNgan', mon: ['daoGam', 'luoiHai', 'vuotTrang', 'kiemSongSinh'], tb: 'guomTanBao' }),
  lucy: () => ({ giay: 'giayCuongNo', mon: ['voCuc', 'sungBao', 'vuotTrang', 'khienSinhTu'], tb: 'phongThan' }),                                                 // chí mạng và tốc chạy đều thành Né
  grimm: () => ({ giay: 'giayPhapSu', mon: ['kiemPhuPhep', 'daoNguyetThuc', 'muDaiPhap', 'hukhong'], tb: 'daiTenLua' }),
  so7: () => ({ giay: 'giayThuyNgan', mon: ['luoiHai', 'kiemSongSinh', 'vuotTrang', 'huyetKiem'], tb: 'guomTanBao' }),                                            // Ma Đao bỏ qua giáp sẵn rồi, không mua xuyên giáp
  kestrel: () => ({ giay: 'giayCuongNo', mon: ['voCuc', 'sungBao', 'dietKhongLo', 'khienSinhTu'], tb: 'phongThan' }),
  euclid: () => ({ mon: ['kiemPhuPhep', 'muDaiPhap', 'hukhong', 'daoNguyetThuc'] }),
  pactum: (b, o) => { const chac = (b.nhoTran?.pcVat || 0) * 0.003 > 0.4; return o.vd ? { giay: 'giayTinhTam', mon: ['voCuc', 'dayDongTam', chac ? 'dietKhongLo' : 'sungBao', 'khienSinhTu'], tb: 'tuVaDanLoi' } : { mon: ['voCuc', chac ? 'dietKhongLo' : 'sungBao', 'xuyenTam', 'khienSinhTu'] }; },
  yamada: () => ({ mon: ['riuDoTe', 'huyetKiem', 'giapCuongChien', 'luoiHai'] }),
  livor: () => ({ mon: ['maVucChuy', 'giapPhuVan', 'hukhong', 'traiTimNui'] }),
  augustus: () => ({ mon: ['tuongThanh', 'banThach', 'chuongPhanXu', 'traiTimNui'] }),
  antony: (b, o) => ({ mon: ['loiLinhHai', 'sachVanTrang', o.sat ? 'giapSuoiNguon' : 'muDaiPhap', 'hukhong'], tich: null }),
  khan: () => ({ mon: ['riuDoTe', 'huyetKiem', 'giapCuongChien', 'buaTamHop'] }),
  yuki: () => ({ mon: ['nanhHuVo', 'cungTinhTu', 'kinhNguyet', 'muDaiPhap'] }),
  minh: () => ({ mon: ['voCuc', 'xuyenTam', 'sungBao', 'khienSinhTu'] }),
  mochi: (b, o) => ({ mon: o.vd ? ['luHuong', 'chuongBanMai', 'aoHoGioi', 'chenThanh'] : ['matNa', 'sachVanTrang', 'denULinh', 'hukhong'] }),                          // như Lan: Solo không có ai để buff
  aria: () => ({ mon: ['coLenh', 'luHuong', 'chenThanh', 'tiengVong'] }),
  roxie: () => ({ mon: ['coLenh', 'matNa', 'denULinh', 'hukhong'] }),
  victoria: () => ({ mon: ['coLenh', 'dietKhongLo', 'xuyenTam', 'dayDongTam'], tb: 'guomTanBao', tich: null }),
};
/** Vài nét tính cách mua sắm, bốc một lần rồi giữ cả trận để kế hoạch không nhảy lung tung */
export const bocTinh = rnd => ({ tich: rnd() < 0.35, o: rnd() < 0.5 ? 0 : 1, tb: rnd() < 0.3, giaySom: rnd() < 0.5, doi: rnd() < 0.75, giu: rnd() < 0.65, tbM: Math.floor(rnd() * 3) });
/** Hỗ trợ: món hợp cách cứu người của từng tướng (chỗ thứ hai và thứ tư) */
const BUFF_MOI = { olivia: ['chuongBanMai', 'mienTranDay'], lyra: ['mienTranDay', 'aoHoGioi'], justus: ['aoHoGioi', 'chuongBanMai'], lan: ['chuongBanMai', 'aoHoGioi'], aria: ['aoHoGioi', 'chuongBanMai'] };
const TINH_GOI_Y = { tich: false, o: 0, tb: false, giaySom: true, doi: true, giu: true, tbM: 0 };
/** Danh sách nên mua, xếp theo thứ tự. dich: các đối thủ {id, phai, daThay}; hiep: số hiệp đã qua; thua: đang bị dẫn */
export function boDo(b, { hiep = 0, cap = 3, vuc = false, dich = [], vd = false, thua = false } = {}, T = TINH_GOI_Y) {
  if (DO_MAY[b.id].mon) return DO_MAY[b.id].mon;                                                             // công cụ cân bằng muốn ép đồ
  const vai = vaiCua(b.id, b.phai), pt = laPT(b.id, b.phai), nhom = VAI[vai].nhom, so = (d, k) => { const c = TUONG[d.id].chiso[k]; return c[0] + c[1] * (cap - 1) + (d.daThay || []).reduce((s, x) => s + (MON[x].cs[k] || 0), 0); };
  const vaiD = dich.map(d => vaiCua(d.id, d.phai)), o = { vd, sat: vaiD.some(v => VAI[v].nhom === 'sat' || VAI[v].nhom === 'dau'), giap: Math.max(0, ...dich.map(d => so(d, 'giap'))), khang: Math.max(0, ...dich.map(d => so(d, 'khang'))) };
  const R = { ...BO[vai], ...RIENG[b.id]?.(b, o) }, m = [...R.mon], co = x => b.tui?.includes(x), dat = (i, x) => { if (!m.includes(x) && !co(m[i])) m[i] = x; };
  const dichPT = dich.length > 0 && dich.every(d => laPT(d.id, d.phai)), dichDanh = vaiD.some(v => v === 'xaVL' || v === 'dauVL' || v === 'xaPT'), dichDon = vaiD.some(v => v === 'don' || VAI[v].nhom === 'sat'), day = dich.reduce((s, d) => s + Object.values(TUONG[d.id].chieu).filter(c => c.day >= 1.5).length, 0);
  if (T.doi && dich.length) {
    if (vai === 'tank' && dichDanh && m.includes('chuongPhanXu')) m[m.indexOf('chuongPhanXu')] = 'xichKimHam';
    const hoiNhieu = b.id !== 'helsa' && dich.some(d => HOI.has(d.id) || d.daThay?.some(x => ['huyetKiem', 'huyetThu', 'rangHutMach', 'chuongBanMai', 'mienTranDay'].includes(x))), khienNhieu = dich.some(d => KHIEN.has(d.id) || (d.daThay || []).filter(x => MON_KHIEN.has(x)).length > 1);
    if (hoiNhieu) dat(1, CHAN_HOI[vai][T.o]);
    if (khienNhieu && vai !== 'tank' && vai !== 'buff') { const x = pt ? 'truongXeMan' : 'buaNghienGiap'; if (!pt && m.includes('riuDoTe') && !co('riuDoTe')) m[m.indexOf('riuDoTe')] = x; else if (pt || !co('riuDoTe')) dat(2, x); }
    else if (hoiNhieu); else if (!pt && vai !== 'tank' && o.giap >= 120) dat(2, nhom === 'dau' ? 'riuDoTe' : 'xuyenTam'); else if (pt && o.khang >= 100) dat(2, 'hukhong');
    else if (vai === 'tank') dat(2, dichPT ? 'khienPhuThuy' : 'giapGai'); else if (vai === 'satVL' && dichPT) dat(2, 'aoChoangDem');
    if (dichDon) dat(3, vai === 'tank' ? 'aoDaPhien' : pt ? 'voHoMenh' : 'giapHoanTu');
  }
  if (vai === 'buff' && T.doi && !RIENG[b.id]) { const [x, y] = BUFF_MOI[b.id] || ['chuongBanMai', 'guongTraLe']; if (T.o) dat(1, x); if (!vd) dat(3, 'guongTraLe'); else dat(3, y); }
  const tb = R.tbKhac && T.tbM ? R.tbKhac[T.tbM - 1] : R.tb;
  const coTich = R.tich && co(R.tich); if (R.tich && !coTich && T.tich && hiep < 2 && !vaiD.some(v => VAI[v].nhom === 'sat')) dat(T.o, R.tich);
  if (T.giu && (hiep >= 3 || thua) && !TU_SONG.has(b.id) && !(vuc && day >= 2)) dat(3, nhom === 'dau' || nhom === 'sat' ? 'huyetGiap' : 'giapSinhMenh');
  const giay = T.doi && vuc && day >= 2 ? 'giayDinh' : R.giay === 'tuy' ? (dichPT ? 'giayThuyNgan' : 'giayThep') : R.giay;
  return [...new Set([m[0], ...(T.tb ? [tb] : []), m[1], ...(T.giaySom ? [giay] : []), m[2], giay, m[3], tb])];
}
