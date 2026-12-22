import {
  FlashcardProgress,
  Lesson,
  RecallRating,
  StudentHighlight,
  StudentNote
} from '../types/lesson';

const STORAGE_PREFIX = 'mudhakara_v1_';

export interface CustomPrimaryText {
  text: string;
  pageRef: string;
  updatedAt: string;
}

export interface WorkspaceState {
  highlights: StudentHighlight[];
  notes: StudentNote[];
  flashcardProgress: Record<string, FlashcardProgress>;
  completedQuizzes: Record<string, number>;
  completedLabs: Record<string, boolean>;
  customSahaifText: CustomPrimaryText | null;
}

export const defaultWorkspaceState: WorkspaceState = {
  highlights: [],
  notes: [],
  flashcardProgress: {},
  completedQuizzes: {},
  completedLabs: {},
  customSahaifText: null
};

export function loadWorkspaceState(lessonId: string): WorkspaceState {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${lessonId}`);
    if (!raw) return defaultWorkspaceState;
    return { ...defaultWorkspaceState, ...JSON.parse(raw) };
  } catch {
    return defaultWorkspaceState;
  }
}

export function saveWorkspaceState(lessonId: string, state: WorkspaceState): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${lessonId}`, JSON.stringify(state));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function computeNextReview(
  prev: FlashcardProgress | undefined,
  rating: RecallRating
): FlashcardProgress {
  const reviews = (prev?.reviews ?? 0) + 1;
  let nextReviewDays = 1;
  if (rating === 'hard') nextReviewDays = 1;
  else if (rating === 'good') nextReviewDays = Math.min(14, (prev?.nextReviewDays ?? 1) * 2 + 1);
  else nextReviewDays = Math.min(30, (prev?.nextReviewDays ?? 2) * 3);

  return {
    rating,
    reviews,
    nextReviewDays,
    lastReviewedAt: new Date().toLocaleDateString('ar-EG')
  };
}

export function exportStudySummaryMarkdown(lesson: Lesson, state: WorkspaceState): string {
  const lines: string[] = [
    `# ملخص المذاكرة الشخصية — ${lesson.numberLabel}: ${lesson.title}`,
    `**العلم:** ${lesson.discipline} | **الباب:** ${lesson.chapter}`,
    `**تاريخ التصدير:** ${new Date().toLocaleDateString('ar-EG')}`,
    '',
    '## التظليلات المحفوظة'
  ];

  if (state.highlights.length === 0) {
    lines.push('- لا توجد تظليلات محفوظة بعد.');
  } else {
    state.highlights.forEach((h) => {
      lines.push(`- **[${h.label}]**: «${h.text}»`);
    });
  }

  lines.push('', '## الحواشي والملاحظات الشخصية');
  if (state.notes.length === 0) {
    lines.push('- لا توجد ملاحظات شخصية بعد.');
  } else {
    state.notes.forEach((n) => {
      lines.push(`- **${n.sectionLabel}**: ${n.content}`);
    });
  }

  if (state.customSahaifText?.text.trim()) {
    lines.push(
      '',
      '## نص «الصحائف الإلهية» المدرج للمقابلة',
      `**المرجع:** ${state.customSahaifText.pageRef || 'الصحيفة الأولى، الفصل الثالث'}`,
      '',
      `> ${state.customSahaifText.text.trim()}`
    );
  }

  if (lesson.studyLogs) {
    if (lesson.studyLogs.qawaid.length > 0) {
      lines.push('', '## سجل القواعد');
      lesson.studyLogs.qawaid.forEach((r, idx) => {
        lines.push(`${idx + 1}. **${r.rule}** — ${r.explanation} _(${r.source})_`);
      });
    }
    if (lesson.studyLogs.fawaid.length > 0) {
      lines.push('', '## سجل الفوائد');
      lesson.studyLogs.fawaid.forEach((f, idx) => {
        lines.push(`${idx + 1}. **${f.title}**: ${f.benefit} _(${f.source})_`);
      });
    }
  }

  lines.push('', '## تقدم المراجعة والاستذكار');
  const reviewedCount = Object.keys(state.flashcardProgress).length;
  const quizCorrect = lesson.quizzes.filter(
    (q) => state.completedQuizzes[q.id] === q.correctIndex
  ).length;
  const labsDone = Object.values(state.completedLabs).filter(Boolean).length;
  lines.push(`- البطاقات المراجعة: ${reviewedCount} / ${lesson.flashcards.length}`);
  lines.push(`- اختبارات الفهم الصحيحة: ${quizCorrect} / ${lesson.quizzes.length}`);
  lines.push(`- قضايا مختبر الأدلة المنجزة: ${labsDone} / ${lesson.arguments.length}`);

  return lines.join('\n');
}
