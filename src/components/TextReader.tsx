import React, { useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Highlighter,
  Layers,
  MessageSquarePlus,
  PlusCircle,
  Scale,
  ScrollText,
  Sparkles,
  Trash2
} from 'lucide-react';
import {
  GlossaryTerm,
  HighlightColor,
  Lesson,
  LessonStudyLogs,
  StudentHighlight,
  StudentNote,
  TextPassage
} from '../types/lesson';
import { CustomPrimaryText } from '../utils/storage';

type StudyLogTabId = 'qawaid' | 'mustalahat' | 'ishkalat' | 'fawaid';

const RUBRIC_REGEX =
  /(^|[\s«»"()[\].,،؛:])(فإن قيل|إن قيل|والجواب|الجواب|فائدة:|قوله|أقول|قلتُ|قلت|قال|قيل|قلنا)(?=$|[\s«»"()[\].,،؛:])/g;

function renderRubricatedText(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  for (const match of text.matchAll(RUBRIC_REGEX)) {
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

const FolioCornerRosette: React.FC<{ pos: 'tr' | 'tl' | 'br' | 'bl' }> = ({ pos }) => (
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

const UnwanHeader: React.FC<{ lesson: Lesson }> = ({ lesson }) => (
  <section className="unwan-header" aria-label="سرلوحة المسألة">
    <img
      className="unwan-backdrop"
      src={`${import.meta.env.BASE_URL}assets/manuscript-astrolabe.jpg`}
      alt="زخرفة مخطوطات وإسطرلاب"
    />
    <div className="unwan-crown-wrap" aria-hidden="true">
      <svg className="unwan-crest-svg" viewBox="0 0 900 56" preserveAspectRatio="none" fill="none">
        {/* Horizontal gold & crimson rule */}
        <line x1="0" y1="50" x2="900" y2="50" stroke="#CFA958" strokeWidth="2.2" />
        <line x1="0" y1="45" x2="900" y2="45" stroke="#8F2D27" strokeWidth="1.2" opacity="0.85" />
        {/* Side floral-geometric diamond rosettes */}
        <path d="M90 30 L108 18 L126 30 L108 42 Z" fill="#1F4E46" stroke="#E2BE6F" strokeWidth="1.5" />
        <circle cx="108" cy="30" r="4" fill="#CFA958" />
        <path d="M774 30 L792 18 L810 30 L792 42 Z" fill="#1F4E46" stroke="#E2BE6F" strokeWidth="1.5" />
        <circle cx="792" cy="30" r="4" fill="#CFA958" />
        {/* Central Sarlawh Multi-Lobed Dome */}
        <path
          d="M280 50 Q315 50 338 30 Q365 16 400 18 Q425 4 450 2 Q475 4 500 18 Q535 16 562 30 Q585 50 620 50 Z"
          fill="#1B4275"
          stroke="#E2BE6F"
          strokeWidth="2.2"
        />
        <path
          d="M342 46 Q372 26 405 28 Q428 14 450 11 Q472 14 495 28 Q528 26 558 46 Z"
          fill="#8F2D27"
          stroke="#CFA958"
          strokeWidth="1.2"
        />
        <circle cx="450" cy="31" r="8" fill="#1F4E46" stroke="#F2DB9C" strokeWidth="1.5" />
        <path d="M450 21 L453 28 L460 31 L453 34 L450 41 L447 34 L440 31 L447 28 Z" fill="#F2DB9C" />
      </svg>
    </div>

    <div className="unwan-cartouche">
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
        <span className="pill pill-crimson">{lesson.numberLabel}</span>
        <span className="pill pill-gold">{lesson.discipline}</span>
      </div>
      <h3 className="unwan-title">{lesson.title}</h3>
      <div className="unwan-meta">
        <span>{lesson.chapter}</span>
        <span style={{ color: 'var(--antique-gold)' }}>۞</span>
        <span>{lesson.passages.length} نصوص محقّقة</span>
        <span style={{ color: 'var(--antique-gold)' }}>۞</span>
        <span>{lesson.scholars.length} من الأعلام</span>
      </div>
    </div>
  </section>
);

function getEffectiveStudyLogs(lesson: Lesson): LessonStudyLogs {
  if (lesson.studyLogs) return lesson.studyLogs;

  const qawaid = lesson.passages.flatMap((p) =>
    p.breakdown.map((unit) => ({
      id: `${p.id}-${unit.id}`,
      rule: unit.takeaway,
      explanation: unit.explanation,
      source: `${p.book} · ${p.citationLabel}`
    }))
  );

  const ishkalat = lesson.arguments.map((arg) => {
    const objPiece = arg.pieces.find((pc) => pc.role === 'objection');
    const resPiece = arg.pieces.find((pc) => pc.role === 'response');
    return {
      id: arg.id,
      title: arg.title,
      objection: objPiece?.text ?? arg.question,
      objector: 'إشكال أورد في المسألة',
      response: resPiece?.text ?? arg.verdictExplanation,
      responder: arg.scholar,
      verification: arg.verdictExplanation,
      source: arg.sourceCitation
    };
  });

  const fawaid = lesson.passages.map((p) => ({
    id: `faida-${p.id}`,
    title: p.title,
    benefit: p.analyticalNote,
    source: `${p.book} · ${p.citationLabel}`
  }));

  return { qawaid, ishkalat, fawaid };
}

interface TextReaderProps {
  lesson: Lesson;
  highlights: StudentHighlight[];
  notes: StudentNote[];
  customSahaif: CustomPrimaryText | null;
  onAddHighlight: (passageId: string, text: string, color: HighlightColor, label: string) => void;
  onRemoveHighlight: (id: string) => void;
  onAddNote: (passageId: string | undefined, sectionLabel: string, content: string) => void;
  onRemoveNote: (id: string) => void;
  onSaveCustomSahaif: (data: CustomPrimaryText | null) => void;
  onAskTutor: (prompt: string) => void;
}

const HIGHLIGHT_PRESETS: { color: HighlightColor; label: string }[] = [
  { color: 'emerald', label: 'تحرير / تعريف' },
  { color: 'gold', label: 'فائدة / تنبيه' },
  { color: 'crimson', label: 'إشكال / اعتراض' }
];

export const TextReader: React.FC<TextReaderProps> = ({
  lesson,
  highlights,
  notes,
  customSahaif,
  onAddHighlight,
  onRemoveHighlight,
  onAddNote,
  onRemoveNote,
  onSaveCustomSahaif,
  onAskTutor
}) => {
  const [selectedPassageId, setSelectedPassageId] = useState<string>(lesson.passages[0].id);
  const [selectedTermId, setSelectedTermId] = useState<string>(
    Object.keys(lesson.glossary)[0] ?? ''
  );
  const [viewMode, setViewMode] = useState<'matn' | 'breakdown' | 'both'>('both');
  const [noteInput, setNoteInput] = useState('');
  const [highlightText, setHighlightText] = useState('');
  const [highlightColor, setHighlightColor] = useState<HighlightColor>('emerald');
  const [showSahaifEditor, setShowSahaifEditor] = useState(false);
  const [sahaifDraft, setSahaifDraft] = useState(customSahaif?.text ?? '');
  const [sahaifPageRef, setSahaifPageRef] = useState(
    customSahaif?.pageRef ?? lesson.pendingPrimaryPrompt.sectionTitle
  );
  const [studyLogTab, setStudyLogTab] = useState<StudyLogTabId>('qawaid');

  const studyLogs = getEffectiveStudyLogs(lesson);
  const glossaryEntries = Object.values(lesson.glossary);

  const activePassage: TextPassage =
    lesson.passages.find((p) => p.id === selectedPassageId) ?? lesson.passages[0];
  const activeTerm: GlossaryTerm | undefined = lesson.glossary[selectedTermId];

  const handleCaptureSelection = () => {
    const sel = window.getSelection()?.toString().trim();
    if (sel && sel.length > 2) {
      setHighlightText(sel);
    }
  };

  const handleSaveHighlight = () => {
    if (!highlightText.trim()) return;
    const preset = HIGHLIGHT_PRESETS.find((p) => p.color === highlightColor) ?? HIGHLIGHT_PRESETS[0];
    onAddHighlight(activePassage.id, highlightText.trim(), highlightColor, preset.label);
    setHighlightText('');
  };

  const handleSaveNote = () => {
    if (!noteInput.trim()) return;
    onAddNote(activePassage.id, activePassage.title, noteInput.trim());
    setNoteInput('');
  };

  const handleSaveSahaif = () => {
    if (!sahaifDraft.trim()) {
      onSaveCustomSahaif(null);
    } else {
      onSaveCustomSahaif({
        text: sahaifDraft.trim(),
        pageRef: sahaifPageRef.trim(),
        updatedAt: new Date().toLocaleDateString('ar-EG')
      });
    }
    setShowSahaifEditor(false);
  };

  const passageHighlights = highlights.filter((h) => h.passageId === activePassage.id);
  const passageNotes = notes.filter((n) => n.passageId === activePassage.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      {/* Illuminated Manuscript Sarlawh / Unwan Header */}
      <UnwanHeader lesson={lesson} />

      {/* Introductory framing card */}
      <section className="card-parchment">
        <div className="card-header">
          <div>
            <span className="pill pill-emerald">أولاً · تحرير المصطلحات ومفتاح المسألة</span>
            <h2 className="card-title" style={{ marginTop: '0.5rem', fontSize: '1.22rem' }}>
              {lesson.intro.hookQuestion}
            </h2>
          </div>
          <button
            className="btn btn-gold btn-sm"
            onClick={() => onAskTutor(`لخّص لي أبرز محاور «${lesson.title}» في ثلاث نقاط.`)}
          >
            <Sparkles size={15} />
            اسأل المساعد البحثي
          </button>
        </div>
        <p style={{ margin: '0 0 1rem', color: 'var(--ink-secondary)' }}>{lesson.intro.importance}</p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1rem'
          }}
        >
          {lesson.intro.quickConcepts.map((item) => (
            <div key={item.term} className="taped-note">
              <strong style={{ color: 'var(--emerald)', display: 'block', marginBottom: '0.3rem', fontFamily: 'var(--font-matn)', fontSize: '1.08rem' }}>
                {item.term}
              </strong>
              <p style={{ margin: '0 0 0.45rem', fontSize: '0.88rem' }}>{item.meaning}</p>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                <strong>مثال:</strong> {item.example}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Main Reader + Interactive Margin Glossary */}
      <div className="two-col-layout">
        {/* Right Column (RTL start): Classical Passages */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Passage selector pills */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {lesson.passages.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => setSelectedPassageId(p.id)}
                className={`btn ${selectedPassageId === p.id ? 'btn-primary' : ''}`}
                style={{ fontSize: '0.83rem' }}
              >
                <span>النص {idx + 1}:</span>
                <span>{p.scholar.split(' ')[0]} {p.scholar.split(' ')[1]}</span>
              </button>
            ))}
          </div>

          <article className="card">
            <div className="card-header">
              <div>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                  <span
                    className={`pill ${
                      activePassage.attestationType === 'verbatim'
                        ? 'pill-emerald'
                        : activePassage.attestationType === 'reported-critique'
                        ? 'pill-gold'
                        : 'pill-sapphire'
                    }`}
                  >
                    {activePassage.attestationType === 'verbatim'
                      ? 'نص أصلي مباشر'
                      : activePassage.attestationType === 'reported-critique'
                      ? 'حكاية ونقد — يتطلب مقابلة المتن'
                      : 'شهادة تراثية تكميلية'}
                  </span>
                  <span className="pill pill-muted">
                    <BookOpen size={13} />
                    {activePassage.book} · {activePassage.citationLabel}
                  </span>
                </div>
                <h3 className="card-title">{activePassage.title}</h3>
                <p className="card-subtitle">{activePassage.subtitle}</p>
              </div>

              <div style={{ display: 'flex', gap: '0.35rem' }}>
                {(['matn', 'both', 'breakdown'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setViewMode(m)}
                    className={`btn btn-sm ${viewMode === m ? 'btn-primary' : ''}`}
                  >
                    {m === 'matn' ? 'المتن فقط' : m === 'breakdown' ? 'التفكيك' : 'المتن + الشرح'}
                  </button>
                ))}
              </div>
            </div>

            {activePassage.attestationNote && (
              <div className="callout callout-gold">
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--gold)' }} />
                <span>{activePassage.attestationNote}</span>
              </div>
            )}

            {/* Interactive Illuminated Folio Matn Passage */}
            {(viewMode === 'matn' || viewMode === 'both') && (
              <div
                className={`matn-box ${
                  activePassage.attestationType === 'reported-critique' ? 'reported' : ''
                }`}
                onMouseUp={handleCaptureSelection}
              >
                <FolioCornerRosette pos="tr" />
                <FolioCornerRosette pos="tl" />
                <div className="matn-folio-head">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <BookOpen size={14} />
                    <span>ورقة المخطوط المحقّقة · النص الأصلي (المتن والشرح)</span>
                  </span>
                  <span style={{ color: 'var(--crimson)', fontWeight: 600, fontSize: '0.73rem' }}>
                    روعيَ تمييز ألفاظ الرواية بالمداد الأحمر (قال / أقول / قلتُ / قيل)
                  </span>
                </div>
                <p className="matn-text">
                  {activePassage.segments.map((seg, i) =>
                    seg.termId ? (
                      <span
                        key={i}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedTermId(seg.termId!)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setSelectedTermId(seg.termId!);
                        }}
                        className={`matn-token ${
                          selectedTermId === seg.termId ? 'selected' : ''
                        } ${seg.emphasis === 'objection' ? 'emphasis-objection' : ''}`}
                        title="انقر لفتح تحرير المصطلح في الحاشية التفاعلية"
                      >
                        {seg.text}
                      </span>
                    ) : (
                      <React.Fragment key={i}>{renderRubricatedText(seg.text)}</React.Fragment>
                    )
                  )}
                </p>
                <div
                  style={{
                    marginTop: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    flexWrap: 'wrap',
                    fontSize: '0.8rem',
                    color: 'var(--ink-muted)'
                  }}
                >
                  <span>انقر على أي مصطلح منقّط لفتح شرحه، أو حدّد جملة بالماوس لتظليلها.</span>
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={() =>
                      onAskTutor(
                        `اشرح لي البنية المنطقية لهذا الموضع: ${activePassage.title} (${activePassage.citationLabel})`
                      )
                    }
                  >
                    <Sparkles size={14} />
                    حلّل هذا الموضع
                  </button>
                </div>
              </div>
            )}

            {/* Quick Highlight Bar */}
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                flexWrap: 'wrap',
                alignItems: 'center',
                padding: '0.7rem 0.85rem',
                background: 'var(--bg-muted)',
                borderRadius: '10px',
                marginTop: '0.75rem'
              }}
            >
              <Highlighter size={16} style={{ color: 'var(--gold)' }} />
              <input
                className="input-field"
                style={{ flex: '1 1 220px', background: 'var(--bg-surface)' }}
                placeholder="حدّد عبارة من المتن أو اكتبها هنا لحفظها كتظليل..."
                value={highlightText}
                onChange={(e) => setHighlightText(e.target.value)}
              />
              <div style={{ display: 'flex', gap: '0.3rem' }}>
                {HIGHLIGHT_PRESETS.map((p) => (
                  <button
                    key={p.color}
                    type="button"
                    onClick={() => setHighlightColor(p.color)}
                    className={`btn btn-sm ${highlightColor === p.color ? 'btn-primary' : ''}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <button className="btn btn-sm btn-gold" onClick={handleSaveHighlight}>
                <PlusCircle size={14} />
                تظليل
              </button>
            </div>

            {/* Breakdown Units */}
            {(viewMode === 'breakdown' || viewMode === 'both') && (
              <div className="breakdown-list">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                  <Layers size={16} />
                  <span>الشرح والتفكيك وحدةً بوحدة</span>
                </div>
                {activePassage.breakdown.map((unit) => (
                  <div key={unit.id} className="breakdown-item">
                    <p className="breakdown-excerpt">{unit.excerpt}</p>
                    <h4 style={{ margin: '0 0 0.35rem', fontSize: '0.96rem' }}>{unit.heading}</h4>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                      {unit.explanation}
                    </p>
                    {unit.example && (
                      <p style={{ margin: '0.45rem 0 0', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                        <strong>مثال تطبيقي:</strong> {unit.example}
                      </p>
                    )}
                    <div className="breakdown-takeaway">الضابط: {unit.takeaway}</div>
                  </div>
                ))}
              </div>
            )}

            {activePassage.verificationNote && (
              <div className="verification-box">
                <div className="verification-box-title">
                  <Scale size={15} />
                  <span>التحقيق والمحاكمة (نقد الأدلة وتدقيق النسبة)</span>
                </div>
                <p className="verification-box-text">{activePassage.verificationNote}</p>
              </div>
            )}

            <div className="callout callout-emerald" style={{ marginTop: '1rem' }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--emerald)' }} />
              <span>
                <strong>خلاصة الموضع:</strong> {activePassage.analyticalNote}
              </span>
            </div>
          </article>

          {/* Four Structured Study Registers as Protruding Indexed Folio Tabs */}
          <section className="folio-registers">
            <div className="folio-registers-header">
              <div>
                <span className="heritage-ribbon lapis" style={{ fontSize: '0.78rem', padding: '0.24rem 0.95rem 0.24rem 1.25rem' }}>
                  <ScrollText size={13} />
                  السجلات العلمية الأربعة للدرس
                </span>
                <h3 className="card-title" style={{ marginTop: '0.5rem', fontFamily: 'var(--font-matn)', fontSize: '1.35rem' }}>
                  فهرس التحرير والاستذكار لمسألة «{lesson.title}»
                </h3>
              </div>
            </div>

            <div className="folio-tabs-bar" role="tablist" aria-label="السجلات العلمية الأربعة">
              <button
                type="button"
                role="tab"
                aria-selected={studyLogTab === 'qawaid'}
                className={`folio-tab ${studyLogTab === 'qawaid' ? 'active' : ''}`}
                onClick={() => setStudyLogTab('qawaid')}
              >
                <span>سجل القواعد</span>
                <span className="tab-badge">{studyLogs.qawaid.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studyLogTab === 'mustalahat'}
                className={`folio-tab tone-lapis ${studyLogTab === 'mustalahat' ? 'active' : ''}`}
                onClick={() => setStudyLogTab('mustalahat')}
              >
                <span>سجل المصطلحات</span>
                <span className="tab-badge">{glossaryEntries.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studyLogTab === 'ishkalat'}
                className={`folio-tab tone-crimson ${studyLogTab === 'ishkalat' ? 'active' : ''}`}
                onClick={() => setStudyLogTab('ishkalat')}
              >
                <span>سجل الإشكالات</span>
                <span className="tab-badge">{studyLogs.ishkalat.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={studyLogTab === 'fawaid'}
                className={`folio-tab tone-gold ${studyLogTab === 'fawaid' ? 'active' : ''}`}
                onClick={() => setStudyLogTab('fawaid')}
              >
                <span>سجل الفوائد</span>
                <span className="tab-badge">{studyLogs.fawaid.length}</span>
              </button>
            </div>

            <div className="folio-body-card">
              {studyLogTab === 'qawaid' && (
                <div className="study-log-grid">
                  {studyLogs.qawaid.map((item, idx) => (
                    <div key={item.id} className="study-log-card rule">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' }}>
                        <span className="pill pill-emerald">قاعدة {idx + 1}</span>
                      </div>
                      <strong style={{ display: 'block', fontSize: '0.96rem', marginBottom: '0.3rem', color: 'var(--ink-primary)' }}>
                        {item.rule}
                      </strong>
                      <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                        {item.explanation}
                      </p>
                      <div className="study-log-meta">المصدر: {item.source}</div>
                    </div>
                  ))}
                </div>
              )}

              {studyLogTab === 'mustalahat' && (
                <div className="study-log-grid">
                  {glossaryEntries.map((term) => (
                    <div key={term.id} className="study-log-card term">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
                        <strong style={{ fontSize: '0.98rem', color: 'var(--sapphire)' }}>{term.term}</strong>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          onClick={() => setSelectedTermId(term.id)}
                        >
                          فتح في الحاشية
                        </button>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.3rem', color: 'var(--emerald)' }}>
                        {term.shortDef}
                      </div>
                      <p style={{ margin: 0, fontSize: '0.87rem', color: 'var(--ink-secondary)' }}>
                        {term.fullExplanation}
                      </p>
                      {term.example && (
                        <p style={{ margin: '0.4rem 0 0', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                          <strong>مثال:</strong> {term.example}
                        </p>
                      )}
                      {term.sourceNote && (
                        <div className="study-log-meta">التوثيق: {term.sourceNote}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {studyLogTab === 'ishkalat' && (
                <div className="study-log-grid">
                  {studyLogs.ishkalat.map((item, idx) => (
                    <div key={item.id} className="study-log-card objection">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.3rem' }}>
                        <span className="pill pill-crimson">إشكال {idx + 1}</span>
                        <strong style={{ fontSize: '0.96rem' }}>{item.title}</strong>
                      </div>
                      <div className="ishkal-split">
                        <div className="ishkal-part q">
                          <strong>الإشكال{item.objector ? ` (${item.objector})` : ''}:</strong>{' '}
                          {item.objection}
                        </div>
                        <div className="ishkal-part a">
                          <strong>الجواب{item.responder ? ` (${item.responder})` : ''}:</strong>{' '}
                          {item.response}
                        </div>
                        {item.verification && (
                          <div className="ishkal-part v">
                            <strong>التحقيق:</strong> {item.verification}
                          </div>
                        )}
                      </div>
                      <div className="study-log-meta">المصدر: {item.source}</div>
                    </div>
                  ))}
                </div>
              )}

              {studyLogTab === 'fawaid' && (
                <div className="study-log-grid">
                  {studyLogs.fawaid.map((item, idx) => (
                    <div key={item.id} className="study-log-card benefit">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.3rem' }}>
                        <span className="pill pill-gold">فائدة {idx + 1}</span>
                        <strong style={{ fontSize: '0.96rem' }}>{item.title}</strong>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.89rem', color: 'var(--ink-secondary)' }}>
                        {item.benefit}
                      </p>
                      <div className="study-log-meta">المصدر: {item.source}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Pending Primary Text Workbench: Al-Saha'if al-Ilahiyyah */}
          <section className="card" style={{ borderStyle: customSahaif ? 'solid' : 'dashed', borderColor: 'var(--gold-border)' }}>
            <div className="card-header">
              <div>
                <span className="pill pill-gold">موضع المقابلة الحرفية · متن السمرقندي</span>
                <h3 className="card-title" style={{ marginTop: '0.4rem' }}>
                  {lesson.pendingPrimaryPrompt.bookTitle} — {lesson.pendingPrimaryPrompt.sectionTitle}
                </h3>
                <p className="card-subtitle">{lesson.pendingPrimaryPrompt.editionTarget}</p>
              </div>
              <button
                className="btn btn-sm btn-gold"
                onClick={() => setShowSahaifEditor((v) => !v)}
              >
                {showSahaifEditor ? 'إغلاق المحرر' : customSahaif ? 'تعديل النص المدرج' : 'إدراج النص المحقّق'}
              </button>
            </div>

            {!showSahaifEditor && !customSahaif && (
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                {lesson.pendingPrimaryPrompt.guidance}
              </p>
            )}

            {!showSahaifEditor && customSahaif && (
              <div className="matn-box">
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginBottom: '0.4rem' }}>
                  {customSahaif.pageRef} · حُفظ في {customSahaif.updatedAt}
                </div>
                <p className="matn-text" style={{ fontSize: '1.28rem' }}>
                  {customSahaif.text}
                </p>
              </div>
            )}

            {showSahaifEditor && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <input
                  className="input-field"
                  value={sahaifPageRef}
                  onChange={(e) => setSahaifPageRef(e.target.value)}
                  placeholder="المرجع والصفحة (مثلاً: طبعة أحمد عبد الرحمن الشريف، ص ...)"
                />
                <textarea
                  className="textarea-field"
                  rows={5}
                  value={sahaifDraft}
                  onChange={(e) => setSahaifDraft(e.target.value)}
                  placeholder="الصق هنا النص الحرفي للفصل الثالث: «في أن الوجود زائد على الماهيات» من كتاب الصحائف الإلهية..."
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-primary btn-sm" onClick={handleSaveSahaif}>
                    حفظ النص في مساحة المذاكرة
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={() => setShowSahaifEditor(false)}
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Left Column (RTL end): Interactive Glossary Margin + Personal Highlights & Notes */}
        <aside className="sticky-panel">
          {/* Glossary Inspector */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: '0.7rem' }}>
              <div>
                <span className="pill pill-sapphire">
                  <BookMarked size={13} />
                  الحاشية التفاعلية للمصطلح
                </span>
                <h3 className="card-title" style={{ marginTop: '0.45rem' }}>
                  {activeTerm?.term ?? 'اختر مصطلحاً من المتن'}
                </h3>
              </div>
            </div>

            {activeTerm && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: '0.92rem', color: 'var(--emerald)' }}>
                  {activeTerm.shortDef}
                </p>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                  {activeTerm.fullExplanation}
                </p>
                {activeTerm.example && (
                  <div
                    style={{
                      padding: '0.65rem 0.8rem',
                      borderRadius: '8px',
                      background: 'var(--bg-parchment)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '0.85rem'
                    }}
                  >
                    <strong>المثال:</strong> {activeTerm.example}
                  </div>
                )}
                {activeTerm.sourceNote && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                    <strong>التوثيق:</strong> {activeTerm.sourceNote}
                  </div>
                )}
                {activeTerm.relatedTerms && activeTerm.relatedTerms.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', paddingTop: '0.35rem' }}>
                    {activeTerm.relatedTerms.map((rt) =>
                      lesson.glossary[rt] ? (
                        <button
                          key={rt}
                          onClick={() => setSelectedTermId(rt)}
                          className="btn btn-sm"
                        >
                          {lesson.glossary[rt].term}
                        </button>
                      ) : null
                    )}
                  </div>
                )}
              </div>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '1rem 0' }} />
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginBottom: '0.45rem' }}>
              فهرس مصطلحات الدرس السريع:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {Object.values(lesson.glossary).map((g) => (
                <button
                  key={g.id}
                  onClick={() => setSelectedTermId(g.id)}
                  className={`btn btn-sm ${selectedTermId === g.id ? 'btn-primary' : ''}`}
                  style={{ fontSize: '0.76rem', padding: '0.25rem 0.55rem' }}
                >
                  {g.term.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Personal Notes & Highlights for this passage */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: '0.7rem' }}>
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <MessageSquarePlus size={17} style={{ color: 'var(--emerald)' }} />
                حواشيك وتظليلاتك على هذا النص
              </h3>
            </div>

            <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.85rem' }}>
              <input
                className="input-field"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveNote()}
                placeholder="دوّن فائدة أو استشكالاً شخصياً..."
              />
              <button className="btn btn-primary btn-sm" onClick={handleSaveNote}>
                حفظ
              </button>
            </div>

            {passageHighlights.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.8rem' }}>
                {passageHighlights.map((h) => (
                  <div
                    key={h.id}
                    className={`highlight-tag ${h.color}`}
                    style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}
                  >
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, opacity: 0.85 }}>{h.label}</div>
                      <div>«{h.text}»</div>
                    </div>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => onRemoveHighlight(h.id)}
                      title="حذف التظليل"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {passageNotes.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                لا توجد حواشٍ شخصية على هذا الموضع بعد. كل ما تدوّنه يُحفظ تلقائياً ويمكن تصديره كملخص Markdown.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {passageNotes.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: '0.65rem 0.8rem',
                      borderRadius: '8px',
                      background: 'var(--bg-muted)',
                      fontSize: '0.86rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '0.5rem'
                    }}
                  >
                    <div>
                      <div>{n.content}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                        {n.createdAt}
                      </div>
                    </div>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => onRemoveNote(n.id)}
                      title="حذف الملاحظة"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
