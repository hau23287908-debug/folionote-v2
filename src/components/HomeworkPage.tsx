import React, { useState, useEffect, useMemo } from 'react';
import {
  Upload,
  FileText,
  User,
  Award,
  Eye,
  Plus,
  Trash2,
  Users,
  Download,
  UserX,
  Paperclip,
  X,
  BookOpen,
} from 'lucide-react';

interface Assignment {
  id: string;
  title: string;
  subject: string;
  targetClassName?: string;
  description: string;
  dueDate?: string;
  promptFiles?: { id: string; fileName: string; mimeType: string }[];
}

interface Submission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  studentAccountId?: string;
  studentName: string;
  studentClassName: string;
  note: string;
  files: { id: string; fileName: string; mimeType: string }[];
  score?: string;
  feedback?: string;
  submittedAt: string;
}

interface RosterStudent {
  id: string;
  fullName: string;
  className: string;
  username: string;
}

interface PreviewModalState {
  blobUrl: string;
  fileName: string;
  mimeType: string;
}
async function compressHomeworkImage(file: File, maxSide = 1600, quality = 0.82): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return file;
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = objectUrl;
    });
    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    const scale = longest > maxSide ? maxSide / longest : 1;
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality),
    );
    if (!blob || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'trang-vo';
    return new File([blob], `${baseName}.jpg`, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function HomeworkPage({
  token,
  isAdmin,
  studentClassName,
  teacherClassCodes,
}: {
  token: string | null;
  isAdmin: boolean;
  studentClassName?: string;
  teacherClassCodes?: string[];
}) {

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [studentRoster, setStudentRoster] = useState<RosterStudent[]>([]);

  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [note, setNote] = useState('');
    const [selectedFiles, setSelectedFiles] = useState<Array<{ file: File; previewUrl: string | null }>>([]);
  const [isCompressing, setIsCompressing] = useState(false);

  const clearSelectedFiles = () => {
    setSelectedFiles((prev) => {
      prev.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      return [];
    });
  };

  const handlePickHomeworkFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsCompressing(true);
    try {
      const picked = Array.from(fileList).slice(0, 10);
      const processed = await Promise.all(
        picked.map(async (raw) => {
          const file = await compressHomeworkImage(raw);
          const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : null;
          return { file, previewUrl };
        }),
      );
      setSelectedFiles((prev) => [...prev, ...processed].slice(0, 10));
    } finally {
      setIsCompressing(false);
    }
  };

  const removeSelectedFile = (idx: number) => {
    setSelectedFiles((prev) => {
      const target = prev[idx];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };
  const [submitting, setSubmitting] = useState(false);

  // Cửa sổ xem trước tệp trực tiếp (chống lỗi trang trắng)
  const [previewModal, setPreviewModal] = useState<PreviewModalState | null>(null);

  // Giáo viên giao bài tập mới
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newTargetClass, setNewTargetClass] = useState('');
    const isScopedTeacher = Boolean(teacherClassCodes && teacherClassCodes.length > 0);

  useEffect(() => {
    if (!teacherClassCodes || teacherClassCodes.length === 0) return;
    setNewTargetClass((prev) => (teacherClassCodes.includes(prev) ? prev : teacherClassCodes[0]));
  }, [teacherClassCodes]);
  const [newDesc, setNewDesc] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [promptFiles, setPromptFiles] = useState<FileList | null>(null);

  // Bộ lọc & thống kê chưa nộp
  const [filterClass, setFilterClass] = useState('');
  const [statsAssignmentId, setStatsAssignmentId] = useState('');

  // Trạng thái xác nhận xóa 2 bước ngay trên nút (không dùng window.confirm)
  const [confirmDeleteAssignmentId, setConfirmDeleteAssignmentId] = useState<string | null>(null);
  const [confirmDeleteSubmissionId, setConfirmDeleteSubmissionId] = useState<string | null>(null);

  const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

  const loadData = async () => {
    if (!token) return;
    const res = await fetch('/api/homework', { headers: authHeaders });
    if (res.ok) {
      const data = await res.json();
      const loadedAssignments: Assignment[] = data.assignments || [];
      setAssignments(loadedAssignments);
      setSubmissions(data.submissions || []);
      setStudentRoster(data.studentRoster || []);

      if (loadedAssignments.length > 0) {
        if (!selectedAssignmentId || !loadedAssignments.some((a) => a.id === selectedAssignmentId)) {
          setSelectedAssignmentId(loadedAssignments[0].id);
        }
        if (!statsAssignmentId || !loadedAssignments.some((a) => a.id === statsAssignmentId)) {
          setStatsAssignmentId(loadedAssignments[0].id);
        }
      } else {
        setSelectedAssignmentId('');
      }
    }
  };

  useEffect(() => {
    void loadData();
  }, [token]);

  const closePreviewModal = () => {
    if (previewModal?.blobUrl) {
      URL.revokeObjectURL(previewModal.blobUrl);
    }
    setPreviewModal(null);
  };

  const openProtectedBlob = async (url: string, fileName = 'tai-lieu', mimeHint = '') => {
    try {
      const res = await fetch(url, { headers: authHeaders });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || 'Không thể mở tệp.');
        return;
      }
      const blob = await res.blob();
      const finalMime = blob.type || mimeHint;
      const blobUrl = URL.createObjectURL(blob);
      const lower = fileName.toLowerCase();

      const isImage =
        finalMime.startsWith('image/') ||
        /\.(png|jpe?g|webp|gif|bmp|svg)$/.test(lower);
      const isPdf = finalMime === 'application/pdf' || lower.endsWith('.pdf');

      if (isImage || isPdf) {
        setPreviewModal({
          blobUrl,
          fileName,
          mimeType: isImage ? 'image' : 'pdf',
        });
      } else {
        // Các tệp Word/Excel tải trực tiếp về máy
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      }
    } catch {
      alert('Đã xảy ra lỗi kết nối khi tải tệp.');
    }
  };

   const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const resolvedTargetClass = isScopedTeacher
      ? teacherClassCodes!.includes(newTargetClass)
        ? newTargetClass
        : teacherClassCodes![0]
      : newTargetClass.trim();
    if (isScopedTeacher && !resolvedTargetClass) return;

    const formData = new FormData();
    formData.append('title', newTitle);
    formData.append('subject', newSubject || 'Tổng hợp');
    formData.append('targetClassName', resolvedTargetClass);

    formData.append('description', newDesc);
    formData.append('dueDate', newDueDate);
    if (promptFiles) {
      Array.from(promptFiles).forEach((f) => formData.append('promptFiles', f));
    }

    const res = await fetch('/api/homework/assignments', {
      method: 'POST',
      headers: authHeaders,
      body: formData,
    });
    if (res.ok) {
      setNewTitle('');
      setNewSubject('');
            setNewTargetClass(
        teacherClassCodes && teacherClassCodes.length > 0 ? teacherClassCodes[0] : '',
      );
      setNewDesc('');
      setNewDueDate('');
            setPromptFiles(null);
      void loadData();
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.error || 'Không thể đăng bài tập.');
    }
  };


  const handleDeleteAssignment = async (id: string) => {
    if (confirmDeleteAssignmentId !== id) {
      setConfirmDeleteAssignmentId(id);
      setTimeout(() => {
        setConfirmDeleteAssignmentId((prev) => (prev === id ? null : prev));
      }, 3500);
      return;
    }
    setConfirmDeleteAssignmentId(null);
    const res = await fetch(`/api/homework/assignments/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    if (res.ok) {
      void loadData();
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.error || 'Không thể xóa bài đăng bài tập.');
    }
  };

  const handleSubmitHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignmentId) {
      alert('Vui lòng chọn bài tập cần nộp!');
      return;
    }
        if (selectedFiles.length === 0) {
      alert('Vui lòng chọn ít nhất 1 ảnh chụp hoặc tệp bài làm!');
      return;
    }
    setSubmitting(true);
    const formData = new FormData();
    formData.append('assignmentId', selectedAssignmentId);
    formData.append('note', note);
    selectedFiles.forEach((item) => formData.append('files', item.file));

    const res = await fetch('/api/homework/submit', {
      method: 'POST',
      headers: authHeaders,
      body: formData,
    });
    setSubmitting(false);
    if (res.ok) {
      alert('Nộp bài tập thành công!');
      setNote('');
      clearSelectedFiles();
      void loadData();
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.error || 'Không thể nộp bài tập.');
    }
  };

  // Chỉ học sinh mới được xóa bài nộp nhầm của mình (xác nhận 2 bước ngay trên nút)
  const handleDeleteOwnSubmission = async (submissionId: string) => {
    if (confirmDeleteSubmissionId !== submissionId) {
      setConfirmDeleteSubmissionId(submissionId);
      setTimeout(() => {
        setConfirmDeleteSubmissionId((prev) => (prev === submissionId ? null : prev));
      }, 3500);
      return;
    }
    setConfirmDeleteSubmissionId(null);
    const res = await fetch(`/api/homework/submissions/${submissionId}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    if (res.ok) {
      void loadData();
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.error || 'Không thể xóa bài nộp này.');
    }
  };

  // Admin xóa bài nộp của học sinh (xác nhận 2 bước ngay trên nút)
  const handleAdminDeleteSubmission = async (submission: Submission) => {
    if (confirmDeleteSubmissionId !== submission.id) {
      setConfirmDeleteSubmissionId(submission.id);
      setTimeout(() => {
        setConfirmDeleteSubmissionId((prev) => (prev === submission.id ? null : prev));
      }, 3500);
      return;
    }
    setConfirmDeleteSubmissionId(null);
    const res = await fetch(`/api/homework/submissions/${submission.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    if (res.ok) {
      void loadData();
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.error || 'Không thể xóa bài nộp.');
    }
  };

  const handleGrade = async (id: string, score: string, feedback: string) => {
    const res = await fetch(`/api/homework/submissions/${id}/grade`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeaders },
      body: JSON.stringify({ score, feedback }),
    });
    if (res.ok) {
      alert('Đã lưu điểm và nhận xét!');
      void loadData();
    }
  };

  const handleExportExcelCsv = () => {
    const rows = [
      ['STT', 'Họ và tên', 'Lớp', 'Tên bài tập', 'Thời gian nộp', 'Điểm số', 'Nhận xét của giáo viên'],
      ...displayedSubmissions.map((s, idx) => [
        String(idx + 1),
        s.studentName,
        s.studentClassName,
        s.assignmentTitle,
        new Date(s.submittedAt).toLocaleString('vi-VN'),
        s.score || 'Chưa chấm',
        s.feedback || '',
      ]),
    ];
    const csvContent =
      '\uFEFF' +
      rows
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `bang-diem-bai-tap-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const missingStudents = useMemo(() => {
    if (!isAdmin || !statsAssignmentId) return [];
    const targetAssignment = assignments.find((a) => a.id === statsAssignmentId);
    if (!targetAssignment) return [];

    const targetClass = (targetAssignment.targetClassName || '').trim().toLowerCase();
    const eligibleStudents = studentRoster.filter((st) => {
      if (!targetClass || targetClass === 'tất cả') return true;
      return st.className.trim().toLowerCase() === targetClass;
    });

    const submittedIds = new Set(
      submissions
        .filter((sub) => sub.assignmentId === statsAssignmentId && sub.studentAccountId)
        .map((sub) => sub.studentAccountId),
    );
    const submittedNames = new Set(
      submissions
        .filter((sub) => sub.assignmentId === statsAssignmentId)
        .map((sub) => `${sub.studentName.toLowerCase()}::${sub.studentClassName.toLowerCase()}`),
    );

    return eligibleStudents.filter(
      (st) =>
        !submittedIds.has(st.id) &&
        !submittedNames.has(`${st.fullName.toLowerCase()}::${st.className.toLowerCase()}`),
    );
  }, [isAdmin, statsAssignmentId, assignments, studentRoster, submissions]);

  if (!token) {
    return (
      <div className="max-w-2xl mx-auto mt-10 p-6 bg-amber-50 border border-amber-200 rounded-xl text-center text-amber-800">
        Vui lòng đăng nhập tài khoản học sinh hoặc Quản trị viên để sử dụng chức năng Nộp bài tập.
      </div>
    );
  }

  const displayedSubmissions =
    isAdmin && filterClass.trim()
      ? submissions.filter((s) =>
          s.studentClassName.toLowerCase().includes(filterClass.trim().toLowerCase()),
        )
      : submissions;

  const selectedAssignmentObj = assignments.find((a) => a.id === selectedAssignmentId);

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-8">
      {/* 1. KHUNG GIÁO VIÊN GIAO BÀI TẬP & ĐÍNH KÈM ĐỀ BÀI */}
      {isAdmin && (
        <form
          onSubmit={handleCreateAssignment}
          className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Plus className="w-5 h-5 text-blue-600" /> Giao bài tập mới & Đính kèm tệp đề bài
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Tiêu đề bài tập *"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm bg-transparent"
            />
            {isScopedTeacher ? (
              <select
                value={newTargetClass}
                onChange={(e) => setNewTargetClass(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800"
              >
                {teacherClassCodes!.map((code) => (
                  <option key={code} value={code}>
                    Lớp {code}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Giao cho lớp (vd: 12A1, trống = tất cả)"
                value={newTargetClass}
                onChange={(e) => setNewTargetClass(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm bg-transparent"
              />
            )}
            <input
              type="text"
              placeholder="Môn học (vd: Toán 12)"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm bg-transparent"
            />
            <input
              type="date"
              value={newDueDate}
              onChange={(e) => setNewDueDate(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm bg-transparent"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Yêu cầu / Ghi chú bài tập..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm bg-transparent"
            />
            <div className="flex items-center gap-2 border rounded-lg px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-800">
              <Paperclip className="w-4 h-4 text-slate-500 shrink-0" />
              <input
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={(e) => setPromptFiles(e.target.files)}
                className="text-xs w-full"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 cursor-pointer"
          >
            Đăng bài tập
          </button>

          {assignments.length > 0 && (
            <div className="pt-3 border-t space-y-2">
              <div className="text-xs font-semibold text-slate-500 uppercase">Các bài tập đang mở:</div>
              {assignments.map((a) => {
                const isConfirming = confirmDeleteAssignmentId === a.id;
                return (
                  <div
                    key={a.id}
                    className="flex flex-wrap justify-between items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded border text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{a.title}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-medium">
                        Lớp: {a.targetClassName || 'Tất cả'}
                      </span>
                      <span className="text-slate-500">({a.subject})</span>
                      {a.dueDate && <span className="text-xs text-red-600">Hạn: {a.dueDate}</span>}
                      {a.promptFiles?.map((pf) => (
                        <button
                          key={pf.id}
                          type="button"
                          onClick={() =>
                            void openProtectedBlob(
                              `/api/homework/prompt-files/${a.id}/${pf.id}`,
                              pf.fileName,
                              pf.mimeType,
                            )
                          }
                          className="text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Paperclip className="w-3 h-3" /> {pf.fileName}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteAssignment(a.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                        isConfirming
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40'
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                      {isConfirming && <span>Bấm lần nữa để xóa</span>}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </form>
      )}

      {/* 2. THỐNG KÊ HỌC SINH CHƯA NỘP BÀI (CHỈ ADMIN) */}
      {isAdmin && assignments.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold flex items-center gap-2 text-rose-600 dark:text-rose-400">
              <UserX className="w-5 h-5" /> Thống kê học sinh chưa nộp bài ({missingStudents.length})
            </h2>
            <select
              value={statsAssignmentId}
              onChange={(e) => setStatsAssignmentId(e.target.value)}
              className="border rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-800"
            >
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>
                  Bài: {a.title} ({a.targetClassName || 'Tất cả lớp'})
                </option>
              ))}
            </select>
          </div>
          {missingStudents.length === 0 ? (
            <p className="text-sm text-emerald-600 font-medium">
              Tất cả học sinh thuộc phạm vi bài tập này đều đã nộp bài!
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {missingStudents.map((st) => (
                <span
                  key={st.id}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                >
                  {st.fullName} — Lớp {st.className}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. KHUNG HỌC SINH NỘP BÀI */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-600" /> Nộp bài tập về nhà
          </h2>
          {studentClassName && !isAdmin && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              <Users className="w-3.5 h-3.5" /> Lớp của bạn: {studentClassName}
            </span>
          )}
        </div>

        {/* Nếu giáo viên chưa giao bài tập nào */}
        {assignments.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center gap-2">
            <BookOpen className="w-8 h-8 text-slate-400" />
            <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
              Hiện tại chưa có bài tập về nhà
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Khi giáo viên giao bài tập mới cho lớp của bạn, bài tập sẽ xuất hiện tại đây để bạn nộp bài.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitHomework} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium">
                Chọn bài tập của lớp {studentClassName && !isAdmin ? studentClassName : ''} *
              </label>
              <select
                required
                value={selectedAssignmentId}
                onChange={(e) => setSelectedAssignmentId(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800"
              >
                {assignments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} [{a.targetClassName || 'Chung'}] ({a.subject})
                    {a.dueDate ? ` - Hạn: ${a.dueDate}` : ''}
                  </option>
                ))}
              </select>

              {selectedAssignmentObj && (
                <div className="p-3 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-sm space-y-2">
                  {selectedAssignmentObj.description && (
                    <p className="text-slate-700 dark:text-slate-300">{selectedAssignmentObj.description}</p>
                  )}
                  {selectedAssignmentObj.promptFiles && selectedAssignmentObj.promptFiles.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                        Tệp đề bài giáo viên giao:
                      </span>
                      {selectedAssignmentObj.promptFiles.map((pf) => (
                        <button
                          key={pf.id}
                          type="button"
                          onClick={() =>
                            void openProtectedBlob(
                              `/api/homework/prompt-files/${selectedAssignmentObj.id}/${pf.id}`,
                              pf.fileName,
                              pf.mimeType,
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-white dark:bg-slate-900 border rounded text-xs font-medium text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Paperclip className="w-3.5 h-3.5" /> {pf.fileName}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Chọn ảnh chụp vở bài tập hoặc tệp PDF/Word (tối đa 10 tệp) *
              </label>
                            <input
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={(e) => {
                  void handlePickHomeworkFiles(e.target.files);
                  e.target.value = '';
                }}
                className="w-full border rounded-lg p-2 text-sm bg-slate-50 dark:bg-slate-800"
              />
              {isCompressing && (
                <p className="text-xs text-blue-600 mt-1">Đang nén ảnh cho nhẹ mạng...</p>
              )}
              {selectedFiles.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
                  {selectedFiles.map((item, idx) => (
                    <div
                      key={`${item.file.name}-${idx}`}
                      className="relative border rounded-lg p-1.5 bg-slate-50 dark:bg-slate-800 flex flex-col gap-1"
                    >
                      {item.previewUrl ? (
                        <img
                          src={item.previewUrl}
                          alt={item.file.name}
                          className="w-full h-24 object-cover rounded"
                        />
                      ) : (
                        <div className="w-full h-24 rounded bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs px-2 text-center break-all">
                          {item.file.name}
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500">
                        <span>Trang {idx + 1}</span>
                        <span>{Math.round(item.file.size / 1024)} KB</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSelectedFile(idx)}
                        aria-label={`Bỏ ${item.file.name}`}
                        className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Ghi chú thêm</label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nhập ghi chú gửi giáo viên (nếu có)..."
                className="w-full border rounded-lg px-3 py-2 text-sm bg-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg cursor-pointer"
            >
              {submitting ? 'Đang tải bài làm lên...' : 'Gửi bài nộp'}
            </button>
          </form>
        )}
      </div>

      {/* 4. DANH SÁCH BÀI ĐÃ NỘP */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            {isAdmin
              ? `Tất cả bài học sinh đã nộp (${displayedSubmissions.length})`
              : `Bài tập của bạn đã nộp (${displayedSubmissions.length})`}
          </h2>
          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2">
                           {isScopedTeacher ? (
                <select
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="border rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-800"
                >
                  <option value="">Tất cả lớp phụ trách</option>
                  {teacherClassCodes!.map((code) => (
                    <option key={code} value={code}>
                      Lớp {code}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Lọc theo lớp (vd: 12A1)..."
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="border rounded-lg px-3 py-1.5 text-sm bg-transparent"
                />
              )}
              <button
                type="button"
                onClick={handleExportExcelCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg cursor-pointer"
              >
                <Download className="w-4 h-4" /> Xuất bảng điểm Excel
              </button>
             {displayedSubmissions.some((s) => !s.score) && (
                <button
                  type="button"
                  onClick={() => {
                    const nextItem = displayedSubmissions.find((s) => !s.score);
                    if (nextItem) {
                      document
                        .getElementById(`sub-${nextItem.id}`)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }}
                  className="px-3 py-1.5 text-sm font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-lg cursor-pointer"
                >
                  Tới bài chưa chấm kế tiếp
                </button>
              )}
            </div>
          )}
        </div>

        {displayedSubmissions.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có bài nộp nào.</p>
        ) : (
          <div className="space-y-4">
            {displayedSubmissions.map((s) => {
              const isConfirmingSub = confirmDeleteSubmissionId === s.id;
              return (
                                <div
                  id={`sub-${s.id}`}
                  key={s.id}

                  className="border rounded-lg p-4 bg-slate-50 dark:bg-slate-800/60 space-y-3"
                >
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <User className="w-4 h-4 text-blue-600" />
                        {s.studentName} — Lớp {s.studentClassName}
                      </div>
                      <div className="text-sm font-medium text-blue-600 dark:text-blue-400">
                        {s.assignmentTitle}
                      </div>
                      <div className="text-xs text-slate-500">
                        Nộp lúc: {new Date(s.submittedAt).toLocaleString('vi-VN')}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {s.score && (
                        <span className="px-3 py-1 bg-green-100 text-green-800 font-bold rounded-full text-sm flex items-center gap-1">
                          <Award className="w-4 h-4" /> Điểm: {s.score}
                        </span>
                      )}

                      {/* Chỉ học sinh mới thấy nút Xóa bài nộp nhầm (khi giáo viên chưa chấm điểm) */}
                      {!isAdmin && !s.score && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteOwnSubmission(s.id)}
                          title="Xóa bài nộp nhầm để nộp lại"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 border rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                            isConfirmingSub
                              ? 'bg-red-600 text-white border-red-600 hover:bg-red-700'
                              : 'bg-red-50 hover:bg-red-100 text-red-600 border-red-200'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {isConfirmingSub ? 'Bấm lần nữa để xóa' : 'Xóa bài nộp nhầm'}
                        </button>
                      )}

                      {/* Admin xóa bài nộp của học sinh */}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => void handleAdminDeleteSubmission(s)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 border rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                            isConfirmingSub
                              ? 'bg-red-600 text-white border-red-600 hover:bg-red-700'
                              : 'bg-red-50 hover:bg-red-100 text-red-600 border-red-200'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {isConfirmingSub ? 'Bấm lần nữa để xóa' : 'Xóa bài nộp'}
                        </button>
                      )}
                    </div>
                  </div>

                  {s.note && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 italic">
                      Ghi chú: "{s.note}"
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {s.files.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          void openProtectedBlob(
                            `/api/homework/files/${s.id}/${f.id}`,
                            f.fileName,
                            f.mimeType,
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border rounded-md text-sm text-blue-600 hover:bg-blue-50 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" /> {f.fileName}
                      </button>
                    ))}
                  </div>

                  {isAdmin ? (
                    <AdminGradeRow item={s} onSave={handleGrade} />
                  ) : (
                    s.feedback && (
                      <div className="text-sm bg-yellow-50 dark:bg-yellow-950/40 p-2.5 rounded border border-yellow-200 dark:border-yellow-800">
                        <strong>Nhận xét của giáo viên:</strong> {s.feedback}
                      </div>
                    )
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CỬA SỔ XEM TRƯỚC ẢNH / PDF TRỰC TIẾP TRÊN TRANG */}
      {previewModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={closePreviewModal}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <span className="font-semibold text-sm truncate pr-4">{previewModal.fileName}</span>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewModal.blobUrl}
                  download={previewModal.fileName}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg"
                >
                  <Download className="w-3.5 h-3.5" /> Tải về máy
                </a>
                <button
                  type="button"
                  onClick={closePreviewModal}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-2">
              {previewModal.mimeType === 'image' ? (
                <img
                  src={previewModal.blobUrl}
                  alt={previewModal.fileName}
                  className="max-w-full max-h-[78vh] object-contain rounded"
                />
              ) : (
                <iframe
                  src={previewModal.blobUrl}
                  title={previewModal.fileName}
                  className="w-full h-[78vh] rounded border-0 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminGradeRow({
  item,
  onSave,
}: {
  item: Submission;
  onSave: (id: string, score: string, feedback: string) => Promise<void>;
}) {
  const [score, setScore] = useState(item.score || '');
  const [feedback, setFeedback] = useState(item.feedback || '');

  return (
    <div className="pt-2 border-t flex flex-wrap gap-2 items-center">
      <input
        type="text"
        placeholder="Điểm (vd: 9.5)"
        value={score}
        onChange={(e) => setScore(e.target.value)}
        className="border rounded px-2.5 py-1 text-sm w-28 bg-white dark:bg-slate-900"
      />
      <input
        type="text"
        placeholder="Lời phê của giáo viên..."
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        className="border rounded px-2.5 py-1 text-sm flex-1 bg-white dark:bg-slate-900"
      />
      <button
        type="button"
        onClick={() => void onSave(item.id, score, feedback)}
        className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 cursor-pointer"
      >
        Lưu điểm
      </button>
    </div>
  );
}
