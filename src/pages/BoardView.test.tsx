import { describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import BoardView from './BoardView'
import { supabaseMock } from '../test/supabase-mock'
import { announced, cardRow, renderApp, seedBoard } from '../test/render'

const column = (name: string) => screen.getByRole('region', { name })
const cardsIn = (name: string) => within(column(name)).queryAllByRole('listitem')

async function renderBoard(rows = [cardRow()]) {
  seedBoard(rows)
  const utils = renderApp(<BoardView boardId="b1" />)
  await screen.findByRole('heading', { name: 'Roadmap' })
  await waitFor(() => expect(screen.queryByText('Loading board…')).not.toBeInTheDocument())
  return utils
}

describe('BoardView: loading', () => {
  it('queries only this board and sorts cards into their columns', async () => {
    await renderBoard([
      cardRow({ id: 'c1', title: 'A', column: 'todo' }),
      cardRow({ id: 'c2', title: 'B', column: 'in-review' }),
      cardRow({ id: 'c3', title: 'C', column: 'done' }),
    ])
    expect(supabaseMock.callsFor('cards', 'select')[0].filters).toEqual([['board_id', 'b1']])
    expect(cardsIn('To Do')).toHaveLength(1)
    expect(cardsIn('In Progress')).toHaveLength(0)
    expect(within(column('In Review')).getByText('B')).toBeInTheDocument()
    expect(within(column('Done')).getByText('C')).toBeInTheDocument()
    expect(announced()).toBe('Board loaded, 3 cards')
  })

  it('shows the error when cards fail to load', async () => {
    supabaseMock.respond('boards.select', { data: { name: 'Roadmap' }, error: null })
    supabaseMock.respond('cards.select', { data: null, error: { message: 'boom' } })
    renderApp(<BoardView boardId="b1" />)
    expect(await screen.findByRole('alert')).toHaveTextContent('boom')
  })
})

describe('BoardView: creating cards', () => {
  it('creates a card in the column whose Add card button was used', async () => {
    const { user } = await renderBoard([])
    await user.click(within(column('In Review')).getByRole('button', { name: 'Add card' }))

    const dialog = screen.getByRole('dialog', { name: 'New card' })
    expect(within(dialog).getByLabelText('Status')).toHaveValue('in-review')

    await user.type(within(dialog).getByLabelText(/^Name/), '  Ship it  ')
    await user.type(within(dialog).getByLabelText(/^Assignee/), 'Sam')
    fireEvent.change(within(dialog).getByLabelText(/^Due Date/), { target: { value: '2026-07-01' } })
    await user.selectOptions(within(dialog).getByLabelText('Priority'), 'Low')
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const [insert] = supabaseMock.callsFor('cards', 'insert')
    expect(insert.payload).toEqual({
      title: 'Ship it',
      description: '',
      assignee: 'Sam',
      priority: 'Low',
      due_date: '2026-07-01',
      column: 'in-review',
      board_id: 'b1',
    })
    expect(within(column('In Review')).getByText('Ship it')).toBeInTheDocument()
    expect(announced()).toBe('Card Ship it created')
  })

  it('refuses a blank name without calling the database', async () => {
    const { user } = await renderBoard([])
    await user.click(within(column('To Do')).getByRole('button', { name: 'Add card' }))
    await user.type(screen.getByLabelText(/^Name/), '   ')
    await user.type(screen.getByLabelText(/^Assignee/), 'Sam')
    fireEvent.change(screen.getByLabelText(/^Due Date/), { target: { value: '2026-07-01' } })
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByText('Enter a name for the card.')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Name/)).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText(/^Name/)).toHaveFocus()
    expect(supabaseMock.callsFor('cards', 'insert')).toHaveLength(0)
  })

  it('keeps the dialog open and shows the message when the insert fails', async () => {
    supabaseMock.respond('cards.insert', { data: null, error: { message: 'insert denied' } })
    const { user } = await renderBoard([])
    await user.click(within(column('To Do')).getByRole('button', { name: 'Add card' }))
    await user.type(screen.getByLabelText(/^Name/), 'Nope')
    await user.type(screen.getByLabelText(/^Assignee/), 'Sam')
    fireEvent.change(screen.getByLabelText(/^Due Date/), { target: { value: '2026-07-01' } })
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent('insert denied')
    expect(cardsIn('To Do')).toHaveLength(0)
    // The button recovers so the user can retry.
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-disabled', 'false')
  })
})

describe('BoardView: editing cards', () => {
  it('opens a card with its values, saves changes and updates the board', async () => {
    const { user } = await renderBoard()
    await user.click(screen.getByRole('button', { name: /Write docs/ }))

    const dialog = screen.getByRole('dialog', { name: 'Edit card' })
    const name = within(dialog).getByLabelText(/^Name/)
    expect(name).toHaveValue('Write docs')
    expect(within(dialog).getByLabelText('Description')).toHaveValue('Cover the API')
    expect(within(dialog).getByLabelText('Priority')).toHaveValue('High')

    await user.clear(name)
    await user.type(name, 'Write better docs')
    await user.selectOptions(within(dialog).getByLabelText('Status'), 'done')
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const [update] = supabaseMock.callsFor('cards', 'update')
    expect(update.filters).toEqual([['id', 'c1']])
    expect(update.payload).toMatchObject({ title: 'Write better docs', column: 'done', priority: 'High' })
    expect(cardsIn('To Do')).toHaveLength(0)
    expect(within(column('Done')).getByText('Write better docs')).toBeInTheDocument()
    expect(announced()).toBe('Card Write better docs saved')
  })

  it('leaves the card untouched when the update fails', async () => {
    supabaseMock.respond('cards.update', { data: null, error: { message: 'update denied' } })
    const { user } = await renderBoard()
    await user.click(screen.getByRole('button', { name: /Write docs/ }))
    await user.type(screen.getByLabelText(/^Name/), ' edited')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent('update denied')
    expect(within(column('To Do')).getByText('Write docs')).toBeInTheDocument()
  })
})

describe('BoardView: moving cards', () => {
  it('moves a card with the "Move to" select and persists only the column', async () => {
    const { user } = await renderBoard()
    await user.selectOptions(screen.getByRole('combobox', { name: 'Move Write docs to' }), 'In Progress')

    expect(within(column('In Progress')).getByText('Write docs')).toBeInTheDocument()
    expect(cardsIn('To Do')).toHaveLength(0)
    const [update] = supabaseMock.callsFor('cards', 'update')
    expect(update.payload).toEqual({ column: 'in-progress' })
    expect(update.filters).toEqual([['id', 'c1']])
    expect(announced()).toBe('Card Write docs moved to In Progress')
  })

  it('returns focus to the moved card (it re-mounts in the new column)', async () => {
    const { user } = await renderBoard()
    await user.selectOptions(screen.getByRole('combobox', { name: 'Move Write docs to' }), 'Done')
    await waitFor(() => expect(within(column('Done')).getByRole('button', { name: /Write docs/ })).toHaveFocus())
  })

  it('moves a card when it is dropped on another column', async () => {
    await renderBoard()
    fireEvent.drop(column('Done'), { dataTransfer: { getData: () => 'c1' } })

    expect(within(column('Done')).getByText('Write docs')).toBeInTheDocument()
    await waitFor(() => expect(supabaseMock.callsFor('cards', 'update')[0].payload).toEqual({ column: 'done' }))
  })

  it('ignores drops that carry no card id', async () => {
    await renderBoard()
    fireEvent.drop(column('Done'), { dataTransfer: { getData: () => '' } })
    expect(supabaseMock.callsFor('cards', 'update')).toHaveLength(0)
  })

  it('rolls the card back and shows an error when the move fails', async () => {
    supabaseMock.respond('cards.update', { data: null, error: { message: 'move denied' } })
    const { user } = await renderBoard()
    await user.selectOptions(screen.getByRole('combobox', { name: 'Move Write docs to' }), 'Done')

    expect(await screen.findByRole('alert')).toHaveTextContent('move denied')
    expect(within(column('To Do')).getByText('Write docs')).toBeInTheDocument()
    expect(cardsIn('Done')).toHaveLength(0)
  })

  it('does not offer the card\'s current column in "Move to"', async () => {
    await renderBoard()
    const select = screen.getByRole('combobox', { name: 'Move Write docs to' })
    const options = within(select).getAllByRole('option').map((o) => o.textContent)
    expect(options).toEqual(['Move to…', 'In Progress', 'In Review', 'Done'])
  })
})

describe('BoardView: deleting cards', () => {
  async function openAndAskToDelete() {
    const utils = await renderBoard()
    await utils.user.click(screen.getByRole('button', { name: /Write docs/ }))
    await utils.user.click(screen.getByRole('button', { name: 'Delete card' }))
    return utils
  }

  it('asks for confirmation before deleting anything', async () => {
    await openAndAskToDelete()
    expect(screen.getByRole('alert')).toHaveTextContent('Delete this card?')
    expect(supabaseMock.callsFor('cards', 'delete')).toHaveLength(0)
  })

  it('Keep cancels the deletion', async () => {
    const { user } = await openAndAskToDelete()
    await user.click(screen.getByRole('button', { name: 'Keep' }))
    expect(screen.getByRole('button', { name: 'Delete card' })).toBeInTheDocument()
    expect(supabaseMock.callsFor('cards', 'delete')).toHaveLength(0)
    expect(within(column('To Do')).getByText('Write docs')).toBeInTheDocument()
  })

  it('deletes the card, closes the dialog and announces it', async () => {
    const { user } = await openAndAskToDelete()
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(cardsIn('To Do')).toHaveLength(0)
    const [del] = supabaseMock.callsFor('cards', 'delete')
    expect(del.filters).toEqual([['id', 'c1']])
    expect(announced()).toBe('Card Write docs deleted')
  })

  it('restores the card and shows an error when the delete fails', async () => {
    supabaseMock.respond('cards.delete', { data: null, error: { message: 'delete denied' } })
    const { user } = await openAndAskToDelete()
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('delete denied')
    expect(within(column('To Do')).getByText('Write docs')).toBeInTheDocument()
  })
})
