import AsyncStorage from '@react-native-async-storage/async-storage'
import type { FavoriteBerry } from '../types'
import { STORAGE_KEY, isInBag, useBerryStore } from './berryStore'

const cheri: FavoriteBerry = { id: 1, name: 'cheri', item: 'cheri-berry', firmness: 'soft', growthTime: 3, dominantFlavor: 'spicy' }
const oran: FavoriteBerry = { id: 7, name: 'oran', item: 'oran-berry', firmness: 'super-hard', growthTime: 3, dominantFlavor: null }

beforeEach(async () => {
  useBerryStore.setState({ bag: [] })
  await AsyncStorage.clear()
})

describe('bolsa de berries', () => {
  it('adiciona e remove com toggleBag', () => {
    expect(useBerryStore.getState().toggleBag(cheri)).toBe(true)
    expect(useBerryStore.getState().bag).toEqual([cheri])
    expect(isInBag(useBerryStore.getState().bag, 1)).toBe(true)
    expect(useBerryStore.getState().toggleBag(cheri)).toBe(false)
    expect(useBerryStore.getState().bag).toEqual([])
  })

  it('mantém a mais recente primeiro, remove individualmente e limpa', () => {
    useBerryStore.getState().toggleBag(cheri)
    useBerryStore.getState().toggleBag(oran)
    expect(useBerryStore.getState().bag.map((b) => b.name)).toEqual(['oran', 'cheri'])
    useBerryStore.getState().removeFromBag(7)
    expect(useBerryStore.getState().bag).toEqual([cheri])
    useBerryStore.getState().clearBag()
    expect(useBerryStore.getState().bag).toEqual([])
  })

  it('persiste no AsyncStorage', async () => {
    useBerryStore.getState().toggleBag(oran)
    await new Promise((r) => setTimeout(r, 0))
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toContain('oran')
  })
})
