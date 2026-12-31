import { useEffect, useState } from 'react';
import { AppView, MasteryStatus, PracticeQuestion, ProgressState, TopicId } from './types/dbms';
import {
  DEFAULT_PROGRESS_STATE,
  loadProgressState,
  saveProgressState,
} from './utils/evaluation';
import { TopNav } from './components/TopNav';
import { OverviewView } from './components/OverviewView';
import { PyqBankView } from './components/PyqBankView';
import { MasterNotesView } from './components/MasterNotesView';
import { PracticeView } from './components/PracticeView';
import { DiagnosticView } from './components/DiagnosticView';
import { RevisionView } from './components/RevisionView';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [selectedTopicId, setSelectedTopicId] = useState<TopicId>('fds-normalization');
  const [progress, setProgress] = useState<ProgressState>(() => loadProgressState());

  useEffect(() => {
    saveProgressState(progress);
  }, [progress]);

  const navigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTopicNotes = (topicId: TopicId) => {
    setSelectedTopicId(topicId);
    setActiveView('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateMastery = (topicId: TopicId, status: MasteryStatus) => {
    setProgress((prev) => ({
      ...prev,
      mastery: { ...prev.mastery, [topicId]: status },
    }));
  };

  const recordAttempt = (
    question: PracticeQuestion,
    isCorrect: boolean,
    userAnswer: string
  ) => {
    const timestamp = new Date().toISOString();
    setProgress((prev) => {
      const nextAttempts = {
        ...prev.attempts,
        [question.id]: {
          questionId: question.id,
          isCorrect,
          userAnswer,
          timestamp,
        },
      };

      const nextMistakes = [...prev.mistakes];
      if (!isCorrect) {
        const existingIdx = nextMistakes.findIndex((m) => m.questionId === question.id);
        const entry = {
          id: `mistake-${question.id}`,
          questionId: question.id,
          sourceLabel: `${question.subtopic} (${question.type}, ${question.marks}M)`,
          topicId: question.topicId,
          userAnswer,
          correctAnswer: question.correctDisplay,
          misunderstoodConcept: question.misunderstoodConcept,
          timestamp,
          resolved: false,
        };
        if (existingIdx >= 0) nextMistakes[existingIdx] = entry;
        else nextMistakes.unshift(entry);
      }

      return {
        ...prev,
        attempts: nextAttempts,
        mistakes: nextMistakes,
      };
    });
  };

  const toggleChecklist = (itemId: string) => {
    setProgress((prev) => {
      const exists = prev.checkedRevisions.includes(itemId);
      return {
        ...prev,
        checkedRevisions: exists
          ? prev.checkedRevisions.filter((id) => id !== itemId)
          : [...prev.checkedRevisions, itemId],
      };
    });
  };

  const toggleMistakeResolved = (mistakeId: string) => {
    setProgress((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) =>
        m.id === mistakeId ? { ...m, resolved: !m.resolved } : m
      ),
    }));
  };

  const resetProgress = () => {
    setProgress(DEFAULT_PROGRESS_STATE);
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      <TopNav activeView={activeView} onNavigate={navigate} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {activeView === 'overview' && (
          <OverviewView
            mastery={progress.mastery}
            onOpenTopic={openTopicNotes}
            onNavigate={navigate}
          />
        )}

        {activeView === 'pyqs' && (
          <PyqBankView onOpenTopic={openTopicNotes} />
        )}

        {activeView === 'notes' && (
          <MasterNotesView
            selectedTopicId={selectedTopicId}
            onSelectTopic={setSelectedTopicId}
            mastery={progress.mastery}
            onUpdateMastery={updateMastery}
          />
        )}

        {activeView === 'practice' && (
          <PracticeView
            attempts={progress.attempts}
            onRecordAttempt={recordAttempt}
            onOpenTopic={openTopicNotes}
          />
        )}

        {activeView === 'diagnostic' && (
          <DiagnosticView
            onRecordAttempt={recordAttempt}
            onOpenTopic={openTopicNotes}
          />
        )}

        {activeView === 'revision' && (
          <RevisionView
            progress={progress}
            onUpdateMastery={updateMastery}
            onToggleChecklist={toggleChecklist}
            onToggleMistakeResolved={toggleMistakeResolved}
            onResetProgress={resetProgress}
            onOpenTopic={openTopicNotes}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-[#E2E6EC] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[#64748B] sm:px-6 lg:px-8">
          <p>
            GATE DBMS Studio — Aligned to the official GATE 2027 Computer Science syllabus (Section 8).
          </p>
          <p>
            Progress, checklists &amp; mistake logs persist locally in your browser.
          </p>
        </div>
      </footer>
    </div>
  );
}
