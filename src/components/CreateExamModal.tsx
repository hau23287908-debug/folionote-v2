import { useEffect, useState, type ClipboardEvent, type FormEvent } from 'react';
import {
  Eye,
  FileUp,
  ImagePlus,
  Lock,
  Plus,
  Shuffle,
  Sparkles,
  Trash2,
  X,
  ShieldAlert,
} from 'lucide-react';
import type { Exam, ExamAccessMode, ExamQuestion, QuestionType } from '../types/app';
import { authHeaders } from '../utils/authFetch';
import { parseExamQuestionsFromText } from '../utils/examGrading';
import { uploadImageAsset } from '../utils/imageUpload';
import { MathText } from './MathText';

interface CreateExamModalProps {
  isOpen: boolean;
  adminToken: string | null;
  onClose: () => void;
  onExamCreated: (exam: Exam) => void;
  teacherClassCodes?: string[];
}

type BuilderMode = 'manual' | 'word' | 'ai';

const QUESTION_TYPE_LABELS: Array<{ id: QuestionType; label: string; hint: string }> = [
  { id: 'trac_nghiem', label: '1. Trắc nghiệm A/B/C/D', hint: '4 lựa chọn, 1 đáp án đúng' },
  {
    id: 'dung_sai',
    label: '2. Đúng / Sai (4 ý a,b,c,d)',
    hint: 'Đúng 1 ý: 0.1đ · 2 ý: 0.25đ · 3 ý: 0.5đ · 4 ý: 1.0đ',
  },
  { id: 'tra_loi_ngan', label: '3. Trả lời ngắn', hint: 'Tự động xóa khoảng trắng & đổi dấu phẩy sang dấu chấm' },
  { id: 'tu_luan', label: '4. Tự luận nộp ảnh', hint: 'Học sinh chụp/tải ảnh bài làm để giáo viên chấm điểm' },
];

const LATEX_SNIPPETS = [
  { label: 'Phân số', snippet: '$\\frac{a}{b}$' },
  { label: 'Căn bậc 2', snippet: '$\\sqrt{x}$' },
  { label: 'Lũy thừa', snippet: '$x^2 + 2x - 3 = 0$' },
  { label: 'Tích phân', snippet: '$\\int_{a}^{b} f(x)\\,dx$' },
  { label: 'Véc-tơ', snippet: '$\\vec{F} = m\\vec{a}$' },
  { label: 'Phản ứng', snippet: '$\\mathrm{H_2SO_4} \\rightarrow 2\\mathrm{H^+} + \\mathrm{SO_4^{2-}}$' },
];

const SAMPLE_MULTI_TYPE_TEXT = `Câu 1: [Trắc nghiệm] Nghiệm của phương trình $x^2 - 5x + 6 = 0$ là:
A. $x = 1; x = 6$
*B. $x = 2; x = 3$
C. $x = -2; x = -3$
D. Vô nghiệm
Giải thích: Phân tích $(x - 2)(x - 3) = 0$.

Câu 2: [Đúng/Sai] Cho hàm số $f(x) = x^2 - 4x + 3$. Xét tính đúng sai của các mệnh đề sau:
a) Đồ thị hàm số có đỉnh $I(2; -1)$ [Đúng]
b) Phương trình $f(x) = 0$ có 2 nghiệm âm [Sai]
c) $f(0) = 3$ [Đúng]
d) Hàm số đồng biến trên $(0; +\\infty)$ [Sai]

Câu 3: [Trả lời ngắn] Tính giá trị biểu thức $P = \\frac{-5}{2}$ (làm tròn đến 1 chữ số thập phân):
Đáp án: -2.5

Câu 4: [Tự luận] Giải bất phương trình $\\sqrt{x + 2} \\ge x$ và trình bày các bước biến đổi tương đương.`;

function createBlankQuestion(index: number, type: QuestionType = 'trac_nghiem'): ExamQuestion {
  return {
    id: `q-draft-${Date.now()}-${index}`,
    loai_cau_hoi: type,
    prompt: '',
    maxPoints: type === 'tu_luan' ? 2 : 1,
    options: [
      { id: 'o-1', label: 'A', text: '' },
      { id: 'o-2', label: 'B', text: '' },
      { id: 'o-3', label: 'C', text: '' },
      { id: 'o-4', label: 'D', text: '' },
    ],
    correctOptionId: 'o-1',
    trueFalseItems: [
      { id: 'a', label: 'a', text: '', isCorrect: true },
      { id: 'b', label: 'b', text: '', isCorrect: false },
      { id: 'c', label: 'c', text: '', isCorrect: true },
      { id: 'd', label: 'd', text: '', isCorrect: false },
    ],
    shortAnswerCorrect: '',
    explanation: '',
  };
}

export function CreateExamModal({
  isOpen,
  adminToken,
  onClose,
  onExamCreated,
  teacherClassCodes,
}: CreateExamModalProps) {

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [authorName, setAuthorName] = useState('Nguyễn Công Hậu');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [description, setDescription] = useState('');

  // Privacy, shuffle & anti-cheat configuration
  const [accessMode, setAccessMode] = useState<ExamAccessMode>('accounts');
  const [classCode, setClassCode] = useState('');
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [shuffleOptions, setShuffleOptions] = useState(false);
  const [maxTabSwitches, setMaxTabSwitches] = useState(3);
  const [resultsPublished, setResultsPublished] = useState(true);
  const [strictOneByOne, setStrictOneByOne] = useState(false);
  const [secondsPerQuestion, setSecondsPerQuestion] = useState(0);
  const [requireFullscreen, setRequireFullscreen] = useState(false);
  const [requireWebcam, setRequireWebcam] = useState(false);
  const [openAt, setOpenAt] = useState('');
  const [closeAt, setCloseAt] = useState('');
  const [targetClassName, setTargetClassName] = useState('');
  const [tikzOpenIndex, setTikzOpenIndex] = useState<number | null>(null);
  const [tikzDrafts, setTikzDrafts] = useState<Record<number, string>>({});
  const [renderingTikzIndex, setRenderingTikzIndex] = useState<number | null>(null);
    const isScopedTeacher = Boolean(teacherClassCodes && teacherClassCodes.length > 0);

  useEffect(() => {
    if (!isOpen || !teacherClassCodes || teacherClassCodes.length === 0) return;
    setAccessMode('class_code');
    setClassCode((prev) => (teacherClassCodes.includes(prev) ? prev : teacherClassCodes[0]));
    setTargetClassName((prev) => (teacherClassCodes.includes(prev) ? prev : teacherClassCodes[0]));
  }, [isOpen, teacherClassCodes]);


  const [mode, setMode] = useState<BuilderMode>('manual');
  const [pasteText, setPasteText] = useState('');
  const [questions, setQuestions] = useState<ExamQuestion[]>(() => [createBlankQuestion(1)]);
  const [selectedWordFile, setSelectedWordFile] = useState<File | null>(null);
  const [selectedAiFile, setSelectedAiFile] = useState<File | null>(null);
  const [uploadingImageKey, setUploadingImageKey] = useState<string | null>(null);
  const [isImportingWord, setIsImportingWord] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting && !isExtracting && !isImportingWord) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, isExtracting, isImportingWord, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setTitle('');
    setSubject('');
    setAuthorName('Nguyễn Công Hậu');
    setDurationMinutes(45);
    setDescription('');
        setAccessMode(isScopedTeacher ? 'class_code' : 'accounts');
    setClassCode(isScopedTeacher ? teacherClassCodes![0] : '');
    setTargetClassName(isScopedTeacher ? teacherClassCodes![0] : '');
    setShuffleQuestions(false);
    setShuffleOptions(false);
    setMaxTabSwitches(3);
    setResultsPublished(true);
    setPasteText('');
    setQuestions([createBlankQuestion(1)]);
    setSelectedWordFile(null);
    setSelectedAiFile(null);
    setErrorMessage('');
    setInfoMessage('');
  };

  const handleClose = () => {
    if (isSubmitting || isExtracting || isImportingWord) return;
    onClose();
  };

  const updateQuestion = (index: number, updater: (q: ExamQuestion) => ExamQuestion) => {
    setQuestions((prev) => prev.map((q, idx) => (idx === index ? updater(q) : q)));
  };

  const handleUploadImage = async (
    qIdx: number,
    field: 'imageUrl' | 'explanationImageUrl',
    file: File,
  ) => {
    if (!adminToken) {
      setErrorMessage('Bạn cần đăng nhập quyền Admin để tải ảnh lên đề thi.');
      return;
    }
    setErrorMessage('');
    setUploadingImageKey(`${qIdx}:${field}`);
    try {
      const url = await uploadImageAsset(file, '/api/uploads/exam-image', adminToken);
      updateQuestion(qIdx, (prev) => ({ ...prev, [field]: url }));
      setInfoMessage(
        field === 'imageUrl'
          ? `Đã tải ảnh câu hỏi vào Câu ${qIdx + 1}.`
          : `Đã tải ảnh hướng dẫn giải vào Câu ${qIdx + 1}.`,
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể tải ảnh minh họa.');
    } finally {
      setUploadingImageKey(null);
    }
  };

  const handlePromptPaste = (qIdx: number, e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void handleUploadImage(qIdx, 'imageUrl', file);
          break;
        }
      }
    }
  };

  const handleChangeQuestionType = (qIdx: number, nextType: QuestionType) => {
    updateQuestion(qIdx, (prev) => ({
      ...prev,
      loai_cau_hoi: nextType,
      maxPoints: nextType === 'dung_sai' ? 1 : prev.maxPoints || (nextType === 'tu_luan' ? 2 : 1),
      options:
        prev.options && prev.options.length >= 2
          ? prev.options
          : createBlankQuestion(qIdx + 1).options,
      trueFalseItems:
        prev.trueFalseItems && prev.trueFalseItems.length >= 2
          ? prev.trueFalseItems
          : createBlankQuestion(qIdx + 1, 'dung_sai').trueFalseItems,
    }));
  };

  const handleParseText = () => {
    setErrorMessage('');
    setInfoMessage('');
    const parsed = parseExamQuestionsFromText(pasteText);
    if (parsed.length === 0) {
      setErrorMessage(
        'Không nhận diện được câu hỏi hợp lệ. Hãy bấm "Chèn mẫu 4 dạng câu hỏi" để xem cấu trúc chuẩn.',
      );
      return;
    }
    setQuestions(parsed);
    setMode('manual');
    setInfoMessage(`Đã tách thành công ${parsed.length} câu hỏi (xem trước trực tiếp ở cột phải).`);
  };

  const handleImportWordFile = async () => {
    if (!selectedWordFile) {
      setErrorMessage('Vui lòng chọn tệp Word (.docx) hoặc văn bản (.txt, .md).');
      return;
    }
    if (!adminToken) {
      setErrorMessage('Chỉ Quản trị viên mới được nhập tệp đề thi.');
      return;
    }

    setErrorMessage('');
    setInfoMessage('');
    setIsImportingWord(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedWordFile);

      const res = await fetch('/api/exams/import-word', {
        method: 'POST',
        headers: authHeaders(adminToken),
        body: formData,
      });
      const data = (await res.json()) as {
        questions?: ExamQuestion[];
        rawPreview?: string;
        extractedImageCount?: number;
        suggestedTitle?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Không thể đọc tệp Word/văn bản.');
      }

      if (!title.trim() && data.suggestedTitle) {
        setTitle(data.suggestedTitle);
      }
      if (data.rawPreview) {
        setPasteText(data.rawPreview);
      }
      const imported = data.questions ?? [];
      if (imported.length === 0) {
        setInfoMessage(
          'Đã đọc nội dung văn bản từ tệp lên khung soạn thảo. Hãy kiểm tra định dạng Câu 1:, A., B. hoặc a), b) rồi bấm Phân tích.',
        );
        return;
      }

      setQuestions(imported);
      setMode('manual');
      setInfoMessage(
        `Đã nhập thành công ${imported.length} câu hỏi từ tệp Word${
          data.extractedImageCount ? ` (tách ${data.extractedImageCount} ảnh minh họa)` : ''
        }.`,
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi nhập tệp Word.');
    } finally {
      setIsImportingWord(false);
    }
  };

  const handleExtractWithAI = async () => {
    if (!selectedAiFile && !pasteText.trim()) {
      setErrorMessage('Vui lòng chọn tệp đề thi (PDF, DOCX, TXT) hoặc dán nội dung đề.');
      return;
    }
    if (!adminToken) {
      setErrorMessage('Chỉ Quản trị viên mới được trích xuất đề thi.');
      return;
    }

    setErrorMessage('');
    setInfoMessage('');
    setIsExtracting(true);
    try {
      const formData = new FormData();
      if (selectedAiFile) formData.append('file', selectedAiFile);
      if (pasteText.trim()) formData.append('rawText', pasteText.trim());

      const res = await fetch('/api/exams/extract', {
        method: 'POST',
        headers: authHeaders(adminToken),
        body: formData,
      });
      const data = (await res.json()) as {
        error?: string;
        title?: string;
        subject?: string;
        questions?: ExamQuestion[];
      };

      if (!res.ok) {
        throw new Error(data.error || 'Không thể trích xuất câu hỏi từ tài liệu.');
      }

      const extracted = data.questions ?? [];
      if (extracted.length === 0) {
        throw new Error('Không tìm thấy câu hỏi nào trong tệp.');
      }

      if (!title.trim() && data.title) setTitle(data.title);
      if (!subject.trim() && data.subject) setSubject(data.subject);
      setQuestions(extracted);
      setMode('manual');
      setInfoMessage(`Đã trích xuất ${extracted.length} câu hỏi bằng AI.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? `${err.message} Bạn vẫn có thể nhập từ Word (.docx), dán văn bản hoặc soạn từng câu.`
          : 'Lỗi khi trích xuất câu hỏi.',
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const getValidQuestions = (): ExamQuestion[] => {
    let source = questions;
    const hasManualContent = questions.some(
      (q) => q.prompt.trim().length > 0 || Boolean(q.imageUrl),
    );
    if (mode === 'word' && pasteText.trim() && !hasManualContent) {
      source = parseExamQuestionsFromText(pasteText);
    }

    return source
      .map((q, idx): ExamQuestion | null => {
        const type = q.loai_cau_hoi ?? 'trac_nghiem';
        const prompt = q.prompt.trim();
        if (!prompt && !q.imageUrl) return null;

        if (type === 'dung_sai') {
          const items = (q.trueFalseItems ?? []).filter((item) => item.text.trim().length > 0);
          if (items.length < 2) return null;
          return {
            ...q,
            id: `q-${idx + 1}`,
            loai_cau_hoi: 'dung_sai',
            prompt: prompt || 'Xét tính đúng/sai các mệnh đề sau:',
            maxPoints: 1,
            options: [],
            correctOptionId: '',
            trueFalseItems: items.map((item, i) => ({
              id: String.fromCharCode(97 + i),
              label: String.fromCharCode(97 + i),
              text: item.text.trim(),
              isCorrect: Boolean(item.isCorrect),
            })),
            explanation: q.explanation?.trim() || undefined,
            ...(q.explanationImageUrl ? { explanationImageUrl: q.explanationImageUrl } : {}),
          };
        }

        if (type === 'tra_loi_ngan') {
          const shortAns = (q.shortAnswerCorrect ?? '').trim();
          if (!shortAns) return null;
          return {
            ...q,
            id: `q-${idx + 1}`,
            loai_cau_hoi: 'tra_loi_ngan',
            prompt: prompt || 'Điền đáp án trả lời ngắn:',
            maxPoints: Number(q.maxPoints) > 0 ? Number(q.maxPoints) : 1,
            options: [],
            correctOptionId: '',
            shortAnswerCorrect: shortAns,
            explanation: q.explanation?.trim() || undefined,
            ...(q.explanationImageUrl ? { explanationImageUrl: q.explanationImageUrl } : {}),
          };
        }

        if (type === 'tu_luan') {
          return {
            ...q,
            id: `q-${idx + 1}`,
            loai_cau_hoi: 'tu_luan',
            prompt: prompt || 'Trình bày lời giải chi tiết và tải ảnh bài làm:',
            maxPoints: Number(q.maxPoints) > 0 ? Number(q.maxPoints) : 2,
            options: [],
            correctOptionId: '',
            explanation: q.explanation?.trim() || undefined,
            ...(q.explanationImageUrl ? { explanationImageUrl: q.explanationImageUrl } : {}),
          };
        }

        const cleanOptions = (q.options ?? []).filter((o) => o.text.trim().length > 0);
        if (cleanOptions.length < 2) return null;
        const hasValidCorrect = cleanOptions.some((o) => o.id === q.correctOptionId);
        return {
          ...q,
          id: `q-${idx + 1}`,
          loai_cau_hoi: 'trac_nghiem',
          prompt: prompt || 'Chọn đáp án đúng:',
          maxPoints: Number(q.maxPoints) > 0 ? Number(q.maxPoints) : 1,
          options: cleanOptions.map((o, oIdx) => ({
            id: o.id,
            label: String.fromCharCode(65 + oIdx),
            text: o.text.trim(),
          })),
          correctOptionId: hasValidCorrect ? q.correctOptionId : cleanOptions[0].id,
          explanation: q.explanation?.trim() || undefined,
          ...(q.explanationImageUrl ? { explanationImageUrl: q.explanationImageUrl } : {}),
        };
      })
      .filter((q): q is ExamQuestion => q !== null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!adminToken) {
      setErrorMessage('Chỉ Quản trị viên mới được phép tạo đề thi online.');
      return;
    }

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMessage('Vui lòng nhập tiêu đề cho đề thi.');
      return;
    }
    if (accessMode === 'class_code' && !classCode.trim()) {
      setErrorMessage('Vui lòng nhập mã lớp khi bật chế độ Chỉ dành cho học sinh có mã lớp.');
      return;
    }

    const validQuestions = getValidQuestions();
    if (validQuestions.length === 0) {
      setErrorMessage('Đề thi cần ít nhất 1 câu hỏi hợp lệ theo đúng cấu trúc từng dạng.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify({
          title: cleanTitle,
          subject: subject.trim() || 'Tổng hợp',
          authorName: authorName.trim() || 'Quản trị viên',
          durationMinutes: Number(durationMinutes) || 45,
          description: description.trim(),
          accessMode,
          ...(accessMode === 'class_code' ? { classCode: classCode.trim().toUpperCase() } : {}),
          shuffleQuestions,
          shuffleOptions,
          maxTabSwitches: Math.max(1, Math.min(10, Number(maxTabSwitches) || 3)),
          resultsPublished,
          strictOneByOne,
secondsPerQuestion: Math.max(0, Math.min(600, Number(secondsPerQuestion) || 0)),
requireFullscreen,
requireWebcam,
      openAt: openAt ? new Date(openAt).toISOString() : undefined,
      closeAt: closeAt ? new Date(closeAt).toISOString() : undefined,
      targetClassName: targetClassName.trim() || undefined,


          questions: validQuestions,
        }),
      });
      const data = (await res.json()) as { exam?: Exam; error?: string };
      if (!res.ok || !data.exam) {
        throw new Error(data.error || 'Không thể lưu đề thi lên hệ thống.');
      }

      onExamCreated(data.exam);
      resetForm();
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể đăng đề thi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewQuestions =
    mode === 'word' &&
    pasteText.trim() &&
    !questions.some((q) => q.prompt.trim().length > 0 || Boolean(q.imageUrl))
      ? parseExamQuestionsFromText(pasteText)
      : questions;

  const validCount = getValidQuestions().length;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-exam-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-[1380px] h-[94vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Top App Studio Bar */}
        <div className="px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50/70 dark:bg-slate-950/60 shrink-0">
          <div>
            <h2 id="create-exam-modal-title" className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Trình Soạn Đề Thi 2 Cột &amp; Xem Trước Trực Tiếp (Admin Studio)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Cột trái soạn nhanh 4 dạng câu hỏi, công thức LaTeX, nhập Word/PDF; cột phải xem trước giao diện học sinh tức thì.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Đóng trình soạn đề thi"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="flex-1 min-h-0 flex flex-col">
          {/* Top Metadata, Privacy & Anti-Cheat Controls */}
          <div className="px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 grid grid-cols-1 lg:grid-cols-12 gap-3 shrink-0">
            <div className="lg:col-span-4">
              <label htmlFor="exam-title-input" className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tiêu đề đề thi *
              </label>
              <input
                id="exam-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Đề thi thử THPT Quốc Gia 2026 - Toán học"
                className="w-full px-3 py-1.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="exam-subject-input" className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                Môn học / Khối lớp
              </label>
              <input
                id="exam-subject-input"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="VD: Toán 12"
                className="w-full px-3 py-1.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="lg:col-span-1">
              <label htmlFor="exam-duration-input" className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                Phút
              </label>
              <input
                id="exam-duration-input"
                type="number"
                min={1}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value) || 45)}
                className="w-full px-2.5 py-1.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg tabular-nums focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="exam-access-select" className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                Chế độ riêng tư
              </label>
                           <select
                id="exam-access-select"
                value={accessMode}
                disabled={isScopedTeacher}
                onChange={(e) => setAccessMode(e.target.value as ExamAccessMode)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600 disabled:opacity-60"
              >
                <option value="accounts">Công khai (mọi tài khoản)</option>
                <option value="class_code">Chỉ HS có mã lớp</option>
              </select>
            </div>

            {accessMode === 'class_code' ? (
              <div className="lg:col-span-3 flex items-end gap-2">
                <div className="flex-1">
                  <label htmlFor="exam-classcode-input" className="block text-[11px] font-medium text-amber-700 dark:text-amber-400 mb-1">
                    Mã lớp bắt buộc *
                  </label>
                                    {isScopedTeacher ? (
                    <select
                      id="exam-classcode-input"
                      value={classCode}
                      onChange={(e) => {
                        setClassCode(e.target.value);
                        setTargetClassName(e.target.value);
                      }}
                      className="w-full px-3 py-1.5 text-sm font-mono uppercase bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-amber-400 dark:border-amber-700 rounded-lg focus:outline-none focus:border-blue-600"
                    >
                      {teacherClassCodes!.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="exam-classcode-input"
                      type="text"
                      value={classCode}
                      onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                      placeholder="VD: 12A1"
                      className="w-full px-3 py-1.5 text-sm font-mono uppercase bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-amber-400 dark:border-amber-700 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="lg:col-span-3">
                <label htmlFor="exam-author-input" className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Giáo viên ra đề
                </label>
                <input
                  id="exam-author-input"
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            )}

            {/* Compact toggles row */}
            <div className="lg:col-span-12 flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shuffleQuestions}
                    onChange={(e) => setShuffleQuestions(e.target.checked)}
                    className="accent-blue-600"
                  />
                  <Shuffle className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>Trộn thứ tự câu hỏi</span>
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shuffleOptions}
                    onChange={(e) => setShuffleOptions(e.target.checked)}
                    className="accent-blue-600"
                  />
                  <span>Trộn đáp án A/B/C/D</span>
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={resultsPublished}
                    onChange={(e) => setResultsPublished(e.target.checked)}
                    className="accent-blue-600"
                  />
                  <span>Hiện lời giải chi tiết sau khi nộp</span>
                </label>

                <label className="inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>Tự nộp nếu chuyển tab quá:</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={maxTabSwitches}
                    onChange={(e) => setMaxTabSwitches(Number(e.target.value) || 3)}
                    className="w-12 px-1.5 py-0.5 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-center tabular-nums"
                  />
                  <span>lần</span>
                                <label className="inline-flex items-center gap-1.5">
                <span>Mở đề:</span>
                <input
                  type="datetime-local"
                  value={openAt}
                  onChange={(e) => setOpenAt(e.target.value)}
                  className="px-2 py-0.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                />
              </label>

              <label className="inline-flex items-center gap-1.5">
                <span>Đóng đề:</span>
                <input
                  type="datetime-local"
                  value={closeAt}
                  onChange={(e) => setCloseAt(e.target.value)}
                  className="px-2 py-0.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                />
              </label>

              <label className="inline-flex items-center gap-1.5">
                <span>Chốt danh sách lớp:</span>
                                <input
                  type="text"
                  value={targetClassName}
                  disabled={isScopedTeacher}
                  onChange={(e) => setTargetClassName(e.target.value)}
                  placeholder="vd: 12A1"
                  className="w-24 px-2 py-0.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded disabled:opacity-60"
                />
              </label>
                </label>
                              <label className="inline-flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>Tự nộp nếu chuyển tab quá:</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={maxTabSwitches}
                  onChange={(e) => setMaxTabSwitches(Number(e.target.value) || 3)}
                  className="w-12 px-1.5 py-0.5 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-center tabular-nums"
                />
                <span>lần</span>
              </label>

              </div>

              <input
                id="exam-desc-input"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ghi chú đề thi cho học sinh..."
                className="w-full lg:w-72 px-2.5 py-1 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* 2-COLUMN SPLIT BODY: LEFT EDITOR / RIGHT LIVE PREVIEW */}
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT COLUMN: STRUCTURED EDITOR / BULK IMPORT */}
            <div className="lg:col-span-7 flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
              <div className="px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center gap-2 shrink-0">
                <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg grid grid-cols-3 gap-1 w-full">
                  {(
                    [
                      { id: 'manual', label: `Soạn 4 dạng + LaTeX (${questions.length} câu)` },
                      { id: 'word', label: 'Dán văn bản / Word (.docx)' },
                      { id: 'ai', label: 'Trích xuất PDF bằng AI' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setMode(tab.id);
                        setErrorMessage('');
                      }}
                      className={`py-1.5 px-2.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                        mode === tab.id
                          ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
                {infoMessage && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3.5 py-2">
                    {infoMessage}
                  </p>
                )}

                {mode === 'manual' && (
                  <div className="flex flex-col gap-4">
                    {questions.map((q, qIdx) => {
                      const qType = q.loai_cau_hoi ?? 'trac_nghiem';
                      const activeTypeMeta =
                        QUESTION_TYPE_LABELS.find((t) => t.id === qType) ?? QUESTION_TYPE_LABELS[0];

                      return (
                        <div
                          key={q.id}
                          className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-950/50 flex flex-col gap-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                                Câu {qIdx + 1}
                              </span>
                              <select
                                aria-label={`Loại câu hỏi ${qIdx + 1}`}
                                value={qType}
                                onChange={(e) =>
                                  handleChangeQuestionType(qIdx, e.target.value as QuestionType)
                                }
                                className="px-2.5 py-1 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                              >
                                {QUESTION_TYPE_LABELS.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    {t.label}
                                  </option>
                                ))}
                              </select>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                {activeTypeMeta.hint}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {qType !== 'dung_sai' && (
                                <label className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
                                  <span>Điểm:</span>
                                  <input
                                    type="number"
                                    step="0.25"
                                    min="0.25"
                                    max="20"
                                    value={q.maxPoints ?? 1}
                                    onChange={(e) =>
                                      updateQuestion(qIdx, (prev) => ({
                                        ...prev,
                                        maxPoints: Number(e.target.value) || 1,
                                      }))
                                    }
                                    className="w-14 px-1.5 py-1 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md tabular-nums"
                                  />
                                </label>
                              )}
                              {questions.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQuestions((prev) =>
                                      prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== qIdx),
                                    )
                                  }
                                  aria-label={`Xóa câu ${qIdx + 1}`}
                                  className="text-xs text-slate-500 hover:text-red-600 dark:hover:text-red-400 inline-flex items-center gap-1 px-2 py-1 rounded-md cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  Xóa
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1">
                              {LATEX_SNIPPETS.map((item) => (
                                <button
                                  key={item.label}
                                  type="button"
                                  onClick={() =>
                                    updateQuestion(qIdx, (prev) => ({
                                      ...prev,
                                      prompt: prev.prompt
                                        ? `${prev.prompt} ${item.snippet}`
                                        : item.snippet,
                                    }))
                                  }
                                  className="px-2 py-0.5 text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-slate-700 dark:text-slate-200 rounded cursor-pointer"
                                >
                                  {item.label}
                                </button>
                              ))}
                            </div>

                            <label className="px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer">
                              <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>
                                {uploadingImageKey === `${qIdx}:imageUrl`
                                  ? 'Đang tải...'
                                  : 'Ảnh câu hỏi'}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) void handleUploadImage(qIdx, 'imageUrl', f);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            <button
  type="button"
  onClick={() => setTikzOpenIndex((prev) => (prev === qIdx ? null : qIdx))}
  className="px-2.5 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 rounded-lg inline-flex items-center gap-1 cursor-pointer"
>
  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
  <span>Vẽ TikZ</span>
</button>

                          </div>
                          {tikzOpenIndex === qIdx && (
  <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-2">
    <textarea
      rows={4}
      value={tikzDrafts[qIdx] || ''}
      onChange={(e) => setTikzDrafts((prev) => ({ ...prev, [qIdx]: e.target.value }))}
      placeholder="Dán mã LaTeX TikZ vào đây (ví dụ: \begin{tikzpicture} ... \end{tikzpicture})..."
      className="w-full px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
    />
    <div className="flex justify-end gap-2">
      <button
        type="button"
        onClick={() => setTikzOpenIndex(null)}
        className="px-3 py-1 text-xs text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
      >
        Đóng
      </button>
      <button
        type="button"
        disabled={renderingTikzIndex === qIdx || !(tikzDrafts[qIdx] || '').trim()}
        onClick={async () => {
          setRenderingTikzIndex(qIdx);
          try {
            const res = await fetch('/api/exams/render-tikz', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
              },
              body: JSON.stringify({ tikzCode: tikzDrafts[qIdx] }),
            });
            const data = (await res.json()) as { url?: string; error?: string };
            if (!res.ok || !data.url) {
              alert(data.error || 'Không thể chuyển mã TikZ thành hình ảnh.');
            } else {
              updateQuestion(qIdx, (prev) => ({ ...prev, imageUrl: data.url }));
              setTikzOpenIndex(null);
            }
          } catch {
            alert('Lỗi kết nối khi vẽ hình TikZ.');
          } finally {
            setRenderingTikzIndex(null);
          }
        }}
        className="px-3 py-1 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg cursor-pointer"
      >
        {renderingTikzIndex === qIdx ? 'Đang vẽ hình...' : 'Chuyển TikZ thành hình ảnh'}
      </button>
    </div>
  </div>
)}


                          <textarea
                            rows={2}
                            value={q.prompt}
                            onPaste={(e) => handlePromptPaste(qIdx, e)}
                            onChange={(e) =>
                              updateQuestion(qIdx, (prev) => ({ ...prev, prompt: e.target.value }))
                            }
                            placeholder="Nhập nội dung câu hỏi (LaTeX $...$ hoặc Ctrl+V dán hình ảnh)..."
                            aria-label={`Nội dung câu ${qIdx + 1}`}
                            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                          />

                          {q.imageUrl && (
                            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                              <span>Đã đính kèm ảnh câu hỏi</span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuestion(qIdx, (prev) => ({ ...prev, imageUrl: undefined }))
                                }
                                className="text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                              >
                                Gỡ ảnh
                              </button>
                            </div>
                          )}

                          {/* Type 1 */}
                          {qType === 'trac_nghiem' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {(q.options ?? []).map((opt, optIdx) => {
                                const isCorrect = q.correctOptionId === opt.id;
                                return (
                                  <div key={opt.id} className="flex items-center gap-2">
                                    <input
                                      type="radio"
                                      name={`correct-${q.id}`}
                                      checked={isCorrect}
                                      onChange={() =>
                                        updateQuestion(qIdx, (prev) => ({
                                          ...prev,
                                          correctOptionId: opt.id,
                                        }))
                                      }
                                      aria-label={`Chọn đáp án ${String.fromCharCode(65 + optIdx)} đúng cho câu ${qIdx + 1}`}
                                      className="accent-blue-600 cursor-pointer"
                                    />
                                    <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 w-4">
                                      {String.fromCharCode(65 + optIdx)}.
                                    </span>
                                    <input
                                      type="text"
                                      value={opt.text}
                                      onChange={(e) =>
                                        updateQuestion(qIdx, (prev) => ({
                                          ...prev,
                                          options: prev.options.map((o) =>
                                            o.id === opt.id ? { ...o, text: e.target.value } : o,
                                          ),
                                        }))
                                      }
                                      placeholder={`Phương án ${String.fromCharCode(65 + optIdx)}`}
                                      aria-label={`Lựa chọn ${String.fromCharCode(65 + optIdx)} của câu ${qIdx + 1}`}
                                      className="flex-1 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Type 2 */}
                          {qType === 'dung_sai' && (
                            <div className="flex flex-col gap-2">
                              {(q.trueFalseItems ?? []).map((item, itemIdx) => (
                                <div key={item.id} className="flex items-center gap-2">
                                  <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 w-5">
                                    {String.fromCharCode(97 + itemIdx)})
                                  </span>
                                  <input
                                    type="text"
                                    value={item.text}
                                    onChange={(e) =>
                                      updateQuestion(qIdx, (prev) => ({
                                        ...prev,
                                        trueFalseItems: (prev.trueFalseItems ?? []).map((it, idx) =>
                                          idx === itemIdx ? { ...it, text: e.target.value } : it,
                                        ),
                                      }))
                                    }
                                    placeholder={`Mệnh đề ${String.fromCharCode(97 + itemIdx)}...`}
                                    className="flex-1 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                                  />
                                  <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-lg shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateQuestion(qIdx, (prev) => ({
                                          ...prev,
                                          trueFalseItems: (prev.trueFalseItems ?? []).map((it, idx) =>
                                            idx === itemIdx ? { ...it, isCorrect: true } : it,
                                          ),
                                        }))
                                      }
                                      className={`px-2 py-1 text-[11px] font-medium rounded cursor-pointer ${
                                        item.isCorrect
                                          ? 'bg-emerald-600 text-white'
                                          : 'text-slate-600 dark:text-slate-300'
                                      }`}
                                    >
                                      Đúng
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateQuestion(qIdx, (prev) => ({
                                          ...prev,
                                          trueFalseItems: (prev.trueFalseItems ?? []).map((it, idx) =>
                                            idx === itemIdx ? { ...it, isCorrect: false } : it,
                                          ),
                                        }))
                                      }
                                      className={`px-2 py-1 text-[11px] font-medium rounded cursor-pointer ${
                                        !item.isCorrect
                                          ? 'bg-red-600 text-white'
                                          : 'text-slate-600 dark:text-slate-300'
                                      }`}
                                    >
                                      Sai
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Type 3 */}
                          {qType === 'tra_loi_ngan' && (
                            <div className="flex items-center gap-2.5">
                              <label htmlFor={`short-ans-${q.id}`} className="text-xs font-medium text-slate-700 dark:text-slate-300 shrink-0">
                                Đáp án chuẩn:
                              </label>
                              <input
                                id={`short-ans-${q.id}`}
                                type="text"
                                value={q.shortAnswerCorrect ?? ''}
                                onChange={(e) =>
                                  updateQuestion(qIdx, (prev) => ({
                                    ...prev,
                                    shortAnswerCorrect: e.target.value,
                                  }))
                                }
                                placeholder="VD: -2.5 hoặc 120"
                                className="flex-1 px-3 py-1.5 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                              />
                            </div>
                          )}

                          {/* Type 4 */}
                          {qType === 'tu_luan' && (
                            <p className="text-[11px] text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg px-3 py-1.5">
                              Học sinh sẽ chụp/tải ảnh bài làm viết tay để Admin chấm chia đôi màn hình.
                            </p>
                          )}

                          {/* Explanation & optional solution image */}
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={q.explanation || ''}
                              onChange={(e) =>
                                updateQuestion(qIdx, (prev) => ({ ...prev, explanation: e.target.value }))
                              }
                              placeholder="Hướng dẫn giải chi tiết (hiện sau khi nộp bài, hỗ trợ $...$)..."
                              aria-label={`Giải thích câu ${qIdx + 1}`}
                              className="flex-1 min-w-[220px] px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-600"
                            />
                            <label className="px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg inline-flex items-center gap-1 cursor-pointer shrink-0">
                              <ImagePlus className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                              <span>
                                {uploadingImageKey === `${qIdx}:explanationImageUrl`
                                  ? 'Đang tải...'
                                  : q.explanationImageUrl
                                    ? 'Đổi ảnh lời giải'
                                    : 'Ảnh lời giải'}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) void handleUploadImage(qIdx, 'explanationImageUrl', f);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      );
                    })}

                    <div className="flex flex-wrap items-center gap-2">
                      {QUESTION_TYPE_LABELS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            setQuestions((prev) => [...prev, createBlankQuestion(prev.length + 1, t.id)])
                          }
                          className="py-1.5 px-3 border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {mode === 'word' && (
                  <div className="flex flex-col gap-4">
                    <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col gap-3">
                      <div className="flex items-start gap-2.5">
                        <FileUp className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                        <div>
                          <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Nhập đề từ tệp Word (.docx) hoặc dán văn bản trực tiếp
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Tách tự động 4 dạng câu hỏi, công thức LaTeX và hình ảnh nhúng trong Word.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="file"
                          accept=".docx,.txt,.md"
                          onChange={(e) => setSelectedWordFile(e.target.files?.[0] ?? null)}
                          className="text-xs text-slate-600 dark:text-slate-300 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border file:border-slate-300 dark:file:border-slate-700 file:bg-white dark:file:bg-slate-900 file:text-xs cursor-pointer"
                        />
                        <button
                          type="button"
                          disabled={isImportingWord || !selectedWordFile}
                          onClick={() => void handleImportWordFile()}
                          className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer"
                        >
                          {isImportingWord ? 'Đang tách...' : 'Tách câu hỏi từ Word'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="paste-exam-textarea" className="text-xs text-slate-600 dark:text-slate-300">
                          Dán nội dung đề thi (cột phải tự động xem trước trực tiếp):
                        </label>
                        <button
                          type="button"
                          onClick={() => setPasteText(SAMPLE_MULTI_TYPE_TEXT)}
                          className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Chèn mẫu 4 dạng
                        </button>
                      </div>
                      <textarea
                        id="paste-exam-textarea"
                        rows={11}
                        value={pasteText}
                        onChange={(e) => setPasteText(e.target.value)}
                        placeholder={SAMPLE_MULTI_TYPE_TEXT}
                        className="w-full px-3.5 py-2.5 text-xs font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                      />
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleParseText}
                          className="px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
                        >
                          Chuyển sang trình soạn chi tiết
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {mode === 'ai' && (
                  <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col items-center text-center gap-3">
                    <Sparkles className="w-6 h-6 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        Trích xuất câu hỏi &amp; công thức từ tệp PDF bằng AI
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Tự nhận diện Trắc nghiệm, Đúng/Sai, Trả lời ngắn, Tự luận và giữ nguyên công thức LaTeX.
                      </p>
                    </div>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,.md"
                      onChange={(e) => setSelectedAiFile(e.target.files?.[0] ?? null)}
                      className="text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 dark:file:border-slate-700 file:bg-white dark:file:bg-slate-900 file:text-xs cursor-pointer"
                    />
                    <button
                      type="button"
                      disabled={isExtracting}
                      onClick={() => void handleExtractWithAI()}
                      className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      {isExtracting ? 'Đang trích xuất...' : 'Trích xuất câu hỏi từ tệp'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: REAL-TIME STUDENT LIVE PREVIEW */}
            <div className="lg:col-span-5 flex flex-col min-h-0 bg-slate-50/70 dark:bg-slate-950/70">
              <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0 bg-white/80 dark:bg-slate-900/80">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Xem trước trực tiếp (Giao diện học sinh)
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {previewQuestions.length} câu hỏi
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5">
                {previewQuestions.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-12">
                    Nhập nội dung câu hỏi ở cột trái để xem trước hiển thị công thức toán học và đáp án tại đây.
                  </p>
                ) : (
                  previewQuestions.map((pq, pIdx) => {
                    const pType = pq.loai_cau_hoi ?? 'trac_nghiem';
                    return (
                      <div
                        key={`${pq.id}-${pIdx}`}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col gap-2.5"
                      >
                        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-blue-700 dark:text-blue-400">
                            Câu {pIdx + 1} ·{' '}
                            {pType === 'dung_sai'
                              ? 'Đúng/Sai'
                              : pType === 'tra_loi_ngan'
                                ? 'Trả lời ngắn'
                                : pType === 'tu_luan'
                                  ? 'Tự luận ảnh'
                                  : 'Trắc nghiệm'}
                          </span>
                          <span className="tabular-nums">{pq.maxPoints ?? 1}đ</span>
                        </div>

                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                          {pq.prompt.trim() ? (
                            <MathText text={pq.prompt} />
                          ) : (
                            <span className="text-slate-400 italic">Chưa nhập nội dung câu hỏi...</span>
                          )}
                        </div>

                        {pq.imageUrl && (
                          <img
                            src={pq.imageUrl}
                            alt={`Xem trước ảnh câu ${pIdx + 1}`}
                            className="max-h-44 rounded-lg border border-slate-200 dark:border-slate-800 object-contain mx-auto"
                          />
                        )}

                        {pType === 'trac_nghiem' && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {(pq.options ?? []).map((opt, oIdx) => {
                              const isCorrect = pq.correctOptionId === opt.id;
                              return (
                                <div
                                  key={opt.id}
                                  className={`px-2.5 py-1.5 rounded-lg border text-xs flex items-start gap-1.5 ${
                                    isCorrect
                                      ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-medium'
                                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  <span className="font-mono font-bold shrink-0">
                                    {String.fromCharCode(65 + oIdx)}.
                                  </span>
                                  <span className="flex-1">
                                    {opt.text ? <MathText text={opt.text} /> : '—'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {pType === 'dung_sai' && (
                          <div className="flex flex-col gap-1 text-xs">
                            {(pq.trueFalseItems ?? []).map((it, i) => (
                              <div key={it.id} className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-slate-50 dark:bg-slate-950">
                                <span>
                                  <strong className="font-mono">{String.fromCharCode(97 + i)})</strong>{' '}
                                  <MathText text={it.text || '—'} />
                                </span>
                                <span className={it.isCorrect ? 'text-emerald-600 font-semibold' : 'text-red-500 font-semibold'}>
                                  {it.isCorrect ? 'Đúng' : 'Sai'}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {pType === 'tra_loi_ngan' && (
                          <div className="px-3 py-1.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs font-mono text-center text-slate-700 dark:text-slate-300">
                            Đáp án chuẩn: <strong>{pq.shortAnswerCorrect || '—'}</strong>
                          </div>
                        )}

                        {pType === 'tu_luan' && (
                          <div className="px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-[11px] text-center text-slate-500 dark:text-slate-400">
                            Khung chụp / tải ảnh bài làm tự luận
                          </div>
                        )}

                        {(pq.explanation || pq.explanationImageUrl) && (
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                            <strong>Lời giải:</strong> <MathText text={pq.explanation || ''} />
                            {pq.explanationImageUrl && (
                              <img
                                src={pq.explanationImageUrl}
                                alt="Ảnh lời giải"
                                className="mt-1.5 max-h-28 rounded border border-slate-200 dark:border-slate-800 object-contain"
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="px-6 pt-2">
              <p role="alert" className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
                {errorMessage}
              </p>
            </div>
          )}

          {/* Footer actions */}
          <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 shrink-0">
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Hiện có <strong className="text-slate-900 dark:text-slate-100">{validCount}</strong> câu hỏi hợp lệ sẵn sàng đăng
              {accessMode === 'class_code' && classCode.trim()
                ? ` · Mã lớp: ${classCode.trim().toUpperCase()}`
                : ' · Mở cho mọi tài khoản'}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer"
              >
                {isSubmitting ? 'Đang đăng đề...' : 'Đăng đề thi online'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
