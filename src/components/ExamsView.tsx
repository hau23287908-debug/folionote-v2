import { useMemo, useState } from 'react';
import {
  Check,
  Eye,
  GraduationCap,
  Link2,
  Lock,
  Play,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  AuthRole,
  Exam,
  ExamAttempt,
  QuestionType,
  StudentSessionUser,
} from '../types/app';
import { authHeaders } from '../utils/authFetch';
import { getQuestionType } from '../utils/examGrading';
import { ExamRunner } from './ExamRunner';

interface ExamsViewProps {
  exams: Exam[];
  role: AuthRole;
  student?: StudentSessionUser | null;
  authToken?: string | null;
  selectedExamId: string | null;
  onSelectExam: (examId: string | null) => void;
  onOpenCreateExam: () => void;
  onOpenStudentLogin: () => void;
  onDeleteExam: (examId: string) => void;
  onAttemptSaved: (examId: string, attempt: ExamAttempt) => void;
}

function formatDateVi(iso: string): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function summarizeQuestionTypes(exam: Exam): string {
  const counts: Record<QuestionType, number> = {
    trac_nghiem: 0,
    dung_sai: 0,
    tra_loi_ngan: 0,
    tu_luan: 0,
  };
  for (const q of exam.questions) {
    counts[getQuestionType(q)] += 1;
  }
  const parts: string[] = [];
  if (counts.trac_nghiem > 0) parts.push(`${counts.trac_nghiem} TN`);
  if (counts.dung_sai > 0) parts.push(`${counts.dung_sai} Đ/S`);
  if (counts.tra_loi_ngan > 0) parts.push(`${counts.tra_loi_ngan} TL ngắn`);
  if (counts.tu_luan > 0) parts.push(`${counts.tu_luan} Tự luận`);
  return parts.join(' · ');
}

export function ExamsView({
  exams,
  role,
  student,
  authToken,
  selectedExamId,
  onSelectExam,
  onOpenCreateExam,
  onOpenStudentLogin,
  onDeleteExam,
  onAttemptSaved,
}: ExamsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [durationFilter, setDurationFilter] = useState('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedAttemptsId, setExpandedAttemptsId] = useState<string | null>(null);
  const [reviewState, setReviewState] = useState<{
    exam: Exam;
    attempt: ExamAttempt;
  } | null>(null);
  const [loadingReviewId, setLoadingReviewId] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState('');

  const isAdmin = role === 'admin' || role === 'teacher';
  const isStudent = role === 'student' && Boolean(student);
  const isAuthenticated = (isAdmin || isStudent) && Boolean(authToken);

  const activeExam = useMemo(
    () => (selectedExamId ? exams.find((e) => e.id === selectedExamId) ?? null : null),
    [exams, selectedExamId],
  );

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(exams.map((e) => e.subject).filter(Boolean)));
    return unique.sort((a, b) => a.localeCompare(b, 'vi'));
  }, [exams]);

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exams.filter((exam) => {
      if (subjectFilter !== 'ALL' && exam.subject !== subjectFilter) return false;

      // Lọc theo cấp độ / quy mô đề
      const qCount = exam.questions.length;
      const textBlob = `${exam.title} ${exam.description}`.toLowerCase();
      if (levelFilter === 'CO_BAN' && qCount > 15 && !textBlob.includes('cơ bản')) return false;
      if (
        levelFilter === 'NANG_CAO' &&
        qCount <= 15 &&
        !textBlob.includes('nâng cao') &&
        !textBlob.includes('chuyên')
      ) {
        return false;
      }
      if (
        levelFilter === 'THI_THU' &&
        qCount < 25 &&
        !textBlob.includes('thi thử') &&
        !textBlob.includes('học kỳ')
      ) {
        return false;
      }

      // Lọc theo thời gian làm bài
      const mins = exam.durationMinutes;
      if (durationFilter === 'SHORT' && mins > 15) return false;
      if (durationFilter === 'MEDIUM' && (mins <= 15 || mins > 45)) return false;
      if (durationFilter === 'LONG' && mins <= 45) return false;

      if (q) {
        const hay = `${exam.title} ${exam.subject} ${exam.description} ${exam.authorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [exams, searchQuery, subjectFilter, levelFilter, durationFilter]);

  if (reviewState) {
    return (
      <ExamRunner
        exam={reviewState.exam}
        role={role}
        authToken={authToken}
        studentUser={student}
        initialReviewAttempt={reviewState.attempt}
        onBack={() => {
          setReviewState(null);
          onSelectExam(null);
        }}
        onRequireLogin={onOpenStudentLogin}
        onAttemptSaved={onAttemptSaved}
      />
    );
  }

  if (activeExam) {
    return (
      <ExamRunner
        exam={activeExam}
        role={role}
        authToken={authToken}
        studentUser={student}
        onBack={() => onSelectExam(null)}
        onRequireLogin={onOpenStudentLogin}
        onAttemptSaved={onAttemptSaved}
      />
    );
  }

  const handleStartExamClick = (examId: string) => {
    if (!isAuthenticated) {
      onOpenStudentLogin();
      return;
    }
    onSelectExam(examId);
  };

  const handleReviewAttempt = async (examId: string, attemptId: string) => {
    if (!authToken) {
      onOpenStudentLogin();
      return;
    }
    setReviewError('');
    setLoadingReviewId(attemptId);
    try {
      const res = await fetch(
        `/api/exams/${encodeURIComponent(examId)}/attempts/${encodeURIComponent(attemptId)}/review`,
        { headers: authHeaders(authToken) },
      );
      const data = (await res.json()) as {
        exam?: Exam;
        attempt?: ExamAttempt;
        error?: string;
      };
      if (!res.ok || !data.exam || !data.attempt) {
        throw new Error(data.error || 'Không thể tải bài làm đã nộp để xem lại.');
      }
      setReviewState({ exam: data.exam, attempt: data.attempt });
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Lỗi tải bài xem lại.');
    } finally {
      setLoadingReviewId(null);
    }
  };

  const handleCopyShareLink = async (examId: string) => {
    const url = `${window.location.origin}/?exam=${encodeURIComponent(examId)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard permission restrictions
    }
    setCopiedId(examId);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === examId ? null : prev));
    }, 2000);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    subjectFilter !== 'ALL' ||
    levelFilter !== 'ALL' ||
    durationFilter !== 'ALL';

  const resetAllFilters = () => {
    setSearchQuery('');
    setSubjectFilter('ALL');
    setLevelFilter('ALL');
    setDurationFilter('ALL');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Ngân hàng Đề thi online trực tuyến · Hỗ trợ 4 dạng câu hỏi &amp; LaTeX
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
            Đề thi online
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            {isAdmin
              ? 'Tạo mới, phân quyền mã lớp, chia sẻ đề thi với 4 dạng câu hỏi và theo dõi kết quả học sinh.'
              : isStudent
                ? 'Chọn đề thi bên dưới để làm bài trực tiếp, đồng bộ thời gian máy chủ, lưu nháp tự động và xem lại lời giải sau khi nộp.'
                : 'Chỉ tài khoản học sinh hoặc Quản trị viên mới được phép vào phòng thi online. Vui lòng đăng nhập để bắt đầu làm bài.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {!isAuthenticated && (
            <button
              type="button"
              onClick={onOpenStudentLogin}
              className="px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              Đăng nhập Học sinh để làm bài
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenCreateExam}
              className="px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Tạo đề thi online
            </button>
          )}
        </div>
      </div>

      {/* Account notice for guests */}
      {!isAuthenticated && (
        <div className="bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
            <span>
              Hệ thống yêu cầu đăng nhập tài khoản học sinh được cấp mới được phép làm bài thi online và lưu bảng điểm.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenStudentLogin}
            className="font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Đăng nhập ngay
          </button>
        </div>
      )}

      {/* Student identity strip */}
      {isStudent && student && (
        <div className="bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
            <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span>
              Tài khoản học sinh: <strong>{student.fullName}</strong> ({student.username}
              {student.className ? ` · Lớp ${student.className}` : ''})
            </span>
          </div>
          <span className="text-slate-600 dark:text-slate-400">
            Tự động lưu nháp khi đang thi · Xem lại bài và lời giải sau khi nộp
          </span>
        </div>
      )}

      {reviewError && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2.5">
          {reviewError}
        </p>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Lọc theo môn học">
            <button
              type="button"
              onClick={() => setSubjectFilter('ALL')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                subjectFilter === 'ALL'
                  ? 'border-slate-900 dark:border-blue-500 bg-slate-900 dark:bg-blue-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Tất cả môn ({exams.length})
            </button>
            {subjects.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  subjectFilter === sub
                    ? 'border-slate-900 dark:border-blue-500 bg-slate-900 dark:bg-blue-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="exam-search-input" className="sr-only">
              Tìm đề thi theo tên hoặc môn học
            </label>
            <input
              id="exam-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm đề thi, môn học, giáo viên..."
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {/* Bộ lọc bổ sung: Cấp độ & Thời gian làm bài */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Lọc theo cấp độ"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 cursor-pointer"
          >
            <option value="ALL">Cấp độ: Tất cả</option>
            <option value="CO_BAN">Cơ bản / Luyện nhanh (≤ 15 câu)</option>
            <option value="NANG_CAO">Vận dụng / Nâng cao (&gt; 15 câu)</option>
            <option value="THI_THU">Đề thi thử / Học kỳ (≥ 25 câu)</option>
          </select>

          <select
            aria-label="Lọc theo thời gian làm bài"
            value={durationFilter}
            onChange={(e) => setDurationFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 cursor-pointer"
          >
            <option value="ALL">Thời gian: Tất cả</option>
            <option value="SHORT">Nhanh (≤ 15 phút)</option>
            <option value="MEDIUM">Trung bình (16 – 45 phút)</option>
            <option value="LONG">Dài (&gt; 45 phút)</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-2.5 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Xóa bộ lọc ({filteredExams.length}/{exams.length})
            </button>
          )}
        </div>
      </div>

      {/* Exam list */}
      {filteredExams.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center flex flex-col items-center gap-3">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            Chưa có đề thi nào khớp với bộ lọc hiện tại.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isAdmin
              ? 'Thử xóa từ khóa tìm kiếm hoặc tạo một đề thi mới lên hệ thống.'
              : 'Thử xóa bộ lọc hoặc chọn môn học khác.'}
          </p>
          <div className="flex items-center gap-3 mt-1">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Hiển thị tất cả đề
              </button>
            ) : null}
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenCreateExam}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                Tạo đề thi mới
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredExams.map((exam) => {
            const isCopied = copiedId === exam.id;
            const showAttempts = isAdmin && expandedAttemptsId === exam.id;
            const totalAttemptCount = exam.attemptCount ?? exam.attempts.length;
            const typeSummary = summarizeQuestionTypes(exam);
            const myLatestAttempt = isStudent && exam.attempts.length > 0 ? exam.attempts[0] : null;
            return (
              <article
                key={exam.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      {exam.subject} · {exam.questions.length} câu hỏi · {exam.durationMinutes} phút
                      {exam.requiresClassCode ? ' · Yêu cầu mã lớp' : ''}
                    </span>
                    <span>{formatDateVi(exam.createdAt)}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {exam.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {exam.description}
                  </p>
                  {typeSummary && (
                    <p className="text-xs text-blue-700 dark:text-blue-400 font-medium tabular-nums">
                      Cấu trúc: {typeSummary}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-400 pt-0.5 tabular-nums">
                    Người tạo:{' '}
                    <span className="text-slate-700 dark:text-slate-200 font-medium">
                      {exam.authorName}
                    </span>{' '}
                    · {totalAttemptCount} lượt đã làm
                    {isAdmin && exam.classCode ? ` · Mã lớp: ${exam.classCode}` : ''}
                  </p>
                  {myLatestAttempt && (
                    <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium tabular-nums pt-0.5">
                      Bài nộp gần nhất của bạn: {myLatestAttempt.score}/{myLatestAttempt.total}đ (
                      {myLatestAttempt.percentage}%)
                      {myLatestAttempt.gradingStatus === 'pending_manual'
                        ? ' · Đang chờ giáo viên chấm tự luận'
                        : ''}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartExamClick(exam.id)}
                        className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {isAuthenticated ? (
                          <>
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            Làm bài ngay
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                            Đăng nhập để làm bài
                          </>
                        )}
                      </button>
                      {myLatestAttempt && (
                        <button
                          type="button"
                          disabled={loadingReviewId === myLatestAttempt.id}
                          onClick={() => void handleReviewAttempt(exam.id, myLatestAttempt.id)}
                          className="px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          {loadingReviewId === myLatestAttempt.id ? 'Đang mở...' : 'Xem lại bài & Lời giải'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleCopyShareLink(exam.id)}
                        className="px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            Đã chép link
                          </>
                        ) : (
                          <>
                            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Chia sẻ link
                          </>
                        )}
                      </button>
                      {isAdmin && exam.attempts.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedAttemptsId(showAttempts ? null : exam.id)
                          }
                          className="px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer tabular-nums"
                        >
                          <Users className="w-3.5 h-3.5" aria-hidden="true" />
                          Kết quả ({exam.attempts.length})
                        </button>
                      )}
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onDeleteExam(exam.id)}
                        aria-label={`Xóa đề ${exam.title}`}
                        className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {showAttempts && exam.attempts.length > 0 && (
                    <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-col gap-2">
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Lượt làm bài gần đây
                      </p>
                      <ul className="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
                        {exam.attempts.slice(0, 5).map((att) => (
                          <li
                            key={att.id}
                            className="py-1.5 flex items-center justify-between gap-3 tabular-nums"
                          >
                            <span className="text-slate-800 dark:text-slate-200 font-medium truncate">
                              {att.studentName}
                              {att.studentClassName ? ` (${att.studentClassName})` : ''}
                              {att.gradingStatus === 'pending_manual' && (
                                <span className="ml-2 text-amber-700 dark:text-amber-400 font-normal">
                                  · Chờ chấm tự luận
                                </span>
                              )}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-slate-600 dark:text-slate-400">
                                {att.score}/{att.total}đ ({att.percentage}%)
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleReviewAttempt(exam.id, att.id)}
                                className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                Xem bài
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
