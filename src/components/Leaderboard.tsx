import type { PlayerScore } from '../lib/types'

function byScoreDesc(a: PlayerScore, b: PlayerScore) {
  return b.score - a.score
}

export function Leaderboard(props: { players: PlayerScore[] }) {
  const sorted = [...props.players].sort(byScoreDesc)
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-100">Leaderboard</h2>
        <div className="text-xs text-slate-400">{sorted.length} player(s)</div>
      </div>
      <div className="mt-3 space-y-2">
        {sorted.map((p, idx) => (
          <div
            key={p.id}
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2"
          >
            <div className="flex items-center gap-2">
              <div className="w-6 text-center text-xs font-semibold text-slate-400">#{idx + 1}</div>
              <div className="text-sm font-medium text-slate-100">{p.name}</div>
            </div>
            <div className="text-sm font-semibold tabular-nums text-cyan-200">{p.score}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

