import type { Direction4, LocationId } from '../../types/game';

export type TileKind = 'grass' | 'flowerGrass' | 'path' | 'water' | 'bridge';

export type PropKind =
  | 'cottage'
  | 'gazebo'
  | 'gallery'
  | 'trailArch'
  | 'castle'
  | 'pinkTree'
  | 'greenTree'
  | 'bench'
  | 'lamp'
  | 'fenceH'
  | 'fenceV'
  | 'flowerBed'
  | 'signpost'
  | 'gate'
  | 'rock';

export interface WorldPropPlacement {
  id: string;
  kind: PropKind;
  col: number;
  row: number;
  blockedOffsets: Array<{ dc: number; dr: number }>;
  depthOffsetY?: number;
  label?: string;
}

export interface LocationDoorPlacement {
  id: string;
  locationId: LocationId;
  name: string;
  doorCol: number;
  doorRow: number;
  badgeCol: number;
  badgeRow: number;
  radius: number;
}

export type InteractiveObjectKind =
  | 'welcome_sign'
  | 'gazebo_spot'
  | 'gate_spot'
  | 'bench_spot'
  | 'pond_spot'
  | 'flower_pick';

export interface InteractiveObjectPlacement {
  id: string;
  label: string;
  col: number;
  row: number;
  radius: number;
  kind: InteractiveObjectKind;
  faceDir?: Direction4;
  seatCol?: number;
  seatRow?: number;
  seatFace?: Direction4;
  seatDepthOffset?: number;
  exitCol?: number;
  exitRow?: number;
  propId?: string;
}

export interface SeatAnchorSpec {
  col: number;
  row: number;
  faceDir: Direction4;
}

export interface WorldSeatPlacement {
  id: string;
  propId: string;
  kind: 'bench' | 'gazebo';
  label: string;
  approachCol: number;
  approachRow: number;
  dirraSeat: SeatAnchorSpec;
  farellSeat: SeatAnchorSpec;
  dirraExit: { col: number; row: number };
  farellExit: { col: number; row: number };
  seatDepthOffset: number;
}

export interface WelcomeGardenMapData {
  id: LocationId;
  cols: number;
  rows: number;
  spawn: { col: number; row: number };
  tiles: TileKind[][];
  props: WorldPropPlacement[];
  doors: LocationDoorPlacement[];
  interactiveObjects: InteractiveObjectPlacement[];
  seats: WorldSeatPlacement[];
}

const COLS = 22;
const ROWS = 22;

function createBaseTiles(): TileKind[][] {
  const tiles: TileKind[][] = Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: COLS }, (_, c) => {
      if ((r + c) % 5 === 0 || (r * 3 + c) % 7 === 0) {
        return 'flowerGrass';
      }
      return 'grass';
    }),
  );

  // Main South Path from Gate (row 20) up to Birthday Castle (row 3)
  for (let r = 3; r <= 20; r += 1) {
    tiles[r][9] = 'path';
    tiles[r][10] = 'path';
  }

  // Horizontal Garden Path connecting Memory Gallery (west) -> Crossroads -> Bridge -> Memory Trail (east)
  for (let c = 3; c <= 18; c += 1) {
    tiles[9][c] = 'path';
    tiles[10][c] = 'path';
  }

  // Path branch up to Little Things House (Cottage) front door
  for (let r = 5; r <= 8; r += 1) {
    tiles[r][5] = 'path';
    tiles[r][6] = 'path';
  }

  // Path branch up to Gazebo entrance
  for (let r = 5; r <= 8; r += 1) {
    tiles[r][14] = 'path';
    tiles[r][15] = 'path';
  }

  // Pond (Kolam) spanning rows 6..12, cols 11..13
  const pondCoords: Array<[number, number]> = [
    [6, 12],
    [7, 11],
    [7, 12],
    [7, 13],
    [8, 11],
    [8, 12],
    [8, 13],
    [9, 11],
    [9, 12],
    [9, 13],
    [10, 11],
    [10, 12],
    [10, 13],
    [11, 11],
    [11, 12],
    [11, 13],
    [12, 12],
    [12, 13],
  ];
  for (const [r, c] of pondCoords) {
    tiles[r][c] = 'water';
  }

  // Wooden bridge crossing the pond
  for (let c = 11; c <= 13; c += 1) {
    tiles[9][c] = 'bridge';
    tiles[10][c] = 'bridge';
  }

  return tiles;
}

const PROPS: WorldPropPlacement[] = [
  // Little Things House (Cottage) at north-west
  {
    id: 'little-things-cottage',
    kind: 'cottage',
    col: 5,
    row: 4,
    blockedOffsets: [
      { dc: -1, dr: -1 },
      { dc: 0, dr: -1 },
      { dc: 1, dr: -1 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 0 },
      { dc: 1, dr: 0 },
    ],
    depthOffsetY: 16,
    label: 'Little Things House',
  },

  // Birthday Castle at north-center (aligned symmetrically behind royal double doors on cols 9..10)
  {
    id: 'birthday-castle-building',
    kind: 'castle',
    col: 9,
    row: 2,
    blockedOffsets: [
      { dc: -1, dr: -1 },
      { dc: 0, dr: -1 },
      { dc: 1, dr: -1 },
      { dc: 2, dr: -1 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 0 },
      { dc: 1, dr: 0 },
      { dc: 2, dr: 0 },
    ],
    depthOffsetY: 18,
    label: 'Birthday Castle',
  },

  // Memory Gallery at west wing (front doorstep at col 3, row 10 stays walkable)
  {
    id: 'memory-gallery-building',
    kind: 'gallery',
    col: 2,
    row: 10,
    blockedOffsets: [
      { dc: -1, dr: -1 },
      { dc: 0, dr: -1 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 0 },
    ],
    depthOffsetY: 16,
    label: 'Memory Gallery',
  },

  // Gazebo at north-east
  {
    id: 'welcome-gazebo',
    kind: 'gazebo',
    col: 15,
    row: 4,
    blockedOffsets: [
      { dc: -1, dr: -1 },
      { dc: 0, dr: -1 },
      { dc: 1, dr: -1 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 0 },
      { dc: 1, dr: 0 },
    ],
    depthOffsetY: 14,
    label: 'Gazebo Taman',
  },

  // Memory Trail Archway at east wing (pillar posts blocked continuously via ARCH_PILLAR_COLLIDERS)
  {
    id: 'memory-trail-arch',
    kind: 'trailArch',
    col: 18,
    row: 9.5,
    blockedOffsets: [{ dc: 1, dr: 0 }],
    depthOffsetY: 18,
    label: 'Memory Trail',
  },

  // Pink flowering trees (spaced cleanly so none block doors or roofs)
  { id: 'pink-tree-1', kind: 'pinkTree', col: 2, row: 3, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'pink-tree-2', kind: 'pinkTree', col: 7.4, row: 4.4, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'pink-tree-3', kind: 'pinkTree', col: 18, row: 6, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'pink-tree-4', kind: 'pinkTree', col: 3, row: 15, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'pink-tree-5', kind: 'pinkTree', col: 15.5, row: 16.4, blockedOffsets: [{ dc: 0, dr: 0 }] },

  // Green trees
  { id: 'green-tree-1', kind: 'greenTree', col: 2, row: 7, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'green-tree-2', kind: 'greenTree', col: 18, row: 3, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'green-tree-3', kind: 'greenTree', col: 17.5, row: 14.2, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'green-tree-4', kind: 'greenTree', col: 6, row: 18, blockedOffsets: [{ dc: 0, dr: 0 }] },

  // Benches (bench-2 placed on dry meadow clear of pond shoreline)
  { id: 'bench-1', kind: 'bench', col: 7, row: 8, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'bench-2', kind: 'bench', col: 14.8, row: 13.4, blockedOffsets: [{ dc: 0, dr: 0 }] },

  // Garden lamps (spaced cleanly on path edges away from arches & bushes)
  { id: 'lamp-1', kind: 'lamp', col: 8, row: 11, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'lamp-2', kind: 'lamp', col: 11, row: 15, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'lamp-3', kind: 'lamp', col: 4, row: 8, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'lamp-4', kind: 'lamp', col: 16.5, row: 11.1, blockedOffsets: [{ dc: 0, dr: 0 }] },

  // Welcome Signpost (Mission starter in Welcome Garden)
  { id: 'signpost-main', kind: 'signpost', col: 8, row: 14, blockedOffsets: [{ dc: 0, dr: 0 }] },

  // Entrance Gate (only stone pillar edges block; archway path cols 9..10 stays open)
  {
    id: 'welcome-gate',
    kind: 'gate',
    col: 9,
    row: 20,
    blockedOffsets: [
      { dc: -1, dr: 0 },
      { dc: 2, dr: 0 },
    ],
    depthOffsetY: 12,
    label: 'Gerbang Taman',
  },

  // Fences connected cleanly toward South Gate pillars and Gallery west garden edge
  { id: 'fence-s1', kind: 'fenceH', col: 5.8, row: 20, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'fence-s2', kind: 'fenceH', col: 6.7, row: 20, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'fence-s3', kind: 'fenceH', col: 7.6, row: 20, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'fence-s4', kind: 'fenceH', col: 11.4, row: 20, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'fence-s5', kind: 'fenceH', col: 12.3, row: 20, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'fence-s6', kind: 'fenceH', col: 13.2, row: 20, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'fence-w1', kind: 'fenceV', col: 1, row: 11.4, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'fence-w2', kind: 'fenceV', col: 1, row: 12.3, blockedOffsets: [{ dc: 0, dr: 0 }] },

  // Flower beds
  { id: 'flowers-1', kind: 'flowerBed', col: 4, row: 12, blockedOffsets: [] },
  { id: 'flowers-2', kind: 'flowerBed', col: 7, row: 15, blockedOffsets: [] },
  { id: 'flowers-3', kind: 'flowerBed', col: 15, row: 11, blockedOffsets: [] },
  { id: 'flowers-4', kind: 'flowerBed', col: 12, row: 5, blockedOffsets: [] },

  // Pond rocks placed cleanly along shoreline outside path & bridge
  { id: 'rock-1', kind: 'rock', col: 13.6, row: 7.2, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'rock-2', kind: 'rock', col: 11, row: 12.6, blockedOffsets: [{ dc: 0, dr: 0 }] },
  { id: 'rock-3', kind: 'rock', col: 13.4, row: 12.4, blockedOffsets: [{ dc: 0, dr: 0 }] },
];

const DOORS: LocationDoorPlacement[] = [
  {
    id: 'door-memory-gallery',
    locationId: 'memory_gallery',
    name: 'Memory Gallery',
    doorCol: 3.1,
    doorRow: 10.35,
    badgeCol: 1.9,
    badgeRow: 8.35,
    radius: 76,
  },
  {
    id: 'door-little-things',
    locationId: 'little_things_house',
    name: 'Little Things House',
    doorCol: 5.1,
    doorRow: 5.1,
    badgeCol: 4.8,
    badgeRow: 2.3,
    radius: 76,
  },
  {
    id: 'door-memory-trail',
    locationId: 'memory_trail',
    name: 'Memory Trail',
    doorCol: 17.75,
    doorRow: 9.8,
    badgeCol: 17.8,
    badgeRow: 8.2,
    radius: 76,
  },
  {
    id: 'door-birthday-castle',
    locationId: 'birthday_castle',
    name: 'Birthday Castle',
    doorCol: 10,
    doorRow: 2.8,
    badgeCol: 9.5,
    badgeRow: 0.25,
    radius: 78,
  },
];

const WORLD_SEATS: WorldSeatPlacement[] = [
  {
    id: 'seat-bench-1',
    propId: 'bench-1',
    kind: 'bench',
    label: 'Bangku Barat',
    approachCol: 7,
    approachRow: 9.1,
    dirraSeat: { col: 6.72, row: 8.28, faceDir: 'down' },
    farellSeat: { col: 7.22, row: 7.86, faceDir: 'down' },
    dirraExit: { col: 6.8, row: 9.25 },
    farellExit: { col: 7.4, row: 9.15 },
    seatDepthOffset: 10,
  },
  {
    id: 'seat-bench-2',
    propId: 'bench-2',
    kind: 'bench',
    label: 'Bangku Timur',
    approachCol: 14.8,
    approachRow: 14.2,
    dirraSeat: { col: 14.52, row: 13.68, faceDir: 'down' },
    farellSeat: { col: 15.02, row: 13.26, faceDir: 'down' },
    dirraExit: { col: 14.7, row: 14.35 },
    farellExit: { col: 15.35, row: 14.15 },
    seatDepthOffset: 10,
  },
  {
    id: 'seat-gazebo',
    propId: 'welcome-gazebo',
    kind: 'gazebo',
    label: 'Gazebo Taman',
    approachCol: 15,
    approachRow: 5.15,
    dirraSeat: { col: 14.5, row: 4.05, faceDir: 'down' },
    farellSeat: { col: 15.1, row: 3.65, faceDir: 'down' },
    dirraExit: { col: 14.4, row: 5.45 },
    farellExit: { col: 15.2, row: 5.45 },
    seatDepthOffset: 14,
  },
];

const INTERACTIVE_OBJECTS: InteractiveObjectPlacement[] = [
  {
    id: 'obj-welcome-sign',
    label: 'Baca Papan Sambutan',
    col: 8.5,
    row: 14.5,
    radius: 72,
    kind: 'welcome_sign',
    faceDir: 'up',
    propId: 'signpost-main',
  },
  {
    id: 'obj-gazebo-spot',
    label: 'Duduk di Gazebo',
    col: 15,
    row: 5.1,
    radius: 74,
    kind: 'gazebo_spot',
    faceDir: 'up',
    seatCol: 14.5,
    seatRow: 4.05,
    seatFace: 'down',
    seatDepthOffset: 14,
    exitCol: 14.5,
    exitRow: 5.45,
    propId: 'welcome-gazebo',
  },
  {
    id: 'obj-gate-spot',
    label: 'Lihat Gerbang Taman',
    col: 9.5,
    row: 19.3,
    radius: 68,
    kind: 'gate_spot',
    faceDir: 'down',
    propId: 'welcome-gate',
  },
  {
    id: 'obj-bench-1',
    label: 'Duduk di Bangku Barat',
    col: 7,
    row: 8.95,
    radius: 60,
    kind: 'bench_spot',
    faceDir: 'up',
    seatCol: 6.95,
    seatRow: 8.1,
    seatFace: 'down',
    seatDepthOffset: 10,
    exitCol: 7,
    exitRow: 9.25,
    propId: 'bench-1',
  },
  {
    id: 'obj-bench-2',
    label: 'Duduk di Bangku Timur',
    col: 14.8,
    row: 14.2,
    radius: 64,
    kind: 'bench_spot',
    faceDir: 'up',
    seatCol: 14.75,
    seatRow: 13.5,
    seatFace: 'down',
    seatDepthOffset: 10,
    exitCol: 14.8,
    exitRow: 14.35,
    propId: 'bench-2',
  },
  {
    id: 'obj-pond-spot',
    label: 'Lihat Kolam Koi',
    col: 10.65,
    row: 7.25,
    radius: 62,
    kind: 'pond_spot',
    faceDir: 'right',
  },
  {
    id: 'obj-flower-west',
    label: 'Petik Kelopak Bunga',
    col: 4.5,
    row: 11.4,
    radius: 58,
    kind: 'flower_pick',
    faceDir: 'down',
    propId: 'flowers-1',
  },
  {
    id: 'obj-flower-east',
    label: 'Sentuh Bunga Taman',
    col: 14.9,
    row: 10.4,
    radius: 58,
    kind: 'flower_pick',
    faceDir: 'down',
    propId: 'flowers-3',
  },
];

export const WELCOME_GARDEN_MAP: WelcomeGardenMapData = {
  id: 'welcome_garden',
  cols: COLS,
  rows: ROWS,
  spawn: { col: 9.5, row: 16.5 },
  tiles: createBaseTiles(),
  props: PROPS,
  doors: DOORS,
  interactiveObjects: INTERACTIVE_OBJECTS,
  seats: WORLD_SEATS,
};
