import { expandCurriculumMatrix, type GeneratedTopicItem } from './topicExpander';

interface SubjectTopicsSpecLike {
  subjectTitle: string;
  subtitle: string;
  description: string;
  topics: GeneratedTopicItem[];
}

function makeGradeMathConcepts(grade: number) {
  if (grade === 1) {
    return [
      { name: 'Các số từ 0 đến 10 & Đếm xuôi ngược', formula: '0 < 1 < 2 < ... < 10; tách-gộp số', context: 'Số học Lớp 1' },
      { name: 'Tách – Gộp số trong phạm vi 10', formula: 'a = b + c (b, c ≥ 0)', context: 'Nền tảng cộng trừ' },
      { name: 'Phép cộng trong phạm vi 10 & Bảng cộng', formula: 'a + b = b + a; cộng nhẩm', context: 'Tính toán cơ bản' },
      { name: 'Phép trừ trong phạm vi 10 & Quan hệ cộng-trừ', formula: 'a + b = c ⇒ c - a = b', context: 'Tính nhẩm nhanh' },
      { name: 'So sánh số và Dấu >, <, =', formula: 'Nhiều hơn, ít hơn, bằng nhau', context: 'Tư duy so sánh' },
      { name: 'Hình phẳng (Vuông, Tròn, Tam giác, Chữ nhật) & Khối hộp', formula: 'Nhận diện cạnh, góc, mặt phẳng', context: 'Hình học trực quan' },
      { name: 'Vị trí không gian (Trên-dưới, Trái-phải, Trước-sau)', formula: 'Định hướng tọa độ trực quan', context: 'Định hướng không gian' },
      { name: 'Các số từ 11 đến 20 (Chục và Đơn vị)', formula: '10 + a = 1a (1 chục và a đơn vị)', context: 'Cấu tạo số thập phân' },
      { name: 'Cộng trừ không nhớ trong phạm vi 20', formula: '1a + b = 1(a+b); 1a - b = 1(a-b)', context: 'Phép tính phạm vi 20' },
      { name: 'Các số tròn chục & Số có hai chữ số đến 100', formula: 'ab = a×10 + b (1 ≤ a ≤ 9)', context: 'Hệ đếm đến 100' },
      { name: 'Cộng trừ không nhớ trong phạm vi 100 (Đặt tính dọc)', formula: 'Thẳng cột đơn vị và cột chục', context: 'Đặt tính rồi tính' },
      { name: 'Đo độ dài (Xăng-ti-mét cm, Gang tay, Bước chân)', formula: '1 cm trên thước thẳng vạch 0', context: 'Đo lường cơ bản' },
      { name: 'Xem đồng hồ giờ đúng & Ngày trong tuần, Lịch tờ', formula: 'Kim ngắn chỉ giờ, kim dài chỉ số 12', context: 'Quản lý thời gian' },
      { name: 'Bài toán có lời văn (Thêm vào, Bớt đi, Nhiều hơn)', formula: 'Tóm tắt → Phép tính → Đáp số', context: 'Giải toán có lời văn' },
      { name: 'Toán tư duy: Đếm đoạn thẳng, Hình tam giác & Quy luật dãy số', formula: 'Đếm không bỏ sót từ trái sang phải', context: 'Bồi dưỡng tư duy Lớp 1' },
    ];
  }
  if (grade === 2) {
    return [
      { name: 'Ôn tập số đến 100 & Tia số, Số liền trước - liền sau', formula: 'n - 1 < n < n + 1', context: 'Số học Lớp 2' },
      { name: 'Phép cộng qua 10 trong phạm vi 20 (9+, 8+, 7+, 6+)', formula: 'Tách số gộp thành 10 rồi cộng phần dư', context: 'Cộng có nhớ cơ bản' },
      { name: 'Phép trừ qua 10 trong phạm vi 20 (11-, 12-, ..., 18-)', formula: 'Trừ để được 10 rồi trừ tiếp', context: 'Trừ có nhớ cơ bản' },
      { name: 'Cộng trừ có nhớ trong phạm vi 100', formula: 'Đặt tính dọc nhớ 1 sang hàng chục', context: 'Tính toán phạm vi 100' },
      { name: 'Tìm thành phần chưa biết (Số hạng, Số bị trừ, Số trừ)', formula: 'x + a = b ⇒ x = b - a', context: 'Đại số sơ cấp' },
      { name: 'Bài toán Nhiều hơn, Ít hơn một số đơn vị', formula: 'Số lớn = Số bé + phần hơn', context: 'Toán lời văn' },
      { name: 'Bảng nhân 2, 5 và Bảng chia 2, 5', formula: 'a × b = tổng b số hạng a; a × b = c ⇒ c : a = b', context: 'Phép nhân chia đầu tiên' },
      { name: 'Các số đến 1.000 (Trăm, Chục, Đơn vị) & Cộng trừ không nhớ/có nhớ', formula: 'abc = 100a + 10b + c', context: 'Hệ đếm đến 1.000' },
      { name: 'Đường thẳng, Đường cong, Đường gấp khúc & Độ dài', formula: 'L = tổng độ dài các đoạn thẳng', context: 'Hình học Lớp 2' },
      { name: 'Hình tứ giác, Khối trụ, Khối cầu', formula: 'Phân biệt cạnh, mặt cong, mặt phẳng', context: 'Hình khối trực quan' },
      { name: 'Đơn vị đo: Ki-lô-gam (kg), Lít (l), Mét (m), Ki-lô-mét (km)', formula: '1m = 10dm = 100cm; 1km = 1000m', context: 'Đo lường' },
      { name: 'Xem đồng hồ (Giờ hơn, giờ kém 15-30 phút) & Tháng-Ngày', formula: '1 ngày = 24 giờ; 1 giờ = 60 phút', context: 'Thời gian' },
      { name: 'Thu thập kiểm đếm, Biểu đồ tranh & Chắc chắn - Có thể - Không thể', formula: 'Thống kê đếm vạch kiểm', context: 'Thống kê - Xác suất' },
    ];
  }
  if (grade === 3) {
    return [
      { name: 'Bảng nhân và Bảng chia từ 2 đến 9', formula: 'Thành thạo nhân chia nhẩm 3–9', context: 'Nền tảng số học Lớp 3' },
      { name: 'Tìm thành phần chưa biết (Thừa số, Số bị chia, Số chia)', formula: 'a : x = b ⇒ x = a : b', context: 'Giải toán tìm x' },
      { name: 'Phép chia hết và Phép chia có dư', formula: 'a = b × q + r (0 ≤ r < b)', context: 'Số học có dư' },
      { name: 'Một phần mấy (1/2, 1/3, ..., 1/9) của một đại lượng', formula: 'Chia đều thành n phần bằng nhau', context: 'Khái niệm phân số' },
      { name: 'Các số đến 10.000 và 100.000; Chữ số La Mã I–XX', formula: 'I=1, V=5, X=10, quy tắc cộng trừ', context: 'Hệ đếm mở rộng' },
      { name: 'Nhân số có 2–5 chữ số với số có 1 chữ số & Chia cho số có 1 chữ số', formula: 'Đặt tính nhân chia theo hàng', context: 'Tính toán nhiều chữ số' },
      { name: 'Tính giá trị biểu thức số (Có dấu ngoặc & Thứ tự phép tính)', formula: '() trước → ×/: → +/-', context: 'Biểu thức số học' },
      { name: 'Bài toán Gấp lên một số lần / Giảm đi một số lần & Giải bằng hai bước', formula: 'Phân tích sơ đồ hai bước tính', context: 'Toán lời văn' },
      { name: 'Điểm ở giữa, Trung điểm đoạn thẳng, Góc vuông & Hình tròn (Tâm, Bán kính, Đường kính)', formula: 'd = 2R; M trung điểm AM = MB', context: 'Hình học phẳng Lớp 3' },
      { name: 'Chu vi Hình tam giác, Tứ giác, Hình chữ nhật & Hình vuông', formula: 'P_HCN = (a+b)×2; P_HV = a×4', context: 'Chu vi hình phẳng' },
      { name: 'Diện tích Hình chữ nhật & Hình vuông (cm²)', formula: 'S_HCN = a×b; S_HV = a×a', context: 'Diện tích cơ bản' },
      { name: 'Đo khối lượng (Gam g ↔ kg), Dung tích (mi-li-lít ml ↔ l), Nhiệt độ (°C) & Tiền VN', formula: '1kg = 1000g; 1l = 1000ml', context: 'Đo lường thực tế' },
    ];
  }
  if (grade === 4) {
    return [
      { name: 'Số tự nhiên đến lớp Triệu & Hàng - Lớp', formula: 'Lớp đơn vị, lớp nghìn, lớp triệu', context: 'Số học Lớp 4' },
      { name: 'Tính chất Giao hoán, Kết hợp & Phân phối (Tính nhanh)', formula: 'a×(b+c) = a×b + a×c', context: 'Tính bằng cách thuận tiện' },
      { name: 'Nhân với số có hai chữ số & Chia cho số có hai chữ số', formula: 'Tích riêng thứ hai lùi 1 hàng', context: 'Phép tính nâng cao' },
      { name: 'Tìm hai số khi biết Tổng và Hiệu', formula: 'Số lớn = (Tổng + Hiệu)/2', context: 'Toán điển hình Lớp 4' },
      { name: 'Tìm số Trung bình cộng & Bài toán nhiều/ít hơn TBC', formula: 'TBC = (a₁ + ... + a_n) : n', context: 'Thống kê - Toán TBC' },
      { name: 'Bài toán Rút về đơn vị & Tìm phân số của một số', formula: 'Tìm giá trị 1 phần trước khi nhân', context: 'Toán tỉ lệ cơ bản' },
      { name: 'Phân số, Tính chất cơ bản, Rút gọn & Quy đồng mẫu số', formula: 'a/b = (a×m)/(b×m); so sánh 3 cách', context: 'Số học Phân số' },
      { name: 'Bốn phép tính với Phân số (Cộng, Trừ, Nhân, Chia)', formula: 'a/b : c/d = a/b × d/c', context: 'Tính toán phân số' },
      { name: 'Hai đường thẳng Vuông góc, Song song & Hình bình hành, Hình thoi', formula: 'S_HBH = a×h; S_Thoi = (d₁×d₂)/2', context: 'Hình học phẳng Lớp 4' },
      { name: 'Đo góc bằng độ (°), Góc nhọn-tù-bẹt & Đơn vị Yến-Tạ-Tấn, Thế kỉ, Giây', formula: '1 tấn = 10 tạ = 1000 kg; 1 thế kỉ = 100 năm', context: 'Đo lường tổng hợp' },
      { name: 'Biểu đồ Cột, Dãy số liệu & Xác suất thực nghiệm tung đồng xu/xúc xắc', formula: 'Đọc số liệu cực trị từ cột', context: 'Thống kê - Xác suất' },
      { name: 'Toán Tư duy Lớp 4: Dãy số cách đều, Trồng cây & Suy luận Logic', formula: 'Số số hạng = (Cuối - Đầu)/d + 1', context: 'Bồi dưỡng học sinh giỏi Lớp 4' },
    ];
  }
  if (grade === 5) {
    return [
      { name: 'Hỗn số & Giải toán Tỉ số (Tổng-Tỉ, Hiệu-Tỉ)', formula: 'Tổng số phần bằng nhau; Hiệu số phần', context: 'Toán điển hình Lớp 5' },
      { name: 'Số thập phân, Cấu tạo hàng phần mười-trăm-nghìn & So sánh', formula: '0,1 = 1/10; bỏ số 0 tận cùng', context: 'Số thập phân' },
      { name: 'Cộng, Trừ, Nhân, Chia Số thập phân & Nhân/chia nhẩm 10, 100, 0,1', formula: 'Dịch dấu phẩy sang phải/trái', context: 'Tính toán thập phân' },
      { name: 'Tỉ số Phần trăm (3 bài toán cơ bản & Lãi suất, Giảm giá)', formula: 'a% = a/100; Tìm % của A và B', context: 'Tỉ số phần trăm' },
      { name: 'Diện tích Hình tam giác, Hình thang & Hình tròn (Chu vi, Diện tích)', formula: 'S_Δ = (a×h)/2; S_thang = (a+b)×h/2; S_tròn = r×r×3,14', context: 'Hình học phẳng Lớp 5' },
      { name: 'Diện tích xung quanh, toàn phần & Thể tích Hình hộp chữ nhật, Lập phương', formula: 'S_xq = (a+b)×2×c; V = a×b×c', context: 'Hình học không gian Lớp 5' },
      { name: 'Đơn vị Héc-ta (ha), km², m³ - dm³ - cm³ (Lít)', formula: '1 ha = 10.000 m²; 1 dm³ = 1 lít', context: 'Đo diện tích & thể tích' },
      { name: 'Số đo Thời gian & Toán Chuyển động đều (v, s, t)', formula: 's = v×t; cùng chiều v₁-v₂; ngược chiều v₁+v₂', context: 'Chuyển động đều' },
      { name: 'Chuyển động trên dòng nước & Vật có chiều dài (Đoàn tàu)', formula: 'v_xuôi = v_thuyền + v_nước', context: 'Vận dụng chuyển động' },
      { name: 'Biểu đồ Hình quạt tròn & Tổng ôn chuyển cấp vào Lớp 6', formula: 'Số liệu % trên quạt tròn 360°', context: 'Thống kê & Ôn tập chuyển cấp' },
      { name: 'Tỉ số Diện tích Tam giác & Cắt ghép Hình phẳng Chuyển cấp', formula: 'Chung chiều cao S₁/S₂ = đáy₁/đáy₂', context: 'Hình học thi vào 6 CLC' },
      { name: 'Bài toán Công việc chung, Vòi nước & Suy luận Logic vào 6 CLC', formula: 'Quy ước toàn bộ công việc là 1 đơn vị', context: 'Ôn thi trường Chất lượng cao' },
    ];
  }
  if (grade <= 9) {
    return [
      { name: `Số học & Hệ thống Tập hợp số Lớp ${grade}`, formula: 'Quan hệ chia hết, tính chất phép toán & biểu thức số', context: `Số học THCS Lớp ${grade}` },
      { name: `Biến đổi Đại số, Hằng đẳng thức & Rút gọn biểu thức Lớp ${grade}`, formula: 'Thu gọn đa thức, phân thức, căn thức theo điều kiện', context: `Đại số Lớp ${grade}` },
      { name: `Phương trình, Hệ phương trình & Bất đẳng thức Lớp ${grade}`, formula: 'Biến đổi tương đương, kiểm tra ĐKXĐ & đối chiếu nghiệm', context: `Giải phương trình Lớp ${grade}` },
      { name: `Hàm số, Đồ thị & Tương giao hình học tọa độ Lớp ${grade}`, formula: 'y = ax + b, y = ax², hệ số góc và giao điểm', context: `Hàm số Lớp ${grade}` },
      { name: `Giải bài toán bằng Lập Phương trình / Hệ phương trình Lớp ${grade}`, formula: 'Chuyển động, năng suất, phần trăm & hợp kim', context: `Toán thực tế Lớp ${grade}` },
      { name: `Tam giác, Tứ giác, Đường tròn & Hệ thức hình học phẳng Lớp ${grade}`, formula: 'Chứng minh song song, vuông góc, đồng dạng, nội tiếp', context: `Hình học phẳng Lớp ${grade}` },
      { name: `Hình khối Không gian (Lăng trụ, Chóp, Trụ, Nón, Cầu) Lớp ${grade}`, formula: 'S_xq, S_tp và Thể tích V khối trực quan', context: `Hình không gian Lớp ${grade}` },
      { name: `Thống kê bảng số liệu, Biểu đồ & Xác suất Lớp ${grade}`, formula: 'Tần số tương đối, P(A) = n(A)/n(Ω)', context: `Thống kê - Xác suất Lớp ${grade}` },
      { name: `Toán Thực tế Liên môn & Lập mô hình tối ưu Lớp ${grade}`, formula: 'Thiết lập hàm mục tiêu từ bản vẽ và số liệu thực địa', context: `Toán thực tiễn Lớp ${grade}` },
      { name: `Tổng ôn Hệ thống & Chuyên đề Phân hóa Vận dụng cao Lớp ${grade}`, formula: 'Cực trị đại số, bài toán tham số và hình học tổng hợp', context: `Bồi dưỡng & Kiểm tra định kỳ Lớp ${grade}` },
    ];
  }
  return [
    { name: `Đại số, Hàm số & Giải tích cốt lõi Lớp ${grade}`, formula: 'Khảo sát hàm số, phương trình - BPT & đạo hàm/tích phân', context: `Giải tích THPT Lớp ${grade}` },
    { name: `Lượng giác, Dãy số, Mũ - Logarit & Số phức Lớp ${grade}`, formula: 'Công thức biến đổi, phương trình hàm đặc trưng', context: `Chuyên đề hàm số Lớp ${grade}` },
    { name: `Hình học Phẳng Oxy / Không gian Thuần túy & Oxyz Lớp ${grade}`, formula: 'Góc, khoảng cách, thể tích & phương trình mặt/đường/cầu', context: `Hình học THPT Lớp ${grade}` },
    { name: `Tổ hợp, Xác suất Cổ điển - Có điều kiện & Thống kê Ghép nhóm Lớp ${grade}`, formula: 'Bayes, xác suất toàn phần, phương sai & tứ phân vị', context: `Xác suất Thống kê Lớp ${grade}` },
    { name: `Bài toán Mô hình hóa Thực tế & Vận dụng cao THPT Lớp ${grade}`, formula: 'Tối ưu hóa kinh tế, hình học thực tiễn & đề thi Đúng/Sai', context: `Ôn thi THPT Quốc gia Lớp ${grade}` },
    { name: `Kỹ năng Giải đề Trắc nghiệm Mới (Đúng/Sai & Trả lời ngắn) Lớp ${grade}`, formula: 'Phân tích bẫy điều kiện biên và kiểm tra chéo đáp số', context: `Chuẩn cấu trúc ĐGNL & THPT ${grade}` },
  ];
}

export function enrichGradeSpecs<T extends SubjectTopicsSpecLike>(
  grade: number,
  specs: T[],
): T[] {
  const levelLabel = grade <= 5 ? 'Tiểu học' : grade <= 9 ? 'THCS' : 'THPT';
  const mathConcepts = makeGradeMathConcepts(grade);

  return specs.map((spec) => {
    const titleLower = spec.subjectTitle.toLowerCase();

    if (titleLower.includes('toán lớp')) {
      const targetTracks =
        grade === 1
          ? [
              { angle: 'Nhận diện Khái niệm & Trực quan Que tính / Hình vẽ', focusSummary: 'Hình thành biểu tượng trực quan qua hình ảnh và thao tác đồ dùng học tập.', skillPoint: 'Đọc đúng, viết đẹp và nhận diện nhanh qua tranh minh họa', pitfallPoint: 'Nhầm thứ tự chữ số hoặc đếm sót khi không chỉ tay theo hàng' },
              { angle: 'Rèn Kỹ năng Tính nhẩm & Đặt tính chuẩn mực', focusSummary: 'Thực hành tính toán thành thạo, đặt tính thẳng cột và kiểm tra ngược lại.', skillPoint: 'Tính nhẩm tách-gộp 10 và đặt tính dọc thẳng hàng đơn vị - chục', pitfallPoint: 'Đặt tính lệch hàng hoặc quên phép trừ ngược lại để kiểm tra' },
              { angle: 'Toán Thực tế, Tư duy Logic & Khắc phục Lỗi sai Lớp 1', focusSummary: 'Giải bài toán có lời văn, nhận diện quy luật dãy hình - dãy số và rà soát sai sót.', skillPoint: 'Đọc hiểu tình huống gần gũi đời sống và tự kiểm chứng kết quả', pitfallPoint: 'Đọc thiếu dữ kiện "thêm/bớt" hoặc viết ngược phép cộng thành trừ' },
            ]
          : [
              { angle: 'Lý thuyết Chuẩn mực & Quy tắc Cốt lõi', focusSummary: 'Hệ thống hóa định nghĩa, công thức, tính chất và điều kiện áp dụng.', skillPoint: 'Phát biểu và vận dụng chính xác công thức trọng tâm', pitfallPoint: 'Quên điều kiện xác định, đơn vị đo hoặc sai dấu phép toán' },
              { angle: 'Bài tập Vận dụng, Thực tế & Tư duy Nâng cao', focusSummary: 'Rèn kỹ năng biến đổi linh hoạt, giải toán có lời văn và câu hỏi phân hóa.', skillPoint: 'Phân tích đề, tóm tắt mô hình và kiểm chứng đáp số', pitfallPoint: 'Thiếu kết luận hoặc nhầm lẫn giữa các bước biến đổi trung gian' },
              { angle: 'Phân tích Sai lầm Thường gặp & Tổng hợp Kiểm tra Định kỳ', focusSummary: 'Hệ thống bẫy trắc nghiệm/tự luận, tối ưu tốc độ trình bày và đối chiếu đáp số.', skillPoint: 'Nhận diện nhanh bẫy điều kiện biên và kiểm tra chéo bài làm', pitfallPoint: 'Chủ quan bỏ qua bước kết luận hoặc làm tròn sai quy định' },
            ];

      const expanded = expandCurriculumMatrix(
        [
          {
            codePrefix: `Toán ${grade} · Mở rộng`,
            levelLabel,
            concepts: mathConcepts,
            pedagogicalTracks: targetTracks,
          },
        ],
        spec.topics,
      );
      return { ...spec, topics: expanded };
    }

    if (titleLower.includes('tiếng việt') || titleLower.includes('ngữ văn')) {
      const langUnits =
        grade === 1
          ? [
              { name: 'Nhóm âm đầu cơ bản (b, c, d, đ, g, h, k, l, m, n, p, q, r, s, t, v, x)', formula: 'Âm đầu + Vần + Thanh điệu = Tiếng', context: 'Âm vần Tập 1' },
              { name: 'Nhóm phụ âm ghép (ch, gh, gi, kh, ng, ngh, nh, ph, qu, th, tr)', formula: 'gh/ngh + e, ê, i; g/ng + a, o, ô, ơ, u, ư', context: 'Quy tắc chính tả Lớp 1' },
              { name: 'Hệ thống 6 thanh điệu (Ngang, Huyền, Sắc, Hỏi, Ngã, Nặng)', formula: 'Đặt dấu thanh đúng vị trí âm chính', context: 'Đánh vần & Chính tả' },
              { name: 'Vần có âm cuối n, m, ng, nh, t, p, c, ch (an, ân, ăm, ang, anh, at, ắt, ac...)', formula: 'Âm đệm + Âm chính + Âm cuối', context: 'Ghép vần Tập 1 & 2' },
              { name: 'Vần có âm đệm u/o (oa, oe, oan, oăn, uân, uê, uy, uyên, uynh)', formula: 'Đọc tròn môi âm đệm o/u', context: 'Vần khó Lớp 1' },
              { name: 'Vần đôi nguyên âm đôi iê/yê, uô, ươ (iên, yên, uôn, ươn, iêt, uôt, ươt)', formula: 'iê khi có âm đầu, yê khi không có âm đầu', context: 'Chính tả iê/yê Lớp 1' },
              { name: 'Luyện viết 6 nét cơ bản & Chữ thường, Chữ hoa cỡ vừa - cỡ nhỏ', formula: 'Nét thẳng, cong kín, khuyết trên/dưới, móc ngược/xuôi', context: 'Tập viết Lớp 1' },
              { name: 'Tập đọc trơn, Ngắt nghỉ đúng dấu phẩy-chấm & Đọc hiểu câu hỏi', formula: 'Đọc lưu loát 30–50 tiếng/phút + Trả lời ý chính', context: 'Đọc hiểu Lớp 1' },
              { name: 'Chính tả nghe-viết, Nhìn-viết & Phân biệt s/x, ch/tr, l/n, r/d/gi', formula: 'Ngữ cảnh nghĩa phân biệt phụ âm đầu', context: 'Rèn chính tả' },
              { name: 'Luyện nói, Kể chuyện theo tranh & Đặt câu trọn ý (Ai - làm gì)', formula: 'Câu đầy đủ Chủ ngữ - Vị ngữ + viết hoa đầu câu', context: 'Nói và Viết câu' },
            ]
          : grade <= 5
            ? [
                { name: `Chính tả phân biệt âm đầu, vần & Viết hoa tên riêng Lớp ${grade}`, formula: 'Quy tắc chính tả chuẩn Tiếng Việt', context: `Chính tả Lớp ${grade}` },
                { name: `Luyện từ và câu: Mở rộng vốn từ, Từ loại & Thành phần câu Lớp ${grade}`, formula: 'Danh-Động-Tính từ, CN-VN-Trạng ngữ', context: `Ngữ pháp Tiếng Việt Lớp ${grade}` },
                { name: `Biện pháp tu từ & Cảm thụ chi tiết nghệ thuật Lớp ${grade}`, formula: 'So sánh, nhân hóa, điệp ngữ', context: `Cảm thụ văn học Lớp ${grade}` },
                { name: `Đọc hiểu văn bản Truyện, Thơ, Văn bản thông tin Lớp ${grade}`, formula: 'Nắm cốt truyện, nhân vật & thông điệp', context: `Đọc hiểu Lớp ${grade}` },
                { name: `Tập làm văn Kể chuyện, Miêu tả & Viết đoạn nêu cảm nghĩ Lớp ${grade}`, formula: 'Mở bài - Thân bài - Kết bài mạch lạc', context: `Tập làm văn Lớp ${grade}` },
                { name: `Kỹ năng Nói và Nghe tương tác & Kể chuyện sáng tạo Lớp ${grade}`, formula: 'Nêu ý kiến rõ ràng, lắng nghe phản hồi', context: `Giao tiếp Tiếng Việt Lớp ${grade}` },
              ]
            : [
                { name: `Đọc hiểu văn bản Tự sự (Truyện, Tiểu thuyết, Ký) Lớp ${grade}`, formula: 'Ngôi kể, điểm nhìn, tình huống, nhân vật', context: `Văn tự sự Lớp ${grade}` },
                { name: `Đọc hiểu Thơ ca & Biện pháp tu từ Lớp ${grade}`, formula: 'Cấu tứ, hình ảnh, nhịp điệu, biểu tượng', context: `Thơ trữ tình Lớp ${grade}` },
                { name: `Đọc hiểu Kịch bản văn học & Văn bản Nghị luận/Thông tin Lớp ${grade}`, formula: 'Xung đột kịch; luận điểm - lý lẽ - dẫn chứng', context: `Kịch & Nghị luận Lớp ${grade}` },
                { name: `Thực hành Tiếng Việt (Từ Hán Việt, Thành phần câu, Liên kết) Lớp ${grade}`, formula: 'Sửa lỗi dùng từ, lỗi câu & phép liên kết', context: `Tiếng Việt Lớp ${grade}` },
                { name: `Viết bài Nghị luận Xã hội & Nghị luận Văn học Lớp ${grade}`, formula: 'Lập dàn ý chi tiết, dẫn chứng xác thực', context: `Viết nghị luận Lớp ${grade}` },
                { name: `Thuyết trình, Tranh biện học thuật & Viết báo cáo nghiên cứu Lớp ${grade}`, formula: 'Lập luận phản biện đa chiều và trích dẫn nguồn', context: `Nói - Nghe & Nghiên cứu Lớp ${grade}` },
              ];

      const tracks =
        grade === 1
          ? [
              { angle: 'Nhận diện Âm - Vần & Đánh vần chuẩn', focusSummary: 'Hướng dẫn đọc đúng từng âm, vần, thanh điệu qua hình ảnh minh họa.', skillPoint: 'Phát âm chuẩn và đánh vần trơn không vấp', pitfallPoint: 'Bỏ sót thanh điệu hoặc đọc lẫn âm đệm o/u' },
              { angle: 'Luyện Viết, Ghép tiếng & Tập đọc ứng dụng', focusSummary: 'Thực hành viết đúng cỡ chữ, ghép từ mới và đọc câu ngắn có nghĩa.', skillPoint: 'Viết đúng khoảng cách chữ và trả lời đúng câu hỏi đọc hiểu', pitfallPoint: 'Đặt sai vị trí dấu thanh hoặc quên viết hoa chữ cái đầu câu' },
              { angle: 'Mở rộng Vốn từ, Giao tiếp & Đọc hiểu Sáng tạo Lớp 1', focusSummary: 'Kết nối tiếng - từ - câu vào kể chuyện theo tranh và giao tiếp lễ phép hàng ngày.', skillPoint: 'Đặt câu đủ nghĩa, diễn đạt tự nhiên và sửa lỗi chính tả cơ bản', pitfallPoint: 'Nhầm lẫn cặp phụ âm dễ sai (s/x, l/n, ch/tr) khi viết nghe' },
            ]
          : [
              { angle: 'Hệ thống Kiến thức Ngôn ngữ & Đọc hiểu văn bản', focusSummary: 'Trang bị lý thuyết trọng tâm và kỹ thuật khai thác chi tiết đắt giá.', skillPoint: 'Xác định nhanh từ khóa, biện pháp nghệ thuật và thông điệp', pitfallPoint: 'Suy diễn xa rời văn bản hoặc liệt kê thiếu phân tích' },
              { angle: 'Thực hành Diễn đạt, Lập dàn ý & Viết bài hoàn chỉnh', focusSummary: 'Rèn kỹ năng triển khai đoạn/bài văn mạch lạc, giàu cảm xúc và đúng chuẩn.', skillPoint: 'Xây dựng câu chủ đề rõ ràng và kết nối đoạn tự nhiên', pitfallPoint: 'Lạc đề, lặp ý hoặc thiếu dẫn chứng minh họa' },
              { angle: 'Phân tích Ngữ liệu Mới, Sửa Lỗi Diễn đạt & Nâng cao Cảm thụ', focusSummary: 'Luyện đọc hiểu văn bản ngoài sách giáo khoa và rèn diễn đạt giàu sức gợi.', skillPoint: 'So sánh liên văn bản và tự biên tập sửa lỗi lặp từ, sai ngữ pháp', pitfallPoint: 'Kể lại cốt truyện thay cho phân tích giá trị nghệ thuật' },
            ];

      const expanded = expandCurriculumMatrix(
        [
          {
            codePrefix: `${grade <= 5 ? 'Tiếng Việt' : 'Ngữ văn'} ${grade} · Chi tiết`,
            levelLabel,
            concepts: langUnits,
            pedagogicalTracks: tracks,
          },
        ],
        spec.topics,
      );
      return { ...spec, topics: expanded };
    }

    if (titleLower.includes('ngoại ngữ') || titleLower.includes('tiếng anh')) {
      const engUnits = [
        { name: `Phonetics & Pronunciation Patterns Lớp ${grade}`, formula: 'Vowels, Consonants, Stress & Intonation', context: `Ngữ âm Lớp ${grade}` },
        { name: `Core Vocabulary & Lexical Collocations Lớp ${grade}`, formula: 'Topic-based word families & usage in context', context: `Từ vựng Lớp ${grade}` },
        { name: `Tense System & Sentence Structures Lớp ${grade}`, formula: 'Affirmative, Negative, Wh-questions & Connectors', context: `Ngữ pháp Lớp ${grade}` },
        { name: `Listening & Speaking Communication Tasks Lớp ${grade}`, formula: 'Gist/Detail listening & role-play dialogue', context: `Nghe - Nói Lớp ${grade}` },
        { name: `Reading Comprehension & Guided Writing Lớp ${grade}`, formula: 'Skimming, scanning & structured paragraph writing', context: `Đọc - Viết Lớp ${grade}` },
        { name: `Error Correction, Cloze Test & Exam Strategies Lớp ${grade}`, formula: 'Contextual grammar & coherence markers', context: `Kỹ năng làm bài Lớp ${grade}` },
      ];
      const expanded = expandCurriculumMatrix(
        [
          {
            codePrefix: `Tiếng Anh ${grade} · Chuyên sâu`,
            levelLabel,
            concepts: engUnits,
            pedagogicalTracks: [
              { angle: 'Rules, Pattern Drilling & Accuracy', focusSummary: 'Master core rules, pronunciation distinctions, and sentence mechanics.', skillPoint: 'Apply grammatical rules cleanly in controlled exercises', pitfallPoint: 'Subject-verb agreement slips and wrong preposition pairings' },
              { angle: 'Communicative Practice & Exam Application', focusSummary: 'Transfer grammar and vocabulary into authentic reading, listening, and writing tasks.', skillPoint: 'Contextual guessing and structured paragraph cohesion', pitfallPoint: 'Literal Vietnamese-to-English word-order translation errors' },
              { angle: 'Collocations, Error Analysis & Fluency Extension', focusSummary: 'Strengthen natural word choice, synonym paraphrasing, and high-score exam accuracy.', skillPoint: 'Recognize common distractors and paraphrase effectively', pitfallPoint: 'Confusing false friends, tense shifts, and countable/uncountable nouns' },
            ],
          },
        ],
        spec.topics,
      );
      return { ...spec, topics: expanded };
    }

    // All remaining subjects in Grades 1-12
    const generalUnits = [
      { name: `Hệ thống Khái niệm & Lý thuyết Nền tảng (${spec.subjectTitle})`, formula: 'Định nghĩa, quy luật cốt lõi & sơ đồ tư duy chương mục', context: spec.subjectTitle },
      { name: `Phương pháp Thực hành, Thí nghiệm & Xử lý Tình huống (${spec.subjectTitle})`, formula: 'Quy trình thực hiện, quan sát hiện tượng & tính toán', context: spec.subjectTitle },
      { name: `Vận dụng Thực tiễn Đời sống & Liên môn (${spec.subjectTitle})`, formula: 'Liên hệ công nghệ, xã hội, tự nhiên & hướng nghiệp', context: spec.subjectTitle },
      { name: `Tổng hợp Câu hỏi Kiểm tra, Dự án Học tập & Đánh giá (${spec.subjectTitle})`, formula: 'Phân tích dữ kiện, sơ đồ hóa & phản biện giải pháp', context: spec.subjectTitle },
      { name: `Tự học Qua Sơ đồ Tư duy, Ôn tập Trọng tâm & Mở rộng (${spec.subjectTitle})`, formula: 'Kết nối kiến thức dọc theo mạch chương trình GDPT 2018', context: spec.subjectTitle },
    ];
    const expanded = expandCurriculumMatrix(
      [
        {
          codePrefix: `Chuyên đề Bổ sung`,
          levelLabel,
          concepts: generalUnits,
          pedagogicalTracks: [
            { angle: 'Kiến thức Trọng tâm & Sơ đồ Hóa', focusSummary: 'Củng cố toàn bộ ý cốt lõi theo chuẩn chương trình GDPT 2018.', skillPoint: 'Ghi nhớ có hệ thống và giải thích được bản chất hiện tượng', pitfallPoint: 'Học vẹt rời rạc không liên hệ được thực tế' },
            { angle: 'Luyện tập Tổng hợp & Đánh giá Năng lực', focusSummary: 'Hệ thống câu hỏi trắc nghiệm, tự luận và tình huống thực tế.', skillPoint: 'Phân tích dữ kiện đề bài và trình bày lập luận thuyết phục', pitfallPoint: 'Đọc lướt bỏ sót dữ kiện hoặc kết luận thiếu căn cứ' },
            { angle: 'Ứng dụng Thực tiễn & Khắc phục Sai lầm Phổ biến', focusSummary: 'Xử lý tình huống mở, liên hệ đời sống và rà soát lỗi thường gặp khi kiểm tra.', skillPoint: 'Vận dụng linh hoạt kiến thức giải quyết vấn đề thực tế', pitfallPoint: 'Nhầm lẫn khái niệm gần nghĩa hoặc bỏ sót bước giải thích nguyên nhân' },
          ],
        },
      ],
      spec.topics,
    );
    return { ...spec, topics: expanded };
  });
}
