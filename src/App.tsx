import { useEffect, useMemo, useReducer, useRef } from 'react'
import { CountdownRing } from './components/CountdownRing'
import { GameStatePanel } from './components/GameStatePanel'
import { Leaderboard } from './components/Leaderboard'
import { PlayCard } from './components/PlayCard'
import { generateCard } from './lib/claude'
import { MOCK_EVENTS } from './lib/mockEvents'
import type { AnsweredCard, CardData, LiveGameState, Phase, PlayerScore } from './lib/types'

type AppState = {
  gameState: LiveGameState
  cardId: string
  card: CardData | null
  aiSource: 'claude' | 'fallback' | null
  phase: Phase
  selectedIndex: 0 | 1 | 2 | null
  pointsDelta: number | null
  score: number
  history: AnsweredCard[]
  players: PlayerScore[]
  isLive: boolean
  nextEventInSec: number
}

type Action =
  | { type: 'TICK_NEXT_EVENT'; nextInSec: number }
  | { type: 'TOGGLE_LIVE'; isLive: boolean }
  | { type: 'NEW_EVENT'; gameState: LiveGameState; cardId: string }
  | { type: 'CARD_LOADING' }
  | { type: 'CARD_READY'; card: CardData; aiSource: 'claude' | 'fallback' }
  | { type: 'SELECT_OPTION'; index: 0 | 1 | 2 }
  | { type: 'SUBMIT' }
  | { type: 'TIMEOUT' }
  | { type: 'REVEAL'; answered: AnsweredCard; newScore: number; players: PlayerScore[] }
  | { type: 'RESET_SCORE' }

const YOU_ID = 'you'

function updatePlayers(players: PlayerScore[], youScore: number): PlayerScore[] {
  return players.map((p) => (p.id === YOU_ID ? { ...p, score: youScore } : p))
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'TICK_NEXT_EVENT':
      return { ...state, nextEventInSec: action.nextInSec }
    case 'TOGGLE_LIVE':
      return { ...state, isLive: action.isLive }
    case 'NEW_EVENT':
      return {
        ...state,
        gameState: action.gameState,
        cardId: action.cardId,
        card: null,
        aiSource: null,
        phase: 'loading',
        selectedIndex: null,
        pointsDelta: null,
      }
    case 'CARD_LOADING':
      return { ...state, phase: 'loading', card: null, aiSource: null, selectedIndex: null, pointsDelta: null }
    case 'CARD_READY':
      return { ...state, card: action.card, aiSource: action.aiSource, phase: 'card' }
    case 'SELECT_OPTION':
      return { ...state, selectedIndex: action.index }
    case 'SUBMIT':
      if (state.phase !== 'card') return state
      return { ...state, phase: 'answered' }
    case 'TIMEOUT':
      if (state.phase !== 'card') return state
      return { ...state, selectedIndex: null, phase: 'answered' }
    case 'REVEAL':
      return {
        ...state,
        phase: 'revealed',
        pointsDelta: action.answered.pointsAwarded,
        score: action.newScore,
        history: [action.answered, ...state.history].slice(0, 10),
        players: action.players,
      }
    case 'RESET_SCORE': {
      const players = updatePlayers(state.players, 0)
      return { ...state, score: 0, players, history: [], pointsDelta: null, selectedIndex: null, phase: 'idle' }
    }
    default:
      return state
  }
}

function initialState(): AppState {
  const first = MOCK_EVENTS[0]
  return {
    gameState: first,
    cardId: 'init',
    card: null,
    aiSource: null,
    phase: 'idle',
    selectedIndex: null,
    pointsDelta: null,
    score: 0,
    history: [],
    players: [
      { id: YOU_ID, name: 'You', score: 0 },
      { id: 'alex', name: 'Alex', score: 10 },
      { id: 'sam', name: 'Sam', score: 25 },
    ],
    isLive: true,
    nextEventInSec: 12,
  }
}

function makeCardId(gs: LiveGameState, seq: number) {
  return `${seq}-${gs.minute}-${gs.event}-${gs.homeScore}-${gs.awayScore}`
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const seqRef = useRef(0)
  const eventIdxRef = useRef(0)

  const canAnswer = state.phase === 'card'

  // Cycle simulated events every 12 seconds.
  useEffect(() => {
    if (!state.isLive) return
    dispatch({ type: 'TICK_NEXT_EVENT', nextInSec: 12 })

    let nextIn = 12
    const interval = window.setInterval(() => {
      nextIn = Math.max(0, nextIn - 1)
      dispatch({ type: 'TICK_NEXT_EVENT', nextInSec: nextIn })
    }, 1000)

    const timeout = window.setTimeout(() => {
      eventIdxRef.current = (eventIdxRef.current + 1) % MOCK_EVENTS.length
      seqRef.current += 1
      const gs = MOCK_EVENTS[eventIdxRef.current]
      dispatch({ type: 'NEW_EVENT', gameState: gs, cardId: makeCardId(gs, seqRef.current) })
    }, 12_000)

    return () => {
      window.clearInterval(interval)
      window.clearTimeout(timeout)
    }
  }, [state.isLive, state.cardId])

  // Generate a card whenever the gameState changes.
  useEffect(() => {
    let cancelled = false
    const run = async () => {
      dispatch({ type: 'CARD_LOADING' })
      const res = await generateCard(state.gameState)
      if (cancelled) return
      dispatch({ type: 'CARD_READY', card: res.card, aiSource: res.source })
    }
    void run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.cardId])

  // Reveal scoring once the user locks in (or times out).
  useEffect(() => {
    if (state.phase !== 'answered') return
    if (!state.card) return

    const selected = state.selectedIndex
    const isCorrect = selected !== null && selected === state.card.correctIndex
    const pointsAwarded = isCorrect ? state.card.pointValue : 0
    const newScore = state.score + pointsAwarded

    const answered: AnsweredCard = {
      id: state.cardId,
      gameState: state.gameState,
      card: state.card,
      selectedIndex: selected,
      isCorrect,
      pointsAwarded,
      answeredAtMs: Date.now(),
    }

    const players = updatePlayers(state.players, newScore)
    dispatch({ type: 'REVEAL', answered, newScore, players })
  }, [state])

  const header = useMemo(() => {
    return {
      title: 'Next Play — AI Play Card Generator',
      subtitle: 'Real-time learning cards triggered by live match events.',
    }
  }, [])

  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Prototype</div>
            <h1 className="mt-2 text-2xl font-semibold text-slate-100">{header.title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">{header.subtitle}</p>
            <p className="mt-3 text-xs text-slate-400">
              Tip: set <code className="rounded bg-slate-900 px-1 py-0.5">VITE_ANTHROPIC_API_KEY</code> in a{' '}
              <code className="rounded bg-slate-900 px-1 py-0.5">.env.local</code> to enable Claude calls. Without it,
              the demo uses a safe fallback generator.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_LIVE', isLive: !state.isLive })}
              className={[
                'rounded-xl border px-3 py-2 text-sm font-semibold transition',
                state.isLive
                  ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-100 hover:bg-cyan-500/15'
                  : 'border-slate-800 bg-slate-900/40 text-slate-200 hover:border-slate-700',
              ].join(' ')}
            >
              {state.isLive ? 'Pause feed' : 'Resume feed'}
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: 'RESET_SCORE' })}
              className="rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm font-semibold text-slate-200 hover:border-slate-700"
            >
              Reset session
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <GameStatePanel gameState={state.gameState} isLive={state.isLive} nextInSec={state.nextEventInSec} />

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
              <div>
                <div className="text-xs text-slate-400">Your score</div>
                <div className="text-2xl font-semibold tabular-nums text-slate-100">{state.score}</div>
              </div>
              <CountdownRing
                durationSec={30}
                running={canAnswer}
                resetKey={state.cardId}
                onExpire={() => dispatch({ type: 'TIMEOUT' })}
              />
            </div>

            {state.phase === 'loading' || !state.card ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-800" />
                <div className="mt-4 space-y-2">
                  <div className="h-10 animate-pulse rounded-xl bg-slate-800" />
                  <div className="h-10 animate-pulse rounded-xl bg-slate-800" />
                  <div className="h-10 animate-pulse rounded-xl bg-slate-800" />
                </div>
                <div className="mt-4 h-20 animate-pulse rounded-xl bg-slate-800" />
              </div>
            ) : (
              <PlayCard
                card={state.card}
                phase={state.phase}
                selectedIndex={state.selectedIndex}
                pointsDelta={state.pointsDelta}
                aiSource={state.aiSource}
                onSelect={(idx) => dispatch({ type: 'SELECT_OPTION', index: idx })}
                onSubmit={() => dispatch({ type: 'SUBMIT' })}
              />
            )}
          </div>

          <div className="space-y-4">
            <Leaderboard players={state.players} />

            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
              <h2 className="text-sm font-semibold text-slate-100">Recent cards</h2>
              <div className="mt-3 space-y-2">
                {state.history.length === 0 ? (
                  <div className="text-sm text-slate-400">Answer a card to start your history.</div>
                ) : (
                  state.history.map((h) => (
                    <div
                      key={h.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-slate-200">
                          <span className="font-semibold">{h.gameState.minute}'</span>{' '}
                          <span className="text-slate-400">•</span>{' '}
                          <span className="font-semibold uppercase text-slate-300">{h.gameState.event}</span>
                        </div>
                        <div
                          className={[
                            'text-xs font-semibold',
                            h.isCorrect ? 'text-emerald-300' : 'text-rose-300',
                          ].join(' ')}
                        >
                          {h.isCorrect ? `+${h.pointsAwarded}` : '+0'}
                        </div>
                      </div>
                      <div className="mt-1 text-slate-400">{h.card.question}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <footer className="mt-10 text-xs text-slate-500">
          Built with React + TypeScript + Vite + Tailwind. Claude calls are optional and controlled by your local env
          key.
        </footer>
      </div>
    </div>
  )
}
