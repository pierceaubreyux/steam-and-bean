import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import { useAuth } from '../contexts/AuthContext'
import { getCustomerData, awardPoint, redeemToken } from '../lib/loyalty'

const TOTAL_STAMPS = 6

export default function AdminDashboard() {
  const { currentUser, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [scanning, setScanning] = useState(false)
  const [customer, setCustomer] = useState(null)
  const [message, setMessage] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const scannerRef = useRef(null)
  const scannerInstanceRef = useRef(null)

  useEffect(() => {
    if (!isAdmin) {
      navigate('/admin')
    }
  }, [isAdmin])

  async function startScanner() {
    setCustomer(null)
    setMessage(null)
    setScanning(true)

    // Wait for DOM element to be available
    await new Promise(r => setTimeout(r, 100))

    try {
      const html5Qrcode = new Html5Qrcode('qr-reader')
      scannerInstanceRef.current = html5Qrcode

      await html5Qrcode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          await html5Qrcode.stop()
          scannerInstanceRef.current = null
          setScanning(false)
          await lookupCustomer(decodedText)
        },
        () => {} // ignore scan failures
      )
    } catch (err) {
      setScanning(false)
      setMessage({ type: 'error', text: 'Could not access camera. Please check permissions.' })
    }
  }

  async function stopScanner() {
    if (scannerInstanceRef.current) {
      try {
        await scannerInstanceRef.current.stop()
      } catch (e) { /* ignore */ }
      scannerInstanceRef.current = null
    }
    setScanning(false)
  }

  useEffect(() => {
    return () => {
      if (scannerInstanceRef.current) {
        scannerInstanceRef.current.stop().catch(() => {})
      }
    }
  }, [])

  async function lookupCustomer(uid) {
    setMessage(null)
    const data = await getCustomerData(uid)
    if (!data) {
      setMessage({ type: 'error', text: 'Customer not found. Invalid QR code.' })
      return
    }
    setCustomer(data)
  }

  async function handleAwardPoint() {
    if (!customer) return
    setActionLoading(true)
    try {
      const updated = await awardPoint(customer.id)
      setCustomer({ ...customer, ...updated })
      const earned = updated.tokens > customer.tokens
      setMessage({
        type: 'success',
        text: earned
          ? `Stamp added! ${customer.name} earned a free coffee!`
          : `Stamp added! ${customer.name} now has ${updated.points}/${TOTAL_STAMPS}.`
      })
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to award point. Try again.' })
    }
    setActionLoading(false)
  }

  async function handleRedeem() {
    if (!customer || customer.tokens < 1) return
    setActionLoading(true)
    try {
      const updated = await redeemToken(customer.id)
      setCustomer({ ...customer, ...updated })
      setMessage({ type: 'success', text: `Free coffee redeemed for ${customer.name}!` })
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to redeem token.' })
    }
    setActionLoading(false)
  }

  async function handleLogout() {
    await stopScanner()
    await logout()
    navigate('/')
  }

  return (
    <div className="dashboard admin-dashboard">
      <header className="dash-header">
        <div>
          <h1 className="dash-greeting">Staff Panel</h1>
          <p className="dash-subtitle">Steam & Bean Loyalty</p>
        </div>
        <button onClick={handleLogout} className="btn btn-ghost btn-sm">Sign Out</button>
      </header>

      {message && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      {/* Scanner Section */}
      <section className="card scanner-card">
        <h3>Scan Customer QR</h3>
        {scanning ? (
          <>
            <div id="qr-reader" ref={scannerRef} className="qr-scanner-viewport" />
            <button onClick={stopScanner} className="btn btn-outline btn-full" style={{ marginTop: '1rem' }}>
              Cancel Scan
            </button>
          </>
        ) : (
          <button onClick={startScanner} className="btn btn-admin btn-full btn-lg">
            <span className="scan-icon">&#128247;</span> Open Scanner
          </button>
        )}
      </section>

      {/* Customer Details */}
      {customer && (
        <section className="card customer-card">
          <h3>Customer Details</h3>
          <div className="customer-info">
            <div className="customer-avatar">
              {customer.name?.charAt(0).toUpperCase() || '?'}
            </div>
            <div className="customer-meta">
              <strong>{customer.name}</strong>
              <span>{customer.email}</span>
            </div>
          </div>

          <div className="customer-stats">
            <div className="stat">
              <span className="stat-value">{customer.points}</span>
              <span className="stat-label">/ {TOTAL_STAMPS} Stamps</span>
            </div>
            <div className="stat-divider" />
            <div className="stat">
              <span className="stat-value">{customer.tokens}</span>
              <span className="stat-label">Free Coffees</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="admin-progress">
            <div className="admin-progress-bar">
              <div
                className="admin-progress-fill"
                style={{ width: `${(customer.points / TOTAL_STAMPS) * 100}%` }}
              />
            </div>
            <span className="admin-progress-text">{customer.points}/{TOTAL_STAMPS}</span>
          </div>

          <div className="customer-actions">
            <button
              onClick={handleAwardPoint}
              className="btn btn-primary btn-full"
              disabled={actionLoading}
            >
              {actionLoading ? 'Processing...' : '+ Award 1 Stamp'}
            </button>
            {customer.tokens > 0 && (
              <button
                onClick={handleRedeem}
                className="btn btn-redeem btn-full"
                disabled={actionLoading}
              >
                {actionLoading ? 'Processing...' : `Redeem Free Coffee (${customer.tokens} available)`}
              </button>
            )}
          </div>

          <button
            onClick={() => { setCustomer(null); setMessage(null) }}
            className="btn btn-ghost btn-full"
            style={{ marginTop: '0.5rem' }}
          >
            Scan Another Customer
          </button>
        </section>
      )}
    </div>
  )
}
