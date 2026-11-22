# Style compatibility matrix
S = dễ tạo cầu nối; C = có điều kiện, cần design pass; R = nguy cơ xung đột mạnh, thường tránh đồng thời; = cùng style. Đây là đánh giá thiết kế khởi tạo dựa trên style contract, không phải kết quả benchmark render. Kiểm lại trên visual thật. Mọi ô chưa có bằng chứng hỗ trợ được để C, không mặc định compatible.
Mã số theo thứ tự bảng; machine-readable: [compatibility.json](compatibility.json).
| ID | Style |
|---|---|
| 01 | motion-halftone |
| 02 | motion-glassmorphism |
| 03 | motion-kinetic-type |
| 04 | motion-neo-brutalism |
| 05 | motion-wireframe-3d |
| 06 | motion-ascii-art |
| 07 | motion-holographic |
| 08 | motion-pixel-art |
| 09 | motion-comic-book |
| 10 | motion-neon-glow |
| 11 | motion-retro-vhs |
| 12 | motion-blueprint |
| 13 | motion-isometric |
| 14 | motion-clay-3d |
| 15 | motion-art-deco |
| 16 | motion-particles |
| 17 | motion-liquid-morph |
| 18 | motion-bauhaus |
| 19 | motion-gradient-mesh |
| 20 | motion-split-flap |

| ID |01|02|03|04|05|06|07|08|09|10|11|12|13|14|15|16|17|18|19|20|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 01 |=|C|S|C|C|C|C|C|S|C|S|C|C|C|C|C|R|C|C|C|
| 02 |C|=|C|C|S|C|C|C|C|C|C|C|S|C|C|C|C|R|S|C|
| 03 |S|C|=|S|C|C|C|C|C|C|C|C|C|C|C|C|C|S|C|S|
| 04 |C|C|S|=|C|C|C|C|S|C|C|C|C|C|R|C|C|S|C|C|
| 05 |C|S|C|C|=|C|C|C|C|C|C|S|C|C|C|C|C|C|C|C|
| 06 |C|C|C|C|C|=|C|C|C|C|C|C|C|C|C|C|C|C|C|C|
| 07 |C|C|C|C|C|C|=|C|C|R|C|C|C|C|C|C|C|C|S|C|
| 08 |C|C|C|C|C|C|C|=|S|S|S|C|C|C|R|C|C|C|C|C|
| 09 |S|C|C|S|C|C|C|S|=|C|C|C|C|C|R|C|C|C|C|C|
| 10 |C|C|C|C|C|C|R|S|C|=|C|C|C|R|C|C|C|C|C|C|
| 11 |S|C|C|C|C|C|C|S|C|C|=|C|C|C|C|C|C|C|C|C|
| 12 |C|C|C|C|S|C|C|C|C|C|C|=|S|C|C|C|R|C|C|C|
| 13 |C|S|C|C|C|C|C|C|C|C|C|S|=|C|C|C|C|C|C|C|
| 14 |C|C|C|C|C|C|C|C|C|R|C|C|C|=|C|C|C|C|C|C|
| 15 |C|C|C|R|C|C|C|R|R|C|C|C|C|C|=|S|C|C|C|C|
| 16 |C|C|C|C|C|C|C|C|C|C|C|C|C|C|S|=|C|C|C|C|
| 17 |R|C|C|C|C|C|C|C|C|C|C|R|C|C|C|C|=|C|C|C|
| 18 |C|R|S|S|C|C|C|C|C|C|C|C|C|C|C|C|C|=|C|C|
| 19 |C|S|C|C|C|C|S|C|C|C|C|C|C|C|C|C|C|C|=|C|
| 20 |C|C|S|C|C|C|C|C|C|C|C|C|C|C|C|C|C|C|C|=|

## Cách giải quyết xung đột

- Holographic + Neon: nguồn gốc holographic dặn tránh neon; hai chủ thể phát sáng cạnh tranh. Chọn một hero/material, dùng accent còn lại ở cảnh khác nếu có lý do.
- Art Deco + comic/brutalist/pixel: lệch stroke, type, năng lượng; premium không mặc định cần cả liquid và particles. Giữ symmetry/hairline, chậm impact.
- Blueprint + liquid: line kỹ thuật và chrome hữu cơ không cùng độ chính xác; tách đoạn metaphor khỏi diagram có dữ kiện.
- Bauhaus + glass, halftone + liquid: flat ink mâu thuẫn blur/continuous gradients. Giữ material chủ đạo; palette giống nhau chưa đủ.
- Clay + neon: pastel sáng/matte và nền tối/glow khác contract. Cần redesign có chủ đích, không chỉ recolor template.

## Tổ hợp tham khảo, không phải luật chọn

| Nội dung | Primary có thể thử | Support có thể thử | Accent có thể thử |
|---|---|---|---|
| AI / technology | Glassmorphism | Wireframe | Kinetic |
| Documentary | Halftone | Gradient mesh nhẹ | Kinetic tiết chế |
| Product review | Neo-brutalism | Isometric | Kinetic |
| Gaming | Pixel | Comic | Neon |
| Education | Blueprint | Isometric | Kinetic |
| Premium | Art Deco | Particles | Liquid ở đoạn riêng nếu hợp |
| Creative / design | Bauhaus | Gradient mesh ở cảnh riêng | Halftone |
| Nostalgic story | Retro VHS | Halftone | Kinetic |
| Corporate | Glass | Isometric | Gradient mesh |
| Announcement | Split-flap | Kinetic | Bauhaus |

Chấm lại compatibility cho từng scene; matrix không thay đánh giá asset thật, văn hóa và ý nghĩa. Hướng portrait documentary có thể chỉ cần ảnh thật + caption và không cần template nào.
