import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookMarked,
  BookOpenCheck,
  ChevronRight,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Layers,
  Link2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import {
  getBuiltinAttachmentsForTopic,
  getTopicTeachingGuide,
  NOTEBOOK_GROUPS,
  NOTEBOOK_SECTIONS,
  NOTEBOOK_SUBJECTS,
} from '../data/notebookCatalog';
import type {
  Exam,
  NotebookAttachment,
  NotebookGroupId,
  NotebookSection,
  NotebookSubject,
  NotebookTopic,
} from '../types/app';
import { formatFileSize } from '../utils/examAndLibraryLogic';
import {
  buildAttachmentUrl,
  buildGroupTopicSearchIndex,
  countTopicsByGroup,
  countTopicsBySection,
  countTopicsBySubject,
  getAttachmentsByTopic,
  getSectionsByGroup,
  getSubjectsBySection,
  getTopicsBySubject,
  normalizeVietnameseText,
  searchNotebookItems,
} from '../utils/notebookLogic';

import { authHeaders, downloadProtectedFile, fetchProtectedBlobUrl } from '../utils/authFetch';

const TOPICS_PER_PAGE = 50;

interface NotebookViewProps {
  topics: NotebookTopic[];
  attachments: NotebookAttachment[];
  exams: Exam[];
  topicExamLinks: Record<string, string[]>;
  adminToken: string | null;
  onTopicCreated: (topic: NotebookTopic) => void;
  onTopicDeleted: (topicId: string) => void;
  onAttachmentsAdded: (added: NotebookAttachment[]) => void;
  onAttachmentDeleted: (docId: string) => void;
  onExamLinksUpdated: (topicId: string, examIds: string[]) => void;
  onLaunchExam: (examId: string) => void;
}

const GROUP_ICONS: Record<NotebookGroupId, typeof Layers> = {
  grades: Layers,
  chuyen_cap2: BookMarked,
  chuyen_cap3: Sparkles,
  university: GraduationCap,
  olympiad_uni: Trophy,
  masters: Award,
};

export function NotebookView({
  topics,
  attachments,
  exams,
  topicExamLinks,
  adminToken,
  onTopicCreated,
  onTopicDeleted,
  onAttachmentsAdded,
  onAttachmentDeleted,
  onExamLinksUpdated,
  onLaunchExam,
}: NotebookViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeGroup, setActiveGroup] = useState<NotebookGroupId>('grades');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('lop-1');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('ALL');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [subjectTopicFilter, setSubjectTopicFilter] = useState('');
  const [topicPage, setTopicPage] = useState(1);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Create new custom Chuyên đề form state
  const [isCreateTopicOpen, setIsCreateTopicOpen] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicLevel, setNewTopicLevel] = useState('Chuyên đề bổ sung');
  const [newTopicCourse, setNewTopicCourse] = useState('');
  const [newTopicSummary, setNewTopicSummary] = useState('');
  const [newTopicKeyPoints, setNewTopicKeyPoints] = useState('');
  const [isCreatingTopic, setIsCreatingTopic] = useState(false);

  // Link exam selector state
  const [selectedExamToLink, setSelectedExamToLink] = useState<string>('');
  const [isLinkingExam, setIsLinkingExam] = useState(false);

  // Document/PDF preview modal
  const [previewAttachment, setPreviewAttachment] = useState<NotebookAttachment | null>(null);
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);

  const groupSections = useMemo(
    () => getSectionsByGroup(NOTEBOOK_SECTIONS, activeGroup),
    [activeGroup],
  );

  const activeGroupMeta = useMemo(
    () => NOTEBOOK_GROUPS.find((g) => g.id === activeGroup) ?? NOTEBOOK_GROUPS[0],
    [activeGroup],
  );

  const sectionCounts = useMemo(() => countTopicsBySection(topics), [topics]);
  const subjectCounts = useMemo(() => countTopicsBySubject(topics), [topics]);
  const groupCounts = useMemo(() => countTopicsByGroup(topics), [topics]);

  const activeSection: NotebookSection | null = useMemo(
    () => groupSections.find((s) => s.id === selectedSectionId) ?? groupSections[0] ?? null,
    [groupSections, selectedSectionId],
  );

  const sectionSubjects = useMemo(
    () => (activeSection ? getSubjectsBySection(NOTEBOOK_SUBJECTS, activeSection.id) : []),
    [activeSection],
  );

  const activeSubject: NotebookSubject | null = useMemo(
    () =>
      selectedSubjectId
        ? NOTEBOOK_SUBJECTS.find((s) => s.id === selectedSubjectId) ?? null
        : null,
    [selectedSubjectId],
  );

  const subjectTopics = useMemo(
    () =>
      activeSubject
        ? getTopicsBySubject(topics, activeSubject.id, selectedCourseFilter)
        : [],
    [topics, activeSubject, selectedCourseFilter],
  );

  const filteredSubjectTopics = useMemo(() => {
    const q = normalizeVietnameseText(subjectTopicFilter);
    if (!q) return subjectTopics;
    return subjectTopics.filter((topic) =>
      normalizeVietnameseText(
        `${topic.title} ${topic.levelLabel} ${topic.courseName ?? ''} ${topic.summary} ${topic.keyPoints.join(' ')}`,
      ).includes(q),
    );
  }, [subjectTopics, subjectTopicFilter]);

  const totalTopicPages = Math.max(1, Math.ceil(filteredSubjectTopics.length / TOPICS_PER_PAGE));
  const safeTopicPage = Math.min(topicPage, totalTopicPages);
  const paginatedSubjectTopics = useMemo(
    () =>
      filteredSubjectTopics.slice(
        (safeTopicPage - 1) * TOPICS_PER_PAGE,
        safeTopicPage * TOPICS_PER_PAGE,
      ),
    [filteredSubjectTopics, safeTopicPage],
  );

  useEffect(() => {
    setTopicPage(1);
  }, [selectedSubjectId, selectedCourseFilter, subjectTopicFilter]);

  const activeTopic: NotebookTopic | null = useMemo(
    () => (selectedTopicId ? topics.find((t) => t.id === selectedTopicId) ?? null : null),
    [topics, selectedTopicId],
  );

  const activeTeachingGuide = useMemo(
    () => (activeTopic ? getTopicTeachingGuide(activeTopic) : null),
    [activeTopic],
  );

  const topicAttachments = useMemo(() => {
    if (!activeTopic) return [];
    const custom = getAttachmentsByTopic(attachments, activeTopic.id);
    if (!activeTopic.isBuiltIn) return custom;
    return [
      ...custom,
      ...getBuiltinAttachmentsForTopic(activeTopic, activeTeachingGuide ?? undefined),
    ];
  }, [activeTopic, activeTeachingGuide, attachments]);

  const customAttachmentsCountByTopic = useMemo(() => {
    const map: Record<string, number> = {};
    for (const att of attachments) {
      map[att.topicId] = (map[att.topicId] ?? 0) + 1;
    }
    return map;
  }, [attachments]);

  const getTopicAttachmentCount = (topic: NotebookTopic) =>
    (topic.isBuiltIn ? 2 : 0) + (customAttachmentsCountByTopic[topic.id] ?? 0);

  const sectionById = useMemo(() => {
    const map = new Map<string, NotebookSection>();
    for (const s of NOTEBOOK_SECTIONS) map.set(s.id, s);
    return map;
  }, []);

  const subjectById = useMemo(() => {
    const map = new Map<string, NotebookSubject>();
    for (const s of NOTEBOOK_SUBJECTS) map.set(s.id, s);
    return map;
  }, []);

  const examById = useMemo(() => {
    const map = new Map<string, Exam>();
    for (const e of exams) map.set(e.id, e);
    return map;
  }, [exams]);

  const activeTopicLinkedExams = useMemo(() => {
    if (!activeTopic) return [];
    const customIds = topicExamLinks[activeTopic.id] ?? [];
    const suggestedIds = activeTopic.suggestedExamIds ?? [];
    const mergedIds = Array.from(new Set([...customIds, ...suggestedIds]));
    return mergedIds
      .map((id) => ({
        exam: examById.get(id),
        isUserLinked: customIds.includes(id),
      }))
      .filter((item): item is { exam: Exam; isUserLinked: boolean } => Boolean(item.exam));
  }, [activeTopic, topicExamLinks, examById]);

  const availableExamsToLink = useMemo(() => {
    if (!activeTopic) return exams;
    const customIds = new Set(topicExamLinks[activeTopic.id] ?? []);
    const suggestedIds = new Set(activeTopic.suggestedExamIds ?? []);
    return exams.filter((e) => !customIds.has(e.id) && !suggestedIds.has(e.id));
  }, [activeTopic, exams, topicExamLinks]);

  useEffect(() => {
    if (availableExamsToLink.length > 0) {
      setSelectedExamToLink((prev) =>
        availableExamsToLink.some((e) => e.id === prev) ? prev : availableExamsToLink[0].id,
      );
    } else {
      setSelectedExamToLink('');
    }
  }, [availableExamsToLink]);

  const groupSearchCacheRef = useRef<Map<string, Map<string, string>>>(new Map());

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const cacheKey = `${activeGroup}:${topics.length}`;
    let groupIndex = groupSearchCacheRef.current.get(cacheKey);
    if (!groupIndex) {
      groupIndex = buildGroupTopicSearchIndex(
        NOTEBOOK_SECTIONS,
        NOTEBOOK_SUBJECTS,
        topics,
        activeGroup,
      );
      // Keep cache bounded so custom topic additions don't accumulate stale snapshots
      if (groupSearchCacheRef.current.size > 12) {
        groupSearchCacheRef.current.clear();
      }
      groupSearchCacheRef.current.set(cacheKey, groupIndex);
    }
    return searchNotebookItems(NOTEBOOK_SECTIONS, NOTEBOOK_SUBJECTS, topics, {
      group: activeGroup,
      query: searchQuery,
      topicSearchIndex: groupIndex,
    });
  }, [activeGroup, searchQuery, topics]);

  useEffect(() => {
    if (!previewAttachment) {
      setPreviewBlobUrl(null);
      setIsLoadingPreview(false);
      return;
    }

    let cancelled = false;
    let activeObjectUrl: string | null = null;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewAttachment(null);
    };
    window.addEventListener('keydown', onKeyDown);

    const canIframePreview =
      !previewAttachment.isBuiltIn &&
      (previewAttachment.fileType === 'pdf' ||
        previewAttachment.extension === '.txt' ||
        previewAttachment.extension === '.md');

    if (canIframePreview) {
      const sectionTitle =
        sectionById.get(previewAttachment.sectionId)?.title ?? 'Thư viện tài liệu';
      const topicTitle =
        topics.find((t) => t.id === previewAttachment.topicId)?.title ??
        previewAttachment.title;
      setPreviewBlobUrl(null);
      setIsLoadingPreview(true);
      fetchProtectedBlobUrl(
        buildAttachmentUrl(previewAttachment, sectionTitle, topicTitle, false),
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
            setErrorMessage('Không thể tải xem trước tệp tài liệu này.');
          }
        })
        .finally(() => {
          if (!cancelled) setIsLoadingPreview(false);
        });
    } else {
      setPreviewBlobUrl(null);
      setIsLoadingPreview(false);
    }

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKeyDown);
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
      }
    };
  }, [previewAttachment, adminToken, sectionById, topics]);

  const clearFeedback = () => {
    setStatusMessage('');
    setErrorMessage('');
  };

  const handleSelectGroup = (group: NotebookGroupId) => {
    setActiveGroup(group);
    const nextSections = getSectionsByGroup(NOTEBOOK_SECTIONS, group);
    setSelectedSectionId(nextSections[0]?.id ?? '');
    setSelectedSubjectId(null);
    setSelectedCourseFilter('ALL');
    setSelectedTopicId(null);
    setSubjectTopicFilter('');
    setTopicPage(1);
    setIsCreateTopicOpen(false);
    setSearchQuery('');
    clearFeedback();
  };

  const handleSelectSection = (sectionId: string) => {
    setSelectedSectionId(sectionId);
    setSelectedSubjectId(null);
    setSelectedCourseFilter('ALL');
    setSelectedTopicId(null);
    setSubjectTopicFilter('');
    setTopicPage(1);
    setIsCreateTopicOpen(false);
    setSearchQuery('');
    clearFeedback();
  };

  const handleSelectSubject = (subject: NotebookSubject) => {
    setSelectedSectionId(subject.sectionId);
    setSelectedSubjectId(subject.id);
    setSelectedCourseFilter('ALL');
    setSelectedTopicId(null);
    setSubjectTopicFilter('');
    setTopicPage(1);
    setIsCreateTopicOpen(false);
    setSearchQuery('');
    clearFeedback();
  };

  const handleSelectTopic = (topic: NotebookTopic) => {
    setSelectedSectionId(topic.sectionId);
    setSelectedSubjectId(topic.subjectId);
    setSelectedTopicId(topic.id);
    setIsCreateTopicOpen(false);
    setSearchQuery('');
    clearFeedback();
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubject || !activeSection) return;
    if (!newTopicTitle.trim()) {
      setErrorMessage('Vui lòng nhập tên chuyên đề mới.');
      return;
    }

    clearFeedback();
    setIsCreatingTopic(true);
    try {
      const courseValue =
        newTopicCourse.trim() ||
        (selectedCourseFilter !== 'ALL' ? selectedCourseFilter : undefined);
      const res = await fetch('/api/notebook/topics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(adminToken),
        },
        body: JSON.stringify({
          group: activeSubject.group,
          sectionId: activeSection.id,
          subjectId: activeSubject.id,
          title: newTopicTitle.trim(),
          levelLabel: newTopicLevel.trim() || 'Chuyên đề tùy chỉnh',
          courseName: courseValue,
          summary: newTopicSummary.trim(),
          keyPoints: newTopicKeyPoints
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean),
        }),
      });
      const data = (await res.json()) as { topic?: NotebookTopic; error?: string };
      if (!res.ok || !data.topic) {
        throw new Error(data.error || 'Không thể tạo chuyên đề mới.');
      }
      const created: NotebookTopic = { ...data.topic, isBuiltIn: false };
      onTopicCreated(created);
      setNewTopicTitle('');
      setNewTopicSummary('');
      setNewTopicKeyPoints('');
      setIsCreateTopicOpen(false);
      setSelectedTopicId(created.id);
      setStatusMessage(`Đã tạo chuyên đề "${created.title}". Bạn có thể gán PDF, Document hoặc Đề thi ngay bên dưới.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi tạo chuyên đề.');
    } finally {
      setIsCreatingTopic(false);
    }
  };

  const handleDeleteCustomTopic = async (topicId: string) => {
    clearFeedback();
    try {
      const res = await fetch(`/api/notebook/topics/${encodeURIComponent(topicId)}`, {
        method: 'DELETE',
        headers: authHeaders(adminToken),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || 'Không thể xóa chuyên đề.');
      }
      onTopicDeleted(topicId);
      if (selectedTopicId === topicId) {
        setSelectedTopicId(null);
      }
      setStatusMessage('Đã xóa chuyên đề tùy chỉnh.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi xóa chuyên đề.');
    }
  };

  const handleUploadAttachments = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !activeTopic) return;
    clearFeedback();
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('topicId', activeTopic.id);
      formData.append('sectionId', activeTopic.sectionId);
      formData.append('group', activeTopic.group);
      formData.append('topicTitle', activeTopic.title);
      formData.append('summary', `Tài liệu đính kèm cho chuyên đề "${activeTopic.title}".`);

      for (const file of Array.from(fileList)) {
        formData.append('files', file);
      }

      const res = await fetch('/api/notebook/upload', {
        method: 'POST',
        headers: authHeaders(adminToken),
        body: formData,
      });
      const data = (await res.json()) as {
        added?: NotebookAttachment[];
        skipped?: string[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Không thể tải tệp lên chuyên đề.');
      }

      const added = (data.added ?? []).map((att) => ({ ...att, isBuiltIn: false }));
      if (added.length > 0) {
        onAttachmentsAdded(added);
      }
      const skipped = data.skipped ?? [];
      if (added.length > 0 && skipped.length === 0) {
        setStatusMessage(`Đã gán ${added.length} tệp PDF/Document vào chuyên đề "${activeTopic.title}".`);
      } else if (added.length > 0 && skipped.length > 0) {
        setStatusMessage(
          `Đã gán ${added.length} tệp hợp lệ. Bỏ qua ${skipped.length} tệp không hỗ trợ.`,
        );
      } else {
        setErrorMessage('Vui lòng chọn tệp PDF, Word (.doc/.docx), Text hoặc Slide (.ppt/.pptx).');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi tải tệp lên chuyên đề.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAttachment = async (docId: string) => {
    clearFeedback();
    try {
      const res = await fetch(`/api/notebook/files/${encodeURIComponent(docId)}`, {
        method: 'DELETE',
        headers: authHeaders(adminToken),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || 'Không thể xóa tệp tài liệu.');
      }
      onAttachmentDeleted(docId);
      if (previewAttachment?.id === docId) {
        setPreviewAttachment(null);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi xóa tệp.');
    }
  };

  const handleAttachExam = async () => {
    if (!activeTopic || !selectedExamToLink) return;
    clearFeedback();
    setIsLinkingExam(true);
    try {
      const res = await fetch(
        `/api/notebook/topics/${encodeURIComponent(activeTopic.id)}/exams`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders(adminToken),
          },
          body: JSON.stringify({ examId: selectedExamToLink }),
        },
      );
      const data = (await res.json()) as { examIds?: string[]; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Không thể gán đề thi vào chuyên đề.');
      }
      onExamLinksUpdated(activeTopic.id, data.examIds ?? []);
      const linkedExam = examById.get(selectedExamToLink);
      setStatusMessage(
        `Đã gán đề thi "${linkedExam?.title ?? selectedExamToLink}" vào chuyên đề này.`,
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi gán đề thi.');
    } finally {
      setIsLinkingExam(false);
    }
  };

  const handleDetachExam = async (examId: string) => {
    if (!activeTopic) return;
    clearFeedback();
    try {
      const res = await fetch(
        `/api/notebook/topics/${encodeURIComponent(activeTopic.id)}/exams/${encodeURIComponent(examId)}`,
        {
          method: 'DELETE',
          headers: authHeaders(adminToken),
        },
      );
      const data = (await res.json()) as { examIds?: string[]; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Không thể gỡ đề thi khỏi chuyên đề.');
      }
      onExamLinksUpdated(activeTopic.id, data.examIds ?? []);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi khi gỡ đề thi.');
    }
  };

  const previewSectionTitle = previewAttachment
    ? sectionById.get(previewAttachment.sectionId)?.title ?? 'Thư viện tài liệu'
    : 'Thư viện tài liệu';
  const previewTopicTitle = previewAttachment
    ? topics.find((t) => t.id === previewAttachment.topicId)?.title ?? previewAttachment.title
    : '';

  const handleDownloadAttachment = async (
    att: NotebookAttachment,
    sectionTitle: string,
    topicTitle: string,
  ) => {
    clearFeedback();
    try {
      await downloadProtectedFile(
        buildAttachmentUrl(att, sectionTitle, topicTitle, true),
        att.fileName,
        adminToken,
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể tải tệp tài liệu về máy.');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-blue-700">
          Thư viện tài liệu 4 cấp · Lớp / Ngành → Môn học → Chuyên đề → PDF/Document & Đề thi
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
          Thư viện tài liệu Phổ thông, Chuyên Cấp 2–3, Đại học, Thạc sĩ & Olympic Sinh viên
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-4xl">
          Bấm vào từng Khối lớp, Hệ chuyên, Ngành nghề Đại học, Chuyên môn Thạc sĩ hoặc Kỳ thi Olympic để xem danh sách Môn học tương tác. Mỗi môn liệt kê đầy đủ toàn bộ Chuyên đề; bấm vào từng Chuyên đề để xem tài liệu PDF/Document có sẵn, tải thêm tệp của bạn hoặc gán Đề thi luyện tập trực tiếp.
        </p>
      </div>

      {/* 6 Partition Group Tabs */}
      <div
        role="tablist"
        aria-label="6 phân khu Thư viện tài liệu"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
      >
        {NOTEBOOK_GROUPS.map((group) => {
          const Icon = GROUP_ICONS[group.id];
          const isSelected = activeGroup === group.id;
          const topicCount = groupCounts[group.id] ?? 0;

          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectGroup(group.id)}
              className={`text-left p-4 rounded-2xl border transition-colors flex flex-col gap-1.5 cursor-pointer ${
                isSelected
                  ? 'border-blue-600 bg-white text-slate-900 ring-1 ring-blue-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  {group.shortLabel}
                </span>
                <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                  {topicCount} CĐ
                </span>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {group.description}
              </p>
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

      {/* 2-Column Interactive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Sections inside selected group */}
        <aside
          aria-label="Danh mục lớp, lĩnh vực hoặc kỳ thi"
          className="lg:col-span-4 xl:col-span-3 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 lg:max-h-[78vh] lg:overflow-y-auto"
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold text-slate-600">
              {activeGroupMeta.shortLabel}
            </h2>
            <span className="text-xs text-slate-400 tabular-nums">
              {groupSections.length} mục
            </span>
          </div>

          <div className="flex flex-col gap-1">
            {groupSections.map((section) => {
              const isSelected = activeSection?.id === section.id && !searchResults;
              const count = sectionCounts[section.id] ?? 0;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => handleSelectSection(section.id)}
                  className={`w-full px-3 py-2.5 rounded-xl text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 text-blue-900 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate" title={section.title}>
                    {section.title}
                  </span>
                  <span className="tabular-nums text-slate-500 shrink-0">{count}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Interactive Drill-down Panel */}
        <section className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4 min-w-0">
          {/* Search Bar */}
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="notebook-search-input" className="sr-only">
              Tìm môn học, ngành nghề, môn đại học hoặc chuyên đề
            </label>
            <input
              id="notebook-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeGroup === 'university'
                  ? 'Tìm nhanh ngành nghề hoặc môn học đại học (vd: Kỹ thuật phần mềm, Giải phẫu, Kinh tế lượng...)'
                  : activeGroup === 'masters'
                    ? 'Tìm ngành/chuyên môn Thạc sĩ hoặc đề tài cao học (vd: LLM, CRISPR, Basel III, Econometrics, Luận văn...)'
                    : activeGroup === 'olympiad_uni'
                      ? 'Tìm kỳ thi hoặc chuyên đề (vd: Putnam, IMC, ICPC, ICBC, OLP, Kaggle...)'
                      : 'Tìm theo tên môn học, chuyên đề, VMO, IMO, IOI, IPhO, IChO, IBO...'
              }
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm kiếm thư viện tài liệu"
                className="p-1 rounded text-slate-400 hover:text-slate-700 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* SEARCH RESULTS MODE */}
          {searchResults ? (
            <div className="flex flex-col gap-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-slate-700">
                  Kết quả tìm kiếm cho <span className="font-semibold text-slate-900">“{searchQuery}”</span> trong {activeGroupMeta.shortLabel}
                </p>
                <span className="text-xs text-slate-500 tabular-nums">
                  {searchResults.subjects.length} môn/ngành · {searchResults.topics.length} chuyên đề
                </span>
              </div>

              {searchResults.subjects.length === 0 && searchResults.topics.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center gap-2">
                  <FileText className="w-6 h-6 text-slate-400" aria-hidden="true" />
                  <p className="text-sm font-medium text-slate-900">
                    Không tìm thấy môn học hoặc chuyên đề phù hợp.
                  </p>
                  <p className="text-xs text-slate-500">
                    Thử tìm theo tên môn không dấu hoặc chuyển sang nhóm phân khu khác phía trên.
                  </p>
                </div>
              ) : (
                <>
                  {searchResults.subjects.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <h3 className="text-xs font-semibold text-slate-600">
                        Môn học / Ngành nghề phù hợp ({searchResults.subjects.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {searchResults.subjects.slice(0, 12).map((subject) => {
                          const sec = sectionById.get(subject.sectionId);
                          const count = subjectCounts[subject.id] ?? 0;
                          return (
                            <button
                              key={subject.id}
                              type="button"
                              onClick={() => handleSelectSubject(subject)}
                              className="text-left bg-white border border-slate-200 hover:border-blue-500 rounded-2xl p-4 flex flex-col justify-between gap-3 transition-colors cursor-pointer"
                            >
                              <div>
                                <p className="text-xs text-blue-700 font-medium">
                                  {sec?.title ?? subject.subtitle}
                                </p>
                                <h4 className="text-sm font-semibold text-slate-900 mt-0.5">
                                  {subject.title}
                                </h4>
                                <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                                  {subject.description}
                                </p>
                              </div>
                              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                                <span className="tabular-nums">{count} chuyên đề</span>
                                <span className="text-blue-600 font-medium inline-flex items-center gap-1">
                                  Mở môn học <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {searchResults.topics.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <h3 className="text-xs font-semibold text-slate-600">
                        Chuyên đề phù hợp ({searchResults.topics.length})
                      </h3>
                      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
                        {searchResults.topics.slice(0, 60).map((topic) => {
                          const subj = subjectById.get(topic.subjectId);
                          const sec = sectionById.get(topic.sectionId);
                          const attCount = getTopicAttachmentCount(topic);
                          return (
                            <button
                              key={topic.id}
                              type="button"
                              onClick={() => handleSelectTopic(topic)}
                              className="w-full text-left px-4 py-3.5 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-xs text-blue-700 font-medium">
                                  {sec?.title} · {subj?.title}
                                  {topic.courseName ? ` · Môn: ${topic.courseName}` : ''}
                                </p>
                                <h4 className="text-sm font-semibold text-slate-900 mt-0.5">
                                  {topic.title}
                                </h4>
                              </div>
                              <div className="flex items-center gap-3 shrink-0 text-xs text-slate-500 tabular-nums">
                                <span>{attCount} tệp</span>
                                <span className="text-blue-600 font-medium inline-flex items-center gap-1">
                                  Chi tiết <ChevronRight className="w-4 h-4" aria-hidden="true" />
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            /* DRILL-DOWN VIEWS A / B / C */
            <>
              {/* Breadcrumb Trail */}
              {activeSection && (
                <nav
                  aria-label="Đường dẫn chuyên mục Thư viện tài liệu"
                  className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-600"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectSection(activeSection.id)}
                    className={`hover:text-blue-700 cursor-pointer ${
                      !activeSubject ? 'font-semibold text-slate-900' : ''
                    }`}
                  >
                    {activeSection.title}
                  </button>

                  {activeSubject && (
                    <>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTopicId(null);
                          setIsCreateTopicOpen(false);
                        }}
                        className={`hover:text-blue-700 cursor-pointer text-left ${
                          !activeTopic ? 'font-semibold text-slate-900' : ''
                        }`}
                      >
                        {activeSubject.title}
                      </button>
                    </>
                  )}

                  {activeTopic && (
                    <>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-blue-700 truncate max-w-md">
                        {activeTopic.title}
                      </span>
                    </>
                  )}
                </nav>
              )}

              {/* VIEW C: TOPIC DETAIL (Tài liệu PDF/Document + Gán Đề thi) */}
              {activeTopic && activeSubject && activeSection ? (
                <div className="flex flex-col gap-5">
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedTopicId(null)}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        Quay lại danh sách chuyên đề {activeSubject.title}
                      </button>

                      {!activeTopic.isBuiltIn && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteCustomTopic(activeTopic.id)}
                          className="text-xs font-medium text-red-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Xóa chuyên đề này
                        </button>
                      )}
                    </div>

                    <div>
                      <p className="text-xs font-medium text-blue-700">
                        {activeSection.title} · {activeSubject.title}
                        {activeTopic.courseName ? ` · Môn: ${activeTopic.courseName}` : ''} ·{' '}
                        {activeTopic.levelLabel}
                      </p>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                        {activeTopic.title}
                      </h2>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {activeTopic.summary}
                      </p>
                    </div>

                    {activeTopic.keyPoints.length > 0 && (
                      <div className="border-t border-slate-100 pt-4">
                        <h3 className="text-xs font-semibold text-slate-700 mb-2.5">
                          Kiến thức trọng tâm của chuyên đề
                        </h3>
                        <ol className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-800">
                          {activeTopic.keyPoints.map((point, idx) => (
                            <li
                              key={`${activeTopic.id}-kp-${idx}`}
                              className="flex items-start gap-2 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2"
                            >
                              <span className="font-mono font-semibold text-blue-700 tabular-nums">
                                {String(idx + 1).padStart(2, '0')}.
                              </span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {activeTeachingGuide && (
                      <section
                        aria-label="Giáo án và Đề cương Giảng dạy Chi tiết"
                        className="border-t border-slate-100 pt-4 flex flex-col gap-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-900">
                            Giáo án &amp; Đề cương Giảng dạy Chi tiết
                          </h3>
                          <span className="text-xs text-slate-500">
                            Cấu trúc 4 phần phục vụ giảng dạy trực tiếp trên lớp
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                            <h4 className="text-xs font-semibold text-slate-900">
                              1. Kiến thức nền tảng &amp; Chuẩn bị
                            </h4>
                            <ul className="flex flex-col gap-1.5 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                              {activeTeachingGuide.prerequisites.map((item, idx) => (
                                <li key={`${activeTopic.id}-pre-${idx}`}>{item}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                            <h4 className="text-xs font-semibold text-slate-900">
                              2. Hệ thống Định lý, Công thức &amp; Lý thuyết cốt lõi
                            </h4>
                            <ol className="flex flex-col gap-1.5 text-xs text-slate-700 leading-relaxed list-decimal pl-4">
                              {activeTeachingGuide.theoremsAndFormulas.map((item, idx) => (
                                <li key={`${activeTopic.id}-thm-${idx}`}>{item}</li>
                              ))}
                            </ol>
                          </div>

                          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                            <h4 className="text-xs font-semibold text-slate-900">
                              3. Phân dạng Bài tập Giảng dạy trên lớp
                            </h4>
                            <ol className="flex flex-col gap-1.5 text-xs text-slate-700 leading-relaxed list-decimal pl-4">
                              {activeTeachingGuide.problemTypes.map((item, idx) => (
                                <li key={`${activeTopic.id}-prob-${idx}`}>{item}</li>
                              ))}
                            </ol>
                          </div>

                          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                            <h4 className="text-xs font-semibold text-slate-900">
                              4. Lưu ý Sư phạm &amp; Sai lầm học sinh thường gặp
                            </h4>
                            <ul className="flex flex-col gap-1.5 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                              {activeTeachingGuide.pedagogicalNotes.map((item, idx) => (
                                <li key={`${activeTopic.id}-ped-${idx}`}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </section>
                    )}
                  </div>

                  {/* Attachments Panel: PDF + Document inside this Topic */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-semibold text-slate-900">
                          Tài liệu PDF & Document thuộc chuyên đề ({topicAttachments.length})
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Bao gồm bản PDF/Document tổng hợp sẵn của hệ thống và tệp PDF, Word, Slide bạn tải lên thêm.
                        </p>
                      </div>

                      <div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf,.doc,.docx,.txt,.md,.rtf,.odt,.ppt,.pptx,.xls,.xlsx,.csv"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            void handleUploadAttachments(e.target.files);
                            e.target.value = '';
                          }}
                        />
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          {isUploading ? 'Đang tải lên...' : 'Gán tệp PDF / Document'}
                        </button>
                      </div>
                    </div>

                    <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                      {topicAttachments.map((att) => {
                        const isPdf = att.fileType === 'pdf';
                        return (
                          <div
                            key={att.id}
                            className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60"
                          >
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <span
                                className={`mt-0.5 px-2 py-0.5 text-[11px] font-mono font-semibold rounded border shrink-0 ${
                                  isPdf
                                    ? 'bg-red-50 text-red-700 border-red-200'
                                    : 'bg-blue-50 text-blue-700 border-blue-200'
                                }`}
                              >
                                {att.extension.replace('.', '').toUpperCase() || (isPdf ? 'PDF' : 'DOC')}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-slate-900 truncate">
                                  {att.title}
                                </p>
                                <p className="text-xs text-slate-500 truncate tabular-nums">
                                  {att.fileName} · {formatFileSize(att.sizeBytes)} ·{' '}
                                  {att.isBuiltIn ? 'Tài liệu hệ thống' : 'Tài liệu bạn gán thêm'}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setPreviewAttachment(att)}
                                aria-label={`Xem tài liệu ${att.title}`}
                                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                Xem tài liệu
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleDownloadAttachment(
                                    att,
                                    activeSection.title,
                                    activeTopic.title,
                                  )
                                }
                                aria-label={`Tải về ${att.title}`}
                                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                Tải về
                              </button>
                              {!att.isBuiltIn && (
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteAttachment(att.id)}
                                  aria-label={`Xóa tệp ${att.title}`}
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Exams Assignment Panel for this Topic */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col gap-4">
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        Đề thi gán cho chuyên đề ({activeTopicLinkedExams.length})
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Chọn đề thi từ Ngân hàng Đề thi online để gán vào chuyên đề này, hoặc bấm Làm đề ngay để vào làm bài trực tiếp.
                      </p>
                    </div>

                    {/* Assign Exam Control */}
                    <div className="flex flex-col sm:flex-row gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3">
                      <label htmlFor="assign-exam-select" className="sr-only">
                        Chọn đề thi để gán vào chuyên đề
                      </label>
                      <select
                        id="assign-exam-select"
                        value={selectedExamToLink}
                        onChange={(e) => setSelectedExamToLink(e.target.value)}
                        disabled={availableExamsToLink.length === 0}
                        className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
                      >
                        {availableExamsToLink.length === 0 ? (
                          <option value="">Tất cả đề thi hiện có đã được gán vào chuyên đề này</option>
                        ) : (
                          availableExamsToLink.map((exam) => (
                            <option key={exam.id} value={exam.id}>
                              {exam.title} ({exam.subject} · {exam.questions.length} câu)
                            </option>
                          ))
                        )}
                      </select>

                      <button
                        type="button"
                        disabled={!selectedExamToLink || isLinkingExam}
                        onClick={() => void handleAttachExam()}
                        className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {isLinkingExam ? 'Đang gán...' : 'Gán vào chuyên đề'}
                      </button>
                    </div>

                    {activeTopicLinkedExams.length === 0 ? (
                      <p className="text-xs text-slate-500 py-2">
                        Chưa có đề thi nào được gán riêng cho chuyên đề này. Hãy chọn một đề thi ở ô phía trên để gán vào.
                      </p>
                    ) : (
                      <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                        {activeTopicLinkedExams.map(({ exam, isUserLinked }) => (
                          <div
                            key={exam.id}
                            className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {exam.title}
                              </p>
                              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                                {exam.subject} · {exam.questions.length} câu hỏi · {exam.durationMinutes} phút ·{' '}
                                {isUserLinked ? 'Đề bạn vừa gán' : 'Đề gợi ý sẵn'}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => onLaunchExam(exam.id)}
                                className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <BookOpenCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                Làm đề ngay
                              </button>
                              {isUserLinked && (
                                <button
                                  type="button"
                                  onClick={() => void handleDetachExam(exam.id)}
                                  aria-label={`Gỡ đề ${exam.title}`}
                                  className="px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:text-red-600 hover:border-red-200 rounded-lg cursor-pointer"
                                >
                                  Gỡ đề
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : activeSubject && activeSection ? (
                /* VIEW B: TOPICS LIST INSIDE SELECTED SUBJECT / MAJOR */
                <div className="flex flex-col gap-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSubjectId(null);
                          setSelectedCourseFilter('ALL');
                          setIsCreateTopicOpen(false);
                        }}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        Quay lại danh sách môn học ({activeSection.title})
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsCreateTopicOpen((prev) => !prev)}
                        className="px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        {isCreateTopicOpen ? 'Đóng biểu mẫu' : 'Tạo chuyên đề mới'}
                      </button>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-blue-700">
                        {activeSection.title} · {activeSubject.subtitle}
                      </p>
                      <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                        {activeSubject.title}
                      </h2>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {activeSubject.description}
                      </p>
                    </div>

                    {/* University Major Courses Strip */}
                    {activeSubject.courses && activeSubject.courses.length > 0 && (
                      <div className="border-t border-slate-100 pt-4 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs font-semibold text-slate-700">
                            Danh sách toàn bộ các môn học trong ngành ({activeSubject.courses.length} môn)
                          </h3>
                          {selectedCourseFilter !== 'ALL' && (
                            <button
                              type="button"
                              onClick={() => setSelectedCourseFilter('ALL')}
                              className="text-xs text-blue-600 hover:underline cursor-pointer"
                            >
                              Xem tất cả chuyên đề
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedCourseFilter('ALL')}
                            className={`px-3 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                              selectedCourseFilter === 'ALL'
                                ? 'bg-slate-900 text-white border-slate-900 font-medium'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            Tất cả môn học
                          </button>
                          {activeSubject.courses.map((course) => {
                            const isCourseActive = selectedCourseFilter === course;
                            return (
                              <button
                                key={course}
                                type="button"
                                onClick={() => setSelectedCourseFilter(course)}
                                className={`px-3 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer text-left ${
                                  isCourseActive
                                    ? 'bg-blue-600 text-white border-blue-600 font-medium'
                                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                                }`}
                              >
                                {course}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Create Custom Topic Form */}
                  {isCreateTopicOpen && (
                    <form
                      onSubmit={(e) => void handleCreateTopic(e)}
                      className="bg-white border border-blue-200 rounded-2xl p-5 flex flex-col gap-3"
                    >
                      <h3 className="text-sm font-semibold text-slate-900">
                        Thêm chuyên đề mới vào {activeSubject.title}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="new-topic-title" className="text-xs font-medium text-slate-700">
                            Tên chuyên đề *
                          </label>
                          <input
                            id="new-topic-title"
                            type="text"
                            required
                            value={newTopicTitle}
                            onChange={(e) => setNewTopicTitle(e.target.value)}
                            placeholder="Vd: Bài tập nâng cao Bất đẳng thức hoặc Đề cương giữa kỳ"
                            className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                          />
                        </div>
                        <div>
                          <label htmlFor="new-topic-level" className="text-xs font-medium text-slate-700">
                            Mức độ / Nhãn
                          </label>
                          <input
                            id="new-topic-level"
                            type="text"
                            value={newTopicLevel}
                            onChange={(e) => setNewTopicLevel(e.target.value)}
                            placeholder="Vd: Nâng cao, Đội tuyển, Đề cương môn..."
                            className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                          />
                        </div>
                      </div>

                      {activeSubject.courses && activeSubject.courses.length > 0 && (
                        <div>
                          <label htmlFor="new-topic-course" className="text-xs font-medium text-slate-700">
                            Thuộc môn học (tùy chọn)
                          </label>
                          <select
                            id="new-topic-course"
                            value={newTopicCourse || (selectedCourseFilter !== 'ALL' ? selectedCourseFilter : '')}
                            onChange={(e) => setNewTopicCourse(e.target.value)}
                            className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                          >
                            <option value="">-- Chung cho toàn ngành --</option>
                            {activeSubject.courses.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div>
                        <label htmlFor="new-topic-summary" className="text-xs font-medium text-slate-700">
                          Mô tả ngắn nội dung chuyên đề
                        </label>
                        <textarea
                          id="new-topic-summary"
                          rows={2}
                          value={newTopicSummary}
                          onChange={(e) => setNewTopicSummary(e.target.value)}
                          placeholder="Tóm tắt phạm vi kiến thức hoặc mục tiêu ôn tập..."
                          className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                        />
                      </div>

                      <div>
                        <label htmlFor="new-topic-kp" className="text-xs font-medium text-slate-700">
                          Các ý trọng tâm (mỗi ý một dòng)
                        </label>
                        <textarea
                          id="new-topic-kp"
                          rows={3}
                          value={newTopicKeyPoints}
                          onChange={(e) => setNewTopicKeyPoints(e.target.value)}
                          placeholder={'Ý trọng tâm 1\nÝ trọng tâm 2'}
                          className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIsCreateTopicOpen(false)}
                          className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="submit"
                          disabled={isCreatingTopic}
                          className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer"
                        >
                          {isCreatingTopic ? 'Đang lưu...' : 'Lưu chuyên đề'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Within-Subject Filter + Pagination Summary */}
                  {subjectTopics.length > 20 && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="relative flex-1">
                        <Search
                          className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <label htmlFor="subject-topic-filter" className="sr-only">
                          Lọc chuyên đề trong môn này
                        </label>
                        <input
                          id="subject-topic-filter"
                          type="text"
                          value={subjectTopicFilter}
                          onChange={(e) => setSubjectTopicFilter(e.target.value)}
                          placeholder={`Lọc nhanh trong ${subjectTopics.length} chuyên đề của mục này...`}
                          className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                        />
                        {subjectTopicFilter && (
                          <button
                            type="button"
                            onClick={() => setSubjectTopicFilter('')}
                            aria-label="Xóa bộ lọc chuyên đề"
                            className="p-1 text-slate-400 hover:text-slate-700 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 tabular-nums shrink-0">
                        Hiển thị {(safeTopicPage - 1) * TOPICS_PER_PAGE + (filteredSubjectTopics.length > 0 ? 1 : 0)}–
                        {Math.min(safeTopicPage * TOPICS_PER_PAGE, filteredSubjectTopics.length)} /{' '}
                        {filteredSubjectTopics.length} chuyên đề
                      </p>
                    </div>
                  )}

                  {/* Clickable Topics List */}
                  {filteredSubjectTopics.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center gap-3">
                      <p className="text-sm font-medium text-slate-900">
                        {subjectTopicFilter.trim()
                          ? `Không tìm thấy chuyên đề nào khớp với “${subjectTopicFilter}”.`
                          : selectedCourseFilter !== 'ALL'
                            ? `Môn "${selectedCourseFilter}" hiện chưa có chuyên đề riêng nào.`
                            : 'Môn học này chưa có chuyên đề nào.'}
                      </p>
                      {!subjectTopicFilter.trim() && (
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedCourseFilter !== 'ALL') {
                              setNewTopicCourse(selectedCourseFilter);
                            }
                            setIsCreateTopicOpen(true);
                          }}
                          className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Tạo chuyên đề cho môn này ngay
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
                        {paginatedSubjectTopics.map((topic, idx) => {
                          const absoluteIdx = (safeTopicPage - 1) * TOPICS_PER_PAGE + idx + 1;
                          const attCount = getTopicAttachmentCount(topic);
                          const linkedExamCount = Array.from(
                            new Set([
                              ...(topicExamLinks[topic.id] ?? []),
                              ...(topic.suggestedExamIds ?? []),
                            ]),
                          ).length;

                          return (
                            <button
                              key={topic.id}
                              type="button"
                              onClick={() => handleSelectTopic(topic)}
                              className="w-full text-left px-5 py-4 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                                    {String(absoluteIdx).padStart(2, '0')}.
                                  </span>
                                  <span className="font-medium text-slate-700">{topic.levelLabel}</span>
                                  {topic.courseName && (
                                    <>
                                      <span>·</span>
                                      <span className="text-blue-700 font-medium">{topic.courseName}</span>
                                    </>
                                  )}
                                </div>
                                <h3 className="text-sm sm:text-base font-semibold text-slate-900 mt-1">
                                  {topic.title}
                                </h3>
                                <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                                  {topic.summary}
                                </p>
                              </div>

                              <div className="flex items-center gap-3 shrink-0 text-xs text-slate-500 tabular-nums">
                                <span>{attCount} tệp</span>
                                <span>·</span>
                                <span>{linkedExamCount} đề thi</span>
                                <span className="text-blue-600 font-medium inline-flex items-center gap-1 ml-1">
                                  Mở chuyên đề
                                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {totalTopicPages > 1 && (
                        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <span className="text-slate-600 tabular-nums">
                            Trang {safeTopicPage} / {totalTopicPages} ({filteredSubjectTopics.length} chuyên đề)
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={safeTopicPage <= 1}
                              onClick={() => setTopicPage((p) => Math.max(1, p - 1))}
                              className="px-3 py-1.5 font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                            >
                              Trang trước
                            </button>
                            <button
                              type="button"
                              disabled={safeTopicPage >= totalTopicPages}
                              onClick={() => setTopicPage((p) => Math.min(totalTopicPages, p + 1))}
                              className="px-3 py-1.5 font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                            >
                              Trang sau
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ) : activeSection ? (
                /* VIEW A: CLICKABLE SUBJECTS / MAJORS / DIVISIONS INSIDE SELECTED SECTION */
                <div className="flex flex-col gap-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-blue-700">{activeSection.subtitle}</p>
                        <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                          {activeSection.title}
                        </h2>
                      </div>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {sectionSubjects.length} mục nội dung · {sectionCounts[activeSection.id] ?? 0} chuyên đề
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{activeSection.description}</p>
                    <div className="border-t border-slate-100 pt-3 text-xs text-slate-600 leading-relaxed">
                      <span className="font-medium text-slate-800">
                        {activeGroup === 'university'
                          ? 'Các ngành đào tạo trong lĩnh vực này: '
                          : activeGroup === 'masters'
                            ? 'Các ngành / chuyên môn Thạc sĩ trong lĩnh vực này: '
                            : activeGroup === 'grades'
                              ? 'Định hướng toàn bộ 22 lĩnh vực ngành nghề: '
                              : 'Trọng tâm chuyên môn: '}
                      </span>
                      <span>{activeSection.careerHighlights.join(' · ')}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {sectionSubjects.map((subject) => {
                      const topicCount = subjectCounts[subject.id] ?? 0;
                      const previewCourses = subject.courses ?? [];

                      return (
                        <button
                          key={subject.id}
                          type="button"
                          onClick={() => handleSelectSubject(subject)}
                          className="text-left bg-white border border-slate-200 hover:border-blue-500 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
                        >
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-blue-700">
                                {subject.subtitle}
                              </span>
                              <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0 whitespace-nowrap">
                                {topicCount} chuyên đề
                              </span>
                            </div>

                            <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900 leading-snug">
                              {subject.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                              {subject.description}
                            </p>

                            {previewCourses.length > 0 && (
                              <div className="border-t border-slate-100 pt-2.5 mt-1">
                                <p className="text-[11px] font-semibold text-slate-700 mb-1">
                                  Các môn học trong ngành ({previewCourses.length} môn):
                                </p>
                                <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                                  {previewCourses.join(' · ')}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs">
                            <span className="text-slate-500">
                              {previewCourses.length > 0
                                ? 'Bấm để xem đủ các môn & chuyên đề'
                                : 'Bấm để xem toàn bộ chuyên đề'}
                            </span>
                            <span className="font-medium text-blue-600 inline-flex items-center gap-1">
                              Mở mục này
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>

      {/* Attachment Preview Modal */}
      {previewAttachment && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notebook-preview-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewAttachment(null);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="notebook-preview-title"
                  className="text-sm sm:text-base font-semibold text-slate-900 truncate"
                >
                  {previewAttachment.title}
                </h2>
                <p className="text-xs text-slate-500 truncate tabular-nums">
                  {previewSectionTitle} · {previewAttachment.fileName} ·{' '}
                  {formatFileSize(previewAttachment.sizeBytes)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    void handleDownloadAttachment(
                      previewAttachment,
                      previewSectionTitle,
                      previewTopicTitle,
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Tải về
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewAttachment(null)}
                  aria-label="Đóng cửa sổ xem tài liệu Thư viện tài liệu"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
              <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 p-5 overflow-y-auto bg-slate-50/70 flex flex-col gap-4">
                <div>
                  <p className="text-xs font-medium text-blue-700">Thông tin tài liệu</p>
                  <h3 className="text-base font-semibold text-slate-900 mt-1">
                    {previewAttachment.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {previewAttachment.summary}
                  </p>
                </div>

                {previewAttachment.keyPoints.length > 0 && (
                  <div className="border-t border-slate-200 pt-4">
                    <p className="text-xs font-semibold text-slate-700 mb-2">
                      Mục lục kiến thức trọng tâm
                    </p>
                    <ul className="flex flex-col gap-2 text-xs text-slate-700">
                      {previewAttachment.keyPoints.map((kp, idx) => (
                        <li key={`${previewAttachment.id}-kp-${idx}`} className="flex items-start gap-2">
                          <span className="font-mono text-blue-700 font-semibold tabular-nums">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="lg:col-span-8 bg-slate-100 h-full min-h-[320px] overflow-y-auto p-5 sm:p-8">
                {previewAttachment.isBuiltIn ? (
                  <article className="max-w-[680px] mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-10 flex flex-col gap-5">
                    <div className="border-b border-slate-200 pb-4 flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-mono font-medium text-slate-500">
                          FolioNote · {previewAttachment.fileType === 'pdf' ? 'Tài liệu PDF' : 'Tài liệu Document'}
                        </p>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1.5">
                          {previewAttachment.title}
                        </h3>
                      </div>
                      <span
                        className={`px-2 py-0.5 text-xs font-mono font-semibold rounded border ${
                          previewAttachment.fileType === 'pdf'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {previewAttachment.extension.replace('.', '').toUpperCase()}
                      </span>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                      <div>
                        <dt className="text-slate-500">Phân khu</dt>
                        <dd className="font-medium text-slate-900 mt-0.5">{previewSectionTitle}</dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Chuyên đề</dt>
                        <dd className="font-medium text-slate-900 mt-0.5">{previewTopicTitle}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-slate-500">Tên tệp tải về</dt>
                        <dd className="font-mono text-slate-800 mt-0.5 break-all">
                          {previewAttachment.fileName}
                        </dd>
                      </div>
                    </dl>

                    <div>
                      <h4 className="text-xs font-semibold text-slate-700 mb-1.5">
                        Nội dung tóm tắt chuyên đề
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {previewAttachment.summary}
                      </p>
                    </div>

                    {previewAttachment.keyPoints.length > 0 && (
                      <div className="border-t border-slate-100 pt-4">
                        <h4 className="text-xs font-semibold text-slate-700 mb-3">
                          Các phần kiến thức trong tài liệu
                        </h4>
                        <ol className="flex flex-col gap-2.5 text-sm text-slate-800">
                          {previewAttachment.keyPoints.map((kp, idx) => (
                            <li
                              key={`${previewAttachment.id}-doc-${idx}`}
                              className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                            >
                              <span className="font-mono text-xs font-semibold text-blue-700 pt-0.5 tabular-nums">
                                {String(idx + 1).padStart(2, '0')}.
                              </span>
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {previewAttachment.teachingGuide && (
                      <div className="border-t border-slate-200 pt-5 flex flex-col gap-4">
                        <h4 className="text-sm font-semibold text-slate-900">
                          Đề cương Giảng dạy &amp; Hệ thống Kiến thức Chi tiết
                        </h4>

                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col gap-1.5">
                          <h5 className="text-xs font-semibold text-slate-900">
                            1. Kiến thức nền tảng &amp; Chuẩn bị
                          </h5>
                          <ul className="flex flex-col gap-1 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                            {previewAttachment.teachingGuide.prerequisites.map((item, idx) => (
                              <li key={`${previewAttachment.id}-pre-${idx}`}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col gap-1.5">
                          <h5 className="text-xs font-semibold text-slate-900">
                            2. Hệ thống Định lý, Công thức &amp; Lý thuyết cốt lõi
                          </h5>
                          <ol className="flex flex-col gap-1 text-xs text-slate-700 leading-relaxed list-decimal pl-4">
                            {previewAttachment.teachingGuide.theoremsAndFormulas.map((item, idx) => (
                              <li key={`${previewAttachment.id}-thm-${idx}`}>{item}</li>
                            ))}
                          </ol>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col gap-1.5">
                          <h5 className="text-xs font-semibold text-slate-900">
                            3. Phân dạng Bài tập Giảng dạy trên lớp
                          </h5>
                          <ol className="flex flex-col gap-1 text-xs text-slate-700 leading-relaxed list-decimal pl-4">
                            {previewAttachment.teachingGuide.problemTypes.map((item, idx) => (
                              <li key={`${previewAttachment.id}-prob-${idx}`}>{item}</li>
                            ))}
                          </ol>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col gap-1.5">
                          <h5 className="text-xs font-semibold text-slate-900">
                            4. Lưu ý Sư phạm &amp; Sai lầm học sinh thường gặp
                          </h5>
                          <ul className="flex flex-col gap-1 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                            {previewAttachment.teachingGuide.pedagogicalNotes.map((item, idx) => (
                              <li key={`${previewAttachment.id}-ped-${idx}`}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </article>
                ) : previewAttachment.fileType === 'pdf' ||
                  previewAttachment.extension === '.txt' ||
                  previewAttachment.extension === '.md' ? (
                  isLoadingPreview || !previewBlobUrl ? (
                    <div className="w-full h-full min-h-[420px] rounded-xl border border-slate-200 bg-white flex items-center justify-center text-sm text-slate-500">
                      Đang tải bản xem trước tài liệu...
                    </div>
                  ) : (
                    <iframe
                      title={previewAttachment.title}
                      src={previewBlobUrl}
                      className="w-full h-full min-h-[420px] rounded-xl border border-slate-200 bg-white"
                    />
                  )
                ) : (
                  <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center flex flex-col items-center gap-3 my-8">
                    <FileText className="w-8 h-8 text-blue-600" aria-hidden="true" />
                    <p className="text-sm font-semibold text-slate-900">
                      Tệp định dạng {previewAttachment.extension.toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-600">
                      Trình duyệt không hỗ trợ hiển thị trực tiếp định dạng Office này. Bạn hãy bấm nút “Tải về” ở góc trên để mở tệp trên máy.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
