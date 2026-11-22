# Validation report — adaptive-video-editor

Ngày: 2026-10-23. Skill tạo bằng hướng dẫn skill-creator; cài tại `C:/Users/Computer/.codex/skills/adaptive-video-editor`.

## Đã tạo

- `SKILL.md` có YAML `name`/`description`, workflow ngắn gọn và progressive disclosure; `agents/openai.yaml` có tên hiển thị, prompt `$adaptive-video-editor` và implicit invocation enabled.

- Registry 20 style ([style-registry.md](style-registry.md)) trích xuất từ nội dung thật (`SKILL.md`, `template.html`, `render.py`, `preview.jpg`), đầy đủ 12 trường thông tin yêu cầu, dependencies/rendering và limitations; snapshot hashes 80 file trong [skill-scan.json](skill-scan.json). Template của cả 20 bản cài khớp template trong `E:/claude-motion-styles-20`. Không sửa/ghi đè 20 skill gốc.

- Style selection ([style-selection.md](style-selection.md)) với weights 30/20/20/15/10/5, compatibility matrix 20×20 ([style-compatibility.md](style-compatibility.md) & [compatibility.json](compatibility.json)), asset-source registry đủ 20 nhóm + IconScout ([asset-sources.md](asset-sources.md)), licensing/provenance/cache ([asset-licensing.md](asset-licensing.md)), editing workflow 10 pha ([editing-workflow.md](editing-workflow.md)), motion guidelines ([motion-guidelines.md](motion-guidelines.md)), sound design ([sound-design.md](sound-design.md)), technical pipeline ([technical-pipeline.md](technical-pipeline.md)), quality control ([quality-control.md](quality-control.md)), và project templates ([project-templates.md](project-templates.md)).

- 5 helper scripts trong `scripts/`: `scan_skills.py`, `select_styles.py`, `asset_inventory.py`, `validate_project.py`, `render_preview.py`. Chúng dùng Python standard library; preview/probe/decode dùng FFmpeg/FFprobe. Không thêm connector hoặc renderer giả.

- Thư viện `E:/ASSET_LIBRARY` có đủ 14 category (`TEXTURES`, `PHOTOS`, `FOOTAGE`, `ICONS`, `VECTOR`, `UI_ELEMENTS`, `THREE_D`, `PARTICLES`, `OVERLAYS`, `FONTS`, `SFX`, `MUSIC`, `TRANSITIONS`, `ANIMATION_PRESETS`) và `asset-index.json`. Hiện 0 asset: cấu trúc/cache sẵn dùng, chưa phải thư viện stock được tuyển đầy. Không copy asset thương mại vào gói skill.

## Kết quả kiểm tra

- **45 PASS, 0 FAIL** trong [test-results.json](validation/test-results.json). Báo cáo này không biến technical PASS thành chứng nhận chất lượng nghệ thuật.

- `quick_validate.py`: “Skill is valid!”. Local Markdown links resolve; matrix 20×20 symmetric; scan đủ 20 mục / 80 file, không thiếu hoặc đổi nguồn.

- Đã chạy CLI/help của 5 helper; negative cases kiểm NaN rating, thiếu evidence, register không overwrite, fingerprint lỗi thời, asset đổi nội dung, metadata thiếu, trùng checksum, license commercial chưa xác minh, thiếu editable project, timeline gap, voice bị trim/retime và completion thiếu review.

- Đã chạy thực tế workflow render đơn giản: render 30 frames (1.0s @ 30fps, 540×960) từ `motion-kinetic-type/template.html` bằng Playwright + Chromium (`ms-playwright/chromium-1208`) + FFmpeg kèm WAV audio, trích 3 stills + sample clip bằng `render_preview.py`, và chạy `validate_project.py --probe --decode` đạt PASS.

- File Adobe có sẵn `E:/test/AI_V03_EDITABLE_17s.mp4` được ffprobe và decode toàn bộ: 1080×1920, fps=30/1, 517 frames, duration=17.233333s, codec=h264 + aac; full decode không lỗi.

- Preview 20 style đã đối chiếu với code thực tế. Một số nhãn “3D”, “alpha”, “seamless” không phản ánh đầy đủ implementation; registry đã chỉ rõ fake-volume Canvas, charset split-flap (chỉ `A-Z 0-9` và khoảng trắng, cần mở rộng khi dùng tiếng Việt có dấu) và các alpha/timing/loop edge cases.

## Ba bài thử chọn style

Đầu vào là đánh giá biên tập sáu trục đối chiếu brief với registry; engine chỉ tính và xếp hạng. Không có `if topic -> style` hoặc expected winner ID trong code. Bài thử có feasibility exclusion và đảo emotion để kiểm độ nhạy; không phải thử nghiệm độc lập về khả năng hiểu video của model. Raw input/ranking ở [validation/cases](validation/cases).

### TEST 1 — `ai-talking-head` ("AI có thay thế con người?")

- **Top 3:** `motion-halftone` (87.0), `motion-glassmorphism` (77.5), `motion-kinetic-type` (72.0).
- **Lý do & kiểm chứng câu chuyện:** Primary hỗ trợ người nói và trải nghiệm con người; công cụ tech (`motion-glassmorphism`) chỉ vào beat nói về khả năng xử lý của AI; `motion-kinetic-type` chỉ làm accent chốt câu hỏi/kết luận. Ảnh ký ức giữ cảm xúc và khoảng lặng, không đặt UI lên mặt nhân vật.
- **Fallback khi loại ứng viên đầu:** `motion-glassmorphism`.
- **Edit direction theo beat:**
  - `hook/question`: người nói + câu hỏi ngắn, mô tả tác vụ AI bằng object có hành động (motion density: `moderate`).
  - `human experience`: ảnh ký ức và khoảng lặng; không giải thích cảm xúc bằng dashboard (motion density: `low`).
  - `payoff`: con người chọn mục tiêu và chủ động sắp kết quả (motion density: `moderate`).

### TEST 2 — `gaming-mouse-review` ("Review chuột gaming.")

- **Top 3:** `motion-neo-brutalism` (87.0), `motion-kinetic-type` (82.5), `motion-isometric` (80.5).
- **Lý do & kiểm chứng câu chuyện:** Primary (`motion-neo-brutalism`) giữ hero footage và feature callouts rõ nét, năng lượng nhanh nhưng dễ đọc. `motion-blueprint` / `motion-isometric` có lý do cho cấu tạo/so sánh; `motion-pixel-art` không tự thắng chỉ vì từ khóa "gaming". Điểm asset thấp của `motion-wireframe-3d` phản ánh chưa có model 3D chuột đúng thực tế.
- **Fallback khi loại ứng viên đầu:** `motion-kinetic-type`.
- **Edit direction theo beat:**
  - `product hero`: ảnh/footage chuột thật + đường silhouette, một feature có bằng chứng (motion density: `moderate`).
  - `grip/click`: tay và nút bấm thật, callout tracking theo sản phẩm (motion density: `moderate`).
  - `verdict`: so sánh điểm mạnh/yếu đã nói, một câu kết có hold (motion density: `low`).

### TEST 3 — `vietnamese-culture-documentary` ("Một câu chuyện văn hóa Việt Nam.")

- **Top 3:** `motion-halftone` (89.5), `motion-gradient-mesh` (65.0), `motion-kinetic-type` (62.5).
- **Lý do & kiểm chứng câu chuyện:** Ảnh/footage người thợ thật dẫn chuyện, chất liệu giấy/in (`motion-halftone` chuyển thể nhẹ nhàng sang native Adobe) hợp ký ức nhưng không biến thành collage giật. `motion-retro-vhs` (80s synthwave neon grid) bị chấm thấp vì sai ngữ cảnh văn hóa Việt Nam dù cùng nhãn nostalgia.
- **Fallback khi loại ứng viên đầu:** `motion-gradient-mesh`.
- **Edit direction theo beat:**
  - `place/person`: footage thợ và không gian có xuất xứ, caption địa điểm đã kiểm dấu tiếng Việt (motion density: `low`).
  - `process`: cận tay và nguyên liệu, sơ đồ chỉ khi giải thích cần thiết (motion density: `low`).
  - `passing knowledge`: tương tác giữa thế hệ, giữ âm môi trường và khoảng nghỉ (motion density: `low`).

## Công cụ và giới hạn

- Premiere Pro MCP hiện kết nối (`wsPort: 8097`, đọc được thông tin project `test-ai-editor.prproj` qua `get_project_info`). Trong lượt tạo và xác minh skill này, chỉ kiểm tra read-only để bảo toàn project đang mở của người dùng.
- Playwright trên Python 3.11 mặc định tìm `chromium_headless_shell-1248`, trong khi máy đã có `ms-playwright/chromium-1208/chrome-win64/chrome.exe` và Google Chrome hệ thống; truyền `executable_path` giúp render HTML template hoạt động ngay không cần tải lại browser.
- Native AE smoke: chưa tự động hóa end-to-end 20 style sang `.aep`; các template gốc trong 20 skill là HTML Canvas2D + JS, không phải project After Effects native. Khi brief yêu cầu Premiere/AE chỉnh sửa được, phải thiết kế/dựng layer native và giữ file `.prproj`/`.aep`.
- Engine không tự nghe voice, transcribe, tìm web hoặc điều khiển Adobe thay cho agent. Agent phải dùng công cụ thực tế, kiểm chứng đầu ra và giữ đúng cấu trúc chỉnh sửa được theo brief.

## Cách dùng

Gọi trực tiếp: `$adaptive-video-editor` kèm file/folder, mục tiêu, format và công cụ. Ví dụ:
> “Dùng `$adaptive-video-editor` dựng voice trong `E:/test` bằng Premiere + AE; tự chọn style theo nội dung, giữ nguyên voice và lưu project tại đây.”

Các helper chạy từ folder skill với Python (`C:/Users/Computer/AppData/Local/Programs/Python/Python311/python.exe`):
- `scripts/scan_skills.py --check references/skill-scan.json`
- `scripts/select_styles.py candidates.json --out ranking.json`
- `scripts/asset_inventory.py scan E:/ASSET_LIBRARY --out E:/ASSET_LIBRARY/asset-index.json`
- `scripts/validate_project.py project-manifest.json --probe --decode`
- `scripts/render_preview.py rendered.mp4 --out-dir previews/new-check`

Tái chạy toàn bộ suite kiểm tra:
```powershell
$env:PYTHONUTF8="1"
& "C:\Users\Computer\AppData\Local\Programs\Python\Python311\python.exe" "C:\Users\Computer\.codex\skills\adaptive-video-editor\references\validation\run_checks.py"
```
