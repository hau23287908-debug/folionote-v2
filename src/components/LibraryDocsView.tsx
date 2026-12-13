import { useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  BookOpenCheck,
  Calendar,
  Download,
  Eye,
  File,
  FileText,
  Folder,
  FolderPlus,
  FolderUp,
  Link2,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  EXAM_LIBRARY_FOLDERS,
  EXAM_LIBRARY_GROUPS,
  EXAM_YEAR_OPTIONS,
} from '../data/examLibraryCatalog';
import type {
  CustomLibraryFolder,
  DocumentCategory,
  Exam,
  ExamLibraryGroupId,
  FolderExamLink,
  LibraryDocument,
} from '../types/app';
import {
  buildUnifiedLibraryFolders,
  extractAvailableExamYears,
  filterDocuments,
  filterUnifiedLibraryFolders,
  formatFileSize,
  type UnifiedLibraryFolder,
} from '../utils/examAndLibraryLogic';

import { authHeaders, downloadProtectedFile, fetchProtectedBlobUrl } from '../utils/authFetch';

interface LibraryDocsViewProps {
  documents: LibraryDocument[];
  customFolders: CustomLibraryFolder[];
  exams: Exam[];
  folderExamLinks: Record<string, FolderExamLink[]>;
  adminToken: string | null;
  onDocumentsAdded: (added: LibraryDocument[]) => void;
  onDocumentUpdated: (updated: LibraryDocument) => void;
  onDocumentDeleted: (docId: string) => void;
  onCustomFolderCreated: (folder: CustomLibraryFolder) => void;
  onFolderDeleted: (folderPath: string) => void;
  onFolderExamLinksUpdated: (folderPath: string, links: FolderExamLink[]) => void;
  onLaunchExam: (examId: string) => void;
}

interface UploadFileEntry {
  file: File;
  relativePath: string;
}

interface FileSystemEntryLike {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  fullPath: string;
  file?: (callback: (file: File) => void) => void;
  createReader?: () => {
    readEntries: (callback: (entries: FileSystemEntryLike[]) => void) => void;
  };
}

async function readAllDirectoryEntries(entry: FileSystemEntryLike): Promise<UploadFileEntry[]> {
  if (entry.isFile && entry.file) {
    const f = await new Promise<File>((resolve) => entry.file!(resolve));
    const rel = entry.fullPath.replace(/^\/+/, '') || f.name;
    return [{ file: f, relativePath: rel }];
  }

  if (entry.isDirectory && entry.createReader) {
    const reader = entry.createReader();
    const collected: UploadFileEntry[] = [];
    const readBatch = (): Promise<FileSystemEntryLike[]> =>
      new Promise((resolve) => reader.readEntries(resolve));

    let batch = await readBatch();
    while (batch.length > 0) {
      for (const child of batch) {
        const nested = await readAllDirectoryEntries(child);
        collected.push(...nested);
      }
      batch = await readBatch();
    }
    return collected;
  }

  return [];
}

function formatDateVi(iso: string): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function LibraryDocsView({
  documents,
  customFolders,
  exams,
  folderExamLinks,
  adminToken,
  onDocumentsAdded,
  onDocumentUpdated,
  onDocumentDeleted,
  onCustomFolderCreated,
  onFolderDeleted,
  onFolderExamLinksUpdated,
  onLaunchExam,
}: LibraryDocsViewProps) {
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeGroup, setActiveGroup] = useState<ExamLibraryGroupId>('grades');
  const [selectedSubGroup, setSelectedSubGroup] = useState<string>('ALL');
  const [selectedFolder, setSelectedFolder] = useState<string>('ALL');
  const [folderQuery, setFolderQuery] = useState('');
  const [searchAllGroups, setSearchAllGroups] = useState(true);

  const [categoryFilter, setCategoryFilter] = useState<'all' | DocumentCategory>('all');
  const [yearFilter, setYearFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [uploadYear, setUploadYear] = useState<string>('2026');
  const [customUploadYear, setCustomUploadYear] = useState<string>('');
  const [customFolderInput, setCustomFolderInput] = useState('');

  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderGroup, setNewFolderGroup] = useState<ExamLibraryGroupId>('custom');
  const [newFolderDesc, setNewFolderDesc] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  const [selectedOnlineExamId, setSelectedOnlineExamId] = useState<string>('');
  const [isLinkingExam, setIsLinkingExam] = useState(false);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [previewDoc, setPreviewDoc] = useState<LibraryDocument | null>(null);
  const [previewTextContent, setPreviewTextContent] = useState('');
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  useEffect(() => {
    const el = folderInputRef.current;
    if (!el) return;
    el.setAttribute('webkitdirectory', '');
    el.setAttribute('directory', '');
  }, []);

  useEffect(() => {
    if (!previewDoc) {
      setPreviewTextContent('');
      setPreviewBlobUrl(null);
      return;
    }

    let cancelled = false;
    let activeObjectUrl: string | null = null;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewDoc(null);
    };
    window.addEventListener('keydown', onKeyDown);

    const isPlainText = ['.txt', '.md', '.csv'].includes(previewDoc.extension);
    if (isPlainText) {
      setPreviewBlobUrl(null);
      setIsLoadingPreview(true);
      fetch(`/api/library/files/${encodeURIComponent(previewDoc.id)}`, {
        headers: authHeaders(adminToken),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error('Không thể đọc nội dung tệp văn bản này.');
          return res.text();
        })
        .then((text) => {
          if (!cancelled) setPreviewTextContent(text);
        })
        .catch(() => {
          if (!cancelled) setPreviewTextContent('Không thể đọc nội dung tệp văn bản này.');
        })
        .finally(() => {
          if (!cancelled) setIsLoadingPreview(false);
        });
    } else if (previewDoc.extension === '.pdf') {
      setPreviewTextContent('');
      setPreviewBlobUrl(null);
      setIsLoadingPreview(true);
      fetchProtectedBlobUrl(
        `/api/library/files/${encodeURIComponent(previewDoc.id)}`,
        adminToken,
      )
        .then((url) => {
          if (cancelled) {
            URL.revokeObjectURL(url);
            return;
          }
          activeObjectUrl = url;
          setPreviewBlobUrl(url);
        })
        .catch(() => {
          if (!cancelled) {
            setErrorMessage('Không thể tải xem trước tệp PDF này.');
          }
        })
        .finally(() => {
          if (!cancelled) setIsLoadingPreview(false);
        });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKeyDown);
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
      }
    };
  }, [previewDoc, adminToken]);

  const unifiedFolders = useMemo(
    () => buildUnifiedLibraryFolders(documents, customFolders, folderExamLinks, EXAM_LIBRARY_FOLDERS),
    [documents, customFolders, folderExamLinks],
  );

  const folderByPath = useMemo(() => {
    const map = new Map<string, UnifiedLibraryFolder>();
    for (const f of unifiedFolders) {
      map.set(f.folderPath, f);
    }
    return map;
  }, [unifiedFolders]);

  const groupStats = useMemo(() => {
    const stats = new Map<ExamLibraryGroupId, { folders: number; items: number }>();
    for (const g of EXAM_LIBRARY_GROUPS) {
      stats.set(g.id, { folders: 0, items: 0 });
    }
    for (const f of unifiedFolders) {
      const s = stats.get(f.group);
      if (s) {
        s.folders += 1;
        s.items += f.docCount + f.linkedExamCount;
      }
    }
    return stats;
  }, [unifiedFolders]);

  const subGroupsInActiveGroup = useMemo(() => {
    const list: string[] = [];
    const seen = new Set<string>();
    for (const f of unifiedFolders) {
      if (f.group === activeGroup && !seen.has(f.subGroup)) {
        seen.add(f.subGroup);
        list.push(f.subGroup);
      }
    }
    return list;
  }, [unifiedFolders, activeGroup]);

  const isGlobalFolderSearch = folderQuery.trim().length > 0 && searchAllGroups;

  const visibleSidebarFolders = useMemo(
    () =>
      filterUnifiedLibraryFolders(unifiedFolders, {
        group: isGlobalFolderSearch ? 'ALL' : activeGroup,
        query: folderQuery,
        subGroup: isGlobalFolderSearch ? 'ALL' : selectedSubGroup,
      }),
    [unifiedFolders, isGlobalFolderSearch, activeGroup, folderQuery, selectedSubGroup],
  );

  const groupedSidebarSections = useMemo(() => {
    const map = new Map<string, UnifiedLibraryFolder[]>();
    for (const folder of visibleSidebarFolders) {
      const key = isGlobalFolderSearch
        ? `${EXAM_LIBRARY_GROUPS.find((g) => g.id === folder.group)?.shortLabel ?? folder.group} · ${folder.subGroup}`
        : folder.subGroup;
      const arr = map.get(key) ?? [];
      arr.push(folder);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [visibleSidebarFolders, isGlobalFolderSearch]);

  const activeFolderObj = useMemo(
    () => (selectedFolder !== 'ALL' ? folderByPath.get(selectedFolder) ?? null : null),
    [selectedFolder, folderByPath],
  );

  const activeGroupFolderPaths = useMemo(() => {
    const set = new Set<string>();
    for (const f of unifiedFolders) {
      if (f.group === activeGroup) {
        if (selectedSubGroup === 'ALL' || f.subGroup === selectedSubGroup) {
          set.add(f.folderPath);
        }
      }
    }
    return set;
  }, [unifiedFolders, activeGroup, selectedSubGroup]);

  const examById = useMemo(() => {
    const map = new Map<string, Exam>();
    for (const ex of exams) {
      map.set(ex.id, ex);
    }
    return map;
  }, [exams]);

  useEffect(() => {
    if (!selectedOnlineExamId && exams.length > 0) {
      setSelectedOnlineExamId(exams[0].id);
    }
  }, [exams, selectedOnlineExamId]);

  const docsInScope = useMemo(
    () =>
      filterDocuments(documents, {
        query: '',
        folderPath: selectedFolder,
        category: 'all',
        folderPaths: selectedFolder === 'ALL' ? activeGroupFolderPaths : undefined,
      }),
    [documents, selectedFolder, activeGroupFolderPaths],
  );

  const activeFolderLinks = useMemo(() => {
    if (selectedFolder === 'ALL') return [];
    return folderExamLinks[selectedFolder] ?? [];
  }, [selectedFolder, folderExamLinks]);

  const filteredFolderLinks = useMemo(() => {
    if (yearFilter === 'ALL') return activeFolderLinks;
    if (yearFilter === 'UNSPECIFIED') {
      return activeFolderLinks.filter((l) => !l.examYear || l.examYear.trim() === '');
    }
    return activeFolderLinks.filter((l) => (l.examYear ?? '').trim() === yearFilter);
  }, [activeFolderLinks, yearFilter]);

  const availableYears = useMemo(
    () => extractAvailableExamYears(docsInScope, activeFolderLinks, EXAM_YEAR_OPTIONS),
    [docsInScope, activeFolderLinks],
  );

  const filteredDocs = useMemo(
    () =>
      filterDocuments(documents, {
        query: searchQuery,
        folderPath: selectedFolder,
        category: categoryFilter,
        examYear: yearFilter,
        folderPaths: selectedFolder === 'ALL' ? activeGroupFolderPaths : undefined,
      }),
    [documents, searchQuery, selectedFolder, categoryFilter, yearFilter, activeGroupFolderPaths],
  );

  const effectiveUploadYear =
    uploadYear === 'CUSTOM' ? customUploadYear.trim() : uploadYear.trim();

  const handleSelectGroup = (groupId: ExamLibraryGroupId) => {
    setActiveGroup(groupId);
    setSelectedSubGroup('ALL');
    setSelectedFolder('ALL');
    setYearFilter('ALL');
    setStatusMessage('');
    setErrorMessage('');
  };

  const handleSelectFolderItem = (folder: UnifiedLibraryFolder) => {
    if (folder.group !== activeGroup) {
      setActiveGroup(folder.group);
    }
    setSelectedFolder(folder.folderPath);
    setYearFilter('ALL');
    setStatusMessage('');
    setErrorMessage('');
  };

  const uploadEntries = async (entries: UploadFileEntry[], preserveRelativeFolders: boolean) => {
    if (entries.length === 0) return;

    setErrorMessage('');
    setStatusMessage('');
    setIsUploading(true);

    try {
      const formData = new FormData();
      const explicitFolder =
        selectedFolder !== 'ALL'
          ? selectedFolder
          : !preserveRelativeFolders && customFolderInput.trim()
            ? customFolderInput.trim()
            : '';

      if (explicitFolder) {
        formData.append('customFolder', explicitFolder);
      }
      if (effectiveUploadYear) {
        formData.append('examYear', effectiveUploadYear);
      }

      for (const item of entries) {
        formData.append('files', item.file);
        formData.append('relativePaths', item.relativePath);
      }

      const res = await fetch('/api/library/upload', {
        method: 'POST',
        headers: authHeaders(adminToken),
        body: formData,
      });
      const data = (await res.json()) as {
        added?: LibraryDocument[];
        skipped?: string[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'Không thể tải thư mục đề thi lên máy chủ.');
      }

      const added = data.added ?? [];
      const skipped = data.skipped ?? [];

      if (added.length > 0) {
        onDocumentsAdded(added);
        setSelectedFolder(added[0].folderPath);
        const targetFolder = folderByPath.get(added[0].folderPath);
        if (targetFolder) {
          setActiveGroup(targetFolder.group);
        } else {
          setActiveGroup('custom');
        }
      }

      const parts: string[] = [];
      if (added.length > 0) {
        parts.push(
          `Đã lưu ${added.length} đề thi vào mục "${added[0].folderPath}"${effectiveUploadYear ? ` (Năm ${effectiveUploadYear})` : ''}.`,
        );
      }
      if (skipped.length > 0) {
        parts.push(
          `Bỏ qua ${skipped.length} tệp không thuộc định dạng PDF/Document (${skipped.slice(0, 3).join(', ')}${skipped.length > 3 ? '...' : ''}).`,
        );
      }
      if (parts.length === 0) {
        setErrorMessage('Không có tệp PDF hoặc Document hợp lệ nào trong lựa chọn vừa rồi.');
      } else {
        setStatusMessage(parts.join(' '));
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi tải tệp lên thư viện đề thi.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFolderSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const entries: UploadFileEntry[] = Array.from(fileList).map((file) => ({
      file,
      relativePath:
        (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name,
    }));
    void uploadEntries(entries, true);
  };

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const entries: UploadFileEntry[] = Array.from(fileList).map((file) => ({
      file,
      relativePath: file.name,
    }));
    void uploadEntries(entries, false);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const items = e.dataTransfer?.items;
    if (items && items.length > 0) {
      const collected: UploadFileEntry[] = [];
      let hasDirectories = false;
      for (const item of Array.from(items)) {
        const getEntry = (
          item as DataTransferItem & { webkitGetAsEntry?: () => FileSystemEntryLike | null }
        ).webkitGetAsEntry;
        const entry = typeof getEntry === 'function' ? getEntry.call(item) : null;
        if (entry) {
          if (entry.isDirectory) hasDirectories = true;
          const nested = await readAllDirectoryEntries(entry);
          collected.push(...nested);
        }
      }
      if (collected.length > 0) {
        await uploadEntries(collected, hasDirectories);
        return;
      }
    }

    if (e.dataTransfer?.files?.length) {
      handleFilesSelected(e.dataTransfer.files);
    }
  };

  const handleCreateFolderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) {
      setErrorMessage('Vui lòng nhập tên thư mục đề thi mới.');
      return;
    }

    setErrorMessage('');
    setStatusMessage('');
    setIsCreatingFolder(true);
    try {
      const res = await fetch('/api/library/folders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify({
          folderPath: trimmed,
          group: newFolderGroup,
          subGroup:
            newFolderGroup === 'custom'
              ? 'Thư mục tự tạo'
              : EXAM_LIBRARY_GROUPS.find((g) => g.id === newFolderGroup)?.shortLabel,
          description: newFolderDesc.trim(),
        }),
      });
      const data = (await res.json()) as { folder?: CustomLibraryFolder; error?: string };
      if (!res.ok || !data.folder) {
        throw new Error(data.error || 'Không thể tạo thư mục mới.');
      }
      onCustomFolderCreated(data.folder);
      setActiveGroup(data.folder.group ?? 'custom');
      setSelectedSubGroup('ALL');
      setSelectedFolder(data.folder.folderPath);
      setNewFolderName('');
      setNewFolderDesc('');
      setIsCreateFolderOpen(false);
      setStatusMessage(`Đã tạo thư mục "${data.folder.folderPath}". Bạn có thể gán đề thi các năm vào mục này ngay.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi tạo thư mục.');
    } finally {
      setIsCreatingFolder(false);
    }
  };

  const handleUpdateDocYear = async (docId: string, nextYear: string) => {
    setErrorMessage('');
    try {
      const res = await fetch(`/api/library/files/${encodeURIComponent(docId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify({ examYear: nextYear }),
      });
      const data = (await res.json()) as { document?: LibraryDocument; error?: string };
      if (!res.ok || !data.document) {
        throw new Error(data.error || 'Không thể cập nhật năm đề thi.');
      }
      onDocumentUpdated(data.document);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi cập nhật năm đề thi.');
    }
  };

  const handleDeleteSingleDoc = async (docId: string) => {
    setErrorMessage('');
    try {
      const res = await fetch(`/api/library/files/${encodeURIComponent(docId)}`, {
        method: 'DELETE',
        headers: authHeaders(adminToken),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || 'Không thể xóa tệp đề thi.');
      }
      onDocumentDeleted(docId);
      if (previewDoc?.id === docId) setPreviewDoc(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi xóa tệp đề thi.');
    }
  };

  const handleDeleteFolder = async (folderPath: string) => {
    setErrorMessage('');
    try {
      const res = await fetch(
        `/api/library/folders?folderPath=${encodeURIComponent(folderPath)}`,
        {
          method: 'DELETE',
          headers: authHeaders(adminToken),
        },
      );
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || 'Không thể xóa thư mục.');
      }
      onFolderDeleted(folderPath);
      if (selectedFolder === folderPath) {
        setSelectedFolder('ALL');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi xóa thư mục.');
    }
  };

  const handleLinkOnlineExam = async () => {
    if (selectedFolder === 'ALL' || !selectedOnlineExamId) return;
    setErrorMessage('');
    setIsLinkingExam(true);
    try {
      const res = await fetch('/api/library/folder-exams', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify({
          folderPath: selectedFolder,
          examId: selectedOnlineExamId,
          examYear: effectiveUploadYear,
        }),
      });
      const data = (await res.json()) as { links?: FolderExamLink[]; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Không thể gán Đề thi online vào thư mục.');
      }
      onFolderExamLinksUpdated(selectedFolder, data.links ?? []);
      setStatusMessage(
        `Đã gán Đề thi online vào mục "${selectedFolder}"${effectiveUploadYear ? ` (Năm ${effectiveUploadYear})` : ''}.`,
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi gán Đề thi online.');
    } finally {
      setIsLinkingExam(false);
    }
  };

  const handleUnlinkOnlineExam = async (examId: string, examYear?: string) => {
    if (selectedFolder === 'ALL') return;
    setErrorMessage('');
    try {
      const res = await fetch(
        `/api/library/folder-exams?folderPath=${encodeURIComponent(selectedFolder)}&examId=${encodeURIComponent(examId)}&examYear=${encodeURIComponent(examYear ?? '')}`,
        {
          method: 'DELETE',
          headers: authHeaders(adminToken),
        },
      );
      const data = (await res.json()) as { links?: FolderExamLink[]; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Không thể gỡ Đề thi online.');
      }
      onFolderExamLinksUpdated(selectedFolder, data.links ?? []);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi gỡ Đề thi online.');
    }
  };

  const handleDownloadLibraryDoc = async (doc: LibraryDocument) => {
    setErrorMessage('');
    try {
      await downloadProtectedFile(
        `/api/library/files/${encodeURIComponent(doc.id)}?download=1`,
        doc.fileName,
        adminToken,
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể tải tệp về máy.');
    }
  };

  const activeGroupMeta = EXAM_LIBRARY_GROUPS.find((g) => g.id === activeGroup)!;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Kho lưu trữ đề thi chia riêng từng mục & từng năm ({unifiedFolders.length} thư mục)
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Thư viện đề thi
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-4xl">
            Chia riêng từng mục cho Lớp 1–12 (Quá trình, Giữa kỳ, Cuối kỳ), Chuyển cấp (5→6, 9→10, 12→Đại học), Chuyên C2, Chuyên C3 & Kỳ thi ngoài (Trại hè Hùng Vương, Duyên hải & Đồng bằng Bắc Bộ, Olympic 30/4, Olympic Chuyên & Không chuyên), Đại học, Thạc sĩ & Thi lên Tiến sĩ để bạn gán đề các năm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={folderInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              handleFolderSelected(e.target.files);
              e.target.value = '';
            }}
          />
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.txt,.md,.rtf,.odt,.ppt,.pptx,.xls,.xlsx,.csv"
            className="hidden"
            onChange={(e) => {
              handleFilesSelected(e.target.files);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            disabled={isUploading}
            onClick={() => folderInputRef.current?.click()}
            className="px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <FolderUp className="w-4 h-4" aria-hidden="true" />
            {isUploading ? 'Đang tải lên...' : 'Tải thư mục lên'}
          </button>

          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            Chọn tệp đề thi
          </button>

          <button
            type="button"
            onClick={() => setIsCreateFolderOpen((prev) => !prev)}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" aria-hidden="true" />
            Tạo thư mục
          </button>
        </div>
      </div>

      {/* Inline Create Folder Form */}
      {isCreateFolderOpen && (
        <form
          onSubmit={(e) => void handleCreateFolderSubmit(e)}
          className="bg-white border border-blue-200 rounded-2xl p-5 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Tạo thư mục đề thi mới để gán đề theo năm
            </h2>
            <button
              type="button"
              onClick={() => setIsCreateFolderOpen(false)}
              aria-label="Đóng biểu mẫu tạo thư mục"
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5">
              <label htmlFor="new-folder-name" className="block text-xs font-medium text-slate-700 mb-1">
                Tên thư mục đề thi
              </label>
              <input
                id="new-folder-name"
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Vd: Duyên hải & ĐBBB / Toán 2024 hoặc Đề thi thử Sở HN"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="new-folder-group" className="block text-xs font-medium text-slate-700 mb-1">
                Thuộc phân khu
              </label>
              <select
                id="new-folder-group"
                value={newFolderGroup}
                onChange={(e) => setNewFolderGroup(e.target.value as ExamLibraryGroupId)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-blue-600"
              >
                {EXAM_LIBRARY_GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <label htmlFor="new-folder-desc" className="block text-xs font-medium text-slate-700 mb-1">
                Ghi chú (không bắt buộc)
              </label>
              <input
                id="new-folder-desc"
                type="text"
                value={newFolderDesc}
                onChange={(e) => setNewFolderDesc(e.target.value)}
                placeholder="Ghi chú phạm vi đề, năm thi..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreateFolderOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isCreatingFolder}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              {isCreatingFolder ? 'Đang tạo...' : 'Lưu thư mục mới'}
            </button>
          </div>
        </form>
      )}

      {/* 6 Partition Tabs */}
      <div
        role="tablist"
        aria-label="Phân khu Thư viện đề thi"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
      >
        {EXAM_LIBRARY_GROUPS.map((group) => {
          const isSelected = activeGroup === group.id;
          const stats = groupStats.get(group.id) ?? { folders: 0, items: 0 };
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectGroup(group.id)}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                isSelected
                  ? 'bg-white border-blue-600 ring-2 ring-blue-600/15'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-display text-sm font-semibold text-slate-900 leading-snug">
                  {group.label}
                </span>
                <span className="text-xs font-mono font-medium text-slate-500 tabular-nums shrink-0">
                  {stats.folders} mục
                </span>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {group.description}
              </p>
              {stats.items > 0 && (
                <p className="text-[11px] font-medium text-blue-700 tabular-nums">
                  {stats.items} đề đã gán
                </p>
              )}
            </button>
          );
        })}
      </div>

      {statusMessage && (
        <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
          {errorMessage}
        </p>
      )}

      {/* Main 2-column workspace: Folder Tree Sidebar + Active Folder / Exam List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Structured Folder Directory */}
        <aside
          aria-label="Danh sách thư mục đề thi"
          className="lg:col-span-5 xl:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
              {isGlobalFolderSearch ? 'Kết quả tìm toàn thư viện' : activeGroupMeta.shortLabel}
            </h2>
            <span className="text-xs text-slate-400 tabular-nums shrink-0">
              {visibleSidebarFolders.length} mục
            </span>
          </div>

          {/* Search inside folders */}
          <div className="flex flex-col gap-2">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="folder-search-input" className="sr-only">
                Tìm thư mục theo lớp, môn, kỳ thi
              </label>
              <input
                id="folder-search-input"
                type="text"
                value={folderQuery}
                onChange={(e) => setFolderQuery(e.target.value)}
                placeholder="Tìm thư mục: Lớp 1, 9 lên 10, Duyên hải, 30/4..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600"
              />
            </div>

            <label className="flex items-center gap-2 text-[11px] text-slate-500 px-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={searchAllGroups}
                onChange={(e) => setSearchAllGroups(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              Khi gõ tìm kiếm, tìm trên cả 6 phân khu
            </label>
          </div>

          {/* Sub-group Filter Dropdown when active group has multiple sub-groups */}
          {!isGlobalFolderSearch && subGroupsInActiveGroup.length > 1 && (
            <div>
              <label htmlFor="subgroup-filter-select" className="sr-only">
                Lọc nhóm mục con
              </label>
              <select
                id="subgroup-filter-select"
                value={selectedSubGroup}
                onChange={(e) => {
                  setSelectedSubGroup(e.target.value);
                  setSelectedFolder('ALL');
                }}
                className="w-full px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-600"
              >
                <option value="ALL">
                  Tất cả nhóm mục ({unifiedFolders.filter((f) => f.group === activeGroup).length} mục)
                </option>
                {subGroupsInActiveGroup.map((sg) => (
                  <option key={sg} value={sg}>
                    {sg}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* All items in active group button */}
          <button
            type="button"
            onClick={() => {
              setSelectedFolder('ALL');
              setYearFilter('ALL');
            }}
            className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
              selectedFolder === 'ALL'
                ? 'bg-slate-900 text-white font-medium'
                : 'text-slate-700 bg-slate-50 hover:bg-slate-100'
            }`}
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Folder className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Tất cả đề trong phân khu này
            </span>
            <span className="text-[11px] opacity-80 tabular-nums shrink-0">
              {docsInScope.length}
            </span>
          </button>

          {/* Grouped Folder List */}
          <div className="max-h-[600px] overflow-y-auto pr-1 flex flex-col gap-3">
            {groupedSidebarSections.length === 0 ? (
              <p className="text-xs text-slate-500 px-2 py-6 text-center">
                Không có thư mục nào khớp với từ khóa "{folderQuery}".
              </p>
            ) : (
              groupedSidebarSections.map(([sectionTitle, sectionFolders]) => (
                <div key={sectionTitle} className="flex flex-col gap-1">
                  <p className="text-[11px] font-semibold text-slate-500 px-2 pt-1">
                    {sectionTitle}
                  </p>
                  {sectionFolders.map((item) => {
                    const isSelected = selectedFolder === item.folderPath;
                    const totalItems = item.docCount + item.linkedExamCount;
                    return (
                      <div
                        key={item.id}
                        className={`group rounded-xl flex items-center justify-between gap-1 pr-1 transition-colors ${
                          isSelected
                            ? 'bg-blue-50 text-blue-900 border border-blue-200'
                            : 'hover:bg-slate-50 text-slate-700 border border-transparent'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectFolderItem(item)}
                          className="flex-1 min-w-0 px-2.5 py-2 text-left text-xs font-medium flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <Folder
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected ? 'text-blue-600' : 'text-slate-400'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate" title={item.title}>
                              {item.title}
                            </span>
                          </span>
                          <span
                            className={`text-[11px] tabular-nums shrink-0 ${
                              totalItems > 0 ? 'text-blue-700 font-semibold' : 'text-slate-400'
                            }`}
                          >
                            {totalItems}
                          </span>
                        </button>

                        {(!item.isBuiltIn || item.docCount > 0 || item.linkedExamCount > 0) && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteFolder(item.folderPath)}
                            aria-label={
                              item.isBuiltIn
                                ? `Xóa toàn bộ tệp trong mục ${item.title}`
                                : `Xóa thư mục ${item.title}`
                            }
                            title={
                              item.isBuiltIn
                                ? 'Xóa toàn bộ đề đã tải trong mục này'
                                : 'Xóa thư mục này'
                            }
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Right Workspace: Active Folder Details + Upload by Year + Exam List */}
        <section className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
          {/* Active Folder Banner & Year Filter */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-blue-700">
                  {activeFolderObj
                    ? `${EXAM_LIBRARY_GROUPS.find((g) => g.id === activeFolderObj.group)?.shortLabel ?? ''} · ${activeFolderObj.subGroup}`
                    : `${activeGroupMeta.label}${selectedSubGroup !== 'ALL' ? ` · ${selectedSubGroup}` : ''}`}
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                  {activeFolderObj
                    ? activeFolderObj.title
                    : selectedSubGroup !== 'ALL'
                      ? selectedSubGroup
                      : `Tất cả đề thi — ${activeGroupMeta.shortLabel}`}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  {activeFolderObj
                    ? activeFolderObj.description
                    : 'Chọn một thư mục cụ thể ở cột bên trái để gán đề thi theo từng năm riêng, hoặc xem toàn bộ đề đã lưu trong phân khu.'}
                </p>
                {activeFolderObj && (
                  <p className="text-[11px] font-mono text-slate-400 mt-1">
                    Đường dẫn mục: {activeFolderObj.folderPath}
                  </p>
                )}
              </div>

              <div className="text-right shrink-0">
                <span className="inline-block px-3 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 tabular-nums">
                  {filteredDocs.length} tệp{activeFolderObj ? ` · ${filteredFolderLinks.length} đề online` : ''}
                </span>
              </div>
            </div>

            {/* Year Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                Năm đề thi:
              </span>
              <button
                type="button"
                onClick={() => setYearFilter('ALL')}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  yearFilter === 'ALL'
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                }`}
              >
                Tất cả các năm
              </button>
              {availableYears.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setYearFilter(yr)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer tabular-nums ${
                    yearFilter === yr
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {yr}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setYearFilter('UNSPECIFIED')}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  yearFilter === 'UNSPECIFIED'
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                Chưa gắn năm
              </button>
            </div>
          </div>

          {/* Drag & Drop + Assign Exam by Year Card */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              void handleDrop(e);
            }}
            className={`rounded-2xl border-2 border-dashed p-5 transition-colors flex flex-col gap-4 ${
              isDragging ? 'border-blue-600 bg-blue-50/70' : 'border-slate-300 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <FolderUp className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {activeFolderObj
                      ? `Gán đề thi các năm vào mục "${activeFolderObj.title}"`
                      : 'Kéo thả thư mục hoặc tệp đề thi (PDF, Word, TXT) vào đây'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Chọn năm bên cạnh rồi tải tệp đề lên, hoặc tải nguyên thư mục chứa đề nhiều năm từ máy tính.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  {activeFolderObj ? 'Tải đề vào mục này' : 'Chọn tệp tải lên'}
                </button>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => folderInputRef.current?.click()}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FolderUp className="w-3.5 h-3.5" aria-hidden="true" />
                  Tải cả thư mục năm
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2">
                <label htmlFor="upload-year-select" className="text-xs font-medium text-slate-600 whitespace-nowrap">
                  Năm đề thi khi tải/gán:
                </label>
                <select
                  id="upload-year-select"
                  value={uploadYear}
                  onChange={(e) => setUploadYear(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600 tabular-nums"
                >
                  {EXAM_YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      Năm {yr}
                    </option>
                  ))}
                  <option value="CUSTOM">Nhập năm khác...</option>
                  <option value="">Không gắn năm</option>
                </select>
                {uploadYear === 'CUSTOM' && (
                  <input
                    type="text"
                    value={customUploadYear}
                    onChange={(e) => setCustomUploadYear(e.target.value)}
                    placeholder="Vd: 2024-2025"
                    className="w-28 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                  />
                )}
              </div>

              {!activeFolderObj && (
                <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                  <label htmlFor="custom-folder-input" className="text-xs text-slate-500 whitespace-nowrap">
                    Thư mục lưu tệp lẻ:
                  </label>
                  <input
                    id="custom-folder-input"
                    type="text"
                    value={customFolderInput}
                    onChange={(e) => setCustomFolderInput(e.target.value)}
                    placeholder="Mặc định: Thư mục chung"
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600"
                  />
                </div>
              )}
            </div>

            {/* Assign Đề thi online to active folder */}
            {activeFolderObj && (
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <label htmlFor="link-online-exam-select" className="text-xs font-medium text-slate-600 inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Link2 className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                  Gán Đề thi online vào mục này:
                </label>
                <select
                  id="link-online-exam-select"
                  value={selectedOnlineExamId}
                  onChange={(e) => setSelectedOnlineExamId(e.target.value)}
                  disabled={exams.length === 0}
                  className="flex-1 min-w-[200px] px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-blue-600"
                >
                  {exams.length === 0 ? (
                    <option value="">Chưa có Đề thi online nào trên hệ thống</option>
                  ) : (
                    exams.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.title} ({ex.subject} · {ex.questions.length} câu)
                      </option>
                    ))
                  )}
                </select>
                <button
                  type="button"
                  disabled={!selectedOnlineExamId || isLinkingExam}
                  onClick={() => void handleLinkOnlineExam()}
                  className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 disabled:opacity-50 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  {isLinkingExam ? 'Đang gán...' : 'Gán Đề thi online'}
                </button>
              </div>
            )}
          </div>

          {/* Assigned Đề thi online in Active Folder */}
          {activeFolderObj && filteredFolderLinks.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
                  <BookOpenCheck className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  Đề thi online đã gán vào mục này ({filteredFolderLinks.length})
                </h3>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredFolderLinks.map((link) => {
                  const exam = examById.get(link.examId);
                  if (!exam) return null;
                  return (
                    <div
                      key={`${link.examId}-${link.examYear ?? 'none'}`}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-slate-900 truncate">{exam.title}</p>
                          {link.examYear && (
                            <span className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-blue-50 text-blue-700 border border-blue-200 rounded">
                              Năm {link.examYear}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {exam.subject} · {exam.questions.length} câu · {exam.durationMinutes} phút
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onLaunchExam(exam.id)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          Làm đề online
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleUnlinkOnlineExam(exam.id, link.examYear)}
                          aria-label={`Gỡ đề ${exam.title}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Category tabs & search */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Tất cả định dạng' },
                  { id: 'pdf', label: 'PDF' },
                  { id: 'doc', label: 'Word / Document' },
                  { id: 'other', label: 'Bảng tính / Slide' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    categoryFilter === cat.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="library-search-input" className="sr-only">
                Tìm kiếm đề thi theo tên tệp, năm hoặc thư mục
              </label>
              <input
                id="library-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên tệp đề thi, năm 2024, .pdf..."
                className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {filteredDocs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center gap-3">
              <File className="w-6 h-6 text-slate-400" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-900">
                {activeFolderObj
                  ? `Mục "${activeFolderObj.title}" chưa có tệp đề thi nào${yearFilter !== 'ALL' ? ` cho năm ${yearFilter === 'UNSPECIFIED' ? 'chưa gắn năm' : yearFilter}` : ''}.`
                  : 'Chưa có tệp đề thi nào trong phân khu và bộ lọc đang chọn.'}
              </p>
              <p className="text-xs text-slate-500 max-w-md">
                Hãy chọn năm ở khung phía trên rồi bấm "Tải đề vào mục này" hoặc "Tải cả thư mục năm" để gán đề thi các năm vào đúng thư mục.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
              {filteredDocs.map((doc) => {
                const extLabel = doc.extension.replace('.', '').toUpperCase() || 'FILE';
                const canInlinePreview = ['.pdf', '.txt', '.md', '.csv'].includes(doc.extension);

                return (
                  <div
                    key={doc.id}
                    className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <span
                        className={`mt-0.5 px-2 py-0.5 text-[11px] font-mono font-semibold rounded border shrink-0 ${
                          doc.category === 'pdf'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : doc.category === 'doc'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {extLabel}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-slate-900 truncate" title={doc.fileName}>
                            {doc.fileName}
                          </p>
                          {doc.examYear && (
                            <span className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-blue-50 text-blue-700 border border-blue-200 rounded shrink-0">
                              Năm {doc.examYear}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate tabular-nums mt-0.5">
                          {doc.folderPath} · {formatFileSize(doc.sizeBytes)} · {formatDateVi(doc.uploadedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <label htmlFor={`year-${doc.id}`} className="sr-only">
                        Gán năm cho {doc.fileName}
                      </label>
                      <select
                        id={`year-${doc.id}`}
                        value={doc.examYear ?? ''}
                        onChange={(e) => void handleUpdateDocYear(doc.id, e.target.value)}
                        className="px-2 py-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 tabular-nums"
                      >
                        <option value="">Chưa gắn năm</option>
                        {availableYears.map((yr) => (
                          <option key={yr} value={yr}>
                            Năm {yr}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        aria-label={`Xem trước ${doc.fileName}`}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        {canInlinePreview ? 'Xem' : 'Chi tiết'}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDownloadLibraryDoc(doc)}
                        aria-label={`Tải xuống ${doc.fileName}`}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        Tải về
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDeleteSingleDoc(doc.id)}
                        aria-label={`Xóa tệp ${doc.fileName}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Inline Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-doc-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewDoc(null);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl h-[82vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 id="preview-doc-title" className="text-sm font-semibold text-slate-900 truncate">
                  {previewDoc.fileName}
                </h2>
                <p className="text-xs text-slate-500 truncate tabular-nums">
                  {previewDoc.folderPath}
                  {previewDoc.examYear ? ` · Năm ${previewDoc.examYear}` : ''} · {formatFileSize(previewDoc.sizeBytes)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleDownloadLibraryDoc(previewDoc)}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Tải về máy
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  aria-label="Đóng cửa sổ xem tài liệu"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 overflow-auto">
              {previewDoc.extension === '.pdf' ? (
                isLoadingPreview || !previewBlobUrl ? (
                  <div className="p-6 text-sm text-slate-500">Đang tải bản xem trước PDF...</div>
                ) : (
                  <iframe
                    title={previewDoc.fileName}
                    src={previewBlobUrl}
                    className="w-full h-full border-0"
                  />
                )
              ) : ['.txt', '.md', '.csv'].includes(previewDoc.extension) ? (
                <div className="p-6">
                  {isLoadingPreview ? (
                    <p className="text-sm text-slate-500">Đang tải nội dung tài liệu...</p>
                  ) : (
                    <pre className="bg-white border border-slate-200 rounded-xl p-5 text-sm font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                      {previewTextContent}
                    </pre>
                  )}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center gap-3">
                  <FileText className="w-8 h-8 text-slate-400" aria-hidden="true" />
                  <p className="text-sm font-medium text-slate-900">
                    Định dạng {previewDoc.extension.toUpperCase()} đã được lưu trữ an toàn trên máy chủ.
                  </p>
                  <p className="text-xs text-slate-500 max-w-md">
                    Trình duyệt không hỗ trợ hiển thị trực tiếp tệp Office nhị phân. Hãy bấm "Tải về máy" để mở bằng Microsoft Word, PowerPoint hoặc Excel.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleDownloadLibraryDoc(previewDoc)}
                    className="mt-1 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Tải xuống ngay
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
