export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';


function getAuthHeaders() {
  const token = localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...getAuthHeaders(), ...(options.headers || {}) },
  });

  if (res.status === 401) {
    // Try to refresh
    const refreshed = await tryRefresh();
    if (refreshed) {
      // Retry original request with new token
      const retryRes = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: { ...getAuthHeaders(), ...(options.headers || {}) },
      });
      if (!retryRes.ok) {
        const err = await retryRes.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(err.error || 'Request failed');
      }
      return retryRes.json();
    } else {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
      return;
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }

  return res.json();
}

async function tryRefresh() {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${BASE_URL}/refreshToken`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

// AUTH
export const authApi = {
  register: (username, password) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),

  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
};

// USERS / PROFILE
export const userApi = {
  getProfile: () => request('/users/profile'),

  updateProfile: (data) =>
    request('/users/profile', { method: 'PATCH', body: JSON.stringify(data) }),

  deleteProfile: () =>
    request('/users/profile', { method: 'DELETE' }),
};

// POSTS
export const postsApi = {
  getMyPosts: () => request('/users/posts'),

  createPost: (pic, caption) =>
    request('/users/posts', { method: 'POST', body: JSON.stringify({ pic, caption }) }),

  getPost: (postId) => request(`/users/posts/${postId}`),

  deletePost: (postId) => request(`/users/posts/${postId}`, { method: 'DELETE' }),
};

// RELS
export const relsApi = {
  getFollowers: () => request('/rels/followers'),
  getFollowing: () => request('/rels/following'),
  getPendingSent: () => request('/rels/pending/sent'),
  getPendingReceived: () => request('/rels/pending/received'),
  sendFollowRequest: (targetId) => request(`/rels/${targetId}`, { method: 'POST' }),
  acceptRequest: (requesterId) => request(`/rels/${requesterId}/accept`, { method: 'PATCH' }),
  unfollow: (targetId) => request(`/rels/${targetId}/unfollow`, { method: 'DELETE' }),
  removeFollower: (followerId) => request(`/rels/${followerId}/remove`, { method: 'DELETE' }),
  cancelRequest: (targetId) => request(`/rels/${targetId}/cancel`, { method: 'DELETE' }),
  rejectRequest: (requesterId) => request(`/rels/${requesterId}/reject`, { method: 'DELETE' }),
};
