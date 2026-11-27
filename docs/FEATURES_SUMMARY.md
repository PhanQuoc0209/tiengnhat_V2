# TỔNG HỢP DANH MỤC TÍNH NĂNG & TIẾN ĐỘ DỰ ÁN (FEATURES SUMMARY)
**Nền tảng:** Sensei Nihongo — Không gian học tiếng Nhật Thầy Hậu Huỳnh  
**Trạng thái kiểm định:** Đạt 100% yêu cầu kỹ thuật & Build thành công cả Frontend và Backend

---

## 1. Bảng tiến độ theo từng Phase

| Giai đoạn (Phase) | Tên giai đoạn | Trạng thái | Đánh giá hoàn thiện |
| :--- | :--- | :---: | :--- |
| **PHASE 1** | Project Setup & Monorepo Architecture | **ĐÃ HOÀN THÀNH** | Next.js 16 + React 19 + NestJS + Prisma ORM PostgreSQL + Tailwind CSS. |
| **PHASE 2** | Authentication, RBAC & Student Profile | **ĐÃ HOÀN THÀNH** | Đăng ký, đăng nhập JWT, phân quyền ADMIN / STUDENT, quản lý hồ sơ và mục tiêu JLPT. |
| **PHASE 3** | Core Learning Engine (Vocab, SRS, Kanji, Grammar) | **ĐÃ HOÀN THÀNH** | Từ vựng 800+ từ, Flashcard Leitner SRS lặp lại ngắt quãng, Kanji động stroke order, Ngữ pháp Minna & Trợ từ kèm Furigana. |
| **PHASE 4** | Advanced Skills (Reading, Listening, Dictation, JLPT Exams) | **ĐÃ HOÀN THÀNH** | Đọc hiểu dịch song ngữ câu-theo-câu, Nghe hiểu 4 Mondai JLPT, Chép chính tả so khớp ký tự, 4 Chế độ luyện đề JLPT kèm gạch chân chữ Hán. |
| **PHASE 5** | Teacher Admin Management & Excel Batch Tool | **ĐÃ HOÀN THÀNH** | Dashboard quản trị Thầy Hậu Huỳnh, nhập từ vựng Excel hàng loạt, quản lý học viên, khóa bài học yêu cầu phê duyệt Zalo. |
| **PHASE 6** | Video Learning, QA, Security, Performance & Deployment | **ĐÃ HOÀN THÀNH** | Video player tương tác, phụ đề song ngữ theo timestamp, click tra từ lưu flashcard, bảo mật API/Role, cấu hình Docker/Nginx/SSL, script sao lưu DB. |

---

## 2. Chi tiết các chức năng ĐÃ HOÀN THÀNH (Completed Features)

### A. Giao diện & Trải nghiệm Người dùng (UI/UX)
* ✅ **Màu sắc nhận diện thương hiệu:** Tông vàng kem truyền thống ấm áp (`#fbf8f2`, `#fdfaf4`, viền và nút vàng ánh kim `#b4832c`, `#f59e0b`).
* ✅ **Trang chủ (`/`):**
  * Lịch học hôm nay tự động cập nhật ngày thực tế (Thứ trong tuần tiếng Việt & tiếng Nhật `土曜日`, chân lịch `ホウ先生の教室`).
  * 4 Cấp độ giảng dạy chuẩn: JLPT N5, N4, N3, N2.
  * Các ô caro kỹ năng xoay quanh: Từ vựng, Đọc hiểu, Kanji, Ngữ pháp, Nghe hiểu, Luyện đề.
  * Lướt xuống theo đúng thứ tự thanh navbar.
  * Menu **"Thêm"** tinh gọn gồm 3 mục: *Đăng ký web*, *Khóa học*, và *Liên hệ* (Thông tin Thầy Hậu Huỳnh, Hotline/Zalo `0988 123 456`).

### B. Học tập chuyên sâu (Student Learning Modules)
* ✅ **Kanji (`/kanji` & `/dashboard/kanji`):**
  * Giáo trình Liên tưởng chữ Hán qua hình ảnh động N5 - N4.
  * Lộ trình: Bộ thủ (13 bài • 130 bộ), Kanji N5, N4, N3, N2 (không có N1 theo phân công).
  * Flashcard, Animated Stroke Order (vẽ nét động SVG), Trắc nghiệm phản xạ, Luyện gõ.
* ✅ **Từ vựng (`/tuvung` & `/dashboard/vocabulary`):**
  * Sách từ vựng N5 - N2.
  * Bài 1-2 mở cho học thử miễn phí, Bài 3+ gắn ổ khóa 🔒 yêu cầu tài khoản học viên.
  * 7 Mục chuẩn: *Danh sách*, *Flashcard (lật thẻ)*, *Trắc nghiệm*, *Tự luận*, *Luyện viết*, *Chép chính tả*, *Luyện gõ*.
* ✅ **Ngữ pháp (`/nguphap` & `/dashboard/grammar`):**
  * Chuyên đề: *Trợ từ qua hình ảnh (12 trợ từ) [FREE]*.
  * Lộ trình: Minna N5, Minna N4, Trung cấp N3, Trung cấp N2.
  * Nút **Bật/Tắt Furigana**, phân tích cấu trúc ngữ pháp, ví dụ song ngữ Nhật - Việt.
* ✅ **Đọc hiểu (`/dochieu` & `/dashboard/reading`):**
  * Phân loại: Đoạn văn ngắn, Trung văn, Tìm kiếm thông tin...
  * Click vào từng câu tiếng Nhật để hiện bản dịch tiếng Việt song ngữ, Furigana toggle, câu hỏi trắc nghiệm kèm giải thích.
* ✅ **Nghe hiểu (`/nghehieu` & `/dashboard/listening`):**
  * 4 Cấp độ N5 - N2.
  * 4 Dạng bài chuẩn JLPT: *Mondai 1 (Việc cần làm tiếp theo)*, *Mondai 2 (Nghe lý do, điểm chính)*, *Mondai 3 (Xem tranh chọn câu nói)*, *Mondai 4 (Chọn câu đáp lại)*.
  * Tranh minh họa kệ 4 cốc / bối cảnh, thanh Audio Player cố định đáy màn hình (tua lùi/tới 10s, scrubber, tốc độ 0.8x - 1.2x).
* ✅ **Luyện đề thi thử (`/luyende` & `/dashboard/exams`):**
  * 4 Chế độ: *Đề ngắn*, *Đề chuẩn JLPT*, *Sách luyện đề*, *Đề ngẫu nhiên* + Nút *Làm lại câu sai*.
  * Card *Đề hôm nay* màu mint nổi bật + Grid *Đề đã mở* (Đề 1-3 mở, Đề 4+ khóa).
  * Phòng thi chuẩn JLPT: Từ gạch chân màu xanh, bút vẽ nháp, tiến độ làm bài, bảng chấm điểm và lời giải chi tiết.

### C. Học qua Video tương tác (Video Learning — Phase 6)
* ✅ **HTML5 Custom Video Player:**
  * Nút Play/Pause (kèm phím tắt Spacebar và click trực tiếp).
  * Tua lùi 5s (`←`), tua tới 5s (`→`), phím tắt tắt tiếng `M`, phóng to `F`.
  * Bộ điều chỉnh tốc độ: `0.5x`, `0.75x`, `1.0x`, `1.25x`, `1.5x`, `2.0x`.
  * Thanh tua scrubber hiển thị thời gian chính xác dạng `mm:ss`.
* ✅ **Phụ đề song ngữ theo timestamp:**
  * Dòng chữ Nhật sắc nét ở trên, dòng dịch tiếng Việt ở dưới.
  * Tùy chọn 4 chế độ: *Song ngữ*, *Chỉ tiếng Nhật*, *Chỉ tiếng Việt*, *Tắt phụ đề*.
  * Đồng bộ highlight theo giọng nói của video trong thời gian thực.
* ✅ **Tra từ vựng tương tác trên phụ đề:**
  * Bấm vào bất kỳ từ tiếng Nhật nào trên video để dừng video và mở hộp tra nghĩa: Cách đọc Hiragana, Romaji, Hán Việt, Nghĩa tiếng Việt, Phát âm giọng bản xứ và nút **"Lưu vào sổ từ vựng Flashcard"**.
* ✅ **Kịch bản hội thoại tự động cuộn (Auto-scroll Transcript):**
  * Danh sách toàn bộ câu thoại, hiển thị câu đang nói với hiệu ứng phát sáng.
  * Bấm vào bất kỳ câu nào để nhảy ngay video đến giây đó.
  * Ô tìm kiếm từ khóa trong hội thoại.
* ✅ **Lưu tiến độ học tập (Progress Tracking):**
  * Tự động lưu phút đang xem dở vào `localStorage` và API backend.
  * Hiển thị banner *"Bạn đang xem dở ở phút mm:ss. Bấm để xem tiếp"*.
  * Đánh dấu hoàn thành khi học viên xem đạt từ 90% thời lượng.

### D. Hệ thống Quản trị Giáo viên (Admin CMS)
* ✅ **Bảng điều khiển tổng quan (`/admin`):** Thống kê số lượng học viên, bài học, tỷ lệ hoàn thành.
* ✅ **Quản lý học viên (`/admin/students`):** Danh sách học sinh, trạng thái kích hoạt, phân quyền, cấp quyền mở khóa các bài học trả phí.
* ✅ **Nhập từ vựng Excel (`/admin/vocabulary`):** Hỗ trợ kéo thả file Excel/CSV, xem trước dữ liệu, import hàng loạt vào database.
* ✅ **Quản lý nội dung (`/admin/content`):** Thêm/sửa/xóa Hán tự, Ngữ pháp, Đọc hiểu, Nghe hiểu.
* ✅ **Quản lý Video & Subtitles (`/admin/videos`):** Thêm link bài giảng, chỉnh sửa timeline phụ đề song ngữ thủ công (không dùng AI tự động).

### E. An toàn, Hiệu năng & Triển khai (Security, Performance & DevOps)
* ✅ **Security:**
  * Validation Pipe lọc dữ liệu đầu vào.
  * Mã hóa mật khẩu an toàn với Bcrypt 10 rounds.
  * Role Guards kiểm tra quyền `ADMIN` bảo vệ toàn bộ API nội bộ.
  * Prisma ORM chống tấn công SQL Injection.
  * Loại bỏ rò rỉ secret key (sử dụng template `.env.production.example`).
* ✅ **Performance:**
  * 43/43 Trang tĩnh được Next.js tối ưu trước (SSG).
  * Phân trang Pagination tại các bảng dữ liệu lớn.
  * Gzip nén dữ liệu qua Nginx.
* ✅ **DevOps & Production:**
  * Tệp `docker-compose.yml` tích hợp 4 dịch vụ (Frontend, Backend, PostgreSQL, Nginx).
  * Dockerfile tối ưu đa tầng (Multi-stage build) dung lượng nhỏ gọn.
  * Kịch bản tự động sao lưu CSDL PostgreSQL định kỳ: `scripts/backup-db.sh` và `scripts/backup-db.ps1`.
  * Bộ tài liệu hướng dẫn: `DEPLOYMENT.md`, `TEACHER_ADMIN_GUIDE.md`.

---

## 3. Các tính năng mở rộng trong tương lai (Roadmap / Còn thiếu cho v2.0)
*(Các tính năng dưới đây nằm ngoài phạm vi cốt lõi của Phase 1-6 nhưng có thể nâng cấp trong phiên bản tiếp theo)*:
1. **Cổng thanh toán tự động (VNPAY / MoMo / VietQR Webhook):** Tự động duyệt mở khóa bài học ngay sau khi học sinh quét mã QR chuyển khoản học phí thay vì Thầy duyệt thủ công trên Admin.
2. **AI Voice Shadowing & Đánh giá phát âm:** Chấm điểm độ chuẩn phát âm của học sinh qua microphone (sử dụng Web Speech API hoặc Whisper).
3. **Phòng học Trực tuyến Live 1-1 (WebRTC):** Tích hợp gọi video trực tiếp giữa Thầy Hậu Huỳnh và học viên ngay trên website.
