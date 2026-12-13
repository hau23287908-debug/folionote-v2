import { GraduationCap, LogOut, Moon, Shield, ShieldCheck, Sun } from 'lucide-react';
import type { AppTab, AuthRole, StudentSessionUser, ThemeMode } from '../types/app';

interface TopBarProps {
  activeTab: AppTab;
  role: AuthRole;
  student?: StudentSessionUser | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onChangeTab: (tab: AppTab) => void;
  onOpenCreateExam: () => void;
  onOpenLogin: (initialRole?: 'student' | 'admin') => void;
  onLogout: () => void;
}

const PUBLIC_NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'intro', label: 'Giới thiệu' },
  { id: 'exams', label: 'Đề thi online' },
  { id: 'homework', label: 'Nộp bài tập' },
];

const STUDENT_NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'exams', label: 'Đề thi online' },
  { id: 'homework', label: 'Nộp bài tập' },
  { id: 'materials', label: 'Kho tài liệu' },

];

const ADMIN_NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'materials', label: 'Kho tài liệu' },
  { id: 'library', label: 'Thư viện đề thi' },
  { id: 'notebook', label: 'Thư viện tài liệu' },
  { id: 'analytics', label: 'Thống kê kết quả' },
  { id: 'students', label: 'Tài khoản học sinh' },
];

export function TopBar({
  activeTab,
  role,
  student,
  theme,
  onToggleTheme,
  onChangeTab,
  onOpenCreateExam,
  onOpenLogin,
  onLogout,
}: TopBarProps) {
  const isAdmin = role === 'admin';
  const isTeacher = role === 'teacher';
  const isStudent = role === 'student';
  const canManage = isAdmin || isTeacher;

  const visibleNavItems = isAdmin
    ? [...PUBLIC_NAV_ITEMS, ...ADMIN_NAV_ITEMS]
    : isStudent || isTeacher
      ? STUDENT_NAV_ITEMS
      : PUBLIC_NAV_ITEMS;
  const isDark = theme === 'dark';

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 transition-colors">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => onChangeTab(isStudent || isTeacher ? 'exams' : 'intro')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
        >
          FolioNote
        </button>

        <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-5">
          {visibleNavItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded ${
                  isActive
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-blue-600 dark:bg-blue-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
            title={isDark ? 'Chế độ sáng' : 'Chế độ tối'}
            className="px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">Sáng</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-700" aria-hidden="true" />
                <span className="hidden sm:inline">Tối</span>
              </>
            )}
          </button>

          {canManage ? (
            <>
              <button
                type="button"
                onClick={onLogout}
                aria-label={isAdmin ? 'Đăng xuất quyền quản trị' : 'Đăng xuất tài khoản giáo viên'}
                title={isAdmin ? 'Đang đăng nhập quản trị · Bấm để đăng xuất' : 'Đang đăng nhập giáo viên · Bấm để đăng xuất'}
                className="px-2.5 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{isAdmin ? 'Quản trị' : 'Giáo viên'}</span>
                <LogOut className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenCreateExam}
                className="px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Tạo đề thi online
              </button>
            </>
          ) : isStudent ? (

            <button
              type="button"
              onClick={onLogout}
              aria-label="Đăng xuất tài khoản học sinh"
              title="Đang đăng nhập Học sinh · Bấm để đăng xuất"
              className="px-3 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="max-w-[140px] truncate">{student?.fullName || 'Học sinh'}</span>
              <LogOut className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenLogin('student')}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Đăng nhập</span>
            </button>
          )}
        </div>
      </div>

      <nav
        aria-label="Điều hướng di động"
        className="lg:hidden border-t border-slate-100 dark:border-slate-800 px-4 flex items-center gap-4 overflow-x-auto"
      >
        {visibleNavItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`py-2.5 px-1.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-blue-600 dark:border-blue-400 text-slate-900 dark:text-slate-100'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
