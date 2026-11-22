# Project templates và schema

Starter có thể copy: [project-manifest.json](../assets/project-templates/project-manifest.json), [creative-direction.md](../assets/project-templates/creative-direction.md), [edit-plan.csv](../assets/project-templates/edit-plan.csv). Đây là tài liệu trống để điền, không giả thành project dựng xong. JSON preset [direction.json](../assets/design-presets/direction.json) là schema các design tokens cần chọn theo brief, không palette ép mọi video. [attribution.csv](../assets/reusable-components/attribution.csv) là bảng credit dùng lại.

## Bố trí dự án

`sources/` input giữ nguyên; `assets/` tài nguyên dự án; `project/` .aep/.prproj; `renders/` intermediate; `previews/` samples; `exports/` final; `work/` logs/scripts/cache. Tôn trọng folder người dùng yêu cầu, không tự move source. Không cần tạo folder rỗng nếu dự án nhỏ không dùng.

## Manifest JSON v1

Path tương đối tính từ folder manifest; absolute cũng hỗ trợ. `fps` là rational string ví dụ "30000/1001". `duration_frames` là số frame nguyên. `scenes` phủ liên tục [0,duration_frames) và có id/start_frame/end_frame. `assets`: id/path/used/license_status/allowed_usage/attribution_requirement/attribution_text/license_evidence/license_verification_date. Chỉ `used:true` mới cần rights gate thương mại. Metadata đầy đủ của asset dùng sidecar mô tả trong asset-licensing.

`sources`: id/path/duration_seconds/preserve_full và `segments` gồm source_in/source_out/timeline_start/timeline_end (giây). Khi preserve_full=true, source và timeline liên tục tốc độ1:1 từ 0 đến duration thật, output >= endpoint (tolerance tối đa1ms), không chỉ tổng thời lượng bằng nhau. Đo duration thật bằng probe khi tạo manifest; validator không thay source alignment hoặc audition.

`deliverables`: path/kind (video, premiere, after-effects)/required. `required_project_kinds` khai báo deliverable native bắt buộc, để validator không PASS chỉ vì bỏ .aep khỏi danh sách. `offline_assets`, `missing_fonts` là kết quả audit app, không được tự set [] khi chưa kiểm. `reviews`: object mỗi mục storytelling/visual/motion/typography/audio/native_projects có status và evidence. Chưa kiểm để NOT_TESTED; validator hoàn thành yêu cầu đủ PASS nếu dùng `--completion`.

Video final dùng `final_video`, expected dimensions/fps/duration_frames và `audio_required`. `--probe` đối chiếu actual; `--decode` decode và kéo theo probe. `--completion` bắt buộc probe+decode cùng reviews PASS và native deliverables; không chạy flag đó chỉ để kiểm skeleton.
