import test from 'node:test';
import assert from 'node:assert/strict';
import type { Exam, ExamAttempt } from '../types/app';
import {
  calculateTrueFalsePoints,
  gradeExamSubmission,
  isShortAnswerMatch,
  normalizeShortAnswer,
  parseExamQuestionsFromText,
  recalculateAttemptAfterManualGrade,
} from './examGrading';

test('calculateTrueFalsePoints enforces exact progressive 0.1 / 0.25 / 0.5 / 1.0 rubric', () => {
  assert.equal(calculateTrueFalsePoints(0), 0);
  assert.equal(calculateTrueFalsePoints(1), 0.1);
  assert.equal(calculateTrueFalsePoints(2), 0.25);
  assert.equal(calculateTrueFalsePoints(3), 0.5);
  assert.equal(calculateTrueFalsePoints(4), 1.0);
});

test('normalizeShortAnswer and isShortAnswerMatch handle spaces and comma decimals', () => {
  assert.equal(normalizeShortAnswer('  - 2,5  '), '-2.5');
  assert.equal(normalizeShortAnswer(' 1 2 0 '), '120');
  assert.equal(isShortAnswerMatch('-2,5', '-2.5'), true);
  assert.equal(isShortAnswerMatch('  3,14 ', '3.14'), true);
  assert.equal(isShortAnswerMatch('120', '120 | 120.0'), true);
  assert.equal(isShortAnswerMatch('121', '120'), false);
});

test('gradeExamSubmission grades all 4 question types accurately and flags pending manual essays', () => {
  const exam: Pick<Exam, 'questions'> = {
    questions: [
      {
        id: 'q1',
        loai_cau_hoi: 'trac_nghiem',
        prompt: 'Nghiệm của $x - 2 = 0$?',
        maxPoints: 1,
        options: [
          { id: 'o1', label: 'A', text: '1' },
          { id: 'o2', label: 'B', text: '2' },
        ],
        correctOptionId: 'o2',
      },
      {
        id: 'q2',
        loai_cau_hoi: 'dung_sai',
        prompt: 'Xét hàm số $f(x) = x^2$',
        maxPoints: 1,
        options: [],
        correctOptionId: '',
        trueFalseItems: [
          { id: 'a', label: 'a', text: 'f(0) = 0', isCorrect: true },
          { id: 'b', label: 'b', text: 'f(1) = 2', isCorrect: false },
          { id: 'c', label: 'c', text: 'f(-1) = 1', isCorrect: true },
          { id: 'd', label: 'd', text: 'f(2) = 3', isCorrect: false },
        ],
      },
      {
        id: 'q3',
        loai_cau_hoi: 'tra_loi_ngan',
        prompt: 'Tính giá trị $-5/2$',
        maxPoints: 1,
        options: [],
        correctOptionId: '',
        shortAnswerCorrect: '-2.5',
      },
      {
        id: 'q4',
        loai_cau_hoi: 'tu_luan',
        prompt: 'Chứng minh bất đẳng thức Cauchy.',
        maxPoints: 2,
        options: [],
        correctOptionId: '',
      },
    ],
  };

  // Student gets q1 right (1), q2 3/4 right (0.5), q3 "-2,5" right (1), q4 submits essay image (pending manual)
  const result = gradeExamSubmission(exam, {
    q1: { selectedOptionId: 'o2' },
    q2: { trueFalseSelections: { a: true, b: false, c: true, d: true } },
    q3: { shortAnswerText: ' -2,5 ' },
    q4: { essayImageUrls: ['/api/media/images/essay-123.jpg'] },
  });

  assert.equal(result.score, 2.5);
  assert.equal(result.total, 5);
  assert.equal(result.percentage, 50);
  assert.equal(result.hasPendingManual, true);
  assert.equal(result.details[1].earnedPoints, 0.5);
  assert.equal(result.details[1].trueFalseCorrectCount, 3);
  assert.equal(result.details[2].isCorrect, true);
  assert.equal(result.details[3].pendingManualGrade, true);
  assert.deepEqual(result.details[3].essayImageUrls, ['/api/media/images/essay-123.jpg']);

  const initialAttempt: ExamAttempt = {
    id: 'att-1',
    studentName: 'Minh Anh',
    score: result.score,
    total: result.total,
    percentage: result.percentage,
    submittedAt: '2026-12-10T00:00:00Z',
    gradingStatus: 'pending_manual',
    details: result.details,
  };

  const manuallyGraded = recalculateAttemptAfterManualGrade(initialAttempt, {
    q4: { earnedPoints: 1.5, feedback: 'Trình bày mạch lạc, thiếu bước kết luận dấu bằng.' },
  });

  assert.equal(manuallyGraded.score, 4);
  assert.equal(manuallyGraded.total, 5);
  assert.equal(manuallyGraded.percentage, 80);
  assert.equal(manuallyGraded.gradingStatus, 'graded');
  assert.equal(manuallyGraded.details?.[3].pendingManualGrade, false);
  assert.equal(manuallyGraded.details?.[3].earnedPoints, 1.5);
});

test('parseExamQuestionsFromText parses all 4 question types and image markers', () => {
  const input = `
Câu 1: [Trắc nghiệm] Tính $2^3$? [[IMAGE:/api/media/images/q1.png]]
A. 4
*B. 8
C. 6
D. 9

Câu 2: [Đúng/Sai] Xét số nguyên tố:
a) 2 là số nguyên tố chẵn duy nhất [Đúng]
b) 9 là số nguyên tố [Sai]
c) 11 là số nguyên tố [Đ]
d) 1 là số nguyên tố [S]

Câu 3: [Trả lời ngắn] Giá trị của $\\frac{-5}{2}$ dưới dạng số thập phân?
Đáp án: -2.5

Câu 4: [Tự luận] Giải phương trình $x^2 - 5x + 6 = 0$ bằng phương pháp phân tích nhân tử.
Hướng dẫn: Tách $-5x = -2x - 3x$.
  `;

  const parsed = parseExamQuestionsFromText(input);
  assert.equal(parsed.length, 4);

  assert.equal(parsed[0].loai_cau_hoi, 'trac_nghiem');
  assert.equal(parsed[0].imageUrl, '/api/media/images/q1.png');
  assert.equal(parsed[0].correctOptionId, 'opt-2');

  assert.equal(parsed[1].loai_cau_hoi, 'dung_sai');
  assert.equal(parsed[1].trueFalseItems?.length, 4);
  assert.equal(parsed[1].trueFalseItems?.[0].isCorrect, true);
  assert.equal(parsed[1].trueFalseItems?.[1].isCorrect, false);
  assert.equal(parsed[1].trueFalseItems?.[2].isCorrect, true);
  assert.equal(parsed[1].trueFalseItems?.[3].isCorrect, false);

  assert.equal(parsed[2].loai_cau_hoi, 'tra_loi_ngan');
  assert.equal(parsed[2].shortAnswerCorrect, '-2.5');

  assert.equal(parsed[3].loai_cau_hoi, 'tu_luan');
  assert.equal(parsed[3].explanation, 'Tách $-5x = -2x - 3x$.');
});

import { buildQuestionDifficultyStats } from './examGrading';

test('buildQuestionDifficultyStats flags >70% error blind spots and tracks distractors', () => {
  const exam: Exam = {
    id: 'ex-stat',
    title: 'Đề kiểm tra độ khó',
    subject: 'Toán',
    description: '',
    authorName: 'Admin',
    durationMinutes: 15,
    createdAt: '2026-12-10T00:00:00Z',
    questions: [
      {
        id: 'q-hard',
        loai_cau_hoi: 'trac_nghiem',
        prompt: 'Câu khó 80% sai',
        maxPoints: 1,
        options: [
          { id: 'o1', label: 'A', text: 'Nhiễu A' },
          { id: 'o2', label: 'B', text: 'Đúng B' },
        ],
        correctOptionId: 'o2',
      },
    ],
    attempts: [
      {
        id: 'at-1',
        studentName: 'HS 1',
        score: 0,
        total: 1,
        percentage: 0,
        submittedAt: '2026-12-10T00:00:00Z',
        details: [{ questionId: 'q-hard', loai_cau_hoi: 'trac_nghiem', earnedPoints: 0, maxPoints: 1, isCorrect: false, selectedOptionId: 'o1' }],
      },
      {
        id: 'at-2',
        studentName: 'HS 2',
        score: 0,
        total: 1,
        percentage: 0,
        submittedAt: '2026-12-10T00:01:00Z',
        details: [{ questionId: 'q-hard', loai_cau_hoi: 'trac_nghiem', earnedPoints: 0, maxPoints: 1, isCorrect: false, selectedOptionId: 'o1' }],
      },
      {
        id: 'at-3',
        studentName: 'HS 3',
        score: 0,
        total: 1,
        percentage: 0,
        submittedAt: '2026-12-10T00:02:00Z',
        details: [{ questionId: 'q-hard', loai_cau_hoi: 'trac_nghiem', earnedPoints: 0, maxPoints: 1, isCorrect: false, selectedOptionId: 'o1' }],
      },
      {
        id: 'at-4',
        studentName: 'HS 4',
        score: 1,
        total: 1,
        percentage: 100,
        submittedAt: '2026-12-10T00:03:00Z',
        details: [{ questionId: 'q-hard', loai_cau_hoi: 'trac_nghiem', earnedPoints: 1, maxPoints: 1, isCorrect: true, selectedOptionId: 'o2' }],
      },
    ],
  };

  const stats = buildQuestionDifficultyStats(exam);
  assert.equal(stats.length, 1);
  assert.equal(stats[0].wrongRate, 75);
  assert.equal(stats[0].correctRate, 25);
  assert.equal(stats[0].isBlindSpot, true);
  assert.equal(stats[0].distractors[0].percentage, 75);
  assert.equal(stats[0].distractors[1].percentage, 25);
});
