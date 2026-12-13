import type { Exam, ExamAttempt, StudentAccount } from '../types/app';
import { computeSectionScoresFromDetails } from './examGrading';

export type AnalyticsTimeRange = 'all' | '7d' | 'month' | 'year';

export const ANALYTICS_TIME_RANGES: Array<{ id: AnalyticsTimeRange; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: '7d', label: '7 ngày qua' },
  { id: 'month', label: 'Tháng này' },
  { id: 'year', label: 'Năm nay' },
];

export interface AnalyticsSummary {
  totalExams: number;
  totalAttempts: number;
  completedExamsCount: number;
  unattemptedExamsCount: number;
  averagePercentage: number;
  averageScore10: number;
  highestPercentage: number;
  passRatePercentage: number;
  pendingManualCount: number;
  tabWarningCount: number;
}

export interface ExamAttemptVolumePoint {
  examId: string;
  title: string;
  shortTitle: string;
  subject: string;
  attemptsCount: number;
  averagePercentage: number;
  averageScore10: number;
}

export interface SubjectVolumePoint {
  subject: string;
  examCount: number;
  attemptsCount: number;
  averagePercentage: number;
  averageScore10: number;
}

export interface ScoreDistributionBucket {
  range: string;
  scale10Label: string;
  count: number;
  sharePercent: number;
}

export interface DailyTrendPoint {
  dateKey: string;
  dateLabel: string;
  attemptsCount: number;
  averagePercentage: number;
  averageScore10: number;
}

export interface AttemptLedgerRow {
  id: string;
  examId: string;
  examTitle: string;
  subject: string;
  studentName: string;
  score: number;
  total: number;
  percentage: number;
  score10: number;
  submittedAt: string;
}

export type StudentScoreSortKey =
  | 'submitted_desc'
  | 'submitted_asc'
  | 'score_desc'
  | 'score_asc'
  | 'name_asc'
  | 'name_desc';

export interface StudentLedgerFilters {
  query?: string;
  className?: string;
  examId?: string;
  minScore10?: string;
  maxScore10?: string;
  sortBy?: StudentScoreSortKey;
}

export interface FilteredStudentLedgerRow {
  id: string;
  examId: string;
  examTitle: string;
  subject: string;
  studentName: string;
  studentUsername: string;
  studentClassName: string;
  score: number;
  total: number;
  score10: number;
  percentage: number;
  mcScore: number;
  tfScore: number;
  shortScore: number;
  essayScore: number;
  durationSeconds?: number;
  tabSwitchCount: number;
  autoSubmittedReason?: 'manual' | 'timeout' | 'tab_limit';
  gradingStatus: 'auto_graded' | 'pending_manual' | 'graded';
  hasEssay: boolean;
  submittedAt: string;
  classification: string;
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

function clampPercentage(pct: number): number {
  if (!Number.isFinite(pct)) return 0;
  return Math.max(0, Math.min(100, pct));
}

function truncateLabel(text: string, maxLen = 22): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

export function normalizeVietnameseText(text: string): string {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function classifyScore10(score10: number): string {
  if (score10 >= 9.0) return 'Xuất sắc';
  if (score10 >= 8.0) return 'Giỏi';
  if (score10 >= 6.5) return 'Khá';
  if (score10 >= 5.0) return 'Trung bình';
  return 'Yếu';
}

export function formatDurationSecondsVi(seconds?: number): string {
  if (!Number.isFinite(seconds) || (seconds ?? 0) <= 0) return '—';
  const totalSec = Math.round(seconds as number);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins === 0) return `${secs} giây`;
  return `${mins} phút ${String(secs).padStart(2, '0')} giây`;
}

export function getTimeRangeLabel(range: AnalyticsTimeRange): string {
  switch (range) {
    case '7d':
      return '7 ngày qua';
    case 'month':
      return 'Tháng này';
    case 'year':
      return 'Năm nay';
    case 'all':
    default:
      return 'Tất cả thời gian';
  }
}

export function getTimeRangeBounds(
  range: AnalyticsTimeRange,
  now: Date = new Date(),
): { startMs: number | null; endMs: number } {
  const endMs = now.getTime();
  if (range === 'all') {
    return { startMs: null, endMs };
  }
  if (range === '7d') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);
    return { startMs: start.getTime(), endMs };
  }
  if (range === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    return { startMs: start.getTime(), endMs };
  }
  const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
  return { startMs: start.getTime(), endMs };
}

export function filterExamsByTimeRange(
  exams: Exam[],
  range: AnalyticsTimeRange,
  now: Date = new Date(),
): Exam[] {
  if (range === 'all') return exams;
  const { startMs, endMs } = getTimeRangeBounds(range, now);
  if (startMs === null) return exams;

  return exams.map((exam) => {
    const filteredAttempts = exam.attempts.filter((attempt) => {
      const ts = new Date(attempt.submittedAt).getTime();
      if (Number.isNaN(ts)) return false;
      return ts >= startMs && ts <= endMs;
    });
    return {
      ...exam,
      attemptCount: filteredAttempts.length,
      attempts: filteredAttempts,
    };
  });
}

export function collectAllAttempts(exams: Exam[]): Array<{ exam: Exam; attempt: ExamAttempt }> {
  const list: Array<{ exam: Exam; attempt: ExamAttempt }> = [];
  for (const exam of exams) {
    for (const attempt of exam.attempts) {
      list.push({ exam, attempt });
    }
  }
  return list;
}

export function computeAnalyticsSummary(exams: Exam[]): AnalyticsSummary {
  const all = collectAllAttempts(exams);
  const totalExams = exams.length;
  const totalAttempts = all.length;
  const completedExamsCount = exams.filter((e) => e.attempts.length > 0).length;
  const unattemptedExamsCount = Math.max(0, totalExams - completedExamsCount);

  if (totalAttempts === 0) {
    return {
      totalExams,
      totalAttempts: 0,
      completedExamsCount,
      unattemptedExamsCount,
      averagePercentage: 0,
      averageScore10: 0,
      highestPercentage: 0,
      passRatePercentage: 0,
      pendingManualCount: 0,
      tabWarningCount: 0,
    };
  }

  let sumPct = 0;
  let highestPercentage = 0;
  let passedCount = 0;
  let pendingManualCount = 0;
  let tabWarningCount = 0;

  for (const { attempt } of all) {
    const pct = clampPercentage(attempt.percentage);
    sumPct += pct;
    if (pct > highestPercentage) highestPercentage = pct;
    if (pct >= 50) passedCount += 1;
    if (attempt.gradingStatus === 'pending_manual') pendingManualCount += 1;
    if ((attempt.tabSwitchCount ?? 0) > 0) tabWarningCount += 1;
  }

  const averagePercentage = round1(sumPct / totalAttempts);
  const averageScore10 = round1(averagePercentage / 10);
  const passRatePercentage = round1((passedCount / totalAttempts) * 100);

  return {
    totalExams,
    totalAttempts,
    completedExamsCount,
    unattemptedExamsCount,
    averagePercentage,
    averageScore10,
    highestPercentage: Math.round(highestPercentage),
    passRatePercentage,
    pendingManualCount,
    tabWarningCount,
  };
}

export function buildExamAttemptVolumeData(exams: Exam[]): ExamAttemptVolumePoint[] {
  return exams
    .map((exam) => {
      const attemptsCount = exam.attempts.length;
      const avgPct =
        attemptsCount > 0
          ? round1(
              exam.attempts.reduce((s, a) => s + clampPercentage(a.percentage), 0) /
                attemptsCount,
            )
          : 0;
      return {
        examId: exam.id,
        title: exam.title,
        shortTitle: truncateLabel(exam.title, 20),
        subject: exam.subject || 'Tổng hợp',
        attemptsCount,
        averagePercentage: avgPct,
        averageScore10: round1(avgPct / 10),
      };
    })
    .sort((a, b) => b.attemptsCount - a.attemptsCount || b.averagePercentage - a.averagePercentage);
}

export function buildSubjectVolumeData(exams: Exam[]): SubjectVolumePoint[] {
  const map = new Map<
    string,
    { examCount: number; attemptsCount: number; pctSum: number }
  >();

  for (const exam of exams) {
    const subject = exam.subject?.trim() || 'Tổng hợp';
    const current = map.get(subject) ?? { examCount: 0, attemptsCount: 0, pctSum: 0 };
    current.examCount += 1;
    current.attemptsCount += exam.attempts.length;
    for (const att of exam.attempts) {
      current.pctSum += clampPercentage(att.percentage);
    }
    map.set(subject, current);
  }

  return Array.from(map.entries())
    .map(([subject, stat]) => {
      const avgPct =
        stat.attemptsCount > 0 ? round1(stat.pctSum / stat.attemptsCount) : 0;
      return {
        subject,
        examCount: stat.examCount,
        attemptsCount: stat.attemptsCount,
        averagePercentage: avgPct,
        averageScore10: round1(avgPct / 10),
      };
    })
    .sort((a, b) => b.attemptsCount - a.attemptsCount || a.subject.localeCompare(b.subject, 'vi'));
}

export function buildScoreDistribution(exams: Exam[]): ScoreDistributionBucket[] {
  const buckets = [
    { range: '0–19%', scale10Label: '0.0–1.9đ', min: 0, max: 19.999, count: 0 },
    { range: '20–39%', scale10Label: '2.0–3.9đ', min: 20, max: 39.999, count: 0 },
    { range: '40–59%', scale10Label: '4.0–5.9đ', min: 40, max: 59.999, count: 0 },
    { range: '60–79%', scale10Label: '6.0–7.9đ', min: 60, max: 79.999, count: 0 },
    { range: '80–100%', scale10Label: '8.0–10đ', min: 80, max: 100.001, count: 0 },
  ];

  const all = collectAllAttempts(exams);
  for (const { attempt } of all) {
    const pct = clampPercentage(attempt.percentage);
    const target = buckets.find((b) => pct >= b.min && pct <= b.max) ?? buckets[buckets.length - 1];
    target.count += 1;
  }

  const total = all.length;
  return buckets.map((b) => ({
    range: b.range,
    scale10Label: b.scale10Label,
    count: b.count,
    sharePercent: total > 0 ? round1((b.count / total) * 100) : 0,
  }));
}

export function buildRecentAttemptTrend(exams: Exam[]): DailyTrendPoint[] {
  const byDate = new Map<string, { attemptsCount: number; pctSum: number }>();
  for (const { attempt } of collectAllAttempts(exams)) {
    const parsed = new Date(attempt.submittedAt);
    const dateKey = Number.isNaN(parsed.getTime())
      ? 'unknown'
      : parsed.toISOString().slice(0, 10);
    const entry = byDate.get(dateKey) ?? { attemptsCount: 0, pctSum: 0 };
    entry.attemptsCount += 1;
    entry.pctSum += clampPercentage(attempt.percentage);
    byDate.set(dateKey, entry);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30)
    .map(([dateKey, stat]) => {
      const avgPct =
        stat.attemptsCount > 0 ? round1(stat.pctSum / stat.attemptsCount) : 0;
      let dateLabel = dateKey;
      if (dateKey !== 'unknown') {
        const [, mm, dd] = dateKey.split('-');
        dateLabel = `${dd}/${mm}`;
      }
      return {
        dateKey,
        dateLabel,
        attemptsCount: stat.attemptsCount,
        averagePercentage: avgPct,
        averageScore10: round1(avgPct / 10),
      };
    });
}

export function getRecentAttemptsLedger(exams: Exam[], limit = 20): AttemptLedgerRow[] {
  return collectAllAttempts(exams)
    .map(({ exam, attempt }) => {
      const pct = Math.round(clampPercentage(attempt.percentage));
      return {
        id: attempt.id,
        examId: exam.id,
        examTitle: exam.title,
        subject: exam.subject || 'Tổng hợp',
        studentName: attempt.studentName,
        score: attempt.score,
        total: attempt.total,
        percentage: pct,
        score10: round1(pct / 10),
        submittedAt: attempt.submittedAt,
      };
    })
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, limit);
}

export function extractUniqueClasses(exams: Exam[], students: StudentAccount[] = []): string[] {
  const classSet = new Set<string>();
  const studentMap = new Map(students.map((s) => [s.id, s.className]));

  for (const stu of students) {
    if (stu.className?.trim()) classSet.add(stu.className.trim());
  }
  for (const { attempt } of collectAllAttempts(exams)) {
    const cls =
      attempt.studentClassName?.trim() ||
      (attempt.studentAccountId ? studentMap.get(attempt.studentAccountId)?.trim() : '');
    if (cls) classSet.add(cls);
  }
  return Array.from(classSet).sort((a, b) => a.localeCompare(b, 'vi'));
}

export function filterAndSortStudentLedger(
  exams: Exam[],
  filters: StudentLedgerFilters = {},
  students: StudentAccount[] = [],
): FilteredStudentLedgerRow[] {
  const studentById = new Map(students.map((s) => [s.id, s]));
  const normQuery = normalizeVietnameseText(filters.query ?? '');
  const classFilter = (filters.className ?? '').trim();
  const examFilter = (filters.examId ?? '').trim();

  const minRaw = filters.minScore10 !== undefined && filters.minScore10.trim() !== ''
    ? Number(filters.minScore10.replace(',', '.'))
    : null;
  const maxRaw = filters.maxScore10 !== undefined && filters.maxScore10.trim() !== ''
    ? Number(filters.maxScore10.replace(',', '.'))
    : null;
  const minScore10 = minRaw !== null && Number.isFinite(minRaw) ? minRaw : null;
  const maxScore10 = maxRaw !== null && Number.isFinite(maxRaw) ? maxRaw : null;

  const rows: FilteredStudentLedgerRow[] = [];

  for (const exam of exams) {
    if (examFilter && examFilter !== 'ALL' && exam.id !== examFilter) continue;
    for (const att of exam.attempts) {
      const stu = att.studentAccountId ? studentById.get(att.studentAccountId) : undefined;
      const studentClassName =
        att.studentClassName?.trim() || stu?.className?.trim() || 'Tự do';
      const studentUsername = att.studentUsername || stu?.username || '';
      const pct = clampPercentage(att.percentage);
      const score10 = round2(
        att.total > 0 ? Math.min(10, Math.max(0, (att.score / att.total) * 10)) : pct / 10,
      );

      if (classFilter && classFilter !== 'ALL' && studentClassName !== classFilter) {
        continue;
      }
      if (minScore10 !== null && score10 < minScore10) continue;
      if (maxScore10 !== null && score10 > maxScore10) continue;

      if (normQuery) {
        const hay = normalizeVietnameseText(
          `${att.studentName} ${studentUsername} ${studentClassName} ${exam.title}`,
        );
        if (!hay.includes(normQuery)) continue;
      }

      const sectionScores =
        att.mcScore !== undefined
          ? {
              mcScore: att.mcScore ?? 0,
              tfScore: att.tfScore ?? 0,
              shortScore: att.shortScore ?? 0,
              essayScore: att.essayScore ?? 0,
            }
          : computeSectionScoresFromDetails(att.details ?? []);

      const hasEssay = Boolean(
        att.details?.some((d) => d.loai_cau_hoi === 'tu_luan') ||
          exam.questions.some((q) => q.loai_cau_hoi === 'tu_luan'),
      );

      rows.push({
        id: att.id,
        examId: exam.id,
        examTitle: exam.title,
        subject: exam.subject || 'Tổng hợp',
        studentName: att.studentName,
        studentUsername,
        studentClassName,
        score: att.score,
        total: att.total,
        score10,
        percentage: Math.round(pct),
        ...sectionScores,
        durationSeconds: att.durationSeconds,
        tabSwitchCount: att.tabSwitchCount ?? 0,
        autoSubmittedReason: att.autoSubmittedReason,
        gradingStatus: att.gradingStatus ?? 'auto_graded',
        hasEssay,
        submittedAt: att.submittedAt,
        classification: classifyScore10(score10),
      });
    }
  }

  const sortBy: StudentScoreSortKey = filters.sortBy ?? 'submitted_desc';
  rows.sort((a, b) => {
    switch (sortBy) {
      case 'score_desc':
        return b.score10 - a.score10 || new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
      case 'score_asc':
        return a.score10 - b.score10 || new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
      case 'submitted_asc':
        return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
      case 'name_asc':
        return a.studentName.localeCompare(b.studentName, 'vi');
      case 'name_desc':
        return b.studentName.localeCompare(a.studentName, 'vi');
      case 'submitted_desc':
      default:
        return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    }
  });

  return rows;
}

export interface StudentScoreHistogramBin {
  bandLabel: string;
  minPct: number;
  maxPct: number;
  count: number;
  sharePercent: number;
}

export function buildStudentScoreHistogram(exams: Exam[]): StudentScoreHistogramBin[] {
  const bins = Array.from({ length: 10 }, (_, idx) => {
    const start = idx;
    const end = idx + 1;
    const isLast = idx === 9;
    return {
      bandLabel: isLast ? '9–10đ' : `${start}–<${end}đ`,
      minPct: idx * 10,
      maxPct: isLast ? 100.001 : (idx + 1) * 10 - 0.001,
      count: 0,
    };
  });

  const all = collectAllAttempts(exams);
  for (const { attempt } of all) {
    const pct = clampPercentage(attempt.percentage);
    const bin = bins.find((b) => pct >= b.minPct && pct <= b.maxPct) ?? bins[bins.length - 1];
    bin.count += 1;
  }

  const total = all.length;
  return bins.map((b) => ({
    bandLabel: b.bandLabel,
    minPct: b.minPct,
    maxPct: b.maxPct,
    count: b.count,
    sharePercent: total > 0 ? round1((b.count / total) * 100) : 0,
  }));
}

export interface ExamComparisonRow {
  examId: string;
  title: string;
  subject: string;
  questionCount: number;
  attemptsCount: number;
  averageScore10: number;
  averagePercentage: number;
  highestScore10: number;
  lowestScore10: number;
  passRatePercentage: number;
  deltaFromSystemAvg10: number;
  pendingManualCount: number;
}

export function buildExamComparisonTable(exams: Exam[]): ExamComparisonRow[] {
  const summary = computeAnalyticsSummary(exams);
  const sysAvg10 = summary.averageScore10;

  return exams
    .map((exam) => {
      const attemptsCount = exam.attempts.length;
      if (attemptsCount === 0) {
        return {
          examId: exam.id,
          title: exam.title,
          subject: exam.subject || 'Tổng hợp',
          questionCount: exam.questions.length,
          attemptsCount: 0,
          averageScore10: 0,
          averagePercentage: 0,
          highestScore10: 0,
          lowestScore10: 0,
          passRatePercentage: 0,
          deltaFromSystemAvg10: 0,
          pendingManualCount: 0,
        };
      }

      let pctSum = 0;
      let highestPct = -Infinity;
      let lowestPct = Infinity;
      let passedCount = 0;
      let pendingManualCount = 0;

      for (const att of exam.attempts) {
        const pct = clampPercentage(att.percentage);
        pctSum += pct;
        if (pct > highestPct) highestPct = pct;
        if (pct < lowestPct) lowestPct = pct;
        if (pct >= 50) passedCount += 1;
        if (att.gradingStatus === 'pending_manual') pendingManualCount += 1;
      }

      const avgPct = round1(pctSum / attemptsCount);
      const avg10 = round1(avgPct / 10);
      const delta = summary.totalAttempts > 0 ? round1(avg10 - sysAvg10) : 0;

      return {
        examId: exam.id,
        title: exam.title,
        subject: exam.subject || 'Tổng hợp',
        questionCount: exam.questions.length,
        attemptsCount,
        averageScore10: avg10,
        averagePercentage: avgPct,
        highestScore10: round1(highestPct / 10),
        lowestScore10: round1(lowestPct / 10),
        passRatePercentage: round1((passedCount / attemptsCount) * 100),
        deltaFromSystemAvg10: delta,
        pendingManualCount,
      };
    })
    .sort((a, b) => b.attemptsCount - a.attemptsCount || b.averageScore10 - a.averageScore10);
}
