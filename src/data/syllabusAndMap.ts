import { ConceptEdge, ConceptNode, LinkedInPost, TopicId } from '../types/dbms';

export interface SourcePdf {
  label: string;
  year: number;
  kind: 'syllabus' | 'paper';
  hasKeyAttached: boolean;
  path: string;
  note: string;
}

export const SOURCE_PDFS: SourcePdf[] = [
  {
    label: 'GATE 2027 CS Syllabus (Official)',
    year: 2027,
    kind: 'syllabus',
    hasKeyAttached: false,
    path: './assets/aistudio/GATE2027-Syllabus_32715417.pdf',
    note: 'Primary syllabus authority for Section 8 (Databases).',
  },
  {
    label: 'GATE 2018 CS',
    year: 2018,
    kind: 'paper',
    hasKeyAttached: true,
    path: './assets/aistudio/2018_CS_971ed8ef.pdf',
    note: 'Official question paper with answer key attached.',
  },
  {
    label: 'GATE 2019 CS Set-2',
    year: 2019,
    kind: 'paper',
    hasKeyAttached: true,
    path: './assets/aistudio/2019_CS_aa80100a.pdf',
    note: 'Official question paper with answer key attached.',
  },
  {
    label: 'GATE 2020 CS',
    year: 2020,
    kind: 'paper',
    hasKeyAttached: true,
    path: './assets/aistudio/2020_CS_f06a88c8.pdf',
    note: 'Official question paper with answer key attached.',
  },
  {
    label: 'GATE 2021 CS-1 & CS-2',
    year: 2021,
    kind: 'paper',
    hasKeyAttached: true,
    path: './assets/aistudio/2021_CS_d7c76b95.pdf',
    note: 'Both shifts with official answer keys attached.',
  },
  {
    label: 'GATE 2022 CS',
    year: 2022,
    kind: 'paper',
    hasKeyAttached: false,
    path: './assets/aistudio/2022_CS_18f5db51.pdf',
    note: 'Question paper only; solutions rigorously derived.',
  },
  {
    label: 'GATE 2023 CS',
    year: 2023,
    kind: 'paper',
    hasKeyAttached: false,
    path: './assets/aistudio/2023_CS_63eac2f3.pdf',
    note: 'Question paper only; solutions rigorously derived.',
  },
  {
    label: 'GATE 2024 CS-1',
    year: 2024,
    kind: 'paper',
    hasKeyAttached: false,
    path: './assets/aistudio/2024_CS1_18cf9ac1.pdf',
    note: 'Question paper only; solutions rigorously derived.',
  },
  {
    label: 'GATE 2024 CS-2',
    year: 2024,
    kind: 'paper',
    hasKeyAttached: false,
    path: './assets/aistudio/2024_CS2_b5012f2e.pdf',
    note: 'Question paper only; solutions rigorously derived.',
  },
  {
    label: 'GATE 2025 CS-1',
    year: 2025,
    kind: 'paper',
    hasKeyAttached: false,
    path: './assets/aistudio/2025_CS1_81a6517c.pdf',
    note: 'Question paper only; solutions rigorously derived.',
  },
  {
    label: 'GATE 2025 CS-2',
    year: 2025,
    kind: 'paper',
    hasKeyAttached: false,
    path: './assets/aistudio/2025_CS2_6ed18668.pdf',
    note: 'Question paper only; solutions rigorously derived.',
  },
  {
    label: 'GATE 2026 CS-1',
    year: 2026,
    kind: 'paper',
    hasKeyAttached: false,
    path: './assets/aistudio/2026_CS1_ccfa649c.pdf',
    note: 'Question paper only; solutions rigorously derived.',
  },
  {
    label: 'GATE 2026 CS-2',
    year: 2026,
    kind: 'paper',
    hasKeyAttached: false,
    path: './assets/aistudio/2026_CS2_5016950b.pdf',
    note: 'Question paper only; solutions rigorously derived.',
  },
];

export const CONCEPT_NODES: ConceptNode[] = [
  {
    id: 'er-model',
    label: 'ER Model',
    x: 110,
    y: 90,
    group: 'design',
    summary: 'Entities, weak entities, cardinality, participation, and schema mapping.',
  },
  {
    id: 'relational-model',
    label: 'Relational Model',
    x: 340,
    y: 90,
    group: 'design',
    summary: 'Degree, cardinality, primary/foreign keys, referential integrity.',
  },
  {
    id: 'fds-normalization',
    label: 'FDs & Normalization',
    x: 590,
    y: 90,
    group: 'theory',
    summary: 'Attribute closure, keys, Armstrong axioms, 2NF/3NF/BCNF, lossless & DP splits.',
  },
  {
    id: 'relational-algebra',
    label: 'Relational Algebra',
    x: 170,
    y: 230,
    group: 'query',
    summary: 'Procedural query operators, joins, division, equivalence & FK pushdown.',
  },
  {
    id: 'trc',
    label: 'Tuple Calculus',
    x: 410,
    y: 230,
    group: 'query',
    summary: 'Declarative logic formulas, quantifiers (∃/∀), safety, RA equivalence.',
  },
  {
    id: 'sql',
    label: 'SQL',
    x: 650,
    y: 230,
    group: 'query',
    summary: 'Bag semantics, outer joins, GROUP BY/HAVING, correlated subqueries, EXCEPT.',
  },
  {
    id: 'file-org-indexing',
    label: 'File Org & B+ Trees',
    x: 170,
    y: 365,
    group: 'storage',
    summary: 'Heap/sorted files, dense/sparse indexes, B/B+ tree orders, splits & I/O cost.',
  },
  {
    id: 'transactions',
    label: 'Transactions',
    x: 430,
    y: 365,
    group: 'tx',
    summary: 'ACID, dirty reads, conflict/view serializability, recoverability, WAL.',
  },
  {
    id: 'concurrency-control',
    label: 'Concurrency Control',
    x: 690,
    y: 365,
    group: 'tx',
    summary: 'Basic/Strict/Rigorous 2PL, timestamp ordering, Thomas Write Rule, deadlocks.',
  },
];

export const CONCEPT_EDGES: ConceptEdge[] = [
  {
    from: 'er-model',
    to: 'relational-model',
    label: 'Schema Mapping',
    detail: '1:N, M:N, and weak entity sets translate directly to foreign keys and composite PKs.',
  },
  {
    from: 'relational-model',
    to: 'fds-normalization',
    label: 'Constraint Refinement',
    detail: 'Candidate keys and integrity constraints formalize into functional dependencies for 3NF/BCNF.',
  },
  {
    from: 'relational-model',
    to: 'relational-algebra',
    label: 'FK Pushdown',
    detail: 'Non-null foreign keys determine when LOJ reduces to inner join in query rewrites.',
  },
  {
    from: 'relational-algebra',
    to: 'trc',
    label: 'Expressive Equivalence',
    detail: 'Safe TRC and basic Relational Algebra share the exact same expressive power.',
  },
  {
    from: 'trc',
    to: 'sql',
    label: 'Declarative Realization',
    detail: 'Universal quantification (∀) in TRC maps to NOT EXISTS (... EXCEPT ...) in SQL.',
  },
  {
    from: 'relational-algebra',
    to: 'sql',
    label: 'Query Translation',
    detail: 'SQL adds bag semantics, NULLs, sorting, and aggregation atop core RA operators.',
  },
  {
    from: 'fds-normalization',
    to: 'sql',
    label: 'Lossless Joins',
    detail: 'Normalized tables must re-join accurately using SQL equijoins/natural joins without spurious rows.',
  },
  {
    from: 'relational-model',
    to: 'file-org-indexing',
    label: 'Physical Storage',
    detail: 'Primary keys govern clustered/sparse indexes; non-ordering keys require dense secondary indexes.',
  },
  {
    from: 'sql',
    to: 'file-org-indexing',
    label: 'Access Plans',
    detail: 'Query optimizers pick B+ tree range scans or hash lookups to cut random disk I/O.',
  },
  {
    from: 'transactions',
    to: 'concurrency-control',
    label: 'Protocol Guarantees',
    detail: 'Locking and timestamp protocols enforce conflict serializability, recoverability, and strictness.',
  },
  {
    from: 'file-org-indexing',
    to: 'transactions',
    label: 'Page I/O & WAL',
    detail: 'Durability and buffer management coordinate dirty page flushes with write-ahead logs.',
  },
];

export const LINKEDIN_POSTS: LinkedInPost[] = [
  {
    id: 'li-er-model',
    topicId: 'er-model',
    title: 'ER Cardinality & Weak Entities: Thinking Like a Function',
    hook: 'Most ER diagram mistakes happen because students memorize arrow rules instead of reading relationships as mathematical functions.',
    coreConcept:
      'A many-to-one relationship R from E1 to E2 is a partial function f: E1 → E2. Adding total participation on E1 turns it into a total function (every e1 maps to exactly one e2). Adding total participation on E2 makes it surjective.',
    visualTable: [
      'Constraint                | Mathematical Meaning          | Min Tables (Typical)',
      '--------------------------|-------------------------------|---------------------',
      '1:1 (partial both sides)  | Partial bijection             | 2 or 3 tables',
      'N:1 (total on N side)     | Total function E1 -> E2       | 2 (merge into N)',
      'M:N                       | Arbitrary binary relation     | 3 (junction table)',
      'Weak Entity + Owner       | Existence-dependent total N:1 | 2 (owner PK + partial)',
    ].join('\n'),
    miniExample:
      'Suppose E1 → E2 is many-to-one, both sides participate totally, and |E1| > |E2|. By the pigeonhole principle, at least one entity in E2 must map to ≥2 entities in E1 — while every entity in E1 maps to exactly 1 entity in E2.',
    gateInsight:
      'When converting ER diagrams to minimal relational tables, always check participation on the "many" side. Total participation lets you embed the foreign key as NOT NULL without inventing a separate relationship table.',
    practiceQuestion:
      'In a weak entity setup (Employee owns Dependent), why can Employee participate partially while Dependent must participate totally?',
    takeaway:
      'Read ER diagrams as set-theoretic mappings first, and schema minimization becomes mechanical rather than guesswork.',
    hashtags: ['#DBMS', '#GATECS', '#DatabaseDesign', '#ERModel', '#ComputerScience'],
  },
  {
    id: 'li-relational-model',
    topicId: 'relational-model',
    title: 'One Primary Key, Many Foreign Keys, and Self-References',
    hook: 'A surprisingly common misconception in relational databases: thinking a table can only have one foreign key or cannot reference itself.',
    coreConcept:
      'The relational model limits a table to one PRIMARY KEY (chosen from its candidate keys), but places no cap on the number of foreign keys. Referential integrity simply enforces that every non-null FK value appears in the referenced candidate key of the target (or same) table.',
    visualTable: [
      'Property               | Max per Table | NULL Allowed? | References Same Table?',
      '-----------------------|---------------|---------------|-----------------------',
      'Candidate Key          | Many          | Depends       | N/A',
      'Primary Key            | Exactly 1     | Never         | N/A',
      'Foreign Key            | Unlimited     | Yes (default) | Yes (e.g. managerId)',
    ].join('\n'),
    miniExample:
      'Employee(empId PK, managerId FK → Employee.empId) models an entire org chart cleanly. The CEO row simply stores managerId = NULL.',
    gateInsight:
      'Remember degree (number of attributes/columns) vs cardinality (number of tuples/rows). Repeated domains like two INTEGER columns still count separately toward degree.',
    practiceQuestion:
      'If child.fk references parent.pk with ON DELETE SET NULL, can a delete on parent violate NOT NULL on child.fk?',
    takeaway:
      'Always trace cascading actions (RESTRICT, CASCADE, SET NULL) against column nullability before picking an option.',
    hashtags: ['#RelationalModel', '#DBMS', '#SQL', '#GATECS', '#DataEngineering'],
  },
  {
    id: 'li-relational-algebra',
    topicId: 'relational-algebra',
    title: 'Why Selection Cannot Always Pass Through a Left Outer Join',
    hook: 'Pushing predicates down before joins is a textbook query-optimization win — until you meet a Left Outer Join.',
    coreConcept:
      'With an inner join, σ_p(R ⋈ S) ≡ R ⋈ σ_p(S) whenever p references only S. With a left outer join (R ⟕ S), filtering S first drops matching tuples in S, causing unmatched R tuples to survive with NULLs instead of being eliminated.',
    visualTable: [
      'Expression          | R={(1,10)}, S={(10,20)}, p: B<5',
      '--------------------|---------------------------------',
      'σ_{B<5}(R ⟕ S)      | ∅ (empty set)',
      'R ⟕ σ_{B<5}(S)      | {(1, 10, NULL)}  <-- NOT equal!',
      'σ_{B<5}(R) ⟕ S      | ∅ (equal when FK holds!)',
    ].join('\n'),
    miniExample:
      'When r.B is a non-null foreign key referencing s.B (primary key), every tuple in r matches exactly one tuple in s. Therefore r ⟕ s behaves identically to r ⋈ s — until you filter s *before* the outer join.',
    gateInsight:
      'In relational algebra equivalence questions, test a 1-row counterexample before checking algebraic identities. Disproving one false option takes 15 seconds.',
    practiceQuestion:
      'Using only σ, Π, ×, and ρ on Person(pid, city), how many cross-product operators do you need to find cities with at least 4 distinct residents?',
    takeaway:
      'Outer joins break naive selection pushdown on the nullable side — always check which side preserves unmatched rows.',
    hashtags: ['#RelationalAlgebra', '#QueryOptimization', '#DBMS', '#GATECS', '#CSFundamentals'],
  },
  {
    id: 'li-trc',
    topicId: 'trc',
    title: 'The Quantifier Rule That Prevents Most Relational Calculus Errors',
    hook: 'If you write ∀s ∈ R (P(s) ∧ Q(s)) instead of ∀s ∈ R (P(s) → Q(s)), your query probably breaks on every realistic database.',
    coreConcept:
      'Tuple Relational Calculus (TRC) and Domain Relational Calculus (DRC) express *what* tuples to return, not *how* to compute them. Two connective pairings eliminate 90% of bugs: pair existential quantifiers (∃) with AND (∧), and pair universal quantifiers (∀) with IMPLIES (→).',
    visualTable: [
      'Quantifier | Correct Connective | Common Bug',
      '-----------|--------------------|----------------------------------------',
      '∃ s ∈ S    | P(s) ∧ Q(s)        | P(s) ∨ Q(s) (matches unrelated rows)',
      '∀ s ∈ S    | P(s) → Q(s)        | P(s) ∧ Q(s) (forces every row into P)',
    ].join('\n'),
    miniExample:
      'To select players t belonging to team "MI": { t | t ∈ Player ∧ ∃s ∈ Team (s.tid = t.tid ∧ s.tname = "MI") }. Swapping ∧ for ∨ would return EVERY player as long as MI exists anywhere in Team.',
    gateInsight:
      'Check domain safety first: any formula using ¬(t ∈ R) alone can represent infinitely many tuples outside the database instance.',
    practiceQuestion:
      'Rewrite ∀s ∈ Course (s.dept = "CS" → Enrolled(t.id, s.id)) using only ¬ and ∃.',
    takeaway:
      'Translate TRC formulas back into plain English one quantifier at a time — mismatched ∧/→ flips meaning instantly.',
    hashtags: ['#RelationalCalculus', '#DiscreteMath', '#DBMS', '#GATECS', '#TheoryOfDatabases'],
  },
  {
    id: 'li-sql',
    topicId: 'sql',
    title: 'SQL Division Without a DIVISION Operator: NOT EXISTS + EXCEPT',
    hook: 'SQL has no ÷ symbol, yet "find students who registered for ALL courses in D01" is one of the most tested patterns in CS exams.',
    coreConcept:
      'Universal quantification ("for all x in A, x is in B") is identical to set inclusion A ⊆ B, which equals "A − B is empty". In SQL, that becomes WHERE NOT EXISTS (SELECT ... A EXCEPT SELECT ... B).',
    visualTable: [
      'Mathematical Form         | SQL Pattern',
      '--------------------------|-------------------------------------------',
      'A ⊆ B                     | NOT EXISTS (A EXCEPT B)',
      'Bag vs Set duplicates     | SELECT keeps duplicates; RA Π removes them',
      'Uncorrelated subquery     | Runs once globally (no outer WHERE leaks)',
    ].join('\n'),
    miniExample:
      'D01 requires {C11, C12}. Student S01 has {C11, C12} → ({C11,C12} − {C11,C12}) = ∅ → NOT EXISTS is TRUE. Student S02 has {C11} → difference is {C12} → NOT EXISTS is FALSE.',
    gateInsight:
      'Always read FROM clauses for missing join predicates (comma cross joins!) and check whether DISTINCT is omitted when counting returned rows.',
    practiceQuestion:
      'If D01 has ZERO courses (empty set), does NOT EXISTS (D01 courses EXCEPT S courses) return every student or no students?',
    takeaway:
      'Double-negation (NOT EXISTS + EXCEPT) turns "for all" into a clean subset check — and pay close attention to vacuous truth when the divisor is empty.',
    hashtags: ['#SQL', '#DBMS', '#GATECS', '#DataEngineering', '#BackendEngineering'],
  },
  {
    id: 'li-fds-normalization',
    topicId: 'fds-normalization',
    title: 'Why "All Attributes Are Prime" Guarantees 3NF, Not BCNF',
    hook: 'Many students stop checking normalization the moment they see every column belongs to some candidate key. That shortcut fails on BCNF.',
    coreConcept:
      '3NF allows a non-trivial FD X → A if EITHER X is a superkey OR A is a prime attribute. BCNF drops the second escape hatch: X MUST be a superkey for every non-trivial FD X → A.',
    visualTable: [
      'Schema: R(roll, course, email)  | F = { (roll,course)->email, email->roll }',
      '--------------------------------|------------------------------------------',
      'Candidate Keys                  | {roll, course}, {email, course}',
      'Prime Attributes                | roll, course, email (ALL prime)',
      'Check email -> roll             | email not SK (BCNF ❌) | roll prime (3NF ✅)',
    ].join('\n'),
    miniExample:
      'Every 2-attribute relation R(X, Y) IS always in BCNF because any non-trivial FD (X→Y or Y→X) automatically has a superkey on its LHS. Starting at 3 attributes, 3NF and BCNF diverge.',
    gateInsight:
      'Before testing normal forms, list attributes that NEVER appear non-trivially on any RHS — they are guaranteed essential members of every candidate key.',
    practiceQuestion:
      'R(A, B, C, D) has only two candidate keys: {A, B} and {A, C}. Without listing all subsets, compute the exact number of superkeys.',
    takeaway:
      '3NF always permits a lossless, dependency-preserving decomposition (Bernstein synthesis). BCNF guarantees lossless join only.',
    hashtags: ['#Normalization', '#BCNF', '#DBMS', '#GATECS', '#DatabaseInternals'],
  },
  {
    id: 'li-file-org-indexing',
    topicId: 'file-org-indexing',
    title: 'Copy-Up vs Push-Up: The B+ Tree Rule Behind Cascading Splits',
    hook: 'One subtle distinction explains almost every B+ tree split calculation error: leaves COPY keys up, internal nodes PUSH keys up.',
    coreConcept:
      'In a B+ tree, every indexed search key must remain accessible at the leaf level because data/record pointers live exclusively in leaves. Internal nodes store pure routing separators to maximize fanout and minimize height.',
    visualTable: [
      'Operation                | Leaf Node Split             | Internal Node Split',
      '-------------------------|-----------------------------|-----------------------------',
      'Promoted key stays?      | YES (copied up to parent)   | NO (pushed up & removed)',
      'Pointer types stored     | Record ptrs + next leaf ptr | Child block ptrs only',
      'Capacity equation (B)    | k(K + P_r) + P_b ≤ B        | p·P_b + (p - 1)·K ≤ B',
    ].join('\n'),
    miniExample:
      'With 4 KB blocks, 12 B keys, and 8 B pointers: internal fanout p = ⌊(4096+12)/20⌋ = 205; leaf entries k = ⌊(4096-8)/20⌋ = 204. Just 3 tree levels index over 8.5 million records — 4 cold disk accesses including the data block.',
    gateInsight:
      'Read phrasing word by word: "minimum accesses to IDENTIFY the data block" omits the final data read; "to RETRIEVE the record" includes it.',
    practiceQuestion:
      'In a B+ tree, which is the only node allowed to drop below 50% minimum occupancy?',
    takeaway:
      'Keep internal fanout math separate from leaf capacity math, and never delete a separator from a leaf during a split.',
    hashtags: ['#BPlusTree', '#DatabaseInternals', '#Indexing', '#DBMS', '#GATECS'],
  },
  {
    id: 'li-transactions',
    topicId: 'transactions',
    title: 'Serializability and Recoverability Are Completely Independent',
    hook: 'A schedule can be 100% conflict-serializable and still corrupt your database after a single crash.',
    coreConcept:
      'Conflict serializability checks isolation — is the precedence graph of R-W, W-R, and W-W conflicts acyclic? Recoverability checks failure safety — if T2 reads a value written by T1, does T1 commit before T2 commits?',
    visualTable: [
      'Schedule: W1(X) R2(X) C2 C1 | Check',
      '----------------------------|--------------------------------------------',
      'Precedence graph            | T1 -> T2 (acyclic -> Conflict Serializable ✅)',
      'Commit order after dirty R  | C2 before C1 (Unrecoverable ❌)',
    ].join('\n'),
    miniExample:
      'Suppose T1 crashes right after C2 reports "success" to the user. T2 already read T1’s uncommitted write of X — we cannot roll back a committed transaction, violating durability/atomicity.',
    gateInsight:
      'Always test a schedule against four separate axes: conflict serializable, view serializable, recoverable, and cascadeless/strict.',
    practiceQuestion:
      'Can a schedule be non-conflict-serializable yet conflict-equivalent to another non-serializable schedule?',
    takeaway:
      'Never assume acyclicity guarantees crash safety — check dirty reads and commit ordering every single time.',
    hashtags: ['#Transactions', '#ACID', '#DatabaseInternals', '#DBMS', '#GATECS'],
  },
  {
    id: 'li-concurrency-control',
    topicId: 'concurrency-control',
    title: 'Strict 2PL Prevents Dirty Reads — Not Deadlocks',
    hook: 'Two-Phase Locking has a classic exam trap: grouping "guaranteed serializable", "recoverable", and "deadlock-free" into the same bucket.',
    coreConcept:
      'Basic 2PL enforces a growing phase (acquire locks) and shrinking phase (release locks), guaranteeing conflict serializability. Strict 2PL goes further by holding all exclusive (X) locks until commit/abort, eliminating dirty reads and guaranteeing strict (hence cascadeless and recoverable) schedules.',
    visualTable: [
      'Protocol        | Conflict Ser. | Recoverable | Cascadeless | Deadlock-Free?',
      '----------------|---------------|-------------|-------------|---------------',
      'Basic 2PL       | Yes           | No          | No          | No',
      'Strict 2PL      | Yes           | Yes         | Yes         | No',
      'Rigorous 2PL    | Yes           | Yes         | Yes         | No',
      'Basic TO        | Yes           | No*         | No*         | Yes',
    ].join('\n'),
    miniExample:
      'Under Strict 2PL, T1 acquires X(A) and waits for X(B); T2 acquires X(B) and waits for X(A). Both wait forever until a deadlock detector aborts one victim.',
    gateInsight:
      'Thomas’ Write Rule ignores obsolete writes under Timestamp Ordering — permitting view-serializable schedules that are NOT conflict-serializable.',
    practiceQuestion:
      'Why does Rigorous 2PL (holding both S and X locks until commit) align the commit order directly with the serialization order?',
    takeaway:
      'Know exactly which guarantee each protocol buys — and which failure mode (deadlock, starvation, cascading abort) it leaves open.',
    hashtags: ['#ConcurrencyControl', '#TwoPhaseLocking', '#DBMS', '#GATECS', '#SystemsEngineering'],
  },
];

export interface RevisionChecklistItem {
  id: string;
  topicId: TopicId;
  category: 'concept' | 'pyq';
  label: string;
}

export const REVISION_CHECKLIST: RevisionChecklistItem[] = [
  { id: 'rev-er-1', topicId: 'er-model', category: 'concept', label: 'Distinguish weak entity (double rectangle) and identifying relationship (double diamond).' },
  { id: 'rev-er-2', topicId: 'er-model', category: 'concept', label: 'Translate 1:1, 1:N, M:N, and total/partial participation into minimal tables.' },
  { id: 'rev-er-3', topicId: 'er-model', category: 'pyq', label: 'Solve 2018 Q.11 (cardinality function), 2020 Q.14, 2024 CS-1 Q.20, CS-2 Q.20.' },

  { id: 'rev-rm-1', topicId: 'relational-model', category: 'concept', label: 'Verify degree vs cardinality, PK uniqueness, multi-FK & self-referencing FKs.' },
  { id: 'rev-rm-2', topicId: 'relational-model', category: 'pyq', label: 'Solve 2021 CS-2 Q.6, 2023 Q.16, 2026 CS-2 Q.15.' },

  { id: 'rev-ra-1', topicId: 'relational-algebra', category: 'concept', label: 'Expand division (÷) into primitive Π, ×, − operators cleanly.' },
  { id: 'rev-ra-2', topicId: 'relational-algebra', category: 'concept', label: 'Verify selection pushdown rules across inner vs left outer joins.' },
  { id: 'rev-ra-3', topicId: 'relational-algebra', category: 'pyq', label: 'Solve 2018 Q.41, 2019 Q.55, 2021 CS-1 Q.23 & Q.27, 2022 Q.25, 2024 CS-2 Q.45.' },

  { id: 'rev-trc-1', topicId: 'trc', category: 'concept', label: 'Apply ∃ with ∧ and ∀ with →; verify domain safety rules.' },
  { id: 'rev-trc-2', topicId: 'trc', category: 'pyq', label: 'Solve 2025 CS-1 Q.39 and 2026 CS-1 Q.43.' },

  { id: 'rev-sql-1', topicId: 'sql', category: 'concept', label: 'Trace bag semantics, outer join NULL padding, and implicit cross joins.' },
  { id: 'rev-sql-2', topicId: 'sql', category: 'concept', label: 'Write universal quantification using NOT EXISTS (A EXCEPT B).' },
  { id: 'rev-sql-3', topicId: 'sql', category: 'pyq', label: 'Solve 2018 Q.12, 2019 Q.51, 2020 Q.13, 2021 CS-2 Q.31, 2022 Q.56, 2025 CS-2 Q.54.' },

  { id: 'rev-fd-1', topicId: 'fds-normalization', category: 'concept', label: 'Find all candidate keys via essential LHS-only pruning and closure.' },
  { id: 'rev-fd-2', topicId: 'fds-normalization', category: 'concept', label: 'Count superkeys accurately using inclusion-exclusion over overlapping CKs.' },
  { id: 'rev-fd-3', topicId: 'fds-normalization', category: 'concept', label: 'Test 1NF/2NF/3NF/BCNF, lossless join (chase), and dependency preservation.' },
  { id: 'rev-fd-4', topicId: 'fds-normalization', category: 'pyq', label: 'Solve 2018 Q.42, 2019 Q.32, 2021 CS-1 Q.33 & CS-2 Q.40, 2024 CS-2 Q.56, 2026 CS-1 Q.31 & Q.65.' },

  { id: 'rev-idx-1', topicId: 'file-org-indexing', category: 'concept', label: 'Derive internal order p and leaf capacity k without confusing block vs record pointers.' },
  { id: 'rev-idx-2', topicId: 'file-org-indexing', category: 'concept', label: 'Distinguish sparse primary vs dense secondary indexes and copy-up vs push-up splits.' },
  { id: 'rev-idx-3', topicId: 'file-org-indexing', category: 'pyq', label: 'Solve 2019 Q.14, 2020 Q.54, 2021 CS-2 Q.21, 2023 Q.62, 2025 CS-1 Q.21 & CS-2 Q.57.' },

  { id: 'rev-tx-1', topicId: 'transactions', category: 'concept', label: 'Construct precedence graphs checking R-W, W-R, W-W conflicts and extract topological orders.' },
  { id: 'rev-tx-2', topicId: 'transactions', category: 'concept', label: 'Check recoverability, cascadelessness, and strictness separately from serializability.' },
  { id: 'rev-tx-3', topicId: 'transactions', category: 'pyq', label: 'Solve 2020 Q.37, 2021 CS-1 Q.32 & CS-2 Q.32, 2022 Q.39, 2024 CS-1 Q.46, 2025 CS-2 Q.27 & Q.53.' },

  { id: 'rev-cc-1', topicId: 'concurrency-control', category: 'concept', label: 'Compare Basic/Strict/Rigorous 2PL, Basic TO, and Thomas Write Rule guarantees.' },
  { id: 'rev-cc-2', topicId: 'concurrency-control', category: 'pyq', label: 'Solve 2019 Q.11 and 2024 CS-2 Q.27.' },
];

export interface FormulaSheetEntry {
  topic: string;
  name: string;
  formula: string;
  note: string;
}

export const FORMULA_SHEET: FormulaSheetEntry[] = [
  { topic: 'FDs & Keys', name: 'Useful Disjoint FDs (n attrs)', formula: '3^n − 2^(n+1) + 1', note: 'X ≠ ∅, Y ≠ ∅, X ∩ Y = ∅ (2024 CS-2 Q.56).' },
  { topic: 'FDs & Keys', name: 'Superkeys for single CK of size k', formula: '2^(n − k)', note: 'Use inclusion-exclusion for multiple overlapping CKs.' },
  { topic: 'Normalization', name: 'Binary Lossless Join (R1, R2)', formula: '(R1 ∩ R2) → R1  OR  (R1 ∩ R2) → R2', note: 'Necessary & sufficient when FDs are given.' },
  { topic: 'Relational Algebra', name: 'Cross products for count ≥ k', formula: 'k − 1 binary × operators', note: 'Using k renamed copies of the relation.' },
  { topic: 'Relational Algebra', name: 'Inclusion-Exclusion Selectivity', formula: 'P(A ∨ B) = P(A) + P(B) − P(A)P(B)', note: 'Assuming attribute independence.' },
  { topic: 'Indexing', name: 'Data Blocks (unspanned)', formula: 'bfr = ⌊B / R⌋,  blocks = ⌈r / bfr⌉', note: 'Floor for blocking factor; ceiling for blocks.' },
  { topic: 'Indexing', name: 'Primary Sparse Index Search', formula: '⌈log2(index_blocks)⌉ (+1 for data)', note: 'Check wording: identify block vs retrieve record.' },
  { topic: 'B+ Tree', name: 'Internal Node Order p', formula: 'p·P_b + (p − 1)·K ≤ B', note: 'Non-leaf stores block pointers + routing keys only.' },
  { topic: 'B+ Tree', name: 'Leaf Node Max Entries k', formula: 'k·(K + P_r) + P_b ≤ B', note: 'Includes sibling leaf pointer P_b.' },
  { topic: 'B+ Tree', name: 'Minimum Height Max Capacity', formula: 'p^(h − 1) · k records', note: 'Height h counts root down to leaf level.' },
];
