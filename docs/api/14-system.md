# system

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## GET /api/admins

Danh sách admin; chỉ superadmin.

Caller in example: superadmin. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/admins
Authorization: Bearer {{token:superadmin}}


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"admins":[{"id":"u-thao","name":"Thảo","role":"admin","email":"thao@gradstudio.test"}]}
```

## POST /api/admins

Tạo admin. 409 email trùng. Không trả password.

Caller in example: superadmin. Canonical roles: see endpoint table. name: required trimmed string 2–80; email: required email ≤254; password: required 8–100 chars.

Success: 201, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
POST /api/admins
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"name":"Admin mới","email":"admin.new@gradstudio.test","password":"newadmin-demo"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"admin":{"id":"u-admin-5","name":"Admin mới","role":"admin","email":"admin.new@gradstudio.test"}}
```

## GET /api/settings

Giờ mở cửa và khoảng nhắc hẹn toàn hệ thống.

Caller in example: superadmin. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/settings
Authorization: Bearer {{token:superadmin}}


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"settings":{"openingTime":"08:00","closingTime":"20:00","reminderHours":24}}
```

## PUT /api/settings

Cập nhật settings; cập nhật mốc nhắc đã tạo. 409 nếu giờ mới loại bỏ lịch đang giữ.

Caller in example: superadmin. Canonical roles: see endpoint table. openingTime,closingTime: required HH:mm, opening < closing; reminderHours: required integer 1–168.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
PUT /api/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"openingTime":"08:00","closingTime":"20:00","reminderHours":24}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"settings":{"openingTime":"08:00","closingTime":"20:00","reminderHours":24}}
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
