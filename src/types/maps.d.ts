import type { GeoPoint } from './shipping'

export interface MapPlace extends GeoPoint {
  id: string
  title: string
  description: string
}
