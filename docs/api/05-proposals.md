# proposals

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## POST /api/conversations/c-linh/proposals

Gửi đề xuất vào hội thoại. Xung đột 409; hội thoại đã có booking 409.

Caller in example: thao. Canonical roles: see endpoint table. date: required YYYY-MM-DD thực; makeupStart,shootStart,shootEnd: required HH:mm; makeupStart < shootStart < shootEnd; khoảng makeup 1 giờ, chụp 2 giờ; giờ phải nằm trong settings. makeupArtistId: required ID nhân viên makeup; photographerId: required ID photographer; roomId: required ID phòng. ignoreBookingId: optional ID booking khi đổi lịch. Kiểm tra từng người/phòng đúng thời gian cần; chồng lấn [start,end), không tính booking Chờ cọc/Đã hủy. 400 từng trường sai; 404 ignoreBookingId không tồn tại.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"conversation":{"id":"c-linh","customerId":"u-linh","customerName":"Linh","status":"Đang tư vấn","request":{"shootType":"Tốt nghiệp cá nhân","preferredDate":"2026-10-24","preferredTime":"09:00","extras":["makeup"]},"messages":[{"id":"m-1","senderId":"u-linh","senderName":"Linh","text":"Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?","sentAt":"..."},{"id":"m-3","senderId":"u-thao","senderName":"Thảo","text":"Studio sẽ kiểm tra tài nguyên.","sentAt":"..."},{"id":"m-4","senderId":"u-thao","senderName":"Thảo","text":"Đề xuất: trang điểm 13:00–14:00, chụp 14:00–16:00 ngày 2026-10-24. Lịch chỉ được giữ sau khi cọc thành công.","sentAt":"..."}],"proposals":[{"id":"p-1","schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"decision":"pending"}],"bookingId":null}}
```

## PATCH /api/conversations/c-linh/proposals/p-1

Khách từ chối đề xuất. Đề xuất đã trả lời: 409.

Caller in example: linh. Canonical roles: see endpoint table. decision: required enum accepted|declined; id và proposalId phải tồn tại, 404. Chỉ khách sở hữu hội thoại.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
PATCH /api/conversations/c-linh/proposals/p-1
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision":"declined"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversation":{"id":"c-linh","customerId":"u-linh","customerName":"Linh","status":"Đang tư vấn","request":{"shootType":"Tốt nghiệp cá nhân","preferredDate":"2026-10-24","preferredTime":"09:00","extras":["makeup"]},"messages":[{"id":"m-1","senderId":"u-linh","senderName":"Linh","text":"Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?","sentAt":"..."},{"id":"m-3","senderId":"u-thao","senderName":"Thảo","text":"Studio sẽ kiểm tra tài nguyên.","sentAt":"..."},{"id":"m-4","senderId":"u-thao","senderName":"Thảo","text":"Đề xuất: trang điểm 13:00–14:00, chụp 14:00–16:00 ngày 2026-10-24. Lịch chỉ được giữ sau khi cọc thành công.","sentAt":"..."},{"id":"m-5","senderId":"u-linh","senderName":"Linh","text":"Tôi chưa đồng ý, vui lòng tư vấn lịch khác.","sentAt":"..."}],"proposals":[{"id":"p-1","schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"decision":"declined"}],"bookingId":null}}
```

## POST /api/conversations/c-linh/proposals

Đề xuất lần hai sau từ chối.

Caller in example: thao. Canonical roles: see endpoint table. date: required YYYY-MM-DD thực; makeupStart,shootStart,shootEnd: required HH:mm; makeupStart < shootStart < shootEnd; khoảng makeup 1 giờ, chụp 2 giờ; giờ phải nằm trong settings. makeupArtistId: required ID nhân viên makeup; photographerId: required ID photographer; roomId: required ID phòng. ignoreBookingId: optional ID booking khi đổi lịch. Kiểm tra từng người/phòng đúng thời gian cần; chồng lấn [start,end), không tính booking Chờ cọc/Đã hủy. 400 từng trường sai; 404 ignoreBookingId không tồn tại.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"conversation":{"id":"c-linh","customerId":"u-linh","customerName":"Linh","status":"Đang tư vấn","request":{"shootType":"Tốt nghiệp cá nhân","preferredDate":"2026-10-24","preferredTime":"09:00","extras":["makeup"]},"messages":[{"id":"m-1","senderId":"u-linh","senderName":"Linh","text":"Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?","sentAt":"..."},{"id":"m-3","senderId":"u-thao","senderName":"Thảo","text":"Studio sẽ kiểm tra tài nguyên.","sentAt":"..."},{"id":"m-4","senderId":"u-thao","senderName":"Thảo","text":"Đề xuất: trang điểm 13:00–14:00, chụp 14:00–16:00 ngày 2026-10-24. Lịch chỉ được giữ sau khi cọc thành công.","sentAt":"..."},{"id":"m-5","senderId":"u-linh","senderName":"Linh","text":"Tôi chưa đồng ý, vui lòng tư vấn lịch khác.","sentAt":"..."},{"id":"m-6","senderId":"u-thao","senderName":"Thảo","text":"Đề xuất: trang điểm 13:00–14:00, chụp 14:00–16:00 ngày 2026-10-24. Lịch chỉ được giữ sau khi cọc thành công.","sentAt":"..."}],"proposals":[{"id":"p-1","schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"decision":"declined"},{"id":"p-2","schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"decision":"pending"}],"bookingId":null}}
```

## PATCH /api/conversations/c-linh/proposals/p-2

Khách đồng ý; không giữ chỗ trước cọc.

Caller in example: linh. Canonical roles: see endpoint table. decision: required enum accepted|declined; 404 id/proposalId; 409 đã phản hồi.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
PATCH /api/conversations/c-linh/proposals/p-2
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision":"accepted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversation":{"id":"c-linh","customerId":"u-linh","customerName":"Linh","status":"Đã chốt lịch","request":{"shootType":"Tốt nghiệp cá nhân","preferredDate":"2026-10-24","preferredTime":"09:00","extras":["makeup"]},"messages":[{"id":"m-1","senderId":"u-linh","senderName":"Linh","text":"Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?","sentAt":"..."},{"id":"m-3","senderId":"u-thao","senderName":"Thảo","text":"Studio sẽ kiểm tra tài nguyên.","sentAt":"..."},{"id":"m-4","senderId":"u-thao","senderName":"Thảo","text":"Đề xuất: trang điểm 13:00–14:00, chụp 14:00–16:00 ngày 2026-10-24. Lịch chỉ được giữ sau khi cọc thành công.","sentAt":"..."},{"id":"m-5","senderId":"u-linh","senderName":"Linh","text":"Tôi chưa đồng ý, vui lòng tư vấn lịch khác.","sentAt":"..."},{"id":"m-6","senderId":"u-thao","senderName":"Thảo","text":"Đề xuất: trang điểm 13:00–14:00, chụp 14:00–16:00 ngày 2026-10-24. Lịch chỉ được giữ sau khi cọc thành công.","sentAt":"..."},{"id":"m-7","senderId":"u-linh","senderName":"Linh","text":"Tôi đồng ý với lịch đề xuất.","sentAt":"..."}],"proposals":[{"id":"p-1","schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"decision":"declined"},{"id":"p-2","schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"decision":"accepted"}],"bookingId":null}}
```

## Error answer examples

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

400: proposal schedule fields use 04-resources.md; decision must be accepted/declined. 401: missing/invalid token. 403: only Admin proposes and only owning Customer responds. 404: conversation/proposal missing. 409: resources clash, conversation already booked, proposal already answered or superseded. 413: oversized mutation body. 500: error mode/unexpected failure.

### HTTP 400

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu chưa hợp lệ.",
    "fields": {
      "decision": "Chọn đồng ý hoặc từ chối."
    }
  }
}
```

### HTTP 401

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Vui lòng đăng nhập.",
    "fields": {}
  }
}
```

### HTTP 403

```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không có quyền thực hiện thao tác này.",
    "fields": {}
  }
}
```

### HTTP 404

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Không tìm thấy dữ liệu.",
    "fields": {}
  }
}
```

### HTTP 409

```json
{
  "error": {
    "code": "CONFLICT",
    "message": "Thao tác chưa được phép ở trạng thái hiện tại.",
    "fields": {}
  }
}
```

### HTTP 413

```json
{
  "error": {
    "code": "PAYLOAD_TOO_LARGE",
    "message": "Nội dung vượt quá 8 MiB.",
    "fields": {}
  }
}
```

### HTTP 500

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Máy chủ tạm thời gặp lỗi. Vui lòng thử lại.",
    "fields": {}
  }
}
```

## Changes

- 2026-12-02: Rubric audit corrected error examples to the actual single-error envelope (HTTP status outside the JSON), resource-specific fields and applicable statuses. Endpoint behavior and ordered success examples are unchanged.

- 2026-12-02: Corrected initial illustrative list lengths, proposal history and payment booleans to the contract's ordered examples after reviewing contract-check notes. No endpoint or API behavior changed; variable timestamps and data URIs remain explicit wildcards.

- 2026-12-02: Initial contract, committed before mock and React callers.
