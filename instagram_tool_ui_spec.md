# Tài liệu mô tả UI hệ thống Tool Instagram

Tài liệu này mô tả **giao diện người dùng (UI)** cho hệ thống quản lý/nuôi tài khoản Instagram.  
Mục tiêu: giúp designer & frontend dev hình dung rõ layout, thành phần, luồng thao tác.

---

## 1. Tổng thể hệ thống

### 1.1. Layout chung

- Kiểu layout: **Dashboard web app 3 phần**:
  - **Header (Top bar)** – cố định trên cùng.
  - **Sidebar trái (Navigation)** – chứa menu chính.
  - **Main content** – khu vực hiển thị nội dung chính theo từng module.

```text
+--------------------------------------------------------+
| Logo + Tên tool   | Search | Icon Noti | Avatar user   |
+-------------------+------------------------------------+
|  Sidebar (left)   |          Main Content             |
|  - Dashboard      |  (mỗi màn là 1 page / tab)       |
|  - Accounts       |                                   |
|  - Posts & Story  |                                   |
|  - Jobs & Tasks   |                                   |
|  - Inbox & Cmt    |                                   |
|  - Contacts (CRM) |                                   |
|  - Reports        |                                   |
|  - Settings       |                                   |
+--------------------------------------------------------+
```

### 1.2. Phong cách thiết kế

- **Tone màu**:
  - Nền tổng: #F5F5F7 hoặc gần giống (sáng, trung tính).
  - Màu chủ đạo (primary): xanh dương (#3B82F6) hoặc tím (#6366F1).
  - Trạng thái:
    - Success: xanh lá nhạt.
    - Warning: vàng nhạt.
    - Error: đỏ nhưng không chói, dùng cho badge/trạng thái.
- **Card UI**:
  - Bo góc 12–16px.
  - Bóng mờ nhẹ.
  - Header card có icon nhỏ + title.
- **Typography**:
  - Font: Inter / Roboto / SF Pro.
  - Tiêu đề trang: 20–24px, đậm.
  - Card title: 16–18px, đậm.
  - Label: 12–14px, màu xám (#6B7280).

---

## 2. Header & Sidebar

### 2.1. Header (Top bar)

- Nội dung từ trái sang phải:
  - Logo nhỏ + Tên hệ thống (vd: **IG Manager**).
  - Search box (optional – tìm nhanh Job, account, contact).
  - Icon thông báo (bell):
    - Badge đỏ hiển thị số noti chưa đọc.
    - Dropdown khi click: list sự kiện gần đây (job hoàn thành, token hết hạn…).
  - Avatar user + menu:
    - Tên user.
    - Dropdown: Profile, Change password, Logout.

### 2.2. Sidebar (Navigation)

- Sidebar trái nền tối hơn 1 chút (vd: #111827 hoặc #1F2933).
- Mỗi item gồm:
  - Icon (line icon, đơn giản).
  - Label text.
- Menu đề xuất:

1. **Dashboard**
2. **Accounts**
3. **Posts & Stories**
4. **Jobs & Tasks**
5. **Inbox & Comments**
6. **Contacts (CRM)**
7. **Reports**
8. **Settings**

- Item đang chọn:
  - Nền có màu primary nhạt.
  - Vạch highlight bên trái (2–3px).

---

## 3. Màn hình Dashboard

### 3.1. Mục tiêu

- Cho người dùng cái nhìn **tổng quan**:
  - Số tài khoản IG.
  - Số Job/Task ngày hôm nay.
  - Follower tăng giảm.
  - Một số thông tin hoạt động gần đây.

### 3.2. Layout chi tiết

1. **Hàng trên – KPI Cards (3–4 card)**

   - Mỗi card kích thước trung bình, hiển thị:
     - Icon nhỏ ở góc trái trên.
     - Title (ví dụ: **Total Accounts**, **Jobs Today**, **Tasks Today**, **Follower Change Today**).
     - Value (số lớn).
     - Subtext nhỏ: so sánh với hôm qua/tuần trước (vd: `▲ +12 since last week`).

2. **Hàng giữa – Biểu đồ & top activity**

   - **Bên trái**: Card “Follower Growth”
     - Line chart: trục X theo ngày, trục Y theo số follower.
     - Dropdown chọn tài khoản IG (nếu nhiều).
   - **Bên phải**: Card “Top Active Accounts”
     - Danh sách 5 account:
       - Avatar + username.
       - Số Job chạy trong 7 ngày gần nhất.
       - Chip trạng thái (Active / Token expired).

3. **Hàng dưới – Latest Jobs**

   - Bảng “Recent Jobs”:
     - Cột: Job name, Account, Source, Status, Progress, Last updated.
     - Progress thể hiện bằng progress bar nhỏ.

---

## 4. Màn hình Quản lý tài khoản (Accounts)

### 4.1. Danh sách tài khoản

- **Header**:
  - Title: **Instagram Accounts**
  - Button: `+ Add account` (nút primary, có icon `+`).

- **View**: dạng card grid hoặc table. Đề xuất dạng **card grid** cho đẹp.

#### Card tài khoản

- Card ngang, gồm 3 phần:

1. **Trái**:
   - Avatar IG (hình tròn 40–48px).
2. **Giữa**:
   - Username (bold).
   - Label nội bộ (text nhỏ hơn, màu xám).
   - Dòng thông tin:
     - `Followers: 12.3k`
     - `Connected: 2025-12-01`
3. **Phải**:
   - Badge trạng thái:
     - `Active` (xanh lá nhạt).
     - `Token expired` (vàng).
     - `Disabled` (xám).
   - Nút nhỏ dạng ghost:
     - `Refresh`
     - `Disable` / `Enable`
     - Nút icon “…” mở menu: View detail, Remove.

### 4.2. Popup/Screen chi tiết tài khoản

- Header hiển thị avatar lớn + username.
- Tabs:
  1. **Overview**:
     - Follower, số bài post, ngày tạo account (nếu có).
  2. **Permissions**:
     - Danh sách quyền đã cấp (publish, read insights…).
  3. **Token status**:
     - Ngày hết hạn, nút `Refresh token`.
- Góc phải có nút `Disconnect account` (danger).

---

## 5. Màn hình Post & Story

Màn này nên có 2 tab trên cùng: **Posts** | **Stories**.

### 5.1. Tab “Create Post” (Soạn bài)

#### Layout 2 cột

- **Cột trái – Form**:
  - Select tài khoản IG (dropdown có avatar + username).
  - **Upload media**:
    - Khung dashed border:
      - Icon upload.
      - Text: “Kéo thả ảnh/video vào đây hoặc bấm để chọn file”.
    - Sau khi chọn:
      - Hiển thị thumbnail dạng grid nhỏ, có thể reorder (drag) nếu nhiều ảnh.
  - **Caption**:
    - Textarea nhiều dòng.
    - Hiển thị số ký tự phía dưới.
    - Suggestion: khi gõ `#` thì hiện popup gợi ý hashtag (optional).
  - **Template caption**:
    - Dropdown “Apply template” → chọn 1 template, caption được fill vào.
  - **Post time**:
    - Radio:
      - `Post now`
      - `Schedule` → hiện DateTimePicker khi chọn.
- **Cột phải – Preview**:
  - Card mô phỏng post Instagram:
    - Header: avatar + username.
    - Content: ảnh/video.
    - Caption: 2–3 dòng đầu + “... more”.
  - Bên dưới có note nhỏ: “Preview chỉ mang tính minh họa, có thể khác chút so với Instagram thực tế.”

- **Footer form**:
  - Bên trái: checkbox “Save as template” (caption).
  - Bên phải: 2 nút:
    - Secondary: `Save draft`.
    - Primary: `Publish` hoặc `Schedule` (text dynamic theo chọn).

### 5.2. Tab “Posts List”

- Thanh filter phía trên:
  - Account dropdown.
  - Status (All / Published / Scheduled / Draft / Failed).
  - Date range.

- Table:
  - Cột:
    - Thumbnail (60x60).
    - Caption (truncate).
    - Account.
    - Scheduled time / Published time.
    - Status (badge).
    - Actions: `View`, `Edit`, `Cancel schedule` (nếu Scheduled).

### 5.3. Tab “Stories”

- Form tương tự Post nhưng giản lược:

  - Chọn tài khoản.
  - Upload ảnh/video (ưu tiên dọc).
  - Optional: toggle “Add simple text overlay” → mở thêm vùng nhập text + chọn vị trí (top/mid/bottom).
  - Chọn `Post now` hoặc `Schedule`.

- Preview:
  - Khung dọc 9:16, nền gradient.
  - Ảnh/video fill vào giữa.

- Danh sách Story gần đây:
  - Dạng list nhỏ hoặc grid:
    - Thumbnail tròn.
    - Thời gian đăng.
    - Trạng thái (còn hiệu lực / đã expire – optional).

---

## 6. Màn hình Jobs & Tasks

### 6.1. Job List

- Header:
  - Title: **Interaction Jobs**
  - Buttons (align bên phải):
    - `+ New Manual Job`
    - `Import CSV`
    - `Sync from External`

- Filter bar:
  - Account.
  - Status (New/In progress/Completed/Paused/Stopped).
  - Source (Manual/File/API).

- Table Job:
  - Cột:
    - Job Name (clickable).
    - Source (badge: Manual/File/API).
    - Account (nếu đã gán).
    - Total Tasks.
    - Succeeded / Failed / Pending.
    - Status (badge màu).
    - Created at.
    - Actions:
      - Icon play/pause/stop.
      - Icon “eye” để xem chi tiết.

### 6.2. Job Detail

- Phần trên:
  - Card lớn:

    - Trái:
      - Job name (title).
      - Source, Created at.
    - Giữa:
      - Progress bar (% = done/total).
      - Text: “52/100 tasks completed”.
    - Phải:
      - Status badge.
      - Buttons:
        - `Run` / `Resume` (nếu New/Paused).
        - `Pause` (nếu In progress).
        - `Stop` (danger).
      - Dropdown “Advanced” (optional).

- Phần dưới: **Task Table**

  - Filter mini:
    - Type (LIKE_POST/FOLLOW/SHARE).
    - Status.
  - Cột:
    - # (index).
    - Type (kèm icon trái tim, user, share).
    - Target (link; nếu là post → icon link mở IG).
    - Status.
    - Error message.
    - Executed at.

---

## 7. Inbox & Comments

### 7.1. Comment Inbox

#### Layout 3 cột

1. **Cột trái – Chọn tài khoản**:
   - Danh sách account dạng list:
     - Avatar nhỏ.
     - Username.
   - Khi click, cột giữa sẽ load comment của account đó.

2. **Cột giữa – Danh sách bình luận**:
   - Thanh trên:
     - Search (theo username/content).
     - Filter trạng thái: NEW / REPLIED / ALL.
   - Mỗi item comment:
     - Avatar người comment.
     - Username (bold).
     - Nội dung rút gọn 1–2 dòng.
     - Tên post + thumbnail nhỏ.
     - Badge trạng thái (NEW/REPLIED).

3. **Cột phải – Chi tiết & trả lời**:
   - Phần trên: hiển thị thread comment (nếu có nhiều level).
   - Phần giữa: thông tin post (ảnh, caption rút gọn).
   - Phần dưới: form reply:
     - Textarea.
     - Dropdown chọn template.
     - Nút `Reply` (primary).
   - Sau khi gửi:
     - Reply xuất hiện ngay trong thread.
     - Badge trạng thái của comment → `REPLIED`.

### 7.2. DM Inbox

- Layout giống ứng dụng chat:

  - **Sidebar**:
    - Danh sách conversation:
      - Avatar, username.
      - Trích nội dung tin nhắn cuối.
      - Thời gian.
      - Badge số tin chưa đọc.
  - **Main chat**:
    - Bubbles:
      - Tin khách: bên trái, background xám nhạt.
      - Tin mình: bên phải, background màu primary nhạt, text trắng.
    - Scrollable.
  - **Input**:
    - Textarea 1–2 dòng tự tăng chiều cao.
    - Icon gửi (paper plane).
    - Optional: nút mở danh sách template.

  - **Panel phải (optional)**:
    - Thông tin Contact (nếu đã link CRM):
      - Tên, phone, tags, note.
      - Nút “Open in Contacts”.

---

## 8. Contacts (CRM nhẹ)

### 8.1. Contact List

- Header:
  - Title: **Contacts**
  - Button: `+ New Contact` (nếu cho phép tạo tay).

- Filter bar:
  - Search box (username, tên, email, phone).
  - Tag filter (multi-select).
  - Source filter (Comment, DM, Import).

- Table:
  - Avatar + username IG.
  - Display name.
  - Tags (chip màu).
  - Last interaction time.
  - Source.
  - Actions: `View`, `Edit`.

### 8.2. Contact Detail

- Layout 2–3 khu vực:

1. **Header**:
   - Avatar lớn.
   - Username.
   - Tags (editable, kiểu chip có dấu “x”).

2. **Cột trái**:
   - Thông tin chi tiết:
     - Display name.
     - Phone, email (nếu có).
     - Note (field multiline).
   - Nút `Edit` chuyển sang mode chỉnh sửa inline.

3. **Cột phải (hoặc tab)**:
   - Tab **Interactions**:
     - Timeline comment + DM + Job liên quan.
   - Tab **Notes/Files** (optional).

- Timeline dạng card nhỏ theo thời gian.

---

## 9. Reports (Báo cáo)

### 9.1. Filter chung

- Dropdown chọn Account (All / từng account).
- Date range picker.
- Metric type (Followers / Engagement / Jobs).

### 9.2. Nội dung

- Hàng đầu: KPIs
  - `Total follower change`
  - `Average engagement`
  - `Jobs completed`
- Giữa: Chart
  - Line chart: follower/time.
  - Bar chart: likes/comments per day.
- Dưới: Bảng
  - Top Posts (theo like/comment).
  - Cột: thumbnail, caption, likes, comments, posted at.

---

## 10. Settings

### 10.1. Tab General

- Các trường:
  - Timezone.
  - Language.
- UI: form đơn giản, có nút `Save changes`.

### 10.2. Tab Safety & Limits

- Các input số:
  - Max follow/day (global).
  - Max like/day (global).
- Checkbox: “Allow override per account”.
- Nếu cho override:
  - Bảng mini: Account – Max follow/day – Max like/day – Edit.

### 10.3. Tab Integrations

- List các integration:
  - External Job API (URL, API key).
  - Toggle bật/tắt.
  - Nút `Test connection`.

### 10.4. Tab Workflow & Automation

- Bảng Workflow:
  - Name.
  - Trigger (New Comment / New DM / New Follower).
  - Status (ON/OFF switch).
  - Actions: Edit, Delete.

- Popup Edit Workflow:
  - Select Trigger.
  - Form điều kiện (keyword, account filter…).
  - Chọn Action (gắn tag, tạo task, gửi email nội bộ…).

---

## 11. Các nguyên tắc UX bổ sung

- Button quan trọng → luôn ở góc dưới bên phải card/form.
- Hành động nguy hiểm (Delete, Stop Job) → nút màu đỏ, có confirm dialog.
- Loading state rõ ràng (spinner, skeleton) cho:
  - Load list lớn (Jobs, Tasks, Contacts).
  - Load chart báo cáo.
- Error state thân thiện:
  - Thay vì lỗi kỹ thuật, hiển thị message dễ hiểu (vd: “Không lấy được dữ liệu từ Instagram, vui lòng thử lại sau”).

---

Kết thúc tài liệu UI Spec – mô tả giao diện hệ thống tool quản lý/nuôi tài khoản Instagram.
