# CNTT2 — AIDD Session 05 — Bài 10

- [Phân tích ba việc và hai cách tổ chức hội thoại](docs/analysis.md)
- [Lời giao A](docs/requests/A-search.md), [B](docs/requests/B-room-counts.md), [C](docs/requests/C-booking-title.md)
- [Bàn giao B/C](docs/handoff.md)
- [Nhật ký](ai-log.md)
- [Báo cáo kết quả và ảnh kiểm chứng](bao-cao.md)

Lượt này chỉ triển khai A: tìm nội dung ở Lịch của tôi. B/C chưa triển khai theo đúng yêu cầu làm và commit một việc của đề.

Kết quả đã chạy: 16 kiểm tra đạt, build thành công; các lịch thử đã hủy và dữ liệu seed giữ nguyên. Commit nền chỉ có starter/tài liệu; commit tính năng tiếp theo chỉ làm A cùng kiểm tra và bằng chứng của A.

Chạy trong app với Node.js 22.13 trở lên: npm ci, npm run server; terminal thứ hai npm run dev. Web http://localhost:5190, API cổng 5191. Không chạy bài khác cùng cổng. Database tự tạo từ seed.

Để kiểm lại, giữ API/web đang chạy, mở terminal thứ ba tại app:

```powershell
npx playwright install chromium
npm run verify
npm run build
```

Verify tạo lịch thử qua API thật, kiểm đổi giờ/hủy trên kết quả tìm rồi hủy các lịch thử còn hoạt động. Các hàng đã hủy vẫn ở SQLite; không xóa hay sửa lịch seed. Ca rỗng/lỗi/chậm được mô phỏng riêng và ghi rõ trong kết quả.

Kiểm ranh giới commit tại thư mục gốc repo:

```powershell
git log -2 --oneline
git show --stat HEAD
git diff HEAD^ HEAD -- CNTT2_AIDD_Session05_Ex10/app/src
```

Diff mã sản phẩm chỉ được thay MyBookings.jsx cho A. Lời giao và handoff B/C nằm trong docs, không đồng nghĩa B/C đã được triển khai.

Repository nộp: https://github.com/Phanthuanthanh/CNTT2_AIDD_Session05_10, nhánh main. Sau khi xem kết quả, người dùng đã yêu cầu push bộ bài. Commit triển khai A là 61844df; commit nền là f3db191. Cập nhật trạng thái nộp chỉ sửa tài liệu, không triển khai thêm B/C.
