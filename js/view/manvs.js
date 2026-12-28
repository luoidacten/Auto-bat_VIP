// MÀN VS: splash hai bên trượt vào, chữ VS nổ ở giữa. Tự tắt sau 2,6 giây, chạm hoặc bấm phím bất kỳ để bỏ qua.
import { TUONG } from '../sim/data.js';
import { nenSplash, splash } from './anh.js';
import { vaiRo } from './sanh.js';
export function manVS(e, { ds, ten, san, che, keu, xong }) {
  const nua = (ids, l) => `<div class="nua ${l}${ids.length > 1 ? ' hai' : ''}">${ids.map(id => `<div class="tam" style="${nenSplash(id)}"></div>`).join('')}<div class="nhan">${ten ? `<small>${ten[l === 'a' ? 0 : 1]}</small>` : `<small>${vaiRo(ids[0])}</small>`}<b>${ids.map(id => TUONG[id].ten).join('<br>')}</b></div></div>`;
  e.innerHTML = nua(ds[0], 'a') + nua(ds[1], 'b') + `<div class="vach"></div><div class="chuvs">VS</div><div class="chanvs"><b>${che}</b><span>${san}</span></div>`; e.hidden = false; keu('thang');
  let het = false, t = 0; const dong = () => { if (het) return; het = true; clearTimeout(t); removeEventListener('keydown', dong, true); e.classList.add('tan'); xong(); setTimeout(() => { e.hidden = true; e.classList.remove('tan'); e.innerHTML = ''; }, 260); };
  // đợi hai splash tải xong và khung hình đầu vẽ xong rồi mới đếm giờ, máy chậm vẫn kịp nhìn
  const anh = ds.flat().map(id => { const u = splash(id); if (!u) return 0; const i = new Image(); i.src = u; return i.decode().catch(() => 0); });
  Promise.race([Promise.all(anh), new Promise(r => setTimeout(r, 2500))]).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (!het) t = setTimeout(dong, 2400); }))); e.onpointerdown = ev => { ev.preventDefault(); ev.stopPropagation(); dong(); }; setTimeout(() => { if (!het) addEventListener('keydown', dong, true); }, 150);
}
