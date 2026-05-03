import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Link2, Shield, CheckCircle, AlertCircle, ChevronDown, ChevronRight, Clock } from 'lucide-react'
import { droneApi } from '../utils/api'
import { formatDistanceToNow } from 'date-fns'

function BlockCard({ block, index, isFirst }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="relative"
    >
      {/* Chain link connector */}
      {!isFirst && (
        <div className="flex justify-center mb-0 -mt-0.5">
          <div className="flex flex-col items-center">
            <div className="w-px h-4 bg-gradient-to-b from-cyber-purple/60 to-cyber-purple/20" />
            <div className="w-2 h-2 rounded-full bg-cyber-purple/40 border border-cyber-purple/60" />
            <div className="w-px h-4 bg-gradient-to-b from-cyber-purple/20 to-transparent" />
          </div>
        </div>
      )}

      <div
        className={`glass-panel border transition-all duration-300 overflow-hidden cursor-pointer
          ${expanded ? 'border-cyber-purple/60 shadow-neon-purple' : 'border-cyber-border hover:border-cyber-purple/40'}`}
        onClick={() => setExpanded(e => !e)}
      >
        {/* Block header */}
        <div className="flex items-center gap-4 p-4">
          {/* Block number badge */}
          <div className="w-12 h-12 rounded-xl bg-cyber-purple/20 border border-cyber-purple/40
                          flex items-center justify-center flex-shrink-0 shadow-neon-purple">
            <span className="font-display text-sm font-bold text-cyber-purple-glow">#{block.id}</span>
          </div>

          {/* Main info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-cyber-muted uppercase tracking-widest">Transaction ID</span>
              {block.id === 1 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyber-yellow/20 border border-cyber-yellow/40 text-cyber-yellow font-mono">
                  GENESIS
                </span>
              )}
            </div>
            <p className="font-mono text-xs text-cyber-blue-glow truncate">{block.tx_id}</p>
          </div>

          {/* Timestamp */}
          <div className="text-right flex-shrink-0">
            <div className="flex items-center gap-1 text-cyber-muted text-xs font-mono mb-0.5">
              <Clock className="w-3 h-3" />
              {block.timestamp}
            </div>
            <div className="text-xs text-cyber-muted font-mono">
              {block.data?.drone_id ? `Drone: ${block.data.drone_id}` : 'System'}
            </div>
          </div>

          {/* Expand icon */}
          <div className="text-cyber-muted ml-2">
            {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </div>
        </div>

        {/* Expanded details */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="border-t border-cyber-border/50 p-4 space-y-4 bg-cyber-bg/40">
                <div className="grid grid-cols-2 gap-4">
                  {/* Hash info */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-cyber-muted uppercase tracking-widest">Previous Hash</label>
                    <div className="bg-cyber-bg/60 rounded-lg p-2.5 border border-cyber-border/50">
                      <p className="font-mono text-xs text-cyber-cyan break-all leading-relaxed">
                        {block.prev_hash || '0'.repeat(64)}
                      </p>
                    </div>
                  </div>

                  {/* Decrypted data */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-cyber-muted uppercase tracking-widest">Decrypted Payload</label>
                    <div className="bg-cyber-bg/60 rounded-lg p-2.5 border border-emerald-500/20">
                      {block.data && typeof block.data === 'object' && !block.data.error ? (
                        <div className="space-y-1">
                          {Object.entries(block.data).map(([k, v]) => (
                            <div key={k} className="flex gap-2 text-xs font-mono">
                              <span className="text-cyber-purple-glow w-20 flex-shrink-0">{k}:</span>
                              <span className="text-cyber-text truncate">
                                {typeof v === 'number' && k === 'timestamp'
                                  ? new Date(v * 1000).toLocaleString()
                                  : String(v)}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs font-mono text-red-400">{block.data?.error || 'Failed to decrypt'}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

export default function BlockchainExplorer() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['blockchain'],
    queryFn: droneApi.getBlockchain,
    refetchInterval: 10000,
  })

  const { mutate: verify, isPending: isVerifying, data: verifyResult } = useMutation({
    mutationFn: droneApi.verifyBlockchain,
    onSuccess: (res) => {
      if (res.valid) {
        toast.success('Blockchain integrity verified! All blocks valid.')
      } else {
        toast.error(`Blockchain compromised at block #${res.compromised_at}!`)
      }
    },
    onError: () => toast.error('Verification failed'),
  })

  const blocks = data?.blocks || []
  const reversedBlocks = [...blocks].reverse()

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyber-blue/20 border border-cyber-blue/40 flex items-center justify-center shadow-neon-blue">
            <Link2 className="w-5 h-5 text-cyber-blue-glow" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold neon-text-blue tracking-widest">BLOCKCHAIN EXPLORER</h1>
            <p className="text-xs text-cyber-muted font-mono mt-0.5">{blocks.length} blocks • AES-256 encrypted storage</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {verifyResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-mono
                ${verifyResult.valid
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                  : 'border-red-500/50 bg-red-500/10 text-red-400'
                }`}
            >
              {verifyResult.valid
                ? <><CheckCircle className="w-4 h-4" /> VALID</>
                : <><AlertCircle className="w-4 h-4" /> COMPROMISED</>
              }
            </motion.div>
          )}

          <motion.button
            onClick={() => verify()}
            disabled={isVerifying}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-secondary flex items-center gap-2"
          >
            {isVerifying ? (
              <div className="w-4 h-4 border-2 border-cyber-blue border-t-transparent rounded-full animate-spin" />
            ) : (
              <Shield className="w-4 h-4" />
            )}
            {isVerifying ? 'VERIFYING...' : 'VERIFY CHAIN'}
          </motion.button>

          <motion.button
            onClick={() => refetch()}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-primary flex items-center gap-2"
          >
            <Link2 className="w-4 h-4" />
            REFRESH
          </motion.button>
        </div>
      </motion.div>

      {/* Stats bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-panel border border-cyber-border p-4 grid grid-cols-4 gap-4"
      >
        {[
          { label: 'Total Blocks', value: blocks.length, color: 'neon-text-blue' },
          { label: 'Encrypted Records', value: blocks.length, color: 'neon-text-purple' },
          { label: 'Chain Status', value: verifyResult?.valid === false ? 'COMPROMISED' : 'VALID', color: verifyResult?.valid === false ? 'text-red-400' : 'neon-text-green' },
          { label: 'Last Block', value: blocks[blocks.length - 1]?.timestamp?.split(' ')[1] || '—', color: 'neon-text-cyan' },
        ].map(({ label, value, color }) => (
          <div key={label} className="text-center">
            <p className="text-xs font-mono text-cyber-muted uppercase tracking-widest mb-1">{label}</p>
            <p className={`text-xl font-display font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </motion.div>

      {/* Chain */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-4">
            <div className="w-10 h-10 border-2 border-cyber-purple border-t-transparent rounded-full animate-spin" />
            <p className="text-cyber-muted font-mono text-sm">Loading blockchain...</p>
          </div>
        </div>
      ) : reversedBlocks.length === 0 ? (
        <div className="glass-panel border border-cyber-border p-16 text-center">
          <Link2 className="w-12 h-12 text-cyber-muted mx-auto mb-4 opacity-40" />
          <p className="text-cyber-muted font-mono">No blocks in blockchain</p>
          <p className="text-cyber-muted/60 font-mono text-sm mt-1">Register a drone to create the genesis block</p>
        </div>
      ) : (
        <div className="space-y-0 max-h-[60vh] overflow-y-auto pr-1">
          {reversedBlocks.map((block, i) => (
            <BlockCard key={block.id} block={block} index={i} isFirst={i === 0} />
          ))}
        </div>
      )}
    </div>
  )
}
