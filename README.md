# Sensei Nihongo — Japanese Learning Platform (Monorepo)

Nền tảng học tiếng Nhật trực tuyến chuyên sâu và cá nhân hóa dành cho Một Giáo viên Cá nhân (Sensei Hậu Huỳnh) giảng dạy các cấp độ JLPT từ N5 đến N2.

---

## 1. Cấu Trúc Monorepo

```
d:\Pj\tiengnhat/
├── frontend/                  # Next.js 16 (App Router) + React 19 + Tailwind CSS v4
│   ├── src/
│   │   ├── app/               # Public pages (Home, Levels, Courses, About, Contact, Auth)
│   │   ├── components/        # Reusable UI components (Navbar, Footer, ui)
│   │   ├── data/              # Mock data có cấu trúc
│   │   └── lib/               # Utilities & class merging
│   ├── public/
│   ├── components.json        # shadcn configuration
│   ├── next.config.ts
│   ├── postcss.config.mjs
│   ├── tsconfig.json
│   └── package.json
│
├── backend/                   # NestJS 11 + TypeScript + Prisma ORM + PostgreSQL
│   ├── src/
│   │   ├── prisma/            # Global Prisma Service & Module
│   │   ├── app.controller.ts
│   │   ├── app.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts            # CORS configuration, Global /api prefix
│   ├── prisma/
│   │   └── schema.prisma      # PostgreSQL Relational Schema
│   ├── nest-cli.json
│   ├── tsconfig.json
│   ├── tsconfig.build.json
│   ├── .env                   # Environment config (PORT, DATABASE_URL, JWT_SECRET)
│   └── package.json
│
├── docs/                      # Tài liệu hệ thống
│   └── architecture.md        # Kiến trúc tổng thể & mô hình thực thể
│
├── .gitignore
├── package.json               # Monorepo root script orchestrator
└── README.md
```

---

## 2. Công Nghệ & Điểm Nhấn Kiến Trúc

### Frontend:
- **Framework**: Next.js 16.3.5, React 19.2.4, TypeScript.
- **Styling**: Tailwind CSS v4 với hệ màu Nhật Bản Wabi-Sabi:
  - Background: `#F6F2E9` (Giấy Washi)
  - Primary: `#B99B62` (Vàng kim cát)
  - Secondary: `#D8C7A8` (Be nhạt)
  - Text: `#34383D` (Mực sumi-e)
  - Supporting: `#E2E3E4` (Viền ngọc trai)
- **Typography**: `Be Vietnam Pro` (tiếng Việt), `Zen Maru Gothic` (tiếng Nhật hiện đại), `Zen Old Mincho` (Kanji thư pháp).

### Backend:
- **Framework**: NestJS ( kiến trúc Controller - Service - Module phân tầng).
- **Database & ORM**: PostgreSQL kết hợp Prisma ORM.
- **REST API & CORS**: Cấu hình toàn bộ API dưới tiền tố `/api/*` và mở CORS cho `http://localhost:3000`.
- **Validation**: Tích hợp `class-validator` & `class-transformer` tự động chuẩn hóa DTO đầu vào.

---

## 3. Hướng Dẫn Vận Hành (Development Scripts)

Từ thư mục gốc, bạn có thể thực hiện mọi tác vụ một cách tập trung:

### 3.1. Chạy Ứng Dụng
- **Chạy Frontend**:
  ```bash
  npm run dev:frontend
  ```
  Truy cập: `http://localhost:3000`

- **Chạy Backend**:
  ```bash
  npm run dev:backend
  ```
  API endpoint: `http://localhost:4000/api/health`

### 3.2. Kiểm Tra Lỗi & Biên Dịch (Build & Typecheck)
- **Kiểm tra TypeScript toàn bộ hệ thống**:
  ```bash
  npm run typecheck
  ```
- **Biên dịch cả Frontend và Backend**:
  ```bash
  npm run build
  ```

### 3.3. Thao Tác Với Prisma Database
- **Sinh lại Prisma Client**:
  ```bash
  npm run prisma:generate
  ```
- **Mở giao diện quản trị dữ liệu Prisma Studio**:
  ```bash
  npm run prisma:studio
  ```
"# tiengnhat" 
