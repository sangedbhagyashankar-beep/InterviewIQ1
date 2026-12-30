import axios from 'axios'

// Development talks to the API on port 8000; the production build is served by the API itself.
const fallback = import.meta.env.DEV ? 'http://localhost:8000' : ''

export const api = axios.create({
  baseURL: (import.meta.env.VITE_SERVER_URL || fallback) + '/api',
  withCredentials: true,
})

export const errorMessage = (error, fallbackMessage) => error.response?.data?.message || fallbackMessage
