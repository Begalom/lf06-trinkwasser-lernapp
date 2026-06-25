import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Flame, GraduationCap, Layers, Trophy } from 'lucide-react'
import { topics } from '@/data/content'
import { useStore, useProgressData } from '@/store/useStore'
import { allCardsMastered, overallMastery, weakestTopic } from '@/lib/mastery'
import { ProgressRing } from '@/components/ProgressRing'
import { TopicCard } from '@/components/TopicCard'
import { Button } from '@/components/ui/button'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 11) return 'Guten Morgen'
  if (h < 18) return 'Guten Tag'
  return 'Guten Abend'
}

function StatTile({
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
    <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
      <span className={`grid h-11 w-11 place-items-center rounded-xl ${accent}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <div className="text-xl font-extrabold text-foreground">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  )
}

export function Dashboard() {
  const navigate = useNavigate()
  const data = useProgressData()
  const streak = useStore((s) => s.streak)
  const totalReviews = useStore((s) => s.totalReviews)

  const overall = overallMastery(topics, data)
  const masteredCount = useMemo(() => topics.filter((t) => allCardsMastered(t, data)).length, [data])
  const weakest = useMemo(() => weakestTopic(topics, data), [data])

  const started = totalReviews > 0 || overall > 0

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-card to-secondary/40 p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-center sm:text-left">
            <p className="text-sm font-medium text-primary">{greeting()} 👋</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Bereit zum Lernen für die LF06-Prüfung?
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              {started
                ? 'Mach weiter, wo du aufgehört hast – oder teste dich in der Prüfungssimulation.'
                : 'Starte mit einem Thema, lerne mit Karteikarten und teste dich im Quiz. Dein Fortschritt wird automatisch gespeichert.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
              <Button size="lg" onClick={() => navigate(`/thema/${weakest.id}?tab=karten`)}>
                {started ? 'Weiterlernen' : 'Jetzt starten'} <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/pruefung')}>
                <GraduationCap className="h-4 w-4" /> Prüfungssimulation
              </Button>
            </div>
          </div>
          <ProgressRing value={overall} sublabel="gemeistert" size={148} />
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile
          icon={Flame}
          value={streak.current}
          label={streak.current === 1 ? 'Tag Streak' : 'Tage Streak'}
          accent="bg-warning/15 text-warning"
        />
        <StatTile icon={Layers} value={totalReviews} label="Karten wiederholt" accent="bg-primary/15 text-primary" />
        <StatTile icon={Trophy} value={`${masteredCount}/13`} label="Themen gemeistert" accent="bg-success/15 text-success" />
        <StatTile icon={GraduationCap} value={`${overall}%`} label="Gesamtfortschritt" accent="bg-accent/15 text-accent" />
      </section>

      {/* Topic grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-foreground">Themen</h2>
          <Link
            to={`/thema/${weakest.id}`}
            className="text-sm font-medium text-primary hover:underline"
          >
            Schwächstes Thema: {weakest.title}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic, i) => (
            <TopicCard key={topic.id} topic={topic} index={i} />
          ))}
        </div>
      </section>
    </div>
  )
}
