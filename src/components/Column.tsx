import { useState } from 'react'
import type { CardData, ColumnId } from '../types'
import KanbanCard from './KanbanCard'
import Button from './ui/Button'
import CountBadge from './ui/CountBadge'
import Icon from './ui/Icon'
import './Column.css'

interface Props {
  id: ColumnId
  label: string
  cards: CardData[]
  onDropCard: (cardId: string, column: ColumnId) => void
  onAddCard: (column: ColumnId) => void
  onOpenCard: (card: CardData) => void
  onMoveCard: (cardId: string, column: ColumnId) => void
}

/** One kanban column: name + count, cards (or the empty drop zone), and an Add card button. */
export default function Column({ id, label, cards, onDropCard, onAddCard, onOpenCard, onMoveCard }: Props) {
  const [over, setOver] = useState(false)

  return (
    <section
      className={`column${over ? ' column--over' : ''}`}
      aria-labelledby={`column-${id}-title`}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        const cardId = e.dataTransfer.getData('text/plain')
        if (cardId) onDropCard(cardId, id)
      }}
    >
      <header className="column__header">
        <h2 id={`column-${id}-title`} className="column__name">{label}</h2>
        <CountBadge count={cards.length} />
      </header>

      {cards.length === 0 ? (
        <div className="column__empty">
          <Icon name="upload" />
          <p>No cards yet. Drag a card here or use Add card.</p>
        </div>
      ) : (
        <ul className="column__cards">
          {cards.map((c) => (
            <li key={c.id}>
              <KanbanCard card={c} onOpen={onOpenCard} onMove={onMoveCard} />
            </li>
          ))}
        </ul>
      )}

      <Button variant="ghost-muted" icon="plus" className="column__add" onClick={() => onAddCard(id)}>
        Add card
      </Button>
    </section>
  )
}
