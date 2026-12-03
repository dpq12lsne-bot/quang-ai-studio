# QUANG AI STUDIO v7.0 — AI FILM PRO

## Có gì mới
- Giữ lõi v6: quản lý diễn viên, cảnh phim, canvas 4K, phát thử, giọng đọc trình duyệt, chụp PNG và xuất WebM.
- OpenAI viết kịch bản; Gemini phát triển prompt storyboard; Claude rà soát thoại và tính nhất quán. Các bước AI bỏ qua an toàn nếu nhà cung cấp chưa cấu hình.
- Kling 4.0 Text-to-Video: gửi cảnh, chọn 720p/1080p/4K và 16:9/9:16; theo dõi tác vụ và phát kết quả khi hoàn tất. Kling tính phí theo tài khoản/độ dài video.
- Xuất dự án JSON, kịch bản TXT và storyboard CSV.
- API key chỉ đọc từ biến môi trường máy chủ, không lưu trong localStorage hoặc HTML.

## Triển khai lên Vercel
1. Tải ZIP và giải nén. Đưa toàn bộ thư mục `quang-ai-studio-v7` lên GitHub.
2. Import repository đó vào Vercel (Framework Preset: Other).
3. Trong Vercel → Project → Settings → Environment Variables, thêm khóa bạn có: `OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `KLING_API_KEY`. Có thể đặt model tùy chọn theo `.env.example`.
4. Redeploy project. Mở domain Vercel và nhấn **Cấu hình AI** để xem trạng thái.
5. Nhập ý tưởng ở Bước 2 và nhấn **Khởi Tạo & Kết Xuất Phim 4K**. Sau khi có phân cảnh, chọn cảnh trong **Tạo video AI từ phân cảnh** rồi gửi Kling.

## Chạy local
- Cài Node.js LTS và Vercel CLI: `npm i -g vercel`
- Trong thư mục project: `vercel dev`
- Tạo file `.env.local` từ `.env.example`, điền khóa API riêng. Không gửi `.env.local` cho người khác và không commit file này.

## Lưu ý quan trọng
- Mở `index.html` bằng cách double-click (`file://`) chỉ chạy phần offline/canvas; API routes không hoạt động. Phải chạy qua Vercel hoặc `vercel dev`.
- Khung canvas 4K của v6 là hoạt họa canvas, không phải footage AI 4K. Video Kling được tạo riêng qua API, có thể tốn credit và thời gian.
- API route này không lưu khóa, không ghi khóa ra log. Nên đặt giới hạn chi phí/usage ở từng nhà cung cấp và không public endpoint cho người lạ nếu chưa có xác thực.
- URL video Kling được nền tảng giữ trong thời hạn giới hạn; tải về và lưu trữ sớm.
