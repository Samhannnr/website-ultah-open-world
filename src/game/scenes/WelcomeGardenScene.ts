import Phaser from 'phaser';
import { GAZEBO_CINEMATIC_LINES } from '../../data/farellStory';
import { audioManager } from '../../systems/AudioManager';
import { progressManager } from '../../systems/ProgressManager';
import type { Direction4, FarellInteractionId, LocationId } from '../../types/game';
import type { AnimalEntity } from '../entities/AnimalEntity';
import { DirraPlayer } from '../entities/DirraPlayer';
import { FarellNpc } from '../entities/FarellNpc';
import {
  WELCOME_GARDEN_MAP,
  type InteractiveObjectPlacement,
  type LocationDoorPlacement,
  type PropKind,
  type WorldSeatPlacement,
} from '../maps/welcomeGardenMap';
import { AmbientWorldController } from '../systems/AmbientWorldController';
import { AnimalManager } from '../systems/AnimalManager';
import { AStarPathfinder } from '../systems/AStarPathfinder';
import { CinematicEffectController } from '../systems/CinematicEffectController';
import { CollisionGrid } from '../systems/CollisionGrid';
import { ensureGardenTextures } from '../systems/GardenTextureFactory';
import { gameInputBridge } from '../systems/InputBridge';
import { InteractionVfxController } from '../systems/InteractionVfxController';
import { PairedInteractionCoordinator } from '../systems/PairedInteractionCoordinator';
import {
  computeDepth,
  gridToWorld,
  ISO_TILE_HEIGHT,
  ISO_TILE_WIDTH,
  worldToGrid,
  type WorldPoint,
} from '../utils/isoMath';

interface PropOriginRule {
  originX: number;
  originY: number;
  depthBias?: number;
}

const PROP_ORIGIN_MAP: Record<PropKind, PropOriginRule> = {
  cottage: { originX: 0.5, originY: 0.85 },
  gazebo: { originX: 0.5, originY: 0.86 },
  gallery: { originX: 0.5, originY: 0.85 },
  trailArch: { originX: 0.5, originY: 0.88 },
  castle: { originX: 0.5, originY: 0.86 },
  pinkTree: { originX: 0.5, originY: 0.89 },
  greenTree: { originX: 0.5, originY: 0.89 },
  bench: { originX: 0.5, originY: 0.83 },
  lamp: { originX: 0.5, originY: 0.91 },
  fenceH: { originX: 0.5, originY: 0.85 },
  fenceV: { originX: 0.5, originY: 0.87 },
  flowerBed: { originX: 0.5, originY: 0.72, depthBias: -12 },
  signpost: { originX: 0.5, originY: 0.88 },
  gate: { originX: 0.5, originY: 0.92 },
  rock: { originX: 0.5, originY: 0.78 },
};

type NearbyTarget =
  | { kind: 'door'; door: LocationDoorPlacement; world: WorldPoint }
  | { kind: 'object'; obj: InteractiveObjectPlacement; world: WorldPoint }
  | { kind: 'animal'; animal: AnimalEntity };

/**
 * Phase 5 Welcome Garden Scene:
 * Distance-based door ENTER system, locked-location messages, interactive landmarks,
 * 5 connected world locations, progress badges, and existing animal/movement systems.
 */
export class WelcomeGardenScene extends Phaser.Scene {
  private readonly originX = 950;
  private readonly originY = 230;
  private readonly moveSpeed = 165;

  private collisionGrid!: CollisionGrid;
  private pathfinder!: AStarPathfinder;
  private dirra!: DirraPlayer;
  private farell!: FarellNpc;
  private animalManager!: AnimalManager;
  private pairedCoordinator!: PairedInteractionCoordinator;
  private dirraStallTime = 0;

  private activePath: WorldPoint[] = [];
  private destinationMarker?: Phaser.GameObjects.Container;
  private destinationTween?: Phaser.Tweens.Tween;

  private currentTarget: NearbyTarget | null = null;
  private preferredTargetId: string | null = null;
  private lastInteractCandidateIds: string[] = [];
  private interactHalo?: Phaser.GameObjects.Ellipse;
  private doorBadges = new Map<LocationId, Phaser.GameObjects.Text>();
  private doorPads = new Map<LocationId, Phaser.GameObjects.Ellipse>();
  private propSprites = new Map<string, Phaser.GameObjects.Image>();

  private unsubscribeInteract?: () => void;
  private unsubscribeCycleTarget?: () => void;
  private unsubscribeProgress?: () => void;
  private unsubscribeDialog?: () => void;
  private unsubscribeCinematicAdvance?: () => void;
  private unsubscribeFarellAction?: () => void;
  private activeSeatObjId: string | null = null;
  private enteringDoorLock = false;
  private cinematicActive = false;
  private cinematicWalkingToSeat = false;
  private cinematicStepIndex = 0;
  private cinematicGazeboObj: InteractiveObjectPlacement | null = null;
  private companionSittingTogether = false;
  private activeSeatedTogetherPlace: WorldSeatPlacement | null = null;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  private debugGraphics?: Phaser.GameObjects.Graphics;
  private showCollisionDebug = false;

  private ambientController!: AmbientWorldController;
  private cinematicFx!: CinematicEffectController;
  private vfx!: InteractionVfxController;
  private smoothInputX = 0;
  private smoothInputY = 0;
  private nextStepSoundAt = 0;
  private wasOnBridge = false;

  constructor() {
    super({ key: 'WelcomeGardenScene' });
  }

  create(): void {
    ensureGardenTextures(this);

    this.collisionGrid = new CollisionGrid(WELCOME_GARDEN_MAP);
    this.pathfinder = new AStarPathfinder(this.collisionGrid);
    this.ambientController = new AmbientWorldController(this);
    this.ambientController.init();
    this.cinematicFx = new CinematicEffectController(this, this.ambientController);
    this.vfx = new InteractionVfxController(this);
    this.vfx.init();

    this.renderIslandEdge();
    this.renderTiles();
    this.renderProps();
    this.createDoorMarkersAndBadges();
    this.createDestinationMarker();

    const spawnWorld = gridToWorld(
      WELCOME_GARDEN_MAP.spawn.col,
      WELCOME_GARDEN_MAP.spawn.row,
      this.originX,
      this.originY,
    );
    this.dirra = new DirraPlayer(this, spawnWorld.x, spawnWorld.y);

    const farellMet = progressManager.hasMetFarell();
    const farellInitialWorld = gridToWorld(
      farellMet ? WELCOME_GARDEN_MAP.spawn.col - 1 : 14.5,
      farellMet ? WELCOME_GARDEN_MAP.spawn.row : 9.2,
      this.originX,
      this.originY,
    );
    this.farell = new FarellNpc(
      {
        scene: this,
        collisionGrid: this.collisionGrid,
        pathfinder: this.pathfinder,
        originX: this.originX,
        originY: this.originY,
      },
      farellInitialWorld.x,
      farellInitialWorld.y,
      farellMet,
    );

    this.animalManager = new AnimalManager(
      this,
      WELCOME_GARDEN_MAP,
      this.collisionGrid,
      this.originX,
      this.originY,
    );

    this.pairedCoordinator = new PairedInteractionCoordinator({
      scene: this,
      dirra: this.dirra,
      farell: this.farell,
      collisionGrid: this.collisionGrid,
      pathfinder: this.pathfinder,
      originX: this.originX,
      originY: this.originY,
      getPropSprite: (propId) => this.propSprites.get(propId),
      spawnHearts: (x, y) => this.spawnPetHearts(x, y),
      onSeatedTogether: (seat) => {
        this.companionSittingTogether = true;
        this.activeSeatedTogetherPlace = seat;
        this.activeSeatObjId = null;
      },
      onClearActivePath: () => {
        this.activePath = [];
        this.hideDestinationMarker();
      },
    });

    this.interactHalo = this.add.ellipse(0, 0, 38, 16, 0xffe8a3, 0.45);
    this.interactHalo.setStrokeStyle(2, 0xf49ac1, 0.9);
    this.interactHalo.setDepth(-410);
    this.interactHalo.setVisible(false);

    this.setupCamera();
    this.setupControls();
    this.setupClickToMove();
    this.setupDebugOverlay();

    this.unsubscribeInteract = gameInputBridge.subscribeInteractAction(() => {
      this.handleInteractAction();
    });

    this.unsubscribeCycleTarget = gameInputBridge.subscribeCycleInteractTarget(() => {
      this.cyclePreferredInteractTarget();
    });

    this.unsubscribeProgress = progressManager.subscribe(() => {
      this.refreshDoorBadges();
    });

    this.unsubscribeDialog = gameInputBridge.subscribeDialog((dialog) => {
      if (!dialog && this.dirra && !this.cinematicActive) {
        if (this.dirra.isReading()) {
          this.dirra.exitReading();
        }
        if (this.dirra.isSitting()) {
          this.standUpFromSeat();
        }
      }
    });

    this.unsubscribeCinematicAdvance = gameInputBridge.subscribeCinematicAdvance(() => {
      this.advanceGazeboCinematic();
    });

    this.unsubscribeFarellAction = gameInputBridge.subscribeFarellAction((action) => {
      this.handleFarellAction(action);
    });

    const cleanup = () => {
      this.unsubscribeInteract?.();
      this.unsubscribeInteract = undefined;
      this.unsubscribeCycleTarget?.();
      this.unsubscribeCycleTarget = undefined;
      this.unsubscribeProgress?.();
      this.unsubscribeProgress = undefined;
      this.unsubscribeDialog?.();
      this.unsubscribeDialog = undefined;
      this.unsubscribeCinematicAdvance?.();
      this.unsubscribeCinematicAdvance = undefined;
      this.unsubscribeFarellAction?.();
      this.unsubscribeFarellAction = undefined;
      this.doorBadges.clear();
      this.doorPads.clear();
      this.propSprites.clear();
      this.ambientController?.destroy();
      this.cinematicFx?.destroy();
      this.vfx?.destroy();
      this.activeSeatObjId = null;
      this.enteringDoorLock = false;
      this.cinematicActive = false;
      this.cinematicWalkingToSeat = false;
      this.companionSittingTogether = false;
      this.activeSeatedTogetherPlace = null;
      audioManager.setCinematicMode(false);
      this.pairedCoordinator?.cancel();
      this.farell?.destroy();
      gameInputBridge.setInteractPrompt(null);
      gameInputBridge.setFarellPrompt(null);
      gameInputBridge.setCinematicState({
        active: false,
        line: null,
        stepIndex: 0,
        totalSteps: 0,
        canAdvance: true,
      });
    };

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup);
  }

  update(time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);

    if (this.cinematicWalkingToSeat && this.activePath.length > 0) {
      this.stepAlongPath(dt);
      if (this.activePath.length === 0) {
        this.onArrivedAtGazeboForCinematic();
      }
    } else if (this.pairedCoordinator.isRunning()) {
      this.pairedCoordinator.update(dt);
    } else if (!gameInputBridge.isInputPaused()) {
      this.handlePlayerMovement(dt);
    } else {
      this.activePath = [];
      this.hideDestinationMarker();
      if (!this.cinematicActive) {
        this.dirra.setMotionState(this.dirra.getFacing(), false);
      }
    }

    const dirraMoving = this.dirra.getActivityState() === 'walking';
    this.farell.update(
      dt,
      time,
      this.dirra.x,
      this.dirra.y,
      this.dirra.getFacing(),
      dirraMoving,
    );
    this.animalManager.update(dt, time, this.dirra.x, this.dirra.y);
    this.updateNearestInteraction(time);
    this.updateFarellProximity();
    this.ambientController.update(
      time,
      dt * (this.cinematicActive ? 0.55 : 1),
      this.dirra.x,
      this.dirra.y,
      dirraMoving,
    );
    this.vfx.update(dt);
  }

  private renderIslandEdge(): void {
    const g = this.add.graphics();
    const cols = WELCOME_GARDEN_MAP.cols;
    const rows = WELCOME_GARDEN_MAP.rows;
    const soilDepth = 26;
    const mossLip = 7;

    // Warm pastel earth face + overhanging mint grass lip (P0 style)
    for (let c = 0; c < cols; c += 1) {
      const p = gridToWorld(c, rows - 1, this.originX, this.originY);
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

    for (let r = 0; r < rows; r += 1) {
      const p = gridToWorld(cols - 1, r, this.originX, this.originY);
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

  private renderTiles(): void {
    const { tiles, cols, rows } = WELCOME_GARDEN_MAP;
    const useP0Terrain =
      this.textures.exists('p0-grass-0') &&
      this.textures.exists('p0-path-0') &&
      this.textures.exists('p0-pond-garden') &&
      this.textures.exists('p0-bridge');

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const kind = tiles[r][c];
        const pos = gridToWorld(c, r, this.originX, this.originY);
        const hash = Math.abs((c * 73856093) ^ (r * 19349663));

        if (!useP0Terrain) {
          const img = this.add.image(pos.x, pos.y, `tile-${kind}`);
          img.setDepth(kind === 'bridge' ? -450 : -500);
          if (kind === 'water') {
            this.ambientController.registerWaterShimmer(
              img,
              (r * 0.7 + c * 0.5) % (Math.PI * 2),
            );
          }
          continue;
        }

        if (kind === 'path' || kind === 'bridge') {
          const pathTile = this.add.image(pos.x, pos.y, `p0-path-${hash % 3}`);
          pathTile.setDepth(-490);
        } else {
          const grassTile = this.add.image(pos.x, pos.y, `p0-grass-${hash % 4}`);
          grassTile.setDepth(-500);
        }
      }
    }

    if (!useP0Terrain) {
      return;
    }

    // Staggered cross-tile flagstone clusters along the Welcome Garden paths
    this.renderPathStones();

    // Organic curved pond neatly inside banks (rows 6..12, cols 10.6..13.5)
    const pondCenter = gridToWorld(12.05, 9.1, this.originX, this.originY);
    const pond = this.add.image(pondCenter.x, pondCenter.y, 'p0-pond-garden');
    pond.setOrigin(0.5, 0.52);
    pond.setScale(0.78, 0.86);
    pond.setDepth(-465);

    // Subtle animated water shimmer ripples inside scaled shoreline
    for (const [dx, dy, w, phase] of [
      [38, -26, 20, 0],
      [56, -8, 15, 1.8],
      [-26, 26, 20, 3.1],
      [-48, 42, 15, 4.4],
    ]) {
      const ripple = this.add.ellipse(pondCenter.x + dx, pondCenter.y + dy, w, 5);
      ripple.setStrokeStyle(1.4, 0xffffff, 0.6);
      ripple.setDepth(-460);
      this.ambientController.registerWaterShimmer(ripple, phase);
    }

    // Wooden shore-to-shore approach landings using exact isometric coordinates anchoring both bridge ends seamlessly
    const landingG = this.add.graphics();
    for (const [cMin, cMax] of [
      [9.7, 11.08],
      [12.92, 14.3],
    ]) {
      const rMin = 9.02;
      const rMax = 9.98;
      const pTL = gridToWorld(cMin, rMin, this.originX, this.originY);
      const pTR = gridToWorld(cMax, rMin, this.originX, this.originY);
      const pBR = gridToWorld(cMax, rMax, this.originX, this.originY);
      const pBL = gridToWorld(cMin, rMax, this.originX, this.originY);

      // Front wooden curb thickness
      landingG.fillStyle(0x9b6b47, 1);
      landingG.beginPath();
      landingG.moveTo(pBL.x, pBL.y);
      landingG.lineTo(pBR.x, pBR.y);
      landingG.lineTo(pBR.x, pBR.y + 6);
      landingG.lineTo(pBL.x, pBL.y + 6);
      landingG.closePath();
      landingG.fillPath();

      // Isometric wooden landing deck matching bridge planks
      landingG.fillStyle(0xdca77b, 1);
      landingG.lineStyle(1.6, 0x493b59, 0.72);
      landingG.beginPath();
      landingG.moveTo(pTL.x, pTL.y);
      landingG.lineTo(pTR.x, pTR.y);
      landingG.lineTo(pBR.x, pBR.y);
      landingG.lineTo(pBL.x, pBL.y);
      landingG.closePath();
      landingG.fillPath();
      landingG.strokePath();

      // Plank seams across deck
      landingG.lineStyle(1.2, 0x9b6b47, 0.55);
      for (const frac of [0.28, 0.56, 0.82]) {
        const cm = cMin + (cMax - cMin) * frac;
        const sTop = gridToWorld(cm, rMin, this.originX, this.originY);
        const sBot = gridToWorld(cm, rMax, this.originX, this.originY);
        landingG.lineBetween(sTop.x, sTop.y, sBot.x, sBot.y);
      }

      // Matching wooden side guide rails connecting cleanly to the arched bridge
      landingG.lineStyle(2.4, 0x8b5e3c, 0.85);
      landingG.lineBetween(pTL.x, pTL.y - 4, pTR.x, pTR.y - 4);
      landingG.lineBetween(pBL.x, pBL.y - 4, pBR.x, pBR.y - 4);
    }
    landingG.setDepth(-446);

    // Single unified arched wooden bridge spanning cleanly onto both riverbanks
    const bridgeCenter = gridToWorld(12, 9.5, this.originX, this.originY);
    const bridge = this.add.image(bridgeCenter.x, bridgeCenter.y, 'p0-bridge');
    bridge.setOrigin(0.5, 0.6);
    bridge.setScale(1.25, 1.18);
    bridge.setDepth(-440);
  }

  private renderPathStones(): void {
    if (!this.textures.exists('p0-stones-0')) {
      return;
    }

    const stoneClusters: Array<{
      col: number;
      row: number;
      variant: number;
      scale: number;
      flipX?: boolean;
    }> = [
        // South Gate -> Crossroads -> Birthday Castle (cols 9..10, rows 2.8..20.1)
        { col: 9.5, row: 20.1, variant: 1, scale: 1.0 },
        { col: 9.55, row: 19.3, variant: 0, scale: 1.02 },
        { col: 9.45, row: 18.2, variant: 1, scale: 0.96, flipX: true },
        { col: 9.6, row: 17.0, variant: 2, scale: 1.0 },
        { col: 9.4, row: 15.8, variant: 0, scale: 0.94, flipX: true },
        { col: 9.55, row: 14.6, variant: 1, scale: 1.02 },
        { col: 9.45, row: 13.4, variant: 2, scale: 0.96 },
        { col: 9.6, row: 12.2, variant: 0, scale: 1.0 },
        { col: 9.45, row: 11.0, variant: 1, scale: 0.95, flipX: true },
        { col: 9.5, row: 9.5, variant: 2, scale: 1.06 },
        { col: 9.45, row: 8.1, variant: 0, scale: 0.98 },
        { col: 9.6, row: 6.9, variant: 1, scale: 0.94, flipX: true },
        { col: 9.4, row: 5.7, variant: 2, scale: 1.02 },
        { col: 9.55, row: 4.5, variant: 0, scale: 0.96 },
        { col: 9.65, row: 3.3, variant: 1, scale: 1.0 },
        { col: 9.95, row: 2.75, variant: 2, scale: 0.95 },
        // West wing: Memory Gallery doorway -> Crossroads (rows 9..10, cols 3.1..9)
        { col: 3.2, row: 10.2, variant: 0, scale: 0.98 },
        { col: 4.3, row: 9.55, variant: 1, scale: 0.98 },
        { col: 5.5, row: 9.45, variant: 0, scale: 1.02, flipX: true },
        { col: 6.7, row: 9.6, variant: 2, scale: 0.96 },
        { col: 7.9, row: 9.45, variant: 1, scale: 1.0 },
        // Little Things House branch (cols 5..6, rows 5.1..8)
        { col: 5.5, row: 8.2, variant: 2, scale: 0.96, flipX: true },
        { col: 5.45, row: 7.0, variant: 0, scale: 1.0 },
        { col: 5.4, row: 5.8, variant: 1, scale: 0.98 },
        { col: 5.15, row: 5.1, variant: 0, scale: 0.94, flipX: true },
        // East wing past bridge: Bridge -> Memory Trail Archway (rows 9..10, cols 14..18)
        { col: 14.3, row: 9.5, variant: 0, scale: 1.0 },
        { col: 15.6, row: 9.55, variant: 2, scale: 0.96, flipX: true },
        { col: 16.9, row: 9.45, variant: 1, scale: 1.0 },
        { col: 17.85, row: 9.65, variant: 2, scale: 0.98 },
        // Gazebo branch (cols 14..15, rows 5.1..8)
        { col: 14.5, row: 8.1, variant: 1, scale: 0.95 },
        { col: 14.6, row: 6.9, variant: 0, scale: 0.98, flipX: true },
        { col: 14.8, row: 5.7, variant: 2, scale: 0.94 },
        { col: 15.0, row: 5.05, variant: 1, scale: 0.92 },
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

  private renderProps(): void {
    const useP0Cottage = this.textures.exists('p0-cottage-25d');
    const useP0Trees =
      this.textures.exists('p0-tree-pink-trunk') &&
      this.textures.exists('p0-tree-pink-round') &&
      this.textures.exists('p0-tree-green-trunk') &&
      this.textures.exists('p0-tree-green-round');
    const useP0Bushes = this.textures.exists('p0-bush-a') && this.textures.exists('p0-bush-b');

    WELCOME_GARDEN_MAP.props.forEach((prop, index) => {
      const renderCol =
        prop.kind === 'gate' || prop.kind === 'castle' ? prop.col + 0.5 : prop.col;
      const renderRow = prop.kind === 'trailArch' ? prop.row + 0.5 : prop.row;
      const world = gridToWorld(renderCol, renderRow, this.originX, this.originY);
      const origin = PROP_ORIGIN_MAP[prop.kind];

      // 1. Little Things House: 2.5D Isometric Cottage
      if (prop.kind === 'cottage' && useP0Cottage) {
        const cottage = this.add.image(world.x, world.y, 'p0-cottage-25d');
        cottage.setOrigin(0.5, 0.8);
        cottage.setScale(0.95);
        cottage.setDepth(computeDepth(world.y + (prop.depthOffsetY ?? 16)));
        this.propSprites.set(prop.id, cottage);
        this.startChimneySmoke(world.x - 23, world.y - 150);
        return;
      }

      // 2. Pink & Green Trees: P0 layered trunk (stationary) + swaying canopy (2 crown shapes)
      if ((prop.kind === 'pinkTree' || prop.kind === 'greenTree') && useP0Trees) {
        const color = prop.kind === 'pinkTree' ? 'pink' : 'green';
        const shape = index % 2 === 0 ? 'round' : 'twin';
        const scale = 0.92 + (index % 3) * 0.06;

        const trunk = this.add.image(world.x, world.y, `p0-tree-${color}-trunk`);
        trunk.setOrigin(0.5, 0.88);
        trunk.setScale(scale);
        trunk.setDepth(computeDepth(world.y));

        const canopyOffset = shape === 'twin' ? 50 : 54;
        const canopy = this.add.image(
          world.x,
          world.y - canopyOffset * scale,
          `p0-tree-${color}-${shape}`,
        );
        canopy.setOrigin(0.5, 0.85);
        canopy.setScale(scale);
        canopy.setDepth(computeDepth(world.y, 6));

        this.tweens.add({
          targets: canopy,
          angle: { from: -1.4, to: 1.4 },
          x: { from: world.x - 0.8, to: world.x + 1.2 },
          duration: 2800 + (index % 4) * 300,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
          delay: (index % 5) * 240,
        });
        return;
      }

      // 3. Flower beds -> storybook bushes + wildflower cluster
      if (prop.kind === 'flowerBed' && useP0Bushes) {
        const bushKey = index % 2 === 0 ? 'p0-bush-a' : 'p0-bush-b';
        const bush = this.add.image(world.x, world.y, bushKey);
        bush.setOrigin(0.5, 0.8);
        bush.setScale(0.92);
        bush.setDepth(computeDepth(world.y));
        this.propSprites.set(prop.id, bush);
        this.ambientController.registerSwayingFlora(bush, 0.92);
        return;
      }

      // 4. All other distinct landmarks & props keep their identities
      const sprite = this.add.image(world.x, world.y, `prop-${prop.kind}`);
      sprite.setOrigin(origin.originX, origin.originY);
      sprite.setDepth(computeDepth(world.y + (prop.depthOffsetY ?? 0), origin.depthBias ?? 0));
      this.propSprites.set(prop.id, sprite);

      if (prop.kind === 'pinkTree' || prop.kind === 'greenTree') {
        this.tweens.add({
          targets: sprite,
          angle: { from: -1.4, to: 1.4 },
          duration: 2400 + (index % 4) * 280,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
          delay: (index % 5) * 200,
        });
      } else if (prop.kind === 'flowerBed') {
        this.tweens.add({
          targets: sprite,
          scaleY: { from: 0.96, to: 1.04 },
          duration: 1800 + (index % 3) * 220,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      } else if (prop.kind === 'lamp') {
        this.ambientController.registerLamp(world.x, world.y, computeDepth(world.y, 10));
      } else if (prop.kind === 'cottage') {
        this.ambientController.registerChimney(world.x + 33, world.y - 124);
      }
    });

    // Selective non-blocking wildflower tufts & extra storybook bushes around the garden lawn
    this.renderGardenDetails();
  }

  private renderGardenDetails(): void {
    if (this.textures.exists('p0-bush-a') && this.textures.exists('p0-bush-b')) {
      const extraBushes: Array<{ col: number; row: number; kind: 'a' | 'b'; scale: number }> = [
        { col: 3.4, row: 4.5, kind: 'a', scale: 0.88 },
        { col: 10.6, row: 14.3, kind: 'b', scale: 0.86 },
        { col: 14.4, row: 13.8, kind: 'a', scale: 0.85 },
      ];
      for (const bp of extraBushes) {
        const w = gridToWorld(bp.col, bp.row, this.originX, this.originY);
        const bush = this.add.image(w.x, w.y, `p0-bush-${bp.kind}`);
        bush.setOrigin(0.5, 0.8);
        bush.setScale(bp.scale);
        bush.setDepth(computeDepth(w.y));
      }
    }

    if (this.textures.exists('p0-wildflower-0') && this.textures.exists('p0-wildflower-1')) {
      const wildflowers: Array<{ col: number; row: number; variant: number; scale: number }> = [
        { col: 3.2, row: 6.3, variant: 0, scale: 0.95 },
        { col: 6.4, row: 12.2, variant: 1, scale: 0.9 },
        { col: 5.2, row: 16.5, variant: 0, scale: 0.94 },
        { col: 13.2, row: 16.4, variant: 1, scale: 0.92 },
        { col: 16.3, row: 12.6, variant: 0, scale: 0.9 },
        { col: 16.5, row: 6.4, variant: 1, scale: 0.92 },
        { col: 7.4, row: 3.5, variant: 0, scale: 0.9 },
        { col: 12.8, row: 3.4, variant: 1, scale: 0.9 },
      ];
      for (const wf of wildflowers) {
        const w = gridToWorld(wf.col, wf.row, this.originX, this.originY);
        const tuft = this.add.image(w.x, w.y, `p0-wildflower-${wf.variant}`);
        tuft.setOrigin(0.5, 0.72);
        tuft.setScale(wf.scale);
        tuft.setDepth(-485);
        this.ambientController.registerSwayingFlora(tuft, wf.scale);
      }
    }
  }

  private startChimneySmoke(x: number, y: number): void {
    this.time.addEvent({
      delay: 1400,
      loop: true,
      callback: () => {
        if (!this.sys || !this.sys.isActive()) {
          return;
        }
        const puff = this.add.circle(x, y, 5, 0xffd6e7, 0.72);
        puff.setDepth(9100);
        this.tweens.add({
          targets: puff,
          x: x + Phaser.Math.Between(-6, 12),
          y: y - 34,
          scale: 2.1,
          alpha: 0,
          duration: 2100,
          ease: 'Sine.easeOut',
          onComplete: () => puff.destroy(),
        });
      },
    });
  }

  private spawnPetHearts(x: number, y: number): void {
    const colors = ['#F49AC1', '#FFD6E7', '#FFE8A3'];
    for (let i = 0; i < 4; i += 1) {
      const heart = this.add
        .text(x + Phaser.Math.Between(-12, 12), y - 24, '♥', {
          fontFamily: 'Nunito, sans-serif',
          fontSize: '14px',
          color: colors[i % colors.length],
        })
        .setOrigin(0.5)
        .setDepth(12000);

      this.tweens.add({
        targets: heart,
        y: heart.y - Phaser.Math.Between(24, 38),
        x: heart.x + Phaser.Math.Between(-10, 10),
        alpha: 0,
        duration: 950 + i * 110,
        ease: 'Cubic.easeOut',
        onComplete: () => heart.destroy(),
      });
    }
  }

  private createDoorMarkersAndBadges(): void {
    for (const door of WELCOME_GARDEN_MAP.doors) {
      const padPos = gridToWorld(door.doorCol, door.doorRow, this.originX, this.originY);
      const pad = this.add.ellipse(padPos.x, padPos.y, 44, 22, 0xffe8a3, 0.42);
      pad.setStrokeStyle(2, 0xf49ac1, 0.85);
      pad.setDepth(-430);
      this.doorPads.set(door.locationId, pad);

      const badgePos = gridToWorld(door.badgeCol, door.badgeRow, this.originX, this.originY);
      const badge = this.add
        .text(badgePos.x, badgePos.y - 42, door.name, {
          fontFamily: 'Fredoka, Nunito, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#493B59',
          backgroundColor: '#FFF8ED',
          padding: { x: 8, y: 4 },
        })
        .setOrigin(0.5)
        .setDepth(9200);

      this.doorBadges.set(door.locationId, badge);
    }

    // Floating world nameplates for Welcome Garden signpost & Gazebo
    const signpostPos = gridToWorld(8, 14, this.originX, this.originY);
    this.add
      .text(signpostPos.x, signpostPos.y - 54, '✿ Welcome Garden', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#493B59',
        backgroundColor: '#FFE8A3',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(9200);

    const gazeboPos = gridToWorld(15, 4, this.originX, this.originY);
    this.add
      .text(gazeboPos.x, gazeboPos.y - 118, '✿ Gazebo Taman', {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#493B59',
        backgroundColor: '#FFF8ED',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(9200);

    this.refreshDoorBadges();
  }

  private refreshDoorBadges(): void {
    if (!this.sys || !this.sys.isActive()) {
      return;
    }
    const state = progressManager.getState();

    for (const door of WELCOME_GARDEN_MAP.doors) {
      const badge = this.doorBadges.get(door.locationId);
      const pad = this.doorPads.get(door.locationId);
      const status = state.locations[door.locationId];
      const accessible = progressManager.isLocationAccessible(door.locationId);

      if (badge && badge.active && badge.scene) {
        let prefix = '🔒 ';
        let bg = '#DCD6FF';
        if (status === 'completed') {
          prefix = '★ ';
          bg = '#BFE8CF';
        } else if (status === 'visited') {
          prefix = '✨ ';
          bg = '#FFE8A3';
        } else if (accessible) {
          prefix = '🌿 ';
          bg = '#FFD6E7';
        }
        badge.setText(`${prefix}${door.name}`);
        badge.setBackgroundColor(bg);
      }

      if (pad && pad.active && pad.scene) {
        if (!accessible) {
          pad.setFillStyle(0xdcd6ff, 0.35);
          pad.setStrokeStyle(2, 0x706182, 0.55);
        } else if (status === 'completed') {
          pad.setFillStyle(0xbfe8cf, 0.5);
          pad.setStrokeStyle(2, 0x7cc9a1, 0.9);
        } else {
          pad.setFillStyle(0xffe8a3, 0.55);
          pad.setStrokeStyle(2, 0xf49ac1, 0.95);
        }
      }
    }
  }

  private createDestinationMarker(): void {
    const container = this.add.container(0, 0);
    const outer = this.add.graphics();
    outer.lineStyle(2.5, 0x493b59, 0.75);
    outer.fillStyle(0xffe8a3, 0.55);
    outer.fillEllipse(0, 0, 26, 13);
    outer.strokeEllipse(0, 0, 26, 13);

    const inner = this.add.circle(0, 0, 3.5, 0xf49ac1, 1);

    container.add([outer, inner]);
    container.setDepth(-400);
    container.setVisible(false);

    this.destinationMarker = container;
  }

  private showDestinationMarker(x: number, y: number): void {
    if (!this.destinationMarker) {
      return;
    }

    this.destinationMarker.setPosition(x, y);
    this.destinationMarker.setScale(1);
    this.destinationMarker.setAlpha(1);
    this.destinationMarker.setVisible(true);

    this.destinationTween?.stop();
    this.destinationTween = this.tweens.add({
      targets: this.destinationMarker,
      scaleX: 1.22,
      scaleY: 1.22,
      alpha: 0.72,
      duration: 550,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private hideDestinationMarker(): void {
    this.destinationTween?.stop();
    this.destinationMarker?.setVisible(false);
  }

  private showBlockedFeedback(x: number, y: number): void {
    const ring = this.add.graphics();
    ring.setPosition(x, y);
    ring.lineStyle(2.5, 0xf4608c, 0.9);
    ring.strokeEllipse(0, 0, 28, 14);
    ring.lineBetween(-6, -3, 6, 3);
    ring.lineBetween(-6, 3, 6, -3);
    ring.setDepth(-390);

    this.tweens.add({
      targets: ring,
      alpha: 0,
      scaleX: 1.25,
      scaleY: 1.25,
      duration: 380,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private setupCamera(): void {
    const worldLeft = 100;
    const worldTop = 80;
    const worldWidth = 1720;
    const worldHeight = 1080;

    const cam = this.cameras.main;
    cam.setBounds(worldLeft, worldTop, worldWidth, worldHeight);
    cam.startFollow(this.dirra.sprite, true, 0.12, 0.12);
    this.applyResponsiveZoom(this.scale.width, this.scale.height);

    this.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
      this.applyResponsiveZoom(gameSize.width, gameSize.height);
    });
  }

  private applyResponsiveZoom(viewportWidth: number, viewportHeight: number): void {
    if (this.cinematicActive) {
      return;
    }
    const minDim = Math.min(viewportWidth, viewportHeight);
    const zoom = minDim < 520 ? 0.88 : 1.05;
    this.cameras.main.setZoom(zoom);
  }

  private getGameplayZoom(): number {
    const minDim = Math.min(this.scale.width, this.scale.height);
    return minDim < 520 ? 0.88 : 1.05;
  }

  private setupControls(): void {
    if (!this.input.keyboard) {
      return;
    }

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = {
      W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    const toggleDebugKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
    toggleDebugKey.on('down', () => {
      if (gameInputBridge.isInputPaused()) {
        return;
      }
      this.showCollisionDebug = !this.showCollisionDebug;
      this.redrawCollisionDebug();
    });

    const interactE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    const interactEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    const interactF = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
    const cycleTab = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TAB);
    interactE.on('down', () => this.handleInteractAction());
    interactEnter.on('down', () => this.handleInteractAction());
    interactF.on('down', () => {
      if (!gameInputBridge.isInputPaused()) {
        gameInputBridge.triggerFarellInteract();
      }
    });
    cycleTab.on('down', () => {
      if (!gameInputBridge.isInputPaused()) {
        this.cyclePreferredInteractTarget();
      }
    });
  }

  private setupClickToMove(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (gameInputBridge.isInputPaused()) {
        return;
      }

      if (!pointer.wasTouch && pointer.button !== 0) {
        return;
      }

      const domEventTarget = pointer.event?.target as HTMLElement | undefined;
      if (domEventTarget && domEventTarget !== this.game.canvas) {
        return;
      }

      const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.requestMoveToWorld(worldPoint.x, worldPoint.y);
    });
  }

  private requestMoveToWorld(targetX: number, targetY: number): void {
    if (this.enteringDoorLock) {
      return;
    }

    if (this.pairedCoordinator.isRunning()) {
      this.pairedCoordinator.cancel();
    }

    if (this.dirra.isSitting()) {
      this.standUpFromSeat();
    }
    if (this.dirra.isReading()) {
      this.dirra.exitReading();
    }

    const targetGrid = worldToGrid(targetX, targetY, this.originX, this.originY);
    const goalCol = Math.round(targetGrid.col);
    const goalRow = Math.round(targetGrid.row);

    // Reject direct clicks inside pond water outside the bridge planks
    if (this.collisionGrid.isInPondWater(targetX, targetY, this.originX, this.originY)) {
      this.showBlockedFeedback(targetX, targetY);
      return;
    }

    const resolvedGoalTile = this.collisionGrid.isTileWalkable(goalCol, goalRow)
      ? { col: goalCol, row: goalRow }
      : null;

    if (!resolvedGoalTile) {
      this.showBlockedFeedback(targetX, targetY);
      return;
    }

    const startGrid = worldToGrid(this.dirra.x, this.dirra.y, this.originX, this.originY);
    const startTile = this.pathfinder.findNearestWalkableTile(startGrid, 2) ?? {
      col: Math.round(startGrid.col),
      row: Math.round(startGrid.row),
    };

    const tileCenterGoal = gridToWorld(
      resolvedGoalTile.col,
      resolvedGoalTile.row,
      this.originX,
      this.originY,
    );
    const safeFinalTarget = this.collisionGrid.canStandAtWorld(
      targetX,
      targetY,
      this.originX,
      this.originY,
    )
      ? { x: targetX, y: targetY }
      : this.collisionGrid.findNearestWalkableWorld(
        tileCenterGoal.x,
        tileCenterGoal.y,
        this.originX,
        this.originY,
      ) ?? tileCenterGoal;

    if (!this.collisionGrid.canStandAtWorld(safeFinalTarget.x, safeFinalTarget.y, this.originX, this.originY)) {
      this.showBlockedFeedback(targetX, targetY);
      return;
    }

    if (startTile.col === resolvedGoalTile.col && startTile.row === resolvedGoalTile.row) {
      this.dirraStallTime = 0;
      this.activePath = [safeFinalTarget];
      this.showDestinationMarker(safeFinalTarget.x, safeFinalTarget.y);
      return;
    }

    const tilePath = this.pathfinder.findPath(startTile, resolvedGoalTile);

    if (tilePath.length === 0) {
      this.showBlockedFeedback(targetX, targetY);
      return;
    }

    const worldWaypoints = tilePath.map((tile) => {
      // Keep bridge & abutment waypoints aligned down the wooden plank centerline
      const row =
        tile.col >= 10 && tile.col <= 14 && (tile.row === 9 || tile.row === 10) ? 9.5 : tile.row;
      return gridToWorld(tile.col, row, this.originX, this.originY);
    });
    worldWaypoints[worldWaypoints.length - 1] = safeFinalTarget;

    this.dirraStallTime = 0;
    this.activePath = worldWaypoints;
    this.showDestinationMarker(safeFinalTarget.x, safeFinalTarget.y);
  }

  private updateNearestInteraction(time: number): void {
    if (gameInputBridge.isInputPaused() || this.enteringDoorLock || this.pairedCoordinator.isRunning()) {
      this.currentTarget = null;
      gameInputBridge.setInteractPrompt(null);
      this.interactHalo?.setVisible(false);
      return;
    }

    if (this.dirra.isSitting()) {
      if (this.companionSittingTogether) {
        this.currentTarget = null;
        gameInputBridge.setInteractPrompt({
          id: 'companion-sit-stand',
          label: 'Berdiri',
          actionText: 'E',
          kind: 'object',
        });
        this.interactHalo?.setVisible(false);
        return;
      }

      if (this.activeSeatObjId) {
        const seatObj = WELCOME_GARDEN_MAP.interactiveObjects.find(
          (o) => o.id === this.activeSeatObjId,
        );
        if (seatObj) {
          const seatWorld = gridToWorld(seatObj.col, seatObj.row, this.originX, this.originY);
          this.currentTarget = {
            kind: 'object',
            obj: seatObj,
            world: seatWorld,
          };
          gameInputBridge.setInteractPrompt({
            id: `${seatObj.id}-stand`,
            label: 'Berdiri',
            actionText: 'E',
            kind: 'object',
          });
          this.interactHalo?.setVisible(false);
          return;
        }
      }
    }

    // Smart interaction targeting combining proximity, player facing alignment, and target hysteresis
    interface CandidateTarget {
      id: string;
      score: number;
      target: NearbyTarget;
      prompt: {
        id: string;
        label: string;
        actionText: string;
        kind: 'door' | 'object' | 'animal';
        locked?: boolean;
        locationId?: LocationId;
      };
      haloPos: WorldPoint;
    }

    const facing = this.dirra.getFacing();
    const faceVec =
      facing === 'left'
        ? { x: -1, y: 0 }
        : facing === 'right'
          ? { x: 1, y: 0 }
          : facing === 'up'
            ? { x: 0, y: -1 }
            : { x: 0, y: 1 };

    const scoreCandidate = (tx: number, ty: number, dist: number, radius: number, id: string, baseBias: number) => {
      const len = Math.max(1, dist);
      const dot = ((tx - this.dirra.x) / len) * faceVec.x + ((ty - this.dirra.y) / len) * faceVec.y;
      const normalizedDist = dist / Math.max(1, radius);
      const hysteresis = id === this.preferredTargetId ? -0.32 : 0;
      return normalizedDist - dot * 0.34 + baseBias + hysteresis;
    };

    const candidates: CandidateTarget[] = [];

    for (const door of WELCOME_GARDEN_MAP.doors) {
      const world = gridToWorld(door.doorCol, door.doorRow, this.originX, this.originY);
      const dist = Math.hypot(world.x - this.dirra.x, world.y - this.dirra.y);
      if (dist <= door.radius) {
        const accessible = progressManager.isLocationAccessible(door.locationId);
        candidates.push({
          id: door.id,
          score: scoreCandidate(world.x, world.y, dist, door.radius, door.id, -0.08),
          target: { kind: 'door', door, world },
          prompt: {
            id: door.id,
            label: door.name,
            actionText: accessible ? 'ENTER' : 'LOCKED',
            kind: 'door',
            locked: !accessible,
            locationId: door.locationId,
          },
          haloPos: world,
        });
      }
    }

    for (const obj of WELCOME_GARDEN_MAP.interactiveObjects) {
      const world = gridToWorld(obj.col, obj.row, this.originX, this.originY);
      const dist = Math.hypot(world.x - this.dirra.x, world.y - this.dirra.y);
      if (dist <= obj.radius) {
        candidates.push({
          id: obj.id,
          score: scoreCandidate(world.x, world.y, dist, obj.radius, obj.id, 0),
          target: { kind: 'object', obj, world },
          prompt: {
            id: obj.id,
            label: obj.label,
            actionText: 'E',
            kind: 'object',
          },
          haloPos: world,
        });
      }
    }

    const nearestAnimal = this.animalManager.findNearestInteractable(this.dirra.x, this.dirra.y, 76);
    if (nearestAnimal) {
      const dist = Math.hypot(nearestAnimal.x - this.dirra.x, nearestAnimal.y - this.dirra.y);
      candidates.push({
        id: nearestAnimal.id,
        score: scoreCandidate(nearestAnimal.x, nearestAnimal.y, dist, 76, nearestAnimal.id, 0.02),
        target: { kind: 'animal', animal: nearestAnimal },
        prompt: {
          id: nearestAnimal.id,
          label: `Elus ${nearestAnimal.name}`,
          actionText: 'E',
          kind: 'animal',
        },
        haloPos: { x: nearestAnimal.x, y: nearestAnimal.y },
      });
    }

    if (candidates.length === 0) {
      this.currentTarget = null;
      this.preferredTargetId = null;
      this.lastInteractCandidateIds = [];
      gameInputBridge.setInteractPrompt(null);
      this.interactHalo?.setVisible(false);
      return;
    }

    candidates.sort((a, b) => a.score - b.score);
    this.lastInteractCandidateIds = candidates.map((c) => c.id);

    const chosen =
      (this.preferredTargetId && candidates.find((c) => c.id === this.preferredTargetId)) ||
      candidates[0];
    this.preferredTargetId = chosen.id;
    this.currentTarget = chosen.target;

    gameInputBridge.setInteractPrompt({
      ...chosen.prompt,
      candidateCount: candidates.length,
    });
    this.showHaloAt(chosen.haloPos.x, chosen.haloPos.y, time);
  }

  private cyclePreferredInteractTarget(): void {
    if (this.lastInteractCandidateIds.length <= 1) {
      return;
    }
    const idx = this.preferredTargetId ? this.lastInteractCandidateIds.indexOf(this.preferredTargetId) : 0;
    const nextIdx = (idx + 1) % this.lastInteractCandidateIds.length;
    this.preferredTargetId = this.lastInteractCandidateIds[nextIdx];
    audioManager.playClick();
  }

  private showHaloAt(x: number, y: number, time: number): void {
    if (!this.interactHalo) {
      return;
    }
    this.interactHalo.setVisible(true);
    this.interactHalo.setPosition(x, y);
    const pulse = 1 + 0.1 * Math.sin(time * 0.008);
    this.interactHalo.setScale(pulse);
  }

  private handleInteractAction(): void {
    if (
      !this.sys ||
      !this.sys.isActive() ||
      gameInputBridge.isInputPaused() ||
      this.enteringDoorLock
    ) {
      return;
    }

    if (this.dirra.isSitting()) {
      this.standUpFromSeat();
      audioManager.playInteract();
      return;
    }

    if (!this.currentTarget) {
      return;
    }

    this.activePath = [];
    this.hideDestinationMarker();

    if (this.currentTarget.kind === 'door') {
      this.handleDoorInteraction(this.currentTarget.door);
      return;
    }

    if (this.currentTarget.kind === 'object') {
      this.handleObjectInteraction(this.currentTarget.obj, this.currentTarget.world);
      return;
    }

    const animal = this.currentTarget.animal;
    // Keep petting clearly visible: avoid standing directly below/over the animal
    if (this.dirra.y >= animal.y - 4 && Math.abs(this.dirra.x - animal.x) < 24) {
      const sideOffset = this.dirra.x <= animal.x ? -26 : 26;
      const sideSpot = this.collisionGrid.findNearestWalkableWorld(
        animal.x + sideOffset,
        animal.y + 2,
        this.originX,
        this.originY,
        40,
      );
      if (sideSpot) {
        this.dirra.setPosition(sideSpot.x, sideSpot.y);
      }
    }
    this.farell.stepAsideFrom(animal.x, animal.y);
    animal.prepareForPet(this.dirra.x);
    const face = this.dirra.faceTarget(animal.x, animal.y);
    this.dirra.playContextualAction('petting', face, 700);
    audioManager.playAnimalChirp();
    this.spawnPetHearts(animal.x, animal.y);
    const message = animal.reactToPet(this.dirra.x);
    this.showToast(message, 'warm');
  }

  private handleDoorInteraction(door: LocationDoorPlacement): void {
    const accessible = progressManager.isLocationAccessible(door.locationId);
    const doorWorld = gridToWorld(door.doorCol, door.doorRow, this.originX, this.originY);
    const face = this.dirra.faceTarget(doorWorld.x, doorWorld.y - 24);

    if (!accessible) {
      this.dirra.setFacing('down');
      this.dirra.playAction('thinking', 620);
      audioManager.playLocked();
      gameInputBridge.openDialog({
        id: `locked-${door.locationId}`,
        title: door.name,
        speaker: 'Belum Bisa Masuk',
        body: 'Eits, yang ini belum kebuka, Sayang! Selesain dulu tempat sebelumnya ya, baru nanti pintunya kebuka.',
        tone: 'locked',
        confirmLabel: 'Oke siap',
      });
      return;
    }

    this.enteringDoorLock = true;
    const pad = this.doorPads.get(door.locationId);
    if (pad) {
      this.tweens.add({
        targets: pad,
        scaleX: 1.24,
        scaleY: 1.24,
        alpha: 0.9,
        duration: 280,
        yoyo: true,
      });
    }

    audioManager.playInteract();
    this.vfx.playEffect('door', this.dirra.x, this.dirra.y - 12);
    this.dirra.playContextualAction('opening_door', face === 'down' ? 'up' : face, 360, () => {
      this.enteringDoorLock = false;
      progressManager.visitLocation(door.locationId);
      gameInputBridge.enterLocation(door.locationId);
    });
  }

  private handleObjectInteraction(obj: InteractiveObjectPlacement, targetWorld: WorldPoint): void {
    const faceDir = obj.faceDir ?? this.dirra.faceTarget(targetWorld.x, targetWorld.y);
    this.dirra.setFacing(faceDir);
    audioManager.playInteract();

    if (obj.propId) {
      this.bounceProp(obj.propId);
    }

    if (obj.kind === 'welcome_sign') {
      const wasDone = progressManager.getLocationStatus('welcome_garden') === 'completed';
      this.dirra.enterReading(faceDir);
      this.vfx.playEffect('read', targetWorld.x, targetWorld.y);
      gameInputBridge.openDialog({
        id: 'welcome-sign-dialog',
        title: 'Welcome, Sayang!',
        speaker: 'Papan Sambutan',
        body: wasDone
          ? 'Welcome, Sayang! Makasih udah mampir lagi. Keliling aja sepuasnya, semua sudut taman ini tetap nungguin kamu kok. ♡'
          : 'Welcome, Sayang! Hehe, akhirnya kamu sampai juga di sini.\n\nAku bikin tempat ini khusus buat kamu, jadi coba nikmatin setiap sudutnya, ya. Oh iya, karena kamu udah baca pesan ini, sekarang kita bisa lanjut ke Memory Gallery. Pintu masuknya udah kebuka tuh. Selamat jalan-jalan! ♡',
        tone: 'celebrate',
        confirmLabel: wasDone ? 'Oke, tutup' : 'Lanjut ke Memory Gallery ✨',
        onConfirm: () => {
          this.dirra.exitReading();
          const result = progressManager.completeLocation('welcome_garden');
          if (result.newlyCompleted) {
            this.dirra.playContextualAction('celebrating', 'down', 1100);
            this.spawnPetHearts(this.dirra.x, this.dirra.y - 10);
            this.showToast('Yeay, Welcome Garden beres! Pintu Memory Gallery udah kebuka tuh.', 'celebrate');
          }
        },
      });
      return;
    }

    if (obj.kind === 'gazebo_spot') {
      if (!progressManager.hasMetFarell()) {
        this.beginGazeboCinematic(obj);
        return;
      }

      this.sitAtObject(obj);
      gameInputBridge.openDialog({
        id: 'gazebo-dialog',
        title: 'Gazebo Taman',
        speaker: 'Gazebo Taman',
        body: 'Enak ya duduk di sini, anginnya adem. Lumayan buat istirahat sebentar bareng aku sebelum lanjut muter-muter lagi.',
        tone: 'info',
        confirmLabel: 'Bangun yuk',
        onConfirm: () => {
          this.standUpFromSeat();
        },
      });
      return;
    }

    if (obj.kind === 'bench_spot') {
      this.sitAtObject(obj);
      this.showToast('Duduk bentar di bangku taman biar nggak capek~ (Gerak atau tekan E buat berdiri)', 'warm');
      return;
    }

    if (obj.kind === 'pond_spot') {
      this.dirra.playContextualAction('surprised', faceDir, 700);
      audioManager.playWaterSplash();
      const pondRipple = this.add.ellipse(targetWorld.x + 28, targetWorld.y + 8, 18, 8);
      pondRipple.setStrokeStyle(2, 0xffffff, 0.85);
      pondRipple.setDepth(-455);
      this.tweens.add({
        targets: pondRipple,
        scaleX: 2.6,
        scaleY: 2.4,
        alpha: 0,
        duration: 850,
        ease: 'Quad.easeOut',
        onComplete: () => pondRipple.destroy(),
      });
      this.showToast('Ikannya pada santai banget berenang di kolam, bebeknya juga ikutan nimbrung. 🐟🦆', 'info');
      return;
    }

    if (obj.kind === 'flower_pick') {
      this.dirra.playContextualAction('picking_up', faceDir === 'up' ? 'down' : faceDir, 760);
      this.vfx.playEffect('pickup', targetWorld.x, targetWorld.y);
      this.spawnPetHearts(targetWorld.x, targetWorld.y);
      const picked = this.add.image(targetWorld.x, targetWorld.y - 10, 'item-pastel-flower');
      picked.setScale(0.75);
      picked.setDepth(computeDepth(this.dirra.y, 20));
      this.tweens.add({
        targets: picked,
        y: this.dirra.y - 44,
        x: this.dirra.x,
        scale: 0.95,
        alpha: 0,
        duration: 740,
        ease: 'Cubic.easeOut',
        onComplete: () => picked.destroy(),
      });
      this.showToast('Wah bunganya wangi! Aku selipin dulu ke halaman buku ya. 🌸', 'warm');
      return;
    }

    this.dirra.playContextualAction('interacting', faceDir, 520);
    gameInputBridge.openDialog({
      id: 'gate-dialog',
      title: 'Gerbang Masuk',
      speaker: 'Gerbang Taman',
      body: 'Dari sini nih awal jalan masuk ke Dirra\'s Little World. Ikutin aja jalan batunya ke mana-mana, nggak bakal nyasar kok.',
      tone: 'info',
      confirmLabel: 'Sip!',
    });
  }

  private sitAtObject(obj: InteractiveObjectPlacement): void {
    const seatWorld =
      obj.seatCol !== undefined && obj.seatRow !== undefined
        ? gridToWorld(obj.seatCol, obj.seatRow, this.originX, this.originY)
        : gridToWorld(obj.col, obj.row, this.originX, this.originY);
    const exitWorld =
      obj.exitCol !== undefined && obj.exitRow !== undefined
        ? gridToWorld(obj.exitCol, obj.exitRow, this.originX, this.originY)
        : { x: this.dirra.x, y: this.dirra.y };
    const propSprite = obj.propId ? this.propSprites.get(obj.propId) : undefined;
    const seatDepth = propSprite
      ? propSprite.depth + (obj.seatDepthOffset ?? 12)
      : computeDepth(seatWorld.y, obj.seatDepthOffset ?? 12);

    this.activeSeatObjId = obj.id;
    this.dirra.enterSitting(
      seatWorld.x,
      seatWorld.y,
      obj.seatFace ?? 'down',
      exitWorld.x,
      exitWorld.y,
      seatDepth,
    );
  }

  private standUpFromSeat(): void {
    this.activeSeatObjId = null;
    this.dirra.exitSitting();
    if (this.companionSittingTogether) {
      const seat = this.activeSeatedTogetherPlace;
      this.companionSittingTogether = false;
      this.activeSeatedTogetherPlace = null;

      if (seat) {
        const farellExit = gridToWorld(
          seat.farellExit.col,
          seat.farellExit.row,
          this.originX,
          this.originY,
        );
        this.farell.exitSittingTo(farellExit.x, farellExit.y);
      } else {
        const exitWorld = gridToWorld(
          Math.round(worldToGrid(this.dirra.x, this.dirra.y, this.originX, this.originY).col),
          Math.round(worldToGrid(this.dirra.x, this.dirra.y, this.originX, this.originY).row),
          this.originX,
          this.originY,
        );
        this.farell.exitSittingTo(exitWorld.x + 28, exitWorld.y + 4);
      }
    }
  }

  private updateFarellProximity(): void {
    if (
      !this.farell ||
      !this.farell.isVisible() ||
      this.farell.getMode() !== 'companion' ||
      this.pairedCoordinator.isRunning() ||
      gameInputBridge.isInputPaused() ||
      this.enteringDoorLock
    ) {
      gameInputBridge.setFarellPrompt(null);
      return;
    }

    const dist = Math.hypot(this.farell.x - this.dirra.x, this.farell.y - this.dirra.y);
    if (dist <= 98) {
      gameInputBridge.setFarellPrompt({
        visible: true,
        label: 'Ajak Farell',
      });
    } else {
      gameInputBridge.setFarellPrompt(null);
    }
  }

  private beginGazeboCinematic(obj: InteractiveObjectPlacement): void {
    this.cinematicActive = true;
    this.cinematicGazeboObj = obj;
    this.cinematicStepIndex = 0;
    this.activePath = [];
    this.hideDestinationMarker();
    gameInputBridge.setInteractPrompt(null);
    gameInputBridge.setFarellPrompt(null);
    audioManager.setCinematicMode(true);

    // Lock player controls immediately during step 1-2 (walk into gazebo seat)
    gameInputBridge.setCinematicState({
      active: true,
      line: null,
      stepIndex: 0,
      totalSteps: GAZEBO_CINEMATIC_LINES.length,
      canAdvance: false,
    });

    const entryWorld = gridToWorld(obj.col, obj.row, this.originX, this.originY);
    const dist = Math.hypot(entryWorld.x - this.dirra.x, entryWorld.y - this.dirra.y);
    if (dist > 14) {
      this.cinematicWalkingToSeat = true;
      this.activePath = [entryWorld];
    } else {
      this.onArrivedAtGazeboForCinematic();
    }
  }

  private onArrivedAtGazeboForCinematic(): void {
    this.cinematicWalkingToSeat = false;
    const obj = this.cinematicGazeboObj;
    if (!obj) {
      this.finishGazeboCinematic();
      return;
    }

    this.sitAtObject(obj);
    this.vfx.playEffect('sit', this.dirra.x, this.dirra.y);
    this.cinematicFx.enter(
      this.dirra.x,
      this.dirra.y - 16,
      this.scale.width < 520 ? 1.18 : 1.34,
      650,
    );

    this.time.delayedCall(450, () => {
      if (this.cinematicActive) {
        this.presentCinematicLine(0);
      }
    });
  }

  private presentCinematicLine(index: number): void {
    const line = GAZEBO_CINEMATIC_LINES[index];
    if (!line) {
      this.finishGazeboCinematic();
      return;
    }

    this.cinematicStepIndex = index;

    if (line.sfx === 'footsteps') {
      audioManager.playFootstepSeries(5, 240);
    } else if (line.sfx === 'chime') {
      audioManager.playCelebration();
    }

    // Spawn and walk Farell into frame when footsteps begin
    if (line.cameraFocus === 'farell_approach') {
      const startPos = gridToWorld(14.5, 9.2, this.originX, this.originY);
      this.farell.spawnAndShow(startPos.x, startPos.y, 'scripted');

      const approachFocus = gridToWorld(14.5, 7.2, this.originX, this.originY);
      this.cinematicFx.panTo(approachFocus.x, approachFocus.y, 900);
      this.cameras.main.zoomTo(this.scale.width < 520 ? 1.06 : 1.2, 700, 'Sine.easeInOut');

      gameInputBridge.setCinematicState({
        active: true,
        line,
        stepIndex: index,
        totalSteps: GAZEBO_CINEMATIC_LINES.length,
        canAdvance: false,
      });

      this.farell.walkToGrid(14.2, 5.5, 134, () => {
        if (!this.cinematicActive) {
          return;
        }
        this.farell.faceTarget(this.dirra.x, this.dirra.y);
        this.farell.playPose('idle', 'up');
        gameInputBridge.setCinematicState({
          active: true,
          line,
          stepIndex: index,
          totalSteps: GAZEBO_CINEMATIC_LINES.length,
          canAdvance: true,
        });
      });

      // Fallback safeguard in case path finishes/times out
      this.time.delayedCall(2600, () => {
        if (this.cinematicActive && this.cinematicStepIndex === index) {
          gameInputBridge.setCinematicState({
            active: true,
            line,
            stepIndex: index,
            totalSteps: GAZEBO_CINEMATIC_LINES.length,
            canAdvance: true,
          });
        }
      });
      return;
    }

    // Frame camera according to line focus
    if (line.cameraFocus === 'both' && this.farell.isVisible()) {
      const midX = (this.dirra.x + this.farell.x) / 2;
      const midY = (this.dirra.y + this.farell.y) / 2 - 12;
      this.cinematicFx.panTo(midX, midY, 500);
      this.cameras.main.zoomTo(this.scale.width < 520 ? 1.1 : 1.25, 550, 'Sine.easeInOut');
    } else {
      this.cinematicFx.panTo(this.dirra.x, this.dirra.y - 16, 450);
    }

    // Character animations & expressions per speaker/emotion
    if (line.speaker === 'Farell') {
      this.farell.faceTarget(this.dirra.x, this.dirra.y);
      this.farell.playPose(line.emotion === 'happy' ? 'happy' : 'talk', 'up');
      this.dirra.playContextualAction('surprised', 'down', 420);
    } else if (line.speaker === 'Dirra') {
      if (this.farell.isVisible()) {
        this.farell.playPose('idle', 'up');
      }
      if (line.emotion === 'surprised') {
        this.dirra.playAction('surprised', 550);
      } else if (line.emotion === 'happy') {
        this.dirra.playAction('happy', 550);
      } else if (line.emotion === 'thinking') {
        this.dirra.playAction('thinking', 550);
      }
    }

    gameInputBridge.setCinematicState({
      active: true,
      line,
      stepIndex: index,
      totalSteps: GAZEBO_CINEMATIC_LINES.length,
      canAdvance: true,
    });
  }

  private advanceGazeboCinematic(): void {
    if (!this.cinematicActive) {
      return;
    }
    audioManager.playClick();
    const nextIdx = this.cinematicStepIndex + 1;
    if (nextIdx >= GAZEBO_CINEMATIC_LINES.length) {
      this.finishGazeboCinematic();
    } else {
      this.presentCinematicLine(nextIdx);
    }
  }

  private finishGazeboCinematic(): void {
    this.cinematicActive = false;
    this.cinematicWalkingToSeat = false;
    this.cinematicGazeboObj = null;

    progressManager.markFarellMet();
    audioManager.setCinematicMode(false);

    gameInputBridge.setCinematicState({
      active: false,
      line: null,
      stepIndex: 0,
      totalSteps: 0,
      canAdvance: true,
    });

    this.standUpFromSeat();
    if (!this.farell.isVisible()) {
      const fallbackSpot = gridToWorld(14.2, 5.5, this.originX, this.originY);
      this.farell.spawnAndShow(fallbackSpot.x, fallbackSpot.y, 'companion');
    } else {
      this.farell.setMode('companion');
      this.farell.playPose('happy', 'down', 900);
    }

    this.cinematicFx.exit(this.dirra.sprite, this.getGameplayZoom(), 620);

    this.spawnPetHearts(this.farell.x, this.farell.y - 16);
    this.showToast('Farell sekarang ikut nemenin kamu jalan! Tekan F kalau deket Farell buat ngobrol atau foto bareng ✨', 'celebrate');
  }

  private handleFarellAction(action: FarellInteractionId): void {
    if (!this.farell.isVisible() || this.cinematicActive || this.enteringDoorLock) {
      return;
    }
    this.pairedCoordinator.start(action);
  }

  private bounceProp(propId: string): void {
    const sprite = this.propSprites.get(propId);
    if (!sprite || !sprite.active) {
      return;
    }
    const baseScaleX = sprite.scaleX;
    const baseScaleY = sprite.scaleY;
    this.tweens.add({
      targets: sprite,
      scaleX: baseScaleX * 1.06,
      scaleY: baseScaleY * 0.94,
      duration: 140,
      yoyo: true,
      ease: 'Sine.easeInOut',
    });
  }

  private showToast(message: string, tone: 'info' | 'warm' | 'celebrate' = 'info'): void {
    gameInputBridge.showToast(message, tone);
  }

  private setupDebugOverlay(): void {
    this.debugGraphics = this.add.graphics();
    this.debugGraphics.setDepth(9500);
  }

  private redrawCollisionDebug(): void {
    if (!this.debugGraphics) {
      return;
    }

    this.debugGraphics.clear();
    if (!this.showCollisionDebug) {
      return;
    }

    const matrix = this.collisionGrid.getWalkableMatrix();
    for (let r = 0; r < matrix.length; r += 1) {
      for (let c = 0; c < matrix[r].length; c += 1) {
        if (!matrix[r][c]) {
          const p = gridToWorld(c, r, this.originX, this.originY);
          this.debugGraphics.fillStyle(0xf4608c, 0.28);
          this.debugGraphics.lineStyle(1, 0xf4608c, 0.7);
          this.debugGraphics.beginPath();
          this.debugGraphics.moveTo(p.x, p.y - ISO_TILE_HEIGHT / 2);
          this.debugGraphics.lineTo(p.x + ISO_TILE_WIDTH / 2, p.y);
          this.debugGraphics.lineTo(p.x, p.y + ISO_TILE_HEIGHT / 2);
          this.debugGraphics.lineTo(p.x - ISO_TILE_WIDTH / 2, p.y);
          this.debugGraphics.closePath();
          this.debugGraphics.fillPath();
          this.debugGraphics.strokePath();
        }
      }
    }

    if (this.activePath.length > 0) {
      this.debugGraphics.lineStyle(2, 0x493b59, 0.75);
      this.debugGraphics.beginPath();
      this.debugGraphics.moveTo(this.dirra.x, this.dirra.y);
      for (const wp of this.activePath) {
        this.debugGraphics.lineTo(wp.x, wp.y);
      }
      this.debugGraphics.strokePath();
    }

    this.debugGraphics.lineStyle(2, 0x493b59, 0.9);
    this.debugGraphics.strokeEllipse(this.dirra.x, this.dirra.y, 20, 10);
  }

  private handlePlayerMovement(dt: number): void {
    if (this.enteringDoorLock) {
      return;
    }

    // Continuous safety recovery if Dirra ever overlaps an invalid zone
    if (
      !this.dirra.isSitting() &&
      !this.collisionGrid.canStandAtWorld(this.dirra.x, this.dirra.y, this.originX, this.originY)
    ) {
      const recovered = this.collisionGrid.findNearestWalkableWorld(
        this.dirra.x,
        this.dirra.y,
        this.originX,
        this.originY,
      );
      if (recovered) {
        this.dirra.setPosition(recovered.x, recovered.y);
      }
    }

    const manual = this.readManualInputVector();
    const blend = Math.min(1, dt * 16);

    if (manual.active) {
      if (this.pairedCoordinator.isRunning()) {
        this.pairedCoordinator.cancel();
      }
      if (this.dirra.isSitting()) {
        this.standUpFromSeat();
      }
      if (this.activePath.length > 0) {
        this.activePath = [];
        this.hideDestinationMarker();
      }

      this.smoothInputX += (manual.x - this.smoothInputX) * blend;
      this.smoothInputY += (manual.y - this.smoothInputY) * blend;

      const nextX = this.dirra.x + this.smoothInputX * this.moveSpeed * dt;
      const nextY = this.dirra.y + this.smoothInputY * (this.moveSpeed * 0.78) * dt;

      const resolved = this.collisionGrid.resolveMovement(
        this.dirra.x,
        this.dirra.y,
        nextX,
        nextY,
        this.originX,
        this.originY,
      );

      this.dirra.setPosition(resolved.x, resolved.y);
      this.dirra.setMotionState(this.resolveDirection(manual.x, manual.y), true);
      this.emitFootstepIfDue(resolved.x, resolved.y);

      if (this.showCollisionDebug) {
        this.redrawCollisionDebug();
      }
      return;
    }

    this.smoothInputX = 0;
    this.smoothInputY = 0;

    if (this.activePath.length > 0) {
      this.stepAlongPath(dt);
      if (this.showCollisionDebug) {
        this.redrawCollisionDebug();
      }
      return;
    }

    this.dirraStallTime = 0;
    this.dirra.setMotionState(this.dirra.getFacing(), false);
  }

  private readManualInputVector(): { x: number; y: number; active: boolean } {
    let dx = 0;
    let dy = 0;

    if (this.cursors?.left.isDown || this.wasd?.A.isDown) dx -= 1;
    if (this.cursors?.right.isDown || this.wasd?.D.isDown) dx += 1;
    if (this.cursors?.up.isDown || this.wasd?.W.isDown) dy -= 1;
    if (this.cursors?.down.isDown || this.wasd?.S.isDown) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      return { x: dx / len, y: dy / len, active: true };
    }

    const joy = gameInputBridge.getJoystickVector();
    if (joy.active && (Math.abs(joy.x) > 0.05 || Math.abs(joy.y) > 0.05)) {
      return { x: joy.x, y: joy.y, active: true };
    }

    return { x: 0, y: 0, active: false };
  }

  private stepAlongPath(dt: number): void {
    const target = this.activePath[0];
    const dx = target.x - this.dirra.x;
    const dy = target.y - this.dirra.y;
    const dist = Math.hypot(dx, dy);

    const stepDist = this.moveSpeed * dt;
    if (dist <= Math.max(4, stepDist)) {
      this.dirra.setPosition(target.x, target.y);
      this.activePath.shift();
      if (this.activePath.length === 0) {
        this.hideDestinationMarker();
        this.dirra.setMotionState(this.dirra.getFacing(), false);
      }
      return;
    }

    const nx = dx / dist;
    const ny = dy / dist;
    const nextX = this.dirra.x + nx * stepDist;
    const nextY = this.dirra.y + ny * stepDist;

    const resolved = this.collisionGrid.resolveMovement(
      this.dirra.x,
      this.dirra.y,
      nextX,
      nextY,
      this.originX,
      this.originY,
    );

    const moved = Math.hypot(resolved.x - this.dirra.x, resolved.y - this.dirra.y);
    if (moved < 0.25) {
      this.dirraStallTime += dt;
      if (this.dirraStallTime < 0.22 && this.activePath.length > 1) {
        return;
      }

      const finalGoal = this.activePath[this.activePath.length - 1];
      const recovered = this.collisionGrid.findNearestWalkableWorld(
        this.dirra.x,
        this.dirra.y,
        this.originX,
        this.originY,
      );
      if (recovered) {
        this.dirra.setPosition(recovered.x, recovered.y);
      }

      const startTile = this.pathfinder.findNearestWalkableTile(
        worldToGrid(this.dirra.x, this.dirra.y, this.originX, this.originY),
        2,
      );
      const goalTile = finalGoal
        ? this.pathfinder.findNearestWalkableTile(
          worldToGrid(finalGoal.x, finalGoal.y, this.originX, this.originY),
          1,
        )
        : null;

      if (startTile && goalTile && (startTile.col !== goalTile.col || startTile.row !== goalTile.row)) {
        const replanned = this.pathfinder.findPath(startTile, goalTile);
        if (replanned.length > 0) {
          this.dirraStallTime = 0;
          this.activePath = replanned.map((t) => {
            const r = t.col >= 10 && t.col <= 14 && (t.row === 9 || t.row === 10) ? 9.5 : t.row;
            return gridToWorld(t.col, r, this.originX, this.originY);
          });
          return;
        }
      }

      this.dirraStallTime = 0;
      this.activePath = [];
      this.hideDestinationMarker();
      this.dirra.setMotionState(this.dirra.getFacing(), false);
      return;
    }

    this.dirraStallTime = 0;
    this.dirra.setPosition(resolved.x, resolved.y);
    this.dirra.setMotionState(this.resolveDirection(nx, ny), true);
    this.emitFootstepIfDue(resolved.x, resolved.y);
  }

  private emitFootstepIfDue(worldX: number, worldY: number): void {
    const grid = worldToGrid(worldX, worldY, this.originX, this.originY);
    const col = Math.round(grid.col);
    const row = Math.round(grid.row);
    const tile =
      this.collisionGrid.inBounds(col, row) ? WELCOME_GARDEN_MAP.tiles[row][col] : 'grass';
    const onBridge = tile === 'bridge';

    if (onBridge && !this.wasOnBridge) {
      audioManager.playWaterSplash();
    }
    this.wasOnBridge = onBridge;

    const now = this.time.now;
    if (now >= this.nextStepSoundAt) {
      this.nextStepSoundAt = now + 310;
      audioManager.playFootstep(onBridge);
      this.vfx.trySpawnFootstepDust(now, this.dirra.x, this.dirra.y, onBridge || tile === 'path');
    }
  }

  private resolveDirection(nx: number, ny: number): Direction4 {
    if (Math.abs(nx) > Math.abs(ny)) {
      return nx < 0 ? 'left' : 'right';
    }
    return ny < 0 ? 'up' : 'down';
  }
}
