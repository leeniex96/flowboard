import Avatar from './ui/Avatar'
import Icon from './ui/Icon'
import './Navbar.css'

interface Props {
  userEmail: string
  onSignOut: () => void
}

/** Top header: logo, brand name, nav, avatar and sign out. Collapses to the logo only on mobile. */
export default function Navbar({ userEmail, onSignOut }: Props) {
  return (
    <header className="navbar">
      <nav className="navbar__brand" aria-label="Main">
        {/* Same destination as "Boards"; kept as a mouse target only so screen readers hear one link. */}
        <a href="#/" className="navbar__logo-group" aria-hidden="true" tabIndex={-1}>
          <span className="logo-mark">
            <Icon name="logo" />
          </span>
          <span className="navbar__name">FlowBoard</span>
        </a>
        <a href="#/" className="navbar__link">
          Boards
        </a>
      </nav>
      <div className="navbar__actions">
        <Avatar name={userEmail} size="navbar" label={`Signed in as ${userEmail}`} />
        <button type="button" className="navbar__link" onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </header>
  )
}
