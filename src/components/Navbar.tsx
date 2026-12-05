import Avatar from './ui/Avatar'
import Icon from './ui/Icon'
import './Navbar.css'

interface Props {
  userEmail: string
  onHome: () => void
  onSignOut: () => void
}

/** Top header: logo, brand name, nav, avatar and sign out. Collapses to the logo only on mobile. */
export default function Navbar({ userEmail, onHome, onSignOut }: Props) {
  return (
    <nav className="navbar">
      <div className="navbar__brand">
        <button type="button" className="navbar__logo-group" onClick={onHome} aria-label="FlowBoard home">
          <span className="logo-mark">
            <Icon name="logo" />
          </span>
          <span className="navbar__name">FlowBoard</span>
        </button>
        <button type="button" className="navbar__link" onClick={onHome}>
          Boards
        </button>
      </div>
      <div className="navbar__actions">
        <Avatar name={userEmail} size="navbar" />
        <button type="button" className="navbar__link" onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </nav>
  )
}
