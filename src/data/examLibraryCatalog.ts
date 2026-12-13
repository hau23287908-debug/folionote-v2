import type { ExamLibraryFolderDef, ExamLibraryGroupId } from '../types/app';

export interface ExamLibraryGroupMeta {
  id: ExamLibraryGroupId;
  label: string;
  shortLabel: string;
  description: string;
}

export const EXAM_LIBRARY_GROUPS: ExamLibraryGroupMeta[] = [
  {
    id: 'grades',
    label: 'Phổ thông (Lớp 1 – 12 & Chuyển cấp)',
    shortLabel: 'Lớp 1–12 & Chuyển cấp',
    description:
      'Mỗi khối Lớp 1 đến Lớp 12 có riêng mục Quá trình, Giữa kỳ I–II, Cuối kỳ I–II cùng các mục Thi 5 lên 6, 9 lên 10, 12 lên Đại học & ĐGNL.',
  },
  {
    id: 'chuyen_cap2',
    label: 'Chuyên Cấp 2 (THCS & Thi vào 10 Chuyên)',
    shortLabel: 'Chuyên Cấp 2',
    description:
      'Tách riêng từng môn cho HSG Cấp Quận/Huyện, HSG Cấp Tỉnh/TP, Thi vào 10 Chuyên và các kỳ thi quốc tế THCS (IJSO, IMSO, AMC 8, SASMO).',
  },
  {
    id: 'chuyen_cap3',
    label: 'Chuyên Cấp 3 & Kỳ thi ngoài (VMO/IMO, DHBB, Hùng Vương, 30/4)',
    shortLabel: 'Chuyên Cấp 3 & Kỳ thi ngoài',
    description:
      'Tách riêng từng môn Chuyên Cấp 3, Chọn đội tuyển QG, VMO/VOI, IMO/IOI/IPhO/IChO/IBO, Trại hè Hùng Vương, Duyên hải & ĐBBB, 30/4, Olympic Chuyên & Không chuyên.',
  },
  {
    id: 'university',
    label: 'Đại học & Olympic Sinh viên (Chuyên & Không chuyên)',
    shortLabel: 'Đại học & Olympic SV',
    description:
      'Đề thi quá trình, giữa kỳ, kết thúc học phần theo khối ngành cùng riêng từng đấu trường Olympic SV Bảng A (Chuyên), Bảng B (Không chuyên), Putnam, IMC, OLP, ICPC, SPhO, Cơ học, Hóa học, CTF.',
  },
  {
    id: 'masters',
    label: 'Thạc sĩ & Chuyển tiếp Tiến sĩ (PhD Qualifying)',
    shortLabel: 'Thạc sĩ & Lên Tiến sĩ',
    description:
      'Đề thi đầu vào cao học, kiểm tra quá trình, giữa kỳ, cuối kỳ Thạc sĩ, đề cương luận văn và đề sát hạch/bài nghiên cứu chuyển tiếp lên Tiến sĩ.',
  },
  {
    id: 'custom',
    label: 'Thư mục tự tạo & Tài liệu tải lên riêng',
    shortLabel: 'Thư mục cá nhân',
    description:
      'Tất cả thư mục bạn tự tạo mới hoặc tải nguyên thư mục từ máy tính lên hệ thống để phân loại đề thi theo năm riêng.',
  },
];

export const EXAM_YEAR_OPTIONS: string[] = [
  '2026',
  '2025',
  '2024',
  '2023',
  '2022',
  '2021',
  '2020',
  '2019',
  '2018',
  'Trước 2018',
];

const DEFAULT_RECENT_YEARS = ['2026', '2025', '2024', '2023', '2022'];

const NINE_SPECIALIZED_SUBJECTS: Array<{ key: string; name: string }> = [
  { key: 'toan', name: 'Toán học' },
  { key: 'tin', name: 'Tin học' },
  { key: 'ly', name: 'Vật lí' },
  { key: 'hoa', name: 'Hóa học' },
  { key: 'sinh', name: 'Sinh học' },
  { key: 'van', name: 'Ngữ văn' },
  { key: 'anh', name: 'Tiếng Anh' },
  { key: 'su', name: 'Lịch sử' },
  { key: 'dia', name: 'Địa lí' },
];

const TEN_CAP3_SUBJECTS: Array<{ key: string; name: string }> = [
  ...NINE_SPECIALIZED_SUBJECTS,
  { key: 'phap', name: 'Tiếng Pháp & Ngoại ngữ chuyên' },
];

function buildGradesFolders(): ExamLibraryFolderDef[] {
  const result: ExamLibraryFolderDef[] = [];

  for (let grade = 1; grade <= 12; grade++) {
    const levelDesc = grade <= 5 ? 'Tiểu học' : grade <= 9 ? 'THCS' : 'THPT';
    const subGroup = `Lớp ${grade}`;
    const types = [
      {
        slug: 'qua-trinh',
        short: 'Kiểm tra quá trình (15 phút & Thường xuyên)',
        desc: `Đề kiểm tra 15 phút, kiểm tra miệng, phiếu đánh giá thường xuyên Lớp ${grade} (${levelDesc}) theo từng năm học.`,
      },
      {
        slug: 'giua-ky-1',
        short: 'Kiểm tra Giữa học kỳ I',
        desc: `Tuyển tập đề kiểm tra Giữa học kỳ I đầy đủ các môn Lớp ${grade} kèm ma trận và đáp án các năm.`,
      },
      {
        slug: 'cuoi-ky-1',
        short: 'Kiểm tra Cuối học kỳ I',
        desc: `Đề thi Cuối học kỳ I chính thức các Sở GD&ĐT, trường điểm và đề ôn tập Lớp ${grade} qua các năm.`,
      },
      {
        slug: 'giua-ky-2',
        short: 'Kiểm tra Giữa học kỳ II',
        desc: `Đề kiểm tra Giữa học kỳ II các môn học Lớp ${grade} (${levelDesc}) phân theo từng năm học.`,
      },
      {
        slug: 'cuoi-ky-2',
        short: 'Kiểm tra Cuối học kỳ II',
        desc: `Đề thi Cuối năm / Cuối học kỳ II tổng hợp kiến thức cả năm Lớp ${grade} lưu trữ theo từng năm.`,
      },
    ];

    for (const item of types) {
      result.push({
        id: `lib-lop-${grade}-${item.slug}`,
        group: 'grades',
        subGroup,
        folderPath: `Phổ thông / Lớp ${grade} / ${item.short}`,
        title: `Lớp ${grade} — ${item.short}`,
        description: item.desc,
        suggestedYears: DEFAULT_RECENT_YEARS,
      });
    }
  }

  // Thi chuyển cấp: 5 lên 6 và 9 lên 10
  const transferLower = [
    {
      id: 'lib-chuyen-cap-5-len-6-hoan-thanh',
      folderPath: 'Chuyển cấp / Lớp 5 lên 6 / Hoàn thành Tiểu học',
      title: 'Lớp 5 lên 6 — Đề kiểm tra Hoàn thành Tiểu học',
      description: 'Đề kiểm tra cuối cấp Tiểu học (Toán, Tiếng Việt, Tiếng Anh) phục vụ xét hoàn thành lớp 5 lên 6.',
    },
    {
      id: 'lib-chuyen-cap-5-len-6-clc',
      folderPath: 'Chuyển cấp / Lớp 5 lên 6 / Khảo sát Đầu vào Lớp 6 CLC',
      title: 'Lớp 5 lên 6 — Đề khảo sát Chất lượng vào Lớp 6 (Trường CLC / Chuyên)',
      description: 'Đề thi tuyển sinh vào lớp 6 trường chất lượng cao qua các năm (Hà Nội-Amsterdam, Cầu Giấy, Trần Đại Nghĩa...).',
    },
    {
      id: 'lib-chuyen-cap-9-len-10-toan',
      folderPath: 'Chuyển cấp / Lớp 9 lên 10 / Tuyển sinh Môn Toán',
      title: 'Lớp 9 lên 10 — Đề thi Tuyển sinh vào 10 Công lập (Môn Toán)',
      description: 'Đề thi chính thức vào lớp 10 môn Toán của các Sở GD&ĐT 63 tỉnh thành theo từng năm.',
    },
    {
      id: 'lib-chuyen-cap-9-len-10-van',
      folderPath: 'Chuyển cấp / Lớp 9 lên 10 / Tuyển sinh Môn Ngữ văn',
      title: 'Lớp 9 lên 10 — Đề thi Tuyển sinh vào 10 Công lập (Môn Ngữ văn)',
      description: 'Đề thi và hướng dẫn chấm chính thức vào lớp 10 môn Ngữ văn qua các năm.',
    },
    {
      id: 'lib-chuyen-cap-9-len-10-anh',
      folderPath: 'Chuyển cấp / Lớp 9 lên 10 / Tuyển sinh Môn Tiếng Anh',
      title: 'Lớp 9 lên 10 — Đề thi Tuyển sinh vào 10 Công lập (Môn Tiếng Anh)',
      description: 'Đề thi vào lớp 10 môn Tiếng Anh hệ công lập đại trà theo cấu trúc từng tỉnh và từng năm.',
    },
    {
      id: 'lib-chuyen-cap-9-len-10-to-hop',
      folderPath: 'Chuyển cấp / Lớp 9 lên 10 / Môn thứ 3 & Tổ hợp',
      title: 'Lớp 9 lên 10 — Đề thi Tổ hợp / Môn thi thứ 3–4 (KHTN, Sử, Địa, GDCD)',
      description: 'Đề thi môn thứ 3/tổ hợp trong kỳ thi chuyển cấp từ lớp 9 lên lớp 10 theo từng năm.',
    },
  ];
  for (const item of transferLower) {
    result.push({
      ...item,
      group: 'grades',
      subGroup: 'Thi Chuyển cấp (5 lên 6 & 9 lên 10)',
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  // Thi cuối cấp 12 lên Đại học (Tốt nghiệp THPT & ĐGNL từng môn / từng kỳ thi riêng)
  const thptSubjects = [
    'Toán học',
    'Ngữ văn',
    'Tiếng Anh',
    'Vật lí',
    'Hóa học',
    'Sinh học',
    'Lịch sử',
    'Địa lí',
    'GDKT & Pháp luật',
    'Tin học',
    'Công nghệ',
  ];
  for (const subj of thptSubjects) {
    result.push({
      id: `lib-12-len-dh-thpt-${subj.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}`,
      group: 'grades',
      subGroup: 'Thi Tốt nghiệp THPT & 12 lên Đại học',
      folderPath: `Tốt nghiệp THPT (12 lên ĐH) / Môn ${subj}`,
      title: `Lớp 12 lên Đại học — Đề thi Tốt nghiệp THPT & Minh họa (${subj})`,
      description: `Đề chính thức, đề minh họa Bộ GD&ĐT và đề thi thử các Sở môn ${subj} lưu trữ theo từng năm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  const uniEntranceExams = [
    {
      id: 'lib-dgnl-hsa',
      title: 'Đánh giá Năng lực ĐHQG Hà Nội (HSA)',
      path: 'Tốt nghiệp THPT (12 lên ĐH) / ĐGNL ĐHQG Hà Nội (HSA)',
      desc: 'Đề minh họa và đề ôn luyện 3 phần Tư duy định lượng, Định tính & Khoa học (HSA) qua các năm.',
    },
    {
      id: 'lib-dgnl-vact',
      title: 'Đánh giá Năng lực ĐHQG TP.HCM (V-ACT)',
      path: 'Tốt nghiệp THPT (12 lên ĐH) / ĐGNL ĐHQG TP.HCM (V-ACT)',
      desc: 'Đề thi Đánh giá Năng lực ĐHQG TP.HCM đợt 1, đợt 2 và đề mẫu qua các năm.',
    },
    {
      id: 'lib-dgtd-tsa',
      title: 'Đánh giá Tư duy ĐH Bách khoa Hà Nội (TSA)',
      path: 'Tốt nghiệp THPT (12 lên ĐH) / Đánh giá Tư duy Bách khoa (TSA)',
      desc: 'Đề thi Tư duy Toán học, Đọc hiểu và Khoa học/Giải quyết vấn đề (TSA) theo từng năm.',
    },
    {
      id: 'lib-vsat',
      title: 'Kỳ thi Đánh giá Đầu vào Đại học V-SAT',
      path: 'Tốt nghiệp THPT (12 lên ĐH) / Kỳ thi V-SAT',
      desc: 'Đề thi V-SAT các môn độc lập phục vụ xét tuyển vào các trường đại học qua các năm.',
    },
    {
      id: 'lib-dgnl-spt',
      title: 'Đánh giá Năng lực ĐH Sư phạm Hà Nội (SPT)',
      path: 'Tốt nghiệp THPT (12 lên ĐH) / ĐGNL ĐH Sư phạm (SPT)',
      desc: 'Đề thi riêng ĐH Sư phạm theo từng môn xét tuyển đại học qua các năm.',
    },
  ];
  for (const ex of uniEntranceExams) {
    result.push({
      id: ex.id,
      group: 'grades',
      subGroup: 'Thi Tốt nghiệp THPT & 12 lên Đại học',
      folderPath: ex.path,
      title: ex.title,
      description: ex.desc,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  return result;
}

function buildChuyenCap2Folders(): ExamLibraryFolderDef[] {
  const result: ExamLibraryFolderDef[] = [];

  for (const subj of NINE_SPECIALIZED_SUBJECTS) {
    result.push({
      id: `lib-c2-hsg-quan-${subj.key}`,
      group: 'chuyen_cap2',
      subGroup: 'HSG Cấp Trường & Quận/Huyện (9 môn riêng)',
      folderPath: `Chuyên Cấp 2 / HSG Quận-Huyện / Môn ${subj.name}`,
      title: `Chuyên Cấp 2 — HSG Quận/Huyện — Môn ${subj.name}`,
      description: `Đề thi học sinh giỏi cấp trường và cấp quận/huyện môn ${subj.name} THCS lưu trữ theo từng năm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  for (const subj of NINE_SPECIALIZED_SUBJECTS) {
    result.push({
      id: `lib-c2-hsg-tinh-${subj.key}`,
      group: 'chuyen_cap2',
      subGroup: 'HSG Cấp Tỉnh/Thành phố Lớp 8–9 (9 môn riêng)',
      folderPath: `Chuyên Cấp 2 / HSG Tỉnh-Thành phố / Môn ${subj.name}`,
      title: `Chuyên Cấp 2 — HSG Tỉnh/Thành phố (Lớp 8–9) — Môn ${subj.name}`,
      description: `Đề thi học sinh giỏi THCS cấp Tỉnh/Thành phố môn ${subj.name} qua các năm kèm hướng dẫn chấm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  for (const subj of NINE_SPECIALIZED_SUBJECTS) {
    result.push({
      id: `lib-c2-vao10-chuyen-${subj.key}`,
      group: 'chuyen_cap2',
      subGroup: 'Thi Tuyển sinh vào Lớp 10 Chuyên (9 môn riêng)',
      folderPath: `Chuyên Cấp 2 / Thi vào 10 Chuyên / Môn ${subj.name}`,
      title: `Thi vào Lớp 10 Chuyên — Môn ${subj.name}`,
      description: `Đề thi vào lớp 10 Trường THPT Chuyên (KHTN, Sư phạm, Amsterdam, PTNK, Lê Hồng Phong, chuyên Tỉnh) môn ${subj.name} các năm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  const c2External = [
    {
      id: 'lib-c2-ijso',
      path: 'Chuyên Cấp 2 / Kỳ thi Quốc tế / IJSO (Khoa học Trẻ Quốc tế)',
      title: 'IJSO — Olympic Khoa học Trẻ Quốc tế (Lý–Hóa–Sinh)',
      desc: 'Đề thi chọn đội tuyển IJSO Hà Nội/Việt Nam và đề thi quốc tế IJSO (MCQ, Lý thuyết, Thực hành) các năm.',
    },
    {
      id: 'lib-c2-imso',
      path: 'Chuyên Cấp 2 / Kỳ thi Quốc tế / IMSO (Toán & Khoa học)',
      title: 'IMSO — Olympic Toán & Khoa học Quốc tế',
      desc: 'Đề thi IMSO phần Short Answer, Essay và Exploration qua các năm.',
    },
    {
      id: 'lib-c2-amc8',
      path: 'Chuyên Cấp 2 / Kỳ thi Quốc tế / AMC 8',
      title: 'AMC 8 — Kỳ thi Toán học Hoa Kỳ THCS',
      desc: 'Bộ đề thi chính thức AMC 8 kèm lời giải chi tiết phân theo từng năm.',
    },
    {
      id: 'lib-c2-sasmo-ikmc',
      path: 'Chuyên Cấp 2 / Kỳ thi Quốc tế / SASMO, SMO & IKMC',
      title: 'SASMO / SMO / IKMC — Toán Quốc tế THCS',
      desc: 'Đề thi các kỳ thi Toán tư duy quốc tế dành cho học sinh THCS qua các năm.',
    },
    {
      id: 'lib-c2-tin-hoc-tre-b',
      path: 'Chuyên Cấp 2 / Kỳ thi Ngoài / Tin học Trẻ Toàn quốc Bảng B',
      title: 'Tin học Trẻ Toàn quốc — Bảng B (THCS)',
      desc: 'Đề thi vòng khu vực và vòng chung kết quốc gia Tin học Trẻ Bảng B (THCS) các năm.',
    },
  ];
  for (const item of c2External) {
    result.push({
      id: item.id,
      group: 'chuyen_cap2',
      subGroup: 'Kỳ thi Quốc tế & Kỳ thi ngoài THCS',
      folderPath: item.path,
      title: item.title,
      description: item.desc,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  return result;
}

function buildChuyenCap3Folders(): ExamLibraryFolderDef[] {
  const result: ExamLibraryFolderDef[] = [];

  // 1. HSG Tỉnh/TP Chuyên C3 - mỗi môn 1 mục riêng
  for (const subj of TEN_CAP3_SUBJECTS) {
    result.push({
      id: `lib-c3-hsg-tinh-${subj.key}`,
      group: 'chuyen_cap3',
      subGroup: 'Chuyên Cấp 3 — HSG Tỉnh/TP & Trường Chuyên (Từng môn)',
      folderPath: `Chuyên Cấp 3 / HSG Tỉnh-Thành phố / Môn ${subj.name}`,
      title: `Chuyên Cấp 3 — HSG Tỉnh/TP (Lớp 10, 11, 12) — Môn ${subj.name}`,
      description: `Đề thi HSG cấp Tỉnh/Thành phố và đề kiểm tra đội tuyển trường Chuyên môn ${subj.name} qua các năm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  // 2. Chọn Đội tuyển QG (Vòng 1 & Vòng 2) - mỗi môn 1 mục riêng
  for (const subj of TEN_CAP3_SUBJECTS) {
    result.push({
      id: `lib-c3-chon-dtqg-${subj.key}`,
      group: 'chuyen_cap3',
      subGroup: 'Chọn Đội tuyển HSG Quốc gia (Từng môn)',
      folderPath: `Chuyên Cấp 3 / Chọn Đội tuyển QG / Môn ${subj.name}`,
      title: `Chọn Đội tuyển HSG Quốc gia — Môn ${subj.name}`,
      description: `Đề thi chọn đội tuyển dự thi HSG Quốc gia các Tỉnh/TP và các khối Chuyên ĐHQG/ĐHSP môn ${subj.name} theo năm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  // 3. HSG Quốc gia (VMO / VOI / QG) - mỗi môn 1 mục riêng
  const qgSubjects: Array<{ key: string; name: string; code: string }> = [
    { key: 'toan', name: 'Toán học', code: 'VMO' },
    { key: 'tin', name: 'Tin học', code: 'VOI' },
    { key: 'ly', name: 'Vật lí', code: 'HSG QG Vật lí' },
    { key: 'hoa', name: 'Hóa học', code: 'HSG QG Hóa học' },
    { key: 'sinh', name: 'Sinh học', code: 'HSG QG Sinh học' },
    { key: 'van', name: 'Ngữ văn', code: 'HSG QG Ngữ văn' },
    { key: 'anh', name: 'Tiếng Anh', code: 'HSG QG Tiếng Anh' },
    { key: 'su', name: 'Lịch sử', code: 'HSG QG Lịch sử' },
    { key: 'dia', name: 'Địa lí', code: 'HSG QG Địa lí' },
  ];
  for (const subj of qgSubjects) {
    result.push({
      id: `lib-c3-qg-${subj.key}`,
      group: 'chuyen_cap3',
      subGroup: 'HSG Quốc gia (VMO / VOI — Từng môn)',
      folderPath: `Chuyên Cấp 3 / HSG Quốc gia / ${subj.code} — ${subj.name}`,
      title: `HSG Quốc gia — ${subj.code} (${subj.name})`,
      description: `Đề thi chính thức Ngày 1, Ngày 2 và đáp án Học sinh Giỏi Quốc gia môn ${subj.name} lưu trữ qua các năm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  // 4. Đội tuyển Quốc tế (TST & IMO, IOI, APIO, IPhO, APhO, IChO, IBO, IGeO, IOL) - mỗi kỳ thi 1 mục riêng
  const intlExams = [
    { id: 'tst-imo', title: 'Vietnam TST (Chọn Đội tuyển IMO — Toán)', path: 'Đội tuyển Quốc tế / Vietnam TST (IMO)' },
    { id: 'imo', title: 'IMO — Olympic Toán học Quốc tế', path: 'Đội tuyển Quốc tế / IMO (Toán Quốc tế)' },
    { id: 'tst-ioi', title: 'Vietnam TST Tin học (Chọn Đội tuyển IOI)', path: 'Đội tuyển Quốc tế / Vietnam TST (IOI)' },
    { id: 'ioi', title: 'IOI — Olympic Tin học Quốc tế', path: 'Đội tuyển Quốc tế / IOI (Tin học Quốc tế)' },
    { id: 'apio', title: 'APIO — Olympic Tin học Châu Á – Thái Bình Dương', path: 'Đội tuyển Quốc tế / APIO' },
    { id: 'ipho', title: 'IPhO & TST — Olympic Vật lí Quốc tế', path: 'Đội tuyển Quốc tế / IPhO (Vật lí Quốc tế)' },
    { id: 'apho', title: 'APhO — Olympic Vật lí Châu Á', path: 'Đội tuyển Quốc tế / APhO' },
    { id: 'icho', title: 'IChO & TST — Olympic Hóa học Quốc tế', path: 'Đội tuyển Quốc tế / IChO (Hóa học Quốc tế)' },
    { id: 'ibo', title: 'IBO & TST — Olympic Sinh học Quốc tế', path: 'Đội tuyển Quốc tế / IBO (Sinh học Quốc tế)' },
    { id: 'igeo', title: 'IGeO — Olympic Địa lí Quốc tế', path: 'Đội tuyển Quốc tế / IGeO (Địa lí Quốc tế)' },
    { id: 'iol', title: 'IOL — Olympic Ngôn ngữ học Quốc tế', path: 'Đội tuyển Quốc tế / IOL (Ngôn ngữ học Quốc tế)' },
  ];
  for (const ex of intlExams) {
    result.push({
      id: `lib-c3-intl-${ex.id}`,
      group: 'chuyen_cap3',
      subGroup: 'Đội tuyển Quốc tế (TST & Olympic Quốc tế)',
      folderPath: ex.path,
      title: ex.title,
      description: `Đề thi chính thức, Shortlist và đề chọn đội tuyển ${ex.title} qua các năm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  // 5. Trại hè Hùng Vương — mỗi môn 1 mục riêng
  for (const subj of NINE_SPECIALIZED_SUBJECTS) {
    result.push({
      id: `lib-c3-hung-vuong-${subj.key}`,
      group: 'chuyen_cap3',
      subGroup: 'Trại hè Hùng Vương (Mỗi môn 1 mục)',
      folderPath: `Kỳ thi ngoài Chuyên C3 / Trại hè Hùng Vương / Môn ${subj.name}`,
      title: `Trại hè Hùng Vương — Môn ${subj.name}`,
      description: `Đề thi chính thức & đề đề xuất Trại hè Hùng Vương (Lớp 10 & Lớp 11) môn ${subj.name} qua các năm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  // 6. Duyên hải và Đồng bằng Bắc Bộ (DHBB) — mỗi môn 1 mục riêng
  for (const subj of NINE_SPECIALIZED_SUBJECTS) {
    result.push({
      id: `lib-c3-dhbb-${subj.key}`,
      group: 'chuyen_cap3',
      subGroup: 'Duyên hải & Đồng bằng Bắc Bộ (Mỗi môn 1 mục)',
      folderPath: `Kỳ thi ngoài Chuyên C3 / Duyên hải & Đồng bằng Bắc Bộ / Môn ${subj.name}`,
      title: `Duyên hải & Đồng bằng Bắc Bộ — Môn ${subj.name}`,
      description: `Đề thi chính thức và đề đề xuất các trường chuyên Duyên hải & Đồng bằng Bắc Bộ (Khối 10 & 11) môn ${subj.name} các năm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  // 7. Olympic Truyền thống 30 tháng 4 — mỗi môn 1 mục riêng
  for (const subj of NINE_SPECIALIZED_SUBJECTS) {
    result.push({
      id: `lib-c3-30-4-${subj.key}`,
      group: 'chuyen_cap3',
      subGroup: 'Olympic 30 tháng 4 (Mỗi môn 1 mục)',
      folderPath: `Kỳ thi ngoài Chuyên C3 / Olympic 30 tháng 4 / Môn ${subj.name}`,
      title: `Olympic 30 tháng 4 — Môn ${subj.name}`,
      description: `Đề thi chính thức & đề đề nghị Kỳ thi Olympic Truyền thống 30/4 (Khối 10 & 11) môn ${subj.name} qua các năm.`,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  // 8. Olympic Chuyên, Không chuyên & Các kỳ thi ngoài khác (tách riêng rõ từng kỳ thi!)
  const otherCap3 = [
    {
      id: 'lib-c3-olympic-chuyen',
      path: 'Kỳ thi ngoài Chuyên C3 / Olympic Chuyên (Tách riêng hệ Chuyên)',
      title: 'Đề thi Olympic Chuyên (Hệ Chuyên — Tách riêng)',
      desc: 'Đề thi các kỳ thi Olympic khu vực & cấp tỉnh dành riêng cho hệ Chuyên qua các năm.',
    },
    {
      id: 'lib-c3-olympic-khong-chuyen',
      path: 'Kỳ thi ngoài Chuyên C3 / Olympic Không chuyên (Tách riêng hệ Không chuyên)',
      title: 'Đề thi Olympic Không chuyên (Hệ Không chuyên — Tách riêng)',
      desc: 'Đề thi các kỳ thi Olympic khu vực, Olympic 27/4, Olympic Tháng 3 dành riêng cho khối Không chuyên.',
    },
    {
      id: 'lib-c3-trai-he-phuong-nam',
      path: 'Kỳ thi ngoài Chuyên C3 / Trại hè Phương Nam',
      title: 'Trại hè Phương Nam (Các môn Chuyên)',
      desc: 'Đề thi chính thức & đề đề xuất Trại hè Phương Nam dành cho các trường THPT Chuyên khu vực phía Nam.',
    },
    {
      id: 'lib-c3-olympic-dbscl',
      path: 'Kỳ thi ngoài Chuyên C3 / Olympic Đồng bằng Sông Cửu Long',
      title: 'Olympic Truyền thống Đồng bằng Sông Cửu Long',
      desc: 'Đề thi HSG & Olympic các trường Chuyên vùng Đồng bằng Sông Cửu Long qua các năm.',
    },
    {
      id: 'lib-c3-homc',
      path: 'Kỳ thi ngoài Chuyên C3 / HOMC (Olympic Toán Hà Nội Mở rộng)',
      title: 'HOMC — Olympic Toán Hà Nội Mở rộng',
      desc: 'Đề thi HOMC (Junior & Senior) bằng tiếng Anh kèm lời giải qua các năm.',
    },
    {
      id: 'lib-c3-chuyen-khtn-sp-ptnk',
      path: 'Kỳ thi ngoài Chuyên C3 / Giao lưu Các trường Chuyên (KHTN, SP, PTNK, LHP)',
      title: 'Kỳ thi Giao lưu / Chọn HSG Các trường Chuyên Trọng điểm',
      desc: 'Đề thi giao lưu, kiểm tra định kỳ các trường Chuyên KHTN, Sư phạm, PTNK, Amsterdam, Lê Hồng Phong.',
    },
    {
      id: 'lib-c3-tht-c1-chuyen',
      path: 'Kỳ thi ngoài Chuyên C3 / Tin học Trẻ Toàn quốc — Bảng C1 (Chuyên)',
      title: 'Tin học Trẻ Toàn quốc — Bảng C1 (THPT Chuyên)',
      desc: 'Đề thi Tin học Trẻ Toàn quốc dành riêng cho khối THPT Chuyên theo từng năm.',
    },
    {
      id: 'lib-c3-tht-c2-khong-chuyen',
      path: 'Kỳ thi ngoài Chuyên C3 / Tin học Trẻ Toàn quốc — Bảng C2 (Không chuyên)',
      title: 'Tin học Trẻ Toàn quốc — Bảng C2 (THPT Không chuyên)',
      desc: 'Đề thi Tin học Trẻ Toàn quốc dành riêng cho khối THPT Không chuyên theo từng năm.',
    },
  ];
  for (const item of otherCap3) {
    result.push({
      id: item.id,
      group: 'chuyen_cap3',
      subGroup: 'Olympic Chuyên, Không chuyên & Kỳ thi ngoài khác',
      folderPath: item.path,
      title: item.title,
      description: item.desc,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  return result;
}

function buildUniversityFolders(): ExamLibraryFolderDef[] {
  const result: ExamLibraryFolderDef[] = [];

  const uniCourses = [
    {
      id: 'lib-uni-qua-trinh',
      path: 'Đại học / Học phần / Kiểm tra Quá trình & Giữa kỳ',
      title: 'Đại học — Đề kiểm tra Quá trình & Giữa kỳ (Toán CC, Giải tích, ĐSTT, XSTK)',
      desc: 'Đề kiểm tra quá trình, bài tập lớn và đề thi giữa kỳ các môn đại cương & cơ sở ngành qua các năm.',
    },
    {
      id: 'lib-uni-ket-thuc-khtn',
      path: 'Đại học / Học phần / Kết thúc Học phần Toán & KHTN',
      title: 'Đại học — Đề thi Kết thúc Học phần (Khối Toán & Khoa học Tự nhiên)',
      desc: 'Đề thi cuối kỳ các môn Giải tích, Đại số, Vật lí đại cương, Hóa học, Sinh học qua các năm.',
    },
    {
      id: 'lib-uni-ket-thuc-cntt',
      path: 'Đại học / Học phần / Kết thúc Học phần CNTT & AI',
      title: 'Đại học — Đề thi Kết thúc Học phần (Khối CNTT, Trí tuệ Nhân tạo & KTPM)',
      desc: 'Đề thi cuối kỳ CTDL&GT, Hệ điều hành, Mạng máy tính, CSDL, Machine Learning các năm.',
    },
    {
      id: 'lib-uni-ket-thuc-ky-thuat',
      path: 'Đại học / Học phần / Kết thúc Học phần Kỹ thuật & Công nghệ',
      title: 'Đại học — Đề thi Kết thúc Học phần (Cơ khí, Điện-Điện tử, Xây dựng)',
      desc: 'Đề thi cuối kỳ Cơ lý thuyết, Sức bền vật liệu, Mạch điện, Điều khiển tự động, Kết cấu qua các năm.',
    },
    {
      id: 'lib-uni-ket-thuc-kinh-te',
      path: 'Đại học / Học phần / Kết thúc Học phần Kinh tế, Tài chính & Luật',
      title: 'Đại học — Đề thi Kết thúc Học phần (Kinh tế, Tài chính, Kế toán & Luật)',
      desc: 'Đề thi Kinh tế vi/vĩ mô, Kinh tế lượng, Tài chính doanh nghiệp, Kế toán, Luật dân sự/thương mại.',
    },
    {
      id: 'lib-uni-ket-thuc-y-duoc',
      path: 'Đại học / Học phần / Kết thúc Học phần Y Dược & Nông Lâm',
      title: 'Đại học — Đề thi Kết thúc Học phần (Y khoa, Dược học, Nha khoa & Nông Lâm)',
      desc: 'Đề thi Giải phẫu, Sinh lý, Hóa sinh, Dược lý, Bệnh học và Y học lâm sàng qua các năm.',
    },
    {
      id: 'lib-uni-ket-thuc-xhnv',
      path: 'Đại học / Học phần / Kết thúc Học phần Sư phạm, XHNV & Ngoại ngữ',
      title: 'Đại học — Đề thi Kết thúc Học phần (Sư phạm, Xã hội Nhân văn & Ngôn ngữ)',
      desc: 'Đề thi Tâm lý học, Giáo dục học, Ngôn ngữ học, Biên-Phiên dịch, Truyền thông qua các năm.',
    },
  ];
  for (const item of uniCourses) {
    result.push({
      id: item.id,
      group: 'university',
      subGroup: 'Đề thi Quá trình, Giữa kỳ & Kết thúc Học phần',
      folderPath: item.path,
      title: item.title,
      description: item.desc,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  const uniOlympiads = [
    {
      id: 'lib-uni-oly-toan-a',
      path: 'Đại học / Olympic SV / Olympic Toán SV Toàn quốc — Bảng A (Chuyên)',
      title: 'Olympic Toán Sinh viên Toàn quốc — Bảng A (Hệ Chuyên)',
      desc: 'Đề thi Đại số & Giải tích Olympic Toán Sinh viên Toàn quốc Bảng A qua các năm.',
    },
    {
      id: 'lib-uni-oly-toan-b',
      path: 'Đại học / Olympic SV / Olympic Toán SV Toàn quốc — Bảng B (Không chuyên)',
      title: 'Olympic Toán Sinh viên Toàn quốc — Bảng B (Hệ Không chuyên)',
      desc: 'Đề thi Đại số & Giải tích Olympic Toán Sinh viên Toàn quốc Bảng B qua các năm.',
    },
    {
      id: 'lib-uni-imc',
      path: 'Đại học / Olympic SV / IMC (Olympic Toán SV Quốc tế)',
      title: 'IMC — International Mathematics Competition for University Students',
      desc: 'Đề thi chính thức Ngày 1, Ngày 2 kỳ thi Toán Sinh viên Quốc tế IMC qua các năm.',
    },
    {
      id: 'lib-uni-putnam',
      path: 'Đại học / Olympic SV / Putnam Mathematical Competition',
      title: 'Kỳ thi Toán Sinh viên Bắc Mỹ — William Lowell Putnam',
      desc: 'Đề thi A1–A6 và B1–B6 kỳ thi Putnam kèm lời giải chính thức qua các năm.',
    },
    {
      id: 'lib-uni-olp-sieu-cup',
      path: 'Đại học / Olympic SV / OLP Tin học SV — Khối Siêu cúp',
      title: 'Olympic Tin học Sinh viên Việt Nam (OLP) — Khối Siêu cúp',
      desc: 'Đề thi OLP Tin học Khối Siêu cúp (thuật toán đỉnh cao) các năm.',
    },
    {
      id: 'lib-uni-olp-chuyen',
      path: 'Đại học / Olympic SV / OLP Tin học SV — Khối Chuyên Tin',
      title: 'Olympic Tin học Sinh viên Việt Nam (OLP) — Khối Chuyên Tin',
      desc: 'Đề thi OLP Tin học Khối Chuyên Tin qua các năm.',
    },
    {
      id: 'lib-uni-olp-khong-chuyen',
      path: 'Đại học / Olympic SV / OLP Tin học SV — Khối Không chuyên Tin',
      title: 'Olympic Tin học Sinh viên Việt Nam (OLP) — Khối Không chuyên Tin',
      desc: 'Đề thi OLP Tin học dành riêng cho Khối Không chuyên Tin qua các năm.',
    },
    {
      id: 'lib-uni-olp-cd-pmnm',
      path: 'Đại học / Olympic SV / OLP Tin học SV — Khối Cao đẳng & PMNM',
      title: 'Olympic Tin học Sinh viên Việt Nam (OLP) — Khối Cao đẳng & Phần mềm Nguồn mở',
      desc: 'Đề thi OLP Khối Cao đẳng và Phần mềm Nguồn mở qua các năm.',
    },
    {
      id: 'lib-uni-icpc',
      path: 'Đại học / Olympic SV / ICPC (Regional, National & World Finals)',
      title: 'ICPC — Kỳ thi Lập trình Sinh viên Quốc tế (ICPC / ICBC)',
      desc: 'Đề thi ICPC Vietnam National, Asia Regional và World Finals qua các năm.',
    },
    {
      id: 'lib-uni-spho',
      path: 'Đại học / Olympic SV / Olympic Vật lí Sinh viên Toàn quốc (SPhO)',
      title: 'Olympic Vật lí Sinh viên Toàn quốc (SPhO)',
      desc: 'Đề thi Trắc nghiệm, Bài tập và Thực nghiệm Olympic Vật lí Sinh viên Toàn quốc qua các năm.',
    },
    {
      id: 'lib-uni-co-hoc',
      path: 'Đại học / Olympic SV / Olympic Cơ học Sinh viên Toàn quốc',
      title: 'Olympic Cơ học Sinh viên Toàn quốc (8 phân môn)',
      desc: 'Đề thi Cơ học kỹ thuật, Sức bền vật liệu, Cơ học kết cấu, Thủy lực, Cơ học đất, Chi tiết máy, Nguyên lý máy, Ứng dụng Tin học.',
    },
    {
      id: 'lib-uni-hoa-a',
      path: 'Đại học / Olympic SV / Olympic Hóa học SV — Bảng A (Chuyên)',
      title: 'Olympic Hóa học Sinh viên Toàn quốc — Bảng A (Chuyên)',
      desc: 'Đề thi Lý thuyết & Thực nghiệm Olympic Hóa học Sinh viên Bảng A qua các năm.',
    },
    {
      id: 'lib-uni-hoa-bc',
      path: 'Đại học / Olympic SV / Olympic Hóa học SV — Bảng B & C (Không chuyên)',
      title: 'Olympic Hóa học Sinh viên Toàn quốc — Bảng B & C (Không chuyên)',
      desc: 'Đề thi Olympic Hóa học Sinh viên Bảng B và Bảng C (Không chuyên) qua các năm.',
    },
    {
      id: 'lib-uni-ctf',
      path: 'Đại học / Olympic SV / SV An toàn Thông tin & CTF',
      title: 'Sinh viên với An toàn Thông tin & CTF (ASEAN / Quốc gia)',
      desc: 'Đề thi & Writeup Web, Pwnable, Reverse, Crypto, Forensics vòng sơ khảo và chung kết qua các năm.',
    },
    {
      id: 'lib-uni-ai-robocon',
      path: 'Đại học / Olympic SV / AI Hackathon, Kaggle, Robocon & MCM-ICM',
      title: 'Cuộc thi AI / Kaggle / Robocon & Mô hình hóa Toán học MCM-ICM',
      desc: 'Đề bài và giải pháp cuộc thi AI, Data Science, Robocon và MCM/ICM qua các năm.',
    },
    {
      id: 'lib-uni-anh-chuyen',
      path: 'Đại học / Olympic SV / Olympic Tiếng Anh Chuyên Sinh viên',
      title: 'Olympic Tiếng Anh Chuyên Sinh viên Toàn quốc',
      desc: 'Đề thi Olympic Tiếng Anh khối Chuyên Ngữ đại học qua các năm.',
    },
    {
      id: 'lib-uni-anh-khong-chuyen',
      path: 'Đại học / Olympic SV / Olympic Tiếng Anh Không chuyên Sinh viên',
      title: 'Olympic Tiếng Anh Không chuyên Sinh viên Toàn quốc',
      desc: 'Đề thi Olympic Tiếng Anh khối Không chuyên đại học qua các năm.',
    },
  ];
  for (const item of uniOlympiads) {
    result.push({
      id: item.id,
      group: 'university',
      subGroup: 'Olympic Sinh viên Chuyên & Không chuyên (Mỗi kỳ thi 1 mục)',
      folderPath: item.path,
      title: item.title,
      description: item.desc,
      suggestedYears: DEFAULT_RECENT_YEARS,
    });
  }

  return result;
}

function buildMastersFolders(): ExamLibraryFolderDef[] {
  return [
    {
      id: 'lib-ths-dau-vao',
      group: 'masters',
      subGroup: 'Tuyển sinh & Học phần Thạc sĩ (Quá trình, Giữa kỳ, Cuối kỳ)',
      folderPath: 'Thạc sĩ / Đề thi Đầu vào Cao học',
      title: 'Thạc sĩ — Đề thi Đầu vào Sau đại học (Cơ sở, Chuyên ngành & Ngoại ngữ)',
      description: 'Đề thi tuyển sinh Cao học các trường đại học môn Toán cao cấp, Cơ sở ngành và Ngoại ngữ B1/B2 qua các năm.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
    {
      id: 'lib-ths-qua-trinh-giua-ky',
      group: 'masters',
      subGroup: 'Tuyển sinh & Học phần Thạc sĩ (Quá trình, Giữa kỳ, Cuối kỳ)',
      folderPath: 'Thạc sĩ / Kiểm tra Quá trình & Giữa kỳ',
      title: 'Thạc sĩ — Đề kiểm tra Quá trình & Tiểu luận Giữa kỳ Cao học',
      description: 'Bài kiểm tra quá trình, seminar phản biện và bài thi giữa kỳ các học phần Thạc sĩ qua các năm.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
    {
      id: 'lib-ths-cuoi-ky-khtn-cntt',
      group: 'masters',
      subGroup: 'Tuyển sinh & Học phần Thạc sĩ (Quá trình, Giữa kỳ, Cuối kỳ)',
      folderPath: 'Thạc sĩ / Cuối kỳ / Khối Toán, KHTN & CNTT-AI',
      title: 'Thạc sĩ — Đề thi Cuối kỳ Cao học (Khối Toán, KHTN & CNTT / AI)',
      description: 'Đề thi kết thúc học phần cao học Giải tích hàm, Xác suất nâng cao, Học sâu, Hệ phân tán, Bảo mật qua các năm.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
    {
      id: 'lib-ths-cuoi-ky-ky-thuat',
      group: 'masters',
      subGroup: 'Tuyển sinh & Học phần Thạc sĩ (Quá trình, Giữa kỳ, Cuối kỳ)',
      folderPath: 'Thạc sĩ / Cuối kỳ / Khối Kỹ thuật & Công nghệ',
      title: 'Thạc sĩ — Đề thi Cuối kỳ Cao học (Khối Kỹ thuật & Công nghệ)',
      description: 'Đề thi cuối kỳ cao học Cơ khí, Điều khiển tự động, Vi mạch bán dẫn, Năng lượng và Xây dựng qua các năm.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
    {
      id: 'lib-ths-cuoi-ky-kinh-te-luat',
      group: 'masters',
      subGroup: 'Tuyển sinh & Học phần Thạc sĩ (Quá trình, Giữa kỳ, Cuối kỳ)',
      folderPath: 'Thạc sĩ / Cuối kỳ / Khối Kinh tế, MBA, Tài chính & Luật',
      title: 'Thạc sĩ — Đề thi Cuối kỳ Cao học (Kinh tế, MBA, Tài chính & Luật)',
      description: 'Đề thi cuối kỳ Kinh tế lượng nâng cao, Quản trị chiến lược MBA, Tài chính định lượng, Luật kinh tế qua các năm.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
    {
      id: 'lib-ths-cuoi-ky-y-duoc-sinh',
      group: 'masters',
      subGroup: 'Tuyển sinh & Học phần Thạc sĩ (Quá trình, Giữa kỳ, Cuối kỳ)',
      folderPath: 'Thạc sĩ / Cuối kỳ / Khối Y Dược, Sinh học & Môi trường',
      title: 'Thạc sĩ — Đề thi Cuối kỳ Cao học (Y Dược, Sinh học & Môi trường)',
      description: 'Đề thi cao học Y học lâm sàng, Dược lý học, Công nghệ sinh học, Dịch tễ học và Môi trường qua các năm.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
    {
      id: 'lib-ths-luan-van',
      group: 'masters',
      subGroup: 'Tuyển sinh & Học phần Thạc sĩ (Quá trình, Giữa kỳ, Cuối kỳ)',
      folderPath: 'Thạc sĩ / Tổng hợp Tốt nghiệp & Đề cương Luận văn',
      title: 'Thạc sĩ — Đề thi Tổng hợp Tốt nghiệp & Đề cương Luận văn Thạc sĩ',
      description: 'Đề thi tổng hợp kiến thức tốt nghiệp, mẫu đề cương và câu hỏi phản biện hội đồng Luận văn Thạc sĩ.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
    {
      id: 'lib-phd-qualifying',
      group: 'masters',
      subGroup: 'Nghiên cứu sinh & Thi lên Tiến sĩ (PhD Qualifying)',
      folderPath: 'Lên Tiến sĩ / Sát hạch Nghiên cứu sinh (PhD Qualifying Exam)',
      title: 'Lên Tiến sĩ — Đề thi Sát hạch Nghiên cứu sinh (PhD Qualifying Exam)',
      description: 'Đề thi kiểm tra trình độ chuyên môn sâu và năng lực nghiên cứu chuyển tiếp từ Thạc sĩ lên Tiến sĩ qua các năm.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
    {
      id: 'lib-phd-research-proposal',
      group: 'masters',
      subGroup: 'Nghiên cứu sinh & Thi lên Tiến sĩ (PhD Qualifying)',
      folderPath: 'Lên Tiến sĩ / Đề cương & Bài báo Nghiên cứu Khoa học',
      title: 'Lên Tiến sĩ — Bài Nghiên cứu Khoa học & Đề cương Dự tuyển NCS (Q1/Scopus)',
      description: 'Tuyển tập bài nghiên cứu khoa học mẫu, đề xuất nghiên cứu (Research Proposal) xét tuyển Nghiên cứu sinh Tiến sĩ.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
    {
      id: 'lib-phd-chuyen-de',
      group: 'masters',
      subGroup: 'Nghiên cứu sinh & Thi lên Tiến sĩ (PhD Qualifying)',
      folderPath: 'Lên Tiến sĩ / Chuyên đề Tiến sĩ & Tổng quan Tài liệu',
      title: 'Lên Tiến sĩ — Đánh giá Chuyên đề Tiến sĩ & Tổng quan Tài liệu',
      description: 'Tài liệu bảo vệ 3 chuyên đề Tiến sĩ, báo cáo tổng quan nghiên cứu (Literature Review) và đánh giá hội đồng.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
    {
      id: 'lib-phd-luan-an',
      group: 'masters',
      subGroup: 'Nghiên cứu sinh & Thi lên Tiến sĩ (PhD Qualifying)',
      folderPath: 'Lên Tiến sĩ / Bảo vệ Luận án Tiến sĩ',
      title: 'Lên Tiến sĩ — Hồ sơ, Câu hỏi Phản biện & Tiểu luận Bảo vệ Luận án Tiến sĩ',
      description: 'Bộ câu hỏi hội đồng bảo vệ cấp cơ sở / cấp trường và tóm tắt Luận án Tiến sĩ lưu trữ theo năm.',
      suggestedYears: DEFAULT_RECENT_YEARS,
    },
  ];
}

export const EXAM_LIBRARY_FOLDERS: ExamLibraryFolderDef[] = [
  ...buildGradesFolders(),
  ...buildChuyenCap2Folders(),
  ...buildChuyenCap3Folders(),
  ...buildUniversityFolders(),
  ...buildMastersFolders(),
];

export const EXAM_LIBRARY_FOLDER_BY_PATH = new Map<string, ExamLibraryFolderDef>(
  EXAM_LIBRARY_FOLDERS.map((f) => [f.folderPath, f]),
);
