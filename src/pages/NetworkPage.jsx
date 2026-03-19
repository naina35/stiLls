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

export default function NetworkPage() {
  const [tab, setTab] = useState('followers')
  const [followers, setFollowers] = useState([])
  const [following, setFollowing] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // follow by ID
  const [followId, setFollowId] = useState('')
  const [followMsg, setFollowMsg] = useState('')
  const [followErr, setFollowErr] = useState('')
  const [followLoading, setFollowLoading] = useState(false)

  useEffect(() => {
    fetchAll()
  }, [])

  async function fetchAll() {
    setLoading(true)
    setError('')
    try {
      const [f1, f2] = await Promise.all([relsApi.getFollowers(), relsApi.getFollowing()])
      setFollowers(Array.isArray(f1) ? f1 : [])
      setFollowing(Array.isArray(f2) ? f2 : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleUnfollow(targetId) {
    try {
      await relsApi.unfollow(targetId)
      setFollowing((prev) => prev.filter((u) => u.id !== targetId))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleRemoveFollower(followerId) {
    try {
      await relsApi.removeFollower(followerId)
      setFollowers((prev) => prev.filter((u) => u.id !== followerId))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleFollowById(e) {
    e.preventDefault()
    setFollowMsg('')
    setFollowErr('')
    const id = parseInt(followId.trim())
    if (isNaN(id)) { setFollowErr('Enter a valid user ID.'); return }
    setFollowLoading(true)
    try {
      await relsApi.sendFollowRequest(id)
      setFollowMsg(`Follow request sent to user #${id}.`)
      setFollowId('')
    } catch (err) {
      setFollowErr(err.message)
    } finally {
      setFollowLoading(false)
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Network</h1>
      </div>

      {/* Follow by ID */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <p className="form-label" style={{ marginBottom: '0.6rem' }}>Send a follow request by user ID</p>
        {followErr && <div className="error-msg">{followErr}</div>}
        {followMsg && <div className="success-msg">{followMsg}</div>}
        <form onSubmit={handleFollowById} style={{ display: 'flex', gap: '0.75rem' }}>
          <input
            className="form-input"
            type="number"
            placeholder="User ID"
            value={followId}
            onChange={(e) => setFollowId(e.target.value)}
            style={{ width: '160px' }}
          />
          <button type="submit" className="btn btn-primary" disabled={followLoading}>
            {followLoading ? '...' : 'Follow'}
          </button>
        </form>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="tabs">
        <button className={`tab${tab === 'followers' ? ' active' : ''}`} onClick={() => setTab('followers')}>
          Followers ({followers.length})
        </button>
        <button className={`tab${tab === 'following' ? ' active' : ''}`} onClick={() => setTab('following')}>
          Following ({following.length})
        </button>
      </div>

      {loading ? (
        <p className="loading">Loading...</p>
      ) : tab === 'followers' ? (
        followers.length === 0 ? (
          <p className="empty-state">Nobody follows you yet.</p>
        ) : (
          followers.map((u) => (
            <UserRow
              key={u.id}
              user={u}
              actions={
                <button className="btn btn-danger btn-sm" onClick={() => handleRemoveFollower(u.id)}>
                  Remove
                </button>
              }
            />
          ))
        )
      ) : (
        following.length === 0 ? (
          <p className="empty-state">You're not following anyone yet.</p>
        ) : (
          following.map((u) => (
            <UserRow
              key={u.id}
              user={u}
              actions={
                <button className="btn btn-danger btn-sm" onClick={() => handleUnfollow(u.id)}>
                  Unfollow
                </button>
              }
            />
          ))
        )
      )}
    </>
  )
}
