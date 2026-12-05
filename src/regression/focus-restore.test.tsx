/** Closing a dialog must return focus to the control that opened it (WCAG 2.4.3). */
import { describe, expect, it } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import BoardView from '../pages/BoardView'
import Dashboard from '../pages/Dashboard'
import { renderApp, cardRow, seedBoard } from '../test/render'
import { supabaseMock } from '../test/supabase-mock'

describe('focus returns to the opener after a dialog closes', () => {
  it('card dialog -> the card button (Escape)', async () => {
    seedBoard([cardRow()])
    const { user } = renderApp(<BoardView boardId="b1" />)
    const cardButton = await screen.findByRole('button', { name: /Write docs/ })
    await user.click(cardButton)
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(cardButton).toHaveFocus()
  })

  it('card dialog -> the Add card button (Cancel)', async () => {
    seedBoard([])
    const { user } = renderApp(<BoardView boardId="b1" />)
    const [add] = await screen.findAllByRole('button', { name: 'Add card' })
    await user.click(add)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(add).toHaveFocus()
  })

  it('create-board dialog -> the New Board button', async () => {
    supabaseMock.respond('boards.select', { data: [], error: null })
    const { user } = renderApp(<Dashboard />)
    const newBoard = await screen.findByRole('button', { name: 'New Board' })
    await user.click(newBoard)
    await user.keyboard('{Escape}')
    expect(newBoard).toHaveFocus()
  })
})
