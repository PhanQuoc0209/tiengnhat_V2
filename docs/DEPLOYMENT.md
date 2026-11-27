# HƯỚNG DẪN TRIỂN KHAI HỆ THỐNG (DEPLOYMENT GUIDE)
**Dự án:** Sensei Nihongo — Nền tảng học tiếng Nhật Thầy Hậu Huỳnh  
**Phiên bản:** 1.0.0 Production  
**Kiến trúc:** Monorepo (Next.js 16 + React 19 Frontend, NestJS Backend, PostgreSQL, Prisma ORM, Nginx)

---

## 1. Yêu cầu hệ thống (Server Requirements)

* **Hệ điều hành:** Ubuntu 22.04 LTS / Debian 12 / Windows Server 2022
* **CPU:** Tối thiểu 2 Cores (Khuyến nghị 4 Cores)
* **RAM:** Tối thiểu 4 GB (Khuyến nghị 8 GB)
* **Dung lượng đĩa (SSD):** Tối thiểu 40 GB NVMe SSD
* **Cổng mở (Firewall Ports):** `80` (HTTP), `443` (HTTPS), `22` (SSH)

---

## 2. Triển khai bằng Docker Compose (Khuyến nghị nhất)

Hệ thống đã được đóng gói toàn diện với 4 dịch vụ thông qua `docker-compose.yml`:
1. `postgres`: Cơ sở dữ liệu PostgreSQL 16 Alpine với volume lưu trữ độc lập.
2. `backend`: Ứng dụng NestJS API tối ưu đa luồng.
3. `frontend`: Ứng dụng Next.js 16 pre-rendered SSG + SSR.
4. `nginx`: Reverse proxy điều hướng `/api` và web chính kèm hỗ trợ nén Gzip & SSL.

### Bước 1: Clone mã nguồn lên máy chủ
```bash
git clone https://github.com/your-org/tiengnhat.git /opt/tiengnhat
cd /opt/tiengnhat
```

### Bước 2: Thiết lập biến môi trường
Sao chép tệp mẫu và cập nhật các mật khẩu bảo mật:
```bash
cp .env.production.example .env
nano .env
```
Các tham số quan trọng cần thay đổi:
* `DB_PASSWORD`: Mật khẩu bảo mật cho cơ sở dữ liệu PostgreSQL.
* `JWT_SECRET`: Chuỗi khóa ký JWT (tạo ngẫu nhiên bằng `openssl rand -base64 32`).
* `FRONTEND_URL`: Tên miền chính thức của website (ví dụ: `https://tiengnhathauhuynh.vn`).

### Bước 3: Khởi chạy toàn bộ hệ thống
```bash
# Build và chạy ngầm các container
docker compose up -d --build

# Kiểm tra trạng thái các dịch vụ đang chạy
docker compose ps
```

### Bước 4: Chạy Migration và Seed dữ liệu ban đầu
```bash
# Thực thi Prisma migrate và seed tài khoản Admin Thầy Hậu Huỳnh
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npm run prisma:seed
```

---

## 3. Cấu hình Chứng chỉ SSL miễn phí (Let's Encrypt Certbot)

Để kích hoạt HTTPS bảo mật:
```bash
# Cài đặt Certbot trên máy chủ
sudo apt-get update
sudo apt-get install -y certbot

# Lấy chứng chỉ SSL cho tên miền
sudo certbot certonly --standalone -d tiengnhathauhuynh.vn -d www.tiengnhathauhuynh.vn

# Tự động gia hạn chứng chỉ mỗi 3 tháng
sudo crontab -e
# Thêm dòng sau vào crontab:
# 0 3 1 * * certbot renew --quiet && docker compose restart nginx
```

---

## 4. Triển khai thủ công bằng PM2 & Node.js (Cách 2)

Nếu không sử dụng Docker:

### Bước 1: Cài đặt Node.js 20 & PM2
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs postgresql postgresql-contrib
sudo npm install -g pm2
```

### Bước 2: Cài đặt Dependencies & Build
```bash
cd /opt/tiengnhat
npm install

# Tạo Prisma Client và build cả 2 dự án
npx prisma generate --schema=backend/prisma/schema.prisma
npm --workspace=backend run build
npm --workspace=frontend run build
```

### Bước 3: Khởi chạy bằng PM2
```bash
# Khởi chạy Backend
pm2 start backend/dist/src/main.js --name "sensei-backend" --env NODE_ENV=production

# Khởi chạy Frontend
pm2 start "npm run start --prefix frontend" --name "sensei-frontend"

# Lưu cấu hình tự động bật lại khi server restart
pm2 save
pm2 startup
```

---

## 5. Quy trình Sao lưu & Phục hồi Cơ sở dữ liệu (Database Backup)

### Tự động sao lưu hàng ngày qua Cron Job:
Hệ thống đã có sẵn kịch bản `scripts/backup-db.sh`. Kích hoạt chạy lúc 2:00 sáng mỗi ngày:
```bash
chmod +x /opt/tiengnhat/scripts/backup-db.sh

sudo crontab -e
# Thêm dòng sau:
0 2 * * * /opt/tiengnhat/scripts/backup-db.sh >> /var/log/tiengnhat_backup.log 2>&1
```

### Phục hồi cơ sở dữ liệu từ bản sao lưu (Restore):
```bash
# Giải nén và import lại dữ liệu
gunzip -c /var/backups/sensei_nihongo/tiengnhat_backup_YYYYMMDD_HHMMSS.sql.gz | docker exec -i tiengnhat_postgres psql -U postgres -d tiengnhat_db
```

---

## 6. Kiểm tra & Giám sát Hệ thống (Health Check)

* **Kiểm tra API Backend:** `curl -I http://localhost:4000/api/overview` (hoặc `/api/learning/vocabulary`)
* **Kiểm tra Frontend:** `curl -I http://localhost:3000`
* **Xem nhật ký log thời gian thực:**
  ```bash
  docker compose logs -f backend
  docker compose logs -f frontend
  ```
