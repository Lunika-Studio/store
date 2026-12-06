import { useEffect, useRef, useState, type FormEvent } from 'react'
import { searchMapPlaces } from '@/services/maps'
import type { MapPlace } from '@/types/maps'

type SearchState = 'idle' | 'loading' | 'ready' | 'error'

export const useMapSearch = (open: boolean) => {
  const [query, setQuery] = useState('')
  const [places, setPlaces] = useState<MapPlace[]>([])
  const [state, setState] = useState<SearchState>('idle')
  const [error, setError] = useState('')
  const pending = useRef<AbortController | null>(null)

  useEffect(() => {
    setQuery('')
    setPlaces([])
    setState('idle')
    setError('')
    return () => pending.current?.abort()
  }, [open])

  const changeQuery = (value: string) => {
    pending.current?.abort()
    setQuery(value)
    setPlaces([])
    setState('idle')
    setError('')
  }
  const search = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state === 'loading') return
    if (query.trim().length < 4) {
      setError('Ketik minimal 4 karakter untuk mencari tempat.')
      setState('error')
      return
    }
    pending.current?.abort()
    const controller = new AbortController()
    pending.current = controller
    setPlaces([])
    setError('')
    setState('loading')
    const result = await searchMapPlaces(query.trim(), controller.signal)
    if (controller.signal.aborted) return
    if (!result.status || !result.data) {
      setError(result.message)
      setState('error')
      return
    }
    setPlaces(result.data)
    setState('ready')
  }
  return { query, changeQuery, places, state, error, search }
}
