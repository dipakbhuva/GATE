import { TopicMasterNote } from '../types/dbms';

export const NOTES_PART1: TopicMasterNote[] = [
  {
    topicId: 'er-model',
    order: 1,
    title: 'Entity-Relationship (ER) Model',
    shortTitle: 'ER Model',
    officialSyllabusItem: 'ER-model (GATE 2027 CS Sec 8)',
    subtopics: [
      'Entity sets & attributes (simple, composite, multivalued, derived)',
      'Cardinality ratios (1:1, 1:N, M:N) & participation constraints',
      'Weak entity sets & identifying relationships',
      'ER-to-Relational schema conversion & minimal table count',
    ],
    priority: 'HIGH PRIORITY',
    conceptualDifficulty: 'Low',
    recommendedPatterns: [
      'Treat relationships as mathematical functions/relations before counting tables.',
      'Check total participation on the "many" side to merge tables safely.',
    ],
    frequentlyTested: [
      'Weak entity participation & Chen notation symbols',
      'Cardinality bounds using pigeonhole reasoning',
      'Minimum number of relational tables required for an ER diagram',
    ],
    conceptIntro: {
      what: 'The Entity-Relationship (ER) model is a conceptual, high-level blueprint that describes real-world objects (entities), their properties (attributes), and how they connect (relationships) independently of physical storage.',
      why: 'Jumping straight into SQL CREATE TABLE statements tangles business rules with storage compromises. ER diagrams make structural rules visible to both engineers and domain stakeholders.',
      problemSolved: 'Prevents missing foreign keys, accidental duplication of entities, and ambiguous cardinality assumptions before a schema enters production.',
      importance: 'Forms the conceptual starting point of database design and directly governs primary/foreign key placement during relational mapping.',
      realWorldUse: 'Banking schemas, university enrollment systems, e-commerce catalogs, and hospital record systems.',
    },
    fundamentals: {
      summary: 'Every Chen ER diagram combines rectangles (entities), diamonds (relationships), ovals (attributes), single/double lines (partial/total participation), and cardinality labels.',
      definitions: [
        { term: 'Strong Entity', meaning: 'Has a primary key that uniquely identifies each instance on its own (single rectangle).' },
        { term: 'Weak Entity', meaning: 'Cannot be uniquely identified without an owner entity; carries a partial key/discriminator (double rectangle) and MUST participate totally in its identifying relationship (double diamond).' },
        { term: 'Composite / Multivalued Attribute', meaning: 'Composite splits into sub-parts (e.g., Name → First, Last); multivalued holds a set of values (double oval) and maps to a separate table in 1NF.' },
        { term: 'Total Participation', meaning: 'Every entity in the set must appear in at least one relationship instance (double line).' },
      ],
      comparisonTable: {
        caption: 'Standard ER-to-Relational Mapping Rules',
        headers: ['ER Construct', 'Table Rule', 'Primary Key of Resulting Table'],
        rows: [
          ['Strong entity set', '1 table', 'Entity primary key'],
          ['Multivalued attribute', '1 separate table', '(Owner PK, attribute value)'],
          ['M:N relationship', '1 separate junction table', '(E1 PK, E2 PK)'],
          ['1:N (total on N side)', 'Merge into N-side table (no extra table)', 'N-side PK (with 1-side PK as NOT NULL FK)'],
          ['Weak entity + identifying rel', '1 table for weak entity (absorbs rel)', '(Owner PK, partial key)'],
        ],
      },
    },
    mathFoundation: {
      overview: 'Binary relationships correspond to subsets R ⊆ E1 × E2. Cardinality limits constrain degree in R; participation limits constrain domain and range coverage.',
      rules: [
        {
          name: 'Many-to-One (N:1) from E1 to E2',
          formal: '∀e1 ∈ E1, |{e2 : (e1, e2) ∈ R}| ≤ 1',
          whyItWorks: 'R behaves as a partial function f: E1 → E2, so each e1 needs at most one foreign key slot pointing to E2.',
        },
        {
          name: 'Total Participation on E1 (with N:1)',
          formal: '∀e1 ∈ E1, |{e2 : (e1, e2) ∈ R}| = 1',
          whyItWorks: 'Adding ≥1 to ≤1 turns f into a total function, letting us set the FK NOT NULL inside E1 without wasting rows.',
        },
        {
          name: 'Surjective Pigeonhole Bound',
          formal: 'Total N:1 with total E2 and |E1| > |E2| ⇒ ∃e2 with deg(e2) ≥ 2',
          whyItWorks: 'If |E1| pigeons map totally onto |E2| < |E1| holes, at least one hole receives two or more pigeons.',
        },
      ],
    },
    workedExamples: [
      {
        title: 'Minimum Tables for Mixed Cardinalities',
        difficulty: 'Moderate',
        question: 'Strong entities A, B, C have R1(A–B, 1:N, total on B), R2(B–C, M:N), and a multivalued attribute phones on A. Find the minimum number of tables.',
        conceptInvolved: 'ER-to-Relational minimization.',
        steps: [
          'Start with 3 tables for A, B, C.',
          'R1 is 1:N with total participation on the N-side (B) → absorb R1 as a NOT NULL FK inside B (0 extra tables).',
          'R2 is M:N → requires 1 junction table R2(B_pk, C_pk).',
          'Multivalued attribute phones on A → requires 1 table A_phones(A_pk, phone).',
          'Total = 3 + 0 + 1 + 1 = 5 tables.',
        ],
        commonMistake: 'Forgetting the separate table for multivalued attributes or adding an unnecessary table for R1.',
        verification: 'Check if every table preserves 1NF atomicity and enforces all cardinality/participation constraints without excessive NULLs.',
      },
      {
        title: 'Weak Entity Identification',
        difficulty: 'Easy',
        question: 'Section(secNo) is weak with owner Course(cid). An attribute room sits on Section. What is its relational PK?',
        conceptInvolved: 'Weak entity mapping.',
        steps: [
          'Identify owner PK: cid.',
          'Identify weak discriminator: secNo.',
          'Combine into composite PK: Section(cid, secNo, room) where cid references Course(cid) ON DELETE CASCADE.',
        ],
        commonMistake: 'Marking secNo alone as PK — two different courses can both have Section 1.',
        verification: 'Test two courses CS101 and CS102 each offering Section 1: (CS101, 1) and (CS102, 1) remain unique.',
      },
    ],
    gatePerspective: {
      patterns: [
        'Given total participation + cardinality + |E1| vs |E2|, deduce mandatory relationship statements.',
        'Identify Chen diagram symbols (double rectangle, double diamond, double oval, dashed underline).',
        'Match a written domain spec to the right ER diagram graph.',
        'Count minimum relational tables for a multi-entity ER diagram.',
      ],
      traps: [
        'Assuming owner entities must also participate totally with weak entities (false!).',
        'Merging a 1:N relationship into the "1" side (breaks 1NF by creating repeating groups).',
      ],
      combinedTopics: ['ER Model → Relational Model → Foreign Key & NOT NULL constraints → 1NF'],
    },
    problemSolvingTechniques: {
      shortcuts: [
        {
          name: 'FK Placement Shortcut',
          method: 'Always place the foreign key on the "N" (many) side of a 1:N relationship (or inside the weak entity).',
          whenItFails: 'Do not merge into the N side if participation is partial AND the prompt explicitly forbids NULLs in the FK column.',
        },
        {
          name: 'Surjectivity Test',
          method: 'For total-participation comparisons, draw a tiny example with |E1| = 3, |E2| = 2 and connect dots.',
          whenItFails: 'Only fails if you forget to cover every node on a double-line side.',
        },
      ],
    },
    conceptSummary: {
      keyDefinitions: [
        'Weak entity = double rectangle; Identifying relationship = double diamond; Multivalued attr = double oval.',
        'Weak entity always has total participation in its identifying relationship; owner may be partial.',
      ],
      mustRememberRules: [
        'M:N always needs a separate table.',
        'Multivalued attribute always needs a separate table.',
        'Weak entity table merges with its identifying relationship.',
      ],
      quickRevisionNotes: [
        'Read N:1 from E1→E2 as "each E1 maps to at most 1 E2".',
        'Double line = at least 1. Combine both = exactly 1.',
        '1:1 with total on one side merges into the total side (2 tables total).',
      ],
    },
  },
  {
    topicId: 'relational-model',
    order: 2,
    title: 'Relational Model & Integrity Constraints',
    shortTitle: 'Relational Model',
    officialSyllabusItem: 'Relational model & Integrity constraints (GATE 2027 CS Sec 8)',
    subtopics: [
      'Relation schema, instance, degree (arity) & cardinality',
      'Superkey, candidate key, primary key, alternate key',
      'Entity integrity, domain constraints & referential integrity (foreign keys)',
      'Cascading actions (RESTRICT, CASCADE, SET NULL) & Three-Schema Architecture',
    ],
    priority: 'HIGH PRIORITY',
    conceptualDifficulty: 'Low',
    recommendedPatterns: [
      'Track referential chains across deletes/updates step by step.',
      'Separate schema-level invariants (keys, degree) from instance-level values (cardinality).',
    ],
    frequentlyTested: [
      'Multiple foreign keys & self-referencing foreign keys',
      'Degree vs cardinality definitions',
      'ANSI/SPARC three-schema levels (External, Logical, Physical)',
    ],
    conceptIntro: {
      what: 'The relational model represents all data mathematically as sets of tuples (relations/tables) drawn from atomic domains, governed by declarative integrity constraints.',
      why: 'Before Codd’s relational model (1970), applications had to navigate physical pointers. Separating logical tables from disk storage gave databases data independence.',
      problemSolved: 'Prevents orphan references, duplicate identity records, invalid domain values, and brittle coupling between application code and storage layout.',
      importance: 'Every query language (RA, TRC, SQL) and normalization theory builds directly on relational definitions and key constraints.',
      realWorldUse: 'PostgreSQL, MySQL, Oracle, SQL Server, and analytical warehouses enforcing PK/FK invariants.',
    },
    fundamentals: {
      summary: 'A relation schema R(A1:D1, ..., An:Dn) fixes degree n; an instance r(R) ⊆ D1 × ... × Dn fixes cardinality |r| at a point in time.',
      definitions: [
        { term: 'Degree (Arity)', meaning: 'Number of attributes/columns in the schema (fixed until DDL alters it).' },
        { term: 'Cardinality', meaning: 'Number of tuples/rows currently in the relation instance.' },
        { term: 'Entity Integrity', meaning: 'No attribute participating in a primary key may contain a NULL value.' },
        { term: 'Referential Integrity', meaning: 'Every non-null foreign key value in the referencing table must match an existing candidate/primary key value in the referenced table.' },
      ],
      comparisonTable: {
        caption: 'ANSI/SPARC Three-Schema Architecture',
        headers: ['Level', 'Focus', 'Examples'],
        rows: [
          ['External (View)', 'Tailored user views hiding unneeded columns', 'SQL CREATE VIEW'],
          ['Logical (Conceptual)', 'Tables, attributes, relationships, constraints', 'Relational schemas, PK/FK'],
          ['Physical (Internal)', 'Byte layout, file organization, indexes', 'Heap files, B+ trees, hashing'],
        ],
      },
    },
    mathFoundation: {
      overview: 'A superkey K ⊆ R guarantees injective projection across all valid relation instances.',
      rules: [
        {
          name: 'Key Uniqueness Invariant',
          formal: '∀ t1, t2 ∈ r: t1[K] = t2[K] ⇒ t1 = t2',
          whyItWorks: 'Because no two distinct rows share the same K projection, K uniquely identifies each tuple.',
        },
        {
          name: 'Inclusion Dependency (FK)',
          formal: 'Π_{FK}(r) ⊆ Π_{PK}(s) (excluding NULLs)',
          whyItWorks: 'Guarantees every pointer-like value resolves to a real tuple in s.',
        },
      ],
    },
    workedExamples: [
      {
        title: 'Self-Referencing Cascading Delete',
        difficulty: 'Moderate',
        question: 'Emp(id PK, mgr FK → Emp.id ON DELETE CASCADE) holds (1,NULL), (2,1), (3,2), (4,1). What remains after DELETE FROM Emp WHERE id = 1?',
        conceptInvolved: 'Recursive referential cascade.',
        steps: [
          'Deleting id=1 cascades to rows with mgr=1 → deletes (2,1) and (4,1).',
          'Deleting id=2 cascades to rows with mgr=2 → deletes (3,2).',
          'Result: table becomes empty (0 rows remain).',
        ],
        commonMistake: 'Stopping after one hop and leaving (3,2) as an orphan.',
        verification: 'Check inclusion dependency: no surviving mgr references a deleted id.',
      },
    ],
    gatePerspective: {
      patterns: [
        'True/false statements about FK counts, self-references, and NULL allowance in PK vs FK.',
        'Matching DBMS architecture levels (External, Logical, Physical).',
        'Counting cascading deletions across multi-table FK graphs.',
      ],
      traps: [
        'Thinking a foreign key cannot be NULL or cannot reference the same table.',
        'Swapping degree (columns) with cardinality (rows).',
      ],
      combinedTopics: ['Foreign Keys + Relational Algebra Outer Join Equivalences'],
    },
    problemSolvingTechniques: {
      shortcuts: [
        {
          name: 'Referential Graph Tracing',
          method: 'Draw arrows from child → parent; reverse arrows show DELETE CASCADE propagation.',
          whenItFails: 'Watch out for ON DELETE SET NULL, which terminates propagation at depth 1.',
        },
      ],
    },
    conceptSummary: {
      keyDefinitions: [
        'Degree = #columns; Cardinality = #rows.',
        'One PK per relation; unlimited candidate keys and foreign keys.',
      ],
      mustRememberRules: [
        'PK cannot contain NULLs; FKs can contain NULLs unless constrained NOT NULL.',
        'Logical data independence isolates External views from Logical schema changes; Physical data independence isolates Logical schema from Physical storage changes.',
      ],
      quickRevisionNotes: [
        'Self-referencing FK is completely valid (e.g., managerId → empId).',
        'Repeated domains (e.g., two INT columns) still count separately in degree.',
      ],
    },
  },
  {
    topicId: 'relational-algebra',
    order: 3,
    title: 'Relational Algebra',
    shortTitle: 'Relational Algebra',
    officialSyllabusItem: 'Relational algebra (GATE 2027 CS Sec 8)',
    subtopics: [
      'Fundamental operators (σ, Π, ×, ∪, −, ρ)',
      'Derived operators (∩, ⋈, θ-join, natural join, LOJ/ROJ/FOJ, ÷)',
      'Self-join idioms for max/min/counting (≥k)',
      'Algebraic equivalences, FK pushdown & selectivity estimation',
    ],
    priority: 'VERY HIGH PRIORITY',
    conceptualDifficulty: 'Moderate',
    recommendedPatterns: [
      'Always deduplicate intermediate sets after Π (pure RA uses set semantics).',
      'Disprove bogus equivalences using a 1-row counterexample.',
    ],
    frequentlyTested: [
      'Division operator & primitive expansion',
      'Outer join vs inner join selection pushdown with FKs',
      'Self-join idioms & minimum cross-products for ≥k counting',
      'Set difference cardinality tracing & selectivity estimation',
    ],
    conceptIntro: {
      what: 'Relational Algebra (RA) is a procedural query language where each operator consumes one or two relations (sets of tuples) and outputs a new relation.',
      why: 'Database query optimizers translate declarative SQL into RA trees so they can algebraically rewrite slow plans (e.g., pushing filters down) into fast ones.',
      problemSolved: 'Gives a closed, composable, mathematically verifiable language for manipulating sets of tuples.',
      importance: 'One of the highest-yield topics in GATE CS because questions test precise logical tracing, edge cases, and equivalence.',
      realWorldUse: 'Every SQL optimizer’s logical execution plan (SeqScan, HashJoin, Filter, Project).',
    },
    fundamentals: {
      summary: 'Six primitive operators (σ, Π, ×, ∪, −, ρ) generate the entire core language; joins, intersection, and division are syntactic abbreviations.',
      definitions: [
        { term: 'Selection (σ_p(R))', meaning: 'Horizontal filter keeping tuples satisfying predicate p; preserves degree.' },
        { term: 'Projection (Π_L(R))', meaning: 'Vertical filter keeping listed columns L and eliminating duplicate rows.' },
        { term: 'Natural Join (R ⋈ S)', meaning: 'Equijoin on all common attribute names, projecting out duplicate join columns.' },
        { term: 'Division (R ÷ S)', meaning: 'Finds tuples of X in R(X, Y) paired with EVERY tuple y in S(Y).' },
      ],
      comparisonTable: {
        caption: 'Primitive vs Derived Operators',
        headers: ['Operator', 'Derived Formula', 'Key Edge Case'],
        rows: [
          ['R ∩ S', 'R − (R − S)', 'Requires union-compatibility'],
          ['R ⋈_p S', 'σ_p(R × S)', 'Size between 0 and |R|·|S|'],
          ['R(X,Y) ÷ S(Y)', 'Π_X(R) − Π_X((Π_X(R) × S) − R)', 'If S = ∅, returns Π_X(R) (vacuous truth)'],
        ],
      },
    },
    mathFoundation: {
      overview: 'Algebraic rewrite rules depend heavily on whether the operator preserves unmatched rows or enforces referential integrity.',
      rules: [
        {
          name: 'Selection Pushdown (Inner Join)',
          formal: 'σ_{p}(R ⋈ S) ≡ R ⋈ σ_{p}(S)   [when p uses only attrs of S]',
          whyItWorks: 'Non-matching rows are discarded by inner join anyway, so discarding them earlier preserves the output set.',
        },
        {
          name: 'Left Outer Join Pushdown Trap',
          formal: 'σ_{p}(R ⟕ S) ≢ R ⟕ σ_{p}(S)   [when p uses attrs of S]',
          whyItWorks: 'Filtering S before ⟕ retains R rows that failed p, padding S attributes with NULL instead of removing the row.',
        },
        {
          name: 'Threshold Counting without Aggregation',
          formal: 'Count ≥ k requires k copies ⇒ k − 1 binary × operators',
          whyItWorks: 'Each cross product appends one more witness tuple allowing pairwise distinctness checks.',
        },
      ],
      formulas: [
        { label: 'Join Cardinality Range (FK r.B → s.B)', expression: '|r ⋈ s| = |r| (no NULLs)', note: 'Every r tuple matches exactly one s tuple.' },
        { label: 'Independent Disjunction Selectivity', expression: 'P(A ∨ B) = P(A) + P(B) − P(A)P(B)', note: 'Inclusion-exclusion avoids double-counting overlap.' },
      ],
    },
    workedExamples: [
      {
        title: 'Minimum Cross Products for "At Least 3"',
        difficulty: 'Moderate',
        question: 'On Person(pid, city), find cities with ≥3 distinct residents using only σ, Π, ×, ρ.',
        conceptInvolved: 'Threshold counting in basic RA.',
        steps: [
          'Create 3 aliases: P1 = ρ_{p1,c1}(Person), P2 = ρ_{p2,c2}(Person), P3 = ρ_{p3,c3}(Person).',
          'Compute P1 × P2 × P3 (uses 2 binary × operators).',
          'Apply σ_{c1=c2 ∧ c2=c3 ∧ p1≠p2 ∧ p2≠p3 ∧ p1≠p3}, then Π_{c1}.',
        ],
        commonMistake: 'Reporting 3 cross products (confusing number of copies with number of binary operators).',
        verification: 'Test a city with 2 residents: no triple has all 3 pids pairwise distinct → excluded.',
      },
      {
        title: 'Finding the Maximum Without Aggregates',
        difficulty: 'Easy',
        question: 'Express employees with the maximum age from empAge(empNo, age).',
        conceptInvolved: 'Self-join + set difference idiom.',
        steps: [
          'First find employees who are NOT maximum: those with some strictly older employee → Π_{empNo}(empAge ⋈_{age < age1} ρ_{e1,age1}(empAge)).',
          'Subtract that set from Π_{empNo}(empAge).',
        ],
        commonMistake: 'Stopping after step 1 — the self-join alone yields non-maximal employees (not maximal!).',
        verification: 'Test ages {20, 30}: step 1 returns {20}; subtracting from {20, 30} leaves {30}.',
      },
    ],
    gatePerspective: {
      patterns: [
        'Identifying which expression is NOT equivalent to a query containing ⟕ / ⋈ and a foreign key.',
        'Recognizing exact division vs using own relation as divisor.',
        'Tracing small table instances through ⋈, σ, Π, −.',
      ],
      traps: [
        'Forgetting set deduplication after Π in pure RA.',
        'Using ⋈_{age > age1} and reading it as "minimum" instead of "NOT minimum".',
      ],
      combinedTopics: ['RA ↔ TRC ↔ SQL', 'RA Outer Joins + Foreign Keys'],
    },
    problemSolvingTechniques: {
      shortcuts: [
        {
          name: '1-Tuple Counterexample Method',
          method: 'To check if E1 ≡ E2 involving outer joins, pick r={(1,10)} and s={(10,20)} where B=10 fails predicate B<5.',
          whenItFails: 'Only disproves false equivalences; true equivalences require logical proof.',
        },
      ],
    },
    conceptSummary: {
      keyDefinitions: [
        'RA uses set semantics (no duplicate rows).',
        'Operators σ, Π, ×, ∪, −, ρ are relationally complete.',
      ],
      mustRememberRules: [
        'k − 1 cross products needed for "at least k".',
        'σ_{p(S)} never commutes safely inside the nullable right side of R ⟕ S.',
        'Division divisor must be the master set (e.g., Brand), not the mapping table (Own).',
      ],
      quickRevisionNotes: [
        'All-except-min = Π_e(E ⋈_{age>age1} E1). Min = Π_e(E) − All-except-min.',
        'If R and S share NO common attribute, R ⋈ S = R × S.',
      ],
    },
    interactiveLab: 'ra-sql-lab',
  },
  {
    topicId: 'trc',
    order: 4,
    title: 'Tuple Relational Calculus (TRC)',
    shortTitle: 'Tuple Calculus',
    officialSyllabusItem: 'Tuple calculus (GATE 2027 CS Sec 8)',
    subtopics: [
      'Free vs bound tuple variables & predicates',
      'Existential (∃) and universal (∀) quantifier idioms',
      'Domain-independent / safe TRC queries',
      'Translating between TRC, DRC, and Relational Algebra',
    ],
    priority: 'MEDIUM PRIORITY',
    conceptualDifficulty: 'Moderate',
    recommendedPatterns: [
      'Always pair ∃ with ∧ and ∀ with →.',
      'Check positional attribute bindings carefully when translating to RA.',
    ],
    frequentlyTested: [
      'Choosing the correct quantifier + connective combination',
      'Translating existential DRC/TRC expressions to RA join-project',
    ],
    conceptIntro: {
      what: 'Tuple Relational Calculus is a declarative, non-procedural query language grounded in first-order predicate logic: { t | P(t) }.',
      why: 'Lets you specify the exact logical property qualifying tuples belong to, without prescribing loops or join ordering.',
      problemSolved: 'Provides the formal logical foundation underlying SQL’s WHERE, EXISTS, and NOT EXISTS constructs.',
      importance: 'Regularly tested in recent GATE papers (2025 CS-1 Q.39, 2026 CS-1 Q.43) for quantifier accuracy and RA translation.',
      realWorldUse: 'Declarative query specification and formal verification of SQL equivalence.',
    },
    fundamentals: {
      summary: 'A TRC query binds an output tuple variable t to range predicates and logical formulas P(t) containing ∧, ∨, ¬, ∃, and ∀.',
      definitions: [
        { term: 'Free Variable', meaning: 'Variable not bound by any ∃ or ∀; defines the output tuple.' },
        { term: 'Safe Query', meaning: 'Guaranteed to return a finite set of tuples drawn strictly from the database’s active domain.' },
        { term: 'Domain Relational Calculus (DRC)', meaning: 'Sibling notation where variables range over scalar attribute values rather than whole tuples: {<u, v> | ...}.' },
      ],
    },
    mathFoundation: {
      overview: 'Safety and quantifier duality follow standard first-order logic identities.',
      rules: [
        {
          name: 'Quantifier Duality',
          formal: '∀s ∈ R (P(s) → Q(s))  ≡  ¬∃s ∈ R (P(s) ∧ ¬Q(s))',
          whyItWorks: 'Saying "every R satisfying P also satisfies Q" means "no R satisfies P while failing Q" — the exact blueprint for SQL NOT EXISTS.',
        },
        {
          name: 'Existential Conjunction Rule',
          formal: '∃s ∈ S (t.fk = s.pk ∧ cond(s))',
          whyItWorks: 'Both the join match and condition must hold on the *same* witness tuple s. Using ∨ splits the witness and breaks filtering.',
        },
      ],
    },
    workedExamples: [
      {
        title: 'Translating DRC to Relational Algebra',
        difficulty: 'Moderate',
        question: 'Translate { <u> | ∃v ∃w (<u, v> ∈ R(P, Q) ∧ <v, w> ∈ S(X, Y)) } into RA.',
        conceptInvolved: 'Positional variable matching.',
        steps: [
          'Match u → R.P, v → R.Q and S.X, w → S.Y.',
          'Shared variable v produces join condition R.Q = S.X.',
          'Free output variable u produces projection Π_P.',
          'Result: Π_P(R ⋈_{R.Q=S.X} S).',
        ],
        commonMistake: 'Projecting the join column Q or X instead of the free variable u (P).',
        verification: 'Check schema arity: output {<u>} has 1 attribute corresponding to R.P.',
      },
    ],
    gatePerspective: {
      patterns: [
        'Spotting swapped ∧ vs ∨ inside ∃, or swapped ∧ vs → inside ∀.',
        'Translating positional calculus variables to renamed RA join-project expressions.',
      ],
      traps: [
        'Unsafe negation { t | ¬(t ∈ Student) } evaluates over an infinite universe.',
        'Omitting parentheses around disjunctions next to conjunctions.',
      ],
      combinedTopics: ['TRC ↔ RA ↔ SQL NOT EXISTS'],
    },
    problemSolvingTechniques: {
      shortcuts: [
        {
          name: 'Witness Scan',
          method: 'Immediately eliminate any option pairing ∃ with ∨ or ∀ with ∧ before reading column names.',
          whenItFails: 'Check carefully if ¬ appears outside parentheses (De Morgan can flip ∧ to ∨ inside ¬(...)).',
        },
      ],
    },
    conceptSummary: {
      keyDefinitions: [
        'TRC ranges over tuples; DRC ranges over scalar attribute values.',
        'Safe TRC has the exact same expressive power as basic Relational Algebra.',
      ],
      mustRememberRules: [
        '∃ pairs with ∧.',
        '∀ pairs with → (which equals ¬∃(... ∧ ¬...)).',
      ],
      quickRevisionNotes: [
        'Verify every free variable is constrained to a finite relation.',
        'Match variable positions left-to-right before writing RA joins.',
      ],
    },
  },
  {
    topicId: 'sql',
    order: 5,
    title: 'Structured Query Language (SQL)',
    shortTitle: 'SQL',
    officialSyllabusItem: 'SQL (GATE 2027 CS Sec 8)',
    subtopics: [
      'Bag (multiset) semantics vs DISTINCT',
      'INNER, LEFT/RIGHT/FULL OUTER, NATURAL & implicit cross joins',
      'GROUP BY, HAVING, WHERE & aggregate functions with NULLs',
      'Correlated vs uncorrelated subqueries, EXISTS, EXCEPT & ALL/ANY',
    ],
    priority: 'VERY HIGH PRIORITY',
    conceptualDifficulty: 'Moderate',
    recommendedPatterns: [
      'Follow SQL logical execution order: FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY.',
      'Check for missing join predicates in comma-separated FROM clauses immediately.',
    ],
    frequentlyTested: [
      'GROUP BY cardinality with implicit Cartesian product',
      'Outer join superset relationships',
      'Universal quantification via NOT EXISTS + EXCEPT',
      'Uncorrelated vs correlated subquery scope rules & NULL handling',
    ],
    conceptIntro: {
      what: 'SQL is the industry-standard declarative query language extending relational algebra with bag (duplicate-preserving) semantics, NULL three-valued logic, aggregation, and DML/DDL.',
      why: 'Real analytical workloads need SUM/AVG/COUNT, outer joins for unmatched entities, and duplicate retention unless explicitly removed.',
      problemSolved: 'Bridges relational mathematics with practical business reporting and transactional data modification.',
      importance: 'Consistently contributes both 1-mark conceptual and 2-mark row-tracing NAT questions across nearly every recent GATE paper.',
      realWorldUse: 'Transactional APIs, dashboards, ETL pipelines, and relational reporting.',
    },
    fundamentals: {
      summary: 'Execute SQL logically from FROM inward — never top-to-bottom from SELECT.',
      definitions: [
        { term: 'Bag Semantics', meaning: 'SQL SELECT preserves duplicate rows by default; DISTINCT removes them.' },
        { term: 'Three-Valued Logic', meaning: 'Comparisons with NULL evaluate to UNKNOWN; WHERE drops both FALSE and UNKNOWN.' },
        { term: 'Uncorrelated Subquery', meaning: 'Runs once independently with NO access to the outer query’s WHERE filter.' },
      ],
      comparisonTable: {
        caption: 'Aggregate Behavior with NULL Values',
        headers: ['Expression', 'Ignores NULL?', 'Result on All-NULL Column'],
        rows: [
          ['COUNT(*)', 'No (counts rows)', 'Row count (≥ 0)'],
          ['COUNT(col)', 'Yes', '0'],
          ['SUM(col) / AVG(col) / MIN / MAX', 'Yes', 'NULL'],
        ],
      },
    },
    mathFoundation: {
      overview: 'SQL joins obey strict inclusion ordering, and division translates cleanly to double negation.',
      rules: [
        {
          name: 'Outer Join Inclusion Hierarchy',
          formal: '(R ⋈ S) ⊆ (R ⟕ S) ⊆ (R ⟗ S)  and  (R ⋈ S) ⊆ (R ⟖ S) ⊆ (R ⟗ S)',
          whyItWorks: 'FULL OUTER JOIN outputs every matched row plus every unmatched row from both left and right sides.',
        },
        {
          name: 'SQL Division Pattern',
          formal: 'A ⊆ B  ⇔  ¬∃ x (x ∈ A ∧ x ∉ B)  ⇔  NOT EXISTS (A EXCEPT B)',
          whyItWorks: 'Set difference removes everything present in B; emptiness guarantees every item of A was covered.',
        },
      ],
    },
    workedExamples: [
      {
        title: 'Missing Join Predicate with GROUP BY',
        difficulty: 'Moderate',
        question: 'Student has 5 distinct names; Performance has 5 rows with Marks > 84. Query: SELECT S.name, SUM(P.Marks) FROM Student S, Performance P WHERE P.Marks > 84 GROUP BY S.name. How many rows?',
        conceptInvolved: 'Implicit Cartesian product.',
        steps: [
          'FROM S, P with no S.roll = P.roll produces a cross product.',
          'WHERE keeps all 5 × 5 = 25 combined rows.',
          'GROUP BY S.name collapses into 5 groups (one per distinct student name).',
        ],
        commonMistake: 'Mentally inserting S.roll = P.roll and counting only students who scored >84.',
        verification: 'Check WHERE clause word by word for an equijoin condition.',
      },
      {
        title: 'Correlated NOT IN vs NOT EXISTS with NULLs',
        difficulty: 'Hard',
        question: 'If subquery S returns {10, NULL}, what does WHERE x NOT IN (SELECT y FROM S) return for x = 5?',
        conceptInvolved: 'Three-valued logic with NOT IN.',
        steps: [
          'Expand: (5 ≠ 10) AND (5 ≠ NULL) = TRUE AND UNKNOWN = UNKNOWN.',
          'WHERE discards UNKNOWN rows → returns EMPTY SET (0 rows)!',
        ],
        commonMistake: 'Assuming 5 is returned because 5 ≠ 10.',
        verification: 'Always prefer NOT EXISTS when nullable columns appear in subqueries.',
      },
    ],
    gatePerspective: {
      patterns: [
        'Missing join predicates in comma-separated FROM clauses.',
        'Equivalent SQL forms (EXISTS vs COUNT(*) > 0 vs NATURAL JOIN).',
        'Uncorrelated inner AVG/MAX ignoring outer WHERE clauses.',
        'SQL division queries using NOT EXISTS (... EXCEPT ...).',
      ],
      traps: [
        'Assuming SELECT deduplicates like RA projection Π.',
        'Forgetting NOT IN collapses to empty output if the inner set contains even one NULL.',
        'Writing invalid keywords like SIZEOF or putting aggregates inside WHERE.',
      ],
      combinedTopics: ['SQL ↔ RA ↔ TRC', 'SQL Joins + Referential Integrity'],
    },
    problemSolvingTechniques: {
      shortcuts: [
        {
          name: 'Execution Pipeline Checklist',
          method: 'Always trace: (1) FROM joins, (2) WHERE row filter, (3) GROUP BY buckets, (4) HAVING bucket filter, (5) SELECT expressions, (6) DISTINCT.',
          whenItFails: 'Do not forget correlated subqueries re-evaluate per outer row during step (2) or (4).',
        },
      ],
    },
    conceptSummary: {
      keyDefinitions: [
        'SQL returns bags (multisets) unless DISTINCT is specified.',
        'FULL OUTER JOIN is always a superset of INNER, LEFT, and RIGHT joins.',
      ],
      mustRememberRules: [
        'WHERE filters rows before grouping; HAVING filters groups after grouping.',
        'Subquery scopes never inherit the outer WHERE clause automatically.',
        'NOT EXISTS (A EXCEPT B) implements relational division (A ⊆ B).',
      ],
      quickRevisionNotes: [
        'COUNT(*) counts NULLs; COUNT(col) skips NULLs.',
        'NATURAL JOIN matches ALL identically named columns — check schema names carefully.',
      ],
    },
    interactiveLab: 'ra-sql-lab',
  },
];
