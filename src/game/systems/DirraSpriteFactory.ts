import Phaser from 'phaser';
import type { Direction4 } from '../../types/game';

export const DIRRA_SHEET_KEY = 'dirra-sheet';
export const DIRRA_FRAME_WIDTH = 64;
export const DIRRA_FRAME_HEIGHT = 84;
export const DIRRA_ORIGIN_Y = 78 / 84;

export type PoseKind =
  | 'idle'
  | 'walk'
  | 'sit'
  | 'read'
  | 'pet'
  | 'pickup'
  | 'door'
  | 'interact'
  | 'celebrate'
  | 'happy'
  | 'surprised'
  | 'thinking'
  | 'sad'
  | 'turn'
  | 'highfive'
  | 'receive'
  | 'talk'
  | 'photo'
  | 'dance';

interface FrameSpec {
  dir: Direction4;
  pose: PoseKind;
  step: number;
}

const FRAME_SPECS: FrameSpec[] = [
  // idle (4 dirs x 2)
  { dir: 'down', pose: 'idle', step: 0 },
  { dir: 'down', pose: 'idle', step: 1 },
  { dir: 'up', pose: 'idle', step: 0 },
  { dir: 'up', pose: 'idle', step: 1 },
  { dir: 'left', pose: 'idle', step: 0 },
  { dir: 'left', pose: 'idle', step: 1 },
  { dir: 'right', pose: 'idle', step: 0 },
  { dir: 'right', pose: 'idle', step: 1 },
  // walk (4 dirs x 4)
  { dir: 'down', pose: 'walk', step: 0 },
  { dir: 'down', pose: 'walk', step: 1 },
  { dir: 'down', pose: 'walk', step: 2 },
  { dir: 'down', pose: 'walk', step: 3 },
  { dir: 'up', pose: 'walk', step: 0 },
  { dir: 'up', pose: 'walk', step: 1 },
  { dir: 'up', pose: 'walk', step: 2 },
  { dir: 'up', pose: 'walk', step: 3 },
  { dir: 'left', pose: 'walk', step: 0 },
  { dir: 'left', pose: 'walk', step: 1 },
  { dir: 'left', pose: 'walk', step: 2 },
  { dir: 'left', pose: 'walk', step: 3 },
  { dir: 'right', pose: 'walk', step: 0 },
  { dir: 'right', pose: 'walk', step: 1 },
  { dir: 'right', pose: 'walk', step: 2 },
  { dir: 'right', pose: 'walk', step: 3 },
  // sit (down, left, right x 2)
  { dir: 'down', pose: 'sit', step: 0 },
  { dir: 'down', pose: 'sit', step: 1 },
  { dir: 'left', pose: 'sit', step: 0 },
  { dir: 'left', pose: 'sit', step: 1 },
  { dir: 'right', pose: 'sit', step: 0 },
  { dir: 'right', pose: 'sit', step: 1 },
  // read (4 dirs x 2)
  { dir: 'down', pose: 'read', step: 0 },
  { dir: 'down', pose: 'read', step: 1 },
  { dir: 'up', pose: 'read', step: 0 },
  { dir: 'up', pose: 'read', step: 1 },
  { dir: 'left', pose: 'read', step: 0 },
  { dir: 'left', pose: 'read', step: 1 },
  { dir: 'right', pose: 'read', step: 0 },
  { dir: 'right', pose: 'read', step: 1 },
  // pet (4 dirs x 3)
  { dir: 'down', pose: 'pet', step: 0 },
  { dir: 'down', pose: 'pet', step: 1 },
  { dir: 'down', pose: 'pet', step: 2 },
  { dir: 'up', pose: 'pet', step: 0 },
  { dir: 'up', pose: 'pet', step: 1 },
  { dir: 'up', pose: 'pet', step: 2 },
  { dir: 'left', pose: 'pet', step: 0 },
  { dir: 'left', pose: 'pet', step: 1 },
  { dir: 'left', pose: 'pet', step: 2 },
  { dir: 'right', pose: 'pet', step: 0 },
  { dir: 'right', pose: 'pet', step: 1 },
  { dir: 'right', pose: 'pet', step: 2 },
  // pickup (down, left, right x 3)
  { dir: 'down', pose: 'pickup', step: 0 },
  { dir: 'down', pose: 'pickup', step: 1 },
  { dir: 'down', pose: 'pickup', step: 2 },
  { dir: 'left', pose: 'pickup', step: 0 },
  { dir: 'left', pose: 'pickup', step: 1 },
  { dir: 'left', pose: 'pickup', step: 2 },
  { dir: 'right', pose: 'pickup', step: 0 },
  { dir: 'right', pose: 'pickup', step: 1 },
  { dir: 'right', pose: 'pickup', step: 2 },
  // opening door (4 dirs x 2)
  { dir: 'up', pose: 'door', step: 0 },
  { dir: 'up', pose: 'door', step: 1 },
  { dir: 'down', pose: 'door', step: 0 },
  { dir: 'down', pose: 'door', step: 1 },
  { dir: 'left', pose: 'door', step: 0 },
  { dir: 'left', pose: 'door', step: 1 },
  { dir: 'right', pose: 'door', step: 0 },
  { dir: 'right', pose: 'door', step: 1 },
  // interact (4 dirs x 2)
  { dir: 'down', pose: 'interact', step: 0 },
  { dir: 'down', pose: 'interact', step: 1 },
  { dir: 'up', pose: 'interact', step: 0 },
  { dir: 'up', pose: 'interact', step: 1 },
  { dir: 'left', pose: 'interact', step: 0 },
  { dir: 'left', pose: 'interact', step: 1 },
  { dir: 'right', pose: 'interact', step: 0 },
  { dir: 'right', pose: 'interact', step: 1 },
  // celebrate (4 frames: prep, jump, clap, happy land)
  { dir: 'down', pose: 'celebrate', step: 0 },
  { dir: 'down', pose: 'celebrate', step: 1 },
  { dir: 'down', pose: 'celebrate', step: 2 },
  { dir: 'down', pose: 'celebrate', step: 3 },
  // happy (2 frames)
  { dir: 'down', pose: 'happy', step: 0 },
  { dir: 'down', pose: 'happy', step: 1 },
  // surprised (down, left, right x 2)
  { dir: 'down', pose: 'surprised', step: 0 },
  { dir: 'down', pose: 'surprised', step: 1 },
  { dir: 'left', pose: 'surprised', step: 0 },
  { dir: 'left', pose: 'surprised', step: 1 },
  { dir: 'right', pose: 'surprised', step: 0 },
  { dir: 'right', pose: 'surprised', step: 1 },
  // thinking, sad, turn
  { dir: 'down', pose: 'thinking', step: 0 },
  { dir: 'down', pose: 'thinking', step: 1 },
  { dir: 'down', pose: 'sad', step: 0 },
  { dir: 'down', pose: 'turn', step: 0 },
  // highfive (down, left, right x 3 — synchronized contact palm at step 1)
  { dir: 'down', pose: 'highfive', step: 0 },
  { dir: 'down', pose: 'highfive', step: 1 },
  { dir: 'down', pose: 'highfive', step: 2 },
  { dir: 'left', pose: 'highfive', step: 0 },
  { dir: 'left', pose: 'highfive', step: 1 },
  { dir: 'left', pose: 'highfive', step: 2 },
  { dir: 'right', pose: 'highfive', step: 0 },
  { dir: 'right', pose: 'highfive', step: 1 },
  { dir: 'right', pose: 'highfive', step: 2 },
  // receive gift (down, left, right x 3 — reach & clasp flower)
  { dir: 'down', pose: 'receive', step: 0 },
  { dir: 'down', pose: 'receive', step: 1 },
  { dir: 'down', pose: 'receive', step: 2 },
  { dir: 'left', pose: 'receive', step: 0 },
  { dir: 'left', pose: 'receive', step: 1 },
  { dir: 'left', pose: 'receive', step: 2 },
  { dir: 'right', pose: 'receive', step: 0 },
  { dir: 'right', pose: 'receive', step: 1 },
  { dir: 'right', pose: 'receive', step: 2 },
  // talk (4 dirs x 2)
  { dir: 'down', pose: 'talk', step: 0 },
  { dir: 'down', pose: 'talk', step: 1 },
  { dir: 'up', pose: 'talk', step: 0 },
  { dir: 'up', pose: 'talk', step: 1 },
  { dir: 'left', pose: 'talk', step: 0 },
  { dir: 'left', pose: 'talk', step: 1 },
  { dir: 'right', pose: 'talk', step: 0 },
  { dir: 'right', pose: 'talk', step: 1 },
  // photo pose (down x 3 — anticipate, lean in, cozy hug-kiss reaction)
  { dir: 'down', pose: 'photo', step: 0 },
  { dir: 'down', pose: 'photo', step: 1 },
  { dir: 'down', pose: 'photo', step: 2 },
  // dance (down x 4)
  { dir: 'down', pose: 'dance', step: 0 },
  { dir: 'down', pose: 'dance', step: 1 },
  { dir: 'down', pose: 'dance', step: 2 },
  { dir: 'down', pose: 'dance', step: 3 },
];

const FRAME_COLS = 8;

function findFrameRange(pose: PoseKind, dir: Direction4): { start: number; end: number } {
  const indices: number[] = [];
  FRAME_SPECS.forEach((spec, idx) => {
    if (spec.pose === pose && spec.dir === dir) {
      indices.push(idx);
    }
  });
  return {
    start: indices[0] ?? 0,
    end: indices[indices.length - 1] ?? 0,
  };
}

/**
 * Generates a transparent, consistent 64x84 sprite sheet for Dirra with genuine
 * activity poses (sit, read, pet, pickup, door, celebrate, walk, idle) and registers Phaser animations.
 */
export function ensureDirraSpriteSheet(scene: Phaser.Scene): void {
  const existing = scene.textures.exists(DIRRA_SHEET_KEY)
    ? scene.textures.get(DIRRA_SHEET_KEY)
    : null;
  if (existing && existing.frameTotal > FRAME_SPECS.length) {
    registerAnimations(scene);
    return;
  }

  if (existing) {
    scene.textures.remove(DIRRA_SHEET_KEY);
  }
  const rawKey = `${DIRRA_SHEET_KEY}-raw`;
  if (scene.textures.exists(rawKey)) {
    scene.textures.remove(rawKey);
  }

  const cols = FRAME_COLS;
  const rows = Math.ceil(FRAME_SPECS.length / cols);
  const canvasTex = scene.textures.createCanvas(
    rawKey,
    cols * DIRRA_FRAME_WIDTH,
    rows * DIRRA_FRAME_HEIGHT,
  );

  if (!canvasTex) {
    return;
  }

  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, cols * DIRRA_FRAME_WIDTH, rows * DIRRA_FRAME_HEIGHT);

  FRAME_SPECS.forEach((spec, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const ox = col * DIRRA_FRAME_WIDTH;
    const oy = row * DIRRA_FRAME_HEIGHT;
    drawDirraFrame(ctx, ox, oy, spec);
  });

  canvasTex.refresh();

  scene.textures.addSpriteSheet(
    DIRRA_SHEET_KEY,
    canvasTex.getSourceImage() as HTMLImageElement,
    {
      frameWidth: DIRRA_FRAME_WIDTH,
      frameHeight: DIRRA_FRAME_HEIGHT,
    },
  );

  registerAnimations(scene);
}

function registerAnimations(scene: Phaser.Scene): void {
  const defs: Array<{
    key: string;
    pose: PoseKind;
    dir: Direction4;
    frameRate: number;
    repeat: number;
  }> = [
    { key: 'dirra-idle-down', pose: 'idle', dir: 'down', frameRate: 2.2, repeat: -1 },
    { key: 'dirra-idle-up', pose: 'idle', dir: 'up', frameRate: 2.2, repeat: -1 },
    { key: 'dirra-idle-left', pose: 'idle', dir: 'left', frameRate: 2.2, repeat: -1 },
    { key: 'dirra-idle-right', pose: 'idle', dir: 'right', frameRate: 2.2, repeat: -1 },

    { key: 'dirra-walk-down', pose: 'walk', dir: 'down', frameRate: 8.5, repeat: -1 },
    { key: 'dirra-walk-up', pose: 'walk', dir: 'up', frameRate: 8.5, repeat: -1 },
    { key: 'dirra-walk-left', pose: 'walk', dir: 'left', frameRate: 8.5, repeat: -1 },
    { key: 'dirra-walk-right', pose: 'walk', dir: 'right', frameRate: 8.5, repeat: -1 },

    { key: 'dirra-sit-down', pose: 'sit', dir: 'down', frameRate: 2, repeat: -1 },
    { key: 'dirra-sit-left', pose: 'sit', dir: 'left', frameRate: 2, repeat: -1 },
    { key: 'dirra-sit-right', pose: 'sit', dir: 'right', frameRate: 2, repeat: -1 },

    { key: 'dirra-read-down', pose: 'read', dir: 'down', frameRate: 2.2, repeat: -1 },
    { key: 'dirra-read-up', pose: 'read', dir: 'up', frameRate: 2.2, repeat: -1 },
    { key: 'dirra-read-left', pose: 'read', dir: 'left', frameRate: 2.2, repeat: -1 },
    { key: 'dirra-read-right', pose: 'read', dir: 'right', frameRate: 2.2, repeat: -1 },

    { key: 'dirra-pet-down', pose: 'pet', dir: 'down', frameRate: 6, repeat: 1 },
    { key: 'dirra-pet-up', pose: 'pet', dir: 'up', frameRate: 6, repeat: 1 },
    { key: 'dirra-pet-left', pose: 'pet', dir: 'left', frameRate: 6, repeat: 1 },
    { key: 'dirra-pet-right', pose: 'pet', dir: 'right', frameRate: 6, repeat: 1 },
    { key: 'dirra-pet', pose: 'pet', dir: 'down', frameRate: 6, repeat: 1 },

    { key: 'dirra-pickup-down', pose: 'pickup', dir: 'down', frameRate: 6, repeat: 0 },
    { key: 'dirra-pickup-left', pose: 'pickup', dir: 'left', frameRate: 6, repeat: 0 },
    { key: 'dirra-pickup-right', pose: 'pickup', dir: 'right', frameRate: 6, repeat: 0 },

    { key: 'dirra-door-up', pose: 'door', dir: 'up', frameRate: 5, repeat: 0 },
    { key: 'dirra-door-down', pose: 'door', dir: 'down', frameRate: 5, repeat: 0 },
    { key: 'dirra-door-left', pose: 'door', dir: 'left', frameRate: 5, repeat: 0 },
    { key: 'dirra-door-right', pose: 'door', dir: 'right', frameRate: 5, repeat: 0 },

    { key: 'dirra-interact-down', pose: 'interact', dir: 'down', frameRate: 6, repeat: 0 },
    { key: 'dirra-interact-up', pose: 'interact', dir: 'up', frameRate: 6, repeat: 0 },
    { key: 'dirra-interact-left', pose: 'interact', dir: 'left', frameRate: 6, repeat: 0 },
    { key: 'dirra-interact-right', pose: 'interact', dir: 'right', frameRate: 6, repeat: 0 },
    { key: 'dirra-interact', pose: 'interact', dir: 'down', frameRate: 6, repeat: 0 },

    { key: 'dirra-celebrate', pose: 'celebrate', dir: 'down', frameRate: 6, repeat: -1 },
    { key: 'dirra-happy', pose: 'happy', dir: 'down', frameRate: 4, repeat: 1 },

    { key: 'dirra-surprised-down', pose: 'surprised', dir: 'down', frameRate: 5, repeat: 0 },
    { key: 'dirra-surprised-left', pose: 'surprised', dir: 'left', frameRate: 5, repeat: 0 },
    { key: 'dirra-surprised-right', pose: 'surprised', dir: 'right', frameRate: 5, repeat: 0 },
    { key: 'dirra-surprised', pose: 'surprised', dir: 'down', frameRate: 5, repeat: 0 },

    { key: 'dirra-thinking', pose: 'thinking', dir: 'down', frameRate: 3, repeat: 0 },
    { key: 'dirra-sad', pose: 'sad', dir: 'down', frameRate: 3, repeat: 0 },
    { key: 'dirra-turn', pose: 'turn', dir: 'down', frameRate: 6, repeat: 0 },

    { key: 'dirra-highfive-down', pose: 'highfive', dir: 'down', frameRate: 5, repeat: 0 },
    { key: 'dirra-highfive-left', pose: 'highfive', dir: 'left', frameRate: 5, repeat: 0 },
    { key: 'dirra-highfive-right', pose: 'highfive', dir: 'right', frameRate: 5, repeat: 0 },

    { key: 'dirra-receive-down', pose: 'receive', dir: 'down', frameRate: 4, repeat: 0 },
    { key: 'dirra-receive-left', pose: 'receive', dir: 'left', frameRate: 4, repeat: 0 },
    { key: 'dirra-receive-right', pose: 'receive', dir: 'right', frameRate: 4, repeat: 0 },

    { key: 'dirra-talk-down', pose: 'talk', dir: 'down', frameRate: 4.5, repeat: -1 },
    { key: 'dirra-talk-up', pose: 'talk', dir: 'up', frameRate: 4.5, repeat: -1 },
    { key: 'dirra-talk-left', pose: 'talk', dir: 'left', frameRate: 4.5, repeat: -1 },
    { key: 'dirra-talk-right', pose: 'talk', dir: 'right', frameRate: 4.5, repeat: -1 },

    { key: 'dirra-photo-down', pose: 'photo', dir: 'down', frameRate: 4, repeat: 0 },
    { key: 'dirra-dance-down', pose: 'dance', dir: 'down', frameRate: 6.5, repeat: -1 },
  ];

  for (const def of defs) {
    const range = findFrameRange(def.pose, def.dir);
    const frames = scene.anims.generateFrameNumbers(DIRRA_SHEET_KEY, range);
    if (frames.length === 0) {
      continue;
    }
    if (scene.anims.exists(def.key)) {
      scene.anims.remove(def.key);
    }
    scene.anims.create({
      key: def.key,
      frames,
      frameRate: def.frameRate,
      repeat: def.repeat,
    });
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function drawDirraFrame(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  spec: FrameSpec,
): void {
  const cx = ox + DIRRA_FRAME_WIDTH / 2;
  const footY = oy + 78;

  const isWalk = spec.pose === 'walk';
  const isSit = spec.pose === 'sit';
  const isPickup = spec.pose === 'pickup';
  const isCelebrate = spec.pose === 'celebrate';
  const isRead = spec.pose === 'read';
  const isDance = spec.pose === 'dance';
  const isHighFive = spec.pose === 'highfive';

  // Vertical posture shifts anchored around the character's activity
  const breathY =
    (spec.pose === 'idle' || isSit || isRead || spec.pose === 'talk') && spec.step === 1 ? -1 : 0;
  const walkBob = isWalk && (spec.step === 0 || spec.step === 2) ? -1.5 : 0;
  const sitDropY = isSit ? 8 : 0;
  const pickupCrouchY = isPickup ? (spec.step === 0 ? 5 : spec.step === 1 ? 10 : 2) : 0;
  const celebrateJumpY = isCelebrate
    ? spec.step === 0
      ? 2.5
      : spec.step === 1
        ? -5.5
        : spec.step === 2
          ? -1
          : 0
    : 0;
  const danceBobY = isDance ? (spec.step % 2 === 1 ? -3 : 0.5) : 0;
  const hfJumpY = isHighFive && spec.step === 1 ? -3.5 : 0;
  const petBendY = spec.pose === 'pet' ? (spec.step === 1 ? 4.5 : spec.step === 2 ? 3 : 2) : 0;
  const receiveLeanY = spec.pose === 'receive' && spec.step === 1 ? 1.5 : 0;
  const surpriseHopY = spec.pose === 'surprised' && spec.step === 0 ? -2 : 0;

  const bodyOffsetY =
    breathY +
    walkBob +
    sitDropY +
    pickupCrouchY +
    celebrateJumpY +
    danceBobY +
    hfJumpY +
    petBendY +
    receiveLeanY +
    surpriseHopY;
  const danceSwayX = isDance
    ? spec.step === 0
      ? -2
      : spec.step === 2
        ? 2
        : 0
    : spec.pose === 'photo'
      ? spec.step === 0
        ? 0.5
        : 2
      : 0;

  // Soft ground shadow directly under feet / seat
  ctx.fillStyle = isCelebrate && spec.step === 1 ? 'rgba(73, 59, 89, 0.13)' : 'rgba(73, 59, 89, 0.18)';
  ctx.beginPath();
  ctx.ellipse(
    cx,
    footY,
    isSit ? 14 : isCelebrate && spec.step === 1 ? 10 : 13,
    isSit ? 5.5 : 5,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Legs & White Shoes per pose
  if (isSit) {
    drawSeatedLegs(ctx, cx, footY, spec.dir, breathY);
  } else if (isPickup && spec.step === 1) {
    // Bent crouch legs with knees bent outward
    ctx.fillStyle = '#28324A';
    drawRoundedRect(ctx, cx - 10, footY - 14, 7.5, 11, 3);
    ctx.fill();
    drawRoundedRect(ctx, cx + 2.5, footY - 14, 7.5, 11, 3);
    ctx.fill();
    drawShoe(ctx, cx - 6.5, footY - 5);
    drawShoe(ctx, cx + 6.5, footY - 5);
  } else {
    let leftLegX = -5;
    let rightLegX = 5;
    let leftLegLift = isCelebrate && spec.step === 1 ? 5 : 0;
    let rightLegLift = isCelebrate && spec.step === 1 ? 5 : 0;

    if (isWalk) {
      if (spec.dir === 'down' || spec.dir === 'up') {
        if (spec.step === 0) leftLegLift = 2.5;
        else if (spec.step === 2) rightLegLift = 2.5;
      } else {
        const stride = spec.step === 0 ? 3.2 : spec.step === 2 ? -3.2 : 0;
        leftLegX = -3.5 + stride;
        rightLegX = 3.5 - stride;
        if (spec.step === 0) leftLegLift = 1.8;
        if (spec.step === 2) rightLegLift = 1.8;
      }
    }

    ctx.fillStyle = '#28324A';
    drawRoundedRect(ctx, cx + leftLegX - 3.5, footY - 19 - leftLegLift, 7, 14, 3);
    ctx.fill();
    drawRoundedRect(ctx, cx + rightLegX - 3.5, footY - 19 - rightLegLift, 7, 14, 3);
    ctx.fill();

    drawShoe(ctx, cx + leftLegX, footY - 6 - leftLegLift);
    drawShoe(ctx, cx + rightLegX, footY - 6 - rightLegLift);
  }

  // Torso anchor
  const torsoY = footY - 38 + bodyOffsetY;
  const torsoLeanX =
    spec.pose === 'pet' || isPickup || spec.pose === 'door' || spec.pose === 'receive'
      ? spec.dir === 'left'
        ? -2.5
        : spec.dir === 'right'
          ? 2.5
          : 0
      : danceSwayX;
  const tx = cx + torsoLeanX;

  // White inner shirt
  ctx.fillStyle = '#FFF8ED';
  drawRoundedRect(ctx, tx - 9, torsoY, 18, 21, 5);
  ctx.fill();

  // Maroon cardigan
  ctx.fillStyle = '#7C2338';
  if (spec.dir === 'up') {
    drawRoundedRect(ctx, tx - 12, torsoY - 1, 24, 22, 6);
    ctx.fill();
  } else if (spec.dir === 'left' || spec.dir === 'right') {
    drawRoundedRect(ctx, tx - 10, torsoY - 1, 20, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#FFF8ED';
    const frontStripX = spec.dir === 'left' ? tx - 9 : tx + 4;
    drawRoundedRect(ctx, frontStripX, torsoY + 1, 5, 19, 2);
    ctx.fill();
  } else {
    drawRoundedRect(ctx, tx - 13, torsoY - 1, 8, 22, 4);
    ctx.fill();
    drawRoundedRect(ctx, tx + 5, torsoY - 1, 8, 22, 4);
    ctx.fill();
  }

  // Contextual sleeves / hands / held items
  drawContextualArms(ctx, tx, torsoY, spec);

  // Small necklace (front & side views)
  if (spec.dir !== 'up') {
    ctx.strokeStyle = '#FFE8A3';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(tx, torsoY + 2, 4.5, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.fillStyle = '#FFE8A3';
    ctx.beginPath();
    ctx.arc(tx, torsoY + 6.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Small sling bag
  ctx.fillStyle = '#493B59';
  const bagX = spec.dir === 'left' ? tx + 3 : spec.dir === 'right' ? tx - 10 : tx + 6;
  drawRoundedRect(ctx, bagX, torsoY + 12, 8, 9, 3);
  ctx.fill();

  // Head & Hijab (navy/dark purple)
  const readTiltY = isRead ? 1.5 : 0;
  const headY = torsoY - 14 + readTiltY;
  ctx.fillStyle = '#2D2648';
  ctx.beginPath();
  ctx.arc(tx, headY, 15.5, 0, Math.PI * 2);
  ctx.fill();

  if (spec.dir === 'up') {
    ctx.fillStyle = '#241E3C';
    ctx.beginPath();
    ctx.moveTo(tx - 13, headY + 5);
    ctx.lineTo(tx + 13, headY + 5);
    ctx.lineTo(tx, headY + 19);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#493B59';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tx - 7, headY - 7);
    ctx.lineTo(tx + 7, headY - 7);
    ctx.stroke();
    return;
  }

  const faceOffsetX = spec.dir === 'left' ? -3.5 : spec.dir === 'right' ? 3.5 : 0;

  // Face
  ctx.fillStyle = '#FFE1CF';
  ctx.beginPath();
  ctx.ellipse(tx + faceOffsetX, headY + 3, 9.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Blush
  ctx.fillStyle =
    spec.pose === 'photo' && spec.step >= 1
      ? 'rgba(255, 132, 174, 0.88)'
      : 'rgba(255, 166, 193, 0.72)';
  ctx.beginPath();
  ctx.arc(tx + faceOffsetX - 6, headY + 5.5, spec.pose === 'photo' && spec.step >= 1 ? 2.6 : 2.2, 0, Math.PI * 2);
  ctx.arc(tx + faceOffsetX + 6, headY + 5.5, spec.pose === 'photo' && spec.step >= 1 ? 2.6 : 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & mouth expressions
  ctx.strokeStyle = '#493B59';
  ctx.fillStyle = '#493B59';
  ctx.lineWidth = 1.6;

  if (
    spec.pose === 'happy' ||
    spec.pose === 'celebrate' ||
    spec.pose === 'pet' ||
    spec.pose === 'photo' ||
    spec.pose === 'dance' ||
    (spec.pose === 'highfive' && spec.step >= 1) ||
    (spec.pose === 'receive' && spec.step === 2) ||
    (isPickup && spec.step === 2)
  ) {
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX - 3.6, headY + 3, 2.2, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX + 3.6, headY + 3, 2.2, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX, headY + 5.5, 2.5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (spec.pose === 'surprised') {
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX - 3.6, headY + 2.2, 2.1, 0, Math.PI * 2);
    ctx.arc(tx + faceOffsetX + 3.6, headY + 2.2, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX, headY + 6.3, 1.7, 0, Math.PI * 2);
    ctx.stroke();
  } else if (spec.pose === 'sad') {
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX - 3.6, headY + 3, 1.7, 0, Math.PI * 2);
    ctx.arc(tx + faceOffsetX + 3.6, headY + 3, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX, headY + 8, 2.4, Math.PI + 0.3, -0.3);
    ctx.stroke();
  } else if (isRead) {
    // Gentle downward-looking reading eyes
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX - 3.6, headY + 3.4, 2, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX + 3.6, headY + 3.4, 2, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX, headY + 6.1, 2, 0.25, Math.PI - 0.25);
    ctx.stroke();
  } else if (spec.pose === 'idle' && spec.step === 1) {
    // Natural blink on idle breath step
    ctx.beginPath();
    ctx.moveTo(tx + faceOffsetX - 5.2, headY + 2.8);
    ctx.lineTo(tx + faceOffsetX - 2, headY + 2.8);
    ctx.moveTo(tx + faceOffsetX + 2, headY + 2.8);
    ctx.lineTo(tx + faceOffsetX + 5.2, headY + 2.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX, headY + 5.5, 2.3, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX - 3.6, headY + 2.5, 1.8, 0, Math.PI * 2);
    ctx.arc(tx + faceOffsetX + 3.6, headY + 2.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX, headY + 5.5, 2.5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // Hijab drape across upper chest
  ctx.fillStyle = '#2D2648';
  ctx.beginPath();
  ctx.moveTo(tx - 13, headY + 9);
  ctx.lineTo(tx + 13, headY + 9);
  ctx.lineTo(tx, headY + 21);
  ctx.closePath();
  ctx.fill();

  // Foreground book/note for reading (when facing down/left/right)
  if (isRead) {
    const bookX = spec.dir === 'left' ? tx - 14 : spec.dir === 'right' ? tx + 2 : tx - 7;
    const bookY = torsoY + 6 + (spec.step === 1 ? 0.5 : 0);
    ctx.fillStyle = '#FFF8ED';
    ctx.strokeStyle = '#493B59';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, bookX, bookY, 13, 10, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#F49AC1';
    ctx.beginPath();
    ctx.moveTo(bookX + 6.5, bookY + 1.5);
    ctx.lineTo(bookX + 6.5, bookY + 8.5);
    ctx.stroke();
  }

  // Glasses resting on top of hijab
  const gLeftX = tx + faceOffsetX - 4.8;
  const gRightX = tx + faceOffsetX + 4.8;
  const gY = headY - 8.5;

  ctx.fillStyle = 'rgba(205, 235, 255, 0.65)';
  ctx.strokeStyle = '#493B59';
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.arc(gLeftX, gY, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(gRightX, gY, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(gLeftX + 3.6, gY);
  ctx.lineTo(gRightX - 3.6, gY);
  ctx.stroke();
}

function drawShoe(ctx: CanvasRenderingContext2D, centerX: number, topY: number): void {
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, centerX - 4, topY, 8, 6, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(73, 59, 89, 0.3)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawSeatedLegs(
  ctx: CanvasRenderingContext2D,
  cx: number,
  footY: number,
  dir: Direction4,
  breathY: number,
): void {
  ctx.fillStyle = '#28324A';
  if (dir === 'left' || dir === 'right') {
    const forward = dir === 'right' ? 1 : -1;
    // Horizontal thighs + vertical bent shins
    drawRoundedRect(ctx, cx + (forward > 0 ? -3 : -9), footY - 14 + breathY * 0.3, 12, 6.5, 3);
    ctx.fill();
    drawRoundedRect(ctx, cx + forward * 5 - 3, footY - 12, 6.5, 9, 3);
    ctx.fill();
    drawShoe(ctx, cx + forward * 6, footY - 5);
  } else {
    // Front seated knees + tucked calves
    drawRoundedRect(ctx, cx - 10, footY - 14 + breathY * 0.3, 8, 8.5, 3.5);
    ctx.fill();
    drawRoundedRect(ctx, cx + 2, footY - 14 + breathY * 0.3, 8, 8.5, 3.5);
    ctx.fill();
    drawShoe(ctx, cx - 6, footY - 7);
    drawShoe(ctx, cx + 6, footY - 7);
  }
}

function drawContextualArms(
  ctx: CanvasRenderingContext2D,
  tx: number,
  torsoY: number,
  spec: FrameSpec,
): void {
  const isWalk = spec.pose === 'walk';
  const armSwing = isWalk ? (spec.step === 0 ? 2 : spec.step === 2 ? -2 : 0) : 0;

  ctx.fillStyle = '#7C2338';

  if (spec.pose === 'sit') {
    // Relaxed arms resting softly on lap
    drawRoundedRect(ctx, tx - 13, torsoY + 4, 5, 11, 2.5);
    ctx.fill();
    drawRoundedRect(ctx, tx + 8, torsoY + 4, 5, 11, 2.5);
    ctx.fill();
    ctx.fillStyle = '#FFE1CF';
    ctx.beginPath();
    ctx.arc(tx - 8.5, torsoY + 15, 2.3, 0, Math.PI * 2);
    ctx.arc(tx + 8.5, torsoY + 15, 2.3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (spec.pose === 'read') {
    // Both arms angled forward holding the book/note
    drawRoundedRect(ctx, tx - 13, torsoY + 4, 6, 10, 2.5);
    ctx.fill();
    drawRoundedRect(ctx, tx + 7, torsoY + 4, 6, 10, 2.5);
    ctx.fill();
    return;
  }

  if (spec.pose === 'celebrate') {
    if (spec.step === 2) {
      // Clapping arms meeting in front
      drawRoundedRect(ctx, tx - 10, torsoY + 2, 7, 10, 3);
      ctx.fill();
      drawRoundedRect(ctx, tx + 3, torsoY + 2, 7, 10, 3);
      ctx.fill();
      ctx.fillStyle = '#FFE1CF';
      ctx.beginPath();
      ctx.arc(tx, torsoY + 6, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.step === 1 || spec.step === 3) {
      // Arms raised cheerfully high
      drawRoundedRect(ctx, tx - 16, torsoY - 7, 6, 13, 3);
      ctx.fill();
      drawRoundedRect(ctx, tx + 10, torsoY - 7, 6, 13, 3);
      ctx.fill();
    } else {
      drawRoundedRect(ctx, tx - 15, torsoY + 4, 5.5, 11, 2.5);
      ctx.fill();
      drawRoundedRect(ctx, tx + 9.5, torsoY + 4, 5.5, 11, 2.5);
      ctx.fill();
    }
    return;
  }

  if (spec.pose === 'happy') {
    const lift = spec.step === 1 ? -8 : -5;
    drawRoundedRect(ctx, tx - 16, torsoY + lift, 6, 13, 3);
    ctx.fill();
    drawRoundedRect(ctx, tx + 10, torsoY + lift, 6, 13, 3);
    ctx.fill();
    return;
  }

  if (spec.pose === 'surprised') {
    const lift = spec.step === 0 ? -3 : -1;
    drawRoundedRect(ctx, tx - 14, torsoY + lift, 5, 11, 2.5);
    ctx.fill();
    drawRoundedRect(ctx, tx + 9, torsoY + lift, 5, 11, 2.5);
    ctx.fill();
    return;
  }

  if (spec.pose === 'pet') {
    const strokeOffset = spec.step === 1 ? 2.5 : spec.step === 2 ? -1 : 0;
    if (spec.dir === 'left') {
      drawRoundedRect(ctx, tx - 14, torsoY + 7 + strokeOffset, 10, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE1CF';
      ctx.beginPath();
      ctx.arc(tx - 14, torsoY + 9.5 + strokeOffset, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.dir === 'right') {
      drawRoundedRect(ctx, tx + 4, torsoY + 7 + strokeOffset, 10, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE1CF';
      ctx.beginPath();
      ctx.arc(tx + 14, torsoY + 9.5 + strokeOffset, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawRoundedRect(ctx, tx - 14, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRoundedRect(ctx, tx + 8, torsoY + 8 + strokeOffset, 8, 5, 2.5);
      ctx.fill();
    }
    return;
  }

  if (spec.pose === 'pickup') {
    if (spec.step === 1) {
      // Reaching downward toward the ground
      drawRoundedRect(ctx, tx - 13, torsoY + 8, 5, 13, 2.5);
      ctx.fill();
      drawRoundedRect(ctx, tx + 7, torsoY + 9, 5, 13, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE1CF';
      ctx.beginPath();
      ctx.arc(tx + 9, torsoY + 22, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.step === 2) {
      // Holding tiny picked flower happily
      drawRoundedRect(ctx, tx - 14, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRoundedRect(ctx, tx + 8, torsoY + 1, 6, 10, 2.5);
      ctx.fill();
      ctx.fillStyle = '#F49AC1';
      ctx.beginPath();
      ctx.arc(tx + 12, torsoY - 1, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath();
      ctx.arc(tx + 12, torsoY - 1, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawRoundedRect(ctx, tx - 14, torsoY + 5, 5, 11, 2.5);
      ctx.fill();
      drawRoundedRect(ctx, tx + 9, torsoY + 5, 5, 11, 2.5);
      ctx.fill();
    }
    return;
  }

  if (spec.pose === 'door' || spec.pose === 'interact') {
    const reach = spec.step === 1 ? 3 : 0;
    if (spec.dir === 'left') {
      drawRoundedRect(ctx, tx - 14 - reach, torsoY + 4, 10, 5, 2.5);
      ctx.fill();
    } else if (spec.dir === 'right') {
      drawRoundedRect(ctx, tx + 4 + reach, torsoY + 4, 10, 5, 2.5);
      ctx.fill();
    } else {
      drawRoundedRect(ctx, tx - 14, torsoY + 2, 5, 11, 2.5);
      ctx.fill();
      drawRoundedRect(ctx, tx + 9, torsoY + (spec.dir === 'up' ? -2 - reach : 4 + reach), 5, 10, 2.5);
      ctx.fill();
    }
    return;
  }

  if (spec.pose === 'highfive') {
    const raiseY = spec.step === 1 ? -12 : spec.step === 2 ? -6 : -2;
    if (spec.dir === 'left') {
      drawRoundedRect(ctx, tx + 2, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRoundedRect(ctx, tx - 14, torsoY + raiseY, 12, 5.5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE1CF';
      ctx.beginPath();
      ctx.arc(tx - 15, torsoY + raiseY + 2, 2.7, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.dir === 'right') {
      drawRoundedRect(ctx, tx - 7, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRoundedRect(ctx, tx + 2, torsoY + raiseY, 12, 5.5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE1CF';
      ctx.beginPath();
      ctx.arc(tx + 15, torsoY + raiseY + 2, 2.7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawRoundedRect(ctx, tx - 15, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRoundedRect(ctx, tx + 9.5, torsoY + raiseY, 5.5, 13, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE1CF';
      ctx.beginPath();
      ctx.arc(tx + 12.2, torsoY + raiseY - 1, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (spec.pose === 'receive') {
    if (spec.step === 2) {
      // Both hands clasped gently at chest accepting flower gift
      drawRoundedRect(ctx, tx - 10, torsoY + 3, 7, 10, 3);
      ctx.fill();
      drawRoundedRect(ctx, tx + 3, torsoY + 3, 7, 10, 3);
      ctx.fill();
      ctx.fillStyle = '#FFE1CF';
      ctx.beginPath();
      ctx.arc(tx, torsoY + 8, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const reach = spec.step === 1 ? 13 : 8;
      if (spec.dir === 'left') {
        drawRoundedRect(ctx, tx - reach, torsoY + 5, 11, 5, 2.5);
        ctx.fill();
        ctx.fillStyle = '#FFE1CF';
        ctx.beginPath();
        ctx.arc(tx - reach - 1, torsoY + 7.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (spec.dir === 'right') {
        drawRoundedRect(ctx, tx + reach - 11, torsoY + 5, 11, 5, 2.5);
        ctx.fill();
        ctx.fillStyle = '#FFE1CF';
        ctx.beginPath();
        ctx.arc(tx + reach + 1, torsoY + 7.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawRoundedRect(ctx, tx - 13, torsoY + 6, 5.5, 11, 2.5);
        ctx.fill();
        drawRoundedRect(ctx, tx + 7.5, torsoY + 6, 5.5, 11, 2.5);
        ctx.fill();
      }
    }
    return;
  }

  if (spec.pose === 'talk') {
    const gesture = spec.step === 1 ? -1 : 2.5;
    drawRoundedRect(ctx, tx - 14.5, torsoY + 2, 5, 11, 2.5);
    ctx.fill();
    drawRoundedRect(ctx, tx + 9.5, torsoY + gesture, 5.5, 11, 2.5);
    ctx.fill();
    return;
  }

  if (spec.pose === 'photo') {
    if (spec.step === 0) {
      drawRoundedRect(ctx, tx - 14.5, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRoundedRect(ctx, tx + 9.5, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
    } else {
      // Cozy shy clasped hands in front while being hugged
      drawRoundedRect(ctx, tx - 10, torsoY + 5, 6.5, 9.5, 3);
      ctx.fill();
      drawRoundedRect(ctx, tx + 3.5, torsoY + 5, 6.5, 9.5, 3);
      ctx.fill();
      ctx.fillStyle = '#FFE1CF';
      ctx.beginPath();
      ctx.arc(tx, torsoY + 11, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (spec.pose === 'dance') {
    const leftLift = spec.step === 0 || spec.step === 1 ? -5 : 2;
    const rightLift = spec.step === 2 || spec.step === 3 ? -5 : 2;
    drawRoundedRect(ctx, tx - 15.5, torsoY + leftLift, 5.5, 12, 2.5);
    ctx.fill();
    drawRoundedRect(ctx, tx + 10, torsoY + rightLift, 5.5, 12, 2.5);
    ctx.fill();
    return;
  }

  if (spec.pose === 'thinking') {
    drawRoundedRect(ctx, tx - 15, torsoY + 2, 5, 12, 2.5);
    ctx.fill();
    drawRoundedRect(ctx, tx + 6, torsoY - 5 + (spec.step === 1 ? -1 : 0), 5, 11, 2.5);
    ctx.fill();
    return;
  }

  if (spec.dir === 'down' || spec.dir === 'up') {
    drawRoundedRect(ctx, tx - 15, torsoY + 2 + armSwing, 5, 12, 2.5);
    ctx.fill();
    drawRoundedRect(ctx, tx + 10, torsoY + 2 - armSwing, 5, 12, 2.5);
    ctx.fill();
  } else {
    const sleeveX = spec.dir === 'left' ? tx - 4 : tx - 2;
    drawRoundedRect(ctx, sleeveX, torsoY + 3 + armSwing, 6, 12, 3);
    ctx.fill();
  }
}
