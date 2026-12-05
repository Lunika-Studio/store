import axios from 'axios'
import { API_BASE_URL } from '@/config/endpoints'

const transport = axios.create({ baseURL: API_BASE_URL, timeout: 6000, headers: { Accept: 'application/json' } })

interface GetInput { endpoint: string; params?: Record<string, string | number> }

const Get = async <T>({ endpoint, params }: GetInput): Promise<T> => {
  const response = await transport.get<T>(endpoint, { params })
  return response.data
}

export default Get
