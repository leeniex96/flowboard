import type { BoardData } from '../types'
import { formatCreated } from '../lib/format'
import './BoardTile.css'

/** Clickable tile on the My Boards dashboard. */
export default function BoardTile({ board, onOpen }: { board: BoardData; onOpen: (id: string) => void }) {
  return (
    <button type="button" className="board-tile" onClick={() => onOpen(board.id)}>
      <span className="board-tile__title">{board.name}</span>
      <span className="board-tile__date">{formatCreated(board.createdAt)}</span>
    </button>
  )
}
