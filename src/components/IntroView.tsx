import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  FileText,
  FolderUp,
  GraduationCap,
  Layers,
  MessageCircle,
  Phone,
  Shield,
  Users,
} from 'lucide-react';
import type { AppTab, AuthRole } from '../types/app';

interface IntroViewProps {
  role: AuthRole;
  examCount: number;
  documentCount: number;
  folderCount: number;
  totalAttempts: number;
  notebookTopicCount: number;
  notebookSectionCount: number;
  onNavigateTab: (tab: AppTab) => void;
  onOpenCreateExam: () => void;
  onOpenLogin: (initialRole?: 'student' | 'admin') => void;
}

export function IntroView({
  role,
  examCount,
  documentCount,
  folderCount,
  totalAttempts,
  notebookTopicCount,
  notebookSectionCount,
  onNavigateTab,
  onOpenCreateExam,
  onOpenLogin,
}: IntroViewProps) {
  const isAdmin = role === 'admin';

  const featureCards: Array<{
    number: string;
    tab: AppTab;
    title: string;
    problemLabel: string;
    description: string;
    actionLabel: string;
    icon: typeof Layers;
    meta: string;
    adminOnly?: boolean;
  }> = [
    {
      number: '01',
      tab: 'exams',
      title: 'Thi Online 4 Dạng Chuẩn Mới & Chấm Điểm Thông Minh',
      problemLabel: 'Dành cho Học sinh & Giáo viên',
      description:
        'Làm bài mượt mà như ứng dụng chuyên biệt với đủ 4 dạng: Trắc nghiệm 4 lựa chọn, Đúng/Sai 4 ý (chấm lũy tiến 0.1 → 0.25 → 0.5 → 1.0 điểm), Trả lời ngắn chuẩn hóa và Tự luận chụp/tải ảnh bài làm. Hiển thị công thức Toán – Lý – Hóa LaTeX rõ nét.',
      actionLabel: 'Vào Đề thi online',
      icon: BookOpenCheck,
      meta: `${examCount} đề thi · ${totalAttempts} lượt làm bài`,
    },
    {
      number: '02',
      tab: 'students',
      title: 'Cấp Tài Khoản Học Sinh & Đánh Giá Theo Từng Ngày',
      problemLabel: 'Quản lý lớp học & Phân quyền chặt chẽ',
      description:
        'Giáo viên tạo tài khoản và mật khẩu riêng cho từng học sinh. Học sinh đăng nhập vào chỉ được làm bài tại mục Đề thi online, không thể chỉnh sửa đề hay truy cập kho tài liệu; đồng thời giáo viên ghi nhận nhận xét tiến bộ theo từng ngày.',
      actionLabel: isAdmin ? 'Mở Tài khoản học sinh' : 'Đăng nhập Học sinh',
      icon: Users,
      meta: isAdmin ? 'Đang mở cho Quản trị viên' : 'Tài khoản do giáo viên cấp',
      adminOnly: true,
    },
    {
      number: '03',
      tab: 'library',
      title: 'Thư Viện Đề Thi Phân Chia Theo Lớp, Kỳ Thi & Từng Năm',
      problemLabel: 'Kho đề chuyên sâu cho giáo viên (Admin)',
      description:
        'Tổ chức khoa học từ Lớp 1–12 (Quá trình, Giữa kỳ, Cuối kỳ, Chuyển cấp), Chuyên C2, Chuyên C3 (VMO, IMO, Trại hè Hùng Vương, Duyên hải & ĐBBB, 30/4), Đại học, đến Thạc sĩ & Nghiên cứu sinh để lưu trữ và gán đề theo từng năm.',
      actionLabel: 'Mở Thư viện đề thi',
      icon: FolderUp,
      meta: `${documentCount} đề lưu · ${folderCount} thư mục`,
      adminOnly: true,
    },
    {
      number: '04',
      tab: 'notebook',
      title: 'Thư Viện Tài Liệu 6 Phân Khu Giảng Dạy Chuyên Sâu',
      problemLabel: 'Lộ trình từ Lớp 1 đến Sau đại học & Olympic Quốc tế',
      description:
        'Hệ thống hàng nghìn chuyên đề phục vụ giảng dạy trực tiếp: Lớp 1–12, Chuyên C2, Chuyên C3, 22 ngành Đại học, Olympic Sinh viên Quốc tế (IMC, ICPC, OLP Tin/Lý/Hóa/Cơ học) và Thạc sĩ. Nhập nhanh đề từ file Word (.docx) kèm hình ảnh.',
      actionLabel: 'Mở Thư viện tài liệu',
      icon: FileText,
      meta: `${notebookTopicCount} chuyên đề · ${notebookSectionCount} phân khu`,
      adminOnly: true,
    },
    {
      number: '05',
      tab: 'analytics',
      title: 'Thống Kê Kết Quả, Phân Phối Điểm & Xuất Báo Cáo PDF',
      problemLabel: 'Đo lường & So sánh chất lượng giữa các kỳ thi',
      description:
        'Trực quan hóa bằng biểu đồ phân phối điểm số học sinh thang 10, bảng so sánh điểm trung bình – cao nhất – thấp nhất – tỷ lệ đạt giữa các kỳ thi, chấm bài tự luận nộp ảnh và xuất báo cáo PDF chỉ trong một chạm.',
      actionLabel: 'Mở Thống kê kết quả',
      icon: BarChart3,
      meta: `${totalAttempts} lượt nộp · Xuất PDF`,
      adminOnly: true,
    },
  ];

  const visibleCards = isAdmin
    ? featureCards
    : featureCards.slice(0, 2);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col gap-12">
      {/* Hero section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-slate-200 dark:border-slate-800 pb-10">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <p className="text-xs font-medium uppercase tracking-wider text-blue-700 dark:text-blue-400">
            Nền tảng Dạy học, Luyện thi &amp; Đánh giá Năng lực Toàn diện
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.15]">
            Giải pháp tổ chức thi online, quản lý học sinh và kho chuyên đề giảng dạy từ Lớp 1 đến Thạc sĩ.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
            FolioNote được xây dựng dành cho giáo viên luyện thi, trung tâm bồi dưỡng học sinh giỏi và người học muốn ôn luyện bài bản: hỗ trợ đầy đủ 4 dạng câu hỏi chuẩn mới, công thức LaTeX sắc nét, nhập đề từ Word kèm hình ảnh, chấm tự luận qua ảnh chụp và theo dõi tiến bộ của từng học sinh mỗi ngày.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigateTab('exams')}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Vào mục Đề thi online
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={onOpenCreateExam}
                  className="px-5 py-2.5 text-sm font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Tạo đề thi online
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('students')}
                  className="px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Tài khoản học sinh
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('analytics')}
                  className="px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Thống kê kết quả
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenLogin('student')}
                  className="px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  Đăng nhập Học sinh
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLogin('admin')}
                  className="px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  Đăng nhập Admin
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right overview ledger */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col gap-5">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Hệ thống mang lại giá trị gì cho bạn?
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {isAdmin
                ? 'Đang mở khóa đầy đủ kho đề thi, thư viện chuyên đề, quản lý học sinh và thống kê kết quả cho Quản trị viên.'
                : 'Học sinh được cấp tài khoản để thi online nghiêm túc và nhận đánh giá tiến bộ; giáo viên quản lý toàn bộ ngân hàng đề và thống kê.'}
            </p>
          </div>

          <dl className={`grid ${isAdmin ? 'grid-cols-3' : 'grid-cols-2'} gap-4 border-t border-slate-100 dark:border-slate-800 pt-5`}>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Đề thi online</dt>
              <dd className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                {examCount}
              </dd>
            </div>
            {isAdmin ? (
              <>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Đề lưu thư viện</dt>
                  <dd className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                    {documentCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Chuyên đề tài liệu</dt>
                  <dd className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                    {notebookTopicCount}
                  </dd>
                </div>
              </>
            ) : (
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">Lượt làm bài</dt>
                <dd className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                  {totalAttempts}
                </dd>
              </div>
            )}
          </dl>

          <ul className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-col gap-2 text-xs text-slate-600 dark:text-slate-300">
            <li>• 4 dạng câu hỏi: Trắc nghiệm A/B/C/D, Đúng/Sai 4 ý, Trả lời ngắn, Tự luận nộp ảnh</li>
            <li>• Nhập công thức Toán–Lý–Hóa (LaTeX), dán ảnh trực tiếp &amp; nhập đề từ file Word</li>
            <li>• Cấp tài khoản học sinh phân quyền riêng &amp; đánh giá học tập theo từng ngày</li>
          </ul>
        </div>
      </section>

      {/* Numbered Section Breakdown */}
      <section aria-labelledby="sections-heading" className="flex flex-col gap-6">
        <div>
          <h2
            id="sections-heading"
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100"
          >
            Ứng dụng FolioNote dùng để làm gì?
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {isAdmin
              ? 'Toàn bộ 5 phân khu dành cho giảng dạy, tổ chức thi, quản lý học sinh và phân tích kết quả.'
              : 'Học sinh đăng nhập bằng tài khoản được cấp để làm bài tại Đề thi online. Đăng nhập Admin để sử dụng trọn bộ 5 phân khu quản lý lớp học & kho đề thi.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleCards.map((section) => {
            const Icon = section.icon;
            return (
              <article
                key={section.number}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                        {section.number}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {section.problemLabel}
                      </span>
                    </div>
                    <Icon className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  </div>

                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {section.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {section.description}
                  </p>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {section.meta}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (section.adminOnly && !isAdmin) {
                        onOpenLogin(section.tab === 'students' ? 'student' : 'admin');
                        return;
                      }
                      onNavigateTab(section.tab);
                    }}
                    className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {section.actionLabel}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}

          {!isAdmin && (
            <article className="md:col-span-2 bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    Khu vực Quản trị viên &amp; Giáo viên (Chỉ Admin)
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Các tính năng tạo Đề thi online, Thư viện đề thi, Thư viện tài liệu, Thống kê kết quả và Tài khoản học sinh được bảo vệ riêng cho Quản trị viên.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenLogin('admin')}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                Đăng nhập Admin
              </button>
            </article>
          )}
        </div>
      </section>

      {/* Author & Registration Contact Section */}
      <section
        aria-labelledby="author-contact-heading"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="flex flex-col gap-2 max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-wider text-blue-700 dark:text-blue-400">
            Đăng ký sử dụng &amp; Hỗ trợ trực tiếp
          </p>
          <h2
            id="author-contact-heading"
            className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100"
          >
            Tác giả: Nguyễn Công Hậu
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Nếu quý thầy cô, phụ huynh hoặc học sinh muốn đăng ký sử dụng hệ thống, mở tài khoản học sinh hay nhận tư vấn triển khai cho lớp học của mình, vui lòng nhắn tin trực tiếp qua{' '}
            <strong className="text-slate-900 dark:text-slate-100">Zalo</strong> theo số điện thoại{' '}
            <strong className="font-mono text-blue-700 dark:text-blue-400 tabular-nums">
              0775072008
            </strong>
            .
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <a
            href="https://zalo.me/0775072008"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            Nhắn tin Zalo: 0775072008
          </a>
          <a
            href="tel:0775072008"
            className="px-5 py-3 text-sm font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl inline-flex items-center justify-center gap-2 whitespace-nowrap tabular-nums transition-colors"
          >
            <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            Gọi 0775072008
          </a>
        </div>
      </section>
    </div>
  );
}
