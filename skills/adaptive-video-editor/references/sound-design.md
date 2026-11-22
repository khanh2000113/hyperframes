# Sound design

Chọn và nghe âm ứng viên; tên “soft click” không chứng minh phù hợp. Giữ voice rõ và cảm xúc lời nói. Im lặng là lựa chọn có chủ đích.

| Direction | Texture có thể dùng | Tránh |
|---|---|---|
| Editorial | giấy, typewriter, photocopy, whoosh nhẹ | mỗi từ một click |
| Technology | click UI mềm, điện tử nhỏ, ambient | beep liên tục hoặc data giả |
| Gaming | arcade/8-bit/cartoon impact đúng action | che feature explanation |
| Premium / Minimalism | Boom Casual UI (`Soft_Blow`, `Wind_Slash`, `Wood_Tap`, `Classic_Click`, `Tutorial_Pop`, `Crystal_Drop`), atmospheric room tone | trailer boom/cinematic whoosh nặng nề, thả nguyên file multi-variation chưa cắt |

## Quy tắc xử lý thư viện SFX nhiều biến thể (Multi-Variation WAVs)

- Các bộ SFX chuyên nghiệp (như `E:/TaiNguyen/SFX Meme/Casual UI/Boom_Library_Casual_UI_Designed_WAV/Boom_Library_Casual_UI_Designed_WAV`) thường gộp **4–5 biến thể (variations)** cách nhau bằng khoảng lặng trong cùng một file `.wav` dài `4s–25s`.
- **Bắt buộc** dùng `scripts/slice_sfx_variations.py` (hoặc tách theo RMS envelope) để cắt lấy đúng **1 hit đơn lẻ** (`variation_index`), căn đỉnh năng lượng (`align="peak"`) cho các tiếng whoosh chuyển cảnh và căn đầu pha (`align="start"`) cho các tiếng click/pop/impact. Tuyệt đối không thả nguyên file WAV nhiều biến thể vào timeline.

Cue ghi asset_id, source in/out, timeline start/end, gain/fade, event và lý do. Giữ attack/body/tail; chồng track khi tail kéo qua cue sau. Nếu không vừa, chọn âm ngắn hơn thay vì cắt cụt đuôi. Không gắn âm cho mọi chuyển động.

Mix theo nền tảng/brief, không áp một LUFS cho mọi sản phẩm. Đo integrated loudness và true peak bằng công cụ khả dụng, kiểm peak từng kênh, clipping, nền và intelligibility. Dùng ducking có kiểm soát; nghe trên mức âm lượng thực tế. Downmix mặc định có thể cộng gain, không lấy peak sau downmix làm peak file stereo. AAC có encoder priming: alignment phải tính delay trước kết luận cắt/mất voice. Số đo không thay audition; chỉ đo thì báo “đã đo”, không nói “đã nghe”.

Nhạc/âm thanh ngoài cần metadata/license như hình ảnh; xác minh quyền synchronization/commercial theo mục đích, credit và Content ID khi liên quan. Không lấy nhạc nghe được trên web làm quyền dùng trong video.
