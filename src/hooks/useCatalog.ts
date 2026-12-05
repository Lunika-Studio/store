import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/router'
import type { CatalogPageProps } from '@/types/catalog'
import { catalogHref } from '@/utils/catalog'

export const useCatalog = (props: CatalogPageProps) => {
  const router = useRouter()
  const [search, setSearch] = useState(props.filters.search)
  const [isLoading, setIsLoading] = useState(false)
  const [navigationError, setNavigationError] = useState('')

  useEffect(() => { setSearch(props.filters.search); setNavigationError('') }, [props.filters.search])
  useEffect(() => {
    const start = () => setIsLoading(true)
    const done = () => setIsLoading(false)
    router.events.on('routeChangeStart', start)
    router.events.on('routeChangeComplete', done)
    router.events.on('routeChangeError', done)
    return () => {
      router.events.off('routeChangeStart', start)
      router.events.off('routeChangeComplete', done)
      router.events.off('routeChangeError', done)
    }
  }, [router.events])

  const handleSearch = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setNavigationError('')
    try { await router.push(catalogHref({ ...props.filters, search, page: 1 })) }
    catch { setNavigationError('Pencarian belum bisa dibuka. Silakan coba lagi.') }
  }, [router, props.filters, search])

  return { ...props, search, setSearch, isLoading, navigationError, handleSearch }
}
