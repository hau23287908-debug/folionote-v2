import type {
  NotebookSection,
  NotebookSubject,
  NotebookTopic,
} from '../../types/app';
import { slugifyVi } from './helpers';
import {
  buildSupplementalCourseModules,
  expandUniversityMajors,
} from './universityExpansion';

interface UniMajorSpec {
  majorName: string;
  description: string;
  courses: string[];
  topics: Array<{
    courseName: string;
    title: string;
    summary: string;
    keyPoints: string[];
    suggestedExamIds?: string[];
  }>;
}

interface UniFieldSpec {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  majors: UniMajorSpec[];
}

const UNIVERSITY_FIELDS: UniFieldSpec[] = [
  {
    id: 'dh-01-giao-duc',
    code: '01',
    title: '01. Khoa học giáo dục & Đào tạo giáo viên',
    subtitle: 'Mã lĩnh vực 714 · Sư phạm & Quản lý giáo dục',
    description: 'Liệt kê đầy đủ ngành nghề sư phạm cùng danh sách các môn học nghiệp vụ, tâm lý giáo dục và phương pháp giảng dạy.',
    majors: [
      {
        majorName: 'Ngành Quản lý giáo dục & Công nghệ giáo dục',
        description: 'Đào tạo chuyên gia hoạch định chính sách giáo dục, thiết kế hệ thống học tập số (EdTech) và đảm bảo chất lượng.',
        courses: ['Tâm lý học đại cương & Giáo dục học', 'Quản trị nhà trường & Chính sách giáo dục', 'Thiết kế dạy học (Instructional Design)', 'Công nghệ học liệu số & LMS', 'Đo lường và Đánh giá trong giáo dục', 'Kiểm định chất lượng giáo dục', 'Quản trị nhân sự trường học', 'Phương pháp nghiên cứu khoa học giáo dục'],
        topics: [
          { courseName: 'Thiết kế dạy học (Instructional Design)', title: 'Mô hình ADDIE, Bloom & Thiết kế học liệu số chuẩn SCORM/xAPI', summary: 'Xây dựng mục tiêu đầu ra (CLO/PLO), kịch bản bài giảng e-Learning và đánh giá năng lực người học.', keyPoints: ['Thang đo nhận thức Bloom cải tiến', 'Thiết kế tương tác trên LMS', 'Đo lường hiệu quả đào tạo Kirkpatrick'] },
          { courseName: 'Đo lường và Đánh giá trong giáo dục', title: 'Lý thuyết Khảo thí (CTT & IRT) và Xây dựng Ma trận Đề thi', summary: 'Chuẩn hóa ngân hàng câu hỏi trắc nghiệm, phân tích độ khó và độ phân biệt câu hỏi.', keyPoints: ['Mô hình Rasch & IRT', 'Độ tin cậy Cronbach Alpha', 'Thiết kế Rubric đánh giá năng lực'] },
          { courseName: 'Quản trị nhà trường & Chính sách giáo dục', title: 'Quản trị chiến lược cơ sở giáo dục & Tự chủ đại học', summary: 'Cơ chế tài chính, kiểm định chất lượng và chuyển đổi số quản trị trường học.', keyPoints: ['Chuẩn kiểm định AUN-QA & MOET', 'Quản trị tài chính công lập/tư thục', 'Quản trị rủi ro học đường'] },
        ],
      },
      {
        majorName: 'Ngành Sư phạm Toán, Lý, Hóa, Sinh & Tiểu học - Mầm non',
        description: 'Đào tạo giáo viên giảng dạy phổ thông theo chương trình mới kết hợp giáo dục STEM.',
        courses: ['Tâm lý học lứa tuổi & Tâm lý học sư phạm', 'Giáo dục học đại cương', 'Lý luận và Phương pháp dạy học bộ môn', 'Phân tích chương trình & Sách giáo khoa phổ thông', 'Ứng dụng CNTT & AI trong dạy học', 'Tổ chức hoạt động giáo dục STEM', 'Nghiệp vụ công tác chủ nhiệm', 'Thực hành sư phạm & Giảng dạy thực tế'],
        topics: [
          { courseName: 'Lý luận và Phương pháp dạy học bộ môn', title: 'Phương pháp dạy học tích cực (PBL, Flipped Classroom) & Tích hợp STEM', summary: 'Thiết kế giáo án phát triển phẩm chất và năng lực học sinh theo CT GDPT 2018.', keyPoints: ['Dạy học giải quyết vấn đề & dự án', 'Kỹ thuật đặt câu hỏi gợi mở', 'Thiết kế hoạt động trải nghiệm STEM'] },
          { courseName: 'Tâm lý học lứa tuổi & Tâm lý học sư phạm', title: 'Tâm lý phát triển học sinh Tiểu học, THCS, THPT & Giáo dục hòa nhập', summary: 'Hiểu đặc điểm nhận thức, cảm xúc theo lứa tuổi và hỗ trợ tâm lý học đường.', keyPoints: ['Các giai đoạn phát triển nhận thức Piaget', 'Giao tiếp sư phạm tích cực', 'Nhận diện sớm khó khăn học tập'] },
        ],
      },
    ],
  },
  {
    id: 'dh-02-nghe-thuat',
    code: '02',
    title: '02. Nghệ thuật & Thiết kế sáng tạo',
    subtitle: 'Mã lĩnh vực 721 · Đồ họa, UI/UX, Nội thất, Thời trang, Điện ảnh & Âm nhạc',
    description: 'Chi tiết môn học mỹ thuật cơ sở, nguyên lý thị giác và chuyên ngành thiết kế - biểu diễn.',
    majors: [
      {
        majorName: 'Ngành Thiết kế Đồ họa & Thiết kế UI/UX',
        description: 'Thiết kế nhận diện thương hiệu, Typography, đồ họa động và sản phẩm số tương tác.',
        courses: ['Hình họa cơ bản & Giải phẫu tạo hình', 'Bố cục & Màu sắc ứng dụng', 'Lịch sử Mỹ thuật & Thiết kế', 'Nghệ thuật chữ (Typography)', 'Thiết kế Hệ thống nhận diện thương hiệu', 'Thiết kế Giao diện & Trải nghiệm (UI/UX)', 'Đồ họa chuyển động (Motion Graphics)', 'In ấn, Bao bì & Sản xuất truyền thông'],
        topics: [
          { courseName: 'Nghệ thuật chữ (Typography)', title: 'Hệ thống Lưới (Grid Systems), Phân cấp Chữ & Font Pairing', summary: 'Nguyên tắc tạo nhịp điệu thị giác trong ấn phẩm editorial và giao diện màn hình.', keyPoints: ['Tỷ lệ Modular Scale & Leading/Tracking', 'Hệ thống lưới 12 cột & Swiss Grid', 'Kết hợp Serif và Sans-serif chuẩn xác'] },
          { courseName: 'Thiết kế Giao diện & Trải nghiệm (UI/UX)', title: 'Design System, Wireframe, Prototyping & Kiểm thử khả dụng', summary: 'Quy trình Design Thinking từ nghiên cứu người dùng đến bàn giao Design Tokens.', keyPoints: ['User Journey & Information Architecture', 'Component Library & Accessibility WCAG', 'Usability Testing & Heuristic Evaluation'] },
        ],
      },
      {
        majorName: 'Ngành Thiết kế Nội thất, Thời trang, Điện ảnh & Âm nhạc',
        description: 'Sáng tạo không gian kiến trúc nội thất, thời trang, nghệ thuật điện ảnh và sản xuất âm thanh.',
        courses: ['Cơ sở tạo hình không gian', 'Vật liệu nội thất & Ánh sáng', 'Công thái học (Ergonomics)', 'Phác thảo rập & Công nghệ may', 'Lịch sử Điện ảnh & Ngôn ngữ hình ảnh', 'Kịch bản & Dựng phim phi tuyến', 'Hòa âm phối khí & Nhạc lý nâng cao', 'Kỹ thuật phòng thu & Mixing/Mastering'],
        topics: [
          { courseName: 'Vật liệu nội thất & Ánh sáng', title: 'Thiết kế Không gian Bền vững, Công thái học & Chiếu sáng Kiến trúc', summary: 'Tính toán nhân trắc học, phối vật liệu tự nhiên và kịch bản ánh sáng công trình.', keyPoints: ['Tiêu chuẩn công thái học nội thất', 'Kỹ thuật chiếu sáng tầng (Ambient, Task, Accent)', 'Vật liệu xanh & cách âm tiêu âm'] },
          { courseName: 'Kịch bản & Dựng phim phi tuyến', title: 'Cấu trúc Kịch bản, Dàn cảnh (Mise-en-scène) & Color Grading', summary: 'Kể chuyện bằng khung hình, chuyển động máy quay và chỉnh màu điện ảnh.', keyPoints: ['Cấu trúc 3 hồi & nhịp dựng', 'Kỹ thuật chiếu sáng 3 điểm', 'Âm thanh hiện trường & Foley'] },
        ],
      },
    ],
  },
  {
    id: 'dh-03-nhan-van',
    code: '03',
    title: '03. Nhân văn, Ngôn ngữ & Văn hóa học',
    subtitle: 'Mã lĩnh vực 722 · Ngôn ngữ Anh, Đông Á, Lịch sử & Triết học',
    description: 'Đầy đủ các môn ngôn ngữ học, văn học, dịch thuật, lịch sử và nghiên cứu văn hóa.',
    majors: [
      {
        majorName: 'Ngành Ngôn ngữ Anh & Biên phiên dịch',
        description: 'Đào tạo chuyên gia ngôn ngữ, biên dịch chuyên ngành và phiên dịch hội nghị.',
        courses: ['Ngữ âm & Âm vị học (Phonetics & Phonology)', 'Hình thái & Cú pháp học (Morphology & Syntax)', 'Ngữ nghĩa & Ngữ dụng học (Semantics & Pragmatics)', 'Văn học Anh - Mỹ', 'Lý thuyết Dịch thuật', 'Biên dịch Thương mại & Pháp lý', 'Phiên dịch Nối tiếp & Song song (Cabin)', 'Tiếng Anh Thương mại & Truyền thông Quốc tế'],
        topics: [
          { courseName: 'Lý thuyết Dịch thuật', title: 'Chiến lược Biên dịch (Domestication vs Foreignization) & Dịch thuật Pháp lý', summary: 'Xử lý tương đương ngữ nghĩa, thuật ngữ hợp đồng và văn bản hành chính quốc tế.', keyPoints: ['Các cấp độ tương đương dịch thuật', 'Chuẩn hóa thuật ngữ thương mại - luật', 'Công cụ CAT Tools & Biên tập hậu kỳ'] },
          { courseName: 'Phiên dịch Nối tiếp & Song song (Cabin)', title: 'Kỹ thuật Ghi chép tốc ký (Note-taking) & Phiên dịch Song song', summary: 'Rèn trí nhớ ngắn hạn, phân chia chú ý và xử lý tốc độ nói hội nghị quốc tế.', keyPoints: ['Hệ thống ký hiệu tốc ký chuẩn', 'Chiến thuật trì hoãn (Ear-Voice Span)', 'Xử lý thành ngữ và số liệu khi dịch'] },
        ],
      },
      {
        majorName: 'Ngành Ngôn ngữ Đông Á (Nhật, Hàn, Trung), Lịch sử & Triết học',
        description: 'Nghiên cứu ngôn ngữ - văn hóa Đông Á, sử học và tư duy phản biện triết học.',
        courses: ['Ngữ âm, Chữ viết (Kanji/Hán tự/Hangul) & Ngữ pháp cơ sở', 'Đọc hiểu báo chí & Văn bản chuyên ngành', 'Biên phiên dịch doanh nghiệp FDI', 'Văn hóa & Lịch sử Văn minh phương Đông', 'Sử liệu học & Phương pháp luận sử học', 'Logic học hình thức & Tư duy phản biện', 'Triết học phương Đông & phương Tây', 'Khảo cổ học & Bảo tồn di sản'],
        topics: [
          { courseName: 'Biên phiên dịch doanh nghiệp FDI', title: 'Tiếng Nhật/Hàn/Trung Thương mại & Văn hóa ứng xử doanh nghiệp', summary: 'Kính ngữ, viết email công vụ và phiên dịch kỹ thuật nhà máy - dự án.', keyPoints: ['Sử dụng chuẩn kính ngữ thương mại', 'Thuật ngữ sản xuất & quản trị chất lượng', 'Đàm phán hợp đồng đa văn hóa'] },
        ],
      },
    ],
  },
  {
    id: 'dh-04-xa-hoi-hanh-vi',
    code: '04',
    title: '04. Khoa học xã hội & Hành vi',
    subtitle: 'Mã lĩnh vực 731 · Kinh tế học, Tâm lý học, Quan hệ quốc tế & Xã hội học',
    description: 'Đầy đủ các môn khoa học kinh tế, thống kê hành vi, tâm lý lâm sàng và chính trị quốc tế.',
    majors: [
      {
        majorName: 'Ngành Tâm lý học (Lâm sàng, Tổ chức & Tham vấn)',
        description: 'Đánh giá tâm lý, trị liệu hành vi nhận thức và tâm lý học tổ chức doanh nghiệp.',
        courses: ['Tâm lý học đại cương & Sinh lý thần kinh', 'Tâm lý học phát triển', 'Tâm lý học xã hội', 'Tâm bệnh học (Psychopathology)', 'Trắc nghiệm & Đo lường tâm lý', 'Liệu pháp Nhận thức Hành vi (CBT)', 'Tâm lý học tổ chức & nhân sự', 'Đạo đức nghề nghiệp tham vấn tâm lý'],
        topics: [
          { courseName: 'Liệu pháp Nhận thức Hành vi (CBT)', title: 'Đánh giá lâm sàng & Phác đồ can thiệp CBT cho lo âu, trầm cảm', summary: 'Mô hình nhận diện suy nghĩ tự động, tái cấu trúc nhận thức và bài tập hành vi.', keyPoints: ['Mô hình ABC trong CBT', 'Kỹ thuật phỏng vấn tạo động lực', 'Quản lý khủng hoảng tâm lý'] },
          { courseName: 'Trắc nghiệm & Đo lường tâm lý', title: 'Ứng dụng thang đo MMPI, WISC, Beck & Phân tích SPSS trong Tâm lý', summary: 'Quy trình chuẩn hóa công cụ trắc nghiệm và diễn giải hồ sơ tâm lý.', keyPoints: ['Độ tin cậy và độ hiệu lực thang đo', 'Phân tích nhân tố khám phá EFA', 'Bảo mật thông tin thân chủ'] },
        ],
      },
      {
        majorName: 'Ngành Kinh tế học, Kinh tế phát triển & Quan hệ quốc tế',
        description: 'Phân tích chính sách kinh tế, kinh tế lượng, ngoại giao và địa chính trị toàn cầu.',
        courses: ['Kinh tế vi mô & Kinh tế vĩ mô nâng cao', 'Kinh tế lượng (Econometrics)', 'Kinh tế quốc tế & Thương mại toàn cầu', 'Kinh tế phát triển & Chính sách công', 'Lịch sử Quan hệ quốc tế', 'Luật quốc tế & Tổ chức liên chính phủ', 'Ngoại giao đa phương & Đàm phán quốc tế', 'Phân tích chính sách bằng R / Stata'],
        topics: [
          { courseName: 'Kinh tế lượng (Econometrics)', title: 'Hồi quy OLS, Biến công cụ (IV), Dữ liệu bảng & Chuỗi thời gian', summary: 'Ước lượng tác động chính sách và dự báo biến số vĩ mô bằng mô hình ARIMA/VAR.', keyPoints: ['Kiểm định đa cộng tuyến, phương sai sai số thay đổi', 'Mô hình Fixed Effects & Random Effects', 'Phân tích nhân quả Difference-in-Differences'] },
          { courseName: 'Ngoại giao đa phương & Đàm phán quốc tế', title: 'Cấu trúc Hệ thống Quốc tế, Liên hợp quốc, ASEAN & Địa kinh tế', summary: 'Phân tích xung đột thương mại, an ninh khu vực và kỹ năng soạn văn kiện ngoại giao.', keyPoints: ['Các trường phái lý thuyết Quan hệ quốc tế', 'Cơ chế hợp tác kinh tế FTA thế hệ mới', 'Nghi thức ngoại giao và đàm phán đa phương'] },
        ],
      },
    ],
  },
  {
    id: 'dh-05-bao-chi-truyen-thong',
    code: '05',
    title: '05. Báo chí, Truyền thông & Lưu trữ thông tin',
    subtitle: 'Mã lĩnh vực 732 · Báo chí, PR, Truyền thông đa phương tiện & Thông tin thư viện',
    description: 'Danh sách đầy đủ môn học tác nghiệp báo chí, chiến lược truyền thông và quản trị tri thức.',
    majors: [
      {
        majorName: 'Ngành Báo chí, Quan hệ công chúng (PR) & Truyền thông Đa phương tiện',
        description: 'Sản xuất nội dung đa nền tảng, hoạch định chiến dịch PR và quản trị khủng hoảng truyền thông.',
        courses: ['Cơ sở lý luận Báo chí - Truyền thông', 'Kỹ năng Phỏng vấn & Viết tin bài đa phương tiện', 'Báo chí dữ liệu (Data Journalism)', 'Hoạch định Chiến dịch Truyền thông tích hợp (IMC)', 'Quan hệ công chúng (PR) & Xử lý khủng hoảng', 'Sản xuất Video, Podcast & Quay dựng', 'Pháp luật & Đạo đức truyền thông', 'Tâm lý công chúng & Đo lường hiệu quả Media'],
        topics: [
          { courseName: 'Hoạch định Chiến dịch Truyền thông tích hợp (IMC)', title: 'Xây dựng Big Idea, Media Mix & Đo lường ROI truyền thông', summary: 'Kết hợp Earned, Owned, Paid và Shared Media trong chiến dịch ra mắt thương hiệu.', keyPoints: ['Phân tích Insight & Customer Persona', 'Lập kế hoạch kênh PESO Model', 'Đo lường Brand Lift & Conversion'] },
          { courseName: 'Quan hệ công chúng (PR) & Xử lý khủng hoảng', title: 'Quy trình ứng phó Khủng hoảng truyền thông 24 giờ đầu & Thông cáo báo chí', summary: 'Kịch bản giao tiếp công chúng, phát ngôn viên và phục hồi uy tín thương hiệu.', keyPoints: ['Ma trận phân loại cấp độ khủng hoảng', 'Kỹ thuật viết Press Release chuẩn', 'Quản trị quan hệ báo chí và KOLs'] },
        ],
      },
    ],
  },
  {
    id: 'dh-06-kinh-doanh-quan-ly',
    code: '06',
    title: '06. Kinh doanh, Tài chính & Quản lý',
    subtitle: 'Mã lĩnh vực 734 · Quản trị, Tài chính, Kế toán, Marketing, Logistics & HR',
    description: 'Chi tiết môn học chuẩn quốc tế của từng ngành nghề quản trị, tài chính và chuỗi cung ứng.',
    majors: [
      {
        majorName: 'Ngành Quản trị Kinh doanh & Marketing',
        description: 'Hoạch định chiến lược cạnh tranh, nghiên cứu thị trường, quản trị thương hiệu và tăng trưởng số.',
        courses: ['Quản trị học đại cương', 'Nguyên lý Marketing', 'Hành vi người tiêu dùng', 'Nghiên cứu Marketing', 'Quản trị chiến lược', 'Quản trị vận hành & Dự án', 'Digital Marketing & E-Commerce', 'Quản trị bán hàng & Khởi nghiệp kinh doanh'],
        topics: [
          { courseName: 'Quản trị chiến lược', title: 'Phân tích Ngành (Porter 5 Forces), Chuỗi giá trị & Balanced Scorecard', summary: 'Đánh giá lợi thế cạnh tranh bền vững, chiến lược tăng trưởng và thực thi mục tiêu OKR.', keyPoints: ['Ma trận SWOT, BCG, GE-McKinsey', 'Chiến lược dẫn đầu chi phí vs Khác biệt hóa', 'Thẻ điểm cân bằng BSC & KPI'] },
          { courseName: 'Digital Marketing & E-Commerce', title: 'Phễu chuyển đổi AARRR, SEO/SEM, Performance Ads & CRM', summary: 'Tối ưu chi phí thu hút khách hàng (CAC), giá trị vòng đời (LTV) và thương mại điện tử.', keyPoints: ['Phân bổ ngân sách Google/Meta/TikTok Ads', 'Chiến lược SEO Technical & Content', 'Tự động hóa Email & Retention CRM'] },
        ],
      },
      {
        majorName: 'Ngành Tài chính – Ngân hàng & Kế toán – Kiểm toán',
        description: 'Định giá doanh nghiệp, quản trị rủi ro ngân hàng, chuẩn mực kế toán IFRS và kiểm toán.',
        courses: ['Nguyên lý Tài chính - Tiền tệ', 'Tài chính doanh nghiệp (Corporate Finance)', 'Thị trường tài chính & Định giá chứng khoán', 'Quản trị Ngân hàng thương mại', 'Quản trị rủi ro tài chính & Phái sinh', 'Kế toán tài chính (VAS / IFRS)', 'Kế toán quản trị chi phí', 'Kiểm toán báo cáo tài chính & Thuế doanh nghiệp'],
        topics: [
          { courseName: 'Tài chính doanh nghiệp (Corporate Finance)', title: 'Định giá dòng tiền DCF, WACC, Cấu trúc vốn & Thẩm định dự án (NPV/IRR)', summary: 'Ra quyết định đầu tư tài chính, huy động vốn và phân tích báo cáo tài chính.', keyPoints: ['Tính chi phí sử dụng vốn WACC & CAPM', 'Phân tích tỷ số thanh khoản, đòn bẩy, ROE', 'Thẩm định dự án đầu tư dài hạn'] },
          { courseName: 'Kế toán tài chính (VAS / IFRS)', title: 'Lập Báo cáo Tài chính (Bảng CĐKT, KQKD, Lưu chuyển tiền tệ) & IFRS', summary: 'Hạch toán doanh thu IFRS 15, hợp nhất báo cáo tài chính và kiểm toán độc lập.', keyPoints: ['Chuyển đổi từ VAS sang IFRS', 'Phân tích dòng tiền từ hoạt động kinh doanh', 'Đánh giá rủi ro kiểm toán và kiểm soát nội bộ'] },
        ],
      },
      {
        majorName: 'Ngành Logistics, Chuỗi cung ứng & Quản trị Nhân lực',
        description: 'Vận tải quốc tế, xuất nhập khẩu, tối ưu tồn kho và quản trị đãi ngộ nhân sự.',
        courses: ['Quản trị chuỗi cung ứng (SCM)', 'Nghiệp vụ Ngoại thương & Incoterms', 'Vận tải đa phương thức & Giao nhận quốc tế', 'Quản trị kho bãi & Tồn kho (Inventory)', 'Hải quan & Thanh toán quốc tế (L/C)', 'Quản trị nguồn nhân lực (HRM)', 'Tuyển dụng, Đào tạo & Đánh giá hiệu suất', 'Lương thưởng C&B & Quan hệ lao động'],
        topics: [
          { courseName: 'Nghiệp vụ Ngoại thương & Incoterms', title: 'Quy tắc Incoterms 2020, Vận đơn đường biển B/L & Thanh toán L/C', summary: 'Chuyển giao rủi ro, chi phí bảo hiểm, chứng từ xuất nhập khẩu và thủ tục hải quan.', keyPoints: ['So sánh 11 điều kiện Incoterms 2020', 'Bộ chứng từ L/C, C/O, Packing List', 'Mô hình tồn kho EOQ & Bullwhip Effect'] },
          { courseName: 'Lương thưởng C&B & Quan hệ lao động', title: 'Xây dựng Khung năng lực, Bảng lương 3P & Đánh giá KPI/OKR', summary: 'Thiết kế chính sách đãi ngộ cạnh tranh, tính thuế TNCN, BHXH và tuân thủ Bộ luật Lao động.', keyPoints: ['Hệ thống trả lương 3P (Position - Person - Performance)', 'Thiết kế thang bậc lương & thưởng', 'Giải quyết tranh chấp lao động'] },
        ],
      },
    ],
  },
  {
    id: 'dh-07-phap-luat',
    code: '07',
    title: '07. Pháp luật & Hành chính tư pháp',
    subtitle: 'Mã lĩnh vực 738 · Luật học, Luật kinh tế & Luật thương mại quốc tế',
    description: 'Hệ thống toàn bộ bộ môn luật cốt lõi từ Hiến pháp, Dân sự, Hình sự đến Thương mại quốc tế.',
    majors: [
      {
        majorName: 'Ngành Luật học, Luật Kinh tế & Luật Thương mại Quốc tế',
        description: 'Đào tạo luật sư, kiểm sát viên, thẩm phán, pháp chế doanh nghiệp và trọng tài thương mại.',
        courses: ['Lý luận chung về Nhà nước và Pháp luật', 'Luật Hiến pháp & Luật Hành chính', 'Luật Dân sự & Tố tụng dân sự', 'Luật Hình sự & Tố tụng hình sự', 'Luật Doanh nghiệp & Luật Đầu tư', 'Luật Thương mại & Hợp đồng', 'Luật Sở hữu trí tuệ & Cạnh tranh', 'Công pháp quốc tế, Tư pháp quốc tế & Luật WTO'],
        topics: [
          { courseName: 'Luật Dân sự & Tố tụng dân sự', title: 'Giao dịch dân sự vô hiệu, Quyền sở hữu, Thừa kế & Hợp đồng dân sự', summary: 'Kỹ năng định tội danh/tranh chấp dân sự, thời hiệu khởi kiện và bồi thường thiệt hại ngoài hợp đồng.', keyPoints: ['Điều kiện có hiệu lực của giao dịch dân sự', 'Chia di sản thừa kế theo di chúc và pháp luật', 'Nghĩa vụ bảo đảm thực hiện hợp đồng'] },
          { courseName: 'Luật Doanh nghiệp & Luật Đầu tư', title: 'Thành lập, Tái cấu trúc, M&A Doanh nghiệp & Pháp chế Hợp đồng Thương mại', summary: 'So sánh loại hình công ty, cơ chế biểu quyết, phá sản và phòng ngừa rủi ro hợp đồng kinh tế.', keyPoints: ['Quản trị công ty cổ phần và TNHH', 'Điều khoản bất khả kháng & phạt vi phạm', 'Trọng tài thương mại VIAC & giải quyết tranh chấp'] },
        ],
      },
    ],
  },
  {
    id: 'dh-08-khoa-hoc-su-song',
    code: '08',
    title: '08. Khoa học sự sống & Công nghệ sinh học',
    subtitle: 'Mã lĩnh vực 742 · Công nghệ sinh học, Sinh học & Tin sinh học',
    description: 'Chi tiết môn học di truyền phân tử, hóa sinh, vi sinh công nghiệp và tin sinh học.',
    majors: [
      {
        majorName: 'Ngành Công nghệ Sinh học & Tin sinh học',
        description: 'Nghiên cứu gen tái tổ hợp, công nghệ tế bào gốc, sản xuất chế phẩm sinh học và phân tích hệ gen.',
        courses: ['Sinh học tế bào nâng cao', 'Hóa sinh học (Biochemistry)', 'Vi sinh vật học công nghiệp', 'Di truyền học phân tử & Kỹ thuật di truyền', 'Công nghệ lên men (Fermentation)', 'Công nghệ tế bào động thực vật', 'Miễn dịch học ứng dụng', 'Tin sinh học (Bioinformatics) & Python sinh học'],
        topics: [
          { courseName: 'Di truyền học phân tử & Kỹ thuật di truyền', title: 'Tách dòng gen, Thiết kế Vector Plasmid, RT-PCR & Chỉnh sửa gen CRISPR', summary: 'Quy trình phòng thí nghiệm tạo sinh vật biến đổi gen và chẩn đoán phân tử.', keyPoints: ['Enzyme cắt giới hạn & nối Ligase', 'Thiết kế mồi PCR và điện di DNA', 'Cơ chế cắt DNA chính xác của CRISPR-Cas9'] },
          { courseName: 'Tin sinh học (Bioinformatics) & Python sinh học', title: 'Sắp hàng trình tự BLAST, Lắp ráp hệ gen & Dự đoán cấu trúc Protein', summary: 'Xử lý dữ liệu giải trình tự thế hệ mới (NGS) và mô phỏng phân tử (AlphaFold).', keyPoints: ['Thuật toán Needleman-Wunsch & Smith-Waterman', 'Phân tích dữ liệu FASTQ/BAM/VCF', 'Dựng cây phát sinh chủng loại phân tử'] },
        ],
      },
    ],
  },
  {
    id: 'dh-09-khoa-hoc-tu-nhien',
    code: '09',
    title: '09. Khoa học tự nhiên (Vật lí, Hóa học, Địa chất)',
    subtitle: 'Mã lĩnh vực 744 · Vật lí bán dẫn, Hóa phân tích & Khoa học Trái Đất',
    description: 'Toàn bộ các môn vật lí lý thuyết, hóa phân tích công cụ và khoa học địa chất - khí tượng.',
    majors: [
      {
        majorName: 'Ngành Vật lí Kỹ thuật, Hóa học Phân tích & Khoa học Trái Đất',
        description: 'Nghiên cứu vật liệu nano, kiểm nghiệm QA/QC sắc ký và dự báo địa chất - khí tượng.',
        courses: ['Cơ học lượng tử & Vật lí thống kê', 'Vật lí chất rắn & Linh kiện bán dẫn', 'Quang học ứng dụng & Laser', 'Hóa lượng tử & Cấu trúc phân tử', 'Hóa phân tích công cụ (HPLC, GC-MS, AAS)', 'Hóa hữu cơ tổng hợp & Hợp chất thiên nhiên', 'Địa chất đại cương & Thăm dò khoáng sản', 'Hệ thống thông tin địa lý (GIS) & Viễn thám'],
        topics: [
          { courseName: 'Vật lí chất rắn & Linh kiện bán dẫn', title: 'Lý thuyết vùng năng lượng, Chuyển tiếp P-N & Vật liệu bán dẫn Nano', summary: 'Cơ sở vật lý của diode, transistor MOSFET, pin mặt trời và cảm biến quang.', keyPoints: ['Cấu trúc tinh thể & vùng dẫn - vùng hóa trị', 'Nồng độ hạt tải & phương trình liên tục', 'Chế tạo màng mỏng PVD/CVD'] },
          { courseName: 'Hóa phân tích công cụ (HPLC, GC-MS, AAS)', title: 'Phương pháp Sắc ký lỏng hiệu năng cao (HPLC) & Phổ khối', summary: 'Phân tách định tính, định lượng vết hợp chất hữu cơ, dư lượng thuốc và kim loại nặng.', keyPoints: ['Lựa chọn pha tĩnh, pha động sắc ký', 'Chuẩn ngoại, chuẩn nội & thẩm định phương pháp', 'Kiểm soát chất lượng ISO/IEC 17025'] },
        ],
      },
    ],
  },
  {
    id: 'dh-10-toan-thong-ke',
    code: '10',
    title: '10. Toán học, Thống kê & Định phí Bảo hiểm',
    subtitle: 'Mã lĩnh vực 746 · Toán ứng dụng, Toán tin, Thống kê & Actuary',
    description: 'Danh sách đầy đủ các môn Toán cao cấp chuyên sâu, Tối ưu hóa, Xác suất thống kê và Tài chính định lượng.',
    majors: [
      {
        majorName: 'Ngành Toán ứng dụng, Toán tin, Thống kê & Khoa học Định phí (Actuary)',
        description: 'Mô hình hóa toán học, thống kê suy diễn, mật mã học và quản trị rủi ro định lượng.',
        courses: ['Giải tích hàm một biến & nhiều biến', 'Đại số tuyến tính & Đại số trừu tượng', 'Phương trình vi phân & Đạo hàm riêng (ODE/PDE)', 'Giải tích hàm & Giải tích phức', 'Xác suất nâng cao & Quá trình ngẫu nhiên', 'Thống kê toán học & Suy diễn Bayes', 'Tối ưu hóa lồi & Vận trù học (Operations Research)', 'Toán tài chính, Black-Scholes & Định phí bảo hiểm'],
        topics: [
          { courseName: 'Tối ưu hóa lồi & Vận trù học (Operations Research)', title: 'Quy hoạch tuyến tính (Simplex), Đối ngẫu, Gradient Descent & Quy hoạch động', summary: 'Giải bài toán phân bổ nguồn lực, định tuyến vận tải và tối ưu hóa trong Học máy.', keyPoints: ['Điều kiện tối ưu KKT (Karush-Kuhn-Tucker)', 'Thuật toán đơn hình & bài toán vận tải', 'Tối ưu lồi cho Machine Learning'] },
          { courseName: 'Toán tài chính, Black-Scholes & Định phí bảo hiểm', title: 'Chuyển động Brown, Bổ đề Itô, Định giá Quyền chọn & Dự phòng Bảo hiểm', summary: 'Ứng dụng giải tích ngẫu nhiên tính giá phái sinh tài chính và bảng sống Actuary.', keyPoints: ['Mô hình Black-Scholes-Merton', 'Bảng tử vong & tính phí bảo hiểm nhân thọ', 'Đo lường rủi ro VaR & Expected Shortfall'] },
        ],
      },
    ],
  },
  {
    id: 'dh-11-cntt',
    code: '11',
    title: '11. Máy tính & Công nghệ thông tin',
    subtitle: 'Mã lĩnh vực 748 · Kỹ thuật phần mềm, KHMT/AI, Dữ liệu, An toàn thông tin & Cloud',
    description: 'Liệt kê đầy đủ toàn bộ các môn học từ nền tảng đến chuyên sâu trong từng ngành nghề CNTT.',
    majors: [
      {
        majorName: 'Ngành Kỹ thuật phần mềm (Software Engineering)',
        description: 'Thiết kế, xây dựng, kiểm thử và vận hành hệ thống phần mềm quy mô lớn.',
        courses: ['Nhập môn Lập trình (C/C++/Python)', 'Cấu trúc dữ liệu và Giải thuật', 'Lập trình hướng đối tượng (OOP)', 'Cơ sở dữ liệu (SQL & NoSQL)', 'Mạng máy tính & Giao thức Internet', 'Hệ điều hành (OS)', 'Công nghệ phần mềm (SE) & Agile/Scrum', 'Kiến trúc phần mềm & Design Patterns', 'Phát triển Web & Ứng dụng Di động', 'Kiểm thử phần mềm & Đảm bảo chất lượng (QA)', 'Điện toán đám mây, Docker, Kubernetes & DevOps', 'Hệ thống phân tán & Microservices'],
        topics: [
          { courseName: 'Cấu trúc dữ liệu và Giải thuật', title: 'Cây, Bảng băm, Đồ thị & Phân tích Độ phức tạp thuật toán', summary: 'Nắm vững cấu trúc dữ liệu cốt lõi để thiết kế phần mềm hiệu năng cao.', keyPoints: ['Độ phức tạp thời gian & không gian Big-O', 'Cây cân bằng AVL, Đỏ-Đen & B-Tree', 'Thuật toán đồ thị & sắp xếp'], suggestedExamIds: ['exam-sample-dsa'] },
          { courseName: 'Kiến trúc phần mềm & Design Patterns', title: 'Clean Architecture, SOLID, Microservices & Event-Driven Systems', summary: 'Thiết kế hệ thống dễ bảo trì, mở rộng và chịu tải cao.', keyPoints: ['5 nguyên lý SOLID & 23 GoF Patterns', 'So sánh Monolith vs Microservices', 'Message Queue (Kafka/RabbitMQ) & Caching'] },
          { courseName: 'Hệ thống phân tán & Microservices', title: 'Thuật toán đồng thuận Raft, Paxos, CAP Theorem & Tính nhất quán', summary: 'Xây dựng hệ thống lưu trữ phân tán chịu lỗi cao trên nhiều nút mạng.', keyPoints: ['Định lý CAP & PACELC', 'Bầu chọn Leader & Sao chép Log trong Raft', 'Sharding & Consistent Hashing'], suggestedExamIds: ['exam-sample-raft'] },
        ],
      },
      {
        majorName: 'Ngành Khoa học máy tính, Trí tuệ nhân tạo & Khoa học dữ liệu',
        description: 'Nghiên cứu thuật toán thông minh, Học máy, Học sâu, LLM và Kỹ thuật dữ liệu lớn.',
        courses: ['Toán rời rạc & Logic suy luận', 'Xác suất thống kê cho Khoa học dữ liệu', 'Trí tuệ nhân tạo (AI Search & Planning)', 'Học máy (Machine Learning)', 'Học sâu (Deep Learning: CNN, Transformer)', 'Xử lý ngôn ngữ tự nhiên (NLP & LLM)', 'Thị giác máy tính (Computer Vision)', 'Khai phá dữ liệu & Hệ gợi ý', 'Kỹ thuật Dữ liệu lớn (Spark, Hadoop, Data Warehouse)', 'Đạo đức AI & Triển khai mô hình (MLOps)'],
        topics: [
          { courseName: 'Học máy (Machine Learning)', title: 'Hồi quy, Cây quyết định, SVM, Boosting (XGBoost) & Học không giám sát', summary: 'Xây dựng quy trình huấn luyện, lựa chọn đặc trưng và đánh giá mô hình ML.', keyPoints: ['Bias-Variance Tradeoff & Regularization', 'Gradient Boosting (XGBoost/LightGBM)', 'Phân cụm K-Means, DBSCAN & Giảm chiều PCA'] },
          { courseName: 'Học sâu (Deep Learning: CNN, Transformer)', title: 'Backpropagation, Mạng tích chập CNN, Attention & Kiến trúc Transformer/LLM', summary: 'Huấn luyện mạng nơ-ron sâu, tinh chỉnh mô hình ngôn ngữ lớn (Fine-tuning & RAG).', keyPoints: ['Cơ chế Self-Attention & Multi-Head Attention', 'Tối ưu hóa AdamW, Batch/LayerNorm', 'Kiến trúc RAG & Vector Database'] },
        ],
      },
      {
        majorName: 'Ngành An toàn thông tin, Hệ thống thông tin & Mạng Cloud',
        description: 'Bảo mật hệ thống, phân tích nghiệp vụ ERP/BA và hạ tầng mạng đám mây.',
        courses: ['Mật mã học & An ninh mạng', 'An toàn Ứng dụng Web & Di động (OWASP)', 'Kiểm thử xâm nhập (Penetration Testing)', 'Điều tra số & Ứng cứu sự cố (DFIR / SOC)', 'Phân tích thiết kế Hệ thống thông tin (UML/BPMN)', 'Hệ thống hoạch định nguồn lực doanh nghiệp (ERP)', 'Quản trị mạng Cisco & Mạng định nghĩa bằng phần mềm (SDN)', 'Kiến trúc Hạ tầng Đám mây (AWS / GCP / Azure) & SRE'],
        topics: [
          { courseName: 'An toàn Ứng dụng Web & Di động (OWASP)', title: 'Phòng chống OWASP Top 10: SQL Injection, XSS, CSRF, SSRF & Xác thực JWT/OAuth2', summary: 'Phát hiện và vá triệt để các lỗ hổng bảo mật phổ biến trên ứng dụng Web/API.', keyPoints: ['Parameterized Queries chống SQLi', 'Content Security Policy & Sanitization chống XSS', 'Cơ chế OAuth 2.0, OIDC & RBAC'] },
          { courseName: 'Phân tích thiết kế Hệ thống thông tin (UML/BPMN)', title: 'Phân tích nghiệp vụ (BA), Sơ đồ BPMN, Use Case, ERD & Triển khai ERP', summary: 'Chuyển hóa quy trình vận hành doanh nghiệp thành đặc tả hệ thống phần mềm chuẩn.', keyPoints: ['Viết User Story & Acceptance Criteria', 'Vẽ sơ đồ quy trình nghiệp vụ BPMN 2.0', 'Chuẩn hóa cơ sở dữ liệu 3NF'] },
        ],
      },
    ],
  },
  {
    id: 'dh-12-cong-nghe-ky-thuat',
    code: '12',
    title: '12. Công nghệ kỹ thuật (Cơ khí, Điện, Ô tô, Hóa)',
    subtitle: 'Mã lĩnh vực 751 · Triển khai sản xuất, CNC, Tự động hóa & Xe điện',
    description: 'Chi tiết môn học công nghệ chế tạo, mạch điều khiển PLC và công nghệ ô tô hiện đại.',
    majors: [
      {
        majorName: 'Ngành Công nghệ Kỹ thuật Cơ khí, Điện – Điện tử & Ô tô (EV)',
        description: 'Gia công chính xác, tự động hóa dây chuyền công nghiệp và chẩn đoán hệ thống ô tô - xe điện.',
        courses: ['Vẽ kỹ thuật & Thiết kế CAD 3D (SolidWorks/AutoCAD)', 'Sức bền vật liệu & Nguyên lý máy', 'Công nghệ chế tạo máy & Lập trình CNC', 'Mạch điện & Điện tử công suất', 'Kỹ thuật Vi điều khiển & Nhúng (ARM/STM32)', 'Điều khiển lập trình PLC & SCADA', 'Kết cấu Ô tô & Hệ thống truyền động xe điện (EV)', 'An toàn lao động & Quản lý bảo trì TPM'],
        topics: [
          { courseName: 'Điều khiển lập trình PLC & SCADA', title: 'Lập trình Ladder/SCL Siemens S7-1200/1500, Mạng Modbus/Profinet & HMI', summary: 'Thiết kế tủ điều khiển dây chuyền tự động hóa và giao diện giám sát SCADA.', keyPoints: ['Cấu trúc phần cứng PLC & I/O số/tương tự', 'Điều khiển PID biến tần động cơ', 'Giao tiếp công nghiệp OPC UA / Modbus TCP'] },
          { courseName: 'Kết cấu Ô tô & Hệ thống truyền động xe điện (EV)', title: 'Hệ thống Quản lý Pin (BMS), Động cơ đồng bộ nam châm vĩnh cửu & Chẩn đoán OBD-II', summary: 'Phân tích mạch cao áp trên xe điện, hệ thống phanh ABS/ESP và chẩn đoán lỗi.', keyPoints: ['Cấu trúc pack pin Lithium-ion & BMS', 'Biến tần Inverter 3 pha cho xe điện', 'Mạng truyền thông CAN Bus trên ô tô'] },
        ],
      },
    ],
  },
  {
    id: 'dh-13-ky-thuat',
    code: '13',
    title: '13. Kỹ thuật chuyên sâu (Engineering R&D)',
    subtitle: 'Mã lĩnh vực 752 · Cơ điện tử, Robotics, Thiết kế Vi mạch IC, Viễn thông & Hàng không',
    description: 'Danh sách môn học chuyên sâu cho kỹ sư nghiên cứu và thiết kế hệ thống.',
    majors: [
      {
        majorName: 'Ngành Kỹ thuật Cơ điện tử, Robotics, Điện tử Viễn thông & Thiết kế Vi mạch (IC)',
        description: 'Thiết kế chip bán dẫn, hệ thống robot thông minh, xử lý tín hiệu và mạng viễn thông.',
        courses: ['Giải tích mạch & Trường điện từ', 'Tín hiệu và Hệ thống (Signals & Systems)', 'Xử lý tín hiệu số (DSP)', 'Thiết kế Vi mạch số (Verilog / VHDL / FPGA)', 'Thiết kế Vi mạch tương tự (Analog IC / CMOS)', 'Lý thuyết điều khiển tự động (Hiện đại & Phi tuyến)', 'Động học & Điều khiển Robot công nghiệp', 'Hệ thống thông tin vô tuyến 5G/6G & Anten'],
        topics: [
          { courseName: 'Thiết kế Vi mạch số (Verilog / VHDL / FPGA)', title: 'Quy trình thiết kế RTL-to-GDSII, Finite State Machine & Static Timing Analysis', summary: 'Mô tả phần cứng bằng Verilog/SystemVerilog, kiểm chứng Testbench và tổng hợp trên FPGA/ASIC.', keyPoints: ['Thiết kế RTL đồng bộ & Pipeline', 'Phân tích thời gian Setup/Hold Time (STA)', 'Giao thức bus AXI4 & kiểm chứng UVM cơ bản'] },
          { courseName: 'Động học & Điều khiển Robot công nghiệp', title: 'Ma trận Denavit-Hartenberg, Động học thuận/ngược & SLAM điều hướng Robot', summary: 'Tính toán quỹ đạo cánh tay máy 6 bậc tự do và robot di động tự hành (AMR).', keyPoints: ['Biến đổi đồng nhất & Jacobian Robot', 'Lập kế hoạch quỹ đạo tránh vật cản', 'Bộ lọc Kalman (EKF) & ROS2'] },
        ],
      },
    ],
  },
  {
    id: 'dh-14-san-xuat-che-bien',
    code: '14',
    title: '14. Sản xuất, Chế biến & Dệt may - Hệ thống công nghiệp',
    subtitle: 'Mã lĩnh vực 754 · Công nghệ thực phẩm, Dệt may & Quản lý sản xuất Lean',
    description: 'Chi tiết môn học công nghệ thực phẩm, an toàn HACCP, dệt may và tối ưu nhà máy.',
    majors: [
      {
        majorName: 'Ngành Công nghệ Thực phẩm, Dệt May & Kỹ thuật Hệ thống Công nghiệp',
        description: 'Phát triển sản phẩm thực phẩm, kiểm soát chất lượng QA/QC và quản trị sản xuất tinh gọn.',
        courses: ['Hóa học thực phẩm & Hóa sinh dinh dưỡng', 'Vi sinh vật học thực phẩm', 'Quá trình & Thiết bị công nghệ thực phẩm', 'Công nghệ bảo quản & Chế biến nông sản', 'Phân tích cảm quan & Phát triển sản phẩm R&D', 'Hệ thống Quản lý Chất lượng HACCP / ISO 22000', 'Công nghệ Dệt, Nhuộm & Thiết kế dây chuyền may', 'Quản trị sản xuất Lean Six Sigma & Kaizen'],
        topics: [
          { courseName: 'Hệ thống Quản lý Chất lượng HACCP / ISO 22000', title: '7 Nguyên tắc HACCP, Xác định điểm kiểm soát tới hạn (CCP) & Truy xuất nguồn gốc', summary: 'Thiết lập hệ thống đảm bảo an toàn vệ sinh thực phẩm đạt chuẩn xuất khẩu.', keyPoints: ['Phân tích mối nguy sinh học, hóa học, vật lý', 'Thiết lập giới hạn tới hạn CCP', 'Đánh giá nội bộ FSSC 22000'] },
        ],
      },
    ],
  },
  {
    id: 'dh-15-kien-truc-xay-dung',
    code: '15',
    title: '15. Kiến trúc, Quy hoạch & Xây dựng',
    subtitle: 'Mã lĩnh vực 758 · Kiến trúc công trình, Kết cấu xây dựng, Cầu đường & BIM',
    description: 'Đầy đủ môn học đồ án kiến trúc, kết cấu bê tông cốt thép, nền móng và quản lý dự án.',
    majors: [
      {
        majorName: 'Ngành Kiến trúc, Kỹ thuật Xây dựng, Cầu đường & Kinh tế Xây dựng',
        description: 'Thiết kế kiến trúc xanh, tính toán kết cấu nhà cao tầng - hạ tầng và quản lý BIM.',
        courses: ['Cơ sở tạo hình & Nguyên lý thiết kế kiến trúc', 'Lịch sử Kiến trúc & Quy hoạch đô thị', 'Vật liệu xây dựng & Vật lý kiến trúc', 'Cơ học kết cấu & Sức bền vật liệu', 'Kết cấu Bê tông cốt thép & Kết cấu Thép', 'Cơ học đất & Nền móng công trình', 'Công nghệ mô hình thông tin công trình (BIM / Revit)', 'Đo bóc khối lượng, Dự toán & Quản lý dự án (FIDIC)'],
        topics: [
          { courseName: 'Kết cấu Bê tông cốt thép & Kết cấu Thép', title: 'Tính toán Khung, Sàn, Vách cứng Nhà cao tầng theo TCVN / Eurocode', summary: 'Phân tích nội lực tải trọng gió, động đất bằng ETABS/SAP2000 và bố trí cốt thép.', keyPoints: ['Cấu kiện chịu uốn, chịu nén lệch tâm', 'Kiểm tra ổn định tổng thể & chuyển vị đỉnh', 'Thiết kế liên kết kết cấu thép'] },
          { courseName: 'Công nghệ mô hình thông tin công trình (BIM / Revit)', title: 'Quy trình BIM chuẩn ISO 19650, Phối hợp 3D Clash Detection & BIM 4D/5D', summary: 'Quản lý mô hình liên thông Kiến trúc - Kết cấu - MEP trong vòng đời dự án.', keyPoints: ['Môi trường dữ liệu chung CDE', 'Kiểm tra xung đột Navisworks', 'Xuất khối lượng tự động BIM 5D'] },
        ],
      },
    ],
  },
  {
    id: 'dh-16-nong-lam-ngu',
    code: '16',
    title: '16. Nông nghiệp, Lâm nghiệp & Thủy sản',
    subtitle: 'Mã lĩnh vực 762 · Nông nghiệp công nghệ cao, Bảo vệ thực vật, Lâm học & Thủy sản',
    description: 'Đầy đủ môn học nông học thông minh, khoa học đất, bệnh học thủy sản và lâm nghiệp bền vững.',
    majors: [
      {
        majorName: 'Ngành Nông học công nghệ cao, Lâm học & Nuôi trồng Thủy sản',
        description: 'Ứng dụng IoT nhà kính, chọn giống, quản lý dịch hại tổng hợp IPM và tín chỉ carbon rừng.',
        courses: ['Sinh lý học thực vật & Dinh dưỡng cây trồng', 'Khoa học đất & Phân bón', 'Chọn tạo giống cây trồng & Nuôi cấy mô', 'Bảo vệ thực vật & Quản lý dịch hại IPM', 'Nông nghiệp chính xác & Nhà kính IoT', 'Quản lý chất lượng nước & Dinh dưỡng thủy sản', 'Bệnh học thủy sản & An toàn sinh học', 'Lâm sinh, Kiểm kê rừng & Thị trường Tín chỉ Carbon'],
        topics: [
          { courseName: 'Nông nghiệp chính xác & Nhà kính IoT', title: 'Thủy canh tuần hoàn, Cảm biến độ ẩm EC/pH & Chuẩn VietGAP/GlobalGAP', summary: 'Thiết kế hệ thống tưới nhỏ giọt tự động và truy xuất nguồn gốc nông sản.', keyPoints: ['Pha dung dịch dinh dưỡng thủy canh EC/pH', 'Tự động hóa vi khí hậu nhà màng', 'Quy trình chứng nhận GlobalGAP'] },
        ],
      },
    ],
  },
  {
    id: 'dh-17-thu-y',
    code: '17',
    title: '17. Thú y & An toàn sinh học vật nuôi',
    subtitle: 'Mã lĩnh vực 764 · Bác sĩ Thú y lâm sàng, Dịch tễ & Vắc-xin',
    description: 'Đầy đủ các môn giải phẫu động vật, dược lý thú y, chẩn đoán hình ảnh và ngoại khoa.',
    majors: [
      {
        majorName: 'Ngành Bác sĩ Thú y (Lâm sàng & Phòng dịch)',
        description: 'Khám chữa bệnh thú nhỏ/chăn nuôi, kiểm soát dịch bệnh Zoonoses và an toàn thực phẩm.',
        courses: ['Giải phẫu & Tổ chức học động vật', 'Sinh lý học & Sinh hóa động vật', 'Vi sinh vật & Miễn dịch học thú y', 'Ký sinh trùng & Bệnh truyền nhiễm thú y', 'Dược lý học thú y', 'Chẩn đoán hình ảnh (Siêu âm, X-Quang) & Xét nghiệm', 'Bệnh nội khoa & Sản khoa thú y', 'Phẫu thuật ngoại khoa thú y & Kiểm dịch động vật'],
        topics: [
          { courseName: 'Vi sinh vật & Miễn dịch học thú y', title: 'Cơ chế phòng dịch, Lịch tiêm phòng Vắc-xin & Kháng kháng sinh', summary: 'Kiểm soát bệnh truyền lây giữa động vật và người, xét nghiệm ELISA/PCR thú y.', keyPoints: ['Thiết lập an toàn sinh học trại nuôi', 'Sử dụng kháng sinh hợp lý theo kháng sinh đồ', 'Quy trình kiểm dịch động vật'] },
        ],
      },
    ],
  },
  {
    id: 'dh-18-suc-khoe',
    code: '18',
    title: '18. Sức khỏe (Y khoa, Dược, Răng Hàm Mặt & Điều dưỡng)',
    subtitle: 'Mã lĩnh vực 772 · Y đa khoa, Dược học, Nha khoa, Điều dưỡng & Kỹ thuật y học',
    description: 'Liệt kê đầy đủ các môn Y học cơ sở, Tiền lâm sàng và Lâm sàng cho khối ngành Sức khỏe.',
    majors: [
      {
        majorName: 'Ngành Bác sĩ Y đa khoa & Răng – Hàm – Mặt',
        description: 'Đào tạo bác sĩ chẩn đoán, điều trị nội - ngoại - sản - nhi và chuyên khoa răng hàm mặt.',
        courses: ['Giải phẫu học người & Phôi thai học', 'Mô học & Sinh lý học người', 'Hóa sinh y học & Di truyền y học', 'Vi sinh - Ký sinh trùng & Miễn dịch y học', 'Giải phẫu bệnh & Sinh lý bệnh', 'Dược lý học lâm sàng', 'Triệu chứng học Nội khoa & Ngoại khoa', 'Bệnh học Nội - Ngoại - Sản - Nhi', 'Cấp cứu hồi sức tích cực (ICU) & Truyền nhiễm', 'Chỉnh nha, Nội nha & Phẫu thuật Hàm mặt'],
        topics: [
          { courseName: 'Giải phẫu học người & Phôi thai học', title: 'Giải phẫu Tim mạch, Hô hấp, Thần kinh sọ não & Hệ vận động', summary: 'Nền tảng hình thái học thiết yếu cho thăm khám lâm sàng và chẩn đoán hình ảnh.', keyPoints: ['12 đôi dây thần kinh sọ', 'Mạch vành tim & vòng tuần hoàn', 'Giải phẫu định khu ngực - bụng'] },
          { courseName: 'Bệnh học Nội - Ngoại - Sản - Nhi', title: 'Chẩn đoán và Phác đồ xử trí Tim mạch, Đái tháo đường, Hô hấp & Cấp cứu', summary: 'Tiếp cận ca bệnh lâm sàng dựa trên y học chứng cứ (Evidence-Based Medicine).', keyPoints: ['Đọc điện tâm đồ ECG cơ bản & hội chứng mạch vành', 'Phác đồ xử trí sốc phản vệ & cấp cứu ngừng tuần hoàn', 'Biện luận xét nghiệm sinh hóa - huyết học'] },
        ],
      },
      {
        majorName: 'Ngành Dược học, Điều dưỡng & Kỹ thuật Y học',
        description: 'Nghiên cứu bào chế thuốc GMP, dược lâm sàng, chăm sóc người bệnh và xét nghiệm y khoa.',
        courses: ['Hóa dược & Dược liệu học', 'Bào chế & Sinh dược học', 'Kiểm nghiệm thuốc & Tiêu chuẩn GMP/GLP', 'Dược động học & Dược lâm sàng', 'Pháp chế dược & Quản lý cung ứng thuốc', 'Điều dưỡng cơ sở & Kiểm soát nhiễm khuẩn', 'Chăm sóc người bệnh Nội - Ngoại - Cấp cứu', 'Kỹ thuật Xét nghiệm Huyết học - Sinh hóa - Hình ảnh CT/MRI'],
        topics: [
          { courseName: 'Dược động học & Dược lâm sàng', title: 'Thông số ADME, Hiệu chỉnh liều suy gan/thận & Tương tác thuốc', summary: 'Tối ưu phác đồ dùng thuốc an toàn, hiệu quả và theo dõi phản ứng có hại (ADR).', keyPoints: ['Sinh khả dụng, Thể tích phân bố & Thời gian bán thải t1/2', 'Tương tác qua hệ enzym CYP450', 'Thực hành tốt nhà thuốc GPP & cảnh giác dược'] },
        ],
      },
    ],
  },
  {
    id: 'dh-19-dich-vu-xa-hoi',
    code: '19',
    title: '19. Dịch vụ xã hội & Phát triển cộng đồng',
    subtitle: 'Mã lĩnh vực 776 · Công tác xã hội & Quản lý dự án ESG/NGO',
    description: 'Đầy đủ các môn nghiệp vụ tham vấn, quản lý ca, bảo trợ xã hội và đánh giá tác động.',
    majors: [
      {
        majorName: 'Ngành Công tác xã hội & Quản trị dự án phát triển bền vững (ESG)',
        description: 'Hỗ trợ tâm lý xã hội cá nhân - gia đình, bảo vệ trẻ em và vận hành dự án cộng đồng.',
        courses: ['Nhập môn Công tác xã hội', 'Công tác xã hội cá nhân & Quản lý ca (Case Management)', 'Công tác xã hội nhóm & Phát triển cộng đồng', 'Chính sách & Hệ thống An sinh xã hội', 'Bảo vệ trẻ em & Công tác xã hội trong bệnh viện', 'Quản trị dự án phi chính phủ (NGO)', 'Báo cáo Phát triển bền vững ESG & Trách nhiệm xã hội', 'Gây quỹ & Điều phối tình nguyện viên'],
        topics: [
          { courseName: 'Công tác xã hội cá nhân & Quản lý ca (Case Management)', title: 'Quy trình 6 bước Quản lý ca & Kết nối mạng lưới dịch vụ an sinh', summary: 'Tiếp nhận, đánh giá nhu cầu đa chiều, lập kế hoạch can thiệp và lượng giá thân chủ.', keyPoints: ['Thăm nhà và đánh giá rủi ro thân chủ', 'Phối hợp liên ngành Y tế - Pháp lý - Giáo dục', 'Lượng giá sau can thiệp'] },
        ],
      },
    ],
  },
  {
    id: 'dh-20-du-lich-the-thao',
    code: '20',
    title: '20. Du lịch, Khách sạn, Nhà hàng & Thể thao',
    subtitle: 'Mã lĩnh vực 781 · Quản trị lữ hành, Hospitality F&B & Huấn luyện thể thao',
    description: 'Chi tiết môn học điều hành tour, quản trị doanh thu khách sạn và y sinh học thể thao.',
    majors: [
      {
        majorName: 'Ngành Quản trị Du lịch – Lữ hành, Khách sạn 5 sao & Thể thao',
        description: 'Điều hành du lịch quốc tế, quản trị buồng phòng - ẩm thực và quản lý sự kiện thể thao.',
        courses: ['Tổng quan Du lịch & Địa lí du lịch Việt Nam', 'Nghiệp vụ Hướng dẫn & Thiết kế Tour', 'Điều hành Lữ hành & Đặt giữ chỗ (GDS)', 'Nghiệp vụ Tiền sảnh (Front Office) & Buồng phòng', 'Quản trị Ẩm thực (F&B) & Kiểm soát chi phí', 'Quản trị Doanh thu Khách sạn (Revenue Management)', 'Sinh lý học & Dinh dưỡng Thể dục thể thao', 'Tổ chức Sự kiện MICE & Giải đấu Thể thao'],
        topics: [
          { courseName: 'Quản trị Doanh thu Khách sạn (Revenue Management)', title: 'Tối ưu Công suất phòng (OCC), ADR, RevPAR & Chiến lược Giá động', summary: 'Quản lý kênh OTA, dự báo nhu cầu mùa vụ và nâng cao trải nghiệm khách lưu trú.', keyPoints: ['Tính toán chỉ số RevPAR, GOPPAR', 'Chiến lược Overbooking & Channel Manager', 'Tiêu chuẩn phục vụ 5 sao'] },
        ],
      },
    ],
  },
  {
    id: 'dh-21-moi-truong',
    code: '21',
    title: '21. Môi trường & Bảo vệ tài nguyên bền vững',
    subtitle: 'Mã lĩnh vực 785 · Kỹ thuật môi trường, ĐTM, Net-Zero & An toàn HSE',
    description: 'Chi tiết môn học công nghệ xử lý nước - khí thải, kiểm kê khí nhà kính và quản trị HSE.',
    majors: [
      {
        majorName: 'Ngành Quản lý Tài nguyên Môi trường, Kỹ thuật Môi trường & HSE',
        description: 'Thiết kế hệ thống xử lý chất thải, lập báo cáo ĐTM và quản trị an toàn sức khỏe nghề nghiệp.',
        courses: ['Hóa học môi trường & Vi sinh vật môi trường', 'Quan trắc & Phân tích chất lượng môi trường', 'Công nghệ xử lý Nước cấp & Nước thải', 'Công nghệ xử lý Khí thải & Chất thải rắn', 'Đánh giá tác động môi trường (ĐTM)', 'Luật Môi trường & Hệ thống ISO 14001', 'Kiểm kê Khí nhà kính (ISO 14064) & Kinh tế tuần hoàn', 'Quản trị An toàn – Sức khỏe – Môi trường (HSE / ISO 45001)'],
        topics: [
          { courseName: 'Công nghệ xử lý Nước cấp & Nước thải', title: 'Quy trình Sinh học Bùn hoạt tính (Aerotank, AAO, MBR) & Tiêu chuẩn QCVN', summary: 'Tính toán công trình xử lý nước thải sinh hoạt và công nghiệp đạt quy chuẩn xả thải.', keyPoints: ['Thông số BOD5, COD, TSS, Nitơ, Phốt pho', 'Thiết kế bể lắng, bể lọc & AAO/MBR', 'Vận hành hệ thống xử lý bùn thải'] },
        ],
      },
    ],
  },
  {
    id: 'dh-22-an-ninh-quoc-phong',
    code: '22',
    title: '22. An ninh, Quốc phòng & Phòng cháy chữa cháy',
    subtitle: 'Mã lĩnh vực 786 · An ninh mạng quốc gia, Kỹ thuật PCCC & Khoa học quân sự',
    description: 'Chi tiết môn học nghiệp vụ bảo vệ an ninh hạ tầng, thẩm duyệt PCCC và chỉ huy kỹ thuật.',
    majors: [
      {
        majorName: 'Ngành An ninh mạng, Kỹ thuật PCCC & Cứu nạn cứu hộ',
        description: 'Bảo vệ hạ tầng thông tin trọng yếu, thiết kế hệ thống phòng cháy chữa cháy và cứu hộ.',
        courses: ['Pháp luật về An ninh quốc gia & An ninh mạng', 'Điều tra số & Truy vết tội phạm công nghệ cao', 'Bảo vệ Hạ tầng thông tin trọng yếu', 'Lý thuyết Cháy nổ & Thủy lực PCCC', 'Hệ thống Báo cháy & Chữa cháy tự động (Sprinkler)', 'Thẩm duyệt Thiết kế PCCC nhà cao tầng & nhà xưởng', 'Chiến thuật Chữa cháy & Cứu nạn cứu hộ', 'Hậu cần, Điều lệnh & Khoa học quân sự đại cương'],
        topics: [
          { courseName: 'Thẩm duyệt Thiết kế PCCC nhà cao tầng & nhà xưởng', title: 'Quy chuẩn QCVN 06/BXD: Khoảng cách ngăn cháy, Thoát nạn & Cấp nước PCCC', summary: 'Tính toán lưu lượng nước chữa cháy, áp suất buồng thang hút khói và lối thoát hiểm.', keyPoints: ['Bậc chịu lửa công trình & khoang cháy', 'Thiết kế hệ thống Sprinkler & màng ngăn cháy', 'Tính toán thông gió hút khói hành lang'] },
        ],
      },
    ],
  },
];

function normalizeCourseKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function buildUniversityCatalog(): {
  sections: NotebookSection[];
  subjects: NotebookSubject[];
  topics: NotebookTopic[];
} {
  const sections: NotebookSection[] = [];
  const subjects: NotebookSubject[] = [];
  const topics: NotebookTopic[] = [];

  const expandedFields = expandUniversityMajors(UNIVERSITY_FIELDS);

  for (const field of expandedFields) {
    sections.push({
      id: field.id,
      group: 'university',
      code: field.code,
      title: field.title,
      subtitle: field.subtitle,
      description: field.description,
      careerHighlights: field.majors.map((m) => m.majorName),
    });

    for (let mIdx = 0; mIdx < field.majors.length; mIdx++) {
      const major = field.majors[mIdx];
      const subjectId = `${field.id}-maj-${mIdx + 1}-${slugifyVi(major.majorName).slice(0, 20)}`;

      const majorTopics: NotebookTopic[] = [];
      const courseTopicCounts = new Map<string, number>();

      for (let tIdx = 0; tIdx < major.topics.length; tIdx++) {
        const t = major.topics[tIdx];
        const key = normalizeCourseKey(t.courseName);
        courseTopicCounts.set(key, (courseTopicCounts.get(key) ?? 0) + 1);

        majorTopics.push({
          id: `${subjectId}-top-${tIdx + 1}`,
          subjectId,
          sectionId: field.id,
          group: 'university',
          title: t.title,
          levelLabel: 'Đại học · Chuyên đề Chuyên sâu',
          courseName: t.courseName,
          summary: t.summary,
          keyPoints:
            t.keyPoints.length >= 4
              ? t.keyPoints
              : [
                  ...t.keyPoints,
                  `Phân tích bài toán & quy trình thực hành chuẩn môn ${t.courseName}`,
                  `Hệ thống câu hỏi kiểm tra đánh giá năng lực (CLO) thuộc ${major.majorName}`,
                ],
          suggestedExamIds: t.suggestedExamIds,
          isBuiltIn: true,
        });
      }

      // Đảm bảo mỗi môn học (course) trong danh sách ngành & chuyên ngành đều có đủ 6 học phần chi tiết
      for (let cIdx = 0; cIdx < major.courses.length; cIdx++) {
        const courseName = major.courses[cIdx];
        const key = normalizeCourseKey(courseName);
        const existingCount = courseTopicCounts.get(key) ?? 0;
        const supplemental = buildSupplementalCourseModules({
          subjectId,
          sectionId: field.id,
          fieldTitle: field.title,
          majorName: major.majorName,
          courseName,
          courseIndex: cIdx,
          existingCount,
        });
        majorTopics.push(...supplemental);
      }

      subjects.push({
        id: subjectId,
        sectionId: field.id,
        group: 'university',
        title: major.majorName,
        subtitle: `${major.courses.length} môn học chuyên ngành · Đại học`,
        description: major.description,
        courses: major.courses,
        badgeText: `${major.courses.length} môn · ${majorTopics.length} chuyên đề`,
      });

      topics.push(...majorTopics);
    }
  }

  return { sections, subjects, topics };
}

