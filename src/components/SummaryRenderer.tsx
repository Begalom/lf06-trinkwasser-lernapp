import { AlertTriangle, Info, Lightbulb } from 'lucide-react'
import type { SummaryBlock } from '@/data/types'
import { cn } from '@/lib/utils'

const CALLOUTS = {
  merke: {
    label: 'Merke',
    icon: Lightbulb,
    box: 'border-success/30 bg-success/10',
    text: 'text-success',
  },
  info: {
    label: 'Info',
    icon: Info,
    box: 'border-primary/30 bg-primary/10',
    text: 'text-primary',
  },
  warning: {
    label: 'Achtung',
    icon: AlertTriangle,
    box: 'border-warning/40 bg-warning/12',
    text: 'text-warning',
  },
} as const

function Callout({ kind, text }: { kind: keyof typeof CALLOUTS; text: string }) {
  const c = CALLOUTS[kind]
  const Icon = c.icon
  return (
    <div className={cn('flex gap-3 rounded-xl border p-4', c.box)}>
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', c.text)} aria-hidden />
      <div className="space-y-0.5">
        <div className={cn('text-xs font-bold uppercase tracking-wide', c.text)}>{c.label}</div>
        <p className="text-sm leading-relaxed text-foreground/90">{text}</p>
      </div>
    </div>
  )
}

export function SummaryRenderer({ blocks }: { blocks: SummaryBlock[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'heading':
            return (
              <h3
                key={i}
                className="flex items-center gap-2.5 pt-1 text-lg font-bold tracking-tight text-foreground"
              >
                <span className="h-5 w-1.5 rounded-full bg-gradient-to-b from-primary to-accent" aria-hidden />
                {block.text}
              </h3>
            )
          case 'paragraph':
            return (
              <p key={i} className="text-[0.95rem] leading-relaxed text-foreground/85">
                {block.text}
              </p>
            )
          case 'list': {
            const Tag = block.ordered ? 'ol' : 'ul'
            return (
              <div key={i} className="space-y-2">
                {block.text && (
                  <p className="text-[0.95rem] font-medium text-foreground">{block.text}</p>
                )}
                <Tag
                  className={cn(
                    'space-y-1.5 pl-1 text-[0.95rem] leading-relaxed text-foreground/85',
                    block.ordered ? 'list-none' : '',
                  )}
                >
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-2.5">
                    {block.ordered ? (
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                        {j + 1}
                      </span>
                    ) : (
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                    )}
                    <span>{item}</span>
                  </li>
                ))}
                </Tag>
              </div>
            )
          }
          case 'table':
            return (
              <div
                key={i}
                className="scrollbar-thin overflow-x-auto rounded-xl border border-border/70"
              >
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-primary/10 text-left">
                      {block.headers.map((h, j) => (
                        <th key={j} className="px-3.5 py-2.5 font-semibold text-primary">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr
                        key={r}
                        className="border-t border-border/60 odd:bg-card even:bg-muted/40"
                      >
                        {row.map((cell, c) => (
                          <td
                            key={c}
                            className={cn(
                              'px-3.5 py-2.5 align-top text-foreground/85',
                              c === 0 && 'font-medium text-foreground',
                            )}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case 'merke':
            return <Callout key={i} kind="merke" text={block.text} />
          case 'info':
            return <Callout key={i} kind="info" text={block.text} />
          case 'warning':
            return <Callout key={i} kind="warning" text={block.text} />
          default:
            return null
        }
      })}
    </div>
  )
}
