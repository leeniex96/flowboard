import type { BoardData } from '../types'
import { formatCreated } from '../lib/format'
import './BoardTile.css'

/** Link tile on the My Boards dashboard. */
export default function BoardTile({ board }: { board: BoardData }) {
  return (
    <a href={`#/board/${board.id}`} className="board-tile">
      <span className="board-tile__title">{board.name}</span>
      <span className="board-tile__date">{formatCreated(board.createdAt)}</span>
    </a>
  )
}
