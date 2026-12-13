export interface GeneratedTopicItem {
  title: string;
  levelLabel: string;
  summary: string;
  keyPoints: string[];
  suggestedExamIds?: string[];
}

export interface CurriculumMatrixBlock {
  codePrefix: string;
  levelLabel: string;
  concepts: Array<{
    name: string;
    formula: string;
    context: string;
  }>;
  pedagogicalTracks: Array<{
    angle: string;
    focusSummary: string;
    skillPoint: string;
    pitfallPoint: string;
  }>;
}

/**
 * Generates granular, strictly non-duplicate topics by crossing real subject concepts
 * with concrete pedagogical angles (each combination gets domain-specific formulas & traps).
 */
export function expandCurriculumMatrix(
  blocks: CurriculumMatrixBlock[],
  existingTopics: GeneratedTopicItem[] = [],
): GeneratedTopicItem[] {
  const seenTitles = new Set<string>(existingTopics.map((t) => t.title.trim().toLowerCase()));
  const result: GeneratedTopicItem[] = [...existingTopics];

  let counter = existingTopics.length + 1;
  for (const block of blocks) {
    for (const concept of block.concepts) {
      for (const track of block.pedagogicalTracks) {
        const indexTag = String(counter).padStart(3, '0');
        const title = `${block.codePrefix} ${indexTag}: ${concept.name} — ${track.angle}`;
        const key = title.toLowerCase();
        if (seenTitles.has(key)) continue;
        seenTitles.add(key);

        result.push({
          title,
          levelLabel: block.levelLabel,
          summary: `${track.focusSummary} Trọng tâm vào ${concept.name} (${concept.context}).`,
          keyPoints: [
            `Cốt lõi & công thức: ${concept.formula}`,
            `Ngữ cảnh áp dụng: ${concept.context}`,
            `Kỹ năng trọng tâm: ${track.skillPoint}`,
            `Phân tích dạng bài & điều kiện biên của ${concept.name}`,
            `Lưu ý tránh sai lầm: ${track.pitfallPoint}`,
          ],
        });
        counter++;
      }
    }
  }

  return result;
}
