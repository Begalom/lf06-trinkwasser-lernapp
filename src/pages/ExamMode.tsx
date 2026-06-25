import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  GraduationCap,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { QuizQuestion, Topic } from '@/data/types'
import { topics } from '@/data/content'
import { useStore } from '@/store/useStore'
import { Button } from '@/components/ui/button'
import { ProgressRing } from '@/components/ProgressRing'
import { TopicIcon } from '@/components/TopicIcon'
import { cn, shuffle } from '@/lib/utils'
import { formatDuration } from '@/lib/date'

const EXAM_SIZE = 22

type ExamItem = {
  q: QuizQuestion
  topic: Topic
  options: string[]
}

/** Build a mixed multiple-choice exam: ≥1 question per topic, then fill randomly. */
function buildExam(): ExamItem[] {
  const byTopic = topics.map((t) => ({ t, mc: t.questions.filter((q) => q.type === 'mc') }))
  const used = new Set<string>()
  const picked: { q: QuizQuestion; topic: Topic }[] = []

  for (const { t, mc } of byTopic) {
    if (mc.length) {
      const q = mc[Math.floor(Math.random() * mc.length)]
      picked.push({ q, topic: t })
      used.add(q.id)
    }
  }
  const pool = shuffle(
    byTopic.flatMap(({ t, mc }) => mc.map((q) => ({ q, topic: t }))).filter((x) => !used.has(x.q.id)),
  )
  for (const item of pool) {
    if (picked.length >= EXAM_SIZE) break
    picked.push(item)
    used.add(item.q.id)
  }
  return shuffle(picked)
    .slice(0, EXAM_SIZE)
    .map(({ q, topic }) => ({ q, topic, options: shuffle(q.options ?? []) }))
}

export function ExamMode() {
  const navigate = useNavigate()
  const answerQuestion = useStore((s) => s.answerQuestion)
  const recordExam = useStore((s) => s.recordExam)

  const [phase, setPhase] = useState<'intro' | 'running' | 'result'>('intro')
  const [exam, setExam] = useState<ExamItem[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [idx, setIdx] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const startRef = useRef(0)

  // Elapsed-time ticker while the exam is running.
  useEffect(() => {
    if (phase !== 'running') return
    const id = window.setInterval(() => setSeconds(Math.floor((Date.now() - startRef.current) / 1000)), 1000)
    return () => window.clearInterval(id)
  }, [phase])

  function start() {
    setExam(buildExam())
    setAnswers({})
    setIdx(0)
    setSeconds(0)
    startRef.current = Date.now()
    setPhase('running')
  }

  function finish() {
    const perTopic: Record<string, { correct: number; total: number }> = {}
    let correct = 0
    for (const item of exam) {
      const picked = answers[item.q.id]
      const isCorrect = picked === item.q.answer
      if (isCorrect) correct++
      answerQuestion(item.q.id, isCorrect)
      const bucket = (perTopic[item.topic.id] ??= { correct: 0, total: 0 })
      bucket.total++
      if (isCorrect) bucket.correct++
    }
    recordExam({ correct, total: exam.length, durationSec: seconds, perTopic })
    setPhase('result')
  }

  const answeredCount = Object.keys(answers).length

  // ---- Intro ----------------------------------------------------------------
  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-border/70 bg-gradient-to-br from-card to-secondary/40 p-8 text-center shadow-sm"
        >
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow">
            <GraduationCap className="h-8 w-8" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight">Prüfungssimulation</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {EXAM_SIZE} gemischte Multiple-Choice-Fragen aus allen 13 Themen – ohne Zwischenfeedback,
            wie in der echten Prüfung. Am Ende bekommst du deine Auswertung.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
            <div className="rounded-xl border border-border/60 bg-card p-3">
              <div className="text-lg font-bold text-foreground">{EXAM_SIZE}</div>
              <div className="text-xs text-muted-foreground">Fragen</div>
            </div>
            <div className="rounded-xl border border-border/60 bg-card p-3">
              <div className="text-lg font-bold text-foreground">13</div>
              <div className="text-xs text-muted-foreground">Themen</div>
            </div>
            <div className="rounded-xl border border-border/60 bg-card p-3">
              <div className="text-lg font-bold text-foreground">∞</div>
              <div className="text-xs text-muted-foreground">Zeit (frei)</div>
            </div>
          </div>
          <Button size="lg" className="mt-7 w-full sm:w-auto" onClick={start}>
            Prüfung starten <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.div>
      </div>
    )
  }

  // ---- Result ---------------------------------------------------------------
  if (phase === 'result') {
    const correct = exam.filter((item) => answers[item.q.id] === item.q.answer).length
    const pct = Math.round((correct / exam.length) * 100)
    const passed = pct >= 50
    const wrong = exam.filter((item) => answers[item.q.id] !== item.q.answer)

    const chartData = topics
      .map((t) => {
        const items = exam.filter((e) => e.topic.id === t.id)
        if (items.length === 0) return null
        const c = items.filter((e) => answers[e.q.id] === e.q.answer).length
        return { name: `${t.number}`, title: t.title, pct: Math.round((c / items.length) * 100) }
      })
      .filter((x): x is { name: string; title: string; pct: number } => x !== null)

    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-5 rounded-3xl border border-border/70 bg-gradient-to-br from-card to-secondary/40 p-8 text-center shadow-sm sm:flex-row sm:text-left"
        >
          <ProgressRing value={pct} sublabel="Punkte" size={150} />
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight">
              {passed ? 'Bestanden! 🎉' : 'Noch nicht bestanden'}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Du hast {correct} von {exam.length} Fragen richtig beantwortet.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm sm:justify-start">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-4 w-4" /> {formatDuration(seconds)} min
              </span>
              <span className="inline-flex items-center gap-1.5 text-success">
                <CheckCircle2 className="h-4 w-4" /> {correct} richtig
              </span>
              <span className="inline-flex items-center gap-1.5 text-destructive">
                <XCircle className="h-4 w-4" /> {exam.length - correct} falsch
              </span>
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
              <Button onClick={start}>
                <RotateCcw className="h-4 w-4" /> Neue Prüfung
              </Button>
              <Button variant="outline" onClick={() => navigate('/')}>
                Zur Übersicht
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Per-topic breakdown */}
        <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold">Ergebnis pro Thema</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} unit="%" />
                <RTooltip
                  cursor={{ fill: 'hsl(var(--muted) / 0.5)' }}
                  contentStyle={{
                    background: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 12,
                    fontSize: 12,
                    color: 'hsl(var(--foreground))',
                  }}
                  formatter={(value) => [`${value}%`, 'richtig'] as [string, string]}
                  labelFormatter={(label) => chartData.find((d) => d.name === label)?.title ?? String(label)}
                />
                <Bar dataKey="pct" radius={[6, 6, 0, 0]}>
                  {chartData.map((d) => (
                    <Cell
                      key={d.name}
                      fill={d.pct >= 80 ? 'hsl(var(--success))' : d.pct >= 50 ? 'hsl(var(--primary))' : 'hsl(var(--destructive))'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Achse: Themen-Nummer · Balken: Anteil richtiger Antworten
          </p>
        </section>

        {/* Wrong-answer review */}
        {wrong.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-base font-bold">Falsch beantwortete Fragen ({wrong.length})</h2>
            {wrong.map((item) => {
              const picked = answers[item.q.id]
              return (
                <div key={item.q.id} className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
                  <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <TopicIcon name={item.topic.icon} className="h-4 w-4" />
                    Thema {item.topic.number} · {item.topic.title}
                  </div>
                  <p className="font-semibold text-foreground">{item.q.question}</p>
                  <div className="mt-3 space-y-1.5 text-sm">
                    <div className="flex items-start gap-2 text-destructive">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>Deine Antwort: {picked ?? <em>nicht beantwortet</em>}</span>
                    </div>
                    <div className="flex items-start gap-2 text-success">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>Richtig: {item.q.answer}</span>
                    </div>
                  </div>
                  {item.q.explanation && (
                    <p className="mt-2 rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">
                      {item.q.explanation}
                    </p>
                  )}
                </div>
              )
            })}
          </section>
        )}
      </div>
    )
  }

  // ---- Running --------------------------------------------------------------
  const item = exam[idx]
  const picked = answers[item.q.id]

  return (
    <div className="space-y-5">
      {/* Status bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={() => setPhase('intro')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Abbrechen
        </button>
        <div className="flex items-center gap-4 text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <Clock className="h-4 w-4 text-primary" /> {formatDuration(seconds)}
          </span>
          <span className="text-muted-foreground">
            {answeredCount} / {exam.length} beantwortet
          </span>
        </div>
      </div>

      {/* Question palette */}
      <div className="flex flex-wrap gap-1.5">
        {exam.map((e, i) => (
          <button
            key={e.q.id}
            onClick={() => setIdx(i)}
            aria-label={`Zur Frage ${i + 1}`}
            className={cn(
              'h-8 w-8 rounded-lg text-xs font-bold transition-colors',
              i === idx
                ? 'bg-primary text-primary-foreground'
                : answers[e.q.id]
                  ? 'bg-primary/20 text-primary'
                  : 'bg-muted text-muted-foreground hover:bg-secondary',
            )}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Question */}
      <motion.div
        key={item.q.id}
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm"
      >
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <TopicIcon name={item.topic.icon} className="h-4 w-4" />
          Thema {item.topic.number} · {item.topic.title}
        </div>
        <p className="text-lg font-semibold leading-snug text-foreground">
          <span className="text-muted-foreground">Frage {idx + 1}. </span>
          {item.q.question}
        </p>
        <div className="mt-5 grid gap-2.5">
          {item.options.map((opt) => {
            const selected = picked === opt
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setAnswers((a) => ({ ...a, [item.q.id]: opt }))}
                className={cn(
                  'flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all',
                  selected
                    ? 'border-primary bg-primary/10 text-foreground'
                    : 'border-border bg-card hover:border-primary/50 hover:bg-secondary/60',
                )}
              >
                <span
                  className={cn(
                    'grid h-5 w-5 shrink-0 place-items-center rounded-full border-2',
                    selected ? 'border-primary bg-primary' : 'border-muted-foreground/40',
                  )}
                >
                  {selected && <span className="h-2 w-2 rounded-full bg-primary-foreground" />}
                </span>
                {opt}
              </button>
            )
          })}
        </div>
      </motion.div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)}>
          <ArrowLeft className="h-4 w-4" /> Zurück
        </Button>
        {idx < exam.length - 1 ? (
          <Button onClick={() => setIdx((i) => i + 1)}>
            Weiter <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="success" onClick={finish}>
            <Flag className="h-4 w-4" /> Abgeben
          </Button>
        )}
      </div>

      {answeredCount < exam.length && idx === exam.length - 1 && (
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-warning">
          <AlertTriangle className="h-3.5 w-3.5" />
          {exam.length - answeredCount} Frage(n) noch unbeantwortet – du kannst trotzdem abgeben.
        </p>
      )}
    </div>
  )
}
