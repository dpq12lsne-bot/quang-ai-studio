# QUANG AI STUDIO — bản giao diện thử nghiệm

## Chạy thử
- Mở `index.html` bằng trình duyệt.
- Nhập ý tưởng và bấm **Tạo kịch bản & phân cảnh**.

## Đưa lên mạng miễn phí
1. Tạo tài khoản GitHub và repository mới.
2. Tải `index.html` lên repository.
3. Đăng nhập Vercel, chọn **Add New → Project**, kết nối repository.
4. Deploy. Với trang tĩnh này, cấu hình mặc định là đủ.

## Giới hạn quan trọng
Đây là prototype giao diện chạy ở trình duyệt. Nút tạo hiện sinh dàn ý/phân cảnh mẫu bằng JavaScript, KHÔNG gọi mô hình AI và KHÔNG tạo video thật. Đăng nhập cũng chỉ là giao diện chờ, chưa lưu tài khoản. Không dùng làm hệ thống sản xuất hoặc thu tiền.

Để có sản phẩm thật cần backend, xác thực an toàn, cơ sở dữ liệu, lưu trữ video và API/mô hình tạo ảnh-video. Dịch vụ tạo video thường không miễn phí hoàn toàn; cần kiểm tra hạn mức/giá trước khi bật để tránh phát sinh phí. Không đặt API key trong HTML hoặc mã frontend.
