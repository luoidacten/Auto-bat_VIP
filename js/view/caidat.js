// MÀN CÀI ĐẶT: chung (tiếng, hình), nút chạm (kéo chỗ, chỉnh cỡ, độ mờ), phím bấm. Lưu ở tuychinh.js.
import { MAC_DINH, TEN_NUT, choNut, heNut, datNut, xoaNut, moNut, moCan, datMo, donVi, VIEC, phimCua, tenMa, ganPhim, xoaPhim } from '../tuychinh.js';
import { HINH_DANH } from './giaodien.js';

const CONG_TAC = [['am', 'Âm thanh', 'Tiếng đánh, tiếng chiêu'], ['rung', 'Rung màn hình', 'Rung khi trúng đòn nặng'], ['chop', 'Chớp sáng', 'Tắt nếu dễ chói mắt'], ['day', 'Đủ hiệu ứng', 'Tắt cho máy yếu'], ['tamd', 'Vòng tầm đánh', 'Điện thoại: hiện khi bấm nút đánh thường, giữ thì hiện mãi'], ['gio', 'Đếm 30 giây chuẩn bị', 'Tắt để mua đồ thong thả'], ['vs', 'Màn VS trước trận', 'Hai tranh đối đầu lúc vào trận'], ['ngang', 'Điện thoại luôn nằm ngang', 'Tự toàn màn hình và xoay ngang khi cầm dọc']];
const HINH_NUT = { danh: HINH_DANH.gan, s1: '1', s2: '2', s3: '3', s4: 'R', p: 'P', phep: '✦', phep2: '✦', tb: '⬢', tb2: '⬢', huy: '✕', khoa: '◎', can: '<i></i>' };


export class CaiDat {
  /** doi(): báo cho trận biết nút hoặc phím vừa đổi. cham(): máy có màn cảm ứng không */
  constructor(e, sua, { keu, doi, cham }) {
    Object.assign(this, { e, s: sua, keu, doi, cham, muc: 'chung', cho: null, chon: 'danh' });
    e.innerHTML = `<div class="hop cdat"><header><h2>Cài đặt</h2><nav class="nhom">${[['chung', 'Chung'], ['nut', 'Nút chạm'], ['phim', 'Phím bấm']].map(([k, t]) => `<button data-muc="${k}">${t}</button>`).join('')}</nav><button data-l="dong" class="dongcd" aria-label="Đóng cài đặt">✕</button></header>
      <div class="muc" data-o="chung">${CONG_TAC.map(([k, t, m]) => `<label class="gat"><span><b>${t}</b><small>${m}</small></span><input type="checkbox" data-tuy="${k}" checked><i></i></label>`).join('')}<label class="gat"><span><b>Góc nhìn trên điện thoại</b><small>Camera đứng gần hay xa tướng</small></span><select id="gocnhin"><option value="gan">Gần</option><option value="vua" selected>Vừa</option><option value="xa">Xa</option></select></label><button data-l="toanman" class="gat"><span><b>Toàn màn hình</b><small>Bật hoặc tắt</small></span><b class="mui">⛶</b></button></div>
      <div class="muc" data-o="nut"><p>Kéo từng nút tới chỗ bạn thích, chỉnh to nhỏ và độ mờ. Cầm ngang và cầm dọc được lưu riêng.</p><button data-l="sua" class="chinh">Sắp xếp nút</button><button data-l="macdinh">Trả nút về mặc định</button></div>
      <div class="muc" data-o="phim"><p>Bấm vào một ô rồi bấm phím muốn dùng. Hai việc trùng phím thì tự đổi chỗ cho nhau.</p><div class="dsphim"></div><button data-l="phimgoc">Trả phím về mặc định</button></div></div>`;
    e.addEventListener('click', q => { if (q.target === e) return this.dong(); const b = q.target.closest('button'); if (!b) return; keu('bam'); if (b.dataset.muc) return this.mo(b.dataset.muc); if (b.dataset.g) { this.cho = this.cho === b.dataset.g ? null : b.dataset.g; return this.vePhim(); } const l = b.dataset.l; if (l === 'dong') this.dong(); else if (l === 'sua') this.moSua(); else if (l === 'macdinh') { xoaNut(); doi(); b.textContent = 'Đã trả về mặc định'; } else if (l === 'phimgoc') { xoaPhim(); this.cho = null; this.vePhim(); doi(); } else if (l === 'toanman') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => 0); } });
    addEventListener('keydown', q => {                                                 // bắt phím trước trận và trước mọi nút khác
      if (!this.s.hidden) { if (q.code === 'Escape') { this.xong(); } q.stopImmediatePropagation(); return; } if (e.hidden) return; if (this.cho) { q.preventDefault(); q.stopImmediatePropagation(); if (q.code !== 'Escape') { ganPhim(this.cho, q.code); doi(); } this.cho = null; this.vePhim(); return; } if (q.code === 'Escape') { q.stopImmediatePropagation(); this.dong(); }
    }, true);
    this.dungSua(); addEventListener('resize', () => { if (!this.s.hidden) this.veSua(); });
  }
  get hien() { return !this.e.hidden || !this.s.hidden; }
  mo(muc = this.muc) { this.muc = muc; this.cho = null; this.e.hidden = false; for (const b of this.e.querySelectorAll('[data-muc]')) b.setAttribute('aria-pressed', b.dataset.muc === muc); for (const o of this.e.querySelectorAll('.muc')) o.hidden = o.dataset.o !== muc; this.e.querySelector('[data-l=macdinh]').textContent = 'Trả nút về mặc định'; this.vePhim(); }
  dong() { this.e.hidden = true; this.cho = null; this.khiDong?.(); }
  vePhim() { this.e.querySelector('.dsphim').innerHTML = VIEC.map(([g, t]) => `<button data-g="${g}" class="${this.cho === g ? 'doi' : ''}"><span>${t}</span><kbd>${this.cho === g ? 'Bấm phím…' : tenMa(phimCua(g)) || 'Chưa gán'}</kbd></button>`).join(''); }

  // ---------- màn kéo nút ----------
  dungSua() {
    const s = this.s; s.innerHTML = `<div class="nuts">${Object.keys(MAC_DINH).map(k => `<button type="button" data-k="${k}" class="sn ${k}" aria-label="${TEN_NUT[k]}">${HINH_NUT[k]}</button>`).join('')}</div>
      <div class="thanhsua"><b></b><label>Cỡ <input type="range" name="co" min="60" max="170" step="5"><output></output></label><label>Độ rõ <input type="range" name="mo" min="25" max="100" step="5"><output></output></label><p></p><div><button data-l="motnut">Trả nút này</button><button data-l="het">Trả tất cả</button><button data-l="xong" class="chinh">Xong</button></div></div>`;
    const T = s.querySelector('.thanhsua'); this.eTen = T.querySelector('b'); this.eBao = T.querySelector('p'); this.eCo = T.querySelector('[name=co]'); this.eMo = T.querySelector('[name=mo]');
    let keo = null; const N = s.querySelector('.nuts');
    N.addEventListener('pointerdown', q => { const b = q.target.closest('.sn'); if (!b) return; q.preventDefault(); b.setPointerCapture(q.pointerId); const k = b.dataset.k, c = choNut(k); this.chon = k; keo = { id: q.pointerId, k, x: q.clientX, y: q.clientY, cx: c.x, cy: c.y }; this.veSua(); });
    N.addEventListener('pointermove', q => { if (keo?.id !== q.pointerId) return; const u = donVi(), dx = (q.clientX - keo.x) / u, dy = (q.clientY - keo.y) / u; datNut(keo.k, { x: Math.round(keo.cx + (keo.k === 'can' ? dx : -dx)), y: Math.round(keo.cy - dy) }); this.veSua(); });
    const tha = q => { if (keo?.id === q.pointerId) { const c = choNut(keo.k); datNut(keo.k, { x: c.x, y: c.y }); keo = null; this.veSua(); } }; N.addEventListener('pointerup', tha); N.addEventListener('pointercancel', tha);
    this.eCo.addEventListener('input', () => { datNut(this.chon, { k: this.eCo.value / 100 }); this.veSua(); }); this.eMo.addEventListener('input', () => { datMo(this.eMo.value / 100, this.chon === 'can'); this.veSua(); });
    T.addEventListener('click', q => { const l = q.target.closest('button')?.dataset.l; if (!l) return; this.keu('bam'); if (l === 'xong') this.xong(); else if (l === 'het') { xoaNut(); this.veSua(); } else { const m = MAC_DINH[this.chon]; datNut(this.chon, { x: m.x, y: m.y, k: 1 }); this.veSua(); } });
  }
  moSua() { this.e.hidden = true; this.s.hidden = false; this.veSua(); }
  xong() { this.s.hidden = true; this.doi(); this.mo('nut'); }
  veSua() {
    const u = donVi(), W = innerWidth, H = innerHeight, C = {}; for (const b of this.s.querySelectorAll('.sn')) { const k = b.dataset.k, c = choNut(k), x = k === 'can' ? c.x * u : W - c.x * u, y = H - c.y * u, r = c.co * u / 2; C[k] = { x, y, r }; Object.assign(b.style, { left: x - r + 'px', top: y - r + 'px', width: r * 2 + 'px', height: r * 2 + 'px', fontSize: r * 0.8 + 'px', opacity: k === 'huy' ? 0.9 : k === 'can' ? moCan() : moNut() }); b.classList.toggle('chon', k === this.chon); }
    const dinh = new Set(), chieu = ['s1', 's2', 's3', 's4', 'p'], xa = (a, b) => Math.hypot(C[a].x - C[b].x, C[a].y - C[b].y), ks = Object.keys(C).filter(k => k !== 'huy'); let huy = false;
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) if (xa(ks[i], ks[j]) < C[ks[i]].r + C[ks[j]].r - 1) { dinh.add(ks[i]); dinh.add(ks[j]); } for (const k of chieu) if (xa(k, 'huy') < 55 * u) { huy = true; dinh.add(k); dinh.add('huy'); }
    for (const b of this.s.querySelectorAll('.sn')) b.classList.toggle('dinh', dinh.has(b.dataset.k));
    const k = this.chon; this.eTen.textContent = TEN_NUT[k]; this.eCo.value = Math.round(heNut(k) * 100); this.eCo.nextElementSibling.textContent = this.eCo.value + '%'; this.eMo.value = Math.round((k === 'can' ? moCan() : moNut()) * 100); this.eMo.nextElementSibling.textContent = this.eMo.value + '%';
    const bao = huy ? 'Vùng hủy ✕ quá gần nút chiêu, kéo ngắm dễ bị hủy nhầm.' : dinh.size ? 'Có nút đè lên nhau, viền đỏ.' : 'Kéo nút để dời. Chạm một nút để chỉnh cỡ.'; this.eBao.textContent = bao; this.eBao.classList.toggle('do', !!dinh.size);
    // thanh chỉnh tự né sang nửa trên hoặc giữa để không đè nút đang chọn
    this.s.classList.toggle('duoi', C[k].y < H * 0.42 && W > H);
  }
}
