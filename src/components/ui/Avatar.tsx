import './Avatar.css'

interface Props {
  name: string
  size?: 'navbar' | 'card'
  /** Accessible name for the navbar avatar (the card avatar is decorative: the name sits next to it). */
  label?: string
}

/** Circular initial. Navbar = 24px, Card = 18px. */
export default function Avatar({ name, size = 'navbar', label }: Props) {
  const initial = name.trim().charAt(0).toUpperCase() || '?'
  return (
    <span
      className={`avatar avatar--${size}`}
      title={name}
      {...(size === 'card' ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label ?? name })}
    >
      {initial}
    </span>
  )
}
