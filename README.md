# 🏫 Phần Mềm Xếp Thời Khóa Biểu Trường Tiểu Học (30 GV - 15 Lớp)

> **Bản hiện tại: một người phụ trách xếp lịch.** Dữ liệu lưu trong trình duyệt của máy đang dùng; xem `HUONG-DAN-SU-DUNG.md` để thao tác và lưu ý sao lưu Excel/PDF.

Ứng dụng web miễn phí dành riêng cho trường tiểu học, hỗ trợ nhóm giáo viên cùng xếp lịch, tự động phát hiện xung đột và xuất file Excel / PDF.

---

## 🌟 Tính năng nổi bật

1. **Giao diện 100% Tiếng Việt**: Thân thiện, dễ dùng cho giáo viên không rành công nghệ.
2. **Quản lý Dữ liệu**:
   - Khai báo 30 Giáo viên (Mã GV, màu nhận diện trên TKB, số tiết tối đa/ngày).
   - Khai báo 15 Lớp (Khối 1 -> Khối 5) & Giáo viên chủ nhiệm.
   - Khai báo Môn học (Toán, Tiếng Việt, Tiếng Anh, Thể dục, Âm nhạc, Tin học...) & Phòng chức năng.
   - Phân công giảng dạy (Số tiết/tuần cho từng lớp + môn).
3. **Màn hình Xếp TKB & Conflict Detection (Kéo-Thả / 1-Click)**:
   - Click chọn môn -> click ô trống trên bảng TKB để xếp tiết.
   - **Tự động báo lỗi đỏ**: Trùng giờ dạy của GV ở lớp khác, trùng môn cùng tiết ở lớp, quá tải tiết/ngày.
   - Theo dõi số tiết còn thiếu / đã xếp real-time.
4. **Xem theo Lớp & Xem theo Giáo viên**: Chuyển đổi linh hoạt giữa TKB theo lớp và Lịch dạy tuần của từng GV.
5. **Xuất File In Ấn**:
   - Xuất Excel (`.xlsx`): Mỗi lớp / mỗi GV là 1 sheet riêng biệt.
   - In PDF (`.pdf`): Chuẩn khổ giấy A4 ngang.
6. **Đồng bộ Multi-User Realtime (Supabase / BroadcastChannel)**: Nhiều giáo viên cùng mở ứng dụng và xếp lịch đồng thời.

---

## 🚀 Hướng dẫn Deploy miễn phí lên Vercel (Không cần biết code)

1. Tải toàn bộ thư mục `timetable-app` này lên GitHub repo của bạn.
2. Truy cập [Vercel.com](https://vercel.com) -> Đăng nhập bằng tài khoản GitHub.
3. Bấm **"Add New Project"** -> Chọn repo vừa đẩy lên -> Bấm **"Deploy"**.
4. Sau 1 phút, Vercel sẽ cấp cho bạn một đường link Web (vd: `https://thoi-khoa-bieu-tieu-hoc.vercel.app`).
5. Gửi link này cho nhóm giáo viên trong trường là có thể sử dụng ngay!

---

## 🗄️ Hướng dẫn Cấu hình Supabase Live Database (Tùy chọn)

Nếu chạy mặc định không điền API Key, ứng dụng sẽ chạy ở chế độ **Local Demo Mode** (lưu dữ liệu trên máy & sync giữa các tab trình duyệt).

Nếu muốn kết nối với Cơ sở dữ liệu Supabase:
1. Tạo project miễn phí tại [Supabase.com](https://supabase.co).
2. Vào **SQL Editor** trong Supabase -> Copy toàn bộ nội dung file `supabase/migrations/0001_initial_schema.sql` và bấm **RUN**.
3. Thêm 2 biến môi trường vào Vercel (hoặc `.env.local`):
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
