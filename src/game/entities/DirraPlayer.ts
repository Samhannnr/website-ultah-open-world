import Phaser from 'phaser';
import type { Direction4 } from '../../types/game';
import {
  DIRRA_ORIGIN_Y,
  DIRRA_SHEET_KEY,
  ensureDirraSpriteSheet,
} from '../systems/DirraSpriteFactory';
import { computeDepth } from '../utils/isoMath';

export type PlayerActivityState =
  | 'idle'
  | 'walking'
  | 'sitting'
  | 'reading'
  | 'petting'
  | 'picking_up'
  | 'opening_door'
  | 'interacting'
  | 'celebrating'
  | 'surprised'
  | 'highfive'
  | 'receiving'
  | 'talking'
  | 'photo'
  | 'dancing';

interface SeatAnchor {
  exitX: number;
  exitY: number;
}

/**
 * Playable Dirra entity with structured interaction state machine,
 * contextual animation frames, and safe anchor transitions.
 */
export class DirraPlayer {
  readonly sprite: Phaser.GameObjects.Sprite;
  private facing: Direction4 = 'down';
  private activityState: PlayerActivityState = 'idle';
  private actionLockUntil = 0;
  private pendingTimer?: Phaser.Time.TimerEvent;
  private activeSeatExit: SeatAnchor | null = null;
  private depthOverride: number | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    ensureDirraSpriteSheet(scene);

    this.sprite = scene.add.sprite(x, y, DIRRA_SHEET_KEY, 0);
    this.sprite.setOrigin(0.5, DIRRA_ORIGIN_Y);
    this.sprite.play('dirra-idle-down');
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

  getActivityState(): PlayerActivityState {
    return this.activityState;
  }

  isSitting(): boolean {
    return this.activityState === 'sitting';
  }

  isReading(): boolean {
    return this.activityState === 'reading';
  }

  isBusy(): boolean {
    return this.sprite.scene.time.now < this.actionLockUntil;
  }

  isActionLocked(): boolean {
    return this.isBusy();
  }

  setPosition(x: number, y: number): void {
    this.sprite.setPosition(x, y);
    this.syncDepth();
  }

  faceTarget(targetX: number, targetY: number): Direction4 {
    const dx = targetX - this.sprite.x;
    const dy = targetY - this.sprite.y;
    if (Math.hypot(dx, dy) > 2) {
      this.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    }
    return this.facing;
  }

  setFacing(dir: Direction4): void {
    this.facing = dir;
  }

  enterSitting(
    seatX: number,
    seatY: number,
    facing: Direction4,
    exitX: number,
    exitY: number,
    seatDepth?: number,
  ): void {
    this.clearPendingAction();
    this.facing = facing === 'up' ? 'down' : facing;
    this.activityState = 'sitting';
    this.activeSeatExit = { exitX, exitY };
    this.depthOverride = seatDepth ?? null;
    this.actionLockUntil = this.sprite.scene.time.now + 220;

    this.sprite.scene.tweens.killTweensOf(this.sprite);
    this.sprite.scene.tweens.add({
      targets: this.sprite,
      x: seatX,
      y: seatY,
      duration: 180,
      ease: 'Sine.easeOut',
      onUpdate: () => this.syncDepth(),
      onComplete: () => {
        if (this.activityState === 'sitting') {
          this.syncDepth();
        }
      },
    });

    const sitAnim = `dirra-sit-${this.facing}`;
    this.sprite.play(this.sprite.scene.anims.exists(sitAnim) ? sitAnim : 'dirra-sit-down', true);
  }

  exitSitting(): SeatAnchor | null {
    const exit = this.activeSeatExit;
    if (this.activityState !== 'sitting' && !exit) {
      return null;
    }
    this.activeSeatExit = null;
    this.depthOverride = null;
    this.clearPendingAction();
    this.activityState = 'idle';
    this.actionLockUntil = 0;

    if (exit) {
      this.sprite.scene.tweens.killTweensOf(this.sprite);
      this.sprite.setPosition(exit.exitX, exit.exitY);
    }
    this.syncDepth();
    this.sprite.play(`dirra-idle-${this.facing}`, true);
    return exit;
  }

  enterReading(facing: Direction4): void {
    this.clearPendingAction();
    this.facing = facing;
    this.activityState = 'reading';
    this.actionLockUntil = 0;
    const animKey = `dirra-read-${facing}`;
    this.sprite.play(this.sprite.scene.anims.exists(animKey) ? animKey : 'dirra-read-down', true);
  }

  exitReading(): void {
    if (this.activityState === 'reading') {
      this.activityState = 'idle';
      this.sprite.play(`dirra-idle-${this.facing}`, true);
    }
  }

  playContextualAction(
    state:
      | 'petting'
      | 'picking_up'
      | 'opening_door'
      | 'interacting'
      | 'celebrating'
      | 'surprised'
      | 'highfive'
      | 'receiving'
      | 'talking'
      | 'photo'
      | 'dancing',
    dir?: Direction4,
    durationMs = 620,
    onComplete?: () => void,
  ): void {
    this.clearPendingAction();
    const keepSeat = this.activityState === 'sitting';
    if (dir) {
      this.facing = dir;
    }
    if (!keepSeat) {
      this.activityState = state;
    }
    this.actionLockUntil = this.sprite.scene.time.now + durationMs;

    const animKey = this.resolveAnimKey(state, this.facing);
    this.sprite.play(animKey, true);

    if (onComplete || keepSeat || durationMs > 0) {
      this.pendingTimer = this.sprite.scene.time.delayedCall(durationMs, () => {
        this.pendingTimer = undefined;
        if (keepSeat && this.activityState === 'sitting') {
          const sitAnim = `dirra-sit-${this.facing === 'up' ? 'down' : this.facing}`;
          this.sprite.play(
            this.sprite.scene.anims.exists(sitAnim) ? sitAnim : 'dirra-sit-down',
            true,
          );
        } else if (!keepSeat && this.activityState === state) {
          this.activityState = 'idle';
          this.actionLockUntil = 0;
          this.sprite.play(`dirra-idle-${this.facing}`, true);
        }
        onComplete?.();
      });
    }
  }

  /**
   * Backward-compatible action helper mapped to contextual states.
   */
  playAction(
    action: 'pet' | 'happy' | 'interact' | 'celebrate' | 'surprised' | 'thinking' | 'sad' | 'turn',
    durationMs = 650,
  ): void {
    this.clearPendingAction();
    const keepSeat = this.activityState === 'sitting';
    this.actionLockUntil = this.sprite.scene.time.now + durationMs;
    if (!keepSeat) {
      if (action === 'pet') this.activityState = 'petting';
      else if (action === 'celebrate' || action === 'happy') this.activityState = 'celebrating';
      else if (action === 'surprised') this.activityState = 'surprised';
      else this.activityState = 'interacting';
    }

    const directionalKey = `dirra-${action}-${this.facing}`;
    const key = this.sprite.scene.anims.exists(directionalKey) ? directionalKey : `dirra-${action}`;
    this.sprite.play(key, true);

    if (keepSeat) {
      this.pendingTimer = this.sprite.scene.time.delayedCall(durationMs, () => {
        this.pendingTimer = undefined;
        if (this.activityState === 'sitting') {
          const sitAnim = `dirra-sit-${this.facing === 'up' ? 'down' : this.facing}`;
          this.sprite.play(
            this.sprite.scene.anims.exists(sitAnim) ? sitAnim : 'dirra-sit-down',
            true,
          );
        }
      });
    }
  }

  setMotionState(dir: Direction4, isMoving: boolean): void {
    if (this.activityState === 'sitting') {
      if (!isMoving) {
        return;
      }
      this.exitSitting();
    }

    if (this.activityState === 'reading' && !isMoving) {
      return;
    }

    if (this.isBusy() && !isMoving) {
      return;
    }

    if (isMoving) {
      this.clearPendingAction();
      this.actionLockUntil = 0;
    } else if (this.activityState !== 'idle' && this.activityState !== 'walking') {
      this.activityState = 'idle';
    }

    const nextState: PlayerActivityState = isMoving ? 'walking' : 'idle';
    const targetAnim = isMoving ? `dirra-walk-${dir}` : `dirra-idle-${dir}`;

    if (
      this.facing !== dir ||
      this.activityState !== nextState ||
      this.sprite.anims.currentAnim?.key !== targetAnim
    ) {
      this.facing = dir;
      this.activityState = nextState;
      this.sprite.play(targetAnim, true);
    }
  }

  private resolveAnimKey(
    state:
      | 'petting'
      | 'picking_up'
      | 'opening_door'
      | 'interacting'
      | 'celebrating'
      | 'surprised'
      | 'highfive'
      | 'receiving'
      | 'talking'
      | 'photo'
      | 'dancing',
    dir: Direction4,
  ): string {
    const baseMap: Record<typeof state, string> = {
      petting: 'dirra-pet',
      picking_up: 'dirra-pickup',
      opening_door: 'dirra-door',
      interacting: 'dirra-interact',
      celebrating: 'dirra-celebrate',
      surprised: 'dirra-surprised',
      highfive: 'dirra-highfive',
      receiving: 'dirra-receive',
      talking: 'dirra-talk',
      photo: 'dirra-photo',
      dancing: 'dirra-dance',
    };
    const base = baseMap[state];
    const directional = `${base}-${dir}`;
    if (this.sprite.scene.anims.exists(directional)) {
      return directional;
    }
    const downFallback = `${base}-down`;
    if (this.sprite.scene.anims.exists(downFallback)) {
      return downFallback;
    }
    return this.sprite.scene.anims.exists(base) ? base : 'dirra-interact';
  }

  private clearPendingAction(): void {
    if (this.pendingTimer) {
      this.pendingTimer.destroy();
      this.pendingTimer = undefined;
    }
  }

  private syncDepth(): void {
    if (this.depthOverride !== null) {
      this.sprite.setDepth(this.depthOverride);
      return;
    }
    this.sprite.setDepth(computeDepth(this.sprite.y, 4));
  }
}
