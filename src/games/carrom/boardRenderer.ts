import {
  BASELINE_HALF_SPAN,
  BASELINE_X_MAX,
  BASELINE_X_MIN,
  BOARD_SIZE,
  CENTER_X,
  CENTER_Y,
  FRAME_WIDTH,
  INNER_RACK_RADIUS,
  OUTER_RACK_RADIUS,
  P1_BASELINE_Y,
  P2_BASELINE_Y,
  PLAY_MAX,
  PLAY_MIN,
  PLAY_SIZE,
  POCKET_RADIUS,
  POCKETS
} from './physics';
import {
  FloatingCallout,
  Particle,
  Piece,
  PlayerId,
  ShotPreview,
  StrikerTheme
} from './types';

// Deterministic pseudo-random helper so wood grain never flickers
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface BoardPalette {
  surfaceCenter: string;
  surfaceMid: string;
  surfaceEdge: string;
  grainColor: string;
  powderGlow: string;
  inkMain: string;
  inkAccent: string;
  crimson: string;
  cushionDark: string;
  cushionHighlight: string;
}

function getBoardPalette(tint: StrikerTheme['boardTint']): BoardPalette {
  switch (tint) {
    case 'emerald_baize':
      return {
        surfaceCenter: '#e9e4d3',
        surfaceMid: '#ddd6bf',
        surfaceEdge: '#c8bea1',
        grainColor: 'rgba(112, 96, 66, 0.085)',
        powderGlow: 'rgba(255, 253, 245, 0.28)',
        inkMain: '#122620',
        inkAccent: '#0f5132',
        crimson: '#b91c1c',
        cushionDark: '#0b1c17',
        cushionHighlight: '#1f4236'
      };
    case 'obsidian_walnut':
      return {
        surfaceCenter: '#e6dcc8',
        surfaceMid: '#d5c6ac',
        surfaceEdge: '#bfa989',
        grainColor: 'rgba(72, 54, 38, 0.1)',
        powderGlow: 'rgba(255, 249, 235, 0.22)',
        inkMain: '#16161d',
        inkAccent: '#8a6220',
        crimson: '#991b1b',
        cushionDark: '#120e10',
        cushionHighlight: '#2c2227'
      };
    case 'classic_maple':
      return {
        surfaceCenter: '#f3e7cf',
        surfaceMid: '#e8d5b3',
        surfaceEdge: '#d4ba90',
        grainColor: 'rgba(138, 102, 56, 0.085)',
        powderGlow: 'rgba(255, 255, 250, 0.28)',
        inkMain: '#1f1612',
        inkAccent: '#8c2323',
        crimson: '#c81e1e',
        cushionDark: '#23130d',
        cushionHighlight: '#472518'
      };
    case 'birch_royal':
    default:
      return {
        surfaceCenter: '#efe3c8',
        surfaceMid: '#e2d0ad',
        surfaceEdge: '#cca97c',
        grainColor: 'rgba(122, 85, 42, 0.09)',
        powderGlow: 'rgba(255, 252, 240, 0.3)',
        inkMain: '#1b1411',
        inkAccent: '#7f1d1d',
        crimson: '#be123c',
        cushionDark: '#1f100c',
        cushionHighlight: '#45241b'
      };
  }
}

export class CarromBoardRenderer {
  private cachedBoardCanvas: HTMLCanvasElement | null = null;
  private cachedThemeKey: string | null = null;

  public invalidateCache(): void {
    this.cachedThemeKey = null;
    this.cachedBoardCanvas = null;
  }

  private ensureBoardCache(theme: StrikerTheme): HTMLCanvasElement {
    const key = `${theme.id}_${theme.boardTint}`;
    if (this.cachedBoardCanvas && this.cachedThemeKey === key) {
      return this.cachedBoardCanvas;
    }

    const scale = 2; // Crisp 1600×1600 offscreen texture
    const off = document.createElement('canvas');
    off.width = BOARD_SIZE * scale;
    off.height = BOARD_SIZE * scale;
    const ctx = off.getContext('2d');
    if (!ctx) return off;

    ctx.scale(scale, scale);
    this.drawStaticBoard(ctx, theme);

    this.cachedBoardCanvas = off;
    this.cachedThemeKey = key;
    return off;
  }

  private drawStaticBoard(ctx: CanvasRenderingContext2D, theme: StrikerTheme): void {
    const pal = getBoardPalette(theme.boardTint);
    const rand = mulberry32(202609);

    // 1. Outer ambient beveled rosewood frame base
    const cornerR = 26;
    ctx.save();
    roundRectPath(ctx, 2, 2, BOARD_SIZE - 4, BOARD_SIZE - 4, cornerR);
    ctx.fillStyle = theme.frameColor;
    ctx.fill();

    // Rosewood frame 4 mitered bevel rails with wood-grain gradient
    const drawRail = (points: Array<[number, number]>, gradStart: [number, number], gradEnd: [number, number]) => {
      ctx.save();
      ctx.beginPath();
      points.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      const grad = ctx.createLinearGradient(gradStart[0], gradStart[1], gradEnd[0], gradEnd[1]);
      grad.addColorStop(0, theme.frameHighlight);
      grad.addColorStop(0.28, theme.frameColor);
      grad.addColorStop(0.75, '#110908');
      grad.addColorStop(1, theme.frameHighlight);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    };

    ctx.save();
    roundRectPath(ctx, 2, 2, BOARD_SIZE - 4, BOARD_SIZE - 4, cornerR);
    ctx.clip();

    drawRail([[0, 0], [BOARD_SIZE, 0], [PLAY_MAX, PLAY_MIN], [PLAY_MIN, PLAY_MIN]], [0, 0], [0, FRAME_WIDTH]);
    drawRail([[BOARD_SIZE, 0], [BOARD_SIZE, BOARD_SIZE], [PLAY_MAX, PLAY_MAX], [PLAY_MAX, PLAY_MIN]], [BOARD_SIZE, 0], [PLAY_MAX, 0]);
    drawRail([[BOARD_SIZE, BOARD_SIZE], [0, BOARD_SIZE], [PLAY_MIN, PLAY_MAX], [PLAY_MAX, PLAY_MAX]], [0, BOARD_SIZE], [0, PLAY_MAX]);
    drawRail([[0, BOARD_SIZE], [0, 0], [PLAY_MIN, PLAY_MIN], [PLAY_MIN, PLAY_MAX]], [0, 0], [PLAY_MIN, 0]);

    // Fine rosewood streaks along frame
    ctx.strokeStyle = 'rgba(255, 224, 182, 0.05)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 65; i++) {
      const p = 6 + rand() * (FRAME_WIDTH - 14);
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(BOARD_SIZE, p + (rand() - 0.5) * 4);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, BOARD_SIZE - p);
      ctx.lineTo(BOARD_SIZE, BOARD_SIZE - p + (rand() - 0.5) * 4);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p + (rand() - 0.5) * 4, BOARD_SIZE);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(BOARD_SIZE - p, 0);
      ctx.lineTo(BOARD_SIZE - p + (rand() - 0.5) * 4, BOARD_SIZE);
      ctx.stroke();
    }

    // Brushed Brass outer inlay pinstripe
    ctx.strokeStyle = theme.brassColor;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, 11, 11, BOARD_SIZE - 22, BOARD_SIZE - 22, 20);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 2. Subtle engraved brand mark on bottom & top rosewood rails
    ctx.save();
    ctx.font = '600 10px "Cinzel", Georgia, serif';
    ctx.fillStyle = theme.brassColor;
    ctx.globalAlpha = 0.6;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TRUEDEAL ROYAL CARROM PRO', CENTER_X, BOARD_SIZE - 25);
    ctx.save();
    ctx.translate(CENTER_X, 25);
    ctx.rotate(Math.PI);
    ctx.fillText('TOURNAMENT CHAMPIONSHIP', 0, 0);
    ctx.restore();
    ctx.restore();

    ctx.restore();

    // 3. Brass corner brackets with recessed rivets
    this.drawBrassCornerBrackets(ctx, theme.brassColor);

    // 4. Reinforced inner rubber bounce cushion bevel
    ctx.save();
    roundRectPath(ctx, PLAY_MIN - 7, PLAY_MIN - 7, PLAY_SIZE + 14, PLAY_SIZE + 14, 12);
    ctx.fillStyle = pal.cushionDark;
    ctx.fill();
    ctx.strokeStyle = pal.cushionHighlight;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // 5. Tournament-grade English Birch playing surface
    ctx.save();
    roundRectPath(ctx, PLAY_MIN, PLAY_MIN, PLAY_SIZE, PLAY_SIZE, 10);
    ctx.clip();

    const surfaceGrad = ctx.createRadialGradient(
      CENTER_X - 40,
      CENTER_Y - 50,
      40,
      CENTER_X,
      CENTER_Y,
      PLAY_SIZE * 0.72
    );
    surfaceGrad.addColorStop(0, pal.surfaceCenter);
    surfaceGrad.addColorStop(0.62, pal.surfaceMid);
    surfaceGrad.addColorStop(1, pal.surfaceEdge);
    ctx.fillStyle = surfaceGrad;
    ctx.fillRect(PLAY_MIN, PLAY_MIN, PLAY_SIZE, PLAY_SIZE);

    // Procedural wood-grain fibers (horizontal fine birch grain + subtle knots)
    ctx.strokeStyle = pal.grainColor;
    for (let y = PLAY_MIN; y < PLAY_MAX; y += 2.6) {
      ctx.lineWidth = 0.6 + rand() * 1.4;
      ctx.globalAlpha = 0.35 + rand() * 0.55;
      ctx.beginPath();
      let wave = rand() * Math.PI * 2;
      const amp = 0.8 + rand() * 1.8;
      const freq = 0.008 + rand() * 0.009;
      ctx.moveTo(PLAY_MIN, y);
      for (let x = PLAY_MIN; x <= PLAY_MAX; x += 28) {
        const dy = Math.sin(x * freq + wave) * amp;
        ctx.lineTo(x, y + dy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Subtle boric-acid powder dusting sheen around center and baselines
    const powderGrad = ctx.createRadialGradient(CENTER_X, CENTER_Y, 12, CENTER_X, CENTER_Y, 260);
    powderGrad.addColorStop(0, pal.powderGlow);
    powderGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = powderGrad;
    ctx.fillRect(PLAY_MIN, PLAY_MIN, PLAY_SIZE, PLAY_SIZE);

    // Crisp wood grain micro-speckles for authentic matte birch texture
    for (let i = 0; i < 420; i++) {
      const px = PLAY_MIN + rand() * PLAY_SIZE;
      const py = PLAY_MIN + rand() * PLAY_SIZE;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(90,65,40,0.06)';
      ctx.fillRect(px, py, 1.5, 1.5);
    }

    // 6. Traditional Tournament Markings
    this.drawCenterMandala(ctx, pal, theme.brassColor);
    this.drawDiagonalArrows(ctx, pal);
    this.drawAllBaselines(ctx, pal);

    // 7. Inner wall drop shadow framing the birch surface
    const insetShadowSize = 18;
    const topSh = ctx.createLinearGradient(0, PLAY_MIN, 0, PLAY_MIN + insetShadowSize);
    topSh.addColorStop(0, 'rgba(0,0,0,0.34)');
    topSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(PLAY_MIN, PLAY_MIN, PLAY_SIZE, insetShadowSize);

    const leftSh = ctx.createLinearGradient(PLAY_MIN, 0, PLAY_MIN + insetShadowSize, 0);
    leftSh.addColorStop(0, 'rgba(0,0,0,0.32)');
    leftSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = leftSh;
    ctx.fillRect(PLAY_MIN, PLAY_MIN, insetShadowSize, PLAY_SIZE);

    const botSh = ctx.createLinearGradient(0, PLAY_MAX, 0, PLAY_MAX - insetShadowSize);
    botSh.addColorStop(0, 'rgba(0,0,0,0.22)');
    botSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = botSh;
    ctx.fillRect(PLAY_MIN, PLAY_MAX - insetShadowSize, PLAY_SIZE, insetShadowSize);

    const rightSh = ctx.createLinearGradient(PLAY_MAX, 0, PLAY_MAX - insetShadowSize, 0);
    rightSh.addColorStop(0, 'rgba(0,0,0,0.22)');
    rightSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rightSh;
    ctx.fillRect(PLAY_MAX - insetShadowSize, PLAY_MIN, insetShadowSize, PLAY_SIZE);

    // 8. Corner Net Pockets with radial depth shadows & woven mesh
    this.drawCornerPockets(ctx, theme.brassColor);

    ctx.restore();

    // Subtle crisp outer border bevel
    ctx.save();
    roundRectPath(ctx, 2, 2, BOARD_SIZE - 4, BOARD_SIZE - 4, cornerR);
    ctx.strokeStyle = 'rgba(245, 198, 108, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  private drawBrassCornerBrackets(ctx: CanvasRenderingContext2D, brassColor: string): void {
    const corners: Array<{ x: number; y: number; sx: number; sy: number }> = [
      { x: 2, y: 2, sx: 1, sy: 1 },
      { x: BOARD_SIZE - 2, y: 2, sx: -1, sy: 1 },
      { x: BOARD_SIZE - 2, y: BOARD_SIZE - 2, sx: -1, sy: -1 },
      { x: 2, y: BOARD_SIZE - 2, sx: 1, sy: -1 }
    ];

    for (const c of corners) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.sx, c.sy);

      const g = ctx.createLinearGradient(0, 0, 56, 56);
      g.addColorStop(0, '#f3d27a');
      g.addColorStop(0.42, brassColor);
      g.addColorStop(0.78, '#7a5718');
      g.addColorStop(1, '#e8c264');

      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(78, 0);
      ctx.lineTo(78, 14);
      ctx.lineTo(28, 14);
      ctx.quadraticCurveTo(14, 14, 14, 28);
      ctx.lineTo(14, 78);
      ctx.lineTo(0, 78);
      ctx.lineTo(0, 26);
      ctx.quadraticCurveTo(0, 0, 26, 0);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Brass rivet screws
      const rivets = [
        [62, 7],
        [38, 7],
        [10, 10],
        [7, 38],
        [7, 62]
      ];
      for (const [rx, ry] of rivets) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = '#3a260a';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(rx - 0.5, ry - 0.5, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = '#f8e2a0';
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawCenterMandala(
    ctx: CanvasRenderingContext2D,
    pal: BoardPalette,
    brassColor: string
  ): void {
    ctx.save();
    ctx.translate(CENTER_X, CENTER_Y);

    // Outer tournament rack ring (precisely sized around the 19-coin cluster)
    ctx.beginPath();
    ctx.arc(0, 0, OUTER_RACK_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = pal.inkMain;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, OUTER_RACK_RADIUS - 6, 0, Math.PI * 2);
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 8-point royal compass star / lotus mandala petals
    const petals = 8;
    for (let i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / petals);

      ctx.beginPath();
      ctx.moveTo(0, -OUTER_RACK_RADIUS + 6);
      ctx.quadraticCurveTo(17, -50, 0, -INNER_RACK_RADIUS);
      ctx.quadraticCurveTo(-17, -50, 0, -OUTER_RACK_RADIUS + 6);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? 'rgba(27, 20, 17, 0.85)' : 'rgba(185, 28, 28, 0.82)';
      ctx.fill();
      ctx.strokeStyle = pal.inkMain;
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Secondary delicate teardrop
      ctx.rotate(Math.PI / petals);
      ctx.beginPath();
      ctx.moveTo(0, -OUTER_RACK_RADIUS + 16);
      ctx.quadraticCurveTo(9, -54, 0, -INNER_RACK_RADIUS - 14);
      ctx.quadraticCurveTo(-9, -54, 0, -OUTER_RACK_RADIUS + 16);
      ctx.closePath();
      ctx.fillStyle = 'rgba(212, 161, 60, 0.35)';
      ctx.fill();
      ctx.strokeStyle = pal.inkMain;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.restore();
    }

    // Inner mid sunburst ring
    ctx.beginPath();
    ctx.arc(0, 0, INNER_RACK_RADIUS + 26, 0, Math.PI * 2);
    ctx.strokeStyle = brassColor;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Queen seat circle (solid crimson-gold ring exactly framing the Queen)
    ctx.beginPath();
    ctx.arc(0, 0, INNER_RACK_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = pal.crimson;
    ctx.fill();
    ctx.strokeStyle = pal.inkMain;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, INNER_RACK_RADIUS - 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.restore();
  }

  private drawDiagonalArrows(ctx: CanvasRenderingContext2D, pal: BoardPalette): void {
    // 4 classic diagonal return/foul arrows pointing toward corner pockets
    const angles = [
      Math.PI * 1.25, // top-left
      Math.PI * 1.75, // top-right
      Math.PI * 0.75, // bottom-left
      Math.PI * 0.25 // bottom-right
    ];

    for (const ang of angles) {
      ctx.save();
      ctx.translate(CENTER_X, CENTER_Y);
      ctx.rotate(ang);

      // Start near center rack outer edge, point straight into pocket corner
      const startX = OUTER_RACK_RADIUS + 40;
      const endX = 398;

      // Decorative double base shaft
      ctx.strokeStyle = pal.inkMain;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.lineTo(endX, 0);
      ctx.stroke();

      // Arrowhead pointing straight at pocket
      ctx.fillStyle = pal.inkMain;
      ctx.beginPath();
      ctx.moveTo(endX + 10, 0);
      ctx.lineTo(endX - 6, -8);
      ctx.lineTo(endX - 2, 0);
      ctx.lineTo(endX - 6, 8);
      ctx.closePath();
      ctx.fill();

      // Traditional crescent arc near arrow tail (ICF foul/return line arc)
      ctx.beginPath();
      ctx.arc(startX + 46, 0, 32, Math.PI * 0.52, Math.PI * 1.48);
      ctx.strokeStyle = pal.inkMain;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Decorative arrowheads on crescent tips
      for (const tipAng of [Math.PI * 0.52, Math.PI * 1.48]) {
        const tx = startX + 46 + Math.cos(tipAng) * 32;
        const ty = Math.sin(tipAng) * 32;
        ctx.beginPath();
        ctx.arc(tx, ty, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = pal.crimson;
        ctx.fill();
      }

      // Small royal diamond on tail
      ctx.beginPath();
      ctx.moveTo(startX - 8, 0);
      ctx.lineTo(startX, -5);
      ctx.lineTo(startX + 8, 0);
      ctx.lineTo(startX, 5);
      ctx.closePath();
      ctx.fillStyle = pal.crimson;
      ctx.fill();

      ctx.restore();
    }
  }

  private drawAllBaselines(ctx: CanvasRenderingContext2D, pal: BoardPalette): void {
    // Bottom (P1)
    this.drawSingleBaseline(ctx, CENTER_X, P1_BASELINE_Y, 0, pal);
    // Top (P2 / AI)
    this.drawSingleBaseline(ctx, CENTER_X, P2_BASELINE_Y, Math.PI, pal);
    // Left
    this.drawSingleBaseline(ctx, PLAY_MIN + 108, CENTER_Y, Math.PI / 2, pal);
    // Right
    this.drawSingleBaseline(ctx, PLAY_MAX - 108, CENTER_Y, -Math.PI / 2, pal);
  }

  private drawSingleBaseline(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rotation: number,
    pal: BoardPalette
  ): void {
    const halfLen = (BASELINE_X_MAX - BASELINE_X_MIN) / 2;
    const h = BASELINE_HALF_SPAN;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    // Subtle ivory recessed band inside baseline lines
    ctx.fillStyle = 'rgba(255, 252, 240, 0.22)';
    ctx.fillRect(-halfLen, -h, halfLen * 2, h * 2);

    // Double parallel baseline lines
    ctx.strokeStyle = pal.inkMain;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-halfLen, -h);
    ctx.lineTo(halfLen, -h);
    ctx.stroke();

    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-halfLen, h);
    ctx.lineTo(halfLen, h);
    ctx.stroke();

    // Fine crimson inner guide line
    ctx.strokeStyle = pal.crimson;
    ctx.globalAlpha = 0.26;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-halfLen + h, 0);
    ctx.lineTo(halfLen - h, 0);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Two solid crimson end circles with obsidian rings
    for (const side of [-1, 1]) {
      const ex = side * halfLen;
      ctx.beginPath();
      ctx.arc(ex, 0, h, 0, Math.PI * 2);
      ctx.fillStyle = '#fef6e8';
      ctx.fill();
      ctx.strokeStyle = pal.inkMain;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(ex, 0, h - 4, 0, Math.PI * 2);
      ctx.fillStyle = pal.crimson;
      ctx.fill();
      ctx.strokeStyle = pal.inkMain;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(ex, 0, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fde68a';
      ctx.fill();
    }

    ctx.restore();
  }

  private drawCornerPockets(ctx: CanvasRenderingContext2D, brassColor: string): void {
    for (const p of POCKETS) {
      ctx.save();
      ctx.translate(p.x, p.y);

      // Soft recessed leather rim shadow on birch
      const rimGlow = ctx.createRadialGradient(0, 0, POCKET_RADIUS - 3, 0, 0, POCKET_RADIUS + 12);
      rimGlow.addColorStop(0, 'rgba(0,0,0,0.62)');
      rimGlow.addColorStop(0.55, 'rgba(0,0,0,0.22)');
      rimGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rimGlow;
      ctx.beginPath();
      ctx.arc(0, 0, POCKET_RADIUS + 12, 0, Math.PI * 2);
      ctx.fill();

      // Deep radial pocket cavity
      const holeGrad = ctx.createRadialGradient(-4, -4, 3, 0, 0, POCKET_RADIUS);
      holeGrad.addColorStop(0, '#020306');
      holeGrad.addColorStop(0.62, '#0a0b10');
      holeGrad.addColorStop(0.88, '#1a1513');
      holeGrad.addColorStop(1, '#322620');
      ctx.fillStyle = holeGrad;
      ctx.beginPath();
      ctx.arc(0, 0, POCKET_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      // Subtle woven dark net cord pattern inside pocket cavity
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, POCKET_RADIUS - 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(212, 161, 60, 0.14)';
      ctx.lineWidth = 1;
      for (let i = -30; i <= 30; i += 8) {
        ctx.beginPath();
        ctx.moveTo(i, -POCKET_RADIUS);
        ctx.quadraticCurveTo(i * 0.4, 0, i, POCKET_RADIUS);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-POCKET_RADIUS, i);
        ctx.quadraticCurveTo(0, i * 0.4, POCKET_RADIUS, i);
        ctx.stroke();
      }
      ctx.restore();

      // Brass/leather lip highlight arc
      ctx.beginPath();
      ctx.arc(0, 0, POCKET_RADIUS, 0, Math.PI * 2);
      ctx.strokeStyle = brassColor;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.restore();
    }
  }

  /**
   * Main per-frame render call
   */
  public render(
    ctx: CanvasRenderingContext2D,
    params: {
      theme: StrikerTheme;
      pieces: Piece[];
      activePlayer: PlayerId;
      isHumanTurn: boolean;
      canShoot: boolean;
      strikerOverlap: boolean;
      hasLegalGap: boolean;
      preview: ShotPreview | null;
      dragVector: { x: number; y: number } | null;
      particles: Particle[];
      callouts: FloatingCallout[];
      pocketFlashes: number[]; // length 4, 0..1 intensity
      shakeOffset: { x: number; y: number };
      timeSec: number;
      showBaselineGuide: boolean;
    }
  ): void {
    const {
      theme,
      pieces,
      activePlayer,
      isHumanTurn,
      canShoot,
      strikerOverlap,
      preview,
      dragVector,
      particles,
      callouts,
      pocketFlashes,
      shakeOffset,
      timeSec,
      showBaselineGuide
    } = params;

    ctx.save();
    ctx.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);
    ctx.translate(shakeOffset.x, shakeOffset.y);

    // 1. Blit cached tournament board texture
    const boardImg = this.ensureBoardCache(theme);
    ctx.drawImage(boardImg, 0, 0, BOARD_SIZE, BOARD_SIZE);

    // 2. Highlight active player's baseline softly when ready to shoot
    if (showBaselineGuide && canShoot) {
      const by = activePlayer === 'p1' ? P1_BASELINE_Y : P2_BASELINE_Y;
      const pulse = 0.22 + Math.sin(timeSec * 3.4) * 0.1;
      ctx.save();
      ctx.strokeStyle = strikerOverlap ? '#ef4444' : theme.ringColor;
      ctx.globalAlpha = strikerOverlap ? 0.55 : pulse;
      ctx.lineWidth = 2.5;
      roundRectPath(
        ctx,
        BASELINE_X_MIN - BASELINE_HALF_SPAN - 4,
        by - BASELINE_HALF_SPAN - 4,
        BASELINE_X_MAX - BASELINE_X_MIN + (BASELINE_HALF_SPAN + 4) * 2,
        (BASELINE_HALF_SPAN + 4) * 2,
        BASELINE_HALF_SPAN + 4
      );
      ctx.stroke();
      ctx.restore();
    }

    // 3. Corner pocket pot-flash glow rings
    pocketFlashes.forEach((intensity, idx) => {
      if (intensity <= 0.01) return;
      const pk = POCKETS[idx];
      ctx.save();
      const grad = ctx.createRadialGradient(
        pk.x,
        pk.y,
        POCKET_RADIUS * 0.5,
        pk.x,
        pk.y,
        POCKET_RADIUS + 26 * intensity
      );
      grad.addColorStop(0, `rgba(251, 191, 36, ${intensity * 0.85})`);
      grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, POCKET_RADIUS + 26 * intensity, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 4. Aiming trajectory preview & ghost ball (rendered beneath striker)
    const striker = pieces.find((p) => p.kind === 'striker' && !p.pocketed);
    if (preview && striker && canShoot && !preview.cancelled) {
      this.drawTrajectoryPreview(ctx, striker, preview, dragVector, timeSec);
    }

    // 5. Render non-striker pieces (pocketing ones first so live coins render crisply above)
    const sortedCoins = pieces
      .filter((p) => p.kind !== 'striker' && !p.pocketed)
      .sort((a, b) => Number(b.pocketing) - Number(a.pocketing));

    for (const coin of sortedCoins) {
      this.drawPiece(ctx, coin, theme, false, false, timeSec);
    }

    // 6. Render Striker on top with aura, power gauge, and overlap indicator
    if (striker && !striker.pocketed) {
      const powerVal = preview && !preview.cancelled ? preview.power : 0;
      this.drawStriker(
        ctx,
        striker,
        theme,
        canShoot && isHumanTurn,
        canShoot && strikerOverlap,
        powerVal,
        dragVector,
        preview?.cancelled ?? false,
        timeSec
      );
    }

    // 7. Particles (pocket sparks, wood dust, gold bursts)
    this.drawParticles(ctx, particles);

    // 8. Floating on-board event callouts (+3 QUEEN, FOUL, etc.)
    this.drawCallouts(ctx, callouts);

    ctx.restore();
  }

  private drawTrajectoryPreview(
    ctx: CanvasRenderingContext2D,
    striker: Piece,
    preview: ShotPreview,
    dragVector: { x: number; y: number } | null,
    timeSec: number
  ): void {
    const { power, valid, ghostX, ghostY, firstHitPieceId, deflectDirX, deflectDirY, hitWall } =
      preview;

    const gaugeColor = !valid
      ? '#ef4444'
      : power < 0.45
      ? '#10b981'
      : power < 0.78
      ? '#f59e0b'
      : '#ef4444';

    ctx.save();

    // Slingshot pull-back tension handle behind striker
    if (dragVector && Math.hypot(dragVector.x, dragVector.y) > 4) {
      const pullX = striker.x + dragVector.x;
      const pullY = striker.y + dragVector.y;

      const bandGrad = ctx.createLinearGradient(striker.x, striker.y, pullX, pullY);
      bandGrad.addColorStop(0, gaugeColor);
      bandGrad.addColorStop(1, 'rgba(255,255,255,0.2)');
      ctx.strokeStyle = bandGrad;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(striker.x, striker.y);
      ctx.lineTo(pullX, pullY);
      ctx.stroke();

      // Finger puck anchor at pull tip
      ctx.beginPath();
      ctx.arc(pullX, pullY, 9, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(6, 9, 17, 0.75)';
      ctx.fill();
      ctx.strokeStyle = gaugeColor;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Dotted sightline from striker to first contact point
    ctx.setLineDash([7, 7]);
    ctx.lineDashOffset = -timeSec * 36;
    ctx.strokeStyle = valid ? 'rgba(15, 23, 42, 0.75)' : 'rgba(239, 68, 68, 0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(striker.x, striker.y);
    ctx.lineTo(ghostX, ghostY);
    ctx.stroke();

    ctx.strokeStyle = valid ? '#fffbeb' : '#fecaca';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(striker.x, striker.y);
    ctx.lineTo(ghostX, ghostY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ghost-ball contact indicator ring at collision point
    ctx.beginPath();
    ctx.arc(ghostX, ghostY, striker.radius, 0, Math.PI * 2);
    ctx.fillStyle = valid ? 'rgba(255, 251, 235, 0.16)' : 'rgba(239, 68, 68, 0.18)';
    ctx.fill();
    ctx.strokeStyle = gaugeColor;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Predicted target-coin deflection vector arrow OR wall rebound arrow
    if (firstHitPieceId && valid) {
      const vecLen = 68 + power * 68;
      const ex = ghostX + deflectDirX * (striker.radius + 16.5) + deflectDirX * vecLen;
      const ey = ghostY + deflectDirY * (striker.radius + 16.5) + deflectDirY * vecLen;
      const sx = ghostX + deflectDirX * (striker.radius + 16.5);
      const sy = ghostY + deflectDirY * (striker.radius + 16.5);

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Arrowhead
      const ang = Math.atan2(deflectDirY, deflectDirX);
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-5, -6);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-5, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (hitWall && valid) {
      const bounceLen = 78;
      const ex = ghostX + deflectDirX * bounceLen;
      const ey = ghostY + deflectDirY * bounceLen;
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ghostX, ghostY);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  private drawPiece(
    ctx: CanvasRenderingContext2D,
    p: Piece,
    _theme: StrikerTheme,
    _isActive: boolean,
    _isOverlap: boolean,
    _timeSec: number
  ): void {
    const r = p.radius;
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x, p.y);
    ctx.scale(p.scale, p.scale);

    // Directional soft drop shadow
    ctx.beginPath();
    ctx.arc(2.5, 4.0, r + 0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10, 6, 4, 0.36)';
    ctx.fill();

    ctx.rotate(p.rotation);

    if (p.kind === 'white') {
      // Turned ivory/white carrom man with subtle warm maple edge
      const g = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.65, '#f1e6cf');
      g.addColorStop(1, '#c9b38c');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#9c835c';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Concentric turned lathe rings
      ctx.strokeStyle = 'rgba(120, 92, 54, 0.35)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'black') {
      // Obsidian polished hardwood carrom man
      const g = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#475569');
      g.addColorStop(0.45, '#1e293b');
      g.addColorStop(0.85, '#090d16');
      g.addColorStop(1, '#02040a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Subtle concentric lathe rings catching light
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'queen') {
      // Royal Crimson-Gold Queen piece
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.32, r * 0.08, 0, 0, r);
      g.addColorStop(0, '#fb7185');
      g.addColorStop(0.35, '#e11d48');
      g.addColorStop(0.78, '#9f1239');
      g.addColorStop(1, '#4c0519');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Double gold filigree rings
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.9;
      ctx.stroke();

      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny gold star crown emblem at center
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r * 0.42 : r * 0.19;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Specular lacquer gloss crescent
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.3, r * 0.34, Math.PI * 0.9, Math.PI * 1.95);
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Kinetic hit highlight flash
    if (p.flash > 0.05) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 250, 220, ${p.flash * 0.45})`;
      ctx.fill();
    }

    ctx.restore();
  }

  private drawStriker(
    ctx: CanvasRenderingContext2D,
    s: Piece,
    theme: StrikerTheme,
    isActiveHuman: boolean,
    isOverlap: boolean,
    power: number,
    dragVector: { x: number; y: number } | null,
    cancelled: boolean,
    timeSec: number
  ): void {
    const r = s.radius;
    ctx.save();
    ctx.globalAlpha = s.opacity;
    ctx.translate(s.x, s.y);
    ctx.scale(s.scale, s.scale);

    // Active ambient glow aura
    if (isActiveHuman || power > 0.01) {
      const auraPulse = 1 + Math.sin(timeSec * 4.5) * 0.08;
      const auraR = r + 14 * auraPulse + power * 10;
      const aura = ctx.createRadialGradient(0, 0, r * 0.75, 0, 0, auraR);
      if (isOverlap) {
        aura.addColorStop(0, 'rgba(239, 68, 68, 0.7)');
        aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
      } else {
        aura.addColorStop(0, theme.auraColor);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dynamic power-ring gauge around striker (Emerald -> Gold -> Crimson)
    if (power > 0.02 && !cancelled && dragVector) {
      const gaugeR = r + 11;
      const gaugeColor =
        power < 0.45 ? '#10b981' : power < 0.78 ? '#f59e0b' : '#ef4444';

      ctx.beginPath();
      ctx.arc(0, 0, gaugeR, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(6, 9, 17, 0.65)';
      ctx.lineWidth = 6;
      ctx.stroke();

      const startAng = -Math.PI / 2;
      const endAng = startAng + Math.PI * 2 * power;
      ctx.beginPath();
      ctx.arc(0, 0, gaugeR, startAng, endAng);
      ctx.strokeStyle = gaugeColor;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Drop shadow
    ctx.beginPath();
    ctx.arc(3, 4.8, r + 1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 4, 2, 0.44)';
    ctx.fill();

    // Striker body gradient
    ctx.save();
    ctx.rotate(s.rotation);

    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.32, r * 0.1, 0, 0, r);
    if (theme.id === 'royal_gold') {
      g.addColorStop(0, '#fef3c7');
      g.addColorStop(0.35, '#f59e0b');
      g.addColorStop(0.82, '#92400e');
      g.addColorStop(1, '#451a03');
    } else if (theme.id === 'emerald_tiger') {
      g.addColorStop(0, '#a7f3d0');
      g.addColorStop(0.38, '#10b981');
      g.addColorStop(0.8, '#065f46');
      g.addColorStop(1, '#022c22');
    } else if (theme.id === 'obsidian_diamond') {
      g.addColorStop(0, '#64748b');
      g.addColorStop(0.3, '#1e293b');
      g.addColorStop(0.75, '#090d16');
      g.addColorStop(1, '#020617');
    } else {
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.6, '#f1f5f9');
      g.addColorStop(1, '#94a3b8');
    }

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Outer chamfer bezel
    ctx.strokeStyle = isOverlap ? '#ef4444' : theme.ringColor;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Intricate geometric 8-point mandala etching
    ctx.strokeStyle = theme.accentColor;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.72);
      ctx.lineTo(r * 0.22, -r * 0.34);
      ctx.lineTo(0, -r * 0.16);
      ctx.lineTo(-r * 0.22, -r * 0.34);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Center jewel dot
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = theme.secondaryColor;
    ctx.fill();
    ctx.strokeStyle = theme.ringColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = theme.accentColor;
    ctx.fill();

    ctx.restore();

    // Translucent red overlap warning overlay
    if (isOverlap) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 1.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.42)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }

    // Cancel shot indicator ring
    if (cancelled && dragVector) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Specular glass dome sheen
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.3, r * 0.4, Math.PI * 0.92, Math.PI * 1.9);
    ctx.strokeStyle = 'rgba(255,255,255,0.52)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
    for (const pt of particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.kind === 'ring') {
        const radius = pt.size * (1 + (1 - alpha) * 1.8);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2.4 * alpha;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawCallouts(ctx: CanvasRenderingContext2D, callouts: FloatingCallout[]): void {
    for (const c of callouts) {
      const progress = 1 - c.life / c.maxLife;
      const alpha = progress < 0.7 ? 1 : (1 - progress) / 0.3;
      const y = c.y - progress * 44;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(c.x, y);
      ctx.scale(c.scale, c.scale);
      ctx.font = '700 18px "Outfit", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.lineWidth = 4.5;
      ctx.strokeStyle = 'rgba(6, 9, 17, 0.9)';
      ctx.strokeText(c.text, 0, 0);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, 0, 0);
      ctx.restore();
    }
  }
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}
