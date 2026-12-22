import React from 'react';
import { BookOpen, ExternalLink, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Lesson, SourceReference } from '../types/lesson';

interface SourcesPanelProps {
  lesson: Lesson;
}

export const SourcesPanel: React.FC<SourcesPanelProps> = ({ lesson }) => {
  const statusMeta = (status: SourceReference['status']) => {
    switch (status) {
      case 'direct-text':
        return { label: 'نص أصلي مباشر', cls: 'pill-emerald' };
      case 'reported':
        return { label: 'حكاية منقولة ونقد', cls: 'pill-gold' };
      case 'corroborating':
        return { label: 'شهادة تراثية موثقة', cls: 'pill-sapphire' };
      case 'pending-primary':
        return { label: 'مطلوب للمقابلة الحرفية', cls: 'pill-crimson' };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
      <section className="card-parchment">
        <span className="pill pill-emerald">
          <ShieldCheck size={13} />
          ضبط المصادر والطبعات والصفحات
        </span>
        <h2 className="card-title" style={{ marginTop: '0.45rem', fontSize: '1.25rem' }}>
          المراجع المعتمدة في «{lesson.numberLabel}: {lesson.title}»
        </h2>
        <p className="card-subtitle">
          تقوم منهجية «مُذَاكَرَة» على وضع النص التراثي المحقق في المركز، والتمييز الصارم بين المتن المباشر، والحكاية المنقولة، والشهادة التراثية، والموضع الذي يحتاج مقابلةً بالطبعة المحققة.
        </p>
      </section>

      <div style={{ display: 'grid', gap: '0.9rem' }}>
        {lesson.sources.map((src) => {
          const meta = statusMeta(src.status);
          return (
            <article key={src.id} className="card">
              <div className="card-header" style={{ marginBottom: '0.55rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                    <span className={`pill ${meta.cls}`}>{meta.label}</span>
                    {src.volume && <span className="pill pill-muted">{src.volume}</span>}
                    <span className="pill pill-muted">{src.page}</span>
                  </div>
                  <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <BookOpen size={17} style={{ color: 'var(--emerald)' }} />
                    {src.bookTitle}
                  </h3>
                  <p className="card-subtitle">
                    المؤلف: {src.author}
                    {src.authorDeath ? ` (ت ${src.authorDeath})` : ''} · الطبعة: {src.edition}
                  </p>
                </div>

                {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    <ExternalLink size={14} />
                    رابط الشاملة
                  </a>
                )}
              </div>

              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                {src.summary}
              </p>

              {src.status === 'pending-primary' && (
                <div className="callout callout-gold" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
                  <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '3px', color: 'var(--gold)' }} />
                  <span>
                    هذا المصدر مُهيّأ للمقابلة الحرفية؛ يمكنك لصق نص «الفصل الثالث: في أن الوجود زائد على الماهيات» في تبويب «القارئ التفاعلي» أو «المقارنة النصية» لإتمام التوثيق داخل مساحة عملك.
                  </span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
