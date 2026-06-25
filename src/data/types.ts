// Core content types for the LF06 study app.
// All learning data lives in `content.ts`; components only consume these types.

/** A single block inside a topic's "Lernen" summary. Rendered by SummaryRenderer. */
export type SummaryBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean; text?: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'merke'; text: string } // green "Merke" box (key takeaway / mnemonic)
  | { type: 'info'; text: string } // blue info hint
  | { type: 'warning'; text: string } // orange "Achtung" box (common mistakes)

export type Flashcard = {
  id: string
  term: string
  definition: string
}

export type QuizQuestion = {
  id: string
  /** "mc" = multiple choice, "recall" = free recall with self-grading. */
  type: 'mc' | 'recall'
  question: string
  /** Present for "mc": exactly the selectable options (one equals `answer`). */
  options?: string[]
  /** Correct option text (mc) or the model answer (recall). */
  answer: string
  explanation?: string
}

export type Topic = {
  id: string
  number: number
  title: string
  subtitle: string
  /** A lucide-react icon name, resolved by `@/components/TopicIcon`. */
  icon: string
  summary: SummaryBlock[]
  flashcards: Flashcard[]
  questions: QuizQuestion[]
}
