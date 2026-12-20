import axios from 'axios'

const baseURL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '')
const publicApi = axios.create({ baseURL })
const authApi = axios.create({ baseURL })
const sessionKey = 'portfolio-admin-session'
const sessionEvent = 'portfolio-admin-session-changed'

export const getAdminToken = () => sessionStorage.getItem(sessionKey)
export function setAdminToken(token) {
  if (token) sessionStorage.setItem(sessionKey, token)
  else sessionStorage.removeItem(sessionKey)
  localStorage.removeItem('token')
  window.dispatchEvent(new Event(sessionEvent))
}

export function subscribeToAdminSession(callback) {
  window.addEventListener(sessionEvent, callback)
  return () => window.removeEventListener(sessionEvent, callback)
}

authApi.interceptors.request.use(config => {
  const token = getAdminToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

authApi.interceptors.response.use(response => response, error => {
  // A response for a previous session must not clear a newer session.
  const token = getAdminToken()
  if (error.response?.status === 401 && token && error.config?.headers?.Authorization === `Bearer ${token}`) {
    setAdminToken(null)
  }
  return Promise.reject(error)
})

export const api = publicApi
export { publicApi, authApi }
