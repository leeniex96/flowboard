import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AnnouncerProvider } from '../lib/announce'
import { supabaseMock } from './supabase-mock'

/** Renders with the live-region provider the real app wraps everything in. */
export function renderApp(ui: ReactElement) {
  const user = userEvent.setup()
  // Mirror index.html: the app mounts in #root, which a modal marks inert.
  const root = document.createElement('div')
  root.id = 'root'
  document.body.appendChild(root)
  const result = render(<AnnouncerProvider>{ui}</AnnouncerProvider>, { container: root })
  return { user, ...result }
}

/** The polite live region's current text. */
export const announced = () =>
  document.querySelector('[role="status"][aria-live="polite"]')?.textContent?.replace(/​/g, '') ?? ''

export const cardRow = (over: Partial<Record<string, unknown>> = {}) => ({
  id: 'c1',
  board_id: 'b1',
  title: 'Write docs',
  description: 'Cover the API',
  assignee: 'Sam Lee',
  priority: 'High',
  due_date: '2026-06-14',
  column: 'todo',
  ...over,
})

/** Seed the board name and its cards. */
export function seedBoard(rows: ReturnType<typeof cardRow>[]) {
  supabaseMock.respond('boards.select', { data: { name: 'Roadmap' }, error: null })
  supabaseMock.respond('cards.select', { data: rows, error: null })
}
