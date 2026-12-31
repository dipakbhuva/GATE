import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeSchema,
  analyzeSchedule,
  calculateBPlusTree,
  computeAttributeClosure,
  parseFds,
} from './dbmsEngine';
import { evaluatePracticeAnswer } from './evaluation';
import { PracticeQuestion } from '../types/dbms';

test('FD closure and candidate keys match GATE 2022 CS Q.31', () => {
  const res = analyzeSchema('A, B, C, D, E', 'AB->C; BC->D; C->E');
  assert.equal(res.error, undefined);
  assert.deepEqual(res.candidateKeys, [['A', 'B']]);
  assert.equal(res.superkeyCount, 8);
  assert.equal(res.normalForm, '2NF');
});

test('FD normal form accurately detects 2NF when no partial dependency exists', () => {
  // R(A,B,C,D,E) with AB->C; BC->D; C->E: unique CK is AB; non-prime C,D,E. No FD has proper subset {A} or {B} on LHS -> 2NF, not 3NF.
  const res = analyzeSchema('A,B,C,D,E', 'AB->C; BC->D; C->E');
  assert.equal(res.normalForm, '2NF');
});

test('FD normal form detects 3NF but not BCNF (GATE 2018 CS Q.42 Schema II)', () => {
  const res = analyzeSchema('R, C, E', 'RC->E; E->R');
  assert.equal(res.normalForm, '3NF');
  assert.equal(res.candidateKeys.length, 2);
  assert.deepEqual(res.primeAttributes, ['C', 'E', 'R']);
});

test('FD superkey count matches GATE 2026 CS-1 Q.65', () => {
  const res = analyzeSchema('A, B, C, D', 'AB->CD; AC->BD; B->C; C->B');
  assert.equal(res.candidateKeys.length, 2);
  assert.equal(res.superkeyCount, 6);
});

test('Attribute closure computes transitive closure accurately', () => {
  const fds = parseFds('PQ->X; P->YX; Q->Y; Y->ZW', ['P', 'Q', 'S', 'T', 'X', 'Y', 'Z', 'W']);
  assert.deepEqual(computeAttributeClosure(['P'], fds), ['P', 'W', 'X', 'Y', 'Z']);
});

test('B+ tree calculator matches GATE 2020 CS Q.54', () => {
  const res = calculateBPlusTree({
    blockSizeBytes: 4096,
    keySizeBytes: 12,
    blockPtrBytes: 8,
    recordPtrBytes: 8,
    numRecords: 1000000,
    recordsPerBlock: 1,
  });
  assert.equal(res.internalOrderP, 205);
  assert.equal(res.leafMaxEntries, 204);
  assert.equal(res.treeHeightNodes, 3);
  assert.equal(res.minDiskAccessesWithData, 4);
});

test('Primary index binary search matches GATE 2023 CS Q.62', () => {
  const res = calculateBPlusTree({
    blockSizeBytes: 1024,
    keySizeBytes: 15,
    blockPtrBytes: 5,
    recordPtrBytes: 5,
    numRecords: 25000,
    recordsPerBlock: 10,
  });
  assert.equal(res.dataBlocks, 2500);
  assert.equal(res.primaryIndexBlocks, 50);
  assert.equal(res.primaryBinarySearchAccesses, 6);
});

test('Schedule analyzer detects conflict serializable order (GATE 2022 CS Q.39)', () => {
  const res = analyzeSchedule('R4(x) R2(x) R3(x) R1(y) W1(y) W2(x) W3(y) R4(y)');
  assert.equal(res.isConflictSerializable, true);
  assert.deepEqual(res.serialOrder, ['T1', 'T3', 'T4', 'T2']);
});

test('Schedule analyzer detects cycle (GATE 2021 CS-1 Q.32 S1)', () => {
  const res = analyzeSchedule('r1(x) r1(y) r2(x) r2(y) w2(y) w1(x)');
  assert.equal(res.isConflictSerializable, false);
  assert.ok(res.cycle.length >= 3);
});

test('Schedule analyzer flags unrecoverable dirty read', () => {
  const res = analyzeSchedule('W1(X) R2(X) C2 C1');
  assert.equal(res.isCascadeless, false);
  assert.equal(res.isRecoverable, false);
  assert.equal(res.dirtyReads.length, 1);
});

test('Practice evaluator enforces exact MSQ set equality and NAT range', () => {
  const msq: PracticeQuestion = {
    id: 'test-msq',
    sourceTag: 'C',
    level: 2,
    levelLabel: 'Level 2 · Moderate',
    topicId: 'fds-normalization',
    subtopic: '3NF',
    marks: 2,
    type: 'MSQ',
    prompt: 'Sample MSQ',
    correctDisplay: 'A; C',
    expectedOptions: ['A', 'C'],
    solutionSteps: [],
    incorrectApproaches: '',
    misunderstoodConcept: '',
  };
  assert.equal(evaluatePracticeAnswer(msq, ['C', 'A'], '').isCorrect, true);
  assert.equal(evaluatePracticeAnswer(msq, ['A'], '').isCorrect, false);

  const nat: PracticeQuestion = {
    ...msq,
    id: 'test-nat',
    type: 'NAT',
    correctDisplay: '6 to 6',
    natRange: { min: 6, max: 6 },
  };
  assert.equal(evaluatePracticeAnswer(nat, [], '6').isCorrect, true);
  assert.equal(evaluatePracticeAnswer(nat, [], '7').isCorrect, false);
});
