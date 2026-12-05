import type { ButtonHTMLAttributes } from 'react'
import Icon, { type IconName } from './Icon'
import './Button.css'

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'danger-text' | 'ghost-muted'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  icon?: IconName
}

/** Shared button. `accent` is reserved for the single "New Board" action. */
export default function Button({ variant = 'primary', icon, className = '', children, type = 'button', ...rest }: Props) {
  return (
    <button type={type} className={`btn btn--${variant} ${className}`} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  )
}
