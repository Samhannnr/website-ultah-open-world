import Phaser from 'phaser';

export type AnimalSpecies =
  | 'rabbit'
  | 'cat'
  | 'duck'
  | 'deer'
  | 'squirrel'
  | 'bird'
  | 'butterfly'
  | 'hamster'
  | 'fish';

export const ANIMAL_FRAME_SIZE = 56;
export const ANIMAL_ORIGIN_Y = 48 / 56;

const SPECIES_ANIM_CONFIG: Record<
  AnimalSpecies,
  Array<{ state: string; frames: number[]; frameRate: number; repeat: number }>
> = {
  rabbit: [
    { state: 'idle', frames: [0, 1], frameRate: 3, repeat: -1 },
    { state: 'hop', frames: [2, 3], frameRate: 7, repeat: -1 },
    { state: 'run', frames: [2, 3], frameRate: 10, repeat: -1 },
    { state: 'hide', frames: [4, 4], frameRate: 2, repeat: -1 },
  ],
  cat: [
    { state: 'idle', frames: [0, 1], frameRate: 2.5, repeat: -1 },
    { state: 'walk', frames: [2, 3], frameRate: 6.5, repeat: -1 },
    { state: 'sit', frames: [4, 4], frameRate: 2, repeat: -1 },
    { state: 'sleep', frames: [5, 5], frameRate: 1.5, repeat: -1 },
    { state: 'stretch', frames: [6, 7], frameRate: 3, repeat: 0 },
  ],
  duck: [
    { state: 'idle', frames: [0, 1], frameRate: 2.5, repeat: -1 },
    { state: 'walk', frames: [2, 3], frameRate: 6, repeat: -1 },
    { state: 'swim', frames: [4, 5], frameRate: 4.5, repeat: -1 },
    { state: 'flap', frames: [6, 7], frameRate: 8, repeat: 2 },
  ],
  deer: [
    { state: 'idle', frames: [0, 1], frameRate: 2, repeat: -1 },
    { state: 'walk', frames: [2, 3], frameRate: 6, repeat: -1 },
    { state: 'look', frames: [4, 5], frameRate: 2, repeat: 0 },
    { state: 'jump', frames: [6, 7], frameRate: 6, repeat: 0 },
  ],
  squirrel: [
    { state: 'idle', frames: [0, 1], frameRate: 3, repeat: -1 },
    { state: 'run', frames: [2, 3], frameRate: 9, repeat: -1 },
    { state: 'climb', frames: [4, 5], frameRate: 6, repeat: -1 },
    { state: 'acorn', frames: [6, 7], frameRate: 3.5, repeat: 1 },
  ],
  bird: [
    { state: 'perch', frames: [0, 1], frameRate: 3, repeat: -1 },
    { state: 'hop', frames: [2, 0], frameRate: 6, repeat: 1 },
    { state: 'flap', frames: [3, 4], frameRate: 9, repeat: 2 },
    { state: 'fly', frames: [3, 4], frameRate: 10, repeat: -1 },
  ],
  butterfly: [
    { state: 'fly', frames: [0, 1, 2, 1], frameRate: 10, repeat: -1 },
    { state: 'hover', frames: [0, 1], frameRate: 6, repeat: -1 },
  ],
  hamster: [
    { state: 'idle', frames: [0, 1], frameRate: 3, repeat: -1 },
    { state: 'walk', frames: [2, 3], frameRate: 7, repeat: -1 },
    { state: 'roll', frames: [4, 5, 6, 7], frameRate: 10, repeat: 1 },
  ],
  fish: [
    { state: 'swim', frames: [0, 1], frameRate: 5, repeat: -1 },
    { state: 'surface', frames: [2, 3], frameRate: 5, repeat: 1 },
  ],
};

/**
 * Generates transparent kawaii sprite sheets and Phaser animations for all 9 animal species.
 */
export function ensureAnimalSpriteSheets(scene: Phaser.Scene): void {
  const speciesList = Object.keys(SPECIES_ANIM_CONFIG) as AnimalSpecies[];
  for (const species of speciesList) {
    const sheetKey = `animal-${species}`;
    if (scene.textures.exists(sheetKey)) {
      registerAnimalAnimations(scene, species, sheetKey);
      continue;
    }

    const frameCount = 8;
    const canvasTex = scene.textures.createCanvas(
      `${sheetKey}-raw`,
      frameCount * ANIMAL_FRAME_SIZE,
      ANIMAL_FRAME_SIZE,
    );
    if (!canvasTex) {
      continue;
    }

    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, frameCount * ANIMAL_FRAME_SIZE, ANIMAL_FRAME_SIZE);

    for (let f = 0; f < frameCount; f += 1) {
      drawAnimalFrame(ctx, f * ANIMAL_FRAME_SIZE, 0, species, f);
    }

    canvasTex.refresh();
    scene.textures.addSpriteSheet(sheetKey, canvasTex.getSourceImage() as HTMLImageElement, {
      frameWidth: ANIMAL_FRAME_SIZE,
      frameHeight: ANIMAL_FRAME_SIZE,
    });

    registerAnimalAnimations(scene, species, sheetKey);
  }
}

function registerAnimalAnimations(
  scene: Phaser.Scene,
  species: AnimalSpecies,
  sheetKey: string,
): void {
  for (const anim of SPECIES_ANIM_CONFIG[species]) {
    const animKey = `${sheetKey}-${anim.state}`;
    if (!scene.anims.exists(animKey)) {
      scene.anims.create({
        key: animKey,
        frames: anim.frames.map((frame) => ({ key: sheetKey, frame })),
        frameRate: anim.frameRate,
        repeat: anim.repeat,
      });
    }
  }
}

function drawShadow(ctx: CanvasRenderingContext2D, cx: number, footY: number, rx = 10): void {
  ctx.fillStyle = 'rgba(73, 59, 89, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, footY, rx, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawEyesAndBlush(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  spread = 4,
  sleeping = false,
): void {
  ctx.fillStyle = 'rgba(255, 166, 193, 0.72)';
  ctx.beginPath();
  ctx.arc(x - spread - 2, y + 2, 1.8, 0, Math.PI * 2);
  ctx.arc(x + spread + 2, y + 2, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#493B59';
  ctx.strokeStyle = '#493B59';
  ctx.lineWidth = 1.4;
  if (sleeping) {
    ctx.beginPath();
    ctx.arc(x - spread, y, 2, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + spread, y, 2, 0.1, Math.PI - 0.1);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x - spread, y, 1.5, 0, Math.PI * 2);
    ctx.arc(x + spread, y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAnimalFrame(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  species: AnimalSpecies,
  frame: number,
): void {
  const cx = ox + ANIMAL_FRAME_SIZE / 2;
  const footY = oy + 48;

  switch (species) {
    case 'rabbit': {
      const hopY = frame === 2 ? -6 : frame === 3 ? -3 : 0;
      const hideDuck = frame === 4 ? 4 : 0;
      const earTilt = frame === 1 ? 2 : 0;
      drawShadow(ctx, cx, footY, 10);

      // Ears
      ctx.fillStyle = '#FFF8ED';
      ctx.strokeStyle = '#E6D6C8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx - 4 - earTilt * 0.4, footY - 24 + hopY + hideDuck, 3.2, 8, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 4 + earTilt * 0.4, footY - 24 + hopY + hideDuck, 3.2, 8, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pink inner ears
      ctx.fillStyle = '#FFD6E7';
      ctx.beginPath();
      ctx.ellipse(cx - 4 - earTilt * 0.4, footY - 24 + hopY + hideDuck, 1.6, 5, -0.15, 0, Math.PI * 2);
      ctx.ellipse(cx + 4 + earTilt * 0.4, footY - 24 + hopY + hideDuck, 1.6, 5, 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy body + head
      ctx.fillStyle = '#FFF8ED';
      ctx.beginPath();
      ctx.ellipse(cx, footY - 8 + hopY + hideDuck, 9, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, footY - 16 + hopY + hideDuck, 7.5, 0, Math.PI * 2);
      ctx.fill();
      drawEyesAndBlush(ctx, cx, footY - 16 + hopY + hideDuck, 3.2);
      break;
    }

    case 'cat': {
      drawShadow(ctx, cx, footY, 11);
      if (frame === 5) {
        // Curled sleeping cream-peach kitty
        ctx.fillStyle = '#FCE1C8';
        ctx.beginPath();
        ctx.ellipse(cx, footY - 7, 11, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx - 4, footY - 9, 6.5, 0, Math.PI * 2);
        ctx.fill();
        // Ears
        ctx.beginPath();
        ctx.moveTo(cx - 9, footY - 13);
        ctx.lineTo(cx - 7, footY - 19);
        ctx.lineTo(cx - 4, footY - 14);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - 2, footY - 14);
        ctx.lineTo(cx + 1, footY - 19);
        ctx.lineTo(cx + 2, footY - 13);
        ctx.fill();
        drawEyesAndBlush(ctx, cx - 4, footY - 9, 2.5, true);
        break;
      }

      const stretch = frame === 6 || frame === 7 ? 3 : 0;
      const walkBob = frame === 2 ? -2 : frame === 3 ? -1 : 0;
      const sitDrop = frame === 4 ? 2 : 0;
      const tailWave = frame % 2 === 0 ? -3 : 3;

      // Tail
      ctx.strokeStyle = '#F2B893';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + 8 + stretch, footY - 8 + walkBob);
      ctx.quadraticCurveTo(cx + 15 + stretch, footY - 15 + tailWave, cx + 13 + stretch, footY - 21 + tailWave);
      ctx.stroke();

      // Body
      ctx.fillStyle = '#FCE1C8';
      ctx.beginPath();
      ctx.ellipse(cx + stretch * 0.5, footY - 8 + walkBob + sitDrop * 0.5, 9 + stretch, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Little paws
      ctx.fillStyle = '#FFF8ED';
      ctx.beginPath();
      ctx.arc(cx - 5, footY - 2 + (frame === 2 ? -1.5 : 0), 2.5, 0, Math.PI * 2);
      ctx.arc(cx + 4, footY - 2 + (frame === 3 ? -1.5 : 0), 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Head
      const hx = cx - 2;
      const hy = footY - 17 + walkBob + sitDrop;
      ctx.fillStyle = '#FCE1C8';
      ctx.beginPath();
      ctx.arc(hx, hy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      // Kitty ears
      ctx.beginPath();
      ctx.moveTo(hx - 7, hy - 3);
      ctx.lineTo(hx - 6, hy - 11);
      ctx.lineTo(hx - 1, hy - 6);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx + 1, hy - 6);
      ctx.lineTo(hx + 6, hy - 11);
      ctx.lineTo(hx + 7, hy - 3);
      ctx.fill();
      drawEyesAndBlush(ctx, hx, hy, 3, frame === 7);
      break;
    }

    case 'duck': {
      const isSwim = frame === 4 || frame === 5;
      const flap = frame === 6 || frame === 7;
      const bob = frame % 2 === 1 ? -1.5 : 0;
      if (!isSwim) {
        drawShadow(ctx, cx, footY, 9);
      } else {
        // Water ripple ring
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(cx, footY - 3, 12 + (frame === 5 ? 2 : 0), 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Feet when on land
      if (!isSwim) {
        ctx.fillStyle = '#F7A965';
        ctx.fillRect(cx - 5, footY - 5 + (frame === 2 ? -2 : 0), 3, 4);
        ctx.fillRect(cx + 2, footY - 5 + (frame === 3 ? -2 : 0), 3, 4);
      }

      // White/cream duck body
      ctx.fillStyle = '#FFF8ED';
      ctx.beginPath();
      ctx.ellipse(cx, footY - 9 + bob, 9.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wing
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath();
      ctx.ellipse(cx + 2, footY - (flap ? 14 : 9) + bob, 5, flap ? 6 : 3.5, flap ? -0.5 : 0, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.fillStyle = '#FFF8ED';
      ctx.beginPath();
      ctx.arc(cx - 4, footY - 17 + bob, 6.2, 0, Math.PI * 2);
      ctx.fill();

      // Cute orange bill
      ctx.fillStyle = '#F7A965';
      ctx.beginPath();
      ctx.ellipse(cx - 10, footY - 16 + bob, 3.5, 2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#493B59';
      ctx.beginPath();
      ctx.arc(cx - 5.5, footY - 18 + bob, 1.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'deer': {
      const jumpY = frame === 6 ? -8 : frame === 7 ? -4 : 0;
      const walkStep = frame === 2 ? 2.5 : frame === 3 ? -2.5 : 0;
      const lookX = frame === 4 ? -3 : frame === 5 ? 3 : 0;
      drawShadow(ctx, cx, footY, 13);

      // Slender legs
      ctx.fillStyle = '#C69774';
      ctx.fillRect(cx - 7 + walkStep * 0.5, footY - 13 + jumpY, 3, 12);
      ctx.fillRect(cx - 2 - walkStep * 0.5, footY - 13 + jumpY, 3, 12);
      ctx.fillRect(cx + 3 + walkStep * 0.5, footY - 13 + jumpY, 3, 12);
      ctx.fillRect(cx + 7 - walkStep * 0.5, footY - 13 + jumpY, 3, 12);

      // Caramel pastel fawn body
      ctx.fillStyle = '#DDA982';
      ctx.beginPath();
      ctx.ellipse(cx + 1, footY - 17 + jumpY, 12, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute white fawn spots
      ctx.fillStyle = '#FFF8ED';
      ctx.beginPath();
      ctx.arc(cx + 2, footY - 19 + jumpY, 1.8, 0, Math.PI * 2);
      ctx.arc(cx + 6, footY - 17 + jumpY, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Neck & head
      ctx.fillStyle = '#DDA982';
      ctx.fillRect(cx - 9, footY - 29 + jumpY, 5.5, 13);
      const hx = cx - 8 + lookX * 0.5;
      const hy = footY - 30 + jumpY;
      ctx.beginPath();
      ctx.arc(hx, hy, 7, 0, Math.PI * 2);
      ctx.fill();

      // Little antlers & ears
      ctx.strokeStyle = '#9B6B47';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(hx - 3, hy - 6);
      ctx.lineTo(hx - 6, hy - 14);
      ctx.moveTo(hx + 3, hy - 6);
      ctx.lineTo(hx + 6, hy - 14);
      ctx.stroke();

      drawEyesAndBlush(ctx, hx, hy, 3);
      break;
    }

    case 'squirrel': {
      const climbOffset = frame === 4 ? -4 : frame === 5 ? -8 : 0;
      const bob = frame === 2 ? -2.5 : frame === 3 ? -1 : 0;
      drawShadow(ctx, cx, footY, 9);

      // Big fluffy curled tail
      ctx.fillStyle = '#D98E5F';
      ctx.beginPath();
      ctx.ellipse(cx + 8, footY - 14 + bob + climbOffset, 6.5, 10, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ECC19C';
      ctx.beginPath();
      ctx.ellipse(cx + 8, footY - 13 + bob + climbOffset, 3.5, 6.5, 0.35, 0, Math.PI * 2);
      ctx.fill();

      // Body & head
      ctx.fillStyle = '#D98E5F';
      ctx.beginPath();
      ctx.ellipse(cx - 1, footY - 8 + bob + climbOffset, 7.5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx - 2, footY - 16 + bob + climbOffset, 6, 0, Math.PI * 2);
      ctx.fill();
      // Ears
      ctx.beginPath();
      ctx.arc(cx - 5, footY - 22 + bob + climbOffset, 2.2, 0, Math.PI * 2);
      ctx.arc(cx + 1, footY - 22 + bob + climbOffset, 2.2, 0, Math.PI * 2);
      ctx.fill();

      drawEyesAndBlush(ctx, cx - 2, footY - 16 + bob + climbOffset, 2.5);

      // Acorn in paws when collecting
      if (frame === 6 || frame === 7) {
        ctx.fillStyle = '#A86E44';
        ctx.beginPath();
        ctx.arc(cx - 7, footY - 10 + (frame === 7 ? -2 : 0), 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6B462B';
        ctx.fillRect(cx - 10, footY - 13 + (frame === 7 ? -2 : 0), 6, 2.5);
      }
      break;
    }

    case 'bird': {
      const flying = frame === 3 || frame === 4;
      const hopY = frame === 2 ? -5 : flying ? -10 : 0;
      if (!flying) {
        drawShadow(ctx, cx, footY, 7);
      }

      // Little pastel bluebird
      ctx.fillStyle = '#9ED5FA';
      ctx.beginPath();
      ctx.ellipse(cx, footY - 8 + hopY, 7.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cream belly
      ctx.fillStyle = '#FFF8ED';
      ctx.beginPath();
      ctx.ellipse(cx - 1, footY - 7 + hopY, 4.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flapping wing
      ctx.fillStyle = '#75BDF0';
      ctx.beginPath();
      if (frame === 3) {
        ctx.ellipse(cx + 2, footY - 15 + hopY, 6, 3.5, -0.5, 0, Math.PI * 2);
      } else if (frame === 4) {
        ctx.ellipse(cx + 2, footY - 5 + hopY, 6, 3.5, 0.4, 0, Math.PI * 2);
      } else {
        ctx.ellipse(cx + 2, footY - 8 + hopY, 4.5, 3, 0, 0, Math.PI * 2);
      }
      ctx.fill();

      // Beak & eye
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath();
      ctx.moveTo(cx - 7, footY - 9 + hopY);
      ctx.lineTo(cx - 11, footY - 8 + hopY);
      ctx.lineTo(cx - 7, footY - 6 + hopY);
      ctx.fill();

      ctx.fillStyle = '#493B59';
      ctx.beginPath();
      ctx.arc(cx - 3.5, footY - 10 + hopY, 1.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'butterfly': {
      const wingScale = frame === 0 ? 1 : frame === 1 ? 0.65 : 0.25;
      const hoverY = frame === 1 ? -1 : 0;
      const cy = footY - 18 + hoverY;

      // Left & right pastel wings
      ctx.fillStyle = '#FFD6E7';
      ctx.strokeStyle = '#F49AC1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx - 6 * wingScale, cy - 3, 6.5 * wingScale, 5, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#DCD6FF';
      ctx.beginPath();
      ctx.ellipse(cx + 6 * wingScale, cy - 3, 6.5 * wingScale, 5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath();
      ctx.ellipse(cx - 4.5 * wingScale, cy + 3, 4.5 * wingScale, 3.8, 0.3, 0, Math.PI * 2);
      ctx.ellipse(cx + 4.5 * wingScale, cy + 3, 4.5 * wingScale, 3.8, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Tiny plum body
      ctx.fillStyle = '#493B59';
      ctx.fillRect(cx - 1, cy - 5, 2, 10);
      break;
    }

    case 'hamster': {
      drawShadow(ctx, cx, footY, 8);
      if (frame >= 4) {
        // Playful rolling ball!
        ctx.save();
        ctx.translate(cx, footY - 9);
        ctx.rotate(((frame - 4) * Math.PI) / 2);
        ctx.fillStyle = '#F7D2A8';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF8ED';
        ctx.beginPath();
        ctx.arc(0, 3, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      const bob = frame === 2 ? -1.5 : frame === 3 ? -0.5 : 0;
      ctx.fillStyle = '#F7D2A8';
      ctx.beginPath();
      ctx.ellipse(cx, footY - 8 + bob, 8.5, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF8ED';
      ctx.beginPath();
      ctx.ellipse(cx, footY - 6 + bob, 5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Round ears
      ctx.fillStyle = '#E8B888';
      ctx.beginPath();
      ctx.arc(cx - 5, footY - 14 + bob, 2.5, 0, Math.PI * 2);
      ctx.arc(cx + 5, footY - 14 + bob, 2.5, 0, Math.PI * 2);
      ctx.fill();
      drawEyesAndBlush(ctx, cx, footY - 10 + bob, 3);
      break;
    }

    case 'fish': {
      const wag = frame % 2 === 0 ? -2 : 2;
      const surfaceOffset = frame >= 2 ? -3 : 0;
      const cy = footY - 10 + surfaceOffset;

      // Water surface ripple
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, footY - 6, frame >= 2 ? 12 : 8, 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Peach-pink koi fish body
      ctx.fillStyle = '#FFB6C9';
      ctx.beginPath();
      ctx.ellipse(cx - 1, cy, 7.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tail fin
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath();
      ctx.moveTo(cx + 6, cy);
      ctx.lineTo(cx + 12, cy - 4 + wag);
      ctx.lineTo(cx + 12, cy + 4 + wag);
      ctx.closePath();
      ctx.fill();

      // Cute eye
      ctx.fillStyle = '#493B59';
      ctx.beginPath();
      ctx.arc(cx - 5, cy - 1, 1.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
}
