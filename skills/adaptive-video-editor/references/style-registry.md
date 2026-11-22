# Style registry — 20 thư viện gốc

Nguồn chuẩn triển khai: thư mục cài `C:/Users/Computer/.codex/skills/motion-*`; bản cung cấp tại `E:/claude-motion-styles-20`. Registry được lập bằng đọc SKILL.md, template.html, render.py và kiểm preview. Hash từng file trong [skill-scan.json](skill-scan.json) dùng phát hiện thay đổi. Những mục limitations dưới đây phân biệt hợp đồng style và giới hạn thấy trong code, không hứa thay thế native Adobe.

## Pipeline chung (áp dụng cả 20)

Tất cả có SKILL.md, template.html, render.py, preview.jpg; không kèm font/model/audio ngoài. Template self-contained Canvas2D + JS, expose window.renderFrame(t), window.__dur, render mode t xác định; system font fallback, không CDN. Render.py giống nhau: Python + Playwright Chromium + FFmpeg; MP4 H264 yuv420p, PNG still, alpha MOV ProRes4444 hoặc WEBM VP9. Không có sẵn .aep/.prproj/MOGRT/GLB. `--audio` dùng -shortest có thể cắt voice: không dùng cho nguồn cần giữ toàn bộ. Render.py gốc không kiểm exit code FFmpeg kỹ: luôn probe/decode file thực tế. Alpha/loop/timing cần kiểm từng style; không tin mô tả chung là bằng chứng đã render đúng. Required assets mặc định đều procedural + system fonts; footage/photo/logo riêng phải bổ sung khi brief cần.

## motion-halftone

- **Path:** `C:/Users/Computer/.codex/skills/motion-halftone`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Paper `#f4ecd6`, spot inks red `#d7192a`, blue `#1f4fbf` and ink `#141414`.
- Dot grid at about U/70 pitch; dot radius grows with darkness (light comes from the top-left). No outlines; form comes only from dot size.
- Optional text with a misregistered blue offset print.

- **Kỹ thuật thực tế:** sphereShade/torusShade; chấm tròn theo normal ánh sáng, figure-eight và tilt.

- **Typography:** Heavy Arial Black headline; sans caption đỏ.

- **Motion behavior (trích nguồn):**
- The dots grow in from nothing over 0.8 s.
- The sphere drifts in a figure-eight while the torus rotates and changes tilt, so the dot pattern constantly re-shades.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Editorial or magazine-style intros
- Pop-art reels
- Print-feel brand loops
- Album-art style visuals

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = '', DEFAULT_SUB = '';`; palette `{ bg: '#f4ecd6', c1: '#d7192a', c2: '#1f4fbf', c3: '#141414' }`.

- **Known limitations:** Canvas analytic shading, không phải engine collage/cắt ảnh tự động. Cần thiết kế thêm nếu dựng documentary editorial.

- **Style tránh (trích nguồn):**
- Smooth gradients anywhere (everything must be dots)

## motion-glassmorphism

- **Path:** `C:/Users/Computer/.codex/skills/motion-glassmorphism`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Deep indigo `#1a1035` with large soft blobs of pink `#ff4fa3`, violet `#7b5cff`, mint `#2ee6a6` and amber.
- Glass cards: the background blurred and saturated behind each card, a white 10-32% gradient fill, a 1 px white border at 55%, and a moving sheen.
- White SF/Inter-style type, medium and semibold.

- **Kỹ thuật thực tế:** offscreen bgc; blur/saturate trong clip rounded rect, sheen, counter, toggle.

- **Typography:** SF/Inter-style sans; template dùng Inter/Helvetica Neue/Arial.

- **Motion behavior (trích nguồn):**
- The cards rise in with a back-ease, staggered 0.2 s apart, then float.
- Counters tick up, the toggle flips on, and the progress bar fills.
- The cards drop out at the end.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- App and product promos
- Feature callouts
- A stat or KPI reveal
- Lifestyle reels with UI overlays

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'Midnight Glass', DEFAULT_SUB = 'Ambient Waves';`; palette `{ bg: '#1a1035', c1: '#ff4fa3', c2: '#7b5cff', c3: '#2ee6a6' }`.

- **Known limitations:** UI demo có Dubai, Daily goal và số mẫu hardcoded; thay bằng dữ liệu có căn cứ. Alpha vẫn chứa nền màu giả bên trong panel, không blur footage bên dưới sau import.

- **Style tránh (trích nguồn):**
- Pure white or black backgrounds (the glass needs colour behind it to read)

## motion-kinetic-type

- **Path:** `C:/Users/Computer/.codex/skills/motion-kinetic-type`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Black `#0b0b0b` for the beats; bone `#f2f0ea` for the final card.
- Words in heavy grotesk (900), alternating red `#ff2a1a` and white; the final word is ink `#111`.
- The echo stack is the same word repeated as thin grey outlines.

- **Kỹ thuật thực tế:** tách từ whitespace; scale 2.2→1, elastic squash, echo strokeText.

- **Typography:** Grotesk 900, caps cuối và outline echo.

- **Motion behavior (trích nguồn):**
- Each word scales in from 220% in 0.12 s with elastic squash and stretch, a slight rotation and speed streaks.
- The beat length is set automatically from the word count.
- The final word back-eases in while the outline stack cascades out and scrolls, with a slow push-in.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Reel hooks
- Quote cards
- Ad slogans
- Lyric-style captions

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'MAKE IT MOVE', DEFAULT_SUB = '';`; palette `{ bg: '#0b0b0b', c1: '#ff2a1a', c2: '#ffffff', c3: '#111111' }`.

- **Known limitations:** Beat tự tính từ số từ, chưa đồng bộ voice. Có 0.15s mở đầu trống; không dùng nguyên trạng nếu cần hình ngay frame đầu.

- **Style tránh (trích nguồn):**
- Long words over 10 characters
- More than about 8 words (it gets too fast)

## motion-neo-brutalism

- **Path:** `C:/Users/Computer/.codex/skills/motion-neo-brutalism`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Loud flat yellow `#ffe14d` with a faint grid; cards in white, pink `#ff5fa2`, sky blue `#6ad1ff` and orange `#ff7a2f`; lime badge.
- Every element has a 0.9% U black border and a hard, unblurred black offset shadow (1.8% U).
- Arial Black / heavy grotesk type in ink `#111`.

- **Kỹ thuật thực tế:** box hard shadow, slam/back ease, cursor nhấn, stat và badge.

- **Typography:** Arial Black/grotesk 900.

- **Motion behavior (trích nguồn):**
- The cards slam in with a back-ease and slight rotation, staggered 0.35 s apart.
- The cursor glides in and presses the button: the shadow collapses on press, at 1.6 s and 3.8 s.
- The star sticker spins, the stat counts up from 0, and the NEW badge pops and wobbles.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- SaaS and startup promos
- Creator CTAs ("link in bio")
- Feature or stat announcements
- Gumroad or product launches

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'SHIP IT.', DEFAULT_SUB = '96% FASTER';`; palette `{ bg: '#ffe14d', c1: '#ff5fa2', c2: '#6ad1ff', c3: '#ff7a2f' }`.

- **Known limitations:** CLICK ME, NEW và số mẫu cần sửa trong code. Không tự đưa số thống kê mặc định vào nội dung thật.

- **Style tránh (trích nguồn):**
- Soft blurred shadows
- Gradients
- Thin borders

## motion-wireframe-3d

- **Path:** `C:/Users/Computer/.codex/skills/motion-wireframe-3d`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Near-white background `#f7f7fb` with a faint perspective floor grid.
- Lines in electric indigo `#4b3bff` (front) fading to light violet (back). Line width and opacity scale with depth.
- Optional mono-font label under the object.

- **Kỹ thuật thực tế:** mesh torus knot (2,3), 220 segments ×14 sides; chiếu perspective JS lên 2D canvas.

- **Typography:** Mono label/caption.

- **Motion behavior (trích nguồn):**
- 0-16%: the mesh draws on, segment by segment, with vertex dots at the draw head.
- Then a full Y rotation per loop, with a gentle X rock and a breathing scale.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Tech explainers
- Product engineering
- A loading or processing state
- SaaS hero loops

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = '', DEFAULT_SUB = '';`; palette `{ bg: '#f7f7fb', c1: '#4b3bff', c2: '#9a8cff', c3: '#c9c4ff' }`.

- **Known limitations:** Có tọa độ 3D nhưng output là raster; không xuất GLB, topology editor hay camera AE. Chỉ có knot mặc định, không tự chuyển model bất kỳ.

- **Style tránh (trích nguồn):**
- Very thick lines (they lose the precise look)
- Too many sides (it turns into a solid blob)

## motion-ascii-art

- **Path:** `C:/Users/Computer/.codex/skills/motion-ascii-art`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Black-green `#020a04` background, phosphor green `#39ff6a`, dim green `#0f8f35` for dark tones and mint `#c8ffd6` for highlights.
- Mono font with a character ramp of `.,-~:;=!*#$@` mapped to brightness.
- CRT treatment: glow, scanlines, a vignette and a rolling refresh bar.

- **Kỹ thuật thực tế:** torus donut math, z-buffer/brightness ramp, scan-in, typed prompt và CRT.

- **Typography:** Monospace bắt buộc.

- **Motion behavior (trích nguồn):**
- The torus scans in top to bottom, then rotates on two axes (the classic donut.c maths).
- The prompt types out with a blinking block cursor.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Coding and AI tool content
- Hacker or terminal themes
- Retro tech intros
- Loading screens

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = '> hello, world_', DEFAULT_SUB = '';`; palette `{ bg: '#020a04', c1: '#39ff6a', c2: '#0f8f35', c3: '#c8ffd6' }`.

- **Known limitations:** Grid giới hạn độ rõ; prompt dài có thể tràn. Không phải terminal thật hay truy cập hệ thống.

- **Style tránh (trích nguồn):**
- Proportional fonts (they break the grid)
- Too few columns (the shape becomes unreadable)

## motion-holographic

- **Path:** `C:/Users/Computer/.codex/skills/motion-holographic`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Pastel lavender background `#f3eefa` with a faint diagonal holo wash.
- Foil palette pink `#ff5fd2`, cyan `#4de8ff`, yellow `#fff36b` and violet, blended smoothly around the ring.
- Striations: thin bands running across the tube.
- A white specular streak and four-point white sparkles.

- **Kỹ thuật thực tế:** pixel buffer SC=3; analytic ring normals, hue/striations/specular, 14 sparkles.

- **Typography:** Sans 900 gradient headline, 600 caption.

- **Motion behavior (trích nguồn):**
- The ring tilts toward the viewer, rocks gently, and its thickness and outline wobble.
- Hue flows around the ring.
- The sparkles pulse.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Y2K or fashion intros
- NFT or Web3 visuals
- A sticker-style hero object

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = '', DEFAULT_SUB = '';`; palette `{ bg: '#f3eefa', c1: '#ff5fd2', c2: '#4de8ff', c3: '#fff36b' }`.

- **Known limitations:** Ring giả lập shading trên canvas; không là model 3D/material AE. Pixel shading tốn CPU và giảm chi tiết khi phóng.

- **Style tránh (trích nguồn):**
- Pairing with neon (the two compete)
- More than one hero object

## motion-pixel-art

- **Path:** `C:/Users/Computer/.codex/skills/motion-pixel-art`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Low-res buffer (about 90 px on the short side) scaled up with nearest-neighbour, no smoothing.
- Sky dithered from purple `#3a1460` through magenta to pink `#ff6b9a` and peach. Sun in yellow `#ffd23f` with scanline cuts.
- Green `#2c7a3a` ground over brown dirt. The hero sprite is red, skin and blue.
- Pixel font for the HUD with a hard drop shadow.

- **Kỹ thuật thực tế:** low-res offscreen, nearest neighbour, 2 sprites, parallax, jump/coin counter.

- **Typography:** Press Start 2P nếu có; fallback Courier New/mono.

- **Motion behavior (trích nguồn):**
- The ground and hills scroll at different speeds (parallax) and the sun sinks slowly.
- The hero runs on a 2-frame cycle and jumps every 1.5 s.
- Coins spin as they approach and are collected, and the counter ticks up.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Gaming channels
- Retro-themed promos
- A "level up" or milestone post
- Playful CTAs

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'COINS', DEFAULT_SUB = '';`; palette `{ bg: '#3a1460', c1: '#ffd23f', c2: '#ff6b9a', c3: '#2c7a3a' }`.

- **Known limitations:** Sprite và HUD mẫu không phải game footage. Nền low-res vẫn opaque trong alpha mode vì được vẽ phủ toàn frame.

- **Style tránh (trích nguồn):**
- Anti-aliasing (keep `imageSmoothingEnabled = false`)
- Sub-pixel motion (always floor positions)

## motion-comic-book

- **Path:** `C:/Users/Computer/.codex/skills/motion-comic-book`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Paper `#fff7e0`, ink `#141414` with 12 px panel borders.
- Primary panels: red `#ff3b1f` with yellow halftone dots, blue `#2fa8ff` with white dots.
- Yellow `#ffd400` burst; Impact or Arial Black SFX type with a thick ink outline and an offset shadow.
- Comic font for the caption and bubble.

- **Kỹ thuật thực tế:** panel clip+dot grid, jagged burst, speedlines, shake impact, typed bubble.

- **Typography:** Impact/Arial Black SFX; Comic Sans MS/Comic Neue caption.

- **Motion behavior (trích nguồn):**
- Panel 1 scales in with a back-ease, the burst wobbles and the page shakes on impact.
- Panel 2 slides in, then the speech bubble pops in and its text types out.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Meme or reaction moments
- Announcements
- Storytelling reels
- Kids content

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'WHOOSH!', DEFAULT_SUB = 'CLAUDE CODE!';`; palette `{ bg: '#fff7e0', c1: '#ffd400', c2: '#ff3b1f', c3: '#2fa8ff' }`.

- **Known limitations:** MEANWHILE caption hardcoded; text bubble một dòng có thể quá nhỏ. Shake không phù hợp mọi câu chuyện.

- **Style tránh (trích nguồn):**
- Gradients (comics are flat ink plus dots)
- Thin outlines

## motion-neon-glow

- **Path:** `C:/Users/Computer/.codex/skills/motion-neon-glow`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Near-black wall `#0a0610`.
- Frame tube in hot pink `#ff2bd6` with an inner cyan `#2ef2ff` tube. The word is a pink outline with a white-hot core; the sub line is cyan, letter-spaced.
- Each tube is three stacked glows (wide, mid, tight) plus a white core.
- The floor reflection is mirrored, blurred and faded.

- **Kỹ thuật thực tế:** tube 3 stacked glows +white core; FLICK intervals; scene phản chiếu.

- **Typography:** Sans 800 đậm; tracking sub.

- **Motion behavior (trích nguồn):**
- Off state: unlit glass tubes.
- The frame stutters on in 4 flickers (0-0.7 s), then the word flickers on (0.55-0.8 s).
- Constant buzz modulation, one flicker mid-loop, and a fade off at the end.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Event or bar promos
- Gaming intros
- An "OPEN NOW" or "LIVE" card
- Hook card for night content

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'NEON', DEFAULT_SUB = 'OPEN LATE';`; palette `{ bg: '#0a0610', c1: '#ff2bd6', c2: '#2ef2ff', c3: '#ffffff' }`.

- **Known limitations:** Flicker có thể gây khó chịu; không áp vào mọi scene. Tắt reflection trong alpha; chữ dài mất độ rõ.

- **Style tránh (trích nguồn):**
- Light backgrounds
- Long sentences
- Thin fonts

## motion-retro-vhs

- **Path:** `C:/Users/Computer/.codex/skills/motion-retro-vhs`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Sky from deep purple `#12021f` through plum to pink. Sun gradient from orange `#ffb347` to magenta `#ff2bd1` with horizontal cut stripes.
- Magenta neon grid floor, dark mountains with a cyan edge.
- VHS: red and blue channel offsets, a tracking band with jittered slices, scanlines, noise specks.
- Mono OSD (white with red/cyan fringe): "PLAY ▶", date, SP counter and frame counter.

- **Kỹ thuật thực tế:** scene offscreen, RGB copies lighter, tracking band/jitter slices, scanline/noise.

- **Typography:** Mono OSD.

- **Motion behavior (trích nguồn):**
- Grid lines scroll toward the camera, the sun stripes drift, the stars twinkle.
- A tracking glitch spikes every 2 s; the PLAY text blinks.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Music and synthwave edits
- Throwback content
- Retro gaming
- "Rewind" transitions

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'PLAY ▶', DEFAULT_SUB = 'SP 0:04:12';`; palette `{ bg: '#12021f', c1: '#ff2bd1', c2: '#ffb347', c3: '#33e8ff' }`.

- **Known limitations:** Nền/treatment vẫn opaque trong alpha: draw() gọi bg(black) rồi phủ sceneC. Ngày AUG 14 1989 và counter là mock, không phải metadata footage.

- **Style tránh (trích nguồn):**
- Clean, sharp modern type
- Removing the noise (it is what sells the tape look)

## motion-blueprint

- **Path:** `C:/Users/Computer/.codex/skills/motion-blueprint`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Blueprint blue `#1453a8` with a two-weight white grid.
- White line work at 0.4% U; dashed construction circles and centre lines in light blue `#9ec5ff`.
- Yellow `#ffd84a` dimension lines and labels (Ø, tooth count Z).
- Mono font throughout, with a drawing title block (REV A).

- **Kỹ thuật thực tế:** gearPath, dash reveal, đường kích thước và spin đảo chiều theo bán kính.

- **Typography:** Mono title block và dimension.

- **Motion behavior (trích nguồn):**
- The gears draw on one after another (dash-offset reveal), then their dimension lines extend.
- From 1.8 s the gears spin with correct ratios: neighbours turn in opposite directions.
- The title block fades in.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Engineering or process explainers
- Product "how it works"
- Architecture
- Planning or strategy content

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'GEAR ASSEMBLY', DEFAULT_SUB = 'DWG NO. 018 · SCALE 1:2';`; palette `{ bg: '#1453a8', c1: '#ffffff', c2: '#9ec5ff', c3: '#ffd84a' }`.

- **Known limitations:** Gear demo không phải bản vẽ CAD hay mô phỏng kỹ thuật chính xác. Dimension/tooth labels mẫu phải thay khi dùng số liệu thật.

- **Style tránh (trích nguồn):**
- Fills (blueprints are line-only)
- Rounded friendly fonts

## motion-isometric

- **Path:** `C:/Users/Computer/.codex/skills/motion-isometric`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Lavender-to-pink gradient background (`c3` to `bg`).
- Cubes: top face light cyan `#3fd6e6`, left face `#1aa3c4`, right face 72% darker. Thin white top edges.
- A soft shadow slab under the grid.

- **Kỹ thuật thực tế:** cube polygons 2D ba mặt, N=9 grid, diagonal back-ease và radial waves.

- **Typography:** Sans 900 headline, 600 sub.

- **Motion behavior (trích nguồn):**
- Cubes build in back-to-front diagonals with a back-ease.
- Heights then ripple outward from the centre (2 waves per loop).
- A few seeded "towers" stand taller.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Growth or metrics stories
- Startup and SaaS visuals
- A data-sound visualiser
- An "infrastructure" explainer

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = '', DEFAULT_SUB = '';`; palette `{ bg: '#ffc6e4', c1: '#3fd6e6', c2: '#1aa3c4', c3: '#c9b8ff' }`.

- **Known limitations:** Orthographic giả khối bằng polygon, không model/camera 3D. Height mặc định là sóng, không dữ liệu thống kê.

- **Style tránh (trích nguồn):**
- Perspective camera moves (isometric must stay orthographic)

## motion-clay-3d

- **Path:** `C:/Users/Computer/.codex/skills/motion-clay-3d`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Warm cream background `#f6efe6` with a lighter centre.
- Pastel toys: pink `#ff8fb1`, blue `#6aa8ff`, yellow `#ffd25a`. Matte radial shading (light top-left, dark bottom-right) and a broad soft highlight. No hard specular.
- Contact shadows that shrink and fade as the toys rise.

- **Kỹ thuật thực tế:** Canvas circles/rounded rectangles/ring; radial shading, bounce squash/stretch và contact shadow.

- **Typography:** Sans 900 title, 600 sub.

- **Motion behavior (trích nguồn):**
- The toys pop in with a back-ease.
- Each bounces on its own period with squash on contact and stretch in the air; the cube and ring also tumble.
- Optional title pops in.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Kids or education brands
- Friendly app onboarding
- Playful product intros
- Sticker-style loops

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = '', DEFAULT_SUB = '';`; palette `{ bg: '#f6efe6', c1: '#ff8fb1', c2: '#6aa8ff', c3: '#ffd25a' }`.

- **Known limitations:** 2D giả clay; cube là rounded rect xoay trên mặt phẳng, không có model, rig, đèn hay orbit camera thật.

- **Style tránh (trích nguồn):**
- Glossy reflections (clay is matte)
- Dark backgrounds

## motion-art-deco

- **Path:** `C:/Users/Computer/.codex/skills/motion-art-deco`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Black `#0b0a08`; gold gradient from deep `#8a6a2a` through `#d9b25f` to pale `#f6e3a8`, with the sheen moving across.
- Hairline strokes (about 0.35% U). Symmetrical composition and stepped base lines.
- Light geometric or Didone capitals with very wide tracking; corner brackets on the frame.

- **Kỹ thuật thực tế:** gold gradient, line/arch/ray draw-on, diamond finial, staggered letters.

- **Typography:** Josefin Sans/Futura/Didot hoặc serif fallback, tracking rộng.

- **Motion behavior (trích nguồn):**
- 0-0.7 s: the centre line drops.
- 0.6-2 s: five arches draw in (staggered); then the sunburst rays and stepped base.
- 2.1 s: the diamond finial pops in.
- From 2.3 s: the letters rise one by one, then the sub line fades in. The sheen keeps moving.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Luxury product launches
- Wedding or event invites
- Restaurant or bar openings
- Premium brand intros

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'DECO', DEFAULT_SUB = 'EST. 1925';`; palette `{ bg: '#0b0a08', c1: '#d9b25f', c2: '#f6e3a8', c3: '#8a6a2a' }`.

- **Known limitations:** Timing chính hardcoded theo giây, không tự tỷ lệ hoàn toàn khi đổi duration; title dài có thể chưa reveal xong.

- **Style tránh (trích nguồn):**
- Bold heavy fonts
- Busy textures
- Asymmetry

## motion-particles

- **Path:** `C:/Users/Computer/.codex/skills/motion-particles`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Background near-black violet `#07040f` with a soft radial glow of the main colour.
- Particles in three related tints (`c1` violet `#8b5cf6`, `c2` lavender `#c4b5fd`, `c3` pink `#f0abfc`), drawn additively so overlaps glow.
- Square 1-3 px particles; about 1 in 10 gets a faint halo. Each twinkles on its own phase.
- Text is never drawn as type, only as particles. Heavy sans (900), so the letterforms survive as dots.

- **Kỹ thuật thực tế:** sample pixels text thành targets, seeded particles, drift→gather→hold→explode.

- **Typography:** Heavy sans 900 chỉ làm mask target; subtitle sans.

- **Motion behavior (trích nguồn):**
- 0-18%: free drift: a slow orbit plus wobble.
- 18-50%: particles gather onto the word with staggered starts (ease in-out).
- 50-72%: hold with micro-shimmer.
- 72-95%: explode outward (ease out).
- Last 5%: drift back, so the loop is seamless.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Reel hook word
- Logo or brand-name reveal
- Countdown numbers
- Transition between two scenes (the explode beat)

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'CREATE', DEFAULT_SUB = '';`; palette `{ bg: '#07040f', c1: '#8b5cf6', c2: '#c4b5fd', c3: '#f0abfc' }`.

- **Known limitations:** Khoảng 4000 hạt ở1080×1920; không built-in logo importer. Microtext không đọc rõ, cần hold đủ lâu.

- **Style tránh (trích nguồn):**
- More than about 10 characters (the letters thin out)
- Light backgrounds (the additive glow disappears)

## motion-liquid-morph

- **Path:** `C:/Users/Computer/.codex/skills/motion-liquid-morph`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Background soft grey-lilac `#e9e8ef`.
- Blobs shaded per pixel: pastel pink, sky blue and lilac (`c1`/`c2`/`c3`) mapped by surface angle, so colour slides across the form.
- Chrome feel: a bright tight specular highlight at top-left and a cool rim light.
- A soft contact shadow under the group.

- **Kỹ thuật thực tế:** 5 metaballs scalar field SC=3, heightfield normals/specular/rim.

- **Typography:** Sans 800 headline; 500 sub.

- **Motion behavior (trích nguồn):**
- Five metaballs orbit at different speeds and radii and breathe in size.
- They continuously merge and split. One full orbit per loop, so the loop is seamless.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Background loop behind a talking head
- Abstract opener
- Product reveal backdrop

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = '', DEFAULT_SUB = '';`; palette `{ bg: '#e9e8ef', c1: '#ffb3d9', c2: '#9be7ff', c3: '#d6c2ff' }`.

- **Known limitations:** Heightfield giả 3D không xuất geometry. Loop quảng cáo seamless cần kiểm lại vì các phase/hue không chắc khớp frame đầu/cuối.

- **Style tránh (trích nguồn):**
- Small sizes under 300 px (the shading gets muddy)
- Busy text on top

## motion-bauhaus

- **Path:** `C:/Users/Computer/.codex/skills/motion-bauhaus`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Cream `#f2ead8`, red `#e3241b`, yellow `#f5b700`, blue `#1d4fb8`, black `#141414`.
- A strict square grid (4 columns, rows to fit) with a thick black outer frame.
- Lowercase geometric sans for any text.

- **Kỹ thuật thực tế:** seeded tiles 4 columns; 6 beats, quarter rotations và flip scaleX.

- **Typography:** Geometric lowercase sans.

- **Motion behavior (trích nguồn):**
- The tiles pop in with staggered back-eases.
- Six beats per loop: some tiles rotate 90° and some flip (scaleX) to swap shape and colour.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Design or creative studio intros
- Event posters
- Brand pattern loops
- Music visualisers (set the beat to BPM)

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = '', DEFAULT_SUB = '';`; palette `{ bg: '#f2ead8', c1: '#e3241b', c2: '#f5b700', c3: '#1d4fb8', c4: '#141414' }`.

- **Known limitations:** Pattern không tự mang nghĩa nội dung. Giữ palette phẳng; không dùng làm infographic có dữ liệu nếu chưa mapping.

- **Style tránh (trích nguồn):**
- Gradients or shadows
- More than 5 colours
- Rounded-corner squares

## motion-gradient-mesh

- **Path:** `C:/Users/Computer/.codex/skills/motion-gradient-mesh`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Six moving colour points (pink `#ff4f9a`, cyan `#3ad6ff`, violet `#8a5cff`, yellow `#ffd84d`) blended by inverse distance and domain-warped, so the edges swirl.
- Light blur plus moving monochrome grain at about 9%.
- Optional centred white text.

- **Kỹ thuật thực tế:** 6 inverse-distance color points, domain warp; SC=6 pixel buffer, grain22/255.

- **Typography:** Sans 800 centered lines; 500 caption.

- **Motion behavior (trích nguồn):**
- Each point travels its own elliptical path, completing one loop per duration (8 s by default), so it loops seamlessly.
- Text lines rise in, staggered.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Background for quotes and captions
- Brand ambient loops
- Podcast backgrounds
- Calm transitions

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 8, DEFAULT_TEXT = '', DEFAULT_SUB = '';`; palette `{ bg: '#ff4f9a', c1: '#ff4f9a', c2: '#3ad6ff', c3: '#8a5cff', c4: '#ffd84d' }`.

- **Known limitations:** Full-frame opaque ngay cả alpha vì pixel buffer alpha255. Màu loop nhưng grain translation/text intro làm toàn clip không nhất thiết seamless.

- **Style tránh (trích nguồn):**
- Clashing complementary pairs at full saturation (they turn into mud where they meet)

## motion-split-flap

- **Path:** `C:/Users/Computer/.codex/skills/motion-split-flap`; SKILL.md là entrypoint.

- **Visual identity / color contract (trích nguồn):**
- Board black `#0d0d0f`, flaps `#1d1d21` (top half slightly lighter), cream characters `#f5f1e6`, amber `#ffb000` header and status light.
- A hairline split across every flap. Bold Helvetica-style capitals.

- **Kỹ thuật thực tế:** CH charset, cellChar 55ms flip; top-fold/bottom-unfold clipped halves.

- **Typography:** Helvetica Neue/Arial caps; mono header.

- **Motion behavior (trích nguồn):**
- Each cell flips through 8-16 characters (55 ms per flip). Rows start 0.35 s apart and cells 0.06 s apart, so the board settles in a left-to-right, top-to-bottom wave.
- Each flip is two-stage: the old top folds down, then the new bottom unfolds.

- **Asset cần:** procedural Canvas + system fonts; font chính xác cần file local có license. Không có stock/model/nhạc kèm theo.

- **Use cases (trích nguồn):**
- Product launch reveals
- Travel content
- Event countdowns
- Big-number announcements

- **Dependencies / render:** pipeline chung nêu trên; chuyển thiết kế sang native AE nếu brief yêu cầu, chưa có adapter tự động.

- **Defaults trong code:** `const DEFAULT_DUR = 6, DEFAULT_TEXT = 'MAKE|IT|MOVE', DEFAULT_SUB = 'GATE 1 · ON TIME';`; palette `{ bg: '#0d0d0f', c1: '#f5f1e6', c2: '#1d1d21', c3: '#ffb000' }`.

- **Known limitations:** CH chỉ space A–Z 0–9; dấu tiếng Việt/punctuation không nằm trong vòng flip. Cần mở charset và kiểm glyph, không tự bỏ dấu. DEPARTURES header hardcoded.

- **Style tránh (trích nguồn):**
- More than about 12 characters per row at 9:16
- Lowercase (flaps are caps)
