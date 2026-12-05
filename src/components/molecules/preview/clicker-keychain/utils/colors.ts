export const COLORS = [
  { name: 'Putih', value: '#f4f1ea' },
  { name: 'Kuning', value: '#f7d84a' },
  { name: 'Biru muda', value: '#9ad0ee' },
  { name: 'Biru', value: '#3aa6cf' },
  { name: 'Ungu', value: '#a688d6' },
  { name: 'Merah', value: '#e03a3a' },
  { name: 'Oranye', value: '#f08a1c' },
  { name: 'Pink', value: '#ff7aa8' },
  { name: 'Hijau', value: '#3fae7a' },
  { name: 'Biru tua', value: '#25365f' },
  { name: 'Hitam', value: '#2b2d31' },
] as const

export const colorName = (value: string) => COLORS.find(item => item.value === value)?.name ?? value
