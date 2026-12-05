import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon'
import './ModalShell.css'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  /** Panel width in px. Figma: 448 (default), 512 for the card modal. */
  width?: number
  /** Render the panel as a <form> so Enter submits. */
  onSubmit?: (e: React.FormEvent) => void
  /** Error to show inside the dialog (e.g. a failed save). */
  error?: string
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** Open modals, last = topmost. Only the topmost handles Escape. */
const openModals: symbol[] = []

/** Overlay + panel with title, close button and content area. */
export default function ModalShell({ title, onClose, children, width = 448, onSubmit, error }: Props) {
  const Panel = onSubmit ? 'form' : 'div'
  // Only close on backdrop click when the press also started on the backdrop,
  // so dragging a text selection out of an input doesn't dismiss the dialog.
  const pressStartedOnOverlay = useRef(false)

  const titleId = useId()
  const panelRef = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  // Captured during the first render: an autoFocus field takes focus at commit, before any effect runs,
  // so reading document.activeElement in the effect would record a control inside the dialog.
  const [opener] = useState(() => document.activeElement as HTMLElement | null)

  useEffect(() => {
    const id = Symbol('modal')
    openModals.push(id)
    const root = document.getElementById('root')
    root?.setAttribute('inert', '')
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Move focus into the dialog unless a field already claimed it (autoFocus).
    const panel = panelRef.current
    if (panel && !panel.contains(document.activeElement)) panel.focus()

    const onKey = (e: KeyboardEvent) => {
      if (openModals[openModals.length - 1] !== id) return
      if (e.key === 'Escape') {
        onCloseRef.current()
      } else if (e.key === 'Tab' && panel) {
        const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
        if (items.length === 0) {
          e.preventDefault()
          panel.focus()
          return
        }
        const first = items[0]
        const last = items[items.length - 1]
        const active = document.activeElement
        if (e.shiftKey && (active === first || active === panel)) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && active === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      openModals.splice(openModals.indexOf(id), 1)
      if (openModals.length === 0) {
        root?.removeAttribute('inert')
        document.body.style.overflow = prevOverflow
      }
      if (opener?.isConnected) opener.focus()
    }
  }, [opener])

  return createPortal(
    <div
      className="modal-overlay"
      onMouseDown={(e) => {
        pressStartedOnOverlay.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (pressStartedOnOverlay.current && e.target === e.currentTarget) onClose()
      }}
    >
      <Panel
        className="modal-shell"
        style={{ maxWidth: width }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        ref={panelRef as React.Ref<never>}
        onSubmit={onSubmit}
      >
        <div className="modal-shell__header">
          <h2 id={titleId} className="modal-shell__title">{title}</h2>
          <button type="button" className="modal-shell__close" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal-shell__content">
          {error && <div className="notice notice--error" role="alert">{error}</div>}
          {children}
        </div>
      </Panel>
    </div>,
    document.body,
  )
}
