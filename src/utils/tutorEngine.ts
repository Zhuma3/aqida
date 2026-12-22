import { Lesson } from '../types/lesson';
import { CustomPrimaryText } from './storage';

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citation?: string;
}

function normAr(s: string): string {
  return s
    .replace(/[ًٌٍَُِّْ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase();
}

/**
 * Dynamic local scholarly study companion grounded strictly in the active lesson's
 * attested passages, glossary, comparisons, arguments, and flashcards.
 */
export function answerLocallyFromLesson(
  query: string,
  lesson: Lesson,
  customSahaif: CustomPrimaryText | null
): { content: string; citation?: string } {
  const q = normAr(query.trim());

  // 1. Quiz request
  if (q.includes('اختبر') || q.includes('سوال') || q.includes('اسال')) {
    const sample = lesson.quizzes[Math.floor(Math.random() * lesson.quizzes.length)];
    if (sample) {
      return {
        content:
          `**سؤال مذاكرة سريع من «${lesson.numberLabel}»:**\n${sample.question}\n\n` +
          sample.options.map((o, i) => `${i + 1}. ${o}`).join('\n') +
          `\n\nتحقق من إجابتك وتوجيهها العلمي في تبويب «المذاكرة والمراجعة».`,
        citation: sample.sourceCitation
      };
    }
  }

  // 2. Summary / comparison request
  if (q.includes('قارن') || q.includes('مقارن') || q.includes('اتفاق') || q.includes('اختلاف')) {
    const lines = lesson.comparisons.map(
      (c, i) =>
        `${i + 1}. **${c.dimension}** (${c.statusLabel}):\n   • ${c.samarqandi.summary}\n   • ${c.taftazani.summary}\n   • *الخلاصة:* ${c.synthesis}`
    );
    return {
      content: `**خلاصة المقارنة النصية في «${lesson.title}»:**\n\n${lines.join('\n\n')}`,
      citation: lesson.sources.map((s) => `${s.bookTitle} (${s.page})`).slice(0, 2).join(' · ')
    };
  }

  // 3. Argument / proof analysis request
  if (q.includes('برهان') || q.includes('دليل') || q.includes('بنيه') || q.includes('اعتراض') || q.includes('حجه')) {
    const arg =
      lesson.arguments.find((a) => q.includes(normAr(a.title.slice(0, 12)))) ??
      lesson.arguments[0];
    if (arg) {
      const steps = arg.pieces.map((p, idx) => `${idx + 1}. ${p.text}`).join('\n');
      return {
        content:
          `**تحليل البرهان: ${arg.title}**\n${steps}\n\n**الحكم المنهجي (${arg.verdictLabel}):**\n${arg.verdictExplanation}`,
        citation: arg.sourceCitation
      };
    }
  }

  // 4. Glossary term match (score by keyword overlap)
  const words = q.split(/\s+/).filter((w) => w.length >= 3);
  let bestTerm = null as { score: number; term: (typeof lesson.glossary)[string] } | null;

  for (const term of Object.values(lesson.glossary)) {
    const nt = normAr(term.term);
    const nd = normAr(term.shortDef + ' ' + term.fullExplanation);
    let score = 0;
    if (q.includes(nt) || nt.includes(q)) score += 10;
    for (const w of words) {
      if (nt.includes(w)) score += 3;
      else if (nd.includes(w)) score += 1;
    }
    if (score > 0 && (!bestTerm || score > bestTerm.score)) {
      bestTerm = { score, term };
    }
  }

  if (bestTerm && bestTerm.score >= 3) {
    const t = bestTerm.term;
    return {
      content: `**تحرير مصطلح «${t.term}»:**\n${t.fullExplanation}${
        t.example ? `\n\n**مثال توضيحي:** ${t.example}` : ''
      }`,
      citation: t.sourceNote ?? `${lesson.numberLabel}: ${lesson.title}`
    };
  }

  // 5. Flashcard / passage match
  let bestCard = null as { score: number; card: (typeof lesson.flashcards)[number] } | null;
  for (const card of lesson.flashcards) {
    const nf = normAr(card.front + ' ' + card.back);
    let score = 0;
    for (const w of words) {
      if (nf.includes(w)) score += 2;
    }
    if (score > 0 && (!bestCard || score > bestCard.score)) {
      bestCard = { score, card };
    }
  }

  if (bestCard && bestCard.score >= 2) {
    return {
      content: `**${bestCard.card.front}**\n${bestCard.card.back}${
        bestCard.card.example ? `\n\n**مثال:** ${bestCard.card.example}` : ''
      }`,
      citation: bestCard.card.citation ?? lesson.title
    };
  }

  // 6. Custom pasted text reference if asked about Saha'if
  if (customSahaif?.text.trim() && (q.includes('صحائف') || q.includes('صحايف') || q.includes('مدرج'))) {
    return {
      content: `**النص الذي أدرجته في مساحة المذاكرة (${customSahaif.pageRef}):**\n«${customSahaif.text.trim()}»`,
      citation: customSahaif.pageRef
    };
  }

  // 7. Helpful grounded overview for the active lesson
  const termList = Object.values(lesson.glossary)
    .slice(0, 5)
    .map((g) => `• **${g.term}**: ${g.shortDef}`)
    .join('\n');

  return {
    content:
      `أنا مساعد **مُذَاكَرَة** المقيد بالنصوص المحققة لدرس **«${lesson.numberLabel}: ${lesson.title}»**.\n\nيمكنك أن تسألني عن أي من هذه المحاور:\n${termList}\n\nأو اكتب: **«قارن بين الأقوال»**، أو **«حلّل البرهان»**، أو **«اختبرني»**.`,
    citation: `${lesson.discipline} · ${lesson.numberLabel}`
  };
}

export async function askGeminiTutor(
  apiKey: string,
  query: string,
  lesson: Lesson,
  customSahaif: CustomPrimaryText | null
): Promise<{ content: string; citation?: string }> {
  const contextText = [
    `الدرس: ${lesson.numberLabel} — ${lesson.title}`,
    'النصوص المحققة في الدرس:',
    ...lesson.passages.map(
      (p) => `- ${p.title} (${p.book}، ${p.citationLabel}): ${p.segments.map((s) => s.text).join('')}`
    ),
    customSahaif?.text.trim()
      ? `- نص إضافي أدرجه الباحث (${customSahaif.pageRef}): ${customSahaif.text}`
      : ''
  ].join('\n');

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [
            {
              text:
                'أنت مساعد بحثي متخصص في علم الكلام والفلسفة الإسلامية داخل منصة «مذاكرة». أجب بالعربية الفصحى الدقيقة، التزم بالتمييز الصارم بين النص الأصلي والحكاية المنقولة، ولا تختلق أي اقتباس حرفي غير موجود في السياق المرفق، واذكر الموضع والصفحة عند الإجابة.'
            }
          ]
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: `السياق الموثق:\n${contextText}\n\nسؤال الطالب/الباحث:\n${query}` }]
          }
        ]
      })
    }
  );

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  const text =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ??
    'تعذّر استخراج الإجابة من الخدمة، تم الرجوع إلى التحليل المحلي.';
  return { content: text, citation: 'مساعد Gemini (مقيّد بنصوص الدرس)' };
}
