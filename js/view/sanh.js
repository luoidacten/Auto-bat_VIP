// SẢNH: thẻ chế độ chơi, nhóm vai trò, thẻ chọn sân. Chỉ dựng hình và chữ; việc bấm vào đâu thì làm gì nằm ở main.js.
import { SAN, TUONG } from '../sim/data.js';
import { VAI, VAI_TUONG } from '../sim/vaitro.js';
import { nenSplash } from './anh.js';

/** Bốn chế độ chơi một máy. tuong: tranh của ai làm nền thẻ */
export const CHE_DO = {
  tay: { ten: 'Tự điều khiển', ngan: 'Tự cầm tướng, đấu 5 hiệp', tuong: 'ryoma' },
  solo: { ten: 'Huấn luyện viên', ngan: 'Tướng tự đánh, bạn mua đồ và ra lệnh', tuong: 'victoria' },
  vodai: { ten: 'Võ Đài 2v2', ngan: 'Bốn đội, đội trụ cuối cùng thắng', tuong: 'chrono' },
  thu: { ten: 'Đấu Tập', ngan: 'Thử mọi chiêu, mọi dạng biến hình', tuong: 'roxie' },
};
export const CHE_MANG = { ten: 'Chơi mạng', ngan: 'Đấu với bạn bè bằng mã 4 số', tuong: 'wukong' };
const the = (t, thuoc) => `<button ${thuoc} class="cd"><i style="${nenSplash(t.tuong)}"></i><span><b>${t.ten}</b><small>${t.ngan}</small></span></button>`;
export const theCheDo = () => Object.entries(CHE_DO).map(([k, t]) => the(t, `value="${k}"`)).join('');
export const theMang = () => the(CHE_MANG, 'id="nmang"');

/** Tên vai trò đọc là hiểu (trong luật vẫn dùng tên ngắn VL, PT, SP) */
export const VAI_RO = { xaVL: 'Xạ thủ vật lý', xaPT: 'Xạ thủ phép', dauVL: 'Đấu sĩ vật lý', dauPT: 'Đấu sĩ phép', dauHH: 'Đấu sĩ hỗn hợp', satVL: 'Sát thủ vật lý', satPT: 'Sát thủ phép', buff: 'Hỗ trợ', dps: 'Hỗ trợ gây sát thương', tank: 'Đỡ đòn', don: 'Pháp sư dồn sát thương', ria: 'Pháp sư cấu rỉa' };
export const vaiRo = id => VAI_RO[VAI_TUONG[id]] || TUONG[id]?.vai || '';
/** Sáu nhóm để lọc: sáu nút có hình thay cho mười hai nút viết tắt */
export const nhomVai = id => { const v = VAI_TUONG[id]; return v === 'dps' ? 'buff' : v === 'buff' || v === 'tank' ? v : VAI[v]?.nhom; };
const net = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const HINH_VAI = {
  xa: net('<path d="M6 3c11 1 14 4 15 15M6 3 4 5m17 13-2 2M6 3l15 15M3 21 14 10m0 0h-4m4 0v4"/>'),
  dau: net('<path d="m4 4 11 11m-3 3 6-6m-2 4 4 4M20 4 9 15m3 3-6-6m2 4-4 4"/>'),
  sat: net('<path d="M20 3 9 11l4 4 7-12zM7.5 9.5l7 7M9.5 14.5 4 20"/>'),
  phap: net('<path d="M12 2.5 14 9l6.5 2-6.5 2-2 6.5-2-6.5-6.5-2L10 9zM19 17v4m-2-2h4"/>'),
  buff: net('<path d="M12 20.5C5 16 3 12.5 3 9.200 3 6.5 5 4.5 7.400 4.5c1.900 0 3.600 1.100 4.600 2.900 1-1.800 2.700-2.900 4.600-2.900C19 4.5 21 6.5 21 9.200c0 3.300-2 6.800-9 11.300zM12 9v6m-3-3h6"/>'),
  tank: net('<path d="M12 2.5 20 5.5v6c0 5-3.200 8.200-8 10-4.800-1.800-8-5-8-10v-6zM12 7v9m-3.5-5.5h7"/>'),
};
export const TEN_NHOM = { '': 'Tất cả', xa: 'Xạ thủ', dau: 'Đấu sĩ', sat: 'Sát thủ', phap: 'Pháp sư', buff: 'Hỗ trợ', tank: 'Đỡ đòn' };
/** Dãy nút lọc. nut(khóa) trả về thuộc tính của nút (value hoặc data-…) */
export const locVaiTro = (ds, chon, nut) => Object.entries(TEN_NHOM).map(([k, t]) => `<button ${nut(k)} aria-pressed="${k === chon}">${HINH_VAI[k] || ''}${t} <small>${k ? ds.filter(id => nhomVai(id) === k).length : ds.length}</small></button>`).join('');

/** Bỏ dấu để gõ "loi minh" cũng ra Lôi Minh */
export const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/** Chọn một sân là chọn sân mở màn; các hiệp sau tự sang sân khác (xepSan) */
const NET = { dau_truong_da: 'Tường mọc chông', den_sam_set: 'Rào điện nối cột', me_cung_nguyet: 'Mê cung tự quay', dao_thien_khong: 'Mây giẫm là sụp', mieng_hoa_son: 'Dung nham ngập sân', ben_cang_bao_to: 'Sóng thần quét', rung_co_thu: 'Chặt cây đè địch', ngai_vo_than: 'Giữ Ấn, tượng chém', xuong_co_khi: 'Băng chuyền ngược nhau', doi_gio: 'Gió đổi hướng', tau_lucas: 'Boong tàu nghiêng', dao_rune: 'Giành bệ rune', hoc_vien: 'Hai tia quét vòng', dong_co_gvant: 'Đốt cỏ cao', dao_latter: 'Giếng gió bay qua', vien_cong_nghe: 'Máy quét lộ hết', dao_quy: 'Hư ảnh, bão tối' };
const loaiSan = s => s.id === 'ngai_vo_than' ? 'Nửa tường nửa vực' : s.vuc ? 'Có vực, dễ rớt' : 'Có tường chắn';
export const theSan = chon => `<button value="ngau" data-ten="Ngẫu nhiên" aria-pressed="${chon === 'ngau'}" class="ngaus"><i></i><b>Ngẫu nhiên</b><small>Mỗi hiệp một sân</small></button>` + Object.values(SAN).map(s => `<button value="${s.id}" data-ten="${s.ten}" aria-pressed="${chon === s.id}" class="${s.voDai ? 'chivd' : ''}" ${s.voDai ? 'hidden' : ''}><i style="background-image:url(anh/san/${s.id}.webp)"></i><b>${s.ten}</b><small title="${s.y}">${NET[s.id] || loaiSan(s)}${s.vuc ? ' · có vực' : ''}</small></button>`).join('');
export const theCam = chon => `<button value="" data-ten="Không" aria-pressed="${!chon}">Không cấm</button>` + Object.values(SAN).map(s => `<button value="${s.id}" data-ten="${s.ten}" aria-pressed="${chon === s.id}" class="${s.voDai ? 'chivd' : ''}" ${s.voDai ? 'hidden' : ''}>${s.ten}</button>`).join('');
