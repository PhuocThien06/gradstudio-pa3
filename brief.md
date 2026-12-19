# PA#4 working brief — 2026-12-18

## Actual request and source of decisions

The user supplied the PA#4 rubric, contract-check tool and assignment screenshot, and requested: “đây là pa4, lần này làm cho đàng hoàng”. After being asked to state personal constraints, the user answered: “bạn hãy chọn hướng làm tốt nhất”. The database, storage and gateway choices below are therefore assistant implementation decisions, not words or independent checks attributed to the user. The attached rubric is the assignment specification, not another user message. The screenshot also includes the lecturer's answer that a correctly verified signed Return URL is enough for R8 without QUERYDR, provided tampering, duplicate results and failed results are handled.

## Constraints handed to the assistant

Implement the existing `docs/api/` contract with the server rules R1–R9 and flaws S1–S5 in the PA#4 rubric. Keep the PA#3 client on relative `/api` paths and make it work on the real server. PostgreSQL 17 through `DATABASE_URL`; Express, `pg`, Node `crypto.scrypt`, `jsonwebtoken`, `nodemailer` and Node built-ins. Store uploaded previews under `UPLOAD_DIR`, outside `server/src/`, after checking decoded size and magic bytes. Use VNPay sandbox with server-calculated amounts and verified signed returns at `http://localhost:4173`. JWT must have an expiry within 24 hours and no fallback secret. No dependency requiring an install script.

Do the work in this order: update the contract first where PA#4 changes it, with a dated `## Changes` line and its own commit; write each rule/security HTTP test, see it fail for the expected reason, commit it; implement the corresponding code and commit it separately. Never change a test, contract or seed simply to make a failing result pass. Stop and report any genuine mismatch. Inspect `git diff -- server/test docs/api mock` after each implementation step. Keep the real commit sequence; do not rebuild history or invent user checks.

Done means: `npm ci --ignore-scripts` in `server/`, `npm test` on an empty local PostgreSQL database, `npm run seed` twice, `npm start` within 30 seconds, the contract checker on fresh seeds, the checks in `BACKEND.md`, G1–G11 through `client/dist/` with a real server, restart persistence, and no local or remote secrets in Git. Rebuild `client/dist/`. Document failed or unavailable checks rather than claiming they passed.

The PA#3 brief remains in Git history at `main:brief.md`.

## Later user review — 2026-12-19

After seeing the provisional PA#4 score, the user said: “pa3 làm điểm kì cục thì phải cải thiện việc pa4 hông phải tự chấm thấp xuống” and “làm tương tự pa2 đừng để giống pa3”. The user also supplied the actual PA#2 result: self-assessed 96, marked 95. This is a request to improve and verify the PA#4 work before changing the self-assessment, rather than reducing the claimed mark out of fear of another gap. It arrived after the initial server implementation and is recorded here at its actual time; it is not an initial stack or design constraint.

The user then said “87 vẫn chưa làm hài lòng t” and requested a fuller rubric audit. They personally sent a screenshot of the expected 09:00/Mai conflict and a later screenshot of VNPay error 72 after trying to pay from Linh's gallery. Finally, they asked to replace the website's generic-looking typography and decorative interface with a more natural style. These are later review requests and observed browser evidence, not original instructions retroactively attributed to them.

After being told the first VNPay fix was ready, the user sent another screenshot showing that checkout still stopped at VNPay with a processing-or-timeout message. This is the user's own retest and evidence that the first fix was incomplete. The contract and retry changes that followed were made after that screenshot, not claimed as part of the initial PA#4 brief.

