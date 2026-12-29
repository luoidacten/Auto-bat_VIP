// BẢN ĐỒ NHỎ ở góc màn: sân nhìn từ trên xuống, mình, đồng đội, địch đang thấy. Lớp nền vẽ một lần rồi giữ lại. Không đụng luật đấu.
import { laDich } from './hieuung.js';
const MAU_NEN = { dau_truong_da: '#5b6472', den_sam_set: '#565a86', me_cung_nguyet: '#4d5688', rung_co_thu: '#4f5e47', dao_thien_khong: '#a9a6bd', mieng_hoa_son: '#5e4a52', ben_cang_bao_to: '#8a7159', ngai_vo_than: '#5a5872', doi_gio: '#7f9a5a', dao_rune: '#5d6a78', dong_co_gvant: '#8d8a4a', tau_lucas: '#8a6a4a', hoc_vien: '#8b93ad', xuong_co_khi: '#5d6068', dao_latter: '#7c8a94' };
export class BanDoNho {
  constructor(cha) { this.cv = document.createElement('canvas'); this.cv.id = 'bdn'; this.g = this.cv.getContext('2d'); this.cha = cha; this.nhip = 0; }
  /** Đầu trận: gắn vào HUD, vẽ lại lớp nền theo sân */
  dung(tran, avs) { this.cha.append(this.cv); this.avs = avs; const S = tran.san, k = Math.min(2, devicePixelRatio || 1) * 1.5; this.W = Math.round(S.w * 5 * k); this.H = Math.round(S.h * 5 * k); this.k = 5 * k; this.cv.width = this.W; this.cv.height = this.H; this.cv.style.setProperty('--tl', S.w / S.h); this.nen = null; this.san = S; this.nhip = 0; }
  X(x) { return (x + this.san.w / 2) * this.k; } Z(z) { return (z + this.san.h / 2) * this.k; }
  veNen(tran) {
    const S = tran.san, k = this.k, c = this.nen = document.createElement('canvas'), g = c.getContext('2d'), X = x => this.X(x), Z = z => this.Z(z); c.width = this.W; c.height = this.H; this.dauNen = this.khoa(tran);
    if (S.vuc) { g.fillStyle = '#1a2036'; g.fillRect(0, 0, c.width, c.height); } const B = tran.bien; g.fillStyle = MAU_NEN[S.id] || '#5b6472'; g.fillRect(X(-B.w), Z(-B.h), 2 * B.w * k, 2 * B.h * k);
    g.lineCap = 'round'; for (const b of S.bui || []) { g.fillStyle = '#2f4a2c'; g.beginPath(); g.arc(X(b.x), Z(b.z), b.r * k, 0, 7); g.fill(); }
    const loang = (ds, m) => { for (const q of ds || []) { g.fillStyle = m; g.beginPath(); g.arc(X(q.x), Z(q.z), q.r * k, 0, 7); g.fill(); } }, vach = (ds, m, day, net) => { g.setLineDash(net.map(v => v * k)); for (const w of ds || []) { g.strokeStyle = m; g.lineWidth = day * k; g.beginPath(); g.moveTo(X(w.x - w.dx * w.nua), Z(w.z - w.dz * w.nua)); g.lineTo(X(w.x + w.dx * w.nua), Z(w.z + w.dz * w.nua)); g.stroke(); } g.setLineDash([]); };
    loang(S.lay, 'rgba(120,84,44,.75)'); loang(S.tron, 'rgba(170,220,255,.6)'); vach(S.dong, 'rgba(224,176,74,.6)', 1.6, [0.7, 0.5]); vach(S.gai, '#d0603c', 0.8, [0.45, 0.35]);      // vũng lầy, sàn trơn, băng tải, hàng gai
    for (const w of S.tuong || []) { if (w.vo || w.xoay) continue; g.strokeStyle = w.cua ? '#b98a45' : w.thap ? 'rgba(20,22,34,.5)' : w.nut ? '#8a5a4a' : '#1b1d2c'; g.lineWidth = (w.thap ? 0.5 : 0.8) * k; g.beginPath(); g.moveTo(X(w.x - w.dx * w.nua), Z(w.z - w.dz * w.nua)); g.lineTo(X(w.x + w.dx * w.nua), Z(w.z + w.dz * w.nua)); g.stroke(); }
    g.fillStyle = '#1b1d2c'; for (const q of S.cot) if (!q.w && !q.do) { g.beginPath(); g.arc(X(q.x), Z(q.z), q.r * k, 0, 7); g.fill(); }
    for (const m of tran.may || []) { g.strokeStyle = '#8fd8ff'; g.lineWidth = 0.3 * k; g.beginPath(); g.arc(X(m.x), Z(m.z), 0.7 * k, 0, 7); g.stroke(); }
    g.strokeStyle = '#0d1020'; g.lineWidth = 0.6 * k; g.strokeRect(X(-B.w), Z(-B.h), 2 * B.w * k, 2 * B.h * k);
  }
  /** Nền phải vẽ lại khi rìa vỡ, tường vỡ, cây đổ */
  khoa(tran) { return `${tran.bien.w},${tran.bien.h},${tran.san.cotDoi || 0},${(tran.san.tuong || []).filter(w => w.vo).length},${tran.san.cot.length},${tran.san.tuong?.length || 0},${tran.san.bui?.length || 0}`; }
  tron(g, x, z, i, r, vien, mo = 1) { g.save(); g.globalAlpha = mo; g.translate(this.X(x), this.Z(z)); g.beginPath(); g.arc(0, 0, r + this.k * 0.28, 0, 7); g.fillStyle = vien; g.fill(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); const a = this.avs[i]; if (a) g.drawImage(a, -r, -r, 2 * r, 2 * r); g.restore(); }
  capNhat(tran, hinh, dt, thay, coCam) {
    this.cv.hidden = !!tran.xong || !!tran.cois?.length; if ((this.nhip -= dt) > 0 || this.cv.hidden) return; this.nhip = 0.066; if (!this.nen || this.dauNen !== this.khoa(tran)) this.veNen(tran);
    const g = this.g, k = this.k; g.clearRect(0, 0, this.W, this.H); g.drawImage(this.nen, 0, 0); g.lineCap = 'round';
    for (const w of tran.san.tuong || []) if (w.xoay && !w.vo) { g.strokeStyle = '#c3b2ff'; g.lineWidth = 0.8 * k; g.beginPath(); g.moveTo(this.X(w.x - w.dx * w.nua), this.Z(w.z - w.dz * w.nua)); g.lineTo(this.X(w.x + w.dx * w.nua), this.Z(w.z + w.dz * w.nua)); g.stroke(); }
    if (tran.lua !== null) { g.save(); g.fillStyle = 'rgba(255,110,40,.42)'; g.beginPath(); g.rect(0, 0, this.W, this.H); g.arc(this.X(0), this.Z(0), Math.max(0, tran.lua) * k, 0, 7, true); g.fill('evenodd'); g.restore(); }
    const S = tran.suong, p = this.sw?.nhin ?? null; if (S && p !== null) {
      g.save(); g.fillStyle = 'rgba(8,10,24,.42)'; g.beginPath(); g.rect(0, 0, this.W, this.H); g.fill(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(150,170,210,.16)'; for (const e of S.mat(p)) { g.beginPath(); g.arc(this.X(e.x), this.Z(e.z), e.r * k, 0, 7); g.fill(); } g.restore();
      for (const [i, c] of S.cuoi[p]) { const lau = tran.t - c.t; if (lau < 0.12 || lau > 6 || (!c.ao && this.sw.thayU(tran.tuong[i]))) continue; this.tron(g, c.x, c.z, c.ao ? tran.vat.find(v => 'v' + v.id === i)?.u : i, 1.1 * k, '#ff3b3b', Math.min(0.75, (6 - lau) / 4)); }
    }
    this.them?.(g, tran, dt);
    const R = 1.35 * k; tran.tuong.forEach((u, i) => { if (u.guc || u.trong || i >= tran.soGoc || !thay(u)) return; this.tron(g, u.x, u.z, i, R, laDich(i) ? '#ff3b3b' : u.nguoi || coCam === i ? '#7dff6a' : '#6fb4ff'); });
  }
}
