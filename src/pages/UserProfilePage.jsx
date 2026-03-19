import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { BASE_URL } from '../api'

async function fetchUserPosts(username, cursor = null) {
  const token = localStorage.getItem('accessToken')
  const params = new URLSearchParams({ limit: '12' })
  if (cursor) params.set('cursor', cursor)
  const res = await fetch(`${BASE_URL}/users/rel/${username}?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  console.log(res)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || 'Request failed')
  }
  return res.json()
}

function PostCard({ post }) {
  return (
    <div className="post-card">
      {post.pic && (
        <img className="post-img" src={post.pic} alt="post" />
      )}
      {post.caption && (
        <div className="post-body" style={!post.pic ? { borderTop: 'none' } : {}}>
          <p className="post-caption" style={{ marginBottom: 0 }}>{post.caption}</p>
        </div>
      )}
      {!post.pic && !post.caption && (
        <div className="post-body"><p className="post-caption" style={{ color: 'var(--text-muted)', marginBottom: 0 }}>Empty post</p></div>
      )}
    </div>
  )
}

export default function UserProfilePage() {
  const { username } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [nextCursor, setNextCursor] = useState(null)
  const [hasMore, setHasMore] = useState(false)

  useEffect(() => {
    setUser(null)
    setPosts([])
    setNextCursor(null)
    setError('')
    loadInitial()
  }, [username])

  async function loadInitial() {
    setLoading(true)
    try {
      const data = await fetchUserPosts(username)
      setUser(data.user)
      setPosts(data.posts)
      setNextCursor(data.pagination.nextCursor)
      setHasMore(data.posts.length === data.pagination.limit)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadMore() {
    if (!nextCursor || loadingMore) return
    setLoadingMore(true)
    try {
      const data = await fetchUserPosts(username, nextCursor)
      setPosts((prev) => [...prev, ...data.posts])
      setNextCursor(data.pagination.nextCursor)
      setHasMore(data.posts.length === data.pagination.limit)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingMore(false)
    }
  }

  if (loading) return <p className="loading">Loading...</p>
  if (error) return (
    <>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1rem' }}>← Back</button>
      <div className="error-msg">{error}</div>
    </>
  )

  return (
    <>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>
        ← Back
      </button>

      {user && (
        <div className="profile-header">
          <div className="pfp-circle" style={{ width: 64, height: 64, fontSize: 22 }}>
            {user.pfp
              ? <img src={user.pfp} alt={user.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none' }} />
              : user.username?.[0]?.toUpperCase()
            }
          </div>
          <div className="profile-info">
            <div className="profile-username">{user.username}</div>
            <div className="profile-bio">{user.bio || 'No bio.'}</div>
          </div>
        </div>
      )}

      <div style={{ borderBottom: '2px solid var(--border)', marginBottom: '1.5rem', paddingBottom: '0.5rem' }}>
        <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
          {posts.length} post{posts.length !== 1 ? 's' : ''}
        </span>
      </div>

      {posts.length === 0 ? (
        <p className="empty-state">No posts yet.</p>
      ) : (
        <>
          <div className="post-grid">
            {posts.map((post) => <PostCard key={post.id} post={post} />)}
          </div>

          {hasMore && (
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <button className="btn btn-ghost" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? 'Loading...' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </>
  )
}
