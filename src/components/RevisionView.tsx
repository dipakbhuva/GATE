import { useMemo, useState } from 'react';
import { CheckSquare, RotateCcw, Square } from 'lucide-react';
import {
  FORMULA_SHEET,
  MASTER_NOTES,
  PRACTICE_QUESTIONS,
  REVISION_CHECKLIST,
} from '../data';
import { MasteryStatus, ProgressState, TopicId } from '../types/dbms';
import { computeWeakTopics } from '../utils/analytics';

interface RevisionViewProps {
  progress: ProgressState;
  onUpdateMastery: (topicId: TopicId, status: MasteryStatus) => void;
  onToggleChecklist: (itemId: string) => void;
  onToggleMistakeResolved: (mistakeId: string) => void;
  onResetProgress: () => void;
  onOpenTopic: (topicId: TopicId) => void;
}

const MASTERY_OPTIONS: MasteryStatus[] = [
  'Not Started',
  'Learning',
  'Practising',
  'Conceptually Strong',
  'GATE Ready',
];

export function RevisionView({
  progress,
  onUpdateMastery,
  onToggleChecklist,
  onToggleMistakeResolved,
  onResetProgress,
  onOpenTopic,
}: RevisionViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const weakTopics = useMemo(
    () => computeWeakTopics(PRACTICE_QUESTIONS, progress.attempts),
    [progress.attempts]
  );

  const topicLabelById = useMemo(
    () => new Map(MASTER_NOTES.map((n) => [n.topicId, n.shortTitle])),
    []
  );

  const checkedCount = progress.checkedRevisions.length;
  const checklistPct = Math.round((checkedCount / REVISION_CHECKLIST.length) * 100);

  return (
    <div className="space-y-10">
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E6EC] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Phase 6 · Mastery, Weak Areas &amp; Rapid Revision
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[#0F172A] sm:text-4xl">
            Revision Hub &amp; Mistake Log
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A5568]">
            Track syllabus readiness, work through the topic &amp; PYQ revision checklists, review
            the core formula sheet, and resolve recorded mistakes. Everything saves locally in your
            browser.
          </p>
        </div>

        <div>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#B91C1C]">Reset all saved progress?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-medium text-[#0F172A] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-medium text-[#4A5568] hover:text-[#0F172A] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Progress
            </button>
          )}
        </div>
      </section>

      {/* Topic Mastery Matrix + Weak Area Identification */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E2E6EC] bg-white p-5 lg:col-span-7">
          <h2 className="text-sm font-semibold text-[#0F172A]">Syllabus Mastery Progress</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E6EC] text-[#64748B]">
                <tr>
                  <th className="pb-2 font-medium">Topic</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 text-right font-medium">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {MASTER_NOTES.map((note) => (
                  <tr key={note.topicId}>
                    <td className="py-2.5 font-medium text-[#0F172A]">
                      {note.order}. {note.shortTitle}
                    </td>
                    <td className="py-2.5">
                      <select
                        aria-label={`Mastery status for ${note.shortTitle}`}
                        value={progress.mastery[note.topicId]}
                        onChange={(e) =>
                          onUpdateMastery(note.topicId, e.target.value as MasteryStatus)
                        }
                        className="rounded-md border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#0F172A]"
                      >
                        {MASTERY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenTopic(note.topicId)}
                        className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E6EC] bg-white p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-[#0F172A]">Weak-Area Ranking</h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Live accuracy computed from your Practice &amp; Diagnostic attempts.
          </p>

          {weakTopics.length === 0 ? (
            <p className="mt-6 rounded-lg bg-[#F8FAFC] p-4 text-xs text-[#64748B]">
              Attempt questions in Practice or run the 15-question Diagnostic Test to surface weak
              areas automatically.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#F1F5F9] text-xs">
              {weakTopics.map((wt) => (
                <li key={wt.topicId} className="flex items-center justify-between py-2.5">
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenTopic(wt.topicId)}
                      className="font-semibold text-[#0F172A] hover:text-[#1D4ED8] cursor-pointer"
                    >
                      {topicLabelById.get(wt.topicId)}
                    </button>
                    <p className="text-[11px] text-[#64748B] tabular-nums">
                      {wt.correct} / {wt.attempted} correct
                    </p>
                  </div>
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      wt.accuracyPct < 50
                        ? 'text-[#B91C1C]'
                        : wt.accuracyPct < 80
                          ? 'text-[#B45309]'
                          : 'text-[#047857]'
                    }`}
                  >
                    {wt.accuracyPct}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Formula Sheet */}
      <section className="rounded-xl border border-[#E2E6EC] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#0F172A]">Core Formula &amp; Rule Sheet</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-[#E2E6EC] bg-[#F8FAFC] text-[#64748B]">
              <tr>
                <th className="px-3 py-2 font-medium">Topic</th>
                <th className="px-3 py-2 font-medium">Rule / Formula</th>
                <th className="px-3 py-2 font-medium">Expression</th>
                <th className="px-3 py-2 font-medium">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {FORMULA_SHEET.map((f) => (
                <tr key={f.name}>
                  <td className="px-3 py-2.5 text-[#64748B]">{f.topic}</td>
                  <td className="px-3 py-2.5 font-medium text-[#0F172A]">{f.name}</td>
                  <td className="px-3 py-2.5 font-mono text-[#1D4ED8]">{f.formula}</td>
                  <td className="px-3 py-2.5 text-[#4A5568]">{f.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Revision Checklist */}
      <section className="rounded-xl border border-[#E2E6EC] bg-white p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Concept &amp; PYQ Revision Checklist
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#1D4ED8]">
            {checkedCount} / {REVISION_CHECKLIST.length} done ({checklistPct}%)
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
          {REVISION_CHECKLIST.map((item) => {
            const done = progress.checkedRevisions.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onToggleChecklist(item.id)}
                className="flex items-start gap-2.5 rounded-lg border border-[#F1F5F9] bg-[#F8FAFC] p-3 text-left text-xs transition-colors hover:border-[#CBD5E1] cursor-pointer"
                aria-pressed={done}
              >
                {done ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                )}
                <span className={done ? 'text-[#64748B] line-through' : 'text-[#0F172A]'}>
                  <strong className="mr-1 font-medium text-[#64748B]">
                    [{topicLabelById.get(item.topicId)}]
                  </strong>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mistake Analysis Table */}
      <section className="rounded-xl border border-[#E2E6EC] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#0F172A]">
          Mistake-Analysis Log ({progress.mistakes.length})
        </h2>
        {progress.mistakes.length === 0 ? (
          <p className="mt-4 rounded-lg bg-[#F8FAFC] p-4 text-xs text-[#64748B]">
            No mistakes logged yet. Any incorrect answer submitted in Practice or Diagnostic will
            appear here with the exact concept to revisit.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-[#E2E6EC] bg-[#F8FAFC] text-[#64748B]">
                <tr>
                  <th className="px-3 py-2 font-medium">Question</th>
                  <th className="px-3 py-2 font-medium">Your Answer</th>
                  <th className="px-3 py-2 font-medium">Correct</th>
                  <th className="px-3 py-2 font-medium">Misunderstood Concept</th>
                  <th className="px-3 py-2 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {progress.mistakes.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenTopic(m.topicId)}
                        className="font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                      >
                        {m.sourceLabel}
                      </button>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[#B91C1C]">{m.userAnswer}</td>
                    <td className="px-3 py-2.5 font-mono text-[#047857]">{m.correctAnswer}</td>
                    <td className="px-3 py-2.5 text-[#4A5568]">{m.misunderstoodConcept}</td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleMistakeResolved(m.id)}
                        className={`font-semibold cursor-pointer ${
                          m.resolved ? 'text-[#047857]' : 'text-[#B45309]'
                        }`}
                      >
                        {m.resolved ? 'Resolved' : 'Mark Resolved'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
