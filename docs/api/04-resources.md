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

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

400: invalid schedule fields, resource IDs or working hours (makeupStart: Giờ làm việc <opening>–<closing>.). 401: missing/invalid token. 403: non-admin. 404: ignoreBookingId not found. 413: oversized POST. 500: error mode/unexpected failure. A valid check that finds a clash returns 200 with available=false, reasons and suggestion, not 409. GET resources does not validate a schedule.

### HTTP 400

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu chưa hợp lệ.",
    "fields": {
      "date": "Chọn ngày hợp lệ.",
      "makeupStart": "Chọn giờ hợp lệ (HH:mm).",
      "shootStart": "Bắt đầu chụp sau trang điểm đúng 1 giờ.",
      "shootEnd": "Gói chụp kéo dài đúng 2 giờ.",
      "makeupArtistId": "Chọn nhân viên trang điểm.",
      "photographerId": "Chọn nhiếp ảnh gia.",
      "roomId": "Chọn phòng hợp lệ."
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

- 2026-12-02: Add hours.openingTime and hours.closingTime to GET /api/resources, before its implementation/client use, to validate the existing opening-hour constraint on the client. No schedule request field or rule changes.
- 2026-12-02: Corrected initial illustrative list lengths, proposal history and payment booleans to the contract's ordered examples after reviewing contract-check notes. No endpoint or API behavior changed; variable timestamps and data URIs remain explicit wildcards.

- 2026-12-02: Initial contract, committed before mock and React callers.
