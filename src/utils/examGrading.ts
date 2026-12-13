import type {
  Exam,
  ExamAttempt,
  ExamQuestion,
  QuestionAttemptDetail,
  QuestionSubmissionPayload,
  QuestionType,
  TrueFalseSubItem,
} from '../types/app.ts';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function getQuestionType(question: Pick<ExamQuestion, 'loai_cau_hoi'>): QuestionType {
  const t = question.loai_cau_hoi;
  if (t === 'dung_sai' || t === 'tra_loi_ngan' || t === 'tu_luan') {
    return t;
  }
  return 'trac_nghiem';
}

export function getQuestionMaxPoints(question: Pick<ExamQuestion, 'loai_cau_hoi' | 'maxPoints'>): number {
  const type = getQuestionType(question);
  if (type === 'dung_sai') return 1;
  const raw = Number(question.maxPoints);
  if (Number.isFinite(raw) && raw > 0) {
    return round2(Math.min(100, raw));
  }
  return 1;
}

/**
 * Progressive scoring rule for Dạng 2 (Trắc nghiệm Đúng/Sai):
 * 1 ý đúng = 0.1đ, 2 ý đúng = 0.25đ, 3 ý đúng = 0.5đ, 4 ý đúng = 1.0đ, 0 ý = 0đ.
 */
export function calculateTrueFalsePoints(correctCount: number): number {
  if (correctCount <= 0) return 0;
  if (correctCount === 1) return 0.1;
  if (correctCount === 2) return 0.25;
  if (correctCount === 3) return 0.5;
  return 1.0;
}

/**
 * Normalizes short answers for Dạng 3 (Trả lời ngắn):
 * trims outer whitespace, removes extra spaces, converts comma decimals to periods.
 */
export function normalizeShortAnswer(raw: string): string {
  return String(raw ?? '')
    .trim()
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .toLowerCase();
}

export function isShortAnswerMatch(submitted: string, expectedSpec: string): boolean {
  const normSubmitted = normalizeShortAnswer(submitted);
  if (!normSubmitted) return false;
  const acceptedList = String(expectedSpec ?? '')
    .split('|')
    .map((item) => normalizeShortAnswer(item))
    .filter(Boolean);
  return acceptedList.some((expected) => normSubmitted === expected);
}

export function sanitizeImageUrl(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const clean = url.trim();
  if (!clean) return undefined;
  if (clean.startsWith('/api/media/images/')) return clean;
  try {
    const parsed = new URL(clean);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return clean;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function computeSectionScoresFromDetails(details: QuestionAttemptDetail[]): {
  mcScore: number;
  tfScore: number;
  shortScore: number;
  essayScore: number;
} {
  let mcScore = 0;
  let tfScore = 0;
  let shortScore = 0;
  let essayScore = 0;
  for (const d of details) {
    const pts = Number(d.earnedPoints) || 0;
    if (d.loai_cau_hoi === 'dung_sai') tfScore += pts;
    else if (d.loai_cau_hoi === 'tra_loi_ngan') shortScore += pts;
    else if (d.loai_cau_hoi === 'tu_luan') essayScore += pts;
    else mcScore += pts;
  }
  return {
    mcScore: round2(mcScore),
    tfScore: round2(tfScore),
    shortScore: round2(shortScore),
    essayScore: round2(essayScore),
  };
}

export function gradeExamSubmission(
  exam: Pick<Exam, 'questions'>,
  answers: Record<string, string | QuestionSubmissionPayload>,
): {
  score: number;
  total: number;
  percentage: number;
  mcScore: number;
  tfScore: number;
  shortScore: number;
  essayScore: number;
  hasPendingManual: boolean;
  details: QuestionAttemptDetail[];
} {
  if (!exam.questions || exam.questions.length === 0) {
    return {
      score: 0,
      total: 0,
      percentage: 0,
      mcScore: 0,
      tfScore: 0,
      shortScore: 0,
      essayScore: 0,
      hasPendingManual: false,
      details: [],
    };
  }

  let sumEarned = 0;
  let sumMax = 0;
  let hasPendingManual = false;

  const details: QuestionAttemptDetail[] = exam.questions.map((q) => {
    const type = getQuestionType(q);
    const maxPoints = getQuestionMaxPoints(q);
    sumMax += maxPoints;

    const rawAnswer = answers?.[q.id];
    const payload: QuestionSubmissionPayload =
      typeof rawAnswer === 'string'
        ? { selectedOptionId: rawAnswer }
        : rawAnswer && typeof rawAnswer === 'object'
          ? rawAnswer
          : {};

    if (type === 'dung_sai') {
      const items = Array.isArray(q.trueFalseItems) ? q.trueFalseItems : [];
      const selections = payload.trueFalseSelections ?? {};
      const correctMap: Record<string, boolean> = {};
      let correctCount = 0;

      for (const item of items) {
        const expected = Boolean(item.isCorrect);
        correctMap[item.id] = expected;
        const chosen = selections[item.id];
        if (typeof chosen === 'boolean' && chosen === expected) {
          correctCount += 1;
        }
      }

      const earnedPoints = calculateTrueFalsePoints(correctCount);
      sumEarned += earnedPoints;

      return {
        questionId: q.id,
        loai_cau_hoi: 'dung_sai',
        earnedPoints,
        maxPoints: 1,
        isCorrect: items.length > 0 && correctCount === items.length,
        trueFalseSelections: selections,
        trueFalseCorrectMap: correctMap,
        trueFalseCorrectCount: correctCount,
        explanation: q.explanation,
        ...(q.explanationImageUrl ? { explanationImageUrl: q.explanationImageUrl } : {}),
      };
    }

    if (type === 'tra_loi_ngan') {
      const submittedText =
        typeof payload.shortAnswerText === 'string'
          ? payload.shortAnswerText
          : typeof rawAnswer === 'string'
            ? rawAnswer
            : '';
      const expectedText = q.shortAnswerCorrect ?? '';
      const isCorrect = isShortAnswerMatch(submittedText, expectedText);
      const earnedPoints = isCorrect ? maxPoints : 0;
      sumEarned += earnedPoints;

      return {
        questionId: q.id,
        loai_cau_hoi: 'tra_loi_ngan',
        earnedPoints,
        maxPoints,
        isCorrect,
        shortAnswerText: submittedText.trim(),
        shortAnswerCorrect: expectedText,
        explanation: q.explanation,
        ...(q.explanationImageUrl ? { explanationImageUrl: q.explanationImageUrl } : {}),
      };
    }

    if (type === 'tu_luan') {
      hasPendingManual = true;
      const essayUrls = Array.isArray(payload.essayImageUrls)
        ? payload.essayImageUrls
            .map((u) => sanitizeImageUrl(u))
            .filter((u): u is string => Boolean(u))
            .slice(0, 6)
        : [];

      return {
        questionId: q.id,
        loai_cau_hoi: 'tu_luan',
        earnedPoints: 0,
        maxPoints,
        isCorrect: false,
        pendingManualGrade: true,
        essayImageUrls: essayUrls,
        explanation: q.explanation,
        ...(q.explanationImageUrl ? { explanationImageUrl: q.explanationImageUrl } : {}),
      };
    }

    // Default: trac_nghiem
    const selectedOptionId =
      typeof payload.selectedOptionId === 'string'
        ? payload.selectedOptionId
        : typeof rawAnswer === 'string'
          ? rawAnswer
          : null;
    const isCorrect = selectedOptionId !== null && selectedOptionId === q.correctOptionId;
    const earnedPoints = isCorrect ? maxPoints : 0;
    sumEarned += earnedPoints;

    return {
      questionId: q.id,
      loai_cau_hoi: 'trac_nghiem',
      earnedPoints,
      maxPoints,
      isCorrect,
      selectedOptionId,
      correctOptionId: q.correctOptionId,
      explanation: q.explanation,
      ...(q.explanationImageUrl ? { explanationImageUrl: q.explanationImageUrl } : {}),
    };
  });

  const score = round2(sumEarned);
  const total = round2(sumMax);
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const sections = computeSectionScoresFromDetails(details);

  return {
    score,
    total,
    percentage,
    ...sections,
    hasPendingManual,
    details,
  };
}

export function recalculateAttemptAfterManualGrade(
  attempt: ExamAttempt,
  manualGrades: Record<string, { earnedPoints: number; feedback?: string }>,
): ExamAttempt {
  const details = Array.isArray(attempt.details) ? attempt.details : [];
  if (details.length === 0) return attempt;

  let sumEarned = 0;
  let sumMax = 0;
  let stillPending = false;

  const nextDetails = details.map((detail) => {
    const maxPts = Number(detail.maxPoints) > 0 ? Number(detail.maxPoints) : 1;
    sumMax += maxPts;

    if (detail.loai_cau_hoi === 'tu_luan') {
      const override = manualGrades[detail.questionId];
      if (override && Number.isFinite(Number(override.earnedPoints))) {
        const clamped = round2(Math.max(0, Math.min(maxPts, Number(override.earnedPoints))));
        sumEarned += clamped;
        return {
          ...detail,
          earnedPoints: clamped,
          isCorrect: clamped >= maxPts * 0.5 && clamped > 0,
          pendingManualGrade: false,
          manualFeedback:
            typeof override.feedback === 'string' && override.feedback.trim()
              ? override.feedback.trim()
              : detail.manualFeedback,
        };
      }
      if (detail.pendingManualGrade) {
        stillPending = true;
      }
      sumEarned += Number(detail.earnedPoints) || 0;
      return detail;
    }

    sumEarned += Number(detail.earnedPoints) || 0;
    return detail;
  });

  const score = round2(sumEarned);
  const total = round2(sumMax || attempt.total || 0);
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const sections = computeSectionScoresFromDetails(nextDetails);

  return {
    ...attempt,
    score,
    total,
    percentage,
    ...sections,
    gradingStatus: stillPending ? 'pending_manual' : 'graded',
    details: nextDetails,
  };
}

export interface OptionDistractorStat {
  optionId: string;
  label: string;
  text: string;
  isCorrect: boolean;
  count: number;
  percentage: number;
}

export interface QuestionDifficultyStat {
  questionId: string;
  questionIndex: number;
  loai_cau_hoi: QuestionType;
  prompt: string;
  totalAttempts: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  correctRate: number;
  wrongRate: number;
  isBlindSpot: boolean; // wrongRate > 70%
  distractors: OptionDistractorStat[];
}

export function buildQuestionDifficultyStats(exam: Exam): QuestionDifficultyStat[] {
  const attempts = exam.attempts ?? [];
  return exam.questions.map((q, idx) => {
    const type = getQuestionType(q);
    let totalAttempts = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;

    const optionCounts = new Map<string, number>();
    for (const opt of q.options ?? []) {
      optionCounts.set(opt.id, 0);
    }

    for (const att of attempts) {
      const detail = att.details?.find((d) => d.questionId === q.id);
      if (!detail) continue;
      totalAttempts += 1;

      if (type === 'trac_nghiem') {
        const chosen = detail.selectedOptionId;
        if (!chosen) {
          skippedCount += 1;
          wrongCount += 1;
        } else {
          optionCounts.set(chosen, (optionCounts.get(chosen) ?? 0) + 1);
          if (detail.isCorrect) correctCount += 1;
          else wrongCount += 1;
        }
      } else if (type === 'dung_sai') {
        const chosenValues = Object.values(detail.trueFalseSelections ?? {}).filter(
          (v) => typeof v === 'boolean',
        );
        if (chosenValues.length === 0) skippedCount += 1;
        // Consider >= 0.5đ (3 or 4 items right) or full 4/4? For accuracy tracking, use earnedPoints >= 0.5 or isCorrect
        if (detail.isCorrect || detail.earnedPoints >= 1) correctCount += 1;
        else wrongCount += 1;
      } else if (type === 'tra_loi_ngan') {
        if (!detail.shortAnswerText) skippedCount += 1;
        if (detail.isCorrect) correctCount += 1;
        else wrongCount += 1;
      } else {
        // tu_luan
        if (!detail.essayImageUrls || detail.essayImageUrls.length === 0) skippedCount += 1;
        if (!detail.pendingManualGrade && detail.earnedPoints >= detail.maxPoints * 0.5 && detail.earnedPoints > 0) {
          correctCount += 1;
        } else if (!detail.pendingManualGrade) {
          wrongCount += 1;
        }
      }
    }

    const gradedCount =
      type === 'tu_luan'
        ? Math.max(0, correctCount + wrongCount)
        : totalAttempts;

    const correctRate = gradedCount > 0 ? Math.round((correctCount / gradedCount) * 100) : 0;
    const wrongRate = gradedCount > 0 ? Math.round((wrongCount / gradedCount) * 100) : 0;

    const distractors: OptionDistractorStat[] =
      type === 'trac_nghiem'
        ? (q.options ?? []).map((opt) => {
            const count = optionCounts.get(opt.id) ?? 0;
            return {
              optionId: opt.id,
              label: opt.label,
              text: opt.text,
              isCorrect: opt.id === q.correctOptionId,
              count,
              percentage: totalAttempts > 0 ? Math.round((count / totalAttempts) * 100) : 0,
            };
          })
        : [];

    return {
      questionId: q.id,
      questionIndex: idx + 1,
      loai_cau_hoi: type,
      prompt: q.prompt,
      totalAttempts,
      correctCount,
      wrongCount,
      skippedCount,
      correctRate,
      wrongRate,
      isBlindSpot: gradedCount > 0 && wrongRate > 70,
      distractors,
    };
  });
}

/**
 * Parses rich multi-type exam questions from pasted text or Word-extracted text.
 */
export function parseExamQuestionsFromText(rawText: string): ExamQuestion[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const lines = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) return [];

  const questions: ExamQuestion[] = [];
  let explicitType: QuestionType | null = null;
  let currentPrompt = '';
  let currentImageUrl: string | undefined;
  let currentOptions: Array<{ label: string; text: string; markedCorrect: boolean }> = [];
  let currentTfItems: Array<{ label: string; text: string; explicitBool: boolean | null }> = [];
  let explicitAnswerRaw = '';
  let currentExplanation = '';

  const extractImageMarker = (line: string): { rest: string; imgUrl?: string } => {
    const match = line.match(/\[\[IMAGE:([^\]]+)\]\]/);
    if (!match) return { rest: line };
    const imgUrl = sanitizeImageUrl(match[1]);
    const rest = line.replace(match[0], '').trim();
    return { rest, imgUrl };
  };

  const resetCurrent = () => {
    explicitType = null;
    currentPrompt = '';
    currentImageUrl = undefined;
    currentOptions = [];
    currentTfItems = [];
    explicitAnswerRaw = '';
    currentExplanation = '';
  };

  const flushQuestion = () => {
    if (!currentPrompt && !currentImageUrl) {
      resetCurrent();
      return;
    }

    const qId = `q-${questions.length + 1}`;
    const promptText = currentPrompt || 'Quan sát hình ảnh bên dưới và trả lời câu hỏi.';

    let detectedType: QuestionType = explicitType ?? 'trac_nghiem';
    if (!explicitType) {
      if (currentTfItems.length >= 2) {
        detectedType = 'dung_sai';
      } else if (currentOptions.length >= 2) {
        detectedType = 'trac_nghiem';
      } else if (explicitAnswerRaw) {
        detectedType = 'tra_loi_ngan';
      } else {
        resetCurrent();
        return;
      }
    }

    if (detectedType === 'dung_sai') {
      const itemsToUse =
        currentTfItems.length > 0
          ? currentTfItems.slice(0, 4)
          : [
              { label: 'a', text: 'Ý a)', explicitBool: true },
              { label: 'b', text: 'Ý b)', explicitBool: false },
              { label: 'c', text: 'Ý c)', explicitBool: true },
              { label: 'd', text: 'Ý d)', explicitBool: false },
            ];

      const ansTokens = explicitAnswerRaw
        ? explicitAnswerRaw
            .split(/[,;\-\s/|]+/)
            .map((t) => t.trim().toUpperCase())
            .filter(Boolean)
        : [];

      const trueFalseItems: TrueFalseSubItem[] = itemsToUse.map((item, idx) => {
        let isCorrect = item.explicitBool ?? false;
        if (item.explicitBool === null && ansTokens.length > 0) {
          const keyed = ansTokens.find((t) =>
            t.startsWith(`${item.label.toUpperCase()}:`) || t.startsWith(`${item.label.toUpperCase()}=`),
          );
          const token = keyed ? keyed.slice(2) : ansTokens[idx];
          if (token) {
            isCorrect = token === 'Đ' || token === 'D' || token === 'T' || token === 'TRUE' || token === '1';
          }
        }
        return {
          id: item.label.toLowerCase(),
          label: item.label.toLowerCase(),
          text: item.text,
          isCorrect,
        };
      });

      questions.push({
        id: qId,
        loai_cau_hoi: 'dung_sai',
        prompt: promptText,
        ...(currentImageUrl ? { imageUrl: currentImageUrl } : {}),
        maxPoints: 1,
        options: [],
        correctOptionId: '',
        trueFalseItems,
        ...(currentExplanation ? { explanation: currentExplanation } : {}),
      });
      resetCurrent();
      return;
    }

    if (detectedType === 'tra_loi_ngan') {
      questions.push({
        id: qId,
        loai_cau_hoi: 'tra_loi_ngan',
        prompt: promptText,
        ...(currentImageUrl ? { imageUrl: currentImageUrl } : {}),
        maxPoints: 1,
        options: [],
        correctOptionId: '',
        shortAnswerCorrect: explicitAnswerRaw.trim(),
        ...(currentExplanation ? { explanation: currentExplanation } : {}),
      });
      resetCurrent();
      return;
    }

    if (detectedType === 'tu_luan') {
      questions.push({
        id: qId,
        loai_cau_hoi: 'tu_luan',
        prompt: promptText,
        ...(currentImageUrl ? { imageUrl: currentImageUrl } : {}),
        maxPoints: 2,
        options: [],
        correctOptionId: '',
        ...(currentExplanation ? { explanation: currentExplanation } : {}),
      });
      resetCurrent();
      return;
    }

    if (currentOptions.length < 2) {
      resetCurrent();
      return;
    }

    const mappedOptions = currentOptions.map((opt, idx) => ({
      id: `opt-${idx + 1}`,
      label: opt.label.toUpperCase(),
      text: opt.text,
    }));

    let correctOptionId = mappedOptions[0].id;
    const starMatch = currentOptions.findIndex((o) => o.markedCorrect);
    if (starMatch >= 0) {
      correctOptionId = mappedOptions[starMatch].id;
    } else if (explicitAnswerRaw) {
      const targetChar = explicitAnswerRaw.trim().charAt(0).toUpperCase();
      const found = mappedOptions.find((o) => o.label.toUpperCase() === targetChar);
      if (found) correctOptionId = found.id;
    }

    questions.push({
      id: qId,
      loai_cau_hoi: 'trac_nghiem',
      prompt: promptText,
      ...(currentImageUrl ? { imageUrl: currentImageUrl } : {}),
      maxPoints: 1,
      options: mappedOptions,
      correctOptionId,
      ...(currentExplanation ? { explanation: currentExplanation } : {}),
    });

    resetCurrent();
  };

  const detectTypeTag = (text: string): { type: QuestionType | null; clean: string } => {
    const tagMatch = text.match(
      /^\[(?:(Trắc nghiệm|trac_nghiem|Dạng 1)|(Đúng\/Sai|Đúng Sai|dung_sai|Dạng 2)|(Trả lời ngắn|tra_loi_ngan|Dạng 3)|(Tự luận|tu_luan|Dạng 4))\]\s*/i,
    );
    if (!tagMatch) return { type: null, clean: text };
    const clean = text.slice(tagMatch[0].length).trim();
    if (tagMatch[1]) return { type: 'trac_nghiem', clean };
    if (tagMatch[2]) return { type: 'dung_sai', clean };
    if (tagMatch[3]) return { type: 'tra_loi_ngan', clean };
    if (tagMatch[4]) return { type: 'tu_luan', clean };
    return { type: null, clean };
  };

  for (const rawLine of lines) {
    const { rest: line, imgUrl } = extractImageMarker(rawLine);
    if (imgUrl && !currentImageUrl && currentPrompt) {
      currentImageUrl = imgUrl;
    }
    if (!line) {
      if (imgUrl && !currentImageUrl) currentImageUrl = imgUrl;
      continue;
    }

    const answerMatch = line.match(/^(?:Đáp án|Dap an|Answer)\s*[:：]\s*(.+)$/i);
    if (answerMatch) {
      explicitAnswerRaw = answerMatch[1].trim();
      continue;
    }

    const explanationMatch = line.match(/^(?:Giải thích|Giai thich|Hướng dẫn|Huong dan|Explanation)\s*[:：]\s*(.+)$/i);
    if (explanationMatch) {
      currentExplanation = explanationMatch[1].trim();
      continue;
    }

    const tfMatch = line.match(
      /^(\*)?([a-d])\)\s*(.+?)(?:\s*[\[(](Đúng|Sai|Đ|S|True|False|T|F)[\])])?$/i,
    );
    if (tfMatch && currentPrompt && (explicitType === 'dung_sai' || /^[a-d]\)/.test(line) || /^\*[a-d]\)/.test(line))) {
      const marker = tfMatch[4]?.toUpperCase();
      let explicitBool: boolean | null = null;
      if (tfMatch[1] === '*') {
        explicitBool = true;
      } else if (marker) {
        explicitBool = marker === 'ĐÚNG' || marker === 'Đ' || marker === 'TRUE' || marker === 'T';
      }
      currentTfItems.push({
        label: tfMatch[2].toLowerCase(),
        text: tfMatch[3].trim(),
        explicitBool,
      });
      continue;
    }

    const optionMatch = line.match(/^(\*)?([A-Fa-f])[.)\]:]\s*(.+)$/);
    if (optionMatch && currentPrompt && explicitType !== 'dung_sai') {
      currentOptions.push({
        markedCorrect: Boolean(optionMatch[1]),
        label: optionMatch[2].toUpperCase(),
        text: optionMatch[3].trim(),
      });
      continue;
    }

    const questionHeaderMatch = line.match(
      /^(?:Câu|Cau|Question|Bài|Bai)?\s*\d+\s*[:.)]\s*(.*)$/i,
    );
    if (questionHeaderMatch) {
      if (currentPrompt || currentImageUrl) {
        flushQuestion();
      }
      const { type, clean } = detectTypeTag(questionHeaderMatch[1].trim());
      if (type) explicitType = type;
      currentPrompt = clean;
      if (imgUrl) currentImageUrl = imgUrl;
      continue;
    }

    const standaloneTag = detectTypeTag(line);
    if (standaloneTag.type) {
      if (currentPrompt && (currentOptions.length >= 2 || currentTfItems.length >= 2 || explicitAnswerRaw || explicitType === 'tu_luan')) {
        flushQuestion();
      }
      explicitType = standaloneTag.type;
      if (standaloneTag.clean) {
        currentPrompt = standaloneTag.clean;
      }
      continue;
    }

    if (currentOptions.length >= 2 || currentTfItems.length >= 2) {
      flushQuestion();
      currentPrompt = line;
      if (imgUrl) currentImageUrl = imgUrl;
    } else if (!currentPrompt) {
      currentPrompt = line;
      if (imgUrl) currentImageUrl = imgUrl;
    } else {
      currentPrompt = `${currentPrompt} ${line}`;
      if (imgUrl && !currentImageUrl) currentImageUrl = imgUrl;
    }
  }

  flushQuestion();
  return questions;
}
