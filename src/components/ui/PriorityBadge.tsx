import type { Priority } from '../../types'
import './PriorityBadge.css'

export default function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`priority-badge priority-badge--${priority.toLowerCase()}`}>{priority}</span>
}
