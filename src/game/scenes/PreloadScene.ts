import Phaser from 'phaser';
import { ANIMAL_FRAME_SIZE, ensureAnimalSpriteSheets, type AnimalSpecies } from '../systems/AnimalSpriteFactory';
import {
  DIRRA_FRAME_HEIGHT,
  DIRRA_FRAME_WIDTH,
  DIRRA_SHEET_KEY,
  ensureDirraSpriteSheet,
} from '../systems/DirraSpriteFactory';

const ANIMAL_SPECIES: AnimalSpecies[] = [
  'rabbit',
  'cat',
  'duck',
  'deer',
  'squirrel',
  'bird',
  'butterfly',
  'hamster',
  'fish',
];

const ENVIRONMENT_IMAGES = [
  'tile-grass',
  'tile-flowerGrass',
  'tile-path',
  'tile-water',
  'tile-bridge',
  'prop-pinkTree',
  'prop-greenTree',
];

const BUILDING_IMAGES = [
  'prop-cottage',
  'prop-gazebo',
  'prop-gallery',
  'prop-trailArch',
  'prop-castle',
];

const OBJECT_IMAGES = [
  'prop-bench',
  'prop-lamp',
  'prop-fenceH',
  'prop-fenceV',
  'prop-flowerBed',
  'prop-signpost',
  'prop-gate',
  'prop-rock',
];

/**
 * Loads transparent PNG sprite sheets, distinct landmark buildings/objects,
 * and P0 storybook environment/cottage/pond/bridge/tree assets before starting WelcomeGardenScene.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;

    const label = this.add
      .text(cx, cy - 22, "Menyiapkan Dirra's Little World...", {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '16px',
        color: '#493B59',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(cx, cy + 12, 220, 14, 0xfff8ed, 0.9);
    barBg.setStrokeStyle(2, 0xffd6e7);
    const barFill = this.add.rectangle(cx - 106, cy + 12, 4, 8, 0xf49ac1, 1).setOrigin(0, 0.5);

    this.load.on('progress', (value: number) => {
      barFill.width = Math.max(4, 212 * value);
    });

    this.load.once('complete', () => {
      label.destroy();
      barBg.destroy();
      barFill.destroy();
    });

    // Character sprite sheet
    this.load.spritesheet(DIRRA_SHEET_KEY, '/assets/characters/dirra/dirra-spritesheet.png', {
      frameWidth: DIRRA_FRAME_WIDTH,
      frameHeight: DIRRA_FRAME_HEIGHT,
    });

    // Animal sprite sheets
    for (const species of ANIMAL_SPECIES) {
      this.load.spritesheet(`animal-${species}`, `/assets/animals/${species}.png`, {
        frameWidth: ANIMAL_FRAME_SIZE,
        frameHeight: ANIMAL_FRAME_SIZE,
      });
    }

    // Legacy/backup environment, distinct buildings, and objects
    for (const key of ENVIRONMENT_IMAGES) {
      this.load.image(key, `/assets/environment/${key}.png`);
    }
    for (const key of BUILDING_IMAGES) {
      this.load.image(key, `/assets/buildings/${key}.png`);
    }
    for (const key of OBJECT_IMAGES) {
      this.load.image(key, `/assets/objects/${key}.png`);
    }

    // P0 Storybook Visual Assets
    for (let v = 0; v < 4; v += 1) {
      this.load.image(`p0-grass-${v}`, `/assets/prototype-p0/tile-grass-${v}.png`);
    }
    for (let v = 0; v < 3; v += 1) {
      this.load.image(`p0-path-${v}`, `/assets/prototype-p0/tile-path-${v}.png`);
      this.load.image(`p0-stones-${v}`, `/assets/prototype-p0/path-stones-${v}.png`);
    }
    for (let v = 0; v < 2; v += 1) {
      this.load.image(`p0-wildflower-${v}`, `/assets/prototype-p0/wildflower-${v}.png`);
    }
    this.load.image('p0-pond-garden', '/assets/prototype-p0/pond-garden-organic.png');
    this.load.image('p0-bridge', '/assets/prototype-p0/prop-bridge-unified.png');
    this.load.image('p0-cottage-25d', '/assets/prototype-p0/prop-cottage-25d.png');
    this.load.image('p0-tree-pink-trunk', '/assets/prototype-p0/tree-pink-trunk.png');
    this.load.image('p0-tree-green-trunk', '/assets/prototype-p0/tree-green-trunk.png');
    this.load.image('p0-tree-pink-round', '/assets/prototype-p0/tree-pink-canopy.png');
    this.load.image('p0-tree-pink-twin', '/assets/prototype-p0/tree-pink-canopy-b.png');
    this.load.image('p0-tree-green-round', '/assets/prototype-p0/tree-green-canopy.png');
    this.load.image('p0-tree-green-twin', '/assets/prototype-p0/tree-green-canopy-b.png');
    this.load.image('p0-bush-a', '/assets/prototype-p0/prop-bush.png');
    this.load.image('p0-bush-b', '/assets/prototype-p0/prop-bush-b.png');
  }

  create(): void {
    ensureDirraSpriteSheet(this);
    ensureAnimalSpriteSheets(this);
    this.scene.start('WelcomeGardenScene');
  }
}
