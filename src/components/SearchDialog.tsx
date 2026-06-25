import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Layers, ListChecks, Search as SearchIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { TopicIcon } from '@/components/TopicIcon'
import { search, type SearchEntry, type SearchKind } from '@/lib/search'
import { cn } from '@/lib/utils'

const KIND_META: Record<SearchKind, { label: string; icon: typeof BookOpen }> = {
  topic: { label: 'Thema', icon: BookOpen },
  flashcard: { label: 'Karteikarte', icon: Layers },
  question: { label: 'Frage', icon: ListChecks },
}

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const results = useMemo(() => search(query), [query])

  // Clear the query whenever the dialog re-opens.
  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  function go(entry: SearchEntry) {
    const url = entry.tab ? `/thema/${entry.topicId}?tab=${entry.tab}` : `/thema/${entry.topicId}`
    onOpenChange(false)
    navigate(url)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="top-[8vh] p-0">
        <DialogTitle className="sr-only">Suche</DialogTitle>
        <div className="flex items-center gap-3 border-b border-border/60 px-4">
          <SearchIcon className="h-5 w-5 shrink-0 text-muted-foreground" />
          {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Themen, Karten und Fragen durchsuchen…"
            className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
            aria-label="Suche"
          />
        </div>

        <div className="scrollbar-thin max-h-[60vh] overflow-y-auto p-2">
          {query.trim() === '' ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              Tippe, um alle 13 Themen, {''}
              Karteikarten und Prüfungsfragen zu durchsuchen.
            </p>
          ) : results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              Keine Treffer für „{query}“.
            </p>
          ) : (
            <ul className="space-y-1">
              {results.map((entry, i) => {
                const meta = KIND_META[entry.kind]
                const KindIcon = meta.icon
                return (
                  <li key={`${entry.kind}-${entry.topicId}-${i}`}>
                    <button
                      type="button"
                      onClick={() => go(entry)}
                      className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-secondary/70 focus-visible:bg-secondary/70 focus-visible:outline-none"
                    >
                      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                        <TopicIcon name={entry.topicIcon} className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-foreground">{entry.title}</span>
                        </span>
                        <span className="line-clamp-1 text-xs text-muted-foreground">{entry.snippet}</span>
                      </span>
                      <span
                        className={cn(
                          'mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium',
                          'bg-muted text-muted-foreground',
                        )}
                      >
                        <KindIcon className="h-3 w-3" />
                        {meta.label}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-border/60 px-4 py-2 text-[11px] text-muted-foreground">
          <span>{query.trim() && results.length > 0 ? `${results.length} Treffer` : ''}</span>
          <span>
            <kbd className="font-sans font-semibold">Esc</kbd> schließen
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
