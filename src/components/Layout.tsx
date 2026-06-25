import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { BarChart3, Droplets, GraduationCap, LayoutDashboard, Search } from 'lucide-react'
import { useProgressData } from '@/store/useStore'
import { topics } from '@/data/content'
import { overallMastery } from '@/lib/mastery'
import { ThemeToggle } from '@/components/ThemeToggle'
import { SearchDialog } from '@/components/SearchDialog'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/', label: 'Übersicht', icon: LayoutDashboard, end: true },
  { to: '/pruefung', label: 'Prüfung', icon: GraduationCap, end: false },
  { to: '/fortschritt', label: 'Fortschritt', icon: BarChart3, end: false },
]

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-sm">
        <Droplets className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <div className="text-sm font-extrabold tracking-tight text-foreground">LF06 Trinkwasser</div>
        <div className="text-[11px] text-muted-foreground">Technischer Systemplaner SHK</div>
      </div>
    </div>
  )
}

export function Layout() {
  const [searchOpen, setSearchOpen] = useState(false)
  const data = useProgressData()
  const overall = overallMastery(topics, data)

  // ⌘K / Ctrl+K opens search anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-dvh md:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border/60 bg-card/60 px-4 py-5 backdrop-blur md:flex">
        <NavLink to="/" className="px-1">
          <Brand />
        </NavLink>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="mt-6 flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Suchen…</span>
          <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold">
            ⌘K
          </kbd>
        </button>

        <nav className="mt-6 flex flex-col gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/12 text-primary'
                    : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground',
                )
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-xl border border-border/60 bg-background/50 p-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Gesamtfortschritt</span>
            <span className="font-bold text-foreground">{overall}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700"
              style={{ width: `${overall}%` }}
            />
          </div>
          <div className="mt-3 flex justify-end">
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border/60 bg-card/80 px-4 py-3 backdrop-blur md:hidden">
        <NavLink to="/">
          <Brand />
        </NavLink>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Suche öffnen"
            className="grid h-10 w-10 place-items-center rounded-lg border border-input bg-card text-foreground"
          >
            <Search className="h-5 w-5" />
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 pb-24 pt-6 md:px-8 md:pb-10 md:pt-8">
        <div className="mx-auto w-full max-w-5xl">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border/60 bg-card/90 backdrop-blur md:hidden">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground',
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground"
        >
          <Search className="h-5 w-5" />
          Suche
        </button>
      </nav>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}
