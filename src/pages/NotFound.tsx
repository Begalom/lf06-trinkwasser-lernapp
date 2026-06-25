import { Link } from 'react-router-dom'
import { Droplets } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow">
        <Droplets className="h-8 w-8" />
      </span>
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">404</h1>
        <p className="mt-1 text-muted-foreground">Diese Seite ist im Wasserkreislauf versickert.</p>
      </div>
      <Button asChild>
        <Link to="/">Zurück zur Übersicht</Link>
      </Button>
    </div>
  )
}
