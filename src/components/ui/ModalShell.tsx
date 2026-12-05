import { useEffect, useRef, type ReactNode } from 'react'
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

/** Overlay + panel with title, close button and content area. */
export default function ModalShell({ title, onClose, children, width = 448, onSubmit, error }: Props) {
  const Panel = onSubmit ? 'form' : 'div'
  // Only close on backdrop click when the press also started on the backdrop,
  // so dragging a text selection out of an input doesn't dismiss the dialog.
  const pressStartedOnOverlay = useRef(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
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
        aria-label={title}
        onSubmit={onSubmit}
      >
        <div className="modal-shell__header">
          <h2 className="modal-shell__title">{title}</h2>
          <button type="button" className="modal-shell__close" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal-shell__content">
          {error && <div className="notice notice--error">{error}</div>}
          {children}
        </div>
      </Panel>
    </div>
  )
}
