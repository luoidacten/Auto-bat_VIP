# AVATAR 2D: 6 biến thể mỗi tướng

Vẽ bằng công cụ AI nào cũng được. Mỗi tướng **một tấm ảnh duy nhất**, chia lưới **3 cột × 2 hàng**. Vẽ chung một tấm thì mặt và áo ở 6 ô giống nhau hơn vẽ 6 lần riêng.

| | Khỏe (trên 60% máu) | Bị thương (25–60%) | Nguy kịch (dưới 25%) |
|---|---|---|---|
| **Thường** | ô 1 | ô 2 | ô 3 |
| **Nộ** (đang dùng chiêu cuối) | ô 4 | ô 5 | ô 6 |

## Cách đưa vào game
1. Lưu thành PNG, đặt tên đúng: `anh/avatar/valerius.png`, `anh/avatar/elara.png`.
2. Tải lại trang. Game tự cắt 6 ô và tự đổi theo máu. Chưa có ảnh thì game dùng tạm hình chụp từ mẫu 3D.

**Yêu cầu:** tỉ lệ ngang 3:2, tốt nhất 1536 × 1024. Sáu ô bằng nhau, không viền trắng, không chữ. Mặt nằm giữa ô và chiếm khoảng 2/3 ô, vì trên điện thoại avatar chỉ to cỡ đầu ngón tay. Nếu AI vẽ lệch lưới, cứ gửi ảnh cho Claude cắt lại.

## Mẹo
- Đính kèm ảnh chụp tướng trong game làm ảnh tham chiếu.
- Sai một ô thì yêu cầu sửa đúng ô đó, ví dụ: `Keep everything the same, only change panel 6: ...`

## Valerius
Bình tĩnh, lì đòn. Càng đau càng nghiến răng chứ không hoảng. Khi nộ: vàng phủ lên giáp, mắt rực vàng.
```
A character expression sheet for a comic-style mobile game: exactly 6 equal square panels in a 3 columns x 2 rows grid, panels touching, no gaps, no borders, no text.
Every panel shows the SAME original character, same outfit, same proportions: head and shoulders portrait, face centered and filling two thirds of the panel, three-quarter view facing right, eyes looking forward.
Character: shield knight, man about 35, tan skin, short swept-back dark brown hair, short beard, small scar across the left eyebrow, blue eyes, large steel-blue plate armor (#5aa9ff) with light steel edges, huge left pauldron, navy cape, gold buckle.
Style: bold dark ink outlines (#14121f), flat colors, two-tone cel shading, hard glossy highlights on metal, very expressive eyes and eyebrows, readable at tiny size.
Top row, plain steel-blue background:
1) healthy: calm, steady, confident eyes, closed mouth.
2) wounded: frowning, one scratch on the cheek, sweat drop, dented armor, breathing hard.
3) near death: one eye half shut, gritted teeth, blood smear on the brow, cracked armor, still staring forward, refusing to fall. Dark red background.
Bottom row, ultimate rage mode, radiant gold background with comic speed lines, golden light covering the armor, eyes glowing gold without pupils:
4) healthy rage: roaring, brows pressed down.
5) wounded rage: shouting through pain, scratches glowing gold.
6) near death rage: cracked armor held together by golden light, teeth clenched, the fiercest look of all.
```

## Elara
Tập trung, nhanh, hơi kiêu. Bị thương thì tóc rối dần, mắt vẫn khóa mục tiêu. Khi nộ: mắt sáng hình sao, cánh chim ánh sáng mở sau lưng.
```
A character expression sheet for a comic-style mobile game: exactly 6 equal square panels in a 3 columns x 2 rows grid, panels touching, no gaps, no borders, no text.
Every panel shows the SAME original character, same outfit, same proportions: head and shoulders portrait, face centered and filling two thirds of the panel, three-quarter view facing right, eyes looking forward.
Character: archer, adult woman about 25, fair skin, very long pale platinum hair with a faint green tint in a high ponytail, slightly pointed ears with small star earrings, large green eyes, one gold star hair clip, fresh green (#7ad67a) high-collar leather tunic with cream trim, small shoulder guard.
Style: bold dark ink outlines (#14121f), flat colors, two-tone cel shading, one clean glossy band of light on the hair, very expressive eyes and eyebrows, readable at tiny size.
Top row, plain forest-green background:
1) healthy: focused, slight confident smile.
2) wounded: brows drawn together, loose strands of hair, scratch on the cheek, sweat drop, mouth slightly open.
3) near death: one eye half shut, messy hair, dirt and scratches, clenched teeth, the open eye still locked on the target. Dark red background.
Bottom row, ultimate power mode, bright pale-gold and green background with star dust and comic speed lines, glowing wings of light behind the shoulders, star-shaped light in the eyes, hair blown by wind:
4) healthy power: sharp determined stare.
5) wounded power: shouting, strands of hair glowing.
6) near death power: tears of light at the corner of the eye, teeth clenched, the fiercest look of all.
```

## Mẫu cho các tướng sau
Giữ nguyên đoạn mở đầu và dòng `Style`. Chỉ thay `Character`, màu nền, và cách nộ theo từng người. Trước khi viết, trả lời ba câu:
1. Khi đau, người này **nén lại, sợ, cười, hay nổi điên**?
2. Khi nộ, **thứ gì trên người sáng lên**, màu gì? Lấy theo hình chiêu cuối của tướng đó.
3. Có **món nào vỡ, rơi, tuột** dần theo máu không (mũ, kính, khăn, mặt nạ)?
