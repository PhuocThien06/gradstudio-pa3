# delivery

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## PUT /api/bookings/GS-1021/delivery

Admin thêm link cuối sau chụp/chọn ảnh và đủ tiền. 409 nếu thiếu.

Caller in example: thao. Canonical roles: see endpoint table. url: required absolute HTTPS URL, ≤2048; chỉ admin.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
PUT /api/bookings/GS-1021/delivery
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"url":"https://example.com/gradstudio/GS-1021.zip"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking":{"id":"GS-1021","customerId":"u-linh","customerName":"Linh","conversationId":"c-linh","packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Đã đặt lịch","depositPaid":true,"balancePaid":true,"shootDone":true,"photos":[{"id":"photo-seed-1","name":"preview.png","url":"..."}],"selectedPhotoIds":["photo-seed-1"],"finalUrl":"https://example.com/gradstudio/GS-1021.zip"}}
```

## POST /api/bookings/GS-1021/receive

Khách Nhận ảnh khi đủ tiền và có link; hội thoại chuyển Hoàn thành. 409 chưa sẵn sàng.

Caller in example: linh. Canonical roles: see endpoint table. Body rỗng.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/bookings/GS-1021/receive
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking":{"id":"GS-1021","customerId":"u-linh","customerName":"Linh","conversationId":"c-linh","packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Hoàn thành","depositPaid":true,"balancePaid":true,"shootDone":true,"photos":[{"id":"photo-seed-1","name":"preview.png","url":"..."}],"selectedPhotoIds":["photo-seed-1"],"finalUrl":"https://example.com/gradstudio/GS-1021.zip"}}
```

## Error answer examples

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

400: invalid HTTPS delivery URL; malformed/non-object body for either mutation. 401: missing/invalid token. 403: only Admin sets delivery URL and only owning Customer receives. 404: booking missing. 409: missing shoot/photo selection/full payment, missing final URL, or inactive/finished booking. 413: oversized body. 500: error mode/unexpected failure.

### HTTP 400

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu chưa hợp lệ.",
    "fields": {
      "url": "Nhập link HTTPS hợp lệ (tối đa 2048 ký tự)."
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

- 2026-12-18 PA#4: Delivery examples use the fully paid GS-1021 seed fixture, independent of the gateway and earlier contract files.

- 2026-12-02: Rubric audit corrected error examples to the actual single-error envelope (HTTP status outside the JSON), resource-specific fields and applicable statuses. Endpoint behavior and ordered success examples are unchanged.

- 2026-12-02: Corrected initial illustrative list lengths, proposal history and payment booleans to the contract's ordered examples after reviewing contract-check notes. No endpoint or API behavior changed; variable timestamps and data URIs remain explicit wildcards.

- 2026-12-02: Initial contract, committed before mock and React callers.
