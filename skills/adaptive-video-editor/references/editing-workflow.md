# Editing workflow

## 1. Input analysis

Inventory script/voice/footage/images/music/SFX/brand/references/project đã có. Probe duration, streams, fps (kể cả VFR), resolution, aspect, audio channels và sample rate. Transcribe bằng công cụ khả dụng, review tiếng Việt/tên riêng; timestamp phải có provenance (ASR/alignment/manual measured). Khi chỉ có script, timing là dự kiến đến khi đo voice. Chọn thông điệp, nhân vật, audience, nhịp và feasibility.

## 2. Creative direction

Ghi style ratings và direction: primary/support/accent cùng vai trò, palette, font hierarchy/glyphs, layout/safe area, motion/transition/sound language, asset quality reference và tool constraints. Không yêu cầu người dùng duyệt lại nếu đã cho tự quyết. Với thay đổi chưa rõ, tiếp tục phần độc lập và hỏi đúng điểm thiếu.

## 3. Edit plan theo voice

| Timecode / frame span | Voice / beat | Visual concept | Style/role | Asset / status | Animation / interaction | SFX / silence |
|---|---|---|---|---|---|---|

Một dòng là một beat có nghĩa, không ép một câu = một card. Thêm source in/out và timeline start/end nếu có cut. Nội dung không được cắt: mapping liên tục 1:1, duration timeline >= nguồn đến cuối sample; frame rounding chỉ thêm phần lẻ, không mất vài giây cuối.

## 4. Asset discovery

Đánh dấu available, reusable, missing, license pending, procedural/generative. Mỗi scene ghi required meaning + format + size + editability trước tìm. Tìm index/checksum/URL trước tải. Xem ứng viên và chọn cùng lighting/perspective/material; không chốt từ tên file.

## 5. Design

Làm đại diện opening, cảnh khó và payoff. Dùng chung palette/type/grid; hỗ trợ dấu Việt, chữ không tràn và không che mặt/sản phẩm. Asset đẹp nhưng sai câu chuyện phải thay. Giữ khoảng nghỉ có hình ảnh có nghĩa; “giữ nhịp” không có nghĩa để đầu video trống.

## 6. Motion

Đọc skill được chọn; reuse nếu đúng tool/scope → sửa animation có sẵn → procedural → native AE khi yêu cầu. Khi Adobe là yêu cầu, native AE có ưu tiên ngay từ đầu, không render HTML rồi tự gọi native. Mỗi chuyển động có lý do; ghi entrance, action/transformation, exit/continuity khi phù hợp.

## 7. Assembly

Premiere giữ sequence/cuts/audio/cue; AE giữ layers/keyframes/camera/models. Lưu version mới và media paths rõ ràng. Render scene riêng, giữ source AE; intermediate flattened thì ghi rõ nơi chỉnh motion. Giữ voice/music/SFX tách track và không embed hết audio vào mỗi scene. Với pipeline khác được cho phép, vẫn bàn giao đúng editable format đã hứa.

## 8–10. Sound, preview, QC

Sound direction phục vụ beat và voice. Preview real-time đoạn đại diện, entrance/hold/exit và scene boundary; still không chứng minh easing hay lip sync. Sửa có mục tiêu, render lại scene ảnh hưởng, cập nhật sequence rồi full export. Kiểm file cuối bằng technical checks + xem/nghe theo QC. Bàn giao khi pass, ghi rõ check chưa thực hiện; không chỉ báo script đã chạy.
