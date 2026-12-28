import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  HelpCircle,
  Palette,
  RotateCcw,
  Home,
  Crown,
  Trophy,
  Pause,
  Play,
  ArrowLeft,
  Coins,
  Bot,
  Users,
  Wallet
} from 'lucide-react';
import { carromAudio } from './audio';
import { chooseAIMove } from './aiEngine';
import { CarromBoardRenderer } from './boardRenderer';
import {
  BASELINE_HALF_SPAN,
  BASELINE_X_MAX,
  BASELINE_X_MIN,
  BOARD_SIZE,
  CANCEL_DRAG_RADIUS,
  CENTER_X,
  CENTER_Y,
  MAX_DRAG_DISTANCE,
  MAX_SHOT_SPEED,
  MIN_SHOT_SPEED,
  P1_BASELINE_Y,
  P2_BASELINE_Y,
  STRIKER_RADIUS,
  areAllPiecesStopped,
  clampStrikerX,
  computeShotPreview,
  createInitialPieces,
  findCenterReturnPosition,
  findNearestLegalStrikerX,
  getBaselineY,
  hasAnyLegalBaselineGap,
  isStrikerOverlapping,
  stepPhysics
} from './physics';
import {
  ARENA_TIERS,
  STRIKER_THEMES,
  formatINR,
  getArenaTierById,
  getThemeById,
  loadCarromProfile,
  saveCarromProfile
} from './storage';
import {
  AIDifficulty,
  AIMove,
  ArenaTierId,
  FloatingCallout,
  GameMode,
  GamePhase,
  MatchSummary,
  OpponentMode,
  Particle,
  Piece,
  PlayerColor,
  PlayerId,
  PlayerState,
  QueenState,
  ShotPreview,
  StrikerTheme,
  StrikerThemeId,
  TurnBanner,
  WalletProfile
} from './types';
import { RulesModal } from './components/RulesModal';
import { ThemeDrawer } from './components/ThemeDrawer';
import { VictoryModal } from './components/VictoryModal';

interface RoyalCarromGameProps {
  onBackToPortal?: () => void;
}

interface ShotTally {
  whitePocketed: number;
  blackPocketed: number;
  queenPocketed: boolean;
  strikerPocketed: boolean;
  firstCoinColor: PlayerColor | null;
}

interface AIAnimState {
  move: AIMove;
  stage: 'slide' | 'aim' | 'pull';
  stageTime: number;
  startStrikerX: number;
  currentAngle: number;
  currentPower: number;
}

function makeInitialPlayer(id: PlayerId, name: string, isAI: boolean): PlayerState {
  return {
    id,
    name,
    isAI,
    assignedColor: null,
    pocketedOwn: 0,
    score: 0,
    shotsTaken: 0,
    shotsPocketed: 0,
    currentStreak: 0,
    longestStreak: 0,
    fouls: 0,
    queenBonus: 0,
    pendingPenalty: 0
  };
}

function emptyTally(): ShotTally {
  return {
    whitePocketed: 0,
    blackPocketed: 0,
    queenPocketed: false,
    strikerPocketed: false,
    firstCoinColor: null
  };
}

export function RoyalCarromGame({ onBackToPortal }: RoyalCarromGameProps) {
  const [profile, setProfile] = useState<WalletProfile>(() => loadCarromProfile());
  const [phase, setPhase] = useState<GamePhase>('LOBBY');
  const [mode, setMode] = useState<GameMode>('carrom_pool');
  const [opponentMode, setOpponentMode] = useState<OpponentMode>('ai');
  const [difficulty, setDifficulty] = useState<AIDifficulty>('pro');
  const [arenaTierId, setArenaTierId] = useState<ArenaTierId>('dubai');

  // Modals & drawers
  const [rulesOpen, setRulesOpen] = useState(false);
  const [themesOpen, setThemesOpen] = useState(false);

  // Reactive HUD snapshots synced cleanly from game refs
  const [activePlayer, setActivePlayer] = useState<PlayerId>('p1');
  const [p1, setP1] = useState<PlayerState>(() => makeInitialPlayer('p1', 'Player 1', false));
  const [p2, setP2] = useState<PlayerState>(() => makeInitialPlayer('p2', 'Royal AI', true));
  const [queenState, setQueenState] = useState<QueenState>('on_board');
  const [queenOwner, setQueenOwner] = useState<PlayerId | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [sliderX, setSliderX] = useState<number>(CENTER_X);
  const [overlapWarning, setOverlapWarning] = useState(false);
  const [shotHint, setShotHint] = useState<string>('Slide to position · Drag back from striker to shoot');
  const [banner, setBanner] = useState<TurnBanner | null>(null);
  const [victorySummary, setVictorySummary] = useState<MatchSummary | null>(null);
  const [powerHudPct, setPowerHudPct] = useState<number>(0);

  // Core simulation refs (60fps zero-re-render canvas loop)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<CarromBoardRenderer | null>(null);
  const piecesRef = useRef<Piece[]>(createInitialPieces());
  const particlesRef = useRef<Particle[]>([]);
  const calloutsRef = useRef<FloatingCallout[]>([]);
  const pocketFlashesRef = useRef<number[]>([0, 0, 0, 0]);
  const shakeRef = useRef<number>(0);
  const nextCalloutIdRef = useRef(1);
  const nextBannerIdRef = useRef(1);
  const bannerTimerRef = useRef<number | null>(null);

  const phaseRef = useRef<GamePhase>('LOBBY');
  const modeRef = useRef<GameMode>('carrom_pool');
  const opponentModeRef = useRef<OpponentMode>('ai');
  const difficultyRef = useRef<AIDifficulty>('pro');
  const arenaTierRef = useRef<ArenaTierId>('dubai');
  const activePlayerRef = useRef<PlayerId>('p1');
  const p1Ref = useRef<PlayerState>(makeInitialPlayer('p1', 'Player 1', false));
  const p2Ref = useRef<PlayerState>(makeInitialPlayer('p2', 'Royal AI', true));
  const queenStateRef = useRef<QueenState>('on_board');
  const queenOwnerRef = useRef<PlayerId | null>(null);
  const shotInProgressRef = useRef(false);
  const shotTallyRef = useRef<ShotTally>(emptyTally());
  const themeRef = useRef<StrikerTheme>(getThemeById(profile.selectedTheme));

  // Pointer gesture refs
  const dragModeRef = useRef<'none' | 'aim' | 'slide'>('none');
  const activePointerIdRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragVectorRef = useRef<{ x: number; y: number } | null>(null);
  const previewRef = useRef<ShotPreview | null>(null);

  // AI controller refs
  const aiAnimRef = useRef<AIAnimState | null>(null);
  const aiThinkTimerRef = useRef<number | null>(null);
  const matchTokenRef = useRef(0);
  const entryPaidRef = useRef(0);

  const currentTheme = useMemo(() => getThemeById(profile.selectedTheme), [profile.selectedTheme]);
  const currentArena = useMemo(() => getArenaTierById(arenaTierId), [arenaTierId]);

  useEffect(() => {
    themeRef.current = currentTheme;
    rendererRef.current?.invalidateCache();
  }, [currentTheme]);

  useEffect(() => {
    carromAudio.setMuted(profile.muted);
    saveCarromProfile(profile);
  }, [profile]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const showBanner = useCallback(
    (title: string, subtitle?: string, tone: TurnBanner['tone'] = 'gold', durationMs = 2400) => {
      if (bannerTimerRef.current) {
        window.clearTimeout(bannerTimerRef.current);
      }
      setBanner({ id: nextBannerIdRef.current++, title, subtitle, tone });
      bannerTimerRef.current = window.setTimeout(() => {
        setBanner(null);
      }, durationMs);
    },
    []
  );

  const spawnCallout = useCallback((x: number, y: number, text: string, color: string, scale = 1) => {
    const safeX = Math.max(120, Math.min(BOARD_SIZE - 120, x));
    const safeY = Math.max(95, Math.min(BOARD_SIZE - 95, y));
    calloutsRef.current.push({
      id: nextCalloutIdRef.current++,
      x: safeX,
      y: safeY,
      text,
      color,
      life: 1.25,
      maxLife: 1.25,
      scale
    });
  }, []);

  const spawnPocketParticles = useCallback((x: number, y: number, isQueen: boolean, isStriker: boolean) => {
    const count = isQueen ? 34 : isStriker ? 18 : 20;
    const baseColors = isQueen
      ? ['#fbbf24', '#fb7185', '#fef3c7', '#e11d48']
      : isStriker
      ? ['#ef4444', '#fca5a5', '#94a3b8']
      : ['#fbbf24', '#fde68a', '#f8fafc'];

    particlesRef.current.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: isQueen ? 26 : 19,
      life: 0.45,
      maxLife: 0.45,
      color: isQueen ? '#fbbf24' : isStriker ? '#ef4444' : '#fde68a',
      kind: 'ring'
    });

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 75 + Math.random() * (isQueen ? 220 : 140);
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: isQueen ? 3 + Math.random() * 4 : 2.2 + Math.random() * 2.8,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        color: baseColors[Math.floor(Math.random() * baseColors.length)],
        kind: isQueen ? 'gold' : 'spark'
      });
    }
  }, []);

  const spawnCollisionDust = useCallback((x: number, y: number, intensity: number) => {
    const count = Math.min(8, Math.max(2, Math.floor(intensity * 7)));
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 85 * intensity;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 1.5 + Math.random() * 2,
        life: 0.22 + Math.random() * 0.16,
        maxLife: 0.38,
        color: intensity > 0.65 ? '#fef3c7' : '#e2d9c8',
        kind: 'dust'
      });
    }
  }, []);

  const syncPlayerHUD = useCallback(() => {
    setP1({ ...p1Ref.current });
    setP2({ ...p2Ref.current });
    setActivePlayer(activePlayerRef.current);
    setQueenState(queenStateRef.current);
    setQueenOwner(queenOwnerRef.current);
  }, []);

  const placeStrikerForPlayer = useCallback((playerId: PlayerId, preferredX = CENTER_X) => {
    const striker = piecesRef.current.find((p) => p.kind === 'striker');
    if (!striker) return;
    const by = getBaselineY(playerId);
    const { x, hasLegalGap } = findNearestLegalStrikerX(piecesRef.current, preferredX, by);
    striker.pocketed = false;
    striker.pocketing = false;
    striker.pocketId = null;
    striker.pocketProgress = 0;
    striker.scale = 1;
    striker.opacity = 1;
    striker.vx = 0;
    striker.vy = 0;
    striker.angularVelocity = 0;
    striker.x = x;
    striker.y = by;
    setSliderX(x);
    setOverlapWarning(hasLegalGap ? isStrikerOverlapping(piecesRef.current, x, by) : false);
  }, []);

  const countLiveCoins = useCallback((kind: 'white' | 'black' | 'queen'): number => {
    return piecesRef.current.filter((p) => p.kind === kind && !p.pocketed && !p.pocketing).length;
  }, []);

  const returnCoinToCenter = useCallback(
    (kind: 'white' | 'black' | 'queen', towardPlayer: PlayerId) => {
      const target = piecesRef.current.find((p) => p.kind === kind && p.pocketed);
      if (!target) return false;
      const pos = findCenterReturnPosition(piecesRef.current, towardPlayer);
      target.pocketed = false;
      target.pocketing = false;
      target.pocketId = null;
      target.pocketProgress = 0;
      target.x = pos.x;
      target.y = pos.y;
      target.vx = 0;
      target.vy = 0;
      target.scale = 1;
      target.opacity = 1;
      target.flash = 0.85;
      carromAudio.playReturnCoin();
      particlesRef.current.push({
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        size: 24,
        life: 0.5,
        maxLife: 0.5,
        color: kind === 'queen' ? '#fb7185' : '#fbbf24',
        kind: 'ring'
      });
      return true;
    },
    []
  );

  const finalizeVictory = useCallback(
    (winnerId: PlayerId, reason: string) => {
      if (phaseRef.current === 'GAME_OVER') return;
      phaseRef.current = 'GAME_OVER';
      setPhase('GAME_OVER');
      shotInProgressRef.current = false;
      aiAnimRef.current = null;
      if (aiThinkTimerRef.current) {
        window.clearTimeout(aiThinkTimerRef.current);
        aiThinkTimerRef.current = null;
      }

      const arena = getArenaTierById(arenaTierRef.current);
      const isPlayerVictory = winnerId === 'p1';
      const prizeAwarded =
        opponentModeRef.current === 'ai'
          ? isPlayerVictory
            ? arena.prizePool
            : 0
          : arena.prizePool;

      const winner = winnerId === 'p1' ? p1Ref.current : p2Ref.current;

      setProfile((prev) => {
        const nextBalance =
          opponentModeRef.current === 'ai'
            ? prev.balance + (isPlayerVictory ? arena.prizePool : 0)
            : prev.balance + arena.prizePool;
        return {
          ...prev,
          balance: Math.max(0, nextBalance),
          totalMatches: prev.totalMatches + 1,
          totalWins: prev.totalWins + (isPlayerVictory ? 1 : 0),
          bestStreak: Math.max(prev.bestStreak, p1Ref.current.longestStreak),
          totalWinnings: prev.totalWinnings + (isPlayerVictory ? arena.prizePool : 0)
        };
      });

      carromAudio.playVictoryFanfare();
      setVictorySummary({
        winnerId,
        winnerName: winner.name,
        reason,
        entryFee: entryPaidRef.current,
        prizeAwarded,
        isPlayerVictory,
        mode: modeRef.current,
        opponentMode: opponentModeRef.current,
        difficulty: difficultyRef.current,
        queenOwner: queenStateRef.current === 'covered' ? queenOwnerRef.current : null,
        p1: { ...p1Ref.current },
        p2: { ...p2Ref.current }
      });
    },
    []
  );

  const fireShot = useCallback((angle: number, power: number) => {
    const striker = piecesRef.current.find((p) => p.kind === 'striker');
    if (!striker || striker.pocketed) return;
    const clampedPower = Math.max(0.12, Math.min(1, power));
    const speed = MIN_SHOT_SPEED + clampedPower * (MAX_SHOT_SPEED - MIN_SHOT_SPEED);
    striker.vx = Math.cos(angle) * speed;
    striker.vy = Math.sin(angle) * speed;

    const shooter = activePlayerRef.current === 'p1' ? p1Ref.current : p2Ref.current;
    shooter.shotsTaken += 1;
    shotTallyRef.current = emptyTally();
    shotInProgressRef.current = true;
    previewRef.current = null;
    dragVectorRef.current = null;
    dragModeRef.current = 'none';
    setPowerHudPct(0);
    setIsMoving(true);

    carromAudio.unlock();
    carromAudio.playStrikerFlick(clampedPower);
    syncPlayerHUD();
  }, [syncPlayerHUD]);

  const scheduleAITurnIfNeeded = useCallback(() => {
    if (aiThinkTimerRef.current) {
      window.clearTimeout(aiThinkTimerRef.current);
      aiThinkTimerRef.current = null;
    }
    if (phaseRef.current !== 'PLAYING') return;
    const active = activePlayerRef.current === 'p1' ? p1Ref.current : p2Ref.current;
    if (!active.isAI) return;

    const token = matchTokenRef.current;
    setShotHint(`${active.name} is lining up the shot...`);
    aiThinkTimerRef.current = window.setTimeout(() => {
      if (token !== matchTokenRef.current || phaseRef.current !== 'PLAYING') return;
      const move = chooseAIMove(
        piecesRef.current,
        active.assignedColor,
        difficultyRef.current,
        modeRef.current,
        queenStateRef.current,
        queenOwnerRef.current,
        active.id
      );
      const striker = piecesRef.current.find((p) => p.kind === 'striker');
      aiAnimRef.current = {
        move,
        stage: 'slide',
        stageTime: 0,
        startStrikerX: striker ? striker.x : CENTER_X,
        currentAngle: Math.PI / 2,
        currentPower: 0.05
      };
    }, 520);
  }, []);

  /**
   * Authoritative Official Carrom Rules Evaluator (invoked once all pieces stop)
   */
  const resolveEndOfShot = useCallback(() => {
    shotInProgressRef.current = false;
    setIsMoving(false);

    const shooterId = activePlayerRef.current;
    const oppId: PlayerId = shooterId === 'p1' ? 'p2' : 'p1';
    const shooter = shooterId === 'p1' ? p1Ref.current : p2Ref.current;
    const opponent = oppId === 'p1' ? p1Ref.current : p2Ref.current;
    const tally = shotTallyRef.current;
    const currentMode = modeRef.current;

    // 1. Dynamic color assignment on first pocketed White/Black coin
    if (!shooter.assignedColor && tally.firstCoinColor) {
      shooter.assignedColor = tally.firstCoinColor;
      opponent.assignedColor = tally.firstCoinColor === 'white' ? 'black' : 'white';
      showBanner(
        `${shooter.name} takes ${shooter.assignedColor === 'white' ? 'White Ivory' : 'Obsidian Black'}`,
        `${opponent.name} plays ${opponent.assignedColor === 'white' ? 'White Ivory' : 'Obsidian Black'}`,
        'neutral',
        2600
      );
    }

    const shooterColor = shooter.assignedColor;
    const ownPocketedThisShot =
      shooterColor === 'white'
        ? tally.whitePocketed
        : shooterColor === 'black'
        ? tally.blackPocketed
        : 0;
    const oppPocketedThisShot =
      shooterColor === 'white'
        ? tally.blackPocketed
        : shooterColor === 'black'
        ? tally.whitePocketed
        : 0;

    // Update counts accurately from live pieces
    const updateCounts = () => {
      if (shooter.assignedColor) {
        shooter.pocketedOwn = 9 - countLiveCoins(shooter.assignedColor);
      }
      if (opponent.assignedColor) {
        opponent.pocketedOwn = 9 - countLiveCoins(opponent.assignedColor);
      }
    };

    let keepTurn = false;
    let bannerShown = false;

    // 2. Queen handling
    const wasNeedsCoverByShooter =
      queenStateRef.current === 'needs_cover' && queenOwnerRef.current === shooterId;

    if (tally.queenPocketed) {
      if (currentMode === 'carrom_pool') {
        if (!tally.strikerPocketed) {
          queenStateRef.current = 'covered';
          queenOwnerRef.current = shooterId;
          shooter.queenBonus = 3;
          carromAudio.playQueenCovered();
          showBanner('Queen Claimed!', `${shooter.name} earned +3 Queen bonus`, 'gold');
          spawnCallout(CENTER_X, CENTER_Y - 24, '+3 QUEEN!', '#fbbf24', 1.25);
          keepTurn = true;
          bannerShown = true;
        } else {
          // Striker foul with Queen in pool mode returns Queen
          returnCoinToCenter('queen', shooterId);
          queenStateRef.current = 'on_board';
          queenOwnerRef.current = null;
        }
      } else {
        // Classic Championship Mode — Official Queen Cover Rule
        if (tally.strikerPocketed) {
          returnCoinToCenter('queen', shooterId);
          queenStateRef.current = 'on_board';
          queenOwnerRef.current = null;
          showBanner('Queen Returned!', 'Striker foul cancels the Queen capture', 'crimson');
          bannerShown = true;
        } else if (ownPocketedThisShot > 0) {
          queenStateRef.current = 'covered';
          queenOwnerRef.current = shooterId;
          shooter.queenBonus = 3;
          carromAudio.playQueenCovered();
          showBanner('Queen Covered!', `${shooter.name} claimed the Queen (+3 pts)`, 'gold');
          spawnCallout(CENTER_X, CENTER_Y - 24, 'QUEEN COVERED +3', '#fbbf24', 1.2);
          keepTurn = true;
          bannerShown = true;
        } else {
          queenStateRef.current = 'needs_cover';
          queenOwnerRef.current = shooterId;
          keepTurn = true;
          showBanner('Queen Pocketed — Cover Required!', `${shooter.name} must sink own coin next shot`, 'gold', 3000);
          spawnCallout(CENTER_X, CENTER_Y - 24, 'COVER NEXT SHOT!', '#fb7185', 1.15);
          bannerShown = true;
        }
      }
    } else if (wasNeedsCoverByShooter) {
      if (ownPocketedThisShot > 0 && !tally.strikerPocketed) {
        queenStateRef.current = 'covered';
        queenOwnerRef.current = shooterId;
        shooter.queenBonus = 3;
        carromAudio.playQueenCovered();
        showBanner('Queen Covered!', `${shooter.name} sealed +3 Queen bonus`, 'gold');
        spawnCallout(CENTER_X, CENTER_Y - 24, 'QUEEN COVERED +3', '#fbbf24', 1.2);
        keepTurn = true;
        bannerShown = true;
      } else {
        // Failed to cover — return Queen to center circle
        returnCoinToCenter('queen', shooterId);
        queenStateRef.current = 'on_board';
        queenOwnerRef.current = null;
        showBanner('Queen Returned to Center', `${shooter.name} did not cover on the follow-up shot`, 'crimson', 2900);
        spawnCallout(CENTER_X, CENTER_Y - 12, 'QUEEN RETURNED', '#fb7185', 1.05);
        bannerShown = true;
      }
    }

    // 3. Striker Foul check
    if (tally.strikerPocketed) {
      shooter.fouls += 1;
      shooter.currentStreak = 0;
      keepTurn = false;
      carromAudio.playFoulBuzzer();

      let returnedText = 'Turn passes to opponent';
      if (shooter.assignedColor) {
        const didReturn = returnCoinToCenter(shooter.assignedColor, shooterId);
        if (didReturn) {
          returnedText = '1 coin returned to center circle';
        } else {
          shooter.pendingPenalty += 1;
          returnedText = '1 penalty coin due on next pot';
        }
      }
      if (!bannerShown) {
        showBanner('FOUL! Striker Pocketed', returnedText, 'crimson', 2700);
        bannerShown = true;
      }
      spawnCallout(CENTER_X, getBaselineY(shooterId) + (shooterId === 'p1' ? -55 : 55), 'FOUL!', '#ef4444', 1.25);
    } else if (ownPocketedThisShot > 0) {
      // Fulfill any pending foul penalty immediately on valid pot
      if (shooter.pendingPenalty > 0 && shooter.assignedColor) {
        while (shooter.pendingPenalty > 0 && returnCoinToCenter(shooter.assignedColor, shooterId)) {
          shooter.pendingPenalty -= 1;
        }
      }
      shooter.shotsPocketed += 1;
      shooter.currentStreak += 1;
      shooter.longestStreak = Math.max(shooter.longestStreak, shooter.currentStreak);
      keepTurn = true;
      if (!bannerShown) {
        showBanner(
          ownPocketedThisShot > 1 ? `Double Strike! (${ownPocketedThisShot})` : 'Nice Shot!',
          `${shooter.name} keeps the turn`,
          'emerald',
          1900
        );
      }
    } else if (!tally.queenPocketed) {
      shooter.currentStreak = 0;
      if (oppPocketedThisShot > 0 && !bannerShown) {
        showBanner(
          'Opponent Coin Pocketed',
          `${opponent.name} gets credit · Turn passes`,
          'neutral',
          2200
        );
      }
    }

    updateCounts();

    // Update live point totals (1 pt per own pocketed coin + 3 pt Queen bonus)
    shooter.score = shooter.pocketedOwn + shooter.queenBonus;
    opponent.score = opponent.pocketedOwn + opponent.queenBonus;
    syncPlayerHUD();

    // 4. Victory evaluation
    const p1Done = p1Ref.current.assignedColor && countLiveCoins(p1Ref.current.assignedColor) === 0;
    const p2Done = p2Ref.current.assignedColor && countLiveCoins(p2Ref.current.assignedColor) === 0;

    if (p1Done || p2Done) {
      if (p1Done && !p2Done) {
        finalizeVictory(
          'p1',
          `${p1Ref.current.name} pocketed all 9 ${p1Ref.current.assignedColor === 'white' ? 'White Ivory' : 'Obsidian Black'} coins!`
        );
        return;
      }
      if (p2Done && !p1Done) {
        finalizeVictory(
          'p2',
          `${p2Ref.current.name} pocketed all 9 ${p2Ref.current.assignedColor === 'white' ? 'White Ivory' : 'Obsidian Black'} coins!`
        );
        return;
      }
      // Simultaneous clear — higher total score (Queen bonus tiebreaker) wins
      const winId: PlayerId = p1Ref.current.score >= p2Ref.current.score ? 'p1' : 'p2';
      finalizeVictory(winId, 'Both final coins cleared — decided by Queen bonus & total score!');
      return;
    }

    // 5. Switch or continue turn & reset striker
    const nextPlayerId: PlayerId = keepTurn ? shooterId : oppId;
    activePlayerRef.current = nextPlayerId;
    placeStrikerForPlayer(nextPlayerId, CENTER_X);
    syncPlayerHUD();

    const nextPlayer = nextPlayerId === 'p1' ? p1Ref.current : p2Ref.current;
    if (nextPlayer.isAI) {
      scheduleAITurnIfNeeded();
    } else {
      setShotHint(
        queenStateRef.current === 'needs_cover' && queenOwnerRef.current === nextPlayerId
          ? 'Sink one of your coins to cover the Queen!'
          : 'Slide to position · Drag back from striker to shoot'
      );
    }
  }, [
    countLiveCoins,
    finalizeVictory,
    placeStrikerForPlayer,
    returnCoinToCenter,
    scheduleAITurnIfNeeded,
    showBanner,
    spawnCallout,
    syncPlayerHUD
  ]);

  // Main 60fps animation & physics loop
  useEffect(() => {
    if (!rendererRef.current) {
      rendererRef.current = new CarromBoardRenderer();
    }

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = now / 1000;

      const canvas = canvasRef.current;
      const renderer = rendererRef.current;

      if (phaseRef.current === 'PLAYING') {
        // Decay pocket flashes & screen shake
        for (let i = 0; i < 4; i++) {
          pocketFlashesRef.current[i] = Math.max(0, pocketFlashesRef.current[i] - dt * 2.2);
        }
        shakeRef.current = Math.max(0, shakeRef.current - dt * 28);

        // Update particles
        for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const pt = particlesRef.current[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vx *= Math.pow(0.18, dt);
          pt.vy *= Math.pow(0.18, dt);
          pt.life -= dt;
          if (pt.life <= 0) particlesRef.current.splice(i, 1);
        }

        // Update floating callouts
        for (let i = calloutsRef.current.length - 1; i >= 0; i--) {
          const c = calloutsRef.current[i];
          c.life -= dt;
          if (c.life <= 0) calloutsRef.current.splice(i, 1);
        }

        // Animate Smart AI aiming sequence naturally
        const aiAnim = aiAnimRef.current;
        if (aiAnim && !shotInProgressRef.current) {
          const striker = piecesRef.current.find((p) => p.kind === 'striker');
          if (striker) {
            aiAnim.stageTime += dt;
            if (aiAnim.stage === 'slide') {
              const t = Math.min(1, aiAnim.stageTime / 0.45);
              const ease = 1 - Math.pow(1 - t, 3);
              striker.x = aiAnim.startStrikerX + (aiAnim.move.strikerX - aiAnim.startStrikerX) * ease;
              striker.y = P2_BASELINE_Y;
              setSliderX(striker.x);
              if (t >= 1) {
                aiAnim.stage = 'aim';
                aiAnim.stageTime = 0;
              }
            } else if (aiAnim.stage === 'aim') {
              const t = Math.min(1, aiAnim.stageTime / 0.48);
              const ease = 1 - Math.pow(1 - t, 3);
              aiAnim.currentAngle = Math.PI / 2 + (aiAnim.move.angle - Math.PI / 2) * ease;
              aiAnim.currentPower = 0.08 + aiAnim.move.power * 0.28 * ease;
              previewRef.current = computeShotPreview(
                piecesRef.current,
                striker,
                aiAnim.currentAngle,
                aiAnim.currentPower,
                true,
                false
              );
              if (t >= 1) {
                aiAnim.stage = 'pull';
                aiAnim.stageTime = 0;
              }
            } else if (aiAnim.stage === 'pull') {
              const t = Math.min(1, aiAnim.stageTime / 0.36);
              const ease = 1 - Math.pow(1 - t, 2);
              aiAnim.currentPower = aiAnim.move.power * (0.35 + 0.65 * ease);
              const pullDist = aiAnim.currentPower * MAX_DRAG_DISTANCE;
              dragVectorRef.current = {
                x: -Math.cos(aiAnim.move.angle) * pullDist,
                y: -Math.sin(aiAnim.move.angle) * pullDist
              };
              previewRef.current = computeShotPreview(
                piecesRef.current,
                striker,
                aiAnim.move.angle,
                aiAnim.currentPower,
                true,
                false
              );
              if (t >= 1) {
                const { angle, power } = aiAnim.move;
                aiAnimRef.current = null;
                fireShot(angle, power);
              }
            }
          }
        }

        // Step 8-substep physics when pieces are moving
        if (shotInProgressRef.current) {
          const events = stepPhysics(piecesRef.current, dt);

          for (const hit of events.coinHits) {
            carromAudio.playCoinClack(hit.intensity, hit.isHeavy);
            if (hit.intensity > 0.25) {
              spawnCollisionDust(hit.x, hit.y, hit.intensity);
            }
            if (hit.isHeavy && hit.intensity > 0.72) {
              shakeRef.current = Math.min(6, Math.max(shakeRef.current, hit.intensity * 5));
            }
          }

          for (const wall of events.wallHits) {
            carromAudio.playCushionThud(wall.intensity);
            if (wall.intensity > 0.3) {
              spawnCollisionDust(wall.x, wall.y, wall.intensity * 0.7);
            }
          }

          for (const pk of events.pocketed) {
            const isQueen = pk.piece.kind === 'queen';
            const isStriker = pk.piece.kind === 'striker';
            pocketFlashesRef.current[pk.pocket.id] = 1.0;
            spawnPocketParticles(pk.pocket.x, pk.pocket.y, isQueen, isStriker);
            carromAudio.playPocketDrop(isQueen, isStriker);

            const tally = shotTallyRef.current;
            if (pk.piece.kind === 'white') {
              tally.whitePocketed += 1;
              if (!tally.firstCoinColor) tally.firstCoinColor = 'white';
              spawnCallout(pk.pocket.x, pk.pocket.y, '+1', '#fef3c7', 1.0);
            } else if (pk.piece.kind === 'black') {
              tally.blackPocketed += 1;
              if (!tally.firstCoinColor) tally.firstCoinColor = 'black';
              spawnCallout(pk.pocket.x, pk.pocket.y, '+1', '#e2e8f0', 1.0);
            } else if (isQueen) {
              tally.queenPocketed = true;
              shakeRef.current = 4.5;
              spawnCallout(pk.pocket.x, pk.pocket.y, 'QUEEN!', '#fb7185', 1.25);
            } else if (isStriker) {
              tally.strikerPocketed = true;
              shakeRef.current = 5.5;
            }
          }

          if (areAllPiecesStopped(piecesRef.current)) {
            resolveEndOfShot();
          }
        }
      }

      // Render high-DPI canvas frame
      if (canvas && renderer) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = canvas.clientWidth || 640;
        const targetW = Math.round(cssW * dpr);
        if (canvas.width !== targetW || canvas.height !== targetW) {
          canvas.width = targetW;
          canvas.height = targetW;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          const scale = targetW / BOARD_SIZE;
          ctx.scale(scale, scale);

          const striker = piecesRef.current.find((p) => p.kind === 'striker');
          const by = getBaselineY(activePlayerRef.current);
          const canShoot =
            phaseRef.current === 'PLAYING' && !shotInProgressRef.current && Boolean(striker && !striker.pocketed);
          const active = activePlayerRef.current === 'p1' ? p1Ref.current : p2Ref.current;
          const isHumanTurn = !active.isAI;
          const legalGap = striker ? hasAnyLegalBaselineGap(piecesRef.current, by) : true;
          const overlap = striker && legalGap ? isStrikerOverlapping(piecesRef.current, striker.x, striker.y) : false;

          const shakeAmt = shakeRef.current;
          const shakeOffset =
            shakeAmt > 0.1
              ? {
                  x: (Math.random() - 0.5) * shakeAmt * 2,
                  y: (Math.random() - 0.5) * shakeAmt * 2
                }
              : { x: 0, y: 0 };

          renderer.render(ctx, {
            theme: themeRef.current,
            pieces: piecesRef.current,
            activePlayer: activePlayerRef.current,
            isHumanTurn,
            canShoot,
            strikerOverlap: overlap,
            hasLegalGap: legalGap,
            preview: previewRef.current,
            dragVector: dragVectorRef.current,
            particles: particlesRef.current,
            callouts: calloutsRef.current,
            pocketFlashes: pocketFlashesRef.current,
            shakeOffset,
            timeSec,
            showBaselineGuide: phaseRef.current === 'PLAYING' && isHumanTurn && !shotInProgressRef.current
          });

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [fireShot, resolveEndOfShot, spawnCollisionDust, spawnPocketParticles]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (aiThinkTimerRef.current) window.clearTimeout(aiThinkTimerRef.current);
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    };
  }, []);

  const startNewMatch = useCallback(
    (selectedTierId?: ArenaTierId) => {
      const targetTierId = selectedTierId ?? arenaTierId;
      const tier = getArenaTierById(targetTierId);

      // Verify wallet balance for staked tiers
      if (tier.entryFee > 0 && profile.balance < tier.entryFee) {
        showBanner(
          'Insufficient VIP Balance',
          `Switch to Free Practice or refill +₹5,000 from the wallet button`,
          'crimson',
          3200
        );
        return;
      }

      carromAudio.unlock();
      matchTokenRef.current += 1;
      if (aiThinkTimerRef.current) {
        window.clearTimeout(aiThinkTimerRef.current);
        aiThinkTimerRef.current = null;
      }

      entryPaidRef.current = tier.entryFee;
      if (tier.entryFee > 0) {
        setProfile((prev) => ({ ...prev, balance: Math.max(0, prev.balance - tier.entryFee) }));
      }

      modeRef.current = mode;
      opponentModeRef.current = opponentMode;
      difficultyRef.current = difficulty;
      arenaTierRef.current = targetTierId;

      const freshP1 = makeInitialPlayer('p1', 'Player 1', false);
      const freshP2 = makeInitialPlayer(
        'p2',
        opponentMode === 'ai'
          ? difficulty === 'grandmaster'
            ? 'Grandmaster AI'
            : difficulty === 'pro'
            ? 'Pro AI'
            : 'Club AI'
          : 'Player 2',
        opponentMode === 'ai'
      );

      p1Ref.current = freshP1;
      p2Ref.current = freshP2;
      activePlayerRef.current = 'p1';
      queenStateRef.current = 'on_board';
      queenOwnerRef.current = null;
      shotInProgressRef.current = false;
      shotTallyRef.current = emptyTally();
      aiAnimRef.current = null;
      previewRef.current = null;
      dragVectorRef.current = null;
      dragModeRef.current = 'none';
      particlesRef.current = [];
      calloutsRef.current = [];
      pocketFlashesRef.current = [0, 0, 0, 0];
      piecesRef.current = createInitialPieces();

      placeStrikerForPlayer('p1', CENTER_X);
      setVictorySummary(null);
      setIsMoving(false);
      setPowerHudPct(0);
      setShotHint('Slide to position · Drag back from striker to shoot');
      syncPlayerHUD();
      phaseRef.current = 'PLAYING';
      setPhase('PLAYING');

      showBanner(
        mode === 'classic' ? 'Classic Championship Break' : 'Carrom Pool Break',
        tier.entryFee > 0
          ? `${tier.name} · Winner takes ${formatINR(tier.prizePool)}`
          : 'Free Practice Arena · Sink first coin to claim your color',
        'gold',
        2600
      );
    },
    [arenaTierId, difficulty, mode, opponentMode, placeStrikerForPlayer, profile.balance, showBanner, syncPlayerHUD]
  );

  // Convert client pointer to virtual 800×800 canvas coordinate
  const getBoardCoords = (e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: CENTER_X, y: CENTER_Y };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * BOARD_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * BOARD_SIZE
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'PLAYING' || shotInProgressRef.current) return;
    const active = activePlayerRef.current === 'p1' ? p1Ref.current : p2Ref.current;
    if (active.isAI) return;

    const striker = piecesRef.current.find((p) => p.kind === 'striker' && !p.pocketed);
    if (!striker) return;

    carromAudio.unlock();
    const pt = getBoardCoords(e);
    const distToStriker = Math.hypot(pt.x - striker.x, pt.y - striker.y);
    const by = getBaselineY(activePlayerRef.current);

    if (distToStriker <= STRIKER_RADIUS * 2.15) {
      e.currentTarget.setPointerCapture(e.pointerId);
      activePointerIdRef.current = e.pointerId;
      dragModeRef.current = 'aim';
      dragStartRef.current = pt;
      dragVectorRef.current = { x: 0, y: 0 };
      previewRef.current = null;
      setPowerHudPct(0);
    } else if (
      Math.abs(pt.y - by) <= BASELINE_HALF_SPAN * 2.2 &&
      pt.x >= BASELINE_X_MIN - 28 &&
      pt.x <= BASELINE_X_MAX + 28
    ) {
      e.currentTarget.setPointerCapture(e.pointerId);
      activePointerIdRef.current = e.pointerId;
      dragModeRef.current = 'slide';
      const nextX = clampStrikerX(pt.x);
      striker.x = nextX;
      setSliderX(nextX);
      const legalGap = hasAnyLegalBaselineGap(piecesRef.current, by);
      const overlap = legalGap && isStrikerOverlapping(piecesRef.current, nextX, by);
      setOverlapWarning(overlap);
      setShotHint(
        overlap
          ? 'Striker overlaps a coin — slide to an open gap'
          : 'Drag back from striker to aim & shoot'
      );
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragModeRef.current === 'none' || e.pointerId !== activePointerIdRef.current) return;
    const striker = piecesRef.current.find((p) => p.kind === 'striker' && !p.pocketed);
    if (!striker) return;
    const by = getBaselineY(activePlayerRef.current);
    const pt = getBoardCoords(e);

    if (dragModeRef.current === 'slide') {
      const nextX = clampStrikerX(pt.x);
      striker.x = nextX;
      setSliderX(nextX);
      const legalGap = hasAnyLegalBaselineGap(piecesRef.current, by);
      const overlap = legalGap && isStrikerOverlapping(piecesRef.current, nextX, by);
      setOverlapWarning(overlap);
      return;
    }

    if (dragModeRef.current === 'aim') {
      let dx = pt.x - striker.x;
      let dy = pt.y - striker.y;
      const dist = Math.hypot(dx, dy);

      if (dist > MAX_DRAG_DISTANCE) {
        const ratio = MAX_DRAG_DISTANCE / dist;
        dx *= ratio;
        dy *= ratio;
      }

      dragVectorRef.current = { x: dx, y: dy };
      const cancelled = dist < CANCEL_DRAG_RADIUS;
      const legalGap = hasAnyLegalBaselineGap(piecesRef.current, by);
      const valid = !legalGap || !isStrikerOverlapping(piecesRef.current, striker.x, striker.y);
      const power = cancelled
        ? 0
        : Math.min(1, (dist - CANCEL_DRAG_RADIUS) / (MAX_DRAG_DISTANCE - CANCEL_DRAG_RADIUS));

      const aimAngle = Math.atan2(-dy, -dx);
      previewRef.current = computeShotPreview(
        piecesRef.current,
        striker,
        aimAngle,
        power,
        valid,
        cancelled
      );
      setPowerHudPct(Math.round(power * 100));

      if (cancelled) {
        setShotHint('Release inside striker ring to cancel');
      } else if (!valid) {
        setShotHint('Overlap detected — slide striker to an open spot');
      } else {
        setShotHint(`Power ${Math.round(power * 100)}% · Release to flick`);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragModeRef.current === 'none' || e.pointerId !== activePointerIdRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const modeWas = dragModeRef.current;
    const prev = previewRef.current;
    dragModeRef.current = 'none';
    activePointerIdRef.current = null;
    dragVectorRef.current = null;
    previewRef.current = null;
    setPowerHudPct(0);

    if (modeWas === 'aim' && prev) {
      if (prev.cancelled) {
        setShotHint('Shot cancelled — drag back from striker when ready');
      } else if (!prev.valid) {
        carromAudio.playFoulBuzzer();
        showBanner('Illegal Striker Position', 'Slide off the overlapping coin before shooting', 'crimson', 2000);
        setShotHint('Slide striker to an open baseline gap');
      } else if (prev.power > 0.03) {
        fireShot(prev.aimAngle, prev.power);
      }
    }
  };

  const handleBaselineSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (phaseRef.current !== 'PLAYING' || shotInProgressRef.current) return;
    const active = activePlayerRef.current === 'p1' ? p1Ref.current : p2Ref.current;
    if (active.isAI) return;
    const striker = piecesRef.current.find((p) => p.kind === 'striker' && !p.pocketed);
    if (!striker) return;

    const val = clampStrikerX(Number(e.target.value));
    striker.x = val;
    setSliderX(val);
    const by = getBaselineY(activePlayerRef.current);
    const legalGap = hasAnyLegalBaselineGap(piecesRef.current, by);
    const overlap = legalGap && isStrikerOverlapping(piecesRef.current, val, by);
    setOverlapWarning(overlap);
    setShotHint(
      overlap
        ? 'Striker overlaps a coin — slide to an open gap'
        : 'Drag back from striker to aim & shoot'
    );
  };

  const handleUnlockTheme = (theme: StrikerTheme) => {
    if (profile.balance < theme.unlockCost) return;
    carromAudio.playQueenCovered();
    setProfile((prev) => ({
      ...prev,
      balance: prev.balance - theme.unlockCost,
      unlockedThemes: Array.from(new Set([...prev.unlockedThemes, theme.id])),
      selectedTheme: theme.id
    }));
    showBanner('Theme Unlocked!', `${theme.name} equipped`, 'gold', 2200);
  };

  const handleRefillWallet = () => {
    carromAudio.playQueenCovered();
    setProfile((prev) => ({ ...prev, balance: prev.balance + 5000 }));
    showBanner('VIP Wallet Refilled', '+₹5,000 practice chips added', 'emerald', 2200);
  };

  const activeIsHuman = (activePlayer === 'p1' ? p1 : p2).isAI === false;
  const queenStatusLabel =
    queenState === 'on_board'
      ? 'Queen Unclaimed'
      : queenState === 'needs_cover'
      ? `Needs Cover (${queenOwner === 'p1' ? p1.name : p2.name})`
      : 'Queen Covered';

  const renderMiniCoins = (player: PlayerState) => {
    const color = player.assignedColor;
    const total = 9;
    return (
      <div className="flex items-center gap-1 mt-1.5">
        {Array.from({ length: total }).map((_, i) => {
          const isPocketed = i < player.pocketedOwn;
          return (
            <span
              key={i}
              className={`w-2.5 h-2.5 rounded-full border transition-all ${
                !color
                  ? 'bg-white/10 border-white/20'
                  : color === 'white'
                  ? isPocketed
                    ? 'bg-amber-300 border-amber-200 shadow-[0_0_6px_rgba(251,191,36,0.55)]'
                    : 'bg-amber-50/20 border-amber-100/35'
                  : isPocketed
                  ? 'bg-slate-200 border-white shadow-[0_0_5px_rgba(255,255,255,0.45)]'
                  : 'bg-slate-800 border-slate-500/45'
              }`}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div
      className="min-h-screen w-full bg-[#060911] text-slate-100 flex flex-col relative overflow-x-hidden select-none"
      style={{
        fontFamily: '"Outfit", "Plus Jakarta Sans", system-ui, sans-serif',
        backgroundImage:
          'radial-gradient(ellipse 75% 60% at 50% 35%, rgba(245, 158, 11, 0.11), rgba(6, 9, 17, 0.96) 62%, #04060c 100%)'
      }}
    >
      {/* LOBBY SCREEN */}
      {phase === 'LOBBY' && (
        <div className="flex-1 flex flex-col max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 justify-between gap-6">
          {/* Clean Top Bar */}
          <header className="flex items-center justify-between gap-4 border-b border-amber-500/15 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              {onBackToPortal && (
                <button
                  type="button"
                  onClick={onBackToPortal}
                  className="p-2 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                  title="Back to Franchise Portal"
                  aria-label="Back to Franchise Portal"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <div className="min-w-0">
                <h1
                  className="text-lg sm:text-2xl font-bold text-amber-300 tracking-wide whitespace-nowrap truncate"
                  style={{ fontFamily: '"Cinzel", Georgia, serif' }}
                >
                  TrueDeal Royal Carrom Pro
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0d1322] border border-amber-500/25 text-xs sm:text-sm font-mono tabular-nums text-amber-200 whitespace-nowrap">
                <Wallet className="w-3.5 h-3.5 text-amber-400" />
                {formatINR(profile.balance)}
              </div>
              <button
                type="button"
                onClick={() => setThemesOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Palette className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden sm:inline">Themes</span>
              </button>
              <button
                type="button"
                onClick={() => setRulesOpen(true)}
                aria-label="Game Rules"
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-amber-300 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setProfile((p) => ({ ...p, muted: !p.muted }))}
                aria-label={profile.muted ? 'Unmute audio' : 'Mute audio'}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-amber-300 cursor-pointer"
              >
                {profile.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </header>

          {/* Hero Split: Live Canvas Preview + Match Configurator */}
          <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto">
            {/* Live Board Showcase */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="relative w-full max-w-[460px] aspect-square rounded-3xl shadow-[0_30px_80px_rgba(0,0,0,0.85)] ring-1 ring-amber-500/25 overflow-hidden">
                <canvas
                  ref={canvasRef}
                  className="w-full h-full block"
                  aria-label="TrueDeal Royal Carrom Board Preview"
                />
              </div>
              <div className="mt-4 flex items-center gap-3 text-xs text-slate-400 tabular-nums">
                <span>{currentTheme.boardLabel}</span>
                <span aria-hidden="true">·</span>
                <span>Matches: {profile.totalMatches}</span>
                <span aria-hidden="true">·</span>
                <span>Wins: {profile.totalWins}</span>
              </div>
            </div>

            {/* Configurator Panel */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-medium text-amber-400 tracking-wide">
                  games.truedealglobal.com · Tournament Edition
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-bold text-white mt-1.5 leading-tight"
                  style={{ fontFamily: '"Cinzel", Georgia, serif', textWrap: 'balance' }}
                >
                  Master Every Cut, Rebound & Queen Cover
                </h2>
                <p className="text-sm text-slate-300 mt-2.5 leading-relaxed max-w-xl">
                  Play authentic rigid-body Carrom Pool or Classic Championship rules on an English Birch tournament board with real wood acoustics, precision ghost-ball aiming, and smart AI challengers.
                </p>
              </div>

              {/* Game Mode Selector */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-400">Game Mode</div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMode('carrom_pool')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      mode === 'carrom_pool'
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-amber-500/40'
                    }`}
                  >
                    <div className="font-semibold text-sm flex items-center gap-2">
                      <Coins className="w-4 h-4 text-amber-400" />
                      Carrom Pool
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Fast disc pool · Instant +3 Queen bonus
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('classic')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      mode === 'classic'
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-amber-500/40'
                    }`}
                  >
                    <div className="font-semibold text-sm flex items-center gap-2">
                      <Crown className="w-4 h-4 text-rose-400" />
                      Classic Championship
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Official Queen Cover & foul return rules
                    </div>
                  </button>
                </div>
              </div>

              {/* Opponent & Difficulty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-400">Opponent</div>
                  <div className="flex p-1 rounded-xl bg-white/[0.04] border border-white/10">
                    <button
                      type="button"
                      onClick={() => setOpponentMode('ai')}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        opponentMode === 'ai' ? 'bg-amber-500 text-[#060911]' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Bot className="w-3.5 h-3.5" />
                      vs. Smart AI
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpponentMode('local')}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        opponentMode === 'local' ? 'bg-amber-500 text-[#060911]' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      Pass & Play
                    </button>
                  </div>
                </div>

                {opponentMode === 'ai' && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-slate-400">AI Difficulty</div>
                    <div className="flex p-1 rounded-xl bg-white/[0.04] border border-white/10">
                      {(['easy', 'pro', 'grandmaster'] as AIDifficulty[]).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setDifficulty(lvl)}
                          className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                            difficulty === lvl ? 'bg-white text-[#060911]' : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {lvl === 'grandmaster' ? 'Master' : lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Arena Stake Tiers */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-400">Select Arena Table</span>
                  {profile.balance < 500 && (
                    <button
                      type="button"
                      onClick={handleRefillWallet}
                      className="text-amber-300 hover:text-amber-200 underline cursor-pointer"
                    >
                      Refill +₹5,000
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ARENA_TIERS.map((tier) => {
                    const selected = arenaTierId === tier.id;
                    const cantAfford = profile.balance < tier.entryFee;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => {
                          setArenaTierId(tier.id);
                          if (opponentMode === 'ai') {
                            setDifficulty(tier.recommendedDifficulty);
                          }
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-amber-500/15 border-amber-400'
                            : cantAfford
                            ? 'bg-white/[0.02] border-white/5 opacity-55'
                            : 'bg-white/[0.03] border-white/10 hover:border-amber-500/35'
                        }`}
                      >
                        <div className="text-xs font-semibold text-white truncate">{tier.name}</div>
                        <div className="text-[11px] font-mono tabular-nums text-amber-300 mt-1">
                          {tier.entryFee === 0 ? 'Free' : `Entry ${formatINR(tier.entryFee)}`}
                        </div>
                        <div className="text-[10px] font-mono tabular-nums text-slate-400 mt-0.5">
                          {tier.prizePool === 0 ? 'Practice' : `Win ${formatINR(tier.prizePool)}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTA */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => startNewMatch()}
                  className="flex-1 sm:flex-none px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-[#060911] font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(245,158,11,0.3)] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Start Match · {currentArena.entryFee === 0 ? 'Free' : formatINR(currentArena.entryFee)}
                </button>
                <span className="text-xs text-slate-400 tabular-nums">
                  Active Theme: <strong className="text-slate-200 font-medium">{currentTheme.name}</strong>
                </span>
              </div>
            </div>
          </main>

          <footer className="text-center text-xs text-slate-500 pt-2 border-t border-white/5">
            TrueDeal Royal Carrom Pro · Virtual VIP chips for entertainment skill play · TRUEDEAL GLOBAL
          </footer>
        </div>
      )}

      {/* ACTIVE GAME ARENA */}
      {phase !== 'LOBBY' && (
        <div className="h-[100dvh] w-full flex flex-col justify-between px-2.5 sm:px-5 py-2 sm:py-3 max-w-[1160px] mx-auto overflow-hidden">
          {/* Compact Luxury Esports Top HUD */}
          <header className="flex items-center justify-between gap-2 sm:gap-4 shrink-0">
            {/* Player 1 Card */}
            <div
              className={`flex-1 max-w-[260px] px-3 py-2 rounded-xl border transition-all ${
                activePlayer === 'p1'
                  ? 'bg-[#101726]/95 border-amber-400/80 shadow-[0_0_24px_rgba(245,158,11,0.2)]'
                  : 'bg-[#0b101b]/80 border-white/10 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-white truncate">
                  {p1.name}
                </span>
                <span className="text-xs font-mono font-bold text-amber-300 tabular-nums shrink-0">
                  {p1.score} pts
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                <span>
                  {p1.assignedColor
                    ? p1.assignedColor === 'white'
                      ? 'White Ivory'
                      : 'Obsidian Black'
                    : 'Color Open'}
                </span>
                <span>{activePlayer === 'p1' ? 'Your Turn' : 'Waiting'}</span>
              </div>
              {renderMiniCoins(p1)}
            </div>

            {/* Center Queen Status & Stake Info */}
            <div className="hidden md:flex flex-col items-center justify-center shrink-0 px-3 text-center">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                <Crown className="w-3.5 h-3.5 text-rose-400" />
                <span>{queenStatusLabel}</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums font-mono">
                {currentArena.name} · {currentArena.prizePool > 0 ? `Pot ${formatINR(currentArena.prizePool)}` : 'Practice'}
              </div>
            </div>

            {/* Player 2 / AI Card */}
            <div
              className={`flex-1 max-w-[260px] px-3 py-2 rounded-xl border transition-all ${
                activePlayer === 'p2'
                  ? 'bg-[#101726]/95 border-amber-400/80 shadow-[0_0_24px_rgba(245,158,11,0.2)]'
                  : 'bg-[#0b101b]/80 border-white/10 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-white truncate">
                  {p2.name}
                </span>
                <span className="text-xs font-mono font-bold text-amber-300 tabular-nums shrink-0">
                  {p2.score} pts
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                <span>
                  {p2.assignedColor
                    ? p2.assignedColor === 'white'
                      ? 'White Ivory'
                      : 'Obsidian Black'
                    : 'Color Open'}
                </span>
                <span>
                  {activePlayer === 'p2' ? (p2.isAI ? 'AI Turn' : 'Player 2') : 'Waiting'}
                </span>
              </div>
              {renderMiniCoins(p2)}
            </div>

            {/* Right Quick Action Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setProfile((p) => ({ ...p, muted: !p.muted }))}
                aria-label={profile.muted ? 'Unmute audio' : 'Mute audio'}
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-200 cursor-pointer"
              >
                {profile.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setThemesOpen(true)}
                aria-label="Striker themes"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-amber-300 cursor-pointer"
              >
                <Palette className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setRulesOpen(true)}
                aria-label="Rules"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-200 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPhase((prev) => (prev === 'PAUSED' ? 'PLAYING' : 'PAUSED'))}
                aria-label="Pause menu"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-200 cursor-pointer"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Main Square Canvas Container (fits cleanly inside viewport) */}
          <div className="relative flex-1 min-h-0 flex items-center justify-center my-1.5">
            <div className="relative h-full max-h-[min(76dvh,740px)] max-w-full aspect-square flex items-center justify-center">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ touchAction: 'none' }}
                className={`w-full h-full block rounded-[22px] shadow-[0_24px_72px_rgba(0,0,0,0.88)] ${
                  activeIsHuman && !isMoving ? 'cursor-crosshair' : 'cursor-default'
                }`}
              />

              {/* Event Toast Banner (non-blocking above board center) */}
              {banner && (
                <div
                  key={banner.id}
                  className={`pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl border backdrop-blur-md shadow-xl text-center max-w-[90%] transition-all ${
                    banner.tone === 'crimson'
                      ? 'bg-rose-950/90 border-rose-400/60 text-rose-100'
                      : banner.tone === 'emerald'
                      ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-100'
                      : banner.tone === 'gold'
                      ? 'bg-[#1a1308]/92 border-amber-400/70 text-amber-100'
                      : 'bg-[#0f172a]/92 border-slate-500/50 text-slate-100'
                  }`}
                >
                  <div className="text-xs sm:text-sm font-bold tracking-wide whitespace-nowrap">
                    {banner.title}
                  </div>
                  {banner.subtitle && (
                    <div className="text-[11px] opacity-90 mt-0.5">{banner.subtitle}</div>
                  )}
                </div>
              )}

              {/* Pause Overlay */}
              {phase === 'PAUSED' && (
                <div className="absolute inset-0 bg-black/75 backdrop-blur-sm rounded-[22px] flex items-center justify-center p-4 z-20">
                  <div className="w-full max-w-xs bg-[#0c111d] border border-amber-500/35 rounded-2xl p-6 text-center space-y-3 shadow-2xl">
                    <h3
                      className="text-xl font-bold text-amber-300"
                      style={{ fontFamily: '"Cinzel", Georgia, serif' }}
                    >
                      Match Paused
                    </h3>
                    <button
                      type="button"
                      onClick={() => setPhase('PLAYING')}
                      className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#060911] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Resume Match
                    </button>
                    <button
                      type="button"
                      onClick={() => startNewMatch()}
                      className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Restart Match
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        matchTokenRef.current += 1;
                        if (aiThinkTimerRef.current) window.clearTimeout(aiThinkTimerRef.current);
                        setPhase('LOBBY');
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-medium text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Home className="w-4 h-4" />
                      Return to Lobby
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Precision Baseline Slider & Status Bar */}
          <footer className="shrink-0 flex flex-col items-center gap-1.5 pb-1">
            <div className="w-full max-w-[540px] flex items-center gap-3 px-4 py-2 rounded-xl bg-[#0b101b]/90 border border-amber-500/20">
              <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap shrink-0">
                Position
              </span>
              <input
                type="range"
                min={BASELINE_X_MIN}
                max={BASELINE_X_MAX}
                step={1}
                value={sliderX}
                disabled={!activeIsHuman || isMoving || phase !== 'PLAYING'}
                onChange={handleBaselineSliderChange}
                aria-label="Striker Baseline Position"
                className="flex-1 h-2 rounded-full appearance-none cursor-pointer disabled:opacity-40 accent-amber-400 bg-slate-800"
              />
              <span
                className={`text-[11px] font-mono tabular-nums font-semibold whitespace-nowrap shrink-0 min-w-[52px] text-right ${
                  powerHudPct > 78
                    ? 'text-rose-400'
                    : powerHudPct > 45
                    ? 'text-amber-300'
                    : overlapWarning
                    ? 'text-rose-400'
                    : 'text-emerald-400'
                }`}
              >
                {overlapWarning ? 'OVERLAP' : powerHudPct > 0 ? `${powerHudPct}%` : 'READY'}
              </span>
            </div>

            <div className="flex items-center justify-center gap-3 text-[11px] text-slate-400">
              <span className="md:hidden flex items-center gap-1 text-rose-300 font-medium">
                <Crown className="w-3 h-3" />
                {queenStatusLabel}
              </span>
              <span className="md:hidden" aria-hidden="true">·</span>
              <span className="truncate max-w-[85vw]">{shotHint}</span>
            </div>
          </footer>
        </div>
      )}

      {/* Modals & Drawers */}
      <RulesModal isOpen={rulesOpen} onClose={() => setRulesOpen(false)} />

      <ThemeDrawer
        isOpen={themesOpen}
        onClose={() => setThemesOpen(false)}
        selectedThemeId={profile.selectedTheme}
        unlockedThemes={profile.unlockedThemes}
        walletBalance={profile.balance}
        onSelectTheme={(id) => setProfile((p) => ({ ...p, selectedTheme: id }))}
        onUnlockTheme={handleUnlockTheme}
      />

      <VictoryModal
        summary={victorySummary}
        onRematch={() => startNewMatch()}
        onChangeMode={() => {
          setVictorySummary(null);
          setPhase('LOBBY');
        }}
      />

      {/* Quick trophy stats indicator for screen reader */}
      <span className="sr-only">
        <Trophy />
      </span>
    </div>
  );
}
