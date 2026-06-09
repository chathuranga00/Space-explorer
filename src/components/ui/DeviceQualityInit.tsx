import { useEffect } from 'react'
import { useQualityStore } from '../../store/qualityStore'

export default function DeviceQualityInit() {
  const refresh = useQualityStore((s) => s.refresh)

  useEffect(() => {
    refresh()
    window.addEventListener('resize', refresh)
    return () => window.removeEventListener('resize', refresh)
  }, [refresh])

  return null
}
