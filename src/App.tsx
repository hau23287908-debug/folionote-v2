import { ClassMaterialsPage } from './components/ClassMaterialsPage';
import HomeworkPage from './components/HomeworkPage';
import { TeacherAccountsPanel } from './components/TeacherAccountsPanel';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Shield } from 'lucide-react';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AnalyticsView } from './components/AnalyticsView';
import { CreateExamModal } from './components/CreateExamModal';
import { ExamsView } from './components/ExamsView';
import { IntroView } from './components/IntroView';
import { LibraryDocsView } from './components/LibraryDocsView';
import { NotebookView } from './components/NotebookView';
import { StudentAccountsView } from './components/StudentAccountsView';
import { TopBar } from './components/TopBar';
import {
  NOTEBOOK_BUILTIN_TOPICS,
  NOTEBOOK_SECTIONS,
} from './data/notebookCatalog';
import type {
  AdminAuthState,
  AppTab,
  CustomLibraryFolder,
  Exam,
  ExamAttempt,
  FolderExamLink,
  LibraryDocument,
  NotebookAttachment,
  NotebookTopic,
  QuestionErrorReport,
  StudentAccount,
  ThemeMode,
} from './types/app';
import { authHeaders } from './utils/authFetch';
import { buildUnifiedLibraryFolders } from './utils/examAndLibraryLogic';

const THEME_STORAGE_KEY = 'folionote-theme';

function getInitialTheme(): ThemeMode {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}
const AUTH_TOKEN_KEY = 'folionote-auth-token';
const GUEST_ALLOWED_TABS: AppTab[] = ['intro', 'exams', 'homework'];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('intro');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [authState, setAuthState] = useState<AdminAuthState>({
    isAdmin: false,
    role: 'guest',
    student: null,
    isConfigured: false,
    mode: 'unclaimed',
  });
    const isTeacher = authState.role === 'teacher';
  const canManageExamsAndHomework = authState.isAdmin || isTeacher;
    const [teacherClassCodes, setTeacherClassCodes] = useState<string[]>([]);
    const [authToken, setAuthToken] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalRole, setLoginModalRole] = useState<'student' | 'admin'>('student');
  const [pendingAdminTab, setPendingAdminTab] = useState<AppTab | null>(null);

  const [exams, setExams] = useState<Exam[]>([]);
  const [documents, setDocuments] = useState<LibraryDocument[]>([]);
  const [customFolders, setCustomFolders] = useState<CustomLibraryFolder[]>([]);
  const [libraryExamLinks, setLibraryExamLinks] = useState<Record<string, FolderExamLink[]>>({});
  const [customTopics, setCustomTopics] = useState<NotebookTopic[]>([]);
  const [customAttachments, setCustomAttachments] = useState<NotebookAttachment[]>([]);
  const [topicExamLinks, setTopicExamLinks] = useState<Record<string, string[]>>({});
  const [students, setStudents] = useState<StudentAccount[]>([]);
  const [questionReports, setQuestionReports] = useState<QuestionErrorReport[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [isCreateExamOpen, setIsCreateExamOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingAdminData, setIsLoadingAdminData] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const loadAdminWorkspaceData = useCallback(async (token: string) => {
    setIsLoadingAdminData(true);
    setLoadError('');
    try {
      const headers = authHeaders(token);
      const [examsRes, docsRes, notebookRes, analyticsRes, studentsRes] = await Promise.all([
        fetch('/api/exams', { headers }),
        fetch('/api/library', { headers }),
        fetch('/api/notebook', { headers }),
        fetch('/api/analytics', { headers }),
        fetch('/api/students', { headers }),
      ]);

      if (!examsRes.ok || !docsRes.ok || !notebookRes.ok || !analyticsRes.ok || !studentsRes.ok) {
        if (
          examsRes.status === 401 ||
          examsRes.status === 403 ||
          docsRes.status === 403 ||
          notebookRes.status === 403 ||
          analyticsRes.status === 403 ||
          studentsRes.status === 403
        ) {
          throw new Error('Phiên đăng nhập Admin đã hết hạn hoặc không hợp lệ.');
        }
        throw new Error('Không thể tải dữ liệu khu vực Quản trị viên.');
      }

      const examsData = (await examsRes.json()) as { exams?: Exam[] };
      const docsData = (await docsRes.json()) as {
        documents?: LibraryDocument[];
        customFolders?: CustomLibraryFolder[];
        examLinks?: Record<string, FolderExamLink[]>;
      };
      const notebookData = (await notebookRes.json()) as {
        customDocs?: NotebookAttachment[];
        customTopics?: NotebookTopic[];
        examLinks?: Record<string, string[]>;
      };
      const analyticsData = (await analyticsRes.json()) as {
        exams?: Exam[];
        questionReports?: QuestionErrorReport[];
      };
      const studentsData = (await studentsRes.json()) as { students?: StudentAccount[] };

      setExams(analyticsData.exams ?? examsData.exams ?? []);
      setQuestionReports(analyticsData.questionReports ?? []);
      setDocuments(docsData.documents ?? []);
      setCustomFolders(docsData.customFolders ?? []);
      setLibraryExamLinks(docsData.examLinks ?? {});
      setCustomAttachments(
        (notebookData.customDocs ?? []).map((doc) => ({
          ...doc,
          isBuiltIn: false,
        })),
      );
      setCustomTopics(
        (notebookData.customTopics ?? []).map((topic) => ({
          ...topic,
          isBuiltIn: false,
        })),
      );
      setTopicExamLinks(notebookData.examLinks ?? {});
      setStudents(studentsData.students ?? []);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Đã xảy ra lỗi khi tải dữ liệu Admin.',
      );
    } finally {
      setIsLoadingAdminData(false);
    }
  }, []);

  const loadStudentExams = useCallback(async (token: string | null) => {
    try {
      const res = await fetch('/api/exams', {
        headers: token ? authHeaders(token) : undefined,
      });
      if (!res.ok) return;
      const data = (await res.json()) as { exams?: Exam[] };
      setExams(data.exams ?? []);
    } catch {
      // Ignore transient error
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedExamId = params.get('exam');
    if (sharedExamId) {
      setActiveTab('exams');
      setSelectedExamId(sharedExamId);
    }

    let cancelled = false;
    async function loadPublicInitialData() {
      setIsLoading(true);
      setLoadError('');
      try {
                const requestInit = authToken ? { headers: authHeaders(authToken) } : undefined;
        const [authRes, examsRes] = await Promise.all([
          fetch('/api/auth/status', requestInit),
          fetch('/api/exams', requestInit),
        ]);
        if (!examsRes.ok) {
          throw new Error('Không thể tải dữ liệu từ máy chủ.');
        }

        const examsData = (await examsRes.json()) as { exams?: Exam[] };
                const statusData = authRes.ok
          ? ((await authRes.json()) as Partial<AdminAuthState> & { classCodes?: string[] })
          : null;

        if (!cancelled) {
          setExams(examsData.exams ?? []);
          if (statusData) {
            const role =
              statusData.role ?? (statusData.isAdmin ? 'admin' : 'guest');
            setAuthState({
              isAdmin: Boolean(statusData.isAdmin),
              role,
              student: statusData.student ?? null,
              isConfigured: Boolean(statusData.isConfigured),
              mode: statusData.mode ?? 'unclaimed',
            });
                        if (role === 'teacher') {
              setTeacherClassCodes(
                Array.isArray(statusData.classCodes) ? statusData.classCodes : [],
              );
            } else {
              setTeacherClassCodes([]);
            }

                        if (role === 'admin' && authToken) {
              void loadAdminWorkspaceData(authToken);
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : 'Đã xảy ra lỗi khi kết nối máy chủ.',
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadPublicInitialData();
    return () => {
      cancelled = true;
    };
  }, []);

  const allNotebookTopics = useMemo(
    () => [...customTopics, ...NOTEBOOK_BUILTIN_TOPICS],
    [customTopics],
  );

  const folderCount = useMemo(
    () => buildUnifiedLibraryFolders(documents, customFolders, libraryExamLinks).length,
    [documents, customFolders, libraryExamLinks],
  );
  const totalAttempts = useMemo(
    () =>
      exams.reduce(
        (sum, exam) => sum + (exam.attemptCount ?? exam.attempts.length),
        0,
      ),
    [exams],
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleOpenLogin = (
    initialRole: 'student' | 'admin' = 'student',
    targetTab: AppTab | null = null,
  ) => {
    setLoginModalRole(initialRole);
    setPendingAdminTab(targetTab);
    setIsLoginModalOpen(true);
  };

  const handleAuthenticated = (token: string, nextState: AdminAuthState) => {
    setAuthToken(token);
        try {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } catch {
      // Bỏ qua nếu trình duyệt chặn bộ nhớ cục bộ
    }

    setAuthState(nextState);
    const nextClassCodes = (nextState as AdminAuthState & { classCodes?: string[] }).classCodes;
    setTeacherClassCodes(
      nextState.role === 'teacher' && Array.isArray(nextClassCodes) ? nextClassCodes : [],
    );

    if (nextState.role === 'admin') {
      void loadAdminWorkspaceData(token);
      if (pendingAdminTab) {
        setActiveTab(pendingAdminTab);
        if (pendingAdminTab !== 'exams') {
          setSelectedExamId(null);
        }
        setPendingAdminTab(null);
      }
      return;
    }

    const nextTab: AppTab =
      pendingAdminTab === 'exams' ||
      pendingAdminTab === 'homework' ||
      pendingAdminTab === 'materials'
        ? pendingAdminTab
        : 'exams';
    setPendingAdminTab(null);
    setIsCreateExamOpen(false);
    setDocuments([]);
    setCustomFolders([]);
    setLibraryExamLinks({});
    setCustomTopics([]);
    setCustomAttachments([]);
    setTopicExamLinks({});
    setStudents([]);
    setQuestionReports([]);
    setActiveTab(nextTab);
    void loadStudentExams(token);
  };

  const handleLogout = async () => {
    const tokenToRevoke = authToken;
    setAuthToken(null);
        setTeacherClassCodes([]);
        try {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    } catch {
      // Bỏ qua nếu trình duyệt chặn bộ nhớ cục bộ
    }

    setAuthState((prev) => ({
      ...prev,
      isAdmin: false,
      role: 'guest',
      student: null,
    }));
    setIsCreateExamOpen(false);
    setDocuments([]);
    setCustomFolders([]);
    setLibraryExamLinks({});
    setCustomTopics([]);
    setCustomAttachments([]);
    setTopicExamLinks({});
    setStudents([]);
    setQuestionReports([]);
    setExams((prev) =>
      prev.map((exam) => ({
        ...exam,
        attemptCount: exam.attemptCount ?? exam.attempts.length,
        attempts: [],
      })),
    );

    if (!GUEST_ALLOWED_TABS.includes(activeTab)) {
      setActiveTab('intro');
    }

    if (tokenToRevoke) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: authHeaders(tokenToRevoke),
        });
      } catch {
        // Ignore network errors during logout
      }
    }
  };

  const handleChangeTab = (tab: AppTab) => {
    if (tab === 'materials' && authState.role === 'guest') {
      handleOpenLogin('student', 'materials');
      return;
    }
    if (authState.role === 'student' || authState.role === 'teacher') {
      setActiveTab(
        tab === 'exams' || tab === 'homework' || tab === 'materials'
          ? tab
          : 'exams',
      );
      if (tab !== 'exams') {
        setSelectedExamId(null);
      }
      return;
    }

    const isAdminTab =
      tab === 'library' ||
      tab === 'notebook' ||
      tab === 'analytics' ||
      tab === 'students';
    if (isAdminTab && !authState.isAdmin) {
      handleOpenLogin('admin', tab);
      return;
    }

    setActiveTab(tab);
    if (tab !== 'exams') {
      setSelectedExamId(null);
    }
  };

    const handleOpenCreateExam = () => {
    if (!canManageExamsAndHomework) {
      handleOpenLogin('admin', 'exams');
      return;
    }
    setIsCreateExamOpen(true);
  };


  const handleExamCreated = (newExam: Exam) => {
    setExams((prev) => [newExam, ...prev]);
    setActiveTab('exams');
    setSelectedExamId(null);
  };

    const handleDeleteExam = async (examId: string) => {
    if (!canManageExamsAndHomework || !authToken) {
      handleOpenLogin('admin');
      return;
    }

    try {
      const res = await fetch(`/api/exams/${encodeURIComponent(examId)}`, {
        method: 'DELETE',
        headers: authHeaders(authToken),
      });
      if (!res.ok) return;
      setExams((prev) => prev.filter((e) => e.id !== examId));
      if (selectedExamId === examId) setSelectedExamId(null);
    } catch {
      // Ignore network error silently
    }
  };

  const handleAttemptSaved = (examId: string, attempt: ExamAttempt) => {
    setExams((prev) =>
      prev.map((exam) =>
        exam.id === examId
          ? {
              ...exam,
              attemptCount: (exam.attemptCount ?? exam.attempts.length) + 1,
              attempts:
                               canManageExamsAndHomework || authState.role === 'student'
                  ? [attempt, ...exam.attempts].slice(0, 50)
                  : exam.attempts,
            }
          : exam,
      ),
    );
  };

  const handleAttemptUpdated = (examId: string, updatedAttempt: ExamAttempt) => {
    setExams((prev) =>
      prev.map((exam) =>
        exam.id === examId
          ? {
              ...exam,
              attempts: exam.attempts.map((att) =>
                att.id === updatedAttempt.id ? updatedAttempt : att,
              ),
            }
          : exam,
      ),
    );
  };

  const handleDocumentsAdded = (added: LibraryDocument[]) => {
    setDocuments((prev) => [...added, ...prev]);
  };

  const handleDocumentUpdated = (updated: LibraryDocument) => {
    setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleDocumentDeleted = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleCustomFolderCreated = (folder: CustomLibraryFolder) => {
    setCustomFolders((prev) => {
      if (prev.some((f) => f.folderPath.toLowerCase() === folder.folderPath.toLowerCase())) {
        return prev;
      }
      return [folder, ...prev];
    });
  };

  const handleFolderDeleted = (folderPath: string) => {
    setDocuments((prev) => prev.filter((d) => d.folderPath !== folderPath));
    setCustomFolders((prev) => prev.filter((f) => f.folderPath !== folderPath));
    setLibraryExamLinks((prev) => {
      const next = { ...prev };
      delete next[folderPath];
      return next;
    });
  };

  const handleFolderExamLinksUpdated = (folderPath: string, links: FolderExamLink[]) => {
    setLibraryExamLinks((prev) => {
      const next = { ...prev };
      if (links.length > 0) {
        next[folderPath] = links;
      } else {
        delete next[folderPath];
      }
      return next;
    });
  };

  const handleTopicCreated = (topic: NotebookTopic) => {
    setCustomTopics((prev) => [topic, ...prev]);
  };

  const handleTopicDeleted = (topicId: string) => {
    setCustomTopics((prev) => prev.filter((t) => t.id !== topicId));
    setCustomAttachments((prev) => prev.filter((a) => a.topicId !== topicId));
    setTopicExamLinks((prev) => {
      const next = { ...prev };
      delete next[topicId];
      return next;
    });
  };

  const handleAttachmentsAdded = (added: NotebookAttachment[]) => {
    setCustomAttachments((prev) => [...added, ...prev]);
  };

  const handleAttachmentDeleted = (docId: string) => {
    setCustomAttachments((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleExamLinksUpdated = (topicId: string, examIds: string[]) => {
    setTopicExamLinks((prev) => {
      const next = { ...prev };
      if (examIds.length > 0) {
        next[topicId] = examIds;
      } else {
        delete next[topicId];
      }
      return next;
    });
  };

  const handleStudentCreated = (student: StudentAccount) => {
    setStudents((prev) => [student, ...prev]);
  };

  const handleStudentUpdated = (updated: StudentAccount) => {
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleStudentDeleted = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
  };

  const handleReportResolved = (updated: QuestionErrorReport) => {
    setQuestionReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleLaunchExam = (examId: string) => {
    setSelectedExamId(examId);
    setActiveTab('exams');
  };

  const isRestrictedTab =
    activeTab === 'library' ||
    activeTab === 'notebook' ||
    activeTab === 'analytics' ||
    activeTab === 'students';

   const effectiveTab: AppTab =
    authState.role === 'student' || authState.role === 'teacher'
      ? activeTab === 'exams' ||
        activeTab === 'homework' ||
        activeTab === 'materials'
        ? activeTab
        : 'exams'
      : authState.role === 'guest' && !GUEST_ALLOWED_TABS.includes(activeTab)
        ? 'intro'
        : activeTab;
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopBar
        activeTab={effectiveTab}
        role={authState.role}
        student={authState.student}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onChangeTab={handleChangeTab}
        onOpenCreateExam={handleOpenCreateExam}
        onOpenLogin={(role) => handleOpenLogin(role ?? 'student', null)}
        onLogout={() => void handleLogout()}
      />

      <main className="flex-1">
        {loadError && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-6">
            <p
              role="alert"
              className="text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3"
            >
              {loadError}
            </p>
          </div>
        )}

        {isLoading && exams.length === 0 ? (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-16 text-sm text-slate-500 dark:text-slate-400">
            Đang tải dữ liệu ứng dụng...
          </div>
        ) : (
          <div key={effectiveTab} className="animate-tab-enter">
            {effectiveTab === 'intro' && (
              <IntroView
                role={authState.role}
                examCount={exams.length}
                documentCount={documents.length}
                folderCount={folderCount}
                totalAttempts={totalAttempts}
                notebookTopicCount={allNotebookTopics.length}
                notebookSectionCount={NOTEBOOK_SECTIONS.length}
                onNavigateTab={handleChangeTab}
                onOpenCreateExam={handleOpenCreateExam}
                onOpenLogin={(role) => handleOpenLogin(role ?? 'student', null)}
              />
            )}

            {effectiveTab === 'exams' && (
              <ExamsView
                exams={exams}
                role={authState.role}
                student={authState.student}
                authToken={authToken}
                selectedExamId={selectedExamId}
                onSelectExam={setSelectedExamId}
                onOpenCreateExam={handleOpenCreateExam}
                onOpenStudentLogin={() => handleOpenLogin('student', null)}
                onDeleteExam={(id) => void handleDeleteExam(id)}
                onAttemptSaved={handleAttemptSaved}
              />
            )}

            {effectiveTab === 'homework' && (
              <HomeworkPage
                token={authToken}
                isAdmin={canManageExamsAndHomework}
                studentClassName={authState.student?.className}
                teacherClassCodes={isTeacher ? teacherClassCodes : undefined}
              />
            )}
            {effectiveTab === 'materials' && authState.role !== 'guest' && (
              <ClassMaterialsPage
                token={authToken}
                role={authState.role}
                studentClassName={authState.student?.className}
                teacherClassCodes={isTeacher ? teacherClassCodes : undefined}
              />
            )}

            {effectiveTab !== 'exams' && isRestrictedTab && !authState.isAdmin && (
              <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center gap-4">
                  <Shield className="w-8 h-8 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                    Khu vực dành riêng cho Quản trị viên (Admin)
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Thư viện đề thi, Thư viện tài liệu, Thống kê kết quả và Tài khoản học sinh chỉ dành cho tài khoản Quản trị viên.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenLogin('admin', activeTab)}
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                    >
                      Đăng nhập Admin
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChangeTab('exams')}
                      className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
                    >
                      Về Đề thi online
                    </button>
                  </div>
                </div>
              </div>
            )}

            {effectiveTab === 'library' && authState.isAdmin && (
              <LibraryDocsView
                documents={documents}
                customFolders={customFolders}
                exams={exams}
                folderExamLinks={libraryExamLinks}
                adminToken={authToken}
                onDocumentsAdded={handleDocumentsAdded}
                onDocumentUpdated={handleDocumentUpdated}
                onDocumentDeleted={handleDocumentDeleted}
                onCustomFolderCreated={handleCustomFolderCreated}
                onFolderDeleted={handleFolderDeleted}
                onFolderExamLinksUpdated={handleFolderExamLinksUpdated}
                onLaunchExam={handleLaunchExam}
              />
            )}

            {effectiveTab === 'notebook' && authState.isAdmin && (
              <NotebookView
                topics={allNotebookTopics}
                attachments={customAttachments}
                exams={exams}
                topicExamLinks={topicExamLinks}
                adminToken={authToken}
                onTopicCreated={handleTopicCreated}
                onTopicDeleted={(id) => void handleTopicDeleted(id)}
                onAttachmentsAdded={handleAttachmentsAdded}
                onAttachmentDeleted={(id) => void handleAttachmentDeleted(id)}
                onExamLinksUpdated={handleExamLinksUpdated}
                onLaunchExam={handleLaunchExam}
              />
            )}

            {effectiveTab === 'analytics' && authState.isAdmin && (
              <AnalyticsView
                exams={exams}
                students={students}
                questionReports={questionReports}
                theme={theme}
                adminToken={authToken}
                isLoading={isLoadingAdminData}
                onLaunchExam={handleLaunchExam}
                onAttemptUpdated={handleAttemptUpdated}
                onReportResolved={handleReportResolved}
              />
            )}

                        {effectiveTab === 'students' && authState.isAdmin && (
              <div className="space-y-6">
                <StudentAccountsView
                  students={students}
                  exams={exams}
                  adminToken={authToken}
                  onStudentCreated={handleStudentCreated}
                  onStudentUpdated={handleStudentUpdated}
                  onStudentDeleted={handleStudentDeleted}
                  onLaunchExam={handleLaunchExam}
                />
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-8">
                  <TeacherAccountsPanel token={authToken} />
                </div>
              </div>
            )}

          </div>
        )}
      </main>


           {canManageExamsAndHomework && (
               <CreateExamModal
          isOpen={isCreateExamOpen}
          adminToken={authToken}
          onClose={() => setIsCreateExamOpen(false)}
          onExamCreated={handleExamCreated}
          teacherClassCodes={isTeacher ? teacherClassCodes : undefined}
        />
      )}

      <AdminLoginModal
        isOpen={isLoginModalOpen}
        initialRoleTab={loginModalRole}
        authState={authState}
        onClose={() => {
          setIsLoginModalOpen(false);
          setPendingAdminTab(null);
        }}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}
