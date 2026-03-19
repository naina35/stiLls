import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AuthPage from './pages/AuthPage'
import Layout from './components/Layout'
import ProfilePage from './pages/ProfilePage'
import PostsPage from './pages/PostsPage'
import NetworkPage from './pages/NetworkPage'
import RequestsPage from './pages/RequestsPage'
import UserProfilePage from './pages/UserProfilePage'

function PrivateRoute({ children }) {
  const { isLoggedIn } = useAuth()
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

export default function App() {
  const { isLoggedIn } = useAuth()

  return (
    <Routes>
      <Route
        path="/login"
        element={isLoggedIn ? <Navigate to="/profile" replace /> : <AuthPage />}
      />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/profile" replace />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="posts" element={<PostsPage />} />
        <Route path="network" element={<NetworkPage />} />
        <Route path="requests" element={<RequestsPage />} />
        <Route path="u/:username" element={<UserProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to={isLoggedIn ? '/profile' : '/login'} replace />} />
    </Routes>
  )
}
