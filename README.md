# Next Play — AI Play Card Generator (Prototype)

A React + TypeScript + Vite + Tailwind prototype that:

- Simulates a live soccer match event feed (cycles every 12s)
- Generates a structured learning card per event using **Claude** (optional) with a strict JSON prompt
- Runs a 30s countdown to answer
- Awards points and updates a simple leaderboard

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite (typically `http://127.0.0.1:5173/`).

## Claude API (optional)

If you want real Claude-generated cards, create a `.env.local` file:

```bash
cp .env.example .env.local
```

Set:

```bash
VITE_ANTHROPIC_API_KEY=YOUR_KEY
```

If no API key is set, the app falls back to a safe local card generator so the demo always works.
