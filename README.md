# PTIT S-Link Phổ Điểm

![Manifest V3](https://img.shields.io/badge/Manifest-V3-be123c?style=flat-square)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-047857?style=flat-square)
![Browser](https://img.shields.io/badge/Browser-Chrome%20%7C%20Edge%20%7C%20Brave-1d4ed8?style=flat-square)
![Privacy](https://img.shields.io/badge/Privacy-100%25%20Local-0f172a?style=flat-square)

Tiện ích trình duyệt (Chrome Extension — Manifest V3) giúp khôi phục và trực quan hóa **phổ điểm học phần** trực tiếp ngay bên trong giao diện cổng thông tin **PTIT S-Link** (`https://slink.ptit.edu.vn/`), kèm công cụ **Auto Crawl phổ điểm**, **Import bảng điểm từ QLDT**, và **Tính mục tiêu GPA tốt nghiệp**.

---

## Tính năng chính

### 1. Biểu đồ phổ điểm tương tác ngay trên S-Link

- Tự động chèn trực tiếp vào cửa sổ **Phổ điểm** trên `slink.ptit.edu.vn` (thay thế trạng thái `Không có dữ liệu`) và đồng bộ tức thì khi chuyển giữa **Lớp tín chỉ / Toàn học phần** hoặc **Điểm thi / Điểm học phần**.
- **4 chế độ hiển thị đồ thị**:
  - **Cột (Histogram)**: tách riêng đủ **9 mức điểm chữ chuẩn PTIT** (`A+` vàng kim `≥ 9.0`, `A` xanh lá `8.5`, `B+`, `B`, `C+`, `C`, `D+`, `D`, `F`), tích hợp đường gióng **Trung bình (TB)**, **Trung vị (TV)**, **vùng ±1 Độ lệch chuẩn**, và dải **Box-and-Whisker (IQR)** ngay dưới trục điểm. Tự động tương thích cả giao diện sáng và chế độ tối (Dark Mode / Dark Reader).
  - **Lớp vs HP**: chồng đường phân bố phần trăm của **Toàn học phần** lên cột **Lớp tín chỉ** để so sánh trực diện.
  - **Thi vs TK**: chồng phân bố **Điểm thi** với **Điểm tổng kết** trên cùng trục điểm.
  - **Tích lũy (CDF)**: đường phần trăm tích lũy kèm các mốc tứ phân vị `25% / 50% / 75%`.
- **Nổi bật cột điểm của bạn**: tự động nhận diện điểm cá nhân (hỗ trợ cả dấu phẩy/chấm như `6,3` / `8.7`, cập nhật động từ S-Link hoặc đồng bộ từ QLDT, kèm nút **+ Điểm bạn** để nhập nhanh nếu thiếu), tô đỏ đậm cột điểm của bạn, tính hạng trong lớp / toàn học phần, độ lệch chuẩn cá nhân (`z-score`) và số lượng sinh viên cùng mốc / thấp hơn.
- **So sánh tổng hợp 4 chiều**: tự động mở rộng bảng so sánh đủ 4 cột (`Lớp · Thi`, `Toàn HP · Thi`, `Lớp · Tổng kết`, `Toàn HP · Tổng kết`).
- Hỗ trợ **xuất ảnh biểu đồ PNG** và **sao chép nhanh** tóm tắt thống kê.

### 2. Auto Crawl phổ điểm tất cả các môn

- Tại trang **Tiến trình học tập**, bấm nút **Crawl & QLDT** ở góc dưới bên trái → tab **Crawl**.
- Tự động mở lần lượt từng môn đã có điểm chữ, bấm **Phổ điểm học phần** (và tùy chọn chuyển sang tab **Điểm thi**) để thu thập đầy đủ dữ liệu gói tin.
- Xuất toàn bộ dữ liệu sang **JSON** (kèm `rawPacket` gốc) hoặc **CSV (UTF-8 BOM)** mở trực tiếp bằng Microsoft Excel không lỗi font tiếng Việt.

### 3. Import bảng điểm từ QLDT & Tính mục tiêu GPA

- Tab **QLDT**: đọc trực tiếp file **`.xlsx`**, **`.xls`**, **`.csv`** xuất từ `qldt.ptit.edu.vn` (hoặc dán trực tiếp bảng điểm copy từ QLDT/Excel) hoàn toàn bằng JavaScript thuần, không dùng thư viện ngoài.
- Tự động bổ sung `Điểm thi` và `Điểm tổng kết` cá nhân vào các biểu đồ S-Link và file xuất Crawl.
- Tab **Mục tiêu**:
  - Tính điểm trung bình hệ 4 cần đạt ở các tín chỉ còn lại để lên hạng **Khá (≥ 2.5)**, **Giỏi (≥ 3.2)**, **Xuất sắc (≥ 3.6)**.
  - Tự động nhận diện số tín chỉ còn lại từ S-Link hoặc bảng điểm QLDT (có thể chỉnh tay trực tiếp).
  - Hiển thị phân bố điểm chữ cá nhân, so sánh mặt bằng điểm với lớp/toàn trường và **gợi ý các môn nên học cải thiện để tăng GPA nhiều nhất**.

### 4. Dự đoán Học bổng & Xếp hạng (Lớp hành chính & Toàn ngành / khóa)

- Tab **Học bổng**: dựa hoàn toàn vào **phổ điểm ẩn danh** của các môn tính GPA đã crawl hoặc đã mở trên S-Link (tự động loại trừ các môn không tính GPA như **Kỹ năng mềm** — *Kỹ năng thuyết trình, Kỹ năng làm việc nhóm, Kỹ năng đổi mới sáng tạo...*, **GDTC**, **GDQP**; kết hợp tương quan liên môn $\rho = 0.50$ và phân bố chuẩn cụt trên thang `[0 – 4.0]`):
  - **Ước lượng số sinh viên có GPA cao hơn bạn** và **hạng dự đoán** trong **Lớp hành chính** (mặc định `50 SV`, mốc học bổng `5% – 8%`) lẫn **Toàn ngành / cùng khóa** (mốc học bổng `5% – 10%`, tự ước lượng sĩ số theo phổ điểm toàn học phần và cho phép chỉnh tay).
  - Tính **ngưỡng GPA cần đạt** để lọt Top `5%`, `8%`, `10%` và mức chênh lệch GPA cần cải thiện.
  - Bảng phân tích **đóng góp từng môn** (`Kéo hạng ↑` / `Kéo tụt ↓`) theo từng học kỳ.
  - **100% thống kê ẩn danh**: không thu thập, không lưu trữ và không truy xuất thông tin cá nhân của bất kỳ sinh viên nào khác.

---

## Cấu trúc dự án

```text
ptit-slink-pho-diem/
├── manifest.json          # Cấu hình Chrome Extension (Manifest V3)
├── README.md              # Tài liệu hướng dẫn sử dụng & đăng tải
├── .gitignore             # Loại trừ file tạm khi đưa lên GitHub
├── icons/                 # Biểu tượng tiện ích (16, 48, 128px)
└── src/
    ├── inject.js          # MAIN-world hook bắt response phổ điểm (fetch / XHR)
    ├── stats.js           # Chuẩn hóa dữ liệu & tính toán thống kê mô tả
    ├── qldt-import.js     # Bộ đọc Excel (.xlsx/.xls/.csv) QLDT & tính mục tiêu GPA
    ├── renderer.js        # Bộ vẽ đồ thị SVG tương tác & bảng thống kê (Shadow DOM)
    ├── content.js         # Tích hợp DOM modal S-Link & đồng bộ trạng thái
    ├── crawler.js         # Panel nổi Crawl tự động, Import QLDT & Mục tiêu GPA
    ├── popup.html         # Giao diện Popup khi bấm icon tiện ích
    ├── popup.css          # CSS cho Popup
    └── popup.js           # Logic hiển thị thống kê nhanh trên Popup
```

---

## Cài đặt nhanh (Chế độ nhà phát triển)

Áp dụng cho **Google Chrome**, **Microsoft Edge**, **Brave**, **Cốc Cốc** và các trình duyệt nhân Chromium:

1. Tải mã nguồn về máy (`git clone` hoặc tải file `.zip` từ mục **Releases** rồi giải nén).
2. Mở trình duyệt và truy cập `chrome://extensions/` (hoặc `edge://extensions/`).
3. Bật **Developer mode** (Chế độ dành cho nhà phát triển) ở góc trên bên phải.
4. Nhấn **Load unpacked** (Tải tiện ích đã giải nén) và chọn thư mục gốc của dự án (thư mục chứa tệp `manifest.json`).
5. Mở [https://slink.ptit.edu.vn/hoc-tap/tien-trinh-hoc-tap](https://slink.ptit.edu.vn/hoc-tap/tien-trinh-hoc-tap), nhấn **F5** để tải lại trang và bấm vào bất kỳ môn học nào để xem phổ điểm.

---

## Quyền riêng tư & Lưu ý

- **100% xử lý cục bộ (Local-first)**: Toàn bộ dữ liệu phổ điểm, file Excel QLDT và lịch sử xem chỉ được lưu trong `chrome.storage.local` trên chính trình duyệt của bạn.
- **Không gửi dữ liệu ra ngoài**: Tiện ích không chứa mã theo dõi (analytics), không gọi máy chủ bên thứ ba và không thu thập token/thông tin đăng nhập.
- **Miễn trừ trách nhiệm**: Đây là tiện ích mã nguồn mở hỗ trợ sinh viên tra cứu và trực quan hóa dữ liệu học tập, không phải sản phẩm chính thức của Học viện Công nghệ Bưu chính Viễn thông (PTIT).
