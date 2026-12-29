// NHỚ GIỮA CÁC HIỆP: thắng liền mấy hiệp, ai đã hạ mình mấy lần, địch hay rình bụi nào, hay chạy về phía nào. Nằm ở `b.nhoTC` của từng tướng (dữ liệu thuần, đi theo gói mạng của goi.js).
// ganNho đưa vào trận trước mỗi hiệp (u.tc đọc `tinhDau`, bản đồ nghi ngờ đọc `thoi`); ghiNho ghi lại sau hiệp. Số thứ tự `so` là chỗ của tướng trong S.ben, còn `ben` là chỗ trong trận.
const GIU = 4;
const nho = b => b.nhoTC ??= { chuoi: 0, ha: {}, han: null, thoi: [] };
/** opts: thông số tướng của trận theo thứ tự ben; so: số của từng người trong S.ben; doi: khóa của đội (ai nhìn thấy thói quen); cung: đội nào thua hiệp này là thua trận */
export function ganNho(S, opts, so, doi, cung) {
  return opts.map((o, i) => {
    const b = S.ben[so[i]], N = nho(b), phe = i & 1, cho = s => { const j = so.findIndex((x, k) => x === s && (k & 1) !== phe); return j < 0 ? null : j; }, thu = Object.entries(N.ha).filter(([, n]) => n >= 2).map(([s]) => cho(+s)).filter(j => j !== null);
    return { ...o, tinhDau: { tam: cung[phe] ? 'cung' : thu.length ? 'cay' : N.chuoi >= 2 ? 'hang' : null, thu, han: N.han === null ? null : cho(N.han), chinh: b.chinh ? { ...b.chinh } : null }, thoi: N.thoi.filter(x => x.boi === doi[1 - phe]) };
  });
}
/** Ai vừa hạ gục u: địch đánh trúng nó gần nhất */
function keHa(tran, u) { let r = null, x = -1; for (const k in u.biTu || {}) { const e = tran.tuong[k]; if (e && e.phe !== u.phe && !e.khach && u.biTu[k] > x) { x = u.biTu[k]; r = e; } } return r; }
export function ghiNho(S, tran, so, doi) {
  const w = tran.xong?.thang ?? null, ds = tran.tuong.slice(0, so.length); ds.forEach((u, i) => { const N = nho(S.ben[so[i]]); N.chuoi = w === (i & 1) ? N.chuoi + 1 : 0; });
  ds.forEach((u, i) => { if (u.mau > 0) return; const e = keHa(tran, u); if (!e || !(e.ben < so.length)) return; const N = nho(S.ben[so[i]]), M = nho(S.ben[so[e.ben]]), a = so[e.ben], b = so[i]; if (M.han === b) M.han = null; delete M.ha[b]; N.ha[a] = (N.ha[a] || 0) + 1; N.han = a; });
  (tran.tri || []).forEach((T, p) => { for (const h of T?.hs.values() || []) { const g = T.thayQuen.get(h.ben); if (!g || !(h.ben < so.length)) continue; const N = nho(S.ben[so[h.ben]]); N.thoi = [...N.thoi, { boi: doi[p], san: tran.san.id, phia: Math.sign(g.phia), nup: Object.keys(g.nup).map(Number) }].slice(-GIU * 2); } });
}
