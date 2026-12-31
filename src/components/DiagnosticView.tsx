import { useMemo, useState } from 'react';
import { MASTER_NOTES, PRACTICE_QUESTIONS } from '../data';
import { PracticeQuestion, TopicId } from '../types/dbms';
import { evaluatePracticeAnswer } from '../utils/evaluation';

interface DiagnosticViewProps {
  onRecordAttempt: (question: PracticeQuestion, isCorrect: boolean, userAnswer: string) => void;
  onOpenTopic: (topicId: TopicId) => void;
}

export function DiagnosticView({ onRecordAttempt, onOpenTopic }: DiagnosticViewProps) {
  const questions = useMemo(
    () => PRACTICE_QUESTIONS.filter((q) => q.inDiagnostic),
    []
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<
    Record<string, { options: ('A' | 'B' | 'C' | 'D')[]; nat: string }>
  >({});
  const [finished, setFinished] = useState(false);

  const topicLabelById = useMemo(
    () => new Map(MASTER_NOTES.map((n) => [n.topicId, n.shortTitle])),
    []
  );

  const currentQ = questions[currentIndex];
  const currentResp = responses[currentQ?.id] ?? { options: [], nat: '' };

  const setOption = (key: 'A' | 'B' | 'C' | 'D') => {
    setResponses((prev) => {
      const existing = prev[currentQ.id] ?? { options: [], nat: '' };
      const nextOptions =
        currentQ.type === 'MCQ'
          ? [key]
          : existing.options.includes(key)
            ? existing.options.filter((k) => k !== key)
            : [...existing.options, key];
      return {
        ...prev,
        [currentQ.id]: { ...existing, options: nextOptions },
      };
    });
  };

  const setNat = (val: string) => {
    setResponses((prev) => ({
      ...prev,
      [currentQ.id]: { ...(prev[currentQ.id] ?? { options: [], nat: '' }), nat: val },
    }));
  };

  const handleFinish = () => {
    for (const q of questions) {
      const r = responses[q.id] ?? { options: [], nat: '' };
      const evalRes = evaluatePracticeAnswer(q, r.options, r.nat);
      onRecordAttempt(q, evalRes.isCorrect, evalRes.formattedUserAnswer);
    }
    setFinished(true);
  };

  const handleRetake = () => {
    setResponses({});
    setCurrentIndex(0);
    setFinished(false);
  };

  const answeredCount = questions.filter((q) => {
    const r = responses[q.id];
    if (!r) return false;
    return q.type === 'NAT' ? r.nat.trim() !== '' : r.options.length > 0;
  }).length;

  if (finished) {
    const evaluated = questions.map((q) => {
      const r = responses[q.id] ?? { options: [], nat: '' };
      return { q, evalRes: evaluatePracticeAnswer(q, r.options, r.nat) };
    });

    const totalCorrect = evaluated.filter((e) => e.evalRes.isCorrect).length;
    const totalMarks = questions.reduce((s, q) => s + q.marks, 0);
    const scoredMarks = evaluated.reduce(
      (s, e) => s + (e.evalRes.isCorrect ? e.q.marks : 0),
      0
    );

    const byTopic = new Map<TopicId, { correct: number; total: number }>();
    for (const e of evaluated) {
      const entry = byTopic.get(e.q.topicId) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (e.evalRes.isCorrect) entry.correct += 1;
      byTopic.set(e.q.topicId, entry);
    }

    const topicRows = Array.from(byTopic.entries())
      .map(([topicId, st]) => ({
        topicId,
        label: topicLabelById.get(topicId) ?? topicId,
        ...st,
        pct: Math.round((st.correct / st.total) * 100),
      }))
      .sort((a, b) => a.pct - b.pct);

    return (
      <div className="space-y-8">
        <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
          <p className="text-xs font-semibold text-[#1D4ED8]">Diagnostic Complete</p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#0F172A]">
            {totalCorrect} / {questions.length} Correct ({scoredMarks} / {totalMarks} Marks)
          </h1>
          <p className="mt-2 text-sm text-[#4A5568]">
            All missed questions have been saved to your Mistake Analysis log in the Revision Hub.
            Topics are ranked below from weakest to strongest.
          </p>

          <div className="mt-6 overflow-x-auto rounded-lg border border-[#E2E6EC]">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="bg-[#F8FAFC] text-[#64748B]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Topic</th>
                  <th className="px-4 py-2.5 font-medium text-right">Score</th>
                  <th className="px-4 py-2.5 font-medium text-right">Accuracy</th>
                  <th className="px-4 py-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {topicRows.map((row) => (
                  <tr key={row.topicId}>
                    <td className="px-4 py-2.5 font-semibold text-[#0F172A]">{row.label}</td>
                    <td className="px-4 py-2.5 text-right font-mono">
                      {row.correct}/{row.total}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono font-semibold ${
                        row.pct < 50
                          ? 'text-[#B91C1C]'
                          : row.pct < 100
                            ? 'text-[#B45309]'
                            : 'text-[#047857]'
                      }`}
                    >
                      {row.pct}%
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenTopic(row.topicId)}
                        className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                      >
                        Study Notes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={handleRetake}
            className="mt-5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B] cursor-pointer"
          >
            Retake 15-Question Diagnostic
          </button>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#0F172A]">
            Detailed Question Review
          </h2>
          {evaluated.map(({ q, evalRes }, idx) => (
            <article key={q.id} className="rounded-xl border border-[#E2E6EC] bg-white p-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-[#0F172A]">
                  Q.{idx + 1} · {topicLabelById.get(q.topicId)} · {q.type} · {q.marks}M
                </span>
                <span
                  className={`font-semibold ${
                    evalRes.isCorrect ? 'text-[#047857]' : 'text-[#B91C1C]'
                  }`}
                >
                  {evalRes.isCorrect ? 'Correct' : 'Incorrect'} (You: {evalRes.formattedUserAnswer} · Key: {q.correctDisplay})
                </span>
              </div>
              <p className="mt-2 text-sm text-[#0F172A]">{q.prompt}</p>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-[#4A5568]">
                {q.solutionSteps.map((s, si) => (
                  <li key={si}>{s}</li>
                ))}
              </ol>
            </article>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E6EC] pb-5">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Phase 6 · Cross-Topic Readiness Check
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#0F172A]">
            15-Question DBMS Diagnostic Test
          </h1>
          <p className="mt-1 text-sm text-[#4A5568]">
            Covers all 9 GATE 2027 syllabus topics across MCQ, MSQ, and NAT formats. Submit once finished to generate your weak-area report.
          </p>
        </div>
        <p className="font-mono text-xs tabular-nums text-[#4A5568]">
          Answered: <strong className="text-[#0F172A]">{answeredCount}</strong> / {questions.length}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Question Surface */}
        <section className="rounded-xl border border-[#E2E6EC] bg-white p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3 text-xs text-[#64748B]">
            <span className="font-mono font-semibold text-[#0F172A]">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span>
              {topicLabelById.get(currentQ.topicId)} · {currentQ.type} · {currentQ.marks}{' '}
              {currentQ.marks === 1 ? 'Mark' : 'Marks'}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#0F172A]">{currentQ.prompt}</p>

          {currentQ.type === 'NAT' ? (
            <div className="mt-5 max-w-xs">
              <label htmlFor="diag-nat" className="block text-xs font-medium text-[#4A5568]">
                Numeric Answer
              </label>
              <input
                id="diag-nat"
                type="text"
                inputMode="decimal"
                value={currentResp.nat}
                onChange={(e) => setNat(e.target.value)}
                placeholder="Type number"
                className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A]"
              />
            </div>
          ) : (
            <div className="mt-5 space-y-2">
              {currentQ.options?.map((opt) => {
                const selected = currentResp.options.includes(opt.key);
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setOption(opt.key)}
                    aria-pressed={selected}
                    className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-xs transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0F172A]'
                        : 'border-[#E2E6EC] bg-[#F8FAFC] text-[#0F172A] hover:border-[#94A3B8]'
                    }`}
                  >
                    <strong className="font-mono text-[#1D4ED8]">({opt.key})</strong>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-[#F1F5F9] pt-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#0F172A] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B] cursor-pointer"
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="rounded-lg bg-[#1D4ED8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
              >
                Submit Diagnostic Test
              </button>
            )}
          </div>
        </section>

        {/* Navigator Grid */}
        <aside className="rounded-xl border border-[#E2E6EC] bg-white p-5 lg:col-span-4">
          <p className="text-xs font-semibold text-[#0F172A]">Question Palette</p>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const r = responses[q.id];
              const isAnswered =
                r && (q.type === 'NAT' ? r.nat.trim() !== '' : r.options.length > 0);
              const active = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Jump to question ${idx + 1}`}
                  className={`h-10 rounded-lg border font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                      : isAnswered
                        ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
                        : 'border-[#E2E6EC] bg-[#F8FAFC] text-[#4A5568]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleFinish}
            className="mt-6 w-full rounded-lg border border-[#1D4ED8] px-4 py-2 text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
          >
            Finish &amp; Score Early
          </button>
        </aside>
      </div>
    </div>
  );
}
