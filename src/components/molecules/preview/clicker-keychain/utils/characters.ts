// Daftar karakter dibaca dari public/models/characters/characters.json saat halaman dibuka. Berkas itu dan model .glb di
// sebelahnya tidak ikut Git (lihat .gitignore): isinya hanya ada bila pemilik toko menaruhnya di sana, dan hanya karakter
// berlisensi yang boleh ditaruh. Tanpa berkas itu tidak ada pilihan karakter dan preview tampil sebagai clicker biasa.
export const CHARACTERS_PATH = '/models/characters'

/** Warna karakter (heksadesimal): pelanggan tidak memilih warna, semuanya mengikuti karakter. Blok belakang karakter ikut warna rumah. */
export interface CharacterColors {
  house: string
  keycap: string
  letter: string
}

export interface CharacterOption {
  key: string
  label: string
  /** Berkas .glb di CHARACTERS_PATH: karakter menggantikan telinga gantungan di ujung rumah, ujung badan rumah di z = 0. */
  file: string
  /** Jarak dari ujung badan rumah ke tengah lubang gantungan karakter (mm). */
  loopOffset: number
  /** Geseran samping tengah lubang dari garis tengah rumah (mm). */
  loopX: number
  /** Tinggi tengah lubang dari alas (mm). */
  holeZ: number
  colors: CharacterColors
}

export const loadCharacterManifest = async (): Promise<CharacterOption[]> => {
  try {
    const response = await fetch(`${CHARACTERS_PATH}/characters.json`)
    if (!response.ok) return []
    const data: unknown = await response.json()
    return Array.isArray(data) ? (data as CharacterOption[]).filter(item => typeof item.key === 'string' && typeof item.file === 'string') : []
  } catch {
    return []
  }
}
