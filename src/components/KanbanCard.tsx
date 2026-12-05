import { COLUMNS, type CardData, type ColumnId } from '../types'
import { formatShortDate } from '../lib/format'
import Avatar from './ui/Avatar'
import PriorityBadge from './ui/PriorityBadge'
import './KanbanCard.css'

interface Props {
  card: CardData
  onOpen: (card: CardData) => void
  /** Keyboard / touch alternative to dragging the card into another column. */
  onMove: (cardId: string, column: ColumnId) => void
}

/** Draggable card: opens the card modal from its button; a "Move to" select is the non-drag alternative. */
export default function KanbanCard({ card, onOpen, onMove }: Props) {
  return (
    <div
      className="kanban-card"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', card.id)
        e.dataTransfer.effectAllowed = 'move'
      }}
    >
      <button type="button" className="kanban-card__open" data-card-open={card.id} onClick={() => onOpen(card)}>
        <span className="kanban-card__title">{card.title}</span>
        <span className="kanban-card__meta">
          <PriorityBadge priority={card.priority} />
          <time className="kanban-card__date" dateTime={card.dueDate}>
            <span className="sr-only">Due </span>
            {formatShortDate(card.dueDate)}
          </time>
        </span>
        {card.assignee && (
          <span className="kanban-card__assignee">
            <Avatar name={card.assignee} size="card" />
            <span>{card.assignee}</span>
          </span>
        )}
      </button>
      <select
        className="kanban-card__move"
        aria-label={`Move ${card.title} to`}
        value=""
        onChange={(e) => {
          if (e.target.value) onMove(card.id, e.target.value as ColumnId)
        }}
      >
        <option value="">Move to…</option>
        {COLUMNS.filter((c) => c.id !== card.column).map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </select>
    </div>
  )
}
