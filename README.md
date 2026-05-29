# Quippy

A browser-based multiplayer party game inspired by Quiplash. 2–16 players compete to write the funniest answers to prompts, then vote for their favorites.

## Features

- **Two game modes** — Classic (everyone answers the same prompt) and Quiplash (paired private prompts, head-to-head voting)
- **2–16 players** with real-time sync via Socket.IO
- **Host controls** — configurable rounds (3/5/7), answer/voting timers, and prompt packs
- **6 prompt packs** — General, Internet, School, Gaming, Movies, Tech
- **Reconnect support** — players who drop can rejoin and keep their score
- **Pause/resume** — host can pause mid-game
- **No account required** — just share a 4-letter room code

## Stack

- [Next.js 14](https://nextjs.org/) (App Router, JSX)
- [Socket.IO 4](https://socket.io/) for real-time multiplayer
- [Tailwind CSS 3](https://tailwindcss.com/) + custom animations
- Node.js 22+ with a custom Express server
- In-memory state — no database required

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production

```bash
npm run build
npm start
```

`PORT` and `HOST` env vars are respected (defaults: `3000`, `0.0.0.0`).

## Scoring

- **100 pts** per vote received
- **+200 pts** Quiplash bonus if your answer sweeps all votes
