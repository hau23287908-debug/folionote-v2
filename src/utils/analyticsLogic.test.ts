import test from 'node:test';
import assert from 'node:assert/strict';
import type { Exam } from '../types/app';
import {
  buildExamAttemptVolumeData,
  buildExamComparisonTable,
  buildRecentAttemptTrend,
  buildScoreDistribution,
  buildStudentScoreHistogram,
  buildSubjectVolumeData,
  computeAnalyticsSummary,
  filterExamsByTimeRange,
  getRecentAttemptsLedger,
  getTimeRangeBounds,
  getTimeRangeLabel,
} from './analyticsLogic';

const SAMPLE_EXAMS: Exam[] = [
  {
    id: 'ex-1',
    title: 'Đề kiểm tra Hệ phân tán & Thuật toán Raft',
    subject: 'Hệ phân tán',
    description: 'Đề mẫu 1',
    authorName: 'Admin',
    durationMinutes: 15,
    createdAt: '2026-12-08T08:00:00.000Z',
    questions: [],
    attempts: [
      {
        id: 'att-1',
        studentName: 'An',
        score: 5,
        total: 5,
        percentage: 100,
        submittedAt: '2026-12-08T09:00:00.000Z',
      },
      {
        id: 'att-2',
        studentName: 'Bình',
        score: 3,
        total: 5,
        percentage: 60,
        submittedAt: '2026-12-08T10:00:00.000Z',
      },
      {
        id: 'att-3',
        studentName: 'Chi',
        score: 2,
        total: 5,
        percentage: 40,
        submittedAt: '2026-12-09T09:00:00.000Z',
      },
    ],
  },
  {
    id: 'ex-2',
    title: 'Đề ôn tập Cấu trúc dữ liệu',
    subject: 'Thuật toán',
    description: 'Đề mẫu 2',
    authorName: 'Admin',
    durationMinutes: 10,
    createdAt: '2026-12-08T07:00:00.000Z',
    questions: [],
    attempts: [
      {
        id: 'att-4',
        studentName: 'Dũng',
        score: 1,
        total: 5,
        percentage: 20,
        submittedAt: '2026-12-09T11:00:00.000Z',
      },
    ],
  },
  {
    id: 'ex-3',
    title: 'Đề chưa có lượt làm',
    subject: 'Thuật toán',
    description: 'Đề mẫu 3',
    authorName: 'Admin',
    durationMinutes: 20,
    createdAt: '2026-12-08T06:00:00.000Z',
    questions: [],
    attempts: [],
  },
];

test('computeAnalyticsSummary handles empty attempts safely', () => {
  const empty = computeAnalyticsSummary([SAMPLE_EXAMS[2]]);
  assert.equal(empty.totalExams, 1);
  assert.equal(empty.totalAttempts, 0);
  assert.equal(empty.completedExamsCount, 0);
  assert.equal(empty.averagePercentage, 0);
  assert.equal(empty.averageScore10, 0);
});

test('computeAnalyticsSummary calculates totals, averages, and pass rate accurately', () => {
  const summary = computeAnalyticsSummary(SAMPLE_EXAMS);
  assert.equal(summary.totalExams, 3);
  assert.equal(summary.totalAttempts, 4);
  assert.equal(summary.completedExamsCount, 2);
  assert.equal(summary.unattemptedExamsCount, 1);
  // (100 + 60 + 40 + 20) / 4 = 55% -> 5.5/10
  assert.equal(summary.averagePercentage, 55);
  assert.equal(summary.averageScore10, 5.5);
  assert.equal(summary.highestPercentage, 100);
  // Passed >= 50%: 100%, 60% -> 2/4 = 50%
  assert.equal(summary.passRatePercentage, 50);
});

test('buildScoreDistribution groups attempts into 5 buckets covering 0-100%', () => {
  const dist = buildScoreDistribution(SAMPLE_EXAMS);
  assert.equal(dist.length, 5);
  assert.deepEqual(
    dist.map((b) => ({ range: b.range, count: b.count })),
    [
      { range: '0–19%', count: 0 },
      { range: '20–39%', count: 1 },
      { range: '40–59%', count: 1 },
      { range: '60–79%', count: 1 },
      { range: '80–100%', count: 1 },
    ],
  );
  assert.equal(dist[4].sharePercent, 25);
});

test('buildExamAttemptVolumeData and buildSubjectVolumeData aggregate properly', () => {
  const byExam = buildExamAttemptVolumeData(SAMPLE_EXAMS);
  assert.equal(byExam[0].examId, 'ex-1');
  assert.equal(byExam[0].attemptsCount, 3);
  assert.equal(byExam[0].averagePercentage, 66.7);

  const bySubject = buildSubjectVolumeData(SAMPLE_EXAMS);
  assert.equal(bySubject.length, 2);
  assert.equal(bySubject[0].subject, 'Hệ phân tán');
  assert.equal(bySubject[0].attemptsCount, 3);
  assert.equal(bySubject[1].subject, 'Thuật toán');
  assert.equal(bySubject[1].examCount, 2);
  assert.equal(bySubject[1].attemptsCount, 1);
});

test('buildRecentAttemptTrend and getRecentAttemptsLedger sort chronologically', () => {
  const trend = buildRecentAttemptTrend(SAMPLE_EXAMS);
  assert.equal(trend.length, 2);
  assert.equal(trend[0].dateLabel, '08/12');
  assert.equal(trend[0].attemptsCount, 2);
  assert.equal(trend[0].averagePercentage, 80);
  assert.equal(trend[1].dateLabel, '09/12');
  assert.equal(trend[1].attemptsCount, 2);
  assert.equal(trend[1].averagePercentage, 30);

  const ledger = getRecentAttemptsLedger(SAMPLE_EXAMS, 2);
  assert.equal(ledger.length, 2);
  assert.equal(ledger[0].studentName, 'Dũng');
  assert.equal(ledger[1].studentName, 'Chi');
});

test('filterExamsByTimeRange filters accurately across 7d, month, year, and all', () => {
  const refNow = new Date('2026-12-09T15:00:00.000Z');
  const examsWithHistory: Exam[] = [
    {
      ...SAMPLE_EXAMS[0],
      attempts: [
        // Within 7 days
        {
          id: 'att-recent',
          studentName: 'Gần đây',
          score: 5,
          total: 5,
          percentage: 100,
          submittedAt: '2026-12-06T10:00:00.000Z',
        },
        // Same month (Dec 2026), older than 7d
        {
          id: 'att-month',
          studentName: 'Đầu tháng',
          score: 4,
          total: 5,
          percentage: 80,
          submittedAt: '2026-12-01T10:00:00.000Z',
        },
        // Same year (May 2026), earlier month
        {
          id: 'att-year',
          studentName: 'Đầu năm',
          score: 3,
          total: 5,
          percentage: 60,
          submittedAt: '2026-05-15T10:00:00.000Z',
        },
        // Previous year (2025)
        {
          id: 'att-old',
          studentName: 'Năm trước',
          score: 1,
          total: 5,
          percentage: 20,
          submittedAt: '2025-11-20T10:00:00.000Z',
        },
        // Invalid timestamp must be excluded when filtering
        {
          id: 'att-invalid',
          studentName: 'Lỗi ngày',
          score: 1,
          total: 5,
          percentage: 20,
          submittedAt: 'invalid-date',
        },
      ],
    },
  ];

  const allFiltered = filterExamsByTimeRange(examsWithHistory, 'all', refNow);
  assert.equal(allFiltered[0].attempts.length, 5);

  const yearFiltered = filterExamsByTimeRange(examsWithHistory, 'year', refNow);
  assert.deepEqual(
    yearFiltered[0].attempts.map((a) => a.id),
    ['att-recent', 'att-month', 'att-year'],
  );

  const monthFiltered = filterExamsByTimeRange(examsWithHistory, 'month', refNow);
  assert.deepEqual(
    monthFiltered[0].attempts.map((a) => a.id),
    ['att-recent', 'att-month'],
  );

  const weekFiltered = filterExamsByTimeRange(examsWithHistory, '7d', refNow);
  assert.deepEqual(
    weekFiltered[0].attempts.map((a) => a.id),
    ['att-recent'],
  );

  assert.equal(getTimeRangeLabel('7d'), '7 ngày qua');
  assert.equal(getTimeRangeLabel('month'), 'Tháng này');
  assert.equal(getTimeRangeLabel('year'), 'Năm nay');
  assert.equal(getTimeRangeBounds('all', refNow).startMs, null);
});

test('buildStudentScoreHistogram returns 10 bands on 10-point scale', () => {
  const hist = buildStudentScoreHistogram(SAMPLE_EXAMS);
  assert.equal(hist.length, 10);
  // 20%, 40%, 60%, 100%
  assert.equal(hist[2].count, 1); // 20% -> 2-<3đ
  assert.equal(hist[4].count, 1); // 40% -> 4-<5đ
  assert.equal(hist[6].count, 1); // 60% -> 6-<7đ
  assert.equal(hist[9].count, 1); // 100% -> 9-10đ
});

test('buildExamComparisonTable computes highest, lowest, average, pass rate, and delta vs system average', () => {
  const rows = buildExamComparisonTable(SAMPLE_EXAMS);
  assert.equal(rows.length, 3);
  const raft = rows.find((r) => r.examId === 'ex-1');
  assert.ok(raft);
  assert.equal(raft.attemptsCount, 3);
  assert.equal(raft.averageScore10, 6.7);
  assert.equal(raft.highestScore10, 10);
  assert.equal(raft.lowestScore10, 4);
  assert.equal(raft.passRatePercentage, 66.7);
  // System average is 5.5 -> 6.7 - 5.5 = +1.2
  assert.equal(raft.deltaFromSystemAvg10, 1.2);

  const emptyExam = rows.find((r) => r.examId === 'ex-3');
  assert.ok(emptyExam);
  assert.equal(emptyExam.attemptsCount, 0);
  assert.equal(emptyExam.deltaFromSystemAvg10, 0);
});

import {
  extractUniqueClasses,
  filterAndSortStudentLedger,
  normalizeVietnameseText,
} from './analyticsLogic';
import { buildStudentExcelRows } from './excelExport';

test('filterAndSortStudentLedger filters by diacritic-insensitive name, class, score range and sorts', () => {
  const richExams: Exam[] = [
    {
      id: 'ex-rich',
      title: 'Thi thử THPT',
      subject: 'Toán',
      description: '',
      authorName: 'Admin',
      durationMinutes: 90,
      createdAt: '2026-12-10T00:00:00.000Z',
      questions: [],
      attempts: [
        {
          id: 'a1',
          studentName: 'Nguyễn Minh Ánh',
          studentUsername: 'minhanh12a',
          studentClassName: '12A1',
          score: 9,
          total: 10,
          percentage: 90,
          mcScore: 4,
          tfScore: 3,
          shortScore: 1,
          essayScore: 1,
          durationSeconds: 1820,
          tabSwitchCount: 0,
          submittedAt: '2026-12-10T09:00:00.000Z',
        },
        {
          id: 'a2',
          studentName: '=CMD()',
          studentUsername: 'binh12a2',
          studentClassName: '12A2',
          score: 4,
          total: 10,
          percentage: 40,
          mcScore: 2,
          tfScore: 1,
          shortScore: 1,
          essayScore: 0,
          durationSeconds: 900,
          tabSwitchCount: 2,
          submittedAt: '2026-12-10T10:00:00.000Z',
        },
      ],
    },
  ];

  assert.equal(normalizeVietnameseText('Nguyễn Minh Ánh'), 'nguyen minh anh');
  assert.deepEqual(extractUniqueClasses(richExams), ['12A1', '12A2']);

  const byName = filterAndSortStudentLedger(richExams, { query: 'minh anh' });
  assert.equal(byName.length, 1);
  assert.equal(byName[0].id, 'a1');

  const byClassAndMin = filterAndSortStudentLedger(richExams, {
    className: '12A2',
    minScore10: '3',
    maxScore10: '5',
  });
  assert.equal(byClassAndMin.length, 1);
  assert.equal(byClassAndMin[0].id, 'a2');

  const sortedAsc = filterAndSortStudentLedger(richExams, { sortBy: 'score_asc' });
  assert.equal(sortedAsc[0].id, 'a2');

  const excelRows = buildStudentExcelRows(sortedAsc);
  assert.equal(excelRows[0]['Họ và tên'], "'=CMD()");
  assert.equal(excelRows[0]['Lớp'], '12A2');
  assert.equal(excelRows[0]['Tổng điểm'], 4);
  assert.equal(excelRows[0]['Xếp loại'], 'Yếu');
  assert.equal(excelRows[1]['Xếp loại'], 'Xuất sắc');
});
