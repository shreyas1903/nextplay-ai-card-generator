import type { CardData } from './types'

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

function isOptionLabelled(s: unknown): s is string {
  return (
    typeof s === 'string' &&
    (s.trim().startsWith('A)') || s.trim().startsWith('B)') || s.trim().startsWith('C)')))
}

export function parseCardResponse(raw: string): CardData | null {
  try {
    const cleaned = raw.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(cleaned) as unknown
    if (!isRecord(parsed)) return null

    const required = [
      'explanation',
      'insight',
      'question',
      'options',
      'correctIndex',
      'pointValue',
      'explanation_post',
    ] as const
    if (!required.every((k) => k in parsed)) return null

    if (typeof parsed.explanation !== 'string') return null
    if (typeof parsed.insight !== 'string') return null
    if (typeof parsed.question !== 'string') return null
    if (!Array.isArray(parsed.options) || parsed.options.length !== 3) return null
    if (!parsed.options.every(isOptionLabelled)) return null

    const correctIndex = parsed.correctIndex
    if (correctIndex !== 0 && correctIndex !== 1 && correctIndex !== 2) return null

    const pointValue = parsed.pointValue
    if (pointValue !== 10 && pointValue !== 15) return null

    if (typeof parsed.explanation_post !== 'string') return null

    return {
      explanation: parsed.explanation,
      insight: parsed.insight,
      question: parsed.question,
      options: [parsed.options[0], parsed.options[1], parsed.options[2]],
      correctIndex,
      pointValue,
      explanation_post: parsed.explanation_post,
    }
  } catch {
    return null
  }
}

