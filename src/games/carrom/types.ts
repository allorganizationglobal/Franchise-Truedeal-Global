export type GameMode = 'carrom_pool' | 'classic';
export type OpponentMode = 'ai' | 'local';
export type AIDifficulty = 'easy' | 'pro' | 'grandmaster';
export type GamePhase = 'LOBBY' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
export type PieceKind = 'white' | 'black' | 'queen' | 'striker';
export type PlayerColor = 'white' | 'black';
export type PlayerId = 'p1' | 'p2';
export type QueenState = 'on_board' | 'needs_cover' | 'covered' | 'returned';

export type StrikerThemeId =
  | 'royal_gold'
  | 'emerald_tiger'
  | 'obsidian_diamond'
  | 'classic_ivory';

export type ArenaTierId = 'free' | 'mumbai' | 'dubai' | 'london';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Piece {
  id: string;
  kind: PieceKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  rotation: number;
  angularVelocity: number;
  pocketed: boolean;
  pocketing: boolean;
  pocketId: number | null;
  pocketProgress: number; // 0 -> 1 spiral suction animation
  pocketStartX: number;
  pocketStartY: number;
  scale: number;
  opacity: number;
  flash: number; // subtle hit highlight
}

export interface StrikerTheme {
  id: StrikerThemeId;
  name: string;
  subtitle: string;
  unlockCost: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  ringColor: string;
  auraColor: string;
  boardTint: 'birch_royal' | 'emerald_baize' | 'obsidian_walnut' | 'classic_maple';
  boardLabel: string;
  frameColor: string;
  frameHighlight: string;
  brassColor: string;
}

export interface ArenaTier {
  id: ArenaTierId;
  name: string;
  city: string;
  entryFee: number;
  prizePool: number;
  accent: string;
  recommendedDifficulty: AIDifficulty;
  description: string;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  isAI: boolean;
  assignedColor: PlayerColor | null;
  pocketedOwn: number;
  score: number;
  shotsTaken: number;
  shotsPocketed: number;
  currentStreak: number;
  longestStreak: number;
  fouls: number;
  queenBonus: number;
  pendingPenalty: number; // if striker fouled before owning any pocketed coin
}

export interface ShotPreview {
  aimAngle: number; // radians from striker toward target
  power: number; // 0..1
  valid: boolean;
  cancelled: boolean;
  firstHitPieceId: string | null;
  ghostX: number;
  ghostY: number;
  hitDistance: number;
  deflectDirX: number;
  deflectDirY: number;
  strikerPostX: number;
  strikerPostY: number;
  hitWall: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'gold' | 'dust' | 'ring';
}

export interface FloatingCallout {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface TurnBanner {
  id: number;
  title: string;
  subtitle?: string;
  tone: 'gold' | 'emerald' | 'crimson' | 'neutral';
}

export interface WalletProfile {
  balance: number;
  unlockedThemes: StrikerThemeId[];
  selectedTheme: StrikerThemeId;
  muted: boolean;
  totalMatches: number;
  totalWins: number;
  bestStreak: number;
  totalWinnings: number;
}

export interface AIMove {
  strikerX: number;
  angle: number;
  power: number;
  targetCoinId: string | null;
  pocketId: number | null;
  reason: 'queen_cover' | 'queen' | 'direct_pot' | 'cut_pot' | 'breakout' | 'safety';
}

export interface MatchSummary {
  winnerId: PlayerId;
  winnerName: string;
  reason: string;
  entryFee: number;
  prizeAwarded: number;
  isPlayerVictory: boolean;
  mode: GameMode;
  opponentMode: OpponentMode;
  difficulty: AIDifficulty;
  queenOwner: PlayerId | null;
  p1: PlayerState;
  p2: PlayerState;
}
