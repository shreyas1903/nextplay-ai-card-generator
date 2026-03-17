import type { CardData, Phase } from '../lib/types'

function OptionButton(props: {
  label: string
  disabled: boolean
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className={[
        'w-full rounded-xl border px-3 py-2 text-left text-sm transition',
        props.selected
          ? 'border-cyan-400/60 bg-cyan-500/10 text-cyan-100'
          : 'border-slate-800 bg-slate-950/40 text-slate-100 hover:border-slate-700',
        props.disabled ? 'opacity-60 hover:border-slate-800' : '',
      ].join(' ')}
    >
      {props.label}
    </button>
  )
}

export function PlayCard(props: {
  card: CardData
  phase: Phase
  selectedIndex: 0 | 1 | 2 | null
  pointsDelta: number | null
  aiSource: 'claude' | 'fallback' | null
  onSelect: (idx: 0 | 1 | 2) => void
  onSubmit: () => void
}) {
  const disabled = props.phase !== 'card'
  const canSubmit = props.phase === 'card' && props.selectedIndex !== null
  const isRevealed = props.phase === 'revealed'

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            AI Play Card {props.aiSource ? `• ${props.aiSource}` : ''}
          </div>
          <div className="mt-2 text-lg font-semibold text-slate-100">{props.card.question}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-right">
          <div className="text-xs text-slate-400">Worth</div>
          <div className="text-sm font-semibold text-slate-100">{props.card.pointValue} pts</div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {props.card.options.map((opt, i) => (
          <OptionButton
            key={opt}
            label={opt}
            disabled={disabled}
            selected={props.selectedIndex === i}
            onClick={() => props.onSelect(i as 0 | 1 | 2)}
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-slate-300">
          <div className="font-semibold text-slate-100">What just happened?</div>
          <div className="mt-1">{props.card.explanation}</div>
          <div className="mt-2 rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-slate-200">
            <span className="font-semibold text-slate-100">Insight:</span> {props.card.insight}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={props.onSubmit}
            disabled={!canSubmit}
            className={[
              'rounded-xl px-4 py-2 text-sm font-semibold transition',
              canSubmit ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400' : 'bg-slate-800 text-slate-400',
            ].join(' ')}
          >
            Lock in answer
          </button>
        </div>
      </div>

      {isRevealed && (
        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              <div className="font-semibold text-slate-100">
                Correct answer: <span className="text-cyan-200">{props.card.options[props.card.correctIndex]}</span>
              </div>
              <div className="mt-2 text-slate-300">{props.card.explanation_post}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Points</div>
              <div className="text-lg font-semibold tabular-nums text-slate-100">
                {props.pointsDelta === null ? '—' : props.pointsDelta > 0 ? `+${props.pointsDelta}` : '+0'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

