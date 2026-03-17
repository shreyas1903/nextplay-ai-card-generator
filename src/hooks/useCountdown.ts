import { useEffect, useMemo, useRef, useState } from 'react'

export function useCountdown(opts: {
  durationMs: number
  running: boolean
  resetKey: string
  onExpire?: () => void
}) {
  const { durationMs, running, resetKey, onExpire } = opts
  const startRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)
  const expiredRef = useRef(false)
  const [nowMs, setNowMs] = useState(() => performance.now())

  useEffect(() => {
    startRef.current = performance.now()
    expiredRef.current = false
    setNowMs(performance.now())
  }, [resetKey])

  useEffect(() => {
    if (!running) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      return
    }

    const tick = () => {
      setNowMs(performance.now())
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [running])

  const { remainingMs, progress } = useMemo(() => {
    const start = startRef.current ?? nowMs
    const elapsed = Math.max(0, nowMs - start)
    const remaining = Math.max(0, durationMs - elapsed)
    const p = durationMs === 0 ? 0 : remaining / durationMs
    return { remainingMs: remaining, progress: p }
  }, [durationMs, nowMs])

  useEffect(() => {
    if (!running) return
    if (expiredRef.current) return
    if (remainingMs > 0) return
    expiredRef.current = true
    onExpire?.()
  }, [onExpire, remainingMs, running])

  return {
    remainingMs,
    remainingSec: Math.ceil(remainingMs / 1000),
    progress, // 1 -> 0
  }
}

