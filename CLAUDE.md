# Quippy — CLAUDE.md

## What this is

Browser-based multiplayer party game inspired by Quiplash. 2–16 players, 3 rounds, everyone answers the same prompt then votes anonymously. Points per vote + Quiplash bonus (200pts) if one answer sweeps all votes.

## Stack

- **Runtime**: Node.js 22+
- **Framework**: Next.js 14 (App Router, JSX only — no TypeScript)
- **Styling**: Tailwind CSS 3 + custom CSS in `globals.css`
- **Realtime**: Socket.IO 4 (server + client)
- **Server**: Custom `server.js` — mounts Socket.IO alongside Next.js request handler
- **No database** — all state is in-memory on the server

## Running locally

```bash
npm install
npm run dev        # dev mode, http://localhost:3000
npm run build      # production build
npm start          # serve production build
```

`PORT` and `HOST` env vars are respected (defaults: 3000, 0.0.0.0).

## Project structure

```
server.js                  # Custom HTTP server: Next.js + Socket.IO
next.config.js
tailwind.config.js
postcss.config.js

src/
  app/
    layout.jsx             # Root layout, imports globals.css
    page.jsx               # Renders <GameClient />
    globals.css            # Tailwind directives + custom CSS (grain, scanlines, animations)

  components/
    GameClient.jsx         # Root client component — owns all socket state, routes phases
    BackgroundCanvas.jsx   # Animated canvas: blobs, doodles, confetti (RAF loop)
    Card.jsx               # Paper card with animated SVG wobble border + corner star
    Button.jsx             # Reusable button (primary/secondary/danger/success/ghost)
    Timer.jsx              # Countdown bar + number, turns red under 10s
    LeaveButton.jsx        # Two-step confirm leave button used in all in-game phases

  components/phases/
    LandingScreen.jsx      # Name input + create/join mode selector
    LobbyScreen.jsx        # Player grid, room code display, host start button
    AnsweringScreen.jsx    # Prompt + textarea, lock-in, waiting chips
    VotingScreen.jsx       # Lettered anonymous answer buttons, own answer blocked
    ResultsScreen.jsx      # Vote tallies, author reveal, Quiplash badge, score pop
    RoundSummaryScreen.jsx # Leaderboard between rounds
    GameOverScreen.jsx     # Final podium + play again / leave

  lib/
    gameHandlers.js        # ALL server-side game logic (see below)
    socket.js              # Singleton socket.io-client (client-side only)
```

## Server-side game logic (`src/lib/gameHandlers.js`)

### Room structure

```js
{
  hostId,          // socket.id of current host
  players,         // Map<socketId, { name, score, connected }>
  phase,           // "lobby" | "answering" | "voting" | "results" | "roundSummary" | "gameOver"
  round,           // current round number (1-based)
  totalRounds,     // 3 by default
  promptQueue,     // string[] — prompts left this round
  currentPromptText,
  answers,         // Map<socketId, answerText>
  anonMap,         // Map<anonId, realPlayerId> — keeps authorship secret during voting
  voteOptions,     // [{ id: anonId, realId, text }] — server only
  votes,           // Map<voterId, anonId>
  voteResults,     // computed at resolve time
  timeLeft,        // seconds remaining in current phase
  _timerId,        // setInterval handle
}
```

### Phase flow

```
lobby → answering → voting → results → answering (next prompt)
                                     ↘ roundSummary → answering (next round)
                                                     ↘ gameOver
```

- **Answering** (60s): everyone answers same prompt. Advances early when all connected players submit.
- **Voting** (30s): anonymous options shown. Player can't vote own answer (checked via `anonMap`). Advances early when all connected players vote.
- **Results** (8s): reveals who wrote what, awards points, shows Quiplash bonus.
- **Round summary** (8s): leaderboard. Moves to next round or game over.
- **Game over**: host can restart (resets scores, returns to lobby).

### Scoring

- 100 pts per vote received
- +200 pts Quiplash bonus if your answer got ALL votes

### Socket events

| Event | Direction | Payload |
|---|---|---|
| `room:create` | client→server | `{ name }` |
| `room:join` | client→server | `{ name, roomCode }` |
| `room:start` | client→server | `{ roomCode }` |
| `game:answer` | client→server | `{ roomCode, answer }` |
| `game:vote` | client→server | `{ roomCode, optionId }` (anonId) |
| `room:restart` | client→server | `{ roomCode }` |
| `room:update` | server→client | full public snapshot (per-player, includes `myAnonId`) |

All client→server events use Socket.IO ack callbacks: `{ ok, error?, ...snapshot? }`.

### Public snapshot

Each player gets a slightly different snapshot — the `myAnonId` field in the `voting` phase tells them which option is theirs (so the UI can disable it) without revealing others' authorship.

### Disconnect handling

- Player marked `connected: false` (not removed — preserves scores)
- Host migrated to next connected player
- If all disconnect: room deleted, timers cleared
- Mid-game: if remaining connected players have all answered/voted, phase advances early

## UI conventions

- **Fonts**: Bungee (headings/badges), Bungee Inline (big titles), Fredoka (body/inputs)
- **Card**: always the `<Card>` wrapper — has SVG wobble frame + corner star + paper grain
- **Phase screens**: all receive `state` (public snapshot) + `socketId` + relevant callbacks
- **Leave mid-game**: `<LeaveButton onLeave={fn} />` — two-step confirm, present on all in-game screens
- **Key prop on phase components**: `AnsweringScreen` and `VotingScreen` use `key={prompt}` to reset local state between prompts

## Constants (in `gameHandlers.js`)

```js
PHASE_TIMERS = { answering: 60, voting: 30, results: 8, roundSummary: 8 }
POINTS_PER_VOTE = 100
QUIPLASH_BONUS = 200
MAX_PLAYERS = 16
MIN_PLAYERS = 2
PROMPTS_PER_ROUND = 3
TOTAL_ROUNDS = 3
```

30 built-in prompts. To add more: extend the `PROMPTS` array at the top of `gameHandlers.js`.

## Known limitations / next steps

- No reconnect resume — disconnected player can't rejoin mid-game with same identity
- No custom prompt input
- Prompts are hard-coded (no external file or DB)
- No spectator mode
- Single server instance only (no horizontal scaling — rooms are in-memory)
