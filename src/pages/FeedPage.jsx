import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BASE_URL } from '../api'

async function fetchFeed(cursor = null) {
  const token = localStorage.getItem('accessToken')
  const params = new URLSearchParams({ limit: '12' })
  if (cursor) params.set('cursor', cursor)

  const res = await fetch(`${BASE_URL}/feed?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || 'Request failed')
  }

  return res.json()
}

function PostCard({ post, navigate }) {
  return (
    <div className="post-card">

      {/* User header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.5rem',
          cursor: 'pointer'
        }}
        onClick={() => navigate(`/u/${post.username}`)}
      >
        <div className="pfp-circle" style={{ width: 32, height: 32, fontSize: 12 }}>
          {post.pfp
            ? (
              <img
                src={post.pfp}
                alt={post.username}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.style.display = 'none' }}
              />
            )
            : post.username?.[0]?.toUpperCase()
          }
        </div>
        <span style={{ fontSize: '13px', fontWeight: 500 }}>
          {post.username}
        </span>
      </div>

      {/* Post image */}
      {post.pic && (
        <img className="post-img" src={post.pic} alt="post" />
      )}

      {/* Caption */}
      {post.caption && (
        <div
          className="post-body"
          style={!post.pic ? { borderTop: 'none' } : {}}
        >
          <p className="post-caption" style={{ marginBottom: 0 }}>
            {post.caption}
          </p>
        </div>
      )}

      {/* Empty state */}
      {!post.pic && !post.caption && (
        <div className="post-body">
          <p
            className="post-caption"
            style={{ color: 'var(--text-muted)', marginBottom: 0 }}
          >
            Empty post
          </p>
        </div>
      )}
    </div>
  )
}

export default function FeedPage() {
  const navigate = useNavigate()

  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [nextCursor, setNextCursor] = useState(null)
  const [hasMore, setHasMore] = useState(false)

  useEffect(() => {
    setPosts([])
    setNextCursor(null)
    setError('')
    loadInitial()
  }, [])

  async function loadInitial() {
    setLoading(true)
    try {
      const data = await fetchFeed()
      setPosts(data.posts)
      setNextCursor(data.pagination.nextCursor)
      setHasMore(!!data.pagination.nextCursor)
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
      const data = await fetchFeed(nextCursor)
      setPosts((prev) => [...prev, ...data.posts])
      setNextCursor(data.pagination.nextCursor)
      setHasMore(!!data.pagination.nextCursor)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingMore(false)
    }
  }

  if (loading) return <p className="loading">Loading feed...</p>

  if (error) {
    return (
      <>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => navigate(-1)}
          style={{ marginBottom: '1rem' }}
        >
          ← Back
        </button>
        <div className="error-msg">{error}</div>
      </>
    )
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Feed</h1>
      </div>

      {posts.length === 0 ? (
        <p className="empty-state">No posts yet.</p>
      ) : (
        <>
          <div className="post-grid">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} navigate={navigate} />
            ))}
          </div>

          {hasMore && (
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <button
                className="btn btn-ghost"
                onClick={loadMore}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading...' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </>
  )
}