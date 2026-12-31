import { useMemo, useState } from 'react';
import {
  analyzeSchedule,
  analyzeSchema,
  calculateBPlusTree,
  computeAttributeClosure,
  parseAttributes,
  parseFds,
} from '../utils/dbmsEngine';

export function FdAnalyzerLab() {
  const [attrs, setAttrs] = useState('A, B, C, D, E');
  const [fds, setFds] = useState('AB->C; BC->D; C->E');
  const [closureSeed, setClosureSeed] = useState('AB');

  const result = useMemo(() => analyzeSchema(attrs, fds), [attrs, fds]);

  const closureResult = useMemo(() => {
    if (result.error) return null;
    try {
      const validAttrs = parseAttributes(attrs);
      const parsedFds = parseFds(fds, validAttrs);
      const seedTokens = closureSeed.includes(',')
        ? closureSeed.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)
        : closureSeed.includes(' ')
          ? closureSeed.split(/\s+/).map((s) => s.trim().toUpperCase()).filter(Boolean)
          : closureSeed.toUpperCase().replace(/[^A-Z0-9]/g, '').split('').filter(Boolean);
      const filtered = seedTokens.filter((t) => validAttrs.includes(t));
      return {
        seed: filtered,
        closure: computeAttributeClosure(filtered, parsedFds),
      };
    } catch {
      return null;
    }
  }, [attrs, fds, closureSeed, result.error]);

  const applyPreset = (a: string, f: string, seed: string) => {
    setAttrs(a);
    setFds(f);
    setClosureSeed(seed);
  };

  return (
    <div className="rounded-xl border border-[#E2E6EC] bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E2E6EC] pb-3">
        <div>
          <h4 className="text-sm font-semibold text-[#0F172A]">
            Interactive FD, Candidate Key &amp; Normal Form Analyzer
          </h4>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Computes exact attribute closures, minimal candidate keys, superkey counts, and 1NF–BCNF violations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyPreset('A, B, C, D, E', 'AB->C; BC->D; C->E', 'AB')}
            className="rounded-md border border-[#E2E6EC] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
          >
            2022 Q.31
          </button>
          <button
            type="button"
            onClick={() => applyPreset('R, C, E', 'RC->E; E->R', 'E')}
            className="rounded-md border border-[#E2E6EC] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
          >
            2018 Q.42 (3NF)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('A, B, C, D', 'AB->CD; AC->BD; B->C; C->B', 'AB')}
            className="rounded-md border border-[#E2E6EC] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
          >
            2026 Q.65
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="fd-attrs" className="block text-xs font-medium text-[#0F172A]">
            Attributes (comma-separated, max 10)
          </label>
          <input
            id="fd-attrs"
            type="text"
            value={attrs}
            onChange={(e) => setAttrs(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs text-[#0F172A]"
          />
        </div>
        <div>
          <label htmlFor="fd-list" className="block text-xs font-medium text-[#0F172A]">
            Functional Dependencies (semicolon-separated)
          </label>
          <input
            id="fd-list"
            type="text"
            value={fds}
            onChange={(e) => setFds(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs text-[#0F172A]"
          />
        </div>
        <div>
          <label htmlFor="fd-closure" className="block text-xs font-medium text-[#0F172A]">
            Test Closure X+
          </label>
          <input
            id="fd-closure"
            type="text"
            value={closureSeed}
            onChange={(e) => setClosureSeed(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs text-[#0F172A]"
          />
        </div>
      </div>

      {result.error ? (
        <p className="mt-4 rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
          {result.error}
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-[#64748B]">Highest Normal Form</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#1D4ED8]">
                {result.normalForm}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-[#64748B]">Candidate Keys</p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#0F172A]">
                {result.candidateKeys.map((ck) => ck.join('')).join(', ') || 'None'}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-[#64748B]">Total Superkeys</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#0F172A]">
                {result.superkeyCount}
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-[#64748B]">
                Closure ({closureResult?.seed.join('') || '∅'})+
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-[#0F172A]">
                {closureResult?.closure.join(', ') || '∅'}
              </p>
            </div>
          </div>

          <div className="text-xs text-[#4A5568]">
            <span>Prime: <strong className="font-mono text-[#0F172A]">{result.primeAttributes.join(', ') || 'None'}</strong></span>
            <span className="mx-2 text-[#CBD5E1]">·</span>
            <span>Non-prime: <strong className="font-mono text-[#0F172A]">{result.nonPrimeAttributes.join(', ') || 'None'}</strong></span>
          </div>

          {result.violations.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border border-[#E2E6EC]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-[#64748B]">
                  <tr>
                    <th className="px-3 py-2 font-medium">Breaks</th>
                    <th className="px-3 py-2 font-medium">FD</th>
                    <th className="px-3 py-2 font-medium">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {result.violations.slice(0, 8).map((v, i) => (
                    <tr key={`${v.level}-${v.fd}-${i}`}>
                      <td className="px-3 py-2 font-mono font-semibold text-[#B91C1C]">{v.level}</td>
                      <td className="px-3 py-2 font-mono text-[#0F172A]">{v.fd}</td>
                      <td className="px-3 py-2 text-[#4A5568]">{v.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="rounded-lg bg-[#ECFDF5] px-3 py-2 text-xs font-medium text-[#047857]">
              No violations found — schema satisfies BCNF.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function BPlusTreeLab() {
  const [blockSize, setBlockSize] = useState(4096);
  const [keySize, setKeySize] = useState(12);
  const [blockPtr, setBlockPtr] = useState(8);
  const [recordPtr, setRecordPtr] = useState(8);
  const [numRecords, setNumRecords] = useState(1000000);
  const [recordsPerBlock, setRecordsPerBlock] = useState(1);

  const result = useMemo(
    () =>
      calculateBPlusTree({
        blockSizeBytes: blockSize,
        keySizeBytes: keySize,
        blockPtrBytes: blockPtr,
        recordPtrBytes: recordPtr,
        numRecords,
        recordsPerBlock,
      }),
    [blockSize, keySize, blockPtr, recordPtr, numRecords, recordsPerBlock]
  );

  const applyPreset = (vals: {
    b: number;
    k: number;
    pb: number;
    pr: number;
    n: number;
    rpb: number;
  }) => {
    setBlockSize(vals.b);
    setKeySize(vals.k);
    setBlockPtr(vals.pb);
    setRecordPtr(vals.pr);
    setNumRecords(vals.n);
    setRecordsPerBlock(vals.rpb);
  };

  return (
    <div className="rounded-xl border border-[#E2E6EC] bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E2E6EC] pb-3">
        <div>
          <h4 className="text-sm font-semibold text-[#0F172A]">
            B+ Tree &amp; Primary Index Sizing Calculator
          </h4>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Verify node fanout, leaf capacity, minimum height, and cold-cache disk accesses.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyPreset({ b: 4096, k: 12, pb: 8, pr: 8, n: 1000000, rpb: 1 })}
            className="rounded-md border border-[#E2E6EC] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
          >
            2020 Q.54
          </button>
          <button
            type="button"
            onClick={() => applyPreset({ b: 1024, k: 15, pb: 5, pr: 5, n: 25000, rpb: 10 })}
            className="rounded-md border border-[#E2E6EC] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
          >
            2023 Q.62
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { id: 'bt-b', label: 'Block B (bytes)', val: blockSize, set: setBlockSize },
          { id: 'bt-k', label: 'Key K (bytes)', val: keySize, set: setKeySize },
          { id: 'bt-pb', label: 'Block Ptr P_b', val: blockPtr, set: setBlockPtr },
          { id: 'bt-pr', label: 'Record Ptr P_r', val: recordPtr, set: setRecordPtr },
          { id: 'bt-n', label: 'Records N', val: numRecords, set: setNumRecords },
          { id: 'bt-rpb', label: 'Recs / Block', val: recordsPerBlock, set: setRecordsPerBlock },
        ].map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className="block text-[11px] font-medium text-[#4A5568]">
              {field.label}
            </label>
            <input
              id={field.id}
              type="number"
              min={1}
              value={field.val}
              onChange={(e) => field.set(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#0F172A]"
            />
          </div>
        ))}
      </div>

      {result.error ? (
        <p className="mt-4 rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
          {result.error}
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3">
              <p className="text-[11px] text-[#64748B]">Internal Order p</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#0F172A]">
                {result.internalOrderP}
              </p>
              <p className="text-[11px] text-[#64748B]">max {result.internalMaxKeys} keys</p>
            </div>
            <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3">
              <p className="text-[11px] text-[#64748B]">Leaf Capacity k</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#0F172A]">
                {result.leafMaxEntries}
              </p>
              <p className="text-[11px] text-[#64748B]">entries / leaf</p>
            </div>
            <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3">
              <p className="text-[11px] text-[#64748B]">Tree Height / Retrieve I/O</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#1D4ED8]">
                {result.treeHeightNodes} / {result.minDiskAccessesWithData}
              </p>
              <p className="text-[11px] text-[#64748B]">+1 for data block</p>
            </div>
            <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3">
              <p className="text-[11px] text-[#64748B]">Primary Sparse Index</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#0F172A]">
                {result.primaryIndexBlocks} blk
              </p>
              <p className="text-[11px] text-[#64748B]">
                {result.primaryBinarySearchAccesses} bin-search I/Os
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#E2E6EC]">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="bg-[#F8FAFC] text-[#64748B]">
                <tr>
                  <th className="px-3 py-2 font-medium">Level</th>
                  <th className="px-3 py-2 font-medium">Role</th>
                  <th className="px-3 py-2 font-medium text-right">Min Nodes</th>
                  <th className="px-3 py-2 font-medium text-right">Max Entries / Child Slots</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {result.levels.map((lvl) => (
                  <tr key={lvl.level}>
                    <td className="px-3 py-2 font-mono">{lvl.level}</td>
                    <td className="px-3 py-2 text-[#0F172A]">{lvl.role}</td>
                    <td className="px-3 py-2 text-right font-mono">{lvl.minNodes.toLocaleString()}</td>
                    <td className="px-3 py-2 text-right font-mono">{lvl.capacityEntries.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function ScheduleCheckerLab() {
  const [scheduleInput, setScheduleInput] = useState(
    'R4(x) R2(x) R3(x) R1(y) W1(y) W2(x) W3(y) R4(y)'
  );

  const result = useMemo(() => analyzeSchedule(scheduleInput), [scheduleInput]);

  // Circle positions for precedence graph SVG
  const coords = useMemo(() => {
    const n = result.transactions.length || 1;
    const cx = 190;
    const cy = 110;
    const r = n <= 2 ? 75 : 78;
    const map = new Map<string, { x: number; y: number }>();
    result.transactions.forEach((tx, idx) => {
      const angle = (2 * Math.PI * idx) / n - Math.PI / 2;
      map.set(tx, { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    });
    return map;
  }, [result.transactions]);

  return (
    <div className="rounded-xl border border-[#E2E6EC] bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E2E6EC] pb-3">
        <div>
          <h4 className="text-sm font-semibold text-[#0F172A]">
            Transaction Schedule &amp; Precedence Graph Checker
          </h4>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Inspects R-W / W-R / W-W conflicts, cycles, valid topological serial order, dirty reads &amp; recoverability.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setScheduleInput('R4(x) R2(x) R3(x) R1(y) W1(y) W2(x) W3(y) R4(y)')}
            className="rounded-md border border-[#E2E6EC] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
          >
            2022 Q.39
          </button>
          <button
            type="button"
            onClick={() => setScheduleInput('r1(x) r1(y) r2(x) r2(y) w2(y) w1(x)')}
            className="rounded-md border border-[#E2E6EC] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
          >
            2021 Q.32 (Cycle)
          </button>
          <button
            type="button"
            onClick={() => setScheduleInput('W1(X) R2(X) C2 C1')}
            className="rounded-md border border-[#E2E6EC] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] cursor-pointer"
          >
            Unrecoverable
          </button>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="sched-input" className="block text-xs font-medium text-[#0F172A]">
          Schedule Operations (e.g. R1(X) W1(X) R2(X) C1 C2)
        </label>
        <input
          id="sched-input"
          type="text"
          value={scheduleInput}
          onChange={(e) => setScheduleInput(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-xs text-[#0F172A]"
        />
      </div>

      {result.error ? (
        <p className="mt-4 rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]">
          {result.error}
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12">
          <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3 md:col-span-5">
            <svg viewBox="0 0 380 220" className="h-auto w-full" role="img" aria-label="Precedence graph">
              <defs>
                <marker id="pg-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#1D4ED8" />
                </marker>
                <marker id="pg-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#DC2626" />
                </marker>
              </defs>

              {result.edges.map((edge) => {
                const p1 = coords.get(edge.from);
                const p2 = coords.get(edge.to);
                if (!p1 || !p2) return null;
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const dist = Math.hypot(dx, dy) || 1;
                const nx = -dy / dist;
                const ny = dx / dist;
                const hasReverse = result.edges.some(
                  (e) => e.from === edge.to && e.to === edge.from
                );
                const offset = hasReverse ? 14 : 0;
                const mx = (p1.x + p2.x) / 2 + nx * offset;
                const my = (p1.y + p2.y) / 2 + ny * offset;
                const x1 = p1.x + (dx / dist) * 24;
                const y1 = p1.y + (dy / dist) * 24;
                const x2 = p2.x - (dx / dist) * 26;
                const y2 = p2.y - (dy / dist) * 26;
                const strokeColor = result.isConflictSerializable ? '#1D4ED8' : '#DC2626';

                return (
                  <path
                    key={`${edge.from}-${edge.to}`}
                    d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="1.75"
                    markerEnd={
                      result.isConflictSerializable ? 'url(#pg-arrow)' : 'url(#pg-arrow-red)'
                    }
                  />
                );
              })}

              {result.transactions.map((tx) => {
                const p = coords.get(tx);
                if (!p) return null;
                return (
                  <g key={tx}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="22"
                      fill="#FFFFFF"
                      stroke={result.isConflictSerializable ? '#1D4ED8' : '#DC2626'}
                      strokeWidth="1.75"
                    />
                    <text
                      x={p.x}
                      y={p.y + 4}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="600"
                      fill="#0F172A"
                    >
                      {tx}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-3 md:col-span-7">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded-lg border border-[#E2E6EC] p-3">
                <p className="text-[11px] text-[#64748B]">Conflict Serializable</p>
                <p
                  className={`mt-1 text-xs font-semibold ${
                    result.isConflictSerializable ? 'text-[#047857]' : 'text-[#B91C1C]'
                  }`}
                >
                  {result.isConflictSerializable ? 'YES (Acyclic)' : 'NO (Cycle)'}
                </p>
              </div>
              <div className="rounded-lg border border-[#E2E6EC] p-3">
                <p className="text-[11px] text-[#64748B]">Recoverable</p>
                <p
                  className={`mt-1 text-xs font-semibold ${
                    result.isRecoverable ? 'text-[#047857]' : 'text-[#B91C1C]'
                  }`}
                >
                  {result.isRecoverable ? 'YES' : 'NO (Dirty Commit)'}
                </p>
              </div>
              <div className="rounded-lg border border-[#E2E6EC] p-3">
                <p className="text-[11px] text-[#64748B]">Cascadeless (ACA)</p>
                <p
                  className={`mt-1 text-xs font-semibold ${
                    result.isCascadeless ? 'text-[#047857]' : 'text-[#B45309]'
                  }`}
                >
                  {result.isCascadeless ? 'YES' : 'NO (Dirty Read)'}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3 text-xs">
              {result.isConflictSerializable ? (
                <p className="text-[#0F172A]">
                  Equivalent Serial Order:{' '}
                  <strong className="font-mono text-[#1D4ED8]">
                    {result.serialOrder.join(' → ')}
                  </strong>
                </p>
              ) : (
                <p className="text-[#B91C1C]">
                  Cycle Detected:{' '}
                  <strong className="font-mono">{result.cycle.join(' → ')}</strong>
                </p>
              )}
              {result.edges.length > 0 && (
                <ul className="mt-2 space-y-1 text-[#4A5568]">
                  {result.edges.map((e) => (
                    <li key={`${e.from}-${e.to}`} className="font-mono text-[11px]">
                      {e.from} → {e.to}: {e.reasons.slice(0, 3).join(', ')}
                      {e.reasons.length > 3 ? ` (+${e.reasons.length - 3} more)` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {result.dirtyReads.length > 0 && (
              <div className="rounded-lg bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                {result.dirtyReads.map((d, i) => (
                  <p key={`${d.writer}-${d.reader}-${i}`}>
                    Dirty read on {d.item} ({d.writer} → {d.reader}): {d.note}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Deterministic sample dataset for the interactive RA/SQL equivalence sandbox
const SAMPLE_STUDENTS = [
  { sid: 'S01', name: 'Asha', dept: 'D01' },
  { sid: 'S02', name: 'Dev', dept: 'D01' },
  { sid: 'S03', name: 'Meera', dept: 'D02' },
  { sid: 'S04', name: 'Kabir', dept: 'D02' },
];
const SAMPLE_COURSES = [
  { cid: 'C11', dept: 'D01' },
  { cid: 'C12', dept: 'D01' },
  { cid: 'C21', dept: 'D02' },
];
const SAMPLE_REGISTER = [
  { sid: 'S01', cid: 'C11' },
  { sid: 'S01', cid: 'C12' },
  { sid: 'S02', cid: 'C11' },
  { sid: 'S03', cid: 'C11' },
  { sid: 'S03', cid: 'C12' },
  { sid: 'S03', cid: 'C21' },
];

type QueryDemoId = 'division' | 'loj-trap' | 'inner-fk' | 'missing-join';

const DEMO_QUERIES: {
  id: QueryDemoId;
  label: string;
  ra: string;
  sql: string;
  columns: string[];
  rows: string[][];
  explanation: string;
}[] = [
  {
    id: 'division',
    label: 'Relational Division (All D01 Courses)',
    ra: 'Π_sid(Register) ÷ Π_cid(σ_{dept="D01"}(Course))',
    sql: 'SELECT S.sid, S.name FROM Student S WHERE NOT EXISTS ((SELECT C.cid FROM Course C WHERE C.dept="D01") EXCEPT (SELECT R.cid FROM Register R WHERE R.sid=S.sid))',
    columns: ['sid', 'name'],
    rows: [
      ['S01', 'Asha'],
      ['S03', 'Meera'],
    ],
    explanation:
      'Notice S03 is in dept D02 yet still appears because the outer query scans ALL students and verifies {C11, C12} ⊆ courses(S).',
  },
  {
    id: 'loj-trap',
    label: 'LOJ Pushdown Trap (R ⟕ σ_{dept="D02"}(C))',
    ra: 'Student ⟕ σ_{dept="D02"}(Course)  [on Student.dept = Course.dept]',
    sql: 'SELECT S.sid, S.dept, C.cid FROM Student S LEFT OUTER JOIN Course C ON S.dept = C.dept AND C.dept = "D02"',
    columns: ['sid', 'dept', 'cid'],
    rows: [
      ['S01', 'D01', 'NULL'],
      ['S02', 'D01', 'NULL'],
      ['S03', 'D02', 'C21'],
      ['S04', 'D02', 'C21'],
    ],
    explanation:
      'Because filtering Course happened BEFORE the Left Outer Join, D01 students survive padded with NULL instead of being removed!',
  },
  {
    id: 'inner-fk',
    label: 'Filtered After LOJ (σ_{dept="D02"}(R ⟕ C))',
    ra: 'σ_{C.dept="D02"}(Student ⟕ Course)',
    sql: 'SELECT S.sid, S.dept, C.cid FROM Student S LEFT OUTER JOIN Course C ON S.dept = C.dept WHERE C.dept = "D02"',
    columns: ['sid', 'dept', 'cid'],
    rows: [
      ['S03', 'D02', 'C21'],
      ['S04', 'D02', 'C21'],
    ],
    explanation:
      'Applying the filter AFTER the outer join removes the NULL-padded D01 rows — returning only 2 rows (unlike the 4 rows in the LOJ pushdown trap).',
  },
  {
    id: 'missing-join',
    label: 'Implicit Cross Join + GROUP BY',
    ra: 'γ_{S.sid, count(*)}(Student × σ_{dept="D01"}(Course))',
    sql: 'SELECT S.sid, COUNT(*) AS pairs FROM Student S, Course C WHERE C.dept = "D01" GROUP BY S.sid',
    columns: ['sid', 'pairs'],
    rows: [
      ['S01', '2'],
      ['S02', '2'],
      ['S03', '2'],
      ['S04', '2'],
    ],
    explanation:
      'Without S.dept = C.dept in WHERE, SQL forms a Cartesian product (4 × 2 = 8 pairs) and groups all 4 students with count 2 each.',
  },
];

export function RaSqlLab() {
  const [selectedDemo, setSelectedDemo] = useState<QueryDemoId>('division');
  const demo = DEMO_QUERIES.find((d) => d.id === selectedDemo) ?? DEMO_QUERIES[0];

  return (
    <div className="rounded-xl border border-[#E2E6EC] bg-white p-5">
      <div className="border-b border-[#E2E6EC] pb-3">
        <h4 className="text-sm font-semibold text-[#0F172A]">
          RA ↔ SQL Equivalence Trace Workbench
        </h4>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Compare how subtle operator placement changes result tuples on the exact same sample instance.
        </p>
      </div>

      {/* Base tables */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-2.5 text-[11px]">
          <p className="mb-1.5 font-semibold text-[#0F172A]">Student (4 rows)</p>
          <div className="space-y-0.5 font-mono text-[#4A5568]">
            {SAMPLE_STUDENTS.map((s) => (
              <p key={s.sid}>{s.sid}, {s.name}, {s.dept}</p>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-2.5 text-[11px]">
          <p className="mb-1.5 font-semibold text-[#0F172A]">Course (3 rows)</p>
          <div className="space-y-0.5 font-mono text-[#4A5568]">
            {SAMPLE_COURSES.map((c) => (
              <p key={c.cid}>{c.cid}, {c.dept}</p>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-2.5 text-[11px]">
          <p className="mb-1.5 font-semibold text-[#0F172A]">Register (6 rows)</p>
          <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono text-[#4A5568]">
            {SAMPLE_REGISTER.map((r) => (
              <p key={`${r.sid}-${r.cid}`}>{r.sid} → {r.cid}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Segmented Query Switcher */}
      <div className="mt-4 flex flex-wrap gap-2">
        {DEMO_QUERIES.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => setSelectedDemo(q.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              q.id === selectedDemo
                ? 'bg-[#1D4ED8] text-white'
                : 'border border-[#E2E6EC] bg-white text-[#4A5568] hover:text-[#0F172A]'
            }`}
          >
            {q.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-7">
          <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3">
            <p className="text-[11px] font-medium text-[#64748B]">Relational Algebra</p>
            <p className="mt-1 font-mono text-xs text-[#0F172A]">{demo.ra}</p>
          </div>
          <div className="rounded-lg border border-[#E2E6EC] bg-[#F8FAFC] p-3">
            <p className="text-[11px] font-medium text-[#64748B]">Equivalent SQL</p>
            <p className="mt-1 font-mono text-xs leading-relaxed text-[#0F172A]">{demo.sql}</p>
          </div>
          <p className="text-xs leading-relaxed text-[#4A5568]">{demo.explanation}</p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E2E6EC] lg:col-span-5">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-[#F8FAFC] text-[#64748B]">
              <tr>
                {demo.columns.map((col) => (
                  <th key={col} className="px-3 py-2 font-mono font-medium">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {demo.rows.map((row, idx) => (
                <tr key={idx}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`px-3 py-2 font-mono ${
                        cell === 'NULL' ? 'text-[#B45309]' : 'text-[#0F172A]'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-[#E2E6EC] bg-[#F8FAFC] px-3 py-1.5 text-[11px] text-[#64748B]">
            Returned rows: {demo.rows.length}
          </div>
        </div>
      </div>
    </div>
  );
}
