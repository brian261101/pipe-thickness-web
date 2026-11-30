# Tính chiều dày thành ống

Công cụ web tính **chiều dày thành ống thẳng chịu áp suất trong** theo **ASME B31.3 /
B31.1 / B31.8**: công thức, các hệ số đi vào công thức, schedule nhẹ nhất còn đạt cho cả
dải kích cỡ, và **thông số nào đang quyết định chiều dày**. Xuất tờ tính toán PDF, Excel.

Chạy **hoàn toàn trong trình duyệt** — không cần cài gì, không có dữ liệu nào rời khỏi máy.

**👉 Dùng ngay: https://brian261101.github.io/pipe-thickness-web/**

> ⚠️ Công cụ **định cỡ sơ bộ**. Hồ sơ phát hành phải được kỹ sư có thẩm quyền kiểm tra
> độc lập. Xem mục *Giới hạn*.

---

## Công thức

### ASME B31.3 §304.1.2 (a), pt (3a)
```
t  = P·D / [2·(S·E·W + P·Y)]
tₘ = t + c                                       §304.1.1 (a)
```
Khi **t ≥ D/6**: `Y = (d + 2c)/(D + d + 2c)`, trong đó d là đường kính trong của ống mới,
nên `d + 2c = D − 2t`. Thay vào (3a) ra nghiệm đóng, trùng công thức Lamé:
```
t = (D/2)·[1 − √((SEW − P)/(SEW + P))]
```
Khi t ≥ D/6 hoặc **P/(S·E) > 0,385**, công cụ cảnh báo phải xét riêng theo §304.1.2 (b).

### ASME B31.1 §104.1.2
```
tₘ = P·D / [2·(S·E·W + P·y)] + A
```
Khi `D/tₘ < 6`: `y = d/(d + D)`, `d = D − 2·tₘ`.

### ASME B31.8 §841.1.1
```
t = P·D / (2·S·F·E·T)
```
S = SMYS. t là chiều dày **danh nghĩa**, dung sai chế tạo đã nằm trong F nên mặc định
không trừ thêm.

### Dung sai, đặt hàng và MAWP
```
T′ = T_nom·(1 − tol)     hoặc   T_nom − tol_mm        Đạt khi T′ ≥ tₘ
Đặt hàng ≥ tₘ/(1 − tol)  hoặc   tₘ + tol_mm           và ≥ chiều dày tối thiểu kết cấu
MAWP: đảo chính phương trình của bộ tiêu chuẩn với chiều dày còn lại a = T′ − c
```

---

## Thông số ảnh hưởng đến chiều dày

| Thông số | Lấy ở đâu | Chiều tác động |
|---|---|---|
| **P** áp suất thiết kế | người dùng nhập | tăng → dày lên |
| **D** đường kính ngoài | theo NPS 1/8 – 48, B36.10M / B36.19M | tăng → dày lên |
| **S** ứng suất cho phép / SMYS | chọn mức từ bảng (B31.3 Bảng A-1, SMYS cho B31.8) hoặc nhập; nhớ **riêng theo từng bộ tiêu chuẩn** | giảm → dày lên |
| **E** mối hàn dọc | theo kiểu ống, **mỗi bộ tiêu chuẩn một bảng**; tự nhập được | giảm → dày lên |
| **W** giảm bền mối hàn | chỉ với ống hàn; ống đúc khoá 1,0 | giảm → dày lên |
| **Y** (y) | 0,4 mặc định; thành dày thì tự tính | giảm → dày lên |
| **F**, **T** (B31.8) | F theo 16 hạng mục × 5 Location Class (Bảng 841.1.6-2); T nhập tay | giảm → dày lên |
| **c** | dư ăn mòn + chiều sâu ren NPT theo NPS, hoặc rãnh + dung sai (B31.3: 0,5 mm; B31.1: 0,40 mm) | tăng → dày lên |
| **Dung sai chế tạo** | 12,5 %; API 5L Bảng 11 (tự chọn khi ống là API 5L); 0,3 mm; 0; hoặc tự nhập | tăng → dày lên |
| **Chiều dày tối thiểu** | kết cấu, schedule tối thiểu dự án chọn, Bảng 314.2.1 (ren, B31.3), STD (ren/rãnh, B31.8) | giới hạn dưới |

B31.1: Phụ lục A ghi trị **S×E**. Với ống hàn, nhập trị của ống đúc cùng mác rồi chọn kiểu mối
hàn, hoặc nhập trị SE và chọn *S đã gồm E*. B31.8: ống ren / xẻ rãnh không mỏng hơn STD.

Vật liệu quyết định bảng ống (thép carbon: B36.10M; thép không gỉ: B36.19M rồi B36.10M) và các kiểu
mối hàn được chọn (A106 chỉ có ống đúc…). Ren NPT không đặt trên 5S / 10S.

Tab **3· Thông số ảnh hưởng** tách chiều dày đặt hàng thành phần áp suất, ăn mòn, ren/rãnh,
dung sai, chỉ ra phần nào quyết định, và tính mức tăng khi từng thông số đổi 10 %.

S, E, W, Y, F, T phải lấy đúng điều kiện làm việc của dự án; công cụ không kiểm tra được.
S của B31.3 chọn theo mức ghi kèm giới hạn nhiệt độ, không nội suy; S của B31.1 nhập tay. Thiếu S, hoặc
E, W, Y, c, dung sai nằm ngoài khoảng hợp lệ thì **từ chối tính**.

---

## Tự kiểm chứng

Nút **Tự kiểm chứng** chạy **141 phép** trong trình duyệt: 33 phép so với tính tay theo (3a);
(3a) khớp (3b); MAWP đảo ngược đúng cho cả ba bộ tiêu chuẩn; thành dày khớp Lamé với c = 0 và
c = 2; nhánh `y` của B31.1; B31.8 tính tay; ren, rãnh theo từng tiêu chuẩn, dung sai mm, STD tối thiểu của B31.8; chọn schedule nhẹ nhất theo
chiều dày; chiều tác động của từng thông số; và từ chối các số liệu sai.

---

## Đã đối chiếu

| Dữ liệu | Văn bản đã đọc |
|---|---|
| Công thức, Y, W, E (302.3.4, A-1B), S (A-1), ren (314.2.1) của B31.3 | ASME B31.3-2016 |
| Công thức, y, W, E, ren / rãnh của B31.1 | ASME B31.1-2022 |
| Công thức, F, E, T, SMYS, ống ren của B31.8 | ASME B31.8-2014 và 2003; 49 CFR 192 |
| D và chiều dày 5S, 10S, 40S, 80S; không ren trên 5S / 10S | ASME B36.19M-2004 |
| D và chiều dày thép carbon | ANSI B36.10-1979, bảng B36.10M thứ cấp (346 ô trùng) |
| Giới hạn chảy, dung sai | API 5L bản 43 và 46; ASTM A53, A106 (2010), A671 (2010), A672, A691 (2009) |

Dự án dùng bản khác thì phải đối chiếu lại. Thiết bị tách lỏng có F khác nhau giữa các bản B31.8 nên có
hai dòng riêng.

---|---|---|
| B31.3 | 2016 | pt (3a), t ≥ D/6, P/SE > 0,385, c; E Bảng 302.3.4; W Bảng 302.3.5; Y Bảng 304.1.1 |
| B31.1 | 2022 | pt (7), D/tₘ < 6; E Bảng 102.4.3-1; W Bảng 102.4.7-1; y Bảng 104.1.2-1; §102.4.2 |
| B31.3 | 2016 | S Bảng A-1: A53, A106, A333-6, API 5L, A312; Bảng 314.2.1 |
| B31.8 | 2003 | công thức, dung sai nằm trong F; F (15 trong 16 hạng mục), E, T |
| B36.19M | 2004 | D và chiều dày 5S, 10S, 40S, 80S; không ren trên 5S / 10S |

Dự án dùng bản khác thì phải đối chiếu lại.

---

## Xuất PDF và Excel

**Xuất PDF** dựng tờ tính toán A4 rồi gọi hộp thoại in của trình duyệt — chọn *Lưu thành PDF*. Chân trang có số trang (Chrome / Edge).
**Xuất Excel** chừa hai ô trống ở khung tên để chèn logo. Sau khi sửa số liệu phải bấm TÍNH lại
thì mới xuất được.

---

## Dùng offline

```bash
git clone https://github.com/brian261101/pipe-thickness-web.git
```

rồi mở `index.html` bằng trình duyệt, kể cả khi không có mạng.

---

## Cấu trúc

```
index.html
css/app.css        giao diện + khối @media print của tờ PDF
js/data.js         kích thước ống, bộ tiêu chuẩn, bảng E, F, ren, dung sai
js/materials.js    26 vật liệu: S theo mức, SMYS, họ ống, kiểu mối hàn
js/calc.js         B31.3 / B31.1 / B31.8, thành dày, MAWP, kiểm tra số liệu vào
js/select.js       chạy dải NPS, chọn schedule, thay số, phân tích ảnh hưởng
js/verify.js       bộ tự kiểm chứng
js/report.js       báo cáo văn bản + bảng thông số dùng chung
js/sheet.js        tờ tính toán để in PDF
js/excel.js, xlsx.js   tờ tính toán Excel
js/app.js          giao diện
```

Không framework, không bước build, không phụ thuộc gói nào.

---

## Giới hạn

Chỉ tính chiều dày ống thẳng chịu **áp suất bên trong**. **Chưa xét**: áp suất ngoài và chân
không; tải trọng bền vững và tải thỉnh thoảng; ứng suất giãn nở; mỏi và rung; chỗ rẽ nhánh, co,
côn giảm, mặt bích.

Bảng kích thước ống và bảng hệ số là dữ liệu tham khảo — phải đối chiếu bản tiêu chuẩn hiện
hành mà dự án áp dụng.

---

## Liên quan

- [pipe-support-web](https://github.com/brian261101/pipe-support-web) — tính giá đỡ
  đường ống bằng phần tử hữu hạn, cũng chạy trong trình duyệt
- [pipe-support-tool](https://github.com/brian261101/pipe-support-tool) — bản Windows
  của công cụ giá đỡ, kèm `.exe`
