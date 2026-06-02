export type GamePhase =
  | "lobby"
  | "answering"
  | "voting"
  | "results"
  | "roundSummary"
  | "gameOver";

export type GameMode = "classic" | "quiplash";

export type PromptPackName =
  | "general"
  | "internet"
  | "school"
  | "gaming"
  | "movies"
  | "tech"
  | "egypt"
  | "tiktok"
  | "everything";

export interface PlayerInfo {
  id: string;
  name: string;
  score: number;
  connected: boolean;
  isHost?: boolean;
}

export interface VoteOption {
  id: string;
  text: string;
}

export interface VoteResult {
  optionId: string;
  text: string;
  votes: number;
  realId: string;
  authorName: string;
  isQuiplash?: boolean;
}

export interface RoundScore {
  name: string;
  score: number;
  delta?: number;
}

export interface RoomState {
  roomCode: string;
  phase: GamePhase;
  players: PlayerInfo[];
  hostId: string;
  round: number;
  totalRounds: number;
  timeLeft: number;
  paused: boolean;
  gameMode?: GameMode;
  promptPack?: PromptPackName;
  answerTimer?: number;
  answerTimerTotal?: number;
  votingTimer?: number;
  // Answering phase
  prompt?: string;
  submitted?: string[];
  // Quiplash answering
  myPrompt?: string;
  // Voting phase
  voteOptions?: VoteOption[];
  votes?: string[];
  myAnonId?: string;
  votingTimerTotal?: number;
  currentMatchup?: number;
  totalMatchups?: number;
  matchupPlayerNames?: string[];
  // Results phase
  votePrompt?: string;
  voteResults?: VoteResult[];
  // Round summary / game over
  roundScores?: RoundScore[];
  finalScores?: RoundScore[];
}

export type ButtonVariant = "primary" | "secondary" | "danger" | "success" | "ghost";

export interface AudioSettings {
  musicVol: number;
  sfxVol: number;
  muted: boolean;
}

export interface ToastState {
  message: string;
  id: number;
}

export interface ConfettiParticle {
  color: string;
  tx: number;
  ty: number;
  tr: number;
  size: number;
  round: boolean;
}
