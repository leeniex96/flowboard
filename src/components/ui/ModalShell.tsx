import type { ReactNode } from 'react'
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
}

/** Overlay + panel with title, close button and content area. */
export default function ModalShell({ title, onClose, children, width = 448, onSubmit }: Props) {
  const Panel = onSubmit ? 'form' : 'div'
  return (
    <div className="modal-overlay" onClick={onClose}>
      <Panel
        className="modal-shell"
        style={{ maxWidth: width }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        onSubmit={onSubmit}
      >
        <div className="modal-shell__header">
          <h2 className="modal-shell__title">{title}</h2>
          <button type="button" className="modal-shell__close" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal-shell__content">{children}</div>
      </Panel>
    </div>
  )
}
