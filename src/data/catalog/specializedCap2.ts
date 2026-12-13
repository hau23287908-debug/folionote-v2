import type { SpecSectionDef } from './specializedTypes';
import { expandCurriculumMatrix } from './topicExpander';

const C2_TRACKS_STEM = [
  {
    angle: 'Nền tảng Lý thuyết, Định lý & Quy trình Chứng minh chuẩn',
    focusSummary: 'Hệ thống hóa khái niệm cốt lõi, điều kiện áp dụng và phép biến đổi chuẩn.',
    skillPoint: 'Trình bày mạch lạc từng bước lập luận chặt chẽ theo chuẩn đề thi HSG & Chuyên',
    pitfallPoint: 'Bỏ sót điều kiện xác định, xét thiếu trường hợp biên hoặc nhầm dấu phép biến đổi',
  },
  {
    angle: 'Kỹ thuật Giải toán Chuyên sâu & Dạng bài Phân hóa',
    focusSummary: 'Vận dụng công cụ nâng cao xử lý cấu hình phức tạp trong đề thi Tỉnh / Thành phố.',
    skillPoint: 'Nhận diện cấu trúc ẩn, chọn hướng tiếp cận ngắn gọn và kiểm tra dấu bằng/đáp số',
    pitfallPoint: 'Lạm dụng biến đổi cồng kềnh dẫn tới sai sót tính toán trung gian',
  },
  {
    angle: 'Tổng hợp Đề thi Vào 10 Chuyên & HSG Tỉnh chọn lọc',
    focusSummary: 'Luyện tập chiến thuật giải quyết câu hỏi chốt điểm 9–10 trong đề tuyển sinh Chuyên.',
    skillPoint: 'Liên kết đa mảng kiến thức và quản lý thời gian làm bài thi tự luận',
    pitfallPoint: 'Chủ quan ở các bước kiểm chứng cuối hoặc quên đối chiếu kết luận với giả thiết',
  },
  {
    angle: 'Bổ đề Trung gian, Mẹo Biến đổi & Đường tắt Học thuật',
    focusSummary: 'Trang bị kho bổ đề đắt giá giúp rút gọn 50% thời gian chứng minh bài khó.',
    skillPoint: 'Phát hiện mẫu cấu trúc quen thuộc và gọi đúng bổ đề cần chứng minh',
    pitfallPoint: 'Dùng bổ đề chưa được phép trích dẫn thẳng mà quên chứng minh ngắn lại',
  },
  {
    angle: 'Phân tích Cạm bẫy Kinh điển & Lỗi Sai Thường gặp khi Chấm thi',
    focusSummary: 'Chỉ mặt đặt tên các lỗi mất 0.25–0.5 điểm phổ biến nhất trong bài thi HSG.',
    skillPoint: 'Rà soát dấu bằng, điều kiện mẫu khác 0, xét n = 0/1 và trường hợp suy biến',
    pitfallPoint: 'Ngộ nhận tính thuận-nghịch hoặc chia hai vế cho biểu thức có thể bằng 0',
  },
  {
    angle: 'Kỹ thuật Đặt ẩn phụ, Đổi biến & Chuẩn hóa Điều kiện',
    focusSummary: 'Chuyển đổi bài toán lạ về dạng đối xứng, đẳng cấp hoặc đồng nhất quen thuộc.',
    skillPoint: 'Chọn phép đặt ẩn làm đơn giản hóa bậc phương trình và giảm số biến',
    pitfallPoint: 'Đặt ẩn phụ mới nhưng quên ràng buộc miền giá trị mới của ẩn',
  },
  {
    angle: 'Liên kết Đa phân môn & Bài toán Tổng hợp Thực tiễn',
    focusSummary: 'Kết hợp Số học - Đại số - Hình học - Tổ hợp (hoặc Lý - Hóa - Sinh - Tin thực nghiệm).',
    skillPoint: 'Vận dụng công cụ của phân môn này để mở nút thắt bài toán của phân môn kia',
    pitfallPoint: 'Tách rời các mảng kiến thức, bỏ lỡ gợi ý liên môn ngay trong đề bài',
  },
  {
    angle: 'Phương pháp Phản chứng, Quy nạp & Nguyên lý Cực trị',
    focusSummary: 'Rèn tư duy suy luận gián tiếp để xử lý bài toán chứng minh tồn tại hoặc vô nghiệm.',
    skillPoint: 'Giả sử điều ngược lại hoặc xét phần tử cực biên để dẫn tới mâu thuẫn',
    pitfallPoint: 'Phủ định sai mệnh đề lượng từ hoặc chứng minh bước quy nạp thiếu chặt chẽ',
  },
  {
    angle: 'Bộ Đề Thi thử Chuyên Tin / Chuyên Tự nhiên Trường Top (AMS, CNN, KHTN, PTNK)',
    focusSummary: 'Cập nhật phong cách ra đề phân hóa cao từ các trường THPT Chuyên hàng đầu cả nước.',
    skillPoint: 'Làm chủ nhịp độ câu 1 đến câu chốt và phân bổ thời gian tối ưu 150 phút',
    pitfallPoint: 'Sa lầy quá 40 phút vào một ý nhỏ làm mất điểm các câu vừa sức còn lại',
  },
  {
    angle: 'Định hướng Chuyển tiếp Lên Chuyên Cấp 3 & Olympic Quốc gia',
    focusSummary: 'Mở rộng bản chất từ kiến thức THCS Chuyên lên góc nhìn tổng quát THPT Chuyên.',
    skillPoint: 'Hiểu sâu lý do vì sao định lý đúng ở THCS và tiền đề cho HSG Quốc gia',
    pitfallPoint: 'Học mẹo giải nhanh máy móc mà không nắm được cấu trúc tổng quát',
  },
];

const C2_TRACKS_HUMANITIES = [
  {
    angle: 'Cơ sở Lý thuyết, Khái niệm & Tiếp cận Văn bản / Sự kiện',
    focusSummary: 'Nắm vững bản chất vấn đề, hệ thống khái niệm và bối cảnh phân tích học thuật.',
    skillPoint: 'Phân tích chính xác chi tiết, từ khóa và trục thời gian / cấu trúc ngữ nghĩa',
    pitfallPoint: 'Diễn giải cảm tính rời xa văn bản gốc hoặc nhầm lẫn mốc sự kiện',
  },
  {
    angle: 'Kỹ thuật Phân tích Sâu, Liên hệ So sánh & Mở rộng',
    focusSummary: 'Rèn tư duy phản biện, đối chiếu liên văn bản/vùng miền và khai thác góc nhìn đa chiều.',
    skillPoint: 'Xây dựng luận điểm sắc bén kết hợp dẫn chứng chuẩn xác, thuyết phục',
    pitfallPoint: 'Liệt kê dàn trải thiếu trọng tâm phân tích nghệ thuật hoặc nguyên nhân - hệ quả',
  },
  {
    angle: 'Thực hành Viết bài / Xử lý Đề thi HSG & Thi Chuyên vào 10',
    focusSummary: 'Hoàn thiện kỹ năng làm bài thi Chuyên đạt chuẩn biểu điểm giám khảo.',
    skillPoint: 'Tổ chức bố cục khoa học, diễn đạt chuẩn xác và phân bổ dung lượng hợp lý',
    pitfallPoint: 'Sa vào kể lể lại đề bài, thiếu phần khái quát đánh giá và phản đề nâng cao',
  },
  {
    angle: 'Giải mã Ngữ liệu Mới Ngoài Sách giáo khoa & Tư liệu Gốc',
    focusSummary: 'Luyện phản xạ đọc hiểu văn bản, bản đồ, biểu đồ hoặc nguồn sử liệu mới lần đầu gặp.',
    skillPoint: 'Tóm lược trục nội dung, giọng điệu, quan điểm và thông điệp trong 5 phút đầu',
    pitfallPoint: 'Áp đặt kiến thức cũ vào ngữ liệu mới thay vì đọc kỹ câu chữ đề cho',
  },
  {
    angle: 'Kỹ năng Lập luận Phản biện, So sánh Chiều sâu & Lật ngược Vấn đề',
    focusSummary: 'Nâng điểm sáng tạo bằng góc nhìn đối thoại đa chiều, tránh nhận định phiến diện.',
    skillPoint: 'Đặt câu hỏi phản đề tinh tế và chỉ ra giới hạn hợp lý của nhận định',
    pitfallPoint: 'Phản biện cực đoan làm phủ nhận sạch trơn giá trị cốt lõi của vấn đề',
  },
  {
    angle: 'Hệ thống Dẫn chứng Đắt giá & Liên hệ Liên văn bản / Thực tiễn',
    focusSummary: 'Chọn lọc dẫn chứng tiêu biểu, mới mẻ, chính xác về mốc thời gian, tác giả, số liệu.',
    skillPoint: 'Chốt gọn dẫn chứng và bình sâu ý nghĩa thay vì kể lại dài dòng',
    pitfallPoint: 'Nhầm tên tác phẩm, sai số liệu thống kê hoặc dùng dẫn chứng sáo mòn',
  },
  {
    angle: 'Tinh chỉnh Ngôn từ, Diễn đạt Sắc sảo & Sửa Lỗi Sai Phổ biến',
    focusSummary: 'Loại bỏ lỗi lặp ý, diễn đạt mơ hồ, sai chính tả thuật ngữ và lỗi ngữ pháp.',
    skillPoint: 'Viết câu chủ đề gãy gọn, chuyển đoạn mượt và giữ văn phong học thuật',
    pitfallPoint: 'Dùng khẩu ngữ tùy tiện hoặc viết câu quá dài mất kiểm soát chủ-vị',
  },
  {
    angle: 'Phân tích Bảng biểu, Atlat, Trích đoạn & Bối cảnh Đa chiều',
    focusSummary: 'Kết hợp đọc dữ kiện định lượng với lý giải nguyên nhân bản chất định tính.',
    skillPoint: 'Chuyển hóa số liệu/chi tiết biểu tượng thành luận điểm sắc bén có chứng cứ',
    pitfallPoint: 'Chỉ chép lại số liệu hoặc trích nguyên văn dài dòng không phân tích',
  },
  {
    angle: 'Tuyển tập Đề thi HSG Thành phố / Tỉnh & Đề Vào 10 Chuyên CNN - Ams - Chuyên Sư phạm',
    focusSummary: 'Luyện giải đề thi thật chuẩn cấu trúc và nâng cao tốc độ triển khai bài viết.',
    skillPoint: 'Lập dàn ý chi tiết trong 10 phút và kiểm soát chặt thời lượng từng câu',
    pitfallPoint: 'Làm câu 1 quá dài khiến câu nghị luận cuối bị cụt hoặc thiếu kết bài',
  },
  {
    angle: 'Định hướng Chuyển tiếp Lên Chuyên Cấp 3 & Đội tuyển Quốc gia',
    focusSummary: 'Kết nối mạch tư duy từ Chuyên THCS lên chuẩn lý luận và học thuật Chuyên THPT.',
    skillPoint: 'Làm quen thuật ngữ học thuật nâng cao và tư duy nghiên cứu độc lập',
    pitfallPoint: 'Dừng ở mức học thuộc bài văn/bài mẫu thay vì làm chủ phương pháp',
  },
];

export const CHUYEN_CAP2_DEFS: SpecSectionDef[] = [
  {
    id: 'chuyen-c2-toan',
    code: 'Chuyên Toán C2',
    title: 'Toán chuyên Cấp 2 (THCS)',
    subtitle: 'Bồi dưỡng HSG Tỉnh & Luyện thi vào lớp 10 Chuyên Toán',
    description:
      'Chia nhỏ toàn bộ các mảng Số học, Đại số, Bất đẳng thức, Hình học phẳng và Tổ hợp bậc THCS chuyên.',
    highlights: [
      'Số học & Đồng dư C2',
      'Đại số & Đa thức C2',
      'Bất đẳng thức chuyên C2',
      'Hình học phẳng & Tổ hợp C2',
    ],
    subjects: [
      {
        title: '1. Số học chuyên THCS (Chia hết, Đồng dư & Nghiệm nguyên)',
        subtitle: 'Phân mảng nâng cao Cấp 2',
        description: 'Chia nhỏ từng kỹ thuật giải toán Số học chuyên và đề thi tuyển sinh lớp 10 Chuyên.',
        topics: expandCurriculumMatrix(
          [
            {
              codePrefix: 'Số học C2',
              levelLabel: 'Chuyên Cấp 2',
              concepts: [
                { name: 'Phép chia hết, ƯCLN-BCNN, Định lý Bézout & Thuật toán Euclid', formula: 'gcd(a,b) = ax + by; a ⋮ m, b ⋮ m', context: 'Số học chia hết THCS' },
                { name: 'Đồng dư thức, Hệ thặng dư, Fermat nhỏ, Euler & Wilson', formula: 'a^{p-1} ≡ 1 (mod p); (p-1)! ≡ -1 (mod p)', context: 'Đồng dư thức thi Chuyên' },
                { name: 'Số chính phương, Lập phương, Kẹp khoảng & Thặng dư bậc hai', formula: 'n² < A < (n+k)²; x² ≡ 0,1 (mod 3,4)', context: 'Nhận diện lũy thừa đúng' },
                { name: 'Số nguyên tố, Hợp số & Định lý Cấp nguyên tố (v_p, LTE sơ cấp)', formula: 'v_p(a^n - b^n) = v_p(a-b) + v_p(n)', context: 'Số nguyên tố HSG C2' },
                { name: 'Phương trình Nghiệm nguyên: Ước số, Hệ số bất định & Xuống thang', formula: '(ax+b)(cy+d) = k; Infinite Descent', context: 'Phương trình Diophantine C2' },
                { name: 'Hàm phần nguyên [x], Phần lẻ {x} & Công thức Legendre cho v_p(n!)', formula: 'v_p(n!) = Σ ⌊n/p^i⌋; Hermite identity', context: 'Số học hàm phần nguyên' },
                { name: 'Hệ đếm cơ số 10, Chữ số tận cùng & Tổng các chữ số S(n)', formula: 'S(n) ≡ n (mod 9); chu kỳ mod 10^k', context: 'Cấu tạo số tự nhiên' },
                { name: 'Số Fibonaci, Dãy số nguyên chia hết & Định lý Thặng dư Trung Hoa (CRT)', formula: 'x ≡ r_i (mod m_i) đôi một nguyên tố cùng nhau', context: 'Đồng dư bậc cao THCS' },
              ],
              pedagogicalTracks: C2_TRACKS_STEM,
            },
          ],
          [
            {
              title: 'Phép chia hết, ƯCLN, BCNN & Thuật toán Euclid mở rộng',
              levelLabel: 'Chuyên Cấp 2',
              summary: 'Các tính chất chia hết nâng cao, phân tích thừa số nguyên tố và định lý Bézout.',
              keyPoints: ['Tính chất chia hết tổng hợp & phản chứng', 'Định lý Bézout & thuật toán Euclid', 'Số dư và phép chia có dư'],
            },
            {
              title: 'Đồng dư thức, Hệ thặng dư & Định lý Fermat nhỏ / Euler / Wilson',
              levelLabel: 'Chuyên Cấp 2',
              summary: 'Ứng dụng đồng dư giải toán chia hết, tìm chữ số tận cùng và chứng minh vô nghiệm.',
              keyPoints: ['Hệ thặng dư đầy đủ mod m', 'Định lý Fermat nhỏ & Euler', 'Định lý Wilson & số chính phương mod p'],
            },
          ],
        ),
      },
      {
        title: '2. Đại số, Đa thức, Phương trình & Hệ phương trình chuyên THCS',
        subtitle: 'Phân mảng nâng cao Cấp 2',
        description: 'Rút gọn biểu thức, đa thức hệ số nguyên, phương trình vô tỉ và hệ phương trình thi Chuyên.',
        topics: expandCurriculumMatrix(
          [
            {
              codePrefix: 'Đại số C2',
              levelLabel: 'Chuyên Cấp 2',
              concepts: [
                { name: 'Biến đổi Đồng nhất, Hằng đẳng thức mở rộng & Biểu thức Điều kiện', formula: 'a³+b³+c³-3abc = (a+b+c)(∑a² - ∑ab)', context: 'Biến đổi đại số THCS' },
                { name: 'Phân tích Đa thức Nhân tử & Phương pháp Hệ số Bất định', formula: 't = x + a/x; đồng nhất hệ số đa thức', context: 'Đa thức nâng cao' },
                { name: 'Chia đa thức, Định lý Bézout, Sơ đồ Horner & Đa thức nguyên', formula: 'P(a) - P(b) ⋮ (a - b) với P ∈ Z[x]', context: 'Đa thức hệ số nguyên' },
                { name: 'Phương trình Vô tỉ: Đặt ẩn phụ Hoàn toàn & Không triệt để', formula: 't = √(ax+b) đưa về tam thức hoặc hệ đối xứng', context: 'Phương trình chứa căn' },
                { name: 'Phương trình Vô tỉ: Nhân lượng liên hợp & Đánh giá hai vế', formula: '√A - √B = (A-B)/(√A+√B); đơn điệu hàm', context: 'Kỹ thuật liên hợp' },
                { name: 'Hệ phương trình Đối xứng loại 1-2, Đẳng cấp & Hoán vị vòng quanh', formula: 'S = x+y, P = xy (S² ≥ 4P); y = kx', context: 'Hệ phương trình thi vào 10' },
                { name: 'Tương giao Parabol y = ax² & Định lý Vi-ét tham số m nâng cao', formula: 'Hạ bậc biểu thức không đối xứng qua x₁² = -px₁ - q', context: 'Hàm số và Vi-ét' },
                { name: 'Phương trình Bậc cao, Hồi quy & Biện luận Tham số nghiệm nguyên', formula: 'Δ = k²; tổng các bình phương bằng 0', context: 'Phương trình chuyên sâu' },
              ],
              pedagogicalTracks: C2_TRACKS_STEM,
            },
          ],
        ),
      },
      {
        title: '3. Bất đẳng thức & Cực trị Đại số chuyên THCS',
        subtitle: 'Phân mảng nâng cao Cấp 2',
        description: 'Chia nhỏ toàn bộ kỹ thuật chứng minh Bất đẳng thức và tìm GTLN/GTNN thi Chuyên vào 10.',
        topics: expandCurriculumMatrix(
          [
            {
              codePrefix: 'BĐT C2',
              levelLabel: 'Chuyên Cấp 2',
              concepts: [
                { name: 'Tổng các Bình phương (S.O.S sơ cấp) & Biến đổi tương đương', formula: 'a²+b²+c² ≥ ab+bc+ca; (a-b)² ≥ 0', context: 'Kỹ thuật sơ cấp BĐT' },
                { name: 'AM-GM (Cô-si), Chọn điểm rơi đối xứng/lệch tâm & Cô-si ngược dấu', formula: 'a/(1+b²) = a - ab²/(1+b²) ≥ a - ab/2', context: 'BĐT AM-GM thi vào 10' },
                { name: 'Cauchy-Schwarz (Bunyakovsky) & Bất đẳng thức Cộng mẫu Engel', formula: '∑ a_i²/x_i ≥ (∑ a_i)² / (∑ x_i)', context: 'BĐT phân thức THCS' },
                { name: 'Schur bậc 3, Đổi biến p-q-r & Chuẩn hóa tổng/tích', formula: 'r ≥ (4pq - p³)/9 với p² ≥ 3q', context: 'BĐT đối xứng 3 biến' },
                { name: 'Dồn biến, Hàm bậc nhất trên đoạn [m, M] & Cực trị biên', formula: 'f(a,b,c) ≥ f(t,t,c) hoặc cực trị tại biên', context: 'Cực trị có điều kiện biên' },
                { name: 'Đổi biến Nghịch đảo, Ravi (a=x+y) & Tham số hóa điều kiện abc=1', formula: 'a = x/y, b = y/z, c = z/x', context: 'Đổi biến BĐT THCS' },
                { name: 'Bất đẳng thức Trị tuyệt đối & Phương pháp Miền giá trị Δ ≥ 0', formula: '|x-a| + |x-b| ≥ |a-b|; Δ_x(y) ≥ 0', context: 'Cực trị biểu thức hữu tỉ' },
              ],
              pedagogicalTracks: C2_TRACKS_STEM,
            },
          ],
        ),
      },
      {
        title: '4. Hình học phẳng chuyên THCS (Đường tròn, Định lý cổ điển & Cực trị)',
        subtitle: 'Phân mảng nâng cao Cấp 2',
        description: 'Chia nhỏ các cấu hình hình học đường tròn, định lý Menelaus-Ceva-Ptolemy và cực trị THCS.',
        topics: expandCurriculumMatrix(
          [
            {
              codePrefix: 'Hình học C2',
              levelLabel: 'Chuyên Cấp 2',
              concepts: [
                { name: 'Tam giác đồng dạng, Trực tâm H, Tâm nội-bàng tiếp & Bổ đề S-A-I', formula: 'MI = MB = MC (Incenter-Excenter lemma)', context: 'Cấu hình tam giác' },
                { name: 'Tứ giác nội tiếp, Tiếp tuyến cắt nhau & Đường thẳng Simson', formula: '4 dấu hiệu tứ giác nội tiếp & góc nội tiếp', context: 'Đường tròn câu 4 vào 10' },
                { name: 'Chứng minh Thẳng hàng & Đồng quy: Menelaus, Ceva & Desargues sơ cấp', formula: '(DB/DC)·(EC/EA)·(FA/FB) = 1', context: 'Định lý cổ điển THCS' },
                { name: 'Định lý Ptolemy, Định lý Stewart & Đường tròn Euler 9 điểm', formula: 'AB·CD + AD·BC = AC·BD', context: 'Hệ thức độ dài tứ giác' },
                { name: 'Phương tích, Trục đẳng phương, Điểm cố định & Quỹ tích THCS', formula: 'P_{M/(O)} = MA·MB = OM² - R²', context: 'Quỹ tích & Cố định' },
                { name: 'Cực trị Hình học phẳng (Phép đối xứng trục, Diện tích & Chu vi)', formula: 'MA + MB ≥ AB qua phản xạ đối xứng', context: 'Cực trị hình học C2' },
                { name: 'Biến hình sơ cấp (Đối xứng trục/tâm, Quay, Tịnh tiến, Vị tự) THCS', formula: 'Bảo toàn khoảng cách, góc & tỉ số đồng dạng', context: 'Dựng hình & Chứng minh' },
              ],
              pedagogicalTracks: C2_TRACKS_STEM,
            },
          ],
        ),
      },
      {
        title: '5. Tổ hợp, Logic & Suy luận rời rạc chuyên THCS',
        subtitle: 'Phân mảng nâng cao Cấp 2',
        description: 'Nguyên lý Dirichlet, Cực hạn, Bất biến, Trò chơi, Tô màu và Đếm tổ hợp THCS.',
        topics: expandCurriculumMatrix(
          [
            {
              codePrefix: 'Tổ hợp C2',
              levelLabel: 'Chuyên Cấp 2',
              concepts: [
                { name: 'Nguyên lý Dirichlet (Pigeonhole) trong Số học & Hình học phẳng', formula: '⌊(N-1)/k⌋ + 1 phần tử cùng chuồng', context: 'Chứng minh tồn tại THCS' },
                { name: 'Nguyên lý Cực hạn & Đánh giá khoảng cách / góc biên', formula: 'Xét phần tử nhỏ nhất / lớn nhất để phản chứng', context: 'Phản chứng cực hạn' },
                { name: 'Bất biến (Invariant) & Đơn biến (Monovariant) trên dãy và bảng', formula: 'Tính chẵn lẻ, mod m & hàm thế năng giảm ngặt', context: 'Biến đổi hữu hạn bước' },
                { name: 'Tô màu bàn cờ, Lát gạch Domino/Triomino & Phủ lưới ô vuông', formula: 'Tô màu đen-trắng, theo hàng/cột & mod 3', context: 'Bài toán bảng lưới' },
                { name: 'Quy tắc Đếm, Tổ hợp sơ cấp, Đồ thị đơn giản & Trò chơi đối xứng', formula: 'C(n,k), bắt tay ∑deg(v)=2E & chiến lược thắng', context: 'Đếm & Game THCS' },
              ],
              pedagogicalTracks: C2_TRACKS_STEM,
            },
          ],
        ),
      },
    ],
  },
  {
    id: 'chuyen-c2-tin',
    code: 'Chuyên Tin C2',
    title: 'Tin học chuyên Cấp 2 (THCS)',
    subtitle: 'HSG Tin học THCS & Tin học Trẻ Quốc gia Bảng B',
    description: 'Thuật toán C++ / Python chuyên THCS, Quy hoạch động, Đồ thị và Xử lý số lớn.',
    highlights: ['Số học & Bitwise C2', 'Hai con trỏ & Chặt nhị phân', 'Quy hoạch động & Đồ thị C2'],
    subjects: [
      {
        title: '1. Số học Lập trình, Số nguyên lớn & Thao tác Bitwise C2',
        subtitle: 'Nền tảng C++ / Python Chuyên Tin THCS',
        description: 'Sàng nguyên tố, lũy thừa nhị phân, BigInt và tối ưu hóa hằng số phép toán bit.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Tin C2 · Số học',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Sàng Eratosthenes, Sàng phân đoạn [L, R] & Sàng ước nguyên tố', formula: 'O(N log log N); phân tích thừa số O(log N)', context: 'Xử lý số nguyên tố N ≤ 10⁷' },
              { name: 'Thuật toán Euclid ƯCLN, BCNN & Đếm ước bằng tích số mũ', formula: 'gcd(a,b); d(n) = Π(e_i + 1)', context: 'Chia hết trong lập trình' },
              { name: 'Lũy thừa nhị phân & Nhân Ấn Độ tránh tràn số 64-bit', formula: 'a^b mod M trong O(log b)', context: 'Modulo & Đồng dư lập trình' },
              { name: 'Số nguyên lớn (BigInt): Cộng, Trừ, Nhân, Chia & So sánh bằng xâu', formula: 'Xử lý số tới 1000+ chữ số trên mảng/string', context: 'Bài toán HSG Tỉnh số lớn' },
              { name: 'Thao tác Bitwise (&, |, ^, ~, <<, >>) & Đếm tập con nhị phân', formula: 'mask & (1<<i); __builtin_popcount', context: 'Tối ưu bit trạng thái' },
              { name: 'Chuyển đổi Hệ cơ số (2, 8, 10, 16) & Số đối xứng / Số đặc biệt', formula: 'Chuỗi bit, mã Gray và tính chất đối xứng', context: 'Xử lý chữ số' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '2. Mảng cộng dồn, Hai con trỏ, Sắp xếp & Tìm kiếm nhị phân C2',
        subtitle: 'Tối ưu độ phức tạp O(N) & O(N log N)',
        description: 'Prefix Sum 1D/2D, Mảng hiệu, Sliding Window, Sort tùy biến và Binary Search on Answer.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Tin C2 · Tìm kiếm',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Mảng cộng dồn 1D/2D (Prefix Sum) & Tổng hình chữ nhật con O(1)', formula: 'S[x2][y2] - S[x1-1][y2] - S[x2][y1-1] + S[x1-1][y1-1]', context: 'Truy vấn tổng ma trận' },
              { name: 'Mảng hiệu (Difference Array) 1D/2D cập nhật đoạn O(1)', formula: 'diff[l] += v; diff[r+1] -= v', context: 'Cộng dồn nhiều truy vấn' },
              { name: 'Kỹ thuật Hai con trỏ (Two Pointers) & Cửa sổ trượt (Sliding Window)', formula: 'Đơn điệu thu hẹp/mở rộng [L, R] trong O(N)', context: 'Đoạn con thỏa điều kiện' },
              { name: 'Sắp xếp nâng cao (Merge/Quick Sort, Comparator) & Đếm nghịch thế', formula: 'std::sort + comparator; nén tọa độ (Compression)', context: 'Tiền xử lý dữ liệu lớn' },
              { name: 'Tìm kiếm nhị phân (lower_bound/upper_bound) & Binary Search on Answer', formula: 'Đơn điệu f(x) = true/false tìm min/max thỏa mãn', context: 'Đề thi HSG Tin Tỉnh/QG' },
              { name: 'Chiến lược Tham lam (Greedy) & Hàng đợi ưu tiên Priority Queue', formula: 'Sắp xếp kết thúc sớm / Lập lịch tối ưu', context: 'Bài toán tối ưu cục bộ' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '3. Xử lý Xâu, Đệ quy, Quay lui & Nhánh cận C2',
        subtitle: 'Xâu ký tự nâng cao & Sinh cấu hình tổ hợp',
        description: 'Khai thác xâu đối xứng, KMP cơ bản, Hashing, Đệ quy quay lui có cắt tỉa.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Tin C2 · Xâu & Quay lui',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Xử lý Xâu chuẩn, Đếm tần suất, Tách từ & Chuẩn hóa văn bản', formula: 'Bảng đếm ký tự, từ ghép & mật mã dịch vòng', context: 'Bài tập xâu nền tảng' },
              { name: 'Thuật toán KMP, Z-Function & Rolling Hash so khớp xâu', formula: 'Hash(l..r) = (H[r] - H[l-1]·P^{r-l+1}) mod M', context: 'Tìm mẫu xâu O(N)' },
              { name: 'Xâu đối xứng (Palindrome) & Mở rộng tâm / Quy hoạch động đối xứng', formula: 'Kiểm tra mở rộng quanh tâm O(N²)', context: 'Xâu đối xứng THCS' },
              { name: 'Đệ quy Quay lui (Backtracking) sinh Hoán vị, Chỉnh hợp & Tập con', formula: 'try(i) đánh dấu mảng visited', context: 'Duyệt toàn bộ cấu hình' },
              { name: 'Bài toán N-Queens, Mã đi tuần, Chia tập & Đường đi Mê cung', formula: 'Cắt tỉa nhánh cận (Branch & Bound) khi vượt đáp án', context: 'Tối ưu tìm kiếm' },
              { name: 'Chia đôi tập (Meet-in-the-Middle) & Ngăn xếp Stack / Hàng đợi Queue', formula: 'Giảm O(2^N) xuống O(2^{N/2}) với N ≤ 40', context: 'Cấu trúc dữ liệu cơ bản' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '4. Quy hoạch động chuyên THCS (DP 1D, 2D, Cái túi & Xâu)',
        subtitle: 'Phương pháp lập bảng DP & Truy vết nghiệm',
        description: 'Các lớp bài toán DP điển hình xuất hiện liên tục trong đề thi Chuyên Tin và Tin học Trẻ.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Tin C2 · Quy hoạch động',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'DP Dãy con tăng dài nhất (LIS) O(N²) và Tối ưu Binary Search O(N log N)', formula: 'dp[i] = max(dp[j]+1); mảng tail[] đơn điệu', context: 'DP dãy số cổ điển' },
              { name: 'DP Cái túi 0/1, Cái túi không giới hạn & Đổi tiền (Coin Change)', formula: 'dp[w] = max(dp[w], dp[w - w_i] + v_i)', context: 'Tối ưu chọn vật' },
              { name: 'DP Xâu con chung dài nhất (LCS) & Biến đổi xâu (Edit Distance)', formula: 'dp[i][j] từ 3 trạng thái i-1, j-1', context: 'DP 2 chiều trên xâu' },
              { name: 'DP Lưới ô vuông, Đường đi tổng lớn nhất & Đếm số cách đi có vật cản', formula: 'dp[i][j] = max/sum(dp[i-1][j], dp[i][j-1])', context: 'DP trên bảng ma trận' },
              { name: 'DP Chia đoạn (Interval DP sơ cấp) & DP Đếm chữ số cơ bản', formula: 'dp[l][r] = min_{l≤k<r}(dp[l][k]+dp[k+1][r]+cost)', context: 'DP nâng cao HSG C2' },
              { name: 'Truy vết nghiệm DP & Tối ưu bộ nhớ mảng lăn 1 chiều (Rolling Array)', formula: 'Lưu mảng trace[] hoặc duyệt ngược trọng lượng', context: 'Kỹ thuật cài đặt DP sạch' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '5. Đồ thị cơ bản, BFS/DFS, Dijkstra & Cấu trúc Dữ liệu C2',
        subtitle: 'Lý thuyết đồ thị ứng dụng thi Chuyên Tin vào 10',
        description: 'Biểu diễn đồ thị, tìm kiếm theo chiều rộng/sâu, thành phần liên thông, MST và RMQ.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Tin C2 · Đồ thị',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Biểu diễn Đồ thị, Duyệt DFS/BFS & Đếm Thành phần liên thông', formula: 'Danh sách kề vector<int> adj[N]; O(V + E)', context: 'Khảo sát đồ thị' },
              { name: 'BFS trên Lưới ô vuông (Loang), Đa nguồn & Kiểm tra Chu trình / Hai phía', formula: 'Mảng dist[x][y] & tô màu 2 màu', context: 'Đường đi ngắn nhất không trọng số' },
              { name: 'Thuật toán Dijkstra với Priority Queue & Floyd-Warshall', formula: 'O((V+E) log V); cập nhật dist[v] > dist[u] + w', context: 'Đường đi ngắn nhất có trọng số' },
              { name: 'Sắp xếp Topo (Topological Sort) & Quy hoạch động trên DAG', formula: 'Kahn’s Algorithm hoặc thứ tự thoát DFS', context: 'Đồ thị có hướng không chu trình' },
              { name: 'Disjoint Set Union (DSU) & Cây khung nhỏ nhất Kruskal', formula: 'find(u) nén đường + union theo rank O(α(N))', context: 'Quản lý tập rời nhau' },
              { name: 'Cây (Tree), Đường kính cây, Fenwick Tree (BIT) & Segment Tree cơ bản', formula: '2 lần BFS/DFS tìm đường kính; BIT O(log N)', context: 'Cấu trúc truy vấn đoạn' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
    ],
  },
  {
    id: 'chuyen-c2-van',
    code: 'Chuyên Văn C2',
    title: 'Ngữ văn chuyên Cấp 2 (THCS)',
    subtitle: 'Bồi dưỡng HSG Văn & Thi vào lớp 10 Chuyên Ngữ văn',
    description: 'Lý luận văn học sơ cấp, cảm thụ thơ - truyện, Tiếng Việt phong cách học và Nghị luận Xã hội - Văn học.',
    highlights: ['Lý luận văn học THCS', 'Bình giảng Thơ & Truyện ngắn', 'Nghị luận Xã hội sâu sắc'],
    subjects: [
      {
        title: '1. Lý luận Văn học Nền tảng Chuyên Ngữ văn THCS',
        subtitle: 'Đặc trưng, Chức năng, Tiếp nhận & Giá trị Văn học',
        description: 'Kiến thức lý luận văn học cốt lõi làm khung phân tích cho mọi đề thi HSG Văn.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Văn C2 · Lý luận',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Bản chất phản ánh hiện thực & Hình tượng nghệ thuật trong Văn học', formula: 'Hiện thực khách quan + Tâm hồn chủ quan nhà văn', context: 'Lý luận văn học cơ bản' },
              { name: 'Ba chức năng lớn: Nhận thức, Giáo dục và Thẩm mỹ (Thanh lọc)', formula: 'Giáo dục qua con đường cảm xúc tự giác', context: 'Giá trị tác phẩm' },
              { name: 'Đặc trưng Ngôn từ nghệ thuật: Tính hình tượng, Hàm súc, Đa nghĩa', formula: 'Từ ngữ đời thường → Ký hiệu thẩm mỹ', context: 'Ngôn ngữ văn chương' },
              { name: 'Mối quan hệ Nhà văn – Tác phẩm – Bạn đọc (Đồng sáng tạo)', formula: 'Tác phẩm sống lại trong tâm trí người tiếp nhận', context: 'Tiếp nhận văn học' },
              { name: 'Phong cách nghệ thuật & Cá tính sáng tạo của Nhà văn', formula: 'Cái nhìn riêng độc đáo không lặp lại', context: 'Bình luận nhận định văn học' },
              { name: 'Giá trị Hiện thực và Giá trị Nhân đạo sâu sắc trong Văn học', formula: 'Tố cáo cái xấu + Cảm thông, nâng niu khát vọng con người', context: 'Đánh giá tư tưởng tác phẩm' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '2. Đọc hiểu & Bình giảng Thơ ca Chuyên THCS',
        subtitle: 'Thơ Dân gian, Thơ Trung đại & Thơ Hiện đại Việt Nam',
        description: 'Giải mã cấu tứ, thanh điệu, nhãn tự và liên hệ mở rộng đoạn thơ tinh tế.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Văn C2 · Thơ ca',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Đặc trưng Thơ trữ tình: Nhịp điệu, Tứ thơ & Nhãn tự', formula: 'Ý tại ngôn ngoại; điểm tựa cảm xúc toàn bài', context: 'Thi pháp học thơ' },
              { name: 'Ca dao, Dân ca & Thơ Lục bát truyền thống dân tộc', formula: 'Thể 6-8 hài thanh; hình ảnh biểu tượng quê hương', context: 'Văn học dân gian & Truyền thống' },
              { name: 'Thơ Đường luật (Thất ngôn bát cú, Tứ tuyệt) & Thi trung hữu họa', formula: 'Đề - Thực - Luận - Kết; đối thanh, đối ý', context: 'Thơ trung đại Việt Nam' },
              { name: 'Thơ Mới 1932–1945 & Thơ Kháng chiến (1945–1975)', formula: 'Cái tôi lãng mạn và cảm hứng sử thi hào hùng', context: 'Thơ hiện đại Việt Nam' },
              { name: 'Thơ Hiện đại hậu chiến & Thơ Tự do đương đại', formula: 'Chiêm nghiệm triết lý đời thường và cấu tứ phá cách', context: 'Mở rộng thơ ngoài SGK' },
              { name: 'Kỹ thuật so sánh hai đoạn thơ cùng đề tài / hai tác giả', formula: 'Điểm tương đồng chủ đề → Nét riêng phong cách từng thi sĩ', context: 'Dạng đề phân hóa cao' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '3. Đọc hiểu Truyện ngắn, Ký & Kịch Chuyên THCS',
        subtitle: 'Tự sự Trung đại, Hiện thực 1930–1945 & Truyện Hiện đại',
        description: 'Kỹ thuật phân tích tình huống truyện, chi tiết nghệ thuật đắt giá và tâm lý nhân vật.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Văn C2 · Tự sự',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Tình huống truyện (Nhận thức, Tâm lý, Hành động) & Nghệ thuật trần thuật', formula: 'Tình huống éo le bộc lộ bản chất nhân vật', context: 'Cấu trúc truyện ngắn' },
              { name: 'Chi tiết nghệ thuật nhỏ – Sức gợi lớn trong truyện ngắn', formula: 'Chi tiết tiêu biểu găm sâu chủ đề tác phẩm', context: 'Phân tích chi tiết đắt giá' },
              { name: 'Nghệ thuật khắc họa Ngoại hình, Đối thoại, Độc thoại nội tâm', formula: 'Dòng ý thức và diễn biến tâm trạng tinh tế', context: 'Phân tích nhân vật' },
              { name: 'Ngôi kể, Điểm nhìn trần thuật & Giọng điệu tự sự', formula: 'Ngôi 1 chân thực vs Ngôi 3 toàn tri khách quan', context: 'Kỹ thuật kể chuyện' },
              { name: 'Văn học Trung đại: Truyền kỳ, Hịch - Cáo - Chiếu & Truyện thơ Nôm', formula: 'Bút pháp ước lệ, lập luận đanh thép & tinh thần yêu nước', context: 'Nghị luận & Tự sự cổ' },
              { name: 'Kịch bản văn học: Xung đột kịch, Lời thoại & Hành động kịch', formula: 'Mâu thuẫn đẩy lên cao trào và nút thắt mở', context: 'Thể loại Kịch' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '4. Nghị luận Xã hội Chuyên sâu & Tư duy Phản biện THCS',
        subtitle: 'Tư tưởng Đạo lý, Hiện tượng Đời sống & Vấn đề Thời đại số',
        description: 'Phương pháp lập luận đa chiều, chọn dẫn chứng đắt và viết đoạn/bài văn truyền cảm.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Văn C2 · NLXH',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Nghị luận về Tư tưởng Đạo lý (Lẽ sống, Bản lĩnh, Lòng trắc ẩn)', formula: 'Giải thích từ khóa → Chứng minh → Phản đề → Bài học', context: 'Chủ đề nhân cách tuổi trẻ' },
              { name: 'Nghị luận về Hiện tượng Đời sống & Xã hội số / Môi trường', formula: 'Thực trạng → Nguyên nhân sâu xa → Hệ lụy → Giải pháp', context: 'Vấn đề thời sự toàn cầu' },
              { name: 'Kỹ thuật Bàn luận Mở rộng, Lật ngược Vấn đề (Phản biện sắc bén)', formula: 'Không cực đoan phiến diện; phân biệt ranh giới giá trị', context: 'Nâng tầm điểm sáng tạo' },
              { name: 'Nghị luận qua Câu chuyện ngụ ngôn, Bức ảnh hoặc Nhận định ngắn', formula: 'Rút thông điệp ẩn dụ từ hình ảnh → Luận bàn đời sống', context: 'Đề mở thi Chuyên vào 10' },
              { name: 'Nghệ thuật chọn và phân tích Dẫn chứng Thực tế mới mẻ, không sáo mòn', formula: 'Tránh kể lể dài; chốt ngay ý nghĩa chứng minh luận điểm', context: 'Kỹ thuật viết đoạn 200–600 chữ' },
              { name: 'Liên kết Mạch lạc giữa Nghị luận Xã hội và Trải nghiệm Thế hệ trẻ', formula: 'Nhận thức cá nhân → Hành động cụ thể hàng ngày', context: 'Chiều sâu nhân văn' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '5. Thực hành Tiếng Việt, Biện pháp Tu từ & Văn bản ngoài SGK',
        subtitle: 'Ngữ âm - Từ vựng - Cú pháp & Đọc hiểu Đa phương thức',
        description: 'Phân tích hiệu quả tu từ, từ Hán Việt, ngữ pháp tiếng Việt và kỹ năng đọc văn bản mới.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Văn C2 · Tiếng Việt',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Hệ thống 12 Biện pháp Tu từ từ vựng & cú pháp chuyên sâu', formula: 'Ẩn dụ chuyển đổi cảm giác, hoán dụ, nói mỉa, điệp cấu trúc', context: 'Cảm thụ ngôn từ' },
              { name: 'Nghĩa tường minh, Hàm ý, Từ Hán Việt & Trường từ vựng', formula: 'Phương châm hội thoại và nghĩa chuyển ẩn dụ/hoán dụ', context: 'Ngữ nghĩa học THCS' },
              { name: 'Phép liên kết, Thành phần biệt lập & Chữa lỗi diễn đạt câu', formula: 'Tình thái, cảm thán, phụ chú, gọi đáp', context: 'Ngữ pháp nâng cao' },
              { name: 'Đọc hiểu Văn bản Thông tin đa phương thức & Văn bản Nghị luận', formula: 'Sa-pô, đề mục, sơ đồ số liệu & lập luận văn bản', context: 'Ngữ liệu mới GDPT 2018' },
              { name: 'Kỹ năng Viết Mở bài ấn tượng & Kết bài lắng đọng có chiều sâu', formula: 'Mở bài gián tiếp từ lý luận/đề tài; kết bài nâng tầm', context: 'Kỹ thuật viết bài thi' },
              { name: 'Liên hệ Liên văn bản (Intertextuality) giữa Tác phẩm cũ và Ngữ liệu mới', formula: 'Soi chiếu tư tưởng nhân bản xuyên thời đại', context: 'Đáp ứng đề thi Chuyên mới' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
    ],
  },
  {
    id: 'chuyen-c2-anh',
    code: 'Chuyên Anh C2',
    title: 'Tiếng Anh chuyên Cấp 2 (THCS)',
    subtitle: 'Bồi dưỡng HSG Tiếng Anh & Thi vào lớp 10 Chuyên Ngoại ngữ',
    description: 'Ngữ âm, Ngữ pháp nâng cao B2-C1, Word Formation, Idioms, Cloze Test và Essay.',
    highlights: ['Phonetics & Word Formation', 'Ngữ pháp nâng cao B2-C1', 'Guided Cloze & Essay'],
    subjects: [
      {
        title: '1. Phonetics, Stress & Word Formation (Cấu tạo từ B2–C1)',
        subtitle: 'Ngữ âm ngoại lệ & Gia đình từ học thuật',
        description: 'Làm chủ các âm dễ sai, quy tắc trọng âm ngoại lệ và biến đổi từ loại chuyên đề thi Chuyên.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Anh C2 · Phonetics',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Vowel & Diphthong Contrast, Silent Letters & Foreign Loanwords', formula: '/əʊ/ vs /aʊ/, /ɪə/ vs /eə/, silent p/b/k/g', context: 'Câu trắc nghiệm Ngữ âm' },
              { name: 'Consonant Clusters, -ed / -s endings & Voiced/Voiceless Rules', formula: 'ch /k/ vs /tʃ/ vs /ʃ/; th /θ/ vs /ð/', context: 'Phân biệt phụ âm khó' },
              { name: 'Word Stress Patterns: Multi-syllable Words & Suffix Shifts', formula: '-ion/-ic/-ity (trước 1 âm); -ee/-eer/-ese (chính nó)', context: 'Trọng âm từ đa âm tiết' },
              { name: 'Compound Nouns/Adjectives & Noun-Verb Stress Pairs', formula: 'REcord (n) vs reCORD (v); BLACKboard', context: 'Trọng âm kép & Danh-Động từ' },
              { name: 'Affixation: Negative Prefixes (un-, in-, il-, ir-, dis-, mis-) & Rare Suffixes', formula: 'Verb/Adj/Noun/Adv transformations in passage', context: 'Bài tập Word Form câu văn' },
              { name: 'Compound Word Formation & Root-Based Vocabulary Deduction', formula: 'Latin/Greek roots (bio-, chrono-, tele-, -logy)', context: 'Mở rộng vốn từ B2-C1' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '2. Advanced Grammar & Sentence Transformation (B2–C1)',
        subtitle: 'Đảo ngữ, Giả định, Phân từ, Câu chẻ & Thức điều kiện hỗn hợp',
        description: 'Toàn bộ cấu trúc ngữ pháp ăn điểm tuyệt đối trong bài viết lại câu Key Word Transformation.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Anh C2 · Grammar',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Full & Negative Inversion (Hardly, No sooner, Only after, Not until)', formula: 'Neg-Adv + Aux + S + V; Were/Had/Should + S...', context: 'Đảo ngữ thi Chuyên Anh' },
              { name: 'Subjunctive Mood, Unreal Past & Wish / If only / It’s high time', formula: 'It is imperative that S + (should) V0; would rather', context: 'Thức giả định' },
              { name: 'Mixed Conditionals, Inverted Conditionals & Alternatives to If', formula: 'Provided that, On condition that, But for + N', context: 'Điều kiện nâng cao' },
              { name: 'Participle Clauses, Absolute Constructions & Reduced Relatives', formula: 'Having + V3, S + V; N + V-ing/V3', context: 'Rút gọn mệnh đề' },
              { name: 'Cleft Sentences, Emphasis & Complex Conjunctions (Albeit, Notwithstanding)', formula: 'It is/was... that; Adj + as/though + S + V', context: 'Nhấn mạnh & Nhượng bộ' },
              { name: 'Advanced Modal Verbs of Deduction, Passive Reporting & Causatives', formula: 'must/can’t/might have V3; S + is rumored to have V3', context: 'Câu bị động đặc biệt' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '3. Lexico-Grammar: Collocations, Phrasal Verbs & Idioms',
        subtitle: 'Từ vựng cố định, Cụm động từ & Thành ngữ chuẩn B2–C1',
        description: 'Làm chủ sắc thái từ vựng (Register), thành ngữ văn hóa và giới từ đi kèm.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Anh C2 · Lexicon',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'High-Frequency Phrasal Verbs (Break, Bring, Call, Come, Get, Give)', formula: 'Particle literal vs idiomatic meanings + 3-part verbs', context: 'Trắc nghiệm & Điền từ' },
              { name: 'High-Frequency Phrasal Verbs (Hold, Keep, Look, Make, Put, Take, Turn)', formula: 'put up with, take to, turn down, make out', context: 'Cụm động từ thi CNN/Ams' },
              { name: 'Verb-Noun & Adjective-Noun Collocations (Academic & Everyday)', formula: 'pay heed to, pose a threat, strike a balance', context: 'Guided Cloze & MCQ' },
              { name: 'Prepositional Phrases & Dependent Prepositions after Adj/Verb/Noun', formula: 'at odds with, oblivious to, immune from', context: 'Sửa lỗi & Điền giới từ' },
              { name: 'Essential Idioms & Figurative Expressions (Color, Animal, Body)', formula: 'see eye to eye, out of the blue, pull someone’s leg', context: 'Idiom & Paraphrasing' },
              { name: 'Confusable Words, Near-Synonyms & Connotation Nuances', formula: 'economic vs economical; stationary vs stationery', context: 'Phân biệt sắc thái từ' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '4. Reading Comprehension, Guided/Open Cloze & Error Identification',
        subtitle: 'Chiến thuật Đọc hiểu sâu, Ghép đoạn & Sửa lỗi sai',
        description: 'Rèn tốc độ đọc học thuật, phân tích quy chiếu văn bản và nhận diện bẫy Open Cloze.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Anh C2 · Reading',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Open Cloze Strategies: Pronouns, Determiners, Linkers & Ellipsis', formula: 'Phân tích cấu trúc cú pháp trước/sau chỗ trống', context: 'Open Cloze không gợi ý' },
              { name: 'Guided Cloze: Lexical Semantics, Collocations & Discourse Markers', formula: 'Loại trừ theo trường nghĩa và giới từ đi sau', context: 'Đục lỗ có 4 lựa chọn' },
              { name: 'Gapped Text & Paragraph Insertion (Cohesion & Reference Tracking)', formula: 'Lần theo đại từ quy chiếu this/such/former', context: 'Ghép đoạn FCE/CAE' },
              { name: 'Inference, Author’s Tone/Attitude & Rhetorical Purpose Reading', formula: 'Phân biệt Fact vs Opinion; hàm ý mỉa mai/khách quan', context: 'Đọc hiểu trả lời câu hỏi' },
              { name: 'Error Identification & Proofreading (Grammar, Word Choice, Redundancy)', formula: 'Rà soát hòa hợp S-V, thì, phân từ treo & song song', context: 'Sửa lỗi sai đoạn văn' },
              { name: 'True/False/Not Given & Multiple Matching under Time Pressure', formula: 'Skimming tiêu đề đoạn + Scanning từ đồng nghĩa paraphrase', context: 'Kỹ thuật làm bài thi tốc độ' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '5. Academic Writing, Listening Note-taking & Speaking Chuyên Anh',
        subtitle: 'Key Word Transformation, Essay Writing & Phản xạ Nghe-Nói',
        description: 'Cấu trúc bài luận 200–250 từ đạt band cao và kỹ năng nghe ghi chú thi Chuyên Ngoại ngữ.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Anh C2 · Writing & L-S',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Sentence Transformation & Key Word Transformation (5–6 words limit)', formula: 'Paraphrase bằng nominalization, inversion, idiom', context: 'Viết lại câu giữ nguyên nghĩa' },
              { name: 'Paragraph & Essay Architecture: Thesis Statement & Topic Sentences', formula: 'PEEL (Point - Evidence - Explain - Link)', context: 'Cấu trúc bài luận chuẩn' },
              { name: 'Opinion, Discussion & Advantage/Disadvantage Essays (200–250 words)', formula: 'Cân bằng hai mặt vấn đề + Concession + Rebuttal', context: 'Bài luận Chuyên Ngoại ngữ' },
              { name: 'Academic Style: Nominalization, Hedging & Cohesion Devices', formula: 'It tends to be argued that...; Consequently', context: 'Nâng cấp văn phong học thuật' },
              { name: 'Listening Skills: Distractors, Gap-fill Grammar & Speaker Attitude', formula: 'Dự đoán từ loại chỗ trống + bắt bẫy tự sửa ý', context: 'Luyện nghe thi HSG' },
              { name: 'Speaking Interview & Topic Presentation (Fluency, Pronunciation, Lexis)', formula: 'Signposting discourse + Idiomatic precision', context: 'Phỏng vấn Chuyên Anh' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
    ],
  },
  {
    id: 'chuyen-c2-ly',
    code: 'Chuyên Lí C2',
    title: 'Vật lí chuyên Cấp 2 (THCS)',
    subtitle: 'Bồi dưỡng HSG Vật lí & Thi vào 10 Chuyên Lí',
    description: 'Chuyên đề Động học, Tĩnh học-Thủy tĩnh, Nhiệt học, Mạch điện không đổi và Quang hình chuyên sâu THCS.',
    highlights: ['Động học & Đồ thị chuyển động', 'Áp suất Thủy tĩnh Archimedes', 'Mạch điện hỗn hợp & Quang hình'],
    subjects: [
      {
        title: '1. Động học & Chuyển động Cơ học Chuyên Lí THCS',
        subtitle: 'Chuyển động tương đối, Đồ thị & Cực trị thời gian',
        description: 'Giải quyết các bài toán nhiều vật chuyển động, trên sông, đường tròn và đồ thị s-t, v-t.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Lí C2 · Động học',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Vận tốc trung bình trên nhiều chặng & Chuyển động biến đổi từng phần', formula: 'v_tb = ∑s / ∑t (phân biệt trung bình cộng vận tốc)', context: 'Động học cơ bản - nâng cao' },
              { name: 'Chuyển động Tương đối, Gặp nhau, Đuổi kịp & Chuyển động trên sông', formula: 'v_{13} = v_{12} + v_{23}; hệ quy chiếu gắn với dòng nước/vật', context: 'Bài toán canô, phà, bè trôi' },
              { name: 'Chuyển động trên Đường tròn, Khởi hành nhiều lượt & Chuyển động tuần hoàn', formula: 'Thời gian gặp lần thứ k; vận tốc góc tương đối', context: 'Bài toán chạy vòng tròn' },
              { name: 'Bài toán Gặp nhau vuông góc, Qua cầu/hầm & Cực trị khoảng cách min', formula: 'd²(t) = (x₁-x₂)² + (y₁-y₂)² cực tiểu bậc hai', context: 'Ứng dụng cực trị đại số vào Lí' },
              { name: 'Đọc, dựng và khai thác Đồ thị (s - t) và (v - t) nhiều giai đoạn', formula: 'Hệ số góc đồ thị s-t là vận tốc; diện tích dưới v-t là quãng đường', context: 'Đồ thị chuyển động THCS' },
              { name: 'Cơ năng, Công cơ học, Công suất động cơ & Lực cản', formula: 'A = F·s; P = F·v; hiệu suất H = A_ích / A_tp', context: 'Công - Công suất' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '2. Tĩnh học Vật rắn, Máy cơ đơn giản & Thủy tĩnh Archimedes',
        subtitle: 'Mômen lực, Ròng rọc, Mặt phẳng nghiêng & Bình thông nhau',
        description: 'Cân bằng hệ vật có trọng lượng, ròng rọc động-cố định và bài toán vật nổi/chìm nhiều chất lỏng.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Lí C2 · Tĩnh học',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Quy tắc Mômen lực, Trọng tâm vật rắn & Cân bằng thanh tựa', formula: '∑ M_chiều1 = ∑ M_chiều2; F·d = const', context: 'Đòn bẩy có trọng lượng' },
              { name: 'Hệ Ròng rọc phức hợp, Pa-lăng & Mặt phẳng nghiêng có ma sát', formula: 'Đếm số nhánh dây; A_ms = F_ms · l', context: 'Máy cơ đơn giản nâng cao' },
              { name: 'Áp suất chất rắn, Chất lỏng & Định luật Pascal (Máy ép thủy lực)', formula: 'p = d·h = ρ·g·h; F₁/S₁ = F₂/S₂', context: 'Áp suất thủy tĩnh' },
              { name: 'Bình thông nhau nhiều chất lỏng, Vòi chảy & Pittông có lực kéo', formula: 'Cân bằng áp suất tại mặt phân cách ngang thấp nhất', context: 'Bình thông nhau thi Chuyên' },
              { name: 'Lực đẩy Archimedes, Điều kiện Nổi-Chìm & Vật nổi ở ranh giới hai chất lỏng', formula: 'F_A = d·V_chìm; cân bằng (d₁V₁ + d₂V₂) = P', context: 'Thủy tĩnh học nâng cao' },
              { name: 'Bài toán Cân bằng vật rắn nhúng nước (Thanh treo bản lề ngập một phần)', formula: 'Mômen trọng lực P và lực đẩy Archimedes F_A quanh bản lề', context: 'Kết hợp Mômen và Archimedes' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '3. Nhiệt học: Cân bằng Nhiệt, Chuyển thể & Truyền nhiệt',
        subtitle: 'Phương trình cân bằng nhiệt nhiều vật & Đồ thị pha',
        description: 'Tính toán nhiệt lượng có nóng chảy, đông đặc, hóa hơi, ngưng tụ và hao phí nhiệt.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Lí C2 · Nhiệt học',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Phương trình Cân bằng nhiệt nhiều chất, Trộn từng phần & Nhiệt lượng kế', formula: '∑ Q_tỏa = ∑ Q_thu; Q = m·c·Δt', context: 'Cân bằng nhiệt cơ bản - nâng cao' },
              { name: 'Chuyển thể (Nóng chảy λ, Hóa hơi L) & Kiểm tra điều kiện tan/sôi hết', formula: 'Q_nc = λ·m; Q_hh = L·m; giả sử nhiệt độ cân bằng 0°C/100°C', context: 'Bài toán có đá tan / hơi nước' },
              { name: 'Đồ thị Nhiệt độ theo Thời gian / Nhiệt lượng & Công suất nguồn nhiệt', formula: 'Đoạn nằm ngang là chuyển pha; P·t·H = Q', context: 'Phân tích đồ thị nhiệt' },
              { name: 'Truyền nhiệt qua vách ngăn, Định luật tỏa nhiệt tỉ lệ chênh lệch Δt', formula: 'P_tỏa = k(T - T_mt); cân bằng nhiệt động học', context: 'Bài toán nguồn nhiệt không đổi' },
              { name: 'Năng suất tỏa nhiệt nhiên liệu, Hiệu suất bếp & Động cơ nhiệt', formula: 'Q = q·m; H = A_ích / Q_tp', context: 'Nhiệt - Cơ liên hợp' },
              { name: 'Sự nở vì nhiệt chất rắn - lỏng - khí & Áp suất khí quyển trong ống thủy ngân', formula: 'Cân bằng cột khí bị giam khi xoay ống đứng/nghiêng', context: 'Nhiệt học mở rộng THCS' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '4. Điện học Không đổi Chuyên Lí THCS (Mạch phức hợp & Cực trị)',
        subtitle: 'Định luật Ôm, Biến đổi mạch cầu/đối xứng, Cực trị & Công suất',
        description: 'Giải mạch cầu không cân bằng, mạch vô hạn tuần hoàn, dụng cụ đo không lý tưởng và cực trị.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Lí C2 · Điện học',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Chập điểm đẳng thế, Đối xứng trục/tâm & Mạch cầu cân bằng', formula: 'R₁/R₂ = R₃/R₄ ⇒ I_5 = 0; nút cùng điện thế', context: 'Rút gọn sơ đồ mạch' },
              { name: 'Chuyển đổi Sao – Tam giác (Y ↔ Δ) & Phương pháp Nút mạng / Kirchhoff sơ cấp', formula: 'R_Y = (R_b R_c)/(R_a+R_b+R_c); U_AB = U_AC + U_CB', context: 'Mạch cầu không cân bằng' },
              { name: 'Mạch điện Vô hạn Tuần hoàn & Đọc số chỉ Ampe kế - Vôn kế không lý tưởng', formula: 'Đặt R_td = x lập PT bậc 2; xét r_A > 0, R_V hữu hạn', context: 'Dụng cụ đo thực tế' },
              { name: 'Biến trở điều chỉnh & Bài toán Cực trị Công suất P_max trên đoạn mạch', formula: 'P_R = U²R/(R+r)² ≤ U²/(4r) khi R = r', context: 'Cực trị điện học AM-GM' },
              { name: 'Mạch điện Đèn sáng bình thường, Cầu chì & Hiệu suất truyền tải điện', formula: 'P_hao phí = I²R_dây = P²R_dây/U²', context: 'Bài toán thiết bị điện' },
              { name: 'Hộp đen (Black Box) chứa điện trở/nguồn & Định luật Jun-Lenxơ liên hợp Nhiệt', formula: 'Q_điện = I²Rt → đun nước sôi hiệu suất H', context: 'Điện - Nhiệt kết hợp' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '5. Quang hình học & Điện từ cơ bản Chuyên Lí THCS',
        subtitle: 'Hệ gương phẳng, Gương quay, Khúc xạ & Thấu kính mỏng',
        description: 'Tìm vùng nhìn thấy gương phẳng, vẽ tia sáng qua lăng kính/nước và bài toán thấu kính phức tạp.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Lí C2 · Quang học',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Định luật Phản xạ, Ảnh qua Hệ hai gương phẳng & Gương quay góc α', formula: 'Số ảnh N = 360°/α - 1; tia phản xạ quay 2α', context: 'Hệ gương phẳng THCS' },
              { name: 'Thị trường (Vùng nhìn thấy) của gương phẳng & Chuyển động ảnh qua gương', formula: 'v_ảnh = 2 v_gương; tam giác đồng dạng tính vùng tối/sáng', context: 'Hình học tia sáng' },
              { name: 'Khúc xạ ánh sáng, Phản xạ toàn phần & Lưỡng chất phẳng (Ảnh bể nước)', formula: 'n₁ sin i = n₂ sin r; d_ảnh ≈ d_vật / n (góc nhỏ)', context: 'Quang học hiện đại GDPT' },
              { name: 'Thấu kính Hội tụ & Phân kỳ: Dựng ảnh, Tam giác đồng dạng & Công thức thấu kính', formula: '1/f = 1/d + 1/d\'; k = -d\'/d (chứng minh không dùng trực tiếp)', context: 'Chuyên đề Thấu kính vào 10' },
              { name: 'Bài toán Dịch chuyển Vật - Thấu kính - Màn & Hai vị trí cho ảnh rõ trên màn', formula: 'L > 4f; khoảng cách hai vị trí l ⇒ f = (L²-l²)/(4L)', context: 'Cực trị & Hai vị trí thấu kính' },
              { name: 'Hệ Thấu kính ghép đồng trục & Thấu kính kết hợp Gương phẳng/Cầu', formula: 'Ảnh của quang cụ 1 làm vật cho quang cụ 2', context: 'Hệ quang học tổ hợp' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
    ],
  },
  {
    id: 'chuyen-c2-hoa',
    code: 'Chuyên Hóa C2',
    title: 'Hóa học chuyên Cấp 2 (THCS)',
    subtitle: 'Bồi dưỡng HSG Hóa học & Thi vào 10 Chuyên Hóa',
    description: 'Bảo toàn khối lượng - nguyên tố - electron, độ tan tinh thể, chuỗi vô cơ, tách chất và hữu cơ THCS.',
    highlights: ['Bảo toàn nguyên tố & electron', 'Độ tan & Tinh thể hiđrat', 'Chuỗi vô cơ & Hữu cơ THCS'],
    subjects: [
      {
        title: '1. Nguyên tử, Mol, Bảo toàn Khối lượng - Nguyên tố - Electron C2',
        subtitle: 'Phương pháp Định lượng cốt lõi Chuyên Hóa THCS',
        description: 'Giải nhanh hỗn hợp nhiều chất bằng bảo toàn electron, quy đổi và tăng giảm khối lượng.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Hóa C2 · Định lượng',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Cấu tạo Nguyên tử, Đồng vị, Nguyên tử khối trung bình & Bảng tuần hoàn', formula: '2Z + N = S; A_tb = Σ(A_i · x_i)/100', context: 'Tìm nguyên tố từ tổng hạt' },
              { name: 'Chuyển đổi đại lượng Mol, Tỉ khối khí & Hỗn hợp khí trung bình M_tb', formula: 'M_tb = Σ(n_i M_i)/Σn_i; Quy tắc đường chéo khí', context: 'Tính toán hỗn hợp khí' },
              { name: 'Định luật Bảo toàn Khối lượng & Bảo toàn Nguyên tố cho chuỗi phản ứng', formula: '∑ m_trước = ∑ m_sau; n_nguyên tố không đổi', context: 'Giải toán không cần viết hết PT' },
              { name: 'Phương pháp Tăng – Giảm khối lượng & Phương pháp Quy đổi hỗn hợp Fe-O', formula: 'Δm = |m_vào - m_ra|; quy đổi oxit thành Fe và O', context: 'Bài toán khử oxit / nhúng thanh KL' },
              { name: 'Cân bằng phản ứng Oxi hóa – Khử & Định luật Bảo toàn Electron', formula: '∑ n_{e cho} = ∑ n_{e nhận}', context: 'Giải nhanh KL tác dụng H₂SO₄/HNO₃' },
              { name: 'Hiệu suất phản ứng, Chất dư – Chất hết & Hiệu suất theo nhiều giai đoạn', formula: 'H = H₁·H₂·...·H_k; tính theo lượng chất hết', context: 'Bài toán tổng hợp công nghiệp' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '2. Dung dịch, Độ tan, Tinh thể ngậm nước & Pha chế C2',
        subtitle: 'Cân bằng bão hòa, Kết tinh muối ngậm nước & Đường chéo',
        description: 'Tính khối lượng muối kết tinh khi làm lạnh dung dịch bão hòa và pha trộn nhiều nồng độ.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Hóa C2 · Dung dịch',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Nồng độ phần trăm C%, Nồng độ mol C_M & Khối lượng riêng D', formula: 'C_M = (10·C%·D)/M; C% = (m_ct/m_dd)·100%', context: 'Chuyển đổi nồng độ chuẩn' },
              { name: 'Độ tan S (gam/100g nước) & Liên hệ Độ tan với Nồng độ bão hòa', formula: 'C%_bh = S/(100 + S) · 100%', context: 'Cân bằng bão hòa nhiệt độ' },
              { name: 'Bài toán Kết tinh Tinh thể Muối Ngậm Nước (CuSO₄·5H₂O, Na₂CO₃·10H₂O)', formula: 'Bảo toàn muối khan và nước trong tinh thể + dd còn lại', context: 'Câu hỏi tủ đề Chuyên Hóa' },
              { name: 'Quy tắc Đường chéo pha trộn Dung dịch (Hòa tan thêm chất tan / Oxit vào nước)', formula: 'SO₃ vào H₂SO₄ loãng (C_SO3 quy đổi thành C%_H2SO4 = 122,5%)', context: 'Pha chế Oleum & Dung dịch' },
              { name: 'Cô cạn dung dịch sau phản ứng & Tính nồng độ chất tan mới tạo thành', formula: 'm_dd sau = m_trước - m_kết tủa - m_khí bay hơi', context: 'Tính nồng độ sau phản ứng' },
              { name: 'Bài toán Hấp thụ khí HCl/NH₃/SO₂/CO₂ vào nước tạo dung dịch axit/bazơ', formula: 'Xác định đúng chất tan thực sự sau khi hòa tan', context: 'Thực hành pha chế' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '3. Hóa học Vô cơ Chuyên sâu: Oxit, Axit, Bazơ, Muối & Kim loại C2',
        subtitle: 'Thứ tự phản ứng, CO₂/SO₂ + Kiềm, Nhiệt nhôm & Lưỡng tính Al/Zn',
        description: 'Xử lý triệt để đồ thị kết tủa Al(OH)₃, CaCO₃, thứ tự dãy hoạt động kim loại và nhiệt nhôm.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Hóa C2 · Vô cơ',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'CO₂ / SO₂ tác dụng Dung dịch Kiềm (NaOH, KOH, Ca(OH)₂, Ba(OH)₂) & Đồ thị', formula: 'Lập tỉ lệ T = n_OH⁻ / n_CO2; xét 2 trường hợp kết tủa', context: 'Đồ thị CO₂ + kiềm' },
              { name: 'Kim loại / Oxit / Hiđroxit Lưỡng tính (Al, Zn, Al₂O₃, Al(OH)₃) & Đồ thị OH⁻/H⁺', formula: 'Al(OH)₃ + OH⁻ → AlO₂⁻ + 2H₂O; xét lượng kết tủa cực đại/hòa tan', context: 'Bài toán đồ thị lượng kết tủa' },
              { name: 'Kim loại tác dụng Dung dịch Muối theo Thứ tự Dãy hoạt động Hóa học', formula: 'KL mạnh nhất phản ứng trước; muối yếu nhất hết trước', context: 'Xác định thành phần rắn/dd sau pư' },
              { name: 'Phản ứng Nhiệt nhôm (Al + Fe₂O₃/Fe₃O₄) & Chia phần tác dụng Axit/Kiềm', formula: 'Bảo toàn khối lượng + So sánh H₂ thoát ra ở NaOH và HCl', context: 'Hiệu suất nhiệt nhôm dư' },
              { name: 'Hỗn hợp Muối Cacbonat (CO₃²⁻, HCO₃⁻) tác dụng Axit theo hai hướng rót', formula: 'Rót từ từ axit vào muối (tạo HCO₃⁻ trước) vs rót muối vào axit', context: 'Thứ tự phản ứng ion H⁺' },
              { name: 'Phi kim (Cl₂, S, P, C, Si) & Luyện kim Gang - Thép - Phân bón hóa học', formula: 'Tính chất Clo, Lưu huỳnh, Photpho, Silic & Chu trình Nitơ', context: 'Vô cơ phi kim nâng cao' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '4. Nhận biết, Tinh chế, Tách chất & Sơ đồ Chuyển hóa Vô cơ C2',
        subtitle: 'Suy luận chất A, B, C, D & Thực nghiệm phòng thí nghiệm',
        description: 'Giải chuỗi sơ đồ chữ cái vô cơ phức hợp, nhận biết không dùng thêm thuốc thử và điều chế khí.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Hóa C2 · Nhận biết',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Nhận biết Dung dịch Vô cơ dùng 1 thuốc thử duy nhất hoặc Không dùng thêm thuốc thử', formula: 'Kẻ bảng trộn đôi từng cặp chất đếm số kết tủa / khí', context: 'Câu tự luận nhận biết' },
              { name: 'Tách riêng từng chất nguyên chất khỏi Hỗn hợp Rắn / Lỏng / Khí', formula: 'Giữ nguyên bản chất & khối lượng ban đầu của từng chất', context: 'Tinh chế hóa chất' },
              { name: 'Giải mã Sơ đồ chuỗi biến hóa chữ cái X₁ → X₂ → X₃ và Vòng tròn phản ứng', formula: 'Căn cứ tỉ lệ khối lượng mol, màu kết tủa & tính chất đặc trưng', context: 'Biện luận công thức vô cơ' },
              { name: 'Điều chế khí (O₂, H₂, Cl₂, CO₂, SO₂, NH₃) trong phòng thí nghiệm & Làm khô khí', formula: 'Chọn chất làm khô (H₂SO₄ đặc, CaO, P₂O₅) không phản ứng với khí', context: 'Thực hành thí nghiệm HSG' },
              { name: 'Hiện tượng hóa học mô tả & Giải thích bản chất thí nghiệm thực tiễn', formula: 'Nêu hiện tượng (sủi bọt, kết tủa màu, đổi màu dd) + PT minh họa', context: 'Câu hỏi hiện tượng thực nghiệm' },
              { name: 'Biện luận Tìm Công thức Hóa học dựa vào Hóa trị & Phần trăm khối lượng', formula: 'Lập bảng biện luận theo hóa trị kim loại n = 1, 2, 3', context: 'Tìm tên nguyên tố chưa biết' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '5. Hóa học Hữu cơ Chuyên sâu THCS (Hiđrocacbon & Dẫn xuất)',
        subtitle: 'Ankan, Anken, Ankin, Benzen, Rượu Etylic, Axit Axetic, Este & Polime',
        description: 'Đốt cháy hữu cơ, phản ứng thế - cộng - trùng hợp, este hóa và bài toán hợp chất hữu cơ thi Chuyên.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Hóa C2 · Hữu cơ',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Công thức phân tử, Đồng phân cấu tạo & Độ bất bão hòa k (π + v)', formula: 'k = (2C + 2 - H + N)/2; xác định liên kết đôi/ba/vòng', context: 'Cấu tạo phân tử hữu cơ' },
              { name: 'Ankan (CH₄), Anken (C₂H₄), Ankin (C₂H₂) & Phản ứng Đốt cháy - Cộng Br₂', formula: 'n_CO2 vs n_H2O; n_H2O - n_CO2 = n_ankan', context: 'Phản ứng Hiđrocacbon' },
              { name: 'Ankin tác dụng AgNO₃/NH₃ & Tách hỗn hợp Khí Hiđrocacbon qua Br₂/AgNO₃', formula: 'Thế ion Ag⁺ vào nguyên tử H linh động ở nối ba đầu mạch', context: 'Bài toán hỗn hợp khí hữu cơ' },
              { name: 'Ancol Etylic (C₂H₅OH) & Axit Axetic (CH₃COOH): Độ rượu, Na, NaOH & CaCO₃', formula: 'Độ rượu = (V_rượu nguyên chất / V_dd) × 100°', context: 'Dẫn xuất chứa Oxi' },
              { name: 'Phản ứng Este hóa, Thủy phân Este trong NaOH (Xà phòng hóa Chất béo) & Hiệu suất', formula: 'RCOOR\' + NaOH → RCOONa + R\'OH', context: 'Este và Chất béo THCS' },
              { name: 'Glucozơ, Saccarozơ, Tinh bột, Xenlulozơ, Protein & Polime (PE, PVC, Cao su)', formula: 'Phản ứng tráng gương AgNO₃/NH₃ (1 Glu → 2 Ag) & thủy phân lên men', context: 'Hóa hữu cơ tổng hợp C2' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
    ],
  },
  {
    id: 'chuyen-c2-sinh',
    code: 'Chuyên Sinh C2',
    title: 'Sinh học chuyên Cấp 2 (THCS)',
    subtitle: 'Tế bào, Sinh học Phân tử, Di truyền Menđen-Morgan, Đột biến & Phả hệ THCS',
    description: 'Nguyên phân, giảm phân, cơ chế ADN/ARN/Protein, quy luật Menđen, Morgan, Phả hệ và Sinh thái học.',
    highlights: ['Nguyên phân - Giảm phân', 'ADN - ARN - Protein & Đột biến', 'Menđen, Morgan & Phả hệ'],
    subjects: [
      {
        title: '1. Tế bào học, Chu kỳ Tế bào, Nguyên phân & Giảm phân C2',
        subtitle: 'Cấu tạo tế bào & Bài tập đếm NST, Cromatit, Nguyên liệu phân bào',
        description: 'Thành thạo công thức tính số tế bào con, NST môi trường cung cấp và thoi vô sắc hình thành/phá hủy.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Sinh C2 · Phân bào',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Cấu trúc Tế bào Nhân sơ vs Nhân thực & Chức năng các Bào quan', formula: 'Màng sinh chất, Ti thể, Lục lạp, Ribôxôm, Lưới nội chất', context: 'Tế bào học nền tảng' },
              { name: 'Chu kỳ Tế bào & Diễn biến các kỳ của Nguyên phân (Kỳ đầu - giữa - sau - cuối)', formula: 'Số TB con = a·2^k; NST đơn kép, Cromatit & Tâm động từng kỳ', context: 'Bài tập nguyên phân' },
              { name: 'Giảm phân I, Giảm phân II, Phát sinh Giao tử Đực - Cái & Thụ tinh', formula: '1 TB sinh tinh → 4 tinh trùng; 1 TB sinh trứng → 1 trứng + 3 thể cực', context: 'Bài tập giảm phân' },
              { name: 'Tính Số NST, Số Cromatit & Nguyên liệu môi trường qua Nguyên phân + Giảm phân', formula: '∑ NST mt = a·2n·(2^k - 1); số thoi vô sắc = a·(2^k - 1)', context: 'Công thức giải nhanh phân bào' },
              { name: 'Số loại Giao tử khi có và không có Trao đổi chéo tại k cặp NST', formula: '2^n (độc lập) vs 2^{n+k} (trao đổi chéo 1 điểm tại k cặp)', context: 'Biến dị tổ hợp' },
              { name: 'Hiệu suất Thụ tinh & Xác định bộ NST 2n qua tổng số NST các tế bào qua các đợt phân chia', formula: 'Hệ phương trình giữa 2n và số lần nguyên phân k', context: 'Đề thi Chuyên Sinh vào 10' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '2. Cơ sở Vật chất Di truyền: ADN, ARN, Protein & Đột biến Gen C2',
        subtitle: 'Nhân đôi ADN, Phiên mã, Dịch mã & Bài tập định lượng phân tử',
        description: 'Giải mọi bài tập chiều dài L, khối lượng M, nuclêôtit, liên kết H và đột biến điểm.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Sinh C2 · Phân tử',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Cấu trúc hóa học ADN (Xoắn kép Watson-Crick) & Nguyên tắc bổ sung (NTBS)', formula: 'N = 2(A+G); L = (N/2)·3,4 Å; H = 2A + 3G', context: 'Tính toán cấu trúc ADN' },
              { name: 'Cơ chế Tự nhân đôi ADN (Tái bản) & Bài tập nguyên liệu môi trường cung cấp', formula: 'A_mt = A·(2^k - 1); giữ lại 2 mạch cũ bán bảo toàn', context: 'Nhân đôi ADN qua k lần' },
              { name: 'Cấu trúc mARN, tARN, rARN & Cơ chế Phiên mã (Tổng hợp ARN)', formula: 'rN = N/2; xác định mạch khuôn của gen từ tỉ lệ A, U, G, X', context: 'Phiên mã & Tỉ lệ mạch gốc' },
              { name: 'Cơ chế Dịch mã, Mã di truyền & Số axit amin trong chuỗi Polipeptit', formula: 'Số aa chuỗi hoàn chỉnh = rN/3 - 2; Polyxôm cùng dịch mã', context: 'Tổng hợp Protein' },
              { name: 'Đột biến Gen (Mất, Thêm, Thay thế cặp Nu) & Hậu quả trên chuỗi Polipeptit', formula: 'ΔH = ±1, ±2, ±3; đột biến dịch khung vs đột biến đồng nghĩa', context: 'Bài tập đột biến điểm' },
              { name: 'Mối quan hệ Gen (ADN) → mARN → Protein → Tính trạng & Điều hòa biểu hiện gen', formula: 'Sơ đồ trung tâm sinh học phân tử THCS', context: 'Lý thuyết tổng hợp' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '3. Quy luật Di truyền Menđen, Morgan & Di truyền Liên kết Giới tính C2',
        subtitle: 'Phân li, Phân li độc lập, Trội không hoàn toàn, Liên kết gen & Hoán vị',
        description: 'Biện luận kiểu gen P từ tỉ lệ phân li kiểu hình đời con và phép lai phân tích.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Sinh C2 · Quy luật',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Quy luật Phân li (1 cặp tính trạng) & Phép lai Phân tích kiểm tra thuần chủng', formula: 'F1 đồng tính; F2 3:1 (hoặc 1:2:1 nếu trội không hoàn toàn)', context: 'Di truyền 1 cặp tính trạng' },
              { name: 'Quy luật Phân li độc lập (2+ cặp tính trạng) & Biến dạng tỉ lệ 9:3:3:1', formula: 'Tách riêng từng cặp tính trạng rồi nhân tỉ lệ', context: 'Di truyền nhiều cặp tính trạng' },
              { name: 'Gen đa hiệu, Tương tác gen sơ cấp & Biện luận ngược tìm kiểu gen P', formula: 'Tìm mẫu số chung tỉ lệ tổ hợp giao tử = số G_đực × số G_cái', context: 'Phương pháp giải nhanh lai nghịch' },
              { name: 'Di truyền Liên kết hoàn toàn & Hoán vị gen (Morgan) với tần số f ≤ 50%', formula: 'Giao tử liên kết = (1-f)/2; hoán vị = f/2', context: 'Bài tập Morgan cơ bản' },
              { name: 'Di truyền Giới tính (XX-XY, XX-XO) & Gen nằm trên NST X không có alen trên Y', formula: 'Di truyền chéo (Bố → Con gái → Cháu trai)', context: 'Tính trạng liên kết giới tính' },
              { name: 'Ứng dụng Di truyền trong Chọn giống, Ưu thế lai & Công nghệ tế bào/gen', formula: 'Tỷ lệ dị hợp giảm dần qua tự thụ phấn', context: 'Di truyền ứng dụng THCS' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '4. Đột biến NST, Thường biến & Phân tích Sơ đồ Phả hệ Người C2',
        subtitle: 'Thể dị bội, Đa bội & Tính xác suất di truyền trên Phả hệ',
        description: 'Nhận diện quy luật gen trội/lặn, trên thường hay X và tính xác suất sinh con mang bệnh.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Sinh C2 · Phả hệ & ĐB',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Đột biến Cấu trúc NST (Mất, Lặp, Đảo, Chuyển đoạn) & Hậu quả', formula: 'Mất đoạn NST 21, chuyển đoạn ứng dụng diệt côn trùng', context: 'Biến dị cấu trúc NST' },
              { name: 'Đột biến Số lượng NST: Thể Dị bội (2n+1, 2n-1) & Hội chứng Down, Turner, Klinefelter', formula: 'Rối loạn phân li NST ở GP I hoặc GP II tạo giao tử n+1, n-1', context: 'Cơ chế tạo thể lệch bội' },
              { name: 'Đột biến Đa bội (3n, 4n, 6n) & Lai tứ bội tạo quả không hạt', formula: '2n × 4n → 3n; tỉ lệ giao tử (1AA:4Aa:1aa) ở thể tứ bội AAaa', context: 'Bài tập thể đa bội' },
              { name: 'Thường biến, Mức phản ứng của Kiểu gen & Di truyền Y học tư vấn', formula: 'Bố mẹ truyền kiểu gen chứ không truyền tính trạng có sẵn', context: 'Thường biến vs Đột biến' },
              { name: 'Phân tích Sơ đồ Phả hệ: Xác định Gen Trội/Lặn & Thường/Giới tính X', formula: 'Bố mẹ bình thường sinh con bệnh ⇒ Bệnh do gen lặn', context: 'Phương pháp đọc phả hệ' },
              { name: 'Tính Xác suất Sinh con Bình thường / Mang bệnh / Đồng hợp từ Phả hệ', formula: 'Quy tắc nhân xác suất kiểu gen bố mẹ dị hợp Aa (2/3)', context: 'Câu hỏi phả hệ khó vào 10' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
      {
        title: '5. Sinh lý Cơ thể, Tiến hóa & Sinh thái học Chuyên Sinh C2',
        subtitle: 'Sinh lý Người - Thực vật - Động vật & Quần thể - Hệ sinh thái',
        description: 'Giải thích cơ chế tuần hoàn, hô hấp, thần kinh, quang hợp, chọn lọc tự nhiên và lưới thức ăn.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Sinh C2 · Sinh thái',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Sinh lý Máu, Hệ Tuần hoàn, Nhóm máu ABO, Miễn dịch & Vắc-xin', formula: 'Kháng nguyên A/B trên hồng cầu; huyết áp, chu kỳ tim', context: 'Sinh học cơ thể người' },
              { name: 'Hệ Tiêu hóa, Hô hấp, Bài tiết Thận (Lọc cầu thận) & Cân bằng Nội môi', formula: 'Quá trình lọc máu, tái hấp thu và bài tiết tiếp', context: 'Sinh lý trao đổi chất' },
              { name: 'Hệ Thần kinh, Phản xạ có điều kiện, Nội tiết (Insulin/Glucagon) & Giác quan', formula: 'Điều hòa ngược âm tính đường huyết & thân nhiệt', context: 'Cơ chế điều hòa cơ thể' },
              { name: 'Sinh lý Thực vật: Trao đổi nước, Quang hợp, Hô hấp & Hoocmon thực vật', formula: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂; điểm bù ánh sáng', context: 'Sinh học thực vật THCS' },
              { name: 'Quần thể, Quần xã sinh vật, Chuỗi – Lưới thức ăn & Tháp sinh thái', formula: 'Hiệu suất sinh thái ~10% qua mỗi bậc dinh dưỡng', context: 'Sinh thái học định lượng' },
              { name: 'Tiến hóa (Lamarck, Darwin, Hiện đại), Biện pháp bảo vệ Đa dạng Sinh học', formula: 'Biến dị cá thể + Chọn lọc tự nhiên + Phân li tính trạng', context: 'Tiến hóa & Môi trường' },
            ],
            pedagogicalTracks: C2_TRACKS_STEM,
          },
        ]),
      },
    ],
  },
  {
    id: 'chuyen-c2-su',
    code: 'Chuyên Sử C2',
    title: 'Lịch sử chuyên Cấp 2 (THCS)',
    subtitle: 'Bồi dưỡng HSG Lịch sử Tỉnh & Thi vào lớp 10 Chuyên Sử',
    description: 'Tách riêng toàn bộ Lịch sử Thế giới và Lịch sử Việt Nam từ Cổ đại đến Hiện đại cho học sinh Chuyên Sử THCS.',
    highlights: ['Sử Thế giới Cổ - Cận - Hiện đại', 'Sử Việt Nam dựng nước & phong kiến', 'Cách mạng Việt Nam 1858–Hiện đại'],
    subjects: [
      {
        title: '1. Lịch sử Thế giới Cổ – Trung – Cận đại (Đến 1917)',
        subtitle: 'Văn minh cổ đại, Phong kiến & Các cuộc Cách mạng Tư sản',
        description: 'Hệ thống hóa các nền văn minh, phát kiến địa lý, cách mạng công nghiệp và phong trào công nhân.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Sử C2 · TG Cổ-Cận',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Các quốc gia Cổ đại Phương Đông & Phương Tây (Hy Lạp - La Mã)', formula: 'Kinh tế sông lớn chuyên chế vs Kinh tế thương nghiệp dân chủ', context: 'So sánh Cổ đại Đông-Tây' },
              { name: 'Xã hội Phong kiến Châu Âu, Trung Quốc & Đông Nam Á cổ-trung đại', formula: 'Thành thị trung đại, văn hóa Phục hưng & các triều đại Á Đông', context: 'Phong kiến thế giới' },
              { name: 'Các cuộc Phát kiến Địa lý (Thế kỷ XV–XVI) & Sự hình thành CNTB', formula: 'Columbus, Magellan; tích lũy tư bản nguyên thủy', context: 'Bước ngoặt chuyển giao thời đại' },
              { name: 'Cách mạng Tư sản Hà Lan, Anh, Chiến tranh giành Độc lập Bắc Mỹ & Pháp 1789', formula: 'Tính chất triệt để vs không triệt để; Tuyên ngôn Nhân quyền', context: 'So sánh Cách mạng Tư sản' },
              { name: 'Cách mạng Công nghiệp lần I-II & Phong trào Công nhân Quốc tế', formula: 'Máy hơi nước, điện khí; Tuyên ngôn ĐCS 1848 & Công xã Paris 1871', context: 'Biến đổi kinh tế-xã hội thế kỷ XIX' },
              { name: 'Các nước Á, Phi, Mỹ Latinh thế kỷ XIX–XX & Phong trào Duy tân Minh Trị', formula: 'Tại sao Nhật Bản thoát thuộc địa còn Trung Quốc/Ấn Độ bị xâm lược', context: 'Lịch sử Châu Á cận đại' },
              { name: 'Chiến tranh Thế giới Thứ nhất (1914–1918) & Cách mạng Tháng Mười Nga 1917', formula: 'Mâu thuẫn đế quốc phân chia thuộc địa → Cục diện mới 1917', context: 'Bước ngoặt lịch sử hiện đại' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '2. Lịch sử Thế giới Hiện đại (1917–Nay)',
        subtitle: 'Giữa 2 cuộc Thế chiến, Thế chiến II, Chiến tranh Lạnh & Toàn cầu hóa',
        description: 'Phân tích trật tự Versailles-Washington, Ianta, Chiến tranh Lạnh và các trung tâm kinh tế thế giới.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Sử C2 · TG Hiện đại',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Nước Nga Xô viết, Liên Xô xây dựng CNXH & Chính sách Kinh tế mới (NEP)', formula: 'Lênin thực hiện NEP 1921 chuyển đổi cơ cấu kinh tế', context: 'Liên Xô 1917–1941' },
              { name: 'Cuộc Khủng hoảng Kinh tế 1929–1933, Chính sách Mới Mỹ & Chủ nghĩa Phát xít', formula: 'Lối thoát cải cách dân chủ (Mỹ) vs Phát xít hóa (Đức-Ý-Nhật)', context: 'So sánh đường lối thoát khủng hoảng' },
              { name: 'Chiến tranh Thế giới Thứ hai (1939–1945) & Vai trò Đồng minh chống Phát xít', formula: 'Bước ngoặt Stalingrad, mở mặt trận thứ hai & sự ra đời Liên Hợp Quốc', context: 'Thế chiến II & Hệ quả' },
              { name: 'Trật tự Hai cực Ianta & Chiến tranh Lạnh (1947–1991)', formula: 'Đối đầu Đông-Tây (NATO vs Vác-sa-va) & sụp đổ trật tự hai cực', context: 'Quan hệ quốc tế sau 1945' },
              { name: 'Phong trào Giải phóng Dân tộc ở Á, Phi, Mỹ Latinh & Sự hình thành ASEAN', formula: 'Thắng lợi Đông Nam Á, Châu Phi 1960 & Khu vực tự do AFTA', context: 'Lịch sử khu vực và thế giới' },
              { name: 'Ba trung tâm Kinh tế - Tài chính (Mỹ, Tây Âu/EU, Nhật Bản) sau 1945', formula: 'Nguyên nhân thần kỳ kinh tế Nhật Bản & Liên kết khu vực EU', context: 'Kinh tế - Chính trị hiện đại' },
              { name: 'Cách mạng Khoa học – Kỹ thuật hiện đại & Xu thế Toàn cầu hóa', formula: 'Thời cơ và thách thức đối với các nước đang phát triển', context: 'Thế giới đầu thế kỷ XXI' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '3. Lịch sử Việt Nam từ Nguồn cội đến năm 1945',
        subtitle: 'Văn Lang - Âu Lạc, Phong kiến Độc lập, Kháng chiến chống Pháp & Cách mạng Tháng 8',
        description: 'Các cuộc kháng chiến chống ngoại xâm thời phong kiến, phong trào yêu nước đầu TK XX và 1930–1945.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Sử C2 · VN đến 1945',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Văn Lang – Âu Lạc, Thời kỳ Bắc thuộc & Khởi nghĩa Hai Bà Trưng đến Ngô Quyền', formula: 'Đấu tranh bảo tồn bản sắc văn hóa & chiến thắng Bạch Đằng 938', context: 'Kỷ nguyên độc lập tự chủ' },
              { name: 'Các Triều đại Lý – Trần – Hồ – Lê Sơ & Ba lần chống Mông – Nguyên', formula: 'Chiến thuật "lấy đoản binh chế trường trận", Vườn không nhà trống', context: 'Nghệ thuật quân sự Đại Việt' },
              { name: 'Lam Sơn (Lê Lợi - Nguyễn Trãi) & Phong trào Tây Sơn (Nguyễn Huệ - Quang Trung)', formula: 'Rạch Gầm-Xoài Mút 1785 & Ngọc Hồi-Đống Đa 1789; thống nhất đất nước', context: 'Đỉnh cao chiến tranh giải phóng' },
              { name: 'Kháng chiến chống Pháp (1858–1884) & Phong trào Cần Vương, Khởi nghĩa Yên Thế', formula: 'Nguyên nhân mất nước & So sánh Cần Vương vs Yên Thế', context: 'Việt Nam nửa cuối TK XIX' },
              { name: 'Khuynh hướng Cứu nước đầu TK XX (Phan Bội Châu, Phan Châu Trinh) & Khai thác thuộc địa', formula: 'So sánh Bạo động Đông Du vs Cải cách Duy tân; chuyển biến giai cấp mới', context: 'Khủng hoảng đường lối cứu nước' },
              { name: 'Hoạt động của Nguyễn Ái Quốc (1911–1930) & Đảng Cộng sản Việt Nam ra đời 1930', formula: 'Tìm thấy con đường CMVS, chuẩn bị tư tưởng-chính trị-tổ chức & Cương lĩnh đầu tiên', context: 'Bước ngoặt vĩ đại 1930' },
              { name: 'Cao trào 1930–1931, Dân chủ 1936–1939, Giải phóng dân tộc 1939–1945 & CMT8', formula: 'Chuyển hướng chỉ đạo chiến lược TW 6-8 → Thời cơ Tổng khởi nghĩa 8/1945', context: 'Cách mạng Tháng Tám 1945' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '4. Lịch sử Việt Nam (1945–Nay) & Kỹ năng Làm bài Chuyên Sử C2',
        subtitle: 'Kháng chiến chống Pháp, Chống Mỹ, Đổi mới & Tổng hợp so sánh',
        description: 'Toàn bộ tiến trình 1945–1975, công cuộc Đổi mới 1986 và phương pháp viết bài thi HSG Sử.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Sử C2 · VN 1945-Nay',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Xây dựng & Bảo vệ Chính quyền Non trẻ 1945–1946 ("Ngàn cân treo sợi tóc")', formula: 'Diệt giặc đói-dốt-ngoại xâm; Sách lược Hòa để tiến (Hiệp định Sơ bộ 6/3)', context: 'Năm đầu nước VNDCCH' },
              { name: 'Kháng chiến toàn quốc chống Pháp (1946–1954): Việt Bắc, Biên giới & Điện Biên Phủ', formula: 'Toàn dân, toàn diện, trường kỳ, tự lực cánh sinh; Hiệp định Giơ-ne-vơ', context: 'Kháng chiến chống Pháp' },
              { name: 'Miền Bắc XHCN & Phong trào Đồng khởi (1959–1960) ở Miền Nam', formula: 'Cách mạng XHCN miền Bắc hậu phương ↔ Giải phóng miền Nam tiền tuyến', context: 'Giai đoạn 1954–1960' },
              { name: 'Đánh thắng các Chiến lược Chiến tranh của Mỹ (Đặc biệt, Cục bộ, Việt Nam hóa)', formula: 'Ấp Bắc → Vạn Tường → Mậu Thân 1968 → Điện Biên Phủ trên không 1972', context: 'Kháng chiến chống Mỹ' },
              { name: 'Hiệp định Paris 1973 & Tổng tiến công và nổi dậy Mùa Xuân 1975', formula: 'Tây Nguyên → Huế-Đà Nẵng → Chiến dịch Hồ Chí Minh 30/4/1975', context: 'Đại thắng mùa Xuân 1975' },
              { name: 'Thống nhất Đất nước, Chiến tranh bảo vệ biên giới & Đường lối Đổi mới từ 1986', formula: 'Đại hội VI 1986: Kinh tế thị trường định hướng XHCN & Hội nhập quốc tế', context: 'Việt Nam thời kỳ Đổi mới' },
              { name: 'Kỹ thuật So sánh, Lập bảng tổng kết, Nhận xét Bản chất & Giải thích Nguyên nhân', formula: 'Bối cảnh → Nội dung → Kết quả → Ý nghĩa → Bài học lịch sử', context: 'Phương pháp làm bài thi Chuyên Sử' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '5. Khai thác Tư liệu Lịch sử, Nhân vật & Tổng hợp Đề thi HSG Chuyên Sử C2',
        subtitle: 'Tư liệu gốc, Danh nhân, Di sản văn hóa & Kỹ năng Lập luận So sánh',
        description: 'Phương pháp phân tích đoạn trích sử liệu, đánh giá nhân vật lịch sử và giải đề thi vào 10 Chuyên Sử.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Sử C2 · Tư liệu & HSG',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Phân tích Đoạn trích Sử liệu Gốc, Văn kiện Ngoại giao & Tuyên ngôn', formula: 'Hoàn cảnh ra đời → Từ khóa cốt lõi → Giá trị pháp lý/lịch sử', context: 'Câu hỏi đọc hiểu sử liệu' },
              { name: 'Đánh giá Khách quan Nhân vật Lịch sử (Vua, Danh tướng, Nhà cải cách)', formula: 'Đặt nhân vật vào bối cảnh thời đại; công lao chính & hạn chế lịch sử', context: 'Bình luận nhân vật lịch sử' },
              { name: 'Nghệ thuật Quân sự Việt Nam qua các Trận Quyết chiến Chiến lược', formula: 'Bạch Đằng, Chi Lăng-Xương Giang, Rạch Gầm-Xoài Mút, Điện Biên Phủ', context: 'Chuyên đề xuyên suốt LS dân tộc' },
              { name: 'Lịch sử Ngoại giao Việt Nam: Cứng rắn Nguyên tắc, Linh hoạt Sách lược', formula: 'Từ Nguyễn Trãi, Quang Trung đến Hiệp định Sơ bộ 1946 & Paris 1973', context: 'Chủ đề đối ngoại thi Chuyên' },
              { name: 'Di sản Văn hóa Thế giới tại Việt Nam & Lịch sử Địa phương Thực tiễn', formula: 'Giá trị nổi bật toàn cầu và trách nhiệm bảo tồn của thế hệ trẻ', context: 'Mở rộng thực tiễn GDPT 2018' },
              { name: 'Kỹ thuật Giải đề Chuyên Sử Vào 10: Dựng Dàn ý nhanh & Phản biện Sâu sắc', formula: 'Tránh kể lể sự kiện rời rạc; chốt luận điểm nguyên nhân - ý nghĩa', context: 'Chiến thuật đạt điểm tối đa' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
    ],
  },
  {
    id: 'chuyen-c2-dia',
    code: 'Chuyên Địa C2',
    title: 'Địa lí chuyên Cấp 2 (THCS)',
    subtitle: 'Bồi dưỡng HSG Địa lí Tỉnh & Thi vào lớp 10 Chuyên Địa',
    description: 'Tách riêng đầy đủ Địa lí Tự nhiên Đại cương, Tự nhiên Việt Nam, Kinh tế - Xã hội, 7 Vùng kinh tế và Kỹ năng Biểu đồ - Atlat.',
    highlights: ['Địa lí Tự nhiên & Khí hậu', 'Kinh tế & 7 Vùng Việt Nam', 'Atlat, Biểu đồ & Số liệu'],
    subjects: [
      {
        title: '1. Địa lí Tự nhiên Đại cương & Bản đồ học THCS',
        subtitle: 'Trái Đất, Khí quyển, Thủy quyển, Thổ nhưỡng - Sinh quyển & Hệ tọa độ',
        description: 'Giải thích quy luật chuyển động Trái Đất, vành đai khí áp, múi giờ và phân bố khí hậu.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Địa C2 · Đại cương',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Hệ quả chuyển động Tự quay và Quay quanh Mặt Trời của Trái Đất', formula: 'Giờ địa phương/múi giờ; Mùa, Ngày đêm dài ngắn theo vĩ độ 23°27\'', context: 'Bài tập tính giờ và góc nhập xạ' },
              { name: 'Nội lực, Ngoại lực, Địa hình bề mặt & Kiến tạo mảng Trái Đất', formula: 'Động đất, núi lửa và các dạng địa hình bồi tụ - xâm thực', context: 'Thạch quyển THCS' },
              { name: 'Khí quyển, Đai khí áp, Gió thường xuyên (Tín phong, Tây ôn đới) & Mưa', formula: 'Quy luật phân bố lượng mưa theo vĩ độ, địa hình, dòng biển', context: 'Khí hậu học cơ bản' },
              { name: 'Thủy quyển: Sông ngòi, Thủy chế, Hải lưu & Thủy triều (Triều cường - Kém)', formula: 'Tổng lượng dòng chảy, lũ và ảnh hưởng dòng biển nóng/lạnh', context: 'Thủy văn & Hải dương' },
              { name: 'Đới thiên nhiên Trái Đất, Đất – Sinh vật & Quy luật Địa đới – Phi địa đới', formula: 'Thay đổi theo vĩ độ và theo đai cao / kinh độ', context: 'Tổng hợp tự nhiên đại cương' },
              { name: 'Hệ thống Châu lục, Kinh tế Thế giới & Toàn cầu hóa khu vực', formula: 'Phân hóa nước phát triển - đang phát triển & liên kết kinh tế', context: 'Địa lí thế giới THCS' },
              { name: 'Phương pháp biểu hiện Bản đồ, Tỉ lệ bản đồ & Tính khoảng cách thực địa', formula: 'Ký hiệu điểm, đường, diện tích, phương pháp đường chuyển động', context: 'Bản đồ học THCS' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '2. Địa lí Tự nhiên Việt Nam & Bảo vệ Môi trường',
        subtitle: 'Vị trí địa lí, Địa hình, Khí hậu Gió mùa, Sông ngòi, Đất - Sinh vật & Biển đảo',
        description: 'Giải thích sâu sắc tính chất nhiệt đới ẩm gió mùa và sự phân hóa thiên nhiên Bắc-Nam, Đông-Tây.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Địa C2 · Tự nhiên VN',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Vị trí Địa lí, Phạm vi Lãnh thổ, Hệ tọa độ Cực điểm & Ý nghĩa chiến lược', formula: 'Đất liền + Vùng biển 5 bộ phận (Nội thủy → Đặc quyền kinh tế)', context: 'Vị trí và chủ quyền Việt Nam' },
              { name: 'Đặc điểm Địa hình Việt Nam: Đồi núi già trẻ lại, Hướng nghiêng & 4 Vùng núi', formula: 'Hướng Tây Bắc–Đông Nam & Vòng cung; Đồng bằng châu thổ & ven biển', context: 'Địa hình Việt Nam' },
              { name: 'Khí hậu Nhiệt đới Ẩm Gió mùa: Gió mùa Đông Bắc, Tây Nam & Hiệu ứng Phơn', formula: 'Biên độ nhiệt Bắc-Nam; Mùa mưa lệch pha Đông Trường Sơn/Tây Nguyên', context: 'Chuyên đề sâu nhất Địa C2' },
              { name: 'Sông ngòi Việt Nam: Mạng lưới, Mùa lũ chậm dần Bắc-Nam & Giá trị Thủy điện', formula: 'Lũ quét miền núi ↔ Triều cường - xâm nhập mặn đồng bằng', context: 'Thủy văn Việt Nam' },
              { name: 'Thổ nhưỡng (Feralit, Phù sa), Rừng nhiệt đới & Bảo tồn Đa dạng Sinh học', formula: '3 đai cao tự nhiên & Giải pháp chống xói mòn, hoang mạc hóa', context: 'Đất - Sinh vật Việt Nam' },
              { name: 'Phân hóa Thiên nhiên Bắc – Nam (dãy Bạch Mã), Đông – Tây & 3 Miền Tự nhiên', formula: 'So sánh Miền Bắc-ĐB Bắc Bộ, Tây Bắc-Bắc Trung Bộ, Nam Trung Bộ-Nam Bộ', context: 'Tổng hợp tự nhiên theo miền' },
              { name: 'Tài nguyên Khoáng sản, Biển Đông & Biến đổi Khí hậu - Nước biển dâng', formula: 'Quần đảo Hoàng Sa, Trường Sa & phát triển kinh tế biển bền vững', context: 'Biển đảo & BĐKH' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '3. Địa lí Dân cư, Ngành Kinh tế & 7 Vùng Kinh tế Việt Nam',
        subtitle: 'Dân số - Lao động, Nông-Lâm-Ngư, Công nghiệp, Dịch vụ & Vùng kinh tế',
        description: 'Phân tích thế mạnh, hạn chế và phương hướng chuyển dịch cơ cấu kinh tế từng vùng nước ta.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Địa C2 · Kinh tế VN',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Dân cư, Cơ cấu Dân số Vàng, Phân bố Dân cư & Đô thị hóa Việt Nam', formula: 'Mật độ dân số = Dân số / Diện tích; Tỉ suất gia tăng tự nhiên', context: 'Địa lí dân cư lao động' },
              { name: 'Nông – Lâm – Thủy sản: Chuyển dịch Vùng chuyên canh & Nông nghiệp xanh', formula: 'Tài nguyên đất-nước-khí hậu ảnh hưởng cơ cấu cây công nghiệp/lúa', context: 'Kinh tế nông nghiệp' },
              { name: 'Công nghiệp Trọng điểm: Năng lượng tái tạo, Chế biến-Chế tạo & KCN', formula: 'Chuyển dịch cơ cấu theo ngành và theo lãnh thổ', context: 'Địa lí công nghiệp' },
              { name: 'Dịch vụ: Giao thông Vận tải, Bưu chính Viễn thông, Thương mại & Du lịch', formula: 'Vai trò trục Bắc-Nam (QL1A, Đường sắt, Cao tốc) & cảng biển', context: 'Địa lí dịch vụ' },
              { name: 'Trung du Miền núi Bắc Bộ, Đồng bằng Sông Hồng & Vùng Thủ đô', formula: 'Thế mạnh thủy điện-khoáng sản vs Thâm canh lúa-công nghiệp kỹ thuật cao', context: 'Vùng kinh tế phía Bắc' },
              { name: 'Bắc Trung Bộ, Duyên hải Nam Trung Bộ & Tây Nguyên', formula: 'Kinh tế biển cảng nước sâu, liên kết hành lang Đông-Tây & cây công nghiệp lâu năm', context: 'Vùng Miền Trung - Tây Nguyên' },
              { name: 'Đông Nam Bộ, Đồng bằng Sông Cửu Long & 4 Vùng Kinh tế Trọng điểm', formula: 'Đầu tàu công nghiệp dịch vụ vs Vựa lúa - trái cây - thủy sản lớn nhất', context: 'Vùng kinh tế phía Nam' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '4. Kỹ năng Thực hành: Biểu đồ, Bảng số liệu & Atlat Địa lí Việt Nam',
        subtitle: 'Xử lý công thức Địa lí, Nhận dạng Biểu đồ & Khai thác Atlat',
        description: 'Làm chủ quy tắc chọn biểu đồ chuẩn 100%, tính chỉ số địa lí và đọc số liệu từ trang Atlat.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Địa C2 · Kỹ năng',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Quy tắc Nhận dạng và Vẽ 5 dạng Biểu đồ (Tròn, Miền, Cột, Đường, Kết hợp)', formula: 'Cơ cấu ít năm → Tròn; cơ cấu ≥ 4 năm → Miền; tốc độ % → Đường', context: 'Tránh mất điểm vẽ sai biểu đồ' },
              { name: 'Công thức Tính toán Địa lí (Mật độ, Tỉ trọng %, Năng suất, Thu nhập BQ)', formula: 'Tốc độ tăng trưởng = (Năm sau / Năm gốc) × 100%; Cán cân XNK = XK - NK', context: 'Xử lý bảng số liệu' },
              { name: 'Kỹ thuật Nhận xét Bảng số liệu & Giải thích Nguyên nhân Biến động', formula: 'Tổng quát xu hướng → Số liệu cực đại/tiểu → So sánh tốc độ → Nguyên nhân', context: 'Viết nhận xét chuẩn biểu điểm' },
              { name: 'Khai thác Atlat Tự nhiên: Hình thể, Khí hậu, Sông ngòi & Địa chất khoáng sản', formula: 'Đọc bảng chú giải, lát cắt địa hình & hướng gió bão', context: 'Kỹ năng Atlat trang 4–14' },
              { name: 'Khai thác Atlat Dân cư & Các ngành Kinh tế (Nông, Công, Dịch vụ)', formula: 'Đọc quy mô GDP tỉnh, biểu đồ tròn ngành & trung tâm công nghiệp', context: 'Kỹ năng Atlat trang 15–25' },
              { name: 'Khai thác Atlat Các vùng Kinh tế & Tổng hợp Liên trang Atlat', formula: 'Kết hợp trang Tự nhiên + Dân cư + Kinh tế để chứng minh thế mạnh vùng', context: 'Kỹ năng Atlat trang 26–30' },
              { name: 'Phân tích Bản đồ Địa hình / Ảnh vệ tinh & Địa lí Địa phương thực tiễn', formula: 'Đọc đường đồng mức, độ dốc, hướng chảy và quy hoạch đô thị địa phương', context: 'Mở rộng thực tiễn thi Chuyên' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
      {
        title: '5. Địa lí Môi trường, Phát triển Bền vững & Tổng hợp Đề thi HSG Địa C2',
        subtitle: 'Biến đổi khí hậu, Kinh tế Xanh, Đô thị hóa & Giải thích Hiện tượng Địa lí',
        description: 'Giải quyết các câu hỏi mở về môi trường, phòng chống thiên tai, kinh tế biển và đề thi Chuyên Địa.',
        topics: expandCurriculumMatrix([
          {
            codePrefix: 'Địa C2 · Bền vững & HSG',
            levelLabel: 'Chuyên Cấp 2',
            concepts: [
              { name: 'Thiên tai ở Việt Nam (Bão, Lũ lụt, Hạn hán, Xâm nhập mặn) & Phòng tránh', formula: 'Nguyên nhân địa hình-khí hậu + Giải pháp công trình & phi công trình', context: 'Địa lí ứng dụng Việt Nam' },
              { name: 'Biến đổi Khí hậu Toàn cầu, Kịch bản Nước biển dâng & Thích ứng ĐBSCL', formula: 'Chuyển đổi mô hình sinh kế thuận thiên & bảo vệ rừng ngập mặn', context: 'Chủ đề thời sự thi Chuyên' },
              { name: 'Kinh tế Xanh, Năng lượng Tái tạo & Chuyển dịch Công nghiệp Thân thiện Môi trường', formula: 'Điện gió ngoài khơi, điện mặt trời & khu công nghiệp sinh thái', context: 'Phát triển bền vững' },
              { name: 'Đô thị hóa Bền vững, Giao thông Xanh & Liên kết Vùng Kinh tế Trọng điểm', formula: 'Tác động hai mặt của đô thị hóa tới hạ tầng, việc làm và môi trường', context: 'Kinh tế - Xã hội nâng cao' },
              { name: 'Phát triển Tổng hợp Kinh tế Biển – Đảo & Bảo vệ Chủ quyền Biển Đông', formula: '4 trụ cột kinh tế biển: Hàng hải, Dầu khí, Thủy sản xa bờ, Du lịch biển', context: 'Biển đảo quê hương' },
              { name: 'Hệ thống Câu hỏi Giải thích "Tại sao" & Liên kết Chuỗi Nhân – Quả Địa lí', formula: 'Vị trí → Khí hậu/Địa hình → Sông ngòi/Đất → Cơ cấu cây trồng/Kinh tế', context: 'Chiến thuật làm bài Chuyên Địa' },
            ],
            pedagogicalTracks: C2_TRACKS_HUMANITIES,
          },
        ]),
      },
    ],
  },
];
