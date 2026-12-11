# Gỡ hội thoại Nam thành ba việc độc lập

## 1. Những việc đã chốt

Nguồn duy nhất cho yêu cầu thay đổi là [chat-log.md](chat-log.md). Báo cáo “đã thêm” của agent ở dòng 2 chưa được Nam mở web kiểm tra; dòng 5 chỉ là thông báo đang làm. Không coi hai thông báo đó là bằng chứng tính năng đã xong hoặc đã commit. Dựng lại trên starter-booking-app, không mang thay đổi của bài 05/07 vào.

| Mã | Việc | Dòng log | Điều đã chốt | Điều không thuộc việc |
|---|---|---|---|---|
| A | Tìm theo nội dung ở Lịch của tôi | 1, 2, 7, 8 | Có ô tìm; lọc ngay khi gõ; không phân biệt hoa/thường; không có kết quả hiện đúng “Không tìm thấy lịch phù hợp” theo chị Linh | Không tìm theo tên phòng/người đặt; không đổi API đếm lịch hoặc tiêu đề màn đặt |
| B | Số lịch mỗi phòng trong ngày chọn | 3, 4, 5 | Màn Phòng họp cho chọn ngày; ngày mặc định 14/12/2026; mỗi phòng hiện số lịch đúng ngày; không đếm lịch đã hủy theo chị Linh | Không tự chọn ngày hôm nay; không chỉ đếm lịch Nam; không mở rộng thống kê khác |
| C | Đổi tiêu đề màn Đặt phòng | 6 | Tiêu đề màn thành đúng “Đặt phòng mới” | Không đổi tên nút gửi form, nhãn điều hướng hay nghiệp vụ đặt phòng |

Các quyết định của chị Linh ở dòng 4 và 8 được giữ nguyên. Dòng 9 “Làm tiếp đi” không chỉ rõ A/B/C; đây là nguyên nhân cần chỉ định mã việc, điểm dừng và bằng chứng riêng.

Các giả định thực hiện cần ghi rõ: tìm A là tìm chuỗi con trong title, giữ dấu tiếng Việt, bỏ khoảng trắng thừa hai đầu từ khóa; B đếm mọi người đặt vì không có yêu cầu giới hạn người; C chỉ đổi heading. Các giả định này không thay đổi hai câu yêu cầu của chị Linh.

## 2. Ít nhất hai cách tổ chức hội thoại

So sánh cho cùng ba việc A/B/C, làm tuần tự bởi một người; số lần giải thích lại là ước lượng thao tác, không phải số đo hiệu suất thực tế.

| Tiêu chí | Cách 1: một hội thoại, từng gói A → B → C có kiểm tra và commit riêng | Cách 2: ba hội thoại riêng A, B, C dùng cùng bản brief |
|---|---|---|
| Dễ kiểm | Tốt nếu chỉ một mã việc đang hoạt động; đọc diff và tiêu chí của việc đó trước commit | Rất tốt: mỗi hội thoại gắn một checklist và một diff; vẫn phải kiểm khi ghép mã |
| Dễ bỏ một việc | Tốt nếu commit không trộn; revert commit tương ứng. B/C chưa làm thì chỉ bỏ khỏi kế hoạch | Rất tốt ở mức hội thoại; vẫn cần commit tách biệt để bỏ phần mã, không chỉ xóa chat |
| Số lần phải giải thích lại | Khoảng 0 lần nhắc lại toàn bộ ngoài lần mở đầu; cần một lời giao riêng mỗi lượt | Khoảng 2 lần cấp lại bối cảnh cho hội thoại thứ hai và ba; brief chung giảm công chép |
| Nguy cơ lẫn việc | Cao nếu chỉ nói “làm tiếp”; giảm bằng mã việc, phạm vi cấm và điểm dừng commit | Thấp trong từng hội thoại; có nguy cơ hai phiên cùng sửa file nếu chạy song song |

Một lựa chọn khác là một hội thoại điều phối cùng các phiên triển khai riêng; có ích khi nhiều người làm đồng thời nhưng tốn công đồng bộ và chưa cần cho ba thay đổi nhỏ này.

## 3. Cách chọn và ranh giới làm việc

Chọn **cách 1 — một hội thoại, làm từng gói tuần tự**, vì chỉ có ba việc nhỏ cùng starter và lượt nộp này chỉ cần làm một việc. Cách này tiết kiệm cấp lại bối cảnh, miễn không lặp sai lầm “ba việc đan nhau”. Mỗi lượt phải ghi mã việc đang làm, đưa tiêu chí kiểm cụ thể và dừng sau commit; không chuyển sang việc khác chỉ vì vừa sửa chung một file.

Lượt hiện tại: **ACTIVE_TASK=A**. B và C là NOT_STARTED, chỉ bàn giao. Có ba lời giao riêng ở [A](requests/A-search.md), [B](requests/B-room-counts.md), [C](requests/C-booking-title.md). Không có ba nhánh hoặc ba phiên chạy song song.

Tạo commit nền chứa starter và tài liệu phân tích trước; commit kế tiếp chỉ triển khai A cùng kiểm tra/bằng chứng của A. B/C không có mã triển khai trong commit A. Muốn bỏ A thì revert đúng commit A sau khi xem diff; nền và tài liệu bàn giao vẫn còn.

Điều kiện chuyển sang B hoặc C: người giao chỉ rõ mã việc, đọc lời giao tương ứng trong handoff, làm/kiểm/commit riêng. “Làm tiếp” một mình chưa đủ để thay đổi mã việc đang hoạt động.
