import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QuizCategory, QuizQuestion } from '@/types/xroad';
import { QUIZ_QUESTIONS } from '@/data/quiz';

export type QuizMode = 'practice' | 'exam';

interface QuizAnswer {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
}

interface QuizState {
  status: 'idle' | 'active' | 'finished';
  quizMode: QuizMode;
  categoryFilter: QuizCategory | 'all';
  sessionQuestions: QuizQuestion[];
  currentIndex: number;
  answers: Record<string, QuizAnswer>;
  timeRemainingSec: number;

  // Persisted stats
  bestScorePercent: number;
  totalAttempts: number;
  lastScorePercent: number | null;

  // Actions
  startQuiz: (mode: QuizMode, category: QuizCategory | 'all') => void;
  submitAnswer: (questionId: string, optionId: string) => void;
  nextQuestion: () => void;
  finishQuiz: () => void;
  resetToLobby: () => void;
  tickTimer: () => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      status: 'idle',
      quizMode: 'practice',
      categoryFilter: 'all',
      sessionQuestions: [],
      currentIndex: 0,
      answers: {},
      timeRemainingSec: 600,

      bestScorePercent: 0,
      totalAttempts: 0,
      lastScorePercent: null,

      startQuiz: (quizMode, categoryFilter) => {
        const pool =
          categoryFilter === 'all'
            ? QUIZ_QUESTIONS
            : QUIZ_QUESTIONS.filter((q) => q.category === categoryFilter);
        const shuffled = shuffleArray(pool);
        const limit = quizMode === 'exam' ? Math.min(12, shuffled.length) : Math.min(10, shuffled.length);

        set({
          status: 'active',
          quizMode,
          categoryFilter,
          sessionQuestions: shuffled.slice(0, limit),
          currentIndex: 0,
          answers: {},
          timeRemainingSec: 600,
        });
      },

      submitAnswer: (questionId, optionId) => {
        const { sessionQuestions, answers } = get();
        if (answers[questionId]) return;
        const question = sessionQuestions.find((q) => q.id === questionId);
        if (!question) return;

        set({
          answers: {
            ...answers,
            [questionId]: {
              questionId,
              selectedOptionId: optionId,
              isCorrect: question.correctOptionId === optionId,
            },
          },
        });
      },

      nextQuestion: () => {
        const { currentIndex, sessionQuestions } = get();
        if (currentIndex + 1 < sessionQuestions.length) {
          set({ currentIndex: currentIndex + 1 });
        } else {
          get().finishQuiz();
        }
      },

      finishQuiz: () => {
        const { sessionQuestions, answers, bestScorePercent, totalAttempts } = get();
        const total = sessionQuestions.length || 1;
        const correct = Object.values(answers).filter((a) => a.isCorrect).length;
        const percent = Math.round((correct / total) * 100);

        set({
          status: 'finished',
          lastScorePercent: percent,
          bestScorePercent: Math.max(bestScorePercent, percent),
          totalAttempts: totalAttempts + 1,
        });
      },

      resetToLobby: () => set({ status: 'idle', answers: {}, currentIndex: 0 }),

      tickTimer: () => {
        const { status, quizMode, timeRemainingSec } = get();
        if (status !== 'active' || quizMode !== 'exam') return;
        if (timeRemainingSec <= 1) {
          set({ timeRemainingSec: 0 });
          get().finishQuiz();
        } else {
          set({ timeRemainingSec: timeRemainingSec - 1 });
        }
      },
    }),
    {
      name: 'xroad-galaxy-quiz-stats',
      partialize: (state) => ({
        bestScorePercent: state.bestScorePercent,
        totalAttempts: state.totalAttempts,
        lastScorePercent: state.lastScorePercent,
      }),
    }
  )
);
