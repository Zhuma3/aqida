import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FilePlus2,
  GitCompare,
  Sparkles
} from 'lucide-react';
import { ComparisonStatus, Lesson } from '../types/lesson';
import { CustomPrimaryText } from '../utils/storage';

interface ComparativeViewProps {
  lesson: Lesson;
  customSahaif: CustomPrimaryText | null;
  onSaveCustomSahaif: (data: CustomPrimaryText | null) => void;
  onAskTutor: (prompt: string) => void;
}

const STATUS_FILTERS: { id: 'all' | ComparisonStatus; label: string }[] = [
  { id: 'all', label: 'جميع محاور المقارنة' },
  { id: 'disagree', label: 'الاختلاف والاعتراض' },
  { id: 'terminology', label: 'فروق اصطلاحية' },
  { id: 'agree', label: 'اتفاق وتقرير' },
  { id: 'pending', label: 'بانتظار مقابلة المتن' }
];

export const ComparativeView: React.FC<ComparativeViewProps> = ({
  lesson,
  customSahaif,
  onSaveCustomSahaif,
  onAskTutor
}) => {
  const [filter, setFilter] = useState<'all' | ComparisonStatus>('all');
  const [draft, setDraft] = useState(customSahaif?.text ?? '');
  const [pageRef, setPageRef] = useState(
    customSahaif?.pageRef ?? lesson.pendingPrimaryPrompt.sectionTitle
  );
  const [editing, setEditing] = useState(false);

  const headers = lesson.comparisonHeaders ?? {
    firstTitle: 'شمس الدين السمرقندي — «الصحائف الإلهية»',
    firstSubtitle: 'الصحيفة الأولى · الفصل الثالث',
    secondTitle: 'سعد الدين التفتازاني — «شرح المقاصد»',
    secondSubtitle: 'ج ١، ص ٧٠ وص ٣٢٩–٣٣٠',
    liveCompareTitle: 'مقابلة المتن المباشرة: عبارة التفتازاني مقابل نص «الصحائف الإلهية»',
    liveSecondQuote:
      '«وذهب صاحب الصحايف إلى أن منشأ الاختلاف هو إطلاق لفظ الوجود على مفهوم الكون ومفهوم الذات... وهذا فاسد: أما أولاً فلأن احتجاج الفريقين صريح في أن النزاع في الوجود المقابل للعدم وهو معنى الكون. وأما ثانياً فلأن مفهوم الذات أيضاً معنى واحد مشترك بين الذوات... وأما ثالثاً فلأن القول بأن ذات الإنسان نفس ذاته وماهيته مما لا يتصور فيه فائدة فضلاً عن أن يحتاج إلى الاحتجاج عليه».',
    liveSecondCitation: 'شرح المقاصد، ج ١، ص ٧٠ (المنتقى) / ص ٣٢٨؛ ويُضم إليه تحريره في ج ١ ص ٣٢٩–٣٣٠.'
  };

  const visibleRows =
    filter === 'all'
      ? lesson.comparisons
      : lesson.comparisons.filter((c) => c.status === filter);

  const badgeClass = (status: ComparisonStatus) => {
    if (status === 'agree') return 'pill-emerald';
    if (status === 'disagree') return 'pill-crimson';
    if (status === 'terminology') return 'pill-sapphire';
    return 'pill-gold';
  };

  const handleSave = () => {
    if (!draft.trim()) {
      onSaveCustomSahaif(null);
    } else {
      onSaveCustomSahaif({
        text: draft.trim(),
        pageRef: pageRef.trim(),
        updatedAt: new Date().toLocaleDateString('ar-EG')
      });
    }
    setEditing(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header & Filter Bar */}
      <section className="card-parchment">
        <div className="card-header">
          <div>
            <span className="pill pill-emerald">
              <GitCompare size={13} />
              المقارنة النصية جنباً إلى جنب
            </span>
            <h2 className="card-title" style={{ marginTop: '0.45rem', fontSize: '1.25rem' }}>
              {headers.firstTitle} مقابل {headers.secondTitle}
            </h2>
            <p className="card-subtitle">
              تُظهر المقارنة مواطن الاتفاق والاختلاف والفروق الاصطلاحية مع التمييز الصارم بين النص المباشر والحكاية المنقولة.
            </p>
          </div>
          <button
            className="btn btn-gold btn-sm"
            onClick={() =>
              onAskTutor(`لخّص لي أبرز مواطن الاتفاق والاختلاف في المقارنة النصية لدرس «${lesson.title}».`)
            }
          >
            <Sparkles size={15} />
            تحليل المقارنة
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`btn btn-sm ${filter === f.id ? 'btn-primary' : ''}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Side-by-side Live Passage Workbench */}
      <section className="compare-card">
        <div className="compare-card-head">
          <strong style={{ fontSize: '0.98rem' }}>
            {headers.liveCompareTitle ?? 'مقابلة المتن المباشرة'}
          </strong>
          <button className="btn btn-sm btn-gold" onClick={() => setEditing((v) => !v)}>
            <FilePlus2 size={14} />
            {editing ? 'إغلاق المحرر' : customSahaif ? 'تعديل النص المدرج' : 'إدراج نص إضافي للمقابلة'}
          </button>
        </div>

        <div className="compare-columns">
          {/* First Column */}
          <div className="compare-col">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', gap: '0.5rem', flexWrap: 'wrap' }}>
              <strong style={{ color: 'var(--gold)' }}>{headers.firstTitle}</strong>
              <span className={`pill ${customSahaif ? 'pill-emerald' : 'pill-gold'}`}>
                {customSahaif ? 'متن مدرج من الباحث' : 'مساحة إدراج نص إضافي'}
              </span>
            </div>

            {editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <input
                  className="input-field"
                  value={pageRef}
                  onChange={(e) => setPageRef(e.target.value)}
                  placeholder="المرجع والصفحة"
                />
                <textarea
                  className="textarea-field"
                  rows={5}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`الصق هنا نصاً إضافياً من ${lesson.pendingPrimaryPrompt.bookTitle} لمقابلته مباشرة...`}
                />
                <div style={{ display: 'flex', gap: '0.45rem' }}>
                  <button className="btn btn-primary btn-sm" onClick={handleSave}>
                    حفظ للمقابلة
                  </button>
                  <button className="btn btn-sm" onClick={() => setEditing(false)}>
                    إلغاء
                  </button>
                </div>
              </div>
            ) : customSahaif ? (
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: '0.4rem' }}>
                  {customSahaif.pageRef}
                </div>
                <p className="matn-text" style={{ fontSize: '1.2rem', lineHeight: 2.05 }}>
                  {customSahaif.text}
                </p>
              </div>
            ) : (
              <div className="callout callout-gold" style={{ margin: 0 }}>
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--gold)' }} />
                <div>
                  <strong>{lesson.pendingPrimaryPrompt.bookTitle} — {lesson.pendingPrimaryPrompt.sectionTitle}</strong>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.86rem' }}>
                    {lesson.pendingPrimaryPrompt.guidance}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Second Column */}
          <div className="compare-col">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', gap: '0.5rem', flexWrap: 'wrap' }}>
              <strong style={{ color: 'var(--emerald)' }}>{headers.secondTitle}</strong>
              <span className="pill pill-emerald">
                <CheckCircle2 size={12} />
                نص حرفي موثّق
              </span>
            </div>
            <p className="matn-text" style={{ fontSize: '1.18rem', lineHeight: 2.05 }}>
              {headers.liveSecondQuote}
            </p>
            {headers.liveSecondCitation && (
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: '0.5rem' }}>
                {headers.liveSecondCitation}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Structured Comparison Dimensions */}
      <div className="compare-grid">
        {visibleRows.map((row) => (
          <article key={row.id} className="compare-card">
            <div className="compare-card-head">
              <strong style={{ fontSize: '1rem' }}>{row.dimension}</strong>
              <span className={`pill ${badgeClass(row.status)}`}>{row.statusLabel}</span>
            </div>

            <div className="compare-columns">
              <div className="compare-col">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.45rem' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gold)' }}>
                    {headers.firstTitle}
                  </span>
                  <span className="pill pill-muted" style={{ fontSize: '0.7rem' }}>
                    {row.samarqandi.attestation === 'reported'
                      ? 'حكاية غير مباشرة'
                      : row.samarqandi.attestation === 'corroborated'
                      ? 'شهادة تراثية'
                      : 'معلق للمقابلة'}
                  </span>
                </div>
                <div style={{ fontWeight: 600, marginBottom: '0.35rem' }}>{row.samarqandi.summary}</div>
                <p style={{ margin: '0 0 0.5rem', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                  {row.samarqandi.detail}
                </p>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                  المصدر: {row.samarqandi.sourceNote}
                </div>
              </div>

              <div className="compare-col">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.45rem' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--emerald)' }}>
                    {headers.secondTitle}
                  </span>
                  <span className="pill pill-emerald" style={{ fontSize: '0.7rem' }}>
                    نص مباشر
                  </span>
                </div>
                <div style={{ fontWeight: 600, marginBottom: '0.35rem' }}>{row.taftazani.summary}</div>
                <p style={{ margin: '0 0 0.5rem', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                  {row.taftazani.detail}
                </p>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                  المصدر: {row.taftazani.sourceNote}
                </div>
              </div>
            </div>

            <div className="compare-synthesis">
              <strong>الخلاصة التحليلية:</strong> {row.synthesis}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
