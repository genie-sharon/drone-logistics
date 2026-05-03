import { Routes, Route } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './pages/Dashboard'
import DroneTracking from './pages/DroneTracking'
import Registration from './pages/Registration'
import BlockchainExplorer from './pages/BlockchainExplorer'
import AdminPanel from './pages/AdminPanel'
import { useWebSocket } from './hooks/useWebSocket'
import { useQuery } from '@tanstack/react-query'
import { droneApi } from './utils/api'
import { useDroneStore } from './store/droneStore'
import { useEffect } from 'react'

function PageWrapper({ children }) {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
        className="min-h-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  useWebSocket()
  const { setStats } = useDroneStore()

  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: droneApi.getStats,
    refetchInterval: 5000,
  })

  useEffect(() => {
    if (stats) setStats(stats)
  }, [stats, setStats])

  return (
    <div className="min-h-screen bg-cyber-bg bg-grid relative">
      {/* Ambient background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-0 left-64 w-px h-full bg-gradient-to-b from-cyber-purple/20 via-transparent to-cyber-blue/20 opacity-40" />
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-cyber-purple/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 right-1/4 w-96 h-96 bg-cyber-blue/5 rounded-full blur-3xl" />
      </div>

      <Sidebar />
      <Topbar />

      <main className="pl-64 pt-16 relative z-10">
        <div className="p-6 min-h-[calc(100vh-4rem)]">
          <PageWrapper>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/tracking" element={<DroneTracking />} />
              <Route path="/register" element={<Registration />} />
              <Route path="/blockchain" element={<BlockchainExplorer />} />
              <Route path="/admin" element={<AdminPanel />} />
            </Routes>
          </PageWrapper>
        </div>
      </main>
    </div>
  )
}
