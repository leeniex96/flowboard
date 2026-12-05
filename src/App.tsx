import { lazy, Suspense, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import Auth from './components/Auth'
import Navbar from './components/Navbar'
import { AnnouncerProvider } from './lib/announce'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const BoardView = lazy(() => import('./pages/BoardView'))

/** Tiny hash router: "#/board/<id>" shows a board, anything else shows My Boards. */
function useBoardRoute() {
  const read = () => window.location.hash.match(/^#\/board\/(.+)$/)?.[1] ?? null
  const [boardId, setBoardId] = useState<string | null>(read)

  useEffect(() => {
    const onChange = () => setBoardId(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return {
    boardId,
    openBoard: (id: string) => {
      window.location.hash = `/board/${id}`
    },
    goHome: () => {
      window.location.hash = '/'
    },
  }
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const { boardId, openBoard, goHome } = useBoardRoute()

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!ready) return <p role="status" className="page__empty">Loading…</p>
  if (!session) return <Auth />

  return (
    <AnnouncerProvider>
      <Navbar userEmail={session.user.email ?? ''} onHome={goHome} onSignOut={() => supabase.auth.signOut()} />
      <Suspense fallback={<p role="status" className="page__empty">Loading…</p>}>
        {boardId ? <BoardView key={boardId} boardId={boardId} onBack={goHome} /> : <Dashboard onOpenBoard={openBoard} />}
      </Suspense>
    </AnnouncerProvider>
  )
}
