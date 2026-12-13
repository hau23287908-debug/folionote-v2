import type {
  NotebookSection,
  NotebookSubject,
  NotebookTopic,
} from '../../types/app';
import { slugifyVi } from './helpers';
import { expandOlympiadCatalogDefs } from './olympiadExpansion';

interface OlympiadCompDef {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  divisions: Array<{
    title: string;
    subtitle: string;
    description: string;
    topics: Array<{
      title: string;
      levelLabel: string;
      summary: string;
      keyPoints: string[];
      suggestedExamIds?: string[];
    }>;
  }>;
}

const OLYMPIAD_UNI_DEFS: OlympiadCompDef[] = [
  {
    id: 'oly-toan-sv',
    code: 'Olympic Toán SV',
    title: 'Olympic Toán Sinh viên Toàn quốc (Bảng A & B)',
    subtitle: 'Hội Toán học Việt Nam · Phân tách Bảng A & Bảng B cho hai môn Đại số & Giải tích',
    description:
      'Tổng hợp chi tiết toàn bộ chuyên đề ôn thi Olympic Toán Sinh viên Việt Nam (OTSV), tách riêng Bảng B (khối kỹ thuật, sư phạm địa phương) và Bảng A (khối chuyên ngành Toán, ĐH trọng điểm).',
    highlights: [
      'Đại số Bảng B & Bảng A',
      'Giải tích Bảng B & Bảng A',
      'Ma trận, Đa thức & Tuyến tính',
      'Dãy số, Chuỗi, Tích phân & PTH',
    ],
    divisions: [
      {
        title: 'Môn Đại số — Bảng B (Chuẩn nền tảng OTSV)',
        subtitle: 'Định thức, Hệ phương trình tuyến tính, Ma trận & Đa thức cơ bản',
        description:
          'Các chuyên đề Đại số trọng tâm dành cho thí sinh Bảng B kỳ thi Olympic Toán Sinh viên.',
        topics: [
          {
            title: 'Định thức cấp n: Biến đổi hàng cột, Quy nạp & Định thức Vandermonde',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Tính định thức ma trận có quy luật số học, ma trận tam giác khối và lập hệ thức truy hồi.',
            keyPoints: [
              'Khai triển Laplace theo hàng/cột ít phần tử khác 0',
              'Định thức Vandermonde và biến thể đối xứng',
              'Thiết lập công thức truy hồi D_n = aD_{n-1} + bD_{n-2}',
            ],
          },
          {
            title: 'Định thức Toeplitz, Ma trận Tuần hoàn (Circulant) & Phép cộng viền',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Sử dụng căn bậc n của đơn vị và kỹ thuật thêm hàng/cột phụ (viền ma trận) để tính định thức.',
            keyPoints: [
              'Định thức ma trận tuần hoàn qua căn đơn vị e^{i 2kπ/n}',
              'Định thức có phần tử a_{ij} = x_i + y_j hoặc a_i b_j',
              'Phương pháp tách ma trận tổng thành tích hai ma trận',
            ],
          },
          {
            title: 'Nghịch đảo ma trận, Lũy thừa A^n & Đa thức ma trận P(A)',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Tính lũy thừa bậc cao của ma trận vuông nhờ tách A = B + N (lũy linh) hoặc chéo hóa.',
            keyPoints: [
              'Khai triển nhị thức Newton cho hai ma trận giao hoán',
              'Tìm A^n bằng phân tích hạng 1 (A = u v^T)',
              'Chứng minh ma trận khả nghịch và tìm A^{-1} bằng đa thức triệt tiêu',
            ],
          },
          {
            title: 'Hạng của ma trận (Rank), Bất đẳng thức hạng & Hệ phương trình tuyến tính',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Biện luận nghiệm hệ Cramer, hệ thuần nhất và chứng minh bất đẳng thức về hạng ma trận.',
            keyPoints: [
              'Bất đẳng thức Frobenius: r(AB) + r(BC) <= r(B) + r(ABC)',
              'Bất đẳng thức Sylvester & r(A + B) <= r(A) + r(B)',
              'Mối liên hệ r(A^T A) = r(A) trên trường số thực',
            ],
          },
          {
            title: 'Không gian véc-tơ, Độc lập tuyến tính & Cơ sở số chiều',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Chứng minh họ véc-tơ/hàm số/đa thức độc lập tuyến tính và xác định số chiều không gian con.',
            keyPoints: [
              'Định thức Wronski cho hệ hàm số',
              'Công thức Grassmann: dim(U+W) = dim U + dim W - dim(U ∩ W)',
              'Không gian nghiệm hệ tuyến tính thuần nhất',
            ],
          },
          {
            title: 'Trị riêng, Véc-tơ riêng, Vết (Trace) & Chéo hóa ma trận thực',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Tính tổng trị riêng qua tr(A), tích qua det(A) và xét điều kiện chéo hóa ma trận.',
            keyPoints: [
              'Đa thức đặc trưng det(A - λI) và bội đại số vs bội hình học',
              'Tính chất tr(AB) = tr(BA) & tr(A^k) = Σ λ_i^k',
              'Trị riêng thực của ma trận đối xứng thực',
            ],
          },
          {
            title: 'Đa thức Bảng B: Định lý Bézout, Vi-ét bậc cao, Tổng Newton & Nghiệm phức',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Tìm đa thức thỏa mãn điều kiện chia hết, đánh giá nghiệm thực/phức và bài toán chia hết đa thức.',
            keyPoints: [
              'Hệ thức Newton tính tổng lũy thừa nghiệm S_k',
              'Định lý Lucas về phân bố nghiệm đạo hàm (Gauss-Lucas)',
              'Xác định đa thức từ bảng giá trị nội suy Lagrange',
            ],
          },
        ],
      },
      {
        title: 'Môn Đại số — Bảng A (Nâng cao & Trừu tượng OTSV)',
        subtitle: 'Cayley-Hamilton, Dạng Jordan, Không gian Euclid/Unita & Đa thức bất khả quy',
        description:
          'Các chuyên đề Đại số chuyên sâu độ khó cao dành cho khối Bảng A kỳ thi Olympic Toán Sinh viên.',
        topics: [
          {
            title: 'Định lý Cayley-Hamilton, Đa thức tối tiểu & Dạng chuẩn Jordan',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Ứng dụng đa thức tối tiểu giải phương trình ma trận, chứng minh đồng dạng và khảo sát ma trận lũy linh.',
            keyPoints: [
              'Điều kiện cần và đủ chéo hóa: đa thức tối tiểu tách biệt nghiệm đơn',
              'Cấu trúc khối Jordan và tính A^n theo khối Jordan',
              'Số hạng không tầm thường của A khi A^k = 0',
            ],
          },
          {
            title: 'Phương trình ma trận AX - XB = C, Ma trận giao hoán & Bất biến đồng dạng',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Giải phương trình Sylvester, khảo sát không gian các ma trận giao hoán với A và bất đẳng thức det(A + B).',
            keyPoints: [
              'Điều kiện nghiệm duy nhất của AX - XB = C (phổ rời nhau)',
              'Không gian tâm hóa C(A) = {X : AX = XA}',
              'Bất đẳng thức det(A^2 + B^2) >= 0 cho A, B giao hoán',
            ],
          },
          {
            title: 'Không gian Euclid, Không gian Unita, Định lý Phổ & Giá trị kỳ dị (SVD)',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Toán tử tự liên hợp, toán tử trực giao, phân rã cực (Polar Decomposition) và bất đẳng thức Hadamard.',
            keyPoints: [
              'Chéo hóa trực giao ma trận đối xứng & Hermitian',
              'Bất đẳng thức Hadamard & Fischer cho ma trận xác định dương',
              'Phân rã giá trị kỳ dị SVD và chuẩn ma trận',
            ],
          },
          {
            title: 'Dạng song tuyến tính, Dạng toàn phương & Định lý quán tính Sylvester',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Chẩn đoán tính xác định dương bằng định thức con chính và ứng dụng vào bất đẳng thức đại số.',
            keyPoints: [
              'Tiêu chuẩn Sylvester cho dạng toàn phương xác định dương',
              'Đưa cặp dạng toàn phương về dạng chính tắc đồng thời',
              'Ma trận Gram và tính độc lập tuyến tính',
            ],
          },
          {
            title: 'Đa thức trên Z, Q, C & Trường hữu hạn F_p (Eisenstein, Perron, Cyclotomic)',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Chứng minh đa thức bất khả quy trên Q[x], phân tích đa thức chia đường tròn và nghiệm đơn vị.',
            keyPoints: [
              'Tiêu chuẩn Eisenstein mở rộng & Tiêu chuẩn Perron/Cohn',
              'Đa thức chia đường tròn Φ_n(x) và tính bất khả quy',
              'Tính chất môđun nghiệm phức (Định lý Eneström-Kakeya)',
            ],
          },
          {
            title: 'Bài toán Tổ hợp & Số học trong đề Đại số Bảng A (Ma trận 0-1, Tổ hợp tuyến tính)',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Dùng hạng ma trận và đại số tuyến tính giải quyết các bài toán tập hợp, đồ thị và bảng số.',
            keyPoints: [
              'Định lý Fisher / Oddtown - Eventown bằng không gian véc-tơ trên F_2',
              'Ma trận kề đồ thị, trị riêng và đếm số đường đi',
              'Tô màu bàn cờ và bất biến tuyến tính trên trường hữu hạn',
            ],
          },
          {
            title: 'Cấu trúc Nhóm, Vành hữu hạn & Vành Ma trận M_n(R) trong đề Bảng A',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Nhóm tuyến tính tổng quát GL_n, SL_n, phần tử lũy đẳng (idempotent) và tính chất giao hoán trong vành.',
            keyPoints: [
              'Tính chất ánh xạ bảo toàn định thức hoặc giao hoán',
              'Định lý Jacobson đơn giản hóa cho vành có x^n = x',
              'Cấp của phần tử trong nhóm hữu hạn và GL_n(F_p)',
            ],
          },
        ],
      },
      {
        title: 'Môn Giải tích — Bảng B (Chuẩn nền tảng OTSV)',
        subtitle: 'Dãy số, Chuỗi, Đạo hàm, Tích phân & Phương trình vi phân cấp 1–2',
        description:
          'Các chuyên đề Giải tích cơ bản và nâng cao vừa sức cho thí sinh Bảng B kỳ thi Olympic Toán SV.',
        topics: [
          {
            title: 'Giới hạn dãy số thực, Định lý Stolz-Cesàro & Định lý Toeplitz',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Tính giới hạn dạng vô định dãy số, trung bình Cesàro và tách dãy con.',
            keyPoints: [
              'Áp dụng Stolz-Cesàro cho tổng tích lũy và tích vô hạn',
              'Tiêu chuẩn kẹp, Weierstrass đơn điệu bị chặn',
              'Tìm phần chính tiệm cận của x_n khi x_n -> 0',
            ],
          },
          {
            title: 'Dãy truy hồi phi tuyến x_{n+1} = f(x_n) & Tốc độ hội tụ',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Khảo sát dãy đơn điệu từng chặng chẵn/lẻ và xác định giới hạn dạng α·n^β.',
            keyPoints: [
              'Phân tích hàm f(x) đồng biến và nghịch biến',
              'Kỹ thuật lấy sai phân nghịch đảo 1/x_{n+1}^k - 1/x_n^k',
              'Xác định tham số để dãy hội tụ hữu hạn',
            ],
          },
          {
            title: 'Chuỗi số dương, Chuỗi đan dấu & Tiêu chuẩn Hội tụ (D’Alembert, Cauchy, Raabe)',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Xét sự hội tụ của chuỗi số, chuỗi lũy thừa và tính tổng chuỗi bằng tích phân/đạo hàm.',
            keyPoints: [
              'Tiêu chuẩn so sánh tương đương và khai triển Maclaurin số hạng tổng quát',
              'Tiêu chuẩn Dirichlet & Abel cho chuỗi bất kỳ',
              'Tìm bán kính hội tụ và tổng chuỗi lũy thừa',
            ],
          },
          {
            title: 'Hàm liên tục, Định lý Bolzano-Cauchy & Điểm bất động trên đoạn [a, b]',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Chứng minh tồn tại nghiệm phương trình f(x) = g(x) bằng hàm liên tục và ánh xạ co.',
            keyPoints: [
              'Chứng minh nghiệm của f(x) = x hoặc f(x + c) = f(x)',
              'Tính chất hàm liên tục đều trên đoạn đóng',
              'Định lý giá trị trung gian cho hàm tích hợp',
            ],
          },
          {
            title: 'Định lý Giá trị Trung bình (Rolle, Lagrange, Cauchy) & Chọn hàm phụ',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Xây dựng hàm phụ g(x) = e^{λx}f(x) hoặc f(x)·h(x) để chứng minh tồn tại điểm c thỏa mãn đẳng thức đạo hàm.',
            keyPoints: [
              'Kỹ thuật nhân thừa số tích phân tìm hàm phụ Rolle',
              'Định lý Darboux về tính chất giá trị trung gian của đạo hàm',
              'Khai triển Taylor-Maclaurin đánh giá bất đẳng thức hàm khả vi',
            ],
          },
          {
            title: 'Tích phân xác định, Tích phân từng phần bậc cao & Bất đẳng thức Tích phân cơ bản',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Tính tích phân chứa hàm ẩn, đổi biến đối xứng và các đánh giá Cauchy-Schwarz tích phân.',
            keyPoints: [
              'Phép đổi biến x = a + b - t & tách tích phân đối xứng',
              'Công thức tích phân từng phần tổng quát & hệ thức truy hồi I_n',
              'Đánh giá cận trên/dưới tích phân theo độ lồi hàm số',
            ],
          },
          {
            title: 'Phương trình vi phân cấp 1, cấp 2 & Khảo sát nghiệm giới hạn',
            levelLabel: 'OTSV · Bảng B',
            summary:
              'Giải PTVP tách biến, tuyến tính, Bernoulli và khảo sát tính bị chặn/tiệm cận của nghiệm.',
            keyPoints: [
              'Nghiệm tổng quát PTVP tuyến tính cấp 2 hệ số hằng',
              'Chứng minh nghiệm PTVP hội tụ khi x -> +∞',
              'Liên hệ giữa phương trình hàm khả vi và PTVP',
            ],
          },
        ],
      },
      {
        title: 'Môn Giải tích — Bảng A (Nâng cao & Chuyên sâu OTSV)',
        subtitle: 'Tích phân suy rộng, Tích phân tham số, Tổng Riemann, Hàm lồi & PTH Giải tích',
        description:
          'Chuyên đề Giải tích cường độ cao dành cho thí sinh Bảng A Olympic Toán Sinh viên.',
        topics: [
          {
            title: 'Tổng Riemann, Giới hạn tổng tích & Xấp xỉ tích phân bậc cao',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Chuyển giới hạn tổng/tích phức tạp về tích phân xác định và ước lượng phần dư bậc O(1/n^2).',
            keyPoints: [
              'Kỹ thuật đánh giá sai số tổng Riemann qua đạo hàm f’(x)',
              'Công thức tổng Euler-Maclaurin sơ cấp',
              'Giới hạn tích phân phụ thuộc tham số n -> ∞',
            ],
          },
          {
            title: 'Tích phân suy rộng, Tiêu chuẩn Dirichlet-Abel & Tích phân Euler (Beta, Gamma)',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Khảo sát hội tụ tuyệt đối/bán hội tụ của tích phân suy rộng và tính tích phân Frullani, Dirichlet.',
            keyPoints: [
              'Tích phân Dirichlet sin(x)/x và công thức Frullani',
              'Mối liên hệ hàm Beta B(p, q) và Gamma Γ(z)',
              'Đổi thứ tự lấy tích phân trong tích phân bội suy rộng',
            ],
          },
          {
            title: 'Đạo hàm dưới dấu tích phân (Quy tắc Leibniz / Feynman Trick) & Chuỗi hàm',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Tính tích phân tham số bằng cách lấy đạo hàm theo tham số và kiểm tra hội tụ đều chuỗi hàm.',
            keyPoints: [
              'Điều kiện hội tụ đều Weierstrass M-test, Dirichlet, Abel',
              'Đổi chỗ giới hạn - tích phân và đạo hàm chuỗi hàm',
              'Tính các tích phân Gauss và tích phân lượng giác bằng tham số',
            ],
          },
          {
            title: 'Bất đẳng thức Tích phân nâng cao (Hölder, Minkowski, Grüss, Hermite-Hadamard)',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Chứng minh bất đẳng thức tích phân sắc nét cho hàm lồi, hàm đơn điệu và đạo hàm.',
            keyPoints: [
              'Bất đẳng thức Steffensen, Chebyshev & Grüss tích phân',
              'Bất đẳng thức Wirtinger & Poincaré liên hệ ∫f^2 và ∫(f’)^2',
              'Bất đẳng thức Opial và biến thể đạo hàm cấp 2',
            ],
          },
          {
            title: 'Khai triển Taylor nâng cao, Định lý Rolle mở rộng & Định lý Điểm bất động Banach',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Ứng dụng phần dư Lagrange/Peano giải quyết bài toán cực trị đạo hàm bậc cao (Landau-Kolmogorov).',
            keyPoints: [
              'Bất đẳng thức Landau-Kolmogorov ||f’||^2 <= 4||f||·||f’’||',
              'Xây dựng dãy lặp Picard trong không gian metric đầy đủ',
              'Số nghiệm tối đa của phương trình chứa đạo hàm bậc k',
            ],
          },
          {
            title: 'Phương trình hàm Giải tích: Liên tục, Khả vi, Tích phân hóa & Hàm lồi trên R',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Giải phương trình hàm kết hợp đạo hàm hai vế, phương trình Jensen và bất đẳng thức hàm lồi.',
            keyPoints: [
              'Đưa phương trình hàm về phương trình vi phân bằng lấy tích phân',
              'Hàm cộng tính bị chặn trên một khoảng (Darboux)',
              'Phương trình hàm chứa tích phân và giới hạn vô cực',
            ],
          },
          {
            title: 'Không gian Metric, Tính Compact, Arzelà-Ascoli & Giải tích nhiều biến OTSV',
            levelLabel: 'OTSV · Bảng A',
            summary:
              'Tập compact trong R^n và C[a,b], cực trị hàm nhiều biến và định lý Weierstrass xấp xỉ đa thức.',
            keyPoints: [
              'Tồn tại đa thức xấp xỉ đều hàm liên tục (Weierstrass)',
              'Ánh xạ co và tập đóng bị chặn trong không gian hoàn chỉnh',
              'Tích phân bội & Đổi biến tọa độ cực, cầu trong đánh giá',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'oly-putnam',
    code: 'Putnam',
    title: 'Putnam Competition (William Lowell Putnam — Bắc Mỹ)',
    subtitle: 'Kỳ thi Toán Đại học danh giá nhất Bắc Mỹ (12 bài / 6 tiếng · Session A & B)',
    description:
      'Chia nhỏ toàn bộ các chủ đề kinh điển của đề thi William Lowell Putnam theo 12 chuyên đề trọng tâm từ A1–A6 đến B1–B6.',
    highlights: [
      'Đại số trừu tượng & Ma trận Putnam',
      'Giải tích & Xác suất hình học',
      'Số học p-adic & Trường hữu hạn',
      'Tổ hợp, Chuồng bồ câu & Điểm lưới',
    ],
    divisions: [
      {
        title: 'Putnam Algebra, Number Theory & Polynomials (A1–A6)',
        subtitle: 'Nhóm, Vành, Trường hữu hạn, Ma trận & Lý thuyết số',
        description: 'Các chủ đề Đại số và Số học tinh tế đặc trưng của Putnam.',
        topics: [
          {
            title: 'Putnam Linear Algebra: Vết (Trace), Hạng ma trận & Cặp ma trận giao hoán',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Phân tích ma trận trên R, C, Q bằng vết, trị riêng và bất biến đại số.',
            keyPoints: ['Kỹ thuật tính tr(A^k) và định lý Cayley-Hamilton', 'Biến đổi đẳng thức ma trận AB - BA = I hoặc lũy đẳng', 'Ước lượng hạng và định thức ma trận nguyên'],
          },
          {
            title: 'Putnam Abstract Algebra: Nhóm hữu hạn, Tác động nhóm & Vành không giao hoán',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Định lý Lagrange, Sylow, Orbit-Stabilizer và cấu trúc vành phần tử lũy đẳng/nghịch đảo.',
            keyPoints: ['Đếm bằng Bổ đề Burnside & tác động nhóm', 'Phân loại nhóm cấp nhỏ & tâm nhóm Z(G)', 'Đồng cấu vành và ideal nguyên tố'],
          },
          {
            title: 'Putnam Polynomials & Trường hữu hạn F_p (Nội suy, Nghiệm đơn vị, Đa thức bất khả quy)',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Đa thức trên F_p, định lý Chevalley-Warning và đánh giá nghiệm phức.',
            keyPoints: ['Đa thức trên Z/pZ và bổ đề Hensel', 'Nghiệm phức nằm trên đường tròn đơn vị', 'Đa thức nhiều biến và tính chia hết'],
          },
          {
            title: 'Putnam Number Theory: Định giá p-adic v_p(n), Hệ cơ số & Phương trình Diophantine',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Sử dụng số mũ đúng p-adic, căn nguyên thủy và tính chất tổ hợp mod p^k.',
            keyPoints: ['Định lý Kummer, Lucas & Wolstenholme trong Putnam', 'Dãy số nguyên định nghĩa bằng truy hồi mod m', 'Bất đẳng thức mật độ tập ước số'],
          },
          {
            title: 'Putnam Algebraic Inequalities & Convexity (Lồi, Jensen & Tổng bình phương SOS)',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Đưa đa thức không âm về tổng các bình phương (SOS) và bất đẳng thức hình thức.',
            keyPoints: ['Biểu diễn đa thức dương một/hai biến thành SOS', 'Bất đẳng thức cho biến bị chặn trên [-1, 1]', 'Ước lượng cực trị qua điểm dừng'],
          },
          {
            title: 'Putnam Functional Equations & Algebraic Structures',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Phương trình hàm trên R, Q, Z^+ kết hợp tính chất đơn điệu, liên tục hoặc đại số.',
            keyPoints: ['Phương trình hàm lặp f(f(x)) và cấu trúc quỹ đạo', 'Giải phương trình hàm đa thức trên C[x]', 'Xây dựng phản ví dụ hoặc chứng minh duy nhất'],
          },
        ],
      },
      {
        title: 'Putnam Analysis, Probability, Combinatorics & Geometry (B1–B6)',
        subtitle: 'Giải tích thực, Tích phân, Xác suất hình học & Tổ hợp không gian',
        description: 'Các chủ đề Giải tích, Xác suất và Tổ hợp hình học nổi bật của Putnam.',
        topics: [
          {
            title: 'Putnam Real Analysis: Chuỗi số, Hội tụ hàm & Tính khả vi nâng cao',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Khảo sát chuỗi số tinh tế, định lý Baire/Darboux và tính chất hàm trơn C^∞.',
            keyPoints: ['Hội tụ chuỗi điều hòa biến thể & khai triển Taylor', 'Hàm khả vi vô hạn và dãy đạo hàm f^{(n)}', 'Xấp xỉ đều đa thức Bernstein & Weierstrass'],
          },
          {
            title: 'Putnam Integration Tricks: Đổi biến đối xứng, Tham số hóa & Tích phân bội',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Đưa tích phân khó về tích phân kép Fubini, tọa độ cực hoặc tính chất bất biến.',
            keyPoints: ['Đổi biến x -> 1/x, x -> a - x và tích phân hàm ngược', 'Biến đổi tích phân nhiều chiều bằng Jacobian', 'Đánh giá tích phân chứa giá trị tuyệt đối'],
          },
          {
            title: 'Putnam Geometric Probability & Linearity of Expectation',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Tính kỳ vọng số giao điểm, diện tích phủ ngẫu nhiên và xác suất hình học trên mặt cầu/đoạn thẳng.',
            keyPoints: ['Tính tuyến tính của kỳ vọng (Linearity of Expectation)', 'Phép chiếu đối xứng trên mặt cầu S^2', 'Hàm sinh xác suất (Probability Generating Functions)'],
          },
          {
            title: 'Putnam Combinatorics: Bijection, Hàm sinh & Nguyên lý Chuồng bồ câu vô hạn',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Kỹ thuật đếm hai chiều, song ánh Catalan/Stirling và bài toán tô màu vô hạn.',
            keyPoints: ['Hàm sinh lũy thừa & hàm sinh thông thường', 'Bổ đề LGV (Lindström-Gessel-Viennot) đếm đường đi không cắt nhau', 'Định lý Ramsey & Chuồng bồ câu trên [0, 1]'],
          },
          {
            title: 'Putnam Discrete Geometry & Minkowski Lattice Points',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Định lý Minkowski về tập lồi đối xứng tâm, Định lý Pick, Helly và bao lồi n chiều.',
            keyPoints: ['Định lý Minkowski: Vol(K) > 2^n chứa điểm lưới khác 0', 'Diện tích đa giác nguyên & Thể tích đơn hình trong R^n', 'Phủ hình học & Bài toán khoảng cách điểm'],
          },
          {
            title: 'Putnam Combinatorial Games, Bất biến & Quy trình thuật toán',
            levelLabel: 'Quốc tế Putnam',
            summary: 'Tìm chiến lược thắng bằng đối xứng, bất biến modulo và hàm thế năng (Monovariant).',
            keyPoints: ['Chiến lược đối xứng & chiến lược ăn cắp nước đi (Strategy Stealing)', 'Hàm thế năng chứng minh quá trình dừng hữu hạn', 'Trò chơi trên bảng số và hoán vị'],
          },
        ],
      },
    ],
  },
  {
    id: 'oly-imc',
    code: 'IMC',
    title: 'IMC (International Mathematics Competition for University Students)',
    subtitle: 'Kỳ thi Toán Sinh viên Quốc tế · Ngôn ngữ tiếng Anh · Cấp độ hàn lâm cao',
    description:
      'Phân rã đầy đủ 10 chuyên đề trọng tâm chuẩn kỳ thi IMC quốc tế trên 2 ngày thi chính thức.',
    highlights: [
      'IMC Linear & Multilinear Algebra',
      'IMC Abstract & Commutative Algebra',
      'IMC Real & Complex Analysis',
      'IMC Algebraic Combinatorics & Geometry',
    ],
    divisions: [
      {
        title: 'IMC Track 1: Linear Algebra, Abstract Algebra & Number Theory',
        subtitle: 'Đại số tuyến tính đa chiều, Lý thuyết nhóm/vành & Số học',
        description: 'Các chuyên đề đại số hàn lâm thường xuất hiện trong các câu khó của IMC.',
        topics: [
          {
            title: 'IMC Linear & Multilinear Algebra (Kronecker Product, Spectral & Matrix Inequalities)',
            levelLabel: 'Quốc tế IMC',
            summary: 'Tích tensor/Kronecker ma trận, bất đẳng thức trị riêng Weyl, Schur-Horn và ma trận khối.',
            keyPoints: ['Tính chất phổ của A ⊗ B và ma trận giao hoán', 'Bất đẳng thức Ky Fan, Weyl & Minkowski cho định thức', 'Cấp của ma trận trên trường hữu hạn & Z'],
          },
          {
            title: 'IMC Abstract Algebra (Groups, Rings, Fields & Finite Geometries)',
            levelLabel: 'Quốc tế IMC',
            summary: 'Nhóm thương, vành đa thức nhiều biến, mở rộng trường và tự đẳng cấu.',
            keyPoints: ['Định lý đồng cấu và cấu trúc ideal trong vành giao hoán', 'Bậc mở rộng trường [L:K] & đa thức tối tiểu', 'Nhóm ma trận trên F_q và tác động lên không gian xạ ảnh'],
          },
          {
            title: 'IMC Polynomials in Multiple Variables & Algebraic Numbers',
            levelLabel: 'Quốc tế IMC',
            summary: 'Số nguyên đại số, đa thức đối xứng nhiều biến và lý thuyết Galois sơ cấp.',
            keyPoints: ['Tính bất khả quy đa thức nhiều biến', 'Tổng vết và chuẩn của số nguyên đại số', 'Định lý Hilbert Nullstellensatz dạng sơ cấp'],
          },
          {
            title: 'IMC Number Theory & Asymptotic Density',
            levelLabel: 'Quốc tế IMC',
            summary: 'Phân bố số nguyên tố, định lý Chebotarev sơ lược, tổng lượng giác và xấp xỉ Diophantine.',
            keyPoints: ['Xấp xỉ Dirichlet & Định lý Roth/Liouville sơ cấp', 'Tổng Gauss & Tổng Jacobi trên trường hữu hạn', 'Mật độ Schnirelmann và hàm đếm ước'],
          },
          {
            title: 'IMC Algebraic Combinatorics (Combinatorial Nullstellensatz & Spectral Graph Theory)',
            levelLabel: 'Quốc tế IMC',
            summary: 'Phương pháp đa thức Alon, phổ ma trận Laplacian đồ thị và không gian véc-tơ tổ hợp.',
            keyPoints: ['Combinatorial Nullstellensatz (Alon)', 'Bất đẳng thức trị riêng đồ thị (Cauchy Interlacing)', 'Định lý Cheeger & Đếm cây khung Kirchhoff'],
          },
        ],
      },
      {
        title: 'IMC Track 2: Real Analysis, Complex Analysis, Measure & Geometry',
        subtitle: 'Giải tích phức, Độ đo sơ lược, Không gian hàm & Hình học lồi',
        description: 'Các chuyên đề giải tích cao cấp và hình học không gian của đề thi IMC.',
        topics: [
          {
            title: 'IMC Real Analysis & Metric Spaces (Arzelà-Ascoli, Baire Category & Fixed Points)',
            levelLabel: 'Quốc tế IMC',
            summary: 'Hội tụ đều, họ hàm đồng liên tục, định lý phạm trù Baire và phương trình hàm.',
            keyPoints: ['Tiêu chuẩn Arzelà-Ascoli cho tập compact trong C[a,b]', 'Định lý phạm trù Baire chứng minh tồn tại hàm đặc biệt', 'Tính đo được sơ cấp & hàm biến phân bị chặn (BV)'],
          },
          {
            title: 'IMC Complex Analysis (Cauchy Integral, Liouville, Rouché & Residues)',
            levelLabel: 'Quốc tế IMC',
            summary: 'Ứng dụng hàm chỉnh hình, định lý Rouché đếm nghiệm và tính tích phân thực bằng thặng dư.',
            keyPoints: ['Định lý tích phân Cauchy & Công thức Cauchy bậc cao', 'Định lý Rouché và Nguyên lý Argument đếm không điểm', 'Định lý Liouville, Định lý Picard nhỏ & Nguyên lý cực đại môđun'],
          },
          {
            title: 'IMC Fourier Series, Parseval Identity & Trigonometric Polynomials',
            levelLabel: 'Quốc tế IMC',
            summary: 'Khai triển Fourier, định lý Fejér và cực trị đa thức lượng giác trên đường tròn đơn vị.',
            keyPoints: ['Đẳng thức Parseval và Bất đẳng thức Wirtinger', 'Bất đẳng thức Bernstein cho đạo hàm đa thức lượng giác', 'Tính chính quy của hàm qua hệ số Fourier'],
          },
          {
            title: 'IMC Convex & Discrete Geometry (Helly, Radon, Carathéodory & Brunn-Minkowski)',
            levelLabel: 'Quốc tế IMC',
            summary: 'Tính chất hình học tập lồi trong R^n, bất đẳng thức đẳng chu và bao lồi.',
            keyPoints: ['Định lý Helly, Radon & Carathéodory trong R^d', 'Định lý Borsuk-Ulam sơ cấp (Ham Sandwich Theorem)', 'Thể tích hỗn hợp và Bất đẳng thức Brunn-Minkowski'],
          },
          {
            title: 'IMC Differential Equations, Calculus of Variations & Integral Inequalities',
            levelLabel: 'Quốc tế IMC',
            summary: 'Khảo sát quỹ đạo hệ phương trình vi phân, định lý Sturm-Liouville sơ lược và biến phân.',
            keyPoints: ['Phương trình Euler-Lagrange cho bài toán cực trị phiếm hàm', 'Định lý so sánh Sturm cho nghiệm PTVP cấp 2', 'Đánh giá tích phân trên miền lồi R^n'],
          },
        ],
      },
    ],
  },
  {
    id: 'oly-tin-sv-olp',
    code: 'Olympic Tin SV',
    title: 'Olympic Tin học Sinh viên Việt Nam (OLP)',
    subtitle: 'Hội Tin học Việt Nam · Siêu Cúp, Chuyên Tin, Không Chuyên/CĐ & Nguồn mở/Procon',
    description:
      'Phân tách đầy đủ các khối thi đấu lập trình của OLP: Khối Siêu Cúp, Khối Chuyên Tin, Khối Không Chuyên/Cao đẳng và Khối Phần mềm Nguồn mở/Procon.',
    highlights: [
      'Khối Siêu Cúp (Super Cup)',
      'Khối Chuyên Tin (OLP Chuyên)',
      'Khối Không Chuyên & Cao đẳng',
      'Khối Phần mềm Nguồn mở & Procon',
    ],
    divisions: [
      {
        title: 'Khối Siêu Cúp OLP (Super Cup — Độ khó Quốc tế)',
        subtitle: 'Cấu trúc dữ liệu bậc cao, Luồng, Tối ưu DP & Hình học tính toán',
        description: 'Chuyên đề thuật toán chuyên sâu cho bảng đấu cao nhất của OLP Sinh viên.',
        topics: [
          {
            title: 'Siêu Cúp: Persistent Segment Tree, Segment Tree Beats & Treap / Splay Tree',
            levelLabel: 'OLP · Siêu Cúp',
            summary: 'Truy vấn lịch sử (Persistent), cập nhật min/max đoạn (Ji Driver) và tách ghép cây động.',
            keyPoints: ['Persistent Segment Tree cho truy vấn k-th trên đoạn', 'Segment Tree Beats (chmin/chmax/chia nguyên)', 'Implicit Treap xử lý đảo đoạn và cắt ghép mảng'],
            suggestedExamIds: ['exam-sample-dsa'],
          },
          {
            title: 'Siêu Cúp: Link-Cut Tree, Dynamic Connectivity & Heavy-Light Decomposition',
            levelLabel: 'OLP · Siêu Cúp',
            summary: 'Cấu trúc dữ liệu cây động Link-Cut Tree và xử lý đồ thị thêm/xóa cạnh offline.',
            keyPoints: ['HLD kết hợp Fenwick/Segment Tree', 'Offline Dynamic Connectivity bằng Segment Tree thời gian', 'Centroid Decomposition & Small-to-Large Merging'],
          },
          {
            title: 'Siêu Cúp: Tối ưu Quy hoạch động (Convex Hull Trick, Li Chao, Knuth, Aliens Trick)',
            levelLabel: 'OLP · Siêu Cúp',
            summary: 'Giảm độ phức tạp DP từ O(N^2) xuống O(N log N) bằng hình học và Lagrange Multiplier.',
            keyPoints: ['Li Chao Tree cho hàm tuyến tính tổng quát', 'Divide & Conquer DP Optimization (tính đơn điệu điểm chia)', 'Aliens Trick (WQS Binary Search) khử số đoạn k'],
          },
          {
            title: 'Siêu Cúp: Luồng cực đại (Dinic/HLPP), Min-Cost Flow & Cặp ghép tổng quát Blossom',
            levelLabel: 'OLP · Siêu Cúp',
            summary: 'Mô hình hóa bài toán chọn tập, luồng có cận dưới và ghép cặp đồ thị bất kỳ.',
            keyPoints: ['Edmonds Blossom Algorithm cho đồ thị không hai phía', 'Min-Cost Max-Flow với Johnson Potential', 'Project Selection Problem (Min-Cut trên đồ thị phụ thuộc)'],
          },
          {
            title: 'Siêu Cúp: Biến đổi Đa thức NTT / FFT, Berlekamp-Massey & Hàm sinh',
            levelLabel: 'OLP · Siêu Cúp',
            summary: 'Nhân đa thức tốc độ cao, tính số hạng thứ N của dãy truy hồi tuyến tính bằng Kitamasa.',
            keyPoints: ['NTT modulo 998244353 và Arbitrary Mod FFT', 'Tìm công thức truy hồi ngắn nhất Berlekamp-Massey', 'Inverse, Log, Exp trên vành đa thức hình thức'],
          },
        ],
      },
      {
        title: 'Khối Chuyên Tin OLP (Chuyên ngành CNTT)',
        subtitle: 'Cấu trúc dữ liệu chuẩn, Đồ thị, Quy hoạch động & Chuỗi',
        description: 'Chuyên đề thuật toán trọng tâm dành cho thí sinh Khối Chuyên Tin OLP.',
        topics: [
          {
            title: 'Chuyên Tin: Segment Tree Lazy, Fenwick 2D, Sparse Table & Disjoint Set Rollback',
            levelLabel: 'OLP · Chuyên Tin',
            summary: 'Làm chủ các cấu trúc truy vấn đoạn phổ biến nhất trong đề thi Chuyên Tin.',
            keyPoints: ['Lazy Propagation đa phép toán (cộng, nhân, gán)', 'DSU với Rollback và Bipartite Checking', 'RMQ O(1) với Sparse Table & Mo’s Algorithm'],
            suggestedExamIds: ['exam-sample-dsa'],
          },
          {
            title: 'Chuyên Tin: Thành phần liên thông mạnh Tarjan, Cầu-Khớp, 2-SAT & Eulerian Path',
            levelLabel: 'OLP · Chuyên Tin',
            summary: 'Giải quyết các bài toán đồ thị có hướng, rút gọn DAG và thỏa mãn mệnh đề logic 2-SAT.',
            keyPoints: ['Thuật toán Tarjan tìm SCC, Cầu và Khớp', 'Biểu diễn điều kiện logic bằng đồ thị kéo theo 2-SAT', 'Cây DFS và ứng dụng giải bài toán đồ thị phẳng'],
          },
          {
            title: 'Chuyên Tin: DP trên Cây, DP Bitmask, DP Chữ số & Broken Profile',
            levelLabel: 'OLP · Chuyên Tin',
            summary: 'Kỹ thuật chuyển trạng thái quy hoạch động trên tập con, cây phân cấp và lưới hẹp.',
            keyPoints: ['Rerooting DP (DP hai lượt trên cây)', 'SOS DP (Sum over Subsets) O(N 2^N)', 'DP chữ số xử lý ràng buộc chia hết và đếm'],
          },
          {
            title: 'Chuyên Tin: Xử lý xâu (KMP, Z-Algorithm, Rolling Hash & Trie nhị phân/ký tự)',
            levelLabel: 'OLP · Chuyên Tin',
            summary: 'So khớp mẫu, tìm tiền tố-hậu tố và tối ưu XOR lớn nhất bằng Binary Trie.',
            keyPoints: ['Double Hashing tránh xung đột Birthday Paradox', 'KMP Automaton kết hợp Quy hoạch động', 'Binary Trie tìm cặp XOR Max / đếm cặp XOR < K'],
          },
          {
            title: 'Chuyên Tin: Số học Đồng dư, Nghịch đảo Modulo, CRT & Đếm Tổ hợp',
            levelLabel: 'OLP · Chuyên Tin',
            summary: 'Tính tổ hợp C(n, k) mod p, bao hàm - loại trừ và biến đổi Möbius cơ bản.',
            keyPoints: ['Định lý Lucas & Tổ hợp mod hợp số bằng CRT', 'Sàng Eratosthenes phân đoạn & tính phi hàm Euler', 'Đếm bằng Nguyên lý Bao hàm - Loại trừ (Inclusion-Exclusion)'],
          },
        ],
      },
      {
        title: 'Khối Không Chuyên, Cao đẳng & Khối Phần mềm Nguồn mở / Procon',
        subtitle: 'Thuật toán nền tảng khối Không Chuyên & Dự án Nguồn mở / AI Heuristic',
        description:
          'Bao gồm cả lộ trình thuật toán cho Khối Không Chuyên/Cao đẳng và phần thi đồng đội Nguồn mở / Procon.',
        topics: [
          {
            title: 'Không Chuyên & Cao đẳng: Chia để trị, Tìm kiếm nhị phân theo đáp án & Hai con trỏ',
            levelLabel: 'OLP · Không Chuyên',
            summary: 'Các bài toán tối ưu hàm đơn điệu, trượt cửa sổ và sắp xếp sự kiện.',
            keyPoints: ['Binary Search on Answer & Ternary Search', 'Kỹ thuật Two Pointers & Prefix Sum 1D/2D', 'Tham lam sắp xếp khoảng (Interval Scheduling)'],
          },
          {
            title: 'Không Chuyên & Cao đẳng: BFS/DFS, Dijkstra, Kruskal MST & DP Balo/LIS cơ bản',
            levelLabel: 'OLP · Không Chuyên',
            summary: 'Nền tảng đồ thị không trọng số/có trọng số và quy hoạch động 1 chiều/2 chiều.',
            keyPoints: ['BFS đa nguồn & 0-1 BFS với deque', 'Dijkstra trên ma trận lưới / đồ thị thưa', 'Knapsack 0/1, Coin Change & LIS O(N log N)'],
          },
          {
            title: 'Không Chuyên & Cao đẳng: Số học cơ bản, Ước chung lớn nhất & Quay lui nhánh cận',
            levelLabel: 'OLP · Không Chuyên',
            summary: 'Phân tích thừa số nguyên tố O(√N), lũy thừa nhị phân và vét cạn thông minh.',
            keyPoints: ['Fast Modular Exponentiation & Sàng ước nguyên tố nhỏ nhất', 'Backtracking sinh hoán vị/tổ hợp có cắt tỉa', 'Kỹ thuật Meet-in-the-Middle cho N <= 40'],
          },
          {
            title: 'Khối Phần mềm Nguồn mở (OSS): Kiến trúc Cloud-Native, Docker, API & An toàn hệ thống',
            levelLabel: 'OLP · Nguồn mở',
            summary: 'Xây dựng sản phẩm mã nguồn mở hoàn chỉnh có CI/CD, giấy phép Open Source và khả năng mở rộng.',
            keyPoints: ['Thiết kế Microservice, Docker Compose & CI/CD GitHub Actions', 'Tài liệu hóa kiến trúc, OpenAPI & Kiểm thử tự động', 'Quản lý mã nguồn chuẩn cộng đồng & License (MIT/Apache 2.0)'],
            suggestedExamIds: ['exam-sample-raft'],
          },
          {
            title: 'Khối Procon Việt Nam: Heuristic Search, Simulated Annealing, Beam Search & MCTS',
            levelLabel: 'OLP · Procon',
            summary: 'Chiến lược tối ưu hóa tổ hợp bài toán NP-hard trong thời gian giới hạn của đề thi Procon.',
            keyPoints: ['Beam Search & Iterative Deepening cho tìm kiếm không gian trạng thái', 'Simulated Annealing (Tôi luyện) & Hill Climbing', 'Monte Carlo Tree Search (MCTS) cho trò chơi chiến thuật'],
          },
        ],
      },
    ],
  },
  {
    id: 'oly-icpc',
    code: 'ICPC / ICBC',
    title: 'ICPC — Lập trình Sinh viên Quốc tế (Regional / Asia / World Finals)',
    subtitle: 'International Collegiate Programming Contest (bao gồm tên gọi ICPC / ICBC)',
    description:
      'Toàn bộ 12 chuyên đề thuật toán đồng đội 3 người chuẩn ICPC Provincial, National, Asia Pacific và World Finals.',
    highlights: [
      'FFT / NTT & Đại số ICPC',
      'Số học lớn & Khử Gauss F_2',
      'Luồng, HLD & Cây ICPC',
      'Hình học tính toán & Chuỗi nâng cao',
    ],
    divisions: [
      {
        title: 'ICPC Core: Data Structures, Graphs, Flows & DP Optimizations',
        subtitle: 'Cấu trúc dữ liệu, Luồng, Đường đi trên cây & Quy hoạch động nâng cao',
        description: 'Nửa thứ nhất của bộ chuyên đề chuẩn bị ICPC Team Reference Document (Notebook).',
        topics: [
          {
            title: 'ICPC Flows & Matchings: Dinic Scaling, Circulation Lower-Bound & Gomory-Hu Tree',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Xây dựng mạng luồng có cận dưới/trên, Minimum Cost Flow và cắt cực tiểu trên mọi cặp đỉnh.',
            keyPoints: ['Dinic O(V^2 E) / O(E √V) cho đồ thị hai phía', 'Mạng luồng tuần hoàn có nhu cầu cạnh (Demand/Lower bound)', 'Gomory-Hu Tree nén toàn bộ N(N-1)/2 cặp Max-Flow'],
          },
          {
            title: 'ICPC Tree Algorithms: HLD, Centroid Decomposition, DSU on Tree & Virtual Tree',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Xử lý truy vấn đường đi/cây con trên cây và nén cây theo tập đỉnh quan trọng.',
            keyPoints: ['Xây dựng Virtual Tree (Auxiliary Tree) bằng stack đơn điệu O(K log K)', 'Centroid Decomposition cho truy vấn khoảng cách cây', 'Euler Tour & LCA O(1) với Sparse Table'],
          },
          {
            title: 'ICPC Advanced Graph Theory: Dominator Tree, Matroid Intersection & Planar Graphs',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Thuật toán Lengauer-Tarjan tìm Dominator Tree, giao của 2 Matroid và đồ thị đối ngẫu phẳng.',
            keyPoints: ['Lengauer-Tarjan Dominator Tree O(M α(N))', 'Matroid Intersection cho bài toán độc lập hai ràng buộc', 'Đồ thị phẳng & công thức Euler V - E + F = 2'],
          },
          {
            title: 'ICPC Advanced Data Structures: Persistent Trie, Wavelet Tree & KD-Tree',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Wavelet Tree truy vấn thứ tự phân vị đoạn, Persistent Data Structures và KD-Tree 2D.',
            keyPoints: ['Wavelet Tree cho range quantile & range count <= K', 'Persistent DSU & Persistent Segment Tree', 'KD-Tree tìm láng giềng gần nhất và cập nhật hình chữ nhật'],
          },
          {
            title: 'ICPC Dynamic Programming Optimizations: CHT, Li Chao, Knuth, Slope Trick & Matrix DP',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Slope Trick theo dõi hàm lồi từng khúc bằng Priority Queue và nhân ma trận min-plus.',
            keyPoints: ['Slope Trick cho bài toán làm phẳng dãy số', 'Nhân ma trận trên Segment Tree (Dynamic DP)', 'Monotone Queue & SOS DP / Subset Convolution'],
          },
          {
            title: 'ICPC Sqrt Decomposition, Mo’s Algorithm (3D / on Tree) & Interactive Problems',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Truy vấn ngoại tuyến Mo có cập nhật, Mo trên đường đi cây và chiến lược truy vấn tương tác.',
            keyPoints: ['Mo’s Algorithm với Hilbert Curve Ordering giảm hằng số', 'Mo’s on Tree qua Euler Tour', 'Kỹ thuật Adaptive Interactive & Binary Search thích nghi'],
          },
        ],
      },
      {
        title: 'ICPC Math, Strings, Computational Geometry & Game Theory',
        subtitle: 'FFT/NTT, Xác suất, Suffix Automaton, Hình học tính toán & Trò chơi',
        description: 'Nửa thứ hai của bộ chuyên đề ICPC cho bài toán Toán, Xâu, Hình học và Game.',
        topics: [
          {
            title: 'ICPC Number Theory: Miller-Rabin 64-bit, Pollard’s Rho, Discrete Log & Tonelli-Shanks',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Phân tích số 10^{18}, tính logarit rời rạc Baby-step Giant-step và căn bậc 2 mod p.',
            keyPoints: ['Deterministic Miller-Rabin với 7 cơ số cho uint64', 'Pollard’s Rho với Brent cycle finding', 'Baby-step Giant-step (BSGS) & Pohlig-Hellman'],
          },
          {
            title: 'ICPC Linear Algebra & Polynomials: FFT/NTT, FWHT (XOR/AND/OR) & Gaussian Elimination',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Biến đổi Walsh-Hadamard nhanh cho phép chập bit và khử Gauss/XOR Basis.',
            keyPoints: ['Fast Walsh-Hadamard Transform (FWHT) trên XOR/OR/AND', 'XOR Basis (Linear Basis) tìm giá trị cực đại tập con', 'Định thức ma trận mod P & Kirchhoff Matrix-Tree Theorem'],
          },
          {
            title: 'ICPC Combinatorics, Expected Value & Markov Chains',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Đếm bất biến Burnside/Pólya và giải hệ phương trình kỳ vọng trên đồ thị Markov.',
            keyPoints: ['Định lý đếm Pólya (Pólya Enumeration Theorem)', 'Giải hệ tuyến tính cho kỳ vọng dừng trên đồ thị ngẫu nhiên', 'Số Catalan, Stirling loại I/II & Phân hoạch nguyên'],
          },
          {
            title: 'ICPC String Algorithms: Suffix Array (SA-IS), Suffix Automaton (SAM) & Eertree',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Xây dựng Suffix Automaton đếm xâu con phân biệt và Palindromic Tree (Eertree) xử lý đối xứng.',
            keyPoints: ['Suffix Array + LCP (Kasai) kết hợp RMQ', 'Suffix Automaton (SAM) đếm tần suất và xâu con chung dài nhất', 'Aho-Corasick Automaton & Palindromic Tree (Eertree)'],
          },
          {
            title: 'ICPC Computational Geometry 2D/3D: Half-Plane, Minkowski Sum, Voronoi & Welzl',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Giao nửa mặt phẳng O(N log N), tổng Minkowski hai đa giác lồi và hình học không gian 3D.',
            keyPoints: ['Half-plane Intersection & Lõi đa giác', 'Minkowski Sum tính khoảng cách giữa 2 đa giác lồi', 'Welzl Minimum Enclosing Circle & 3D Convex Hull'],
          },
          {
            title: 'ICPC Game Theory: Sprague-Grundy, Misère Nim & Green Hackenbush',
            levelLabel: 'Quốc tế ICPC',
            summary: 'Phân tích trò chơi tổ hợp bất kỳ qua giá trị Grundy (mex) và định lý Colon Principle.',
            keyPoints: ['Định lý Sprague-Grundy và XOR các trò chơi độc lập', 'Misère Nim (phiên bản người đi cuối thua)', 'Green Hackenbush trên cây & đồ thị'],
          },
        ],
      },
    ],
  },
  {
    id: 'oly-vat-ly-co-hoc',
    code: 'Olympic Lý - Cơ',
    title: 'Olympic Vật lí & Olympic Cơ học Sinh viên Toàn quốc',
    subtitle: 'Các môn thi Cơ học Truyền thống / Tin học & Olympic Vật lí Sinh viên (SPhO)',
    description:
      'Tách riêng toàn bộ các môn thi của Olympic Cơ học Sinh viên Toàn quốc (7–12 môn) và 3 phần thi của Olympic Vật lí Sinh viên Toàn quốc (SPhO).',
    highlights: [
      'Cơ lý thuyết & Sức bền',
      'Cơ kết cấu, Thủy lực & Cơ đất',
      'Nguyên lý máy & Chi tiết máy',
      'SPhO Trắc nghiệm, Giải toán & Thực nghiệm',
    ],
    divisions: [
      {
        title: 'Olympic Cơ học Sinh viên Toàn quốc (Các môn thi chuyên biệt)',
        subtitle: 'Cơ lý thuyết · Sức bền · Cơ kết cấu · Thủy lực · Cơ học đất · Nguyên lý máy',
        description: 'Toàn bộ các phân môn truyền thống và ứng dụng tin học của Olympic Cơ học Sinh viên.',
        topics: [
          {
            title: 'Môn Cơ học Lý thuyết: Tĩnh học hệ vật, Động học cơ cấu phẳng & Tâm vận tốc tức thời',
            levelLabel: 'Olympic Cơ học SV',
            summary: 'Phân tích phản lực liên kết, ma sát trượt/lăn và xác định vận tốc - gia tốc Coriolis.',
            keyPoints: ['Giải phóng liên kết & phương trình cân bằng tĩnh học', 'Phương pháp tâm vận tốc tức thời (TVTTT)', 'Hợp chuyển động & gia tốc Coriolis'],
          },
          {
            title: 'Môn Cơ học Lý thuyết: Động lực học, Định lý tổng quát & Phương trình Lagrange loại II',
            levelLabel: 'Olympic Cơ học SV',
            summary: 'Áp dụng định lý động lượng, mômen động lượng, công - động năng và tọa độ suy rộng.',
            keyPoints: ['Mômen quán tính vật rắn & định lý Huygens-Steiner', 'Nguyên lý D’Alembert & Nguyên lý Di chuyển khả dĩ', 'Lập phương trình vi phân dao động bằng Lagrange II'],
          },
          {
            title: 'Môn Sức bền Vật liệu: Biểu đồ Nội lực, Thanh chịu lực phức tạp & Ổn định thanh nén',
            levelLabel: 'Olympic Cơ học SV',
            summary: 'Vẽ biểu đồ lực cắt Q, mômen uốn M, xoắn T; tính độ võng và kiểm tra bền theo các thuyết bền.',
            keyPoints: ['Uốn phẳng, uốn xiên & uốn xoắn đồng thời', 'Phương pháp tích phân vạn năng & Vereshagin tính chuyển vị', 'Bài toán siêu tĩnh & Lực tới hạn Euler'],
          },
          {
            title: 'Môn Cơ học Kết cấu: Hệ tĩnh định, Đường ảnh hưởng & Hệ siêu tĩnh (Phương pháp Lực / Chuyển vị)',
            levelLabel: 'Olympic Cơ học SV',
            summary: 'Phân tích dàn, khung phẳng dưới tải trọng di động và tính khung siêu tĩnh đối xứng.',
            keyPoints: ['Vẽ đường ảnh hưởng nội lực hệ ghép tĩnh định', 'Phương pháp lực rút gọn với trục đối xứng', 'Phương pháp chuyển vị cho khung siêu tĩnh bậc cao'],
          },
          {
            title: 'Môn Thủy lực: Thủy tĩnh học, Phương trình Bernoulli & Dòng chảy trong ống / kênh hở',
            levelLabel: 'Olympic Cơ học SV',
            summary: 'Tính áp lực thủy tĩnh lên thành cong, tổn thất cột nước dọc đường/cục bộ và dòng đều trong kênh.',
            keyPoints: ['Vật thể áp lực và áp lực lên tấm phẳng/cong', 'Phương trình Bernoulli cho dòng có ma sát & máy bơm', 'Đập tràn và đường mặt nước dòng chảy ổn định'],
          },
          {
            title: 'Môn Cơ học Đất & Nguyên lý máy - Chi tiết máy (và Ứng dụng Tin học)',
            levelLabel: 'Olympic Cơ học SV',
            summary: 'Ứng suất hữu hiệu Terzaghi, sức chịu tải nền móng; phân tích cơ cấu 4 khâu bản lề & bánh răng.',
            keyPoints: ['Cố kết thấm 1D và ổn định mái dốc trong Cơ học đất', 'Tổng hợp cơ cấu cam, bánh răng thân khai & hộp giảm tốc', 'Lập trình giải số bài toán Cơ học bằng C++/Python/MATLAB'],
          },
        ],
      },
      {
        title: 'Olympic Vật lí Sinh viên Toàn quốc (SPhO)',
        subtitle: 'Phần thi Trắc nghiệm · Phần thi Giải bài tập · Phần thi Thực nghiệm',
        description: 'Chuyên đề chuyên sâu chuẩn bị cho 3 nội dung thi đấu của SPhO.',
        topics: [
          {
            title: 'SPhO Phần Giải bài tập: Cơ học tương đối tính, Vật rắn & Dao động phi tuyến',
            levelLabel: 'Olympic Vật lí SV',
            summary: 'Các bài toán giải tích cơ học có ma sát, dây xích, chất lưu và phép biến đổi Lorentz.',
            keyPoints: ['Động lực học vật có khối lượng biến thiên & va chạm', 'Dao động kết hợp nhiều bậc tự do & tần số riêng', 'Động lực học tương đối tính hẹp'],
          },
          {
            title: 'SPhO Phần Giải bài tập: Nhiệt động lực học, Vật lí thống kê & Điện từ Maxwell',
            levelLabel: 'Olympic Vật lí SV',
            summary: 'Chu trình nhiệt động, phân bố Boltzmann-Maxwell và cảm ứng điện từ, bức xạ sóng.',
            keyPoints: ['Entropy, thế nhiệt động & chuyển pha Clausius-Clapeyron', 'Định lý Gauss, Ampère & phương trình sóng điện từ', 'Mạch điện xoay chiều & hiện tượng tự cảm hỗ cảm'],
          },
          {
            title: 'SPhO Phần Giải bài tập: Quang học sóng, Giao thoa - Nhiễu xạ & Lượng tử sơ lược',
            levelLabel: 'Olympic Vật lí SV',
            summary: 'Nhiễu xạ Fraunhofer/Fresnel, phân cực ánh sáng, hiệu ứng Compton và phương trình Schrödinger 1D.',
            keyPoints: ['Giao thoa màng mỏng, giao thoa kế Michelson & cách tử', 'Bức xạ vật đen Planck & hiệu ứng quang điện', 'Giếng thế vuông góc và xuyên hầm lượng tử'],
          },
          {
            title: 'SPhO Phần Trắc nghiệm nhanh & Thực nghiệm đo đạc, Xử lý sai số Vật lí',
            levelLabel: 'Olympic Vật lí SV',
            summary: 'Kỹ thuật sử dụng dao động ký, quang phổ kế, cầu điện trở và ước lượng sai số bình phương tối thiểu.',
            keyPoints: ['Xử lý số liệu thực nghiệm và vẽ đồ thị sai số', 'Kỹ thuật đo gia tốc, mômen quán tính và hằng số Planck', 'Ôn tập trắc nghiệm nhanh lý thuyết Vật lí đại cương'],
          },
        ],
      },
    ],
  },
  {
    id: 'oly-hoa-sv',
    code: 'Olympic Hóa SV',
    title: 'Olympic Hóa học Sinh viên Toàn quốc',
    subtitle: 'Hội Hóa học Việt Nam · Phân tách Bảng A (Chuyên Hóa), Bảng B (Kỹ thuật) & Bảng C',
    description:
      'Tổng hợp chuyên đề Lý thuyết và Thực hành cho cả 3 bảng thi đấu Olympic Hóa học Sinh viên Toàn quốc.',
    highlights: [
      'Bảng A: Chuyên ngành Hóa học',
      'Bảng B & C: Kỹ thuật & Không chuyên',
      'Hóa phân tích & Phổ NMR/IR/MS',
      'Thực hành Chuẩn độ & Tổng hợp',
    ],
    divisions: [
      {
        title: 'Bảng A — Chuyên ngành Hóa học (Lý thuyết Chuyên sâu)',
        subtitle: 'Hóa lượng tử, Nhiệt động, Vô cơ phức chất & Hữu cơ tổng hợp nâng cao',
        description: 'Dành cho sinh viên các ngành Hóa học, Sư phạm Hóa và Dược/Công nghệ Hóa.',
        topics: [
          {
            title: 'Bảng A: Hóa lượng tử, Đối xứng phân tử (Point Group) & Thuyết Orbital phân tử (MO)',
            levelLabel: 'Olympic Hóa SV · Bảng A',
            summary: 'Xây dựng giản đồ MO cho phân tử nhiều nguyên tử, lai hóa và phương pháp Hückel cho hệ liên hợp.',
            keyPoints: ['Bảng đặc trưng nhóm điểm đối xứng phân tử', 'Giản đồ MO cho phức chất bát diện (σ và π)', 'Phương pháp Hückel tính năng lượng π và tính thơm'],
          },
          {
            title: 'Bảng A: Nhiệt động lực học, Điện hóa học & Động học phản ứng phức tạp',
            levelLabel: 'Olympic Hóa SV · Bảng A',
            summary: 'Cân bằng pha Gibbs, thế hóa học, động học phản ứng nối tiếp - dây chuyền và cơ chế xúc tác.',
            keyPoints: ['Phương trình Nernst, pin nồng độ & thế Latimer-Frost', 'Phương pháp nồng độ dừng (SSA) cho cơ chế đa bước', 'Phương trình Eyring & thuyết trạng thái chuyển tiếp'],
          },
          {
            title: 'Bảng A: Hóa Vô cơ, Hóa học Phức chất (CFT/LFT) & Cấu trúc Tinh thể rắn',
            levelLabel: 'Olympic Hóa SV · Bảng A',
            summary: 'Năng lượng làm bền trường tinh thể CFSE, hiệu ứng Jahn-Teller, từ tính và mạng tinh thể ion.',
            keyPoints: ['Phổ hấp thụ d-d và dãy quang hóa của phối tử', 'Phản ứng thế phối tử & hiệu ứng trans trong phức Pt(II)', 'Cấu trúc tinh thể NaCl, CsCl, ZnS, Fluorite & Spinel'],
          },
          {
            title: 'Bảng A: Hóa Hữu cơ Cơ chế, Lập thể, Phản ứng Vòng hóa (Woodward-Hoffmann) & Phổ học',
            levelLabel: 'Olympic Hóa SV · Bảng A',
            summary: 'Thiết kế chuỗi tổng hợp đa bước, phản ứng pericyclic và biện luận cấu trúc bằng 1H/13C-NMR, IR, MS.',
            keyPoints: ['Phản ứng Diels-Alder, Sigmatropic & bảo toàn đối xứng orbital', 'Kiểm soát lập thể chọn lọc đối quang (Enantioselectivity)', 'Giải mã cấu trúc từ độ dịch chuyển hóa học và hằng số ghép spin J'],
          },
        ],
      },
      {
        title: 'Bảng B, Bảng C & Phần Thi Thực Hành Phòng Thí Nghiệm',
        subtitle: 'Hóa đại cương kỹ thuật, Phân tích thể tích & Kỹ năng Thực hành',
        description: 'Ôn luyện lý thuyết Bảng B/C và quy trình thực hành chuẩn độ - tổng hợp hữu cơ.',
        topics: [
          {
            title: 'Bảng B & C: Cấu tạo nguyên tử, Liên kết hóa học & Nhiệt hóa học cơ sở',
            levelLabel: 'Olympic Hóa SV · Bảng B/C',
            summary: 'Nắm vững bài toán lượng tử cơ bản, quy tắc Slater, lý thuyết VSEPR và định luật Hess.',
            keyPoints: ['Bán kính nguyên tử, năng lượng ion hóa & tính chất tuần hoàn', 'Hình học phân tử VSEPR và mômen lưỡng cực', 'Tính biến thiên Enthalpy, Entropy và Năng lượng tự do Gibbs'],
          },
          {
            title: 'Bảng B & C: Cân bằng dung dịch, Axit-Bazơ, Độ tan kết tủa & Điện hóa cơ bản',
            levelLabel: 'Olympic Hóa SV · Bảng B/C',
            summary: 'Tính pH hệ đệm, đa axit, tích số tan T và điện phân dung dịch/nóng chảy.',
            keyPoints: ['Tính pH dung dịch hỗn hợp axit yếu và muối thủy phân', 'Điều kiện kết tủa phân đoạn & tạo phức hòa tan', 'Định luật Faraday và cân bằng phản ứng oxy hóa khử'],
          },
          {
            title: 'Hóa Phân tích & Thực hành Chuẩn độ (Axit-Bazơ, Complexon EDTA, Oxi hóa khử)',
            levelLabel: 'Olympic Hóa SV · Thực hành',
            summary: 'Quy trình chuẩn độ chuẩn xác đến 0.05 mL, tính sai số chỉ thị và xử lý số liệu thí nghiệm.',
            keyPoints: ['Chuẩn độ ngược & xác định độ cứng nước bằng EDTA', 'Chuẩn độ Pemanganat KMnO4 và Iod-Thiosunfat', 'Sử dụng pipet, buret, bình định mức đạt độ lặp lại cao'],
          },
          {
            title: 'Thực hành Hóa Hữu cơ: Tổng hợp, Chiết tách lỏng-lỏng, Kết tinh lại & Sắc ký bản mỏng TLC',
            levelLabel: 'Olympic Hóa SV · Thực hành',
            summary: 'Lắp đặt bộ hồi lưu, lọc chân không Büchner, tính hiệu suất tổng hợp và kiểm tra độ tinh khiết.',
            keyPoints: ['Kỹ thuật chiết bằng phễu chiết & làm khô pha hữu cơ', 'Đo nhiệt độ nóng chảy và tính chỉ số R_f trên TLC', 'Quy tắc an toàn phòng thí nghiệm và xử lý hóa chất'],
          },
        ],
      },
    ],
  },
  {
    id: 'oly-ctf-ai-robocon',
    code: 'CTF · AI · Robocon',
    title: 'Các Cuộc thi Học thuật Quốc tế Khác (CTF, Kaggle/AI & Robocon)',
    subtitle: 'An toàn thông tin CTF, AI/Data Science Competitions & ABU Robocon',
    description:
      'Chuyên đề chuyên sâu chia nhỏ cho 3 sân chơi công nghệ quốc tế: CTF Cybersecurity, Kaggle/AI Challenge và ABU Robocon.',
    highlights: [
      'CTF: Web, Pwn, Reverse, Crypto',
      'Kaggle / AI: Tabular, CV, LLM',
      'ABU Robocon: Cơ khí, Control & Vision',
    ],
    divisions: [
      {
        title: 'CTF Cybersecurity (Sinh viên với ATTT / ASEAN & Thế giới)',
        subtitle: 'Web Exploitation · Binary Pwn · Reverse Engineering · Cryptography',
        description: 'Tách riêng 4 mảng thi đấu chính trong các giải CTF Jeopardy & Attack-Defense.',
        topics: [
          {
            title: 'CTF Web Exploitation: SQLi nâng cao, SSTI, Deserialization, Prototype Pollution & SSRF',
            levelLabel: 'Quốc tế CTF',
            summary: 'Phân tích mã nguồn trắng/đen, vượt bộ lọc WAF và chuỗi khai thác RCE trên Web.',
            keyPoints: ['Blind SQLi, Out-of-band & Second-order SQLi', 'Server-Side Template Injection (Jinja2/Twig) & Deserialization', 'JWT Forgery, OAuth misconfiguration & Race Condition'],
          },
          {
            title: 'CTF Binary Exploitation (Pwnable): Stack Overflow, ROP Chain, Format String & Heap',
            levelLabel: 'Quốc tế CTF',
            summary: 'Bypass ASLR/NX/PIE/Canary, khai thác UAF (Use-After-Free) và Tcache Poisoning trên Linux ELF.',
            keyPoints: ['Ret2libc, Sigreturn ROP (SROP) & Stack Pivoting', 'Format String đọc/ghi bộ nhớ tùy ý (%n)', 'Heap Exploitation: Fastbin Dup, Tcache Poisoning & FSOP'],
          },
          {
            title: 'CTF Reverse Engineering & Forensics: IDA/Ghidra, Anti-Debug, Obfuscation & Malware',
            levelLabel: 'Quốc tế CTF',
            summary: 'Dịch ngược nhị phân x86/ARM/WASM, giải mã thuật toán tùy chỉnh bằng Z3 Solver và điều tra bộ nhớ RAM.',
            keyPoints: ['Phân tích tĩnh/động với Ghidra, IDA Pro & GDB/pwndbg', 'Vượt qua Anti-Debugging & Symbolic Execution với Angr/Z3', 'Memory Forensics (Volatility) & Packet Analysis (Wireshark)'],
          },
          {
            title: 'CTF Cryptography: RSA Attacks, Elliptic Curves (ECC), Lattice (LLL) & Block Cipher',
            levelLabel: 'Quốc tế CTF',
            summary: 'Khai thác RSA số mũ nhỏ (Coppersmith), Håstad, Pohlig-Hellman trên đường cong Elliptic và tấn công LLL.',
            keyPoints: ['Coppersmith’s Attack & Wiener’s Attack trên RSA', 'AES-CBC Padding Oracle & GCM Nonce Reuse', 'Thuật toán rút gọn cơ sở mạng LLL giải bài toán Hidden Number'],
          },
        ],
      },
      {
        title: 'AI & Data Science Competitions (Kaggle / AI Challenge)',
        subtitle: 'Tabular GBDT · Computer Vision · NLP / LLM & Time Series',
        description: 'Các chuyên đề thi đấu khoa học dữ liệu và trí tuệ nhân tạo ứng dụng.',
        topics: [
          {
            title: 'Kaggle Tabular & Time Series: Validation Leakage, Feature Engineering & GBDT Ensembling',
            levelLabel: 'Quốc tế Kaggle',
            summary: 'Thiết kế CV chuẩn xác không rò rỉ dữ liệu, kỹ thuật tạo đặc trưng mục tiêu và phối hợp XGBoost/LightGBM/CatBoost.',
            keyPoints: ['Stratified, Group & Time-Series Split chống Data Leakage', 'Target Encoding (Out-of-Fold) & Lag/Rolling Features', 'Optuna Hyperparameter Tuning & Hill Climbing Blending'],
          },
          {
            title: 'Kaggle Computer Vision & Multimodal: Augmentations, ViT/ConvNeXt & Loss Engineering',
            levelLabel: 'Quốc tế Kaggle',
            summary: 'Huấn luyện mô hình nhận diện, phân đoạn ảnh y tế/vệ tinh với Albumentations và Test-Time Augmentation.',
            keyPoints: ['MixUp, CutMix, Mosaic & Pseudo-Labeling (Semi-Supervised)', 'ArcFace/CosFace cho bài toán Metric Learning & Retrieval', 'Tối ưu tốc độ suy luận ONNX / TensorRT dưới giới hạn GPU'],
          },
          {
            title: 'AI Challenge NLP & LLM Agents: LoRA Fine-tuning, RAG Pipeline & Alignment Evaluation',
            levelLabel: 'Quốc tế AI',
            summary: 'Tinh chỉnh mô hình ngôn ngữ lớn tiết kiệm bộ nhớ, xây dựng hệ thống truy xuất đa bước và chống hallucination.',
            keyPoints: ['QLoRA / PEFT fine-tuning & DPO Preference Optimization', 'Hybrid Retrieval (BM25 + Dense Embeddings + Cross-Encoder Rerank)', 'Đánh giá định lượng LLM-as-a-Judge & Function Calling'],
          },
        ],
      },
      {
        title: 'ABU Robocon (Sáng tạo Robot Châu Á - Thái Bình Dương)',
        subtitle: 'Cơ khí di chuyển · Điều khiển tự động & Thị giác máy thời gian thực',
        description: 'Phân chia chuyên đề kỹ thuật cho đội tuyển chế tạo Robot tự hành và bán tự động.',
        topics: [
          {
            title: 'ABU Robocon Mechanical & Control: Động học Omni/Swerve Drive, Odometry & PID/MPC',
            levelLabel: 'Quốc tế Robocon',
            summary: 'Thiết kế hệ truyền động đa hướng 4 bánh, giải thuật kết hợp Encoder-IMU-LiDAR và điều khiển bám quỹ đạo.',
            keyPoints: ['Giải phương trình động học ngược Swerve/Mecanum Drive', 'Bám quỹ đạo Pure Pursuit, Stanley & Bezier Curves', 'Cơ cấu bắn/nạp/gắp tốc độ cao dùng khí nén & động cơ BLDC'],
          },
          {
            title: 'ABU Robocon Embedded & Vision: ROS2, CAN Bus, Depth Camera & Nhận diện mục tiêu Edge AI',
            levelLabel: 'Quốc tế Robocon',
            summary: 'Truyền thông thời gian thực STM32 - Jetson qua CAN/UART và phát hiện vật thể 3D trên sân thi đấu.',
            keyPoints: ['Xây dựng kiến trúc node ROS2 & giao thức CANopen/VESC', 'Hiệu chỉnh camera RGB-D đo khoảng cách 3D chính xác', 'Tối ưu TensorRT YOLO phát hiện mục tiêu > 60 FPS'],
          },
        ],
      },
    ],
  },
];

export function buildOlympiadCatalog(): {
  sections: NotebookSection[];
  subjects: NotebookSubject[];
  topics: NotebookTopic[];
} {
  const sections: NotebookSection[] = [];
  const subjects: NotebookSubject[] = [];
  const topics: NotebookTopic[] = [];

  const expandedDefs = expandOlympiadCatalogDefs(OLYMPIAD_UNI_DEFS);

  for (const comp of expandedDefs) {
    sections.push({
      id: comp.id,
      group: 'olympiad_uni',
      code: comp.code,
      title: comp.title,
      subtitle: comp.subtitle,
      description: comp.description,
      careerHighlights: comp.highlights,
    });

    for (let dIdx = 0; dIdx < comp.divisions.length; dIdx++) {
      const div = comp.divisions[dIdx];
      const subjectId = `${comp.id}-div-${dIdx + 1}-${slugifyVi(div.title).slice(0, 20)}`;

      subjects.push({
        id: subjectId,
        sectionId: comp.id,
        group: 'olympiad_uni',
        title: div.title,
        subtitle: div.subtitle,
        description: div.description,
        badgeText: `${div.topics.length} chuyên đề`,
      });

      for (let tIdx = 0; tIdx < div.topics.length; tIdx++) {
        const t = div.topics[tIdx];
        topics.push({
          id: `${subjectId}-top-${tIdx + 1}`,
          subjectId,
          sectionId: comp.id,
          group: 'olympiad_uni',
          title: t.title,
          levelLabel: t.levelLabel,
          summary: t.summary,
          keyPoints: t.keyPoints,
          suggestedExamIds: t.suggestedExamIds,
          isBuiltIn: true,
        });
      }
    }
  }

  return { sections, subjects, topics };
}
