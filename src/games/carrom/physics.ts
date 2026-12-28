import { Piece, PlayerId, ShotPreview, Vec2 } from './types';

// Official proportional board geometry (virtual 800×800 canvas)
export const BOARD_SIZE = 800;
export const FRAME_WIDTH = 62;
export const PLAY_MIN = FRAME_WIDTH; // 62
export const PLAY_MAX = BOARD_SIZE - FRAME_WIDTH; // 738
export const PLAY_SIZE = PLAY_MAX - PLAY_MIN; // 676
export const CENTER_X = BOARD_SIZE / 2; // 400
export const CENTER_Y = BOARD_SIZE / 2; // 400

// Piece & pocket dimensions
export const COIN_RADIUS = 16.5;
export const STRIKER_RADIUS = 22.0;
export const COIN_MASS = 1.0;
export const STRIKER_MASS = 2.2; // Official ~15g striker vs ~5.5g carrom men feel

export const POCKET_RADIUS = 29;
export const POCKET_CAPTURE_RADIUS = 26.5; // Center cross distance for smooth pocket suction
export const POCKET_OFFSET = 26;

export interface Pocket {
  id: number;
  x: number;
  y: number;
  name: string;
}

export const POCKETS: Pocket[] = [
  { id: 0, x: PLAY_MIN + POCKET_OFFSET, y: PLAY_MIN + POCKET_OFFSET, name: 'Top-Left' },
  { id: 1, x: PLAY_MAX - POCKET_OFFSET, y: PLAY_MIN + POCKET_OFFSET, name: 'Top-Right' },
  { id: 2, x: PLAY_MIN + POCKET_OFFSET, y: PLAY_MAX - POCKET_OFFSET, name: 'Bottom-Left' },
  { id: 3, x: PLAY_MAX - POCKET_OFFSET, y: PLAY_MAX - POCKET_OFFSET, name: 'Bottom-Right' }
];

// Official tournament baselines
export const BASELINE_INSET = 108;
export const BASELINE_END_INSET = 124; // from inner wall
export const BASELINE_X_MIN = PLAY_MIN + BASELINE_END_INSET; // 186
export const BASELINE_X_MAX = PLAY_MAX - BASELINE_END_INSET; // 614
export const BASELINE_HALF_SPAN = 18; // half height between double baseline lines
export const P1_BASELINE_Y = PLAY_MAX - BASELINE_INSET; // 630 (bottom)
export const P2_BASELINE_Y = PLAY_MIN + BASELINE_INSET; // 170 (top)

// Central mandala rack dimensions (sized precisely for 19-coin hex cluster)
export const OUTER_RACK_RADIUS = 92; // encircles the 5-coin-diameter hex rack snugly
export const INNER_RACK_RADIUS = 19.5; // exactly frames the Red Queen

// Physics constants
export const PHYSICS_SUBSTEPS = 8;
export const CUSHION_RESTITUTION = 0.82;
export const COIN_RESTITUTION = 0.88;
export const STRIKER_COIN_RESTITUTION = 0.9;
export const MAX_SHOT_SPEED = 1580; // px/s in virtual board coords
export const MIN_SHOT_SPEED = 160;
export const STOP_SPEED_THRESHOLD = 9.0;
export const MAX_DRAG_DISTANCE = 155;
export const CANCEL_DRAG_RADIUS = STRIKER_RADIUS * 1.15;

export interface PhysicsEvents {
  coinHits: Array<{ intensity: number; isHeavy: boolean; x: number; y: number }>;
  wallHits: Array<{ intensity: number; x: number; y: number }>;
  pocketed: Array<{ piece: Piece; pocket: Pocket }>;
}

/**
 * Generates the official 19-coin hexagonal center rack:
 * 1 Crimson-Gold Queen dead center + 6 alternating inner ring + 12 tournament outer star ring.
 */
export function createInitialPieces(): Piece[] {
  const pieces: Piece[] = [];
  const d = COIN_RADIUS * 2.025; // tight authentic rack spacing with zero overlap jitter

  // Center Queen
  pieces.push(makePiece('queen', 'queen', CENTER_X, CENTER_Y, COIN_RADIUS, COIN_MASS));

  // Ring 1: 6 coins (alternating White/Black starting at -90° so white points toward both baselines)
  for (let i = 0; i < 6; i++) {
    const angle = (-90 + i * 60) * (Math.PI / 180);
    const kind = i % 2 === 0 ? 'white' : 'black';
    pieces.push(
      makePiece(
        `${kind}_r1_${i}`,
        kind,
        CENTER_X + Math.cos(angle) * d,
        CENTER_Y + Math.sin(angle) * d,
        COIN_RADIUS,
        COIN_MASS
      )
    );
  }

  // Ring 2: 12 coins — authentic star pattern: 6 radial whites at vertices, 6 blacks on edges
  const ring2OuterDist = d * 2;
  const ring2MidDist = d * Math.sqrt(3);
  let wCount = 3;
  let bCount = 3;
  for (let i = 0; i < 6; i++) {
    // Vertex coin (White) aligned along each 60° arm from center
    const vAngle = (-90 + i * 60) * (Math.PI / 180);
    pieces.push(
      makePiece(
        `white_r2_${wCount++}`,
        'white',
        CENTER_X + Math.cos(vAngle) * ring2OuterDist,
        CENTER_Y + Math.sin(vAngle) * ring2OuterDist,
        COIN_RADIUS,
        COIN_MASS
      )
    );
    // Mid-edge coin (Black) halfway between adjacent vertices
    const mAngle = (-60 + i * 60) * (Math.PI / 180);
    pieces.push(
      makePiece(
        `black_r2_${bCount++}`,
        'black',
        CENTER_X + Math.cos(mAngle) * ring2MidDist,
        CENTER_Y + Math.sin(mAngle) * ring2MidDist,
        COIN_RADIUS,
        COIN_MASS
      )
    );
  }

  // Striker (starts on P1 bottom baseline)
  pieces.push(
    makePiece('striker', 'striker', CENTER_X, P1_BASELINE_Y, STRIKER_RADIUS, STRIKER_MASS)
  );

  return pieces;
}

function makePiece(
  id: string,
  kind: Piece['kind'],
  x: number,
  y: number,
  radius: number,
  mass: number
): Piece {
  return {
    id,
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    radius,
    mass,
    rotation: 0,
    angularVelocity: 0,
    pocketed: false,
    pocketing: false,
    pocketId: null,
    pocketProgress: 0,
    pocketStartX: x,
    pocketStartY: y,
    scale: 1,
    opacity: 1,
    flash: 0
  };
}

export function getBaselineY(playerId: PlayerId): number {
  return playerId === 'p1' ? P1_BASELINE_Y : P2_BASELINE_Y;
}

export function clampStrikerX(x: number): number {
  return Math.max(BASELINE_X_MIN, Math.min(BASELINE_X_MAX, x));
}

/** Check if striker at (x, baselineY) overlaps any non-pocketed coin */
export function isStrikerOverlapping(pieces: Piece[], x: number, y: number): boolean {
  for (const p of pieces) {
    if (p.kind === 'striker' || p.pocketed || p.pocketing) continue;
    const dx = p.x - x;
    const dy = p.y - y;
    const minDist = STRIKER_RADIUS + p.radius - 0.5;
    if (dx * dx + dy * dy < minDist * minDist) return true;
  }
  return false;
}

/** Check whether ANY legal non-overlapping gap exists on the baseline (official Carrom rule) */
export function findNearestLegalStrikerX(
  pieces: Piece[],
  preferredX: number,
  baselineY: number
): { x: number; hasLegalGap: boolean } {
  const clamped = clampStrikerX(preferredX);
  if (!isStrikerOverlapping(pieces, clamped, baselineY)) {
    return { x: clamped, hasLegalGap: true };
  }

  // Search outward in 2px increments
  for (let offset = 2; offset <= BASELINE_X_MAX - BASELINE_X_MIN; offset += 2) {
    const right = clamped + offset;
    if (right <= BASELINE_X_MAX && !isStrikerOverlapping(pieces, right, baselineY)) {
      return { x: right, hasLegalGap: true };
    }
    const left = clamped - offset;
    if (left >= BASELINE_X_MIN && !isStrikerOverlapping(pieces, left, baselineY)) {
      return { x: left, hasLegalGap: true };
    }
  }
  // Entire baseline is blocked: official rules permit shooting from current position
  return { x: clamped, hasLegalGap: false };
}

export function hasAnyLegalBaselineGap(pieces: Piece[], baselineY: number): boolean {
  for (let x = BASELINE_X_MIN; x <= BASELINE_X_MAX; x += 4) {
    if (!isStrikerOverlapping(pieces, x, baselineY)) return true;
  }
  return false;
}

/** Find closest open center-circle coordinate for returning Queen or foul penalty coin */
export function findCenterReturnPosition(pieces: Piece[], preferTowardPlayer?: PlayerId): Vec2 {
  const radiusNeeded = COIN_RADIUS * 2.08;
  const isClear = (x: number, y: number): boolean => {
    if (
      x < PLAY_MIN + COIN_RADIUS + 4 ||
      x > PLAY_MAX - COIN_RADIUS - 4 ||
      y < PLAY_MIN + COIN_RADIUS + 4 ||
      y > PLAY_MAX - COIN_RADIUS - 4
    ) {
      return false;
    }
    for (const p of pieces) {
      if (p.kind === 'striker' || p.pocketed || p.pocketing) continue;
      const dx = p.x - x;
      const dy = p.y - y;
      if (dx * dx + dy * dy < radiusNeeded * radiusNeeded) return false;
    }
    return true;
  };

  if (isClear(CENTER_X, CENTER_Y)) {
    return { x: CENTER_X, y: CENTER_Y };
  }

  const startAngle = preferTowardPlayer === 'p1' ? Math.PI / 2 : -Math.PI / 2;
  for (let ring = 1; ring <= 14; ring++) {
    const r = ring * 10;
    const steps = Math.max(12, Math.floor(r * 0.45));
    for (let s = 0; s < steps; s++) {
      const a = startAngle + (s / steps) * Math.PI * 2;
      const tx = CENTER_X + Math.cos(a) * r;
      const ty = CENTER_Y + Math.sin(a) * r;
      if (isClear(tx, ty)) {
        return { x: tx, y: ty };
      }
    }
  }
  return { x: CENTER_X, y: CENTER_Y };
}

/**
 * Advances simulation with 8 sub-steps per frame (`dt / 8`).
 * Zero tunneling, authentic mass transfer, powdered-plywood friction curve,
 * cushion restitution = 0.82, and smooth pocket spiral suction.
 */
export function stepPhysics(pieces: Piece[], dtRaw: number): PhysicsEvents {
  const events: PhysicsEvents = {
    coinHits: [],
    wallHits: [],
    pocketed: []
  };

  const dt = Math.min(0.033, Math.max(0.001, dtRaw));
  const subDt = dt / PHYSICS_SUBSTEPS;

  // Update visual flash decay and spiral pocketing animations once per frame
  for (const p of pieces) {
    if (p.flash > 0) {
      p.flash = Math.max(0, p.flash - dt * 4.5);
    }
    if (p.pocketing && p.pocketId !== null) {
      const pocket = POCKETS[p.pocketId];
      p.pocketProgress = Math.min(1, p.pocketProgress + dt * 4.2);
      const t = p.pocketProgress;
      const ease = 1 - Math.pow(1 - t, 3);
      const swirlAngle = ease * Math.PI * 1.4;
      const dx = p.pocketStartX - pocket.x;
      const dy = p.pocketStartY - pocket.y;
      const dist = Math.hypot(dx, dy) * (1 - ease);
      const baseAngle = Math.atan2(dy, dx) + swirlAngle;

      p.x = pocket.x + Math.cos(baseAngle) * dist;
      p.y = pocket.y + Math.sin(baseAngle) * dist;
      p.scale = Math.max(0.18, 1 - ease * 0.82);
      p.opacity = Math.max(0, 1 - Math.pow(t, 1.8));
      p.rotation += dt * 11;

      if (p.pocketProgress >= 1) {
        p.pocketing = false;
        p.pocketed = true;
        p.vx = 0;
        p.vy = 0;
        p.scale = 1;
        p.opacity = 1;
      }
    }
  }

  const activePieces = pieces.filter((p) => !p.pocketed && !p.pocketing);

  for (let step = 0; step < PHYSICS_SUBSTEPS; step++) {
    // 1. Integrate position & apply powdered plywood friction curve
    for (const p of activePieces) {
      if (p.pocketing || p.pocketed) continue;
      p.x += p.vx * subDt;
      p.y += p.vy * subDt;
      p.rotation += p.angularVelocity * subDt;

      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 0.0001) {
        // Authentic boric-powdered English birch glide curve:
        // Low kinetic drag at high speeds, crisp progressive settle near rest.
        const linearDrag = speed > 420 ? 185 : speed > 140 ? 255 : 340;
        const viscousDrag = 0.62;
        const decel = (linearDrag + speed * viscousDrag) * subDt;
        const nextSpeed = Math.max(0, speed - decel);

        if (nextSpeed <= STOP_SPEED_THRESHOLD && speed < 32) {
          p.vx = 0;
          p.vy = 0;
          p.angularVelocity = 0;
        } else {
          const factor = nextSpeed / speed;
          p.vx *= factor;
          p.vy *= factor;
          p.angularVelocity *= Math.pow(0.25, subDt);
        }
      }
    }

    // 2. Check pocket capture / suction before hard wall bounce
    for (const p of activePieces) {
      if (p.pocketing || p.pocketed) continue;
      for (const pocket of POCKETS) {
        const dx = pocket.x - p.x;
        const dy = pocket.y - p.y;
        const dist = Math.hypot(dx, dy);

        // Gentle bevel lip gravity pull when piece hangs over pocket edge
        if (dist < POCKET_RADIUS * 1.18 && dist > POCKET_CAPTURE_RADIUS) {
          const pull = (1 - dist / (POCKET_RADIUS * 1.18)) * 520 * subDt;
          const nx = dx / (dist || 1);
          const ny = dy / (dist || 1);
          p.vx += nx * pull;
          p.vy += ny * pull;
        }

        // Capture condition: slightly tighter for the larger striker (authentic feel)
        const captureR =
          p.kind === 'striker' ? POCKET_CAPTURE_RADIUS * 0.96 : POCKET_CAPTURE_RADIUS * 1.05;
        if (dist <= captureR) {
          p.pocketing = true;
          p.pocketId = pocket.id;
          p.pocketProgress = 0;
          p.pocketStartX = p.x;
          p.pocketStartY = p.y;
          p.vx = 0;
          p.vy = 0;
          events.pocketed.push({ piece: p, pocket });
          break;
        }
      }
    }

    // 3. Cushion wall collisions (restitution = 0.82)
    for (const p of activePieces) {
      if (p.pocketing || p.pocketed) continue;
      // Skip wall bounce inside the corner pocket mouth opening
      let inPocketMouth = false;
      for (const pocket of POCKETS) {
        if (Math.hypot(p.x - pocket.x, p.y - pocket.y) < POCKET_RADIUS * 1.12) {
          inPocketMouth = true;
          break;
        }
      }
      if (inPocketMouth) {
        // Still clamp hard outer corner behind pocket so nothing escapes board frame
        const hardMin = PLAY_MIN + p.radius * 0.3;
        const hardMax = PLAY_MAX - p.radius * 0.3;
        if (p.x < hardMin) { p.x = hardMin; p.vx = Math.abs(p.vx) * 0.35; }
        if (p.x > hardMax) { p.x = hardMax; p.vx = -Math.abs(p.vx) * 0.35; }
        if (p.y < hardMin) { p.y = hardMin; p.vy = Math.abs(p.vy) * 0.35; }
        if (p.y > hardMax) { p.y = hardMax; p.vy = -Math.abs(p.vy) * 0.35; }
        continue;
      }

      const minX = PLAY_MIN + p.radius;
      const maxX = PLAY_MAX - p.radius;
      const minY = PLAY_MIN + p.radius;
      const maxY = PLAY_MAX - p.radius;

      if (p.x < minX) {
        p.x = minX;
        const impact = Math.abs(p.vx);
        p.vx = impact * CUSHION_RESTITUTION;
        p.angularVelocity += p.vy * 0.012;
        if (impact > 45) {
          p.flash = Math.max(p.flash, Math.min(0.6, impact / 900));
          events.wallHits.push({ intensity: Math.min(1, impact / 950), x: PLAY_MIN, y: p.y });
        }
      } else if (p.x > maxX) {
        p.x = maxX;
        const impact = Math.abs(p.vx);
        p.vx = -impact * CUSHION_RESTITUTION;
        p.angularVelocity -= p.vy * 0.012;
        if (impact > 45) {
          p.flash = Math.max(p.flash, Math.min(0.6, impact / 900));
          events.wallHits.push({ intensity: Math.min(1, impact / 950), x: PLAY_MAX, y: p.y });
        }
      }

      if (p.y < minY) {
        p.y = minY;
        const impact = Math.abs(p.vy);
        p.vy = impact * CUSHION_RESTITUTION;
        p.angularVelocity -= p.vx * 0.012;
        if (impact > 45) {
          p.flash = Math.max(p.flash, Math.min(0.6, impact / 900));
          events.wallHits.push({ intensity: Math.min(1, impact / 950), x: p.x, y: PLAY_MIN });
        }
      } else if (p.y > maxY) {
        p.y = maxY;
        const impact = Math.abs(p.vy);
        p.vy = -impact * CUSHION_RESTITUTION;
        p.angularVelocity += p.vx * 0.012;
        if (impact > 45) {
          p.flash = Math.max(p.flash, Math.min(0.6, impact / 900));
          events.wallHits.push({ intensity: Math.min(1, impact / 950), x: p.x, y: PLAY_MAX });
        }
      }
    }

    // 4. Circle-to-circle elastic impulse resolution with overlap separation
    const len = activePieces.length;
    for (let i = 0; i < len; i++) {
      const a = activePieces[i];
      if (a.pocketing || a.pocketed) continue;

      for (let j = i + 1; j < len; j++) {
        const b = activePieces[j];
        if (b.pocketing || b.pocketed) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;

        if (distSq >= minDist * minDist || distSq === 0) continue;

        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minDist - dist;

        const invMassA = 1 / a.mass;
        const invMassB = 1 / b.mass;
        const invMassSum = invMassA + invMassB;

        // Positional correction (inverse-mass weighted)
        const corrX = (overlap / invMassSum) * nx;
        const corrY = (overlap / invMassSum) * ny;
        a.x -= corrX * invMassA;
        a.y -= corrY * invMassA;
        b.x += corrX * invMassB;
        b.y += corrY * invMassB;

        // Relative velocity along contact normal
        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const velAlongNormal = rvx * nx + rvy * ny;

        if (velAlongNormal > 0) continue;

        const isHeavy = a.kind === 'striker' || b.kind === 'striker';
        const restitution = isHeavy ? STRIKER_COIN_RESTITUTION : COIN_RESTITUTION;

        const impulseScalar = (-(1 + restitution) * velAlongNormal) / invMassSum;
        const impulseX = impulseScalar * nx;
        const impulseY = impulseScalar * ny;

        a.vx -= impulseX * invMassA;
        a.vy -= impulseY * invMassA;
        b.vx += impulseX * invMassB;
        b.vy += impulseY * invMassB;

        // Subtle tangential friction spin transfer
        const tx = -ny;
        const ty = nx;
        const vt = rvx * tx + rvy * ty;
        const tangentImpulse = (-vt * 0.08) / invMassSum;
        a.angularVelocity -= tangentImpulse * 0.03;
        b.angularVelocity += tangentImpulse * 0.03;

        const impactSpeed = Math.abs(velAlongNormal);
        if (impactSpeed > 28) {
          const intensity = Math.min(1, impactSpeed / 1000);
          a.flash = Math.max(a.flash, intensity * 0.85);
          b.flash = Math.max(b.flash, intensity * 0.85);
          events.coinHits.push({
            intensity,
            isHeavy,
            x: a.x + nx * a.radius,
            y: a.y + ny * a.radius
          });
        }
      }
    }
  }

  return events;
}

export function areAllPiecesStopped(pieces: Piece[]): boolean {
  for (const p of pieces) {
    if (p.pocketing) return false;
    if (p.pocketed) continue;
    if (Math.hypot(p.vx, p.vy) > STOP_SPEED_THRESHOLD) return false;
  }
  return true;
}

/**
 * Analytic swept circle-vs-circle & wall raycast to draw crisp dotted sightline,
 * ghost-ball contact ring, and predicted target-coin deflection vector.
 */
export function computeShotPreview(
  pieces: Piece[],
  striker: Piece,
  aimAngle: number,
  power: number,
  valid: boolean,
  cancelled: boolean
): ShotPreview {
  const dirX = Math.cos(aimAngle);
  const dirY = Math.sin(aimAngle);

  let closestT = Infinity;
  let firstHit: Piece | null = null;
  let hitWall = false;

  // Distance to inner playfield wall
  const minX = PLAY_MIN + striker.radius;
  const maxX = PLAY_MAX - striker.radius;
  const minY = PLAY_MIN + striker.radius;
  const maxY = PLAY_MAX - striker.radius;

  if (dirX > 1e-6) {
    const t = (maxX - striker.x) / dirX;
    if (t > 0 && t < closestT) {
      closestT = t;
      hitWall = true;
    }
  } else if (dirX < -1e-6) {
    const t = (minX - striker.x) / dirX;
    if (t > 0 && t < closestT) {
      closestT = t;
      hitWall = true;
    }
  }

  if (dirY > 1e-6) {
    const t = (maxY - striker.y) / dirY;
    if (t > 0 && t < closestT) {
      closestT = t;
      hitWall = true;
    }
  } else if (dirY < -1e-6) {
    const t = (minY - striker.y) / dirY;
    if (t > 0 && t < closestT) {
      closestT = t;
      hitWall = true;
    }
  }

  // Swept circle vs every live coin
  for (const p of pieces) {
    if (p.kind === 'striker' || p.pocketed || p.pocketing) continue;
    const sumR = striker.radius + p.radius;
    const ocX = striker.x - p.x;
    const ocY = striker.y - p.y;
    const b = 2 * (ocX * dirX + ocY * dirY);
    const c = ocX * ocX + ocY * ocY - sumR * sumR;
    const disc = b * b - 4 * c;
    if (disc >= 0) {
      const t = (-b - Math.sqrt(disc)) / 2;
      if (t >= 0.5 && t < closestT) {
        closestT = t;
        firstHit = p;
        hitWall = false;
      }
    }
  }

  if (!Number.isFinite(closestT)) {
    closestT = 260;
  }

  const ghostX = striker.x + dirX * closestT;
  const ghostY = striker.y + dirY * closestT;

  let deflectDirX = 0;
  let deflectDirY = 0;
  let strikerPostX = 0;
  let strikerPostY = 0;

  if (firstHit) {
    const nx = firstHit.x - ghostX;
    const ny = firstHit.y - ghostY;
    const len = Math.hypot(nx, ny) || 1;
    deflectDirX = nx / len;
    deflectDirY = ny / len;

    // Striker post-collision approximate deflection direction (tangential with mass carry)
    const dot = dirX * deflectDirX + dirY * deflectDirY;
    const carry = (STRIKER_MASS - COIN_MASS) / (STRIKER_MASS + COIN_MASS);
    const rx = dirX - (1 - carry) * dot * deflectDirX;
    const ry = dirY - (1 - carry) * dot * deflectDirY;
    const rLen = Math.hypot(rx, ry) || 1;
    strikerPostX = rx / rLen;
    strikerPostY = ry / rLen;
  } else if (hitWall) {
    const nearLeft = Math.abs(ghostX - minX) < 1.5;
    const nearRight = Math.abs(ghostX - maxX) < 1.5;
    deflectDirX = nearLeft || nearRight ? -dirX : dirX;
    deflectDirY = nearLeft || nearRight ? dirY : -dirY;
  }

  return {
    aimAngle,
    power,
    valid,
    cancelled,
    firstHitPieceId: firstHit ? firstHit.id : null,
    ghostX,
    ghostY,
    hitDistance: closestT,
    deflectDirX,
    deflectDirY,
    strikerPostX,
    strikerPostY,
    hitWall
  };
}
