import type { LiveGameState } from './types'

export function buildClaudePrompt(gs: LiveGameState): string {
  return `You are a soccer rules expert and coach writing real-time learning cards for Next Play, a sports education game.
A live match event just occurred. Generate a structured learning card in valid JSON — no markdown, no prose outside the JSON object.

MATCH STATE:
- Minute: ${gs.minute}'
- Score: ${gs.homeTeam} ${gs.homeScore} – ${gs.awayScore} ${gs.awayTeam}
- Event: ${gs.event}
- Detail: ${gs.detail}

RULES YOU MUST FOLLOW:
1. explanation: 2 sentences max. Plain English. No jargon without defining it.
2. insight: 1 sentence of tactical or strategic context.
3. question: one prediction question grounded in the current match state.
4. options: exactly 3 options labelled "A)", "B)", "C)".
5. correctIndex: integer 0, 1, or 2.
6. pointValue: 10 for straightforward, 15 for nuanced tactical questions.
7. explanation_post: 2 sentences revealed after the player answers — explain WHY the correct answer is right in this specific match context.
8. Never invent players, refereeing decisions, or facts not in MATCH STATE.

Respond with ONLY this JSON shape, nothing else:
{
  "explanation": "...",
  "insight": "...",
  "question": "...",
  "options": ["A) ...", "B) ...", "C) ..."],
  "correctIndex": 0,
  "pointValue": 10,
  "explanation_post": "..."
}`
}

