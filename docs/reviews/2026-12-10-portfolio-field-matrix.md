# Ma trận trường Portfolio (docs/97 §2.1, ADR-070) — 2026-12-10

Đo trên **bản publish hiện tại**, dựng lại trong bộ nhớ bằng bộ dựng hiện hành (`main`, đã có GD3-55), EN và VI, chỉ đọc. **Không có tên công ty, người nhận hay nội dung thư.**

**Kết luận:** chữ **không bị mất** (mọi chữ do người vận hành nhập ở Profile, Project, Tool, Content đều in ra đúng nơi). Có hai loại lệch: (1) ô nhập có trong Admin nhưng **không in** ở layout đang dùng; (2) chữ cố định trong bản in, **không sửa được từ Admin**.

## 1. Ô nhập có trong Admin nhưng không in

| Trường (Admin) | Layout in | Layout không in | Ghi chú |
|---|---|---|---|
| Content › **Portfolio version** | không layout nào | tất cả | chỉ là nhãn, **không in ở đâu** |
| Content › **Cover highlight** (nhãn + 3 dòng) | Cover Horizontal | Cover Classic, **Cover Split image (đang dùng)** | đúng thiết kế (ui-guidelines), nhưng form vẫn hiện |
| Content › **Cover tagline** | Split image, Horizontal | Cover Classic | |
| Content › **Cover year** | Classic, Split image | Horizontal | |
| Project › Summary, Key facts | Technical, Balanced, Editorial (Summary); Technical, Balanced, Editorial (Key facts) | **Evidence (đang dùng)**; Classic không in Key facts | Evidence in 3 đóng góp thay cho Summary |
| Project › Challenge, Approach, Outcome | Technical, Editorial **khi chọn "Story"** | các layout khác, và chế độ "Summary" | |
| Profile page › thẻ năng lực và chỉ số | Portrait, Capability | Classic | |

## 2. Chữ cố định trong bản in (không có ô nhập)

Nhãn qua `copy` EN / VI (đổi cần sửa mã): "Professional profile", "Project index (n/m)", "Selected work", "My contribution", "The challenge", "The approach", "Workflow", "Outcome", "Video", nhãn chỉ số ("Selected projects", "Years of experience", …), chú thích ảnh mặc định ("Coordinated model overview", "Supporting evidence", …), khối liên kết cuối trang ("CV" · địa chỉ trang web), "Education & credentials", "Selected supporting documents", "Let's connect", "Email · Phone · Location". Chú thích do người vận hành nhập cho từng ảnh **sửa được** (ghi đè mặc định).

## 3. Đạt

Kicker, tiêu đề tài liệu, footer, giới thiệu, chức danh, tóm tắt, câu Automation, lời kết, tên và liên hệ, nhóm kỹ năng, mọi trường Project / Tool đã chọn in, số điện thoại một dạng. Không có chữ trong bản in mà không lần được về một trường hoặc một nhãn cố định.
