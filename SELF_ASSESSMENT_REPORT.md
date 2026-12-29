# PA#5 self-assessment — GradStudio

Student: **Đỗ Phước Thiện — 24120139** (one-person team). This score is a claim supported by the repository, not a prediction or guarantee of the lecturer's mark. Codex implemented and checked much of PA#5; human tests and their limits are attributed in `HARNESS.md` and `AI-LOG.md`.

| PA#5 criterion | Claimed | Evidence |
| --- | ---: | --- |
| Rules file and how it changed | 14/15 | `AGENTS.md`; `HARNESS.md` §4; `git log --follow -p -- AGENTS.md` shows changes in PA#2, #3, #4, #5, including the later payment/photo and JSX browser rules. |
| Gates that run and can fail | 22/25 | `HARNESS.md` §§2–3; `.github/workflows/ci.yml`; fresh-copy output in `checks/gates-final.txt`; real PA#5 red runs `51771396860`, `51771544051`, `51771725834`, then green `51772317587`; controlled dist-diff failure in `checks/gate-negative.txt`. `checks/ci-runs.png` and `checks/retrospective-runs.txt` show genuine **2026-12-29 retrospective** green runs of PA#2–PA#4 code, not Actions history from those milestone dates. |
| Self-review: what the harness caught | 24/25 | `HARNESS.md` §5 names check, fix commit and rule response for PA#2 mobile/W3C, PA#3 build/router, PA#4 payment/photo and PA#5 JSX runtime incidents. Browser correction `aac9494` was made after a green CI run, not misattributed to the student. |
| AI-LOG for whole project | 18/20 | One root `AI-LOG.md`, PA#2 preserved text/provenance, PA#3 and PA#4 entries retained, PA#5 entries appended; `git log --follow -p -- AI-LOG.md`. Entry 25 explicitly corrects a PA#2 attribution conflict without changing prior text. |
| Human gates | 9/10 | `HARNESS.md` §6; `AGENTS.md` never list; `server/.env.example`; student-supplied sandbox and clash screenshots recorded in AI-LOG 18–23. No live database reset, real customer mail, non-sandbox payment or `main` push is claimed. |
| Commit history of harness | 4/5 | PA#2–PA#4 rules/log commits and PA#5 separate gate, rules, dossier and log commits. `a3cac97` mixed a rules correction into a server scaffold; PA#5 CI began late, so this is not claimed as a perfect all-semester harness history. |
| **Total** | **91/100** | ZIP name: `24120139_91.zip`. |

## What we did not manage

GitHub Actions was added in PA#5. The repository now shows real Actions runs of PA#2–PA#4 **source**, but they were run retrospectively on 2026-12-29, so they cannot establish that CI was in place during those earlier milestones. The green PA#5 CI run at `f96492a` also missed a blank browser page, which a separate Chrome check caught and `aac9494` fixed. The browser check is now a project rule, not a remote CI job. Earlier PA#4 work has real assistant-authored commits and some mixed harness changes; its history was not rewritten to improve this score.
