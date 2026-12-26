import type { Berry } from '../types'
import {
  activeFlavors,
  berryLabel,
  dominantFlavor,
  filterBerries,
  firmnessLabel,
  flavorLabel,
  flavorRatio,
  formatGrowth,
  formatSize,
  hasActiveFilters,
  hasFlavor,
  listFirmnesses,
  matchesQuery,
  normalize,
  pluralize,
  spriteUrl,
  toFavorite,
  typeLabel,
} from './berries'

const berry = (over: Partial<Berry>): Berry => ({
  id: 1,
  name: 'cheri',
  growthTime: 3,
  maxHarvest: 5,
  size: 20,
  smoothness: 25,
  soilDryness: 15,
  naturalGiftPower: 60,
  naturalGiftType: 'fire',
  firmness: 'soft',
  item: 'cheri-berry',
  flavors: [
    { name: 'spicy', potency: 10 },
    { name: 'dry', potency: 0 },
    { name: 'sweet', potency: 0 },
    { name: 'bitter', potency: 0 },
    { name: 'sour', potency: 0 },
  ],
  ...over,
})

const cheri = berry({})
const pecha = berry({ id: 3, name: 'pecha', firmness: 'very-soft', flavors: [{ name: 'sweet', potency: 10 }, { name: 'spicy', potency: 0 }] })
const rawst = berry({ id: 4, name: 'rawst', firmness: 'hard', flavors: [{ name: 'bitter', potency: 10 }, { name: 'spicy', potency: 5 }] })
const all = [cheri, pecha, rawst]

describe('rótulos', () => {
  it('traduz sabores, firmezas e tipos', () => {
    expect(flavorLabel('spicy')).toBe('Picante')
    expect(flavorLabel('sour')).toBe('Azedo')
    expect(firmnessLabel('very-hard')).toBe('Muito dura')
    expect(firmnessLabel('super-hard')).toBe('Super dura')
    expect(typeLabel('fire')).toBe('Fogo')
    expect(typeLabel('')).toBe('Desconhecido')
  })

  it('capitaliza o nome da berry', () => {
    expect(berryLabel('cheri')).toBe('Cheri')
    expect(berryLabel('')).toBe('Berry')
  })

  it('formata crescimento e tamanho', () => {
    expect(formatGrowth(3)).toBe('3 horas')
    expect(formatGrowth(1)).toBe('1 hora')
    expect(formatGrowth(0)).toBe('Desconhecido')
    expect(formatSize(20)).toBe('2 cm')
    expect(formatSize(35)).toBe('3,5 cm')
    expect(formatSize(0)).toBe('—')
  })

  it('monta a URL do sprite e pluraliza', () => {
    expect(spriteUrl('cheri-berry')).toContain('/items/cheri-berry.png')
    expect(spriteUrl('')).toBe('')
    expect(pluralize(1, 'berry', 'berries')).toBe('1 berry')
    expect(pluralize(3, 'berry', 'berries')).toBe('3 berries')
  })
})

describe('sabores', () => {
  it('lista sabores ativos do mais forte para o mais fraco', () => {
    expect(activeFlavors(rawst.flavors)).toEqual([
      { name: 'bitter', potency: 10 },
      { name: 'spicy', potency: 5 },
    ])
    expect(dominantFlavor(rawst.flavors)).toBe('bitter')
    expect(dominantFlavor([{ name: 'dry', potency: 0 }])).toBeNull()
  })

  it('verifica se a berry tem um sabor', () => {
    expect(hasFlavor(cheri, 'spicy')).toBe(true)
    expect(hasFlavor(cheri, 'dry')).toBe(false)
    expect(hasFlavor(cheri, null)).toBe(true)
  })

  it('calcula a proporção da barra de sabor', () => {
    expect(flavorRatio(5, rawst.flavors)).toBe(0.5)
    expect(flavorRatio(10, rawst.flavors)).toBe(1)
    expect(flavorRatio(3, [])).toBe(0)
  })
})

describe('busca e filtros', () => {
  it('normaliza acentos e maiúsculas', () => {
    expect(normalize('  Ázédo ')).toBe('azedo')
  })

  it('busca por nome, sabor traduzido ou firmeza', () => {
    expect(matchesQuery(cheri, 'CHER')).toBe(true)
    expect(matchesQuery(pecha, 'doce')).toBe(true)
    expect(matchesQuery(rawst, 'dura')).toBe(true)
    expect(matchesQuery(cheri, 'amargo')).toBe(false)
  })

  it('combina busca, sabor e firmeza', () => {
    expect(filterBerries(all, { query: '', flavor: 'spicy', firmness: null }).map((b) => b.name)).toEqual(['cheri', 'rawst'])
    expect(filterBerries(all, { query: '', flavor: null, firmness: 'hard' }).map((b) => b.name)).toEqual(['rawst'])
    expect(filterBerries(all, { query: 'raw', flavor: 'spicy', firmness: 'hard' }).map((b) => b.name)).toEqual(['rawst'])
    expect(filterBerries(all, { query: 'xyz', flavor: null, firmness: null })).toEqual([])
  })

  it('detecta filtros ativos', () => {
    expect(hasActiveFilters({ query: ' ', flavor: null, firmness: null })).toBe(false)
    expect(hasActiveFilters({ query: '', flavor: 'dry', firmness: null })).toBe(true)
  })

  it('lista firmezas presentes em ordem de maciez', () => {
    expect(listFirmnesses(all)).toEqual(['very-soft', 'soft', 'hard'])
  })

  it('converte para o formato da bolsa', () => {
    expect(toFavorite(rawst)).toEqual({ id: 4, name: 'rawst', item: 'cheri-berry', firmness: 'hard', growthTime: 3, dominantFlavor: 'bitter' })
  })
})
