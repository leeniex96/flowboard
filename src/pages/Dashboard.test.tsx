import { describe, expect, it } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import Dashboard from './Dashboard'
import { supabaseMock } from '../test/supabase-mock'
import { announced, renderApp } from '../test/render'

describe('Dashboard', () => {
  it('shows an empty state when there are no boards', async () => {
    renderApp(<Dashboard />)
    expect(await screen.findByText(/No boards yet/)).toBeInTheDocument()
    expect(announced()).toBe('0 boards loaded')
  })

  it('creates a board with a trimmed name and lists it', async () => {
    const { user } = renderApp(<Dashboard />)
    await user.click(await screen.findByRole('button', { name: 'New Board' }))
    await user.type(screen.getByLabelText(/^Board name/), '  Launch  ')
    await user.click(screen.getByRole('button', { name: 'Create' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(supabaseMock.callsFor('boards', 'insert')[0].payload).toEqual({ name: 'Launch' })
    expect(screen.getByRole('link', { name: /Launch/ })).toBeInTheDocument()
    expect(announced()).toBe('Board Launch created')
  })

  it('shows a load error', async () => {
    supabaseMock.respond('boards.select', { data: null, error: { message: 'no access' } })
    renderApp(<Dashboard />)
    expect(await screen.findByRole('alert')).toHaveTextContent('no access')
  })
})
