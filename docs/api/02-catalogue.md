# catalogue

All endpoints use the response models and exact shared error shape in [README](README.md). Authenticated paths may return 401, 403 (including ownership), 404 and 500; mutation validation returns 400 with error.fields and does not change state; oversized body 413. No query parameters.

## GET /api/catalogue

Danh mục công khai; tất cả hình là SVG minh họa tự tạo, data URI offline.

Caller in example: public. Canonical roles: see endpoint table. Không có body. Không có query. Path IDs: chuỗi không rỗng, tối đa 80 ký tự.

Success: 200, JSON shape below; mutable scalar values use the checker's wildcard. Response types/fields: README response models.

```http
GET /api/catalogue


```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"studio":{"name":"GradStudio","tagline":"Một chặng đường. Ngàn kỷ niệm.","description":"Lưu lại phiên bản rực rỡ nhất của bạn, trước khi hành trình mới bắt đầu.","address":"Studio trung tâm · TP. Hồ Chí Minh"},"services":[{"id":"yearbook","name":"Kỷ yếu lớp","description":"Cùng nhau giữ lại những năm tháng đẹp nhất.","fromPrice":350000,"unit":"/ người","image":"..."},{"id":"graduation","name":"Tốt nghiệp","description":"Một dấu mốc xứng đáng được kể theo cách của bạn.","fromPrice":1800000,"unit":"/ gói","image":"..."},{"id":"portrait","name":"Chân dung / CV","description":"Tự tin bước vào hành trình sự nghiệp.","fromPrice":690000,"unit":"/ gói","image":"..."}],"packages":[{"id":"premium","name":"Gói Tốt nghiệp Premium","price":1800000,"durationHours":2,"photoLimit":30,"description":"2 giờ chụp · 30 ảnh chỉnh sửa · toàn bộ ảnh gốc. Make-up theo yêu cầu trong gói minh họa."}],"extras":[{"id":"makeup","name":"Make-up","description":"Trang điểm theo phong cách riêng."},{"id":"costume","name":"Thuê trang phục","description":"Áo cử nhân và phụ kiện theo lịch tư vấn."}],"photos":[{"id":"photo-seed-1","name":"Khoảnh khắc 01","url":"..."},{"id":"photo-seed-2","name":"Khoảnh khắc 02","url":"..."},{"id":"photo-seed-3","name":"Khoảnh khắc 03","url":"..."}],"reviews":[{"id":"review-1","name":"Minh Anh","rating":5,"text":"Được tư vấn rõ từng mốc giờ, mình chỉ cần đến và tận hưởng buổi chụp."},{"id":"review-2","name":"Hoàng Nam","rating":5,"text":"Chọn ảnh và nhận file ngay trong lịch chụp, rất thuận tiện."}],"shootTypes":["Tốt nghiệp cá nhân","Kỷ yếu lớp","Chân dung / CV"]}
```

## Error answer examples

The HTTP status is written in the heading, not in the JSON body. Every response body contains only the shared `error` envelope. The entries below are representative field/message values; the precise applicability and field alternatives are listed here.

Public GET has no credentials, body or parameters. The catalogue returns 200 (including empty lists) or 500 in error mode/unexpected failure. It does not return role, ownership or conflict errors.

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
