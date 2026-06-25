// Global, localStorage-persisted study state: spaced-repetition card boxes,
// per-question quiz stats, quiz/exam history, daily mastery snapshots, streak
// and theme. All progress survives reloads and works fully offline.

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import { topics } from '@/data/content'
import { overallMastery } from '@/lib/mastery'
import { schedule, type CardSrs, type Grade, type ProgressData, type QuestionStat } from '@/lib/srs'
import { dayKey, isYesterday } from '@/lib/date'

export type Theme = 'light' | 'dark'

export type QuizRecord = {
  id: string
  topicId: string
  correct: number
  total: number
  date: number
}

export type ExamRecord = {
  id: string
  correct: number
  total: number
  date: number
  durationSec: number
  perTopic: Record<string, { correct: number; total: number }>
}

export type MasterySnapshot = { day: string; overall: number }

export type Streak = { current: number; longest: number; lastDay: string | null }

type PersistedState = {
  cards: Record<string, CardSrs>
  questions: Record<string, QuestionStat>
  quizHistory: QuizRecord[]
  examHistory: ExamRecord[]
  masteryHistory: MasterySnapshot[]
  streak: Streak
  totalReviews: number
  theme: Theme
}

type Actions = {
  gradeCard: (cardId: string, grade: Grade) => void
  answerQuestion: (questionId: string, correct: boolean) => void
  recordQuiz: (topicId: string, correct: number, total: number) => void
  recordExam: (rec: Omit<ExamRecord, 'id' | 'date'>) => void
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  resetProgress: () => void
}

export type AppState = PersistedState & Actions

const initialPersisted: PersistedState = {
  cards: {},
  questions: {},
  quizHistory: [],
  examHistory: [],
  masteryHistory: [],
  streak: { current: 0, longest: 0, lastDay: null },
  totalReviews: 0,
  theme: 'light',
}

/** Update streak + daily mastery snapshot for the freshly-changed progress data. */
function touch(state: PersistedState, data: ProgressData, now: number) {
  const today = dayKey(new Date(now))

  let streak = state.streak
  if (streak.lastDay !== today) {
    const current = streak.lastDay && isYesterday(streak.lastDay, today) ? streak.current + 1 : 1
    streak = { current, longest: Math.max(streak.longest, current), lastDay: today }
  }

  const overall = overallMastery(topics, data)
  const masteryHistory = [...state.masteryHistory.filter((s) => s.day !== today), { day: today, overall }]
    .sort((a, b) => (a.day < b.day ? -1 : 1))
    .slice(-90)

  return { streak, masteryHistory }
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialPersisted,

      gradeCard: (cardId, grade) =>
        set((s) => {
          const now = Date.now()
          const cards = { ...s.cards, [cardId]: schedule(s.cards[cardId], grade, now) }
          return { cards, totalReviews: s.totalReviews + 1, ...touch(s, { cards, questions: s.questions }, now) }
        }),

      answerQuestion: (questionId, correct) =>
        set((s) => {
          const now = Date.now()
          const prev = s.questions[questionId]
          const stat: QuestionStat = {
            attempts: (prev?.attempts ?? 0) + 1,
            correct: (prev?.correct ?? 0) + (correct ? 1 : 0),
            lastCorrect: correct,
            last: now,
          }
          const questions = { ...s.questions, [questionId]: stat }
          return { questions, ...touch(s, { cards: s.cards, questions }, now) }
        }),

      recordQuiz: (topicId, correct, total) =>
        set((s) => ({
          quizHistory: [
            ...s.quizHistory,
            { id: `quiz-${Date.now()}`, topicId, correct, total, date: Date.now() },
          ].slice(-150),
        })),

      recordExam: (rec) =>
        set((s) => {
          const now = Date.now()
          const examHistory = [...s.examHistory, { ...rec, id: `exam-${now}`, date: now }].slice(-50)
          return { examHistory, ...touch(s, { cards: s.cards, questions: s.questions }, now) }
        }),

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

      resetProgress: () => set((s) => ({ ...initialPersisted, theme: s.theme })),
    }),
    {
      name: 'lf06-trinkwasser-progress',
      partialize: (s): PersistedState => ({
        cards: s.cards,
        questions: s.questions,
        quizHistory: s.quizHistory,
        examHistory: s.examHistory,
        masteryHistory: s.masteryHistory,
        streak: s.streak,
        totalReviews: s.totalReviews,
        theme: s.theme,
      }),
    },
  ),
)

/**
 * Hook returning the raw progress data used by mastery helpers.
 * Wrapped in `useShallow` so the derived object stays referentially stable
 * (required by useSyncExternalStore — otherwise it loops).
 */
export function useProgressData(): ProgressData {
  return useStore(useShallow((s) => ({ cards: s.cards, questions: s.questions })))
}
