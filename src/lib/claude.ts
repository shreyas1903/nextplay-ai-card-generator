import { buildClaudePrompt } from './cardPrompt'
import { buildFallbackCard } from './fallbackCard'
import { parseCardResponse } from './parseCardResponse'
import type { CardData, LiveGameState } from './types'

type ClaudeTextBlock = { type: 'text'; text: string }
type ClaudeResponse = { content?: ClaudeTextBlock[] }

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

export async function generateCard(gs: LiveGameState): Promise<{
  card: CardData
  source: 'claude' | 'fallback'
  raw?: string
}> {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY as string | undefined
  if (!apiKey) {
    return { card: buildFallbackCard(gs), source: 'fallback' }
  }

  const prompt = buildClaudePrompt(gs)

  const resp = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-latest',
      max_tokens: 400,
      temperature: 0.4,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!resp.ok) {
    return { card: buildFallbackCard(gs), source: 'fallback' }
  }

  const json = (await resp.json()) as ClaudeResponse
  const raw = json.content?.map((b) => b.text).join('\n') ?? ''
  const parsed = parseCardResponse(raw)
  if (!parsed) {
    return { card: buildFallbackCard(gs), source: 'fallback', raw }
  }

  return { card: parsed, source: 'claude', raw }
}

