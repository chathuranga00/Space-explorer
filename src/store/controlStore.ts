import { create } from 'zustand'

interface ControlStore {
  moveX: number
  moveY: number
  lookX: number
  lookY: number
  setMove: (x: number, y: number) => void
  setLook: (x: number, y: number) => void
  reset: () => void
}

export const useControlStore = create<ControlStore>((set) => ({
  moveX: 0,
  moveY: 0,
  lookX: 0,
  lookY: 0,
  setMove: (x, y) => set({ moveX: x, moveY: y }),
  setLook: (x, y) => set({ lookX: x, lookY: y }),
  reset: () => set({ moveX: 0, moveY: 0, lookX: 0, lookY: 0 }),
}))
