import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="landing">
      <div className="landing-bg">
        <div className="steam-line steam-1" />
        <div className="steam-line steam-2" />
        <div className="steam-line steam-3" />
      </div>

      <div className="landing-content">
        <div className="landing-logo">
          <div className="logo-cup">
            <svg viewBox="0 0 80 80" width="80" height="80">
              <ellipse cx="40" cy="50" rx="22" ry="16" fill="#D4A574"/>
              <ellipse cx="40" cy="47" rx="19" ry="7" fill="#8B6914"/>
              <path d="M62 44c5 0 9 4 9 9s-4 9-9 9" stroke="#D4A574" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
              <path d="M28 34c0-5 4-9 5-13" stroke="#FDF6EC" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7"/>
              <path d="M40 31c0-5 4-9 5-13" stroke="#FDF6EC" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7"/>
              <path d="M52 34c0-5 4-9 5-13" stroke="#FDF6EC" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7"/>
            </svg>
          </div>
          <h1>Steam & Bean</h1>
          <p className="landing-tagline">Your loyalty, rewarded</p>
        </div>

        <div className="landing-actions">
          <Link to="/login" className="btn btn-primary btn-lg">
            Customer Login
          </Link>
          <Link to="/signup" className="btn btn-outline btn-lg">
            Create Account
          </Link>
          <Link to="/admin" className="btn btn-ghost">
            Staff Login
          </Link>
        </div>
      </div>
    </div>
  )
}
