# GradStudio — PA#2 responsive prototype

## 1. Team

- Đỗ Phước Thiện — 24120139 (one-member team, unchanged from PA#1)

## 2. How to open it

Open `index.html` directly in a browser, then follow the main-flow link and form button to the other two pages. No server, installation, JavaScript or network connection is needed. Each page also opens directly from its own file. All CSS and SVG illustrations are local.

## 3. Screens

| File | GradStudio brief screen | User action and state visible on direct open | Where links/actions go |
|---|---|---|---|
| `index.html` | Screen 1 — Services and chat (customer) | Linh compares the three services, sees original illustration samples and a sample review, and asks whether the graduation package with make-up is available on 24/10 at 09:00. Studio replies that it will check. | The primary link **“Nhân viên studio: mở cuộc trò chuyện”** opens `advice.html` and explicitly signals the role change. Header links scroll to existing sections on this page. |
| `advice.html` | Screen 2 — Advice and clash handling (Admin) | Thảo sees the selected conversation, the full chat after Linh agrees, a complete Booking mới form, the 09:00 clash with Mai's 08:00–12:00 job, and the proposed 13:00 make-up / 14:00 shoot resources. The conversation is **Đã chốt lịch**. | The enabled **“Tạo booking và mở lịch của Linh”** form submits to `review.html`. “Xem câu hỏi ban đầu” returns to `index.html`. Header links scroll to existing sections. |
| `review.html` | Screen 3 — Review appointment and deposit (customer) | Linh sees week 19–25/10 with Saturday 24 marked, the crossed-out 09:00 request, the agreed 13:00 and 14:00 milestones, booking GS-1024 **Chờ cọc 30%**, and the 1.800.000đ / 540.000đ / 1.260.000đ breakdown. | “Xem lại cuộc tư vấn” returns to `advice.html`. The deposit button is disabled with a visible explanation because no payment page exists in PA#2. Header links scroll to existing sections. |

The three pages use one consistent example: Linh, Thảo, Mai, Tuấn, Phòng B, Saturday 24/10/2026, Premium graduation package (2 hours, 30 edited photos), booking GS-1024. Agreement in chat does not hold the slot. The booking stays **Chờ cọc 30%** until a successful deposit and a new resource check in the future product.

## 4. Design choices

- Service and sample images are original local SVG illustrations, not photographs of identifiable people. Files: `assets/yearbook.svg`, `assets/graduation.svg`, `assets/portrait.svg`. No third-party images or fonts are used.
- Screen 1 uses inline chat in the page flow, so it never covers other content. The studio hand-off is a clearly labelled link.
- Screen 2 uses a conversation card, a chat with the complete form below it, and a resource schedule with full names and times. The page itself scrolls; no nested scrolling area truncates the form or a booking label. The clash is described in words as well as color.
- Screen 3 puts the week view first, then the appointment timeline and payment summary. The crossed-out 09:00 request and waiting-deposit status are legible without relying on color alone.
- The most important element on each page is, respectively, the service decision and chat hand-off, the enabled booking creation action, and the 30% deposit amount with its waiting status.

## 5. Not wired yet

- “Gửi tin nhắn” is disabled on screens 1 and 2 with visible notes. The sample chat states are written in HTML.
- “Thanh toán cọc 30%” is disabled on screen 3 with a visible note. The page makes no claim of a completed payment or reserved slot.
- The `advice.html` form is a static navigation prototype: its prefilled values do not persist or create a backend record. `review.html` contains the same sample booking on direct open.
- Sign-in, automated resource locking, real payment gateway, reminders and photo delivery belong to later project milestones and are outside these three PA#2 pages.

## 6. CSS

Plain local CSS in `styles.css`; no framework or dependency. Spacing tokens `--s1` through `--s8` follow 4, 8, 12, 16, 24, 32, 48 and 64 px at a 16 px root. Mobile-first layout uses breakpoints at `48rem` (768 px) and `72rem` (1152 px). The main container uses a fluid width with a maximum width; cards and long text wrap. Standalone links and buttons are at least 44 px tall at 360 px. Representative text contrast ratios are recorded in `checks/contrast.txt`.
