// Milestone badges (gamification). Each badge derives its earned-state purely
// from progress data + content, so they always reflect the latest state.

import type { Topic } from '@/data/types'
import { allCardsMastered, overallMastery } from './mastery'
import type { ProgressData } from './srs'

export type BadgeContext = {
  data: ProgressData
  topics: Topic[]
  totalReviews: number
  streakLongest: number
  bestQuizPct: number
  bestExamPct: number
}

export type Badge = {
  id: string
  title: string
  description: string
  icon: string // lucide icon name
  earned: boolean
}

export function computeBadges(ctx: BadgeContext): Badge[] {
  const { data, topics, totalReviews, streakLongest, bestQuizPct, bestExamPct } = ctx
  const overall = overallMastery(topics, data)
  const masteredTopics = topics.filter((t) => allCardsMastered(t, data)).length

  const general: Badge[] = [
    {
      id: 'first-steps',
      title: 'Erste Schritte',
      description: 'Die erste Karteikarte wiederholt',
      icon: 'Sparkles',
      earned: totalReviews >= 1,
    },
    {
      id: 'reviews-50',
      title: 'Fleißbiene',
      description: '50 Karten wiederholt',
      icon: 'Repeat',
      earned: totalReviews >= 50,
    },
    {
      id: 'streak-3',
      title: 'Dranbleiber',
      description: '3 Tage in Folge gelernt',
      icon: 'Flame',
      earned: streakLongest >= 3,
    },
    {
      id: 'streak-7',
      title: 'Wochenheld',
      description: '7 Tage Lernstreak erreicht',
      icon: 'CalendarCheck',
      earned: streakLongest >= 7,
    },
    {
      id: 'quiz-ace',
      title: 'Quiz-Ass',
      description: 'Ein Themenquiz mit 100 % bestanden',
      icon: 'Target',
      earned: bestQuizPct >= 100,
    },
    {
      id: 'exam-pass',
      title: 'Prüfung bestanden',
      description: 'Prüfungssimulation mit ≥ 80 % gemeistert',
      icon: 'GraduationCap',
      earned: bestExamPct >= 80,
    },
    {
      id: 'half-way',
      title: 'Halbzeit',
      description: 'Gesamtfortschritt von 50 % erreicht',
      icon: 'TrendingUp',
      earned: overall >= 50,
    },
    {
      id: 'all-topics',
      title: 'Allesmeister',
      description: 'Alle 13 Themen komplett gemeistert',
      icon: 'Crown',
      earned: masteredTopics >= topics.length,
    },
  ]

  const perTopic: Badge[] = topics.map((t) => ({
    id: `master-${t.id}`,
    title: `Meister: Thema ${t.number}`,
    description: `Alle Karten von „${t.title}“ gemeistert`,
    icon: t.icon,
    earned: allCardsMastered(t, data),
  }))

  return [...general, ...perTopic]
}
