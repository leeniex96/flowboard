/** Locks in the security-hardening migration and keeps UI limits in step with the DB constraints. */
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { createElement } from 'react'
import migration from '../../supabase/migrations/20261205000000_harden_security.sql?raw'
import schema from '../../supabase/schema.sql?raw'
import gitignore from '../../.gitignore?raw'
import CardModal from '../components/CardModal'
import CreateBoardModal from '../components/CreateBoardModal'

const sql = migration.toLowerCase().replace(/\s+/g, ' ')

describe('security migration', () => {
  it('removes all anonymous access to boards and cards', () => {
    expect(sql).toContain('revoke all on public.boards, public.cards from anon')
  })

  it('strips dangerous table privileges from signed-in users', () => {
    expect(sql).toContain('revoke truncate, references, trigger on public.boards, public.cards from authenticated')
  })

  it('prevents spoofing created_by on card insert and update', () => {
    const insert = sql.match(/create policy "board owners can add cards".*?;/)?.[0] ?? ''
    const update = sql.match(/create policy "board owners can update cards".*?;/)?.[0] ?? ''
    expect(insert).toContain('created_by = (select auth.uid())')
    expect(update).toContain('with check ( created_by = (select auth.uid())')
    // Still has to own the board.
    expect(insert).toContain('b.created_by = (select auth.uid())')
    expect(update).toContain('b.created_by = (select auth.uid())')
  })

  it('caps text sizes in the database', () => {
    expect(sql).toContain('char_length(name) <= 100')
    expect(sql).toContain('char_length(btrim(title)) > 0 and char_length(title) <= 200')
    expect(sql).toContain('char_length(description) <= 5000')
    expect(sql).toContain('char_length(assignee) <= 100')
  })

  it('indexes the column every board policy filters on', () => {
    expect(sql).toContain('create index if not exists boards_created_by_idx on public.boards (created_by)')
  })

  it('keeps row level security enabled in the base schema', () => {
    expect(schema.toLowerCase()).toMatch(/alter table public\.boards enable row level security/)
    expect(schema.toLowerCase()).toMatch(/alter table public\.cards\s+enable row level security/)
  })
})

describe('UI input limits match the database constraints', () => {
  it('card form', () => {
    render(createElement(CardModal, { card: null, defaultColumn: 'todo', onSave: async () => null, onClose: () => {} }))
    expect(document.getElementById('card-name')).toHaveAttribute('maxlength', '200')
    expect(document.getElementById('card-description')).toHaveAttribute('maxlength', '5000')
    expect(document.getElementById('card-assignee')).toHaveAttribute('maxlength', '100')
  })

  it('board form', () => {
    render(createElement(CreateBoardModal, { onCreate: async () => null, onClose: () => {} }))
    expect(document.getElementById('board-name')).toHaveAttribute('maxlength', '100')
  })
})

describe('secrets', () => {
  it('git-ignores env files except the example', () => {
    expect(gitignore).toMatch(/^\.env$/m)
    expect(gitignore).toMatch(/^\.env\.\*$/m)
    expect(gitignore).toMatch(/^!\.env\.example$/m)
  })
})
