const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:7070/carwash/server').replace(/\/$/, '')

export async function apiRequest(path = '', options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'ارتباط با سرور برقرار نشد')
  return data
}

export async function checkApi() {
  return apiRequest('/')
}

export { API_URL }
