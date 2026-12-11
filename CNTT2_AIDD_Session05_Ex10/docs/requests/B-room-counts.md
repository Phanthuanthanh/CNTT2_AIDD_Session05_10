# Lời giao B — đếm lịch theo phòng/ngày (chưa triển khai)

```text
ACTIVE_TASK=B. Đọc docs/chat-log.md dòng 3–5 và docs/handoff.md. Chỉ thêm số lịch mỗi phòng trên màn Phòng họp theo một ngày người dùng chọn được. Ngày mặc định phải là 2026-12-14, hiển thị tương ứng 14/12/2026; đây là yêu cầu của chị Linh, không đổi sang hôm nay. Mỗi thẻ phòng phải có số lịch của đúng phòng và đúng ngày; không đếm lịch đã hủy, đếm mọi người đặt, phòng không có lịch hiện 0.

Đọc API hiện có trước. GET /api/bookings đã bỏ lịch hủy và trả roomId/date của tất cả người đặt; có thể tính số từ dữ liệu đó. Nếu cần bổ sung endpoint/trường đếm, giữ hợp đồng cũ tương thích, dùng tham số ngày và điều kiện cancelled_at IS NULL. Lời “đang sửa server” trong log không bắt buộc phải sửa server nếu API cũ đủ đáp ứng. Không thay seed để làm ảnh đẹp.

Giữ tên/sức chứa/nút đặt từng phòng đúng API. Giữ nguyên tính năng tìm của A nếu đã có và tiêu đề màn Đặt phòng; không làm C. Kiểm tra ngày mặc định 14/12/2026 (seed: Sen 1, Trúc 1, Mai 0), đổi 15/12/2026 (Sen 0, Trúc 0, Mai 1), ngày không có lịch (mọi phòng 0), tạo rồi hủy một lịch thử để xác nhận số đếm không gồm lịch hủy. Thử đổi ngày nhanh nếu có request theo ngày. Đối chiếu UI với API thật, chụp ảnh, build và commit riêng B. Không gộp A/C vào commit; chưa push nếu chưa được yêu cầu.
```
