const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '')

export async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Token ${token}`

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const message =
      payload?.detail ||
      payload?.non_field_errors?.[0] ||
      Object.values(payload || {}).flat().join(' ') ||
      `Request failed with status ${response.status}`
    throw new Error(message)
  }

  return payload
}

export const api = {
  register: (data) => request('/auth/register/', { method: 'POST', body: data }),
  login: (data) => request('/auth/login/', { method: 'POST', body: data }),
  me: (token) => request('/auth/me/', { token }),
  games: (name = '') => request(`/games/?limit=12${name ? `&name=${encodeURIComponent(name)}` : ''}`),
  game: (id) => request(`/games/${encodeURIComponent(id)}/`),
  categories: (id) => request(`/games/${encodeURIComponent(id)}/categories/`),
}
