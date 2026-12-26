import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { FavoriteBerry } from '../types'

export const STORAGE_KEY = 'berry-dex:v1'

interface State {
  /** Bolsa de berries favoritas. */
  bag: FavoriteBerry[]
}

interface Actions {
  /** Adiciona ou remove da bolsa. Retorna true se passou a estar na bolsa. */
  toggleBag: (berry: FavoriteBerry) => boolean
  removeFromBag: (id: number) => void
  clearBag: () => void
}

export type BerryStore = State & Actions

export const useBerryStore = create<BerryStore>()(
  persist(
    (set, get) => ({
      bag: [],

      toggleBag: (berry) => {
        const { bag } = get()
        if (bag.some((b) => b.id === berry.id)) {
          set({ bag: bag.filter((b) => b.id !== berry.id) })
          return false
        }
        set({ bag: [berry, ...bag] })
        return true
      },

      removeFromBag: (id) => set((s) => ({ bag: s.bag.filter((b) => b.id !== id) })),

      clearBag: () => set({ bag: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)

export const isInBag = (bag: FavoriteBerry[], id: number) => bag.some((b) => b.id === id)
