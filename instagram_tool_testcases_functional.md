# Test Cases – Chức năng chính (Phần 5)

Tài liệu này chứa test case cho các **chức năng chính** của hệ thống (Phần 5: Yêu cầu chức năng chi tiết).

---

## 1. Quản lý tài khoản Instagram (ACC-01)

### 1.1. Thêm tài khoản mới

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_ACC_01 | Thêm tài khoản mới thành công qua OAuth | Hệ thống đã cấu hình app Instagram/Meta; user đã đăng nhập hệ thống | 1. Vào màn hình “Thêm tài khoản IG”  2. Nhấn “Kết nối bằng Instagram”  3. Trên popup IG, đăng nhập tài khoản hợp lệ  4. Chấp nhận quyền truy cập | Tài khoản mới xuất hiện trong danh sách với trạng thái `Active`, hiển thị đúng avatar, username |
| TC_ACC_02 | User hủy quá trình ủy quyền | Như TC_ACC_01 | 1. Vào “Thêm tài khoản IG”  2. Nhấn “Kết nối bằng Instagram”  3. Trên popup IG, nhấn Cancel / đóng tab | Hệ thống hiển thị thông báo “Kết nối bị hủy”; không có tài khoản mới nào được thêm |
| TC_ACC_03 | Lỗi khi app IG không trả token hợp lệ | App IG bị cấu hình sai hoặc trả lỗi | 1. Thực hiện quy trình kết nối  2. IG trả về lỗi (vd: redirect sai, app bị block) | UI hiển thị thông báo lỗi rõ ràng (không treo), không thêm tài khoản vào DB, log server ghi lại chi tiết lỗi |

### 1.2. Danh sách tài khoản & trạng thái

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_ACC_04 | Hiển thị danh sách tài khoản | Đã có ≥ 1 tài khoản IG `Active` trong DB | 1. Vào màn “Danh sách tài khoản” | Bảng hiển thị đúng mỗi tài khoản: avatar, username, tên hiển thị, trạng thái |
| TC_ACC_05 | Disable tài khoản | Có tài khoản đang `Active` | 1. Vào danh sách  2. Bấm nút “Disable” với 1 tài khoản  3. Xác nhận | Trạng thái tài khoản đổi sang `Disabled`; tài khoản này không còn xuất hiện trong danh sách chọn khi tạo post/story/job |
| TC_ACC_06 | Refresh thông tin tài khoản (follower, avatar) | Tài khoản `Active`, token còn hạn | 1. Vào danh sách  2. Bấm “Refresh” trên 1 tài khoản | Hệ thống gọi API, cập nhật số follower, avatar mới (nếu có), không lỗi |

### 1.3. Làm mới token

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_ACC_07 | Làm mới token khi gần hết hạn | Token của tài khoản sắp hết hạn (giả lập) | 1. Vào chi tiết tài khoản  2. Nhấn “Làm mới token”  3. Thực hiện lại quy trình ủy quyền | Token mới được lưu, trạng thái tài khoản vẫn `Active`, log lưu lại thời gian refresh |
| TC_ACC_08 | Làm mới token nhưng user hủy | Như TC_ACC_07 | 1. Nhấn “Làm mới token”  2. Tại IG popup nhấn Cancel | Hệ thống hiển thị thông báo “Làm mới token thất bại / hủy”; token cũ vẫn giữ, trạng thái tài khoản không bị đổi |

---

## 2. Đăng bài (Post – POST-01)

### 2.1. Soạn bài & đăng ngay

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_POST_01 | Đăng bài với 1 ảnh, caption hợp lệ | Có ≥1 tài khoản IG `Active` | 1. Vào màn “Soạn bài post”  2. Chọn tài khoản  3. Upload 1 ảnh JPEG hợp lệ  4. Nhập caption bình thường  5. Chọn “Đăng ngay” | Hệ thống gọi API, hiển thị trạng thái `Đang đăng…` → `Thành công`; log lưu lại; bài xuất hiện trong danh sách post với trạng thái `Published` |
| TC_POST_02 | Đăng bài thiếu media (không chọn ảnh/video) | Có tài khoản IG | 1. Vào “Soạn bài post”  2. Chọn tài khoản  3. Không upload media  4. Chọn “Đăng ngay” | Hệ thống hiển thị lỗi “Vui lòng chọn ảnh/video”; không gọi API, không tạo bản ghi `Published` |
| TC_POST_03 | Upload media sai định dạng | File .exe hoặc định dạng không được IG cho phép | 1. Vào “Soạn bài post”  2. Chọn tài khoản  3. Upload file sai định dạng | Hệ thống hiển thị cảnh báo “Định dạng không hợp lệ”; không cho lưu/schedule |

### 2.2. Đặt lịch đăng (Schedule)

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_POST_04 | Đặt lịch post trong tương lai | Có tài khoản IG; scheduler đang chạy | 1. Vào “Soạn bài post”  2. Chọn tài khoản, media, caption  3. Chọn “Hẹn giờ”  4. Chọn thời gian > hiện tại  5. Lưu | Bản ghi post được tạo với trạng thái `Scheduled`; không gọi API ngay |
| TC_POST_05 | Scheduler đăng bài đúng giờ | Có post `Scheduled` với time gần hiện tại | 1. Chờ tới thời gian schedule  2. Kiểm tra log/screen | Scheduler lấy post `Scheduled`, gọi API đăng, trạng thái đổi thành `Published` hoặc `Failed` (nếu IG trả lỗi) |
| TC_POST_06 | Hủy lịch trước giờ đăng | Có 1 post `Scheduled` trong tương lai | 1. Vào danh sách post  2. Chọn post `Scheduled`  3. Nhấn “Hủy lịch” | Trạng thái đổi thành `Cancelled`; scheduler không còn xử lý post này nữa |

### 2.3. Quản lý danh sách bài đăng

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_POST_07 | Lọc danh sách theo trạng thái | Đã có post với nhiều trạng thái khác nhau | 1. Vào danh sách post  2. Chọn filter `Published` | Chỉ hiện các post có trạng thái `Published` |
| TC_POST_08 | Xem chi tiết bài đăng | Có post bất kỳ | 1. Vào danh sách  2. Click vào 1 dòng post | Hiển thị đầy đủ caption, danh sách media, thời gian đăng/schedule |

---

## 3. Đăng Story (STORY-01)

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_STORY_01 | Đăng Story ngay với ảnh hợp lệ | Có tài khoản IG `Active` | 1. Vào “Soạn Story”  2. Chọn tài khoản  3. Upload ảnh hợp lệ  4. Nhấn “Đăng ngay” | API được gọi; UI báo `Thành công`; log lưu lại; Story xuất hiện trong danh sách gần đây |
| TC_STORY_02 | Đặt lịch Story trong tương lai | Có scheduler | 1. Vào “Soạn Story”  2. Chọn tài khoản, upload media  3. Chọn “Hẹn giờ”, set giờ > now  4. Lưu | Story được lưu với trạng thái `Scheduled`; đến giờ scheduler gọi API, cập nhật trạng thái `Published`/`Failed` |
| TC_STORY_03 | Upload file quá dung lượng | Config giới hạn dung lượng (vd 20MB) | 1. Vào “Soạn Story”  2. Upload file video > 20MB | Hệ thống hiển thị thông báo “Dung lượng vượt quá giới hạn”; không cho lưu/đăng |

---

## 4. Tương tác like/share/follow (INT-01, INT-02)

### 4.1. Định nghĩa và hiển thị Task

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_INT_01 | Tạo Task từ Job manual (type LIKE_POST) | Có form tạo Job manual | 1. Vào “Tạo Job manual”  2. Nhập tên Job  3. Dán 3 dòng link post  4. Chọn type = LIKE_POST  5. Lưu | 1 Job mới được tạo; 3 Task được tạo với type = `LIKE_POST`, status = `PENDING` |
| TC_INT_02 | Màn danh sách Task hiển thị đúng | Đã có Job + Task | 1. Mở chi tiết Job  2. Xem bảng Task | Hiển thị đúng type, target, status `PENDING` cho từng Task |

### 4.2. Thực thi Job tương tác

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_INT_03 | Chạy Job like post với cấu hình delay | Có Job với 3 Task `LIKE_POST`, tài khoản IG `Active` | 1. Vào màn chạy Job  2. Chọn tài khoản IG  3. Cấu hình delay_min = 1s, delay_max = 2s  4. Nhấn “Bắt đầu” | Hệ thống xử lý từng Task: mỗi Task chuyển `PROCESSING` → `SUCCESS` (nếu API OK); giữa các task có delay ≈ 1–2s; Job cuối cùng `COMPLETED` |
| TC_INT_04 | Task lỗi do post target không tồn tại | Một Task có target URL sai | 1. Chạy Job bình thường | Task tương ứng nhận trạng thái `FAILED` với `error_message` phù hợp; các Task khác vẫn được xử lý bình thường |
| TC_INT_05 | Tạm dừng Job khi đang chạy | Có Job dài (≥ 10 Task) | 1. Bắt đầu chạy Job  2. Khi đang xử lý dở, nhấn “Tạm dừng” | Hệ thống hoàn thành Task hiện tại, dừng tại đó; status Job = `PAUSED`; các Task còn lại vẫn `PENDING` |
| TC_INT_06 | Dừng hẳn Job | Như trên | 1. Bấm “Dừng” khi Job đang chạy | Hệ thống dừng xử lý sau Task hiện tại; Job chuyển `STOPPED`; không còn Task nào được xử lý thêm |

---

## 5. Lấy Job từ nguồn bên ngoài (JOB-01)

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_JOB_01 | Import Job từ file CSV hợp lệ | File CSV đúng format (type, target) | 1. Vào “Import Job”  2. Chọn file CSV  3. Nhấn “Upload” | Job mới được tạo; số Task đúng = số dòng file; tất cả Task `PENDING`, type/target đúng |
| TC_JOB_02 | Import CSV với 1 số dòng lỗi | File có vài dòng thiếu type/target | 1. Import như TC_JOB_01 | Hệ thống tạo Job, bỏ qua dòng lỗi; hiển thị báo cáo số dòng lỗi + lý do; không crash |
| TC_JOB_03 | Đồng bộ Job từ API ngoài | Cấu hình sẵn URL/API key; mock API trả 5 nhiệm vụ | 1. Vào màn “Đồng bộ Job”  2. Nhấn “Sync” | Hệ thống gọi API; tạo Job với nguồn = `EXTERNAL_API`; 5 Task được tạo với data đúng |

---

## 6. Báo cáo – Thống kê (REP-01)

| TC ID | Mô tả | Tiền điều kiện | Bước thực hiện | Kết quả mong đợi |
|------|-------|----------------|----------------|------------------|
| TC_REP_01 | Xem báo cáo theo tài khoản IG | Đã có dữ liệu job, follower log | 1. Vào “Báo cáo theo tài khoản”  2. Chọn 1 tài khoản, chọn khoảng thời gian | Biểu đồ follower/time, số post, số job hiển thị đúng với dữ liệu DB |
| TC_REP_02 | Xem chi tiết 1 Job trên báo cáo | Đã có Job `COMPLETED` | 1. Vào “Báo cáo Job”  2. Click vào Job bất kỳ | Hiện tổng số Task, SUCCESS/FAILED, thời gian bắt đầu/kết thúc, tỉ lệ hoàn thành đúng |
| TC_REP_03 | Filter log chi tiết theo Job | Có log Task cho nhiều Job | 1. Vào “Log chi tiết”  2. Filter theo 1 Job cụ thể | Chỉ hiện log các Task thuộc Job đó |

