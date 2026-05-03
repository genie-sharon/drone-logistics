import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid, PieChart, Pie, Cell
} from 'recharts'
import { Activity, Cpu, Database, Shield, Radio, Zap } from 'lucide-react'
import { droneApi } from '../utils/api'
import { useDroneStore } from '../store/droneStore'
import StatCard from '../components/StatCard'

const CHART_COLORS = ['#a855f7', '#0ea5e9', '#06b6d4', '#10b981', '#f59e0b']

function generateSpeedData(drones) {
  return drones.map((d, i) => ({
    name: d.drone_id,
    speed: d.speed || 60,
    lat: parseFloat((d.latitude || 11.0).toFixed(4)),
    lng: parseFloat((d.longitude || 77.0).toFixed(4)),
  }))
}

function generateActivityData() {
  const now = Date.now()
  return Array.from({ length: 12 }, (_, i) => ({
    time: new Date(now - (11 - i) * 5000).toLocaleTimeString('en-US', { hour12: false, second: '2-digit', minute: '2-digit', hour: '2-digit' }),
    movements: Math.floor(Math.random() * 40) + 10,
    blocks: Math.floor(Math.random() * 10) + 2,
  }))
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-panel border border-cyber-border px-4 py-3 text-xs font-mono">
      <p className="text-cyber-muted mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { drones, setStats, stats } = useDroneStore()

  const { data: statsData, refetch: refetchStats } = useQuery({
    queryKey: ['stats'],
    queryFn: droneApi.getStats,
    refetchInterval: 5000,
  })

  const { data: blockchainData } = useQuery({
    queryKey: ['blockchain'],
    queryFn: droneApi.getBlockchain,
    refetchInterval: 10000,
  })

  useEffect(() => {
    if (statsData) setStats(statsData)
  }, [statsData, setStats])

  const speedData = generateSpeedData(drones)
  const activityData = generateActivityData()
  const recentBlocks = blockchainData?.blocks?.slice(-5).reverse() || []

  const pieData = drones.length
    ? drones.map((d, i) => ({ name: d.drone_id, value: d.speed || 60, fill: CHART_COLORS[i % CHART_COLORS.length] }))
    : [{ name: 'No drones', value: 1, fill: '#1a2744' }]

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="font-display text-2xl font-bold neon-text-purple tracking-widest">MISSION CONTROL</h1>
          <p className="text-cyber-muted font-mono text-sm mt-1">Real-time blockchain-secured drone operations</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-cyber-muted border border-cyber-border rounded-lg px-3 py-2 bg-cyber-bg/40">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          SYSTEM OPERATIONAL
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          index={0}
          title="Total Drones"
          value={statsData?.total_drones ?? '—'}
          subtitle="Registered in system"
          icon={Radio}
          color="purple"
        />
        <StatCard
          index={1}
          title="Active Drones"
          value={statsData?.active_drones ?? '—'}
          subtitle="Currently tracked"
          icon={Activity}
          color="blue"
        />
        <StatCard
          index={2}
          title="Blockchain Blocks"
          value={statsData?.blockchain_blocks ?? '—'}
          subtitle="Total transactions"
          icon={Database}
          color="cyan"
        />
        <StatCard
          index={3}
          title="Chain Status"
          value={statsData?.blockchain_status === 'valid' ? 'VALID' : statsData?.blockchain_status ? 'RISK' : '—'}
          subtitle={statsData?.simulation_running ? 'Simulation active' : 'Simulation idle'}
          icon={Shield}
          color={statsData?.blockchain_status === 'valid' ? 'green' : 'red'}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-3 gap-4">
        {/* Activity chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="col-span-2 glass-panel p-5 border border-cyber-border"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-xs tracking-widest text-cyber-muted uppercase">Drone Activity Feed</h3>
              <p className="text-xs text-cyber-muted font-mono mt-0.5">Movement events & block creation</p>
            </div>
            <Zap className="w-4 h-4 text-cyber-purple-glow" />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="grad2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'JetBrains Mono' }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="movements" stroke="#a855f7" fill="url(#grad1)" strokeWidth={2} name="Movements" />
              <Area type="monotone" dataKey="blocks" stroke="#0ea5e9" fill="url(#grad2)" strokeWidth={2} name="Blocks" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Speed distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-panel p-5 border border-cyber-border"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-xs tracking-widest text-cyber-muted uppercase">Speed Dist.</h3>
            <Cpu className="w-4 h-4 text-cyber-cyan" />
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={3} dataKey="value">
                {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1">
            {drones.slice(0, 3).map((d, i) => (
              <div key={d.drone_id} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: CHART_COLORS[i] }} />
                  <span className="text-cyber-muted font-mono truncate max-w-20">{d.drone_id}</span>
                </div>
                <span className="font-mono" style={{ color: CHART_COLORS[i] }}>{d.speed || 60} km/h</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Speed bars + recent blocks */}
      <div className="grid grid-cols-2 gap-4">
        {/* Speed bars */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-panel p-5 border border-cyber-border"
        >
          <h3 className="font-display text-xs tracking-widest text-cyber-muted uppercase mb-4">Drone Speeds</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={speedData.slice(0, 6)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2744" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'JetBrains Mono' }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'JetBrains Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="speed" fill="#7c3aed" radius={[4, 4, 0, 0]} name="Speed (km/h)" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent blockchain transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="glass-panel p-5 border border-cyber-border flex flex-col"
        >
          <h3 className="font-display text-xs tracking-widest text-cyber-muted uppercase mb-4">Recent Transactions</h3>
          <div className="flex-1 space-y-2 overflow-hidden">
            <AnimatePresence>
              {recentBlocks.length === 0 ? (
                <p className="text-cyber-muted text-sm font-mono text-center py-8">No blocks yet</p>
              ) : (
                recentBlocks.map((block, i) => (
                  <motion.div
                    key={block.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-2.5 rounded-lg bg-cyber-bg/60 border border-cyber-border/50 hover:border-cyber-purple/30 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-lg bg-cyber-purple/20 border border-cyber-purple/30 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-mono text-cyber-purple-glow">#{block.id}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono text-cyber-text truncate">{block.tx_id?.slice(0, 16)}...</p>
                      <p className="text-xs text-cyber-muted">{block.data?.drone_id || 'Unknown'} • {block.timestamp}</p>
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
