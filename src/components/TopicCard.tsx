import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import type { Topic } from '@/data/types'
import { useProgressData } from '@/store/useStore'
import { allCardsMastered, dueCount, topicMastery } from '@/lib/mastery'
import { TopicIcon } from '@/components/TopicIcon'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function TopicCard({ topic, index = 0 }: { topic: Topic; index?: number }) {
  const data = useProgressData()
  const mastery = topicMastery(topic, data)
  const due = dueCount(topic, data, Date.now())
  const mastered = allCardsMastered(topic, data)

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.3) }}
    >
      <Link
        to={`/thema/${topic.id}`}
        className="group block h-full rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary transition-colors group-hover:from-primary/25 group-hover:to-accent/25">
            <TopicIcon name={topic.icon} className="h-6 w-6" />
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">
            {topic.number}
          </span>
        </div>

        <h3 className="mt-4 line-clamp-2 font-bold leading-snug text-foreground">{topic.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{topic.subtitle}</p>

        <div className="mt-4 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-700',
                mastered ? 'bg-success' : 'bg-gradient-to-r from-primary to-accent',
              )}
              style={{ width: `${mastery}%` }}
            />
          </div>
          <span className="w-9 text-right text-xs font-bold text-foreground">{mastery}%</span>
        </div>

        <div className="mt-3 flex items-center gap-2">
          {mastered ? (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" /> Gemeistert
            </Badge>
          ) : due > 0 ? (
            <Badge variant="default">{due} fällig</Badge>
          ) : (
            <Badge variant="outline">{topic.flashcards.length} Karten</Badge>
          )}
        </div>
      </Link>
    </motion.div>
  )
}
