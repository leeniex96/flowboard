import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import Icon from './Icon'
import './Field.css'

/** Label atom. `muted-uppercase` is the small caps style (e.g. Description). */
export function Label({ children, style = 'default', htmlFor }: { children: ReactNode; style?: 'default' | 'muted-uppercase'; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className={`label label--${style}`}>
      {children}
    </label>
  )
}

interface FieldProps {
  label: string
  labelStyle?: 'default' | 'muted-uppercase'
  id: string
}

export function TextInput({ label, labelStyle, id, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="field">
      <Label htmlFor={id} style={labelStyle}>{label}</Label>
      <input id={id} className="control" {...rest} />
    </div>
  )
}

export function Textarea({ label, labelStyle, id, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="field">
      <Label htmlFor={id} style={labelStyle}>{label}</Label>
      <textarea id={id} className="control control--textarea" {...rest} />
    </div>
  )
}

export function Select({ label, labelStyle, id, children, ...rest }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="field">
      <Label htmlFor={id} style={labelStyle}>{label}</Label>
      <div className="select-wrap">
        <select id={id} className="control control--select" {...rest}>
          {children}
        </select>
        <Icon name="chevron" className="select-wrap__chevron" />
      </div>
    </div>
  )
}
