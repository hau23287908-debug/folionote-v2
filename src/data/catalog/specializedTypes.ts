export interface SpecSubjectBlock {
  title: string;
  subtitle: string;
  description: string;
  topics: Array<{
    title: string;
    levelLabel: string;
    summary: string;
    keyPoints: string[];
    suggestedExamIds?: string[];
  }>;
}

export interface SpecSectionDef {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  subjects: SpecSubjectBlock[];
}
