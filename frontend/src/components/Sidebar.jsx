import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Map, PlusCircle, Link2, Settings, Wifi, WifiOff
} from 'lucide-react'
import { useDroneStore } from '../store/droneStore'

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tracking', icon: Map, label: 'Drone Tracking' },
  { to: '/register', icon: PlusCircle, label: 'Registration' },
  { to: '/blockchain', icon: Link2, label: 'Blockchain' },
  { to: '/admin', icon: Settings, label: 'Admin Panel' },
]

export default function Sidebar() {
  const { wsConnected, drones, stats } = useDroneStore()

  return (
    <aside className="fixed left-0 top-0 h-full w-64 z-50 flex flex-col">
      {/* Glow gradient edge */}
      <div className="absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-cyber-purple to-transparent opacity-60" />

      <div className="flex-1 overflow-hidden bg-cyber-panel/95 backdrop-blur-xl border-r border-cyber-border flex flex-col">
        {/* Logo */}
        <div className="px-6 pt-8 pb-6 border-b border-cyber-border">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-3 mb-1">
              <div className="relative">
                <div className="w-8 h-8 rounded-lg bg-cyber-purple/20 border border-cyber-purple flex items-center justify-center shadow-neon-purple">
                  <svg className="w-4 h-4 text-cyber-purple-glow" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <div className="absolute inset-0 rounded-lg bg-cyber-purple/20 blur-md animate-pulse-glow" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold neon-text-purple tracking-widest">AEROCHAIN</h1>
              </div>
            </div>
            <p className="text-xs text-cyber-muted font-mono mt-1 ml-11">SECURE DRONE OPS v2.0</p>
          </motion.div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ to, icon: Icon, label }, i) => (
            <motion.div
              key={to}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07, duration: 0.4 }}
            >
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-body font-semibold
                   tracking-wide transition-all duration-200 group relative overflow-hidden
                   ${isActive
                    ? 'bg-cyber-purple/15 border border-cyber-purple/40 text-cyber-purple-glow shadow-neon-purple'
                    : 'text-cyber-muted border border-transparent hover:border-cyber-border hover:text-cyber-text hover:bg-cyber-border/30'
                   }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="nav-active"
                        className="absolute inset-0 bg-cyber-purple/10 rounded-lg"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                    <Icon className={`w-4 h-4 z-10 flex-shrink-0 ${isActive ? 'text-cyber-purple-glow' : 'group-hover:text-cyber-blue-glow'}`} />
                    <span className="z-10">{label}</span>
                    {isActive && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-cyber-purple rounded-full shadow-neon-purple" />
                    )}
                  </>
                )}
              </NavLink>
            </motion.div>
          ))}
        </nav>

        {/* Status footer */}
        <div className="p-4 border-t border-cyber-border space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {wsConnected ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-red-400" />
              )}
              <span className={`text-xs font-mono ${wsConnected ? 'text-emerald-400' : 'text-red-400'}`}>
                {wsConnected ? 'WS LIVE' : 'WS OFFLINE'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${wsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
              <span className="text-xs text-cyber-muted font-mono">{drones.length} ACTIVE</span>
            </div>
          </div>

          <div className="text-xs text-cyber-muted font-mono border border-cyber-border/40 rounded-lg px-3 py-2 bg-cyber-bg/40">
            <div className="flex justify-between mb-0.5">
              <span>BLOCKCHAIN</span>
              <span className={stats?.blockchain_status === 'valid' ? 'text-emerald-400' : 'text-red-400'}>
                {(stats?.blockchain_status || 'UNKNOWN').toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>BLOCKS</span>
              <span className="text-cyber-blue-glow">{stats?.blockchain_blocks ?? '—'}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
