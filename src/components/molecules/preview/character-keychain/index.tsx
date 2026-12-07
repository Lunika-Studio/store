import type { CustomizerProps } from '@/types/product'
import ClickerKeychainPreview from '../clicker-keychain'

// Character Keychain = clicker dengan karakter di ujung rumah (menggantikan telinga gantungan). Karakter dipilih dari
// daftar di public/models/characters/characters.json (tidak ikut Git); teks 1-7 karakter; warna rumah, keycap, dan huruf
// ikut karakter. Tanpa daftar itu tampil sebagai clicker biasa. Pemesanan belum dibuka.
const CharacterKeychainPreview = (props: CustomizerProps) => <ClickerKeychainPreview {...props} variant="character" />

export default CharacterKeychainPreview
