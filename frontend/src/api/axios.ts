import axios from 'axios'

const origin = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') ||
  (import.meta.env.DEV ? 'http://localhost:5000' : '')

const API = axios.create({
  baseURL: origin.endsWith('/api') ? origin : origin + '/api',
  // A sleeping free server can take a minute to start.
  timeout: 90000,
  headers: { 'Content-Type': 'application/json' },
})

/** Starts a sleeping server early, so it's ready by the time the form is sent. */
export function wake() {
  if (origin) fetch(origin.replace(/\/api$/, '') + '/', { mode: 'no-cors' }).catch(() => {})
}

export default API
