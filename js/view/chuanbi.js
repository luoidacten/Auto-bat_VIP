// MÀN CHUẨN BỊ giữa hai hiệp: mua đồ, chọn nhánh, phép bổ trợ, lối đánh, mệnh lệnh. Vẽ lại cả bảng mỗi lần bấm cho đơn giản.
import { MON, LOAI_MON, PHEP, NHANH, LOI_DANH, LENH, LENH_RIENG, moTaChiSo, conCho, DO_MAY, NHOM_MON } from '../sim/do.js';
import { VAI, vaiCua } from '../sim/vaitro.js';
import { TUONG } from '../sim/data.js';
import { NUT, TEN_NUT, TINH, TC } from '../sim/tinhcach.js';
import { MA } from '../sim/tuong/index.js';
import { GIAY_CHUAN_BI } from '../sim/solo.js';
import { VD } from '../sim/vodai.js';
import { CAP_TAP } from '../sim/tap.js';
import { LOI_NC, TEN_BAC } from '../sim/loinc.js';
import { icon, iconDo, iconLenh } from './icon.js';
import { CHIEN_THUAT, LENH_DOI, diemCT, LUOT_DOI, CACH_DOI } from '../sim/naodoi.js';
import { bangDoi, veCD } from './ketvong.js';
import { VAI_RO } from './sanh.js';
import { nenSplash } from './anh.js';
import { hinhO } from './giaodien.js';
import { tachPhai, O_PHAI, THU_TU, thuongPhai } from '../sim/tuong/tsukiyo.js';
const so = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export const lenhCua = (id, k) => k === 'rieng' ? { ...LENH.rieng, ...LENH_RIENG[id] } : LENH[k] || LENH_DOI[k];

const GIAI_NUT = { gan: 'dám lao vào đánh', kien: 'chờ đúng lúc', duoi: 'bám theo kẻ chạy', tham: 'mê hoa, cây, đá sáng', rinh: 'nấp rồi đánh lén', ban: 'lo cho đồng đội', lieu: 'ít máu vẫn đánh', nghi: 'soi bụi, bắn mò góc khuất' };
const motSan = o => `${o.vuc ? '🕳' : '🧱'} ${o.ten}`;
/** Sân của hiệp i, và sân của hiệp kế để mua đồ, chọn phép cho kịp */
const tenSan = (s, i, het = 99) => { const k = s.sanHiep(i + 1); return `${motSan(s.san)}${k && k !== s.san && i + 1 < het ? `<small class="ke"> · kế tiếp ${motSan(k)}</small>` : ''}`; };
export class ChuanBi {
  /** xong(): bắt đầu hiệp; keu(tên): phát tiếng */
  constructor(goc, { xong, keu }) {
    this.e = goc; this.xong = xong; this.keu = keu; this.the = 'do'; this.loai = 'hop'; this.gio = 0; this.demGio = true;
    goc.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b || b.disabled || this.daGui) return; const { l, v } = b.dataset; this.lam(l, v); });
  }
  /** mang: chơi qua mạng thì có { cua: những tướng mình lo, toi: ghế của mình, ten(ghế), chu: được chọn chiến thuật không, san: ghế đã sẵn sàng } */
  mo(solo, hlv, anh = {}, mang = null) {
    this.mang = mang; this.daGui = false; this.tb = mang ? mang.toi % 2 : 0; this.dt = mang ? mang.toi >> 1 : 0;
    this.s = solo; this.hlv = hlv; this.anh = anh; this.vd = !!solo.voDai; this.tap = !!solo.tap; this.gio = this.vd ? VD.giay : GIAY_CHUAN_BI; this.i = 0;
    this.cua = mang ? mang.cua : this.vd || this.tap ? [0, 1] : [0]; for (const b of this.cua.map(i => solo.ben[i])) { b.phep ??= DO_MAY[b.id].phep[0]; if (MA[b.id]?.phai) b.phai ??= Object.keys(MA[b.id].phai)[0]; }
    this.doi(this.cua[0]); this.e.hidden = false; this.ve();
  }
  /** Chuyển sang tướng thứ i của đội mình; mở đúng thẻ còn việc phải làm */
  doi(i) { const s = this.s, b = this.b = s.ben[i]; this.i = i; this.the = b.moiLoi ? 'loiNC' : s.nhanhCho(b).length || (!this.vd && s.hiep < 4) || MA[b.id]?.phai ? 'nhanh' : 'do'; this.loai = 'hop'; }
  /** Số việc chưa chọn của một tướng */
  viec(b) { return this.s.nhanhCho(b).length + (b.moiLoi ? 1 : 0); }
  dong() { this.e.hidden = true; this.s = null; }
  /** Chơi mạng: đã bấm sẵn sàng thì khóa bảng và chờ người khác */
  choMang() { this.daGui = true; if (this.s) this.ve(); }
  aiSan() { return this.mang.ds().map(o => `<i class="${o.san ? 'co' : ''}${o.noi ? '' : ' mat'}">${o.san ? '✓' : o.noi ? '…' : '⚡'} ${o.ten}</i>`).join(''); }
  /** Có người vừa sẵn sàng hoặc rớt mạng: chỉ vẽ lại danh sách tên */
  veAi() { const e = this.s && this.mang && this.e.querySelector('.aisan'); if (e) e.innerHTML = this.aiSan(); }
  /** Nút Vào hiệp, và danh sách ai đã xong khi chơi mạng */
  nutXong(chu) { const M = this.mang; if (!M) return `<button class="chinh" data-l="xong">${chu}</button>`; return `<span class="aisan">${this.aiSan()}</span><button class="chinh" data-l="xong" ${this.daGui ? 'disabled' : ''}>${this.daGui ? 'Đang chờ' : 'Sẵn sàng'}</button>`; }
  tick(dt) { if (!this.s || !this.demGio || this.daGui) return; const c = Math.ceil(this.gio); this.gio -= dt; if (this.gio <= 0) return this.xong(); if (Math.ceil(this.gio) !== c) { const d = this.e.querySelector('.gio'); if (!d) return; d.textContent = Math.ceil(this.gio) + 's'; d.classList.toggle('gap', this.gio < 6); } }
  lam(l, v) {
    const { s, b } = this; this.keu('bam');
    if (l === 'the') this.the = v; else if (l === 'captap') s.datCap(+v); else if (l === 'botap') { b.tui = []; b.moiMua = []; b.nhanh = {}; } else if (l === 'tuong') { const T = this.the; this.doi(+v); if (this.tap) this.the = T; } else if (l === 'loiNC') { s.chonLoi(b, +v); this.the = s.nhanhCho(b).length ? 'nhanh' : 'do'; } else if (l === 'doiLoi') s.doiLoi(b); else if (l === 'phep2') b.phep2 = v; else if (l === 'loai') this.loai = v; else if (l === 'mua') s.mua(b, v); else if (l === 'ban') s.ban(b, v); else if (l === 'goiy') { for (const c of s.nhanhCho(b)) s.chonNhanh(b, c, DO_MAY[b.id].nhanh[c][0]); for (const id of s.nenMua(b)) s.mua(b, id); }
    else if (l === 'nhanh') { const [c, i] = v.split(':'); s.chonNhanh(b, +c, +i); } else if (l === 'phep') b.phep = v; else if (l === 'phai') b.phai = v; else if (l === 'ghep') { const [k, p] = v.split(':'), t = tachPhai(b.phai), c = (b.phai || '').split(',')[4] || 's1'; if (k === 'vs') b.phai = [...t, p].join(','); else if (k === 'ca') b.phai = [p, p, p, p, c].join(','); else { t[O_PHAI.indexOf(k)] = p; b.phai = [...t, c].join(','); } } else if (l === 'loi') b.loi = v; else if (l === 'chinh') { const [k, d] = v.split(':'), c = b.chinh ||= {}, n = Math.max(-TC.chinh, Math.min(TC.chinh, (c[k] || 0) + +d)); if (n) c[k] = n; else delete c[k]; } else if (l === 'ct') s.doi[this.dt].chienThuat = v === 'tu' ? null : v; else if (l === 'lenhD') s.doiLenh(s.doi[this.dt], v); else if (l === 'lenh') { if (b.lenh.includes(v)) { if (b.lenh.length > 1) b.lenh = b.lenh.filter(x => x !== v); } else b.lenh = [...b.lenh, v].slice(-3); } else if (l === 'xong') return this.xong();
    const c = this.e.querySelector('.than'), y = c?.scrollTop, x = this.e.querySelector('.cuon')?.scrollLeft; this.ve(); { const q = this.e.querySelector('.cuon'); if (q && x !== undefined) q.scrollLeft = x; } if (!['the', 'loai', 'tuong', 'loiNC', 'doiLoi'].includes(l)) this.e.querySelector('.than').scrollTop = y;
  }
  ve() {
    if (this.vd) return this.veVD(); if (this.tap) return this.veTap(); const { s, b } = this, d = s.ben[1 - this.tb], cho = s.nhanhCho(b).length, pips = i => [0, 1, 2].map(k => `<i class="${k < s.thang[i] ? 'co' : ''}"></i>`).join('');
    const THE = [['nhanh', 'Nhánh', cho ? `<mark>${cho}</mark>` : ''], ['do', 'Mua đồ', ''], ['phep', 'Phép bổ trợ', ''], ...(this.hlv ? [['loi', 'Lối đánh, lệnh', '']] : [])];
    const o = (k, i) => { const co = b.tui.filter(x => { const l = MON[x].loai; return k === 'thuong' ? l !== 'giay' && l !== 'tb' : l === k; })[i]; return co ? `<button class="oo" data-l="ban" data-v="${co}" title="Bán ${MON[co].ten}">${iconDo(co)}<small>bán ${so(s.gia(b, co))}</small></button>` : `<span class="oo trong">${{ giay: 'giày', tb: 'kích hoạt' }[k] || ''}</span>`; };
    this.e.innerHTML = `<div class="hop cb${this.daGui ? ' xong' : ''}">
      <header><h2>Hiệp ${s.hiep + 1}</h2><span class="mo">${s.san ? tenSan(s, s.hiep, 5) : ''}</span><span class="tiso2"><span class="ban">${pips(this.tb)}</span><span class="dich">${pips(1 - this.tb)}</span></span><b class="vang">${so(b.vang)} vàng</b>${this.demGio ? `<b class="gio">${Math.ceil(this.gio)}s</b>` : ''}${this.nutXong('Vào hiệp')}</header>
      <aside><div class="thetuong" style="${nenSplash(b.id)}"><span><b>${TUONG[b.id].ten}</b><i>${VAI_RO[vaiCua(b.id, b.phai)]} · cấp ${s.cap}</i></span></div><div class="tuihang">${o('giay', 0)}${[0, 1, 2, 3].map(i => o('thuong', i)).join('')}${o('tb', 0)}</div><button data-l="goiy">Mua theo gợi ý</button>
        <p class="mo doithu">${TUONG[d.id].ten} đối thủ: ${d.daThay?.length ? d.daThay.map(x => `<span title="${MON[x].ten}">${iconDo(x)}</span>`).join(' ') : 'chưa có đồ'}</p></aside>
      <nav>${THE.map(([k, t, m]) => `<button data-l="the" data-v="${k}" aria-pressed="${this.the === k}">${t}${m}</button>`).join('')}</nav>
      <div class="than">${this['ve_' + this.the]()}</div></div>`;
  }
  /** Bản Đấu Tập: cấp tùy ý, sắm cho cả hai bên, không tốn vàng */
  veTap() {
    const { s, b } = this, THE = [['nhanh', 'Nhánh'], ['do', 'Đồ'], ['phep', 'Phép bổ trợ'], ...(this.i && b.tap.kieu === 'may' ? [['loi', 'Lối đánh']] : [])]; if (!THE.some(([k]) => k === this.the)) this.the = 'nhanh';
    const o = (k, i) => { const co = b.tui.filter(x => { const l = MON[x].loai; return k === 'thuong' ? l !== 'giay' && l !== 'tb' : l === k; })[i]; return co ? `<button class="oo" data-l="ban" data-v="${co}" title="Bỏ ${MON[co].ten}">${iconDo(co)}</button>` : `<span class="oo trong">${{ giay: 'giày', tb: 'kích hoạt' }[k] || ''}</span>`; };
    this.e.innerHTML = `<div class="hop cb cbtap">
      <header><h2>Đấu Tập</h2><span class="captap">Cấp ${CAP_TAP.map(c => `<button data-l="captap" data-v="${c}" aria-pressed="${c === s.cap}">${c}</button>`).join('')}</span><button class="chinh" data-l="xong">Vào sân</button></header>
      <aside><div class="hait">${s.ben.map((x, i) => `<button data-l="tuong" data-v="${i}" aria-pressed="${i === this.i}"><canvas data-cd="${x.id}"></canvas><span><b>${TUONG[x.id].ten}</b><i>${i ? 'Địch' : 'Mình'}</i></span></button>`).join('')}</div>
        <div class="tuihang">${o('giay', 0)}${[0, 1, 2, 3].map(i => o('thuong', i)).join('')}${o('tb', 0)}</div><button data-l="goiy">Mặc bộ gợi ý</button><button data-l="botap">Bỏ hết đồ và nhánh</button><p class="mo doithu">Đồ và nhánh đều miễn phí. Để trống nhánh nào thì tập không có nhánh đó.</p></aside>
      <nav>${THE.map(([k, t]) => `<button data-l="the" data-v="${k}" aria-pressed="${this.the === k}">${t}</button>`).join('')}</nav>
      <div class="than">${this['ve_' + this.the]()}</div></div>`; veCD(this.e, this.anh);
  }
  /** Đội sắp gặp: { kia: số đội, ma: đó là Bóng Ma } */
  capToi() { const d = this.dt, c = this.s.cap2.find(c => c.a === d || (c.b === d && !c.ma)); return c.a === d ? { kia: c.b, ma: c.ma } : { kia: c.a, ma: false }; }
  /** Bản Võ Đài: hai tướng, Lõi nâng cấp, bốn đội */
  veVD() {
    const { s, b } = this, cho = s.nhanhCho(b).length, c = this.capToi(), D = s.doi[c.kia], so2 = b.loiNC.includes('haiBaoVat') ? 2 : 1;
    const THE = [...(b.moiLoi ? [['loiNC', 'Lõi', '<mark>!</mark>']] : []), ['nhanh', 'Nhánh', cho ? `<mark>${cho}</mark>` : ''], ['do', 'Mua đồ', ''], ['phep', 'Phép', ''], ...(this.hlv ? [['loi', 'Lối đánh', '']] : []), ['doi', 'Chiến thuật đội', '']];
    const o = (k, i) => { const co = b.tui.filter(x => { const l = MON[x].loai; return k === 'thuong' ? l !== 'giay' && l !== 'tb' : l === k; })[i]; return co ? `<button class="oo" data-l="ban" data-v="${co}" title="Bán ${MON[co].ten}">${iconDo(co)}<small>bán ${so(s.gia(b, co))}</small></button>` : `<span class="oo trong">${{ giay: 'giày', tb: 'kích hoạt' }[k] || ''}</span>`; };
    this.e.innerHTML = `<div class="hop cb vdai${this.daGui ? ' xong' : ''}">
      <header><h2>Vòng ${s.vong + 1}</h2><span class="mo">cấp ${s.cap} · ${tenSan(s, s.vong)}</span><span class="gapd">gặp <b style="color:${D.mau}">${c.ma ? '👻 Bóng Ma ' : ''}${D.ten}</b></span><b class="vang">${so(b.vang)} vàng</b>${this.demGio ? `<b class="gio">${Math.ceil(this.gio)}s</b>` : ''}${this.nutXong('Vào vòng')}</header>
      <aside><div class="hait">${[this.dt * 2, this.dt * 2 + 1].map(i => [s.ben[i], i, this.cua.includes(i)]).map(([x, i, cua]) => `<button data-l="tuong" data-v="${i}" aria-pressed="${i === this.i}" ${cua ? '' : 'disabled'}><canvas data-cd="${x.id}"></canvas><span><b>${TUONG[x.id].ten}</b><i>${cua ? `${so(x.vang)} vàng` : this.mang.ten(i)}</i></span>${cua && this.viec(x) ? `<mark>${this.viec(x)}</mark>` : ''}</button>`).join('')}</div>
        <div class="tuihang">${o('giay', 0)}${[0, 1, 2, 3].map(i => o('thuong', i)).join('')}${o('tb', 0)}${so2 > 1 ? o('tb', 1) : ''}</div><button data-l="goiy">Mua theo gợi ý</button>
        ${b.loiNC.length ? `<p class="loico">${b.loiNC.map(k => `<span class="bac${LOI_NC[k].bac}" title="${LOI_NC[k].mota}">${icon(k, LOI_NC[k].hinh)} ${LOI_NC[k].ten}</span>`).join('')}</p>` : ''}
        ${bangDoi(s, { gon: true, ta: this.dt })}<p class="mo doithu">${D.ben.map(d => `${TUONG[d.id].ten}: ${d.daThay?.length ? d.daThay.map(x => `<span title="${MON[x].ten}">${iconDo(x)}</span>`).join(' ') : 'chưa rõ đồ'}`).join('<br>')}</p></aside>
      <nav>${THE.map(([k, t, m]) => `<button data-l="the" data-v="${k}" aria-pressed="${this.the === k}">${t}${m}</button>`).join('')}</nav>
      <div class="than">${this['ve_' + this.the]()}</div></div>`; veCD(this.e, this.anh);
  }
  ve_loiNC() {
    const M = this.b.moiLoi; if (!M) return this.ve_do(); return `<h3>Chọn 1 trong 3 Lõi ${TEN_BAC[M.bac]} cho ${TUONG[this.b.id].ten} <small>giữ tới hết Võ Đài</small></h3><div class="luoi ba loinc bac${M.bac}">${M.ds.map((k, i) => { const L = LOI_NC[k]; return `<button class="the lnc" data-l="loiNC" data-v="${i}"><em>${icon(k, L.hinh)}</em><span><b>${L.ten}</b><small>${L.mota}</small></span></button>`; }).join('')}</div><button class="doiloi" data-l="doiLoi" ${M.doi ? '' : 'disabled'}>🎲 ${M.doi ? 'Đổi 3 Lõi khác (1 lượt)' : 'Đã hết lượt đổi'}</button>`;
  }
  the_(l, v, { hinh, ten, phu = '', mota, chon = false, tat = false }) { return `<button class="the" data-l="${l}" data-v="${v}" aria-pressed="${chon}" ${tat ? 'disabled' : ''}><em>${hinh}</em><span><b>${ten}</b>${phu ? `<i>${phu}</i>` : ''}<small>${mota}</small></span></button>`; }
  ve_do() {
    const { s, b } = this;
    const hop = this.loai === 'hop', ds = hop ? [...new Set([...b.tui, ...s.nenMua(b)])].map(id => [id, MON[id]]) : Object.entries(MON).filter(([, m]) => m.loai === this.loai);
    return `<div class="loc cuon">${[['hop', '⭐ Hợp vai'], ...Object.entries(LOAI_MON)].map(([k, t]) => `<button data-l="loai" data-v="${k}" aria-pressed="${k === this.loai}">${t}</button>`).join('')}</div>${hop ? `<p class="mo hopvai">Bộ gợi ý cho vai <b>${VAI[vaiCua(b.id, b.phai)].ten}</b>, xếp theo thứ tự nên mua, đã tính cả đối thủ.</p>` : ''}<div class="luoi">${ds.map(([id, m]) => { const co = b.tui.includes(id), het = !co && !conCho(b.tui, id, b.loiNC?.includes('haiBaoVat') ? 2 : 1), gia = s.giaMua(b, id), thieu = b.vang < gia; return this.the_(co ? 'ban' : 'mua', id, { hinh: iconDo(id), ten: m.ten, phu: co ? `Đang mang, bấm để ${this.tap ? 'bỏ' : 'bán'}` : het ? (m.nhom && b.tui.some(x => MON[x].nhom === m.nhom) ? `Trùng nhóm ${NHOM_MON[m.nhom]}` : 'Hết ô') : this.tap ? 'Miễn phí' : `${so(gia)} vàng${thieu ? ', chưa đủ' : ''}`, mota: moTaChiSo(m.cs) + (m.mota ? `. ${m.mota}` : '') + (m.tich && b.nhoTran?.tich?.[id] ? ` <b>(đang tích ${Math.round(b.nhoTran.tich[id] * 10) / 10})</b>` : ''), chon: co, tat: !co && (het || thieu) }); }).join('')}</div>`;
  }
  /** Tsukiyo: mỗi chiêu một nhẫn đạo, bên dưới là thưởng của cách ghép đang chọn */
  ve_ghep() {
    const { s, b } = this, A = MA[b.id], P = A.phai, t = tachPhai(b.phai), vs = (b.phai || '').split(',')[4] || 's1', d = thuongPhai(b.phai), voSong = b.nhanh[12] !== undefined && NHANH[b.id][12][b.nhanh[12]].id === 'voSong', TH = { kyThuat: n => `Đòn thường thêm ${n > 1 ? '20 +4/cấp +40%' : '10 +2/cấp +20%'} SMPT`, tatSat: n => `Mỗi 4 giây một đòn ném ba phi tiêu, thêm ${n > 1 ? 100 : 50}%`, anThan: n => `Mỗi ${n > 1 ? 6 : 12} giây né một đòn thường`, toan: () => 'Dùng chiêu khác màu chiêu ngay trước trong 3 giây: hoàn 15 Nội Năng, +12% sát thương' };
    return `<h3>${A.chuPhai[0]} <small>${A.chuPhai[1]}</small></h3><div class="ghep"><div class="ca">${THU_TU.map(p => `<button data-l="ghep" data-v="ca:${p}" style="--vien:${P[p].mau}">${P[p].hinh} Cả bốn ${P[p].ten}</button>`).join('')}</div>${O_PHAI.map((k, i) => `<div class="hang"><b>${k.toUpperCase()}</b>${THU_TU.map(p => { const c = P[p].chieu[k]; return `<button data-l="ghep" data-v="${k}:${p}" aria-pressed="${t[i] === p}" style="--vien:${P[p].mau}"><em>${hinhO(b.id, c.kieu)}</em><span>${c.ten}</span></button>`; }).join('')}</div>`).join('')}${voSong ? `<div class="hang vs"><b>Vô Song đổi</b>${O_PHAI.map(k => `<button data-l="ghep" data-v="vs:${k}" aria-pressed="${vs === k}">${k.toUpperCase()}</button>`).join('')}</div>` : ''}<p>${d.length ? d.map(o => `<span style="--vien:${P[o.k]?.mau || '#ffd23a'}"><b>${o.k === 'toan' ? 'Toàn Giác' : P[o.k].ten}${o.n > 1 ? ' ×2' : ''}</b> ${TH[o.k](o.n)}</span>`).join('') : ''}</p></div>`;
  }
  ve_nhanh() {
    const { s, b } = this, P = MA[b.id]?.phai;
    return (P && MA[b.id].ghepPhai ? this.ve_ghep() : P ? `<h3>${(MA[b.id].chuPhai || ['Nhẫn đạo hiệp này', 'đổi được mỗi hiệp, đổi cả bốn chiêu'])[0]} <small>${(MA[b.id].chuPhai || ['', 'đổi được mỗi hiệp, đổi cả bốn chiêu'])[1]}</small></h3><div class="luoi ba">${Object.entries(P).map(([k, p]) => this.the_('phai', k, { hinh: p.hinh, ten: p.ten, mota: p.mota, chon: b.phai === k })).join('')}</div>` : '') + Object.entries(NHANH[b.id]).map(([c, ds]) => { if (!s.moCay(b, +c)) return ''; const cap = c % 100, cay = Math.floor(c / 100), mo = cap <= s.cap, xong = b.nhanh[c] !== undefined, khoa = xong && cap !== s.cap && !this.tap, TC = MA[b.id]?.tenCay; return `${cay && cap === 6 ? `<h2 class="cay cay${cay}">${cay === 2 ? '🌅' : '🔮'} Cây ${TC[cay][0].toLowerCase()}: ${TC[cay][1]} <small>${cay === 2 ? 'thay cho cây phù thủy vì bạn đã chọn nhánh ⭐ ở cấp 3' : 'chỉ có tác dụng sau khi hóa phù thủy'}</small></h2>` : ''}${c === '3' && TC ? '<h2 class="cay">🎀 Cây thiếu nữ</h2>' : ''}<h3>Cấp ${cap}${mo ? khoa ? ' <small>đã chốt</small>' : xong ? '' : ` <small>chọn 1 trong ${ds.length}</small>` : ' <small>chưa mở</small>'}</h3><div class="luoi ba${ds.length > 3 ? ' bon' : ''}">${ds.map((n, i) => this.the_('nhanh', `${c}:${i}`, { hinh: ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'][i], ten: n.ten, mota: (this.vd && n.motaVD) || n.mota + (n.chiVoDai && !this.vd ? ' (chỉ có ích ở Võ Đài)' : ''), chon: b.nhanh[c] === i, tat: !mo || khoa || (n.chiVoDai && !this.vd) })).join('')}</div>`; }).join('');
  }
  ve_phep() { const { s, b } = this, khoa = this.tap ? false : this.vd ? s.vong > 0 : s.hiep > 0, hai = b.loiNC?.includes('haiPhep'); return (hai ? `<h3>Phép thứ hai <small>nhờ Lõi Hai Phép, đổi được mỗi vòng</small></h3><div class="luoi">${Object.entries(PHEP).filter(([k]) => k !== b.phep).map(([k, p]) => this.the_('phep2', k, { hinh: iconDo(k), ten: p.ten, phu: `hồi ${p.hoi} giây`, mota: p.mota, chon: b.phep2 === k })).join('')}</div><h3>Phép thứ nhất</h3>` : '') + `<p class="mo">${khoa ? 'Phép đã chọn từ đầu trận, không đổi được nữa.' : 'Chọn 1 phép cho cả trận.'}</p><div class="luoi">${Object.entries(PHEP).map(([k, p]) => this.the_('phep', k, { hinh: iconDo(k), ten: p.ten, phu: `hồi ${p.hoi} giây`, mota: p.mota, chon: b.phep === k, tat: khoa && b.phep !== k })).join('')}</div>`; }
  /** Tám nút tính cách: huấn luyện viên chỉnh ±2 trên hai nút (PHAN_UNG_TUONG.md mục 6) */
  ve_tinh() {
    const { b } = this, T = TINH[b.id], c = b.chinh || {}; if (!T) return ''; const day = Object.keys(c).length >= 2;
    return `<h3>Tính cách <small>chỉnh được hai nút, mỗi nút tối đa ${TC.chinh} bậc</small></h3><p class="mo">${T[8]}</p><div class="tinh7">${NUT.map((k, i) => { const d = c[k] || 0, v = Math.max(1, Math.min(10, T[i] + d)), khoa = day && !d; return `<div class="${d ? 'sua' : ''}"><b title="${GIAI_NUT[k]}">${TEN_NUT[k]}</b><button data-l="chinh" data-v="${k}:-1" aria-label="Giảm ${TEN_NUT[k]}" ${khoa || d <= -TC.chinh || v <= 1 ? 'disabled' : ''}>−</button><i style="--v:${v * 10}%"><s></s></i><em>${v}</em><button data-l="chinh" data-v="${k}:1" aria-label="Tăng ${TEN_NUT[k]}" ${khoa || d >= TC.chinh || v >= 10 ? 'disabled' : ''}>+</button><small>${GIAI_NUT[k]}</small></div>`; }).join('')}</div>`;
  }
  ve_loi() { const { b } = this; return `<h3>Lối đánh hiệp này</h3><div class="luoi">${Object.entries(LOI_DANH).map(([k, p]) => this.the_('loi', k, { hinh: icon({ canBang: 'chuongPhanXu', laoVao: 'tatTay', thaDieu: 'riaVao', rinhRap: 'aoChoangDem', sanMep: 'tuongThanh', vaoRut: 'duPhat' }[k]), ten: p.ten, mota: p.mota, chon: b.loi === k })).join('')}</div>` + this.ve_tinh() + (this.vd ? '' : `<h3>Mang 3 mệnh lệnh <small>mỗi hiệp 4 lượt, cách nhau 6 giây</small></h3><div class="luoi">${Object.keys(LENH).map(k => { const p = lenhCua(b.id, k); return this.the_('lenh', k, { hinh: iconLenh({ id: b.id }, k, p), ten: p.ten, mota: p.mota, chon: b.lenh.includes(k) }); }).join('')}</div>`); }
  /** Võ Đài: chiến thuật của cả đội và 4 lệnh mang vào vòng */
  ve_doi() {
    if (!this.hlv && !this.mang && this.i % 2) return this.ve_doi0() + this.ve_tinh(); return this.ve_doi0();
  }
  ve_doi0() {
    const { s } = this, D = s.doi[this.dt], chu = !this.mang || this.mang.chu, A = diemCT(D.ben.map(b => ({ id: b.id, phai: b.phai, gt: TUONG[b.id], mon: b.tui.map(k => MON[k]) }))), hop = Object.keys(A).sort((x, y) => A[y] - A[x])[0], thua = D.nho[this.capToi().kia]?.thua || {};
    return `<h3>Chiến thuật vòng này <small>${chu ? 'đổi được mỗi vòng' : 'bạn cùng đội chọn phần này'}</small></h3><div class="luoi">${this.the_('ct', 'tu', { tat: !chu, hinh: icon('dongLong', '🤝'), ten: 'Tự bàn nhau', mota: 'Hai tướng tự chọn theo vai và theo đối thủ, thua cách nào thì lần sau tránh', chon: !D.chienThuat })}${Object.entries(CHIEN_THUAT).map(([k, p]) => this.the_('ct', k, { tat: !chu, hinh: icon(k, p.hinh), ten: p.ten, phu: [k === hop ? '⭐ hợp cặp này' : '', thua[k] ? `đã thua đội này ${thua[k]} lần` : ''].filter(Boolean).join(' · '), mota: `${p.mota}. Ngại ${p.bi.map(x => CHIEN_THUAT[x].ten).join(', ')}`, chon: D.chienThuat === k })).join('')}</div>
      <h3>Mang 4 lệnh, ít nhất 2 lệnh đội <small>mỗi vòng ${LUOT_DOI} lượt, cách nhau ${CACH_DOI} giây</small></h3><div class="luoi">${Object.entries(LENH_DOI).map(([k, p]) => this.the_('lenhD', k, { hinh: iconLenh({ id: this.b.id }, k, p), ten: p.ten, mota: p.mota, chon: D.lenh.includes(k) })).join('')}</div>${this.hlv ? `<h3>Lệnh cho một tướng <small>tướng nào đang chọn thì tướng đó nghe</small></h3><div class="luoi">${Object.entries(LENH).map(([k, p]) => this.the_('lenhD', k, { hinh: iconLenh({ id: this.b.id }, k, p), ten: p.ten, mota: p.mota || 'Mỗi tướng một lệnh riêng', chon: D.lenh.includes(k) })).join('')}</div>` : ''}`;
  }
}
