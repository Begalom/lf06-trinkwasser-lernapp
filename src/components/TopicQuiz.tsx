import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Eye, RotateCcw, X } from 'lucide-react'
import type { QuizQuestion, Topic } from '@/data/types'
import { useStore } from '@/store/useStore'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ProgressRing } from '@/components/ProgressRing'
import { cn, shuffle } from '@/lib/utils'

/** A single question with instant feedback (mc) or self-grading (recall). */
function QuestionRunner({
  question,
  onComplete,
}: {
  question: QuizQuestion
  onComplete: (correct: boolean) => void
}) {
  const answerQuestion = useStore((s) => s.answerQuestion)
  const options = useMemo(
    () => (question.options ? shuffle(question.options) : []),
    [question.id, question.options],
  )

  const [selected, setSelected] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [wasCorrect, setWasCorrect] = useState(false)

  function pickOption(opt: string) {
    if (revealed) return
    const correct = opt === question.answer
    setSelected(opt)
    setRevealed(true)
    setWasCorrect(correct)
    answerQuestion(question.id, correct)
  }

  function selfGrade(correct: boolean) {
    setWasCorrect(correct)
    answerQuestion(question.id, correct)
    onComplete(correct)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm"
    >
      <p className="text-lg font-semibold leading-snug text-foreground">{question.question}</p>

      {question.type === 'mc' ? (
        <>
          <div className="mt-5 grid gap-2.5">
            {options.map((opt) => {
              const isAnswer = opt === question.answer
              const isPicked = opt === selected
              const showCorrect = revealed && isAnswer
              const showWrong = revealed && isPicked && !isAnswer
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={revealed}
                  onClick={() => pickOption(opt)}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all',
                    'disabled:cursor-default',
                    !revealed && 'border-border bg-card hover:border-primary/50 hover:bg-secondary/60',
                    showCorrect && 'border-success/50 bg-success/12 text-foreground',
                    showWrong && 'border-destructive/50 bg-destructive/12 text-foreground',
                    revealed && !showCorrect && !showWrong && 'border-border opacity-60',
                  )}
                >
                  <span>{opt}</span>
                  {showCorrect && <Check className="h-5 w-5 shrink-0 text-success" />}
                  {showWrong && <X className="h-5 w-5 shrink-0 text-destructive" />}
                </button>
              )
            })}
          </div>

          {revealed && (
            <Feedback
              correct={wasCorrect}
              explanation={question.explanation}
              answer={question.answer}
              onNext={() => onComplete(wasCorrect)}
            />
          )}
        </>
      ) : (
        <>
          {!revealed ? (
            <Button className="mt-5" variant="secondary" onClick={() => setRevealed(true)}>
              <Eye className="h-4 w-4" /> Antwort zeigen
            </Button>
          ) : (
            <>
              <div className="mt-5 rounded-xl border border-primary/30 bg-primary/8 p-4">
                <div className="text-xs font-bold uppercase tracking-wide text-primary">Musterantwort</div>
                <p className="mt-1 text-sm leading-relaxed text-foreground/90">{question.answer}</p>
                {question.explanation && (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{question.explanation}</p>
                )}
              </div>
              <p className="mt-4 text-center text-sm font-medium text-muted-foreground">
                Wie hast du dich selbst eingeschätzt?
              </p>
              <div className="mt-2 flex justify-center gap-3">
                <Button variant="destructive" onClick={() => selfGrade(false)}>
                  <X className="h-4 w-4" /> Falsch
                </Button>
                <Button variant="success" onClick={() => selfGrade(true)}>
                  <Check className="h-4 w-4" /> Richtig
                </Button>
              </div>
            </>
          )}
        </>
      )}
    </motion.div>
  )
}

function Feedback({
  correct,
  explanation,
  answer,
  onNext,
}: {
  correct: boolean
  explanation?: string
  answer: string
  onNext: () => void
}) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 space-y-3">
      <div
        className={cn(
          'rounded-xl border p-4',
          correct ? 'border-success/40 bg-success/10' : 'border-destructive/40 bg-destructive/10',
        )}
      >
        <div className={cn('text-sm font-bold', correct ? 'text-success' : 'text-destructive')}>
          {correct ? 'Richtig! 🎉' : 'Leider falsch'}
        </div>
        {!correct && (
          <p className="mt-1 text-sm text-foreground/90">
            Richtige Antwort: <span className="font-semibold">{answer}</span>
          </p>
        )}
        {explanation && <p className="mt-1 text-sm text-muted-foreground">{explanation}</p>}
      </div>
      <div className="flex justify-end">
        <Button onClick={onNext}>Weiter</Button>
      </div>
    </motion.div>
  )
}

export function TopicQuiz({ topic }: { topic: Topic }) {
  const recordQuiz = useStore((s) => s.recordQuiz)
  const order = useMemo(() => shuffle(topic.questions), [topic.id])

  const [idx, setIdx] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const total = order.length

  function handleComplete(correct: boolean) {
    const newCorrect = correctCount + (correct ? 1 : 0)
    setCorrectCount(newCorrect)
    if (idx + 1 >= total) {
      setFinished(true)
      recordQuiz(topic.id, newCorrect, total)
    } else {
      setIdx((i) => i + 1)
    }
  }

  function restart() {
    setIdx(0)
    setCorrectCount(0)
    setFinished(false)
  }

  if (finished) {
    const pct = Math.round((correctCount / total) * 100)
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-5 rounded-2xl border border-border/70 bg-card p-8 text-center shadow-sm"
      >
        <ProgressRing value={pct} sublabel="richtig" />
        <div>
          <h3 className="text-xl font-bold">
            {correctCount} von {total} richtig
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {pct >= 80
              ? 'Stark! Dieses Thema sitzt schon gut.'
              : pct >= 50
                ? 'Solide Basis – wiederhole die Lücken in den Karteikarten.'
                : 'Noch wackelig – schau dir den Lernen-Tab und die Karten an.'}
          </p>
        </div>
        <Button onClick={restart} size="lg">
          <RotateCcw className="h-4 w-4" /> Quiz wiederholen
        </Button>
      </motion.div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span className="font-medium">
          Frage {idx + 1} / {total}
        </span>
        <span>{correctCount} richtig</span>
      </div>
      <Progress value={(idx / total) * 100} />
      <QuestionRunner key={order[idx].id} question={order[idx]} onComplete={handleComplete} />
    </div>
  )
}
