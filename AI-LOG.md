# AI-LOG — GradStudio · PA#2 and PA#3

The original submitted PA#2 log is reproduced verbatim below. Its file paths refer to the original PA#2 tree at tag `pa2-submitted-24120139` (commit 9a86fe54152432d6d195fef30de8541172153042). Statements about prior manual review belong to that supplied record; no new confirmation of that review is claimed. PA#3 entries follow under `## PA#3`. Provenance note: the supplied ZIP working-tree log and its last Git commit differ in one final sentence; both originals are retained separately in docs/history, and evidence/pa2-log-preservation.json records their hashes. The following PA#2 text is the supplied ZIP version, not a claim that it was byte-identical to Git HEAD. The old decision not to merge logs was reversed by the user on 2026-12-02.

# AI-LOG — PA#2 GradStudio responsive prototype

Student: Đỗ Phước Thiện — 24120139. Tool: Codex. The student's messages and supplied documents are recorded in `brief.md`. The student supplied the assignment materials, requested completion and a careful verification pass, and later reported personally testing the prototype. Codex wrote the HTML/CSS and ran the automated checks listed below. Individual manual observations remain the student's report unless separately documented.

**Student's own work reported in this chat:** supplied the complete PA#2 rubric and seven-page GradStudio brief, confirmed the one-person team, asked for a careful follow-up pass, reviewed the submission requirements, and confirmed “Đã kiểm đủ 9 kích thước và W3C”. The nine cases are `index`, `advice`, and `review` at 360, 768 and 1280 px. The student did not provide a separate per-case written transcript; the numerical measurements below are from Codex's reproducible browser audit, while the completed manual check is the student's report.

| Task / commit | Tool and request | Changed | Rejected / check / correction |
|---|---|---|---|
| Rules — `06d2586` | Codex; begin the PA#2 repository with a rules file as required by the rubric. | Added `AGENTS.md` with the chosen static stack, no-network rule, mobile-first widths, semantic markup, relative navigation and verification checklist. | No rules-file version was rejected. The rules became the first commit before pages were added. |
| Screen 1 — `353db21` | Codex; build the GradStudio services and chat screen from section 5 of the supplied final brief. | Added `index.html`, local `styles.css`, and three original SVG illustrations. The page shows three packages, sample visuals, a clearly labelled sample review, Linh's 09:00 question and the studio reply. | No screen-1 content state was rejected. Checked the brief's Screen 1 and Fix these list: no real-person photo, no floating overlay, no early promise to hold a slot, and an explicit role-change link to `advice.html`. |
| Screen 2 — `c939e08` | Codex; show Thảo handling the clash after Linh agrees. | Added `advice.html` with a conversation list, chat, full Booking mới form below the chat, written resource status and a 13:00/14:00 proposal. The enabled form submits to `review.html`. | No screen-2 product state was rejected. Compared with the brief's Screen 2: 09:00 clash names Mai and 08:00–12:00; conversation says **Đã chốt lịch**; form and resource labels remain readable by scrolling the page. |
| Screen 3 — `53bc599` | Codex; show Linh's appointment and waiting deposit, without implying payment succeeded. | Added `review.html` with the marked 24/10 week day, 09:00 struck out, agreed milestones, GS-1024 details and 30%/70% arithmetic. The payment button is disabled with a visible explanation. | No screen-3 product state was rejected. Compared with the brief's Screen 3 and Fix these list: booking remains **Chờ cọc 30%**, with 1.800.000đ / 540.000đ / 1.260.000đ and no second time confirmation. |
| Responsive and validation pass — `3441f2e` | Codex; after the student's “hoàn thiện tiếp” and “làm cho chắc chắn đi lần này có nhiều quota rồi”, test the pages at all required widths with JavaScript off and validate HTML. | Changed `.brand` to have a 44 px minimum height. Added `role="group"` to both labelled chat containers. | **Two real check failures were rejected and corrected.** In the first 360 px browser audit, the brand link on `advice.html` and `review.html` measured 40 px, below the rubric's 44 px tap target; CSS was corrected and all nine page-width combinations rerun. The first W3C Nu check reported an error on `index.html`: `aria-label` on a generic `div`; the same pattern was also present in `advice.html`. Both were corrected, then all three HTML files were checked by multipart file upload with **0 errors and 0 warnings**. These corrections were made by Codex during its own audit; the student did not send a separate bug-specific message. The commit diff shows the three-line correction. |
| Label focus pass — `a237197` | Codex; check the rubric's requirement that clicking a visible label focuses its field. | Removed `disabled` from the two chat text inputs while keeping both unwired **Gửi tin nhắn** buttons disabled. | The audit identified that a disabled input cannot receive focus from its label. After correction, clicking each chat label at 360 px focuses its own input. All nine browser combinations and three W3C file-upload checks were rerun with no failures. This was a Codex-initiated correction during the user's requested careful pass. |
| Evidence and packaging — final documentation commit | Codex; complete the PA#2 submission bundle and check its claims against the actual artifacts. | Added `PROTOTYPE.md`, nine full-page screenshots, `checks/` results, `brief.md`, this log and `SELF_ASSESSMENT_REPORT.md`. | The flow was tested with JavaScript disabled: `index.html` → `advice.html` via a real link and `advice.html` → `review.html` via a form action. No dead destination, horizontal scroll, clipped right-edge element, unlabeled input, missing image, skipped heading or page error appeared in the final browser audit. The detailed machine results are in `checks/browser-audit.json` and `checks/flow-audit.txt`. |

## Final checks performed by Codex

- Every page at **360, 768 and 1280 px**, JavaScript disabled: `clientWidth` matched the requested width; `scrollWidth` did not exceed it; the right-edge protrusion list was empty; no standalone active link or button was under 44 px at 360 px. See `checks/browser-audit.json` and the nine matching `screenshots/<page>-<width>.png` files.
- All three pages: exactly one `h1`, no heading-level skip, all inputs labelled, the chat labels focus their inputs, every image has `alt` and loads, 16 px body text, and no missing relative or in-page link target. See `checks/browser-audit.json`.
- W3C Nu checker by **multipart file upload**: **0 errors and 0 warnings/info** per page; see `checks/validator-index.txt`, `checks/validator-advice.txt`, `checks/validator-review.txt`.
- Measured representative body, button and status contrast ratios above 4.5:1; see `checks/contrast.txt`. CSS uses a single spacing scale and no `!important`.
- Three screen states were checked against the seven-page final brief, including the complete **Fix these** list. No real payment or backend booking is claimed; the static form demonstrates navigation to a directly openable state.

The student requested a high-quality completion and a careful follow-up, and later confirmed personally checking all nine page-width combinations and W3C. The automated observations above are Codex's. The rejected results are actual failures found by student in process.


---

## PA#3

### 1. Requirements and contract planning - 2026-12-02
- Tool: Codex (this chat), local PowerShell/Python.
- Request: Complete PA#3 carefully against the attached rubric, target maximum marks; create a new project.
- Changed: Read all rubric/brief text and checker README; established the implementation brief and AGENTS.md before client code. Repository initialized with truthful assistant authorship, without inventing student identity or prior history.
- Checked: ZIP contents; rubric G1-G11 and all nine criteria; empty initial workspace.
- Rejected: First PDF extraction used unavailable `pymupdf`; the import error caught this. Switched to installed pypdf; no assignment file was changed.
- Update: Later archives confirmed Đỗ Phước Thiện, 24120139, one-person team. Their historical AI logs are intentionally not merged, following the user's instruction.

### 2. Contract and mock before React callers - 2026-12-02
- Tool: Codex, Node.js, provided contract-check.mjs.
- Request: Implement the G1-G11 contract first, then a built-in-only stateful mock.
- Changed: 28 documented endpoints and 35 sequential examples; mock seed, ownership, schedule checks, payment states, four modes.
- Checked: Initial contract-check: 35/35 PASS, 28/28 endpoints covered, zero FAIL lines. Actual report: evidence/contract-initial.json.
- Rejected: Initial examples used representative array lengths and stale boolean values for later steps. The checker's note lines exposed the inaccurate examples; exact example states are being corrected with a dated Changes entry rather than changing API behavior to fit the client.
- Commits: 2477c30 (contract), 2d8bc55 (mock), before first client commit 2d3e5f1.

### 3. React G1-G11 implementation - 2026-12-02
- Tool: Codex, Vite production build.
- Request: Implement the adopted brief against docs/api/, with no business data embedded in components.
- Changed: G1-G2 catalogue/auth/shared components; G3-G6 chat, clash, proposal and booking gate; G7/G9/G10 payments, reminders, gallery and management; G8/G11 staff and system pages, each committed as an actual stage.
- Checked: Production compilation; static review of relative API requests, route guards, per-field forms and every data resource's loading/error/empty handling.
- Rejected: The first build caught a missing closing brace in delivery-link validation, client/src/bookings.jsx. Corrected the JSX expression and reran build successfully. A CSS draft also contained an invalid @import; removed it before the successful build. These are Codex's own checks/corrections, not claims of student manual review.
- Environment correction: pnpm initially blocked esbuild's install script; allowBuilds now explicitly allows that existing build dependency. No new runtime dependency was added.

### 4. Browser QA and dependency review - 2026-12-02
- Tool: Codex, isolated Playwright browser, production build, npm audit, supplied checker with --strict-values.
- Changed: Corrected ordered example snapshots in 79ebfa6 without changing endpoint behavior, added readable source formatting and built-in build server. Updated existing React/router/Vite packages to patched compatible releases; npm audit reported zero vulnerabilities after the update. Added npm package-lock for npm ci.
- Rejected: Browser walkthrough found that a previous protected-route return target could survive sign-out, so the next login incorrectly returned to GS-1023 instead of that role's home. The waitForURL assertion caught it. Sign-out now clears the shared session and replaces the location with /login, preventing stale router state from carrying over.
- Checked: Strict contract run passes all 35 examples with no value notes. Browser checks are rerun after the correction; final results are recorded separately in evidence/verification.json.
- Further rejected findings: W3C Nu rejected aria-label on generic review paragraphs; assigned role=img to the star representation. Source review caught forms keyed by their saved value, which could remount and lose the success notice; changed those keys to stable record IDs. The browser assertions then verify the saved states and messages. Role-table review corrected four broad index labels to the narrower roles already specified/implemented. None of these changes altered mock behavior.
- Return routing correction: the return target is now an explicit encoded returnTo query parameter, avoiding stale history.state surviving reloads. Logout clears the token/user together and replaces /login.
- Test harness corrections: used scoped message locators to distinguish chat text from the retained textarea, waited on all loading areas via a first locator, and allowed the new login query URL. These were test-selector errors, not additional application bugs.


### 5. Final verification, packaging and GitHub — 2026-12-02
- Tool: Codex; provided contract checker; isolated Playwright/Chrome; W3C Nu; Node built-in API checks; clean npm ci/build; Git.
- Request: Finish PA3, use previous archives for assignment/team information only, do not merge old AI logs, and publish the project on GitHub Public under PhuocThien06.
- Changed: Added live working-hour values to the resource contract (935a0f6), mock (9870a4b), then client validation (b3aea4a). Improved chat/empty semantics and 14px status labels. Retained current-session history and truthful assistant authorship.
- Rejected: Negative API test POST login with JSON null returned 500. evidence/api-null-initial.json records it. Clarified the shared object-body rule in db9da45 and corrected parsing in da7b424; malformed/scalar bodies now return 400 field errors. Error mode takes priority for all non-login requests (c20c806).
- Rejected: Expanded multi-area Retry tests initially synchronized against a disappearing loading locator too early. The test harness was corrected to wait for the actual 200 response and fewer error controls before continuing; individual retry areas each work. This was a test synchronization issue, not a silent API or client change.
- Checked: 35/35 strict contract examples, 72 route/role/width cases, 57 mode cases, 64 API requests including competing deposits/idempotency, 4 focused form checks, 13 W3C rendered documents with 0 errors/0 warnings. Browser test blocks outside hosts. npm ci/build in a clean folder reproduces the exact final build hash; npm audit reports zero vulnerabilities.
- Evidence: evidence/verification.json, contract-final.json/txt, api-invariants.json, forms.json, build.json and w3c-*.json. These are automated checks; no student manual confirmation is invented.
- Limit: Prior PA2 log/history remain unmerged by the user's instruction. Self-assessment claims 98, reserving 2 points for that process/history limitation; no guaranteed lecturer mark is claimed.
- Packaging portability check: the mock listens on Node's default interfaces, allowing container port mappings and either localhost address family. The built-in API invariant suite is rerun after that transport-only change; client build/source behavior is unchanged.


### 6. Restore PA2 log and audit rubric compliance; student-selected total 96 — 2026-12-02
- Tool: Codex, Git, original PA2 archive, actual Vite preview, isolated browser/W3C, built-in submission audit.
- Request: “vậy thì ghép vô đi chứ ,ngoài ra còn điều gì chúng ta làm chưa đúng đề nữa”; then “hãy chấm điểm 96 để hạn chế việc điểm thầy chấm bị lệch cao quá”. This supersedes the earlier no-merge instruction and the earlier total 98.
- Changed: Preserved all nine original PA2 commits in main via merge 22ff72f, tagged pa2-submitted-24120139 at original 9a86fe5; no old commit was rewritten. Included the exact provided PA2 log before ## PA#3 (9f51819) and archived its original bytes with SHA-256 proof. Updated current submission metadata and nine self-assessment rows to 96.
- Rejected: Resource error samples wrongly included a status property in the JSON and generic text validation on unrelated endpoints. Corrected the shared body shape, resource-specific fields and applicable codes in e17829d; the 35 ordered success examples and API behavior remain unchanged.
- Rejected: Home had no h1 while loading/error and client schedule duration wrapped across midnight. Corrected both in 67b3be3; focused form checks now include 23:00/00:00/02:00 rejection without a request.
- Checked: Vite preview itself serves the final build and proxies to mock port 3001. Repeated G1-G11, 72 direct-route/role/width cases, 57 slow/error/empty cases and 13 rendered W3C checks with 0 errors/warnings; Back/Forward and h1 during loading/error are asserted. Browser blocks all outside hosts. There are zero page exceptions and zero unexpected Console warnings/errors; intentional API 4xx/5xx cases are recorded as expected network failures.
- Checked: Submission audit matches 301 observed API calls against 28 endpoint patterns; protected calls have auth headers. It checks required files, original PA2 ancestry and total 96. Five focused form checks pass. Clean npm ci + npm run build reproduces the final build.
- Provenance finding: The provided PA2 working tree has uncommitted AI-LOG, brief and self-assessment changes relative to its own Git HEAD. Its AI-LOG differs in one final sentence about who found earlier bugs. Both original log variants are retained under docs/history and separately hashed; the supplied ZIP text is preserved verbatim, without newly claiming the student's manual review. The historical committed brief is retained separately too.
- Test-process correction: An initial Vite audit coincided with a rebuild deleting/recreating dist, causing a transient /login 404. The complete suite was rerun against a stable final build with no concurrent rebuild and passed. This is not hidden as an application fix.
- Remaining limits: exact Classroom assessment template and product-owner posts were not supplied; no post is relied on or invented. PA2 history was imported late, transparently; rubric-process points remain the marker's decision. RUBRIC_AUDIT.md states the findings/limits, and the self-assessment remains the student's requested conservative 96, not a guaranteed lecturer grade.
- Verification-report correction: the W3C service transiently returned HTML instead of JSON for six saved documents. The old aggregate condition could pass an unavailable result because it checked only error arrays. Tightened it to require HTTP 200 and complete results, added tools/revalidate-html.mjs, then re-posted those six exact rendered documents; all 13 are now confirmed with 0 errors/0 warnings. evidence/verification.json records revalidatedAt and w3cComplete=true. No HTML/app change was made to hide a validation failure.

---

## PA#4

### Vai trò của tôi trong PA#4

Tôi là người chịu trách nhiệm về bài nộp và đã theo dõi kết quả trên trình duyệt, không chỉ nhận code rồi nộp. Tôi cung cấp rubric, hợp đồng kiểm tra và ảnh phản hồi của giảng viên về xác thực thanh toán; yêu cầu đọc câu trả lời đó trước khi chọn cách tích hợp VNPay. Tôi chuẩn bị tài khoản sandbox và tệp credentials để chạy giao dịch thử. Tôi tự mở màn hình của Thảo để kiểm tra xung đột 09:00 với Mai, mở gallery của Linh, thử luồng chọn ảnh và thanh toán, rồi gửi ảnh khi VNPay báo hai lỗi khác nhau. Lần sửa đầu chưa giải quyết được lỗi, nên tôi yêu cầu kiểm tra lại trước khi nộp. Tôi cũng yêu cầu sửa giao diện, kiểm tra rubric thay vì chỉ hạ điểm tự chấm, và cải thiện lịch sử commit bằng sửa lỗi thật thay vì đổi con số trong báo cáo.

Tôi giao Codex chọn stack và thực hiện code, test tự động, chẩn đoán kỹ thuật và đóng gói. Các lựa chọn PostgreSQL, cấu trúc API, các test đỏ và những lỗi Codex tự phát hiện được ghi đúng là công việc của Codex. Ảnh màn hình và phản hồi thủ công của tôi được ghi đúng thời điểm; không suy diễn rằng tôi đã tự viết code, tự phát hiện mọi nguyên nhân, hoặc đã thử chọn 31 ảnh cùng lúc. Các mục bên dưới giữ thứ tự công việc, commit và kết quả kiểm tra để có thể đối chiếu.

### 1. Request, rubric and brief — 2026-12-18
- Tool: Codex in this chat; local PDF extraction and Git.
- Request: “đây là pa4, lần này làm cho đàng hoàng”. The student specifically asked Codex to read the lecturer's R8 answer in the supplied screenshot. When asked to choose technical constraints, the student answered “bạn hãy chọn hướng làm tốt nhất”; Codex therefore selected the implementation stack, while the student remained responsible for reviewing browser behavior and the submission.
- Changed: Read all 12 rubric pages and the screenshot comment. Recorded PostgreSQL, scrypt, local preview storage, signed VNPay Return URL and test-before-code requirements in brief.md and AGENTS.md at e3a4858. The lecturer's comment says a correctly checked signed Return URL suffices for R8 without QUERYDR; tampered amount/signature, duplicate result and failed result must be handled.
- Checked: Existing PA#3 main was clean before the codex/pa4 worktree. PA#2 and PA#3 remain in Git history. No product-owner post URL was supplied.
- Attribution: The stack and automated checks below are credited to Codex. The student's own browser checks and feedback appear at the point where they occurred.

### 2. Contract, environment and first red tests — 2026-12-18
- Tool: Codex, PowerShell, WSL Ubuntu, PostgreSQL 16, Node/npm, supplied contract checker.
- Request: Implement PA#4 contract and server with the rubric's R1–R9/S1–S5 constraints.
- Changed: Contract-first amendment a9d7425 specified signed VNPay return and protected preview downloads. Scaffold/schema/seed was committed at a3cac97. Tests for all nine rules and five flaws were committed at 3bdbf1b before the routes. The first run was red because the HTTP login request returned 404 on the scaffold.
- Checked: Seed ran twice with 7 demo users and one original booking before extra contract fixtures. Used an isolated local PostgreSQL database. Inspected git diff -- server/test docs/api mock.
- Rejected: npm ci on the Windows-mounted WSL path produced corrupt extracted dependency files (a bcryptjs source file and pg/package.json were truncated). Replaced bcryptjs with Node crypto.scrypt and installed dependencies on the WSL Linux filesystem; the repository's package lock still installs with npm ci --ignore-scripts there. This was an environment failure, not a passing server run.

### 3. Routes, signed payment and preview checks — 2026-12-18
- Tool: Codex, Express, PostgreSQL and node:test HTTP requests.
- Request: Make the red rule/security tests pass without weakening them.
- Changed: 2bc20a3 added PA#3 route shapes backed by PostgreSQL, JWT/roles, VNPay HMAC validation, decoded image size/type checks and protected preview files. The mid-run got 9/14 green; R4, R7, R8 and R9 failed because the old mock still expected client-declared outcomes, and S5 failed because MIME was trusted. After implementing signed returns and magic-byte checks, all 14 passed.
- Checked: Tests sent HTTP requests, including forged amounts/results, other-role access and duplicate signed results. The domain reuses business transitions from the PA#3 mock, while persistence and authorization are server-side. Inspected git diff -- server/test docs/api mock before the implementation commit.
- Rejected: A browser-supplied outcome=success must not mark payment paid. A file named .jpg with HTML bytes must not be stored. Both were found by my tests, not by a student manual check.

### 4. SMTP and repeatable uploads — 2026-12-18
- Tool: Codex, node:test, a local fake SMTP catcher and PostgreSQL.
- Request: Verify R9 e-mail delivery and seed repeatability.
- Changed: Committed the SMTP HTTP-flow test red at 570f538, then implemented npm run reminders and upload cleanup in seed at e5e4922. The command sends due messages once and updates the account reminder.
- Checked: The first SMTP test failed because reminders.mjs did not exist. After implementation, a second failure showed my test was looking for literal Vietnamese in a quoted-printable MIME message. I changed only the test's decoding step, retaining the same assertion for “Phòng B”; git diff -- server/test exposed this exact test change before commit. A repeated suite run also exposed an EEXIST upload left from the previous run, so seed now clears generated preview files. Final run passed 15/15.
- Rejected: The raw SMTP assertion was not a valid check of decoded e-mail text; no business rule or expected place was weakened. The earlier seed behavior was not repeatable for uploaded files.

### 5. Independent contract files and end-to-end HTTP checks — 2026-12-18
- Tool: Codex, supplied contract-check.mjs, PostgreSQL, node:test.
- Request: Match the PA#4 marker's fresh-seed-per-file procedure.
- Changed: 19ff12d amended contract examples before changing seed fixtures. 2a16b53 corrected the conversation-list example before c37f3bd added the c-booking/GS-1021/GS-1022 fixtures. The 06 file records customer agreement itself; 07/11 show refusal of unsigned results; 09/10/12 use independently seeded jobs/photos/delivery states. Added a repeatable per-file checker. Additional HTTP integration assertions at 93ada26 cover the full deposit-to-delivery state path, JWT variants and ownership.
- Checked: Initial server checker revealed the PA#3 cross-file state dependency. After corrections, the provided checker passed all 29/29 endpoint examples in one run, and tools/check-pa4-contract.mjs passed 14/14 files from separate seeds. The extended HTTP suite passed 16/16, with no skips.
- Rejected: I did not edit docs/api/ or mock merely to fit a server error; the PA#4 rubric changed the checker reset procedure, and each amended file has a dated Changes line. The mock remains unchanged.

### 6. Client connection and browser check — 2026-12-18
- Tool: Codex, Vite production build/preview, headless Chrome via Playwright core.
- Request: Run the PA#3 front end against the real server.
- Changed: React now sends signed VNPay Return URL parameters to the API, displays no fake success/failure selector, fetches protected previews with Bearer, and returns a 401 user to sign-in with a message. Rebuilt client/dist.
- Checked: Vite build succeeded. In a Chrome browser with non-local requests blocked, the home page had no horizontal scroll at 360/768/1280; customer sign-in, direct conversation/gallery routes, wrong-role guard and invalid-token sign-in message worked; no JavaScript page errors were observed in those checks. A server-side deposit-to-delivery state progression with synthetic signed gateway data passed.
- Rejected: These are assistant-run checks. A live VNPay sandbox payment and the complete browser G1–G11 walk cannot yet be claimed without merchant credentials.

### 7. Path validation and remaining gate — 2026-12-18
- Tool: Codex, node:test.
- Request: Tighten contract validation after the browser check.
- Changed: Added a C1 HTTP test for an overlong path ID and malformed JSON at a222ced. It ran red: the path returned 404 where the contract requires a 400 field message; code was changed after the test commit.
- Checked: Final rerun and submission checks are recorded in BACKEND.md/SELF_ASSESSMENT_REPORT.md as they complete.
- Rejected: No user manual findings or live gateway credentials have been invented.

### 8. SQL hardening, history scan and provisional assessment — 2026-12-18
- Tool: Codex, Git history search, PostgreSQL and node:test.
- Request: Finish the independently checkable parts of PA#4 while VNPay sandbox credentials are unavailable.
- Changed: b088094 replaced even the fixed-table SQL template strings with literal allowlisted SQL statements, to make the S1 source rule explicit. Updated README.md, BACKEND.md and the PA#4 self-assessment from current evidence. The user said they will do the two suggested manual browser checks later; this is a pending check, not a result.
- Checked: `npm test` passed 17/17 on PostgreSQL after the C1 fix. The provided checker covered 29/29 endpoints in one fresh run and the per-file tool passed 14/14. A Git scan across branches found no committed `.env` or `marking.env`; the only pattern-bearing file was the placeholder `server/.env.example`. Starting with `JWT_SECRET=REPLACE_WITH_LONG_RANDOM_SECRET` stopped with a missing-secret message.
- Rejected: The initial `data.mjs` used template strings for table names from a fixed list. Although no request data reached those strings, the rubric's S1 source rule is stricter, so they were replaced with literal SQL. No live VNPay result or user-performed check is claimed.

### 9. Deposit race reason — 2026-12-18
- Tool: Codex, Node 22 HTTP test on PostgreSQL.
- Request: Check the R4 race after the first clean-run audit.
- Changed: Added `R4 second pending booking...` at 4a44125 and ran it red: a direct signed deposit on the second waiting booking returned 409 but only said “Tài nguyên vừa bị chiếm”, without naming Mai or the room. d67f8ac changed only the server error to include the actual `clashes` reasons.
- Checked: The same test passed after the fix; the suite is now 18/18. `git diff -- server/test docs/api mock` was empty before the implementation commit.
- Rejected: The generic reason was insufficient for the rubric's “says why” requirement. This was found by assistant-run testing; the user's two manual checks remain pending.

### 10. VNPay transaction reference — 2026-12-18
- Tool: Codex, VNPay's published sandbox PAY specification and Node 22 HTTP tests.
- Request: Independently review the gateway URL format while merchant credentials are pending.
- Changed: The specification says `vnp_TxnRef` is alphanumeric. Added dated contract Changes at 60aff98, then committed `R8 VNPay URL uses...` at 615d645. It ran red because the original URL used `pay-1`. 92f614e changed the gateway reference to `pay1` while keeping the contract's internal payment ID and result path unchanged.
- Checked: 19/19 tests pass after the change, including amount/reference/return-port checks. `git diff -- server/test` showed the synthetic signed-return helper was updated to use the protocol's new reference; its signature, amount and status assertions were retained. The contract's Changes entry explains this test-input change.
- Rejected: Sending `pay-1` as the gateway reference risked rejection by VNPay. This is an assistant-discovered specification issue, not a completed live sandbox check.

### 11. Final local rerun and four-role route smoke — 2026-12-18

- Tool: Codex, Node 22, PostgreSQL 16, supplied contract checker, Vite preview and headless Chrome.
- Request: Complete the checks possible without VNPay merchant credentials, then refresh the provisional ZIP.
- Checked: After syncing the latest Git commit to the Linux test copy, `npm test` passed 19/19; the per-file checker passed 14/14 from separate seeds. Chrome opened 18 direct routes after browser sign-in as Linh, Thảo, Mai and the superadmin; none showed a Retry button, API 5xx or JavaScript page exception. The server was reseeded for the student's pending manual checks.
- Changed: Updated only the verification notes. The ZIP named `24120139_79.zip` was rebuilt from a clean clone and audited for `.git`, `client/dist` and required reports, and for absence of `node_modules`, `.env`, `marking.env` and uploads.
- Limit: The route smoke is an assistant-run navigation check, not the user's promised manual check or a full G1–G11 browser transaction. No real VNPay sandbox payment or merchant credentials are claimed.

### 12. VNPay registration IPN field — 2026-12-19

- Tool: Codex, official VNPay PAY/IPN documentation, the registration form HTML, Node 22/PostgreSQL HTTP tests, and a temporary Cloudflare Quick Tunnel.
- Request: The user showed the merchant registration form and asked for detailed instructions for each field.
- Finding: The form marks Website and IPN URL as required. The existing server had only the signed browser Return URL, so it could not honestly supply a public IPN endpoint. This is an assistant finding, not a user-performed payment check.
- Changed: Added a test at 51a5db2 before code; it failed with 404 on `/vnpay/ipn`. Added a public GET callback that uses the same signature/amount/reference verification and one-time payment transition as Return URL. Vite preview proxies `/vnpay` for a temporary HTTPS tunnel. No placeholder IPN URL or GitHub repository link was submitted as the studio website.
- Checked: The HTTP suite passed 20/20 after the change. The temporary HTTPS website returned 200, and an empty IPN callback returned `RspCode=01` for an unknown order. This is transport evidence only; a live VNPay callback still requires merchant credentials and has not been claimed.
- Limit: Quick Tunnel URLs are temporary and may change. The user must personally provide an email and complete CAPTCHA. The two previously requested manual UI checks remain pending.

### 13. Real sandbox deposit and balance — 2026-12-19

- Tool: Codex, the user's locally supplied merchant credentials, VNPay sandbox browser, Express API, PostgreSQL and the live signed Return URL. The credential values and signed URLs are deliberately absent from Git and this log.
- Request: After registering the sandbox merchant, the user supplied a two-line local credential file and authorized a second sandbox transaction to check the remaining 70%.
- Finding: The previously linked `server/.env` still had the local test terminal; the user had saved the genuine credentials in a different file. The assistant caught this by inspecting only field presence/format and the old file timestamp, before sending a payment request. The actual file was supplied by the user; no user-discovered code defect is claimed.
- Changed: Copied the merchant code and secret into ignored local `server/.env`, prepared a separate local `marking.env`, and started the server with those values. No secret was printed or committed.
- Checked: The user personally accepted VNPay's terms, entered the published test OTP and showed the successful GradStudio Return screens for 540.000đ deposit and 1.260.000đ balance. The assistant then checked both payment records as `success`, booking GS-1024 with deposit/balance paid, one reminder, assigned jobs, a selected preview, and completion after a demo HTTPS delivery link. Replaying each real signed query returned the existing success without another reminder; changing the signed amount returned 400; an IPN replay returned `RspCode=02`. After restarting Express without seeding, the completed booking and both payments persisted.
- Limit: The intermediate shoot/preview/selection/delivery steps were advanced by assistant API calls, not a complete G1–G11 browser walk. The demo delivery URL is illustrative, not a real customer's photo archive. The user has not yet reported the two promised manual error checks; no such finding is invented.

### 14. Clean install and dependency audit — 2026-12-19

- Tool: Codex, separate PostgreSQL database, Node 22/npm, supplied checker, Vite and npm audit.
- Request: Run the final reproducibility checks without deleting the live sandbox booking.
- Finding: A clean install of the earlier lockfile reported 5 dependency advisories (Express tree and Nodemailer). The isolated database's first test run also failed authentication because its new URL lacked the local PostgreSQL password; the assistant corrected only that isolated test configuration, without exposing the password or touching the live database.
- Changed: Updated the direct dependencies to Express 4.22.3 and Nodemailer 10.6.8 with a fresh lockfile; no application route change was required. The test database was owned by the local PostgreSQL role.
- Checked: The clean install then passed 20/20 HTTP tests, 14/14 contract files from separate seeds and 36/36 checker examples in one run across 29 endpoint patterns. A clean Vite build matched committed `client/dist` byte-for-byte. `npm audit --audit-level=moderate` found 0 vulnerabilities. The live booking remained in the separate database.
- Limit: Local PostgreSQL is 16 while the marker uses 17. The student's two promised manual browser checks remain pending.

### 15. User score correction and browser audit request — 2026-12-19

- Request: The user supplied the PA#2 lecturer result (96 self-assessed, 95 marked), then said “pa3 làm điểm kì cục thì phải cải thiện việc pa4 hông phải tự chấm thấp xuống” and “làm tương tự pa2 đừng để giống pa3”.
- Decision: Reassess PA#4 from observed rubric evidence after a real-server G1–G11 browser audit. Do not lower the claim merely to avoid an adjustment, and do not invent historical user constraints or checks to raise it. The browser audit runs against a third isolated database so the student's pending manual-check environment and the live VNPay booking remain intact.
- Status: The user has not yet reported the 09:00/Mai or over-30-photo observations. This entry records their instruction, not a finding from those checks.

### 16. Browser G1–G11 on an isolated real server — 2026-12-19

- Tool: Codex, headless Chrome with Playwright, `client/dist/`, Express and a third isolated PostgreSQL 16 database. The two payment callbacks in this walk used a synthetic local test key; the real VNPay sandbox deposit and balance were verified separately in entry 13.
- Request: Follow the user's correction to finish the browser flow before revising the PA#4 self-assessment.
- Checked: G1–G6 passed catalogue, direct sign-in return and role guard, request/chat, Mai's 09:00 clash with reason, proposal and acceptance. G7–G9 passed a failed deposit with unchanged booking, successful deposit/reminder, assigned staff job and PNG preview, customer selection and signed balance. G9–G11 passed delivery and receipt, a 30-of-32 photo limit with the 31st checkbox disabled, conflicting and valid admin reschedule followed by cancellation, duplicate admin email error retaining the form value, and saved superadmin settings. No browser page exceptions occurred. A separate direct-route smoke checked 18 paths, and the live sandbox payments and restart persistence were checked earlier.
- Finding: The first G7 browser harness failed because it blocked navigation to VNPay's external hostname. The assistant changed only the ignored test harness to fulfill that navigation with a stub page, then signed local callbacks using a fake test key. This was a harness issue, not an application fix or a real gateway result. A stale third database also caused the first G1 rerun to find c-3 rather than c-2; reseeding only the third database restored the starting fixture. The browser walk then passed.
- Changed: Updated BACKEND.md and the self-assessment after evidence. No application route or contract was changed, and the student's pending manual checks are still pending.

### 17. Contract and security request audit — 2026-12-19

- Tool: Codex, PA#4 rubric PDF, Git history, Node HTTP tests, PostgreSQL 16 and the supplied contract checker. The user asked to improve PA#4 after seeing the 87-point self-assessment. The user also requested the demo account credentials for their two manual checks; the assistant provided the documented Thảo and Linh accounts. No observation from those manual checks has been reported yet.
- Request: Find genuine scoring gaps through the actual rubric and server responses rather than raising a number without evidence.
- Finding: The assistant's first implementation treated an optional `ignoreBookingId` of the wrong type as an unknown booking. A new C1 test sent `ignoreBookingId: 42` to `POST /api/availability/check` and got 404 instead of the required 400 with `fields.ignoreBookingId`. This is an assistant-found defect, not a user-found one.
- Changed: Committed the red test at `aaff371` before changing only `server/src/domain.mjs` at `b57d5fc`. The server now validates the optional ID's type and length before looking it up. Added separate HTTP checks for edited/foreign JWTs, consistent sign-in errors, cross-owner writes and scoped lists, preview file storage/type, and missing fields across 15 writes. None of the original R/S test assertions were removed; comparison with the first test commit found only the documented VNPay reference change and additional assertions/tests.
- Checked: The suite passed 25/25 after the fix; 14/14 contract files passed from separate fresh seeds and the supplied checker answered 36/36 examples across 29 endpoints in one run. `git diff -- server/test docs/api mock` was empty after the implementation commit. The check ran against the third isolated database and did not reset the student's manual-check data or live gateway data.
- Rejected: The earlier 87-point report was too conservative for criteria that now have concrete checks. The report is updated from observed outcomes; no historical user prompt, manual finding or commit sequence is invented.

### 18. Student screenshot of the 09:00 clash — 2026-12-19

- Tool: The student's browser screenshot, Codex code review, Vite build and an isolated Chrome flow check.
- Request: The student used the documented Thảo account, ran the 09:00 resource check with Mai and supplied the resulting screen for review. This was a direct browser check of R1.
- Checked: The screenshot shows the expected refusal: Mai is busy 08:00–12:00 on 24/10/2026 and an alternative makeup 13:00–14:00, shoot 14:00–16:00. This is a genuine student-performed R1 browser check; the student's second promised photo-limit check has not yet been reported.
- Finding: Reviewing the student's screenshot, Codex additionally noticed a green generic “Đã kiểm tra tài nguyên.” line directly below the red conflict warning. That line could be read as approval of the 09:00 slot; this UI diagnosis is Codex's.
- Changed: Removed the generic Form success message for availability checks. The separate availability result remains the sole success or conflict notice. Rebuilt `client/dist/` and committed the source and build together at `5453725`.
- Checked: After a fresh seed of only the isolated browser database, the Chrome G1–G6 walk passed again and asserted that the green generic line is absent when the 09:00 conflict is shown. The student's manual-check database and live VNPay evidence were not reset.

### 19. Student-found payment failure after choosing a preview — 2026-12-19

- Tool: The student's two browser screenshots, Codex API/config inspection, Node HTTP tests and a direct sandbox payment-page request. The student said that after opening Linh's gallery, choosing photo 31, saving, and starting the remaining payment, VNPay showed an error. The screenshots show `Error.html?code=72` and “Không tìm thấy website”.
- Finding: The student's manual test reached a real gateway error before submission. Codex traced it to the manual-check server's synthetic merchant terminal and a pending payment's retained redirect URL. The screenshot shows photo **number** 31 selected; the booking API confirmed only 1/30 selected, so this was not a 31-photo limit failure. The gateway observation belongs to the student; the two technical causes were diagnosed by Codex.
- Changed: Added and committed the red R8 pending-link test at `3e73227`: after a merchant configuration change, reusing a pending payment returned the old merchant code. `1ee0448` reissues the URL for the same payment ID with the current merchant configuration and a fresh expiry. On the isolated manual server, replaced only its ignored local test merchant values with the student's previously saved real sandbox values, set its Return URL to port 4181, and restarted Express **without seeding**. No credentials or signed URL were printed or committed.
- Checked: The 26-test HTTP suite passed after the fix. The manual booking remained GS-1023 with one selected image and an unpaid 70% balance. A new pending URL uses the real terminal and returns to 4181. A direct request to that signed URL reached VNPay's payment page with HTTP 200 instead of error 72. A successful new payment through the student's 4181 browser has not yet been observed; the two earlier real sandbox payments remain separately documented in entry 13.
- Rejected: The screenshot was not recorded as a failure of the 30-photo rule; it was a merchant configuration and stale payment-link failure. The student's report is quoted as their observation, and the technical diagnosis is attributed to the assistant.

### 20. User-requested visual redesign — 2026-12-19

- Tool: Codex, Google Fonts OFL source, Vite/Node 22, Chrome screenshots and browser routes. The user said the website font and decoration felt “khá AI” and asked to change the whole interface and typography to something more natural.
- Changed: Self-hosted Be Vietnam Pro regular/medium/semibold/bold with its OFL license in `client/public/fonts/`, rebuilt the typography hierarchy and shared colours, borders, cards, buttons, notices, navigation, home, sign-in and gallery. Changed decorative all-caps English labels to plain Vietnamese where they were UI copy, and added a count beside the gallery save action so “ảnh số 31” is visibly distinct from choosing 31 images. Rebuilt committed `client/dist/`; no external font service is needed at runtime.
- Checked: Chrome screenshots were reviewed at desktop and mobile sizes. The new body font was loaded and there was no horizontal scroll on public/home, sign-in and gallery. G1–G11 passed again on the isolated database with synthetic signed payment callbacks; 19 routes across all four roles passed at 360, 768 and 1280 px with zero page exceptions or horizontal scroll. With 30/30 images selected, photo numbers 31 and 32 were disabled and the bottom-of-gallery count was visible. The user's own gallery screenshot preceded this clarification; the later 30/30 check was assistant-run.
- Limit: The seeded illustration images remain the PA#3 sample art. This design change concerns the UI typography, layout and controls, not a claim of real customer photographs.

### 21. Student retry screenshot exposed a second VNPay flaw — 2026-12-19

- Tool: The student's new VNPay error screenshot, official VNPay PAY specification, Git contract/test/code sequence, Node HTTP tests, isolated PostgreSQL and Chrome. After the first merchant fix, the student showed VNPay's “Giao dịch đang được xử lý hoặc đã quá thời gian thanh toán” page. A new completed Return URL was not observed.
- Finding: By retrying the sandbox checkout after the first fix and sending the new error screen, the student showed that the issue was still unresolved before submission. Codex then found that its fix reused the internal `pay-1` reference when signing a new URL. VNPay's specification requires `vnp_TxnRef` to be unique during a day. The same merchant had been used on other local databases whose IDs also began at `pay-1`; opening a signed URL as an assistant check may also have started a VNPay session. The exact gateway-side reason for this screen is not observable, but the reused reference was a proven code defect.
- Changed: Committed the optional `retry` contract and unique-reference rule first at `b38579a`. Committed new red tests at `fabf97c`: a non-boolean retry was accepted, an explicit retry reused the pending attempt, and reseeding reused the same `pay1` gateway reference. `a656ce5` generates a cryptographically random alphanumeric reference for each attempt, verifies callbacks against the stored signed URL, and lets an explicit retry abandon the old pending attempt as failed and create a new ID/reference. The gallery and booking payment buttons request a fresh attempt on each click; the old payment detail no longer links to a stale VNPay URL. `git diff -- server/test docs/api mock` was empty after implementation. The older pending-link test was updated to require a **new** attempt only after the dated contract change; its unchanged-merchant/signature assertions remain.
- Checked: 28/28 HTTP tests passed on an isolated database. The supplied checker passed 14/14 files from separate seeds and 36/36 examples across 29 endpoints on a fresh seed. G1–G11 passed again in Chrome on the real server with synthetic signed callbacks. The student's manual booking remained unpaid and was not reseeded; Express was restarted to load the new code. No new live VNPay URL was opened by the assistant, and the student's next payment result is pending.
- Rejected: A URL with a new signature but the same `vnp_TxnRef` is not a valid retry strategy. The earlier 94-point ZIP is superseded by a new ZIP with this fix; the self-assessed score remains 94 because the additional work resolves a discovered defect rather than changing the rubric's process history.

### 22. Full follow-up audit after the student's warning — 2026-12-19

- Tool: The student's request to recheck PA#4, code review, an isolated PostgreSQL database, the supplied contract checker, Chrome and the Vite build. The student correctly warned that a missed payment defect could have been submitted. The specific stale link found below was discovered by the assistant during this follow-up, not reported by the student.
- Finding: `PaymentResult` still rendered a link to `p.redirectUrl` when a payment was pending. That URL could be expired even though the booking and gallery buttons had already been corrected. A Chrome assertion reproduced the defect: the pending result page had one link back to the old sandbox checkout.
- Changed: Replaced that link with a route back to the booking to create a fresh attempt. Rebuilt `client/dist/` and committed the source and build at `fb21c75`. The same Chrome assertion then found zero links to the old sandbox URL and the new booking retry link. `git diff -- server/test docs/api mock` remained empty because this was a UI correction under the existing retry contract.
- Checked: 28/28 HTTP tests passed on the isolated database. The per-file checker passed 14/14 contract files from fresh seeds; the supplied one-run checker passed 36/36 examples after its own fresh seed. Chrome G1–G11 passed with synthetic signed callbacks. A responsive direct-route check passed 19 routes at each of 360, 768 and 1280 px after a fresh seed, with no Retry state, horizontal scroll or page exception. The first one-run checker attempt reused the per-file checker's modified database and got 35/36 because the example admin already existed; a fresh seed resolved this fixture error. The first responsive run similarly encountered a booking changed by the preceding G1–G11 walk; reseeding restored the declared fixture.
- Limit: The user's manual 4181 balance payment with the newest random reference has still not been observed. The latest audit does not claim a live VNPay success after the retry correction. The separate earlier real sandbox payments remain evidence only for the earlier signed Return URL flow.

### 23. Real rule-by-rule work after the student's commit-history request — 2026-12-19

- Request: The student required a substantive improvement to the commit history: “không phải chỉ sửa mỗi 3/5 thành 5/5”. Codex consequently audited paid-state behavior, found the two defects below, and followed separate contract/test/fix sequences. The student set and reviewed this quality requirement; the technical findings are Codex's.
- R5 finding: `PUT /api/bookings/:id/selection` accepted different photos even after the customer had paid the 70% balance. Contract commit `1d813a1` made the paid selection final. Red test commit `b2f553e` observed HTTP 200 instead of the required 409. Implementation commit `d1e3af2` blocked the write and made the paid gallery read-only. Chrome confirmed paid GS-1021 disables its save button and checkboxes while unpaid GS-1023 stays editable.
- R6 finding: A photographer could move a finished job back to `Đang thực hiện` after final payment, making `shootDone=false` and blocking delivery. Contract commit `9abaea2` specified a 409 for that downgrade. Red test commit `c9943da` observed the failure, and implementation commit `df53f34` preserves the completed job and shoot. The earlier rules and tests were not rewritten.
- Checked: The expanded HTTP suite passed 30/30 on an isolated PostgreSQL database. The supplied checker passed 14/14 contract files from separate fresh seeds and 36/36 examples in a fresh one-run check. Chrome G1–G11 and 19 direct routes at each of 360, 768 and 1280 px passed. `git diff -- server/test docs/api mock` was empty after both implementation commits.
- Separate manual evidence: After the student sent a screenshot of the VNPay test payment-method page, a read-only database check found the newer random-reference `pay-5` in `success`, GS-1023 `balancePaid=true`, and 17 selected photos. This is persisted sandbox-result evidence, not a claim that the student sent a final Return URL screenshot or tested a 31-photo overflow. No merchant credentials, signed redirect URL or card details were logged.
- Scoring limit: These are two genuine new contract/test/fix sequences. The earlier large route commit remains in the real history, so the commit-history claim improves to 4/5, not a retroactive 5/5.

## PA#5

### 24. Preserve the earlier record and set up the harness — 2026-12-25

- Tool: Codex, the supplied PA#5 DOCX, Git history and GitHub Actions API.
- Request: The student asked for a meticulous PA#5 continuation of PA#4, aiming at the full rubric and specifically avoiding PA#3-style verification mistakes. The prior request to write AI-LOG and self-assessment in a serious tone does not authorize inventing personal implementation or checks.
- Changed: Read the PA#5 rubric; added a root Prettier check, ESLint, root test/build commands and `.github/workflows/ci.yml` at `333f45e`. The first fresh install and remote CI run failed because the assistant's root workspace lockfile was invalid. At `4973dee`, moved to three separately locked packages and documented the matching CI installs. The resulting CI run installed packages but failed formatting. At `648d803`, formatted existing sources in a dedicated commit; the next CI run then failed lint. At `f96492a`, corrected unused variables, React effect/state handling and strict zero-warning lint, rebuilt `client/dist`, and obtained the first green remote run. No assertion or lint rule was disabled.
- Checked: Remote PA#5 CI runs `51771396860` (install red), `51771544051` (formatter red), `51771725834` (linter red), `51772317587` (green). A new clone with Node 22, locked installs and an isolated PostgreSQL database passed formatter, lint, all 30 HTTP tests, Vite build and `git diff --exit-code -- client/dist` after `f96492a`.
- Rejected: The initial lockfile design and unformatted/lint-violating source were assistant work, not student errors. Their red runs remain visible. Earlier PA#2–PA#4 branches have no historic Actions runs; no screenshot or commit will pretend otherwise.

### 25. Rules and dossier from verifiable history — 2026-12-25

- Tool: Codex, `git log --follow -p`, the existing AI-LOG, PA#2–PA#4 commits and the PA#5 rubric.
- Request: Produce a concise current rules file and a dossier that a marker can audit against the repository.
- Changed: `d992996` condensed `AGENTS.md` to the actual stack and commands, and codified unique VNPay retries, paid-photo finality, a single clash result and human action boundaries in response to PA#4 incidents. Added `HARNESS.md` with exact red/green commits, a rules-file timeline and five attributed incidents spanning PA#2–PA#4. The PA#5 log is appended after the prior text; earlier entries were not rewritten.
- Checked: The timeline cites `06d2586`, `32a552f`, `e3a4858`, `a3cac97`, `d992996`; the fix commits are present in `git show`. The remote run at `f96492a` succeeded. A fresh local clone passed all gates.
- Rejected / correction: The preserved PA#2 log's final sentence says the mobile and W3C failures were “found by student in process”, but its detailed `3441f2e` row says Codex found them during its audit. The row and commit support Codex attribution. This new correction is appended instead of silently changing the text that was submitted earlier. The student's genuine PA#4 screenshots and sandbox test steps remain separately attributed to the student.

### 26. The green CI run missed a blank React page — 2026-12-25

- Tool: Codex, Chrome/Playwright against the production `client/dist` preview, isolated Express/PostgreSQL test server, Vite, Node tests and GitHub Actions.
- Request: The student's instruction was to check carefully and avoid another PA#3-style unnoticed defect. This check was run by Codex, not reported by the student.
- Rejected: At `f96492a`, the assistant had removed default `React` imports to satisfy ESLint, while Vite still emitted classic JSX calls. Formatter, linter, 30 HTTP tests, Vite build, committed-dist comparison and remote CI were green, but the first browser route audit timed out on `h1`; Chrome reported `React is not defined` and rendered an empty page. Green source/build gates were not accepted as sufficient browser evidence.
- Changed: `aac9494` set `esbuild.jsx` to `automatic` in `client/vite.config.js` and rebuilt committed `client/dist`. `c6631ec` separately added a rule to open the built public, login and protected routes after React-import/JSX changes. The pre-fix green CI run remains visible and the existing gates were not weakened.
- Checked: The page rendered again without a JS exception. A browser audit passed 19 direct routes at 360, 768 and 1280 px with zero page exceptions, Retry screens or horizontal overflow. A seeded isolated G1–G11 browser flow passed request/chat, 09:00 clash, booking, deposit failure/success, staff upload, photo choice, 70% payment, delivery/receipt, 30-photo limit, reschedule/cancel and admin settings. The two payment callbacks in this automated flow were signed with an ignored local **test** key; no new live VNPay payment is claimed. Formatter, lint and production build passed after the JSX change.

### 27. Human browser work retained from PA#4 — documented 2026-12-25

- Tool: none for the student's original browser actions. This is a retrospective pointer to the student's screenshots and reports on 2026-12-19, not a claim of new PA#5 manual testing.
- Request: The student wanted to understand and verify sandbox checkout and the resource/photo flows before handing in PA#4.
- Changed: The student registered the sandbox merchant, completed its CAPTCHA/OTP steps, used the sandbox checkout, and sent screenshots of the 09:00/Mai conflict and two VNPay errors. Codex then diagnosed and changed code in the separate commits already named in entries 18–23. The student's browser actions did not themselves change repository files.
- Checked: The student's screenshots, plus the read-only booking/payment state checks recorded in entries 18–23. The student did **not** report a complete 31-of-32 photo selection attempt, and no later live VNPay payment is claimed in PA#5.
- Rejected: Do not attribute the automated browser walks or code fixes to the student. No real card, production merchant, or live mail action is asserted; secrets remain outside Git.

### 28. Requested retrospective CI for PA#2–PA#4 — 2026-12-29

- Tool: Codex, Git worktrees, Node 22, Playwright/Chrome, the supplied contract checker, PostgreSQL 17 and GitHub Actions.
- Request: After asking why the old ZIPs had no Actions history, the student said “thôi được rồi chhồi cứu gì đó đi”. This authorized a real present-day audit of the earlier submissions, not a backdated claim.
- Changed: Created `audit/pa2-retrospective` from the preserved PA#2 tag, `audit/pa3-retrospective` from submitted `main`, and `audit/pa4-retrospective` from submitted `pa4`. Each branch adds an explicitly named retrospective workflow; PA#2 also adds a locked Playwright browser check. The original milestone refs and their AI-LOG text were left intact. `e705c8e` adds an `AGENTS.md` rule requiring true dates and labels for future reruns.
- Checked: PA#2 Actions [52545415611](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/52545415611) passed nine page-width cases with JavaScript disabled; PA#3 [52545863592](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/52545863592) passed client build/dist comparison and 35/35 strict contract examples; PA#4 [52545883853](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/52545883853) passed 30 HTTP tests, build and dist comparison. The first PA#3/PA#4 runs (`52545123948`, `52545143132`) were already green; separate workflow filenames at `9153bf5` and `f6f857a` made their names display correctly in the Actions list. All runs were created on **2026-12-29**, during PA#5, and their audit branch names show that fact.
- Rejected: The first two PA#2 remote runs (`52545107909`, `52545318791`) failed while trying to download Chromium on the runner, before the browser test began. The workflow was corrected to use the runner's Chrome at `8aab660`; it kept the nine browser assertions, which also passed locally. Do not call the new green runs CI performed during PA#2–PA#4, and do not edit old commit dates or screenshots to imply that.

### 29. A browser gate for the previously missed blank page — 2026-12-29

- Tool: Codex, Playwright Core, Chrome, Vite preview, isolated PostgreSQL/Express, GitHub Actions and a disposable checkout of `f96492a`.
- Request: The student said the 91-point self-assessment was unsatisfactory and wanted at least 94, then specifically required careful checking before the next delivery. A higher number alone was rejected; this entry records the added working gate and its failures.
- Changed: `e272ac0` added `npm run test:browser`, locked `playwright-core`, lint/formatter coverage for the browser script, and a CI step. The script seeds a disposable database, starts the built client and API, signs Linh in from a protected direct route, checks the gallery at 360/768/1280 px, and fails on a page exception, missing gallery, Retry screen or horizontal overflow. The first CI run `52548633601` was red because the assistant launched Vite preview from the repository root. `0c10a4e` corrected the working directory; CI run `52549240083` passed. `6c54f04` separately updated `AGENTS.md` with the exact gate and the reason it is needed.
- Checked: The same browser script passed locally against the corrected built client. In a disposable checkout of old broken `f96492a`, it exited 1 with `Page exception: React is not defined`; output is in `checks/browser-gate-negative.txt`. The green CI browser step logged the public, sign-in and protected gallery checks at all three widths with zero page exceptions. Formatter, linter, 30 HTTP tests, Vite build and committed-dist check also passed in that CI run.
- Rejected: A green Vite build or lint result is not proof that React renders. The first browser CI setup failure was kept visible and fixed in the test runner; the browser assertions and previous checks were not removed or weakened. The 94-point claim in the updated self-assessment is contingent on these observable commits and runs, not on invented earlier CI history.

## PA#6

### 30. Final-demo preparation and real sandbox recording — 2026-12-29

- Tool: Codex, supplied PA6 rubric and report template, ReportLab/PyMuPDF, Chrome/Playwright, FFmpeg, real Express/PostgreSQL and VNPay sandbox.
- Request: Complete PA6 carefully and check errors before delivery. Work began at 78aae18 on a separate pa6 branch. pa6/BRIEF.md was committed before the PA6 artifacts; the detailed preparation constraints there are explicitly assistant-proposed, not invented student wording.
- Changed: Added three PDF slides, a template-based PDF assessment with 11 feature rows and all 14 workflow rows, a runbook, a downloadable original illustration delivery ZIP and the backup recording. The application source, API contract and assertions were kept at the PA5 build. The assessment claims 98 (60 build + 38 workflow), reserving two W1.1 points because the historical student request did not specify a complete technical brief.
- Checked: An isolated database story created GS-1024 via the UI, handled Mai's clash, proposal/agreement, completed real sandbox deposit 540000 VND and balance 1260000 VND, staff preview upload, photo selection, final link and receipt. Reload retained Hoàn thành. Four browser contexts kept role sessions independent. pa6/checks/main-flow.json records results. The final recording lasts 109.42 seconds and was slowed for readability; it shows actual browser viewport captures, not synthetic successful callbacks. The preview and delivered ZIP use original project artwork. PDFs were rendered and reviewed. pa6/checks/test-diff.txt records no PA6 test/contract changes against 78aae18.
- Rejected: Two initial recording rehearsals failed before completion because the recorder treated a gateway anchor as a button and omitted the sandbox consent screen. Those drafts were replaced after correcting the recording script, not represented as application fixes. The first PDF layout left an almost-empty third report page; reduced table padding and corrected column widths produced a two-page assessment. The oral, student confirmation and Classroom self-assessment remain human steps, with no oral result claimed in advance.
