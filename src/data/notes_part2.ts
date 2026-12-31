import { TopicMasterNote } from '../types/dbms';

export const NOTES_PART2: TopicMasterNote[] = [
  {
    topicId: 'fds-normalization',
    order: 6,
    title: 'Functional Dependencies & Normalization',
    shortTitle: 'FDs & Normalization',
    officialSyllabusItem: 'Normal forms (GATE 2027 CS Sec 8)',
    subtopics: [
      'Functional dependencies, Armstrong’s axioms & derived rules',
      'Attribute closure (X+), candidate keys, superkeys & prime attributes',
      'Canonical/minimal cover & equivalence of FD sets',
      '1NF, 2NF, 3NF, BCNF definitions & comparisons',
      'Lossless join (chase/binary test) & dependency preservation',
    ],
    priority: 'VERY HIGH PRIORITY',
    conceptualDifficulty: 'High',
    recommendedPatterns: [
      'Always partition attributes into LHS-only (essential in every CK), RHS-only (never in any CK), and Both.',
      'Use inclusion-exclusion when counting superkeys from multiple overlapping candidate keys.',
    ],
    frequentlyTested: [
      'Finding all candidate keys & exact superkey count',
      'Distinguishing 3NF from BCNF (all-prime rule)',
      'Armstrong’s axioms & rejecting LHS decomposition',
      'Testing decompositions for lossless join & dependency preservation',
    ],
    conceptIntro: {
      what: 'Functional dependencies (X → Y) express semantic constraints stating that X uniquely determines Y. Normalization systematically splits tables to eliminate update, insertion, and deletion anomalies caused by redundant FDs.',
      why: 'Storing repeated facts (like department city on every employee row) causes inconsistent updates and forces you to invent dummy records to remember empty departments.',
      problemSolved: 'Guarantees each atomic fact lives in one place while keeping joins mathematically lossless.',
      importance: 'Historically the single heaviest theory area in GATE CS DBMS across 2018–2026 (including 2026 CS-1 & CS-2).',
      realWorldUse: 'OLTP schema design for banking, e-commerce, ERP, and SaaS platforms.',
    },
    fundamentals: {
      summary: 'A schema’s highest normal form depends on EVERY candidate key — never just one underlined primary key.',
      definitions: [
        { term: 'Prime Attribute', meaning: 'Any attribute belonging to at least one candidate key.' },
        { term: 'Partial Dependency (breaks 2NF)', meaning: 'A proper subset of a candidate key determining a non-prime attribute.' },
        { term: 'Transitive / 3NF Violation', meaning: 'Non-trivial X → A where X is NOT a superkey AND A is non-prime.' },
        { term: 'BCNF Violation', meaning: 'Non-trivial X → A where X is NOT a superkey (even if A is prime!).' },
      ],
      comparisonTable: {
        caption: 'Normal Form Comparison Matrix',
        headers: ['NF', 'Formal Condition (for every non-trivial X → A)', 'Lossless Decomp?', 'Dep. Preserving?'],
        rows: [
          ['1NF', 'All attribute values are atomic (no set/composite attrs)', 'Always', 'Always'],
          ['2NF', 'No partial FD from proper subset of CK to non-prime A', 'Always', 'Always'],
          ['3NF', 'X is a superkey  OR  A is prime', 'Always (Bernstein)', 'Always (Bernstein)'],
          ['BCNF', 'X is a superkey', 'Always', 'NOT always'],
        ],
      },
    },
    mathFoundation: {
      overview: 'Armstrong’s three axioms (Reflexivity, Augmentation, Transitivity) are sound and complete for deriving all implied FDs F+.',
      rules: [
        {
          name: 'Attribute Closure Algorithm (X+)',
          formal: 'Start C = X; repeat if (L → R ∈ F and L ⊆ C) add R to C until fixed point.',
          whyItWorks: 'Soundness & completeness guarantee X → Y ∈ F+ iff Y ⊆ X+.',
        },
        {
          name: 'Binary Lossless Join Criterion',
          formal: '(R1 ∩ R2)+ contains R1  OR  (R1 ∩ R2)+ contains R2',
          whyItWorks: 'If the shared attributes uniquely determine all remaining attributes in at least one side, natural join cannot manufacture spurious tuples.',
        },
        {
          name: 'Union Derivation (No Reflexivity Needed)',
          formal: 'X→Y ⇒ X→XY (Aug); X→Z ⇒ XY→YZ (Aug); ⇒ X→YZ (Trans).',
          whyItWorks: 'Augmenting X→Y with X directly produces X→XY without invoking Reflexivity.',
        },
      ],
      formulas: [
        { label: 'Superkeys (single CK of size k)', expression: '2^(n − k)', note: 'For overlapping CKs, apply inclusion-exclusion.' },
        { label: 'Useful disjoint FDs (X,Y≠∅, X∩Y=∅)', expression: '3^n − 2^(n+1) + 1', note: 'Tested in GATE 2024 CS-2 Q.56.' },
      ],
    },
    workedExamples: [
      {
        title: 'Identifying All Candidate Keys & Exact NF',
        difficulty: 'Moderate',
        question: 'For R(roll, course, email) with {roll,course}→email and email→roll, find all CKs and highest normal form.',
        conceptInvolved: 'Multiple candidate keys & 3NF vs BCNF.',
        steps: [
          'course never appears on RHS → essential in every CK.',
          '(course)+ = {course} (not full R). Try pairs with course: {roll, course}+ = R; {email, course}+ = R.',
          'CKs = {roll, course} and {email, course}. Every attribute is prime ⇒ automatically 3NF!',
          'Test email → roll: email is not a superkey ⇒ NOT BCNF.',
          'Highest normal form = 3NF.',
        ],
        commonMistake: 'Checking only {roll, course} and marking email non-prime (wrongly concluding 2NF).',
        verification: 'Run this exact schema inside the interactive FD Analyzer lab below!',
      },
      {
        title: '4-Table Lossless Join Check',
        difficulty: 'Hard',
        question: 'R(P,Q,S,T,X,Y,Z,W) with F={PQ→X, P→YX, Q→Y, Y→ZW}. Test D=[(P,Q,S,T),(P,T,X),(Q,Y),(Y,Z,W)].',
        conceptInvolved: 'Sequential pairwise join / chase test.',
        steps: [
          'Join (Q,Y) and (Y,Z,W) on Y: Y→ZW holds ⇒ lossless result (Q,Y,Z,W).',
          'Join (P,Q,S,T) and (Q,Y,Z,W) on Q: Q+= {Q,Y,Z,W} ⇒ lossless result (P,Q,S,T,Y,Z,W).',
          'Join that with (P,T,X) on PT: P→X holds ⇒ lossless full R.',
        ],
        commonMistake: 'Splitting T away from PQST — since T appears in zero FDs, separating T makes the join lossy.',
        verification: 'Confirm every merge intersection is a superkey of at least one merged fragment.',
      },
    ],
    gatePerspective: {
      patterns: [
        'Fast superkey counts using inclusion-exclusion.',
        '2-attribute relation theorem (always BCNF).',
        'Invalid inference traps (LHS decomposition XY→Z ⇒ X→Z is FALSE!).',
        'Guaranteed existence of lossless DP 3NF decomposition (and hence 2NF, 1NF).',
      ],
      traps: [
        'Calling a relation "BCNF" just because all attributes are prime.',
        'Testing only direct FDs inside fragments for dependency preservation instead of projected closures.',
      ],
      combinedTopics: ['FDs → Candidate Keys → Normal Forms → Lossless Join SQL Queries'],
    },
    problemSolvingTechniques: {
      shortcuts: [
        {
          name: 'L/R/B Attribute Classification',
          method: 'Essential = attributes never on non-trivial RHS. Never-in-CK = attributes only on RHS (unless unused). Test essential closure first!',
          whenItFails: 'If essential attributes alone do not close R, systematically extend with "Both" attributes only.',
        },
        {
          name: 'Always-BCNF Fast Check',
          method: 'Any relation with ≤2 attributes, or with no non-trivial FDs, is immediately BCNF.',
          whenItFails: 'At 3+ attributes, you must explicitly check every FD’s LHS closure.',
        },
      ],
    },
    conceptSummary: {
      keyDefinitions: [
        'CK = minimal superkey; Prime = belongs to ANY CK.',
        'BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF.',
      ],
      mustRememberRules: [
        'No LHS decomposition rule exists in Armstrong’s axioms.',
        '3NF always has a lossless, DP decomposition; BCNF always has a lossless decomposition only.',
        'Union rule requires only Augmentation + Transitivity.',
      ],
      quickRevisionNotes: [
        'Superkey count with 2 CKs K1, K2: |SK(K1)| + |SK(K2)| − |SK(K1 ∪ K2)|.',
        'Attribute missing from all FDs must stay in every CK and inside a lossless fragment.',
      ],
    },
    interactiveLab: 'fd-analyzer',
  },
  {
    topicId: 'file-org-indexing',
    order: 7,
    title: 'File Organization & Indexing (B / B+ Trees)',
    shortTitle: 'File Org & B+ Trees',
    officialSyllabusItem: 'File organization, indexing (e.g., B and B+ trees) (GATE 2027 CS Sec 8)',
    subtopics: [
      'Heap vs sorted files; spanned vs unspanned records',
      'Primary (sparse), clustering & secondary (dense) single-level indexes',
      'B-tree vs B+ tree node layout, order & capacity formulas',
      'B+ tree insertion splits (copy-up vs push-up), deletion & height bounds',
    ],
    priority: 'HIGH PRIORITY',
    conceptualDifficulty: 'Moderate',
    recommendedPatterns: [
      'Compute floor for blocking factor (entries per block) and ceiling for block count.',
      'Re-read whether disk access questions ask to "identify the data block" or "retrieve the record".',
    ],
    frequentlyTested: [
      'B+ tree internal order p, leaf capacity k & cold-cache disk accesses',
      'Copy-up (leaf split) vs push-up (internal split) during insertion',
      'Dense secondary vs sparse primary index block calculations',
      'Root node as sole exception to ≥50% occupancy rule',
    ],
    conceptIntro: {
      what: 'File organization determines how fixed or variable-length records pack into disk blocks; indexing builds sorted auxiliary structures (single-level or B/B+ trees) to locate records in O(log n) block reads instead of O(n).',
      why: 'Disk seeks dominate database latency. A linear scan of 1M rows takes seconds, whereas a 3-level B+ tree finishes in ~4 page reads.',
      problemSolved: 'Turns expensive full-table scans into fast point lookups and linked-leaf range queries.',
      importance: 'Almost every GATE paper tests exact byte-packing math or B+ tree structural split tracing.',
      realWorldUse: 'PostgreSQL/InnoDB B+ tree primary & secondary indexes, LSM/sorted range storage.',
    },
    fundamentals: {
      summary: 'Sparsity depends on whether the data file is physically clustered on the index search key.',
      definitions: [
        { term: 'Primary Index (Sparse)', meaning: 'File ordered on key field; 1 anchor entry per data block.' },
        { term: 'Secondary Index (Dense)', meaning: 'File NOT ordered on search key; 1 entry per record.' },
        { term: 'B-Tree vs B+ Tree', meaning: 'B-tree stores record pointers inside internal & leaf nodes; B+ tree stores record pointers ONLY in linked leaf nodes, giving higher fanout and fast range scans.' },
      ],
      comparisonTable: {
        caption: 'File Organization & Index Trade-offs',
        headers: ['Structure', 'Full Table Scan', 'Point Lookup', 'Range Scan'],
        rows: [
          ['Heap (unordered)', 'Fast (sequential)', 'O(b) linear', 'O(b) linear'],
          ['Sorted file', 'Fast (sequential)', 'O(log2 b)', 'Fast (sequential)'],
          ['Clustered B+ tree', 'Fast', 'O(log_p N)', 'Very fast (leaf links)'],
          ['Unclustered secondary index', 'Slow (random I/O)', 'O(log_p N) + 1', 'Slow if wide range'],
        ],
      },
    },
    mathFoundation: {
      overview: 'Fit maximum keys + pointers inside block size B bytes without crossing block boundaries.',
      rules: [
        {
          name: 'B+ Tree Internal Node Order (p)',
          formal: 'p · P_b + (p − 1) · K ≤ B  ⇒  p = ⌊(B + K) / (P_b + K)⌋',
          whyItWorks: 'p child block pointers require p − 1 routing keys between them. No record pointers exist in non-leaf nodes.',
        },
        {
          name: 'B+ Tree Leaf Capacity (k)',
          formal: 'k · (K + P_r) + P_b ≤ B  ⇒  k = ⌊(B − P_b) / (K + P_r)⌋',
          whyItWorks: 'Each leaf entry pairs a search key with a record pointer, plus 1 block pointer linking to the next leaf.',
        },
        {
          name: 'Split Promotion Rule',
          formal: 'Leaf split → COPY separator up; Internal split → PUSH middle key up.',
          whyItWorks: 'Leaves must retain every record key; internal keys serve strictly as routing dividers.',
        },
      ],
    },
    workedExamples: [
      {
        title: 'Cold-Cache B+ Tree Height & Accesses',
        difficulty: 'Moderate',
        question: 'B = 4096 B, K = 12 B, P_b = P_r = 8 B, 1,000,000 records (1 record/block). Find min disk accesses to retrieve any record.',
        conceptInvolved: 'B+ tree order & capacity math.',
        steps: [
          'Internal order p = ⌊(4096 + 12) / (8 + 12)⌋ = ⌊4108 / 20⌋ = 205.',
          'Leaf entries k = ⌊(4096 − 8) / (12 + 8)⌋ = ⌊4088 / 20⌋ = 204.',
          'Max records: h=1 → 204; h=2 → 205 × 204 = 41,820; h=3 → 205² × 204 = 8,573,100 ≥ 1,000,000.',
          'Tree height = 3 + 1 data block fetch = 4 disk accesses.',
        ],
        commonMistake: 'Reporting 3 (stopping at the leaf instead of fetching the actual data block).',
        verification: 'Test these parameters live in the B+ Tree Calculator lab below!',
      },
    ],
    gatePerspective: {
      patterns: [
        'Byte-packing math for B+ tree order, minimum height, or sparse primary index blocks.',
        'Tracing leaf + internal cascading split keys step by step.',
        'Minimum occupancy exception (root only).',
      ],
      traps: [
        'Rounding blocking factors up instead of down, or rounding block counts down instead of up.',
        'Forgetting the sibling leaf pointer P_b in leaf capacity equations.',
      ],
      combinedTopics: ['File Organization → Buffer I/O → Query Optimizer Access Paths'],
    },
    problemSolvingTechniques: {
      shortcuts: [
        {
          name: 'Floor/Ceil Mnemonic',
          method: 'Items *inside* a fixed block = FLOOR (partial items cannot fit). *Number of blocks* needed = CEIL (leftover items need one more block).',
          whenItFails: 'Only spanned record layouts let records cross block boundaries.',
        },
      ],
    },
    conceptSummary: {
      keyDefinitions: [
        'Root is the ONLY node exempt from the ≥50% occupancy rule.',
        'Primary/clustered index can be sparse; secondary/unclustered index must be dense.',
      ],
      mustRememberRules: [
        'Non-leaf B+ tree nodes hold NO data/record pointers.',
        'Leaf splits copy up; internal splits push up.',
        'Height grows only when the root splits.',
      ],
      quickRevisionNotes: [
        'Unspanned bfr = ⌊B / R⌋; blocks = ⌈r / bfr⌉.',
        'Check wording: "identify block" vs "retrieve record" (±1 I/O).',
      ],
    },
    interactiveLab: 'btree-calc',
  },
  {
    topicId: 'transactions',
    order: 8,
    title: 'Transactions & Serializability',
    shortTitle: 'Transactions',
    officialSyllabusItem: 'Transactions and concurrency control (GATE 2027 CS Sec 8)',
    subtopics: [
      'ACID properties & diagnosing anomalies (lost update, dirty read)',
      'Conflicting operations (R-W, W-R, W-W) & conflict equivalence',
      'Precedence (serialization) graphs & topological serial orders',
      'View serializability (blind writes) & recoverability / cascadelessness / strictness',
    ],
    priority: 'VERY HIGH PRIORITY',
    conceptualDifficulty: 'Moderate',
    recommendedPatterns: [
      'Always test serializability and recoverability as two completely separate axes.',
      'Spot the "sandwich pattern" (T2 conflicting op between two T1 accesses) to detect cycles instantly.',
    ],
    frequentlyTested: [
      'Conflict serializability & enumerating all equivalent serial orders',
      'ACID violation identification from real-world interleavings',
      'Dirty reads, cascading aborts & unrecoverable commit orders',
      'Conflict equivalence between two non-serializable schedules',
    ],
    conceptIntro: {
      what: 'A transaction is a logical unit of work executed atomically against a database. A schedule interleaves operations of concurrent transactions for throughput while aiming to preserve serializability and recoverability.',
      why: 'Running transactions strictly one-by-one wastes CPU and disk I/O. Running them blindly in parallel causes lost updates, dirty reads, and broken invariants.',
      problemSolved: 'Defines exact mathematical criteria distinguishing safe interleavings from corrupting ones.',
      importance: 'Guaranteed core of GATE CS DBMS — appears almost every year in both MCQ/MSQ and multi-transaction topological sort problems.',
      realWorldUse: 'Banking transfers, seat bookings, payment ledgers, and MVCC/WAL recovery engines.',
    },
    fundamentals: {
      summary: 'Two operations conflict iff they belong to DIFFERENT transactions, touch the SAME data item, and AT LEAST ONE is a WRITE.',
      definitions: [
        { term: 'Conflict Serializable', meaning: 'Precedence graph (directed edge Ti → Tj whenever Ti has an earlier conflicting op than Tj) is acyclic (a DAG).' },
        { term: 'Recoverable', meaning: 'If Tj reads data written by Ti (dirty read), Ti commits strictly before Tj commits.' },
        { term: 'Cascadeless (ACA)', meaning: 'Tj reads ONLY committed writes of Ti (zero dirty reads → zero cascading aborts).' },
        { term: 'Strict', meaning: 'Tj neither reads NOR overwrites uncommitted writes of Ti (easiest rollback).' },
      ],
      comparisonTable: {
        caption: 'Schedule Safety Hierarchy',
        headers: ['Class', 'Prevents Dirty Reads?', 'Prevents Lost Overwrite Rollback Bug?', 'Containment'],
        rows: [
          ['Recoverable', 'No (just orders commits)', 'No', 'Strict ⊂ Cascadeless ⊂ Recoverable'],
          ['Cascadeless (ACA)', 'Yes', 'No', 'Strict ⊂ Cascadeless'],
          ['Strict', 'Yes', 'Yes', 'Strictest standard class'],
        ],
      },
    },
    mathFoundation: {
      overview: 'View serializability generalizes conflict serializability using initial reads, reads-from pairs, and final writes.',
      rules: [
        {
          name: 'Precedence Graph Theorem',
          formal: 'S is conflict serializable  ⇔  G(S) has NO directed cycle.',
          whyItWorks: 'Non-conflicting adjacent operations can be swapped freely without altering reads or final state; a topological sort gives the exact serial schedule.',
        },
        {
          name: 'View vs Conflict Gap',
          formal: 'Conflict Ser. ⊂ View Ser.; gap requires blind writes (W without prior R).',
          whyItWorks: 'Without blind writes, every view-equivalent swap preserves the same conflict dependencies.',
        },
      ],
    },
    workedExamples: [
      {
        title: 'Counting Valid Topological Orders',
        difficulty: 'Moderate',
        question: 'S: r1(z) w1(z) r2(x) r3(y) w3(y) r2(y) w2(x) w2(y). List all conflict-equivalent serial orders.',
        conceptInvolved: 'Independent transactions in precedence DAGs.',
        steps: [
          'T1 touches only z → 0 incident edges (can sit first, middle, or last).',
          'On y: r3(y)/w3(y) precede r2(y)/w2(y) ⇒ T3 → T2.',
          'Valid serial orders = all permutations keeping T3 before T2: T1T3T2, T3T1T2, T3T2T1 (3 orders).',
        ],
        commonMistake: 'Assuming T1 must execute first because its operations appear first in S.',
        verification: 'Run this schedule inside the Schedule Checker lab below!',
      },
    ],
    gatePerspective: {
      patterns: [
        'Finding equivalent serial orders (or verifying a cycle) across 3–4 transactions.',
        'Diagnosing which ACID properties fail in a banking transfer lost-update scenario.',
        'Identifying all transactions requiring rollback after ABORT(T1).',
      ],
      traps: [
        'Assuming conflict serializable ⇒ recoverable (false!).',
        'Overlooking W-W conflicts (even blind writes conflict!).',
        'Assuming conflict equivalence requires serializability (two cyclic schedules can match every conflict edge!).',
      ],
      combinedTopics: ['Transactions + Locking Protocols + Crash Recovery (WAL idempotence)'],
    },
    problemSolvingTechniques: {
      shortcuts: [
        {
          name: 'Sandwich Shortcut',
          method: 'If any op of Tj sits between two conflicting ops of Ti on the same item, Ti → Tj → Ti immediately exists (NOT conflict serializable).',
          whenItFails: 'Do not apply to R-R pairs (no conflict between two reads).',
        },
      ],
    },
    conceptSummary: {
      keyDefinitions: [
        'Conflicts: R-W, W-R, W-W (different TX, same item). R-R never conflicts.',
        'Strict ⊂ Cascadeless ⊂ Recoverable.',
      ],
      mustRememberRules: [
        'Serializability (DAG) and Recoverability (commit order) are independent.',
        'Log UNDO/REDO operations are idempotent across repeated crashes during recovery.',
      ],
      quickRevisionNotes: [
        'Lost update violates Isolation (and Conservation invariant → Consistency).',
        'Check every reader of every item written by an aborted transaction for cascading rollback.',
      ],
    },
    interactiveLab: 'schedule-checker',
  },
  {
    topicId: 'concurrency-control',
    order: 9,
    title: 'Concurrency Control Protocols',
    shortTitle: 'Concurrency Control',
    officialSyllabusItem: 'Transactions and concurrency control (GATE 2027 CS Sec 8)',
    subtopics: [
      'Lock-based protocols: Basic 2PL, Conservative, Strict & Rigorous 2PL',
      'Deadlocks (detection, prevention: Wait-Die, Wound-Wait)',
      'Timestamp Ordering (TO) & Thomas’ Write Rule',
      'Graph-based (tree) locking protocol overview',
    ],
    priority: 'HIGH PRIORITY',
    conceptualDifficulty: 'Moderate',
    recommendedPatterns: [
      'Keep a crisp matrix distinguishing serializability, recoverability, cascadelessness, and deadlock freedom for every protocol.',
    ],
    frequentlyTested: [
      'Strict 2PL vs Basic 2PL guarantees',
      'Deadlock possibility under 2PL variants',
      'Thomas’ Write Rule producing view-serializable non-conflict-serializable schedules',
    ],
    conceptIntro: {
      what: 'Concurrency control protocols (locking, timestamp ordering, validation) enforce scheduling discipline automatically at runtime so transactions never have to run a full precedence graph check after finishing.',
      why: 'Checking global graph cycles retroactively is costly; local lock/timestamp rules guarantee safe schedules on the fly.',
      problemSolved: 'Achieves conflict/view serializability, recoverability, and (in some protocols) deadlock freedom online.',
      importance: 'Regularly tested alongside Transactions to probe precise boundaries of each protocol’s formal guarantees.',
      realWorldUse: 'Row-level S/X locks in InnoDB, SSI/MVCC snapshot isolation, deadlock detectors.',
    },
    fundamentals: {
      summary: 'Two-Phase Locking divides each transaction into a growing phase (locks acquired, none released) and a shrinking phase (locks released, none acquired).',
      definitions: [
        { term: 'Strict 2PL', meaning: 'Holds ALL exclusive (X) locks until commit/abort.' },
        { term: 'Rigorous 2PL', meaning: 'Holds ALL shared (S) AND exclusive (X) locks until commit/abort.' },
        { term: 'Conservative 2PL', meaning: 'Acquires all needed locks atomically before executing; deadlock-free.' },
        { term: 'Thomas’ Write Rule', meaning: 'Under TO, if TS(T) < W-TS(X), ignore the obsolete write instead of aborting T.' },
      ],
      comparisonTable: {
        caption: 'Protocol Guarantee Matrix',
        headers: ['Protocol', 'Conflict Ser.', 'View Ser.', 'Strict / Cascadeless', 'Deadlock-Free?'],
        rows: [
          ['Basic 2PL', 'Yes', 'Yes', 'No', 'No'],
          ['Conservative 2PL', 'Yes', 'Yes', 'No (alone)', 'Yes'],
          ['Strict 2PL', 'Yes', 'Yes', 'Yes (Strict)', 'No'],
          ['Rigorous 2PL', 'Yes', 'Yes', 'Yes (Strict)', 'No'],
          ['Basic TO', 'Yes', 'Yes', 'No (needs commit bit)', 'Yes'],
          ['TO + Thomas Write Rule', 'NO (allows blind write cycles)', 'Yes', 'No', 'Yes'],
        ],
      },
    },
    mathFoundation: {
      overview: 'Lock points order every 2PL schedule cleanly into an equivalent serial order.',
      rules: [
        {
          name: 'Lock Point Serialization Theorem',
          formal: 'In 2PL, if Ti releases a conflicting lock before Tj acquires it, lock_point(Ti) < lock_point(Tj).',
          whyItWorks: 'Because Ti cannot acquire any more locks after its lock point, no reverse edge Tj → Ti can ever form → DAG guaranteed.',
        },
        {
          name: 'Timestamp Ordering Aborts',
          formal: 'R_i(X) fails if TS(Ti) < W-TS(X);  W_i(X) fails if TS(Ti) < R-TS(X) or TS(Ti) < W-TS(X).',
          whyItWorks: 'Forces all conflicts to flow strictly from older timestamps to younger timestamps (impossible to form a cycle!).',
        },
      ],
    },
    workedExamples: [
      {
        title: 'Diagnosing Strict 2PL Properties',
        difficulty: 'Easy',
        question: 'Can a schedule generated by Strict 2PL suffer a cascading rollback or a deadlock?',
        conceptInvolved: 'Protocol boundaries.',
        steps: [
          'Cascading rollback: NO — exclusive locks stay held until commit/abort, so no transaction can ever read uncommitted data.',
          'Deadlock: YES — two transactions can each hold X(A) and X(B) respectively and wait forever for the other item.',
        ],
        commonMistake: 'Thinking "Strict" means deadlock-free.',
        verification: 'Check the Protocol Guarantee Matrix above.',
      },
    ],
    gatePerspective: {
      patterns: [
        'Statement I / Statement II questions combining Strict 2PL and Thomas’ Write Rule.',
        'MSQs testing exact basic 2PL growing/shrinking rules.',
      ],
      traps: [
        'Confusing Strict 2PL (holds X locks until commit) with Conservative 2PL (pre-declares all locks).',
        'Claiming Basic TO allows cycles — Basic TO enforces conflict serializability strictly; only Thomas’ Write Rule introduces non-conflict view-serializable schedules.',
      ],
      combinedTopics: ['2PL + Precedence Graphs + Deadlock Prevention (Wait-Die vs Wound-Wait)'],
    },
    problemSolvingTechniques: {
      shortcuts: [
        {
          name: 'Wait-Die vs Wound-Wait Mnemonic',
          method: 'Wait-Die = older waits, younger dies (non-preemptive). Wound-Wait = older wounds/aborts younger, younger waits (preemptive).',
          whenItFails: 'Do not flip which transaction is older vs younger.',
        },
      ],
    },
    conceptSummary: {
      keyDefinitions: [
        'Lock point = moment a transaction acquires its final lock.',
        'Strict 2PL = 2PL + hold X locks to commit/abort.',
      ],
      mustRememberRules: [
        'Basic, Strict, and Rigorous 2PL all guarantee conflict serializability, yet ALL allow deadlocks.',
        'TO + Thomas Write Rule is deadlock-free and view-serializable, NOT always conflict-serializable.',
      ],
      quickRevisionNotes: [
        'Rigorous 2PL orders serialization directly by commit order.',
        'Conservative 2PL eliminates deadlocks by pre-acquiring all locks.',
      ],
    },
  },
];
