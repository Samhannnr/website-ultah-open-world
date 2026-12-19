import Phaser from 'phaser';
import { DirraPlayer } from '../entities/DirraPlayer';
import {
  DIRRA_FRAME_HEIGHT,
  DIRRA_FRAME_WIDTH,
  DIRRA_SHEET_KEY,
} from '../systems/DirraSpriteFactory';
import { computeDepth, gridToWorld, ISO_TILE_HEIGHT, ISO_TILE_WIDTH } from '../utils/isoMath';

interface P0TreePlacement {
  col: number;
  row: number;
  color: 'pink' | 'green';
  shape: 'round' | 'twin';
  scale: number;
}

/**
 * Isolated P0 Visual Quality Prototype Scene (accessible via ?p0=1).
 * Refined composition with:
 * - Calm seamless meadow tiles + organic scattered wildflower/tuft clusters
 * - Continuous sandy garden lane + staggered cross-tile flagstone clusters
 * - Mix of pink blossom & mint-green trees (2 canopy shapes each, varied scales)
 * - Unobstructed organic pond & unified arched wooden bridge centerpiece
 * - 2.5D isometric cottage & Dirra scale comparison
 */
export class PrototypeP0Scene extends Phaser.Scene {
  private readonly cols = 12;
  private readonly rows = 12;
  private readonly originX = 640;
  private readonly originY = 195;

  private dirra?: DirraPlayer;
  private canopyTweens: Phaser.Tweens.Tween[] = [];
  private rippleSprites: Array<{ line: Phaser.GameObjects.Ellipse; baseAlpha: number; phase: number }> = [];

  constructor() {
    super({ key: 'PrototypeP0Scene' });
  }

  preload(): void {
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

    this.load.image('p0-pond', '/assets/prototype-p0/pond-organic.png');
    this.load.image('p0-bridge', '/assets/prototype-p0/prop-bridge-unified.png');
    this.load.image('p0-cottage', '/assets/prototype-p0/prop-cottage-25d.png');

    this.load.image('p0-tree-pink-trunk', '/assets/prototype-p0/tree-pink-trunk.png');
    this.load.image('p0-tree-green-trunk', '/assets/prototype-p0/tree-green-trunk.png');
    this.load.image('p0-tree-pink-round', '/assets/prototype-p0/tree-pink-canopy.png');
    this.load.image('p0-tree-pink-twin', '/assets/prototype-p0/tree-pink-canopy-b.png');
    this.load.image('p0-tree-green-round', '/assets/prototype-p0/tree-green-canopy.png');
    this.load.image('p0-tree-green-twin', '/assets/prototype-p0/tree-green-canopy-b.png');

    this.load.image('p0-bush-a', '/assets/prototype-p0/prop-bush.png');
    this.load.image('p0-bush-b', '/assets/prototype-p0/prop-bush-b.png');

    if (!this.textures.exists(DIRRA_SHEET_KEY)) {
      this.load.spritesheet(DIRRA_SHEET_KEY, '/assets/characters/dirra/dirra-spritesheet.png', {
        frameWidth: DIRRA_FRAME_WIDTH,
        frameHeight: DIRRA_FRAME_HEIGHT,
      });
    }
  }

  create(): void {
    this.renderIslandDepthRim();
    this.renderSeamlessTerrainAndPathStones();
    this.renderOrganicPondAndBridge();
    this.renderIsometricCottage();
    this.renderStorybookVegetation();
    this.renderDirraForScale();

    this.setupCamera();
  }

  update(time: number): void {
    for (const r of this.rippleSprites) {
      r.line.setAlpha(r.baseAlpha * (0.55 + 0.45 * Math.sin(time * 0.0024 + r.phase)));
      const s = 1 + 0.06 * Math.sin(time * 0.002 + r.phase);
      r.line.setScale(s, s * 0.96);
    }
  }

  private renderIslandDepthRim(): void {
    const g = this.add.graphics();
    const soilDepth = 26;
    const mossLip = 7;

    for (let c = 0; c < this.cols; c += 1) {
      const p = gridToWorld(c, this.rows - 1, this.originX, this.originY);
      g.fillStyle(0xd9bfa5, 1);
      g.beginPath();
      g.moveTo(p.x - ISO_TILE_WIDTH / 2, p.y);
      g.lineTo(p.x, p.y + ISO_TILE_HEIGHT / 2);
      g.lineTo(p.x, p.y + ISO_TILE_HEIGHT / 2 + soilDepth);
      g.lineTo(p.x - ISO_TILE_WIDTH / 2, p.y + soilDepth);
      g.closePath();
      g.fillPath();

      g.fillStyle(0x9fd6b7, 1);
      g.beginPath();
      g.moveTo(p.x - ISO_TILE_WIDTH / 2, p.y);
      g.lineTo(p.x, p.y + ISO_TILE_HEIGHT / 2);
      g.lineTo(p.x, p.y + ISO_TILE_HEIGHT / 2 + mossLip);
      g.lineTo(p.x - ISO_TILE_WIDTH / 2, p.y + mossLip);
      g.closePath();
      g.fillPath();
    }

    for (let r = 0; r < this.rows; r += 1) {
      const p = gridToWorld(this.cols - 1, r, this.originX, this.originY);
      g.fillStyle(0xc8ad94, 1);
      g.beginPath();
      g.moveTo(p.x + ISO_TILE_WIDTH / 2, p.y);
      g.lineTo(p.x, p.y + ISO_TILE_HEIGHT / 2);
      g.lineTo(p.x, p.y + ISO_TILE_HEIGHT / 2 + soilDepth);
      g.lineTo(p.x + ISO_TILE_WIDTH / 2, p.y + soilDepth);
      g.closePath();
      g.fillPath();

      g.fillStyle(0x8ec8a7, 1);
      g.beginPath();
      g.moveTo(p.x + ISO_TILE_WIDTH / 2, p.y);
      g.lineTo(p.x, p.y + ISO_TILE_HEIGHT / 2);
      g.lineTo(p.x, p.y + ISO_TILE_HEIGHT / 2 + mossLip);
      g.lineTo(p.x + ISO_TILE_WIDTH / 2, p.y + mossLip);
      g.closePath();
      g.fillPath();
    }

    g.setDepth(-1000);
  }

  private renderSeamlessTerrainAndPathStones(): void {
    const pathTiles = new Set<string>([
      '3,5',
      '4,5',
      '4,6',
      '5,6',
      '4,7',
      '4,8',
      '4,9',
      '4,10',
      '4,11',
      '9,6',
      '10,6',
    ]);

    for (let r = 0; r < this.rows; r += 1) {
      for (let c = 0; c < this.cols; c += 1) {
        const pos = gridToWorld(c, r, this.originX, this.originY);
        const hash = Math.abs((c * 73856093) ^ (r * 19349663));
        const key = `${c},${r}`;

        if (pathTiles.has(key)) {
          const variant = hash % 3;
          const tile = this.add.image(pos.x, pos.y, `p0-path-${variant}`);
          tile.setDepth(-490);
        } else {
          const variant = hash % 4;
          const tile = this.add.image(pos.x, pos.y, `p0-grass-${variant}`);
          tile.setDepth(-500);
        }
      }
    }

    // Staggered cross-tile stone clusters placed organically along the sandy lane
    // (varied fractional coordinates, scales, and flips avoid any per-tile stamp look)
    const stoneClusters: Array<{
      col: number;
      row: number;
      variant: number;
      scale: number;
      flipX?: boolean;
    }> = [
      // Cottage doorstep down toward crossroads
      { col: 3.1, row: 4.85, variant: 1, scale: 0.96 },
      { col: 3.75, row: 5.3, variant: 0, scale: 1.05 },
      { col: 4.2, row: 5.8, variant: 2, scale: 0.94, flipX: true },
      // Crossroads approaching bridge
      { col: 4.85, row: 6.05, variant: 0, scale: 1.02, flipX: true },
      { col: 5.35, row: 6.0, variant: 1, scale: 0.9 },
      // East exit past bridge
      { col: 9.25, row: 6.0, variant: 2, scale: 0.95 },
      { col: 10.05, row: 6.08, variant: 0, scale: 0.98 },
      // South entrance path (varied spacing & gentle curve)
      { col: 4.05, row: 6.65, variant: 1, scale: 0.96, flipX: true },
      { col: 4.0, row: 7.45, variant: 2, scale: 1.04 },
      { col: 4.12, row: 8.2, variant: 0, scale: 0.92 },
      { col: 3.95, row: 8.95, variant: 1, scale: 1.02 },
      { col: 4.08, row: 9.75, variant: 2, scale: 0.96, flipX: true },
      { col: 4.0, row: 10.55, variant: 0, scale: 1.04 },
    ];

    for (const sc of stoneClusters) {
      const pos = gridToWorld(sc.col, sc.row, this.originX, this.originY);
      const stones = this.add.image(pos.x, pos.y, `p0-stones-${sc.variant}`);
      stones.setScale(sc.scale);
      if (sc.flipX) {
        stones.setFlipX(true);
      }
      stones.setDepth(-480);
    }
  }

  private renderOrganicPondAndBridge(): void {
    const pondCenter = gridToWorld(7.25, 6.15, this.originX, this.originY);
    const pond = this.add.image(pondCenter.x, pondCenter.y, 'p0-pond');
    pond.setOrigin(0.5, 0.52);
    pond.setDepth(-460);

    for (const [dx, dy, w, phase] of [
      [-48, -14, 24, 0],
      [42, -6, 20, 1.8],
      [-26, 22, 22, 3.1],
    ]) {
      const line = this.add.ellipse(pondCenter.x + dx, pondCenter.y + dy, w, 6);
      line.setStrokeStyle(1.4, 0xffffff, 0.65);
      line.setDepth(-455);
      this.rippleSprites.push({ line, baseAlpha: 0.72, phase });
    }

    const bridgeCenter = gridToWorld(7.2, 5.98, this.originX, this.originY);
    const bridge = this.add.image(bridgeCenter.x, bridgeCenter.y, 'p0-bridge');
    bridge.setOrigin(0.5, 0.64);
    bridge.setDepth(-440);
  }

  private renderIsometricCottage(): void {
    const cottagePos = gridToWorld(2.95, 3.55, this.originX, this.originY);
    const cottage = this.add.image(cottagePos.x, cottagePos.y, 'p0-cottage');
    cottage.setOrigin(0.5, 0.82);
    cottage.setDepth(computeDepth(cottagePos.y + 10));

    this.time.addEvent({
      delay: 1450,
      loop: true,
      callback: () => {
        if (!this.sys || !this.sys.isActive()) {
          return;
        }
        const puff = this.add.circle(cottagePos.x - 24, cottagePos.y - 160, 5, 0xfff8ed, 0.75);
        puff.setDepth(9000);
        this.tweens.add({
          targets: puff,
          x: puff.x + Phaser.Math.Between(6, 16),
          y: puff.y - 36,
          scale: 2.2,
          alpha: 0,
          duration: 2200,
          ease: 'Sine.easeOut',
          onComplete: () => puff.destroy(),
        });
      },
    });
  }

  private renderStorybookVegetation(): void {
    // Balanced composition of Pink & Green trees with varied shapes & scales;
    // foreground & south-east trees positioned completely clear of the pond & bridge!
    const treePlacements: P0TreePlacement[] = [
      { col: 1.0, row: 4.8, color: 'pink', shape: 'round', scale: 1.04 },   // Framing left of cottage
      { col: 6.3, row: 1.8, color: 'green', shape: 'twin', scale: 1.0 },    // Right-back of cottage
      { col: 1.4, row: 1.6, color: 'green', shape: 'round', scale: 0.88 },  // Far north-west corner
      { col: 10.1, row: 2.5, color: 'pink', shape: 'twin', scale: 1.02 },   // North-east lawn
      { col: 1.6, row: 8.8, color: 'green', shape: 'round', scale: 0.96 },  // South-west lawn
      { col: 6.4, row: 10.8, color: 'pink', shape: 'round', scale: 0.94 },  // South-bottom lawn (clear of pond)
      { col: 10.5, row: 4.3, color: 'green', shape: 'twin', scale: 0.9 },   // Far east lawn (completely clear of pond!)
    ];

    treePlacements.forEach((tp, idx) => {
      const world = gridToWorld(tp.col, tp.row, this.originX, this.originY);
      const trunk = this.add.image(world.x, world.y, `p0-tree-${tp.color}-trunk`);
      trunk.setOrigin(0.5, 0.88);
      trunk.setScale(tp.scale);
      trunk.setDepth(computeDepth(world.y));

      const canopyKey = `p0-tree-${tp.color}-${tp.shape}`;
      const canopyOffset = tp.shape === 'twin' ? 50 : 54;
      const canopy = this.add.image(world.x, world.y - canopyOffset * tp.scale, canopyKey);
      canopy.setOrigin(0.5, 0.85);
      canopy.setScale(tp.scale);
      canopy.setDepth(computeDepth(world.y, 6));

      const tween = this.tweens.add({
        targets: canopy,
        angle: { from: -1.4, to: 1.4 },
        x: { from: world.x - 0.8, to: world.x + 1.2 },
        duration: 2900 + idx * 320,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        delay: idx * 260,
      });
      this.canopyTweens.push(tween);
    });

    // Varied flowering bushes nestled near cottage, tree roots, and shoreline
    const bushPlacements: Array<{ col: number; row: number; kind: 'a' | 'b'; scale: number }> = [
      { col: 1.85, row: 4.35, kind: 'a', scale: 0.92 },
      { col: 4.45, row: 4.35, kind: 'b', scale: 0.95 },
      { col: 5.15, row: 7.75, kind: 'a', scale: 0.88 },
      { col: 9.25, row: 4.65, kind: 'b', scale: 0.9 },
      { col: 2.55, row: 9.45, kind: 'b', scale: 0.86 },
      { col: 7.45, row: 10.25, kind: 'a', scale: 0.85 },
    ];
    for (const bp of bushPlacements) {
      const w = gridToWorld(bp.col, bp.row, this.originX, this.originY);
      const bush = this.add.image(w.x, w.y, `p0-bush-${bp.kind}`);
      bush.setOrigin(0.5, 0.8);
      bush.setScale(bp.scale);
      bush.setDepth(computeDepth(w.y));
    }

    // Organic wildflower & grass tuft clusters scattered selectively across open meadow (calm, not cluttered)
    const wildflowerSpots: Array<{ col: number; row: number; variant: number; scale: number }> = [
      { col: 2.2, row: 6.4, variant: 0, scale: 0.95 },
      { col: 1.3, row: 7.3, variant: 1, scale: 0.9 },
      { col: 2.9, row: 10.3, variant: 0, scale: 0.92 },
      { col: 5.9, row: 3.4, variant: 1, scale: 0.94 },
      { col: 7.9, row: 2.4, variant: 0, scale: 0.92 },
      { col: 8.6, row: 3.9, variant: 1, scale: 0.88 },
      { col: 6.2, row: 9.2, variant: 0, scale: 0.94 },
      { col: 8.4, row: 8.7, variant: 1, scale: 0.9 },
      { col: 10.2, row: 4.9, variant: 0, scale: 0.9 },
      { col: 5.4, row: 10.8, variant: 1, scale: 0.88 },
    ];
    for (const wf of wildflowerSpots) {
      const w = gridToWorld(wf.col, wf.row, this.originX, this.originY);
      const tuft = this.add.image(w.x, w.y, `p0-wildflower-${wf.variant}`);
      tuft.setOrigin(0.5, 0.72);
      tuft.setScale(wf.scale);
      tuft.setDepth(-485);
    }
  }

  private renderDirraForScale(): void {
    const pos = gridToWorld(4.35, 5.9, this.originX, this.originY);
    this.dirra = new DirraPlayer(this, pos.x, pos.y);
    this.dirra.setMotionState('down', false);
  }

  private setupCamera(): void {
    const focus = gridToWorld(5.3, 5.6, this.originX, this.originY);
    const cam = this.cameras.main;

    const applyLayout = (vw: number) => {
      const zoom = vw < 640 ? 0.7 : 1.02;
      cam.setZoom(zoom);
      cam.centerOn(focus.x, focus.y - 10);
    };
    applyLayout(this.scale.width);
    this.scale.on('resize', (size: Phaser.Structs.Size) => {
      applyLayout(size.width);
    });
  }
}
