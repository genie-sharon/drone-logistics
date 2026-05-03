import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Shield, Activity } from 'lucide-react'
import { useDroneStore } from '../store/droneStore'
import { useLocation } from 'react-router-dom'

const PAGE_TITLES = {
  '/': 'Mission Control Dashboard',
  '/tracking': 'Real-Time Drone Tracking',
  '/register': 'Drone Registration',
  '/blockchain': 'Blockchain Explorer',
  '/admin': 'Admin Control Panel',
}

function LiveClock() {
  const [time, setTime] = useState(new Date().toLocaleTimeString('en-US', { hour12: false }))
  useEffect(() => {
    const id = setInterval(() => setTime(new Date().toLocaleTimeString('en-US', { hour12: false })), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="font-mono text-xs text-cyber-muted border border-cyber-border/50 rounded-lg px-3 py-1.5 bg-cyber-bg/40">
      {time}
    </div>
  )
}

export default function Topbar() {
  const { stats, wsConnected } = useDroneStore()
  const location = useLocation()
  const title = PAGE_TITLES[location.pathname] || 'Dashboard'

  return (
    <header className="fixed top-0 left-64 right-0 h-16 z-40 flex items-center justify-between px-6
                       bg-cyber-panel/90 backdrop-blur-xl border-b border-cyber-border">
      <motion.div
        key={title}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h2 className="font-display text-sm font-semibold tracking-widest text-cyber-text uppercase">
          {title}
        </h2>
        <p className="text-xs text-cyber-muted font-mono mt-0.5">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </motion.div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-cyber-border bg-cyber-bg/40">
          <Activity className={`w-3.5 h-3.5 ${wsConnected ? 'text-emerald-400' : 'text-cyber-muted'}`} />
          <span className="text-xs font-mono text-cyber-muted">{wsConnected ? 'LIVE FEED' : 'CONNECTING...'}</span>
          <div className={`w-1.5 h-1.5 rounded-full ${wsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-cyber-muted'}`} />
        </div>

        {stats && (
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono
            ${stats.blockchain_status === 'valid'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
              : 'border-red-500/40 bg-red-500/10 text-red-400'
            }`}>
            <Shield className="w-3.5 h-3.5" />
            <span>{stats.blockchain_status === 'valid' ? 'CHAIN VALID' : 'CHAIN COMPROMISED'}</span>
          </div>
        )}

        <LiveClock />
      </div>
    </header>
  )
}
