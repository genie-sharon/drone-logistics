import { create } from 'zustand'

export const useDroneStore = create((set, get) => ({
  drones: [],
  stats: null,
  simulationRunning: false,
  wsConnected: false,

  setDrones: (drones) => set({ drones }),
  setStats: (stats) => set({ stats }),
  setSimulationRunning: (v) => set({ simulationRunning: v }),
  setWsConnected: (v) => set({ wsConnected: v }),

  updateDronePosition: (updates) => {
    set({ drones: updates })
  },
}))
