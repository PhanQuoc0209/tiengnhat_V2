# KIẾN TRÚC HỆ THỐNG NỀN TẢNG HỌC TIẾNG NHẬT CÁ NHÂN (SENSEI NIHONGO)

---

## 1. TỔNG QUAN HỆ THỐNG & ĐẶC TẢ VAI TRÒ (ROLES)

Hệ thống được thiết kế chuyên biệt cho mô hình **MỘT GIÁO VIÊN CÁ NHÂN (Single-Teacher Business Model)** giảng dạy các cấp độ JLPT từ N5 đến N2.

### 1.1. Mô hình Phân quyền (RBAC)
- **ADMIN (Giáo viên duy nhất)**:
  - Có toàn quyền quản trị nội dung bài giảng, từ vựng, Kanji, ngữ pháp, bài thi, video song ngữ.
  - Quản lý danh sách học viên, kích hoạt/khóa tài khoản, xem thống kê học tập.
  - Nhập liệu nhanh từ vựng bằng file Excel (.xlsx).
  - *Lưu ý*: Không xây dựng hệ thống phân quyền phức tạp nhiều cấp bậc (Multi-tenant, Staff, Manager) để giữ hệ thống tinh gọn, bảo trì dễ dàng và chi phí vận hành bằng 0.
- **STUDENT (Học viên)**:
  - Đăng ký, đăng nhập tài khoản.
  - Tham gia lộ trình học theo cấp độ (N5, N4, N3, N2).
  - Tương tác với Flashcard SRS, tra cứu Kanji, làm bài tập chép chính tả (Dictation), xem video bài giảng có phụ đề song ngữ Nhật - Việt, thi thử bấm giờ.
  - Hệ thống tự động lưu trữ tiến độ cá nhân, lịch sử làm bài và chu kỳ lặp lại ngắt quãng (Spaced Repetition).

---

## 2. PHÂN LOẠI DỮ LIỆU: GIÁO VIÊN NHẬP VS HỆ THỐNG GHI NHẬN

| Nhóm Dữ Liệu | Loại | Thành Phần Cụ Thể | Cách Thức Nhập / Ghi Nhận |
| :--- | :--- | :--- | :--- |
| **Nội dung Sư phạm** | **Giáo viên nhập (CMS)** | Khóa học (Courses), Bài học (Lessons), Cấp độ (Levels) | Nhập qua giao diện Admin Portal |
| **Dữ liệu Ngôn ngữ** | **Giáo viên nhập (CMS)** | Từ vựng (Vocabulary), Hán tự (Kanji), Ngữ pháp (Grammar) | Nhập tay hoặc Import hàng loạt từ file Excel (.xlsx) |
| **Kỹ năng Chuyên sâu**| **Giáo viên nhập (CMS)** | Bài đọc (Reading), Bài nghe (Listening), Bài chính tả (Dictation) | Nhập văn bản tiếng Nhật + Audio/Transcript |
| **Đa phương tiện** | **Giáo viên nhập (CMS)** | Video bài giảng, Phụ đề song ngữ (Subtitles) | Upload video URL + file phụ đề VTT/JSON |
| **Ngân hàng đề thi** | **Giáo viên nhập (CMS)** | Bài tập (Exercise), Câu hỏi & Đáp án (Question) | Tạo đề thi, gán điểm và giải thích chi tiết |
| **Tài khoản Học viên**| **Hệ thống tự ghi** | User, StudentProfile, Session Tokens | Đăng ký tài khoản, mã hóa mật khẩu Argon2/Bcrypt |
| **Tiến độ Học tập** | **Hệ thống tự ghi** | LearningProgress (Đã học, Đang học, Hoàn thành) | Tự động cập nhật khi học viên hoàn tất bài học |
| **Ghi nhớ Từ vựng SRS**| **Hệ thống tự ghi** | VocabularyProgress (Cấp độ nhớ 0-5, Ngày ôn tập kế tiếp) | Tự động tính toán theo thuật toán Spaced Repetition |
| **Lịch sử Thi thử** | **Hệ thống tự ghi** | QuizAttempt (Điểm số, Đáp án học viên chọn, Thời gian nộp) | Tự động chấm điểm và lưu log khi học viên nộp bài |

---

## 3. THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE SCHEMA)

Sử dụng cơ chế quan hệ chặt chẽ (Relational Schema), tối ưu cho **SQLite (WAL mode)** hoặc **PostgreSQL**:

```mermaid
erDiagram
    User ||--o| StudentProfile : "has"
    User ||--o{ LearningProgress : "tracks"
    User ||--o{ QuizAttempt : "takes"
    User ||--o{ VocabularyProgress : "memorizes"
    
    JLPTLevel ||--o{ Course : "contains"
    Course ||--o{ Lesson : "consists of"
    
    Lesson ||--o{ Vocabulary : "has"
    Lesson ||--o{ Kanji : "has"
    Lesson ||--o{ Grammar : "has"
    Lesson ||--o{ Reading : "has"
    Lesson ||--o{ Listening : "has"
    Lesson ||--o{ Exercise : "has"
    Lesson ||--o{ Video : "has"
    Lesson ||--o{ LearningMaterial : "has"
    
    Exercise ||--o{ Question : "contains"
    Video ||--o{ Subtitle : "syncs"
```

### 3.1. Đặc tả chi tiết các Entities

1. **User**:
   - `id`: TEXT (UUID / NanoID, Primary Key)
   - `email`: TEXT (Unique, Indexed)
   - `phone`: TEXT
   - `passwordHash`: TEXT
   - `fullName`: TEXT
   - `role`: TEXT ('ADMIN' | 'STUDENT')
   - `avatarUrl`: TEXT
   - `isActive`: BOOLEAN (Default: true)
   - `createdAt`: TIMESTAMP
   - `updatedAt`: TIMESTAMP

2. **StudentProfile**:
   - `id`: TEXT (Primary Key)
   - `userId`: TEXT (Foreign Key -> User.id, Unique)
   - `targetLevel`: TEXT ('N5' | 'N4' | 'N3' | 'N2')
   - `currentLevel`: TEXT
   - `dailyGoalMinutes`: INTEGER (Default: 30)
   - `notes`: TEXT

3. **JLPTLevel**:
   - `id`: TEXT (Primary Key)
   - `code`: TEXT (Unique, 'N5' | 'N4' | 'N3' | 'N2')
   - `title`: TEXT
   - `description`: TEXT
   - `orderIndex`: INTEGER
   - `requiredVocab`: INTEGER
   - `requiredKanji`: INTEGER
   - `requiredGrammar`: INTEGER

4. **Course**:
   - `id`: TEXT (Primary Key)
   - `levelId`: TEXT (Foreign Key -> JLPTLevel.id)
   - `title`: TEXT
   - `slug`: TEXT (Unique)
   - `subtitle`: TEXT
   - `description`: TEXT
   - `price`: INTEGER
   - `originalPrice`: INTEGER
   - `badge`: TEXT
   - `isPublished`: BOOLEAN
   - `orderIndex`: INTEGER

5. **Lesson**:
   - `id`: TEXT (Primary Key)
   - `courseId`: TEXT (Foreign Key -> Course.id)
   - `title`: TEXT
   - `summary`: TEXT
   - `orderIndex`: INTEGER
   - `estimatedMinutes`: INTEGER
   - `isFreePreview`: BOOLEAN

6. **Vocabulary**:
   - `id`: TEXT (Primary Key)
   - `lessonId`: TEXT (Foreign Key -> Lesson.id)
   - `levelCode`: TEXT ('N5'..'N2')
   - `word`: TEXT (Kanji / Kana)
   - `readingHiragana`: TEXT
   - `romaji`: TEXT
   - `hanViet`: TEXT (Âm Hán Việt)
   - `meaningVi`: TEXT (Nghĩa tiếng Việt)
   - `exampleJp`: TEXT
   - `exampleVi`: TEXT
   - `audioUrl`: TEXT
   - `orderIndex`: INTEGER

7. **Kanji**:
   - `id`: TEXT (Primary Key)
   - `lessonId`: TEXT (Foreign Key -> Lesson.id)
   - `character`: TEXT (Chữ Hán)
   - `hanViet`: TEXT (Âm Hán Việt)
   - `onyomi`: TEXT
   - `kunyomi`: TEXT
   - `strokeCount`: INTEGER
   - `radical`: TEXT (Bộ thủ)
   - `strokeSvg`: TEXT (Dữ liệu vẽ nét KanjiVG)
   - `mnemonicStory`: TEXT (Câu chuyện liên tưởng tượng hình)
   - `examplesJson`: TEXT (JSON mảng từ ghép ví dụ)

8. **Grammar**:
   - `id`: TEXT (Primary Key)
   - `lessonId`: TEXT (Foreign Key -> Lesson.id)
   - `titlePattern`: TEXT (Mẫu ngữ pháp, ví dụ: ~てから)
   - `meaningVi`: TEXT
   - `usageRules`: TEXT (Quy tắc kết hợp)
   - `explanation`: TEXT (Giải thích sắc thái)
   - `examplesJson`: TEXT (Mảng câu ví dụ song ngữ kèm Furigana)

9. **Reading**:
   - `id`: TEXT (Primary Key)
   - `lessonId`: TEXT (Foreign Key -> Lesson.id)
   - `title`: TEXT
   - `contentJp`: TEXT
   - `contentVi`: TEXT
   - `vocabularyNotes`: TEXT
   - `audioUrl`: TEXT

10. **Listening**:
    - `id`: TEXT (Primary Key)
    - `lessonId`: TEXT (Foreign Key -> Lesson.id)
    - `title`: TEXT
    - `audioUrl`: TEXT
    - `durationSeconds`: INTEGER
    - `transcriptJp`: TEXT
    - `transcriptVi`: TEXT

11. **Exercise & Question**:
    - `Exercise`: `id`, `lessonId`, `type` ('VOCABULARY' | 'KANJI' | 'GRAMMAR' | 'READING' | 'LISTENING' | 'DICTATION'), `title`
    - `Question`: `id`, `exerciseId`, `questionText`, `audioUrl`, `optionsJson` (Mảng 4 đáp án), `correctAnswer` (0-3), `explanation`

12. **Video & Subtitle**:
    - `Video`: `id`, `lessonId`, `title`, `videoUrl`, `durationSeconds`
    - `Subtitle`: `id`, `videoId`, `startTimeMs`, `endTimeMs`, `textJp`, `textVi`, `orderIndex`

13. **LearningProgress, QuizAttempt, VocabularyProgress (User Data)**:
    - `LearningProgress`: `id`, `userId`, `lessonId`, `status` ('NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'), `progressPercent`, `lastAccessedAt`
    - `QuizAttempt`: `id`, `userId`, `exerciseId`, `score`, `maxScore`, `passed`, `userAnswersJson`, `completedAt`
    - `VocabularyProgress`: `id`, `userId`, `vocabularyId`, `memoryLevel` (0-5), `nextReviewAt`, `repetitions`, `intervalDays`, `lastReviewedAt`

---

## 4. CẤU TRÚC THƯ MỤC CHUẨN (FOLDER STRUCTURE)

```
d:\Pj\tiengnhat\
├── docs/                      # Tài liệu kiến trúc & database
│   └── architecture.md
├── public/                    # Tài nguyên tĩnh (favicon, font, audio assets)
├── src/
│   ├── app/                   # Next.js 16 App Router
│   │   ├── (auth)/            # Nhóm định tuyến xác thực
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (public)/          # Các trang thông tin công khai
│   │   │   ├── page.tsx       # Landing page giới thiệu Sensei & Khóa học
│   │   │   ├── levels/        # Tổng quan & Chi tiết N5, N4, N3, N2
│   │   │   │   └── [level]/
│   │   │   ├── courses/       # Danh mục & Chi tiết Khóa học
│   │   │   │   └── [slug]/
│   │   │   ├── about/         # Giới thiệu giáo viên Hậu Huỳnh
│   │   │   └── contact/       # Liên hệ & Đặt lịch tư vấn
│   │   ├── (student)/         # Không gian học tập của học viên (Phases sau)
│   │   │   ├── dashboard/
│   │   │   ├── learn/
│   │   │   │   ├── flashcard/
│   │   │   │   ├── kanji/
│   │   │   │   ├── grammar/
│   │   │   │   ├── dictation/
│   │   │   │   └── video/
│   │   │   └── exams/
│   │   ├── admin/             # Trang Quản trị Giáo viên (Phases sau)
│   │   │   ├── dashboard/
│   │   │   ├── courses/
│   │   │   ├── vocabulary-import/
│   │   │   └── students/
│   │   ├── api/               # API Handlers (Upload Excel, Export, Auth)
│   │   ├── globals.css        # Tailwind v4 theme & Japanese color variables
│   │   └── layout.tsx         # Root Layout
│   ├── components/            # UI Components tái sử dụng
│   │   ├── Navbar.tsx         # Header điều hướng chính
│   │   ├── Footer.tsx         # Chân trang & Thông tin liên hệ
│   │   └── ui/                # Base primitives (Button, Card, Dialog...)
│   ├── data/                  # Mock data có cấu trúc
│   │   └── mockData.ts
│   ├── db/                    # Database connection & schemas (Drizzle / SQLite)
│   ├── lib/                   # Tiện ích chung, session auth, validation
│   └── types/                 # TypeScript interfaces
├── package.json
├── tsconfig.json
└── next.config.ts
```

---

## 5. DANH SÁCH ROUTE, COMPONENT VÀ API CẦN THIẾT

### 5.1. Routes
- **Public**:
  - `/` (Home)
  - `/levels` (Tổng quan 4 cấp độ)
  - `/levels/[level]` (Chi tiết từng cấp độ N5, N4, N3, N2)
  - `/courses` (Danh mục khóa học)
  - `/courses/[slug]` (Chi tiết khóa học & bảng giá)
  - `/about` (Tiểu sử Sensei)
  - `/contact` (Liên hệ & đặt lịch)
  - `/login` (Đăng nhập)
  - `/register` (Đăng ký)
- **Học tập (Student Portal - Phase 2+)**:
  - `/dashboard` (Tiến độ cá nhân)
  - `/learn/[courseId]/[lessonId]` (Học bài học tổng hợp)
  - `/learn/flashcard` (Luyện từ vựng SRS)
  - `/learn/kanji` (Tập viết & tra cứu Kanji)
  - `/learn/dictation` (Chép chính tả)
  - `/learn/video` (Xem video phụ đề song ngữ)
  - `/exam/[examId]` (Thi thử JLPT bấm giờ)
- **Quản trị (Admin Portal - Phase 6+)**:
  - `/admin` (Thống kê tổng quan)
  - `/admin/courses` (Quản lý bài học)
  - `/admin/students` (Quản lý học viên)
  - `/admin/import-excel` (Import từ vựng hàng loạt)

### 5.2. Core Components
- `Navbar`: Thanh điều hướng mượt mà, sticky, có dropdown cấp độ và drawer mobile.
- `Footer`: Chân trang chuẩn Nhật Bản, đầy đủ chứng thực sư phạm và thông tin liên lạc.
- `FlashcardCard`: Thẻ lật 2 mặt, phát âm Audio, đánh dấu độ nhớ SRS.
- `DictationPlayer`: Trình nghe từng câu ngắn, input gõ Hiragana/Kanji và bộ so khớp ký tự sai.
- `BilingualVideoPlayer`: Trình phát video kèm cột phụ đề đồng bộ Nhật - Việt có thể bấm nhảy thời gian.
- `KanjiStrokeViewer`: Hiển thị nét viết chữ Hán tuần tự.
- `CountdownTimer`: Bộ đếm ngược thời gian phòng thi.

### 5.3. API Handlers
- `POST /api/auth/login` & `POST /api/auth/register` & `POST /api/auth/logout`
- `POST /api/progress/lesson` (Cập nhật tiến độ hoàn thành bài)
- `POST /api/progress/vocabulary-srs` (Cập nhật độ nhớ từ vựng)
- `POST /api/quiz/submit` (Nộp bài thi & nhận kết quả)
- `POST /api/admin/import-vocab-excel` (Upload & nạp dữ liệu từ file Excel)
