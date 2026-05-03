import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useDroneStore } from '../store/droneStore'
import { Radio, Crosshair, Navigation, Wifi } from 'lucide-react'

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function createDroneIcon(isSelected) {
  const color = isSelected ? '#a855f7' : '#0ea5e9'
  const glow = isSelected ? 'rgba(168,85,247,0.6)' : 'rgba(14,165,233,0.6)'
  return L.divIcon({
    html: `
      <div style="position:relative;width:32px;height:32px;">
        <div style="
          position:absolute;inset:0;border-radius:50%;
          background:${color};opacity:0.2;
          animation:droneRing 2s ease-out infinite;
        "></div>
        <div style="
          position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
          width:18px;height:18px;border-radius:50%;
          background:${color};
          box-shadow:0 0 12px ${glow},0 0 24px ${glow};
          display:flex;align-items:center;justify-content:center;
        ">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
        </div>
      </div>
    `,
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  })
}

function DroneMarkers({ drones, selectedDrone, onSelect }) {
  const map = useMap()
  const markersRef = useRef({})
  const trailsRef = useRef({})

  useEffect(() => {
    const existingIds = new Set(Object.keys(markersRef.current))
    const currentIds = new Set(drones.map(d => d.drone_id))

    // Remove old markers
    existingIds.forEach(id => {
      if (!currentIds.has(id)) {
        markersRef.current[id]?.remove()
        delete markersRef.current[id]
        trailsRef.current[id]?.remove()
        delete trailsRef.current[id]
      }
    })

    drones.forEach(drone => {
      if (!drone.latitude || !drone.longitude) return
      const latlng = [drone.latitude, drone.longitude]
      const isSelected = selectedDrone?.drone_id === drone.drone_id

      if (markersRef.current[drone.drone_id]) {
        // Update position smoothly
        markersRef.current[drone.drone_id].setLatLng(latlng)
        markersRef.current[drone.drone_id].setIcon(createDroneIcon(isSelected))

        // Update trail
        const trail = trailsRef.current[drone.drone_id]
        if (trail) {
          const latlngs = trail.getLatLngs()
          latlngs.push(latlng)
          if (latlngs.length > 15) latlngs.shift()
          trail.setLatLngs(latlngs)
        }
      } else {
        // Create marker
        const marker = L.marker(latlng, { icon: createDroneIcon(isSelected) })
        marker.bindPopup(`
          <div style="font-family:'Rajdhani',sans-serif;min-width:180px;">
            <div style="font-family:'Orbitron',sans-serif;font-size:12px;color:#a855f7;margin-bottom:8px;letter-spacing:2px;">
              ${drone.drone_id}
            </div>
            <div style="font-size:13px;color:#e2e8f0;line-height:1.8;">
              <b>Owner:</b> ${drone.owner || 'N/A'}<br/>
              <b>Model:</b> ${drone.model || 'N/A'}<br/>
              <b>Speed:</b> ${drone.speed || 60} km/h<br/>
              <b>Lat:</b> ${parseFloat(drone.latitude).toFixed(5)}<br/>
              <b>Lng:</b> ${parseFloat(drone.longitude).toFixed(5)}<br/>
              <b>Updated:</b> ${drone.timestamp || 'N/A'}
            </div>
          </div>
        `)
        marker.on('click', () => onSelect(drone))
        marker.addTo(map)
        markersRef.current[drone.drone_id] = marker

        // Create trail polyline
        const trail = L.polyline([latlng], {
          color: isSelected ? '#a855f7' : '#0ea5e9',
          weight: 1.5,
          opacity: 0.5,
          dashArray: '4 4',
        }).addTo(map)
        trailsRef.current[drone.drone_id] = trail
      }
    })
  }, [drones, map, selectedDrone, onSelect])

  return null
}

export default function DroneTracking() {
  const { drones, wsConnected } = useDroneStore()
  const [selectedDrone, setSelectedDrone] = useState(null)
  const CENTER = [11.03, 77.01]

  const activeDrones = drones.filter(d => d.latitude && d.longitude)

  return (
    <div className="flex gap-4 h-[calc(100vh-8rem)]">
      {/* Sidebar panel */}
      <div className="w-72 flex flex-col gap-3 overflow-hidden">
        {/* Status */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel p-4 border border-cyber-border"
        >
          <div className="flex items-center gap-2 mb-3">
            <Wifi className={`w-4 h-4 ${wsConnected ? 'text-emerald-400' : 'text-red-400'}`} />
            <span className="font-display text-xs tracking-widest text-cyber-muted uppercase">Live Status</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-cyber-bg/60 rounded-lg p-2.5 text-center border border-cyber-border/50">
              <div className="text-xl font-display font-bold neon-text-blue">{activeDrones.length}</div>
              <div className="text-xs text-cyber-muted font-mono">ACTIVE</div>
            </div>
            <div className="bg-cyber-bg/60 rounded-lg p-2.5 text-center border border-cyber-border/50">
              <div className="text-xl font-display font-bold neon-text-purple">{drones.length}</div>
              <div className="text-xs text-cyber-muted font-mono">TOTAL</div>
            </div>
          </div>
        </motion.div>

        {/* Drone list */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-4 border border-cyber-border flex-1 overflow-hidden flex flex-col"
        >
          <h3 className="font-display text-xs tracking-widest text-cyber-muted uppercase mb-3 flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-cyber-purple-glow" />
            Drone Registry
          </h3>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            <AnimatePresence>
              {drones.length === 0 ? (
                <p className="text-center text-cyber-muted text-sm font-mono py-8">No drones registered</p>
              ) : (
                drones.map((drone, i) => (
                  <motion.button
                    key={drone.drone_id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedDrone(drone)}
                    className={`w-full text-left p-3 rounded-lg border transition-all duration-200
                      ${selectedDrone?.drone_id === drone.drone_id
                        ? 'border-cyber-purple/60 bg-cyber-purple/10 shadow-neon-purple'
                        : 'border-cyber-border/50 bg-cyber-bg/40 hover:border-cyber-border hover:bg-cyber-bg/60'
                      }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2 h-2 rounded-full ${drone.latitude ? 'bg-emerald-400 animate-pulse' : 'bg-cyber-muted'}`} />
                      <span className="text-sm font-mono font-semibold text-cyber-text truncate">{drone.drone_id}</span>
                    </div>
                    <div className="text-xs text-cyber-muted space-y-0.5">
                      <div>{drone.model || 'Unknown model'}</div>
                      {drone.latitude && (
                        <div className="font-mono text-cyber-blue-glow/80">
                          {parseFloat(drone.latitude).toFixed(4)}, {parseFloat(drone.longitude).toFixed(4)}
                        </div>
                      )}
                    </div>
                  </motion.button>
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Selected drone details */}
        <AnimatePresence>
          {selectedDrone && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="glass-panel p-4 border border-cyber-purple/40 shadow-neon-purple"
            >
              <div className="flex items-center gap-2 mb-3">
                <Crosshair className="w-4 h-4 text-cyber-purple-glow" />
                <span className="font-display text-xs tracking-widest text-cyber-purple-glow uppercase">Selected</span>
              </div>
              <div className="space-y-1.5 text-xs font-mono">
                {[
                  ['ID', selectedDrone.drone_id],
                  ['Owner', selectedDrone.owner],
                  ['Model', selectedDrone.model],
                  ['Speed', `${selectedDrone.speed || 60} km/h`],
                  ['Latitude', parseFloat(selectedDrone.latitude || 0).toFixed(5)],
                  ['Longitude', parseFloat(selectedDrone.longitude || 0).toFixed(5)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-cyber-muted">{k}</span>
                    <span className="text-cyber-text font-semibold truncate max-w-28 text-right">{v || '—'}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Map */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="flex-1 glass-panel border border-cyber-border overflow-hidden relative"
      >
        {/* Map overlay label */}
        <div className="absolute top-4 left-4 z-[1000] flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyber-panel/90 border border-cyber-border backdrop-blur-sm">
          <Navigation className="w-3.5 h-3.5 text-cyber-cyan" />
          <span className="text-xs font-mono text-cyber-muted">COIMBATORE AIRSPACE</span>
        </div>

        <MapContainer
          center={CENTER}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
          />
          <DroneMarkers
            drones={activeDrones}
            selectedDrone={selectedDrone}
            onSelect={setSelectedDrone}
          />
        </MapContainer>

        {/* Corner HUD elements */}
        <div className="absolute bottom-4 right-4 z-[1000] space-y-2">
          <div className="px-3 py-1.5 rounded-lg bg-cyber-panel/90 border border-cyber-border backdrop-blur-sm text-xs font-mono text-cyber-muted">
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${wsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
              {wsConnected ? 'LIVE' : 'OFFLINE'} • {activeDrones.length} DRONES
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
