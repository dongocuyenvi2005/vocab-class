# Vocab Class

Web tiếng Anh riêng, giao diện hiện đại tím indigo, trắng và xanh mint. Học sinh không cần tài khoản.
Dùng GitHub Pages và Supabase. Dùng lại được project `hanzi-class` và tài khoản
giáo viên đã tạo; dữ liệu tiếng Anh nằm trong các bảng `ev_*` riêng,
không sửa/xóa các bảng Hanzi.

## Cài đặt
1. Trên Supabase project hiện tại, vào SQL Editor > New query. Mở `setup.sql`,
   copy toàn bộ và Run một lần. UID tài khoản giáo viên đã được điền sẵn
   theo tài khoản đã tạo trước đó. Nếu dùng project/tài khoản khác, thay UID
   trước khi chạy.
2. Mở `config.js`. URL của project hiện tại đã được điền; thay
   `YOUR_PUBLISHABLE_KEY` bằng Publishable key từ Supabase Settings > API Keys,
   hoặc copy giá trị key công khai từ `config.js` của Hanzi Class.
   KHÔNG dùng secret key, service_role key hay mật khẩu.
3. Tạo repository GitHub Public mới tên `vocab-class`. Upload các file
   `index.html`, `app.js`, `config.js`, `setup.sql`, `README.md` và `.nojekyll`
   ở thư mục gốc (không upload nguyên ZIP). `setup.sql` và README có thể
   giữ ở máy, không bắt buộc đưa lên GitHub.
4. Settings > Pages > Deploy from a branch > main > /(root) > Save.
   Sau khi deploy, mở link GitHub Pages của repository mới.
5. Bấm Giáo viên > đăng nhập bằng email và mật khẩu Supabase cũ.
   Vào Bộ từ > Bộ mới > Nhập hàng loạt. Mỗi dòng:
   tiếng Anh [Tab] nghĩa tiếng Việt [Tab] IPA tùy chọn.
   Cần ít nhất 15 từ tiếng Anh khác nhau và 4 nghĩa khác nhau, sau đó bấm Mở bộ.
6. Mở website trong cửa sổ ẩn danh. Nhập một tên thử, chọn bộ từ, lật tất cả
   flashcard rồi kiểm tra 15 câu. Thử điểm dưới 10, sau đó làm lại đạt 10+.
   Trở lại tài khoản giáo viên > Kết quả, lọc ngày/bộ từ và kiểm tra điểm.
   Chỉ chia sẻ link với lớp sau khi kiểm tra thành công.

## Quy tắc học
- Flashcard: phải lật xem nghĩa của tất cả từ mới mở nút kiểm tra.
- Bài kiểm tra: 15 từ khác nhau chọn ngẫu nhiên, 4 đáp án mỗi câu,
  gần một nửa Anh→Việt và một nửa Việt→Anh.
- ≥10/15: đạt. <10/15: học lại hoặc làm bài ngẫu nhiên khác.
- Mỗi lượt bắt đầu tạo một bản ghi. Điểm do SQL RPC chấm và lưu sau khi nộp.
  Bảng báo cáo theo ngày bắt đầu lượt học (múi giờ Việt Nam), bộ từ và tên
  đã chuẩn hóa khoảng trắng/chữ hoa-thường.
- Đạt nếu có ít nhất một lần đạt 10/15 trong ngày; vẫn hiện điểm gần nhất,
  điểm cao nhất, số lần nộp, lịch sử từng lần nộp. Chưa kiểm tra nếu đã bắt đầu
  nhưng chưa nộp bài nào. Có xuất CSV.
- Không có danh sách sĩ số, nên không nhận diện học sinh chưa từng mở web.
  Tên do người học tự nhập, không xác thực danh tính; yêu cầu dùng họ tên
  thống nhất (thêm mã lớp nếu trùng tên).
- Giáo viên phải đăng nhập mới xem báo cáo và chỉnh sửa. Bộ từ đã mở có
  thể đọc công khai qua link/API. Báo cáo chỉ dành cho giáo viên; không
  hiển thị cho học sinh. Không nhập thông tin nhạy cảm vào bộ từ.
- Điều kiện xem đủ thẻ được kiểm soát ở giao diện; không phải cơ chế
  chống gian lận hay xác thực việc thực sự ghi nhớ. API công khai có thể
  bị lạm dụng tạo lượt giả; phù hợp lớp nhỏ, không dùng cho thi chính thức.
- Không xóa bộ từ để giữ lịch sử; dùng Ẩn bộ. Khi sửa từ, đề đã tạo giữ
  đáp án gốc. Không sửa bộ giữa lúc học sinh đang học.
- Kiểm thử: JavaScript kiểm tra cú pháp, luồng giao diện với backend giả
  đã chạy qua. Cần kiểm thử SQL/Supabase thực tế sau cài đặt.

