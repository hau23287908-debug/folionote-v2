import type { SpecSectionDef } from './specializedTypes';
import { expandCurriculumMatrix, type CurriculumMatrixBlock } from './topicExpander';

interface ConceptSeed {
  name: string;
  formula: string;
  context: string;
}

const TRACKS_5 = [
  {
    angle: 'Nền tảng Định lý, Điều kiện biên & Chứng minh Chuẩn mực',
    focusSummary: 'Xây dựng nền tảng chứng minh chặt chẽ, nắm vững giả thiết cần-đủ và hệ quả.',
    skillPoint: 'Triển khai lập luận logic không lỗ hổng và xử lý chính xác trường hợp suy biến',
    pitfallPoint: 'Ngộ nhận điều kiện đảo hoặc bỏ quên trường hợp đẳng thức biên',
  },
  {
    angle: 'Kỹ thuật Biến đổi Sáng tạo & Tham số hóa Biến số',
    focusSummary: 'Áp dụng phép thế thông minh, chuẩn hóa đồng bậc hoặc biến đổi đưa về cấu trúc quen thuộc.',
    skillPoint: 'Nhận diện phép đổi biến tối ưu giảm bậc và đơn giản hóa cấu trúc biểu thức',
    pitfallPoint: 'Chọn phép thế làm mất đối xứng hoặc thu hẹp miền nghiệm hợp lệ',
  },
  {
    angle: 'Bài toán Phân hóa HSG Quốc gia (VMO/VOI/QG)',
    focusSummary: 'Luyện kỹ năng xử lý câu hỏi tốc độ và độ sâu ngang chuẩn kỳ thi Chọn HSG Quốc gia.',
    skillPoint: 'Kết hợp nhiều bổ đề trung gian thành chuỗi suy luận mạch lạc đạt điểm tuyệt đối',
    pitfallPoint: 'Sa vào tính toán dài dòng thay vì phát hiện bất biến hoặc đại lượng bảo toàn',
  },
  {
    angle: 'Chuyên đề Chọn Đội tuyển (TST) & Đề thi Khu vực Quốc tế',
    focusSummary: 'Chinh phục các bài toán đòi hỏi ý tưởng đột phá, kết nối liên phân môn ở trình độ TST.',
    skillPoint: 'Phản chứng qua cực trị, quy nạp mạnh và xây dựng mô hình tương đương ẩn',
    pitfallPoint: 'Bỏ sót nghiệm lạ hoặc thiếu kiểm chứng tính tồn tại của cấu hình xây dựng',
  },
  {
    angle: 'Olympic Quốc tế (IMO/IOI/IPhO/IChO/IBO/IGeO/IOL) Shortlist',
    focusSummary: 'Khai thác kỹ thuật đỉnh cao từ ngân hàng bài toán Shortlist Olympic Quốc tế.',
    skillPoint: 'Tổng quát hóa bài toán lên n biến/n chiều và phát hiện đối ngẫu cấu trúc',
    pitfallPoint: 'Khẳng định tính đúng cho mọi n từ vài trường hợp nhỏ mà thiếu chứng minh quy nạp',
  },
];

const TRACKS_8 = [
  ...TRACKS_5,
  {
    angle: 'Phản ví dụ, Mở rộng Tổng quát & Sai lầm Kinh điển',
    focusSummary: 'Phân tích các cạm bẫy tinh vi, điều kiện cần để mệnh đề tổng quát hóa giữ nguyên hiệu lực.',
    skillPoint: 'Dựng phản ví dụ sắc bén khi giả thiết bị làm yếu và tối ưu hóa hằng số chặn',
    pitfallPoint: 'Áp dụng máy móc định lý khi mất tính liên tục, dương hoặc tính rời rạc',
  },
  {
    angle: 'Chiến thuật HSG Quốc gia Vòng 1 & Vòng 2 (VMO / VOI / QG)',
    focusSummary: 'Làm chủ kỹ thuật phân rã bài toán ngày thi 1 & ngày thi 2 chuẩn đề Bộ GD&ĐT.',
    skillPoint: 'Triển khai sạch từng bước chứng minh bổ đề, không để mất điểm kỹ thuật trình bày',
    pitfallPoint: 'Nhảy bước suy luận hoặc quên kiểm tra các trường hợp biên nhỏ (n=1,2,3)',
  },
  {
    angle: 'Chuyên sâu Đội tuyển Quốc tế (IMO / IOI / IPhO / IChO / IBO / IGeO / IOL)',
    focusSummary: 'Tiếp cận góc nhìn sáng tạo đỉnh cao chuẩn kỳ thi Olympic Quốc tế và Khu vực.',
    skillPoint: 'Kết hợp đối ngẫu, bất biến sâu, hàm sinh hoặc cấu trúc hình/số hiện đại',
    pitfallPoint: 'Quá sa vào tính toán cơ bắp bỏ qua tính đối xứng và ý tưởng kiến tạo ngắn gọn',
  },
];

function makeExpandedTopics(
  existing: SpecSectionDef['subjects'][number]['topics'],
  codePrefix: string,
  levelLabel: string,
  concepts: ConceptSeed[],
  tracks = TRACKS_8,
) {
  const block: CurriculumMatrixBlock = {
    codePrefix,
    levelLabel,
    concepts,
    pedagogicalTracks: tracks,
  };
  return expandCurriculumMatrix([block], existing);
}

// ============================================================================
// 1. TOÁN CHUYÊN CẤP 3 (~844 chuyên đề trên 8 phân môn)
// ============================================================================
const TOAN_C3_CONCEPTS: Record<number, ConceptSeed[]> = {
  0: [
    { name: 'AM-GM trọng số đa biến & Tách hệ số điểm rơi biên', formula: '∑ w_i a_i ≥ Π a_i^{w_i} (∑ w_i = 1)', context: 'BĐT đa biến có trọng số' },
    { name: 'AM-GM ngược dấu khử mẫu thức bậc 2 và bậc 3', formula: 'a/(1+b^k) = a - ab^k/(1+b^k)', context: 'Phân thức hoán vị' },
    { name: 'Cauchy-Schwarz dạng Engel & Nhân lượng liên hợp tử-mẫu', formula: '∑ x_i^2 / y_i ≥ (∑ x_i)^2 / ∑ y_i', context: 'Titu Lemma nâng cao' },
    { name: 'Bất đẳng thức Holder 3–m dãy cho tổng căn bậc cao', formula: 'Π (∑ a_{ij}^{p_j})^{1/p_j} ≥ ∑ Π a_{ij}', context: 'Khử căn thức phân thức' },
    { name: 'Bất đẳng thức Minkowski & Hình học hóa khoảng cách R^n', formula: '||u+v||_p ≤ ||u||_p + ||v||_p', context: 'Chuẩn vector và cực trị' },
    { name: 'Schur bậc 3, bậc 4, bậc thực r & Vornicu-Schur có trọng số', formula: '∑ f(a)(a-b)(a-c) ≥ 0', context: 'Dấu bằng kép tâm và biên' },
    { name: 'Hoán vị (Rearrangement), Chebyshev & Độ trội Muirhead', formula: 'x ≻ y ⇒ ∑_{sym} a^x ≥ ∑_{sym} a^y', context: 'Đa thức đối xứng bậc cao' },
    { name: 'Jensen, Karamata (Majorization), Petrović & Popoviciu', formula: 'f lồi, x ≻ y ⇒ ∑ f(x_i) ≥ ∑ f(y_i)', context: 'Bất đẳng thức hàm lồi' },
    { name: 'Tổng các Bình phương (S.O.S) & Tiêu chuẩn S_a, S_b, S_c', formula: '∑_{cyc} S_a(b-c)^2 ≥ 0', context: 'Chứng minh đồng bậc 3 biến' },
    { name: 'Phương pháp S.S (Symmetric Squares) & Hằng đẳng thức bậc 4–6', formula: 'A(a-b)(a-c) + B(b-c)^2 ≥ 0', context: 'Phân tích tam thức bậc hai' },
    { name: 'Dồn biến Trung bình cộng, Trung bình nhân & Dồn biến biên', formula: 'f(a,b,c) ≥ f(t,t,c) hoặc f(0,b’,c’)', context: 'Mixing Variables (MV/GMV)' },
    { name: 'Phương pháp SMV (Strong Mixing Variables) cho BĐT lệch tâm', formula: 'Sắp xếp a ≥ b ≥ c và dồn cặp kề', context: 'Điểm rơi không tại tâm' },
    { name: 'Tiếp tuyến (Tangent Line), Cát tuyến & Định lý EV (n-1 biến bằng nhau)', formula: 'f(x) ≥ f’(x_0)(x-x_0)+f(x_0)', context: 'BĐT tổng hàm 1 biến' },
    { name: 'Phương pháp p-q-r, Chuẩn hóa & Định lý uvw (w^3 tuyến tính/bậc 2)', formula: 'max(0,(4pq-p^3)/9) ≤ r ≤ p^3/27', context: 'Biến đổi đối xứng 3 biến' },
    { name: 'Hệ số bất định (UCT) & Tiếp tuyến từng phần cho phân thức 2 biến', formula: 'P(a,b)/Q(a,b) ≥ λ(a-b) + c', context: 'BĐT hoán vị không đối xứng' },
    { name: 'Đổi biến Lượng giác, Hyperbolic & Phép thế lượng giác tam giác', formula: 'a=x/y; Ravi a=y+z; tan(A/2)', context: 'Điều kiện abc=1, ∑ab=1' },
    { name: 'Bất đẳng thức Hoán vị 3–4–n biến & Khử đối xứng (x_i nằm giữa)', formula: '(a-b)(b-c) ≤ 0 không giảm tổng quát', context: 'Kỹ thuật kẹp biến giữa' },
    { name: 'Bất đẳng thức Tích phân (Cauchy-Schwarz liên tục, Grüss, Steffensen)', formula: '(∫fg)^2 ≤ (∫f^2)(∫g^2)', context: 'Giải tích Olympic IMO' },
    { name: 'Bất đẳng thức Dãy số, Tích phân rời rạc, Hardy & Carleman', formula: '∑ (a_1...a_n)^{1/n} < e ∑ a_n', context: 'Tổng chuỗi vô hạn' },
    { name: 'Bất đẳng thức Hình học (Euler R≥2r, Blundon, Erdős-Mordell, Weitzenböck)', formula: '∑ p_a ≥ 2 ∑ r_a; a^2+b^2+c^2 ≥ 4√3 S', context: 'Hình học & Đại số liên hợp' },
  ],
  1: [
    { name: 'ƯCLN, BCNN, Bézout, Euclid mở rộng & Cấp số nhân đồng dư', formula: 'ax + by = gcd(a,b)', context: 'Chia hết cơ bản nâng cao' },
    { name: 'Đồng dư, Fermat nhỏ, Euler φ(n), Carmichael λ(n) & Wilson', formula: 'a^{φ(n)} ≡ 1 (mod n)', context: 'Lũy thừa môđun' },
    { name: 'Định lý Thặng dư Trung Hoa (CRT) & Xây dựng nghiệm đồng dư', formula: 'x ≡ a_i (mod m_i)', context: 'Hệ phương trình đồng dư' },
    { name: 'Số mũ đúng v_p(n!), Công thức Legendre & Định lý Kummer/Lucas', formula: 'v_p(C(n,k)) = số lần nhớ cơ số p', context: 'Tính chia hết giai thừa & tổ hợp' },
    { name: 'Bổ đề Nâng lũy thừa LTE (Lifting The Exponent) cả trường hợp p=2', formula: 'v_p(x^n - y^n) = v_p(x-y) + v_p(n)', context: 'Vũ khí mạnh nhất Số học QG' },
    { name: 'Cấp của số nguyên (Order ord_m(a)) & Căn nguyên thủy (Primitive Root)', formula: 'ord_p(a) | p-1; g^k sinh Z_p*', context: 'Cấu trúc nhóm nhân môđun' },
    { name: 'Thặng dư Bậc hai (Quadratic Residue), Ký hiệu Legendre & Thuận nghịch Gauss', formula: '(p/q)(q/p) = (-1)^{(p-1)(q-1)/4}', context: 'Phương trình đồng dư bậc hai' },
    { name: 'Bổ đề Zsigmondy (Ước nguyên tố mới của a^n ± b^n) & Kobayshi', formula: '∃ p | a^n - b^n, p ∤ a^k - b^k', context: 'Phương trình mũ nghiệm nguyên' },
    { name: 'Bổ đề Thue & Biểu diễn tổng hai, bốn số chính phương (Fermat-Lagrange)', formula: 'p ≡ 1 (mod 4) ⇔ p = x^2 + y^2', context: 'Tổng các bình phương' },
    { name: 'Phương trình Diophantine Phi tuyến, Pytago & Phương trình Pell loại I-II', formula: 'x^2 - dy^2 = ±1; công thức truy hồi', context: 'Nghiệm nguyên vô hạn' },
    { name: 'Phương pháp Vieta Jumping (Nhảy Vi-ét) & Xuống thang Fermat', formula: 'x_2 = k y - x_1 giảm tổng x+y', context: 'IMO 1988 Q6 & TST' },
    { name: 'Đa thức Hệ số Nguyên, Định lý Schur ước nguyên tố & Đa thức Bất khả quy', formula: 'P(a) - P(b) ⋮ (a - b); Eisenstein', context: 'Số học trên vành Z[x]' },
    { name: 'Hàm Số học Nhân tính (μ(n), φ(n), d(n), σ(n)) & Công thức Nghịch đảo Möbius', formula: 'f(n) = ∑_{d|n} g(d) ⇔ g = μ * f', context: 'Tích chập Dirichlet' },
    { name: 'Phần nguyên [x], Phần lẻ {x}, Đồng nhất thức Hermite & Phân hoạch Beatty', formula: '1/α + 1/β = 1 (vô tỉ) phân hoạch N*', context: 'Hàm phần nguyên nâng cao' },
    { name: 'Xấp xỉ Diophantine, Liên phân số (Continued Fraction) & Định lý Dirichlet', formula: '|α - p/q| < 1/q^2 vô hạn lần', context: 'Số vô tỉ & xấp xỉ hữu tỉ' },
    { name: 'Định lý Chevalley-Warning, Cauchy-Davenport & Định lý Erdős-Ginzburg-Ziv', formula: '|A + B| ≥ min(p, |A|+|B|-1)', context: 'Số học tổ hợp (Additive NT)' },
    { name: 'Cấp số cộng nguyên tố (Định lý Dirichlet), Bổ đề Hensel (Z_p)', formula: 'Nâng nghiệm mod p lên mod p^k', context: 'Phương trình đồng dư p^k' },
    { name: 'Dãy Số nguyên Chia hết (Fibonacci, Lucas, Dãy truy hồi bậc 2 mod m)', formula: 'F_{gcd(m,n)} = gcd(F_m, F_n)', context: 'Tính chia hết dãy truy hồi' },
    { name: 'Trường Hữu hạn F_p, Đường cong Elliptic sơ cấp & Ước nguyên tố của dãy', formula: 'Phép cộng điểm & định lý nhóm hữu hạn', context: 'Số học đại số mở rộng' },
    { name: 'Phương trình Mũ Nguyên & Kết hợp Bất đẳng thức Số học (ABC / Mihăilescu sơ cấp)', formula: 'Chặn lớn nhỏ + LTE + mod đặc biệt', context: 'Tổng hợp đề IMO Shortlist N' },
  ],
  2: [
    { name: 'Phương trình Hàm Cauchy trên Q, R, tính liên tục, đơn điệu & bị chặn một phía', formula: 'f(x+y) = f(x) + f(y) ⇒ f(x) = cx', context: 'PTH Cộng tính cổ điển' },
    { name: 'Phương trình Hàm Cauchy Nhân tính, Lũy thừa & Logarit (Dạng f(xy)=f(x)f(y))', formula: 'f(x) = x^α hoặc 0', context: 'Biến đổi logarit & dấu' },
    { name: 'Phương trình Hàm Jensen, Pexider, D’Alembert & Đẳng thức Hình bình hành', formula: 'f((x+y)/2) = (f(x)+f(y))/2', context: 'PTH tuyến tính mở rộng' },
    { name: 'Kỹ thuật Toàn ánh (Surjectivity), Đơn ánh (Injectivity) & Song ánh', formula: 'f(a)=f(b) ⇒ a=b; triệt tiêu hàm lồng', context: 'Phép thế tìm tính chất hàm' },
    { name: 'PTH trên N, Z, Q: Quy nạp, Sai phân, Điểm bất động & Cơ số đếm', formula: 'f(n+1) - f(n) theo biến số nguyên', context: 'PTH rời rạc trên N, Z' },
    { name: 'Phương trình Hàm Đa thức P(f(x)) & Điều kiện Bậc / Hệ số bất định', formula: 'So sánh bậc hai vế deg(P(f))', context: 'PTH kết hợp đa thức' },
    { name: 'PTH Bất đẳng thức Hàm f(x+y) ≥ f(x)+f(y) & Bị chặn trên tập dày đặc', formula: 'Chặn thương f(x)/x trên R+', context: 'Bất đẳng thức hàm' },
    { name: 'Phép thế đối xứng (x, y) ↔ (y, x), Thế biến triệt tiêu & Điểm bất động f(a)=a', formula: 'Tạo phương trình ẩn t = f(x)', context: 'PTH hai biến lồng ghép' },
    { name: 'Phương trình Hàm Liên hợp (Conjugacy), Chu kỳ (f^n(x)=x) & Hàm lặp', formula: 'f(f(x)) = ax + bx + c; phân tích quỹ đạo', context: 'Động lực học hàm lặp' },
    { name: 'PTH trên Q+ & R+ không giả thiết liên tục (Dùng tính cộng/nhân kết hợp)', formula: 'Phối hợp f(x+1)=f(x)+1 và f(1/x)', context: 'PTH không đơn điệu IMO' },
    { name: 'Kỹ thuật Đếm nghiệm, Phản chứng bằng Giả sử f(a) ≠ ca & Nhóm cộng R/Q', formula: 'Tìm điểm gián đoạn mật độ dày đặc', context: 'Xử lý hàm phi tuyến' },
    { name: 'Phương trình Hàm Lượng giác, Hyperbolic & Hàm phân tuyến tính', formula: 'f(x+y) = (f(x)+f(y))/(1-f(x)f(y))', context: 'PTH ánh xạ bảo giác' },
    { name: 'PTH Hai hàm f, g kết hợp & Định lý Banach (Hàm co) trên đoạn đóng', formula: '|f(x)-f(y)| ≤ q|x-y| (q<1)', context: 'Tính duy nhất nghiệm' },
    { name: 'Giải tích trong PTH: Lấy đạo hàm từng phần, Khả vi & Tích phân hai vế', formula: '∂/∂x f(x+g(y)) khi f khả vi', context: 'PTH có giả thiết trơn' },
  ],
  3: [
    { name: 'Nghiệm Đa thức, Định lý Bézout, Sơ đồ Horner & Nội suy Lagrange', formula: 'P(x) = ∑ y_i Π_{j≠i} (x-x_j)/(x_i-x_j)', context: 'Xác định đa thức qua điểm' },
    { name: 'Hệ thức Vi-ét bậc n, Tổng lũy thừa Newton (Newton Sums) & Biệt thức', formula: 'S_k + a_1 S_{k-1} + ... + k a_k = 0', context: 'Quan hệ nghiệm và hệ số' },
    { name: 'Đa thức Hệ số Nguyên, Định lý P(a)-P(b) ⋮ (a-b) & Nghiệm hữu tỉ', formula: 'Nếu P(m)=±1 tại ≥4 điểm nguyên ⇒ bất khả quy', context: 'Số học đa thức Z[x]' },
    { name: 'Đa thức Nhận Giá trị Nguyên trên Z (Pólya) & Đa thức Tổ hợp C(x, k)', formula: 'P(x) = ∑ c_k C(x, k) với c_k ∈ Z', context: 'Cơ sở nhị thức đa thức' },
    { name: 'Tính Bất khả quy (Tiêu chuẩn Eisenstein, Perron, Cohn, Schur & Newton Polygon)', formula: 'p | a_i, p ∤ a_n, p^2 ∤ a_0', context: 'Chứng minh bất khả quy Q[x]' },
    { name: 'Đa thức Chebyshev T_n(x), U_n(x) & Định lý Độ lệch nhỏ nhất khỏi 0', formula: 'T_n(cos θ) = cos(nθ); ||P||_∞ ≥ 2^{1-n}', context: 'Cực trị đa thức trên [-1, 1]' },
    { name: 'Định lý Rolle, Gauss-Lucas (Nghiệm đạo hàm trong Bao lồi) & Sturm', formula: 'Nghiệm P’(z) ∈ ConvexHull(Nghiệm P)', context: 'Định vị nghiệm thực/phức' },
    { name: 'Phương trình Hàm Đa thức P(Q(x)) = R(x), Đa thức Giao hoán (P∘Q = Q∘P)', formula: 'Nghiệm tuần hoàn trên R và C', context: 'Hợp thành đa thức' },
    { name: 'Đa thức Điều hòa, Đa thức Cyclotomic Φ_n(x) & Căn bậc n của đơn vị', formula: 'x^n - 1 = Π_{d|n} Φ_d(x)', context: 'Chia hết đa thức trên C' },
    { name: 'Tổng hợp Đa thức Nhiều biến, Đa thức Đối xứng sơ cấp & Resultant', formula: 'P(x, y) và hệ phương trình triệt tiêu', context: 'Đại số đa biến VMO/IMO' },
    { name: 'Khử sai phân bậc cao (Finite Difference Δ^k P) & Bất biến hệ số', formula: 'Δ^n P(x) = n! a_n = const', context: 'Sai phân đa thức' },
    { name: 'Đa thức với Hệ số thực chỉ có Nghiệm thực (Bất đẳng thức Newton-Maclaurin)', formula: 'e_k^2 ≥ e_{k-1} e_{k+1}', context: 'Nghiệm thực toàn bộ' },
    { name: 'Biểu diễn Đa thức không âm thành Tổng các Bình phương (Artin / Hilbert)', formula: 'P(x) ≥ 0 ∀x ∈ R ⇒ P = A^2 + B^2', context: 'Đa thức dương trên R' },
    { name: 'Ước chung lớn nhất của Đa thức, Thuật toán Euclid & Bổ đề Gauss trên Z[x]', formula: 'Đa thức nguyên thủy nhân nhau vẫn nguyên thủy', context: 'Phân tích nhân tử chuẩn' },
  ],
  4: [
    { name: 'Giới hạn Dãy số Đơn điệu bị chặn & Định lý Stolz–Cesàro (0/0, ∞/∞)', formula: 'lim x_n/y_n = lim (x_{n+1}-x_n)/(y_{n+1}-y_n)', context: 'Khảo sát giới hạn dãy' },
    { name: 'Dãy Truy hồi Tuyến tính (Phương trình đặc trưng nghiệm bội/phức) & Sai phân', formula: 'x_n = (c_1 + c_2 n) r^n', context: 'Tìm công thức tổng quát' },
    { name: 'Dãy Truy hồi Phi tuyến x_{n+1} = f(x_n): Dãy con Chẵn-Lẻ & Hàm co Banach', formula: '|f’(x)| ≤ q < 1 ⇒ hội tụ duy nhất', context: 'Hội tụ dãy phi tuyến VMO' },
    { name: 'Phương pháp Sai phân, Tổng rút gọn (Telescoping) & Định giá tốc độ hội tụ', formula: '∑ (u_{k+1} - u_k) = u_{n+1} - u_1', context: 'Tính tổng & chặn dãy' },
    { name: 'Tiêu chuẩn Cauchy, Bổ đề Bolzano-Weierstrass & Điểm giới hạn lim sup / lim inf', formula: 'Dãy bị chặn có dãy con hội tụ', context: 'Giải tích dãy nâng cao' },
    { name: 'Dãy Phân tuyến tính x_{n+1} = (ax_n+b)/(cx_n+d) & Lượng giác hóa nghiệm', formula: 'Biến đổi Möbius đưa về cấp số nhân/cộng', context: 'Dãy hữu tỉ Olympic' },
    { name: 'Chuỗi số, Hội tụ tuyệt đối, Tiêu chuẩn D’Alembert, Cauchy & Tích phân', formula: '∑ 1/n^α hội tụ ⇔ α > 1', context: 'Chuỗi số vô hạn' },
    { name: 'Hàm liên tục trên đoạn đóng, Định lý Giá trị Trung gian (Bolzano-Darboux)', formula: 'f(a)f(b) < 0 ⇒ ∃ c: f(c)=0', context: 'Chứng minh tồn tại nghiệm' },
    { name: 'Định lý Rolle, Lagrange (MVT), Cauchy & Khai triển Taylor-Maclaurin', formula: 'f(b)-f(a) = f’(c)(b-a)', context: 'Định lý giá trị trung bình' },
    { name: 'Quy tắc L’Hôpital & Khảo sát cực trị hàm ẩn / tham số VMO', formula: 'lim f/g = lim f’/g’', context: 'Tính giới hạn vô định' },
    { name: 'Bất đẳng thức Tích phân (Jensen, Holder, Cauchy-Schwarz, Chebyshev liên tục)', formula: 'f((∫xg)/(∫g)) ≤ (∫f(x)g)/(∫g)', context: 'Tích phân đánh giá' },
    { name: 'Tích phân Xác định không tính được nguyên hàm (Đối xứng, Chu kỳ, Tham số)', formula: '∫_a^b f(x)dx = ∫_a^b f(a+b-x)dx', context: 'Kỹ thuật tích phân Olympic' },
    { name: 'Xấp xỉ Tổng Riemann & Đánh giá tốc độ phân kỳ chuỗi Điều hòa H_n', formula: 'H_n = ln n + γ + O(1/n)', context: 'Liên hệ Tổng và Tích phân' },
    { name: 'Tính chất Hàm lồi khả vi, Hàm Lipschitz & Phương trình Vi phân sơ cấp', formula: 'y’ + p(x)y = q(x) giải tích', context: 'Giải tích ứng dụng thi TST' },
  ],
  5: [
    { name: 'Phương trình Vô tỉ nâng cao: Đặt ẩn phụ đưa về Hệ đối xứng / Đẳng cấp', formula: 't = √u ± √v; tam thức tham số', context: 'Đại số THPT chuyên' },
    { name: 'Phương trình Vô tỉ: Đánh giá Đơn điệu Hàm số, Tiếp tuyến & Lượng liên hợp', formula: 'f(u) = f(v) (f đơn điệu) ⇔ u = v', context: 'Kỹ thuật hàm đặc trưng' },
    { name: 'Hệ Phương trình Phi tuyến: Hoán vị vòng quanh, Hệ đẳng cấp & Cộng đại số ẩn', formula: 'Đặt x_i theo hàm đơn điệu f(x_i)=x_{i+1}', context: 'Hệ nhiều ẩn VMO' },
    { name: 'Biến đổi Lượng giác nâng cao: Tổng tích sin/cos, Đa giác đều & Tổng lượng giác', formula: '∑ cos(kθ) nhân với sin(θ/2)', context: 'Tổng chuỗi lượng giác' },
    { name: 'Phương trình Lượng giác: Điều kiện nghiệm trùng trên Đường tròn Lượng giác', formula: 'Biểu diễn họ nghiệm và loại giao nghiệm mẫu', context: 'Phương trình lượng giác chuyên' },
    { name: 'Hệ thức Lượng trong Tam giác & Bất đẳng thức Lượng giác (sin, cos, tan A/2)', formula: 'cos A + cos B + cos C = 1 + r/R', context: 'Lượng giác tam giác' },
    { name: 'Số phức (Complex Numbers): Dạng Lượng giác, Công thức De Moivre & Euler', formula: 'z = r(cos φ + i sin φ) = r e^{iφ}', context: 'Đại số số phức' },
    { name: 'Số phức trong Hình học phẳng: Phép quay, Đường thẳng, Đường tròn & Tam giác đều', formula: 'a + ωb + ω^2 c = 0 (ω = e^{2πi/3})', context: 'Giải hình học bằng số phức' },
    { name: 'Căn bậc n của Đơn vị (Roots of Unity) & Lọc tổng tổ hợp (Roots of Unity Filter)', formula: '(1/n) ∑_{k=0}^{n-1} ω^{km} = [n | m]', context: 'Đếm tổ hợp bằng số phức' },
    { name: 'Bất đẳng thức Số phức, Môđun cực trị & Đa giác nội tiếp đường tròn đơn vị', formula: '|z_1 + z_2|^2 + |z_1 - z_2|^2 = 2(|z_1|^2+|z_2|^2)', context: 'Cực trị số phức' },
    { name: 'Phương trình Mũ – Logarit nâng cao: Hàm đặc trưng, Bất đẳng thức e^x ≥ x+1', formula: 'ln x ≤ x - 1; phương pháp đánh giá logarit', context: 'Giải tích đại số' },
    { name: 'Tham số m trong Phương trình Bậc cao & Biện luận số nghiệm bằng Đồ thị', formula: 'Khảo sát f(x) = m đếm cực trị tương giao', context: 'Tương giao giải tích' },
    { name: 'Hệ Phương trình Ba ẩn không đối xứng & Phép thế Lượng giác Hyperbolic', formula: 'x = tan α hoặc x = (t - 1/t)/2', context: 'Giải hệ thi Chuyên Tỉnh/VMO' },
    { name: 'Ma trận & Định thức sơ cấp ứng dụng trong Hệ Tuyến tính và Truy hồi', formula: 'Khử Gauss, định thức Vandermonde, A^n', context: 'Đại số tuyến tính Olympic' },
  ],
  6: [
    { name: 'Biến đổi Góc định hướng (Directed Angles mod π) khử hoàn toàn chia trường hợp', formula: '∠(AB, CD) ≡ ∠(AB, EF) + ∠(EF, CD) (mod π)', context: 'Hình học VMO/IMO' },
    { name: 'Phương tích, Trục đẳng phương & Tâm đẳng phương của 3 đường tròn', formula: 'P_{M/(O)} = OM^2 - R^2; trục đẳng phương ⊥ O₁O₂', context: 'Hình học đường tròn sâu' },
    { name: 'Tâm vị tự ngoài/trong hai đường tròn, Bổ đề Monge-D’Alembert & Protassov', formula: '3 tâm vị tự thẳng hàng theo Menelaus', context: 'Hệ đường tròn' },
    { name: 'Đường tròn Mixtilinear (Nội tiếp/Ngoại tiếp tiếp xúc 2 cạnh & (O)) & Bổ đề Sawayama', formula: 'Tâm nội tiếp I là trung điểm dây nối 2 tiếp điểm', context: 'Cấu hình Mixtilinear IMO' },
    { name: 'Bổ đề Incenter-Excenter (Trùng tâm đường tròn qua B, C, I, I_a) & Đường đối trung', formula: 'M_a B = M_a C = M_a I = M_a I_a', context: 'Tâm nội tiếp - Bàng tiếp' },
    { name: 'Chùm điều hòa (Harmonic Bundle), Tỉ số kép (A,B; C,D)=-1 & Tứ giác điều hòa', formula: 'AB·CD = AD·BC trong tứ giác nội tiếp', context: 'Hình học xạ ảnh sơ cấp' },
    { name: 'Cực và Đối cực (Pole & Polar), Định lý Brocard, Pascal, Brianchon & La Hire', formula: 'Trực tâm tứ giác toàn phần là tâm đối cực', context: 'Hình xạ ảnh IMO' },
    { name: 'Định lý Desargues, Pappus & Đường thẳng Gauss-Newton của Tứ giác toàn phần', formula: 'Trung điểm 3 đường chéo thẳng hàng', context: 'Thẳng hàng & Đồng quy xạ ảnh' },
    { name: 'Phép Nghịch đảo (Inversion) tâm O phương tích k = R^2 & Phép nghịch đảo √(bc)', formula: 'r’ = k/r; đường tròn qua O biến thành đường thẳng', context: 'Biến đổi đường tròn tiếp xúc' },
    { name: 'Đẳng giác liên hợp (Isogonal Conjugate), Điểm Lemoine & Đường đối trung (Symmedian)', formula: 'Cặp đường đẳng giác trong tam giác, trọng tâm-đối trung', context: 'Hình học tam giác hiện đại' },
    { name: 'Đẳng cự liên hợp (Isotomic Conjugate), Điểm Gergonne, Nagel & Điểm Feuerbach', formula: 'Đường tròn Euler tiếp xúc đường tròn nội-bàng tiếp', context: 'Định lý Feuerbach & Tam giác' },
    { name: 'Phép quay vị tự (Spiral Similarity) & Điểm Miquel của Tứ giác toàn phần', formula: 'Tâm quay vị tự là giao điểm thứ hai của 2 đường tròn', context: 'Đồng dạng xoắn IMO' },
    { name: 'Tứ giác Ngoại tiếp, Định lý Pitot, Đường thẳng Newton & Vòng tròn Adams', formula: 'a + c = b + d; cặp đường tròn tiếp xúc nội tiếp', context: 'Hình học ngoại tiếp' },
    { name: 'Đường tròn Apolonius, Tọa độ Tỉ cự (Barycentric) & Tọa độ Đề-các Oxy', formula: 'x_P : y_P : z_P = S_{PBC} : S_{PCA} : S_{PAB}', context: 'Phương pháp tọa độ hình phẳng' },
    { name: 'Giải Hình học Phẳng bằng Số phức (Đơn vị đường tròn ngoại tiếp |a|=|b|=|c|=1)', formula: 'Trực tâm h = a+b+c; tâm 9 điểm (a+b+c)/2', context: 'Số phức hình học TST/IMO' },
    { name: 'Thiết bị Conic (Elip, Parabol, Hypebol): Tính chất Quang học & Định lý Pascal tổng quát', formula: '6 điểm trên Conic ⇒ 3 giao điểm thẳng hàng', context: 'Hình học giải tích Conic' },
    { name: 'Hình học Không gian Thuần túy: Tứ diện Gần đều, Trực tâm & Khối đa diện đều', formula: 'Mặt cầu ngoại/nội tiếp tứ diện & Định lý Stewart 3D', context: 'Hình không gian VMO' },
    { name: 'Hình học Phối cảnh Oxyz, Phương tích Mặt cầu trong R^3 & Dựng hình bằng Thước-Compa', formula: 'Trục đẳng phương/Mặt phẳng đẳng phương 3D', context: 'Không gian & Phép dựng hình' },
    { name: 'Bất đẳng thức Hình học Phẳng & Quỹ tích Điểm Cố định trong cấu hình chuyển động', formula: 'Tỉ số kép bảo toàn khi trượt điểm trên (O)', context: 'Chuyển động hình học IMO' },
    { name: 'Phương pháp Khối tâm (Mass Points Geometry) & Phép chiếu song song / xuyên tâm', formula: '∑ m_i v_i = 0 xác định đồng quy tỉ lệ', context: 'Tâm tỉ cự thực hành' },
  ],
  7: [
    { name: 'Đếm nâng cao: Hoán vị lặp, Chia kẹo Euler, Bao hàm – Loại trừ (PIE)', formula: '|⋃ A_i| = ∑ (-1)^{k-1} |⋂ A_{i_j}|', context: 'Đếm tổ hợp VMO' },
    { name: 'Đếm bằng Song ánh (Bijection), Đếm hai cách (Double Counting) & Truy hồi', formula: 'Đặt câu hỏi đếm theo cả hàng và cột', context: 'Chứng minh đẳng thức/BĐT đếm' },
    { name: 'Hàm sinh (Generating Functions) đại số & Hàm sinh mũ (EGF)', formula: '∑ a_n x^n tìm công thức đóng / đồng dư', context: 'Giải bài toán đếm & chia kẹo' },
    { name: 'Số Catalan, Stirling loại I/II, Số Bell & Phân hoạch Nguyên (Partition)', formula: 'C_n = C(2n,n)/(n+1); biểu đồ Ferrers', context: 'Dãy tổ hợp kinh điển' },
    { name: 'Nguyên lý Dirichlet (Pigeonhole) mở rộng, Độ dài dãy con (Erdős-Szekeres)', formula: 'Dãy độ dài ab+1 có tăng >a hoặc giảm >b', context: 'Tồn tại cấu hình' },
    { name: 'Nguyên lý Cực hạn (Extremal Principle): Cặp gần/xa nhất & Bao lồi nhỏ nhất', formula: 'Chọn đối tượng cực trị phản chứng', context: 'Bài toán hình/số tổ hợp' },
    { name: 'Bất biến (Invariant) Modulo & Đa thức / Trọng số Số phức trên bảng số', formula: 'Φ(state_after) = Φ(state_before)', context: 'Biến đổi trạng thái' },
    { name: 'Đơn biến (Monovariant) & Hàm thế năng Chứng minh Dừng hữu hạn bước', formula: 'Φ giảm ngặt ∈ N ⇒ thuật toán kết thúc', context: 'Quy trình vô hạn/hữu hạn' },
    { name: 'Lý thuyết Đồ thị I: Bậc đỉnh, Cây (Cayley n^{n-2}), Mã Prüfer & Kirchhoff', formula: '∑ deg(v) = 2E; det(L*) = số cây khung', context: 'Cây và Đồ thị liên thông' },
    { name: 'Đồ thị II: Chu trình Euler, Hamilton (Dirac, Ore) & Định lý Hôn nhân Hall', formula: '∀ S ⊆ X: |N(S)| ≥ |S| ⇔ tồn tại cặp ghép', context: 'Ghép cặp & Chu trình' },
    { name: 'Đồ thị III: Đồ thị Cực trị (Mantel, Turán, Kővári-Sós-Turán) & Số Ramsey', formula: 'K_{r+1}-free ⇒ |E| ≤ (1 - 1/r) n^2/2', context: 'Đồ thị cực trị IMO' },
    { name: 'Đồ thị IV: Đồ thị Phẳng (V-E+F=2, Kuratowski) & Đồ thị Giải đấu (Tournament)', formula: 'E ≤ 3V - 6; định lý Landau score sequence', context: 'Đồ thị phẳng & Có hướng' },
    { name: 'Tô màu Lưới ô vuông, Lát gạch (De Bruijn), Bất biến chữ L & Trọng số mũ', formula: 'Phân hoạch lưới (i+j) mod k, căn đơn vị ω', context: 'Bài toán lát bảng IMO' },
    { name: 'Hình học Tổ hợp: Định lý Pick, Carathéodory, Radon, Helly & Sylvester-Gallai', formula: 'S = I + B/2 - 1; d+1 tập lồi giao nhau', context: 'Hình học rời rạc IMO' },
    { name: 'Phương pháp Đa thức (Combinatorial Nullstellensatz) & Đại số trên F_2', formula: 'Alon Nullstellensatz; Chevalley-Warning', context: 'Đa thức giải tổ hợp' },
    { name: 'Phương pháp Xác suất (Kỳ vọng tuyến tính, Alteration & Lovász Local Lemma)', formula: 'E[∑ X_i] = ∑ E[X_i]; E[X] > 0 ⇒ tồn tại', context: 'Xác suất tổ hợp TST/IMO' },
    { name: 'Trò chơi Tổ hợp (Nim, Sprague-Grundy, Đối xứng, Ăn cắp chiến lược)', formula: 'mex & XOR tổng Grundy', context: 'Lý thuyết trò chơi IMO' },
    { name: 'Tập Thứ tự Bộ phận (Poset: Dilworth, Sperner), Bất biến Chuẩn & Lập lịch', formula: 'Min chains = Max antichain; C(n, ⌊n/2⌋)', context: 'Lý thuyết tập hợp rời rạc' },
  ],
};

// ============================================================================
// 2. TIN HỌC CHUYÊN CẤP 3 (~814 chuyên đề)
// ============================================================================
const TIN_C3_CONCEPTS: Record<number, ConceptSeed[]> = {
  0: [
    { name: 'Parallel Binary Search (Chặt nhị phân song song mọi truy vấn)', formula: 'solve(l, r, queryList) trong O((N+Q)log V)', context: 'Truy vấn tìm thời điểm đạt ngưỡng' },
    { name: 'Meet-in-the-Middle & Tối ưu Bảng băm / Bitmask chia đôi tập', formula: 'Giảm O(2^N) xuống O(2^{N/2}) cho N ≤ 44', context: 'Bài toán tổng tập con / XOR' },
    { name: 'Tham lam Chứng minh (Exchange Argument) & Regret Greedy (Slope)', formula: 'Priority Queue đổi quyết định kém hơn', context: 'Lập lịch và tối ưu hóa trực tuyến' },
    { name: 'Segment Tree Lazy Đa phép toán (ax + b mod M) & Segment Tree Walk', formula: 'Hạ nhánh trái/phải tìm vị trí đầu tiên O(log N)', context: 'Cấu trúc truy vấn đoạn chuẩn VOI' },
    { name: 'Fenwick Tree (BIT) 2D Nén tọa độ & Tìm phần tử thứ k O(log N)', formula: 'Binary lifting trên bit[idx] nhảy lũy thừa 2', context: 'Truy vấn đếm điểm trong hình chữ nhật' },
    { name: 'Merge Sort Tree, Wavelet Tree & Truy vấn Median / Quantile đoạn [L, R]', formula: 'Đếm số phần tử ≤ K trong đoạn O(log N)', context: 'Thống kê thứ tự trên đoạn' },
    { name: 'DSU Rollback (Không nén đường) & Offline Dynamic Connectivity theo Thời gian', formula: 'Gắn cạnh tồn tại [l, r] lên Segment Tree thời gian', context: 'Đồ thị thêm/xóa cạnh offline' },
    { name: 'Small-to-Large Merging (DSU on Tree / Sack) xử lý truy vấn Cây con', formula: 'Giữ lại nhánh con nặng, tính gộp nhánh nhẹ O(N log N)', context: 'Đếm màu / tần suất trên cây' },
    { name: 'Chia căn (Sqrt Decomposition) Giá trị, Ngưỡng Bậc Đồ thị √M & Rebuild', formula: 'Tách đỉnh bậc > √M và ≤ √M để cân bằng chi phí', context: 'Đếm tam giác O(M√M)' },
    { name: 'Thuật toán Mo cơ bản, Mo 3D có Cập nhật Thời gian & Hilbert Curve Ordering', formula: 'Sắp xếp (l/B, r/B, t) đạt O(N^{5/3})', context: 'Truy vấn offline khó' },
    { name: 'Rollback Mo (Mo chỉ thêm không xóa) cho Max khoảng cách / DSU', formula: 'Chia khối √N, giữ biên phải tăng và hoàn tác biên trái', context: 'Hàm không hỗ trợ xóa nhanh' },
    { name: 'Euler Tour 3 dạng trên Cây & LCA O(1) qua Sparse Table / RMQ', formula: 'tin[u], tout[u]; RMQ trên mảng độ sâu thăm', context: 'Chuyển bài toán cây về mảng 1D' },
    { name: 'Minimum Spanning Tree (Kruskal, Prim, Borůvka) & Kruskal Reconstruction Tree', formula: 'KRT: cạnh (u,v,w) thành nút mới có trọng số w', context: 'Truy vấn cạnh lớn nhất đường đi' },
    { name: 'Xâu KMP, Prefix Automaton, Z-Function & Thuật toán Manacher Palindrome', formula: 'O(N) tuyến tính không tràn bộ nhớ', context: 'Khớp mẫu và đối xứng xâu' },
    { name: 'Double Rolling Hash & So sánh Thứ tự Từ điển hai xâu con O(log N)', formula: 'Binary Search tìm LCP hai xâu con bằng Hash', context: 'Xử lý xâu linh hoạt VOI' },
    { name: 'Aho-Corasick Automaton & Binary Trie cho Bài toán Bitwise XOR Cực đại', formula: 'Failure link trên Trie đa mẫu; tìm max/min XOR', context: 'DP trên trạng thái Trie' },
    { name: 'Sparse Table (RMQ 1D/2D), Disjoint Sparse Table & Hàng đợi đơn điệu', formula: 'Truy vấn phép toán kết hợp bất kỳ trong O(1)', context: 'Tính tổng/tích đoạn tĩnh O(1)' },
    { name: 'Cấu trúc Dữ liệu Cân bằng: Treap (Implicit Treap), Splay Tree & PBDS Order Set', formula: 'Chèn, xóa, đảo đoạn [L, R] trong O(log N)', context: 'Quản lý dãy động cắt-ghép' },
    { name: 'Bitset C++ & Tối ưu hóa Hằng số Tập hợp 64-bit (O(N^2 / 64))', formula: 'std::bitset<N> dịch bit giải Subset Sum / Reachability', context: 'Vượt qua giới hạn thời gian hẹp' },
    { name: 'Hashing Tập hợp (Zobrist Hashing / Sum Hash) kiểm tra Đa tập hợp bằng nhau', formula: 'XOR/Tổng ngẫu nhiên 64-bit theo giá trị phần tử', context: 'Kiểm tra hoán vị trên đoạn' },
    { name: 'Sweep Line (Đường quét) 2D: Diện tích Hợp Hình chữ nhật & Giao đoạn thẳng', formula: 'Segment Tree đếm số lần phủ tọa độ nén', context: 'Hình học lưới tọa độ' },
    { name: 'Sliding Window Minimum / Maximum, Deque 1D-2D & Hình chữ nhật 0/1 lớn nhất', formula: 'Monotonic Stack tính biên L[i], R[i] O(N)', context: 'Tối ưu dãy số tuyến tính' },
  ],
  1: [
    { name: 'DFS Tree (Cây Khung + Cạnh Ngược) & Khai thác Cấu trúc Đồ thị Vô hướng', formula: 'Không tồn tại cạnh chéo trên đồ thị vô hướng DFS', context: 'Chứng minh tính chất đồ thị' },
    { name: 'Tarjan tìm Khớp, Cầu, Bridge Tree & Block-Cut Tree (Cây Song liên thông)', formula: 'low[v] ≥ tin[u] phân tích điểm cắt đường đi', context: 'Bài toán cắt cầu/đỉnh VOI' },
    { name: 'Tarjan/Kosaraju tìm Thành phần Liên thông Mạnh (SCC) & Định hướng Robbins', formula: 'Nén SCC thành DAG tìm bậc vào/ra bằng 0', context: 'Đồ thị có hướng liên thông' },
    { name: 'Cặp ghép Đồ thị Hai phía (Kuhn, Hopcroft-Karp O(E√V)) & Định lý König/Hall', formula: 'Max Matching = Min Vertex Cover trên bipartite', context: 'Phân công và phủ tối tiểu' },
    { name: '2-SAT, Tối ưu Xây dựng Cạnh Prefix cho điều kiện "chọn đúng 1" & Kosaraju', formula: 'u ∨ v ⇔ ¬u→v ∧ ¬v→u; prefix nodes O(N)', context: 'Bài toán logic thỏa mãn' },
    { name: 'Dijkstra Đa trạng thái, 0-1 BFS (Deque), Dial’s Algorithm & Đường đi ngắn nhất thứ k', formula: 'dist[u][state] quản lý ràng buộc vé/độ dài', context: 'Biến thể đường đi ngắn nhất' },
    { name: 'Bellman-Ford, SPFA, Chu trình Âm & Chu trình Trung bình Nhỏ nhất (Karp)', formula: 'min (∑ w / len) trong O(VE)', context: 'Hệ bất đẳng thức hiệu sai' },
    { name: 'DP Bitmask cơ bản, Duyệt tập con O(3^N) & Broken Profile DP lát gạch bảng', formula: 'for(sub = mask; sub; sub = (sub-1) & mask)', context: 'Trạng thái nhỏ N ≤ 20' },
    { name: 'SOS DP (Sum over Subsets / Supersets) & Zeta/Möbius Transform trên Lattice', formula: 'F[mask] = ∑_{sub ⊆ mask} A[sub] trong O(N 2^N)', context: 'Tối ưu hóa Bitmask bậc cao' },
    { name: 'Quy hoạch động trên Cây Bottom-up & Tree Knapsack chứng minh độ phức tạp O(N^2)', formula: 'Đếm cặp gặp nhau tại LCA không quá N^2', context: 'Gộp nhánh cây con hiệu quả' },
    { name: 'Re-rooting DP (DP Đổi gốc) tránh phép chia modulo bằng Prefix-Suffix con', formula: 'Tính dp_down rồi truyền dp_up từ cha xuống con', context: 'Tính đáp án đặt gốc ở mọi đỉnh' },
    { name: 'Digit DP (DP Chữ số): tight, leading_zero, Mod K & Tìm số thứ K thỏa điều kiện', formula: 'dp[pos][tight][state] đếm trên đoạn [L, R]', context: 'Đếm số học quy mô 10^{18}' },
    { name: 'DP Xác suất, Kỳ vọng Tuyến tính & Khử Gauss giải Kỳ vọng trên Đồ thị có chu trình', formula: 'E[u] = 1 + ∑ p_{uv} E[v]', context: 'Random Walk & Markov Chain' },
    { name: 'Số học Lập trình: Sàng phân đoạn, Tuyến tính O(N), Định lý Lucas & CRT', formula: 'C(n,k) mod p nhỏ với hợp số bất kỳ', context: 'Tổ hợp modulo không nguyên tố' },
    { name: 'Phi hàm Euler φ(n), Hàm Möbius μ(n) & Chia khối √N tính tổng ∑ ⌊N/i⌋', formula: '∑_{d|n} μ(d) = [n=1]; Dirichlet Hyperbola', context: 'Đếm cặp nguyên tố cùng nhau' },
    { name: 'Nhân Ma trận & Min-Plus Matrix Multiplication giải DP Đường đi độ dài 10^{18}', formula: 'C[i][j] = min_k (A[i][k] + B[k][j])', context: 'Chuyển trạng thái tuyến tính lớn' },
    { name: 'DP Chu trình Hamilton, TSP & Path Cover trên DAG bằng Matching', formula: 'Min Path Cover DAG = N - Max Matching', context: 'Phủ đường đi trên DAG' },
    { name: 'Eulerian Circuit / Path (Thuật toán Hierholzer) trên Đồ thị Có hướng / Vô hướng', formula: 'Tìm chu trình đi qua đúng 1 lần mọi cạnh O(E)', context: 'Ghép xâu De Bruijn' },
    { name: 'DP Bao hàm – Loại trừ (Inclusion-Exclusion DP) & Đếm cách chia tập con không kề', formula: 'Đổi điều kiện "không được" sang "vi phạm ít nhất k"', context: 'Tổ hợp lập trình nâng cao' },
    { name: 'DP trên DAG các Thành phần Mạnh & Dominator Tree (Lengauer-Tarjan)', formula: 'Đỉnh chi phối mọi đường đi từ gốc s đến v', context: 'Đồ thị định hướng chuyên sâu' },
    { name: 'DP Trạng thái Cặp (Matching DP) & DP Cắt ghép Đoạn (Interval DP O(N^3))', formula: 'dp[l][r] gộp hai đoạn con hoặc nối 2 đầu mút', context: 'Biến đổi dãy/xâu tối ưu' },
    { name: 'Lý thuyết Trò chơi Lập trình: Sprague-Grundy (mex) & Misère Nim', formula: 'G(state) = mex{G(next)}; XOR các thành phần', context: 'Game Theory trong VOI' },
  ],
  2: [
    { name: 'Heavy-Light Decomposition (HLD) cập nhật Đường đi & Cây con kết hợp Segment Tree', formula: 'Đường đi u→v qua tối đa O(log N) chuỗi nặng', context: 'Cấu trúc cây đỉnh cao IOI' },
    { name: 'Centroid Decomposition (Phân tách Trọng tâm) & Dynamic Centroid Tree', formula: 'Độ cao cây trọng tâm ≤ log_2(N)', context: 'Truy vấn đường đi / khoảng cách gần nhất' },
    { name: 'Link-Cut Tree (LCT) & Euler Tour Tree cho Đồ thị Cây Động (Dynamic Trees)', formula: 'link, cut, path-aggregate trong O(log N) amortized', context: 'Rừng động thay đổi cấu trúc' },
    { name: 'Persistent Segment Tree (Cây Lịch sử) & Persistent Trie / Persistent DSU', formula: 'Tạo phiên bản mới chỉ tốn O(log N) nút mới', context: 'Truy vấn tại phiên bản t' },
    { name: 'Segment Tree Beats (Ji Driver Segment Tree) xử lý chmin / chmax / mod đoạn', formula: 'Lưu max_1, max_2, cnt_max để phân tích thế năng', context: 'Cập nhật phi tuyến trên đoạn' },
    { name: 'Convex Hull Trick (CHT) & Li Chao Tree động tối ưu DP đường thẳng ax + b', formula: 'O(N log N) không cần hệ số góc đơn điệu', context: 'Tối ưu DP bậc 1 IOI' },
    { name: 'Divide & Conquer DP Optimization (Quadrangle Inequality / Đơn điệu điểm chia)', formula: 'opt(i, j) ≤ opt(i, j+1) ⇒ O(KN log N)', context: 'Chia mảng thành K đoạn chi phí lồi' },
    { name: 'Knuth DP Optimization (dp[l][r] với cost thỏa bất đẳng thức Tứ giác)', formula: 'opt(l, r-1) ≤ opt(l, r) ≤ opt(l+1, r) ⇒ O(N^2)', context: 'Interval DP giảm từ N^3 xuống N^2' },
    { name: 'Aliens Trick (Lagrangian Relaxation / WQS Binary Search) bỏ chiều K trong DP', formula: 'Chặt nhị phân hệ số phạt λ trên bao lồi lồi/lõm', context: 'Bài toán chọn đúng K đoạn IOI' },
    { name: 'Slope Trick theo dõi Hàm Chi phí Lồi từng khúc bằng Priority Queue', formula: 'Lưu các điểm gãy độ dốc thay đổi +1 trong heap', context: 'Làm phẳng dãy & DP siêu nhanh' },
    { name: 'Luồng Cực đại (Dinic O(V^2 E), Push-Relabel) & Cắt Cực tiểu (Min-Cut Project Selection)', formula: 'Max-Flow = Min-Cut; bài toán đóng mở đỉnh chọn dự án', context: 'Mô hình hóa đồ thị luồng IOI' },
    { name: 'Min-Cost Max-Flow (MCMF với SPFA / Dijkstra Johnson Potential) & Luồng có Cận dưới', formula: 'Cân bằng cung-cầu qua cạnh ngưỡng [L, R]', context: 'Vận tải & Chi phí cực tiểu' },
    { name: 'Cặp ghép Đồ thị Tổng quát (Edmonds’ Blossom Algorithm) & Ma trận Tutte', formula: 'Thu gọn chu trình lẻ (Blossom) cho đồ thị bất kỳ', context: 'Cặp ghép không hai phía' },
    { name: 'Suffix Array (SA-IS), LCP (Kasai) & Suffix Automaton (SAM)', formula: 'Xây dựng automaton trạng thái O(N) nhận mọi xâu con', context: 'Xâu đỉnh cao IOI/APIO' },
    { name: 'Palindromic Tree (Eertree) & Lyndon Factorization (Duval) / Suffix Tree (Ukkonen)', formula: 'Độ dài N chỉ có tối đa N xâu đối xứng phân biệt', context: 'Đếm & xử lý cấu trúc xâu' },
    { name: 'FFT, NTT (Number Theoretic Transform mod 998244353), Online FFT & Subset Convolution', formula: 'Nhân đa thức O(N log N); tích chập O(N^2 2^N)', context: 'Đa thức & Chia để trị FFT' },
    { name: 'Fast Walsh-Hadamard Transform (FWHT trên XOR / AND / OR) & XOR Linear Basis', formula: 'Không gian vector trên F_2 gồm tối đa 60 basis vectors', context: 'Tối ưu XOR tập con' },
    { name: 'Hình học Tính toán: Rotating Calipers, Half-Plane Intersection & Minkowski Sum', formula: 'Giao nửa mặt phẳng O(N log N); tổng lồi O(N+M)', context: 'Đa giác lồi và đường bao' },
    { name: 'Bao đóng Voronoi / Delaunay, Hình tròn Bao nhỏ nhất Welzl & Bao lồi 3D', formula: 'Thuật toán ngẫu nhiên Welzl kỳ vọng O(N)', context: 'Hình học không gian IOI' },
    { name: 'Cây ảo (Virtual Tree / Auxiliary Tree) thu gọn N đỉnh về O(K) đỉnh quan trọng', formula: 'Sắp theo DFS preorder + LCA các cặp liên tiếp', context: 'DP trên tập đỉnh truy vấn nhỏ' },
    { name: 'Bài toán Tương tác (Interactive), Adaptive Adversary & Chiến lược Chia thông tin (Entropy)', formula: 'Tối ưu số câu hỏi theo cây quyết định nhị phân', context: 'Đặc sản đề thi IOI/APIO' },
    { name: 'Matroid Intersection (Giao hai Matroid), Gomory-Hu Tree & Stoer-Wagner Global Min-Cut', formula: 'Tìm tập độc lập chung lớn nhất trong đa thức', context: 'Thuật toán tổ hợp bậc cao' },
  ],
};

// ============================================================================
// 3. VẬT LÍ CHUYÊN CẤP 3 (~810 chuyên đề)
// ============================================================================
const LY_C3_CONCEPTS: Record<number, ConceptSeed[]> = {
  0: [
    { name: 'Động học Hệ Quy chiếu Phi quán tính, Lực Quán tính Ly tâm & Lực Coriolis', formula: 'F_qt = -ma_0 - m ω×(ω×r) - 2m(ω×v’)', context: 'Cơ học trên vật quay' },
    { name: 'Động học Chất điểm: Chuyển động Tương đối, Bao quỹ đạo ném xiên & Cực trị', formula: 'y = x tanα - gx^2/(2v_0^2 cos^2α)', context: 'Phương pháp hình học quỹ đạo' },
    { name: 'Động lực học Vật rắn 2D: Lăn không trượt, Trượt kết hợp Lăn & Va chạm lệch tâm', formula: 'v = ωR; Iα = ∑ M; xung lượng mômen L', context: 'Cơ học vật rắn VMO/QG' },
    { name: 'Định luật Bảo toàn Mômen Động lượng & Định lý Huygens-Steiner / Tenxơ Quán tính', formula: 'I = I_G + md^2; L = Iω = const', context: 'Vật rắn quay quanh trục' },
    { name: 'Cơ học Vật khối lượng Biến thiên (Tên lửa, Dây xích rơi, Băng tải)', formula: 'M dv/dt = F_ext + v_rel dM/dt', context: 'Phương trình Meshchersky' },
    { name: 'Chuyển động trong Trường Lực Xuyên tâm (Định luật Kepler, Thế hiệu dụng & Quỹ đạo Conic)', formula: 'E_eff = L^2/(2mr^2) - GMm/r', context: 'Cơ học thiên thể QG' },
    { name: 'Tĩnh học Vật rắn phức hợp, Ma sát Dây quấn (Euler-Eytelwein) & Thế năng Cực tiểu', formula: 'T_2 = T_1 e^{μα}; δΠ = 0 cân bằng bền', context: 'Ma sát dây và cân bằng hệ' },
    { name: 'Thủy tĩnh học & Thủy động lực học chất lưu Lý tưởng (Bernoulli, Áp suất Đĩa quay)', formula: 'p + ½ρv^2 + ρgh = const', context: 'Chất lỏng chuyển động & quay' },
    { name: 'Hiện tượng Căng mặt ngoài, Áp suất Laplace Màng cong & Mao dẫn Chất lỏng', formula: 'Δp = σ(1/R_1 + 1/R_2); h = 2σ cosθ/(ρgr)', context: 'Vật lí phân tử chất lỏng' },
    { name: 'Dao động Điều hòa, Hệ ghép Nhiều Bậc tự do (Tần số riêng) & Tắt dần/Cưỡng bức', formula: 'det(K - ω^2 M) = 0 tìm mode dao động chuẩn', context: 'Dao động cơ hệ ghép' },
    { name: 'Sóng Cơ học: Phương trình sóng, Giao thoa, Sóng dừng & Hiệu ứng Doppler Cơ học', formula: 'f’ = f (v ± v_o)/(v ∓ v_s)', context: 'Sóng dừng và âm học' },
    { name: 'Động học Chất khí Lý tưởng, Quá trình Đa biến (Polytropic) & Chu trình Nhiệt động', formula: 'pV^n = const; C = C_V + R/(1-n)', context: 'Nhiệt động lực học QG' },
    { name: 'Nguyên lý I & II Nhiệt động lực học, Entropy ΔS & Hiệu suất Carnot', formula: 'η_max = 1 - T_2/T_1; dS = δQ/T', context: 'Entropy và tính bất thuận nghịch' },
    { name: 'Chuyển pha: Đường đẳng nhiệt Van der Waals, Độ ẩm & Phương trình Clausius-Clapeyron', formula: 'dP/dT = L / (T ΔV)', context: 'Nhiệt học khí thực & chuyển pha' },
    { name: 'Truyền nhiệt Dẫn nhiệt (Định luật Fourier), Đối lưu & Bức xạ Nhiệt Stefan-Boltzmann', formula: 'P = εσAT^4; j = -κ ∇T', context: 'Cân bằng nhiệt động bức xạ' },
    { name: 'Cơ học Giải tích sơ cấp: Nguyên lý Công khả dĩ & Phương trình Lagrange loại II', formula: 'd/dt(∂L/∂q̇) - ∂L/∂q = 0', context: 'Lập phương trình hệ ràng buộc' },
    { name: 'Đàn hồi học Vật rắn: Thanh chịu Kéo-Nén-Uốn, Biến dạng Nhiệt & Xung lực va chạm', formula: 'σ = Eε; năng lượng đàn hồi ½ E ε^2', context: 'Sức bền vật liệu trong Vật lí' },
    { name: 'Thuyết Động học Phân tử (Phân bố Maxwell-Boltzmann), Quãng đường tự do & Nội ma sát khí', formula: 'v_rms = √(3RT/μ); λ = 1/(√2 π d^2 n)', context: 'Vật lí thống kê sơ cấp' },
    { name: 'Va chạm Đàn hồi – Không đàn hồi trong Hệ nhiều Vật & Bất biến Đoạn nhiệt Cơ học', formula: 'I = ∮ p dq = const khi tham số biến đổi chậm', context: 'Bất biến đoạn nhiệt' },
    { name: 'Phương pháp Thứ nguyên (Dimensional Analysis) & Xấp xỉ Góc nhỏ / Taylor Vật lí', formula: 'Tìm dạng quy luật vật lí từ đơn vị cơ bản', context: 'Kỹ thuật ước lượng Olympic' },
    { name: 'Dao động Phi tuyến (Con lắc đơn biên độ lớn, Thế bậc 4) & Phân tích Pha (Phase Portrait)', formula: 'T = T_0(1 + θ_0^2/16 + ...)', context: 'Phương pháp nhiễu loạn cơ bản' },
    { name: 'Mô phỏng và Khảo sát Đồ thị Cơ-Nhiệt phức tạp trong Đề thi HSG Quốc gia', formula: 'Tìm điểm chuyển trạng thái từ đạo hàm đồ thị', context: 'Giải đề thực chiến QG' },
  ],
  1: [
    { name: 'Tĩnh điện học: Định lý Gauss Đối xứng (Cầu, Trụ, Mặt phẳng) & Năng lượng Trường', formula: '∮ E·dS = q_in/ε_0; u_e = ½ε_0 E^2', context: 'Trường tĩnh điện liên tục' },
    { name: 'Vật dẫn Cân bằng Tĩnh điện, Tụ điện Phức hợp & Phương pháp Ảnh Điện (Method of Images)', formula: 'Thay mặt dẫn phẳng/cầu bằng điện tích ảnh q’', context: 'Tĩnh điện học nâng cao QG' },
    { name: 'Điện môi Phân cực (Vector D, P), Tụ điện Dầu-Không khí & Lực kéo Bản tụ', formula: 'F = -dU/dx|_{Q=const} hoặc +d(½CU^2)/dx|_{U=const}', context: 'Năng lượng và lực điện môi' },
    { name: 'Mạch Điện một chiều Phi tuyến, Đèn dây tóc, Điốt, Mạng Lưới Vô hạn & Định lý Thévenin', formula: 'Chuyển mạch thành nguồn tương đương (E_th, r_th)', context: 'Kỹ thuật mạch điện một chiều' },
    { name: 'Quá trình Quá độ trong Mạch R-C, R-L & Bảo toàn Điện tích Nút cô lập', formula: 'q(t) = q_∞(1 - e^{-t/(RC)})', context: 'Mạch quá độ đóng ngắt khóa K' },
    { name: 'Từ trường Dòng điện: Định luật Biot-Savart-Laplace & Định lý Ampère Lưu thông Từ trường', formula: '∮ B·dl = μ_0 I_in', context: 'Tính cảm ứng từ vật dẫn đối xứng' },
    { name: 'Chuyển động Hạt mang Điện trong Điện trường – Từ trường (Xyclotron, Drift E×B)', formula: 'F = q(E + v × B); R = mv/(qB)', context: 'Quỹ đạo xoắn ốc & bức xạ' },
    { name: 'Cảm ứng Điện từ Faraday, Tự cảm L, Hỗ cảm M & Mạch chứa Cuộn dây Siêu dẫn', formula: 'Φ = LI = const trên mạch siêu dẫn R=0', context: 'Bảo toàn từ thông toàn phần' },
    { name: 'Dòng điện Xoay chiều (RLC), Giản đồ Vector Fresnel, Cộng hưởng & Mạch Kép', formula: 'Z = √(R^2 + (ωL - 1/(ωC))^2)', context: 'Điện xoay chiều chuyên sâu' },
    { name: 'Dao động Điện từ, Mạch Dao động LC Ghép & Bức xạ Năng lượng (Larmor / Poynting)', formula: 'S = (1/μ_0) E × B', context: 'Điện động lực học cơ sở' },
    { name: 'Quang Hình học I: Khúc xạ qua Lưỡng chất Cầu, Môi trường Chiết suất biến thiên n(y)', formula: 'n(y) cos θ(y) = const (Định luật Snell liên tục)', context: 'Tia sáng cong (Ảo ảnh sa mạc)' },
    { name: 'Quang Hình học II: Hệ Thấu kính Đồng trục, Quang sai, Mắt & Kính Hiển vi / Thiên văn', formula: 'Ma trận truyền tia ABCD cho hệ quang học nhiều mặt', context: 'Hệ quang học phức hợp' },
    { name: 'Quang Hình học III: Phương pháp Điểm nút (Principal Planes), Gương Cầu & Lăng kính', formula: 'Góc lệch cực tiểu D_min tại tia đối xứng', context: 'Đo chiết suất bằng lăng kính' },
    { name: 'Giao thoa Ánh sáng (Khe Young, Màng mỏng, Bản mặt song song, Lưỡng lăng kính Fresnel)', formula: 'Quang lộ δ = ∑ n_i d_i; i = λD/a', context: 'Quang học sóng I' },
    { name: 'Nhiễu xạ Ánh sáng (Fraunhofer qua 1 khe, Lỗ tròn, Cách tử Nhiễu xạ) & Độ phân giải', formula: 'd sin θ = kλ; tiêu chuẩn Rayleigh', context: 'Quang học sóng II' },
    { name: 'Phân cực Ánh sáng (Định luật Malus, Góc Brewster) & Tán sắc Ánh sáng', formula: 'tan i_B = n_2/n_1; I = I_0 cos^2 α', context: 'Quang học phân cực' },
    { name: 'Tương tác Dẫn điện trong Chất bán dẫn, Chân không & Hiệu ứng Hall', formula: 'U_H = I B / (n e d)', context: 'Vật lí chất rắn sơ cấp' },
    { name: 'Hộp đen Mạch Điện Xoay chiều & Phương pháp Xác định Phần tử bên trong', formula: 'Đo I, U, cos φ theo tần số ω biến thiên', context: 'Bài toán Hộp đen QG' },
    { name: 'Lực Từ tác dụng lên Dòng điện, Thanh dẫn trượt trên Ray & Phanh Điện từ', formula: 'v(t) giảm mũ do dòng cảm ứng sinh lực cản F_B', context: 'Cơ - Điện từ liên hợp' },
    { name: 'Cân bằng Nhiệt – Điện – Quang: Hiệu ứng Nhiệt điện Seebeck-Peltier & Tế bào Quang điện', formula: 'U_oc ~ ΔT; bảo toàn năng lượng quang điện', context: 'Đề thi tổng hợp liên chuyên đề' },
    { name: 'Nguyên lý Fermat (Quang lộ Cực trị) & Cầu vồng, Hào quang khí quyển', formula: 'δ ∫ n ds = 0 suy ra khúc xạ & phản xạ', context: 'Phương pháp biến phân Quang học' },
    { name: 'Xử lý Số liệu Đo đạc Điện từ & Thiết kế Sơ đồ Thí nghiệm Tuyến tính hóa', formula: 'Hồi quy bình phương tối thiểu (Least Squares)', context: 'Kỹ năng thực hành QG' },
  ],
  2: [
    { name: 'Thuyết Tương đối Hẹp: Biến đổi Lorentz, Co chiều dài, Giãn thời gian & Nghịch lý Sinh đôi', formula: 'x’ = γ(x - vt); Δs^2 = c^2 Δt^2 - Δr^2', context: 'Động học Tương đối tính IPhO' },
    { name: 'Động lực học Tương đối tính: Năng lượng – Động lượng Bốn chiều (Four-Vector) & Compton', formula: 'E^2 = (pc)^2 + (m_0 c^2)^2', context: 'Va chạm hạt & Phản ứng hạt nhân' },
    { name: 'Hiệu ứng Doppler Tương đối tính, Quang sai Tương đối tính & Tán xạ Photon', formula: 'f’ = f √((1-β)/(1+β))', context: 'Quang học tương đối tính' },
    { name: 'Lượng tử Ánh sáng, Bức xạ Vật đen Planck & Định luật Wien – Stefan-Boltzmann', formula: 'λ_max T = b; u(ν) ~ ν^3/(e^{hν/kT}-1)', context: 'Vật lí lượng tử sơ khởi' },
    { name: 'Mẫu Nguyên tử Bohr, Phổ Hiđrô, Tia X (Bremsstrahlung) & Thí nghiệm Franck-Hertz', formula: 'E_n = -13.6 Z^2/n^2 eV; λ_min = hc/(eU)', context: 'Vật lí nguyên tử IPhO' },
    { name: 'Lưỡng tính Sóng–Hạt De Broglie, Hệ thức Bất định Heisenberg & Giếng thế Schrödinger 1D', formula: 'Δx Δp ≥ ℏ/2; E_n = n^2 π^2 ℏ^2 / (2m L^2)', context: 'Cơ học lượng tử cơ bản' },
    { name: 'Hiệu ứng Đường hầm Lượng tử (Tunneling), Phân rã Alpha & Sao lùn trắng (Fermi Gas)', formula: 'Áp suất thoái hóa electron chặn suy sụp sao', context: 'Vật lí thiên văn IPhO' },
    { name: 'Vật lí Hạt nhân, Độ hụt khối, Phản ứng Phân hạch – Nhiệt hạch & Định luật Phóng xạ', formula: 'N(t) = N_0 e^{-λt}; Q = ∑ m_trước c^2 - ∑ m_sau c^2', context: 'Hạt nhân & Tuổi cổ vật' },
    { name: 'Thiên văn học & Vật lí Vũ trụ IPhO (Độ sáng Tuyệt đối, Hubble, Lỗ đen Schwarzschild)', formula: 'R_s = 2GM/c^2; v = H_0 d', context: 'Chủ đề kinh điển đề IPhO/APhO' },
    { name: 'Bất biến Đoạn nhiệt, Phương trình Hamilton-Jacobi & Ánh xạ Pha Cơ học', formula: 'Chứng minh chu kỳ dao động biến thiên chậm', context: 'Cơ học lý thuyết APhO' },
    { name: 'Phương trình Maxwell Đầy đủ dạng Vi-Tích phân, Dòng điện Dịch & Sóng Điện từ', formula: '∇×B = μ_0 J + μ_0 ε_0 ∂E/∂t', context: 'Điện từ trường tương đối' },
    { name: 'Ống dẫn sóng (Waveguide), Hiệu ứng Bề mặt (Skin Effect) & Tán xạ Điện từ Plasma', formula: 'δ = √(2/(ωμσ)); tần số cắt ω_p', context: 'Điện từ vật liệu APhO' },
    { name: 'Từ tính Vật chất (Nghịch từ, Thuận từ, Sắt từ), Siêu dẫn & Hiệu ứng Meissner', formula: 'Định luật Curie χ = C/T; dòng bền siêu dẫn', context: 'Vật lí vật chất ngưng tụ' },
    { name: 'Cơ học Thống kê: Phân bố Fermi-Dirac, Bose-Einstein & Hóa thế khí Lý tưởng', formula: 'f(E) = 1/(e^{(E-μ)/kT} ± 1)', context: 'Nhiệt học lượng tử IPhO' },
    { name: 'Quang học Phi tuyến, Laser (Bơm quang học, Phát xạ cảm ứng) & Giao thoa kế Fabry-Pérot', formula: 'Độ sắc nét Finesse & Điều kiện cộng hưởng hốc', context: 'Quang học hiện đại IPhO' },
    { name: 'Thí nghiệm Vật lí Thực nghiệm I: Đo Quang học (Chiết suất, Cách tử, Phân cực, Laser)', formula: 'Căn chỉnh đồng trục và đo vân giao thoa chính xác', context: 'Bài thi Thực nghiệm IPhO 5 giờ' },
    { name: 'Thí nghiệm Vật lí Thực nghiệm II: Điện – Từ – Bán dẫn (Oscilloscope, Lissajous, Hall)', formula: 'Đo độ lệch pha bằng hình Lissajous trên dao động ký', context: 'Thực hành Điện tử IPhO' },
    { name: 'Thí nghiệm Vật lí Thực nghiệm III: Cơ học – Nhiệt học – Chất lưu (Cân xoắn, Độ nhớt)', formula: 'Xác định hằng số ma sát/mômen quán tính qua giảm biên', context: 'Thực hành Cơ-Nhiệt IPhO' },
    { name: 'Kỹ thuật Xử lý Sai số Thực nghiệm IPhO: Sai số Truyền thẳng, Chi-Square & Linearization', formula: 'σ_f = √(∑ (∂f/∂x_i)^2 σ_{x_i}^2)', context: 'Bắt buộc đạt điểm tối đa thực hành' },
    { name: 'Kỹ thuật Giải tích Vector & Phương trình Vi phân Vật lí (Bessel, Chuỗi Fourier, Green)', formula: 'Tách biến phương trình sóng / nhiệt / Laplace', context: 'Toán lý cho đội tuyển IPhO' },
    { name: 'Vật lí Phi tuyến & Hỗn độn (Bifurcation, Logistics Map, Cân bằng động lực học)', formula: 'Tính chu kỳ nhân đôi & ổn định điểm dừng', context: 'Chủ đề hiện đại APhO' },
    { name: 'Thủy động lực học Dòng nhớt (Poiseuille), Số Reynolds & Sóng bề mặt Nước nông/sâu', formula: 'Q = π R^4 Δp / (8ηL); v_sóng = √(gh)', context: 'Chất lưu IPhO' },
  ],
};

// ============================================================================
// 4. HÓA HỌC CHUYÊN CẤP 3 (~810 chuyên đề)
// ============================================================================
const HOA_C3_CONCEPTS: Record<number, ConceptSeed[]> = {
  0: [
    { name: 'Cơ học Lượng tử Nguyên tử: Phương trình Schrödinger, Số lượng tử & Hàm sóng Orbital', formula: 'Hψ = Eψ; hàm bán kính R_{nl}(r) & cầu Y_{lm}', context: 'Hóa lượng tử IChO' },
    { name: 'Mô hình Hộp thế 1D/2D/3D (Particle in a Box) giải Phổ hấp thụ Hệ liên hợp Polyene', formula: 'ΔE = (2N+1) h^2 / (8 m L^2)', context: 'Đặc sản Hóa Lý IChO' },
    { name: 'Thuyết Orbital Phân tử (MO-LCAO), Giản đồ năng lượng phân tử 2 nguyên tử & Liên kết', formula: 'Bậc liên kết BO = ½(n_{b} - n_{ab})', context: 'Giải thích từ tính & phổ' },
    { name: 'Phổ Nguyên tử Hiđrô (Rydberg), Hiệu ứng Zeeman & Quy tắc Slater tính Z*', formula: '1/λ = R_H Z^2 (1/n_1^2 - 1/n_2^2)', context: 'Năng lượng ion hóa & Ái lực e' },
    { name: 'Nhiệt động học Hóa học I: Enthalpy ΔH, Định luật Hess & Nhiệt dung theo Nhiệt độ', formula: 'ΔH(T_2) = ΔH(T_1) + ∫ ΔC_p dT (Kirchhoff)', context: 'Nhiệt hóa học nâng cao' },
    { name: 'Nhiệt động học II: Entropy ΔS, Năng lượng Tự do Gibbs ΔG & Tiêu chuẩn Tự diễn biến', formula: 'ΔG° = ΔH° - TΔS° = -RT ln K', context: 'Chiều hướng phản ứng' },
    { name: 'Cân bằng Hóa học & Phương trình Van ’t Hoff (Ảnh hưởng T, P, Khí trơ)', formula: 'd(ln K)/dT = ΔH° / (RT^2)', context: 'Dịch chuyển cân bằng' },
    { name: 'Cân bằng Pha (Gibbs F = C - P + 2), Giản đồ Pha 1–2 Cấu tử & Clausius-Clapeyron', formula: 'Quy tắc đòn bẩy tính thành phần pha lỏng-hơi', context: 'Chưng cất đẳng phí & Eutectic' },
    { name: 'Dung dịch Lý tưởng (Định luật Raoult, Henry) & Tính chất Dung dịch Loãng (Áp suất thẩm thấu)', formula: 'ΔT_s = K_s m i; π = iCRT', context: 'Đo khối lượng phân tử & băng điểm' },
    { name: 'Động hóa học Hình thức: Phản ứng Bậc 0, 1, 2, n & Thời gian bán hủy t_{1/2}', formula: 'ln([A]/[A]_0) = -kt; 1/[A] - 1/[A]_0 = kt', context: 'Xác định bậc phản ứng' },
    { name: 'Cơ chế Phản ứng Phức tạp: Thuận nghịch, Song song, Nối tiếp & Xấp xỉ Trạng thái dừng (SSA)', formula: 'd[I]/dt ≈ 0; phương trình Michaelis-Menten enzyme', context: 'Động học cơ chế IChO' },
    { name: 'Phương trình Arrhenius, Thuyết Va chạm & Lý thuyết Trạng thái chuyển tiếp (Eyring)', formula: 'k = A e^{-E_a/(RT)}', context: 'Năng lượng hoạt hóa & Xúc tác' },
    { name: 'Điện hóa học I: Pin Galvanic, Phương trình Nernst & Thế khử chuẩn E°', formula: 'E = E° - (0.0592/n) log Q', context: 'Giản đồ Latimer & Frost' },
    { name: 'Điện hóa học II: Độ dẫn điện Dung dịch (Định luật Kohlrausch), Pin Nhiên liệu & Ăn mòn', formula: 'Λ_m = Λ_m° - K√C; chuẩn độ dẫn điện', context: 'Điện phân & Ứng dụng công nghiệp' },
    { name: 'Cân bằng Ion Trong Nước: Axit-Bazơ Đa nấc, Đệm, Thủy phân & Phương trình Proton (PBE)', formula: '[H+] + ∑[Cation] = [OH-] + ∑[Anion]', context: 'Tính pH chính xác tuyệt đối' },
    { name: 'Cân bằng Tạo Phức (β_i) & Cân bằng Kết tủa – Hòa tan (Tích số tan K_{sp})', formula: 'pH ảnh hưởng độ tan muối axit yếu & tạo phức NH₃/CN⁻', context: 'Hóa phân tích QG' },
    { name: 'Chuẩn độ Axit-Bazơ, Oxi hóa-Khử (Permanganat, Iod), Tạo phức (EDTA) & Kết tủa (Mohr/Volhard)', formula: 'Tính bước nhảy chuẩn độ & sai số chỉ thị', context: 'Bài toán chuẩn độ thực hành IChO' },
    { name: 'Phương pháp Phổ Hấp thụ Phân tử UV-Vis (Định luật Lambert-Beer) & Huỳnh quang', formula: 'A = ε · l · C (Tính đồng thời 2 chất qua 2 bước sóng)', context: 'Phân tích quang học' },
    { name: 'Phương pháp Tách Sắc ký (HPLC, GC, Sắc ký Trao đổi Ion) & Chiết Lỏng-Lỏng', formula: 'Hệ số phân bố K_D; độ phân giải cột N, HETP', context: 'Kỹ thuật tách phân tích' },
    { name: 'Hóa học Hạt nhân: Động học Phóng xạ, Chuỗi Phân rã Kế tiếp & Định tuổi Đồng vị', formula: 'A = λN; cân bằng thế kỷ đồng vị con', context: 'Hóa phóng xạ IChO' },
    { name: 'Hấp phụ Bề mặt (Đẳng nhiệt Langmuir, BET) & Hóa học Keo – Điện di', formula: 'θ = (K P) / (1 + K P)', context: 'Xúc tác dị thể & Bề mặt' },
    { name: 'Hóa Lý Thực nghiệm: Thiết kế Phép đo Nhiệt lượng kế, Động học Quang phổ & Xử lý Sai số', formula: 'Bù mất nhiệt ngoại suy đồ thị T(t)', context: 'Thực hành Hóa Lý IChO' },
  ],
  1: [
    { name: 'Tinh thể học Chất rắn: Mạng Bravais, Hệ số Xếp chặt (APF), Lỗ trống Tứ diện/Bát diện', formula: 'Cấu trúc NaCl, CsCl, ZnS, CaF₂, Perovskite; d_{hkl}', context: 'Nhiễu xạ tia X (Bragg 2d sinθ=nλ)' },
    { name: 'Chu trình Born–Haber, Năng lượng Mạng lưới Tinh thể (Kapustinskii) & Quy tắc Fajans', formula: 'Phân cực hóa cation & biến dạng anion', context: 'Độ bền muối ion và cộng hóa trị' },
    { name: 'Thuyết Trường Tinh thể (CFT) & Thuyết Trường Phối tử (LFT) cho Phức chất d-block', formula: 'Năng lượng tách Δ_O, Δ_t; dãy phổ hóa học & Jahn-Teller', context: 'Màu sắc & Từ tính phức chất' },
    { name: 'Đồng phân Phức chất (Hình học, Quang học), Cơ chế Thế phối tử (Hiệu ứng Trans) & Xúc tác', formula: 'Thuyết 18 electron trong phức cơ kim & phản ứng cộng oxi hóa', context: 'Hóa học phức chất & Cơ kim' },
    { name: 'Hóa học Phi kim s, p: Borane (Quy tắc Wade), Silicat, Photpho, Lưu huỳnh & Liên halogen', formula: 'Số cặp e khung xương (closo, nido, arachno)', context: 'Cấu trúc cụm nguyên tử Vô cơ' },
    { name: 'Hóa học Kim loại Chuyển tiếp (3d, 4d, 5d), Lantanit (Co Lantanit) & Cluster Kim loại', formula: 'Số oxi hóa bền Cr, Mn, Fe, Cu, Pt, Au trong môi trường pH', context: 'Tổng hợp vô cơ nâng cao' },
    { name: 'Hóa học Lập thể Hữu cơ (R/S, E/Z, Atropisomerism, Prochirality, Cram/Felkin-Anh)', formula: 'Lựa chọn mặt tấn công Re/Si vào carbonyl có tâm bất đối', context: 'Kiểm soát lập thể hữu cơ' },
    { name: 'Hiệu ứng Điện tử (I, M, Siêu liên hợp H), Tính Thơm (Hückel 4n+2, Möbius) & Siêu axit', formula: 'Định lượng độ axit/bazơ qua pK_a & phương trình Hammett', context: 'Cấu trúc và khả năng phản ứng' },
    { name: 'Cơ chế Thế Ái nhân SN1, SN2, SNi, Tham gia nhóm kề (NGP) & Tách E1, E2, E1cb', formula: 'Quy tắc Hofmann vs Zaitsev; nghịch chuyển cấu hình Walden', context: 'Cơ chế hữu cơ nền tảng' },
    { name: 'Hợp chất Carbonyl (Aldehyde, Ketone): Cộng ái nhân, Enolate, Aldol, Claisen, Mannich', formula: 'Kiểm soát Động học (LDA/-78°C) vs Nhiệt động', context: 'Tạo liên kết C-C kinh điển' },
    { name: 'Phản ứng Michael, Robinson Annulation, Stork Enamine & Tạo vòng 3–6 cạnh (Baldwin)', formula: 'Cộng 1,4 ái nhân mềm vs cộng 1,2 ái nhân cứng (HSAB)', context: 'Tổng hợp khung vòng hữu cơ' },
    { name: 'Phản ứng Tạo nối đôi C=C: Wittig, Horner-Wadsworth-Emmons, Julia, Peterson & Metathesis', formula: 'Ylide bền tạo (E)-alkene; Grubbs xúc tác Ru đóng vòng RCM', context: 'Chủ đề trọng tâm IChO' },
    { name: 'Phản ứng Ghép cặp Xúc tác Pd (Suzuki-Miyaura, Heck, Sonogashira, Stille, Buchwald-Hartwig)', formula: 'Oxi hóa cộng → Chuyển vị kim loại → Khử khép vòng', context: 'Giải Nobel trong đề IChO' },
    { name: 'Phản ứng Quanh vòng (Pericyclic): Woodward-Hoffmann, Diels-Alder [4+2], [2+2] & Sigmatropic', formula: 'Bảo toàn đối xứng Orbital HOMO/LUMO; Cope/Claisen [3,3]', context: 'Phản ứng đồng bộ lập thể' },
    { name: 'Chuyển vị Phân tử (Carbocation Wagner-Meerwein, Beckmann, Baeyer-Villiger, Curtius, Pinacol)', formula: 'Khả năng di chuyển nhóm thế trong chuyển vị', context: 'Suy luận cấu trúc hữu cơ' },
    { name: 'Hóa học Oxi hóa – Khử Hữu cơ Chọn lọc (Swern, Dess-Martin, Sharpless, Birch, DIBAL-H, NaBH₄/LiAlH₄)', formula: 'Epoxidation bất đối xứng Sharpless, OsO₄ dihydroxylation', context: 'Tổng hợp đa bước bảo vệ nhóm chức' },
    { name: 'Hợp chất Dị vòng Thơm (Pyridine, Pyrrole, Furan, Thiophene, Indole) & Tổng hợp Fischer/Hantzsch', formula: 'Định hướng thế ái điện tử (α/β) trên dị vòng giàu/nghèo e', context: 'Hóa dị vòng dược phẩm' },
    { name: 'Hóa Sinh hữu cơ: Cacbohiđrat (Anomer, Mutarotation), Axit Amin, Peptide (Merrifield) & Nucleoside', formula: 'Bảo vệ Fmoc/Boc tổng hợp chuỗi Peptide rắn', context: 'Hợp chất thiên nhiên' },
    { name: 'Chiến lược Tổng hợp Ngược (Retrosynthesis): Synthons, Umpolung (Đảo cực) & Nhóm Bảo vệ', formula: '1,3-Dithiane đảo cực carbonyl; nhóm bảo vệ TBDMS, THP, Bn', context: 'Thiết kế lộ trình tổng hợp toàn phần' },
    { name: 'Phổ Hồng ngoại (IR), Khối phổ Phân giải cao (HR-MS / M+1, M+2) & Phân mảnh McLafferty', formula: 'Quy tắc nitơ, độ bất bão hòa IHD & đồng vị ³⁵Cl/³⁷Cl, ⁷⁹Br/⁸¹Br', context: 'Giải mã cấu trúc từ phổ I' },
    { name: 'Phổ Cộng hưởng Từ Hạt nhân 1D/2D (1H-NMR, 13C-NMR, COSY, HSQC, HMBC, NOESY)', formula: 'Độ dịch chuyển hóa học δ, hằng số tách vạch J (Karplus) & cây tách bội', context: 'Giải mã cấu trúc từ phổ II' },
    { name: 'Thực hành Hữu cơ IChO: Kết tinh lại, Sắc ký lớp mỏng TLC, Chiết tách & Tổng hợp Etylen/Este', formula: 'Tính Rf sắc ký lớp mỏng & hiệu suất tổng hợp', context: 'Thực hành Hữu cơ IChO' },
  ],
};

// ============================================================================
// 5. SINH HỌC CHUYÊN CẤP 3 (~806 chuyên đề)
// ============================================================================
const SINH_C3_CONCEPTS: Record<number, ConceptSeed[]> = {
  0: [
    { name: 'Hóa sinh Protein: Cấu trúc bậc 1–4, Gấp cuộn Chaperone, Đường cong Ramachandran & Sắc ký', formula: 'pI (Điểm đẳng điện), SDS-PAGE & sắc ký ái lực', context: 'Sinh học phân tử IBO' },
    { name: 'Động học Enzyme: Michaelis–Menten, Lineweaver–Burk & Các loại Ức chế (Cạnh tranh/Không/Phi)', formula: 'v = V_{max}[S]/(K_m + [S]); K_m^{app}, V_{max}^{app}', context: 'Tính toán động học enzyme' },
    { name: 'Chuyển hóa Năng lượng I: Đường phân (Glycolysis), Chu trình Krebs & Chuỗi Truyền Electron Hô hấp', formula: 'Thế oxi hóa-khử tạo gradient H+ tổng hợp ATP Synthase', context: 'Hô hấp hiếu khí & Lên men' },
    { name: 'Chuyển hóa Năng lượng II: Quang hợp Pha Sáng (Z-scheme), Chu trình Calvin C3, C4 & CAM', formula: 'Rubisco: Carboxyl hóa vs Oxi hóa (Hô hấp sáng); giải phẫu Kranz', context: 'Sinh lý thực vật quang hợp' },
    { name: 'Cấu trúc Màng Sinh chất, Vận chuyển Qua màng (Kênh, Bơm Na+/K+ ATPase) & Thẩm thấu Thực vật', formula: 'Thế nước Ψ = Ψ_s + Ψ_p (MPa)', context: 'Trao đổi nước tế bào' },
    { name: 'Truyền tin Tế bào: Thụ thể GPCR, RTK, Kênh Ion, Chất truyền tin thứ hai (cAMP, IP3, Ca2+)', formula: 'Khuếch đại tín hiệu qua chuỗi Phosphoryl hóa Kinase', context: 'Tín hiệu nội bào' },
    { name: 'Chu kỳ Tế bào, Phức hệ Cyclin–CDK, Điểm kiểm soát (Checkpoints), Apoptosis & Ung thư (p53)', formula: 'Nguyên phân, Giảm phân & kiểm soát phân chia', context: 'Sinh học tế bào IBO' },
    { name: 'Tái bản ADN Prokaryote/Eukaryote, Telomerase, Sửa sai ADN (MMR, NER, BER) & Tái tổ hợp', formula: 'Mạch dẫn liên tục vs Mạch chậm Okazaki; giải bài tập đánh dấu ¹⁵N', context: 'Cơ chế di truyền phân tử I' },
    { name: 'Phiên mã, Cắt nối Intron-Exon (Alternative Splicing), Ribosome & Dịch mã Chính xác', formula: 'mũ 5’-G, đuôi poly-A & cơ chế kiểm soát chất lượng mARN', context: 'Cơ chế di truyền phân tử II' },
    { name: 'Điều hòa Biểu hiện Gen: Operon Lac/Trp (Prokaryote), Enhancer, Epigenetics & RNAi (miRNA/siRNA)', formula: 'Methyl hóa ADN & Acetyl hóa Histone kiểm soát phiên mã', context: 'Biểu hiện gen chuyên sâu' },
    { name: 'Kỹ thuật Sinh học Phân tử: PCR, RT-qPCR, Điện di Gel, Giải trình tự Sanger/NGS & CRISPR-Cas9', formula: 'Phân tích bản đồ cắt Enzyme giới hạn (Restriction Mapping) & Southern Blot', context: 'Công nghệ sinh học IBO' },
    { name: 'Giải phẫu & Sinh lý Thực vật: Mô Mạch gỗ/Mạch rây, Vận chuyển Đồng hóa, Hoocmôn & Quang chu kỳ', formula: 'Phytochrome P_r ↔ P_{fr}; Auxin, Gibberellin, ABA, Ethylene', context: 'Sinh lý thực vật nâng cao' },
    { name: 'Sinh lý Động vật I: Tim mạch (ECG, Wiggers, Luật Starling), Hô hấp (Đường cong phân ly O₂-Hb)', formula: 'Hiệu ứng Bohr dịch chuyển đường cong Hb; thể tích phổi', context: 'Tuần hoàn và Hô hấp' },
    { name: 'Sinh lý Động vật II: Tiêu hóa, Thận (Quai Henle Nhân ngược dòng, ADH, Aldosterone) & Nội tiết', formula: 'GFR = C_inulin; điều hòa trục Hạ đồi – Tuyến yên', context: 'Bài tiết & Điều hòa nội môi' },
    { name: 'Sinh lý Động vật III: Điện thế nghỉ – Hoạt động (Nernst/Goldman), Synapse, Cơ vân & Giác quan', formula: 'E_ion = (RT/zF) ln([ion]_out/[ion]_in)', context: 'Sinh lý thần kinh & Giác quan' },
    { name: 'Miễn dịch học: Miễn dịch Bẩm sinh, Thích ứng (Kháng thể Ig, MHC I/II, B/T-cell), ELISA & Vaccine', formula: 'Chọn lọc dòng vô tính (Clonal Selection) & Sắp xếp lại V(D)J', context: 'Miễn dịch học IBO' },
    { name: 'Sinh học Phát triển: Trục cơ thể (Hox genes, Bicoid), Cảm ứng Phôi & Tế bào gốc vạn năng', formula: 'Định hướng số phận tế bào qua nồng độ Morphogen', context: 'Phôi sinh học IBO' },
    { name: 'Vi sinh vật học: Sinh trưởng Vi khuẩn (Pha Lag-Log-Stationary), Virus (Lytic/Lysogenic) & Trao đổi Gen', formula: 'Biến nạp, Tải nạp, Tiếp hợp & Lập bản đồ gen vi khuẩn Hfr', context: 'Vi sinh vật QG/IBO' },
    { name: 'Giải phẫu So sánh & Mô học Thực-Động vật (Lát cắt thân/rễ/lá & Tiêu bản mô động vật)', formula: 'Phân biệt cấu tạo sơ cấp/thứ cấp cây 1-2 lá mầm', context: 'Thực hành giải phẫu IBO' },
    { name: 'Phân tích Dữ liệu Thí nghiệm Hóa sinh – Sinh lý & Tính toán Nồng độ / Pha loãng (Serial Dilution)', formula: 'Xác định hoạt độ riêng Enzyme (U/mg) & sai số đo quang', context: 'Kỹ năng phòng lab IBO' },
    { name: 'Tin sinh học Cơ sở (Bioinformatics): Căn gióng chuỗi (BLAST), Đọc khung đọc mở (ORF) & Cây phát sinh', formula: 'Phân tích trình tự ADN/Protein tìm đột biến bệnh lý', context: 'Chủ đề mới IBO' },
    { name: 'Đạo đức Sinh học (Bioethics) & Thiết kế Thí nghiệm Có đối chứng chuẩn xác', formula: 'Kiểm soát biến độc lập, biến phụ thuộc và nhiễu', context: 'Tư duy thực nghiệm IBO' },
  ],
  1: [
    { name: 'Di truyền học Menđen, Xác suất Chi-Square (χ²) & Phép lai Đa nhân tố', formula: 'χ² = ∑ (O - E)² / E kiểm định giả thuyết phân li', context: 'Kiểm định thống kê di truyền' },
    { name: 'Tương tác Gen (Bổ sung, Át chế, Cộng gộp) & Biện luận Tỉ lệ Biến dạng Đa cặp', formula: '9:7, 9:6:1, 9:3:4, 12:3:1, 15:1 và tích lũy định lượng', context: 'Di truyền không alen' },
    { name: 'Liên kết Gen, Hoán vị Gen (Morgan), Giao tử kép & Lập bản đồ di truyền 3 điểm', formula: 'Hệ số trùng hợp C = f_{đôi quan sát} / (f_1·f_2); Nhiễu (1 - C)', context: 'Bản đồ NST 3 gen IBO' },
    { name: 'Di truyền Liên kết Giới tính, Bất hoạt NST X (Thể Barr) & Di truyền Ngoài nhân (Ti thể/Lục lạp)', formula: 'Di truyền dòng mẹ (Maternal Inheritance) & Khảm X', context: 'Di truyền ngoài NST & X-linked' },
    { name: 'Đột biến Cấu trúc NST (Mất, Lặp, Đảo đoạn cận tâm/quanh tâm, Chuyển đoạn Robertson)', formula: 'Vòng bắt cặp giảm phân I tạo giao tử mất/thừa đoạn', context: 'Di truyền tế bào học' },
    { name: 'Đột biến Số lượng NST (Thể lệch bội 2n±1, Thể đa bội chẵn/lẻ) & Giảm phân Thể tứ bội', formula: 'Quy tắc hình chữ nhật / tam giác tìm tỉ lệ giao tử AAaa', context: 'Bài tập đa bội nâng cao' },
    { name: 'Di truyền Phả hệ Chuyên sâu: Bệnh Hiếm, Độ thấm không hoàn toàn (Penetrance) & Độ biểu hiện', formula: 'Định lý Bayes tính xác suất có điều kiện trong phả hệ phức tạp', context: 'Di truyền y học QG/IBO' },
    { name: 'Di truyền Quần thể I: Định luật Hardy-Weinberg cho 2–Nhiều Alen (ABO), Gen liên kết X', formula: 'p² + 2pq + q² = 1; q_đực = q_cái khi cân bằng qua nhiều thế hệ', context: 'Quần thể cân bằng di truyền' },
    { name: 'Di truyền Quần thể II: Giao phối gần (Hệ số cận huyết F), Chọn lọc, Đột biến, Di-nhập gen & Phiêu bạt', formula: 'H_t = H_0 (1 - 1/(2N))^t; trạng thái cân bằng đột biến–chọn lọc', context: 'Động học tiến hóa quần thể' },
    { name: 'Di truyền học Định lượng (Quantitative Genetics): Tính di truyền rộng/hẹp (H², h²)', formula: 'R = h² · S (Phương trình chọn giống Breeder)', context: 'Phân tích phương sai tính trạng liên tục' },
    { name: 'Tiến hóa I: Bằng chứng Tiến hóa, Thuyết Tiến hóa Tổng hợp Hiện đại & Chọn lọc Tự nhiên/Giới tính', formula: 'Chọn lọc ổn định, định hướng, phân hóa & lợi thế dị hợp tử', context: 'Cơ chế tiến hóa' },
    { name: 'Tiến hóa II: Hình thành Loài (Cùng khu vực/Khác khu vực, Đa bội hóa) & Đồng hồ Phân tử', formula: 'Cách li sinh sản trước hợp tử và sau hợp tử', context: 'Nguồn gốc các loài' },
    { name: 'Sinh học Hệ thống & Phát sinh Chủng loại (Phylogenetics / Cladistics): Nhóm Đơn ngành/Đa ngành', formula: 'Nguyên lý Tiết kiệm tối đa (Maximum Parsimony) dựng cây phát sinh', context: 'Biosystematics IBO' },
    { name: 'Phân loại học (Taxonomy) Vi khuẩn, Nguyên sinh vật, Nấm, Thực vật (Rêu–Dương xỉ–Hạt trần–Hạt kín)', formula: 'Xen kẽ thế hệ Thể giao tử (n) & Thể bào tử (2n)', context: 'Đa dạng giới thực vật' },
    { name: 'Phân loại Động vật Không xương sống & Có xương sống (Động vật thân mềm, Chân khớp, Dây sống)', formula: 'Khoang cơ thể (Acoelomate, Pseudocoelomate, Coelomate) & Khóa lưỡng phân', context: 'Thực hành định loại IBO' },
    { name: 'Tập tính học (Ethology): Tập tính Bẩm sinh/Học tập, Chọn lọc Thân thuộc (Hamilton rB > C)', formula: 'Thuyết trò chơi Tiến hóa (ESS: Hawk-Dove) & Thuyết Tín hiệu', context: 'Sinh học hành vi IBO' },
    { name: 'Sinh thái học Quần thể: Đường cong Tăng trưởng (Hàm mũ vs Logistic r-K), Bảng sống & Cấu trúc Tuổi', formula: 'dN/dt = rN(1 - N/K); mô hình cạnh tranh Lotka–Volterra', context: 'Động lực học quần thể' },
    { name: 'Sinh thái học Quần xã: Ổ sinh thái, Cạnh tranh Loại trừ (Gause), Cộng sinh & Diễn thế Sinh thái', formula: 'Chỉ số Đa dạng Shannon H’ = -∑ p_i ln p_i & Simpson', context: 'Đa dạng quần xã sinh vật' },
    { name: 'Sinh thái học Hệ sinh thái & Sinh quyển: Dòng năng lượng, Chu trình Sinh-Địa-Hóa (C, N, P)', formula: 'Sản lượng sơ cấp thô (GPP) & tinh (NPP = GPP - R)', context: 'Năng lượng & Chu trình vật chất' },
    { name: 'Sinh học Bảo tồn: Địa sinh học Đảo (MacArthur-Wilson), Hiệu ứng Rìa & Bảo tồn Quần thể nhỏ', formula: 'Vòng xoáy tuyệt chủng & Hành lang sinh thái', context: 'Bảo tồn đa dạng sinh học' },
    { name: 'Phân tích Ma trận Đặc điểm & Thực hành Giải phẫu Động vật Không xương sống / Thực vật', formula: 'Vẽ sơ đồ hoa, cắt lát thực vật & khóa định danh nhị phân', context: 'Thực hành Biosystematics IBO' },
    { name: 'Mô hình Toán Sinh thái – Di truyền & Xác suất Thống kê (t-test, ANOVA, Correlation)', formula: 'Đánh giá mức ý nghĩa thống kê p < 0.05 trong nghiên cứu sinh học', context: 'Phân tích số liệu IBO' },
  ],
};

// ============================================================================
// 6. XÃ HỘI & NGOẠI NGỮ CHUYÊN CẤP 3 (~816 chuyên đề)
// ============================================================================
const XH_NN_C3_CONCEPTS: Record<number, ConceptSeed[]> = {
  0: [
    { name: 'Bản chất Văn học: Nhận thức – Thẩm mỹ – Giáo dục & Đặc trưng Hình tượng Nghệ thuật', formula: 'Hiện thực đời sống khúc xạ qua tâm hồn nghệ sĩ', context: 'Lý luận văn học cốt lõi' },
    { name: 'Ngôn từ Nghệ thuật: Tính chính xác, Hàm súc, Đa nghĩa & Ngôn ngữ Lạ hóa', formula: 'Hình thức mang tính nội dung (Thi pháp học)', context: 'Bình luận ngôn ngữ văn chương' },
    { name: 'Phong cách Nghệ thuật, Cá tính Sáng tạo & Trào lưu / Khuynh hướng Văn học', formula: 'Cái nhìn mới mẻ tạo diễn ngôn riêng của tác giả', context: 'So sánh tác giả' },
    { name: 'Thi pháp Thơ trữ tình: Tứ thơ, Cấu tứ, Nhịp điệu, Nhãn tự & Khoảng lặng', formula: 'Mạch cảm xúc đối ứng với tổ chức hình ảnh', context: 'Phân tích thơ nâng cao' },
    { name: 'Văn học Dân gian & Văn học Trung đại: Bút pháp Ước lệ, Chí – Đạo – Tình & Truyện thơ Nôm', formula: 'Tinh thần nhân đạo từ Nguyễn Trãi, Nguyễn Du đến Hồ Xuân Hương', context: 'Văn học cổ điển' },
    { name: 'Thơ Mới 1932–1945, Thơ Kháng chiến & Thơ Hiện đại – Hậu hiện đại', formula: 'Biến chuyển cái Tôi cá nhân ↔ Cái Ta cộng đồng ↔ Triết lý đương đại', context: 'Tiến trình thơ Việt Nam' },
    { name: 'Tự sự học Hiện đại: Tình huống truyện, Điểm nhìn trần thuật, Giọng điệu & Chi tiết đắt', formula: 'Đa thanh (Polyphony) & Dòng ý thức trong truyện ngắn – tiểu thuyết', context: 'Phân tích văn xuôi QG' },
    { name: 'Thể Ký (Bút ký, Tùy bút, Phóng sự) & Kịch bản Văn học (Xung đột kịch – Đối thoại)', formula: 'Chất trữ tình hòa quyện chính luận trong tùy bút', context: 'Ký và Kịch chuyên sâu' },
    { name: 'Tiếp nhận Văn học, Đồng sáng tạo & Chân trời Chờ đợi của Người đọc (Jauss - Iser)', formula: 'Khoảng trống nghệ thuật mời gọi liên tưởng bạn đọc', context: 'Lý thuyết tiếp nhận QG' },
    { name: 'Nghị luận Xã hội Chuyên sâu: Triết lý Nhân sinh, Văn hóa số & Phản biện Đa chiều', formula: 'Bàn luận chiều sâu, phản đề sắc bén & chuyển hóa nhận thức', context: 'Bài thi NLXH 8 điểm QG' },
    { name: 'Nghị luận về một Nhận định Lý luận Văn học (Chứng minh + Mở rộng + Đối thoại)', formula: 'Giải mã thuật ngữ lý luận → Đối chiếu tác phẩm đa thời đại', context: 'Câu 12 điểm đề QG' },
  ],
  1: [
    { name: 'Lịch sử Thế giới Cổ – Trung đại & Các cuộc Cách mạng Tư sản (Anh, Pháp, Mỹ)', formula: 'Quy luật chuyển hóa hình thái kinh tế - xã hội', context: 'Sử thế giới cận đại' },
    { name: 'Cách mạng Công nghiệp I–II–III–IV & Phong trào Công nhân – Quốc tế Cộng sản', formula: 'Tác động kỹ thuật tới cơ cấu giai cấp và quan hệ quốc tế', context: 'Kinh tế - xã hội hiện đại' },
    { name: 'Chiến tranh Thế giới Thứ nhất (1914–1918), Cách mạng Tháng Mười 1917 & Trật tự Versailles', formula: 'Mâu thuẫn phân chia thuộc địa dẫn tới tái cấu trúc thế giới', context: 'Cục diện đầu thế kỷ XX' },
    { name: 'Giữa 2 Cuộc Thế chiến: Khủng hoảng 1929–1933, New Deal, Chủ nghĩa Phát xít & Thế chiến II', formula: 'Nguyên nhân thất bại của chính sách xoa dịu Munich', context: 'Chiến tranh Thế giới II' },
    { name: 'Trật tự Hai cực Ianta, Chiến tranh Lạnh (1947–1991) & Thế giới Đa cực sau 1991', formula: 'Chiến lược đối đầu Đông-Tây và sự hình thành các khối ASEAN, EU', context: 'Quan hệ quốc tế 1945–Nay' },
    { name: 'Văn minh Đại Việt, Truyền thống Đấu tranh Ngoại xâm (Lý, Trần, Lê Sơ, Tây Sơn)', formula: 'Nghệ thuật "lấy yếu thắng mạnh", "lấy ít địch nhiều", ngoại giao hòa hiếu', context: 'Sử Việt Nam cổ trung đại' },
    { name: 'Việt Nam 1858–1930: Cuộc Kháng chiến chống Pháp, Khuynh hướng Cứu nước & Hội nghị 1930', formula: 'Chuyển biến từ yêu nước phong kiến → tư sản → vô sản', context: 'Khủng hoảng và Bước ngoặt 1930' },
    { name: 'Việt Nam 1930–1945: Các cao trào 30-31, 36-39, Chuyển hướng 39-45 & Cách mạng Tháng Tám', formula: 'Kết hợp đấu tranh chính trị + vũ trang chớp thời cơ Tổng khởi nghĩa', context: 'Nghệ thuật chỉ đạo chiến lược' },
    { name: 'Kháng chiến chống Pháp (1945–1954): Ngoại giao 45-46, Việt Bắc, Biên giới & Điện Biên Phủ', formula: 'Thế trận chiến tranh nhân dân và thắng lợi trên bàn đàm phán Giơ-ne-vơ', context: 'Kháng chiến 9 năm' },
    { name: 'Kháng chiến chống Mỹ (1954–1975): Đồng khởi, Chiến tranh Đặc biệt/Cục bộ/VN hóa & Paris 1973', formula: 'Đánh thắng từng bước → Tiến lên đánh đổ hoàn toàn Mùa Xuân 1975', context: 'Chống Mỹ cứu nước' },
    { name: 'Việt Nam 1975–Nay: Bảo vệ Biên giới, Đổi mới 1986, Kinh tế Thị trường & Hội nhập Quốc tế', formula: 'Từ đổi mới tư duy kinh tế đến đa phương hóa ngoại giao', context: 'Sử Việt Nam hiện đại' },
  ],
  2: [
    { name: 'Địa lí Tự nhiên Đại cương: Chuyển động Trái Đất, Khí quyển, Thủy quyển, Kiến tạo mảng', formula: 'Hoàn lưu gió mùa, dòng biển, quy luật địa đới & phi địa đới', context: 'Nền tảng Địa lí tự nhiên' },
    { name: 'Địa lí Tự nhiên Việt Nam: Địa hình, Khí hậu Nhiệt đới Ẩm Gió mùa & Phân hóa 3 Miền', formula: 'Tác động gió mùa Đông Bắc/Tây Nam + Hiệu ứng Phơn + Đai cao', context: 'Chuyên đề tự nhiên trọng tâm QG' },
    { name: 'Địa lí Dân cư, Đô thị hóa, Chuyển dịch Cơ cấu Kinh tế & Lao động Việt Nam', formula: 'Cơ cấu dân số vàng, mật độ & nâng cao chất lượng nguồn nhân lực', context: 'Địa lí dân cư xã hội' },
    { name: 'Các Ngành Kinh tế Trọng điểm: Nông nghiệp Xanh, Công nghiệp Chế biến & Dịch vụ Biển', formula: 'Chuỗi giá trị nông sản, năng lượng tái tạo & hạ tầng logistics', context: 'Địa lí kinh tế ngành' },
    { name: 'Phân tích 7 Vùng Kinh tế & Các Vùng Kinh tế Trọng điểm / Hành lang Kinh tế Việt Nam', formula: 'Thế mạnh tự nhiên – KT-XH – Thách thức BĐKH từng vùng', context: 'Địa lí các vùng kinh tế' },
    { name: 'Kỹ thuật Biểu đồ, Tính toán Bảng số liệu & Khai thác Atlat Địa lí Tổng hợp', formula: 'Chọn đúng biểu đồ, tính tốc độ tăng trưởng, cán cân & bình luận số liệu', context: 'Thực hành Địa lí QG' },
    { name: 'IGeO Written Response Test (WRT) I: Biến đổi Khí hậu, Thiên tai & Khủng hoảng Tài nguyên', formula: 'Mitigation vs Adaptation strategies; Carbon budget & Water stress', context: 'Chủ đề 1–2 Olympic IGeO' },
    { name: 'IGeO Written Response Test (WRT) II: Đô thị hóa Bền vững, Toàn cầu hóa & Địa chính trị', formula: 'Transit-Oriented Development (TOD), Sponge Cities & Gentrification', context: 'Chủ đề 3–4 Olympic IGeO' },
    { name: 'IGeO Multimedia Test (MMT): Đọc Ảnh Viễn thám, GIS, Bản đồ Địa hình & Mô hình Thiên tai', formula: 'NDVI, false-color satellite imagery, contour & cross-section analysis', context: 'Bài thi trắc nghiệm đa phương tiện IGeO' },
    { name: 'IGeO Fieldwork (Khảo sát Thực địa): Quan sát, Phỏng vấn, Vẽ Bản đồ Sử dụng đất & Báo cáo', formula: 'Land-use transect mapping, SWOT urban planning & academic English defense', context: 'Bài thi thực địa IGeO' },
    { name: 'Địa lí Kinh tế Thế giới (Mỹ, EU, Nhật, Trung Quốc, ASEAN) & Biển đảo Chủ quyền Việt Nam', formula: 'Phát triển kinh tế biển đảo gắn liền quốc phòng an ninh Biển Đông', context: 'Tổng hợp Địa lí quốc tế & Việt Nam' },
  ],
  3: [
    { name: 'Lexico-Grammar C2 (CPE): Rare Collocations, Binomials, Phrasal Verbs & Academic Register', formula: 'Precision of connotation, fixed phrases & multi-word idioms', context: 'Use of English HSG Quốc gia' },
    { name: 'Advanced Grammar C2: Full Inversion, Subjunctive, Cleft, Participle & Concession Clauses', formula: 'Were/Should/Had Inversion; Adj + as/though S + V; Nominalization', context: 'Cấu trúc câu phức tạp CPE' },
    { name: 'Word Formation C2 & Key Word Transformation (Paraphrase đa tầng giữ nguyên nghĩa)', formula: 'Prefixes/suffixes biến đổi từ loại + 3–8 words limit transformation', context: 'Cấu tạo từ & Viết lại câu QG' },
    { name: 'Reading CPE I: Gapped Text (Paragraph Cohesion) & Multiple Matching tốc độ cao', formula: 'Tracking anaphora/cataphora, discourse shifts & synonym chains', context: 'Đọc hiểu QG Part 2-3' },
    { name: 'Reading CPE II: Open Cloze, Guided Cloze & Inference / Rhetorical Analysis', formula: 'Ellipsis, auxiliary substitution, tone, irony & implicit argument', context: 'Đọc hiểu suy luận sâu' },
    { name: 'Writing C2 I: Graph/Chart Report (Multi-chart Comparison) & Summary Writing (100–120 words)', formula: 'Trend synthesis without data dumping; concise non-copied summary', context: 'Viết báo cáo và tóm tắt QG' },
    { name: 'Writing C2 II: Argumentative Essay (300–350 words) với Concession, Rebuttal & Hedging', formula: 'Thesis → Nuanced body paragraphs → Counter-argument rebuttal', context: 'Bài luận 350 từ QG' },
    { name: 'Academic Listening Note-taking (Distractors, Gap-fill, Speaker Attitude) & 5-Min Speaking', formula: 'Structured 5-minute speech with signposting & counter-response', context: 'Nghe và Nói kỳ thi Quốc gia' },
    { name: 'IOL (International Linguistics Olympiad) I: Phonology, Morphophonemics & Sound Laws', formula: 'Allophones, Vowel Harmony, Assimilation & Grimm’s Law reconstruction', context: 'Ngữ âm & Âm vị học IOL' },
    { name: 'IOL II: Morphology, Syntax & Non-Decimal Numeral Systems (Vigesimal, Body-counting)', formula: 'Agglutinative affixes, Ergative-Absolutive alignment & base-20/12 arithmetic', context: 'Hình thái – Cú pháp – Số đếm IOL' },
    { name: 'IOL III: Writing Systems Decipherment (Abugida, Syllabary, Logograms) & Semantics', formula: 'Frequency matching, kinship systems & historical cognate reconstruction', context: 'Giải mã chữ viết & Ngữ nghĩa IOL' },
  ],
};

export function enrichSpecializedCap3Defs(
  toanDef: SpecSectionDef,
  scienceDefs: SpecSectionDef[],
): SpecSectionDef[] {
  const expandedToan: SpecSectionDef = {
    ...toanDef,
    description:
      'Hệ thống toàn diện 1.000+ chuyên đề Toán chuyên Cấp 3 (HSG Quốc gia VMO, TST & Đội tuyển Quốc tế IMO) chia theo đúng 8 phân môn cốt lõi.',
    subjects: toanDef.subjects.map((sub, idx) => ({
      ...sub,
      topics: makeExpandedTopics(
        sub.topics,
        `Toán C3 · Mảng ${idx + 1}`,
        'VMO & IMO',
        TOAN_C3_CONCEPTS[idx] ?? TOAN_C3_CONCEPTS[0],
        TRACKS_8,
      ),
    })),
  };

  const expandedSciences = scienceDefs.map((sec) => {
    let conceptMap: Record<number, ConceptSeed[]> = TIN_C3_CONCEPTS;
    let prefixBase = 'Tin C3';
    if (sec.id === 'chuyen-c3-ly') {
      conceptMap = LY_C3_CONCEPTS;
      prefixBase = 'Lí C3';
    } else if (sec.id === 'chuyen-c3-hoa') {
      conceptMap = HOA_C3_CONCEPTS;
      prefixBase = 'Hóa C3';
    } else if (sec.id === 'chuyen-c3-sinh') {
      conceptMap = SINH_C3_CONCEPTS;
      prefixBase = 'Sinh C3';
    } else if (sec.id === 'chuyen-c3-xa-hoi-ngoai-ngu') {
      conceptMap = XH_NN_C3_CONCEPTS;
      prefixBase = 'XH-NN C3';
    }

    return {
      ...sec,
      subjects: sec.subjects.map((sub, idx) => {
        const baseConcepts = conceptMap[idx] ?? conceptMap[0];
        const concepts: ConceptSeed[] =
          sec.subjects.length === 2
            ? [
                ...baseConcepts,
                ...baseConcepts.map((c) => ({ ...c, name: `${c.name} — Thực nghiệm & Định lượng nâng cao` })),
                ...baseConcepts.map((c) => ({ ...c, name: `${c.name} — Cấu trúc Phức hợp & Liên môn` })),
              ]
            : sec.subjects.length === 3
              ? [
                  ...baseConcepts,
                  ...baseConcepts.map((c) => ({ ...c, name: `${c.name} — Mô hình Hóa & Đề thi Quốc tế` })),
                ]
              : [
                  ...baseConcepts,
                  ...baseConcepts.map((c) => ({ ...c, name: `${c.name} — So sánh Chuyên sâu & Thực hành Đề` })),
                  ...baseConcepts.map((c) => ({ ...c, name: `${c.name} — Mở rộng Học thuật & Vận dụng` })),
                ];

        return {
          ...sub,
          topics: makeExpandedTopics(
            sub.topics,
            `${prefixBase} · Phần ${idx + 1}`,
            sub.subtitle.includes('Quốc tế') || sec.id !== 'chuyen-c3-xa-hoi-ngoai-ngu'
              ? 'HSG Quốc gia & Quốc tế'
              : 'HSG Quốc gia & Olympic',
            concepts,
            TRACKS_8,
          ),
        };
      }),
    };
  });

  return [expandedToan, ...expandedSciences];
}
