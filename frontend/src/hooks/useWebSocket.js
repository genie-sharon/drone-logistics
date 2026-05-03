import { useEffect, useRef } from 'react'
import { useDroneStore } from '../store/droneStore'

export function useWebSocket() {
  const wsRef = useRef(null)
  const { setDrones, setWsConnected } = useDroneStore()

  useEffect(() => {
    let retryTimeout = null
    let isMounted = true

    function connect() {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
      const ws = new WebSocket(`${protocol}://${window.location.host}/ws/drones`)
      wsRef.current = ws

      ws.onopen = () => {
        if (isMounted) setWsConnected(true)
      }

      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data)
          if (isMounted) setDrones(data)
        } catch (_) {}
      }

      ws.onclose = () => {
        if (isMounted) {
          setWsConnected(false)
          retryTimeout = setTimeout(connect, 3000)
        }
      }

      ws.onerror = () => {
        ws.close()
      }
    }

    connect()

    return () => {
      isMounted = false
      clearTimeout(retryTimeout)
      wsRef.current?.close()
    }
  }, [setDrones, setWsConnected])

  return wsRef
}
