const origin = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') ||
  (import.meta.env.DEV ? 'http://localhost:5000' : '')
const base = origin.endsWith('/api') ? origin : origin + '/api'

export async function sendContact(form: { name: string; email: string; message: string }) {
  // A sleeping free server can take a minute to start.
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 90000)
  try {
    const response = await fetch(base + '/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
      signal: controller.signal,
    })
    if (!response.ok) return false
    const result = await response.json()
    return result?.success === true
  } finally {
    clearTimeout(timeout)
  }
}

/** Starts a sleeping server early, so it's ready by the time the form is sent. */
export function wake() {
  if (origin) fetch(origin.replace(/\/api$/, '') + '/', { mode: 'no-cors' }).catch(() => {})
}
