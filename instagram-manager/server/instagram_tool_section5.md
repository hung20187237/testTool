# 5. Yêu cầu chức năng chi tiết

## 5.1. Quản lý tài khoản Instagram (ACC-01)

### Mục tiêu
Kết nối tài khoản Instagram với hệ thống để có thể thao tác đăng bài, đăng Story, thực hiện các job tương tác (like, share, follow) một cách an toàn.

### Chức năng chi tiết

#### 5.1.1. Thêm tài khoản mới
- Người dùng nhập:
  - Tên hiển thị (label nội bộ, dùng để phân biệt khi có nhiều tài khoản).
  - Cách kết nối:
    - Qua OAuth / Instagram Graph API (khuyến nghị).
- Hệ thống xử lý:
  - Điều hướng người dùng sang trang đăng nhập/ủy quyền của Instagram/Meta.
  - Nhận lại token truy cập (access token) và các thông tin cần thiết (ID tài khoản, username…).
  - Lưu trữ token đã mã hóa trong CSDL.
  - Kiểm tra quyền (scope) được cấp:
    - Quyền đăng bài.
    - Quyền đọc thông tin cơ bản, insights (nếu cần).
- Kết quả:
  - Thêm một record tài khoản mới trong CSDL với trạng thái `Active` nếu kết nối thành công.
  - Nếu kết nối thất bại (token không hợp lệ, user từ chối ủy quyền, lỗi mạng...), hiển thị thông báo lỗi chi tiết.

#### 5.1.2. Danh sách tài khoản
- Màn hình hiển thị:
  - Avatar Instagram.
  - Username.
  - Tên hiển thị nội bộ.
  - Trạng thái kết nối: `Active` / `Token expired` / `Error`.
  - Thông tin tóm tắt (optional):
    - Số lượng follower hiện tại.
    - Số lượng bài đã đăng.
- Hành động hỗ trợ:
  - **Refresh** thông tin tài khoản (gọi API để cập nhật số follower, avatar…).
  - **Enable/Disable** tài khoản:
    - Khi `Disable`, hệ thống không được phép sử dụng tài khoản đó để thực thi job.

#### 5.1.3. Làm mới token (Refresh token)
- Hệ thống theo dõi ngày hết hạn token:
  - Khi gần đến hạn (ví dụ trước 7 ngày), hiển thị cảnh báo cho người dùng.
- Quy trình người dùng:
  - Bấm nút “Làm mới token”.
  - Được chuyển hướng sang quy trình ủy quyền lại của Instagram.
- Hệ thống cập nhật token mới và ghi log (thời gian, user thực hiện).

---

## 5.2. Đăng bài (Post lên feed) (POST-01)

### Mục tiêu
Cho phép người dùng soạn bài, upload ảnh/video và đăng ngay hoặc hẹn giờ lên feed Instagram của tài khoản đã kết nối.

### Chức năng chi tiết

#### 5.2.1. Soạn bài mới
- Màn hình soạn bài:
  - Chọn **tài khoản Instagram** (combo/select từ danh sách ACC-01).
  - Nhập **caption**:
    - Hỗ trợ emoji.
    - Hỗ trợ @tag, #hashtag ở dạng text thuần.
  - Upload **ảnh/video**:
    - Cho phép chọn từ máy (drag & drop hoặc nút `Upload`).
    - Kiểm tra định dạng & dung lượng file:
      - Chỉ cho upload định dạng Instagram cho phép (JPEG/PNG/MP4…).
- Xem **preview**:
  - Mô phỏng giao diện post Instagram:
    - Thumbnail ảnh/video.
    - Caption thu gọn (có thể bấm “Xem thêm” trong preview).

#### 5.2.2. Lịch đăng bài (schedule)
- Tùy chọn khi soạn bài:
  - **Đăng ngay (Post now)**:
    - Hệ thống gọi API đăng bài ngay lập tức.
    - Hiển thị trạng thái: `Đang đăng…` → `Thành công` hoặc `Thất bại`.
  - **Hẹn giờ đăng (Schedule)**:
    - Chọn ngày, giờ cụ thể (date-time picker).
    - Hệ thống lưu bản nháp bài viết và thiết lập lịch trong CSDL.
- Bộ xử lý lịch (scheduler):
  - Chạy theo chu kỳ (vd: mỗi phút):
    - Tìm những bài có `time_scheduled <= now` & `status = Scheduled`.
    - Gọi API đăng bài lên Instagram.
    - Cập nhật trạng thái:
      - `Published` nếu thành công.
      - `Failed` nếu lỗi (ghi rõ mã lỗi, message API).

#### 5.2.3. Quản lý danh sách bài đăng
- Màn hình danh sách:
  - Bộ lọc theo:
    - Tài khoản.
    - Trạng thái: `Published` / `Scheduled` / `Failed` / `Draft`.
    - Khoảng thời gian.
  - Hiển thị cột cơ bản:
    - Ảnh thumbnail.
    - Caption (rút gọn).
    - Thời gian đăng / thời gian dự kiến đăng.
    - Trạng thái hiện tại.
- Hành động:
  - **Xem chi tiết** bài đăng:
    - Đầy đủ caption.
    - Danh sách media (nếu nhiều ảnh/video).
  - **Hủy lịch** (đối với bài `Scheduled`):
    - Chuyển trạng thái sang `Cancelled`.
  - **Chỉnh sửa** caption / thời gian:
    - Chỉ cho sửa nếu chưa đăng (`Scheduled`, `Draft`).
  - **Tạo lại / clone** bài đăng:
    - Tạo một bài mới từ nội dung có sẵn để chỉnh sửa nhỏ rồi đăng lại.

#### 5.2.4. Template caption & hashtag (optional)
- Module quản lý template:
  - Tạo/sửa/xóa template caption.
  - Mỗi template gồm:
    - Tên template.
    - Nội dung caption mẫu.
    - Bộ hashtag mẫu.
- Khi soạn bài:
  - Người dùng chọn template → tự động fill nội dung caption theo template.
  - Cho phép chỉnh sửa trước khi lưu/schedule.

---

## 5.3. Đăng Story (STORY-01)

### Mục tiêu
Cho phép người dùng upload Story (ảnh/video) lên tài khoản Instagram đã kết nối, có thể đăng ngay hoặc hẹn giờ (nếu API hỗ trợ).

### Chức năng chi tiết

#### 5.3.1. Soạn Story
- Màn hình soạn Story:
  - Chọn **tài khoản Instagram**.
  - Upload **ảnh/video**:
    - Kiểm tra định dạng & dung lượng.
    - Có thể giới hạn tỷ lệ khung hình (nếu cần).
  - Optional: thêm text overlay đơn giản (nếu muốn làm hậu kỳ nhẹ trên tool).
- Preview:
  - Hiển thị Story ở dạng khung dọc (9:16) để người dùng hình dung.

#### 5.3.2. Đăng ngay / Hẹn giờ
- **Đăng ngay**:
  - Gọi API upload Story ngay lập tức.
  - Ghi log trạng thái.
- **Hẹn giờ**:
  - Chọn ngày, giờ.
  - Lưu lại trong CSDL như một `StorySchedule`.
  - Scheduler sẽ:
    - Đến giờ → thực hiện upload.
    - Cập nhật trạng thái: `Published` / `Failed`.

#### 5.3.3. Danh sách Story gần đây
- Màn hình danh sách:
  - Hiển thị các Story đã đăng trong 24-48h gần nhất (tùy API support).
  - Thông tin hiển thị:
    - Thumbnail.
    - Thời gian đăng.
    - Trạng thái (ví dụ: “đã hết hạn xem” nếu Story đã quá 24h, optional).
- Không bắt buộc phải hiển thị số view, reply (vì phụ thuộc API).

---

## 5.4. Hỗ trợ like (tim), share post, follow (INT-01, INT-02)

### Mục tiêu
Cho phép người dùng thực hiện các hành động tương tác (like, share, follow) với danh sách mục tiêu đã được chuẩn bị (job), theo cách **có kiểm soát**, tránh spam, đảm bảo tuân thủ giới hạn API và điều khoản Instagram.

### 5.4.1. Định nghĩa Task tương tác (INT-01)

Mỗi **Task (nhiệm vụ)** tương tác gồm các thuộc tính:
- `task_id`: ID duy nhất.
- `type`: loại tác vụ, ví dụ:
  - `LIKE_POST`
  - `FOLLOW_USER`
  - `SHARE_POST`
- `target`:
  - Nếu `LIKE_POST` / `SHARE_POST`: chứa `post_url` hoặc `post_id`.
  - Nếu `FOLLOW_USER`: chứa `username` hoặc `user_id`.
- `job_id`: tham chiếu tới Job chứa task này.
- `account_id`: tài khoản Instagram sẽ dùng để thực hiện task (có thể gán khi chạy).
- `status`: `PENDING` / `PROCESSING` / `SUCCESS` / `FAILED` / `SKIPPED`.
- `error_message`: thông tin lỗi (nếu có).

### 5.4.2. Giao diện danh sách Task
- Màn hình hiển thị task theo Job:
  - Tên Job, nguồn Job (manual/file/API).
  - Bảng task:
    - STT, Type, Target, Status, Error, Thời gian thực hiện.
- Bộ lọc:
  - Theo Type.
  - Theo Status.
  - Theo account được gán.

### 5.4.3. Thực thi Job tương tác (INT-02)
- Người dùng chọn:
  - **Tài khoản Instagram** dùng để chạy job.
  - Một hoặc nhiều Job (hoặc subset task) cần thực thi.
- Thiết lập cấu hình an toàn:
  - `max_tasks_per_run`: số task tối đa xử lý trong 1 lần chạy (vd: 50).
  - `delay_min`, `delay_max`: khoảng delay ngẫu nhiên giữa 2 task (vd: 10–60s).
  - Optional: giới hạn theo loại hành động (vd: tối đa 20 follow/ngày).

#### Luồng xử lý khi bấm “Bắt đầu”
1. Hệ thống đặt trạng thái job là `IN_PROGRESS`.
2. Lần lượt lấy task `PENDING`:
   - Cập nhật task sang `PROCESSING`.
   - Gọi API tương ứng:
     - `LIKE_POST` → API like bài viết.
     - `FOLLOW_USER` → API follow user.
     - `SHARE_POST` → API chia sẻ post (nếu chính thức hỗ trợ, ví dụ share lên Story).
   - Nếu thành công:
     - Đặt trạng thái task `SUCCESS`, lưu `executed_at`.
   - Nếu thất bại:
     - Đặt trạng thái `FAILED`, ghi `error_message`.
3. Sau mỗi task, **sleep** một khoảng ngẫu nhiên trong `[delay_min, delay_max]` để tránh spam.
4. Nếu user bấm **“Tạm dừng”**:
   - Hệ thống dừng vòng xử lý sau khi hoàn thành task hiện tại.
   - Job ở trạng thái `PAUSED`.
5. Nếu user bấm **“Dừng hẳn”**:
   - Hệ thống ngừng ngay sau task hiện tại.
   - Các task `PENDING` còn lại giữ nguyên, job có thể chuyển về `STOPPED`.

#### Kết thúc Job
- Khi không còn task `PENDING`:
  - Đánh dấu Job `COMPLETED`.
- Ghi log tổng quan:
  - Tổng số task.
  - Số task SUCCESS/FAILED.
  - Tổng thời gian chạy.

> Lưu ý: hệ thống cần cơ chế tránh việc gọi API quá nhanh hoặc vượt quá quota/ngày do Instagram giới hạn.

---

## 5.5. Lấy Job từ các trang tương tác / nguồn bên ngoài (JOB-01)

### Mục tiêu
Cung cấp cơ chế linh hoạt để **tạo Job** (tập hợp các Task tương tác) từ nhiều nguồn khác nhau: nhập tay, import file, hoặc đồng bộ từ dịch vụ bên ngoài.

### 5.5.1. Tạo Job thủ công (Manual)
- Màn hình tạo Job:
  - Nhập:
    - Tên Job.
    - Mô tả ngắn (optional).
  - Vùng nhập danh sách:
    - Người dùng dán danh sách link bài post hoặc username:
      - Mỗi dòng một target.
  - Chọn loại tác vụ mặc định (ví dụ: Like post, Follow user…).
- Hệ thống xử lý:
  - Parse từng dòng thành 1 Task.
  - Gán `type` = loại tác vụ đã chọn.
  - Tạo record Job và list Task tương ứng trong DB.
- Kết quả:
  - Job mới ở trạng thái `NEW` với các Task `PENDING`.

### 5.5.2. Import Job từ file (CSV/Excel)
- Hỗ trợ định dạng file:
  - CSV.
  - Excel (XLSX).
- Cấu trúc file (ví dụ):
  - Cột `type`: `LIKE_POST`, `FOLLOW_USER`, `SHARE_POST`.
  - Cột `target`: URL post hoặc username.
- Quy trình:
  - Người dùng upload file.
  - Hệ thống đọc từng dòng:
    - Validate dữ liệu (type hợp lệ, target không rỗng…).
    - Tạo Task tương ứng.
  - Tạo 1 Job mới hoặc cho phép gán vào Job đã tồn tại.
- Xử lý lỗi:
  - Nếu dòng nào lỗi, ghi log & cho phép export danh sách lỗi.

### 5.5.3. Đồng bộ Job từ trang tương tác (API bên ngoài)
- Cấu hình nguồn bên ngoài (nếu có):
  - URL API.
  - Phương thức gọi (GET/POST).
  - API key / token (nếu cần).
  - Mapping field: xác định trường nào là type, target…
- Thao tác:
  - Nhấn nút “Đồng bộ Job”.
  - Hệ thống gọi API:
    - Nhận danh sách nhiệm vụ.
    - Tạo 1 Job mới với nguồn = `EXTERNAL_API`.
    - Tạo Task tương ứng cho mỗi item.
- Log:
  - Thời gian sync.
  - Số lượng task tạo mới.
  - Số task lỗi (nếu có).

### 5.5.4. Quản lý Job
- Màn hình danh sách Job:
  - Cột:
    - Tên Job.
    - Nguồn: `MANUAL` / `FILE` / `EXTERNAL_API`.
    - Tổng số task.
    - Số task SUCCESS / FAILED / PENDING.
    - Trạng thái Job: `NEW` / `IN_PROGRESS` / `COMPLETED` / `PAUSED` / `STOPPED`.
- Hành động:
  - Xem chi tiết Job (xem list Task).
  - Xóa Job (chỉ khi chưa chạy hoặc theo rule phân quyền).
  - Gộp Job:
    - Chọn nhiều Job nhỏ → gộp thành 1 Job lớn (optional, nếu cần).

---

## 5.6. Báo cáo – Thống kê (REP-01)

### Mục tiêu
Cung cấp cái nhìn tổng quan về hiệu quả “nuôi tài khoản” và việc thực thi các Job tương tác.

### 5.6.1. Báo cáo theo tài khoản Instagram
- Biểu đồ / số liệu:
  - Số follower theo thời gian (theo ngày/tuần/tháng).
  - Số bài đăng trong khoảng thời gian chọn.
  - Số Job đã thực thi liên quan đến tài khoản đó.
- Giao diện:
  - Select tài khoản IG.
  - Chọn khoảng thời gian.
  - Hiển thị biểu đồ (line chart, bar chart) + bảng chi tiết.

### 5.6.2. Báo cáo theo Job
- Thông tin hiển thị:
  - Tên Job.
  - Loại nguồn Job.
  - Số lượng task (SUCCESS/FAILED/PENDING).
  - Thời gian bắt đầu, thời gian kết thúc.
- Chỉ số:
  - Tỷ lệ hoàn thành: `SUCCESS / (SUCCESS + FAILED)`.
  - Thời gian thực thi trung bình mỗi task (ước lượng).

### 5.6.3. Log chi tiết
- Bộ lọc:
  - Theo tài khoản.
  - Theo Job.
  - Theo loại task.
  - Theo trạng thái.
- Mục đích:
  - Phục vụ debug và đánh giá nguyên nhân lỗi thường gặp (ví dụ: token hết hạn, target không hợp lệ, vượt rate-limit…).

---

Kết thúc phần 5 – Tài liệu chi tiết các yêu cầu chức năng cho tool hỗ trợ nuôi/ quản lý tài khoản Instagram.
