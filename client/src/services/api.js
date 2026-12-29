const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:7070/carwash/server').replace(/\/$/, '')
const TOKEN_KEY = 'carwash_admin_token'
export const UNAUTHORIZED_EVENT = 'carwash:unauthorized'

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY)
}
export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export async function apiRequest(path = '', options = {}) {
  const token = getAdminToken()
  const headers = {
    ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    // X-Auth-Token پشتیبان است برای هاست‌هایی که هدر Authorization را حذف می‌کنند.
    ...(token ? { Authorization: `Bearer ${token}`, 'X-Auth-Token': token } : {}),
    ...(options.headers || {}),
  }
  let response
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers })
  } catch {
    throw new Error('ارتباط با سرور برقرار نشد. روشن بودن سرور و آدرس API را بررسی کنید.')
  }
  const data = await response.json().catch(() => null)
  // پاسخ غیر JSON (مثلاً صفحه خطای هاست) نباید موفق حساب شود.
  if (!response.ok || data?.success !== true) {
    const error = new Error(data?.message || 'پاسخ نامعتبر از سرور دریافت شد.')
    error.status = response.status
    if (response.status === 401 && path !== '/api/auth/login') {
      setAdminToken(null)
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    }
    throw error
  }
  return data
}
export async function checkApi() {
  return apiRequest('/api/health')
}
export { API_URL }
