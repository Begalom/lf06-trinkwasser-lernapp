// Derived progress metrics: per-topic and overall mastery, weakest topic, etc.
// Mastery blends spaced-repetition progress (flashcards) with quiz correctness.

import type { Topic } from '@/data/types'
import { cardFraction, MAX_BOX, type ProgressData } from './srs'

const FLASHCARD_WEIGHT = 0.5
const QUIZ_WEIGHT = 0.5

/** Average flashcard mastery for a topic (0..1). */
export function flashcardFraction(topic: Topic, data: ProgressData): number {
  if (topic.flashcards.length === 0) return 0
  const sum = topic.flashcards.reduce((acc, c) => acc + cardFraction(data.cards[c.id]), 0)
  return sum / topic.flashcards.length
}

/** Average quiz mastery for a topic (0..1) — share of questions last answered correctly. */
export function quizFraction(topic: Topic, data: ProgressData): number {
  if (topic.questions.length === 0) return 0
  const sum = topic.questions.reduce(
    (acc, q) => acc + (data.questions[q.id]?.lastCorrect ? 1 : 0),
    0,
  )
  return sum / topic.questions.length
}

/** Topic mastery as an integer percentage (0..100). */
export function topicMastery(topic: Topic, data: ProgressData): number {
  const frac = FLASHCARD_WEIGHT * flashcardFraction(topic, data) + QUIZ_WEIGHT * quizFraction(topic, data)
  return Math.round(frac * 100)
}

/** Overall mastery across all topics (equal weight per topic). */
export function overallMastery(topics: Topic[], data: ProgressData): number {
  if (topics.length === 0) return 0
  const sum = topics.reduce((acc, t) => acc + topicMastery(t, data), 0)
  return Math.round(sum / topics.length)
}

/** How many cards/questions of a topic have been touched (for tie-breaking). */
export function topicActivity(topic: Topic, data: ProgressData): number {
  const cards = topic.flashcards.filter((c) => data.cards[c.id]).length
  const qs = topic.questions.filter((q) => data.questions[q.id]).length
  return cards + qs
}

/** Number of flashcards in a topic currently due for review. */
export function dueCount(topic: Topic, data: ProgressData, now: number): number {
  return topic.flashcards.filter((c) => {
    const card = data.cards[c.id]
    return !card || card.due <= now
  }).length
}

/** True once every flashcard of a topic has reached the final box. */
export function allCardsMastered(topic: Topic, data: ProgressData): boolean {
  if (topic.flashcards.length === 0) return false
  return topic.flashcards.every((c) => (data.cards[c.id]?.box ?? 0) >= MAX_BOX)
}

/** The weakest / least-practised topic — target of the "Weiterlernen" button. */
export function weakestTopic(topics: Topic[], data: ProgressData): Topic {
  return topics.reduce((weak, t) => {
    const mt = topicMastery(t, data)
    const mw = topicMastery(weak, data)
    if (mt < mw) return t
    if (mt === mw && topicActivity(t, data) < topicActivity(weak, data)) return t
    return weak
  }, topics[0])
}
