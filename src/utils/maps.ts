import type { MapPlace } from '@/types/maps'

const record = (value: unknown): Record<string, unknown> | null => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}
const text = (value: unknown) => typeof value === 'string' ? value.trim() : ''

export const parseMapPlaces = (value: unknown): MapPlace[] => {
  const features = record(value)?.features
  if (!Array.isArray(features)) throw new Error('Invalid geocoder response')
  const places = new Map<string, MapPlace>()
  for (const feature of features) {
    const item = record(feature)
    const geometry = record(item?.geometry)
    const properties = record(item?.properties)
    if (!properties || geometry?.type !== 'Point') continue
    if (text(properties.countrycode).toUpperCase() !== 'ID') continue
    const coordinates = geometry.coordinates
    if (!Array.isArray(coordinates)) continue
    const [lng, lat] = coordinates
    if (typeof lat !== 'number' || typeof lng !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lng)) continue
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) continue
    const street = [text(properties.street), text(properties.housenumber)].filter(Boolean).join(' ')
    const title = text(properties.name) || street || text(properties.city) || text(properties.district)
    if (!title) continue
    const parts = [street, properties.district, properties.city, properties.county, properties.state, properties.postcode]
      .map(text).filter(Boolean)
    const description = [...new Set(parts)].filter(part => part !== title).join(', ')
    const id = `${lat}:${lng}:${title}`
    if (!places.has(id)) places.set(id, { id, title, description, lat, lng })
    if (places.size === 5) break
  }
  return [...places.values()]
}
