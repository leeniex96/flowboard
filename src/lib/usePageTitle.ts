import { useEffect, type RefObject } from 'react'

/** Sets document.title to "<title> – FlowBoard" while the calling view is mounted. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} – FlowBoard` : 'FlowBoard'
  }, [title])
}

let firstView = true

/**
 * After a client-side route change, move focus to the view's <h1> so keyboard and
 * screen reader users land on the new content. Skipped for the initial page load.
 */
export function useRouteFocus(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (firstView) {
      const t = setTimeout(() => {
        firstView = false
      }, 0)
      return () => clearTimeout(t)
    }
    ref.current?.focus()
  }, [ref])
}
