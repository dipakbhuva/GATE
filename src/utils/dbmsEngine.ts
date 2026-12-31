export interface FunctionalDependency {
  lhs: string[];
  rhs: string[];
  raw: string;
}

export interface FdAnalysisResult {
  attributes: string[];
  fds: FunctionalDependency[];
  candidateKeys: string[][];
  primeAttributes: string[];
  nonPrimeAttributes: string[];
  superkeyCount: number;
  normalForm: '1NF' | '2NF' | '3NF' | 'BCNF';
  violations: {
    level: '2NF' | '3NF' | 'BCNF';
    fd: string;
    reason: string;
  }[];
  error?: string;
}

const normalizeAttr = (token: string): string => token.trim().toUpperCase();

const isSubset = (sub: Set<string> | string[], sup: Set<string>): boolean => {
  for (const item of sub) {
    if (!sup.has(item)) return false;
  }
  return true;
};

const setsEqual = (a: string[], b: string[]): boolean => {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((x) => setB.has(x));
};

export function parseAttributes(input: string): string[] {
  const tokens = input
    .split(/[\s,;]+/)
    .map(normalizeAttr)
    .filter(Boolean);
  return Array.from(new Set(tokens)).sort();
}

export function parseFds(input: string, validAttrs?: string[]): FunctionalDependency[] {
  const attrSet = validAttrs ? new Set(validAttrs) : null;
  const entries = input
    .split(/[\n;]+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const fds: FunctionalDependency[] = [];

  for (const raw of entries) {
    const parts = raw.split(/->|→/);
    if (parts.length !== 2) continue;

    const lhsPart = parts[0].trim();
    const rhsPart = parts[1].trim();
    if (!lhsPart || !rhsPart) continue;

    const tokenizeSide = (side: string): string[] => {
      if (side.includes(',')) {
        return Array.from(new Set(side.split(',').map(normalizeAttr).filter(Boolean))).sort();
      }
      if (side.includes(' ')) {
        return Array.from(new Set(side.split(/\s+/).map(normalizeAttr).filter(Boolean))).sort();
      }
      // Support compact notation like PQ->X when attributes are single letters
      const allSingle = validAttrs ? validAttrs.every((a) => a.length === 1) : true;
      if (allSingle) {
        return Array.from(new Set(side.split('').map(normalizeAttr).filter(Boolean))).sort();
      }
      return [normalizeAttr(side)];
    };

    const lhs = tokenizeSide(lhsPart);
    const rhs = tokenizeSide(rhsPart);
    if (lhs.length === 0 || rhs.length === 0) continue;

    if (attrSet) {
      const invalid = [...lhs, ...rhs].find((a) => !attrSet.has(a));
      if (invalid) {
        throw new Error(`Attribute "${invalid}" in "${raw}" is not in the relation schema.`);
      }
    }

    fds.push({ lhs, rhs, raw: `${lhs.join('')} → ${rhs.join('')}` });
  }

  return fds;
}

export function computeAttributeClosure(
  seed: string[],
  fds: FunctionalDependency[]
): string[] {
  const closure = new Set(seed.map(normalizeAttr));
  let changed = true;

  while (changed) {
    changed = false;
    for (const fd of fds) {
      if (isSubset(fd.lhs, closure)) {
        for (const attr of fd.rhs) {
          if (!closure.has(attr)) {
            closure.add(attr);
            changed = true;
          }
        }
      }
    }
  }

  return Array.from(closure).sort();
}

export function analyzeSchema(attrInput: string, fdInput: string): FdAnalysisResult {
  const attributes = parseAttributes(attrInput);
  if (attributes.length === 0) {
    return {
      attributes: [],
      fds: [],
      candidateKeys: [],
      primeAttributes: [],
      nonPrimeAttributes: [],
      superkeyCount: 0,
      normalForm: 'BCNF',
      violations: [],
      error: 'Enter at least one attribute (e.g., A, B, C, D).',
    };
  }
  if (attributes.length > 10) {
    return {
      attributes,
      fds: [],
      candidateKeys: [],
      primeAttributes: [],
      nonPrimeAttributes: [],
      superkeyCount: 0,
      normalForm: 'BCNF',
      violations: [],
      error: 'Please keep schema size to at most 10 attributes for instant subset search.',
    };
  }

  let fds: FunctionalDependency[];
  try {
    fds = parseFds(fdInput, attributes);
  } catch (err) {
    return {
      attributes,
      fds: [],
      candidateKeys: [],
      primeAttributes: [],
      nonPrimeAttributes: [],
      superkeyCount: 0,
      normalForm: 'BCNF',
      violations: [],
      error: err instanceof Error ? err.message : 'Unable to parse functional dependencies.',
    };
  }

  // Classify attributes to prune candidate key search
  const onRhs = new Set<string>();
  const onLhs = new Set<string>();
  for (const fd of fds) {
    for (const a of fd.rhs) {
      if (!fd.lhs.includes(a)) onRhs.add(a);
    }
    for (const a of fd.lhs) onLhs.add(a);
  }

  // Essential attributes never appear non-trivially on RHS -> must be in every CK
  const essential = attributes.filter((a) => !onRhs.has(a));
  // Candidate optional attributes appear on LHS (and also RHS)
  const optional = attributes.filter((a) => onRhs.has(a) && onLhs.has(a));

  const candidateKeys: string[][] = [];
  const totalMasks = 1 << optional.length;

  // Test subsets of optional attrs ordered by size
  const subsetsBySize: string[][] = [];
  for (let mask = 0; mask < totalMasks; mask++) {
    const combo = [...essential];
    for (let bit = 0; bit < optional.length; bit++) {
      if ((mask & (1 << bit)) !== 0) {
        combo.push(optional[bit]);
      }
    }
    subsetsBySize.push(combo.sort());
  }
  subsetsBySize.sort((a, b) => a.length - b.length || a.join('').localeCompare(b.join('')));

  for (const candidate of subsetsBySize) {
    const candSet = new Set(candidate);
    // Skip if already contains an existing CK
    const hasMinimal = candidateKeys.some((ck) => isSubset(ck, candSet));
    if (hasMinimal) continue;

    const closure = computeAttributeClosure(candidate, fds);
    if (setsEqual(closure, attributes)) {
      candidateKeys.push(candidate);
    }
  }

  // Count exact superkeys via bitmask
  let superkeyCount = 0;
  const fullMask = 1 << attributes.length;
  const ckMasks = candidateKeys.map((ck) => {
    let m = 0;
    for (const a of ck) {
      m |= 1 << attributes.indexOf(a);
    }
    return m;
  });
  for (let mask = 1; mask < fullMask; mask++) {
    if (ckMasks.some((ckm) => (mask & ckm) === ckm)) {
      superkeyCount++;
    }
  }

  const primeSet = new Set<string>();
  for (const ck of candidateKeys) {
    for (const a of ck) primeSet.add(a);
  }
  const primeAttributes = Array.from(primeSet).sort();
  const nonPrimeAttributes = attributes.filter((a) => !primeSet.has(a));

  // Normalize to atomic RHS FDs for violation checks
  const violations: FdAnalysisResult['violations'] = [];
  let violates2NF = false;
  let violates3NF = false;
  let violatesBCNF = false;

  for (const fd of fds) {
    const lhsSet = new Set(fd.lhs);
    const lhsClosure = computeAttributeClosure(fd.lhs, fds);
    const isSuperkey = setsEqual(lhsClosure, attributes);

    for (const target of fd.rhs) {
      if (lhsSet.has(target)) continue; // trivial
      const fdLabel = `${fd.lhs.join('')} → ${target}`;
      const targetIsPrime = primeSet.has(target);

      if (!isSuperkey) {
        violatesBCNF = true;
        violations.push({
          level: 'BCNF',
          fd: fdLabel,
          reason: `${fd.lhs.join('')} is not a superkey.`,
        });
      }

      if (!isSuperkey && !targetIsPrime) {
        violates3NF = true;
        violations.push({
          level: '3NF',
          fd: fdLabel,
          reason: `${fd.lhs.join('')} is not a superkey and ${target} is a non-prime attribute.`,
        });

        const isProperSubsetOfCk = candidateKeys.some(
          (ck) => ck.length > fd.lhs.length && isSubset(fd.lhs, new Set(ck))
        );
        if (isProperSubsetOfCk) {
          violates2NF = true;
          violations.push({
            level: '2NF',
            fd: fdLabel,
            reason: `Partial dependency: ${fd.lhs.join('')} is a proper subset of a candidate key determining non-prime attribute ${target}.`,
          });
        }
      }
    }
  }

  const normalForm: FdAnalysisResult['normalForm'] = violates2NF
    ? '1NF'
    : violates3NF
      ? '2NF'
      : violatesBCNF
        ? '3NF'
        : 'BCNF';

  return {
    attributes,
    fds,
    candidateKeys,
    primeAttributes,
    nonPrimeAttributes,
    superkeyCount,
    normalForm,
    violations,
  };
}

export interface BPlusTreeInput {
  blockSizeBytes: number;
  keySizeBytes: number;
  blockPtrBytes: number;
  recordPtrBytes: number;
  numRecords: number;
  recordsPerBlock: number;
}

export interface BPlusTreeResult {
  internalOrderP: number;
  internalMaxKeys: number;
  leafMaxEntries: number;
  dataBlocks: number;
  leafNodesMin: number;
  levels: { level: number; role: string; minNodes: number; capacityEntries: number }[];
  treeHeightNodes: number;
  minDiskAccessesWithData: number;
  primaryIndexBlocks: number;
  primaryBinarySearchAccesses: number;
  error?: string;
}

export function calculateBPlusTree(input: BPlusTreeInput): BPlusTreeResult {
  const {
    blockSizeBytes,
    keySizeBytes,
    blockPtrBytes,
    recordPtrBytes,
    numRecords,
    recordsPerBlock,
  } = input;

  if (blockSizeBytes <= 0 || keySizeBytes <= 0 || blockPtrBytes <= 0 || recordPtrBytes <= 0) {
    return {
      internalOrderP: 0,
      internalMaxKeys: 0,
      leafMaxEntries: 0,
      dataBlocks: 0,
      leafNodesMin: 0,
      levels: [],
      treeHeightNodes: 0,
      minDiskAccessesWithData: 0,
      primaryIndexBlocks: 0,
      primaryBinarySearchAccesses: 0,
      error: 'Block, key, and pointer sizes must be positive integers.',
    };
  }

  // Internal node: p * blockPtr + (p - 1) * key <= blockSize
  const internalOrderP = Math.floor((blockSizeBytes + keySizeBytes) / (blockPtrBytes + keySizeBytes));
  // Leaf node: k * (key + recordPtr) + blockPtr <= blockSize
  const leafMaxEntries = Math.floor((blockSizeBytes - blockPtrBytes) / (keySizeBytes + recordPtrBytes));

  if (internalOrderP < 2 || leafMaxEntries < 1) {
    return {
      internalOrderP,
      internalMaxKeys: Math.max(0, internalOrderP - 1),
      leafMaxEntries,
      dataBlocks: 0,
      leafNodesMin: 0,
      levels: [],
      treeHeightNodes: 0,
      minDiskAccessesWithData: 0,
      primaryIndexBlocks: 0,
      primaryBinarySearchAccesses: 0,
      error: 'Block size is too small to fit a valid B+ tree node with the given key and pointer sizes.',
    };
  }

  const rpb = Math.max(1, recordsPerBlock);
  const dataBlocks = Math.ceil(numRecords / rpb);
  const leafNodesMin = Math.ceil(numRecords / leafMaxEntries);

  // Build bottom-up minimum height tree levels
  const bottomUp: { role: string; minNodes: number; capacityEntries: number }[] = [
    {
      role: 'Leaf level',
      minNodes: leafNodesMin,
      capacityEntries: leafNodesMin * leafMaxEntries,
    },
  ];

  let current = leafNodesMin;
  while (current > 1) {
    const parents = Math.ceil(current / internalOrderP);
    bottomUp.push({
      role: parents === 1 ? 'Root node' : 'Internal level',
      minNodes: parents,
      capacityEntries: parents * internalOrderP,
    });
    current = parents;
  }

  bottomUp.reverse();
  const levels = bottomUp.map((lvl, idx) => ({
    level: idx + 1,
    role: idx === 0 && bottomUp.length === 1 ? 'Root (also Leaf)' : lvl.role,
    minNodes: lvl.minNodes,
    capacityEntries: lvl.capacityEntries,
  }));

  // Primary sparse index (1 anchor entry per data block)
  const primaryBfr = Math.max(1, Math.floor(blockSizeBytes / (keySizeBytes + blockPtrBytes)));
  const primaryIndexBlocks = Math.ceil(dataBlocks / primaryBfr);
  const primaryBinarySearchAccesses = Math.ceil(Math.log2(Math.max(1, primaryIndexBlocks)));

  return {
    internalOrderP,
    internalMaxKeys: internalOrderP - 1,
    leafMaxEntries,
    dataBlocks,
    leafNodesMin,
    levels,
    treeHeightNodes: levels.length,
    minDiskAccessesWithData: levels.length + 1,
    primaryIndexBlocks,
    primaryBinarySearchAccesses,
  };
}

export interface ScheduleOp {
  index: number;
  type: 'R' | 'W' | 'C' | 'A';
  tx: string;
  item?: string;
  raw: string;
}

export interface ConflictEdge {
  from: string;
  to: string;
  reasons: string[];
}

export interface ScheduleAnalysisResult {
  ops: ScheduleOp[];
  transactions: string[];
  edges: ConflictEdge[];
  isConflictSerializable: boolean;
  serialOrder: string[];
  cycle: string[];
  dirtyReads: { writer: string; reader: string; item: string; note: string }[];
  isRecoverable: boolean;
  isCascadeless: boolean;
  error?: string;
}

export function parseSchedule(input: string): ScheduleOp[] {
  const ops: ScheduleOp[] = [];
  const regex = /\b(R|W|C|A|COMMIT|ABORT)\s*(\d+)?\s*(?:\(\s*([A-Za-z0-9_]+)\s*\))?/gi;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(input)) !== null) {
    const rawOp = match[1].toUpperCase();
    const num = match[2];
    const arg = match[3];

    if (rawOp === 'COMMIT' || rawOp === 'C') {
      const txId = num ? `T${num}` : arg ? arg.toUpperCase() : '';
      if (txId) {
        ops.push({ index: idx++, type: 'C', tx: txId.startsWith('T') ? txId : `T${txId}`, raw: `C(${txId})` });
      }
      continue;
    }
    if (rawOp === 'ABORT' || rawOp === 'A') {
      const txId = num ? `T${num}` : arg ? arg.toUpperCase() : '';
      if (txId) {
        ops.push({ index: idx++, type: 'A', tx: txId.startsWith('T') ? txId : `T${txId}`, raw: `A(${txId})` });
      }
      continue;
    }

    if ((rawOp === 'R' || rawOp === 'W') && num && arg) {
      const tx = `T${num}`;
      const item = arg.toUpperCase();
      ops.push({ index: idx++, type: rawOp, tx, item, raw: `${rawOp}${num}(${item})` });
    }
  }

  return ops;
}

export function analyzeSchedule(input: string): ScheduleAnalysisResult {
  const ops = parseSchedule(input);
  if (ops.length === 0) {
    return {
      ops: [],
      transactions: [],
      edges: [],
      isConflictSerializable: true,
      serialOrder: [],
      cycle: [],
      dirtyReads: [],
      isRecoverable: true,
      isCascadeless: true,
      error: 'Enter operations like: R1(X) W1(X) R2(X) W2(Y) R1(Y) C1 C2',
    };
  }

  const txSet = new Set(ops.map((o) => o.tx));
  const transactions = Array.from(txSet).sort((a, b) => {
    const na = parseInt(a.slice(1), 10);
    const nb = parseInt(b.slice(1), 10);
    return Number.isNaN(na) || Number.isNaN(nb) ? a.localeCompare(b) : na - nb;
  });

  // Conflict edges
  const edgeMap = new Map<string, string[]>();
  const rwOps = ops.filter((o) => o.type === 'R' || o.type === 'W');
  for (let i = 0; i < rwOps.length; i++) {
    for (let j = i + 1; j < rwOps.length; j++) {
      const a = rwOps[i];
      const b = rwOps[j];
      if (a.tx === b.tx) continue;
      if (a.item !== b.item) continue;
      if (a.type === 'R' && b.type === 'R') continue;

      const key = `${a.tx}->${b.tx}`;
      const reason = `${a.raw} → ${b.raw}`;
      const list = edgeMap.get(key) ?? [];
      list.push(reason);
      edgeMap.set(key, list);
    }
  }

  const edges: ConflictEdge[] = [];
  const adj = new Map<string, string[]>();
  const inDegree = new Map<string, number>();
  for (const t of transactions) {
    adj.set(t, []);
    inDegree.set(t, 0);
  }

  for (const [key, reasons] of edgeMap.entries()) {
    const [from, to] = key.split('->');
    edges.push({ from, to, reasons });
    adj.get(from)?.push(to);
    inDegree.set(to, (inDegree.get(to) ?? 0) + 1);
  }

  // Kahn's algorithm for topological sort
  const queue = transactions.filter((t) => (inDegree.get(t) ?? 0) === 0);
  const serialOrder: string[] = [];
  const tempIn = new Map(inDegree);

  while (queue.length > 0) {
    const node = queue.shift()!;
    serialOrder.push(node);
    for (const next of adj.get(node) ?? []) {
      const updated = (tempIn.get(next) ?? 0) - 1;
      tempIn.set(next, updated);
      if (updated === 0) queue.push(next);
    }
  }

  const isConflictSerializable = serialOrder.length === transactions.length;
  const cycle: string[] = [];

  if (!isConflictSerializable) {
    // DFS to extract a readable cycle
    const state = new Map<string, number>(); // 0 unvisited, 1 visiting, 2 done
    const stack: string[] = [];
    const findCycle = (u: string): boolean => {
      state.set(u, 1);
      stack.push(u);
      for (const v of adj.get(u) ?? []) {
        if (state.get(v) === 1) {
          const start = stack.indexOf(v);
          cycle.push(...stack.slice(start), v);
          return true;
        }
        if (!state.get(v) && findCycle(v)) return true;
      }
      stack.pop();
      state.set(u, 2);
      return false;
    };
    for (const t of transactions) {
      if (!state.get(t) && findCycle(t)) break;
    }
  }

  // Dirty reads / recoverability / cascadelessness
  const lastWriter = new Map<string, { tx: string; index: number }>();
  const commitIndex = new Map<string, number>();
  for (const op of ops) {
    if (op.type === 'C') commitIndex.set(op.tx, op.index);
  }

  const dirtyReads: ScheduleAnalysisResult['dirtyReads'] = [];
  let isRecoverable = true;
  let isCascadeless = true;

  for (const op of ops) {
    if (op.type === 'W' && op.item) {
      lastWriter.set(op.item, { tx: op.tx, index: op.index });
    } else if (op.type === 'R' && op.item) {
      const writer = lastWriter.get(op.item);
      if (writer && writer.tx !== op.tx) {
        const wCommit = commitIndex.get(writer.tx);
        const rCommit = commitIndex.get(op.tx);

        // Writer uncommitted at the time of read -> non-cascadeless
        if (wCommit === undefined || wCommit > op.index) {
          isCascadeless = false;
          const nonRec = rCommit !== undefined && (wCommit === undefined || rCommit < wCommit);
          if (nonRec) isRecoverable = false;
          dirtyReads.push({
            writer: writer.tx,
            reader: op.tx,
            item: op.item,
            note: nonRec
              ? `${op.tx} commits before ${writer.tx} commits (unrecoverable).`
              : `${op.tx} reads ${op.item} before ${writer.tx} commits (non-cascadeless).`,
          });
        }
      }
    }
  }

  return {
    ops,
    transactions,
    edges,
    isConflictSerializable,
    serialOrder: isConflictSerializable ? serialOrder : [],
    cycle,
    dirtyReads,
    isRecoverable,
    isCascadeless,
  };
}
