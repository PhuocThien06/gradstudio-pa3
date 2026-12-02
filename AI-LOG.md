# AI assistance log

This is the PA#3-only log. The user later supplied PA#1/PA#2 archives for information and explicitly requested that their AI logs not be merged. No prior work is claimed as part of this session.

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
