# Minh chứng kiểm thử PA#3

- Đỗ Phước Thiện — 24120139.
- G1–G11: hoàn tất trong trình duyệt từ bản client/dist.
- Contract: 35/35 strict-values; 28 endpoint; không sửa công cụ của đề.
- Responsive/direct routes: 72 ca ở 360/768/1280; không cuộn ngang, đủ nhãn và h1.
- Modes: 57 ca trên tất cả màn hình có dữ liệu seed, gồm visitor và bốn vai trò (cả Mai/Tuấn).
- API invariants: 64 yêu cầu; forms: 4 phép thử tập trung.
- W3C Nu: 13 bản HTML, 0 lỗi/0 cảnh báo.
- Runtime browser: 0 ngoại lệ JS, 0 yêu cầu ngoài localhost.
- npm ci + build sạch: thành công, cùng hash với bản nộp; npm audit: 0 lỗ hổng.

Kết quả máy: verification.json, contract-final.json/txt, api-invariants.json, forms.json, build.json. HTML đã render: rendered-*.html; phản hồi W3C: w3c-*.json. Các ảnh PNG là ảnh chụp thật từ trình duyệt thử nghiệm. contract-initial.json và api-null-initial.json giữ lại lỗi/ghi chú ban đầu làm minh chứng cho AI-LOG; chúng không phải kết quả cuối.

Chạy lại: xem FRONTEND.md và các tools/verify*.mjs. Không cần các runtime QA để mở bản build hoặc chạy mock.
