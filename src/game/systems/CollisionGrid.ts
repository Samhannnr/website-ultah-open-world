import type { WelcomeGardenMapData } from '../maps/welcomeGardenMap';
import { gridToWorld, worldToGrid, type WorldPoint } from '../utils/isoMath';

interface GridRectCollider {
  minCol: number;
  maxCol: number;
  minRow: number;
  maxRow: number;
}

interface WorldRectCollider {
  gridCol: number;
  gridRow: number;
  minDx: number;
  maxDx: number;
  minDy: number;
  maxDy: number;
}

interface PillarCircleCollider {
  gridCol: number;
  gridRow: number;
  offsetX: number;
  offsetY: number;
  radius: number;
}

const BUILDING_WALL_BOXES: GridRectCollider[] = [
  // Little Things Cottage (center 5, 4)
  { minCol: 3.65, maxCol: 6.35, minRow: 2.55, maxRow: 4.58 },
  // Birthday Castle (rendered center 9.5, 2)
  { minCol: 8.05, maxCol: 10.95, minRow: 0.85, maxRow: 2.54 },
  // Memory Gallery (center 2, 10)
  { minCol: 0.65, maxCol: 2.72, minRow: 8.75, maxRow: 10.52 },
  // Welcome Gazebo (center 15, 4)
  { minCol: 13.95, maxCol: 15.95, minRow: 3.05, maxRow: 4.48 },
];

/**
 * Exact screen-aligned building base colliders matching rendered 2D/2.5D wall widths
 * so characters cannot clip behind left/right side walls or tower edges.
 */
const BUILDING_WORLD_BOXES: WorldRectCollider[] = [
  // Little Things Cottage (world center at 5, 4) — front door path at (5.1, 5.1) stays clear
  { gridCol: 5, gridRow: 4, minDx: -66, maxDx: 66, minDy: -44, maxDy: 7 },
  // Birthday Castle (world center at 9.5, 2) — front doors at (10, 2.8) stay clear
  { gridCol: 9.5, gridRow: 2, minDx: -78, maxDx: 82, minDy: -46, maxDy: 6 },
  // Memory Gallery (world center at 2, 10) — front doorway at (3.1, 10.35) stays clear
  { gridCol: 2, gridRow: 10, minDx: -64, maxDx: 68, minDy: -36, maxDy: 5 },
  // Welcome Gazebo (world center at 15, 4) — entrance steps at (15, 5.1) stay clear
  { gridCol: 15, gridRow: 4, minDx: -54, maxDx: 54, minDy: -28, maxDy: 4 },
];

const ARCH_PILLAR_COLLIDERS: PillarCircleCollider[] = [
  // Welcome Gate pillars (left & right stone columns around path cols 9..10)
  { gridCol: 9.5, gridRow: 20, offsetX: -36, offsetY: 0, radius: 14 },
  { gridCol: 9.5, gridRow: 20, offsetX: 36, offsetY: 0, radius: 14 },
  // Memory Trail Archway posts (left & right wooden posts)
  { gridCol: 18, gridRow: 10, offsetX: -35, offsetY: 0, radius: 12 },
  { gridCol: 18, gridRow: 10, offsetX: 35, offsetY: 0, radius: 12 },
];

interface SmallPropCollider {
  gridCol: number;
  gridRow: number;
  rx: number;
  ry: number;
  blockNavTile: boolean;
}

/**
 * Physical footprint colliders for small & medium garden props so players
 * smoothly walk around lamps, rocks, trunks, benches, and fences instead of
 * snagging on oversized 64x32 grid diamonds.
 */
const SMALL_PROP_COLLIDERS: Record<string, { rx: number; ry: number; blockNavTile: boolean }> = {
  lamp: { rx: 10, ry: 6, blockNavTile: false },
  rock: { rx: 13, ry: 7, blockNavTile: true },
  signpost: { rx: 11, ry: 6, blockNavTile: true },
  pinkTree: { rx: 14, ry: 8, blockNavTile: true },
  greenTree: { rx: 14, ry: 8, blockNavTile: true },
  bench: { rx: 19, ry: 10, blockNavTile: true },
  fenceH: { rx: 17, ry: 7, blockNavTile: true },
  fenceV: { rx: 14, ry: 8, blockNavTile: true },
};

/**
 * Manages tile navigation walkability AND continuous world-space collision geometry,
 * separating render art, solid walls/water, shore-to-shore bridge deck corridor, and interaction radii.
 */
export class CollisionGrid {
  readonly cols: number;
  readonly rows: number;
  private readonly walkable: boolean[][];
  private readonly smallColliders: SmallPropCollider[] = [];

  constructor(map: WelcomeGardenMapData) {
    this.cols = map.cols;
    this.rows = map.rows;
    this.walkable = Array.from({ length: map.rows }, (_, r) =>
      Array.from({ length: map.cols }, (_, c) => map.tiles[r][c] !== 'water'),
    );

    for (const prop of map.props) {
      const smallSpec = SMALL_PROP_COLLIDERS[prop.kind];
      if (smallSpec) {
        this.smallColliders.push({
          gridCol: prop.col,
          gridRow: prop.row,
          rx: smallSpec.rx,
          ry: smallSpec.ry,
          blockNavTile: smallSpec.blockNavTile,
        });
        if (smallSpec.blockNavTile) {
          const tc = Math.round(prop.col);
          const tr = Math.round(prop.row);
          if (this.inBounds(tc, tr)) {
            this.walkable[tr][tc] = false;
          }
        }
        continue;
      }

      for (const offset of prop.blockedOffsets) {
        const tc = Math.round(prop.col + offset.dc);
        const tr = Math.round(prop.row + offset.dr);
        if (this.inBounds(tc, tr)) {
          this.walkable[tr][tc] = false;
        }
      }
    }
  }

  inBounds(col: number, row: number): boolean {
    return col >= 0 && col < this.cols && row >= 0 && row < this.rows;
  }

  isTileWalkable(col: number, row: number): boolean {
    if (!this.inBounds(col, row)) {
      return false;
    }
    return this.walkable[row][col];
  }

  /**
   * Returns true along the entire shore-to-shore wooden bridge & abutment corridor,
   * tightly matching the wooden plank width (preventing stepping into water edges).
   */
  isOnBridgeDeck(col: number, row: number): boolean {
    return col >= 9.68 && col <= 14.32 && row >= 8.92 && row <= 10.08;
  }

  /**
   * Continuous water ellipse collider matched to the scaled organic pond sprite (centered at 12.05, 9.1).
   */
  isInPondWater(x: number, y: number, originX: number, originY: number): boolean {
    const g = worldToGrid(x, y, originX, originY);
    if (this.isOnBridgeDeck(g.col, g.row)) {
      return false;
    }

    const pondCenter = gridToWorld(12.05, 9.1, originX, originY);
    const dx = x - pondCenter.x;
    const dy = y - pondCenter.y;
    // Rotate into pond major axis (-24 deg, matching NE-to-SW organic pond sprite)
    const angle = -0.42;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const rx = dx * cos + dy * sin;
    const ry = -dx * sin + dy * cos;

    // Matches organic pond water edge at scaleX 0.78, scaleY 0.86
    const norm = (rx * rx) / (114 * 114) + (ry * ry) / (52 * 52);
    return norm <= 1;
  }

  /**
   * Checks whether a single world point respects world bounds, tile collision,
   * organic pond water, bridge corridor, building walls, and arch pillars.
   */
  isWorldPointClear(x: number, y: number, originX: number, originY: number): boolean {
    const g = worldToGrid(x, y, originX, originY);
    const col = g.col;
    const row = g.row;

    if (col < -0.35 || col > this.cols - 0.65 || row < -0.35 || row > this.rows - 0.65) {
      return false;
    }

    if (this.isInPondWater(x, y, originX, originY)) {
      return false;
    }

    const onBridge = this.isOnBridgeDeck(col, row);
    if (!onBridge) {
      const tileCol = Math.round(col);
      const tileRow = Math.round(row);
      if (!this.isTileWalkable(tileCol, tileRow)) {
        // Allow walking around small solid objects as long as the physical oval collider isn't hit
        const isSmallNavBlock = this.smallColliders.some(
          (sc) => sc.blockNavTile && Math.round(sc.gridCol) === tileCol && Math.round(sc.gridRow) === tileRow,
        );
        if (!isSmallNavBlock) {
          return false;
        }
      }
    }

    for (const sc of this.smallColliders) {
      const center = gridToWorld(sc.gridCol, sc.gridRow, originX, originY);
      const dx = x - center.x;
      const dy = y - center.y;
      if ((dx * dx) / (sc.rx * sc.rx) + (dy * dy) / (sc.ry * sc.ry) <= 1) {
        return false;
      }
    }

    for (const box of BUILDING_WALL_BOXES) {
      if (col >= box.minCol && col <= box.maxCol && row >= box.minRow && row <= box.maxRow) {
        return false;
      }
    }

    for (const wbox of BUILDING_WORLD_BOXES) {
      const bCenter = gridToWorld(wbox.gridCol, wbox.gridRow, originX, originY);
      const dx = x - bCenter.x;
      const dy = y - bCenter.y;
      if (dx >= wbox.minDx && dx <= wbox.maxDx && dy >= wbox.minDy && dy <= wbox.maxDy) {
        return false;
      }
    }

    for (const pillar of ARCH_PILLAR_COLLIDERS) {
      const center = gridToWorld(pillar.gridCol, pillar.gridRow, originX, originY);
      const px = center.x + pillar.offsetX;
      const py = center.y + pillar.offsetY;
      if (Math.hypot(x - px, y - py) <= pillar.radius) {
        return false;
      }
    }

    return true;
  }

  /**
   * Checks whether a small foot footprint centered at world (x, y) is completely
   * on walkable ground without overlapping water, walls, trees, or props.
   */
  canStandAtWorld(x: number, y: number, originX: number, originY: number): boolean {
    const rx = 8;
    const ry = 4;
    const samplePoints: Array<[number, number]> = [
      [x, y],
      [x - rx, y],
      [x + rx, y],
      [x, y - ry],
      [x, y + ry],
    ];

    for (const [sx, sy] of samplePoints) {
      if (!this.isWorldPointClear(sx, sy, originX, originY)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Finds the nearest valid standing world position around (x, y) for stuck recovery.
   */
  findNearestWalkableWorld(
    x: number,
    y: number,
    originX: number,
    originY: number,
    maxRadiusPx = 88,
  ): WorldPoint | null {
    if (this.canStandAtWorld(x, y, originX, originY)) {
      return { x, y };
    }

    for (let r = 8; r <= maxRadiusPx; r += 8) {
      for (let step = 0; step < 16; step += 1) {
        const angle = (step / 16) * Math.PI * 2;
        const cx = x + Math.cos(angle) * r;
        const cy = y + Math.sin(angle) * r * 0.72;
        if (this.canStandAtWorld(cx, cy, originX, originY)) {
          return { x: cx, y: cy };
        }
      }
    }
    return null;
  }

  /**
   * Attempts to move from (x, y) to (nextX, nextY) with smooth axis sliding
   * and gentle tangent corner-sliding around small rounded obstacles.
   */
  resolveMovement(
    x: number,
    y: number,
    nextX: number,
    nextY: number,
    originX: number,
    originY: number,
  ): { x: number; y: number; collided: boolean } {
    if (this.canStandAtWorld(nextX, nextY, originX, originY)) {
      return { x: nextX, y: nextY, collided: false };
    }

    if (this.canStandAtWorld(nextX, y, originX, originY)) {
      return { x: nextX, y, collided: true };
    }

    if (this.canStandAtWorld(x, nextY, originX, originY)) {
      return { x, y: nextY, collided: true };
    }

    const stepDist = Math.hypot(nextX - x, nextY - y);
    if (stepDist > 0.05) {
      const nudge = Math.min(2.2, stepDist * 0.85);
      for (const [ox, oy] of [
        [nudge, 0],
        [-nudge, 0],
        [0, nudge * 0.7],
        [0, -nudge * 0.7],
      ]) {
        if (this.canStandAtWorld(x + ox, y + oy, originX, originY)) {
          return { x: x + ox, y: y + oy, collided: true };
        }
      }
    }

    return { x, y, collided: true };
  }

  getWalkableMatrix(): boolean[][] {
    return this.walkable;
  }
}
