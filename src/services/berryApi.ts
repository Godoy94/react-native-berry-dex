import type { Berry, BerryListResponse, RawBerry } from '../types'
import { ApiError, getJson } from './http'

export const BERRY_API = 'https://pokeapi.co/api/v2/berry'
const SERVICE = 'PokéAPI'

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)

export function mapBerry(raw: RawBerry | null | undefined): Berry {
  const name = text(raw?.name)
  return {
    id: num(raw?.id),
    name,
    growthTime: num(raw?.growth_time),
    maxHarvest: num(raw?.max_harvest),
    size: num(raw?.size),
    smoothness: num(raw?.smoothness),
    soilDryness: num(raw?.soil_dryness),
    naturalGiftPower: num(raw?.natural_gift_power),
    naturalGiftType: text(raw?.natural_gift_type?.name),
    firmness: text(raw?.firmness?.name),
    item: text(raw?.item?.name) || (name ? `${name}-berry` : ''),
    flavors: Array.isArray(raw?.flavors)
      ? raw.flavors
          .filter((f) => text(f?.flavor?.name))
          .map((f) => ({ name: text(f.flavor?.name), potency: num(f.potency) }))
      : [],
  }
}

export async function fetchBerryNames(limit = 30): Promise<string[]> {
  const data = await getJson<Partial<BerryListResponse>>(`${BERRY_API}?limit=${limit}`, SERVICE)
  if (!data || !Array.isArray(data.results)) throw new ApiError('Resposta inválida da PokéAPI.')
  return data.results.map((r) => text(r?.name)).filter(Boolean)
}

export async function fetchBerry(nameOrId: string | number): Promise<Berry> {
  const key = String(nameOrId).trim().toLowerCase()
  if (!key || !/^[a-z0-9-]+$/.test(key)) throw new ApiError('Berry não encontrada.')
  const data = await getJson<RawBerry>(`${BERRY_API}/${key}`, SERVICE, 'Berry não encontrada.')
  if (!data || typeof data.id !== 'number') throw new ApiError('Resposta inválida da PokéAPI.')
  return mapBerry(data)
}

/** Lista as berries (a listagem só traz nomes) e busca os detalhes de cada uma em paralelo. */
export async function fetchBerries(limit = 30): Promise<Berry[]> {
  const names = await fetchBerryNames(limit)
  const berries = await Promise.all(names.map((n) => fetchBerry(n)))
  return berries.sort((a, b) => a.id - b.id)
}
