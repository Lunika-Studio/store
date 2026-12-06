import type { Filament } from '@/types/product'

/** Filament bernama `name` bila ada; selain itu filament di urutan `fallback`, atau yang pertama. Mengembalikan id. */
export const pickDefaultFilament = (filaments: Filament[], name: string, fallback: number) =>
  (filaments.find(item => item.name === name) ?? filaments[fallback] ?? filaments[0]).id

export const filamentLabel = (filament: Filament) => `${filament.name} · ${filament.material}`
