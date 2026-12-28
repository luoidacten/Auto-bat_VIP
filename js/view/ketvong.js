// Bảng kết quả một vòng Võ Đài: bốn đội, máu đội còn lại, ai vừa mất bao nhiêu, và hạng khi đã xong.
import { TUONG } from '../sim/data.js';
import { LOI_NC } from '../sim/loinc.js';
export const HANG = { 1: '🏆', 2: '🥈', 3: '🥉', 4: '4️⃣' };
/** Vẽ chân dung vào các canvas có data-cd */
export function veCD(goc, anh) { for (const c of goc.querySelectorAll('canvas[data-cd]')) { const a = anh[c.dataset.cd]?.[0]; c.width = c.height = 64; if (a) c.getContext('2d').drawImage(a, 0, 0, 64, 64); } }
const doi2 = d => d.ben.map(b => `<canvas data-cd="${b.id}" title="${TUONG[b.id].ten}${b.loiNC.length ? ': ' + b.loiNC.map(k => LOI_NC[k].ten).join(', ') : ''}"></canvas>`).join('');
/** Danh sách đội xếp theo máu, dùng cho cả màn chuẩn bị */
export function bangDoi(VO, { hp0 = null, gon = false, ta = 0 } = {}) {
  return `<div class="bdoi${gon ? ' gon' : ''}">${VO.doi.slice().sort((a, b) => (a.hang || 0) - (b.hang || 0) || b.hp - a.hp).sort((a, b) => (b.hp > 0) - (a.hp > 0)).map(d => {
    const mat = hp0 ? Math.max(0, hp0[d.so] - d.hp) : 0; return `<div class="dd${d.hp <= 0 ? ' loai' : ''}${d.so === ta ? ' ta' : ''}" style="--m:${d.mau}"><span class="cd">${doi2(d)}</span><b>${d.hang ? HANG[d.hang] + ' ' : ''}${d.ten}</b><i class="hp"><s style="width:${hp0 ? hp0[d.so] : d.hp}%"></s><u style="width:${d.hp}%"></u></i><em>${d.hp > 0 ? d.hp : 'loại'}${mat ? `<small>−${mat}</small>` : ''}</em></div>`; }).join('')}</div>`;
}
export function veKetVong(k, { VO, tran, tk, w, vong, hp0, cap2, het, anh, ta = 0, phe = 0 }) {
  const D = VO.doi[ta], cua = cap2.find(q => q.a === ta || (q.b === ta && !q.ma)), c = cua || cap2[0], kia = cap2.find(q => q !== c), hang = D.hang;
  k.querySelector('h2').textContent = het ? (VO.xong.thang === ta ? 'Đội bạn vô địch Võ Đài!' : `Đội bạn dừng ở hạng ${hang}`) : `Vòng ${vong}: ${w === null ? 'hai bên cùng gục' : !cua ? VO.doi[w ? c.b : c.a].ten + ' thắng' : w === phe ? 'đội bạn thắng' : 'đội bạn thua'}`;
  const DS = tran.tuong.slice(0, tran.soGoc), nhat = Math.max(...DS.map(u => u.gayRa)); const tt = kia ? (kia.kq === null ? 'hòa' : kia.kq === 0 ? 'thắng' : 'thua') : '';
  k.querySelector('table').innerHTML = `<tr><td>${bangDoi(VO, { hp0, ta })}${kia ? `<p class="mo kia">Trận bên kia: ${VO.doi[kia.a].ten} ${tt} ${kia.ma ? 'Bóng Ma của ' : ''}${VO.doi[kia.b].ten}</p>` : ''}
    <div class="dt">${DS.map((u, i) => `<span class="${i % 2 !== phe ? 'dich' : 'ban'}${u.gayRa === nhat ? ' nhat' : ''}"><canvas data-cd="${u.idGoc || u.id}"></canvas><b>${Math.round(u.gayRa)}</b><small>${tk.tuong[i] ? `đập tường ${tk.tuong[i]}` : `đẩy ${tk.day[i]}`}</small></span>`).join('')}</div><p class="mo kia">Sát thương từng tướng trong trận này</p></td></tr>`;
  veCD(k, anh);
}
