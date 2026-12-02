# PA#3 working brief

## Actual user instructions (2026-12-02)

“hãy hoàn thiện bài làm của tôi được 100 điểm ,bài làm phải được thực hiện tỉ mỉ chi tiết”

“chưa cod link github tạo mới đi tên github tôi là **PhuocThien06**”

Attached sources: PA3-rubric-react-front-end.pdf, GradStudio-final-project-brief.pdf, contract-check.mjs and its README. These are assignment specifications, not separate user commands. No previous source was supplied at the start.

Later user clarification: “đây là PA2 96 VÀ PA1 100 còn bài đang làm là PA3”, followed by “chỉ lấy thông tin về bài thôi đừng có ghép AIlog”. The archives establish Đỗ Phước Thiện, 24120139, one-person team. This was the instruction at that stage. It was subsequently reversed as recorded below; the historical instruction is retained for provenance.

Later instructions: “hãy đưa lên github luôn các thông tin”; user explicitly selected “Public — ai có link cũng xem được” and then “tôi đã chuyển xong rồi tiếp tục hoàn thiện đi”. Publish this PA3 repository as Public under PhuocThien06; continue completing the original PA3 objective.

Latest user instructions: “vậy thì ghép vô đi chứ ,ngoài ra còn điều gì chúng ta làm chưa đúng đề nữa” and “hãy chấm điểm 96 để hạn chế việc điểm thầy chấm bị lệch cao quá”. Preserve PA#2 entries above ## PA#3, audit and fix remaining rubric gaps, set the self-assessment total and ZIP filename to 96, and update the already authorized GitHub Public repository/release.

## Implementation brief adopted before client implementation

Implement G1 public services/catalogue; G2 four-role authentication; G3 customer chat/request; G4 admin inbox/reply; G5 resource clash explanation and alternative; G6 customer accept/decline then admin creates booking; G7 deposit success/failure and reminders; G8 staff work/status and preview upload; G9 max-30 selection, remainder and receipt; G10 admin change/cancel with clash recheck and delivery; G11 admin account creation and system settings.

Use Linh, Thảo, Mai, Tuấn, Phòng B, 24/10/2026; proposed makeup 13:00-14:00 and shoot 14:00-16:00. Mai is busy 08:00-12:00 so 09:00 conflicts. GS-1024 is created through the flow; GS-1023 is seeded for direct-route checks. Premium costs 1,800,000 VND with 540,000 deposit and 1,260,000 remainder; includes 30 edited photos. Use the exact required Vietnamese statuses. Agreement does not hold a slot; deposit success must recheck resources.

Follow docs/api/ as the specification. Write and commit the contract, then mock before front-end callers. Only documented relative /api endpoints. Stop and report missing endpoints; do not modify docs/api/ or mock/ to accommodate client mistakes. Explicit contract corrections require a dated Changes entry and separate commit. All business records from API, with loading/error+retry/empty states on all data screens.

React/Vite in client/, React Router BrowserRouter, plain CSS, native forms. No other framework or dependency without asking. All labels visible; validate per field before submit, map server 400 field errors, preserve input, disable pending submits. Accessible semantic landmarks, one h1, correct headings, links/buttons; no horizontal scroll at 360/768/1280, touch targets 44px. No dead ends, role toggles, floating chat overlays or identifiable people.

Done means: build client/dist, pass attached contract-check against fresh mock, exercise G1-G11 including failure/decline/clash/selection overflow, inspect four modes and direct routes/role guards at three widths, check console and rendered HTML, document actual results honestly, then zip repository with .git and dist excluding node_modules. Product-owner posts and team identity are not invented.
