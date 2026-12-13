import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  Copy,
  KeyRound,
  Lock,
  Search,
  Trash2,
  Unlock,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  DailyEvaluationRating,
  Exam,
  StudentAccount,
} from '../types/app';
import { authHeaders } from '../utils/authFetch';

interface StudentAccountsViewProps {
  students: StudentAccount[];
  exams: Exam[];
  adminToken: string | null;
  onStudentCreated: (student: StudentAccount) => void;
  onStudentUpdated: (student: StudentAccount) => void;
  onStudentDeleted: (studentId: string) => void;
  onLaunchExam: (examId: string) => void;
}

const RATING_OPTIONS: Array<{
  id: DailyEvaluationRating;
  label: string;
  badgeClass: string;
}> = [
  {
    id: 'xuat_sac',
    label: 'Xuất sắc',
    badgeClass: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800',
  },
  {
    id: 'tot',
    label: 'Tốt',
    badgeClass: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800',
  },
  {
    id: 'kha',
    label: 'Khá / Ổn định',
    badgeClass: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800',
  },
  {
    id: 'can_co_gang',
    label: 'Cần cố gắng',
    badgeClass: 'text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800',
  },
];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateVi(dateStr: string): string {
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
}

export function StudentAccountsView({
  students,
  exams,
  adminToken,
  onStudentCreated,
  onStudentUpdated,
  onStudentDeleted,
  onLaunchExam,
}: StudentAccountsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    students[0]?.id ?? null,
  );

  // Create student form
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [className, setClassName] = useState('');
  const [notes, setNotes] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [lastCreatedCreds, setLastCreatedCreds] = useState<{
    username: string;
    password: string;
    fullName: string;
  } | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  // Daily evaluation form
  const [evalDate, setEvalDate] = useState(getTodayDateString);
  const [evalRating, setEvalRating] = useState<DailyEvaluationRating>('tot');
  const [evalNote, setEvalNote] = useState('');
  const [isSavingEval, setIsSavingEval] = useState(false);
  const [evalError, setEvalError] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Reset password inline
  const [newPassword, setNewPassword] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  // Safe delete confirmation modal state
  const [studentToDelete, setStudentToDelete] = useState<StudentAccount | null>(null);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');
  const [isDeletingStudent, setIsDeletingStudent] = useState(false);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      `${s.fullName} ${s.username} ${s.className} ${s.notes}`.toLowerCase().includes(q),
    );
  }, [students, searchQuery]);

  const selectedStudent = useMemo(
    () =>
      students.find((s) => s.id === selectedStudentId) ??
      filteredStudents[0] ??
      null,
    [students, filteredStudents, selectedStudentId],
  );

  const studentAttempts = useMemo(() => {
    if (!selectedStudent) return [];
    const list: Array<{
      examId: string;
      examTitle: string;
      subject: string;
      score: number;
      total: number;
      percentage: number;
      submittedAt: string;
      gradingStatus?: string;
    }> = [];
    for (const exam of exams) {
      for (const att of exam.attempts) {
        if (
          att.studentAccountId === selectedStudent.id ||
          (att.studentUsername &&
            att.studentUsername.toLowerCase() === selectedStudent.username.toLowerCase()) ||
          att.studentName.trim().toLowerCase() === selectedStudent.fullName.trim().toLowerCase()
        ) {
          list.push({
            examId: exam.id,
            examTitle: exam.title,
            subject: exam.subject,
            score: att.score,
            total: att.total,
            percentage: att.percentage,
            submittedAt: att.submittedAt,
            gradingStatus: att.gradingStatus,
          });
        }
      }
    }
    return list.sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
    );
  }, [exams, selectedStudent]);

  const displayedEvaluations = useMemo(() => {
    if (!selectedStudent) return [];
    const list = selectedStudent.evaluations ?? [];
    if (!filterDate) return list;
    return list.filter((e) => e.date === filterDate);
  }, [selectedStudent, filterDate]);

  const todayDate = getTodayDateString();
  const todayEvaluatedCount = useMemo(
    () =>
      students.filter((s) => (s.evaluations ?? []).some((e) => e.date === todayDate)).length,
    [students, todayDate],
  );

  const handleCreateStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken || isCreating) return;
    setCreateError('');
    setLastCreatedCreds(null);

    const cleanFullName = fullName.trim();
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanFullName || !cleanUser || cleanPass.length < 6) {
      setCreateError('Vui lòng nhập họ tên, tên đăng nhập (từ 3 ký tự) và mật khẩu (tối thiểu 6 ký tự).');
      return;
    }

    setIsCreating(true);
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify({
          fullName: cleanFullName,
          username: cleanUser,
          password: cleanPass,
          className: className.trim() || 'Lớp ôn luyện',
          notes: notes.trim(),
        }),
      });
      const data = (await res.json()) as { student?: StudentAccount; error?: string };
      if (!res.ok || !data.student) {
        throw new Error(data.error || 'Không thể tạo tài khoản học sinh.');
      }

      onStudentCreated(data.student);
      setSelectedStudentId(data.student.id);
      setLastCreatedCreds({
        fullName: cleanFullName,
        username: data.student.username,
        password: cleanPass,
      });
      setFullName('');
      setUsername('');
      setPassword('');
      setClassName('');
      setNotes('');
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Lỗi khi tạo tài khoản học sinh.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopyCreds = async () => {
    if (!lastCreatedCreds) return;
    const text = `Tài khoản Đề thi online FolioNote\nHọc sinh: ${lastCreatedCreds.fullName}\nTên đăng nhập: ${lastCreatedCreds.username}\nMật khẩu: ${lastCreatedCreds.password}\nLưu ý: Tài khoản chỉ dùng để làm Đề thi online và Nộp bài tập.`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failures
    }
    setCopiedCreds(true);
    window.setTimeout(() => setCopiedCreds(false), 2000);
  };

  const handleToggleActive = async (student: StudentAccount) => {
    if (!adminToken) return;
    setActionError('');
    setActionMessage('');
    try {
      const res = await fetch(`/api/students/${encodeURIComponent(student.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify({ isActive: !student.isActive }),
      });
      const data = (await res.json()) as { student?: StudentAccount; error?: string };
      if (!res.ok || !data.student) {
        throw new Error(data.error || 'Không thể cập nhật trạng thái tài khoản.');
      }
      onStudentUpdated(data.student);
      setActionMessage(
        data.student.isActive ? 'Đã mở khóa tài khoản học sinh.' : 'Đã tạm khóa tài khoản học sinh.',
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Lỗi cập nhật tài khoản.');
    }
  };

  const handleResetPassword = async () => {
    if (!adminToken || !selectedStudent) return;
    setActionError('');
    setActionMessage('');
    if (newPassword.trim().length < 6) {
      setActionError('Mật khẩu mới cần tối thiểu 6 ký tự.');
      return;
    }
    try {
      const res = await fetch(`/api/students/${encodeURIComponent(selectedStudent.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify({ password: newPassword.trim() }),
      });
      const data = (await res.json()) as { student?: StudentAccount; error?: string };
      if (!res.ok || !data.student) {
        throw new Error(data.error || 'Không thể đặt lại mật khẩu.');
      }
      onStudentUpdated(data.student);
      setNewPassword('');
      setActionMessage('Đã cập nhật mật khẩu mới cho học sinh.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Lỗi đặt lại mật khẩu.');
    }
  };

  const openDeleteConfirmModal = (student: StudentAccount) => {
    setStudentToDelete(student);
    setDeleteConfirmInput('');
    setActionError('');
  };

  const handleConfirmDeleteStudent = async () => {
    if (!adminToken || !studentToDelete || isDeletingStudent) return;
    if (deleteConfirmInput.trim().toLowerCase() !== studentToDelete.username.toLowerCase()) {
      return;
    }
    setIsDeletingStudent(true);
    setActionError('');
    const targetId = studentToDelete.id;
    try {
      const res = await fetch(`/api/students/${encodeURIComponent(targetId)}`, {
        method: 'DELETE',
        headers: authHeaders(adminToken),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || 'Không thể xóa tài khoản.');
      }
      onStudentDeleted(targetId);
      if (selectedStudentId === targetId) {
        setSelectedStudentId(null);
      }
      setStudentToDelete(null);
      setDeleteConfirmInput('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Lỗi xóa tài khoản.');
      setStudentToDelete(null);
    } finally {
      setIsDeletingStudent(false);
    }
  };

  const handleAddEvaluation = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken || !selectedStudent || isSavingEval) return;
    setEvalError('');
    if (!evalNote.trim()) {
      setEvalError('Vui lòng nhập lời nhận xét, đánh giá học sinh trong ngày.');
      return;
    }

    setIsSavingEval(true);
    try {
      const res = await fetch(
        `/api/students/${encodeURIComponent(selectedStudent.id)}/evaluations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders(adminToken),
          },
          body: JSON.stringify({
            date: evalDate,
            rating: evalRating,
            note: evalNote.trim(),
          }),
        },
      );
      const data = (await res.json()) as { student?: StudentAccount; error?: string };
      if (!res.ok || !data.student) {
        throw new Error(data.error || 'Không thể lưu đánh giá theo ngày.');
      }
      onStudentUpdated(data.student);
      setEvalNote('');
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Lỗi lưu đánh giá.');
    } finally {
      setIsSavingEval(false);
    }
  };

  const handleDeleteEvaluation = async (evalId: string) => {
    if (!adminToken || !selectedStudent) return;
    try {
      const res = await fetch(
        `/api/students/${encodeURIComponent(selectedStudent.id)}/evaluations/${encodeURIComponent(evalId)}`,
        {
          method: 'DELETE',
          headers: authHeaders(adminToken),
        },
      );
      const data = (await res.json()) as { student?: StudentAccount; error?: string };
      if (!res.ok || !data.student) return;
      onStudentUpdated(data.student);
    } catch {
      // Ignore delete error
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Khu vực Quản trị viên · Cấp tài khoản &amp; Sổ đánh giá hàng ngày
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
            Tài khoản Học sinh &amp; Đánh giá Theo Ngày
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-3xl">
            Cấp tên đăng nhập và mật khẩu cho học sinh (chỉ được phép làm Đề thi online và Nộp bài tập, không được chỉnh sửa hay truy cập thư viện/thống kê) và ghi nhận lời đánh giá chi tiết từng ngày.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          <span>
            Tổng tài khoản: <strong className="text-slate-900 dark:text-slate-100">{students.length}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Đang hoạt động:{' '}
            <strong className="text-slate-900 dark:text-slate-100">
              {students.filter((s) => s.isActive).length}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Đã đánh giá hôm nay: <strong className="text-blue-700 dark:text-blue-400">{todayEvaluatedCount}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Create Student Account + Directory */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <section
            aria-labelledby="create-student-heading"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h2
                id="create-student-heading"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                Cấp tài khoản Học sinh mới
              </h2>
            </div>

            <form onSubmit={(e) => void handleCreateStudent(e)} className="flex flex-col gap-3">
              <div>
                <label
                  htmlFor="stu-fullname"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Họ và tên học sinh *
                </label>
                <input
                  id="stu-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: Trần Minh Anh"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="stu-username"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Tên đăng nhập *
                  </label>
                  <input
                    id="stu-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="minhanh12a"
                    className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="stu-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Mật khẩu cấp *
                  </label>
                  <input
                    id="stu-password"
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="stu-class"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Lớp / Nhóm ôn luyện
                </label>
                <input
                  id="stu-class"
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="Ví dụ: Lớp 12A1 - Ôn thi ĐGNL"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="stu-notes"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Ghi chú ban đầu (tùy chọn)
                </label>
                <input
                  id="stu-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Mục tiêu điểm, lưu ý học lực..."
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                />
              </div>

              {createError && (
                <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                  {createError}
                </p>
              )}

              <button
                type="submit"
                disabled={isCreating}
                className="w-full py-2.5 px-4 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                {isCreating ? 'Đang tạo tài khoản...' : 'Tạo & Lưu tài khoản học sinh'}
              </button>
            </form>

            {lastCreatedCreds && (
              <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3.5 flex flex-col gap-2">
                <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                  Đã cấp tài khoản cho {lastCreatedCreds.fullName}
                </p>
                <p className="text-xs font-mono text-emerald-800 dark:text-emerald-300">
                  User: {lastCreatedCreds.username} · Pass: {lastCreatedCreds.password}
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopyCreds()}
                  className="self-start px-2.5 py-1 text-xs font-medium bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 rounded-md inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedCreds ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Đã chép gửi Zalo
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Chép thông tin đăng nhập
                    </>
                  )}
                </button>
              </div>
            )}
          </section>

          {/* Directory */}
          <section
            aria-labelledby="student-list-heading"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="student-list-heading"
                className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-2"
              >
                <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                Danh sách Học sinh ({filteredStudents.length})
              </h2>
            </div>

            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="student-search-input" className="sr-only">
                Tìm kiếm học sinh
              </label>
              <input
                id="student-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên, tài khoản, lớp..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>

            {filteredStudents.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                Chưa có tài khoản học sinh nào. Hãy tạo tài khoản ở biểu mẫu phía trên.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800 max-h-[420px] overflow-y-auto">
                {filteredStudents.map((stu) => {
                  const isSelected = selectedStudent?.id === stu.id;
                  const evalCount = stu.evaluations?.length ?? 0;
                  return (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => {
                        setSelectedStudentId(stu.id);
                        setActionError('');
                        setActionMessage('');
                      }}
                      className={`w-full text-left py-3 px-3 rounded-xl transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-950/60'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {stu.fullName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          <span className="font-mono">@{stu.username}</span> · {stu.className}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                          {evalCount} đánh giá theo ngày ·{' '}
                          <span className={stu.isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                            {stu.isActive ? 'Đang mở' : 'Đã khóa'}
                          </span>
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Selected Student Profile, Daily Evaluations & Exam History */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {!selectedStudent ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center gap-3">
              <Users className="w-8 h-8 text-slate-400" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Chọn một tài khoản học sinh để xem hồ sơ và ghi nhận đánh giá theo ngày
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
                Mỗi tài khoản học sinh khi đăng nhập sẽ chỉ thấy mục Đề thi online và Nộp bài tập, tự động ghi nhận kết quả làm bài về trang quản lý này.
              </p>
            </div>
          ) : (
            <>
              {/* Account Header & Controls */}
              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono text-blue-700 dark:text-blue-400 font-semibold">
                        @{selectedStudent.username}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedStudent.className}</span>
                      <span aria-hidden="true">·</span>
                      <span className={selectedStudent.isActive ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-red-600 dark:text-red-400 font-medium'}>
                        {selectedStudent.isActive ? 'Đang hoạt động' : 'Đang tạm khóa'}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                      {selectedStudent.fullName}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Phạm vi quyền: Chỉ được làm <strong>Đề thi online</strong> và <strong>Nộp bài tập</strong> · Không được chỉnh sửa đề hay xem Thư viện/Thống kê.
                    </p>
                    {selectedStudent.notes && (
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-2">
                        Ghi chú: {selectedStudent.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleToggleActive(selectedStudent)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {selectedStudent.isActive ? (
                        <>
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          Tạm khóa
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                          Mở khóa
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openDeleteConfirmModal(selectedStudent)}
                      aria-label={`Xóa tài khoản ${selectedStudent.fullName}`}
                      className="px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/60 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Xóa tài khoản
                    </button>
                  </div>
                </div>

                {/* Inline password reset */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-wrap items-center gap-2.5">
                  <KeyRound className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <label htmlFor="reset-stu-pass" className="text-xs text-slate-600 dark:text-slate-300">
                    Đổi mật khẩu mới:
                  </label>
                  <input
                    id="reset-stu-pass"
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Nhập mật khẩu mới (>= 6 ký tự)"
                    className="px-3 py-1.5 text-xs font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => void handleResetPassword()}
                    className="px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
                  >
                    Cập nhật mật khẩu
                  </button>
                  {actionMessage && (
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      {actionMessage}
                    </span>
                  )}
                  {actionError && (
                    <span className="text-xs text-red-700 dark:text-red-400 font-medium">
                      {actionError}
                    </span>
                  )}
                </div>
              </section>

              {/* Daily Evaluation Form & Timeline */}
              <section
                aria-labelledby="daily-eval-heading"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col gap-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3
                      id="daily-eval-heading"
                      className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-2"
                    >
                      <CalendarPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      Ghi nhận đánh giá học sinh theo từng ngày
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Lưu nhật ký học tập, thái độ làm bài và điểm tiến bộ mỗi ngày cho {selectedStudent.fullName}.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => void handleAddEvaluation(e)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col gap-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="eval-date-input"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Ngày đánh giá
                      </label>
                      <input
                        id="eval-date-input"
                        type="date"
                        value={evalDate}
                        onChange={(e) => setEvalDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="eval-rating-select"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Mức đánh giá trong ngày
                      </label>
                      <select
                        id="eval-rating-select"
                        value={evalRating}
                        onChange={(e) => setEvalRating(e.target.value as DailyEvaluationRating)}
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                      >
                        {RATING_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="eval-note-textarea"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Lời nhận xét, đánh giá chi tiết *
                    </label>
                    <textarea
                      id="eval-note-textarea"
                      rows={3}
                      value={evalNote}
                      onChange={(e) => setEvalNote(e.target.value)}
                      placeholder="Ví dụ: Hoàn thành tốt phần Trắc nghiệm Đúng/Sai chương Hàm số, cần rèn thêm bài trả lời ngắn phần cực trị..."
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  {evalError && (
                    <p role="alert" className="text-xs text-red-700 dark:text-red-300">
                      {evalError}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSavingEval}
                      className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer"
                    >
                      {isSavingEval ? 'Đang lưu...' : 'Lưu đánh giá ngày này'}
                    </button>
                  </div>
                </form>

                {/* Filter & timeline */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                    Lịch sử đánh giá theo ngày ({displayedEvaluations.length})
                  </span>
                  <div className="flex items-center gap-2">
                    <label htmlFor="eval-filter-date" className="text-xs text-slate-500 dark:text-slate-400">
                      Lọc ngày:
                    </label>
                    <input
                      id="eval-filter-date"
                      type="date"
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                      className="px-2.5 py-1 text-xs font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                    {filterDate && (
                      <button
                        type="button"
                        onClick={() => setFilterDate('')}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        Xem tất cả
                      </button>
                    )}
                  </div>
                </div>

                {displayedEvaluations.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    Chưa có lời đánh giá nào {filterDate ? `cho ngày ${formatDateVi(filterDate)}` : 'cho học sinh này'}.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {displayedEvaluations.map((ev) => {
                      const ratingMeta =
                        RATING_OPTIONS.find((r) => r.id === ev.rating) ?? RATING_OPTIONS[1];
                      return (
                        <li key={ev.id} className="py-3.5 flex items-start justify-between gap-4">
                          <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                                {formatDateVi(ev.date)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`px-2 py-0.5 rounded border text-[11px] font-medium ${ratingMeta.badgeClass}`}
                              >
                                {ratingMeta.label}
                              </span>
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              {ev.note}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDeleteEvaluation(ev.id)}
                            aria-label={`Xóa đánh giá ngày ${formatDateVi(ev.date)}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Student Exam Attempt History */}
              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col gap-3">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Kết quả Đề thi online đã làm ({studentAttempts.length})
                </h3>
                {studentAttempts.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Học sinh chưa có lượt nộp bài Đề thi online nào khớp với tài khoản này.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-2 pr-4 font-semibold">Đề thi</th>
                          <th className="py-2 px-3 font-semibold">Môn</th>
                          <th className="py-2 px-3 font-semibold text-right">Điểm</th>
                          <th className="py-2 px-3 font-semibold text-right">Tỷ lệ</th>
                          <th className="py-2 pl-3 font-semibold text-right">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {studentAttempts.map((att, idx) => (
                          <tr key={`${att.examId}-${idx}`}>
                            <td className="py-2.5 pr-4">
                              <button
                                type="button"
                                onClick={() => onLaunchExam(att.examId)}
                                className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-left cursor-pointer"
                              >
                                {att.examTitle}
                              </button>
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                              {att.subject}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                              {att.score}/{att.total}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                              {att.percentage}%
                            </td>
                            <td className="py-2.5 pl-3 text-right text-slate-500 dark:text-slate-400">
                              {att.gradingStatus === 'pending_manual'
                                ? 'Chờ chấm tự luận'
                                : att.gradingStatus === 'graded'
                                  ? 'Đã chấm đủ'
                                  : 'Chấm tự động'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>

      {/* Hộp thoại xác nhận xóa tài khoản an toàn (chống bấm nhầm) */}
      {studentToDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !isDeletingStudent && setStudentToDelete(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-student-title"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 flex flex-col gap-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="confirm-delete-student-title"
                  className="font-display text-base font-bold text-slate-900 dark:text-slate-100"
                >
                  Xác nhận xóa tài khoản học sinh
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Bạn đang yêu cầu xóa vĩnh viễn tài khoản{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {studentToDelete.fullName}
                  </strong>{' '}
                  ({studentToDelete.className}). Toàn bộ nhật ký đánh giá của tài khoản này sẽ bị xóa và không thể khôi phục.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="confirm-delete-username-input"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Nhập chính xác tên đăng nhập{' '}
                <code className="px-1.5 py-0.5 rounded bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 font-mono font-semibold">
                  {studentToDelete.username}
                </code>{' '}
                để mở khóa nút xóa:
              </label>
              <input
                id="confirm-delete-username-input"
                type="text"
                autoFocus
                value={deleteConfirmInput}
                onChange={(e) => setDeleteConfirmInput(e.target.value)}
                placeholder={studentToDelete.username}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-red-600"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={isDeletingStudent}
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={
                  isDeletingStudent ||
                  deleteConfirmInput.trim().toLowerCase() !== studentToDelete.username.toLowerCase()
                }
                onClick={() => void handleConfirmDeleteStudent()}
                className="px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                {isDeletingStudent ? 'Đang xóa...' : 'Xác nhận xóa vĩnh viễn'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
