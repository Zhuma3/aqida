import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle
} from 'lucide-react';
import { ArgumentCase, ArgumentRole, Lesson } from '../types/lesson';

interface ArgumentLabProps {
  lesson: Lesson;
  completedLabs: Record<string, boolean>;
  onMarkLabComplete: (argId: string) => void;
  onAskTutor: (prompt: string) => void;
}

const ROLE_ORDER: { role: ArgumentRole; title: string; badge: string }[] = [
  { role: 'premise1', title: 'المقدمة الأولى', badge: '١' },
  { role: 'premise2', title: 'المقدمة الثانية', badge: '٢' },
  { role: 'conclusion', title: 'النتيجة', badge: '٣' },
  { role: 'objection', title: 'الاعتراض / الإشكال', badge: '٤' },
  { role: 'response', title: 'الجواب / التحرير', badge: '٥' }
];

export const ArgumentLab: React.FC<ArgumentLabProps> = ({
  lesson,
  completedLabs,
  onMarkLabComplete,
  onAskTutor
}) => {
  const [activeCaseId, setActiveCaseId] = useState<string>(lesson.arguments[0].id);
  const [assignments, setAssignments] = useState<Partial<Record<ArgumentRole, string>>>({});
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [checked, setChecked] = useState<boolean>(false);
  const [showHints, setShowHints] = useState<boolean>(false);

  const activeCase: ArgumentCase =
    lesson.arguments.find((a) => a.id === activeCaseId) ?? lesson.arguments[0];

  // Deterministic shuffled bank per case so student must reconstruct logically
  const shuffledPieces = useMemo(() => {
    const arr = [...activeCase.pieces];
    // Deterministic permutation: [2, 0, 4, 1, 3]
    const order = [2, 0, 4, 1, 3];
    return order.map((idx) => arr[idx]).filter(Boolean);
  }, [activeCase]);

  const handleSelectCase = (id: string) => {
    setActiveCaseId(id);
    setAssignments({});
    setSelectedPieceId(null);
    setChecked(false);
    setShowHints(false);
  };

  const assignedPieceIds = new Set(Object.values(assignments).filter(Boolean) as string[]);

  const handleAssignToSlot = (role: ArgumentRole) => {
    if (selectedPieceId) {
      setAssignments((prev) => {
        const next = { ...prev };
        // Remove piece from any previous slot
        (Object.keys(next) as ArgumentRole[]).forEach((k) => {
          if (next[k] === selectedPieceId) delete next[k];
        });
        next[role] = selectedPieceId;
        return next;
      });
      setSelectedPieceId(null);
      setChecked(false);
    } else if (assignments[role]) {
      // Clear slot if clicked without selected piece
      setAssignments((prev) => {
        const next = { ...prev };
        delete next[role];
        return next;
      });
      setChecked(false);
    }
  };

  const handleAutoSolve = () => {
    const perfect: Partial<Record<ArgumentRole, string>> = {};
    activeCase.pieces.forEach((p) => {
      perfect[p.role] = p.id;
    });
    setAssignments(perfect);
    setSelectedPieceId(null);
    setChecked(true);
    onMarkLabComplete(activeCase.id);
  };

  const handleCheck = () => {
    setChecked(true);
    const allCorrect = ROLE_ORDER.every(({ role }) => {
      const pid = assignments[role];
      const piece = activeCase.pieces.find((p) => p.id === pid);
      return piece?.role === role;
    });
    if (allCorrect) {
      onMarkLabComplete(activeCase.id);
    }
  };

  const correctCount = ROLE_ORDER.filter(({ role }) => {
    const pid = assignments[role];
    const piece = activeCase.pieces.find((p) => p.id === pid);
    return piece?.role === role;
  }).length;

  const isAllFilled = ROLE_ORDER.every(({ role }) => Boolean(assignments[role]));
  const isPerfect = checked && correctCount === ROLE_ORDER.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header & Case Switcher */}
      <section className="card-parchment">
        <div className="card-header">
          <div>
            <span className="pill pill-sapphire">
              <FlaskConical size={13} />
              مختبر الأدلة وبناء البرهان الكلامي
            </span>
            <h2 className="card-title" style={{ marginTop: '0.45rem', fontSize: '1.25rem' }}>
              أعد بناء الحجة واكتشف موطن نجاح الدليل أو خلله
            </h2>
            <p className="card-subtitle">
              اختر جملة من «بنك القضايا» ثم انقر على الخانة المنطقية المناسبة (المقدمة الأولى ← المقدمة الثانية ← النتيجة ← الاعتراض ← الجواب).
            </p>
          </div>
          <button
            className="btn btn-gold btn-sm"
            onClick={() =>
              onAskTutor(`حلّل لي بنية البرهان في قضية: «${activeCase.title}» وبيّن موضع القوة والخلل فيه.`)
            }
          >
            <Sparkles size={15} />
            تحليل البرهان
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {lesson.arguments.map((arg, idx) => (
            <button
              key={arg.id}
              onClick={() => handleSelectCase(arg.id)}
              className={`btn btn-sm ${activeCase.id === arg.id ? 'btn-primary' : ''}`}
            >
              {completedLabs[arg.id] && <CheckCircle2 size={14} />}
              <span>القضية {idx + 1}:</span>
              <span>{arg.title}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Active Argument Workbench */}
      <div className="two-col-layout">
        {/* Reconstruction Slots */}
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">{activeCase.title}</h3>
              <p className="card-subtitle">
                {activeCase.scholar} · {activeCase.question}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <button className="btn btn-sm" onClick={() => setShowHints((v) => !v)}>
                <HelpCircle size={14} />
                {showHints ? 'إخفاء التلميحات' : 'تلميح منطقي'}
              </button>
              <button
                className="btn btn-sm"
                onClick={() => {
                  setAssignments({});
                  setChecked(false);
                  setSelectedPieceId(null);
                }}
              >
                <RotateCcw size={14} />
                إعادة
              </button>
            </div>
          </div>

          <div className="lab-slots">
            {ROLE_ORDER.map(({ role, title, badge }) => {
              const pid = assignments[role];
              const placedPiece = activeCase.pieces.find((p) => p.id === pid);
              const expectedPiece = activeCase.pieces.find((p) => p.role === role);
              const isCorrect = checked && placedPiece?.role === role;
              const isWrong = checked && placedPiece && placedPiece.role !== role;

              return (
                <div
                  key={role}
                  onClick={() => handleAssignToSlot(role)}
                  className={`lab-slot ${placedPiece ? 'filled' : ''} ${
                    isCorrect ? 'correct' : isWrong ? 'wrong' : ''
                  }`}
                  style={{ cursor: 'pointer' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '0.4rem',
                      gap: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '999px',
                          background:
                            role === 'objection'
                              ? 'var(--crimson-soft)'
                              : role === 'response'
                              ? 'var(--emerald-soft)'
                              : 'var(--bg-muted)',
                          color:
                            role === 'objection'
                              ? 'var(--crimson)'
                              : role === 'response'
                              ? 'var(--emerald)'
                              : 'var(--ink-primary)',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: '0.78rem',
                          fontWeight: 700
                        }}
                      >
                        {badge}
                      </span>
                      <strong style={{ fontSize: '0.92rem' }}>{title}</strong>
                    </div>

                    {isCorrect && (
                      <span className="pill pill-emerald">
                        <CheckCircle2 size={13} />
                        موضع صحيح
                      </span>
                    )}
                    {isWrong && (
                      <span className="pill pill-crimson">
                        <XCircle size={13} />
                        يحتاج مراجعة
                      </span>
                    )}
                    {!checked && placedPiece && (
                      <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                        انقر لإفراغ الخانة
                      </span>
                    )}
                  </div>

                  {placedPiece ? (
                    <p style={{ margin: 0, fontSize: '0.92rem' }}>{placedPiece.text}</p>
                  ) : (
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      {selectedPieceId
                        ? 'انقر هنا لوضع الجملة المحددة في هذه الخانة...'
                        : 'اختر جملة من بنك القضايا في اليسار ثم انقر هنا.'}
                    </p>
                  )}

                  {showHints && expectedPiece && !isCorrect && (
                    <div style={{ marginTop: '0.45rem', fontSize: '0.8rem', color: 'var(--gold)' }}>
                      تلميح: {expectedPiece.hint}
                    </div>
                  )}

                  {checked && placedPiece && (
                    <div
                      style={{
                        marginTop: '0.5rem',
                        paddingTop: '0.45rem',
                        borderTop: '1px solid var(--border-subtle)',
                        fontSize: '0.82rem',
                        color: 'var(--ink-secondary)'
                      }}
                    >
                      <strong>التحليل المنطقي:</strong> {placedPiece.logicalAnalysis}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              marginTop: '1.1rem',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className="btn btn-primary"
                disabled={!isAllFilled}
                onClick={handleCheck}
              >
                فحص البناء المنطقي ({Object.keys(assignments).length} / 5)
              </button>
              <button className="btn" onClick={handleAutoSolve}>
                عرض التركيب المحقّق
              </button>
            </div>
            {checked && (
              <span className={`pill ${isPerfect ? 'pill-emerald' : 'pill-gold'}`}>
                النتيجة: {correctCount} من {ROLE_ORDER.length}
              </span>
            )}
          </div>

          {checked && (
            <div
              className={`callout ${
                activeCase.verdict === 'refuted' ? 'callout-gold' : 'callout-emerald'
              }`}
              style={{ marginTop: '1rem' }}
            >
              <div>
                <strong>الحكم المنهجي ({activeCase.verdictLabel}):</strong>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem' }}>
                  {activeCase.verdictExplanation}
                </p>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: '0.35rem' }}>
                  المصدر: {activeCase.sourceCitation}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Pieces Bank */}
        <aside className="sticky-panel">
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '0.35rem' }}>
              بنك قضايا البرهان
            </h3>
            <p className="card-subtitle" style={{ marginBottom: '0.9rem' }}>
              انقر على إحدى الجمل لتحديدها، ثم انقر على الخانة المناسبة في هيكل البرهان.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {shuffledPieces.map((piece) => {
                const isUsed = assignedPieceIds.has(piece.id);
                const isSelected = selectedPieceId === piece.id;
                return (
                  <button
                    key={piece.id}
                    type="button"
                    onClick={() => setSelectedPieceId(isSelected ? null : piece.id)}
                    className={`piece-chip ${isSelected ? 'selected' : ''}`}
                    style={{ opacity: isUsed && !isSelected ? 0.52 : 1 }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '0.25rem',
                        fontSize: '0.74rem',
                        color: isSelected ? 'var(--emerald)' : 'var(--ink-muted)'
                      }}
                    >
                      <span>{isSelected ? '✓ محددة — اختر خانتها الآن' : isUsed ? 'موضوعة في الهيكل' : 'انقر للتحديد'}</span>
                    </div>
                    <div>{piece.text}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
