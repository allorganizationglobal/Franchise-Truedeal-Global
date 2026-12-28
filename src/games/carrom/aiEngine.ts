import {
  BASELINE_X_MAX,
  BASELINE_X_MIN,
  CENTER_X,
  CENTER_Y,
  COIN_RADIUS,
  P2_BASELINE_Y,
  PLAY_MAX,
  PLAY_MIN,
  POCKETS,
  STRIKER_RADIUS,
  computeShotPreview,
  isStrikerOverlapping
} from './physics';
import { AIDifficulty, AIMove, GameMode, Piece, PlayerColor, QueenState } from './types';

interface CandidateShot {
  move: AIMove;
  score: number;
}

/**
 * Evaluates whether the straight segment from (ax, ay) to (bx, by)
 * is unobstructed by any coin other than the excluded IDs.
 */
function isPathClear(
  pieces: Piece[],
  ax: number,
  ay: number,
  bx: number,
  by: number,
  clearanceRadius: number,
  ignoreIds: Set<string>
): number {
  const vx = bx - ax;
  const vy = by - ay;
  const segLenSq = vx * vx + vy * vy;
  if (segLenSq < 1) return 1;

  let penalty = 0;
  for (const p of pieces) {
    if (p.pocketed || p.pocketing || ignoreIds.has(p.id)) continue;
    const t = Math.max(0, Math.min(1, ((p.x - ax) * vx + (p.y - ay) * vy) / segLenSq));
    const px = ax + vx * t;
    const py = ay + vy * t;
    const dist = Math.hypot(p.x - px, p.y - py);
    const minReq = p.radius + clearanceRadius;
    if (dist < minReq) {
      return -1; // hard blocked
    }
    if (dist < minReq + 9) {
      penalty += 1;
    }
  }
  return penalty;
}

/**
 * Smart AI Move Planner for Easy / Pro / Grandmaster difficulties.
 * Scans legal baseline coordinates, evaluates direct pocket alignments, cut shots,
 * Queen cover priorities, cluster breakouts, and scratch safety.
 */
export function chooseAIMove(
  pieces: Piece[],
  assignedColor: PlayerColor | null,
  difficulty: AIDifficulty,
  mode: GameMode,
  queenState: QueenState,
  queenOwner: string | null,
  aiId: string
): AIMove {
  const striker = pieces.find((p) => p.kind === 'striker');
  if (!striker) {
    return {
      strikerX: CENTER_X,
      angle: Math.PI / 2,
      power: 0.72,
      targetCoinId: null,
      pocketId: null,
      reason: 'breakout'
    };
  }

  const baselineY = P2_BASELINE_Y;
  const liveCoins = pieces.filter((p) => p.kind !== 'striker' && !p.pocketed && !p.pocketing);

  // Target selection priority
  const ownCoins = assignedColor
    ? liveCoins.filter((c) => c.kind === assignedColor)
    : liveCoins.filter((c) => c.kind === 'white' || c.kind === 'black');
  const queen = liveCoins.find((c) => c.kind === 'queen') || null;
  const mustCoverQueen =
    mode === 'classic' && queenState === 'needs_cover' && queenOwner === aiId;

  const targetCoins: Piece[] = [];
  if (queen && (mode === 'carrom_pool' || !mustCoverQueen)) {
    // Allow going for Queen once assigned color has at least 1 coin left (official classic rule)
    if (ownCoins.length >= 1) targetCoins.push(queen);
  }
  targetCoins.push(...ownCoins);

  // Sample legal X coordinates across AI baseline
  const sampleStep = difficulty === 'grandmaster' ? 12 : difficulty === 'pro' ? 18 : 30;
  const legalXs: number[] = [];
  for (let x = BASELINE_X_MIN; x <= BASELINE_X_MAX; x += sampleStep) {
    if (!isStrikerOverlapping(pieces, x, baselineY)) {
      legalXs.push(x);
    }
  }
  if (legalXs.length === 0) legalXs.push(CENTER_X);

  const candidates: CandidateShot[] = [];
  const ignoreBase = new Set<string>(['striker']);

  // Check if opening break shot (all or almost all coins packed tightly)
  const isBreakShot = liveCoins.length >= 18;
  if (isBreakShot) {
    const breakX =
      difficulty === 'grandmaster'
        ? CENTER_X + (Math.random() > 0.5 ? 58 : -58)
        : CENTER_X + (Math.random() - 0.5) * 90;
    const clampedX = Math.max(BASELINE_X_MIN, Math.min(BASELINE_X_MAX, breakX));
    const dx = CENTER_X - clampedX;
    const dy = CENTER_Y - baselineY;
    return {
      strikerX: clampedX,
      angle: Math.atan2(dy, dx),
      power: difficulty === 'easy' ? 0.86 : 0.98,
      targetCoinId: queen ? queen.id : null,
      pocketId: null,
      reason: 'breakout'
    };
  }

  const maxCutCos = difficulty === 'grandmaster' ? 0.36 : difficulty === 'pro' ? 0.48 : 0.62;

  for (const coin of targetCoins) {
    for (const pocket of POCKETS) {
      const toPocketX = pocket.x - coin.x;
      const toPocketY = pocket.y - coin.y;
      const distCoinToPocket = Math.hypot(toPocketX, toPocketY);
      if (distCoinToPocket < 6) continue;

      const uX = toPocketX / distCoinToPocket;
      const uY = toPocketY / distCoinToPocket;

      // Exact ghost-ball position behind the coin
      const ghostX = coin.x - uX * (STRIKER_RADIUS + COIN_RADIUS);
      const ghostY = coin.y - uY * (STRIKER_RADIUS + COIN_RADIUS);

      // Ignore ghost balls outside playfield
      if (
        ghostX < PLAY_MIN + STRIKER_RADIUS * 0.9 ||
        ghostX > PLAY_MAX - STRIKER_RADIUS * 0.9 ||
        ghostY < PLAY_MIN + STRIKER_RADIUS * 0.9 ||
        ghostY > PLAY_MAX - STRIKER_RADIUS * 0.9
      ) {
        continue;
      }

      const ignoreIds = new Set(ignoreBase);
      ignoreIds.add(coin.id);

      const coinToPocketClear = isPathClear(
        pieces,
        coin.x,
        coin.y,
        pocket.x,
        pocket.y,
        COIN_RADIUS * 0.96,
        ignoreIds
      );
      if (coinToPocketClear < 0) continue;

      for (const sx of legalXs) {
        const toGhostX = ghostX - sx;
        const toGhostY = ghostY - baselineY;
        const distStrikerToGhost = Math.hypot(toGhostX, toGhostY);
        if (distStrikerToGhost < 24) continue;

        const dX = toGhostX / distStrikerToGhost;
        const dY = toGhostY / distStrikerToGhost;

        // Cut angle cosine between striker shot direction and coin→pocket direction
        const cutCos = dX * uX + dY * uY;
        if (cutCos < maxCutCos) continue;

        // Avoid shooting backward straight into the top wall / own baseline
        if (dY < -0.22 && distStrikerToGhost < 90) continue;

        const strikerToGhostClear = isPathClear(
          pieces,
          sx,
          baselineY,
          ghostX,
          ghostY,
          STRIKER_RADIUS * 0.94,
          ignoreIds
        );
        if (strikerToGhostClear < 0) continue;

        const shotAngle = Math.atan2(dY, dX);
        // Scale power smartly by distance and cut cosine
        const neededEnergy = (distStrikerToGhost * 0.72 + distCoinToPocket * 1.15) / (cutCos * 650);
        const power = Math.max(0.36, Math.min(0.95, neededEnergy + 0.14));

        // Scoring heuristic
        let score = 100;
        score += cutCos * 65; // strongly prefer straight shots
        score -= (distCoinToPocket / 600) * 28;
        score -= (distStrikerToGhost / 600) * 16;
        score -= (coinToPocketClear + strikerToGhostClear) * 14;

        // Bonus for Queen or Queen cover
        const isQueenShot = coin.kind === 'queen';
        if (isQueenShot) {
          score += mode === 'carrom_pool' ? 42 : ownCoins.length <= 2 ? 48 : 26;
        }
        if (mustCoverQueen && coin.kind === assignedColor) {
          score += 55;
        }
        // Prefer bottom pockets slightly (closer travel direction for AI firing from top)
        if (pocket.id === 2 || pocket.id === 3) {
          score += 8;
        }

        // Light scratch-risk check for Pro / Grandmaster
        if (difficulty !== 'easy') {
          const fakeStriker: Piece = { ...striker, x: sx, y: baselineY };
          const preview = computeShotPreview(pieces, fakeStriker, shotAngle, power, true, false);
          if (preview.firstHitPieceId !== coin.id) {
            score -= 80;
          } else {
            for (const pck of POCKETS) {
              const postDist = Math.hypot(
                preview.ghostX + preview.strikerPostX * 140 - pck.x,
                preview.ghostY + preview.strikerPostY * 140 - pck.y
              );
              if (postDist < 34) {
                score -= difficulty === 'grandmaster' ? 50 : 25;
              }
            }
          }
        }

        candidates.push({
          score,
          move: {
            strikerX: sx,
            angle: shotAngle,
            power,
            targetCoinId: coin.id,
            pocketId: pocket.id,
            reason: isQueenShot
              ? 'queen'
              : mustCoverQueen
              ? 'queen_cover'
              : cutCos > 0.85
              ? 'direct_pot'
              : 'cut_pot'
          }
        });
      }
    }
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.score - a.score);
    const pickPool =
      difficulty === 'grandmaster'
        ? 1
        : difficulty === 'pro'
        ? Math.min(3, candidates.length)
        : Math.min(6, candidates.length);
    const chosen = candidates[Math.floor(Math.random() * pickPool)].move;

    // Human-like jitter calibrated by difficulty
    const angleJitter =
      difficulty === 'grandmaster' ? 0.008 : difficulty === 'pro' ? 0.024 : 0.068;
    const powerJitter =
      difficulty === 'grandmaster' ? 0.025 : difficulty === 'pro' ? 0.06 : 0.14;

    return {
      ...chosen,
      angle: chosen.angle + (Math.random() - 0.5) * angleJitter,
      power: Math.max(0.28, Math.min(0.98, chosen.power + (Math.random() - 0.5) * powerJitter))
    };
  }

  // Fallback: smart cluster breakout aimed toward densest own coin
  const fallbackTarget = targetCoins[0] || liveCoins[0];
  const sx = legalXs[Math.floor(legalXs.length / 2)];
  const dx = (fallbackTarget ? fallbackTarget.x : CENTER_X) - sx;
  const dy = (fallbackTarget ? fallbackTarget.y : CENTER_Y) - baselineY;
  return {
    strikerX: sx,
    angle: Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.06,
    power: 0.72 + Math.random() * 0.2,
    targetCoinId: fallbackTarget ? fallbackTarget.id : null,
    pocketId: null,
    reason: 'breakout'
  };
}
