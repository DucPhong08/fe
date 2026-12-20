# Giao diện hệ thống Học Tập

Dự án cung cấp khung giao diện dùng chung cho các màn hình quản lý của hệ thống Học Tập. Bản hiện tại gồm trang tổng quan, danh sách người dùng, thư viện thành phần và trang tùy chỉnh giao diện.

## Chạy trên máy cá nhân

Sử dụng Node.js 22 và npm. Từ thư mục gốc của dự án, chạy lần lượt các lệnh sau.

```bash
npm ci
npm run dev
```

Mở [trang tổng quan](http://localhost:3001). [Trang người dùng](http://localhost:3001/users) gọi API backend thật thông qua BFF proxy (`/api/*`) với phiên đăng nhập dùng cookie `HttpOnly`; các thao tác thêm, sửa và xóa được lưu trực tiếp trên backend.

Chức năng kiểm tra kết nối sử dụng địa chỉ mặc định `http://localhost:3000`. Có thể đặt `NEXT_PUBLIC_API_BASE_URL` khi cần dùng địa chỉ khác.

## Kiểm tra trước khi bàn giao

```bash
npm run typecheck
npm run lint
npm run build
```

Tham khảo các thành phần giao diện mẫu tại [trang thư viện thành phần](http://localhost:3001/components) và token giao diện trong `src/app/globals.css` khi phát triển màn hình mới.
