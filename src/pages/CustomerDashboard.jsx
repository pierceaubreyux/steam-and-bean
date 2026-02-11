import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import QRCode from 'react-qr-code'
import { useAuth } from '../contexts/AuthContext'
import { getCustomerData } from '../lib/loyalty'

const TOTAL_STAMPS = 6

function CoffeeStamp({ filled, index }) {
  return (
    <div className={`stamp ${filled ? 'stamp-filled' : 'stamp-empty'}`}>
      <svg viewBox="0 0 48 48" width="48" height="48">
        {filled ? (
          <>
            <circle cx="24" cy="24" r="22" fill="#2C1810"/>
            <ellipse cx="24" cy="28" rx="11" ry="8" fill="#D4A574"/>
            <ellipse cx="24" cy="26" rx="9" ry="3.5" fill="#8B6914"/>
            <path d="M35 24c2.5 0 4.5 2 4.5 4.5s-2 4.5-4.5 4.5" stroke="#D4A574" strokeWidth="2" fill="none" strokeLinecap="round"/>
            <path d="M19 20c0-2.5 2-4.5 2.5-6.5" stroke="#FDF6EC" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.6"/>
            <path d="M24 19c0-2.5 2-4.5 2.5-6.5" stroke="#FDF6EC" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.6"/>
            <path d="M29 20c0-2.5 2-4.5 2.5-6.5" stroke="#FDF6EC" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.6"/>
          </>
        ) : (
          <>
            <circle cx="24" cy="24" r="22" fill="none" stroke="#D4A574" strokeWidth="2" strokeDasharray="4 3" opacity="0.4"/>
            <text x="24" y="29" textAnchor="middle" fill="#D4A574" fontSize="16" opacity="0.4">{index + 1}</text>
          </>
        )}
      </svg>
    </div>
  )
}

export default function CustomerDashboard() {
  const { currentUser, logout, isAdmin } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    if (isAdmin) {
      navigate('/admin/dashboard')
      return
    }
    loadData()
  }, [currentUser, isAdmin])

  async function loadData() {
    if (!currentUser) return
    const customerData = await getCustomerData(currentUser.uid)
    setData(customerData)
    setLoading(false)
  }

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  if (loading) {
    return <div className="page-loading"><div className="spinner" /></div>
  }

  if (!data) {
    return (
      <div className="dashboard">
        <div className="error-state">
          <p>Could not load your account data.</p>
          <button onClick={handleLogout} className="btn btn-outline">Sign Out</button>
        </div>
      </div>
    )
  }

  const displayName = data.name || currentUser.displayName || 'Coffee Lover'

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div>
          <h1 className="dash-greeting">Hi, {displayName.split(' ')[0]}!</h1>
          <p className="dash-subtitle">Steam & Bean Rewards</p>
        </div>
        <button onClick={handleLogout} className="btn btn-ghost btn-sm">Sign Out</button>
      </header>

      {data.tokens > 0 && (
        <div className="token-banner">
          <div className="token-icon">&#9749;</div>
          <div>
            <strong>{data.tokens} Free Coffee{data.tokens > 1 ? 's' : ''}</strong>
            <span>Show this to your barista!</span>
          </div>
        </div>
      )}

      <section className="card progress-card">
        <h3>Your Progress</h3>
        <p className="progress-label">
          <span className="progress-count">{data.points}</span> / {TOTAL_STAMPS} stamps
        </p>
        <div className="stamps-grid">
          {Array.from({ length: TOTAL_STAMPS }, (_, i) => (
            <CoffeeStamp key={i} filled={i < data.points} index={i} />
          ))}
        </div>
        <p className="progress-hint">
          {data.points === 0
            ? 'Buy a coffee to start earning!'
            : data.points >= 5
            ? 'Just 1 more for a free coffee!'
            : `${TOTAL_STAMPS - data.points} more to go!`}
        </p>
      </section>

      <section className="card qr-card">
        <h3>Your QR Code</h3>
        <p className="qr-hint">Show this to the barista to earn a stamp</p>
        <div className="qr-wrapper">
          <QRCode
            value={currentUser.uid}
            size={200}
            bgColor="#FFFFFF"
            fgColor="#2C1810"
            level="M"
          />
        </div>
      </section>

      <section className="card stats-card">
        <div className="stat">
          <span className="stat-value">{data.points}</span>
          <span className="stat-label">Stamps</span>
        </div>
        <div className="stat-divider" />
        <div className="stat">
          <span className="stat-value">{data.tokens}</span>
          <span className="stat-label">Free Coffees</span>
        </div>
      </section>
    </div>
  )
}
