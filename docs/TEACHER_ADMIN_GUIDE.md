# CẨM NANG HƯỚNG DẪN DÀNH CHO GIÁO VIÊN — THẦY HẬU HUỲNH
**Trang quản trị (Admin Dashboard):** `/admin`  
**Tài khoản Quản trị viên:** `admin@hauhuynh.edu.vn` (hoặc email Thầy đăng ký quyền ADMIN)  
**Hotline / Zalo hỗ trợ kỹ thuật:** `0988 123 456`

---

## 1. Giới thiệu Tổng quan Không gian Quản trị

Hệ thống quản trị được thiết kế chuyên biệt dành cho **Thầy Hậu Huỳnh (ホウ先生)** để chủ động 100% trong việc:
* Quản lý thông tin học viên và phê duyệt mở khóa các bài học (từ Bài 3 trở đi).
* Quản lý các khóa học JLPT N5, N4, N3, N2.
* Tải lên danh sách từ vựng hàng loạt bằng tệp **Excel (.xlsx, .csv)** chỉ với 1 cú click.
* Quản lý Hán tự Kanji, bài tập ngữ pháp, bài đọc hiểu và file âm thanh nghe hiểu.
* Quản lý video bài giảng tương tác và đồng bộ phụ đề song ngữ Nhật - Việt kèm từ vựng bấm tra nghĩa.

---

## 2. Quản lý Học viên & Kích hoạt Mở khóa Bài học

* **Đường dẫn:** `/admin/students`
* **Quy trình hoạt động:**
  1. Người dùng khi đăng ký trên web chỉ được học thử miễn phí **Bài 1 và Bài 2** của mỗi kỹ năng (Từ vựng, Ngữ pháp, Đọc hiểu, Nghe hiểu, Luyện đề).
  2. Từ **Bài 3 trở đi**, hệ thống sẽ hiển thị biểu tượng ổ khóa 🔒 cùng bảng thông báo: *"Bài học khóa dành cho học viên chính thức. Vui lòng liên hệ Thầy Hậu Huỳnh qua Zalo 0988 123 456 để được duyệt tài khoản"*.
  3. Khi học viên đóng học phí, Thầy vào mục **Quản lý học viên**:
     * Tìm học viên theo Họ tên, Email hoặc Số điện thoại.
     * Bấm nút gạt **"Kích hoạt tài khoản"** (hoặc chọn cấp độ N5, N4, N3, N2 được phép truy cập).
     * Ngay lập tức tài khoản học viên sẽ được mở khóa toàn bộ bài học tương ứng mà không cần phải cài đặt phức tạp.

---

## 3. Nhập từ vựng hàng loạt bằng file Excel (Import Excel)

* **Đường dẫn:** `/admin/vocabulary`
* **Các bước thao tác:**
  1. Bấm nút **"Nhập từ vựng Excel"** ở góc phải màn hình.
  2. Thầy có thể tải về tệp Excel mẫu (`Mau_Tu_Vung_N5_HauHuynh.xlsx`).
  3. Cấu trúc các cột trong Excel gồm:
     * Cột A: `Từ vựng (Kanji/Kana)` (Ví dụ: `初めまして`, `私`, `先生`)
     * Cột B: `Cách đọc (Hiragana)` (Ví dụ: `はじめまして`, `わたし`, `せんせい`)
     * Cột C: `Âm Hán Việt` (Ví dụ: `SƠ`, `TƯ`, `TIÊN SINH`)
     * Cột D: `Ý nghĩa Tiếng Việt` (Ví dụ: `Rất vui được gặp bạn`)
     * Cột E: `Ví dụ Tiếng Nhật`
     * Cột F: `Dịch câu ví dụ`
  4. Kéo thả file Excel vào khung tải lên. Hệ thống sẽ hiển thị bảng xem trước (Preview) để Thầy kiểm tra lại dữ liệu.
  5. Bấm **"Xác nhận nhập dữ liệu"**. Toàn bộ từ vựng sẽ ngay lập tức xuất hiện trong bài học của học sinh và tích hợp vào hệ thống lật thẻ Flashcard SRS.

---

## 4. Quản lý Video Bài Giảng & Phụ Đề Song Ngữ (Video Learning)

* **Đường dẫn:** `/admin/videos`
* **Thêm video mới:**
  1. Bấm **"Thêm video bài giảng"**.
  2. Nhập tiêu đề bài giảng (Ví dụ: *Bài 1: Cuộc gặp đầu tiên & Giới thiệu bản thân*).
  3. Chọn bài học thuộc cấp độ N5, N4, N3 hoặc N2.
  4. Dán link video (Hỗ trợ file video MP4 trực tiếp, Google Drive link chia sẻ trực tiếp hoặc link streaming).
* **Quản lý Phụ đề tương tác (Subtitles):**
  1. Chọn video cần chỉnh sửa phụ đề trong danh sách.
  2. Bấm **"Thêm dòng phụ đề"**:
     * Nhập thời gian bắt đầu (`startTimeMs`) và kết thúc (`endTimeMs`) tính bằng giây hoặc mili-giây.
     * Nhập câu tiếng Nhật (`textJp`).
     * Nhập câu dịch tiếng Việt (`textVi`).
  3. Học sinh khi xem video sẽ tự động hiển thị phụ đề theo đúng timestamp của giọng nói Thầy, đồng thời có thể bấm trực tiếp vào từng chữ Kanji trên video để tra nghĩa.

---

## 5. Quản lý Hán Tự Kanji, Ngữ Pháp, Đọc Hiểu & Nghe Hiểu

* **Hán tự Kanji (`/admin/content` -> Tab Kanji):** Thêm chữ Hán, số nét, âm On, âm Kun, bộ thủ và câu chuyện tượng hình để giúp học sinh dễ nhớ.
* **Ngữ pháp (`/admin/content` -> Tab Ngữ pháp):** Nhập công thức mẫu câu (ví dụ `~は~です`), quy tắc kết hợp, ý nghĩa và câu ví dụ minh họa.
* **Đọc hiểu (`/admin/content` -> Tab Đọc hiểu):** Nhập bài đọc tiếng Nhật, bản dịch đối ứng câu-theo-câu để phục vụ chức năng click dịch song ngữ của học viên.
* **Nghe hiểu (`/admin/content` -> Tab Nghe hiểu):** Tải lên file âm thanh MP3/M4A, nhập kịch bản (transcript) và các lựa chọn đáp án trắc nghiệm tương ứng với 4 Mondai JLPT.

---

## 6. Mẹo & Hỗ trợ kỹ thuật

* Khi Thầy muốn đổi số điện thoại Zalo hoặc Hotline liên hệ, chỉ cần truy cập `/admin/overview` hoặc sửa trực tiếp trong file cấu hình `.env`.
* Dữ liệu thi thử và điểm số của học viên được cập nhật theo thời gian thực tại bảng thống kê tổng quan.
