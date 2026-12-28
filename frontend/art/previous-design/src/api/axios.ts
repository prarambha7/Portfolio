import axios from 'axios'

const origin = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') ||
  (import.meta.env.DEV ? 'http://localhost:5000' : '')

const API = axios.create({
  baseURL: origin.endsWith('/api') ? origin : origin + '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export default API
