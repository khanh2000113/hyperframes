# Style selection engine

## Phân tích trước khi chấm

Ghi content type (talking head/documentary/storytelling/education/review/technology/gaming/entertainment/commercial/cinematic/corporate/long-form/short-form), audience, message, emotional arc và narrative structure. Xác định problem→solution, question→answer, setup→escalation→payoff, comparison, timeline, demonstration, cause→effect hoặc emotional journey khi phù hợp. Một video có thể chuyển nhịp trong cùng ngôn ngữ thiết kế.

Từ từng beat, xác định cần footage, photo, type, UI, infographic, product graphic, collage, 3D, data hay metaphor. Phân biệt điều được nói, được chứng minh và chỉ minh họa. Không biến minh họa thành bằng chứng.

## Chấm ứng viên

Mỗi trục chấm 0–5, ghi evidence cụ thể từ brief + registry + asset/tool thực tế; 0 trái mục tiêu, 1 yếu, 2 cần sửa lớn, 3 phù hợp có điều kiện, 4 tốt, 5 trực tiếp phục vụ beat. `score = sum(weight × rating/5) × 100`.

| Trục | Weight | Câu hỏi |
|---|---:|---|
| content | 0.30 | Style giải thích đúng hành động/thông điệp nào? |
| emotion | 0.20 | Nhịp/vật liệu phù hợp cảm xúc và văn hóa không? |
| clarity | 0.20 | Subject, tiếng Việt, dữ kiện còn dễ hiểu trên màn hình đích? |
| compatibility | 0.15 | Khớp brand, footage và ngôn ngữ visual đang xét? |
| assets | 0.10 | Đúng asset, đủ chất lượng, quyền dùng và khả năng chỉnh? |
| feasibility | 0.05 | Thực hiện được với tool/thời gian đã xác minh? |

Loại ứng viên vi phạm yêu cầu hoặc không có pipeline khả thi trước khi xếp hạng; điểm cao không vượt hard constraint. Khi cân nhắc primary, compatibility tính theo hệ hình ảnh dự kiến, không phải tự chấm nó khớp chính nó. Chấm lại trục này khi chọn support/accent với primary cụ thể.

`scripts/select_styles.py candidates.json --out ranking.json` chỉ tính/xếp hạng điểm do agent đánh giá; không nghe voice, hiểu ngữ nghĩa hay tự chứng minh rating. Input có `brief`, `candidates`: mỗi phần tử gồm `id`, `eligible` (boolean), `exclusion` nếu loại, `ratings` đủ 6 trục, `evidence` đủ 6 lý do. Thang điểm 0–5, số hữu hạn. Output gồm mọi ứng viên và contribution từng trục, không tự nhồi supporting slots.

Chọn primary từ nhóm tốt nhất dựa vào story, không phải template dễ render. Nếu hòa hoặc chênh ít, ghi tradeoff; ưu tiên rõ nghĩa và ít công cụ/style hơn. Có thể không chọn thư viện nếu cả 20 không phục vụ nội dung; thiết kế direction khác và nêu lý do.

Support cần nhiệm vụ chưa được primary giải quyết, ví dụ blueprint giải thích cấu tạo, kinetic type chốt một câu. Accent chỉ một beat ngắn có mục đích, không là primary thứ hai. Ghi scene scope, vai trò và cầu nối màu/type/shape/motion/sound cho mỗi style. Không dùng đủ slot chỉ để đủ số.

## Kiểm tra sự thích nghi

Thử thay emotional tone nhưng giữ topic; thử bỏ asset tốt nhất; thử đặt native AE only; thử đổi sang documentary nghiêm túc. Direction phải đổi hoặc giải thích tại sao vẫn đúng. Không đặt điều kiện “topic AI thì luôn Glassmorphism”. Một đoạn về ký ức con người có thể cần ảnh thực và khoảng lặng dù tiêu đề là AI.
