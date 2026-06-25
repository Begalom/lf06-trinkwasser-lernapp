// A tiny in-memory search index over all study content (topics, flashcards,
// questions). Built once at module load since content is static.

import { topics } from '@/data/content'
import type { SummaryBlock } from '@/data/types'

export type SearchKind = 'topic' | 'flashcard' | 'question'

export type SearchEntry = {
  kind: SearchKind
  topicId: string
  topicNumber: number
  topicTitle: string
  topicIcon: string
  title: string
  snippet: string
  haystack: string
  tab?: 'karten' | 'quiz'
}

function summaryText(blocks: SummaryBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'list':
          return b.items.join(' ')
        case 'table':
          return [...b.headers, ...b.rows.flat()].join(' ')
        default:
          return b.text
      }
    })
    .join(' ')
}

const INDEX: SearchEntry[] = topics.flatMap((t) => {
  const base = { topicId: t.id, topicNumber: t.number, topicTitle: t.title, topicIcon: t.icon }
  const topicEntry: SearchEntry = {
    ...base,
    kind: 'topic',
    title: t.title,
    snippet: t.subtitle,
    haystack: `${t.title} ${t.subtitle} ${summaryText(t.summary)}`.toLowerCase(),
  }
  const cardEntries: SearchEntry[] = t.flashcards.map((c) => ({
    ...base,
    kind: 'flashcard',
    tab: 'karten',
    title: c.term,
    snippet: c.definition,
    haystack: `${c.term} ${c.definition}`.toLowerCase(),
  }))
  const questionEntries: SearchEntry[] = t.questions.map((q) => ({
    ...base,
    kind: 'question',
    tab: 'quiz',
    title: q.question,
    snippet: q.answer,
    haystack: `${q.question} ${q.answer} ${q.options?.join(' ') ?? ''}`.toLowerCase(),
  }))
  return [topicEntry, ...cardEntries, ...questionEntries]
})

export function search(query: string, limit = 24): SearchEntry[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const terms = q.split(/\s+/)
  const scored: { entry: SearchEntry; score: number }[] = []
  for (const entry of INDEX) {
    let score = 0
    let all = true
    for (const term of terms) {
      const idx = entry.haystack.indexOf(term)
      if (idx === -1) {
        all = false
        break
      }
      // Earlier matches and title matches score higher.
      score += entry.title.toLowerCase().includes(term) ? 6 : 2
      score += idx < 40 ? 1 : 0
    }
    if (all) {
      if (entry.kind === 'topic') score += 3
      scored.push({ entry, score })
    }
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.entry)
}
