# GradStudio · PA#3

**Đỗ Phước Thiện · 24120139 · CSC13008 · GitHub PhuocThien06**

Repository Public: [PhuocThien06/gradstudio-pa3](https://github.com/PhuocThien06/gradstudio-pa3). Thông tin các mốc bài tập: [MILESTONES.md](MILESTONES.md).

**Bản nộp PA#3 hiện hành:** [24120139_96.zip](https://github.com/PhuocThien06/gradstudio-pa3/releases/tag/pa3-v1.1), tổng tự chấm 96/100, đã giữ nguyên log và commit PA#2 gốc. Xem [báo cáo rà soát rubric](RUBRIC_AUDIT.md).

React/Vite front end for the complete GradStudio G1–G11 flow: public catalogue, four-role authentication, advice/chat, staff/resource clash checks, agreed booking, 30%/70% test payments, staff jobs and previews, photo selection and delivery, Admin accounts and settings.

## Open the built app

Requires Node.js. Run these in two terminals from this folder:

```sh
node mock/server.mjs
```

```sh
node tools/serve.mjs
```

Open **http://127.0.0.1:4173**. This uses the included `client/dist/` and requires no npm installation. For development: `cd client`, `npm ci`, `npm run dev`. Full instructions, accounts, routes, decisions and limits: [FRONTEND.md](FRONTEND.md).

| Role | Email | Password |
|---|---|---|
| Linh / Customer | linh@gradstudio.test | linh-demo |
| Thảo / Admin | thao@gradstudio.test | thao-demo |
| Mai / Staff | mai@gradstudio.test | mai-demo |
| Tuấn / Staff | tuan@gradstudio.test | tuan-demo |
| Superadmin | superadmin@gradstudio.test | superadmin-demo |

These are **local mock demo accounts**, not real credentials. Sign out before changing roles. State resets when the mock restarts.

## Important files

- [API contract](docs/api/README.md): endpoint roles, schemas, field limits, error envelope and executable examples.
- [Implementation brief](brief.md) and [project rules](AGENTS.md).
- [AI log for PA#2 and PA#3](AI-LOG.md): original PA#2 text preserved verbatim before ## PA#3. Original history is preserved at tag pa2-submitted-24120139.
- [Self-assessment](SELF_ASSESSMENT_REPORT.md) and [verification evidence](evidence/verification.json).
- [Attached contract checker](tools/contract-check-README.md), kept unmodified.

Use `c-linh` for the full story; creating a booking yields **GS-1024**. **GS-1023** is a pre-existing booking with 32 illustrated previews for direct gallery and 30-photo-limit testing. All artwork is original SVG illustration; the app has no third-party image/font/CDN requests.

The submission ZIP includes this folder's `.git` and `client/dist`, and excludes all `node_modules`. GitHub's Download ZIP omits `.git`, so use the prepared submission ZIP for Classroom.

Final verification: **35/35 contract examples, 28 endpoints, 72 route/role/width cases, 57 slow/error/empty cases, 64 API requests, 5 focused form tests, 13 rendered W3C documents (0 errors/0 warnings)**. Clean npm ci/build reproduces the same hashes. Student-requested self-assessment: **96/100**. Use **24120139_96.zip** from the latest release; the older 98-point ZIP is superseded. [Rubric audit and corrections](RUBRIC_AUDIT.md) records the actual findings, fixes and remaining verification limits.
