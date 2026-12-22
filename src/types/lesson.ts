export type ModuleId =
  | 'reader'
  | 'board'
  | 'compare'
  | 'lab'
  | 'revision'
  | 'sources';

export type AnnotationCategory =
  | 'term'
  | 'distinction'
  | 'objection'
  | 'scholar'
  | 'method';

export interface GlossaryTerm {
  id: string;
  term: string;
  shortDef: string;
  fullExplanation: string;
  example?: string;
  category: AnnotationCategory;
  relatedTerms?: string[];
  sourceNote?: string;
}

export interface TextSegment {
  text: string;
  termId?: string;
  emphasis?: 'primary' | 'objection' | 'quote';
}

export interface TextBreakdownUnit {
  id: string;
  excerpt: string;
  heading: string;
  explanation: string;
  example?: string;
  takeaway: string;
}

export interface SourceReference {
  id: string;
  bookTitle: string;
  author: string;
  authorDeath?: string;
  edition: string;
  volume?: string;
  page: string;
  status: 'direct-text' | 'reported' | 'corroborating' | 'pending-primary';
  summary: string;
  url?: string;
}

export interface TextPassage {
  id: string;
  title: string;
  subtitle: string;
  scholar: string;
  book: string;
  citationLabel: string;
  sourceId: string;
  attestationType: 'verbatim' | 'reported-critique' | 'corroborating' | 'pending-primary';
  attestationNote?: string;
  segments: TextSegment[];
  breakdown: TextBreakdownUnit[];
  analyticalNote: string;
  verificationNote?: string;
}

export interface BoardNode {
  id: string;
  label: string;
  sublabel?: string;
  description: string;
  example?: string;
  x: number;
  y: number;
  width?: number;
  tone: 'emerald' | 'gold' | 'crimson' | 'sapphire' | 'ink' | 'muted';
  step: number;
  termId?: string;
}

export interface BoardEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  style?: 'solid' | 'dashed';
  tone?: 'emerald' | 'gold' | 'crimson' | 'sapphire' | 'ink';
  step: number;
}

export interface BoardDiagram {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  maxSteps: number;
  nodes: BoardNode[];
  edges: BoardEdge[];
}

export type ComparisonStatus = 'agree' | 'disagree' | 'terminology' | 'pending';

export interface ComparisonDimension {
  id: string;
  dimension: string;
  status: ComparisonStatus;
  statusLabel: string;
  samarqandi: {
    summary: string;
    detail: string;
    attestation: 'reported' | 'corroborated' | 'pending';
    sourceNote: string;
  };
  taftazani: {
    summary: string;
    detail: string;
    attestation: 'verbatim';
    sourceNote: string;
  };
  synthesis: string;
}

export interface ComparativeColumnHeaders {
  firstTitle: string;
  firstSubtitle: string;
  secondTitle: string;
  secondSubtitle: string;
  liveCompareTitle?: string;
  liveSecondQuote?: string;
  liveSecondCitation?: string;
}

export type ArgumentRole =
  | 'premise1'
  | 'premise2'
  | 'conclusion'
  | 'objection'
  | 'response';

export interface ArgumentSlotPiece {
  id: string;
  role: ArgumentRole;
  text: string;
  hint: string;
  logicalAnalysis: string;
}

export interface ArgumentCase {
  id: string;
  title: string;
  scholar: string;
  question: string;
  verdict: 'valid' | 'refuted' | 'distinction-required';
  verdictLabel: string;
  verdictExplanation: string;
  sourceCitation: string;
  pieces: ArgumentSlotPiece[];
}

export interface FlashcardItem {
  id: string;
  front: string;
  category: string;
  back: string;
  example?: string;
  citation?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceCitation: string;
}

export interface LessonIntroSection {
  hookQuestion: string;
  importance: string;
  methodologyLevels: string[];
  quickConcepts: {
    term: string;
    meaning: string;
    example: string;
  }[];
}

export interface StudyRuleEntry {
  id: string;
  rule: string;
  explanation: string;
  source: string;
}

export interface StudyObjectionEntry {
  id: string;
  title: string;
  objection: string;
  objector?: string;
  response: string;
  responder?: string;
  verification?: string;
  source: string;
}

export interface StudyBenefitEntry {
  id: string;
  title: string;
  benefit: string;
  source: string;
}

export interface LessonStudyLogs {
  qawaid: StudyRuleEntry[];
  ishkalat: StudyObjectionEntry[];
  fawaid: StudyBenefitEntry[];
}

export interface Lesson {
  id: string;
  unitId?: string;
  order?: number;
  numberLabel: string;
  title: string;
  discipline: string;
  chapter: string;
  scholars: string[];
  estimatedMinutes: number;
  intro: LessonIntroSection;
  glossary: Record<string, GlossaryTerm>;
  passages: TextPassage[];
  diagrams: BoardDiagram[];
  comparisonHeaders?: ComparativeColumnHeaders;
  comparisons: ComparisonDimension[];
  arguments: ArgumentCase[];
  flashcards: FlashcardItem[];
  quizzes: QuizQuestion[];
  sources: SourceReference[];
  studyLogs?: LessonStudyLogs;
  pendingPrimaryPrompt: {
    bookTitle: string;
    author: string;
    sectionTitle: string;
    editionTarget: string;
    guidance: string;
  };
}

export interface CourseUnit {
  id: string;
  numberLabel: string;
  title: string;
  subtitle: string;
  lessonIds: string[];
}

export interface CourseDefinition {
  id: string;
  title: string;
  subtitle: string;
  methodologyNote: string;
  units: CourseUnit[];
  lessons: Lesson[];
}

export type HighlightColor = 'gold' | 'emerald' | 'crimson';

export interface StudentHighlight {
  id: string;
  passageId: string;
  text: string;
  color: HighlightColor;
  label: string;
  createdAt: string;
}

export interface StudentNote {
  id: string;
  passageId?: string;
  sectionLabel: string;
  content: string;
  createdAt: string;
}

export type RecallRating = 'hard' | 'good' | 'easy';

export interface FlashcardProgress {
  rating: RecallRating;
  reviews: number;
  nextReviewDays: number;
  lastReviewedAt: string;
}
