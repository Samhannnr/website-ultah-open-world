import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'assets', 'prototype-p0');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

/**
 * Refined P0 Visual Prototype Asset Generator:
 * - Soft, calm seamless lawn tiles (no repetitive dark dots/tufts per tile)
 * - Continuous sandy garden path bed tiles + varied irregular stone clusters for cross-tile paths
 * - 2 pink blossom canopy shapes + 2 green foliage canopy shapes + matching trunks
 * - 2 flowering bush variants + wildflower & grass tuft accents
 * - Existing organic pond, unified arched wooden bridge, and 2.5D isometric cottage preserved
 */
const RENDERER_HTML = `<!doctype html>
<html>
<head><meta charset="utf-8"></head>
<body>
<script>
(function() {
  const outputs = {};
  const INK = '#493B59';

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return { c, ctx };
  }

  function save(name, canvas) {
    outputs[name] = canvas.toDataURL('image/png');
  }

  function seeded(n) {
    let x = Math.sin(n * 91.3458) * 47453.5453;
    return x - Math.floor(x);
  }

  // =========================================================
  // 1. CALM SEAMLESS GRASS TILES (4 soft watercolor variations, zero repetitive dark tufts)
  // =========================================================
  function drawGrassVariant(variant) {
    const W = 76, H = 40, cx = 38, cy = 20;
    const { c, ctx } = makeCanvas(W, H);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, 1);
    ctx.lineTo(W - 1, cy);
    ctx.lineTo(cx, H - 1);
    ctx.lineTo(1, cy);
    ctx.closePath();
    ctx.clip();

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#C7EDD6');
    grad.addColorStop(0.55, '#BFE8CF');
    grad.addColorStop(1, '#B6E2C7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle organic lawn light/shade variation only (details placed separately across world)
    for (let i = 0; i < 3; i++) {
      const rx = 20 + seeded(variant * 19 + i * 7) * 36;
      const ry = 11 + seeded(variant * 23 + i * 11) * 18;
      const rad = 10 + seeded(variant * 13 + i) * 10;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(225, 248, 234, 0.36)' : 'rgba(164, 218, 186, 0.22)';
      ctx.beginPath();
      ctx.ellipse(rx, ry, rad, rad * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Very soft, whisper-light micro grass blades on only 2 variants
    if (variant === 1 || variant === 3) {
      const tx = 28 + variant * 5;
      const ty = 17 + (variant === 3 ? 5 : 0);
      ctx.strokeStyle = 'rgba(122, 186, 148, 0.48)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(tx, ty); ctx.lineTo(tx - 2, ty - 4);
      ctx.moveTo(tx, ty); ctx.lineTo(tx + 1.5, ty - 4.5);
      ctx.stroke();
    }

    ctx.restore();
    save('tile-grass-' + variant + '.png', c);
  }

  // =========================================================
  // 2. SEAMLESS GARDEN PATH BED TILES + VARIED IRREGULAR FLAGSTONE CLUSTERS
  // =========================================================
  function drawPathBedVariant(variant) {
    const W = 76, H = 40, cx = 38, cy = 20;
    const { c, ctx } = makeCanvas(W, H);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, 1);
    ctx.lineTo(W - 1, cy);
    ctx.lineTo(cx, H - 1);
    ctx.lineTo(1, cy);
    ctx.closePath();
    ctx.clip();

    // Base mint grass around edges so path blends seamlessly into lawn
    const grassGrad = ctx.createLinearGradient(0, 0, W, H);
    grassGrad.addColorStop(0, '#C7EDD6');
    grassGrad.addColorStop(1, '#B6E2C7');
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, 0, W, H);

    // Continuous warm sandy soil lane with soft irregular edges
    const soilGrad = ctx.createLinearGradient(8, 6, W - 8, H - 6);
    soilGrad.addColorStop(0, '#F5E9D6');
    soilGrad.addColorStop(0.5, '#EFE0CA');
    soilGrad.addColorStop(1, '#E7D4B9');
    ctx.fillStyle = soilGrad;
    ctx.beginPath();
    ctx.moveTo(cx, 2);
    ctx.bezierCurveTo(cx + 24, 9, W - 5, cy - 2, W - 4, cy + 1);
    ctx.bezierCurveTo(W - 12, cy + 11, cx + 18, H - 3, cx, H - 3);
    ctx.bezierCurveTo(cx - 20, H - 4, 6, cy + 10, 4, cy - 1);
    ctx.bezierCurveTo(6, cy - 11, cx - 18, 6, cx, 2);
    ctx.closePath();
    ctx.fill();

    // Soft tiny pebbles & sand texture
    ctx.fillStyle = 'rgba(210, 184, 152, 0.55)';
    for (let i = 0; i < 4; i++) {
      const px = 22 + seeded(variant * 29 + i * 7) * 32;
      const py = 13 + seeded(variant * 31 + i * 5) * 14;
      ctx.beginPath();
      ctx.ellipse(px, py, 2.2, 1.3, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    save('tile-path-' + variant + '.png', c);
  }

  // Cross-tile irregular stepping stones (placed freely across path tiles with varied size/spacing)
  function drawFlagstoneCluster(variant) {
    const W = 84, H = 50;
    const { c, ctx } = makeCanvas(W, H);

    function drawFlatPolygonStone(pts, fillTop, fillRim) {
      // Soft ground contact edge
      ctx.fillStyle = 'rgba(73, 59, 89, 0.12)';
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x + 1, y + 2.5) : ctx.lineTo(x + 1, y + 2.5)));
      ctx.closePath();
      ctx.fill();

      // Stone thickness rim
      ctx.fillStyle = fillRim;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y + 2) : ctx.lineTo(x, y + 2)));
      ctx.closePath();
      ctx.fill();

      // Top face with smooth rounded-polygon feel
      ctx.fillStyle = fillTop;
      ctx.strokeStyle = 'rgba(73, 59, 89, 0.34)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Upper-left sunlit top highlight
      const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
      const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy - 1, 5, 2.2, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (variant === 0) {
      // Large irregular main slab + 2 small satellite pebbles
      drawFlatPolygonStone(
        [[24, 22], [41, 14], [58, 20], [55, 31], [36, 35], [22, 29]],
        '#FFF8ED',
        '#D7C1A8',
      );
      drawFlatPolygonStone(
        [[60, 26], [70, 23], [73, 30], [63, 33]],
        '#F7EAD7',
        '#CDB59B',
      );
      drawFlatPolygonStone(
        [[11, 27], [19, 25], [21, 31], [13, 33]],
        '#FAF0E2',
        '#CDB59B',
      );
    } else if (variant === 1) {
      // Twin medium asymmetric stepping slabs + moss tuft
      drawFlatPolygonStone(
        [[18, 21], [33, 15], [44, 21], [38, 30], [20, 29]],
        '#FAF0E2',
        '#D2BBA1',
      );
      drawFlatPolygonStone(
        [[45, 24], [61, 19], [68, 27], [56, 34], [43, 31]],
        '#FFF9F0',
        '#D7C1A8',
      );
      // Tiny grass sprig peeking between stones
      ctx.strokeStyle = '#73B991';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(41, 31); ctx.lineTo(39.5, 26);
      ctx.moveTo(41, 31); ctx.lineTo(42.5, 27);
      ctx.stroke();
    } else {
      // Three-stone natural cluster with varying angles
      drawFlatPolygonStone(
        [[29, 16], [46, 13], [54, 20], [43, 26], [28, 23]],
        '#FFF9F0',
        '#D7C1A8',
      );
      drawFlatPolygonStone(
        [[20, 28], [33, 25], [38, 32], [25, 36], [17, 32]],
        '#F6E8D4',
        '#CBB398',
      );
      drawFlatPolygonStone(
        [[47, 26], [62, 23], [67, 31], [54, 35], [45, 31]],
        '#FFF6E8',
        '#D2BBA1',
      );
    }

    save('path-stones-' + variant + '.png', c);
  }

  // =========================================================
  // 3. ORGANIC STORYBOOK POND
  // =========================================================
  function drawOrganicPond() {
    const W = 320, H = 190;
    const { c, ctx } = makeCanvas(W, H);

    function tracePond(offsetY = 0, scale = 1) {
      ctx.save();
      ctx.translate(W / 2, H / 2 + offsetY);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.moveTo(-18, -58);
      ctx.bezierCurveTo(36, -66, 94, -44, 118, -10);
      ctx.bezierCurveTo(136, 16, 102, 46, 56, 56);
      ctx.bezierCurveTo(14, 66, -12, 48, -48, 56);
      ctx.bezierCurveTo(-84, 64, -114, 42, -118, 12);
      ctx.bezierCurveTo(-122, -18, -88, -46, -54, -54);
      ctx.bezierCurveTo(-40, -57, -28, -56, -18, -58);
      ctx.closePath();
      ctx.restore();
    }

    tracePond(1, 1.07);
    ctx.fillStyle = '#A7DABF';
    ctx.fill();

    tracePond(0, 1.02);
    ctx.fillStyle = '#DFCBB2';
    ctx.fill();
    ctx.strokeStyle = 'rgba(73, 59, 89, 0.34)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.save();
    tracePond(4, 0.96);
    ctx.clip();

    const wg = ctx.createRadialGradient(W * 0.44, H * 0.46, 10, W * 0.5, H * 0.52, 130);
    wg.addColorStop(0, '#DFF3FF');
    wg.addColorStop(0.5, '#BEE5FD');
    wg.addColorStop(1, '#98D2F5');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, H);

    tracePond(-6, 0.97);
    ctx.strokeStyle = 'rgba(73, 59, 89, 0.14)';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 1.6;
    for (const [rx, ry, rw] of [[106, 76, 22], [208, 86, 20], [126, 122, 26], [212, 118, 18]]) {
      ctx.beginPath();
      ctx.moveTo(rx - rw / 2, ry);
      ctx.quadraticCurveTo(rx, ry - 2.5, rx + rw / 2, ry);
      ctx.stroke();
    }
    ctx.restore();

    for (const [px, py, rx, ry, col] of [
      [82, 54, 7, 4.5, '#DCD6FF'],
      [92, 58, 5, 3.2, '#E9DFD3'],
      [234, 68, 8, 5, '#D4CCE3'],
      [246, 75, 5.5, 3.5, '#FFF8ED'],
      [96, 146, 7.5, 4.5, '#DCD6FF'],
      [208, 138, 6.5, 4, '#E9DFD3'],
    ]) {
      ctx.fillStyle = 'rgba(73, 59, 89, 0.14)';
      ctx.beginPath(); ctx.ellipse(px + 1, py + 1.5, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col;
      ctx.strokeStyle = 'rgba(73, 59, 89, 0.34)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.strokeStyle = '#68AC86';
    ctx.lineWidth = 1.4;
    for (const [gx, gy] of [[135, 36], [198, 42], [72, 126], [238, 124]]) {
      ctx.beginPath();
      ctx.moveTo(gx, gy); ctx.lineTo(gx - 2, gy - 6);
      ctx.moveTo(gx, gy); ctx.lineTo(gx + 1.5, gy - 7);
      ctx.moveTo(gx, gy); ctx.lineTo(gx + 4, gy - 5);
      ctx.stroke();
    }

    function drawLilyPad(lx, ly, r, hasFlower) {
      ctx.fillStyle = 'rgba(73, 59, 89, 0.12)';
      ctx.beginPath(); ctx.ellipse(lx + 1, ly + 2, r, r * 0.58, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8FD2AE';
      ctx.strokeStyle = 'rgba(73, 59, 89, 0.35)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.ellipse(lx, ly, r, r * 0.58, 0, 0.25, Math.PI * 1.9);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (hasFlower) {
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.fillStyle = '#FFD6E7';
          ctx.beginPath();
          ctx.ellipse(lx + Math.cos(a) * 4, ly - 2 + Math.sin(a) * 2.5, 3.2, 2.2, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath(); ctx.arc(lx, ly - 2, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    drawLilyPad(98, 96, 11, true);
    drawLilyPad(116, 108, 7.5, false);
    drawLilyPad(222, 100, 10, true);

    function drawReeds(rx, ry) {
      ctx.strokeStyle = '#6DB88E'; ctx.lineWidth = 2;
      for (const [dx, h] of [[-4, 18], [0, 22], [4, 15]]) {
        ctx.beginPath();
        ctx.moveTo(rx + dx, ry);
        ctx.quadraticCurveTo(rx + dx * 1.4, ry - h * 0.55, rx + dx * 1.8, ry - h);
        ctx.stroke();
      }
      ctx.fillStyle = '#A87D62';
      ctx.beginPath(); ctx.ellipse(rx + 0.5, ry - 20, 2.4, 4.5, 0.08, 0, Math.PI * 2); ctx.fill();
    }
    drawReeds(64, 92);
    drawReeds(258, 110);

    save('pond-organic.png', c);
  }

  // =========================================================
  // 3B. MAIN-GAME ORGANIC POND (Fitted to WelcomeGardenMap cols 11..13, rows 6..12)
  // =========================================================
  function drawMainGardenPond() {
    // In isometric coords centered at (col=12, row=9):
    // top-right (12, 6) = (+108, -54), bottom-left (12, 12) = (-108, +54)
    // bridge crosses at row 9..10 (slightly below center: y ~ +9px)
    const W = 380, H = 240;
    const { c, ctx } = makeCanvas(W, H);

    function traceMainPond(offsetY = 0, scale = 1) {
      ctx.save();
      ctx.translate(W / 2, H / 2 + offsetY);
      ctx.scale(scale, scale);
      ctx.beginPath();
      // Elongated organic NE-SW pond matching rows 6..12, cols 11..13
      ctx.moveTo(48, -74);
      ctx.bezierCurveTo(108, -88, 152, -56, 134, -14);
      ctx.bezierCurveTo(118, 22, 68, 52, 8, 72);
      ctx.bezierCurveTo(-56, 92, -130, 82, -148, 44);
      ctx.bezierCurveTo(-162, 12, -124, -26, -68, -48);
      ctx.bezierCurveTo(-22, -66, 8, -66, 48, -74);
      ctx.closePath();
      ctx.restore();
    }

    // Soft mossy grass border
    traceMainPond(1, 1.06);
    ctx.fillStyle = '#A7DABF';
    ctx.fill();

    // Cream-earth bank wall
    traceMainPond(0, 1.02);
    ctx.fillStyle = '#DFCBB2';
    ctx.fill();
    ctx.strokeStyle = 'rgba(73, 59, 89, 0.34)';
    ctx.lineWidth = 1.7;
    ctx.stroke();

    // Water fill
    ctx.save();
    traceMainPond(4, 0.96);
    ctx.clip();

    const wg = ctx.createRadialGradient(W * 0.48, H * 0.46, 16, W * 0.5, H * 0.52, 165);
    wg.addColorStop(0, '#DFF3FF');
    wg.addColorStop(0.55, '#BEE5FD');
    wg.addColorStop(1, '#98D2F5');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W, H);

    // Top bank shadow on water
    traceMainPond(-6, 0.97);
    ctx.strokeStyle = 'rgba(73, 59, 89, 0.14)';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Gentle water caustics
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 1.6;
    for (const [rx, ry, rw] of [[218, 86, 24], [250, 108, 18], [136, 148, 26], [104, 170, 20]]) {
      ctx.beginPath();
      ctx.moveTo(rx - rw / 2, ry);
      ctx.quadraticCurveTo(rx, ry - 2.5, rx + rw / 2, ry);
      ctx.stroke();
    }
    ctx.restore();

    // Shoreline pebbles
    for (const [px, py, rx, ry, col] of [
      [176, 56, 7.5, 4.5, '#DCD6FF'],
      [190, 52, 5, 3.2, '#E9DFD3'],
      [304, 96, 8, 5, '#D4CCE3'],
      [78, 162, 7.5, 4.5, '#DCD6FF'],
      [164, 188, 6.5, 4, '#E9DFD3'],
    ]) {
      ctx.fillStyle = 'rgba(73, 59, 89, 0.14)';
      ctx.beginPath(); ctx.ellipse(px + 1, py + 1.5, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col;
      ctx.strokeStyle = 'rgba(73, 59, 89, 0.34)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Overhanging grass tufts on bank
    ctx.strokeStyle = '#68AC86';
    ctx.lineWidth = 1.4;
    for (const [gx, gy] of [[248, 50], [110, 86], [262, 148], [122, 188]]) {
      ctx.beginPath();
      ctx.moveTo(gx, gy); ctx.lineTo(gx - 2, gy - 6);
      ctx.moveTo(gx, gy); ctx.lineTo(gx + 1.5, gy - 7);
      ctx.moveTo(gx, gy); ctx.lineTo(gx + 4, gy - 5);
      ctx.stroke();
    }

    function drawLilyPad(lx, ly, r, hasFlower) {
      ctx.fillStyle = 'rgba(73, 59, 89, 0.12)';
      ctx.beginPath(); ctx.ellipse(lx + 1, ly + 2, r, r * 0.58, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8FD2AE';
      ctx.strokeStyle = 'rgba(73, 59, 89, 0.35)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.ellipse(lx, ly, r, r * 0.58, 0, 0.25, Math.PI * 1.9);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (hasFlower) {
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.fillStyle = '#FFD6E7';
          ctx.beginPath();
          ctx.ellipse(lx + Math.cos(a) * 4, ly - 2 + Math.sin(a) * 2.5, 3.2, 2.2, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath(); ctx.arc(lx, ly - 2, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Placed in top & bottom lobes clear of the bridge across center
    drawLilyPad(236, 76, 11, true);
    drawLilyPad(254, 86, 7.5, false);
    drawLilyPad(118, 152, 10.5, true);
    drawLilyPad(138, 164, 7, false);

    function drawReeds(rx, ry) {
      ctx.strokeStyle = '#6DB88E'; ctx.lineWidth = 2;
      for (const [dx, h] of [[-4, 18], [0, 22], [4, 15]]) {
        ctx.beginPath();
        ctx.moveTo(rx + dx, ry);
        ctx.quadraticCurveTo(rx + dx * 1.4, ry - h * 0.55, rx + dx * 1.8, ry - h);
        ctx.stroke();
      }
      ctx.fillStyle = '#A87D62';
      ctx.beginPath(); ctx.ellipse(rx + 0.5, ry - 20, 2.4, 4.5, 0.08, 0, Math.PI * 2); ctx.fill();
    }
    drawReeds(290, 82);
    drawReeds(74, 144);

    save('pond-garden-organic.png', c);
  }

  // =========================================================
  // 4. UNIFIED ARCHED WOODEN BRIDGE
  // =========================================================
  function drawUnifiedBridge() {
    const W = 190, H = 128;
    const { c, ctx } = makeCanvas(W, H);

    ctx.fillStyle = 'rgba(73, 105, 138, 0.25)';
    ctx.beginPath();
    ctx.moveTo(26, 72);
    ctx.quadraticCurveTo(92, 92, 160, 112);
    ctx.lineTo(176, 94);
    ctx.quadraticCurveTo(108, 72, 46, 56);
    ctx.closePath();
    ctx.fill();

    function drawRail(x1, y1, x2, y2, ctrlYOffset, isFront) {
      const posts = [0, 0.5, 1];
      ctx.strokeStyle = INK;
      ctx.lineWidth = isFront ? 5.2 : 4.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1 - 20);
      ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - 20 - ctrlYOffset, x2, y2 - 20);
      ctx.stroke();

      ctx.strokeStyle = isFront ? '#DDA77B' : '#C68E62';
      ctx.lineWidth = isFront ? 3.2 : 2.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1 - 20);
      ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - 20 - ctrlYOffset, x2, y2 - 20);
      ctx.stroke();

      for (const t of posts) {
        const px = x1 + (x2 - x1) * t;
        const arch = 4 * t * (1 - t) * ctrlYOffset;
        const py = y1 + (y2 - y1) * t - arch;
        ctx.fillStyle = isFront ? '#B97F52' : '#A66F45';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(px - 3.5, py - 24, 7, 25, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath();
        ctx.arc(px, py - 24.5, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    drawRail(48, 44, 158, 86, 12, false);

    ctx.fillStyle = '#9E6841';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(22, 62);
    ctx.quadraticCurveTo(78, 66, 134, 102);
    ctx.lineTo(134, 111);
    ctx.quadraticCurveTo(78, 76, 22, 70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const numPlanks = 10;
    for (let i = 0; i < numPlanks; i++) {
      const t0 = i / numPlanks;
      const t1 = (i + 0.86) / numPlanks;
      const arch0 = 12 * 4 * t0 * (1 - t0);
      const arch1 = 12 * 4 * t1 * (1 - t1);

      const ax0 = 24 + 110 * t0, ay0 = 62 + 40 * t0 - arch0;
      const ax1 = 24 + 110 * t1, ay1 = 62 + 40 * t1 - arch1;
      const bx0 = ax0 + 26, by0 = ay0 - 18;
      const bx1 = ax1 + 26, by1 = ay1 - 18;

      ctx.fillStyle = i % 2 === 0 ? '#E8BA8E' : '#DDA97B';
      ctx.strokeStyle = 'rgba(73, 59, 89, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(ax0, ay0);
      ctx.lineTo(bx0, by0);
      ctx.lineTo(bx1, by1);
      ctx.lineTo(ax1, ay1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(73, 59, 89, 0.45)';
      ctx.beginPath();
      ctx.arc((ax0 + ax1) / 2 + 4, (ay0 + ay1) / 2 - 2.5, 0.9, 0, Math.PI * 2);
      ctx.arc((bx0 + bx1) / 2 - 4, (by0 + by1) / 2 + 2.5, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    drawRail(24, 62, 134, 102, 12, true);
    save('prop-bridge-unified.png', c);
  }

  // =========================================================
  // 5. 2.5D ISOMETRIC COTTAGE
  // =========================================================
  function drawIsometricCottage() {
    const W = 240, H = 220;
    const { c, ctx } = makeCanvas(W, H);

    ctx.fillStyle = 'rgba(73, 59, 89, 0.16)';
    ctx.beginPath();
    ctx.ellipse(128, 178, 86, 36, 0.12, 0, Math.PI * 2);
    ctx.fill();

    const L = { x: 42, y: 146 };
    const F = { x: 114, y: 182 };
    const R = { x: 194, y: 142 };
    const B = { x: 122, y: 106 };
    const wallH = 56;
    const roofPeakOffset = 46;

    ctx.fillStyle = '#FFF8ED';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(L.x, L.y); ctx.lineTo(F.x, F.y); ctx.lineTo(F.x, F.y - wallH); ctx.lineTo(L.x, L.y - wallH);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#BFE8CF';
    ctx.beginPath();
    ctx.moveTo(L.x, L.y); ctx.lineTo(F.x, F.y); ctx.lineTo(F.x, F.y - 12); ctx.lineTo(L.x, L.y - 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    const midSideTop = { x: (F.x + R.x) / 2, y: (F.y + R.y) / 2 - wallH - roofPeakOffset };
    const sideWallGrad = ctx.createLinearGradient(F.x, F.y - wallH, R.x, R.y);
    sideWallGrad.addColorStop(0, '#F5ECE2');
    sideWallGrad.addColorStop(1, '#E8DFEE');
    ctx.fillStyle = sideWallGrad;
    ctx.beginPath();
    ctx.moveTo(F.x, F.y); ctx.lineTo(R.x, R.y); ctx.lineTo(R.x, R.y - wallH);
    ctx.lineTo(midSideTop.x, midSideTop.y); ctx.lineTo(F.x, F.y - wallH);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#A8D8BC';
    ctx.beginPath();
    ctx.moveTo(F.x, F.y); ctx.lineTo(R.x, R.y); ctx.lineTo(R.x, R.y - 12); ctx.lineTo(F.x, F.y - 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#B98258';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(L.x + 2, L.y - 2); ctx.lineTo(L.x + 2, L.y - wallH + 2);
    ctx.moveTo(F.x, F.y - 2); ctx.lineTo(F.x, F.y - wallH + 2);
    ctx.moveTo(R.x - 2, R.y - 2); ctx.lineTo(R.x - 2, R.y - wallH + 2);
    ctx.stroke();

    const doorCX = (L.x + F.x) / 2;
    const doorCY = (L.y + F.y) / 2;
    ctx.fillStyle = '#EBD9C5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(doorCX - 13, doorCY - 2);
    ctx.lineTo(doorCX + 11, doorCY + 10);
    ctx.lineTo(doorCX + 19, doorCY + 6);
    ctx.lineTo(doorCX - 5, doorCY - 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#C98F63';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(doorCX - 10, doorCY - 5);
    ctx.lineTo(doorCX + 10, doorCY + 5);
    ctx.lineTo(doorCX + 10, doorCY - 28);
    ctx.quadraticCurveTo(doorCX, doorCY - 44, doorCX - 10, doorCY - 38);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#FFE8A3';
    ctx.beginPath(); ctx.ellipse(doorCX, doorCY - 23, 3.5, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(doorCX + 5.5, doorCY - 12, 2, 0, Math.PI * 2); ctx.fill();

    const winX = (F.x + R.x) / 2;
    const winY = (F.y + R.y) / 2 - 26;
    ctx.fillStyle = '#FFE8A3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(winX, winY, 10, 12, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#9E6B47';
    ctx.beginPath();
    ctx.moveTo(winX - 8, winY + 2); ctx.lineTo(winX + 8, winY - 2);
    ctx.moveTo(winX, winY - 11); ctx.lineTo(winX, winY + 11);
    ctx.stroke();

    ctx.fillStyle = '#B98258';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(winX - 13, winY + 15);
    ctx.lineTo(winX + 13, winY + 2);
    ctx.lineTo(winX + 13, winY + 10);
    ctx.lineTo(winX - 13, winY + 23);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    for (const [bx, by, bcol] of [
      [winX - 7, winY + 11, '#FFD6E7'],
      [winX, winY + 7.5, '#FFE8A3'],
      [winX + 7, winY + 4, '#FFD6E7'],
    ]) {
      ctx.fillStyle = '#7CC9A1';
      ctx.beginPath(); ctx.arc(bx, by + 2, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = bcol;
      ctx.beginPath(); ctx.arc(bx, by, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF8ED';
      ctx.beginPath(); ctx.arc(bx, by, 1.5, 0, Math.PI * 2); ctx.fill();
    }

    const chX = 96, chY = 24;
    ctx.fillStyle = '#DCD6FF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(chX - 9, chY + 26); ctx.lineTo(chX - 9, chY); ctx.lineTo(chX + 9, chY - 6); ctx.lineTo(chX + 9, chY + 22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#C5BBF5';
    ctx.beginPath(); ctx.ellipse(chX, chY - 3, 11, 5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    const peakBack = { x: (L.x + B.x) / 2, y: (L.y + B.y) / 2 - wallH - roofPeakOffset };
    const peakFront = { x: midSideTop.x, y: midSideTop.y };
    const eaveL = { x: L.x - 10, y: L.y - wallH + 4 };
    const eaveF = { x: F.x - 6, y: F.y - wallH + 10 };

    const roofGrad = ctx.createLinearGradient(peakBack.x, peakBack.y, eaveF.x, eaveF.y);
    roofGrad.addColorStop(0, '#FFE4EE');
    roofGrad.addColorStop(0.6, '#FFD0E2');
    roofGrad.addColorStop(1, '#F6B1CC');

    ctx.fillStyle = roofGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(peakBack.x, peakBack.y - 4);
    ctx.lineTo(peakFront.x + 6, peakFront.y - 2);
    ctx.lineTo(eaveF.x, eaveF.y);
    ctx.lineTo(eaveL.x, eaveL.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(182, 92, 128, 0.42)';
    ctx.lineWidth = 1.2;
    for (let row = 1; row <= 3; row++) {
      const t = row / 4;
      const sx = peakBack.x + (eaveL.x - peakBack.x) * t;
      const sy = peakBack.y - 4 + (eaveL.y - (peakBack.y - 4)) * t;
      const ex = peakFront.x + 6 + (eaveF.x - (peakFront.x + 6)) * t;
      const ey = peakFront.y - 2 + (eaveF.y - (peakFront.y - 2)) * t;
      const scallops = 6;
      ctx.beginPath();
      for (let s = 0; s < scallops; s++) {
        const u0 = s / scallops, u1 = (s + 1) / scallops;
        const x0 = sx + (ex - sx) * u0, y0 = sy + (ey - sy) * u0;
        const x1 = sx + (ex - sx) * u1, y1 = sy + (ey - sy) * u1;
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 4.5, x1, y1);
      }
      ctx.stroke();
    }

    const eaveR = { x: R.x + 10, y: R.y - wallH + 4 };
    ctx.fillStyle = '#FFF8ED';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(eaveF.x, eaveF.y); ctx.lineTo(peakFront.x + 6, peakFront.y - 2);
    ctx.lineTo(eaveR.x, eaveR.y); ctx.lineTo(eaveR.x - 4, eaveR.y - 5);
    ctx.lineTo(peakFront.x + 4, peakFront.y - 7); ctx.lineTo(eaveF.x - 2, eaveF.y - 5);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#6DB88E';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(L.x + 8, L.y - 6);
    ctx.quadraticCurveTo(L.x + 16, L.y - 22, L.x + 9, L.y - 38);
    ctx.stroke();
    for (const [lx, ly, rot] of [[L.x + 10, L.y - 16, -0.4], [L.x + 15, L.y - 26, 0.5], [L.x + 9, L.y - 34, -0.3]]) {
      ctx.fillStyle = '#9ED8B6';
      ctx.strokeStyle = 'rgba(73, 59, 89, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(lx, ly, 4.5, 2.5, rot, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (const [rx, ry, col] of [[L.x + 13, L.y - 20, '#FFD6E7'], [L.x + 11, L.y - 30, '#FFE8A3']]) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(rx, ry, 2.8, 0, Math.PI * 2); ctx.fill();
    }

    save('prop-cottage-25d.png', c);
  }

  // =========================================================
  // 6. STORYBOOK PINK & GREEN TREES (2 Canopy Shapes Each)
  // =========================================================
  function drawTrunkVariant(name, curvedDir, accentColors) {
    const W = 120, H = 140;
    const { c, ctx } = makeCanvas(W, H);

    ctx.fillStyle = 'rgba(73, 59, 89, 0.16)';
    ctx.beginPath();
    ctx.ellipse(66, 122, 34, 13, 0.08, 0, Math.PI * 2);
    ctx.fill();

    const tg = ctx.createLinearGradient(44, 64, 74, 120);
    tg.addColorStop(0, '#A87D70');
    tg.addColorStop(1, '#7D5852');
    ctx.fillStyle = tg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(52 + curvedDir * 2, 66);
    ctx.quadraticCurveTo(51, 102, 43, 120);
    ctx.quadraticCurveTo(60, 126, 77, 120);
    ctx.quadraticCurveTo(69, 102, 68 + curvedDir * 2, 66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(73, 59, 89, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(57, 82); ctx.quadraticCurveTo(56, 98, 54, 110);
    ctx.moveTo(64, 88); ctx.quadraticCurveTo(65, 100, 67, 112);
    ctx.stroke();

    ctx.fillStyle = accentColors[0];
    ctx.beginPath(); ctx.arc(46, 120, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = accentColors[1];
    ctx.beginPath(); ctx.arc(45, 118, 2.5, 0, Math.PI * 2); ctx.fill();

    save(name, c);
  }

  function drawCanopyRound(name, palette, isBlossom) {
    const W = 124, H = 112;
    const { c, ctx } = makeCanvas(W, H);

    function trace(dy) {
      ctx.beginPath();
      ctx.moveTo(22, 64 + dy);
      ctx.bezierCurveTo(10, 45 + dy, 26, 26 + dy, 43, 30 + dy);
      ctx.bezierCurveTo(48, 12 + dy, 76, 12 + dy, 81, 30 + dy);
      ctx.bezierCurveTo(99, 26 + dy, 114, 46 + dy, 101, 65 + dy);
      ctx.bezierCurveTo(108, 80 + dy, 89, 92 + dy, 73, 87 + dy);
      ctx.bezierCurveTo(65, 95 + dy, 55, 95 + dy, 47, 87 + dy);
      ctx.bezierCurveTo(29, 91 + dy, 14, 78 + dy, 22, 64 + dy);
      ctx.closePath();
    }

    trace(3);
    ctx.fillStyle = palette.shade;
    ctx.fill();

    trace(0);
    const cg = ctx.createRadialGradient(48, 38, 10, 62, 56, 54);
    cg.addColorStop(0, palette.light);
    cg.addColorStop(0.55, palette.mid);
    cg.addColorStop(1, palette.edge);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.stroke();

    ctx.fillStyle = palette.highlight;
    ctx.beginPath(); ctx.ellipse(52, 36, 16, 10, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(37, 56, 13, 9, -0.2, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = palette.arc;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(46, 51, 12, 0.3, 2.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(74, 49, 11, 0.6, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(60, 69, 13, 0.2, 2.2); ctx.stroke();

    if (isBlossom) {
      for (const [bx, by, centerCol] of [[44, 34, '#FFE8A3'], [74, 38, '#F49AC1'], [31, 61, '#FFE8A3'], [62, 54, '#FFE8A3'], [87, 59, '#F49AC1'], [52, 72, '#FFE8A3']]) {
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.fillStyle = '#FFF8ED';
          ctx.beginPath(); ctx.arc(bx + Math.cos(a) * 3.2, by + Math.sin(a) * 3.2, 2.1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = centerCol;
        ctx.beginPath(); ctx.arc(bx, by, 1.7, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      for (const [bx, by, col] of [[42, 38, '#FFE8A3'], [75, 42, '#FFD6E7'], [35, 62, '#FFF8ED'], [66, 65, '#FFE8A3']]) {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(bx, by, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED';
        ctx.beginPath(); ctx.arc(bx, by, 1.1, 0, Math.PI * 2); ctx.fill();
      }
    }

    save(name, c);
  }

  function drawCanopyTwinCluster(name, palette, isBlossom) {
    const W = 128, H = 120;
    const { c, ctx } = makeCanvas(W, H);

    // Taller, asymmetrical twin-crown storybook silhouette
    function trace(dy) {
      ctx.beginPath();
      ctx.moveTo(26, 74 + dy);
      ctx.bezierCurveTo(16, 56 + dy, 26, 38 + dy, 40, 39 + dy);
      ctx.bezierCurveTo(40, 14 + dy, 74, 10 + dy, 78, 32 + dy);
      ctx.bezierCurveTo(96, 26 + dy, 112, 42 + dy, 104, 62 + dy);
      ctx.bezierCurveTo(114, 78 + dy, 96, 94 + dy, 78, 91 + dy);
      ctx.bezierCurveTo(64, 98 + dy, 42, 95 + dy, 34, 88 + dy);
      ctx.bezierCurveTo(22, 86 + dy, 20, 78 + dy, 26, 74 + dy);
      ctx.closePath();
    }

    trace(3);
    ctx.fillStyle = palette.shade;
    ctx.fill();

    trace(0);
    const cg = ctx.createRadialGradient(54, 34, 8, 64, 58, 56);
    cg.addColorStop(0, palette.light);
    cg.addColorStop(0.55, palette.mid);
    cg.addColorStop(1, palette.edge);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.stroke();

    ctx.fillStyle = palette.highlight;
    ctx.beginPath(); ctx.ellipse(56, 32, 15, 11, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(84, 50, 12, 9, 0.2, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = palette.arc;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(46, 54, 11, 0.4, 2.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(76, 62, 12, 0.3, 2.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(56, 74, 13, 0.2, 2.0); ctx.stroke();

    if (isBlossom) {
      for (const [bx, by, col] of [[56, 28, '#FFE8A3'], [40, 52, '#F49AC1'], [84, 48, '#FFE8A3'], [66, 66, '#F49AC1'], [48, 78, '#FFE8A3']]) {
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.fillStyle = '#FFF8ED';
          ctx.beginPath(); ctx.arc(bx + Math.cos(a) * 3, by + Math.sin(a) * 3, 2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(bx, by, 1.6, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      for (const [bx, by, col] of [[56, 30, '#FFE8A3'], [86, 52, '#FFD6E7'], [42, 66, '#FFE8A3'], [70, 74, '#FFF8ED']]) {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(bx, by, 2.7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED';
        ctx.beginPath(); ctx.arc(bx, by, 1, 0, Math.PI * 2); ctx.fill();
      }
    }

    save(name, c);
  }

  const PINK_PALETTE = {
    light: '#FFF1F7',
    mid: '#FFD6E7',
    edge: '#F5B0CB',
    shade: '#EAA0BD',
    highlight: 'rgba(255, 245, 250, 0.58)',
    arc: 'rgba(196, 110, 146, 0.45)',
  };

  const GREEN_PALETTE = {
    light: '#E3F8EA',
    mid: '#BFE8CF',
    edge: '#92D3AE',
    shade: '#7EC39D',
    highlight: 'rgba(244, 255, 247, 0.56)',
    arc: 'rgba(84, 148, 114, 0.45)',
  };

  // =========================================================
  // 7. BUSHES, WILDFLOWER PATCHES & GRASS TUFTS
  // =========================================================
  function drawBushes() {
    // Bush A (Mint + pink/yellow blossoms)
    {
      const W = 68, H = 48;
      const { c, ctx } = makeCanvas(W, H);
      ctx.fillStyle = 'rgba(73, 59, 89, 0.14)';
      ctx.beginPath(); ctx.ellipse(35, 39, 23, 8, 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(12, 33);
      ctx.bezierCurveTo(8, 22, 18, 17, 23, 20);
      ctx.bezierCurveTo(26, 10, 42, 10, 45, 20);
      ctx.bezierCurveTo(52, 17, 60, 23, 56, 33);
      ctx.bezierCurveTo(52, 40, 16, 40, 12, 33);
      ctx.closePath();
      const bg = ctx.createLinearGradient(16, 12, 52, 38);
      bg.addColorStop(0, '#D4F3DF'); bg.addColorStop(0.55, '#BFE8CF'); bg.addColorStop(1, '#98D4B2');
      ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(84, 148, 114, 0.45)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(28, 26, 7, 0.3, 2.3); ctx.stroke();
      ctx.beginPath(); ctx.arc(41, 27, 7, 0.4, 2.4); ctx.stroke();
      for (const [fx, fy, col] of [[22, 26, '#FFD6E7'], [35, 20, '#FFE8A3'], [45, 29, '#FFD6E7']]) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(fx, fy, 3.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED'; ctx.beginPath(); ctx.arc(fx, fy, 1.2, 0, Math.PI * 2); ctx.fill();
      }
      save('prop-bush.png', c);
    }

    // Bush B (Smaller low lavender-blossom shrub)
    {
      const W = 54, H = 40;
      const { c, ctx } = makeCanvas(W, H);
      ctx.fillStyle = 'rgba(73, 59, 89, 0.14)';
      ctx.beginPath(); ctx.ellipse(28, 33, 18, 6.5, 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, 28);
      ctx.bezierCurveTo(7, 19, 17, 13, 26, 15);
      ctx.bezierCurveTo(36, 11, 47, 18, 44, 28);
      ctx.bezierCurveTo(39, 34, 14, 34, 10, 28);
      ctx.closePath();
      const bg = ctx.createLinearGradient(12, 12, 42, 32);
      bg.addColorStop(0, '#DCF5E6'); bg.addColorStop(1, '#A4DAB9');
      ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
      for (const [fx, fy, col] of [[19, 23, '#DCD6FF'], [29, 19, '#FFD6E7'], [37, 25, '#FFE8A3']]) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(fx, fy, 2.7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF8ED'; ctx.beginPath(); ctx.arc(fx, fy, 1.1, 0, Math.PI * 2); ctx.fill();
      }
      save('prop-bush-b.png', c);
    }

    // Wildflower & grass tuft accent clusters (placed organically, never per-tile)
    for (let v = 0; v < 2; v++) {
      const W = 44, H = 30;
      const { c, ctx } = makeCanvas(W, H);
      ctx.strokeStyle = '#6FB58D';
      ctx.lineWidth = 1.3;
      const tufts = v === 0 ? [[14, 21], [28, 17]] : [[22, 20]];
      for (const [tx, ty] of tufts) {
        ctx.beginPath();
        ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx - 2, ty - 5, tx - 4, ty - 7);
        ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + 0.5, ty - 5.5, tx + 0.5, ty - 8);
        ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + 3, ty - 4.5, tx + 4.5, ty - 6);
        ctx.stroke();
      }
      const flowers = v === 0
        ? [[20, 14, '#FFD6E7'], [31, 21, '#FFE8A3']]
        : [[14, 17, '#DCD6FF'], [27, 13, '#FFD6E7'], [32, 22, '#FFF8ED']];
      for (const [fx, fy, col] of flowers) {
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 2.2, fy + Math.sin(a) * 1.5, 1.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath(); ctx.arc(fx, fy, 1.2, 0, Math.PI * 2); ctx.fill();
      }
      save('wildflower-' + v + '.png', c);
    }
  }

  for (let v = 0; v < 4; v++) drawGrassVariant(v);
  for (let v = 0; v < 3; v++) drawPathBedVariant(v);
  for (let v = 0; v < 3; v++) drawFlagstoneCluster(v);
  drawOrganicPond();
  drawMainGardenPond();
  drawUnifiedBridge();
  drawIsometricCottage();
  drawTrunkVariant('tree-pink-trunk.png', 0, ['#BFE8CF', '#FFD6E7']);
  drawTrunkVariant('tree-green-trunk.png', 1, ['#9FD8B7', '#FFE8A3']);
  drawCanopyRound('tree-pink-canopy.png', PINK_PALETTE, true);
  drawCanopyTwinCluster('tree-pink-canopy-b.png', PINK_PALETTE, true);
  drawCanopyRound('tree-green-canopy.png', GREEN_PALETTE, false);
  drawCanopyTwinCluster('tree-green-canopy-b.png', GREEN_PALETTE, false);
  drawBushes();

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
        await fs.mkdir(OUT_DIR, { recursive: true });
        for (const [name, dataUrl] of entries) {
          const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
          await fs.writeFile(path.join(OUT_DIR, name), Buffer.from(base64, 'base64'));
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
  const port = server.address().port;
  const userDataDir = path.join(os.tmpdir(), `dirra-p0-assets-${Date.now()}`);
  await fs.mkdir(userDataDir, { recursive: true });

  const edge = spawn(
    EDGE_PATH,
    ['--headless', '--disable-gpu', '--no-sandbox', `--user-data-dir=${userDataDir}`, `http://127.0.0.1:${port}/`],
    { stdio: 'ignore' },
  );

  const count = await Promise.race([
    uploadPromise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Timed out')), 20000)),
  ]);

  edge.kill();
  server.close();
  await new Promise((r) => setTimeout(r, 400));
  await fs.rm(userDataDir, { recursive: true, force: true }).catch(() => {});

  console.log(`Exported ${count} refined P0 prototype assets to ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
