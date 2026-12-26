export type FlavorName = 'spicy' | 'dry' | 'sweet' | 'bitter' | 'sour'

export interface BerryFlavor {
  name: string
  potency: number
}

export interface Berry {
  id: number
  name: string
  growthTime: number
  maxHarvest: number
  size: number
  smoothness: number
  soilDryness: number
  naturalGiftPower: number
  naturalGiftType: string
  firmness: string
  item: string
  flavors: BerryFlavor[]
}

export interface FavoriteBerry {
  id: number
  name: string
  item: string
  firmness: string
  growthTime: number
  dominantFlavor: string | null
}

export interface NamedRef {
  name?: string
  url?: string
}

export interface BerryListResponse {
  count: number
  results: NamedRef[]
}

export interface RawBerry {
  id?: number
  name?: string
  growth_time?: number
  max_harvest?: number
  size?: number
  smoothness?: number
  soil_dryness?: number
  natural_gift_power?: number
  natural_gift_type?: NamedRef
  firmness?: NamedRef
  item?: NamedRef
  flavors?: { potency?: number; flavor?: NamedRef }[]
}
