import Phaser from 'phaser';
import type { WelcomeGardenMapData } from '../maps/welcomeGardenMap';
import { ANIMAL_ORIGIN_Y, type AnimalSpecies } from '../systems/AnimalSpriteFactory';
import type { CollisionGrid } from '../systems/CollisionGrid';
import { computeDepth, gridToWorld, worldToGrid, type WorldPoint } from '../utils/isoMath';

export interface AnimalSpawnConfig {
  id: string;
  name: string;
  species: AnimalSpecies;
  homeCol: number;
  homeRow: number;
  roamRadius: number;
  interactable: boolean;
  /** Optional alternate waypoints for birds/butterflies */
  waypoints?: Array<{ col: number; row: number }>;
}

interface AnimalContext {
  scene: Phaser.Scene;
  map: WelcomeGardenMapData;
  collisionGrid: CollisionGrid;
  originX: number;
  originY: number;
}

/**
 * Autonomous animal entity with species-specific behaviors, player proximity reactions,
 * and petting/interaction feedback.
 */
export class AnimalEntity {
  readonly id: string;
  readonly name: string;
  readonly species: AnimalSpecies;
  readonly interactable: boolean;
  readonly sprite: Phaser.GameObjects.Sprite;

  private readonly ctx: AnimalContext;
  private readonly homeWorld: WorldPoint;
  private readonly config: AnimalSpawnConfig;

  private targetWorld: WorldPoint | null = null;
  private stateTimer = 0;
  private currentState = 'idle';
  private reactionCooldownUntil = 0;
  private followUntil = 0;
  private airPhase = Phaser.Math.FloatBetween(0, Math.PI * 2);
  private bubbleText?: Phaser.GameObjects.Text;
  private bubbleTimer?: Phaser.Time.TimerEvent;
  private treeClimbHeight = 0;
  private baseGroundY = 0;
  private hoverPaused = false;
  private waypointIndex = 0;

  constructor(ctx: AnimalContext, config: AnimalSpawnConfig) {
    this.ctx = ctx;
    this.config = config;
    this.id = config.id;
    this.name = config.name;
    this.species = config.species;
    this.interactable = config.interactable;

    this.homeWorld = gridToWorld(config.homeCol, config.homeRow, ctx.originX, ctx.originY);

    this.sprite = ctx.scene.add.sprite(
      this.homeWorld.x,
      this.homeWorld.y,
      `animal-${config.species}`,
      0,
    );
    this.sprite.setOrigin(0.5, ANIMAL_ORIGIN_Y);
    this.baseGroundY = this.homeWorld.y;

    if (config.species === 'butterfly') {
      this.sprite.setScale(0.75);
    } else if (config.species === 'hamster' || config.species === 'fish') {
      this.sprite.setScale(0.85);
    }

    this.playAnim(this.getDefaultIdleAnim());
    this.stateTimer = Phaser.Math.FloatBetween(1.2, 3.5);
    this.syncDepth();
  }

  get x(): number {
    return this.sprite.x;
  }

  get y(): number {
    return this.species === 'squirrel' ? this.baseGroundY : this.sprite.y;
  }

  update(dt: number, time: number, playerX: number, playerY: number): void {
    const distToPlayer = Math.hypot(playerX - this.x, playerY - this.y);

    this.handleProximityReaction(time, distToPlayer, playerX, playerY);

    if (this.species === 'butterfly') {
      this.updateButterfly(dt, time);
    } else if (this.species === 'bird') {
      this.updateBird(dt, time);
    } else if (this.species === 'fish') {
      this.updateFish(dt, time);
    } else if (this.species === 'cat' && time < this.followUntil) {
      this.treeClimbHeight = 0;
      this.updateCatFollow(dt, playerX, playerY, distToPlayer);
    } else {
      this.updateLandOrPondAnimal(dt);
    }

    if (this.species === 'squirrel') {
      const targetClimb = this.currentState === 'climb' ? 16 : 0;
      this.treeClimbHeight = Phaser.Math.Linear(this.treeClimbHeight, targetClimb, Math.min(1, dt * 8));
      this.sprite.y = this.baseGroundY - this.treeClimbHeight;
    }

    if (this.bubbleText) {
      this.bubbleText.setPosition(this.x, this.sprite.y - 44);
      this.bubbleText.setDepth(computeDepth(this.y, 120));
    }

    this.syncDepth();
  }

  reactToPet(playerX: number): string {
    const now = this.ctx.scene.time.now;
    this.reactionCooldownUntil = now + 2200;
    this.targetWorld = null;
    this.sprite.flipX = playerX > this.x;

    switch (this.species) {
      case 'rabbit':
        this.playAnim('hop');
        this.stateTimer = 1.4;
        this.showBubble('♥ *hop hop!*');
        return 'Kelincinya langsung loncat-loncat kesenengan pas kamu elus!';
      case 'cat':
        this.followUntil = now + 9000;
        this.playAnim('stretch');
        this.stateTimer = 1.2;
        this.showBubble('Meow~ ♥');
        return 'Kucingnya manja nih, kayaknya mau ngikutin kamu bentar!';
      case 'duck':
        this.playAnim('flap');
        this.stateTimer = 1.2;
        this.showBubble('Kwek! ♥');
        return 'Bebeknya ngepak-ngepakin sayap, seneng disapa kamu.';
      case 'deer':
        this.playAnim('jump');
        this.stateTimer = 1.3;
        this.showBubble('✨ ♥');
        return 'Rusa kecilnya kaget dikit terus loncat manis gitu~';
      case 'squirrel':
        this.playAnim('acorn');
        this.stateTimer = 1.4;
        this.showBubble('🌰 ♥');
        return 'Tupainya pamer kacang favoritnya ke kamu tuh.';
      case 'hamster':
        this.playAnim('roll');
        this.stateTimer = 1.3;
        this.showBubble('✨ *roll!* ♥');
        return 'Hamsternya guling-guling gemes di rumput!';
      case 'bird':
        this.playAnim('flap');
        this.stateTimer = 1.2;
        this.showBubble('Cuit cuit! ♪');
        return 'Burung birunya langsung nyanyi kecil buat kamu.';
      case 'fish':
        this.playAnim('surface');
        this.stateTimer = 1.2;
        this.showBubble('Splash~ ♥');
        return 'Ikan koinya nyembul dari air kayak ikut nyapa!';
      default:
        this.showBubble('♥');
        return `${this.name}nya kelihatan seneng banget!`;
    }
  }

  private handleProximityReaction(
    time: number,
    distToPlayer: number,
    playerX: number,
    playerY: number,
  ): void {
    if (time < this.reactionCooldownUntil) {
      return;
    }

    if (this.species === 'rabbit' && distToPlayer < 58) {
      this.reactionCooldownUntil = time + 4500;
      if (Math.random() < 0.5) {
        // Shy hide briefly
        this.targetWorld = null;
        this.playAnim('hide');
        this.stateTimer = 1.5;
        this.showBubble('(!)');
      } else {
        // Hop a short step away
        const awayAngle = Math.atan2(this.y - playerY, this.x - playerX);
        const hopDest = {
          x: this.x + Math.cos(awayAngle) * 52,
          y: this.y + Math.sin(awayAngle) * 32,
        };
        const g = worldToGrid(hopDest.x, hopDest.y, this.ctx.originX, this.ctx.originY);
        if (this.ctx.collisionGrid.isTileWalkable(Math.round(g.col), Math.round(g.row))) {
          this.targetWorld = hopDest;
          this.playAnim('run');
          this.stateTimer = 1.4;
        }
      }
    } else if (this.species === 'cat' && distToPlayer < 68 && this.currentState === 'sleep') {
      this.reactionCooldownUntil = time + 5000;
      this.playAnim('stretch');
      this.stateTimer = 1.2;
      this.showBubble('Mrrp~');
    } else if (this.species === 'deer' && distToPlayer < 75) {
      this.reactionCooldownUntil = time + 5000;
      this.targetWorld = null;
      this.sprite.flipX = playerX > this.x;
      this.playAnim('look');
      this.stateTimer = 1.8;
    }
  }

  private updateCatFollow(
    dt: number,
    playerX: number,
    playerY: number,
    distToPlayer: number,
  ): void {
    if (distToPlayer > 54) {
      const dx = playerX - this.x;
      const dy = playerY - this.y;
      const len = Math.hypot(dx, dy);
      const speed = 96;
      const nx = this.x + (dx / len) * speed * dt;
      const ny = this.y + (dy / len) * speed * dt;

      const resolved = this.ctx.collisionGrid.resolveMovement(
        this.x,
        this.y,
        nx,
        ny,
        this.ctx.originX,
        this.ctx.originY,
      );
      this.sprite.setPosition(resolved.x, resolved.y);
      this.sprite.flipX = dx > 0;
      this.playAnim('walk');
    } else {
      this.playAnim('sit');
    }
  }

  private updateLandOrPondAnimal(dt: number): void {
    if (this.targetWorld) {
      const dx = this.targetWorld.x - this.x;
      const dy = this.targetWorld.y - this.y;
      const dist = Math.hypot(dx, dy);
      const speed = this.getMoveSpeed();

      if (dist <= 4) {
        this.sprite.setPosition(this.targetWorld.x, this.targetWorld.y);
        this.baseGroundY = this.targetWorld.y;
        this.targetWorld = null;
        this.treeClimbHeight = 0;
        this.enterNextRestState();
        return;
      }

      const nx = dx / dist;
      const ny = dy / dist;
      const nextX = this.x + nx * speed * dt;
      const nextY = this.y + ny * speed * dt;

      if (this.canAnimalStep(nextX, nextY)) {
        this.baseGroundY = nextY;
        this.sprite.setPosition(nextX, nextY);
        this.sprite.flipX = nx > 0;
        if (this.species === 'duck') {
          this.playAnim(this.isPointInWater(nextX, nextY) ? 'swim' : 'walk');
        }
      } else {
        this.targetWorld = null;
        this.enterNextRestState();
      }
      return;
    }

    this.stateTimer -= dt;
    if (this.stateTimer <= 0) {
      this.chooseNextAction();
    }
  }

  private updateButterfly(dt: number, time: number): void {
    this.airPhase += dt * 2.4;

    if (this.hoverPaused) {
      this.stateTimer -= dt;
      this.sprite.y = this.baseGroundY + Math.sin(time * 0.006 + this.airPhase) * 2.2;
      this.playAnim('hover');
      if (this.stateTimer <= 0) {
        this.hoverPaused = false;
      }
      return;
    }

    if (!this.targetWorld) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const r = Phaser.Math.FloatBetween(18, 52);
      this.targetWorld = {
        x: this.homeWorld.x + Math.cos(angle) * r,
        y: this.homeWorld.y + Math.sin(angle) * r * 0.65,
      };
    }

    const dx = this.targetWorld.x - this.x;
    const dy = this.targetWorld.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) {
      this.targetWorld = null;
      this.baseGroundY = this.sprite.y;
      if (Math.random() < 0.65) {
        this.hoverPaused = true;
        this.stateTimer = Phaser.Math.FloatBetween(1.4, 2.9);
        this.playAnim('hover');
      } else {
        this.playAnim('fly');
      }
      return;
    }

    const speed = 34;
    const flutterY = Math.sin(time * 0.008 + this.airPhase) * 10 * dt;
    this.sprite.x += (dx / dist) * speed * dt;
    this.sprite.y += (dy / dist) * speed * dt + flutterY;
    this.baseGroundY = this.sprite.y;
    this.sprite.flipX = dx > 0;
    this.playAnim('fly');
  }

  private updateBird(dt: number, time: number): void {
    const waypoints = this.config.waypoints ?? [];
    if (this.targetWorld && waypoints.length > 0) {
      const dx = this.targetWorld.x - this.x;
      const dy = this.targetWorld.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 6) {
        this.sprite.setPosition(this.targetWorld.x, this.targetWorld.y);
        this.targetWorld = null;
        this.playAnim('perch');
        this.stateTimer = Phaser.Math.FloatBetween(2.4, 4.8);
        return;
      }

      const speed = 78;
      this.sprite.x += (dx / dist) * speed * dt;
      this.sprite.y += (dy / dist) * speed * dt - Math.sin(time * 0.01) * 0.3;
      this.sprite.flipX = dx > 0;
      this.playAnim('fly');
      return;
    }

    this.stateTimer -= dt;
    if (this.stateTimer <= 0) {
      const roll = Math.random();
      if (waypoints.length > 1 && roll < 0.45) {
        this.waypointIndex = (this.waypointIndex + 1) % waypoints.length;
        const wp = waypoints[this.waypointIndex];
        this.targetWorld = gridToWorld(wp.col, wp.row, this.ctx.originX, this.ctx.originY);
        this.playAnim('fly');
      } else if (roll < 0.75) {
        this.playAnim('hop');
        this.stateTimer = 1.1;
      } else {
        this.playAnim('flap');
        this.stateTimer = 1.2;
      }
    }
  }

  private updateFish(dt: number, time: number): void {
    if (this.targetWorld) {
      const dx = this.targetWorld.x - this.x;
      const dy = this.targetWorld.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        this.targetWorld = null;
        this.stateTimer = Phaser.Math.FloatBetween(0.9, 2.2);
        if (Math.random() < 0.35) {
          this.playAnim('surface');
        }
        return;
      }

      const speed = 28;
      const nextX = this.x + (dx / dist) * speed * dt;
      const nextY = this.y + (dy / dist) * speed * dt;
      if (this.isPointInWater(nextX, nextY)) {
        this.sprite.setPosition(nextX, nextY);
        this.sprite.flipX = dx > 0;
        this.playAnim('swim');
      } else {
        this.targetWorld = null;
      }
      return;
    }

    this.stateTimer -= dt;
    if (this.stateTimer <= 0) {
      // Pick another water tile inside the pond
      const waterTiles: Array<{ col: number; row: number }> = [];
      const { tiles, rows, cols } = this.ctx.map;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          if (tiles[r][c] === 'water') {
            waterTiles.push({ col: c, row: r });
          }
        }
      }
      if (waterTiles.length > 0) {
        const pick = waterTiles[Math.floor(Math.random() * waterTiles.length)];
        const jitterX = Math.sin(time * 0.01) * 6;
        const w = gridToWorld(pick.col, pick.row, this.ctx.originX, this.ctx.originY);
        this.targetWorld = { x: w.x + jitterX, y: w.y };
        this.playAnim('swim');
      } else {
        this.stateTimer = 1.5;
      }
    }
  }

  private chooseNextAction(): void {
    const roll = Math.random();

    if (this.species === 'cat') {
      if (roll < 0.35) {
        this.pickRoamTarget();
      } else if (roll < 0.6) {
        this.playAnim('sit');
        this.stateTimer = Phaser.Math.FloatBetween(2.2, 4.0);
      } else if (roll < 0.85) {
        this.playAnim('sleep');
        this.stateTimer = Phaser.Math.FloatBetween(3.5, 6.0);
        this.showBubble('zZz');
      } else {
        this.playAnim('stretch');
        this.stateTimer = 1.4;
      }
      return;
    }

    if (this.species === 'squirrel') {
      if (roll < 0.45) {
        this.pickRoamTarget();
      } else if (roll < 0.72) {
        this.playAnim('climb');
        this.treeClimbHeight = 16;
        this.stateTimer = 1.8;
      } else {
        this.playAnim('acorn');
        this.treeClimbHeight = 0;
        this.stateTimer = 1.6;
      }
      return;
    }

    if (this.species === 'hamster') {
      if (roll < 0.55) {
        this.pickRoamTarget();
      } else if (roll < 0.8) {
        this.playAnim('roll');
        this.stateTimer = 1.2;
      } else {
        this.playAnim('idle');
        this.stateTimer = Phaser.Math.FloatBetween(1.5, 3.0);
      }
      return;
    }

    if (this.species === 'duck') {
      if (roll < 0.65) {
        this.pickRoamTarget();
      } else {
        this.playAnim('flap');
        this.stateTimer = 1.4;
      }
      return;
    }

    if (this.species === 'deer') {
      if (roll < 0.5) {
        this.pickRoamTarget();
      } else if (roll < 0.8) {
        this.playAnim('look');
        this.stateTimer = 2.0;
      } else {
        this.playAnim('jump');
        this.stateTimer = 1.2;
      }
      return;
    }

    // Rabbit & default
    if (roll < 0.65) {
      this.pickRoamTarget();
    } else {
      this.enterNextRestState();
    }
  }

  private pickRoamTarget(): void {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const dc = Phaser.Math.Between(-this.config.roamRadius, this.config.roamRadius);
      const dr = Phaser.Math.Between(-this.config.roamRadius, this.config.roamRadius);
      const col = this.config.homeCol + dc;
      const row = this.config.homeRow + dr;

      if (!this.ctx.collisionGrid.inBounds(col, row)) {
        continue;
      }

      const candidate = gridToWorld(col, row, this.ctx.originX, this.ctx.originY);
      if (this.canAnimalStep(candidate.x, candidate.y)) {
        this.targetWorld = candidate;
        this.treeClimbHeight = 0;
        this.playAnim(this.getMoveAnim());
        return;
      }
    }

    this.enterNextRestState();
  }

  private canAnimalStep(x: number, y: number): boolean {
    if (this.species === 'duck') {
      const g = worldToGrid(x, y, this.ctx.originX, this.ctx.originY);
      const c = Math.round(g.col);
      const r = Math.round(g.row);
      return this.ctx.collisionGrid.isTileWalkable(c, r) || this.isPointInWater(x, y);
    }

    if (!this.ctx.collisionGrid.canStandAtWorld(x, y, this.ctx.originX, this.ctx.originY)) {
      return false;
    }

    // Keep land animals out from under tree canopies & building walls so they stay clearly visible
    for (const prop of this.ctx.map.props) {
      if (prop.kind === 'pinkTree' || prop.kind === 'greenTree') {
        const treeW = gridToWorld(prop.col, prop.row, this.ctx.originX, this.ctx.originY);
        if (Math.hypot(x - treeW.x, y - treeW.y) < 42) {
          return false;
        }
      }
    }
    return true;
  }

  prepareForPet(playerX: number): void {
    this.targetWorld = null;
    this.stateTimer = Math.max(this.stateTimer, 1.4);
    this.sprite.flipX = playerX >= this.x;
    this.sprite.setDepth(computeDepth(this.y, 12));
  }

  private isPointInWater(x: number, y: number): boolean {
    const g = worldToGrid(x, y, this.ctx.originX, this.ctx.originY);
    const c = Math.round(g.col);
    const r = Math.round(g.row);
    if (!this.ctx.collisionGrid.inBounds(c, r)) {
      return false;
    }
    return this.ctx.map.tiles[r][c] === 'water';
  }

  private enterNextRestState(): void {
    this.playAnim(this.getDefaultIdleAnim());
    this.stateTimer = Phaser.Math.FloatBetween(1.6, 3.6);
  }

  private getDefaultIdleAnim(): string {
    if (this.species === 'bird') return 'perch';
    if (this.species === 'butterfly') return 'hover';
    if (this.species === 'fish') return 'swim';
    return 'idle';
  }

  private getMoveAnim(): string {
    if (this.species === 'rabbit') return 'hop';
    if (this.species === 'squirrel') return 'run';
    return 'walk';
  }

  private getMoveSpeed(): number {
    switch (this.species) {
      case 'rabbit':
        return 62;
      case 'squirrel':
        return 76;
      case 'deer':
        return 52;
      case 'hamster':
        return 44;
      case 'duck':
        return 46;
      default:
        return 54;
    }
  }

  private playAnim(state: string): void {
    const key = `animal-${this.species}-${state}`;
    if (this.currentState === state && this.sprite.anims.currentAnim?.key === key) {
      return;
    }
    this.currentState = state;
    if (this.ctx.scene.anims.exists(key)) {
      this.sprite.play(key, true);
    }
  }

  private showBubble(text: string): void {
    this.bubbleTimer?.destroy();
    this.bubbleText?.destroy();

    this.bubbleText = this.ctx.scene.add
      .text(this.x, this.y - 44, text, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#493B59',
        backgroundColor: '#FFF8ED',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5);

    this.bubbleTimer = this.ctx.scene.time.delayedCall(1800, () => {
      this.bubbleText?.destroy();
      this.bubbleText = undefined;
    });
  }

  private syncDepth(): void {
    if (this.species === 'butterfly' || (this.species === 'bird' && this.currentState === 'fly')) {
      this.sprite.setDepth(computeDepth(this.y, 80));
      return;
    }
    if (this.species === 'fish') {
      this.sprite.setDepth(-452);
      return;
    }
    if (this.species === 'duck' && this.isPointInWater(this.x, this.y)) {
      this.sprite.setDepth(-446);
      return;
    }
    this.sprite.setDepth(computeDepth(this.y, 2));
  }
}
