import { transport } from './client'

interface GetInput { endpoint: string; params?: Record<string, string | number>; headers?: Record<string, string> }

const Get = async <T>({ endpoint, params, headers }: GetInput): Promise<T> => {
  const response = await transport.get<T>(endpoint, { params, headers })
  return response.data
}

export default Get
