# Bàn giao hai việc còn lại — Ex10

## Điểm bắt đầu và trạng thái

- Nền là starter-booking-app, không dùng sản phẩm Ex05/Ex07.
- Cách làm: một hội thoại, xử lý từng mã việc; kiểm và commit trước khi chuyển mã. [Phân tích và so sánh](analysis.md).
- **A — DONE**: tìm nội dung ở Lịch của tôi đã kiểm đạt 16 ca và được tách thành commit riêng có tiêu đề “feat: add title search to My bookings”; kết quả xem [báo cáo](../bao-cao.md). Không tự làm lại A khi nhận B/C.
- **B — NOT_STARTED**: chưa có bộ chọn ngày hoặc số lịch trên thẻ phòng, API không được đổi cho B.
- **C — NOT_STARTED**: heading hiện vẫn là Đặt phòng họp, chưa đổi thành Đặt phòng mới.
- Người nhận phải chọn rõ B hoặc C; không suy luận từ câu “làm tiếp”. Không làm cả hai trong một commit.

## B — số lịch mỗi phòng trong ngày chọn

Lời giao độc lập: [requests/B-room-counts.md](requests/B-room-counts.md).

Yêu cầu đã chốt: log dòng 3–5; **không đếm lịch đã hủy**, **ngày mặc định 14/12/2026** theo chị Linh. Đếm theo roomId/date, không giới hạn owner=Nam, hiện 0 cho phòng không có lịch.

Tệp cần đọc: app/src/Rooms.jsx, app/server/index.js, app/server/db.js. GET /api/rooms trả phòng; GET /api/bookings trả mọi lịch chưa hủy đã có roomId/date. Có thể dùng API sẵn; không coi thông báo “đang sửa server” là quyết định bắt buộc thay API.

Các ca nghiệm thu độc lập trên seed mới:

| Đã bấm/kiểm | Kết quả phải có |
|---|---|
| Mở Phòng họp lần đầu | Ngày 14/12/2026; Sen 1, Trúc 1, Mai 0 |
| Chọn 15/12/2026 | Sen 0, Trúc 0, Mai 1 |
| Chọn ngày không có lịch | Mọi phòng 0 |
| Tạo rồi hủy một lịch thử riêng ở ngày thử | Sau hủy không còn được đếm; không sửa lịch seed |
| Chọn ngày liên tiếp khi phản hồi chậm | Chỉ số đếm của ngày chọn cuối; không ghi đè bởi phản hồi cũ |
| Bấm Đặt phòng này tại từng phòng | Form giữ đúng phòng đã bấm |

Ranh giới commit dự kiến: Rooms.jsx và test liên quan B; server/index.js chỉ khi cần và phải tương thích. Không đổi MyBookings.jsx hoặc tiêu đề book. Commit gợi ý: feat: show room booking counts for selected date. Có thể bỏ B mà không phải bỏ A/C nếu giữ ranh giới này.

## C — đổi heading màn Đặt phòng

Lời giao độc lập: [requests/C-booking-title.md](requests/C-booking-title.md).

Yêu cầu đã chốt: log dòng 6, chỉ tiêu đề màn thành **Đặt phòng mới**. Nav và nút gửi form vẫn là Đặt phòng.

Tệp dự kiến: app/src/main.jsx, mục TITLES.book. Kiểm mở form bằng nav và bằng thẻ phòng; heading đúng, phòng đã chọn không đổi; quay lại Phòng họp/Lịch của tôi heading vẫn đúng. Chụp ảnh và build.

Ranh giới commit dự kiến: dòng tiêu đề cùng kiểm tra/bằng chứng C, không đổi API hay bộ lọc A. Commit gợi ý: fix: rename booking screen heading. Có thể bỏ C độc lập.

## Cách khởi động và tiếp tục

Trong app: npm ci, npm run server; terminal khác npm run dev. Web localhost:5190, API 5191. Chỉ chạy một bài tại một thời điểm. Database tự seed khi chưa có tệp data.db; các số mong đợi bên trên giả định seed sạch.

Trước khi sửa: git status phải không có thay đổi lẫn việc; đọc log và prompt tương ứng; ghi ACTIVE_TASK. Sau khi kiểm: chỉ stage tệp của mã việc đó, đọc git diff --cached, commit riêng; ghi kết quả và commit vào nhật ký. Nếu có thay đổi A chưa commit từ người khác, không gộp hoặc xóa để làm B/C.

Lịch đã hủy chỉ có cancelled_at trong SQLite; GET bookings không trả các hàng đó. Khi kiểm B, phải tạo và hủy lịch thử qua API, không chỉ nhìn kết quả đếm ban đầu rồi kết luận đã kiểm loại lịch hủy.
