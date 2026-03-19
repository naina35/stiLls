import { useState, useEffect, useRef } from 'react'
import { userApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

function Avatar({ username, pfp, size = 64 }) {
  return (
    <div className="pfp-circle" style={{ width: size, height: size, fontSize: size * 0.35 }}>
      {pfp ? (
        <img src={pfp} alt={username} onError={(e) => { e.target.style.display = 'none' }} />
      ) : (
        username?.[0]?.toUpperCase() || '?'
      )}
    </div>
  )
}

export default function ProfilePage() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // edit mode
  const [editing, setEditing] = useState(false)
  const [bio, setBio] = useState('')
  const [pfpFile, setPfpFile] = useState(null)       // actual File object
  const [pfpPreview, setPfpPreview] = useState(null) // local object URL for preview
  const fileInputRef = useRef(null)
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  // delete confirm
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchProfile()
  }, [])

  // Clean up object URL on unmount
  useEffect(() => {
    return () => { if (pfpPreview) URL.revokeObjectURL(pfpPreview) }
  }, [pfpPreview])

  async function fetchProfile() {
  setLoading(true)
  try {
    const data = await userApi.getProfile()
    setProfile(data)
    setBio(data.bio || '')
    setPfpPreview(null)  // reset any local preview
    // No need to set pfpFile, it will only be used for new uploads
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
      setError('Please select an image file.')
      return
    }
    setPfpFile(file)
    if (pfpPreview) URL.revokeObjectURL(pfpPreview)
    setPfpPreview(URL.createObjectURL(file))
  }

  function handleCancelEdit() {
    setEditing(false)
    setError('')
    setSaveMsg('')
    setPfpFile(null)
    if (pfpPreview) { URL.revokeObjectURL(pfpPreview); setPfpPreview(null) }
    setBio(profile?.bio || '')
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setSaveMsg('')
    setError('')

    const bioChanged = bio !== (profile.bio || '')

    if (!pfpFile && !bioChanged) {
      setSaveMsg('Nothing changed.')
      setSaving(false)
      return
    }

    try {
      const payload = {}
      if (bioChanged) payload.bio = bio

      const updated = await userApi.updateProfile(payload, pfpFile || undefined)
      setProfile(updated)
      setSaveMsg('Profile updated.')
      setPfpFile(null)
      if (pfpPreview) { URL.revokeObjectURL(pfpPreview); setPfpPreview(null) }
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await userApi.deleteProfile()
      logout()
      navigate('/login')
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  if (loading) return <p className="loading">Loading profile...</p>

  const previewSrc = pfpPreview || profile?.pfp

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Profile</h1>
      </div>

      {error && <div className="error-msg">{error}</div>}
      {saveMsg && <div className="success-msg">{saveMsg}</div>}

      {profile && (
        <>
          <div className="profile-header">
            <Avatar username={profile.username} pfp={editing ? previewSrc : profile.pfp} />
            <div className="profile-info">
              <div className="profile-username">{profile.username}</div>
              <div className="profile-bio">{profile.bio || 'No bio yet.'}</div>
            </div>
          </div>

          {!editing ? (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-ghost" onClick={() => { setEditing(true); setSaveMsg('') }}>
                Edit Profile
              </button>
              <button className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
                Delete Account
              </button>
            </div>
          ) : (
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <input
                  className="form-input"
                  type="text"
                  maxLength={100}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Profile picture</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  {previewSrc && (
                    <div className="pfp-circle" style={{ width: 48, height: 48 }}>
                      <img src={previewSrc} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => fileInputRef.current.click()}
                  >
                    {pfpFile ? 'Change image' : 'Upload image'}
                  </button>
                  {pfpFile && (
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {pfpFile.name}
                    </span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={handleCancelEdit}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          {confirmDelete && (
            <div className="card" style={{ marginTop: '1.5rem', borderColor: 'var(--red)' }}>
              <p style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
                Delete your account permanently? This cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                  {deleting ? 'Deleting...' : 'Yes, delete'}
                </button>
                <button className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}
