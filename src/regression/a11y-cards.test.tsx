/** Locks in the accessibility fixes made to cards, columns and modals. */
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import KanbanCard from '../components/KanbanCard'
import Column from '../components/Column'
import CardModal from '../components/CardModal'
import CreateBoardModal from '../components/CreateBoardModal'
import Avatar from '../components/ui/Avatar'
import CountBadge from '../components/ui/CountBadge'
import Navbar from '../components/Navbar'
import { renderApp, announced } from '../test/render'
import type { CardData } from '../types'

const card: CardData = {
  id: 'c1',
  boardId: 'b1',
  title: 'Write docs',
  description: '',
  assignee: 'Sam Lee',
  priority: 'High',
  dueDate: '2026-06-14',
  column: 'todo',
}

describe('a11y: cards', () => {
  it('opens from a native <button>, not a clickable div', () => {
    const onOpen = vi.fn()
    renderApp(<KanbanCard card={card} onOpen={onOpen} onMove={vi.fn()} />)
    const open = screen.getByRole('button', { name: /Write docs/ })
    expect(open.tagName).toBe('BUTTON')
    fireEvent.click(open)
    expect(onOpen).toHaveBeenCalledWith(card)
  })

  it('has a keyboard "Move to" select with a per-card accessible name', () => {
    renderApp(<KanbanCard card={card} onOpen={vi.fn()} onMove={vi.fn()} />)
    expect(screen.getByRole('combobox', { name: 'Move Write docs to' })).toBeInTheDocument()
  })

  it('reads the due date as "Due …" with a machine-readable <time>', () => {
    renderApp(<KanbanCard card={card} onOpen={vi.fn()} onMove={vi.fn()} />)
    const time = screen.getByText('Jun 14').closest('time')!
    expect(time).toHaveAttribute('datetime', '2026-06-14')
    expect(time).toHaveTextContent('Due Jun 14')
  })

  it('hides the decorative card avatar so the assignee is not read twice', () => {
    renderApp(<KanbanCard card={card} onOpen={vi.fn()} onMove={vi.fn()} />)
    expect(document.querySelector('.avatar')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getAllByText('Sam Lee')).toHaveLength(1)
  })
})

describe('a11y: columns, counts and landmarks', () => {
  it('labels each column region by its heading and lists cards as a list', () => {
    renderApp(
      <Column id="todo" label="To Do" cards={[card]} onDropCard={vi.fn()} onAddCard={vi.fn()} onOpenCard={vi.fn()} onMoveCard={vi.fn()} />,
    )
    const region = screen.getByRole('region', { name: 'To Do' })
    expect(within(region).getByRole('list')).toBeInTheDocument()
    expect(within(region).getAllByRole('listitem')).toHaveLength(1)
  })

  it('gives the count badge a spoken unit with correct pluralisation', () => {
    const { rerender } = renderApp(<CountBadge count={1} />)
    expect(screen.getByText('1').parentElement).toHaveTextContent('1 card')
    rerender(<CountBadge count={3} />)
    expect(screen.getByText('3').parentElement).toHaveTextContent('3 cards')
  })

  it('names the navbar avatar and uses a labelled nav landmark', () => {
    renderApp(<Navbar userEmail="sam@example.com" onSignOut={vi.fn()} />)
    expect(screen.getByRole('img', { name: 'Signed in as sam@example.com' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    // The logo link duplicates "Boards", so it is hidden from assistive tech.
    expect(screen.getAllByRole('link', { name: /Boards/ })).toHaveLength(1)
  })

  it('falls back to "?" for an empty avatar name', () => {
    renderApp(<Avatar name="  " />)
    expect(screen.getByRole('img')).toHaveTextContent('?')
  })

  it('announces changes through a polite live region', () => {
    renderApp(<CreateBoardModal onCreate={async () => null} onClose={vi.fn()} />)
    expect(document.querySelector('[role="status"][aria-live="polite"]')).toHaveAttribute('aria-atomic', 'true')
  })
})

describe('a11y: modal behaviour', () => {
  const open = () => renderApp(<CardModal card={card} defaultColumn="todo" onSave={async () => null} onDelete={vi.fn()} onClose={vi.fn()} />)

  it('is a labelled modal dialog', () => {
    open()
    expect(screen.getByRole('dialog', { name: 'Edit card' })).toHaveAttribute('aria-modal', 'true')
  })

  it('makes the page behind inert and locks scroll, then restores both on close', () => {
    const { unmount } = open()
    expect(document.getElementById('root')).toHaveAttribute('inert')
    expect(document.body.style.overflow).toBe('hidden')
    unmount()
    expect(document.getElementById('root')).not.toHaveAttribute('inert')
    expect(document.body.style.overflow).not.toBe('hidden')
  })

  it('closes on Escape', () => {
    const onClose = vi.fn()
    renderApp(<CardModal card={card} defaultColumn="todo" onSave={async () => null} onClose={onClose} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('traps Tab inside the dialog in both directions', () => {
    open()
    const dialog = screen.getByRole('dialog')
    const items = Array.from(dialog.querySelectorAll<HTMLElement>('button, input, select, textarea'))
    const last = items[items.length - 1]
    last.focus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(items[0]).toHaveFocus()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(last).toHaveFocus()
  })

  it('does not close when a text selection drag ends on the backdrop', () => {
    const onClose = vi.fn()
    renderApp(<CardModal card={card} defaultColumn="todo" onSave={async () => null} onClose={onClose} />)
    const overlay = screen.getByRole('dialog').parentElement!
    fireEvent.mouseDown(screen.getByLabelText(/^Name/))
    fireEvent.click(overlay)
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.mouseDown(overlay)
    fireEvent.click(overlay)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('returns focus to the control that opened it', () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()
    const { unmount } = open()
    unmount()
    expect(trigger).toHaveFocus()
    trigger.remove()
  })

  it('moves focus to "Keep" when asking to delete, and back to "Delete card" on Keep', async () => {
    const { user } = open()
    await user.click(screen.getByRole('button', { name: 'Delete card' }))
    expect(screen.getByRole('button', { name: 'Keep' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Keep' }))
    expect(screen.getByRole('button', { name: 'Delete card' })).toHaveFocus()
  })
})

describe('a11y: form fields', () => {
  it('shows "(required)" cues and native required on mandatory fields only', () => {
    renderApp(<CardModal card={null} defaultColumn="todo" onSave={async () => null} onClose={vi.fn()} />)
    for (const label of [/^Name/, /^Assignee/, /^Due Date/]) {
      expect(screen.getByLabelText(label)).toBeRequired()
    }
    expect(screen.getByLabelText('Description')).not.toBeRequired()
    expect(screen.getAllByText(/\(required\)/)).toHaveLength(3)
  })

  it('links a validation error to its field and marks it invalid', async () => {
    const onSave = vi.fn()
    const { user } = renderApp(<CardModal card={{ ...card, title: '   ' }} defaultColumn="todo" onSave={onSave} onClose={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    const name = screen.getByLabelText(/^Name/)
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAccessibleDescription(/Enter a name for the card/)
    expect(onSave).not.toHaveBeenCalled()
    // Typing clears the error.
    await user.type(name, 'x')
    expect(name).not.toHaveAttribute('aria-invalid')
  })

  it('keeps the Save button focusable while saving (aria-disabled, not disabled) and blocks double submits', async () => {
    let finish!: (v: string | null) => void
    const onSave = vi.fn(() => new Promise<string | null>((r) => (finish = r)))
    const { user } = renderApp(<CardModal card={card} defaultColumn="todo" onSave={onSave} onClose={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    const saving = screen.getByRole('button', { name: 'Saving…' })
    expect(saving).not.toBeDisabled()
    expect(saving).toHaveAttribute('aria-disabled', 'true')
    await user.click(saving)
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(announced()).toBe('Saving card…')
    finish('nope')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument())
  })

  it('create-board modal validates, trims and does not disable its submit', async () => {
    const onCreate = vi.fn().mockResolvedValue(null)
    const { user } = renderApp(<CreateBoardModal onCreate={onCreate} onClose={vi.fn()} />)
    const name = screen.getByLabelText(/^Board name/)
    expect(name).toBeRequired()
    expect(name).toHaveAttribute('maxlength', '100')
    await user.type(name, '   ')
    await user.click(screen.getByRole('button', { name: 'Create' }))
    expect(screen.getByText('Enter a name for the board.')).toBeInTheDocument()
    await user.type(name, '  Roadmap ')
    await user.click(screen.getByRole('button', { name: 'Create' }))
    expect(onCreate).toHaveBeenCalledExactlyOnceWith('Roadmap')
  })
})
