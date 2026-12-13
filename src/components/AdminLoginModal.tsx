import { useEffect, useState, type FormEvent } from 'react';
import { GraduationCap, KeyRound, ShieldCheck, User, X } from 'lucide-react';
import type { AdminAuthState, StudentSessionUser } from '../types/app';

interface AdminLoginModalProps {
  isOpen: boolean;
    initialRoleTab?: 'student' | 'teacher' | 'admin';
  authState: AdminAuthState;
  onClose: () => void;
  onAuthenticated: (token: string, nextState: AdminAuthState) => void;
}

export function AdminLoginModal({
  isOpen,
  initialRoleTab = 'student',
  authState,
  onClose,
  onAuthenticated,
}: AdminLoginModalProps) {
  const [roleTab, setRoleTab] = useState<'student' | 'teacher' | 'admin'>(initialRoleTab);
  const [username, setUsername] = useState('');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setUsername('');
      setPasscode('');
      setConfirmPasscode('');
      setErrorMessage('');
      return;
    }
    setRoleTab(initialRoleTab);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, initialRoleTab, isSubmitting, onClose]);

  if (!isOpen) return null;

  const isFirstRunAdminSetup = roleTab === 'admin' && authState.mode === 'unclaimed';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (roleTab === 'student') {
      const cleanUser = username.trim().toLowerCase();
      if (!cleanUser || !passcode) {
        setErrorMessage('Vui lòng nhập tên đăng nhập và mật khẩu học sinh.');
        return;
      }
      setIsSubmitting(true);
      try {
        const res = await fetch('/api/auth/student-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, password: passcode }),
        });
        const data = (await res.json()) as {
          token?: string;
          student?: StudentSessionUser;
          mode?: 'env' | 'claimed' | 'unclaimed';
          error?: string;
        };
        if (!res.ok || !data.token || !data.student) {
          throw new Error(data.error || 'Không thể đăng nhập tài khoản học sinh.');
        }

        onAuthenticated(data.token, {
          isAdmin: false,
          role: 'student',
          student: data.student,
          isConfigured: authState.isConfigured,
          mode: data.mode ?? authState.mode,
        });
        onClose();
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Lỗi đăng nhập học sinh.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }
        if (roleTab === 'teacher') {
      const cleanUser = username.trim().toLowerCase();
      if (!cleanUser || !passcode) {
        setErrorMessage('Vui lòng nhập tên đăng nhập và mật khẩu giáo viên.');
        return;
      }
      setIsSubmitting(true);
      try {
        const res = await fetch('/api/auth/teacher-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, passcode }),
        });
        const data = (await res.json()) as {
          token?: string;
          classCodes?: string[];
          error?: string;
        };
        if (!res.ok || !data.token) {
          throw new Error(data.error || 'Không thể đăng nhập tài khoản giáo viên.');
        }

        onAuthenticated(data.token, {
          isAdmin: false,
          role: 'teacher',
          student: null,
          isConfigured: authState.isConfigured,
          mode: authState.mode,
          classCodes: Array.isArray(data.classCodes) ? data.classCodes : [],
        } as AdminAuthState);
        onClose();
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Lỗi đăng nhập giáo viên.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const clean = passcode.trim();
    if (isFirstRunAdminSetup) {
      if (clean.length < 6) {
        setErrorMessage('Mật khẩu Admin cần tối thiểu 6 ký tự.');
        return;
      }
      if (clean !== confirmPasscode.trim()) {
        setErrorMessage('Mật khẩu xác nhận không khớp.');
        return;
      }
    } else if (!clean) {
      setErrorMessage('Vui lòng nhập mật khẩu Quản trị viên.');
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = isFirstRunAdminSetup ? '/api/auth/setup-admin' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: clean }),
      });
      const data = (await res.json()) as {
        token?: string;
        isAdmin?: boolean;
        isConfigured?: boolean;
        mode?: 'env' | 'claimed' | 'unclaimed';
        error?: string;
      };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Không thể xác thực quyền Quản trị viên.');
      }

      onAuthenticated(data.token, {
        isAdmin: true,
        role: 'admin',
        student: null,
        isConfigured: true,
        mode: data.mode ?? (isFirstRunAdminSetup ? 'claimed' : authState.mode),
      });
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi xác thực Quản trị viên.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 dark:bg-slate-950/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {roleTab === 'student' || roleTab === 'teacher' ? (
              <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            )}
            <div>
                            <h2
                id="auth-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {roleTab === 'student'
                  ? 'Đăng nhập Tài khoản Học sinh'
                  : roleTab === 'teacher'
                    ? 'Đăng nhập Tài khoản Giáo viên'
                    : isFirstRunAdminSetup
                      ? 'Thiết lập Quản trị viên (Lần đầu)'
                      : 'Đăng nhập Quản trị viên (Admin)'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {roleTab === 'student'
                  ? 'Chỉ sử dụng khu vực Đề thi online'
                  : roleTab === 'teacher'
                    ? 'Quản lý Đề thi online & Nộp bài tập theo lớp phụ trách'
                    : 'Toàn quyền tạo đề, quản lý học sinh & xem thống kê'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Đóng hộp thoại đăng nhập"
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setRoleTab('student');
                setErrorMessage('');
                setPasscode('');
              }}
              className={`py-2 px-3 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                roleTab === 'student'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
                            Học sinh
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleTab('teacher');
                setErrorMessage('');
                setPasscode('');
              }}
              className={`py-2 px-3 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                roleTab === 'teacher'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Giáo viên
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleTab('admin');
                setErrorMessage('');
                setPasscode('');
              }}
              className={`py-2 px-3 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                roleTab === 'admin'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Quản trị viên (Admin)
            </button>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-6 flex flex-col gap-4">
          {roleTab === 'student' || roleTab === 'teacher' ? (
            <>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Đăng nhập bằng tài khoản và mật khẩu do Admin cấp. Tài khoản học sinh chỉ được làm bài tại mục <strong>Đề thi online</strong>, không được chỉnh sửa đề hay truy cập các khu vực quản trị.
              </p>
              <div>
                <label
                  htmlFor="student-username-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {roleTab === 'teacher' ? 'Tên đăng nhập giáo viên *' : 'Tên đăng nhập học sinh *'}
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="student-username-input"
                    type="text"
                    autoFocus
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ví dụ: minhanh12a"
                    className="w-full pl-9 pr-3.5 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="student-password-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Mật khẩu *
                </label>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="student-password-input"
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Nhập mật khẩu được cấp..."
                    className="w-full pl-9 pr-3.5 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Chưa có tài khoản? Nhắn tin Zalo <strong className="text-slate-800 dark:text-slate-200">0775072008</strong> (Tác giả Nguyễn Công Hậu) để đăng ký sử dụng.
              </p>
            </>
          ) : (
            <>
              {isFirstRunAdminSetup ? (
                <p className="text-xs text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-xl px-3.5 py-2.5 leading-relaxed">
                  Hệ thống chưa có mật khẩu Admin. Hãy tạo mật khẩu Quản trị viên đầu tiên (tối thiểu 6 ký tự) hoặc cấu hình biến <span className="font-mono">ADMIN_PASSCODE</span> trên máy chủ.
                </p>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Chỉ tài khoản Admin mới được phép tạo đề thi online, cấp tài khoản học sinh, ghi nhận đánh giá theo ngày, truy cập Thư viện và Thống kê kết quả.
                </p>
              )}

              <div>
                <label
                  htmlFor="admin-passcode-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {isFirstRunAdminSetup ? 'Tạo mật khẩu Admin *' : 'Mật khẩu Quản trị viên *'}
                </label>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-passcode-input"
                    type="password"
                    autoFocus
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder={isFirstRunAdminSetup ? 'Nhập mật khẩu tối thiểu 6 ký tự' : 'Nhập mật khẩu Admin...'}
                    className="w-full pl-9 pr-3.5 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {isFirstRunAdminSetup && (
                <div>
                  <label
                    htmlFor="admin-passcode-confirm"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Xác nhận mật khẩu Admin *
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Nhập lại mật khẩu Admin"
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>
              )}
            </>
          )}

          {errorMessage && (
            <p
              role="alert"
              className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer"
            >
                            {isSubmitting
                ? 'Đang xác thực...'
                : roleTab === 'student'
                  ? 'Đăng nhập Học sinh'
                  : roleTab === 'teacher'
                    ? 'Đăng nhập Giáo viên'
                    : isFirstRunAdminSetup
                      ? 'Thiết lập & Đăng nhập'
                      : 'Đăng nhập Admin'}

            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
