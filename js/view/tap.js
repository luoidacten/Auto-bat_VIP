// BẢNG ĐẤU TẬP: thu gọn thì là một nút và hàng nút biến hình của tướng mình, mở ra thì chỉnh được cả hai bên. Luật nằm ở js/sim/tap.js.
import { dsBien, bienHinh, epChieu, O_CHIEU } from '../sim/tap.js';
import { hinhO } from './giaodien.js';
import { CO } from './avatar.js';
const MAU = [[1, 'Đầy'], [0.5, '50%'], [0.25, '25%'], [0.05, '5%']], KIEU = [['yen', 'Đứng yên'], ['chay', 'Chạy vòng'], ['may', 'Đánh lại']];
const CONG = [['khongChet', 'Không chết', 'Hết máu thì còn 1, rớt vực thì về giữa sân'], ['tuHoi', 'Tự hồi máu', 'Ba giây không trúng đòn là hồi đầy'], ['khongHoi', 'Không hồi chiêu', 'Chiêu, phép và trang bị dùng được liên tục, mana luôn đủ']];

export class BangTap {
  /** tran(), ban(): trận và bàn tập hiện tại. lai({ben, nut}): dựng lại trận rồi bấm nút đó. sam(): mở màn đồ và nhánh */
  constructor(e, { tran, ban, keu, lai, sam, anh }) {
    Object.assign(this, { e, tran, ban, keu, lai, sam, anh, mo: false, i: 0, xet: 0 });
    e.addEventListener('click', q => { const b = q.target.closest('button'); if (!b || !this.tran()) return; keu('bam'); this.lam(b.dataset.l, b.dataset.v); b.blur(); });
  }
  dung(co) { this.e.hidden = !co; document.body.classList.toggle('dangtap', co); if (co) this.ve(); }
  lam(l, v) {
    const t = this.tran(), B = this.ban(), i = l === 'nhanh' ? 0 : this.i, u = t.tuong[i], T = B.ben[i].tap;
    if (l === 'mo') this.mo = !this.mo; else if (l === 'ben') this.i = +v; else if (l === 'sam') return this.sam(); else if (l === 'lai') return this.lai();
    else if (l === 'bien' || l === 'nhanh') { const r = bienHinh(t, u, dsBien(u)[+v]); if (r === 'lai') return this.lai({ ben: i, nut: +v }); }
    else if (l === 'tung') epChieu(t, u, v); else if (l === 'mau') { if (u.mau > 0) u.mau = Math.max(1, u.mauMax * v); }
    else if (l === 'kieu') { T.kieu = v; u.dungYen = v === 'yen'; } else if (l === 'cong') T[v] = !T[v]; else if (l === 'san') t.sanYen = B.sanYen = !B.sanYen;
    else if (l === 'cho') t.tuong.slice(0, t.soGoc).forEach((x, k) => { if (x.mau > 0 && !x.trongBung) { x.bay = x.bat = null; x.x = x.x0 = k ? 2 : -2.5; x.z = x.z0 = 0; t.nhich(x, 0, 0); } });
    this.ve();
  }
  nutBien(u, l) { return dsBien(u).map((o, k) => `<button data-l="${l}" data-v="${k}" aria-pressed="${!!o.dang?.(u)}" title="${o.ten}"><em>${o.hinh}</em><span>${o.ten}</span></button>`).join(''); }
  ve() {
    const t = this.tran(), B = this.ban(); if (!t || !B) return; const u = t.tuong[this.i], T = B.ben[this.i].tap, cu = this.e.querySelector('.ruot')?.scrollTop; this.e.classList.toggle('mo', this.mo); this.dau = this.dauVet();
    if (!this.mo) { this.e.innerHTML = `<button class="cua" data-l="mo"><em>🎯</em><span>Bảng tập</span></button><div class="nhanhtap">${this.nutBien(t.tuong[0], 'nhanh')}</div>`; return; }
    const chieu = O_CHIEU.filter(k => u.gt.chieu[k]).map(k => `<button data-l="tung" data-v="${k}" title="${u.gt.chieu[k].ten}">${hinhO(u.id, u.gt.chieu[k].kieu)}<kbd>${k.toUpperCase()}</kbd></button>`).join('');
    this.e.innerHTML = `<header>${t.tuong.slice(0, t.soGoc).map((x, k) => `<button data-l="ben" data-v="${k}" class="${k ? 'dich' : 'ban'}" aria-pressed="${k === this.i}"><canvas width="64" height="64"></canvas><span><small>${k ? 'Địch' : 'Mình'}</small>${x.gt.ten}</span></button>`).join('')}<button class="dongtap" data-l="mo" aria-label="Thu gọn">✕</button></header><div class="ruot">
      <h4>Biến hình, nạp nhanh</h4><div class="bien">${this.nutBien(u, 'bien')}</div>
      ${this.i ? `<h4>Bắt địch tung chiêu</h4><div class="tung">${chieu}</div><h4>Địch làm gì</h4><div class="day">${KIEU.map(([k, s]) => `<button data-l="kieu" data-v="${k}" aria-pressed="${T.kieu === k}">${s}</button>`).join('')}</div>` : ''}
      <h4>Máu</h4><div class="day">${MAU.map(([k, s]) => `<button data-l="mau" data-v="${k}">${s}</button>`).join('')}</div>
      <div class="cong">${CONG.map(([k, s, m]) => `<button data-l="cong" data-v="${k}" role="switch" aria-checked="${T[k]}" title="${m}"><i></i>${s}</button>`).join('')}<button data-l="san" role="switch" aria-checked="${B.sanYen}" title="Không vòng lửa, đá lở, sóng, rìa vỡ"><i></i>Sân yên</button></div>
      </div><footer><button class="chinh" data-l="sam">Cấp, nhánh, đồ</button><button data-l="cho">Về chỗ cũ</button><button data-l="lai">Dựng lại</button></footer>`;
    this.e.querySelectorAll('header canvas').forEach((c, k) => { const a = this.anh[t.tuong[k].idGoc]?.[0]; if (a) c.getContext('2d').drawImage(a, 0, 0, CO, CO, 0, 0, 64, 64); }); if (cu) this.e.querySelector('.ruot').scrollTop = cu;
  }
  /** Tướng đổi dạng thì bộ chiêu và nút đang sáng đổi theo: có khác mới vẽ lại */
  dauVet() { const t = this.tran(), u = t.tuong[this.mo ? this.i : 0]; return u.id + (u.dang || '') + dsBien(u).map(o => o.dang?.(u) ? 1 : 0).join('') + (this.mo ? O_CHIEU.map(k => u.gt.chieu[k]?.kieu).join() : ''); }
  cap(dt) { if (this.e.hidden || (this.xet -= dt) > 0) return; this.xet = 0.2; if (this.dauVet() !== this.dau) this.ve(); }
}
