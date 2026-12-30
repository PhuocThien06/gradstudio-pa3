from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle,PageBreak
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.enums import TA_LEFT
import fitz
O=Path('pa6'); pdfmetrics.registerFont(TTFont('Arial','C:/Windows/Fonts/arial.ttf'));pdfmetrics.registerFont(TTFont('ArialB','C:/Windows/Fonts/arialbd.ttf'))
styles=getSampleStyleSheet();styles.add(ParagraphStyle(name='BodyVN',fontName='Arial',fontSize=10,leading=14,spaceAfter=7));styles.add(ParagraphStyle(name='TitleVN',fontName='ArialB',fontSize=19,leading=24,spaceAfter=15));styles.add(ParagraphStyle(name='HeadVN',fontName='ArialB',fontSize=13,leading=18,spaceAfter=9));styles.add(ParagraphStyle(name='CellVN',fontName='Arial',fontSize=9,leading=11.5))
def p(s,sty='BodyVN'):return Paragraph(s,styles[sty])
def table(rows,widths):
 t=Table([[p(str(x),'CellVN') for x in r] for r in rows],colWidths=widths,repeatRows=1,hAlign='LEFT');t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#dfeae6')),('VALIGN',(0,0),(-1,-1),'TOP'),('GRID',(0,0),(-1,-1),.35,colors.HexColor('#abb9b3')),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)]));return t
F=[('F1','Home and catalogue',3,'Catalogue công khai, gói, giá, dịch vụ thêm, ảnh mẫu và đánh giá.'),('F2','Sign-in and roles',6,'JWT, 4 vai trò, bảo vệ tuyến và quay lại sau đăng nhập.'),('F3','Ask the studio',5,'Yêu cầu loại chụp, ngày giờ, extras và chat qua API.'),('F4','Conversations',4,'Admin xem trạng thái hội thoại, mở và trả lời.'),('F5','Clash check',8,'Mai bận 08:00–12:00, đề xuất 13:00/14:00, kiểm tra phòng.'),('F6','Agreement and booking',7,'Chấp nhận/từ chối, khóa tạo booking trước đồng ý, tạo GS-1024.'),('F7','My bookings and deposit',7,'Cọc 540.000đ trên VNPay sandbox, lịch và nhắc hẹn.'),('F8','Staff jobs',5,'Công việc được phân, cập nhật hoàn thành và upload preview.'),('F9','Gallery and completion',6,'Giới hạn 30 ảnh, 70% là 1.260.000đ, nhận ảnh và reload.'),('F10','Manage bookings',6,'Admin đổi/hủy lịch có kiểm tra xung đột, lưu link file thật.'),('F11','Admins and settings',3,'Superadmin tạo Admin, sửa giờ mở cửa và thời gian nhắc.')]
W=[('W1.1','Brief: goal, constraints, done',4,2,'brief.md; yêu cầu người dùng hướng tới chất lượng. Ràng buộc kỹ thuật chi tiết do trợ lý đề xuất, không gán thành lời riêng của sinh viên.'),('W1.2','Commit before handoff',2,2,'b38579a: hợp đồng retry trước fabf97c và a656ce5. git diff fabf97c a656ce5.'),('W1.3','Check after change',4,4,'fabf97c test đỏ, a656ce5 sửa, 30 HTTP tests và CI hiện hành. HARNESS §5; AI-LOG 21/23.'),('W1.4','Changed or rejected code',4,4,'Sinh viên gửi lỗi gateway lần hai. a656ce5 bỏ reference cũ, fb21c75 bỏ link cũ. AI-LOG 21/22.'),('W1.5','Matching log',2,2,'AI-LOG 19,21–23: Changed/Rejected và commit cụ thể.'),('W2.1','Tests of demo commit',4,4,'Actions nhánh pa6, checks; HTTP 30 tests, build, browser 3 độ rộng. Mở lượt chạy tại commit demo.'),('W2.2','Red check and fix',4,4,'CI 52548633601 đỏ, 0c10a4e sửa runner, 52549240083 xanh. Browser probe bắt React is not defined.'),('W2.3','Prevent weakening tests',4,4,'AGENTS Never, git diff 78aae18 HEAD -- server/test tests docs/api mock; không thay assertion để qua bài. pa6/checks/test-diff.txt.'),('W3.1','Project-specific instructions',2,2,'AGENTS.md: React/Vite, Express/PostgreSQL, cổng API 3001, sandbox, server amount, quyền và các cổng kiểm tra.'),('W3.2','Instructions changed after incident',2,2,'c6631ec rồi 6c54f04: kiểm tra trình duyệt sau lỗi JSX.'),('W3.3','Rule prevented later mistake',2,2,'Quy tắc giữ ref và ghi đúng ngày tại e705c8e áp dụng ở audit/pa2–pa4-retrospective; AI-LOG 28 và ngày Actions thực tế.'),('W4.1','Concrete Changed / Rejected',2,2,'AI-LOG 21,26,29 với commit, kiểm tra đỏ và sửa.'),('W4.2','Human gate',2,2,'Sinh viên đăng ký merchant và cung cấp credentials ngoài Git; AGENTS Never; AI-LOG 13/27. Chỉ sandbox.'),('W4.3','Task not delegated',2,2,'AI-LOG 27 Tool: none: sinh viên thực hiện CAPTCHA/OTP và gửi ảnh màn hình kiểm tra PA4. Không nhận vơ các kiểm tra tự động.')]
story=[p('Self-assessment — PA#6 — 24120139','TitleVN'),p('Team total we claim: <b>98 / 100</b> (build 60 + workflow 38). Đây là tự đánh giá để trình bày và đối chiếu trực tiếp trong buổi demo.'),p('1. Who did what','HeadVN'),table([['Student ID','Full name','Share (%)','What this member did'],['24120139','Đỗ Phước Thiện','100','Thành viên duy nhất: cung cấp yêu cầu, rà soát đề, đăng ký sandbox, kiểm tra clash và lỗi checkout bằng ảnh gửi trong chat. Codex hỗ trợ phần lớn code và kiểm tra tự động, ghi rõ ở AI-LOG. Tỷ lệ là phần chia giữa thành viên sinh viên, không phải phần code tự viết.']],[60,100,55,290]),p('Total: 100. Sinh viên cần đọc và xác nhận báo cáo trước khi nộp; không tuyên bố mức vấn đáp trước buổi thi.'),p('2. The final build — 60','HeadVN'),table([['#','Feature','Max','Points','Evidence / demo']]+[[i,n,m,m,e] for i,n,m,e in F],[28,129,30,43,275]),p('Build total: 60 / 60. Demo phải chạy backend thật, tạo booking trong buổi và reload để chứng minh dữ liệu còn lưu. Video là bản dự phòng.'),PageBreak(),p('3. Our LLM workflow — 40','HeadVN'),p('The change we present: sửa retry VNPay sau lỗi sinh viên báo. Hợp đồng b38579a, test fabf97c, triển khai a656ce5, bỏ link cũ fb21c75. Điểm W1.1 giữ ở Partial vì không có brief kỹ thuật ban đầu do sinh viên tự viết đầy đủ.'),table([['#','What we show','Max','Points','Evidence']]+[[i,n,m,c,e] for i,n,m,c,e in W],[43,108,30,43,281]),p('Workflow total: 38 / 40. Team total: 60 + 38 = 98 / 100.'),p('4. What does not work yet','HeadVN'),p('Dự án dùng dữ liệu minh họa và tài khoản demo. Giao dịch chỉ qua VNPay sandbox. Ảnh bàn giao là bộ minh họa gốc của dự án để chứng minh link tải hoạt động, không phải ảnh khách hàng. Không có dịch vụ chỉnh sửa ảnh tự động. Chưa triển khai vận hành thương mại, sao lưu tự động hoặc giám sát production.'),p('Actions PA2–PA4 là các lần hồi cứu ngày 29/12/2026, không phải lịch sử CI đã chạy trong các mốc đó. Buổi demo/vấn đáp trực tiếp và xác nhận biểu mẫu Classroom còn do sinh viên thực hiện. Không có quyết định product owner miễn chức năng nào được viện dẫn.')]
def footer(c,d):c.setFont('Arial',8);c.drawString(36,24,'GradStudio  •  PA6  •  24120139');c.drawRightString(559,24,str(d.page))
SimpleDocTemplate(str(O/'SELF_ASSESSMENT_REPORT.pdf'),pagesize=(595,842),leftMargin=36,rightMargin=36,topMargin=35,bottomMargin=40).build(story,onFirstPage=footer,onLaterPages=footer)
# Exactly three PDF slides, as specified by the assignment.
c=canvas.Canvas(str(O/'24120139_slides.pdf'),pagesize=(960,540))
def base(title,num):
 c.setFillColor(colors.HexColor('#f4f3ed'));c.rect(0,0,960,540,fill=1,stroke=0);c.setFillColor(colors.HexColor('#173e3c'));c.setFont('ArialB',30);c.drawString(48,466,title);c.setFont('Arial',11);c.drawString(48,25,'Đỗ Phước Thiện  /  24120139  /  GradStudio');c.drawRightString(912,25,str(num))
def text(x,y,s,size=18):c.setFillColor(colors.HexColor('#173e3c'));c.setFont('Arial',size);c.drawString(x,y,s)
base('GradStudio: phạm vi bản demo',1)
text(48,417,'Một booking từ tư vấn đến nhận bộ ảnh hoàn thiện',22)
for y,s in [(357,'Khách hàng gửi yêu cầu và thống nhất lịch với Admin.'),(316,'Admin kiểm tra xung đột người, trang điểm và phòng.'),(275,'Cọc 30% giữ lịch. Staff tải preview. Khách chọn tối đa 30 ảnh.'),(234,'Thanh toán 70%, Admin gửi file, khách xác nhận nhận ảnh.')]:text(48,y,s)
text(48,156,'Quyết định phạm vi dựa vào đề và trả lời của giảng viên',18)
text(48,121,'R8: signed Return URL hợp lệ đủ dùng, không bắt buộc QUERYDR.',16)
text(48,90,'Không viện dẫn quyết định miễn/cắt chức năng từ product owner.',16)
c.showPage();base('Kiến trúc và nơi giữ các quy tắc',2)
boxes=[(48,315,245,90,'React + Vite','Bốn phiên đăng nhập riêng'),(357,315,245,90,'Express API :3001','JWT, quyền, booking, giá'),(666,315,245,90,'PostgreSQL','Dữ liệu lưu qua reload')]
for x,y,w,h,a,b in boxes:
 c.setStrokeColor(colors.HexColor('#7b9690'));c.rect(x,y,w,h,fill=0);text(x+14,y+55,a,20);text(x+14,y+25,b,14)
for a,b in [(293,357),(602,666)]:c.line(a,360,b,360);c.line(b-8,364,b,360);c.line(b-8,356,b,360)
text(48,251,'Customer: chat, booking, ảnh. Admin: tư vấn và quản lý booking.',17)
text(48,216,'Staff: công việc được phân. Superadmin: tài khoản và cấu hình.',17)
text(48,160,'VNPay sandbox: server ký URL và xác minh kết quả, số tiền, reference.',16)
text(48,125,'SMTP: nhắc hẹn. Upload: kiểm tra kích thước và bytes, lưu ngoài source.',16)
text(48,90,'API quyết định nghiệp vụ. Giao diện gửi /api và hiển thị kết quả.',16)
c.showPage();base('Giới hạn và cách kiểm chứng',3)
for y,s in [(405,'Dữ liệu và bộ ảnh là minh họa. Chỉ thanh toán sandbox.'),(359,'Link bàn giao tải được ZIP minh họa gốc của dự án.'),(313,'Chưa triển khai vận hành thương mại hoặc chỉnh sửa ảnh tự động.'),(244,'Kiểm tra: 30 HTTP tests, build, dist, Chrome tại 3 độ rộng.'),(198,'CI từng xanh khi React bị trắng. Cổng Chrome nay bắt lại lỗi đó.'),(152,'PA2–PA4 có CI hồi cứu đúng ngày, không sửa lịch sử cũ.'),(94,'Demo trên commit đã push, git status sạch. Đóng trợ lý khi vấn đáp.')]:text(48,y,s,17)
c.save()
for name in ['24120139_slides','SELF_ASSESSMENT_REPORT']:
 d=fitz.open(O/(name+'.pdf'))
 for i,page in enumerate(d):page.get_pixmap(matrix=fitz.Matrix(1,1)).save(O/'checks'/f'{name}-{i+1}.png')
 print(name,'pages',len(d))


