export type TopicId =
  | 'er-model'
  | 'relational-model'
  | 'relational-algebra'
  | 'trc'
  | 'sql'
  | 'fds-normalization'
  | 'file-org-indexing'
  | 'transactions'
  | 'concurrency-control';

export type QuestionType = 'MCQ' | 'MSQ' | 'NAT';

export type QuestionSourceTag = 'A' | 'B' | 'C' | 'D';

export type AnswerKeyProvenance = 'official-key' | 'derived-no-key-attached';

export type PriorityLevel =
  | 'VERY HIGH PRIORITY'
  | 'HIGH PRIORITY'
  | 'MEDIUM PRIORITY'
  | 'FOUNDATIONAL / LOWER PRIORITY';

export type MasteryStatus =
  | 'Not Started'
  | 'Learning'
  | 'Practising'
  | 'Conceptually Strong'
  | 'GATE Ready';

export type AppView =
  | 'overview'
  | 'pyqs'
  | 'notes'
  | 'practice'
  | 'revision'
  | 'diagnostic';

export interface QuestionOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface PyqItem {
  id: string;
  year: number;
  paper: string; // e.g. 'CS', 'CS Set-2', 'CS-1', 'CS-2'
  questionNo: string; // e.g. 'Q.11'
  marks: 1 | 2;
  type: QuestionType;
  topicId: TopicId;
  subtopic: string;
  sourceTag: 'A' | 'B';
  provenance: AnswerKeyProvenance;
  isSupplementary?: boolean;
  supplementaryLabel?: string;
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  prompt: string;
  codeBlock?: string;
  tableData?: {
    caption: string;
    headers: string[];
    rows: string[][];
  }[];
  options?: QuestionOption[];
  correctAnswer: string; // 'A', 'A;C;D', '5', '819 to 820 OR 205 to 205'
  evalAnswer: string[]; // normalized acceptable answers for practice checks
  natRange?: { min: number; max: number }[];
  solutionSteps: string[];
  whyOthersFail: string;
  alternativeMethod?: string;
  examTrap: string;
  conceptTested: string;
}

export interface PracticeQuestion {
  id: string;
  sourceTag: 'C' | 'D';
  level: 1 | 2 | 3 | 4;
  levelLabel: 'Level 1 · Basic' | 'Level 2 · Moderate' | 'Level 3 · Tricky' | 'Level 4 · Exam-Ready';
  topicId: TopicId;
  subtopic: string;
  marks: 1 | 2;
  type: QuestionType;
  prompt: string;
  codeBlock?: string;
  options?: QuestionOption[];
  correctDisplay: string;
  expectedOptions?: ('A' | 'B' | 'C' | 'D')[];
  natRange?: { min: number; max: number };
  solutionSteps: string[];
  incorrectApproaches: string;
  misunderstoodConcept: string;
  inDiagnostic?: boolean;
}

export interface WorkedExample {
  title: string;
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  question: string;
  conceptInvolved: string;
  steps: string[];
  commonMistake: string;
  verification: string;
}

export interface TopicMasterNote {
  topicId: TopicId;
  order: number;
  title: string;
  shortTitle: string;
  officialSyllabusItem: string;
  subtopics: string[];
  priority: PriorityLevel;
  conceptualDifficulty: 'Low' | 'Moderate' | 'High';
  recommendedPatterns: string[];
  frequentlyTested: string[];
  // 8-part pedagogical structure
  conceptIntro: {
    what: string;
    why: string;
    problemSolved: string;
    importance: string;
    realWorldUse: string;
  };
  fundamentals: {
    summary: string;
    definitions: { term: string; meaning: string }[];
    comparisonTable?: {
      caption: string;
      headers: string[];
      rows: string[][];
    };
  };
  mathFoundation: {
    overview: string;
    rules: { name: string; formal: string; whyItWorks: string }[];
    formulas?: { label: string; expression: string; note: string }[];
  };
  workedExamples: WorkedExample[];
  gatePerspective: {
    patterns: string[];
    traps: string[];
    combinedTopics: string[];
  };
  problemSolvingTechniques: {
    shortcuts: { name: string; method: string; whenItFails: string }[];
  };
  conceptSummary: {
    keyDefinitions: string[];
    mustRememberRules: string[];
    quickRevisionNotes: string[];
  };
  interactiveLab?: 'fd-analyzer' | 'btree-calc' | 'schedule-checker' | 'ra-sql-lab';
}

export interface LinkedInPost {
  id: string;
  topicId: TopicId;
  title: string;
  hook: string;
  coreConcept: string;
  visualTable: string;
  miniExample: string;
  gateInsight: string;
  practiceQuestion: string;
  takeaway: string;
  hashtags: string[];
}

export interface ConceptNode {
  id: TopicId;
  label: string;
  x: number;
  y: number;
  group: 'design' | 'query' | 'theory' | 'storage' | 'tx';
  summary: string;
}

export interface ConceptEdge {
  from: TopicId;
  to: TopicId;
  label: string;
  detail: string;
}

export interface MistakeEntry {
  id: string;
  questionId: string;
  sourceLabel: string;
  topicId: TopicId;
  userAnswer: string;
  correctAnswer: string;
  misunderstoodConcept: string;
  timestamp: string;
  resolved: boolean;
}

export interface AttemptRecord {
  questionId: string;
  isCorrect: boolean;
  userAnswer: string;
  timestamp: string;
}

export interface ProgressState {
  mastery: Record<TopicId, MasteryStatus>;
  attempts: Record<string, AttemptRecord>;
  checkedRevisions: string[];
  mistakes: MistakeEntry[];
}
