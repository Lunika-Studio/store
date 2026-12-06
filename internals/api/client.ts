import axios from 'axios'
import { API_BASE_URL } from '@/config/endpoints'

// Satu instance axios untuk semua panggilan ke API Lunika dari server Next.js (Get, Post).
export const transport = axios.create({ baseURL: API_BASE_URL, timeout: 10000, headers: { Accept: 'application/json' } })
