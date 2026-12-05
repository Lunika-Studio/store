import { useSyncExternalStore } from 'react'
import { getCartSnapshot, getServerCartSnapshot, subscribeCart } from '@/utils/cart'

export const useCart = () => useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot)
