import type { CardData } from '../types'
import { formatShortDate } from '../lib/format'
import Avatar from './ui/Avatar'
import PriorityBadge from './ui/PriorityBadge'
import './KanbanCard.css'

interface Props {
  card: CardData
  onOpen: (card: CardData) => void
}

/** Draggable card: title, priority, due date, assignee. Click to open the card modal. */
export default function KanbanCard({ card, onOpen }: Props) {
  return (
    <div
      className="kanban-card"
      role="button"
      tabIndex={0}
      draggable
      onClick={() => onOpen(card)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(card)
        }
      }}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', card.id)
        e.dataTransfer.effectAllowed = 'move'
      }}
    >
      <p className="kanban-card__title">{card.title}</p>
      <div className="kanban-card__meta">
        <PriorityBadge priority={card.priority} />
        <time className="kanban-card__date" dateTime={card.dueDate}>
          <span className="sr-only">Due </span>
          {formatShortDate(card.dueDate)}
        </time>
      </div>
      {card.assignee && (
        <div className="kanban-card__assignee">
          <Avatar name={card.assignee} size="card" />
          <span>{card.assignee}</span>
        </div>
      )}
    </div>
  )
}
