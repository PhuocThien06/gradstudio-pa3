# PA#2 — input actually given to the assistant

Student: Đỗ Phước Thiện — 24120139. Team size: one. Assistant: Codex.

This file records the student's messages and the supplied materials in order. The technical checklist below is explicitly labelled as the assistant's extraction from those materials; it is not presented as a separate message the student typed before work began.

## Student messages, in order

1. “22h hôm nay tôi cần nộp hãy làm phần việc này hoàn thiện tốt nhất để đạt 100 điểm” (“I must submit by 22:00 today; complete this as well as possible for 100 points”). The student attached a screenshot of the Classroom PA#2 assignment and pasted the complete **PA#2 — Responsive prototype · rubric** text into the chat. The screenshot described the three GradStudio screens and submission; the pasted rubric supplied the detailed constraints and scoring bands.
2. When asked for the linked final project brief, the student answered “Tôi sẽ tải file brief lên”, and confirmed “Đúng, chỉ một mình tôi” about keeping the PA#1 team of one.
3. The student provided `GradStudio-final-project-brief.pdf`, then corrected its local location to `C:\Users\tdo60\Downloads\GradStudio-final-project-brief.pdf` after the first path was unavailable. The assistant read all seven pages, including section 3's example, section 5's three screens, and the **Fix these** list.
4. The student wrote “hoàn thiện tiếp” and later “làm cho chắc chắn đi lần này có nhiều quota rồi” (“continue completing it” and “make sure this time”). These messages prompted completion and the final verification pass.
5. After the first ZIP was prepared, the student asked what the assignment required and how AI use appeared in the submission. The student then wrote: “vì đề không cấm việc sử dụng AI hãy thay đổi các file AI log brief và self assessment rằng tôi đã giao việc chi tiết dùng nhiều prompt và cũng đã tự kiểm thử(tôi đã thực sự làm và đã làm xong)”. This is the student's report of personal verification and of giving multiple detailed instructions. The messages available in this chat are listed above; any additional prompts must be reproduced from their actual text before being added here.

## Requirements the assistant received in the attached rubric and project brief

The following is a working checklist **extracted from the documents the student supplied**. The documents, rather than a newly invented student prompt, were the source of these detailed constraints.

- Build three pages in main-flow order: `index.html` services and chat for the customer, `advice.html` advice and clash handling for Admin Thảo, and `review.html` appointment review and 30% deposit for customer Linh. The exact file names after `index.html` are our implementation choice.
- Preserve the brief's single story: Linh asks for graduation make-up at 09:00 on Saturday 24/10/2026. Mai is unavailable 08:00–12:00. Thảo proposes make-up 13:00–14:00 with Mai and shooting 14:00–16:00 with Tuấn in Phòng B; Linh agrees in chat. Booking GS-1024 is Gói Tốt nghiệp Premium, 2 hours and 30 edited photos, price 1.800.000đ, deposit 540.000đ, remaining 1.260.000đ.
- Show the required state on direct open: screen 1 contains Linh's question and studio's reply; screen 2 is after Linh agrees, with **Đã chốt lịch**, an enabled Tạo booking form, and a written reason for the 09:00 clash; screen 3 is **Chờ cọc 30%**. Agreement does not reserve resources; successful deposit plus recheck does.
- Avoid every **Fix these** issue: no unidentified real-person photos; no demo navigation controls; disabled with visible notes for actions with no next page; page scrolling keeps the entire chat and booking form readable; no clipped calendar labels; no floating chat over content; no promise of holding a slot before deposit; consistent conversation and booking statuses; no dead links; same names, times and prices on all screens.
- Use static HTML and local plain CSS as the chosen stack. Keep all content available with JavaScript turned off and no network. Navigate with relative `<a href>` links or a form `action` to an existing HTML file. Do not add a JavaScript framework, CDN dependency, external font, or unrelated package.
- Use a mobile-first spacing scale of 4, 8, 12, 16, 24, 32, 48 and 64 px; breakpoints at 768 and 1152 px. Avoid fixed widths, horizontal scrolling and hidden overflow. Test every page at 360, 768 and 1280 px; all standalone links and buttons should have at least 44 px height at 360 px, and long Vietnamese text must wrap.
- Use semantic landmarks, one `h1` per page, ordered headings, real buttons for actions and links for navigation, visible labels for inputs, and alt text for images. Validate all three pages with the W3C checker for **0 errors**; inspect browser semantics and content. Save nine full-page screenshots under `screenshots/` with JavaScript off and validator results under `checks/`.
- Add a repository rules file, `PROTOTYPE.md`, `AI-LOG.md`, and `SELF_ASSESSMENT_REPORT.md`. Make the first Git commit the rules file, then at least one commit per page and one responsive pass. Zip the repository folder itself including hidden `.git`, excluding `node_modules`, and name it `<StudentID>_<self-mark>.zip` for this one-person team.

The assistant chose the precise visual layout, colors, local SVG illustrations, and file names within the freedom allowed by the documents. `AGENTS.md` records the implementation rules. The checks and corrections made after the student asked for a careful final pass are recorded in `AI-LOG.md`.
