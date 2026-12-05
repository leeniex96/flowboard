import './CountBadge.css'

export default function CountBadge({ count }: { count: number }) {
  return <span className="count-badge">
      {count}
      <span className="sr-only"> {count === 1 ? 'card' : 'cards'}</span>
    </span>
}
