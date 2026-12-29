// SẢNH CHƠI MẠNG: tạo phòng, vào phòng bằng mã 4 số, chọn ghế và tướng, bấm Sẵn sàng. Không đụng tới luật.
import { TUONG, SAN } from '../sim/data.js';
import { TEN_DOI, TEN_XANH } from '../sim/vodai.js';
import { nenSplash } from './anh.js';
import { locVaiTro, nhomVai } from './sanh.js';
const sach = s => String(s ?? '').replace(/[<>&"'`\\]/g, '');
export const TEN_KIEU = { solo: 'Đấu đơn 1v1', vodai: 'Võ Đài 2v2' }, TEN_TAY = { tay: 'Tự đánh', hlv: 'Huấn luyện viên' };
const KHO = { de: 'Dễ', vua: 'Vừa', kho: 'Khó' }, tenDoi = d => d ? TEN_DOI[d][0] : TEN_XANH;

export class SanhPhong {
  /** gui(tin), dong(): về sảnh chính. tuong(): tướng đang chọn ở sảnh. ve(canvas): vẽ chân dung vào canvas có data-cd */
  constructor(e, { mang, keu, dong, tuong, ds, ve }) {
    Object.assign(this, { e, mang, keu, dong, tuong, ds, veAnh: ve, P: null, loi: '', vai: '', dc: undefined, ma: '' }); try { this.ten = localStorage.getItem('ab_ten') || ''; } catch { this.ten = ''; }
    e.addEventListener('click', q => { const b = q.target.closest('[data-l]'); if (!b || b.disabled) return; keu('bam'); this.lam(b.dataset.l, b.dataset.v, b); });
    e.addEventListener('input', q => { const i = q.target; if (i.name === 'ten') { this.ten = sach(i.value).slice(0, 14); try { localStorage.setItem('ab_ten', this.ten); } catch { /* như trên */ } } else if (i.name === 'ma') { this.ma = i.value = i.value.replace(/\D/g, '').slice(0, 4); this.loi = ''; if (this.ma.length === 4) this.lam('vao'); } });
    e.addEventListener('change', q => { if (q.target.name === 'ten' && this.P) mang.gui({ k: 'doi', ten: this.tenGui }); }); e.addEventListener('submit', q => { q.preventDefault(); this.lam('vao'); });
  }
  get tenGui() { return this.ten.trim() || 'Người chơi'; }
  get toi() { return this.P?.nguoi.find(n => n.so === this.P.toi); }
  get laChu() { return this.P && this.P.chu === this.P.toi; }
  /** ma: vào thẳng phòng này (mở từ đường dẫn bạn gửi) */
  mo(ma = '') {
    this.hien = true; this.e.hidden = false; this.loi = ''; this.mang.mo(); if (this.dc === undefined) { this.dc = null; fetch('/diachi').then(r => r.json()).then(d => { this.dc = d; this.ve(); }).catch(() => { this.dc = { mang: true, url: null }; this.ve(); }); }
    this.ve(); if (ma && !this.P) { this.ma = ma; this.lam('vao'); }
  }
  an() { this.hien = false; this.e.hidden = true; }
  lam(l, v) {
    const G = m => this.mang.gui(m, true), P = this.P;
    if (l === 'tao') { this.dangCho = true; G({ k: 'tao', ten: this.tenGui, tuong: this.tuong(), cfg: { che: v, kieu: 'tay', kho: 'vua', san: 'ngau' } }); } else if (l === 'vao') { if (this.ma.length !== 4) this.loi = 'Mã phòng có 4 chữ số.'; else { this.dangCho = true; G({ k: 'vao', ma: this.ma, ten: this.tenGui, tuong: this.tuong() }); } }
    else if (l === 've') return this.dong(); else if (l === 'roi') { this.P = null; this.mang.roi(); this.mang.mo(); } else if (l === 'tuong') G({ k: 'doi', tuong: v, san: false }); else if (l === 'ghe') G({ k: 'doi', ghe: +v }); else if (l === 'san') G({ k: 'doi', san: !this.toi.san }); else if (l === 'vai') { this.vai = v; this.cuon = 0; }
    else if (l === 'bd') G({ k: 'bd' }); else if (l === 'chep') { const u = this.link; (navigator.clipboard?.writeText(u) || Promise.reject()).then(() => this.bao('Đã chép đường dẫn'), () => this.bao(u)); return; }
    else if (l === 'cfg') { const [k, x] = v.split(':'); G({ k: 'cfg', cfg: { ...P.cfg, [k]: x } }); } this.ve();
  }
  /** Đường dẫn để bạn bè bấm vào là tới đúng phòng */
  get link() { const g = !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) ? location.origin : this.dc?.url; return g ? `${g}/#${this.P.ma}` : ''; }
  bao(s) { this.loi = s; clearTimeout(this.henLoi); this.henLoi = setTimeout(() => { this.loi = ''; if (this.hien) this.ve(); }, 6000); if (this.hien) this.ve(); }
  /** Tin của máy chủ lúc đang ở sảnh phòng */
  nhan(m) { this.dangCho = false; if (m.k === 'phong') { this.P = m; if (!this.P.dang) this.loi = this.loi && /chép|http/.test(this.loi) ? this.loi : ''; } else if (m.k === 'loi') { if (m.ma === 'mat') this.P = null; this.bao(m.chu); } if (this.hien) this.ve(); }
  ve() {
    const cu = this.e.querySelector('.luoitu')?.scrollTop, act = document.activeElement?.name, o = act && this.e.contains(document.activeElement) ? document.activeElement.selectionStart : null; this.P ? this.vePhong() : this.veCua(); const l = this.e.querySelector('.luoitu'); if (l) l.scrollTop = this.cuon ?? cu ?? 0; this.cuon = undefined; this.veAnh(this.e); if (act) { const i = this.e.querySelector(`[name="${act}"]`); if (i) { i.focus(); if (o !== null) i.setSelectionRange(o, o); } }
  }
  get tinhTrang() { return this.mang.noi ? '' : `<p class="matmang">⚡ ${this.mang.lan > 2 ? 'Không nối được máy chủ. Hãy chắc là cửa sổ CHOI_VOI_BAN đang mở.' : 'Đang nối máy chủ…'}</p>`; }
  veCua() {
    const mot = this.dc && !this.dc.mang && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    this.e.innerHTML = `<div class="hop ph cua"><header><h2>Chơi mạng</h2><button data-l="ve">Về sảnh</button></header>${this.tinhTrang}
      <label class="oten">Tên của bạn <input name="ten" maxlength="14" autocomplete="off" placeholder="Người chơi" value="${sach(this.ten)}"></label>
      <div class="haicua"><section><h3>Tạo phòng mới</h3><p class="mo">Bạn nhận mã 4 số để đọc cho bạn bè.</p><button class="chinh" data-l="tao" data-v="solo">Đấu đơn 1v1</button><button data-l="tao" data-v="vodai">Võ Đài 2v2, tới 8 người</button></section>
      <form><h3>Vào phòng của bạn bè</h3><p class="mo">Gõ đủ 4 số là vào luôn.</p><input name="ma" inputmode="numeric" autocomplete="off" placeholder="0000" value="${this.ma}" aria-label="Mã phòng"><button type="submit" ${this.ma.length === 4 ? '' : 'disabled'}>${this.dangCho ? 'Đang vào…' : 'Vào phòng'}</button></form></div>
      ${this.loi ? `<p class="loiph" role="alert">${sach(this.loi)}</p>` : ''}${mot ? '<p class="ghichu">Game đang mở cho riêng máy này. Muốn máy khác vào được thì đóng cửa sổ game rồi bấm đúp <b>CHOI_VOI_BAN.bat</b>.</p>' : '<p class="ghichu">Các máy cần dùng chung một mạng Wi-Fi, hoặc cùng mở một địa chỉ của game trên mạng.</p>'}</div>`;
  }
  ghe(i, vd) {
    const P = this.P, n = P.nguoi.find(x => x.ghe === i), toi = n && n.so === P.toi, ban = vd && P.nguoi.find(x => x.ghe === (i ^ 1)); if (!n) return `<button class="ghe trong" data-l="ghe" data-v="${i}"><em>🤖</em><span><b>Máy</b><small>${vd ? 'Ngồi đây' : 'Chạm để ngồi đây'}</small></span></button>`;
    const t = TUONG[n.tuong], trung = ban && ban.tuong === n.tuong && i & 1; return `<div class="ghe${toi ? ' toi' : ''}${n.san || n.so === P.chu ? ' san' : ''}"><canvas data-cd="${t ? n.tuong : ''}"></canvas><span><b>${sach(n.ten)}${n.so === P.chu ? ' 👑' : ''}</b><small>${trung ? 'trùng tướng, sẽ đổi' : t ? t.ten : 'chưa chọn'}</small></span><i>${!n.noi ? '⚡' : n.so === P.chu ? '' : n.san ? '✓' : '…'}</i></div>`;
  }
  vePhong() {
    const P = this.P, vd = P.cfg.che === 'vodai', T = this.toi, chu = this.laChu, ban = vd && T ? P.nguoi.find(x => x.ghe === (T.ghe ^ 1))?.tuong : null, cho = P.nguoi.filter(n => n.so !== P.chu && !n.san && n.noi), cap = (k, ten, ds) => `<label>${ten} ${chu ? `<select data-cfg="${k}">${Object.entries(ds).map(([v, s]) => `<option value="${v}" ${P.cfg[k] === v ? 'selected' : ''}>${s}</option>`).join('')}</select>` : `<b>${ds[P.cfg[k]] || ''}</b>`}</label>`;
    const sans = { ngau: 'Ngẫu nhiên', ...Object.fromEntries(Object.entries(SAN).filter(([, s]) => vd || !s.voDai).map(([k, s]) => [k, s.ten])) };
    this.e.innerHTML = `<div class="hop ph trongph${vd ? ' vd' : ''}"><header><h2>Phòng <mark>${P.ma}</mark></h2>${this.link ? `<button data-l="chep" class="chep" title="Chép đường dẫn">${this.link.replace(/^https?:\/\//, '')} ⧉</button>` : '<span class="mo chep">Mở CHOI_VOI_BAN.bat để máy khác vào được</span>'}<button data-l="roi">Rời phòng</button></header>${this.tinhTrang}
      <div class="cotghe">${vd ? [0, 1, 2, 3].map(d => `<div class="doiph" style="--m:${TEN_DOI[d][1]}"><h4>${tenDoi(d)}</h4>${this.ghe(d * 2, 1)}${this.ghe(d * 2 + 1, 1)}</div>`).join('') : `${this.ghe(0)}<b class="vsph">VS</b>${this.ghe(1)}`}</div>
      <div class="cfgph">${cap('che', 'Kiểu', TEN_KIEU)}${cap('kieu', 'Cách chơi', TEN_TAY)}${cap('san', 'Sân mở màn', sans)}${vd || P.nguoi.length < 2 ? cap('kho', 'Máy', KHO) : ''}</div>
      <div class="chonph"><div class="loc">${locVaiTro(this.ds, this.vai, k => `data-l="vai" data-v="${k}"`)}</div><div class="luoitu">${this.ds.filter(k => !this.vai || nhomVai(k) === this.vai).map(k => `<button data-l="tuong" data-v="${k}" aria-pressed="${T?.tuong === k}" ${k === ban ? 'disabled' : ''}><canvas data-cd="${k}"></canvas><span>${TUONG[k].ten}</span></button>`).join('')}</div></div>
      <footer><div class="toiph" style="${TUONG[T?.tuong] ? nenSplash(T.tuong) : ''}"><b>${TUONG[T?.tuong]?.ten || ''}</b></div>${this.loi ? `<p class="loiph" role="alert">${sach(this.loi)}</p>` : `<p class="mo">${chu ? P.nguoi.length < 2 ? 'Đang chờ bạn bè. Vào luôn cũng được, máy sẽ ngồi chỗ trống.' : cho.length ? `Chờ ${cho.map(n => sach(n.ten)).join(', ')} bấm Sẵn sàng.` : 'Mọi người đã sẵn sàng.' : T?.san ? 'Chờ chủ phòng bấm Bắt đầu.' : 'Chọn tướng rồi bấm Sẵn sàng.'}</p>`}
      ${chu ? `<button class="chinh" data-l="bd" ${cho.length || !this.mang.noi ? 'disabled' : ''}>Bắt đầu</button>` : `<button class="chinh" data-l="san" aria-pressed="${!!T?.san}">${T?.san ? 'Chưa xong, chọn lại' : 'Sẵn sàng'}</button>`}</footer></div>`;
    for (const s of this.e.querySelectorAll('select')) s.onchange = () => { this.keu('bam'); this.lam('cfg', `${s.dataset.cfg}:${s.value}`); };
  }
}
