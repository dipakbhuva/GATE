import { PyqItem, TopicMasterNote } from '../types/dbms';
import { PYQS_2018_2021 } from './pyqs_2018_2021';
import { PYQS_2022_2026 } from './pyqs_2022_2026';
import { NOTES_PART1 } from './notes_part1';
import { NOTES_PART2 } from './notes_part2';

export const ALL_PYQS: PyqItem[] = [...PYQS_2018_2021, ...PYQS_2022_2026];
export const MASTER_NOTES: TopicMasterNote[] = [...NOTES_PART1, ...NOTES_PART2];

export { PRACTICE_QUESTIONS } from './practiceBank';
export {
  SOURCE_PDFS,
  CONCEPT_NODES,
  CONCEPT_EDGES,
  LINKEDIN_POSTS,
  REVISION_CHECKLIST,
  FORMULA_SHEET,
} from './syllabusAndMap';
