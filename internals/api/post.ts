import { transport } from './client'

interface PostInput { endpoint: string; body: unknown; headers?: Record<string, string> }

const Post = async <T>({ endpoint, body, headers }: PostInput): Promise<T> => {
  const response = await transport.post<T>(endpoint, body, { headers })
  return response.data
}

export default Post
