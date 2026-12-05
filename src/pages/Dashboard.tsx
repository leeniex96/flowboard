import { useEffect, useRef, useState } from 'react'
import { supabase } from '../supabase'
import type { BoardData } from '../types'
import BoardTile from '../components/BoardTile'
import CreateBoardModal from '../components/CreateBoardModal'
import Button from '../components/ui/Button'
import { useAnnounce } from '../lib/announce'
import { usePageTitle, useRouteFocus } from '../lib/usePageTitle'
import './pages.css'

interface BoardRow {
  id: string
  name: string
  created_at: string
}

const toBoard = (r: BoardRow): BoardData => ({ id: r.id, name: r.name, createdAt: r.created_at })

/** "My Boards": board tiles plus the New Board action. */
export default function Dashboard() {
  const [boards, setBoards] = useState<BoardData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const announce = useAnnounce()
  const headingRef = useRef<HTMLHeadingElement>(null)
  usePageTitle('My Boards')
  useRouteFocus(headingRef)

  useEffect(() => {
    supabase
      .from('boards')
      .select('*')
      .order('created_at')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else {
          const list = (data as BoardRow[]).map(toBoard)
          setBoards(list)
          announce(`${list.length} ${list.length === 1 ? 'board' : 'boards'} loaded`)
        }
        setLoading(false)
      })
  }, [])

  const create = async (name: string): Promise<string | null> => {
    setError('')
    const { data, error } = await supabase.from('boards').insert({ name }).select().single()
    if (error) return error.message
    setBoards((prev) => [...prev, toBoard(data as BoardRow)])
    setCreating(false)
    announce(`Board ${name} created`)
    return null
  }

  return (
    <main className="page">
      <div className="page__header">
        <h1 className="page__title" ref={headingRef} tabIndex={-1}>My Boards</h1>
        <Button variant="accent" icon="plus" onClick={() => setCreating(true)}>
          New Board
        </Button>
      </div>
      {loading && <p role="status" className="page__empty">Loading boards…</p>}
      {error && <div className="notice notice--error" role="alert">{error}</div>}
      {!loading && boards.length === 0 && !error && (
        <p className="page__empty">No boards yet. Create your first one with New Board.</p>
      )}
      <ul className="board-grid">
        {boards.map((b) => (
          <li key={b.id}>
            <BoardTile board={b} />
          </li>
        ))}
      </ul>
      {creating && <CreateBoardModal onCreate={create} onClose={() => setCreating(false)} />}
    </main>
  )
}
