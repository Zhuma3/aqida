import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Download,
  FlaskConical,
  GitCompare,
  LayoutGrid,
  Library,
  Moon,
  Presentation,
  Sparkles,
  Sun,
  Upload
} from 'lucide-react';
import { umurAmmaCourse } from './data/course';
import {
  CourseDefinition,
  HighlightColor,
  Lesson,
  ModuleId,
  RecallRating
} from './types/lesson';
import {
  computeNextReview,
  CustomPrimaryText,
  exportStudySummaryMarkdown,
  loadWorkspaceState,
  saveWorkspaceState,
  WorkspaceState
} from './utils/storage';
import { CourseDashboard, computeLessonProgress } from './components/CourseDashboard';
import { TextReader } from './components/TextReader';
import { IntellectualBoard } from './components/IntellectualBoard';
import { ComparativeView } from './components/ComparativeView';
import { ArgumentLab } from './components/ArgumentLab';
import { SmartRevision } from './components/SmartRevision';
import { SourcesPanel } from './components/SourcesPanel';
import { TutorDrawer } from './components/TutorDrawer';
import { BookReader, FullBookId } from './components/BookReader';

const CalligraphicCrest: React.FC = () => (
  <div className="brand-crest" aria-hidden="true">
    <svg className="brand-crest-svg" viewBox="0 0 64 64" fill="none">
      {/* 8-pointed Rub el Hizb star (two overlapping squares) */}
      <rect
        x="14"
        y="14"
        width="36"
        height="36"
        rx="2"
        fill="#1B4275"
        stroke="#CFA958"
        strokeWidth="2.2"
      />
      <rect
        x="14"
        y="14"
        width="36"
        height="36"
        rx="2"
        transform="rotate(45 32 32)"
        fill="#1F4E46"
        stroke="#CFA958"
        strokeWidth="2.2"
      />
      <circle cx="32" cy="32" r="15.5" fill="#132F54" stroke="#E2BE6F" strokeWidth="1.2" />
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fill="#F2DB9C"
        fontFamily="Amiri, serif"
        fontSize="26"
        fontWeight="700"
      >
        م
      </text>
    </svg>
  </div>
);

const FooterSkyline: React.FC = () => (
  <div className="footer-skyline" aria-hidden="true">
    <svg viewBox="0 0 1200 68" preserveAspectRatio="xMidYMax slice" fill="currentColor">
      {/* Subtle full-width mosque dome & twin minaret silhouette */}
      <path d="M0 68 V60 H260 V48 L266 20 L272 48 V60 H350 C350 48 364 42 372 42 C380 42 394 48 394 60 H470 V52 H505 V28 L510 10 L515 28 V52 H542 C544 30 568 16 600 10 C632 16 656 30 658 52 H685 V28 L690 10 L695 28 V52 H730 V60 H806 C806 48 820 42 828 42 C836 42 850 48 850 60 H928 V48 L934 20 L940 48 V60 H1200 V68 Z" />
      <circle cx="600" cy="7" r="2.2" />
    </svg>
  </div>
);

export const App: React.FC = () => {
  const [course, setCourse] = useState<CourseDefinition>(umurAmmaCourse);
  const [activeView, setActiveView] = useState<'course' | 'lesson' | 'books'>('course');
  const [activeBookId, setActiveBookId] = useState<FullBookId>('isfahani');
  const [activeLessonId, setActiveLessonId] = useState<string>(umurAmmaCourse.lessons[0].id);
  const [activeModule, setActiveModule] = useState<ModuleId>('reader');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [tutorOpen, setTutorOpen] = useState<boolean>(false);
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState<string | null>(null);
  const [workspaces, setWorkspaces] = useState<Record<string, WorkspaceState>>(() => {
    const initial: Record<string, WorkspaceState> = {};
    umurAmmaCourse.lessons.forEach((l) => {
      initial[l.id] = loadWorkspaceState(l.id);
    });
    return initial;
  });
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const activeLesson: Lesson =
    course.lessons.find((l) => l.id === activeLessonId) ?? course.lessons[0];
  const activeLessonIndex = course.lessons.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = activeLessonIndex > 0 ? course.lessons[activeLessonIndex - 1] : null;
  const nextLesson =
    activeLessonIndex >= 0 && activeLessonIndex < course.lessons.length - 1
      ? course.lessons[activeLessonIndex + 1]
      : null;

  const workspace: WorkspaceState =
    workspaces[activeLesson.id] ?? loadWorkspaceState(activeLesson.id);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const updateActiveWorkspace = (updater: (prev: WorkspaceState) => WorkspaceState) => {
    setWorkspaces((all) => {
      const current = all[activeLesson.id] ?? loadWorkspaceState(activeLesson.id);
      const updated = updater(current);
      saveWorkspaceState(activeLesson.id, updated);
      return { ...all, [activeLesson.id]: updated };
    });
  };

  const handleSelectLesson = (lessonId: string, initialModule: ModuleId = 'reader') => {
    setActiveLessonId(lessonId);
    setActiveModule(initialModule);
    setActiveView('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBook = (bookId: FullBookId) => {
    setActiveBookId(bookId);
    setActiveView('books');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTutor = (prompt?: string) => {
    if (prompt) setPendingTutorPrompt(prompt);
    setTutorOpen(true);
  };

  const handleAddHighlight = (
    passageId: string,
    text: string,
    color: HighlightColor,
    label: string
  ) => {
    updateActiveWorkspace((prev) => ({
      ...prev,
      highlights: [
        {
          id: `hl-${Date.now()}`,
          passageId,
          text,
          color,
          label,
          createdAt: new Date().toLocaleDateString('ar-EG')
        },
        ...prev.highlights
      ]
    }));
  };

  const handleRemoveHighlight = (id: string) => {
    updateActiveWorkspace((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((h) => h.id !== id)
    }));
  };

  const handleAddNote = (
    passageId: string | undefined,
    sectionLabel: string,
    content: string
  ) => {
    updateActiveWorkspace((prev) => ({
      ...prev,
      notes: [
        {
          id: `nt-${Date.now()}`,
          passageId,
          sectionLabel,
          content,
          createdAt: new Date().toLocaleDateString('ar-EG')
        },
        ...prev.notes
      ]
    }));
  };

  const handleRemoveNote = (id: string) => {
    updateActiveWorkspace((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id)
    }));
  };

  const handleSaveCustomSahaif = (data: CustomPrimaryText | null) => {
    updateActiveWorkspace((prev) => ({ ...prev, customSahaifText: data }));
  };

  const handleRateFlashcard = (cardId: string, rating: RecallRating) => {
    updateActiveWorkspace((prev) => ({
      ...prev,
      flashcardProgress: {
        ...prev.flashcardProgress,
        [cardId]: computeNextReview(prev.flashcardProgress[cardId], rating)
      }
    }));
  };

  const handleAnswerQuiz = (quizId: string, optionIndex: number) => {
    updateActiveWorkspace((prev) => ({
      ...prev,
      completedQuizzes: {
        ...prev.completedQuizzes,
        [quizId]: optionIndex
      }
    }));
  };

  const handleMarkLabComplete = (argId: string) => {
    updateActiveWorkspace((prev) => ({
      ...prev,
      completedLabs: {
        ...prev.completedLabs,
        [argId]: true
      }
    }));
  };

  const downloadMarkdown = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSummary = () => {
    const md = exportStudySummaryMarkdown(activeLesson, workspace);
    downloadMarkdown(`mudhakara-${activeLesson.id}.md`, md);
  };

  const handleExportFullCourseNotes = () => {
    const sections = course.lessons.map((l) =>
      exportStudySummaryMarkdown(l, workspaces[l.id] ?? loadWorkspaceState(l.id))
    );
    const fullDoc = `# دفتر المذاكرة الكامل — ${course.title}\n\n---\n\n${sections.join('\n\n---\n\n')}`;
    downloadMarkdown(`mudhakara-full-course-${course.id}.md`, fullDoc);
  };

  const handleImportLessonJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Lesson;
        if (parsed && parsed.id && parsed.title && Array.isArray(parsed.passages)) {
          setCourse((prev) => {
            const exists = prev.lessons.some((l) => l.id === parsed.id);
            const lessons = exists
              ? prev.lessons.map((l) => (l.id === parsed.id ? parsed : l))
              : [...prev.lessons, parsed];
            const units = prev.units.map((u, idx) =>
              idx === prev.units.length - 1 && !exists
                ? { ...u, lessonIds: [...u.lessonIds, parsed.id] }
                : u
            );
            return { ...prev, lessons, units };
          });
          setWorkspaces((all) => ({ ...all, [parsed.id]: loadWorkspaceState(parsed.id) }));
          handleSelectLesson(parsed.id, 'reader');
        }
      } catch {
        // ignore invalid JSON gracefully
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const activeProg = computeLessonProgress(activeLesson, workspace);

  const navItems: {
    id: ModuleId;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: 'reader',
      label: 'القارئ التفاعلي',
      icon: <BookOpen size={16} />,
      badge: `${activeLesson.passages.length}`
    },
    {
      id: 'board',
      label: 'السبورة العلمية',
      icon: <Presentation size={16} />,
      badge: `${activeLesson.diagrams.length}`
    },
    {
      id: 'compare',
      label: 'المقارنة النصية',
      icon: <GitCompare size={16} />,
      badge: `${activeLesson.comparisons.length}`
    },
    {
      id: 'lab',
      label: 'مختبر الأدلة',
      icon: <FlaskConical size={16} />,
      badge: `${Object.values(workspace.completedLabs).filter(Boolean).length}/${activeLesson.arguments.length}`
    },
    {
      id: 'revision',
      label: 'المذاكرة والمراجعة',
      icon: <Brain size={16} />,
      badge: `${activeProg.pct}%`
    },
    {
      id: 'sources',
      label: 'المصادر والتحقيق',
      icon: <Library size={16} />,
      badge: `${activeLesson.sources.length}`
    }
  ];

  return (
    <div className="app-shell">
      <div className="andalus-frieze" />
      {/* Top Workspace Navigation Bar */}
      <header className="topbar">
        <div className="topbar-inner">
          <div
            className="brand"
            style={{ cursor: 'pointer' }}
            onClick={() => setActiveView('course')}
            title="العودة إلى لوحة مقرر الأمور العامة"
          >
            <CalligraphicCrest />
            <div>
              <h1 className="brand-title">مُذَاكَرَة</h1>
              <div className="brand-subtitle">
                مقرر «الأمور العامة» · {course.lessons.length} مسألة في {course.units.length} وحدات
              </div>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              className={`btn btn-sm ${activeView === 'course' ? 'btn-primary' : ''}`}
              onClick={() => setActiveView('course')}
            >
              <LayoutGrid size={14} />
              لوحة المقرر
            </button>

            <button
              className={`btn btn-sm ${activeView === 'books' ? 'btn-primary' : ''}`}
              onClick={() => setActiveView('books')}
              title="قراءة شرح الأصفهاني وشرح العبري كاملاً"
            >
              <BookOpen size={14} />
              المكتبة المقروءة
            </button>

            {activeView === 'lesson' && (
              <select
                className="input-field"
                style={{ width: 'auto', maxWidth: '240px', padding: '0.36rem 0.65rem', fontSize: '0.82rem' }}
                value={activeLesson.id}
                onChange={(e) => handleSelectLesson(e.target.value, activeModule)}
                aria-label="الانتقال السريع بين مسائل المقرر"
              >
                {course.lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.numberLabel}: {l.title}
                  </option>
                ))}
              </select>
            )}

            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportLessonJson}
            />
            <button
              className="btn btn-sm"
              onClick={() => importInputRef.current?.click()}
              title="إضافة درس جديد بصيغة JSON إلى المقرر"
            >
              <Upload size={14} />
              استيراد درس
            </button>
            <button
              className="btn btn-sm"
              onClick={activeView === 'course' ? handleExportFullCourseNotes : handleExportSummary}
              title="تصدير المذاكرة بصيغة Markdown"
            >
              <Download size={14} />
              {activeView === 'course' ? 'تصدير المقرر' : 'تصدير الدرس'}
            </button>
            <button
              className="btn btn-sm btn-gold"
              onClick={() => handleOpenTutor()}
            >
              <Sparkles size={15} />
              الرفيق البحثي
            </button>
            <button
              className="btn btn-sm"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title="تبديل وضع المطالعة النهاري / الليلي"
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </div>
      </header>

      {activeView === 'course' ? (
        <main className="workspace-container">
          <CourseDashboard
            course={course}
            workspaces={workspaces}
            onSelectLesson={handleSelectLesson}
            onOpenBook={handleOpenBook}
            onExportFullCourseNotes={handleExportFullCourseNotes}
          />
        </main>
      ) : activeView === 'books' ? (
        <main className="workspace-container">
          <BookReader
            initialBookId={activeBookId}
            onSelectBook={setActiveBookId}
            onBackToCourse={() => setActiveView('course')}
          />
        </main>
      ) : (
        <>
          {/* Lesson Hero Banner & Module Switcher */}
          <section className="lesson-banner">
            <div className="lesson-banner-inner">
              <div className="lesson-meta-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={() => setActiveView('course')}
                  >
                    <ArrowRight size={14} />
                    جميع المسائل
                  </button>
                  <span className="lesson-kicker">
                    {activeLesson.discipline} · {activeLesson.chapter}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: '210px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                    إنجاز المسألة: <strong>{activeProg.pct}%</strong>
                  </span>
                  <div className="progress-track" style={{ flex: 1 }}>
                    <div className="progress-fill" style={{ width: `${activeProg.pct}%` }} />
                  </div>
                </div>
              </div>

              <h2 className="lesson-title">
                {activeLesson.numberLabel}: {activeLesson.title}
              </h2>

              <div className="lesson-scholars">
                {activeLesson.scholars.map((s) => (
                  <span key={s}>• {s}</span>
                ))}
                <span>• حواشيك: {workspace.notes.length}</span>
                <span>• تظليلاتك: {workspace.highlights.length}</span>
              </div>

              <nav className="module-nav" aria-label="وحدات الدرس">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveModule(item.id)}
                    className={`module-tab ${activeModule === item.id ? 'active' : ''}`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge && <span className="tab-badge">{item.badge}</span>}
                  </button>
                ))}
              </nav>
            </div>
          </section>

          {/* Active Lesson Workspace */}
          <main className="workspace-container">
            {activeModule === 'reader' && (
              <TextReader
                key={activeLesson.id}
                lesson={activeLesson}
                highlights={workspace.highlights}
                notes={workspace.notes}
                customSahaif={workspace.customSahaifText}
                onAddHighlight={handleAddHighlight}
                onRemoveHighlight={handleRemoveHighlight}
                onAddNote={handleAddNote}
                onRemoveNote={handleRemoveNote}
                onSaveCustomSahaif={handleSaveCustomSahaif}
                onAskTutor={(prompt) => handleOpenTutor(prompt)}
              />
            )}

            {activeModule === 'board' && (
              <IntellectualBoard
                key={activeLesson.id}
                lesson={activeLesson}
                onAskTutor={(prompt) => handleOpenTutor(prompt)}
              />
            )}

            {activeModule === 'compare' && (
              <ComparativeView
                key={activeLesson.id}
                lesson={activeLesson}
                customSahaif={workspace.customSahaifText}
                onSaveCustomSahaif={handleSaveCustomSahaif}
                onAskTutor={(prompt) => handleOpenTutor(prompt)}
              />
            )}

            {activeModule === 'lab' && (
              <ArgumentLab
                key={activeLesson.id}
                lesson={activeLesson}
                completedLabs={workspace.completedLabs}
                onMarkLabComplete={handleMarkLabComplete}
                onAskTutor={(prompt) => handleOpenTutor(prompt)}
              />
            )}

            {activeModule === 'revision' && (
              <SmartRevision
                key={activeLesson.id}
                lesson={activeLesson}
                flashcardProgress={workspace.flashcardProgress}
                completedQuizzes={workspace.completedQuizzes}
                onRateFlashcard={handleRateFlashcard}
                onAnswerQuiz={handleAnswerQuiz}
              />
            )}

            {activeModule === 'sources' && <SourcesPanel key={activeLesson.id} lesson={activeLesson} />}

            {/* Lesson Sequential Footer Navigation */}
            <div
              className="card-parchment"
              style={{
                marginTop: '2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap'
              }}
            >
              <div>
                {prevLesson ? (
                  <button
                    className="btn"
                    onClick={() => handleSelectLesson(prevLesson.id, 'reader')}
                  >
                    <ArrowRight size={15} />
                    السابقة: {prevLesson.numberLabel} — {prevLesson.title}
                  </button>
                ) : (
                  <button className="btn" onClick={() => setActiveView('course')}>
                    <LayoutGrid size={15} />
                    العودة إلى لوحة المقرر
                  </button>
                )}
              </div>

              <div>
                {nextLesson ? (
                  <button
                    className="btn btn-primary"
                    onClick={() => handleSelectLesson(nextLesson.id, 'reader')}
                  >
                    التالية: {nextLesson.numberLabel} — {nextLesson.title}
                    <ArrowLeft size={15} />
                  </button>
                ) : (
                  <button className="btn btn-gold" onClick={() => setActiveView('course')}>
                    أتممت مسائل المقرر ({course.lessons.length}) · عرض لوحة المقرر
                  </button>
                )}
              </div>
            </div>
          </main>
        </>
      )}

      <FooterSkyline />
      <footer className="app-footer">
        <strong>مُذَاكَرَة</strong> <span style={{ color: 'var(--antique-gold)', marginInline: '0.35rem' }}>✦</span> مقرر الأمور العامة الكامل <span style={{ color: 'var(--antique-gold)', marginInline: '0.35rem' }}>✦</span> النص التراثي المحقق في المركز، والذكاء الاصطناعي مساعدٌ للدارس والمعلّم لا بديلٌ عن الكتاب والعالم.
      </footer>

      <TutorDrawer
        key={activeLesson.id}
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        lesson={activeLesson}
        customSahaif={workspace.customSahaifText}
        pendingPrompt={pendingTutorPrompt}
        onConsumePendingPrompt={() => setPendingTutorPrompt(null)}
      />
    </div>
  );
};

export default App;
