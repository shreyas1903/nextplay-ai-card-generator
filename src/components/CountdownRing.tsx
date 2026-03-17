import { useCountdown } from '../hooks/useCountdown'

export function CountdownRing(props: {
  durationSec: number
  running: boolean
  resetKey: string
  onExpire: () => void
}) {
  const radius = 18
  const stroke = 4
  const normalizedRadius = radius - stroke / 2
  const circumference = normalizedRadius * 2 * Math.PI

  const { remainingSec, progress } = useCountdown({
    durationMs: props.durationSec * 1000,
    running: props.running,
    resetKey: props.resetKey,
    onExpire: props.onExpire,
  })

  const dashOffset = circumference * (1 - progress)

  return (
    <div className="flex items-center gap-2">
      <svg height={radius * 2} width={radius * 2} className="shrink-0">
        <circle
          stroke="rgba(148, 163, 184, 0.25)"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke="rgb(34 211 238)"
          fill="transparent"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ strokeDashoffset: dashOffset, transition: 'stroke-dashoffset 50ms linear' }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className="text-sm text-slate-200">
        <span className="font-semibold tabular-nums">{remainingSec}s</span>{' '}
        <span className="text-slate-400">to answer</span>
      </div>
    </div>
  )
}

