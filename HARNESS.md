# GradStudio harness dossier — PA#5

## 1. Team

| Member | ID | Work and evidence |
| --- | --- | --- |
| Đỗ Phước Thiện | 24120139 | One-person team. Supplied and reviewed the PA#2–PA#5 tasks; performed the PA#2 manual width/validator check as reported in the PA#2 log; registered the VNPay sandbox merchant and completed its human CAPTCHA/OTP steps; tested the PA#4 09:00/Mai clash and reported two real sandbox payment failures with screenshots. Codex implemented much of the code, tests and automated verification under the student's requests. The commits identify the actual author of each change. |

## 2. Gates

All commands run from the repository root. A red result is retained as evidence, not rewritten out of history. `npm ci` in CI is an installation step; it first failed at `333f45e` because the assistant's root workspace lockfile was invalid, and passed after `4973dee` separated the three locked packages. The red runs in this table were made in **PA#5**; there were no Actions runs on the earlier milestone branches when PA#5 began. Separate retrospective audits of old code were run on 2026-12-29 and are labelled below.

| Check | Tool | Command | Where | Added | Red evidence |
| --- | --- | --- | --- | --- | --- |
| Formatter | Prettier | `npm run format:check` | local, CI push/PR | `333f45e` | [CI run 51771544051](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/51771544051) at `4973dee`: 18 existing files failed; formatting commit `648d803` corrected the source. |
| Linter | ESLint, zero warnings | `npm run lint` | local, CI push/PR | `333f45e`; zero-warning policy `f96492a` | [CI run 51771725834](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/51771725834) at `648d803`: React effect/state and unused-variable findings; fixed at `f96492a`. |
| HTTP tests | Node test runner, isolated PostgreSQL | `npm run test:server` | local, CI push/PR | server test runner in PA#4; root command and CI in `333f45e` | PA#4 red test commit `b2f553e`: paid photo selection returned 200 instead of 409; fixed at `d1e3af2`. These red tests predate CI and are not described as Actions failures. |
| Client compilation | Vite | `npm run build:client` | local, CI push/PR | client build in PA#3; root command and CI in `333f45e` | PA#3 initial build caught a missing brace in delivery validation, fixed at `77d9648`; AI-LOG PA#3 entry 3 records the build failure. |
| Committed build matches source | Git diff after Vite | `git diff --exit-code -- client/dist` | local, CI push/PR | `333f45e` | See `checks/gate-negative.txt`: a deliberately changed `client/dist/index.html` in a disposable clone makes this gate exit 1; the file was restored. This is a controlled gate probe, not a historical product defect. |
| Built-browser runtime | Playwright Core + runner Chrome against Vite preview and isolated Express/PostgreSQL | `npm run test:browser` | local with `CHROME_PATH`, CI push/PR | `e272ac0`, preview working-directory fix `0c10a4e` | `checks/browser-gate-negative.txt`: the new gate against preserved broken build `f96492a` exits 1 with `React is not defined`; fixed build passes. [CI 52548633601](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/52548633601) first failed because the assistant started Vite from the repository root; [CI 52549240083](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/52549240083) passed after `0c10a4e` corrected its working directory. |

CI executes the same commands in `.github/workflows/ci.yml` on every push and pull request, using Node 22, a PostgreSQL 17 service and runner Chrome. There is no pre-commit hook. The installation, formatter and linter failures at `333f45e`, `4973dee`, `648d803` were genuine red remote runs followed by green `f96492a` ([run 51772317587](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/51772317587)). That green run was **insufficient**: a subsequent built-browser check caught a JSX runtime error, fixed at `aac9494`. The browser check is now an automated CI gate; its own setup failure and correction are recorded in the table. No test assertion, lint rule or CI exit behavior was weakened to make the runs green.

## 3. Fresh-copy setup and commands

```sh
git clone https://github.com/PhuocThien06/gradstudio-pa3.git gradstudio-check
cd gradstudio-check
git checkout final
npm ci --ignore-scripts
npm ci --ignore-scripts --prefix client
npm ci --ignore-scripts --prefix server
```

Use Node 22 and PostgreSQL 17. Create a **disposable** database and set `DATABASE_URL` from `server/.env.example` to it. For the HTTP and browser tests, set `JWT_SECRET` to a local long test value, `APP_NOW=2026-10-23T14:00:00+07:00`, an isolated `UPLOAD_DIR`, and fake `VNP_TMN_CODE`, `VNP_HASH_SECRET`, and `VNP_RETURN_URL=http://localhost:4173/payments/result`. Set `CHROME_PATH` to a local Chrome/Chromium executable for the browser gate; CI finds the runner's Chrome. Both test runners set up fixtures; do not point them at a live booking database. The CI workflow contains example **test-only** values. SMTP and production gateway credentials are not needed for these gates.

```sh
npm run format:check
npm run lint
npm run test:server
npm run build:client
git diff --exit-code -- client/dist
npm run test:browser
```

Commands and output from a fresh copy are in `checks/gates-final.txt`. Actions: [GradStudio workflow runs](https://github.com/PhuocThien06/gradstudio-pa3/actions). `checks/ci-runs.png` is an actual screenshot of the PA#5 red/green runs and the **retrospective** PA#2–PA#4 audits below. These old-code runs were created on 2026-12-29; they are not evidence that Actions ran during PA#2–PA#4.

### Retrospective audits of submitted code — 2026-12-29

The student requested these after the missing cross-milestone Actions history was explained. Each `audit/...` branch starts from the preserved milestone ref and adds only an audit workflow (and, for static PA#2, the audit script/locked Playwright dependency). The original PA#2 tag, PA#3 `main` and PA#4 `pa4` branch were not rewritten. The branch/workflow names explicitly say **retrospective**. They verify old code now; they do not create earlier CI history.

| Original code | Audit branch and command | Genuine Actions run |
| --- | --- | --- |
| PA#2 tag `pa2-submitted-24120139` (`9a86fe5`) | `audit/pa2-retrospective`: `npm ci --ignore-scripts`, `npm run audit` in Chrome with JavaScript disabled, 3 pages × 360/768/1280 px, overflow, one h1, images, links and 44 px navigation controls. | [Run 52545415611](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/52545415611), green at `8aab660`. Two earlier red attempts `a50723e` and `f336c7c` failed at downloading Chromium on the runner; the workflow then used its installed Chrome without dropping browser assertions. |
| PA#3 submitted `main` (`0f9535b`) | `audit/pa3-retrospective`: locked client install/build, committed-dist diff and 35 contract examples against a freshly started mock with strict values. | [Run 52545863592](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/52545863592), green at `9153bf5`. The first green run was `52545123948`; the new commit only gave the workflow a distinct filename so the Actions list displays its PA#3 name. |
| PA#4 submitted `pa4` (`159631c`) | `audit/pa4-retrospective`: locked client/server install, 30 HTTP tests on isolated PostgreSQL 17, client build and committed-dist diff. | [Run 52545883853](https://github.com/PhuocThien06/gradstudio-pa3/actions/runs/52545883853), green at `f6f857a`. The first green run was `52545143132`; the new commit only gave the workflow a distinct filename so the Actions list displays its PA#4 name. |

The workflow files are on their audit branches and can be inspected there; `checks/retrospective-runs.txt` gives the compact run/ref record. The PA#5 final-commit commands above remain the ones the marker should run; the retrospective commands are additional evidence for the older source, not replacements for those gates.

## 4. Rules-file timeline

`git log --follow -p -- AGENTS.md` is authoritative. Dates below are commit dates, not invented earlier decisions.

| Date | Commit | Representative change | Trigger |
| --- | --- | --- | --- |
| 2026-11-11, PA#2 | `06d2586` | Static three-page stack; 360/768/1280 px; standalone target at least 44 px; W3C validation. | PA#2 rubric and prototype brief, before pages were built. The 44 px rule later caught the 40 px brand link fixed at `3441f2e`. |
| 2026-12-02, PA#3 | `32a552f` | Replaced static rules with React/Vite, `docs/api/` authority, role guards and logout, loading/retry/empty states, no invented checks. | PA#3's API-backed G1–G11 brief and prior PA#2 process feedback. PA#3's stale return-target incident later confirmed the logout rule. |
| 2026-12-18, PA#4 | `e3a4858` | Added server rules: parameterized PostgreSQL queries, signed JWT/VNPay, sandbox secrets out of Git, red tests before fixes. | PA#4 rubric and the student's request to improve evidence after PA#3 feedback. |
| 2026-12-18, PA#4 | `a3cac97` | Replaced the proposed `bcryptjs` text with actual Node `crypto.scrypt`. | Server implementation used built-in scrypt; the rules had to describe the real stack. This was in a server scaffold commit, not a separate rules-only commit. |
| 2026-12-25, PA#5 | `d992996` | Condensed current stack and exact gate commands; added unique VNPay retry, paid photo finality and clash-notice lines; added human-action limits. | PA#4 student-reported gateway failures (AI-LOG 19, 21), paid-selection red test (AI-LOG 23), conflicting green clash notice (AI-LOG 18), and the PA#5 harness rubric. These are later codifications, not rules claimed to have existed before those incidents. |
| 2026-12-25, PA#5 | `c6631ec` | After React imports/JSX changes, open the built client at public, login and protected direct routes. | PA#5 browser found `React is not defined` even though formatter, lint, tests and Vite build were green; fixed at `aac9494`. |
| 2026-12-29, PA#5 | `e705c8e` | Keep submitted old refs intact; date and label retrospective audits truthfully. | The student's request for a current recheck of PA#2–PA#4 after learning no historic Actions runs existed. The red PA#2 audit setup attempts and final green run are recorded above. |
| 2026-12-29, PA#5 | `6c54f04` | Add `npm run test:browser` to the required CI gates and explain why build alone is insufficient. | The student's request to inspect carefully before delivery; `aac9494` repaired a React runtime failure that `f96492a`'s green source/build gates missed. A controlled rerun of the old built client now makes the browser gate fail with that exact error. |

## 5. Self-review: specific failures

| Milestone and assistant output | Check that caught it | Fix and rule response |
| --- | --- | --- |
| PA#2: brand links in `advice.html` and `review.html` measured 40 px at 360 px, and generic chat `div` elements used invalid `aria-label`. | Codex's automated 360 px browser audit and W3C Nu upload, recorded in the preserved PA#2 log. These were assistant-found, not student-reported defects. | `3441f2e` changed the CSS minimum height and chat semantics. The 44 px and semantic-markup rules already existed at `06d2586`; this showed the need to run them, so no duplicate rule was added. |
| PA#3: the first React delivery form had a missing closing brace. | Vite production build failed before the page could be shipped; AI-LOG PA#3 entry 3. | `77d9648` corrected `client/src/bookings.jsx`. The PA#3 rule at `32a552f` already required a final Vite build; no new rule was needed. This is an **automated** gate incident. |
| PA#3: a protected route return target survived sign-out and sent the next user to the prior route. | Codex browser `waitForURL` assertion in PA#3 AI-LOG entry 4, followed by direct-route checks. | `d680ee4` cleared shared session and replaced `/login`. `32a552f` already said clear token/user on logout; `d992996` now explicitly says clear the return target too. |
| PA#4: the student's gallery-to-balance checkout reached VNPay error 72; a subsequent retry reached an expired/processing page. The assistant first refreshed a URL while reusing its internal reference. | Student screenshots in AI-LOG 19/21; then red server tests `3e73227` and `fabf97c` showed stale merchant/reused reference. | `a656ce5` creates a new attempt with a random gateway reference and guards abandoned callbacks; `fb21c75` removed a remaining stale result-page link. `d992996` adds the new-attempt/no-stale-link rule. A successful later sandbox balance is separately recorded in AI-LOG 23. |
| PA#4: API allowed changing selected photos after full payment. | New automated HTTP test in `b2f553e` received 200 instead of 409. | `d1e3af2` blocks the write and makes the paid gallery read-only. `d992996` adds paid-selection finality. This was assistant-found during the student's request for substantive commit-history improvement (AI-LOG 23). |
| PA#5: while fixing lint, the assistant removed unused `React` imports from JSX files. Vite still used the classic JSX transform: the CI run at `f96492a` passed but the built page was blank with `React is not defined`. | A real Chrome direct-open check at `/` caught the page exception; the first 19-route check timed out waiting for `h1`. The new automated browser gate reproduced `React is not defined` against the old built artifact in a disposable checkout (`checks/browser-gate-negative.txt`). | `aac9494` set Vite's JSX runtime to `automatic` and rebuilt `client/dist`. Afterward Chrome passed 19 direct routes at each of 360/768/1280 px and the complete G1–G11 flow on an isolated server with synthetic signed payment callbacks. `c6631ec` first added a built-browser review rule; `e272ac0`/`0c10a4e` implemented its CI gate, and `6c54f04` made the gate mandatory in the rules. |

The older AI-LOG PA#2 text has a last sentence saying “found by student in process” for the mobile/W3C failures, while its detailed row explicitly says Codex found them. The detailed row and commit are the supported record; the PA#5 appended correction identifies that inconsistency without silently editing the prior submitted text.

## 6. Human gates

| Step | Who and record | Boundary |
| --- | --- | --- |
| Sandbox merchant registration, CAPTCHA/OTP and test checkout | Thiện performed these browser steps and provided screenshots; AI-LOG 13, 19, 21, 23 and retrospective `Tool: none` entry 27. The assistant used test-only database/merchant values for automated gates. | Human-only site challenges and payment test choices were not delegated or claimed as assistant checks. No real transfer is documented. |
| Diagnose the reported 09:00/Mai clash and gallery checkout | Thiện opened both screens and supplied screenshots; AI-LOG 18, 19, 21. Codex's later code diagnosis is separately attributed. | These manual observations were kept with the student because an assistant-only browser run did not establish what the student actually saw. |
| Database reset or migration of live data | No live reset was performed for PA#5. Codex used an isolated database for tests, as recorded in the PA#5 AI-LOG and `checks/gates-final.txt`. | `AGENTS.md` forbids a live reset without the student's decision. The test suite may reset **only** its disposable database. |
| `main` push, real customer email, non-sandbox payment | None performed by this PA#5 work. PA#5 commits are on `pa5`; `git log` shows their assistant authorship. | The `AGENTS.md` never list requires the student's explicit decision. Sandbox test credentials and local mail only; no live secret belongs in Git or the ZIP. |

The student's request authorized publication of project work to GitHub; PA#5 used a separate `pa5` branch. This table records what actually happened rather than attributing assistant-run gate checks to Thiện. `server/.env.example` lists names/placeholders without real values; `.gitignore` excludes `.env`, `marking.env`, and uploads.

## 7. Next project

I would set up the clean-install CI gate in the first commit. PA#5's first remote run found a root lockfile that worked nowhere in a fresh copy, and the next two runs exposed formatting and lint debt. Starting that gate before feature work would make each change smaller and make failures easier to attribute. I would keep the separate database and built-artifact check because the payment and preview flows depend on reproducible server state and on the client that is actually submitted.
