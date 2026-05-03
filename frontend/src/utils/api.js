import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.detail || err.message || 'Request failed'
    return Promise.reject(new Error(msg))
  }
)

export const droneApi = {
  getStats: () => api.get('/stats').then(r => r.data),
  getDrones: () => api.get('/drones').then(r => r.data),
  getBlockchain: () => api.get('/blockchain').then(r => r.data),
  verifyBlockchain: () => api.get('/verify-blockchain').then(r => r.data),
  registerDrone: (payload) => api.post('/register-drone', payload).then(r => r.data),
  startSimulation: () => api.post('/start-simulation').then(r => r.data),
  stopSimulation: () => api.post('/stop-simulation').then(r => r.data),
  getSimulationStatus: () => api.get('/simulation-status').then(r => r.data),
  clearDb: () => api.post('/clear-db').then(r => r.data),
  getLogs: () => api.get('/logs').then(r => r.data),
}

export default api
