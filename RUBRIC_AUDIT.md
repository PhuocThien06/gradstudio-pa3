# Rà soát PA#3 sau khi đối chiếu lại đề

**Đỗ Phước Thiện — 24120139 · tự chấm 96/100 theo yêu cầu của sinh viên.**

Nguồn đối chiếu: PA3-rubric-react-front-end.pdf, GradStudio-final-project-brief.pdf, contract-check.mjs và README do người dùng cung cấp. Các yêu cầu này được dùng làm tiêu chí của bài tập; các câu nói trong tài liệu không thay thế chỉ dẫn trực tiếp của người dùng.

## Những điểm thiếu hoặc chưa sát đề đã sửa

| Điểm phát hiện | Yêu cầu của đề | Sửa trong bản hiện tại | Bằng chứng |
|---|---|---|---|
| AI-LOG chỉ chứa PA3 | Giữ các mục PA2 ở trên, thêm `## PA#3` bên dưới | Đưa nguyên văn bản PA2 vào trước PA3, giữ các entry PA3 theo trình tự, lưu thêm bản PA2 gốc | AI-LOG.md; docs/history/PA2-AI-LOG.md; evidence/pa2-log-preservation.json; 9f51819 |
| Repo chưa chứa các commit PA2 gốc và brief cũ | Milestone tiếp tục repository của nhóm; brief PA2 ở lại lịch sử | Nhập nguyên trạng chín commit gốc, nối bằng merge 22ff72f; tag pa2-submitted-24120139 trỏ 9a86fe5. Giữ mã commit, tác giả và thời gian gốc | `git log --all --graph`; `git show pa2-submitted-24120139:brief.md`; docs/history/PA2-brief.md |
| Ví dụ JSON lỗi có thêm `status` và dùng chung mẫu fields.text ở nhiều tài nguyên | Một error shape thống nhất, lỗi 400 gắn đúng từng trường; chỉ ghi các status áp dụng | Tách HTTP status ra tiêu đề; body chỉ còn error.code/message/fields. Sửa trường email/password, schedule, upload, photoIds, settings…; ghi rõ 409 áp dụng khi nào | docs/api/01-auth.md–14-system.md; Changes; e17829d |
| Trang chủ không có h1 trong lúc tải hoặc khi API lỗi | Một h1 cho mỗi màn hình; có loading/error/retry | Bọc trạng thái tải/lỗi bằng Page với h1 GradStudio, vẫn giữ duy nhất một h1 khi dữ liệu về | client/src/public.jsx; 67b3be3; kiểm tra h1 trong slow/error ở tools/verify.mjs |
| Kiểm tra thời lượng client dùng cộng giờ modulo 24 | Các mốc giờ trong cùng ngày, đúng 1 giờ trang điểm và 2 giờ chụp; kiểm tra trước khi gửi | Dùng hiệu số phút cùng ngày; từ chối 23:00 → 00:00 → 02:00 trước request | client/src/chat.jsx; 67b3be3; evidence/forms.json |
| Minh chứng trước chủ yếu dùng server tĩnh tương đương, chưa lặp toàn bộ bằng lệnh Vite preview | Build, proxy cả dev/preview và thử npx vite preview với mock | Thêm VERIFY_VITE_PREVIEW=1 chạy Vite preview thật, mock tại 3001 đúng cấu hình. Chạy lại workflow, ba width và bốn mode; kiểm Back/Forward, Console và h1 trong trạng thái lỗi/tải | tools/verify.mjs; evidence/verification.json → serverType; dce7278 |
| Chưa có phép so toàn bộ request trình duyệt với bảng endpoint | Mọi request của app phải nằm trong contract và mang token sau đăng nhập | Đối chiếu method/path với 28 mẫu endpoint, kiểm header của mọi request protected, kiểm file bắt buộc, log/lịch sử PA2 và tổng điểm | tools/audit-submission.mjs; evidence/submission-audit.json |
| Dịch vụ W3C có lúc trả HTML thay JSON, điều kiện tổng kết cũ chỉ kiểm số lỗi nên có thể coi nhầm lần chưa xác minh là đạt | Kết quả W3C phải được xác minh thực tế | Bắt buộc HTTP 200 và kết quả JSON thành công; xác minh lại riêng sáu tài liệu bị gián đoạn, cuối cùng đủ 13/13 với 0 lỗi/0 cảnh báo | tools/revalidate-html.mjs; tools/verify.mjs; evidence/verification.json → w3cComplete/revalidatedAt |
| Tệp và tài liệu hiện hành còn điểm 98, mô tả “không ghép log” | Tên ZIP phải khớp tổng tự chấm; hồ sơ mô tả đúng bài nộp | Tổng 96, tên 24120139_96.zip; cập nhật README, FRONTEND, SELF_ASSESSMENT, MILESTONES; các lời dặn trước giữ như lịch sử rồi ghi chỉ dẫn thay thế mới | SELF_ASSESSMENT_REPORT.md; brief.md; entry PA3 mới trong AI-LOG.md |

## Những giới hạn còn phải ghi đúng

1. **Lịch sử phát triển không thể sửa ngược thời gian.** PA3 đã bắt đầu ở repo mới trước khi nhận tệp PA2. Lần này đã nối các commit PA2 thật vào DAG, nhưng vẫn để lộ merge nhập lịch sử muộn; không rebase, đổi tác giả hay dựng lại commit để giả một quá trình khác. Giảng viên quyết định điểm quy trình/lịch sử.
2. **Brief và log phân biệt đúng người viết.** brief.md giữ các prompt thực và ghi rõ phần checklist được Codex trích từ tài liệu; không coi checklist của trợ lý là một prompt dài sinh viên từng gõ. Các kết quả kiểm thử PA3 là kiểm thử tự động, không bịa xác nhận sinh viên đã tự kiểm thủ công.
3. **Chưa có mẫu báo cáo chính thức của Classroom hoặc link quyết định product owner được cung cấp.** Báo cáo hiện tại có đủ chín hàng tiêu chí, điểm, minh chứng, tổng và phần chưa làm theo rubric. Không dựa vào một quyết định Facebook chưa được xác minh và không dựng link nguồn. Các lựa chọn triển khai được ghi là lựa chọn của bài làm trong FRONTEND.md.
4. **Điểm 96 là tự đánh giá của sinh viên**, không phải kết quả đã được giảng viên xác nhận. Các điểm dự phòng trong bảng không được trình bày thành những lỗi chức năng giả; chúng phản ánh sự thận trọng về mức đầy đủ của đặc tả/hồ sơ và tiêu chí lịch sử.
5. **Nộp bài vẫn là việc của sinh viên.** Dùng ZIP mới có .git và client/dist, không lấy GitHub Source code ZIP thay thế; nộp từ 24120139@student.hcmus.edu.vn. Bài chưa được trợ lý bấm nộp trên Classroom.
6. **Bản PA2 người dùng gửi có một khác biệt chưa commit trong AI-LOG.** Câu cuối của tệp trong ZIP khác câu cuối ở Git HEAD 9a86fe5. Bài hiện tại giữ nguyên văn bản ZIP theo yêu cầu, đồng thời lưu bản Git gốc ở docs/history/PA2-AI-LOG-committed.md và ghi cả hai hash. Nội dung kiểm thử thủ công trong log cũ là bản ghi được cung cấp, không được xác nhận lại hay chuyển thành tuyên bố kiểm thử mới của PA3.

## Những phần thuộc PA3 đã có

- React/Vite trong client/, BrowserRouter, plain CSS được bundle; không đổi sang framework khác.
- G1–G11, bốn vai trò, các tài khoản Linh/Thảo/Mai/Tuấn/Superadmin; đổi vai trò bằng đăng xuất/đăng nhập.
- Câu chuyện Linh, Thảo, Mai, Tuấn, Phòng B; giá 1.800.000đ, cọc 540.000đ và còn lại 1.260.000đ; GS-1024 sinh ra từ luồng, GS-1023 dùng để mở route trực tiếp.
- Dữ liệu nghiệp vụ qua API, token trong context và request, loading/error/empty, lỗi từng trường, chống gửi lặp và giới hạn ảnh.
- Mock chỉ dùng Node built-ins; dữ liệu seed, in-memory, bốn mode, token ổn định sau restart; contract có trước caller và có Changes.
- Luồng cọc thất bại/thành công, kiểm tra tranh chấp lúc cọc, công việc/preview, chọn tối đa 30 ảnh, thanh toán còn lại, giao/nhận ảnh, đổi/hủy và cài đặt.
- Các phiên bản client/dist được build sau thay đổi; file và ví dụ contract được kiểm lại trước khi đóng gói.

Email thật, gateway tiền thật, database bền vững và lưu trữ file cuối **không phải phần thiếu của PA3**: đề yêu cầu mock cho milestone này. Các mô tả trong FRONTEND.md không coi những việc ngoài phạm vi đó là lỗi chức năng của PA3.
