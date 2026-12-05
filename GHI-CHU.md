# Ghi chú làm việc – La Home

> File này tóm tắt các cuộc trò chuyện với Claude để máy khác (hoặc chat mới) nắm lại bối cảnh.
> **Không ghi mật khẩu, token hay API key vào đây.** Giờ ghi theo giờ Việt Nam.

## 02/12/2026 (làm trên MacBook)

### Trang Chính sách bán hàng (thư mục `chinh-sach-ban-hang-clone/`)
- **Đổi địa chỉ:** trang mới giờ nằm ở **https://lahome.com.vn/chinh-sach-ban-hang/**. Trang cũ ở địa chỉ này đã gỡ (sao lưu đầy đủ trên server). Link `/chinh-sach-ban-hang-clone/` tự chuyển sang địa chỉ mới.
  - Thư mục trên máy vẫn tên `chinh-sach-ban-hang-clone`; khi upload thì đưa lên `/chinh-sach-ban-hang/`.
  - Phần xử lý form đăng ký tư vấn của trang cũ được giữ lại vì trang mới dùng chung. **Chưa gửi thử đơn thật** – nên tự điền 1 đơn để chắc đơn về đúng chỗ.
- **Các chỉnh sửa theo feedback hôm nay:**
  - Thanh số liệu: ô 70% → **1 %/tháng · Thanh toán**; ô 10% → **20 % · Thanh toán có nhà sử dụng ngay**. (Ở chỗ khác trên trang vẫn còn "Chiết khấu 10%" và "Ngân hàng hỗ trợ vay đến 70%" – chưa đổi vì feedback chỉ nói thanh số liệu.)
  - Mobile: bấm "Khám phá chính sách" thì phần "Lựa chọn thanh toán" nằm sát dưới thanh logo.
  - Xóa đoạn "Bốn lựa chọn được thiết kế cho những kế hoạch tài chính khác nhau…".
  - Bỏ logo River Park ở đầu và chân trang (còn LA Home + Hướng Việt).
  - Tiêu đề lớn đổi thành "Về nhà mới với / tiến độ thanh toán / **chỉ 1%/tháng**" (dòng cuối màu vàng, dấu % nhỏ lại). Đoạn chữ nhỏ bên dưới vẫn nhắc "…đúng nhịp sống của bạn" – có thể đổi cho hợp.
  - Mobile: làm tối lớp phủ xanh + bóng chữ để tiêu đề không bị chìm trên ảnh nền.
  - 3 ảnh đặc quyền cùng hình vòm bo tròn phía trên, thẳng hàng.
  - "Hoàn thiện tầng 1" luôn nằm trên 1 hàng, chữ tự co theo cột.
- **Upload lên server:** đã cài khóa SSH từ MacBook lên server, Claude tự upload được (không cần mật khẩu). Mỗi lần sửa đều sao lưu file cũ trên server thành `index.html.bak-20261202`, `-2` … `-6`.
- Site **không** tự cập nhật từ GitHub – đẩy code lên GitHub xong vẫn phải upload lên server.

## 02/12/2026 tối (làm trên máy Windows)
- Đã **xóa hẳn** thư mục `/chinh-sach-ban-hang-clone/` trên server (chỉ còn file `.htaccess` chuyển hướng). Link clone giờ báo 404; trang chính `/chinh-sach-ban-hang/` vẫn chạy bình thường.
- Máy Windows upload bằng FTP (`curl --netrc`). Đổi mật khẩu FTP thì chạy `cap-nhat-mat-khau-ftp.ps1` để cập nhật `_netrc`.
- Mật khẩu FTP đã bị dán vào chat → nên đổi trong trang quản trị hosting.
- **Đơn đăng ký → Google Sheet "La home | Data list | Chính sách bán hàng" (tab Data list):** `submit.php` vẫn lưu đơn trên server như cũ, rồi gửi thêm 1 bản sang Apps Script.
  - URL Web App + khóa bí mật nằm ở server `chinh-sach-ban-hang/private/sheet-config.php` (bị chặn truy cập). Bản trên máy ở `.secrets/` (không đưa lên GitHub).
  - Code Apps Script: `.secrets/google-sheet-apps-script.gs`. Gửi lỗi thì ghi mã đơn vào `private/sheet-errors.log`.
  - Bản `submit.php` trước khi sửa: `private/submit-before-sheet.php`.
  - **UTM:** `assets/lead-v2.js` lấy utm_source/medium/campaign/term/content, gclid, fbclid từ URL, nhớ 30 ngày (lượt có UTM mới nhất được ưu tiên), kèm Trang đích + Referrer. Sheet có thêm 9 cột tương ứng. Bản `submit.php` trước khi thêm UTM: `private/submit-before-utm.php`.

## 04/12/2026 (máy Windows)
- **Mobile (≤640px): phần "Lựa chọn thanh toán" thành dạng xổ xuống** – bấm tên phương thức thì nội dung mở ngay bên dưới, mục khác tự đóng. Tablet/desktop vẫn dạng tab. File: `assets/luxe-v11.css`, `assets/luxe-v2.js`. Bản index trước khi đổi: server `private/index-before-accordion.html`.

### ⚠️ Việc bảo mật nên làm
Mật khẩu **root** của server đã bị dán vào chat (và một mật khẩu khác lộ trên ảnh chụp Terminal). Nên **đổi mật khẩu root** – khóa SSH vẫn dùng được sau khi đổi.
