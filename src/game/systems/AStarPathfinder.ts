import type { GridPoint } from '../utils/isoMath';
import type { CollisionGrid } from './CollisionGrid';

interface PathNode {
  col: number;
  row: number;
  g: number;
  f: number;
  parentKey: string | null;
}

const DIRECTIONS: Array<{ dc: number; dr: number; cost: number; isDiagonal: boolean }> = [
  { dc: 0, dr: -1, cost: 1, isDiagonal: false },
  { dc: 1, dr: 0, cost: 1, isDiagonal: false },
  { dc: 0, dr: 1, cost: 1, isDiagonal: false },
  { dc: -1, dr: 0, cost: 1, isDiagonal: false },
  { dc: 1, dr: -1, cost: Math.SQRT2, isDiagonal: true },
  { dc: 1, dr: 1, cost: Math.SQRT2, isDiagonal: true },
  { dc: -1, dr: 1, cost: Math.SQRT2, isDiagonal: true },
  { dc: -1, dr: -1, cost: Math.SQRT2, isDiagonal: true },
];

function keyOf(col: number, row: number): string {
  return `${col},${row}`;
}

function octileHeuristic(a: GridPoint, b: GridPoint): number {
  const dx = Math.abs(a.col - b.col);
  const dy = Math.abs(a.row - b.row);
  return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
}

/**
 * Grid-based A* pathfinder for isometric navigation with diagonal corner-cutting prevention.
 */
export class AStarPathfinder {
  private readonly grid: CollisionGrid;

  constructor(grid: CollisionGrid) {
    this.grid = grid;
  }

  findPath(start: GridPoint, goal: GridPoint): GridPoint[] {
    const startCol = Math.round(start.col);
    const startRow = Math.round(start.row);
    const goalCol = Math.round(goal.col);
    const goalRow = Math.round(goal.row);

    if (!this.grid.isTileWalkable(goalCol, goalRow)) {
      return [];
    }

    if (startCol === goalCol && startRow === goalRow) {
      return [];
    }

    const startKey = keyOf(startCol, startRow);
    const goalKey = keyOf(goalCol, goalRow);

    const openMap = new Map<string, PathNode>();
    const allNodes = new Map<string, PathNode>();
    const closed = new Set<string>();

    const startNode: PathNode = {
      col: startCol,
      row: startRow,
      g: 0,
      f: octileHeuristic({ col: startCol, row: startRow }, { col: goalCol, row: goalRow }),
      parentKey: null,
    };

    openMap.set(startKey, startNode);
    allNodes.set(startKey, startNode);

    while (openMap.size > 0) {
      let currentKey = '';
      let current: PathNode | undefined;

      for (const [k, node] of openMap) {
        if (!current || node.f < current.f) {
          current = node;
          currentKey = k;
        }
      }

      if (!current) {
        break;
      }

      if (currentKey === goalKey) {
        return this.reconstructPath(allNodes, currentKey);
      }

      openMap.delete(currentKey);
      closed.add(currentKey);

      for (const dir of DIRECTIONS) {
        const nextCol = current.col + dir.dc;
        const nextRow = current.row + dir.dr;
        const nextKey = keyOf(nextCol, nextRow);

        if (closed.has(nextKey) || !this.grid.isTileWalkable(nextCol, nextRow)) {
          continue;
        }

        // Prevent cutting corners diagonally around blocked tiles
        if (dir.isDiagonal) {
          const adjA = this.grid.isTileWalkable(current.col + dir.dc, current.row);
          const adjB = this.grid.isTileWalkable(current.col, current.row + dir.dr);
          if (!adjA || !adjB) {
            continue;
          }
        }

        const tentativeG = current.g + dir.cost;
        const existing = allNodes.get(nextKey);

        if (!existing || tentativeG < existing.g) {
          const updated: PathNode = {
            col: nextCol,
            row: nextRow,
            g: tentativeG,
            f: tentativeG + octileHeuristic({ col: nextCol, row: nextRow }, { col: goalCol, row: goalRow }),
            parentKey: currentKey,
          };
          allNodes.set(nextKey, updated);
          openMap.set(nextKey, updated);
        }
      }
    }

    return [];
  }

  /**
   * Finds nearest walkable grid tile within radius for resilient path recovery.
   */
  findNearestWalkableTile(target: GridPoint, maxRadius = 3): GridPoint | null {
    const tc = Math.round(target.col);
    const tr = Math.round(target.row);
    if (this.grid.isTileWalkable(tc, tr)) {
      return { col: tc, row: tr };
    }

    for (let r = 1; r <= maxRadius; r += 1) {
      let best: { tile: GridPoint; dist: number } | null = null;
      for (let dc = -r; dc <= r; dc += 1) {
        for (let dr = -r; dr <= r; dr += 1) {
          const nc = tc + dc;
          const nr = tr + dr;
          if (!this.grid.isTileWalkable(nc, nr)) {
            continue;
          }
          const d = Math.hypot(nc - target.col, nr - target.row);
          if (!best || d < best.dist) {
            best = { tile: { col: nc, row: nr }, dist: d };
          }
        }
      }
      if (best) {
        return best.tile;
      }
    }
    return null;
  }

  private reconstructPath(allNodes: Map<string, PathNode>, goalKey: string): GridPoint[] {
    const reversed: GridPoint[] = [];
    let cursorKey: string | null = goalKey;

    while (cursorKey) {
      const node = allNodes.get(cursorKey);
      if (!node) {
        break;
      }
      if (node.parentKey !== null) {
        reversed.push({ col: node.col, row: node.row });
      }
      cursorKey = node.parentKey;
    }

    return reversed.reverse();
  }
}
