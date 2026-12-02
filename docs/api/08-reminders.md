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
