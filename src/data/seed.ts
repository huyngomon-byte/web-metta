import type { CapiEventLog, CapiMapping, CapiSettings } from '@/types/capi';
import type { ClassItem, ClassSession, ClassStudent, Course, Student } from '@/types/academic';
import type { CmsPage, MediaItem, PageSection, ProgramCms, SiteSettings } from '@/types/cms';
import type { Appointment, Lead, LeadActivity } from '@/types/crm';
import type { AdminUser } from '@/types/user';

const now = '2026-05-26T09:00:00+07:00';


const DEFAULT_PRIVACY_POLICY = `<h2>CHÍNH SÁCH BẢO MẬT</h2>
<p><em>Cập nhật lần cu�i: 03/06/2026</em></p>
<p>METTA Academy tôn trọng quyền riêng tư và cam kết bảo v�! thông tin cá nhân của phụ huynh, học viên và người dùng khi truy cập website <a href="https://www.metta.edu.vn/">https://www.metta.edu.vn/</a>.</p>
<p>Chính sách này giải thích cách METTA Academy thu thập, sử dụng, lưu trữ, bảo v�! và xử lý thông tin cá nhân khi người dùng truy cập website, �iền form �Ēng ký tư vấn, liên h�! hoặc sử dụng các d�9ch vụ liên quan.</p>

<h3>1. Đơn v�9 quản lý thông tin</h3>
<p>Website này �ược vận hành b�xi:</p>
<ul>
<li>[Tên công ty/Trung tâm]</li>
<li>Mã s� thuế: [MST]</li>
<li>Đ�9a ch�0: [Đ�9a ch�0 công ty/trung tâm]</li>
<li>Email liên h�!: [Email]</li>
<li>Hotline: [S� �i�!n thoại]</li>
</ul>
<p>Trong chính sách này, "METTA Academy", "chúng tôi" hoặc "bên vận hành" �ược hiỒu là �ơn v�9 quản lý và vận hành website nêu trên.</p>

<h3>2. Thông tin chúng tôi có thỒ thu thập</h3>
<p>Khi người dùng truy cập hoặc �iền thông tin trên website, chúng tôi có thỒ thu thập các nhóm thông tin sau:</p>
<p><strong>Thông tin do người dùng cung cấp trực tiếp, bao g�m:</strong></p>
<ul>
<li>Họ và tên phụ huynh hoặc người �Ēng ký;</li>
<li>S� �i�!n thoại;</li>
<li>Email;</li>
<li>Tên học viên;</li>
<li>Đ�" tu�"i/l�:p học của học viên;</li>
<li>Nhu cầu học tập, chương trình quan tâm;</li>
<li>N�"i dung cần tư vấn hoặc các thông tin khác do người dùng tự nguy�!n cung cấp.</li>
</ul>
<p><strong>Thông tin kỹ thuật khi truy cập website, bao g�m:</strong></p>
<ul>
<li>Đ�9a ch�0 IP;</li>
<li>Loại thiết b�9, trình duy�!t, h�! �iều hành;</li>
<li>Thời gian truy cập;</li>
<li>Trang �ã xem, hành vi tương tác trên website;</li>
<li>Cookies, pixel hoặc công ngh�! theo dõi tương tự.</li>
</ul>

<h3>3. Mục �ích sử dụng thông tin</h3>
<p>Thông tin cá nhân �ược thu thập nhằm các mục �ích sau:</p>
<ul>
<li>Liên h�! tư vấn chương trình học phù hợp;</li>
<li>Xác nhận nhu cầu học tập của phụ huynh/học viên;</li>
<li>Gửi thông tin về khóa học, l�9ch học, ưu �ãi hoặc sự ki�!n của METTA Academy;</li>
<li>ChĒm sóc khách hàng và h� trợ người dùng;</li>
<li>Quản lý dữ li�!u �Ēng ký, phân công tư vấn viên, theo dõi trạng thái liên h�!;</li>
<li>Cải thi�!n n�"i dung, giao di�!n và trải nghi�!m người dùng trên website;</li>
<li>Đo lường hi�!u quả quảng cáo, truyền thông và t�i ưu chiến d�9ch marketing;</li>
<li>Đáp ứng yêu cầu của cơ quan nhà nư�:c có thẩm quyền khi pháp luật yêu cầu.</li>
</ul>
<p>Chúng tôi không bán, trao ��"i hoặc chuyỒn nhượng thông tin cá nhân của người dùng cho bên thứ ba vì mục �ích thương mại ��"c lập nếu không có sự ��ng ý của người dùng, trừ trường hợp pháp luật có quy ��9nh khác.</p>

<h3>4. Thông tin của trẻ em/học viên</h3>
<p>Do METTA Academy hoạt ��"ng trong lĩnh vực giáo dục, website có thỒ thu thập m�"t s� thông tin liên quan �ến học viên là trẻ em như tên, ��" tu�"i, l�:p học, nhu cầu học tập.</p>
<p>Vi�!c cung cấp thông tin học viên trên website �ược hiỒu là do phụ huynh, người giám h�" hoặc người có quyền hợp pháp thực hi�!n �Ồ phục vụ mục �ích tư vấn, �Ēng ký học hoặc chĒm sóc học viên.</p>
<p>METTA Academy ch�0 sử dụng thông tin của học viên trong phạm vi cần thiết cho hoạt ��"ng tư vấn, �ào tạo, chĒm sóc và quản lý học tập. Chúng tôi không c� ý thu thập thông tin cá nhân của trẻ em nếu không có sự ��ng ý hoặc xác nhận từ phụ huynh/người giám h�".</p>

<h3>5. Cookies, pixel và công cụ phân tích</h3>
<p>Website có thỒ sử dụng cookies, pixel, thẻ theo dõi hoặc công cụ phân tích từ bên thứ ba như Google, Meta/Facebook hoặc các nền tảng quảng cáo khác �Ồ:</p>
<ul>
<li>Ghi nh�: lựa chọn của người dùng;</li>
<li>Phân tích lượng truy cập;</li>
<li>Đo lường hi�!u quả quảng cáo;</li>
<li>HiỒn th�9 n�"i dung hoặc quảng cáo phù hợp hơn;</li>
<li>Cải thi�!n trải nghi�!m người dùng trên website.</li>
</ul>
<p>Người dùng có thỒ chủ ��"ng tắt cookies trong phần cài �ặt trình duy�!t. Tuy nhiên, vi�!c tắt cookies có thỒ ảnh hư�xng �ến m�"t s� chức nĒng hoặc trải nghi�!m trên website.</p>

<h3>6. Chia sẻ thông tin v�:i bên thứ ba</h3>
<p>METTA Academy có thỒ chia sẻ thông tin cá nhân trong phạm vi cần thiết v�:i các bên sau:</p>
<ul>
<li>Nhân sự n�"i b�" phụ trách tư vấn, chĒm sóc khách hàng, �ào tạo hoặc quản lý l�:p học;</li>
<li>Đơn v�9 cung cấp hạ tầng website, lưu trữ dữ li�!u, CRM, email, SMS, t�"ng �ài hoặc công cụ quản lý khách hàng;</li>
<li>Đ�i tác quảng cáo, phân tích dữ li�!u hoặc �o lường hi�!u quả truyền thông;</li>
<li>Đơn v�9 thanh toán, kế toán hoặc pháp lý nếu phát sinh giao d�9ch;</li>
<li>Cơ quan nhà nư�:c có thẩm quyền theo quy ��9nh pháp luật.</li>
</ul>
<p>Các bên thứ ba khi tiếp cận dữ li�!u phải sử dụng thông tin �úng mục �ích �ược ch�0 ��9nh và có trách nhi�!m bảo mật thông tin theo thỏa thuận hoặc quy ��9nh pháp luật liên quan.</p>

<h3>7. Thời gian lưu trữ thông tin</h3>
<p>Thông tin cá nhân sẽ �ược lưu trữ trong thời gian cần thiết �Ồ phục vụ mục �ích �ã nêu tại Chính sách này, bao g�m tư vấn, chĒm sóc khách hàng, quản lý học viên, thực hi�!n nghĩa vụ pháp lý, giải quyết tranh chấp hoặc khi người dùng yêu cầu xóa dữ li�!u hợp l�!.</p>
<p>Khi thông tin không còn cần thiết hoặc khi người dùng yêu cầu xóa theo quy ��9nh, METTA Academy sẽ tiến hành xóa, ẩn danh hoặc hạn chế xử lý dữ li�!u, trừ trường hợp pháp luật yêu cầu phải tiếp tục lưu trữ.</p>

<h3>8. Bảo mật thông tin</h3>
<p>METTA Academy áp dụng các bi�!n pháp phù hợp nhằm bảo v�! thông tin cá nhân khỏi truy cập trái phép, mất mát, rò r�0, thay ��"i hoặc sử dụng sai mục �ích.</p>
<p>Các bi�!n pháp có thỒ bao g�m:</p>
<ul>
<li>Gi�:i hạn quyền truy cập dữ li�!u theo vai trò;</li>
<li>Sử dụng tài khoản quản tr�9 có phân quyền;</li>
<li>Lưu trữ dữ li�!u trên h�! th�ng có kiỒm soát;</li>
<li>Theo dõi, rà soát và xử lý sự c� bảo mật khi phát sinh;</li>
<li>Yêu cầu nhân sự, ��i tác liên quan tuân thủ nghĩa vụ bảo mật.</li>
</ul>
<p>Tuy nhiên, không có phương thức truyền tải hoặc lưu trữ dữ li�!u qua Internet nào an toàn tuy�!t ��i. Người dùng cần tự bảo v�! thông tin tài khoản, thiết b�9 và không chia sẻ thông tin nhạy cảm cho các ngu�n không �áng tin cậy.</p>

<h3>9. Quyền của người dùng ��i v�:i dữ li�!u cá nhân</h3>
<p>Người dùng có quyền:</p>
<ul>
<li>Yêu cầu �ược biết về vi�!c xử lý dữ li�!u cá nhân của mình;</li>
<li>Yêu cầu truy cập, ch�0nh sửa hoặc cập nhật thông tin cá nhân;</li>
<li>Rút lại sự ��ng ý cho m�"t hoặc nhiều mục �ích xử lý dữ li�!u;</li>
<li>Yêu cầu xóa hoặc hạn chế xử lý dữ li�!u trong phạm vi pháp luật cho phép;</li>
<li>Phản ánh, khiếu nại nếu cho rằng thông tin cá nhân b�9 sử dụng sai mục �ích.</li>
</ul>
<p>ĐỒ thực hi�!n các quyền trên, người dùng có thỒ liên h�! METTA Academy qua:</p>
<ul>
<li>Email: [Email liên h�!]</li>
<li>Hotline: [S� �i�!n thoại]</li>
</ul>
<p>Chúng tôi sẽ tiếp nhận và xử lý yêu cầu trong thời gian hợp lý theo quy ��9nh pháp luật và quy trình n�"i b�".</p>

<h3>10. Liên kết �ến website bên thứ ba</h3>
<p>Website có thỒ chứa liên kết �ến Facebook, Zalo, YouTube, TikTok, Google Maps hoặc các website/d�9ch vụ của bên thứ ba.</p>
<p>METTA Academy không ch�9u trách nhi�!m ��i v�:i n�"i dung, chính sách bảo mật hoặc cách thức xử lý dữ li�!u của các website/d�9ch vụ bên thứ ba. Người dùng nên �ọc kỹ chính sách riêng tư của các nền tảng �ó trư�:c khi cung cấp thông tin.</p>

<h3>11. Thay ��"i Chính sách bảo mật</h3>
<p>METTA Academy có thỒ cập nhật Chính sách bảo mật này theo từng thời �iỒm �Ồ phù hợp v�:i hoạt ��"ng thực tế, thay ��"i công ngh�! hoặc yêu cầu pháp luật.</p>
<p>Phiên bản m�:i nhất sẽ �ược �Ēng tải trên website. Vi�!c người dùng tiếp tục truy cập hoặc sử dụng website sau khi Chính sách �ược cập nhật �ược hiỒu là người dùng �ã �ọc và ��ng ý v�:i các thay ��"i �ó.</p>`;

const DEFAULT_TERMS_OF_USE = `<h2>ĐIỬU KHOẢN SỬ DỤNG</h2>
<p><em>Cập nhật lần cu�i: 03/06/2026</em></p>
<p>Chào mừng bạn �ến v�:i website <a href="https://www.metta.edu.vn/">https://www.metta.edu.vn/</a> của METTA Academy.</p>
<p>Khi truy cập, sử dụng website, �iền form �Ēng ký tư vấn hoặc tương tác v�:i các n�"i dung trên website, người dùng �ược hiỒu là �ã �ọc, hiỒu và ��ng ý tuân thủ các Điều khoản sử dụng dư�:i �ây.</p>

<h3>1. Phạm vi áp dụng</h3>
<p>Điều khoản này áp dụng cho toàn b�" người dùng truy cập website METTA Academy, bao g�m phụ huynh, học viên, khách hàng tiềm nĒng, ��i tác, nhân sự n�"i b�" hoặc bất kỳ cá nhân/t�" chức nào sử dụng website.</p>
<p>Nếu người dùng không ��ng ý v�:i bất kỳ n�"i dung nào trong Điều khoản này, vui lòng ngừng truy cập và sử dụng website.</p>

<h3>2. Mục �ích của website</h3>
<p>Website METTA Academy �ược xây dựng nhằm:</p>
<ul>
<li>Gi�:i thi�!u thông tin về METTA Academy;</li>
<li>Cung cấp thông tin về chương trình học, khóa học, phương pháp �ào tạo và hoạt ��"ng giáo dục;</li>
<li>Tiếp nhận �Ēng ký tư vấn từ phụ huynh/học viên;</li>
<li>H� trợ liên h�!, chĒm sóc khách hàng và quản lý thông tin �Ēng ký;</li>
<li>Cung cấp các n�"i dung truyền thông, học thuật hoặc thông tin liên quan �ến giáo dục.</li>
</ul>
<p>Thông tin trên website ch�0 mang tính gi�:i thi�!u, tham khảo và có thỒ �ược cập nhật theo từng thời �iỒm.</p>

<h3>3. ĐĒng ký tư vấn và cung cấp thông tin</h3>
<p>Khi �iền form �Ēng ký tư vấn, người dùng cam kết:</p>
<ul>
<li>Cung cấp thông tin trung thực, chính xác và hợp pháp;</li>
<li>Có quyền cung cấp thông tin của học viên nếu học viên là trẻ em hoặc người phụ thu�"c;</li>
<li>Không sử dụng thông tin của người khác �Ồ �Ēng ký nếu chưa �ược cho phép;</li>
<li>Ch�9u trách nhi�!m v�:i n�"i dung thông tin mình cung cấp.</li>
</ul>
<p>METTA Academy có quyền từ ch�i xử lý các thông tin �Ēng ký không �ầy �ủ, không chính xác, có dấu hi�!u giả mạo, spam hoặc vi phạm pháp luật.</p>

<h3>4. Liên h�! tư vấn và chĒm sóc khách hàng</h3>
<p>Sau khi người dùng gửi thông tin �Ēng ký, METTA Academy có thỒ liên h�! qua �i�!n thoại, email, Zalo, SMS hoặc các phương thức phù hợp khác �Ồ tư vấn chương trình học, xác nhận nhu cầu hoặc h� trợ thông tin liên quan.</p>
<p>Người dùng có thỒ từ ch�i nhận thông tin tư vấn/marketing bất kỳ lúc nào bằng cách thông báo trực tiếp v�:i nhân sự tư vấn hoặc liên h�! qua thông tin h� trợ của METTA Academy.</p>

<h3>5. Tài khoản quản tr�9 và h�! th�ng n�"i b�"</h3>
<p>Trong trường hợp website có khu vực �Ēng nhập dành cho nhân sự, giáo viên, quản lý hoặc người dùng �ược cấp quyền, người dùng tài khoản có trách nhi�!m:</p>
<ul>
<li>Bảo mật thông tin �Ēng nhập;</li>
<li>Không chia sẻ tài khoản cho người không có thẩm quyền;</li>
<li>Ch�0 sử dụng h�! th�ng �úng phạm vi công vi�!c �ược phân quyền;</li>
<li>Không tự ý sao chép, trích xuất, chuyỒn giao hoặc sử dụng dữ li�!u ngoài mục �ích �ược phép;</li>
<li>Thông báo ngay cho quản tr�9 viên khi phát hi�!n rò r�0 tài khoản hoặc truy cập bất thường.</li>
</ul>
<p>METTA Academy có quyền tạm khóa, thu h�i hoặc gi�:i hạn quyền truy cập nếu phát hi�!n tài khoản có dấu hi�!u vi phạm bảo mật, sử dụng sai mục �ích hoặc gây ảnh hư�xng �ến h�! th�ng.</p>

<h3>6. Quyền s�x hữu trí tu�!</h3>
<p>Toàn b�" n�"i dung trên website, bao g�m nhưng không gi�:i hạn �x tên thương hi�!u, logo, hình ảnh, bài viết, thiết kế giao di�!n, biỒu tượng, video, tài li�!u học tập, n�"i dung khóa học và b� cục website thu�"c quyền s�x hữu hoặc quyền sử dụng hợp pháp của METTA Academy.</p>
<p>Người dùng không �ược tự ý:</p>
<ul>
<li>Sao chép, ch�0nh sửa, phân ph�i hoặc �Ēng tải lại n�"i dung website;</li>
<li>Sử dụng hình ảnh, logo, tài li�!u hoặc n�"i dung của METTA Academy cho mục �ích thương mại;</li>
<li>Gỡ bỏ thông tin bản quyền hoặc dấu hi�!u nhận di�!n thương hi�!u;</li>
<li>Sử dụng n�"i dung website �Ồ gây nhầm lẫn về quan h�! hợp tác, �ại di�!n hoặc bảo trợ từ METTA Academy.</li>
</ul>
<p>Vi�!c trích dẫn n�"i dung ch�0 �ược thực hi�!n khi có sự ��ng ý của METTA Academy hoặc khi tuân thủ �úng quy ��9nh pháp luật về s�x hữu trí tu�!.</p>

<h3>7. Hành vi b�9 cấm</h3>
<p>Người dùng không �ược thực hi�!n các hành vi sau khi sử dụng website:</p>
<ul>
<li>Cung cấp thông tin giả mạo, sai sự thật hoặc mạo danh người khác;</li>
<li>Gửi spam, n�"i dung quảng cáo trái phép hoặc thông tin gây r�i;</li>
<li>Can thi�!p, tấn công, dò quét, khai thác l� h�"ng hoặc làm gián �oạn h�! th�ng;</li>
<li>Tải lên hoặc phát tán mã ��"c, virus, phần mềm gây hại;</li>
<li>Thu thập dữ li�!u người dùng, học viên, phụ huynh hoặc nhân sự khi chưa �ược phép;</li>
<li>Sử dụng website cho mục �ích lừa �ảo, vi phạm pháp luật hoặc xâm phạm quyền lợi của bên thứ ba;</li>
<li>ĐĒng tải, truyền gửi n�"i dung xúc phạm, �e dọa, phân bi�!t ��i xử, phản cảm hoặc trái thuần phong mỹ tục.</li>
</ul>
<p>METTA Academy có quyền chặn truy cập, xóa dữ li�!u, tạm ngưng tài khoản hoặc chuyỒn thông tin cho cơ quan có thẩm quyền nếu phát hi�!n hành vi vi phạm.</p>

<h3>8. Thông tin khóa học và kết quả học tập</h3>
<p>METTA Academy n� lực cung cấp thông tin chính xác về chương trình học, giáo viên, l�9ch học, học phí, ưu �ãi và n�"i dung �ào tạo. Tuy nhiên, các thông tin này có thỒ thay ��"i theo từng thời �iỒm tùy theo kế hoạch vận hành thực tế.</p>
<p>Kết quả học tập của học viên phụ thu�"c vào nhiều yếu t� như nĒng lực nền tảng, mức ��" tham gia, sự ��ng hành của phụ huynh, phương pháp học tập và quá trình rèn luy�!n cá nhân. Vì vậy, METTA Academy không cam kết tuy�!t ��i m�"t kết quả cụ thỒ nếu không �ược thỒ hi�!n rõ bằng vĒn bản chính thức.</p>

<h3>9. Học phí, ưu �ãi và thanh toán</h3>
<p>Nếu website có hiỒn th�9 học phí, chương trình ưu �ãi hoặc thông tin thanh toán, các n�"i dung này ch�0 có giá tr�9 tại thời �iỒm �ược công b� và có thỒ �ược �iều ch�0nh theo chính sách của METTA Academy.</p>
<p>Vi�!c �Ēng ký học, thanh toán, hoàn phí, bảo lưu hoặc chuyỒn l�:p sẽ �ược thực hi�!n theo chính sách riêng, thỏa thuận �Ēng ký học hoặc hợp ��ng/phiếu xác nhận giữa METTA Academy và phụ huynh/học viên.</p>
<p>Trong trường hợp có sự khác bi�!t giữa thông tin trên website và vĒn bản xác nhận chính thức, n�"i dung tại vĒn bản xác nhận chính thức sẽ �ược ưu tiên áp dụng.</p>

<h3>10. Gi�:i hạn trách nhi�!m</h3>
<p>METTA Academy c� gắng duy trì website hoạt ��"ng �"n ��9nh, chính xác và an toàn. Tuy nhiên, chúng tôi không cam kết website sẽ luôn không b�9 gián �oạn, không có l�i kỹ thuật hoặc không b�9 ảnh hư�xng b�xi các sự ki�!n ngoài khả nĒng kiỒm soát.</p>
<p>METTA Academy không ch�9u trách nhi�!m ��i v�:i:</p>
<ul>
<li>Thi�!t hại phát sinh do người dùng cung cấp thông tin sai;</li>
<li>Vi�!c người dùng tự ý sử dụng thông tin trên website không �úng mục �ích;</li>
<li>L�i kết n�i Internet, thiết b�9, trình duy�!t hoặc nền tảng bên thứ ba;</li>
<li>N�"i dung, chính sách hoặc hoạt ��"ng của website/d�9ch vụ bên thứ ba �ược liên kết từ website;</li>
<li>Các sự ki�!n bất khả kháng như thiên tai, sự c� kỹ thuật di�!n r�"ng, tấn công mạng, thay ��"i chính sách từ nền tảng thứ ba hoặc yêu cầu của cơ quan nhà nư�:c.</li>
</ul>

<h3>11. Bảo mật thông tin cá nhân</h3>
<p>Vi�!c thu thập, sử dụng và bảo v�! thông tin cá nhân của người dùng �ược thực hi�!n theo Chính sách bảo mật �ược công b� trên website.</p>
<p>Bằng vi�!c sử dụng website và cung cấp thông tin, người dùng xác nhận �ã �ọc, hiỒu và ��ng ý v�:i Chính sách bảo mật của METTA Academy.</p>

<h3>12. Tạm ngưng hoặc thay ��"i website</h3>
<p>METTA Academy có quyền cập nhật, thay ��"i, tạm ngưng hoặc chấm dứt m�"t phần/toàn b�" website, tính nĒng, n�"i dung hoặc d�9ch vụ trên website mà không cần thông báo trư�:c trong trường hợp cần thiết.</p>
<p>Chúng tôi có thỒ cập nhật giao di�!n, n�"i dung khóa học, biỒu mẫu �Ēng ký, h�! th�ng quản lý, chính sách vận hành hoặc các tài li�!u liên quan �Ồ phù hợp v�:i hoạt ��"ng thực tế.</p>

<h3>13. Giải quyết khiếu nại và tranh chấp</h3>
<p>Nếu có bất kỳ thắc mắc, phản ánh hoặc khiếu nại nào liên quan �ến vi�!c sử dụng website, người dùng vui lòng liên h�!:</p>
<ul>
<li>Email: [Email liên h�!]</li>
<li>Hotline: [S� �i�!n thoại]</li>
<li>Đ�9a ch�0: [Đ�9a ch�0 công ty/trung tâm]</li>
</ul>
<p>METTA Academy sẽ tiếp nhận và xử lý phản ánh trên tinh thần thi�!n chí, hợp tác và phù hợp v�:i quy ��9nh pháp luật Vi�!t Nam.</p>
<p>Trường hợp phát sinh tranh chấp không thỒ giải quyết thông qua thương lượng, tranh chấp sẽ �ược giải quyết tại cơ quan có thẩm quyền theo quy ��9nh của pháp luật Vi�!t Nam.</p>

<h3>14. Thay ��"i Điều khoản sử dụng</h3>
<p>METTA Academy có thỒ sửa ��"i, cập nhật Điều khoản sử dụng này theo từng thời �iỒm. Phiên bản m�:i nhất sẽ �ược �Ēng tải trên website.</p>
<p>Vi�!c người dùng tiếp tục truy cập hoặc sử dụng website sau khi Điều khoản �ược cập nhật �ược hiỒu là người dùng �ã ��ng ý v�:i các thay ��"i �ó.</p>`;

export const siteSettings: SiteSettings = {
  brandName: 'METTA Academy',
  logoUrl: '/brand/logo-tr%E1%BA%AFng.png?v=20260612-1555',
  faviconUrl: '/favicon.svg',
  seoTitle: 'METTA ACADEMY – Giỏi ngoại ngữ, giàu kỹ năng, lãnh đạo tương lai',
  seoDescription: 'Trung tâm Anh ngữ quốc tế METTA Academy – chương trình tiếng Anh hiện đại giúp trẻ phát triển ngôn ngữ, tư duy phản biện và sự tự tin.',
  primaryColor: '#003B7A',
  secondaryColor: '#1267AE',
  accentColor: '#F45A0A',
  fontFamily: 'Inter',
  hotline: '090 000 0000',
  email: 'hello@mettaacademy.vn',
  address: 'METTA Academy Campus',
  mapUrl: 'https://www.google.com/maps/place/Metta+Academy/@20.9664565,105.7732044,17z/data=!4m14!1m7!3m6!1s0x3134538655bb7f0f:0xdc927bc6493c2501!2sMetta+Academy!8m2!3d20.9664515!4d105.7757793!16s%2Fg%2F11z810c9f8!3m5!1s0x3134538655bb7f0f:0xdc927bc6493c2501!8m2!3d20.9664515!4d105.7757793!16s%2Fg%2F11z810c9f8?entry=ttu&g_ep=EgoyMDI2MDYxMy4wIKXMDSoASAFQAw%3D%3D',
  socials: {
    facebook: 'https://www.facebook.com/anhngumetta',
    messenger: 'https://www.facebook.com/messages/t/anhngumetta',
    tiktok: 'https://tiktok.com',
    youtube: 'https://youtube.com',
  },
  footerText: 'Learn with Mind. Lead with Heart.',
  headerLinks: [
    { label: 'Gi�:i thi�!u', href: '/#about' },
    {
      label: 'Chương trình học', href: '/#programs',
      children: [
        { label: 'METTA Kiddies', href: '/programs/metta-kiddies' },
        { label: 'METTA on Phonics', href: '/programs/metta-on-phonics' },
        { label: 'METTA Young Learner', href: '/programs/metta-young-learner' },
        { label: 'IELTS Junior', href: '/programs/ielts-junior' },
      ],
    },
    { label: 'Đ�"i ngũ giáo viên', href: '/#teachers' },
    { label: 'Tin tức', href: '/tin-tuc' },
    { label: 'Liên h�!', href: '/#lead-form' },
  ],
  headerCtaText: 'ĐĒng ký tư vấn',
  headerCtaLink: '/#lead-form',
  programs: [
    {
      slug: 'metta-kiddies',
      title: 'METTA Kiddies',
      eyebrow: 'Tiếng Anh mầm non thế h�! m�:i',
      ageRange: '3-6 tu�"i',
      duration: '75 phút/bu�"i',
      courseName: 'Mẫu giáo',
      image: '/brand/workshop-kids.jpg',
      summary: 'Khơi m�x tiềm nĒng vàng và ��9nh hình tư duy ngôn ngữ tự nhiên cho trẻ mầm non.',
      description: 'METTA Kiddies tạo môi trường học không áp lực, nơi trẻ �ược s�ng trong tiếng Anh qua trò chơi, hoạt ��"ng tương tác, câu chuy�!n, âm nhạc và trải nghi�!m �a giác quan.',
      highlights: [
        'Thẩm thấu ngôn ngữ tự nhiên trong giai �oạn vàng 3-6 tu�"i',
        'Triết lý giáo dục khai phóng, ưu tiên well-being và sự tự tin của trẻ',
        'Học li�!u mầm non hi�!n �ại, tích hợp kỹ nĒng s�ng và cảm xúc',
        'Smart classroom, video stories và creative zone tĒng hứng thú học tập',
      ],
      methodology: ['Học qua chơi', 'Active Learning', 'CLIL', 'Đa giác quan', 'Well-being'],
      outcomes: [
        'Hình thành ngữ �i�!u và phản xạ tiếng Anh tự nhiên',
        'TĒng sự tự tin khi nghe, nói và tham gia hoạt ��"ng nhóm',
        'Phát triỒn trí thông minh �a dạng, kỹ nĒng xã h�"i và tự �iều ch�0nh',
        'Có nền tảng sẵn sàng bư�:c vào tiếng Anh tiỒu học',
      ],
      roadmap: [
        'Làm quen âm thanh, nh�9p �i�!u và từ vựng qua bài hát, hình ảnh',
        'Tương tác bằng câu ngắn, phản h�i qua trò chơi và vận ��"ng',
        'KỒ chuy�!n, �óng vai, hoạt ��"ng sáng tạo theo chủ �ề',
        'T�"ng kết nĒng lực nghe nói và tư vấn l�" trình tiếp theo',
      ],
    } as ProgramCms,
    {
      slug: 'metta-young-learners',
      title: 'METTA Young Learners',
      eyebrow: 'Tiếng Anh thiếu nhi qu�c tế',
      ageRange: '7-12 tu�"i',
      duration: '90 phút x 2 bu�"i/tuần',
      courseName: 'Thiếu Nhi',
      image: '/brand/brand-banner.jpg',
      summary: 'Kh�xi �ầu vững chắc cho hành trình công dân toàn cầu v�:i l�" trình Cambridge rõ ràng.',
      description: 'METTA Young Learners �ược thiết kế theo CEFR, dùng học li�!u từ các nhà xuất bản uy tín như Oxford và Cambridge, giúp học sinh phát triỒn ��ng �ều nghe, nói, �ọc, viết.',
      highlights: [
        'L�" trình theo Cambridge YLE, hư�:ng �ến Starters, Movers, Flyers, KET và PET',
        'Oxford Discover v�:i phương pháp Inquiry-based Learning',
        'Tích hợp CLIL, activity-based learning và student-centered approach',
        'Phát triỒn future skills: thuyết trình, làm vi�!c nhóm, tư duy sáng tạo',
      ],
      methodology: ['Inquiry-based', 'CLIL', 'Project-based', 'Student-centered', 'Visual approach'],
      outcomes: [
        'Xây nền tiếng Anh học thuật và giao tiếp cho bậc tiỒu học',
        'Phát triỒn nĒng lực nghe, nói, �ọc, viết theo chuẩn qu�c tế',
        'Biết �ặt câu hỏi, khám phá và trình bày ý tư�xng bằng tiếng Anh',
        'Sẵn sàng cho các m�c chứng ch�0 Cambridge phù hợp ��" tu�"i',
      ],
      roadmap: [
        'Level 1: Oxford Discover 1, Cambridge Starters Practice, mục tiêu Pre A1',
        'Level 2: Oxford Discover 2, Cambridge Movers Practice, mục tiêu A1',
        'Level 3: Oxford Discover 3, Cambridge Flyers Practice, mục tiêu A2',
        'Level 4-5: Oxford Discover 4-5, KET/PET Practice, mục tiêu A2-B1',
      ],
    } as ProgramCms,
    {
      slug: 'metta-on-phonics',
      title: 'METTA on Phonics',
      eyebrow: 'Đánh vần chuẩn bản xứ',
      ageRange: '4-10 tu�"i',
      duration: '75 phút/bu�"i',
      courseName: 'Phonics',
      image: '/brand/workshop-pattern.jpg',
      summary: 'Làm chủ nền tảng �ọc viết tiếng Anh thông qua quy tắc âm, chữ và �ánh vần như trẻ bản xứ.',
      description: 'METTA on Phonics sử dụng Oxford Phonics World 1-5, giúp trẻ kết n�i âm thanh v�:i chữ cái, �ọc từ m�:i ��"c lập và viết chính tả tự tin hơn.',
      highlights: [
        'Giáo trình Oxford Phonics World 1-5',
        'Học thông qua chơi v�:i bài hát, câu ��, hoạt hình và nhân vật sinh ��"ng',
        'Dạy trẻ tư duy về m�i liên h�! giữa âm thanh và ký tự',
        'Trang b�9 quy tắc giải mã �Ồ trẻ tự �ọc từ m�:i, không học vẹt mặt chữ',
      ],
      methodology: ['Phonics Friends', 'Blending', 'Segmenting', 'Songs & chants', 'Decoding rules'],
      outcomes: [
        'Nhận di�!n âm, ghép âm và tách âm chính xác hơn',
        'Đọc từ m�:i tự tin nhờ hiỒu quy tắc phát âm',
        'Viết chính tả t�t hơn qua liên kết âm và chữ',
        'Có nền tảng �ọc viết vững chắc trư�:c và trong bậc tiỒu học',
      ],
      roadmap: [
        'Level 1: Letter sounds và short vowels',
        'Level 2: Consonant blends và short vowel words',
        'Level 3: Long vowels và vowel combinations',
        'Level 4-5: Advanced phonics, reading fluency và spelling confidence',
      ],
    } as ProgramCms,
  ] as ProgramCms[],
  footerColumns: [
    {
      title: 'Khám phá',
      links: [
        { label: 'Về chúng tôi', href: '#about' },
        { label: 'Chương trình học', href: '#programs' },
        { label: 'Phương pháp', href: '#method' },
        { label: 'Tin tức', href: '#news' },
      ],
    },
    {
      title: 'Thông tin',
      links: [
        { label: 'Chính sách bảo mật', href: '/chinh-sach-bao-mat' },
        { label: 'Điều khoản sử dụng', href: '/dieu-khoan-su-dung' },
        { label: 'Câu hỏi thường gặp', href: '#' },
        { label: 'Hợp tác', href: '#' },
      ],
    },
  ],
  facilities: {
    visible: true,
    eyebrow: 'Không gian học tập',
    title: 'Cơ s�x vật chất tại METTA Academy',
    description: 'Không gian học tập hi�!n �ại, ch�0n chu và truyền cảm hứng, giúp học viên thoải mái phát triỒn m�i ngày.',
    images: [
      { src: '/images/facilities/facility-1.jpg', alt: 'Phòng học hi�!n �ại tại METTA Academy', title: '' },
      { src: '/images/facilities/facility-2.jpg', alt: 'Toà nhà METTA Academy', title: '' },
      { src: '/images/facilities/facility-3.jpg', alt: 'Khu vực l�& tân METTA Academy', title: '' },
    ],
  },
  legalPages: [
    { slug: 'chinh-sach-bao-mat', title: 'Chính sách bảo mật', content: DEFAULT_PRIVACY_POLICY, visible: true, updatedAt: now },
    { slug: 'dieu-khoan-su-dung', title: 'Điều khoản sử dụng', content: DEFAULT_TERMS_OF_USE, visible: true, updatedAt: now },
  ],
  updatedAt: now
};

export const pages: CmsPage[] = [
  { id: 'page-home', title: 'Homepage', slug: 'homepage', metaTitle: 'METTA Academy', metaDescription: 'Trung tâm tiếng Anh trẻ em.', status: 'published', createdAt: now, updatedAt: now },
  { id: 'page-phonics', title: 'Landing Page Phonics', slug: 'landing-page-phonics', metaTitle: 'Phonics METTA', metaDescription: 'Chương trình phát âm và ghép âm.', status: 'published', createdAt: now, updatedAt: now },
  { id: 'page-ebook', title: 'Landing Page Ebook', slug: 'landing-page-ebook', metaTitle: 'Ebook học tiếng Anh', metaDescription: 'Tải ebook mi�&n phí.', status: 'draft', createdAt: now, updatedAt: now }
  ,
  { id: 'page-metta-plus', title: 'METTA Summer 2026', slug: 'metta-summer', metaTitle: 'METTA Summer 2026 | Landing Page METTA Academy', metaDescription: 'Landing page dang ky METTA Summer 2026 cho tre 4-11 tuoi voi My thuat, Co vua, Thanh nhac, Nhay va Mua.', status: 'published', createdAt: now, updatedAt: now },
  { id: 'page-global-citizen-club', title: 'Global Citizen Club', slug: 'clb-tieng-anh', metaTitle: 'Global Citizen Club | METTA Academy', metaDescription: 'Global Citizen Club tại METTA: CLB tiếng Anh dự án với 100% giáo viên nước ngoài, 8 buổi, 1.5h/buổi, showcase cuối khóa.', status: 'published', createdAt: now, updatedAt: now }
];

export const sections: PageSection[] = [
  /* ���� Homepage ���� */
  {
    id: 'sec-1', pageId: 'page-home', type: 'Hero', order: 1, visible: true, createdAt: now, updatedAt: now,
    title: 'Learn with Mind.\nLead with Heart.',
    subtitle: 'Giỏi ngoại ngữ, giàu kỹ năng, lãnh đạo tương lai',
    description: 'Hành trình tiếng Anh toàn diện cho trẻ 3–15 tuổi.\n100% Giáo viên nước ngoài có chứng chỉ quốc tế (TESOL/CELTA)\nLớp học nhỏ 10–12 học viên và lộ trình cá nhân hóa theo từng độ tuổi.',
    imageUrl: '/brand/hero-classroom.png',
    buttonText: 'Đăng ký tư vấn miễn phí',
    buttonLink: '#lead-form',
    button2Text: 'Xem chương trình học',
    button2Link: '#programs',
  },
  {
    id: 'sec-2', pageId: 'page-home', type: 'Stats', order: 2, visible: false, createdAt: now, updatedAt: now,
    title: 'METTA Academy trong những con s�',
    extraData: JSON.stringify([
      { number: '5.000+', label: 'Học viên t�t nghi�!p' },
      { number: '50+', label: 'Giáo viên chuyên môn' },
      { number: '10+', label: 'NĒm kinh nghi�!m' },
      { number: '95%', label: 'Phụ huynh hài lòng' },
    ]),
  },
  {
    id: 'sec-3', pageId: 'page-home', type: 'Courses', order: 3, visible: true, anchorId: 'programs', createdAt: now, updatedAt: now,
    title: 'Chương trình �ào tạo',
    subtitle: 'L�" trình cá nhân hóa cho từng ��" tu�"i',
    description: 'Ba chương trình trọng tâm thiết kế theo chuẩn Cambridge & Oxford, phù hợp từng giai �oạn phát triỒn của trẻ.',
  },
  {
    id: 'sec-4', pageId: 'page-home', type: 'Benefits', order: 4, visible: true, anchorId: 'about', createdAt: now, updatedAt: now,
    title: 'Tại sao ba mẹ chọn METTA Academy?',
    subtitle: 'Hơn 10 nĒm kiến tạo tương lai thế h�! trẻ',
    description: 'Chúng tôi không ch�0 dạy tiếng Anh � chúng tôi xây dựng nền tảng tư duy, sự tự tin và kỹ nĒng lãnh �ạo cho thế h�! kế thừa.',
    extraData: JSON.stringify([
      { icon: 'school', color: 'text-cta-orange', title: 'Giáo trình chuẩn qu�c tế', desc: 'Chương trình Oxford & Cambridge, �ược thiết kế theo CEFR, tích hợp học li�!u từ National Geographic Learning.' },
      { icon: 'groups', color: 'text-accent-cyan', title: 'Giáo viên bản ngữ & CELTA/TESOL', desc: '100% giáo viên có chứng ch�0 qu�c tế, tận tâm và có kinh nghi�!m dạy trẻ em �x nhiều qu�c gia.' },
      { icon: 'rocket_launch', color: 'text-cta-orange', title: 'L�:p học sĩ s� nhỏ', desc: 'T�i �a 12�15 học viên/l�:p �Ồ giáo viên có thỒ chú ý và cá nhân hóa từng học sinh.' },
      { icon: 'psychology', color: 'text-accent-cyan', title: 'Phương pháp tư duy phản bi�!n', desc: 'Học sinh �ược khuyến khích �ặt câu hỏi, phân tích và thuyết trình ý kiến bằng tiếng Anh.' },
      { icon: 'dashboard', color: 'text-cta-orange', title: 'Cơ s�x hi�!n �ại 5 sao', desc: 'Smart classroom, phòng lab STEM, thư vi�!n học li�!u và không gian học sáng tạo tiêu chuẩn qu�c tế.' },
      { icon: 'monitoring', color: 'text-accent-cyan', title: 'Báo cáo tiến ��" ��9nh kỳ', desc: 'H�! th�ng theo dõi học tập thông minh, phụ huynh nhận báo cáo và phản h�i sau m�i tháng học.' },
    ]),
  },
  {
    id: 'sec-5', pageId: 'page-home', type: 'Testimonials', order: 5, visible: true, createdAt: now, updatedAt: now,
    title: 'Phụ huynh & học viên nói gì về METTA?',
    subtitle: 'Hơn 5.000 gia �ình �ã tin tư�xng lựa chọn',
    extraData: JSON.stringify([
      { name: 'Ch�9 Nguy�&n Thanh Hà', role: 'Phụ huynh bé Bảo An � L�:p Kiddies', quote: 'Sau 6 tháng học tại METTA, con tôi �ã tự tin giao tiếp v�:i người nư�:c ngoài. Phương pháp giảng dạy rất phù hợp v�:i ��" tu�"i của con và giáo viên cực kỳ tận tâm.', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&q=80&auto=format&fit=crop' },
      { name: 'Anh Trần VĒn Minh', role: 'Phụ huynh bé Gia Bảo � L�:p Young Learners', quote: 'METTA không ch�0 dạy tiếng Anh mà còn giúp con học �ược kỹ nĒng tư duy và thuyết trình. Con tiến b�" rõ r�!t ch�0 sau 3 tháng, ngữ pháp và phát âm �ều t�t hơn hẳn.', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80&auto=format&fit=crop' },
      { name: 'Ch�9 Lê Thu Hương', role: 'Phụ huynh bé Khánh Vy � L�:p Phonics', quote: 'Con tôi từ không biết gì về phonics, giờ �ã tự �ọc �ược sách tiếng Anh! Giáo viên METTA dạy rất kiên nhẫn và có phương pháp riêng giúp trẻ tiếp thu nhanh.', avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=80&q=80&auto=format&fit=crop' },
    ]),
  },
  {
    id: 'sec-6', pageId: 'page-home', type: 'Teachers', order: 6, visible: false, anchorId: 'teachers', createdAt: now, updatedAt: now,
    title: 'Đ�"i ngũ giáo viên xuất sắc',
    subtitle: '100% giáo viên bản ngữ & chuyên gia TESOL/CELTA',
    description: 'M�i giáo viên tại METTA �ều �ược tuyỒn chọn kỹ lưỡng về chuyên môn, kinh nghi�!m và khả nĒng truyền cảm hứng cho trẻ em.',
    extraData: JSON.stringify([]),
  },
  {
    id: 'sec-7', pageId: 'page-home', type: 'News', order: 7, visible: true, createdAt: now, updatedAt: now,
    title: 'Tin tức & Sự ki�!n',
    subtitle: 'Cập nhật m�:i nhất từ METTA Academy',
    extraData: JSON.stringify([
      { title: 'Khai giảng l�:p IELTS Foundation tháng 6/2026', date: '01/06/2026', category: 'Tin tức', image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&q=80&auto=format&fit=crop', excerpt: 'METTA Academy chính thức m�x �Ēng ký l�:p IELTS Foundation dành cho học sinh THCS và THPT, khai giảng ngày 01/06/2026.' },
      { title: 'Workshop tiếng Anh hè 2026 � Trải nghi�!m thú v�9 cho bé', date: '20/05/2026', category: 'Sự ki�!n', image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&q=80&auto=format&fit=crop', excerpt: 'Chương trình hè �ặc bi�!t v�:i các hoạt ��"ng sáng tạo, STEM và English Camp dành cho trẻ 6�15 tu�"i trong hè 2026.' },
      { title: 'METTA tham dự H�"i thảo Giáo dục Qu�c tế SEAMEO 2026', date: '10/05/2026', category: 'Thành tích', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80&auto=format&fit=crop', excerpt: 'Đại di�!n METTA Academy trình bày tham luận về ứng dụng AI trong giáo dục ngôn ngữ tại h�"i thảo SEAMEO 2026.' },
    ]),
  },
  {
    id: 'sec-facilities', pageId: 'page-home', type: 'Facilities', order: 8, visible: true, anchorId: 'facilities', createdAt: now, updatedAt: now,
    title: 'Cơ s�x vật chất tại METTA Academy',
    subtitle: 'Không gian học tập',
    description: 'Không gian học tập hi�!n �ại, ch�0n chu và truyền cảm hứng, giúp học viên thoải mái phát triỒn m�i ngày.',
    extraData: JSON.stringify([
      { src: '/images/facilities/facility-1.jpg', alt: 'Phòng học hi�!n �ại tại METTA Academy', title: '' },
      { src: '/images/facilities/facility-2.jpg', alt: 'Toà nhà METTA Academy', title: '' },
      { src: '/images/facilities/facility-3.jpg', alt: 'Khu vực l�& tân METTA Academy', title: '' },
    ]),
  },
  {
    id: 'sec-9', pageId: 'page-home', type: 'Lead Form', order: 9, visible: true, createdAt: now, updatedAt: now,
    title: 'ĐĒng ký tư vấn mi�&n phí',
    formId: 'consultation-form',
  },
  {
    id: 'sec-8', pageId: 'page-home', type: 'CTA', order: 10, visible: false, createdAt: now, updatedAt: now,
    title: 'Sẵn sàng �Ồ con tỏa sáng cùng METTA Academy?',
    subtitle: 'ĐĒng ký ngay �Ồ nhận bài kiỒm tra nĒng lực MI�N PHÍ và l�" trình học tập chuyên bi�!t cho bé.',
    buttonText: 'Đ�NG KÝ TƯ VẤN NGAY',
    buttonLink: '#lead-form',
    button2Text: 'HOTLINE: 1900 1234',
    button2Link: 'tel:19001234',
  },
  /* ���� Phonics landing page ���� */
  { id: 'sec-p1', pageId: 'page-phonics', type: 'Hero', title: 'Phonics tại METTA', subtitle: 'Nền tảng phát âm chuẩn bản xứ', description: 'Giúp học sinh nhận di�!n âm, ghép âm, �ọc và phát âm tiếng Anh tự tin như người bản ngữ.', imageUrl: '/brand/hero-classroom.png', buttonText: 'ĐĒng ký học thử', buttonLink: '#lead-form', order: 1, visible: true, createdAt: now, updatedAt: now },
  { id: 'sec-p2', pageId: 'page-phonics', type: 'Lead Form', title: 'Nhận tư vấn khóa Phonics', formId: 'phonics-form', order: 2, visible: true, createdAt: now, updatedAt: now },
  {
    id: 'sec-metta-plus-hero', pageId: 'page-metta-plus', type: 'Metta+ Hero', order: 1, visible: true, createdAt: now, updatedAt: now,
    title: 'Mùa hè đa bộ môn để con khám phá và tỏa sáng',
    subtitle: 'Chương trình hè 6 tuần cho trẻ 4–11 tuổi với Mỹ thuật, Cờ vua, Thanh nhạc, Nhảy & Múa.',
    description: '24 buổi học · 4 bộ môn · Showcase cuối khóa',
    imageUrl: '/brand/metta-summer-hero-4x3.jpg',
    buttonText: 'Đăng ký ngay',
    button2Text: 'Xem lộ trình hè',
    formId: 'metta-summer-2026-landing',
    extraData: JSON.stringify({
      badge: 'METTA Summer 2026',
      tags: ['4–11 tuổi', '6 tuần', '24 buổi', 'Showcase cuối khóa'],
      imageAlt: 'Học viên METTA Summer 2026 trong hoạt động mùa hè',
      offerOriginalPrice: 2499000,
      offerSalePrice: 1999000,
      offerDiscountPercent: 20,
      offerCurrency: 'VND',
      slides: [
        { src: '/brand/metta-summer-hero-4x3.jpg', title: 'Mỹ thuật', alt: 'Học viên METTA Summer 2026 trong hoạt động mỹ thuật' },
        { src: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=1200&q=80', title: 'Cờ vua', alt: 'Hoạt động cờ vua trong METTA Summer 2026' },
        { src: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80', title: 'Thanh nhạc', alt: 'Hoạt động thanh nhạc trong METTA Summer 2026' },
        { src: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=1200&q=80', title: 'Nhảy & Múa', alt: 'Hoạt động nhảy múa trong METTA Summer 2026' },
      ],
    }),
  },
  {
    id: 'sec-metta-plus-skills', pageId: 'page-metta-plus', type: 'Metta+ Skills', order: 2, visible: true, createdAt: now, updatedAt: now,
    title: 'METTA giúp ba mẹ giải tỏa nỗi lo về kỹ năng của con',
    subtitle: 'Mỗi nỗi lo của ba mẹ đều được METTA giải quyết bằng một năng lực con phát triển thật sau mùa hè.',
    extraData: JSON.stringify({
      skills: [
        { title: 'Tự tin giao tiếp tiếng Anh', icon: 'Send', color: 'orange' },
        { title: 'Tư duy phản xạ & logic', icon: 'Compass', color: 'blue' },
        { title: 'Kỹ năng làm việc nhóm', icon: 'Users', color: 'green' },
        { title: 'Tự tin trước đám đông', icon: 'Mic2', color: 'pink' },
        { title: 'Kỹ năng mềm & tự lập', icon: 'BadgeCheck', color: 'purple' },
        { title: 'Sáng tạo & biểu đạt', icon: 'Palette', color: 'yellow' },
      ],
    }),
  },
  {
    id: 'sec-metta-plus-benefits', pageId: 'page-metta-plus', type: 'Metta+ Benefits', order: 3, visible: true, createdAt: now, updatedAt: now,
    title: 'Con nhận được gì trong mùa hè này?',
    subtitle: 'Một chương trình hè cân bằng giữa nghệ thuật, tư duy, âm nhạc và vận động.',
    extraData: JSON.stringify([
      { title: 'Mỹ thuật sáng tạo', desc: 'Vẽ, phối màu, thủ công và hoàn thiện sản phẩm trưng bày.', icon: 'Palette', color: 'orange' },
      { title: 'Cờ vua tư duy', desc: 'Làm quen luật chơi, nước đi và mini tournament vui vẻ.', icon: 'ChessPiece', color: 'blue' },
      { title: 'Thanh nhạc tự tin', desc: 'Luyện nhịp, phát âm, hơi thở và biểu diễn trước tập thể.', icon: 'Mic2', color: 'pink' },
      { title: 'Nhảy & Múa', desc: 'Rèn nhịp điệu, đội hình, phối hợp nhóm và biểu cảm sân khấu.', icon: 'Sparkles', color: 'green' },
      { title: 'Hoạt động tiếng Anh', desc: '10–15 phút đầu giờ với greeting, vocabulary và mini game.', icon: 'Users', color: 'purple' },
      { title: 'Showcase cuối khóa', desc: 'Con có sân khấu để trình diễn và chia sẻ thành quả với ba mẹ.', icon: 'Trophy', color: 'yellow' },
    ]),
  },
  {
    id: 'sec-metta-plus-ages', pageId: 'page-metta-plus', type: 'Metta+ Age Clubs', order: 4, visible: true, createdAt: now, updatedAt: now,
    title: 'Lộ trình phù hợp cho trẻ 4–11 tuổi',
    subtitle: 'Nội dung được chia theo nhịp phát triển của trẻ mầm non và tiểu học.',
    extraData: JSON.stringify([
      { title: 'Mầm non 4–6', desc: 'Hoạt động nhiều hình ảnh, âm nhạc, vận động và sản phẩm thủ công nhỏ.', icon: 'Star', color: 'orange' },
      { title: 'Tiểu học 6–8', desc: 'Tăng trải nghiệm theo nhóm, luyện nhịp, màu sắc, quân cờ và biểu diễn.', icon: 'Palette', color: 'green' },
      { title: 'Tiểu học 9–11', desc: 'Tăng thử thách kỹ thuật, tư duy chiến thuật và hoàn thiện tiết mục.', icon: 'Rocket', color: 'blue' },
      { title: 'Showcase Day', desc: 'Ráp tiết mục, trưng bày sản phẩm và biểu diễn trước phụ huynh.', icon: 'Trophy', color: 'purple' },
    ]),
  },
  {
    id: 'sec-metta-plus-pass', pageId: 'page-metta-plus', type: 'Metta+ Pass', order: 5, visible: true, createdAt: now, updatedAt: now,
    title: 'METTA Summer 2026 trên một landing page',
    subtitle: 'Tất cả thông tin chính của chương trình hè được gom gọn để phụ huynh xem nhanh và đăng ký ngay.',
    buttonText: 'Đăng ký ngay',
    extraData: JSON.stringify({
      passCardTitle: 'Summer 2026',
      passCardMeta: '4–11 tuổi · 6 tuần · 24 buổi · 4 bộ môn',
      passItems: ['Mỹ thuật: màu sắc, hình khối, tranh và thủ công', 'Cờ vua: luật chơi, quan sát và mini tournament', 'Thanh nhạc: nhịp, hơi thở, phát âm và biểu diễn', 'Nhảy & Múa: động tác, đội hình và tương tác sân khấu', 'Showcase cuối khóa cùng phụ huynh'],
    }),
  },
  {
    id: 'sec-metta-plus-journey', pageId: 'page-metta-plus', type: 'Metta+ Journey', order: 6, visible: true, createdAt: now, updatedAt: now,
    title: 'Lộ trình học 6 tuần',
    subtitle: 'Từ làm quen, phát triển kỹ năng đến hoàn thiện sản phẩm và biểu diễn.',
    extraData: JSON.stringify([
      { title: 'Tuần 1–2', desc: 'Khám phá chất liệu, bàn cờ, giọng hát và nhịp điệu cơ bản.', icon: 'ClipboardList', color: 'orange' },
      { title: 'Tuần 3–4', desc: 'Luyện kỹ thuật, hoàn thiện bài tập nhỏ và phối hợp theo nhóm.', icon: 'Compass', color: 'blue' },
      { title: 'Tuần 5', desc: 'Tổng duyệt sản phẩm, tiết mục và tinh thần trình diễn.', icon: 'CalendarCheck', color: 'green' },
      { title: 'Tuần 6', desc: 'Showcase cuối khóa, trưng bày, biểu diễn và nhận chứng nhận.', icon: 'Trophy', color: 'pink' },
    ]),
  },
  {
    id: 'sec-metta-plus-weekly-plan', pageId: 'page-metta-plus', type: 'Metta+ Weekly Plan', order: 7, visible: true, createdAt: now, updatedAt: now,
    title: 'Lộ trình chi tiết từng tuần',
    subtitle: 'Mỗi tuần có nội dung cụ thể theo từng bộ môn để phụ huynh dễ theo dõi.',
    extraData: JSON.stringify({
      warmupNote: 'Mỗi buổi học dành khoảng 10–15 phút đầu giờ cho hoạt động tiếng Anh:',
      warmupActivities: ['Greeting Time', 'Vocabulary of the Day', 'Mini Game bằng tiếng Anh'],
      columns: ['Tuần', 'Mỹ thuật', 'Cờ vua', 'Thanh nhạc', 'Nhảy & Múa'],
      rows: [
        ['Tuần 1', 'Làm quen màu sắc, hình khối và chất liệu mùa hè', 'Nhận biết bàn cờ, quân cờ và cách di chuyển cơ bản', 'Cảm thụ giai điệu, tư thế hát và luyện hơi nhẹ', 'Nhịp điệu cơ bản, làm quen chuyển động theo nhạc'],
        ['Tuần 2', 'Vẽ tranh chủ đề mùa hè và hoàn thiện sản phẩm nhỏ', 'Luật chơi, cách bảo vệ quân và bài tập quan sát', 'Hát nhóm, giữ nhịp và phát âm lời bài hát rõ ràng', 'Động tác tay chân cơ bản và phối hợp theo nhóm'],
        ['Tuần 3', 'Thủ công sáng tạo, phối màu và bố cục đơn giản', 'Chiến thuật khai cuộc đơn giản và tình huống mini', 'Luyện câu hát, biểu cảm và nghe bạn trong nhóm', 'Tổ hợp động tác ngắn và ghi nhớ đội hình'],
        ['Tuần 4', 'Dự án tranh cá nhân hoặc sản phẩm thủ công nâng cao', 'Mini game, xử lý nước đi và rèn tinh thần fair-play', 'Chọn tiết mục, luyện đoạn biểu diễn chính', 'Ráp bài nhóm, nhịp chuyển đoạn và tương tác sân khấu'],
        ['Tuần 5', 'Hoàn thiện sản phẩm trưng bày và đặt tên tác phẩm', 'Luyện mini tournament và cách bắt tay sau ván đấu', 'Tổng duyệt tiết mục hát nhóm hoặc cá nhân', 'Tổng duyệt bài nhảy/múa và biểu cảm trình diễn'],
        ['Tuần 6', 'Chuẩn bị góc triển lãm và chia sẻ về sản phẩm', 'Giải cờ vua mini trong không khí vui vẻ', 'Biểu diễn trong METTA Summer Showcase 2026', 'Trình diễn nhóm, nhận chứng nhận và chụp ảnh cùng phụ huynh'],
      ],
    }),
  },
  {
    id: 'sec-metta-plus-reasons', pageId: 'page-metta-plus', type: 'Metta+ Reasons', order: 8, visible: true, createdAt: now, updatedAt: now,
    title: 'Vì sao phụ huynh chọn METTA Summer?',
    subtitle: 'Lịch học rõ, bộ môn đa dạng, đầu ra có sản phẩm và sân khấu cho con.',
    extraData: JSON.stringify([
      { title: 'Đa bộ môn', desc: 'Con thử nhiều năng khiếu trong một chương trình.', icon: 'Sparkles', color: 'blue' },
      { title: 'Lộ trình 6 tuần', desc: 'Mỗi tuần có mục tiêu học tập dễ theo dõi.', icon: 'BadgeCheck', color: 'green' },
      { title: 'Có sản phẩm thật', desc: 'Tranh, thủ công, tiết mục hát và bài nhảy.', icon: 'Lightbulb', color: 'yellow' },
      { title: 'Rèn tự tin', desc: 'Con luyện tương tác, biểu diễn và làm việc nhóm.', icon: 'Trophy', color: 'purple' },
      { title: 'Đăng ký nhanh', desc: 'Form và QR thanh toán ngay trên landing page.', icon: 'CheckCircle2', color: 'orange' },
    ]),
  },
  {
    id: 'sec-metta-plus-video', pageId: 'page-metta-plus', type: 'Metta+ Video', order: 9, visible: true, createdAt: now, updatedAt: now,
    title: 'Video & Cảm nhận phụ huynh',
    subtitle: 'Những khoảnh khắc lớp học và chia sẻ thật giúp ba mẹ hình dung rõ hơn về METTA Summer.',
    extraData: JSON.stringify({
      videos: [
        {
          youtubeUrl: '',
          poster: '/brand/metta-summer-hero-4x3.jpg',
          title: 'Ngày trải nghiệm 21/6',
          caption: 'Poster đã sẵn sàng. Dán link YouTube trong CMS để bật video facade.',
        },
      ],
      testimonials: [],
    }),
  },
  {
    id: 'sec-metta-plus-form', pageId: 'page-metta-plus', type: 'Metta+ Form', order: 10, visible: true, createdAt: now, updatedAt: now,
    title: 'Đăng ký tư vấn METTA Summer 2026',
    subtitle: 'Để lại thông tin, METTA Academy sẽ tư vấn lớp hè phù hợp và hướng dẫn phụ huynh hoàn tất đăng ký.',
    buttonText: 'Đăng ký tư vấn',
    formId: 'metta-summer-2026-landing',
    extraData: JSON.stringify({ highlights: ['Tư vấn lớp hè theo tuổi', 'Gửi lịch học chi tiết', 'Hỗ trợ đăng ký và thanh toán QR'] }),
  },
  /* ── Global Citizen Club (CLB tiếng Anh) ── */
  {
    id: 'sec-gcc-hero', pageId: 'page-global-citizen-club', type: 'GCC Hero', order: 1, visible: true, createdAt: now, updatedAt: now,
    title: 'Global Citizen Club',
    subtitle: 'Học tiếng Anh qua trải nghiệm thế giới',
    description: 'CLB tiếng Anh giúp con tự tin giao tiếp, kể chuyện, thuyết trình, làm dự án và khám phá thế giới bằng tiếng Anh.',
    buttonText: 'Đăng ký trải nghiệm miễn phí',
    button2Text: 'Xem hoạt động của con',
    extraData: JSON.stringify({
      kicker: 'English Project Club',
      badges: ['8 buổi học', '100% giáo viên nước ngoài', 'Showcase cuối khóa'],
      slides: ['/brand/metta-summer-hero-4x3.jpg', '/brand/workshop-kids.jpg', '/brand/hero-classroom.png'],
    }),
  },
  {
    id: 'sec-gcc-hooks', pageId: 'page-global-citizen-club', type: 'GCC Hooks', order: 2, visible: true, createdAt: now, updatedAt: now,
    title: 'Ba mẹ nhận ngay 2 quyền lợi miễn phí',
    extraData: JSON.stringify({
      items: [
        { title: 'Test trình độ tiếng Anh 1-1 với giáo viên nước ngoài miễn phí', cta: 'Đăng ký test miễn phí', icon: 'ClipboardCheck', theme: 'orange' },
        { title: '2 buổi tham gia CLB tiếng Anh miễn phí', cta: 'Giữ chỗ học thử', icon: 'CalendarCheck', theme: 'cyan' },
      ],
    }),
  },
  {
    id: 'sec-gcc-problems', pageId: 'page-global-citizen-club', type: 'GCC Problems', order: 3, visible: true, createdAt: now, updatedAt: now,
    title: 'Có phải ba mẹ đang muốn con...',
    extraData: JSON.stringify({
      items: [
        { text: 'Dám nói tiếng Anh tự tin hơn', icon: 'MessageCircle', theme: 'orange' },
        { text: 'Không còn học tiếng Anh khô khan', icon: 'SmilePlus', theme: 'yellow' },
        { text: 'Biết trình bày ý tưởng rõ ràng', icon: 'Presentation', theme: 'cyan' },
        { text: 'Có môi trường luyện nói với giáo viên nước ngoài', icon: 'GraduationCap', theme: 'mint' },
      ],
    }),
  },
  {
    id: 'sec-gcc-why-club', pageId: 'page-global-citizen-club', type: 'GCC Why Club', order: 4, visible: true, createdAt: now, updatedAt: now,
    title: 'Tại sao nên chọn Global Citizen Club?',
    extraData: JSON.stringify({
      columns: [
        { title: 'Năng lực tiếng Anh', points: ['Tiếp xúc học liệu thực tế', 'Luyện tập phát triển ngôn ngữ'], theme: 'cyan' },
        { title: 'Chơi mà học', points: ['Khám phá kiến thức qua truyện, dự án, hoạt động'], theme: 'orange' },
        { title: 'Kỹ năng thế kỷ 21', points: ['Tự tin, kỷ luật, sáng tạo, phản biện', 'Hợp tác và giao tiếp hiệu quả'], theme: 'mint' },
        { title: 'Kết nối đa văn hóa', points: ['Kết bạn mới, khám phá đam mê mới', 'Tìm hiểu văn hóa qua trải nghiệm VR'], theme: 'yellow' },
      ],
    }),
  },
  {
    id: 'sec-gcc-quick-info', pageId: 'page-global-citizen-club', type: 'GCC Quick Info', order: 5, visible: true, createdAt: now, updatedAt: now,
    title: 'Bảng thông tin nhanh',
    extraData: JSON.stringify({
      items: [
        { text: '8 buổi học', icon: 'Clock', theme: 'orange' },
        { text: '1.5 giờ/buổi', icon: 'Star', theme: 'yellow' },
        { text: '100% giáo viên nước ngoài', icon: 'GraduationCap', theme: 'cyan' },
        { text: 'Lớp nhỏ 10-15 học sinh', icon: 'Users', theme: 'mint' },
        { text: 'Có Showcase cuối khóa', icon: 'PartyPopper', theme: 'navy' },
      ],
    }),
  },
  {
    id: 'sec-gcc-ages', pageId: 'page-global-citizen-club', type: 'GCC Ages', order: 6, visible: true, createdAt: now, updatedAt: now,
    title: 'Global Citizen Club dành cho ai?',
    subtitle: '3 độ tuổi, mỗi con một lộ trình vừa sức.',
    extraData: JSON.stringify({
      cards: [
        { level: 'Kid', grade: 'Lớp 1-2', blurb: 'Làm quen tiếng Anh vui nhộn', tracks: ['Young Orator', 'Storytelling', 'PBL'], icon: 'Sprout', theme: 'mint' },
        { level: 'Junior', grade: 'Lớp 3-5', blurb: 'Thuyết trình & kể chuyện', tracks: ['Young Orator', 'Storytelling', 'PBL'], icon: 'Rocket', theme: 'orange' },
        { level: 'Senior', grade: 'Lớp 6-7', blurb: 'Tranh biện & nghiên cứu', tracks: ['TED Talks', 'Debate'], icon: 'Mic2', theme: 'cyan' },
      ],
    }),
  },
  {
    id: 'sec-gcc-activities', pageId: 'page-global-citizen-club', type: 'GCC Activities', order: 7, visible: true, createdAt: now, updatedAt: now,
    title: 'Hoạt động tại lớp & tại nhà',
    extraData: JSON.stringify({
      classTitle: 'Hoạt động tại lớp',
      classDesc: 'Con học qua trải nghiệm, không chỉ ngồi nghe.',
      classCenter: 'Tương tác trong lớp học',
      classItems: ['Làm dự án', 'Thảo luận nhóm', 'Tranh biện', 'VR Fieldtrip', 'Đóng vai', 'Học hợp tác'],
      homeTitle: 'Hoạt động tại nhà',
      homeDesc: 'Con tiếp tục hoàn thiện sản phẩm sau giờ học.',
      homeCenter: 'Hoạt động tại nhà',
      homeItems: ['Hoàn thiện sản phẩm', 'Thiết kế', 'Recording', 'Viết cảm nhận', 'Luyện thuyết trình', 'Ảnh & video sản phẩm'],
    }),
  },
  {
    id: 'sec-gcc-form', pageId: 'page-global-citizen-club', type: 'GCC Form', order: 8, visible: true, createdAt: now, updatedAt: now,
    title: 'Đăng ký trải nghiệm miễn phí',
    subtitle: 'METTA sẽ liên hệ tư vấn lớp phù hợp cho bé.',
    formId: 'global-citizen-club-landing',
    extraData: JSON.stringify({
      badge: 'MIỄN PHÍ 100%',
      bullets: ['Tư vấn lộ trình học phù hợp', 'Kiểm tra năng lực đầu vào miễn phí', 'Đồng hành cùng phụ huynh trong quá trình học'],
      hotline: '0940 446 661',
      address: 'METTA Hà Đông',
      footerTagline: 'Giỏi ngoại ngữ, giàu kỹ năng, lãnh đạo tương lai',
    }),
  },
];

export const mediaItems: MediaItem[] = [
  { id: 'media-1', name: 'METTA Logo', fileUrl: '/brand/logo-tr%E1%BA%AFng.png?v=20260612-1555', fileType: 'image/png', fileSize: 43943, uploadedBy: 'Admin', createdAt: now },
  { id: 'media-2', name: 'Brand Banner', fileUrl: '/brand/brand-banner.jpg', fileType: 'image/jpeg', fileSize: 189260, uploadedBy: 'Admin', createdAt: now },
  { id: 'media-3', name: 'Workshop Kids', fileUrl: '/brand/workshop-kids.jpg', fileType: 'image/jpeg', fileSize: 142258, uploadedBy: 'Admin', createdAt: now },
  { id: 'media-4', name: 'Hero Classroom', fileUrl: '/brand/hero-classroom.png', fileType: 'image/png', fileSize: 1984372, uploadedBy: 'Admin', createdAt: now }
];

export const users: AdminUser[] = [
  { id: 'u1', fullName: 'METTA Admin', email: 'admin@mettaacademy.vn', role: 'admin', active: true, createdAt: now },
];

export const courses: Course[] = [
  { id: 'course-mg', name: 'METTA Kiddies', code: 'MAU-GIAO', description: 'Chương trình tiếng Anh nền tảng dành cho học sinh lứa tu�"i mẫu giáo, tập trung vào nghe, nói, phát âm và phản xạ ngôn ngữ tự nhiên.', ageRange: '4-6 tu�"i', level: 'Beginner', totalSessions: 48, sessionDuration: '75 phút', tuitionFee: 7200000, curriculum: 'Songs, stories, TPR, phonemic awareness', status: 'Đang mở', createdAt: now, updatedAt: now },
  { id: 'course-ph', name: 'METTA on Phonics', code: 'PHONICS', description: 'Chương trình phonics cho trẻ 5-7 tu�"i, giúp học sinh giải mã âm chữ, �ọc ��"c lập và phát âm chuẩn bản xứ.', ageRange: '5-7 tu�"i', level: 'Early Primary', totalSessions: 60, sessionDuration: '90 phút', tuitionFee: 5600000, curriculum: 'Oxford Phonics World, blending, segmenting, songs and chants', status: 'Đang mở', createdAt: now, updatedAt: now },
  { id: 'course-tn', name: 'METTA Young Learner', code: 'YOUNG-LEARNER', description: 'Chương trình tiỒu học 6-12 tu�"i, phát triỒn tiếng Anh, tư duy, kỹ nĒng thế kỷ 21 và l�" trình Cambridge Starters - Movers - Flyers.', ageRange: '6-12 tu�"i', level: 'Primary', totalSessions: 72, sessionDuration: '90 phút', tuitionFee: 9000000, curriculum: '3E, STEAM, Discovery Education, project-based learning', status: 'Đang mở', createdAt: now, updatedAt: now },
  { id: 'course-ij', name: 'IELTS Junior', code: 'IELTS-JUNIOR', description: 'Chương trình THCS 11-15 tu�"i, xây nền IELTS học thuật từ s�:m v�:i mục tiêu 1.5 �ến 3.0+ và cam kết �ầu ra.', ageRange: '11-15 tu�"i', level: 'Secondary', totalSessions: 72, sessionDuration: '90 phút', tuitionFee: 9800000, curriculum: 'AI-powered practice, CLIL, IELTS skills, Knowledge Chunking', status: 'Đang mở', createdAt: now, updatedAt: now }
];

export const classes: ClassItem[] = [];
export const students: Student[] = [];
export const classStudents: ClassStudent[] = [];
export const classSessions: ClassSession[] = [];

export const leads: Lead[] = [];
export const leadActivities: LeadActivity[] = [];
export const appointments: Appointment[] = [];

export const capiSettings: CapiSettings = { id: 'capi-main', pixelId: '', accessToken: '', testEventCode: '', defaultSourceUrl: 'https://www.metta.edu.vn', enableBrowserPixel: false, enableServerCapi: true, enableDeduplication: true, updatedAt: now };

export const capiMappings: CapiMapping[] = [
  { id: 'map-1', formId: 'phonics-form', formName: 'Landing Page Phonics Form', eventName: 'Lead', landingPageSlug: 'landing-page-phonics', enabled: true, sendBrowserEvent: true, sendServerEvent: true, customDataFields: ['course', 'source'], updatedAt: now },
  { id: 'map-2', formId: 'consultation-form', formName: 'Form tư vấn khóa học', eventName: 'CompleteRegistration', landingPageSlug: 'homepage', enabled: true, sendBrowserEvent: true, sendServerEvent: true, customDataFields: ['course', 'lead_status'], updatedAt: now },
  { id: 'map-3', formId: 'contact-form', formName: 'Contact Form', eventName: 'Contact', landingPageSlug: 'contact', enabled: true, sendBrowserEvent: true, sendServerEvent: false, customDataFields: ['source'], updatedAt: now }
];

export const capiEventLogs: CapiEventLog[] = [];
