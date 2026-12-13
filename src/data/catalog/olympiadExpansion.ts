import { expandCurriculumMatrix, type GeneratedTopicItem } from './topicExpander';

interface ConceptSeed {
  name: string;
  formula: string;
  context: string;
}

export interface OlympiadDivSpec {
  title: string;
  subtitle: string;
  description: string;
  topics: GeneratedTopicItem[];
}

export interface OlympiadCompSpec {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  divisions: OlympiadDivSpec[];
}

const UNI_MATH_TRACKS_5 = [
  {
    angle: 'Nền tảng Định lý, Tiên đề & Bổ đề Cốt lõi',
    focusSummary: 'Phân tích chặt chẽ định nghĩa, điều kiện giả thiết và chuỗi bổ đề nền tảng.',
    skillPoint: 'Chứng minh rõ ràng từng bước từ cấu trúc đại số/giải tích chuẩn',
    pitfallPoint: 'Ngộ nhận tính giao hoán ma trận, tính liên tục hoặc hội tụ đều',
  },
  {
    angle: 'Kỹ thuật Biến đổi Sơ cấp kết hợp Công cụ Cao cấp',
    focusSummary: 'Kết hợp khéo léo tính toán tinh gọn với định lý phổ, vết hoặc chuỗi hàm.',
    skillPoint: 'Lựa chọn biểu diễn ma trận/hàm số tối ưu rút ngắn 50% phép biến đổi',
    pitfallPoint: 'Bỏ sót nghiệm suy biến khi nhân tử ma trận không khả nghịch',
  },
  {
    angle: 'Phân dạng Bài toán Điển hình & Kỹ thuật Bất biến',
    focusSummary: 'Hệ thống hóa các mẫu bài kinh điển trong ngân hàng đề thi đại học.',
    skillPoint: 'Nhận diện bất biến hạng, dấu định thức, trị riêng hoặc hàm Lyapunov',
    pitfallPoint: 'Sai dấu khi khai triển định thức hoặc chuyển đổi giữa trường R và C',
  },
  {
    angle: 'Bài tập Phân hóa Đề thi Chính thức & Chọn Đội tuyển',
    focusSummary: 'Luyện chiến thuật xử lý các câu hỏi phân hóa điểm tối đa.',
    skillPoint: 'Xây dựng phản ví dụ đối chiếu hoặc chứng minh chặt chẽ cho trường hợp tổng quát n chiều',
    pitfallPoint: 'Quy nạp thiếu bước kiểm tra n=1, n=2 hoặc quên chuẩn hóa không gian con',
  },
  {
    angle: 'Mở rộng Nghiên cứu, Phản ví dụ & Tổng quát hóa n Chiều',
    focusSummary: 'Khảo sát ranh giới đúng của định lý khi nới lỏng điều kiện giả thiết.',
    skillPoint: 'Phân biệt rõ điều kiện cần và đủ trong trường hữu hạn, không gian vô hạn chiều',
    pitfallPoint: 'Áp dụng định lý hữu hạn chiều (Bolzano-Weierstrass) lên không gian Banach vô hạn chiều',
  },
];

const STEM_UNI_TRACKS_5 = [
  {
    angle: 'Cơ sở Lý thuyết & Thuật toán / Phương trình Chuẩn',
    focusSummary: 'Nắm vững nguyên lý hoạt động, mô hình toán học và điều kiện biên.',
    skillPoint: 'Thiết lập đúng mô hình và chứng minh tính đúng đắn / độ phức tạp',
    pitfallPoint: 'Sai điều kiện khởi tạo, tràn số hoặc vi phạm điều kiện bảo toàn',
  },
  {
    angle: 'Tối ưu hóa Kỹ thuật & Xử lý Trường hợp Biên (Edge Cases)',
    focusSummary: 'Cải tiến độ phức tạp hoặc độ chính xác phép giải trong điều kiện giới hạn ngặt.',
    skillPoint: 'Phát hiện nút thắt hiệu năng và áp dụng cấu trúc tối ưu / xấp xỉ chính xác',
    pitfallPoint: 'Bỏ sót trạng thái suy biến, đồ thị rời rạc hoặc sai số đo thực nghiệm',
  },
  {
    angle: 'Mô hình Hóa Bài toán Thực chiến & Liên chuyên đề',
    focusSummary: 'Chuyển đổi đề bài phức hợp thành cấu trúc giải thuật / hệ phương trình chuẩn.',
    skillPoint: 'Kết nối đa kỹ năng giải quyết bài toán tổng hợp tốc độ cao',
    pitfallPoint: 'Chọn sai mô hình chuẩn hóa khiến hệ thống mất tính khả giải',
  },
  {
    angle: 'Chiến thuật Thi đấu Đạt huy chương & Quản trị Thời gian',
    focusSummary: 'Luyện kỹ năng phân bổ điểm thành phần (subtasks) và kiểm tra chéo đáp số.',
    skillPoint: 'Viết lời giải mạch lạc / code sạch không bug trong áp lực thời gian thi đấu',
    pitfallPoint: 'Mất thời gian quá mức cho một câu phụ bỏ lỡ phần điểm chắc chắn',
  },
  {
    angle: 'Tổng hợp Đề thi Khu vực – Quốc tế & Mở rộng Hiện đại',
    focusSummary: 'Cập nhật xu hướng ra đề mới nhất của các kỳ thi Olympic Sinh viên quốc tế.',
    skillPoint: 'Tiếp cận nhanh định dạng đề mở, thực nghiệm mô phỏng hoặc tương tác',
    pitfallPoint: 'Chỉ học mẹo giải cũ mà không hiểu bản chất phương pháp mới',
  },
];

const STEM_UNI_TRACKS_6 = [
  ...STEM_UNI_TRACKS_5,
  {
    angle: 'Phân tích Phản ví dụ, Bẫy Đề thi & Chuyên đề Mở rộng Quốc tế',
    focusSummary: 'Tổng hợp các lỗi sai kinh điển và biến thể mở rộng tiệm cận chuẩn thi quốc tế.',
    skillPoint: 'Kiểm chứng tính hợp lệ giả thiết, cận biên và thiết kế ca kiểm thử đối chiếu',
    pitfallPoint: 'Rơi vào bẫy trường hợp suy biến hoặc áp dụng công thức vượt miền xác định',
  },
];

function crossConcepts(
  baseList: ConceptSeed[],
  modifiers: string[],
  targetCount: number,
): ConceptSeed[] {
  const result: ConceptSeed[] = [];
  for (const mod of modifiers) {
    for (const item of baseList) {
      if (result.length >= targetCount) return result;
      result.push({
        name: mod ? `${item.name} — ${mod}` : item.name,
        formula: item.formula,
        context: item.context,
      });
    }
  }
  return result.slice(0, targetCount);
}

// ============================================================================
// 1. OLYMPIC TOÁN SINH VIÊN (OTSV) — ~2.020 CHUYÊN ĐỀ (BẢNG B >= 1.010, BẢNG A >= 1.010)
// ============================================================================
const OTSV_ALGEBRA_B_SEEDS: ConceptSeed[] = [
  { name: 'Định thức cấp n: Khai triển Laplace & Truy hồi tuyến tính', formula: 'D_n = a D_{n-1} + b D_{n-2}', context: 'Định thức OTSV Bảng B' },
  { name: 'Định thức Vandermonde, Cauchy & Ma trận Xoay vòng (Circulant)', formula: '∏_{1≤i<j≤n} (x_j - x_i); nghiệm e^{2kπi/n}', context: 'Định thức đặc biệt' },
  { name: 'Phương pháp Viền Ma trận (Bordering) & Ma trận có phần tử a_{ij} = x_i + y_j', formula: 'det(A + uv^T) = det(A)(1 + v^T A^{-1} u)', context: 'Bổ đề Matrix Determinant' },
  { name: 'Định thức Ma trận Đối xứng Lệch (Skew-Symmetric) & Khối Tam giác', formula: 'det(A^T) = (-1)^n det(A) = 0 khi n lẻ', context: 'Định thức phản đối xứng' },
  { name: 'Lũy thừa Ma trận A^n bằng Tách lũy linh N & Đa thức Triệt tiêu', formula: 'A = B + N (BN=NB, N^k=0); A^2 - pA + qI = 0', context: 'Tính A^n Bảng B' },
  { name: 'Ma trận Hạng 1 (u v^T), Ma trận Lũy đẳng (A^2 = A) & Đối hợp (A^2 = I)', formula: 'tr(A) = rank(A) cho ma trận lũy đẳng', context: 'Cấu trúc ma trận đặc biệt' },
  { name: 'Nghịch đảo Ma trận A^{-1}, Định lý Cayley–Hamilton & Đa thức ma trận P(A)', formula: 'χ_A(A) = 0; tìm A^{-1} không dùng phần phụ đại số', context: 'Đa thức đặc trưng' },
  { name: 'Hạng của Ma trận (Rank), Bất đẳng thức Sylvester & Frobenius', formula: 'r(AB) + r(BC) ≤ r(B) + r(ABC); r(A^T A) = r(A)', context: 'Chứng minh bất đẳng thức hạng' },
  { name: 'Hệ Phương trình Tuyến tính, Khử Gauss–Jordan & Hệ Cramer Tham số', formula: 'det(A) = 0 ⇔ ker(A) ≠ {0}', context: 'Giải & biện luận hệ' },
  { name: 'Không gian Véc-tơ R^n, Độc lập Tuyến tính, Cơ sở, Số chiều & Công thức Grassmann', formula: 'dim(U+W) = dim U + dim W - dim(U∩W)', context: 'Không gian con' },
  { name: 'Ánh xạ Tuyến tính f: V → W, Hạt nhân Ker(f), Ảnh Im(f) & Định lý Hạng–Số chiều', formula: 'dim Ker(f) + dim Im(f) = dim V', context: 'Cấu trúc ánh xạ tuyến tính' },
  { name: 'Trị riêng, Véc-tơ riêng, Vết (Trace) tr(AB)=tr(BA) & Chéo hóa Ma trận Thực', formula: 'tr(A^k) = ∑ λ_i^k; det(A) = ∏ λ_i', context: 'Phổ và Vết Bảng B' },
  { name: 'Ma trận Giao hoán AB = BA, AB - BA = I & Bất khả năng trên Trường R/C', formula: 'tr(AB - BA) = 0 ≠ tr(I) = n', context: 'Vết giải bài toán giao hoán' },
  { name: 'Đa thức Một biến: Phép chia Euclid, Bézout, Sơ đồ Horner & Nội suy Lagrange', formula: 'P(x) = ∑ y_k ∏_{j≠k} (x-x_j)/(x_k-x_j)', context: 'Đa thức OTSV Bảng B' },
  { name: 'Hệ thức Vi-ét bậc cao, Tổng lũy thừa Newton & Đa thức Bội nghiệm (P(a)=P’(a)=0)', formula: 'S_k + a_1 S_{k-1} + ... + k a_k = 0', context: 'Nghiệm bội và Newton sums' },
  { name: 'Nghiệm Phức Đa thức, Định lý D’Alembert–Gauss & Căn bậc n của Đơn vị ω_k', formula: '∑_{k=0}^{n-1} ω^{km} = n[n|m]', context: 'Đa thức trên trường C' },
  { name: 'Đa thức Hệ số Nguyên Z[x], Bổ đề P(a)-P(b) ⋮ (a-b) & Tiêu chuẩn Eisenstein', formula: 'p | a_i, p ∤ a_n, p^2 ∤ a_0', context: 'Tính bất khả quy Q[x]' },
  { name: 'Dạng Toàn phương, Tiêu chuẩn Sylvester Xác định Dương & Định lý Quán tính', formula: 'Δ_k > 0 ∀k=1..n ⇔ A xác định dương', context: 'Dạng song tuyến tính' },
  { name: 'Không gian Euclid, Bất đẳng thức Cauchy–Schwarz, Trực giao hóa Gram–Schmidt', formula: 'det(Gram(v_1,...,v_n)) ≥ 0', context: 'Tích vô hướng và Định thức Gram' },
  { name: 'Ứng dụng Tổ hợp của Đại số Tuyến tính: Đồ thị, Bật tắt đèn F_2 & Đếm trên Bảng', formula: 'Hạng ma trận trên F_2 & định thức ma trận kề', context: 'Đại số tổ hợp Bảng B' },
  { name: 'Hệ Phương trình Đa thức & Bất đẳng thức Ma trận (Hadamard, Schur-Horn sơ cấp)', formula: '|det(A)| ≤ ∏ ||a_i||_2', context: 'Tổng hợp Đại số OTSV Bảng B' },
];

const OTSV_ANALYSIS_B_SEEDS: ConceptSeed[] = [
  { name: 'Dãy số Thực Đơn điệu bị chặn & Định lý Stolz–Cesàro (0/0 và ∞/∞)', formula: 'lim x_n/y_n = lim (x_{n+1}-x_n)/(y_{n+1}-y_n)', context: 'Giới hạn dãy OTSV Bảng B' },
  { name: 'Dãy Truy hồi Tuyến tính – Phi tuyến x_{n+1} = f(x_n) & Điểm bất động Banach', formula: '|f’(x)| ≤ q < 1 ⇒ tồn tại duy nhất lim x_n = L', context: 'Hội tụ dãy hàm co' },
  { name: 'Kỹ thuật Sai phân Rút gọn (Telescoping), Đánh giá Tốc độ Hội tụ lim n^α(x_n - L)', formula: 'Khai triển Taylor tìm hằng số bất biến C', context: 'Tốc độ hội tụ dãy số' },
  { name: 'Chuỗi số Dương, Tiêu chuẩn D’Alembert, Cauchy, Raabe–Duhamel & Tích phân', formula: 'lim n(u_n/u_{n+1} - 1) > 1 ⇒ hội tụ', context: 'Chuỗi số OTSV Bảng B' },
  { name: 'Chuỗi Đan dấu (Leibniz), Tiêu chuẩn Dirichlet – Abel & Sắp xếp lại Chuỗi (Riemann)', formula: 'Tổng từng phần S_n bị chặn & a_n ↓ 0', context: 'Hội tụ có điều kiện' },
  { name: 'Tính Liên tục Đều (Uniform Continuity), Bổ đề Heine–Cantor & Định lý Bolzano–Darboux', formula: 'Hàm liên tục trên đoạn đóng [a, b] liên tục đều', context: 'Hàm liên tục một biến' },
  { name: 'Định lý Rolle, Lagrange (MVT), Cauchy & Bài toán Đếm Nghiệm Đạo hàm cấp cao', formula: 'f(x)=0 có k nghiệm ⇒ f’(x)=0 có ≥ k-1 nghiệm', context: 'Ứng dụng Rolle-Lagrange' },
  { name: 'Khai triển Taylor–Maclaurin phần dư Peano & Lagrange; Ứng dụng tính Giới hạn 0/0', formula: 'f(x) = ∑ f^{(k)}(0)x^k/k! + o(x^n)', context: 'Giới hạn hàm số nâng cao' },
  { name: 'Khảo sát Hàm Lồi f’’(x) ≥ 0, Tiếp tuyến cực trị & Bất đẳng thức Jensen – Karamata', formula: 'f(∑ λ_i x_i) ≤ ∑ λ_i f(x_i)', context: 'Hàm lồi giải tích' },
  { name: 'Tích phân Xác định không có Nguyên hàm Sơ cấp: Đối xứng, Chu kỳ & Đổi biến Vua', formula: '∫_a^b f(x)dx = ∫_a^b f(a+b-x)dx', context: 'Kỹ thuật tích phân Bảng B' },
  { name: 'Tổng Tích phân Riemann lim (1/n) ∑ f(k/n) & Kẹp Tích phân tính Giới hạn Tổng', formula: '∫_0^1 f(x)dx = lim_{n→∞} (1/n) ∑_{k=1}^n f(k/n)', context: 'Giới hạn tổng hữu tỉ' },
  { name: 'Tích phân Từng phần Lặp, Công thức Giảm bậc I_n & Khai triển Chuỗi Tích phân', formula: '∫_0^{π/2} sin^n x dx (Công thức Wallis)', context: 'Hệ thức truy hồi tích phân' },
  { name: 'Tích phân Suy rộng loại I & II: Hội tụ Tuyệt đối, Dirichlet–Abel & Tích phân Frullani', formula: '∫_0^∞ (f(ax)-f(bx))/x dx = (f(∞)-f(0))ln(b/a)', context: 'Tích phân suy rộng Bảng B' },
  { name: 'Hàm Gamma Γ(s), Beta B(p,q) & Tích phân Dirichlet ∫_0^∞ (sin x)/x dx = π/2', formula: 'Γ(z)Γ(1-z) = π / sin(πz)', context: 'Tích phân Euler' },
  { name: 'Đạo hàm dưới Dấu Tích phân (Quy tắc Leibniz / Feynman Trick) cho Tham số α', formula: 'I’(α) = ∫ ∂f/∂α dx + f(b)b’ - f(a)a’', context: 'Feynman Integration' },
  { name: 'Bất đẳng thức Tích phân (Cauchy-Schwarz, Hölder, Minkowski, Grüss, Hermite–Hadamard)', formula: 'f((a+b)/2) ≤ (1/(b-a))∫_a^b f(x)dx ≤ (f(a)+f(b))/2', context: 'Đánh giá tích phân OTSV' },
  { name: 'Phương trình Hàm Giải tích trên R: Giả thiết Liên tục, Đơn điệu, Khả vi & Tích phân hóa', formula: 'Đạo hàm hai vế biến PTH thành PTVP', context: 'PTH giải tích Bảng B' },
  { name: 'Phương trình Vi phân Cấp 1 (Tách biến, Tuyến tính, Bernoulli) & Cấp 2 Hệ số Hằng', formula: 'y’ + p(x)y = q(x); nghiệm đặc trưng r^2+ar+b=0', context: 'Vi phân trong đề OTSV' },
  { name: 'Chuỗi Hàm, Hội tụ Đều (Tiêu chuẩn Weierstrass M-test) & Chuỗi Lũy thừa / Fourier', formula: 'sup |f_n(x)| ≤ M_n, ∑ M_n < ∞', context: 'Chuỗi hàm số' },
  { name: 'Không gian Metric, Tính Compact, Arzelà–Ascoli & Giải tích Nhiều biến (Đạo hàm riêng)', formula: 'Bất đẳng thức tam giác & điểm tụ liên tục', context: 'Tổng hợp Giải tích Bảng B' },
  { name: 'Cực trị Hàm Nhiều biến, Nhân tử Lagrange & Tích phân Bội cơ bản OTSV', formula: '∇f = λ ∇g; đổi tọa độ cực Jacobian r', context: 'Giải tích nhiều biến Bảng B' },
];

const OTSV_MODIFIERS = [
  'Nền tảng & Chuyên đề Trọng tâm',
  'Biến thể Tham số & Bất biến Phổ',
  'Kỹ thuật Chia Khối & Trường Hữu hạn',
  'Ứng dụng Chứng minh Định tính & Cực trị',
  'Đề thi Chính thức OTSV Toàn quốc',
];

const PUTNAM_DIVISIONS: Array<{
  title: string;
  subtitle: string;
  description: string;
  seeds: ConceptSeed[];
}> = [
  {
    title: 'Putnam 01 — Linear Algebra, Matrices, Trace & Spectral Theory',
    subtitle: 'Rank, Trace, Cayley-Hamilton, Commutators & Matrix Inequalities',
    description: 'Chuyên sâu đại số tuyến tính trong đề thi Putnam Session A & B.',
    seeds: [
      { name: 'Trace tr(AB)=tr(BA), Nilpotent Matrices & Jacobson’s Commutator Lemma', formula: 'tr([A, B]^k) = 0 ⇒ Nilpotent', context: 'Putnam Matrix Trace' },
      { name: 'Rank Inequalities (Frobenius, Sylvester) & Low-Rank Matrix Decomposition', formula: 'rank(A+B) ≤ rank(A)+rank(B)', context: 'Putnam Rank Bounds' },
      { name: 'Simultaneous Diagonalization & Commuting Families of Matrices', formula: 'AB = BA ⇒ Common eigenvector over C', context: 'Commuting Operators' },
      { name: 'Characteristic Polynomials, Minimal Polynomials & Jordan Canonical Form', formula: 'det(λI - AB) = det(λI - BA) λ^{n-m}', context: 'Putnam Eigenvalues' },
      { name: 'Determinants with Combinatorial Structure (Hankel, Toeplitz, Circulant)', formula: 'det(A + uv^T) Matrix Determinant Lemma', context: 'Structured Determinants' },
      { name: 'Positive Semidefinite Matrices, Hadamard Product & Schur Complement', formula: 'A ∘ B ≽ 0 (Schur Product Theorem)', context: 'Matrix Positivity' },
      { name: 'Orthogonal, Unitary & Skew-Symmetric Matrices (Pfaffian & Cayley Transform)', formula: 'Q = (I-S)(I+S)^{-1}', context: 'Putnam Orthogonal Group' },
      { name: 'Linear Algebra over F_2 / F_p in Combinatorics (Oddtown, Switching)', formula: 'rank_{F_p}(M) bounds set family size', context: 'Combinatorial Linear Algebra' },
    ],
  },
  {
    title: 'Putnam 02 — Abstract Algebra: Groups, Rings, Fields & Modules',
    subtitle: 'Group Actions, Sylow Theorems, Finite Fields & Non-Commutative Rings',
    description: 'Nhóm hữu hạn, tác động nhóm, vành không giao hoán và lý thuyết Galois cơ bản.',
    seeds: [
      { name: 'Group Actions, Orbit-Stabilizer, Burnside’s Lemma & Conjugacy Classes', formula: '|G/X| = (1/|G|) ∑ |Fix(g)|', context: 'Putnam Group Actions' },
      { name: 'Sylow Theorems, Cauchy’s Theorem & Classification of Small Groups', formula: 'n_p ≡ 1 (mod p), n_p | m', context: 'Finite Group Structure' },
      { name: 'Symmetric Group S_n, Alternating Group A_n, Cycle Type & Parity Sign', formula: 'Order of permutation = lcm(cycle lengths)', context: 'Permutation Groups' },
      { name: 'Commutative Rings, Ideals, UFD, PID, Euclidean Domains & Z[i] / Z[ω]', formula: 'N(a+bi) = a^2 + b^2 Euclidean norm', context: 'Gaussian & Eisenstein Integers' },
      { name: 'Boolean Rings, Nilpotents, Idempotents & Wedderburn-type Ring Identities', formula: 'x^3 = x or x^2 = x in ring ⇒ commutative', context: 'Putnam Ring Identities' },
      { name: 'Finite Fields F_q, Frobenius Endomorphism x ↦ x^p & Primitive Elements', formula: 'F_q* is cyclic of order q - 1', context: 'Finite Field Theory' },
      { name: 'Non-Abelian Groups, Commutator Subgroup, Center Z(G) & Nilpotent Groups', formula: '|G/Z(G)| cyclic ⇒ G abelian', context: 'Abstract Group Proofs' },
      { name: 'Representation Theory Basics & Characters of Finite Abelian Groups', formula: 'Orthogonality of characters on Z/nZ', context: 'Discrete Fourier on Groups' },
    ],
  },
  {
    title: 'Putnam 03 — Number Theory, p-adic Valuations & Diophantine Equations',
    subtitle: 'Modular Arithmetic, LTE, Pell/Thue Equations, Primes & Beatty Sequences',
    description: 'Lý thuyết số bậc đại học với p-adic, phân bố số nguyên tố và hàm số học.',
    seeds: [
      { name: 'p-adic Valuation v_p(n!), Legendre Formula, Kummer & LTE Theorem', formula: 'v_p(x^n - y^n) for odd/even p', context: 'Putnam p-adic Analysis' },
      { name: 'Quadratic Reciprocity, Jacobi Symbol & Hensel Lifting mod p^k', formula: 'f(a) ≡ 0 (mod p), f’(a) ≠ 0 ⇒ unique lift', context: 'Congruences mod p^k' },
      { name: 'Diophantine Approximation, Continued Fractions & Pell Equations x^2 - dy^2 = ±1', formula: '|α - p/q| < 1/(√5 q^2) (Hurwitz)', context: 'Putnam Continued Fractions' },
      { name: 'Multiplicative Functions (μ, φ, σ, τ), Möbius Inversion & Dirichlet Convolution', formula: '∑_{d|n} φ(d) = n; (f*g)(n)', context: 'Arithmetic Functions' },
      { name: 'Additive Number Theory (Cauchy-Davenport, Chevalley-Warning, EGZ)', formula: '|A+B| ≥ min(p, |A|+|B|-1)', context: 'Zero-Sum & Sumsets' },
      { name: 'Distribution of Primes, Bertrand’s Postulate & Chebyshev Bounds π(x)', formula: '∏_{p≤x} p < 4^x', context: 'Elementary Prime Bounds' },
      { name: 'Exponential Diophantine Equations, Zsigmondy & Infinite Descent', formula: 'Bounding prime divisors of a^n - b^n', context: 'Putnam Number Theory B5/A5' },
      { name: 'Uniform Distribution mod 1, Weyl Criterion, Beatty & Sturmian Sequences', formula: '{nα} dense in [0,1) for irrational α', context: 'Irrational Rotations' },
    ],
  },
  {
    title: 'Putnam 04 — Polynomials, Roots of Unity & Complex Numbers',
    subtitle: 'Irreducibility, Chebyshev Polynomials, Gauss-Lucas & Algebraic Geometry Basics',
    description: 'Đa thức nhiều biến, phân bố nghiệm phức, nội suy và bất khả quy trên Z[x].',
    seeds: [
      { name: 'Irreducibility Criteria (Eisenstein, Cohn, Perron, Schönemann & Schur)', formula: 'P(x) = ±1 at many integers ⇒ irreducible', context: 'Putnam Irreducibility' },
      { name: 'Lagrange Interpolation, Finite Differences Δ^k P & Integer-Valued Polynomials', formula: 'P(Z) ⊆ Z ⇔ P(x) = ∑ c_k C(x,k)', context: 'Integer Polynomials' },
      { name: 'Newton Identities, Symmetric Polynomials & Resultants / Discriminants', formula: 'Disc(P) = (-1)^{n(n-1)/2} Res(P, P’)', context: 'Symmetric Algebra' },
      { name: 'Chebyshev Polynomials T_n(x), Extremal Norm ||P||_∞ & Orthogonal Polynomials', formula: 'max_{[-1,1]} |x^n + ...| ≥ 2^{1-n}', context: 'Extremal Polynomials' },
      { name: 'Root Localization: Gauss-Lucas, Rouché, Eneström-Kakeya & Schur-Cohn', formula: 'Roots of P’ lie in convex hull of roots of P', context: 'Complex Polynomials' },
      { name: 'Cyclotomic Polynomials Φ_n(x) & Roots of Unity Filter Combinatorics', formula: '∏_{d|n} Φ_d(x) = x^n - 1', context: 'Cyclotomic Algebra' },
      { name: 'Multivariate Polynomials & Combinatorial Nullstellensatz (Alon)', formula: 'Nonzero leading coefficient ⇒ non-vanishing point', context: 'Putnam Nullstellensatz' },
      { name: 'Functional Equations for Polynomials P(Q(x))=R(x) & Mahler Measure', formula: 'Comparing degrees & leading terms', context: 'Polynomial Dynamics' },
    ],
  },
  {
    title: 'Putnam 05 — Inequalities, Convexity & Variational Bounds',
    subtitle: 'Jensen, Karamata, Hölder, Muirhead, Hilbert & Isoperimetric Inequalities',
    description: 'Bất đẳng thức giải tích, đại số và lồi hóa trong các bài Putnam A/B.',
    seeds: [
      { name: 'Weighted AM-GM, Hölder, Minkowski & Hardy’s Integral/Discrete Inequalities', formula: '∑ (a_1...a_n)^{1/n} < e ∑ a_n', context: 'Classical Analysis Bounds' },
      { name: 'Convex Functions: Jensen, Karamata Majorization, Popoviciu & Hermite-Hadamard', formula: 'f convex, x ≻ y ⇒ ∑ f(x_i) ≥ ∑ f(y_i)', context: 'Convexity in Putnam' },
      { name: 'Symmetric Polynomials, Schur, Muirhead & uvw / p-q-r Extremal Methods', formula: 'Extrema of symmetric functions via uvw', context: 'Polynomial Inequalities' },
      { name: 'Integral Inequalities: Cauchy-Schwarz, Wirtinger, Poincaré & Sobolev 1D', formula: '∫_0^π f^2 dx ≤ ∫_0^π (f’)^2 dx (f(0)=f(π)=0)', context: 'Differential Inequalities' },
      { name: 'Hilbert’s Inequality, Carleman’s Inequality & Schur’s Operator Norm Bound', formula: '∑_{m≠n} a_m b_n / (m-n) ≤ π ||a||_2 ||b||_2', context: 'Putnam Series Inequalities' },
      { name: 'Rearrangement, Chebyshev, FKG & Brunn-Minkowski Volume Inequality', formula: 'Vol(A+B)^{1/n} ≥ Vol(A)^{1/n} + Vol(B)^{1/n}', context: 'Geometric Inequalities' },
      { name: 'Tangent/Secant Line Bounds & Sums of Squares on Real Algebraic Curves', formula: 'Decomposing non-negative polynomials P ≥ 0', context: 'SOS & Positivstellensatz' },
      { name: 'Asymptotic Sharp Constants & Extremal Sequences in Optimization', formula: 'Constructing tight equality-approaching sequences', context: 'Putnam Sharp Constants' },
    ],
  },
  {
    title: 'Putnam 06 — Real Analysis, Sequences, Series & Metric Topology',
    subtitle: 'Limits, Uniform Convergence, Differentiability, Baire Category & Fixed Points',
    description: 'Giải tích thực chuyên sâu từ giới hạn dãy khó đến không gian metric và chuỗi hàm.',
    seeds: [
      { name: 'Nonlinear Recurrences x_{n+1} = f(x_n), Asymptotic Expansions & Stolz-Cesàro', formula: '1/x_n^k asymptotic Taylor matching', context: 'Putnam Sequence Limits' },
      { name: 'Infinite Series Convergence Tests (Raabe, Kummer, Gauss, Condensation, Abel)', formula: 'Cauchy Condensation ∑ a_n ↔ ∑ 2^k a_{2^k}', context: 'Delicate Series Tests' },
      { name: 'Mean Value Theorems (Rolle, Lagrange, Cauchy, Darboux) & Higher Derivatives', formula: 'Counting zeros via iterated Rolle', context: 'Putnam Calculus A1-B3' },
      { name: 'Uniform Continuity, Uniform Convergence, Dini’s Theorem & Arzelà-Ascoli', formula: 'Equicontinuous + Bounded ⇒ Precompact in C([a,b])', context: 'Function Spaces' },
      { name: 'Cantor Set, Nowhere Dense Sets, Baire Category Theorem & Smoothness Pathologies', formula: 'Countable intersection of open dense sets is dense', context: 'Putnam Baire Category' },
      { name: 'Power Series, Radius of Convergence, Abel’s Limit Theorem & Tauberian Bounds', formula: 'lim_{x→1^-} ∑ a_n x^n = ∑ a_n', context: 'Power Series Putnam' },
      { name: 'Fourier Series, Parseval’s Identity, Fejér Kernel & Trigonometric Approximation', formula: '∑ |c_n|^2 = (1/2π) ∫ |f(x)|^2 dx', context: 'Harmonic Analysis' },
      { name: 'Fixed Point Theorems (Banach Contraction, Brouwer 1D/2D & Kakutani Basics)', formula: 'f: [0,1]^n → [0,1]^n continuous has fixed point', context: 'Topological Existence' },
    ],
  },
  {
    title: 'Putnam 07 — Integration, Multivariable Calculus & Differential Equations',
    subtitle: 'Putnam Integral Tricks, Feynman Differentiation, Multiple Integrals & ODE/PDE',
    description: 'Tích phân biến đổi đối xứng, đạo hàm theo tham số, biến đổi Laplace và phương trình vi phân.',
    seeds: [
      { name: 'Symmetry Substitutions, King’s Rule & Self-Reciprocal Putnam Integrals', formula: '∫_a^b f(x)dx = ∫_a^b f(a+b-x)dx', context: 'Putnam Definite Integrals' },
      { name: 'Differentiation Under Integral Sign (Leibniz / Feynman), Frullani & Glasser', formula: '∫_{-∞}^∞ f(x - a/x) dx = ∫_{-∞}^∞ f(x) dx', context: 'Parametric Integrals' },
      { name: 'Euler Integrals Γ(s), B(p,q), Digamma ψ(s) & Reflection/Duplication Formulas', formula: 'Γ(z)Γ(z+½) = √π 2^{1-2z} Γ(2z)', context: 'Special Functions Integrals' },
      { name: 'Fubini’s Theorem, Tonelli & Switching Order of Double Integrals / Series', formula: '∫∫ f(x,y) dx dy converts sums to integrals', context: 'Multiple Integrals' },
      { name: 'Improper Integrals, Cauchy Principal Value & Residue Integration (Complex)', formula: '∮ f(z)dz = 2πi ∑ Res(f, z_k)', context: 'Contour Integration' },
      { name: 'Riemann Sums, Euler-Maclaurin Summation Formula & Stirling’s Approximation', formula: 'n! ~ √(2πn) (n/e)^n', context: 'Asymptotics & Integrals' },
      { name: 'Multivariable Calculus: Jacobian, Stokes, Divergence, Hessian & Lagrange Multipliers', formula: '∇f = ∑ λ_i ∇g_i', context: 'Vector Calculus Putnam' },
      { name: 'ODE Existence/Uniqueness, Gronwall’s Lemma, Sturm Comparison & Phase Portraits', formula: 'y’ ≤ αy ⇒ y(t) ≤ y(0)e^{αt}', context: 'Differential Equations' },
    ],
  },
  {
    title: 'Putnam 08 — Enumerative Combinatorics, Generating Functions & Graphs',
    subtitle: 'Bijections, EGF/OGF, Inclusion-Exclusion, Turán, Ramsey & Planar Graphs',
    description: 'Đếm nâng cao, hàm sinh, lý thuyết đồ thị cực trị và đa thức đồ thị.',
    seeds: [
      { name: 'Generating Functions (OGF, EGF, Dirichlet), Snake Oil & Lagrange Inversion', formula: '[x^n] G(x) via formal Laurent residues', context: 'Putnam Generating Functions' },
      { name: 'Catalan, Motzkin, Narayana, Stirling I/II, Bell & Integer Partition Identities', formula: 'Euler Pentagonal Number Theorem ∏(1-x^k)', context: 'Classical Combinatorial Numbers' },
      { name: 'Bijective Proofs, Double Counting, Reflection Principle & Lindström–Gessel–Viennot', formula: 'Non-intersecting lattice paths = det(P(A_i → B_j))', context: 'Determinantal Counting' },
      { name: 'Inclusion-Exclusion (PIE), Möbius Inversion on Posets & Rook Polynomials', formula: '∑_{y≥x} μ(x,y) f(y)', context: 'Poset Combinatorics' },
      { name: 'Extremal Graph Theory: Mantel, Turán, Kővári-Sós-Turán & Szemerédi Basics', formula: 'ex(n, K_{r+1}) = (1-1/r)n^2/2', context: 'Graph Extremal Putnam' },
      { name: 'Matchings, Hall’s Marriage, König, Dilworth, Sperner & Erdős–Ko–Rado', formula: 'Intersecting k-subsets bound C(n-1, k-1)', context: 'Extremal Set Theory' },
      { name: 'Planar Graphs (V-E+F=2), Euler Formula on Surfaces & Kirchhoff Matrix-Tree', formula: 'Spanning trees τ(G) = (1/n) ∏_{i=2}^n λ_i(L)', context: 'Algebraic Graph Theory' },
      { name: 'Ramsey Theory (Finite & Infinite Ramsey, Van der Waerden, Schur, Hales-Jewett)', formula: 'Infinite monochromatic clique via König Lemma', context: 'Ramsey & Arithmetic Progressions' },
    ],
  },
  {
    title: 'Putnam 09 — Probability, Expected Value & Stochastic Processes',
    subtitle: 'Geometric Probability, Martingales, Random Walks, Entropy & Poissonization',
    description: 'Xác suất hình học, kỳ vọng tuyến tính, chuỗi Markov, martingale và thời điểm dừng.',
    seeds: [
      { name: 'Linearity of Expectation, Indicator Variables & Probabilistic Method / Alterations', formula: 'E[∑ X_i] = ∑ E[X_i] without independence', context: 'Putnam Probabilistic Method' },
      { name: 'Geometric Probability on Intervals, Circles, Spheres & Crofton’s Formula', formula: 'Random chord / Random simplex on S^{n-1}', context: 'Continuous Probability' },
      { name: 'Order Statistics Uniform[0,1], Broken Stick & Spacing Distributions', formula: 'E[X_{(k)}] = k/(n+1)', context: 'Putnam Uniform Spacings' },
      { name: 'Markov Chains, Stationary Distributions, Mixing & Absorption Probabilities', formula: 'P^n v → π stationary vector', context: 'Discrete Stochastic Processes' },
      { name: 'Martingales, Optional Stopping Theorem (OST) & ABRACADABRA Pattern Waiting Times', formula: 'E[X_τ] = E[X_0] under boundedness', context: 'Putnam Martingales' },
      { name: 'Random Walks on Z, Z^d & Graphs (Pólya Recurrence, Reflection & Ballot Theorem)', formula: 'Recurrent in d=1,2; transient in d≥3', context: 'Random Walks' },
      { name: 'Moment Generating Functions, Characteristic Functions, Chernoff & Hoeffding Bounds', formula: 'P(X - μ ≥ t) ≤ exp(-2t^2 / n)', context: 'Concentration Inequalities' },
      { name: 'Shannon Entropy H(X), Shearer’s Inequality & Information-Theoretic Counting', formula: 'H(X_1,...,X_n) ≤ (1/k) ∑ H(X_{S_i})', context: 'Entropy Method Putnam' },
    ],
  },
  {
    title: 'Putnam 10 — Geometry, Minkowski Lattice Points & Combinatorial Games',
    subtitle: 'Convex Hulls, Pick/Minkowski, Invariants, Monovariants & Sprague-Grundy Games',
    description: 'Hình học rời rạc, định lý Minkowski, bất biến quy trình và lý thuyết trò chơi tổ hợp.',
    seeds: [
      { name: 'Minkowski’s Convex Body Theorem, Blichfeldt & Geometry of Numbers', formula: 'Convex symmetric Vol(K) > 2^n det(Λ) ⇒ lattice point', context: 'Lattice Geometry Putnam' },
      { name: 'Helly, Radon, Carathéodory, Jung & Borsuk–Ulam / Ham Sandwich Theorems', formula: 'Continuous odd map S^n → R^n vanishes', context: 'Discrete & Topological Geometry' },
      { name: 'Lattice Polygons, Pick’s Theorem, Ehrhart Polynomials & Ehrhart Reciprocity', formula: 'L(P, t) counts lattice points in tP', context: 'Polytope Counting' },
      { name: 'Classic 2D/3D Euclidean Geometry, Conics, Inversion & Projective Cross-Ratio', formula: 'Barycentric & Complex coordinates on unit circle', context: 'Putnam Geometry' },
      { name: 'Isoperimetric Inequality, Brunn-Minkowski, Buffon’s Needle & Integral Geometry', formula: 'L^2 ≥ 4π A via Wirtinger / Fourier', context: 'Geometric Optimization' },
      { name: 'Tiling & Coloring Invariants (Algebraic Weights, Root of Unity, Group Cohomology)', formula: 'Tileability via boundary group words (Conway)', context: 'Putnam Tiling Invariants' },
      { name: 'Monovariants, Energy Functions, Finite Termination & Conway’s Soldiers', formula: 'Potential Φ strictly decreases on lattice moves', context: 'Algorithmic Processes' },
      { name: 'Combinatorial Games (Nim, Sprague-Grundy, Hackenbush, Misère, Strategy Stealing)', formula: 'G(G_1 + G_2) = G(G_1) ⊕ G(G_2)', context: 'Putnam Game Theory' },
    ],
  },
];

const PUTNAM_MODIFIERS = [
  'Session A Foundation (A1–A3)',
  'Session B Foundation (B1–B3)',
  'Intermediate Structural Technique (A3–A4)',
  'Intermediate Analytical Method (B3–B4)',
  'Advanced Olympiad Synthesis (A5 / B5)',
  'Grandmaster Capstone Problem (A6 / B6)',
  'Shortlist & Mock Putnam Variation',
  'Cross-Topic Algebraic / Analytic Duality',
];

const EXTRA_COMP_MODIFIERS_4 = [
  'Lý thuyết Cốt lõi & Mô hình Chuẩn',
  'Kỹ thuật Biến đổi & Giải thuật Tối ưu',
  'Phân hóa Đề thi Quốc gia – Khu vực',
  'Tổng hợp Đề thi Quốc tế & Thực nghiệm',
];

const EXTRA_COMP_MODIFIERS_7 = [
  'Nền tảng Lý thuyết & Phương trình Cốt lõi',
  'Biến đổi Giải tích & Xấp xỉ Tiệm cận',
  'Phương pháp Đối xứng & Bảo toàn Hệ quy chiếu',
  'Xử lý Điều kiện Biên & Cực trị Hệ thống',
  'Bài toán Phối hợp Đa chuyên đề',
  'Đề thi Chính thức Olympic SV Toàn quốc',
  'Mở rộng Quốc tế (IPhO / IChO / APhO)',
];

const EXTRA_COMP_MODIFIERS_8 = [
  ...EXTRA_COMP_MODIFIERS_7,
  'Phân tích Phản ví dụ, Tối ưu Hằng số & Thi đấu Chung kết',
];

export function expandOlympiadCatalogDefs(existingDefs: OlympiadCompSpec[]): OlympiadCompSpec[] {
  const result: OlympiadCompSpec[] = [];

  for (const comp of existingDefs) {
    // 1. OTSV (~2.020 chuyên đề: Bảng B 1.010 + Bảng A 1.010)
    if (comp.id === 'oly-toan-sv') {
      const algB = comp.divisions[0];
      const algA = comp.divisions[1];
      const calB = comp.divisions[2];
      const calA = comp.divisions[3];

      const algBConcepts = crossConcepts(OTSV_ALGEBRA_B_SEEDS, OTSV_MODIFIERS, 100);
      const calBConcepts = crossConcepts(OTSV_ANALYSIS_B_SEEDS, OTSV_MODIFIERS, 100);
      const algAConcepts = crossConcepts(
        OTSV_ALGEBRA_B_SEEDS.map((c) => ({ ...c, name: `[Bảng A] ${c.name}`, context: 'OTSV Bảng A Chuyên sâu' })),
        OTSV_MODIFIERS,
        100,
      );
      const calAConcepts = crossConcepts(
        OTSV_ANALYSIS_B_SEEDS.map((c) => ({ ...c, name: `[Bảng A] ${c.name}`, context: 'OTSV Bảng A Chuyên sâu' })),
        OTSV_MODIFIERS,
        100,
      );

      result.push({
        ...comp,
        description:
          'Hệ thống đầy đủ 2.000+ chuyên đề Olympic Toán Sinh viên Toàn quốc (OTSV): riêng Bảng B hơn 1.000 chuyên đề (500+ Đại số + 500+ Giải tích) và Bảng A hơn 1.000 chuyên đề (500+ Đại số + 500+ Giải tích).',
        divisions: [
          {
            ...algB,
            title: 'Môn Đại số — Bảng B (Chuẩn nền tảng OTSV · 500+ chuyên đề)',
            topics: expandCurriculumMatrix(
              [{ codePrefix: 'OTSV Đại số B', levelLabel: 'OTSV · Bảng B', concepts: algBConcepts, pedagogicalTracks: UNI_MATH_TRACKS_5 }],
              algB.topics,
            ),
          },
          {
            ...calB,
            title: 'Môn Giải tích — Bảng B (Chuẩn nền tảng OTSV · 500+ chuyên đề)',
            topics: expandCurriculumMatrix(
              [{ codePrefix: 'OTSV Giải tích B', levelLabel: 'OTSV · Bảng B', concepts: calBConcepts, pedagogicalTracks: UNI_MATH_TRACKS_5 }],
              calB.topics,
            ),
          },
          {
            ...algA,
            title: 'Môn Đại số — Bảng A (Khối Chuyên Toán & ĐH Trọng điểm · 500+ chuyên đề)',
            topics: expandCurriculumMatrix(
              [{ codePrefix: 'OTSV Đại số A', levelLabel: 'OTSV · Bảng A', concepts: algAConcepts, pedagogicalTracks: UNI_MATH_TRACKS_5 }],
              algA.topics,
            ),
          },
          {
            ...calA,
            title: 'Môn Giải tích — Bảng A (Khối Chuyên Toán & ĐH Trọng điểm · 500+ chuyên đề)',
            topics: expandCurriculumMatrix(
              [{ codePrefix: 'OTSV Giải tích A', levelLabel: 'OTSV · Bảng A', concepts: calAConcepts, pedagogicalTracks: UNI_MATH_TRACKS_5 }],
              calA.topics,
            ),
          },
        ],
      });
      continue;
    }

    // 2. PUTNAM (3.200+ chuyên đề trên 10 phân mảng lớn A1-A6 & B1-B6)
    if (comp.id === 'oly-putnam') {
      const legacyBase = comp.divisions.flatMap((d) => d.topics);
      const divisions: OlympiadDivSpec[] = PUTNAM_DIVISIONS.map((pDiv, idx) => {
        const concepts = crossConcepts(pDiv.seeds, PUTNAM_MODIFIERS, 64);
        return {
          title: pDiv.title,
          subtitle: pDiv.subtitle,
          description: pDiv.description,
          topics: expandCurriculumMatrix(
            [{ codePrefix: `Putnam M${idx + 1}`, levelLabel: 'Quốc tế Putnam', concepts, pedagogicalTracks: UNI_MATH_TRACKS_5 }],
            idx === 0 ? legacyBase : [],
          ),
        };
      });
      result.push({
        ...comp,
        description:
          'Kho chuyên đề đồ sộ 3.200+ chuyên đề luyện thi William Lowell Putnam Mathematical Competition chia nhỏ theo 10 lĩnh vực từ A1/B1 đến A6/B6.',
        divisions,
      });
      continue;
    }

    // 3. IMC (1.200+ chuyên đề)
    if (comp.id === 'oly-imc') {
      const imcSeeds: ConceptSeed[][] = [
        [
          { name: 'IMC Linear & Multilinear Algebra (Kronecker Product, Spectral & Matrix Inequalities)', formula: 'tr(A ⊗ B) = tr(A)tr(B); Courant-Fischer', context: 'IMC Track 1' },
          { name: 'IMC Rank, Determinant & Commuting Operators in High Dimensions', formula: 'Cayley-Hamilton & Block Schur Complement', context: 'IMC Track 1' },
          { name: 'IMC Orthogonal, Unitary & Normal Operators Decomposition', formula: 'SVD UΣV^T & Spectral Theorem', context: 'IMC Track 1' },
          { name: 'IMC Nilpotent, Idempotent & Jordan Block Perturbation Techniques', formula: 'rank(A^k) - rank(A^{k+1}) monotone non-increasing', context: 'IMC Track 1' },
          { name: 'IMC Tensor Rank, Exterior Algebra ∧^k V & Compound Matrices', formula: 'det(C_k(A)) & Cauchy-Binet identity', context: 'IMC Track 1' },
        ],
        [
          { name: 'IMC Abstract Algebra (Groups, Rings, Finite Fields & Galois Basics)', formula: 'Sylow, Wedderburn & Character Sums', context: 'IMC Track 2' },
          { name: 'IMC Multivariate Polynomials, Nullstellensatz & Algebraic Numbers', formula: 'Minimal polynomials & Galois conjugates', context: 'IMC Track 2' },
          { name: 'IMC Number Theory, Asymptotic Density & p-adic Methods', formula: 'Dirichlet series, sieve estimates & v_p', context: 'IMC Track 2' },
          { name: 'IMC Group Representations, Burnside Orbital & Finite Ring Identities', formula: '∑ |χ(g)|^2 = |G| orthogonality', context: 'IMC Track 2' },
          { name: 'IMC Cyclotomic Extensions, Mahler Measure & Diophantine Approximations', formula: '∏_{d|n} Φ_d(x) = x^n - 1; Thue-Siegel-Roth intuition', context: 'IMC Track 2' },
        ],
        [
          { name: 'IMC Real Analysis & Metric Spaces (Arzelà-Ascoli, Baire Category & Fixed Points)', formula: 'Compactness & Uniform equicontinuity', context: 'IMC Track 3' },
          { name: 'IMC Fourier Series, Parseval Identity & Trigonometric Polynomials', formula: 'Fejér kernel & L^2 orthogonality', context: 'IMC Track 3' },
          { name: 'IMC Lebesgue Measure, Monotone/Dominated Convergence & Integral Equations', formula: 'lim ∫ f_n = ∫ lim f_n under |f_n| ≤ g', context: 'IMC Track 3' },
          { name: 'IMC Functional Equations with Smoothness, Convexity & Differentiability', formula: 'Jensen, Cauchy & Iterative Contraction', context: 'IMC Track 3' },
          { name: 'IMC Asymptotic Series, Tauberian Theorems & Euler-Maclaurin Summation', formula: 'Abel summation & Cesàro summability', context: 'IMC Track 3' },
        ],
        [
          { name: 'IMC Complex Analysis (Cauchy Integral, Liouville, Rouché & Residues)', formula: 'f entire bounded ⇒ constant; Argument Principle', context: 'IMC Track 4' },
          { name: 'IMC Conformal Mappings, Schwarz Lemma & Entire Functions Hadamard', formula: '|f(z)| ≤ |z| on unit disk', context: 'IMC Track 4' },
          { name: 'IMC Harmonic Functions & Analytic Continuation', formula: 'Maximum Modulus Principle', context: 'IMC Track 4' },
          { name: 'IMC Jensen Formula, Blaschke Products & Zero-Counting on Disks', formula: 'log|f(0)| + ∑ log(R/|a_k|) = (1/2π)∫ log|f|', context: 'IMC Track 4' },
          { name: 'IMC Complex Dynamics, Möbius Group PSL(2,C) & Riemann Surface Intuitions', formula: 'Cross-ratio invariance & Picard Little Theorem', context: 'IMC Track 4' },
        ],
        [
          { name: 'IMC Algebraic Combinatorics (Nullstellensatz & Spectral Graph Theory)', formula: 'Adjacency eigenvalues λ_1 ≥ ... ≥ λ_n', context: 'IMC Track 5' },
          { name: 'IMC Probabilistic Combinatorics & Markov Processes', formula: 'Lovász Local Lemma & Entropy bounds', context: 'IMC Track 5' },
          { name: 'IMC Generating Functions, Permutations & Extremal Set Systems', formula: 'LYM inequality & Frankl-Wilson', context: 'IMC Track 5' },
          { name: 'IMC Linear Algebra Method in Extremal Combinatorics (Babi-Frankl)', formula: 'Orthogonality of indicator vectors over F_p / R', context: 'IMC Track 5' },
          { name: 'IMC Young Tableaux, RSK Correspondence & Symmetric Functions', formula: 'Hook length formula & Schur polynomials', context: 'IMC Track 5' },
        ],
        [
          { name: 'IMC Convex & Discrete Geometry (Helly, Radon, Brunn-Minkowski)', formula: 'Vol(A+B)^{1/n} ≥ Vol(A)^{1/n} + Vol(B)^{1/n}', context: 'IMC Track 6' },
          { name: 'IMC Differential Equations, Calculus of Variations & Integral Inequalities', formula: 'Euler-Lagrange δ∫ L(x,y,y’)dx = 0', context: 'IMC Track 6' },
          { name: 'IMC Geometric Measure, Minkowski Lattice & Polytope Combinatorics', formula: 'Dehn invariant & Ehrhart polynomials', context: 'IMC Track 6' },
          { name: 'IMC Differential Geometry of Curves/Surfaces & Isoperimetric Bounds', formula: 'Gauss-Bonnet ∫_M K dA = 2π χ(M)', context: 'IMC Track 6' },
          { name: 'IMC Probability Limit Laws, Martingale Stopping & Concentration Inequalities', formula: 'Azuma-Hoeffding & Borel-Cantelli', context: 'IMC Track 6' },
        ],
      ];

      const legacyTopics = comp.divisions.flatMap((d) => d.topics);
      const divisions: OlympiadDivSpec[] = imcSeeds.map((seeds, idx) => ({
        title: `IMC Track ${idx + 1}: ${seeds[0].name.replace(/^IMC /, '')}`,
        subtitle: 'International Mathematics Competition for University Students',
        description: `Hệ thống chuyên đề IMC chuyên sâu phần ${idx + 1} (200+ chuyên đề).`,
        topics: expandCurriculumMatrix(
          [
            {
              codePrefix: `IMC T${idx + 1}`,
              levelLabel: 'Quốc tế IMC',
              concepts: crossConcepts(seeds, PUTNAM_MODIFIERS, 40),
              pedagogicalTracks: UNI_MATH_TRACKS_5,
            },
          ],
          idx === 0 ? legacyTopics : [],
        ),
      }));
      result.push({
        ...comp,
        description:
          'Hệ thống 1.200+ chuyên đề chuyên sâu luyện thi International Mathematics Competition for University Students (IMC) trên 6 phân mảng Đại số, Giải tích Thực/Phức, Tổ hợp & Hình học Lồi.',
        divisions,
      });
      continue;
    }

    // 4. OLP TIN HỌC (1.260+ chuyên đề)
    if (comp.id === 'oly-tin-sv-olp') {
      const divSeeds: Array<{ title: string; subtitle: string; seeds: ConceptSeed[] }> = [
        {
          title: 'Khối Siêu Cúp OLP (Super Cup — Độ khó Quốc tế)',
          subtitle: 'Persistent Trees, LCT, DP Optimization, Flows & NTT/FFT',
          seeds: [
            { name: 'Persistent Segment Tree, Segment Tree Beats & Treap / Splay', formula: 'Historical queries + ji-driver min/max', context: 'OLP Siêu Cúp CTDL' },
            { name: 'Link-Cut Tree, Dynamic Connectivity & Heavy-Light Decomposition', formula: 'Dynamic forest ops in O(log N)', context: 'OLP Siêu Cúp Cây động' },
            { name: 'Tối ưu DP: Convex Hull Trick, Li Chao Tree, Knuth & Aliens Trick', formula: 'WQS binary search phạt λ', context: 'OLP Siêu Cúp DP' },
            { name: 'Luồng Cực đại Dinic/HLPP, Min-Cost Max-Flow & Blossom Matching', formula: 'Max-Flow Min-Cut + Johnson potential', context: 'OLP Siêu Cúp Luồng' },
            { name: 'NTT / FFT, Subset Convolution, Berlekamp-Massey & Hàm sinh', formula: 'Nhân đa thức O(N log N) mod 998244353', context: 'OLP Siêu Cúp Đa thức' },
            { name: 'Suffix Automaton, Palindromic Eertree & Hình học Minkowski/Half-Plane', formula: 'O(N) xâu & O(N log N) bao nửa mặt phẳng', context: 'OLP Siêu Cúp Xâu & Hình' },
          ],
        },
        {
          title: 'Khối Chuyên Tin OLP (Chuyên ngành CNTT)',
          subtitle: 'Segment Tree, Tarjan, 2-SAT, DP Bitmask/Tree & KMP/Hash',
          seeds: [
            { name: 'Segment Tree Lazy, Fenwick 2D, Sparse Table & Rollback DSU', formula: 'Range query & update O(log N)', context: 'OLP Chuyên Tin CTDL' },
            { name: 'Tarjan SCC, Cầu-Khớp, Block-Cut Tree, 2-SAT & Eulerian Path', formula: 'low[v] ≥ tin[u] phân tích liên thông', context: 'OLP Chuyên Tin Đồ thị' },
            { name: 'DP trên Cây, Re-rooting, DP Bitmask, SOS DP & Digit DP', formula: 'O(N 2^N) tập con & đổi gốc cây', context: 'OLP Chuyên Tin DP' },
            { name: 'Xử lý Xâu: KMP, Z-function, Manacher, Rolling Hash & Trie', formula: 'Khớp mẫu & đối xứng tuyến tính O(N)', context: 'OLP Chuyên Tin Xâu' },
            { name: 'Số học Lập trình: Sàng phân đoạn, Lucas, CRT & Nhân ma trận', formula: 'C(n,k) mod p & dãy truy hồi 10^{18}', context: 'OLP Chuyên Tin Toán' },
            { name: 'Mo’s Algorithm, Sqrt Decomposition, Two Pointers & Meet-in-the-Middle', formula: 'Chia khối √N giảm độ phức tạp truy vấn', context: 'OLP Chuyên Tin Chia căn' },
          ],
        },
        {
          title: 'Khối Không Chuyên & Khối Cao đẳng OLP',
          subtitle: 'Chia để trị, Tìm kiếm nhị phân, DP cơ bản & BFS/DFS/Dijkstra',
          seeds: [
            { name: 'Tìm kiếm nhị phân trên Đáp án, Hai con trỏ & Sliding Window', formula: 'Chặt nhị phân hàm đơn điệu O(N log V)', context: 'OLP Không Chuyên / CĐ' },
            { name: 'Mảng cộng dồn 1D/2D, Mảng hiệu & Sắp xếp – Tham lam tối ưu', formula: 'Prefix sum & Greedy exchange argument', context: 'OLP Không Chuyên / CĐ' },
            { name: 'Đệ quy Quay lui Có cắt tỉa, Sinh hoán vị – Tổ hợp & BigInt', formula: 'Nhánh cận khử nhánh thừa hiệu quả', context: 'OLP Không Chuyên / CĐ' },
            { name: 'Quy hoạch động 1D/2D: Knapsack, LIS, LCS, Đổi tiền & Lưới', formula: 'dp[i][w] tối ưu mảng lăn 1 chiều', context: 'OLP Không Chuyên / CĐ' },
            { name: 'Đồ thị nền tảng: BFS trên lưới, DFS liên thông, Dijkstra & Kruskal', formula: 'O((V+E) log V) tìm đường & MST', context: 'OLP Không Chuyên / CĐ' },
            { name: 'Số học ƯCLN, Sàng nguyên tố, Lũy thừa nhị phân & Xâu căn bản', formula: 'a^b mod M trong O(log b)', context: 'OLP Không Chuyên / CĐ' },
          ],
        },
        {
          title: 'Khối Phần mềm Nguồn mở (Open Source OLP)',
          subtitle: 'Kiến trúc Hệ thống Mở, API, AI/Data Civic Tech & DevSecOps',
          seeds: [
            { name: 'Thiết kế Hệ thống Microservices, REST/GraphQL & OpenAPI Standard', formula: 'Clean Architecture, Git Flow & Giấy phép MIT/Apache-2', context: 'OLP Nguồn mở' },
            { name: 'Tích hợp Open Data, GIS Bản đồ Số & Trực quan hóa Cộng đồng', formula: 'GeoJSON, PostGIS, Leaflet/DeckGL', context: 'OLP Nguồn mở Civic Tech' },
            { name: 'AI/LLM Open-Weight Local Deployment, RAG & Tối ưu Suy luận', formula: 'vLLM, Ollama, Qdrant & Evaluation pipeline', context: 'OLP Nguồn mở AI' },
            { name: 'Containerization Docker, Kubernetes, CI/CD & Kiểm thử Tự động', formula: 'Automated GitHub Actions + Security Scan', context: 'OLP Nguồn mở DevOps' },
            { name: 'Bảo mật Ứng dụng Mở, OAuth2/OIDC & Kiểm soát Lỗ hổng OWASP Top 10', formula: 'RBAC, CSP, Input Sanitization & Rate Limiting', context: 'OLP Nguồn mở Security' },
            { name: 'UX/Accessibility WCAG, Tài liệu Hóa Kỹ thuật & Thuyết trình Sản phẩm', formula: 'Pitching giải pháp tác động xã hội trước BGK', context: 'OLP Nguồn mở Chung kết' },
          ],
        },
        {
          title: 'Khối Procon Việt Nam (Lập trình Đối kháng & Heuristic)',
          subtitle: 'Simulated Annealing, Beam Search, MCTS & Tối ưu Hình học/Lưới',
          seeds: [
            { name: 'Thuật toán Leo đồi (Hill Climbing), Simulated Annealing & Tabu Search', formula: 'P(accept) = exp(-ΔE / T) thoát cực trị địa phương', context: 'Procon Tối ưu Heuristic' },
            { name: 'Beam Search, A* Heuristic & Monte Carlo Tree Search (MCTS)', formula: 'UCB1 = win/visits + C√(ln N / visits)', context: 'Procon Chiến lược Trò chơi' },
            { name: 'Thuật toán Tối ưu Xếp hình, Lát bảng (Polygons/Tangram) & Sắp xếp', formula: 'Heuristic quay – tịnh tiến & khớp biên tối ưu', context: 'Procon Sắp xếp Hình học' },
            { name: 'Lập trình Đối kháng Chiến lược Đội nhóm & Tối ưu Bộ nhớ Truyền thông', formula: 'Nén trạng thái bitboard + Zobrist hashing', context: 'Procon Thi đấu Nhanh' },
            { name: 'Quy hoạch Nguyên (MILP), SAT Solver & Constraint Propagation', formula: 'DPLL / CDCL giải bài toán ràng buộc lớn', context: 'Procon Ràng buộc' },
            { name: 'Tối ưu Hằng số C++ (SIMD, Cache Locality, Fast I/O) dưới Thời gian Thực', formula: 'Bit-parallelism & memory pool tránh cấp phát', context: 'Procon Hiệu năng' },
          ],
        },
      ];

      const existingTopics = comp.divisions.flatMap((d) => d.topics);
      const divisions: OlympiadDivSpec[] = divSeeds.map((ds, idx) => ({
        title: ds.title,
        subtitle: ds.subtitle,
        description: `Hệ thống chuyên đề chi tiết dành cho ${ds.title}.`,
        topics: expandCurriculumMatrix(
          [
            {
              codePrefix: `OLP Khối ${idx + 1}`,
              levelLabel: 'Olympic Tin học SV',
              concepts: crossConcepts(ds.seeds, EXTRA_COMP_MODIFIERS_7, 42),
              pedagogicalTracks: STEM_UNI_TRACKS_6,
            },
          ],
          idx === 0 ? existingTopics : [],
        ),
      }));
      result.push({
        ...comp,
        description:
          'Kho 1.260+ chuyên đề Olympic Tin học Sinh viên Việt Nam (OLP) đầy đủ cả 5 khối: Siêu cúp, Chuyên tin, Không chuyên/Cao đẳng, Phần mềm Nguồn mở và Procon đối kháng.',
        divisions,
      });
      continue;
    }

    // 5. ICPC / ICBC (~700 chuyên đề)
    if (comp.id === 'oly-icpc') {
      const icpcDivSeeds: Array<{ title: string; subtitle: string; seeds: ConceptSeed[] }> = [
        {
          title: 'ICPC 01 — Graphs, Network Flows, Min-Cost & Matching',
          subtitle: 'Dinic, HLPP, Gomory-Hu, Blossom, 2-SAT & Dominator Tree',
          seeds: [
            { name: 'Max-Flow Min-Cut (Dinic O(V^2 E), HLPP) & Lower-Upper Bound Circulation', formula: 'Project Selection & Bipartite Closure', context: 'ICPC Flow Modeling' },
            { name: 'Min-Cost Max-Flow (SPFA / Dijkstra Johnson Potential) & Negative Cycle Canceling', formula: 'Potential π(v) giữ cạnh dư không âm', context: 'ICPC MCMF' },
            { name: 'General Graph Matching (Edmonds Blossom) & Weighted General Matching', formula: 'Contracting odd cycles into blossoms', context: 'ICPC Matching' },
            { name: 'Gomory-Hu Tree, Stoer-Wagner Global Min-Cut & Matroid Intersection', formula: 'All-pairs max-flow in N-1 flow calls', context: 'ICPC Advanced Cuts' },
            { name: 'Tarjan DFS Tree, Bridge/Block-Cut Tree, 2-SAT Prefix & Dominator Tree', formula: 'Lengauer-Tarjan O((V+E) log V)', context: 'ICPC Graph Structure' },
          ],
        },
        {
          title: 'ICPC 02 — Advanced Data Structures & Dynamic Trees',
          subtitle: 'LCT, Top Tree, Segment Tree Beats, Persistent Trees & Wavelet',
          seeds: [
            { name: 'Heavy-Light Decomposition (HLD), Centroid Decomposition & Virtual Tree', formula: 'Path queries O(log^2 N) / O(log N)', context: 'ICPC Tree Queries' },
            { name: 'Link-Cut Tree (Splay Access) & Euler Tour Tree Dynamic Connectivity', formula: 'Amortized O(log N) dynamic forest ops', context: 'ICPC Dynamic Trees' },
            { name: 'Segment Tree Beats (Ji Driver), Kinetic Tournament & Li Chao Segment Tree', formula: 'Amortized potential analysis on chmin/chmax', context: 'ICPC Segment Variants' },
            { name: 'Persistent Segment Tree, Persistent Trie & Persistent Rollback DSU', formula: 'O(log N) space per update version', context: 'ICPC Persistence' },
            { name: 'Wavelet Tree, KD-Tree 2D, Treap (Rope/Implicit) & Mergeable Heaps', formula: 'Range k-th order & 2D spatial queries', context: 'ICPC Spatial Structures' },
          ],
        },
        {
          title: 'ICPC 03 — Dynamic Programming Optimizations & Slope Trick',
          subtitle: 'CHT, D&C, Knuth, Aliens Trick, Slope Trick & Dynamic DP Matrix',
          seeds: [
            { name: 'Convex Hull Trick (Monotonic & Dynamic Li Chao) trên Đường thẳng / Đa thức', formula: 'dp[i] = min_j (m_j x_i + c_j)', context: 'ICPC DP Opt' },
            { name: 'Divide & Conquer DP Optimization & Knuth Quadrangle Inequality', formula: 'Monotonic optimal split point', context: 'ICPC DP Opt' },
            { name: 'Aliens Trick (WQS Binary Search / Lagrangian Relaxation)', formula: 'Convert exact-K constraint to penalty λ', context: 'ICPC DP Opt' },
            { name: 'Slope Trick (Piecewise Linear Convex Functions via Heaps)', formula: 'Track slope-change breakpoints in PQ', context: 'ICPC DP Opt' },
            { name: 'Dynamic DP (Matrix Multiplication on HLD/Segment Tree) & SOS DP', formula: 'Update leaf and recompute matrix product O(log^2 N)', context: 'ICPC Dynamic DP' },
          ],
        },
        {
          title: 'ICPC 04 — Number Theory, Finite Fields & Polynomial Arithmetic',
          subtitle: 'Miller-Rabin, Pollard Rho, NTT/FFT, Berlekamp-Massey & Multiplicative Functions',
          seeds: [
            { name: 'Deterministic Miller-Rabin 64-bit, Pollard’s Rho & Discrete Log (BSGS)', formula: 'Factor 10^{18} integers in O(N^{1/4})', context: 'ICPC Number Theory' },
            { name: 'NTT / FFT, Arbitrary Modulo FFT (MTT), Chirp-Z & Polynomial Exp/Log/Inv', formula: 'Newton iteration on formal power series O(N log N)', context: 'ICPC Polynomials' },
            { name: 'Berlekamp-Massey Linear Recurrence & Bostan-Mori [x^N] P(x)/Q(x)', formula: 'Find k-th term of recurrence in O(k log k log N)', context: 'ICPC Recurrences' },
            { name: 'Multiplicative Summatory Prefix: Min_25 Sieve, Meissel-Lehmer & Dirichlet', formula: 'Compute ∑_{p≤N} f(p) for N = 10^{11}', context: 'ICPC Prime Counting' },
            { name: 'Tonelli-Shanks Quadratic Residue, CRT & Lucas Mod Prime Powers', formula: 'x^2 ≡ a (mod p) in O(log^2 p)', context: 'ICPC Modular Algebra' },
          ],
        },
        {
          title: 'ICPC 05 — Linear Algebra, XOR Basis & Walsh-Hadamard Transforms',
          subtitle: 'Gaussian Elimination, FWHT, Matrix-Tree Theorem & Matroids',
          seeds: [
            { name: 'XOR Linear Basis (Gaussian over F_2), Mergeable Basis & K-th Subset XOR', formula: 'Basis size ≤ log_2(MaxVal)', context: 'ICPC Bitwise Algebra' },
            { name: 'Fast Walsh-Hadamard Transform (FWHT on XOR / AND / OR) & Subset Convolution', formula: 'Ranked Mobius Transform O(N^2 2^N)', context: 'ICPC Convolutions' },
            { name: 'Gaussian Elimination mod P, Determinant, Matrix Inverse & Characteristic Poly', formula: 'Hessenberg reduction O(N^3)', context: 'ICPC Matrix Algorithms' },
            { name: 'Kirchhoff Matrix-Tree Theorem, BEST Theorem (Euler Tours) & Pfaffian', formula: 'Count spanning trees & directed Euler cycles', context: 'ICPC Counting Graphs' },
            { name: 'Linear Programming (Simplex) & Dual Min-Cost Flow Connections', formula: 'Primal-Dual feasibility & LP duality', context: 'ICPC Optimization' },
          ],
        },
        {
          title: 'ICPC 06 — String Algorithms, Suffix Structures & Automata',
          subtitle: 'Suffix Array, Suffix Automaton, Aho-Corasick, Eertree & Runs',
          seeds: [
            { name: 'Suffix Array (SA-IS O(N)) + Kasai LCP + RMQ Longest Common Prefix', formula: 'Substrings sorted lexicographically O(N log N)', context: 'ICPC Strings' },
            { name: 'Suffix Automaton (SAM) & Online Distinct Substrings / Endpos Tree', formula: 'Minimal DFA recognizing all suffixes in O(N)', context: 'ICPC Strings' },
            { name: 'Aho-Corasick Automaton & DP on Multi-Pattern Failure Links', formula: 'Multi-pattern matching in linear time', context: 'ICPC Strings' },
            { name: 'Palindromic Tree (Eertree) & Manacher Odd/Even Radius Tracking', formula: 'Linear-size graph of all distinct palindromic substrings', context: 'ICPC Strings' },
            { name: 'Lyndon Factorization (Duval), Z-Algorithm, KMP & Main-Lorentz Runs', formula: 'All tandem repeats in O(N log N)', context: 'ICPC Strings' },
          ],
        },
        {
          title: 'ICPC 07 — Computational Geometry 2D/3D, Game Theory & Interactive',
          subtitle: 'Half-Plane, Minkowski Sum, Voronoi, 3D Hull & Sprague-Grundy (ICPC / ICBC)',
          seeds: [
            { name: 'Half-Plane Intersection (O(N log N)) & Kernel of Simple Polygon', formula: 'Angular sort + deque dual intersection', context: 'ICPC Geometry 2D' },
            { name: 'Minkowski Sum, Rotating Calipers & Closest/Farthest Pair of Points', formula: 'O(N+M) convex polygon sum & distance', context: 'ICPC Geometry 2D' },
            { name: 'Voronoi Diagram, Delaunay Triangulation & Welzl Minimum Enclosing Ball', formula: 'Expected O(N) randomized circle/sphere enclosure', context: 'ICPC Geometry 2D/3D' },
            { name: '3D Convex Hull, Spherical Geometry & Point-in-Polyhedron', formula: 'Incremental 3D hull O(N^2) / O(N log N)', context: 'ICPC Geometry 3D' },
            { name: 'Sprague-Grundy Theorem, Misère Nim, Green Hackenbush & Interactive Adaptive (ICBC)', formula: 'Grundy mex XOR & interactive binary information', context: 'ICPC / ICBC Games' },
          ],
        },
      ];

      const existingTopics = comp.divisions.flatMap((d) => d.topics);
      const divisions: OlympiadDivSpec[] = icpcDivSeeds.map((ds, idx) => ({
        title: ds.title,
        subtitle: ds.subtitle,
        description: `Hệ thống chuyên đề ICPC / ICBC World Finals & Regional: ${ds.subtitle}.`,
        topics: expandCurriculumMatrix(
          [
            {
              codePrefix: `ICPC M${idx + 1}`,
              levelLabel: 'Quốc tế ICPC / ICBC',
              concepts: crossConcepts(ds.seeds, EXTRA_COMP_MODIFIERS_7, 35),
              pedagogicalTracks: STEM_UNI_TRACKS_6,
            },
          ],
          idx === 0 ? existingTopics : [],
        ),
      }));
      result.push({
        ...comp,
        description:
          'Kho 1.470+ chuyên đề thuật toán chuyên sâu ICPC World Finals / Regional & ICBC covering Flows, Dynamic Trees, DP Optimizations, NTT/FFT, String Automata & Computational Geometry.',
        divisions,
      });
      continue;
    }

    // 6. TÁCH RIÊNG OLYMPIC VẬT LÍ SV (~500) & OLYMPIC CƠ HỌC SV (~520)
    if (comp.id === 'oly-vat-ly-co-hoc') {
      const sphoLegacy = comp.divisions[1]?.topics ?? [];
      const coHocLegacy = comp.divisions[0]?.topics ?? [];

      const sphoDivs = [
        {
          title: 'SPhO Phần 1 — Trắc nghiệm Nhanh Lý thuyết & Hiện tượng Vật lí Đại cương',
          subtitle: 'Cơ · Nhiệt · Điện Từ · Quang học · Vật lí Hiện đại',
          seeds: [
            { name: 'SPhO Trắc nghiệm Cơ học Chất điểm, Vật rắn, Va chạm & Chất lưu', formula: 'Định luật bảo toàn & phép biến đổi hệ quy chiếu', context: 'SPhO Phần Trắc nghiệm' },
            { name: 'SPhO Trắc nghiệm Nhiệt động lực học, Entropy & Khí thực Van der Waals', formula: 'Chu trình Carnot & nguyên lý II nhiệt động', context: 'SPhO Phần Trắc nghiệm' },
            { name: 'SPhO Trắc nghiệm Điện trường, Từ trường, Mạch RLC & Sóng Điện từ Maxwell', formula: 'Định lý Gauss, Faraday & cộng hưởng điện từ', context: 'SPhO Phần Trắc nghiệm' },
            { name: 'SPhO Trắc nghiệm Quang Sóng (Giao thoa, Nhiễu xạ, Phân cực) & Lượng tử', formula: 'Hiệu ứng Compton, Bohr & Giếng thế lượng tử', context: 'SPhO Phần Trắc nghiệm' },
            { name: 'SPhO Trắc nghiệm Dao động Cơ-Điện, Sóng Cơ & Cộng hưởng Âm học', formula: 'Tần số riêng ω_0, hệ số phẩm chất Q & Doppler', context: 'SPhO Phần Trắc nghiệm' },
            { name: 'SPhO Trắc nghiệm Vật lí Hạt nhân, Tương đối tính & Bán dẫn Cơ bản', formula: 'ΔE = Δm c^2 & năng lượng liên kết riêng', context: 'SPhO Phần Trắc nghiệm' },
          ],
        },
        {
          title: 'SPhO Phần 2 — Giải bài tập Tự luận: Cơ học Giải tích & Nhiệt động lực học',
          subtitle: 'Lagrange, Vật rắn 3D, Cơ học Tương đối tính & Thống kê Boltzmann',
          seeds: [
            { name: 'Cơ học Tương đối tính Hẹp, Biến đổi Lorentz & Tenxơ Quán tính Vật rắn', formula: 'E^2 = (pc)^2 + (m_0 c^2)^2; I_ij', context: 'SPhO Bài tập Cơ' },
            { name: 'Phương trình Lagrange loại II, Dao động Nhiều Bậc tự do & Sóng Phi tuyến', formula: 'd/dt(∂L/∂q̇) - ∂L/∂q = 0', context: 'SPhO Bài tập Dao động' },
            { name: 'Nhiệt động lực học Sâu: Thế Nhiệt động (F, G, H), Clausius-Clapeyron & Chuyển pha', formula: 'dG = -SdT + VdP', context: 'SPhO Bài tập Nhiệt' },
            { name: 'Vật lí Thống kê: Phân bố Maxwell-Boltzmann, Fermi-Dirac & Truyền nhiệt bức xạ', formula: 'P = εσAT^4; f(E) Fermi', context: 'SPhO Vật lí Thống kê' },
            { name: 'Cơ học Chất lưu Phi nén, Sức căng Bề mặt, Lực Magnus & Định luật Poiseuille', formula: 'ΔP = 2σ/R + phương trình Navier-Stokes đơn giản', context: 'SPhO Chất lưu & Mao dẫn' },
            { name: 'Bài toán Hai vật thể, Quỹ đạo Kepler, Lực Xuyên tâm & Tán xạ Rutherford', formula: 'Năng lượng hiệu dụng U_{eff}(r) & tham số va chạm', context: 'SPhO Thiên văn & Tán xạ' },
          ],
        },
        {
          title: 'SPhO Phần 3 — Giải bài tập Tự luận: Điện từ Maxwell, Quang học & Lượng tử',
          subtitle: 'Mạch Quá độ, Ống dẫn sóng, Giao thoa kế & Phương trình Schrödinger',
          seeds: [
            { name: 'Điện từ trường Maxwell, Poynting Vector, Ảnh Điện & Môi trường Điện môi', formula: '∇×B = μ_0 J + μ_0 ε_0 ∂E/∂t', context: 'SPhO Bài tập Điện từ' },
            { name: 'Mạch Điện Xoay chiều Phức tạp, Hỗ cảm Siêu dẫn & Mạng Lưới Vô hạn', formula: 'Phương pháp ảnh phức & bảo toàn từ thông', context: 'SPhO Mạch điện' },
            { name: 'Quang học Sóng: Nhiễu xạ Fraunhofer/Fresnel, Cách tử & Giao thoa kế Michelson', formula: 'I(θ) = I_0 (sin β / β)^2', context: 'SPhO Bài tập Quang' },
            { name: 'Cơ học Lượng tử 1D: Phương trình Schrödinger, Hiệu ứng Đường hầm & Hạt nhân', formula: '-(ℏ^2/2m) ψ’’ + V(x)ψ = Eψ', context: 'SPhO Vật lí Hiện đại' },
            { name: 'Tĩnh điện & Từ học trong Vật dẫn Dị hướng, Lực Lorentz & Chuyển động Hạt Tích điện', formula: 'Tần số Cyclotron ω_c = qB/m & bẫy từ trường', context: 'SPhO Chuyển động Điện tích' },
            { name: 'Quang học Hình học Nâng cao: Chiết suất Biến thiên liên tục n(r) & Đường đi Tia sáng', formula: 'Phương trình Eikonal & định lý Bouguer r n(r) sin θ = const', context: 'SPhO Quang Hình Nâng cao' },
          ],
        },
        {
          title: 'SPhO Phần 4 — Thực nghiệm Phòng Thí nghiệm & Xử lý Sai số Đo đạc',
          subtitle: 'Quang phổ kế, Dao động ký Oscilloscope, Cầu đo & Hồi quy Tuyến tính',
          seeds: [
            { name: 'Kỹ thuật Đo đạc Quang học (Lăng kính, Cách tử, Đo chiết suất & Bước sóng Laser)', formula: 'Xác định góc lệch cực tiểu D_min & sai số', context: 'SPhO Thực nghiệm Quang' },
            { name: 'Thực hành Điện tử & Dao động ký (Đo lệch pha Lissajous, Mạch cầu, Hall)', formula: 'Xác định L, C, R & hằng số cơ bản e/m', context: 'SPhO Thực nghiệm Điện' },
            { name: 'Thực hành Cơ – Nhiệt (Con lắc xoắn, Đo độ nhớt, Nhiệt dung riêng & Chân không)', formula: 'Đo chu kỳ giảm dần & bù mất nhiệt', context: 'SPhO Thực nghiệm Cơ-Nhiệt' },
            { name: 'Phân tích Sai số Thực nghiệm (Sai số Truyền thẳng, Chi-Square & Linearization)', formula: 'σ_f = √(∑ (∂f/∂x_i)^2 σ_{x_i}^2)', context: 'SPhO Xử lý Số liệu' },
            { name: 'Thiết kế Thí nghiệm Hộp đen (Black-box Circuit/Optics) & Đo Gián tiếp Hằng số', formula: 'Suy luận cấu trúc mạch ẩn từ đặc tuyến V-A', context: 'SPhO Thiết kế Thực nghiệm' },
            { name: 'Hiệu chuẩn Cảm biến, Giảm Nhiễu Số liệu & Mô phỏng Monte Carlo Sai số Thực nghiệm', formula: 'Bình phương tối thiểu có trọng số WLS', context: 'SPhO Chuẩn hóa Số liệu' },
          ],
        },
      ];

      result.push({
        id: 'oly-vat-ly-sv',
        code: 'Olympic Vật lí SV',
        title: 'Olympic Vật lí Sinh viên Toàn quốc (SPhO)',
        subtitle: 'Hội Vật lí Việt Nam · Trắc nghiệm, Giải bài tập & Thực nghiệm (1.150+ chuyên đề)',
        description:
          'Chia tách hoàn chỉnh 4 phân ban thi đấu của Olympic Vật lí Sinh viên Toàn quốc (SPhO) với hơn 1.150 chuyên đề chi tiết.',
        highlights: [
          'SPhO Phần Trắc nghiệm nhanh',
          'SPhO Giải toán Cơ - Nhiệt - Điện - Quang',
          'Vật lí Tương đối tính & Lượng tử',
          'Thực nghiệm & Xử lý sai số',
        ],
        divisions: sphoDivs.map((sd, idx) => ({
          title: sd.title,
          subtitle: sd.subtitle,
          description: `Phân ban chi tiết ${sd.title}.`,
          topics: expandCurriculumMatrix(
            [
              {
                codePrefix: `SPhO P${idx + 1}`,
                levelLabel: 'Olympic Vật lí SV',
                concepts: crossConcepts(sd.seeds, EXTRA_COMP_MODIFIERS_8, 48),
                pedagogicalTracks: STEM_UNI_TRACKS_6,
              },
            ],
            idx === 1 ? sphoLegacy : [],
          ),
        })),
      });

      const coHocDivs: Array<{ title: string; subtitle: string; seeds: ConceptSeed[] }> = [
        {
          title: 'Môn 1 — Cơ học Lý thuyết (Tĩnh học, Động học, Động lực học & Lagrange II)',
          subtitle: 'Phân môn truyền thống · Olympic Cơ học SV',
          seeds: [
            { name: 'Tĩnh học Hệ vật rắn Nhiều khâu, Phản lực Liên kết & Ma sát Trượt/Lăn', formula: '∑ F = 0; ∑ M_O = 0; ma sát tới hạn', context: 'Cơ lý thuyết' },
            { name: 'Động học Cơ cấu Phẳng, Tâm Vận tốc Tức thời (TVTTT) & Gia tốc Coriolis', formula: 'a_C = 2 ω_e × v_r', context: 'Động học cơ cấu' },
            { name: 'Động lực học, Định lý Động lượng – Mômen Động lượng & Lagrange loại II', formula: 'd/dt(∂T/∂q̇_i) - ∂T/∂q_i = Q_i', context: 'Động lực học giải tích' },
            { name: 'Chuyển động Không gian Vật rắn, Phương trình Euler & Dao động Nhỏ Hệ Tự do Nhiều Bậc', formula: 'I_1 ω̇_1 - (I_2 - I_3)ω_2 ω_3 = M_1; det(K - ω^2 M) = 0', context: 'Cơ lý thuyết Nâng cao' },
          ],
        },
        {
          title: 'Môn 2 — Sức bền Vật liệu (Nội lực, Uốn-Xoắn phức tạp & Ổn định Euler)',
          subtitle: 'Phân môn truyền thống · Olympic Cơ học SV',
          seeds: [
            { name: 'Biểu đồ Nội lực Q, M, T, N cho Hệ Thanh Khung Phẳng & Không gian', formula: 'dM/dz = Q; dQ/dz = -q', context: 'Sức bền vật liệu' },
            { name: 'Thanh chịu Lực Phức tạp (Uốn xiên, Uốn xoắn, Lệch tâm) & Các Thuyết bền', formula: 'σ_td = √(σ^2 + 3τ^2) ≤ [σ] (Von Mises)', context: 'Kiểm tra bền phức hợp' },
            { name: 'Tính Chuyển vị Vereshagin, Giải Bài toán Siêu tĩnh & Ổn định Thanh Nén Euler', formula: 'P_{th} = π^2 E I_{min} / (μ L)^2', context: 'Ổn định & Siêu tĩnh' },
            { name: 'Bài toán Va chạm Đàn hồi, Dầm trên Nền đàn hồi & Thanh Cong Phẳng', formula: 'k_đ = 1 + √(1 + 2h/Δ_{st}) (hệ số động)', context: 'Sức bền Vật liệu Nâng cao' },
          ],
        },
        {
          title: 'Môn 3 — Cơ học Kết cấu (Hệ Tĩnh định, Đường ảnh hưởng & Hệ Siêu tĩnh)',
          subtitle: 'Phân môn truyền thống · Olympic Cơ học SV',
          seeds: [
            { name: 'Hệ Ghép Tĩnh định, Dàn Phẳng & Đường ảnh hưởng Nội lực Tải trọng Di động', formula: 'Nguyên lý tách nút & Đường ảnh hưởng M, Q', context: 'Cơ kết cấu I' },
            { name: 'Phương pháp Lực Giải Hệ Siêu tĩnh Đối xứng & Khung Dàn Phức hợp', formula: '[δ]{X} + {Δ_P} = 0; nhân biểu đồ Vereshagin', context: 'Cơ kết cấu II' },
            { name: 'Phương pháp Chuyển vị, Động lực học Công trình & Tải trọng Động đất', formula: 'Số ẩn nút quay/thẳng; ma trận độ cứng trực tiếp', context: 'Cơ kết cấu III' },
            { name: 'Phương pháp Hỗn hợp, Giới hạn Đàn hồi-Dẻo (Plastic Hinge) & Ổn định Khung', formula: 'Phân tích khớp dẻo tải trọng giới hạn công trình', context: 'Cơ kết cấu Hiện đại' },
          ],
        },
        {
          title: 'Môn 4 — Thủy lực (Thủy tĩnh, Bernoulli, Đường ống & Kênh hở)',
          subtitle: 'Phân môn truyền thống · Olympic Cơ học SV',
          seeds: [
            { name: 'Thủy tĩnh học, Áp lực lên Tấm Phẳng/Cong, Vật thể Áp lực & Độ ổn định Vật nổi', formula: 'P = γ h_C A; chiều cao tâm nghiêng h_m > 0', context: 'Thủy tĩnh học' },
            { name: 'Phương trình Bernoulli Có Ma sát, Bơm-Tuabin & Tổn thất Dọc đường / Cục bộ', formula: 'z + p/γ + αv^2/(2g) = const + h_w', context: 'Động lực học dòng ống' },
            { name: 'Dòng chảy Đều/Không đều trong Kênh hở, Đập tràn & Nước nhảy Thủy lực', formula: 'Công thức Chézy v = C√(Ri); Số Froude Fr', context: 'Thủy lực kênh hở' },
            { name: 'Động lực học Dòng Tia, Nước va Đường ống (Water Hammer) & Thấm qua Đập đất', formula: 'Δp = ρ c Δv (Zhukovsky) & lưới thấm Darcy', context: 'Thủy lực Chuyên sâu' },
          ],
        },
        {
          title: 'Môn 5 — Cơ học Đất (Ứng suất Hữu hiệu, Cố kết Thấm & Sức chịu tải Móng)',
          subtitle: 'Phân môn truyền thống · Olympic Cơ học SV',
          seeds: [
            { name: 'Tính chất Vật lí Đất, Ứng suất Bản thân – Gây lún & Ứng suất Hữu hiệu Terzaghi', formula: 'σ = σ’ + u (Áp lực nước lỗ rỗng)', context: 'Cơ học đất nền' },
            { name: 'Sức chống cắt Mohr–Coulomb, Áp lực Đất Chủ động / Bị động Tường chắn (Rankine)', formula: 'τ_f = c’ + σ’ tan φ’', context: 'Ổn định tường chắn & mái dốc' },
            { name: 'Lý thuyết Cố kết Thấm 1D Terzaghi, Tính Lún theo Thời gian & Sức chịu tải Móng', formula: 'P_gh theo Prandtl / Terzaghi', context: 'Địa kỹ thuật công trình' },
            { name: 'Ổn định Mái dốc (Fellenius / Bishop), Nền Đất yếu & Cọc chịu Tải Trọng Ngang', formula: 'Hệ số an toàn trượt K_{tr} = M_{giữ}/M_{trượt}', context: 'Cơ đất Nâng cao' },
          ],
        },
        {
          title: 'Môn 6 — Nguyên lý Máy (Cấu trúc Cơ cấu, Động học & Động lực học Máy)',
          subtitle: 'Phân môn truyền thống · Olympic Cơ học SV',
          seeds: [
            { name: 'Bậc Tự do Cơ cấu Phẳng (Chebyshev-Grübler), Nhóm Assur & Phân tích Động học', formula: 'W = 3n - 2p_5 - p_4; Họa đồ vận tốc-gia tốc', context: 'Phân tích cơ cấu phẳng' },
            { name: 'Phân tích Lực Cơ cấu, Ma sát Cặp động & Cân bằng Tĩnh – Động Rô-to', formula: 'Lực quán tính & đối trọng cân bằng', context: 'Động lực học máy' },
            { name: 'Tổng hợp Cơ cấu 4 Khâu Bản lề, Cơ cấu Cam & Truyền động Bánh răng Thân khai', formula: 'Điều kiện Grashof & hệ số dịch chỉnh bánh răng', context: 'Tổng hợp cơ cấu' },
            { name: 'Điều chỉnh Chuyển động Máy, Bánh đà (Flywheel) & Hệ Truyền Động Hành tinh', formula: 'Hệ số không đều δ = (ω_{max}-ω_{min})/ω_{tb}', context: 'Động lực học & Bánh đà' },
          ],
        },
        {
          title: 'Môn 7 — Chi tiết Máy (Mối ghép, Trục, Ổ lăn, Bánh răng & Hộp giảm tốc)',
          subtitle: 'Phân môn truyền thống · Olympic Cơ học SV',
          seeds: [
            { name: 'Tính toán Truyền động Đai, Xích & Bánh răng Trụ Răng thẳng/Nghiêng/Côn', formula: 'Độ bền tiếp xúc σ_H & Độ bền uốn σ_F', context: 'Bộ truyền cơ khí' },
            { name: 'Thiết kế Trục Chịu uốn-xoắn Đồng thời, Then, Mối ghép Ren – Hàn & Độ bền mỏi', formula: 'Hệ số an toàn mỏi S_σ, S_τ', context: 'Chi tiết máy trục & ghép' },
            { name: 'Chọn Ổ lăn Theo Tuổi thọ Động (L_10h), Khớp nối & Tối ưu Kết cấu Hộp giảm tốc', formula: 'C_td = Q · L^{1/m}', context: 'Ổ lăn và Lắp ghép' },
            { name: 'Truyền động Trục vít – Bánh vít, Hiệu suất Nhiệt & Lập Bản vẽ Lắp Ráp Cơ khí', formula: 'Cân bằng nhiệt t_dầu ≤ [t] & dung sai lắp ghép', context: 'Thiết kế Máy Toàn diện' },
          ],
        },
        {
          title: 'Môn 8 — Ứng dụng Tin học trong Cơ học (Lập trình & Mô phỏng C++/Python/MATLAB)',
          subtitle: '7 môn Ứng dụng Tin học · Olympic Cơ học SV',
          seeds: [
            { name: 'Tin học Cơ lý thuyết & Sức bền: Giải Hệ PTVP Runge-Kutta (RK4) & Phổ Nội lực', formula: 'Tích phân số biến dạng thanh & quỹ đạo', context: 'Tin học ứng dụng Cơ học' },
            { name: 'Tin học Kết cấu & Cơ đất: Phương pháp Phần tử Hữu hạn (FEM / Stiffness Matrix)', formula: '[K]{u} = {F}; ghép ma trận độ cứng phần tử', context: 'FEM Kết cấu & Địa kỹ thuật' },
            { name: 'Tin học Thủy lực & Nguyên lý/Chi tiết Máy: Mạng Ống Hardy-Cross & Tối ưu Truyền động', formula: 'Lặp Newton-Raphson giải mạng ống & tối ưu bánh răng', context: 'Tính toán số Thủy lực & Máy' },
            { name: 'Tối ưu Hóa Kết cấu Tham số (Genetic Algorithm / SQP) & Mô phỏng Dao động Số', formula: 'Cực tiểu hóa khối lượng kết cấu dưới ràng buộc [σ], [f]', context: 'Tin học Cơ học Nâng cao' },
          ],
        },
      ];

      result.push({
        id: 'oly-co-hoc',
        code: 'Olympic Cơ học SV',
        title: 'Olympic Cơ học Sinh viên Toàn quốc (8 Phân môn)',
        subtitle: 'Hội Cơ học Việt Nam · Đầy đủ các môn Truyền thống & Ứng dụng Tin học (1.250+ chuyên đề)',
        description:
          'Tách đầy đủ toàn bộ 7 môn truyền thống + Tin học ứng dụng của Olympic Cơ học Sinh viên Toàn quốc (1.250+ chuyên đề).',
        highlights: [
          'Cơ lý thuyết & Sức bền Vật liệu',
          'Cơ kết cấu, Thủy lực & Cơ đất',
          'Nguyên lý máy & Chi tiết máy',
          'Ứng dụng Tin học trong Cơ học',
        ],
        divisions: coHocDivs.map((cd, idx) => ({
          title: cd.title,
          subtitle: cd.subtitle,
          description: `Chuyên đề chuyên sâu thi đấu ${cd.title}.`,
          topics: expandCurriculumMatrix(
            [
              {
                codePrefix: `Cơ học M${idx + 1}`,
                levelLabel: 'Olympic Cơ học SV',
                concepts: crossConcepts(cd.seeds, EXTRA_COMP_MODIFIERS_7, 26),
                pedagogicalTracks: STEM_UNI_TRACKS_6,
              },
            ],
            idx === 0 ? coHocLegacy : [],
          ),
        })),
      });
      continue;
    }

    // 7. OLYMPIC HÓA HỌC SV (1.150+ chuyên đề)
    if (comp.id === 'oly-hoa-sv') {
      const divSeeds: Array<{ title: string; subtitle: string; seeds: ConceptSeed[] }> = [
        {
          title: 'Bảng A — Chuyên ngành Hóa học (Hóa Lý, Lượng tử & Phức chất)',
          subtitle: 'Hóa lượng tử, MO-LCAO, Nhiệt động, Động học & Tinh thể',
          seeds: [
            { name: 'Hóa lượng tử, Hộp thế 1D/3D, Nhóm Điểm Đối xứng & MO-LCAO', formula: 'Bậc liên kết & Giản đồ đối xứng nhóm điểm', context: 'Bảng A Hóa SV' },
            { name: 'Nhiệt động Hóa học, Cân bằng Pha Gibbs, Dung dịch Thực & Điện hóa Nernst', formula: 'ΔG = -RT ln K = -nFE°; Latimer/Frost', context: 'Bảng A Hóa Lý' },
            { name: 'Động học Phản ứng Phức tạp, SSA, Eyring & Hấp phụ Xúc tác Dị thể', formula: 'd[I]/dt = 0; Michaelis-Menten & Langmuir', context: 'Bảng A Động học' },
            { name: 'Vô cơ Phức chất (CFT/LFT), Từ tính, Mạng Tinh thể Bravais & Wade Cluster', formula: 'Δ_O, Δ_t, Jahn-Teller & hiệu ứng Trans', context: 'Bảng A Vô cơ' },
            { name: 'Cơ điện tử Hóa học (Spectroscopy Rotational/Vibrational) & Bức xạ Quang hóa', formula: 'E_v = (v + 1/2)hν; quy tắc chọn lọc ΔJ = ±1', context: 'Bảng A Quang phổ Lý thuyết' },
            { name: 'Hóa học Vô cơ Kim loại Chuyển tiếp, Phức Organometallic & Xúc tác Đồng thể', formula: 'Quy tắc 18 electron & chu trình xúc tác', context: 'Bảng A Cơ kim' },
          ],
        },
        {
          title: 'Bảng A — Hóa Hữu cơ Chuyên sâu, Tổng hợp Đa bước & Phổ học NMR/IR/MS',
          subtitle: 'Cơ chế, Lập thể Cram/Felkin, Pericyclic, Ghép cặp Pd & Giải phổ 2D',
          seeds: [
            { name: 'Cơ chế SN/E, Carbonyl Enolate, Aldol, Michael & Tạo vòng Baldwin', formula: 'Kiểm soát động học vs nhiệt động', context: 'Bảng A Hữu cơ' },
            { name: 'Phản ứng Pericyclic (Woodward-Hoffmann Diels-Alder/Cope) & Chuyển vị', formula: 'Bảo toàn đối xứng HOMO-LUMO', context: 'Bảng A Cơ chế cao' },
            { name: 'Ghép cặp Xúc tác Pd (Suzuki, Heck, Sonogashira), Wittig & Metathesis', formula: 'Chiến lược Retrosynthesis & Nhóm bảo vệ', context: 'Bảng A Tổng hợp' },
            { name: 'Giải mã Cấu trúc bằng Phổ 1H/13C-NMR, COSY/HMBC, IR & HR-MS', formula: 'δ (ppm), hằng số ghép J & phân mảnh McLafferty', context: 'Bảng A Phổ học' },
            { name: 'Hóa học Lập thể Bất đối xứng (Sharpless, Evans Auxiliaries) & Carbohydrat', formula: 'Dự đoán đối quang %ee theo Cram/Felkin-Anh', context: 'Bảng A Lập thể Bất đối xứng' },
            { name: 'Hóa học Dị vòng (Indole, Pyridine, Quinoline), Peptit & Sinh tổng hợp Tự nhiên', formula: 'Tổng hợp Fischer indole & bảo vệ Boc/Fmoc', context: 'Bảng A Dị vòng & Sinh hữu cơ' },
          ],
        },
        {
          title: 'Bảng B & Bảng C — Hóa Đại cương, Kỹ thuật & Không Chuyên',
          subtitle: 'Cấu tạo chất, Nhiệt hóa học, Cân bằng Ion Dung dịch & Điện hóa',
          seeds: [
            { name: 'Cấu tạo Nguyên tử (Slater), VSEPR, Lai hóa, Tinh thể Ion & Chu trình Born-Haber', formula: 'Tính năng lượng mạng lưới & hình học phân tử', context: 'Bảng B/C Đại cương' },
            { name: 'Nhiệt hóa học Hess, Entropy, Cân bằng Hóa học Kp/Kc & Chuyển dịch Le Chatelier', formula: 'ln(K_2/K_1) = -(ΔH°/R)(1/T_2 - 1/T_1)', context: 'Bảng B/C Nhiệt động' },
            { name: 'Cân bằng Dung dịch: pH Đa axit-bazơ, Hệ Đệm, Tích số tan K_sp & Tạo phức', formula: 'Phương trình bảo toàn Proton (PBE)', context: 'Bảng B/C Dung dịch' },
            { name: 'Điện hóa học, Pin Galvanic, Điện phân Faraday, Ăn mòn & Hữu cơ Kỹ thuật', formula: 'm = (A·I·t)/(n·F); polime & nhiên liệu', context: 'Bảng B/C Điện hóa' },
            { name: 'Động hóa học Cơ bản, Bậc Phản ứng 0/1/2, Năng lượng Hoạt hóa Arrhenius & Xúc tác', formula: 'ln(k_2/k_1) = (E_a/R)(1/T_1 - 1/T_2)', context: 'Bảng B/C Động học' },
            { name: 'Hóa học Nguyên tố Nhóm A & B Quan trọng, Hợp chất Phối trí & Quy trình Công nghiệp', formula: 'Cân bằng oxi hóa khử & chuỗi chuyển hóa kỹ thuật', context: 'Bảng B/C Hóa Vô cơ & Công nghệ' },
          ],
        },
        {
          title: 'Hóa Phân tích & Phần Thi Thực hành Phòng Thí nghiệm Olympic Hóa SV',
          subtitle: 'Chuẩn độ thể tích, Quang phổ UV-Vis, Tổng hợp Hữu cơ & Xử lý Sai số',
          seeds: [
            { name: 'Chuẩn độ Axit-Bazơ, Complexon EDTA (Độ cứng nước) & Permanganat / Iod', formula: 'Bước nhảy chuẩn độ & tính nồng độ đến 0.05 mL', context: 'Thực hành Phân tích' },
            { name: 'Phân tích Công cụ: Lambert-Beer UV-Vis, Chiết Lỏng-Lỏng & Sắc ký HPLC/TLC', formula: 'A = ε · l · C; chỉ số R_f & độ phân giải', context: 'Phân tích Công cụ' },
            { name: 'Thực hành Tổng hợp Hữu cơ (Hồi lưu, Lọc chân không Büchner, Kết tinh lại)', formula: 'Tính hiệu suất phản ứng & kiểm tra độ tinh khiết', context: 'Thực hành Hữu cơ' },
            { name: 'An toàn Phòng Thí nghiệm, Pha dung dịch chuẩn & Đánh giá Độ lặp lại (RSD)', formula: 'Kiểm định Q-test loại bỏ số liệu ngoại lai', context: 'Xử lý Số liệu Hóa' },
            { name: 'Chuẩn độ Điện thế (Potentiometry), Điện cực Thủy tinh & Độ dẫn điện Dung dịch', formula: 'Xác định điểm tương đương bằng đạo hàm bậc 1-2 dE/dV', context: 'Phân tích Điện hóa' },
            { name: 'Phân tích Trọng lượng (Gravimetry), Kết tủa Đồng kết & Nhận biết Cation/Anion Hỗn hợp', formula: 'Điều kiện kết tủa tinh thể sạch & cân khối lượng không đổi', context: 'Thực hành Định tính-Định lượng' },
          ],
        },
      ];

      const existingTopics = comp.divisions.flatMap((d) => d.topics);
      const divisions: OlympiadDivSpec[] = divSeeds.map((ds, idx) => ({
        title: ds.title,
        subtitle: ds.subtitle,
        description: `Hệ thống chuyên đề chi tiết thi đấu ${ds.title}.`,
        topics: expandCurriculumMatrix(
          [
            {
              codePrefix: `Hóa SV D${idx + 1}`,
              levelLabel: idx <= 1 ? 'Olympic Hóa SV · Bảng A' : 'Olympic Hóa SV · Bảng B/C & Lab',
              concepts: crossConcepts(ds.seeds, EXTRA_COMP_MODIFIERS_8, 48),
              pedagogicalTracks: STEM_UNI_TRACKS_6,
            },
          ],
          idx === 0 ? existingTopics : [],
        ),
      }));
      result.push({
        ...comp,
        description:
          'Kho 1.150+ chuyên đề Olympic Hóa học Sinh viên Toàn quốc chia trọn vẹn Bảng A (chuyên sâu), Bảng B & C (kỹ thuật/không chuyên), Hóa Phân tích và Thực hành Phòng thí nghiệm.',
        divisions,
      });
      continue;
    }

    // 8. CÁC CUỘC THI HỌC THUẬT QUỐC TẾ KHÁC (1.150+ chuyên đề: CTF, Kaggle/AI, Robocon, MCM/ICM)
    if (comp.id === 'oly-ctf-ai-robocon') {
      const otherDivs: Array<{ title: string; subtitle: string; label: string; seeds: ConceptSeed[] }> = [
        {
          title: 'CTF Cybersecurity (Sinh viên với ATTT / ASEAN & Quốc tế)',
          subtitle: 'Web Exploitation · Binary Pwn · Reverse Engineering · Cryptography · Forensics',
          label: 'Quốc tế CTF',
          seeds: [
            { name: 'CTF Web Exploitation (SQLi, SSTI, Deserialization, Prototype Pollution, SSRF)', formula: 'Bypass WAF, RCE & OAuth/JWT Forgery', context: 'CTF Web Security' },
            { name: 'CTF Binary Pwnable (ROP, SROP, Format String, Heap UAF & Tcache Poisoning)', formula: 'Bypass ASLR/NX/PIE/Canary & Kernel Pwn', context: 'CTF Binary Exploitation' },
            { name: 'CTF Reverse Engineering (Ghidra/IDA, Anti-Debug, VM Obfuscation & Z3/Angr)', formula: 'Symbolic execution & deobfuscation ELF/PE/WASM', context: 'CTF Reverse Engineering' },
            { name: 'CTF Cryptography (RSA Coppersmith, ECC Pohlig-Hellman, Lattice LLL & Block Ciphers)', formula: 'Lattice basis reduction & Padding Oracle', context: 'CTF Applied Crypto' },
            { name: 'CTF Digital Forensics, Memory RAM Analysis & Attack-Defense Patching', formula: 'Volatility, Wireshark PCAP & Zero-downtime service patch', context: 'CTF Forensics & A/D' },
            { name: 'CTF Hardware / IoT / Blockchain Smart Contract Auditing (Reentrancy, Flash Loan)', formula: 'Firmware extraction & EVM bytecode exploit', context: 'CTF Emerging Tracks' },
          ],
        },
        {
          title: 'AI & Data Science Competitions (Kaggle Grandmaster / AI Challenge)',
          subtitle: 'Tabular GBDT · Computer Vision · NLP / LLM Agents · RecSys & Time Series',
          label: 'Quốc tế Kaggle / AI',
          seeds: [
            { name: 'Kaggle Tabular & Time Series: Anti-Leakage CV, Feature Engineering & GBDT Blending', formula: 'Group/Time Split + Out-of-Fold Target Encoding + Optuna', context: 'Kaggle Tabular' },
            { name: 'Kaggle Computer Vision: ViT/ConvNeXt, Augmentations (CutMix/Mosaic), Metric Learning', formula: 'ArcFace, Pseudo-Labeling & Test-Time Augmentation', context: 'Kaggle Vision' },
            { name: 'LLM & RAG Competitions: QLoRA, DPO Alignment, Hybrid Retrieval & Agent Tool Use', formula: 'BM25 + Dense + Cross-Encoder Reranking + Eval', context: 'AI Challenge NLP/LLM' },
            { name: 'MLOps Inference Optimization: Quantization (INT8/FP8), TensorRT, ONNX & vLLM', formula: 'Đạt Throughput/Latency tối ưu dưới giới hạn GPU thi đấu', context: 'Edge & Fast AI Inference' },
            { name: 'Graph Neural Networks, Recommender Systems (Two-Tower) & Reinforcement Learning', formula: 'Recall@K, NDCG@K & PPO Policy Optimization', context: 'Kaggle RecSys & RL' },
            { name: 'Data-Centric AI, Synthetic Data Curation & Adversarial Robustness Testing', formula: 'Cleanlab label error detection & out-of-distribution', context: 'Modern AI Competitions' },
          ],
        },
        {
          title: 'ABU Robocon (Sáng tạo Robot Châu Á - Thái Bình Dương)',
          subtitle: 'Cơ khí di chuyển · Điều khiển tự động PID/MPC · Nhúng ROS2 & Edge Vision',
          label: 'Quốc tế Robocon',
          seeds: [
            { name: 'Robocon Mechanical & Kinematics: Swerve Drive, Mecanum Odometry & Cơ cấu Phóng/Nạp', formula: 'Inverse Kinematics + BLDC/Pneumatic Torque Budget', context: 'Robocon Cơ khí' },
            { name: 'Robocon Control Systems: PID Cascade, Pure Pursuit, LQR & Model Predictive Control', formula: 'Quỹ đạo Bezier mượt + Sensor Fusion IMU/Encoder/LiDAR', context: 'Robocon Điều khiển' },
            { name: 'Robocon Embedded & Real-time Comms: STM32 FreeRTOS, CANopen, ROS2 & Jetson', formula: 'Deterministic control loop 1kHz + Telemetry diagnostics', context: 'Robocon Nhúng' },
            { name: 'Robocon Computer Vision: Stereo RGB-D Calibration, TensorRT YOLO & Field Localization', formula: 'SLAM 2D/3D + AprilTag pose estimation > 60 FPS', context: 'Robocon Thị giác máy' },
            { name: 'Robocon PCB Power Distribution, BMS Pin LiPo, Chống nhiễu EMI & Bảo vệ Quá dòng', formula: 'Buck/Boost high-current & Opto-isolation safety', context: 'Robocon Điện-Điện tử' },
            { name: 'Chiến thuật Thi đấu Sân trường, Thiết kế Thực nghiệm Độ bền & Chống Lỗi Phút chót', formula: 'Fail-safe recovery & Pit-stop maintenance < 60s', context: 'Robocon Chiến thuật' },
          ],
        },
        {
          title: 'MCM / ICM (Toán Mô hình hóa Quốc tế), Debate & Học thuật Liên ngành',
          subtitle: 'COMAP MCM/ICM (O-Prize Papers) · Econometrics Case · ICPC World Debate',
          label: 'Quốc tế MCM/ICM',
          seeds: [
            { name: 'MCM/ICM Continuous & Dynamical Models: Hệ PTVP, Dịch tễ SIR & Tối ưu Bền vững', formula: 'Sensitivity Analysis + Phase Plane Stability', context: 'COMAP MCM Problem A' },
            { name: 'MCM/ICM Discrete & Stochastic Optimization: MILP, Agent-Based & Network Simulation', formula: 'Monte Carlo Simulation + Pareto Frontier', context: 'COMAP MCM Problem B' },
            { name: 'ICM Data Insights & Policy Analysis: AHP, TOPSIS, Entropy Weight & Causal Inference', formula: 'Difference-in-Differences & PCA Index', context: 'COMAP ICM Problems C-F' },
            { name: 'LaTeX Academic Typesetting, Trực quan hóa Đa chiều & Báo cáo 25 trang Chuẩn O-Prize', formula: 'Executive Summary sắc bén + Strengths/Weaknesses honest audit', context: 'MCM/ICM Writing' },
            { name: 'Kinh tế Lượng, Tài chính Định lượng (WorldQuant IQC) & Phân tích Case Kinh doanh', formula: 'Alpha Factor Research, Sharpe Ratio & Backtesting', context: 'Quantitative Finance SV' },
            { name: 'Tranh biện Nghị viện Anh (WUDC / BP Debate) & Hùng biện Khoa học Quốc tế', formula: 'Motion framing, Burden of Proof & Strategic Rebuttal', context: 'Debate & Presentation SV' },
          ],
        },
      ];

      const existingTopics = comp.divisions.flatMap((d) => d.topics);
      const divisions: OlympiadDivSpec[] = otherDivs.map((ds, idx) => ({
        title: ds.title,
        subtitle: ds.subtitle,
        description: `Hệ thống chuyên đề chi tiết thi đấu ${ds.title}.`,
        topics: expandCurriculumMatrix(
          [
            {
              codePrefix: `Arena ${idx + 1}`,
              levelLabel: ds.label,
              concepts: crossConcepts(ds.seeds, EXTRA_COMP_MODIFIERS_8, 48),
              pedagogicalTracks: STEM_UNI_TRACKS_6,
            },
          ],
          idx === 0 ? existingTopics : [],
        ),
      }));
      result.push({
        ...comp,
        title: 'Các Cuộc thi Học thuật Quốc tế Khác (CTF, Kaggle/AI, Robocon & MCM/ICM)',
        subtitle: 'An toàn thông tin CTF · AI/Data Science · ABU Robocon · Toán Mô hình hóa MCM/ICM & Quantitative',
        description:
          'Kho 1.150+ chuyên đề thi đấu công nghệ & học thuật quốc tế cho sinh viên: CTF An toàn thông tin, Kaggle/AI Challenge, ABU Robocon và Toán Mô hình hóa MCM/ICM.',
        highlights: [
          'CTF: Web, Pwn, Reverse, Crypto',
          'Kaggle / AI Challenge: Tabular, CV, LLM',
          'ABU Robocon: Cơ khí, Control & Vision',
          'MCM / ICM & Quantitative Finance',
        ],
        divisions,
      });
      continue;
    }

    result.push(comp);
  }

  return result;
}
