# PA#3 — SELF_ASSESSMENT_REPORT

**Đỗ Phước Thiện — 24120139 · nhóm một người · GitHub PhuocThien06**

Mục tiêu triển khai là đáp ứng toàn bộ rubric. Điểm dưới đây là tự đánh giá dựa trên minh chứng thực tế, không phải điểm đã được giảng viên xác nhận. Không giả lập xác nhận kiểm thử thủ công của sinh viên.

| # | Tiêu chí | Tối đa | Tự chấm | Minh chứng |
|---|---|---:|---:|---|
| 1 | Toàn bộ luồng chính React | 25 | 25 | client/src/; evidence/verification.json → flow: G1–G11, gồm từ chối/đồng ý, cọc lỗi/thành công, staff upload, giới hạn ảnh, thanh toán còn lại, giao/nhận, đổi/hủy và G11. |
| 2 | Router, đăng nhập, state chung | 10 | 10 | client/src/core.jsx (AuthProvider, Guard, useAuth), main.jsx; đăng nhập trở lại route yêu cầu, guard sai vai trò, các đường dẫn mở trực tiếp/reload; bằng chứng 72 trường hợp route/vai trò/width. |
| 3 | Dữ liệu API và ba trạng thái | 10 | 10 | useResource/Data dùng chung; 57 kiểm tra slow/error/empty trên tất cả màn hình dữ liệu có seed và mọi vai trò; token còn hiệu lực sau restart, Retry hoạt động, không lặp GET trong lúc chờ. |
| 4 | Biểu mẫu | 10 | 10 | core.jsx Form/Field và các biểu mẫu nghiệp vụ; evidence/forms.json: 4 phép thử tập trung (chặn nhập thiếu, ánh xạ lỗi 400 vào trường, giữ nội dung, chống double submit, giờ hoạt động từ API); walkthrough còn kiểm tra loại/kích thước upload và giới hạn 30 ảnh. |
| 5 | Contract và mock | 15 | 15 | docs/api/README.md + 14 tài liệu; evidence/contract-final.json/txt: 35/35 ví dụ, strict-values, 28/28 endpoint; contract 2477c30 → mock 2d8bc55 → client 2d3e5f1. Thay đổi hours cũng theo thứ tự 935a0f6 → 9870a4b → b3aea4a. Changes ghi rõ mọi sửa đổi. evidence/api-invariants.json: 64 yêu cầu kiểm tra trạng thái và lỗi. |
| 6 | Responsive, semantic, HTML hợp lệ | 5 | 5 | 72 trường hợp ở 360/768/1280: không cuộn ngang, 1 h1, nhãn, thứ tự tiêu đề và vùng bấm 44px. 13 bản rendered HTML được W3C Nu trả 0 lỗi/0 cảnh báo; xem evidence/w3c-*.json và rendered-*.html. |
| 7 | Brief và rules | 10 | 10 | brief.md ghi prompt thực và đặc tả áp dụng trước client; AGENTS.md quy định stack/contract, never list, relative API, forms, responsive và cách kiểm tra. MILESTONES.md phân biệt PA1/PA2/PA3. |
| 8 | AI-LOG | 10 | 9 | AI-LOG.md ghi từng giai đoạn, tool/request/Changed/Rejected/check/correction và commit; có lỗi JSX, return route, W3C và JSON null thực tế. Chừa 1 điểm vì chỉ có log PA3 theo yêu cầu người dùng, không ghép lại log PA2 như phần hướng dẫn nộp bài yêu cầu. |
| 9 | Lịch sử commit | 5 | 4 | .git có lịch sử thực theo từng phần và contract trước caller, không backdate/split lại. Chừa 1 điểm vì repo PA3 được tạo mới theo yêu cầu, chỉ lấy thông tin từ PA1/PA2 và không nhập lịch sử repo cũ; các tác vụ trong phiên do Codex thực hiện liên tục chứ không giả lập prompt của sinh viên trước từng commit. |
| | **Tổng** | **100** | **98** | Tên ZIP: **24120139_98.zip**. |

## Kết quả kiểm tra

- Contract: 35/35 ví dụ ở chế độ so sánh cả giá trị; 28/28 endpoint; 0 FAIL, không còn note chênh lệch. Checker giữ nguyên byte so với tệp đính kèm.
- Luồng trình duyệt: G1–G11 qua bản build; 72 tổ hợp route/vai trò/kích thước; 57 ca slow/error/empty; 0 ngoại lệ JavaScript, 0 yêu cầu mạng ngoài từ ứng dụng trong phép thử. Trình duyệt test chặn mọi host ngoài localhost.
- API: 64 request cho validation/status/roles/modes; hai booking cùng chờ cọc chưa giữ chỗ, cọc thứ nhất thành công và cọc thứ hai bị 409, không thu trùng khi callback lặp. Hủy đồng bộ jobs/reminders, nhắc đúng giờ theo timezone +07.
- HTML: 13 kết quả W3C Nu, tất cả 0 lỗi và 0 cảnh báo.
- Build: npm ci trong thư mục sạch; build lại ra cùng SHA-256; npm audit báo 0 lỗ hổng. Xem evidence/build.json.

## Phần chưa thực hiện / giới hạn

- Không ghép AI-LOG và lịch sử PA2 theo yêu cầu trực tiếp của người dùng; ghi rõ để người chấm tự quyết định, không thay đổi hồ sơ cũ hay bịa provenance. Điểm tự chấm đã dự phòng 2 điểm cho giới hạn hồ sơ này.
- Không có bài đăng quyết định của product owner hoặc mẫu tự đánh giá chính thức của Classroom được cung cấp. Không dựng link hoặc quyết định; FRONTEND.md phân biệt yêu cầu của đề với lựa chọn triển khai.
- PA3 dùng mock, không thực hiện gửi email thật, thu tiền thật, database bền vững hoặc lưu trữ file ảnh hoàn thiện. Các phần này thuộc milestone backend/gateway sau; luồng thay thế mock theo rubric đã hoạt động. Link example.com chỉ là giá trị kiểm thử, không phải một bộ ảnh đã lưu trữ thực.
- Sinh viên cần dùng tài khoản của mình để nộp ZIP trên Classroom; không tuyên bố đã nộp hay đã được chấm 100 điểm.
