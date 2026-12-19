# payments

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## POST /api/bookings/GS-1022/payments

Tạo phiên VNPay sandbox. Không đổi trạng thái trước kết quả đã xác minh. Số tiền do server tính từ booking. `redirectUrl` là URL VNPay đã ký; `returnUrl` là `http://localhost:4173/payments/result?id=<payment id>`. 409 đã trả/hủy; balance cần shootDone và ít nhất một ảnh chọn.

Caller in example: linh. Canonical roles: see endpoint table. `kind`: required enum deposit|balance. `retry`: optional boolean. When omitted or false, an existing pending attempt is returned unchanged; when true, that attempt is abandoned as failed and a fresh payment with a new internal ID and unique VNPay transaction reference is created. Neither action changes the booking's paid status. Path id booking. Chỉ customer sở hữu.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/bookings/GS-1022/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind":"deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment":{"id":"pay-1","bookingId":"GS-1022","kind":"deposit","amount":540000,"status":"pending","redirectUrl":"...","returnUrl":"..."}}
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

{"payment":{"id":"pay-1","bookingId":"GS-1022","kind":"deposit","amount":540000,"status":"pending","redirectUrl":"...","returnUrl":"..."}}
```

## POST /api/payments/pay-1/result

A browser-supplied outcome is not evidence of payment. This negative example is independently runnable; the successful signed VNPay return is exercised by the sandbox walk and R8 check in BACKEND.md.

Caller in example: linh. `returnQuery`: required signed VNPay return query string. The server verifies the signature, merchant code, transaction reference and amount before any mutation.

```http
POST /api/payments/pay-1/result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"returnQuery":"outcome=success"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Kết quả VNPay không hợp lệ.","fields":{"returnQuery":"Chữ ký, mã giao dịch hoặc số tiền không hợp lệ."}}}
```

## Error answer examples

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

400: kind must be deposit/balance; retry, if supplied, must be boolean; returnQuery must be a signed VNPay return (fields.returnQuery: Chữ ký, mã giao dịch hoặc số tiền không hợp lệ.). 401: missing/invalid token. 403: non-customer or another customer’s booking/payment. 404: booking/payment missing (including before a payment exists). 409: already paid, closed booking, balance before shoot/selection, changed outcome on a completed payment, or deposit recheck conflict. 413: oversized mutation body. 500: error mode/unexpected failure. A simulated failed payment is a valid 200 result, not an HTTP error.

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

- 2026-12-19 PA#4: Each new payment attempt uses a fresh alphanumeric VNPay `vnp_TxnRef` stored in its signed redirect URL, independent of the sequential internal `pay-N` ID. This prevents reference collisions across reseeded or separate local databases using the same merchant on one day. `POST /api/bookings/:id/payments` accepts optional boolean `retry`; true abandons an existing pending attempt and returns a new attempt/reference without marking the booking paid. Without retry the endpoint returns the existing pending attempt unchanged. The public payment JSON fields and signed Return URL result path remain the same. This change follows the student's observed duplicate/expired VNPay payment page.

- 2026-12-18 PA#4: VNPay `vnp_TxnRef` is alphanumeric as required by its sandbox API; it is deterministically derived from the internal `pay-N` payment ID (for example `pay-1` → `pay1`). The API payment ID and result path are unchanged. Signed returns must match this gateway reference.
- 2026-12-18 PA#4: Deposit examples use independently seeded GS-1022 and document the forged-result refusal; real success must come from a signed VNPay Return URL.

- 2026-12-18 PA#4: `redirectUrl` is a signed VNPay sandbox URL; result confirmation uses a signed return query instead of a client-declared outcome. The old PA#3 result examples below document the mock-only flow and will be replaced by independently runnable PA#4 examples before submission.
- 2026-12-02: Rubric audit corrected error examples to the actual single-error envelope (HTTP status outside the JSON), resource-specific fields and applicable statuses. Endpoint behavior and ordered success examples are unchanged.

- 2026-12-02: Corrected initial illustrative list lengths, proposal history and payment booleans to the contract's ordered examples after reviewing contract-check notes. No endpoint or API behavior changed; variable timestamps and data URIs remain explicit wildcards.

- 2026-12-02: Initial contract, committed before mock and React callers.
