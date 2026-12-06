import { transport } from './client'

interface GetInput { endpoint: string; params?: Record<string, string | number> }

const Get = async <T>({ endpoint, params }: GetInput): Promise<T> => {
  const response = await transport.get<T>(endpoint, { params })
  return response.data
}

export default Get
