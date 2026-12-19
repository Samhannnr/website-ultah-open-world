import Phaser from 'phaser';
import { AnimalEntity, type AnimalSpawnConfig } from '../entities/AnimalEntity';
import type { WelcomeGardenMapData } from '../maps/welcomeGardenMap';
import { ensureAnimalSpriteSheets } from './AnimalSpriteFactory';
import type { CollisionGrid } from './CollisionGrid';

const WELCOME_GARDEN_ANIMALS: AnimalSpawnConfig[] = [
  {
    id: 'rabbit-clover',
    name: 'Kelinci',
    species: 'rabbit',
    homeCol: 5,
    homeRow: 12,
    roamRadius: 2,
    interactable: true,
  },
  {
    id: 'cat-mochi',
    name: 'Kucing',
    species: 'cat',
    homeCol: 7.4,
    homeRow: 6.2,
    roamRadius: 1.5,
    interactable: true,
  },
  {
    id: 'duck-pippin',
    name: 'Bebek',
    species: 'duck',
    homeCol: 9.6,
    homeRow: 12.6,
    roamRadius: 1.6,
    interactable: true,
  },
  {
    id: 'deer-maple',
    name: 'Rusa Kecil',
    species: 'deer',
    homeCol: 16.2,
    homeRow: 12.8,
    roamRadius: 1.6,
    interactable: true,
  },
  {
    id: 'squirrel-nutmeg',
    name: 'Tupai',
    species: 'squirrel',
    homeCol: 4.5,
    homeRow: 7.4,
    roamRadius: 1.2,
    interactable: true,
  },
  {
    id: 'bird-sky',
    name: 'Burung Biru',
    species: 'bird',
    homeCol: 13.6,
    homeRow: 6.4,
    roamRadius: 1.8,
    interactable: true,
    waypoints: [
      { col: 13.6, row: 6.4 },
      { col: 7.6, row: 6.4 },
      { col: 8.2, row: 12.2 },
      { col: 15.6, row: 12.0 },
    ],
  },
  {
    id: 'butterfly-rose',
    name: 'Kupu-kupu',
    species: 'butterfly',
    homeCol: 4,
    homeRow: 11,
    roamRadius: 2,
    interactable: false,
  },
  {
    id: 'butterfly-sunny',
    name: 'Kupu-kupu',
    species: 'butterfly',
    homeCol: 15,
    homeRow: 11,
    roamRadius: 2,
    interactable: false,
  },
  {
    id: 'hamster-puff',
    name: 'Hamster',
    species: 'hamster',
    homeCol: 14,
    homeRow: 14,
    roamRadius: 1,
    interactable: true,
  },
  {
    id: 'fish-koi',
    name: 'Ikan Koi',
    species: 'fish',
    homeCol: 12,
    homeRow: 8,
    roamRadius: 2,
    interactable: true,
  },
];

/**
 * Coordinates spawning, AI updates, and proximity petting for all 9 animal species.
 */
export class AnimalManager {
  private readonly animals: AnimalEntity[] = [];

  constructor(
    scene: Phaser.Scene,
    map: WelcomeGardenMapData,
    collisionGrid: CollisionGrid,
    originX: number,
    originY: number,
  ) {
    ensureAnimalSpriteSheets(scene);

    const ctx = { scene, map, collisionGrid, originX, originY };
    for (const cfg of WELCOME_GARDEN_ANIMALS) {
      this.animals.push(new AnimalEntity(ctx, cfg));
    }
  }

  update(dt: number, time: number, playerX: number, playerY: number): void {
    for (const animal of this.animals) {
      animal.update(dt, time, playerX, playerY);
    }
  }

  findNearestInteractable(playerX: number, playerY: number, maxRadius = 72): AnimalEntity | null {
    let best: AnimalEntity | null = null;
    let bestDist = maxRadius;

    for (const animal of this.animals) {
      if (!animal.interactable) {
        continue;
      }
      const d = Math.hypot(animal.x - playerX, animal.y - playerY);
      if (d < bestDist) {
        bestDist = d;
        best = animal;
      }
    }

    return best;
  }
}
