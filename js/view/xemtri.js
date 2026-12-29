// MÀN HÌNH XEM MÁY NGHĨ GÌ (AI_SUONG_MU.md mục 10): bản đồ nghi ngờ nóng lạnh, trạng thái, ba việc điểm cao nhất, máu máy tin cạnh máu thật, đường định đi.
// Chỉ đọc. Bật ở màn Tạm dừng, chạm vào bảng để đổi phe.
import { TEN_TT } from '../sim/maysuong.js';
import { TUONG } from '../sim/data.js';
import { NUT, TEN_NUT, TAM } from '../sim/tinhcach.js';
const TEN_VIEC = { danh: 'Đánh', truy: 'Truy', do: 'Dò', rut: 'Rút', rinh: 'Rình', hoa: 'Hoa Sinh Mệnh', cay: 'Cây Sự Sống', suc: 'Cây Sức Mạnh', da: 'Đá Tỏa Sáng', bay: 'Dùng bẫy', pha: 'Phá địch ăn hoa', nap: 'Về chỗ an toàn', rune: 'Giành rune', nhay: 'Nhảy giếng gió', nhat: 'Nhặt đồ', cong: 'Đi cổng', quai: 'Đánh quái', huAnh: 'Nấp hư ảnh' }, ten = u => TUONG[u.idGoc || u.id]?.ten || u.id;
export class XemTri {
  constructor() {
    this.phe = 1; this.bat = location.search.includes('tri'); this.dem = 0; const g = this.goc = document.createElement('div'); g.id = 'xemtri'; g.hidden = true; g.innerHTML = '<header></header><canvas width="320" height="232"></canvas><pre></pre>'; document.body.append(g);
    g.addEventListener('pointerdown', e => { e.stopPropagation(); this.phe ^= 1; this.dem = 0; }); this.cv = g.querySelector('canvas'); this.g = this.cv.getContext('2d'); this.chu = g.querySelector('pre'); this.dau = g.querySelector('header');
  }
  doi() { this.bat = !this.bat; return this.bat; }
  capNhat(tran, dt) {
    const co = this.bat && !!tran?.tri && !tran.xong; if (this.goc.hidden === co) this.goc.hidden = !co; if (!co || (this.dem -= dt) > 0) return; this.dem = 0.1; const T = tran.tri[this.phe] || tran.tri[this.phe ^= 1]; if (!T) return;
    const g = this.g, S = tran.san, k = Math.min(this.cv.width / S.w, this.cv.height / S.h), X = x => this.cv.width / 2 + x * k, Z = z => this.cv.height / 2 + z * k; g.fillStyle = '#10131f'; g.fillRect(0, 0, this.cv.width, this.cv.height); this.dau.textContent = `🧠 Máy phe ${this.phe ? 'đỏ' : 'xanh'} (${{ de: 'Dễ', vua: 'Vừa', kho: 'Khó' }[T.kho]}) · chạm để đổi phe`;
    const hs = [...T.hs.values()].filter(h => !h.chet); let M = 0; for (const h of hs) if (!h.thay) for (const v of h.G) if (v > M) M = v; if (M) for (let c = 0; c < T.n; c++) { let v = 0; for (const h of hs) if (!h.thay) v = Math.max(v, h.G[c]); if (v < M * 0.02) continue; const p = T.o(c), q = Math.sqrt(v / M); g.fillStyle = `hsla(${240 - 240 * q},95%,55%,${0.25 + q * 0.6})`; g.fillRect(X(p.x - 0.5), Z(p.z - 0.5), k + 0.5, k + 0.5); }
    g.strokeStyle = '#7fd08a'; for (const b of S.bui || []) { g.beginPath(); g.arc(X(b.x), Z(b.z), b.r * k, 0, 7); g.stroke(); } g.fillStyle = '#c9d2ee'; for (const c of S.cot) { g.beginPath(); g.arc(X(c.x), Z(c.z), c.r * k, 0, 7); g.fill(); } g.lineWidth = 3; for (const w of S.tuong || []) if (!w.vo) { g.strokeStyle = w.thap ? '#6d7694' : '#c9d2ee'; g.beginPath(); g.moveTo(X(w.x - w.dx * w.nua), Z(w.z - w.dz * w.nua)); g.lineTo(X(w.x + w.dx * w.nua), Z(w.z + w.dz * w.nua)); g.stroke(); } g.lineWidth = 1.5;
    let chu = ''; for (const u of tran.tuong) if (u.phe === this.phe && u.mau > 0) {
      g.fillStyle = '#5fe03a'; g.beginPath(); g.arc(X(u.x), Z(u.z), 5, 0, 7); g.fill(); const q = T.nguoi.get(u.ben); if (!q) continue; if (q.viec !== 'danh' && q.duong?.length) { g.strokeStyle = '#ffd84a'; g.beginPath(); g.moveTo(X(u.x), Z(u.z)); for (const p of q.duong) g.lineTo(X(p.x), Z(p.z)); g.stroke(); }
      const e = q.nap || q.toi; if (e && q.viec !== 'danh') { g.strokeStyle = '#ffd84a'; g.beginPath(); g.arc(X(e.x), Z(e.z), 7, 0, 7); g.stroke(); }
      chu += `${ten(u)}: ${TEN_TT[q.tt] || q.tt}${q.soi ? ' (soi bụi)' : ''} · thế ${(q.the ?? 1).toFixed(2)}\n  ${q.ds.slice(0, 3).map(x => `${TEN_VIEC[x.k] || x.k} ${Math.round(x.d)}`).join(' · ')}\n`;
      if (u.tc) chu += `  ${NUT.map(k => `${TEN_NUT[k]} ${Math.round(u.tc.n[k])}`).join(' ')}${u.tc.tam ? ' · ' + TAM[u.tc.tam.k].ten : ''}${u.tc.pu ? ` · phản ứng ${u.tc.pu.k}` : ''}\n`;
    }
    for (const h of T.hs.values()) { const d = h.o; if (h.chet) continue; g.strokeStyle = '#fff'; g.beginPath(); g.arc(X(d.x), Z(d.z), 5, 0, 7); g.stroke(); const p = T.diem(h); g.strokeStyle = '#ff3b3b'; g.beginPath(); g.moveTo(X(p.x) - 5, Z(p.z) - 5); g.lineTo(X(p.x) + 5, Z(p.z) + 5); g.moveTo(X(p.x) + 5, Z(p.z) - 5); g.lineTo(X(p.x) - 5, Z(p.z) + 5); g.stroke(); chu += `→ ${ten(d)}: ${h.thay ? 'đang thấy' : `khuất ${(tran.t - h.t).toFixed(1)}s, vùng ${T.rong(h).toFixed(1)} đv`} · tin ${Math.round(T.mauTin(h))} máu (thật ${Math.round(d.mau)})\n`; }
    const nd = tran.nao?.[this.phe]; if (nd?.cau) chu += `Cả đội: ${nd.cau} (${nd.ct}), thế ${nd.the}\n`;
    this.chu.textContent = chu + 'Chấm xanh: mình · vòng trắng: địch thật · ✕ đỏ: chỗ máy đoán';
  }
}
