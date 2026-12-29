// Hàm hình học dùng chung. Góc 0 nhìn về +Z, hướng = (sin a, cos a).
/** Như Math.hypot với hai số nhưng nhanh hơn nhiều lần; luật đấu gọi hàng trăm lần mỗi bước */
export const hyp = (x, z) => Math.sqrt(x * x + z * z);
export const kc = (a, b) => hyp(a.x - b.x, a.z - b.z);
export const goc = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export const lechGoc = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const kep = (v, a, b) => v < a ? a : v > b ? b : v;
export const xoayToi = (a, b, buoc) => { const d = lechGoc(b, a); return Math.abs(d) <= buoc ? b : a + Math.sign(d) * buoc; };
/** Điểm cách p một quãng theo hướng g */
export const diem = (p, g, dai) => ({ x: p.x + Math.sin(g) * dai, z: p.z + Math.cos(g) * dai });
/** Khoảng cách từ p tới đoạn thẳng (ax, az)–(bx, bz) */
export const xaDoan = (p, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, s = kep(((p.x - ax) * dx + (p.z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return hyp(p.x - ax - dx * s, p.z - az - dz * s); };
/** Phần máu còn lại để máy cân nhắc: Cassia hóa quỷ thì tính cả Máu Xám */
export const tiMau = u => (u.mau + (u.nho?.xam || 0)) / u.mauMax;
/** d đang ở phía sau lưng của ai đó nhìn hướng g: đòn bay theo hướng `huong` trúng từ cung `cung` độ phía sau */
export const tuSauLung = (huong, gMat, cung = 120) => Math.abs(lechGoc(huong, gMat)) < cung * Math.PI / 360;
/** H: {x, z, g, dai, rong} đường thẳng | {x, z, g, tam, goc} quạt | {x, z, r} tròn. t có chạm vùng này không */
/** Chiêu giữ càng lâu bắn càng xa (Kéo Căng Dây của Elara): từ `daiDau` tới `dai` khi đầy */
export const tamKeo = (c, t) => c.daiDau ? c.daiDau + (c.dai - c.daiDau) * Math.min(1, t / c.tich) : c.dai;
export function trongVung(H, t) {
  if (H.dai) { const s = Math.sin(H.g), c = Math.cos(H.g), dx = t.x - H.x, dz = t.z - H.z, doc = dx * s + dz * c; return doc > -t.r * 0.5 && doc - t.r <= H.dai && Math.abs(dx * c - dz * s) < H.rong + t.r; }
  const k = kc(H, t); if (H.goc) return k - t.r <= H.tam && (k < t.r || Math.abs(lechGoc(goc(H, t), H.g)) <= H.goc * Math.PI / 360 + Math.asin(Math.min(1, t.r / k)));
  return k - t.r <= H.r;
}
