// Small date helpers for streak tracking and daily mastery snapshots.
// Everything works on local-time "YYYY-MM-DD" day keys.

export const DAY_MS = 86_400_000

/** Local-time day key, e.g. "2026-06-25". */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Whole-day difference between two day keys (b - a). */
export function diffDays(a: string, b: string): number {
  const da = new Date(`${a}T00:00:00`).getTime()
  const db = new Date(`${b}T00:00:00`).getTime()
  return Math.round((db - da) / DAY_MS)
}

/** True if `prev` is exactly the day before `today`. */
export function isYesterday(prev: string, today: string): boolean {
  return diffDays(prev, today) === 1
}

/** Short German date label, e.g. "25.06.". */
export function shortDate(key: string): string {
  const [, m, d] = key.split('-')
  return `${d}.${m}.`
}

/** Format seconds as "M:SS". */
export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
