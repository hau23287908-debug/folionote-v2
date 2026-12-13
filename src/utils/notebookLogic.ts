import type {
  NotebookAttachment,
  NotebookGroupId,
  NotebookSection,
  NotebookSubject,
  NotebookTopic,
} from '../types/app';

export function normalizeVietnameseText(input: string): string {
  // Fast path avoids Unicode NFD allocations for pure ASCII strings
  if (/^[\x00-\x7F]*$/.test(input)) {
    return input.toLowerCase().trim();
  }
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function getSectionsByGroup(
  sections: NotebookSection[],
  group: NotebookGroupId,
): NotebookSection[] {
  return sections.filter((section) => section.group === group);
}

export function getSubjectsBySection(
  subjects: NotebookSubject[],
  sectionId: string,
): NotebookSubject[] {
  return subjects.filter((subject) => subject.sectionId === sectionId);
}

export function getTopicsBySubject(
  topics: NotebookTopic[],
  subjectId: string,
  courseFilter?: string,
): NotebookTopic[] {
  const bySubject = topics.filter((topic) => topic.subjectId === subjectId);
  if (!courseFilter || courseFilter === 'ALL') {
    return bySubject;
  }
  const normalizedCourse = normalizeVietnameseText(courseFilter);
  return bySubject.filter((topic) => {
    if (!topic.courseName) return false;
    return normalizeVietnameseText(topic.courseName) === normalizedCourse;
  });
}

export function getAttachmentsByTopic(
  attachments: NotebookAttachment[],
  topicId: string,
): NotebookAttachment[] {
  return attachments.filter((att) => att.topicId === topicId);
}

export function countTopicsBySection(
  topics: NotebookTopic[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const topic of topics) {
    counts[topic.sectionId] = (counts[topic.sectionId] ?? 0) + 1;
  }
  return counts;
}

export function countTopicsBySubject(
  topics: NotebookTopic[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const topic of topics) {
    counts[topic.subjectId] = (counts[topic.subjectId] ?? 0) + 1;
  }
  return counts;
}

export function countTopicsByGroup(
  topics: NotebookTopic[],
): Record<NotebookGroupId, number> {
  const counts: Record<NotebookGroupId, number> = {
    grades: 0,
    chuyen_cap2: 0,
    chuyen_cap3: 0,
    university: 0,
    olympiad_uni: 0,
    masters: 0,
  };
  for (const topic of topics) {
    counts[topic.group] = (counts[topic.group] ?? 0) + 1;
  }
  return counts;
}

export function buildTopicSearchIndex(
  sections: NotebookSection[],
  subjects: NotebookSubject[],
  topics: NotebookTopic[],
): Map<string, string> {
  const sectionMap = new Map<string, NotebookSection>();
  for (const s of sections) sectionMap.set(s.id, s);
  const subjectMap = new Map<string, NotebookSubject>();
  for (const subj of subjects) subjectMap.set(subj.id, subj);

  const index = new Map<string, string>();
  for (const topic of topics) {
    const section = sectionMap.get(topic.sectionId);
    const subject = subjectMap.get(topic.subjectId);
    index.set(
      topic.id,
      normalizeVietnameseText(
        [
          topic.title,
          topic.levelLabel,
          topic.courseName ?? '',
          topic.summary,
          ...topic.keyPoints,
          subject?.title ?? '',
          section?.title ?? '',
        ].join(' '),
      ),
    );
  }
  return index;
}

export function buildGroupTopicSearchIndex(
  sections: NotebookSection[],
  subjects: NotebookSubject[],
  topics: NotebookTopic[],
  group: NotebookGroupId,
): Map<string, string> {
  const groupTopics = topics.filter((t) => t.group === group);
  return buildTopicSearchIndex(sections, subjects, groupTopics);
}

export function searchNotebookItems(
  sections: NotebookSection[],
  subjects: NotebookSubject[],
  topics: NotebookTopic[],
  options: {
    group: NotebookGroupId;
    sectionId?: string;
    query: string;
    topicSearchIndex?: Map<string, string>;
  },
): {
  subjects: NotebookSubject[];
  topics: NotebookTopic[];
} {
  const rawQuery = normalizeVietnameseText(options.query);
  // Support user searching ICBC -> ICPC alias cleanly
  const queryAliases =
    rawQuery === 'icbc' ? ['icbc', 'icpc'] : rawQuery ? [rawQuery] : [];

  const sectionMap = new Map<string, NotebookSection>();
  for (const s of sections) {
    sectionMap.set(s.id, s);
  }

  const subjectMap = new Map<string, NotebookSubject>();
  for (const subj of subjects) {
    subjectMap.set(subj.id, subj);
  }

  const sectionMatches = (sectionId: string) =>
    !options.sectionId || options.sectionId === 'ALL' || sectionId === options.sectionId;

  const matchedSubjects = subjects.filter((subject) => {
    if (subject.group !== options.group) return false;
    if (!sectionMatches(subject.sectionId)) return false;
    if (queryAliases.length === 0) return true;

    const section = sectionMap.get(subject.sectionId);
    const haystack = normalizeVietnameseText(
      [
        subject.title,
        subject.subtitle,
        subject.description,
        ...(subject.courses ?? []),
        section?.title ?? '',
        section?.subtitle ?? '',
      ].join(' '),
    );
    return queryAliases.some((alias) => haystack.includes(alias));
  });

  const matchedTopics: NotebookTopic[] = [];
  for (const topic of topics) {
    if (topic.group !== options.group) continue;
    if (!sectionMatches(topic.sectionId)) continue;
    if (queryAliases.length === 0) {
      matchedTopics.push(topic);
      continue;
    }

    let haystack = options.topicSearchIndex?.get(topic.id);
    if (!haystack) {
      const section = sectionMap.get(topic.sectionId);
      const subject = subjectMap.get(topic.subjectId);
      haystack = normalizeVietnameseText(
        [
          topic.title,
          topic.levelLabel,
          topic.courseName ?? '',
          topic.summary,
          ...topic.keyPoints,
          subject?.title ?? '',
          section?.title ?? '',
        ].join(' '),
      );
    }
    if (queryAliases.some((alias) => haystack.includes(alias))) {
      matchedTopics.push(topic);
    }
  }

  return {
    subjects: matchedSubjects,
    topics: matchedTopics,
  };
}

export function buildAttachmentUrl(
  attachment: NotebookAttachment,
  sectionTitle: string,
  topicTitle: string,
  download = false,
): string {
  if (!attachment.isBuiltIn) {
    return `/api/notebook/files/${encodeURIComponent(attachment.id)}${download ? '?download=1' : ''}`;
  }

  const params = new URLSearchParams({
    title: attachment.title,
    section: sectionTitle,
    topic: topicTitle,
    fileName: attachment.fileName,
    summary: attachment.summary,
    keyPoints: attachment.keyPoints.join(' | '),
  });
  if (download) {
    params.set('download', '1');
  }

  if (attachment.fileType === 'pdf') {
    return `/api/notebook/catalog-pdf/${encodeURIComponent(attachment.id)}?${params.toString()}`;
  }
  return `/api/notebook/catalog-doc/${encodeURIComponent(attachment.id)}?${params.toString()}`;
}
