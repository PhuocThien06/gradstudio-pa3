# GradStudio API contract v1

Base path: `/api`. JSON UTF-8. Every mutation body must be a JSON object; null, arrays and primitive values return 400 with error.fields.body. Unless an endpoint documents query parameters, unknown queries are ignored. Authorization: `Bearer <token>` on authenticated requests. PA#4 uses a signed JWT (at most 24 hours); the stable `token-<user.id>` form applies only to the PA#3 mock. Roles are verified by the server.

## Shared error shape and codes

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu chưa hợp lệ.",
    "fields": {
      "email": "Email không hợp lệ."
    }
  }
}
```

Always exactly error.code (string), error.message (string), error.fields (object with per-field string messages; empty outside validation). 400 VALIDATION_ERROR (invalid JSON/fields); 401 UNAUTHORIZED (missing/invalid token or login); 403 FORBIDDEN (role/ownership); 404 NOT_FOUND (resource/path); 409 CONFLICT (flow/resource conflict); 413 PAYLOAD_TOO_LARGE (>8MiB); 500 INTERNAL_ERROR (error mode/unexpected failure). GET public has 404/500 only. Login has 400/401/413/500; error mode exempts login. All protected endpoints have 401/403/404/500; every mutation with JSON also has 400/413. Resource-specific 409 listed below. Errors never include business data. Each resource document includes examples and refers to this exact error schema.

## Endpoints

| Method | Path | Roles | Document |
|---|---|---|---|
| POST | `/api/auth/login` | public | [01-auth.md](01-auth.md) |
| GET | `/api/catalogue` | public | [02-catalogue.md](02-catalogue.md) |
| GET | `/api/conversations` | customer (own), admin | [03-chat.md](03-chat.md) |
| GET | `/api/conversations/:id` | customer (own), admin | [03-chat.md](03-chat.md) |
| POST | `/api/conversations` | customer | [03-chat.md](03-chat.md) |
| POST | `/api/conversations/:id/messages` | customer (own), admin | [03-chat.md](03-chat.md) |
| GET | `/api/resources` | admin | [04-resources.md](04-resources.md) |
| POST | `/api/availability/check` | admin | [04-resources.md](04-resources.md) |
| POST | `/api/conversations/:id/proposals` | admin | [05-proposals.md](05-proposals.md) |
| PATCH | `/api/conversations/:id/proposals/:proposalId` | customer (own) | [05-proposals.md](05-proposals.md) |
| POST | `/api/bookings` | admin | [06-bookings.md](06-bookings.md) |
| GET | `/api/bookings` | customer (own), admin, staff (assigned) | [06-bookings.md](06-bookings.md) |
| GET | `/api/bookings/:id` | customer (own), admin, staff (assigned) | [06-bookings.md](06-bookings.md) |
| POST | `/api/bookings/:id/payments` | customer (own) | [11-balance.md](11-balance.md) |
| GET | `/api/payments/:id` | customer (own) | [07-payments.md](07-payments.md) |
| POST | `/api/payments/:id/result` | customer (own) | [11-balance.md](11-balance.md) |
| GET | `/api/reminders` | customer (own) | [08-reminders.md](08-reminders.md) |
| GET | `/api/jobs` | staff (assigned) | [09-jobs.md](09-jobs.md) |
| PATCH | `/api/jobs/:id` | staff (assigned) | [09-jobs.md](09-jobs.md) |
| POST | `/api/bookings/:id/previews` | staff (assigned) | [09-jobs.md](09-jobs.md) |
| GET | `/api/previews/:id` | customer (own), admin, staff (assigned) | [09-jobs.md](09-jobs.md) |
| PUT | `/api/bookings/:id/selection` | customer (own) | [10-selection.md](10-selection.md) |
| PUT | `/api/bookings/:id/delivery` | admin | [12-delivery.md](12-delivery.md) |
| POST | `/api/bookings/:id/receive` | customer (own) | [12-delivery.md](12-delivery.md) |
| PATCH | `/api/bookings/:id` | admin | [13-management.md](13-management.md) |
| GET | `/api/admins` | superadmin | [14-system.md](14-system.md) |
| POST | `/api/admins` | superadmin | [14-system.md](14-system.md) |
| GET | `/api/settings` | superadmin | [14-system.md](14-system.md) |
| PUT | `/api/settings` | superadmin | [14-system.md](14-system.md) |

## Response models

All object fields below are always present. `...` denotes variable scalar values in examples; arrays follow the listed item models. Nullable fields: bookingId, finalUrl, suggestion. Request fields never use wildcards. Schedule fields and IDs have the same types as request definitions. Money is integer VND. catalogue photos are data URI images; uploaded previews use authenticated relative /api/previews/:id paths. Dates are studio local time Asia/Ho_Chi_Minh.

### user

```json
{
  "id": "u-linh",
  "name": "Linh",
  "role": "customer",
  "email": "linh@gradstudio.test"
}
```

### message

```json
{
  "id": "...",
  "senderId": "...",
  "senderName": "...",
  "text": "...",
  "sentAt": "..."
}
```

### proposal

```json
{
  "id": "...",
  "schedule": {
    "date": "2026-10-24",
    "makeupStart": "13:00",
    "shootStart": "14:00",
    "shootEnd": "16:00",
    "makeupArtistId": "u-mai",
    "photographerId": "u-tuan",
    "roomId": "room-b"
  },
  "decision": "pending"
}
```

### conversation

```json
{
  "id": "...",
  "customerId": "u-linh",
  "customerName": "Linh",
  "status": "...",
  "request": {
    "shootType": "Tốt nghiệp cá nhân",
    "preferredDate": "2026-10-24",
    "preferredTime": "09:00",
    "extras": [
      "makeup"
    ]
  },
  "messages": [
    {
      "id": "...",
      "senderId": "...",
      "senderName": "...",
      "text": "...",
      "sentAt": "..."
    }
  ],
  "proposals": [],
  "bookingId": null
}
```

### photo

```json
{
  "id": "...",
  "name": "...",
  "url": "..."
}
```

### booking

```json
{
  "id": "...",
  "customerId": "u-linh",
  "customerName": "Linh",
  "conversationId": "...",
  "packageId": "premium",
  "packageName": "Gói Tốt nghiệp Premium",
  "price": 1800000,
  "deposit": 540000,
  "remainder": 1260000,
  "photoLimit": 30,
  "schedule": {
    "date": "2026-10-24",
    "makeupStart": "13:00",
    "shootStart": "14:00",
    "shootEnd": "16:00",
    "makeupArtistId": "u-mai",
    "photographerId": "u-tuan",
    "roomId": "room-b"
  },
  "staff": {
    "makeupArtist": "Mai",
    "photographer": "Tuấn",
    "room": "Phòng B"
  },
  "status": "...",
  "depositPaid": false,
  "balancePaid": false,
  "shootDone": false,
  "photos": [],
  "selectedPhotoIds": [],
  "finalUrl": null
}
```

### payment

```json
{
  "id": "...",
  "bookingId": "GS-1024",
  "kind": "deposit",
  "amount": 540000,
  "status": "...",
  "redirectUrl": "...",
  "returnUrl": "..."
}
```

### job

```json
{
  "id": "...",
  "bookingId": "...",
  "staffId": "...",
  "role": "...",
  "status": "...",
  "customerName": "Linh",
  "schedule": {
    "date": "2026-10-24",
    "makeupStart": "13:00",
    "shootStart": "14:00",
    "shootEnd": "16:00",
    "makeupArtistId": "u-mai",
    "photographerId": "u-tuan",
    "roomId": "room-b"
  },
  "room": "Phòng B"
}
```

### settings

```json
{
  "openingTime": "08:00",
  "closingTime": "20:00",
  "reminderHours": 24
}
```

## Mock modes

normal: 150ms; slow: 2000ms; error: 500 for everything except login; empty: recursively replace every array by [], including nested arrays. State resets on process restart; stable tokens remain valid. Settings/objects still answer in empty mode. Only Node built-ins.

## Changes

- 2026-12-18 PA#4: JWT replaces stable mock tokens; a protected preview download endpoint is added. Payment creation now returns a VNPay sandbox redirect, and payment results require a signed VNPay Return URL with a matching transaction reference and server-calculated amount. Uploads are decoded, checked by magic bytes and stored under a server-generated name. Each PA#4 contract example is intended to work from a fresh seed; examples needing a new state must create it in their own file.
- 2026-12-02: Clarified shared object-body requirement after negative testing found null caused 500; repair returns the already specified 400 validation envelope, before changing mock parsing.
- 2026-12-02: Resource response gains current opening/closing hours for client validation; see 04-resources.md. Contract committed before the corresponding implementation.
- 2026-12-02: Corrected four over-broad role labels in the index to match the specified resource callers and server authorization. Request/response shapes and endpoint behavior are unchanged.
- 2026-12-02: Corrected ordered response examples after reviewing checker notes; no API behavior changed. Formatting-only mock changes improve readability.
- 2026-12-02: Initial contract before mock and client callers.
