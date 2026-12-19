export const ISO_TILE_WIDTH = 72;
export const ISO_TILE_HEIGHT = 36;

export interface GridPoint {
  col: number;
  row: number;
}

export interface WorldPoint {
  x: number;
  y: number;
}

/**
 * Converts isometric grid coordinates (col, row) to 2D world pixel coordinates
 * representing the center of the diamond tile.
 */
export function gridToWorld(col: number, row: number, originX = 0, originY = 0): WorldPoint {
  const x = originX + (col - row) * (ISO_TILE_WIDTH / 2);
  const y = originY + (col + row) * (ISO_TILE_HEIGHT / 2);
  return { x, y };
}

/**
 * Converts 2D world pixel coordinates back to fractional isometric grid coordinates.
 */
export function worldToGrid(x: number, y: number, originX = 0, originY = 0): GridPoint {
  const dx = x - originX;
  const dy = y - originY;
  const halfW = ISO_TILE_WIDTH / 2;
  const halfH = ISO_TILE_HEIGHT / 2;

  const col = (dx / halfW + dy / halfH) / 2;
  const row = (dy / halfH - dx / halfW) / 2;
  return { col, row };
}

/**
 * Computes consistent depth sorting value from a world Y position and optional layer bias.
 */
export function computeDepth(worldY: number, bias = 0): number {
  return Math.round(worldY * 10) + bias;
}
