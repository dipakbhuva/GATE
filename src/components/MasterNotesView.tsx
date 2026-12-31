import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ALL_PYQS, LINKEDIN_POSTS, MASTER_NOTES } from '../data';
import { MasteryStatus, TopicId } from '../types/dbms';
import {
  BPlusTreeLab,
  FdAnalyzerLab,
  RaSqlLab,
  ScheduleCheckerLab,
} from './InteractiveLabs';
import { PyqCard } from './PyqBankView';

interface MasterNotesViewProps {
  selectedTopicId: TopicId;
  onSelectTopic: (topicId: TopicId) => void;
  mastery: Record<TopicId, MasteryStatus>;
  onUpdateMastery: (topicId: TopicId, status: MasteryStatus) => void;
}

const MASTERY_OPTIONS: MasteryStatus[] = [
  'Not Started',
  'Learning',
  'Practising',
  'Conceptually Strong',
  'GATE Ready',
];

export function MasterNotesView({
  selectedTopicId,
  onSelectTopic,
  mastery,
  onUpdateMastery,
}: MasterNotesViewProps) {
  const [subTab, setSubTab] = useState<'notes' | 'linkedin'>('notes');
  const [expandedPyqId, setExpandedPyqId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const note = MASTER_NOTES.find((n) => n.topicId === selectedTopicId) ?? MASTER_NOTES[0];
  const topicPyqs = ALL_PYQS.filter((p) => p.topicId === note.topicId && !p.isSupplementary);
  const post = LINKEDIN_POSTS.find((p) => p.topicId === note.topicId);

  const handleCopyPost = async () => {
    if (!post) return;
    const text = [
      post.title,
      '',
      post.hook,
      '',
      post.coreConcept,
      '',
      post.visualTable,
      '',
      `Worked Example: ${post.miniExample}`,
      '',
      `GATE Insight: ${post.gateInsight}`,
      '',
      `Practice Check: ${post.practiceQuestion}`,
      '',
      `Takeaway: ${post.takeaway}`,
      '',
      post.hashtags.join(' '),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(post.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Topic Selector Sidebar */}
      <aside className="lg:col-span-3">
        <div className="sticky top-24 rounded-xl border border-[#E2E6EC] bg-white p-3">
          <p className="px-2 pb-2 text-xs font-semibold text-[#64748B]">Official 9-Topic Roadmap</p>
          <nav aria-label="DBMS syllabus topics" className="space-y-0.5">
            {MASTER_NOTES.map((item) => {
              const active = item.topicId === note.topicId;
              return (
                <button
                  key={item.topicId}
                  type="button"
                  onClick={() => {
                    onSelectTopic(item.topicId);
                    setExpandedPyqId(null);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8]'
                      : 'text-[#4A5568] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                  }`}
                >
                  <span className="truncate">
                    {item.order}. {item.shortTitle}
                  </span>
                  <span className="shrink-0 text-[10px] font-mono text-[#64748B]">
                    {ALL_PYQS.filter((p) => p.topicId === item.topicId && !p.isSupplementary).length}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="space-y-8 lg:col-span-9">
        <header className="rounded-xl border border-[#E2E6EC] bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#64748B]">
                Topic {note.order} of 9 · {note.officialSyllabusItem} · {note.priority}
              </p>
              <h1 className="font-display mt-1.5 text-3xl font-semibold text-[#0F172A]">
                {note.title}
              </h1>
            </div>

            <div>
              <label htmlFor="topic-mastery" className="block text-[11px] font-medium text-[#64748B]">
                Mastery Status
              </label>
              <select
                id="topic-mastery"
                value={mastery[note.topicId]}
                onChange={(e) => onUpdateMastery(note.topicId, e.target.value as MasteryStatus)}
                className="mt-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A]"
              >
                {MASTERY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F1F5F9] pt-4">
            <button
              type="button"
              onClick={() => setSubTab('notes')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                subTab === 'notes'
                  ? 'bg-[#0F172A] text-white'
                  : 'border border-[#E2E6EC] bg-white text-[#4A5568] hover:text-[#0F172A]'
              }`}
            >
              8-Part Master Notes &amp; Lab
            </button>
            <button
              type="button"
              onClick={() => setSubTab('linkedin')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                subTab === 'linkedin'
                  ? 'bg-[#0F172A] text-white'
                  : 'border border-[#E2E6EC] bg-white text-[#4A5568] hover:text-[#0F172A]'
              }`}
            >
              LinkedIn Educational Post
            </button>
          </div>
        </header>

        {subTab === 'linkedin' && post ? (
          <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC] pb-4">
              <div>
                <p className="text-xs font-medium text-[#64748B]">
                  Phase 5 · LinkedIn Content Studio
                </p>
                <h2 className="font-display mt-1 text-xl font-semibold text-[#0F172A]">
                  {post.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCopyPost}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] cursor-pointer"
              >
                {copiedId === post.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy Post
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#0F172A]">
              <p className="font-semibold">{post.hook}</p>
              <p className="text-[#4A5568]">{post.coreConcept}</p>
              <pre className="overflow-x-auto rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-4 font-mono text-xs text-[#0F172A]">
                {post.visualTable}
              </pre>
              <p>
                <strong className="text-[#0F172A]">Worked Example:</strong>{' '}
                <span className="text-[#4A5568]">{post.miniExample}</span>
              </p>
              <p>
                <strong className="text-[#0F172A]">GATE Insight:</strong>{' '}
                <span className="text-[#4A5568]">{post.gateInsight}</span>
              </p>
              <p>
                <strong className="text-[#0F172A]">Practice Question:</strong>{' '}
                <span className="text-[#4A5568]">{post.practiceQuestion}</span>
              </p>
              <p>
                <strong className="text-[#0F172A]">Takeaway:</strong>{' '}
                <span className="text-[#4A5568]">{post.takeaway}</span>
              </p>
              <p className="font-mono text-xs text-[#1D4ED8]">{post.hashtags.join(' ')}</p>
            </div>
          </section>
        ) : (
          <div className="space-y-8">
            {/* 1. Concept Introduction */}
            <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                1. Concept Introduction
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 text-sm leading-relaxed text-[#4A5568] md:grid-cols-2">
                <div>
                  <p className="font-semibold text-[#0F172A]">What is it?</p>
                  <p className="mt-1">{note.conceptIntro.what}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#0F172A]">Why does it exist?</p>
                  <p className="mt-1">{note.conceptIntro.why}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#0F172A]">Problem solved</p>
                  <p className="mt-1">{note.conceptIntro.problemSolved}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#0F172A]">Real-world applications</p>
                  <p className="mt-1">{note.conceptIntro.realWorldUse}</p>
                </div>
              </div>
            </section>

            {/* 2. Fundamental Understanding */}
            <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                2. Fundamental Understanding
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">
                {note.fundamentals.summary}
              </p>
              <dl className="mt-4 divide-y divide-[#F1F5F9] border-t border-[#F1F5F9]">
                {note.fundamentals.definitions.map((def) => (
                  <div key={def.term} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-12">
                    <dt className="text-xs font-semibold text-[#0F172A] sm:col-span-4">
                      {def.term}
                    </dt>
                    <dd className="text-xs leading-relaxed text-[#4A5568] sm:col-span-8">
                      {def.meaning}
                    </dd>
                  </div>
                ))}
              </dl>

              {note.fundamentals.comparisonTable && (
                <div className="mt-5 overflow-x-auto rounded-lg border border-[#E2E6EC]">
                  <p className="border-b border-[#E2E6EC] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A]">
                    {note.fundamentals.comparisonTable.caption}
                  </p>
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8FAFC] text-[#64748B]">
                      <tr>
                        {note.fundamentals.comparisonTable.headers.map((h) => (
                          <th key={h} className="px-3 py-2 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9]">
                      {note.fundamentals.comparisonTable.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className={`px-3 py-2 ${ci === 0 ? 'font-medium text-[#0F172A]' : 'text-[#4A5568]'}`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* 3. Technical & Mathematical Foundation */}
            <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                3. Technical &amp; Mathematical Foundation
              </h2>
              <p className="mt-2 text-sm text-[#4A5568]">{note.mathFoundation.overview}</p>
              <div className="mt-4 space-y-3">
                {note.mathFoundation.rules.map((rule) => (
                  <div
                    key={rule.name}
                    className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-4"
                  >
                    <p className="text-xs font-semibold text-[#0F172A]">{rule.name}</p>
                    <p className="mt-1 font-mono text-xs text-[#1D4ED8]">{rule.formal}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4A5568]">
                      Why it works: {rule.whyItWorks}
                    </p>
                  </div>
                ))}
              </div>
              {note.mathFoundation.formulas && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {note.mathFoundation.formulas.map((f) => (
                    <div
                      key={f.label}
                      className="rounded-lg border border-[#E2E6EC] p-3 text-xs"
                    >
                      <p className="font-medium text-[#64748B]">{f.label}</p>
                      <p className="mt-1 font-mono font-semibold text-[#0F172A]">{f.expression}</p>
                      <p className="mt-1 text-[#4A5568]">{f.note}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Embedded Interactive Lab */}
            {note.interactiveLab === 'fd-analyzer' && <FdAnalyzerLab />}
            {note.interactiveLab === 'btree-calc' && <BPlusTreeLab />}
            {note.interactiveLab === 'schedule-checker' && <ScheduleCheckerLab />}
            {note.interactiveLab === 'ra-sql-lab' && <RaSqlLab />}

            {/* 4. Worked Examples */}
            <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                4. Worked Examples
              </h2>
              <div className="mt-4 space-y-5">
                {note.workedExamples.map((ex) => (
                  <div
                    key={ex.title}
                    className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-4 text-xs leading-relaxed"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#0F172A]">{ex.title}</h3>
                      <span className="text-[#64748B]">{ex.difficulty}</span>
                    </div>
                    <p className="mt-2 text-[#0F172A]">{ex.question}</p>
                    <ol className="mt-3 list-decimal space-y-1 pl-4 text-[#4A5568]">
                      {ex.steps.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>
                    <p className="mt-3 text-[#92400E]">
                      <strong>Common mistake:</strong> {ex.commonMistake}
                    </p>
                    <p className="mt-1 text-[#047857]">
                      <strong>Verification:</strong> {ex.verification}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. GATE Examination Perspective */}
            <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                5. GATE Examination Perspective
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-6 text-xs leading-relaxed md:grid-cols-2">
                <div>
                  <p className="font-semibold text-[#0F172A]">Common Question Patterns</p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[#4A5568]">
                    {note.gatePerspective.patterns.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-[#B91C1C]">Frequent Conceptual Traps</p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[#4A5568]">
                    {note.gatePerspective.traps.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* 6. Topic-Linked PYQ Collection */}
            <section className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                6. Verified Topic PYQs ({topicPyqs.length})
              </h2>
              {topicPyqs.map((item) => (
                <PyqCard
                  key={item.id}
                  item={item}
                  topicLabel={note.shortTitle}
                  expanded={expandedPyqId === item.id}
                  onToggle={() => setExpandedPyqId((p) => (p === item.id ? null : item.id))}
                />
              ))}
            </section>

            {/* 7. Problem-Solving Techniques */}
            <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                7. Problem-Solving Techniques &amp; Shortcut Boundaries
              </h2>
              <div className="mt-4 space-y-3">
                {note.problemSolvingTechniques.shortcuts.map((sc) => (
                  <div
                    key={sc.name}
                    className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-4 text-xs leading-relaxed"
                  >
                    <p className="font-semibold text-[#0F172A]">{sc.name}</p>
                    <p className="mt-1 text-[#4A5568]">{sc.method}</p>
                    <p className="mt-1.5 text-[#B45309]">
                      <strong>When it fails:</strong> {sc.whenItFails}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 8. Concept Summary & 5-Min Revision */}
            <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-[#0F172A]">
                8. Concept Summary &amp; Five-Minute Revision
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-5 text-xs leading-relaxed md:grid-cols-3">
                <div>
                  <p className="font-semibold text-[#0F172A]">Key Definitions</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-[#4A5568]">
                    {note.conceptSummary.keyDefinitions.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-[#0F172A]">Must-Remember Rules</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-[#4A5568]">
                    {note.conceptSummary.mustRememberRules.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-[#1D4ED8]">Rapid Revision Notes</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-[#4A5568]">
                    {note.conceptSummary.quickRevisionNotes.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
