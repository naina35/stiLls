import { useState, useEffect } from 'react'
import { relsApi } from '../api'

function UserRow({ user, actions }) {
  return (
    <div className="user-item">
      <div className="user-item-left">
        <div className="user-mini-pfp">
          {user.pfp ? (
            <img
              src={user.pfp}
              alt={user.username}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.target.style.display = 'none' }}
            />
          ) : (
            user.username?.[0]?.toUpperCase()
          )}
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>{user.username}</div>
          {user.bio && <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{user.bio}</div>}
        </div>
      </div>
      <div className="user-item-actions">{actions}</div>
    </div>
  )
}

export default function RequestsPage() {
  const [tab, setTab] = useState('received')
  const [received, setReceived] = useState([])
  const [sent, setSent] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAll()
  }, [])

  async function fetchAll() {
    setLoading(true)
    setError('')
    try {
      const [r, s] = await Promise.all([relsApi.getPendingReceived(), relsApi.getPendingSent()])
      setReceived(Array.isArray(r) ? r : [])
      setSent(Array.isArray(s) ? s : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleAccept(requesterId) {
    try {
      await relsApi.acceptRequest(requesterId)
      setReceived((prev) => prev.filter((u) => u.id !== requesterId))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleReject(requesterId) {
    try {
      await relsApi.rejectRequest(requesterId)
      setReceived((prev) => prev.filter((u) => u.id !== requesterId))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleCancel(targetId) {
    try {
      await relsApi.cancelRequest(targetId)
      setSent((prev) => prev.filter((u) => u.id !== targetId))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Requests</h1>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="tabs">
        <button
          className={`tab${tab === 'received' ? ' active' : ''}`}
          onClick={() => setTab('received')}
        >
          Received ({received.length})
        </button>
        <button
          className={`tab${tab === 'sent' ? ' active' : ''}`}
          onClick={() => setTab('sent')}
        >
          Sent ({sent.length})
        </button>
      </div>

      {loading ? (
        <p className="loading">Loading...</p>
      ) : tab === 'received' ? (
        received.length === 0 ? (
          <p className="empty-state">No pending requests.</p>
        ) : (
          received.map((u) => (
            <UserRow
              key={u.id}
              user={u}
              actions={
                <>
                  <button className="btn btn-primary btn-sm" onClick={() => handleAccept(u.id)}>
                    Accept
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleReject(u.id)}>
                    Reject
                  </button>
                </>
              }
            />
          ))
        )
      ) : (
        sent.length === 0 ? (
          <p className="empty-state">No outgoing requests.</p>
        ) : (
          sent.map((u) => (
            <UserRow
              key={u.id}
              user={u}
              actions={
                <button className="btn btn-ghost btn-sm" onClick={() => handleCancel(u.id)}>
                  Cancel
                </button>
              }
            />
          ))
        )
      )}
    </>
  )
}
