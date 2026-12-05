import { vi } from 'vitest'

export interface QueryCall {
  table: string
  /** First of select / insert / update / delete used on the query. */
  op: 'select' | 'insert' | 'update' | 'delete'
  payload?: unknown
  filters: [column: string, value: unknown][]
  order?: string
  single: boolean
}

export interface QueryResult {
  data: unknown
  error: { message: string } | null
}

type Responder = QueryResult | ((call: QueryCall) => QueryResult)

/**
 * In-memory stand-in for the Supabase client. Queries are recorded in `calls` and resolve to
 * whatever was registered with `respond()`, so no test can reach a real database.
 */
function createSupabaseMock() {
  const calls: QueryCall[] = []
  const responders = new Map<string, Responder>()
  let nextId = 1

  const defaults = (call: QueryCall): QueryResult => {
    if (call.op === 'insert') {
      const row = { id: `new-${nextId++}`, created_at: '2026-01-01T00:00:00Z', ...(call.payload as object) }
      return { data: row, error: null }
    }
    if (call.op === 'select') return { data: call.single ? { name: 'Board' } : [], error: null }
    return { data: null, error: null }
  }

  function from(table: string) {
    const call: QueryCall = { table, op: 'select', filters: [], single: false }
    let opSet = false
    const setOp = (op: QueryCall['op'], payload?: unknown) => {
      // `.insert(...).select()` keeps the insert; only the first operation counts.
      if (opSet) return
      opSet = true
      call.op = op
      call.payload = payload
    }
    const builder = {
      select: () => (setOp('select'), builder),
      insert: (payload: unknown) => (setOp('insert', payload), builder),
      update: (payload: unknown) => (setOp('update', payload), builder),
      delete: () => (setOp('delete'), builder),
      eq: (column: string, value: unknown) => (call.filters.push([column, value]), builder),
      order: (column: string) => ((call.order = column), builder),
      single: () => ((call.single = true), builder),
      then: (resolve: (r: QueryResult) => unknown, reject?: (e: unknown) => unknown) => {
        calls.push(call)
        const r = responders.get(`${table}.${call.op}`) ?? defaults
        return Promise.resolve(typeof r === 'function' ? r(call) : r).then(resolve, reject)
      },
    }
    return builder
  }

  const auth = {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    signInWithPassword: vi.fn(),
    signInWithOtp: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
  }

  function reset() {
    calls.length = 0
    responders.clear()
    nextId = 1
    auth.getSession.mockReset().mockResolvedValue({ data: { session: null } })
    auth.onAuthStateChange.mockReset().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } })
    auth.signInWithPassword.mockReset().mockResolvedValue({ error: null })
    auth.signInWithOtp.mockReset().mockResolvedValue({ error: null })
    auth.signUp.mockReset().mockResolvedValue({ data: { session: null }, error: null })
    auth.signOut.mockReset().mockResolvedValue({ error: null })
  }
  reset()

  return {
    client: { from, auth },
    auth,
    calls,
    reset,
    /** Register the result for `<table>.<select|insert|update|delete>` queries. */
    respond: (key: `${string}.${QueryCall['op']}`, result: Responder) => void responders.set(key, result),
    /** Calls made against a table, optionally filtered by operation. */
    callsFor: (table: string, op?: QueryCall['op']) => calls.filter((c) => c.table === table && (!op || c.op === op)),
  }
}

export const supabaseMock = createSupabaseMock()
