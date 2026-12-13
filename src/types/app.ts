export type AppTab = 'intro' | 'exams' | 'homework' | 'materials' | 'library' | 'notebook' | 'analytics' | 'students';

export type ThemeMode = 'light' | 'dark';

export type AuthRole = 'guest' | 'student' | 'teacher' | 'admin';
export interface StudentSessionUser {
  id: string;
  username: string;
  fullName: string;
  className?: string;
  classCodes?: string[];
}
export interface AdminAuthState {
  isAdmin: boolean;
  role: AuthRole;
  student?: StudentSessionUser | null;
  classCodes?: string[];
  isConfigured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}


export type DailyEvaluationRating = 'xuat_sac' | 'tot' | 'kha' | 'can_co_gang';

export interface StudentDailyEvaluation {
  id: string;
  date: string; // YYYY-MM-DD
  rating: DailyEvaluationRating;
  note: string;
  createdAt: string;
  updatedAt?: string;
}

export interface StudentAccount {
  id: string;
  username: string;
  fullName: string;
  className: string;
  isActive: boolean;
  notes: string;
  createdAt: string;
  lastLoginAt?: string;
  evaluations: StudentDailyEvaluation[];
}

export type QuestionType = 'trac_nghiem' | 'dung_sai' | 'tra_loi_ngan' | 'tu_luan';

export interface ExamOption {
  id: string;
  label: string;
  text: string;
}

export interface TrueFalseSubItem {
  id: string; // 'a', 'b', 'c', 'd'
  label: string;
  text: string;
  isCorrect?: boolean;
}

export interface ExamQuestion {
  id: string;
  loai_cau_hoi?: QuestionType;
  prompt: string;
  imageUrl?: string;
  maxPoints?: number;
  options: ExamOption[];
  correctOptionId: string;
  trueFalseItems?: TrueFalseSubItem[];
  shortAnswerCorrect?: string;
  explanation?: string;
  explanationImageUrl?: string;
}

export interface QuestionSubmissionPayload {
  loai_cau_hoi?: QuestionType;
  selectedOptionId?: string | null;
  trueFalseSelections?: Record<string, boolean | null>;
  shortAnswerText?: string;
  essayImageUrls?: string[];
}

export interface QuestionAttemptDetail {
  questionId: string;
  loai_cau_hoi: QuestionType;
  earnedPoints: number;
  maxPoints: number;
  isCorrect: boolean;
  pendingManualGrade?: boolean;
  selectedOptionId?: string | null;
  correctOptionId?: string;
  trueFalseSelections?: Record<string, boolean | null>;
  trueFalseCorrectMap?: Record<string, boolean>;
  trueFalseCorrectCount?: number;
  shortAnswerText?: string;
  shortAnswerCorrect?: string;
  essayImageUrls?: string[];
  manualFeedback?: string;
  explanation?: string;
  explanationImageUrl?: string;
}

export interface ExamAttempt {
  id: string;
  studentAccountId?: string;
  studentUsername?: string;
  studentName: string;
  studentClassName?: string;
  score: number;
  total: number;
  percentage: number;
  mcScore?: number;
  tfScore?: number;
  shortScore?: number;
  essayScore?: number;
  durationSeconds?: number;
  tabSwitchCount?: number;
  autoSubmittedReason?: 'manual' | 'timeout' | 'tab_limit';
  submittedAt: string;
  gradingStatus?: 'auto_graded' | 'pending_manual' | 'graded';
  details?: QuestionAttemptDetail[];
  proctorSnapshots?: string[];

}

export type ExamAccessMode = 'accounts' | 'class_code';

export interface Exam {
  id: string;
  title: string;
  subject: string;
  description: string;
  authorName: string;
  durationMinutes: number;
  createdAt: string;
  isSample?: boolean;
  accessMode?: ExamAccessMode;
  classCode?: string;
  requiresClassCode?: boolean;
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
  maxTabSwitches?: number;
  resultsPublished?: boolean;
  questions: ExamQuestion[];
  attempts: ExamAttempt[];
  attemptCount?: number;
    strictOneByOne?: boolean;
  secondsPerQuestion?: number;
  requireFullscreen?: boolean;
  requireWebcam?: boolean;
  openAt?: string;
  closeAt?: string;
  targetClassName?: string;


}

export interface ExamStartSession {
  sessionId: string;
  examId: string;
  startedAt: string;
  expiresAt: string;
  durationMinutes: number;
  serverNow: string;
  remainingSeconds: number;
}

export interface QuestionErrorReport {
  id: string;
  examId: string;
  examTitle: string;
  questionId: string;
  questionIndex: number;
  reporterName: string;
  reporterUsername?: string;
  reason: string;
  createdAt: string;
  resolved?: boolean;
}

export type DocumentCategory = 'pdf' | 'doc' | 'other';

export interface LibraryDocument {
  id: string;
  fileName: string;
  folderPath: string;
  relativePath: string;
  category: DocumentCategory;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  examYear?: string;
  isSample?: boolean;
}

export type ExamLibraryGroupId =
  | 'grades'
  | 'chuyen_cap2'
  | 'chuyen_cap3'
  | 'university'
  | 'masters'
  | 'custom';

export interface ExamLibraryFolderDef {
  id: string;
  group: Exclude<ExamLibraryGroupId, 'custom'>;
  subGroup: string;
  folderPath: string;
  title: string;
  description: string;
  suggestedYears: string[];
}

export interface CustomLibraryFolder {
  id: string;
  folderPath: string;
  group?: ExamLibraryGroupId;
  subGroup?: string;
  description?: string;
  createdAt: string;
}

export interface FolderExamLink {
  examId: string;
  examYear?: string;
}

export type NotebookGroupId =
  | 'grades'
  | 'chuyen_cap2'
  | 'chuyen_cap3'
  | 'university'
  | 'olympiad_uni'
  | 'masters';

export interface NotebookSection {
  id: string;
  group: NotebookGroupId;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  careerHighlights: string[];
}

export interface NotebookSubject {
  id: string;
  sectionId: string;
  group: NotebookGroupId;
  title: string;
  subtitle: string;
  description: string;
  /** For university majors, lists all constituent university courses inside this career major */
  courses?: string[];
  badgeText?: string;
}

export interface NotebookTeachingGuide {
  prerequisites: string[];
  theoremsAndFormulas: string[];
  problemTypes: string[];
  pedagogicalNotes: string[];
}

export interface NotebookAttachment {
  id: string;
  topicId: string;
  sectionId: string;
  group: NotebookGroupId;
  title: string;
  fileName: string;
  fileType: 'pdf' | 'doc';
  extension: string;
  sizeBytes: number;
  summary: string;
  keyPoints: string[];
  teachingGuide?: NotebookTeachingGuide;
  createdAt: string;
  isBuiltIn: boolean;
}

export interface NotebookTopic {
  id: string;
  subjectId: string;
  sectionId: string;
  group: NotebookGroupId;
  title: string;
  levelLabel: string;
  courseName?: string;
  summary: string;
  keyPoints: string[];
  teachingGuide?: NotebookTeachingGuide;
  suggestedExamIds?: string[];
  isBuiltIn: boolean;
}
export interface HomeworkAssignment {
  id: string;
  title: string;
  subject: string;
  targetClassName?: string;
  description: string;
  dueDate?: string;
  createdAt: string;
}

export interface HomeworkSubmission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  studentAccountId?: string;
  studentUsername?: string;
  studentName: string;
  studentClassName: string;
  note: string;
  files: Array<{
    id: string;
    fileName: string;
    mimeType: string;
    sizeBytes?: number;
  }>;
  score?: string;
  feedback?: string;
  submittedAt: string;
  gradedAt?: string;
}
