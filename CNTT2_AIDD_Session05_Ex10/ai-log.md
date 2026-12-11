# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 — phân tích, trước triển khai | “làm bài tiếp nhé” và “làm x báo cáo những cv đã làm thanhf công chưa để t xem và t bảo push lên nhé https://github.com/Phanthuanthanh/CNTT2_AIDD_Session05_10”, kèm đề bài Ex10. Log nguồn được giữ nguyên tại docs/chat-log.md. | Tách A tìm kiếm, B đếm lịch theo ngày, C đổi heading; so sánh hai cách tổ chức, chọn một hội thoại làm từng gói tuần tự. Soạn ba lời giao và handoff B/C. | Đối chiếu từng dòng log, giữ hai yêu cầu chị Linh; chưa coi lời agent trong log là kiểm thử đã đạt. |
| 2 — lượt triển khai A trong cùng hội thoại | Lời giao có phạm vi được [chép nguyên văn tại docs/requests/A-search.md](docs/requests/A-search.md), đánh dấu ACTIVE_TASK=A; B/C chưa bắt đầu. Đây là lời giao agent soạn từ yêu cầu, không ghi nhận người nộp đã tự gõ một prompt khác. | Thêm tìm title không phân biệt hoa/thường, lọc khi gõ, chuỗi không khớp đúng lời chị Linh, phân biệt tải/rỗng/lỗi; giữ thao tác đổi giờ/hủy. Chỉ thay một component sản phẩm MyBookings.jsx. | 16 kiểm tra trình duyệt đạt với API thật và các ca mô phỏng được chỉ rõ; kiểm đổi giờ/hủy trên lịch thử; build thành công. [JSON kết quả](evidence/verification-results.json), [log verify](evidence/verify-output.txt), [log build](evidence/build-output.txt). |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

Không phát hiện việc A làm lệch trong các ca đã kiểm. Đã kiểm:

- Nội dung và phạm vi: gõ D rồi EMO lọc ngay, DEMO/demo cùng kết quả, hỌP tìm Họp nhóm tuần; tên phòng/người đặt không bị coi là nội dung; xóa từ khóa khôi phục danh sách.
- Yêu cầu chị Linh: từ khóa không khớp hiện đúng “Không tìm thấy lịch phù hợp”; không nhầm với chưa có dữ liệu hoặc API lỗi.
- Hồi quy A: lọc không làm lộ lịch Hà/lịch đã hủy; đổi giờ, Giữ lại và xác nhận hủy trên kết quả lọc dùng API thật đều đạt. Chỉ dùng lịch thử có tiền tố riêng, [dọn dữ liệu thành công](evidence/cleanup-results.json).
- Không lẫn B/C: kiểm UI phòng chưa có bộ chọn ngày/số đếm; heading form vẫn Đặt phòng họp. So sánh nguồn trong [scope-check.json](evidence/scope-check.json) xác nhận Rooms, main, BookingForm và server không đổi.

Lời báo “đã thêm ô tìm” trong log đầu vào chưa được Nam kiểm, nên được xem là việc chưa nghiệm thu và đã làm lại trên starter. Hai việc B/C chỉ bàn giao, không ghi giả là đã hoàn thành. Lượt này dùng một hội thoại làm tuần tự theo cách đã chọn; không tuyên bố đã mở ba hội thoại mới.

Kết quả phản ánh thao tác Playwright do agent thực hiện, không ghi nhận người nộp tự bấm tay. Các ca rỗng/lỗi/chậm là mô phỏng riêng; các ca tìm trên seed, lịch thử và đổi giờ/hủy dùng API/SQLite thật.
