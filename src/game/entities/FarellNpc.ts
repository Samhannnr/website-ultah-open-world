import Phaser from 'phaser';
import type { Direction4 } from '../../types/game';
import { WELCOME_GARDEN_MAP } from '../maps/welcomeGardenMap';
import type { AStarPathfinder } from '../systems/AStarPathfinder';
import type { CollisionGrid } from '../systems/CollisionGrid';
import {
  ensureFarellSpriteSheet,
  FARELL_ORIGIN_Y,
  FARELL_SHEET_KEY,
} from '../systems/FarellSpriteFactory';
import { computeDepth, gridToWorld, worldToGrid, type WorldPoint } from '../utils/isoMath';

export type FarellBehaviorMode = 'hidden' | 'scripted' | 'companion' | 'interacting';

interface FarellNavContext {
  scene: Phaser.Scene;
  collisionGrid: CollisionGrid;
  pathfinder: AStarPathfinder;
  originX: number;
  originY: number;
}

/**
 * Companion & Cinematic NPC Farell.
 * Follows Dirra using valid A* paths + continuous collision geometry + stuck recovery,
 * supports coordinated paired animations without overlapping Dirra or blocking doors.
 */
export class FarellNpc {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly ctx: FarellNavContext;

  private facing: Direction4 = 'down';
  private mode: FarellBehaviorMode = 'hidden';
  private activePath: WorldPoint[] = [];
  private moveSpeed = 148;
  private lastAnchorGrid: { col: number; row: number } | null = null;
  private repathCooldownUntil = 0;
  private actionLockUntil = 0;
  private bubbleText?: Phaser.GameObjects.Text;
  private bubbleTimer?: Phaser.Time.TimerEvent;
  private scriptedArriveCallback?: () => void;
  private depthOverride: number | null = null;
  private stallElapsed = 0;
  private lastProgressPos: WorldPoint | null = null;

  constructor(ctx: FarellNavContext, spawnX: number, spawnY: number, initiallyVisible: boolean) {
    this.ctx = ctx;
    ensureFarellSpriteSheet(ctx.scene);

    this.sprite = ctx.scene.add.sprite(spawnX, spawnY, FARELL_SHEET_KEY, 0);
    this.sprite.setOrigin(0.5, FARELL_ORIGIN_Y);
    this.sprite.setVisible(initiallyVisible);
    this.mode = initiallyVisible ? 'companion' : 'hidden';
    this.playSafeAnim('farell-idle-down');
    this.syncDepth();
  }

  get x(): number {
    return this.sprite.x;
  }

  get y(): number {
    return this.sprite.y;
  }

  getFacing(): Direction4 {
    return this.facing;
  }

  getMode(): FarellBehaviorMode {
    return this.mode;
  }

  isVisible(): boolean {
    return this.sprite.visible;
  }

  spawnAndShow(x: number, y: number, mode: FarellBehaviorMode): void {
    this.depthOverride = null;
    this.stallElapsed = 0;
    this.lastProgressPos = null;
    this.sprite.setPosition(x, y);
    this.sprite.setVisible(true);
    this.mode = mode;
    this.activePath = [];
    this.syncDepth();
    this.playSafeAnim(`farell-idle-${this.facing}`);
  }

  setMode(mode: FarellBehaviorMode): void {
    this.mode = mode;
    if (mode !== 'interacting') {
      this.depthOverride = null;
      this.actionLockUntil = 0;
    }
  }

  faceTarget(targetX: number, targetY: number): Direction4 {
    const dx = targetX - this.x;
    const dy = targetY - this.y;
    if (Math.hypot(dx, dy) > 2) {
      this.facing =
        Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    }
    return this.facing;
  }

  walkToGrid(goalCol: number, goalRow: number, speed = 132, onArrive?: () => void): void {
    const goalWorld = gridToWorld(goalCol, goalRow, this.ctx.originX, this.ctx.originY);
    this.walkToWorld(goalWorld.x, goalWorld.y, speed, onArrive);
  }

  walkToWorld(goalX: number, goalY: number, speed = 152, onArrive?: () => void): void {
    this.mode = 'scripted';
    this.moveSpeed = speed;
    this.depthOverride = null;
    this.stallElapsed = 0;
    this.lastProgressPos = null;
    this.scriptedArriveCallback = onArrive;

    const startGrid = worldToGrid(this.x, this.y, this.ctx.originX, this.ctx.originY);
    const goalGrid = worldToGrid(goalX, goalY, this.ctx.originX, this.ctx.originY);

    const startWalkable = this.ctx.pathfinder.findNearestWalkableTile(startGrid, 2) ?? {
      col: Math.round(startGrid.col),
      row: Math.round(startGrid.row),
    };
    const goalWalkable = this.ctx.pathfinder.findNearestWalkableTile(goalGrid, 2);

    if (
      goalWalkable &&
      (startWalkable.col !== goalWalkable.col || startWalkable.row !== goalWalkable.row)
    ) {
      const tilePath = this.ctx.pathfinder.findPath(startWalkable, goalWalkable);
      if (tilePath.length > 0) {
        this.activePath = tilePath.map((t) => this.normalizeWaypoint(t.col, t.row));
        if (this.ctx.collisionGrid.canStandAtWorld(goalX, goalY, this.ctx.originX, this.ctx.originY)) {
          this.activePath[this.activePath.length - 1] = { x: goalX, y: goalY };
        }
        return;
      }
    }

    if (Math.hypot(goalX - this.x, goalY - this.y) <= 8) {
      this.activePath = [];
      this.playSafeAnim(`farell-idle-${this.facing}`);
      const cb = this.scriptedArriveCallback;
      this.scriptedArriveCallback = undefined;
      cb?.();
      return;
    }

    this.activePath = [{ x: goalX, y: goalY }];
  }

  playPose(
    pose:
      | 'idle'
      | 'turn'
      | 'sit'
      | 'talk'
      | 'happy'
      | 'highfive'
      | 'give_flower'
      | 'photo'
      | 'dance',
    dir?: Direction4,
    durationMs = 0,
  ): void {
    if (dir) {
      this.facing = dir;
    }
    this.actionLockUntil = durationMs > 0 ? this.ctx.scene.time.now + durationMs : 0;
    const directional = `farell-${pose}-${this.facing}`;
    const fallback = `farell-${pose}-down`;
    this.playSafeAnim(this.ctx.scene.anims.exists(directional) ? directional : fallback);
  }

  enterSitting(seatX: number, seatY: number, dir: Direction4, seatDepth?: number): void {
    this.mode = 'interacting';
    this.activePath = [];
    this.actionLockUntil = 0;
    this.facing = dir === 'up' ? 'down' : dir;
    this.depthOverride = seatDepth ?? null;
    this.ctx.scene.tweens.killTweensOf(this.sprite);
    this.ctx.scene.tweens.add({
      targets: this.sprite,
      x: seatX,
      y: seatY,
      duration: 180,
      ease: 'Sine.easeOut',
      onUpdate: () => this.syncDepth(),
    });
    this.playPose('sit', this.facing);
  }

  exitSittingTo(exitX: number, exitY: number): void {
    this.depthOverride = null;
    const safe =
      this.ctx.collisionGrid.findNearestWalkableWorld(
        exitX,
        exitY,
        this.ctx.originX,
        this.ctx.originY,
      ) ?? { x: exitX, y: exitY };
    this.ctx.scene.tweens.killTweensOf(this.sprite);
    this.sprite.setPosition(safe.x, safe.y);
    this.mode = 'companion';
    this.actionLockUntil = 0;
    this.stallElapsed = 0;
    this.lastAnchorGrid = null;
    this.syncDepth();
    this.playPose('idle', this.facing);
  }

  showBubble(text: string, durationMs = 2000): void {
    this.bubbleTimer?.destroy();
    this.bubbleText?.destroy();

    this.bubbleText = this.ctx.scene.add
      .text(this.x, this.y - 68, text, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#493B59',
        backgroundColor: '#FFF8ED',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(computeDepth(this.y, 130));

    this.bubbleTimer = this.ctx.scene.time.delayedCall(durationMs, () => {
      this.bubbleText?.destroy();
      this.bubbleText = undefined;
    });
  }

  update(
    dt: number,
    time: number,
    dirraX: number,
    dirraY: number,
    dirraFacing: Direction4,
    dirraMoving: boolean,
  ): void {
    if (!this.sprite.visible || this.mode === 'hidden') {
      return;
    }

    if (this.bubbleText) {
      this.bubbleText.setPosition(this.x, this.y - 68);
      this.bubbleText.setDepth(computeDepth(this.y, 130));
    }

    if (this.mode === 'interacting') {
      if (this.actionLockUntil > 0 && time >= this.actionLockUntil) {
        this.actionLockUntil = 0;
        this.mode = 'companion';
        this.playPose('idle', this.facing);
      }
      this.syncDepth();
      return;
    }

    if (this.mode === 'scripted') {
      this.stepScriptedPath(dt);
      this.syncDepth();
      return;
    }

    // Companion mode: keep Farell off invalid positions + avoid overlapping Dirra
    if (!this.ctx.collisionGrid.canStandAtWorld(this.x, this.y, this.ctx.originX, this.ctx.originY)) {
      const recovered = this.ctx.collisionGrid.findNearestWalkableWorld(
        this.x,
        this.y,
        this.ctx.originX,
        this.ctx.originY,
      );
      if (recovered) {
        this.sprite.setPosition(recovered.x, recovered.y);
      }
    }

    const distToDirra = Math.hypot(dirraX - this.x, dirraY - this.y);
    const comfortMin = 44;
    const followStartDist = 64;

    if (distToDirra < 24 && !dirraMoving) {
      this.nudgeAwayFromDirra(dt, dirraX, dirraY);
    }

    if (this.activePath.length === 0 && distToDirra <= followStartDist) {
      if (!dirraMoving) {
        this.faceTarget(dirraX, dirraY);
        this.playSafeAnim(`farell-idle-${this.facing}`);
      }
      this.syncDepth();
      return;
    }

    if (time >= this.repathCooldownUntil && (dirraMoving || distToDirra > followStartDist)) {
      this.repathCooldownUntil = time + 260;
      const targetAnchor = this.pickCompanionTile(dirraX, dirraY, dirraFacing);
      if (
        targetAnchor &&
        (!this.lastAnchorGrid ||
          this.lastAnchorGrid.col !== targetAnchor.col ||
          this.lastAnchorGrid.row !== targetAnchor.row ||
          this.activePath.length === 0)
      ) {
        this.lastAnchorGrid = targetAnchor;
        const startGrid = worldToGrid(this.x, this.y, this.ctx.originX, this.ctx.originY);
        const startWalkable = this.ctx.pathfinder.findNearestWalkableTile(startGrid, 2) ?? {
          col: Math.round(startGrid.col),
          row: Math.round(startGrid.row),
        };
        if (startWalkable.col !== targetAnchor.col || startWalkable.row !== targetAnchor.row) {
          const tilePath = this.ctx.pathfinder.findPath(startWalkable, targetAnchor);
          if (tilePath.length > 0) {
            this.activePath = tilePath.map((t) => this.normalizeWaypoint(t.col, t.row));
            this.stallElapsed = 0;
            this.lastProgressPos = { x: this.x, y: this.y };
          }
        }
      }
    }

    if (this.activePath.length > 0 && distToDirra > comfortMin) {
      this.stepCompanionPath(dt, dirraX, dirraY);
    } else {
      this.activePath = [];
      this.stallElapsed = 0;
      this.faceTarget(dirraX, dirraY);
      this.playSafeAnim(`farell-idle-${this.facing}`);
    }

    this.syncDepth();
  }

  /**
   * Gently steps aside when Dirra interacts with an animal or prop so Farell
   * never blocks the player's view of the interaction.
   */
  stepAsideFrom(targetX: number, targetY: number): void {
    if (!this.sprite.visible || this.mode !== 'companion') {
      return;
    }
    const dx = this.x - targetX;
    const dy = this.y - targetY;
    const dist = Math.hypot(dx, dy);
    if (dist >= 68) {
      return;
    }
    const len = Math.max(1, dist);
    const desiredX = targetX + (dx / len) * 72;
    const desiredY = targetY + (dy / len) * 58;
    const spot = this.ctx.collisionGrid.findNearestWalkableWorld(
      desiredX,
      desiredY,
      this.ctx.originX,
      this.ctx.originY,
    );
    if (spot) {
      this.activePath = [spot];
    }
  }

  destroy(): void {
    this.bubbleTimer?.destroy();
    this.bubbleText?.destroy();
    this.sprite.destroy();
  }

  private normalizeWaypoint(col: number, row: number): WorldPoint {
    // Keep bridge & abutment traversal neatly centered on the wooden plank deck
    const clampedRow = col >= 10 && col <= 14 && (row === 9 || row === 10) ? 9.5 : row;
    return gridToWorld(col, clampedRow, this.ctx.originX, this.ctx.originY);
  }

  private nudgeAwayFromDirra(dt: number, dirraX: number, dirraY: number): void {
    const angle = Math.atan2(this.y - dirraY, this.x - dirraX);
    const nx = this.x + Math.cos(angle) * 70 * dt;
    const ny = this.y + Math.sin(angle) * 52 * dt;
    const resolved = this.ctx.collisionGrid.resolveMovement(
      this.x,
      this.y,
      nx,
      ny,
      this.ctx.originX,
      this.ctx.originY,
    );
    if (Math.hypot(resolved.x - this.x, resolved.y - this.y) > 0.2) {
      this.sprite.setPosition(resolved.x, resolved.y);
    }
  }

  private pickCompanionTile(
    dirraX: number,
    dirraY: number,
    dirraFacing: Direction4,
  ): { col: number; row: number } | null {
    const g = worldToGrid(dirraX, dirraY, this.ctx.originX, this.ctx.originY);
    const dcBase = Math.round(g.col);
    const drBase = Math.round(g.row);

    const offsetsByFacing: Record<Direction4, Array<{ dc: number; dr: number }>> = {
      down: [
        { dc: 0, dr: -1 },
        { dc: -1, dr: -1 },
        { dc: 1, dr: -1 },
        { dc: -1, dr: 0 },
        { dc: 1, dr: 0 },
      ],
      up: [
        { dc: 0, dr: 1 },
        { dc: -1, dr: 1 },
        { dc: 1, dr: 1 },
        { dc: -1, dr: 0 },
        { dc: 1, dr: 0 },
      ],
      left: [
        { dc: 1, dr: 0 },
        { dc: 1, dr: 1 },
        { dc: 1, dr: -1 },
        { dc: 0, dr: 1 },
        { dc: 0, dr: -1 },
      ],
      right: [
        { dc: -1, dr: 0 },
        { dc: -1, dr: 1 },
        { dc: -1, dr: -1 },
        { dc: 0, dr: 1 },
        { dc: 0, dr: -1 },
      ],
    };

    for (const off of offsetsByFacing[dirraFacing]) {
      const c = dcBase + off.dc;
      const r = drBase + off.dr;
      if (!this.ctx.collisionGrid.isTileWalkable(c, r)) {
        continue;
      }
      if (this.isDoorPadTile(c, r)) {
        continue;
      }
      const w = this.normalizeWaypoint(c, r);
      if (this.ctx.collisionGrid.canStandAtWorld(w.x, w.y, this.ctx.originX, this.ctx.originY)) {
        return { col: c, row: r };
      }
    }
    return null;
  }

  private isDoorPadTile(col: number, row: number): boolean {
    for (const door of WELCOME_GARDEN_MAP.doors) {
      if (Math.hypot(door.doorCol - col, door.doorRow - row) < 1.35) {
        return true;
      }
    }
    return false;
  }

  private stepScriptedPath(dt: number): void {
    if (this.activePath.length === 0) {
      return;
    }
    const target = this.activePath[0];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);
    const step = this.moveSpeed * dt;

    if (dist <= Math.max(4, step)) {
      this.sprite.setPosition(target.x, target.y);
      this.activePath.shift();
      this.stallElapsed = 0;
      if (this.activePath.length === 0) {
        this.playSafeAnim(`farell-idle-${this.facing}`);
        const cb = this.scriptedArriveCallback;
        this.scriptedArriveCallback = undefined;
        cb?.();
      }
      return;
    }

    const nx = dx / dist;
    const ny = dy / dist;
    const resolved = this.ctx.collisionGrid.resolveMovement(
      this.x,
      this.y,
      this.x + nx * step,
      this.y + ny * step,
      this.ctx.originX,
      this.ctx.originY,
    );
    const moved = Math.hypot(resolved.x - this.x, resolved.y - this.y);
    if (moved < 0.25) {
      this.stallElapsed += dt;
      if (this.stallElapsed > 0.35) {
        this.sprite.setPosition(target.x, target.y);
        this.activePath.shift();
        this.stallElapsed = 0;
        if (this.activePath.length === 0) {
          this.playSafeAnim(`farell-idle-${this.facing}`);
          const cb = this.scriptedArriveCallback;
          this.scriptedArriveCallback = undefined;
          cb?.();
        }
      }
      return;
    }

    this.stallElapsed = 0;
    this.facing = this.resolveDir(nx, ny);
    this.sprite.setPosition(resolved.x, resolved.y);
    this.playSafeAnim(`farell-walk-${this.facing}`);
  }

  private stepCompanionPath(dt: number, dirraX: number, dirraY: number): void {
    const target = this.activePath[0];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);
    const step = 152 * dt;

    if (dist <= Math.max(4, step)) {
      this.sprite.setPosition(target.x, target.y);
      this.activePath.shift();
      this.stallElapsed = 0;
      if (this.activePath.length === 0) {
        this.playSafeAnim(`farell-idle-${this.facing}`);
      }
      return;
    }

    const nx = dx / dist;
    const ny = dy / dist;
    const resolved = this.ctx.collisionGrid.resolveMovement(
      this.x,
      this.y,
      this.x + nx * step,
      this.y + ny * step,
      this.ctx.originX,
      this.ctx.originY,
    );

    const moved = Math.hypot(resolved.x - this.x, resolved.y - this.y);
    if (moved < 0.22) {
      this.stallElapsed += dt;
      if (this.stallElapsed > 0.36) {
        // Stuck recovery: nudge toward tile center / nearest clear ground and recompute next frame
        const recovered = this.ctx.collisionGrid.findNearestWalkableWorld(
          this.x,
          this.y,
          this.ctx.originX,
          this.ctx.originY,
        );
        if (recovered) {
          this.sprite.setPosition(recovered.x, recovered.y);
        }
        this.activePath = [];
        this.lastAnchorGrid = null;
        this.stallElapsed = 0;
        this.repathCooldownUntil = 0;
        this.faceTarget(dirraX, dirraY);
        this.playSafeAnim(`farell-idle-${this.facing}`);
      }
      return;
    }

    if (
      this.lastProgressPos &&
      Math.hypot(resolved.x - this.lastProgressPos.x, resolved.y - this.lastProgressPos.y) < 1 &&
      dt > 0
    ) {
      this.stallElapsed += dt;
    } else {
      this.stallElapsed = 0;
      this.lastProgressPos = { x: resolved.x, y: resolved.y };
    }

    this.facing = this.resolveDir(nx, ny);
    this.sprite.setPosition(resolved.x, resolved.y);
    this.playSafeAnim(`farell-walk-${this.facing}`);
  }

  private resolveDir(nx: number, ny: number): Direction4 {
    if (Math.abs(nx) > Math.abs(ny)) {
      return nx < 0 ? 'left' : 'right';
    }
    return ny < 0 ? 'up' : 'down';
  }

  private playSafeAnim(key: string): void {
    if (this.sprite.anims.currentAnim?.key === key) {
      return;
    }
    if (this.ctx.scene.anims.exists(key)) {
      this.sprite.play(key, true);
    }
  }

  private syncDepth(): void {
    if (this.depthOverride !== null) {
      this.sprite.setDepth(this.depthOverride);
      return;
    }
    this.sprite.setDepth(computeDepth(this.y, 3.5));
  }
}
