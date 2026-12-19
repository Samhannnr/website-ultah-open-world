import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_ASSETS = path.join(ROOT_DIR, 'public', 'assets');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

/**
 * Self-contained HTML page executed inside headless Microsoft Edge to render
 * crisp anti-aliased, transparent RGBA PNG sprite sheets and environment/prop assets.
 */
const RENDERER_HTML = `<!doctype html>
<html>
<head><meta charset="utf-8"></head>
<body>
<script>
(function() {
  const outputs = {};

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    return { c, ctx };
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.closePath();
  }

  function save(relPath, canvas) {
    outputs[relPath] = canvas.toDataURL('image/png');
  }

  // =========================================================
  // 1. DIRRA SPRITE SHEET (4 cols x 9 rows, 64x84 per frame)
  // =========================================================
  function generateDirraSheet() {
    const FW = 64, FH = 84;
    const specs = [
      // 0..3: idle down, up
      { dir: 'down', pose: 'idle', step: 0 },
      { dir: 'down', pose: 'idle', step: 1 },
      { dir: 'up', pose: 'idle', step: 0 },
      { dir: 'up', pose: 'idle', step: 1 },
      // 4..7: idle left, right
      { dir: 'left', pose: 'idle', step: 0 },
      { dir: 'left', pose: 'idle', step: 1 },
      { dir: 'right', pose: 'idle', step: 0 },
      { dir: 'right', pose: 'idle', step: 1 },
      // 8..11: walk down
      { dir: 'down', pose: 'walk', step: 0 },
      { dir: 'down', pose: 'walk', step: 1 },
      { dir: 'down', pose: 'walk', step: 2 },
      { dir: 'down', pose: 'walk', step: 3 },
      // 12..15: walk up
      { dir: 'up', pose: 'walk', step: 0 },
      { dir: 'up', pose: 'walk', step: 1 },
      { dir: 'up', pose: 'walk', step: 2 },
      { dir: 'up', pose: 'walk', step: 3 },
      // 16..19: walk left
      { dir: 'left', pose: 'walk', step: 0 },
      { dir: 'left', pose: 'walk', step: 1 },
      { dir: 'left', pose: 'walk', step: 2 },
      { dir: 'left', pose: 'walk', step: 3 },
      // 20..23: walk right
      { dir: 'right', pose: 'walk', step: 0 },
      { dir: 'right', pose: 'walk', step: 1 },
      { dir: 'right', pose: 'walk', step: 2 },
      { dir: 'right', pose: 'walk', step: 3 },
      // 24..27: interact, happy, celebrate 0..1
      { dir: 'down', pose: 'interact', step: 0 },
      { dir: 'down', pose: 'happy', step: 0 },
      { dir: 'down', pose: 'celebrate', step: 0 },
      { dir: 'down', pose: 'celebrate', step: 1 },
      // 28..31: pet 0..1, turn, surprised
      { dir: 'down', pose: 'pet', step: 0 },
      { dir: 'down', pose: 'pet', step: 1 },
      { dir: 'down', pose: 'turn', step: 0 },
      { dir: 'down', pose: 'surprised', step: 0 },
      // 32..33: thinking, sad
      { dir: 'down', pose: 'thinking', step: 0 },
      { dir: 'down', pose: 'sad', step: 0 },
    ];

    const cols = 4;
    const rows = Math.ceil(specs.length / cols);
    const { c, ctx } = makeCanvas(cols * FW, rows * FH);

    specs.forEach((spec, idx) => {
      const ox = (idx % cols) * FW;
      const oy = Math.floor(idx / cols) * FH;
      drawDirraFrame(ctx, ox, oy, FW, spec);
    });

    save('characters/dirra/dirra-spritesheet.png', c);
  }

  function drawDirraFrame(ctx, ox, oy, FW, spec) {
    const cx = ox + FW / 2;
    const footY = oy + 78;
    const isWalk = spec.pose === 'walk';
    const breathY = spec.pose === 'idle' && spec.step === 1 ? -1 : 0;
    const walkBob = isWalk && (spec.step === 0 || spec.step === 2) ? -1.5 : 0;
    const celebrateBob = spec.pose === 'celebrate' && spec.step === 1 ? -2.2 : 0;
    const petBend = spec.pose === 'pet' ? (spec.step === 1 ? 2.5 : 1.5) : 0;
    const bodyOffsetY = breathY + walkBob + celebrateBob + petBend;

    let leftLegX = -5, rightLegX = 5, leftLegLift = 0, rightLegLift = 0;
    if (isWalk) {
      if (spec.dir === 'down' || spec.dir === 'up') {
        if (spec.step === 0) leftLegLift = 2.2;
        else if (spec.step === 2) rightLegLift = 2.2;
      } else {
        const stride = spec.step === 0 ? 3.4 : spec.step === 2 ? -3.4 : 0;
        leftLegX = -3.5 + stride;
        rightLegX = 3.5 - stride;
        if (spec.step === 0) leftLegLift = 1.6;
        if (spec.step === 2) rightLegLift = 1.6;
      }
    }

    // Ground contact shadow (consistent foot anchor at footY)
    ctx.fillStyle = 'rgba(73, 59, 89, 0.18)';
    ctx.beginPath();
    ctx.ellipse(cx, footY, 13.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark jeans
    ctx.fillStyle = '#252F47';
    rr(ctx, cx + leftLegX - 3.6, footY - 19 - leftLegLift, 7.2, 14, 3);
    ctx.fill();
    rr(ctx, cx + rightLegX - 3.6, footY - 19 - rightLegLift, 7.2, 14, 3);
    ctx.fill();
    // Subtle jeans highlight
    ctx.fillStyle = 'rgba(130, 155, 200, 0.18)';
    rr(ctx, cx + leftLegX - 2, footY - 18 - leftLegLift, 2.5, 10, 1.5);
    ctx.fill();
    rr(ctx, cx + rightLegX - 2, footY - 18 - rightLegLift, 2.5, 10, 1.5);
    ctx.fill();

    // White shoes
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, cx + leftLegX - 4.2, footY - 6.2 - leftLegLift, 8.4, 6.2, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(73, 59, 89, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    rr(ctx, cx + rightLegX - 4.2, footY - 6.2 - rightLegLift, 8.4, 6.2, 3);
    ctx.fill();
    ctx.stroke();

    // Torso
    const torsoY = footY - 38 + bodyOffsetY;
    const armSwing = isWalk ? (spec.step === 0 ? 2 : spec.step === 2 ? -2 : 0) : 0;
    const raiseArms = spec.pose === 'celebrate' || spec.pose === 'happy';

    // White inner top
    ctx.fillStyle = '#FFF8ED';
    rr(ctx, cx - 9, torsoY, 18, 21, 5);
    ctx.fill();

    // Maroon cardigan with soft shading
    ctx.fillStyle = '#7C2338';
    if (spec.dir === 'up') {
      rr(ctx, cx - 12, torsoY - 1, 24, 22, 6);
      ctx.fill();
    } else if (spec.dir === 'left' || spec.dir === 'right') {
      rr(ctx, cx - 10, torsoY - 1, 20, 22, 5);
      ctx.fill();
      ctx.fillStyle = '#FFF8ED';
      const frontStripX = spec.dir === 'left' ? cx - 9 : cx + 4;
      rr(ctx, frontStripX, torsoY + 1, 5, 19, 2);
      ctx.fill();
    } else {
      rr(ctx, cx - 13, torsoY - 1, 8.5, 22, 4);
      ctx.fill();
      rr(ctx, cx + 4.5, torsoY - 1, 8.5, 22, 4);
      ctx.fill();
      // Cardigan buttons
      ctx.fillStyle = '#F2C6D2';
      ctx.beginPath();
      ctx.arc(cx - 6.5, torsoY + 8, 1, 0, Math.PI * 2);
      ctx.arc(cx - 6.5, torsoY + 14, 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sleeves / hands
    ctx.fillStyle = '#7C2338';
    if (raiseArms) {
      rr(ctx, cx - 16, torsoY - 6, 6, 13, 3);
      ctx.fill();
      rr(ctx, cx + 10, torsoY - 6, 6, 13, 3);
      ctx.fill();
    } else if (spec.pose === 'pet') {
      rr(ctx, cx - 15, torsoY + 3, 5, 11, 2.5);
      ctx.fill();
      rr(ctx, cx + 9, torsoY + 8 + (spec.step === 1 ? 2 : 0), 8, 5, 2.5);
      ctx.fill();
    } else if (spec.pose === 'thinking') {
      rr(ctx, cx - 15, torsoY + 2, 5, 12, 2.5);
      ctx.fill();
      rr(ctx, cx + 6, torsoY - 5, 5, 11, 2.5);
      ctx.fill();
    } else if (spec.dir === 'down' || spec.dir === 'up') {
      rr(ctx, cx - 15, torsoY + 2 + armSwing, 5, 12, 2.5);
      ctx.fill();
      rr(ctx, cx + 10, torsoY + 2 - armSwing, 5, 12, 2.5);
      ctx.fill();
    } else {
      const sleeveX = spec.dir === 'left' ? cx - 4 : cx - 2;
      rr(ctx, sleeveX, torsoY + 3 + armSwing, 6, 12, 3);
      ctx.fill();
    }

    // Crossbody sling bag strap + pouch
    if (spec.dir !== 'up') {
      ctx.strokeStyle = 'rgba(73, 59, 89, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (spec.dir === 'left') {
        ctx.moveTo(cx - 5, torsoY + 1);
        ctx.lineTo(cx + 6, torsoY + 14);
      } else {
        ctx.moveTo(cx - 6, torsoY + 2);
        ctx.lineTo(cx + 7, torsoY + 14);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#493B59';
    const bagX = spec.dir === 'left' ? cx + 3 : spec.dir === 'right' ? cx - 10 : cx + 6;
    rr(ctx, bagX, torsoY + 12, 8, 9, 3);
    ctx.fill();
    ctx.fillStyle = '#FFE8A3';
    ctx.fillRect(bagX + 3, torsoY + 14, 2, 2);

    // Dainty necklace
    if (spec.dir !== 'up') {
      ctx.strokeStyle = '#FFE8A3';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, torsoY + 2, 4.5, 0.25, Math.PI - 0.25);
      ctx.stroke();
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath();
      ctx.arc(cx, torsoY + 6.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head & Navy/Dark-Purple Hijab
    const headY = torsoY - 14;
    ctx.fillStyle = '#2D2648';
    ctx.beginPath();
    ctx.arc(cx, headY, 15.8, 0, Math.PI * 2);
    ctx.fill();

    // Soft hijab highlight
    ctx.fillStyle = 'rgba(130, 112, 185, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx - 4, headY - 7, 7, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();

    if (spec.dir === 'up') {
      ctx.fillStyle = '#241E3C';
      ctx.beginPath();
      ctx.moveTo(cx - 13, headY + 5);
      ctx.lineTo(cx + 13, headY + 5);
      ctx.lineTo(cx, headY + 19);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#493B59';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 7, headY - 7);
      ctx.lineTo(cx + 7, headY - 7);
      ctx.stroke();
      return;
    }

    const faceOffsetX = spec.dir === 'left' ? -3.5 : spec.dir === 'right' ? 3.5 : spec.pose === 'turn' ? 2 : 0;

    // Face
    ctx.fillStyle = '#FFE1CF';
    ctx.beginPath();
    ctx.ellipse(cx + faceOffsetX, headY + 3, 9.6, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Blush
    ctx.fillStyle = 'rgba(255, 166, 193, 0.72)';
    ctx.beginPath();
    ctx.arc(cx + faceOffsetX - 6, headY + 5.5, 2.2, 0, Math.PI * 2);
    ctx.arc(cx + faceOffsetX + 6, headY + 5.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & expressions
    ctx.strokeStyle = '#493B59';
    ctx.fillStyle = '#493B59';
    ctx.lineWidth = 1.6;
    if (spec.pose === 'happy' || spec.pose === 'celebrate' || spec.pose === 'pet') {
      ctx.beginPath();
      ctx.arc(cx + faceOffsetX - 3.6, headY + 3, 2.2, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + faceOffsetX + 3.6, headY + 3, 2.2, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + faceOffsetX, headY + 5.5, 2.5, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else if (spec.pose === 'surprised') {
      ctx.beginPath();
      ctx.arc(cx + faceOffsetX - 3.6, headY + 2.2, 2.1, 0, Math.PI * 2);
      ctx.arc(cx + faceOffsetX + 3.6, headY + 2.2, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + faceOffsetX, headY + 6.3, 1.7, 0, Math.PI * 2);
      ctx.stroke();
    } else if (spec.pose === 'sad') {
      ctx.beginPath();
      ctx.arc(cx + faceOffsetX - 3.6, headY + 3, 1.7, 0, Math.PI * 2);
      ctx.arc(cx + faceOffsetX + 3.6, headY + 3, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + faceOffsetX, headY + 8, 2.4, Math.PI + 0.3, -0.3);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx + faceOffsetX - 3.6, headY + 2.5, 1.8, 0, Math.PI * 2);
      ctx.arc(cx + faceOffsetX + 3.6, headY + 2.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      // Tiny eye sparkle
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + faceOffsetX - 4.1, headY + 1.9, 0.6, 0, Math.PI * 2);
      ctx.arc(cx + faceOffsetX + 3.1, headY + 1.9, 0.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#493B59';
      ctx.beginPath();
      ctx.arc(cx + faceOffsetX, headY + 5.5, 2.5, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Hijab chest drape
    ctx.fillStyle = '#2D2648';
    ctx.beginPath();
    ctx.moveTo(cx - 13, headY + 9);
    ctx.lineTo(cx + 13, headY + 9);
    ctx.lineTo(cx, headY + 21);
    ctx.closePath();
    ctx.fill();

    // Glasses resting on top of hijab
    const gLeftX = cx + faceOffsetX - 4.8;
    const gRightX = cx + faceOffsetX + 4.8;
    const gY = headY - 8.5;
    ctx.fillStyle = 'rgba(205, 235, 255, 0.68)';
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

  // =========================================================
  // 2. 9 ANIMAL SPRITE SHEETS (8 frames x 56x56 each)
  // =========================================================
  function generateAnimalSheets() {
    const species = ['rabbit', 'cat', 'duck', 'deer', 'squirrel', 'bird', 'butterfly', 'hamster', 'fish'];
    const S = 56;
    for (const sp of species) {
      const { c, ctx } = makeCanvas(8 * S, S);
      for (let f = 0; f < 8; f++) {
        drawAnimalFrame(ctx, f * S, 0, S, sp, f);
      }
      save('animals/' + sp + '.png', c);
    }
  }

  function drawShadow(ctx, cx, footY, rx) {
    ctx.fillStyle = 'rgba(73, 59, 89, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx, footY, rx, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawEyesAndBlush(ctx, x, y, spread, sleeping) {
    ctx.fillStyle = 'rgba(255, 166, 193, 0.72)';
    ctx.beginPath();
    ctx.arc(x - spread - 2, y + 2, 1.8, 0, Math.PI * 2);
    ctx.arc(x + spread + 2, y + 2, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#493B59';
    ctx.strokeStyle = '#493B59';
    ctx.lineWidth = 1.4;
    if (sleeping) {
      ctx.beginPath(); ctx.arc(x - spread, y, 2, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + spread, y, 2, 0.1, Math.PI - 0.1); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x - spread, y, 1.5, 0, Math.PI * 2);
      ctx.arc(x + spread, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawAnimalFrame(ctx, ox, oy, S, species, frame) {
    const cx = ox + S / 2;
    const footY = oy + 48;

    switch (species) {
      case 'rabbit': {
        const hopY = frame === 2 ? -6 : frame === 3 ? -3 : 0;
        const hideDuck = frame === 4 ? 4 : 0;
        const earTilt = frame === 1 ? 2 : 0;
        drawShadow(ctx, cx, footY, 10);
        ctx.fillStyle = '#FFF8ED';
        ctx.strokeStyle = '#E6D6C8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx - 4 - earTilt * 0.4, footY - 24 + hopY + hideDuck, 3.2, 8, -0.15, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx + 4 + earTilt * 0.4, footY - 24 + hopY + hideDuck, 3.2, 8, 0.15, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFD6E7';
        ctx.beginPath();
        ctx.ellipse(cx - 4 - earTilt * 0.4, footY - 24 + hopY + hideDuck, 1.6, 5, -0.15, 0, Math.PI * 2);
        ctx.ellipse(cx + 4 + earTilt * 0.4, footY - 24 + hopY + hideDuck, 1.6, 5, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF8ED';
        ctx.beginPath();
        ctx.ellipse(cx, footY - 8 + hopY + hideDuck, 9, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, footY - 16 + hopY + hideDuck, 7.5, 0, Math.PI * 2);
        ctx.fill();
        drawEyesAndBlush(ctx, cx, footY - 16 + hopY + hideDuck, 3.2, false);
        break;
      }
      case 'cat': {
        drawShadow(ctx, cx, footY, 11);
        if (frame === 5) {
          ctx.fillStyle = '#FCE1C8';
          ctx.beginPath(); ctx.ellipse(cx, footY - 7, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx - 4, footY - 9, 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(cx - 9, footY - 13); ctx.lineTo(cx - 7, footY - 19); ctx.lineTo(cx - 4, footY - 14); ctx.fill();
          ctx.beginPath(); ctx.moveTo(cx - 2, footY - 14); ctx.lineTo(cx + 1, footY - 19); ctx.lineTo(cx + 2, footY - 13); ctx.fill();
          drawEyesAndBlush(ctx, cx - 4, footY - 9, 2.5, true);
          break;
        }
        const stretch = frame === 6 || frame === 7 ? 3 : 0;
        const walkBob = frame === 2 ? -2 : frame === 3 ? -1 : 0;
        const sitDrop = frame === 4 ? 2 : 0;
        const tailWave = frame % 2 === 0 ? -3 : 3;
        ctx.strokeStyle = '#F2B893'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + 8 + stretch, footY - 8 + walkBob);
        ctx.quadraticCurveTo(cx + 15 + stretch, footY - 15 + tailWave, cx + 13 + stretch, footY - 21 + tailWave);
        ctx.stroke();
        ctx.fillStyle = '#FCE1C8';
        ctx.beginPath(); ctx.ellipse(cx + stretch * 0.5, footY - 8 + walkBob + sitDrop * 0.5, 9 + stretch, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED';
        ctx.beginPath();
        ctx.arc(cx - 5, footY - 2 + (frame === 2 ? -1.5 : 0), 2.5, 0, Math.PI * 2);
        ctx.arc(cx + 4, footY - 2 + (frame === 3 ? -1.5 : 0), 2.5, 0, Math.PI * 2);
        ctx.fill();
        const hx = cx - 2, hy = footY - 17 + walkBob + sitDrop;
        ctx.fillStyle = '#FCE1C8';
        ctx.beginPath(); ctx.arc(hx, hy, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(hx - 7, hy - 3); ctx.lineTo(hx - 6, hy - 11); ctx.lineTo(hx - 1, hy - 6); ctx.fill();
        ctx.beginPath(); ctx.moveTo(hx + 1, hy - 6); ctx.lineTo(hx + 6, hy - 11); ctx.lineTo(hx + 7, hy - 3); ctx.fill();
        drawEyesAndBlush(ctx, hx, hy, 3, frame === 7);
        break;
      }
      case 'duck': {
        const isSwim = frame === 4 || frame === 5;
        const flap = frame === 6 || frame === 7;
        const bob = frame % 2 === 1 ? -1.5 : 0;
        if (!isSwim) drawShadow(ctx, cx, footY, 9);
        else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(cx, footY - 3, 12 + (frame === 5 ? 2 : 0), 5, 0, 0, Math.PI * 2); ctx.stroke();
        }
        if (!isSwim) {
          ctx.fillStyle = '#F7A965';
          ctx.fillRect(cx - 5, footY - 5 + (frame === 2 ? -2 : 0), 3, 4);
          ctx.fillRect(cx + 2, footY - 5 + (frame === 3 ? -2 : 0), 3, 4);
        }
        ctx.fillStyle = '#FFF8ED';
        ctx.beginPath(); ctx.ellipse(cx, footY - 9 + bob, 9.5, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath(); ctx.ellipse(cx + 2, footY - (flap ? 14 : 9) + bob, 5, flap ? 6 : 3.5, flap ? -0.5 : 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED';
        ctx.beginPath(); ctx.arc(cx - 4, footY - 17 + bob, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F7A965';
        ctx.beginPath(); ctx.ellipse(cx - 10, footY - 16 + bob, 3.5, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#493B59';
        ctx.beginPath(); ctx.arc(cx - 5.5, footY - 18 + bob, 1.3, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'deer': {
        const jumpY = frame === 6 ? -8 : frame === 7 ? -4 : 0;
        const walkStep = frame === 2 ? 2.5 : frame === 3 ? -2.5 : 0;
        const lookX = frame === 4 ? -3 : frame === 5 ? 3 : 0;
        drawShadow(ctx, cx, footY, 13);
        ctx.fillStyle = '#C69774';
        ctx.fillRect(cx - 7 + walkStep * 0.5, footY - 13 + jumpY, 3, 12);
        ctx.fillRect(cx - 2 - walkStep * 0.5, footY - 13 + jumpY, 3, 12);
        ctx.fillRect(cx + 3 + walkStep * 0.5, footY - 13 + jumpY, 3, 12);
        ctx.fillRect(cx + 7 - walkStep * 0.5, footY - 13 + jumpY, 3, 12);
        ctx.fillStyle = '#DDA982';
        ctx.beginPath(); ctx.ellipse(cx + 1, footY - 17 + jumpY, 12, 7.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED';
        ctx.beginPath();
        ctx.arc(cx + 2, footY - 19 + jumpY, 1.8, 0, Math.PI * 2);
        ctx.arc(cx + 6, footY - 17 + jumpY, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#DDA982';
        ctx.fillRect(cx - 9, footY - 29 + jumpY, 5.5, 13);
        const hx = cx - 8 + lookX * 0.5, hy = footY - 30 + jumpY;
        ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#9B6B47'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(hx - 3, hy - 6); ctx.lineTo(hx - 6, hy - 14);
        ctx.moveTo(hx + 3, hy - 6); ctx.lineTo(hx + 6, hy - 14);
        ctx.stroke();
        drawEyesAndBlush(ctx, hx, hy, 3, false);
        break;
      }
      case 'squirrel': {
        const climbOffset = frame === 4 ? -4 : frame === 5 ? -8 : 0;
        const bob = frame === 2 ? -2.5 : frame === 3 ? -1 : 0;
        drawShadow(ctx, cx, footY, 9);
        ctx.fillStyle = '#D98E5F';
        ctx.beginPath(); ctx.ellipse(cx + 8, footY - 14 + bob + climbOffset, 6.5, 10, 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ECC19C';
        ctx.beginPath(); ctx.ellipse(cx + 8, footY - 13 + bob + climbOffset, 3.5, 6.5, 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#D98E5F';
        ctx.beginPath(); ctx.ellipse(cx - 1, footY - 8 + bob + climbOffset, 7.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx - 2, footY - 16 + bob + climbOffset, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.arc(cx - 5, footY - 22 + bob + climbOffset, 2.2, 0, Math.PI * 2);
        ctx.arc(cx + 1, footY - 22 + bob + climbOffset, 2.2, 0, Math.PI * 2);
        ctx.fill();
        drawEyesAndBlush(ctx, cx - 2, footY - 16 + bob + climbOffset, 2.5, false);
        if (frame === 6 || frame === 7) {
          ctx.fillStyle = '#A86E44';
          ctx.beginPath(); ctx.arc(cx - 7, footY - 10 + (frame === 7 ? -2 : 0), 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#6B462B';
          ctx.fillRect(cx - 10, footY - 13 + (frame === 7 ? -2 : 0), 6, 2.5);
        }
        break;
      }
      case 'bird': {
        const flying = frame === 3 || frame === 4;
        const hopY = frame === 2 ? -5 : flying ? -10 : 0;
        if (!flying) drawShadow(ctx, cx, footY, 7);
        ctx.fillStyle = '#9ED5FA';
        ctx.beginPath(); ctx.ellipse(cx, footY - 8 + hopY, 7.5, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED';
        ctx.beginPath(); ctx.ellipse(cx - 1, footY - 7 + hopY, 4.5, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#75BDF0';
        ctx.beginPath();
        if (frame === 3) ctx.ellipse(cx + 2, footY - 15 + hopY, 6, 3.5, -0.5, 0, Math.PI * 2);
        else if (frame === 4) ctx.ellipse(cx + 2, footY - 5 + hopY, 6, 3.5, 0.4, 0, Math.PI * 2);
        else ctx.ellipse(cx + 2, footY - 8 + hopY, 4.5, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath(); ctx.moveTo(cx - 7, footY - 9 + hopY); ctx.lineTo(cx - 11, footY - 8 + hopY); ctx.lineTo(cx - 7, footY - 6 + hopY); ctx.fill();
        ctx.fillStyle = '#493B59';
        ctx.beginPath(); ctx.arc(cx - 3.5, footY - 10 + hopY, 1.3, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'butterfly': {
        const wingScale = frame === 0 ? 1 : frame === 1 ? 0.65 : 0.25;
        const hoverY = frame === 1 ? -1 : 0;
        const cy = footY - 18 + hoverY;
        ctx.fillStyle = '#FFD6E7'; ctx.strokeStyle = '#F49AC1'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(cx - 6 * wingScale, cy - 3, 6.5 * wingScale, 5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#DCD6FF';
        ctx.beginPath(); ctx.ellipse(cx + 6 * wingScale, cy - 3, 6.5 * wingScale, 5, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath();
        ctx.ellipse(cx - 4.5 * wingScale, cy + 3, 4.5 * wingScale, 3.8, 0.3, 0, Math.PI * 2);
        ctx.ellipse(cx + 4.5 * wingScale, cy + 3, 4.5 * wingScale, 3.8, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#493B59';
        ctx.fillRect(cx - 1, cy - 5, 2, 10);
        break;
      }
      case 'hamster': {
        drawShadow(ctx, cx, footY, 8);
        if (frame >= 4) {
          ctx.save();
          ctx.translate(cx, footY - 9);
          ctx.rotate(((frame - 4) * Math.PI) / 2);
          ctx.fillStyle = '#F7D2A8'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFF8ED'; ctx.beginPath(); ctx.arc(0, 3, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          break;
        }
        const bob = frame === 2 ? -1.5 : frame === 3 ? -0.5 : 0;
        ctx.fillStyle = '#F7D2A8';
        ctx.beginPath(); ctx.ellipse(cx, footY - 8 + bob, 8.5, 7.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED';
        ctx.beginPath(); ctx.ellipse(cx, footY - 6 + bob, 5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#E8B888';
        ctx.beginPath();
        ctx.arc(cx - 5, footY - 14 + bob, 2.5, 0, Math.PI * 2);
        ctx.arc(cx + 5, footY - 14 + bob, 2.5, 0, Math.PI * 2);
        ctx.fill();
        drawEyesAndBlush(ctx, cx, footY - 10 + bob, 3, false);
        break;
      }
      case 'fish': {
        const wag = frame % 2 === 0 ? -2 : 2;
        const surfaceOffset = frame >= 2 ? -3 : 0;
        const cy = footY - 10 + surfaceOffset;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(cx, footY - 6, frame >= 2 ? 12 : 8, 3.5, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#FFB6C9';
        ctx.beginPath(); ctx.ellipse(cx - 1, cy, 7.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath(); ctx.moveTo(cx + 6, cy); ctx.lineTo(cx + 12, cy - 4 + wag); ctx.lineTo(cx + 12, cy + 4 + wag); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#493B59';
        ctx.beginPath(); ctx.arc(cx - 5, cy - 1, 1.1, 0, Math.PI * 2); ctx.fill();
        break;
      }
    }
  }

  // =========================================================
  // 3. ENVIRONMENT TILES, BUILDINGS & OBJECTS
  // =========================================================
  function diamond(ctx, cx, cy, w, h, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - h / 2);
    ctx.lineTo(cx + w / 2, cy);
    ctx.lineTo(cx, cy + h / 2);
    ctx.lineTo(cx - w / 2, cy);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  function generateEnvironmentAndProps() {
    const TW = 72, TH = 36, cx = 36, cy = 18;

    // Grass
    {
      const { c, ctx } = makeCanvas(TW, TH);
      diamond(ctx, cx, cy, TW, TH, '#BFE8CF', 'rgba(168,216,188,0.75)');
      ctx.fillStyle = 'rgba(210, 241, 222, 0.85)';
      ctx.beginPath(); ctx.arc(cx - 10, cy - 3, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 12, cy + 4, 1.8, 0, Math.PI * 2); ctx.fill();
      save('environment/tile-grass.png', c);
    }

    // Flower grass
    {
      const { c, ctx } = makeCanvas(TW, TH);
      diamond(ctx, cx, cy, TW, TH, '#BFE8CF', 'rgba(168,216,188,0.75)');
      const blooms = [[cx - 14, cy - 2, '#FFD6E7'], [cx + 10, cy + 4, '#FFE8A3'], [cx + 2, cy - 7, '#DCD6FF']];
      for (const [bx, by, col] of blooms) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx, by, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED'; ctx.beginPath(); ctx.arc(bx, by, 1.3, 0, Math.PI * 2); ctx.fill();
      }
      save('environment/tile-flowerGrass.png', c);
    }

    // Path
    {
      const { c, ctx } = makeCanvas(TW, TH);
      diamond(ctx, cx, cy, TW, TH, '#F7ECD8', 'rgba(227,210,186,0.9)');
      ctx.fillStyle = 'rgba(255, 248, 237, 0.95)';
      ctx.beginPath(); ctx.ellipse(cx - 8, cy - 2, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 10, cy + 3, 7.5, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 6, cy - 6, 5.5, 3, 0, 0, Math.PI * 2); ctx.fill();
      save('environment/tile-path.png', c);
    }

    // Water
    {
      const { c, ctx } = makeCanvas(TW, TH);
      diamond(ctx, cx, cy, TW, TH, '#B8E2FC', 'rgba(153,210,245,0.9)');
      ctx.strokeStyle = 'rgba(255,255,255,0.78)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cx - 14, cy - 2); ctx.lineTo(cx - 2, cy - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 4, cy + 4); ctx.lineTo(cx + 15, cy + 4); ctx.stroke();
      save('environment/tile-water.png', c);
    }

    // Bridge
    {
      const { c, ctx } = makeCanvas(TW, TH);
      diamond(ctx, cx, cy, TW, TH, '#B8E2FC', 'rgba(153,210,245,0.5)');
      diamond(ctx, cx, cy - 2, TW - 4, TH - 4, '#DCA77B', '#9B6B47');
      ctx.strokeStyle = 'rgba(185,130,88,0.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx - 18, cy - 6); ctx.lineTo(cx + 4, cy + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 10, cy - 10); ctx.lineTo(cx + 12, cy + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 2, cy - 14); ctx.lineTo(cx + 20, cy - 2); ctx.stroke();
      ctx.fillStyle = '#9B6B47';
      rr(ctx, cx - 18, cy - 16, 4, 10, 2); ctx.fill();
      rr(ctx, cx + 14, cy - 16, 4, 10, 2); ctx.fill();
      ctx.strokeStyle = '#C88F62'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 16, cy - 13); ctx.lineTo(cx + 16, cy - 13); ctx.stroke();
      save('environment/tile-bridge.png', c);
    }

    // Trees
    for (const [key, outerCol, innerCol, accentCol] of [
      ['pinkTree', '#F5ABC6', '#FFD6E7', '#FFF8ED'],
      ['greenTree', '#8FD2AE', '#BFE8CF', '#FFE8A3'],
    ]) {
      const { c, ctx } = makeCanvas(92, 110);
      ctx.fillStyle = 'rgba(73,59,89,0.14)';
      ctx.beginPath(); ctx.ellipse(46, 98, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8E6B65';
      rr(ctx, 39, 60, 14, 40, 5); ctx.fill();
      ctx.fillStyle = outerCol;
      ctx.beginPath(); ctx.arc(32, 48, 22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(60, 48, 22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(46, 32, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = innerCol;
      ctx.beginPath(); ctx.arc(35, 44, 17, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(57, 44, 17, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(46, 29, 19, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = accentCol;
      ctx.beginPath(); ctx.arc(40, 26, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(56, 40, 3.8, 0, Math.PI * 2); ctx.fill();
      save('environment/prop-' + key + '.png', c);
    }

    // Cottage
    {
      const { c, ctx } = makeCanvas(180, 160);
      ctx.fillStyle = 'rgba(73,59,89,0.14)';
      ctx.beginPath(); ctx.ellipse(90, 138, 73, 21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF8ED'; ctx.strokeStyle = 'rgba(73,59,89,0.35)'; ctx.lineWidth = 2;
      rr(ctx, 32, 68, 116, 68, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#BFE8CF';
      rr(ctx, 32, 122, 116, 14, 6); ctx.fill();
      ctx.fillStyle = '#DCD6FF';
      rr(ctx, 114, 22, 18, 36, 4); ctx.fill();
      ctx.fillStyle = '#F8ADC9';
      ctx.beginPath(); ctx.moveTo(18, 76); ctx.lineTo(90, 24); ctx.lineTo(162, 76); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFD6E7';
      ctx.beginPath(); ctx.moveTo(24, 73); ctx.lineTo(90, 28); ctx.lineTo(156, 73); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,248,237,0.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(24, 74); ctx.lineTo(90, 28); ctx.lineTo(156, 74); ctx.stroke();
      ctx.fillStyle = '#C88F62';
      rr(ctx, 75, 90, 30, 46, [14, 14, 2, 2]); ctx.fill();
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath(); ctx.arc(99, 114, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(73,59,89,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(53, 98, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(127, 98, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#C88F62';
      rr(ctx, 41, 111, 24, 8, 3); ctx.fill();
      rr(ctx, 115, 111, 24, 8, 3); ctx.fill();
      ctx.fillStyle = '#FFD6E7';
      for (const fx of [47, 59, 121, 133]) {
        ctx.beginPath(); ctx.arc(fx, 110, 4, 0, Math.PI * 2); ctx.fill();
      }
      save('buildings/prop-cottage.png', c);
    }

    // Gazebo
    {
      const { c, ctx } = makeCanvas(150, 148);
      ctx.fillStyle = 'rgba(73,59,89,0.13)';
      ctx.beginPath(); ctx.ellipse(75, 128, 58, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#EBD2B5'; ctx.beginPath(); ctx.ellipse(75, 120, 51, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF8ED'; ctx.beginPath(); ctx.ellipse(75, 115, 48, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(73,59,89,0.25)'; ctx.lineWidth = 1.5;
      for (const px of [38, 60, 90, 112]) {
        rr(ctx, px - 3, 64, 6, 52, 3); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#BFE8CF';
      ctx.beginPath(); ctx.moveTo(22, 68); ctx.lineTo(75, 22); ctx.lineTo(128, 68); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFD6E7';
      rr(ctx, 22, 64, 106, 9, 4); ctx.fill();
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath(); ctx.arc(75, 20, 6, 0, Math.PI * 2); ctx.fill();
      save('buildings/prop-gazebo.png', c);
    }

    // Gallery
    {
      const { c, ctx } = makeCanvas(176, 156);
      ctx.fillStyle = 'rgba(73,59,89,0.14)';
      ctx.beginPath(); ctx.ellipse(88, 134, 71, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF8ED'; ctx.strokeStyle = 'rgba(73,59,89,0.35)'; ctx.lineWidth = 2;
      rr(ctx, 30, 66, 116, 66, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#DCD6FF';
      rr(ctx, 30, 118, 116, 14, 6); ctx.fill();
      ctx.fillStyle = '#C5BBF5';
      rr(ctx, 20, 42, 136, 30, 12); ctx.fill();
      ctx.fillStyle = '#DCD6FF';
      rr(ctx, 24, 38, 128, 26, 10); ctx.fill();
      ctx.fillStyle = '#FFF8ED';
      rr(ctx, 74, 42, 28, 24, 4); ctx.fill();
      ctx.fillStyle = '#FFD6E7';
      rr(ctx, 78, 46, 20, 13, 2); ctx.fill();
      ctx.fillStyle = '#F49AC1';
      rr(ctx, 73, 88, 30, 44, [15, 15, 2, 2]); ctx.fill();
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath(); ctx.arc(97, 112, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#CDEBFF'; ctx.strokeStyle = 'rgba(73,59,89,0.35)'; ctx.lineWidth = 2;
      rr(ctx, 42, 86, 22, 22, 4); ctx.fill(); ctx.stroke();
      rr(ctx, 112, 86, 22, 22, 4); ctx.fill(); ctx.stroke();
      save('buildings/prop-gallery.png', c);
    }

    // Trail Arch
    {
      const { c, ctx } = makeCanvas(136, 128);
      ctx.fillStyle = 'rgba(73,59,89,0.14)';
      ctx.beginPath(); ctx.ellipse(34, 112, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(102, 112, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#B98258';
      rr(ctx, 26, 46, 14, 66, 5); ctx.fill();
      rr(ctx, 96, 46, 14, 66, 5); ctx.fill();
      ctx.strokeStyle = '#7CC9A1'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.arc(68, 56, 36, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath(); ctx.arc(42, 54, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(94, 54, 5, 0, Math.PI * 2); ctx.fill();
      for (const [bx, by, col] of [[40,34,'#FFD6E7'],[54,22,'#FFE8A3'],[68,18,'#DCD6FF'],[82,22,'#FFE8A3'],[96,34,'#FFD6E7']]) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx, by, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED'; ctx.beginPath(); ctx.arc(bx, by, 2, 0, Math.PI * 2); ctx.fill();
      }
      save('buildings/prop-trailArch.png', c);
    }

    // Castle
    {
      const { c, ctx } = makeCanvas(220, 196);
      ctx.fillStyle = 'rgba(73,59,89,0.15)';
      ctx.beginPath(); ctx.ellipse(110, 172, 93, 23, 0, 0, Math.PI * 2); ctx.fill();
      for (const tx of [36, 152]) {
        ctx.fillStyle = '#FFF8ED'; ctx.strokeStyle = 'rgba(73,59,89,0.3)'; ctx.lineWidth = 2;
        rr(ctx, tx, 68, 32, 98, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#DCD6FF';
        ctx.beginPath(); ctx.moveTo(tx - 4, 70); ctx.lineTo(tx + 16, 34); ctx.lineTo(tx + 36, 70); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath(); ctx.moveTo(tx + 16, 22); ctx.lineTo(tx + 16, 34); ctx.lineTo(tx + 28, 28); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#FFF8ED'; ctx.strokeStyle = 'rgba(73,59,89,0.32)'; ctx.lineWidth = 2;
      rr(ctx, 62, 74, 96, 94, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFD6E7';
      rr(ctx, 62, 154, 96, 14, 5); ctx.fill();
      ctx.fillStyle = '#FFF8ED';
      rr(ctx, 88, 42, 44, 42, 6); ctx.fill();
      ctx.fillStyle = '#F8ADC9';
      ctx.beginPath(); ctx.moveTo(82, 46); ctx.lineTo(110, 10); ctx.lineTo(138, 46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath(); ctx.arc(110, 10, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F49AC1';
      rr(ctx, 90, 114, 40, 54, [20, 20, 2, 2]); ctx.fill();
      ctx.strokeStyle = 'rgba(255,248,237,0.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(110, 116); ctx.lineTo(110, 168); ctx.stroke();
      ctx.fillStyle = '#FFE8A3';
      ctx.beginPath(); ctx.arc(106, 94, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(114, 94, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(101, 96); ctx.lineTo(119, 96); ctx.lineTo(110, 106); ctx.closePath(); ctx.fill();
      save('buildings/prop-castle.png', c);
    }

    // Small Objects
    // Bench
    {
      const { c, ctx } = makeCanvas(56, 46);
      ctx.fillStyle = 'rgba(73,59,89,0.12)'; ctx.beginPath(); ctx.ellipse(28, 38, 21, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#493B59'; rr(ctx, 12, 25, 4, 13, 2); ctx.fill(); rr(ctx, 40, 25, 4, 13, 2); ctx.fill();
      ctx.fillStyle = '#DCA77B'; rr(ctx, 8, 12, 40, 12, 4); ctx.fill();
      ctx.fillStyle = '#E8BD96'; rr(ctx, 8, 23, 40, 7, 3); ctx.fill();
      save('objects/prop-bench.png', c);
    }
    // Lamp
    {
      const { c, ctx } = makeCanvas(40, 68);
      ctx.fillStyle = 'rgba(73,59,89,0.14)'; ctx.beginPath(); ctx.ellipse(20, 62, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#493B59'; rr(ctx, 18, 22, 4, 40, 2); ctx.fill(); rr(ctx, 14, 58, 12, 5, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,232,163,0.45)'; ctx.beginPath(); ctx.arc(20, 16, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE8A3'; rr(ctx, 14, 10, 12, 13, 4); ctx.fill();
      ctx.fillStyle = '#493B59'; ctx.beginPath(); ctx.moveTo(12, 10); ctx.lineTo(28, 10); ctx.lineTo(20, 3); ctx.closePath(); ctx.fill();
      save('objects/prop-lamp.png', c);
    }
    // Fence H
    {
      const { c, ctx } = makeCanvas(48, 40);
      ctx.fillStyle = '#FFF8ED'; ctx.strokeStyle = 'rgba(73,59,89,0.25)'; ctx.lineWidth = 1.5;
      rr(ctx, 4, 14, 40, 5, 2); ctx.fill(); rr(ctx, 4, 24, 40, 5, 2); ctx.fill();
      for (const px of [8, 18, 28, 38]) { rr(ctx, px, 6, 6, 28, 3); ctx.fill(); ctx.stroke(); }
      save('objects/prop-fenceH.png', c);
    }
    // Fence V
    {
      const { c, ctx } = makeCanvas(38, 46);
      ctx.fillStyle = '#FFF8ED'; ctx.strokeStyle = 'rgba(73,59,89,0.25)'; ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#FFF8ED'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(12, 18); ctx.lineTo(26, 24); ctx.stroke();
      ctx.strokeStyle = 'rgba(73,59,89,0.25)'; ctx.lineWidth = 1.5;
      rr(ctx, 10, 6, 6, 30, 3); ctx.fill(); ctx.stroke();
      rr(ctx, 22, 12, 6, 30, 3); ctx.fill(); ctx.stroke();
      save('objects/prop-fenceV.png', c);
    }
    // FlowerBed
    {
      const { c, ctx } = makeCanvas(48, 34);
      ctx.fillStyle = '#8FD2AE'; ctx.beginPath(); ctx.ellipse(24, 22, 19, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#BFE8CF'; ctx.beginPath(); ctx.ellipse(24, 19, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
      for (const [px, py, col] of [[14,17,'#FFD6E7'],[23,14,'#FFE8A3'],[33,18,'#DCD6FF'],[21,22,'#FFD6E7']]) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED'; ctx.beginPath(); ctx.arc(px, py, 1.7, 0, Math.PI * 2); ctx.fill();
      }
      save('objects/prop-flowerBed.png', c);
    }
    // Signpost
    {
      const { c, ctx } = makeCanvas(44, 52);
      ctx.fillStyle = 'rgba(73,59,89,0.14)'; ctx.beginPath(); ctx.ellipse(22, 46, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9B6B47'; rr(ctx, 19, 16, 6, 30, 3); ctx.fill();
      ctx.fillStyle = '#E8BD96'; ctx.strokeStyle = 'rgba(73,59,89,0.3)'; ctx.lineWidth = 1.5;
      rr(ctx, 7, 8, 30, 16, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFD6E7'; ctx.beginPath(); ctx.arc(14, 16, 2.5, 0, Math.PI * 2); ctx.fill();
      save('objects/prop-signpost.png', c);
    }
    // Gate
    {
      const { c, ctx } = makeCanvas(140, 96);
      ctx.fillStyle = 'rgba(73,59,89,0.14)';
      ctx.beginPath(); ctx.ellipse(34, 88, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(106, 88, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF8ED'; ctx.strokeStyle = 'rgba(73,59,89,0.3)'; ctx.lineWidth = 2;
      rr(ctx, 26, 34, 16, 54, 6); ctx.fill(); ctx.stroke();
      rr(ctx, 98, 34, 16, 54, 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8FD2AE'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(70, 44, 38, Math.PI, 0); ctx.stroke();
      for (const [bx, by, col] of [[38,28,'#FFD6E7'],[54,13,'#FFE8A3'],[70,8,'#FFD6E7'],[86,13,'#DCD6FF'],[102,28,'#FFD6E7']]) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED'; ctx.beginPath(); ctx.arc(bx, by, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      save('objects/prop-gate.png', c);
    }
    // Rock
    {
      const { c, ctx } = makeCanvas(40, 34);
      ctx.fillStyle = 'rgba(73,59,89,0.14)'; ctx.beginPath(); ctx.ellipse(20, 26, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#C6BFD4'; ctx.beginPath(); ctx.ellipse(20, 20, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(220,214,255,0.7)'; ctx.beginPath(); ctx.ellipse(17, 16, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      save('objects/prop-rock.png', c);
    }
  }

  generateDirraSheet();
  generateAnimalSheets();
  generateEnvironmentAndProps();

  fetch('/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(outputs),
  }).then(() => {
    document.title = 'DONE';
  });
})();
</script>
</body>
</html>`;

async function main() {
  let resolveUpload;
  const uploadPromise = new Promise((resolve) => {
    resolveUpload = resolve;
  });

  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(RENDERER_HTML);
      return;
    }

    if (req.method === 'POST' && req.url === '/upload') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', async () => {
        const json = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const entries = Object.entries(json);
        for (const [relPath, dataUrl] of entries) {
          const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
          const outPath = path.join(PUBLIC_ASSETS, relPath);
          await fs.mkdir(path.dirname(outPath), { recursive: true });
          await fs.writeFile(outPath, Buffer.from(base64, 'base64'));
        }
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('OK');
        resolveUpload(entries.length);
      });
      return;
    }

    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const url = `http://127.0.0.1:${port}/`;

  const userDataDir = path.join(os.tmpdir(), `dirra-edge-assets-${Date.now()}`);
  await fs.mkdir(userDataDir, { recursive: true });

  const edge = spawn(
    EDGE_PATH,
    [
      '--headless',
      '--disable-gpu',
      '--no-sandbox',
      `--user-data-dir=${userDataDir}`,
      url,
    ],
    { stdio: 'ignore' },
  );

  const count = await Promise.race([
    uploadPromise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Asset generation timed out')), 25000),
    ),
  ]);

  edge.kill();
  server.close();
  await new Promise((r) => setTimeout(r, 400));
  await fs.rm(userDataDir, { recursive: true, force: true }).catch(() => {});

  console.log(`Exported ${count} transparent PNG assets to ${PUBLIC_ASSETS}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
