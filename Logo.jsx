import { Link } from 'react-router-dom'

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="logo" aria-label="SyncDoc home">
      <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="var(--accent)" />
        <rect x="16" y="13" width="32" height="38" rx="5" fill="#fff" />
        <rect x="22" y="23" width="18" height="3.5" rx="1.75" fill="#161A2E" />
        <rect x="22" y="31" width="14" height="3.5" rx="1.75" fill="#161A2E" />
        <rect x="22" y="39" width="10" height="3.5" rx="1.75" fill="#161A2E" />
        <rect className="logo-caret" x="34" y="37" width="2.5" height="8" rx="1.2" fill="#FF5C8A" />
      </svg>
      <span>SyncDoc</span>
    </Link>
  )
}
