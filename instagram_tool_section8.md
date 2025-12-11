# 8. Các chức năng phụ (mở rộng)

Phần này mô tả chi tiết các **chức năng phụ / nâng cao** có thể bổ sung cho hệ thống tool hỗ trợ nuôi/quản lý tài khoản Instagram.  
Các chức năng này **không bắt buộc** trong phạm vi MVP, nhưng rất hữu ích nếu muốn phát triển thành một sản phẩm hoàn chỉnh hơn (giống social media management tool).

---

## 8.1. Hộp thư bình luận tập trung (Centralized Comment Inbox)

### 8.1.1. Mục tiêu
- Giúp người dùng **xem và trả lời bình luận (comment)** trên nhiều bài post / nhiều tài khoản Instagram tại **một nơi duy nhất**.
- Hạn chế việc phải mở app Instagram liên tục, tăng tốc độ phản hồi khách hàng.

### 8.1.2. Chức năng chi tiết

#### a. Thu thập bình luận
- Hệ thống định kỳ gọi API để lấy:
  - Danh sách bài post gần đây của mỗi tài khoản IG.
  - Comment mới trên từng post.
- Tần suất cập nhật:
  - Có thể cấu hình (ví dụ: 5–10 phút/lần, tùy giới hạn API).
- Mỗi comment lưu trong DB với các thông tin:
  - `comment_id`
  - `post_id`
  - `account_id`
  - `author_username`
  - `author_id` (nếu có)
  - `content`
  - `created_time`
  - `status` (NEW / REPLIED / IGNORED)
  - Tham chiếu tới `conversation_id` (xem phần CRM ở dưới).

#### b. Giao diện hộp thư bình luận
- Bộ lọc:
  - Theo tài khoản IG.
  - Theo trạng thái (NEW / REPLIED / ALL).
  - Theo khoảng thời gian.
- Danh sách:
  - Hiển thị:
    - Avatar người comment.
    - Username.
    - Trích đoạn nội dung comment.
    - Tên post / thumbnail post.
    - Thời gian comment.
- Khi bấm vào 1 comment:
  - Hiển thị đầy đủ nội dung.
  - Hiển thị các comment liên quan (thread nếu IG hỗ trợ).

#### c. Trả lời comment từ tool
- Nếu API cho phép **reply comment** trực tiếp:
  - Cho phép nhập nội dung trả lời ngay trên UI.
  - Call API gửi reply.
  - Cập nhật `status` comment → `REPLIED`.
- Nếu API không cho phép:
  - Có thể hiển thị nút “Mở trên Instagram”:
    - Deep link tới app/web IG để người dùng trả lời thủ công.
  - Vẫn cho phép đánh dấu `status` là `REPLIED`/`DONE` để theo dõi công việc.

#### d. Tích hợp với template trả lời
- Cho phép tạo **template câu trả lời**:
  - Ví dụ: “Cảm ơn bạn đã quan tâm, shop sẽ inbox tư vấn cho bạn ngay nhé!”
- Khi trả lời comment:
  - Cho phép chọn template → tự động fill nội dung.

---

## 8.2. Quản lý inbox/DM cơ bản (Direct Messages Management)

> Lưu ý: phần này phụ thuộc vào quyền hạn & API của Instagram/Meta tại thời điểm triển khai.

### 8.2.1. Mục tiêu
- Cho phép xem và phản hồi **tin nhắn trực tiếp (DM)** ở mức cơ bản cho các tài khoản IG đã kết nối.
- Phù hợp cho shop/brand nhỏ muốn trả lời khách nhanh.

### 8.2.2. Chức năng chi tiết

#### a. Danh sách hội thoại (conversation list)
- Mỗi tài khoản IG:
  - Lấy danh sách conversation mới nhất (theo giới hạn API).
- Hiển thị:
  - Avatar người nhắn.
  - Username.
  - Trích đoạn tin nhắn cuối cùng.
  - Thời gian tin cuối cùng.
  - Trạng thái: NEW / SEEN / REPLIED / IMPORTANT.
- Bộ lọc và sort:
  - Lọc theo trạng thái.
  - Sort theo thời gian mới nhất.

#### b. Chi tiết hội thoại
- Hiển thị dưới dạng khung chat:
  - Tin nhắn của khách hàng (bên trái).
  - Tin nhắn của tài khoản IG (bên phải).
  - Thời gian gửi.
- Hỗ trợ gửi tin nhắn trả lời (nếu API cho phép):
  - Nhập nội dung, bấm gửi.
  - Ghi log tin nhắn gửi thành công / thất bại.
- Có thể gắn **tag** hoặc **ghi chú nội bộ** cho hội thoại:
  - Ví dụ: “Khách tiềm năng”, “Đã chốt đơn 1 áo M”.

#### c. Tích hợp với CRM nhẹ
- Mỗi người gửi DM có thể được liên kết tới một **Contact** trong hệ thống CRM (xem mục 8.3).
- Khi mở hội thoại:
  - Hiển thị thông tin contact (tên, số điện thoại, lịch sử mua hàng nếu có).

---

## 8.3. Quản lý khách hàng tiềm năng & CRM nhẹ (Lightweight CRM)

### 8.3.1. Mục tiêu
- Biến người tương tác (comment, DM, follow) thành **lead/khách hàng tiềm năng**.
- Lưu thông tin & lịch sử tương tác, hỗ trợ chăm sóc khách hàng tốt hơn.

### 8.3.2. Định nghĩa Contact
Mỗi `Contact` (khách hàng) gồm:
- `contact_id`
- `username_ig`
- `display_name` (tên gọi nếu user cho biết)
- Các trường tùy chọn:
  - `phone`
  - `email`
  - `note` (ghi chú nội bộ)
- `tags`: danh sách tag (VIP, hay hỏi giá, khách cũ…)
- `source`: COMMENT / DM / FOLLOW / IMPORT…
- Lịch sử tương tác (link sang các Comment, DM, Job…).

### 8.3.3. Tạo & cập nhật Contact
- Tự động tạo Contact khi:
  - Người dùng comment lần đầu.
  - Người dùng nhắn DM lần đầu.
- Manual:
  - Cho phép user tạo contact thủ công (import từ file, nhập tay).
- Cập nhật:
  - Giao diện chỉnh sửa thông tin:
    - Thêm số điện thoại, email, địa chỉ…
  - Cập nhật note, tags.

### 8.3.4. Danh sách & tìm kiếm Contact
- Bộ lọc:
  - Theo tag.
  - Theo nguồn.
  - Theo thời gian tương tác gần nhất.
- Tìm kiếm:
  - Theo username IG.
  - Theo tên hiển thị, email, phone (nếu có).

### 8.3.5. Lịch sử tương tác
- Khi mở 1 Contact:
  - Hiển thị timeline:
    - Comment đã gửi/được trả lời.
    - Tin nhắn DM.
    - Các Job liên quan (vd: được follow từ Job ABC).
- Hỗ trợ:
  - Đính kèm file (nếu có chứng từ, hóa đơn… – optional).

---

## 8.4. Gợi ý hành động an toàn / thông minh (Smart Action Advisor)

### 8.4.1. Mục tiêu
- Hỗ trợ người dùng tránh **lạm dụng** hành động (follow/like/share) dẫn đến:
  - Bị hạn chế tính năng.
  - Thậm chí bị khóa tài khoản.
- Đưa ra **gợi ý** số lượng hành động an toàn dựa trên:
  - Tuổi tài khoản.
  - Lịch sử tương tác gần đây.
  - Cấu hình an toàn nội bộ.

### 8.4.2. Nguyên tắc gợi ý
- Dựa trên các rule kinh nghiệm (config trong hệ thống), ví dụ:
  - Tài khoản mới (< 3 tháng):
    - Tối đa 20–30 follow/ngày.
    - Tối đa 50 like/ngày.
  - Tài khoản cũ, hoạt động bình thường:
    - Có thể tăng giới hạn lên 50–80 follow/ngày, 200–300 like/ngày.
- Các con số chỉ là **ví dụ** và cần được điều chỉnh theo thực tế, tránh tuyệt đối hóa.

### 8.4.3. Tích hợp vào giao diện
- Khi user cấu hình Job:
  - Hệ thống hiển thị gợi ý:
    - “Khuyến nghị: tối đa 30 follow/ngày cho tài khoản này. Bạn đang đặt 100 follow/ngày -> nguy cơ cao”.
- Có thể:
  - Chặn không cho lưu cấu hình nếu vượt quá ngưỡng “an toàn cứng”.
  - Hoặc cho phép nhưng hiển thị cảnh báo màu đỏ rõ ràng.

### 8.4.4. Dashboard cảnh báo
- Dashboard hiển thị các tài khoản có **nguy cơ cao**:
  - Chạy quá nhiều job liên tiếp.
  - Tỷ lệ lỗi API bất thường (có thể do IG bắt đầu hạn chế).

---

## 8.5. Tự động hóa kịch bản chăm sóc (Automation / Workflows)

> Đây là chức năng nâng cao, có thể xem như “mini marketing automation” cho Instagram.

### 8.5.1. Mục tiêu
- Cho phép tạo các **kịch bản (workflow)** đơn giản, ví dụ:
  - Khi có comment với nội dung chứa “giá”, gắn tag “Hỏi giá” + tạo task phải trả lời trong 24h.
  - Khi có DM mới từ khách chưa phải contact, tự động gắn tag “Lead mới”.

### 8.5.2. Cấu trúc Workflow
- Gồm 3 phần:
  - **Trigger**: Sự kiện khởi phát.
  - **Condition**: Điều kiện lọc thêm.
  - **Action**: Hành động tự động.

Ví dụ:

1. Workflow 1:
   - Trigger: New Comment.
   - Condition: comment.content chứa từ khóa “giá”, “bao nhiêu”.
   - Action:
     - Gắn tag “Hỏi giá” cho Contact.
     - Tạo 1 “Reminder” cho nhân viên chăm sóc.

2. Workflow 2:
   - Trigger: New DM.
   - Condition: Contact chưa tồn tại.
   - Action:
     - Tạo Contact mới.
     - Gắn tag “Lead mới”.

### 8.5.3. Giao diện quản lý Workflow
- Danh sách workflow:
  - Tên workflow.
  - Trạng thái: ON/OFF.
  - Trigger type.
- Tạo/sửa workflow:
  - Chọn Trigger từ danh sách (New Comment, New DM, New Follower…).
  - Cấu hình Condition:
    - Câu điều kiện đơn giản (chứa từ khóa, tài khoản nào, khung giờ…).
  - Cấu hình Action:
    - Gắn tag, tạo task, gửi email nội bộ… (tùy độ phức tạp).

---

## 8.6. Tìm kiếm & phân tích nội dung (Content Search & Analytics)

### 8.6.1. Mục tiêu
- Hỗ trợ user hiểu rõ hơn về **hiệu quả nội dung** của mình:
  - Bài nào đạt nhiều tương tác.
  - Thời điểm đăng hiệu quả.
  - Chủ đề/hashtag nào hoạt động tốt.

### 8.6.2. Tìm kiếm & lọc bài đăng
- Cho phép lọc bài theo:
  - Khoảng thời gian.
  - Tài khoản IG.
  - Số lượng like/comment tối thiểu.
  - Hashtag chứa #…
- Hiển thị bảng:
  - Ảnh thumbnail.
  - Caption rút gọn.
  - Số like / comment.
  - Ngày đăng.
- Cho phép sort theo:
  - Like giảm dần.
  - Comment giảm dần.
  - Ngày đăng.

### 8.6.3. Phân tích cơ bản
- Biểu đồ:
  - Phân bố lượt like/comment theo ngày/tuần.
  - Các hashtag được dùng nhiều nhất.
- Chỉ số cơ bản:
  - Engagement rate (tương tác / reach – nếu API cho phép lấy).

### 8.6.4. Đề xuất chủ đề/hashtag (optional)
- Dựa trên các bài đạt hiệu quả tốt:
  - Gợi ý lại nhóm hashtag thường dùng.
  - Gợi ý khung giờ đăng hiệu quả (vd: 19h–21h).

---

## 8.7. Hệ thống rule / cấu hình nâng cao (Advanced Rule Engine)

### 8.7.1. Mục tiêu
- Cho phép “power user” tinh chỉnh hành vi hệ thống ở mức sâu hơn mà không phải sửa code.

### 8.7.2. Các loại rule có thể cấu hình
- Rule về **giới hạn hành động**:
  - Tối đa follow/ngày/tuần.
  - Tối đa like/ngày.
  - Tối đa số job chạy song song trên 1 tài khoản.
- Rule về **thời gian hoạt động**:
  - Chỉ chạy job trong khung giờ 07:00–23:00.
  - Không chạy vào giờ đêm để hành vi tự nhiên hơn.
- Rule về **mức độ ưu tiên job**:
  - Job loại A (prior = high) luôn được ưu tiên xử lý trước.

### 8.7.3. Giao diện cấu hình
- Giao diện admin:
  - Form cấu hình các tham số chung (global config).
  - Cho phép override theo từng tài khoản IG (per-account config).
- Hỗ trợ export/import cấu hình:
  - Dùng JSON/YAML để sao lưu và áp dụng trên môi trường khác.

---

## 8.8. Tổng kết phần 8

Các chức năng phụ ở trên giúp hệ thống:
- Không chỉ là tool **“auto like/follow”**, mà trở thành:
  - Công cụ quản lý tương tác.
  - Công cụ CRM nhẹ cho Instagram.
  - Công cụ phân tích và tối ưu chiến lược nội dung.
- Khi triển khai thực tế, có thể lựa chọn:
  - Ưu tiên từng nhóm tính năng theo **nguồn lực dev** và **nhu cầu người dùng mục tiêu** (shop nhỏ, agency, KOL…).

Kết thúc phần 8 – Phân tích chi tiết các chức năng phụ/mở rộng cho hệ thống tool hỗ trợ nuôi/quản lý tài khoản Instagram.
