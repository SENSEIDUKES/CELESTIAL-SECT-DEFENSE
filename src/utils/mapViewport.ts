import { MAP_WIDTH, MAP_HEIGHT, GRID_SIZE } from '../gameData';
import { MapTile, Position } from '../types';

export const PATH_GRID_POINTS: Position[] = [
  { x: 0, y: 2 },
  { x: 3, y: 2 },
  { x: 3, y: 6 },
  { x: 8, y: 6 },
  { x: 8, y: 3 },
  { x: 13, y: 3 },
  { x: 13, y: 10 },
  { x: 6, y: 10 },
  { x: 6, y: 13 },
  { x: 18, y: 13 },
  { x: 18, y: 8 },
  { x: 19, y: 8 },
];

const buildPathSet = (): Set<string> => {
  const set = new Set<string>();
  for (let i = 0; i < PATH_GRID_POINTS.length - 1; i++) {
    const p1 = PATH_GRID_POINTS[i];
    const p2 = PATH_GRID_POINTS[i + 1];
    if (p1.x === p2.x) {
      const minY = Math.min(p1.y, p2.y);
      const maxY = Math.max(p1.y, p2.y);
      for (let y = minY; y <= maxY; y++) {
        set.add(`${p1.x},${y}`);
      }
    } else {
      const minX = Math.min(p1.x, p2.x);
      const maxX = Math.max(p1.x, p2.x);
      for (let x = minX; x <= maxX; x++) {
        set.add(`${x},${p1.y}`);
      }
    }
  }
  return set;
};

export const PATH_TILE_SET = buildPathSet();

/**
 * Checks whether a snapped world coordinate (center of a 40x40 tile) lies on the enemy path.
 */
export const isWorldPosOnPath = (pos: Position): boolean => {
  const tileX = Math.floor(pos.x / GRID_SIZE);
  const tileY = Math.floor(pos.y / GRID_SIZE);
  return PATH_TILE_SET.has(`${tileX},${tileY}`);
};

export const MAP_TILES: MapTile[] = (() => {
  const tiles: MapTile[] = [];
  for (let y = 0; y < 15; y++) {
    for (let x = 0; x < 20; x++) {
      const isPath = PATH_TILE_SET.has(`${x},${y}`);
      const seed = (x * 13 + y * 37) % 100;

      let type = 'grass';
      if (!isPath) {
        if (seed < 12) type = 'tree';
        else if (seed < 20) type = 'mountain';
        else if (seed < 22) type = 'sect';
        else if (seed < 30) type = 'bamboo';
      }
      tiles.push({ x, y, type, isPath, seed });
    }
  }
  return tiles;
})();

export interface MapViewportLayout {
  baseScale: number;
  effectiveScale: number;
  scaledWidth: number;
  scaledHeight: number;
  isMobileViewport: boolean;
  verticalShiftPx: number;
}

/**
 * Computes responsive scaling and exact layout box dimensions for the 800x600 game board.
 * Prevents flex layout distortion and ensures full-width rendering on mobile viewports.
 */
export const calculateMapViewportLayout = (
  containerWidth: number,
  containerHeight: number,
  zoomMultiplier: number = 1,
  activeSelectionY: number | null = null,
  isDrawerOpen: boolean = false
): MapViewportLayout => {
  const safeWidth = Math.max(240, containerWidth);
  const safeHeight = Math.max(180, containerHeight);
  const isMobileViewport = safeWidth < 640;

  // On mobile, use minimal horizontal margin so the 20x15 map spans nearly edge-to-edge.
  const horizontalPadding = isMobileViewport ? 4 : 24;
  const verticalPadding = isMobileViewport ? 4 : 24;

  const availableWidth = Math.max(200, safeWidth - horizontalPadding);
  const availableHeight = Math.max(150, safeHeight - verticalPadding);

  const scaleX = availableWidth / MAP_WIDTH;
  const scaleY = availableHeight / MAP_HEIGHT;

  const baseScale = Math.min(scaleX, scaleY);
  const effectiveScale = Number((baseScale * zoomMultiplier).toFixed(4));

  const scaledWidth = Math.round(MAP_WIDTH * effectiveScale);
  const scaledHeight = Math.round(MAP_HEIGHT * effectiveScale);

  // When the mobile bottom sheet is open and the player selected a tile in the lower half,
  // smoothly shift the map upward if needed so the selected tile stays clearly visible above the sheet.
  let verticalShiftPx = 0;
  if (isMobileViewport && isDrawerOpen && activeSelectionY !== null && zoomMultiplier === 1) {
    const drawerEstimatedHeight = 148;
    const freeSpaceBelowMap = Math.max(0, (safeHeight - scaledHeight) / 2);
    const overlapHeight = Math.max(0, drawerEstimatedHeight - freeSpaceBelowMap);
    if (overlapHeight > 0 && activeSelectionY > MAP_HEIGHT * 0.6) {
      verticalShiftPx = -Math.min(overlapHeight + 12, Math.round(scaledHeight * 0.28));
    }
  }

  return {
    baseScale,
    effectiveScale,
    scaledWidth,
    scaledHeight,
    isMobileViewport,
    verticalShiftPx,
  };
};
