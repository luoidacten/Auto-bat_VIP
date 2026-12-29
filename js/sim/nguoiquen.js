// NGƯỜI QUEN GẶP NHAU (PHAN_UNG_TUONG.md mục 4). Chỉ đổi nút tính cách, không đổi chỉ số. maytinh.js gọi một lần khi dựng tính cách.
import { NUT } from './tinhcach.js';
export const NHA = ['percy', 'elara', 'lucy', 'aria'], QUY = ['dracula', 'cassia', 'livor', 'gorm', 'belphegor', 'pactum', 'death'], TOI = ['gorm', 'aurelion', 'livor', 'pactum', 'belphegor'], KICH = ['alice', 'mirage', 'joker'];
const cap = (a, b, x, y) => (a === x && b === y) || (a === y && b === x), co = (d, a) => d.includes(a);
/** Mỗi dòng: hai tướng a, b có hợp không; ban: nút Bạn của a khi cùng đội (số có dấu cộng dồn, `=` là đặt thẳng); dich: a đổi gì khi gặp b ở phe kia. nhuong: mấy giây đầu chỉ thủ; loi: đánh người này trước; khongLui: mấy giây đầu không rút */
const QUEN = [
  { hop: (a, b) => co(NHA, a) && co(NHA, b), ban: '=10', dich: { nut: { duoi: -3 }, nhuong: 2 } },
  { hop: (a, b) => cap(a, b, 'alice', 'luca'), ban: '=10', dich: { nut: { tham: -3, gan: 2 } } },
  { hop: (a, b) => a === 'dahlia' && co(KICH, b), ban: -3, dich: { nut: { duoi: 3 }, loi: true } },
  { hop: (a, b) => b === 'dahlia' && co(KICH, a), ban: -3 },
  { hop: (a, b) => a === 'helsa' && co(QUY, b), ban: -3, dich: { nut: { gan: 2, duoi: 3 } } },
  { hop: (a, b) => b === 'helsa' && co(QUY, a), ban: -3 },
  { hop: (a, b) => co(TOI, a) && co(TOI, b), ban: '=1', dich: { nut: { gan: 2 } } },
  { hop: (a, b) => cap(a, b, 'arthur', 'aurelion'), ban: -2, dich: { nut: { gan: 3 }, khongLui: 5 } },
];
/** Gắn vào X (u.tc): X.lech.ban khi có bạn quen, X.voi[ben] khi địch là người quen */
export function gapQuen(tran, u, X) {
  const id = u.idGoc || u.id; X.voi = {};
  for (const e of tran.tuong.slice(0, tran.soGoc)) {
    if (e === u) continue; const k = e.idGoc || e.id, V = X.voi[e.ben] = { nut: {} }; let coQ = false;
    if (k === id) { if (e.phe === u.phe) { delete X.voi[e.ben]; continue; } const n = NUT[Math.floor(tran.rnd() * NUT.length)]; X.lech[n] = (X.lech[n] || 0) + (tran.rnd() < 0.5 ? 2 : -2); }              // hai bản của cùng một tướng: lệch một nút để không soi gương nhau
    else for (const q of QUEN) if (q.hop(id, k)) { if (e.phe === u.phe) { if (q.ban !== undefined) X.lech.ban = typeof q.ban === 'string' ? +q.ban.slice(1) - X.goc[5] : (X.lech.ban || 0) + q.ban; } else if (q.dich) { const D = q.dich; coQ = true; for (const n in D.nut) V.nut[n] = (V.nut[n] || 0) + D.nut[n]; V.nhuong = D.nhuong || V.nhuong; V.loi ||= D.loi; V.khongLui = D.khongLui || V.khongLui; } }
    if (!coQ) delete X.voi[e.ben];
  }
}
