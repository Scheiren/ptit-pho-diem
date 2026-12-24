# PTIT S-Link Phổ Điểm

![Version](https://img.shields.io/badge/Version-1.9.0-be123c?style=flat-square)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-0f172a?style=flat-square)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-047857?style=flat-square)
![Browser](https://img.shields.io/badge/Browser-Chrome%20%7C%20Edge%20%7C%20Brave%20%7C%20C%E1%BB%91c%20C%E1%BB%91c-1d4ed8?style=flat-square)
![Privacy](https://img.shields.io/badge/Privacy-100%25%20Local-334155?style=flat-square)

Tiện ích trình duyệt (Chrome Extension — Manifest V3) giúp khôi phục và trực quan hóa **phổ điểm học phần** ngay bên trong giao diện cổng thông tin **PTIT S-Link** (`https://slink.ptit.edu.vn/`), đi kèm bộ công cụ **Auto Crawl phổ điểm**, **Import bảng điểm QLDT**, **Tính mục tiêu GPA tốt nghiệp** và **Dự đoán học bổng / thứ hạng**.

---

## Mục lục

1. [Tính năng nổi bật](#tính-năng-nổi-bật)
2. [Hướng dẫn cài đặt](#hướng-dẫn-cài-đặt)
3. [Hướng dẫn sử dụng nhanh](#hướng-dẫn-sử-dụng-nhanh)
4. [Quy tắc tính GPA & loại trừ môn chuẩn PTIT](#quy-tắc-tính-gpa--loại-trừ-môn-chuẩn-ptit)
5. [Cập nhật phiên bản mới](#cập-nhật-phiên-bản-mới)
6. [Câu hỏi thường gặp (FAQ)](#câu-hỏi-thường-gặp-faq)
7. [Cấu trúc dự án](#cấu-trúc-dự-án)
8. [Quyền riêng tư & Miễn trừ trách nhiệm](#quyền-riêng-tư--miễn-trừ-trách-nhiệm)

---

## Tính năng nổi bật

### 1. Đồ thị phổ điểm tương tác ngay trên S-Link
Chèn trực tiếp vào cửa sổ **Phổ điểm** trên `slink.ptit.edu.vn` (thay thế trạng thái `Không có dữ liệu`) và đồng bộ tức thì khi bạn chuyển giữa **Lớp tín chỉ / Toàn học phần** hoặc **Điểm thi / Điểm học phần**.

- **Tách riêng đủ 9 mức điểm chữ chuẩn PTIT**:

| Mức chữ | Thang điểm 10 | Hệ 4 | Màu hiển thị trên đồ thị |
| :---: | :---: | :---: | :--- |
| **A+** | `≥ 9.0` | `4.0` | Vàng kim (Gold) |
| **A** | `8.5` | `3.7` | Xanh lá |
| **B+** | `8.0` | `3.5` | Xanh dương đậm |
| **B** | `7.0 – 7.5` | `3.0` | Xanh ngọc (Cyan) |
| **C+** | `6.5` | `2.5` | Tím |
| **C** | `5.5 – 6.0` | `2.0` | Cam |
| **D+** | `5.0` | `1.5` | Cam đất |
| **D** | `4.0 – 4.5` | `1.0` | Đỏ san hô |
| **F** | `< 4.0` | `0.0` | Đỏ đậm |

- **4 chế độ biểu đồ**:
  - **Cột (Histogram)**: đường gióng **Trung bình (TB)**, **Trung vị (TV)**, vùng **±1 Độ lệch chuẩn** và dải **Box-and-Whisker (IQR)** ngay dưới trục điểm.
  - **Lớp vs HP**: chồng đường phân bố phần trăm của **Toàn học phần** lên cột **Lớp tín chỉ**.
  - **Thi vs TK**: so sánh phân bố **Điểm thi** và **Điểm tổng kết** trên cùng trục điểm.
  - **Tích lũy (CDF)**: biểu đồ phần trăm tích lũy theo từng mốc điểm.
- **Đánh dấu cột điểm của bạn**:
  - Tự động nhận diện điểm cá nhân (hỗ trợ cả dấu phẩy/chấm như `6,3`, `8.7`, `9.5`), ghim cột màu đỏ tươi, tính hạng trong lớp / toàn học phần, `z-score` và số sinh viên cao hơn / cùng mốc.
  - Hỗ trợ nút **`+ Điểm bạn`** (khi S-Link không tự hiện điểm) hoặc bấm trực tiếp vào nhãn điểm đỏ để chỉnh nhanh và tự động lưu lại.
- **Bảng so sánh 4 chiều**: tự động mở rộng đủ 4 cột (`Lớp · Thi`, `Toàn HP · Thi`, `Lớp · Tổng kết`, `Toàn HP · Tổng kết`) khi bạn đã mở cả 2 tab.
- **Tiện ích đi kèm**: xuất ảnh đồ thị **PNG**, sao chép tóm tắt chỉ số (**Copy**), và **tự động thích ứng Dark Mode / Dark Reader**.

### 2. Auto Crawl phổ điểm toàn bộ môn học
- Ở trang **Tiến trình học tập**, bấm nút **`Crawl & QLDT`** góc dưới bên trái → tab **Crawl**.
- Tự động mở lần lượt các môn đã có điểm chữ, thu thập phổ điểm **Điểm học phần** (và tùy chọn **Điểm thi**).
- Hỗ trợ **tìm kiếm nhanh không dấu** (khi danh sách > 8 môn), **xác nhận xóa 2 bước** tránh bấm nhầm, và xuất dữ liệu ra:
  - **JSON**: giữ đầy đủ chỉ số và `rawPacket` gốc.
  - **CSV (UTF-8 BOM)**: mở trực tiếp bằng Microsoft Excel không bị lỗi font tiếng Việt.

### 3. Import bảng điểm từ QLDT (`qldt.ptit.edu.vn`)
- Chuyển sang tab **QLDT** → **kéo-thả trực tiếp** hoặc chọn file **`.xlsx`**, **`.xls`**, **`.csv`** tải từ `qldt.ptit.edu.vn` (hoặc dán bảng copy trực tiếp từ trang web / Excel).
- Đọc file 100% bằng JavaScript thuần trong trình duyệt (không dùng thư viện ngoài, không gửi file lên server).
- Tự động bổ sung `Điểm thi`, `Điểm tổng kết`, `Mã học phần`, `Học kỳ` vào đồ thị S-Link, danh sách Crawl và tab Học bổng.

### 4. Tính mục tiêu GPA tốt nghiệp & Gợi ý học cải thiện
- Chuyển sang tab **Mục tiêu** sau khi đã nhập bảng điểm QLDT:
  - Tính **GPA hệ 4 cần đạt** ở số tín chỉ còn lại để đạt bằng **Khá (`≥ 2.5`)**, **Giỏi (`≥ 3.2`)**, **Xuất sắc (`≥ 3.6`)**.
  - Tự động đọc số tín chỉ còn lại từ S-Link (có thể chỉnh tay và tự lưu).
  - Hiển thị biểu đồ phân bố điểm chữ cá nhân, so sánh mặt bằng điểm với lớp/toàn trường và **gợi ý các môn học lại giúp tăng GPA nhiều nhất**.

### 5. Dự đoán Học bổng & Thứ hạng (Lớp hành chính & Toàn ngành / khóa)
- Chuyển sang tab **Học bổng**:
  - Lọc theo **từng học kỳ** (`HK 20261`, `HK 20252`, `HK 20242`...) hoặc xem **tất cả các môn tính GPA**.
  - Ước lượng **số sinh viên có GPA cao hơn bạn**, **hạng dự đoán** và **ngưỡng GPA Top `5%` / `8%` / `10%`** cho cả **Lớp hành chính** (mặc định `50 SV`, mốc `8%`) và **Toàn ngành / khóa** (tự ước lượng sĩ số chuyên ngành và cho phép chỉnh tay / bấm `Tự động` để khôi phục).
  - Bảng phân tích **đóng góp từng môn** (`Kéo ↑`, `Kéo ↓`, `Ổn định`) và ghi nhớ toàn bộ thông số bạn đã chỉnh.
  - **100% thống kê ẩn danh** trên phổ điểm tổng hợp (tương quan liên môn $\rho = 0.50$, phân bố chuẩn cụt trên `[0 – 4.0]`), tuyệt đối không thu thập thông tin cá nhân của sinh viên khác.

---

## Hướng dẫn cài đặt

Áp dụng cho **Google Chrome**, **Microsoft Edge**, **Brave**, **Cốc Cốc** và mọi trình duyệt nhân Chromium:

1. **Tải mã nguồn về máy**:
   - Cách 1: Bấm nút **Code → Download ZIP** trên GitHub, sau đó **giải nén** ra một thư mục cố định (ví dụ `D:\ptit-slink-pho-diem`).
   - Cách 2: Clone bằng Git:
     ```bash
     git clone https://github.com/Scheiren/p-slink-pho-diem-extension.git
     ```
2. Mở trình duyệt và truy cập thanh địa chỉ:
   - Chrome / Cốc Cốc / Brave: `chrome://extensions/`
   - Microsoft Edge: `edge://extensions/`
3. Bật công tắc **Developer mode** (*Chế độ dành cho nhà phát triển*) ở góc trên bên phải.
4. Nhấn **Load unpacked** (*Tải tiện ích đã giải nén*) và chọn **đúng thư mục chứa tệp `manifest.json`**.
5. Mở [https://slink.ptit.edu.vn/hoc-tap/tien-trinh-hoc-tap](https://slink.ptit.edu.vn/hoc-tap/tien-trinh-hoc-tap) và nhấn **F5** để tải lại trang.

> [!TIP]
> Không xóa hoặc di chuyển thư mục đã giải nén sau khi cài đặt vì trình duyệt đọc trực tiếp mã nguồn từ thư mục đó.

---

## Hướng dẫn sử dụng nhanh

### Xem phổ điểm một môn bất kỳ
1. Vào **Học tập → Tiến trình học tập** trên S-Link.
2. Bấm vào một môn đã có điểm → bấm **`Phổ điểm học phần`**.
3. Đồ thị 9 mức điểm và bảng thống kê sẽ tự động hiện ngay trong cửa sổ.
4. Bạn có thể chuyển qua lại giữa **Điểm thi / Điểm học phần** hoặc **Lớp tín chỉ / Toàn học phần** — biểu đồ và bảng so sánh 4 chiều sẽ tự cập nhật.

### Quy trình khuyến nghị để dùng trọn bộ tính năng (Crawl + Mục tiêu + Học bổng)
1. **Bước 1 — Nhập bảng điểm QLDT** *(nên làm trước)*:
   - Xuất bảng điểm từ `qldt.ptit.edu.vn` ra file `.xlsx` (hoặc copy thẳng bảng điểm).
   - Trên S-Link, bấm nút **`Crawl & QLDT`** góc dưới bên trái → tab **QLDT** → **kéo-thả file** vào khung nét đứt.
2. **Bước 2 — Thu thập phổ điểm tự động**:
   - Chuyển sang tab **Crawl** → bấm **`Crawl (N môn)`** và đợi tiện ích tự mở từng môn (có thể bấm **Dừng Crawl** bất cứ lúc nào).
3. **Bước 3 — Xem phân tích chuyên sâu**:
   - Mở tab **Mục tiêu** để xem điểm cần đạt ở các kỳ tới và môn nên học cải thiện.
   - Mở tab **Học bổng** → chọn học kỳ muốn xét để xem dự đoán thứ hạng trong lớp hành chính và toàn ngành.

### Mẹo thao tác nhanh
- Nhấn phím **`Esc`** để đóng nhanh bảng điều khiển nổi `Crawl & QLDT`.
- Bấm trực tiếp vào nhãn điểm màu đỏ **`Điểm của bạn`** trên đồ thị (hoặc nút **`+ Điểm bạn`**) để nhập/chỉnh điểm hiển thị.
- Nút **Xóa** ở tab `Crawl` và `QLDT` yêu cầu bấm 2 lần (`Xóa` → `Xác nhận xóa?`) để tránh xóa nhầm.

---

## Quy tắc tính GPA & loại trừ môn chuẩn PTIT

Để điểm GPA, mục tiêu tốt nghiệp và dự đoán học bổng sát với quy chế đào tạo PTIT nhất, tiện ích tự động **loại trừ khỏi GPA** các nhóm môn sau:

- **Kỹ năng mềm (1 tín chỉ)**: `SKD1101` (*Kỹ năng thuyết trình*), `SKD1102` (*Kỹ năng làm việc nhóm*), `SKD1103` (*Kỹ năng tạo lập văn bản*), `SKD1104`, `SKD1111` (*Kỹ năng đổi mới sáng tạo*), mã `KNM...` và các môn có tên bắt đầu bằng `Kỹ năng` / `Kĩ năng`.
- **Giáo dục thể chất**: `BAS1106 – BAS1111`, `GDTC`.
- **Giáo dục quốc phòng – An ninh**: `BAS1105`, `GDQP`.
- **Các môn không có điểm chữ hệ 4**: `P`, `X`, `W`, `I`, `M`, `R`.

> [!NOTE]
> Môn **`SKD1108` (*Phương pháp luận nghiên cứu khoa học*, 2 tín chỉ)** vẫn được **giữ lại và tính vào GPA** bình thường theo đúng chương trình đào tạo PTIT.

---

## Cập nhật phiên bản mới

1. Tải bản mới về (chạy `git pull` trong thư mục dự án, hoặc tải file ZIP mới rồi giải nén ghi đè vào thư mục cũ).
2. Mở `chrome://extensions/` (hoặc `edge://extensions/`).
3. Bấm biểu tượng **Reload (mũi tên xoay)** trên thẻ **PTIT S-Link Phổ Điểm** và kiểm tra số phiên bản đã lên bản mới nhất (`1.9.0`).
4. Quay lại tab `slink.ptit.edu.vn` và nhấn **F5**. Dữ liệu cũ đã crawl hoặc bảng điểm QLDT vẫn được giữ nguyên (và tự động khôi phục học kỳ/mã môn nếu bạn cập nhật từ bản cũ).

---

## Câu hỏi thường gặp (FAQ)

**1. Tại sao bấm vào môn nhưng không hiện cột điểm của tôi trên biểu đồ?**
- Do S-Link đôi khi ẩn hoặc trả điểm trễ trên giao diện web. Bạn có thể bấm ngay nút **`+ Điểm bạn`** ở góc trên bên trái biểu đồ để nhập nhanh (hỗ trợ cả `6,3` lẫn `6.3`, lưu tự động cho lần sau), hoặc nạp bảng điểm từ **QLDT** để tự điền cho toàn bộ các môn.

**2. Tại sao tôi đã Crawl nhiều môn nhưng tab Học bổng chỉ hiện ít hơn?**
- Các môn không tính GPA (Kỹ năng mềm, GDTC, GDQP) được tự động lọc bỏ khỏi xếp hạng học bổng. Ngoài ra, hãy nạp file bảng điểm **QLDT** để tiện ích ghép đủ học kỳ và điểm số cho các môn mà S-Link không hiển thị rõ.

**3. Tại sao ước lượng Học bổng lại có thể chênh nhẹ so với thực tế?**
- Tiện ích chỉ dùng **phổ điểm ẩn danh từng môn** (không biết ai chung lớp hành chính với ai và không tính điểm rèn luyện / điểm cộng), nên đây là ước lượng xác suất mang tính tham khảo. Bạn nên crawl đủ tất cả các môn trong cùng học kỳ và chỉnh đúng sĩ số **Lớp** / **Ngành** của mình để kết quả sát nhất.

**4. Dùng Dark Reader / Chế độ tối trên trình duyệt có bị lỗi màu chữ không?**
- Không. Từ v1.7.0 / v1.9.0, cả đồ thị Phổ điểm lẫn bảng điều khiển `Crawl & QLDT` đều tự động nhận diện nền tối và chuyển sang giao diện Dark Mode chuẩn tương phản cao.

---

## Cấu trúc dự án

```text
p-slink-pho-diem-extension/
├── manifest.json          # Cấu hình Chrome Extension (Manifest V3)
├── README.md              # Tài liệu hướng dẫn sử dụng & cài đặt
├── .gitignore             # Loại trừ tệp tạm khi đưa lên GitHub
├── icons/                 # Biểu tượng tiện ích (16, 48, 128px)
└── src/
    ├── inject.js          # MAIN-world hook bắt gói tin phổ điểm (fetch / XHR)
    ├── stats.js           # Chuẩn hóa phổ điểm, lọc môn GPA & mô hình dự đoán học bổng
    ├── qldt-import.js     # Bộ đọc Excel (.xlsx/.xls/.csv) QLDT & tính mục tiêu GPA
    ├── renderer.js        # Bộ vẽ đồ thị SVG 9 mức điểm & bảng thống kê (Shadow DOM)
    ├── content.js         # Tích hợp DOM modal S-Link, lưu điểm tay & đồng bộ trạng thái
    ├── crawler.js         # Panel nổi Auto Crawl, Import QLDT, Mục tiêu GPA & Học bổng
    ├── popup.html         # Giao diện Popup khi bấm icon tiện ích
    ├── popup.css          # CSS cho Popup
    └── popup.js           # Logic thống kê nhanh & lịch sử xem trên Popup
```

---

## Quyền riêng tư & Miễn trừ trách nhiệm

- **100% xử lý cục bộ (Local-first)**: Toàn bộ dữ liệu phổ điểm, file Excel QLDT, cấu hình cá nhân và lịch sử xem chỉ được lưu trong `chrome.storage.local` trên chính trình duyệt của bạn.
- **Không gửi dữ liệu ra ngoài**: Tiện ích không chứa mã theo dõi (analytics), không gọi bất kỳ máy chủ bên thứ ba nào và không thu thập token hay mật khẩu đăng nhập.
- **Miễn trừ trách nhiệm**: Đây là tiện ích mã nguồn mở hỗ trợ sinh viên tra cứu và trực quan hóa kết quả học tập, không phải sản phẩm chính thức của Học viện Công nghệ Bưu chính Viễn thông (PTIT).
