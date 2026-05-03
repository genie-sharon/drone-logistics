import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { PlusCircle, CheckCircle, AlertCircle, Cpu, User, Radio, Zap, Lock } from 'lucide-react'
import { droneApi } from '../utils/api'

const INITIAL = { drone_id: '', owner: '', model: '', speed: '60' }

const FIELD_CONFIG = [
  { key: 'drone_id', label: 'Drone ID', placeholder: 'e.g. DRONE-ALPHA-001', icon: Radio, type: 'text' },
  { key: 'owner', label: 'Owner Name', placeholder: 'e.g. Operator Command', icon: User, type: 'text' },
  { key: 'model', label: 'Drone Model', placeholder: 'e.g. DJI Phantom X', icon: Cpu, type: 'text' },
  { key: 'speed', label: 'Max Speed (km/h)', placeholder: 'e.g. 60', icon: Zap, type: 'number' },
]

export default function Registration() {
  const [form, setForm] = useState(INITIAL)
  const [focused, setFocused] = useState(null)
  const qc = useQueryClient()

  const { mutate, isPending, isSuccess, reset } = useMutation({
    mutationFn: () => droneApi.registerDrone({ ...form, speed: parseFloat(form.speed) }),
    onSuccess: (data) => {
      toast.success(`Drone ${form.drone_id} registered! TX: ${data.tx_id?.slice(0, 12)}...`)
      qc.invalidateQueries({ queryKey: ['stats'] })
      qc.invalidateQueries({ queryKey: ['blockchain'] })
      setTimeout(() => {
        setForm(INITIAL)
        reset()
      }, 3000)
    },
    onError: (err) => {
      toast.error(err.message || 'Registration failed')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.drone_id || !form.owner || !form.model) {
      toast.error('Please fill all required fields')
      return
    }
    mutate()
  }

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyber-purple/20
                       border border-cyber-purple/40 shadow-neon-purple mb-4 relative"
          >
            <PlusCircle className="w-8 h-8 text-cyber-purple-glow" />
            <div className="absolute inset-0 rounded-2xl bg-cyber-purple/10 blur-md animate-pulse-glow" />
          </motion.div>
          <h1 className="font-display text-2xl font-bold neon-text-purple tracking-widest mb-2">
            REGISTER DRONE
          </h1>
          <p className="text-cyber-muted font-mono text-sm">
            Secure registration via blockchain transaction
          </p>
        </div>

        {/* Form card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel border border-cyber-border p-8 relative overflow-hidden"
        >
          {/* Background scan effect */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyber-purple to-transparent opacity-60" />

          <AnimatePresence mode="wait">
            {isSuccess ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center justify-center py-12 gap-4"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                  className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/40 
                             flex items-center justify-center shadow-neon-green"
                >
                  <CheckCircle className="w-10 h-10 text-emerald-400" />
                </motion.div>
                <div className="text-center">
                  <h3 className="font-display text-xl font-bold neon-text-green tracking-widest mb-1">
                    REGISTERED
                  </h3>
                  <p className="text-cyber-muted font-mono text-sm">Drone added to blockchain</p>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {FIELD_CONFIG.map(({ key, label, placeholder, icon: Icon, type }, i) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.08 }}
                  >
                    <label className="block text-xs font-mono text-cyber-muted uppercase tracking-widest mb-2">
                      {label} {key !== 'speed' && <span className="text-red-400">*</span>}
                    </label>
                    <div className="relative">
                      <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200
                        ${focused === key ? 'text-cyber-purple-glow' : 'text-cyber-muted'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <input
                        type={type}
                        value={form[key]}
                        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                        onFocus={() => setFocused(key)}
                        onBlur={() => setFocused(null)}
                        placeholder={placeholder}
                        className={`input-cyber pl-11 ${focused === key ? 'border-cyber-purple shadow-neon-purple' : ''}`}
                        required={key !== 'speed'}
                        min={key === 'speed' ? 1 : undefined}
                        max={key === 'speed' ? 500 : undefined}
                      />
                      {focused === key && (
                        <motion.div
                          layoutId="input-focus"
                          className="absolute inset-0 rounded-lg pointer-events-none border border-cyber-purple/50"
                          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        />
                      )}
                    </div>
                  </motion.div>
                ))}

                {/* Security notice */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="flex items-start gap-3 p-3 rounded-lg bg-cyber-blue/5 border border-cyber-blue/20"
                >
                  <Lock className="w-4 h-4 text-cyber-blue-glow mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-cyber-muted font-mono leading-relaxed">
                    Registration data is encrypted using AES-256 and stored immutably on the blockchain
                    with RSA key exchange for transmission security.
                  </p>
                </motion.div>

                {/* Submit */}
                <motion.button
                  type="submit"
                  disabled={isPending}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full btn-primary py-3.5 relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-cyber-purple/0 via-cyber-purple/20 to-cyber-purple/0
                                  translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  {isPending ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-4 h-4 border-2 border-cyber-purple border-t-transparent rounded-full animate-spin" />
                      <span>ENCRYPTING & BROADCASTING...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <PlusCircle className="w-4 h-4" />
                      <span>REGISTER TO BLOCKCHAIN</span>
                    </div>
                  )}
                </motion.button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Info cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Lock, label: 'AES-256 Encrypted', color: 'purple' },
            { icon: Radio, label: 'RSA Key Exchange', color: 'blue' },
            { icon: CheckCircle, label: 'Blockchain Verified', color: 'cyan' },
          ].map(({ icon: Icon, label, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.1 }}
              className={`glass-panel p-3 border text-center
                ${color === 'purple' ? 'border-cyber-purple/30' : color === 'blue' ? 'border-cyber-blue/30' : 'border-cyber-cyan/30'}`}
            >
              <Icon className={`w-5 h-5 mx-auto mb-1.5
                ${color === 'purple' ? 'text-cyber-purple-glow' : color === 'blue' ? 'text-cyber-blue-glow' : 'text-cyber-cyan'}`} />
              <p className="text-xs text-cyber-muted font-mono">{label}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
