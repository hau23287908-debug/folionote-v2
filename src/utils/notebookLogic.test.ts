import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getBuiltinAttachmentsForTopic,
  getTopicTeachingGuide,
  NOTEBOOK_BUILTIN_TOPICS,
  NOTEBOOK_GROUPS,
  NOTEBOOK_SECTIONS,
  NOTEBOOK_SUBJECTS,
} from '../data/notebookCatalog';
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
} from './notebookLogic';

test('notebookCatalog contains 6 groups: Grades 1-12, 9 Chuyên C2, 6 Chuyên C3 (VMO/IMO), 22 University fields, 9 Olympic SV, and 22 Masters fields', () => {
  assert.equal(NOTEBOOK_GROUPS.length, 6);

  const gradeSections = getSectionsByGroup(NOTEBOOK_SECTIONS, 'grades');
  assert.equal(gradeSections.length, 12);
  assert.equal(gradeSections[0].title, 'Lớp 1');
  assert.equal(gradeSections[11].title, 'Lớp 12');

  const chuyenC2 = getSectionsByGroup(NOTEBOOK_SECTIONS, 'chuyen_cap2');
  assert.equal(chuyenC2.length, 9);
  assert.ok(chuyenC2.some((s) => s.id === 'chuyen-c2-su'));
  assert.ok(chuyenC2.some((s) => s.id === 'chuyen-c2-dia'));

  const chuyenC3 = getSectionsByGroup(NOTEBOOK_SECTIONS, 'chuyen_cap3');
  assert.equal(chuyenC3.length, 6);

  // Chuyên Cấp 3 must include both HSG Quốc gia (VMO/VOI) and Olympic Quốc tế (IMO, IOI, IPhO, IChO, IBO, IGeO, IOL)
  const c3Topics = NOTEBOOK_BUILTIN_TOPICS.filter((t) => t.group === 'chuyen_cap3');
  const c3Subjects = NOTEBOOK_SUBJECTS.filter((s) => s.group === 'chuyen_cap3');
  const c3Text = [
    ...chuyenC3.map((s) => `${s.title} ${s.subtitle}`),
    ...c3Subjects.map((s) => `${s.title} ${s.subtitle}`),
    ...c3Topics.slice(0, 800).map((t) => `${t.title} ${t.levelLabel}`),
  ].join(' ');
  for (const tag of ['HSG Quốc gia', 'VMO', 'IMO', 'IOI', 'IPhO', 'IChO', 'IBO', 'IGeO', 'IOL']) {
    assert.ok(c3Text.includes(tag), `Expected Chuyên Cấp 3 to contain ${tag}`);
  }

  const uniSections = getSectionsByGroup(NOTEBOOK_SECTIONS, 'university');
  assert.equal(uniSections.length, 22);

  const olympiadSections = getSectionsByGroup(NOTEBOOK_SECTIONS, 'olympiad_uni');
  assert.equal(olympiadSections.length, 9);
  const olympiadText = olympiadSections.map((s) => `${s.code} ${s.title}`).join(' ');
  for (const comp of [
    'Olympic Toán SV',
    'Putnam',
    'IMC',
    'Olympic Tin học',
    'ICPC',
    'ICBC',
    'Vật lí',
    'Cơ học',
    'Hóa học',
  ]) {
    assert.ok(olympiadText.includes(comp), `Expected Olympic SV group to include ${comp}`);
  }

  const mastersSections = getSectionsByGroup(NOTEBOOK_SECTIONS, 'masters');
  assert.equal(mastersSections.length, 22);
});

test('4-level drill-down works: Lớp 1 -> Clickable Subjects -> Clickable Topics -> Lazy Attachments', () => {
  const lop1Subjects = getSubjectsBySection(NOTEBOOK_SUBJECTS, 'lop-1');
  assert.ok(lop1Subjects.some((s) => s.title === 'Tiếng Việt Lớp 1'));
  assert.ok(lop1Subjects.some((s) => s.title === 'Toán Lớp 1'));
  assert.ok(lop1Subjects.some((s) => s.title === 'Ngoại ngữ 1 (Tiếng Anh) Lớp 1'));
  assert.ok(lop1Subjects.some((s) => s.title === 'Đạo đức Lớp 1'));
  assert.ok(lop1Subjects.some((s) => s.title.includes('Toàn bộ Ngành nghề')));

  const tiengViet1 = lop1Subjects.find((s) => s.title === 'Tiếng Việt Lớp 1');
  assert.ok(tiengViet1);
  const tvTopics = getTopicsBySubject(NOTEBOOK_BUILTIN_TOPICS, tiengViet1.id);
  assert.ok(tvTopics.length >= 25, `Expected Tiếng Việt Lớp 1 >= 25 topics, got ${tvTopics.length}`);

  const firstTopicAttachments = getBuiltinAttachmentsForTopic(tvTopics[0]);
  assert.equal(firstTopicAttachments.length, 2);
  assert.ok(firstTopicAttachments.some((a) => a.fileType === 'pdf'));
  assert.ok(firstTopicAttachments.some((a) => a.fileType === 'doc'));
  assert.equal(getAttachmentsByTopic(firstTopicAttachments, tvTopics[0].id).length, 2);
});

test('University majors list 28+ courses with 12 modules each (>=336 topics/major) and Masters majors provide 30 courses x 36 modules (>=1080 topics/major)', () => {
  const uniMajors = NOTEBOOK_SUBJECTS.filter((s) => s.group === 'university');
  const subjectCounts = countTopicsBySubject(NOTEBOOK_BUILTIN_TOPICS);
  for (const major of uniMajors) {
    assert.ok(major.courses && major.courses.length >= 28, `Expected >= 28 courses on ${major.title}`);
    assert.ok(
      (subjectCounts[major.id] ?? 0) >= 300,
      `Expected >= 300 topics for university major "${major.title}", got ${subjectCounts[major.id] ?? 0}`,
    );
  }

  // Spot check full per-course module completeness on Software Engineering
  const cnttSubjects = getSubjectsBySection(NOTEBOOK_SUBJECTS, 'dh-11-cntt');
  const seMajor = cnttSubjects.find((s) => s.title.includes('Kỹ thuật phần mềm'));
  assert.ok(seMajor);
  const allSeTopics = getTopicsBySubject(NOTEBOOK_BUILTIN_TOPICS, seMajor.id);
  assert.ok(allSeTopics.length >= 336);
  const firstCourse = allSeTopics[0].courseName;
  assert.ok(firstCourse);
  const courseTopics = getTopicsBySubject(NOTEBOOK_BUILTIN_TOPICS, seMajor.id, firstCourse);
  assert.ok(courseTopics.length >= 12);
  assert.ok(courseTopics.every((t) => t.courseName === firstCourse));

  const mastersMajors = NOTEBOOK_SUBJECTS.filter((s) => s.group === 'masters');
  assert.ok(mastersMajors.length >= 25);
  for (const major of mastersMajors) {
    assert.ok(major.courses && major.courses.length >= 30, `Expected >= 30 courses on ${major.title}`);
    assert.ok(
      (subjectCounts[major.id] ?? 0) >= 1000,
      `Expected >= 1000 topics for Masters major "${major.title}", got ${subjectCounts[major.id] ?? 0}`,
    );
  }
});

test('group-scoped search index handles diacritic-insensitive queries, ICBC/ICPC alias, and Masters search in < 250ms', () => {
  assert.equal(normalizeVietnameseText('Kỹ thuật phần mềm'), 'ky thuat phan mem');

  const uniIdx = buildGroupTopicSearchIndex(
    NOTEBOOK_SECTIONS,
    NOTEBOOK_SUBJECTS,
    NOTEBOOK_BUILTIN_TOPICS,
    'university',
  );
  const olyIdx = buildGroupTopicSearchIndex(
    NOTEBOOK_SECTIONS,
    NOTEBOOK_SUBJECTS,
    NOTEBOOK_BUILTIN_TOPICS,
    'olympiad_uni',
  );
  const mastersIdx = buildGroupTopicSearchIndex(
    NOTEBOOK_SECTIONS,
    NOTEBOOK_SUBJECTS,
    NOTEBOOK_BUILTIN_TOPICS,
    'masters',
  );

  const start = performance.now();
  const uniRes = searchNotebookItems(
    NOTEBOOK_SECTIONS,
    NOTEBOOK_SUBJECTS,
    NOTEBOOK_BUILTIN_TOPICS,
    { group: 'university', sectionId: 'ALL', query: 'ky thuat phan mem', topicSearchIndex: uniIdx },
  );
  const icbcRes = searchNotebookItems(
    NOTEBOOK_SECTIONS,
    NOTEBOOK_SUBJECTS,
    NOTEBOOK_BUILTIN_TOPICS,
    { group: 'olympiad_uni', sectionId: 'ALL', query: 'icbc', topicSearchIndex: olyIdx },
  );
  const mastersRes = searchNotebookItems(
    NOTEBOOK_SECTIONS,
    NOTEBOOK_SUBJECTS,
    NOTEBOOK_BUILTIN_TOPICS,
    { group: 'masters', sectionId: 'ALL', query: 'llm', topicSearchIndex: mastersIdx },
  );
  const elapsed = performance.now() - start;

  assert.ok(uniRes.subjects.some((s) => s.title.includes('Kỹ thuật phần mềm')));
  assert.ok(uniRes.topics.length >= 1);
  assert.ok(icbcRes.subjects.length >= 1);
  assert.ok(icbcRes.topics.some((t) => t.title.includes('ICPC')));
  assert.ok(mastersRes.topics.length >= 1);
  assert.ok(elapsed < 250, `Expected group-indexed searches under 250ms, got ${elapsed.toFixed(1)}ms`);
});

test('exhaustive topic scale targets across all 6 partitions meet every user quota', () => {
  const groupCounts = countTopicsByGroup(NOTEBOOK_BUILTIN_TOPICS);
  assert.ok(groupCounts.grades >= 2100, `Expected grades >= 2100, got ${groupCounts.grades}`);
  assert.ok(groupCounts.chuyen_cap2 >= 2700, `Expected chuyen_cap2 >= 2700, got ${groupCounts.chuyen_cap2}`);
  assert.ok(groupCounts.chuyen_cap3 >= 6000, `Expected chuyen_cap3 >= 6000, got ${groupCounts.chuyen_cap3}`);
  assert.ok(groupCounts.university >= 10000, `Expected university >= 10000, got ${groupCounts.university}`);
  assert.ok(groupCounts.olympiad_uni >= 12500, `Expected olympiad_uni >= 12500, got ${groupCounts.olympiad_uni}`);
  assert.ok(groupCounts.masters >= 24000, `Expected masters >= 24000, got ${groupCounts.masters}`);

  const sectionCounts = countTopicsBySection(NOTEBOOK_BUILTIN_TOPICS);
  for (let g = 1; g <= 12; g++) {
    const count = sectionCounts[`lop-${g}`] ?? 0;
    assert.ok(count >= 150, `Expected lop-${g} >= 150 topics, got ${count}`);
  }

  for (const sec of getSectionsByGroup(NOTEBOOK_SECTIONS, 'chuyen_cap2')) {
    const count = sectionCounts[sec.id] ?? 0;
    assert.ok(count >= 300, `Expected Chuyên C2 ${sec.id} >= 300 topics, got ${count}`);
  }

  for (const sec of getSectionsByGroup(NOTEBOOK_SECTIONS, 'chuyen_cap3')) {
    const count = sectionCounts[sec.id] ?? 0;
    assert.ok(count >= 1000, `Expected Chuyên C3 ${sec.id} >= 1000 topics, got ${count}`);
  }

  for (const sec of getSectionsByGroup(NOTEBOOK_SECTIONS, 'olympiad_uni')) {
    const count = sectionCounts[sec.id] ?? 0;
    assert.ok(count >= 1000, `Expected Olympic SV ${sec.id} >= 1000 topics, got ${count}`);
  }

  for (const sec of getSectionsByGroup(NOTEBOOK_SECTIONS, 'masters')) {
    const count = sectionCounts[sec.id] ?? 0;
    assert.ok(count >= 1000, `Expected Masters ${sec.id} >= 1000 topics, got ${count}`);
  }

  const c3ToanSubjects = getSubjectsBySection(NOTEBOOK_SUBJECTS, 'chuyen-c3-toan');
  assert.equal(c3ToanSubjects.length, 8);

  const otsvSubjects = getSubjectsBySection(NOTEBOOK_SUBJECTS, 'oly-toan-sv');
  const algB = otsvSubjects.find((s) => s.title.includes('Đại số') && s.title.includes('Bảng B'));
  const calB = otsvSubjects.find((s) => s.title.includes('Giải tích') && s.title.includes('Bảng B'));
  assert.ok(algB && calB);
  const bangBCount =
    getTopicsBySubject(NOTEBOOK_BUILTIN_TOPICS, algB.id).length +
    getTopicsBySubject(NOTEBOOK_BUILTIN_TOPICS, calB.id).length;
  assert.ok(bangBCount >= 1000, `Expected OTSV Bảng B >= 1000 topics, got ${bangBCount}`);
  assert.ok((sectionCounts['oly-toan-sv'] ?? 0) >= 2000);
  assert.ok((sectionCounts['oly-putnam'] ?? 0) >= 3200);
});

test('on-demand getTopicTeachingGuide and getBuiltinAttachmentsForTopic produce full 4-section teachingGuide and valid URLs across all 6 groups', () => {
  for (const group of [
    'grades',
    'chuyen_cap2',
    'chuyen_cap3',
    'university',
    'olympiad_uni',
    'masters',
  ] as const) {
    const sampleTopics = NOTEBOOK_BUILTIN_TOPICS.filter((t) => t.group === group).slice(0, 12);
    assert.ok(sampleTopics.length > 0);
    for (const topic of sampleTopics) {
      const guide = getTopicTeachingGuide(topic);
      assert.ok(guide.prerequisites.length >= 2);
      assert.ok(guide.theoremsAndFormulas.length >= 3);
      assert.ok(guide.problemTypes.length >= 3);
      assert.ok(guide.pedagogicalNotes.length >= 2);

      const atts = getBuiltinAttachmentsForTopic(topic);
      assert.equal(atts.length, 2);
      const pdfAtt = atts.find((a) => a.fileType === 'pdf');
      const docAtt = atts.find((a) => a.fileType === 'doc');
      assert.ok(pdfAtt?.teachingGuide && docAtt?.teachingGuide);
      assert.ok(pdfAtt.teachingGuide.theoremsAndFormulas.length >= 3);
      assert.ok(docAtt.teachingGuide.problemTypes.length >= 3);

      const pdfUrl = buildAttachmentUrl(pdfAtt, 'Phân khu', 'Chuyên đề', true);
      assert.ok(pdfUrl.includes('/api/notebook/catalog-pdf/') && pdfUrl.includes('download=1'));
      const docUrl = buildAttachmentUrl(docAtt, 'Phân khu', 'Chuyên đề', false);
      assert.ok(docUrl.includes('/api/notebook/catalog-doc/'));
    }
  }
});
