import test from 'node:test';
import assert from 'node:assert/strict';
import type { Exam } from '../types/app';
import {
  generateAnalyticsPdfBuffer,
  normalizeAnalyticsTimeRange,
} from './analyticsPdfReport';

const SAMPLE_EXAMS: Exam[] = [
  {
    id: 'ex-pdf-1',
    title: 'Đề kiểm tra Giải tích & Phương trình vi phân',
    subject: 'Toán học',
    description: 'Đề kiểm tra định kỳ',
    authorName: 'Admin',
    durationMinutes: 45,
    createdAt: '2026-12-01T08:00:00.000Z',
    questions: [],
    attempts: [
      {
        id: 'a-1',
        studentName: 'Nguyễn Minh Anh',
        score: 9,
        total: 10,
        percentage: 90,
        submittedAt: '2026-12-08T10:15:00.000Z',
      },
      {
        id: 'a-2',
        studentName: 'Trần Quốc Bảo',
        score: 5,
        total: 10,
        percentage: 50,
        submittedAt: '2026-11-10T10:15:00.000Z',
      },
    ],
  },
];

test('normalizeAnalyticsTimeRange rejects invalid query strings safely', () => {
  assert.equal(normalizeAnalyticsTimeRange('7d'), '7d');
  assert.equal(normalizeAnalyticsTimeRange('month'), 'month');
  assert.equal(normalizeAnalyticsTimeRange('year'), 'year');
  assert.equal(normalizeAnalyticsTimeRange('all'), 'all');
  assert.equal(normalizeAnalyticsTimeRange('../etc/passwd'), 'all');
  assert.equal(normalizeAnalyticsTimeRange(undefined), 'all');
});

test('generateAnalyticsPdfBuffer outputs a valid multi-section PDF document buffer', async () => {
  const refNow = new Date('2026-12-09T12:00:00.000Z');
  const allBuf = await generateAnalyticsPdfBuffer(SAMPLE_EXAMS, 'all', refNow);
  assert.ok(Buffer.isBuffer(allBuf));
  assert.ok(allBuf.length > 2000, 'Expected non-trivial PDF byte length');
  assert.equal(allBuf.subarray(0, 5).toString('ascii'), '%PDF-');
  assert.ok(allBuf.toString('latin1').includes('%%EOF'));

  const weekBuf = await generateAnalyticsPdfBuffer(SAMPLE_EXAMS, '7d', refNow);
  assert.equal(weekBuf.subarray(0, 5).toString('ascii'), '%PDF-');
});
