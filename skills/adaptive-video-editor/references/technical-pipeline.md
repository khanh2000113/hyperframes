# Technical pipeline

## Quyết định theo tool thực tế

Discover connector/tool đúng chức năng trước. Kiểm lệnh read-only để biết connection có hoạt động; có tool trong danh sách không chứng minh kết nối được. Nếu lỗi transport/timeout, kiểm app/file/log trước retry, tránh import/queue/render trùng. Không restart app/server hay ghi đè project để chữa MCP khi chưa có căn cứ. Đọc skill computer-use trước khi điều khiển UI.

## Phân tích Voice tự động (Voice-to-Style Pipeline)

Khi người dùng chỉ cung cấp 1 file voice (`.mp3`, `.wav`, `.m4a`...):
1. **Đo thời lượng & thông số:** Chạy `ffprobe` lấy chính xác `duration`, `sample_rate`, `channels`.
2. **Nghe & Transcribe có timestamps:** Sử dụng `faster_whisper` trên Python 3.11 (`C:/Users/Computer/AppData/Local/Programs/Python/Python311/python.exe`) với `word_timestamps=True` (hoặc công cụ đọc audio trực tiếp) để trích xuất toàn bộ lời thoại tiếng Việt/tiếng Anh kèm mốc thời gian từng câu/từ và khoảng nghỉ.
3. **Phân tích nhịp & cảm xúc giọng đọc:** Dựa trên tốc độ từ/giây (WPM), khoảng lặng, năng lượng giọng đọc và nội dung ngữ nghĩa từng đoạn để chia beat và chấm điểm chọn Primary / Supporting / Accent Style tự động.

## Toàn quyền sử dụng Effects & Plugins trên Premiere Pro và After Effects

Người dùng đã cấp toàn quyền sử dụng tất cả hiệu ứng, preset và plugin cài sẵn trên máy miễn phục vụ đúng phong cách thiết kế:
- **MediaCore Plugins (dùng chung Premiere Pro & After Effects):**
  - **Film Impact Full Suite:**
    - *Animation:* `Impact-3D-Block`, `Impact-3D-Flip`, `Impact-C-Push`, `Impact-Fold`, `Impact-Pop`, `Impact-Pull`, `Impact-Spin`, `Impact-Spring`, `Impact-Typewriter`
    - *Distortions:* `Impact-Earthquake`, `Impact-Flicker`, `Impact-Glass`, `Impact-Glitch`, `Impact-Grunge`, `Impact-Kaleido`, `Impact-Liquid-Distortion`, `Impact-TV-Power`, `Impact-VHS-Damage`
    - *Lights & Blurs FX:* `Impact-Bokeh-Blur-FX`, `Impact-Compound-Blur-FX`, `Impact-Echo-Glow-FX`, `Impact-Edge-Glow-FX`, `Impact-Focus-Blur-FX`, `Impact-Glint-FX`, `Impact-Light-Leaks-FX`, `Impact-RGB-Split-FX`, `Impact-Volumetric-Rays-FX`, `Impact-Wonder-Glow-FX`
    - *Motion FX & Tools:* `Impact-Camera-Shake-FX`, `Impact-Grow-FX`, `Impact-Move-FX`, `Impact-Rotate-FX`, `Impact-Shrink-FX`, `Impact-Spin-FX`, `Impact-Wiggle-FX`, `Impact-Motion-Camera`, `Impact-Motion-Tween`, `Impact-Shape-Flow`, `Impact-Text-Animator`
    - *Transformers:* `Impact-3D-Blinds`, `Impact-3D-Roll`, `Impact-3D-Spin`, `Impact-Film-Roll`, `Impact-Mirror`, `Impact-Page-Peel`, `Impact-Panel-Wipe`, `Impact-Plateau-Wipe`, `Impact-Slice`, `Impact-Split`, `Impact-Stretch-Wipe`, `Impact-Wave`
  - **Mister Horse Premiere Composer** (`PremiereComposer`)
  - **Digital Anarchy Flicker Free 3.0.2**
- **After Effects Native & Third-Party Effects:**
  - `Volna.aex` (`E:/TaiNguyen/volna`), **Cineware by Maxon**, cùng toàn bộ bộ hiệu ứng native AE 2025 (`CC Particle World`, `Fractal Noise`, `Turbulent Displace`, `Roughen Edges`, `Glow`, `VR Glow`, `VR Chromatic Aberration`, `VR Digital Glitch`, `Displacement Map`, `RepeTile`, `Vegas`, `Write-on`, `Bezier Warp`, `Mesh Warp`, ` Venetian Blinds`, `Grid`, `Colorama`, `Posterize Time`, `Lumetri Color`, v.v.).
  - Gói cài đặt/preset trong `E:/TaiNguyen` (`AE Juice`, `Motion Bro`, `Atom`, `Finzar`, `Shake It Up V2`, `100+ Premiere Presets`, `20 LUT phim điện ảnh`).

## Quy tắc Native Adobe vs HTML

Native Adobe: Premiere cho sequence/cuts/audio; AE cho text/shapes/masks/3D/camera. Có thể dùng JSX/BridgeTalk hoặc Premiere MCP (`wsPort: 8097`) khi phiên bản thực tế hỗ trợ và đã probe. Xuất từ app được xác minh; nếu Premiere export lỗi nhưng AE export được, nêu đúng app export và giới hạn khi bàn giao.

HTML mode chỉ khi người dùng cho phép: reuse template nguồn bằng bản copy, local fonts, deterministic `renderFrame(t)`, render intermediate, check codec/alpha.

## Các lỗi vận hành đã thấy trên máy này

- CLI `AfterFX.exe -r script.jsx` trả về trước khi script/render xong: dựa vào stage log, queue status và file hoàn tất, không dựa exit code launcher.
- AE property đã có keyframes: cập nhật `keyValue`/key time; `.setValue` tĩnh trên animated property có thể lỗi. Ghi `try/catch` + stage để tránh silent partial build.
- Model import có thể chưa sẵn sàng ở frame save đầu tiên; chờ load thực bằng state/log và kiểm snapshot sau, không coi ảnh trắng đầu là model hỏng.
- Render queue phải kiểm item tồn tại/status trước thêm; render fingerprint và output filename theo scene/version. Không tự xóa queue của project người dùng.
- Template renderer gốc có alpha edge cases và `-shortest` audio; registry đã ghi. Probe opacity/alpha bằng test ở đúng style trước production.
- Windows interchange paths: thử import một file trước; URL `file://localhost/E:/...` đã dùng được, không quy kết mọi `file:///` đều lỗi. Escape path bằng công cụ URL, giữ spaces/unicode.

## Incremental render

Manifest mỗi scene ghi `start/end frame`, `source mapping`, `asset IDs/hashes`, `font hashes`, `code/template hash`, `renderer/app version`, `settings` và `render hash`. Đổi input nào thì invalidate scene dùng input đó; music/mix đổi có thể chỉ cần final mux/export theo pipeline được phép. Không reuse cache chỉ vì tên file giống. Render source/intermediate ra version mới, giữ bản tốt cho đến khi QC xong.

## Verify capabilities trên từng phiên

Xem [render-capabilities.md](render-capabilities.md) như snapshot, không bảo đảm vĩnh viễn.
