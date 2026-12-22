import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  GitCompare,
  List,
  Minus,
  Plus,
  Printer,
  ScrollText,
  Search,
  Sparkles,
  X
} from 'lucide-react';

export type FullBookId = 'isfahani' | 'ibri';

export interface BookBlock {
  type: 'matn' | 'sharh' | 'sharh-label' | 'note';
  text: string;
  highlight?: boolean;
}

export interface BookSection {
  id: string;
  chapter: string;
  title: string;
  blocks: BookBlock[];
}

export interface FullBookData {
  id: FullBookId;
  title: string;
  shortTitle: string;
  author: string;
  authorDeath: string;
  matnTitle: string;
  matnAuthor: string;
  sourceFile: string;
  totalParagraphs: number;
  totalBlocks: number;
  totalWords: number;
  totalSections: number;
  sections: BookSection[];
}

interface BookReaderProps {
  initialBookId: FullBookId;
  onSelectBook: (bookId: FullBookId) => void;
  onBackToCourse: () => void;
}

const CANONICAL_CHAPTERS = [
  { key: 'الفصل الأول', label: 'الفصل الأول: في تقسيم المعلومات' },
  { key: 'الفصل الثاني', label: 'الفصل الثاني: في الوجود والعدم' },
  { key: 'الفصل الثالث', label: 'الفصل الثالث: في الوجوب والإمكان والقدم والحدوث' },
  { key: 'الفصل الرابع', label: 'الفصل الرابع: في الوحدة والكثرة' },
  { key: 'الفصل الخامس', label: 'الفصل الخامس: في العلل والمعلول' }
];

function getCanonicalChapterKey(chapter: string): string {
  for (const ch of CANONICAL_CHAPTERS) {
    if (chapter.includes(ch.key)) return ch.key;
  }
  return 'الفصل الأول';
}

function stripDiacritics(str: string): string {
  return str
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
}

const BOOK_RUBRIC_REGEX =
  /(^|[\s«»"()[\].,،؛:])(فإن قيل|إن قيل|والجواب|الجواب|وفيه نظر|الاعتراض|فائدة:|قوله|أقول|قلتُ|قلت|قال رحمه الله|قال|قيل|قلنا)(?=$|[\s«»"()[\].,،؛:])/g;

function renderHighlightedAndRubricated(
  text: string,
  query: string
): React.ReactNode {
  const qNorm = stripDiacritics(query.trim());
  if (!qNorm) {
    const parts: React.ReactNode[] = [];
    let last = 0;
    for (const match of text.matchAll(BOOK_RUBRIC_REGEX)) {
      const start = match.index ?? 0;
      const prefix = match[1];
      const word = match[2];
      const wordStart = start + prefix.length;
      if (wordStart > last) parts.push(text.slice(last, wordStart));
      parts.push(
        <span key={wordStart} className="rubric-word">
          {word}
        </span>
      );
      last = wordStart + word.length;
    }
    if (last < text.length) parts.push(text.slice(last));
    return parts.length > 0 ? parts : text;
  }

  // When searching, highlight diacritic-insensitive matches across original string indices
  const chars = Array.from(text);
  const normChars: string[] = [];
  const normToOrig: number[] = [];
  let origIdx = 0;
  for (const ch of chars) {
    const stripped = stripDiacritics(ch);
    for (const sc of stripped) {
      normChars.push(sc);
      normToOrig.push(origIdx);
    }
    origIdx += ch.length;
  }
  const normText = normChars.join('');
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  let searchPos = 0;
  while (searchPos <= normText.length - qNorm.length) {
    const found = normText.indexOf(qNorm, searchPos);
    if (found === -1) break;
    const origStart = normToOrig[found];
    const lastCharStart = normToOrig[found + qNorm.length - 1];
    // Include trailing diacritics attached to the last matched base character
    let origEnd = lastCharStart + 1;
    while (origEnd < text.length && /[\u064B-\u065F\u0670]/.test(text[origEnd])) {
      origEnd += 1;
    }
    if (origStart > cursor) nodes.push(text.slice(cursor, origStart));
    nodes.push(
      <mark key={origStart} className="book-search-mark">
        {text.slice(origStart, origEnd)}
      </mark>
    );
    cursor = origEnd;
    searchPos = found + qNorm.length;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes.length > 0 ? nodes : text;
}

function buildBookMarkdown(book: FullBookData): string {
  const lines: string[] = [
    `# ${book.title}`,
    '',
    `**المؤلف الشارح:** ${book.author} (${book.authorDeath})`,
    `**المتن:** ${book.matnTitle} — ${book.matnAuthor}`,
    `**إحصاء الكتاب:** ${book.totalSections} قسماً · ${book.totalWords.toLocaleString('ar-EG')} كلمة (نقل حرفي كامل دون اختصار)`,
    '',
    '---',
    ''
  ];

  let lastCh = '';
  for (const s of book.sections) {
    if (s.chapter !== lastCh) {
      lastCh = s.chapter;
      lines.push(`## ${lastCh}`, '');
    }
    lines.push(`### ${s.title}`, '');
    for (const b of s.blocks) {
      if (b.type === 'sharh-label') {
        lines.push('#### الشرح', '');
      } else if (b.type === 'note') {
        lines.push(`> **تنبيه تحقيقي:** ${b.text}`, '');
      } else if (b.type === 'matn') {
        lines.push(`> **[المتن]** ${b.text}`, '');
      } else {
        lines.push(b.text, '');
      }
    }
    lines.push('---', '');
  }
  return lines.join('\n');
}

const FolioRosette: React.FC<{ pos: 'tr' | 'tl' | 'br' | 'bl' }> = ({ pos }) => (
  <svg className={`plaque-rosette ${pos}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2Z"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <circle cx="12" cy="12" r="2.2" fill="currentColor" opacity="0.7" />
  </svg>
);

export const BookReader: React.FC<BookReaderProps> = ({
  initialBookId,
  onSelectBook,
  onBackToCourse
}) => {
  const [books, setBooks] = useState<Partial<Record<FullBookId, FullBookData>>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeBookId, setActiveBookId] = useState<FullBookId>(initialBookId);
  const [readMode, setReadMode] = useState<'section' | 'full' | 'parallel'>('section');
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [parallelChapterKey, setParallelChapterKey] = useState<string>('الفصل الثاني');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fontSizeRem, setFontSizeRem] = useState<number>(1.36);
  const [tocOpen, setTocOpen] = useState<boolean>(true);

  useEffect(() => {
    setActiveBookId(initialBookId);
  }, [initialBookId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const base = import.meta.env.BASE_URL;
    Promise.all([
      fetch(`${base}books/sharh-al-isfahani.json`).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<FullBookData>;
      }),
      fetch(`${base}books/sharh-al-ibri.json`).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<FullBookData>;
      })
    ])
      .then(([isf, ibr]) => {
        if (cancelled) return;
        setBooks({ isfahani: isf, ibri: ibr });
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(`تعذّر تحميل نص الكتاب: ${err instanceof Error ? err.message : String(err)}`);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeBook = books[activeBookId];
  const isfahaniBook = books.isfahani;
  const ibriBook = books.ibri;

  useEffect(() => {
    if (activeBook && activeBook.sections.length > 0) {
      const exists = activeBook.sections.some((s) => s.id === activeSectionId);
      if (!exists) setActiveSectionId(activeBook.sections[0].id);
    }
  }, [activeBook, activeSectionId]);

  const handleSwitchBook = (id: FullBookId) => {
    setActiveBookId(id);
    onSelectBook(id);
    if (readMode === 'parallel') setReadMode('section');
  };

  const groupedToc = useMemo(() => {
    if (!activeBook) return [];
    const groups: { key: string; label: string; sections: BookSection[] }[] = [];
    for (const ch of CANONICAL_CHAPTERS) {
      const list = activeBook.sections.filter((s) => getCanonicalChapterKey(s.chapter) === ch.key);
      if (list.length > 0) groups.push({ key: ch.key, label: ch.label, sections: list });
    }
    return groups;
  }, [activeBook]);

  const searchResults = useMemo(() => {
    const q = stripDiacritics(searchQuery.trim());
    if (!q || !activeBook) return { totalMatches: 0, matchingSections: [] as { section: BookSection; count: number }[] };
    const matchingSections: { section: BookSection; count: number }[] = [];
    let totalMatches = 0;
    for (const sec of activeBook.sections) {
      let count = 0;
      if (stripDiacritics(sec.title).includes(q)) count += 1;
      for (const b of sec.blocks) {
        if (b.type === 'sharh-label') continue;
        const norm = stripDiacritics(b.text);
        let idx = 0;
        while (idx <= norm.length - q.length) {
          const found = norm.indexOf(q, idx);
          if (found === -1) break;
          count += 1;
          idx = found + q.length;
        }
      }
      if (count > 0) {
        matchingSections.push({ section: sec, count });
        totalMatches += count;
      }
    }
    return { totalMatches, matchingSections };
  }, [activeBook, searchQuery]);

  const activeSectionIdx = activeBook
    ? Math.max(0, activeBook.sections.findIndex((s) => s.id === activeSectionId))
    : 0;
  const activeSection = activeBook?.sections[activeSectionIdx];
  const prevSection = activeBook && activeSectionIdx > 0 ? activeBook.sections[activeSectionIdx - 1] : null;
  const nextSection =
    activeBook && activeSectionIdx < activeBook.sections.length - 1
      ? activeBook.sections[activeSectionIdx + 1]
      : null;

  const handleDownloadMarkdown = () => {
    if (!activeBook) return;
    const md = buildBookMarkdown(activeBook);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeBook.id === 'isfahani'
      ? 'sharh-al-isfahani-misbah-al-arwah.md'
      : 'sharh-al-ibri-misbah-al-arwah.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderSectionBlocks = (blocks: BookBlock[]) => (
    <div className="book-blocks-flow" style={{ fontSize: `${fontSizeRem}rem` }}>
      {blocks.map((b, idx) => {
        if (b.type === 'sharh-label') {
          return (
            <div key={idx} className="book-sharh-divider">
              <span>✦ الشرح ✦</span>
            </div>
          );
        }
        if (b.type === 'note') {
          return (
            <div key={idx} className="callout callout-gold" style={{ fontSize: '0.94rem' }}>
              <Sparkles size={16} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--gold)' }} />
              <span>{renderHighlightedAndRubricated(b.text, searchQuery)}</span>
            </div>
          );
        }
        if (b.type === 'matn') {
          return (
            <blockquote
              key={idx}
              className={`book-matn-block ${b.highlight ? 'highlighted' : ''}`}
            >
              <span className="book-matn-tag">متن القاضي البيضاوي</span>
              <p>{renderHighlightedAndRubricated(b.text, searchQuery)}</p>
            </blockquote>
          );
        }
        return (
          <p key={idx} className="book-sharh-para">
            {renderHighlightedAndRubricated(b.text, searchQuery)}
          </p>
        );
      })}
    </div>
  );

  if (loading) {
    return (
      <div className="card-parchment" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
        <BookOpen size={30} color="var(--antique-gold)" style={{ marginBottom: '0.75rem' }} />
        <h3 style={{ margin: '0 0 0.35rem', fontFamily: 'var(--font-matn)', fontSize: '1.5rem' }}>
          جارٍ فتح المجلّدين الكاملين…
        </h3>
        <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
          يتم تحميل النص الحرفي الكامل لشرح الإمام الأصفهاني وشرح برهان الدين العبري.
        </p>
      </div>
    );
  }

  if (error || !activeBook || !isfahaniBook || !ibriBook) {
    return (
      <div className="card-parchment" style={{ padding: '2rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--crimson)', fontWeight: 600 }}>{error ?? 'لم يُعثر على بيانات الكتاب.'}</p>
        <button className="btn btn-primary btn-sm" onClick={onBackToCourse}>
          العودة إلى لوحة المقرر
        </button>
      </div>
    );
  }

  const parallelIsfSections = isfahaniBook.sections.filter(
    (s) => getCanonicalChapterKey(s.chapter) === parallelChapterKey
  );
  const parallelIbrSections = ibriBook.sections.filter(
    (s) => getCanonicalChapterKey(s.chapter) === parallelChapterKey
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Illuminated Unwan Book Header Banner */}
      <section className="unwan-header book-unwan-print">
        <img
          className="unwan-backdrop"
          src={`${import.meta.env.BASE_URL}assets/manuscript-astrolabe.jpg`}
          alt="مخطوطات تراثية"
        />
        <div className="unwan-crown-wrap" aria-hidden="true">
          <svg className="unwan-crest-svg" viewBox="0 0 900 56" preserveAspectRatio="none" fill="none">
            <line x1="0" y1="50" x2="900" y2="50" stroke="#CFA958" strokeWidth="2.2" />
            <line x1="0" y1="45" x2="900" y2="45" stroke="#8F2D27" strokeWidth="1.2" opacity="0.85" />
            <path d="M90 30 L108 18 L126 30 L108 42 Z" fill="#1F4E46" stroke="#E2BE6F" strokeWidth="1.5" />
            <path d="M774 30 L792 18 L810 30 L792 42 Z" fill="#1F4E46" stroke="#E2BE6F" strokeWidth="1.5" />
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
            <span className="pill pill-gold">المكتبة المقروءة · الكتاب كاملاً دون اختصار</span>
            <span className="pill pill-emerald">
              {readMode === 'parallel' ? 'مقابلة الشرحين جنباً إلى جنب' : `${activeBook.totalSections} قسماً`}
            </span>
            {readMode !== 'parallel' && (
              <span className="pill pill-muted">
                نحو {activeBook.totalWords.toLocaleString('ar-EG')} كلمة
              </span>
            )}
          </div>

          <h2 className="unwan-title">
            {readMode === 'parallel'
              ? 'مقابلة شرحي الأصفهاني والعبري على «مصباح الأرواح»'
              : activeBook.title}
          </h2>

          <div className="unwan-meta">
            {readMode === 'parallel' ? (
              <span>شمس الدين الأصفهاني (ت ٧٤٩ هـ) ۞ برهان الدين العبري (ت ٧٤٣ هـ)</span>
            ) : (
              <>
                <span>{activeBook.author} ({activeBook.authorDeath})</span>
                <span style={{ color: 'var(--antique-gold)' }}>۞</span>
                <span>المتن: {activeBook.matnTitle} — {activeBook.matnAuthor}</span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Book Switcher & Reader Toolbar */}
      <div className="book-toolbar card-parchment">
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={onBackToCourse}
          >
            <ArrowRight size={14} />
            لوحة المقرر
          </button>

          <button
            type="button"
            className={`btn btn-sm ${readMode !== 'parallel' && activeBookId === 'isfahani' ? 'btn-primary' : ''}`}
            onClick={() => handleSwitchBook('isfahani')}
          >
            <BookOpen size={14} />
            شرح الأصفهاني ({isfahaniBook.totalSections})
          </button>

          <button
            type="button"
            className={`btn btn-sm ${readMode !== 'parallel' && activeBookId === 'ibri' ? 'btn-primary' : ''}`}
            onClick={() => handleSwitchBook('ibri')}
          >
            <BookOpen size={14} />
            شرح العبري ({ibriBook.totalSections})
          </button>

          <button
            type="button"
            className={`btn btn-sm ${readMode === 'parallel' ? 'btn-primary' : 'btn-gold'}`}
            onClick={() => setReadMode('parallel')}
          >
            <GitCompare size={14} />
            مقابلة الشرحين
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {readMode !== 'parallel' && (
            <>
              <button
                type="button"
                className={`btn btn-sm ${readMode === 'section' ? 'btn-primary' : ''}`}
                onClick={() => setReadMode('section')}
              >
                قسمٌ بقسم
              </button>
              <button
                type="button"
                className={`btn btn-sm ${readMode === 'full' ? 'btn-primary' : ''}`}
                onClick={() => setReadMode('full')}
              >
                <ScrollText size={14} />
                الكتاب كاملاً
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setTocOpen((v) => !v)}
                title="إظهار أو إخفاء فهرس الكتاب"
              >
                <List size={14} />
                الفهرس
              </button>
            </>
          )}

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setFontSizeRem((s) => Math.max(1.05, +(s - 0.1).toFixed(2)))}
              title="تصغير الخط"
            >
              <Minus size={13} />
            </button>
            <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', minWidth: '2.6rem', textAlign: 'center' }}>
              {Math.round((fontSizeRem / 1.36) * 100)}%
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setFontSizeRem((s) => Math.min(1.78, +(s + 0.1).toFixed(2)))}
              title="تكبير الخط"
            >
              <Plus size={13} />
            </button>
          </div>

          {readMode !== 'parallel' && (
            <button
              type="button"
              className="btn btn-sm btn-gold"
              onClick={handleDownloadMarkdown}
            >
              <Download size={14} />
              تحميل .md
            </button>
          )}

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => window.print()}
          >
            <Printer size={14} />
            طباعة / PDF
          </button>
        </div>
      </div>

      {/* Parallel Comparison Mode: Isfahani vs Ibri side-by-side by chapter */}
      {readMode === 'parallel' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="book-toolbar card" style={{ padding: '0.85rem 1rem' }}>
            <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--emerald)' }}>
              اختر الفصل للمقابلة الحرفية الكاملة:
            </span>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {CANONICAL_CHAPTERS.map((ch) => (
                <button
                  key={ch.key}
                  type="button"
                  className={`btn btn-sm ${parallelChapterKey === ch.key ? 'btn-primary' : ''}`}
                  onClick={() => setParallelChapterKey(ch.key)}
                >
                  {ch.key}
                </button>
              ))}
            </div>
          </div>

          <div className="book-parallel-grid">
            <article className="book-folio-page">
              <FolioRosette pos="tr" />
              <FolioRosette pos="tl" />
              <span className="heritage-ribbon" style={{ fontSize: '0.76rem', marginBottom: '0.6rem' }}>
                شرح الإمام شمس الدين الأصفهاني (ت ٧٤٩ هـ)
              </span>
              <h3 style={{ margin: '0.35rem 0 1rem', fontFamily: 'var(--font-matn)', fontSize: '1.42rem' }}>
                {CANONICAL_CHAPTERS.find((c) => c.key === parallelChapterKey)?.label}
              </h3>
              {parallelIsfSections.map((sec) => (
                <div key={sec.id} className="book-section-unit">
                  <h4 className="book-section-heading">{sec.title}</h4>
                  {renderSectionBlocks(sec.blocks)}
                </div>
              ))}
            </article>

            <article className="book-folio-page">
              <FolioRosette pos="tr" />
              <FolioRosette pos="tl" />
              <span className="heritage-ribbon lapis" style={{ fontSize: '0.76rem', marginBottom: '0.6rem' }}>
                شرح العلّامة برهان الدين العبري (ت ٧٤٣ هـ)
              </span>
              <h3 style={{ margin: '0.35rem 0 1rem', fontFamily: 'var(--font-matn)', fontSize: '1.42rem' }}>
                {CANONICAL_CHAPTERS.find((c) => c.key === parallelChapterKey)?.label}
              </h3>
              {parallelIbrSections.map((sec) => (
                <div key={sec.id} className="book-section-unit">
                  <h4 className="book-section-heading">{sec.title}</h4>
                  {renderSectionBlocks(sec.blocks)}
                </div>
              ))}
            </article>
          </div>
        </div>
      ) : (
        /* Single Full Book Reader (Section-by-section or Continuous Full Book) */
        <div className={`book-reader-layout ${tocOpen ? '' : 'toc-collapsed'}`}>
          {tocOpen && (
            <aside className="book-toc-panel card-parchment" aria-label="فهرس الكتاب">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <strong style={{ fontFamily: 'var(--font-matn)', fontSize: '1.22rem', color: 'var(--lapis)' }}>
                  فهرس {activeBook.shortTitle}
                </strong>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => setTocOpen(false)}
                  aria-label="طي الفهرس"
                >
                  <X size={14} />
                </button>
              </div>

              <div style={{ position: 'relative', marginBottom: '0.8rem' }}>
                <Search
                  size={14}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    right: '10px',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-muted)'
                  }}
                />
                <input
                  className="input-field"
                  style={{ paddingInlineStart: '2rem', paddingBlock: '0.45rem', fontSize: '0.83rem' }}
                  placeholder="ابحث داخل الكتاب كاملاً…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {searchQuery.trim() && (
                <div
                  style={{
                    marginBottom: '0.75rem',
                    padding: '0.5rem 0.7rem',
                    borderRadius: '8px',
                    background: 'var(--gold-soft)',
                    border: '1px solid var(--gold-border)',
                    fontSize: '0.78rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <span>
                    {searchResults.totalMatches} موضعاً في {searchResults.matchingSections.length} قسم
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    style={{ padding: '0.1rem 0.4rem', fontSize: '0.72rem' }}
                    onClick={() => setSearchQuery('')}
                  >
                    مسح
                  </button>
                </div>
              )}

              <div className="book-toc-scroll">
                {searchQuery.trim() ? (
                  searchResults.matchingSections.length === 0 ? (
                    <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', margin: '0.5rem 0' }}>
                      لا توجد نتائج مطابقة لهذا البحث داخل الكتاب.
                    </p>
                  ) : (
                    searchResults.matchingSections.map(({ section, count }) => (
                      <button
                        key={section.id}
                        type="button"
                        className={`book-toc-item ${activeSectionId === section.id && readMode === 'section' ? 'active' : ''}`}
                        onClick={() => {
                          setActiveSectionId(section.id);
                          setReadMode('section');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        <span>{section.title}</span>
                        <span className="tab-badge">{count}</span>
                      </button>
                    ))
                  )
                ) : (
                  groupedToc.map((group) => (
                    <div key={group.key} className="book-toc-group">
                      <div className="book-toc-chapter">{group.label}</div>
                      {group.sections.map((sec) => (
                        <button
                          key={sec.id}
                          type="button"
                          className={`book-toc-item ${activeSectionId === sec.id && readMode === 'section' ? 'active' : ''}`}
                          onClick={() => {
                            setActiveSectionId(sec.id);
                            if (readMode === 'full') {
                              document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            } else {
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          }}
                        >
                          <span>{sec.title}</span>
                        </button>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </aside>
          )}

          <article className="book-folio-page">
            <FolioRosette pos="tr" />
            <FolioRosette pos="tl" />
            <FolioRosette pos="br" />
            <FolioRosette pos="bl" />

            {readMode === 'section' && activeSection ? (
              <>
                <div className="book-page-meta">
                  <span className="pill pill-emerald">{activeSection.chapter}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                    القسم {activeSectionIdx + 1} من {activeBook.totalSections}
                  </span>
                </div>
                <h3 className="book-main-sec-title">{activeSection.title}</h3>
                {renderSectionBlocks(activeSection.blocks)}

                <div className="book-nav-footer">
                  <div>
                    {prevSection && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          setActiveSectionId(prevSection.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        <ArrowRight size={14} />
                        السابق: {prevSection.title}
                      </button>
                    )}
                  </div>
                  <div>
                    {nextSection && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setActiveSectionId(nextSection.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        التالي: {nextSection.title}
                        <ArrowLeft size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              /* Full Continuous Book Mode */
              <div className="book-continuous-wrap">
                {groupedToc.map((group) => (
                  <section key={group.key} className="book-chapter-band">
                    <div className="book-chapter-banner">
                      <span className="heritage-ribbon lapis">{group.label}</span>
                    </div>
                    {group.sections.map((sec) => (
                      <div key={sec.id} id={sec.id} className="book-section-unit">
                        <h3 className="book-main-sec-title">{sec.title}</h3>
                        {renderSectionBlocks(sec.blocks)}
                      </div>
                    ))}
                  </section>
                ))}
                <div style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--antique-gold)', fontFamily: 'var(--font-matn)', fontSize: '1.25rem' }}>
                  ۞ تَمَّ بحمد الله الكتاب الأول (الباب الأول: في الأمور الكلية) كاملاً دون اختصار ۞
                </div>
              </div>
            )}
          </article>
        </div>
      )}
    </div>
  );
};
