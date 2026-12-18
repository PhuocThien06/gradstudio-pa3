# payments

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## POST /api/bookings/GS-1024/payments

Tạo phiên VNPay sandbox. Không đổi trạng thái trước kết quả đã xác minh. Số tiền do server tính từ booking. `redirectUrl` là URL VNPay đã ký; `returnUrl` là `http://localhost:4173/payments/result?id=<payment id>`. 409 đã trả/hủy; balance cần shootDone và ít nhất một ảnh chọn.

Caller in example: linh. Canonical roles: see endpoint table. kind: required enum deposit|balance; path id booking. Chỉ customer sở hữu.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind":"deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment":{"id":"pay-1","bookingId":"GS-1024","kind":"deposit","amount":540000,"status":"pending","redirectUrl":"...","returnUrl":"..."}}
```

## GET /api/payments/pay-1

Chi tiết phiên. 404 trước khi tạo (route hiển thị lời giải thích).

Caller in example: linh. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/payments/pay-1
Authorization: Bearer {{token:linh}}


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"payment":{"id":"pay-1","bookingId":"GS-1024","kind":"deposit","amount":540000,"status":"pending","redirectUrl":"...","returnUrl":"..."}}
```

## POST /api/payments/pay-1/result

Xác minh Return URL có chữ ký VNPay HMAC-SHA512, `vnp_TxnRef`, `vnp_TmnCode` và `vnp_Amount` đúng phiên thanh toán. Mã `vnp_ResponseCode=00` và `vnp_TransactionStatus=00` mới là thành công. Kết quả thất bại giữ Chờ cọc 30%. Kết quả lặp hợp lệ trả hiện trạng, không tạo thêm jobs/reminders. Chữ ký, mã đơn hoặc số tiền không hợp lệ bị từ chối, kể cả khi trình duyệt gửi `outcome=success`.

Caller in example: linh. Canonical roles: see endpoint table. outcome: required enum success|failed; path id phiên thuộc customer.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/payments/pay-1/result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome":"failed"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"payment":{"id":"pay-1","bookingId":"GS-1024","kind":"deposit","amount":540000,"status":"failed","redirectUrl":"/payments/pay-1","returnUrl":"/payments/result?id=pay-1"},"booking":{"id":"GS-1024","customerId":"u-linh","customerName":"Linh","conversationId":"c-linh","packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Chờ cọc 30%","depositPaid":false,"balancePaid":false,"shootDone":false,"photos":[],"selectedPhotoIds":[],"finalUrl":null},"message":"Thanh toán thất bại. Bạn chưa bị ghi nhận khoản thanh toán; có thể thử lại."}
```

## POST /api/bookings/GS-1024/payments

Tạo lại sau thất bại.

Caller in example: linh. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind":"deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment":{"id":"pay-2","bookingId":"GS-1024","kind":"deposit","amount":540000,"status":"pending","redirectUrl":"/payments/pay-2","returnUrl":"/payments/result?id=pay-2"}}
```

## POST /api/payments/pay-2/result

Recheck xung đột khi cọc thành công; 409 nếu vừa bị chiếm; chỉ sau đó giữ lịch, tạo jobs và nhắc hẹn.

Caller in example: linh. Canonical roles: see endpoint table. outcome: required enum success|failed.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/payments/pay-2/result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome":"success"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"payment":{"id":"pay-2","bookingId":"GS-1024","kind":"deposit","amount":540000,"status":"success","redirectUrl":"/payments/pay-2","returnUrl":"/payments/result?id=pay-2"},"booking":{"id":"GS-1024","customerId":"u-linh","customerName":"Linh","conversationId":"c-linh","packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Đã đặt lịch","depositPaid":true,"balancePaid":false,"shootDone":false,"photos":[],"selectedPhotoIds":[],"finalUrl":null},"message":"Thanh toán thành công."}
```

## Error answer examples

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

400: kind must be deposit/balance; outcome must be success/failed (fields.outcome: Kết quả thanh toán không hợp lệ.). 401: missing/invalid token. 403: non-customer or another customer’s booking/payment. 404: booking/payment missing (including before a payment exists). 409: already paid, closed booking, balance before shoot/selection, changed outcome on a completed payment, or deposit recheck conflict. 413: oversized mutation body. 500: error mode/unexpected failure. A simulated failed payment is a valid 200 result, not an HTTP error.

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

- 2026-12-18 PA#4: `redirectUrl` is a signed VNPay sandbox URL; result confirmation uses a signed return query instead of a client-declared outcome. The old PA#3 result examples below document the mock-only flow and will be replaced by independently runnable PA#4 examples before submission.
- 2026-12-02: Rubric audit corrected error examples to the actual single-error envelope (HTTP status outside the JSON), resource-specific fields and applicable statuses. Endpoint behavior and ordered success examples are unchanged.

- 2026-12-02: Corrected initial illustrative list lengths, proposal history and payment booleans to the contract's ordered examples after reviewing contract-check notes. No endpoint or API behavior changed; variable timestamps and data URIs remain explicit wildcards.

- 2026-12-02: Initial contract, committed before mock and React callers.
