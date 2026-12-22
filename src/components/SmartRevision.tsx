import React, { useState } from 'react';
import {
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  XCircle
} from 'lucide-react';
import { FlashcardProgress, Lesson, RecallRating } from '../types/lesson';

interface SmartRevisionProps {
  lesson: Lesson;
  flashcardProgress: Record<string, FlashcardProgress>;
  completedQuizzes: Record<string, number>;
  onRateFlashcard: (cardId: string, rating: RecallRating) => void;
  onAnswerQuiz: (quizId: string, optionIndex: number) => void;
}

export const SmartRevision: React.FC<SmartRevisionProps> = ({
  lesson,
  flashcardProgress,
  completedQuizzes,
  onRateFlashcard,
  onAnswerQuiz
}) => {
  const [subTab, setSubTab] = useState<'flashcards' | 'quizzes'>('flashcards');
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [flipped, setFlipped] = useState<boolean>(false);

  const currentCard = lesson.flashcards[cardIndex];
  const cardStat = flashcardProgress[currentCard.id];
  const reviewedCount = Object.keys(flashcardProgress).length;
  const correctQuizzes = lesson.quizzes.filter(
    (q) => completedQuizzes[q.id] === q.correctIndex
  ).length;

  const goCard = (nextIndex: number) => {
    setCardIndex((nextIndex + lesson.flashcards.length) % lesson.flashcards.length);
    setFlipped(false);
  };

  const handleRate = (rating: RecallRating) => {
    onRateFlashcard(currentCard.id, rating);
    if (cardIndex < lesson.flashcards.length - 1) {
      goCard(cardIndex + 1);
    } else {
      setFlipped(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header & Sub-tabs */}
      <section className="card-parchment">
        <div className="card-header">
          <div>
            <span className="pill pill-emerald">
              <Brain size={13} />
              المذاكرة والمراجعة العلمية المتباعدة
            </span>
            <h2 className="card-title" style={{ marginTop: '0.45rem', fontSize: '1.25rem' }}>
              بطاقات الاستذكار واختبارات الفهم الموثقة
            </h2>
            <p className="card-subtitle">
              ثبّت المصطلحات والاعتراضات بنظام التذكّر المتباعد، ثم اختبر دقة تمييزك بين الأقوال والضوابط.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button
              className={`btn ${subTab === 'flashcards' ? 'btn-primary' : ''}`}
              onClick={() => setSubTab('flashcards')}
            >
              بطاقات الاستذكار ({reviewedCount}/{lesson.flashcards.length})
            </button>
            <button
              className={`btn ${subTab === 'quizzes' ? 'btn-primary' : ''}`}
              onClick={() => setSubTab('quizzes')}
            >
              اختبار الفهم ({correctQuizzes}/{lesson.quizzes.length})
            </button>
          </div>
        </div>
      </section>

      {subTab === 'flashcards' ? (
        <div className="two-col-layout">
          {/* Active Flashcard */}
          <div className="flashcard-stage">
            <div
              className="flashcard-box"
              role="button"
              tabIndex={0}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setFlipped((f) => !f);
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="pill pill-gold">{currentCard.category}</span>
                <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  البطاقة {cardIndex + 1} من {lesson.flashcards.length}
                </span>
              </div>

              <div style={{ padding: '1.5rem 0', textAlign: 'center' }}>
                {!flipped ? (
                  <>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginBottom: '0.5rem' }}>
                      سؤال الاستذكار (انقر لقلب البطاقة)
                    </div>
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: 'var(--font-matn)',
                        fontSize: '1.65rem',
                        lineHeight: 1.7
                      }}
                    >
                      {currentCard.front}
                    </h3>
                  </>
                ) : (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--emerald)', fontWeight: 700, marginBottom: '0.4rem' }}>
                      الجواب المحرَّر:
                    </div>
                    <p style={{ margin: '0 0 0.75rem', fontSize: '1.05rem', lineHeight: 1.9 }}>
                      {currentCard.back}
                    </p>
                    {currentCard.example && (
                      <div
                        style={{
                          padding: '0.65rem 0.85rem',
                          borderRadius: '8px',
                          background: 'var(--bg-muted)',
                          fontSize: '0.88rem',
                          marginBottom: '0.55rem'
                        }}
                      >
                        <strong>مثال:</strong> {currentCard.example}
                      </div>
                    )}
                    {currentCard.citation && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                        المصدر: {currentCard.citation}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <RotateCw size={14} />
                  {flipped ? 'انقر للعودة إلى السؤال' : 'انقر لإظهار الجواب'}
                </span>
                {cardStat && (
                  <span>
                    آخر تقييم: {cardStat.rating === 'easy' ? 'سهل' : cardStat.rating === 'good' ? 'جيد' : 'صعب'} · المراجعة القادمة بعد {cardStat.nextReviewDays} يوم
                  </span>
                )}
              </div>
            </div>

            {/* Spaced repetition & nav controls */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                marginTop: '1rem',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button className="btn btn-sm" onClick={() => goCard(cardIndex - 1)}>
                  <ChevronRight size={15} />
                  السابقة
                </button>
                <button className="btn btn-sm" onClick={() => goCard(cardIndex + 1)}>
                  التالية
                  <ChevronLeft size={15} />
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-sm btn-crimson"
                  onClick={() => handleRate('hard')}
                  title="جدولة للمراجعة غداً"
                >
                  صعب (أعِده غداً)
                </button>
                <button
                  className="btn btn-sm btn-gold"
                  onClick={() => handleRate('good')}
                  title="جدولة بعد عدة أيام"
                >
                  جيد (بعد أيام)
                </button>
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => handleRate('easy')}
                  title="متقن — تباعد أطول"
                >
                  سهل (متقن)
                </button>
              </div>
            </div>
          </div>

          {/* Deck Overview */}
          <aside className="card">
            <h3 className="card-title" style={{ marginBottom: '0.75rem' }}>
              سجل التكرار المتباعد
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {lesson.flashcards.map((fc, idx) => {
                const stat = flashcardProgress[fc.id];
                return (
                  <button
                    key={fc.id}
                    onClick={() => goCard(idx)}
                    className={`btn ${idx === cardIndex ? 'btn-primary' : ''}`}
                    style={{
                      justifyContent: 'space-between',
                      textAlign: 'right',
                      width: '100%'
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {idx + 1}. {fc.front}
                    </span>
                    <span className="pill pill-muted" style={{ fontSize: '0.68rem', flexShrink: 0 }}>
                      {stat
                        ? stat.rating === 'easy'
                          ? `متقن (${stat.nextReviewDays}ي)`
                          : stat.rating === 'good'
                          ? `جيد (${stat.nextReviewDays}ي)`
                          : 'إعادة قريبة'
                        : 'جديدة'}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      ) : (
        /* Comprehension Quizzes */
        <div style={{ display: 'grid', gap: '1rem' }}>
          {lesson.quizzes.map((q, qIdx) => {
            const chosen = completedQuizzes[q.id];
            const isAnswered = chosen !== undefined;
            const isRight = chosen === q.correctIndex;

            return (
              <article key={q.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                  <span className="pill pill-sapphire">السؤال {qIdx + 1}</span>
                  {isAnswered && (
                    <span className={`pill ${isRight ? 'pill-emerald' : 'pill-crimson'}`}>
                      {isRight ? (
                        <>
                          <CheckCircle2 size={13} /> إجابة دقيقة
                        </>
                      ) : (
                        <>
                          <XCircle size={13} /> راجع التحرير أدناه
                        </>
                      )}
                    </span>
                  )}
                </div>

                <h3 className="card-title" style={{ marginBottom: '0.9rem', lineHeight: 1.65 }}>
                  {q.question}
                </h3>

                <div style={{ display: 'grid', gap: '0.55rem' }}>
                  {q.options.map((opt, idx) => {
                    const selected = chosen === idx;
                    const showCorrect = isAnswered && idx === q.correctIndex;
                    const showWrong = isAnswered && selected && idx !== q.correctIndex;

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onAnswerQuiz(q.id, idx)}
                        className="piece-chip"
                        style={{
                          borderColor: showCorrect
                            ? 'var(--emerald)'
                            : showWrong
                            ? 'var(--crimson)'
                            : selected
                            ? 'var(--sapphire)'
                            : undefined,
                          background: showCorrect
                            ? 'var(--emerald-soft)'
                            : showWrong
                            ? 'var(--crimson-soft)'
                            : undefined
                        }}
                      >
                        <strong>{idx + 1}.</strong> {opt}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className={`callout ${isRight ? 'callout-emerald' : 'callout-gold'}`} style={{ marginTop: '0.9rem' }}>
                    <div>
                      <strong>التوجيه العلمي:</strong> {q.explanation}
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: '0.3rem' }}>
                        المصدر: {q.sourceCitation}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
