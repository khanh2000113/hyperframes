# Quality control

## Evidence và mức hoàn thành

Ghi từng check: PASS / FAIL / NOT_TESTED, artifact/path, tool hoặc người xem/nghe, thời điểm và giới hạn. Không suy PASS visual từ decode sạch. Không suy PASS Adobe project từ extension/tồn tại file. Đối với skill creation, test helper scripts không chứng minh video-production automation end-to-end.

## Story / picture / type

- Xem đoạn mở, beat chuyển và payoff; hình mở đầu có chủ đích, kết thúc đủ câu/âm và hold cần thiết. Kiểm full timeline không bị hụt cuối.
- Xem real-time animation ngoài still: easing, pacing, pauses, scene continuity, không lặp card hay icon không có nghĩa. Sửa asset xấu, sai style/light/material, stock vô nghĩa.
- Kiểm type ở kích thước màn hình đích: chính tả/tên riêng/dấu tiếng Việt, font glyphs, hierarchy/contrast, safe areas/platform overlays, không che mặt/sản phẩm. So lời với transcript đã review, không chỉ OCR tự động.
- Xem entrance/hold/exit, boundary frames, masks/crop, motion blur, camera clipping, Z occlusion, missing textures và field/interlace/color shifts.
- Documentary: kiểm xuất xứ, thời gian/địa điểm/cultural context; synthetic/reconstruction phải ghi đúng, không dựng stock thành chứng cứ thật.

## Audio

Nghe voice/mix thật: sync, intelligibility, ngắt/tail, sibilance, clicks và pumping. Đo per-channel peak, clipping, sample rate/channels và loudness theo brief. Xác minh source mapping/last sample khi yêu cầu không cắt. Nếu chưa nghe, đánh dấu NOT_TESTED dù thông số đẹp.

## Technical / project / rights

Probe duration, frames/rational fps, dimensions/aspect, codecs, streams, channels. Decode toàn file; blackdetect/silencedetect chỉ là ứng viên lỗi, kiểm bằng mắt/tai vì black/silence có thể có chủ đích. Preview và final không được nhầm nhau; kiểm file cuối sau export.

Mở .prproj/.aep trong đúng app, xác nhận sequence/comp, media/font/effect/model online, layer và audio editability. Dependency collector chỉ đóng gói asset được phép chia sẻ. Kiểm manifest asset dùng thực tế, license evidence và attribution trước bản thương mại; LICENSE_UNVERIFIED không tự được qua export thương mại.

## Hoàn thành

Chốt lỗi FAIL ảnh hưởng yêu cầu trước bàn giao. Nếu tool thiếu, nêu đúng việc chưa kiểm/chưa làm và artifact nào hiện dùng được. Báo đường dẫn MP4 + project, tên sequence/comp, source provenance, check thực tế và giới hạn editability. Không nói “xong” chỉ vì script đã tạo file.

`validate_project.py` kiểm invariants manifest, existence, license declarations, probe và optional decode; mọi kết quả vẫn là kiểm kỹ thuật, không chứng nhận nội dung, copyright hay project-native validity.
