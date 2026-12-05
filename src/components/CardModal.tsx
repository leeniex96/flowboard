import { useState, type FormEvent } from 'react'
import { PRIORITIES, type CardData, type CardValues, type Priority } from '../types'
import ModalShell from './ui/ModalShell'
import Button from './ui/Button'
import { Select, TextInput, Textarea } from './ui/Field'
import './ModalActions.css'

interface Props {
  /** null = creating a new card. */
  card: CardData | null
  onSave: (values: CardValues) => void
  onDelete?: (id: string) => void
  onClose: () => void
}

/** Card create / edit dialog (512px). */
export default function CardModal({ card, onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState(card?.title ?? '')
  const [description, setDescription] = useState(card?.description ?? '')
  const [assignee, setAssignee] = useState(card?.assignee ?? '')
  const [priority, setPriority] = useState<Priority>(card?.priority ?? 'Medium')
  const [dueDate, setDueDate] = useState(card?.dueDate ?? '')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSave({ title: title.trim(), description: description.trim(), assignee: assignee.trim(), priority, dueDate })
  }

  return (
    <ModalShell title="Card" width={512} onClose={onClose} onSubmit={submit}>
      <TextInput id="card-name" label="Name" placeholder="Enter card name..." value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
      <Textarea id="card-description" label="Description" labelStyle="muted-uppercase" placeholder="Add a description..." value={description} onChange={(e) => setDescription(e.target.value)} />
      <TextInput id="card-assignee" label="Assignee" labelStyle="muted-uppercase" placeholder="Who's this for?" value={assignee} onChange={(e) => setAssignee(e.target.value)} required />
      <div className="modal-row">
        <Select id="card-priority" label="Priority" labelStyle="muted-uppercase" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
          {PRIORITIES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <TextInput id="card-due" label="Due Date" labelStyle="muted-uppercase" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
      </div>
      <div className="modal-actions modal-actions--split">
        {card && onDelete ? (
          <Button variant="danger-text" onClick={() => onDelete(card.id)}>
            Delete card
          </Button>
        ) : (
          <span />
        )}
        <div className="modal-actions__primary">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Save
          </Button>
        </div>
      </div>
    </ModalShell>
  )
}
