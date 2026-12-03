# QUANG AI STUDIO vF — Multi-AI

Bản vF chuyển dự án từ trang HTML tĩnh sang ứng dụng Vercel có API backend, hỗ trợ phối hợp nhiều nhà cung cấp AI.

## Quy trình Multi-AI

- **Kịch bản:** ưu tiên OpenAI.
- **Storyboard / phân cảnh:** ưu tiên Google Gemini.
- **Prompt hình ảnh và video:** ưu tiên Anthropic Claude.
- **Tự động dự phòng:** nếu nhà cung cấp ưu tiên chưa có API key hoặc gọi lỗi, backend thử các nhà cung cấp khác đã cấu hình.
- Có thể chọn một nhà cung cấp cụ thể cho cả ba công đoạn.

## Cấu trúc

- `index.html` — giao diện frontend.
- `api/generate.js` — Vercel Serverless Function, gọi API nhà cung cấp ở phía máy chủ.
- `vercel.json` — cấu hình function.
- `package.json` — metadata và yêu cầu Node.js 18+.

## Cài đặt trên Vercel

1. Giải nén ZIP.
2. Đưa toàn bộ nội dung bên trong thư mục vào repository GitHub đang liên kết với Vercel. **Không chỉ thay mỗi index.html**; phải giữ thư mục `api/`.
3. Commit và đợi Vercel deploy.
4. Vào **Vercel → Project → Settings → Environment Variables**.
5. Thêm một hoặc nhiều biến sau (tùy nhà cung cấp bạn có tài khoản/API key):

| Variable | Giá trị |
|---|---|
| `OPENAI_API_KEY` | API key OpenAI |
| `GEMINI_API_KEY` | API key Google AI Studio |
| `ANTHROPIC_API_KEY` | API key Anthropic |

Có thể tùy chỉnh model bằng `OPENAI_MODEL`, `GEMINI_MODEL`, `ANTHROPIC_MODEL`. Nếu không đặt, backend dùng các mặc định trong `api/generate.js`.

6. Chọn môi trường Production (và Preview nếu cần), lưu biến môi trường rồi **Redeploy**.
7. Mở website. Khung “Trung tâm AI” sẽ báo nhà cung cấp nào đã cấu hình. Bấm “Bắt đầu quy trình Multi-AI”.

## Bảo mật và chi phí

- **Không** đặt API key trong `index.html`, mã JavaScript phía trình duyệt, GitHub hoặc file `.env` được commit.
- Chỉ lưu API key trong Vercel Environment Variables.
- API AI có thể tính phí theo mức sử dụng; kiểm tra giá và đặt giới hạn ngân sách tại từng nhà cung cấp.
- Endpoint có giới hạn độ dài đầu vào nhưng chưa có đăng nhập, quota theo người dùng hoặc hệ thống chống lạm dụng production. Trước khi mở công khai rộng rãi, cần bổ sung xác thực, rate limit bền vững và giới hạn ngân sách.
- Trạng thái “đã cấu hình” chỉ xác nhận biến môi trường tồn tại, không đảm bảo key còn hạn mức hoặc API hoạt động; lỗi thực tế sẽ hiển thị khi chạy.

## Phạm vi vF

vF tạo nội dung tiền kỳ bằng API thật: kịch bản, storyboard và prompt hình ảnh/video. vF **chưa** gọi dịch vụ tạo ảnh/video, chưa tạo giọng nói thương mại, chưa dựng hoặc xuất MP4. Đây là các tích hợp riêng ở phiên bản sau.

## Chạy local (tùy chọn)

Dùng Vercel CLI với Node.js 18+:

```bash
npm i -g vercel
vercel dev
```

Đặt các biến môi trường trong môi trường local an toàn hoặc file `.env.local` (không commit file này).
