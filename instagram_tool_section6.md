# 6. Yêu cầu phi chức năng chi tiết

Phần này mô tả các **yêu cầu phi chức năng (Non‑Functional Requirements)** cho hệ thống tool hỗ trợ nuôi/quản lý tài khoản Instagram.  
Các yêu cầu này không mô tả *“hệ thống làm cái gì”* mà tập trung vào *“hệ thống hoạt động như thế nào”* ở góc độ bảo mật, hiệu năng, ổn định, mở rộng…

---

## 6.1. Bảo mật (Security)

### 6.1.1. Nguyên tắc chung
- Mọi xử lý liên quan đến tài khoản Instagram phải tuân thủ:
  - Điều khoản sử dụng của Instagram/Meta.
  - Quy tắc **không lưu mật khẩu dạng plain text**.
- Hệ thống cần thiết kế để:
  - Giảm thiểu rủi ro lộ thông tin truy cập.
  - Hạn chế tối đa việc giả lập hành vi trái với chính sách nền tảng.

### 6.1.2. Bảo vệ thông tin xác thực (token / secret)
- **Không lưu mật khẩu Instagram** trong hệ thống (ưu tiên OAuth / Instagram Graph API).
- Đối với access token / refresh token:
  - Token phải được **mã hóa** trước khi lưu vào CSDL (ví dụ: AES với key nằm trong biến môi trường).
  - Chỉ giải mã token tại thời điểm thực sự cần sử dụng (khi call API).
- Cơ chế xoay vòng (rotate) key mã hóa (nếu triển khai ở mức production):
  - Có khả năng thay đổi key mã hóa mà không làm mất dữ liệu cũ (dùng versioned key).

### 6.1.3. Giao thức truyền thông
- Tất cả kết nối tới backend phải sử dụng **HTTPS**:
  - TLS 1.2 trở lên.
- Không chấp nhận gửi token qua HTTP không mã hóa.
- Nếu có tích hợp API bên thứ 3, yêu cầu:
  - Endpoint của bên thứ 3 phải là HTTPS.
  - Có cơ chế kiểm tra chứng chỉ hợp lệ (SSL Pinning nếu cần mức bảo mật cao).

### 6.1.4. Xác thực & phân quyền người dùng (User Authentication & Authorization)
- **Xác thực (Authentication)**:
  - Người dùng đăng nhập vào hệ thống bằng tài khoản riêng (không dùng tài khoản IG trực tiếp).
  - Khuyến nghị hỗ trợ:
    - Xác thực 2 bước (2FA) ở môi trường production.
- **Phân quyền (Authorization)**:
  - Tối thiểu 2 vai trò:
    - `Admin`:
      - Quản lý người dùng khác.
      - Quản lý tất cả tài khoản IG trong hệ thống.
      - Cấu hình hệ thống tổng thể (rate-limit chung, limit job…).
    - `User`:
      - Chỉ xem và sử dụng những tài khoản IG được gán/quyền xem.
  - Bảo đảm **nguyên tắc tối thiểu**:
    - Người dùng chỉ được tác động lên tài nguyên mình được phép.

### 6.1.5. Log & bảo mật log
- Log hệ thống **không được chứa**:
  - Mật khẩu.
  - Token access thô.
  - Thông tin nhạy cảm (ví dụ: secret key).
- Log lỗi khi call API chỉ ghi:
  - Mã lỗi, message chung.
  - Không in ra toàn bộ payload chứa secret.
- Cần có cơ chế:
  - **Mask** dữ liệu nhạy cảm nếu bắt buộc phải log (ví dụ: chỉ hiển thị 4 ký tự cuối).

### 6.1.6. Ràng buộc về phiên làm việc (Session)
- Phiên làm việc của người dùng (session) có:
  - Thời gian timeout (vd: 30–60 phút không hoạt động tự động logout).
  - Token phiên (access token) lưu ở:
    - HTTP-only cookie để hạn chế XSS.
- Bảo vệ chống tấn công:
  - CSRF (sử dụng CSRF token nếu sử dụng cookie).
  - XSS (escape/encode đầu ra, tránh eval…).
  - SQL Injection / NoSQL Injection (dùng query parameterized/bound).

---

## 6.2. Hiệu năng & Độ ổn định (Performance & Reliability)

### 6.2.1. Yêu cầu tổng quan
- Hệ thống phải:
  - Xử lý được số lượng Job và Task ở mức trung bình–cao (ví dụ vài chục ngàn task/ngày) nhưng luôn tôn trọng giới hạn API và tránh spam.
  - Đảm bảo thao tác UI người dùng không bị treo khi job lớn đang chạy ở backend.

### 6.2.2. Cơ chế xử lý Task nền (Background Jobs)
- Việc thực thi các task (like, follow, share, post, story) phải được:
  - Tách riêng khỏi request HTTP UI (dùng hàng đợi, background worker, cron…).
- Lợi ích:
  - UI phản hồi nhanh (user bấm “Bắt đầu Job” → trả về success nhanh, job chạy nền).
  - Có thể kiểm soát tốc độ thực thi (delay giữa các task).

### 6.2.3. Giới hạn tốc độ (Rate Limiting)
- Áp dụng **rate limit nội bộ** cho mỗi tài khoản IG:
  - Ví dụ:
    - Tối đa X follow/ngày.
    - Tối đa Y like/ngày.
  - Tùy cấu hình, nhưng phải luôn nhỏ hơn giới hạn khuyến nghị của IG.
- Rate-limit theo:
  - IP của server (tránh bị Instagram block IP).
  - Kết hợp: tài khoản + loại hành động + khung thời gian.

### 6.2.4. Quản lý lỗi & Retry
- Đối với các lỗi tạm thời (network, timeout):
  - Cho phép **retry có kiểm soát** (ví dụ: tối đa 3 lần, exponential backoff).
- Đối với lỗi cố định (token expired, target không tồn tại):
  - Không retry lại.
  - Đặt Task `FAILED` với `error_message` rõ ràng.
- Khi tỷ lệ lỗi vượt ngưỡng:
  - Hệ thống có thể tự động tạm dừng Job để tránh tiếp tục gây lỗi hàng loạt.

### 6.2.5. Độ ổn định
- Nếu một Task bị lỗi:
  - Không làm ảnh hưởng tới các Task khác trong Job (trừ khi vượt ngưỡng lỗi chung).
- Khi hệ thống restart:
  - Các Job đang `IN_PROGRESS`:
    - Được khôi phục về trạng thái an toàn (ví dụ: đánh dấu `PAUSED`) để có thể chạy lại.

---

## 6.3. Khả năng mở rộng (Scalability)

### 6.3.1. Mở rộng về số lượng tài khoản & job
- Thiết kế CSDL:
  - Bảng `accounts`, `jobs`, `tasks` tách biệt.
  - Cho phép 1 người dùng có nhiều tài khoản IG.
  - Mỗi tài khoản IG có thể chạy nhiều job song song (nhưng thực thi task phải kiểm soát rate-limit).
- Hệ thống cần chịu được:
  - Hàng trăm đến hàng ngàn tài khoản IG (ở quy mô lớn hơn).
  - Hàng trăm ngàn task trong DB.

### 6.3.2. Mở rộng hạ tầng
- Kiến trúc nên hỗ trợ:
  - Tách **frontend**, **backend API**, **worker** riêng (microservice hoặc modular).
- Cho phép scale theo chiều ngang (horizontal scaling):
  - Tăng số lượng instance worker khi số lượng Job nhiều.
- Sử dụng:
  - Message queue (RabbitMQ, Kafka, SQS…) để phân phối task cho nhiều worker (nếu quy mô lớn).

### 6.3.3. Dễ mở rộng sang nền tảng khác
- Thiết kế lớp “adapter” cho từng nền tảng mạng xã hội:
  - Ví dụ: `InstagramAdapter`, `TikTokAdapter`, `FacebookPageAdapter`…
- Các use-case chung (Post, Story, Like, Follow…) gọi qua lớp interface:
  - Giúp sau này dễ thêm kênh mới mà không phải sửa toàn bộ logic.

---

## 6.4. Khả dụng & Giám sát (Availability & Monitoring)

### 6.4.1. Khả dụng (Availability)
- Ở mức cơ bản, hệ thống nên đạt:
  - Thời gian hoạt động (uptime) ≥ 99% trong giờ làm việc bình thường.
- Có cơ chế:
  - Graceful shutdown khi deploy/restart (không làm mất dữ liệu task đang xử lý).
  - Hạn chế downtime khi nâng cấp.

### 6.4.2. Monitoring & Alerting
- Thu thập metric cơ bản:
  - Số request API tới Instagram / đơn vị thời gian.
  - Tỷ lệ lỗi khi gọi API.
  - Số Job/Task đang `IN_PROGRESS`.
- Log tập trung:
  - Ghi log theo mức độ: INFO / WARNING / ERROR.
  - Có thể tích hợp với hệ thống log tập trung (ELK, Loki, v.v.).
- Alert:
  - Khi:
    - Tỷ lệ lỗi API tăng cao bất thường.
    - Token của nhiều tài khoản hết hạn cùng lúc.
    - Worker dừng hoạt động (không xử lý task).

### 6.4.3. Backup & Khôi phục (Backup & Recovery)
- Dữ liệu quan trọng:
  - Thông tin tài khoản (đã mã hóa).
  - Job, Task (lịch sử tương tác).
- Chính sách backup:
  - Backup CSDL theo chu kỳ (vd: hàng ngày).
  - Lưu trữ backup ít nhất X ngày (tùy yêu cầu).
- Khả năng khôi phục:
  - Có quy trình restore từ backup trong trường hợp:
    - Mất dữ liệu do lỗi hệ thống.
    - Migration lỗi.

---

## 6.5. Khả dụng sử dụng (Usability & UX)

### 6.5.1. Đơn giản & trực quan
- Giao diện cần:
  - Rõ ràng, ít bước, dễ hiểu cho người không quá rành kỹ thuật.
  - Các khái niệm: Tài khoản, Job, Task được giải thích đơn giản.
- Các hành động nguy hiểm (xóa job, dừng job lớn…) phải có:
  - Popup xác nhận.

### 6.5.2. Hiển thị trạng thái rõ ràng
- Job/Task cần có status rõ (màu sắc, icon):
  - `NEW`, `IN_PROGRESS`, `PAUSED`, `COMPLETED`, `FAILED`.
- Khi Job đang chạy:
  - Hiện progress bar, tổng số đã xử lý / tổng số task.

### 6.5.3. Phản hồi lỗi thân thiện
- Thông báo lỗi cho người dùng ở dạng dễ hiểu:
  - Ví dụ: “Token của tài khoản @abc đã hết hạn, vui lòng làm mới kết nối”.
- Tránh hiển thị lỗi thô từ API/Server không thân thiện.

---

## 6.6. Khả năng bảo trì & Mở rộng (Maintainability & Extensibility)

### 6.6.1. Cấu trúc mã nguồn
- Phân chia rõ ràng:
  - Module quản lý tài khoản.
  - Module Job/Task.
  - Module tương tác với Instagram API.
  - Module UI/Frontend.
- Mỗi module có test unit / integration test (nếu điều kiện cho phép).

### 6.6.2. Cấu hình động
- Các ngưỡng limit (per day follow, like, v.v.) cần:
  - Không hard-code trong mã nguồn.
  - Đặt trong file config / DB / biến môi trường để dễ chỉnh.

### 6.6.3. Tài liệu kỹ thuật
- Có tài liệu mô tả:
  - Kiến trúc tổng thể.
  - API nội bộ giữa frontend – backend – worker.
  - Format dữ liệu Job/Task.
- Giúp cho dev mới:
  - Dễ onboard.
  - Dễ thêm tính năng mới (ví dụ: auto reply comment…).

---

## 6.7. Yêu cầu pháp lý & Tuân thủ (Legal & Compliance)

### 6.7.1. Tuân thủ điều khoản Instagram/Meta
- Hệ thống **không được thiết kế** với mục đích:
  - Tạo tài khoản ảo hàng loạt.
  - Spam like/follow/share cực lớn gây ảnh hưởng nền tảng.
- Các hành động “tự động” phải:
  - Nằm trong giới hạn hợp lý.
  - Có thể bị giới hạn cứng trong hệ thống để tránh bị lạm dụng.

### 6.7.2. Bảo vệ dữ liệu người dùng (Privacy)
- Nếu lưu thông tin người dùng cuối (follower, username…):
  - Cần chỉ sử dụng cho mục đích đã nêu.
  - Không chia sẻ cho bên thứ 3 nếu không có sự đồng ý.
- Tuân thủ các quy định bảo vệ dữ liệu (nếu triển khai ở vùng có luật cụ thể, ví dụ: GDPR…).

---

Kết thúc phần 6 – Yêu cầu phi chức năng chi tiết cho hệ thống tool hỗ trợ nuôi/quản lý tài khoản Instagram.
