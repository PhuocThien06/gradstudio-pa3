# reminders

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## GET /api/reminders

Nhắc hẹn của khách; sendAt là ISO có offset, tính từ makeup trừ reminderHours.

Caller in example: linh. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/reminders
Authorization: Bearer {{token:linh}}


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"reminders":[{"id":"reminder-GS-1023","bookingId":"GS-1023","sendAt":"2026-10-22T06:00:00.000Z","channels":["email","account"],"emailStatus":"Đã gửi","text":"Linh vui lòng đến lúc 13:00 ngày 2026-10-23 để trang điểm; chụp 14:00–16:00 tại Phòng B."},{"id":"reminder-GS-1024","bookingId":"GS-1024","sendAt":"2026-10-23T06:00:00.000Z","channels":["email","account"],"emailStatus":"Đã gửi","text":"Linh vui lòng đến lúc 13:00 ngày 2026-10-24 để trang điểm; chụp 14:00–16:00 tại Phòng B."}]}
```

## Error answer examples

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

401: missing/invalid token. 403: non-customer. 500: error mode/unexpected failure. No body, path ID or query. No reminders is 200 with reminders=[], not an error.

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
