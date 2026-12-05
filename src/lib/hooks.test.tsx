import { describe, expect, it } from 'vitest'
import { act, render, renderHook, screen } from '@testing-library/react'
import { AnnouncerProvider, useAnnounce } from './announce'
import { usePageTitle } from './usePageTitle'
import { announced } from '../test/render'

describe('usePageTitle', () => {
  it('suffixes the title with the brand and falls back to the brand alone', () => {
    const { rerender } = renderHook(({ t }) => usePageTitle(t), { initialProps: { t: 'My Boards' } })
    expect(document.title).toBe('My Boards – FlowBoard')
    rerender({ t: '' })
    expect(document.title).toBe('FlowBoard')
  })
})

describe('announcer', () => {
  function Button({ text }: { text: string }) {
    const announce = useAnnounce()
    return <button onClick={() => announce(text)}>go</button>
  }

  it('renders a polite, atomic live region portalled to <body>', () => {
    render(<AnnouncerProvider><p>app</p></AnnouncerProvider>)
    const region = screen.getByRole('status')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region.parentElement).toBe(document.body)
  })

  it('re-announces the same message by changing the DOM text each time', () => {
    render(<AnnouncerProvider><Button text="Saved" /></AnnouncerProvider>)
    const raw = () => screen.getByRole('status').textContent
    act(() => screen.getByText('go').click())
    const first = raw()
    act(() => screen.getByText('go').click())
    expect(raw()).not.toBe(first)
    expect(announced()).toBe('Saved')
  })
})
