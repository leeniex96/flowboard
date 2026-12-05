import { describe, expect, it } from 'vitest'
import { act, screen, waitFor, within } from '@testing-library/react'
import App from './App'
import { supabaseMock } from './test/supabase-mock'
import { cardRow, renderApp, seedBoard } from './test/render'

const session = { user: { email: 'sam@example.com' } }
const signedIn = () => supabaseMock.auth.getSession.mockResolvedValue({ data: { session } })

describe('App', () => {
  it('shows the sign-in screen when there is no session', async () => {
    renderApp(<App />)
    expect(await screen.findByRole('heading', { name: 'FlowBoard' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('shows the dashboard with landmarks when signed in', async () => {
    signedIn()
    supabaseMock.respond('boards.select', { data: [{ id: 'b1', name: 'Roadmap', created_at: '2026-05-07T12:00:00Z' }], error: null })
    renderApp(<App />)
    expect(await screen.findByRole('heading', { name: 'My Boards' })).toBeInTheDocument()
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    const link = await within(await screen.findByRole('list')).findByRole('link', { name: /Roadmap/ })
    expect(link).toHaveAttribute('href', '#/board/b1')
    expect(link).toHaveTextContent('Created May 7, 2026')
    expect(document.title).toBe('My Boards – FlowBoard')
  })

  it('routes to a board from the hash and back, and sets the page title', async () => {
    signedIn()
    seedBoard([cardRow()])
    supabaseMock.respond('boards.select', (c) => ({ data: c.single ? { name: 'Roadmap' } : [], error: null }))
    window.location.hash = '#/board/b1'
    renderApp(<App />)
    expect(await screen.findByRole('heading', { name: 'Roadmap' })).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Roadmap – FlowBoard'))
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()

    act(() => {
      window.location.hash = '#/'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(await screen.findByRole('heading', { name: 'My Boards' })).toBeInTheDocument()
  })

  it('signs out through Supabase', async () => {
    signedIn()
    const { user } = renderApp(<App />)
    await user.click(await screen.findByRole('button', { name: 'Sign out' }))
    expect(supabaseMock.auth.signOut).toHaveBeenCalled()
  })
})
