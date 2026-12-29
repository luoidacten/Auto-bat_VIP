# BẢN ĐỒ — Mười bảy sân đang có trong game

> Dán cả file này cho AI, rồi dán thêm một đề bài ở **mục 7**. Muốn AI thấy hình thì gửi kèm ảnh trong `ban_do/`: mỗi sân một ảnh, đủ các biến thể, mỗi hình đổi đúng một thứ so với hình đầu (vòng xanh là lối đang mở, dấu đỏ là lối bị bịt).
> Vị trí và con số lấy thẳng từ code ngày 29/12/2026 (`tools/may/bandomd.py` tự viết lại mục 4 và 5). Chỗ nào là nhận xét hay gợi ý thì có ghi rõ.
> **1 đv = bề ngang một tướng.** Tọa độ `(x, z)`: giữa sân là `(0, 0)`, x dương là bên phải, z dương là phía gần người xem.

## 1. Game này là gì
- Tướng đánh nhau trên một sân, nhìn từ trên chéo xuống, hình 3D kiểu truyện tranh. Camera đi theo tướng, không thấy hết sân. Người chơi tự điều khiển, hoặc làm huấn luyện viên cho máy đánh. Chơi trên máy tính và điện thoại cầm ngang.
- **Solo:** 1 đấu 1, 5 hiệp, thắng 3 là thắng. Mỗi hiệp một sân khác, đi hết lượt rồi mới lặp lại.
- **Võ Đài:** 4 đội, mỗi trận 2 đấu 2. Dùng lại các sân Solo phóng to 1,15 lần, thêm sân riêng Ngai Võ Thần.
- Một hiệp thường dài khoảng 35–70 giây.
- **Chất riêng của game là đẩy:** nhiều chiêu đẩy địch 1–3 đv. Đẩy vào tường thì choáng, đẩy xuống vực thì chết ngay.
- **Sương mù:** mỗi tướng chỉ thấy trong 9 đv, tường che mắt. Địch khuất thì chỉ còn ảnh ở chỗ thấy cuối trong 6 giây.

| Để hình dung cỡ sân | |
|---|---|
| Tốc chạy của tướng | 2,9–3,8 đv mỗi giây, thường là 3,45; 3 giây không đánh nhau và không thấy địch thì nhanh thêm 30% |
| Tầm đánh gần | 1,4–3,4 đv, thường là 1,8 |
| Tầm đánh xa | 4,5–8,5 đv, thường là 5,5 |
| Một cú lướt | khoảng 3–5 đv |
| Hai bên lúc xuất phát | cách nhau 29–39 đv |

## 2. Luật chung của mọi sân

**Bốn điều phải giữ khi làm sân** *(người dùng dặn)*
1. Mỗi sân **một đặc trưng**, nói được bằng một câu. Tường, cây, hoa đều xếp để phục vụ đặc trưng đó.
2. Bố cục **cố định và có lý do**: đặc trưng nằm chỗ hai bên phải gặp nhau, có hai, ba lối đi, rìa sân cũng có chỗ nấp.
3. **Mỗi lần sân hiện ra một khác:** mỗi sân có vài trục biến thể bốc riêng (gai kiểu nào, có tàu buôn không, cổng ở góc nào…), thêm một trục lối bị bịt. Đầu hiệp có bảng nhỏ báo hiệp này khác gì. Đặc trưng thì không đổi, nguy hiểm chạy theo nhịp đều, nhìn là học được.
4. **Mọi sát thương của sân tính theo % máu tối đa**, từ 1% tới 25% một lần. Bo càng thu càng đau, nhưng không vượt 25%.

**Hai kiểu viền**

| Viền | Bị đẩy vào thì sao |
|---|---|
| 🧱 **Tường** | Choáng 0,5 giây, thêm 0,1 giây cho mỗi đv còn dư (tối đa 1 giây), mất 40 +10 mỗi cấp máu. Mỗi người chỉ dính lại sau 4 giây. Đập vào cột và tường trong sân cũng tính |
| 🕳 **Vực** | Văng ra ngoài là chết ngay, đồng đội không cứu được. Đi bộ thì không rớt, chỉ bị đẩy hoặc bị sân cuốn mới rớt. 5 giây đầu có rào sáng chặn lại |

**Ép kết thúc hiệp**

| Lúc | Chuyện gì |
|---|---|
| Giây 60 *(Võ Đài 55)* | Sân tường: **vòng lửa** khép từ góc vào giữa trong 40 giây, còn bán kính 4. Đứng ngoài vòng mất 3% máu tối đa mỗi giây, xuyên khiên. Sân vực: **rìa vỡ** từng nấc, cách nhau 6,5 giây, báo trước 1,5 giây |
| Cùng lúc đó | **Đặc trưng của sân mạnh lên** theo mức sân đã thu (ghi ở dòng "Bo thu" của từng sân) |
| Giây 90 | Mọi sát thương tăng 10% mỗi 3 giây, hồi máu và khiên mới chỉ còn 40% |

**Ba món có ở mọi sân, đặt cố định**

| Món | Tác dụng |
|---|---|
| **Cây Sức Mạnh** `Y` (hai cây) | Từ giây 15. Mỗi đòn đánh thường vào cây (đánh từ xa cũng được, miễn trong tầm đánh; chiêu thì không tính): hồi 7% máu, 12% mana, giáp ảo 6% máu, bớt hồi chiêu, và một tầng +12 giáp, +8% tốc chạy trong 5 giây, tối đa 3 tầng. Cây chịu ba đòn rồi nghỉ 35 giây |
| **Hoa Sinh Mệnh** `H` | Giây 25 ra nụ, giây 35 nở. Đứng yên 3 giây thì ăn được: hồi 20% máu và một lần Hồi Sinh (gục thì dậy với 30% máu) |
| **Đá Tỏa Sáng** `D` | Chỉ ở sân có bụi rậm. Đánh một đòn thì soi sáng 8 đv quanh đá trong 6 giây cho phe mình |

**Võ Đài:** đồng đội ngã để lại vòng hồn 10 giây, đứng trong đó 3 giây thì cứu dậy.

## 3. Các món địa hình đã có sẵn trong máy
Sân đấu chỉ dùng món phục vụ đặc trưng của nó. Các món còn lại vẫn chạy được, đặt vào là dùng.

| Món | Tác dụng | Đang dùng |
|---|---|---|
| **Cột, tường cao** | Chặn người, tầm nhìn và đạn | Mọi sân |
| **Tường thấp** | Chỉ chặn chân. Đạn bay qua, lướt thì nhảy qua | Xưởng, Đồi Gió, Con Tàu |
| **Bụi rậm** | Đứng trong bụi thì địch không thấy, trừ khi vào cùng bụi, tới gần 2,2 đv, hoặc vừa ra đòn hay trúng đòn trong 1 giây | Rừng, Gvant |
| **Tường quay, tường đổ, ô mây sụp, sàn chở người, gió, lỗ thủng** | Xem từng sân ở mục 5 | Theo sân |
| **Cổng đứng** | Đứng vào 0,5 giây là sang cổng kia, rồi cả hai cổng nghỉ 10 giây | Mê Cung, Đảo Thiên Không, Đảo Rune, Viện Công Nghệ |
| **Lò xo** | Giẫm vào thì bật 5 đv vào giữa sân | Đảo Thiên Không, Đền, Viện Công Nghệ (tùy hiệp) |
| **Bẫy chông dưới đất, cưa chạy quanh tường, tường ẩn hiện, lốc xoáy, đàn thú, quái, thùng hàng rơi, sách ma thuật** | Xem từng sân ở mục 5 | Tùy hiệp |
| **Tường nứt** | Trúng 3 chiêu thì sập. Đẩy người vào thì sập ngay và đau gấp rưỡi | Chưa dùng |
| **Thùng nổ** | Ai đánh cũng nổ: cháy ngòi 0,45 giây, bán kính 2,2, đẩy 2,5 đv, trúng cả người bắn | Chưa dùng |
| **Cổng đi liền** | Bước vào là ra cổng kia ngay, mỗi người 3,5 giây một lần. Đạn cũng chui được | Chưa dùng |
| **Ngọc phù** | Nhặt để mạnh lên trong 6 giây | Chưa dùng |

## 4. So nhanh các sân

| Sân | Cỡ | Viền | Đặc trưng |
|---|---|---|---|
| **Đấu Trường Đá** | 40 × 30 | 🧱 bốn phía là tường | Tường nào cũng giấu chông: lại gần là chông bật ra, bị đẩy vào thì càng đau |
| **Rừng Cổ Thụ** | 40 × 30 | 🧱 bốn phía là tường | Chặt cây khổng lồ cho đổ đè địch, thân cây nằm lại thành tường; thân cây cũng chặt được |
| **Mê Cung Nguyệt Thạch** | 40 × 30 | 🧱 bốn phía là tường | Hai vòng tường quay một nấc theo nhịp, cửa thành tường, tường thành cửa |
| **Đảo Thiên Không** | 40 × 30 | 🕳 bốn phía là vực | Dải mây rộng sụp dây chuyền sau lưng bạn, chỉ cầu đá giữa là chắc |
| **Đền Sấm Sét** | 40 × 30 | 🧱 bốn phía là tường | Bốn cột nối rào điện đổi hình theo nhịp, canh lúc tắt mà qua |
| **Miệng Hỏa Sơn** | 36 × 26 | 🕳 bốn phía là vực | Dung nham dâng ngập sân, phải giành chỗ đứng trên đá |
| **Bến Cảng Bão Tố** | 40 × 30 | hai đầu 🧱, trên dưới 🕳 | Sóng thần quét qua theo nhịp, nấp sau thùng hàng |
| **Ngai Võ Thần** | 50 × 34 | nửa sau 🧱, nửa trước 🕳 | Chiếm Ấn giữa sân thì tượng khổng lồ chém giúp |
| **Xưởng Cơ Khí** | 40 × 22 | 🕳 bốn phía là vực | Hai băng chuyền chạy ngược nhau trên dung nham, lúc tăng tốc lúc dừng hẳn; thùng rơi xuống trôi theo |
| **Đồi Gió** | 40 × 26 | hai đầu 🧱, trên dưới 🕳 | Gió đổi hướng theo vòng, thổi người, bẻ đường đạn; nép sau tường, sau cối xay thì khuất gió |
| **Con Tàu Lucas** | 44 × 20 | hai đầu 🧱, trên dưới 🕳 | Tàu lắc giữa bão: nghiêng là trượt, thùng rượu to cuốn người đi, pháo địch dội lên boong |
| **Đảo Rune** | 40 × 30 | 🧱 bốn phía là tường | Hai bệ rune thay phiên sáng, phe nào đứng một mình 2,5 giây thì được phép |
| **Đồng Cỏ Gvant** | 40 × 30 | 🧱 bốn phía là tường | Cỏ cao khắp nơi giấu người; đánh đổ chum lửa thì cỏ cháy lan, cả hiệp chỉ một lần |
| **Học Viện Pháp Thuật** | 40 × 30 | 🧱 bốn phía là tường | Hai tia từ cầu pha lê quét vòng như kim đồng hồ, tường cản được tia |
| **Đảo Nổi Latter** | 40 × 30 | 🕳 bốn phía là vực | Giếng gió giữa đảo: gió thổi thì nhảy vào bay sang bờ kia, gió lặng thì là vực |
| **Viện Công Nghệ Cao** | 40 × 30 | 🧱 bốn phía là tường | Cứ 5 giây máy quét lộ hết mọi người: bị lộ thì đổi chỗ bằng cổng, lò xo |
| **Đảo Quỷ** | 40 × 30 | 🕳 bốn phía là vực | Vào Vùng Hư Ảnh là được ngụy trang nhưng nhìn gần; bão bóng đêm làm mù tất cả theo nhịp |

## 5. Từng sân

Mỗi ô ngang là 1 đv, mỗi hàng là 2 đv. `#` tường cao, `=` tường thấp, `%` tường quay, `O` cột (hoặc cây khổng lồ, cối xay, cầu pha lê), `b` bụi, `~` mây sụp, `o` đá khô, `.` giếng gió, `a` Ấn, `R` bệ rune, `T` chum lửa, `S` tượng, `Y` Cây Sức Mạnh, `H` Hoa Sinh Mệnh, `D` Đá Tỏa Sáng, `1` `2` chỗ xuất phát, `?` lối có hiệp mở, có hiệp bịt. Nghiêng dương: đầu phải chúc về phía người xem.

### 5.1. Đấu Trường Đá

Cỡ 40 × 30, 🧱 bốn phía là tường. **Tường nào cũng giấu chông: lại gần là chông bật ra, bị đẩy vào thì càng đau.**

- **Luật:** Tường nào cũng giấu chông: lại gần mặt tường thì 0,5 giây sau chông bật ra dài 1,45 đv, mất 12% máu và bị trói 0,6 giây. Bị đẩy vào tường thì chông bật ngay, mất 20%. Từ giây 9, cứ 11 giây có đá: rơi thành cụm năm tảng (10% mỗi tảng), hoặc hai tảng lăn thẳng qua sân (15%, đẩy 3,5 đv).
- **Chơi sao:** Đừng đứng sát tường. Đẩy địch vào tường là ăn lớn.
- **Bo thu:** đá tới dày hơn, mọi thứ đau hơn.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Gai: không có / bẫy chông dưới đất ở bốn cửa / bẫy chông dưới đất ở lối ngoài / chông đổi thành cưa máy
  - Đá: đá rơi từng cụm / đá tảng lăn qua sân
  - Lối bị bịt: không bịt gì / chặn hai góc chéo / chặn hai góc chéo

```
|             #             #             |
|             #             #             |
|             #      Y      #             |
|      O                           O      |
|                ?#######?                |
|#####        ????       ????        #####|
|            ??             ??            |
|            #               #            |
|    1       #       H       #       2    |
|            ??             ??            |
|#####        ????       ????        #####|
|                ?#######?                |
|      O                           O      |
|             #      Y      #             |
|             #             #             |
|             #             #             |
```

- Tường: (0, −6.5) dài 7 nghiêng 0°; (0, 6.5) dài 7 nghiêng 0°; (−8.5, 0) dài 6 nghiêng 90°; (8.5, 0) dài 6 nghiêng 90°; (−6.8, −12.7) dài 4 nghiêng 90°; (6.8, −12.7) dài 4 nghiêng −90°; (−6.8, 12.7) dài 4 nghiêng −90°; (6.8, 12.7) dài 4 nghiêng 90°; (−17.5, −5.2) dài 4.4 nghiêng 0°; (17.5, −5.2) dài 4.4 nghiêng 0°; (−17.5, 5.2) dài 4.4 nghiêng 0°; (17.5, 5.2) dài 4.4 nghiêng 0°
- Cột: (−13.5, −9.5), (−13.5, 9.5), (13.5, 9.5), (13.5, −9.5)
- Cây Sức Mạnh: (0, −11), (0, 11); Hoa Sinh Mệnh: (0, 0)

### 5.2. Rừng Cổ Thụ

Cỡ 40 × 30, 🧱 bốn phía là tường. **Chặt cây khổng lồ cho đổ đè địch, thân cây nằm lại thành tường; thân cây cũng chặt được.**

- **Luật:** Cây khổng lồ trúng 3 chiêu thì đổ về phía trước mặt người đánh: thân dài 8, rộng 2, báo 1,2 giây, đè mất 20% máu và choáng 0,8 giây. Thân nằm lại thành tường, đánh tiếp thì chặt đứt được. Có bụi rậm và hai Đá Tỏa Sáng.
- **Chơi sao:** Canh góc để cây đè địch, hoặc cho cây đổ chặn đường rút.
- **Bo thu:** cây đã xém, chỉ cần 2 chiêu là đổ.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Bụi: không có / rừng rậm thêm bụi
  - Gốc cây to: gốc cây to ở giữa và cạnh Cây Sức Mạnh / gốc cây to giữa sân / gốc cây khổng lồ giữa sân
  - Lối bị bịt: không bịt gì / cây đổ chắn lối giữa / cây đổ chắn lối bên

```
|                    #                    |
|                    #                    |
|    bbb        bbb  #   Y     bbb        |
|    bbb        bbb            bbb   #### |
|            O ????? O ?           D      |
| #####                ??????             |
|                    H  bb   O   bbb      |
|                       bb       bbb      |
|    1 bbb       bb                  2    |
|      bbb       bb  H                    |
|            O??????                ##### |
|      D           ? O ????? O            |
| ####   bbb            bbb        bbb    |
|        bbb         #  bbb        bbb    |
|                Y   #                    |
|                    #                    |
```

- Tường: (0.4, −12.5) dài 4.4 nghiêng 90°; (−0.4, 12.5) dài 4.4 nghiêng 90°; (−17.4, −5.4) dài 4.4 nghiêng 0°; (17.4, 5.4) dài 4.4 nghiêng 0°; (−17.8, 9.8) dài 3.8 nghiêng 0°; (17.8, −9.8) dài 3.8 nghiêng 0°
- Cây khổng lồ: (0, −6.5), (0, 6.5), (−8.5, 4), (8.5, −4), (−7.5, −7), (7.5, 7)
- Cây Sức Mạnh: (−4.5, 12), (4.5, −12); Hoa Sinh Mệnh: (0, 3.6), (0, −3.6); Đá Tỏa Sáng: (−14.5, 6.2), (14.5, −6.2)

### 5.3. Mê Cung Nguyệt Thạch

Cỡ 40 × 30, 🧱 bốn phía là tường. **Hai vòng tường quay một nấc theo nhịp, cửa thành tường, tường thành cửa.**

- **Luật:** Hai vòng tường đồng tâm. Cứ 10 giây một vòng quay một nấc (vòng ngoài 30 độ, vòng trong 45 độ), báo trước 1,5 giây: cửa thành tường, tường thành cửa. Cổng không gian ở góc sân: đứng vào 0,5 giây là sang cổng kia, rồi cả hai cổng nghỉ 10 giây.
- **Chơi sao:** Thuộc nhịp quay để cắt đuôi hoặc nhốt địch; đi cổng để đổi bên.
- **Bo thu:** quay nhanh hơn.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Cửa xoay: cửa đá xoay giữa sân / không có
  - Gai: không có / bẫy chông ở hành lang / bẫy chông ở lối ngoài
  - Cổng và tường quanh cổng: cổng không gian ở bốn góc / cổng không gian ở hai góc chéo / cổng không gian ở hai góc chéo / cổng không gian ở bốn góc / cổng không gian ở hai góc chéo / cổng không gian ở hai góc chéo
  - Tường ẩn: không có / tường ẩn hiện theo nhịp

```
|              #           #              |
|              #           #              |
|     #####    # %%%%%%%%% #    #####     |
|     #       %             %       #     |
|     #      %%      Y      %%      #     |
|     #     %%     %%%%%     %%     #     |
|          %%   %         %   %%          |
|          %    %         %    %          |
|   1      %    %    H    %    %      2   |
|          %%                 %%          |
|     #     %%     %%%%%     %%     #     |
|     #      %%      Y      %%      #     |
|     #       %  %%%%%%%%%  %       #     |
|     #####    #           #    #####     |
|              #           #              |
|              #           #              |
```

- Tường: (−15, −6.5) dài 4 nghiêng 90°; (15, 6.5) dài 4 nghiêng 90°; (−15, 6.5) dài 4 nghiêng 90°; (15, −6.5) dài 4 nghiêng 90°; (−13.2, −11.9) dài 4.4 nghiêng 0°; (13.2, −11.9) dài 4.4 nghiêng 0°; (−13.2, 11.9) dài 4.4 nghiêng 0°; (13.2, 11.9) dài 4.4 nghiêng 0°; (−6.2, −13.1) dài 3.4 nghiêng 90°; (6.2, −13.1) dài 3.4 nghiêng −90°; (−6.2, 13.1) dài 3.4 nghiêng −90°; (6.2, 13.1) dài 3.4 nghiêng 90°
- Cây Sức Mạnh: (0, −7.6), (0, 7.6); Hoa Sinh Mệnh: (0, 0)

### 5.4. Đảo Thiên Không

Cỡ 40 × 30, 🕳 bốn phía là vực. **Dải mây rộng sụp dây chuyền sau lưng bạn, chỉ cầu đá giữa là chắc.**

- **Luật:** Hai dải mây rộng nối hai bờ. Có người giẫm 0,45 giây thì mảng mây rung 1,15 giây rồi sụp, kéo sụp lan sang mảng bên cạnh; 7 giây sau mới mọc lại. Chỉ cầu đá giữa là chắc. Giữa mép trái và mép phải có hai Cổng Thiên Giới, đứng vào 0,5 giây là sang bên kia, rồi nghỉ 10 giây.
- **Chơi sao:** Chạy qua mây để cắt đường kẻ đuổi. Đừng đứng lì, đừng quay lại đường cũ.
- **Bo thu:** mây sụp nhanh hơn, mọc lại chậm hơn; rìa đảo vỡ dần.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Tường quanh cổng: cổng kẹp giữa hai tường / cổng sau tường chéo / cổng chỉ mở một phía
  - Lò xo: không có / lò xo mây
  - Mây dày: không có / mây dày làm bụi nấp / mây dày che kín chỗ sàn lở
  - Lối bị bịt: không bịt gì / cầu đá bị chặn

```
|                 #     #                 |
|            ~ ~  #     #  ~ ~            |
|    #####        #  Y  #        #####    |
|            ~ ~           ~ ~            |
|        O         #####         O        |
|            ~ ~           ~ ~            |
|                                         |
|              ?           ?              |
|    1         ?     H     ?         2    |
|                                         |
|        O   ~ ~           ~ ~   O        |
|                  #####                  |
|            ~ ~           ~ ~            |
|    #####        #  Y  #        #####    |
|            ~ ~  #     #  ~ ~            |
|                 #     #                 |
```

- Tường: (0, −7) dài 5 nghiêng 0°; (0, 7) dài 5 nghiêng 0°; (−14.4, −10.2) dài 4.4 nghiêng 0°; (14.4, −10.2) dài 4.4 nghiêng 0°; (−14.4, 10.2) dài 4.4 nghiêng 0°; (14.4, 10.2) dài 4.4 nghiêng 0°; (−3.1, −12.6) dài 3.2 nghiêng 90°; (3.1, −12.6) dài 3.2 nghiêng −90°; (−3.1, 12.6) dài 3.2 nghiêng −90°; (3.1, 12.6) dài 3.2 nghiêng 90°
- Cột: (−12, −6), (−12, 6), (12, 6), (12, −6)
- Cây Sức Mạnh: (0, −10.5), (0, 10.5); Hoa Sinh Mệnh: (0, 0)

### 5.5. Đền Sấm Sét

Cỡ 40 × 30, 🧱 bốn phía là tường. **Bốn cột nối rào điện đổi hình theo nhịp, canh lúc tắt mà qua.**

- **Luật:** Bốn cột nối nhau bằng rào điện, lần lượt ba hình. Mỗi hình cháy 3,5 giây, tắt 2,7 giây, báo trước 1,3 giây; chạm rào mất 10% máu, choáng 0,6 giây. Từ giây 11, cứ 8 giây sét giáng xuống gần từng người, báo trước 1 giây, mất 9%.
- **Chơi sao:** Canh lúc tắt mà qua, hoặc đẩy địch vào rào đang cháy. Thấy vòng sáng dưới chân thì bước ra.
- **Bo thu:** rào cháy lâu hơn, sét dày hơn.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Thêm sét: không có / sét đánh dồn dập
  - Thêm tường: không có / thêm tường trong đền
  - Lò xo: không có / lò xo bốn góc
  - Lối bị bịt: không bịt gì / cửa giữa bị chặn

```
|              #           #              |
|              #           #              |
|     #####    #  #######  #      Y       |
|                                         |
| ####  #    O               O    #  #### |
|       #                         #       |
|       #                         #       |
|       ?                         ?       |
|   1   ?            H            ?   2   |
|       #                         #       |
|       #                         #       |
| ####  #    O               O    #  #### |
|                                         |
|       Y      #  #######  #    #####     |
|              #           #              |
|              #           #              |
```

- Tường: (0, −11) dài 6 nghiêng 0°; (0, 11) dài 6 nghiêng 0°; (−13, −4.2) dài 4 nghiêng 90°; (13, 4.2) dài 4 nghiêng 90°; (−13, 4.2) dài 4 nghiêng 90°; (13, −4.2) dài 4 nghiêng 90°; (−12.6, −10.6) dài 4.8 nghiêng 0°; (12.6, 10.6) dài 4.8 nghiêng 0°; (−6, −13.1) dài 3.4 nghiêng 90°; (6, −13.1) dài 3.4 nghiêng −90°; (−6, 13.1) dài 3.4 nghiêng −90°; (6, 13.1) dài 3.4 nghiêng 90°; (−17.9, −7.4) dài 3.8 nghiêng 0°; (17.9, −7.4) dài 3.8 nghiêng 0°; (−17.9, 7.4) dài 3.8 nghiêng 0°; (17.9, 7.4) dài 3.8 nghiêng 0°
- Cột thu lôi: (−8, −7), (8, −7), (8, 7), (−8, 7)
- Cây Sức Mạnh: (−13, 10.5), (13, −10.5); Hoa Sinh Mệnh: (0, 0)

### 5.6. Miệng Hỏa Sơn

Cỡ 36 × 26, 🕳 bốn phía là vực. **Dung nham dâng ngập sân, phải giành chỗ đứng trên đá.**

- **Luật:** Từ giây 18, cứ 22 giây dung nham dâng ngập cả sân trong 5 giây, báo trước 2,5 giây; chỉ năm tảng đá là khô, đứng dưới dung nham mất 4,5% máu mỗi nửa giây. Từ giây 8, cứ 8 giây có cầu lửa rơi, mất 10%.
- **Chơi sao:** Giành chỗ trên đá trước, rồi đẩy địch xuống.
- **Bo thu:** dung nham dâng dày hơn; rìa vỡ dần.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Cầu và dung nham: không có / dung nham dâng thì cầu đá hiện, có vật chắn / dung nham dâng thì cầu đá hiện / vực Mực: giây 20 dung nham dâng và không rút nữa
  - Lối bị bịt: không bịt gì / hai tảng đá đã chìm / hai tảng đá đã chìm

```
|                                     |
|           ####       ####           |
|       ooo        Y        ooo       |
|   #  ooooo               ooooo  #   |
|   #   ooo  O           O  ooo   #   |
|   #              o              #   |
|    1       #  oooHooo  #       2    |
|            #   ooooo   #            |
|   #            ooooo            #   |
|   #    o   O           O   o    #   |
|   #  ooooo               ooooo  #   |
|        o         Y         o        |
|           ####       ####           |
|                                     |
```

- Tường: (−6.4, 0) dài 3.2 nghiêng 90°; (6.4, 0) dài 3.2 nghiêng 90°; (−5.4, −10.4) dài 3.8 nghiêng 0°; (5.4, −10.4) dài 3.8 nghiêng 0°; (−5.4, 10.4) dài 3.8 nghiêng 0°; (5.4, 10.4) dài 3.8 nghiêng 0°; (−14.6, −4.6) dài 3.4 nghiêng 90°; (14.6, −4.6) dài 3.4 nghiêng −90°; (−14.6, 4.6) dài 3.4 nghiêng −90°; (14.6, 4.6) dài 3.4 nghiêng 90°
- Cột: (−5.6, −5.6), (−5.6, 5.6), (5.6, 5.6), (5.6, −5.6)
- Cây Sức Mạnh: (0, −9.6), (0, 9.6); Hoa Sinh Mệnh: (0, 0)

### 5.7. Bến Cảng Bão Tố

Cỡ 40 × 30, hai đầu 🧱, trên dưới 🕳. **Sóng thần quét qua theo nhịp, nấp sau thùng hàng.**

- **Luật:** Từ giây 14, cứ 14 giây một cơn sóng thần quét dọc sân, lần lượt từ hai phía, báo trước 2,2 giây. Trúng sóng mất 20% máu và bị đẩy 6 đv, dễ rơi xuống biển. Nấp ngay sau thùng hàng (trong 2 đv) thì không sao.
- **Chơi sao:** Giữ chỗ nấp, đuổi địch ra khỏi chỗ nấp khi sóng tới.
- **Bo thu:** sóng tới dày hơn.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Sóng: không có / có thêm sóng nhỏ quét ngang
  - Tàu buôn: không có / tàu giao thương ném đồ lên bến
  - Thêm tường: không có / thêm thùng hàng
  - Lối bị bịt: không bịt gì / thùng hàng chắn lối giữa / thùng hàng chắn lối ngoài

```
|                                         |
|                                         |
|           ?           #####   #####     |
|     ##### ?                             |
|           ?        Y                    |
|             #####            #####      |
|#####     ?                   ?          |
|          ?                   ?          |
|    1     ?         H         ?     2    |
|                                    #####|
|      #####            #####             |
|                    Y        ?           |
|             #####           ? #####     |
|     #####                   ?           |
|                                         |
|                                         |
```

- Tường: (−5.4, −4.6) dài 4.6 nghiêng 0°; (5.4, 4.6) dài 4.6 nghiêng 0°; (−12.4, 4.6) dài 4.6 nghiêng 0°; (12.4, −4.6) dài 4.6 nghiêng 0°; (−13.4, −9) dài 4.6 nghiêng 0°; (13.4, 9) dài 4.6 nghiêng 0°; (4.6, −10) dài 4.6 nghiêng 0°; (−4.6, 10) dài 4.6 nghiêng 0°; (−12.6, 11) dài 4.6 nghiêng 0°; (12.6, −11) dài 4.6 nghiêng 0°; (−18, −3.4) dài 3.8 nghiêng 0°; (18, 3.4) dài 3.8 nghiêng 0°
- Cây Sức Mạnh: (0, −7.4), (0, 7.4); Hoa Sinh Mệnh: (0, 0)

### 5.8. Ngai Võ Thần

Cỡ 50 × 34, nửa sau 🧱, nửa trước 🕳. **Chiếm Ấn giữa sân thì tượng khổng lồ chém giúp.**

- **Luật:** Giữa sân có Ấn cắm thanh kiếm. Một phe đứng riêng trong vòng 2 giây thì cả phe được giáp ảo 15% máu, +10% sát thương, +18 giáp và kháng phép, +15% tốc đánh, +10% tốc chạy trong 8 giây, và tượng khổng lồ chém một nhát dài 22, rộng 2,5 về phía địch (18% máu, sát thương chuẩn, đẩy 3 đv). 14 giây sau Ấn mở lại. Phe ít người đứng hơn chỉ cần 1,2 giây. Nửa sau là tường, nửa trước là vực.
- **Chơi sao:** Tranh Ấn, đứng sao cho nhát chém hất địch xuống vực. Chỉ có ở Võ Đài.
- **Bo thu:** Ấn mở lại nhanh hơn.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Thanh kiếm: như mặc định / ngai vàng vô chủ: không có thanh kiếm
  - Lối bị bịt: không bịt gì / hai lối vào Ấn bị chặn

```
|                                                   |
|                    S         S                    |
|                                                   |
| #####   #                               #   ##### |
|         #                               #         |
|         #    O       #######       O    #         |
|         #                               #         |
|                 ??             ??                 |
|      1           ??           ??           2      |
|                   ?           ?                   |
|      1      Y         aaaaa         Y      2      |
|                                                   |
| ######                                     ###### |
|          #     O                 O     #          |
|          #                             #          |
|          #      ####    H    ####      #          |
|                                                   |
|                                                   |
```

- Tường: (−16, −7.4) dài 6 nghiêng 90°; (16, −7.4) dài 6 nghiêng −90°; (0, −6.4) dài 6.8 nghiêng 0°; (−21.4, 6.2) dài 5.2 nghiêng 0°; (21.4, 6.2) dài 5.2 nghiêng 0°; (−15.4, 10.6) dài 4.8 nghiêng 90°; (15.4, 10.6) dài 4.8 nghiêng −90°; (−22, −10.6) dài 4.8 nghiêng 0°; (22, −10.6) dài 4.8 nghiêng 0°; (−6.4, 13.6) dài 3.8 nghiêng 0°; (6.4, 13.6) dài 3.8 nghiêng 0°
- Cột: (−10.8, −7.4), (10.8, −7.4), (−8.5, 8.6), (8.5, 8.6)
- Cây Sức Mạnh: (−12.4, 2.4), (12.4, 2.4); Hoa Sinh Mệnh: (0, 13); Tượng: (−5.3, −14.5), (5.3, −14.5)

### 5.9. Xưởng Cơ Khí

Cỡ 40 × 22, 🕳 bốn phía là vực. **Hai băng chuyền chạy ngược nhau trên dung nham, lúc tăng tốc lúc dừng hẳn; thùng rơi xuống trôi theo.**

- **Luật:** Hai băng chuyền chạy ngược nhau, 1,7 đv mỗi giây; hết băng là dung nham. Cứ 10 giây băng lại chạy nhanh gấp đôi hoặc dừng hẳn trong 3,5 giây. Thùng gỗ dài ngắn khác nhau rơi xuống băng, trúng thì mất 11% máu, rồi thành vật cản trôi theo. Mép trên, mép dưới và dải thép giữa đứng yên.
- **Chơi sao:** Đi ngược băng để giữ chỗ, đẩy địch xuôi băng để nó trôi đi.
- **Bo thu:** băng chạy nhanh hơn 60%.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Lối bị bịt: không bịt gì / lối cuối băng bị chặn / lối giữa hẹp lại

```
|       =======      #      =======       |
|                    #                    |
|                                         |
|                                         |
|                                         |
|                                         |
|  1 ???? Y######??? H ???######Y ???? 2  |
|                                         |
|                                         |
|                                         |
|                    #                    |
|       =======      #      =======       |
```

- Tường: (−7, 0) dài 5.2 nghiêng 0°; (7, 0) dài 5.2 nghiêng 0°; (0, −9.8) dài 1.9 nghiêng 90°; (0, 9.8) dài 1.9 nghiêng 90°; (−9.6, −10.6) dài 6.8 nghiêng 0° (thấp); (9.6, −10.6) dài 6.8 nghiêng 0° (thấp); (−9.6, 10.6) dài 6.8 nghiêng 0° (thấp); (9.6, 10.6) dài 6.8 nghiêng 0° (thấp)
- Cây Sức Mạnh: (−11.3, 0), (11.3, 0); Hoa Sinh Mệnh: (0, 0)

### 5.10. Đồi Gió

Cỡ 40 × 26, hai đầu 🧱, trên dưới 🕳. **Gió đổi hướng theo vòng, thổi người, bẻ đường đạn; nép sau tường, sau cối xay thì khuất gió.**

- **Luật:** Gió thổi cả sân, cứ 10 giây đổi hướng, báo trước 2 giây: kéo người 0,8 đv mỗi giây, bẻ đường đạn, đi xuôi nhanh hơn, đi ngược chậm hơn. Nép sau tường hoặc cối xay (trong 3 đv) thì khuất gió. Hai đầu là tường, trên dưới là vực.
- **Chơi sao:** Đứng đầu gió mà bắn; đẩy địch theo chiều gió ra vực.
- **Bo thu:** gió mạnh gấp đôi.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Lốc xoáy: không có / lốc xoáy cuốn người
  - Bụi: không có / đồi mọc thêm bụi
  - Lối bị bịt: không bịt gì / lối giữa bị chặn / lối trên bị chặn

```
|              =                          |
|              =              ====        |
|     =   O    =     Y    O      =   O    |
|     =                                   |
|     =   ????#####O            #####     |
|             #             ?        #### |
|    1        #      H      ?    O   2    |
|        O    ?             #             |
| ####        ?             #             |
|     #####            O#####????   =     |
|                                   =     |
|    O   =      O    Y     =    O   =     |
|        ====              =              |
|                          =              |
```

- Tường: (−7, −3) dài 5 nghiêng 90°; (7, 3) dài 5 nghiêng 90°; (−4.2, −5.5) dài 5.6 nghiêng 0°; (4.2, 5.5) dài 5.6 nghiêng 0°; (−13, 5.4) dài 4.8 nghiêng 0°; (13, −5.4) dài 4.8 nghiêng 0°; (−17.8, 2.4) dài 3.4 nghiêng 0°; (17.8, −2.4) dài 3.4 nghiêng 0°; (−15.4, −6.2) dài 4 nghiêng 90° (thấp); (15.4, 6.2) dài 4 nghiêng 90° (thấp); (−5.6, −10.8) dài 3.4 nghiêng 90° (thấp); (5.6, 10.8) dài 3.4 nghiêng 90° (thấp); (−10.6, 10.6) dài 3.8 nghiêng 24° (thấp); (10.6, −10.6) dài 3.8 nghiêng 24° (thấp)
- Cối xay: (−10.8, −8.4), (10.8, 8.4), (−5.2, 9.4), (5.2, −9.4)
- Cột: (−12, 1.2), (12, −1.2), (1.6, 5.2), (−1.6, −5.2), (−15.8, 9.6), (15.8, −9.6)
- Cây Sức Mạnh: (0, −9), (0, 9); Hoa Sinh Mệnh: (0, 0)

### 5.11. Con Tàu Lucas

Cỡ 44 × 20, hai đầu 🧱, trên dưới 🕳. **Tàu lắc giữa bão: nghiêng là trượt, thùng rượu to cuốn người đi, pháo địch dội lên boong.**

- **Luật:** Tàu lắc lư suốt trận. Từ giây 9, cứ 12 giây tàu nghiêng hẳn 4 giây sang một phía, báo trước 1,5 giây: ai cũng trượt 2 đv mỗi giây, thùng rượu to lăn qua, trúng thì mất 12% máu và bị cuốn theo thùng 1,4 giây. Từ giây 10, cứ 10 giây tàu địch nã pháo xuống boong, mất 14%. Vài đoạn lan can đã gãy.
- **Chơi sao:** Bám cột buồm, tường khi tàu nghiêng; đừng để chỗ lan can gãy ở phía dưới dốc.
- **Bo thu:** tàu nghiêng dốc hơn, pháo dày hơn.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Sóng: không có / có thêm sóng nhỏ quét boong
  - Phục kích: không có / cướp biển sẽ nhảy lên tàu
  - Lối bị bịt: không bịt gì / lan can đã vá / lan can đã vá

```
|========??????=================??????========|
|                                             |
|                                 Y           |
|       #####           #####                 |
|                                             |
|  1         O         H         O         2  |
|                                             |
|                 #####           #####       |
|           Y                                 |
|                                             |
|========??????=================??????========|
```

- Tường: (−3, 4.2) dài 4.8 nghiêng 0°; (3, −4.2) dài 4.8 nghiêng 0°; (−13.4, −3.4) dài 4.6 nghiêng 0°; (13.4, 3.4) dài 4.6 nghiêng 0°; (0, 9.4) dài 16 nghiêng 0° (thấp); (0, −9.4) dài 16 nghiêng 0° (thấp); (−18, 9.4) dài 7.2 nghiêng 0° (thấp); (18, −9.4) dài 7.2 nghiêng 0° (thấp); (18, 9.4) dài 7.2 nghiêng 0° (thấp); (−18, −9.4) dài 7.2 nghiêng 0° (thấp)
- Cột: (−10.4, 0), (10.4, 0)
- Cây Sức Mạnh: (−11, 6.2), (11, −6.2); Hoa Sinh Mệnh: (0, 0)

### 5.12. Đảo Rune

Cỡ 40 × 30, 🧱 bốn phía là tường. **Hai bệ rune thay phiên sáng, phe nào đứng một mình 2,5 giây thì được phép.**

- **Luật:** Từ giây 9, cứ 17 giây một trong hai bệ sáng 12 giây. Phe nào đứng một mình trên bệ 2,5 giây thì được phép của bệ trong 8 giây: +20% sát thương, +25% tốc chạy, khiên 12% máu, hoặc thấy mọi địch trong 5 giây. Hai Cổng Rune ở giữa mép trái và mép phải, đứng vào 0,5 giây là sang bên kia.
- **Chơi sao:** Bỏ bệ hay giành bệ là quyết định chính của hiệp.
- **Bo thu:** lửa sắp nuốt hai bệ thì bệ giữa sân mọc lên thay.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Tường ẩn: không có / tường rune ẩn hiện theo nhịp
  - Tường quanh cổng: cổng kẹp giữa hai tường / cổng sau tường chéo / cổng chỉ mở một phía
  - Lối bị bịt: không bịt gì / cửa trong bị chặn / cửa ngoài bị chặn

```
|             ?             ?             |
|             ?             ?             |
| #####       #             #       ##### |
|       #     #      R      #     #       |
|       #     #??         ??#     #       |
|       #        ?#######?        #       |
|                                         |
|                                         |
|    1   Y           H           Y   2    |
|                                         |
|       #        ?#######?        #       |
|       #     #??         ??#     #       |
|       #     #      R      #     #       |
| #####       #             #       ##### |
|             ?             ?             |
|             ?             ?             |
```

- Tường: (0, −5.4) dài 6.4 nghiêng 0°; (0, 5.4) dài 6.4 nghiêng 0°; (7, 9.4) dài 4.4 nghiêng 90°; (−7, 9.4) dài 4.4 nghiêng −90°; (7, −9.4) dài 4.4 nghiêng −90°; (−7, −9.4) dài 4.4 nghiêng 90°; (−13.4, −7.2) dài 4.6 nghiêng 90°; (13.4, −7.2) dài 4.6 nghiêng −90°; (−13.4, 7.2) dài 4.6 nghiêng −90°; (13.4, 7.2) dài 4.6 nghiêng 90°; (−16.9, −11.6) dài 4.4 nghiêng 0°; (16.9, −11.6) dài 4.4 nghiêng 0°; (−16.9, 11.6) dài 4.4 nghiêng 0°; (16.9, 11.6) dài 4.4 nghiêng 0°
- Cây Sức Mạnh: (−11.5, 0), (11.5, 0); Hoa Sinh Mệnh: (0, 0); Bệ rune: (0, −9.4), (0, 9.4)

### 5.13. Đồng Cỏ Gvant

Cỡ 40 × 30, 🧱 bốn phía là tường. **Cỏ cao khắp nơi giấu người; đánh đổ chum lửa thì cỏ cháy lan, cả hiệp chỉ một lần.**

- **Luật:** Bốn mươi bụi cỏ cao giấu người. Đánh đổ một chum lửa thì cỏ quanh đó cháy lan trong 4 giây, cả hiệp chỉ một lần. 9 giây sau cỏ mọc lại dày. **Ngày Định Mệnh** (hiệp hiếm): trời đỏ máu, lửa cháy, quỷ nhỏ mò ra, đàn quỷ chạy ngang; giây 20 cỏ cháy sạch và Ác Quỷ hiện giữa sân, có ba chiêu riêng. Phe nào hạ được thì cả đội +25% sát thương, khiên 25% máu, +30% tốc đánh, +15% tốc chạy trong 25 giây.
- **Chơi sao:** Rình trong cỏ, hoặc đốt để lôi địch ra. Ngày Định Mệnh thì canh cướp đòn cuối vào Ác Quỷ.
- **Bo thu:** cỏ mọc rộng ra.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Chuyện lạ: không có / đàn dê hoang đang tới / Ngày Định Mệnh (hiếm)
  - Lối bị bịt: không bịt gì / lối giữa cánh đồng bị rào / lối ngoài bị rào

```
|             #          #                |
|        bb bb#b    bbb  #   ?bbbbbbb bb  |
|      O bb bb#b  T bbb  #   ?bbbbbbb bb  |
|         b bbbbb   bb#####  ? bb Y bbb   |
| ####bbbbbbbbbbbbbbbbbbb??  b bb bbbbb   |
|    bbbbbbbbbbbbbbb   bb ?? #####bb #### |
|   1  bb bbbbbbb           ##            |
|                                   D     |
|     D              H                    |
|            ##           bbbbbbb bb  2   |
| #### bb##### ?? bb   bbbbbbbbbbbbbbb    |
|   bbbbb bb b  ??bbbbbbbbbbbbbbbbbbb#### |
|   bbb Y bb ?  #####bb   bbbbb b         |
|  bb bbbbbbb?   #  bbb T  b#bb bb O      |
|  bb bbbbbbb?   #  bbb    b#bb bb        |
|                #          #             |
```

- Tường: (−9.4, 4.4) dài 5.2 nghiêng −20°; (9.4, −4.4) dài 5.2 nghiêng −20°; (−2.6, 8.6) dài 4.8 nghiêng 0°; (2.6, −8.6) dài 4.8 nghiêng 0°; (−17.4, 5.2) dài 3.8 nghiêng 0°; (17.4, −5.2) dài 3.8 nghiêng 0°; (−7.4, −12.9) dài 3.4 nghiêng 90°; (7.4, 12.9) dài 3.4 nghiêng 90°; (−17.7, −7.8) dài 3.4 nghiêng 0°; (17.7, 7.8) dài 3.4 nghiêng 0°; (3.6, −12.6) dài 3.8 nghiêng 90°; (−3.6, 12.6) dài 3.8 nghiêng 90°
- Cột: (−13.6, −10.6), (13.6, 10.6)
- Cây Sức Mạnh: (−13, 9.6), (13, −9.6); Hoa Sinh Mệnh: (0, 0); Đá Tỏa Sáng: (−14.6, 0.6), (14.6, −0.6); Chum lửa: (−3.4, −10.4), (3.4, 10.4)

### 5.14. Học Viện Pháp Thuật

Cỡ 40 × 30, 🧱 bốn phía là tường. **Hai tia từ cầu pha lê quét vòng như kim đồng hồ, tường cản được tia.**

- **Luật:** Từ giây 7, các tia từ cầu pha lê giữa sân quét như kim đồng hồ, 24 giây một vòng, báo trước 2 giây. Trúng tia mất 10% máu. Tường cản được tia. Từ giây 14, cứ 20 giây một vòng sóng năng lượng lan khắp sân: làm lộ mọi người 2,5 giây và câm lặng 1,3 giây.
- **Chơi sao:** Đi cùng chiều tia, nấp sau tường, đẩy địch vào tia. Tung chiêu trước khi sóng tới.
- **Bo thu:** tia quay nhanh hơn 60%.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Tia: không có / tia lúc tắt lúc bật / bốn tia chữ thập
  - Sách ma thuật: không có / sách ma thuật bay lạc vào sân
  - Lối bị bịt: không bịt gì / lối chéo trong bị chặn / lối chéo ngoài bị chặn

```
|               #         #               |
|               #         #               |
|           Y   #         #   Y           |
|               ???#####???               |
|  #####       #?         ?#       #####  |
|            ##             ##            |
|      #?????#               #?????#      |
|      #                           #      |
|   1  #             O             #  2   |
|       ?????#               #?????       |
|            ##             ##            |
|  #####       #?         ?#       #####  |
|               ???#####???               |
|               #         #               |
|               #    H    #               |
|               #         #               |
```

- Tường: (7, 5.5) dài 4.6 nghiêng −52°; (−7, −5.5) dài 4.6 nghiêng −52°; (0, 9.5) dài 5.2 nghiêng 0°; (0, −9.5) dài 5.2 nghiêng 0°; (13.5, 0) dài 4.4 nghiêng 90°; (−13.5, 0) dài 4.4 nghiêng 90°; (−7, 5.5) dài 4.6 nghiêng 52°; (7, −5.5) dài 4.6 nghiêng 52°; (−15.6, −7.6) dài 4.8 nghiêng 0°; (15.6, −7.6) dài 4.8 nghiêng 0°; (−15.6, 7.6) dài 4.8 nghiêng 0°; (15.6, 7.6) dài 4.8 nghiêng 0°; (−5.4, −12.9) dài 3.4 nghiêng 90°; (5.4, −12.9) dài 3.4 nghiêng −90°; (−5.4, 12.9) dài 3.4 nghiêng −90°; (5.4, 12.9) dài 3.4 nghiêng 90°
- Cầu pha lê: (0, 0)
- Cây Sức Mạnh: (−9, −11.4), (9, −11.4); Hoa Sinh Mệnh: (0, 12.4)

### 5.15. Đảo Nổi Latter

Cỡ 40 × 30, 🕳 bốn phía là vực. **Giếng gió giữa đảo: gió thổi thì nhảy vào bay sang bờ kia, gió lặng thì là vực.**

- **Luật:** Giếng gió giữa đảo: gió thổi 7 giây thì nhảy vào là bay sang bờ kia, gió lặng 5 giây thì giếng là vực. Báo trước 1,2 giây.
- **Chơi sao:** Dùng giếng để thoát hoặc đánh úp; đẩy địch xuống giếng lúc gió lặng.
- **Bo thu:** gió lặng lâu hơn; rìa đảo vỡ dần.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Gió: không có / gió hút: giếng kéo người vào / ngày không gió
  - Hố thủng: không có / thêm hố hai bên / thêm hố bốn góc / thêm hố hai góc chéo / thêm hố hai góc chéo / thêm bốn hố / sáu hố khắp đảo
  - Lối bị bịt: không bịt gì / lối vòng quanh giếng bị chặn / lối ngoài bị chặn

```
|        ?        #     #        ?        |
|        ?        #     #        ?        |
|        ?     Y  #     #  Y     ?        |
|  ####  ?           ?           ?  ####  |
|         ###        ?        ###         |
|           ##       .       ##           |
|      #         .........         #      |
|      #         .........         #      |
|   1  #        ...........        #  2   |
|                .........                |
|           ##    .......    ##           |
|         ###        ?        ###         |
|  ####  ?           ?           ?  ####  |
|        ?        #  H  #        ?        |
|        ?        #     #        ?        |
|        ?        #     #        ?        |
```

- Tường: (9.6, 6.4) dài 4.6 nghiêng 40°; (−9.6, 6.4) dài 4.6 nghiêng −40°; (9.6, −6.4) dài 4.6 nghiêng −40°; (−9.6, −6.4) dài 4.6 nghiêng 40°; (13.6, 0) dài 4 nghiêng 90°; (−13.6, 0) dài 4 nghiêng 90°; (−16.4, −9.4) dài 3.8 nghiêng 0°; (16.4, −9.4) dài 3.8 nghiêng 0°; (−16.4, 9.4) dài 3.8 nghiêng 0°; (16.4, 9.4) dài 3.8 nghiêng 0°; (−2.6, −12.7) dài 3.2 nghiêng 90°; (2.6, −12.7) dài 3.2 nghiêng −90°; (−2.6, 12.7) dài 3.2 nghiêng −90°; (2.6, 12.7) dài 3.2 nghiêng 90°
- Cây Sức Mạnh: (−6.5, −11.4), (6.5, −11.4); Hoa Sinh Mệnh: (0, 11.8)

### 5.16. Viện Công Nghệ Cao

Cỡ 40 × 30, 🧱 bốn phía là tường. **Cứ 5 giây máy quét lộ hết mọi người: bị lộ thì đổi chỗ bằng cổng, lò xo.**

- **Luật:** Cứ 5 giây một vạch quét chạy qua sân, lộ mọi người 1,1 giây, kể cả đang tàng hình hay nấp. Có hai cổng dịch chuyển và các lò xo để đổi chỗ thật nhanh. Pháo laser công phá: từ giây 9, cứ 11 giây một luồng rộng 2,6 băng qua cả sân, báo trước 1,8 giây, mất 20% máu.
- **Chơi sao:** Vừa bị quét thì đổi chỗ ngay. Dụ địch đứng trong đường pháo.
- **Bo thu:** pháo bắn dày hơn, đau hơn.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Pháo laser: pháo laser công phá băng qua sân / không có
  - Sóng: không có / sóng áp chế: câm lặng cả sân
  - Lối bị bịt: không bịt gì / cửa trên dưới bị khóa / cửa bên bị khóa

```
|              #           #              |
|              #           #              |
|              #     Y     #              |
|   ####     # ????#####???? #     ####   |
|         ####               ####         |
|         #   ??           ??   #         |
|        O     ??         ??     O        |
|              #           #              |
|   1          #     H     #          2   |
|        O     ??         ??     O        |
|         #   ??           ??   #         |
|         ####               ####         |
|   ####     # ????#####???? #     ####   |
|              #     Y     #              |
|              #           #              |
|              #           #              |
```

- Tường: (−5.6, 0) dài 4.2 nghiêng 90°; (5.6, 0) dài 4.2 nghiêng 90°; (0, −8.2) dài 5.4 nghiêng 0°; (0, 8.2) dài 5.4 nghiêng 0°; (−9.4, −7) dài 4.4 nghiêng −38°; (9.4, −7) dài 4.4 nghiêng 38°; (−9.4, 7) dài 4.4 nghiêng 38°; (9.4, 7) dài 4.4 nghiêng −38°; (−15.7, −8.6) dài 3.8 nghiêng 0°; (15.7, −8.6) dài 3.8 nghiêng 0°; (−15.7, 8.6) dài 3.8 nghiêng 0°; (15.7, 8.6) dài 3.8 nghiêng 0°; (−5.8, −13.2) dài 3.2 nghiêng 90°; (5.8, −13.2) dài 3.2 nghiêng −90°; (−5.8, 13.2) dài 3.2 nghiêng −90°; (5.8, 13.2) dài 3.2 nghiêng 90°
- Cột: (−12.4, −3.4), (−12.4, 3.4), (12.4, 3.4), (12.4, −3.4)
- Cây Sức Mạnh: (0, −11.4), (0, 11.4); Hoa Sinh Mệnh: (0, 0)

### 5.17. Đảo Quỷ

Cỡ 40 × 30, 🕳 bốn phía là vực. **Vào Vùng Hư Ảnh là được ngụy trang nhưng nhìn gần; bão bóng đêm làm mù tất cả theo nhịp.**

- **Luật:** Vùng Hư Ảnh: vào đó là được ngụy trang, bước ra còn giữ 5 giây, đổi lại chỉ nhìn được 5,2 đv. Từ giây 14, cứ 18 giây bão bóng đêm làm mọi người chỉ thấy 3 đv trong 4,5 giây. Nấm Bào Tử: chạm vào là xì mây độc. Hoa Ăn Thịt: lại gần là ngoạm, mất 12% máu và bị trói 0,9 giây; đánh ba đòn thì nó ngủ.
- **Chơi sao:** Mượn Hư Ảnh để đánh úp, dụ địch qua Hoa Ăn Thịt lúc bão che mắt.
- **Bo thu:** bão tới dày hơn; rìa đảo vỡ dần.
- **Biến thể mỗi hiệp** (mỗi dòng bốc riêng một kiểu):
  - Chỗ đặt: hư ảnh hai bên / hư ảnh trên dưới / hư ảnh lớn giữa đảo / hư ảnh bốn góc / hư ảnh nằm chéo
  - Lối bị bịt: không bịt gì / lối giữa bị chặn / lối trên bị chặn

```
|                #       #                |
|                #       #   Y            |
|             ?  #       #                |
|  ####       ??   #####       #### ####  |
|                             #           |
|        O    ##                 O        |
|              ###           ?            |
|            ?               ?            |
|    1       ?       H       ?       2    |
|            ?           ###              |
|        O                 ##    O        |
|           #                             |
|  #### ####       #####   ??       ####  |
|                #       #  ?             |
|            Y   #       #                |
|                #       #                |
```

- Tường: (−5.6, −3.6) dài 4.6 nghiêng 32°; (5.6, 3.6) dài 4.6 nghiêng 32°; (0, −8.8) dài 4.6 nghiêng 0°; (0, 8.8) dài 4.6 nghiêng 0°; (−10.8, 8.6) dài 4.4 nghiêng −24°; (10.8, −8.6) dài 4.4 nghiêng −24°; (−16.6, −8.4) dài 3.6 nghiêng 0°; (16.6, −8.4) dài 3.6 nghiêng 0°; (−16.6, 8.4) dài 3.6 nghiêng 0°; (16.6, 8.4) dài 3.6 nghiêng 0°; (−4.4, −13.1) dài 3 nghiêng 90°; (4.4, −13.1) dài 3 nghiêng −90°; (−4.4, 13.1) dài 3 nghiêng −90°; (4.4, 13.1) dài 3 nghiêng 90°
- Cột: (−11.6, −4.4), (−11.6, 4.4), (11.6, 4.4), (11.6, −4.4)
- Cây Sức Mạnh: (−7.6, 13), (7.6, −13); Hoa Sinh Mệnh: (0, 0)

## 6. Muốn thêm hoặc sửa sân thì cần biết

**Còn chưa thử** *(nhận xét của Claude, chưa phải ý người dùng)*
- Mọi sân vẫn là hình chữ nhật, một tầng, không cao thấp.
- Chưa có quái trung lập biết đánh.
- Chỉ Ngai và Đảo Rune có mục tiêu để hai bên tranh nhau.

**Vùng đất trong cốt truyện và sân hiện có** *(vùng lấy từ `THE_GIOI.md`)*

| Vùng | Chất riêng | Sân hiện có |
|---|---|---|
| Vương Quốc Loren | Thánh hội, thành chính, quý tộc | Chưa có |
| Thành Phố Up / Down | Trên là học viện khoa học, dưới là sát thủ, ảo thuật, đấu trường ngầm | Học Viện Pháp Thuật có thể ở tầng trên *(gợi ý)* |
| Vương Quốc Hơi Nước Watty | Máy hơi nước, trấn cao bồi, Cảng Rotter | Bến Cảng Bão Tố có thể là Cảng Rotter, Xưởng Cơ Khí là nhà máy ở đó *(gợi ý)* |
| Khu Rừng Ánh Sao Navly | Rừng, lữ khách | Rừng Cổ Thụ có thể thuộc vùng này *(gợi ý)* |
| Vùng Đất Phía Đông | Tông môn kiếm đạo, nhẫn đạo | Chưa có |
| Deadzone | Làng bị nguyền, Biển Chết, Thị Trấn Vô Thanh | Chưa có |
| Hoang Mạc Lorrane | Nắng cháy, đêm lạnh, đền cổ chôn dưới cát, Đế Đô giàu có | Chưa có |

**Làm dễ hay khó**

| Mức | Việc |
|---|---|
| 🟢 **Dễ** | Xếp lại cột, tường, bụi; đổi lối nào mở lối nào bịt; đổi cỡ sân, kiểu viền, nhịp và độ đau của đặc trưng đang có; đổi bảng màu |
| 🟡 **Vừa** | Một đặc trưng mới có báo trước (bão cát, khí độc, xe chạy ngang, cát lún, cầu sập); sàn chở tướng đi; lỗ ở giữa sân; cảnh dựng riêng |
| 🔴 **Khó** | Sân không phải hình chữ nhật, nhiều tầng cao thấp, quái trung lập biết đánh |

**Điều bắt buộc** *(rút ra từ các sân đang có)*
1. **Công bằng hai bên:** đối xứng qua tâm sân hoặc đối xứng trái phải. Xuất phát hai bên như nhau.
2. **Báo trước:** nguy hiểm nào cũng báo dưới sàn ít nhất 1 giây, đủ cho máy và người chơi điện thoại né.
3. **Lối đi rộng từ 2 đv trở lên**, không có góc kẹt. Từ mỗi bên phải có ít nhất hai đường vào giữa.
4. **Sân vực phải có đường thoát** cho người bị dồn ra mép. Không có thì tướng đánh xa thua gần hết.
5. **Đọc được trên màn điện thoại:** mỗi sân một ý chính. Vật ở phía gần người xem phải thấp để không che tướng.
6. **Không chỉ lợi cho một kiểu tướng.** Có người đánh gần, đánh xa, đỡ đòn, hỗ trợ, triệu hồi, tàng hình.
7. Tên và hình là của riêng game, không chép sân của game hay phim nào.

**Vài tướng gắn với địa hình:** Koda bám được tường, cột và mép vực. Mira dạng ngôi sao bắc cầu qua vực. Borg dựng võ đài tròn, dây quanh võ đài tính như tường. Euclid kéo địch sang đấu trường riêng. Arthur có tảng đá cắm kiếm gần giữa sân.

## 7. Đề bài mẫu để dán cho AI

**Nghĩ sân mới**
> Đọc tài liệu trên. Hãy nghĩ 5 sân mới, mỗi sân thuộc một vùng đất chưa có sân. Mỗi sân có một ý chính mà chưa sân nào có, khiến người chơi phải đổi cách đứng và cách đẩy. Ưu tiên việc mức 🟢 và 🟡. Tuân đủ mục "Điều bắt buộc". Trả lời theo mẫu bên dưới.

**Làm sân cũ hay hơn**
> Đọc tài liệu trên. Với từng sân trong mười bảy sân, chỉ ra điểm nhạt nhất và đề xuất đúng một thay đổi để sân có cá tính rõ hơn. Nói rõ thay đổi đó có lợi cho kiểu tướng nào, bất lợi cho kiểu nào, và cách giữ công bằng.

**Mẫu trả lời cho mỗi sân** (đủ các mục này thì Claude dựng vào game được)
```
Tên sân · vùng đất · cỡ (đv) · viền: tường / vực / nửa nửa
Ý chính trong một câu:
Cảnh: vật liệu, 3 màu chính, ánh sáng, thứ gì chuyển động ở nền
Sơ đồ chữ: cùng ký hiệu và cỡ ô như mục 5
Biến thể mỗi hiệp: 2–4 trục, mỗi trục 2–5 kiểu; và lối nào có lúc bị bịt
Khi bo thu: đặc trưng mạnh lên thế nào
Vị trí: từng món (x, z), dài, nghiêng bao nhiêu độ
Nguy hiểm riêng: từ giây mấy, bao lâu một lần, báo trước mấy giây, tác dụng
Diễn biến một hiệp: giây 0–25, 25–60, sau 60
Lợi cho kiểu tướng nào, bất lợi cho kiểu nào, cân lại bằng gì
Khác gì ở Võ Đài 2 đấu 2
Mức khó: 🟢 / 🟡 / 🔴 cho từng phần
```
