import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAnnounce } from '../lib/announce'
import { COLUMNS, PRIORITIES, type CardData, type CardValues, type ColumnId, type Priority } from '../types'
import ModalShell from './ui/ModalShell'
import Button from './ui/Button'
import { Select, TextInput, Textarea } from './ui/Field'
import './ModalActions.css'

interface Props {
  /** null = creating a new card. */
  card: CardData | null
  /** Column preselected when creating a new card. */
  defaultColumn: ColumnId
  /** Resolves to an error message, or null on success (the parent then closes the modal). */
  onSave: (values: CardValues) => Promise<string | null>
  onDelete?: (id: string) => void
  onClose: () => void
}

/** Card create / edit dialog (512px). */
export default function CardModal({ card, defaultColumn, onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState(card?.title ?? '')
  const [description, setDescription] = useState(card?.description ?? '')
  const [assignee, setAssignee] = useState(card?.assignee ?? '')
  const [priority, setPriority] = useState<Priority>(card?.priority ?? 'Medium')
  const [dueDate, setDueDate] = useState(card?.dueDate ?? '')
  const [column, setColumn] = useState<ColumnId>(card?.column ?? defaultColumn)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [titleError, setTitleError] = useState('')
  const announce = useAnnounce()
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const deleteBtnRef = useRef<HTMLButtonElement>(null)
  const keepBtnRef = useRef<HTMLButtonElement>(null)
  const confirmedOnce = useRef(false)
  useEffect(() => {
    if (confirmingDelete) {
      confirmedOnce.current = true
      keepBtnRef.current?.focus()
    } else if (confirmedOnce.current) {
      deleteBtnRef.current?.focus()
    }
  }, [confirmingDelete])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    if (!title.trim()) {
      setTitleError('Enter a name for the card.')
      document.getElementById('card-name')?.focus()
      return
    }
    setSaving(true)
    setError('')
    announce('Saving card…')
    const message = await onSave({
      title: title.trim(),
      description: description.trim(),
      assignee: assignee.trim(),
      priority,
      dueDate,
      column,
    })
    // On success the parent unmounts this modal; only reset state on failure.
    if (message) {
      setError(message)
      setSaving(false)
    }
  }

  return (
    <ModalShell title={card ? 'Edit card' : 'New card'} width={512} onClose={onClose} onSubmit={submit} error={error}>
      <TextInput id="card-name" label="Name" placeholder="Enter card name..." value={title} onChange={(e) => { setTitle(e.target.value); setTitleError('') }} error={titleError} required autoFocus maxLength={200} />
      <Textarea id="card-description" label="Description" labelStyle="muted-uppercase" placeholder="Add a description..." value={description} onChange={(e) => setDescription(e.target.value)} maxLength={5000} />
      <div className="modal-row">
        <Select id="card-column" label="Status" labelStyle="muted-uppercase" value={column} onChange={(e) => setColumn(e.target.value as ColumnId)}>
          {COLUMNS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </Select>
        <Select id="card-priority" label="Priority" labelStyle="muted-uppercase" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
          {PRIORITIES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
      </div>
      <div className="modal-row">
        <TextInput id="card-assignee" label="Assignee" labelStyle="muted-uppercase" placeholder="Who's this for?" value={assignee} onChange={(e) => setAssignee(e.target.value)} required maxLength={100} />
        <TextInput id="card-due" label="Due Date" labelStyle="muted-uppercase" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
      </div>
      <div className="modal-actions modal-actions--split">
        {card && onDelete ? (
          confirmingDelete ? (
            <div className="modal-actions__primary">
              <span role="alert">Delete this card?</span>
              <Button ref={keepBtnRef} variant="secondary" onClick={() => setConfirmingDelete(false)}>
                Keep
              </Button>
              <Button variant="danger-text" onClick={() => onDelete(card.id)}>
                Yes, delete
              </Button>
            </div>
          ) : (
            <Button ref={deleteBtnRef} variant="danger-text" onClick={() => setConfirmingDelete(true)}>
              Delete card
            </Button>
          )
        ) : (
          <span />
        )}
        <div className="modal-actions__primary">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" aria-disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </div>
    </ModalShell>
  )
}
