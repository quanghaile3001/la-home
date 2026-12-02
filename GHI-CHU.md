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

### ⚠️ Việc bảo mật nên làm
Mật khẩu **root** của server đã bị dán vào chat (và một mật khẩu khác lộ trên ảnh chụp Terminal). Nên **đổi mật khẩu root** – khóa SSH vẫn dùng được sau khi đổi.
