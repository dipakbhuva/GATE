import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { ALL_PYQS, MASTER_NOTES } from '../data';
import { computePaperSummaries, computeTopicTrends } from '../utils/analytics';
import { AnswerKeyProvenance, PyqItem, QuestionType, TopicId } from '../types/dbms';

interface PyqBankViewProps {
  initialTopicFilter?: TopicId | 'all';
  onOpenTopic: (topicId: TopicId) => void;
}

export function PyqBankView({ initialTopicFilter = 'all', onOpenTopic }: PyqBankViewProps) {
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>(initialTopicFilter);
  const [typeFilter, setTypeFilter] = useState<QuestionType | 'all'>('all');
  const [provenanceFilter, setProvenanceFilter] = useState<AnswerKeyProvenance | 'all'>('all');
  const [yearMin, setYearMin] = useState<number>(2018);
  const [includeSupplementary, setIncludeSupplementary] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('2018-cs-q41');

  const trends = useMemo(() => computeTopicTrends(ALL_PYQS, MASTER_NOTES), []);
  const paperSummaries = useMemo(() => computePaperSummaries(ALL_PYQS), []);

  const maxMarks = Math.max(1, ...trends.map((t) => t.totalMarks));

  const topicLabelById = useMemo(
    () => new Map(MASTER_NOTES.map((n) => [n.topicId, n.shortTitle])),
    []
  );

  const filteredPyqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_PYQS.filter((item) => {
      if (!includeSupplementary && item.isSupplementary) return false;
      if (topicFilter !== 'all' && item.topicId !== topicFilter) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (provenanceFilter !== 'all' && item.provenance !== provenanceFilter) return false;
      if (item.year < yearMin) return false;
      if (q) {
        const hay = `${item.prompt} ${item.subtopic} ${item.questionNo} ${item.year} ${item.paper} ${item.conceptTested}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => b.year - a.year || a.paper.localeCompare(b.paper) || a.questionNo.localeCompare(b.questionNo));
  }, [topicFilter, typeFilter, provenanceFilter, yearMin, includeSupplementary, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-10">
      <section className="border-b border-[#E2E6EC] pb-6">
        <p className="text-xs font-semibold text-[#1D4ED8]">Phase 1 · Evidence-Based Trend Analysis</p>
        <h1 className="font-display mt-2 text-3xl font-semibold text-[#0F172A] sm:text-4xl">
          PYQ Bank &amp; Examination Trends (2018–2026)
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#4A5568]">
          Topic-wise breakdown across the 12 attached CS question papers. Solutions from 2018–2021
          match official answer keys; 2022–2026 entries clearly note that no separate key PDF was
          attached. Past frequency does not guarantee future questions.
        </p>
      </section>

      {/* Marks Distribution Visual + Paper Coverage */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E2E6EC] bg-white p-5 lg:col-span-7">
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Core Marks Distribution by Syllabus Topic (2018–2026)
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Click any topic bar to filter the question bank below. Excludes supplementary hashing item.
          </p>

          <div className="mt-5 space-y-3">
            {[...trends]
              .sort((a, b) => b.totalMarks - a.totalMarks)
              .map((row) => {
                const widthPct = Math.round((row.totalMarks / maxMarks) * 100);
                const active = topicFilter === row.topicId;
                return (
                  <button
                    key={row.topicId}
                    type="button"
                    onClick={() =>
                      setTopicFilter((prev) => (prev === row.topicId ? 'all' : row.topicId))
                    }
                    className="group block w-full text-left cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between text-xs">
                      <span
                        className={`font-medium ${
                          active ? 'text-[#1D4ED8]' : 'text-[#0F172A] group-hover:text-[#1D4ED8]'
                        }`}
                      >
                        {topicLabelById.get(row.topicId)}
                      </span>
                      <span className="font-mono tabular-nums text-[#64748B]">
                        {row.questionCount} Qs · {row.totalMarks} M ({row.recentCount2021to2026} in 2021–26)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          active ? 'bg-[#1D4ED8]' : 'bg-[#60A5FA] group-hover:bg-[#1D4ED8]'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E6EC] bg-white p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-[#0F172A]">Paper-by-Paper Provenance</h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Core DBMS marks identified per attached official CS paper.
          </p>
          <div className="mt-4 overflow-x-auto rounded-lg border border-[#E2E6EC]">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="sticky top-0 bg-[#F8FAFC] text-[#64748B]">
                <tr>
                  <th className="px-3 py-2 font-medium">Paper</th>
                  <th className="px-3 py-2 font-medium text-right">Qs</th>
                  <th className="px-3 py-2 font-medium text-right">Marks</th>
                  <th className="px-3 py-2 font-medium">Key Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {paperSummaries.map((ps) => (
                  <tr key={ps.label}>
                    <td className="px-3 py-2 font-medium text-[#0F172A]">
                      {ps.label}
                      {ps.supplementaryCount > 0 && (
                        <span className="ml-1 text-[10px] text-[#64748B]">
                          (+{ps.supplementaryCount} supp)
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">{ps.coreCount}</td>
                    <td className="px-3 py-2 text-right font-mono">{ps.coreMarks}</td>
                    <td
                      className={`px-3 py-2 font-medium ${
                        ps.provenance === 'official-key' ? 'text-[#047857]' : 'text-[#B45309]'
                      }`}
                    >
                      {ps.provenance === 'official-key' ? 'Official Key' : 'Derived'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="rounded-xl border border-[#E2E6EC] bg-white p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label htmlFor="pyq-search" className="block text-[11px] font-medium text-[#64748B]">
              Search prompts, subtopics, or question #
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
              <input
                id="pyq-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g., BCNF, B+ tree, Q.54..."
                className="w-full rounded-lg border border-[#CBD5E1] py-1.5 pl-8 pr-3 text-xs text-[#0F172A]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pyq-topic" className="block text-[11px] font-medium text-[#64748B]">
              Topic
            </label>
            <select
              id="pyq-topic"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value as TopicId | 'all')}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
            >
              <option value="all">All topics</option>
              {MASTER_NOTES.map((n) => (
                <option key={n.topicId} value={n.topicId}>
                  {n.shortTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pyq-type" className="block text-[11px] font-medium text-[#64748B]">
              Question Type
            </label>
            <select
              id="pyq-type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as QuestionType | 'all')}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
            >
              <option value="all">MCQ, MSQ &amp; NAT</option>
              <option value="MCQ">MCQ only</option>
              <option value="MSQ">MSQ only</option>
              <option value="NAT">NAT only</option>
            </select>
          </div>

          <div>
            <label htmlFor="pyq-prov" className="block text-[11px] font-medium text-[#64748B]">
              Key Provenance
            </label>
            <select
              id="pyq-prov"
              value={provenanceFilter}
              onChange={(e) => setProvenanceFilter(e.target.value as AnswerKeyProvenance | 'all')}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
            >
              <option value="all">All items</option>
              <option value="official-key">Official key attached (2018–21)</option>
              <option value="derived-no-key-attached">Derived (2022–26)</option>
            </select>
          </div>

          <div>
            <label htmlFor="pyq-year" className="block text-[11px] font-medium text-[#64748B]">
              Year Window
            </label>
            <select
              id="pyq-year"
              value={yearMin}
              onChange={(e) => setYearMin(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
            >
              <option value={2018}>2018–2026 (All)</option>
              <option value={2021}>2021–2026 (Recent)</option>
              <option value={2024}>2024–2026 (Latest 3 yrs)</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3 text-xs text-[#64748B]">
          <span>
            Showing <strong className="font-mono text-[#0F172A]">{filteredPyqs.length}</strong>{' '}
            verified paraphrased PYQs
          </span>
          <label className="inline-flex cursor-pointer items-center gap-2 text-[#4A5568]">
            <input
              type="checkbox"
              checked={includeSupplementary}
              onChange={(e) => setIncludeSupplementary(e.target.checked)}
              className="rounded border-[#CBD5E1]"
            />
            Include supplementary historical items (Dynamic Hashing)
          </label>
        </div>
      </section>

      {/* PYQ List */}
      <section className="space-y-4">
        {filteredPyqs.length === 0 ? (
          <div className="rounded-xl border border-[#E2E6EC] bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#0F172A]">No PYQs match those filters.</p>
            <button
              type="button"
              onClick={() => {
                setTopicFilter('all');
                setTypeFilter('all');
                setProvenanceFilter('all');
                setYearMin(2018);
                setSearchQuery('');
              }}
              className="mt-3 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          filteredPyqs.map((item) => (
            <PyqCard
              key={item.id}
              item={item}
              topicLabel={topicLabelById.get(item.topicId) ?? item.topicId}
              expanded={expandedId === item.id}
              onToggle={() => toggleExpand(item.id)}
              onOpenTopic={() => onOpenTopic(item.topicId)}
            />
          ))
        )}
      </section>
    </div>
  );
}

interface PyqCardProps {
  item: PyqItem;
  topicLabel: string;
  expanded: boolean;
  onToggle: () => void;
  onOpenTopic?: () => void;
}

export function PyqCard({ item, topicLabel, expanded, onToggle, onOpenTopic }: PyqCardProps) {
  return (
    <article className="rounded-xl border border-[#E2E6EC] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
            <span className="font-mono font-semibold text-[#0F172A]">
              GATE {item.year} {item.paper} · {item.questionNo}
            </span>
            <span aria-hidden="true">·</span>
            <span>{item.marks} {item.marks === 1 ? 'Mark' : 'Marks'}</span>
            <span aria-hidden="true">·</span>
            <span>{item.type}</span>
            <span aria-hidden="true">·</span>
            <span>[{item.sourceTag}]</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                item.provenance === 'official-key'
                  ? 'font-medium text-[#047857]'
                  : 'font-medium text-[#B45309]'
              }
            >
              {item.provenance === 'official-key' ? 'Official Key' : 'Derived (no key PDF)'}
            </span>
          </div>
          <p className="text-xs font-medium text-[#1D4ED8]">
            {topicLabel} — {item.subtopic}
            {item.isSupplementary && item.supplementaryLabel ? ` (${item.supplementaryLabel})` : ''}
          </p>
        </div>

        {onOpenTopic && (
          <button
            type="button"
            onClick={onOpenTopic}
            className="text-xs font-medium text-[#4A5568] hover:text-[#1D4ED8] hover:underline cursor-pointer"
          >
            Open Notes
          </button>
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#0F172A]">{item.prompt}</p>

      {item.tableData && (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {item.tableData.map((tbl) => (
            <div key={tbl.caption} className="overflow-x-auto rounded-lg border border-[#E2E6EC]">
              <p className="border-b border-[#E2E6EC] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#0F172A]">
                {tbl.caption}
              </p>
              <table className="w-full text-left font-mono text-[11px] tabular-nums">
                <thead className="text-[#64748B]">
                  <tr>
                    {tbl.headers.map((h) => (
                      <th key={h} className="px-2.5 py-1 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {tbl.rows.map((r, ri) => (
                    <tr key={ri}>
                      {r.map((cell, ci) => (
                        <td key={ci} className="px-2.5 py-1 text-[#0F172A]">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {item.options && (
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {item.options.map((opt) => (
            <li
              key={opt.key}
              className="rounded-lg border border-[#F1F5F9] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A]"
            >
              <strong className="mr-1.5 font-mono text-[#1D4ED8]">({opt.key})</strong>
              {opt.text}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 border-t border-[#F1F5F9] pt-3">
        <button
          type="button"
          onClick={onToggle}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
          aria-expanded={expanded}
        >
          {expanded ? (
            <>
              Hide Verified Analysis <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Show Answer, Solution &amp; Trap <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>

        {expanded && (
          <div className="mt-3 space-y-3 rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-4 text-xs leading-relaxed text-[#0F172A]">
            <p>
              <strong className="text-[#047857]">Correct Answer:</strong>{' '}
              <span className="font-mono font-semibold">{item.correctAnswer}</span>
            </p>
            <div>
              <p className="font-semibold text-[#0F172A]">Step-by-Step Reasoning</p>
              <ol className="mt-1 list-decimal space-y-1 pl-4 text-[#4A5568]">
                {item.solutionSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
            <p className="text-[#4A5568]">
              <strong className="text-[#0F172A]">Why other options fail:</strong>{' '}
              {item.whyOthersFail}
            </p>
            {item.alternativeMethod && (
              <p className="text-[#4A5568]">
                <strong className="text-[#0F172A]">Alternative method:</strong>{' '}
                {item.alternativeMethod}
              </p>
            )}
            <p className="text-[#92400E]">
              <strong>Exam Trap:</strong> {item.examTrap}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
