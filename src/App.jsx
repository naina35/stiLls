import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AuthPage from './pages/AuthPage'
import Layout from './components/Layout'
import ProfilePage from './pages/ProfilePage'
import PostsPage from './pages/PostsPage'
import NetworkPage from './pages/NetworkPage'
import RequestsPage from './pages/RequestsPage'
import UserProfilePage from './pages/UserProfilePage'
import FeedPage from './pages/FeedPage'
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
        element={isLoggedIn ? <Navigate to="/feed" replace /> : <AuthPage />}
      />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/feed" replace />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="posts" element={<PostsPage />} />
        <Route path="network" element={<NetworkPage />} />
        <Route path="requests" element={<RequestsPage />} />
        <Route path="u/:username" element={<UserProfilePage />} />
        <Route path="feed" element={<FeedPage />} />
      </Route>
      <Route path="*" element={<Navigate to={isLoggedIn ? '/feed' : '/login'} replace />} />
    </Routes>
  )
}
