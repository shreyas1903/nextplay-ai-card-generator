export type EventType = 'offside' | 'goal' | 'foul' | 'corner' | 'var'

export interface LiveGameState {
  minute: number
  homeTeam: string
  awayTeam: string
  homeScore: number
  awayScore: number
  event: EventType
  detail: string
}

export interface CardData {
  explanation: string
  insight: string
  question: string
  options: [string, string, string]
  correctIndex: 0 | 1 | 2
  pointValue: 10 | 15
  explanation_post: string
}

export type Phase = 'idle' | 'loading' | 'card' | 'answered' | 'revealed'

export interface AnsweredCard {
  id: string
  gameState: LiveGameState
  card: CardData
  selectedIndex: 0 | 1 | 2 | null
  isCorrect: boolean
  pointsAwarded: number
  answeredAtMs: number
}

export interface PlayerScore {
  id: string
  name: string
  score: number
}

