import { useState, useEffect, useRef } from 'react'
import { postsApi } from '../api'

function PostCard({ post, onDelete }) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    try { await onDelete(post.id) }
    finally { setDeleting(false) }
  }

  return (
    <div className="post-card" style={!post.pic ? { background: 'var(--blue-light)' } : {}}>
      {post.pic && <img className="post-img" src={post.pic} alt="post" />}
      <div className="post-body" style={!post.pic ? { borderTop: 'none', minHeight: '80px', display: 'flex', flexDirection: 'column', justifyContent: 'center' } : {}}>
        {post.caption && <p className="post-caption">{post.caption}</p>}
        <button className="btn btn-danger btn-sm" onClick={handleDelete} disabled={deleting}>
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

  const [showForm, setShowForm] = useState(false)
  const [picFile, setPicFile] = useState(null)
  const [picPreview, setPicPreview] = useState(null)
  const [caption, setCaption] = useState('')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => { fetchPosts() }, [])

  // Clean up preview URL on unmount
  useEffect(() => {
    return () => { if (picPreview) URL.revokeObjectURL(picPreview) }
  }, [picPreview])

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

  function handleFileChange(e) {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setCreateError('Please select an image file.')
      return
    }
    setPicFile(file)
    if (picPreview) URL.revokeObjectURL(picPreview)
    setPicPreview(URL.createObjectURL(file))
  }

  function resetForm() {
    setPicFile(null)
    if (picPreview) { URL.revokeObjectURL(picPreview); setPicPreview(null) }
    setCaption('')
    setCreateError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function handleCreate(e) {
    e.preventDefault()
    setCreateError('')
    if (!picFile && !caption.trim()) {
      setCreateError('Add at least an image or a caption.')
      return
    }
    setCreating(true)
    try {
      const newPost = await postsApi.createPost(picFile || null, caption.trim() || null)
      setPosts((prev) => [newPost, ...prev])
      resetForm()
      setShowForm(false)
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
          onClick={() => { setShowForm((v) => !v); resetForm() }}
        >
          {showForm ? 'Cancel' : '+ New Post'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          {createError && <div className="error-msg">{createError}</div>}
          <form onSubmit={handleCreate}>
            {/* Image picker */}
            <div className="form-group">
              <label className="form-label">Image</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => fileInputRef.current.click()}
                >
                  {picFile ? 'Change image' : 'Choose image'}
                </button>
                {picFile && (
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {picFile.name}
                  </span>
                )}
              </div>
              {/* Preview */}
              {picPreview && (
                <img
                  src={picPreview}
                  alt="preview"
                  style={{
                    marginTop: '0.75rem',
                    width: '100%',
                    maxHeight: '240px',
                    objectFit: 'cover',
                    border: '2px solid var(--border)',
                    display: 'block',
                  }}
                />
              )}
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
