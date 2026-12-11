# Báo cáo S05 — Bài 10: Gỡ một hội thoại làm ba việc

- Lớp CNTT2; thư mục nộp: CNTT2_AIDD_Session05_Ex10.
- Repo nộp: https://github.com/Phanthuanthanh/CNTT2_AIDD_Session05_10, nhánh main; người dùng đã xem kết quả và yêu cầu push.
- Nền sản phẩm: starter-booking-app, không sao chép sản phẩm bài 05/07.
- Kết quả lượt này: **hoàn thành và kiểm A; B/C chỉ bàn giao theo đúng phạm vi đề**.
- Kiểm tra trình duyệt cuối: 2026-12-11T03:40:42.036Z UTC; Node.js 22.19.0, Chromium/Playwright.

## 1. Tách việc và các quyết định đã chốt

Đã đọc và giữ nguyên [log nguồn của Nam](docs/chat-log.md). Agent trong log báo đã làm ô tìm nhưng Nam chưa mở web kiểm; phần server mới là “đang sửa”. Vì chưa có commit và chưa được nghiệm thu, làm lại trên starter thay vì coi các câu báo cáo đó là kết quả đã đạt.

| Mã | Công việc | Các quyết định phải giữ | Nguồn |
|---|---|---|---|
| A | Tìm nội dung ở Lịch của tôi | Lọc ngay khi gõ; không phân biệt hoa/thường; không khớp phải hiện đúng “Không tìm thấy lịch phù hợp” | Dòng 1, 2, 7, 8 |
| B | Đếm số lịch mỗi phòng theo ngày chọn | Ngày mặc định 14/12/2026; bỏ lịch đã hủy; đếm đúng phòng/ngày | Dòng 3, 4, 5 |
| C | Đổi tiêu đề màn Đặt phòng | Heading thành “Đặt phòng mới”; không mở rộng thành đổi mọi nhãn/nút | Dòng 6 |

Hai yêu cầu của chị Linh ở dòng 4 và 8 vẫn có hiệu lực. Trong sản phẩm hiện tại, yêu cầu của Linh thuộc A đã được triển khai/kiểm; yêu cầu thuộc B được giữ trong lời giao và handoff, **không nhận là B đã làm xong**.

## 2. Hai cách tổ chức và lựa chọn

Đã so sánh ít nhất hai cách theo đủ bốn tiêu chí: dễ kiểm, dễ bỏ một việc, số lần giải thích lại, nguy cơ lẫn việc. [Bảng so sánh đầy đủ và các giả định](docs/analysis.md).

| Tiêu chí | Một hội thoại, gói việc tuần tự và commit riêng | Ba hội thoại A/B/C riêng |
|---|---|---|
| Dễ kiểm | Tốt nếu chỉ một mã việc hoạt động và kiểm diff từng lượt | Rất tốt, dễ theo checklist từng chat; vẫn phải kiểm khi ghép |
| Dễ bỏ một việc | Revert đúng commit; việc chưa làm chỉ bỏ khỏi kế hoạch | Dễ bỏ cuộc trao đổi; phần code vẫn cần commit riêng để bỏ |
| Giải thích lại | Khoảng 0 lần nhắc toàn bộ sau mở đầu, nhưng vẫn có prompt từng lượt | Khoảng 2 lần cấp lại bối cảnh cho hai chat sau, giảm bằng brief chung |
| Nguy cơ lẫn | Cao nếu tiếp tục nói chung chung; giảm bằng ACTIVE_TASK và điểm dừng commit | Thấp trong chat, nhưng có thể xung đột file nếu chạy song song |

Chọn **một hội thoại, làm từng gói tuần tự**, vì ba việc cùng starter, khối lượng nhỏ và đề chỉ yêu cầu hoàn thành một việc lượt này. Biện pháp bắt buộc: đánh dấu ACTIVE_TASK=A, không sửa B/C, kiểm và commit xong thì dừng. Lượt này không mở ba phiên song song hoặc giả ghi đã làm trong ba hội thoại mới; đề bài 10 không bắt buộc chọn cách ba hội thoại.

## 3. Lời giao và bàn giao

Đã viết lời giao riêng cho từng việc: [A — tìm nội dung](docs/requests/A-search.md), [B — đếm lịch/ngày](docs/requests/B-room-counts.md), [C — đổi heading](docs/requests/C-booking-title.md).

[docs/handoff.md](docs/handoff.md) bàn giao B/C với trạng thái NOT_STARTED, yêu cầu đã chốt, tệp cần đọc, cách chạy, ca nghiệm thu, ranh giới tệp/commit và câu lệnh tiếp tục có mã việc. Với B, ghi rõ không cần sửa server chỉ vì agent trước đã nói đang sửa: API có sẵn có thể đủ, nhưng kết quả vẫn phải đúng ngày và không gồm lịch hủy.

## 4. Việc A đã triển khai

Thêm ô Tìm theo nội dung trong MyBookings.jsx. Bộ lọc xét title, không phân biệt hoa/thường, bỏ khoảng trắng đầu/cuối và giữ dấu tiếng Việt. Lọc ngay khi gõ từ dữ liệu thật của Nam, không gọi API lại theo mỗi ký tự. Xóa từ khóa khôi phục danh sách và thứ tự ban đầu.

Không khớp hiện đúng chuỗi chị Linh yêu cầu. Chưa có lịch ban đầu, đang tải và API lỗi có trạng thái riêng. Khi đang có kết quả lọc, các nút đổi giờ, Giữ lại, xác nhận hủy vẫn dùng cơ chế cũ và đã kiểm bằng lịch thử riêng.

Trong mã sản phẩm, chỉ MyBookings.jsx thay đổi. [Đối chiếu hash phạm vi](evidence/scope-check.json) xác nhận Rooms.jsx, main.jsx, BookingForm.jsx, styles.css và server giữ nguyên. B chưa có bộ chọn ngày/số đếm, C vẫn là Đặt phòng họp; đây là ranh giới có chủ đích, không phải hai việc bị bỏ quên.

![Trước sửa chưa có ô tìm](evidence/01-before-search.png)

![Sau sửa tìm DEMO](evidence/03-search-DEMO.png)

## 5. Kiểm tra và bằng chứng

**16 kiểm tra đạt**, build thành công. Các thao tác được agent thực hiện bằng trình duyệt tự động, không ghi nhận người nộp đã tự bấm tay.

| STT | Đã bấm/kiểm gì | Kết quả | Nguồn dữ liệu | Bằng chứng |
|---|---|---|---|---|
| 1 | Mở Lịch của tôi, ô tìm trống; đối chiếu thẻ với GET bookings của Nam. | Đạt | Web/API thật | [Ảnh 02](evidence/02-search-all.png) |
| 2 | Gõ D rồi EMO, chưa Enter hoặc bấm tìm; danh sách lọc ngay. | Đạt | Web/API thật | [Ảnh 03](evidence/03-search-DEMO.png) |
| 3 | Đổi DEMO thành demo; cả hai đều tìm thấy Demo cho khách. | Đạt | Web/API thật | [Ảnh 03](evidence/03-search-DEMO.png), [Ảnh 04](evidence/04-search-demo.png) |
| 4 | Gõ hỌP, tìm đúng Họp nhóm tuần, giữ dấu tiếng Việt. | Đạt | Web/API thật | [Ảnh 05](evidence/05-search-hOP.png) |
| 5 | Gõ từ khóa có khoảng trắng hai đầu, vẫn tìm DEMO. | Đạt | Web/API thật | [JSON](evidence/verification-results.json) |
| 6 | Gõ từ khóa không khớp; xác nhận đúng chuỗi Không tìm thấy lịch phù hợp. | Đạt | Web/API thật | [Ảnh 06](evidence/06-no-match.png) |
| 7 | Xóa từ khóa, danh sách và thứ tự ban đầu được khôi phục. | Đạt | Web/API thật | [Ảnh 02](evidence/02-search-all.png) |
| 8 | Tìm tên phòng Phòng Sen và người Nam không ra vì không nằm trong nội dung; kiểm không gọi API lại khi gõ. | Đạt | Web/API thật | [Ảnh 06](evidence/06-no-match.png) |
| 9 | Tạo lịch Nam/Hà có cùng từ khóa và hủy một lịch Nam; mở lại, tìm ReVIEW sEARCH chỉ thấy lịch Nam còn hiệu lực. | Đạt | Web/API thật | [Ảnh 07](evidence/07-fixture-filter.png) |
| 10 | Trong kết quả lọc, đổi lịch thử sang 10:30–11:30; API 200 và từ khóa vẫn giữ nguyên. | Đạt | Web/API thật | [Ảnh 08](evidence/08-filtered-reschedule.png) |
| 11 | Thử Giữ lại rồi xác nhận hủy kết quả lọc; API 200, thẻ mất và hiện thông báo không khớp. | Đạt | Web/API thật | [Ảnh 09](evidence/09-filtered-cancel.png) |
| 12 | Mở Phòng họp: chưa có bộ chọn ngày/số lịch; bấm đặt phòng Sen: heading vẫn Đặt phòng họp và đúng ID phòng. | Đạt | Web/API thật | [Ảnh 10](evidence/10-B-not-implemented.png), [Ảnh 11](evidence/11-C-not-implemented.png) |
| 13 | Mô phỏng GET Nam=[]: ô trống hiện chưa có lịch; khi gõ demo, hiện đúng không tìm thấy lịch phù hợp. | Đạt | Mô phỏng | [Ảnh 12](evidence/12-no-bookings.png) |
| 14 | Mô phỏng GET Nam=503; lỗi tải không bị trình bày thành không có lịch hoặc tìm không ra. | Đạt | Mô phỏng | [Ảnh 13](evidence/13-api-error.png) |
| 15 | Giữ chậm GET thật để thấy trạng thái đang tải, sau đó cho phản hồi qua. | Đạt | Trì hoãn phản hồi thật | [Ảnh 14](evidence/14-loading.png) |
| 16 | Ở 390px tìm demo; không tràn ngang, không có lỗi JavaScript không được xử lý. | Đạt | Web/API thật | [Ảnh 15](evidence/15-mobile-search.png) |

[Log verify](evidence/verify-output.txt), [kết quả chi tiết](evidence/verification-results.json), [log build](evidence/build-output.txt). Build Vite 7.1.5 thành công với 31 modules; không dùng build thay cho kiểm hành vi.

Các ca tìm DEMO/demo, hỌP, không khớp và xóa từ khóa chạy với API/SQLite thật. Đã tạo lịch thử của Nam/Hà có cùng từ khóa và một lịch Nam đã hủy để kiểm không lộ dữ liệu ngoài màn cá nhân; đổi giờ/hủy kết quả lọc cũng dùng API thật. Chỉ ca danh sách rỗng, HTTP 503 và phản hồi chậm có mô phỏng rõ ràng.

Lịch thử được hủy bằng API trong finally; các hàng đã hủy vẫn nằm trong SQLite, nhưng danh sách lịch hoạt động khôi phục đúng trước kiểm. [GET ban đầu](evidence/api-before.json), [fixture thật](evidence/api-test-fixtures.json), [GET sau dọn](evidence/api-after-cleanup.json), [xác nhận không đổi seed](evidence/cleanup-results.json).

## 6. Commit riêng và khả năng bỏ A

Commit nền: **f3db191**, tiêu đề chore: add starter and separate Ex10 work into A B C. Commit này chứa starter, phân tích, ba lời giao và handoff, chưa có tính năng A/B/C.

Commit tính năng tiếp theo có tiêu đề **feat: add title search to My bookings**, chỉ triển khai A cùng kiểm thử, bằng chứng và nhật ký của A. Đọc git log -2 và git show --stat HEAD để xem mã commit thực tế. Diff source giữa hai commit chỉ có MyBookings.jsx. Các dependency Playwright phục vụ kiểm đã nằm ở commit nền; npm run verify được bổ sung cho A.

Nếu muốn bỏ A về nền: xem diff trước rồi revert đúng commit A; không cần bỏ các lời giao/handoff B/C. Khi B/C được thực hiện sau, phải có kiểm tra và commit riêng, không gộp chúng vào commit A. Không chạy revert trên nhánh hiện tại trong lượt này vì người dùng đang cần xem sản phẩm A đã hoàn thành.

## 7. Đối chiếu yêu cầu nộp và kết luận

| Yêu cầu đề | Trạng thái |
|---|---|
| Tách các việc và điều đã chốt | Đã có bảng A/B/C, dẫn dòng log |
| Ít nhất hai cách tổ chức, so sánh bốn tiêu chí | Đã có trong analysis và báo cáo |
| Chọn một cách, viết lời giao từng việc | Đã chọn làm tuần tự, có ba prompt độc lập |
| Làm và commit một việc | A đã kiểm đạt, được tách khỏi commit nền |
| Viết docs/handoff.md cho hai việc còn lại | Có B/C, trạng thái chưa bắt đầu và đủ ca tiếp tục |
| Sản phẩm, ai-log theo mẫu, ảnh evidence | Đủ trong CNTT2_AIDD_Session05_Ex10 |
| Link GitHub | Người dùng đã yêu cầu push bộ bài lên nhánh main của repo bài 10 |

Tất cả phần làm bài trong phạm vi lượt này đã hoàn thành. B/C không phải hai việc cần tự làm tiếp để “xong bài”: đề yêu cầu làm một việc và bàn giao hai việc còn lại. [Ai-log](ai-log.md) ghi các thao tác và giới hạn; không tuyên bố đã kiểm B/C như tính năng đã có, không thay đổi repo bài 05/07.
