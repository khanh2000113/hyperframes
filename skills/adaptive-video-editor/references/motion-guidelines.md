# Motion guidelines

## Động từ dẫn thiết kế

Từ lời thoại suy ra hành động: chọn, mở, đóng, liên kết, truyền, so sánh, tích lũy, thay thế, giữ lại. Graphic phải thể hiện động từ đó khi có nghĩa. Ví dụ “ngừng học” có thể là sách khép và bàn tay rút; “chủ động sáng tạo” là tay lựa chọn và bố trí kết quả. Đừng mặc định robot + UI cho mọi câu nói AI.

Entrance → interaction/transformation → exit/transition là mô hình hữu ích, không quy định ba hiệu ứng cho mọi layer. Match cut theo object/shape, mask reveal đúng hướng, path draw-on cho process, parallax cho lớp thông tin, type nhấn keyword, camera đổi góc để lộ quan hệ có nghĩa. Không xoay camera chỉ vì có model3D.

## Mật độ theo trải nghiệm

- Talking head: giữ nhân vật/cử chỉ, nhấn ý mới, xen footage/illustration/space; không subtitle animation liên tục che mặt.
- Documentary: ưu tiên ảnh/footage gốc, bối cảnh và khoảng nghỉ; không giả lịch sử bằng stock/synthetic không ghi rõ.
- Gaming: nhanh ở action/reaction, dừng ở feature và kết quả cần đọc; SFX gắn event.
- Commercial: hierarchy rõ, sản phẩm là hero, motion precise; giảm bounce/shine nếu phá premium.

Đánh giá motion density từ số hành động cạnh tranh trong cùng khung và thời gian người xem cần hiểu, không đặt quota “mỗi X giây một zoom”. Dùng easing thống nhất theo vật liệu, overshoot nhỏ khi có trọng lượng/elasticity; motion blur khi hỗ trợ đọc chuyển động. Không random shake/glitch/bounce/zoom liên tục.

## 4 Quy tắc Vàng nâng tầm Motion ("Wow Factor")

1. **Cấm Camera Shake tần số cao thô bạo:** Không dùng hàm rung ngẫu nhiên hoặc `sin/cos` tần số cao làm giật khung hình (kể cả ở cảnh hỗn loạn/overload). Thay bằng camera push-in mượt kết hợp các lớp/card bật nảy theo lò xo (`ease_out_back`) lệch pha kèm góc nghiêng tự nhiên.
2. **Kinetic Typography đa chế độ & Nhịp Punch theo giọng đọc:** Không chỉ fade-in/slide đơn điệu. Kết hợp linh hoạt `mask` (trượt lộ từ đường cắt vô hình), `pop` (nảy spring theo từng từ/ký tự), `drop` (rơi trọng lực), và `focus` (lấy nét từ mờ sang rõ). Đồng bộ các nhịp thúc camera mượt (`camera impulse punch`) vào đúng từ khóa nhấn giọng của voice-over.
3. **Chuyển cảnh có động lực (Motivated Transitions):** Giữa các cảnh phải có lực liên kết: **Whip Pan** kèm *Directional Motion Blur* nhiều sample, **Zoom-Through** xuyên tâm vật thể, hoặc **Flash / Luma Wipe** ăn khớp với tiếng whoosh/hit.
4. **Hệ thống Drop Shadow vật lý 2 lớp (Dual-Layer Grounding Shadows):** Mọi vật thể tách nền (tượng 3D, nhân vật, sản phẩm), thẻ UI, badge và chữ tiêu đề nổi đều phải có bóng đổ vật lý 2 tầng: **Ambient Shadow** (bóng mềm, bán kính blur lớn `r=28..40`, độ lệch sâu) + **Contact Shadow** (bóng tiếp xúc đậm và sát chân vật thể `r=8..14`) để tạo chiều sâu studio thật, tránh cảm giác ảnh ghép phẳng.

## 3D trung thực

PNG render-look = ảnh phẳng. Layer có Z + camera parallax = 2.5D. Mesh/model có hình học, góc nhìn, mặt khuất và vật liệu = 3D thực. Style clay/isometric/holographic gốc đều không cấp model GLB. Nếu cần true3D: xác minh bản AE hỗ trợ format/model và renderer bằng import test; kiểm normals, textures, pivots, camera clipping, scale, occlusion, lighting/shadow trong output. Giữ model/source và material dependencies.

Không gọi screenshot/plane là 3D model. Một scene có thể kết hợp cả ba loại nhưng hồ sơ cần ghi đúng. Rà vài góc/time samples để thấy chuyển động thực; một still đẹp không chứng minh camera/model animation.

## Chuyển style có cầu nối

Giữ ít nhất một quan hệ có nghĩa qua cut: cùng object/shape, bố cục, palette, hướng/đà motion hoặc sound motif. Không dùng hiệu ứng mặc định thay cho narrative transition. Nếu support giành spotlight hoặc đòi thay mọi font/material, giảm vai trò hoặc bỏ style.
