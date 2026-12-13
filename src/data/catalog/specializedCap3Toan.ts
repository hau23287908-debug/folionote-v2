import type { SpecSectionDef } from './specializedTypes';

export const CHUYEN_CAP3_TOAN_DEF: SpecSectionDef = {
  id: 'chuyen-c3-toan',
  code: 'Chuyên Toán C3',
  title: 'Toán chuyên Cấp 3 (VMO & Đội tuyển Quốc tế IMO)',
  subtitle: 'Luyện thi HSG Quốc gia (VMO), Chọn đội tuyển (TST) & Olympic Quốc tế (IMO)',
  description:
    'Hệ thống đầy đủ 96 chuyên đề chuyên sâu chia theo 8 phân môn chuẩn giảng dạy đội tuyển: Bất đẳng thức (18 chuyên đề), Số học (16 chuyên đề), Phương trình hàm (8 chuyên đề), Đa thức (8 chuyên đề), Dãy số & Giải tích (8 chuyên đề), PT-HPT-Lượng giác-Số phức (6 chuyên đề), Hình học Phẳng & Không gian (18 chuyên đề) và Tổ hợp - Đồ thị - Trò chơi (14 chuyên đề).',
  highlights: [
    '18 chuyên đề Bất đẳng thức IMO',
    '16 chuyên đề Số học VMO/IMO',
    '8 PTH + 8 Đa thức + 8 Dãy số + 6 Đại số',
    '18 Hình học Phẳng/Xạ ảnh/3D & 14 Tổ hợp/Đồ thị',
  ],
  subjects: [
    {
      title: '1. Bất đẳng thức Chuyên & IMO (18 chuyên đề chuyên sâu)',
      subtitle: 'Từ AM-GM, Cauchy-Schwarz đến SOS, Dồn biến, Tiếp tuyến, uvw & IMO Shortlist',
      description:
        'Chia nhỏ toàn bộ 18 kỹ thuật chứng minh Bất đẳng thức và tìm GTLN/GTNN từ cơ bản chuyên sâu đến trình độ Đội tuyển Quốc tế.',
      topics: [
        {
          title: 'BĐT 01: AM-GM (Cô-si), AM-GM có trọng số & Kỹ thuật chọn điểm rơi biên / lệch tâm',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Tách ghép hệ số chuẩn xác theo điểm rơi đối xứng, lệch tâm và điểm rơi tại biên đoạn đóng.',
          keyPoints: [
            'Dạng chuẩn (a_1 + ... + a_n)/n >= (a_1...a_n)^{1/n} và AM-GM có trọng số Σ w_i a_i >= Π a_i^{w_i} với Σ w_i = 1',
            'Kỹ thuật cân bằng hệ số theo nghiệm dự đoán (a = b = k hoặc a = λb)',
            'Kỹ thuật Cô-si ngược dấu khử mẫu thức dạng a/(1+b^2) = a - ab^2/(1+b^2) >= a - ab/2',
            'Xử lý điểm rơi tại biên (ví dụ a=b=0, c=k) bằng hạ bậc hoặc tách nhóm bất đẳng thức phụ',
            'Tăng giảm bậc và ghép cặp đồng bậc hai vế trước khi áp dụng AM-GM',
            'Liên hệ giữa bất đẳng thức AM-GM, GM-HM và chuỗi đẳng thức xảy ra',
          ],
        },
        {
          title: 'BĐT 02: Cauchy-Schwarz (Bunyakovsky), Dạng phân thức Engel (Titu) & Nhân liên hợp',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Ứng dụng bất đẳng thức cộng mẫu Titu’s Lemma cùng các kỹ thuật nhân thêm biểu thức và tách ghép tử số.',
          keyPoints: [
            'Dạng chuẩn (Σ a_i^2)(Σ b_i^2) >= (Σ a_i b_i)^2 và điều kiện tỷ lệ a_i/b_i = const',
            'Bất đẳng thức Engel (Cộng mẫu): Σ x_i^2/y_i >= (Σ x_i)^2 / (Σ y_i) với y_i > 0',
            'Kỹ thuật nhân thêm lượng liên hợp vào tử và mẫu để đưa tử về bình phương',
            'Kỹ thuật thêm bớt hằng số hoặc biểu thức dương vào mẫu để khử độ lệch điểm rơi',
            'Mở rộng Cauchy-Schwarz cho 3 dãy số và dạng tích phân rời rạc',
            'Phối hợp AM-GM kết hợp Cauchy-Schwarz đánh giá bất đẳng thức phân thức hoán vị',
          ],
        },
        {
          title: 'BĐT 03: Bất đẳng thức Holder tổng quát, Minkowski & Bất đẳng thức Radon',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Giải quyết bất đẳng thức chứa căn bậc cao, tổng lũy thừa đa biến và chuẩn vector trong R^n.',
          keyPoints: [
            'Holder cho m dãy số: Π_{j=1}^m (Σ_i a_{ij}^{p_j})^{1/p_j} >= Σ_i (Π_j a_{ij}) với Σ 1/p_j = 1',
            'Dạng hệ quả chuẩn 3 dãy: (Σ a_i)(Σ b_i)(Σ c_i) >= (Σ (a_i b_i c_i)^{1/3})^3',
            'Bất đẳng thức Radon: Σ a_i^{p+1}/b_i^p >= (Σ a_i)^{p+1}/(Σ b_i)^p (p > 0)',
            'Kỹ thuật chọn bộ trọng số (weight) để khử căn bậc 3, bậc 4 của biểu thức phân thức',
            'Bất đẳng thức Minkowski: (Σ (a_i+b_i)^p)^{1/p} <= (Σ a_i^p)^{1/p} + (Σ b_i^p)^{1/p} và hình học hóa',
            'Minkowski dạng đảo cho p < 1 và ứng dụng trong bài toán cực trị khoảng cách',
          ],
        },
        {
          title: 'BĐT 04: Bất đẳng thức Schur bậc 3, bậc 4, bậc r & Vornicu-Schur',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Chứng minh bất đẳng thức đối xứng bậc 3, bậc 4 có dấu bằng kép ở tâm (a=b=c) và tại biên (a=b, c=0).',
          keyPoints: [
            'Schur tổng quát: Σ a^r(a-b)(a-c) >= 0 với a,b,c >= 0, r > 0',
            'Bậc 3 (r=1): a^3+b^3+c^3+3abc >= Σ_{sym} a^2 b; dạng p-q-r: p^3 - 4pq + 9r >= 0',
            'Bậc 4 (r=2): Σ a^4 + abc(a+b+c) >= Σ_{sym} a^3 b; dạng p-q-r: p^4 - 5p^2q + 4q^2 + 6pr >= 0',
            'Bất đẳng thức Vornicu-Schur: f(a)(a-b)(a-c) + f(b)(b-c)(b-a) + f(c)(c-a)(c-b) >= 0',
            'Điều kiện áp dụng Vornicu-Schur: (a,b,c) và (f(a),f(b),f(c)) cùng đơn điệu hoặc f lồi không âm',
            'Bất đẳng thức Schur có trọng số dạng Σ x(a-b)(a-c) >= 0 khi √x, √y, √z lập thành 3 cạnh tam giác',
          ],
        },
        {
          title: 'BĐT 05: Bất đẳng thức Hoán vị (Rearrangement), Chebyshev & Định lý Độ trội Muirhead',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Sắp thứ tự biến a >= b >= c để chuyển đổi tổng tích và so sánh các đơn thức đối xứng.',
          keyPoints: [
            'Rearrangement Inequality: Σ a_i b_i (cùng chiều) >= Σ a_i b_{π(i)} >= Σ a_i b_{n+1-i} (ngược chiều)',
            'Chebyshev cho 2 dãy đơn điệu cùng chiều / ngược chiều và mở rộng n dãy không âm cùng chiều',
            'Kỹ thuật sắp xếp biến (không mất tính tổng quát giả sử a >= b >= c hoặc a ở giữa b, c)',
            'Định nghĩa dãy trội (Majorization) (x_1,...,x_n) ≻ (y_1,...,y_n)',
            'Định lý Muirhead so sánh hai tổng đối xứng bậc bằng nhau: Σ_{sym} a^{x_1}b^{x_2}c^{x_3} >= Σ_{sym} a^{y_1}b^{y_2}c^{y_3}',
            'Ứng dụng Muirhead chứng minh nhanh các bất đẳng thức đa thức đối xứng bậc cao',
          ],
        },
        {
          title: 'BĐT 06: Bất đẳng thức Hàm lồi: Jensen, Karamata (Majorization), Petrović & Popoviciu',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Khai thác tính lồi/lõm f’’(x) >= 0 của hàm số để đánh giá tổng f(x_i) trên miền ràng buộc.',
          keyPoints: [
            'Bất đẳng thức Jensen có trọng số: f(Σ w_i x_i) <= Σ w_i f(x_i) cho hàm lồi',
            'Định lý Karamata (Majorization): nếu x ≻ y và f lồi trên I thì Σ f(x_i) >= Σ f(y_i)',
            'Bất đẳng thức Popoviciu cho 3 biến: f(a)+f(b)+f(c)+3f((a+b+c)/3) >= 2(f((a+b)/2)+f((b+c)/2)+f((c+a)/2))',
            'Bất đẳng thức Petrović cho hàm lồi f(0)<=0 và hàm siêu cộng tính trên [0, +∞)',
            'Phương pháp xác định đoạn lồi/lõm bằng đạo hàm cấp 2 hoặc tính chất lồi từng khúc',
            'Kỹ thuật biến đổi hàm không lồi thành hàm lồi qua đổi biến t = ln(x), t = 1/x hoặc t = x^α',
          ],
        },
        {
          title: 'BĐT 07: Phương pháp Tổng các Bình phương (S.O.S), SS & Định lý Phân tích Chính tắc',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Đưa bất đẳng thức 3 biến về dạng S_a(b-c)^2 + S_b(c-a)^2 + S_c(a-b)^2 >= 0 và xét dấu hệ số.',
          keyPoints: [
            'Đưa bất đẳng thức đối xứng/hoán vị về dạng chuẩn S_a(b-c)^2 + S_b(c-a)^2 + S_c(a-b)^2 >= 0',
            'Các tiêu chuẩn S.O.S cơ bản: S_a, S_b, S_c >= 0; hoặc S_b >= 0, S_c >= 0, S_a + S_b >= 0, S_a + S_c >= 0',
            'Tiêu chuẩn S.O.S nâng cao khi một hệ số âm: S_b + S_c >= 0 và S_b S_c + S_c S_a + S_a S_b >= 0 (hoặc a^2 S_b S_c)',
            'Phương pháp S.S (Symmetric Squares) với hằng đẳng thức P(a,b,c) = A(a-b)(a-c) + B(b-c)^2',
            'Kỹ thuật phân tích đồng bậc và tìm phân tích S.O.S bằng chia nhóm nhân tử (a-b)',
            'Xử lý trường hợp bất đẳng thức hoán vị không đối xứng bằng hệ số xoay vòng',
          ],
        },
        {
          title: 'BĐT 08: Phương pháp Dồn biến (Mixing Variables MV, SMV, GMV & Dồn biến toàn phần)',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Chứng minh f(a,b,c) >= f(t,t,c) hoặc f(a,b,c) >= f(0,b’,c’) theo trung bình cộng, nhân, điều hòa.',
          keyPoints: [
            'Dồn biến trung bình cộng: f(a,b,c) >= f((a+b)/2, (a+b)/2, c) với giả thiết a+b+c = const',
            'Dồn biến trung bình nhân: f(a,b,c) >= f(√(ab), √(ab), c) với giả thiết abc = const',
            'Dồn biến ra biên (Boundary Mixing Variables): đẩy một biến về 0 hoặc tới cận đoạn [m, M]',
            'Định lý SMV (Strong Mixing Variables) cho bất đẳng thức không có điểm rơi tại tâm',
            'GMV (Geometric Mixing Variables) và quy trình chứng minh bất đẳng thức 1 biến sau dồn biến',
            'Kỹ thuật chọn cặp biến (b, c) gần nhau nhất hoặc xa nhau nhất để dồn biến dễ đánh giá',
          ],
        },
        {
          title: 'BĐT 09: Phương pháp Tiếp tuyến (Tangent Line) & Cát tuyến (Equal Variable / n-1 biến bằng nhau)',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Chặn đa thức hoặc phân thức một biến bằng tiếp tuyến f(x) >= kx + m và định lý n-1 biến bằng nhau.',
          keyPoints: [
            'Ý tưởng tìm tiếp tuyến tại điểm rơi x = x_0: f(x) - (f(x_0) + f’(x_0)(x - x_0)) >= 0',
            'Kỹ thuật phân tích (x - x_0)^2 · g(x) >= 0 để kiểm tra tiếp tuyến đúng trên toàn miền xác định',
            'Phương pháp Cát tuyến (Secant Line) khi tiếp tuyến không đúng tại điểm biên đoạn [m, M]',
            'Bổ đề n-1 biến bằng nhau (EV Theorem) cho hàm f’(x) đơn điệu lồi/lõm',
            'Áp dụng tiếp tuyến cho bất đẳng thức có dạng tổng Σ f(x_i) với Σ x_i = S hoặc Π x_i = P',
            'Xử lý trường hợp hàm số đổi tính lồi lõm tại điểm uốn trên miền [0, +∞)',
          ],
        },
        {
          title: 'BĐT 10: Phương pháp p-q-r, Chuẩn hóa (Normalization) & Định lý uvw',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Chuyển bất đẳng thức đối xứng 3 biến sang p = a+b+c, q = ab+bc+ca, r = abc và cực trị theo biến r.',
          keyPoints: [
            'Chuẩn hóa đẳng thức đồng bậc: đặt a+b+c = 1, a+b+c = 3, ab+bc+ca = 3 hoặc abc = 1',
            'Hệ thống bất đẳng thức cơ bản p-q-r: p^2 >= 3q, q^2 >= 3pr, p^3 - 4pq + 9r >= 0 (Schur)',
            'Biểu diễn r theo p, q: max(0, (4pq - p^3)/9) <= r <= p^3/27 và cận chính xác của uvw',
            'Định lý uvw (Tejs / Ngô Đình Trọng): với u=(a+b+c)/3, v^2=(ab+bc+ca)/3, w^3=abc',
            'Hệ quả uvw: đa thức bậc <= 5 theo w^3 đạt cực trị khi có 2 biến bằng nhau hoặc 1 biến bằng 0',
            'Chiến lược khảo sát hàm bậc nhất / bậc hai theo biến r = w^3 trên miền tam giác thực',
          ],
        },
        {
          title: 'BĐT 11: Phương pháp Hệ số bất định (UCT) & Tiếp tuyến từng phần cho phân thức phức tạp',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Tìm đánh giá bậc 1 hoặc bậc 2 tách biến dạng f(a,b,c) >= λ(a-b) + μ(b-c) hoặc g(a) + h(b).',
          keyPoints: [
            'Đánh giá dạng f(a) >= k(a - x_0) + f(x_0) cho bất đẳng thức hoán vị 3 biến không đối xứng',
            'Kỹ thuật tiếp tuyến từng phần cho phân thức 2 biến P(a,b)/Q(a,b) >= m(a - b) + c',
            'Phương pháp đồng nhất hệ số tìm hằng số α, β tối ưu trên miền đối xứng và lệch biên',
            'Tách bất đẳng thức tích thành tổng bằng logarit hoặc phương pháp nhân hệ số',
            'Giải bài toán tìm hằng số k tốt nhất để bất đẳng thức đối xứng/hoán vị đúng với mọi biến dương',
          ],
        },
        {
          title: 'BĐT 12: Bất đẳng thức Chứa căn, Đổi biến Lượng giác, Hyperbolic & Tham số hóa',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Khử căn thức và điều kiện a^2+b^2=1, a+b+c=abc, ab+bc+ca=1 bằng phép thế lượng giác.',
          keyPoints: [
            'Đổi biến lượng giác với x^2+y^2=1 (sin, cos), ab+bc+ca=1 (tan(A/2), tan(B/2), tan(C/2))',
            'Đổi biến cho giả thiết a+b+c=abc (tan A, tan B, tan C) và a^2+b^2+c^2+2abc=1 (cos A, cos B, cos C)',
            'Phép thế Ravi cho 3 cạnh tam giác: a = y+z, b = z+x, c = x+y với x, y, z > 0',
            'Kỹ thuật tham số hóa biến tỷ lệ x = b/a, y = c/b, z = a/c khi biểu thức đẳng cấp bậc 0',
            'Khử căn bậc 2 bằng bất đẳng thức phụ √(u) <= ... hoặc nâng bình phương có kiểm soát dấu',
            'Liên hệ bất đẳng thức tam giác và bất đẳng thức hình học trong không gian',
          ],
        },
        {
          title: 'BĐT 13: Số phức hóa & Hình học hóa Bất đẳng thức (Tọa độ, Đường gấp khúc, Tâm tỷ cự)',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Chuyển biểu thức đại số phức tạp về tổng độ dài véc-tơ, bất đẳng thức tam giác hoặc đa giác lồi.',
          keyPoints: [
            'Bất đẳng thức tam giác trên tập số phức: |z_1| + |z_2| >= |z_1 + z_2| và |z_1 + z_2|^2 + |z_1 - z_2|^2 = 2(|z_1|^2 + |z_2|^2)',
            'Phương pháp tọa độ hóa biến biểu thức √(a^2 - ab + b^2) thành khoảng cách điểm trên góc 60° / 120°',
            'Điểm Fermat-Torricelli và cực trị tổng khoảng cách PA + PB + PC',
            'Bất đẳng thức Ptolemy |z_1-z_3||z_2-z_4| <= |z_1-z_2||z_3-z_4| + |z_1-z_4||z_2-z_3|',
            'Chứng minh bất đẳng thức bậc 2 nhiều biến bằng định lý tâm tỷ cự và mômen quán tính Σ m_i PA_i^2',
          ],
        },
        {
          title: 'BĐT 14: Phương pháp Chia khoảng, Khảo sát Hàm nhiều biến theo từng biến & Điểm biên',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Khảo sát cực trị hàm số lồi/lõm theo từng biến độc lập trên hình hộp [m, M]^n hoặc đa giác lồi.',
          keyPoints: [
            'Định lý hàm bậc nhất/lồi theo từng biến: đạt max/min tại các đỉnh của miền đa diện [m, M]^n',
            'Kỹ thuật chia trường hợp theo thứ tự biến hoặc chia khoảng [0, 1] và [1, +∞)',
            'Sử dụng đạo hàm riêng cố định các biến khác khi xét điều kiện ràng buộc đối xứng',
            'Bài toán cực trị với điều kiện a_1^2 + ... + a_n^2 = const hoặc min/max các cặp',
            'Đánh giá chéo các biến gần cực trị bằng đạo hàm cấp 1 và bảng biến thiên từng phần',
          ],
        },
        {
          title: 'BĐT 15: Bất đẳng thức Giá trị tuyệt đối, Tổng Abel & Tích hữu hạn / vô hạn',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Kỹ thuật sắp xếp tổng Abel (Summation by Parts), chặn sai phân và đánh giá tích vô hạn.',
          keyPoints: [
            'Công thức biến đổi Abel (tổng từng phần): Σ a_k b_k = A_n b_n + Σ A_k(b_k - b_{k+1})',
            'Bất đẳng thức giá trị tuyệt đối |x ± y| và tổng khoảng cách Σ |x_i - x_j|',
            'Đánh giá tích Π (1 ± a_k) bằng bất đẳng thức Bernoulli mở rộng và logarit ln(1+x) <= x',
            'Kỹ thuật làm trội chuỗi bằng tổng sai phân (Telescoping Sum)',
            'Bất đẳng thức cho hàm đa thức có các nghiệm thực hoặc hệ số đan dấu',
          ],
        },
        {
          title: 'BĐT 16: Bất đẳng thức Tích phân, Đạo hàm & Hàm lồi liên tục trong Giải tích Olympic',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Liên hệ bất đẳng thức rời rạc và giải tích: Hermite-Hadamard, Cauchy-Schwarz tích phân và Grüss.',
          keyPoints: [
            'Bất đẳng thức Hermite-Hadamard cho hàm lồi: f((a+b)/2) <= (1/(b-a))∫_a^b f(x)dx <= (f(a)+f(b))/2',
            'Bất đẳng thức Cauchy-Schwarz, Hölder và Chebyshev dạng tích phân',
            'Chứng minh bất đẳng thức dãy số bằng so sánh tổng Riemann với tích phân',
            'Ước lượng phần dư công thức Taylor đánh giá các hàm e^x, sin(x), ln(1+x)',
            'Bài toán cực trị tích phân với điều kiện biên f(0) = f(1) = 0 (Wirtinger)',
          ],
        },
        {
          title: 'BĐT 17: Bất đẳng thức Tổ hợp (Trên tập hợp, Hoán vị, Lưới ô vuông & Đồ thị)',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Chứng minh bất đẳng thức trên cấu trúc rời rạc: đếm hai cách, ánh xạ và cực trị tổ hợp.',
          keyPoints: [
            'Bất đẳng thức trên tập hợp: LYM Inequality, Sperner & Harris-Kleitman (FKG)',
            'Đánh giá tổng trọng số trên ma trận và lưới ô vuông bằng phương pháp đếm hai chiều',
            'Bất đẳng thức Cauchy-Schwarz tổ hợp trong đếm số cặp phần tử giao nhau (Double Counting)',
            'Cực trị tổng khoảng cách trên hoán vị Σ |π(i) - i| và bài toán sắp xếp tối ưu',
            'Kỹ thuật làm mịn (Smoothing) trên cấu hình rời rạc chứng minh bất đẳng thức cấu trúc',
          ],
        },
        {
          title: 'BĐT 18: Tuyển tập Bất đẳng thức VMO – TST – IMO Shortlist qua các năm',
          levelLabel: 'Đội tuyển IMO',
          summary:
            'Tổng hợp các bài toán bất đẳng thức kinh điển VMO, Vietnam TST và IMO Shortlist có lời giải đa hướng.',
          keyPoints: [
            'Phân tích dấu hiệu chọn phương pháp: khi nào dùng Schur/p-q-r vs S.O.S vs Dồn biến vs UCT',
            'Chiến lược xử lý bất đẳng thức có điều kiện kỳ lạ (Σ a_i b_i = 1, ab + bc + ca + abc = 4, Σ 1/(1+a_i) = 1)',
            'Xây dựng phản ví dụ nhanh để bác bỏ giả thuyết bất đẳng thức sai trên nháp',
            'Tổng hợp bộ 30 bổ đề bất đẳng thức vàng hay dùng trong đề TST & IMO',
            'Rèn kỹ năng trình bày sạch, kiểm tra tính đồng bậc và trường hợp dấu bằng',
          ],
        },
      ],
    },
    {
      title: '2. Số học Chuyên & IMO (16 chuyên đề chuyên sâu)',
      subtitle: 'Đồng dư, Cấp, Thặng dư bậc 2, LTE, Diophantine, Hàm số học, Z[i] & Liên phân số',
      description:
        'Hệ thống toàn diện 16 chuyên đề Số học bồi dưỡng HSG Quốc gia và Đội tuyển IMO.',
      topics: [
        {
          title: 'SH 01: Thuật toán Euclid mở rộng, Định lý Bézout & Đồng dư tuyến tính',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Biểu diễn ƯCLN dạng ax + by = gcd(a, b), phương trình đồng dư bậc nhất và tính chất chia hết.',
          keyPoints: [
            'Thuật toán Euclid mở rộng và ứng dụng chứng minh gcd(a^m - 1, a^n - 1) = a^{gcd(m,n)} - 1',
            'Định lý Bézout và bài toán Frobenius (Chicken McNugget): ab - a - b',
            'Nghiệm tổng quát phương trình ax ≡ b (mod m) và điều kiện tồn tại gcd(a,m) | b',
            'Kỹ thuật phân tích cấu trúc ước nguyên tố và bổ đề Euclid p | ab => p | a hoặc p | b',
            'Bài toán hệ số nguyên và tính chất chia hết của đa thức P(n)',
          ],
        },
        {
          title: 'SH 02: Định lý Fermat nhỏ, Định lý Euler φ(n), Định lý Wilson & Đa thức trên Z/pZ',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Khai thác đồng dư modulo p, p^k và tính chất nghiệm của đa thức trên trường hữu hạn F_p.',
          keyPoints: [
            'Fermat nhỏ: a^p ≡ a (mod p); Euler: a^{φ(n)} ≡ 1 (mod n) khi gcd(a,n) = 1',
            'Định lý Wilson: (p-1)! ≡ -1 (mod p) và điều kiện cần đủ của số nguyên tố',
            'Định lý Lagrange trên Z/pZ: đa thức bậc d khác 0 mod p có tối đa d nghiệm mod p',
            'Định lý Chevalley-Warning sơ lược và ứng dụng đồng dư nhiều biến',
            'Bổ đề Hensel nâng nghiệm từ mod p lên mod p^k (k >= 2)',
          ],
        },
        {
          title: 'SH 03: Định lý Thặng dư Trung Hoa (CRT) tổng quát & Xây dựng dãy số đặc biệt',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Giải hệ đồng dư nhiều môđun và thiết kế dãy số nguyên liên tiếp có tính chất chia hết cho trước.',
          keyPoints: [
            'Phát biểu chuẩn CRT khi các môđun đôi một nguyên tố cùng nhau',
            'CRT tổng quát cho hệ x ≡ r_i (mod m_i) với điều kiện tương thích r_i ≡ r_j (mod gcd(m_i, m_j))',
            'Ứng dụng CRT xây dựng k số nguyên liên tiếp đều là hợp số / chia hết cho lũy thừa nguyên tố',
            'Bài toán đếm số nghiệm hệ đồng dư và tính chất đối xứng trên tập thặng dư',
            'Kết hợp CRT với định lý Fermat/Euler tính phần dư lũy thừa tầng (mod composite)',
          ],
        },
        {
          title: 'SH 04: Cấp của một số nguyên (Order mod n), Căn nguyên thủy & Hệ thặng dư thu gọn',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Làm chủ ord_n(a), tiêu chuẩn tồn tại căn nguyên thủy modulo n và chứng minh chia hết bậc cao.',
          keyPoints: [
            'Tính chất cơ bản: a^k ≡ 1 (mod n) <=> ord_n(a) | k; đặc biệt ord_p(a) | p-1',
            'Công thức tính cấp của lũy thừa: ord_n(a^k) = ord_n(a) / gcd(ord_n(a), k)',
            'Điều kiện tồn tại căn nguyên thủy mod n: n ∈ {1, 2, 4, p^k, 2p^k} (p nguyên tố lẻ)',
            'Ứng dụng căn nguyên thủy đưa phép nhân đồng dư về phép cộng chỉ số (Index Calculus)',
            'Tính chất ước nguyên tố của số Fermat F_n = 2^{2^n} + 1 và số Mersenne M_p = 2^p - 1',
          ],
        },
        {
          title: 'SH 05: Thặng dư bậc hai, Ký hiệu Legendre–Jacobi & Luật tương hỗ Gauss',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Xác định tính có nghiệm của x^2 ≡ a (mod p), tiêu chuẩn Euler và ứng dụng tìm ước nguyên tố.',
          keyPoints: [
            'Tiêu chuẩn Euler: (a/p) ≡ a^{(p-1)/2} (mod p) và bổ đề (-1/p) = (-1)^{(p-1)/2}, (2/p) = (-1)^{(p^2-1)/8}',
            'Luật tương hỗ Gauss: (p/q)(q/p) = (-1)^{((p-1)/2)((q-1)/2)} với p, q nguyên tố lẻ',
            'Ký hiệu Jacobi tổng quát cho môđun lẻ hợp số và tính nhanh tương hỗ không cần phân tích thừa số',
            'Định lý Thue-Euler cho p | a^2 + b^2 (p = 4k+1) và ứng dụng với a^2 + db^2',
            'Bổ đề Gauss và đếm điểm lưới trong chứng minh luật tương hỗ',
          ],
        },
        {
          title: 'SH 06: Bổ đề nâng lũy thừa LTE (Lifting The Exponent), Zsigmondy & Kobayashi',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Tính chính xác số mũ đúng v_p(x^n ± y^n) và tìm ước nguyên tố nguyên thủy của a^n - b^n.',
          keyPoints: [
            'Định giá p-adic v_p(n) và các tính chất chuẩn v_p(ab), v_p(a+b)',
            'Bổ đề LTE (p lẻ): v_p(x^n - y^n) = v_p(x-y) + v_p(n) khi p | (x-y) và p ∤ x, y',
            'LTE trường hợp p = 2: v_2(x^n - y^n) với n chẵn bằng v_2(x-y) + v_2(x+y) + v_2(n) - 1',
            'Định lý Zsigmondy về ước nguyên tố nguyên thủy của a^n - b^n và a^n + b^n (trừ 2^6 - 1, 2^3 + 1...)',
            'Định lý Kobayashi về tập ước nguyên tố của dãy giá trị hoặc (a^n + b)',
          ],
        },
        {
          title: 'SH 07: Định lý Lucas, Định lý Kummer, Wolstenholme & Hệ số Nhị thức mod p^k',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Xác định số mũ nguyên tố của n! (Legendre), C(n, k) trong hệ cơ số p và các đồng dư bậc cao.',
          keyPoints: [
            'Công thức Legendre: v_p(n!) = Σ [n/p^i] = (n - S_p(n)) / (p - 1)',
            'Định lý Kummer: v_p(C(n, k)) bằng số lần nhớ khi cộng k + (n-k) trong hệ cơ số p',
            'Định lý Lucas: C(n, k) ≡ Π C(n_i, k_i) (mod p) với biểu diễn cơ số p',
            'Định lý Wolstenholme: C(2p, p) ≡ 2 (mod p^3) với p >= 5 và tổng nghịch đảo Harmonic',
            'Định lý Granville tổng quát C(n, k) mod p^k và tính chất chia hết tổ hợp',
          ],
        },
        {
          title: 'SH 08: Phương trình Diophantine Phi tuyến, Phương trình Pell & Nhảy nghiệm Vieta (Vieta Jumping)',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Giải phương trình nghiệm nguyên bậc cao bằng định lý Vieta đảo nghiệm và nghiệm cơ bản Pell.',
          keyPoints: [
            'Phương trình Pell loại I (x^2 - dy^2 = 1): nghiệm cơ bản (x_1, y_1) và công thức sinh nghiệm vô hạn',
            'Phương trình Pell loại II (x^2 - dy^2 = -1, ±k) và cấu trúc dãy truy hồi nghiệm',
            'Kỹ thuật Vieta Jumping (Nhảy nghiệm Vieta): từ nghiệm nhỏ nhất sinh nghiệm nhỏ hơn -> mâu thuẫn hoặc k là bình phương',
            'Ứng dụng Vieta Jumping kinh điển (IMO 1988 P6: (a^2+b^2)/(ab+1) = k) và các biến thể bậc cao',
            'Phương trình dạng x^2 + y^2 + z^2 = kxyz (Markov Equation) & Diophantine mũ',
          ],
        },
        {
          title: 'SH 09: Phương pháp Xuống thang Fermat (Infinite Descent) & Thặng dư bậc cao',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Chứng minh vô nghiệm bằng giả sử nghiệm có tổng/tích nhỏ nhất và xây dựng nghiệm nhỏ hơn.',
          keyPoints: [
            'Cấu trúc chuẩn của chứng minh Fermat Xuống thang (Descent) trên tập số nguyên dương',
            'Áp dụng cho phương trình x^4 + y^4 = z^2, x^3 + 2y^3 + 4z^3 = 0 và hệ phương trình đồng bậc',
            'Kết hợp đánh giá p-adic và tính chẵn lẻ để tạo bộ nghiệm mới nhỏ hơn nghiêm ngặt',
            'Định lý Fermat về tổng hai bình phương và tổng 4 bình phương (Lagrange)',
            'Giới thiệu kết quả định lý Catalan-Mihăilescu: x^a - y^b = 1 chỉ có 3^2 - 2^3 = 1',
          ],
        },
        {
          title: 'SH 10: Hàm số học (φ, τ, σ, μ), Công thức đảo ngược Möbius & Tích chập Dirichlet',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Khảo sát hàm nhân tính, tổng ước số, bất đẳng thức hàm số học và biến đổi Möbius.',
          keyPoints: [
            'Định nghĩa hàm nhân tính (Multiplicative) và nhân tính hoàn toàn',
            'Công thức φ(n), số ước τ(n), tổng ước σ(n) và hàm Möbius μ(n)',
            'Đẳng thức Σ_{d|n} φ(d) = n và Σ_{d|n} μ(d) = [n = 1]',
            'Công thức đảo ngược Möbius: g(n) = Σ_{d|n} f(d) <=> f(n) = Σ_{d|n} μ(d) g(n/d)',
            'Tích chập Dirichlet (f * g)(n) và ứng dụng giải phương trình hàm số học',
          ],
        },
        {
          title: 'SH 11: Phần nguyên [x], Phần lẻ {x}, Định lý Beatty & Định lý Hermite',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Xử lý tổng phần nguyên Σ [kx/n], phân hoạch tập N bởi dãy Beatty và đẳng thức Hermite.',
          keyPoints: [
            'Các tính chất cơ bản của [x], {x} và phương trình chứa phần nguyên',
            'Đồng nhất thức Hermite: Σ_{k=0}^{n-1} [x + k/n] = [nx]',
            'Định lý Beatty: 1/α + 1/β = 1 (α, β vô tỉ > 1) => {[nα]} và {[nβ]} phân hoạch Z^+',
            'Đếm điểm lưới dưới đoạn thẳng: Σ_{k=1}^{q-1} [kp/q] = (p-1)(q-1)/2 với gcd(p,q)=1',
            'Định lý Kronecker & Tính trù mật của tập {nα} mod 1 khi α vô tỉ',
          ],
        },
        {
          title: 'SH 12: Đa thức Hệ số Nguyên Z[x], Bổ đề Schur & Đa thức Chia đường tròn Φ_n(x)',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Khảo sát tập ước nguyên tố của P(n) (Bổ đề Schur), tính chất chia hết và Φ_n(a).',
          keyPoints: [
            'Tính chất cơ bản: a - b | P(a) - P(b) với mọi P ∈ Z[x]',
            'Bổ đề Schur: tập các ước nguyên tố của {P(n) : n ∈ Z} là vô hạn với mọi P khác hằng',
            'Đa thức chia đường tròn Φ_n(x) = Π_{d|n} (x^d - 1)^{μ(n/d)} và tính chất bất khả quy trên Z[x]',
            'Ước nguyên tố của Φ_n(a): p | Φ_n(a) => p ≡ 1 (mod n) hoặc p | n',
            'Bài toán tìm đa thức thỏa mãn điều kiện chia hết P(n) | Q(n) hoặc P(a_n) có tính chất số học',
          ],
        },
        {
          title: 'SH 13: Số học trên Vành số nguyên Gauss Z[i] & Vành bậc hai Z[√-d]',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Áp dụng phép chia Euclid và phân tích thừa số duy nhất trong Z[i] giải bài toán tổng bình phương.',
          keyPoints: [
            'Chuẩn N(a + bi) = a^2 + b^2 và phép chia có dư trong vành Z[i]',
            'Phân loại số nguyên tố Gauss: 1+i, p ≡ 3 (mod 4) giữ nguyên, p ≡ 1 (mod 4) tách thành π π̄',
            'Ứng dụng Z[i] giải phương trình Diophantine dạng y^2 + c = x^n (ví dụ y^2 + 4 = x^3)',
            'Số cách biểu diễn n = a^2 + b^2 theo phân tích thừa số nguyên tố của n',
            'Giới thiệu mở rộng Z[ω] (Eisenstein Integers, ω = e^{2πi/3}) cho phương trình bậc 3',
          ],
        },
        {
          title: 'SH 14: Liên phân số (Continued Fractions), Định lý Thue & Xấp xỉ Diophantine',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Khai triển liên phân số hữu hạn/vô hạn, liên phân số tuần hoàn cho √d và xấp xỉ số thực bằng phân số.',
          keyPoints: [
            'Khai triển [a_0; a_1, ..., a_n], hội tụ thức p_k/q_k và đẳng thức p_k q_{k-1} - p_{k-1} q_k = (-1)^{k-1}',
            'Định lý Lagrange: số thực có liên phân số tuần hoàn khi và chỉ khi nó là vô tỉ bậc 2',
            'Tìm nghiệm cơ bản phương trình Pell từ liên phân số của √d',
            'Định lý Dirichlet về xấp xỉ: |α - p/q| < 1/q^2 và định lý Hurwitz (hằng số √5)',
            'Bổ đề Thue chứng minh mọi p nguyên tố ≡ 1 (mod 4) viết được thành a^2 + b^2',
          ],
        },
        {
          title: 'SH 15: Dãy số nguyên chia hết, Dãy Fibonacci/Lucas & Chu kỳ Pisano',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Nghiên cứu tính chia hết của dãy truy hồi tuyến tính bậc 2, gcd(F_m, F_n) và chu kỳ modulo.',
          keyPoints: [
            'Tính chất dãy Fibonacci F_n và Lucas L_n: công thức Binet, Cassini F_{n+1}F_{n-1} - F_n^2 = (-1)^n',
            'Đẳng thức gcd(F_m, F_n) = F_{gcd(m, n)} và F_m | F_n <=> m | n (với m >= 3)',
            'Định lý Carmichael về ước nguyên tố nguyên thủy của dãy Lucas / Fibonacci',
            'Tính tuần hoàn của dãy truy hồi tuyến tính mod m (Chu kỳ Pisano π(m))',
            'Dãy chia hết mạnh (Strong Divisibility Sequences) và ứng dụng chứng minh vô hạn ước nguyên tố',
          ],
        },
        {
          title: 'SH 16: Bài toán Số học Tổ hợp, Bất đẳng thức Số học & Hệ đếm cơ số b',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Kết hợp lý thuyết số với đếm tổ hợp, tổng chữ số S_b(n) và tập hợp không chứa cấp số cộng.',
          keyPoints: [
            'Tính chất tổng chữ số cơ số b: S_b(n) ≡ n (mod b - 1) và S_b(m + n) <= S_b(m) + S_b(n)',
            'Biểu diễn Zeckendorf (tổng các số Fibonacci không kề nhau)',
            'Định lý Erdős-Ginzburg-Ziv (EGZ): mọi tập 2n-1 số nguyên đều có n số tổng chia hết cho n',
            'Bài toán tập hợp cộng (Sumset) và Định lý Cauchy-Davenport |A + B| >= min(p, |A| + |B| - 1)',
            'Bất đẳng thức số học đánh giá giữa số ước, thừa số nguyên tố và tổng lũy thừa',
          ],
        },
      ],
    },
    {
      title: '3. Phương trình Hàm Chuyên & IMO (8 chuyên đề chuyên sâu)',
      subtitle: 'Cauchy, Jensen, Rời rạc, Liên tục/Đơn điệu, Hàm lặp, Đa thức & Bất đẳng thức hàm',
      description:
        'Tách riêng toàn bộ 8 chuyên đề giảng dạy Phương trình hàm từ cơ bản tới IMO.',
      topics: [
        {
          title: 'PTH 01: Kỹ thuật thế biến, Đơn ánh – Toàn ánh – Song ánh & Xử lý hàm ẩn đối xứng',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Quy trình chuẩn hóa bài toán phương trình hàm: thử nghiệm hàm hằng/tuyến tính, tính f(0), tìm đơn ánh/toàn ánh.',
          keyPoints: [
            'Thử hàm đặc biệt f(x) = c, f(x) = ax + b để dự đoán trước toàn bộ tập nghiệm',
            'Kỹ thuật chứng minh đơn ánh (f(a) = f(b) => a = b) bằng rút gọn vế chứa f',
            'Kỹ thuật chứng minh toàn ánh (Surjectivity) từ biểu thức chứa y tự do hoặc x - f(y)',
            'Kỹ thuật đặt hàm phụ g(x) = f(x) - c hoặc tách phần chẵn - phần lẻ của hàm số',
            'Khai thác tính chất đối xứng: đổi vai trò x <-> y tạo hệ phương trình đại số giải f(x)',
          ],
        },
        {
          title: 'PTH 02: Phương trình hàm Cauchy trên Q, R & Các biến thể (Jensen, Pexider, Nhân tính)',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Chứng minh nghiệm cộng tính trên Q, biết tồn tại hàm cộng tính không liên tục (Hamel Basis) và các dạng quy về Cauchy.',
          keyPoints: [
            'Phương trình Cauchy f(x+y) = f(x) + f(y) => f(qx) = q f(x) với mọi q ∈ Q',
            '4 phương trình Cauchy cơ bản: f(x+y)=f(x)+f(y), f(x+y)=f(x)f(y), f(xy)=f(x)+f(y), f(xy)=f(x)f(y)',
            'Phương trình Pexider f(x+y) = g(x) + h(y) và Phương trình Jensen f((x+y)/2) = (f(x)+f(y))/2',
            'Phương trình d’Alembert f(x+y) + f(x-y) = 2f(x)f(y) (nghiệm cos(kx), cosh(kx))',
            'Kỹ thuật nhận diện phản ví dụ Hamel Basis khi không có điều kiện chính quy',
          ],
        },
        {
          title: 'PTH 03: Phương trình hàm có điều kiện Liên tục, Đơn điệu, Bị chặn một phía & Khả vi',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Dùng tính trù mật của Q trong R kết hợp tính liên tục, đơn điệu hoặc không âm để suy ra f(x) = cx.',
          keyPoints: [
            'Định lý Darboux: hàm cộng tính bị chặn trên/dưới trên một khoảng mở hoặc đơn điệu trên R => f(x) = cx',
            'Điều kiện f(x) >= 0 với mọi x >= 0 giúp chứng minh f đồng biến khi có tính cộng tính',
            'Ứng dụng tính khả vi: lấy đạo hàm riêng theo x và y đưa về phương trình vi phân',
            'Xử lý hàm không liên tục bằng phương pháp biến đổi (f(x^2) = f(x)^2 => f >= 0 trên R^+)',
            'Kỹ thuật kẹp giữa hai dãy hữu tỉ tiến tới x khi giải PTH trên R^+',
          ],
        },
        {
          title: 'PTH 04: Phương trình hàm trên tập rời rạc N, Z, Q⁺ (Quy nạp, Hệ nhị phân & Số học)',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Giải phương trình hàm từ Z^+ -> Z^+ bằng quy nạp mạnh, biến đổi số học, phân tích thừa số và hệ đếm.',
          keyPoints: [
            'Tính các giá trị nhỏ f(0), f(1), f(2) và chứng minh công thức tổng quát bằng quy nạp',
            'Kỹ thuật dùng tính chia hết: a - b | f(a) - f(b) hoặc p | f(n) trong PTH nguyên',
            'Biến đổi trên tập số nguyên dương thỏa điều kiện bất đẳng thức (ví dụ f(n) + f(m) >= ...)',
            'Giải phương trình hàm trên Q^+ bằng biểu diễn phân tích thừa số nguyên tố duy nhất',
            'Bài toán đếm số nghiệm cố định và cấu trúc hàm tuần hoàn modulo trên N',
          ],
        },
        {
          title: 'PTH 05: Phương trình hàm Lặp f(f(x)), Quỹ đạo tuần hoàn & Điểm bất động',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Phân tích cấu trúc quỹ đạo x -> f(x) -> f(f(x)) -> ... và tìm hàm thỏa mãn f^k(x) = g(x).',
          keyPoints: [
            'Kỹ thuật thay x bởi f(x) để hạ bậc lặp và rút ra mối quan hệ giữa f(f(x)), f(x) và x',
            'Phương pháp quỹ đạo (Orbit Analysis): xét tính đơn điệu của dãy a_n = f^n(x)',
            'Phương trình hàm Babbage f^k(x) = x trên R (liên tục) và trên tập rời rạc (phân hoạch chu trình)',
            'Chứng minh không tồn tại hàm f: R -> R thỏa mãn f(f(x)) = -x hoặc f(f(x)) = x^2 - 2 (tùy miền)',
            'Tìm điểm bất động f(x_0) = x_0 và chứng minh tính duy nhất điểm bất động',
          ],
        },
        {
          title: 'PTH 06: Phương trình hàm Đa thức (P(P(x)), So sánh bậc & Nghiệm phức)',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Tìm mọi đa thức P(x) thỏa mãn đẳng thức hàm đại số thông qua so sánh bậc, hệ số cao nhất và nghiệm phức.',
          keyPoints: [
            'Kỹ thuật đặt P(x) = c_n x^n + ... so sánh bậc hai vế và xử lý trường hợp đa thức hằng',
            'Xét tập nghiệm phức S = {z ∈ C : P(z) = 0} chứng minh tính bất biến của quỹ đạo nghiệm',
            'Các phương trình đa thức kinh điển: P(x)P(y) = P(x) + P(y) + P(xy) - 2; P(x^2) = P(x)P(x+1)',
            'Sử dụng đa thức Chebyshev T_n(cos θ) = cos(nθ) giải P(P(x)) = Q(x)',
            'Đưa phương trình P(x+1) - P(x) = ... về đa thức sai phân hữu hạn',
          ],
        },
        {
          title: 'PTH 07: Phương trình hàm Hai biến, Tách biến, Phương pháp Bất biến & Tham số hóa',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Các bài toán phương trình hàm dạng phân thức, chứa max/min hoặc cấu trúc ẩn phức tạp hai biến.',
          keyPoints: [
            'Kỹ thuật gán giá trị đặc biệt để biểu diễn f(x + f(y)) theo hai hướng khác nhau',
            'Phương pháp tham số hóa (thay y để khử một cụm phức tạp thành hằng số t)',
            'Bài toán chọn hàm phụ để chuyển phương trình hàm phi tuyến thành phương trình Cauchy',
            'Kỹ thuật xử lý các biểu thức điều kiện "với mọi x, y thỏa mãn P(x,y) = 0"',
            'Kiểm tra nghiệm rời rạc dạng f(x) = 0 tại một số điểm và f(x) != 0 tại các điểm khác',
          ],
        },
        {
          title: 'PTH 08: Bất đẳng thức Hàm (Functional Inequalities) & PTH trên Lưới / Hình học',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Tìm hàm số thỏa mãn bất đẳng thức cho mọi cặp (x, y) như f(x+y) <= f(x) + f(y) kết hợp điều kiện phụ.',
          keyPoints: [
            'Kỹ thuật biến đổi 2 chiều chứng minh f(x) >= g(x) và f(x) <= g(x) => f(x) = g(x)',
            'Bất đẳng thức hàm dạng f(x + f(y)) <= ... trên R^+ và trên tập Z^+',
            'Khảo sát tốc độ tăng trưởng khi x -> 0^+ và x -> +∞ để ép hàm về tuyến tính',
            'Phương trình hàm gắn với tính chất trung điểm / phép biến hình hình học',
            'Phản chứng bằng cách xây dựng dãy tiến ra vô cực vượt cận cho phép',
          ],
        },
      ],
    },
    {
      title: '4. Đa thức Chuyên & IMO (8 chuyên đề chuyên sâu)',
      subtitle: 'Chia hết, Vi-ét bậc cao, Nội suy, Nghiệm phức, Bất khả quy, Z[x] & Cực trị đa thức',
      description:
        'Hệ thống đầy đủ 8 chuyên đề giảng dạy về Đa thức trong chương trình Chuyên Toán THPT và Olympic.',
      topics: [
        {
          title: 'ĐT 01: Phép chia Euclid, Định lý Bézout, Lược đồ Hoocne & Nghiệm hữu tỉ',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Phân tích đa thức có nghiệm bội, đạo hàm tại nghiệm bội và tiêu chuẩn nghiệm hữu tỉ p/q.',
          keyPoints: [
            'Định lý chia có dư P(x) = Q(x)A(x) + R(x) và tìm đa thức dư khi chia cho (x-a)(x-b) hoặc (x-a)^k',
            'Điều kiện α là nghiệm bội cấp k: P(α) = P’(α) = ... = P^{(k-1)}(α) = 0',
            'Tiêu chuẩn nghiệm hữu tỉ p/q (p | a_0, q | a_n) cho đa thức hệ số nguyên',
            'Lược đồ Hoocne tổng quát tính P(x_0) và các đạo hàm cấp cao P^{(k)}(x_0)',
            'Bài toán xác định hệ số đa thức từ phép chia hết đa thức',
          ],
        },
        {
          title: 'ĐT 02: Định lý Vi-ét bậc cao, Tổng Newton (Newton’s Sums) & Đa thức đối xứng',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Biểu diễn tổng lũy thừa S_k = Σ x_i^k qua các hệ số đa thức và giải hệ phương trình đa biến.',
          keyPoints: [
            'Công thức Vi-ét cho đa thức bậc n và mối liên hệ hệ số với đa thức đối xứng sơ cấp e_k',
            'Hệ thức truy hồi Tổng Newton: S_k - e_1 S_{k-1} + e_2 S_{k-2} - ... + (-1)^{k-1} e_{k-1} S_1 + (-1)^k k e_k = 0',
            'Định lý cơ bản về đa thức đối xứng: biểu diễn duy nhất qua e_1, e_2, ..., e_n',
            'Tính tổng các biểu thức hữu tỉ đối xứng theo nghiệm bằng đạo hàm logarit P’(x)/P(x)',
            'Ứng dụng Tổng Newton tìm điều kiện nghiệm thực hoặc đánh giá tổng lũy thừa',
          ],
        },
        {
          title: 'ĐT 03: Công thức Nội suy Lagrange, Nội suy Newton & Xác định Đa thức',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Khôi phục đa thức bậc <= n qua n+1 điểm, sai phân hữu hạn bậc k và chứng minh bất đẳng thức hệ số.',
          keyPoints: [
            'Công thức nội suy Lagrange: P(x) = Σ y_i Π_{j!=i} (x - x_j)/(x_i - x_j)',
            'Công thức nội suy Newton với sai phân tỷ và sai phân hữu hạn Δ^k P(x)',
            'Kết quả kinh điển: Δ^n P(x) = n! a_n cho đa thức bậc n và Δ^k P(x) = 0 khi k > n',
            'Ứng dụng nội suy đánh giá max_{0<=k<=n} |P(k)| (Bất đẳng thức Chebyshev rời rạc)',
            'Xác định đa thức khi biết P(k) = f(k) tại n+1 điểm nguyên liên tiếp',
          ],
        },
        {
          title: 'ĐT 04: Nghiệm phức của Đa thức, Định lý Gauss-Lucas & Đa thức Chebyshev',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Phân bố nghiệm trên mặt phẳng phức, nghiệm trên đường tròn đơn vị và tính chất đa thức Chebyshev T_n(x).',
          keyPoints: [
            'Định lý Cơ bản của Đại số (d’Alembert-Gauss) và cặp nghiệm liên hợp của đa thức hệ số thực',
            'Định lý Gauss-Lucas: mọi nghiệm của P’(z) nằm trong bao lồi tập nghiệm của P(z)',
            'Định lý Eneström-Kakeya đánh giá cận môđun nghiệm phức qua tỷ lệ hệ số dương',
            'Đa thức Chebyshev loại I T_n(x) và loại II U_n(x): công thức truy hồi & nghiệm thực trên [-1, 1]',
            'Ứng dụng căn đơn vị ω_k = e^{2ikπ/n} tính tổng hệ số cách bước của đa thức',
          ],
        },
        {
          title: 'ĐT 05: Tính Bất khả quy trên Z[x] & Q[x] (Eisenstein, Perron, Cohn, Pólya, Schur)',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Hệ thống tiêu chuẩn xét đa thức bất khả quy trên trường số hữu tỉ và vành số nguyên.',
          keyPoints: [
            'Bổ đề Gauss: P(x) khả quy trên Q[x] <=> P(x) khả quy trên Z[x]',
            'Tiêu chuẩn Eisenstein và kỹ thuật dịch chuyển biến P(x + c) hoặc đa thức đảo x^n P(1/x)',
            'Tiêu chuẩn Perron (|a_{n-1}| > 1 + |a_{n-2}| + ... + |a_0|) & Tiêu chuẩn Cohn (biểu diễn số nguyên tố hệ cơ số 10/b)',
            'Tiêu chuẩn Pólya & Schur: đa thức dạng Π (x - a_i) ± 1 hoặc Σ x^i / i! bất khả quy',
            'Đa thức bất khả quy trên F_p[x] suy ra bất khả quy trên Q[x]',
          ],
        },
        {
          title: 'ĐT 06: Đa thức Hệ số Nguyên & Đa thức nhận giá trị nguyên tại điểm nguyên',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Cơ sở đa thức nhị thức C(x, k) của Pólya-Ostrowski và phương pháp số học trên đa thức.',
          keyPoints: [
            'Định lý Pólya: mọi đa thức nhận giá trị nguyên trên Z đều biểu diễn dạng Σ c_k C(x, k) với c_k ∈ Z',
            'Tính chất cơ bản của P ∈ Z[x]: (a - b) | (P(a) - P(b)) và hệ quả chu trình nghiệm nguyên',
            'Số nghiệm nguyên của P(x) = ±1 khi P nhận giá trị 0 hoặc giá trị nguyên tại nhiều điểm',
            'Định lý Hilbert Bất khả quy sơ lược và đa thức nhận giá trị nguyên tố tại ít điểm',
            'Bài toán đa thức có số nguyên dương phân biệt cùng chia hết nhau hoặc cùng giá trị mod p',
          ],
        },
        {
          title: 'ĐT 07: Đa thức Nhiều biến & Phân tích Nhân tử / Nullstellensatz Sơ cấp',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Xét chia hết trong vành R[x, y, z], đa thức đối xứng nhiều biến và đa thức đồng bậc.',
          keyPoints: [
            'Đa thức đồng bậc, đa thức đối xứng và đa thức phản xứng (chia hết cho Π (x_i - x_j))',
            'Kỹ thuật đánh giá bậc theo từng biến riêng lẻ trong đa thức P(x, y)',
            'Phương pháp đồng nhất hệ số và phân tích thành tổng bình phương (Hilbert 17th Problem sơ lược)',
            'Công thức nghiệm chung và Resultant (Biệt thức) của hai đa thức loại trừ ẩn',
            'Giới thiệu Combinatorial Nullstellensatz và ứng dụng đa thức nhiều biến',
          ],
        },
        {
          title: 'ĐT 08: Cực trị Đa thức, Định lý Chebyshev Equioscillation & Phương trình Đa thức',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Tìm đa thức monic bậc n có max_{x∈[-1,1]} |P(x)| nhỏ nhất và giải phương trình giữa các đa thức.',
          keyPoints: [
            'Định lý Chebyshev: đa thức monic bậc n xấp xỉ 0 tốt nhất trên [-1, 1] là 2^{1-n} T_n(x)',
            'Bất đẳng thức Markov cho đạo hàm đa thức trên [-1, 1]',
            'Giải phương trình đa thức dạng P(x)^2 + Q(x)^2 = R(x)^2 (tương tự bộ ba Pythagoras trên R[x])',
            'Đánh giá số nghiệm thực tối đa của đa thức có ít hệ số khác 0 (Quy tắc dấu Descartes)',
            'Bài toán khoảng cách giữa các nghiệm thực và định lý Sturm đếm nghiệm thực trên [a, b]',
          ],
        },
      ],
    },
    {
      title: '5. Dãy số, Giới hạn & Giải tích Olympic (8 chuyên đề chuyên sâu)',
      subtitle: 'Truy hồi tuyến tính/phi tuyến, Đơn điệu, Stolz-Cesàro, Tiệm cận, Rolle/Taylor & Tích phân',
      description:
        'Toàn bộ 8 chuyên đề về Dãy số và Giải tích thường gặp trong đề HSG Quốc gia (VMO) và Chọn đội tuyển (TST).',
      topics: [
        {
          title: 'DS 01: Dãy truy hồi tuyến tính bậc k, Phương trình đặc trưng & Kỹ thuật Hàm sinh',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Tìm công thức số hạng tổng quát từ nghiệm đơn, nghiệm bội, nghiệm phức của đa thức đặc trưng.',
          keyPoints: [
            'Phương trình đặc trưng cho dãy thuần nhất bậc k (trường hợp nghiệm thực, nghiệm bội, nghiệm phức)',
            'Tìm nghiệm riêng của dãy truy hồi không thuần nhất có vế phải là đa thức · lũy thừa',
            'Phương pháp Hàm sinh G(x) = Σ a_n x^n giải hệ dãy truy hồi lồng nhau',
            'Phương pháp ma trận tìm a_n và tính chất chia hết của dãy tuyến tính',
            'Đưa dãy phi tuyến dạng tích/thương (x_{n+1} = x_n^a x_{n-1}^b) về tuyến tính bằng logarit',
          ],
        },
        {
          title: 'DS 02: Dãy truy hồi phi tuyến, Dãy phân tuyến tính & Lượng giác hóa dãy số',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Dùng phép biến đổi Mobius (x_{n+1} = (ax_n + b)/(cx_n + d)) và hàm sin/cos/tan/cosh xác định dãy.',
          keyPoints: [
            'Dãy phân tuyến tính (Homographic): giải phương trình điểm bất động α, β -> đặt y_n = (x_n - α)/(x_n - β)',
            'Trường hợp nghiệm kép α = β -> đặt y_n = 1/(x_n - α) thành cấp số cộng',
            'Lượng giác hóa dãy bậc 2 và bậc 3: x_{n+1} = 2x_n^2 - 1, x_{n+1} = 4x_n^3 - 3x_n, x_{n+1} = 2x_n/(1-x_n^2)',
            'Dãy hyperbolic (x_n = cosh(2^n θ) hoặc x_n = 1/2(q^{2^n} + q^{-2^n}))',
            'Tìm giới hạn và công thức tổng dãy phân thức bằng sai phân tách vế',
          ],
        },
        {
          title: 'DS 03: Dãy đơn điệu bị chặn (Weierstrass), Dãy con chẵn lẻ & Ánh xạ co',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Khảo sát f(x) đồng biến hoặc nghịch biến để tách dãy con (x_{2n}), (x_{2n+1}) và chứng minh hội tụ.',
          keyPoints: [
            'Khi f đồng biến: dãy x_{n+1} = f(x_n) luôn đơn điệu (tùy dấu x_1 - x_0)',
            'Khi f nghịch biến: f(f(x)) đồng biến => hai dãy con chẵn (x_{2n}) và lẻ (x_{2n+1}) đơn điệu ngược chiều',
            'Chứng minh hai dãy con cùng hội tụ về nghiệm duy nhất của f(f(x)) = x',
            'Định lý Điểm bất động Co (|f(x)-f(y)| <= q|x-y|, q < 1) và định lý Lagrange chặn |f’(x)| <= q < 1',
            'Xử lý dãy truy hồi nhiều chỉ số x_{n+1} = g(x_n, x_{n-1}) bằng cặp cận trên limsup và cận dưới liminf',
          ],
        },
        {
          title: 'DS 04: Định lý Stolz-Cesàro, Định lý Toeplitz & Giới hạn dạng Tổng - Tích',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Tìm giới hạn dãy số phân thức dạng ∞/∞ hoặc 0/0 rời rạc và trung bình trọng số Cesàro.',
          keyPoints: [
            'Định lý Stolz-Cesàro dạng ∞/∞ (y_n tăng ngặt -> +∞) và dạng 0/0 (x_n, y_n -> 0)',
            'Hệ quả trung bình cộng Cesàro: lim x_n = L => lim (x_1 + ... + x_n)/n = L',
            'Định lý Toeplitz tổng quát cho ma trận trọng số p_{n,k}',
            'Kỹ thuật Telescoping (tổng khử liên tiếp) và tách tổng tích vô hạn',
            'Tính giới hạn biểu thức chứa căn bậc n và định lý kẹp kiệt sức',
          ],
        },
        {
          title: 'DS 05: Tốc độ hội tụ, Khai triển tiệm cận sai phân & Xấp xỉ chuỗi số',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Xác định giới hạn dạng n^α · x_n khi x_n -> 0 bằng kỹ thuật nghịch đảo sai phân 1/x_{n+1}^k - 1/x_n^k.',
          keyPoints: [
            'Kỹ thuật tìm α sao cho lim n^α x_n = c != 0 dựa trên khai triển Taylor của x_{n+1} = x_n - A x_n^p + o(x_n^p)',
            'Áp dụng Stolz-Cesàro cho biểu thức (1/x_{n+1}^{p-1} - 1/x_n^{p-1})',
            'Tìm phần chính tiệm cận của nghiệm phương trình phụ thuộc tham số n (ví dụ x^n + x = 1)',
            'Khảo sát sự hội tụ của chuỗi dương, chuỗi đan dấu và xấp xỉ hằng số Euler-Mascheroni γ',
            'Tìm sai số giữa tổng riêng S_n và giới hạn S khi n -> +∞',
          ],
        },
        {
          title: 'DS 06: Giải tích thực trong Olympic: Rolle, Lagrange, Cauchy & Khai triển Taylor',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Chứng minh sự tồn tại nghiệm của phương trình vi phân / đạo hàm và đếm số nghiệm tối đa.',
          keyPoints: [
            'Ứng dụng Định lý Rolle kết hợp chọn hàm phụ g(x) = e^{ax}f(x) hoặc x^k f(x)',
            'Định lý Lagrange và Định lý Cauchy cho tỉ số gia tốc biến thiên của hai hàm số',
            'Định lý Darboux về tính chất giá trị trung gian của đạo hàm (không cần liên tục)',
            'Khai triển Taylor có phần dư Lagrange đánh giá đạo hàm cấp 2, cấp 3 (Bài toán cực trị f’’)',
            'Phương pháp quy nạp theo bậc đạo hàm chứng minh số nghiệm tối đa của phương trình hỗn hợp',
          ],
        },
        {
          title: 'DS 07: Bất đẳng thức Tích phân sơ cấp, Tổng Riemann & Hàm lồi trong dãy số',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Chuyển giới hạn tổng tích phân sang diện tích hình phẳng và dùng tính chất tích phân đánh giá tổng.',
          keyPoints: [
            'Công thức tổng Riemann: lim (1/n) Σ_{k=1}^n f(k/n) = ∫_0^1 f(x) dx và mở rộng với bước bất kỳ',
            'Đánh giá sai số tổng Riemann theo cận trên của |f’(x)|',
            'Kỹ thuật dùng tích phân đơn điệu chứng minh bất đẳng thức cho dãy Harmonic và tổng lũy thừa',
            'Phép đổi biến đối xứng và tích phân hàm ngược (Young’s Inequality: ab <= ∫_0^a f + ∫_0^b f^{-1})',
            'Xây dựng hàm phụ giải bất đẳng thức liên quan đến đạo hàm và tích phân trên [0, 1]',
          ],
        },
        {
          title: 'DS 08: Tính chất Số học của Dãy số & Chuỗi phân thức vô hạn',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Kết hợp dãy số giải tích với số học: tìm số nguyên tố ước của phần tử dãy hoặc tính vô tỉ của tổng chuỗi.',
          keyPoints: [
            'Chứng minh tính vô tỉ của e, π^2 hoặc tổng chuỗi Σ 1/a_n dựa trên tốc độ hội tụ nhanh của dãy nguyên',
            'Dãy Sylvester a_{n+1} = a_1...a_n + 1 và tổng nghịch đảo đơn vị (Egyptian Fractions)',
            'Khảo sát dãy số thực tạo bởi công thức phần nguyên [nα] hoặc truy hồi phi tuyến chứa [x_n]',
            'Bài toán tồn tại vô số hoặc hữu hạn số nguyên tố chia hết các số hạng của dãy số cho trước',
            'Tính tuần hoàn và hội tụ của dãy lấy trung bình cộng / trung bình điều hòa',
          ],
        },
      ],
    },
    {
      title: '6. Phương trình, Hệ PT, Lượng giác & Số phức Chuyên (6 chuyên đề)',
      subtitle: 'PT/HPT vô tỉ, Đánh giá hàm đặc trưng, Lượng giác nâng cao & Số phức Đại số',
      description:
        'Các chuyên đề Đại số kỹ thuật cao chuẩn thi HSG Tỉnh, Quốc gia VMO và Chọn đội tuyển.',
      topics: [
        {
          title: 'ĐS 01: Phương trình & Hệ phương trình Vô tỉ (Ẩn phụ không hoàn toàn, Hệ số bất định)',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Kỹ thuật biến đổi đưa phương trình căn bậc cao về bình phương, đẳng cấp hoặc phương trình tích.',
          keyPoints: [
            'Kỹ thuật đặt ẩn phụ không hoàn toàn (tạo tam thức bậc 2 theo ẩn phụ và ẩn x)',
            'Phương pháp Hệ số bất định tách nhân tử chung khi biết trước nghiệm (hoặc nghiệm vô tỉ liên hợp)',
            'Đưa hệ vô tỉ về hệ đối xứng hoặc đẳng cấp bậc 2, bậc 3',
            'Kỹ thuật nhân liên hợp có kiểm soát điều kiện nghiệm ngoại lai và tính đơn điệu biểu thức còn lại',
            'Ứng dụng bất đẳng thức AM-GM / Cauchy-Schwarz giải phương trình dấu bằng chặt',
          ],
        },
        {
          title: 'ĐS 02: Hệ phương trình Đối xứng, Hoán vị vòng quanh & Phương pháp Hàm đặc trưng',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Nhận diện hàm f(t) đồng biến/nghịch biến trên miền D để rút gọn hệ f(x)=f(y) và giải hệ hoán vị.',
          keyPoints: [
            'Xây dựng hàm đặc trưng f(u) = f(v) từ cấu trúc tương đồng hai vế phương trình',
            'Kỹ thuật xét hàm đồng biến/nghịch biến trên từng khoảng khi f(x) có điểm cực trị',
            'Giải hệ hoán vị vòng quanh x_1 = f(x_2), x_2 = f(x_3), ..., x_n = f(x_1) dựa trên cực trị x_max, x_min',
            'Đặt ẩn phụ tổng-hiệu hoặc ẩn phụ lượng giác đưa hệ đa thức về 1 biến',
            'Xử lý hệ đối xứng loại II và hệ chứa tham số m có nghiệm duy nhất',
          ],
        },
        {
          title: 'ĐS 03: Biến đổi Lượng giác Chuyên sâu, Tổng tích Lượng giác & Chuỗi Telescoping',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Tính tổng lượng giác cấp n bằng nhân sin(x/2) hoặc số phức (Công thức De Moivre) và đồng nhất thức.',
          keyPoints: [
            'Tính tổng Σ cos(kx), Σ sin(kx) bằng sai phân nhân sin(x/2) và phần thực của tổng cấp số nhân phức',
            'Tính tích lượng giác Π_{k=1}^{n-1} sin(kπ/n) = n / 2^{n-1} qua nghiệm đa thức chia đường tròn',
            'Các đồng nhất thức trong tam giác (tan A + tan B + tan C = tan A tan B tan C, cos^2 A + ...)',
            'Kỹ thuật biến đổi lượng giác bậc cao bằng công thức hạ bậc và Chebyshev',
            'Chứng minh đẳng thức lượng giác ngược (arctan + arctan)',
          ],
        },
        {
          title: 'ĐS 04: Phương trình Lượng giác Chuyên & Bất đẳng thức Lượng giác trong Tam giác',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Giải phương trình lượng giác không mẫu mực và đánh giá các hàm lượng giác trong tam giác ABC.',
          keyPoints: [
            'Giải phương trình lượng giác bằng phương pháp đánh giá miền giá trị [-1, 1] và hợp nghiệm trên đường tròn',
            'Xử lý điều kiện loại nghiệm chứa tham số và gộp họ nghiệm lượng giác sạch đẹp',
            'Bất đẳng thức cơ bản trong tam giác: sin A + sin B + sin C <= 3√3/2, cos A + cos B + cos C <= 3/2',
            'Bất đẳng thức Jensen cho hàm lồi/lõm lượng giác (tam giác nhọn vs tam giác bất kỳ)',
            'Đưa bất đẳng thức đại số 3 biến về bất đẳng thức lượng giác trong tam giác và ngược lại',
          ],
        },
        {
          title: 'ĐS 05: Số phức và Căn bậc n của đơn vị (Roots of Unity Filter)',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Dùng tính chất Σ_{k=0}^{n-1} ε^{mk} = n (n|m) để lọc tổng hệ số tổ hợp và giải bài toán chia hết.',
          keyPoints: [
            'Công thức De Moivre, biểu diễn lượng giác z = r(cos φ + i sin φ) và công thức Euler e^{iθ}',
            'Bộ lọc Căn đơn vị (Roots of Unity Filter): (1/n) Σ_{j=0}^{n-1} ω^{-rj} P(ω^j) = Σ_{k ≡ r (mod n)} a_k',
            'Tính các tổng tổ hợp C(n, 0) + C(n, 3) + C(n, 6) + ... và dạng đan dấu',
            'Bất đẳng thức môđun số phức và cực trị số phức trên đường tròn/elip',
            'Ứng dụng căn đơn vị chứng minh đồng nhất thức đại số và định thức tuần hoàn',
          ],
        },
        {
          title: 'ĐS 06: Ứng dụng Số phức trong Chứng minh Đẳng thức, Cực trị & Lắp ghép Đại số',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Khai thác đại số trên trường C để giải phương trình nghiệm thực, bài toán tổng đa thức và cực trị.',
          keyPoints: [
            'Biến đổi biểu thức (a+bi)^n tách phần thực phần ảo chứng minh đẳng thức số nguyên',
            'Định lý về đa thức có nghiệm nằm trên đường tròn đơn vị |z| = 1',
            'Tìm môđun cực đại/cực tiểu của hàm phức với ràng buộc tuyến tính hoặc bậc hai',
            'Kết hợp số phức với định lý bất khả quy và tính chia hết trong Z[i]',
            'Chuyển hệ phương trình thực 2 biến đối xứng về 1 phương trình ẩn phức z = x + iy',
          ],
        },
      ],
    },
    {
      title: '7. Hình học Phẳng, Xạ ảnh, Biến hình & Không gian Chuyên IMO (18 chuyên đề)',
      subtitle: 'Tứ giác nội tiếp, Phương tích, Điều hòa, Cực-Đối cực, Nghịch đảo, Pascal, Tâm tỷ cự, Phức & 3D',
      description:
        'Hệ thống đầy đủ 18 chuyên đề Hình học chuyên sâu giảng dạy cho đội tuyển HSG Tỉnh, VMO, TST và IMO.',
      topics: [
        {
          title: 'HH 01: Tứ giác nội tiếp nâng cao, Góc định hướng (mod π) & Đường thẳng Simson - Steiner',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Làm chủ ký hiệu góc định hướng ∡(a, b) giúp chứng minh đúng cho mọi cấu hình hình vẽ không cần chia trường hợp.',
          keyPoints: [
            'Định nghĩa và quy tắc cộng góc định hướng ∡(u, v) + ∡(v, w) = ∡(u, w) (mod π)',
            'Tiêu chuẩn 4 điểm đồng viên: ∡(AB, AC) = ∡(DB, DC) và điều kiện tiếp xúc ∡(AT, AB) = ∡(CB, CA)',
            'Đường thẳng Simson của điểm M ∈ (ABC) và Đường thẳng Steiner đi qua trực tâm H',
            'Tính chất hình chiếu trực tâm H, điểm đối xứng H qua cạnh và trung điểm cạnh nằm trên (ABC)',
            'Các cấu hình kinh điển: Tam giác trực tâm, đường tròn đường kính AH và bổ đề góc nội tiếp',
          ],
        },
        {
          title: 'HH 02: Phương tích (Power of a Point), Trục đẳng phương & Tâm đẳng phương',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Sử dụng P_{P/(O)} = PO^2 - R^2, trục đẳng phương của 2 đường tròn và tâm đẳng phương của 3 đường tròn.',
          keyPoints: [
            'Định nghĩa P_{M/(O)} = OM^2 - R^2 = MĀ · MB̄ và trường hợp đường tròn điểm (R = 0)',
            'Trục đẳng phương của hai đường tròn không đồng tâm và tính chất vuông góc đường nối tâm',
            'Hiệu hai phương tích P_{M/(O1)} - P_{M/(O2)} = 2 O_1 O_2 · MH̄ (định lý khoảng cách đến trục đẳng phương)',
            'Định lý Tâm đẳng phương: trục đẳng phương của 3 đường tròn đôi một đồng quy hoặc song song',
            'Chứng minh đồng quy, thẳng hàng và tiếp xúc bằng trục đẳng phương + đường tròn suy biến',
          ],
        },
        {
          title: 'HH 03: Định lý Menelaus, Ceva (Đại số & Dạng Sin), Stewart & Điểm đồng quy',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Khai thác tỷ số đoạn thẳng có hướng và hàm sin góc trong tam giác chứng minh thẳng hàng và đồng quy.',
          keyPoints: [
            'Định lý Menelaus (thuận & đảo) với tỷ số đại số trên 3 cạnh tam giác',
            'Định lý Ceva đại số và Định lý Ceva dạng Sin (Trigonometric Ceva)',
            'Định lý Desargues sơ cấp bằng Menelaus và định lý Carnot (điều kiện vuông góc)',
            'Định lý Stewart tính độ dài đoạn thẳng chia cạnh, độ dài đường phân giác và trung tuyến',
            'Phân tích cấu hình trọng tâm, trực tâm, tâm nội/bàng tiếp và điểm Gergonne/Nagel bằng Ceva',
          ],
        },
        {
          title: 'HH 04: Định lý Ptolemy, Định lý Casey (4 đường tròn tiếp xúc) & Tứ giác ngoại tiếp',
          levelLabel: 'HSG Quốc tế',
          summary:
            'Mở rộng định lý Ptolemy cho tứ giác nội tiếp bất kỳ và bộ 4 đường tròn cùng tiếp xúc đường tròn thứ năm.',
          keyPoints: [
            'Định lý Ptolemy thứ nhất (AC·BD <= AB·CD + AD·BC) và Định lý Ptolemy thứ hai (tỷ số AC/BD)',
            'Định lý Casey: t_{12}t_{34} ± t_{14}t_{23} ± t_{13}t_{24} = 0 với tiếp tuyến chung ngoài/trong của 4 đường tròn',
            'Kỹ thuật xem điểm như đường tròn bán kính 0 trong Định lý Casey',
            'Tứ giác ngoại tiếp: Định lý Pitot (AB + CD = AD + BC) và tâm hai đường tròn nội/ngoại tiếp',
            'Định lý Nhật Bản (Japanese Theorem) và tổng bán kính nội tiếp tam giác phân chia đa giác',
          ],
        },
        {
          title: 'HH 05: Tỷ số kép (Cross-Ratio), Hàng điểm Điều hòa & Chùm đường thẳng Điều hòa',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Phép chiếu xuyên tâm bảo toàn tỷ số kép (A, B; C, D) = -1 và ứng dụng chứng minh vuông góc, trung điểm.',
          keyPoints: [
            'Định nghĩa tỷ số kép (A, B; C, D) = (CĀ/CB̄) : (DĀ/DB̄) và hàng điểm điều hòa (A,B;C,D) = -1',
            'Hệ thức Descartes (2/AB̄ = 1/AC̄ + 1/AD̄) & Hệ thức Newton (IA^2 = IC̄·ID̄ với I trung điểm AB)',
            'Hệ thức Maclaurin (AC̄·AD̄ = AB̄·AĪ) và tính chất phân giác trong - phân giác ngoài vuông góc',
            'Chùm điều hòa O(AB, CD) = -1: cắt bởi đường thẳng song song tạo trung điểm; hai tia liên hợp vuông góc <=> phân giác',
            'Phép chiếu xuyên tâm giữa hai đường thẳng và giữa đường thẳng với đường tròn (bảo toàn tỷ số kép trên conic)',
          ],
        },
        {
          title: 'HH 06: Tứ giác Điều hòa, Đường đối trung (Symmedian) & Điểm Lemoine',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Mối liên hệ mật thiết giữa tiếp tuyến đường tròn ngoại tiếp, tứ giác điều hòa AB·CD = AD·BC và đường đối trung.',
          keyPoints: [
            'Định nghĩa Tứ giác điều hòa ABCD nội tiếp có AB·CD = AD·BC <=> tỷ số kép trên (O) bằng -1',
            'Tính chất tiếp tuyến tại B và D giao nhau trên AC (tạo điểm liên hợp với A, C)',
            'Đường đối trung (Symmedian) đối xứng trung tuyến qua phân giác: chia cạnh theo tỷ lệ b^2/c^2',
            'Tam giác tạo bởi hai tiếp tuyến tại B, C giao tại T: AT là đường đối trung và ABTC là tứ giác điều hòa',
            'Điểm Lemoine (Symmedian Point) — giao 3 đường đối trung và tính chất cực tiểu tổng bình phương khoảng cách đến 3 cạnh',
          ],
        },
        {
          title: 'HH 07: Cực và Đối cực (Pole & Polar), Định lý Brocard & Đối ngẫu Xạ ảnh',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Chuyển đổi tương hỗ giữa điểm (Cực) và đường thẳng (Đối cực) đối với đường tròn (O) qua phép nghịch đảo.',
          keyPoints: [
            'Định nghĩa Cực và Đối cực qua phép nghịch đảo tâm O phương tích R^2 và tính chất đường kính vuông góc',
            'Định lý La Hire: A nằm trên đối cực của B <=> B nằm trên đối cực của A',
            'Đối cực của điểm giao hai đường là đường nối hai cực; chùm 4 đường điều hòa tương ứng hàng 4 cực điều hòa',
            'Định lý Brocard cho tứ giác toàn phần nội tiếp (O): tam giác tự đối cực (Self-polar Triangle) nhận O làm trực tâm',
            'Kỹ thuật xây dựng đường đối cực chứng minh đồng quy, vuông góc và thẳng hàng một bước',
          ],
        },
        {
          title: 'HH 08: Phép nghịch đảo (Inversion) — Bảo toàn góc, Biến đổi Đường tròn & Tiếp xúc',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Biến cấu hình nhiều đường tròn tiếp xúc nhau thành các đường thẳng song song hoặc đường tròn đồng tâm dễ giải.',
          keyPoints: [
            'Định nghĩa phép nghịch đảo I_O^k: OM̄ · OM’̄ = k và công thức khoảng cách A’B’ = |k| AB / (OA · OB)',
            'Quy tắc biến đổi: Đường tròn qua tâm O <-> Đường thẳng không qua O; Đường tròn không qua O <-> Đường tròn',
            'Bảo toàn góc tiếp xúc và góc giữa hai đường tròn (bảo giác - Conformal)',
            'Phép nghịch đảo đối xứng (√(bc)-Inversion): tâm A phương tích ab+ac=bc? Không: nghịch đảo tâm A phương tích √(bc) kết hợp đối xứng trục phân giác',
            'Đường tròn trực giao bất biến qua phép nghịch đảo và ứng dụng giải bài toán 3–4 đường tròn tiếp xúc',
          ],
        },
        {
          title: 'HH 09: Phép vị tự quay (Spiral Similarity), Điểm Miquel & Điểm Humpty - Dumpty',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Khai thác phép biến hình hợp thành của phép quay và phép vị tự (ΔOAB ~ ΔOCD) tìm tâm đồng dạng và điểm cố định.',
          keyPoints: [
            'Tính chất tâm vị tự quay: biến đoạn AB -> CD, đồng thời biến AC -> BD (cặp đồng dạng kép)',
            'Điểm Miquel của tứ giác toàn phần: giao điểm 4 đường tròn ngoại tiếp 4 tam giác tạo bởi 4 đường thẳng',
            'Tính chất đường thẳng đi qua tâm 4 đường tròn và điểm Miquel nằm trên đường tròn Miquel',
            'Điểm Humpty (trực tâm hình chiếu lên trung tuyến) & Điểm Dumpty (đẳng giác của Humpty) trên đường tròn (BHC)',
            'Ứng dụng vị tự quay chứng minh đường thẳng luôn đi qua điểm cố định hoặc 4 điểm đồng viên',
          ],
        },
        {
          title: 'HH 10: Định lý Pascal, Brianchon, Desargues & Pappus (Hình học Xạ ảnh trong IMO)',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Chứng minh 3 điểm thẳng hàng và 3 đường đồng quy bằng lục giác nội tiếp / ngoại tiếp conic và tam giác phối cảnh.',
          keyPoints: [
            'Định lý Pascal cho lục giác (kể cả suy biến 5 điểm hoặc 4 điểm với tiếp tuyến làm cạnh)',
            'Định lý Brianchon (đối ngẫu của Pascal) cho lục giác ngoại tiếp đường tròn',
            'Định lý Desargues về hai tam giác phối cảnh (trục phối cảnh <-> tâm phối cảnh)',
            'Định lý Pappus cho 6 điểm nằm xen kẽ trên 2 đường thẳng cắt nhau',
            'Phương pháp đưa bài toán về vô cực (Ideal Line / Points at Infinity) để đơn giản hóa cấu hình',
          ],
        },
        {
          title: 'HH 11: Đường tròn Euler (9 điểm), Đường thẳng Euler & Hệ thống tâm Tam giác',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Khai thác mối quan hệ H, G, O, N (tâm đường tròn 9 điểm Euler), đường tròn Pedal và tính chất thẳng hàng.',
          keyPoints: [
            '9 điểm đặc biệt trên đường tròn Euler và tâm N là trung điểm OH, bán kính R/2',
            'Hệ thức đường thẳng Euler: HḠ = 2 GŌ và phép vị tự tâm G tỷ số -1/2, tâm H tỷ số 1/2',
            'Định lý Feuerbach: Đường tròn Euler tiếp xúc trong với đường tròn nội tiếp (I) và tiếp xúc ngoài với 3 bàng tiếp',
            'Các cấu hình mở rộng có đường thẳng thẳng hàng song song hoặc vuông góc đường thẳng Euler',
            'Tính chất trực tâm H đối xứng qua cạnh và trung điểm cạnh rơi lên (O)',
          ],
        },
        {
          title: 'HH 12: Cặp điểm Đẳng giác (Isogonal Conjugates), Đẳng cự & Tam giác bàn đạp',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Tính chất đối xứng chùm tia qua phân giác (O và H, I tự đẳng giác, G và Lemoine) và đường tròn bàn đạp.',
          keyPoints: [
            'Định nghĩa cặp điểm liên hợp đẳng giác (P, P*) và điều kiện tồn tại (P không nằm trên cạnh tam giác)',
            'Tính chất: 6 hình chiếu của P và P* lên 3 cạnh tam giác cùng nằm trên một đường tròn tâm trung điểm PP*',
            'Các cặp đẳng giác kinh điển: (O, H), (I, I), (G, K - Lemoine), (Điểm Fermat, Điểm Isodynamic)',
            'Liên hệ góc: ∠PAB = ∠CAP* và ∠BPC + ∠BP*C = 180° + ∠A',
            'Cặp điểm liên hợp đẳng cự (Isotomic Conjugates): G tự đẳng cự, Điểm Gergonne và Điểm Nagel',
          ],
        },
        {
          title: 'HH 13: Đường tròn Nội tiếp, Bàng tiếp, Mixtilinear & Điểm Feuerbach - Nagel - Gergonne',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Khai thác cấu trúc đường tròn tiếp xúc 2 cạnh và (O) (Mixtilinear) cùng bổ đề đường thẳng OI.',
          keyPoints: [
            'Cấu trúc điểm tiếp xúc (I) và bàng tiếp (I_a): các đoạn x=p-a, đường thẳng Nagel, Gergonne, điểm Mittenpunkt',
            'Bổ đề Sawayama-Mixtilinear: Tâm nội tiếp I là trung điểm đoạn nối hai tiếp điểm trên AB, AC của đường tròn A-Mixtilinear',
            'Tia nối từ đỉnh A qua tiếp điểm Mixtilinear trên (O) là phân giác đối xứng của AI (qua điểm chính giữa cung BC)',
            'Định lý Casey / Nghịch đảo chứng minh tiếp xúc của đường tròn Mixtilinear và điểm Feuerbach',
            'Định lý Euler OI^2 = R^2 - 2Rr và định lý Poncelet cho hai đường tròn lồng nhau',
          ],
        },
        {
          title: 'HH 14: Đường tròn Sawayama-Thébault, Định lý Lyness, Bổ đề Archimedes & Apollonius',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Những bổ đề hình học bất hủ thường làm bước đệm trong bài số 3 / số 6 của kỳ thi IMO.',
          keyPoints: [
            'Định lý Sawayama-Thébault cho cát tuyến AD: tâm 2 đường tròn tiếp xúc AD, BC, (O) thẳng hàng với I',
            'Bổ đề Archimedes cho đường tròn tiếp xúc dây cung AB và cung AB',
            'Định lý Lyness & Mở rộng (tính chất tứ giác điều hòa tại tiếp điểm đường tròn nội tiếp phụ)',
            'Đường tròn Apollonius của đoạn AB (tập điểm MA/MB = k != 1) trực giao với (O) ngoại tiếp',
            'Định lý Monge-D’Alembert về 3 tâm vị tự ngoài/trong của 3 đường tròn thẳng hàng',
          ],
        },
        {
          title: 'HH 15: Đường tròn Lemoine, Tucker, Taylor, Adams & Hệ thống đường đối song (Antiparallel)',
          levelLabel: 'Đội tuyển IMO',
          summary:
            'Cấu trúc đường đối song với các cạnh tam giác và các đường tròn đặc biệt đồng tâm hoặc đẳng giác.',
          keyPoints: [
            'Định nghĩa đường đối song (Antiparallel) và tiếp tuyến tại đỉnh với đường tròn ngoại tiếp',
            'Đường tròn Lemoine thứ nhất (song song cạnh qua K) và Lemoine thứ hai (đối song qua K — đường tròn Cosine)',
            'Họ đường tròn Tucker: lục giác với 3 cạnh song song và 3 cạnh đối song có 6 đỉnh đồng viên',
            'Đường tròn Adams (qua 6 giao điểm song song với đường thẳng Gergonne) & Đường tròn Taylor',
            'Kỹ thuật dùng đẳng thức véc-tơ hoặc đối xứng xác định tâm đường tròn đặc biệt',
          ],
        },
        {
          title: 'HH 16: Phương pháp Tọa độ Phức (Complex Bash) & Tâm tỷ cự (Barycentric Coordinates)',
          levelLabel: 'Đội tuyển IMO',
          summary:
            'Tính toán trực tiếp bằng đại số phức trên đường tròn đơn vị |z|=1 hoặc tọa độ (x:y:z) của điểm trong tam giác.',
          keyPoints: [
            'Số phức trên đường tròn đơn vị (|a|=|b|=|c|=1): trung điểm, đối xứng, hình chiếu (a+b+c-ab c̄)/2, trực tâm a+b+c',
            'Công thức tâm nội tiếp trên |z|=1 bằng a=u^2, b=v^2, c=w^2 => I = -(uv + vw + wu)',
            'Điều kiện 3 điểm thẳng hàng, vuông góc, 4 điểm đồng viên (tỷ số kép thực) trong C',
            'Tọa độ Tâm tỷ cự chuẩn hóa (x+y+z=1): phương trình đường thẳng, đường tròn ngoại tiếp a^2 yz + b^2 zx + c^2 xy = 0',
            'Công thức khoảng cách, vuông góc (Conway Notation S_A, S_B, S_C) và liên hợp đẳng giác (a^2/x : b^2/y : c^2/z)',
          ],
        },
        {
          title: 'HH 17: Phép Biến Hình (Quay, Vị tự, Đối xứng, Tịnh tiến), Dựng hình & Quỹ tích điểm',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Giải bài toán dựng hình bằng thước - compa, chứng minh bất biến quỹ tích và cực trị hình học phẳng.',
          keyPoints: [
            'Phép tịnh tiến, đối xứng trục/tâm, phép quay và phép vị tự (tâm vị tự trong/ngoài hai đường tròn)',
            'Hợp thành các phép dời hình và phép đồng dạng thuận/nghịch trên mặt phẳng',
            'Quy trình 4 bước giải bài toán Quỹ tích (phần thuận, phần đảo, giới hạn và kết luận)',
            'Bài toán Dựng hình bằng phân tích cấu hình, phép biến hình và đại số hóa dựng độ dài',
            'Tìm giá trị lớn nhất/nhỏ nhất đoạn thẳng, chu vi, diện tích bằng bất biến và biến hình',
          ],
        },
        {
          title: 'HH 18: Hình học Không gian Chuyên (Tứ diện gần đều, Trực tâm, Mặt cầu & Menelaus 3D)',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Tính chất tứ diện đặc biệt, bất đẳng thức hình học 3D, mặt cầu nội tiếp/ngoại tiếp và phương tích không gian.',
          keyPoints: [
            'Tứ diện gần đều (3 cặp cạnh đối bằng nhau: G≡O≡I, 4 mặt bằng nhau, tính chất hình hộp ngoại tiếp)',
            'Tứ diện trực tâm (các cặp cạnh đối vuông góc: H là trực tâm, hệ thức khoảng cách 1/OH^2)',
            'Định lý Menelaus trong không gian (tỉ số 4 cạnh tứ diện đồng phẳng) & Định lý Ceva 3D',
            'Bất đẳng thức thể tích, diện tích toàn phần tứ diện và góc nhị diện / góc tam diện',
            'Phương pháp véc-tơ 3D và trục/mặt phẳng đẳng phương của hai mặt cầu trong không gian',
          ],
        },
      ],
    },
    {
      title: '8. Tổ hợp, Lý thuyết Đồ thị & Trò chơi IMO (14 chuyên đề chuyên sâu)',
      subtitle: 'Đếm song ánh, Hàm sinh, PIE, Dirichlet, Cực hạn, Bất biến, Đồ thị I–III, Bảng, Xác suất & Game',
      description:
        'Hệ thống đầy đủ 14 chuyên đề Tổ hợp, Rời rạc và Đồ thị bồi dưỡng HSG Quốc gia & Đội tuyển IMO.',
      topics: [
        {
          title: 'TH 01: Kỹ thuật Đếm nâng cao: Song ánh (Bijection), Đếm hai cách (Double Counting) & Truy hồi',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Thiết lập song ánh giữa hai tập hợp cấu hình, tính tổng bộ đôi (i, j) theo hai chiều và lập hệ thức truy hồi.',
          keyPoints: [
            'Kỹ thuật đếm hai cách (Double Counting) cho bài toán bảng 0-1, tập con và hình học điểm-đường',
            'Xây dựng song ánh chứng minh đẳng thức tổ hợp (Catalan, Catalan ballot, đường đi trên lưới)',
            'Thiết lập công thức truy hồi 1 chiều, 2 chiều cho bài toán lát gạch và xâu có điều kiện cấm',
            'Phương pháp Chia kẹo Euler (Stars and Bars) có điều kiện chặn trên và chặn dưới',
            'Ứng dụng Cauchy-Schwarz trong Đếm hai cách đánh giá số giao điểm cực đại (K_{2,2}-free)',
          ],
        },
        {
          title: 'TH 02: Hàm sinh Thông thường (OGF), Hàm sinh Mũ (EGF) & Bộ lọc Căn đơn vị',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Chuyển bài toán đếm phân hoạch nguyên, chọn phần tử và hoán vị có thứ tự thành đại số chuỗi lũy thừa.',
          keyPoints: [
            'Hàm sinh thông thường Σ a_n x^n: phép chọn có lặp, phân hoạch nguyên và đồng nhất thức Euler',
            'Hàm sinh mũ (EGF) Σ a_n x^n/n! cho bài toán hoán vị đánh số và chia nhóm phân biệt',
            'Bộ lọc Căn đơn vị (Roots of Unity Filter) tính tổng hệ số theo chỉ số đồng dư mod m',
            'Hàm sinh Catalan C(x) = (1 - √(1 - 4x))/(2x) và bài toán cây nhị phân / ngoặc đúng',
            'Chứng minh bài toán tồn tại cấu hình hoặc phủ tập hợp bằng đẳng thức hàm sinh',
          ],
        },
        {
          title: 'TH 03: Nguyên lý Bao hàm – Loại trừ (PIE), Hoán vị không điểm cố định & Stirling/Bell',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Đếm chính xác bằng công thức bù trừ giao tập hợp, ứng dụng vào phi hàm Euler, toàn ánh và Derangement.',
          keyPoints: [
            'Công thức Bao hàm – Loại trừ chuẩn và dạng tổng quát cho ít nhất k tính chất / đúng k tính chất',
            'Bài toán Hoán vị không điểm cố định (Derangement D_n) và bài toán xếp chỗ có cặp cấm (Rooks)',
            'Số Stirling loại I (chu trình hoán vị), Stirling loại II (phân hoạch tập hợp) & Số Bell B_n',
            'Đếm số toàn ánh từ tập m phần tử vào tập n phần tử',
            'Kỹ thuật rút gọn tổng PIE bằng biến đổi đại số hoặc định lý đa thức',
          ],
        },
        {
          title: 'TH 04: Nguyên lý Dirichlet (Pigeonhole) nâng cao & Ứng dụng Đa chiều',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Chọn "chuồng" và "thỏ" tinh tế trong số học, tập con có tổng chia hết, hình học và dãy đơn điệu.',
          keyPoints: [
            'Dạng cơ bản, dạng tổng quát (n = qk + r) và dạng vô hạn (vô số phần tử -> tồn tại dãy vô hạn)',
            'Định lý Erdős-Szekeres: dãy dài ab + 1 có dãy con tăng dài a+1 hoặc giảm dài b+1',
            'Ứng dụng chia cặp thặng dư, chọn tập con có tổng bằng nhau hoặc chia hết cho n',
            'Dirichlet liên tục: độ dài đoạn phủ trên [0, 1] hoặc góc trên đường tròn có tổng > 2π',
            'Kết hợp Dirichlet với Đếm hai cách chứng minh tồn tại phần tử xuất hiện nhiều lần',
          ],
        },
        {
          title: 'TH 05: Nguyên lý Cực hạn (Extremal Principle) & Phản chứng Cấu trúc Tối thiểu',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Chọn phần tử có đại lượng lớn nhất/nhỏ nhất (diện tích, khoảng cách, bậc đỉnh, chu vi) để ép ra mâu thuẫn.',
          keyPoints: [
            'Nhận diện đại lượng cực trị thích hợp: khoảng cách nhỏ nhất, diện tích tam giác nhỏ nhất (Sylvester-Gallai)',
            'Chọn bao lồi nhỏ nhất, đường tròn nhỏ nhất hoặc dãy thao tác ít bước nhất',
            'Cấu trúc tối thiểu phản ví dụ (Minimal Counterexample) trong chứng minh định lý đồ thị',
            'Ứng dụng cực hạn giải bài toán số học và hệ phương trình rời rạc trên mạng lưới',
            'Kết hợp cực hạn với phép biến đổi địa phương làm giảm đại lượng xét (Local Optimization)',
          ],
        },
        {
          title: 'TH 06: Bất biến (Invariant) & Đơn biến (Monovariant / Hàm thế năng) trong Quy trình',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Thiết kế đại lượng giữ nguyên giá trị hoặc tăng/giảm đơn điệu qua mỗi bước biến đổi của thuật toán.',
          keyPoints: [
            'Bất biến đồng dư (tổng mod m, tích mod p, tính chẵn lẻ số nghịch thế hoán vị)',
            'Bất biến đại số: đa thức, tổng bình phương, trọng số e^{iθ} hoặc tô màu tuần hoàn',
            'Đơn biến (Monovariant): hàm năng lượng Φ giảm ngặt sau mỗi bước => chứng minh quá trình phải dừng',
            'Xác định cấu hình dừng tối ưu và chứng minh tính khả thi / bất khả thi đạt trạng thái đích',
            'Bài toán Conway’s Soldiers và các bất biến hàm mũ Σ α^{x+y}',
          ],
        },
        {
          title: 'TH 07: Lý thuyết Đồ thị I: Bậc đỉnh, Cây (Cayley), Euler/Hamilton & Cặp ghép Hall',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Nền tảng đồ thị vô hướng: định lý bắt tay, cây khung, chu trình đi qua mọi cạnh/đỉnh và ghép cặp.',
          keyPoints: [
            'Bổ đề bắt tay Σ deg(v) = 2|E|, đồ thị liên thông, cầu - khớp và tính chất cây |E| = |V| - 1',
            'Công thức Cayley đếm số cây có nhãn n^{n-2} (Mã Prüfer) và Định lý Kirchhoff Matrix-Tree',
            'Điều kiện cần và đủ tồn tại Chu trình Euler và các định lý đủ chu trình Hamilton (Dirac, Ore)',
            'Đồ thị hai phía (Bipartite <=> không có chu trình lẻ) và Định lý Hôn nhân Hall (|N(S)| >= |S|)',
            'Định lý König về cặp ghép cực đại và phủ đỉnh cực tiểu trên đồ thị hai phía',
          ],
        },
        {
          title: 'TH 08: Lý thuyết Đồ thị II: Đồ thị Cực trị (Mantel, Turán), Ramsey & Tô màu',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Xác định số cạnh tối đa không chứa K_r (Turán), K_{s,t} (Kővári-Sós-Turán), số Ramsey và sắc số χ(G).',
          keyPoints: [
            'Định lý Mantel (không chứa K_3 => |E| <= ⌊n^2/4⌋) và Định lý Turán cho K_{r+1}-free',
            'Bất đẳng thức Kővári-Sós-Turán chặn số cạnh đồ thị không chứa K_{s,t} (ví dụ C_4-free <= O(n^{3/2}))',
            'Số Ramsey R(m, n): chứng minh R(3,3)=6, R(3,4)=9, cận trên C(m+n-2, m-1) và R(3,3,3)=17',
            'Sắc số đồ thị χ(G), định lý Brooks (χ(G) <= Δ với đồ thị không phải K_n hay C_{2k+1}) & định lý 4/5 màu',
            'Ứng dụng định lý Turán trong bài toán hình học khoảng cách và tập hợp',
          ],
        },
        {
          title: 'TH 09: Lý thuyết Đồ thị III: Đồ thị Phẳng (Euler V-E+F=2) & Đồ thị Có hướng (Tournament)',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Khai thác công thức Euler trên mặt phẳng cho bài toán lưới/đa giác và cấu trúc đồ thị giải đấu.',
          keyPoints: [
            'Công thức Euler cho đồ thị phẳng liên thông V - E + F = 2 và hệ quả E <= 3V - 6 (hoặc 2V - 4 nếu không có tam giác)',
            'Định lý Kuratowski (K_5 và K_{3,3}) và tính chất mọi đồ thị phẳng có đỉnh bậc <= 5',
            'Đồ thị giải đấu (Tournament): luôn tồn tại đường đi Hamilton; Tournament liên thông mạnh có chu trình mọi độ dài >= 3',
            'Định lý Rédei và Định lý Landau về dãy điểm số (Score Sequence) trong Tournament',
            'Bài toán định hướng cạnh đồ thị (Robbins’ Theorem) và nhân (Kernel) trên đồ thị có hướng',
          ],
        },
        {
          title: 'TH 10: Tô màu Bảng ô vuông, Lát gạch (Tiling) & Bất biến Đại số trên Bảng số',
          levelLabel: 'HSG Quốc gia',
          summary:
            'Kỹ thuật tô màu cờ vua, tô màu sọc, gán căn đơn vị ω và lát domino/triomino trên lưới.',
          keyPoints: [
            'Tô màu đen-trắng (cờ vua), tô màu theo hàng/cột và tô màu theo module (i + j) mod k hoặc (i + 2j) mod k',
            'Gán trọng số phức hoặc đa thức vào từng ô để tạo điều kiện chia hết tổng các mảnh lát gạch',
            'Định lý De Bruijn về lát gạch hình chữ nhật a x b trên bảng M x N',
            'Bài toán biến đổi dấu/số trên dòng-cột ma trận và tính chất bất biến góc 2x2',
            'Lát bảng bằng L-triomino, T-tetromino và bài toán quân mã / quân hậu trên bàn cờ',
          ],
        },
        {
          title: 'TH 11: Hình học Tổ hợp: Điểm lưới, Định lý Pick, Bao lồi & Định lý Helly - Radon',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Bài toán trên tập hợp hữu hạn điểm, đường thẳng trên mặt phẳng và không gian n chiều.',
          keyPoints: [
            'Định lý Pick tính diện tích đa giác nguyên: S = I + B/2 - 1 và ứng dụng trên lưới tam giác',
            'Bao lồi (Convex Hull), Định lý Carathéodory và Định lý Radon',
            'Định lý Helly trên R^d: họ tập lồi hữu hạn bất kỳ d+1 tập giao nhau => tất cả giao nhau',
            'Định lý Sylvester-Gallai (tồn tại đường thẳng đúng 2 điểm) & Định lý Erdős-Szekeres (Happy Ending)',
            'Định lý Szemerédi-Trotter sơ lược về số liên thuộc điểm - đường thẳng và bài toán khoảng cách đơn vị',
          ],
        },
        {
          title: 'TH 12: Phương pháp Đa thức (Combinatorial Nullstellensatz) & Đại số Tuyến tính trên F_2',
          levelLabel: 'Đội tuyển IMO',
          summary:
            'Sử dụng bậc đa thức, định lý Alon và hạng ma trận 0-1 giải quyết bài toán tổ hợp cực khó.',
          keyPoints: [
            'Định lý Combinatorial Nullstellensatz (Alon): hệ số đơn thức dẫn đầu khác 0 => tồn tại điểm không là nghiệm',
            'Ứng dụng chứng minh định lý Chevalley-Warning, Cauchy-Davenport và bài toán phủ điểm lưới (Alon-Füredi)',
            'Không gian véc-tơ trên trường F_2 giải bài toán tắt/bật đèn (Lights Out), Oddtown - Eventown',
            'Định lý Fisher / Ray-Chaudhuri-Wilson bằng tính độc lập tuyến tính của đa thức',
            'Phương pháp ma trận liên thuộc (Incidence Matrix) và trị riêng trong đồ thị chính quy mạnh',
          ],
        },
        {
          title: 'TH 13: Phương pháp Xác suất trong Tổ hợp (Kỳ vọng tuyến tính, Xóa & Lovász Local Lemma)',
          levelLabel: 'Đội tuyển IMO',
          summary:
            'Chứng minh tồn tại cấu hình tốt bằng cách chọn ngẫu nhiên và tính kỳ vọng E[X] > 0 hoặc E[X] < 1.',
          keyPoints: [
            'Tính tuyến tính của kỳ vọng E[Σ X_i] = Σ E[X_i] (không cần các biến độc lập)',
            'Phương pháp chọn ngẫu nhiên thuần túy (cận dưới số Ramsey R(k,k) >= 2^{k/2})',
            'Phương pháp thay đổi / xóa bỏ (Alteration Method): chọn ngẫu nhiên rồi xóa phần tử vi phạm',
            'Nguyên lý trung bình: chọn tập hợp / hoán vị ngẫu nhiên để phân hoạch đồ thị lớn',
            'Giới thiệu Bổ đề Địa phương Lovász (LLL) cho hệ sự kiện phụ thuộc giới hạn',
          ],
        },
        {
          title: 'TH 14: Trò chơi Tổ hợp, Chiến lược Đối xứng, Sprague-Grundy & Lý thuyết Poset',
          levelLabel: 'Olympic Quốc tế',
          summary:
            'Phân tích trạng thái thắng-thua (N/P-position), định lý đánh cắp chiến lược và tập thứ tự bộ phận.',
          keyPoints: [
            'Trò chơi tổng bằng không hữu hạn: xác định tập trạng thái thắng (N) và thua (P) bằng quy nạp ngược',
            'Chiến lược đối xứng (Symmetry Strategy) và Chiến lược ăn cắp nước đi (Strategy Stealing)',
            'Trò chơi Nim, Giá trị Grundy (mex) và Định lý Sprague-Grundy cho tổng trò chơi',
            'Bất biến trò chơi, trò chơi Chomp, trò chơi trên bảng/đồ thị và trò chơi vô tận',
            'Lý thuyết Tập thứ tự bộ phận (Poset): Định lý Dilworth (Chain = Antichain lớn nhất) & Định lý Sperner',
          ],
        },
      ],
    },
  ],
};
