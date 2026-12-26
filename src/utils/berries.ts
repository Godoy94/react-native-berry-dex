import type { Berry, BerryFlavor, FavoriteBerry } from '../types'

export const FLAVORS = ['spicy', 'dry', 'sweet', 'bitter', 'sour'] as const

const FLAVOR_LABELS: Record<string, string> = {
  spicy: 'Picante',
  dry: 'Seco',
  sweet: 'Doce',
  bitter: 'Amargo',
  sour: 'Azedo',
}

const FLAVOR_EMOJI: Record<string, string> = {
  spicy: '🌶️',
  dry: '🏜️',
  sweet: '🍬',
  bitter: '☕',
  sour: '🍋',
}

const FIRMNESS_LABELS: Record<string, string> = {
  'very-soft': 'Muito macia',
  soft: 'Macia',
  hard: 'Dura',
  'very-hard': 'Muito dura',
  'super-hard': 'Super dura',
}

const TYPE_LABELS: Record<string, string> = {
  normal: 'Normal',
  fire: 'Fogo',
  water: 'Água',
  electric: 'Elétrico',
  grass: 'Planta',
  ice: 'Gelo',
  fighting: 'Lutador',
  poison: 'Veneno',
  ground: 'Terra',
  flying: 'Voador',
  psychic: 'Psíquico',
  bug: 'Inseto',
  rock: 'Pedra',
  ghost: 'Fantasma',
  dragon: 'Dragão',
  dark: 'Sombrio',
  steel: 'Aço',
  fairy: 'Fada',
}

export const flavorLabel = (f: string) => FLAVOR_LABELS[f] ?? (f || 'Desconhecido')
export const flavorEmoji = (f: string) => FLAVOR_EMOJI[f] ?? '🍒'
export const firmnessLabel = (f: string) => FIRMNESS_LABELS[f] ?? (f ? f : 'Desconhecida')
export const typeLabel = (t: string) => TYPE_LABELS[t] ?? (t || 'Desconhecido')

/** "cheri" -> "Cheri" */
export function berryLabel(name: string): string {
  const clean = name.trim()
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Berry'
}

export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/** Sabores com potência maior que zero, do mais forte para o mais fraco. */
export function activeFlavors(flavors: BerryFlavor[]): BerryFlavor[] {
  return flavors.filter((f) => f.potency > 0).sort((a, b) => b.potency - a.potency)
}

export function dominantFlavor(flavors: BerryFlavor[]): string | null {
  return activeFlavors(flavors)[0]?.name ?? null
}

export function hasFlavor(berry: Berry, flavor: string | null): boolean {
  if (!flavor) return true
  return berry.flavors.some((f) => f.name === flavor && f.potency > 0)
}

export function matchesQuery(berry: Berry, query: string): boolean {
  const q = normalize(query)
  if (!q) return true
  if (normalize(berry.name).includes(q)) return true
  if (normalize(firmnessLabel(berry.firmness)).includes(q)) return true
  return activeFlavors(berry.flavors).some((f) => normalize(flavorLabel(f.name)).includes(q))
}

export interface BerryFilters {
  query: string
  flavor: string | null
  firmness: string | null
}

export function filterBerries(berries: Berry[], filters: BerryFilters): Berry[] {
  return berries.filter(
    (b) => matchesQuery(b, filters.query) && hasFlavor(b, filters.flavor) && (!filters.firmness || b.firmness === filters.firmness),
  )
}

export const hasActiveFilters = (f: BerryFilters) => Boolean(f.query.trim() || f.flavor || f.firmness)

const FIRMNESS_ORDER = ['very-soft', 'soft', 'hard', 'very-hard', 'super-hard']

export function listFirmnesses(berries: Berry[]): string[] {
  const present = new Set(berries.map((b) => b.firmness).filter(Boolean))
  return [...present].sort((a, b) => {
    const ia = FIRMNESS_ORDER.indexOf(a)
    const ib = FIRMNESS_ORDER.indexOf(b)
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })
}

/** Tempo de crescimento: a PokéAPI informa horas por estágio. */
export function formatGrowth(hours: number): string {
  if (hours <= 0) return 'Desconhecido'
  return hours === 1 ? '1 hora' : `${hours} horas`
}

/** Tamanho em milímetros -> centímetros. */
export function formatSize(mm: number): string {
  if (mm <= 0) return '—'
  return `${(mm / 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} cm`
}

export function spriteUrl(item: string): string {
  return item ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${item}.png` : ''
}

export function pluralize(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`
}

export const toFavorite = (berry: Berry): FavoriteBerry => ({
  id: berry.id,
  name: berry.name,
  item: berry.item,
  firmness: berry.firmness,
  growthTime: berry.growthTime,
  dominantFlavor: dominantFlavor(berry.flavors),
})

/** Largura relativa (0 a 1) da barra de um sabor, considerando o maior valor da berry. */
export function flavorRatio(potency: number, flavors: BerryFlavor[]): number {
  const max = Math.max(0, ...flavors.map((f) => f.potency))
  if (max === 0) return 0
  return Math.max(0, Math.min(1, potency / max))
}
