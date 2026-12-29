// BẢNG CHỈ SỐ: giữ Tab (điện thoại chạm nút bảng) để xem. Phe mình bên trái, địch bên phải như Liên Quân; mỗi tướng có avatar, đồ, phép, mạng hạ, chỉ số.
// Trên màn chỉ còn thanh máu trên đầu tướng. Thẻ của từng tướng do giaodien.js giữ (máu, avatar sáu biến thể), file này lo khung, số và mở đóng.
import { laDich } from './hieuung.js';
import { MON } from '../sim/do.js';
import { iconDo } from './icon.js';
import { tenPhim } from '../tuychinh.js';
const $ = (t, l, h = '') => { const e = document.createElement(t); if (l) e.className = l; e.innerHTML = h; return e; };
const so = v => Math.round(v).toLocaleString('vi-VN'), le = (v, n = 2) => v.toFixed(n).replace('.', ','), pt = v => Math.round(v * 100) + '%';
const net = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
/** [nhãn, màu, hình, lấy số] */
const CS = [
  ['Công vật lý', '#ff9a4a', '<path d="M19.500 3 9 13.500M20 3h-4.500M20 3v4.500M6 12l6 6M9.500 15.500 4.500 20.500"/>', c => so(c.smvl)],
  ['Công phép', '#a08cff', '<path d="m12 2.500 2.300 7.200 7.200 2.300-7.200 2.300L12 21.500l-2.300-7.200L2.500 12l7.200-2.300z"/>', c => so(c.smpt || 0)],
  ['Giáp', '#f2c65c', '<path d="M12 3 20 6v5.500c0 4.800-3.200 7.900-8 9.700-4.800-1.800-8-4.900-8-9.700V6z"/>', c => so(c.giap)],
  ['Kháng phép', '#7ad0ff', '<path d="M12 3 20 6v5.500c0 4.800-3.200 7.900-8 9.700-4.800-1.800-8-4.900-8-9.700V6zM12 7.500l3.200 4.200-3.200 4.200-3.200-4.200z"/>', c => so(c.khang)],
  ['Tốc đánh', '#ffe07a', '<path d="M13.500 2.500 5 13.500h5.500L9.500 21.500 19 10h-6z"/>', c => le(c.tocDanh)],
  ['Chí mạng', '#ff6a5a', '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>', c => pt(c.chiMang || 0)],
  ['Hút máu', '#ff5a7a', '<path d="M12 3c4 5 6 7.800 6 11a6 6 0 0 1-12 0c0-3.200 2-6 6-11z"/>', c => pt(Math.max(c.hutMau || 0, c.hutPhep || 0))],
  ['Tốc chạy', '#8df0a0', '<path d="M4 18h15.500c0-2.500-2-3.600-4.500-4.200L10.500 11V4.500H4zM12.500 9.500 15 8"/>', c => le(c.tocChay, 1)],
];
export class BangSo {
  constructor(goc) {
    this.g = goc; this.mo = false; this.nhip = 0;
    goc.addEventListener('click', () => this.dat(false));      // điện thoại: chạm đâu cũng đóng (máy tính thì bảng không chặn chuột)
  }
  dat(v) { v = !!v && !!this.tran && !this.tran.xong; if (v === this.mo) return; this.mo = v; this.g.hidden = !v; this.nhip = 0; this.khiDoi?.(v); }
  /** ten: tên hai bên; the: các thẻ tướng theo số bên; thang: số hiệp đã thắng trước hiệp này (Solo) */
  dung(tran, the, { hiep = '', thang = null, doi = null } = {}) {
    this.tran = tran; this.the = the; this.dat(false); this.g.innerHTML = ''; const D = tran.tuong.slice(0, tran.soGoc), b4 = D.length > 2; this.co = null; this.kda = D.map(u => ({ h: thang ? thang[+laDich(u.ben)] : 0, c: thang ? thang[+!laDich(u.ben)] : 0, cuu: 0 }));
    const dau = l => { const t = doi ? (l ? doi.b : doi.a) : null; return `<div class="bsd ${l ? 'dich' : 'ban'}"><b${t ? ` style="color:${t.mau}"` : ''}>${t ? (l && doi.ma ? 'Bóng Ma ' : '') + t.ten : l ? 'Đối thủ' : 'Phe ta'}</b><em></em>${t && !(l && doi.ma) ? `<i>❤ ${t.hp}</i>` : ''}</div>`; };
    const k = $('div', 'bsk' + (b4 ? ' bon' : ''), `<header>${dau(0)}<div class="bsgi"><b>0:00</b><small>${[doi ? `Vòng ${doi.vong}` : hiep, tran.san.ten].filter(Boolean).join(' · ')}</small></div>${dau(1)}</header><section class="ban"></section><section class="dich"></section><footer><span>Buông <kbd>${tenPhim('Tab')}</kbd> để đóng</span><span class="bsx">Chạm vào bảng để đóng</span></footer>`);
    this.diem = k.querySelectorAll('.bsd em'); this.gio = k.querySelector('.bsgi b'); const [A, B] = k.querySelectorAll('section');
    this.o = the.map((t, i) => {
      const u = D[i], do6 = u.do.filter(q => MON[q].loai !== 'tb'), tb = u.do.filter(q => MON[q].loai === 'tb'), ds = [...do6, ...tb], gia = u.do.reduce((s, q) => s + (MON[q].gia || 0), 0);
      const kda = $('div', 'bskda', '<b></b><i>/</i><b></b><i>/</i><b></b><small>Hạ / Gục / Cứu</small>'), do_ = $('div', 'bsdo', Array.from({ length: Math.max(6, ds.length) }, (_, j) => ds[j] ? `<span title="${MON[ds[j]].ten}">${iconDo(ds[j])}</span>` : '<span class="tr"></span>').join('') + (gia ? `<small>${so(gia)} vàng đồ</small>` : ''));
      const cs = $('div', 'bscs', CS.map(([n, m, h]) => `<span title="${n}" style="--m:${m}">${net(h)}<b></b><small>${n}</small></span>`).join('')), st = $('div', 'bsst', '<p><small>Sát thương gây ra</small><u><i></i></u><b></b></p><p><small>Máu đã mất</small><u><i></i></u><b></b></p>');
      t.e.querySelector('.bsi').after(kda); t.e.append(do_); if (t.chieu) t.e.append(t.chieu); t.e.append(cs, st); (laDich(i) ? B : A).append(t.e); return { u, kda: kda.querySelectorAll('b'), cs: cs.querySelectorAll('b'), st: st.querySelectorAll('i'), sb: st.querySelectorAll('b') };
    });
    this.g.append(k); this.g.hidden = true;
  }
  /** Có tướng vừa gục: ai đánh nhát cuối thì được tính mạng */
  ghiHa(u) { const K = this.kda; if (!K?.[u.ben]) return; K[u.ben].c++; const h = u.hanTu ?? u.gucTu, d = K[h] && this.tran.tuong[h].phe !== u.phe ? h : this.tran.tuong.findIndex((q, i) => i < this.tran.soGoc && q.phe !== u.phe && q.mau > 0); if (K[d]) K[d].h++; this.nhip = 0; }
  ghiCuu(i) { if (this.kda?.[i]) this.kda[i].cuu++; this.nhip = 0; }
  /** Địch ở ngoài tầm nhìn thì giữ số thấy lần cuối */
  capNhat(tran, dt, thay) {
    if (!this.mo) return; if (tran.xong) return this.dat(false); if ((this.nhip -= dt) > 0) return; this.nhip = 0.2; const O = this.o, G = Math.max(1, ...O.map(o => o.u.gayRa)), M = Math.max(1, ...O.map(o => o.u.matMau)), t = Math.floor(tran.t);
    const dat = (e, v) => { if (e.textContent !== v) e.textContent = v; }; dat(this.gio, `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`); [0, 1].forEach(l => dat(this.diem[l], String(this.kda.reduce((s, k, i) => s + (+laDich(i) === l ? k.h : 0), 0))));
    O.forEach((o, i) => { const k = this.kda[i], u = o.u; [k.h, k.c, k.cuu].forEach((v, j) => dat(o.kda[j], String(v))); if (!o.co || thay(u)) { o.co = true; CS.forEach((c, j) => dat(o.cs[j], c[3](u.cs))); } o.st[0].style.width = u.gayRa / G * 100 + '%'; o.st[1].style.width = u.matMau / M * 100 + '%'; dat(o.sb[0], so(u.gayRa)); dat(o.sb[1], so(u.matMau)); });
  }
}
