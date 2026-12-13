import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFolderTreeCounts,
  buildUnifiedLibraryFolders,
  classifyDocumentCategory,
  extractAvailableExamYears,
  extractFolderPath,
  filterDocuments,
  filterUnifiedLibraryFolders,
  formatFileSize,
  gradeExamSubmission,
  isSupportedDocumentFile,
  parseExamQuestionsFromText,
} from './examAndLibraryLogic';
import { EXAM_LIBRARY_FOLDERS } from '../data/examLibraryCatalog';
import type { CustomLibraryFolder, Exam, LibraryDocument } from '../types/app';

test('classifyDocumentCategory and isSupportedDocumentFile handle PDF and Word files', () => {
  assert.equal(isSupportedDocumentFile('De_cuong.pdf'), true);
  assert.equal(isSupportedDocumentFile('Bai_tap.docx'), true);
  assert.equal(isSupportedDocumentFile('Note.txt'), true);
  assert.equal(isSupportedDocumentFile('video.mp4'), false);

  assert.equal(classifyDocumentCategory('De_cuong.pdf'), 'pdf');
  assert.equal(classifyDocumentCategory('Bai_tap.docx'), 'doc');
  assert.equal(classifyDocumentCategory('Slide.pptx'), 'other');
});

test('extractFolderPath and buildFolderTreeCounts organize nested directories cleanly', () => {
  assert.equal(extractFolderPath('Toan_cao_cap/Chuong_1/De_1.pdf'), 'Toan_cao_cap/Chuong_1');
  assert.equal(extractFolderPath('De_1.pdf'), 'Thư mục chung');

  const docs: LibraryDocument[] = [
    {
      id: '1',
      fileName: 'De_1.pdf',
      folderPath: 'Giai_tich/De_thi',
      relativePath: 'Giai_tich/De_thi/De_1.pdf',
      category: 'pdf',
      extension: '.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 2048,
      uploadedAt: '2026-12-08T00:00:00Z',
      examYear: '2025',
    },
    {
      id: '2',
      fileName: 'Tom_tat.docx',
      folderPath: 'Giai_tich/De_thi',
      relativePath: 'Giai_tich/De_thi/Tom_tat.docx',
      category: 'doc',
      extension: '.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      sizeBytes: 4096,
      uploadedAt: '2026-12-08T00:00:00Z',
      examYear: '2024',
    },
    {
      id: '3',
      fileName: 'Slide.pptx',
      folderPath: 'Vat_ly',
      relativePath: 'Vat_ly/Slide.pptx',
      category: 'other',
      extension: '.pptx',
      mimeType: 'application/octet-stream',
      sizeBytes: 102400,
      uploadedAt: '2026-12-08T00:00:00Z',
    },
  ];

  const tree = buildFolderTreeCounts(docs);
  assert.deepEqual(tree, [
    { folderPath: 'Giai_tich/De_thi', count: 2 },
    { folderPath: 'Vat_ly', count: 1 },
  ]);

  assert.equal(
    filterDocuments(docs, { query: 'tom_tat', folderPath: 'ALL', category: 'all' }).length,
    1,
  );
  assert.equal(
    filterDocuments(docs, { query: '', folderPath: 'Giai_tich/De_thi', category: 'pdf' }).length,
    1,
  );
  assert.equal(
    filterDocuments(docs, { query: '', folderPath: 'ALL', category: 'all', examYear: '2025' }).length,
    1,
  );
  assert.equal(
    filterDocuments(docs, { query: '', folderPath: 'ALL', category: 'all', examYear: 'UNSPECIFIED' }).length,
    1,
  );
  assert.equal(formatFileSize(2048), '2 KB');
});

test('EXAM_LIBRARY_FOLDERS includes separate dedicated folders for Grades 1-12, Transfer, Chuyen C2-C3, External Contests, University, and Masters/PhD', () => {
  const uniquePaths = new Set(EXAM_LIBRARY_FOLDERS.map((f) => f.folderPath));
  assert.equal(uniquePaths.size, EXAM_LIBRARY_FOLDERS.length, 'Every folderPath must be unique');
  assert.ok(EXAM_LIBRARY_FOLDERS.length >= 200);

  // Every grade 1..12 has separate sub-folders for qua trinh, giua ky, cuoi ky
  for (let g = 1; g <= 12; g++) {
    const gradeFolders = EXAM_LIBRARY_FOLDERS.filter(
      (f) => f.group === 'grades' && f.subGroup === `Lớp ${g}`,
    );
    assert.equal(gradeFolders.length, 5, `Grade ${g} must have 5 dedicated exam folders`);
  }

  // Transfer exams 9->10 and 12->Uni
  assert.ok(EXAM_LIBRARY_FOLDERS.some((f) => f.title.includes('9 lên 10') && f.title.includes('Toán')));
  assert.ok(EXAM_LIBRARY_FOLDERS.some((f) => f.title.includes('12 lên Đại học') && f.title.includes('Toán')));

  // Chuyen Cap 3: external contests separated per subject + Olympic Chuyen vs Khong chuyen separated
  const dhbbFolders = EXAM_LIBRARY_FOLDERS.filter((f) => f.title.includes('Duyên hải & Đồng bằng Bắc Bộ'));
  const hvFolders = EXAM_LIBRARY_FOLDERS.filter((f) => f.title.includes('Trại hè Hùng Vương'));
  const baMuoiThangTuFolders = EXAM_LIBRARY_FOLDERS.filter((f) => f.title.includes('Olympic 30 tháng 4'));
  assert.equal(dhbbFolders.length, 9);
  assert.equal(hvFolders.length, 9);
  assert.equal(baMuoiThangTuFolders.length, 9);

  assert.ok(EXAM_LIBRARY_FOLDERS.some((f) => f.id === 'lib-c3-olympic-chuyen'));
  assert.ok(EXAM_LIBRARY_FOLDERS.some((f) => f.id === 'lib-c3-olympic-khong-chuyen'));

  // University & Olympiads + Masters & PhD qualifying
  assert.ok(EXAM_LIBRARY_FOLDERS.some((f) => f.group === 'university' && f.title.includes('Quá trình & Giữa kỳ')));
  assert.ok(EXAM_LIBRARY_FOLDERS.some((f) => f.group === 'university' && f.title.includes('Bảng A')));
  assert.ok(EXAM_LIBRARY_FOLDERS.some((f) => f.group === 'university' && f.title.includes('Bảng B')));
  assert.ok(EXAM_LIBRARY_FOLDERS.some((f) => f.group === 'masters' && f.title.includes('Giữa kỳ')));
  assert.ok(EXAM_LIBRARY_FOLDERS.some((f) => f.group === 'masters' && f.title.includes('Cuối kỳ')));
  assert.ok(EXAM_LIBRARY_FOLDERS.some((f) => f.group === 'masters' && f.title.includes('Tiến sĩ')));
});

test('buildUnifiedLibraryFolders and filterUnifiedLibraryFolders combine built-in, custom, and doc folders with diacritic-insensitive search', () => {
  const customFolders: CustomLibraryFolder[] = [
    {
      id: 'cf-1',
      folderPath: 'Đề thi thử Chuyên Sư phạm riêng',
      group: 'custom',
      createdAt: '2026-12-09T00:00:00Z',
    },
  ];
  const docs: LibraryDocument[] = [
    {
      id: 'doc-1',
      fileName: 'DHBB_Toan_2024.pdf',
      folderPath: 'Kỳ thi ngoài Chuyên C3 / Duyên hải & Đồng bằng Bắc Bộ / Môn Toán học',
      relativePath: 'Kỳ thi ngoài Chuyên C3 / Duyên hải & Đồng bằng Bắc Bộ / Môn Toán học/DHBB_Toan_2024.pdf',
      category: 'pdf',
      extension: '.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1024,
      uploadedAt: '2026-12-09T00:00:00Z',
      examYear: '2024',
    },
  ];

  const unified = buildUnifiedLibraryFolders(docs, customFolders, {
    'Đề thi thử Chuyên Sư phạm riêng': [{ examId: 'ex-1', examYear: '2025' }],
  });

  const dhbbMatch = filterUnifiedLibraryFolders(unified, {
    group: 'ALL',
    query: 'duyen hai toan',
  });
  assert.ok(dhbbMatch.some((f) => f.id === 'lib-c3-dhbb-toan' && f.docCount === 1));

  const customMatch = filterUnifiedLibraryFolders(unified, {
    group: 'custom',
    query: 'su pham',
  });
  assert.equal(customMatch.length, 1);
  assert.equal(customMatch[0].linkedExamCount, 1);

  const years = extractAvailableExamYears(
    docs,
    [{ examId: 'ex-1', examYear: '2027' }],
    ['Trước 2018', '2026', '2025'],
  );
  assert.equal(years[0], '2027');
  assert.equal(years[years.length - 1], 'Trước 2018');
  assert.ok(years.includes('2024'));
});

test('parseExamQuestionsFromText parses Vietnamese question blocks and answer keys', () => {
  const input = `
Câu 1: Thuật toán Raft chia bài toán đồng thuận thành mấy phần chính?
A. 2 phần
B. 3 phần
C. 4 phần
D. 5 phần
Đáp án: B
Giải thích: Bao gồm bầu chọn Leader, sao chép Log và đảm bảo an toàn.

Câu 2: Quorum tối thiểu trong cụm 5 máy chủ là bao nhiêu?
A. 2
*B. 3
C. 4
  `;

  const parsed = parseExamQuestionsFromText(input);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].options.length, 4);
  assert.equal(parsed[0].correctOptionId, 'opt-2');
  assert.equal(parsed[0].explanation, 'Bao gồm bầu chọn Leader, sao chép Log và đảm bảo an toàn.');
  assert.equal(parsed[1].correctOptionId, 'opt-2');
});

test('gradeExamSubmission computes accurate score and breakdown', () => {
  const exam: Exam = {
    id: 'ex-1',
    title: 'Đề mẫu',
    subject: 'Tin học',
    description: '',
    authorName: 'Minh',
    durationMinutes: 10,
    createdAt: '2026-12-08T00:00:00Z',
    questions: [
      {
        id: 'q1',
        prompt: '1+1=?',
        options: [
          { id: 'o1', label: 'A', text: '1' },
          { id: 'o2', label: 'B', text: '2' },
        ],
        correctOptionId: 'o2',
      },
      {
        id: 'q2',
        prompt: '2+2=?',
        options: [
          { id: 'o1', label: 'A', text: '4' },
          { id: 'o2', label: 'B', text: '5' },
        ],
        correctOptionId: 'o1',
      },
    ],
    attempts: [],
  };

  const result = gradeExamSubmission(exam, { q1: 'o2', q2: 'o2' });
  assert.equal(result.score, 1);
  assert.equal(result.total, 2);
  assert.equal(result.percentage, 50);
  assert.equal(result.details[0].isCorrect, true);
  assert.equal(result.details[1].isCorrect, false);
});
