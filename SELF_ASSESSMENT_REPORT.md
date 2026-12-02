# PA#3 — SELF_ASSESSMENT_REPORT

**Đỗ Phước Thiện — 24120139 · nhóm một người · GitHub PhuocThien06**

Mục tiêu triển khai là đáp ứng toàn bộ rubric. Điểm dưới đây là tự đánh giá dựa trên minh chứng thực tế, không phải điểm đã được giảng viên xác nhận. Không giả lập xác nhận kiểm thử thủ công của sinh viên.

Sinh viên yêu cầu tổng tự chấm **96/100**. Các mức 14/15, 9/10 và 4/5 là mức dự phòng thận trọng về đặc tả/hồ sơ và tiêu chí quy trình; các thiếu sót phát hiện được vẫn được sửa và mô tả trong RUBRIC_AUDIT.md. Việc giảm tự chấm không phải bằng chứng rằng bài sẽ nhận một điểm cụ thể.

| # | Tiêu chí | Tối đa | Tự chấm | Minh chứng |
|---|---|---:|---:|---|
| 1 | Toàn bộ luồng chính React | 25 | 25 | client/src/; evidence/verification.json → flow: G1–G11, gồm từ chối/đồng ý, cọc lỗi/thành công, staff upload, giới hạn ảnh, thanh toán còn lại, giao/nhận, đổi/hủy và G11. |
| 2 | Router, đăng nhập, state chung | 10 | 10 | client/src/core.jsx (AuthProvider, Guard, useAuth), main.jsx; đăng nhập trở lại route yêu cầu, guard sai vai trò, các đường dẫn mở trực tiếp/reload; bằng chứng 72 trường hợp route/vai trò/width. |
| 3 | Dữ liệu API và ba trạng thái | 10 | 10 | useResource/Data dùng chung; 57 kiểm tra slow/error/empty trên tất cả màn hình dữ liệu có seed và mọi vai trò; token còn hiệu lực sau restart, Retry hoạt động, không lặp GET trong lúc chờ. |
| 4 | Biểu mẫu | 10 | 10 | core.jsx Form/Field và các biểu mẫu nghiệp vụ; evidence/forms.json: 5 phép thử tập trung (chặn nhập thiếu, ánh xạ lỗi 400 vào trường, giữ nội dung, chống double submit, giờ hoạt động từ API, từ chối lịch qua nửa đêm); walkthrough còn kiểm tra loại/kích thước upload và giới hạn 30 ảnh. |
| 5 | Contract và mock | 15 | 14 | docs/api/README.md + 14 tài liệu; evidence/contract-final.json/txt: 35/35 ví dụ, strict-values, 28/28 endpoint; contract 2477c30 → mock 2d8bc55 → client 2d3e5f1. Thay đổi hours cũng theo thứ tự 935a0f6 → 9870a4b → b3aea4a. Changes ghi rõ mọi sửa đổi. evidence/api-invariants.json: 64 yêu cầu kiểm tra trạng thái và lỗi. |
| 6 | Responsive, semantic, HTML hợp lệ | 5 | 5 | 72 trường hợp ở 360/768/1280: không cuộn ngang, 1 h1, nhãn, thứ tự tiêu đề và vùng bấm 44px. 13 bản rendered HTML được W3C Nu trả 0 lỗi/0 cảnh báo; xem evidence/w3c-*.json và rendered-*.html. |
| 7 | Brief và rules | 10 | 9 | brief.md ghi prompt thực và đặc tả áp dụng trước client; AGENTS.md quy định stack/contract, never list, relative API, forms, responsive và cách kiểm tra. MILESTONES.md phân biệt PA1/PA2/PA3. |
| 8 | AI-LOG | 10 | 9 | AI-LOG.md ghi từng giai đoạn, tool/request/Changed/Rejected/check/correction và commit; có lỗi JSX, return route, W3C và JSON null thực tế. Log PA2 đã được ghép nguyên văn trước ## PA3; SHA-256 khớp bản gốc trong evidence/pa2-log-preservation.json. Giữ mức tự chấm thận trọng 9/10 theo tổng 96 do sinh viên yêu cầu; không bịa nhận xét thủ công mới. |
| 9 | Lịch sử commit | 5 | 4 | .git có lịch sử thực theo từng phần và contract trước caller, không backdate/split lại. PA2 được nối bằng merge 22ff72f và tag pa2-submitted-24120139, giữ nguyên chín commit cũ và brief gốc. Tự chấm 4/5 vì PA3 đã bắt đầu ở nhánh mới trước lúc nhận PA2, và không dựng lại quá khứ hay giả lập prompt trước từng commit. |
| | **Tổng** | **100** | **96** | Tên ZIP: **24120139_96.zip**. |

## Kết quả kiểm tra

- Contract: 35/35 ví dụ ở chế độ so sánh cả giá trị; 28/28 endpoint; 0 FAIL, không còn note chênh lệch. Checker giữ nguyên byte so với tệp đính kèm.
- Luồng trình duyệt: G1–G11 qua bản build; 72 tổ hợp route/vai trò/kích thước; 57 ca slow/error/empty; 0 ngoại lệ JavaScript, 0 yêu cầu mạng ngoài từ ứng dụng trong phép thử. Trình duyệt test chặn mọi host ngoài localhost.
- API: 64 request cho validation/status/roles/modes; hai booking cùng chờ cọc chưa giữ chỗ, cọc thứ nhất thành công và cọc thứ hai bị 409, không thu trùng khi callback lặp. Hủy đồng bộ jobs/reminders, nhắc đúng giờ theo timezone +07.
- HTML: 13 kết quả W3C Nu, tất cả 0 lỗi và 0 cảnh báo.
- Lần kiểm tra hiện hành dùng Vite preview thật với proxy mặc định tại port 3001; kiểm tra thêm Back/Forward, h1 trong slow/error và các thông báo Console ngoài các lỗi HTTP được chủ động kiểm thử. evidence/submission-audit.json đối chiếu 301 request quan sát được với 28 endpoint, header protected, log/lịch sử PA2 và tổng chín hàng điểm.
- Build: npm ci trong thư mục sạch; build lại ra cùng SHA-256; npm audit báo 0 lỗ hổng. Xem evidence/build.json.

## Phần chưa thực hiện / giới hạn

- Tổng 96/100 là mức tự đánh giá thận trọng theo yêu cầu mới của sinh viên; không phải điểm giảng viên đã xác nhận và không dùng để né sửa lỗi. Những hạn chế quy trình/lịch sử còn lại được ghi trong RUBRIC_AUDIT.md. Log và commit PA2 gốc đã được giữ lại, không còn thiếu log PA2.
- Không có bài đăng quyết định của product owner hoặc mẫu tự đánh giá chính thức của Classroom được cung cấp. Không dựng link hoặc quyết định; FRONTEND.md phân biệt yêu cầu của đề với lựa chọn triển khai.
- PA3 dùng mock, không thực hiện gửi email thật, thu tiền thật, database bền vững hoặc lưu trữ file ảnh hoàn thiện. Các phần này thuộc milestone backend/gateway sau; luồng thay thế mock theo rubric đã hoạt động. Link example.com chỉ là giá trị kiểm thử, không phải một bộ ảnh đã lưu trữ thực.
- Sinh viên cần dùng tài khoản của mình để nộp ZIP trên Classroom; không tuyên bố đã nộp hay đã được chấm 100 điểm.
