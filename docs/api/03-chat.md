# chat

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## GET /api/conversations

Khách chỉ thấy của mình; admin thấy mọi hội thoại.

Caller in example: linh. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/conversations
Authorization: Bearer {{token:linh}}


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversations":[{"id":"c-linh","customerId":"u-linh","customerName":"Linh","status":"Chưa trả lời","request":{"shootType":"Tốt nghiệp cá nhân","preferredDate":"2026-10-24","preferredTime":"09:00","extras":["makeup"]},"messages":[{"id":"m-1","senderId":"u-linh","senderName":"Linh","text":"Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?","sentAt":"..."}],"proposals":[],"bookingId":null}]}
```

## GET /api/conversations/c-linh

Chi tiết hội thoại, gồm tin nhắn, đề xuất và yêu cầu.

Caller in example: linh. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/conversations/c-linh
Authorization: Bearer {{token:linh}}


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversation":{"id":"c-linh","customerId":"u-linh","customerName":"Linh","status":"Chưa trả lời","request":{"shootType":"Tốt nghiệp cá nhân","preferredDate":"2026-10-24","preferredTime":"09:00","extras":["makeup"]},"messages":[{"id":"m-1","senderId":"u-linh","senderName":"Linh","text":"Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?","sentAt":"..."}],"proposals":[],"bookingId":null}}
```

## POST /api/conversations

Tạo yêu cầu và tin nhắn đầu tiên.

Caller in example: linh. Canonical roles: see endpoint table. message: required string 1–2000 sau trim; shootType: required một giá trị catalogue; preferredDate: required date YYYY-MM-DD thực; preferredTime: required HH:mm; extras: required string[] không trùng, ID từ catalogue.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/conversations
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"message":"Tôi muốn tư vấn thêm.","shootType":"Tốt nghiệp cá nhân","preferredDate":"2026-10-24","preferredTime":"09:00","extras":["makeup"]}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"conversation":{"id":"c-2","customerId":"u-linh","customerName":"Linh","status":"Chưa trả lời","request":{"shootType":"Tốt nghiệp cá nhân","preferredDate":"2026-10-24","preferredTime":"09:00","extras":["makeup"]},"messages":[{"id":"m-2","senderId":"u-linh","senderName":"Linh","text":"Tôi muốn tư vấn thêm.","sentAt":"..."}],"proposals":[],"bookingId":null}}
```

## POST /api/conversations/c-linh/messages

Gửi tin nhắn; admin trả lời đổi Chưa trả lời sang Đang tư vấn.

Caller in example: thao. Canonical roles: see endpoint table. text: required string 1–2000 sau trim. Path id: hội thoại thuộc quyền người gọi.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"text":"Studio sẽ kiểm tra tài nguyên."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversation":{"id":"c-linh","customerId":"u-linh","customerName":"Linh","status":"Đang tư vấn","request":{"shootType":"Tốt nghiệp cá nhân","preferredDate":"2026-10-24","preferredTime":"09:00","extras":["makeup"]},"messages":[{"id":"m-1","senderId":"u-linh","senderName":"Linh","text":"Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?","sentAt":"..."},{"id":"m-3","senderId":"u-thao","senderName":"Thảo","text":"Studio sẽ kiểm tra tài nguyên.","sentAt":"..."}],"proposals":[],"bookingId":null}}
```

## Error answer examples

All applicable errors preserve this envelope; field keys correspond to the invalid submitted field.

```json
{"status":400,"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu chưa hợp lệ.","fields":{"text":"Nhập từ 1 đến 2000 ký tự."}}}
```

```json
{"status":401,"error":{"code":"UNAUTHORIZED","message":"Vui lòng đăng nhập.","fields":{}}}
```

```json
{"status":403,"error":{"code":"FORBIDDEN","message":"Bạn không có quyền thực hiện thao tác này.","fields":{}}}
```

```json
{"status":404,"error":{"code":"NOT_FOUND","message":"Không tìm thấy dữ liệu.","fields":{}}}
```

```json
{"status":409,"error":{"code":"CONFLICT","message":"Thao tác chưa được phép ở trạng thái hiện tại.","fields":{}}}
```

```json
{"status":413,"error":{"code":"PAYLOAD_TOO_LARGE","message":"Nội dung vượt quá 8 MiB.","fields":{}}}
```

```json
{"status":500,"error":{"code":"INTERNAL_ERROR","message":"Máy chủ tạm thời gặp lỗi. Vui lòng thử lại.","fields":{}}}
```

## Changes

- 2026-12-02: Corrected initial illustrative list lengths, proposal history and payment booleans to the contract's ordered examples after reviewing contract-check notes. No endpoint or API behavior changed; variable timestamps and data URIs remain explicit wildcards.

- 2026-12-02: Initial contract, committed before mock and React callers.
