import { transport } from './client'

interface PostInput { endpoint: string; body: unknown }

const Post = async <T>({ endpoint, body }: PostInput): Promise<T> => {
  const response = await transport.post<T>(endpoint, body)
  return response.data
}

export default Post
