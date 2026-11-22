# Render capabilities — snapshot 2026-10-23

Đây là bằng chứng có phạm vi, không bảo đảm cho phiên mới. Re-probe capability trước khi production; không giả tool được nối vì đã cài app.

| Capability | Trạng thái và bằng chứng |
|---|---|
| Python 3.11 | Đã chạy các helper mới bằng Python 3.11 cài trên máy (`C:/Users/Computer/AppData/Local/Programs/Python/Python311/python.exe`); helpers dùng standard library |
| FFmpeg / FFprobe | FFmpeg 8.1.1 / FFprobe 8.1.1 trên PATH; đã chạy probe + full decode video render thử nghiệm và file Adobe `E:/test/AI_V03_EDITABLE_17s.mp4`, trích stills + sample clip |
| 20 motion sources | Đã đọc SKILL.md, template/style code, renderer chung và xem preview 20 style; scan/hash 80 file; tất cả renderer cùng hash |
| Canvas HTML renderer | Đã chạy thực tế workflow render 30 frames (540×960 @ 30fps) từ `motion-kinetic-type/template.html` qua Playwright + Chromium (`ms-playwright/chromium-1208/chrome-win64/chrome.exe`) + FFmpeg mux audio WAV. Lưu ý: Playwright package mặc định tìm `chromium_headless_shell-1248`, nên khi gọi script copy cần truyền `executable_path` trỏ tới `chromium-1208` hoặc Chrome hệ thống nếu chưa tải bản 1248 |
| Playwright / Pillow / PyYAML | Import discovery có trên Python 3.11; không phải dependency runtime bắt buộc của 5 helper mới |
| Premiere MCP | Đã kiểm read-only `get_connection_status` (`{"connected":true,"wsPort":8097}`) và `get_project_info` (project đang mở `E:\test anti\test-ai-editor\test-ai-editor.prproj`, 4 sequences, 5 items). Không tự sửa/render project đang mở của người dùng khi chỉ kiểm tra skill |
| Adobe apps | After Effects 2025 và Premiere 2026 executable tồn tại; tồn tại không đồng nghĩa có session automation hoạt động không lỗi cho mọi tác vụ |
| AE native smoke | Xem mục native smoke trong [validation-report.md](validation-report.md) để biết kết quả thực tế; không suy diễn việc tạo skill thành renderer tự động 20 style |
| ASR/audio audition | Dự án thật phải dùng công cụ nghe/transcribe/alignment khả dụng; timestamp fixtures không phải phân tích voice mới |
| Asset providers | Đã đọc trang license chính thức IconScout/PolyHaven; registry các nguồn khác là discovery list, chưa kiểm từng asset/truy cập/entitlement |

Đường dẫn Python trên máy: `C:/Users/Computer/AppData/Local/Programs/Python/Python311/python.exe`. Nếu chuyển máy, dùng interpreter hiện có và kiểm `ffmpeg`, `ffprobe` trên PATH. Không tự cài browser/package, đăng nhập, mua gói hoặc thay cấu hình Adobe chỉ để biến trạng thái NOT_TESTED thành PASS.
