# BẢN ĐỒ — Tám sân đang có trong game

> Dán cả file này cho AI, rồi dán thêm một đề bài ở **mục 7**. Muốn AI thấy hình thì gửi kèm ảnh trong `anh/san/`.
> Vị trí và con số lấy thẳng từ code ngày 29/12/2026. Chỗ nào là nhận xét hay gợi ý thì có ghi rõ.
> **1 đv = bề ngang một tướng.** Tọa độ `(x, z)`: giữa sân là `(0, 0)`, x dương là bên phải, z dương là phía gần người xem.

## 1. Game này là gì
- Tướng đánh nhau trên một sân nhỏ, nhìn từ trên chéo xuống, hình 3D kiểu truyện tranh. Người chơi tự điều khiển, hoặc làm huấn luyện viên cho máy đánh. Chơi trên máy tính và điện thoại cầm ngang.
- **Solo:** 1 đấu 1, 5 hiệp, thắng 3 là thắng. Sân luân phiên: mỗi hiệp một sân khác, đi hết lượt rồi mới lặp lại.
- **Võ Đài:** 4 đội, mỗi trận 2 đấu 2. Dùng lại các sân Solo phóng to 1,36 lần (thành khoảng 30 × 22 đv, riêng Hỏa Sơn 24,5 × 17,7), thêm sân riêng Ngai Võ Thần.
- Một hiệp thường dài khoảng 40–70 giây.
- **Chất riêng của game là đẩy:** nhiều chiêu đẩy địch 1–3 đv. Đẩy vào tường thì choáng, đẩy ra khỏi vực thì chết ngay. Sân hay là sân làm người chơi phải nghĩ "đứng đâu, đẩy về đâu".

| Để hình dung cỡ sân | |
|---|---|
| Tốc chạy của tướng | 2,9–3,8 đv mỗi giây, thường là 3,45 |
| Tầm đánh gần | 1,4–3,4 đv, thường là 1,8 |
| Tầm đánh xa | 4,5–8,5 đv, thường là 5,5 |
| Một cú lướt | khoảng 3–5 đv |
| Hai bên lúc xuất phát | cách nhau 12–17 đv (Võ Đài 20 đv) |

## 2. Luật chung của mọi sân

**Hai kiểu viền**

| Viền | Bị đẩy vào thì sao |
|---|---|
| 🧱 **Tường** | Choáng 0,5 giây, thêm 0,1 giây cho mỗi đv còn dư (tối đa 1 giây), mất 40 +10 mỗi cấp máu. Mỗi người chỉ dính lại sau 4 giây. Đập vào cột và tường dài trong sân cũng tính |
| 🕳 **Vực** | Văng ra ngoài là chết ngay, đồng đội không cứu được. Đi bộ thì không rớt, chỉ bị đẩy mới rớt. 5 giây đầu có rào sáng chặn lại. Đang bay ra vẫn kịp dùng Tốc Biến hoặc Neo |

**Ép kết thúc hiệp**

| Lúc | Chuyện gì |
|---|---|
| Giây 45 *(Võ Đài 40)* | Sân tường: **vòng lửa** khép từ góc vào giữa trong 40 giây, còn bán kính 2,6. Đứng ngoài vòng mất 3% máu tối đa mỗi giây, xuyên khiên |
| Giây 45 *(Võ Đài 40)* | Sân vực: **rìa vỡ** từng nấc, cách nhau 6,5 giây, báo trước 1,5 giây. Ai đứng trên mảng vỡ mất 15% máu và bị hất vào trong |
| Giây 75 | Mọi sát thương tăng dần, hồi máu và khiên mới chỉ còn 40% |

**Chỉ có ở Võ Đài:** hai bông hoa mọc từ giây 15, chạm vào hồi 10% máu, 15 giây sau mọc lại. Đồng đội ngã để lại vòng hồn 10 giây, đứng trong đó 3 giây thì cứu dậy.

## 3. Các món địa hình đã có sẵn
Ghép lại từ các món này là làm được sân mới nhanh nhất.

| Món | Ký hiệu | Tác dụng | Đang có ở |
|---|---|---|---|
| **Cột** | `O` | Chặn người, tầm nhìn và đạn | Mọi sân trừ Mê Cung |
| **Tường cao** | `#` | Như cột nhưng dài | Đảo, Đền, Bến Cảng, Mê Cung, Ngai |
| **Tường thấp** | `=` | Chỉ chặn chân. Đạn bay qua, lướt thì nhảy qua | Rừng, Đền, Hỏa Sơn, Mê Cung, Ngai |
| **Tường nứt** | `%` | Tường cao, trúng 3 chiêu hoặc có thùng nổ cạnh thì sập. Đẩy người vào thì sập ngay và đau gấp rưỡi. Hiệp sau có lại | Đấu Trường, Mê Cung, Ngai |
| **Cổng đá xoay** | `X` | Tường cao tự quay, 15 giây một vòng | Mê Cung |
| **Bụi rậm** | `b` | Đứng trong bụi thì địch không thấy, trừ khi vào cùng bụi, tới gần 2,2 đv, hoặc vừa ra đòn hay trúng đòn trong 1 giây | Rừng |
| **Thùng nổ** | `T` | Ai đánh cũng nổ: cháy ngòi 0,45 giây, nổ bán kính 2,2, mất 80 +8 mỗi cấp máu, đẩy 2,5 đv, trúng cả người bắn. Nổ lan sang thùng gần. 14 giây sau có lại | Hỏa Sơn, Bến Cảng |
| **Cổng dịch chuyển** | `C` | Vào cổng này ra cổng kia, mỗi người 3,5 giây một lần. Đạn cũng chui được | Đảo, Mê Cung |
| **Ngọc phù** | `P` | Có từ giây 8, nhặt rồi 13 giây sau có lại. Lần lượt: +15% sát thương, +25% tốc chạy, khiên 60 +7% máu; mỗi thứ 6 giây | Đấu Trường, Rừng, Đền, Mê Cung |
| **Bệ bật** | `^` | Giẫm vào thì bật 5 đv về phía giữa sân, hồi 6 giây. Là đường thoát của người bị dồn ra mép | Đảo, Hỏa Sơn, Bến Cảng, Ngai |
| **Ấn Võ Thần** | `a` | Một phe đứng một mình trong vòng 2 giây thì +15% sát thương trong 8 giây. Mở từ giây 6, dùng xong 12 giây sau mở lại | Ngai |

**Nguy hiểm tự xảy ra** (luôn có vòng báo trước dưới sàn)

| Tên | Sân | Nhịp | Tác dụng |
|---|---|---|---|
| **Đá lở** | Đấu Trường | Từ giây 12, mỗi 9 giây | Mỗi tướng một hòn rơi gần chỗ đứng, bán kính 1,25, báo 1,2 giây. Choáng 0,5 giây, không mất máu |
| **Sét** | Đền | Từ giây 10, mỗi 7 giây | Mỗi tướng một tia, bán kính 1,3, báo 1 giây. Mất 70 +6 mỗi cấp máu |
| **Dung nham** | Hỏa Sơn | Từ giây 8, mỗi 8 giây | Mỗi tướng một chỗ, thêm một chỗ bất kỳ, bán kính 1,4, báo 1,2 giây. Mất 80 +7 mỗi cấp máu |
| **Sóng** | Bến Cảng | Từ giây 12, mỗi 11 giây | Quét ngang một dải rộng 5 đv ở gần một tướng bất kỳ, báo 1,5 giây. Mất 60 máu, chậm 40% trong 1,5 giây, không đẩy |

## 4. So nhanh tám sân

| Sân | Cỡ | Viền | Nguy hiểm riêng | Món đặc trưng |
|---|---|---|---|---|
| **Đấu Trường Đá** | 22 × 16 | 🧱 | Đá lở | Ngọc phù ngay giữa, hai tường nứt |
| **Rừng Cổ Thụ** | 22 × 16 | 🧱 | Không có | Bụi rậm, bảy gốc cây |
| **Mê Cung Nguyệt Thạch** | 22 × 16 | 🧱 | Không có | Cổng đá xoay, cổng dịch chuyển, nhiều tường nhất |
| **Đền Sấm Sét** | 22 × 16 | 🧱 | Sét | Tường nghiêng ôm quanh ngọc phù |
| **Đảo Thiên Không** | 22 × 16 | 🕳 | Không có | Bốn bệ mây, cổng dịch chuyển |
| **Miệng Hỏa Sơn** | 18 × 13 | 🕳 | Dung nham | Sân nhỏ nhất, thùng nổ |
| **Bến Cảng Bão Tố** | 22 × 16 | 🕳 | Sóng | Bốn thùng nổ |
| **Ngai Võ Thần** | 30 × 22 | Nửa 🧱 nửa 🕳 | Không có | Ấn Võ Thần. Chỉ có ở Võ Đài |

## 5. Từng sân
Sơ đồ nhìn từ trên xuống, phía dưới là phía gần người xem. Mỗi ô ngang 0,5 đv, dọc 1 đv nên vị trí lệch tối đa nửa ô. Viền `|` `-` là tường, `~` là vực. `1` `2` là chỗ xuất phát của hai phe, `h` là hoa.

### 5.1. Đấu Trường Đá
**Cảnh:** sàn đá xám xanh, huy hiệu ngôi sao đỏ giữa sân, tường đá bao quanh, khán đài có khán giả bóng mờ, cờ đỏ rượu, trời đêm. **Vai trò:** sân cơ bản, dễ hiểu nhất.
```
 --------------------------------------------
|............................................|
|............................................|
|............................................|
|............................................|
|..........OOOO....%%%%%%%%....OOOO..........|
|...........OO..................OO...........|
|............................................|
|............................................|
|.......1..............P..............2......|
|............................................|
|...........OO..................OO...........|
|..........OOOO....%%%%%%%%....OOOO..........|
|............................................|
|............................................|
|............................................|
|............................................|
 --------------------------------------------
```
| Vị trí | |
|---|---|
| Xuất phát | (−7,5; 0) · (7,5; 0) |
| Cột, bán kính 0,8 | (−5; −3,2) · (5; −3,2) · (−5; 3,2) · (5; 3,2) |
| Tường nứt | (0; 3,7) dài 3,7, nằm ngang · (0; −3,7) dài 3,7, nằm ngang |
| Ngọc phù | (0; 0) |
| Hoa (tính trên sân Võ Đài đã phóng to) | (0; −7) · (0; 7) |

**Đánh thế nào:** ngọc phù ở giữa kéo hai bên vào nhau. Bốn cột và hai tường nứt là chỗ để đập người. Đá lở buộc tướng đứng yên bắn phải nhúc nhích.

### 5.2. Rừng Cổ Thụ
**Cảnh:** nền rêu, lối đất mòn, gốc cổ thụ bị chặt ngang mọc nấm, thân cây đổ, hàng cây vây quanh, vệt nắng xiên và đom đóm. **Vai trò:** sân rình rập.
```
 --------------------------------------------
|............................................|
|...............bbbbb........................|
|...............bbbbb...........P............|
|.........................OO.........OOO.....|
|.......=.....O...==.........................|
|.......==...OOO....====......bbbbb..........|
|.......==....................bbbbb..........|
|........=...........OOOO.......b............|
|.....1......b.......OOOO...........=...2....|
|..........bbbbb....................==.......|
|..........bbbbb......====....OOO...==.......|
|.........................==...O.....=.......|
|.....OOO.........OO.........................|
|............P...........bbbbb...............|
|........................bbbbb...............|
|............................................|
 --------------------------------------------
```
| Vị trí | |
|---|---|
| Xuất phát | (−8,5; 0) · (8,5; 0) |
| Cột, bán kính 1 | (0; 0) |
| Cột, bán kính 0,7 | (−4,4; −2,7) · (4,4; 2,7) |
| Cột, bán kính 0,6 | (−1,9; 4,3) · (1,9; −4,3) |
| Cột, bán kính 0,65 | (−7,7; 4,6) · (7,7; −4,6) |
| Tường thấp | (1,1; 2,9) dài 3,1, nghiêng 16° · (−1,1; −2,9) dài 3,1, nghiêng 16° · (−7; −2) dài 2,8, nghiêng 80° · (7; 2) dài 2,8, nghiêng 80° |
| Bụi rậm, bán kính 1,35 | (−4,7; 1,9) · (4,7; −1,9) |
| Bụi rậm, bán kính 1,3 | (2,3; 5,9) · (−2,3; −5,9) |
| Ngọc phù | (−4,6; 5,6) · (4,6; −5,6) |
| Hoa (tính trên sân Võ Đài đã phóng to) | (0; −7) · (0; 7) |

**Đánh thế nào:** gốc cây lớn giữa sân chặn đường bắn thẳng, tướng đánh xa phải đi vòng. Bụi để phục kích hoặc trốn. Hai ngọc phù nằm sát hai góc, muốn lấy thì phải rời giữa sân.

### 5.3. Mê Cung Nguyệt Thạch
**Cảnh:** đá trăng xanh lam đậm, tinh thể xanh ngọc mọc trên tường, trời đêm, khán đài và cờ tím. **Vai trò:** sân nhiều ngõ, đổi hướng liên tục.
```
 --------------------------------------------
|............................................|
|............................................|
|...................%%...................C...|
|...................%%.......P.....##........|
|........#########..%%.............##........|
|..................................##........|
|.....................XX...........##........|
|...........=====.....XX...........#.........|
|.....1...#...........XX.....=====......2....|
|........##...........XX.....................|
|........##..................................|
|........##.............%%..#########........|
|........##.....P.......%%...................|
|.......................%%...................|
|...C........................................|
|............................................|
 --------------------------------------------
```
| Vị trí | |
|---|---|
| Xuất phát | (−8,5; 0) · (8,5; 0) |
| Tường cao | (−4,7; −3,6) dài 4,5, nằm ngang · (4,7; 3,6) dài 4,5, nằm ngang · (−6,4; 2,6) dài 4,1, dọc · (6,4; −2,6) dài 4,1, dọc |
| Tường nứt | (1,2; 4,7) dài 3,1, dọc · (−1,2; −4,7) dài 3,1, dọc |
| Tường thấp | (4,4; 0,6) dài 2,6, nằm ngang · (−4,4; −0,6) dài 2,6, nằm ngang |
| Cổng đá xoay | (0; 0) dài 4,5, dọc |
| Cổng dịch chuyển | (−9,2; 6) · (9,2; −6) |
| Ngọc phù | (−3,4; 4,6) · (3,4; −4,6) |
| Hoa (tính trên sân Võ Đài đã phóng to) | (0; −7) · (0; 7) |

**Đánh thế nào:** không có cột, chỉ có tường. Cổng giữa sân quay nên đường bắn lúc mở lúc đóng. Cổng dịch chuyển nối hai góc xa nhau nhất.

### 5.4. Đền Sấm Sét
**Cảnh:** đá tím xanh, cờ xanh dương, đỉnh tường gắn ngọc xanh, trời tím đêm. **Vai trò:** sân ép di chuyển bằng sát thương.
```
 --------------------------------------------
|............................................|
|............................................|
|............................................|
|.............#......OOOO....................|
|.............###............===.............|
|...............###.........==...............|
|............................................|
|.........OO......................OO.........|
|.....1...OO...........P..........OO....2....|
|............................................|
|...............==.........###...............|
|.............===............###.............|
|....................OOOO......#.............|
|............................................|
|............................................|
|............................................|
 --------------------------------------------
```
| Vị trí | |
|---|---|
| Xuất phát | (−8,5; 0) · (8,5; 0) |
| Cột, bán kính 0,75 | (0; −4,6) · (0; 4,6) · (−6; 0) · (6; 0) |
| Tường cao | (3,5; 3,1) dài 3,4, nghiêng 45° · (−3,5; −3,1) dài 3,4, nghiêng 45° |
| Tường thấp | (3,5; −3,1) dài 2,6, nghiêng −45° · (−3,5; 3,1) dài 2,6, nghiêng −45° |
| Ngọc phù | (0; 0) |
| Hoa (tính trên sân Võ Đài đã phóng to) | (2,4; −7) · (−2,4; 7) |

**Đánh thế nào:** bốn bức tường nghiêng làm thành một vòng quanh ngọc phù, có bốn cửa vào, mỗi cửa có một cây cột đứng chắn. Đứng sau tường cao thì an toàn trước đạn nhưng dễ bị đẩy đập lưng.

### 5.5. Đảo Thiên Không
**Cảnh:** đá trắng ngà viền vàng nổi giữa trời, la bàn vàng giữa sân, biển mây phía dưới, đảo nhỏ trôi xung quanh. **Vai trò:** sân vực cơ bản, rộng và thoáng.
```
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~............................................~
~............................................~
~...^....................................^...~
~..........C...OOO...........................~
~..............OOO..........######...........~
~...........................######...........~
~............................................~
~............................................~
~........1...........................2.......~
~............................................~
~...........######...........................~
~...........######..........OOO..............~
~...........................OOO...C..........~
~...^....................................^...~
~............................................~
~............................................~
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```
| Vị trí | |
|---|---|
| Xuất phát | (−7; 0) · (7; 0) |
| Cột, bán kính 0,75 | (−3,4; −4) · (3,4; 4) |
| Tường cao | (3,9; −2,9) dài 3,3, nằm ngang · (−3,9; 2,9) dài 3,3, nằm ngang |
| Cổng dịch chuyển | (−5,6; −4,6) · (5,6; 4,6) |
| Bệ bật | (−9,4; 5,6) · (9,4; −5,6) · (9,4; 5,6) · (−9,4; −5,6) |
| Hoa (tính trên sân Võ Đài đã phóng to) | (0; −7) · (0; 7) |
| Cỡ sân sau mỗi lần rìa vỡ | 20 × 14 · 18 × 14 · 16 × 12 · 14 × 10 · 12 × 8 · 10 × 8 |

**Đánh thế nào:** thắng thua nằm ở mép sân. Bốn bệ mây ở bốn góc cứu người bị dồn. Rìa vỡ sáu nấc, cuối cùng còn 10 × 8 đv, các bệ mây và cổng dịch chuyển mất dần theo rìa.

### 5.6. Miệng Hỏa Sơn
**Cảnh:** đá nâu tím, la bàn cam rực, dung nham và khối lửa trôi phía dưới, trời đỏ sẫm. **Vai trò:** sân chật và nhanh nhất.
```
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~....................................~
~..^..............................^..~
~................OOOO................~
~........===......OO.................~
~..........===............T..........~
~....................................~
~......1.......................2.....~
~....................................~
~..........T............===..........~
~.................OO......===........~
~................OOOO................~
~..^..............................^..~
~....................................~
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```
| Vị trí | |
|---|---|
| Xuất phát | (−6; 0) · (6; 0) |
| Cột, bán kính 0,8 | (0; −3,6) · (0; 3,6) |
| Tường thấp | (3,8; 2,6) dài 2,8, nghiêng 25° · (−3,8; −2,6) dài 2,8, nghiêng 25° |
| Thùng nổ | (−3,9; 2,4) · (3,9; −2,4) |
| Bệ bật | (−7,6; 4,8) · (7,6; −4,8) · (7,6; 4,8) · (−7,6; −4,8) |
| Hoa (tính trên sân Võ Đài đã phóng to) | (2,4; −5,7) · (−2,4; 5,7) |
| Cỡ sân sau mỗi lần rìa vỡ | 16 × 11 · 14 × 10 · 12 × 9 · 10 × 8 |

**Đánh thế nào:** xuất phát chỉ cách nhau 12 đv, gần như vào là đánh. Thùng nổ đẩy 2,5 đv nên bắn đúng lúc thì hất được địch xuống dung nham, nhất là khi rìa đã vỡ. Rìa vỡ bốn nấc, còn 10 × 8 đv. Bệ bật ở đây là luồng khí nóng.

### 5.7. Bến Cảng Bão Tố
**Cảnh:** sàn gỗ nâu, kiện hàng làm tường, thùng đỏ, biển xanh xám cuộn phía dưới, trời bão. **Vai trò:** sân vực có nhiều thứ chen vào nhất.
```
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~............................................~
~............................................~
~........................................^...~
~.......T...........######...................~
~..........OOOO....########....OOOO..........~
~...........OO..................OO...........~
~...........................T................~
~............................................~
~........1...........................2.......~
~................T...........................~
~...........OO..................OO...........~
~..........OOOO....########....OOOO..........~
~...................######...........T.......~
~...^........................................~
~............................................~
~............................................~
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```
| Vị trí | |
|---|---|
| Xuất phát | (−7; 0) · (7; 0) |
| Cột, bán kính 0,8 | (−5; −3,2) · (5; −3,2) · (−5; 3,2) · (5; 3,2) |
| Tường cao | (0; 3,9) dài 3,9, nằm ngang · (0; −3,9) dài 3,9, nằm ngang |
| Thùng nổ | (−2,6; 1,7) · (2,6; −1,7) · (7,4; 4,6) · (−7,4; −4,6) |
| Bệ bật | (−9,4; 5,6) · (9,4; −5,6) |
| Hoa (tính trên sân Võ Đài đã phóng to) | (0; −7) · (0; 7) |
| Cỡ sân sau mỗi lần rìa vỡ | 20 × 14 · 18 × 14 · 16 × 12 · 14 × 10 · 12 × 8 · 10 × 8 |

**Đánh thế nào:** bốn cột và hai dãy kiện hàng chia sân thành nhiều lối. Sóng quét ngang làm chậm, dễ bị đẩy ngay sau đó. Chỉ có hai bệ bật (vòi nước) ở hai góc chéo nên hai góc còn lại nguy hiểm hơn. Rìa vỡ như Đảo Thiên Không.

### 5.8. Ngai Võ Thần *(chỉ Võ Đài)*
**Cảnh:** điện thờ đá tím, ngai có lưng là chùm lưỡi kiếm xòe quạt, thảm đỏ chạy từ ngai xuống Ấn, hai tượng chiến binh chống kiếm, chậu lửa xanh; nửa trước nứt vỡ thành vực, mây chiều hồng tím phía dưới. **Vai trò:** sân tranh mục tiêu.
```
 ------------------------------------------------------------
|............................................................|
|............................................................|
|............................................................|
|..............................h.............................|
|..........##....................................##..........|
|..........##....OO........................OO....##..........|
|..........##...OOOO......................OOOO...##..........|
|..........##.....O........%%%%%%%%........O.....##..........|
|..........#......................................#..........|
|..........1.......................................2.........|
|............................................................|
~............................................................~
~..........1................aaaaaa.................2.........~
~...........................aaaaaa...........................~
~.........==................aaaaaa................==.........~
~..........====.....OO..................OO.....====..........~
~..............=....OO..................OO....=..............~
~............................................................~
~..............................h.............................~
~....^..................................................^....~
~............................................................~
~............................................................~
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```
| Vị trí | |
|---|---|
| Xuất phát | (−10; −1,5) · (10; −1,5) · (−10; 1,5) · (10; 1,5) |
| Cột, bán kính 0,95 | (−6,4; −4,6) · (6,4; −4,6) |
| Cột, bán kính 0,8 | (−5; 5) · (5; 5) |
| Tường cao | (−9,6; −4,6) dài 4,1, dọc · (9,6; −4,6) dài 4,1, dọc |
| Tường nứt | (0; −3,8) dài 4,5, nằm ngang |
| Tường thấp | (−9; 4,4) dài 3,2, nghiêng 30° · (9; 4,4) dài 3,2, nghiêng −30° |
| Bệ bật | (−12,8; 8,8) · (12,8; 8,8) |
| Ấn, bán kính 1,7 | (0; 2,4) |
| Hoa (tính trên sân Võ Đài đã phóng to) | (0; −7,4) · (0; 7,4) |

**Đánh thế nào:** Ấn nằm ở nửa có vực, muốn lấy sức mạnh thì phải chịu nguy hiểm rớt đài. Nửa sau có tường thì an toàn nhưng dễ bị đập choáng. Rìa không vỡ, dùng vòng lửa.

## 6. Muốn thêm hoặc sửa sân thì cần biết

**Còn nhạt ở đâu** *(nhận xét của Claude, chưa phải ý người dùng)*
- Đảo, Hỏa Sơn, Bến Cảng dùng chung một khung cảnh, chủ yếu khác màu. Đấu Trường, Đền, Mê Cung cũng vậy. Chỉ Rừng và Ngai có cảnh riêng.
- Rừng, Mê Cung, Đảo và Ngai chưa có nguy hiểm riêng.
- Ngoài cổng đá xoay thì địa hình đứng yên suốt hiệp. Mọi sân đều là hình chữ nhật.
- Chỉ Ngai có mục tiêu để hai bên tranh nhau.

**Vùng đất trong cốt truyện và sân hiện có** *(vùng lấy từ `THE_GIOI.md`)*

| Vùng | Chất riêng | Sân hiện có |
|---|---|---|
| Vương Quốc Loren | Thánh hội, thành chính, quý tộc | Chưa có |
| Thành Phố Up / Down | Trên là học viện khoa học, dưới là sát thủ, ảo thuật, đấu trường ngầm | Chưa có |
| Vương Quốc Hơi Nước Watty | Máy hơi nước, trấn cao bồi, Cảng Rotter | Bến Cảng Bão Tố có thể là Cảng Rotter *(gợi ý)* |
| Khu Rừng Ánh Sao Navly | Rừng, lữ khách | Rừng Cổ Thụ có thể thuộc vùng này *(gợi ý)* |
| Vùng Đất Phía Đông | Tông môn kiếm đạo, nhẫn đạo | Chưa có |
| Deadzone | Làng bị nguyền, Biển Chết, Thị Trấn Vô Thanh | Chưa có |
| Hoang Mạc Lorrane | Nắng cháy, đêm lạnh, đền cổ chôn dưới cát, Đế Đô giàu có | Chưa có |

**Làm dễ hay khó**

| Mức | Việc |
|---|---|
| 🟢 **Dễ** | Xếp lại cột, bốn loại tường, thùng, cổng dịch chuyển, ngọc phù, bệ bật; đổi cỡ sân, kiểu viền, nhịp và độ đau của đá lở, sét, dung nham, sóng; đổi bảng màu |
| 🟡 **Vừa** | Nguy hiểm kiểu mới có vòng báo trước (bão cát, khí độc, xe chạy ngang); món địa hình mới (sàn trơn, cát lún, công tắc, cầu sập); đem bụi rậm sang sân khác; cảnh dựng riêng |
| 🔴 **Khó** | Sân không phải hình chữ nhật, nhiều tầng cao thấp, sàn tự di chuyển chở tướng, sân có lỗ ở giữa, quái trung lập biết đánh |

**Điều bắt buộc** *(rút ra từ tám sân đang có)*
1. **Công bằng hai bên:** đối xứng qua tâm sân hoặc đối xứng trái phải. Xuất phát hai bên như nhau.
2. **Báo trước:** nguy hiểm nào cũng báo dưới sàn ít nhất 1 giây, đủ cho máy và người chơi điện thoại né.
3. **Lối đi rộng từ 2 đv trở lên**, không có góc kẹt. Từ mỗi bên phải có ít nhất hai đường vào giữa.
4. **Sân vực phải có bệ bật hoặc đường thoát.** Lần thử đầu không có thì tướng đánh xa thua 80–95%.
5. **Đọc được trên màn điện thoại:** mỗi sân một, hai ý chính. Vật ở phía gần người xem phải thấp để không che tướng.
6. **Không chỉ lợi cho một kiểu tướng.** Có người đánh gần, đánh xa, đỡ đòn, hỗ trợ, triệu hồi, tàng hình.
7. Tên và hình là của riêng game, không chép sân của game hay phim nào.

**Vài tướng gắn với địa hình:** Koda bám được tường, cột và mép vực. Mira dạng ngôi sao bắc cầu qua vực. Borg dựng võ đài tròn, dây quanh võ đài tính như tường. Euclid kéo địch sang đấu trường riêng. Arthur có tảng đá cắm kiếm gần giữa sân.

## 7. Đề bài mẫu để dán cho AI

**Nghĩ sân mới**
> Đọc tài liệu trên. Hãy nghĩ 5 sân mới, mỗi sân thuộc một vùng đất chưa có sân. Mỗi sân có một ý chính mà chưa sân nào có, khiến người chơi phải đổi cách đứng và cách đẩy. Ưu tiên việc mức 🟢 và 🟡. Tuân đủ mục "Điều bắt buộc". Trả lời theo mẫu bên dưới.

**Làm sân cũ hay hơn**
> Đọc tài liệu trên. Với từng sân trong tám sân, chỉ ra điểm nhạt nhất và đề xuất đúng một thay đổi để sân có cá tính rõ hơn. Nói rõ thay đổi đó có lợi cho kiểu tướng nào, bất lợi cho kiểu nào, và cách giữ công bằng.

**Mẫu trả lời cho mỗi sân** (đủ các mục này thì Claude dựng vào game được)
```
Tên sân · vùng đất · cỡ (đv) · viền: tường / vực / nửa nửa
Ý chính trong một câu:
Cảnh: vật liệu, 3 màu chính, ánh sáng, thứ gì chuyển động ở nền
Sơ đồ chữ: cùng ký hiệu và cỡ ô như mục 5
Vị trí: từng món (x, z), dài, nghiêng bao nhiêu độ
Nguy hiểm riêng: từ giây mấy, bao lâu một lần, báo trước mấy giây, tác dụng
Diễn biến một hiệp: giây 0–15, 15–45, sau 45
Lợi cho kiểu tướng nào, bất lợi cho kiểu nào, cân lại bằng gì
Khác gì ở Võ Đài 2 đấu 2
Mức khó: 🟢 / 🟡 / 🔴 cho từng phần
```
