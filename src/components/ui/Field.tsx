import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import Icon from './Icon'
import './Field.css'

/** Label atom. `muted-uppercase` is the small caps style (e.g. Description). */
export function Label({ children, style = 'default', htmlFor, required }: { children: ReactNode; style?: 'default' | 'muted-uppercase'; htmlFor?: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className={`label label--${style}`}>
      {children}
      {/* Visible cue only: the input's native `required` already tells screen readers. */}
      {required && <span className="label__required" aria-hidden="true"> (required)</span>}
    </label>
  )
}

interface FieldProps {
  label: string
  labelStyle?: 'default' | 'muted-uppercase'
  id: string
  /** Helper text shown under the control and linked with aria-describedby. */
  hint?: string
  /** Validation message; marks the control invalid and is announced. */
  error?: string
}

/** Shared bits: ids for aria-describedby plus the hint / error paragraphs. */
function describe(id: string, hint?: string, error?: string) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  const messages = (
    <>
      {hint && (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field__error" role="alert">
          <strong>Error:</strong> {error}
        </p>
      )}
    </>
  )
  return { describedBy, messages, invalid: error ? true : undefined }
}

export function TextInput({ label, labelStyle, id, hint, error, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const d = describe(id, hint, error)
  return (
    <div className="field">
      <Label htmlFor={id} style={labelStyle} required={rest.required}>{label}</Label>
      <input id={id} className="control" aria-describedby={d.describedBy} aria-invalid={d.invalid} {...rest} />
      {d.messages}
    </div>
  )
}

export function Textarea({ label, labelStyle, id, hint, error, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const d = describe(id, hint, error)
  return (
    <div className="field">
      <Label htmlFor={id} style={labelStyle} required={rest.required}>{label}</Label>
      <textarea id={id} className="control control--textarea" aria-describedby={d.describedBy} aria-invalid={d.invalid} {...rest} />
      {d.messages}
    </div>
  )
}

export function Select({ label, labelStyle, id, hint, error, children, ...rest }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const d = describe(id, hint, error)
  return (
    <div className="field">
      <Label htmlFor={id} style={labelStyle} required={rest.required}>{label}</Label>
      <div className="select-wrap">
        <select id={id} className="control control--select" aria-describedby={d.describedBy} aria-invalid={d.invalid} {...rest}>
          {children}
        </select>
        <Icon name="chevron" className="select-wrap__chevron" />
      </div>
      {d.messages}
    </div>
  )
}
