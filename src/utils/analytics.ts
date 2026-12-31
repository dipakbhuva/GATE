import { PracticeQuestion, PyqItem, TopicId, TopicMasterNote } from '../types/dbms';

export interface TopicTrendRow {
  topicId: TopicId;
  topicName: string;
  questionCount: number;
  totalMarks: number;
  oneMarkCount: number;
  twoMarkCount: number;
  mcqCount: number;
  msqCount: number;
  natCount: number;
  years: number[];
  officialKeyCount: number;
  derivedKeyCount: number;
  recentCount2021to2026: number;
  priority: TopicMasterNote['priority'];
}

export interface PaperSummary {
  label: string;
  year: number;
  paper: string;
  provenance: 'official-key' | 'derived-no-key-attached';
  coreCount: number;
  coreMarks: number;
  supplementaryCount: number;
}

export interface DatasetStats {
  totalCoreQuestions: number;
  totalCoreMarks: number;
  totalSupplementary: number;
  officialKeyQuestions: number;
  derivedKeyQuestions: number;
  uniquePapers: number;
  papersWithKeys: number;
  papersWithoutKeys: number;
  mcqCount: number;
  msqCount: number;
  natCount: number;
}

export function computeDatasetStats(pyqs: PyqItem[]): DatasetStats {
  const core = pyqs.filter((q) => !q.isSupplementary);
  const supp = pyqs.filter((q) => q.isSupplementary);
  const paperMap = new Map<string, PyqItem['provenance']>();

  for (const q of core) {
    paperMap.set(`${q.year} ${q.paper}`, q.provenance);
  }

  let papersWithKeys = 0;
  let papersWithoutKeys = 0;
  for (const prov of paperMap.values()) {
    if (prov === 'official-key') papersWithKeys++;
    else papersWithoutKeys++;
  }

  return {
    totalCoreQuestions: core.length,
    totalCoreMarks: core.reduce((sum, q) => sum + q.marks, 0),
    totalSupplementary: supp.length,
    officialKeyQuestions: core.filter((q) => q.provenance === 'official-key').length,
    derivedKeyQuestions: core.filter((q) => q.provenance === 'derived-no-key-attached').length,
    uniquePapers: paperMap.size,
    papersWithKeys,
    papersWithoutKeys,
    mcqCount: core.filter((q) => q.type === 'MCQ').length,
    msqCount: core.filter((q) => q.type === 'MSQ').length,
    natCount: core.filter((q) => q.type === 'NAT').length,
  };
}

export function computePaperSummaries(pyqs: PyqItem[]): PaperSummary[] {
  const map = new Map<string, PaperSummary>();

  for (const q of pyqs) {
    const label = `${q.year} ${q.paper}`;
    const existing = map.get(label) ?? {
      label,
      year: q.year,
      paper: q.paper,
      provenance: q.provenance,
      coreCount: 0,
      coreMarks: 0,
      supplementaryCount: 0,
    };

    if (q.isSupplementary) {
      existing.supplementaryCount += 1;
    } else {
      existing.coreCount += 1;
      existing.coreMarks += q.marks;
    }
    map.set(label, existing);
  }

  return Array.from(map.values()).sort(
    (a, b) => a.year - b.year || a.paper.localeCompare(b.paper)
  );
}

export function computeTopicTrends(
  pyqs: PyqItem[],
  topics: { topicId: TopicId; title: string; priority: TopicMasterNote['priority'] }[]
): TopicTrendRow[] {
  const core = pyqs.filter((q) => !q.isSupplementary);

  return topics.map((t) => {
    const items = core.filter((q) => q.topicId === t.topicId);
    const years = Array.from(new Set(items.map((q) => q.year))).sort((a, b) => a - b);

    return {
      topicId: t.topicId,
      topicName: t.title,
      questionCount: items.length,
      totalMarks: items.reduce((s, q) => s + q.marks, 0),
      oneMarkCount: items.filter((q) => q.marks === 1).length,
      twoMarkCount: items.filter((q) => q.marks === 2).length,
      mcqCount: items.filter((q) => q.type === 'MCQ').length,
      msqCount: items.filter((q) => q.type === 'MSQ').length,
      natCount: items.filter((q) => q.type === 'NAT').length,
      years,
      officialKeyCount: items.filter((q) => q.provenance === 'official-key').length,
      derivedKeyCount: items.filter((q) => q.provenance === 'derived-no-key-attached').length,
      recentCount2021to2026: items.filter((q) => q.year >= 2021).length,
      priority: t.priority,
    };
  });
}

export function computeWeakTopics(
  questions: PracticeQuestion[],
  attempts: Record<string, { isCorrect: boolean }>
): { topicId: TopicId; attempted: number; correct: number; accuracyPct: number }[] {
  const map = new Map<TopicId, { attempted: number; correct: number }>();

  for (const q of questions) {
    const att = attempts[q.id];
    if (!att) continue;
    const prev = map.get(q.topicId) ?? { attempted: 0, correct: 0 };
    prev.attempted += 1;
    if (att.isCorrect) prev.correct += 1;
    map.set(q.topicId, prev);
  }

  return Array.from(map.entries())
    .map(([topicId, stats]) => ({
      topicId,
      attempted: stats.attempted,
      correct: stats.correct,
      accuracyPct: Math.round((stats.correct / stats.attempted) * 100),
    }))
    .sort((a, b) => a.accuracyPct - b.accuracyPct || b.attempted - a.attempted);
}
