// Semua ukuran dalam mm, persis ukuran model di Blender (public/models/clicker): sel 26 mm dengan jarak 24 mm,
// telinga gantungan menonjol 7,5 mm, rumah setinggi 18 mm dan puncak huruf 24,9 mm dari alas. Panjang = rumah + telinga, tanpa kait/rantai/ring.
export const CELL = 26
export const PITCH = 24
export const HEIGHT = 24.9
// Telinga gantungan yang menonjol di luar rumah.
export const LUG_EXTENT = 7.5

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
