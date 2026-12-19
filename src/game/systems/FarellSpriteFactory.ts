import Phaser from 'phaser';
import type { Direction4 } from '../../types/game';

/**
 * Dedicated sprite integration module for Farell (separate from Dirra).
 * External asset slot:
 *   Drop a transparent 64x84 sprite sheet (8 columns matching FARELL_FRAME_SPECS) at:
 *   public/assets/characters/farell/farell-spritesheet.png
 *   and set FARELL_USE_EXTERNAL_SHEET = true (or load in PreloadScene).
 * Until final pixel/illustrated sprites are added, generates a clean chibi integration
 * sheet faithful to reference: black hair, light-gray denim jacket, black tee, loose black pants.
 */
export const FARELL_SHEET_KEY = 'farell-sheet';
export const FARELL_EXTERNAL_SHEET_PATH = '/assets/characters/farell/farell-spritesheet.png';
export const FARELL_FRAME_WIDTH = 64;
export const FARELL_FRAME_HEIGHT = 84;
export const FARELL_ORIGIN_Y = 78 / 84;

export type FarellPoseKind =
  | 'idle'
  | 'walk'
  | 'turn'
  | 'sit'
  | 'talk'
  | 'happy'
  | 'highfive'
  | 'give_flower'
  | 'photo'
  | 'dance';

export interface FarellFrameSpec {
  dir: Direction4;
  pose: FarellPoseKind;
  step: number;
}

export const FARELL_FRAME_SPECS: FarellFrameSpec[] = [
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
  // turn (down, left, right)
  { dir: 'down', pose: 'turn', step: 0 },
  { dir: 'left', pose: 'turn', step: 0 },
  { dir: 'right', pose: 'turn', step: 0 },
  // sit (down, left, right x 2)
  { dir: 'down', pose: 'sit', step: 0 },
  { dir: 'down', pose: 'sit', step: 1 },
  { dir: 'left', pose: 'sit', step: 0 },
  { dir: 'left', pose: 'sit', step: 1 },
  { dir: 'right', pose: 'sit', step: 0 },
  { dir: 'right', pose: 'sit', step: 1 },
  // talk (4 dirs x 2)
  { dir: 'down', pose: 'talk', step: 0 },
  { dir: 'down', pose: 'talk', step: 1 },
  { dir: 'up', pose: 'talk', step: 0 },
  { dir: 'up', pose: 'talk', step: 1 },
  { dir: 'left', pose: 'talk', step: 0 },
  { dir: 'left', pose: 'talk', step: 1 },
  { dir: 'right', pose: 'talk', step: 0 },
  { dir: 'right', pose: 'talk', step: 1 },
  // happy (down, left, right x 2)
  { dir: 'down', pose: 'happy', step: 0 },
  { dir: 'down', pose: 'happy', step: 1 },
  { dir: 'left', pose: 'happy', step: 0 },
  { dir: 'left', pose: 'happy', step: 1 },
  { dir: 'right', pose: 'happy', step: 0 },
  { dir: 'right', pose: 'happy', step: 1 },
  // highfive (down, left, right x 3)
  { dir: 'down', pose: 'highfive', step: 0 },
  { dir: 'down', pose: 'highfive', step: 1 },
  { dir: 'down', pose: 'highfive', step: 2 },
  { dir: 'left', pose: 'highfive', step: 0 },
  { dir: 'left', pose: 'highfive', step: 1 },
  { dir: 'left', pose: 'highfive', step: 2 },
  { dir: 'right', pose: 'highfive', step: 0 },
  { dir: 'right', pose: 'highfive', step: 1 },
  { dir: 'right', pose: 'highfive', step: 2 },
  // give_flower (down, left, right x 3 — prepare, extend handoff, warm smile)
  { dir: 'down', pose: 'give_flower', step: 0 },
  { dir: 'down', pose: 'give_flower', step: 1 },
  { dir: 'down', pose: 'give_flower', step: 2 },
  { dir: 'left', pose: 'give_flower', step: 0 },
  { dir: 'left', pose: 'give_flower', step: 1 },
  { dir: 'left', pose: 'give_flower', step: 2 },
  { dir: 'right', pose: 'give_flower', step: 0 },
  { dir: 'right', pose: 'give_flower', step: 1 },
  { dir: 'right', pose: 'give_flower', step: 2 },
  // photo pose (3 — step in, embrace + lean to kiss cheek, hold kiss)
  { dir: 'down', pose: 'photo', step: 0 },
  { dir: 'down', pose: 'photo', step: 1 },
  { dir: 'down', pose: 'photo', step: 2 },
  // dance (4)
  { dir: 'down', pose: 'dance', step: 0 },
  { dir: 'down', pose: 'dance', step: 1 },
  { dir: 'down', pose: 'dance', step: 2 },
  { dir: 'down', pose: 'dance', step: 3 },
];

const FRAME_COLS = 8;

function findFarellRange(pose: FarellPoseKind, dir: Direction4): { start: number; end: number } {
  const indices: number[] = [];
  FARELL_FRAME_SPECS.forEach((spec, idx) => {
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
 * Ensures Farell's sprite sheet & animations are registered in Phaser.
 * If an external final sprite sheet with full frames is already loaded, reuses it automatically.
 */
export function ensureFarellSpriteSheet(scene: Phaser.Scene): void {
  const existing = scene.textures.exists(FARELL_SHEET_KEY)
    ? scene.textures.get(FARELL_SHEET_KEY)
    : null;
  if (existing && existing.frameTotal > FARELL_FRAME_SPECS.length) {
    registerFarellAnimations(scene);
    return;
  }

  if (existing) {
    scene.textures.remove(FARELL_SHEET_KEY);
  }
  const rawKey = `${FARELL_SHEET_KEY}-raw`;
  if (scene.textures.exists(rawKey)) {
    scene.textures.remove(rawKey);
  }

  const cols = FRAME_COLS;
  const rows = Math.ceil(FARELL_FRAME_SPECS.length / cols);
  const canvasTex = scene.textures.createCanvas(
    rawKey,
    cols * FARELL_FRAME_WIDTH,
    rows * FARELL_FRAME_HEIGHT,
  );
  if (!canvasTex) {
    return;
  }

  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, cols * FARELL_FRAME_WIDTH, rows * FARELL_FRAME_HEIGHT);

  FARELL_FRAME_SPECS.forEach((spec, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    drawFarellFrame(ctx, col * FARELL_FRAME_WIDTH, row * FARELL_FRAME_HEIGHT, spec);
  });

  canvasTex.refresh();

  scene.textures.addSpriteSheet(
    FARELL_SHEET_KEY,
    canvasTex.getSourceImage() as HTMLImageElement,
    {
      frameWidth: FARELL_FRAME_WIDTH,
      frameHeight: FARELL_FRAME_HEIGHT,
    },
  );

  registerFarellAnimations(scene);
}

function registerFarellAnimations(scene: Phaser.Scene): void {
  const defs: Array<{
    key: string;
    pose: FarellPoseKind;
    dir: Direction4;
    frameRate: number;
    repeat: number;
  }> = [
    { key: 'farell-idle-down', pose: 'idle', dir: 'down', frameRate: 2.2, repeat: -1 },
    { key: 'farell-idle-up', pose: 'idle', dir: 'up', frameRate: 2.2, repeat: -1 },
    { key: 'farell-idle-left', pose: 'idle', dir: 'left', frameRate: 2.2, repeat: -1 },
    { key: 'farell-idle-right', pose: 'idle', dir: 'right', frameRate: 2.2, repeat: -1 },

    { key: 'farell-walk-down', pose: 'walk', dir: 'down', frameRate: 8.5, repeat: -1 },
    { key: 'farell-walk-up', pose: 'walk', dir: 'up', frameRate: 8.5, repeat: -1 },
    { key: 'farell-walk-left', pose: 'walk', dir: 'left', frameRate: 8.5, repeat: -1 },
    { key: 'farell-walk-right', pose: 'walk', dir: 'right', frameRate: 8.5, repeat: -1 },

    { key: 'farell-turn-down', pose: 'turn', dir: 'down', frameRate: 6, repeat: 0 },
    { key: 'farell-turn-left', pose: 'turn', dir: 'left', frameRate: 6, repeat: 0 },
    { key: 'farell-turn-right', pose: 'turn', dir: 'right', frameRate: 6, repeat: 0 },

    { key: 'farell-sit-down', pose: 'sit', dir: 'down', frameRate: 2, repeat: -1 },
    { key: 'farell-sit-left', pose: 'sit', dir: 'left', frameRate: 2, repeat: -1 },
    { key: 'farell-sit-right', pose: 'sit', dir: 'right', frameRate: 2, repeat: -1 },

    { key: 'farell-talk-down', pose: 'talk', dir: 'down', frameRate: 4.5, repeat: -1 },
    { key: 'farell-talk-up', pose: 'talk', dir: 'up', frameRate: 4.5, repeat: -1 },
    { key: 'farell-talk-left', pose: 'talk', dir: 'left', frameRate: 4.5, repeat: -1 },
    { key: 'farell-talk-right', pose: 'talk', dir: 'right', frameRate: 4.5, repeat: -1 },

    { key: 'farell-happy-down', pose: 'happy', dir: 'down', frameRate: 5, repeat: 1 },
    { key: 'farell-happy-left', pose: 'happy', dir: 'left', frameRate: 5, repeat: 1 },
    { key: 'farell-happy-right', pose: 'happy', dir: 'right', frameRate: 5, repeat: 1 },

    { key: 'farell-highfive-down', pose: 'highfive', dir: 'down', frameRate: 5, repeat: 0 },
    { key: 'farell-highfive-left', pose: 'highfive', dir: 'left', frameRate: 5, repeat: 0 },
    { key: 'farell-highfive-right', pose: 'highfive', dir: 'right', frameRate: 5, repeat: 0 },

    { key: 'farell-give_flower-down', pose: 'give_flower', dir: 'down', frameRate: 4, repeat: 0 },
    { key: 'farell-give_flower-left', pose: 'give_flower', dir: 'left', frameRate: 4, repeat: 0 },
    { key: 'farell-give_flower-right', pose: 'give_flower', dir: 'right', frameRate: 4, repeat: 0 },

    { key: 'farell-photo-down', pose: 'photo', dir: 'down', frameRate: 4, repeat: 0 },
    { key: 'farell-dance-down', pose: 'dance', dir: 'down', frameRate: 6.5, repeat: -1 },
  ];

  for (const def of defs) {
    const range = findFarellRange(def.pose, def.dir);
    const frames = scene.anims.generateFrameNumbers(FARELL_SHEET_KEY, range);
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

function drawRounded(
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

function drawFarellFrame(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  spec: FarellFrameSpec,
): void {
  const cx = ox + FARELL_FRAME_WIDTH / 2;
  const footY = oy + 78;
  const isWalk = spec.pose === 'walk';
  const isSit = spec.pose === 'sit';
  const isDance = spec.pose === 'dance';
  const isHighFive = spec.pose === 'highfive';

  const breathY = (spec.pose === 'idle' || isSit || spec.pose === 'talk') && spec.step === 1 ? -1 : 0;
  const walkBob = isWalk && (spec.step === 0 || spec.step === 2) ? -1.5 : 0;
  const sitDropY = isSit ? 8 : 0;
  const danceBobY = isDance ? (spec.step % 2 === 1 ? -3 : 0.5) : 0;
  const hfJumpY = isHighFive && spec.step === 1 ? -3.5 : 0;
  const bodyOffsetY = breathY + walkBob + sitDropY + danceBobY + hfJumpY;
  const danceSwayX = isDance
    ? spec.step === 0
      ? -2
      : spec.step === 2
        ? 2
        : 0
    : spec.pose === 'photo'
      ? spec.step === 0
        ? -1.5
        : -4.2
      : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(73, 59, 89, 0.18)';
  ctx.beginPath();
  ctx.ellipse(cx, footY, isSit ? 14 : 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Loose black pants & shoes
  if (isSit) {
    ctx.fillStyle = '#1E2027';
    if (spec.dir === 'left' || spec.dir === 'right') {
      const f = spec.dir === 'right' ? 1 : -1;
      drawRounded(ctx, cx + (f > 0 ? -4 : -10), footY - 14, 14, 7.5, 3);
      ctx.fill();
      drawRounded(ctx, cx + f * 5 - 4, footY - 12, 8, 9, 3);
      ctx.fill();
      drawFarellShoe(ctx, cx + f * 6, footY - 5);
    } else {
      drawRounded(ctx, cx - 11, footY - 14, 9, 9, 3.5);
      ctx.fill();
      drawRounded(ctx, cx + 2, footY - 14, 9, 9, 3.5);
      ctx.fill();
      drawFarellShoe(ctx, cx - 6.5, footY - 7);
      drawFarellShoe(ctx, cx + 6.5, footY - 7);
    }
  } else {
    let leftLegX = -5.5;
    let rightLegX = 5.5;
    let leftLift = isHighFive && spec.step === 1 ? 3 : 0;
    let rightLift = isHighFive && spec.step === 1 ? 3 : 0;

    if (isWalk) {
      if (spec.dir === 'down' || spec.dir === 'up') {
        if (spec.step === 0) leftLift = 2.5;
        else if (spec.step === 2) rightLift = 2.5;
      } else {
        const stride = spec.step === 0 ? 3.2 : spec.step === 2 ? -3.2 : 0;
        leftLegX = -3.8 + stride;
        rightLegX = 3.8 - stride;
        if (spec.step === 0) leftLift = 1.8;
        if (spec.step === 2) rightLift = 1.8;
      }
    } else if (isDance) {
      if (spec.step === 0) leftLift = 2;
      if (spec.step === 2) rightLift = 2;
    }

    // Baggy/loose silhouette pants
    ctx.fillStyle = '#1E2027';
    drawRounded(ctx, cx + leftLegX - 4.4, footY - 20 - leftLift, 8.8, 15, 3.2);
    ctx.fill();
    drawRounded(ctx, cx + rightLegX - 4.4, footY - 20 - rightLift, 8.8, 15, 3.2);
    ctx.fill();

    drawFarellShoe(ctx, cx + leftLegX, footY - 6 - leftLift);
    drawFarellShoe(ctx, cx + rightLegX, footY - 6 - rightLift);
  }

  // Torso (black inner tee + light-gray denim jacket)
  const tx = cx + danceSwayX;
  const torsoY = footY - 39 + bodyOffsetY;

  // Black inner t-shirt
  ctx.fillStyle = '#22242B';
  drawRounded(ctx, tx - 9.5, torsoY, 19, 21, 5);
  ctx.fill();

  // Light-gray denim jacket (#B7C0CE / #CDD5E0 collar)
  ctx.fillStyle = '#B7C0CE';
  if (spec.dir === 'up') {
    drawRounded(ctx, tx - 12.5, torsoY - 1, 25, 22, 6);
    ctx.fill();
    ctx.strokeStyle = '#6D7688';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx - 11, torsoY + 6);
    ctx.lineTo(tx + 11, torsoY + 6);
    ctx.stroke();
  } else if (spec.dir === 'left' || spec.dir === 'right') {
    const f = spec.dir === 'right' ? 1 : -1;
    // Denim jacket torso in side profile + subtle front inner-tee peek at chest
    drawRounded(ctx, tx - 10.5, torsoY - 1, 21, 22, 5.5);
    ctx.fill();
    // Subtle front inner tee opening (narrower & tucked cleanly inside jacket collar)
    ctx.fillStyle = '#22242B';
    const teeX = f > 0 ? tx + 5.2 : tx - 9.2;
    drawRounded(ctx, teeX, torsoY + 2, 4, 17, 2);
    ctx.fill();
    // Jacket collar lapel highlight
    ctx.fillStyle = '#D5DCE6';
    drawRounded(ctx, f > 0 ? tx + 2.5 : tx - 5.5, torsoY - 0.5, 3, 7, 1.5);
    ctx.fill();
  } else {
    drawRounded(ctx, tx - 13.5, torsoY - 1, 8.5, 22, 4);
    ctx.fill();
    drawRounded(ctx, tx + 5, torsoY - 1, 8.5, 22, 4);
    ctx.fill();
    // Jacket collar highlights
    ctx.fillStyle = '#D5DCE6';
    ctx.fillRect(tx - 8.5, torsoY, 3, 7);
    ctx.fillRect(tx + 5.5, torsoY, 3, 7);
  }

  // Arms per contextual animation
  drawFarellArms(ctx, tx, torsoY, spec);

  // Head & small ears (visible because of clean two-block thin sides)
  const headY = torsoY - 14.5;
  ctx.fillStyle = '#F5CEB8';
  if (spec.dir !== 'left') {
    ctx.beginPath();
    ctx.arc(tx + 12.2, headY + 3.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (spec.dir !== 'right') {
    ctx.beginPath();
    ctx.arc(tx - 12.2, headY + 3.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#FFE0CC';
  ctx.beginPath();
  ctx.ellipse(tx, headY + 2.5, 12.2, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  const faceOffsetX =
    spec.dir === 'left'
      ? -3
      : spec.dir === 'right'
        ? 3
        : spec.pose === 'photo' && spec.step >= 1
          ? -3.5
          : 0;

  if (spec.dir !== 'up') {
    // Clean eyebrows visible above eyes since forehead is open
    ctx.strokeStyle = '#252730';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tx + faceOffsetX - 5.5, headY - 0.6);
    ctx.lineTo(tx + faceOffsetX - 2, headY - 1.1);
    ctx.moveTo(tx + faceOffsetX + 2, headY - 1.1);
    ctx.lineTo(tx + faceOffsetX + 5.5, headY - 0.6);
    ctx.stroke();

    // Soft blush
    ctx.fillStyle = 'rgba(255, 166, 193, 0.55)';
    ctx.beginPath();
    ctx.arc(tx + faceOffsetX - 6, headY + 5.5, 2.1, 0, Math.PI * 2);
    ctx.arc(tx + faceOffsetX + 6, headY + 5.5, 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & mouth
    ctx.strokeStyle = '#332C44';
    ctx.fillStyle = '#332C44';
    ctx.lineWidth = 1.6;
    if (spec.pose === 'photo' && spec.step >= 1) {
      // Sweet closed eyes + kiss lips leaning left toward Dirra's cheek
      ctx.beginPath();
      ctx.arc(tx + faceOffsetX - 3.6, headY + 3, 2.1, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx + faceOffsetX + 3.6, headY + 3, 2.1, Math.PI, 0);
      ctx.stroke();
      // Cute kiss pucker directed slightly left
      ctx.fillStyle = '#E8739A';
      ctx.beginPath();
      ctx.arc(tx + faceOffsetX - 2.2, headY + 6.1, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#332C44';
    } else if (
      spec.pose === 'happy' ||
      spec.pose === 'photo' ||
      spec.pose === 'dance' ||
      (spec.pose === 'highfive' && spec.step >= 1) ||
      (spec.pose === 'give_flower' && spec.step >= 1)
    ) {
      ctx.beginPath();
      ctx.arc(tx + faceOffsetX - 3.6, headY + 3, 2.1, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx + faceOffsetX + 3.6, headY + 3, 2.1, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx + faceOffsetX, headY + 5.5, 2.6, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else if (spec.pose === 'talk' && spec.step === 1) {
      ctx.beginPath();
      ctx.arc(tx + faceOffsetX - 3.6, headY + 2.5, 1.8, 0, Math.PI * 2);
      ctx.arc(tx + faceOffsetX + 3.6, headY + 2.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(tx + faceOffsetX, headY + 6.5, 2.1, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(tx + faceOffsetX - 3.6, headY + 2.5, 1.8, 0, Math.PI * 2);
      ctx.arc(tx + faceOffsetX + 3.6, headY + 2.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tx + faceOffsetX, headY + 5.5, 2.4, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }

  // Korean two-block hair: thin tapered sides + slicked-back lifted quiff + 2 front comma strands
  drawFarellKoreanHair(ctx, tx, headY, spec.dir);
}

function drawFarellKoreanHair(
  ctx: CanvasRenderingContext2D,
  tx: number,
  headY: number,
  dir: Direction4,
): void {
  if (dir === 'up') {
    // Tapered thin nape + volumetric slicked-back crown
    ctx.fillStyle = '#2B2E38';
    drawRounded(ctx, tx - 10, headY + 2, 20, 11, 4);
    ctx.fill();

    ctx.fillStyle = '#1B1D24';
    ctx.beginPath();
    ctx.ellipse(tx, headY - 3, 12.6, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swept-back shine arcs
    ctx.strokeStyle = '#363A47';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tx - 5, headY - 9);
    ctx.quadraticCurveTo(tx, headY - 12, tx + 5, headY - 9);
    ctx.moveTo(tx - 6, headY - 4);
    ctx.quadraticCurveTo(tx, headY - 7, tx + 6, headY - 4);
    ctx.stroke();
    return;
  }

  if (dir === 'left' || dir === 'right') {
    const f = dir === 'right' ? 1 : -1;

    // Close-trimmed faded side & nape strictly behind the face (never covering eyes/cheek)
    ctx.fillStyle = '#2D303A';
    ctx.beginPath();
    ctx.ellipse(tx - f * 7.8, headY - 1, 4.6, 8.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Slicked-back lifted quiff (jambul) sweeping backward cleanly above the forehead
    ctx.fillStyle = '#1B1D24';
    ctx.beginPath();
    ctx.moveTo(tx + f * 7.5, headY - 7.5);
    ctx.quadraticCurveTo(tx + f * 11.5, headY - 15.5, tx + f * 1, headY - 16.5);
    ctx.quadraticCurveTo(tx - f * 10, headY - 16, tx - f * 12.2, headY - 5);
    ctx.quadraticCurveTo(tx - f * 10.5, headY - 1, tx - f * 7, headY - 5.5);
    ctx.quadraticCurveTo(tx + f * 0.5, headY - 9, tx + f * 7.5, headY - 7.5);
    ctx.closePath();
    ctx.fill();

    // One visible wispy comma strand gently framing the front temple without blocking the eye
    ctx.strokeStyle = '#1B1D24';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx + f * 6.8, headY - 9.2);
    ctx.quadraticCurveTo(tx + f * 11.2, headY - 5.5, tx + f * 9.2, headY - 1.5);
    ctx.stroke();

    // Sleek pomade comb highlight
    ctx.strokeStyle = '#383C4A';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tx + f * 4, headY - 12.5);
    ctx.quadraticCurveTo(tx - f * 3, headY - 14.2, tx - f * 8, headY - 10);
    ctx.stroke();
    return;
  }

  // Front view (down): clean thin sides + slicked-back lifted jambul + 2 wispy strands left & right
  // Subtle close-cropped temples
  ctx.fillStyle = '#2B2E38';
  drawRounded(ctx, tx - 11.8, headY - 6, 2.2, 8.5, 1);
  ctx.fill();
  drawRounded(ctx, tx + 9.6, headY - 6, 2.2, 8.5, 1);
  ctx.fill();

  // Main lifted slicked-back crown & jambul (forehead remains cleanly open)
  ctx.fillStyle = '#1B1D24';
  ctx.beginPath();
  ctx.moveTo(tx - 11.2, headY - 4.5);
  ctx.quadraticCurveTo(tx - 12, headY - 14.5, tx - 4.5, headY - 16.5);
  ctx.quadraticCurveTo(tx + 0.5, headY - 18.2, tx + 5.5, headY - 16);
  ctx.quadraticCurveTo(tx + 12, headY - 14, tx + 11.2, headY - 4.5);
  ctx.quadraticCurveTo(tx + 7, headY - 8.5, tx + 1.5, headY - 7.5);
  ctx.quadraticCurveTo(tx - 1.5, headY - 9.2, tx - 5, headY - 7.5);
  ctx.quadraticCurveTo(tx - 8.5, headY - 8.5, tx - 11.2, headY - 4.5);
  ctx.closePath();
  ctx.fill();

  // Slicked-back comb lines on top quiff
  ctx.strokeStyle = '#383D4C';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tx - 3.5, headY - 10.5);
  ctx.quadraticCurveTo(tx - 1.5, headY - 14.2, tx + 1, headY - 15);
  ctx.moveTo(tx + 1.5, headY - 10);
  ctx.quadraticCurveTo(tx + 3.5, headY - 13.5, tx + 5.5, headY - 14);
  ctx.stroke();

  // Two distinct front wispy strands (dua helai kanan & kiri di dahi)
  ctx.strokeStyle = '#1B1D24';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  // Left strand
  ctx.beginPath();
  ctx.moveTo(tx - 5.2, headY - 8.2);
  ctx.quadraticCurveTo(tx - 7.8, headY - 4.2, tx - 4.8, headY - 0.8);
  ctx.stroke();
  // Right strand
  ctx.beginPath();
  ctx.moveTo(tx + 5.2, headY - 8.2);
  ctx.quadraticCurveTo(tx + 7.8, headY - 4.2, tx + 4.8, headY - 0.8);
  ctx.stroke();
}

function drawFarellShoe(ctx: CanvasRenderingContext2D, centerX: number, topY: number): void {
  ctx.fillStyle = '#ECEFF4';
  drawRounded(ctx, centerX - 4.2, topY, 8.4, 6, 2.8);
  ctx.fill();
  ctx.fillStyle = '#3B4252';
  drawRounded(ctx, centerX - 4.2, topY + 3.8, 8.4, 2.2, 1.5);
  ctx.fill();
}

function drawFarellArms(
  ctx: CanvasRenderingContext2D,
  tx: number,
  torsoY: number,
  spec: FarellFrameSpec,
): void {
  const isWalk = spec.pose === 'walk';
  const swing = isWalk ? (spec.step === 0 ? 2.2 : spec.step === 2 ? -2.2 : 0) : 0;

  ctx.fillStyle = '#B7C0CE';

  if (spec.pose === 'sit') {
    drawRounded(ctx, tx - 14, torsoY + 4, 5, 11, 2.5);
    ctx.fill();
    drawRounded(ctx, tx + 9, torsoY + 4, 5, 11, 2.5);
    ctx.fill();
    return;
  }

  if (spec.pose === 'highfive') {
    const raiseY = spec.step === 1 ? -12 : spec.step === 2 ? -6 : -2;
    if (spec.dir === 'left') {
      drawRounded(ctx, tx + 2, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRounded(ctx, tx - 14, torsoY + raiseY, 12, 5.5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE0CC';
      ctx.beginPath();
      ctx.arc(tx - 15, torsoY + raiseY + 2, 2.7, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.dir === 'right') {
      drawRounded(ctx, tx - 7, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRounded(ctx, tx + 2, torsoY + raiseY, 12, 5.5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE0CC';
      ctx.beginPath();
      ctx.arc(tx + 15, torsoY + raiseY + 2, 2.7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawRounded(ctx, tx - 15, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRounded(ctx, tx + 9.5, torsoY + raiseY, 5.5, 13, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE0CC';
      ctx.beginPath();
      ctx.arc(tx + 12.2, torsoY + raiseY - 1, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (spec.pose === 'give_flower') {
    const reach = spec.step === 0 ? 5 : spec.step === 1 ? 14 : 9;
    if (spec.dir === 'left') {
      drawRounded(ctx, tx + 2, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRounded(ctx, tx - reach, torsoY + 4, reach - 1, 5.2, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE0CC';
      ctx.beginPath();
      ctx.arc(tx - reach - 1, torsoY + 6.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.dir === 'right') {
      drawRounded(ctx, tx - 7, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRounded(ctx, tx + 2, torsoY + 4, reach - 1, 5.2, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE0CC';
      ctx.beginPath();
      ctx.arc(tx + reach + 2, torsoY + 6.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawRounded(ctx, tx - 14.5, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      drawRounded(ctx, tx + 8, torsoY + 5, 6.5, 11, 2.5);
      ctx.fill();
      ctx.fillStyle = '#FFE0CC';
      ctx.beginPath();
      ctx.arc(tx + 11.2, torsoY + 15.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (spec.pose === 'photo') {
    const reach = spec.step === 0 ? 12 : 21;
    // Left denim arm reaching across left to embrace Dirra (merangkul)
    drawRounded(ctx, tx - reach, torsoY + 1, reach - 3, 5.4, 2.5);
    ctx.fill();
    // Right arm tucked gently by side
    drawRounded(ctx, tx + 10, torsoY + 3, 5, 11, 2.5);
    ctx.fill();
    return;
  }

  if (spec.pose === 'dance') {
    const leftLift = spec.step === 0 || spec.step === 1 ? -5 : 2;
    const rightLift = spec.step === 2 || spec.step === 3 ? -5 : 2;
    drawRounded(ctx, tx - 15.5, torsoY + leftLift, 5.5, 12, 2.5);
    ctx.fill();
    drawRounded(ctx, tx + 10, torsoY + rightLift, 5.5, 12, 2.5);
    ctx.fill();
    return;
  }

  if (spec.pose === 'happy') {
    const lift = spec.step === 1 ? -7 : -4;
    drawRounded(ctx, tx - 16, torsoY + lift, 5.5, 12.5, 2.5);
    ctx.fill();
    drawRounded(ctx, tx + 10.5, torsoY + lift, 5.5, 12.5, 2.5);
    ctx.fill();
    return;
  }

  if (spec.pose === 'talk') {
    const gesture = spec.step === 1 ? -2 : 2;
    drawRounded(ctx, tx - 15, torsoY + 2, 5.5, 11, 2.5);
    ctx.fill();
    drawRounded(ctx, tx + 9.5, torsoY + gesture, 6, 11, 2.5);
    ctx.fill();
    return;
  }

  if (spec.dir === 'down' || spec.dir === 'up') {
    drawRounded(ctx, tx - 15.5, torsoY + 2 + swing, 5.5, 12, 2.5);
    ctx.fill();
    drawRounded(ctx, tx + 10, torsoY + 2 - swing, 5.5, 12, 2.5);
    ctx.fill();
  } else {
    const sx = spec.dir === 'left' ? tx - 4 : tx - 2;
    drawRounded(ctx, sx, torsoY + 3 + swing, 6, 12, 3);
    ctx.fill();
  }
}
