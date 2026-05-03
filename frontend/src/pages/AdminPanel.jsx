import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  Play, Square, Trash2, RefreshCw, Settings, Terminal,
  AlertTriangle, Activity, Database, Cpu
} from 'lucide-react'
import { droneApi } from '../utils/api'
import { useDroneStore } from '../store/droneStore'

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.85, opacity: 0 }}
        className="glass-panel border border-red-500/50 p-8 max-w-sm w-full mx-4 shadow-lg"
      >
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="w-8 h-8 text-red-400" />
          <div>
            <h3 className="font-display text-sm font-bold text-red-400 tracking-widest">WARNING</h3>
            <p className="text-cyber-muted font-mono text-xs mt-0.5">Irreversible Action</p>
          </div>
        </div>
        <p className="text-cyber-text font-body text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 btn-secondary py-2.5">CANCEL</button>
          <button onClick={onConfirm} className="flex-1 btn-danger py-2.5">CONFIRM</button>
        </div>
      </motion.div>
    </motion.div>
  )
}

function LogEntry({ log, index }) {
  const colors = {
    success: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5',
    error: 'text-red-400 border-red-500/30 bg-red-500/5',
    warning: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/5',
    info: 'text-cyber-blue-glow border-cyber-blue/30 bg-cyber-blue/5',
    system: 'text-cyber-purple-glow border-cyber-purple/30 bg-cyber-purple/5',
  }
  const c = colors[log.level] || colors.info

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.02 }}
      className={`flex items-start gap-3 p-2.5 rounded-lg border ${c} font-mono text-xs`}
    >
      <span className="text-cyber-muted flex-shrink-0">{log.timestamp?.split(' ')[1]}</span>
      <span className="flex-shrink-0 uppercase w-14">[{log.level}]</span>
      <span className="text-cyber-text leading-relaxed">{log.message}</span>
    </motion.div>
  )
}

export default function AdminPanel() {
  const [confirmAction, setConfirmAction] = useState(null)
  const qc = useQueryClient()
  const { simulationRunning, setSimulationRunning } = useDroneStore()

  const { data: logsData, refetch: refetchLogs } = useQuery({
    queryKey: ['logs'],
    queryFn: droneApi.getLogs,
    refetchInterval: 3000,
  })

  const { data: simStatus } = useQuery({
    queryKey: ['simulation-status'],
    queryFn: droneApi.getSimulationStatus,
    refetchInterval: 3000,
    onSuccess: (d) => setSimulationRunning(d.running),
  })

  const isRunning = simStatus?.running || simulationRunning

  const startSim = useMutation({
    mutationFn: droneApi.startSimulation,
    onSuccess: () => {
      toast.success('Drone simulation started')
      setSimulationRunning(true)
      qc.invalidateQueries({ queryKey: ['simulation-status'] })
    },
    onError: (e) => toast.error(e.message),
  })

  const stopSim = useMutation({
    mutationFn: droneApi.stopSimulation,
    onSuccess: () => {
      toast.success('Simulation stopped')
      setSimulationRunning(false)
      qc.invalidateQueries({ queryKey: ['simulation-status'] })
    },
    onError: (e) => toast.error(e.message),
  })

  const clearDb = useMutation({
    mutationFn: droneApi.clearDb,
    onSuccess: () => {
      toast.success('Database cleared successfully')
      qc.invalidateQueries()
      setConfirmAction(null)
    },
    onError: (e) => toast.error(e.message),
  })

  const logs = logsData?.logs || []

  const CONTROL_CARDS = [
    {
      title: 'Drone Simulation',
      description: 'Simulate real-time drone movement updates via GPS coordinates',
      icon: Activity,
      color: 'blue',
      status: isRunning ? 'RUNNING' : 'STOPPED',
      statusColor: isRunning ? 'text-emerald-400' : 'text-cyber-muted',
      actions: [
        {
          label: 'START',
          icon: Play,
          className: 'btn-success',
          onClick: () => startSim.mutate(),
          disabled: isRunning || startSim.isPending,
          loading: startSim.isPending,
        },
        {
          label: 'STOP',
          icon: Square,
          className: 'btn-danger',
          onClick: () => stopSim.mutate(),
          disabled: !isRunning || stopSim.isPending,
          loading: stopSim.isPending,
        },
      ],
    },
    {
      title: 'Database Management',
      description: 'Clear all blockchain records and drone data from the SQLite database',
      icon: Database,
      color: 'red',
      status: 'ACTIVE',
      statusColor: 'text-emerald-400',
      actions: [
        {
          label: 'CLEAR ALL DATA',
          icon: Trash2,
          className: 'btn-danger',
          onClick: () => setConfirmAction('clear'),
          disabled: clearDb.isPending,
          loading: clearDb.isPending,
        },
      ],
    },
  ]

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {confirmAction === 'clear' && (
          <ConfirmModal
            message="This will permanently delete ALL blockchain records and drone data. This action cannot be undone."
            onConfirm={() => clearDb.mutate()}
            onCancel={() => setConfirmAction(null)}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="w-10 h-10 rounded-xl bg-cyber-yellow/10 border border-cyber-yellow/40 flex items-center justify-center">
          <Settings className="w-5 h-5 text-cyber-yellow" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-cyber-yellow tracking-widest">ADMIN CONTROL PANEL</h1>
          <p className="text-xs text-cyber-muted font-mono mt-0.5">System management & operations</p>
        </div>
      </motion.div>

      {/* Control cards */}
      <div className="grid grid-cols-2 gap-4">
        {CONTROL_CARDS.map(({ title, description, icon: Icon, color, status, statusColor, actions }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel border border-cyber-border p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border
                  ${color === 'blue' ? 'bg-cyber-blue/20 border-cyber-blue/40 text-cyber-blue-glow' : 'bg-red-500/20 border-red-500/40 text-red-400'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-cyber-text tracking-widest">{title}</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${isRunning && title.includes('Simulation') ? 'bg-emerald-400 animate-pulse' : 'bg-cyber-muted'}`} />
                    <span className={`text-xs font-mono ${statusColor}`}>{status}</span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-sm text-cyber-muted font-body mb-5 leading-relaxed">{description}</p>

            <div className="flex gap-2">
              {actions.map(({ label, icon: ActionIcon, className, onClick, disabled, loading }) => (
                <button
                  key={label}
                  onClick={onClick}
                  disabled={disabled}
                  className={`${className} flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {loading ? (
                    <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <ActionIcon className="w-3.5 h-3.5" />
                  )}
                  {label}
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* System info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-panel border border-cyber-border p-5 grid grid-cols-4 gap-4"
      >
        {[
          { label: 'Backend', value: 'FastAPI', icon: Cpu, color: 'text-cyber-purple-glow' },
          { label: 'Database', value: 'SQLite', icon: Database, color: 'text-cyber-blue-glow' },
          { label: 'Encryption', value: 'AES-256', icon: Settings, color: 'text-cyber-cyan' },
          { label: 'Blockchain', value: 'Custom', icon: Activity, color: 'neon-text-green' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="text-center">
            <Icon className={`w-5 h-5 mx-auto mb-2 ${color}`} />
            <p className="text-xs font-mono text-cyber-muted uppercase tracking-widest mb-0.5">{label}</p>
            <p className={`text-sm font-display font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </motion.div>

      {/* Logs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-panel border border-cyber-border p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyber-purple-glow" />
            <h3 className="font-display text-xs tracking-widest text-cyber-muted uppercase">System Logs</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-cyber-purple/20 border border-cyber-purple/30 text-cyber-purple-glow font-mono">
              {logs.length}
            </span>
          </div>
          <button
            onClick={() => refetchLogs()}
            className="flex items-center gap-1.5 text-xs text-cyber-muted hover:text-cyber-text font-mono transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            Refresh
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto space-y-1.5 font-mono">
          {logs.length === 0 ? (
            <p className="text-center text-cyber-muted text-sm py-8">No logs yet</p>
          ) : (
            logs.map((log, i) => <LogEntry key={i} log={log} index={i} />)
          )}
        </div>
      </motion.div>
    </div>
  )
}
