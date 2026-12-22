import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, Send, Sparkles, X } from 'lucide-react';
import { Lesson } from '../types/lesson';
import { CustomPrimaryText } from '../utils/storage';
import {
  answerLocallyFromLesson,
  askGeminiTutor,
  TutorMessage
} from '../utils/tutorEngine';

interface TutorDrawerProps {
  open: boolean;
  onClose: () => void;
  lesson: Lesson;
  customSahaif: CustomPrimaryText | null;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
}

export const TutorDrawer: React.FC<TutorDrawerProps> = ({
  open,
  onClose,
  lesson,
  customSahaif,
  pendingPrompt,
  onConsumePendingPrompt
}) => {
  const quickPrompts = [
    `لخّص لي محاور «${lesson.title}»`,
    `قارن بين الأقوال في «${lesson.numberLabel}»`,
    `حلّل البرهان الرئيسي في هذا الدرس`,
    Object.values(lesson.glossary)[0]
      ? `ما معنى «${Object.values(lesson.glossary)[0].term}»؟`
      : 'اشرح أهم مصطلح في الدرس',
    'اختبرني بسؤال مذاكرة سريع'
  ];
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'مرحباً بك في مساعد «مُذَاكَرَة» البحثي.\nأعمل مقيداً بالنصوص المحققة لهذا الدرس حتى يبقى المتن الأصلي في المركز ولا أخلط بين النص الحرفي والحكاية المنقولة. اسألني عن أي مصطلح أو برهان أو مقارنة.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [geminiKey, setGeminiKey] = useState<string>(() => {
    try {
      return sessionStorage.getItem('mudhakara_gemini_key') ?? '';
    } catch {
      return '';
    }
  });
  const endRef = useRef<HTMLDivElement | null>(null);

  const sendQuery = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;

    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      let reply: { content: string; citation?: string };
      if (geminiKey.trim()) {
        try {
          reply = await askGeminiTutor(geminiKey.trim(), clean, lesson, customSahaif);
        } catch {
          reply = answerLocallyFromLesson(clean, lesson, customSahaif);
        }
      } else {
        reply = answerLocallyFromLesson(clean, lesson, customSahaif);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply.content,
          citation: reply.citation
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && pendingPrompt) {
      sendQuery(pendingPrompt);
      onConsumePendingPrompt();
    }
  }, [open, pendingPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  if (!open) return null;

  const saveKey = () => {
    try {
      if (geminiKey.trim()) sessionStorage.setItem('mudhakara_gemini_key', geminiKey.trim());
      else sessionStorage.removeItem('mudhakara_gemini_key');
    } catch {
      // ignore
    }
    setShowKeyConfig(false);
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
              <Sparkles size={17} style={{ color: 'var(--gold)' }} />
              <span>الرفيق البحثي الذكي — مُذَاكَرَة</span>
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              {geminiKey.trim()
                ? 'متصل بـ Gemini (مقيّد بسياق الدرس)'
                : 'المحرك البحثي المحلي الموثّق (يعمل فوراً بدون مفتاح)'}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <button
              className="btn btn-sm"
              onClick={() => setShowKeyConfig((v) => !v)}
              title="ربط مفتاح Gemini اختياري للجلسة"
            >
              <KeyRound size={14} />
            </button>
            <button className="btn btn-sm btn-ghost" onClick={onClose} title="إغلاق">
              <X size={16} />
            </button>
          </div>
        </div>

        {showKeyConfig && (
          <div
            style={{
              padding: '0.85rem 1.1rem',
              background: 'var(--bg-muted)',
              borderBottom: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}
          >
            <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>
              مفتاح Gemini API (اختياري — يُحفظ مؤقتاً في جلستك فقط)
            </div>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input
                type="password"
                className="input-field"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIza..."
              />
              <button className="btn btn-primary btn-sm" onClick={saveKey}>
                حفظ
              </button>
            </div>
          </div>
        )}

        <div className="drawer-body">
          {/* Quick starter questions */}
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {quickPrompts.map((q) => (
              <button
                key={q}
                className="btn btn-sm"
                style={{ fontSize: '0.76rem' }}
                onClick={() => sendQuery(q)}
              >
                {q}
              </button>
            ))}
          </div>

          {messages.map((m) => (
            <div key={m.id} className={`chat-bubble ${m.role}`}>
              <div>{m.content}</div>
              {m.citation && (
                <div
                  style={{
                    marginTop: '0.5rem',
                    paddingTop: '0.35rem',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: '0.74rem',
                    color: 'var(--ink-muted)'
                  }}
                >
                  التوثيق: {m.citation}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="chat-bubble assistant" style={{ opacity: 0.75 }}>
              جارٍ تحليل السؤال ومراجعة النصوص الموثقة...
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="drawer-footer">
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <input
              className="input-field"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendQuery(input)}
              placeholder="اسأل عن مصطلح، أو برهان، أو مقارنة..."
            />
            <button
              className="btn btn-primary"
              disabled={!input.trim() || loading}
              onClick={() => sendQuery(input)}
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
