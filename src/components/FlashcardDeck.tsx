import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, RotateCcw, RotateCw, Sparkles, X } from 'lucide-react'
import type { Topic } from '@/data/types'
import { useStore } from '@/store/useStore'
import { MAX_BOX } from '@/lib/srs'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

/** Build the initial study order: due / unseen cards first, future-due last. */
function useSessionOrder(topic: Topic) {
  const cards = useStore((s) => s.cards)
  return useMemo(() => {
    return [...topic.flashcards]
      .map((fc) => ({ id: fc.id, due: cards[fc.id]?.due ?? 0 }))
      .sort((a, b) => a.due - b.due)
      .map((x) => x.id)
    // Re-shuffle only when the topic changes, not on every grade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.id])
}

export function FlashcardDeck({ topic }: { topic: Topic }) {
  const gradeCard = useStore((s) => s.gradeCard)
  const cardState = useStore((s) => s.cards)
  const initialOrder = useSessionOrder(topic)

  const byId = useMemo(
    () => Object.fromEntries(topic.flashcards.map((c) => [c.id, c])),
    [topic.flashcards],
  )
  const total = topic.flashcards.length

  const [queue, setQueue] = useState<string[]>(initialOrder)
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [completed, setCompleted] = useState<Set<string>>(new Set())

  // Restart the session when switching to a different topic.
  useEffect(() => {
    setQueue(initialOrder)
    setPos(0)
    setFlipped(false)
    setCompleted(new Set())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.id])

  const finished = pos >= queue.length
  const currentId = finished ? undefined : queue[pos]
  const current = currentId ? byId[currentId] : undefined
  const box = currentId ? (cardState[currentId]?.box ?? 0) : 0

  const restart = useCallback(() => {
    setQueue(initialOrder)
    setPos(0)
    setFlipped(false)
    setCompleted(new Set())
  }, [initialOrder])

  const grade = useCallback(
    (g: 'good' | 'again') => {
      if (!currentId) return
      gradeCard(currentId, g)
      if (g === 'good') {
        setCompleted((prev) => new Set(prev).add(currentId))
      } else {
        setQueue((q) => [...q, currentId]) // re-show later this session
      }
      setFlipped(false)
      setPos((p) => p + 1)
    },
    [currentId, gradeCard],
  )

  const navigate = useCallback(
    (dir: -1 | 1) => {
      setFlipped(false)
      setPos((p) => Math.max(0, Math.min(queue.length - 1, p + dir)))
    },
    [queue.length],
  )

  // Keyboard shortcuts: Space = flip, ←/→ = navigate, 1 = Nochmal, 2 = Gewusst.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return
      if (finished) return
      if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (e.key === 'ArrowRight') {
        navigate(1)
      } else if (e.key === 'ArrowLeft') {
        navigate(-1)
      } else if (e.key === '1') {
        grade('again')
      } else if (e.key === '2') {
        grade('good')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [finished, grade, navigate])

  if (finished) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-5 rounded-2xl border border-border/70 bg-card p-10 text-center shadow-sm"
      >
        <div className="grid h-16 w-16 place-items-center rounded-full bg-success/15">
          <Sparkles className="h-8 w-8 text-success" />
        </div>
        <div>
          <h3 className="text-xl font-bold">Durchlauf geschafft! 🎉</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Du hast alle {total} Karten dieses Themas wiederholt.
          </p>
        </div>
        <Button onClick={restart} size="lg">
          <RotateCcw className="h-4 w-4" /> Nochmal üben
        </Button>
      </motion.div>
    )
  }

  const progressPct = (completed.size / total) * 100

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-muted-foreground">
          {completed.size} / {total} gemeistert
        </span>
        <span className="flex items-center gap-1.5 text-muted-foreground">
          Box
          <span className="inline-flex gap-0.5" aria-label={`Leitner-Box ${box} von ${MAX_BOX}`}>
            {Array.from({ length: MAX_BOX }).map((_, i) => (
              <span
                key={i}
                className={cn('h-2 w-2 rounded-full', i < box ? 'bg-primary' : 'bg-muted-foreground/25')}
              />
            ))}
          </span>
        </span>
      </div>
      <Progress value={progressPct} />

      <div className="perspective select-none">
        <AnimatePresence mode="wait">
          <motion.button
            key={currentId}
            type="button"
            onClick={() => setFlipped((f) => !f)}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="block w-full text-left"
            aria-label="Karte umdrehen"
          >
            <div
              className={cn(
                'preserve-3d relative h-72 w-full transition-transform duration-500 sm:h-80',
                flipped && 'rotate-y-180',
              )}
            >
              {/* Front — term */}
              <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-2xl border border-border/70 bg-gradient-to-br from-card to-secondary/40 p-8 text-center shadow-md">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
                  Begriff
                </span>
                <p className="text-2xl font-bold leading-snug text-foreground">{current?.term}</p>
                <span className="absolute bottom-4 text-xs text-muted-foreground">
                  Tippen oder Leertaste zum Umdrehen
                </span>
              </div>

              {/* Back — definition */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-auto rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-accent/10 p-8 text-center shadow-md scrollbar-thin">
                <span className="rounded-full bg-success/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-success">
                  Antwort
                </span>
                <p className="text-lg font-medium leading-relaxed text-foreground">
                  {current?.definition}
                </p>
              </div>
            </div>
          </motion.button>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-3">
        <Button variant="outline" size="icon" onClick={() => navigate(-1)} aria-label="Vorherige Karte">
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button
          variant="destructive"
          size="lg"
          className="flex-1 max-w-44"
          onClick={() => grade('again')}
        >
          <X className="h-4 w-4" /> Nochmal
        </Button>
        <Button variant="success" size="lg" className="flex-1 max-w-44" onClick={() => grade('good')}>
          <Check className="h-4 w-4" /> Gewusst
        </Button>
        <Button variant="outline" size="icon" onClick={() => navigate(1)} aria-label="Nächste Karte">
          <RotateCw className="h-4 w-4" />
        </Button>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Tastatur: <kbd className="font-sans font-semibold">Leertaste</kbd> umdrehen ·{' '}
        <kbd className="font-sans font-semibold">←/→</kbd> blättern ·{' '}
        <kbd className="font-sans font-semibold">1</kbd> Nochmal ·{' '}
        <kbd className="font-sans font-semibold">2</kbd> Gewusst
      </p>
    </div>
  )
}
