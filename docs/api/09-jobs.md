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

{"jobs":[{"id":"job-GS-1023-u-tuan","bookingId":"GS-1023","staffId":"u-tuan","role":"Chụp ảnh và chỉnh sửa","status":"Hoàn thành","customerName":"Linh","schedule":{"date":"2026-10-23","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"room":"Phòng B"},{"id":"job-GS-1024-u-tuan","bookingId":"GS-1024","staffId":"u-tuan","role":"Chụp ảnh và chỉnh sửa","status":"Chưa bắt đầu","customerName":"Linh","schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"room":"Phòng B"}]}
```

## PATCH /api/jobs/job-GS-1024-u-tuan

Cập nhật việc; photographer Hoàn thành đánh dấu shootDone. 409 booking hủy.

Caller in example: tuan. Canonical roles: see endpoint table. status: required enum Chưa bắt đầu|Đang thực hiện|Hoàn thành; path jobId tồn tại và thuộc staff.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
PATCH /api/jobs/job-GS-1024-u-tuan
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status":"Hoàn thành"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"job":{"id":"job-GS-1024-u-tuan","bookingId":"GS-1024","staffId":"u-tuan","role":"Chụp ảnh và chỉnh sửa","status":"Hoàn thành","customerName":"Linh","schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"room":"Phòng B"}}
```

## POST /api/bookings/GS-1024/previews

Upload preview bởi staff được phân công. Mock lưu data URI, không xử lý ảnh. 409 chưa cọc/hủy.

Caller in example: tuan. Canonical roles: see endpoint table. name: required string 1–120; type: required image/jpeg|image/png|image/webp; size: required integer 1–5242880; dataUrl: required data URI đúng MIME, ≤7100000 chars. JSON body ≤8MiB. Kiểm tra client trước gửi.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/bookings/GS-1024/previews
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"name":"preview.png","type":"image/png","size":100,"dataUrl":"data:image/png;base64,iVBORw0KGgo="}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"booking":{"id":"GS-1024","customerId":"u-linh","customerName":"Linh","conversationId":"c-linh","packageId":"premium","packageName":"Gói Tốt nghiệp Premium","price":1800000,"deposit":540000,"remainder":1260000,"photoLimit":30,"schedule":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"},"staff":{"makeupArtist":"Mai","photographer":"Tuấn","room":"Phòng B"},"status":"Đã đặt lịch","depositPaid":true,"balancePaid":false,"shootDone":true,"photos":[{"id":"photo-GS-1024-1","name":"preview.png","url":"..."}],"selectedPhotoIds":[],"finalUrl":null}}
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
