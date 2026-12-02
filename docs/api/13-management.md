# management

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## PATCH /api/bookings/GS-1023

Đổi lịch kèm clash check lại; đồng bộ công việc và reminders. Booking hoàn thành/hủy:409.

Caller in example: thao. Canonical roles: see endpoint table. action: required reschedule|cancel. reschedule: các trường schedule như resources; cancel: không cần schedule. 409 xung đột.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
PATCH /api/bookings/GS-1023
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"action":"reschedule","date":"2026-10-25","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking":{"id":"GS-1023","customerId":"u-linh","customerName":"Linh","conversationId":null,"packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-25","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Đã đặt lịch","depositPaid":true,"balancePaid":false,"shootDone":true,"photos":[{"id":"photo-seed-1","name":"Khoảnh khắc 01","url":"..."},{"id":"photo-seed-2","name":"Khoảnh khắc 02","url":"..."},{"id":"photo-seed-3","name":"Khoảnh khắc 03","url":"..."},{"id":"photo-seed-4","name":"Khoảnh khắc 04","url":"..."},{"id":"photo-seed-5","name":"Khoảnh khắc 05","url":"..."},{"id":"photo-seed-6","name":"Khoảnh khắc 06","url":"..."},{"id":"photo-seed-7","name":"Khoảnh khắc 07","url":"..."},{"id":"photo-seed-8","name":"Khoảnh khắc 08","url":"..."},{"id":"photo-seed-9","name":"Khoảnh khắc 09","url":"..."},{"id":"photo-seed-10","name":"Khoảnh khắc 10","url":"..."},{"id":"photo-seed-11","name":"Khoảnh khắc 11","url":"..."},{"id":"photo-seed-12","name":"Khoảnh khắc 12","url":"..."},{"id":"photo-seed-13","name":"Khoảnh khắc 13","url":"..."},{"id":"photo-seed-14","name":"Khoảnh khắc 14","url":"..."},{"id":"photo-seed-15","name":"Khoảnh khắc 15","url":"..."},{"id":"photo-seed-16","name":"Khoảnh khắc 16","url":"..."},{"id":"photo-seed-17","name":"Khoảnh khắc 17","url":"..."},{"id":"photo-seed-18","name":"Khoảnh khắc 18","url":"..."},{"id":"photo-seed-19","name":"Khoảnh khắc 19","url":"..."},{"id":"photo-seed-20","name":"Khoảnh khắc 20","url":"..."},{"id":"photo-seed-21","name":"Khoảnh khắc 21","url":"..."},{"id":"photo-seed-22","name":"Khoảnh khắc 22","url":"..."},{"id":"photo-seed-23","name":"Khoảnh khắc 23","url":"..."},{"id":"photo-seed-24","name":"Khoảnh khắc 24","url":"..."},{"id":"photo-seed-25","name":"Khoảnh khắc 25","url":"..."},{"id":"photo-seed-26","name":"Khoảnh khắc 26","url":"..."},{"id":"photo-seed-27","name":"Khoảnh khắc 27","url":"..."},{"id":"photo-seed-28","name":"Khoảnh khắc 28","url":"..."},{"id":"photo-seed-29","name":"Khoảnh khắc 29","url":"..."},{"id":"photo-seed-30","name":"Khoảnh khắc 30","url":"..."},{"id":"photo-seed-31","name":"Khoảnh khắc 31","url":"..."},{"id":"photo-seed-32","name":"Khoảnh khắc 32","url":"..."}],"selectedPhotoIds":[],"finalUrl":null}}
```

## PATCH /api/bookings/GS-1023

Hủy booking, bỏ việc và nhắc hẹn; giải phóng tài nguyên.

Caller in example: thao. Canonical roles: see endpoint table. action: required cancel|reschedule.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
PATCH /api/bookings/GS-1023
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"action":"cancel"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking":{"id":"GS-1023","customerId":"u-linh","customerName":"Linh","conversationId":null,"packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-25","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Đã hủy","depositPaid":true,"balancePaid":false,"shootDone":true,"photos":[{"id":"photo-seed-1","name":"Khoảnh khắc 01","url":"..."},{"id":"photo-seed-2","name":"Khoảnh khắc 02","url":"..."},{"id":"photo-seed-3","name":"Khoảnh khắc 03","url":"..."},{"id":"photo-seed-4","name":"Khoảnh khắc 04","url":"..."},{"id":"photo-seed-5","name":"Khoảnh khắc 05","url":"..."},{"id":"photo-seed-6","name":"Khoảnh khắc 06","url":"..."},{"id":"photo-seed-7","name":"Khoảnh khắc 07","url":"..."},{"id":"photo-seed-8","name":"Khoảnh khắc 08","url":"..."},{"id":"photo-seed-9","name":"Khoảnh khắc 09","url":"..."},{"id":"photo-seed-10","name":"Khoảnh khắc 10","url":"..."},{"id":"photo-seed-11","name":"Khoảnh khắc 11","url":"..."},{"id":"photo-seed-12","name":"Khoảnh khắc 12","url":"..."},{"id":"photo-seed-13","name":"Khoảnh khắc 13","url":"..."},{"id":"photo-seed-14","name":"Khoảnh khắc 14","url":"..."},{"id":"photo-seed-15","name":"Khoảnh khắc 15","url":"..."},{"id":"photo-seed-16","name":"Khoảnh khắc 16","url":"..."},{"id":"photo-seed-17","name":"Khoảnh khắc 17","url":"..."},{"id":"photo-seed-18","name":"Khoảnh khắc 18","url":"..."},{"id":"photo-seed-19","name":"Khoảnh khắc 19","url":"..."},{"id":"photo-seed-20","name":"Khoảnh khắc 20","url":"..."},{"id":"photo-seed-21","name":"Khoảnh khắc 21","url":"..."},{"id":"photo-seed-22","name":"Khoảnh khắc 22","url":"..."},{"id":"photo-seed-23","name":"Khoảnh khắc 23","url":"..."},{"id":"photo-seed-24","name":"Khoảnh khắc 24","url":"..."},{"id":"photo-seed-25","name":"Khoảnh khắc 25","url":"..."},{"id":"photo-seed-26","name":"Khoảnh khắc 26","url":"..."},{"id":"photo-seed-27","name":"Khoảnh khắc 27","url":"..."},{"id":"photo-seed-28","name":"Khoảnh khắc 28","url":"..."},{"id":"photo-seed-29","name":"Khoảnh khắc 29","url":"..."},{"id":"photo-seed-30","name":"Khoảnh khắc 30","url":"..."},{"id":"photo-seed-31","name":"Khoảnh khắc 31","url":"..."},{"id":"photo-seed-32","name":"Khoảnh khắc 32","url":"..."}],"selectedPhotoIds":[],"finalUrl":null}}
```

## Error answer examples

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

400: action must be reschedule/cancel; reschedule fields follow 04-resources.md with per-field errors. 401: missing/invalid token. 403: non-admin. 404: booking missing. 409: completed/cancelled booking or resource clash at new time. 413: oversized body. 500: error mode/unexpected failure. Successful change synchronizes assigned jobs/reminders; cancel removes them.

### HTTP 400

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu chưa hợp lệ.",
    "fields": {
      "action": "Chọn đổi lịch hoặc hủy."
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
