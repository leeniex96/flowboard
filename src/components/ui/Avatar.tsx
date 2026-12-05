import './Avatar.css'

interface Props {
  name: string
  size?: 'navbar' | 'card'
}

/** Circular initial. Navbar = 24px, Card = 18px. */
export default function Avatar({ name, size = 'navbar' }: Props) {
  const initial = name.trim().charAt(0).toUpperCase() || '?'
  return (
    <span className={`avatar avatar--${size}`} title={name}>
      {initial}
    </span>
  )
}
