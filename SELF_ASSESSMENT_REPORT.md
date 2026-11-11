# SELF_ASSESSMENT_REPORT — 96/100

Team: Đỗ Phước Thiện — 24120139 (one member)  
Assignment: PA#2 — Responsive prototype

| Official rubric criterion | Maximum | Self-mark | Evidence |
|---|---:|---:|---|
| 1. Three linked screens trace back to GradStudio | 20 | 20 | `index.html`, `advice.html`, `review.html` follow brief section 5 and the single example in section 3. `PROTOTYPE.md` maps each page to its screen and all navigation. `checks/flow-audit.txt` records the working link then form action with JavaScript off. The brief's Fix these items are addressed: clear clash reason, full labels, correct statuses and amounts, disabled unwired actions with notes, no photos of identifiable people. |
| 2. Responsive at 360, 768 and 1280 px | 25 | 25 | Nine full-page images in `screenshots/`. `checks/browser-audit.json` records `clientWidth` = set width, `scrollWidth` = set width, no right-edge protrusions, no missing destinations, and no active standalone target under 44 px at 360 px for every page. Long booking text wraps in the form and cards. |
| 3. Semantic, valid HTML | 20 | 20 | `checks/validator-index.txt`, `checks/validator-advice.txt`, `checks/validator-review.txt` each report 0 W3C Nu errors by file upload. `checks/browser-audit.json` records one `h1`, ordered headings, labelled fields (clicking each chat label focuses its input), loaded images with alt text, and no page errors. The HTML has semantic landmarks and uses links for navigation, a form submit for the next page, and disabled buttons for unwired actions. |
| 4. Design you can check | 10 | 10 | `styles.css` defines one eight-step spacing scale (`--s1`–`--s8`) and mobile-first media queries at 48rem and 72rem. Body text is 16 px, there is no `!important`, framework, CDN or external font. `checks/contrast.txt` records representative text/button ratios from 6.42:1 to 12.64:1. Each page has a clear primary purpose and call to action. |
| 5. The brief and rules file | 10 | 8 | `brief.md` records the student's actual messages and attached rubric/brief, then clearly labels the detailed working checklist extracted from those documents. `AGENTS.md` was committed first and records the stack, constraints and never list. The technical checklist was extracted by Codex from supplied files rather than typed as a separate pre-implementation student prompt, so I do not claim the top band. |
| 6. AI-LOG.md | 10 | 8 | `AI-LOG.md` has an entry for each page and the responsive/validation passes, with tool, request, Changed, Rejected and checks. The 360 px audit caught a 40 px brand link; W3C caught `aria-label` on a generic `div`; a label-focus check led to the input correction. Commits `3441f2e` and `a237197` contain the corrections, and the final checks are in `checks/`. The student requested a careful pass but did not send a separate bug-specific correction message, so I do not claim the top band. |
| 7. Commit history | 5 | 5 | `.git` begins with `06d2586` rules, then `353db21` Screen 1, `c939e08` Screen 2, `53bc599` Screen 3, `3441f2e` responsive/validation corrections and `a237197` label-focus correction. A final documentation commit adds the evidence and report. Messages identify the work. |
| **Total** | **100** | **96** | **Submission filename: `24120139_96.zip`.** |

## What I did not manage

Real chat sending, resource locking and payment need a backend and are outside this three-page static milestone; their controls are disabled with visible notes. Codex ran the detailed browser and validator checks in this package. The student reports having personally tested the prototype as well; a separate row-by-row manual record has not yet been added.
