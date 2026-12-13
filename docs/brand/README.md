# Nhận diện: logo HDL (ADR-088)

- `logo-hdl.svg`: logo gốc, ô vuông 64 × 64 bo góc `rx = 5` (8 %), nền màu chính của theme (mẫu `#087ea4`), hai góc thước trắng nét 3,5, chữ "HDL" ép hẹp **đã chuyển thành nét vẽ** (không phụ thuộc phông). Chữ trắng trên màu chính; mọi theme phải đạt tương phản ≥ 4,5 : 1 giữa trắng và màu chính (có test).
- `share-default-layout.svg`: **bản bố cục** ảnh chia sẻ 1200 × 630 (nền giấy kẻ ô, khung 4 px có hai góc thước, logo bên trái, tên, chức danh, địa chỉ site). Dùng phông hệ thống nên chỉ để đối chiếu vị trí và cỡ; bản thật do `scripts/brand-assets.mjs` dựng bằng phông đi kèm repo.
- Không dùng logo ở cỡ dưới 16 px; ở đầu trang cao 36 px, vùng bấm ≥ 44 px.
- Biểu tượng tab: trang công khai đổi theo màu theme; Admin dùng màu cố định Personal Blue `#0772a4` (từ GD3-82; trước đó `--color-dark` `#102d3b`).
