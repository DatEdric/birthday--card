# Thiệp sinh nhật — littlejoy

Thiệp tương tác viết bằng JavaScript và Three.js, thiết kế ưu tiên màn hình điện thoại. Cảnh 3D có bánh kem, nến nhấp nháy, hai cụm bóng bay buộc dây và ba hộp quà tương tác; chạm từng món quà để đọc lời chúc riêng về thành công, sức khỏe hoặc tình yêu. Thiệp dành cho Lý Đăng Khoa vào ngày 17/12/2026; popup hiển thị lời chúc tiếng Anh gõ từng ký tự, con trỏ nhấp nháy và nút đọc lại.

## Chạy trên máy

```bash
npm install
npm run dev
```

## Xuất bản lên GitHub Pages

Workflow tại `.github/workflows/deploy.yml` tự build và deploy khi push lên nhánh `main`. Trong GitHub, đặt **Settings → Pages → Build and deployment → Source** thành **GitHub Actions**.

Sau khi trang được xuất bản, tạo QR trỏ tới URL live:

```bash
npm run qr -- https://username.github.io/birthday-card/
```

Ảnh QR được lưu ở `public/birthday-card-qr.png`.
