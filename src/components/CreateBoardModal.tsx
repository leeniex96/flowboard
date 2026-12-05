import { useState, type FormEvent } from 'react'
import { useAnnounce } from '../lib/announce'
import ModalShell from './ui/ModalShell'
import Button from './ui/Button'
import { TextInput } from './ui/Field'
import './ModalActions.css'

interface Props {
  /** Resolves to an error message, or null on success (the parent then closes the modal). */
  onCreate: (name: string) => Promise<string | null>
  onClose: () => void
}

export default function CreateBoardModal({ onCreate, onClose }: Props) {
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [nameError, setNameError] = useState('')
  const announce = useAnnounce()

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (saving) return
    if (!trimmed) {
      setNameError('Enter a name for the board.')
      document.getElementById('board-name')?.focus()
      return
    }
    setSaving(true)
    setError('')
    announce('Creating board…')
    const message = await onCreate(trimmed)
    if (message) {
      setError(message)
      setSaving(false)
    }
  }

  return (
    <ModalShell title="Create board" onClose={onClose} onSubmit={submit} error={error}>
      <TextInput
        id="board-name"
        label="Board name"
        placeholder="e.g. Product Roadmap"
        value={name}
        onChange={(e) => {
          setName(e.target.value)
          setNameError('')
        }}
        error={nameError}
        required
        autoFocus
        maxLength={100}
      />
      <div className="modal-actions modal-actions--end">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" aria-disabled={saving}>
          {saving ? 'Creating…' : 'Create'}
        </Button>
      </div>
    </ModalShell>
  )
}
