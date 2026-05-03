import { motion } from 'framer-motion'

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'purple', trend, index = 0 }) {
  const colors = {
    purple: {
      border: 'border-cyber-purple/40 hover:border-cyber-purple/80 hover:shadow-neon-purple',
      icon: 'bg-cyber-purple/20 text-cyber-purple-glow border-cyber-purple/30',
      value: 'neon-text-purple',
      glow: 'bg-cyber-purple/5',
    },
    blue: {
      border: 'border-cyber-blue/40 hover:border-cyber-blue/80 hover:shadow-neon-blue',
      icon: 'bg-cyber-blue/20 text-cyber-blue-glow border-cyber-blue/30',
      value: 'neon-text-blue',
      glow: 'bg-cyber-blue/5',
    },
    cyan: {
      border: 'border-cyber-cyan/40 hover:border-cyber-cyan/80 hover:shadow-neon-cyan',
      icon: 'bg-cyber-cyan/20 text-cyber-cyan border-cyber-cyan/30',
      value: 'neon-text-cyan',
      glow: 'bg-cyber-cyan/5',
    },
    green: {
      border: 'border-emerald-500/40 hover:border-emerald-500/80 hover:shadow-neon-green',
      icon: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      value: 'neon-text-green',
      glow: 'bg-emerald-500/5',
    },
    red: {
      border: 'border-red-500/40 hover:border-red-500/80',
      icon: 'bg-red-500/20 text-red-400 border-red-500/30',
      value: 'text-red-400',
      glow: 'bg-red-500/5',
    },
  }
  const c = colors[color] || colors.purple

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      className={`stat-card border ${c.border} transition-all duration-300 cursor-default group`}
    >
      {/* Background glow */}
      <div className={`absolute inset-0 ${c.glow} rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-mono text-cyber-muted uppercase tracking-widest mb-1">{title}</p>
          <div className={`text-3xl font-display font-bold ${c.value}`}>{value ?? '—'}</div>
          {subtitle && <p className="text-xs text-cyber-muted mt-1 font-body">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${c.icon}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {trend !== undefined && (
        <div className="relative flex items-center gap-1.5 mt-1">
          <div className={`text-xs font-mono ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
          </div>
          <span className="text-xs text-cyber-muted">vs last session</span>
        </div>
      )}
    </motion.div>
  )
}
