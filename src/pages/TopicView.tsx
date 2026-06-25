import { useMemo } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, BookOpen, Layers, ListChecks } from 'lucide-react'
import { topicById, topics } from '@/data/content'
import { useProgressData } from '@/store/useStore'
import { topicMastery } from '@/lib/mastery'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SummaryRenderer } from '@/components/SummaryRenderer'
import { FlashcardDeck } from '@/components/FlashcardDeck'
import { TopicQuiz } from '@/components/TopicQuiz'
import { TopicIcon } from '@/components/TopicIcon'
import { Button } from '@/components/ui/button'

const TABS = ['lernen', 'karten', 'quiz'] as const
type TabValue = (typeof TABS)[number]

export function TopicView() {
  const { topicId } = useParams<{ topicId: string }>()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const data = useProgressData()

  const topic = topicId ? topicById[topicId] : undefined
  const rawTab = params.get('tab')
  const tab: TabValue = (TABS as readonly string[]).includes(rawTab ?? '') ? (rawTab as TabValue) : 'lernen'

  const neighbours = useMemo(() => {
    if (!topic) return { prev: undefined, next: undefined }
    const i = topics.findIndex((t) => t.id === topic.id)
    return { prev: topics[i - 1], next: topics[i + 1] }
  }, [topic])

  if (!topic) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card p-10 text-center">
        <p className="text-muted-foreground">Thema nicht gefunden.</p>
        <Button className="mt-4" onClick={() => navigate('/')}>
          Zur Übersicht
        </Button>
      </div>
    )
  }

  const mastery = topicMastery(topic, data)

  function setTab(value: string) {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set('tab', value)
      return next
    })
  }

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Übersicht
      </Link>

      {/* Topic header */}
      <header className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-gradient-to-br from-card to-secondary/30 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-sm">
            <TopicIcon name={topic.icon} className="h-7 w-7" />
          </span>
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-primary">Thema {topic.number}</div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">{topic.title}</h1>
            <p className="text-sm text-muted-foreground">{topic.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:flex-col sm:items-end">
          <div className="text-right">
            <div className="text-2xl font-extrabold text-foreground">{mastery}%</div>
            <div className="text-xs text-muted-foreground">gemeistert</div>
          </div>
        </div>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="lernen" className="flex-1 sm:flex-none">
            <BookOpen className="h-4 w-4" /> Lernen
          </TabsTrigger>
          <TabsTrigger value="karten" className="flex-1 sm:flex-none">
            <Layers className="h-4 w-4" /> Karteikarten
          </TabsTrigger>
          <TabsTrigger value="quiz" className="flex-1 sm:flex-none">
            <ListChecks className="h-4 w-4" /> Quiz
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lernen">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm sm:p-8"
          >
            <SummaryRenderer blocks={topic.summary} />
          </motion.div>
        </TabsContent>

        <TabsContent value="karten">
          <FlashcardDeck topic={topic} />
        </TabsContent>

        <TabsContent value="quiz">
          <TopicQuiz topic={topic} />
        </TabsContent>
      </Tabs>

      {/* Prev / next topic navigation */}
      <nav className="flex items-center justify-between gap-3 pt-2">
        {neighbours.prev ? (
          <Link
            to={`/thema/${neighbours.prev.id}`}
            className="group flex max-w-[48%] items-center gap-2 rounded-xl border border-border/70 bg-card px-4 py-3 text-left text-sm shadow-sm transition-colors hover:border-primary/40"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">Thema {neighbours.prev.number}</span>
              <span className="block truncate font-semibold text-foreground">{neighbours.prev.title}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {neighbours.next ? (
          <Link
            to={`/thema/${neighbours.next.id}`}
            className="group flex max-w-[48%] items-center gap-2 rounded-xl border border-border/70 bg-card px-4 py-3 text-right text-sm shadow-sm transition-colors hover:border-primary/40"
          >
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">Thema {neighbours.next.number}</span>
              <span className="block truncate font-semibold text-foreground">{neighbours.next.title}</span>
            </span>
            <ArrowLeft className="h-4 w-4 shrink-0 rotate-180 text-muted-foreground" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  )
}
