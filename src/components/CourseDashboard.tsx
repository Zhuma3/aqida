import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FlaskConical,
  Layers,
  Library,
  Presentation,
  RotateCw,
  ScrollText,
  Search,
  Sparkles
} from 'lucide-react';
import { CourseDefinition, Lesson, ModuleId } from '../types/lesson';
import { localLibraryBooks } from '../data/libraryCatalog';
import { WorkspaceState } from '../utils/storage';
import { CategoriesMap } from './CategoriesMap';
import { FullBookId } from './BookReader';

interface CourseDashboardProps {
  course: CourseDefinition;
  workspaces: Record<string, WorkspaceState>;
  onSelectLesson: (lessonId: string, initialModule?: ModuleId) => void;
  onOpenBook?: (bookId: FullBookId) => void;
  onExportFullCourseNotes: () => void;
}

const CornerRosette: React.FC<{ pos: 'tr' | 'tl' | 'br' | 'bl' }> = ({ pos }) => (
  <svg
    className={`plaque-rosette ${pos}`}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2Z"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <circle cx="12" cy="12" r="2.2" fill="currentColor" opacity="0.7" />
  </svg>
);

function toArabicDigits(n: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(n).replace(/\d/g, (d) => digits[Number(d)]);
}

const RubElHizbMedallion: React.FC<{ num: number }> = ({ num }) => (
  <div className="rub-el-hizb-medallion" aria-hidden="true">
    <svg viewBox="0 0 56 56" fill="none">
      <rect x="11" y="11" width="34" height="34" rx="1.5" fill="#1B4275" stroke="#CFA958" strokeWidth="1.8" />
      <rect
        x="11"
        y="11"
        width="34"
        height="34"
        rx="1.5"
        transform="rotate(45 28 28)"
        fill="#1F4E46"
        stroke="#CFA958"
        strokeWidth="1.8"
      />
      <circle cx="28" cy="28" r="14" fill="#132F54" stroke="#EBD08A" strokeWidth="1.1" />
      <text
        x="28"
        y="34"
        textAnchor="middle"
        fill="#F7E6B6"
        fontFamily="Amiri, serif"
        fontSize="16"
        fontWeight="700"
      >
        {toArabicDigits(num)}
      </text>
    </svg>
  </div>
);

const MosqueSkylineDivider: React.FC<{ label?: string }> = ({ label }) => (
  <div className="mosque-skyline-divider" aria-hidden={!label}>
    <div className="mosque-skyline-rule" />
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.15rem' }}>
      <svg className="mosque-skyline-svg" viewBox="0 0 260 52" fill="currentColor" aria-hidden="true">
        <path d="M0 50 H48 V38 L52 16 L56 38 V50 H78 C78 39 90 34 98 34 C106 34 118 39 118 50 H120 V44 C122 25 142 12 164 8 C186 12 206 25 208 44 V50 H210 V38 L214 16 L218 38 V50 H260 V52 H0 Z" />
        <path d="M162 4 L164 1 L166 4 L164 8 Z" />
        <circle cx="52" cy="12" r="2" />
        <circle cx="214" cy="12" r="2" />
      </svg>
      {label && (
        <span style={{ fontFamily: 'var(--font-matn)', fontSize: '0.92rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
          {label}
        </span>
      )}
    </div>
    <div className="mosque-skyline-rule" />
  </div>
);

interface ScholarSourceCard {
  id: string;
  badge: string;
  title: string;
  workTitle: string;
  subtitle: string;
  src: string;
  pos: string;
  targetLessonId: string;
  actionLabel: string;
}

const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`;

const SCHOLAR_SOURCE_CARDS: ScholarSourceCard[] = [
  {
    id: 'baydawi',
    badge: 'المتن المحوري · الأمور العامة',
    title: 'القاضي البيضاوي (ت ٦٨٥ هـ)',
    workTitle: 'متن «مصباح الأرواح»',
    subtitle: 'المتن الكلامي المحرّر الذي رتّب أصول الأمور الكلية ومقدمات إثبات الصانع مع محاكمة الحكماء.',
    src: asset('andalus-arch.jpg'),
    pos: 'center 32%',
    targetLessonId: 'l1-wujud-ishtirak',
    actionLabel: 'افتح المسألة ١'
  },
  {
    id: 'isfahani',
    badge: 'مخطوط مكتبتك · ٩ مسائل مدمجة',
    title: 'شمس الدين الأصفهاني (ت ٧٤٩ هـ)',
    workTitle: 'شرح «مصباح الأرواح»',
    subtitle: 'تحقيقات ونقود دقيقة لأدلة البداهة والوجود الذهني والإمكان والتعيّن والوحدة من ملفك الأصلي.',
    src: asset('andalus-scholars-art.jpg'),
    pos: 'center 20%',
    targetLessonId: 'l9-taayyun-tashakhkhus',
    actionLabel: 'افتح المسألة ٩'
  },
  {
    id: 'ibri',
    badge: 'مخطوط مكتبتك · ٦ مسائل مدمجة',
    title: 'برهان الدين العبري (ت ٧٤٣ هـ)',
    workTitle: 'شرح «مصباح الأرواح»',
    subtitle: 'يمتاز بصفاء التقسيم البرهاني ومثال «كفّتَي الميزان» في الإمكان وتحرير العلل والتقابل.',
    src: asset('andalus-courtyard.jpg'),
    pos: 'center 42%',
    targetLessonId: 'l5-wujub-imkan',
    actionLabel: 'افتح المسألة ٥'
  },
  {
    id: 'maqulat-munazara',
    badge: 'الوحدة الخامسة ومختبر الأدلة',
    title: 'شروح المقولات والمناظرة',
    workTitle: 'البدر العلاة · كفاية الساعي · الواضح',
    subtitle: 'حواشي القره داغي والبنجويني وأبي عليان وطاش كبري زاده لضبط المقولات العشر وآداب البحث.',
    src: asset('manuscript-astrolabe.jpg'),
    pos: 'center center',
    targetLessonId: 'l12-maqulat-intro',
    actionLabel: 'افتح المسألة ١٢'
  }
];

interface FeaturedExcerptSpec {
  id: string;
  lessonId: string;
  passageId: string;
  shortLabel: string;
}

const FEATURED_MANUSCRIPT_EXCERPTS: FeaturedExcerptSpec[] = [
  {
    id: 'ex-l1',
    lessonId: 'l1-wujud-ishtirak',
    passageId: 'l1-baydawi-isfahani',
    shortLabel: '١ · بداهة الوجود واشتراكه'
  },
  {
    id: 'ex-l2',
    lessonId: 'wujud-zaid-ala-al-mahiyya',
    passageId: 'taftazani-329',
    shortLabel: '٢ · زيادة الوجود ذهناً'
  },
  {
    id: 'ex-l5',
    lessonId: 'l5-wujub-imkan',
    passageId: 'l5-isfahani-ibri-itibari',
    shortLabel: '٣ · الإمكان وكفّتا الميزان'
  },
  {
    id: 'ex-l9',
    lessonId: 'l9-taayyun-tashakhkhus',
    passageId: 'l9-p1-mahiyya-taayyun',
    shortLabel: '٤ · الماهية والتعيّن'
  }
];

interface KalamStage {
  unitId: string;
  num: number;
  title: string;
}

const KALAM_LADDER_STAGES: KalamStage[] = [
  { unitId: 'unit-1', num: 1, title: 'الوجود والماهية' },
  { unitId: 'unit-2', num: 2, title: 'الإمكان والعلة' },
  { unitId: 'unit-3', num: 3, title: 'الجوهر والعرض' },
  { unitId: 'unit-4', num: 4, title: 'الوحدة والتعيّن' },
  { unitId: 'unit-5', num: 5, title: 'المقولات العشر' }
];

const EXCERPT_RUBRIC_REGEX =
  /(^|[\s«»"()[\].,،؛:])(فإن قيل|إن قيل|والجواب|الجواب|وشرح|قوله|أقول|قلتُ|قلت|قال|قيل|قلنا)(?=$|[\s«»"()[\].,،؛:])/g;

function renderRubricatedExcerpt(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  for (const match of text.matchAll(EXCERPT_RUBRIC_REGEX)) {
    const start = match.index ?? 0;
    const prefix = match[1];
    const word = match[2];
    const wordStart = start + prefix.length;
    if (wordStart > lastIndex) {
      parts.push(text.slice(lastIndex, wordStart));
    }
    parts.push(
      <span key={wordStart} className="rubric-word">
        {word}
      </span>
    );
    lastIndex = wordStart + word.length;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts.length > 0 ? parts : text;
}

const UNIT_BANNER_IMAGES: Record<string, { src: string; alt: string; pos: string }> = {
  'unit-1': {
    src: asset('andalus-arch.jpg'),
    alt: 'عمارة قصر الحمراء الأندلسي بإطار تذهيب',
    pos: 'center 35%'
  },
  'unit-2': {
    src: asset('madrasa-nuriyya.jpg'),
    alt: 'المدرسة النورية الكبرى في دمشق',
    pos: 'center 10%'
  },
  'unit-3': {
    src: asset('seville-giralda.jpg'),
    alt: 'معالم إشبيلية والمئذنة الأندلسية',
    pos: 'center 72%'
  },
  'unit-4': {
    src: asset('scholars-circle.jpg'),
    alt: 'مجالس العلماء والإسطرلاب والخرائط التراثية',
    pos: 'center 22%'
  },
  'unit-5': {
    src: asset('manuscript-astrolabe.jpg'),
    alt: 'المخطوطات التراثية والإسطرلاب والهندسة',
    pos: 'center center'
  }
};

export function computeLessonProgress(lesson: Lesson, ws?: WorkspaceState): {
  pct: number;
  done: number;
  total: number;
  notesCount: number;
  highlightsCount: number;
} {
  const total = lesson.flashcards.length + lesson.quizzes.length + lesson.arguments.length;
  if (!ws) return { pct: 0, done: 0, total, notesCount: 0, highlightsCount: 0 };
  const done =
    Object.keys(ws.flashcardProgress).length +
    lesson.quizzes.filter((q) => ws.completedQuizzes[q.id] === q.correctIndex).length +
    Object.values(ws.completedLabs).filter(Boolean).length;
  return {
    pct: Math.round((done / Math.max(1, total)) * 100),
    done,
    total,
    notesCount: ws.notes.length,
    highlightsCount: ws.highlights.length
  };
}

export const CourseDashboard: React.FC<CourseDashboardProps> = ({
  course,
  workspaces,
  onSelectLesson,
  onOpenBook,
  onExportFullCourseNotes
}) => {
  const [view, setView] = useState<'roadmap' | 'categories' | 'library' | 'glossary'>('roadmap');
  const [searchQuery, setSearchQuery] = useState('');
  const [shelfFilter, setShelfFilter] = useState<'all' | 'kalam' | 'falsafa' | 'maqulat' | 'mantiq'>('all');
  const [excerptIndex, setExcerptIndex] = useState<number>(0);

  const featuredExcerpts = useMemo(() => {
    return FEATURED_MANUSCRIPT_EXCERPTS.map((spec) => {
      const lesson = course.lessons.find((l) => l.id === spec.lessonId) ?? course.lessons[0];
      const passage = lesson.passages.find((p) => p.id === spec.passageId) ?? lesson.passages[0];
      return { ...spec, lesson, passage };
    });
  }, [course.lessons]);

  const activeExcerpt = featuredExcerpts[excerptIndex % featuredExcerpts.length];

  const handleJumpToUnit = (unitId: string) => {
    setView('roadmap');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById(`section-${unitId}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      });
    });
  };

  const courseStats = useMemo(() => {
    let totalDone = 0;
    let totalCheckpoints = 0;
    let totalNotes = 0;
    let totalHighlights = 0;
    let totalTerms = 0;
    let totalPassages = 0;

    course.lessons.forEach((l) => {
      const p = computeLessonProgress(l, workspaces[l.id]);
      totalDone += p.done;
      totalCheckpoints += p.total;
      totalNotes += p.notesCount;
      totalHighlights += p.highlightsCount;
      totalTerms += Object.keys(l.glossary).length;
      totalPassages += l.passages.length;
    });

    return {
      pct: Math.round((totalDone / Math.max(1, totalCheckpoints)) * 100),
      totalDone,
      totalCheckpoints,
      totalNotes,
      totalHighlights,
      totalTerms,
      totalPassages
    };
  }, [course, workspaces]);

  const allGlossaryEntries = useMemo(() => {
    const entries: {
      lessonId: string;
      lessonNumber: string;
      lessonTitle: string;
      term: string;
      shortDef: string;
      sourceNote?: string;
    }[] = [];

    course.lessons.forEach((l) => {
      Object.values(l.glossary).forEach((g) => {
        entries.push({
          lessonId: l.id,
          lessonNumber: l.numberLabel,
          lessonTitle: l.title,
          term: g.term,
          shortDef: g.shortDef,
          sourceNote: g.sourceNote
        });
      });
    });

    if (!searchQuery.trim()) return entries;
    const norm = searchQuery.trim().replace(/[ًٌٍَُِّْ]/g, '');
    return entries.filter(
      (e) =>
        e.term.replace(/[ًٌٍَُِّْ]/g, '').includes(norm) ||
        e.shortDef.replace(/[ًٌٍَُِّْ]/g, '').includes(norm) ||
        e.lessonTitle.includes(norm)
    );
  }, [course, searchQuery]);

  const visibleBooks =
    shelfFilter === 'all'
      ? localLibraryBooks
      : localLibraryBooks.filter((b) => b.shelf === shelfFilter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
      {/* Full-Width Dramatic Architectural Hero Banner */}
      <section className="hero-architectural">
        <img
          className="hero-backdrop-img"
          src={asset('andalus-courtyard.jpg')}
          alt="رواق المسجد والعمارة الأندلسية المضاءة بالشمس وقبة الفسيفساء"
        />
        <div className="hero-scrim" aria-hidden="true" />
        <svg
          className="hero-arch-crown"
          viewBox="0 0 1200 28"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 0 H1200 V8 Q1150 26 1100 8 Q1050 26 1000 8 Q950 26 900 8 Q850 26 800 8 Q750 26 700 8 Q650 26 600 8 Q550 26 500 8 Q450 26 400 8 Q350 26 300 8 Q250 26 200 8 Q150 26 100 8 Q50 26 0 8 Z"
            fill="#1B4275"
            fillOpacity="0.45"
          />
          <path
            d="M0 9 Q50 26 100 9 Q150 26 200 9 Q250 26 300 9 Q350 26 400 9 Q450 26 500 9 Q550 26 600 9 Q650 26 700 9 Q750 26 800 9 Q850 26 900 9 Q950 26 1000 9 Q1050 26 1100 9 Q1150 26 1200 9"
            stroke="#E2BE6F"
            strokeWidth="1.8"
          />
        </svg>

        <div className="hero-content-grid">
          <div>
            <span className="heritage-ribbon lapis">
              <Library size={14} />
              أكاديمية مُذَاكَرَة · خزانة علم الكلام والأمور العامة
            </span>

            <h1 className="hero-calligraphy-title">مُذَاكَرَة</h1>

            <h2 className="hero-course-heading">{course.title}</h2>

            <p className="hero-course-subtitle">{course.subtitle}</p>

            <div className="hero-scholars-line">
              <Sparkles size={14} color="#EBD08A" />
              <strong style={{ color: '#F2DB9C' }}>مُحقق بنصوص:</strong>
              <span>البيضاوي · الأصفهاني · العبري · التفتازاني · الغزالي · الزركشي · ابن تيمية</span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1.15rem' }}>
              <button
                className={`btn btn-sm ${view === 'roadmap' ? 'btn-primary' : 'hero-btn-light'}`}
                onClick={() => setView('roadmap')}
              >
                <BookOpen size={14} />
                خريطة المسائل ({course.lessons.length})
              </button>
              <button
                className={`btn btn-sm ${view === 'categories' ? 'btn-primary' : 'hero-btn-light'}`}
                onClick={() => setView('categories')}
              >
                <Layers size={14} />
                خريطة المقولات العشر (١٠)
              </button>
              <button
                className={`btn btn-sm ${view === 'library' ? 'btn-primary' : 'hero-btn-light'}`}
                onClick={() => setView('library')}
              >
                <BookMarked size={14} />
                خزانة كتبك المرجعية ({localLibraryBooks.length})
              </button>
              {onOpenBook && (
                <button
                  className="btn btn-sm btn-gold"
                  style={{ background: 'rgba(207, 169, 88, 0.25)', color: '#FFF3CE', borderColor: '#EBD08A' }}
                  onClick={() => onOpenBook('isfahani')}
                >
                  <ScrollText size={14} />
                  المكتبة المقروءة (كتابان كاملان)
                </button>
              )}
              <button
                className={`btn btn-sm ${view === 'glossary' ? 'btn-primary' : 'hero-btn-light'}`}
                onClick={() => setView('glossary')}
              >
                <Search size={14} />
                المسرد الجامع ({courseStats.totalTerms})
              </button>
              <button className="btn btn-sm hero-btn-light" onClick={onExportFullCourseNotes}>
                <Download size={14} />
                تصدير دفتر المقرر
              </button>
            </div>
          </div>

          {/* Floating Illuminated Alhambra Medallion */}
          <div className="hero-medallion-col">
            <div className="hero-alhambra-medallion">
              <img src={asset('andalus-arch.jpg')} alt="قوس أندلسي مزخرف — قصر الحمراء بغرناطة" />
            </div>
            <div className="hero-epigraph-plate">
              «كُنْ عَالِماً نَاطِقاً وَمُسْتَمِعاً وَاعِياً»
            </div>
          </div>
        </div>

        {/* Bottom Translucent Parchment KPI Strip inside Hero */}
        <div className="hero-kpi-strip">
          <div className="hero-kpi-card">
            <div className="hero-kpi-label">الإنجاز العام للمقرر</div>
            <div style={{ fontSize: '1.42rem', fontWeight: 700, color: 'var(--emerald)' }}>
              {courseStats.pct}%
            </div>
            <div className="progress-track" style={{ marginTop: '0.3rem' }}>
              <div className="progress-fill" style={{ width: `${courseStats.pct}%` }} />
            </div>
          </div>

          <div className="hero-kpi-card">
            <div className="hero-kpi-label">المتون والنصوص المحققة</div>
            <div style={{ fontSize: '1.42rem', fontWeight: 700 }}>
              {courseStats.totalPassages} <span style={{ fontSize: '0.82rem', fontWeight: 400 }}>نصاً تراثياً</span>
            </div>
          </div>

          <div className="hero-kpi-card">
            <div className="hero-kpi-label">المصطلحات والمراجع</div>
            <div style={{ fontSize: '1.42rem', fontWeight: 700, color: 'var(--antique-gold)' }}>
              {courseStats.totalTerms} <span style={{ fontSize: '0.82rem', fontWeight: 400 }}>مصطلحاً · {localLibraryBooks.length} كتاباً</span>
            </div>
          </div>

          <div className="hero-kpi-card">
            <div className="hero-kpi-label">دفتر مذاكرتك الشخصية</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: '0.28rem' }}>
              {courseStats.totalNotes} حاشية · {courseStats.totalHighlights} تظليل
            </div>
          </div>
        </div>
      </section>

      {/* Block 1: «مقطع من المخطوط» — Featured Verbatim Manuscript Excerpt */}
      <section className="featured-manuscript-card" aria-label="مقطع من المخطوط">
        <CornerRosette pos="tr" />
        <CornerRosette pos="tl" />

        <div className="featured-manuscript-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className="heritage-ribbon crimson" style={{ fontSize: '0.78rem' }}>
              <ScrollText size={13} />
              مقطع من المخطوط · نصوص مصباح الأرواح وشروحه
            </span>
            <span className="pill pill-muted">{activeExcerpt.lesson.numberLabel}</span>
          </div>

          <div className="manuscript-selector-pills">
            {featuredExcerpts.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`manuscript-pill ${idx === excerptIndex ? 'active' : ''}`}
                onClick={() => setExcerptIndex(idx)}
              >
                {item.shortLabel}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-sm btn-gold"
              onClick={() => setExcerptIndex((prev) => (prev + 1) % featuredExcerpts.length)}
              title="عرض موضع آخر من المتون والشروح"
            >
              <RotateCw size={13} />
              موضع آخر
            </button>
          </div>
        </div>

        <div className="matn-box">
          <div className="matn-folio-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <BookOpen size={14} />
              <span>{activeExcerpt.passage.title}</span>
            </span>
            <span style={{ color: 'var(--crimson)', fontWeight: 600, fontSize: '0.73rem' }}>
              نص أصلي مباشر مع التمييز بالمداد الأحمر
            </span>
          </div>
          <p className="matn-text" style={{ fontSize: '1.38rem', lineHeight: 2.25 }}>
            {activeExcerpt.passage.segments.map((seg, i) =>
              seg.termId ? (
                <span
                  key={i}
                  className={
                    seg.emphasis === 'objection'
                      ? 'excerpt-token-objection'
                      : 'excerpt-token-primary'
                  }
                >
                  {renderRubricatedExcerpt(seg.text)}
                </span>
              ) : (
                <React.Fragment key={i}>{renderRubricatedExcerpt(seg.text)}</React.Fragment>
              )
            )}
          </p>
        </div>

        <div className="featured-manuscript-footer">
          <div className="featured-attribution">
            <span className="featured-attribution-scholar">{activeExcerpt.passage.scholar}</span>
            <span className="featured-attribution-source">
              {activeExcerpt.passage.book} · {activeExcerpt.passage.citationLabel}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onSelectLesson(activeExcerpt.lesson.id, 'board')}
            >
              <Presentation size={14} />
              السبورة
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onSelectLesson(activeExcerpt.lesson.id, 'reader')}
            >
              انتقل إلى المسألة
              <ArrowLeft size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Block 2: «أعلام الخزانة ومصادر المقرر» — 4-Card Primary Texts & Scholars Strip */}
      <section className="heritage-gallery-strip" aria-label="أعلام الخزانة ومصادر المقرر">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="heritage-ribbon lapis" style={{ fontSize: '0.78rem' }}>
            <BookMarked size={13} />
            أعلام الخزانة ومصادر المقرر · المتون والشروح المعتمدة
          </span>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setView('library')}
          >
            تصفّح الخزانة الكاملة ({localLibraryBooks.length})
            <ArrowLeft size={13} />
          </button>
        </div>

        <div className="heritage-gallery-grid">
          {SCHOLAR_SOURCE_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              className="heritage-postcard"
              onClick={() => onSelectLesson(card.targetLessonId, 'reader')}
            >
              <div className="heritage-postcard-frame">
                <img
                  className="heritage-postcard-img"
                  src={card.src}
                  alt={`${card.title} — ${card.workTitle}`}
                  style={{ objectPosition: card.pos }}
                />
                <span className="heritage-postcard-badge">{card.badge}</span>
              </div>
              <div className="heritage-postcard-caption" style={{ flex: 1 }}>
                <span className="heritage-postcard-title">{card.title}</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--emerald)' }}>
                  {card.workTitle}
                </span>
                <span className="heritage-postcard-sub">{card.subtitle}</span>
                <div className="scholar-card-footer">
                  <span>{card.actionLabel}</span>
                  <ArrowLeft size={13} />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Block 3: «سلّم مسائل الأمور العامة» — 5-Stage Kalām Progression Bar */}
      <section className="kalam-ladder-shell" aria-label="سلّم مسائل الأمور العامة">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="heritage-ribbon" style={{ fontSize: '0.78rem' }}>
            <Layers size={13} />
            سلّم مسائل الأمور العامة · خريطة التدرّج الكلامي
          </span>
          <span style={{ fontSize: '0.79rem', color: 'var(--ink-muted)' }}>
            انقر على أي مرحلة للانتقال مباشرةً إلى وحدتها
          </span>
        </div>

        <div className="kalam-ladder-track">
          {KALAM_LADDER_STAGES.map((stage, idx) => {
            const unit = course.units.find((u) => u.id === stage.unitId);
            const unitLessons = unit
              ? (unit.lessonIds
                  .map((id) => course.lessons.find((l) => l.id === id))
                  .filter(Boolean) as Lesson[])
              : [];
            const done = unitLessons.reduce(
              (acc, l) => acc + computeLessonProgress(l, workspaces[l.id]).done,
              0
            );
            const total = unitLessons.reduce(
              (acc, l) => acc + computeLessonProgress(l, workspaces[l.id]).total,
              0
            );
            const pct = Math.round((done / Math.max(1, total)) * 100);
            const countLabel =
              unitLessons.length === 1
                ? 'مسألة واحدة'
                : `${toArabicDigits(unitLessons.length)} مسائل`;

            return (
              <React.Fragment key={stage.unitId}>
                <button
                  type="button"
                  className="kalam-ladder-step"
                  onClick={() => handleJumpToUnit(stage.unitId)}
                >
                  <div className="kalam-ladder-step-top">
                    <span className="kalam-ladder-num">{toArabicDigits(stage.num)}</span>
                    <span className="kalam-ladder-pct">{pct}%</span>
                  </div>
                  <span className="kalam-ladder-title">{stage.title}</span>
                  <span className="kalam-ladder-meta">
                    {unit?.numberLabel ?? `المرحلة ${toArabicDigits(stage.num)}`} · {countLabel}
                  </span>
                </button>
                {idx < KALAM_LADDER_STAGES.length - 1 && (
                  <div className="kalam-ladder-arrow" aria-hidden="true">
                    <ArrowLeft size={16} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      <MosqueSkylineDivider label="مسار مسائل المقرر" />

      {view === 'roadmap' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <aside className="taped-note" style={{ maxWidth: '920px' }}>
            <strong style={{ color: 'var(--crimson)', fontSize: '0.8rem', display: 'block', marginBottom: '0.2rem' }}>
              بطاقة المنهجية · أصول التحقيق والمقابلة
            </strong>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)', lineHeight: 1.75 }}>
              {course.methodologyNote}
            </p>
          </aside>

          {course.units.map((unit, unitIdx) => {
            const unitLessons = unit.lessonIds
              .map((id) => course.lessons.find((l) => l.id === id))
              .filter(Boolean) as Lesson[];
            const bannerImg = UNIT_BANNER_IMAGES[unit.id] ?? UNIT_BANNER_IMAGES['unit-1'];

            return (
              <section
                key={unit.id}
                id={`section-${unit.id}`}
                style={{ display: 'flex', flexDirection: 'column', gap: '1rem', scrollMarginTop: '88px' }}
              >
                <div className="unit-heritage-banner">
                  <img
                    className="unit-banner-bg"
                    src={bannerImg.src}
                    alt={bannerImg.alt}
                    style={{ objectPosition: bannerImg.pos }}
                  />
                  <div className="unit-banner-content">
                    <div>
                      <span
                        className={`heritage-ribbon ${unitIdx % 2 === 1 ? 'lapis' : ''}`}
                        style={{ fontSize: '0.78rem', padding: '0.24rem 0.95rem 0.24rem 1.25rem' }}
                      >
                        {unit.numberLabel}
                      </span>
                    </div>
                    <h3 className="unit-banner-title">{unit.title}</h3>
                    <p className="unit-banner-sub">{unit.subtitle}</p>
                  </div>
                </div>

                {unit.id === 'unit-5' && (
                  <CategoriesMap onSelectLesson={onSelectLesson} compact />
                )}

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(335px, 1fr))',
                    gap: '1.05rem'
                  }}
                >
                  {unitLessons.map((lesson, lessonIdx) => {
                    const prog = computeLessonProgress(lesson, workspaces[lesson.id]);
                    const displayOrder = lesson.order ?? lessonIdx + 1;
                    return (
                      <article
                        key={lesson.id}
                        className="museum-plaque"
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '0.85rem'
                        }}
                      >
                        <CornerRosette pos="tr" />
                        <CornerRosette pos="tl" />
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.55rem', marginBottom: '0.55rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                              <RubElHizbMedallion num={displayOrder} />
                              <span className="pill pill-emerald">{lesson.numberLabel}</span>
                            </div>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                              <Clock size={13} />
                              {lesson.estimatedMinutes} د
                            </span>
                          </div>

                          <h4
                            style={{
                              margin: '0 0 0.35rem',
                              fontFamily: 'var(--font-matn)',
                              fontSize: '1.36rem',
                              lineHeight: 1.4
                            }}
                          >
                            {lesson.title}
                          </h4>

                          <p style={{ margin: '0 0 0.65rem', fontSize: '0.85rem', color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
                            {lesson.intro.hookQuestion}
                          </p>

                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                            <span className="pill pill-muted">
                              <BookOpen size={11} /> {lesson.passages.length} نصوص
                            </span>
                            <span className="pill pill-muted">
                              <Presentation size={11} /> {lesson.diagrams.length} خرائط
                            </span>
                            <span className="pill pill-muted">
                              <FlaskConical size={11} /> {lesson.arguments.length} قضايا
                            </span>
                            <span className="pill pill-muted">
                              <Brain size={11} /> {lesson.flashcards.length} بطاقة
                            </span>
                          </div>
                        </div>

                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: '0.3rem' }}>
                            <span>التقدم في المسألة</span>
                            <strong style={{ color: prog.pct === 100 ? 'var(--emerald)' : 'var(--ink-primary)' }}>
                              {prog.pct === 100 && <CheckCircle2 size={12} style={{ verticalAlign: 'middle', marginLeft: '3px' }} />}
                              {prog.pct}%
                            </strong>
                          </div>
                          <div className="progress-track" style={{ marginBottom: '0.8rem' }}>
                            <div className="progress-fill" style={{ width: `${prog.pct}%` }} />
                          </div>

                          <div style={{ display: 'flex', gap: '0.45rem' }}>
                            <button
                              className="btn btn-primary btn-sm"
                              style={{ flex: 1 }}
                              onClick={() => onSelectLesson(lesson.id, 'reader')}
                            >
                              ابدأ المذاكرة
                              <ArrowLeft size={14} />
                            </button>
                            <button
                              className="btn btn-sm"
                              onClick={() => onSelectLesson(lesson.id, 'board')}
                              title="فتح السبورة العلمية مباشرة"
                            >
                              <Presentation size={14} />
                              السبورة
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {view === 'categories' && (
        <CategoriesMap onSelectLesson={onSelectLesson} />
      )}

      {view === 'library' && (
        /* User's Local Kalam Library Shelf (from علم الكلام/) */
        <section className="card">
          <div className="library-heritage-banner">
            <img src={asset('andalus-scholars-art.jpg')} alt="علماء الأندلس وخزانة المخطوطات والكتب" />
            <div className="library-heritage-content">
              <span className="heritage-ribbon" style={{ fontSize: '0.76rem', padding: '0.2rem 0.85rem 0.2rem 1.2rem' }}>
                <BookMarked size={13} />
                خزانة مجلد «علم الكلام» المحلي
              </span>
              <h3 style={{ margin: '0.5rem 0 0.2rem', fontFamily: 'var(--font-display)', fontSize: '1.52rem', color: '#F2DB9C' }}>
                خزانة المخطوطات والمراجع المعتمدة
              </h3>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'rgba(250, 243, 226, 0.88)' }}>
                جردٌ مصنّف لكتبك المحفوظة في مجلد «علم الكلام»، بأغلفةٍ جلدية مذهّبة تُميّز المتون المدمجة نصياً عن المراجع المساندة.
              </p>
            </div>
          </div>

          <div className="card-header">
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: 'كل الكتب' },
                { id: 'kalam', label: 'الأمور العامة والكلام' },
                { id: 'falsafa', label: 'الحكمة والرد على الفلاسفة' },
                { id: 'maqulat', label: 'المقولات العشر' },
                { id: 'mantiq', label: 'المنطق والمناظرة' }
              ].map((s) => (
                <button
                  key={s.id}
                  className={`btn btn-sm ${shelfFilter === s.id ? 'btn-primary' : ''}`}
                  onClick={() => setShelfFilter(s.id as typeof shelfFilter)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="leather-shelf-grid">
            {visibleBooks.map((bk) => (
              <article
                key={bk.id}
                className={`leather-tome shelf-${bk.shelf}`}
              >
                <div className="leather-spine-band" aria-hidden="true" />
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    <span
                      className={`leather-badge ${
                        bk.integratedStatus === 'integrated' ? 'integrated' : ''
                      }`}
                    >
                      {bk.integratedStatus === 'integrated'
                        ? '✓ مدمج نصياً في الدروس'
                        : 'مرجع متاح في مجلدك'}
                    </span>
                    <span className="leather-badge">
                      <FileText size={11} /> {bk.format}
                    </span>
                  </div>

                  <h4 className="leather-tome-title">
                    {bk.title}
                  </h4>
                  <div className="leather-tome-author">
                    {bk.author}
                  </div>
                  <p className="leather-tome-desc">
                    {bk.description}
                  </p>
                </div>

                {bk.linkedLessons && bk.linkedLessons.length > 0 && (
                  <div className="leather-tome-footer">
                    <span style={{ opacity: 0.8 }}>مرتبط بـ:</span>
                    {bk.linkedLessons.map((tag) => (
                      <span
                        key={tag}
                        className="leather-badge"
                        style={{ fontSize: '0.68rem', padding: '0.1rem 0.45rem' }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {onOpenBook && (bk.id === 'bk-isfahani' || bk.id === 'bk-ibri') && (
                  <button
                    type="button"
                    className="btn btn-sm btn-gold"
                    style={{
                      width: '100%',
                      marginTop: '0.35rem',
                      background: 'rgba(207, 169, 88, 0.22)',
                      borderColor: 'rgba(235, 208, 138, 0.72)',
                      color: '#FFF3CE'
                    }}
                    onClick={() => onOpenBook(bk.id === 'bk-isfahani' ? 'isfahani' : 'ibri')}
                  >
                    <BookOpen size={14} />
                    اقرأ الكتاب كاملاً
                    <ArrowLeft size={14} />
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {view === 'glossary' && (
        /* Unified Course Glossary */
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">المسرد الاصطلاحي الجامع لمقرر الأمور العامة</h3>
              <p className="card-subtitle">
                ابحث في جميع المصطلحات الكلامية والفلسفية المحرّرة عبر مسائل المقرر ({course.lessons.length})، وانتقل مباشرةً إلى الدرس المعني.
              </p>
            </div>
            <div style={{ position: 'relative', minWidth: '280px', flex: '0 1 360px' }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  top: '50%',
                  right: '12px',
                  transform: 'translateY(-50%)',
                  color: 'var(--ink-muted)'
                }}
              />
              <input
                className="input-field"
                style={{ paddingInlineStart: '2.2rem' }}
                placeholder="ابحث عن مصطلح (مثال: التشكيك، المعدوم، التطبيق، الجوهر)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '0.85rem'
            }}
          >
            {allGlossaryEntries.map((item, idx) => (
              <div
                key={`${item.lessonId}-${idx}`}
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-parchment)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.5rem'
                }}
              >
                <div>
                  <strong style={{ color: 'var(--emerald)', display: 'block', marginBottom: '0.25rem' }}>
                    {item.term}
                  </strong>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                    {item.shortDef}
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', paddingTop: '0.35rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                    {item.lessonNumber}: {item.lessonTitle}
                  </span>
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={() => onSelectLesson(item.lessonId, 'reader')}
                  >
                    افتح الدرس
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
