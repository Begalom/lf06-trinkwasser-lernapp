import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Droplets } from 'lucide-react'
import { useStore } from '@/store/useStore'
import { Layout } from '@/components/Layout'
import { Dashboard } from '@/pages/Dashboard'

// Code-split the heavier / less-frequent routes (recharts lives here).
const TopicView = lazy(() => import('@/pages/TopicView').then((m) => ({ default: m.TopicView })))
const ExamMode = lazy(() => import('@/pages/ExamMode').then((m) => ({ default: m.ExamMode })))
const ProgressPage = lazy(() => import('@/pages/ProgressPage').then((m) => ({ default: m.ProgressPage })))
const NotFound = lazy(() => import('@/pages/NotFound').then((m) => ({ default: m.NotFound })))

const STORAGE_KEY = 'lf06-trinkwasser-progress'

/** Apply the persisted theme; on a brand-new install, follow the OS preference. */
function useTheme() {
  const theme = useStore((s) => s.theme)
  const setTheme = useStore((s) => s.setTheme)

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY) && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      setTheme('dark')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])
}

/** Scroll to the top whenever the route changes. */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

function PageLoader() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <Droplets className="h-8 w-8 animate-pulse text-primary" />
    </div>
  )
}

function AppRoutes() {
  useTheme()
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/thema/:topicId" element={<TopicView />} />
            <Route path="/pruefung" element={<ExamMode />} />
            <Route path="/fortschritt" element={<ProgressPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  )
}

// Strip the trailing slash from Vite's BASE_URL so React Router matches under
// the GitHub Pages subpath (e.g. "/lf06-trinkwasser-lernapp"); "/" in dev.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <AppRoutes />
    </BrowserRouter>
  )
}
