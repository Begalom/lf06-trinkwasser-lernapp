import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Flame, GraduationCap, Layers, Lock, RotateCcw, Trophy } from 'lucide-react'
import { topics } from '@/data/content'
import { useStore, useProgressData } from '@/store/useStore'
import { overallMastery, topicMastery } from '@/lib/mastery'
import { computeBadges } from '@/lib/badges'
import { shortDate } from '@/lib/date'
import { TopicIcon } from '@/components/TopicIcon'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

function StatBox({
  icon: Icon,
  value,
  label,
  accent,
}: {
  icon: typeof Flame
  value: string | number
  label: string
  accent: string
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
      <span className={cn('grid h-10 w-10 place-items-center rounded-xl', accent)}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="mt-3 text-2xl font-extrabold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  )
}

export function ProgressPage() {
  const data = useProgressData()
  const streak = useStore((s) => s.streak)
  const totalReviews = useStore((s) => s.totalReviews)
  const quizHistory = useStore((s) => s.quizHistory)
  const examHistory = useStore((s) => s.examHistory)
  const masteryHistory = useStore((s) => s.masteryHistory)
  const resetProgress = useStore((s) => s.resetProgress)

  const [confirmOpen, setConfirmOpen] = useState(false)

  const overall = overallMastery(topics, data)

  const bestQuizPct = useMemo(
    () => quizHistory.reduce((m, q) => Math.max(m, q.total ? (q.correct / q.total) * 100 : 0), 0),
    [quizHistory],
  )
  const bestExamPct = useMemo(
    () => examHistory.reduce((m, e) => Math.max(m, e.total ? (e.correct / e.total) * 100 : 0), 0),
    [examHistory],
  )

  const badges = useMemo(
    () =>
      computeBadges({
        data,
        topics,
        totalReviews,
        streakLongest: streak.longest,
        bestQuizPct,
        bestExamPct,
      }),
    [data, totalReviews, streak.longest, bestQuizPct, bestExamPct],
  )
  const earnedCount = badges.filter((b) => b.earned).length

  // Chart data: seed an implicit 0% start so a single snapshot still draws a line.
  const chartData = useMemo(() => {
    const points = masteryHistory.map((s) => ({ label: shortDate(s.day), value: s.overall }))
    if (points.length === 1) return [{ label: 'Start', value: 0 }, ...points]
    return points
  }, [masteryHistory])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Dein Fortschritt</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Alle Daten werden lokal in deinem Browser gespeichert – auch offline.
        </p>
      </div>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatBox icon={GraduationCap} value={`${overall}%`} label="Gesamtfortschritt" accent="bg-primary/15 text-primary" />
        <StatBox icon={Flame} value={`${streak.current} / ${streak.longest}`} label="Streak / Rekord" accent="bg-warning/15 text-warning" />
        <StatBox icon={Layers} value={totalReviews} label="Karten wiederholt" accent="bg-accent/15 text-accent" />
        <StatBox icon={Trophy} value={`${earnedCount}`} label="Abzeichen" accent="bg-success/15 text-success" />
      </section>

      {/* Mastery over time */}
      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
        <h2 className="mb-4 text-base font-bold">Fortschritt über die Zeit</h2>
        {chartData.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Noch keine Daten – lerne ein paar Karten, dann erscheint hier deine Kurve.
          </p>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="masteryFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} unit="%" />
                <RTooltip
                  contentStyle={{
                    background: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 12,
                    fontSize: 12,
                    color: 'hsl(var(--foreground))',
                  }}
                  formatter={(value) => [`${value}%`, 'Gesamt'] as [string, string]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2.5}
                  fill="url(#masteryFill)"
                  dot={{ r: 3, fill: 'hsl(var(--primary))' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Per-topic mastery */}
      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
        <h2 className="mb-4 text-base font-bold">Beherrschung pro Thema</h2>
        <div className="space-y-3">
          {topics.map((t) => {
            const m = topicMastery(t, data)
            return (
              <div key={t.id} className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <TopicIcon name={t.icon} className="h-4 w-4" />
                </span>
                <span className="w-40 shrink-0 truncate text-sm font-medium text-foreground sm:w-56">
                  {t.number}. {t.title}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-700',
                      m >= 100 ? 'bg-success' : 'bg-gradient-to-r from-primary to-accent',
                    )}
                    style={{ width: `${m}%` }}
                  />
                </div>
                <span className="w-9 shrink-0 text-right text-xs font-bold text-foreground">{m}%</span>
              </div>
            )
          })}
        </div>
      </section>

      {/* Badges */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold">Abzeichen</h2>
          <span className="text-sm text-muted-foreground">
            {earnedCount} / {badges.length} freigeschaltet
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {badges.map((b) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                'flex flex-col items-center gap-2 rounded-2xl border p-4 text-center shadow-sm transition-colors',
                b.earned ? 'border-primary/30 bg-primary/5' : 'border-border/60 bg-card opacity-70',
              )}
            >
              <span
                className={cn(
                  'relative grid h-12 w-12 place-items-center rounded-2xl',
                  b.earned ? 'bg-gradient-to-br from-primary to-accent text-primary-foreground' : 'bg-muted text-muted-foreground',
                )}
              >
                <TopicIcon name={b.icon} className="h-6 w-6" />
                {!b.earned && (
                  <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border border-border bg-card text-muted-foreground">
                    <Lock className="h-3 w-3" />
                  </span>
                )}
              </span>
              <div className="text-sm font-bold leading-tight text-foreground">{b.title}</div>
              <div className="text-[11px] leading-tight text-muted-foreground">{b.description}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Reset */}
      <section className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-foreground">Fortschritt zurücksetzen</h2>
            <p className="text-sm text-muted-foreground">
              Löscht alle Karten-Boxen, Quiz- und Prüfungsergebnisse, den Streak und die Abzeichen.
            </p>
          </div>
          <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
            <RotateCcw className="h-4 w-4" /> Zurücksetzen
          </Button>
        </div>
      </section>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogTitle>Wirklich zurücksetzen?</DialogTitle>
          <DialogDescription>
            Diese Aktion kann nicht rückgängig gemacht werden. Dein gesamter Lernfortschritt geht verloren.
            Das Design (hell/dunkel) bleibt erhalten.
          </DialogDescription>
          <div className="mt-2 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Abbrechen
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetProgress()
                setConfirmOpen(false)
              }}
            >
              Ja, alles löschen
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
