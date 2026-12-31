import { ArrowRight, ExternalLink } from 'lucide-react';
import { ALL_PYQS, MASTER_NOTES, SOURCE_PDFS } from '../data';
import { computeDatasetStats, computeTopicTrends } from '../utils/analytics';
import { AppView, MasteryStatus, TopicId } from '../types/dbms';
import { ConceptMap } from './ConceptMap';

interface OverviewViewProps {
  mastery: Record<TopicId, MasteryStatus>;
  onOpenTopic: (topicId: TopicId) => void;
  onNavigate: (view: AppView) => void;
}

const PRIORITY_TEXT_CLASS: Record<string, string> = {
  'VERY HIGH PRIORITY': 'text-[#B91C1C]',
  'HIGH PRIORITY': 'text-[#B45309]',
  'MEDIUM PRIORITY': 'text-[#1D4ED8]',
  'FOUNDATIONAL / LOWER PRIORITY': 'text-[#4A5568]',
};

export function OverviewView({ mastery, onOpenTopic, onNavigate }: OverviewViewProps) {
  const stats = computeDatasetStats(ALL_PYQS);
  const trends = computeTopicTrends(ALL_PYQS, MASTER_NOTES);

  const readyCount = Object.values(mastery).filter(
    (s) => s === 'Conceptually Strong' || s === 'GATE Ready'
  ).length;

  return (
    <div className="space-y-12">
      {/* Editorial Hero */}
      <section className="grid grid-cols-1 items-end gap-8 border-b border-[#E2E6EC] pb-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="text-xs font-semibold text-[#1D4ED8]">
            GATE 2027 CS Syllabus · Section 8 Databases · 2018–2026 Evidence Base
          </p>
          <h1 className="font-display mt-3 text-4xl font-semibold leading-tight tracking-tight text-[#0F172A] sm:text-5xl">
            Master DBMS Reasoning for GATE Computer Science
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4A5568]">
            An academically rigorous preparation workbench built from the official GATE 2027 CS
            syllabus and {stats.uniquePapers} paper sets (12 PDFs, 2018–2026). Study structured
            eight-part master notes, test ideas in live database labs, verify solutions against
            previous-year evidence, and drill unfamiliar exam variations.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] cursor-pointer"
            >
              Start Master Notes
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pyqs')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
            >
              Explore PYQ Analysis
            </button>
          </div>
        </div>

        {/* Clean Key Counts Strip */}
        <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#E2E6EC] bg-white p-5 lg:col-span-4">
          <div>
            <p className="text-xs text-[#64748B]">Core PYQs Mapped</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
              {stats.totalCoreQuestions}
            </p>
            <p className="text-[11px] text-[#64748B]">{stats.totalCoreMarks} total marks</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Paper Sets Mapped</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
              {stats.uniquePapers}
            </p>
            <p className="text-[11px] text-[#64748B]">12 CS question PDFs</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Official Keys</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#047857]">
              {stats.officialKeyQuestions}
            </p>
            <p className="text-[11px] text-[#64748B]">{stats.papersWithKeys} key-verified sets</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Topics Strong / Ready</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1D4ED8]">
              {readyCount}/9
            </p>
            <p className="text-[11px] text-[#64748B]">Saved locally</p>
          </div>
        </div>
      </section>

      {/* Transparency / Source Limitation Statement */}
      <section className="rounded-xl border border-[#E2E6EC] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#0F172A]">
          Evidence Methodology &amp; Dataset Limitations
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">
          All counts reflect strictly the attached official GATE CS papers (2018–2026, including
          both CS-1 and CS-2 shifts for 2021 and 2024–2026).{' '}
          <strong className="font-semibold text-[#0F172A]">
            Earlier papers (2007–2017) were not attached in this session
          </strong>{' '}
          and are intentionally excluded rather than fabricated. Items from{' '}
          <strong className="font-semibold text-[#0F172A]">2018–2021</strong> are verified against
          attached official answer keys ({stats.officialKeyQuestions} core questions). Items from{' '}
          <strong className="font-semibold text-[#0F172A]">2022–2026</strong> ({stats.derivedKeyQuestions}{' '}
          core questions) did not include separate answer-key PDFs and are transparently marked as{' '}
          <span className="font-mono text-xs text-[#B45309]">derived-no-key-attached</span>.
          Historical question frequency never guarantees future examination appearance.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
          <span>[A] Original GATE PYQ</span>
          <span aria-hidden="true">·</span>
          <span>[B] Paraphrased verified PYQ</span>
          <span aria-hidden="true">·</span>
          <span>[C] Original GATE-level practice</span>
          <span aria-hidden="true">·</span>
          <span>[D] Predicted exam-style variation</span>
        </div>
      </section>

      {/* Syllabus & Topic Priority Matrix */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
              01. Official Syllabus &amp; Topic Priority Matrix
            </h2>
            <p className="mt-1 text-sm text-[#4A5568]">
              Select any topic row to jump straight into its eight-part master notes and interactive labs.
            </p>
          </div>
          <p className="text-xs text-[#64748B]">
            Plus {stats.totalSupplementary} supplementary historical item (Dynamic Hashing, 2021 Q.47)
          </p>
        </div>

        <div className="mt-5 overflow-x-auto rounded-xl border border-[#E2E6EC] bg-white">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-[#E2E6EC] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Topic</th>
                <th className="px-4 py-3">Priority Tier</th>
                <th className="px-4 py-3 text-right">Core Qs</th>
                <th className="px-4 py-3 text-right">Marks</th>
                <th className="px-4 py-3">Types (MCQ/MSQ/NAT)</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-4 py-3">Mastery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] tabular-nums">
              {MASTER_NOTES.map((note) => {
                const row = trends.find((t) => t.topicId === note.topicId);
                return (
                  <tr
                    key={note.topicId}
                    onClick={() => onOpenTopic(note.topicId)}
                    className="cursor-pointer transition-colors hover:bg-[#F8FAFC]"
                  >
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenTopic(note.topicId);
                        }}
                        className="text-left font-semibold text-[#0F172A] hover:text-[#1D4ED8] cursor-pointer"
                      >
                        {note.order}. {note.shortTitle}
                      </button>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {note.frequentlyTested[0]}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold">
                      <span className={PRIORITY_TEXT_CLASS[note.priority]}>
                        {note.priority.replace(' PRIORITY', '')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#0F172A]">
                      {row?.questionCount ?? 0}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[#0F172A]">
                      {row?.totalMarks ?? 0}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#4A5568]">
                      {row?.mcqCount ?? 0} / {row?.msqCount ?? 0} / {row?.natCount ?? 0}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#4A5568]">
                      {note.conceptualDifficulty}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-[#1D4ED8]">
                      {mastery[note.topicId]}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Concept Dependency Map */}
      <section>
        <div className="mb-5">
          <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
            02. Concept Dependency Map
          </h2>
          <p className="mt-1 text-sm text-[#4A5568]">
            Click any node to inspect how multi-concept GATE questions connect modeling, query languages, storage, and concurrency.
          </p>
        </div>
        <ConceptMap onOpenTopic={onOpenTopic} />
      </section>

      {/* Attached Official PDF Source Repository */}
      <section>
        <div className="mb-4">
          <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
            03. Attached Official Source Documents
          </h2>
          <p className="mt-1 text-sm text-[#4A5568]">
            Open the original GATE 2027 syllabus or attached 2018–2026 CS question paper PDFs directly for independent verification.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SOURCE_PDFS.map((pdf) => (
            <a
              key={pdf.path}
              href={pdf.path}
              target="_blank"
              rel="noreferrer"
              className="flex items-start justify-between gap-3 rounded-xl border border-[#E2E6EC] bg-white p-4 transition-colors hover:border-[#93C5FD] hover:bg-[#F8FAFC]"
            >
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">{pdf.label}</p>
                <p className="mt-1 text-xs text-[#64748B]">{pdf.note}</p>
                <p
                  className={`mt-1.5 text-[11px] font-medium ${
                    pdf.kind === 'syllabus'
                      ? 'text-[#1D4ED8]'
                      : pdf.hasKeyAttached
                        ? 'text-[#047857]'
                        : 'text-[#B45309]'
                  }`}
                >
                  {pdf.kind === 'syllabus'
                    ? 'Official Syllabus Authority'
                    : pdf.hasKeyAttached
                      ? 'Official key attached'
                      : 'Paper only (derived solutions)'}
                </p>
              </div>
              <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
