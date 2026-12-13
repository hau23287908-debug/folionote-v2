import type {
  NotebookSection,
  NotebookSubject,
  NotebookTopic,
} from '../../types/app';
import { slugifyVi } from './helpers';
import { enrichGradeSpecs } from './gradesExpansion';

const ALL_22_CAREER_FIELDS = [
  '01. Khoa học giáo dục & Đào tạo giáo viên',
  '02. Nghệ thuật & Thiết kế',
  '03. Nhân văn & Ngôn ngữ',
  '04. Khoa học xã hội & Hành vi',
  '05. Báo chí & Truyền thông',
  '06. Kinh doanh, Tài chính & Kế toán',
  '07. Pháp luật',
  '08. Khoa học sự sống & Sinh học',
  '09. Khoa học tự nhiên (Lý, Hóa, Địa chất)',
  '10. Toán & Thống kê',
  '11. Máy tính & Công nghệ thông tin',
  '12. Công nghệ kỹ thuật',
  '13. Kỹ thuật chuyên sâu',
  '14. Sản xuất & Chế biến',
  '15. Kiến trúc & Xây dựng',
  '16. Nông, Lâm nghiệp & Thủy sản',
  '17. Thú y',
  '18. Sức khỏe (Y khoa, Dược, Nha khoa, Điều dưỡng)',
  '19. Dịch vụ xã hội',
  '20. Du lịch, Khách sạn & Thể thao',
  '21. Môi trường & Bảo vệ tài nguyên',
  '22. An ninh & Quốc phòng',
];

interface TopicItem {
  title: string;
  levelLabel: string;
  summary: string;
  keyPoints: string[];
}

interface SubjectTopicsSpec {
  subjectTitle: string;
  subtitle: string;
  description: string;
  topics: TopicItem[];
}

function getGrade10Specs(): SubjectTopicsSpec[] {
  return [
    {
      subjectTitle: 'Toán Lớp 10',
      subtitle: 'Môn học bắt buộc · THPT (GDPT 2018 — 12 chuyên đề chia nhỏ)',
      description: 'Chia nhỏ toàn bộ các chương Đại số, Tổ hợp - Xác suất, Thống kê và Hình học Oxy - Conic Lớp 10.',
      topics: [
        {
          title: 'Toán 10 - CĐ 01: Mệnh đề toán học, Mệnh đề chứa biến & Phép suy luận với ∀, ∃',
          levelLabel: 'Cơ bản',
          summary: 'Mệnh đề phủ định, kéo theo P ⇒ Q, đảo, tương đương P ⇔ Q và chứng minh phản chứng.',
          keyPoints: [
            'Lập mệnh đề phủ định với lượng từ ∀ (với mọi) ↔ ∃ (tồn tại)',
            'Phân biệt điều kiện cần (Q) và điều kiện đủ (P) trong mệnh đề P ⇒ Q',
            'Nhận diện mệnh đề đúng/sai qua phản ví dụ cụ thể',
            'Kỹ thuật chứng minh định lý bằng phương pháp phản chứng',
            'Ứng dụng suy luận logic vào câu hỏi Đúng/Sai chuẩn đề thi mới',
          ],
        },
        {
          title: 'Toán 10 - CĐ 02: Tập hợp, Các phép toán Giao - Hợp - Hiệu & Biểu đồ Ven',
          levelLabel: 'Cơ bản',
          summary: 'Tập con, tập rỗng, phép toán trên khoảng/đoạn/nửa khoảng trục số và bài toán đếm Biểu đồ Ven.',
          keyPoints: [
            'Biểu diễn tập hợp bằng liệt kê, chỉ ra tính chất đặc trưng & ký hiệu khoảng (a; b), [a; b]',
            'Thực hiện chính xác phép hợp (A ∪ B), giao (A ∩ B), hiệu (A \\ B) & phần bù C_E(A)',
            'Bài toán tìm tham số m để A ⊂ B, A ∩ B = ∅ hoặc A ∩ B chứa đúng k phần tử nguyên',
            'Công thức lực lượng tập hợp: |A ∪ B| = |A| + |B| - |A ∩ B| & mở rộng 3 tập hợp',
            'Giải bài toán thực tế đếm nhóm sở thích/học sinh bằng Biểu đồ Ven',
          ],
        },
        {
          title: 'Toán 10 - CĐ 03: Bất phương trình & Hệ Bất phương trình Bậc nhất Hai ẩn (Tối ưu Tuyến tính)',
          levelLabel: 'Nâng cao',
          summary: 'Biểu diễn miền nghiệm đa giác trên Oxy và tìm GTLN/GTNN hàm mục tiêu F = αx + βy tại các đỉnh.',
          keyPoints: [
            'Xác định nửa mặt phẳng nghiệm của ax + by ≤ c bằng thử điểm gốc O(0; 0)',
            'Tìm giao điểm các đường biên xác định đa giác miền nghiệm của hệ BPT',
            'Định lý quy hoạch tuyến tính: F(x, y) = αx + βy đạt cực trị tại một trong các đỉnh đa giác miền nghiệm',
            'Mô hình hóa bài toán sản xuất tối ưu lợi nhuận, pha trộn thức ăn, tiết kiệm chi phí vận tải',
            'Kiểm tra điều kiện nguyên dương (x, y ∈ N) khi bài toán yêu cầu số sản phẩm nguyên',
          ],
        },
        {
          title: 'Toán 10 - CĐ 04: Hàm số, Tập xác định, Đơn điệu & Hàm số Bậc hai y = ax² + bx + c',
          levelLabel: 'Cơ bản',
          summary: 'Tìm tập xác định chứa căn/mẫu, xét đồng biến nghịch biến, lập BBT Parabol và bài toán quỹ đạo ném.',
          keyPoints: [
            'Điều kiện xác định hàm phân thức, căn chẵn ở tử/mẫu và hàm cho bởi nhiều công thức',
            'Xét tính đồng biến, nghịch biến bằng tỉ số (f(x₁) - f(x₂))/(x₁ - x₂)',
            'Tọa độ đỉnh I(-b/(2a); -Δ/(4a)), trục đối xứng x = -b/(2a) & bảng biến thiên Parabol',
            'Tìm hàm bậc hai qua điểm, có đỉnh cho trước hoặc min/max trên đoạn [α, β]',
            'Ứng dụng Parabol giải bài toán cổng vòm, cầu dây văng, ném bóng và tối đa doanh thu',
          ],
        },
        {
          title: 'Toán 10 - CĐ 05: Dấu Tam thức Bậc hai, BPT Bậc hai & Phương trình Quy về Bậc hai',
          levelLabel: 'Nâng cao',
          summary: 'Định lý dấu tam thức, tham số m cho f(x) ≥ 0 ∀x ∈ R và giải PT chứa căn √f(x) = g(x) / √g(x).',
          keyPoints: [
            'Xét dấu f(x) = ax² + bx + c dựa vào dấu của a và biệt thức Δ (hoặc Δ\')',
            'Điều kiện tam thức luôn dương ∀x ∈ R: a > 0 và Δ < 0 (lưu ý xét a = 0 khi a chứa m)',
            'Cô lập tham số m tìm cực trị để BPT đúng với mọi x ∈ [α, β]',
            'Giải phương trình vô tỉ √f(x) = √g(x) (chỉ cần chọn 1 điều kiện ≥ 0) & √f(x) = g(x) (điều kiện g(x) ≥ 0)',
            'Kiểm tra nghiệm ngoại lai bằng thế trực tiếp hoặc phép biến đổi hệ quả',
          ],
        },
        {
          title: 'Toán 10 - CĐ 06: Giá trị Lượng giác 0°–180° & Hệ thức lượng trong Tam giác',
          levelLabel: 'Cơ bản',
          summary: 'Tính chất góc bù/phụ, Định lý Côsin, Định lý Sin, các công thức diện tích S và đo đạc thực tế.',
          keyPoints: [
            'Giá trị lượng giác góc tù 90° < α ≤ 180° (sin > 0; cos, tan, cot < 0) & hệ thức cơ bản sin²α + cos²α = 1',
            'Định lý Côsin a² = b² + c² - 2bc cos A suy ra công thức tính góc & độ dài trung tuyến m_a',
            'Định lý Sin a/sin A = b/sin B = c/sin C = 2R & tính bán kính ngoại tiếp R',
            '5 công thức diện tích tam giác: ½ah_a, ½bc sin A, abc/(4R), pr, Heron √(p(p-a)(p-b)(p-c))',
            'Ứng dụng giải bài toán giác kế đo chiều cao tháp, khoảng cách giữa hai điểm không tới được',
          ],
        },
        {
          title: 'Toán 10 - CĐ 07: Vectơ, Phép toán Vectơ, Phân tích Vectơ & Tích vô hướng',
          levelLabel: 'Nâng cao',
          summary: 'Quy tắc 3 điểm, hình bình hành, trọng tâm tam giác, tích vô hướng a·b và bài toán quỹ tích - cực trị.',
          keyPoints: [
            'Quy tắc cộng 3 điểm, quy tắc hiệu, quy tắc trung điểm I & trọng tâm G (GA + GB + GC = 0)',
            'Biểu diễn vectơ bất kỳ qua hai vectơ không cùng phương & chứng minh 3 điểm thẳng hàng',
            'Tích vô hướng a·b = |a||b| cos(a, b) = x₁x₂ + y₁y₂ ứng dụng chứng minh vuông góc',
            'Tìm tập hợp điểm (đường trung trực, đường tròn) từ đẳng thức môđun vectơ',
            'Cực trị độ dài |m MA + n MB + p MC| bằng kỹ thuật chèn điểm tâm tỉ cự',
          ],
        },
        {
          title: 'Toán 10 - CĐ 08: Tọa độ Oxy: Đường thẳng, Góc, Khoảng cách & Đường tròn',
          levelLabel: 'Nâng cao',
          summary: 'Phương trình tham số/tổng quát đường thẳng, khoảng cách d(M, Δ), phương trình đường tròn và tiếp tuyến.',
          keyPoints: [
            'Chuyển đổi giữa VTPT n(a; b) và VTCP u(-b; a), viết PT đường thẳng đi qua điểm - song song - vuông góc',
            'Vị trí tương đối hai đường thẳng, công thức góc cos φ & khoảng cách d(M, Δ) = |ax₀+by₀+c|/√(a²+b²)',
            'Nhận diện tâm I(a; b) và bán kính R từ phương trình khai triển x² + y² - 2ax - 2by + c = 0',
            'Viết phương trình tiếp tuyến đường tròn tại điểm M₀, đi qua điểm A hoặc song song/vuông góc đường thẳng d',
            'Tìm giao điểm đường thẳng và đường tròn (độ dài dây cung L = 2√(R² - d²))',
          ],
        },
        {
          title: 'Toán 10 - CĐ 09: Ba đường Conic (Elip, Hypebol, Parabol) & Ứng dụng Thực tế',
          levelLabel: 'Nâng cao',
          summary: 'Phương trình chính tắc, tiêu điểm, tiêu cự, bán kính qua tiêu và ứng dụng gương Parabol/quỹ đạo.',
          keyPoints: [
            'Elip x²/a² + y²/b² = 1 (a² = b² + c²): định nghĩa MF₁ + MF₂ = 2a, tiêu điểm F₁(-c;0), F₂(c;0)',
            'Hypebol x²/a² - y²/b² = 1 (c² = a² + b²): định nghĩa |MF₁ - MF₂| = 2a, tiệm cận y = ±(b/a)x',
            'Parabol y² = 2px (p > 0): tiêu điểm F(p/2; 0), đường chuẩn Δ: x = -p/2 & MF = x_M + p/2',
            'Công thức tâm sai e = c/a (Elip e < 1, Hypebol e > 1, Parabol e = 1)',
            'Ứng dụng phản xạ âm thanh Elip, định vị GPS Hypebol và chảo thu sóng Parabol',
          ],
        },
        {
          title: 'Toán 10 - CĐ 10: Quy tắc Đếm, Hoán vị (P_n), Chỉnh hợp (A_n^k) & Tổ hợp (C_n^k)',
          levelLabel: 'Nâng cao',
          summary: 'Phân biệt quy tắc cộng/nhân, đếm số tự nhiên, chia nhóm, hoán vị vòng quanh và bài toán có ràng buộc.',
          keyPoints: [
            'Phân biệt chính xác Quy tắc cộng (phân chia trường hợp rời nhau) và Quy tắc nhân (các bước liên tiếp)',
            'Phân biệt Chỉnh hợp A_n^k (có thứ tự) và Tổ hợp C_n^k (không phân biệt thứ tự)',
            'Bài toán đếm số tự nhiên chẵn/lẻ, chia hết 2, 3, 5, 9, chữ số đôi một khác nhau (lưu ý chữ số đầu ≠ 0)',
            'Kỹ thuật vách ngăn (Buộc nhóm cạnh nhau / Chèn vào khe trống không đứng cạnh nhau)',
            'Phương pháp đếm gián tiếp (Phần bù) khi bài toán hỏi "ít nhất một..."',
          ],
        },
        {
          title: 'Toán 10 - CĐ 11: Nhị thức Newton & Khai triển Đa thức Tổng quát',
          levelLabel: 'Nâng cao',
          summary: 'Khai triển (a+b)^n (n=4, 5 trong SGK mới và mở rộng n), tìm số hạng chứa x^k và tính tổng hệ số C_n^k.',
          keyPoints: [
            'Công thức số hạng tổng quát T_{k+1} = C_n^k · a^{n-k} · b^k trong khai triển (a + b)^n',
            'Tìm hệ số của x^m trong tích hai đa thức (1 + x)^p · (2 - x)^q hoặc tam thức (1 + x + x²)^n',
            'Tính tổng hệ số bằng thay giá trị đặc biệt x = 1, x = -1: C_n^0 + C_n^1 + ... + C_n^n = 2^n',
            'Tìm hệ số lớn nhất trong khai triển (a + b)^n bằng giải bất phương trình a_k ≥ a_{k-1}, a_k ≥ a_{k+1}',
            'Chứng minh đẳng thức tổ hợp bằng khai triển (1 + x)^n',
          ],
        },
        {
          title: 'Toán 10 - CĐ 12: Xác suất Cổ điển & Các số đặc trưng Xu thế trung tâm - Phân tán',
          levelLabel: 'Cơ bản',
          summary: 'Tính xác suất P(A) = n(A)/n(Ω), sử dụng biến cố đối và thống kê mẫu số liệu không ghép nhóm.',
          keyPoints: [
            'Xác định đúng không gian mẫu Ω, số kết quả thuận lợi n(A) & biến cố đối P(Ā) = 1 - P(A)',
            'Tính xác suất các biến cố độc lập/xung khắc đơn giản trong chọn ngẫu nhiên thẻ/bi/người',
            'Tính số trung bình x̄, trung vị M_e, tứ phân vị Q₁, Q₂, Q₃ & mốt M_o của mẫu số liệu',
            'Tính khoảng biến thiên R, khoảng tứ phân vị Δ_Q = Q₃ - Q₁, phương sai s² & độ lệch chuẩn s',
            'Phát hiện giá trị ngoại lệ (Outlier) nằm ngoài [Q₁ - 1.5Δ_Q ; Q₃ + 1.5Δ_Q]',
          ],
        },
      ],
    },
    {
      subjectTitle: 'Ngữ văn Lớp 10',
      subtitle: 'Môn học bắt buộc · THPT',
      description: 'Chia nhỏ các chuyên đề Thần thoại - Sử thi, Thơ Đường luật, Chèo/Tuồng, Nguyễn Trãi và Nghị luận.',
      topics: [
        { title: 'Chuyên đề 1: Thần thoại & Sử thi anh hùng (Đăm Săn, Ô-đi-xê)', levelLabel: 'Cơ bản', summary: 'Không gian - thời gian sử thi và hình tượng người anh hùng cộng đồng.', keyPoints: ['Đặc trưng thần thoại suy nguyên', 'Nghệ thuật phóng đại sử thi', 'Viết văn bản nghị luận phân tích tác phẩm tự sự'] },
        { title: 'Chuyên đề 2: Thơ Đường luật & Thơ Hai-cư (Cảm xúc mùa thu, Thu hứng)', levelLabel: 'Cơ bản', summary: 'Niêm, luật, đối, cấu tứ hàm súc và nhãn tự trong thơ cổ điển phương Đông.', keyPoints: ['Quy tắc luật bằng trắc & đối trong thất ngôn bát cú', 'Ý tại ngôn ngoại trong thơ Hai-cư', 'Phân tích bức tranh tâm cảnh'] },
        { title: 'Chuyên đề 3: Kịch bản Chèo, Tuồng truyền thống (Thị Mầu, Xuy Vân)', levelLabel: 'Cơ bản', summary: 'Ngôn ngữ sân khấu dân gian, xung đột kịch và tiếng cười trào phúng nhân văn.', keyPoints: ['Đặc trưng tích trò Chèo và Tuồng', 'Xung đột giữa khát vọng cá nhân và lễ giáo', 'Diễn xuất & đối thoại sân khấu'] },
        { title: 'Chuyên đề 4: Tác gia Nguyễn Trãi (Bình Ngô đại cáo & Thơ Nôm Quốc âm)', levelLabel: 'Nâng cao', summary: 'Tư tưởng nhân nghĩa, kết cấu hùng văn chính luận và vẻ đẹp tâm hồn Ức Trai.', keyPoints: ['Kết cấu 4 phần Bình Ngô đại cáo', 'Lý lẽ sắc bén kết hợp cảm xúc hào sảng', 'Vẻ đẹp tiếng Việt trong Quốc âm thi tập'] },
        { title: 'Chuyên đề 5: Tiểu thuyết & Truyện ngắn Hiện đại + Thực hành Tiếng Việt', levelLabel: 'Nâng cao', summary: 'Điểm nhìn trần thuật, lỗi dùng từ - trật tự từ và văn bản thông tin tổng hợp.', keyPoints: ['Sửa lỗi dùng từ Hán Việt & câu sai logic', 'Phân tích nhân vật qua chi tiết tâm lý', 'Viết báo cáo kết quả nghiên cứu có trích dẫn'] },
      ],
    },
    {
      subjectTitle: 'Ngoại ngữ 1 (Tiếng Anh) Lớp 10',
      subtitle: 'Môn học bắt buộc · THPT (Global Success)',
      description: 'Toàn bộ chuyên đề ngữ pháp, từ vựng và 4 kỹ năng theo 10 Unit chủ điểm Lớp 10.',
      topics: [
        { title: 'Chuyên đề 1: Family Life & Humans and the Environment (Present Tenses & Passive)', levelLabel: 'Cơ bản', summary: 'Thì Hiện tại đơn vs Tiếp diễn, tương lai will/be going to và Câu bị động.', keyPoints: ['Chủ đề phân công việc nhà & sống xanh', 'Be going to vs Will dự đoán có căn cứ', 'Câu bị động ở thì tương lai và hiện tại'] },
        { title: 'Chuyên đề 2: Music & Community (Compound Sentences, Gerunds & To-Infinitives)', levelLabel: 'Cơ bản', summary: 'Câu ghép với FANBOYS, động từ theo sau bởi V-ing/To-V và quá khứ tiếp diễn.', keyPoints: ['So sánh When vs While trong quá khứ', 'Động từ V-ing vs To-infinitive', 'Viết đoạn văn về hoạt động tình nguyện'] },
        { title: 'Chuyên đề 3: Inventions & Gender Equality (Present Perfect & Modal Passive)', levelLabel: 'Nâng cao', summary: 'Hiện tại hoàn thành với phát minh công nghệ và bị động của động từ khuyết thiếu.', keyPoints: ['Since, For, Just, Already trong Present Perfect', 'Modal verbs + be + V3/ed', 'So sánh hơn - nhất với tính từ dài/ngắn'] },
        { title: 'Chuyên đề 4: New Ways to Learn & Ecotourism (Relative Clauses & Conditionals)', levelLabel: 'Nâng cao', summary: 'Mệnh đề quan hệ xác định/không xác định, câu điều kiện loại 1 & 2 và tường thuật.', keyPoints: ['Phân biệt Defining & Non-defining relative clauses', 'Conditionals type 1 & 2 viết lại câu', 'Reported speech lời khuyên & đề nghị'] },
      ],
    },
    {
      subjectTitle: 'Vật lí Lớp 10 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Tự nhiên · THPT',
      description: 'Chia nhỏ toàn bộ 7 chương Động học, Động lực học, Công - Năng lượng, Động lượng và Chuyển động tròn.',
      topics: [
        { title: 'Chuyên đề 1: Sai số phép đo, Đồ thị v-t & Chuyển động thẳng biến đổi đều', levelLabel: 'Cơ bản', summary: 'Tính sai số tuyệt đối/tỉ đối, gia tốc, quãng đường và sự rơi tự do.', keyPoints: ['Độ dịch chuyển vs Quãng đường', 'Đồ thị (x-t) và (v-t) tìm gia tốc', 'Chuyển động rơi tự do & ném ngang, ném xiên'] },
        { title: 'Chuyên đề 2: Ba định luật Newton, Lực ma sát, Lực đẩy Archimedes & Cân bằng lực', levelLabel: 'Nâng cao', summary: 'Phân tích lực trên mặt phẳng nghiêng, lực căng dây và điều kiện cân bằng mômen lực.', keyPoints: ['Định luật II Newton cho hệ vật liên kết', 'Lực ma sát trượt, ma sát nghỉ & lực cản', 'Quy tắc Mômen lực & ngẫu lực'] },
        { title: 'Chuyên đề 3: Công cơ học, Công suất, Động năng, Thế năng & Bảo toàn Cơ năng', levelLabel: 'Nâng cao', summary: 'Định lý động năng, cơ năng trong trọng trường và hiệu suất máy cơ.', keyPoints: ['Công của lực không đổi & định lý động năng', 'Bảo toàn cơ năng khi bỏ qua ma sát', 'Độ biến thiên cơ năng khi có lực ma sát'] },
        { title: 'Chuyên đề 4: Động lượng, Xung lượng của lực & Bảo toàn Động lượng (Va chạm)', levelLabel: 'Nâng cao', summary: 'Phân tích va chạm đàn hồi, va chạm mềm, chuyển động bằng phản lực và độ giật súng.', keyPoints: ['Liên hệ F·Δt = Δp', 'Va chạm đàn hồi 1D & va chạm mềm', 'Chuyển động tên lửa & bài toán đạn nổ'] },
        { title: 'Chuyên đề 5: Chuyển động tròn đều, Tốc độ góc, Gia tốc hướng tâm & Biến dạng vật rắn', levelLabel: 'Nâng cao', summary: 'Lực hướng tâm trên đường vòng nghiêng/cầu vồng và định luật Hooke lò xo.', keyPoints: ['Liên hệ v = ωr và a_ht = v²/r', 'Vệ tinh nhân tạo & lực hướng tâm', 'Định luật Hooke & giới hạn đàn hồi của vật rắn'] },
      ],
    },
    {
      subjectTitle: 'Hóa học Lớp 10 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Tự nhiên · THPT',
      description: 'Chia nhỏ Cấu tạo nguyên tử, Bảng tuần hoàn, Liên kết, Oxi hóa khử, Nhiệt hóa học, Tốc độ và Halogen.',
      topics: [
        { title: 'Chuyên đề 1: Cấu tạo nguyên tử, Orbital (AO) & Viết cấu hình Electron', levelLabel: 'Cơ bản', summary: 'Hạt cơ bản p, n, e, đồng vị, nguyên tử khối trung bình và quy tắc Hund - Pauli.', keyPoints: ['Hình dạng orbital s, p và ô lượng tử', 'Viết cấu hình electron s, p, d (Z = 1–36)', 'Bài toán đồng vị & phần trăm số nguyên tử'] },
        { title: 'Chuyên đề 2: Bảng tuần hoàn & Quy luật biến đổi Tính chất Nguyên tố', levelLabel: 'Cơ bản', summary: 'Chu kỳ, nhóm, bán kính nguyên tử, độ âm điện, tính kim loại - phi kim và hóa trị cao nhất.', keyPoints: ['Xác định vị trí nguyên tố từ cấu hình e', 'So sánh tính axit-bazơ của oxit và hiđroxit', 'Công thức oxit cao nhất và hợp chất khí với H'] },
        { title: 'Chuyên đề 3: Liên kết hóa học (Ion, Cộng hóa trị, Cho-nhận, Hiđro & Van der Waals)', levelLabel: 'Nâng cao', summary: 'Quy tắc Octet, công thức Lewis, độ phân cực liên kết và giải thích nhiệt độ sôi bằng liên kết H.', keyPoints: ['Vẽ công thức Lewis & liên kết σ, π', 'Phân biệt liên kết cộng hóa trị phân cực và ion', 'Ảnh hưởng liên kết hiđro đến tính tan & nhiệt độ sôi'] },
        { title: 'Chuyên đề 4: Phản ứng Oxi hóa - Khử & Cân bằng phương trình theo Thăng bằng Electron', levelLabel: 'Nâng cao', summary: 'Xác định số oxi hóa, chất khử/oxi hóa và cân bằng phản ứng phức tạp môi trường axit/kiềm.', keyPoints: ['Cân bằng phản ứng tự oxi hóa khử & nội phân tử', 'Phản ứng chứa ẩn số x, y (Fe_xO_y + HNO₃)', 'Tính toán bài toán bảo toàn electron'] },
        { title: 'Chuyên đề 5: Năng lượng Hóa học (Enthalpy tạo thành ΔfH° & Biến thiên ΔrH°)', levelLabel: 'Nâng cao', summary: 'Phản ứng tỏa nhiệt - thu nhiệt, tính ΔrH°298 theo nhiệt tạo thành và theo năng lượng liên kết Eb.', keyPoints: ['Công thức ΔrH° từ ΔfH° sản phẩm trừ chất đầu', 'Tính ΔrH° từ tổng năng lượng liên kết (Eb)', 'Dự đoán chiều hướng phản ứng thuận lợi về năng lượng'] },
        { title: 'Chuyên đề 6: Tốc độ Phản ứng (Định luật tác dụng khối lượng & Hệ số Van’t Hoff)', levelLabel: 'Cơ bản', summary: 'Các yếu tố nồng độ, áp suất, nhiệt độ, diện tích bề mặt, chất xúc tác và tính hằng số tốc độ k.', keyPoints: ['Công thức v = k·C_A^a · C_B^b', 'Quy tắc Van’t Hoff khi tăng nhiệt độ Δt', 'Vai trò chất xúc tác giảm năng lượng hoạt hóa Ea'] },
        { title: 'Chuyên đề 7: Nhóm Halogen (F₂, Cl₂, Br₂, I₂, HX & Nước Gia-ven)', levelLabel: 'Cơ bản', summary: 'Quy luật biến đổi tính oxi hóa đơn chất Halogen, tính khử ion halide X- và điều chế Clo.', keyPoints: ['So sánh tính axit HF < HCl < HBr < HI', 'Nhận biết ion F-, Cl-, Br-, I- bằng AgNO₃', 'Phản ứng Cl₂ với kiềm ở nhiệt độ thường và đun nóng'] },
      ],
    },
    {
      subjectTitle: 'Sinh học Lớp 10 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Tự nhiên · THPT',
      description: 'Hóa sinh tế bào, Cấu trúc tế bào, Chuyển hóa năng lượng, Chu kỳ tế bào và Vi sinh vật - Virus.',
      topics: [
        { title: 'Chuyên đề 1: Thành phần hóa học Tế bào (Nước, Cacbohiđrat, Lipit, Protein, ADN/ARN)', levelLabel: 'Cơ bản', summary: 'Cấu trúc và chức năng sinh học các đại phân tử hữu cơ trong tế bào sống.', keyPoints: ['Vai trò nước và liên kết hiđro', 'Cấu trúc 4 bậc Protein & biến tính', 'So sánh ADN và ARN về cấu trúc - chức năng'] },
        { title: 'Chuyên đề 2: Tế bào Nhân sơ, Tế bào Nhân thực & Vận chuyển các chất qua Màng sinh chất', levelLabel: 'Nâng cao', summary: 'Cấu trúc khảm động màng sinh chất, khuếch tán, thẩm thấu (ưu trương/nhược trương) và vận chuyển chủ động.', keyPoints: ['Chức năng từng bào quan (Ti thể, Lục lạp, Golgi, Lưới nội chất)', 'Thí nghiệm co nguyên sinh & phản co nguyên sinh', 'Xuất bào và nhập bào'] },
        { title: 'Chuyên đề 3: Enzyme, Hô hấp Tế bào (Đường phân, Krebs, Chuỗi truyền e) & Quang hợp', levelLabel: 'Nâng cao', summary: 'Cơ chế xúc tác enzyme và quá trình chuyển hóa năng lượng tạo ATP.', keyPoints: ['Cơ chế khóa - chìa khóa và các yếu tố ảnh hưởng enzyme', 'Hiệu suất tạo ATP trong hô hấp hiếu khí & lên men', 'Pha sáng và chu trình Calvin quang hợp'] },
        { title: 'Chuyên đề 4: Chu kỳ Tế bào, Nguyên phân, Giảm phân & Công nghệ Tế bào', levelLabel: 'Nâng cao', summary: 'Điểm kiểm soát chu kỳ, cơ chế trao đổi chéo giảm phân I và nhân bản vô tính, nuôi cấy mô.', keyPoints: ['Diễn biến các kỳ Nguyên phân & Giảm phân', 'Ý nghĩa tái tổ hợp tạo biến dị tổ hợp', 'Ứng dụng công nghệ tế bào thực vật - động vật'] },
        { title: 'Chuyên đề 5: Vi sinh vật (Sinh trưởng quần thể) & Virus (Chu trình nhân lên)', levelLabel: 'Cơ bản', summary: '4 pha sinh trưởng vi khuẩn, chu trình tan/tiềm tan của Phage, HIV và công nghệ lên men.', keyPoints: ['Tính số lượng tế bào vi khuẩn N = N₀ · 2^n', 'Phân biệt chu trình sinh tan và tiềm tan', 'Cơ chế gây bệnh của Virus & vắc-xin phòng bệnh'] },
      ],
    },
    {
      subjectTitle: 'Lịch sử, Địa lí & KTPL Lớp 10',
      subtitle: 'Môn bắt buộc & Lựa chọn KHXH · THPT',
      description: 'Lịch sử văn minh thế giới, Địa lí tự nhiên đại cương và Kinh tế - Pháp luật đại cương Lớp 10.',
      topics: [
        { title: 'Chuyên đề 1 (Lịch sử 10): Văn minh Thế giới cổ - trung đại & Các cuộc Cách mạng Công nghiệp', levelLabel: 'Cơ bản', summary: 'Văn minh Ai Cập, Hy Lạp - La Mã, Trung Hoa, Ấn Độ, Phục hưng và 4 cuộc cách mạng công nghiệp.', keyPoints: ['Thành tựu văn minh phương Đông & phương Tây cổ đại', 'Phong trào Văn hóa Phục hưng', 'Tác động CMCN lần thứ 3 và 4'] },
        { title: 'Chuyên đề 2 (Lịch sử 10): Văn minh Đại Việt (Văn Lang - Âu Lạc, Chăm-pa, Phù Nam & Phong kiến)', levelLabel: 'Cơ bản', summary: 'Tiến trình hình thành và thành tựu văn minh Đại Việt trên các lĩnh vực chính trị, kinh tế, văn hóa.', keyPoints: ['Thành tựu Đông Sơn, Sa Huỳnh, Óc Eo', 'Kinh tế nông nghiệp và giáo dục khoa cử Đại Việt', 'Bảo tồn di sản văn hóa dân tộc'] },
        { title: 'Chuyên đề 3 (Địa lí 10): Bản đồ, Thạch quyển, Khí quyển, Thủy quyển & Quy luật Địa lí', levelLabel: 'Cơ bản', summary: 'Các phép chiếu bản đồ, chuyển động Trái Đất, đới khí hậu, hoàn lưu gió và quy luật địa đới.', keyPoints: ['Tính giờ múi, góc nhập xạ & hệ quả chuyển động Trái Đất', 'Tác động nội lực và ngoại lực lên địa hình', 'Quy luật thống nhất hoàn chỉnh, địa đới & phi địa đới'] },
        { title: 'Chuyên đề 4 (Địa lí 10): Địa lí Dân cư, Đô thị hóa & Cơ cấu các ngành Kinh tế thế giới', levelLabel: 'Cơ bản', summary: 'Gia tăng dân số tự nhiên/cơ học, đô thị hóa, nông nghiệp - công nghiệp - dịch vụ và phát triển bền vững.', keyPoints: ['Tháp dân số & tỉ suất sinh - tử', 'Các nhân tố ảnh hưởng phân bố công nghiệp & nông nghiệp', 'Mục tiêu phát triển bền vững SDGs'] },
        { title: 'Chuyên đề 5 (KTPL 10): Cơ chế thị trường, Ngân sách, Tín dụng, Hiến pháp & Hệ thống Pháp luật VN', levelLabel: 'Cơ bản', summary: 'Các chủ thể nền kinh tế, mô hình sản xuất kinh doanh, lập kế hoạch tài chính cá nhân và Hiến pháp 2013.', keyPoints: ['Quan hệ cung - cầu & giá cả thị trường', 'Phân biệt thuế trực thu, gián thu & thẻ tín dụng', 'Quyền con người và bộ máy Nhà nước trong Hiến pháp'] },
      ],
    },
    {
      subjectTitle: 'Tin học & Công nghệ Lớp 10 (Tự chọn)',
      subtitle: 'Khoa học máy tính · Python · Thiết kế kỹ thuật',
      description: 'Biểu diễn thông tin nhị phân, mạng Internet, lập trình Python cơ bản và Thiết kế kỹ thuật Lớp 10.',
      topics: [
        { title: 'Chuyên đề 1 (Tin học 10): Biểu diễn Dữ liệu Nhị phân, Mã hóa Unicode & Logic số', levelLabel: 'Cơ bản', summary: 'Hệ nhị phân, tính toán nhị phân, số hóa âm thanh - hình ảnh và bảng mã ASCII/Unicode.', keyPoints: ['Chuyển đổi hệ thập phân ↔ nhị phân ↔ thập lục phân', 'Cổng logic AND, OR, NOT, XOR', 'Tính dung lượng ảnh bitmap và âm thanh'] },
        { title: 'Chuyên đề 2 (Tin học 10): An toàn không gian mạng, Luật An ninh mạng & Thiết kế Đồ họa Vector', levelLabel: 'Cơ bản', summary: 'Phòng tránh phần mềm độc hại, bản quyền phần mềm và thực hành Inkscape/GIMP.', keyPoints: ['Các dạng tấn công lừa đảo Phishing & Malware', 'Giấy phép mã nguồn mở (MIT, GPL) vs thương mại', 'Vẽ đối tượng vector bằng đường cong Bezier'] },
        { title: 'Chuyên đề 3 (Tin học 10): Lập trình Python cơ bản (Biến, Rẽ nhánh, Vòng lặp, List, Hàm)', levelLabel: 'Nâng cao', summary: 'Xây dựng chương trình giải toán, xử lý chuỗi, danh sách và thiết kế hàm tái sử dụng trong Python.', keyPoints: ['Cấu trúc if-elif-else, for, while', 'Thao tác List slicing, split, join & hàm def', 'Kiểm thử và gỡ lỗi chương trình (Debugging)'] },
        { title: 'Chuyên đề 4 (Công nghệ 10): Hình chiếu vuông góc, Hình chiếu trục đo & Quy trình Thiết kế Kỹ thuật', levelLabel: 'Cơ bản', summary: 'Đọc và vẽ bản vẽ kỹ thuật theo TCVN, AutoCAD cơ bản và thiết kế sản phẩm công nghệ.', keyPoints: ['Phương pháp chiếu góc thứ nhất & thứ ba', 'Mặt cắt, hình cắt & ghi kích thước bản vẽ', 'Các bước quy trình thiết kế kỹ thuật (Engineering Design)'] },
      ],
    },
    {
      subjectTitle: 'GDQP-AN, Thể chất, Nghệ thuật & Hướng nghiệp Lớp 10',
      subtitle: 'Môn học & Hoạt động giáo dục THPT',
      description: 'Quốc phòng an ninh, Thể dục thể thao, Âm nhạc/Mĩ thuật ứng dụng và Khám phá nghề nghiệp Lớp 10.',
      topics: [
        { title: 'Chuyên đề 1: GDQP-AN (Lịch sử lực lượng vũ trang, Phòng chống ma túy & An ninh mạng)', levelLabel: 'Cơ bản', summary: 'Kiến thức quốc phòng toàn dân, phòng chống tệ nạn học đường và kỹ năng sơ cứu băng bó.', keyPoints: ['Truyền thống Quân đội Nhân dân Việt Nam', 'Phòng chống bạo lực mạng & chất kích thích', 'Kỹ thuật băng bó vết thương và hô hấp nhân tạo'] },
        { title: 'Chuyên đề 2: Nghệ thuật, Thể chất & Hoạt động trải nghiệm Hướng nghiệp Lớp 10', levelLabel: 'Cơ bản', summary: 'Khám phá sở thích, tính cách (Holland RIASEC) và định hướng tổ hợp ngành nghề THPT.', keyPoints: ['Trắc nghiệm sở thích nghề nghiệp Holland', 'Thể thao tự chọn & nghệ thuật truyền thông', 'Xây dựng kế hoạch học tập THPT'] },
      ],
    },
  ];
}

function getGrade11Specs(): SubjectTopicsSpec[] {
  return [
    {
      subjectTitle: 'Toán Lớp 11',
      subtitle: 'Môn học bắt buộc · THPT (GDPT 2018 — Chia nhỏ toàn diện 12 chuyên đề)',
      description:
        'Tách nhỏ toàn bộ từng chương và từng dạng toán trọng tâm Lớp 11: Lượng giác, Dãy số - Cấp số, Giới hạn - Liên tục, Mũ - Logarit, Hình học không gian Song song & Vuông góc, Góc - Khoảng cách - Thể tích, Thống kê & Xác suất.',
      topics: [
        {
          title: 'Toán 11 - CĐ 01: Góc lượng giác, Giá trị lượng giác & Công thức Lượng giác',
          levelLabel: 'Cơ bản',
          summary: 'Đường tròn lượng giác, công thức cộng, công thức nhân đôi, biến đổi tích thành tổng và tổng thành tích.',
          keyPoints: [
            'Đổi độ ↔ radian (π rad = 180°), độ dài cung l = R·α và dấu các giá trị trên 4 góc phần tư',
            'Hệ thức cơ bản: sin²α + cos²α = 1, 1 + tan²α = 1/cos²α, 1 + cot²α = 1/sin²α, tanα·cotα = 1',
            'Công thức cộng: cos(a±b) = cos a cos b ∓ sin a sin b; sin(a±b) = sin a cos b ± cos a sin b',
            'Công thức nhân đôi & hạ bậc: cos 2a = 2cos²a - 1 = 1 - 2sin²a; sin²a = (1 - cos 2a)/2',
            'Biến đổi tích thành tổng (sin cos, cos cos, sin sin) và tổng thành tích nhanh gọn',
          ],
        },
        {
          title: 'Toán 11 - CĐ 02: Hàm số Lượng giác (sin, cos, tan, cot) & Phương trình Lượng giác cơ bản',
          levelLabel: 'Cơ bản',
          summary: 'Tập xác định, tính chẵn-lẻ, chu kỳ tuần hoàn, GTLN-GTNN hàm lượng giác và nghiệm phương trình cơ bản.',
          keyPoints: [
            'Tập xác định, tính chẵn (cos x) / lẻ (sin x, tan x, cot x) và chu kỳ T = 2π (sin, cos), T = π (tan, cot)',
            'Tìm GTLN - GTNN bằng đánh giá -1 ≤ sin u, cos u ≤ 1 hoặc đổi biến về tam thức bậc hai',
            'Nghiệm cơ bản: sin x = sin α ⇔ x = α + k2π hoặc x = π - α + k2π; cos x = cos α ⇔ x = ±α + k2π',
            'Nghiệm tan x = tan α ⇔ x = α + kπ (cos x ≠ 0); cot x = cot α ⇔ x = α + kπ (sin x ≠ 0)',
            'Tìm họ nghiệm thỏa mãn khoảng (a; b) bằng bất phương trình k ∈ Z và biểu diễn trên đường tròn',
          ],
        },
        {
          title: 'Toán 11 - CĐ 03: Phương trình Lượng giác Nâng cao & Bài toán Thực tế dao động',
          levelLabel: 'Nâng cao',
          summary: 'Phương trình bậc hai theo một hàm lượng giác, phương trình bậc nhất đối với sin x và cos x (a sin x + b cos x = c), đối xứng.',
          keyPoints: [
            'PT bậc nhất theo sin x, cos x: a sin x + b cos x = c có nghiệm ⇔ a² + b² ≥ c² (chia hai vế cho √(a²+b²))',
            'PT thuần nhất bậc 2: a sin²x + b sin x cos x + c cos²x = d (xét cos x = 0 rồi chia cho cos²x)',
            'PT đối xứng / phản đối xứng theo sin x ± cos x: đặt t = sin x ± cos x (|t| ≤ √2), sin 2x = ±(t² - 1)',
            'Phương pháp đưa về phương trình tích, hạ bậc và đánh giá GTLN-GTNN hai vế',
            'Mô hình hóa thực tế: độ sâu thủy triều h(t), giờ chiếu sáng trong năm, độ cao cabin vòng đu quay',
          ],
        },
        {
          title: 'Toán 11 - CĐ 04: Dãy số, Cấp số cộng (CSC) & Cấp số nhân (CSN)',
          levelLabel: 'Cơ bản',
          summary: 'Tính tăng/giảm, bị chặn của dãy số, công thức số hạng tổng quát và tổng n số hạng đầu CSC, CSN.',
          keyPoints: [
            'Xét tính tăng/giảm của dãy số qua hiệu u_{n+1} - u_n hoặc thương u_{n+1}/u_n (khi u_n > 0) và bị chặn',
            'Cấp số cộng: u_n = u₁ + (n-1)d; tính chất 2u_k = u_{k-1} + u_{k+1}; tổng S_n = n(u₁+u_n)/2',
            'Cấp số nhân: u_n = u₁·q^{n-1}; tính chất u_k² = u_{k-1}·u_{k+1}; tổng S_n = u₁(1 - q^n)/(1 - q)',
            'Kỹ thuật tìm số hạng tổng quát dãy truy hồi tuyến tính bậc nhất bằng dãy phụ CSC/CSN',
            'Bài toán thực tế: lãi kép gửi tiết kiệm, trả góp hàng tháng, bóng nảy và tăng trưởng quần thể',
          ],
        },
        {
          title: 'Toán 11 - CĐ 05: Giới hạn Dãy số (Dạng ∞/∞, ∞-∞, Cấp số nhân lùi vô hạn)',
          levelLabel: 'Cơ bản',
          summary: 'Khử dạng vô định phân thức hữu tỉ, chứa căn thức và tính tổng cấp số nhân lùi vô hạn |q| < 1.',
          keyPoints: [
            'Giới hạn cơ bản: lim(1/n^k) = 0, lim(q^n) = 0 (|q| < 1), lim(c) = c và các định lý tổng/tích/thương',
            'Dạng ∞/∞ phân thức & căn: chia cả tử và mẫu cho n^k hoặc |q|^n bậc cao nhất',
            'Dạng ∞ - ∞ chứa căn bậc 2, bậc 3: nhân lượng liên hợp (√A - √B) hoặc (∛A - ∛B)',
            'Tổng cấp số nhân lùi vô hạn S = u₁/(1 - q) với |q| < 1 và biểu diễn số thập phân vô hạn tuần hoàn',
            'Định lý kẹp |u_n| ≤ v_n → 0 và tổng chuỗi lồng nhau (telescoping sum) của dãy số',
          ],
        },
        {
          title: 'Toán 11 - CĐ 06: Giới hạn Hàm số (0/0, ∞/∞, Một bên) & Hàm số Liên tục',
          levelLabel: 'Nâng cao',
          summary: 'Tìm giới hạn tại điểm, tại vô cực, xét tính liên tục tại điểm ghép và chứng minh phương trình có nghiệm.',
          keyPoints: [
            'Khử dạng 0/0: phân tích đa thức chứa nhân tử (x - x₀), hoặc nhân lượng liên hợp bậc 2, bậc 3',
            'Khử dạng ∞/∞ và ∞ - ∞ với x → +∞, x → -∞ (chú ý √(x²) = |x| = -x khi x → -∞)',
            'Giới hạn một bên x → x₀⁺, x → x₀⁻ và điều kiện tồn tại lim_{x→x₀} f(x) = f(x₀) để hàm liên tục',
            'Xác định tham số m để hàm số cho bởi nhiều công thức liên tục tại điểm ghép hoặc trên R',
            'Định lý giá trị trung gian: f liên tục trên [a,b] và f(a)·f(b) < 0 ⇒ PT f(x) = 0 có ít nhất 1 nghiệm ∈ (a,b)',
          ],
        },
        {
          title: 'Toán 11 - CĐ 07: Lũy thừa với số mũ thực, Logarit & Hàm số Mũ - Logarit',
          levelLabel: 'Cơ bản',
          summary: 'Các quy tắc biến đổi logarit, khảo sát đồ thị hàm mũ y = a^x và logarit y = log_a(x).',
          keyPoints: [
            'Lũy thừa với số mũ hữu tỉ & thực: a^{m/n} = ⁿ√(a^m) (a > 0), rút gọn biểu thức chứa căn lồng nhau',
            'Quy tắc logarit (0 < a ≠ 1; b, c > 0): log_a(bc), log_a(b/c), log_a(b^α), đổi cơ số log_a(b) = log_c(b)/log_c(a)',
            'Tập xác định hàm logarit (biểu thức trong log > 0) và mũ lũy thừa không nguyên (cơ số > 0)',
            'Chiều biến thiên & đồ thị: đồng biến khi a > 1, nghịch biến khi 0 < a < 1; đồ thị y=a^x và y=log_a x đối xứng qua y=x',
            'Ứng dụng thực tế: độ pH = -log[H⁺], mức cường độ âm L = 10 log(I/I₀), độ lớn động đất Richter & phân rã phóng xạ',
          ],
        },
        {
          title: 'Toán 11 - CĐ 08: Phương trình & Bất phương trình Mũ - Logarit',
          levelLabel: 'Nâng cao',
          summary: 'Đưa về cùng cơ số, đặt ẩn phụ, logarit hóa hai vế và xử lý bất phương trình khi cơ số 0 < a < 1.',
          keyPoints: [
            'Đặt điều kiện xác định chặt chẽ cho mọi biểu thức logarit trước khi thực hiện phép biến đổi',
            'Đưa về cùng cơ số: a^{f(x)} > a^{g(x)} và log_a f(x) > log_a g(x) (đổi chiều bất đẳng thức nếu 0 < a < 1)',
            'Đặt ẩn phụ t = a^x > 0, t = log_a x hoặc chia cho b^x để giải phương trình đẳng cấp mũ',
            'Logarit hóa hai vế khi xuất hiện tích các lũy thừa khác cơ số hoặc ẩn ở cả cơ số và số mũ',
            'Phương pháp hàm đặc trưng f(u) = f(v) (chứng minh f đơn điệu) để xử lý bài toán chứa tham số m',
          ],
        },
        {
          title: 'Toán 11 - CĐ 09: Đạo hàm, Quy tắc tính Đạo hàm, Đạo hàm cấp hai & Phương trình Tiếp tuyến',
          levelLabel: 'Nâng cao',
          summary: 'Đạo hàm hàm hợp, hàm lượng giác, mũ-logarit, ý nghĩa vật lý (vận tốc, gia tốc) và viết tiếp tuyến.',
          keyPoints: [
            'Định nghĩa đạo hàm bằng giới hạn f\'(x₀) = lim_{x→x₀} [f(x)-f(x₀)]/(x-x₀) & ý nghĩa hình học k = f\'(x₀)',
            'Bảng đạo hàm hàm hợp sơ cấp: (u^n)\', (√u)\', (sin u)\', (cos u)\', (tan u)\', (a^u)\', (e^u)\', (log_a u)\', (ln u)\'',
            'Đạo hàm cấp hai f\'\'(x) và ý nghĩa cơ học: vận tốc tức thời v(t) = s\'(t), gia tốc tức thời a(t) = s\'\'(t)',
            'Phương trình tiếp tuyến tại điểm M(x₀; y₀): y = f\'(x₀)(x - x₀) + y₀',
            'Viết tiếp tuyến khi biết hệ số góc k cho trước hoặc đi qua một điểm A(x_A; y_A) cho trước',
          ],
        },
        {
          title: 'Toán 11 - CĐ 10: Quan hệ Song song trong Không gian (Giao tuyến, Thiết diện & Định lý Thales)',
          levelLabel: 'Cơ bản',
          summary: 'Tìm giao tuyến hai mặt phẳng, giao điểm đường-mặt, thiết diện song song và phép chiếu song song.',
          keyPoints: [
            'Tìm giao tuyến 2 mặt phẳng bằng 2 điểm chung hoặc dùng giao tuyến song song (3 mặt phẳng cắt nhau)',
            '3 bước tìm giao điểm I = d ∩ (P) bằng cách chọn mặt phẳng phụ (Q) ⊃ d và tìm Δ = (P) ∩ (Q)',
            'Chứng minh d // (P) và (P) // (Q) bằng các cặp đường thẳng cắt nhau song song tương ứng',
            'Dựng thiết diện của hình chóp, lăng trụ cắt bởi mặt phẳng chứa yếu tố song song & tính tỉ số diện tích',
            'Định lý Thales thuận - đảo trong không gian và bảo toàn tỉ số độ dài thẳng hàng qua phép chiếu song song',
          ],
        },
        {
          title: 'Toán 11 - CĐ 11: Quan hệ Vuông góc, Góc (Đường-Mặt, Nhị diện) & Khoảng cách Không gian',
          levelLabel: 'Nâng cao',
          summary: 'Định lý 3 đường vuông góc, tính góc phẳng nhị diện, khoảng cách từ điểm đến mặt & hai đường chéo nhau.',
          keyPoints: [
            'Chứng minh a ⊥ (P) qua 2 đường cắt nhau & Định lý ba đường vuông góc xác định đường vuông góc chung',
            'Tính góc giữa hai đường thẳng (dùng tích vô hướng hoặc tịnh tiến) và góc giữa đường thẳng với mặt phẳng',
            'Xác định và tính số đo góc phẳng nhị diện [P, d, Q] bằng hai tia cùng vuông góc cạnh chung d tại 1 điểm',
            'Tính khoảng cách từ điểm đến mặt phẳng: phương pháp chân đường vuông góc & quy đổi tỉ lệ d(A,(P))/d(H,(P))',
            'Khoảng cách giữa hai đường thẳng chéo nhau bằng đoạn vuông góc chung hoặc mặt phẳng song song chứa đường kia',
          ],
        },
        {
          title: 'Toán 11 - CĐ 12: Thể tích Khối chóp - Lăng trụ, Xác suất Quy tắc nhân/cộng & Thống kê Ghép nhóm',
          levelLabel: 'Nâng cao',
          summary: 'Tính thể tích khối đa diện, xác suất biến cố hợp - giao - độc lập và các số đặc trưng mẫu ghép nhóm.',
          keyPoints: [
            'Thể tích khối chóp V = (1/3)S·h, lăng trụ V = S·h, chóp cụt đều V = (h/3)(S + S\' + √(SS\')) & tỉ số Simpson',
            'Biến cố hợp A ∪ B, biến cố giao AB, biến cố xung khắc và hai biến cố độc lập P(AB) = P(A)·P(B)',
            'Quy tắc cộng xác suất tổng quát: P(A ∪ B) = P(A) + P(B) - P(AB) và bài toán kết hợp tổ hợp đếm',
            'Tính số trung bình x̄, mốt M₀ của mẫu số liệu ghép nhóm theo công thức nội suy khoảng chứa mốt',
            'Tính trung vị M_e và các tứ phân vị Q₁, Q₂, Q₃ của mẫu ghép nhóm cùng nhận xét phân bố số liệu',
          ],
        },
      ],
    },
    {
      subjectTitle: 'Ngữ văn Lớp 11',
      subtitle: 'Môn học bắt buộc · THPT (GDPT 2018)',
      description: 'Chia nhỏ toàn bộ 7 chuyên đề Truyện thơ Nôm, Thơ có yếu tố tượng trưng, Kịch Vũ Như Tô, Tác gia Nguyễn Du, Ký & Nghị luận.',
      topics: [
        { title: 'Văn 11 - CĐ 01: Truyện ngắn Hiện đại & Cái tôi trong Truyện ngắn (Chí Phèo, Vợ nhặt)', levelLabel: 'Cơ bản', summary: 'Phân tích bi kịch tha hóa, nghệ thuật xây dựng tình huống truyện và ngôn ngữ đối thoại/độc thoại nội tâm.', keyPoints: ['Tình huống truyện & chi tiết kết thúc', 'Nghệ thuật miêu tả tâm lý Nam Cao, Kim Lân', 'Cái nhìn nhân đạo sâu sắc'] },
        { title: 'Văn 11 - CĐ 02: Thơ văn Nguyễn Du & Truyện Kiều (Đoạn trích Trọng tâm)', levelLabel: 'Nâng cao', summary: 'Nghệ thuật tự sự bằng thơ lục bát, bút pháp tả cảnh ngụ tình và tiếng khóc thương cho số phận con người.', keyPoints: ['Ngòi bút miêu tả thiên nhiên & nội tâm trong Truyện Kiều', 'Cảm hứng nhân đạo của đại thi hào Nguyễn Du', 'So sánh nghệ thuật miêu tả nhân vật'] },
        { title: 'Văn 11 - CĐ 03: Thơ có yếu tố Tượng trưng & Siêu thực (Xuân Diệu, Hàn Mặc Tử)', levelLabel: 'Nâng cao', summary: 'Giải mã hệ thống hình ảnh biểu tượng, sự chuyển đổi cảm giác và cấu tứ hiện đại trong Thơ mới.', keyPoints: ['Yếu tố tượng trưng trong Đây thôn Vĩ Dạ, Tràng giang', 'Nhịp điệu, vần và giọng điệu thơ trữ tình', 'Phân tích giá trị thẩm mỹ của hình ảnh mới lạ'] },
        { title: 'Văn 11 - CĐ 04: Bi kịch (Vũ Như Tô - Nguyễn Huy Tưởng & Rô-mê-ô và Giu-li-ét)', levelLabel: 'Cơ bản', summary: 'Xung đột bi kịch cao cả, mâu thuẫn lý tưởng nghệ thuật - hiện thực đời sống và lời thoại nhân vật.', keyPoints: ['Đặc trưng thể loại Bi kịch (xung đột, kết cục bi thảm)', 'Bi kịch khát vọng Cửu Trùng Đài', 'Tính chất thanh lọc (Catharsis) của bi kịch'] },
        { title: 'Văn 11 - CĐ 05: Truyện thơ Nôm (Truyện Kiều, Lục Vân Tiên) & Truyện thơ Dân gian', levelLabel: 'Cơ bản', summary: 'Cốt truyện theo mô hình Gặp gỡ - Tai biến - Đoàn tụ và khát vọng tự do công lý.', keyPoints: ['Đặc điểm truyện thơ Nôm bác học và bình dân', 'Nghệ thuật xây dựng nhân vật chính diện - phản diện', 'Ngôn ngữ bình dị giàu chất dân ca'] },
        { title: 'Văn 11 - CĐ 06: Ký, Tùy bút, Tản văn & Văn bản Thông tin Lớp 11', levelLabel: 'Cơ bản', summary: 'Kết hợp yếu tố tự sự và trữ tình trong Ai đã đặt tên cho dòng sông, Người lái đò sông Đà.', keyPoints: ['Tính xác thực của sự kiện kết hợp cái tôi trữ tình', 'Văn bản thông tin giải thích hiện tượng tự nhiên/xã hội', 'Tác dụng của phương tiện giao tiếp phi ngôn ngữ'] },
        { title: 'Văn 11 - CĐ 07: Thực hành Tiếng Việt (Biện pháp tu từ lặp cấu trúc, đối) & Viết Nghị luận', levelLabel: 'Nâng cao', summary: 'Viết bài văn nghị luận về một tác phẩm văn học, một bộ phim/bức tranh hoặc vấn đề xã hội.', keyPoints: ['Cách trích dẫn và phân tích dẫn chứng văn học', 'Viết bài thuyết minh có yếu tố miêu tả, tự sự, biểu cảm', 'Phân tích hiệu quả phép lặp cấu trúc và phép đối'] },
      ],
    },
    {
      subjectTitle: 'Ngoại ngữ 1 (Tiếng Anh) Lớp 11',
      subtitle: 'Môn học bắt buộc · THPT (Global Success)',
      description: 'Chia nhỏ toàn bộ chuyên đề Ngữ pháp, Từ vựng học thuật và 4 kỹ năng qua 10 Units Lớp 11.',
      topics: [
        { title: 'Anh 11 - CĐ 01: A Long and Healthy Life & The Generation Gap (Past Simple vs Present Perfect, Modals)', levelLabel: 'Cơ bản', summary: 'Phân biệt Quá khứ đơn - Hiện tại hoàn thành và sử dụng must, have to, should trong lời khuyên.', keyPoints: ['Từ vựng sức khỏe, dinh dưỡng & khoảng cách thế hệ', 'Must vs Have to (bắt buộc nội tại vs quy định)', 'Viết tin nhắn ngắn & bài luận ngắn về khoảng cách thế hệ'] },
        { title: 'Anh 11 - CĐ 02: Cities of the Future & ASEAN and Viet Nam (Stative Verbs & Gerunds)', levelLabel: 'Cơ bản', summary: 'Động từ chỉ trạng thái không chia tiếp diễn, động từ nối (Linking verbs) và Danh động từ làm chủ ngữ/tân ngữ.', keyPoints: ['Stative verbs (seem, look, taste, believe) + Adj', 'Gerunds sau giới từ & một số cụm động từ cố định', 'Viết đề xuất (Proposal) về sự kiện ASEAN'] },
        { title: 'Anh 11 - CĐ 03: Global Warming & Preserving Our Heritage (Participle Clauses & To-Infinitive Clauses)', levelLabel: 'Nâng cao', summary: 'Mệnh đề phân từ hiện tại V-ing & quá khứ V3/ed và mệnh đề To-infinitive chỉ mục đích hoặc sau số thứ tự.', keyPoints: ['Rút gọn mệnh đề chủ động V-ing vs bị động V3/ed', 'The first/last/only + N + to V', 'Từ vựng biến đổi khí hậu & bảo tồn di sản văn hóa'] },
        { title: 'Anh 11 - CĐ 04: Education Options & Becoming Independent (Perfect Gerunds & Cleft Sentences)', levelLabel: 'Nâng cao', summary: 'Having + V3/ed nhấn mạnh hành động xảy ra trước và Câu chẻ It is/was ... that ... nhấn mạnh trọng tâm.', keyPoints: ['Perfect Gerunds & Perfect Participles (Having + V3)', 'Cleft sentences nhấn mạnh chủ ngữ, tân ngữ, trạng ngữ', 'Viết thư yêu cầu thông tin khóa học nghề/đại học'] },
        { title: 'Anh 11 - CĐ 05: Social Issues & The Ecosystem (Linking Words & Compound Nouns)', levelLabel: 'Nâng cao', summary: 'Từ nối chỉ nguyên nhân - kết quả - tương phản và danh từ ghép chủ đề hệ sinh thái.', keyPoints: ['Because of, Due to, Despite, In spite of, Moreover, However', 'Compound nouns về đa dạng sinh học', 'Viết bài luận Opinion / Problem-Solution về vấn đề giới trẻ'] },
      ],
    },
    {
      subjectTitle: 'Vật lí Lớp 11 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Tự nhiên · THPT (8 chuyên đề chia nhỏ)',
      description: 'Chia nhỏ toàn bộ 4 chương: Dao động điều hòa, Sóng cơ & Sóng ánh sáng, Điện trường và Dòng điện không đổi.',
      topics: [
        { title: 'Lí 11 - CĐ 01: Dao động điều hòa: Phương trình x, v, a, Pha & Vòng tròn lượng giác', levelLabel: 'Cơ bản', summary: 'Biên độ, tần số góc, pha ban đầu, độ lệch pha và đọc đồ thị dao động điều hòa.', keyPoints: ['Công thức độc lập thời gian A² = x² + v²/ω²', 'Tính thời gian, quãng đường bằng vòng tròn pha', 'Tổng hợp kiến thức đồ thị x-t, v-t, a-t'] },
        { title: 'Lí 11 - CĐ 02: Con lắc lò xo, Con lắc đơn, Năng lượng Dao động & Dao động tắt dần - Cộng hưởng', levelLabel: 'Nâng cao', summary: 'Chu kỳ T của con lắc lò xo/đơn, động năng - thế năng biến thiên tuần hoàn và hiện tượng cộng hưởng.', keyPoints: ['Tính lực đàn hồi và lực kéo về của con lắc lò xo', 'Động năng và thế năng biến thiên với tần số 2f', 'Dao động cưỡng bức và điều kiện cộng hưởng cơ'] },
        { title: 'Lí 11 - CĐ 03: Sóng cơ học, Phương trình truyền sóng, Sóng ngang - Sóng dọc & Sóng điện từ', levelLabel: 'Cơ bản', summary: 'Bước sóng λ = vT, truyền pha dao động, thang sóng điện từ từ sóng vô tuyến đến tia Gamma.', keyPoints: ['Độ lệch pha giữa hai điểm cách nhau d: Δφ = 2πd/λ', 'Phân biệt sóng ngang và sóng dọc', 'Thứ tự bước sóng trong thang sóng điện từ'] },
        { title: 'Lí 11 - CĐ 04: Giao thoa Sóng cơ & Giao thoa Ánh sáng Young (Bước sóng λ)', levelLabel: 'Nâng cao', summary: 'Điều kiện cực đại - cực tiểu giao thoa hai nguồn kết hợp, khoảng vân i = λD/a và đếm số vân trên màn.', keyPoints: ['Đếm số điểm cực đại giao thoa trên đoạn nối hai nguồn', 'Công thức vị trí vân sáng - vân tối trong thí nghiệm Young', 'Giao thoa hai ánh sáng đơn sắc trùng vân'] },
        { title: 'Lí 11 - CĐ 05: Sóng dừng trên dây (2 đầu cố định & 1 đầu tự do) + Sóng âm', levelLabel: 'Nâng cao', summary: 'Điều kiện chiều dài dây l = kλ/2 hoặc (2k+1)λ/4, bụng sóng, nút sóng và biên độ tại điểm bất kỳ.', keyPoints: ['Xác định số bụng và số nút sóng dừng', 'Các điểm dao động cùng pha, ngược pha trên dây sóng dừng', 'Cường độ âm và mức cường độ âm (dB)'] },
        { title: 'Lí 11 - CĐ 06: Định luật Coulomb, Cường độ Điện trường E & Điện thế - Hiệu điện thế U', levelLabel: 'Cơ bản', summary: 'Tổng hợp vectơ cường độ điện trường, công của lực điện A = qEd và chuyển động điện tích trong điện trường đều.', keyPoints: ['Nguyên lý chồng chất cường độ điện trường', 'Chuyển động của electron bắn vào giữa hai bản tụ', 'Liên hệ E = U/d và thế năng điện tích'] },
        { title: 'Lí 11 - CĐ 07: Tụ điện, Ghép Tụ (Nối tiếp - Song song) & Năng lượng Điện trường trong Tụ', levelLabel: 'Nâng cao', summary: 'Điện dung C = εS/(4πkd), bài toán nối/ngắt tụ khỏi nguồn và tính năng lượng tụ W = ½CU².', keyPoints: ['Phân biệt giữ tụ nối nguồn (U = const) vs ngắt nguồn (Q = const)', 'Năng lượng tụ điện & ghép bộ tụ', 'Ứng dụng tụ điện trong kỹ thuật'] },
        { title: 'Lí 11 - CĐ 08: Dòng điện không đổi, Định luật Ôm cho toàn mạch & Công - Công suất Điện', levelLabel: 'Nâng cao', summary: 'Suất điện động E, điện trở trong r, mạch cầu, hiệu suất nguồn điện và bài toán cực trị công suất mạch ngoài.', keyPoints: ['Định luật Ôm toàn mạch I = E / (R_N + r)', 'Công suất cực đại mạch ngoài khi R_N = r', 'Ghép nguồn điện nối tiếp & song song giống nhau'] },
      ],
    },
    {
      subjectTitle: 'Hóa học Lớp 11 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Tự nhiên · THPT (8 chuyên đề chia nhỏ)',
      description: 'Chia nhỏ Cân bằng hóa học, Nitơ - Lưu huỳnh và toàn bộ Hóa học Hữu cơ Lớp 11 (Hiđrocacbon, Dẫn xuất Halogen, Ancol, Phenol, Anđehit, Xeton, Axit cacboxylic).',
      topics: [
        { title: 'Hóa 11 - CĐ 01: Cân bằng Hóa học, Hằng số Kc & Nguyên lý chuyển dịch Le Chatelier', levelLabel: 'Nâng cao', summary: 'Thiết lập biểu thức Kc và dự đoán chiều chuyển dịch khi thay đổi nồng độ, áp suất, nhiệt độ.', keyPoints: ['Tính Kc tại trạng thái cân bằng từ nồng độ đầu', 'Tác động tăng áp suất, nhiệt độ lên cân bằng', 'Ứng dụng tổng hợp NH₃ trong công nghiệp'] },
        { title: 'Hóa 11 - CĐ 02: Sự điện li, Thuyết Brønsted-Lowry, pH dung dịch & Chuẩn độ Axit-Bazơ', levelLabel: 'Nâng cao', summary: 'Phân biệt axit-bazơ theo Brønsted-Lowry, tính pH dung dịch axit mạnh/bazơ mạnh và phản ứng trung hòa.', keyPoints: ['Cặp axit - bazơ liên hợp theo Brønsted', 'Tính pH sau pha loãng hoặc trộn axit với bazơ', 'Thực hành chuẩn độ NaOH bằng dung dịch chuẩn'] },
        { title: 'Hóa 11 - CĐ 03: Nitơ, Amoniac (NH₃), Muối Amoni & Axit Nitric (HNO₃) — Mưa axit & Phú dưỡng', levelLabel: 'Nâng cao', summary: 'Tính oxi hóa mạnh của HNO₃ tác dụng kim loại (giải bằng bảo toàn electron), nhận biết ion NH₄⁺, NO₃⁻.', keyPoints: ['Bảo toàn electron cho Fe, Cu, Al tác dụng HNO₃ tạo NO, NO₂, N₂O', 'Hiện tượng mưa axit & hiện tượng phú dưỡng nguồn nước', 'Điều chế và tính bazơ của NH₃'] },
        { title: 'Hóa 11 - CĐ 04: Lưu huỳnh (S), Lưu huỳnh đioxit (SO₂) & Axit Sunfuric (H₂SO₄ đặc/loãng)', levelLabel: 'Cơ bản', summary: 'Tính oxi hóa mạnh và tính háo nước của H₂SO₄ đặc, quy trình tiếp xúc sản xuất H₂SO₄.', keyPoints: ['Phân biệt phản ứng H₂SO₄ loãng vs H₂SO₄ đặc nóng', 'Nhận biết ion SO₄²⁻ bằng BaCl₂', 'Xử lý khí thải SO₂ giảm thiểu ô nhiễm'] },
        { title: 'Hóa 11 - CĐ 05: Đại cương Hóa hữu cơ, Công thức phân tử, Đồng phân & Phổ Hồng ngoại (IR), Phổ Khối (MS)', levelLabel: 'Nâng cao', summary: 'Xác định nhóm chức qua số sóng đặc trưng phổ IR, xác định M+ trên phổ MS và tách chiết - kết tinh - sắc ký.', keyPoints: ['Đọc phổ MS tìm phân tử khối & phổ IR tìm nhóm -OH, -C=O, -COOH', 'Phương pháp tách chất: Chưng cất, Chiết, Kết tinh, Sắc ký cột', 'Đồng phân cấu tạo & đồng phân hình học cis-trans'] },
        { title: 'Hóa 11 - CĐ 06: Hiđrocacbon No (Ankan) & Hiđrocacbon Không no (Anken, Ankin)', levelLabel: 'Nâng cao', summary: 'Phản ứng thế gốc tự do halogen, phản ứng cộng theo quy tắc Markovnikov, trùng hợp và phản ứng AgNO₃/NH₃ của ank-1-in.', keyPoints: ['Quy tắc Markovnikov cho phản ứng cộng HX vào anken bất đối', 'Nhận biết ank-1-in bằng kết tủa vàng AgNO₃/NH₃', 'Bài toán đốt cháy & cracking ankan'] },
        { title: 'Hóa 11 - CĐ 07: Aren (Hiđrocacbon Thơm: Benzen, Toluen, Stiren) & Dẫn xuất Halogen', levelLabel: 'Nâng cao', summary: 'Quy tắc thế vòng benzen (nhóm đẩy e định hướng ortho/para), oxi hóa nhánh KMnO₄ và phản ứng tách Zaitsev.', keyPoints: ['So sánh độ linh động thế Br₂ vào toluen và benzen', 'Phản ứng tách HCl của dẫn xuất halogen theo quy tắc Zaitsev', 'Sản xuất nhựa PVC, PS từ stiren & vinyl clorua'] },
        { title: 'Hóa 11 - CĐ 08: Ancol, Phenol, Anđehit - Xeton & Axit Cacboxylic (Danh pháp, Phản ứng & Chuỗi)', levelLabel: 'Nâng cao', summary: 'Tách nước tạo anken/ete, tráng bạc Tollens, phản ứng iodoform (CHI₃), tính axit mạnh hơn H₂CO₃ và phản ứng este hóa.', keyPoints: ['Phân biệt Ancol bậc 1, 2, 3, Poly-ancol với Cu(OH)₂ & Phenol với Br₂', 'Phản ứng tráng bạc AgNO₃/NH₃ & phản ứng tạo kết tủa vàng CHI₃', 'Sắp xếp nhiệt độ sôi và lực axit trong nhóm chức Oxi'] },
      ],
    },
    {
      subjectTitle: 'Sinh học Lớp 11 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Tự nhiên · THPT (6 chuyên đề chia nhỏ)',
      description: 'Sinh học cơ thể Thực vật và Động vật: Trao đổi chất - chuyển hóa năng lượng, Cảm ứng, Sinh trưởng phát triển & Sinh sản.',
      topics: [
        { title: 'Sinh 11 - CĐ 01: Trao đổi nước, Dinh dưỡng khoáng & Hô hấp ở Thực vật', levelLabel: 'Cơ bản', summary: 'Cơ chế hút nước ở lông hút, con đường gian bào - tế bào chất, đóng mở khí khổng và cố định đạm.', keyPoints: ['Động lực dòng mạch gỗ và dòng mạch rây', 'Vai trò các nguyên tố khoáng đa lượng - vi lượng', 'Biện pháp bảo quản nông sản dựa trên hô hấp'] },
        { title: 'Sinh 11 - CĐ 02: Quang hợp ở Thực vật C3, C4, CAM & Các nhân tố ảnh hưởng', levelLabel: 'Nâng cao', summary: 'Pha sáng tạo ATP/NADPH và chu trình cố định CO₂ C3, C4, CAM thích nghi môi trường nhiệt đới/sa mạc.', keyPoints: ['So sánh tế bào và sản phẩm cố định CO₂ đầu tiên ở C3, C4, CAM', 'Điểm bù ánh sáng, điểm bão hòa CO₂', 'Quang hô hấp ở thực vật C3'] },
        { title: 'Sinh 11 - CĐ 03: Tiêu hóa, Hô hấp, Tuần hoàn & Miễn dịch ở Động vật - Người', levelLabel: 'Nâng cao', summary: 'Hệ tuần hoàn hở/kín, chu kỳ tim, huyết áp, hệ đệm pH máu, thận bài tiết và miễn dịch không đặc hiệu - đặc hiệu.', keyPoints: ['Đường đi của máu trong hệ tuần hoàn kép', 'Cơ chế trao đổi khí qua phế nang & mang cá', 'Cơ chế hoạt động của vắc-xin & miễn dịch B/T'] },
        { title: 'Sinh 11 - CĐ 04: Cảm ứng ở Thực vật (Hướng động, Ứng động) & Động vật (Cung phản xạ)', levelLabel: 'Nâng cao', summary: 'Hướng sáng, hướng trọng lực do phân bố Auxin; điện thế nghỉ, điện thế hoạt động và truyền tin qua xináp.', keyPoints: ['Phân biệt hướng động và ứng động nở hoa/khí khổng', 'Cơ chế truyền xung thần kinh qua xináp hóa học', 'Cung phản xạ có điều kiện và không điều kiện'] },
        { title: 'Sinh 11 - CĐ 05: Sinh trưởng & Phát triển ở Thực vật (Hormone, Quang chu kỳ) và Động vật', levelLabel: 'Cơ bản', summary: 'Mô phân sinh đỉnh/bên, tương quan Hormone Auxin/Gibberellin/ABA và biến thái hoàn toàn/không hoàn toàn.', keyPoints: ['Ứng dụng hormone thực vật trong giâm chiết cành & tạo quả không hạt', 'Phản ứng quang chu kỳ ra hoa (cây ngày ngắn/ngày dài)', 'Vai trò hormone GH, Thyroxine, Testosterone, Estrogen'] },
        { title: 'Sinh 11 - CĐ 06: Sinh sản Vô tính & Hữu tính ở Thực vật - Động vật (Thụ tinh kép & Điều hòa sinh sản)', levelLabel: 'Cơ bản', summary: 'Cơ chế thụ tinh kép ở thực vật có hoa, điều hòa sinh tinh - sinh trứng qua hormone và công nghệ nhân giống.', keyPoints: ['Ý nghĩa tiến hóa của thụ tinh kép ở thực vật hạt kín', 'Điều hòa sinh trứng qua FSH, LH, Estrogen, Progesterone', 'Các biện pháp tránh thai & hỗ trợ sinh sản IVF'] },
      ],
    },
    {
      subjectTitle: 'Lịch sử Lớp 11',
      subtitle: 'Môn học bắt buộc · THPT (6 chuyên đề)',
      description: 'Cách mạng tư sản, CNXH, Phong trào giải phóng Đông Nam Á, Chiến tranh bảo vệ Tổ quốc & Biển Đông.',
      topics: [
        { title: 'Sử 11 - CĐ 01: Các cuộc Cách mạng Tư sản & Sự xác lập Chủ nghĩa Tư bản', levelLabel: 'Cơ bản', summary: 'Cách mạng Anh, Chiến tranh giành độc lập Mỹ, Cách mạng Pháp 1789 và chuyển biến sang CNĐQ.', keyPoints: ['Mục tiêu, nhiệm vụ và động lực cách mạng tư sản', 'Ý nghĩa bản Tuyên ngôn Độc lập Mỹ & Nhân quyền Pháp', 'Đặc điểm chủ nghĩa tư bản hiện đại'] },
        { title: 'Sử 11 - CĐ 02: Cách mạng Tháng Mười Nga 1917 & Hệ thống Xã hội Chủ nghĩa', levelLabel: 'Cơ bản', summary: 'Sự ra đời Liên bang Xô viết, công cuộc cải cách mở cửa ở Trung Quốc và CNXH hiện nay.', keyPoints: ['Ý nghĩa Cách mạng tháng Mười Nga 1917', 'Thành tựu công cuộc cải cách ở Trung Quốc từ 1978', 'Bài học lịch sử cho xây dựng đất nước'] },
        { title: 'Sử 11 - CĐ 03: Quá trình giành Độc lập của các Quốc gia Đông Nam Á', levelLabel: 'Cơ bản', summary: 'Chính sách cai trị của thực dân phương Tây và công cuộc tái thiết sau độc lập ở Đông Nam Á.', keyPoints: ['Ách thống trị thực dân & phong trào đấu tranh ĐNA', 'Con đường phát triển của nhóm 5 nước sáng lập ASEAN', 'Ảnh hưởng của văn hóa bản địa và tiếp biến văn hóa'] },
        { title: 'Sử 11 - CĐ 04: Chiến tranh Bảo vệ Tổ quốc trong Lịch sử Việt Nam (Bạch Đằng, Chi Lăng, Ngọc Hồi)', levelLabel: 'Nâng cao', summary: 'Nghệ thuật đánh giặc giữ nước qua các trận Bạch Đằng (938, 1288), Như Nguyệt, Chi Lăng - Xương Giang, Rạch Gầm, Đống Đa.', keyPoints: ['Nghệ thuật cắm cọc Bạch Đằng & vườn không nhà trống', 'Chiến thắng Ngọc Hồi - Đống Đa của Quang Trung', 'Nguyên nhân thắng lợi của các cuộc kháng chiến chống ngoại xâm'] },
        { title: 'Sử 11 - CĐ 05: Các cuộc Cải cách lớn trong Lịch sử Việt Nam (Hồ Quý Ly, Lê Thánh Tông, Minh Mạng)', levelLabel: 'Nâng cao', summary: 'Nội dung và bài học kinh nghiệm từ các cuộc cải cách hành chính, kinh tế, văn hóa lớn thời phong kiến.', keyPoints: ['Cải cách hành chính chia 12 đạo của Lê Thánh Tông', 'Cải cách Minh Mạng chia 30 tỉnh & phủ Thừa Thiên', 'Bài học về sử dụng nhân tài và đồng thuận xã hội'] },
        { title: 'Sử 11 - CĐ 06: Lịch sử Bảo vệ Chủ quyền Biển Đông & Hai quần đảo Hoàng Sa - Trường Sa', levelLabel: 'Nâng cao', summary: 'Vị trí chiến lược Biển Đông và chứng cứ lịch sử, pháp lý khẳng định chủ quyền Việt Nam.', keyPoints: ['Hoạt động của Hải đội Hoàng Sa thời chúa Nguyễn - nhà Nguyễn', 'Công ước UNCLOS 1982 & đường cơ sở biển', 'Chủ trương giải quyết tranh chấp bằng biện pháp hòa bình'] },
      ],
    },
    {
      subjectTitle: 'Địa lí & Giáo dục Kinh tế - Pháp luật Lớp 11 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Xã hội · THPT (7 chuyên đề)',
      description: 'Địa lí Kinh tế - Xã hội Thế giới (Khu vực Mỹ Latinh, EU, Đông Nam Á, Nhật, Trung Quốc...) và Kinh tế - Pháp luật Lớp 11.',
      topics: [
        { title: 'Địa 11 - CĐ 01: Toàn cầu hóa, Khu vực hóa & An ninh Toàn cầu (Năng lượng, Lương thực, Mạng)', levelLabel: 'Cơ bản', summary: 'Sự chênh lệch nhóm nước phát triển/đang phát triển, các tổ chức WTO, IMF, WB và an ninh phi truyền thống.', keyPoints: ['Tiêu chí phân chia nhóm nước phát triển & đang phát triển', 'Thời cơ và thách thức của Toàn cầu hóa với Việt Nam', 'Giải pháp đảm bảo an ninh lương thực và năng lượng'] },
        { title: 'Địa 11 - CĐ 02: Khu vực Mỹ Latinh, Liên minh Châu Âu (EU) & Liên bang Nga', levelLabel: 'Cơ bản', summary: 'Đặc điểm tự nhiên giàu tài nguyên, đô thị hóa tự phát Mỹ Latinh, 4 tự do lưu thông EU và công nghiệp Nga.', keyPoints: ['Vai trò EU trong nền kinh tế thế giới', 'Phân tích khó khăn kinh tế - xã hội Mỹ Latinh', 'Vùng đồng bằng Đông Âu & Tây Xibia của Nga'] },
        { title: 'Địa 11 - CĐ 03: Đông Nam Á (ASEAN), Hoa Kỳ, Trung Quốc, Nhật Bản & Hàn Quốc', levelLabel: 'Nâng cao', summary: 'Thế mạnh công nghệ cao Hoa Kỳ/Nhật Bản, cải cách kinh tế Trung Quốc và vị thế kinh tế ASEAN.', keyPoints: ['Chuyển dịch vùng công nghiệp Vành đai Mặt trời Hoa Kỳ', 'Bài học phát triển nguồn nhân lực & KHKT Nhật Bản', 'Thực hành vẽ biểu đồ cơ cấu & tốc độ tăng trưởng'] },
        { title: 'KTPL 11 - CĐ 04: Cạnh tranh, Cung - Cầu, Lạm phát & Thất nghiệp trong nền Kinh tế', levelLabel: 'Cơ bản', summary: 'Cạnh tranh lành mạnh vs độc quyền, quy luật cung-cầu, nguyên nhân lạm phát và các loại thất nghiệp.', keyPoints: ['Phân biệt lạm phát vừa phải, phi mã, siêu lạm phát', 'Biện pháp kiểm soát lạm phát & giảm thất nghiệp', 'Ý nghĩa điều tiết giá cả của quy luật cung - cầu'] },
        { title: 'KTPL 11 - CĐ 05: Thị trường Lao động, Việc làm, Ý tưởng Kinh doanh & Đạo đức Kinh doanh', levelLabel: 'Cơ bản', summary: 'Phân tích cơ hội kinh doanh SWOT, đạo đức kinh doanh bền vững và văn hóa tiêu dùng có trách nhiệm.', keyPoints: ['Năng lực phẩm chất người kinh doanh thành công', 'Quyền lợi người tiêu dùng & trách nhiệm xã hội doanh nghiệp', 'Xây dựng ý tưởng khởi nghiệp phù hợp'] },
        { title: 'KTPL 11 - CĐ 06: Quyền Bình đẳng của Công dân (Bình đẳng giới, Dân tộc, Tôn giáo) & Quyền Dân chủ', levelLabel: 'Cơ bản', summary: 'Quyền bầu cử, ứng cử, tham gia quản lý Nhà nước, khiếu nại tố cáo và quyền tự do ngôn luận, tín ngưỡng.', keyPoints: ['Phân biệt quyền khiếu nại và quyền tố cáo', 'Nguyên tắc bình đẳng trước pháp luật', 'Thực hiện quyền tự do cơ bản gắn với nghĩa vụ công dân'] },
      ],
    },
    {
      subjectTitle: 'Tin học & Công nghệ Lớp 11 (Tự chọn)',
      subtitle: 'CSDL SQL · Khoa học Máy tính · Cơ khí Chế tạo / Chăn nuôi',
      description: 'Hệ điều hành, Phần mềm nguồn mở, Thiết kế Cơ sở dữ liệu Quan hệ SQL, Lập trình Thuật toán và Công nghệ Lớp 11.',
      topics: [
        { title: 'Tin 11 - CĐ 01: Hệ điều hành, Phần mềm nguồn mở & Kiến trúc phần cứng Máy tính', levelLabel: 'Cơ bản', summary: 'Cơ chế quản lý tiến trình/bộ nhớ của OS, phần mềm trên Internet và các cổng kết nối phần cứng.', keyPoints: ['Phân biệt Windows, Linux, Android, iOS', 'Phần mềm mã nguồn mở vs phần mềm thương mại', 'Cấu trúc CPU, RAM, ROM và thiết bị ngoại vi'] },
        { title: 'Tin 11 - CĐ 02: Cơ sở Dữ liệu Quan hệ (Khóa chính, Khóa ngoại, Toàn vẹn dữ liệu)', levelLabel: 'Nâng cao', summary: 'Thiết kế các bảng dữ liệu tránh dư thừa, xác định khóa chính (Primary Key) và liên kết bảng (Foreign Key).', keyPoints: ['Hệ quản trị CSDL (DBMS) & CSDL tập trung/phân tán', 'Quy tắc thiết kế bảng chuẩn hóa', 'Tính nhất quán & toàn vẹn tham chiếu'] },
        { title: 'Tin 11 - CĐ 03: Ngôn ngữ Truy vấn SQL (CREATE, INSERT, SELECT, WHERE, JOIN, GROUP BY)', levelLabel: 'Nâng cao', summary: 'Thực hành tạo bảng, truy vấn lọc dữ liệu phức hợp, kết nối nhiều bảng (INNER JOIN) và hàm tổng hợp.', keyPoints: ['Câu lệnh DDL (CREATE TABLE, ALTER) & DML (INSERT, UPDATE, DELETE)', 'Truy vấn SELECT ... FROM ... JOIN ... WHERE ... ORDER BY', 'Bảo mật và sao lưu cơ sở dữ liệu'] },
        { title: 'Tin 11 - CĐ 04: Thuật toán Tìm kiếm, Sắp xếp, Đệ quy & Chia để trị (Tin 11 CS)', levelLabel: 'Nâng cao', summary: 'Phân tích độ phức tạp O(N), Quick Sort, Merge Sort và thiết kế hàm đệ quy giải bài toán thực tế.', keyPoints: ['Tìm kiếm nhị phân Binary Search O(log N)', 'Sắp xếp chèn, chọn, nổi bọt & sắp xếp nhanh', 'Kỹ thuật chia để trị (Divide and Conquer)'] },
        { title: 'Công nghệ 11 - CĐ 05: Vật liệu Cơ khí, Gia công Cắt gọt, Động cơ Đốt trong & Ô tô', levelLabel: 'Cơ bản', summary: 'Phân loại thép/hợp kim, tiện-phay-CNC, nguyên lý động cơ 4 kỳ và hệ thống truyền lực ô tô.', keyPoints: ['Cơ tính vật liệu & công nghệ gia công CNC', 'Chu trình 4 kỳ nạp-nén-nổ-xả của động cơ', 'Hệ thống truyền lực, phanh & an toàn ô tô'] },
      ],
    },
    {
      subjectTitle: 'GDQP-AN, Thể chất, Nghệ thuật & Hướng nghiệp Lớp 11',
      subtitle: 'Hoạt động bắt buộc · THPT',
      description: 'Quốc phòng an ninh (Luật NVQS, Bắn súng/Lựu đạn, Giao thông), Thể chất và Hướng nghiệp nhóm ngành.',
      topics: [
        { title: 'CĐ 01: GDQP-AN (Nghĩa vụ quân sự, Kỹ thuật sử dụng súng tiểu liên AK & An toàn giao thông)', levelLabel: 'Cơ bản', summary: 'Hiểu rõ Luật Nghĩa vụ quân sự, cấu tạo súng AK/CKC và kiến thức phòng chống tệ nạn xã hội.', keyPoints: ['Điều kiện tạm hoãn và gọi nhập ngũ', 'Quy tắc ngắm bắn & an toàn thao trường', 'Văn hóa ứng xử khi tham gia giao thông'] },
        { title: 'CĐ 02: Thể dục thể thao tự chọn, Nghệ thuật & Đánh giá Năng lực chọn Ngành Đại học', levelLabel: 'Cơ bản', summary: 'Lập hồ sơ năng lực học tập THPT chuẩn bị định hướng xét tuyển Đại học khối A, B, C, D và ĐGNL.', keyPoints: ['Phân tích yêu cầu 22 lĩnh vực ngành nghề', 'Kết hợp điểm mạnh môn tự chọn với ngành mơ ước', 'Phát triển kỹ năng làm việc dự án'] },
      ],
    },
  ];
}

function getGrade12Specs(): SubjectTopicsSpec[] {
  return [
    {
      subjectTitle: 'Toán Lớp 12',
      subtitle: 'Môn học bắt buộc · THPT (Ôn thi Tốt nghiệp THPT & ĐGNL — 14 chuyên đề chia nhỏ)',
      description:
        'Chia nhỏ toàn bộ 14 chuyên đề Toán Lớp 12 chuẩn cấu trúc đề thi mới (Trắc nghiệm nhiều lựa chọn, Đúng/Sai và Trả lời ngắn).',
      topics: [
        {
          title: 'Toán 12 - CĐ 01: Tính Đơn điệu của Hàm số & Bài toán Chứa Tham số m',
          levelLabel: 'Nâng cao',
          summary: 'Xét chiều biến thiên qua dấu đạo hàm y\', cô lập tham số m cho hàm bậc 3 và phân thức bậc nhất/nhất.',
          keyPoints: [
            'Điều kiện hàm số đồng biến/nghịch biến trên R, khoảng (α; β) & đoạn có độ dài k',
            'Hàm bậc 3 đơn điệu trên R: a > 0, Δ_{y\'} ≤ 0 (nhớ xét trường hợp hệ số a chứa m bằng 0)',
            'Hàm phân thức y = (ax+b)/(cx+d) đơn điệu trên khoảng (α; β): ad - bc > 0 và nghiệm mẫu -d/c ∉ (α; β)',
            'Kỹ thuật cô lập tham số m: m ≥ max g(x) hoặc m ≤ min g(x) trên miền D',
            'Xét tính đơn điệu của hàm hợp y = f(u(x)) bằng lập bảng xét dấu u\'(x) · f\'(u(x))',
          ],
        },
        {
          title: 'Toán 12 - CĐ 02: Cực trị Hàm số (Đa thức, Phân thức bậc 2/1, Hàm hợp & Chứa Trị tuyệt đối)',
          levelLabel: 'Nâng cao',
          summary: 'Tìm điểm cực đại, cực tiểu từ đồ thị f\'(x), viết phương trình đường thẳng qua 2 cực trị & đếm cực trị |f(x)|.',
          keyPoints: [
            'Đọc số cực trị từ bảng biến thiên / đồ thị f\'(x) (đếm số nghiệm bội lẻ đổi dấu của f\'(x))',
            'Điều kiện hàm bậc 3 có 2 cực trị x₁, x₂ thỏa hệ thức Vi-ét & phương trình đường thẳng nối 2 cực trị (lấy y chia y\')',
            'Hàm phân thức bậc 2 / bậc 1: 2 cực trị luôn nằm về hai phía của tiệm cận đứng x = -d/c',
            'Số cực trị của y = f(|x|) (gấp đôi bên x > 0 cộng 1) và y = |f(x) + m| (số cực trị f + số giao điểm cắt Ox)',
            'Cực trị hàm hợp g(x) = f(u(x)) + h(x) trong đề ĐGNL và THPT nâng cao',
          ],
        },
        {
          title: 'Toán 12 - CĐ 03: Giá trị lớn nhất, Giá trị nhỏ nhất (GTLN/GTNN) & Bài toán Tối ưu Thực tế',
          levelLabel: 'Nâng cao',
          summary: 'Tìm min/max trên đoạn [a, b], hàm chứa |f(x)+m| và mô hình hóa bài toán tối ưu chi phí, thể tích.',
          keyPoints: [
            'Quy trình tìm GTLN-GTNN trên đoạn [a, b] và trên khoảng mở bằng bảng biến thiên',
            'Min/max hàm số y = |f(x) + m| trên [a, b]: min(|M+m|, |N+m|, 0) và max(|M+m|, |N+m|)',
            'Tối ưu hình học: thể tích hộp/trụ/nón lớn nhất, diện tích toàn phần vật liệu ít nhất',
            'Tối ưu chuyển động & kinh tế: bài toán bơi-chạy thời gian ngắn nhất, giá vé tối đa hóa lợi nhuận',
            'Bài toán cực trị tích hợp liên môn Vật lí - Kinh tế dạng Trả lời ngắn',
          ],
        },
        {
          title: 'Toán 12 - CĐ 04: Đường Tiệm cận, Khảo sát Hàm số & Tương giao Đồ thị',
          levelLabel: 'Nâng cao',
          summary: 'Tiệm cận đứng, ngang, tiệm cận xiên y = ax + b của hàm bậc 2/1 và nhận diện hệ số a, b, c, d qua đồ thị.',
          keyPoints: [
            'Tìm tiệm cận đứng (lim = ±∞), ngang (x → ±∞) và tiệm cận xiên bằng chia đa thức / giới hạn f(x) - ax',
            'Đọc đồ thị hàm bậc 3, bậc 4 trùng phương, phân thức (ax+b)/(cx+d) & (ax²+bx+c)/(dx+e) suy dấu hệ số',
            'Tâm đối xứng của đồ thị bậc 3 (điểm uốn y\'\'=0) và phân thức (giao hai đường tiệm cận)',
            'Phép biến đổi đồ thị chứa trị tuyệt đối & biện luận số nghiệm phương trình f(x) = m',
            'Tiếp tuyến tại điểm, đi qua điểm và bài toán hai điểm đối xứng trên hai nhánh đồ thị',
          ],
        },
        {
          title: 'Toán 12 - CĐ 05: Nguyên hàm (Bảng công thức, Đổi biến số & Nguyên hàm Từng phần)',
          levelLabel: 'Cơ bản',
          summary: 'Tìm họ nguyên hàm của hàm đa thức, phân thức hữu tỉ, lượng giác, hàm mũ e^x, a^x & tìm hằng số C.',
          keyPoints: [
            'Bảng nguyên hàm cơ bản & mở rộng cho hàm hợp tuyến tính ∫f(ax+b)dx = (1/a)F(ax+b) + C',
            'Nguyên hàm phân thức hữu tỉ: chia đa thức và tách phân thức đơn giản A/(x-α) + B/(x-β)',
            'Kỹ thuật đổi biến số u = g(x) (chứa căn, lnx, e^x, lượng giác sin/cos)',
            'Kỹ thuật nguyên hàm từng phần ∫u dv = uv - ∫v du theo thứ tự ưu tiên đặt u: "Nhất log - Nhì đa - Tam lượng - Tứ mũ"',
            'Tìm nguyên hàm F(x) thỏa mãn điều kiện F(x₀) = y₀ hoặc tách hàm cho bởi 2 nhánh',
          ],
        },
        {
          title: 'Toán 12 - CĐ 06: Tích phân Xác định & Kỹ thuật Tích phân Hàm ẩn - Đổi biến Đối xứng',
          levelLabel: 'Nâng cao',
          summary: 'Tính tích phân chứa dấu giá trị tuyệt đối, hàm chẵn-lẻ, hàm hợp và giải phương trình vi phân hàm ẩn.',
          keyPoints: [
            'Tích phân hàm chứa |f(x)| & hàm ghép nhiều công thức (tách cận tại điểm nghiệm / điểm ghép)',
            'Tính chất tích phân đối xứng trên [-a, a] cho hàm chẵn, hàm lẻ & f(x)/(1 + b^x)',
            'Tích phân đổi biến x = a + b - t (King’s property) & công thức tích phân từng phần xác định',
            'Giải tích phân hàm ẩn từ đẳng thức dạng f\'(x) + p(x)f(x) = q(x) bằng nhân thừa số e^{∫p(x)dx}',
            'Đọc diện tích từ đồ thị f\'(x) để so sánh các giá trị f(a), f(b), f(c)',
          ],
        },
        {
          title: 'Toán 12 - CĐ 07: Ứng dụng Tích phân tính Diện tích Hình phẳng & Thể tích Khối Tròn xoay',
          levelLabel: 'Nâng cao',
          summary: 'Tính diện tích miền giới hạn bởi 2–3 đường cong, thể tích vật thể tròn xoay và bài toán cổng Parabol - hầm.',
          keyPoints: [
            'Công thức diện tích hình phẳng S = ∫_a^b |f(x) - g(x)| dx (tách cận tại giao điểm nằm trong [a, b])',
            'Tính diện tích từ đồ thị f\'(x) & ghép hình từ các mảnh Parabol / Đường tròn',
            'Thể tích vật thể có diện tích thiết diện S(x): V = ∫_a^b S(x) dx (lưu ý bài toán bể nước nghiêng)',
            'Thể tích khối tròn xoay quanh trục Ox: V = π ∫_a^b |f²(x) - g²(x)| dx (kiểm tra vị trí cùng phía Ox)',
            'Ứng dụng thực tế: tính thể tích trống đồng, chỏm cầu, bồn dầu, hoa văn gạch men & chuyển động quãng đường s = ∫v(t)dt',
          ],
        },
        {
          title: 'Toán 12 - CĐ 08: Vectơ & Hệ trục Tọa độ Oxyz trong Không gian (Tích có hướng)',
          levelLabel: 'Cơ bản',
          summary: 'Tọa độ điểm, phép toán vectơ, tích vô hướng, tích có hướng [u, v] tính diện tích và thể tích tứ diện.',
          keyPoints: [
            'Tìm tọa độ điểm hình bình hành, trọng tâm tam giác/tứ diện, hình chiếu lên trục/mặt tọa độ',
            'Tích vô hướng u·v tính độ dài đoạn thẳng và góc giữa hai vectơ',
            'Tích có hướng [u, v] = (u₂v₃ - u₃v₂; u₃v₁ - u₁v₃; u₁v₂ - u₂v₁) vuông góc với cả u và v',
            'Diện tích tam giác S = ½|[AB, AC]|, thể tích tứ diện V = ⅙|[AB, AC]·AD| & kiểm tra 4 điểm đồng phẳng',
            'Mô hình hóa vị trí máy bay, trạm radar, mái nhà & hướng di chuyển trong không gian Oxyz',
          ],
        },
        {
          title: 'Toán 12 - CĐ 09: Phương trình Mặt phẳng, Khoảng cách & Góc liên quan Mặt phẳng Oxyz',
          levelLabel: 'Nâng cao',
          summary: 'Viết PT mặt phẳng qua 3 điểm, đoạn chắn, song song/vuông góc, khoảng cách điểm-mặt và góc 2 mặt phẳng.',
          keyPoints: [
            'Tìm vectơ pháp tuyến n = [u₁, u₂] khi mặt phẳng chứa hoặc song song hai vectơ chỉ phương',
            'Phương trình mặt phẳng theo đoạn chắn x/a + y/b + z/c = 1 qua 3 giao điểm trục tọa độ',
            'Công thức khoảng cách d(M, (P)) = |Ax₀+By₀+Cz₀+D|/√(A²+B²+C²) & khoảng cách hai mặt song song',
            'Tính góc giữa hai mặt phẳng cos φ = |n₁·n₂|/(|n₁||n₂|) & mặt phẳng phân giác nhọn/tù',
            'Cực trị mặt phẳng chứa đường thẳng cố định hoặc cách đều tập điểm cho trước',
          ],
        },
        {
          title: 'Toán 12 - CĐ 10: Phương trình Đường thẳng & Mặt cầu trong Không gian Oxyz',
          levelLabel: 'Nâng cao',
          summary: 'Phương trình tham số/chính tắc đường thẳng, vị trí tương đối, hình chiếu vuông góc và mặt cầu.',
          keyPoints: [
            'Viết PT đường thẳng đi qua 2 điểm, giao tuyến 2 mặt phẳng hoặc đường vuông góc chung',
            'Xét 4 vị trí tương đối hai đường thẳng (trùng, song song, cắt, chéo nhau) bằng [u₁, u₂] & M₁M₂',
            'Tính góc đường thẳng - đường thẳng (sin/cos) và góc đường thẳng - mặt phẳng sin φ = |u·n|/(|u||n|)',
            'Phương trình mặt cầu tâm I(a, b, c) bán kính R & điều kiện xác định x²+y²+z²-2ax-2by-2cz+d = 0 (a²+b²+c²-d > 0)',
            'Tương giao mặt phẳng - mặt cầu (đường tròn giao tuyến bán kính r = √(R² - d²)) & đường thẳng tiếp xúc/cắt mặt cầu',
          ],
        },
        {
          title: 'Toán 12 - CĐ 11: Khoảng cách Đường thẳng chéo nhau & Cực trị Hình học Không gian Oxyz',
          levelLabel: 'Nâng cao',
          summary: 'Hình chiếu, điểm đối xứng, đường thẳng cắt-vuông góc và bài toán cực trị Oxyz nâng cao.',
          keyPoints: [
            'Tìm hình chiếu vuông góc & điểm đối xứng của điểm M lên đường thẳng d hoặc mặt phẳng (P)',
            'Khoảng cách điểm đến đường thẳng d(M, d) = |[AM, u]| / |u| & hai đường chéo nhau d(d₁, d₂) = |[u₁, u₂]·M₁M₂| / |[u₁, u₂]|',
            'Phương pháp tham số hóa điểm M ∈ d hoặc dùng tâm tỉ cự tìm giá trị nhỏ nhất ∑ k_i MA_i²',
            'Cực trị độ dài |MA + MB|, diện tích tam giác, khoảng cách d(M, d) cực đại/cực tiểu trên mặt cầu',
            'Gắn hệ trục tọa độ Oxyz giải nhanh các bài toán hình không gian cổ điển khối chóp/lăng trụ',
          ],
        },
        {
          title: 'Toán 12 - CĐ 12: Xác suất có điều kiện P(A|B) & Sơ đồ Hình cây Nhiều giai đoạn',
          levelLabel: 'Nâng cao',
          summary: 'Công thức P(A|B) = P(AB)/P(B), công thức nhân xác suất biến cố phụ thuộc và sơ đồ cây.',
          keyPoints: [
            'Ý nghĩa và công thức P(A|B) = P(A ∩ B) / P(B) (với P(B) > 0) trên không gian mẫu thu gọn',
            'Công thức nhân xác suất tổng quát P(AB) = P(B)·P(A|B) = P(A)·P(B|A)',
            'Kiểm tra tính độc lập hai biến cố: P(A|B) = P(A) ⇔ P(AB) = P(A)P(B)',
            'Vẽ Sơ đồ hình cây (Tree Diagram) tính xác suất các nhánh nối tiếp rút bi không hoàn lại',
            'Ứng dụng xác suất có điều kiện trong phân tích bảng chéo 2×2 (Contingency Table)',
          ],
        },
        {
          title: 'Toán 12 - CĐ 13: Công thức Xác suất Toàn phần & Định lý Bayes (Chẩn đoán & Lọc nhiễu)',
          levelLabel: 'Nâng cao',
          summary: 'Phân hoạch không gian mẫu {B_i}, tính P(A) toàn phần và xác suất hậu nghiệm P(B_k|A) bằng Bayes.',
          keyPoints: [
            'Hệ đầy đủ các biến cố B₁, B₂ (B₁ ∪ B₂ = Ω, B₁ ∩ B₂ = ∅) phân hoạch không gian mẫu',
            'Công thức Xác suất toàn phần: P(A) = P(B₁)P(A|B₁) + P(B₂)P(A|B₂)',
            'Định lý Bayes: P(B_k | A) = [P(B_k)P(A | B_k)] / P(A) suy luận nguyên nhân khi đã biết kết quả',
            'Bài toán kinh điển: xét nghiệm y khoa (dương tính giả / âm tính giả), kiểm soát chất lượng nhà máy, phân loại thư rác',
            'Cập nhật xác suất qua nhiều lần kiểm tra liên tiếp (Bayes lặp 2 lần)',
          ],
        },
        {
          title: 'Toán 12 - CĐ 14: Thống kê Mẫu Ghép nhóm (Phương sai, Độ lệch chuẩn) & Tổng ôn Đề thi THPT mới',
          levelLabel: 'Nâng cao',
          summary: 'Tính khoảng biến thiên, khoảng tứ phân vị Δ_Q, phương sai s² ghép nhóm và chiến thuật làm đề 3 phần.',
          keyPoints: [
            'Khoảng biến thiên R = u_{k+1} - u₁ & Khoảng tứ phân vị Δ_Q = Q₃ - Q₁ bằng công thức nội suy tuyến tính',
            'Tính số trung bình x̄, phương sai s² & độ lệch chuẩn s dùng giá trị đại diện mỗi nhóm',
            'So sánh độ phân tán / độ ổn định hai mẫu số liệu (điểm thi, cân nặng, thời gian hoàn thành)',
            'Chiến thuật làm bài thi 90 phút 3 phần: 12 câu Trắc nghiệm 4 lựa chọn, 4 câu Đúng/Sai, 6 câu Trả lời ngắn',
            'Kỹ năng làm tròn số chuẩn xác & kiểm tra lại điều kiện nghiệm trong phần Trả lời ngắn',
          ],
        },
      ],
    },
    {
      subjectTitle: 'Ngữ văn Lớp 12',
      subtitle: 'Môn học bắt buộc · THPT (GDPT 2018 — 6 chuyên đề)',
      description: 'Thần thoại - Truyện truyền kỳ, Thơ hiện đại - Siêu thực, Phóng sự - Nhật ký, Hài kịch và Tổng ôn Tác gia Hồ Chí Minh.',
      topics: [
        { title: 'Văn 12 - CĐ 01: Tác gia Hồ Chí Minh & Văn chính luận - Thơ ca Cách mạng', levelLabel: 'Nâng cao', summary: 'Tuyên ngôn Độc lập, Nhật ký trong tù và phong cách chính luận ngắn gọn, súc tích, đanh thép.', keyPoints: ['Hệ thống lập luận chặt chẽ trong Tuyên ngôn Độc lập', 'Chất thép và chất tình trong thơ Hồ Chí Minh', 'Quan điểm sáng tác văn nghệ vì nhân dân'] },
        { title: 'Văn 12 - CĐ 02: Tiểu thuyết Hiện đại & Truyện ngắn Hậu chiến (Số đỏ, Nỗi buồn chiến tranh)', levelLabel: 'Nâng cao', summary: 'Nghệ thuật trào phúng, dòng ý thức trần thuật và cái nhìn đa chiều về số phận con người.', keyPoints: ['Nghệ thuật châm biếm bậc thầy của Vũ Trọng Phụng', 'Cấu trúc phi tuyến tính trong văn xuôi hiện đại', 'Giá trị nhân bản hậu chiến'] },
        { title: 'Văn 12 - CĐ 03: Thơ hiện đại (Tây Tiến, Việt Bắc, Đất Nước) & Thơ có yếu tố Siêu thực', levelLabel: 'Nâng cao', summary: 'Cảm hứng lãng mạn - bi tráng, bút pháp sử thi và cấu tứ thơ tự do hiện đại.', keyPoints: ['Hình tượng người lính Tây Tiến & Việt Bắc', 'Chất liệu văn hóa dân gian trong Đất Nước', 'Kỹ năng đọc hiểu thơ mới ngoài SGK'] },
        { title: 'Văn 12 - CĐ 04: Hài kịch (Hồn Trương Ba, da hàng thịt - Lưu Quang Vũ) & Truyện truyền kỳ', levelLabel: 'Cơ bản', summary: 'Xung đột giữa linh hồn và thể xác, tiếng cười phê phán và bài học sống trung thực với chính mình.', keyPoints: ['Đặc trưng thủ pháp phóng đại và nghịch lý Hài kịch', 'Thông điệp triết lý sống của Lưu Quang Vũ', 'Yếu tố kỳ ảo trong Truyện truyền kỳ'] },
        { title: 'Văn 12 - CĐ 05: Phóng sự, Nhật ký (Nhật ký Đặng Thùy Trâm) & Văn bản Thông tin', levelLabel: 'Cơ bản', summary: 'Giá trị lịch sử - nhân văn của thể loại ký và kỹ năng trích dẫn, đánh giá độ tin cậy nguồn tin.', keyPoints: ['Tính phi hư cấu và chi tiết xác thực của Phóng sự - Nhật ký', 'Kỹ năng viết bài phát biểu lễ phát động / bức thư trao đổi', 'Đọc hiểu văn bản thông tin đa phương thức'] },
        { title: 'Văn 12 - CĐ 06: Kỹ năng Viết Nghị luận Xã hội 600 chữ & Nghị luận Văn học So sánh (Thi THPT)', levelLabel: 'Nâng cao', summary: 'Chiến thuật làm bài thi 120 phút với ngữ liệu đọc hiểu 100% ngoài sách giáo khoa.', keyPoints: ['Phân tích đoạn văn/bài thơ mới 100% ngoài SGK', 'Viết đoạn văn NLXH 200 chữ và bài NLVH 600 chữ', 'So sánh hai tác phẩm hoặc hai góc nhìn nghệ thuật'] },
      ],
    },
    {
      subjectTitle: 'Ngoại ngữ 1 (Tiếng Anh) Lớp 12',
      subtitle: 'Môn học bắt buộc · THPT (Global Success)',
      description: 'Ngữ pháp nâng cao B2, từ vựng học thuật qua 10 Units và Luyện đề chuẩn kỳ thi Tốt nghiệp THPT mới.',
      topics: [
        { title: 'Anh 12 - CĐ 01: Life Stories & A Multicultural World (Past Continuous vs Simple & Articles)', levelLabel: 'Cơ bản', summary: 'Thì quá khứ kết hợp kể tiểu sử nhân vật nổi tiếng và quy tắc sử dụng mạo từ a/an/the/zero article.', keyPoints: ['Chủ đề văn hóa đa quốc gia & bản sắc dân tộc', 'Phân biệt trường hợp dùng và không dùng "the"', 'Viết tiểu sử ngắn (Biography)'] },
        { title: 'Anh 12 - CĐ 02: Green Living & Urbanisation (Verbs with Prepositions & Relative Clauses referring to whole clause)', levelLabel: 'Nâng cao', summary: 'Cụm động từ với giới từ, mệnh đề quan hệ "which" thay thế cả mệnh đề và cấu trúc câu kép (Double Comparatives).', keyPoints: ['The more ..., the more ... (So sánh kép)', 'Relative clause ", which ..." nhận xét cả câu trước', 'Từ vựng đô thị hóa và lối sống xanh bền vững'] },
        { title: 'Anh 12 - CĐ 03: The World of Work & Artificial Intelligence (Compound/Complex Sentences & Active/Passive Causative)', levelLabel: 'Nâng cao', summary: 'Câu phức liên từ nhượng bộ, nguyên nhân và thể sai khiến Have/Get something done.', keyPoints: ['Cấu trúc sai khiến Have sb do / Have sth done', 'Từ vựng nghề nghiệp 4.0 & Trí tuệ nhân tạo AI', 'Viết đơn xin việc (Job Application Letter)'] },
        { title: 'Anh 12 - CĐ 04: The World of Mass Media & Wildlife Conservation (Adverbial Clauses of Manner, Condition & Comparison)', levelLabel: 'Nâng cao', summary: 'Mệnh đề trạng ngữ chỉ cách thức (as if/as though), so sánh (as ... as) và bảo tồn thiên nhiên.', keyPoints: ['Like vs As if / As though trong mệnh đề cách thức', 'So sánh truyền thông đại chúng truyền thống vs mạng xã hội', 'Viết bài báo cáo vấn đề bảo tồn động vật hoang dã'] },
        { title: 'Anh 12 - CĐ 05: Luyện đề THPT 40 câu mới (Sắp xếp hội thoại/thư, Cloze, Đọc hiểu 8 câu & 10 câu)', levelLabel: 'Nâng cao', summary: 'Chiến thuật đạt điểm 9+ với dạng bài mới: sắp xếp đoạn văn/hội thoại, điền cụm từ ngữ pháp và đọc hiểu suy luận.', keyPoints: ['Kỹ năng sắp xếp trật tự câu hội thoại - lá thư - đoạn văn', 'Đọc điền mệnh đề quan hệ & cụm từ logic (Cloze)', 'Kỹ thuật Paraphrase & Main Idea trong bài đọc dài'] },
      ],
    },
    {
      subjectTitle: 'Vật lí Lớp 12 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Tự nhiên · THPT (8 chuyên đề chia nhỏ)',
      description: 'Chia nhỏ toàn bộ Vật lí Nhiệt, Khí lý tưởng, Từ trường - Điện xoay chiều và Vật lí Hạt nhân Lớp 12.',
      topics: [
        { title: 'Lí 12 - CĐ 01: Vật lí Nhiệt: Mô hình Động học Phân tử, Nội năng & Nguyên lý I Nhiệt động lực học', levelLabel: 'Cơ bản', summary: 'Cấu trúc chất rắn/lỏng/khí, độ biến thiên nội năng ΔU = A + Q và thang đo nhiệt độ Kelvin - Celsius.', keyPoints: ['Quy ước dấu của công A và nhiệt lượng Q', 'Chuyển thể nóng chảy, hóa hơi và cân bằng nhiệt', 'Đồ thị nhiệt độ theo thời gian đun nóng'] },
        { title: 'Lí 12 - CĐ 02: Nhiệt dung riêng, Nhiệt nóng chảy riêng & Nhiệt hóa hơi riêng (Thực hành)', levelLabel: 'Nâng cao', summary: 'Công thức Q = mcΔT, Q = λm, Q = Lm và thiết kế thí nghiệm đo nhiệt dung riêng của nước.', keyPoints: ['Tính công suất nhiệt & hiệu suất ấm đun', 'Xử lý số liệu đồ thị thực nghiệm đo λ và L', 'Cân bằng nhiệt giữa nước đá và hơi nước'] },
        { title: 'Lí 12 - CĐ 03: Khí Lý tưởng: Định luật Boyle, Charles & Phương trình trạng thái pV = nRT', levelLabel: 'Nâng cao', summary: 'Đọc đồ thị đẳng nhiệt (Hyperbol), đẳng áp, đẳng tích trong các hệ tọa độ (p,V), (V,T), (p,T).', keyPoints: ['Áp suất chất khí theo mô hình động học phân tử p = ⅓nmv²', 'Bài toán ống thủy tinh chứa thủy ngân & khí cầu', 'Động năng trung bình phân tử khí phụ thuộc nhiệt độ T'] },
        { title: 'Lí 12 - CĐ 04: Từ trường, Cảm ứng từ B & Lực từ tác dụng lên Dây dẫn mang dòng điện (F = BIL sin α)', levelLabel: 'Nâng cao', summary: 'Quy tắc bàn tay phải xác định chiều đường sức từ, quy tắc bàn tay trái xác định lực từ và cân dòng điện.', keyPoints: ['Từ trường dòng điện thẳng, tròn và ống dây', 'Cân bằng thanh kim loại mang dòng điện trên ray nghiêng', 'Ứng dụng nguyên lý động cơ điện một chiều'] },
        { title: 'Lí 12 - CĐ 05: Cảm ứng Điện từ (Định luật Faraday - Lenz) & Suất điện động Cảm ứng', levelLabel: 'Nâng cao', summary: 'Tính từ thông Φ = NBS cos α, xác định chiều dòng điện cảm ứng và thanh dẫn chuyển động cắt đường sức.', keyPoints: ['Chiều dòng điện cảm ứng chống lại nguyên nhân sinh ra nó', 'Độ lớn suất điện động |e| = |ΔΦ/Δt| và e = Blv sin θ', 'Dòng điện Foucault và phanh từ trường'] },
        { title: 'Lí 12 - CĐ 06: Dòng điện Xoay chiều, Máy phát điện, Máy biến áp & Truyền tải Điện năng', levelLabel: 'Nâng cao', summary: 'Giá trị hiệu dụng I = I₀/√2, công thức máy biến áp U₁/U₂ = N₁/N₂ và giảm hao phí điện năng ΔP = P²R/U².', keyPoints: ['Liên hệ giá trị cực đại, hiệu dụng và tức thời', 'Tính công suất tỏa nhiệt và hệ số công suất cos φ', 'Bài toán tăng áp giảm công suất hao phí đường dây'] },
        { title: 'Lí 12 - CĐ 07: Sóng Điện từ, Cấu tạo Hạt nhân, Độ hụt khối & Năng lượng Liên kết', levelLabel: 'Nâng cao', summary: 'Ký hiệu hạt nhân A_Z X, tính năng lượng liên kết riêng Δmc² và dự đoán độ bền vững hạt nhân.', keyPoints: ['1 u = 931,5 MeV/c² & công thức tính năng lượng liên kết riêng', 'Hạt nhân bền vững nhất có A từ 50 đến 80', 'Sóng điện từ trong truyền thông vô tuyến'] },
        { title: 'Lí 12 - CĐ 08: Phóng xạ (α, β⁻, β⁺, γ), Định luật Phóng xạ & Phản ứng Phân hạch - Nhiệt hạch', levelLabel: 'Nâng cao', summary: 'Tính khối lượng chất còn lại/phân rã m = m₀ · 2^(-t/T), tỉ số hạt nhân con/mẹ và cân bằng năng lượng phản ứng.', keyPoints: ['Định tuổi cổ vật bằng Carbon-14 & Đá địa chất bằng Urani', 'Năng lượng tỏa ra của phản ứng hạt nhân', 'Cơ chế phản ứng dây chuyền nhà máy điện hạt nhân & năng lượng Mặt Trời'] },
      ],
    },
    {
      subjectTitle: 'Hóa học Lớp 12 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Tự nhiên · THPT (8 chuyên đề chia nhỏ)',
      description: 'Este - Lipit, Cacbohiđrat, Amin - Amino axit - Protein, Polime, Pin điện - Điện phân, Đại cương Kim loại & Nhóm IA/IIA + Kim loại chuyển tiếp.',
      topics: [
        { title: 'Hóa 12 - CĐ 01: Este, Lipit (Chất béo), Xà phòng hóa & Chất giặt rửa tổng hợp', levelLabel: 'Nâng cao', summary: 'Danh pháp este, thủy phân trong kiềm/axit, chỉ số axit/xà phòng hóa và hiđro hóa chất béo.', keyPoints: ['Viết đồng phân este no đơn chức & este của phenol', 'Bài toán thủy phân este tạo anđehit/xeton/2 muối', 'So sánh xà phòng tự nhiên và chất giặt rửa tổng hợp'] },
        { title: 'Hóa 12 - CĐ 02: Cacbohiđrat (Glucozơ, Fructozơ, Saccarozơ, Tinh bột, Xenlulozơ)', levelLabel: 'Cơ bản', summary: 'Cấu tạo mạch hở/mạch vòng α/β, phản ứng tráng bạc, Cu(OH)₂, thủy phân tinh bột - xenlulozơ và điều chế etanol.', keyPoints: ['Phân biệt tính khử Glucozơ vs Fructozơ vs Saccarozơ', 'Sơ đồ phản ứng tinh bột → glucozơ → ancol etylic', 'Sản xuất tơ visco, thuốc súng không khói từ xenlulozơ'] },
        { title: 'Hóa 12 - CĐ 03: Amin, Amino axit (Tính lưỡng tính), Peptit & Protein - Enzyme', levelLabel: 'Nâng cao', summary: 'Tính bazơ của amin, dạng ion lưỡng cực của amino axit, thủy phân peptit và phản ứng màu biure.', keyPoints: ['So sánh lực bazơ amin thơm, amoniac và amin bậc 1, 2', 'Bài toán amino axit tác dụng lần lượt HCl rồi NaOH', 'Thủy phân không hoàn toàn chuỗi peptit xác định cấu trúc'] },
        { title: 'Hóa 12 - CĐ 04: Polime & Vật liệu Polime (Chất dẻo, Tơ, Cao su, Keo dán tổng hợp)', levelLabel: 'Cơ bản', summary: 'Phân biệt phản ứng trùng hợp và trùng ngưng, lưu hóa cao su và tái chế nhựa.', keyPoints: ['Monome tương ứng của PE, PVC, PP, PPF, Nilon-6,6, Tơ olon', 'Phản ứng cắt mạch, giữ mạch và tăng mạch polime', 'Tính hệ số polime hóa trung bình n'] },
        { title: 'Hóa 12 - CĐ 05: Thế Điện cực chuẩn, Pin Điện hóa (Galvani) & Điện phân Dung dịch - Nóng chảy', levelLabel: 'Nâng cao', summary: 'Tính sức điện động E°pin = E°cathode - E°anode, thứ tự điện phân các ion tại hai điện cực và định luật Faraday.', keyPoints: ['Dự đoán chiều phản ứng oxi hóa khử từ cặp thế điện cực', 'Thứ tự điện phân CuSO₄ + NaCl tại anot và catot', 'Tính khối lượng chất thoát ra bằng công thức m = AIt/(nF)'] },
        { title: 'Hóa 12 - CĐ 06: Đại cương Kim loại, Hợp kim, Tách kim loại & Ăn mòn Điện hóa', levelLabel: 'Nâng cao', summary: 'Liên kết kim loại, phương pháp thủy luyện/nhiệt luyện/điện phân và bảo vệ kim loại bằng điện cực hi sinh.', keyPoints: ['Điều kiện xảy ra ăn mòn điện hóa học', 'Chọn phương pháp điều chế phù hợp cho từng nhóm kim loại', 'Bài toán kim loại tác dụng hỗn hợp muối Fe³⁺, Cu²⁺, Ag⁺'] },
        { title: 'Hóa 12 - CĐ 07: Kim loại Kiềm (Nhóm IA), Kiềm thổ (Nhóm IIA) & Nước cứng', levelLabel: 'Cơ bản', summary: 'Phản ứng màu ngọn lửa, quy trình Solvay sản xuất Na₂CO₃/NaHCO₃ và cách làm mềm nước cứng tạm thời/vĩnh cửu.', keyPoints: ['Nhận biết kim loại IA, IIA qua màu ngọn lửa', 'Đồ thị CO₂ sục vào dung dịch Ca(OH)₂/Ba(OH)₂', 'Nguyên tắc làm mềm nước cứng bằng Na₂CO₃, Na₃PO₄, nhựa trao đổi ion'] },
        { title: 'Hóa 12 - CĐ 08: Sơ lược Dãy Kim loại chuyển tiếp thứ nhất & Phức chất (Cu, Fe, Cr, Mn)', levelLabel: 'Nâng cao', summary: 'Cấu hình electron d, nhiều trạng thái oxi hóa, màu sắc ion/phức chất và chuẩn độ Fe²⁺ bằng KMnO₄.', keyPoints: ['Đồng phân hình học & cấu trúc tứ diện/vuông phẳng/bát diện của phức chất', 'Phản ứng chuẩn độ FeSO₄ bằng KMnO₄ trong môi trường H₂SO₄', 'Cân bằng [Cu(H₂O)₆]²⁺ sang [Cu(NH₃)₄(H₂O)₂]²⁺ và [CuCl₄]²⁻'] },
      ],
    },
    {
      subjectTitle: 'Sinh học Lớp 12 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Tự nhiên · THPT (7 chuyên đề chia nhỏ)',
      description: 'Di truyền phân tử, Điều hòa gen Operon Lac, Quy luật Di truyền NST, Di truyền Quần thể - Người, Tiến hóa & Sinh thái học.',
      topics: [
        { title: 'Sinh 12 - CĐ 01: ADN, Nhân đôi ADN, Phiên mã, Dịch mã & Điều hòa Hoạt động Gen (Operon Lac)', levelLabel: 'Nâng cao', summary: 'Cơ chế tổng hợp ADN bán bảo toàn, giải mã bộ ba mARN và mô hình Operon Lac ở E. coli.', keyPoints: ['Vai trò enzyme Helicase, ADN polymerase, Ligase trên 2 mạch', 'Cấu trúc vùng P, O và nhóm gen cấu trúc Z, Y, A', 'Hậu quả đột biến tại vùng P, O hoặc gen điều hòa lacI'] },
        { title: 'Sinh 12 - CĐ 02: Đột biến Gen, Cấu trúc NST, Đột biến Cấu trúc & Số lượng NST', levelLabel: 'Nâng cao', summary: 'Cơ chế phát sinh đột biến điểm do 5-BU, mất/lặp/đảo/chuyển đoạn và thể tam bội, tứ bội, lệch bội.', keyPoints: ['Tính số nuclêôtit sau đột biến điểm & số chuỗi polipeptit', 'Ứng dụng chuyển đoạn/mất đoạn NST trong chọn giống', 'Xác định kiểu gen giao tử thể 3n, 4n (phương pháp hình chữ nhật/tam giác)'] },
        { title: 'Sinh 12 - CĐ 03: Quy luật Di truyền Menđen (Phân li độc lập) & Tương tác Gen - Tác động Đa hiệu', levelLabel: 'Nâng cao', summary: 'Biện luận phép lai 2-3 cặp gen, tỷ lệ 9:7, 9:6:1, 12:3:1, 13:3 và ứng dụng ưu thế lai.', keyPoints: ['Nhận diện nhanh tỷ lệ kiểu hình tương tác bổ sung & át chế', 'Tính tỷ lệ kiểu gen dị hợp/đồng hợp bằng tích xác suất', 'Cơ chế gen đa hiệu trong hội chứng Marfan'] },
        { title: 'Sinh 12 - CĐ 04: Di truyền Liên kết Gen, Hoán vị Gen (Morgan), Giới tính & Ngoài nhân', levelLabel: 'Nâng cao', summary: 'Tính tần số hoán vị f ≤ 50%, xác định vị trí gen trên NST X/Y và di truyền theo dòng mẹ (ti thể, lục lạp).', keyPoints: ['Tìm f% từ tỷ lệ cá thể mang hai tính trạng lặn [ab/ab]', 'Phân biệt gen nằm trên X (không alen trên Y) và trên vùng tương đồng X-Y', 'Phương pháp phát hiện di truyền ngoài nhân bằng lai thuận nghịch'] },
        { title: 'Sinh 12 - CĐ 05: Di truyền Quần thể (Hardy-Weinberg), Chọn giống & Di truyền Học Người (Phả hệ)', levelLabel: 'Nâng cao', summary: 'Quần thể tự thụ phấn vs ngẫu phối, liệu pháp gen, PCR và giải bài tập phả hệ tính xác suất sinh con.', keyPoints: ['Cấu trúc di truyền quần thể qua n thế hệ tự phối', 'Kiểm tra trạng thái cân bằng Hardy-Weinberg p²AA + 2pqAa + q²aa = 1', '3 bước giải nhanh bài toán Phả hệ hai bệnh độc lập hoặc liên kết'] },
        { title: 'Sinh 12 - CĐ 06: Bằng chứng Tiến hóa, Học thuyết Darwin & Thuyết Tiến hóa Tổng hợp Hiện đại', levelLabel: 'Cơ bản', summary: 'Cơ quan tương đồng/tương tự, 5 nhân tố tiến hóa (Đột biến, Di nhập gen, Chọn lọc, Phiêu bạt, Giao phối không ngẫu nhiên) và hình thành loài.', keyPoints: ['Phân biệt tác động của 5 nhân tố tiến hóa lên tần số alen', 'Cách li trước hợp tử và sau hợp tử', 'Quá trình hình thành loài bằng con đường địa lý & đa bội hóa'] },
        { title: 'Sinh 12 - CĐ 07: Sinh thái học Cá thể, Quần thể, Quần xã, Hệ sinh thái & Sinh quyển', levelLabel: 'Cơ bản', summary: 'Giới hạn sinh thái, 3 kiểu phân bố quần thể, mối quan hệ hỗ trợ-đối kháng, lưới thức ăn và hiệu suất sinh thái.', keyPoints: ['Tính mật độ, kích thước quần thể & hiệu suất sinh thái (10%)', 'Tháp sinh khối, tháp số lượng & tháp năng lượng', 'Diễn thế nguyên sinh và diễn thế thứ sinh'] },
      ],
    },
    {
      subjectTitle: 'Lịch sử Lớp 12',
      subtitle: 'Môn học bắt buộc · THPT (7 chuyên đề)',
      description: 'Thế giới trong & sau Chiến tranh Lạnh, ASEAN, Cách mạng tháng Tám, Kháng chiến 1945–1975, Đổi mới 1986 và Hồ Chí Minh.',
      topics: [
        { title: 'Sử 12 - CĐ 01: Trật tự Thế giới sau 1945, Liên hợp quốc & Chiến tranh Lạnh đến Trật tự Đa cực', levelLabel: 'Cơ bản', summary: 'Hội nghị Ianta, vai trò Liên hợp quốc, cục diện hai cực và xu thế hòa hoãn - đa cực sau 1991.', keyPoints: ['Nguyên tắc hoạt động của Liên hợp quốc', 'Nguyên nhân sụp đổ trật tự hai cực Ianta', 'Đặc trưng trật tự thế giới đa cực nhiều trung tâm'] },
        { title: 'Sử 12 - CĐ 02: Sự hình thành và phát triển của ASEAN & Cộng đồng ASEAN 2015', levelLabel: 'Cơ bản', summary: 'Từ Tuyên bố Bangkok 1967 đến Hiến chương ASEAN và 3 trụ cột Cộng đồng ASEAN.', keyPoints: ['Quá trình mở rộng từ ASEAN 5 lên ASEAN 10', '3 trụ cột: Chính trị-An ninh, Kinh tế, Văn hóa-Xã hội', 'Vai trò và đóng góp của Việt Nam trong ASEAN'] },
        { title: 'Sử 12 - CĐ 03: Cách mạng Tháng Tám 1945 & Kháng chiến chống Thực dân Pháp (1945–1954)', levelLabel: 'Nâng cao', summary: 'Thời cơ ngàn năm có một năm 1945, chiến dịch Việt Bắc 1947, Biên giới 1950 và Điện Biên Phủ 1954.', keyPoints: ['Bài học nắm bắt thời cơ & khởi nghĩa từng phần lên tổng khởi nghĩa', 'Đường lối kháng chiến toàn dân, toàn diện, trường kỳ', 'Ý nghĩa chiến thắng Điện Biên Phủ và Hiệp định Giơnevơ'] },
        { title: 'Sử 12 - CĐ 04: Kháng chiến chống Mỹ cứu nước (1954–1975) & Đại thắng Mùa Xuân 1975', levelLabel: 'Nâng cao', summary: 'Phong trào Đồng Khởi, đánh bại các chiến lược chiến tranh, Mậu Thân 1968, Điện Biên Phủ trên không 1972 và Chiến dịch Hồ Chí Minh.', keyPoints: ['So sánh các chiến lược Chiến tranh đặc biệt, Cục bộ, Việt Nam hóa', 'Mặt trận ngoại giao & Hiệp định Paris 1973', 'Nghệ thuật chỉ đạo 3 chiến dịch Tây Nguyên, Huế-Đà Nẵng, Hồ Chí Minh'] },
        { title: 'Sử 12 - CĐ 05: Công cuộc Đổi mới Đất nước từ 1986 đến nay & Hội nhập Quốc tế', levelLabel: 'Nâng cao', summary: 'Đường lối đổi mới Đại hội VI (1986), thành tựu kinh tế thị trường định hướng XHCN và ngoại giao đa phương hóa.', keyPoints: ['Nội dung cốt lõi đường lối Đổi mới 1986', 'Thành tựu thoát khủng hoảng, tăng trưởng và xóa đói giảm nghèo', 'Bài học kinh nghiệm công cuộc Đổi mới'] },
        { title: 'Sử 12 - CĐ 06: Lịch sử Hoạt động Đối ngoại của Việt Nam thời Cận - Hiện đại', levelLabel: 'Cơ bản', summary: 'Hoạt động ngoại giao đầu thế kỷ XX, thời kỳ 1945–1975 và chính sách ngoại giao cây tre Việt Nam.', keyPoints: ['Hoạt động đối ngoại của Phan Bội Châu, Phan Châu Trinh, Nguyễn Ái Quốc', 'Ngoại giao giai đoạn 1945–1946 "dĩ bất biến ứng vạn biến"', 'Hội nhập ASEAN, WTO và đối tác chiến lược toàn diện'] },
        { title: 'Sử 12 - CĐ 07: Hồ Chí Minh trong Lịch sử Việt Nam (Hành trình tìm đường cứu nước & Di sản)', levelLabel: 'Nâng cao', summary: 'Từ Nguyễn Tất Thành đến Nguyễn Ái Quốc - Hồ Chí Minh, sáng lập Đảng, lãnh đạo cách mạng và tư tưởng bất hủ.', keyPoints: ['Bước ngoặt đọc Sơ thảo Luận cương Lênin (7/1920)', 'Vai trò hợp nhất các tổ chức cộng sản 1930', 'Giá trị tư tưởng, đạo đức, phong cách Hồ Chí Minh'] },
      ],
    },
    {
      subjectTitle: 'Địa lí & Giáo dục Kinh tế - Pháp luật Lớp 12 (Tự chọn)',
      subtitle: 'Nhóm Khoa học Xã hội · THPT (8 chuyên đề)',
      description: 'Địa lí Tự nhiên - Dân cư - Ngành kinh tế - 7 Vùng kinh tế Việt Nam và Kinh tế vĩ mô, Pháp luật Quốc tế Lớp 12.',
      topics: [
        { title: 'Địa 12 - CĐ 01: Vị trí địa lí, Thiên nhiên Nhiệt đới ẩm Gió mùa & Phân hóa đa dạng', levelLabel: 'Cơ bản', summary: 'Tọa độ địa lí, Biển Đông, gió mùa Đông Bắc/Tây Nam và phân hóa Bắc-Nam, Đông-Tây, theo độ cao.', keyPoints: ['Ảnh hưởng của Biển Đông đến khí hậu và sinh vật Việt Nam', 'Đặc điểm 3 đai cao tự nhiên', 'Thiên tai và bảo vệ môi trường tự nhiên'] },
        { title: 'Địa 12 - CĐ 02: Dân cư, Lao động, Việc làm & Đô thị hóa Việt Nam', levelLabel: 'Cơ bản', summary: 'Cơ cấu dân số vàng & già hóa dân số, phân bố dân cư đồng bằng/miền núi và chất lượng nguồn lao động.', keyPoints: ['Vấn đề giải quyết việc làm thành thị và nông thôn', 'Chuyển dịch cơ cấu lao động theo ngành kinh tế', 'Phân tích bảng số liệu và vẽ biểu đồ dân số'] },
        { title: 'Địa 12 - CĐ 03: Chuyển dịch Cơ cấu Kinh tế, Nông - Lâm - Thủy sản, Công nghiệp & Dịch vụ', levelLabel: 'Nâng cao', summary: 'Vùng chuyên canh cây công nghiệp, thủy sản nuôi trồng/khai thác, chuyển dịch cơ cấu công nghiệp xanh và du lịch.', keyPoints: ['Điều kiện phát triển cây công nghiệp lâu năm & đánh bắt xa bờ', 'Các ngành công nghiệp trọng điểm (Năng lượng, Chế biến, Điện tử)', 'Mạng lưới giao thông vận tải, thương mại và du lịch'] },
        { title: 'Địa 12 - CĐ 04: Phân tích 7 Vùng Kinh tế & Phát triển Kinh tế Biển đảo - Bảo vệ Chủ quyền', levelLabel: 'Nâng cao', summary: 'Thế mạnh và hạn chế TDMNBB, ĐBSH, Bắc Trung Bộ, Duyên hải Nam Trung Bộ, Tây Nguyên, Đông Nam Bộ, ĐBSCL.', keyPoints: ['Chuyên môn hóa sản xuất của 7 vùng kinh tế', 'Phát triển tổng hợp kinh tế biển đảo', 'Khai thác Atlat Địa lí Việt Nam giải nhanh câu hỏi vùng'] },
        { title: 'KTPL 12 - CĐ 05: Tăng trưởng - Phát triển Kinh tế, Hội nhập Quốc tế & Bảo hiểm - An sinh Xã hội', levelLabel: 'Cơ bản', summary: 'Chỉ số GDP, GNI, HDI, toàn cầu hóa thương mại, các loại hình bảo hiểm (BHXH, BHYT, BHTN) và quỹ an sinh.', keyPoints: ['Phân biệt Tăng trưởng kinh tế vs Phát triển bền vững', 'Các hình thức hội nhập song phương, khu vực, toàn cầu', 'Quyền lợi và trách nhiệm tham gia bảo hiểm xã hội, y tế'] },
        { title: 'KTPL 12 - CĐ 06: Lập kế hoạch Kinh doanh, Trách nhiệm Xã hội Doanh nghiệp & Quản lý Tài chính Gia đình', levelLabel: 'Cơ bản', summary: 'Xác định dòng tiền thu-chi, dự phòng rủi ro tài chính, nghĩa vụ nộp thuế và đạo đức doanh nghiệp.', keyPoints: ['Quy tắc phân bổ ngân sách cá nhân/gia đình', 'Các bước lập kế hoạch kinh doanh thực tế', 'Nghĩa vụ nộp thuế và bảo vệ môi trường của doanh nghiệp'] },
        { title: 'KTPL 12 - CĐ 07: Quyền và Nghĩa vụ Công dân về Kinh tế, Văn hóa, An sinh & Sở hữu Tài sản', levelLabel: 'Cơ bản', summary: 'Quyền tự do kinh doanh, nghĩa vụ thuế, quyền sở hữu trí tuệ, bảo vệ di sản văn hóa và hôn nhân gia đình.', keyPoints: ['Quyền sở hữu tài sản & quyền thừa kế', 'Quyền và nghĩa vụ trong kinh doanh, nộp thuế', 'Quyền tác giả và sở hữu công nghiệp'] },
        { title: 'KTPL 12 - CĐ 08: Công pháp Quốc tế, Quyền và Nghĩa vụ Công dân trước Pháp luật Quốc tế', levelLabel: 'Nâng cao', summary: 'Các nguyên tắc cơ bản của Luật Quốc tế, Công ước Luật biển 1982, WTO và hợp đồng thương mại quốc tế.', keyPoints: ['5 nguyên tắc cơ bản của Pháp luật Quốc tế', 'Vùng lãnh hải, đặc quyền kinh tế theo UNCLOS 1982', 'Giải quyết tranh chấp thương mại quốc tế'] },
      ],
    },
    {
      subjectTitle: 'Tin học & Công nghệ Lớp 12 (Tự chọn)',
      subtitle: 'Trí tuệ nhân tạo · Mạng máy tính · HTML/CSS · Điện tử / Lâm nghiệp',
      description: 'Giới thiệu AI, Giao thức mạng TCP/IP, Thiết kế Web HTML5 & CSS3, An toàn dữ liệu và Công nghệ Điện tử 12.',
      topics: [
        { title: 'Tin 12 - CĐ 01: Trí tuệ nhân tạo (AI), Học máy & Đạo đức sử dụng AI có trách nhiệm', levelLabel: 'Cơ bản', summary: 'Khả năng và giới hạn của AI tạo sinh, ứng dụng trong y tế - giáo dục - giao thông và rủi ro thiên kiến.', keyPoints: ['Phân biệt AI hẹp (ANI) và AI tổng quát (AGI)', 'Nguyên lý học có giám sát/không giám sát cơ bản', 'Bảo vệ quyền riêng tư và kiểm chứng thông tin AI'] },
        { title: 'Tin 12 - CĐ 02: Mạng Máy tính, Giao thức TCP/IP, Router/Switch & Chia sẻ Tài nguyên mạng', levelLabel: 'Cơ bản', summary: 'Địa chỉ IPv4/IPv6, tên miền DNS, thiết bị mạng Modem/Access Point và thiết lập mạng LAN.', keyPoints: ['Chức năng Router, Switch, Modem và Wifi Access Point', 'Giao thức HTTP/HTTPS, DNS và truyền gói tin TCP/IP', 'Bảo mật mạng không dây WPA3'] },
        { title: 'Tin 12 - CĐ 03: Thiết kế Trang Web với HTML5 (Cấu trúc thẻ, Bảng, Biểu mẫu Form & Đa phương tiện)', levelLabel: 'Nâng cao', summary: 'Sử dụng các thẻ ngữ nghĩa header, nav, section, form input và nhúng video/audio chuẩn HTML5.', keyPoints: ['Cấu trúc DOM và thẻ HTML ngữ nghĩa', 'Tạo bảng table và biểu mẫu form thu thập thông tin', 'Tạo siêu liên kết nội bộ và liên kết ngoài'] },
        { title: 'Tin 12 - CĐ 04: Định dạng Giao diện với CSS3 (Bộ chọn, Box Model, Flexbox & Responsive)', levelLabel: 'Nâng cao', summary: 'Sử dụng Class/ID Selector, mô hình hộp Margin-Border-Padding, bố cục Flexbox và giao diện di động.', keyPoints: ['Thứ tự ưu tiên CSS & Box Model', 'Bố cục trang web với Flexbox / Grid', 'Nhóm ngành nghề quản trị mạng và phát triển Web'] },
        { title: 'Công nghệ 12 - CĐ 05: Kỹ thuật Điện 3 pha, Điện tử Số (Cổng Logic, Flip-Flop) & Vi điều khiển', levelLabel: 'Nâng cao', summary: 'Hệ thống điện quốc gia 3 pha, khuếch đại thuật toán Op-Amp, cổng logic tổ hợp và lập trình vi điều khiển.', keyPoints: ['Liên hệ điện áp dây và pha U_d = √3 U_p', 'Bảng chân lý cổng AND, OR, NOT, NAND, NOR', 'Ứng dụng vi điều khiển Arduino/ESP trong IoT'] },
      ],
    },
    {
      subjectTitle: 'GDQP-AN, Thể chất, Nghệ thuật & Hướng nghiệp Lớp 12',
      subtitle: 'Hoạt động bắt buộc · THPT',
      description: 'Quốc phòng an ninh lớp 12, Rèn luyện thể chất và Kế hoạch Tuyển sinh Đại học - Cao đẳng.',
      topics: [
        { title: 'CĐ 01: GDQP-AN (Bảo vệ Tổ quốc, An ninh phi truyền thống & Tuyển sinh Quân sự - Công an)', levelLabel: 'Cơ bản', summary: 'Chiến lược bảo vệ Tổ quốc, kỹ thuật chiến đấu bộ binh và điều kiện sơ tuyển các trường Quân đội/Công an.', keyPoints: ['Nhận diện nguy cơ an ninh phi truyền thống', 'Kỹ năng phòng tránh bom mìn & thiên tai', 'Quy trình đăng ký xét tuyển khối trường Quốc phòng - An ninh'] },
        { title: 'CĐ 02: Chuẩn bị Hồ sơ Xét tuyển Đại học (THPT, ĐGNL, IELTS) & Lựa chọn Nghề nghiệp', levelLabel: 'Nâng cao', summary: 'Chiến lược đặt nguyện vọng xét tuyển thông minh theo 22 lĩnh vực ngành nghề quốc gia.', keyPoints: ['So sánh phương thức xét tuyển học bạ, THPT và ĐGNL', 'Đọc hiểu khung lương, nhu cầu thị trường của 22 lĩnh vực', 'Kỹ năng quản lý thời gian ôn thi giai đoạn nước rút'] },
      ],
    },
  ];
}

function getGradeSubjectSpecs(grade: number): SubjectTopicsSpec[] {
  const careerTopicBlock: SubjectTopicsSpec = {
    subjectTitle: `Toàn bộ Ngành nghề định hướng (Khung Lớp ${grade})`,
    subtitle: 'Bản đồ 22 lĩnh vực ngành nghề từ Lớp 1 đến Lớp 12',
    description: `Ghi nhận đầy đủ 22 lĩnh vực nghề nghiệp quốc gia gắn với năng lực môn học của học sinh Lớp ${grade}.`,
    topics: [
      {
        title: 'Khối Sư phạm, Nghệ thuật, Nhân văn, Báo chí & Ngôn ngữ (Mã 714–732)',
        levelLabel: 'Định hướng ngành nghề',
        summary: `Giới thiệu nhóm ngành Sư phạm, Mỹ thuật - Thiết kế, Ngôn ngữ học, Tâm lý học và Truyền thông cho Lớp ${grade}.`,
        keyPoints: ALL_22_CAREER_FIELDS.slice(0, 5),
      },
      {
        title: 'Khối Kinh doanh, Tài chính, Kế toán, Marketing & Pháp luật (Mã 734–738)',
        levelLabel: 'Định hướng ngành nghề',
        summary: 'Các nghề nghiệp về Quản trị, Ngân hàng, Kiểm toán, Logistics và Hành nghề Luật.',
        keyPoints: ALL_22_CAREER_FIELDS.slice(5, 7),
      },
      {
        title: 'Khối Khoa học Tự nhiên, Toán, CNTT, Kỹ thuật & Kiến trúc (Mã 742–758)',
        levelLabel: 'Định hướng ngành nghề',
        summary: 'Các nghề nghiệp STEM: Phần mềm, AI, Dữ liệu, Cơ điện tử, Vi mạch, Xây dựng và Kiến trúc.',
        keyPoints: ALL_22_CAREER_FIELDS.slice(7, 15),
      },
      {
        title: 'Khối Y - Dược, Nông Lâm Thủy sản, Du lịch, Môi trường & An ninh (Mã 762–786)',
        levelLabel: 'Định hướng ngành nghề',
        summary: 'Các nghề nghiệp chăm sóc sức khỏe, Thú y, Nông nghiệp công nghệ cao, Khách sạn và An ninh quốc phòng.',
        keyPoints: ALL_22_CAREER_FIELDS.slice(15),
      },
    ],
  };

  if (grade === 10) return [...getGrade10Specs(), careerTopicBlock];
  if (grade === 11) return [...getGrade11Specs(), careerTopicBlock];
  if (grade === 12) return [...getGrade12Specs(), careerTopicBlock];

  if (grade <= 5) {
    const isGrade1or2 = grade <= 2;
    const specs: SubjectTopicsSpec[] = [
      {
        subjectTitle: `Tiếng Việt Lớp ${grade}`,
        subtitle: 'Môn học bắt buộc · Tiểu học',
        description: `Chia nhỏ toàn bộ chuyên đề Tiếng Việt Lớp ${grade}: âm vần, chính tả, luyện từ và câu, đọc hiểu, cảm thụ và tập làm văn.`,
        topics: [
          {
            title: isGrade1or2 ? 'Chuyên đề 1: Âm, vần, thanh điệu & Quy tắc chính tả' : `Chuyên đề 1: Mở rộng vốn từ & Chính tả nâng cao Lớp ${grade}`,
            levelLabel: 'Cơ bản',
            summary: `Nắm chắc hệ thống âm vần, quy tắc viết hoa, phân biệt âm đầu/vần dễ lẫn ở Lớp ${grade}.`,
            keyPoints: ['Phân biệt nguyên âm, phụ âm, vần', 'Quy tắc chính tả c/k, g/gh, ng/ngh', 'Viết đúng chữ hoa và dấu câu'],
          },
          {
            title: `Chuyên đề 2: Từ loại (Danh từ, Động từ, Tính từ, Đại từ) Lớp ${grade}`,
            levelLabel: 'Cơ bản',
            summary: 'Nhận diện và phân biệt các từ loại, từ đồng nghĩa, trái nghĩa, từ nhiều nghĩa.',
            keyPoints: ['Danh từ chung, danh từ riêng', 'Động từ hoạt động & trạng thái', 'Tính từ chỉ mức độ & từ láy gợi tả'],
          },
          {
            title: `Chuyên đề 3: Cấu tạo câu, Thành phần câu & Dấu câu Lớp ${grade}`,
            levelLabel: 'Cơ bản',
            summary: 'Phân biệt câu đơn, câu ghép, Chủ ngữ - Vị ngữ - Trạng ngữ và dấu phẩy, chấm hỏi, ngoặc kép.',
            keyPoints: ['3 kiểu câu Ai là gì? Ai làm gì? Ai thế nào?', 'Mở rộng câu bằng trạng ngữ chỉ thời gian, nơi chốn', 'Liên kết câu bằng từ ngữ nối & thay thế'],
          },
          {
            title: `Chuyên đề 4: Đọc hiểu văn bản & Biện pháp tu từ (So sánh, Nhân hóa) Lớp ${grade}`,
            levelLabel: 'Nâng cao',
            summary: 'Rèn kỹ năng đọc lướt, nắm ý chính, suy luận thông điệp và cảm thụ văn học.',
            keyPoints: ['Tìm ý chính đoạn văn & thơ', 'Biện pháp so sánh và nhân hóa', 'Tóm tắt nội dung văn bản'],
          },
          {
            title: `Chuyên đề 5: Tập làm văn Kể chuyện & Miêu tả (Đồ vật, Cây cối, Con vật, Tả người) Lớp ${grade}`,
            levelLabel: 'Nâng cao',
            summary: 'Xây dựng dàn ý 3 phần và viết đoạn văn/bài văn giàu hình ảnh, cảm xúc chân thật.',
            keyPoints: ['Lập dàn ý 3 phần Mở - Thân - Kết', 'Sử dụng giác quan khi quan sát miêu tả', 'Viết thư, báo cáo và văn bản thông thường'],
          },
        ],
      },
      {
        subjectTitle: `Toán Lớp ${grade}`,
        subtitle: 'Môn học bắt buộc · Tiểu học',
        description: `Chia nhỏ toàn bộ chuyên đề Toán Lớp ${grade}: số học, tính nhanh, hình học, đo lường, toán lời văn và toán tư duy.`,
        topics: [
          {
            title: isGrade1or2
              ? `Chuyên đề 1: Số tự nhiên, Cộng trừ có nhớ & Cấu tạo số Lớp ${grade}`
              : grade === 3
                ? 'Chuyên đề 1: Số đến 100.000, Phép nhân chia & Giá trị biểu thức số'
                : `Chuyên đề 1: Phân số, Số thập phân & Tỉ số phần trăm Lớp ${grade}`,
            levelLabel: 'Cơ bản',
            summary: `Làm chủ các phép tính số học, tìm thành phần chưa biết x và tính giá trị biểu thức ở Lớp ${grade}.`,
            keyPoints: ['Cấu tạo thập phân của số', 'Thứ tự thực hiện phép tính', 'Quy đồng, rút gọn phân số & phép tính số thập phân'],
          },
          {
            title: `Chuyên đề 2: Tính nhanh, Tính bằng cách thuận tiện & Quy luật Dãy số Lớp ${grade}`,
            levelLabel: 'Nâng cao',
            summary: 'Áp dụng tính chất giao hoán, kết hợp, phân phối và tính tổng dãy số cách đều.',
            keyPoints: ['Ghép cặp tròn chục, tròn trăm, tròn nghìn', 'Tính chất một số nhân một tổng/hiệu', 'Tìm số hạng thứ n & tổng dãy số quy luật'],
          },
          {
            title: `Chuyên đề 3: Đại lượng Đo lường (Độ dài, Khối lượng, Thời gian, Tiền tệ) Lớp ${grade}`,
            levelLabel: 'Cơ bản',
            summary: 'Bảng đơn vị đo chuẩn, quy đổi giữa các đơn vị và phép tính cộng trừ số đo thời gian.',
            keyPoints: ['Quy đổi km-m-dm-cm-mm & tấn-tạ-yến-kg', 'Tính diện tích ha, km², m², cm² & thể tích m³, dm³, cm³', 'Cộng trừ nhân chia số đo giờ, phút, giây'],
          },
          {
            title: `Chuyên đề 4: Hình học trực quan (Chu vi, Diện tích & Thể tích Hình khối) Lớp ${grade}`,
            levelLabel: 'Nâng cao',
            summary: 'Tính chu vi, diện tích hình vuông, chữ nhật, tam giác, hình thang, hình tròn và hộp chữ nhật.',
            keyPoints: ['Công thức chu vi & diện tích hình phẳng', 'Cắt ghép hình & tính diện tích phần tô đậm', 'Diện tích xung quanh, toàn phần & thể tích hình hộp'],
          },
          {
            title: `Chuyên đề 5: Giải bài toán có lời văn điển hình Lớp ${grade}`,
            levelLabel: 'Nâng cao',
            summary: 'Toán tổng-hiệu, tổng-tỉ, hiệu-tỉ, rút về đơn vị, trung bình cộng và toán chuyển động đều.',
            keyPoints: ['Vẽ sơ đồ đoạn thẳng phân tích đề', 'Toán rút về đơn vị & tỉ số phần trăm', 'Chuyển động cùng chiều, ngược chiều & dòng nước'],
          },
          {
            title: `Chuyên đề 6: Toán Tư duy, Logic & Đề thi Violympic / TIMO / IKMC Lớp ${grade}`,
            levelLabel: 'Nâng cao',
            summary: 'Bài toán trồng cây, tính tuổi, suy luận logic, nguyên lý Dirichlet đơn giản và đếm hình nhanh.',
            keyPoints: ['Bài toán trồng cây & khoảng cách', 'Tính tuổi hiện tại và sau k năm', 'Đếm nhanh tam giác, hình vuông trên lưới'],
          },
        ],
      },
      {
        subjectTitle: `Ngoại ngữ 1 (Tiếng Anh) Lớp ${grade}`,
        subtitle: isGrade1or2 ? 'Làm quen tự chọn · Tiểu học' : 'Môn học bắt buộc · Tiểu học',
        description: `Phát âm, từ vựng, mẫu câu giao tiếp và luyện thi chứng chỉ quốc tế Cambridge Lớp ${grade}.`,
        topics: [
          { title: `Chuyên đề 1: Phonics & Từ vựng theo chủ điểm Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Phát âm chuẩn bảng chữ cái, nguyên âm ghép và từ vựng gia đình, trường học, thiên nhiên.', keyPoints: ['Phát âm âm đầu & vần cuối', 'Từ vựng chủ đề quen thuộc', 'Nghe nhận diện từ qua tranh'] },
          { title: `Chuyên đề 2: Mẫu câu giao tiếp & Ngữ pháp nền tảng Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Thì hiện tại đơn, hiện tại tiếp diễn, quá khứ đơn và mẫu câu hỏi - đáp cơ bản.', keyPoints: ['Động từ to be & hành động', 'Đặt câu hỏi Wh-questions', 'Giới từ chỉ nơi chốn và thời gian'] },
          { title: `Chuyên đề 3: Đọc hiểu & Luyện thi Cambridge Starters / Movers / Flyers`, levelLabel: 'Nâng cao', summary: 'Thực hành bài đọc ngắn, điền từ và viết câu miêu tả tranh theo chuẩn quốc tế.', keyPoints: ['Đọc hiểu đoạn văn 50–100 từ', 'Mô tả tranh bằng tiếng Anh', 'Phản xạ giao tiếp tự nhiên'] },
        ],
      },
      {
        subjectTitle: `Đạo đức Lớp ${grade}`,
        subtitle: 'Môn học bắt buộc · Tiểu học',
        description: `Phẩm chất cá nhân, ứng xử gia đình - bạn bè và kỹ năng an toàn Lớp ${grade}.`,
        topics: [
          { title: `Chuyên đề 1: Phẩm chất cá nhân, Gia đình & Nhà trường Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Lễ phép, yêu thương gia đình, giữ chữ tín, tự giác học tập và rèn nếp sống gọn gàng.', keyPoints: ['Kính trọng ông bà, cha mẹ, thầy cô', 'Trung thực trong học tập', 'Tự giác thực hiện nội quy'] },
          { title: `Chuyên đề 2: Kỹ năng an toàn, Hợp tác & Bảo vệ môi trường Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'An toàn giao thông, phòng tránh tai nạn thương tích và giữ gìn cảnh quan xanh sạch.', keyPoints: ['Tuân thủ tín hiệu giao thông', 'Giữ gìn vệ sinh môi trường', 'Giúp đỡ bạn bè và cộng đồng'] },
        ],
      },
      {
        subjectTitle: grade <= 3 ? `Tự nhiên và Xã hội Lớp ${grade}` : `Khoa học Lớp ${grade}`,
        subtitle: 'Môn học bắt buộc · Tiểu học',
        description: `Cơ thể người, thế giới sinh vật, chất, năng lượng và hiện tượng tự nhiên Lớp ${grade}.`,
        topics: [
          { title: `Chuyên đề 1: Con người & Sức khỏe Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Cấu tạo các hệ cơ quan, dinh dưỡng cân đối và phòng tránh bệnh học đường.', keyPoints: ['Chăm sóc các giác quan và răng miệng', 'Tháp dinh dưỡng hợp lý', 'Phòng tránh bệnh truyền nhiễm'] },
          { title: `Chuyên đề 2: Thực vật, Động vật & Hệ sinh thái Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Vòng đời sinh trưởng, chuỗi thức ăn đơn giản và bảo vệ đa dạng sinh học.', keyPoints: ['Các bộ phận của cây và chức năng', 'Phân loại động vật cơ bản', 'Chuỗi thức ăn trong tự nhiên'] },
          { title: `Chuyên đề 3: Chất, Năng lượng, Ánh sáng, Âm thanh & Trái Đất`, levelLabel: 'Nâng cao', summary: 'Tính chất của nước, không khí, nguồn nhiệt, mạch điện đơn giản và chuyển động Trái Đất.', keyPoints: ['Sự chuyển thể của nước', 'Truyền nhiệt, ánh sáng và âm thanh', 'Tiết kiệm điện và nước sạch'] },
        ],
      },
    ];

    if (grade >= 4) {
      specs.push({
        subjectTitle: `Lịch sử và Địa lí Lớp ${grade}`,
        subtitle: 'Môn học bắt buộc · Lớp 4–5',
        description: `Địa lí vùng miền Việt Nam, các châu lục và tiến trình lịch sử dân tộc Lớp ${grade}.`,
        topics: [
          { title: `Chuyên đề 1: Địa lí Việt Nam & Các châu lục Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Địa hình, khí hậu, sông ngòi, vùng kinh tế Việt Nam và vị trí các đại dương, châu lục.', keyPoints: ['Đọc bản đồ và xác định phương hướng', 'Đặc điểm các vùng miền Việt Nam', 'Thiên nhiên và dân cư thế giới'] },
          { title: `Chuyên đề 2: Các mốc lịch sử dựng nước và giữ nước Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Các triều đại tiêu biểu từ Văn Lang - Âu Lạc đến thời kỳ xây dựng và bảo vệ Tổ quốc.', keyPoints: ['Các nhân vật và chiến công tiêu biểu', 'Di sản văn hóa lịch sử dân tộc', 'Kỹ năng lập trục thời gian'] },
        ],
      });
    }

    if (grade >= 3) {
      specs.push({
        subjectTitle: `Tin học và Công nghệ Lớp ${grade}`,
        subtitle: 'Môn học bắt buộc · Lớp 3–5',
        description: `Máy tính, soạn thảo văn bản, tư duy lập trình Scratch và lắp ghép kỹ thuật Lớp ${grade}.`,
        topics: [
          { title: `Chuyên đề 1: Làm chủ máy tính, Văn bản & Trình chiếu Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Quản lý thư mục tệp tin, soạn thảo văn bản tiếng Việt, chèn hình ảnh và làm slide.', keyPoints: ['Tổ chức cây thư mục khoa học', 'Soạn thảo Word & PowerPoint cơ bản', 'An toàn và ứng xử trên Internet'] },
          { title: `Chuyên đề 2: Tư duy thuật toán Scratch & Mô hình Công nghệ Lớp ${grade}`, levelLabel: 'Nâng cao', summary: 'Lập trình kéo thả tuần tự, vòng lặp, rẽ nhánh và lắp ráp mô hình kỹ thuật cơ bản.', keyPoints: ['Cấu trúc tuần tự, lặp và điều kiện', 'Tạo trò chơi/hoạt hình Scratch nhỏ', 'Sử dụng đồ dùng công nghệ an toàn'] },
        ],
      });
    }

    specs.push(
      {
        subjectTitle: `Giáo dục thể chất & Nghệ thuật (Âm nhạc, Mĩ thuật) Lớp ${grade}`,
        subtitle: 'Môn học bắt buộc · Tiểu học',
        description: `Thể lực, nhịp điệu âm nhạc và sáng tạo tạo hình mĩ thuật Lớp ${grade}.`,
        topics: [
          { title: `Chuyên đề 1: Vận động cơ bản & Thể thao học đường Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Đội hình đội ngũ, bài tập thể dục buổi sáng, chạy bật nhảy và trò chơi vận động.', keyPoints: ['Tư thế đứng, đi, chạy đúng kỹ thuật', 'Phát triển độ dẻo dai và thăng bằng', 'Tinh thần đồng đội'] },
          { title: `Chuyên đề 2: Âm nhạc & Tạo hình Mĩ thuật Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Tập hát đúng cao độ nhịp phách, đọc nhạc bàn tay và vẽ trang trí, nặn tạo hình.', keyPoints: ['Nhận biết nốt nhạc và tiết tấu', 'Phối màu nóng - lạnh trong tranh', 'Sáng tạo đồ thủ công'] },
        ],
      },
      {
        subjectTitle: `Hoạt động trải nghiệm Lớp ${grade}`,
        subtitle: 'Hoạt động giáo dục bắt buộc',
        description: `Kỹ năng tự lập, giao tiếp và làm quen thế giới nghề nghiệp cho học sinh Lớp ${grade}.`,
        topics: [
          { title: `Chuyên đề: Tự phục vụ, Kết nối bạn bè & Tìm hiểu nghề nghiệp quanh em`, levelLabel: 'Cơ bản', summary: 'Hình thành thói quen gọn gàng, biết lắng nghe và nhận biết các nghề nghiệp thiết yếu.', keyPoints: ['Quản lý góc học tập', 'Kỹ năng làm việc nhóm nhỏ', 'Khám phá nghề nghiệp địa phương'] },
        ],
      },
      careerTopicBlock,
    );

    return specs;
  }

  // THCS (Lớp 6 - 9) — Chia nhỏ hơn nữa các chuyên đề Toán, Văn, Anh, KHTN
  return [
    {
      subjectTitle: `Ngữ văn Lớp ${grade}`,
      subtitle: 'Môn học bắt buộc · THCS',
      description: `Chia nhỏ 5 chuyên đề Ngữ văn Lớp ${grade}: tự sự, thơ ca, tiếng Việt, văn bản thông tin và nghị luận.`,
      topics: [
        { title: `Chuyên đề 1: Truyện dân gian, Truyện ngắn & Tiểu thuyết Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Phân tích cốt truyện, ngôi kể, nhân vật và giá trị nhân đạo trong các tác phẩm tự sự.', keyPoints: ['Ngôi kể và điểm nhìn trần thuật', 'Nghệ thuật xây dựng nhân vật', 'Chi tiết đắt giá và chủ đề tác phẩm'] },
        { title: `Chuyên đề 2: Thơ ca (Lục bát, Đường luật, Thơ tự do) Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Cảm thụ vần nhịp, hình ảnh biểu tượng, mạch cảm xúc và các biện pháp tu từ trong thơ.', keyPoints: ['Luật thơ và thanh điệu', 'Phân tích hình ảnh, ẩn dụ, hoán dụ', 'Cảm thụ đoạn thơ hay'] },
        { title: `Chuyên đề 3: Thực hành Tiếng Việt & Văn bản thông tin Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Nghĩa của từ, thành phần biệt lập, liên kết câu, đoạn văn và đọc hiểu văn bản đa phương thức.', keyPoints: ['Từ Hán Việt, điển tích điển cố', 'Các phép liên kết câu và đoạn', 'Đọc biểu đồ thông tin trong văn bản'] },
        { title: `Chuyên đề 4: Nghị luận Xã hội (Tư tưởng đạo lý & Hiện tượng đời sống) Lớp ${grade}`, levelLabel: 'Nâng cao', summary: 'Rèn kỹ năng lập luận thuyết phục, dẫn chứng sắc bén viết đoạn và bài văn nghị luận xã hội.', keyPoints: ['Cấu trúc mở-thân-kết chặt chẽ', 'Kỹ năng phản biện và mở rộng vấn đề', 'Liên hệ bản thân chân thực'] },
        { title: `Chuyên đề 5: Nghị luận Văn học & Ôn tập Tuyển sinh vào lớp 10`, levelLabel: 'Nâng cao', summary: 'Phân tích tác phẩm truyện/thơ và tổng ôn kiến thức ngữ văn THCS.', keyPoints: ['Kỹ năng phân tích đoạn trích thơ/truyện', 'So sánh liên hệ các tác phẩm cùng chủ đề', 'Luyện đề kiểm tra giữa/cuối kỳ'] },
      ],
    },
    {
      subjectTitle: `Toán Lớp ${grade}`,
      subtitle: `Môn học bắt buộc · THCS Lớp ${grade} (9 chuyên đề chia nhỏ theo chương trình GDPT 2018)`,
      description: `Chia nhỏ toàn bộ Đại số, Số học, Hình học phẳng, Không gian và Thống kê - Xác suất đặc trưng của Toán Lớp ${grade}.`,
      topics:
        grade === 6
          ? [
              { title: 'Toán 6 - CĐ 01: Tập hợp Số tự nhiên N, Lũy thừa & Thứ tự Thực hiện Phép tính', levelLabel: 'Cơ bản', summary: 'Ghi số thập phân, La Mã, phép tính nâng lên lũy thừa a^m · a^n và tính nhanh hợp lý.', keyPoints: ['Ký hiệu ∈, ∉, biểu diễn tập hợp số tự nhiên N, N*', 'Nhân chia hai lũy thừa cùng cơ số a^m · a^n, a^m : a^n', 'Thứ tự ngoặc () → [] → {}, Lũy thừa → Nhân/Chia → Cộng/Trừ', 'Tính chất phân phối a(b+c) = ab + ac giải toán tính nhanh', 'Tìm x chứa lũy thừa cơ bản'] },
              { title: 'Toán 6 - CĐ 02: Quan hệ Chia hết, Dấu hiệu Chia hết, Số nguyên tố, ƯCLN & BCNN', levelLabel: 'Nâng cao', summary: 'Tính chất chia hết một tổng, phân tích thừa số nguyên tố, tìm ƯCLN và BCNN giải toán chia nhóm.', keyPoints: ['Dấu hiệu chia hết cho 2, 3, 5, 9 & tính chất chia hết tổng-hiệu', 'Số nguyên tố, hợp số & phân tích ra thừa số nguyên tố theo cột dọc', 'Tìm ƯCLN, BCNN qua phân tích thừa số nguyên tố & rút gọn phân số', 'Bài toán thực tế chia phần đều nhất (ƯCLN) và lịch hẹn gặp nhau (BCNN)', 'Chứng minh chia hết biểu thức dạng A = 2 + 2² + ... + 2^n'] },
              { title: 'Toán 6 - CĐ 03: Tập hợp Số nguyên Z, Quy tắc Dấu ngoặc & Chia hết trong Z', levelLabel: 'Cơ bản', summary: 'Biểu diễn số âm trên trục số, cộng trừ nhân chia hai số nguyên và quy tắc chuyển vế đổi dấu.', keyPoints: ['Thứ tự số nguyên âm và số đối trên trục số', 'Quy tắc cộng hai số nguyên cùng dấu / trái dấu & quy tắc dấu ngoặc', 'Quy tắc nhân chia hai số nguyên & lũy thừa số nguyên âm', 'Tìm x nguyên thỏa mãn ax + b = c hoặc chia hết (n + k) ⋮ (n - 1)', 'Tìm bội và ước của một số nguyên'] },
              { title: 'Toán 6 - CĐ 04: Phân số, Tính chất cơ bản & Bốn phép tính Phân số', levelLabel: 'Cơ bản', summary: 'So sánh phân số (quy đồng, phần bù, trung gian), cộng trừ nhân chia và tìm giá trị phân số của một số.', keyPoints: ['So sánh phân số bằng phân số trung gian & phần bù đến 1', 'Cộng trừ nhân chia phân số, hỗn số & tính hợp lý dãy phân số 1/(k(k+1))', 'Bài toán cơ bản: Tìm m/n của số a & Tìm số biết m/n của nó bằng b', 'Giải toán có lời văn phần còn lại, năng suất làm chung', 'Điều kiện để phân số tối giản hoặc nhận giá trị nguyên'] },
              { title: 'Toán 6 - CĐ 05: Số thập phân, Làm tròn số, Ước lượng & Tỉ số Phần trăm', levelLabel: 'Cơ bản', summary: 'Chuyển đổi phân số ↔ số thập phân, quy tắc làm tròn và tính lãi suất - giảm giá thực tế.', keyPoints: ['Phép tính cộng trừ nhân chia số thập phân âm - dương', 'Quy tắc làm tròn đến hàng phần mười, phần trăm, hàng trăm', 'Tính tỉ số của hai đại lượng cùng đơn vị & tỉ số phần trăm a% của b', 'Bài toán tăng giá, giảm giá khuyến mãi, chiết khấu & lãi suất ngân hàng', 'Ước lượng nhanh kết quả phép đo thực tế'] },
              { title: 'Toán 6 - CĐ 06: Hình học trực quan: Tam giác đều, Hình vuông, Lục giác đều & Đối xứng', levelLabel: 'Cơ bản', summary: 'Nhận dạng tính chất cạnh/góc/đường chéo hình phẳng, chu vi-diện tích và trục đối xứng, tâm đối xứng.', keyPoints: ['Đặc điểm Tam giác đều, Hình vuông, Lục giác đều, Hình chữ nhật, Hình thoi, Hình bình hành, Hình thang cân', 'Công thức chu vi & diện tích các hình phẳng ghép lại', 'Xác định Trục đối xứng và Tâm đối xứng trong tự nhiên - kiến trúc', 'Thực hành cắt gấp hình đối xứng bằng giấy', 'Giải toán thực tế tính diện tích sân vườn, lối đi, gạch lát nền'] },
              { title: 'Toán 6 - CĐ 07: Điểm, Đường thẳng, Tia, Đoạn thẳng & Trung điểm của Đoạn thẳng', levelLabel: 'Cơ bản', summary: 'Quan hệ điểm thuộc/không thuộc, 3 điểm thẳng hàng, hai tia đối/trùng nhau, độ dài và trung điểm.', keyPoints: ['Đếm số đường thẳng qua n điểm (n(n-1)/2 khi không có 3 điểm thẳng hàng)', 'Phân biệt hai tia đối nhau, hai tia trùng nhau', 'Đẳng thức cộng đoạn thẳng AM + MB = AB khi M nằm giữa A và B', 'Điều kiện M là trung điểm đoạn thẳng AB (AM = MB = AB/2)', 'Bài toán tính độ dài đoạn thẳng theo nhiều trường hợp vị trí điểm'] },
              { title: 'Toán 6 - CĐ 08: Góc, Số đo Góc & Các góc đặc biệt (Nhọn, Vuông, Tù, Bẹt)', levelLabel: 'Cơ bản', summary: 'Dùng thước đo góc, phân loại góc theo số đo từ 0° đến 180° và nhận biết kim đồng hồ tạo góc.', keyPoints: ['Cách đọc và vẽ góc xOy có số đo cho trước bằng thước đo độ', 'Phân loại góc nhọn (<90°), góc vuông (=90°), góc tù (>90°), góc bẹt (=180°)', 'Tính góc tạo bởi kim giờ và kim phút ở thời điểm bất kỳ', 'Đếm số góc tạo bởi n tia chung gốc', 'Nhận biết góc trong thực tế đo đạc'] },
              { title: 'Toán 6 - CĐ 09: Thống kê Bảng dữ liệu, Biểu đồ Tranh/Cột & Xác suất Thực nghiệm', levelLabel: 'Cơ bản', summary: 'Thu thập dữ liệu hợp lý, đọc vẽ biểu đồ cột kép và tính xác suất thực nghiệm qua tung đồng xu/xúc xắc.', keyPoints: ['Phân biệt dữ liệu định tính và dữ liệu số (định lượng)', 'Đọc và vẽ biểu đồ tranh, biểu đồ cột & biểu đồ cột kép so sánh', 'Tính xác suất thực nghiệm P = (Số lần xuất hiện sự kiện A) / (Tổng số lần thử)', 'Phân biệt kết quả có thể và sự kiện chắc chắn/không thể/có thể', 'Nhận xét xu hướng tăng giảm từ biểu đồ'] },
            ]
          : grade === 7
            ? [
                { title: 'Toán 7 - CĐ 01: Số Hữu tỉ Q, Phép toán Lũy thừa & Thứ tự trên Trục số', levelLabel: 'Cơ bản', summary: 'Cộng trừ nhân chia số hữu tỉ, quy tắc lũy thừa với số mũ tự nhiên và quy tắc chuyển vế.', keyPoints: ['Biểu diễn số hữu tỉ a/b trên trục số & so sánh qua số trung gian', 'Công thức lũy thừa (x^m)^n, (xy)^n, (x/y)^n', 'Quy tắc bỏ dấu ngoặc và chuyển vế giải phương trình tìm x', 'Tính giá trị biểu thức phân số - lũy thừa có quy luật', 'Bài toán tìm x nguyên hoặc so sánh lũy thừa 2^{300} và 3^{200}'] },
                { title: 'Toán 7 - CĐ 02: Số Vô tỉ, Căn bậc hai Số học, Số Thực R & Giá trị Tuyệt đối', levelLabel: 'Nâng cao', summary: 'Số thập phân vô hạn không tuần hoàn, định nghĩa √a (a ≥ 0), giá trị tuyệt đối |x| và làm tròn sai số.', keyPoints: ['Phân biệt số hữu tỉ (thập phân hữu hạn/vô hạn tuần hoàn) và số vô tỉ', 'Định nghĩa căn bậc hai số học √a ≥ 0 và tính √(a²)', 'Tính chất giá trị tuyệt đối |x| ≥ 0 và giải phương trình |ax + b| = c', 'Tìm cực trị min/max của biểu thức chứa |x - a| + |x - b| hoặc (x-a)² + c', 'Làm tròn số với độ chính xác d cho trước'] },
                { title: 'Toán 7 - CĐ 03: Tỉ lệ thức, Dãy Tỉ số Bằng nhau, Đại lượng Tỉ lệ thuận & Tỉ lệ nghịch', levelLabel: 'Nâng cao', summary: 'Tính chất a/b = c/d, dãy tỉ số bằng nhau, chia tỉ lệ phần trăm và toán năng suất tỉ lệ nghịch.', keyPoints: ['Tính chất tỉ lệ thức ad = bc & lập các tỉ lệ thức mới từ đẳng thức tích', 'Vận dụng dãy tỉ số bằng nhau a/b = c/d = (a±c)/(b±d) & đặt = k', 'Bài toán đại lượng tỉ lệ thuận y = kx & tỉ lệ nghịch xy = a', 'Giải bài toán chia phần thưởng, năng suất công nhân, bánh răng truyền động', 'Tìm tham số khi cho dãy tỉ số bằng nhau kèm điều kiện bình phương/tích'] },
                { title: 'Toán 7 - CĐ 04: Biểu thức Đại số, Đa thức Một biến, Cộng - Trừ - Nhân - Chia Đa thức', levelLabel: 'Nâng cao', summary: 'Bậc, hệ số cao nhất/tự do, cộng trừ nhân hai đa thức một biến, chia đa thức có dư và nghiệm đa thức.', keyPoints: ['Thu gọn và sắp xếp đa thức theo lũy thừa giảm dần của biến', 'Xác định bậc, hệ số cao nhất và hệ số tự do P(0), tổng hệ số P(1)', 'Thực hiện phép nhân đa thức và chia đa thức một biến P(x) = Q(x)A(x) + R(x)', 'Định lý Bézout sơ cấp tìm số dư khi chia cho (x - a)', 'Tìm nghiệm đa thức bậc 1, bậc 2 phân tích được nhân tử & nghiệm nguyên'] },
                { title: 'Toán 7 - CĐ 05: Góc ở Vị trí Đặc biệt, Tia phân giác, Hai đường thẳng Song song & Tiên đề Euclid', levelLabel: 'Cơ bản', summary: 'Góc kề bù, đối đỉnh, so le trong, đồng vị, Tiên đề Euclid và cấu trúc giả thiết - kết luận chứng minh.', keyPoints: ['Nhận diện góc đối đỉnh, kề bù & tính chất tia phân giác', 'Dấu hiệu nhận biết hai đường thẳng song song (so le trong/đồng vị bằng nhau)', 'Tiên đề Euclid & tính chất vuông góc - song song bắc cầu', 'Viết GT-KL định lý & chứng minh tính góc qua vẽ đường phụ song song', 'Tổng ba góc trong tam giác bằng 180° & góc ngoài tam giác'] },
                { title: 'Toán 7 - CĐ 06: Các Trường hợp Bằng nhau của Tam giác & Tam giác Cân - Đều', levelLabel: 'Nâng cao', summary: 'Chứng minh 2 tam giác bằng nhau (c.c.c, c.g.c, g.c.g) và 4 trường hợp tam giác vuông.', keyPoints: ['Phân tích đúng cặp cạnh, cặp góc tương ứng của c.c.c, c.g.c, g.c.g', 'Tam giác vuông: hai cạnh góc vuông, cạnh góc vuông-góc nhọn, cạnh huyền-góc nhọn, cạnh huyền-cạnh góc vuông', 'Tính chất và dấu hiệu nhận biết Tam giác cân, Tam giác vuông cân, Tam giác đều', 'Kỹ thuật vẽ đường phụ (lấy điểm đối xứng, kẻ song song) chứng minh bằng nhau', 'Ứng dụng chứng minh hai đoạn thẳng/hai góc bằng nhau & thẳng hàng'] },
                { title: 'Toán 7 - CĐ 07: Quan hệ Góc - Cạnh, Bất đẳng thức Tam giác & 4 Đường Đồng quy', levelLabel: 'Nâng cao', summary: 'Đường xiên - hình chiếu, bất đẳng thức |b-c| < a < b+c và Trọng tâm, Trực tâm, Tâm nội-ngoại tiếp.', keyPoints: ['So sánh cạnh đối diện góc lớn hơn & đường vuông góc ngắn hơn đường xiên', 'Bất đẳng thức tam giác |b - c| < a < b + c & bài toán tìm đường đi ngắn nhất trên đường thẳng', 'Tính chất Đường trung tuyến (Trọng tâm G tỷ lệ 2/3) & Đường phân giác (Tâm nội tiếp I)', 'Tính chất Đường trung trực (Tâm ngoại tiếp O) & Đường cao (Trực tâm H)', 'Tính chất đặc biệt khi tam giác cân/đều (4 đường trùng nhau)'] },
                { title: 'Toán 7 - CĐ 08: Hình học Không gian: Hình hộp Chữ nhật, Lập phương & Lăng trụ đứng', levelLabel: 'Cơ bản', summary: 'Tính diện tích xung quanh, toàn phần và thể tích hình hộp, lăng trụ đứng đáy tam giác/tứ giác.', keyPoints: ['Công thức S_xq = Chu vi đáy × Chiều cao & V = S_đáy × Chiều cao', 'Hình lập phương cạnh a: S_xq = 4a², S_tp = 6a², V = a³ & Hình hộp chữ nhật 2(ab+ac+bc)', 'Hình lăng trụ đứng tam giác và tứ giác trong thực tế (lều trại, gạch, bể cá)', 'Tính chi phí sơn sửa, vật liệu làm hộp đựng và lượng nước dâng lên khi thả vật', 'Phân biệt cạnh bên vuông góc mặt đáy, mặt đáy và mặt bên hình chữ nhật của lăng trụ đứng'] },
                { title: 'Toán 7 - CĐ 09: Biểu đồ Hình quạt tròn, Biểu đồ Đoạn thẳng & Xác suất Biến cố Ngẫu nhiên', levelLabel: 'Cơ bản', summary: 'Đọc-phân tích biểu đồ quạt tròn %, đoạn thẳng xu hướng và tính xác suất biến cố đồng khả năng.', keyPoints: ['Chuyển đổi số liệu sang tỉ lệ % và số đo góc ở tâm quạt tròn (360° × %)', 'Đọc và phân tích tốc độ tăng/giảm qua biểu đồ đoạn thẳng theo thời gian', 'Xác định biến cố chắc chắn (P=1), không thể (P=0) và biến cố ngẫu nhiên (0 < P < 1)', 'Tính xác suất P(A) khi các kết quả đồng khả năng (tung xúc xắc, rút thẻ số, quay vòng)', 'Kiểm tra tính hợp lý của tổng tỉ lệ 100% và phát hiện dữ liệu sai lệch trên biểu đồ'] },
              ]
            : grade === 8
              ? [
                  { title: 'Toán 8 - CĐ 01: Đa thức Nhiều biến & Bảy Hằng đẳng thức Đáng nhớ', levelLabel: 'Nâng cao', summary: 'Nhân chia đơn-đa thức nhiều biến, thành thạo 7 HĐT đáng nhớ và HĐT mở rộng (a+b+c)².', keyPoints: ['7 Hằng đẳng thức đáng nhớ chiều xuôi & chiều ngược (Bình phương, Lập phương, Hiệu 2 lập phương)', 'Hằng đẳng thức mở rộng (a+b+c)² và a³+b³+c³ - 3abc = (a+b+c)(a²+b²+c²-ab-bc-ca)', 'Rút gọn biểu thức đại số nhiều biến & tính giá trị bằng hằng đẳng thức', 'Tìm GTLN/GTNN đa thức bậc 2 một/hai biến bằng kỹ thuật tách bình phương', 'Ứng dụng HĐT vào bài toán chia hết và chứng minh đẳng thức'] },
                  { title: 'Toán 8 - CĐ 02: Phân tích Đa thức thành Nhân tử (6 phương pháp & Phương pháp Hệ số bất định)', levelLabel: 'Nâng cao', summary: 'Đặt nhân tử chung, dùng HĐT, nhóm hạng tử, tách/thêm bớt hạng tử, đặt ẩn phụ và nhẩm nghiệm.', keyPoints: ['3 phương pháp cơ bản: Đặt nhân tử chung, Dùng HĐT, Nhóm hạng tử hợp lý', 'Kỹ thuật tách hạng tử (tam thức bậc 2 ax²+bx+c) & Thêm bớt hạng tử (dạng x⁴ + 4y⁴)', 'Đặt ẩn phụ cho đa thức đối xứng bậc 4 & tích (x+a)(x+b)(x+c)(x+d) + k', 'Nhẩm nghiệm theo ước tự do & chia sơ đồ Horner cho bậc ≥ 3', 'Ứng dụng giải phương trình tích A(x)·B(x) = 0 và tìm nghiệm nguyên'] },
                  { title: 'Toán 8 - CĐ 03: Phân thức Đại số & Rút gọn Biểu thức Hữu tỉ nâng cao', levelLabel: 'Nâng cao', summary: 'Điều kiện xác định, quy đồng mẫu thức, rút gọn biểu thức tổng hợp và tìm x nguyên để P nguyên.', keyPoints: ['Tìm ĐKXĐ, phân tích mẫu thành nhân tử & đổi dấu hợp lý khi quy đồng', 'Thực hiện cộng trừ nhân chia phân thức theo đúng thứ tự phép tính', 'Bài toán phụ: Tìm x để P = m, giải BPT P > k, tìm min/max P', 'Tìm x ∈ Z (hoặc x ∈ R) để giá trị biểu thức P nguyên', 'Bài toán rút gọn tổng dãy phân thức 1/(x(x+1)) + ...'] },
                  { title: 'Toán 8 - CĐ 04: Phương trình Bậc nhất Một ẩn & Giải toán bằng cách Lập Phương trình', levelLabel: 'Cơ bản', summary: 'Giải PT bậc nhất, PT đưa về ax + b = 0, bài toán chuyển động, năng suất, phần trăm và nồng độ.', keyPoints: ['Quy tắc chuyển vế, nhân chia hai vế giải ax + b = 0 & biện luận theo tham số m', 'Giải PT chứa ẩn ở mẫu (đặt ĐKXĐ và khử mẫu) & PT tích', 'Lập bảng phân tích đại lượng S-v-t (Chuyển động xuôi/ngược dòng, gặp nhau)', 'Bài toán năng suất làm chung-làm riêng, phần trăm tăng/giảm & pha chế dung dịch', 'Kiểm tra đối chiếu điều kiện nghiệm nguyên dương của ẩn'] },
                  { title: 'Toán 8 - CĐ 05: Hàm số Bậc nhất y = ax + b, Hệ số góc & Hai đường thẳng Cắt - Song song', levelLabel: 'Nâng cao', summary: 'Tọa độ điểm trên Oxy, vẽ đồ thị y = ax + b, hệ số góc a = tan α và tìm giao điểm hai đường thẳng.', keyPoints: ['Điều kiện hàm bậc nhất a ≠ 0, đồ thị đi qua (0; b) và (-b/a; 0)', 'Quan hệ song song (a=a\', b≠b\'), trùng (a=a\', b=b\'), cắt (a≠a\') & vuông góc (a·a\' = -1)', 'Ý nghĩa hệ số góc a trong đồ thị thực tế (giá cước taxi, lượng nước chảy, tốc độ tăng trưởng)', 'Tìm tọa độ giao điểm bằng phương trình hoành độ giao điểm & điểm cố định họ đường thẳng', 'Tính diện tích tam giác tạo bởi đường thẳng với các trục tọa độ'] },
                  { title: 'Toán 8 - CĐ 06: Định lý Pytago, Tứ giác & Các Tứ giác Đặc biệt (Thang cân, Bình hành, Thoi, Chữ nhật, Vuông)', levelLabel: 'Nâng cao', summary: 'Tổng các góc tứ giác 360°, tính chất và đầy đủ dấu hiệu nhận biết 5 loại tứ giác đặc biệt.', keyPoints: ['Dấu hiệu và tính chất Hình thang cân & Đường trung bình tam giác - hình thang', '5 dấu hiệu Hình bình hành, 4 dấu hiệu Hình chữ nhật, 4 dấu hiệu Hình thoi, 5 dấu hiệu Hình vuông', 'Tính chất đường trung tuyến ứng với cạnh huyền trong tam giác vuông bằng nửa cạnh huyền', 'Chứng minh 3 điểm thẳng hàng, đường thẳng đồng quy bằng trung điểm Hình bình hành', 'Bài toán điều kiện để tứ giác biến thành hình thoi, hình vuông'] },
                  { title: 'Toán 8 - CĐ 07: Định lý Thales, Đường trung bình & Tính chất Đường phân giác', levelLabel: 'Nâng cao', summary: 'Định lý Thales thuận - đảo - hệ quả trong tam giác, tỉ số phân giác trong/ngoài và đo đạc thực tế.', keyPoints: ['Định lý Thales thuận, đảo (chứng minh song song) và hệ quả tam giác đồng dạng', 'Đường trung bình tam giác (DE // BC, DE = ½BC)', 'Tính chất đường phân giác trong DB/DC = AB/AC và mở rộng phân giác ngoài', 'Ứng dụng định lý Thales vào bài toán tỉ số diện tích và định lý Menelaus cơ bản', 'Bài toán đo chiều cao cây/tòa nhà bằng bóng nắng và cọc ngắm'] },
                  { title: 'Toán 8 - CĐ 08: Tam giác Đồng dạng (c.c.c, c.g.c, g.g) & Đồng dạng Tam giác Vuông', levelLabel: 'Nâng cao', summary: '3 trường hợp đồng dạng thường, trường hợp cạnh huyền-cạnh góc vuông và tỉ số chu vi - diện tích.', keyPoints: ['Chứng minh ΔABC ∽ ΔA\'B\'C\' theo c.c.c, c.g.c, g.g & chọn đúng đỉnh tương ứng', 'Tam giác vuông đồng dạng: tích cạnh góc vuông, hệ thức lượng sơ cấp h² = b\'c\'', 'Tỉ số đường cao = Tỉ số chu vi = k; Tỉ số diện tích = k²', 'Kỹ thuật chứng minh đẳng thức tích AB·CD = EF·GH qua ghép 2 tam giác đồng dạng', 'Chứng minh hai góc bằng nhau hoặc 3 điểm thẳng hàng qua tam giác đồng dạng'] },
                  { title: 'Toán 8 - CĐ 09: Hình Chóp Tam giác đều, Tứ giác đều & Thống kê - Xác suất Cổ điển Lớp 8', levelLabel: 'Cơ bản', summary: 'Diện tích xung quanh/thể tích khối chóp đều, trung đoạn và xác suất lý thuyết vs thực nghiệm.', keyPoints: ['Phân biệt chiều cao h (từ đỉnh xuống tâm đáy) và trung đoạn d (đường cao mặt bên) của hình chóp đều', 'Công thức S_xq = p·d (nửa chu vi đáy × trung đoạn) & V = ⅓ S_đáy · h', 'Tính diện tích toàn phần S_tp = S_xq + S_đáy và ứng dụng thực tế lều chóp, mái ngói', 'Lựa chọn loại biểu đồ (Cột, Cột kép, Quạt tròn, Đoạn thẳng) phù hợp bộ dữ liệu', 'Liên hệ giữa xác suất thực nghiệm (khi số phép thử n lớn) và xác suất lý thuyết'] },
                ]
              : /* grade === 9 */ [
                  { title: 'Toán 9 - CĐ 01: Căn bậc hai, Căn bậc ba & Rút gọn Biểu thức Chứa căn (Ôn thi vào 10)', levelLabel: 'Nâng cao', summary: 'Điều kiện xác định √A, hằng đẳng thức √(A²)=|A|, trục căn thức mẫu và chuỗi 8 bài toán phụ thi vào 10.', keyPoints: ['Điều kiện √A xác định A ≥ 0, √(A²) = |A|, đưa thừa số vào/ra ngoài dấu căn', 'Trục căn thức ở mẫu bằng biểu thức liên hợp (√a ± √b) & Căn bậc ba ∛(a³) = a', 'Rút gọn biểu thức tổng hợp chứa căn biến x (cần thận trọng ĐKXĐ ở từng bước)', '8 dạng câu hỏi phụ câu 1 vào 10: tính P(x₀), tìm x để P = k, P > k, so sánh P với 1/P²/√P', 'Tìm x ∈ Z và x ∈ R để P nhận giá trị nguyên (kẹp giá trị min < P < max)'] },
                  { title: 'Toán 9 - CĐ 02: Hệ Hai Phương trình Bậc nhất Hai ẩn & Giải toán bằng Lập Hệ PT', levelLabel: 'Nâng cao', summary: 'Phương pháp thế, cộng đại số, hệ đặt ẩn phụ 1/(x-a), tham số m và mô hình hóa bài toán lập hệ.', keyPoints: ['Giải hệ bậc nhất bằng Thế & Cộng đại số; điều kiện hệ có nghiệm duy nhất, vô nghiệm, vô số nghiệm', 'Giải hệ quy về bậc nhất bằng đặt ẩn phụ 1/(x±a), √(x±b), |y|', 'Biện luận tham số m để nghiệm (x, y) thỏa điều kiện x > 0, y < 0 hoặc biểu thức cực trị', 'Toán lập hệ kinh điển: Vòi nước/làm chung, chuyển động xuôi-ngược dòng, phần trăm tăng sản lượng', 'Bài toán cấu tạo số, hình học & hỗn hợp hợp kim/dung dịch lập hệ 2 ẩn'] },
                  { title: 'Toán 9 - CĐ 03: Bất đẳng thức & Bất phương trình Bậc nhất Một ẩn', levelLabel: 'Nâng cao', summary: 'Tính chất liên hệ thứ tự và phép cộng/nhân, giải bất phương trình ax + b > 0 và BĐT Cô-si/Bunyakovsky thi vào 10.', keyPoints: ['Tính chất bắc cầu & đổi chiều bất đẳng thức khi nhân/chia hai vế cho số âm', 'Giải BPT bậc nhất một ẩn ax + b > 0 và biểu diễn tập nghiệm trên trục số', 'Bất đẳng thức AM-GM (Cô-si) 2–3 số & Cauchy-Schwarz (Bunyakovsky) cơ bản', 'Kỹ thuật chọn điểm rơi tìm GTNN/GTLN biểu thức phân thức trong đề thi tuyển sinh vào 10', 'Mô hình hóa bài toán lập bất phương trình tối ưu chi phí, điểm thi & doanh thu'] },
                  { title: 'Toán 9 - CĐ 04: Hàm số y = ax² (a ≠ 0), Phương trình Bậc hai Một ẩn & Tương giao Parabol', levelLabel: 'Nâng cao', summary: 'Đồ thị Parabol (P), công thức nghiệm Δ / Δ\', tương giao (d) & (P) và bài toán cầu vòm thực tế.', keyPoints: ['Tính chất đồ thị Parabol y = ax² (điểm đối xứng qua Oy, đỉnh O(0;0))', 'Công thức nghiệm thu gọn Δ\' = b\'² - ac khi b = 2b\'', 'Phương trình quy về bậc hai: trùng phương ax⁴ + bx² + c = 0 & chứa ẩn ở mẫu', 'Tương giao giữa đường thẳng (d) y = mx + n và Parabol (P) y = ax² (cắt tại 2 điểm, tiếp xúc Δ=0)', 'Mô hình cổng Parabol, quỹ đạo tia nước phun & lợi nhuận tối đa'] },
                  { title: 'Toán 9 - CĐ 05: Hệ thức Vi-ét & Chuỗi bài toán Tham số m nâng cao thi vào 10', levelLabel: 'Nâng cao', summary: 'Tổng S = x₁+x₂, Tích P = x₁x₂, biểu thức đối xứng/không đối xứng và lập phương trình bậc hai từ 2 nghiệm.', keyPoints: ['Điều kiện Δ ≥ 0 (hoặc Δ > 0 khi 2 nghiệm phân biệt) và đối chiếu điều kiện bài toán', 'Biểu diễn x₁² + x₂², x₁³ + x₂³, |x₁ - x₂|, 1/x₁ + 1/x₂ theo S = -b/a và P = c/a', 'Xử lý biểu thức không đối xứng (thế x₁² = -(bx₁+c)/a hạ bậc hoặc kết hợp hệ PT tìm m)', 'So sánh nghiệm với số 0 hoặc số k: 2 nghiệm cùng dấu, trái dấu, 2 nghiệm lớn hơn k', 'Phối hợp giao điểm Parabol và Đường thẳng tính diện tích tam giác OAB'] },
                  { title: 'Toán 9 - CĐ 06: Tỉ số Lượng giác Góc nhọn (sin, cos, tan, cot) & Giải Tam giác Vuông', levelLabel: 'Cơ bản', summary: 'Định nghĩa tỉ số lượng giác trên tam giác vuông, bảng góc đặc biệt 30°-45°-60° và hệ thức cạnh-góc.', keyPoints: ['Quy tắc "Sin đi học, Cos không hư, Tan đoàn kết, Cot kết đoàn" & hệ thức sin²α + cos²α = 1', 'Giá trị góc đặc biệt 30°, 45°, 60° & góc phụ nhau (sin α = cos(90°-α))', 'Tính cạnh góc vuông b = a sin B = a cos C; b = c tan B = c cot C', 'Tính chiều cao máy bay/ngọn hải đăng, góc nâng-góc hạ & góc dốc an toàn xe lên hầm', 'Chứng minh hệ thức lượng giác và tính diện tích tam giác bất kỳ S = ½bc sin A'] },
                  { title: 'Toán 9 - CĐ 07: Đường tròn, Dây cung, Tiếp tuyến & Tính chất Hai tiếp tuyến cắt nhau', levelLabel: 'Nâng cao', summary: 'Vị trí tương đối đường thẳng - đường tròn, hai đường tròn và bài toán tiếp tuyến điểm ngoài.', keyPoints: ['Đường kính vuông góc với dây thì đi qua trung điểm dây; liên hệ dây & khoảng cách đến tâm', 'Dấu hiệu nhận biết tiếp tuyến (vuông góc bán kính tại tiếp điểm) & d = R', 'Tính chất hai tiếp tuyến cắt nhau (MA = MB, MO phân giác, MO ⊥ AB)', '5 vị trí tương đối của hai đường tròn (cắt, tiếp xúc trong/ngoài, đựng nhau, ngoài nhau) qua d vs R±r', 'Tính độ dài dây chung, tiếp tuyến chung trong/ngoài và nối tâm O₁O₂'] },
                  { title: 'Toán 9 - CĐ 08: Góc với Đường tròn, Tứ giác Nội tiếp, Đường tròn Ngoại/Nội tiếp & Đa giác đều', levelLabel: 'Nâng cao', summary: 'Góc ở tâm, góc nội tiếp, cung chứa góc, 4 dấu hiệu tứ giác nội tiếp & chứng minh hình học câu 4 vào 10.', keyPoints: ['Liên hệ góc ở tâm, góc nội tiếp cùng chắn một cung (= nửa số đo cung) & góc tạo bởi tiếp tuyến-dây cung', '4 dấu hiệu chứng minh Tứ giác nội tiếp (tổng 2 góc đối 180°, 2 đỉnh kề cùng nhìn 1 cạnh, góc ngoài=đối trong, cách đều 1 điểm)', 'Cấu hình kinh điển câu 4 vào 10: đường kính-tiếp tuyến-trực tâm H-điểm Miquel thẳng hàng, đồng quy', 'Đường tròn ngoại tiếp, nội tiếp tam giác đều, hình vuông, lục giác đều & phép quay giữ nguyên đa giác', 'Độ dài cung tròn l = πRn/180, diện tích hình quạt tròn S = πR²n/360 & hình viên phân'] },
                  { title: 'Toán 9 - CĐ 09: Hình Trụ, Hình Nón, Hình Cầu & Bài toán Ghép khối Thực tế', levelLabel: 'Cơ bản', summary: 'Tính diện tích xung quanh, toàn phần và thể tích Hình trụ, Hình nón, Hình cầu khi quay hình phẳng.', keyPoints: ['Hình trụ: S_xq = 2πRh, S_tp = 2πRh + 2πR², V = πR²h (tạo khi quay Hình chữ nhật quanh 1 cạnh)', 'Hình nón: l² = R² + h², S_xq = πRl, V = ⅓πR²h & hình nón cụt V = ⅓πh(R₁²+R₂²+R₁R₂)', 'Hình cầu: S_mặt cầu = 4πR², V = (4/3)πR³ (tạo khi quay Nửa đường tròn quanh đường kính)', 'Khai triển mặt xung quanh hình nón thành hình quạt tròn góc α = 360°·R/l', 'Bài toán thực tế: thả bi sắt vào cốc nước dâng lên, làm mũ nón lá, thể tích bồn chứa ghép trụ-bán cầu'] },
                  { title: 'Toán 9 - CĐ 10: Thống kê Tần số Ghép nhóm & Xác suất Cổ điển Lớp 9', levelLabel: 'Cơ bản', summary: 'Bảng tần số - tần số tương đối ghép nhóm, biểu đồ tần số và tính xác suất rút mẫu, gieo xúc xắc.', keyPoints: ['Lập bảng tần số, tần số tương đối ghép nhóm f_i = (n_i / N)·100% với đúng độ rộng nhóm [a; b)', 'Vẽ và phân tích biểu đồ cột tần số ghép nhóm & biểu đồ đoạn thẳng tương đối', 'Mô tả không gian mẫu Ω bằng liệt kê, bảng hai chiều hoặc sơ đồ cây không bỏ sót', 'Tính xác suất P(A) = n(A)/n(Ω) bài toán chọn số, gieo 2 đồng xu/2 xúc xắc & chọn người', 'Liên hệ kiến thức Xác suất - Thống kê trong đề thi Tuyển sinh lớp 10 mới'] },
                ],
    },
    {
      subjectTitle: `Ngoại ngữ 1 (Tiếng Anh) Lớp ${grade}`,
      subtitle: 'Môn học bắt buộc · THCS',
      description: `Ngữ âm, ngữ pháp, từ vựng và 4 kỹ năng tiếng Anh bậc THCS Lớp ${grade}.`,
      topics: [
        { title: `Chuyên đề 1: Hệ thống Thì, Câu bị động & Câu tường thuật Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Thành thạo 8–12 thì cơ bản, câu bị động qua các thì và tường thuật câu hỏi, mệnh lệnh.', keyPoints: ['Phân biệt thì hiện tại hoàn thành & quá khứ đơn', 'Passive voice nâng cao', 'Reported speech & Câu ước Wish'] },
        { title: `Chuyên đề 2: Mệnh đề quan hệ, Câu điều kiện & Liên từ Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Relative clauses xác định/không xác định, câu điều kiện loại 1, 2, 3 và liên từ nối mệnh đề.', keyPoints: ['Who, Whom, Which, Whose, That', 'Conditionals type 1 & 2', 'Mệnh đề nhượng bộ Although / Despite'] },
        { title: `Chuyên đề 3: Đọc hiểu, Viết đoạn văn & Luyện thi vào 10 Lớp ${grade}`, levelLabel: 'Nâng cao', summary: 'Kỹ năng làm bài đọc hiểu điền từ, sửa lỗi sai, viết lại câu đồng nghĩa và đoạn văn 120–150 từ.', keyPoints: ['Đọc lướt tìm ý & đoán từ theo ngữ cảnh', 'Viết lại câu giữ nguyên nghĩa', 'Tổng hợp đề luyện thi THCS'] },
      ],
    },
    {
      subjectTitle: `Khoa học tự nhiên Lớp ${grade} (Vật lí · Hóa học · Sinh học)`,
      subtitle: 'Môn tích hợp bắt buộc · THCS (6 chuyên đề chia nhỏ)',
      description: `Chia nhỏ 3 phân môn Vật lí, Hóa học và Sinh học tích hợp trong chương trình Lớp ${grade}.`,
      topics: [
        { title: `Chuyên đề 1 (Vật lí): Cơ học, Áp suất, Lực đẩy Archimedes & Công - Cơ năng Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Tốc độ, đồ thị s-t, áp suất chất lỏng/khí quyển, đòn bẩy và định luật bảo toàn cơ năng.', keyPoints: ['Tính khối lượng riêng & áp suất p = F/S', 'Lực đẩy Archimedes & điều kiện vật nổi/chìm', 'Công cơ học A = Fs & công suất P = A/t'] },
        { title: `Chuyên đề 2 (Vật lí): Điện học (Định luật Ôm), Từ trường, Nhiệt & Quang học Lớp ${grade}`, levelLabel: 'Nâng cao', summary: 'Mạch nối tiếp - song song, công suất điện, khúc xạ ánh sáng, thấu kính hội tụ/phân kỳ và nam châm điện.', keyPoints: ['Đoạn mạch nối tiếp & song song', 'Định luật khúc xạ & vẽ ảnh qua thấu kính', 'Hiện tượng cảm ứng điện từ'] },
        { title: `Chuyên đề 3 (Hóa học): Nguyên tử, Bảng tuần hoàn, Liên kết, Mol & Phản ứng Hóa học Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Tính mol, khối lượng mol, tỉ khối khí, nồng độ phần trăm/mol và bảo toàn khối lượng.', keyPoints: ['Chuyển đổi giữa n, m, V và nồng độ CM, C%', 'Cân bằng phương trình hóa học', 'Hiệu suất phản ứng và chất dư'] },
        { title: `Chuyên đề 4 (Hóa học): Oxit, Axit, Bazơ, Muối, Kim loại & Hiđrocacbon Lớp ${grade}`, levelLabel: 'Nâng cao', summary: 'Tính chất hóa học hợp chất vô cơ, dãy hoạt động kim loại và nhiên liệu hóa thạch - polime.', keyPoints: ['Chuỗi phản ứng vô cơ & nhận biết chất', 'Ankan, anken, rượu etylic, axit axetic, este & chất béo', 'Sắt, gang, thép và bảo vệ chống ăn mòn'] },
        { title: `Chuyên đề 5 (Sinh học): Tế bào, Sinh lý Cơ thể người & Trao đổi chất Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Cấu tạo tế bào, các hệ tuần hoàn, hô hấp, tiêu hóa, thần kinh và nội tiết cơ thể người.', keyPoints: ['Các nhóm máu ABO & truyền máu an toàn', 'Trao đổi khí & cơ chế lọc nước tiểu ở thận', 'Cơ chế điều hòa thân nhiệt và đường huyết'] },
        { title: `Chuyên đề 6 (Sinh học): Di truyền Menđen, ADN/ARN, Đột biến & Sinh thái học Lớp ${grade}`, levelLabel: 'Nâng cao', summary: 'Cơ chế tái bản ADN, quy luật phân li độc lập, nguyên phân/giảm phân và bảo vệ đa dạng sinh học.', keyPoints: ['Sơ đồ lai 1 & 2 cặp tính trạng Menđen', 'Mối quan hệ Gen (ADN) → mARN → Protein → Tính trạng', 'Chuỗi thức ăn, lưới thức ăn và cân bằng hệ sinh thái'] },
      ],
    },
    {
      subjectTitle: `Lịch sử và Địa lí Lớp ${grade}`,
      subtitle: 'Môn tích hợp bắt buộc · THCS',
      description: `Tiến trình Lịch sử thế giới - Việt Nam và Địa lí tự nhiên, dân cư, kinh tế Lớp ${grade}.`,
      topics: [
        { title: `Chuyên đề 1 (Lịch sử): Lịch sử Thế giới & Việt Nam Cổ - Trung đại / Cận - Hiện đại Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Từ thời cổ đại, phong kiến đến cách mạng tư sản, chiến tranh thế giới và lịch sử Việt Nam hiện đại.', keyPoints: ['Các cuộc cách mạng công nghiệp & tư sản', 'Công cuộc dựng nước qua các triều đại', 'Phong trào giải phóng dân tộc'] },
        { title: `Chuyên đề 2 (Địa lí): Địa lí tự nhiên, Kinh tế Việt Nam & Kỹ năng Atlat Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Khí hậu, địa hình, biển đảo Việt Nam, phân bố dân cư và các vùng kinh tế trọng điểm.', keyPoints: ['Đọc bản đồ, biểu đồ tròn, cột, đường', 'Đặc điểm tự nhiên & tài nguyên biển đảo', 'Chuyển dịch cơ cấu kinh tế'] },
      ],
    },
    {
      subjectTitle: `Tin học & Công nghệ Lớp ${grade}`,
      subtitle: 'Môn học bắt buộc · THCS',
      description: `Thuật toán, lập trình Python/Scratch, bảng tính, vẽ kỹ thuật và điện gia dụng Lớp ${grade}.`,
      topics: [
        { title: `Chuyên đề 1 (Tin học): Mạng máy tính, Bảng tính & Lập trình thuật toán Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Xử lý dữ liệu bảng tính nâng cao, thuật toán tìm kiếm - sắp xếp và lập trình trực quan/Python.', keyPoints: ['Hàm tính toán và lọc dữ liệu bảng tính', 'Thuật toán tìm kiếm tuần tự, nhị phân', 'An toàn thông tin & bản quyền số'] },
        { title: `Chuyên đề 2 (Công nghệ): Vẽ kỹ thuật, Cơ khí, Điện & Hướng nghiệp Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Hình chiếu vuông góc, mạch điện trong nhà, an toàn điện và định hướng nghề nghiệp kỹ thuật.', keyPoints: ['Đọc bản vẽ kỹ thuật đơn giản', 'Lắp đặt mạch điện chiếu sáng', 'Giới thiệu nhóm nghề công nghiệp'] },
      ],
    },
    {
      subjectTitle: `Giáo dục công dân, Nghệ thuật, Thể chất & Trải nghiệm Lớp ${grade}`,
      subtitle: 'Môn học & Hoạt động bắt buộc · THCS',
      description: `Pháp luật, đạo đức, giáo dục địa phương, thể thao và hoạt động hướng nghiệp Lớp ${grade}.`,
      topics: [
        { title: `Chuyên đề 1: GDCD, Kỹ năng sống & Pháp luật công dân Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Quyền và nghĩa vụ công dân, phòng chống bạo lực học đường, quản lý tài chính cá nhân.', keyPoints: ['Tuân thủ pháp luật & kỷ luật', 'Kỹ năng ứng xử và giải quyết xung đột', 'Lập kế hoạch chi tiêu hợp lý'] },
        { title: `Chuyên đề 2: Giáo dục địa phương, Nghệ thuật, Thể chất & Hướng nghiệp Lớp ${grade}`, levelLabel: 'Cơ bản', summary: 'Văn hóa địa phương, rèn luyện thể lực và khám phá sở thích chọn ban THPT/học nghề.', keyPoints: ['Di sản và kinh tế địa phương', 'Thể thao tự chọn & âm nhạc mĩ thuật', 'Đánh giá năng lực chọn tổ hợp lớp 10'] },
      ],
    },
    careerTopicBlock,
  ];
}

export function buildGradesCatalog(): {
  sections: NotebookSection[];
  subjects: NotebookSubject[];
  topics: NotebookTopic[];
} {
  const sections: NotebookSection[] = [];
  const subjects: NotebookSubject[] = [];
  const topics: NotebookTopic[] = [];

  for (let grade = 1; grade <= 12; grade++) {
    const levelLabel =
      grade <= 5 ? 'Tiểu học (Cấp 1)' : grade <= 9 ? 'THCS (Cấp 2)' : 'THPT (Cấp 3)';
    const sectionId = `lop-${grade}`;

    sections.push({
      id: sectionId,
      group: 'grades',
      code: `Lớp ${grade}`,
      title: `Lớp ${grade}`,
      subtitle: `${levelLabel} · Chương trình GDPT 2018`,
      description: `Bấm vào từng môn học bên dưới để xem toàn bộ danh sách các chuyên đề chia nhỏ của Lớp ${grade} và gán/xem tài liệu PDF.`,
      careerHighlights: ALL_22_CAREER_FIELDS,
    });

    const specs = enrichGradeSpecs(grade, getGradeSubjectSpecs(grade));
    for (let sIdx = 0; sIdx < specs.length; sIdx++) {
      const spec = specs[sIdx];
      const subjectId = `${sectionId}-sub-${sIdx + 1}-${slugifyVi(spec.subjectTitle).slice(0, 24)}`;

      subjects.push({
        id: subjectId,
        sectionId,
        group: 'grades',
        title: spec.subjectTitle,
        subtitle: spec.subtitle,
        description: spec.description,
        badgeText: `${spec.topics.length} chuyên đề`,
      });

      for (let tIdx = 0; tIdx < spec.topics.length; tIdx++) {
        const t = spec.topics[tIdx];
        topics.push({
          id: `${subjectId}-top-${tIdx + 1}`,
          subjectId,
          sectionId,
          group: 'grades',
          title: t.title,
          levelLabel: t.levelLabel,
          summary: t.summary,
          keyPoints: t.keyPoints,
          isBuiltIn: true,
        });
      }
    }
  }

  return { sections, subjects, topics };
}
