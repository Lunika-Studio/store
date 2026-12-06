// Semua ukuran dalam mm. Rumus mengikuti ukuran produk acuan:
// 1 tombol ± 3,4 cm, 5 tombol ± 12,8 cm, lebar 2,5 cm, tinggi 2,4 cm.
export const CELL = 25
export const PITCH = 23.5
export const HEIGHT = 24
// Cincin gantungan yang menonjol di luar rumah.
export const LUG_EXTENT = 8.8

export const clickerSize = (count: number) => ({
  length: CELL + (Math.max(count, 1) - 1) * PITCH + LUG_EXTENT,
  width: CELL,
  height: HEIGHT,
})

const cm = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const formatClickerSize = (count: number) => {
  const { length, width, height } = clickerSize(count)
  return `± ${cm.format(length / 10)} × ${cm.format(width / 10)} × ${cm.format(height / 10)} cm`
}
