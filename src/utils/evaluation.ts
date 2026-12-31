import { PracticeQuestion, ProgressState, TopicId } from '../types/dbms';

export interface EvaluationResult {
  isCorrect: boolean;
  formattedUserAnswer: string;
  feedback: string;
}

export function evaluatePracticeAnswer(
  question: PracticeQuestion,
  selectedOptions: ('A' | 'B' | 'C' | 'D')[],
  natInput: string
): EvaluationResult {
  if (question.type === 'MCQ') {
    if (selectedOptions.length === 0) {
      return { isCorrect: false, formattedUserAnswer: '(no answer)', feedback: 'Select one option before submitting.' };
    }
    const chosen = selectedOptions[0];
    const expected = question.expectedOptions?.[0];
    const isCorrect = chosen === expected;
    return {
      isCorrect,
      formattedUserAnswer: chosen,
      feedback: isCorrect
        ? `Correct — Option ${expected} matches the required reasoning.`
        : `Incorrect — You selected ${chosen}, while the correct option is ${expected}.`,
    };
  }

  if (question.type === 'MSQ') {
    if (selectedOptions.length === 0) {
      return { isCorrect: false, formattedUserAnswer: '(no answer)', feedback: 'Select one or more options before submitting.' };
    }
    const normUser = [...new Set(selectedOptions)].sort().join(';');
    const normExpected = [...(question.expectedOptions ?? [])].sort().join(';');
    const isCorrect = normUser === normExpected;
    return {
      isCorrect,
      formattedUserAnswer: normUser.replace(/;/g, ', '),
      feedback: isCorrect
        ? `Correct — All and only options (${normExpected.replace(/;/g, ', ')}) hold.`
        : `Incorrect — MSQ requires the exact set (${normExpected.replace(/;/g, ', ')}), with no partial credit.`,
    };
  }

  // NAT
  const cleaned = natInput.trim();
  const numeric = Number(cleaned);
  if (!cleaned || Number.isNaN(numeric)) {
    return { isCorrect: false, formattedUserAnswer: cleaned || '(no answer)', feedback: 'Enter a valid numeric value.' };
  }
  const range = question.natRange;
  const isCorrect = range ? numeric >= range.min && numeric <= range.max : false;
  return {
    isCorrect,
    formattedUserAnswer: cleaned,
    feedback: isCorrect
      ? `Correct — ${cleaned} lies within the accepted range (${question.correctDisplay}).`
      : `Incorrect — You entered ${cleaned}; expected ${question.correctDisplay}.`,
  };
}

export const ALL_TOPIC_IDS: TopicId[] = [
  'er-model',
  'relational-model',
  'relational-algebra',
  'trc',
  'sql',
  'fds-normalization',
  'file-org-indexing',
  'transactions',
  'concurrency-control',
];

export const DEFAULT_PROGRESS_STATE: ProgressState = {
  mastery: {
    'er-model': 'Not Started',
    'relational-model': 'Not Started',
    'relational-algebra': 'Not Started',
    'trc': 'Not Started',
    'sql': 'Not Started',
    'fds-normalization': 'Not Started',
    'file-org-indexing': 'Not Started',
    'transactions': 'Not Started',
    'concurrency-control': 'Not Started',
  },
  attempts: {},
  checkedRevisions: [],
  mistakes: [],
};

export const STORAGE_KEY = 'gate_dbms_studio_progress_v1';

export function loadProgressState(): ProgressState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      mastery: { ...DEFAULT_PROGRESS_STATE.mastery, ...(parsed.mastery ?? {}) },
      attempts: parsed.attempts ?? {},
      checkedRevisions: Array.isArray(parsed.checkedRevisions) ? parsed.checkedRevisions : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
    };
  } catch {
    return DEFAULT_PROGRESS_STATE;
  }
}

export function saveProgressState(state: ProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
