import type {
  CustomLibraryFolder,
  DocumentCategory,
  ExamLibraryFolderDef,
  ExamLibraryGroupId,
  FolderExamLink,
  LibraryDocument,
} from '../types/app';
import { EXAM_LIBRARY_FOLDERS } from '../data/examLibraryCatalog';

const PDF_EXTENSIONS = new Set(['.pdf']);
const DOC_EXTENSIONS = new Set(['.doc', '.docx', '.odt', '.rtf', '.txt', '.md']);
const OTHER_SUPPORTED_EXTENSIONS = new Set(['.ppt', '.pptx', '.xls', '.xlsx', '.csv']);

export function normalizeLibraryText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function getFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx < 0) return '';
  return fileName.slice(idx).toLowerCase();
}

export function isSupportedDocumentFile(fileName: string): boolean {
  const ext = getFileExtension(fileName);
  return PDF_EXTENSIONS.has(ext) || DOC_EXTENSIONS.has(ext) || OTHER_SUPPORTED_EXTENSIONS.has(ext);
}

export function classifyDocumentCategory(fileName: string, mimeType = ''): DocumentCategory {
  const ext = getFileExtension(fileName);
  if (PDF_EXTENSIONS.has(ext) || mimeType === 'application/pdf') {
    return 'pdf';
  }
  if (
    DOC_EXTENSIONS.has(ext) ||
    mimeType.includes('wordprocessingml') ||
    mimeType === 'application/msword' ||
    mimeType.startsWith('text/')
  ) {
    return 'doc';
  }
  return 'other';
}

export function extractFolderPath(relativePath?: string, fallbackFolder = 'Thư mục chung'): string {
  const raw = (relativePath || '').replace(/\\/g, '/').trim();
  if (!raw || !raw.includes('/')) {
    return fallbackFolder;
  }
  const parts = raw.split('/').filter(Boolean);
  if (parts.length <= 1) {
    return fallbackFolder;
  }
  return parts.slice(0, -1).join('/');
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function buildFolderTreeCounts(
  docs: LibraryDocument[],
): Array<{ folderPath: string; count: number }> {
  const counts = new Map<string, number>();
  for (const doc of docs) {
    const folder = doc.folderPath || 'Thư mục chung';
    counts.set(folder, (counts.get(folder) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([folderPath, count]) => ({ folderPath, count }))
    .sort((a, b) => a.folderPath.localeCompare(b.folderPath, 'vi'));
}

export interface UnifiedLibraryFolder {
  id: string;
  group: ExamLibraryGroupId;
  subGroup: string;
  folderPath: string;
  title: string;
  description: string;
  docCount: number;
  linkedExamCount: number;
  isBuiltIn: boolean;
}

export function buildUnifiedLibraryFolders(
  docs: LibraryDocument[],
  customFolders: CustomLibraryFolder[] = [],
  examLinks: Record<string, FolderExamLink[]> = {},
  builtInCatalog: ExamLibraryFolderDef[] = EXAM_LIBRARY_FOLDERS,
): UnifiedLibraryFolder[] {
  const docCountByFolder = new Map<string, number>();
  for (const doc of docs) {
    const fp = doc.folderPath || 'Thư mục chung';
    docCountByFolder.set(fp, (docCountByFolder.get(fp) ?? 0) + 1);
  }

  const seenPaths = new Set<string>();
  const unified: UnifiedLibraryFolder[] = [];

  for (const def of builtInCatalog) {
    seenPaths.add(def.folderPath);
    unified.push({
      id: def.id,
      group: def.group,
      subGroup: def.subGroup,
      folderPath: def.folderPath,
      title: def.title,
      description: def.description,
      docCount: docCountByFolder.get(def.folderPath) ?? 0,
      linkedExamCount: (examLinks[def.folderPath] ?? []).length,
      isBuiltIn: true,
    });
  }

  for (const cf of customFolders) {
    if (!cf.folderPath || seenPaths.has(cf.folderPath)) continue;
    seenPaths.add(cf.folderPath);
    unified.push({
      id: cf.id,
      group: cf.group ?? 'custom',
      subGroup: cf.subGroup ?? 'Thư mục tự tạo',
      folderPath: cf.folderPath,
      title: cf.folderPath,
      description: cf.description || 'Thư mục đề thi tự tạo để lưu trữ đề theo các năm.',
      docCount: docCountByFolder.get(cf.folderPath) ?? 0,
      linkedExamCount: (examLinks[cf.folderPath] ?? []).length,
      isBuiltIn: false,
    });
  }

  // Also include any ad-hoc folder paths present on uploaded documents
  const extraPaths = Array.from(docCountByFolder.keys())
    .filter((fp) => !seenPaths.has(fp))
    .sort((a, b) => a.localeCompare(b, 'vi'));

  for (const fp of extraPaths) {
    seenPaths.add(fp);
    unified.push({
      id: `doc-folder-${fp}`,
      group: 'custom',
      subGroup: 'Thư mục tải lên từ máy',
      folderPath: fp,
      title: fp,
      description: 'Thư mục tài liệu đề thi được tải lên trực tiếp từ máy tính.',
      docCount: docCountByFolder.get(fp) ?? 0,
      linkedExamCount: (examLinks[fp] ?? []).length,
      isBuiltIn: false,
    });
  }

  return unified;
}

export function filterUnifiedLibraryFolders(
  folders: UnifiedLibraryFolder[],
  options: {
    group: 'ALL' | ExamLibraryGroupId;
    query?: string;
    subGroup?: string;
  },
): UnifiedLibraryFolder[] {
  const normQ = normalizeLibraryText(options.query ?? '');
  const tokens = normQ ? normQ.split(/\s+/).filter(Boolean) : [];
  return folders.filter((f) => {
    if (options.group !== 'ALL' && f.group !== options.group) return false;
    if (options.subGroup && options.subGroup !== 'ALL' && f.subGroup !== options.subGroup) {
      return false;
    }
    if (tokens.length > 0) {
      const hay = normalizeLibraryText(`${f.title} ${f.subGroup} ${f.folderPath} ${f.description}`);
      if (!tokens.every((t) => hay.includes(t))) return false;
    }
    return true;
  });
}

export function filterDocuments(
  docs: LibraryDocument[],
  options: {
    query: string;
    folderPath: string;
    category: 'all' | DocumentCategory;
    examYear?: string;
    folderPaths?: Set<string>;
  },
): LibraryDocument[] {
  const normQ = normalizeLibraryText(options.query);
  const tokens = normQ ? normQ.split(/\s+/).filter(Boolean) : [];
  return docs.filter((doc) => {
    if (options.folderPath !== 'ALL' && doc.folderPath !== options.folderPath) {
      return false;
    }
    if (options.folderPath === 'ALL' && options.folderPaths && !options.folderPaths.has(doc.folderPath)) {
      return false;
    }
    if (options.category !== 'all' && doc.category !== options.category) {
      return false;
    }
    if (options.examYear && options.examYear !== 'ALL') {
      if (options.examYear === 'UNSPECIFIED') {
        if (doc.examYear && doc.examYear.trim() !== '') return false;
      } else if ((doc.examYear ?? '').trim() !== options.examYear) {
        return false;
      }
    }
    if (tokens.length > 0) {
      const hay = normalizeLibraryText(
        `${doc.fileName} ${doc.folderPath} ${doc.extension} ${doc.examYear ?? ''}`,
      );
      if (!tokens.every((t) => hay.includes(t))) return false;
    }
    return true;
  });
}

export function extractAvailableExamYears(
  docs: LibraryDocument[],
  links: FolderExamLink[] = [],
  presetYears: string[] = [],
): string[] {
  const yearSet = new Set<string>(presetYears);
  for (const doc of docs) {
    if (doc.examYear && doc.examYear.trim()) {
      yearSet.add(doc.examYear.trim());
    }
  }
  for (const link of links) {
    if (link.examYear && link.examYear.trim()) {
      yearSet.add(link.examYear.trim());
    }
  }
  return Array.from(yearSet).sort((a, b) => {
    const aIsOlder = a.toLowerCase().includes('trước');
    const bIsOlder = b.toLowerCase().includes('trước');
    if (aIsOlder && !bIsOlder) return 1;
    if (!aIsOlder && bIsOlder) return -1;
    return b.localeCompare(a, 'vi');
  });
}

export {
  calculateTrueFalsePoints,
  getQuestionMaxPoints,
  getQuestionType,
  gradeExamSubmission,
  isShortAnswerMatch,
  normalizeShortAnswer,
  parseExamQuestionsFromText,
  recalculateAttemptAfterManualGrade,
  sanitizeImageUrl,
} from './examGrading';
