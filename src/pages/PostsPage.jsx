import { useState, useEffect } from 'react'
import { postsApi } from '../api'

function PostCard({ post, onDelete }) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    try {
      await onDelete(post.id)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="post-card">
      {post.pic ? (
        <img
          className="post-img"
          src={post.pic}
          alt="post"
          onError={(e) => {
            e.target.style.display = 'none'
            e.target.nextSibling && (e.target.nextSibling.style.display = 'flex')
          }}
        />
      ) : (
        <div className="post-img-placeholder">No image</div>
      )}
      <div className="post-body">
        {post.caption && <p className="post-caption">{post.caption}</p>}
        <button
          className="btn btn-danger btn-sm"
          onClick={handleDelete}
          disabled={deleting}
        >
          {deleting ? '...' : 'Delete'}
        </button>
      </div>
    </div>
  )
}

export default function PostsPage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // new post form
  const [pic, setPic] = useState('')
  const [caption, setCaption] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    fetchPosts()
  }, [])

  async function fetchPosts() {
    setLoading(true)
    try {
      const data = await postsApi.getMyPosts()
      setPosts(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    setCreateError('')
    if (!pic.trim() && !caption.trim()) {
      setCreateError('Add at least an image URL or a caption.')
      return
    }
    setCreating(true)
    try {
      await postsApi.createPost(pic.trim() || null, caption.trim() || null)
      setPic('')
      setCaption('')
      setShowForm(false)
      await fetchPosts()
    } catch (err) {
      setCreateError(err.message)
    } finally {
      setCreating(false)
    }
  }

  async function handleDelete(postId) {
    try {
      await postsApi.deletePost(postId)
      setPosts((prev) => prev.filter((p) => p.id !== postId))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Posts</h1>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div style={{ marginBottom: '1.5rem' }}>
        <button
          className="btn btn-primary"
          onClick={() => { setShowForm((v) => !v); setCreateError('') }}
        >
          {showForm ? 'Cancel' : '+ New Post'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          {createError && <div className="error-msg">{createError}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Image URL</label>
              <input
                className="form-input"
                type="text"
                value={pic}
                onChange={(e) => setPic(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="form-group">
              <label className="form-label">Caption</label>
              <textarea
                className="form-input"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Say something..."
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Posting...' : 'Post'}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <p className="loading">Loading posts...</p>
      ) : posts.length === 0 ? (
        <p className="empty-state">No posts yet. Create your first one above.</p>
      ) : (
        <div className="post-grid">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </>
  )
}
