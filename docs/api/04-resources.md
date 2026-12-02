# resources

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## GET /api/resources

Nhân sự và phòng để kiểm tra lịch; chỉ admin. `hours` is an object containing current system `openingTime` and `closingTime` (HH:mm strings), so the client can validate opening hours before sending a schedule without granting access to Superadmin settings.

Caller in example: thao. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/resources
Authorization: Bearer {{token:thao}}


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"staff":[{"id":"u-mai","name":"Mai","specialty":"makeup"},{"id":"u-tuan","name":"Tuấn","specialty":"photographer"}],"rooms":[{"id":"room-b","name":"Phòng B"}],"hours":{"openingTime":"08:00","closingTime":"20:00"}}
```

## POST /api/availability/check

Kiểm tra xung đột: kết quả có lý do bằng chữ và giờ thay thế đã kiểm tra.

Caller in example: thao. Canonical roles: see endpoint table. date: required YYYY-MM-DD thực; makeupStart,shootStart,shootEnd: required HH:mm; makeupStart < shootStart < shootEnd; khoảng makeup 1 giờ, chụp 2 giờ; giờ phải nằm trong settings. makeupArtistId: required ID nhân viên makeup; photographerId: required ID photographer; roomId: required ID phòng. ignoreBookingId: optional ID booking khi đổi lịch. Kiểm tra từng người/phòng đúng thời gian cần; chồng lấn [start,end), không tính booking Chờ cọc/Đã hủy. 400 từng trường sai; 404 ignoreBookingId không tồn tại.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/availability/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","makeupStart":"09:00","shootStart":"10:00","shootEnd":"12:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"availability":{"available":false,"reasons":["Mai bận 08:00–12:00 ngày 24/10/2026."],"suggestion":{"date":"2026-10-24","makeupStart":"13:00","shootStart":"14:00","shootEnd":"16:00","makeupArtistId":"u-mai","photographerId":"u-tuan","roomId":"room-b"}}}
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

- 2026-12-02: Add hours.openingTime and hours.closingTime to GET /api/resources, before its implementation/client use, to validate the existing opening-hour constraint on the client. No schedule request field or rule changes.
- 2026-12-02: Corrected initial illustrative list lengths, proposal history and payment booleans to the contract's ordered examples after reviewing contract-check notes. No endpoint or API behavior changed; variable timestamps and data URIs remain explicit wildcards.

- 2026-12-02: Initial contract, committed before mock and React callers.
