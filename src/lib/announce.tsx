import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const AnnounceContext = createContext<(message: string) => void>(() => {})

/** Call to have a screen reader politely announce a status message. */
export const useAnnounce = () => useContext(AnnounceContext)

/**
 * Provides a visually hidden polite live region. It is portalled to <body> so it
 * stays announceable while #root is inert behind an open modal.
 */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('')
  const toggle = useRef(false)

  const announce = useCallback((text: string) => {
    // Alternate a trailing zero-width space so repeating the same text is re-announced.
    toggle.current = !toggle.current
    setMessage(text + (toggle.current ? '' : '​'))
  }, [])

  return (
    <AnnounceContext.Provider value={announce}>
      {children}
      {createPortal(
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {message}
        </div>,
        document.body,
      )}
    </AnnounceContext.Provider>
  )
}
