# PA6 demo runbook

Team: Đỗ Phước Thiện — 24120139. Submit three files separately by 05/01/2027 22:00: `24120139_slides.pdf`, `24120139_main-flow.mp4`, `SELF_ASSESSMENT_REPORT.pdf`. Also fill the separate Classroom PA6 self-assessment assignment. The oral is 07/01/2027; use the examiner/time/Meet link from your own Classroom row and join 15 minutes early.

## Cold start, before the slot

Use Node 22, PostgreSQL 17 and the pa6 commit listed by `git log -1`. Install with `npm ci --ignore-scripts` at root, and the same command with `--prefix client` and `--prefix server`. Copy `server/.env.example` to ignored `server/.env`. Set DATABASE_URL to a disposable DEMO database, JWT_SECRET, UPLOAD_DIR, real VNPay SANDBOX terminal/key, APP_NOW from the example, and VNP_RETURN_URL=http://localhost:4173/payments/result. Never show .env on the shared screen.

Run `npm --prefix server run seed` only on that disposable database. Run `npm --prefix server start` in terminal 1. Run `npm --prefix client run preview -- --port 4173` in terminal 2. Build was already committed, but if source changed run `npm run build:client` first. Open http://localhost:4173. The video used the equivalent preview at 4182 and Return URL 4182 on a separate test database.

Open FOUR independent browser profiles or incognito sessions, one per role, not four tabs sharing localStorage. Accounts: linh@gradstudio.test / linh-demo; thao@gradstudio.test / thao-demo; tuan@gradstudio.test / tuan-demo; superadmin@gradstudio.test / superadmin-demo. These are local demo passwords. Have them signed in before the slot. Do not reset the database halfway through the demo.

## Slot: 30 seconds + 1 minute + 6 minutes + 4 minutes

1. Share entire screen, show `git log -1`, `git status --short` (empty), identify commit pushed to pa6.
2. Three slides, about 20 seconds each. Explain scope, architecture, sample data/sandbox limitations. No product-owner waiver is claimed.
3. Linh: open catalogue, c-linh chat, send message. Thảo: open conversation and reply, show Create booking disabled before agreement. Check 09:00 with Mai and room B: Mai busy 08:00–12:00. Apply proposed 13:00 makeup, 14:00–16:00 shoot, check and send proposal.
4. Linh agrees in c-linh. Thảo creates NEW booking GS-1024 (if this is the first booking after seed). Linh opens it and pays deposit 540,000 VND at real sandbox. Use published NCB TEST card 9704198526191432198, NGUYEN VAN A, issued 07/15, OTP 123456. Accept the sandbox consent dialog. Show success and reload booking.
5. Tuấn: assigned GS-1024 job, mark complete, upload a real JPEG/PNG/WebP preview (sample original project illustration allowed). Linh chooses preview, saves, pays balance 1,260,000 VND in sandbox.
6. Thảo: set final file URL to the downloadable original illustration ZIP: https://raw.githubusercontent.com/PhuocThien06/gradstudio-pa3/refs/heads/pa6/pa6/demo-delivery.zip . Linh: show/download link, press Nhận ảnh, reload, show Hoàn thành. The ZIP is demonstration artwork, not customer photographs.
7. Features not in the main story: GS-1023 has 32 preview illustrations; choose 30 and show the 31st disabled. Admin reschedule/cancel with clash check on a different fixture. Superadmin list/create Admin, change opening hours/reminder setting. Account page lists reminders and email status. Show failed deposit and tampered result/replay through the HTTP tests when requested.
8. Workflow: `git show b38579a`, `git show fabf97c`, `git show a656ce5`, `git show fb21c75`; explain the student-reported payment failure and retry correction. Open AI-LOG 21/22, AGENTS, HARNESS. Open current pa6 Actions. Show `git diff 78aae18 HEAD -- server/test tests docs/api mock` and checks/test-diff.txt: PA6 did not loosen assertions.

## Important limits

The backup video contains successful real sandbox callbacks, not a synthetic payment return or manual database update. It is silent and uses isolated role sessions. The main-flow recording does not replace demonstrating additional F2/F7/F10/F11 cases live. Production payment and real customer mail are outside this demo. Close all assistants during the oral. The student must personally confirm the report, fill Classroom, show student card and explain code. Oral grade/factor is decided by the examiners.
