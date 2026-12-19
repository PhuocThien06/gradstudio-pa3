# jobs

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## GET /api/jobs

Chỉ công việc được giao cho nhân viên đăng nhập.

Caller in example: tuan. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/jobs
Authorization: Bearer {{token:tuan}}


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"jobs":[{"id":"job-GS-1023-u-tuan","bookingId":"GS-1023","staffId":"u-tuan","role":"Chụp ảnh và chỉnh sửa","status":"Hoàn thành","customerName":"Linh","schedule":{"date":"2026-10-23","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"room":"Phòng B"}]}
```

## PATCH /api/jobs/job-GS-1023-u-tuan

Cập nhật việc; photographer Hoàn thành đánh dấu shootDone. 409 booking hủy hoặc photographer muốn hạ việc từ Hoàn thành sau khi khách đã thanh toán 70%.

Caller in example: tuan. Canonical roles: see endpoint table. status: required enum Chưa bắt đầu|Đang thực hiện|Hoàn thành; path jobId tồn tại và thuộc staff.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
PATCH /api/jobs/job-GS-1023-u-tuan
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status":"Hoàn thành"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"job":{"id":"job-GS-1023-u-tuan","bookingId":"GS-1023","staffId":"u-tuan","role":"Chụp ảnh và chỉnh sửa","status":"Hoàn thành","customerName":"Linh","schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"room":"Phòng B"}}
```

## POST /api/bookings/GS-1023/previews

Upload preview bởi staff được phân công. Server giải mã data URI, kiểm tra MIME bằng magic bytes, giới hạn 5 MiB và lưu dưới tên tự tạo trong `UPLOAD_DIR`; ảnh từ chối không được lưu. `photo.url` là đường dẫn `/api/previews/:id` cần token. 409 chưa cọc/hủy.

Caller in example: tuan. Canonical roles: see endpoint table. name: required string 1–120; type: required image/jpeg|image/png|image/webp; size: required integer 1–5242880; dataUrl: required data URI đúng MIME, ≤7100000 chars. JSON body ≤8MiB. Kiểm tra client trước gửi.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/bookings/GS-1023/previews
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"name":"preview.png","type":"image/png","size":67,"dataUrl":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9WsPIgAAAABJRU5ErkJggg=="}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"booking":{"id":"GS-1023","customerId":"u-linh","customerName":"Linh","conversationId":"c-linh","packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Đã đặt lịch","depositPaid":true,"balancePaid":false,"shootDone":true,"photos":[{"id":"photo-GS-1023-1","name":"preview.png","url":"..."}],"selectedPhotoIds":[],"finalUrl":null}}
```

## GET /api/previews/photo-GS-1023-33

The previous upload creates this photo after the 32 seeded previews. A Bearer token is required; the response body is binary image data.

```http
GET /api/previews/photo-GS-1023-33
Authorization: Bearer {{token:linh}}


```

```http
HTTP/1.1 200 OK
Content-Type: image/png

```

## Error answer examples

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

400: upload fields above, or invalid job status (status: Chọn trạng thái công việc hợp lệ.). 401: missing/invalid token. 403: non-staff or unassigned booking/job. 404: booking/job missing. 409: booking is not active/paid for previews or job update, or a paid booking's completed shoot would be reopened. 413: request body >8 MiB; the 5 MiB file limit itself is a 400 fields.size error. 500: error mode/unexpected failure.

### HTTP 400

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu chưa hợp lệ.",
    "fields": {
      "name": "Tên ảnh cần 1–120 ký tự.",
      "type": "Chỉ nhận JPEG, PNG hoặc WebP.",
      "size": "Ảnh tối đa 5 MiB.",
      "dataUrl": "Dữ liệu ảnh không hợp lệ."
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

- 2026-12-19 PA#4 follow-up: After the 70% balance succeeds, a photographer cannot move the completed shoot back to an unfinished job status. `PATCH /api/jobs/:id` returns 409 without changing `shootDone` or the job. This preserves the R6 paid-to-delivery path; unpaid jobs remain editable.

- 2026-12-18 PA#4: Use seeded GS-1023 for independently runnable staff examples, a real 67-byte PNG, and a protected binary download example.

- 2026-12-18 PA#4: Preview upload validates decoded bytes and stores an opaque file name; added authenticated, owner-checked `GET /api/previews/:id`. The PA#3 fixture with only a PNG signature is no longer a valid complete PNG and needs a replacement before PA#4 contract checking.
- 2026-12-02: Rubric audit corrected error examples to the actual single-error envelope (HTTP status outside the JSON), resource-specific fields and applicable statuses. Endpoint behavior and ordered success examples are unchanged.

- 2026-12-02: Corrected initial illustrative list lengths, proposal history and payment booleans to the contract's ordered examples after reviewing contract-check notes. No endpoint or API behavior changed; variable timestamps and data URIs remain explicit wildcards.

- 2026-12-02: Initial contract, committed before mock and React callers.
