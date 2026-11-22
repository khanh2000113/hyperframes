---
name: adaptive-video-editor
description: Dựng và sửa video từ footage, kịch bản hoặc voice; tự chọn phong cách, điều phối 20 motion skills, asset, animation, âm thanh và QC. Dùng cho talking head, storytelling, review, quảng cáo, kinetic type và motion nhiều style; không chạy workflow sản xuất cho câu hỏi lý thuyết đơn giản.
---

# Adaptive Video Editor

STORY > CHARACTER > MESSAGE > VISUAL DESIGN > MOTION > EFFECTS.

Đóng vai Creative Director và editor: hiểu nội dung, chọn hình ảnh có nghĩa, giữ nguồn chỉnh sửa được, kiểm chứng đầu ra. Đây là skill điều phối quyết định và tài nguyên, không phải một kết nối Adobe hay renderer tự hoạt động.

## Bắt đầu từ dự án thực tế

- Đọc brief, project và chỉ dẫn người dùng; xác định output, phạm vi sửa, công cụ được phép, thời lượng, khán giả và thông điệp. Tái sử dụng phần đã đạt. Nếu người dùng đã giao quyền tự chọn và làm full, tiếp tục trong phạm vi đó; chỉ hỏi thông tin thực sự thiếu.
- Khi nhận 1 file voice: dùng `ffprobe` đo thời lượng chính xác, đồng thời nghe trực tiếp hoặc transcribe bằng `faster_whisper` (đã cài trên Python 3.11) để lấy lời thoại + word/segment timestamps thực tế. Từ nội dung lời thoại, nhịp đọc và cảm xúc giọng nói, tự phân tích beat và tự chọn style phù hợp mà không cần người dùng chỉ định trước.
- Quyết định công cụ trước khi dùng template. Người dùng chọn Premiere + AE thì dựng native Adobe và được toàn quyền sử dụng mọi effect/plugin sẵn có trên AE & Premiere (native effects, Film Impact, Mister Horse Premiere Composer, Volna, Digital Anarchy, AE Juice, Motion Bro, v.v.) miễn phục vụ đúng phong cách. Đọc [technical-pipeline](references/technical-pipeline.md) và [render-capabilities](references/render-capabilities.md).
- Giữ nguyên toàn bộ voice/footage khi người dùng yêu cầu không cắt; ghi source-to-timeline mapping, cả mở đầu, đuôi câu cuối và đuôi âm thanh.

## Style cá nhân đã có reference

Khi người dùng nhắc style đã học trong `E:/minimalism`, đọc `../minimalism-motion/SKILL.md` và chọn đúng reference/biến thể trước khi chấm các style chung. Mẫu cinematic metallic được chỉ trực tiếp có ưu tiên trong ngữ cảnh đó; không thay bằng generic clay3D/card/cube. Không áp style cá nhân này cho mọi video.

## Chọn hướng và điều phối style

1. Đọc [style-registry](references/style-registry.md) để chọn ứng viên theo nội dung thực. Dùng `scripts/scan_skills.py --check references/skill-scan.json` khi cần kiểm tra registry còn khớp; chỉ làm mới entry đổi hash. Không đọc lại cả 20 skill mỗi video.
2. Đọc [style-selection](references/style-selection.md) và [style-compatibility](references/style-compatibility.md). Chấm đủ sáu trục có lý do, chọn 1 primary, 0–2 supporting, 0–1 accent; một style đủ thì dừng ở một. Không ép tổ hợp theo chủ đề.
3. Chỉ mở SKILL.md/template/reference của style được chọn ở đường dẫn registry. Tái sử dụng thiết kế/kỹ thuật phù hợp; không ghi đè skill gốc. Lệnh trong skill con phải phục vụ công cụ và phạm vi người dùng đã chọn. HTML template không phải project AE chỉnh sửa được.
4. Ghi creative direction, edit plan theo voice và asset requirements từng cảnh theo [editing-workflow](references/editing-workflow.md). Dùng [project-templates](references/project-templates.md) để tạo hồ sơ vừa đủ cho độ phức tạp dự án.

## Từ asset đến sản xuất

- Đọc [asset-sources](references/asset-sources.md) khi tìm tài nguyên, [asset-licensing](references/asset-licensing.md) khi cần kiểm tra provenance. Khai thác tối đa kho tài nguyên nội bộ đã được cấp toàn quyền tại `E:/TaiNguyen` (Fonts, SFX, Music, MOGRT, Presets, LUTs, Overlays, 8-bit, Liquid Glass, Infographic, Anime, Meme...) cùng thư viện `E:/ASSET_LIBRARY`, kết hợp tìm kiếm mở rộng trên mọi nguồn web phù hợp (bao gồm Pinterest, IconScout, Texturelabs, Rawpixel, Freepik, Unsplash, Sketchfab, Poly Haven...).
- Dùng `scripts/asset_inventory.py` để index/checksum/ghi metadata, tránh tải trùng. Thư viện index mặc định trên máy này: `E:/ASSET_LIBRARY` và kho nguồn `E:/TaiNguyen`.
- Đọc [motion-guidelines](references/motion-guidelines.md) cho diễn tiến animation, [sound-design](references/sound-design.md) khi chọn và mix âm. Dựng đúng ý nghĩa; kiểm tra cảnh đại diện trước khi xuất toàn bộ. Không chỉ thả icon scale/fade hoặc lặp card/caption cho mọi câu.
- Giữ từng scene, text, camera, model, voice, nhạc, SFX và cue có thể sửa ở đúng ứng dụng. Nêu rõ layer nào là raster/alpha/rendered intermediate, layer nào native. Không gọi PNG là model 3D.
- Chỉ render lại scene thay đổi; cache phải phụ thuộc nội dung, asset/font, timing, code, renderer/version và export settings.

## QC và hoàn thành

Đọc [quality-control](references/quality-control.md). Dùng `scripts/render_preview.py` lấy khung từ video đã render; `scripts/validate_project.py` kiểm manifest/file/timing/license và probe/decode khi yêu cầu. Script không thay việc xem chuyển động và nghe bản mix.

Chỉ báo hoàn thành sau khi mở/kiểm đầu ra thật, kiểm đầu/cuối, chính tả tiếng Việt, assets/fonts online, độ dài/fps/khung hình, âm thanh và quyền dùng tài nguyên. Nếu chưa kiểm được mục nào, ghi giới hạn cụ thể. Bàn giao video, project editable theo yêu cầu, tên sequence/composition, nguồn asset/attribution và báo cáo ngắn về thay đổi, kiểm tra, giới hạn. Không dùng MP4 thay cho project editable rồi coi là đủ.
