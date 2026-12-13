import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  ImagePlus,
  Lock,
  Maximize2,
  RotateCcw,
  ShieldAlert,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Cell, Pie, PieChart, Tooltip } from 'recharts';
import type {
  AuthRole,
  Exam,
  ExamAttempt,
  ExamQuestion,
  ExamStartSession,
  QuestionAttemptDetail,
  QuestionSubmissionPayload,
  StudentSessionUser,
} from '../types/app';
import { authHeaders } from '../utils/authFetch';
import { getQuestionMaxPoints, getQuestionType } from '../utils/examGrading';
import { uploadImageAsset } from '../utils/imageUpload';
import { MathText } from './MathText';

interface ExamRunnerProps {
  exam: Exam;
  role: AuthRole;
  authToken?: string | null;
  studentUser?: StudentSessionUser | null;
  initialReviewAttempt?: ExamAttempt | null;
  onBack: () => void;
  onRequireLogin?: () => void;
  onAttemptSaved: (examId: string, attempt: ExamAttempt) => void;
}

interface SubmitResult {
  attempt: ExamAttempt;
  result: {
    score: number;
    total: number;
    percentage: number;
    hasPendingManual?: boolean;
    details: QuestionAttemptDetail[];
  };
}

interface StoredExamDraft {
  answers: Record<string, QuestionSubmissionPayload>;
  markedReview: Record<string, boolean>;
  questionOrder: string[];
  optionOrders: Record<string, string[]>;
  tabSwitchCount: number;
  classCode?: string;
}

function shuffleIds(ids: string[]): string[] {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatCountdown(secondsLeft: number): string {
  const safe = Math.max(0, Math.floor(secondsLeft));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function isQuestionAnswered(
  qType: ReturnType<typeof getQuestionType>,
  payload?: QuestionSubmissionPayload,
): boolean {
  if (!payload) return false;
  if (qType === 'trac_nghiem') return Boolean(payload.selectedOptionId);
  if (qType === 'dung_sai') {
    const tf = payload.trueFalseSelections ?? {};
    return Object.values(tf).some((v) => typeof v === 'boolean');
  }
  if (qType === 'tra_loi_ngan') return Boolean(payload.shortAnswerText?.trim());
  if (qType === 'tu_luan') return Boolean(payload.essayImageUrls && payload.essayImageUrls.length > 0);
  return false;
}

function buildResultFromAttempt(attempt: ExamAttempt): SubmitResult {
  return {
    attempt,
    result: {
      score: attempt.score,
      total: attempt.total,
      percentage: attempt.percentage,
      hasPendingManual: attempt.gradingStatus === 'pending_manual',
      details: attempt.details ?? [],
    },
  };
}

function hydrateAnswersFromAttempt(attempt: ExamAttempt): Record<string, QuestionSubmissionPayload> {
  const map: Record<string, QuestionSubmissionPayload> = {};
  for (const d of attempt.details ?? []) {
    map[d.questionId] = {
      loai_cau_hoi: d.loai_cau_hoi,
      ...(d.selectedOptionId ? { selectedOptionId: d.selectedOptionId } : {}),
      ...(d.trueFalseSelections ? { trueFalseSelections: d.trueFalseSelections } : {}),
      ...(d.shortAnswerText ? { shortAnswerText: d.shortAnswerText } : {}),
      ...(d.essayImageUrls ? { essayImageUrls: d.essayImageUrls } : {}),
    };
  }
  return map;
}
export function ExamRunner({
  exam,
  role,
  authToken = null,
  studentUser = null,
  initialReviewAttempt = null,
  onBack,
  onRequireLogin,
  onAttemptSaved,
}: ExamRunnerProps) {
  const isAuthenticated = (role === 'student' || role === 'admin' || role === 'teacher') && Boolean(authToken);
  const userKey = role === 'admin' ? 'admin' : studentUser?.id || studentUser?.username || 'anon';
  const draftStorageKey = `folionote-draft:${exam.id}:${userKey}`;
  const maxTabSwitches = Math.max(1, exam.maxTabSwitches ?? 3);

  const [classCodeInput, setClassCodeInput] = useState('');
  const [verifiedClassCode, setVerifiedClassCode] = useState('');
  const [needsClassCodeGate, setNeedsClassCodeGate] = useState(
    Boolean(exam.requiresClassCode && role !== 'admin' && role !== 'teacher' && !initialReviewAttempt),
  );
  const [startError, setStartError] = useState('');
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [serverSession, setServerSession] = useState<ExamStartSession | null>(null);
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);

  const [questionOrder, setQuestionOrder] = useState<string[]>(() =>
    exam.questions.map((q) => q.id),
  );
  const [optionOrders, setOptionOrders] = useState<Record<string, string[]>>({});
  const [answers, setAnswers] = useState<Record<string, QuestionSubmissionPayload>>(() =>
    initialReviewAttempt ? hydrateAnswersFromAttempt(initialReviewAttempt) : {},
  );
  const [markedReview, setMarkedReview] = useState<Record<string, boolean>>({});
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [tabWarningBanner, setTabWarningBanner] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [uploadingQuestionId, setUploadingQuestionId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState<SubmitResult | null>(() =>
    initialReviewAttempt ? buildResultFromAttempt(initialReviewAttempt) : null,
  );
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  const [reportingQuestionId, setReportingQuestionId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportMessage, setReportMessage] = useState('');

  const isPickingEssayFileRef = useRef(false);
  const pickerTimeoutRef = useRef<number | null>(null);
  const lastTabEventAtRef = useRef(0);
  const autoSubmitTriggeredRef = useRef(false);
  const latestAnswersRef = useRef(answers);

  useEffect(() => {
    latestAnswersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen browser blocks
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !authToken || submitted || needsClassCodeGate) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`/api/exams/${encodeURIComponent(exam.id)}/draft`, {
          headers: authHeaders(authToken),
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          answers?: Record<string, QuestionSubmissionPayload> | null;
        };
        if (data.answers && Object.keys(data.answers).length > 0) {
          setAnswers((prev) =>
            Object.keys(prev).length > 0 ? prev : (data.answers ?? prev),
          );
        }
      } catch {
        // Ignore transient errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [exam.id, authToken, isAuthenticated, submitted, needsClassCodeGate]);

  useEffect(() => {
    if (!isAuthenticated || !authToken || submitted || needsClassCodeGate || !serverSession) {
      return;
    }
    const timer = window.setInterval(() => {
      const snapshot = latestAnswersRef.current;
      if (Object.keys(snapshot).length === 0) return;
      void fetch(`/api/exams/${encodeURIComponent(exam.id)}/draft`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(authToken),
        },
        body: JSON.stringify({ answers: snapshot }),
      }).catch(() => {});
    }, 25000);
    return () => window.clearInterval(timer);
  }, [exam.id, authToken, isAuthenticated, submitted, needsClassCodeGate, serverSession]);

  const initOrderAndDraft = useCallback(
    (restoreDraft: boolean) => {
      if (restoreDraft) {
        try {
          const raw = window.localStorage.getItem(draftStorageKey);
          if (raw) {
            const parsed = JSON.parse(raw) as Partial<StoredExamDraft>;
            const validIds = new Set(exam.questions.map((q) => q.id));
            const restoredOrder =
              Array.isArray(parsed.questionOrder) &&
              parsed.questionOrder.length === exam.questions.length &&
              parsed.questionOrder.every((id) => validIds.has(id))
                ? parsed.questionOrder
                : exam.questions.map((q) => q.id);
            setQuestionOrder(restoredOrder);
            setOptionOrders(parsed.optionOrders ?? {});
            setAnswers(parsed.answers ?? {});
            setMarkedReview(parsed.markedReview ?? {});
            setTabSwitchCount(Number(parsed.tabSwitchCount) || 0);
            if (parsed.classCode) {
              setClassCodeInput(parsed.classCode);
              setVerifiedClassCode(parsed.classCode);
            }
            return;
          }
        } catch {
          // Ignore malformed local draft
        }
      }
      const shouldShuffleQuestions = exam.shuffleQuestions !== false;
      const shouldShuffleOptions = exam.shuffleOptions !== false;
      const ids = exam.questions.map((q) => q.id);
      setQuestionOrder(shouldShuffleQuestions ? shuffleIds(ids) : ids);
      const optMap: Record<string, string[]> = {};
      for (const q of exam.questions) {
        if (getQuestionType(q) === 'trac_nghiem') {
          const optIds = (q.options ?? []).map((o) => o.id);
          optMap[q.id] = shouldShuffleOptions ? shuffleIds(optIds) : optIds;
        }
      }
      setOptionOrders(optMap);
      setAnswers({});
      setMarkedReview({});
      setTabSwitchCount(0);
    },
    [draftStorageKey, exam.questions, exam.shuffleOptions, exam.shuffleQuestions],
  );
  const startServerExamSession = useCallback(
    async (providedCode: string, restart = false) => {
      if (!authToken) return;
      setStartError('');
      setIsStartingSession(true);
      try {
        const res = await fetch(`/api/exams/${encodeURIComponent(exam.id)}/start`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders(authToken),
          },
          body: JSON.stringify({
            ...(providedCode.trim() ? { classCode: providedCode.trim().toUpperCase() } : {}),
            ...(restart ? { restart: true } : {}),
          }),
        });
        const data = (await res.json()) as {
          session?: ExamStartSession;
          error?: string;
          code?: string;
        };
        if (!res.ok || !data.session) {
          if (data.code === 'INVALID_CLASS_CODE') {
            setNeedsClassCodeGate(true);
          }
          throw new Error(data.error || 'Không thể bắt đầu phiên làm bài thi.');
        }
        const offset = Date.parse(data.session.serverNow) - Date.now();
        setClockOffsetMs(Number.isFinite(offset) ? offset : 0);
        setServerSession(data.session);
        setSecondsLeft(data.session.remainingSeconds);
        setVerifiedClassCode(providedCode.trim().toUpperCase());
        setNeedsClassCodeGate(false);
      } catch (err) {
        setStartError(err instanceof Error ? err.message : 'Lỗi kết nối máy chủ đề thi.');
      } finally {
        setIsStartingSession(false);
      }
    },
    [authToken, exam.id],
  );

  useEffect(() => {
    autoSubmitTriggeredRef.current = false;
    setTabWarningBanner('');
    setSubmitError('');
    setUploadError('');
    setStartError('');
    setExpandedSolutions({});
    if (initialReviewAttempt) {
      setSubmitted(buildResultFromAttempt(initialReviewAttempt));
      setAnswers(hydrateAnswersFromAttempt(initialReviewAttempt));
      setQuestionOrder(exam.questions.map((q) => q.id));
      setOptionOrders({});
      setNeedsClassCodeGate(false);
      setServerSession(null);
      return;
    }
    setSubmitted(null);
    if (!isAuthenticated) return;
    initOrderAndDraft(true);
    let cachedCode = '';
    try {
      const raw = window.localStorage.getItem(draftStorageKey);
      if (raw) {
        cachedCode = (JSON.parse(raw) as Partial<StoredExamDraft>).classCode ?? '';
      }
    } catch {
      cachedCode = '';
    }
    if (exam.requiresClassCode && role !== 'admin' && role !== 'teacher' && !cachedCode) {
      setNeedsClassCodeGate(true);
      setServerSession(null);
    } else {
      setNeedsClassCodeGate(false);
      void startServerExamSession(cachedCode, false);
    }
  }, [
    exam.id,
    exam.requiresClassCode,
    role,
    isAuthenticated,
    initialReviewAttempt,
    draftStorageKey,
    initOrderAndDraft,
    startServerExamSession,
    exam.questions,
  ]);

  useEffect(() => {
    if (!isAuthenticated || submitted || needsClassCodeGate) return;
    try {
      const draft: StoredExamDraft = {
        answers,
        markedReview,
        questionOrder,
        optionOrders,
        tabSwitchCount,
        ...(verifiedClassCode ? { classCode: verifiedClassCode } : {}),
      };
      window.localStorage.setItem(draftStorageKey, JSON.stringify(draft));
    } catch {
      // Ignore storage quota warnings
    }
  }, [
    answers,
    markedReview,
    questionOrder,
    optionOrders,
    tabSwitchCount,
    verifiedClassCode,
    isAuthenticated,
    submitted,
    needsClassCodeGate,
    draftStorageKey,
  ]);

  const orderedQuestions = useMemo(() => {
    const byId = new Map(exam.questions.map((q) => [q.id, q]));
    const list: ExamQuestion[] = [];
    for (const id of questionOrder) {
      const q = byId.get(id);
      if (q) list.push(q);
    }
    for (const q of exam.questions) {
      if (!questionOrder.includes(q.id)) list.push(q);
    }
    return list;
  }, [exam.questions, questionOrder]);

  const handleSubmitExam = useCallback(
    async (reason: 'manual' | 'timeout' | 'tab_limit' = 'manual') => {
      if (isSubmitting || submitted || !isAuthenticated || !authToken) return;
      setSubmitError('');
      setIsSubmitting(true);
      try {
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {});
        }
        const res = await fetch(`/api/exams/${encodeURIComponent(exam.id)}/submit`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders(authToken),
          },
          body: JSON.stringify({
            studentName: studentUser?.fullName || (role === 'admin' ? 'Quản trị viên (Thi thử)' : 'Học sinh'),
            ...(verifiedClassCode ? { classCode: verifiedClassCode } : {}),
            tabSwitchCount,
            autoSubmittedReason: reason,
            answers,
          }),
        });
        const data = (await res.json()) as SubmitResult & { error?: string };
        if (!res.ok || !data.result) {
          throw new Error(data.error || 'Không thể nộp bài thi.');
        }
        try {
          window.localStorage.removeItem(draftStorageKey);
        } catch {
          // Ignore storage error
        }
        setSubmitted(data);
        onAttemptSaved(exam.id, data.attempt);
      } catch (err) {
        autoSubmitTriggeredRef.current = false;
        setSubmitError(err instanceof Error ? err.message : 'Lỗi khi nộp bài thi.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      isSubmitting,
      submitted,
      isAuthenticated,
      authToken,
      exam.id,
      studentUser?.fullName,
      role,
      verifiedClassCode,
      tabSwitchCount,
      answers,
      draftStorageKey,
      onAttemptSaved,
    ],
  );

  useEffect(() => {
    if (!isAuthenticated || submitted || needsClassCodeGate || !serverSession) return;
    const expiresAtMs = Date.parse(serverSession.expiresAt);
    if (!Number.isFinite(expiresAtMs)) return;
    const tick = () => {
      const syncedNow = Date.now() + clockOffsetMs;
      const left = Math.max(0, Math.floor((expiresAtMs - syncedNow) / 1000));
      setSecondsLeft(left);
      if (left <= 0 && !autoSubmitTriggeredRef.current) {
        autoSubmitTriggeredRef.current = true;
        void handleSubmitExam('timeout');
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [isAuthenticated, submitted, needsClassCodeGate, serverSession, clockOffsetMs, handleSubmitExam]);

  useEffect(() => {
    if (!isAuthenticated || submitted || needsClassCodeGate || !serverSession) return;
    const recordSwitch = () => {
      if (isPickingEssayFileRef.current) return;
      const now = Date.now();
      if (now - lastTabEventAtRef.current < 1500) return;
      lastTabEventAtRef.current = now;
      setTabSwitchCount((prev) => {
        const next = prev + 1;
        setTabWarningBanner(
          next >= maxTabSwitches
            ? `Bạn đã chuyển tab/rời màn hình ${next}/${maxTabSwitches} lần. Hệ thống tự động nộp bài.`
            : `Cảnh báo chống gian lận: Bạn vừa rời khỏi màn hình thi (${next}/${maxTabSwitches} lần). Nếu vượt quá ${maxTabSwitches} lần, hệ thống sẽ tự động nộp bài.`,
        );
        if (next >= maxTabSwitches && !autoSubmitTriggeredRef.current) {
          autoSubmitTriggeredRef.current = true;
          void handleSubmitExam('tab_limit');
        }
        return next;
      });
    };
    const onVisibility = () => {
      if (document.hidden) recordSwitch();
    };
    const onBlur = () => {
      recordSwitch();
    };
    const onFocus = () => {
      if (isPickingEssayFileRef.current) {
        window.setTimeout(() => {
          isPickingEssayFileRef.current = false;
        }, 800);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, [isAuthenticated, submitted, needsClassCodeGate, serverSession, maxTabSwitches, handleSubmitExam]);

  const markPickingEssayFile = () => {
    isPickingEssayFileRef.current = true;
    if (pickerTimeoutRef.current) window.clearTimeout(pickerTimeoutRef.current);
    pickerTimeoutRef.current = window.setTimeout(() => {
      isPickingEssayFileRef.current = false;
    }, 20000);
  };

  const answeredCount = orderedQuestions.filter((q) =>
    isQuestionAnswered(getQuestionType(q), answers[q.id]),
  ).length;
  const markedCount = Object.values(markedReview).filter(Boolean).length;

  const handleSelectOption = (questionId: string, optionId: string) => {
    if (submitted) return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { ...prev[questionId], loai_cau_hoi: 'trac_nghiem', selectedOptionId: optionId },
    }));
  };

  const handleSelectTrueFalse = (questionId: string, itemId: string, value: boolean) => {
    if (submitted) return;
    setAnswers((prev) => {
      const current = prev[questionId] ?? {};
      return {
        ...prev,
        [questionId]: {
          ...current,
          loai_cau_hoi: 'dung_sai',
          trueFalseSelections: {
            ...(current.trueFalseSelections ?? {}),
            [itemId]: value,
          },
        },
      };
    });
  };

  const handleShortAnswerChange = (questionId: string, text: string) => {
    if (submitted) return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { ...prev[questionId], loai_cau_hoi: 'tra_loi_ngan', shortAnswerText: text },
    }));
  };

  const handleUploadEssayPhoto = async (questionId: string, files: FileList | null) => {
    isPickingEssayFileRef.current = false;
    if (!files || files.length === 0 || submitted) return;
    setUploadError('');
    setUploadingQuestionId(questionId);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files).slice(0, 4)) {
        const url = await uploadImageAsset(file, '/api/uploads/essay-image', authToken);
        uploadedUrls.push(url);
      }
      setAnswers((prev) => {
        const existing = prev[questionId]?.essayImageUrls ?? [];
        return {
          ...prev,
          [questionId]: {
            ...prev[questionId],
            loai_cau_hoi: 'tu_luan',
            essayImageUrls: [...existing, ...uploadedUrls].slice(0, 6),
          },
        };
      });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Không thể tải ảnh bài làm lên máy chủ.',
      );
    } finally {
      setUploadingQuestionId(null);
    }
  };

  const handleRemoveEssayPhoto = (questionId: string, urlToRemove: string) => {
    if (submitted) return;
    setAnswers((prev) => {
      const current = prev[questionId]?.essayImageUrls ?? [];
      return {
        ...prev,
        [questionId]: {
          ...prev[questionId],
          loai_cau_hoi: 'tu_luan',
          essayImageUrls: current.filter((u) => u !== urlToRemove),
        },
      };
    });
  };

  const toggleMarkedReview = (questionId: string) => {
    if (submitted) return;
    setMarkedReview((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleRetry = () => {
    autoSubmitTriggeredRef.current = false;
    setSubmitted(null);
    setTabWarningBanner('');
    setSubmitError('');
    setUploadError('');
    try {
      window.localStorage.removeItem(draftStorageKey);
    } catch {
      // Ignore
    }
    initOrderAndDraft(false);
    void startServerExamSession(verifiedClassCode, true);
  };
  const handleSubmitQuestionReport = async (questionId: string, questionIndex: number) => {
    if (!authToken || !reportReason.trim() || reportSubmitting) return;
    setReportSubmitting(true);
    setReportMessage('');
    try {
      const res = await fetch(`/api/exams/${encodeURIComponent(exam.id)}/report-error`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(authToken),
        },
        body: JSON.stringify({
          questionId,
          questionIndex,
          reason: reportReason.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Không thể gửi báo lỗi.');
      setReportMessage(`Đã gửi báo lỗi Câu ${questionIndex} cho giáo viên.`);
      setReportReason('');
      setReportingQuestionId(null);
    } catch (err) {
      setReportMessage(err instanceof Error ? err.message : 'Lỗi gửi báo cáo.');
    } finally {
      setReportSubmitting(false);
    }
  };

  const reviewPieData = useMemo(() => {
    if (!submitted) return [];
    let correct = 0;
    let wrong = 0;
    let pendingOrSkipped = 0;
    for (const d of submitted.result.details) {
      if (d.pendingManualGrade) {
        pendingOrSkipped += 1;
      } else if (d.isCorrect || d.earnedPoints > 0) {
        correct += 1;
      } else {
        const isEmpty =
          (d.loai_cau_hoi === 'trac_nghiem' && !d.selectedOptionId) ||
          (d.loai_cau_hoi === 'tra_loi_ngan' && !d.shortAnswerText) ||
          (d.loai_cau_hoi === 'dung_sai' &&
            Object.values(d.trueFalseSelections ?? {}).every((v) => v === null || v === undefined));
        if (isEmpty) pendingOrSkipped += 1;
        else wrong += 1;
      }
    }
    return [
      { name: 'Đúng', value: correct, color: '#10b981' },
      { name: 'Sai', value: wrong, color: '#ef4444' },
      { name: 'Chờ chấm / Bỏ trống', value: pendingOrSkipped, color: '#f59e0b' },
    ].filter((item) => item.value > 0);
  }, [submitted]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center gap-4 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center">
            <Lock className="w-6 h-6 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Yêu cầu đăng nhập tài khoản để làm bài thi
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Đề thi online <strong className="text-slate-800 dark:text-slate-200">{exam.title}</strong> chỉ dành cho học sinh hoặc Quản trị viên đã được cấp tài khoản trên hệ thống.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {onRequireLogin && (
              <button
                type="button"
                onClick={onRequireLogin}
                className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl cursor-pointer"
              >
                Đăng nhập Tài khoản Học sinh
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl cursor-pointer"
            >
              Quay lại danh sách
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (needsClassCodeGate && !submitted) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-7 flex flex-col gap-5 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                Đề thi yêu cầu mã lớp
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {exam.title} · {exam.subject} · {exam.durationMinutes} phút
              </p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void startServerExamSession(classCodeInput, false);
            }}
            className="flex flex-col gap-3"
          >
            <label htmlFor="exam-class-code-input" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Nhập mã lớp do giáo viên cung cấp để mở đề thi
            </label>
            <input
              id="exam-class-code-input"
              type="text"
              value={classCodeInput}
              onChange={(e) => setClassCodeInput(e.target.value.toUpperCase())}
              placeholder="VD: LOP12A1"
              className="w-full px-3.5 py-2.5 text-sm font-mono uppercase bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            />
            {startError && (
              <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                {startError}
              </p>
            )}
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onBack}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Quay lại
              </button>
              <button
                type="submit"
                disabled={isStartingSession || !classCodeInput.trim()}
                className="px-5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer"
              >
                {isStartingSession ? 'Đang kiểm tra...' : 'Vào phòng thi'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }
  const displayName =
    studentUser?.fullName || (role === 'admin' ? 'Quản trị viên (Thi thử)' : 'Học sinh');
  const isUrgentTime = !submitted && secondsLeft < 300;

  return (
    <div
      onCopy={(e) => {
        if (!submitted && role === 'student') e.preventDefault();
      }}
      onContextMenu={(e) => {
        if (!submitted && role === 'student') e.preventDefault();
      }}
      className={`min-h-screen flex flex-col ${!submitted && role === 'student' ? 'select-none' : ''}`}
    >
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              aria-label="Quay lại danh sách đề thi"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {exam.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
                Thí sinh: <strong className="text-slate-800 dark:text-slate-200">{displayName}</strong>
                {studentUser?.className ? ` · Lớp ${studentUser.className}` : ''} · {exam.subject}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center shrink-0">
            {!submitted ? (
              <div
                aria-live="polite"
                className={`px-4 py-1.5 rounded-xl border text-base sm:text-lg font-mono font-bold inline-flex items-center gap-2 tabular-nums transition-colors ${
                  isUrgentTime
                    ? 'border-red-600 bg-red-600 text-white animate-pulse'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                }`}
              >
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>{formatCountdown(secondsLeft)}</span>
              </div>
            ) : (
              <span className="px-3.5 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Chế độ xem lại bài &amp; lời giải
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!submitted && (
              <button
                type="button"
                onClick={() => void handleToggleFullscreen()}
                title="Bật/Tắt chế độ toàn màn hình tập trung làm bài"
                className="p-2 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl cursor-pointer hidden sm:inline-flex items-center gap-1.5 text-xs font-medium"
              >
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
                <span>{isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}</span>
              </button>
            )}
            {!submitted ? (
              <button
                type="button"
                disabled={isSubmitting || Boolean(uploadingQuestionId)}
                onClick={() => void handleSubmitExam('manual')}
                className="px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl cursor-pointer transition-colors tabular-nums"
              >
                {isSubmitting ? 'Đang nộp...' : `Nộp bài (${answeredCount}/${orderedQuestions.length})`}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRetry}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Làm lại đề
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        {tabWarningBanner && !submitted && (
          <div
            role="alert"
            className="bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 rounded-xl px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200"
          >
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
            <span>{tabWarningBanner}</span>
          </div>
        )}

        {reportMessage && (
          <p className="text-xs text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-xl px-4 py-2.5">
            {reportMessage}
          </p>
        )}

        {uploadError && (
          <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2.5">
            {uploadError}
          </p>
        )}
        {submitted && (
          <section
            aria-live="polite"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-8 flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-700 dark:text-blue-400">
                <span>Kết quả bài làm · {submitted.attempt.studentName}</span>
                {submitted.attempt.autoSubmittedReason === 'timeout' && (
                  <span className="text-amber-700 dark:text-amber-400">· Tự động nộp do hết giờ</span>
                )}
                {submitted.attempt.autoSubmittedReason === 'tab_limit' && (
                  <span className="text-red-600 dark:text-red-400">· Tự động nộp do chuyển màn hình quá giới hạn</span>
                )}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {submitted.result.score}/{submitted.result.total} điểm · {submitted.result.percentage}%
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {submitted.result.hasPendingManual
                  ? 'Các phần Trắc nghiệm, Đúng/Sai và Trả lời ngắn đã chấm tự động. Phần Tự luận nộp ảnh đang chờ giáo viên chấm bổ sung.'
                  : 'Đã hoàn tất chấm điểm. Nhấn “Xem hướng dẫn giải” bên dưới mỗi câu hỏi để đối chiếu lời giải chi tiết.'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50/70 dark:bg-slate-950/60">
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">Trắc nghiệm</span>
                  <strong className="font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                    {submitted.attempt.mcScore ?? 0}đ
                  </strong>
                </div>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50/70 dark:bg-slate-950/60">
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">Đúng / Sai</span>
                  <strong className="font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                    {submitted.attempt.tfScore ?? 0}đ
                  </strong>
                </div>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50/70 dark:bg-slate-950/60">
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">Trả lời ngắn</span>
                  <strong className="font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                    {submitted.attempt.shortScore ?? 0}đ
                  </strong>
                </div>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 bg-slate-50/70 dark:bg-slate-950/60">
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">Tự luận</span>
                  <strong className="font-mono text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                    {submitted.attempt.essayScore ?? 0}đ
                  </strong>
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col items-center justify-center border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6">
              <div className="w-40 h-40 flex items-center justify-center">
                <PieChart width={160} height={160}>
                  <Pie
                    data={reviewPieData}
                    dataKey="value"
                    nameKey="name"
                    cx={80}
                    cy={80}
                    innerRadius={36}
                    outerRadius={62}
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {reviewPieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v} câu`, 'Số lượng']} />
                </PieChart>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                {reviewPieData.map((item) => (
                  <span key={item.name} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}: <strong>{item.value}</strong>
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-col gap-5">
            {orderedQuestions.map((question, qIndex) => {
              const qType = getQuestionType(question);
              const maxPoints = getQuestionMaxPoints(question);
              const currentAns = answers[question.id];
              const detail = submitted?.result.details.find((d) => d.questionId === question.id);
              const isMarked = Boolean(markedReview[question.id]);
              const isSolutionOpen = Boolean(expandedSolutions[question.id]);

              const orderedOptions = (() => {
                const rawOpts = question.options ?? [];
                const order = optionOrders[question.id];
                if (!order || order.length !== rawOpts.length) return rawOpts;
                const byOptId = new Map(rawOpts.map((o) => [o.id, o]));
                return order
                  .map((id, idx) => {
                    const found = byOptId.get(id);
                    return found ? { ...found, displayLabel: String.fromCharCode(65 + idx) } : null;
                  })
                  .filter((o): o is NonNullable<typeof o> => o !== null);
              })();

              let cardBorderClass = 'border-slate-200 dark:border-slate-800';
              if (submitted && detail) {
                cardBorderClass = detail.pendingManualGrade
                  ? 'border-amber-400 dark:border-amber-700'
                  : detail.isCorrect || detail.earnedPoints > 0
                    ? 'border-emerald-400 dark:border-emerald-700'
                    : 'border-red-400 dark:border-red-700';
              } else if (isMarked) {
                cardBorderClass = 'border-amber-400 dark:border-amber-600';
              }

              const typeLabel =
                qType === 'dung_sai'
                  ? 'Đúng / Sai · 1.0đ'
                  : qType === 'tra_loi_ngan'
                    ? `Trả lời ngắn · ${maxPoints}đ`
                    : qType === 'tu_luan'
                      ? `Tự luận nộp ảnh · ${maxPoints}đ`
                      : `Trắc nghiệm · ${maxPoints}đ`;

              const solutionText = detail?.explanation || question.explanation || '';
              const solutionImageUrl = detail?.explanationImageUrl || question.explanationImageUrl;

              return (
                <article
                  key={question.id}
                  id={`exam-question-${qIndex + 1}`}
                  className={`bg-white dark:bg-slate-900 border ${cardBorderClass} rounded-2xl p-5 sm:p-6 flex flex-col gap-4 transition-colors`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5 tabular-nums">
                        Câu {qIndex + 1} · {typeLabel}
                      </p>
                      <h2 className="text-base sm:text-[17px] font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                        <MathText text={question.prompt} />
                      </h2>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!submitted && (
                        <button
                          type="button"
                          onClick={() => toggleMarkedReview(question.id)}
                          aria-pressed={isMarked}
                          className={`px-2.5 py-1 text-xs font-medium rounded-lg border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            isMarked
                              ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                          {isMarked ? 'Đã đánh dấu' : 'Xem lại sau'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setReportingQuestionId((prev) =>
                            prev === question.id ? null : question.id,
                          );
                          setReportReason('');
                        }}
                        title="Báo lỗi đề hoặc đáp án câu này"
                        className="px-2 py-1 text-[11px] font-medium text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Flag className="w-3 h-3" aria-hidden="true" />
                        Báo lỗi
                      </button>
                      {detail && (
                        <span
                          className={`text-xs font-semibold inline-flex items-center gap-1 tabular-nums ${
                            detail.pendingManualGrade
                              ? 'text-amber-700 dark:text-amber-400'
                              : detail.earnedPoints > 0
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {detail.pendingManualGrade ? (
                            'Chờ chấm'
                          ) : detail.earnedPoints > 0 ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              +{detail.earnedPoints}/{detail.maxPoints}đ
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" aria-hidden="true" />
                              0/{detail.maxPoints}đ
                            </>
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  {reportingQuestionId === question.id && (
                    <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-col gap-2">
                      <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Báo lỗi Câu {qIndex + 1} gửi Quản trị viên
                      </label>
                      <div className="flex flex-wrap sm:flex-nowrap gap-2">
                        <input
                          type="text"
                          value={reportReason}
                          onChange={(e) => setReportReason(e.target.value)}
                          placeholder="VD: Hình bị mờ, thiếu dữ kiện hoặc sai đáp án..."
                          className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                        />
                        <button
                          type="button"
                          disabled={reportSubmitting || !reportReason.trim()}
                          onClick={() => void handleSubmitQuestionReport(question.id, qIndex + 1)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer shrink-0"
                        >
                          {reportSubmitting ? 'Đang gửi...' : 'Gửi báo lỗi'}
                        </button>
                      </div>
                    </div>
                  )}
                  {question.imageUrl && (
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/70 dark:bg-slate-950 flex justify-center">
                      <img
                        src={question.imageUrl}
                        alt={`Hình minh họa câu ${qIndex + 1}`}
                        className="max-h-80 w-auto max-w-full rounded-lg object-contain mx-auto"
                      />
                    </div>
                  )}

                  {qType === 'trac_nghiem' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label={`Câu ${qIndex + 1}`}>
                      {orderedOptions.map((opt, oIdx) => {
                        const shownLabel =
                          'displayLabel' in opt ? String(opt.displayLabel) : opt.label || String.fromCharCode(65 + oIdx);
                        const isSelected = currentAns?.selectedOptionId === opt.id;
                        const correctOptId = detail?.correctOptionId ?? question.correctOptionId;
                        const isCorrectOpt = submitted ? correctOptId === opt.id : false;
                        const isWrongSelected = submitted && isSelected && !isCorrectOpt;

                        let stateClasses =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800';
                        if (!submitted && isSelected) {
                          stateClasses =
                            'border-blue-900 dark:border-blue-600 bg-blue-800 dark:bg-blue-700 text-white shadow-xs';
                        } else if (submitted && isCorrectOpt) {
                          stateClasses =
                            'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100';
                        } else if (isWrongSelected) {
                          stateClasses =
                            'border-red-500 bg-red-50 dark:bg-red-950/60 text-red-950 dark:text-red-100';
                        }

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            disabled={Boolean(submitted)}
                            onClick={() => handleSelectOption(question.id, opt.id)}
                            className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors flex items-start gap-3 ${
                              submitted ? 'cursor-default' : 'cursor-pointer'
                            } ${stateClasses}`}
                          >
                            <span
                              className={`w-6 h-6 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 ${
                                !submitted && isSelected
                                  ? 'bg-white/20 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {shownLabel}
                            </span>
                            <span className="flex-1 pt-0.5">
                              <MathText text={opt.text} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {qType === 'dung_sai' && (
                    <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                      {(question.trueFalseItems ?? []).map((item) => {
                        const chosen = currentAns?.trueFalseSelections?.[item.id];
                        const expected = detail?.trueFalseCorrectMap?.[item.id];
                        const hasExpected = typeof expected === 'boolean';
                        const isSubCorrect = hasExpected && chosen === expected;

                        return (
                          <div
                            key={item.id}
                            className={`px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${
                              submitted && hasExpected
                                ? isSubCorrect
                                  ? 'bg-emerald-50/60 dark:bg-emerald-950/30'
                                  : 'bg-red-50/60 dark:bg-red-950/30'
                                : 'bg-white dark:bg-slate-900'
                            }`}
                          >
                            <div className="text-sm text-slate-800 dark:text-slate-200 flex-1 min-w-[200px]">
                              <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 mr-2">
                                {item.label})
                              </span>
                              <MathText text={item.text} />
                              {submitted && hasExpected && (
                                <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                                  (Đáp án đúng: {expected ? 'Đúng' : 'Sai'})
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={Boolean(submitted)}
                                onClick={() => handleSelectTrueFalse(question.id, item.id, true)}
                                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                                  submitted ? 'cursor-default' : 'cursor-pointer'
                                } ${
                                  chosen === true
                                    ? 'border-blue-800 bg-blue-800 text-white'
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                Đúng
                              </button>
                              <button
                                type="button"
                                disabled={Boolean(submitted)}
                                onClick={() => handleSelectTrueFalse(question.id, item.id, false)}
                                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                                  submitted ? 'cursor-default' : 'cursor-pointer'
                                } ${
                                  chosen === false
                                    ? 'border-blue-800 bg-blue-800 text-white'
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                Sai
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      {submitted && detail && (
                        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                          Đúng {detail.trueFalseCorrectCount ?? 0}/{(question.trueFalseItems ?? []).length} ý · Điểm: <strong className="text-slate-900 dark:text-slate-100">{detail.earnedPoints} / 1.0đ</strong>
                        </div>
                      )}
                    </div>
                  )}

{qType === 'tra_loi_ngan' && (
                    <div className="flex flex-col items-center gap-2 bg-slate-50/60 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                      <input
                        id={`short-input-${question.id}`}
                        type="text"
                        disabled={Boolean(submitted)}
                        value={currentAns?.shortAnswerText ?? ''}
                        onChange={(e) => handleShortAnswerChange(question.id, e.target.value)}
                        placeholder="Nhập đáp án (VD: -2.5)"
                        aria-label={`Đáp án trả lời ngắn câu ${qIndex + 1}`}
                        className="w-full max-w-xs px-4 py-3 text-center text-lg font-mono font-semibold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600 disabled:opacity-80"
                      />
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                        Lưu ý: Có thể dùng dấu phẩy (,) hoặc dấu chấm (.) cho số thập phân; hệ thống tự bỏ khoảng trắng thừa.
                      </p>
                      {submitted && detail?.shortAnswerCorrect && (
                        <p className="text-xs text-slate-700 dark:text-slate-300 font-mono">
                          Đáp án chuẩn: <strong className="text-emerald-700 dark:text-emerald-400">{detail.shortAnswerCorrect}</strong>
                        </p>
                      )}
                    </div>
                  )}

                  {qType === 'tu_luan' && (
                    <div className="flex flex-col gap-3">
                      {!submitted && (
                        <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-5 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col items-center text-center gap-3">
                          <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                            {uploadingQuestionId === question.id
                              ? 'Đang nén và tải ảnh bài làm lên máy chủ...'
                              : 'Chạm để chụp ảnh hoặc chọn ảnh bài làm từ thư viện'}
                          </p>
                          <div className="flex flex-wrap items-center justify-center gap-2.5">
                            <label
                              onClick={markPickingEssayFile}
                              className="px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <ImagePlus className="w-4 h-4" aria-hidden="true" />
                              <span>Chọn từ thư viện</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="sr-only"
                                onChange={(e) => {
                                  void handleUploadEssayPhoto(question.id, e.target.files);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            <label
                              onClick={markPickingEssayFile}
                              className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Camera className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                              <span>Chụp ảnh bài làm</span>
                              <input
                                type="file"
                                accept="image/*"
                                capture="environment"
                                className="sr-only"
                                onChange={(e) => {
                                  void handleUploadEssayPhoto(question.id, e.target.files);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      )}
                      {(currentAns?.essayImageUrls ?? detail?.essayImageUrls ?? []).length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {(currentAns?.essayImageUrls ?? detail?.essayImageUrls ?? []).map((url) => (
                            <div
                              key={url}
                              className="relative border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950 p-1.5"
                            >
                              <img
                                src={url}
                                alt="Ảnh bài làm tự luận"
                                className="w-full h-36 object-cover rounded-lg"
                              />
                              {!submitted && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveEssayPhoto(question.id, url)}
                                  className="mt-1.5 w-full py-1 text-[11px] font-medium text-red-600 dark:text-red-400 hover:underline inline-flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                                  Xóa / Chụp lại
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        submitted && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Thí sinh chưa tải ảnh bài làm cho câu tự luận này.
                          </p>
                        )
                      )}
                      {submitted && detail?.manualFeedback && (
                        <div className="text-xs text-blue-900 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-xl px-3.5 py-2.5">
                          <strong>Nhận xét của giáo viên:</strong> {detail.manualFeedback}
                        </div>
                      )}
                    </div>
                  )}
                  {submitted && (solutionText || solutionImageUrl) && (
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSolutions((prev) => ({
                            ...prev,
                            [question.id]: !prev[question.id],
                          }))
                        }
                        aria-expanded={isSolutionOpen}
                        className="w-fit px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {isSolutionOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        Xem hướng dẫn giải
                      </button>
                      {isSolutionOpen && (
                        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {solutionText && (
                            <div>
                              <MathText text={solutionText} />
                            </div>
                          )}
                          {solutionImageUrl && (
                            <img
                              src={solutionImageUrl}
                              alt={`Ảnh lời giải câu ${qIndex + 1}`}
                              className="max-h-72 w-auto max-w-full rounded-lg border border-slate-200 dark:border-slate-800 object-contain"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* RIGHT 30%: STICKY QUESTION NAVIGATOR PANEL */}
          <aside className="lg:col-span-3 lg:sticky lg:top-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Bảng điều hướng câu hỏi
              </span>
              <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                {answeredCount}/{orderedQuestions.length} đã làm
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {orderedQuestions.map((q, idx) => {
                const isAnswered = isQuestionAnswered(getQuestionType(q), answers[q.id]);
                const isMarked = Boolean(markedReview[q.id]);
                const detail = submitted?.result.details.find((d) => d.questionId === q.id);

                let btnClass =
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800';
                if (!submitted && isAnswered) {
                  btnClass = 'border-emerald-600 bg-emerald-600 text-white';
                } else if (detail) {
                  btnClass = detail.pendingManualGrade
                    ? 'border-amber-500 bg-amber-500 text-white'
                    : detail.isCorrect || detail.earnedPoints > 0
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-red-500 bg-red-500 text-white';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      document
                        .getElementById(`exam-question-${idx + 1}`)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                    className={`relative py-2 text-xs font-mono font-semibold rounded-lg border tabular-nums transition-colors cursor-pointer ${btnClass}`}
                  >
                    {idx + 1}
                    {!submitted && isMarked && (
                      <span
                        title="Đã đánh dấu xem lại"
                        className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-white dark:border-slate-900"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              {submitted ? (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-emerald-600 inline-block" /> Đúng
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-red-500 inline-block" /> Sai
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Chờ chấm
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-emerald-600 inline-block" /> Đã làm
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 inline-block" /> Chưa làm
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Xem lại ({markedCount})
                  </span>
                </>
              )}
            </div>

            {!submitted && (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  Chuyển màn hình:
                </span>
                <strong className={tabSwitchCount > 0 ? 'text-amber-700 dark:text-amber-400' : ''}>
                  {tabSwitchCount}/{maxTabSwitches} lần
                </strong>
              </div>
            )}

            {submitError && (
              <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                {submitError}
              </p>
            )}

            {!submitted && (
              <button
                type="button"
                disabled={isSubmitting || Boolean(uploadingQuestionId)}
                onClick={() => void handleSubmitExam('manual')}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Đang chấm điểm...' : `Nộp bài (${answeredCount}/${orderedQuestions.length})`}
              </button>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
