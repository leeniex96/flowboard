import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { supabaseMock } from './supabase-mock'

// Every module that imports the real client gets the in-memory mock instead.
vi.mock('../supabase', () => ({ supabase: supabaseMock.client }))

// jsdom lacks CSS.escape (BoardView uses it to restore focus after a move).
if (typeof CSS === 'undefined' || !CSS.escape) {
  vi.stubGlobal('CSS', { escape: (s: string) => s.replace(/[^\w-]/g, (c) => `\\${c}`) })
}

beforeEach(() => {
  supabaseMock.reset()
  window.location.hash = ''
  document.title = ''
})

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
})
