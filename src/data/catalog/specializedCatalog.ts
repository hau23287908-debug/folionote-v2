import type {
  NotebookSection,
  NotebookSubject,
  NotebookTopic,
} from '../../types/app';
import { slugifyVi } from './helpers';
import { CHUYEN_CAP2_DEFS } from './specializedCap2';
import { enrichSpecializedCap3Defs } from './specializedCap3Expansion';
import { CHUYEN_CAP3_SCIENCES_DEFS } from './specializedCap3Sciences';
import { CHUYEN_CAP3_TOAN_DEF } from './specializedCap3Toan';
import type { SpecSectionDef } from './specializedTypes';

// ============================================================================
// DANH SÁCH RIÊNG BIỆT: CHUYÊN CẤP 3 (HSG QUỐC GIA VMO/VOI & ĐỘI TUYỂN QUỐC TẾ IMO/IOI/IPhO/IChO/IBO)
// ============================================================================
const CHUYEN_CAP3_DEFS: SpecSectionDef[] = enrichSpecializedCap3Defs(
  CHUYEN_CAP3_TOAN_DEF,
  CHUYEN_CAP3_SCIENCES_DEFS,
);

export function buildSpecializedCatalog(): {
  sections: NotebookSection[];
  subjects: NotebookSubject[];
  topics: NotebookTopic[];
} {
  const sections: NotebookSection[] = [];
  const subjects: NotebookSubject[] = [];
  const topics: NotebookTopic[] = [];

  const ingest = (
    defs: SpecSectionDef[],
    group: 'chuyen_cap2' | 'chuyen_cap3',
  ) => {
    for (const def of defs) {
      sections.push({
        id: def.id,
        group,
        code: def.code,
        title: def.title,
        subtitle: def.subtitle,
        description: def.description,
        careerHighlights: def.highlights,
      });

      for (let sIdx = 0; sIdx < def.subjects.length; sIdx++) {
        const sub = def.subjects[sIdx];
        const subjectId = `${def.id}-sub-${sIdx + 1}-${slugifyVi(sub.title).slice(0, 20)}`;

        subjects.push({
          id: subjectId,
          sectionId: def.id,
          group,
          title: sub.title,
          subtitle: sub.subtitle,
          description: sub.description,
          badgeText: `${sub.topics.length} chuyên đề`,
        });

        for (let tIdx = 0; tIdx < sub.topics.length; tIdx++) {
          const top = sub.topics[tIdx];
          topics.push({
            id: `${subjectId}-top-${tIdx + 1}`,
            subjectId,
            sectionId: def.id,
            group,
            title: top.title,
            levelLabel: top.levelLabel,
            summary: top.summary,
            keyPoints: top.keyPoints,
            suggestedExamIds: top.suggestedExamIds,
            isBuiltIn: true,
          });
        }
      }
    }
  };

  ingest(CHUYEN_CAP2_DEFS, 'chuyen_cap2');
  ingest(CHUYEN_CAP3_DEFS, 'chuyen_cap3');

  return { sections, subjects, topics };
}
