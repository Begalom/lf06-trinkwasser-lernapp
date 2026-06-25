// Leitner-style spaced-repetition scheduling for flashcards.
//
// Each card lives in a "box" 1..5. A correct answer ("Gewusst") promotes the
// card one box (longer interval); a miss ("Nochmal") sends it back to box 1.
// Unseen cards have no record (treated as box 0 for mastery purposes).

import { DAY_MS } from './date'

export const MAX_BOX = 5

/** Review interval in days per box (index = box, 1..5). */
const INTERVAL_DAYS = [0, 1, 2, 4, 9, 16]

export type Grade = 'good' | 'again'

export type CardSrs = {
  box: number // 1..5 once seen
  due: number // epoch ms when the card is next due
  reviews: number
  last: number // epoch ms of last review
}

/** Per-question quiz statistics, used for mastery + history. */
export type QuestionStat = {
  attempts: number
  correct: number
  lastCorrect: boolean
  last: number
}

export type ProgressData = {
  cards: Record<string, CardSrs>
  questions: Record<string, QuestionStat>
}

export function intervalDays(box: number): number {
  return INTERVAL_DAYS[Math.max(0, Math.min(MAX_BOX, box))]
}

/** Compute the next SRS state for a card given a grade. */
export function schedule(prev: CardSrs | undefined, grade: Grade, now: number): CardSrs {
  const box = prev?.box ?? 0
  const nextBox = grade === 'good' ? Math.min(box + 1, MAX_BOX) : 1
  return {
    box: nextBox,
    due: now + intervalDays(nextBox) * DAY_MS,
    reviews: (prev?.reviews ?? 0) + 1,
    last: now,
  }
}

/** Mastery fraction (0..1) for a single card based on its box. */
export function cardFraction(card: CardSrs | undefined): number {
  if (!card) return 0
  return card.box / MAX_BOX
}

export function isDue(card: CardSrs | undefined, now: number): boolean {
  if (!card) return true // unseen cards are always due
  return card.due <= now
}
