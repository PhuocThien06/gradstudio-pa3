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
