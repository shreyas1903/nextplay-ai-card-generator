import type { LiveGameState } from '../lib/types'

export function GameStatePanel(props: {
  gameState: LiveGameState
  isLive: boolean
  nextInSec: number
}) {
  const gs = props.gameState
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-full bg-cyan-500/15 px-2 py-0.5 text-xs font-semibold text-cyan-200">
            {props.isLive ? 'LIVE' : 'PAUSED'}
          </div>
          <div className="text-sm text-slate-300">
            <span className="font-semibold text-slate-100">{gs.minute}'</span>
            <span className="mx-2 text-slate-600">•</span>
            <span className="font-semibold text-slate-100">{gs.homeTeam}</span> {gs.homeScore} – {gs.awayScore}{' '}
            <span className="font-semibold text-slate-100">{gs.awayTeam}</span>
          </div>
        </div>
        <div className="text-xs text-slate-400">
          Next event in <span className="font-semibold tabular-nums text-slate-200">{props.nextInSec}s</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-slate-800 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-slate-300">
          {gs.event}
        </span>
        <span className="text-sm text-slate-200">{gs.detail}</span>
      </div>
    </div>
  )
}

