# balance

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## POST /api/bookings/GS-1024/payments

Thanh toán còn lại sau chụp và chọn ảnh.

Caller in example: linh. Canonical roles: see endpoint table. kind: required enum deposit|balance.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind":"balance"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment":{"id":"pay-3","bookingId":"GS-1024","kind":"balance","amount":1260000,"status":"pending","redirectUrl":"/payments/pay-3","returnUrl":"/payments/result?id=pay-3"}}
```

## POST /api/payments/pay-3/result

Kết quả thanh toán 70%.

Caller in example: linh. Canonical roles: see endpoint table. outcome: required enum success|failed.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/payments/pay-3/result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome":"success"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"payment":{"id":"pay-3","bookingId":"GS-1024","kind":"balance","amount":1260000,"status":"success","redirectUrl":"/payments/pay-3","returnUrl":"/payments/result?id=pay-3"},"booking":{"id":"GS-1024","customerId":"u-linh","customerName":"Linh","conversationId":"c-linh","packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Đã đặt lịch","depositPaid":true,"balancePaid":true,"shootDone":true,"photos":[{"id":"photo-GS-1024-1","name":"preview.png","url":"..."}],"selectedPhotoIds":["photo-GS-1024-1"],"finalUrl":null},"message":"Thanh toán thành công."}
```

## Error answer examples

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

Same payment endpoints and validation/error contract as 07-payments.md. These later ordered success examples exercise balance after the upload and selection steps; the index has one row per method/path, not a second API. 409 additionally covers missing paid deposit, unfinished shoot, no photo selection, already paid balance or closed booking.

### HTTP 400

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu chưa hợp lệ.",
    "fields": {
      "kind": "Chọn khoản thanh toán."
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
