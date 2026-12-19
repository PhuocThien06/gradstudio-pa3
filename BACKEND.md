# GradStudio PA#4 backend

## Team

Đỗ Phước Thiện — 24120139. One-member team, unchanged from PA#1–PA#3.

## How to run

Target: Node.js 22 and PostgreSQL 17. Local checks used PostgreSQL 16 in WSL; the schema uses standard PostgreSQL features. A second clean PostgreSQL database was used for `npm ci`, the original 20/20 tests, 14/14 fresh-seed files and 36/36 checker examples, preserving the live booking in the first database. The expanded 30/30 suite and later browser checks ran on a third isolated database. The Vite build was rebuilt and checked with Node 22; after updating Express and Nodemailer, `npm audit --audit-level=moderate` found 0 vulnerabilities. The server needs no outside network after `npm ci` except the VNPay sandbox payment page reached by the browser and SMTP reached by `npm run reminders`. From `server/`:

```sh
npm ci --ignore-scripts
cp .env.example .env
# Set DATABASE_URL, JWT_SECRET and the VNPay sandbox credentials in .env.
npm test
npm run seed
npm run seed  # repeatable: the same starting state
npm start
```

The server listens on `PORT` on every interface. For the client, run `cd client && npm ci --ignore-scripts && npm run build && npm run preview -- --host 0.0.0.0`; Vite forwards relative `/api` requests to port 3001. Run `npm run reminders` from `server/` to send due e-mails. `npm test` creates/reset its own database data and may erase local development records in the database named by `DATABASE_URL`; use a test database.

| `.env.example` variable | Purpose |
|---|---|
| `PORT` | API listener; grader uses 3001. |
| `DATABASE_URL` | Only PostgreSQL connection setting; point it at the grader/local database. |
| `JWT_SECRET` | Strong random signing key; server refuses to start without one. |
| `APP_NOW` | Fixed story clock for due reminders (`2026-10-23T14:00:00+07:00`). |
| `UPLOAD_DIR` | Local protected preview files, outside `server/src/`. |
| `VNP_URL` | VNPay sandbox payment host. |
| `VNP_TMN_CODE` | Merchant terminal code from VNPay sandbox. |
| `VNP_HASH_SECRET` | VNPay sandbox HMAC key; never commit. |
| `VNP_RETURN_URL` | Static browser return at `http://localhost:4173/payments/result`. |
| `SMTP_HOST` | SMTP server or grader's Mailpit host. |
| `SMTP_PORT` | SMTP port. |
| `SMTP_USER` | SMTP user; blank for local Mailpit. |
| `SMTP_PASS` | SMTP password; blank for local Mailpit. |
| `MAIL_FROM` | Sender address/display name. |

## Demo accounts

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| linh | customer | linh@gradstudio.test | linh-demo |
| customer2 | customer | customer2@gradstudio.test | customer2-demo |
| thao | admin | thao@gradstudio.test | thao-demo |
| mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff | tuan@gradstudio.test | tuan-demo |
| staff3 | staff | staff3@gradstudio.test | staff3-demo |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |

`npm run seed` creates password hashes with Node `crypto.scrypt`; it never stores these passwords in the users table as text. Additional fixture bookings GS-1021 (ready for delivery) and GS-1022 (awaiting deposit) let contract files run independently; GS-1023 is the seeded gallery and c-linh remains the unagreed main story. c-booking has a pending proposal for the independent booking example.

## Data model

`server/src/schema.sql` defines `users` (id, email, role, password hash), `conversations` (id, customer_id, JSONB messages/proposals/request), `bookings` (id, customer_id, conversation_id, JSONB schedule/money/state/photos), `payments` (id, booking_id, JSONB gateway session), `jobs` (id, booking_id, staff_id, JSONB work status), `reminders` (id, booking_id, send_at, JSONB message/status), `singleton_data` (catalogue, resources, settings and busy periods), and `state_lock` (one transaction lock). Foreign keys link owner, booking and assignment records. `server/src/data.mjs` loads/saves them in one locked transaction; each SQL value from a request is a parameter, and table names in its loop come from a hardcoded list. The process keeps no business state between requests. Restarting the process leaves PostgreSQL data in place.

## Rules and checks

Run `npm test` for the named HTTP tests in `server/test/rules.test.mjs`. The test suite starts Express on a local port and sends real HTTP requests. It seeds before each test. The examples below are short check requests; authenticated examples require `Authorization: Bearer {{token:<name>}}` obtained from `POST /api/auth/login` with the demo credentials above. For a state absent from the seed, follow the setup requests inside the named test. Each `docs/api/` file has independently runnable examples. With an API on port 3001, `node tools/check-pa4-contract.mjs` reseeds before each of the 14 files.

| Rule | Server enforcement | Named test and direct request |
|---|---|---|
| R1 clash | `domain.mjs`: `scheduleBody`, `clashes`, `availability` | `R1 clash checks...`: `POST /api/availability/check` at 09:00 with Mai → 200, `available:false`, Mai 08:00–12:00 and 13:00 suggestion; 13:00 → `available:true`. |
| R2 agreement | `domain.mjs`: `POST /api/bookings` checks latest proposal | `R2 booking requires...`: `POST /api/bookings {"conversationId":"c-linh","packageId":"premium"}` before agreement → 409; after `PATCH` accepted → 201. |
| R3 money | `domain.mjs`: package lookup and payment amount | `R3 price...`: create Premium booking → 1,800,000/540,000/1,260,000; `POST /api/bookings/:id/payments {"kind":"deposit","amount":1}` → 201 with 540,000. |
| R4 slot after deposit | `domain.mjs`: verified result rechecks `clashes`, then `assign` and `remind` | `R4 successful signed deposit...`: `POST /api/payments/:id/result {"returnQuery":"<signed VNPay query>"}` → 200, `Đã đặt lịch`, one job per staff, one reminder; repeat leaves one each. `R4 second pending booking...`: after another deposit holds Mai/room, the same request → 409 naming the taken resource and leaves the second booking unpaid. |
| R5 photo choice | `domain.mjs`: `PUT selection` checks owner/IDs/count and paid state | `R5 only owner chooses...`: customer2 `PUT /api/bookings/GS-1023/selection` → 403; Linh selecting 31 → 400, 30 existing IDs → 200. `R5 paid photo selection...`: GS-1021 already paid, different valid photo → 409, original selection retained. |
| R6 ordered steps | `domain.mjs`: balance/delivery/receive guards and paid shoot state | `R6 remaining payment...` and `R6 full server flow...`: early balance/receive → 409; shoot → preview → selection → signed balance → delivery → receive gives `Hoàn thành`. `R6 paid shoot...`: photographer status downgrade after balance → 409; `shootDone` and job remain complete. |
| R7 changes/cancel | `domain.mjs`: `PATCH booking`, `clashes`, job/reminder removal | `R7 reschedule...`: move active booking to Mai at 09:00 → 409; `{"action":"cancel"}` → 200 and slot free. |
| R8 gateway | `gateway.mjs`: signed URL and `verifyReturn`; `domain.mjs`: idempotent result | `R8 signed result...`: `{"returnQuery":"outcome=success"}` → 400; signed wrong amount → 400; signed failure → 200 without booking change; signed duplicate → 200 without duplicate jobs/reminders. `R8 VNPay URL...` checks an alphanumeric reference, the calculated amount and port 4173. Earlier sandbox browser returns were checked with the supplied credentials; the later random-reference balance attempt is confirmed by persisted payment and booking state. |
| R9 reminder e-mail | `domain.mjs`: `remind`; `reminders.mjs`: SMTP and sent status | `R9 due reminder reaches SMTP once...`: after signed deposit, `npm run reminders` equivalent sends one message with booking/time/place to a local SMTP catcher; running twice sends one total; cancelled booking is absent from account. |
| S1 parameterization | `data.mjs` uses `$1` etc.; `domain.mjs` ignores unsupported sort/filter queries | `S1 injection strings...`: `POST /api/auth/login` with `' OR '1'='1` → 400/401, `GET /api/bookings?sort=%27...` as customer2 → 200 with only own items. |
| S2 secrets/JWT | `config.mjs`, `domain.mjs`, `passwords.mjs` | `S2 missing or forged JWT...`: no token, forged, expired or `alg:none` → 401. `JWT_SECRET=REPLACE_WITH_LONG_RANDOM_SECRET npm start` exits; `git log --all --name-only` checks that no `.env` or `marking.env` was committed. |
| S3 CORS | `app.mjs` has no CORS middleware | `S3 attacker Origin...`: `GET /api/catalogue` with `Origin: http://attacker.example` → 200 with no `Access-Control-Allow-Origin`. |
| S4 ownership | `domain.mjs`: `getConversation`, `getBooking`, `own`, `allow`, preview route | `S4 other customer...`: customer2 reading/paying GS-1023 or c-linh, staff3 updating/uploading GS-1023, Thảo setting admins/settings → 403/404; no token on preview → 401. |
| S5 uploads | `previews.mjs`: decoded size, magic bytes, generated file name; `domain.mjs`: assigned-staff gate | `S5 preview upload...`: HTML as JPEG → 400, 5 MiB + 1 → 400/413, real PNG named `../../index.js` → 201 under server-generated `photo-*` file, served `image/png`. |

## Uploads

`POST /api/bookings/:id/previews` keeps the PA#3 JSON data URI request shape. It accepts JPEG, PNG or WebP up to 5 MiB decoded. The server verifies first bytes and the declared size, then writes `photo-<server booking id>-<server counter>.<type>` under `UPLOAD_DIR`; it never uses the submitted file name as a path. Rejected data is not written. `GET /api/previews/:id` requires a valid JWT and ownership of the booking, assigned staff role or Admin role, sets image content type and `nosniff`. Uploaded files remain outside `server/src/` and are excluded from the submission ZIP.

## Sign-in

The React client keeps the JWT and user together in `localStorage` so direct browser routes survive a refresh, as in PA#3. It clears both on sign-out. A 401 from a protected API removes the session and opens sign-in with a message and a return path. The server verifies the JWT signature and expiry and checks its user/role against the database; a role sent in a request body cannot grant permission.

## Payments and reminders

Gateway: [VNPay sandbox payment API](https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html), payment page `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html`. The server constructs a signed payment URL with its own amount ×100. Each new attempt gets a random alphanumeric `vnp_TxnRef` distinct from its internal `pay-N` ID; the saved redirect URL carries the reference checked on return. The browser returns to `VNP_RETURN_URL` at `http://localhost:4173/payments/result`; React forwards the VNPay query to `POST /api/payments/:id/result`. `gateway.mjs` verifies HMAC-SHA512, merchant code, reference, amount and both result codes before `domain.mjs` changes state. No extra QUERYDR call is required under the lecturer's answer shown in the supplied Classroom screenshot. The same signed result is idempotent; a forged/changed amount is refused. On 2026-12-19, the user's VNPay sandbox merchant account completed both a 540.000đ deposit and a 1.260.000đ balance payment through the browser using the earlier sequential references. The returned signed queries were accepted once, accepted without a second state change on replay, and rejected with 400 after the amount was changed. No credentials or signed result URLs are committed.

The VNPay merchant registration form also requires a public HTTPS IPN URL. `GET /vnpay/ipn` is a separate callback outside the PA#3 API contract. It uses the same signed-result and business transition as the browser Return URL, without browser authentication, and returns VNPay `RspCode`/`Message` JSON. A valid pending result applies once (`00`); a signed replay reports `02`; an invalid signature or amount reports `97`; an unknown reference reports `01`. A temporary Cloudflare Quick Tunnel can expose the Vite preview and this path during sandbox registration. The tunnel URL changes when restarted and is not a production host or a substitute for the rubric's local Return URL. A separate inbound live IPN request was not observed; the live signed browser Return URL was verified.

VNPay's [published sandbox test card](https://sandbox.vnpayment.vn/apis/docs/gioi-thieu/): NCB `9704198526191432198`, name `NGUYEN VAN A`, issue date `07/15`, OTP `123456`. The credentials required to make the sandbox accept a payment are the merchant's own `VNP_TMN_CODE` and `VNP_HASH_SECRET`. Keep them in `server/.env` locally and submit them as `marking.env` beside the ZIP, never in Git or inside the ZIP.

`npm run reminders` uses `APP_NOW` and SMTP variables. A verified deposit creates one pending e-mail/account reminder before the earliest appointment by `reminderHours` (24 by seed); the command sends due messages and marks them sent. The command can be run again safely. Cancellation removes pending reminders.

## Product owner decisions

No linked product-owner post was supplied or relied upon. The attached Classroom screenshot includes a lecturer reply on R8, but no shareable post URL; the exact clarification is recorded under payments above without inventing a link.

## Limits and separate verification

- Both VNPay sandbox payments and a separate local `marking.env` are verified. The test used a generated preview and an illustrative HTTPS delivery URL; it does not demonstrate delivery of a real customer's final photo archive. A live IPN callback itself was not separately observed, though the signed browser Return URL was observed and confirmed as the lecturer allows.
- Browser checks cover responsive home, customer sign-in/direct routes, role guard and expired token behavior. A Chrome check opened 18 direct routes across customer, admin, staff and superadmin accounts without a Retry state, API 5xx or page exception. A further G1–G11 walk through `client/dist/` on a third isolated PostgreSQL database passed: catalogue, sign-in return route, request/chat, schedule clash/proposal, booking, failed and successful deposit, reminder, staff job/preview, photo selection, remaining payment, delivery/receipt, 30-photo limit, admin reschedule/cancel and superadmin accounts/settings. Its two payment callbacks were signed with a local test key; the two separate real VNPay sandbox payments and persistence after restart are described above. The student's promised manual checks have not been reported.
- The local PostgreSQL version used for tests is 16; the marker uses 17. No version-specific SQL feature is used.

## Final contract and security audit

After the G1–G11 browser walk, a further audit sent HTTP requests for edited and foreign-secret JWTs, wrong and unknown credentials, cross-owner actions across bookings, payments, photos, conversations, jobs, admin accounts and settings, and rejected and accepted preview files. The accepted file was read back as `image/png` from a server-generated filename; rejected HTML left no stored file. A required-field matrix checked 15 resource writes for 400 errors with the specific field name and no stack trace.

The audit found a contract validation error: optional `ignoreBookingId: 42` on `POST /api/availability/check` returned 404 instead of a 400 error for `ignoreBookingId`. The failing test was committed at `aaff371` before the fix at `b57d5fc`. After the fix, the HTTP suite passed 25/25. The per-file checker passed 14/14 from fresh seeds; the supplied checker passed 36/36 examples over 29 documented endpoint patterns on the updated server. This audit used the isolated browser-check database, not the user's pending manual-check database or the live sandbox payment database.

The student then opened the 09:00/Mai resource check and sent a screenshot showing the expected conflict reason and free alternative. Codex noticed an unrelated green generic success line beneath the red conflict. The generic line was removed in `5453725` and G1–G6 passed again in Chrome with an assertion that the conflicting notice is not accompanied by that line. The student has not yet reported a check with 31 photos selected at once.

The student later reported a real VNPay error 72 after saving photo number 31 and starting the balance payment on the isolated manual-check server. That server had a synthetic merchant terminal and a pending payment retained its stale URL. The red R8 reissue test was committed before the fix (`3e73227` then `1ee0448`). The manual server was given the student's real sandbox credentials through its ignored local `.env` and restarted without seeding; its pending balance URL now uses the current merchant, a new expiry and a Return URL on port 4181. A direct request reached the VNPay payment page rather than error 72. The student's new 4181 payment has not yet been completed. The booking has one of 30 photos selected: photo **number** 31 was selected, not 31 photos. An assistant-run Chrome check selecting 30 of 32 photos confirmed the 31st and 32nd checkboxes are disabled.

The client uses locally packaged Be Vietnam Pro font files under `client/public/fonts/` with their SIL OFL license. The layout, typography and shared controls were redesigned at the user's request; `client/dist/` was rebuilt with Node 22. Chrome G1–G11 passed again, and a direct-route check covered 19 routes for four roles at 360, 768 and 1280 px without horizontal scroll, Retry states or page exceptions. The live gateway booking and the student's manual-check database were kept separate from these automated browser tests.

**VNPay retry correction after the student's second screenshot:** A new signature does not make an old `vnp_TxnRef` new. The gateway requires a transaction reference unique within the day; sequential internal IDs may repeat after seeding or in different local databases. The current server creates a random alphanumeric reference for each payment attempt and checks the signed callback against that reference in the stored redirect URL. `POST /api/bookings/:id/payments` returns an existing pending attempt when `retry` is absent/false. With `retry: true`, it marks that attempt failed locally and creates a new pending ID, reference and 15-minute URL without changing the booking's paid status. The React payment buttons use this explicit retry path; users should close old VNPay tabs before starting again. A follow-up audit also removed the old signed checkout URL from the pending payment result page; it now sends the user back to the booking for a fresh attempt. This is a sandbox demonstration: a production integration should reconcile an in-flight gateway charge before abandoning an attempt. After the student sent the new VNPay payment-method screenshot, a read-only check of the manual database found the random-reference `pay-5` in `success` and booking GS-1023 with `balancePaid=true`; the student did not send a final Return URL screenshot. The expanded HTTP suite passed 30/30, the contract checker still passed 14/14 fresh-seed files and 36/36 examples, and the Chrome G1–G11 walk passed with synthetic signed callbacks.
