import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { COLUMNS, type CardData, type CardValues, type ColumnId } from '../types'
import Column from '../components/Column'
import CardModal from '../components/CardModal'
import './pages.css'

interface CardRow {
  id: string
  board_id: string
  title: string
  description: string
  assignee: string
  priority: CardData['priority']
  due_date: string
  column: ColumnId
}

const toCard = (r: CardRow): CardData => ({
  id: r.id,
  boardId: r.board_id,
  title: r.title,
  description: r.description ?? '',
  assignee: r.assignee,
  priority: r.priority,
  dueDate: r.due_date,
  column: r.column,
})

interface Props {
  boardId: string
  onBack: () => void
}

/** One board: breadcrumb, column count and the kanban columns. */
export default function BoardView({ boardId, onBack }: Props) {
  const [boardName, setBoardName] = useState('')
  const [cards, setCards] = useState<CardData[]>([])
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<CardData | null>(null)
  const [newColumn, setNewColumn] = useState<ColumnId>('todo')

  useEffect(() => {
    supabase
      .from('boards')
      .select('name')
      .eq('id', boardId)
      .single()
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setBoardName(data.name)
      })
    supabase
      .from('cards')
      .select('*')
      .eq('board_id', boardId)
      .order('created_at')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setCards((data as CardRow[]).map(toCard))
      })
  }, [boardId])

  const openNew = (column: ColumnId) => {
    setEditing(null)
    setNewColumn(column)
    setModalOpen(true)
  }
  const openEdit = (card: CardData) => {
    setEditing(card)
    setModalOpen(true)
  }
  const close = () => setModalOpen(false)

  const save = async (values: CardValues): Promise<string | null> => {
    const fields = {
      title: values.title,
      description: values.description,
      assignee: values.assignee,
      priority: values.priority,
      due_date: values.dueDate,
      column: values.column,
    }
    setError('')
    if (editing) {
      const { error } = await supabase.from('cards').update(fields).eq('id', editing.id)
      if (error) return error.message
      setCards((prev) => prev.map((c) => (c.id === editing.id ? { ...c, ...values } : c)))
    } else {
      const { data, error } = await supabase
        .from('cards')
        .insert({ ...fields, board_id: boardId })
        .select()
        .single()
      if (error) return error.message
      setCards((prev) => [...prev, toCard(data as CardRow)])
    }
    close()
    return null
  }

  const remove = async (id: string) => {
    const previous = cards
    close()
    setCards((prev) => prev.filter((c) => c.id !== id))
    const { error } = await supabase.from('cards').delete().eq('id', id)
    if (error) {
      setCards(previous)
      setError(error.message)
    }
  }

  const move = async (id: string, column: ColumnId) => {
    const previous = cards
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, column } : c)))
    const { error } = await supabase.from('cards').update({ column }).eq('id', id)
    if (error) {
      setCards(previous)
      setError(error.message)
    }
  }

  return (
    <main className="page page--board">
      <div className="breadcrumb">
        <button type="button" className="breadcrumb__link" onClick={onBack}>
          Boards
        </button>
        <span className="breadcrumb__sep">/</span>
        <h1 className="breadcrumb__name">{boardName}</h1>
        <span className="breadcrumb__count">{COLUMNS.length} columns</span>
      </div>
      {error && (
        <div className="notice notice--error" role="alert">
          {error}{' '}
          <button type="button" className="breadcrumb__link" onClick={() => setError('')}>
            Dismiss
          </button>
        </div>
      )}
      <div className="columns">
        {COLUMNS.map((col) => (
          <Column
            key={col.id}
            id={col.id}
            label={col.label}
            cards={cards.filter((c) => c.column === col.id)}
            onDropCard={move}
            onAddCard={openNew}
            onOpenCard={openEdit}
          />
        ))}
      </div>
      {modalOpen && <CardModal card={editing} defaultColumn={newColumn} onSave={save} onDelete={remove} onClose={close} />}
    </main>
  )
}
