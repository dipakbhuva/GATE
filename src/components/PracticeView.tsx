import { useMemo, useState } from 'react';
import { MASTER_NOTES, PRACTICE_QUESTIONS } from '../data';
import { AttemptRecord, PracticeQuestion, QuestionType, TopicId } from '../types/dbms';
import { evaluatePracticeAnswer } from '../utils/evaluation';

interface PracticeViewProps {
  attempts: Record<string, AttemptRecord>;
  onRecordAttempt: (question: PracticeQuestion, isCorrect: boolean, userAnswer: string) => void;
  onOpenTopic: (topicId: TopicId) => void;
}

export function PracticeView({
  attempts,
  onRecordAttempt,
  onOpenTopic,
}: PracticeViewProps) {
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<number | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<QuestionType | 'all'>('all');

  const topicLabelById = useMemo(
    () => new Map(MASTER_NOTES.map((n) => [n.topicId, n.shortTitle])),
    []
  );

  const filtered = useMemo(() => {
    return PRACTICE_QUESTIONS.filter((q) => {
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      if (levelFilter !== 'all' && q.level !== levelFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      return true;
    });
  }, [topicFilter, levelFilter, typeFilter]);

  const attemptedCount = Object.keys(attempts).length;
  const correctCount = Object.values(attempts).filter((a) => a.isCorrect).length;

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E6EC] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">
            Phase 3 · Interactive Attempt-First Practice
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[#0F172A] sm:text-4xl">
            GATE-Level Practice Engine
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A5568]">
            Original [C] and predicted [D] questions across Levels 1–4. Answers stay hidden until
            you submit an attempt. Wrong answers are logged automatically inside your Revision Hub.
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E6EC] bg-white px-5 py-3 text-right tabular-nums">
          <p className="text-[11px] font-medium text-[#64748B]">Overall Practice Accuracy</p>
          <p className="mt-0.5 font-mono text-xl font-semibold text-[#0F172A]">
            {attemptedCount > 0 ? `${Math.round((correctCount / attemptedCount) * 100)}%` : '—'}
          </p>
          <p className="text-[11px] text-[#64748B]">
            {correctCount} / {attemptedCount} attempted
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E6EC] bg-white p-4 sm:grid-cols-3">
        <div>
          <label htmlFor="prac-topic" className="block text-[11px] font-medium text-[#64748B]">
            Topic
          </label>
          <select
            id="prac-topic"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value as TopicId | 'all')}
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
          >
            <option value="all">All 9 topics</option>
            {MASTER_NOTES.map((n) => (
              <option key={n.topicId} value={n.topicId}>
                {n.shortTitle}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="prac-level" className="block text-[11px] font-medium text-[#64748B]">
            Difficulty Level
          </label>
          <select
            id="prac-level"
            value={levelFilter}
            onChange={(e) =>
              setLevelFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
          >
            <option value="all">All levels</option>
            <option value={1}>Level 1 · Basic</option>
            <option value={2}>Level 2 · Moderate</option>
            <option value={3}>Level 3 · Tricky</option>
            <option value={4}>Level 4 · Exam-Ready</option>
          </select>
        </div>

        <div>
          <label htmlFor="prac-type" className="block text-[11px] font-medium text-[#64748B]">
            Question Format
          </label>
          <select
            id="prac-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as QuestionType | 'all')}
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
          >
            <option value="all">MCQ, MSQ &amp; NAT</option>
            <option value="MCQ">MCQ</option>
            <option value="MSQ">MSQ</option>
            <option value="NAT">NAT</option>
          </select>
        </div>
      </section>

      <section className="space-y-5">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[#E2E6EC] bg-white p-8 text-center text-sm text-[#4A5568]">
            No practice questions match those filters.
          </div>
        ) : (
          filtered.map((q) => (
            <PracticeQuestionCard
              key={q.id}
              question={q}
              topicLabel={topicLabelById.get(q.topicId) ?? q.topicId}
              previousAttempt={attempts[q.id]}
              onSubmit={(isCorrect, userAnswer) => onRecordAttempt(q, isCorrect, userAnswer)}
              onOpenTopic={() => onOpenTopic(q.topicId)}
            />
          ))
        )}
      </section>
    </div>
  );
}

interface PracticeQuestionCardProps {
  question: PracticeQuestion;
  topicLabel: string;
  previousAttempt?: AttemptRecord;
  onSubmit: (isCorrect: boolean, userAnswer: string) => void;
  onOpenTopic: () => void;
}

export function PracticeQuestionCard({
  question,
  topicLabel,
  previousAttempt,
  onSubmit,
  onOpenTopic,
}: PracticeQuestionCardProps) {
  const [selectedOptions, setSelectedOptions] = useState<('A' | 'B' | 'C' | 'D')[]>([]);
  const [natInput, setNatInput] = useState('');
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    message: string;
    submitted: boolean;
  } | null>(
    previousAttempt
      ? {
          isCorrect: previousAttempt.isCorrect,
          message: previousAttempt.isCorrect
            ? `Previously solved correctly (${previousAttempt.userAnswer}).`
            : `Previously answered ${previousAttempt.userAnswer}; review the solution below.`,
          submitted: true,
        }
      : null
  );
  const [validationError, setValidationError] = useState('');

  const handleToggleOption = (key: 'A' | 'B' | 'C' | 'D') => {
    setValidationError('');
    if (question.type === 'MCQ') {
      setSelectedOptions([key]);
    } else {
      setSelectedOptions((prev) =>
        prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
      );
    }
  };

  const handleCheck = () => {
    if (question.type !== 'NAT' && selectedOptions.length === 0) {
      setValidationError('Select at least one option before checking your answer.');
      return;
    }
    if (question.type === 'NAT' && natInput.trim() === '') {
      setValidationError('Enter a numeric answer before checking.');
      return;
    }
    if (question.type === 'NAT' && Number.isNaN(Number(natInput.trim()))) {
      setValidationError('Please enter a valid number.');
      return;
    }

    setValidationError('');
    const result = evaluatePracticeAnswer(question, selectedOptions, natInput);
    setFeedback({
      isCorrect: result.isCorrect,
      message: result.feedback,
      submitted: true,
    });
    onSubmit(result.isCorrect, result.formattedUserAnswer);
  };

  return (
    <article className="rounded-xl border border-[#E2E6EC] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
          <span className="font-semibold text-[#0F172A]">{topicLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{question.subtopic}</span>
          <span aria-hidden="true">·</span>
          <span>{question.levelLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{question.type}</span>
          <span aria-hidden="true">·</span>
          <span>{question.marks} {question.marks === 1 ? 'Mark' : 'Marks'}</span>
          <span aria-hidden="true">·</span>
          <span>[{question.sourceTag}]</span>
        </div>

        <button
          type="button"
          onClick={onOpenTopic}
          className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
        >
          Review Notes
        </button>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#0F172A]">{question.prompt}</p>

      {question.type === 'NAT' ? (
        <div className="mt-4 max-w-xs">
          <label htmlFor={`nat-${question.id}`} className="block text-xs font-medium text-[#4A5568]">
            Numeric Answer (NAT)
          </label>
          <input
            id={`nat-${question.id}`}
            type="text"
            inputMode="decimal"
            value={natInput}
            onChange={(e) => {
              setNatInput(e.target.value);
              setValidationError('');
            }}
            placeholder="Enter exact value"
            className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm text-[#0F172A]"
          />
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          <p className="text-[11px] font-medium text-[#64748B]">
            {question.type === 'MCQ' ? 'Select one option:' : 'Select all options that hold (MSQ):'}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {question.options?.map((opt) => {
              const selected = selectedOptions.includes(opt.key);
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleToggleOption(opt.key)}
                  aria-pressed={selected}
                  className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0F172A]'
                      : 'border-[#E2E6EC] bg-[#F8FAFC] text-[#0F172A] hover:border-[#94A3B8]'
                  }`}
                >
                  <span
                    className={`font-mono font-semibold ${
                      selected ? 'text-[#1D4ED8]' : 'text-[#64748B]'
                    }`}
                  >
                    ({opt.key})
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {validationError && (
        <p className="mt-3 text-xs font-medium text-[#B91C1C]" role="alert">
          {validationError}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCheck}
          className="rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
        >
          {feedback?.submitted ? 'Re-check Answer' : 'Submit & Evaluate'}
        </button>
      </div>

      {feedback && feedback.submitted && (
        <div
          className={`mt-4 space-y-2.5 rounded-lg border p-4 text-xs leading-relaxed ${
            feedback.isCorrect
              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
              : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          <p className="font-semibold">{feedback.message}</p>
          <div className="border-t border-black/10 pt-2.5 text-[#0F172A]">
            <p className="font-semibold">
              Verified Solution ({question.correctDisplay}):
            </p>
            <ol className="mt-1 list-decimal space-y-1 pl-4 text-[#4A5568]">
              {question.solutionSteps.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ol>
            <p className="mt-2 text-[#4A5568]">
              <strong className="text-[#0F172A]">Why wrong approaches fail:</strong>{' '}
              {question.incorrectApproaches}
            </p>
            {!feedback.isCorrect && (
              <p className="mt-1.5 font-medium text-[#92400E]">
                Concept to revisit: {question.misunderstoodConcept}
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
