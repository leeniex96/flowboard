import { useState, type FormEvent } from 'react'
import ModalShell from './ui/ModalShell'
import Button from './ui/Button'
import { TextInput } from './ui/Field'
import './ModalActions.css'

interface Props {
  onCreate: (name: string) => void
  onClose: () => void
}

export default function CreateBoardModal({ onCreate, onClose }: Props) {
  const [name, setName] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (trimmed) onCreate(trimmed)
  }

  return (
    <ModalShell title="Create board" onClose={onClose} onSubmit={submit}>
      <TextInput
        id="board-name"
        label="Board name"
        placeholder="e.g. Product Roadmap"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        autoFocus
      />
      <div className="modal-actions modal-actions--end">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={!name.trim()}>
          Create
        </Button>
      </div>
    </ModalShell>
  )
}
