// Resolves a lucide icon name (stored as a string in content/badges) to its
// React component, with a safe fallback.
import {
  Link2,
  Recycle,
  Snowflake,
  FlaskConical,
  Droplets,
  TestTube,
  Gauge,
  Settings2,
  House,
  Network,
  ShieldAlert,
  Boxes,
  Biohazard,
  Sparkles,
  Repeat,
  Flame,
  CalendarCheck,
  Target,
  GraduationCap,
  TrendingUp,
  Crown,
  Circle,
  type LucideProps,
} from 'lucide-react'

const ICONS = {
  Link2,
  Recycle,
  Snowflake,
  FlaskConical,
  Droplets,
  TestTube,
  Gauge,
  Settings2,
  House,
  Network,
  ShieldAlert,
  Boxes,
  Biohazard,
  Sparkles,
  Repeat,
  Flame,
  CalendarCheck,
  Target,
  GraduationCap,
  TrendingUp,
  Crown,
} as const

export function TopicIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICONS[name as keyof typeof ICONS] ?? Circle
  return <Icon {...props} />
}
