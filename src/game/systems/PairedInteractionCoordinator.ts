import Phaser from 'phaser';
import { FARELL_INTERACTIONS } from '../../data/farellStory';
import { audioManager } from '../../systems/AudioManager';
import { progressManager } from '../../systems/ProgressManager';
import type { Direction4, FarellInteractionId } from '../../types/game';
import type { DirraPlayer } from '../entities/DirraPlayer';
import type { FarellNpc } from '../entities/FarellNpc';
import { WELCOME_GARDEN_MAP, type WorldSeatPlacement } from '../maps/welcomeGardenMap';
import { computeDepth, gridToWorld, worldToGrid, type WorldPoint } from '../utils/isoMath';
import type { AStarPathfinder } from './AStarPathfinder';
import type { CollisionGrid } from './CollisionGrid';
import { gameInputBridge } from './InputBridge';

export interface PairedInteractionContext {
  scene: Phaser.Scene;
  dirra: DirraPlayer;
  farell: FarellNpc;
  collisionGrid: CollisionGrid;
  pathfinder: AStarPathfinder;
  originX: number;
  originY: number;
  getPropSprite: (propId: string) => Phaser.GameObjects.Image | undefined;
  spawnHearts: (x: number, y: number) => void;
  onSeatedTogether: (seat: WorldSeatPlacement) => void;
  onClearActivePath: () => void;
}

interface ApproachPlan {
  dirraAnchor: WorldPoint;
  farellAnchor: WorldPoint;
  dirraFace: Direction4;
  farellFace: Direction4;
}

/**
 * Coordinates synchronized two-character interactions between Dirra and Farell:
 * - Approach positioning on validated walkable ground
 * - Shared contact points, timings, and physical flower item handoff
 * - Valid object-aware sitting with separate seat anchors
 * - Clean completion & recovery back to idle/companion
 */
export class PairedInteractionCoordinator {
  private readonly ctx: PairedInteractionContext;
  private running = false;
  private activeKind: FarellInteractionId | null = null;
  private activeTimers: Phaser.Time.TimerEvent[] = [];
  private transientSprites: Phaser.GameObjects.GameObject[] = [];
  private savedCameraZoom: number | null = null;
  private dirraWaypoints: WorldPoint[] = [];
  private dirraApproachCallback: (() => void) | null = null;

  constructor(ctx: PairedInteractionContext) {
    this.ctx = ctx;
  }

  isRunning(): boolean {
    return this.running;
  }

  isMovingDirra(): boolean {
    return this.running && this.dirraWaypoints.length > 0;
  }

  cancel(): void {
    for (const timer of this.activeTimers) {
      timer.destroy();
    }
    this.activeTimers = [];

    for (const sprite of this.transientSprites) {
      if (sprite.active) {
        sprite.destroy();
      }
    }
    this.transientSprites = [];

    if (this.savedCameraZoom !== null) {
      this.ctx.scene.cameras.main.setZoom(this.savedCameraZoom);
      this.savedCameraZoom = null;
    }

    this.dirraWaypoints = [];
    this.dirraApproachCallback = null;
    this.running = false;
    this.activeKind = null;

    if (this.ctx.farell.isVisible() && this.ctx.farell.getMode() === 'interacting') {
      this.ctx.farell.setMode('companion');
    }
  }

  start(kind: FarellInteractionId): void {
    if (!this.ctx.farell.isVisible() || this.running) {
      return;
    }

    const meta = FARELL_INTERACTIONS.find((item) => item.id === kind);
    if (!meta) {
      return;
    }

    this.ctx.onClearActivePath();
    this.running = true;
    this.activeKind = kind;

    if (kind === 'sit_together') {
      this.startSitTogether(meta.farellReaction, meta.toastText);
      return;
    }

    const sideBySide = kind === 'take_photo' || kind === 'dance';
    const plan = this.computePairedAnchors(sideBySide, kind === 'take_photo');

    this.walkBothToAnchors(plan.dirraAnchor, plan.farellAnchor, () => {
      if (!this.running || this.activeKind !== kind) {
        return;
      }

      if (kind === 'high_five') {
        this.executeHighFive(plan, meta.toastText);
      } else if (kind === 'give_flower') {
        this.executeGiveFlower(plan, meta.farellReaction, meta.toastText);
      } else if (kind === 'chat') {
        this.executeChat(plan, meta.farellReaction, meta.toastText);
      } else if (kind === 'take_photo') {
        this.executePhoto(plan, meta.toastText);
      } else if (kind === 'dance') {
        this.executeDance(plan, meta.toastText);
      }
    });
  }

  /**
   * Advances Dirra's scripted approach step during a paired interaction.
   */
  update(dt: number): void {
    if (!this.running || this.dirraWaypoints.length === 0) {
      return;
    }

    const target = this.dirraWaypoints[0];
    const dx = target.x - this.ctx.dirra.x;
    const dy = target.y - this.ctx.dirra.y;
    const dist = Math.hypot(dx, dy);
    const speed = 155;
    const step = speed * dt;

    if (dist <= Math.max(4, step)) {
      this.ctx.dirra.setPosition(target.x, target.y);
      this.dirraWaypoints.shift();
      if (this.dirraWaypoints.length === 0) {
        this.ctx.dirra.setMotionState(this.ctx.dirra.getFacing(), false);
        const cb = this.dirraApproachCallback;
        this.dirraApproachCallback = null;
        cb?.();
      }
      return;
    }

    const nx = dx / dist;
    const ny = dy / dist;
    const nextX = this.ctx.dirra.x + nx * step;
    const nextY = this.ctx.dirra.y + ny * step;
    const resolved = this.ctx.collisionGrid.resolveMovement(
      this.ctx.dirra.x,
      this.ctx.dirra.y,
      nextX,
      nextY,
      this.ctx.originX,
      this.ctx.originY,
    );

    if (Math.hypot(resolved.x - this.ctx.dirra.x, resolved.y - this.ctx.dirra.y) < 0.2) {
      if (this.savedCameraZoom !== null) {
      this.ctx.scene.cameras.main.setZoom(this.savedCameraZoom);
      this.savedCameraZoom = null;
    }

    this.dirraWaypoints = [];
      this.ctx.dirra.setMotionState(this.ctx.dirra.getFacing(), false);
      const cb = this.dirraApproachCallback;
      this.dirraApproachCallback = null;
      cb?.();
      return;
    }

    const moveDir: Direction4 =
      Math.abs(nx) > Math.abs(ny) ? (nx < 0 ? 'left' : 'right') : ny < 0 ? 'up' : 'down';
    this.ctx.dirra.setPosition(resolved.x, resolved.y);
    this.ctx.dirra.setMotionState(moveDir, true);
  }

  private computePairedAnchors(sideBySide: boolean, closeEmbrace = false): ApproachPlan {
    const midX = (this.ctx.dirra.x + this.ctx.farell.x) / 2;
    const midY = (this.ctx.dirra.y + this.ctx.farell.y) / 2;
    const center =
      this.ctx.collisionGrid.findNearestWalkableWorld(
        midX,
        midY,
        this.ctx.originX,
        this.ctx.originY,
      ) ?? { x: this.ctx.dirra.x, y: this.ctx.dirra.y };

    // Keep comfortable separation normally, or close shoulder-to-shoulder for embrace/kiss photo
    const halfSep = closeEmbrace ? 11 : 21;
    const dirraOnLeft = this.ctx.dirra.x <= this.ctx.farell.x;

    const tryPair = (leftX: number, rightX: number, y: number): boolean =>
      this.ctx.collisionGrid.canStandAtWorld(leftX, y, this.ctx.originX, this.ctx.originY) &&
      this.ctx.collisionGrid.canStandAtWorld(rightX, y, this.ctx.originX, this.ctx.originY);

    let leftX = center.x - halfSep;
    let rightX = center.x + halfSep;
    let anchorY = center.y;

    if (!tryPair(leftX, rightX, anchorY)) {
      const candidate = this.ctx.collisionGrid.findNearestWalkableWorld(
        this.ctx.dirra.x,
        this.ctx.dirra.y,
        this.ctx.originX,
        this.ctx.originY,
      );
      if (candidate) {
        leftX = candidate.x - halfSep;
        rightX = candidate.x + halfSep;
        anchorY = candidate.y;
      }
      if (!tryPair(leftX, rightX, anchorY)) {
        leftX = this.ctx.dirra.x;
        rightX = this.ctx.collisionGrid.canStandAtWorld(
          this.ctx.dirra.x + 38,
          this.ctx.dirra.y,
          this.ctx.originX,
          this.ctx.originY,
        )
          ? this.ctx.dirra.x + 38
          : this.ctx.dirra.x - 38;
        anchorY = this.ctx.dirra.y;
      }
    }

    const dirraAnchor = dirraOnLeft || sideBySide ? { x: leftX, y: anchorY } : { x: rightX, y: anchorY };
    const farellAnchor =
      dirraOnLeft || sideBySide ? { x: rightX, y: anchorY } : { x: leftX, y: anchorY };

    if (sideBySide) {
      return {
        dirraAnchor,
        farellAnchor,
        dirraFace: 'down',
        farellFace: 'down',
      };
    }

    return {
      dirraAnchor,
      farellAnchor,
      dirraFace: dirraAnchor.x <= farellAnchor.x ? 'right' : 'left',
      farellFace: dirraAnchor.x <= farellAnchor.x ? 'left' : 'right',
    };
  }

  private walkBothToAnchors(
    dirraTarget: WorldPoint,
    farellTarget: WorldPoint,
    onBothReady: () => void,
  ): void {
    let dirraDone = false;
    let farellDone = false;

    const tryComplete = () => {
      if (dirraDone && farellDone) {
        onBothReady();
      }
    };

    if (Math.hypot(dirraTarget.x - this.ctx.dirra.x, dirraTarget.y - this.ctx.dirra.y) <= 6) {
      this.ctx.dirra.setPosition(dirraTarget.x, dirraTarget.y);
      this.ctx.dirra.setMotionState(this.ctx.dirra.getFacing(), false);
      dirraDone = true;
    } else {
      const startGrid = worldToGrid(this.ctx.dirra.x, this.ctx.dirra.y, this.ctx.originX, this.ctx.originY);
      const goalGrid = worldToGrid(dirraTarget.x, dirraTarget.y, this.ctx.originX, this.ctx.originY);
      const startWalkable = this.ctx.pathfinder.findNearestWalkableTile(startGrid, 2);
      const goalWalkable = this.ctx.pathfinder.findNearestWalkableTile(goalGrid, 2);
      let planned: WorldPoint[] = [dirraTarget];
      if (
        startWalkable &&
        goalWalkable &&
        (startWalkable.col !== goalWalkable.col || startWalkable.row !== goalWalkable.row)
      ) {
        const path = this.ctx.pathfinder.findPath(startWalkable, goalWalkable);
        if (path.length > 0) {
          planned = path.map((t) => {
            const row =
              t.col >= 10 && t.col <= 14 && (t.row === 9 || t.row === 10) ? 9.5 : t.row;
            return gridToWorld(t.col, row, this.ctx.originX, this.ctx.originY);
          });
          planned[planned.length - 1] = dirraTarget;
        }
      }
      this.dirraWaypoints = planned;
      this.dirraApproachCallback = () => {
        dirraDone = true;
        tryComplete();
      };
    }

    this.ctx.farell.walkToWorld(farellTarget.x, farellTarget.y, 152, () => {
      farellDone = true;
      tryComplete();
    });

    // Safety fallback so a slow frame or corner never leaves characters waiting indefinitely
    this.schedule(2400, () => {
      if (this.running && (!dirraDone || !farellDone)) {
        dirraDone = true;
        farellDone = true;
        if (this.savedCameraZoom !== null) {
      this.ctx.scene.cameras.main.setZoom(this.savedCameraZoom);
      this.savedCameraZoom = null;
    }

    this.dirraWaypoints = [];
        this.dirraApproachCallback = null;
        this.ctx.dirra.setPosition(dirraTarget.x, dirraTarget.y);
        this.ctx.farell.spawnAndShow(farellTarget.x, farellTarget.y, 'interacting');
        tryComplete();
      }
    });

    tryComplete();
  }

  private executeHighFive(plan: ApproachPlan, toastText: string): void {
    this.ctx.dirra.setFacing(plan.dirraFace);
    this.ctx.farell.setMode('interacting');
    this.ctx.farell.playPose('idle', plan.farellFace);

    // Synchronized start after brief settle
    this.schedule(70, () => {
      if (!this.running) return;
      this.ctx.dirra.playContextualAction('highfive', plan.dirraFace, 680);
      this.ctx.farell.playPose('highfive', plan.farellFace, 700);
    });

    // Exact palm contact frame (~270ms into 5fps 3-frame anim -> step 1 raised palm)
    this.schedule(270, () => {
      if (!this.running) return;
      const contactX = (this.ctx.dirra.x + this.ctx.farell.x) / 2;
      const contactY = (this.ctx.dirra.y + this.ctx.farell.y) / 2 - 46;
      this.spawnSparkleBurst(contactX, contactY);
      this.ctx.spawnHearts(contactX, contactY - 4);
      audioManager.playCelebration();
      this.ctx.farell.showBubble('Tos!! 🙌', 1700);
      gameInputBridge.showToast(toastText, 'celebrate');
    });

    this.schedule(780, () => {
      this.finishInteraction();
    });
  }

  private executeGiveFlower(plan: ApproachPlan, reaction: string, toastText: string): void {
    this.ctx.dirra.setFacing(plan.dirraFace);
    this.ctx.dirra.setMotionState(plan.dirraFace, false);
    this.ctx.farell.setMode('interacting');
    this.ctx.farell.playPose('idle', plan.farellFace);

    const fDirSign = plan.farellFace === 'right' ? 1 : -1;
    const dDirSign = plan.dirraFace === 'right' ? 1 : -1;

    // Step 1: Farell brings out and holds the pastel flower item
    const flowerSprite = this.ctx.scene.add.image(
      this.ctx.farell.x + fDirSign * 7,
      this.ctx.farell.y - 31,
      'item-pastel-flower',
    );
    flowerSprite.setScale(0.2);
    flowerSprite.setDepth(computeDepth(Math.max(this.ctx.dirra.y, this.ctx.farell.y), 25));
    this.transientSprites.push(flowerSprite);

    this.ctx.farell.showBubble('Sebentar ya, Dirra~', 1200);
    this.ctx.scene.tweens.add({
      targets: flowerSprite,
      scale: 0.92,
      duration: 240,
      ease: 'Back.easeOut',
    });

    // Step 2: Farell extends arm toward contact point; Dirra plays receiving reach pose
    this.schedule(260, () => {
      if (!this.running) return;
      this.ctx.farell.playPose('give_flower', plan.farellFace, 950);
      this.ctx.dirra.playContextualAction('receiving', plan.dirraFace, 950);

      const handoffX = (this.ctx.dirra.x + this.ctx.farell.x) / 2;
      const handoffY = (this.ctx.dirra.y + this.ctx.farell.y) / 2 - 31;

      this.ctx.scene.tweens.add({
        targets: flowerSprite,
        x: handoffX,
        y: handoffY,
        duration: 300,
        ease: 'Sine.easeInOut',
      });
    });

    // Step 3: Contact transfer — flower moves cleanly into Dirra's hands
    this.schedule(580, () => {
      if (!this.running) return;
      const contactX = (this.ctx.dirra.x + this.ctx.farell.x) / 2;
      const contactY = (this.ctx.dirra.y + this.ctx.farell.y) / 2 - 31;
      this.spawnSparkleBurst(contactX, contactY - 6);
      audioManager.playInteract();

      this.ctx.scene.tweens.add({
        targets: flowerSprite,
        x: this.ctx.dirra.x + dDirSign * 2,
        y: this.ctx.dirra.y - 30,
        scale: 1.0,
        duration: 260,
        ease: 'Sine.easeOut',
      });
    });

    // Step 4: Completion — record gift flower, happy reaction, gently tuck flower into Dirra's HUD badge
    this.schedule(1000, () => {
      if (!this.running) return;
      this.ctx.farell.showBubble(reaction, 2100);
      this.ctx.spawnHearts(this.ctx.dirra.x, this.ctx.dirra.y - 24);
      const count = progressManager.recordFlowerFromFarell();
      gameInputBridge.showToast(`${toastText} (Koleksi bunga: ${count})`, 'warm');

      this.ctx.scene.tweens.add({
        targets: flowerSprite,
        y: this.ctx.dirra.y - 52,
        alpha: 0,
        scale: 0.7,
        duration: 420,
        ease: 'Cubic.easeOut',
      });
    });

    this.schedule(1450, () => {
      this.finishInteraction();
    });
  }

  private executeChat(plan: ApproachPlan, reaction: string, toastText: string): void {
    this.ctx.farell.setMode('interacting');
    this.ctx.dirra.playContextualAction('talking', plan.dirraFace, 1600);
    this.ctx.farell.playPose('talk', plan.farellFace, 1600);
    this.ctx.farell.showBubble(reaction, 2200);
    audioManager.playInteract();
    gameInputBridge.showToast(toastText, 'warm');

    this.schedule(1620, () => {
      this.finishInteraction();
    });
  }

  private executePhoto(plan: ApproachPlan, toastText: string): void {
    this.ctx.farell.setMode('interacting');
    this.ctx.dirra.playContextualAction('photo', plan.dirraFace, 1750);
    this.ctx.farell.playPose('photo', plan.farellFace, 1750);

    const cam = this.ctx.scene.cameras.main;
    const baseZoom = cam.zoom;
    this.savedCameraZoom = baseZoom;
    this.ctx.scene.tweens.add({
      targets: cam,
      zoom: Math.min(1.65, baseZoom * 1.38),
      duration: 360,
      ease: 'Sine.easeOut',
    });

    // Render Farell's hand resting softly on Dirra's far shoulder so the embrace reads clearly
    this.schedule(240, () => {
      if (!this.running) return;
      const hugHand = this.ctx.scene.add.graphics();
      const hx = this.ctx.dirra.x - 10;
      const hy = this.ctx.dirra.y - 31;
      hugHand.fillStyle(0xb7c0ce, 1);
      hugHand.fillRoundedRect(hx - 4, hy - 2.5, 6.5, 5, 2.2);
      hugHand.fillStyle(0xffe0cc, 1);
      hugHand.fillCircle(hx - 4.5, hy, 2.6);
      hugHand.setDepth(computeDepth(this.ctx.dirra.y, 12));
      this.transientSprites.push(hugHand);
    });

    // Floating kiss & heart sparkles right at cheek height
    this.schedule(460, () => {
      if (!this.running) return;
      const midX = (this.ctx.dirra.x + this.ctx.farell.x) / 2;
      this.ctx.spawnHearts(midX, this.ctx.dirra.y - 44);
      this.spawnSparkleBurst(midX, this.ctx.dirra.y - 52);
    });

    // Capture real live canvas snapshot of Dirra & Farell hugging & kissing before camera flash
    this.schedule(640, () => {
      if (!this.running) return;
      let opened = false;
      const openModal = (imageDataUrl: string | null) => {
        if (opened || !this.running) return;
        opened = true;
        audioManager.playCameraShutter();
        cam.flash(240, 255, 248, 237);
        this.ctx.farell.showBubble('Muah! ♥', 1300);
        gameInputBridge.showToast(toastText, 'celebrate');
        gameInputBridge.setPhotoSnapshotOpen(true, {
          imageDataUrl,
          locationLabel: 'Welcome Garden',
          takenAtLabel: 'Kenangan Manis ♥',
        });
      };

      try {
        const midX = (this.ctx.dirra.x + this.ctx.farell.x) / 2;
        const midY = (this.ctx.dirra.y + this.ctx.farell.y) / 2 - 28;
        const canvas = this.ctx.scene.game.canvas;
        const scaleX = canvas.width / Math.max(1, this.ctx.scene.scale.width);
        const scaleY = canvas.height / Math.max(1, this.ctx.scene.scale.height);

        const viewCenterX = (midX - cam.worldView.x) * cam.zoom;
        const viewCenterY = (midY - cam.worldView.y) * cam.zoom;
        const cropW = Math.min(canvas.width, Math.max(160, Math.round(248 * scaleX)));
        const cropH = Math.min(canvas.height, Math.max(120, Math.round(186 * scaleY)));
        const sx = Math.max(0, Math.min(canvas.width - cropW, Math.round(viewCenterX * scaleX - cropW / 2)));
        const sy = Math.max(0, Math.min(canvas.height - cropH, Math.round(viewCenterY * scaleY - cropH / 2)));

        this.ctx.scene.game.renderer.snapshotArea(sx, sy, cropW, cropH, (result) => {
          const src = result instanceof HTMLImageElement ? result.src : null;
          openModal(src && src.startsWith('data:image/') ? src : null);
        });
        this.schedule(350, () => openModal(null));
      } catch {
        openModal(null);
      }
    });

    this.schedule(1460, () => {
      if (!this.running) return;
      this.ctx.scene.tweens.add({
        targets: cam,
        zoom: baseZoom,
        duration: 320,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          this.savedCameraZoom = null;
        },
      });
    });

    this.schedule(1820, () => {
      this.finishInteraction();
    });
  }

  private executeDance(plan: ApproachPlan, toastText: string): void {
    this.ctx.farell.setMode('interacting');
    this.ctx.dirra.playContextualAction('dancing', plan.dirraFace, 2200);
    this.ctx.farell.playPose('dance', plan.farellFace, 2200);
    this.ctx.farell.showBubble('♪ ♫ ♪', 2200);
    this.ctx.spawnHearts(this.ctx.dirra.x, this.ctx.dirra.y - 16);
    this.ctx.spawnHearts(this.ctx.farell.x, this.ctx.farell.y - 16);
    audioManager.playCelebration();
    gameInputBridge.showToast(toastText, 'celebrate');

    this.schedule(2220, () => {
      this.finishInteraction();
    });
  }

  private startSitTogether(reaction: string, toastText: string): void {
    // STRICT VALID SEAT CHECK: find the nearest valid seat prop in WELCOME_GARDEN_MAP.seats
    let bestSeat: { seat: WorldSeatPlacement; dist: number; approach: WorldPoint } | null = null;
    for (const seat of WELCOME_GARDEN_MAP.seats) {
      const approach = gridToWorld(seat.approachCol, seat.approachRow, this.ctx.originX, this.ctx.originY);
      const dist = Math.hypot(approach.x - this.ctx.dirra.x, approach.y - this.ctx.dirra.y);
      if (!bestSeat || dist < bestSeat.dist) {
        bestSeat = { seat, dist, approach };
      }
    }

    if (!bestSeat || bestSeat.dist > 340) {
      this.cancel();
      gameInputBridge.showToast(
        'Dekati bangku taman atau gazebo terlebih dahulu untuk duduk bersama Farell 🪑',
        'info',
      );
      return;
    }

    const chosen = bestSeat.seat;
    const dirraTarget = bestSeat.approach;
    const farellApproach = gridToWorld(
      chosen.farellExit.col,
      chosen.farellExit.row,
      this.ctx.originX,
      this.ctx.originY,
    );

    const placeOnSeat = () => {
      if (!this.running || this.activeKind !== 'sit_together') {
        return;
      }
      const dirraSeatWorld = gridToWorld(
        chosen.dirraSeat.col,
        chosen.dirraSeat.row,
        this.ctx.originX,
        this.ctx.originY,
      );
      const farellSeatWorld = gridToWorld(
        chosen.farellSeat.col,
        chosen.farellSeat.row,
        this.ctx.originX,
        this.ctx.originY,
      );
      const dirraExitWorld = gridToWorld(
        chosen.dirraExit.col,
        chosen.dirraExit.row,
        this.ctx.originX,
        this.ctx.originY,
      );

      const propSprite = this.ctx.getPropSprite(chosen.propId);
      const seatDepth = propSprite
        ? propSprite.depth + chosen.seatDepthOffset
        : computeDepth(dirraSeatWorld.y, chosen.seatDepthOffset);

      this.ctx.onSeatedTogether(chosen);
      this.ctx.dirra.enterSitting(
        dirraSeatWorld.x,
        dirraSeatWorld.y,
        chosen.dirraSeat.faceDir,
        dirraExitWorld.x,
        dirraExitWorld.y,
        seatDepth,
      );
      this.ctx.farell.enterSitting(
        farellSeatWorld.x,
        farellSeatWorld.y,
        chosen.farellSeat.faceDir,
        seatDepth - 1,
      );
      this.ctx.farell.showBubble(reaction, 2400);
      audioManager.playInteract();
      gameInputBridge.showToast(`${toastText} (${chosen.label})`, 'warm');

      // Clear coordinator run lock while keeping sitting state active
      this.running = false;
      this.activeKind = null;
      this.activeTimers = [];
    };

    // Route both Dirra and Farell smoothly via A* onto approach points before sitting
    this.walkBothToAnchors(dirraTarget, farellApproach, placeOnSeat);
  }

  private spawnSparkleBurst(x: number, y: number): void {
    for (let i = 0; i < 4; i += 1) {
      const star = this.ctx.scene.add.image(x, y, 'vfx-sparkle-star');
      star.setScale(0.45);
      star.setDepth(12500);
      this.transientSprites.push(star);

      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      this.ctx.scene.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * 20,
        y: y + Math.sin(angle) * 16 - 4,
        scale: 1.05,
        angle: 90,
        alpha: 0,
        duration: 520,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      });
    }
  }

  private schedule(delayMs: number, callback: () => void): void {
    const timer = this.ctx.scene.time.delayedCall(delayMs, callback);
    this.activeTimers.push(timer);
  }

  private finishInteraction(): void {
    this.cancel();
    this.ctx.dirra.setMotionState(this.ctx.dirra.getFacing(), false);
    if (this.ctx.farell.isVisible()) {
      this.ctx.farell.setMode('companion');
    }
  }
}
