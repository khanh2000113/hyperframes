# Asset metadata, licensing và cache

## Quy tắc sử dụng

Không watermark, không mua/upgrade ngoài chỉ dẫn rõ, không vượt paywall/access controls. User có account không có nghĩa item premium nằm trong gói. Free download không tự chứng minh commercial rights. Chỉ dùng bản official download đúng entitlement; không lấy thumbnail làm asset.

Đọc license của item, author và version/plan tại ngày dùng. Ghi allowed usage, attribution, modification, redistribution, seat/client/project restrictions nếu có. Không phân phối stock source trong gói skill; khi bàn giao project, kiểm quyền chia sẻ source riêng với quyền đưa vào video. Hình/logo/người/địa điểm có thể cần quyền khác ngoài copyright stock. Không tự suy license của toàn site cho mọi upload.

Không xác minh được: `LICENSE_UNVERIFIED`, có thể giữ candidate để nghiên cứu nhưng không tự dùng trong commercial final. `VERIFIED` là metadata do người/agent có bằng chứng ghi, không phải kết luận pháp lý của script. Asset user-provided cũng cần quyền dùng phù hợp; procedural/AI ghi provenance và input rights, không tự gọi “CC0”.

Nguồn chính thức đã đọc ngày 2026-10-23: [IconScout licenses](https://iconscout.com/licenses) (phân loại giấy phép; cần đọc item/loại license thực tế), [Poly Haven license](https://polyhaven.com/license) (assets do họ phân phối theo CC0; nội dung website và điều kiện truy cập riêng), [Google Fonts FAQ](https://fonts.google.com/faq) (lần đọc hiện tại không lấy được nội dung; chưa dùng làm bằng chứng license cụ thể). Danh sách này không cấp quyền cho asset chưa kiểm.

## Sidecar từng asset

`filename.ext.asset.json` bên cạnh file, các trường:

```json
{
  "asset_id": "project-unique-id",
  "filename": "example.png",
  "source_url": "https://provider.example/item",
  "author": "Author recorded from item",
  "license": "Exact license/version",
  "license_status": "LICENSE_UNVERIFIED",
  "license_verification_date": null,
  "license_evidence": "",
  "attribution_requirement": "unknown",
  "attribution_text": "",
  "allowed_usage": [],
  "resolution": null,
  "format": "png",
  "style_tags": ["Editorial"],
  "project_usage": [],
  "editable": false
}
```

Sau khi verify, status `VERIFIED`, ngày ISO YYYY-MM-DD, evidence URL hoặc file điều khoản đã lưu, allowed_usage phải bao gồm mục đích thực tế ví dụ commercial_video, attribution yes/no và text nếu yes. source_url cho custom/user input có thể là local/provenance URI rõ nguồn. Model resolutions có thể ghi geometry/texture info thay pixel size. Đừng ghi credential/token trong metadata.

## Shared library

Root mặc định máy hiện tại `E:/ASSET_LIBRARY`, cấu hình bằng CLI/root trong project; không hardcode ổ E cho mọi máy. Category: TEXTURES, PHOTOS, FOOTAGE, ICONS, VECTOR, UI_ELEMENTS, THREE_D, PARTICLES, OVERLAYS, FONTS, SFX, MUSIC, TRANSITIONS, ANIMATION_PRESETS. Asset có nhiều tag nhưng chỉ cần một file canonical, không nhân bản cho mỗi style.

`asset_inventory.py init ROOT` chỉ tạo category. `register FILE METADATA.json` tạo sidecar không overwrite sẵn có. `scan ROOT --out INDEX.json` liệt kê file, sidecar, SHA256 và duplicate groups theo hash/URL/id/name. Filename match là ứng viên trùng, không đủ kết luận cùng nội dung. Hash được cache theo size+mtime_ns trong index cũ; `--rehash` khi nghi file đổi nhưng timestamp giữ nguyên. Không tự xóa/move/replace bản trùng. Kiểm index trước tải; ghi metadata mới cho từng asset thật, không tạo license giả để library trông đầy.
