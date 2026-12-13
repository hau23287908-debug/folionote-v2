import 'dotenv/config';
import { normalizeClassCodes } from './src/utils/classCodes';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { GoogleGenAI, Type } from '@google/genai';
import mammoth from 'mammoth';
import type {
  DailyEvaluationRating,
  Exam,
  ExamAccessMode,
  ExamAttempt,
  ExamQuestion,
  ExamStartSession,
  QuestionErrorReport,
  QuestionSubmissionPayload,
  QuestionType,
  TrueFalseSubItem,
} from './src/types/app.ts';
import {
  generateAnalyticsPdfBuffer,
  normalizeAnalyticsTimeRange,
} from './src/utils/analyticsPdfReport.ts';
import {
  getQuestionMaxPoints,
  getQuestionType,
  gradeExamSubmission,
  parseExamQuestionsFromText,
  recalculateAttemptAfterManualGrade,
  sanitizeImageUrl,
} from './src/utils/examGrading.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const DATA_DIR = process.env.FOLIONOTE_DATA_DIR
  ? path.resolve(process.env.FOLIONOTE_DATA_DIR)
  : path.resolve(process.cwd(), 'data');
const LIBRARY_DIR = path.join(DATA_DIR, 'library');
const NOTEBOOK_DIR = path.join(DATA_DIR, 'notebook');
const IMAGES_DIR = path.join(DATA_DIR, 'images');
const HOMEWORK_DIR = path.join(DATA_DIR, 'homework');
const DRAFTS_DIR = path.join(DATA_DIR, 'drafts');

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('Thiếu GEMINI_API_KEY trong biến môi trường.');
  }
  return new GoogleGenAI({ apiKey });
}

function getExamDraftPath(examId: string, userKey: string): string | null {
  const safeKey = crypto.createHash('sha256').update(`${examId}::${userKey}`).digest('hex');
  return resolveConfinedPath(DRAFTS_DIR, `${safeKey}.json`);
}

const STORE_PATH = path.join(DATA_DIR, 'store.json');
type ExamRecord = Exam;

interface LibraryDocumentRecord {
  id: string;
  fileName: string;
  folderPath: string;
  relativePath: string;
  category: 'pdf' | 'doc' | 'other';
  extension: string;
  mimeType: string;
  sizeBytes: number;
  storedFileName: string;
  uploadedAt: string;
  examYear?: string;
  isSample?: boolean;
}

interface CustomLibraryFolderRecord {
  id: string;
  folderPath: string;
  group?: string;
  subGroup?: string;
  description?: string;
  createdAt: string;
}

interface FolderExamLinkRecord {
  examId: string;
  examYear?: string;
}

type NotebookGroupId =
  | 'grades'
  | 'chuyen_cap2'
  | 'chuyen_cap3'
  | 'university'
  | 'olympiad_uni'
  | 'masters';

interface NotebookDocRecord {
  id: string;
  topicId: string;
  sectionId: string;
  group: NotebookGroupId;
  title: string;
  fileName: string;
  fileType: 'pdf' | 'doc';
  extension: string;
  mimeType: string;
  sizeBytes: number;
  summary: string;
  keyPoints: string[];
  storedFileName: string;
  createdAt: string;
}

interface NotebookTopicRecord {
  id: string;
  subjectId: string;
  sectionId: string;
  group: NotebookGroupId;
  title: string;
  levelLabel: string;
  courseName?: string;
  summary: string;
  keyPoints: string[];
  createdAt: string;
}

interface AdminCredentialRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

interface StudentDailyEvaluationRecord {
  id: string;
  date: string;
  rating: DailyEvaluationRating;
  note: string;
  createdAt: string;
  updatedAt?: string;
}

interface TeacherAccountRecord {
  id: string;
  username: string;
  fullName: string;
  classCodes: string[];
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface ClassMaterialFolder {
  id: string;
  scope: 'shared' | 'class';
  classCode: string;
  name: string;
  createdAt: string;
}

interface ClassMaterialFile {
  id: string;
  folderId: string;
  scope: 'shared' | 'class';
  classCode: string;
  fileName: string;
  storedFileName: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  createdAt: string;
}

interface StudentAccountRecord {
  id: string;
  username: string;
  fullName: string;
  className: string;
  classCodes?: string[];
  passwordSalt: string;
  passwordHash: string;
  isActive: boolean;
  notes: string;
  createdAt: string;
  lastLoginAt?: string;
  activeSessionJti?: string;
  evaluations: StudentDailyEvaluationRecord[];
}
interface HomeworkSubmissionRecord {
  id: string;
  studentId: string;
  studentUsername: string;
  studentName: string;
  className: string;
  fileName: string;
  storedFileName: string;
  mimeType: string;
  sizeBytes: number;
  note: string;
  submittedAt: string;
  score?: number;
  maxScore?: number;
  feedback?: string;
  gradedAt?: string;
  gradedBy?: string;
}

interface HomeworkAssignmentRecord {
  id: string;
  title: string;
  description: string;
  classCode: string;
  dueAt?: string;
  maxScore: number;
  attachmentFileName?: string;
  attachmentStoredFileName?: string;
  attachmentMimeType?: string;
  attachmentSizeBytes?: number;
  createdAt: string;
  updatedAt?: string;
  submissions: HomeworkSubmissionRecord[];
}

interface StoreData {
  exams: ExamRecord[];
  attempts: ExamAttempt[];
  examSessions: Record<string, ExamStartSession>;
  errorReports: QuestionErrorReport[];
  libraryDocs: LibraryDocumentRecord[];
  customFolders: CustomLibraryFolderRecord[];
  folderExamLinks: Record<string, FolderExamLinkRecord>;
  notebookTopics: NotebookTopicRecord[];
  notebookDocs: NotebookDocRecord[];
  adminCredential: AdminCredentialRecord | null;
  students: StudentAccountRecord[];
  homeworks: HomeworkAssignmentRecord[];
  teachers: TeacherAccountRecord[];
  classMaterialFolders: ClassMaterialFolder[];
  classMaterialFiles: ClassMaterialFile[];
}

function emptyStore(): StoreData {
  return {
    exams: [],
    attempts: [],
    examSessions: {},
    errorReports: [],
    libraryDocs: [],
    customFolders: [],
    folderExamLinks: {},
    notebookTopics: [],
    notebookDocs: [],
    adminCredential: null,
    students: [],
    homeworks: [],
    teachers: [],
    classMaterialFolders: [],
    classMaterialFiles: [],
  };
}

function ensureStoreInitialized(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(LIBRARY_DIR, { recursive: true });
  fs.mkdirSync(NOTEBOOK_DIR, { recursive: true });
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  fs.mkdirSync(HOMEWORK_DIR, { recursive: true });
  fs.mkdirSync(DRAFTS_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(emptyStore(), null, 2), 'utf8');
    return;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const normalized: StoreData = {
      exams: Array.isArray(parsed.exams) ? parsed.exams : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      examSessions:
        parsed.examSessions && typeof parsed.examSessions === 'object' ? parsed.examSessions : {},
      errorReports: Array.isArray(parsed.errorReports) ? parsed.errorReports : [],
      libraryDocs: Array.isArray(parsed.libraryDocs) ? parsed.libraryDocs : [],
      customFolders: Array.isArray(parsed.customFolders) ? parsed.customFolders : [],
      folderExamLinks:
        parsed.folderExamLinks && typeof parsed.folderExamLinks === 'object'
          ? parsed.folderExamLinks
          : {},
      notebookTopics: Array.isArray(parsed.notebookTopics) ? parsed.notebookTopics : [],
      notebookDocs: Array.isArray(parsed.notebookDocs) ? parsed.notebookDocs : [],
      adminCredential: parsed.adminCredential ?? null,
      students: Array.isArray(parsed.students) ? parsed.students : [],
      homeworks: Array.isArray(parsed.homeworks) ? parsed.homeworks : [],
      teachers: Array.isArray(parsed.teachers) ? parsed.teachers : [],
      classMaterialFolders: Array.isArray(parsed.classMaterialFolders)
        ? parsed.classMaterialFolders
        : [],
      classMaterialFiles: Array.isArray(parsed.classMaterialFiles)
        ? parsed.classMaterialFiles
        : [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(normalized, null, 2), 'utf8');
  } catch {
    const brokenCopy = `${STORE_PATH}.broken-${Date.now()}`;
    try {
      fs.copyFileSync(STORE_PATH, brokenCopy);
    } catch {
      // Bỏ qua nếu không sao lưu được bản hỏng
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(emptyStore(), null, 2), 'utf8');
  }
}

function readStore(): StoreData {
  ensureStoreInitialized();
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  const parsed = JSON.parse(raw) as Partial<StoreData>;
  return {
    exams: Array.isArray(parsed.exams) ? parsed.exams : [],
    attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    examSessions:
      parsed.examSessions && typeof parsed.examSessions === 'object' ? parsed.examSessions : {},
    errorReports: Array.isArray(parsed.errorReports) ? parsed.errorReports : [],
    libraryDocs: Array.isArray(parsed.libraryDocs) ? parsed.libraryDocs : [],
    customFolders: Array.isArray(parsed.customFolders) ? parsed.customFolders : [],
    folderExamLinks:
      parsed.folderExamLinks && typeof parsed.folderExamLinks === 'object'
        ? parsed.folderExamLinks
        : {},
    notebookTopics: Array.isArray(parsed.notebookTopics) ? parsed.notebookTopics : [],
    notebookDocs: Array.isArray(parsed.notebookDocs) ? parsed.notebookDocs : [],
    adminCredential: parsed.adminCredential ?? null,
    students: Array.isArray(parsed.students) ? parsed.students : [],
    homeworks: Array.isArray(parsed.homeworks) ? parsed.homeworks : [],
    teachers: Array.isArray(parsed.teachers) ? parsed.teachers : [],
    classMaterialFolders: Array.isArray(parsed.classMaterialFolders)
      ? parsed.classMaterialFolders
      : [],
    classMaterialFiles: Array.isArray(parsed.classMaterialFiles)
      ? parsed.classMaterialFiles
      : [],
  };
}

function writeStore(store: StoreData): void {
  ensureStoreInitialized();
  const tempPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

function resolveConfinedPath(baseDir: string, fileName: string): string | null {
  const safeBase = path.resolve(baseDir);
  const cleanName = path.basename(String(fileName ?? '').trim());
  if (!cleanName || cleanName === '.' || cleanName === '..') return null;
  const resolved = path.resolve(safeBase, cleanName);
  if (!resolved.startsWith(safeBase + path.sep)) return null;
  return resolved;
}

function removeFileIfExists(filePath: string | null | undefined): void {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {
    // Bỏ qua lỗi xóa tệp tạm
  }
}
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const SESSION_SECRET_PATH = path.join(DATA_DIR, '.session-secret');

function getSessionSecret(): string {
  const fromEnv = process.env.FOLIONOTE_SESSION_SECRET?.trim();
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(SESSION_SECRET_PATH)) {
    const existing = fs.readFileSync(SESSION_SECRET_PATH, 'utf8').trim();
    if (existing.length >= 32) return existing;
  }
  const generated = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SESSION_SECRET_PATH, generated, { encoding: 'utf8', mode: 0o600 });
  return generated;
}

const SESSION_SECRET = getSessionSecret();

function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')): {
  salt: string;
  hash: string;
} {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const actual = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

interface SessionPayload {
  role: 'admin' | 'teacher' | 'student';
  sub: string;
  username: string;
  jti?: string;
  exp: number;
}

interface StaffAuth {
  role: 'admin' | 'teacher';
  id: string;
  username: string;
  fullName: string;
  classCodes?: string[];
}

function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const full: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(full), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed.exp !== 'number') return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (typeof header === 'string' && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    if (token) return token;
  }
  const queryToken = typeof req.query.token === 'string' ? req.query.token.trim() : '';
  return queryToken || undefined;
}

function getStaffAuth(req: Request, store: StoreData): StaffAuth | null {
  const payload = verifySessionToken(extractBearerToken(req));
  if (!payload) return null;
  if (payload.role === 'admin') {
    return {
      role: 'admin',
      id: 'admin',
      username: String(payload.username ?? '').trim() || 'admin',
      fullName: 'Quản trị viên',
    };
  }
  if (payload.role === 'teacher') {
    const payloadUser = String(payload.username ?? '').trim().toLowerCase();
    const teacher = store.teachers.find((t) => {
      if (t.id !== payload.sub) return false;
      if (!payloadUser) return true;
      return String(t.username ?? '').trim().toLowerCase() === payloadUser;
    });
    if (!teacher) return null;
    const rawCodes = Array.isArray(teacher.classCodes) ? teacher.classCodes : [];
    return {
      role: 'teacher',
      id: teacher.id,
      username: String(teacher.username ?? '').trim(),
      fullName: String(teacher.fullName ?? '').trim(),
      classCodes: rawCodes.map((c) => String(c ?? '').trim().toUpperCase()).filter(Boolean),
    };
  }
  return null;
}

function getStudentAuth(req: Request, store: StoreData): StudentAccountRecord | null {
  const payload = verifySessionToken(extractBearerToken(req));
  if (!payload || payload.role !== 'student') return null;
  const student = store.students.find((s) => s.id === payload.sub);
  if (!student || !student.isActive) return null;
  if (student.activeSessionJti && payload.jti && student.activeSessionJti !== payload.jti) {
    return null;
  }
  return student;
}

function teacherOwnsClass(auth: StaffAuth | null, classCode?: string): boolean {
  if (!auth) return false;
  if (auth.role === 'admin') return true;
  const normalized = String(classCode ?? '').trim().toUpperCase();
  return Boolean(normalized && auth.classCodes?.includes(normalized));
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const store = readStore();
  const auth = getStaffAuth(req, store);
  if (!auth || auth.role !== 'admin') {
    res.status(403).json({ error: 'Chỉ quản trị viên mới có quyền thực hiện thao tác này.' });
    return;
  }
  next();
}

function requireStaff(req: Request, res: Response, next: NextFunction): void {
  const store = readStore();
  const auth = getStaffAuth(req, store);
  if (!auth) {
    res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản quản trị hoặc giáo viên.' });
    return;
  }
  next();
}

function requireSignedIn(req: Request, res: Response, next: NextFunction): void {
  const store = readStore();
  const staff = getStaffAuth(req, store);
  const student = getStudentAuth(req, store);
  if (!staff && !student) {
    res.status(401).json({ error: 'Vui lòng đăng nhập để xem kho tài liệu.' });
    return;
  }
  next();
}
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(req: Request, bucket: string, maxRequests: number, windowMs: number): boolean {
  const key = `${bucket}::${req.ip || 'unknown'}`;
  const now = Date.now();
  const current = rateLimitBuckets.get(key);
  if (!current || current.resetAt <= now) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= maxRequests) {
    return false;
  }
  current.count += 1;
  return true;
}

function normalizeClassCode(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

function normalizeUsername(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toLowerCase();
}

function normalizeFolderPath(value: unknown): string {
  return String(value ?? '')
    .replace(/\\/g, '/')
    .split('/')
    .map((segment) => segment.trim())
    .filter((segment) => segment && segment !== '.' && segment !== '..')
    .join('/');
}

function decodeUploadedFileName(rawName: string): string {
  const trimmed = path.basename(String(rawName ?? 'tai-lieu').trim()) || 'tai-lieu';
  try {
    const recoded = Buffer.from(trimmed, 'latin1').toString('utf8');
    if (recoded && !recoded.includes('\uFFFD')) {
      return recoded;
    }
  } catch {
    // Giữ nguyên tên gốc nếu chuyển mã không hợp lệ
  }
  return trimmed;
}

function detectDocumentCategory(ext: string): 'pdf' | 'doc' | 'other' {
  const lower = ext.toLowerCase();
  if (lower === '.pdf') return 'pdf';
  if (lower === '.doc' || lower === '.docx') return 'doc';
  return 'other';
}

function sendStoredFile(
  res: Response,
  baseDir: string,
  storedFileName: string,
  downloadName: string,
  mimeType: string,
  isDownload: boolean
): void {
  const filePath = resolveConfinedPath(baseDir, storedFileName);
  if (!filePath || !fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Không tìm thấy tệp trên máy chủ.' });
    return;
  }
  const encodedName = encodeURIComponent(downloadName || storedFileName);
  res.setHeader('Content-Type', mimeType || 'application/octet-stream');
  res.setHeader(
    'Content-Disposition',
    `${isDownload ? 'attachment' : 'inline'}; filename*=UTF-8''${encodedName}`
  );
  res.sendFile(filePath);
}

function canViewClassMaterial(
  staff: StaffAuth | null,
  student: StudentAccountRecord | null,
  scope: 'shared' | 'class',
  classCode: string
): boolean {
  if (!staff && !student) return false;
  if (scope === 'shared') return true;
  const targetClass = normalizeClassCode(classCode);
  if (!targetClass) return false;
  if (staff) {
    return teacherOwnsClass(staff, targetClass);
  }
    if (student) {
    return normalizeClassCodes(student.classCodes, student.className).includes(targetClass);
  }
  return false;
}

function getVisibleClassMaterials(req: Request, store: StoreData): {
  classMaterialFolders: ClassMaterialFolder[];
  classMaterialFiles: ClassMaterialFile[];
} {
  const staff = getStaffAuth(req, store);
  const student = getStudentAuth(req, store);
  if (!staff && !student) {
    return { classMaterialFolders: [], classMaterialFiles: [] };
  }
  const classMaterialFolders = store.classMaterialFolders.filter((folder) =>
    canViewClassMaterial(staff, student, folder.scope, folder.classCode)
  );
  const visibleFolderIds = new Set(classMaterialFolders.map((folder) => folder.id));
  const classMaterialFiles = store.classMaterialFiles.filter(
    (file) =>
      visibleFolderIds.has(file.folderId) &&
      canViewClassMaterial(staff, student, file.scope, file.classCode)
  );
  return { classMaterialFolders, classMaterialFiles };
}

function createDiskUpload(targetDir: string, prefix: string, maxFileSizeBytes = 25 * 1024 * 1024) {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(targetDir, { recursive: true });
      cb(null, targetDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(decodeUploadedFileName(file.originalname)).toLowerCase();
      const storedName = `${prefix}-${crypto.randomUUID().slice(0, 12)}${ext}`;
      cb(null, storedName);
    },
  });
  return multer({
    storage,
    limits: { fileSize: maxFileSizeBytes },
  });
}

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

const libraryUpload = createDiskUpload(LIBRARY_DIR, 'lib');
const notebookUpload = createDiskUpload(NOTEBOOK_DIR, 'nb');
const homeworkUpload = createDiskUpload(HOMEWORK_DIR, 'hw');
const classMaterialUpload = createDiskUpload(LIBRARY_DIR, 'cm');

const app = express();
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, dataDir: DATA_DIR });
});

function isAdminConfigured(store: StoreData): boolean {
  const envPass = String(process.env.ADMIN_PASSCODE ?? '').trim();
  return Boolean(store.adminCredential || envPass);
}

function verifyAdminPassword(password: string, store: StoreData): boolean {
  if (store.adminCredential) {
    return verifyPassword(password, store.adminCredential.salt, store.adminCredential.hash);
  }
  const envPass = String(process.env.ADMIN_PASSCODE ?? '').trim();
  if (!envPass) return false;
  const a = Buffer.from(password, 'utf8');
  const b = Buffer.from(envPass, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

app.get('/api/admin/status', (_req, res) => {
  const store = readStore();
  const configured = isAdminConfigured(store);
  res.json({
    configured,
    hasAdminPassword: configured,
    hasEnvPasscode: Boolean(String(process.env.ADMIN_PASSCODE ?? '').trim()),
  });
});

app.get('/api/bootstrap', (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store);
  const student = getStudentAuth(req, store);
  const signedIn = Boolean(staff || student);
  const configured = isAdminConfigured(store);
  const { classMaterialFolders, classMaterialFiles } = getVisibleClassMaterials(req, store);

  res.json({
    configured,
    hasAdminPassword: configured,
    auth: staff
      ? {
          role: staff.role,
          id: staff.id,
          username: staff.username,
          fullName: staff.fullName,
          classCodes: staff.classCodes ?? [],
        }
      : student
        ? {
            role: 'student' as const,
            id: student.id,
            username: student.username,
            fullName: student.fullName,
            className: normalizeClassCodes(student.classCodes, student.className)[0] ?? '',
            classCodes: normalizeClassCodes(student.classCodes, student.className),
          }
        : null,
    exams: store.exams,
    libraryDocs: signedIn ? store.libraryDocs : [],
    customFolders: signedIn ? store.customFolders : [],
    folderExamLinks: signedIn ? store.folderExamLinks : {},
    notebookTopics: signedIn ? store.notebookTopics : [],
    notebookDocs: signedIn ? store.notebookDocs : [],
    classMaterialFolders,
    classMaterialFiles,
  });
});

app.post('/api/admin/setup', (req, res) => {
  const password = String(req.body?.password ?? req.body?.passcode ?? '');
  if (password.length < 6) {
    res.status(400).json({ error: 'Mật khẩu quản trị phải có ít nhất 6 ký tự.' });
    return;
  }
  const store = readStore();
  if (isAdminConfigured(store)) {
    res.status(409).json({ error: 'Mật khẩu quản trị đã được thiết lập.' });
    return;
  }
  const { salt, hash } = hashPassword(password);
  store.adminCredential = {
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  writeStore(store);
  const token = signSessionToken({ role: 'admin', sub: 'admin', username: 'admin' });
  res.json({
    token,
    user: { role: 'admin', id: 'admin', username: 'admin', fullName: 'Quản trị viên' },
  });
});

app.post('/api/admin/login', (req, res) => {
  if (!checkRateLimit(req, 'admin-login', 20, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Thử đăng nhập quá nhiều lần, vui lòng đợi ít phút.' });
    return;
  }
  const username = normalizeUsername(req.body?.username || 'admin');
  const password = String(req.body?.password ?? req.body?.passcode ?? '');
  const store = readStore();

  if (username === 'admin') {
    if (!isAdminConfigured(store)) {
      res.status(400).json({ error: 'Chưa thiết lập mật khẩu quản trị.' });
      return;
    }
    if (!verifyAdminPassword(password, store)) {
      res.status(401).json({ error: 'Sai mật khẩu quản trị.' });
      return;
    }
    const token = signSessionToken({ role: 'admin', sub: 'admin', username: 'admin' });
    res.json({
      token,
      user: { role: 'admin', id: 'admin', username: 'admin', fullName: 'Quản trị viên' },
    });
    return;
  }

  const teacher = store.teachers.find((t) => normalizeUsername(t.username) === username);
  if (!teacher || !verifyPassword(password, teacher.passwordSalt, teacher.passwordHash)) {
    res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu giáo viên.' });
    return;
  }
  const token = signSessionToken({
    role: 'teacher',
    sub: teacher.id,
    username: teacher.username,
  });
  res.json({
    token,
    user: {
      role: 'teacher',
      id: teacher.id,
      username: teacher.username,
      fullName: teacher.fullName,
      classCodes: teacher.classCodes,
    },
  });
});

app.post('/api/student/login', (req, res) => {
  if (!checkRateLimit(req, 'student-login', 30, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Thử đăng nhập quá nhiều lần, vui lòng đợi ít phút.' });
    return;
  }
  const username = normalizeUsername(req.body?.username);
  const password = String(req.body?.password ?? '');
  const store = readStore();
  const student = store.students.find((s) => normalizeUsername(s.username) === username);
  if (!student || !student.isActive) {
    res.status(401).json({ error: 'Tài khoản học sinh không tồn tại hoặc đang tạm khóa.' });
    return;
  }
  if (!verifyPassword(password, student.passwordSalt, student.passwordHash)) {
    res.status(401).json({ error: 'Sai mật khẩu học sinh.' });
    return;
  }
  const jti = crypto.randomUUID();
  student.activeSessionJti = jti;
  student.lastLoginAt = new Date().toISOString();
  writeStore(store);

  const token = signSessionToken({
    role: 'student',
    sub: student.id,
    username: student.username,
    jti,
  });
  const studentClassCodes = normalizeClassCodes(student.classCodes, student.className);
  res.json({
    token,
    student: {
      id: student.id,
      username: student.username,
      fullName: student.fullName,
      className: studentClassCodes[0] ?? '',
      classCodes: studentClassCodes,
    },
  });
});

app.post('/api/student/logout', (req, res) => {
  const store = readStore();
  const student = getStudentAuth(req, store);
  if (student) {
    student.activeSessionJti = undefined;
    writeStore(store);
  }
  res.json({ ok: true });
});
app.get('/api/teachers', requireAdmin, (_req, res) => {
  const store = readStore();
  res.json({
    teachers: store.teachers.map((t) => ({
      id: t.id,
      username: t.username,
      fullName: t.fullName,
      classCodes: t.classCodes,
      createdAt: t.createdAt,
    })),
  });
});

app.post('/api/teachers', requireAdmin, (req, res) => {
  const username = normalizeUsername(req.body?.username);
  const fullName = String(req.body?.fullName ?? '').trim();
  const password = String(req.body?.password ?? '');
  const rawCodes = Array.isArray(req.body?.classCodes)
    ? req.body.classCodes
    : String(req.body?.classCodes ?? '').split(',');
  const classCodes: string[] = Array.from(
    new Set(rawCodes.map((c: unknown) => normalizeClassCode(c)).filter(Boolean))
  );

  if (!username || username === 'admin') {
    res.status(400).json({ error: 'Tên đăng nhập giáo viên không hợp lệ.' });
    return;
  }
  if (!fullName || password.length < 6) {
    res.status(400).json({ error: 'Cần họ tên và mật khẩu tối thiểu 6 ký tự.' });
    return;
  }

  const store = readStore();
  if (store.teachers.some((t) => normalizeUsername(t.username) === username)) {
    res.status(409).json({ error: 'Tên đăng nhập giáo viên đã tồn tại.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  const teacher: TeacherAccountRecord = {
    id: crypto.randomUUID(),
    username,
    fullName,
    classCodes,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };
  store.teachers.push(teacher);
  writeStore(store);

  res.status(201).json({
    teacher: {
      id: teacher.id,
      username: teacher.username,
      fullName: teacher.fullName,
      classCodes: teacher.classCodes,
      createdAt: teacher.createdAt,
    },
  });
});

app.delete('/api/teachers/:id', requireAdmin, (req, res) => {
  const store = readStore();
  const next = store.teachers.filter((t) => t.id !== req.params.id);
  if (next.length === store.teachers.length) {
    res.status(404).json({ error: 'Không tìm thấy giáo viên.' });
    return;
  }
  store.teachers = next;
  writeStore(store);
  res.json({ ok: true });
});

app.get('/api/students', requireStaff, (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store)!;
  const students = store.students
    .filter((s) => {
      if (staff.role === 'admin') return true;
      return normalizeClassCodes(s.classCodes, s.className).some((code) =>
        teacherOwnsClass(staff, code)
      );
    })
    .map((s) => {
      const classCodes = normalizeClassCodes(s.classCodes, s.className);
      return {
        id: s.id,
        username: s.username,
        fullName: s.fullName,
        className: classCodes[0] ?? '',
        classCodes,
      isActive: s.isActive,
      notes: s.notes,
      createdAt: s.createdAt,
      lastLoginAt: s.lastLoginAt,
          evaluations: s.evaluations,
      };
    });
  res.json({ students });
});

app.post('/api/students', requireAdmin, (req, res) => {
  const store = readStore();
  const username = normalizeUsername(req.body?.username);
  const fullName = String(req.body?.fullName ?? '').trim();
  const classCodes = normalizeClassCodes(req.body?.classCodes ?? req.body?.className);
  const className = classCodes[0] ?? '';
  const password = String(req.body?.password ?? '');
  const notes = String(req.body?.notes ?? '').trim();
  if (!username || !fullName || classCodes.length === 0 || password.length < 4) {
    res.status(400).json({ error: 'Thiếu thông tin học sinh hoặc mật khẩu dưới 4 ký tự.' });
    return;
  }
  if (store.students.some((s) => normalizeUsername(s.username) === username)) {
    res.status(409).json({ error: 'Tên đăng nhập học sinh đã tồn tại.' });
    return;
  }
  const { salt, hash } = hashPassword(password);
  const student: StudentAccountRecord = {
    id: crypto.randomUUID(),
    username,
    fullName,
    className,
    classCodes,
    passwordSalt: salt,
    passwordHash: hash,
    isActive: true,
    notes,
    createdAt: new Date().toISOString(),
    evaluations: [],
  };
  store.students.push(student);
  writeStore(store);
  res.status(201).json({
    student: {
      id: student.id,
      username: student.username,
      fullName: student.fullName,
      className: student.className,
      classCodes: student.classCodes,
      isActive: student.isActive,
      notes: student.notes,
      createdAt: student.createdAt,
      evaluations: student.evaluations,
    },
  });
});

app.patch('/api/students/:id', requireStaff, (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store)!;
  const student = store.students.find((s) => s.id === req.params.id);
  if (!student) {
    res.status(404).json({ error: 'Không tìm thấy học sinh.' });
    return;
  }
  const currentClasses = normalizeClassCodes(student.classCodes, student.className);
  if (
    staff.role !== 'admin' &&
    !currentClasses.some((code) => teacherOwnsClass(staff, code))
  ) {
    res.status(403).json({ error: 'Bạn không phụ trách học sinh này.' });
    return;
  }
  if (typeof req.body?.fullName === 'string' && req.body.fullName.trim()) {
    student.fullName = req.body.fullName.trim();
  }
  const hasClassUpdate =
    req.body !== null &&
    typeof req.body === 'object' &&
    ('classCodes' in req.body || 'className' in req.body);
  if (hasClassUpdate) {
    if (staff.role !== 'admin') {
      res.status(403).json({ error: 'Chỉ quản trị viên mới cấp hoặc đổi lớp cho học sinh.' });
      return;
    }
    const nextClassCodes = normalizeClassCodes(req.body.classCodes ?? req.body.className);
    student.classCodes = nextClassCodes;
    student.className = nextClassCodes[0] ?? '';
  }

  if (typeof req.body?.isActive === 'boolean') {
    student.isActive = req.body.isActive;
  }
  if (typeof req.body?.notes === 'string') {
    student.notes = req.body.notes.trim();
  }
  if (typeof req.body?.password === 'string' && req.body.password.length >= 4) {
    const { salt, hash } = hashPassword(req.body.password);
    student.passwordSalt = salt;
    student.passwordHash = hash;
    student.activeSessionJti = undefined;
  }
  writeStore(store);
  res.json({ ok: true });
});

app.post('/api/students/:id/evaluations', requireStaff, (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store)!;
  const student = store.students.find((s) => s.id === req.params.id);
  if (!student) {
    res.status(404).json({ error: 'Không tìm thấy học sinh.' });
    return;
  }
  const studentClasses = normalizeClassCodes(student.classCodes, student.className);
  if (
    staff.role !== 'admin' &&
    !studentClasses.some((code) => teacherOwnsClass(staff, code))
  ) {
    res.status(403).json({ error: 'Bạn không phụ trách học sinh này.' });
    return;
  }
  const date = String(req.body?.date ?? new Date().toISOString().slice(0, 10)).trim();
  const rating = req.body?.rating as DailyEvaluationRating;
  const note = String(req.body?.note ?? '').trim();
  const now = new Date().toISOString();
  const existing = student.evaluations.find((ev) => ev.date === date);
  if (existing) {
    existing.rating = rating;
    existing.note = note;
    existing.updatedAt = now;
  } else {
    student.evaluations.push({
      id: crypto.randomUUID(),
      date,
      rating,
      note,
      createdAt: now,
    });
  }
  writeStore(store);
  res.json({ evaluations: student.evaluations });
});
app.get('/api/class-materials', requireSignedIn, (req, res) => {
  const store = readStore();
  const { classMaterialFolders, classMaterialFiles } = getVisibleClassMaterials(req, store);
  res.json({
    folders: classMaterialFolders,
    files: classMaterialFiles,
  });
});

app.post('/api/class-materials/folders', requireStaff, (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store)!;
  const scope: 'shared' | 'class' = req.body?.scope === 'shared' ? 'shared' : 'class';
  const classCode = scope === 'shared' ? '' : normalizeClassCode(req.body?.classCode);
  const name = String(req.body?.name ?? '').trim();

  if (!name) {
    res.status(400).json({ error: 'Thiếu tên thư mục.' });
    return;
  }
  if (scope === 'shared' && staff.role !== 'admin') {
    res.status(403).json({ error: 'Chỉ quản trị viên mới tạo được thư mục dùng chung.' });
    return;
  }
  if (scope === 'class' && (!classCode || !teacherOwnsClass(staff, classCode))) {
    res.status(403).json({ error: 'Bạn không phụ trách lớp này.' });
    return;
  }

  const folder: ClassMaterialFolder = {
    id: crypto.randomUUID(),
    scope,
    classCode,
    name,
    createdAt: new Date().toISOString(),
  };
  store.classMaterialFolders.push(folder);
  writeStore(store);
  res.status(201).json({ folder });
});

app.delete('/api/class-materials/folders/:id', requireStaff, (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store)!;
  const folder = store.classMaterialFolders.find((f) => f.id === req.params.id);
  if (!folder) {
    res.status(404).json({ error: 'Không tìm thấy thư mục.' });
    return;
  }
  if (folder.scope === 'shared' && staff.role !== 'admin') {
    res.status(403).json({ error: 'Chỉ quản trị viên mới xóa được thư mục dùng chung.' });
    return;
  }
  if (folder.scope === 'class' && !teacherOwnsClass(staff, folder.classCode)) {
    res.status(403).json({ error: 'Bạn không phụ trách lớp này.' });
    return;
  }

  const removedFiles = store.classMaterialFiles.filter((f) => f.folderId === folder.id);
  for (const file of removedFiles) {
    removeFileIfExists(resolveConfinedPath(LIBRARY_DIR, file.storedFileName));
  }
  store.classMaterialFiles = store.classMaterialFiles.filter((f) => f.folderId !== folder.id);
  store.classMaterialFolders = store.classMaterialFolders.filter((f) => f.id !== folder.id);
  writeStore(store);
  res.json({ ok: true });
});

app.post(
  '/api/class-materials/files',
  requireStaff,
  classMaterialUpload.single('file'),
  (req, res) => {
    const store = readStore();
    const staff = getStaffAuth(req, store)!;
    const uploaded = req.file;
    if (!uploaded) {
      res.status(400).json({ error: 'Chưa chọn tệp tải lên.' });
      return;
    }
    const folderId = String(req.body?.folderId ?? '').trim();
    const folder = store.classMaterialFolders.find((f) => f.id === folderId);
    if (!folder) {
      removeFileIfExists(uploaded.path);
      res.status(404).json({ error: 'Không tìm thấy thư mục đích.' });
      return;
    }
    if (folder.scope === 'shared' && staff.role !== 'admin') {
      removeFileIfExists(uploaded.path);
      res.status(403).json({ error: 'Chỉ quản trị viên mới tải lên thư mục dùng chung.' });
      return;
    }
    if (folder.scope === 'class' && !teacherOwnsClass(staff, folder.classCode)) {
      removeFileIfExists(uploaded.path);
      res.status(403).json({ error: 'Bạn không phụ trách lớp này.' });
      return;
    }

    const fileId = crypto.randomUUID();
    const fileName = decodeUploadedFileName(uploaded.originalname);
    const ext = path.extname(fileName).toLowerCase();
    const storedFileName = `${fileId}${ext}`;
    const targetPath = resolveConfinedPath(LIBRARY_DIR, storedFileName);
    if (!targetPath) {
      removeFileIfExists(uploaded.path);
      res.status(400).json({ error: 'Tên tệp không hợp lệ.' });
      return;
    }
    fs.renameSync(uploaded.path, targetPath);

    const record: ClassMaterialFile = {
      id: fileId,
      folderId: folder.id,
      scope: folder.scope,
      classCode: folder.classCode,
      fileName,
      storedFileName,
      mimeType: uploaded.mimetype || 'application/octet-stream',
      size: uploaded.size,
      uploadedBy: staff.fullName || staff.username,
      createdAt: new Date().toISOString(),
    };
    store.classMaterialFiles.push(record);
    writeStore(store);
    res.status(201).json({ file: record });
  }
);

app.get('/api/class-materials/files/:id', requireSignedIn, (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store);
  const student = getStudentAuth(req, store);
  const file = store.classMaterialFiles.find((f) => f.id === req.params.id);
  if (!file) {
    res.status(404).json({ error: 'Không tìm thấy tệp.' });
    return;
  }
  if (!canViewClassMaterial(staff, student, file.scope, file.classCode)) {
    res.status(403).json({ error: 'Bạn không có quyền mở tài liệu này.' });
    return;
  }
  const isDownload = req.query.download === '1' || req.query.download === 'true';
  sendStoredFile(res, LIBRARY_DIR, file.storedFileName, file.fileName, file.mimeType, isDownload);
});

app.delete('/api/class-materials/files/:id', requireStaff, (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store)!;
  const file = store.classMaterialFiles.find((f) => f.id === req.params.id);
  if (!file) {
    res.status(404).json({ error: 'Không tìm thấy tệp.' });
    return;
  }
  if (file.scope === 'shared' && staff.role !== 'admin') {
    res.status(403).json({ error: 'Chỉ quản trị viên mới xóa được tài liệu dùng chung.' });
    return;
  }
  if (file.scope === 'class' && !teacherOwnsClass(staff, file.classCode)) {
    res.status(403).json({ error: 'Bạn không phụ trách lớp này.' });
    return;
  }
  removeFileIfExists(resolveConfinedPath(LIBRARY_DIR, file.storedFileName));
  store.classMaterialFiles = store.classMaterialFiles.filter((f) => f.id !== file.id);
  writeStore(store);
  res.json({ ok: true });
});

app.get('/api/homeworks', requireSignedIn, (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store);
  const student = getStudentAuth(req, store);
  const homeworks = store.homeworks
    .filter((hw) => {
      if (staff) return teacherOwnsClass(staff, hw.classCode);
      if (student) {
        return normalizeClassCodes(student.classCodes, student.className).includes(
          normalizeClassCode(hw.classCode)
        );
      }
      return false;
    })
    .map((hw) => {
      if (student) {
        return {
          ...hw,
          submissions: hw.submissions.filter((sub) => sub.studentId === student.id),
        };
      }
      return hw;
    });
  res.json({ homeworks });
});

app.post('/api/homeworks', requireStaff, homeworkUpload.single('attachment'), (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store)!;
  const title = String(req.body?.title ?? '').trim();
  const description = String(req.body?.description ?? '').trim();
  const classCode = normalizeClassCode(req.body?.classCode);
  const dueAt = String(req.body?.dueAt ?? '').trim() || undefined;
  const maxScore = Math.max(1, Number(req.body?.maxScore) || 10);

  if (!title || !classCode) {
    removeFileIfExists(req.file?.path);
    res.status(400).json({ error: 'Thiếu tiêu đề hoặc mã lớp.' });
    return;
  }
  if (!teacherOwnsClass(staff, classCode)) {
    removeFileIfExists(req.file?.path);
    res.status(403).json({ error: 'Bạn không phụ trách lớp này.' });
    return;
  }

  let attachmentFileName: string | undefined;
  let attachmentStoredFileName: string | undefined;
  let attachmentMimeType: string | undefined;
  let attachmentSizeBytes: number | undefined;

  if (req.file) {
    const fileId = crypto.randomUUID();
    attachmentFileName = decodeUploadedFileName(req.file.originalname);
    const ext = path.extname(attachmentFileName).toLowerCase();
    attachmentStoredFileName = `${fileId}${ext}`;
    const targetPath = resolveConfinedPath(HOMEWORK_DIR, attachmentStoredFileName);
    if (!targetPath) {
      removeFileIfExists(req.file.path);
      res.status(400).json({ error: 'Tên tệp đính kèm không hợp lệ.' });
      return;
    }
    fs.renameSync(req.file.path, targetPath);
    attachmentMimeType = req.file.mimetype || 'application/octet-stream';
    attachmentSizeBytes = req.file.size;
  }

  const hw: HomeworkAssignmentRecord = {
    id: crypto.randomUUID(),
    title,
    description,
    classCode,
    dueAt,
    maxScore,
    attachmentFileName,
    attachmentStoredFileName,
    attachmentMimeType,
    attachmentSizeBytes,
    createdAt: new Date().toISOString(),
    submissions: [],
  };
  store.homeworks.push(hw);
  writeStore(store);
  res.status(201).json({ homework: hw });
});

app.post(
  '/api/homeworks/:id/submit',
  requireSignedIn,
  homeworkUpload.single('file'),
  (req, res) => {
    const store = readStore();
    const student = getStudentAuth(req, store);
    if (!student) {
      removeFileIfExists(req.file?.path);
      res.status(403).json({ error: 'Chỉ học sinh đang đăng nhập mới nộp bài được.' });
      return;
    }
    const hw = store.homeworks.find((item) => item.id === req.params.id);
  const studentClasses = normalizeClassCodes(student.classCodes, student.className);
  if (!hw || !studentClasses.includes(normalizeClassCode(hw.classCode))) {
    res.status(404).json({ error: 'Không tìm thấy bài tập thuộc lớp của bạn.' });
    return;
  }
    if (!req.file) {
      res.status(400).json({ error: 'Chưa chọn tệp bài làm.' });
      return;
    }

    const fileId = crypto.randomUUID();
    const fileName = decodeUploadedFileName(req.file.originalname);
    const ext = path.extname(fileName).toLowerCase();
    const storedFileName = `${fileId}${ext}`;
    const targetPath = resolveConfinedPath(HOMEWORK_DIR, storedFileName);
    if (!targetPath) {
      removeFileIfExists(req.file.path);
      res.status(400).json({ error: 'Tên tệp không hợp lệ.' });
      return;
    }
    fs.renameSync(req.file.path, targetPath);

    const submission: HomeworkSubmissionRecord = {
      id: crypto.randomUUID(),
      studentId: student.id,
      studentUsername: student.username,
      studentName: student.fullName,
      className: student.className,
      fileName,
      storedFileName,
      mimeType: req.file.mimetype || 'application/octet-stream',
      sizeBytes: req.file.size,
      note: String(req.body?.note ?? '').trim(),
      submittedAt: new Date().toISOString(),
    };
    hw.submissions.push(submission);
    hw.updatedAt = new Date().toISOString();
    writeStore(store);
    res.status(201).json({ submission });
  }
);
function resolveExamUserKey(req: Request, store: StoreData): string {
  const student = getStudentAuth(req, store);
  if (student) return `student:${student.id}`;
  const staff = getStaffAuth(req, store);
  if (staff) return `staff:${staff.id}`;
  const rawGuest = String(req.body?.userKey ?? req.query.userKey ?? req.ip ?? 'guest').trim();
  return `guest:${rawGuest || 'guest'}`;
}

app.get('/api/exams', (_req, res) => {
  const store = readStore();
  res.json({ exams: store.exams });
});

app.post('/api/exams', requireStaff, (req, res) => {
  const store = readStore();
  const body = req.body ?? {};
  const title = String(body.title ?? '').trim();
  if (!title) {
    res.status(400).json({ error: 'Thiếu tiêu đề đề thi.' });
    return;
  }
  const questions: ExamQuestion[] = Array.isArray(body.questions)
    ? body.questions
    : parseExamQuestionsFromText(String(body.rawText ?? ''));

  const exam: ExamRecord = {
    ...(body as ExamRecord),
    id: String(body.id ?? '').trim() || crypto.randomUUID(),
    title,
    accessMode: (body.accessMode as ExamAccessMode) || 'public',
    questions,
    createdAt: new Date().toISOString(),
  };
  store.exams.push(exam);
  writeStore(store);
  res.status(201).json({ exam });
});

app.delete('/api/exams/:id', requireStaff, (req, res) => {
  const store = readStore();
  const next = store.exams.filter((ex) => ex.id !== req.params.id);
  if (next.length === store.exams.length) {
    res.status(404).json({ error: 'Không tìm thấy đề thi.' });
    return;
  }
  store.exams = next;
  writeStore(store);
  res.json({ ok: true });
});

app.get('/api/exams/:id/draft', (req, res) => {
  const store = readStore();
  const userKey = resolveExamUserKey(req, store);
  const draftPath = getExamDraftPath(req.params.id, userKey);
  if (!draftPath || !fs.existsSync(draftPath)) {
    res.json({ draft: null });
    return;
  }
  try {
    const draft = JSON.parse(fs.readFileSync(draftPath, 'utf8'));
    res.json({ draft });
  } catch {
    res.json({ draft: null });
  }
});

app.put('/api/exams/:id/draft', (req, res) => {
  const store = readStore();
  const userKey = resolveExamUserKey(req, store);
  const draftPath = getExamDraftPath(req.params.id, userKey);
  if (!draftPath) {
    res.status(400).json({ error: 'Không tạo được đường dẫn bản nháp.' });
    return;
  }
  const tempPath = `${draftPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(
    tempPath,
    JSON.stringify({ answers: req.body?.answers ?? {}, updatedAt: new Date().toISOString() }, null, 2),
    'utf8'
  );
  fs.renameSync(tempPath, draftPath);
  res.json({ ok: true });
});

app.post('/api/exams/:id/start', (req, res) => {
  const store = readStore();
  const exam = store.exams.find((ex) => ex.id === req.params.id);
  if (!exam) {
    res.status(404).json({ error: 'Không tìm thấy đề thi.' });
    return;
  }
  const student = getStudentAuth(req, store);
  if (exam.accessMode === 'assigned' && !student && !getStaffAuth(req, store)) {
    res.status(401).json({ error: 'Đề thi này yêu cầu đăng nhập.' });
    return;
  }

  const userKey = resolveExamUserKey(req, store);
  const sessionKey = `${exam.id}::${userKey}`;
  const nowIso = new Date().toISOString();
  const session: ExamStartSession = {
    ...(store.examSessions[sessionKey] ?? {}),
    examId: exam.id,
    userKey,
    startedAt: store.examSessions[sessionKey]?.startedAt ?? nowIso,
  } as ExamStartSession;

  store.examSessions[sessionKey] = session;
  writeStore(store);
  res.json({ session });
});

app.post('/api/exams/:id/submit', (req, res) => {
  const store = readStore();
  const exam = store.exams.find((ex) => ex.id === req.params.id);
  if (!exam) {
    res.status(404).json({ error: 'Không tìm thấy đề thi.' });
    return;
  }
  const student = getStudentAuth(req, store);
  const userKey = resolveExamUserKey(req, store);
  const sessionKey = `${exam.id}::${userKey}`;
  const submissions = (req.body?.submissions ?? req.body?.answers ?? {}) as Record<
    string,
    QuestionSubmissionPayload
  >;

  const graded = gradeExamSubmission(exam, submissions);
  const attempt: ExamAttempt = {
    ...(graded as ExamAttempt),
    id: crypto.randomUUID(),
    examId: exam.id,
    studentId: student?.id,
    studentName: student?.fullName || String(req.body?.studentName ?? 'Thí sinh').trim(),
    className: student?.className || normalizeClassCode(req.body?.className),
    submittedAt: new Date().toISOString(),
  };

  store.attempts.push(attempt);
  delete store.examSessions[sessionKey];
  writeStore(store);
  removeFileIfExists(getExamDraftPath(exam.id, userKey));

  res.status(201).json({
    attempt,
    rawScore: `${attempt.score}/${attempt.total}`,
  });
});

app.patch('/api/attempts/:id/manual-grade', requireStaff, (req, res) => {
  const store = readStore();
  const attempt = store.attempts.find((att) => att.id === req.params.id);
  if (!attempt) {
    res.status(404).json({ error: 'Không tìm thấy bài làm.' });
    return;
  }
  const exam = store.exams.find((ex) => ex.id === attempt.examId);
  if (!exam) {
    res.status(404).json({ error: 'Không tìm thấy đề thi tương ứng.' });
    return;
  }
  const updated = recalculateAttemptAfterManualGrade(exam, attempt, req.body?.manualScores ?? {});
  Object.assign(attempt, updated);
  writeStore(store);
  res.json({
    attempt,
    rawScore: `${attempt.score}/${attempt.total}`,
  });
});

app.post('/api/error-reports', (req, res) => {
  const store = readStore();
  const report: QuestionErrorReport = {
    ...(req.body as QuestionErrorReport),
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  store.errorReports.push(report);
  writeStore(store);
  res.status(201).json({ report });
});
app.get('/api/library', requireSignedIn, (_req, res) => {
  const store = readStore();
  res.json({
    libraryDocs: store.libraryDocs,
    customFolders: store.customFolders,
    folderExamLinks: store.folderExamLinks,
  });
});

app.post('/api/library/upload', requireStaff, libraryUpload.single('file'), (req, res) => {
  const uploaded = req.file;
  if (!uploaded) {
    res.status(400).json({ error: 'Chưa chọn tệp tải lên.' });
    return;
  }
  const store = readStore();
  const docId = crypto.randomUUID();
  const originalName = decodeUploadedFileName(uploaded.originalname);
  const ext = path.extname(originalName).toLowerCase();
  const storedFileName = `${docId}${ext}`;
  const targetPath = resolveConfinedPath(LIBRARY_DIR, storedFileName);
  if (!targetPath) {
    removeFileIfExists(uploaded.path);
    res.status(400).json({ error: 'Tên tệp không hợp lệ.' });
    return;
  }
  fs.renameSync(uploaded.path, targetPath);

  const folderPath = normalizeFolderPath(req.body?.folderPath);
  const doc: LibraryDocumentRecord = {
    id: docId,
    fileName: originalName,
    folderPath,
    relativePath: folderPath ? `${folderPath}/${path.basename(originalName)}` : path.basename(originalName),
    category: detectDocumentCategory(ext),
    extension: ext,
    mimeType: uploaded.mimetype || 'application/octet-stream',
    sizeBytes: uploaded.size,
    storedFileName,
    uploadedAt: new Date().toISOString(),
    examYear: String(req.body?.examYear ?? '').trim() || undefined,
  };
  store.libraryDocs.push(doc);
  writeStore(store);
  res.status(201).json({ doc });
});

app.patch('/api/library/:id/move', requireStaff, (req, res) => {
  const store = readStore();
  const doc = store.libraryDocs.find((item) => item.id === req.params.id);
  if (!doc) {
    res.status(404).json({ error: 'Không tìm thấy tài liệu.' });
    return;
  }
  doc.folderPath = normalizeFolderPath(req.body?.folderPath);
  doc.relativePath = doc.folderPath ? `${doc.folderPath}/${doc.fileName}` : doc.fileName;
  writeStore(store);
  res.json({ doc });
});

app.get('/api/library/:id/file', requireSignedIn, (req, res) => {
  const store = readStore();
  const doc = store.libraryDocs.find((item) => item.id === req.params.id);
  if (!doc) {
    res.status(404).json({ error: 'Không tìm thấy tài liệu.' });
    return;
  }
  const isDownload = req.query.download === '1' || req.query.download === 'true';
  sendStoredFile(res, LIBRARY_DIR, doc.storedFileName, doc.fileName, doc.mimeType, isDownload);
});

app.delete('/api/library/:id', requireStaff, (req, res) => {
  const store = readStore();
  const doc = store.libraryDocs.find((item) => item.id === req.params.id);
  if (!doc) {
    res.status(404).json({ error: 'Không tìm thấy tài liệu.' });
    return;
  }
  removeFileIfExists(resolveConfinedPath(LIBRARY_DIR, doc.storedFileName));
  store.libraryDocs = store.libraryDocs.filter((item) => item.id !== doc.id);
  writeStore(store);
  res.json({ ok: true });
});

app.get('/api/notebook', requireSignedIn, (_req, res) => {
  const store = readStore();
  res.json({
    notebookTopics: store.notebookTopics,
    notebookDocs: store.notebookDocs,
  });
});

app.post('/api/notebook/upload', requireStaff, notebookUpload.single('file'), (req, res) => {
  const uploaded = req.file;
  if (!uploaded) {
    res.status(400).json({ error: 'Chưa chọn tệp sổ tay.' });
    return;
  }
  const store = readStore();
  const docId = crypto.randomUUID();
  const originalName = decodeUploadedFileName(uploaded.originalname);
  const ext = path.extname(originalName).toLowerCase();
  const storedFileName = `${docId}${ext}`;
  const targetPath = resolveConfinedPath(NOTEBOOK_DIR, storedFileName);
  if (!targetPath) {
    removeFileIfExists(uploaded.path);
    res.status(400).json({ error: 'Tên tệp không hợp lệ.' });
    return;
  }
  fs.renameSync(uploaded.path, targetPath);

  const doc: NotebookDocRecord = {
    id: docId,
    topicId: String(req.body?.topicId ?? '').trim(),
    sectionId: String(req.body?.sectionId ?? '').trim(),
    group: (req.body?.group as NotebookGroupId) || 'grades',
    title: String(req.body?.title ?? originalName).trim(),
    fileName: originalName,
    fileType: ext === '.pdf' ? 'pdf' : 'doc',
    extension: ext,
    mimeType: uploaded.mimetype || 'application/octet-stream',
    sizeBytes: uploaded.size,
    summary: String(req.body?.summary ?? '').trim(),
    keyPoints: Array.isArray(req.body?.keyPoints) ? req.body.keyPoints : [],
    storedFileName,
    createdAt: new Date().toISOString(),
  };
  store.notebookDocs.push(doc);
  writeStore(store);
  res.status(201).json({ doc });
});

app.get('/api/notebook/:id/file', requireSignedIn, (req, res) => {
  const store = readStore();
  const doc = store.notebookDocs.find((item) => item.id === req.params.id);
  if (!doc) {
    res.status(404).json({ error: 'Không tìm thấy tệp sổ tay.' });
    return;
  }
  const isDownload = req.query.download === '1' || req.query.download === 'true';
  sendStoredFile(res, NOTEBOOK_DIR, doc.storedFileName, doc.fileName, doc.mimeType, isDownload);
});

app.post(
  '/api/exams/extract-docx',
  requireStaff,
  memoryUpload.single('file'),
  async (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'Chưa tải tệp Word.' });
      return;
    }
    try {
      const htmlResult = await mammoth.convertToHtml(
        { buffer: req.file.buffer },
        {
          convertImage: mammoth.images.imgElement(async (image) => {
            const imgExt =
              image.contentType === 'image/png'
                ? '.png'
                : image.contentType === 'image/webp'
                  ? '.webp'
                  : '.jpg';
            const storedName = `docx-${crypto.randomUUID().slice(0, 12)}${imgExt}`;
            const targetPath = resolveConfinedPath(IMAGES_DIR, storedName);
            if (!targetPath) return { src: '' };
            const imgBuffer = await image.read();
            fs.writeFileSync(targetPath, imgBuffer);
            return { src: `/api/images/${storedName}` };
          }),
        }
      );
      const textResult = await mammoth.extractRawText({ buffer: req.file.buffer });
      const questions = parseExamQuestionsFromText(textResult.value || '');
      res.json({
        questions,
        rawText: textResult.value,
        html: htmlResult.value,
      });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Không đọc được tệp Word.',
      });
    }
  }
);

app.get('/api/images/:name', (req, res) => {
  const filePath = resolveConfinedPath(IMAGES_DIR, req.params.name);
  if (!filePath || !fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Không tìm thấy ảnh.' });
    return;
  }
  res.sendFile(filePath);
});
app.get('/api/analytics/report.pdf', requireStaff, async (req, res) => {
  try {
    const store = readStore();
    const staff = getStaffAuth(req, store)!;
    const range = normalizeAnalyticsTimeRange(req.query.range);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const fileName = `folionote-thong-ke-${range}-${dateStamp}.pdf`;

    const visibleStudents = store.students.filter(
      (s) =>
        staff.role === 'admin' ||
        normalizeClassCodes(s.classCodes, s.className).some((code) =>
          teacherOwnsClass(staff, code)
        )
    );
    const visibleStudentIds = new Set(visibleStudents.map((s) => s.id));
    const visibleAttempts = store.attempts.filter(
      (att) =>
        staff.role === 'admin' ||
        (att.studentId && visibleStudentIds.has(att.studentId)) ||
        teacherOwnsClass(staff, att.className)
    );

    const examMap = new Map(store.exams.map((ex) => [ex.id, ex]));
    const examLines: string[] = [];
    for (const att of visibleAttempts.slice(-20)) {
      const ex = examMap.get(att.examId);
      if (!ex) continue;
      examLines.push(`- ${ex.title}: ${att.score}/${att.total} diem (${att.percentage}%)`);
    }

    const pdfBuffer = await generateAnalyticsPdfBuffer({
      range,
      generatedAt: new Date().toISOString(),
      studentCount: visibleStudents.length,
      attemptCount: visibleAttempts.length,
      examLines,
    } as Parameters<typeof generateAnalyticsPdfBuffer>[0]);

    const encodedName = encodeURIComponent(fileName);
    const isDownload = req.query.download !== '0';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename*=UTF-8''${encodedName}`
    );
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Không xuất được báo cáo thống kê.',
    });
  }
});

app.post('/api/ai/generate', requireStaff, async (req, res) => {
  try {
    const prompt = String(req.body?.prompt ?? '').trim();
    if (!prompt) {
      res.status(400).json({ error: 'Thiếu nội dung yêu cầu.' });
      return;
    }
    const model = String(req.body?.model ?? 'gemini-2.5-flash').trim() || 'gemini-2.5-flash';
    const ai = getGenAIClient();
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    res.json({ text: response.text ?? '' });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Không gọi được dịch vụ trí tuệ nhân tạo.',
    });
  }
});

app.post('/api/ai/extract-questions', requireStaff, async (req, res) => {
  try {
    const rawText = String(req.body?.rawText ?? '').trim();
    if (!rawText) {
      res.status(400).json({ error: 'Thiếu văn bản đề cần trích xuất.' });
      return;
    }
    const ai = getGenAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Trích xuất câu hỏi từ đề sau thành JSON:\n${rawText}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              prompt: { type: Type.STRING },
              type: { type: Type.STRING },
            },
            required: ['prompt'],
          },
        },
      },
    });
    res.json({ raw: response.text ?? '[]' });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Không trích xuất được câu hỏi.',
    });
  }
});

app.get('/api/attempts', requireSignedIn, (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store);
  const student = getStudentAuth(req, store);
  const attempts = store.attempts.filter((att) => {
    if (staff) return staff.role === 'admin' || teacherOwnsClass(staff, att.className);
    if (student) return att.studentId === student.id;
    return false;
  });
  res.json({ attempts });
});

app.get('/api/error-reports', requireStaff, (_req, res) => {
  const store = readStore();
  res.json({ errorReports: store.errorReports });
});
app.get('/api/auth/status', (req, res) => {
  const store = readStore();
  const staff = getStaffAuth(req, store);
  const student = getStudentAuth(req, store);
  const hasEnv = Boolean(String(process.env.ADMIN_PASSCODE ?? '').trim());
  const mode: 'env' | 'claimed' | 'unclaimed' = store.adminCredential
    ? 'claimed'
    : hasEnv
      ? 'env'
      : 'unclaimed';

  res.json({
    isAdmin: staff?.role === 'admin',
    role: staff ? staff.role : student ? 'student' : 'guest',
    student: student
      ? {
          id: student.id,
          username: student.username,
          fullName: student.fullName,
          className: normalizeClassCodes(student.classCodes, student.className)[0] ?? '',
          classCodes: normalizeClassCodes(student.classCodes, student.className),
        }
      : null,
    classCodes: staff?.role === 'teacher' ? staff.classCodes ?? [] : [],
    isConfigured: mode !== 'unclaimed',
    mode,
  });
});

app.post('/api/auth/setup-admin', (req, res) => {
  const password = String(req.body?.passcode ?? req.body?.password ?? '').trim();
  if (password.length < 6) {
    res.status(400).json({ error: 'Mật khẩu Admin cần tối thiểu 6 ký tự.' });
    return;
  }
  const store = readStore();
  if (isAdminConfigured(store)) {
    res.status(409).json({ error: 'Mật khẩu Admin đã được thiết lập.' });
    return;
  }
  const { salt, hash } = hashPassword(password);
  store.adminCredential = { salt, hash, createdAt: new Date().toISOString() };
  writeStore(store);
  const token = signSessionToken({ role: 'admin', sub: 'admin', username: 'admin' });
  res.json({ token, isAdmin: true, isConfigured: true, mode: 'claimed' });
});

app.post('/api/auth/login', (req, res) => {
  const password = String(req.body?.passcode ?? req.body?.password ?? '');
  const store = readStore();
  if (!isAdminConfigured(store)) {
    res.status(400).json({ error: 'Chưa thiết lập mật khẩu Admin.' });
    return;
  }
  if (!verifyAdminPassword(password, store)) {
    res.status(401).json({ error: 'Sai mật khẩu Admin.' });
    return;
  }
  const token = signSessionToken({ role: 'admin', sub: 'admin', username: 'admin' });
  const mode = store.adminCredential ? 'claimed' : 'env';
  res.json({ token, isAdmin: true, isConfigured: true, mode });
});

app.post('/api/auth/teacher-login', (req, res) => {
  const username = normalizeUsername(req.body?.username);
  const password = String(req.body?.passcode ?? req.body?.password ?? '');
  const store = readStore();
  const teacher = store.teachers.find((t) => normalizeUsername(t.username) === username);
  if (!teacher || !verifyPassword(password, teacher.passwordSalt, teacher.passwordHash)) {
    res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu giáo viên.' });
    return;
  }
  const token = signSessionToken({ role: 'teacher', sub: teacher.id, username: teacher.username });
  res.json({ token, classCodes: teacher.classCodes });
});

app.post('/api/auth/student-login', (req, res) => {
  const username = normalizeUsername(req.body?.username);
  const password = String(req.body?.password ?? req.body?.passcode ?? '');
  const store = readStore();
  const student = store.students.find((s) => normalizeUsername(s.username) === username);
  if (!student || !student.isActive || !verifyPassword(password, student.passwordSalt, student.passwordHash)) {
    res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu học sinh.' });
    return;
  }
  const jti = crypto.randomUUID();
  student.activeSessionJti = jti;
  student.lastLoginAt = new Date().toISOString();
  writeStore(store);
  const token = signSessionToken({ role: 'student', sub: student.id, username: student.username, jti });
  const studentClassCodes = normalizeClassCodes(student.classCodes, student.className);
  res.json({
    token,
    student: {
      id: student.id,
      username: student.username,
      fullName: student.fullName,
      className: studentClassCodes[0] ?? '',
      classCodes: studentClassCodes,
    },
  });
});

app.post('/api/auth/logout', (req, res) => {
  const store = readStore();
  const student = getStudentAuth(req, store);
  if (student) {
    student.activeSessionJti = undefined;
    writeStore(store);
  }
  res.json({ ok: true });
});

app.get('/api/analytics', requireAdmin, (_req, res) => {
  const store = readStore();
  res.json({ exams: store.exams, questionReports: store.errorReports });
});

app.get('/api/admin/teachers', requireAdmin, (_req, res) => {
  const store = readStore();
  res.json({
    teachers: store.teachers.map((t) => ({
      id: t.id,
      username: t.username,
      fullName: t.fullName,
      classCodes: t.classCodes,
      createdAt: t.createdAt,
    })),
  });
});

app.post('/api/admin/teachers', requireAdmin, (req, res) => {
  const username = normalizeUsername(req.body?.username);
  const fullName = String(req.body?.fullName ?? '').trim();
  const password = String(req.body?.passcode ?? req.body?.password ?? '');
  const rawCodes = Array.isArray(req.body?.classCodes)
    ? req.body.classCodes
    : String(req.body?.classCodes ?? '').split(',');
  const classCodes = Array.from(
    new Set(rawCodes.map((c: unknown) => normalizeClassCode(c)).filter(Boolean))
  );
  if (!username || !fullName || password.length < 4) {
    res.status(400).json({ error: 'Cần tên đăng nhập, họ tên và mật khẩu từ 4 ký tự.' });
    return;
  }
  const store = readStore();
  if (store.teachers.some((t) => normalizeUsername(t.username) === username)) {
    res.status(409).json({ error: 'Tên đăng nhập giáo viên đã tồn tại.' });
    return;
  }
  const { salt, hash } = hashPassword(password);
  const teacher: TeacherAccountRecord = {
    id: crypto.randomUUID(),
    username,
    fullName,
    classCodes,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };
  store.teachers.push(teacher);
  writeStore(store);
  res.status(201).json({ teacher });
});

app.delete('/api/admin/teachers/:id', requireAdmin, (req, res) => {
  const store = readStore();
  store.teachers = store.teachers.filter((t) => t.id !== req.params.id);
  writeStore(store);
  res.json({ ok: true });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: `Chưa có API: ${req.method} /api${req.path}` });
});

async function attachFrontend(appInstance: express.Express): Promise<void> {
  const distDir = path.resolve(process.cwd(), 'dist');
  if (isProduction && fs.existsSync(distDir)) {
    appInstance.use(express.static(distDir));
    appInstance.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
    return;
  }

  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  appInstance.use(vite.middlewares);
}

// Giữ tham chiếu tiện ích để kiểm tra kiểu không báo biến thừa
void os.platform;
void getQuestionMaxPoints;
void getQuestionType;
void sanitizeImageUrl;
type _KeepTypes = QuestionType | TrueFalseSubItem;
void (null as unknown as _KeepTypes);

async function startServer(): Promise<void> {
  ensureStoreInitialized();
  await attachFrontend(app);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FolioNote server listening on http://0.0.0:${PORT}`);
    console.log(`FolioNote data dir: ${DATA_DIR}`);
  });
}

startServer().catch((err) => {
  console.error('Không khởi động được máy chủ FolioNote:', err);
  process.exit(1);
});
