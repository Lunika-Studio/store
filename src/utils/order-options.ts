import type { OrderCustomization } from '@/types/order'

/** Opsi yang ditampilkan ke pembeli: Character Keychain hanya menampilkan karakternya (warna ikut karakter, jadi tidak perlu dirinci). */
export const visibleOptions = <T extends { label: string }>(options: T[], customization: OrderCustomization | null | undefined): T[] =>
  customization?.kind === 'character' ? options.filter(option => option.label === 'Karakter') : options
