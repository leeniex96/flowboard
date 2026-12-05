/** "2026-06-14" -> "Jun 14". Parsed as a local date so the day never shifts with timezone. */
export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** ISO timestamp -> "Created May 7, 2026". */
export function formatCreated(iso: string): string {
  const date = new Date(iso)
  return `Created ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
}
