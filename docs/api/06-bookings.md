# bookings

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## PA#4 fresh-seed setup

The seeded c-booking proposal is pending. This file first records Linh's agreement; it does not rely on 05-proposals.md having run.

```http
PATCH /api/conversations/c-booking/proposals/p-booking
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision":"accepted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversation":{…}}
```

## POST /api/bookings

Tạo booking chỉ khi đề xuất cuối được đồng ý; liên kết hội thoại; 409 chưa đồng ý/đã tạo/xung đột.

Caller in example: thao. Canonical roles: see endpoint table. conversationId: required ID; packageId: required ID từ catalogue. 404 không có hội thoại/gói.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"c-booking","packageId":"premium"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"booking":{"id":"GS-1024","customerId":"u-linh","customerName":"Linh","conversationId":"c-booking","packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Chờ cọc 30%","depositPaid":false,"balancePaid":false,"shootDone":false,"photos":[],"selectedPhotoIds":[],"finalUrl":null}}
```

## GET /api/bookings

Customer: của mình; admin: tất cả; staff: đã được phân công.

Caller in example: linh. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/bookings
Authorization: Bearer {{token:linh}}


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookings":[{"id":"GS-1023","customerId":"u-linh","customerName":"Linh","conversationId":null,"packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-23","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Đã đặt lịch","depositPaid":true,"balancePaid":false,"shootDone":true,"photos":[{"id":"photo-seed-1","name":"Khoảnh khắc 01","url":"..."},{"id":"photo-seed-2","name":"Khoảnh khắc 02","url":"..."},{"id":"photo-seed-3","name":"Khoảnh khắc 03","url":"..."},{"id":"photo-seed-4","name":"Khoảnh khắc 04","url":"..."},{"id":"photo-seed-5","name":"Khoảnh khắc 05","url":"..."},{"id":"photo-seed-6","name":"Khoảnh khắc 06","url":"..."},{"id":"photo-seed-7","name":"Khoảnh khắc 07","url":"..."},{"id":"photo-seed-8","name":"Khoảnh khắc 08","url":"..."},{"id":"photo-seed-9","name":"Khoảnh khắc 09","url":"..."},{"id":"photo-seed-10","name":"Khoảnh khắc 10","url":"..."},{"id":"photo-seed-11","name":"Khoảnh khắc 11","url":"..."},{"id":"photo-seed-12","name":"Khoảnh khắc 12","url":"..."},{"id":"photo-seed-13","name":"Khoảnh khắc 13","url":"..."},{"id":"photo-seed-14","name":"Khoảnh khắc 14","url":"..."},{"id":"photo-seed-15","name":"Khoảnh khắc 15","url":"..."},{"id":"photo-seed-16","name":"Khoảnh khắc 16","url":"..."},{"id":"photo-seed-17","name":"Khoảnh khắc 17","url":"..."},{"id":"photo-seed-18","name":"Khoảnh khắc 18","url":"..."},{"id":"photo-seed-19","name":"Khoảnh khắc 19","url":"..."},{"id":"photo-seed-20","name":"Khoảnh khắc 20","url":"..."},{"id":"photo-seed-21","name":"Khoảnh khắc 21","url":"..."},{"id":"photo-seed-22","name":"Khoảnh khắc 22","url":"..."},{"id":"photo-seed-23","name":"Khoảnh khắc 23","url":"..."},{"id":"photo-seed-24","name":"Khoảnh khắc 24","url":"..."},{"id":"photo-seed-25","name":"Khoảnh khắc 25","url":"..."},{"id":"photo-seed-26","name":"Khoảnh khắc 26","url":"..."},{"id":"photo-seed-27","name":"Khoảnh khắc 27","url":"..."},{"id":"photo-seed-28","name":"Khoảnh khắc 28","url":"..."},{"id":"photo-seed-29","name":"Khoảnh khắc 29","url":"..."},{"id":"photo-seed-30","name":"Khoảnh khắc 30","url":"..."},{"id":"photo-seed-31","name":"Khoảnh khắc 31","url":"..."},{"id":"photo-seed-32","name":"Khoảnh khắc 32","url":"..."}],"selectedPhotoIds":[],"finalUrl":null},{"id":"GS-1024","customerId":"u-linh","customerName":"Linh","conversationId":"c-booking","packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Chờ cọc 30%","depositPaid":false,"balancePaid":false,"shootDone":false,"photos":[],"selectedPhotoIds":[],"finalUrl":null}]}
```

## GET /api/bookings/GS-1024

Chi tiết lịch, tiền, ảnh, lựa chọn, file.

Caller in example: linh. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking":{"id":"GS-1024","customerId":"u-linh","customerName":"Linh","conversationId":"c-booking","packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Chờ cọc 30%","depositPaid":false,"balancePaid":false,"shootDone":false,"photos":[],"selectedPhotoIds":[],"finalUrl":null}}
```

## Error answer examples

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

400: missing/invalid creation fields. 401: missing/invalid token. 403: non-admin creation, wrong role or ownership/assignment on reads. 404: conversation/package/booking missing. 409: latest proposal not accepted, duplicate booking or resource conflict. 413: oversized creation body. 500: error mode/unexpected failure. GET list returns 200 with [] when none is visible.

### HTTP 400

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu chưa hợp lệ.",
    "fields": {
      "conversationId": "Chọn hội thoại.",
      "packageId": "Chọn gói."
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

- 2026-12-18 PA#4: Added the own-customer agreement request inside this file so booking creation works on a fresh seed; the fixture conversation is separate from the G3-G6 c-linh story.

- 2026-12-02: Rubric audit corrected error examples to the actual single-error envelope (HTTP status outside the JSON), resource-specific fields and applicable statuses. Endpoint behavior and ordered success examples are unchanged.

- 2026-12-02: Corrected initial illustrative list lengths, proposal history and payment booleans to the contract's ordered examples after reviewing contract-check notes. No endpoint or API behavior changed; variable timestamps and data URIs remain explicit wildcards.

- 2026-12-02: Initial contract, committed before mock and React callers.
