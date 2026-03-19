import { useState, useEffect } from 'react'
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
  const [pfp, setPfp] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  // delete confirm
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchProfile()
  }, [])

  async function fetchProfile() {
    setLoading(true)
    try {
      const data = await userApi.getProfile()
      setProfile(data)
      setBio(data.bio || '')
      setPfp(data.pfp || '')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setSaveMsg('')
    setError('')
    try {
      const payload = {}
      if (bio !== (profile.bio || '')) payload.bio = bio
      if (pfp !== (profile.pfp || '')) payload.pfp = pfp
      if (Object.keys(payload).length === 0) {
        setSaveMsg('Nothing changed.')
        setSaving(false)
        return
      }
      const updated = await userApi.updateProfile(payload)
      setProfile(updated)
      setSaveMsg('Profile updated.')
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
            <Avatar username={profile.username} pfp={profile.pfp} />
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
                <label className="form-label">Profile picture URL</label>
                <input
                  className="form-input"
                  type="text"
                  value={pfp}
                  onChange={(e) => setPfp(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>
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
