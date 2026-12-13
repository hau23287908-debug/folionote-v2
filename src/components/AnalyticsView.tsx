import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowDownUp,
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  FileDown,
  FileSpreadsheet,
  Flag,
  RotateCcw,
  RotateCw,
  Search,
  ShieldAlert,
  TrendingUp,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  Exam,
  ExamAttempt,
  QuestionErrorReport,
  StudentAccount,
  ThemeMode,
} from '../types/app';
import {
  ANALYTICS_TIME_RANGES,
  buildExamAttemptVolumeData,
  buildExamComparisonTable,
  buildRecentAttemptTrend,
  buildScoreDistribution,
  buildStudentScoreHistogram,
  buildSubjectVolumeData,
  computeAnalyticsSummary,
  extractUniqueClasses,
  filterAndSortStudentLedger,
  filterExamsByTimeRange,
  formatDurationSecondsVi,
  getTimeRangeLabel,
  type AnalyticsTimeRange,
  type StudentScoreSortKey,
} from '../utils/analyticsLogic';
import { authHeaders, downloadProtectedFile } from '../utils/authFetch';
import { buildQuestionDifficultyStats } from '../utils/examGrading';
import { exportStudentScoresToExcel } from '../utils/excelExport';
import { MathText } from './MathText';

interface AnalyticsViewProps {
  exams: Exam[];
  students?: StudentAccount[];
  questionReports?: QuestionErrorReport[];
  theme: ThemeMode;
  adminToken: string | null;
  isLoading?: boolean;
  onLaunchExam: (examId: string) => void;
  onAttemptUpdated?: (examId: string, updatedAttempt: ExamAttempt) => void;
  onReportResolved?: (report: QuestionErrorReport) => void;
}

type AnalyticsSubTab = 'ledger' | 'questions' | 'charts' | 'reports';
type VolumeGroupBy = 'exam' | 'subject' | 'daily';
type DistributionMode = 'histogram10' | 'tiers5';

const BUCKET_COLORS_LIGHT = ['#ef4444', '#f97316', '#f59e0b', '#3b82f6', '#10b981'];
const BUCKET_COLORS_DARK = ['#f87171', '#fb923c', '#fbbf24', '#60a5fa', '#34d399'];

const HISTOGRAM_COLORS_LIGHT = [
  '#dc2626',
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#eab308',
  '#3b82f6',
  '#2563eb',
  '#0ea5e9',
  '#10b981',
  '#059669',
];
const HISTOGRAM_COLORS_DARK = [
  '#f87171',
  '#fb7185',
  '#fb923c',
  '#fbbf24',
  '#facc15',
  '#60a5fa',
  '#3b82f6',
  '#38bdf8',
  '#34d399',
  '#10b981',
];

function formatDateTimeVi(iso: string): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function AnalyticsView({
  exams,
  students = [],
  questionReports = [],
  theme,
  adminToken,
  isLoading = false,
  onLaunchExam,
  onAttemptUpdated,
  onReportResolved,
}: AnalyticsViewProps) {
  const [subTab, setSubTab] = useState<AnalyticsSubTab>('ledger');
  const [volumeGroupBy, setVolumeGroupBy] = useState<VolumeGroupBy>('exam');
  const [distMode, setDistMode] = useState<DistributionMode>('histogram10');
  const [timeRange, setTimeRange] = useState<AnalyticsTimeRange>('all');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportError, setExportError] = useState('');

  // Multi-filter & sort state for student score table
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [examFilter, setExamFilter] = useState('ALL');
  const [minScore10, setMinScore10] = useState('');
  const [maxScore10, setMaxScore10] = useState('');
  const [sortBy, setSortBy] = useState<StudentScoreSortKey>('submitted_desc');

  // Question difficulty analytics state
  const [questionExamId, setQuestionExamId] = useState('');
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);

  // Split-Screen Essay Image Grading Modal state
  const [gradingTarget, setGradingTarget] = useState<{
    exam: Exam;
    attempt: ExamAttempt;
  } | null>(null);
  const [manualScores, setManualScores] = useState<
    Record<string, { earnedPoints: string; feedback: string }>
  >({});
  const [activeImageUrl, setActiveImageUrl] = useState<string>('');
  const [imageRotationDeg, setImageRotationDeg] = useState(0);
  const [imageZoom, setImageZoom] = useState(1);
  const [isSavingGrade, setIsSavingGrade] = useState(false);
  const [gradeError, setGradeError] = useState('');

  const isDark = theme === 'dark';

  const filteredExams = useMemo(
    () => filterExamsByTimeRange(exams, timeRange),
    [exams, timeRange],
  );
  const activeRangeLabel = useMemo(() => getTimeRangeLabel(timeRange), [timeRange]);

  const summary = useMemo(() => computeAnalyticsSummary(filteredExams), [filteredExams]);
  const examVolumeData = useMemo(() => buildExamAttemptVolumeData(filteredExams), [filteredExams]);
  const subjectVolumeData = useMemo(() => buildSubjectVolumeData(filteredExams), [filteredExams]);
  const dailyTrendData = useMemo(() => buildRecentAttemptTrend(filteredExams), [filteredExams]);
  const scoreDistribution = useMemo(() => buildScoreDistribution(filteredExams), [filteredExams]);
  const studentHistogram = useMemo(
    () => buildStudentScoreHistogram(filteredExams),
    [filteredExams],
  );
  const comparisonRows = useMemo(
    () => buildExamComparisonTable(filteredExams),
    [filteredExams],
  );

  const uniqueClasses = useMemo(
    () => extractUniqueClasses(filteredExams, students),
    [filteredExams, students],
  );

  const filteredLedgerRows = useMemo(
    () =>
      filterAndSortStudentLedger(
        filteredExams,
        {
          query: searchQuery,
          className: classFilter,
          examId: examFilter,
          minScore10,
          maxScore10,
          sortBy,
        },
        students,
      ),
    [filteredExams, searchQuery, classFilter, examFilter, minScore10, maxScore10, sortBy, students],
  );

  const attemptLookup = useMemo(() => {
    const map = new Map<string, { exam: Exam; attempt: ExamAttempt }>();
    for (const exam of exams) {
      for (const att of exam.attempts) {
        map.set(`${exam.id}:${att.id}`, { exam, attempt: att });
      }
    }
    return map;
  }, [exams]);

  // Pick a sensible default exam for Question Difficulty Analytics
  useEffect(() => {
    if (exams.length === 0) return;
    if (!questionExamId || !exams.some((e) => e.id === questionExamId)) {
      const preferred = exams.find((e) => e.attempts.length > 0) ?? exams[0];
      setQuestionExamId(preferred.id);
    }
  }, [exams, questionExamId]);

  const selectedQuestionExam = useMemo(
    () => exams.find((e) => e.id === questionExamId) ?? exams[0] ?? null,
    [exams, questionExamId],
  );

  const questionDifficultyStats = useMemo(
    () => (selectedQuestionExam ? buildQuestionDifficultyStats(selectedQuestionExam) : []),
    [selectedQuestionExam],
  );

  const unresolvedReportCount = useMemo(
    () => questionReports.filter((r) => !r.resolved).length,
    [questionReports],
  );

  const handleExportPdf = async () => {
    if (!adminToken || isExportingPdf) return;
    setExportError('');
    setIsExportingPdf(true);
    try {
      const dateStamp = new Date().toISOString().slice(0, 10);
      await downloadProtectedFile(
        `/api/analytics/report.pdf?range=${encodeURIComponent(timeRange)}`,
        `folionote-thong-ke-${timeRange}-${dateStamp}.pdf`,
        adminToken,
      );
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Không thể xuất báo cáo thống kê PDF.',
      );
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportExcel = () => {
    if (filteredLedgerRows.length === 0) return;
    exportStudentScoresToExcel(filteredLedgerRows);
  };

  const openManualGrading = (exam: Exam, attempt: ExamAttempt) => {
    const init: Record<string, { earnedPoints: string; feedback: string }> = {};
    let firstImage = '';
    for (const d of attempt.details ?? []) {
      if (d.loai_cau_hoi === 'tu_luan') {
        init[d.questionId] = {
          earnedPoints: String(d.earnedPoints ?? 0),
          feedback: d.manualFeedback ?? '',
        };
        if (!firstImage && d.essayImageUrls && d.essayImageUrls.length > 0) {
          firstImage = d.essayImageUrls[0];
        }
      }
    }
    setManualScores(init);
    setActiveImageUrl(firstImage);
    setImageRotationDeg(0);
    setImageZoom(1);
    setGradeError('');
    setGradingTarget({ exam, attempt });
  };

  useEffect(() => {
    if (!gradingTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setGradingTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gradingTarget]);

  // Queue of essay attempts for "Lưu điểm & Chuyển sang học sinh tiếp theo"
  const essayGradingQueue = useMemo(() => {
    const items = filteredLedgerRows.filter((r) => r.hasEssay);
    items.sort((a, b) => {
      const aPend = a.gradingStatus === 'pending_manual' ? 0 : 1;
      const bPend = b.gradingStatus === 'pending_manual' ? 0 : 1;
      return aPend - bPend;
    });
    return items;
  }, [filteredLedgerRows]);

  const handleSaveManualGrades = async (moveToNextStudent = false) => {
    if (!adminToken || !gradingTarget || isSavingGrade) return;
    setGradeError('');
    setIsSavingGrade(true);
    try {
      const gradesPayload: Record<string, { earnedPoints: number; feedback?: string }> = {};
      for (const [qId, val] of Object.entries(manualScores)) {
        const parsed = Number(val.earnedPoints);
        gradesPayload[qId] = {
          earnedPoints: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
          ...(val.feedback.trim() ? { feedback: val.feedback.trim() } : {}),
        };
      }

      const res = await fetch(
        `/api/exams/${encodeURIComponent(gradingTarget.exam.id)}/attempts/${encodeURIComponent(gradingTarget.attempt.id)}/grade`,
        {
          method: 'PATCH',
          headers: { ...authHeaders(adminToken), 'Content-Type': 'application/json' },
          body: JSON.stringify({ grades: gradesPayload }),
        },
      );
      const data = (await res.json()) as { attempt?: ExamAttempt; error?: string };
      if (!res.ok || !data.attempt) {
        throw new Error(data.error || 'Không thể lưu điểm chấm tự luận.');
      }

      onAttemptUpdated?.(gradingTarget.exam.id, data.attempt);

      if (moveToNextStudent) {
        const currentKey = `${gradingTarget.exam.id}:${gradingTarget.attempt.id}`;
        const nextRow = essayGradingQueue.find(
          (r) =>
            `${r.examId}:${r.id}` !== currentKey &&
            r.gradingStatus === 'pending_manual',
        ) ?? essayGradingQueue.find((r) => `${r.examId}:${r.id}` !== currentKey);

        if (nextRow) {
          const nextFull = attemptLookup.get(`${nextRow.examId}:${nextRow.id}`);
          if (nextFull) {
            openManualGrading(nextFull.exam, nextFull.attempt);
            return;
          }
        }
      }

      setGradingTarget(null);
    } catch (err) {
      setGradeError(err instanceof Error ? err.message : 'Lỗi khi lưu điểm.');
    } finally {
      setIsSavingGrade(false);
    }
  };

  const handleToggleSortColumn = (column: 'name' | 'score' | 'submitted') => {
    if (column === 'name') {
      setSortBy((prev) => (prev === 'name_asc' ? 'name_desc' : 'name_asc'));
    } else if (column === 'score') {
      setSortBy((prev) => (prev === 'score_desc' ? 'score_asc' : 'score_desc'));
    } else {
      setSortBy((prev) => (prev === 'submitted_desc' ? 'submitted_asc' : 'submitted_desc'));
    }
  };

  const handleResolveReport = async (report: QuestionErrorReport) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/question-reports/${encodeURIComponent(report.id)}/resolve`, {
        method: 'PATCH',
        headers: { ...authHeaders(adminToken), 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolved: !report.resolved }),
      });
      const data = (await res.json()) as { report?: QuestionErrorReport };
      if (res.ok && data.report) {
        onReportResolved?.(data.report);
      }
    } catch {
      // Ignore network error
    }
  };

  const gridStroke = isDark ? '#334155' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#cbd5e1',
    borderRadius: '12px',
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '12px',
  };

  const bucketColors = isDark ? BUCKET_COLORS_DARK : BUCKET_COLORS_LIGHT;
  const histogramColors = isDark ? HISTOGRAM_COLORS_DARK : HISTOGRAM_COLORS_LIGHT;

  // All essay photos for active grading target
  const allEssayPhotos = useMemo(() => {
    if (!gradingTarget) return [];
    const list: Array<{ questionId: string; label: string; url: string }> = [];
    let qCounter = 0;
    for (const d of gradingTarget.attempt.details ?? []) {
      if (d.loai_cau_hoi === 'tu_luan') {
        qCounter += 1;
        (d.essayImageUrls ?? []).forEach((url, imgIdx) => {
          list.push({
            questionId: d.questionId,
            label: `TL #${qCounter} · Ảnh ${imgIdx + 1}`,
            url,
          });
        });
      }
    }
    return list;
  }, [gradingTarget]);

  if (isLoading && exams.length === 0) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12 text-sm text-slate-500 dark:text-slate-400">
        Đang tổng hợp dữ liệu thống kê kết quả...
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Khu vực Quản trị viên · Trung tâm Thống kê &amp; Chấm bài
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
            Thống kê kết quả, Bảng điểm Excel &amp; Chấm ảnh tự luận
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-3xl">
            Lọc điểm đa tiêu chí, xuất bảng điểm Excel (.xlsx), chấm bài tự luận chia đôi màn hình và phân tích câu hỏi sai nhiều.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={filteredLedgerRows.length === 0}
            onClick={handleExportExcel}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            Xuất bảng điểm Excel
          </button>
          <button
            type="button"
            disabled={!adminToken || isExportingPdf}
            onClick={() => void handleExportPdf()}
            className="px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
          >
            <FileDown className="w-4 h-4" aria-hidden="true" />
            {isExportingPdf ? 'Đang xuất PDF...' : 'Xuất báo cáo PDF'}
          </button>
        </div>
      </div>

      {/* Time-Range & Sub-Navigation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'ledger', label: `Bảng điểm & Chấm ảnh (${filteredLedgerRows.length})` },
              { id: 'questions', label: 'Thống kê theo câu hỏi' },
              { id: 'charts', label: 'Biểu đồ & So sánh kỳ thi' },
              { id: 'reports', label: `Báo lỗi câu hỏi (${unresolvedReportCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                subTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <div
            role="group"
            aria-label="Bộ lọc khoảng thời gian"
            className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg"
          >
            {ANALYTICS_TIME_RANGES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={timeRange === opt.id}
                onClick={() => setTimeRange(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  timeRange === opt.id
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {exportError && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2.5">
          {exportError}
        </p>
      )}

      {/* 4 TOP KPI SUMMARY CARDS */}
      <section aria-label="Chỉ số tổng quan kết quả thi" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Tổng số bài đã nộp</span>
            <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {summary.totalAttempts}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Trên {summary.completedExamsCount}/{summary.totalExams} đề thi · {activeRangeLabel}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Điểm trung bình chung</span>
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {summary.averageScore10} <span className="text-base font-medium text-slate-500 dark:text-slate-400">/ 10</span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Tỷ lệ đạt (≥50%): {summary.passRatePercentage}% · Cao nhất: {summary.highestPercentage}%
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Số bài tự luận đang chờ chấm</span>
            <ClipboardCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {summary.pendingManualCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bấm “Chấm ảnh” ở bảng bên dưới để chấm chia đôi màn hình
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Số bài có cảnh báo thoát màn hình</span>
            <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400" aria-hidden="true" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {summary.tabWarningCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ghi nhận thí sinh chuyển tab hoặc rời màn hình khi thi
          </p>
        </div>
      </section>

      {/* SUB-TAB 1: MULTI-FILTER STUDENT SCORE TABLE & SPLIT-SCREEN ESSAY GRADER */}
      {subTab === 'ledger' && (
        <section
          aria-labelledby="ledger-title"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
        >
          {/* Multi-filter Toolbar */}
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="ledger-title" className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Danh sách bảng điểm chi tiết của học sinh
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Hiển thị {filteredLedgerRows.length} bài thi khớp bộ lọc · Sắp xếp bằng tiêu đề cột hoặc danh sách chọn.
                </p>
              </div>
              <button
                type="button"
                disabled={filteredLedgerRows.length === 0}
                onClick={handleExportExcel}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                Xuất bảng điểm Excel (.xlsx)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
              {/* 1. Search by Vietnamese name/username */}
              <div className="lg:col-span-3 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Tìm theo tên hoặc mã học sinh"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên, mã HS (không dấu vẫn khớp)..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                />
              </div>

              {/* 2. Class Filter */}
              <div className="lg:col-span-2">
                <select
                  aria-label="Lọc theo lớp học"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                >
                  <option value="ALL">Tất cả lớp</option>
                  {uniqueClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      Lớp {cls}
                    </option>
                  ))}
                </select>
              </div>

              {/* Exam Filter */}
              <div className="lg:col-span-3">
                <select
                  aria-label="Lọc theo đề thi"
                  value={examFilter}
                  onChange={(e) => setExamFilter(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                >
                  <option value="ALL">Tất cả đề thi ({filteredExams.length})</option>
                  {filteredExams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* 3. Score range (Điểm từ - Điểm đến) */}
              <div className="lg:col-span-2 flex items-center gap-1.5">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="10"
                  aria-label="Điểm từ (thang 10)"
                  value={minScore10}
                  onChange={(e) => setMinScore10(e.target.value)}
                  placeholder="Điểm từ"
                  className="w-1/2 px-2.5 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                />
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="10"
                  aria-label="Điểm đến (thang 10)"
                  value={maxScore10}
                  onChange={(e) => setMaxScore10(e.target.value)}
                  placeholder="Đến"
                  className="w-1/2 px-2.5 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                />
              </div>

              {/* 4. Sort selector */}
              <div className="lg:col-span-2">
                <select
                  aria-label="Sắp xếp danh sách"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as StudentScoreSortKey)}
                  className="w-full px-2.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                >
                  <option value="submitted_desc">Nộp mới nhất</option>
                  <option value="submitted_asc">Nộp sớm nhất</option>
                  <option value="score_desc">Điểm cao → thấp</option>
                  <option value="score_asc">Điểm thấp → cao</option>
                  <option value="name_asc">Tên A → Z</option>
                  <option value="name_desc">Tên Z → A</option>
                </select>
              </div>
            </div>
          </div>

          {filteredLedgerRows.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
              Không có bài nộp nào khớp với bộ lọc hiện tại.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-3 font-semibold text-center w-10">STT</th>
                    <th className="py-3 px-3 font-semibold">
                      <button
                        type="button"
                        onClick={() => handleToggleSortColumn('name')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                      >
                        Họ tên
                        <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-3 px-3 font-semibold">Lớp</th>
                    <th className="py-3 px-3 font-semibold">Đề thi</th>
                    <th className="py-3 px-3 font-semibold text-right">Điểm thành phần (TN · ĐS · TLN · TL)</th>
                    <th className="py-3 px-3 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleSortColumn('score')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                      >
                        Tổng điểm
                        <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-3 px-3 font-semibold text-center">Thoát màn hình</th>
                    <th className="py-3 px-3 font-semibold">
                      <button
                        type="button"
                        onClick={() => handleToggleSortColumn('submitted')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                      >
                        Thời gian nộp
                        <ArrowDownUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-3 px-3 font-semibold text-right">Chấm ảnh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredLedgerRows.map((row, idx) => {
                    const full = attemptLookup.get(`${row.examId}:${row.id}`);
                    const isPending = row.gradingStatus === 'pending_manual';

                    return (
                      <tr
                        key={`${row.examId}-${row.id}`}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-3 text-center font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                            {row.studentName}
                          </span>
                          {row.studentUsername && (
                            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              @{row.studentUsername}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-slate-700 dark:text-slate-300 font-medium">
                          {row.studentClassName}
                        </td>
                        <td className="py-3 px-3 max-w-[220px]">
                          <button
                            type="button"
                            onClick={() => onLaunchExam(row.examId)}
                            className="text-blue-600 dark:text-blue-400 hover:underline text-left font-medium line-clamp-1 cursor-pointer"
                          >
                            {row.examTitle}
                          </button>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 tabular-nums">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {formatDurationSecondsVi(row.durationSeconds)}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {row.mcScore} · {row.tfScore} · {row.shortScore} · {row.essayScore}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums">
                          <strong className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {row.score10}/10
                          </strong>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            {row.score}/{row.total}đ · {row.classification}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-mono tabular-nums">
                          {row.tabSwitchCount > 0 ? (
                            <span className="text-red-600 dark:text-red-400 font-semibold">
                              {row.tabSwitchCount} lần
                              {row.autoSubmittedReason === 'tab_limit' ? ' (Tự nộp)' : ''}
                            </span>
                          ) : (
                            <span className="text-slate-400">0</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                          {formatDateTimeVi(row.submittedAt)}
                        </td>
                        <td className="py-3 px-3 text-right">
                          {row.hasEssay && full ? (
                            <button
                              type="button"
                              onClick={() => openManualGrading(full.exam, full.attempt)}
                              className={`px-3 py-1.5 rounded-lg font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                                isPending
                                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                                  : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              Chấm ảnh
                            </button>
                          ) : (
                            <span className="text-slate-400">Tự động</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* SUB-TAB 2: QUESTION DIFFICULTY & DISTRACTOR ANALYTICS */}
      {subTab === 'questions' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Thống kê độ khó câu hỏi &amp; Phân tích đáp án nhiễu
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tự động đánh dấu “Sai nhiều” khi tỷ lệ trả lời sai vượt 70%. Nhấn vào câu trắc nghiệm để xem % học sinh chọn A, B, C, D.
              </p>
            </div>
            <select
              aria-label="Chọn đề thi để phân tích câu hỏi"
              value={selectedQuestionExam?.id ?? ''}
              onChange={(e) => {
                setQuestionExamId(e.target.value);
                setExpandedQuestionId(null);
              }}
              className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 max-w-sm"
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title} ({ex.attempts.length} lượt)
                </option>
              ))}
            </select>
          </div>
                    {selectedQuestionExam && (
            <ExamItemAnalysisPanel
              examId={selectedQuestionExam.id}
              adminToken={adminToken}
            />
          )}

          {!selectedQuestionExam || questionDifficultyStats.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
              Chưa có câu hỏi để phân tích.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {questionDifficultyStats.map((stat) => {
                const isExpanded = expandedQuestionId === stat.questionId;
                const hasDistractors = stat.loai_cau_hoi === 'trac_nghiem' && stat.distractors.length > 0;

                return (
                  <div
                    key={stat.questionId}
                    className={`border rounded-xl p-4 flex flex-col gap-3 transition-colors ${
                      stat.isBlindSpot
                        ? 'border-orange-300 dark:border-orange-800 bg-orange-50/40 dark:bg-orange-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                            Câu {stat.questionIndex}
                          </span>
                          {stat.isBlindSpot && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-700 dark:text-orange-400">
                              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                              Sai nhiều ({stat.wrongRate}% sai)
                            </span>
                          )}
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            {stat.totalAttempts} lượt làm
                          </span>
                        </div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          <MathText text={stat.prompt} />
                        </div>
                      </div>

                      {hasDistractors && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedQuestionId((prev) =>
                              prev === stat.questionId ? null : stat.questionId,
                            )
                          }
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          Phân tích A/B/C/D
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Horizontal Green / Red Progress Bar */}
                    <div className="flex flex-col gap-1.5">
                      <div className="h-2.5 w-full rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800 flex">
                        <div
                          className="bg-emerald-500 h-full transition-all"
                          style={{ width: `${stat.correctRate}%` }}
                          title={`Đúng: ${stat.correctRate}%`}
                        />
                        <div
                          className="bg-red-500 h-full transition-all"
                          style={{ width: `${stat.wrongRate}%` }}
                          title={`Sai: ${stat.wrongRate}%`}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                          Đúng: {stat.correctCount} ({stat.correctRate}%)
                        </span>
                        <span className="text-red-600 dark:text-red-400 font-medium">
                          Sai / Bỏ trống: {stat.wrongCount} ({stat.wrongRate}%)
                        </span>
                      </div>
                    </div>

                    {/* Distractor breakdown for Multiple Choice */}
                    {isExpanded && hasDistractors && (
                      <div className="border-t border-slate-200 dark:border-slate-800 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {stat.distractors.map((dist) => (
                          <div
                            key={dist.optionId}
                            className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                              dist.isCorrect
                                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/50'
                                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0">
                                {dist.label}.
                              </span>
                              <span className="truncate text-slate-800 dark:text-slate-200">
                                <MathText text={dist.text} />
                              </span>
                            </div>
                            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 shrink-0 tabular-nums">
                              {dist.percentage}% ({dist.count})
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* SUB-TAB 3: CHARTS & EXAM COMPARISON */}
      {subTab === 'charts' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart 1 */}
            <section
              aria-labelledby="chart-volume-title"
              className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 id="chart-volume-title" className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    Số lượng đề thi đã làm
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Thống kê số lượt nộp bài theo từng đề thi, môn học hoặc diễn biến theo ngày.
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                  {(
                    [
                      { id: 'exam', label: 'Theo đề thi' },
                      { id: 'subject', label: 'Theo môn học' },
                      { id: 'daily', label: 'Theo ngày' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setVolumeGroupBy(opt.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        volumeGroupBy === opt.id
                          ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[300px] w-full">
                {volumeGroupBy === 'daily' && dailyTrendData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    Chưa có lượt nộp bài nào theo ngày để vẽ biểu đồ xu hướng.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    {volumeGroupBy === 'daily' ? (
                      <AreaChart data={dailyTrendData} margin={{ top: 10, right: 16, left: -12, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                        <XAxis dataKey="dateLabel" stroke={tickColor} fontSize={12} tickLine={false} />
                        <YAxis allowDecimals={false} stroke={tickColor} fontSize={12} tickLine={false} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Area
                          type="monotone"
                          dataKey="attemptsCount"
                          name="Số lượt làm bài"
                          stroke="#2563eb"
                          strokeWidth={2}
                          fill={isDark ? '#1d4ed840' : '#3b82f630'}
                        />
                      </AreaChart>
                    ) : volumeGroupBy === 'exam' ? (
                      <BarChart data={examVolumeData} margin={{ top: 10, right: 16, left: -12, bottom: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                        <XAxis
                          dataKey="shortTitle"
                          stroke={tickColor}
                          fontSize={11}
                          tickLine={false}
                          interval={0}
                          angle={examVolumeData.length > 4 ? -14 : 0}
                          textAnchor={examVolumeData.length > 4 ? 'end' : 'middle'}
                        />
                        <YAxis allowDecimals={false} stroke={tickColor} fontSize={12} tickLine={false} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar
                          dataKey="attemptsCount"
                          name="Số lượt đã làm"
                          fill={isDark ? '#60a5fa' : '#2563eb'}
                          radius={[8, 8, 0, 0]}
                          maxBarSize={52}
                        />
                      </BarChart>
                    ) : (
                      <BarChart data={subjectVolumeData} margin={{ top: 10, right: 16, left: -12, bottom: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                        <XAxis dataKey="subject" stroke={tickColor} fontSize={11} tickLine={false} interval={0} />
                        <YAxis allowDecimals={false} stroke={tickColor} fontSize={12} tickLine={false} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Bar
                          dataKey="attemptsCount"
                          name="Số lượt đã làm"
                          fill={isDark ? '#60a5fa' : '#2563eb'}
                          radius={[8, 8, 0, 0]}
                          maxBarSize={52}
                        />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                )}
              </div>
            </section>

            {/* Chart 2 */}
            <section
              aria-labelledby="chart-dist-title"
              className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 id="chart-dist-title" className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    Phân phối điểm số của học sinh
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {distMode === 'histogram10'
                      ? 'Phổ điểm chi tiết 10 khoảng điểm (thang 10) trên tất cả bài nộp.'
                      : 'Phân bố số lượng bài làm theo 5 nhóm xếp loại kết quả.'}
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setDistMode('histogram10')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      distMode === 'histogram10'
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Thang 10 (10 mức)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDistMode('tiers5')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      distMode === 'tiers5'
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    5 mức xếp loại
                  </button>
                </div>
              </div>

              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {distMode === 'histogram10' ? (
                    <BarChart data={studentHistogram} margin={{ top: 10, right: 12, left: -16, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis dataKey="bandLabel" stroke={tickColor} fontSize={11} tickLine={false} interval={0} />
                      <YAxis allowDecimals={false} stroke={tickColor} fontSize={12} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="count" name="Số bài thi" radius={[6, 6, 0, 0]} maxBarSize={40}>
                        {studentHistogram.map((entry, idx) => (
                          <Cell key={entry.bandLabel} fill={histogramColors[idx % histogramColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  ) : (
                    <BarChart data={scoreDistribution} margin={{ top: 10, right: 12, left: -16, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis dataKey="range" stroke={tickColor} fontSize={12} tickLine={false} />
                      <YAxis allowDecimals={false} stroke={tickColor} fontSize={12} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="count" name="Số bài thi" radius={[8, 8, 0, 0]} maxBarSize={52}>
                        {scoreDistribution.map((entry, idx) => (
                          <Cell key={entry.range} fill={bucketColors[idx % bucketColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Exam Comparison Table */}
          <section
            aria-labelledby="comparison-table-title"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="comparison-table-title" className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Bảng so sánh điểm số giữa các kì thi
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Đối chiếu điểm trung bình (thang 10), điểm cao nhất, thấp nhất, tỷ lệ đạt và độ chênh lệch so với mặt bằng chung ({summary.averageScore10}/10đ).
                </p>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {comparisonRows.length} kì thi / đề thi
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4 font-semibold">Kì thi / Đề thi</th>
                    <th className="py-3 px-4 font-semibold">Môn học</th>
                    <th className="py-3 px-4 font-semibold text-right">Lượt thi</th>
                    <th className="py-3 px-4 font-semibold text-right">Điểm TB</th>
                    <th className="py-3 px-4 font-semibold text-right">Cao nhất</th>
                    <th className="py-3 px-4 font-semibold text-right">Thấp nhất</th>
                    <th className="py-3 px-4 font-semibold text-right">Tỷ lệ đạt</th>
                    <th className="py-3 px-4 font-semibold text-right">So với TB chung</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {comparisonRows.map((row) => {
                    const hasAttempts = row.attemptsCount > 0;
                    const deltaPrefix =
                      row.deltaFromSystemAvg10 > 0 ? '▲ +' : row.deltaFromSystemAvg10 < 0 ? '▼ ' : '• ';
                    return (
                      <tr key={row.examId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => onLaunchExam(row.examId)}
                            className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-left cursor-pointer"
                          >
                            {row.title}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{row.subject}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{row.attemptsCount}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                          {hasAttempts ? `${row.averageScore10}/10 (${row.averagePercentage}%)` : '—'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                          {hasAttempts ? `${row.highestScore10}/10` : '—'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {hasAttempts ? `${row.lowestScore10}/10` : '—'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {hasAttempts ? `${row.passRatePercentage}%` : '—'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {!hasAttempts ? (
                            '—'
                          ) : (
                            <span
                              className={
                                row.deltaFromSystemAvg10 > 0
                                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                                  : row.deltaFromSystemAvg10 < 0
                                    ? 'text-red-600 dark:text-red-400 font-semibold'
                                    : 'text-slate-500'
                              }
                            >
                              {deltaPrefix}
                              {row.deltaFromSystemAvg10}đ
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 4: STUDENT QUESTION ERROR REPORTS */}
      {subTab === 'reports' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Phản hồi báo lỗi câu hỏi từ học sinh
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Theo dõi và xử lý các câu hỏi học sinh báo sai đề, thiếu hình ảnh hoặc nhầm đáp án.
              </p>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {questionReports.length} báo cáo
            </span>
          </div>

          {questionReports.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
              Chưa có báo lỗi câu hỏi nào từ học sinh.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {questionReports.map((rep) => (
                <div key={rep.id} className="py-3.5 flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <Flag className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      <strong className="text-slate-900 dark:text-slate-100">
                        {rep.examTitle} · Câu {rep.questionIndex}
                      </strong>
                      <span className="text-slate-500 dark:text-slate-400">
                        bởi {rep.reporterName} · {formatDateTimeVi(rep.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{rep.reason}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleResolveReport(rep)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                      rep.resolved
                        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {rep.resolved ? 'Đã xử lý' : 'Đánh dấu đã xử lý'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SPLIT-SCREEN ESSAY IMAGE GRADING MODAL */}
      {gradingTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="split-grade-title"
        >
          <div className="w-full max-w-[1380px] h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Top Bar */}
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-950">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wide">
                  Chấm bài Tự luận chia đôi màn hình
                </p>
                <h2 id="split-grade-title" className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                  {gradingTarget.attempt.studentName}
                  {gradingTarget.attempt.studentClassName ? ` (${gradingTarget.attempt.studentClassName})` : ''} · {gradingTarget.exam.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setGradingTarget(null)}
                aria-label="Đóng cửa sổ chấm bài"
                className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Split Content: Left Dark Image Viewer / Right Grading Panel */}
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
              {/* LEFT: Dark Canvas Photo Viewer + 4 Toolbar Buttons */}
              <div className="lg:col-span-7 bg-slate-950 text-slate-100 flex flex-col min-h-[280px] border-b lg:border-b-0 lg:border-r border-slate-800">
                {/* Photo Controls Toolbar */}
                <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900/90">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {allEssayPhotos.map((photo, pIdx) => (
                      <button
                        key={`${photo.url}-${pIdx}`}
                        type="button"
                        onClick={() => {
                          setActiveImageUrl(photo.url);
                          setImageRotationDeg(0);
                          setImageZoom(1);
                        }}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                          activeImageUrl === photo.url
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {photo.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setImageRotationDeg((d) => d - 90)}
                      className="px-2.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Xoay trái
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageRotationDeg((d) => d + 90)}
                      className="px-2.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                      Xoay phải
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageZoom((z) => Math.min(3, Math.round((z + 0.25) * 100) / 100))}
                      className="px-2.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                      Phóng to
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageZoom((z) => Math.max(0.5, Math.round((z - 0.25) * 100) / 100))}
                      className="px-2.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                      Thu nhỏ
                    </button>
                  </div>
                </div>

                {/* Image Viewport */}
                <div className="flex-1 overflow-auto flex p-6">
                  {activeImageUrl ? (
                    <img
                      src={activeImageUrl}
                      alt="Ảnh bài làm tự luận của học sinh"
                      style={{
                        transform: `rotate(${imageRotationDeg}deg) scale(${imageZoom})`,
                        transition: 'transform 150ms ease',
                      }}
                      className="m-auto max-h-full max-w-full object-contain rounded-lg shadow-lg origin-center"
                    />
                  ) : (
                    <p className="text-xs text-slate-400">
                      Học sinh chưa tải lên ảnh bài làm tự luận nào cho lượt thi này.
                    </p>
                  )}
                </div>
              </div>

              {/* RIGHT: Light Grading Form & Auto-Graded Summary */}
              <div className="lg:col-span-5 flex flex-col min-h-0 bg-white dark:bg-slate-900">
                <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
                  {/* Auto-graded section summary */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50 dark:bg-slate-950 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">Trắc nghiệm</span>
                      <strong className="font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                        {gradingTarget.attempt.mcScore ?? 0}đ
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">Đúng / Sai</span>
                      <strong className="font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                        {gradingTarget.attempt.tfScore ?? 0}đ
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">Trả lời ngắn</span>
                      <strong className="font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                        {gradingTarget.attempt.shortScore ?? 0}đ
                      </strong>
                    </div>
                  </div>

                  {/* Essay questions score inputs */}
                  {(gradingTarget.attempt.details ?? [])
                    .filter((d) => d.loai_cau_hoi === 'tu_luan')
                    .map((detail, idx) => {
                      const q = gradingTarget.exam.questions.find(
                        (item) => item.id === detail.questionId,
                      );
                      const entry = manualScores[detail.questionId] ?? {
                        earnedPoints: String(detail.earnedPoints ?? 0),
                        feedback: detail.manualFeedback ?? '',
                      };

                      return (
                        <div
                          key={detail.questionId}
                          className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col gap-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                              <span className="font-semibold text-blue-700 dark:text-blue-400 mr-1">
                                Tự luận #{idx + 1}:
                              </span>
                              <MathText text={q?.prompt || detail.questionId} />
                            </div>
                            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                              Tối đa {detail.maxPoints}đ
                            </span>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                              Điểm tự luận (0 – {detail.maxPoints})
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={detail.maxPoints}
                              step={0.25}
                              value={entry.earnedPoints}
                              onChange={(e) =>
                                setManualScores((prev) => ({
                                  ...prev,
                                  [detail.questionId]: {
                                    ...entry,
                                    earnedPoints: e.target.value,
                                  },
                                }))
                              }
                              className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:border-blue-600"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                              Lời phê / Nhận xét bài làm
                            </label>
                            <textarea
                              rows={2}
                              value={entry.feedback}
                              onChange={(e) =>
                                setManualScores((prev) => ({
                                  ...prev,
                                  [detail.questionId]: {
                                    ...entry,
                                    feedback: e.target.value,
                                  },
                                }))
                              }
                              placeholder="VD: Lập luận chặt chẽ, chú ý điều kiện xác định..."
                              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                            />
                          </div>
                        </div>
                      );
                    })}

                  {gradeError && (
                    <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl px-3.5 py-2">
                      {gradeError}
                    </p>
                  )}
                </div>

                {/* Footer actions */}
                <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2 bg-slate-50 dark:bg-slate-950">
                  <button
                    type="button"
                    disabled={isSavingGrade}
                    onClick={() => void handleSaveManualGrades(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    {isSavingGrade ? 'Đang lưu...' : 'Lưu điểm'}
                  </button>
                  <button
                    type="button"
                    disabled={isSavingGrade}
                    onClick={() => void handleSaveManualGrades(true)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Lưu điểm &amp; Chuyển sang học sinh tiếp theo</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
interface ExamItemAnalysisRow {
  questionId: string;
  order: number;
  prompt: string;
  answeredCount: number;
  wrongRate: number;
  traps: Array<{ label: string; count: number; students: string[] }>;
  subItems: Array<{ label: string; count: number }>;
}

function ExamItemAnalysisPanel({
  examId,
  adminToken,
}: {
  examId: string;
  adminToken: string | null;
}) {
  const [items, setItems] = useState<ExamItemAnalysisRow[]>([]);

  useEffect(() => {
    if (!adminToken || !examId) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`/api/exams/${encodeURIComponent(examId)}/item-analysis`, {
          headers: authHeaders(adminToken),
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { items?: ExamItemAnalysisRow[] };
        setItems(data.items ?? []);
      } catch {
        if (!cancelled) setItems([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [examId, adminToken]);

  const topMissed = items.filter((item) => item.answeredCount > 0 && item.wrongRate > 0).slice(0, 6);
  if (topMissed.length === 0) return null;

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
          Câu sai nhiều nhất để chữa đầu giờ
        </h3>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Xếp theo tỷ lệ sai giảm dần
        </span>
      </div>

      <div className="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
        {topMissed.map((item) => (
          <div key={item.questionId} className="py-2.5 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                Câu {item.order}
              </span>
              <span className="font-mono font-semibold text-red-600 dark:text-red-400 tabular-nums">
                Sai {item.wrongRate}% ({item.answeredCount} bài)
              </span>
            </div>
            <div className="text-slate-700 dark:text-slate-300 line-clamp-2">
              <MathText text={item.prompt} />
            </div>
            {item.traps[0] && (
              <p className="text-amber-700 dark:text-amber-300">
                Chọn nhầm nhiều: {item.traps[0].label} ({item.traps[0].students.join(', ')})
              </p>
            )}
            {item.subItems.length > 0 && (
              <p className="text-slate-500 dark:text-slate-400">
                Ý đúng/sai hay vấp: {item.subItems.map((s) => `${s.label} (${s.count})`).join(' · ')}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
