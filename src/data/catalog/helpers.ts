import type {
  NotebookAttachment,
  NotebookGroupId,
  NotebookTeachingGuide,
} from '../../types/app';

export function slugifyVi(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function buildTeachingGuideForTopic(params: {
  group: NotebookGroupId;
  title: string;
  levelLabel: string;
  courseName?: string;
  summary: string;
  keyPoints: string[];
  teachingGuide?: NotebookTeachingGuide;
}): NotebookTeachingGuide {
  if (params.teachingGuide) {
    return params.teachingGuide;
  }

  const primaryFocus = params.keyPoints[0] ?? params.title;
  const secondaryFocus = params.keyPoints[1] ?? params.summary;
  const tertiaryFocus = params.keyPoints[2] ?? 'Hệ thống hóa phương pháp giải tổng quát';

  if (params.group === 'chuyen_cap3' || params.group === 'chuyen_cap2') {
    const isC3 = params.group === 'chuyen_cap3';
    return {
      prerequisites: [
        isC3
          ? `Nắm vững nền tảng đại số, giải tích, số học hoặc hình học THPT trước khi tiếp cận ${params.title}.`
          : `Thuần thục kiến thức chuẩn THCS và tư duy suy luận quy nạp/phản chứng liên quan tới ${params.title}.`,
        `Biết phân tích giả thiết, chuẩn hóa điều kiện biên và nhận diện dấu hiệu áp dụng từ ${primaryFocus}.`,
      ],
      theoremsAndFormulas: [
        ...params.keyPoints,
        `Phân tích điều kiện dấu đẳng thức / trường hợp suy biến và phản ví dụ minh họa cho ${params.title}.`,
        `Liên kết chéo giữa ${primaryFocus} và các kỹ thuật bổ trợ (${tertiaryFocus}) trong đề thi ${params.levelLabel}.`,
      ],
      problemTypes: [
        `Dạng 1 (Nhận diện & Nền tảng): Bài tập rèn kỹ năng áp dụng trực tiếp ${primaryFocus} và kiểm tra điều kiện.`,
        `Dạng 2 (Biến đổi trung gian & Kết hợp): Bài toán ẩn dấu hiệu đòi hỏi biến đổi tương đương để đưa về ${secondaryFocus}.`,
        `Dạng 3 (Vận dụng cao ${isC3 ? 'VMO / TST / IMO' : 'HSG Tỉnh / Thi Chuyên vào 10'}): Kết hợp ${tertiaryFocus} với đánh giá cực trị, phản chứng hoặc quy nạp.`,
      ],
      pedagogicalNotes: [
        `Giảng dạy theo tiến trình: Ví dụ trực quan dễ hiểu → Phát biểu định lý chuẩn xác → Khai thác sai lầm phổ biến → Bài toán mở rộng.`,
        `Nhấn mạnh học sinh luôn kiểm tra điều kiện áp dụng (dương, đối xứng, nguyên tố cùng nhau, không thẳng hàng...) và chỉ ra trường hợp dấu bằng xảy ra.`,
      ],
    };
  }

  if (params.group === 'olympiad_uni') {
    return {
      prerequisites: [
        `Kiến thức toán học hoặc khoa học cơ bản năm 1–2 đại học cùng kỹ năng chứng minh hình thức / cài đặt thuật toán chuẩn xác.`,
        `Làm quen với ký hiệu chuẩn quốc tế và tư duy kết nối nhiều phân môn khi tiếp cận ${params.title}.`,
      ],
      theoremsAndFormulas: [
        ...params.keyPoints,
        `Tổng hợp bổ đề trung gian, chứng minh chặt chẽ từng bước hoặc phân tích độ phức tạp/sai số tối ưu cho ${params.title}.`,
      ],
      problemTypes: [
        `Dạng 1 (Khởi động & Bổ đề kỹ thuật): Nắm vững công cụ cốt lõi xoay quanh ${primaryFocus}.`,
        `Dạng 2 (Chuẩn đề thi ${params.levelLabel}): Bài toán tổng hợp kết hợp ${secondaryFocus} và ${tertiaryFocus}.`,
        `Dạng 3 (Phân loại cao / Quốc tế): Xây dựng hàm phụ, phản ví dụ tinh tế hoặc tối ưu hằng số thời gian/bất đẳng thức chặt.`,
      ],
      pedagogicalNotes: [
        `Hướng dẫn sinh viên cách đọc đề phát hiện từ khóa cấu trúc, phác thảo ý tưởng chứng minh trước khi trình bày chi tiết.`,
        `Rèn luyện kỷ luật kiểm tra trường hợp biên (n = 0, 1, ma trận suy biến, đa thức hằng, tràn số 64-bit).`,
      ],
    };
  }

  if (params.group === 'university') {
    const courseLabel = params.courseName || params.title;
    return {
      prerequisites: [
        `Các học phần đại cương và cơ sở ngành liên quan trực tiếp tới môn ${courseLabel}.`,
        `Khả năng đọc tài liệu chuyên ngành, mô hình hóa bài toán và thực hành công cụ chuẩn của lĩnh vực.`,
      ],
      theoremsAndFormulas: [
        ...params.keyPoints,
        `Hệ thống quy chuẩn, mô hình toán/kỹ thuật và tiêu chí đánh giá chuẩn đầu ra cho học phần ${courseLabel}.`,
      ],
      problemTypes: [
        `Dạng 1 (Câu hỏi lý thuyết & Bản chất): Trình bày định nghĩa, chứng minh/giải thích cơ chế hoạt động của ${primaryFocus}.`,
        `Dạng 2 (Bài tập tính toán & Phân tích tình huống): Vận dụng ${secondaryFocus} giải quyết bài toán cụ thể trên số liệu thực tế.`,
        `Dạng 3 (Đồ án / Case Study & Vấn đáp cuối kỳ): Tổng hợp ${tertiaryFocus} để thiết kế, phản biện hoặc tối ưu giải pháp.`,
      ],
      pedagogicalNotes: [
        `Gắn mỗi phần lý thuyết với một tình huống doanh nghiệp, ca lâm sàng hoặc bài toán kỹ thuật thực tế để người học hiểu bản chất.`,
        `Yêu cầu sinh viên tự tổng hợp bảng so sánh ưu/nhược điểm giữa các phương pháp và trình bày rõ giả định mô hình.`,
      ],
    };
  }

  if (params.group === 'masters') {
    const courseLabel = params.courseName || params.title;
    return {
      prerequisites: [
        `Nền tảng cử nhân cùng khối ngành hoặc các học phần bổ sung kiến thức trước khi nghiên cứu học phần sau đại học "${courseLabel}".`,
        `Kỹ năng đọc hiểu tài liệu học thuật quốc tế (Scopus/IEEE/Web of Science) và thiết lập khung phân tích xoay quanh ${primaryFocus}.`,
      ],
      theoremsAndFormulas: [
        ...params.keyPoints,
        `Tổng hợp khung lý thuyết cao học, điều kiện ranh giới giả định và các công trình Q1 tiêu biểu liên quan tới ${params.title}.`,
      ],
      problemTypes: [
        `Trục 1 (Phản biện Lý thuyết & Phương pháp): Đánh giá giả định mô hình, độ nhạy tham số và chứng minh tính hợp lệ của ${primaryFocus}.`,
        `Trục 2 (Thực nghiệm Định lượng / Mô phỏng / Case Sâu): Triển khai ${secondaryFocus} trên dữ liệu thực tế hoặc bộ kiểm chuẩn quốc tế.`,
        `Trục 3 (Seminar Q1 & Đề cương Luận văn Thạc sĩ): Mở rộng ${tertiaryFocus} thành câu hỏi nghiên cứu mới (Research Gap) và bảo vệ trước hội đồng.`,
      ],
      pedagogicalNotes: [
        `Tổ chức seminar thảo luận phản biện các bài báo đỉnh cao thay vì truyền thụ một chiều; rèn tư duy đặt câu hỏi khoa học độc lập.`,
        `Yêu cầu học viên cao học luôn đối chiếu kết quả thực nghiệm với giả thuyết ban đầu, kiểm tra độ vững (Robustness) và minh bạch giới hạn nghiên cứu.`,
      ],
    };
  }

  // grades (Lớp 1 - Lớp 12)
  return {
    prerequisites: [
      `Kiến thức bài học liền trước theo chương trình GDPT 2018 giúp học sinh sẵn sàng tiếp thu ${params.title}.`,
      `Ôn nhanh quy tắc tính toán, khái niệm cơ bản liên quan tới ${primaryFocus} trong 5 phút đầu giờ.`,
    ],
    theoremsAndFormulas: [
      ...params.keyPoints,
      `Tổng hợp bảng ghi nhớ nhanh công thức, quy tắc trình bày bài thi và dấu hiệu nhận biết từng dạng.`,
    ],
    problemTypes: [
      `Mức độ 1 (Nhận biết – Thông hiểu): Bài tập chuẩn sách giáo khoa giúp nắm chắc ${primaryFocus}.`,
      `Mức độ 2 (Vận dụng): Bài tập biến đổi nhiều bước và bài toán thực tế xoay quanh ${secondaryFocus}.`,
      `Mức độ 3 (Vận dụng cao / Phân hóa): Câu hỏi nâng cao, bài toán tham số hoặc liên hệ thực tiễn dựa trên ${tertiaryFocus}.`,
    ],
    pedagogicalNotes: [
      `Triển khai bài giảng theo chu trình: Gợi mở vấn đề thực tế → Hình thành kiến thức mới → Ví dụ mẫu chuẩn mực → Luyện tập phân tầng.`,
      `Nhắc học sinh tránh các lỗi mất điểm đáng tiếc (điều kiện xác định, đơn vị đo, kết luận nghiệm, dấu ngoặc và trình bày lập luận).`,
    ],
  };
}

export function buildDefaultAttachmentsForTopic(params: {
  topicId: string;
  sectionId: string;
  group: NotebookGroupId;
  title: string;
  summary: string;
  keyPoints: string[];
  teachingGuide?: NotebookTeachingGuide;
}): NotebookAttachment[] {
  const slug = slugifyVi(params.title).slice(0, 60);
  const expandedPoints = params.teachingGuide
    ? [
        ...params.keyPoints,
        ...params.teachingGuide.problemTypes.slice(0, 2),
        ...params.teachingGuide.pedagogicalNotes.slice(0, 1),
      ]
    : params.keyPoints;

  return [
    {
      id: `att-pdf-${params.topicId}`,
      topicId: params.topicId,
      sectionId: params.sectionId,
      group: params.group,
      title: `Giáo trình & Tài liệu PDF chi tiết: ${params.title}`,
      fileName: `${slug}.pdf`,
      fileType: 'pdf',
      extension: '.pdf',
      sizeBytes: 420000 + params.title.length * 1024 + expandedPoints.length * 4096,
      summary: params.summary,
      keyPoints: expandedPoints,
      teachingGuide: params.teachingGuide,
      createdAt: '2026-12-08T08:00:00.000Z',
      isBuiltIn: true,
    },
    {
      id: `att-doc-${params.topicId}`,
      topicId: params.topicId,
      sectionId: params.sectionId,
      group: params.group,
      title: `Giáo án giảng dạy & Hệ thống bài tập: ${params.title}`,
      fileName: `${slug}_Giao_an_Bai_tap.txt`,
      fileType: 'doc',
      extension: '.txt',
      sizeBytes: 38500 + expandedPoints.length * 1600,
      summary: `Giáo án bài giảng, phân dạng bài tập và lưu ý sư phạm cho chuyên đề "${params.title}".`,
      keyPoints: expandedPoints,
      teachingGuide: params.teachingGuide,
      createdAt: '2026-12-08T08:00:00.000Z',
      isBuiltIn: true,
    },
  ];
}

export function getTopicTeachingGuide(topic: {
  group: NotebookGroupId;
  title: string;
  levelLabel: string;
  courseName?: string;
  summary: string;
  keyPoints: string[];
  teachingGuide?: NotebookTeachingGuide;
}): NotebookTeachingGuide {
  return buildTeachingGuideForTopic({
    group: topic.group,
    title: topic.title,
    levelLabel: topic.levelLabel,
    courseName: topic.courseName,
    summary: topic.summary,
    keyPoints: topic.keyPoints,
    teachingGuide: topic.teachingGuide,
  });
}

export function getBuiltinAttachmentsForTopic(
  topic: {
    id: string;
    sectionId: string;
    group: NotebookGroupId;
    title: string;
    levelLabel: string;
    courseName?: string;
    summary: string;
    keyPoints: string[];
    teachingGuide?: NotebookTeachingGuide;
  },
  precomputedGuide?: NotebookTeachingGuide,
): NotebookAttachment[] {
  const guide = precomputedGuide ?? getTopicTeachingGuide(topic);
  return buildDefaultAttachmentsForTopic({
    topicId: topic.id,
    sectionId: topic.sectionId,
    group: topic.group,
    title: topic.title,
    summary: topic.summary,
    keyPoints: topic.keyPoints,
    teachingGuide: guide,
  });
}

