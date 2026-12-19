import Phaser from 'phaser';
import { ISO_TILE_HEIGHT, ISO_TILE_WIDTH } from '../utils/isoMath';

export const ITEM_PASTEL_FLOWER_KEY = 'item-pastel-flower';
export const VFX_SPARKLE_STAR_KEY = 'vfx-sparkle-star';

/**
 * Generates crisp, storybook-style pastel textures for Welcome Garden tiles, props, items, and VFX.
 */
export function ensureGardenTextures(scene: Phaser.Scene): void {
  // Always ensure interactive item & VFX textures even when preloaded tile PNGs already exist
  generateItemAndVfx(scene);

  if (scene.textures.exists('tile-grass')) {
    return;
  }

  generateTiles(scene);
  generateCottage(scene);
  generateGazebo(scene);
  generateGallery(scene);
  generateTrailArch(scene);
  generateCastle(scene);
  generateTrees(scene);
  generateSmallProps(scene);
}

function drawIsoDiamond(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  w: number,
  h: number,
  fillColor: number,
  strokeColor?: number,
  strokeAlpha = 0.6,
): void {
  g.fillStyle(fillColor, 1);
  g.beginPath();
  g.moveTo(cx, cy - h / 2);
  g.lineTo(cx + w / 2, cy);
  g.lineTo(cx, cy + h / 2);
  g.lineTo(cx - w / 2, cy);
  g.closePath();
  g.fillPath();

  if (strokeColor !== undefined) {
    g.lineStyle(1.5, strokeColor, strokeAlpha);
    g.strokePath();
  }
}

function generateTiles(scene: Phaser.Scene): void {
  const w = ISO_TILE_WIDTH;
  const h = ISO_TILE_HEIGHT;
  const cx = w / 2;
  const cy = h / 2;

  // Grass tile
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    drawIsoDiamond(g, cx, cy, w, h, 0xbfe8cf, 0xa8d8bc, 0.7);
    g.fillStyle(0xd2f1de, 0.8);
    g.fillCircle(cx - 10, cy - 3, 2);
    g.fillCircle(cx + 12, cy + 4, 1.8);
    g.generateTexture('tile-grass', w, h);
    g.destroy();
  }

  // Flower grass tile
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    drawIsoDiamond(g, cx, cy, w, h, 0xbfe8cf, 0xa8d8bc, 0.7);
    const blooms = [
      { x: cx - 14, y: cy - 2, c: 0xffd6e7 },
      { x: cx + 10, y: cy + 4, c: 0xffe8a3 },
      { x: cx + 2, y: cy - 7, c: 0xdcd6ff },
    ];
    for (const b of blooms) {
      g.fillStyle(b.c, 1);
      g.fillCircle(b.x, b.y, 3.2);
      g.fillStyle(0xfff8ed, 1);
      g.fillCircle(b.x, b.y, 1.3);
    }
    g.generateTexture('tile-flowerGrass', w, h);
    g.destroy();
  }

  // Stepping stone path tile
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    drawIsoDiamond(g, cx, cy, w, h, 0xf7ecd8, 0xe3d2ba, 0.85);
    g.fillStyle(0xfff8ed, 0.95);
    g.fillEllipse(cx - 8, cy - 2, 18, 9);
    g.fillEllipse(cx + 10, cy + 3, 15, 8);
    g.fillEllipse(cx + 6, cy - 6, 11, 6);
    g.generateTexture('tile-path', w, h);
    g.destroy();
  }

  // Water pond tile
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    drawIsoDiamond(g, cx, cy, w, h, 0xb8e2fc, 0x99d2f5, 0.9);
    g.lineStyle(1.6, 0xffffff, 0.75);
    g.lineBetween(cx - 14, cy - 2, cx - 2, cy - 2);
    g.lineBetween(cx + 4, cy + 4, cx + 15, cy + 4);
    g.generateTexture('tile-water', w, h);
    g.destroy();
  }

  // Wooden bridge tile
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    drawIsoDiamond(g, cx, cy, w, h, 0xb8e2fc, 0x99d2f5, 0.5);
    // Warm wooden deck across tile
    drawIsoDiamond(g, cx, cy - 2, w - 4, h - 4, 0xdca77b, 0x9b6b47, 0.9);
    g.lineStyle(1.4, 0xb98258, 0.9);
    g.lineBetween(cx - 18, cy - 6, cx + 4, cy + 6);
    g.lineBetween(cx - 10, cy - 10, cx + 12, cy + 2);
    g.lineBetween(cx - 2, cy - 14, cx + 20, cy - 2);
    // Little bridge posts on upper edge
    g.fillStyle(0x9b6b47, 1);
    g.fillRoundedRect(cx - 18, cy - 16, 4, 10, 2);
    g.fillRoundedRect(cx + 14, cy - 16, 4, 10, 2);
    g.lineStyle(2, 0xc88f62, 1);
    g.lineBetween(cx - 16, cy - 13, cx + 16, cy - 13);
    g.generateTexture('tile-bridge', w, h);
    g.destroy();
  }
}

function generateCottage(scene: Phaser.Scene): void {
  const w = 180;
  const h = 160;
  const g = scene.make.graphics({ x: 0, y: 0 });

  // Soft ground shadow
  g.fillStyle(0x493b59, 0.14);
  g.fillEllipse(90, 138, 146, 42);

  // Cream walls
  g.fillStyle(0xfff8ed, 1);
  g.lineStyle(2, 0x493b59, 0.35);
  g.fillRoundedRect(32, 68, 116, 68, 10);
  g.strokeRoundedRect(32, 68, 116, 68, 10);

  // Mint trim along base
  g.fillStyle(0xbfe8cf, 1);
  g.fillRoundedRect(32, 122, 116, 14, 6);

  // Chimney
  g.fillStyle(0xdcd6ff, 1);
  g.fillRoundedRect(114, 22, 18, 36, 4);
  g.fillStyle(0xffd6e7, 1);
  g.fillCircle(123, 14, 5);
  g.fillCircle(129, 8, 3.5);

  // Scalloped soft-pink roof
  g.fillStyle(0xf8adc9, 1);
  g.beginPath();
  g.moveTo(18, 76);
  g.lineTo(90, 24);
  g.lineTo(162, 76);
  g.closePath();
  g.fillPath();

  g.fillStyle(0xffd6e7, 1);
  g.beginPath();
  g.moveTo(24, 73);
  g.lineTo(90, 28);
  g.lineTo(156, 73);
  g.closePath();
  g.fillPath();

  // Roof ridge accent
  g.lineStyle(3, 0xfff8ed, 0.9);
  g.lineBetween(24, 74, 90, 28);
  g.lineBetween(90, 28, 156, 74);

  // Rounded front door
  g.fillStyle(0xc88f62, 1);
  g.fillRoundedRect(75, 90, 30, 46, { tl: 14, tr: 14, bl: 2, br: 2 });
  g.fillStyle(0xffe8a3, 1);
  g.fillCircle(99, 114, 2.5);

  // Cozy glowing windows
  g.fillStyle(0xffe8a3, 1);
  g.lineStyle(2, 0x493b59, 0.45);
  g.fillCircle(53, 98, 11);
  g.strokeCircle(53, 98, 11);
  g.fillCircle(127, 98, 11);
  g.strokeCircle(127, 98, 11);

  // Flower planter boxes under windows
  g.fillStyle(0xc88f62, 1);
  g.fillRoundedRect(41, 111, 24, 8, 3);
  g.fillRoundedRect(115, 111, 24, 8, 3);
  g.fillStyle(0xffd6e7, 1);
  g.fillCircle(47, 110, 4);
  g.fillCircle(59, 110, 4);
  g.fillCircle(121, 110, 4);
  g.fillCircle(133, 110, 4);

  g.generateTexture('prop-cottage', w, h);
  g.destroy();
}

function generateGazebo(scene: Phaser.Scene): void {
  const w = 150;
  const h = 148;
  const g = scene.make.graphics({ x: 0, y: 0 });

  // Directional soft ground shadow
  g.fillStyle(0x493b59, 0.16);
  g.fillEllipse(78, 129, 122, 38);

  // Stone foundation & raised wood platform with 2.5D front step
  g.fillStyle(0xd9bfa5, 1);
  g.fillEllipse(75, 123, 108, 34);
  g.fillStyle(0xebd2b5, 1);
  g.fillEllipse(75, 118, 102, 30);
  g.fillStyle(0xfff8ed, 1);
  g.lineStyle(1.6, 0x493b59, 0.28);
  g.fillEllipse(75, 113, 96, 26);
  g.strokeEllipse(75, 113, 96, 26);

  // Rear shaded bench rail inside gazebo
  g.fillStyle(0xdca77b, 1);
  g.fillRoundedRect(46, 98, 58, 7, 3);

  // Pillars with side highlight & depth shading
  for (const [px, shaded] of [
    [38, false],
    [60, false],
    [90, true],
    [112, true],
  ] as Array<[number, boolean]>) {
    g.fillStyle(shaded ? 0xf2e6d8 : 0xfff8ed, 1);
    g.lineStyle(1.5, 0x493b59, 0.32);
    g.fillRoundedRect(px - 3.5, 64, 7, 50, 3);
    g.strokeRoundedRect(px - 3.5, 64, 7, 50, 3);
  }

  // Mint & pink scalloped dome roof with shaded right facet
  g.fillStyle(0xa8dec0, 1);
  g.beginPath();
  g.moveTo(22, 68);
  g.lineTo(75, 22);
  g.lineTo(128, 68);
  g.closePath();
  g.fillPath();

  g.fillStyle(0xbfe8cf, 1);
  g.beginPath();
  g.moveTo(22, 68);
  g.lineTo(75, 22);
  g.lineTo(78, 68);
  g.closePath();
  g.fillPath();

  g.lineStyle(1.8, 0x493b59, 0.35);
  g.strokeTriangle(22, 68, 75, 22, 128, 68);

  // Thick roof eave fascia
  g.fillStyle(0xf8adc9, 1);
  g.fillRoundedRect(20, 65, 110, 10, 4);
  g.fillStyle(0xffd6e7, 1);
  g.fillRoundedRect(20, 63, 110, 7, 4);

  // Finial star/orb on top
  g.fillStyle(0xffe8a3, 1);
  g.fillCircle(75, 20, 6);

  g.generateTexture('prop-gazebo', w, h);
  g.destroy();
}

function generateGallery(scene: Phaser.Scene): void {
  const w = 176;
  const h = 156;
  const g = scene.make.graphics({ x: 0, y: 0 });

  // Directional soft shadow
  g.fillStyle(0x493b59, 0.16);
  g.fillEllipse(92, 136, 148, 42);

  // Shaded 2.5D right side wall for isometric volume
  g.fillStyle(0xe8def7, 1);
  g.lineStyle(1.8, 0x493b59, 0.36);
  g.beginPath();
  g.moveTo(136, 66);
  g.lineTo(154, 58);
  g.lineTo(154, 122);
  g.lineTo(136, 132);
  g.closePath();
  g.fillPath();
  g.strokePath();

  // Cream & lavender front gallery walls
  g.fillStyle(0xfff8ed, 1);
  g.lineStyle(2, 0x493b59, 0.36);
  g.fillRoundedRect(26, 66, 112, 66, 8);
  g.strokeRoundedRect(26, 66, 112, 66, 8);

  // Stone foundation & lavender base trim
  g.fillStyle(0xdcd6ff, 1);
  g.fillRoundedRect(26, 118, 112, 14, 5);
  g.fillStyle(0xc5bbf5, 1);
  g.fillRoundedRect(68, 129, 36, 7, 3);

  // Pastel lavender 2.5D roof with overhang lip
  g.fillStyle(0xb6aae8, 1);
  g.fillRoundedRect(20, 44, 138, 30, 12);
  g.fillStyle(0xdcd6ff, 1);
  g.lineStyle(1.8, 0x493b59, 0.35);
  g.fillRoundedRect(18, 38, 134, 28, 10);
  g.strokeRoundedRect(18, 38, 134, 28, 10);

  // Polaroid emblem on roof front
  g.fillStyle(0xfff8ed, 1);
  g.fillRoundedRect(70, 41, 28, 24, 4);
  g.fillStyle(0xffd6e7, 1);
  g.fillRoundedRect(74, 45, 20, 13, 2);

  // Recessed arched gallery door
  g.fillStyle(0xc9739c, 1);
  g.fillRoundedRect(69, 88, 30, 44, { tl: 15, tr: 15, bl: 2, br: 2 });
  g.fillStyle(0xf49ac1, 1);
  g.fillRoundedRect(71, 90, 26, 42, { tl: 13, tr: 13, bl: 2, br: 2 });
  g.fillStyle(0xffe8a3, 1);
  g.fillCircle(92, 112, 2.5);

  // Framed display windows with sill
  g.fillStyle(0xcdebff, 1);
  g.lineStyle(2, 0x493b59, 0.35);
  g.fillRoundedRect(38, 86, 22, 22, 4);
  g.strokeRoundedRect(38, 86, 22, 22, 4);
  g.fillRoundedRect(106, 86, 22, 22, 4);
  g.strokeRoundedRect(106, 86, 22, 22, 4);

  g.generateTexture('prop-gallery', w, h);
  g.destroy();
}

function generateTrailArch(scene: Phaser.Scene): void {
  const w = 136;
  const h = 128;
  const g = scene.make.graphics({ x: 0, y: 0 });

  g.fillStyle(0x493b59, 0.16);
  g.fillEllipse(34, 112, 28, 11);
  g.fillEllipse(102, 112, 28, 11);

  // Stone footings
  g.fillStyle(0xd9bfa5, 1);
  g.fillRoundedRect(23, 102, 20, 11, 4);
  g.fillRoundedRect(93, 102, 20, 11, 4);

  // Wooden trail posts with shaded side face
  g.fillStyle(0xa06d47, 1);
  g.fillRoundedRect(26, 46, 15, 62, 5);
  g.fillRoundedRect(96, 46, 15, 62, 5);
  g.fillStyle(0xc89268, 1);
  g.fillRoundedRect(26, 46, 9, 62, 4);
  g.fillRoundedRect(96, 46, 9, 62, 4);

  // Leafy floral archway
  g.lineStyle(12, 0x7cc9a1, 1);
  g.beginPath();
  g.arc(68, 56, 36, Math.PI, 0);
  g.strokePath();

  // Lanterns hanging inside arch
  g.fillStyle(0xffe8a3, 1);
  g.fillCircle(42, 54, 5);
  g.fillCircle(94, 54, 5);

  // Blossoms along arch
  const blooms = [
    [40, 34, 0xffd6e7],
    [54, 22, 0xffe8a3],
    [68, 18, 0xdcd6ff],
    [82, 22, 0xffe8a3],
    [96, 34, 0xffd6e7],
  ];
  for (const [bx, by, col] of blooms) {
    g.fillStyle(col, 1);
    g.fillCircle(bx, by, 5.5);
    g.fillStyle(0xfff8ed, 1);
    g.fillCircle(bx, by, 2);
  }

  g.generateTexture('prop-trailArch', w, h);
  g.destroy();
}

function generateCastle(scene: Phaser.Scene): void {
  const w = 220;
  const h = 196;
  const g = scene.make.graphics({ x: 0, y: 0 });

  // Directional soft shadow
  g.fillStyle(0x493b59, 0.17);
  g.fillEllipse(114, 173, 192, 48);

  // Shaded 2.5D right wing depth
  g.fillStyle(0xeadfce, 1);
  g.lineStyle(1.8, 0x493b59, 0.3);
  g.fillRoundedRect(154, 72, 36, 94, 6);
  g.strokeRoundedRect(154, 72, 36, 94, 6);

  // Side pastel towers
  for (const tx of [34, 150]) {
    g.fillStyle(tx === 150 ? 0xf5ecdc : 0xfff8ed, 1);
    g.lineStyle(2, 0x493b59, 0.32);
    g.fillRoundedRect(tx, 68, 32, 98, 6);
    g.strokeRoundedRect(tx, 68, 32, 98, 6);

    // Conical lavender/pink tower roof with shaded right half
    g.fillStyle(0xc5bbf5, 1);
    g.beginPath();
    g.moveTo(tx - 4, 70);
    g.lineTo(tx + 16, 34);
    g.lineTo(tx + 36, 70);
    g.closePath();
    g.fillPath();

    g.fillStyle(0xdcd6ff, 1);
    g.beginPath();
    g.moveTo(tx - 4, 70);
    g.lineTo(tx + 16, 34);
    g.lineTo(tx + 18, 70);
    g.closePath();
    g.fillPath();

    // Little yellow flag
    g.fillStyle(0xffe8a3, 1);
    g.fillTriangle(tx + 16, 22, tx + 16, 34, tx + 28, 28);
  }

  // Main castle keep
  g.fillStyle(0xfff8ed, 1);
  g.lineStyle(2, 0x493b59, 0.34);
  g.fillRoundedRect(62, 74, 96, 94, 8);
  g.strokeRoundedRect(62, 74, 96, 94, 8);

  // Foundation plinth & pink trim + entrance step
  g.fillStyle(0xffd6e7, 1);
  g.fillRoundedRect(62, 154, 96, 14, 5);
  g.fillStyle(0xe8def7, 1);
  g.fillRoundedRect(84, 165, 52, 8, 3);

  // Center tall spire
  g.fillStyle(0xfff8ed, 1);
  g.fillRoundedRect(88, 42, 44, 42, 6);
  g.fillStyle(0xe896b8, 1);
  g.beginPath();
  g.moveTo(82, 46);
  g.lineTo(110, 10);
  g.lineTo(138, 46);
  g.closePath();
  g.fillPath();

  g.fillStyle(0xf8adc9, 1);
  g.beginPath();
  g.moveTo(82, 46);
  g.lineTo(110, 10);
  g.lineTo(112, 46);
  g.closePath();
  g.fillPath();

  // Golden star finial
  g.fillStyle(0xffe8a3, 1);
  g.fillCircle(110, 10, 5.5);

  // Recessed royal arched double doors
  g.fillStyle(0xd378a3, 1);
  g.fillRoundedRect(88, 112, 44, 56, { tl: 22, tr: 22, bl: 2, br: 2 });
  g.fillStyle(0xf49ac1, 1);
  g.fillRoundedRect(90, 114, 40, 54, { tl: 20, tr: 20, bl: 2, br: 2 });
  g.lineStyle(2, 0xfff8ed, 0.85);
  g.lineBetween(110, 116, 110, 168);

  // Heart crest above castle door
  g.fillStyle(0xffe8a3, 1);
  g.fillCircle(106, 94, 5);
  g.fillCircle(114, 94, 5);
  g.fillTriangle(101, 96, 119, 96, 110, 106);

  g.generateTexture('prop-castle', w, h);
  g.destroy();
}

function generateTrees(scene: Phaser.Scene): void {
  // Pink flowering tree
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x493b59, 0.14);
    g.fillEllipse(46, 98, 52, 18);

    // Trunk
    g.fillStyle(0x8e6b65, 1);
    g.fillRoundedRect(39, 60, 14, 40, 5);

    // Layered blossom canopy
    g.fillStyle(0xf5abc6, 1);
    g.fillCircle(32, 48, 22);
    g.fillCircle(60, 48, 22);
    g.fillCircle(46, 32, 24);
    g.fillStyle(0xffd6e7, 1);
    g.fillCircle(35, 44, 17);
    g.fillCircle(57, 44, 17);
    g.fillCircle(46, 29, 19);
    g.fillStyle(0xfff8ed, 0.8);
    g.fillCircle(40, 26, 5);
    g.fillCircle(56, 40, 4);

    g.generateTexture('prop-pinkTree', 92, 110);
    g.destroy();
  }

  // Mint-green tree
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x493b59, 0.14);
    g.fillEllipse(46, 98, 52, 18);

    g.fillStyle(0x8e6b65, 1);
    g.fillRoundedRect(39, 60, 14, 40, 5);

    g.fillStyle(0x8fd2ae, 1);
    g.fillCircle(32, 48, 22);
    g.fillCircle(60, 48, 22);
    g.fillCircle(46, 32, 24);
    g.fillStyle(0xbfe8cf, 1);
    g.fillCircle(35, 44, 17);
    g.fillCircle(57, 44, 17);
    g.fillCircle(46, 29, 19);
    g.fillStyle(0xffe8a3, 0.85);
    g.fillCircle(54, 34, 3.5);
    g.fillCircle(34, 46, 3);

    g.generateTexture('prop-greenTree', 92, 110);
    g.destroy();
  }
}

function generateSmallProps(scene: Phaser.Scene): void {
  // Bench
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x493b59, 0.12);
    g.fillEllipse(28, 38, 42, 14);
    g.fillStyle(0x493b59, 1);
    g.fillRoundedRect(12, 25, 4, 13, 2);
    g.fillRoundedRect(40, 25, 4, 13, 2);
    g.fillStyle(0xdca77b, 1);
    g.fillRoundedRect(8, 12, 40, 12, 4);
    g.fillStyle(0xe8bd96, 1);
    g.fillRoundedRect(8, 23, 40, 7, 3);
    g.generateTexture('prop-bench', 56, 46);
    g.destroy();
  }

  // Garden lamp
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x493b59, 0.14);
    g.fillEllipse(20, 62, 22, 8);
    g.fillStyle(0x493b59, 1);
    g.fillRoundedRect(18, 22, 4, 40, 2);
    g.fillRoundedRect(14, 58, 12, 5, 2);
    // Warm glow halo
    g.fillStyle(0xffe8a3, 0.45);
    g.fillCircle(20, 16, 14);
    g.fillStyle(0xffe8a3, 1);
    g.fillRoundedRect(14, 10, 12, 13, 4);
    g.fillStyle(0x493b59, 1);
    g.fillTriangle(12, 10, 28, 10, 20, 3);
    g.generateTexture('prop-lamp', 40, 68);
    g.destroy();
  }

  // Fence Horizontal / Vertical
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xfff8ed, 1);
    g.lineStyle(1.5, 0x493b59, 0.25);
    g.fillRoundedRect(4, 14, 40, 5, 2);
    g.fillRoundedRect(4, 24, 40, 5, 2);
    for (const px of [8, 18, 28, 38]) {
      g.fillRoundedRect(px, 6, 6, 28, 3);
      g.strokeRoundedRect(px, 6, 6, 28, 3);
    }
    g.generateTexture('prop-fenceH', 48, 40);
    g.destroy();
  }

  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xfff8ed, 1);
    g.lineStyle(1.5, 0x493b59, 0.25);
    g.fillRoundedRect(10, 6, 6, 30, 3);
    g.strokeRoundedRect(10, 6, 6, 30, 3);
    g.fillRoundedRect(22, 12, 6, 30, 3);
    g.strokeRoundedRect(22, 12, 6, 30, 3);
    g.lineStyle(4, 0xfff8ed, 1);
    g.lineBetween(12, 18, 26, 24);
    g.generateTexture('prop-fenceV', 38, 46);
    g.destroy();
  }

  // Flower bed
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x8fd2ae, 1);
    g.fillEllipse(24, 22, 38, 20);
    g.fillStyle(0xbfe8cf, 1);
    g.fillEllipse(24, 19, 32, 16);
    const colors = [0xffd6e7, 0xffe8a3, 0xdcd6ff, 0xffd6e7];
    const pts = [
      [14, 17],
      [23, 14],
      [33, 18],
      [21, 22],
    ];
    pts.forEach(([px, py], i) => {
      g.fillStyle(colors[i], 1);
      g.fillCircle(px, py, 4.5);
      g.fillStyle(0xfff8ed, 1);
      g.fillCircle(px, py, 1.7);
    });
    g.generateTexture('prop-flowerBed', 48, 34);
    g.destroy();
  }

  // Signpost
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x493b59, 0.14);
    g.fillEllipse(22, 46, 20, 8);
    g.fillStyle(0x9b6b47, 1);
    g.fillRoundedRect(19, 16, 6, 30, 3);
    g.fillStyle(0xe8bd96, 1);
    g.lineStyle(1.5, 0x493b59, 0.3);
    g.fillRoundedRect(7, 8, 30, 16, 4);
    g.strokeRoundedRect(7, 8, 30, 16, 4);
    g.fillStyle(0xffd6e7, 1);
    g.fillCircle(14, 16, 2.5);
    g.generateTexture('prop-signpost', 44, 52);
    g.destroy();
  }

  // Entrance archway gate
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x493b59, 0.14);
    g.fillEllipse(34, 88, 22, 9);
    g.fillEllipse(106, 88, 22, 9);

    // Pillars
    g.fillStyle(0xfff8ed, 1);
    g.lineStyle(2, 0x493b59, 0.3);
    g.fillRoundedRect(26, 34, 16, 54, 6);
    g.strokeRoundedRect(26, 34, 16, 54, 6);
    g.fillRoundedRect(98, 34, 16, 54, 6);
    g.strokeRoundedRect(98, 34, 16, 54, 6);

    // Floral arch
    g.lineStyle(10, 0x8fd2ae, 1);
    g.beginPath();
    g.arc(70, 44, 38, Math.PI, 0);
    g.strokePath();

    // Pastel blossoms on arch
    const archBlooms = [
      [38, 28, 0xffd6e7],
      [54, 13, 0xffe8a3],
      [70, 8, 0xffd6e7],
      [86, 13, 0xdcd6ff],
      [102, 28, 0xffd6e7],
    ];
    for (const [bx, by, col] of archBlooms) {
      g.fillStyle(col, 1);
      g.fillCircle(bx, by, 6);
      g.fillStyle(0xfff8ed, 1);
      g.fillCircle(bx, by, 2.2);
    }

    g.generateTexture('prop-gate', 140, 96);
    g.destroy();
  }

  // Pond rock
  {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x493b59, 0.14);
    g.fillEllipse(20, 26, 28, 12);
    g.fillStyle(0xc6bfd4, 1);
    g.fillEllipse(20, 20, 26, 16);
    g.fillStyle(0xdcd6ff, 0.7);
    g.fillEllipse(17, 16, 14, 7);
    g.generateTexture('prop-rock', 40, 34);
    g.destroy();
  }
}

function generateItemAndVfx(scene: Phaser.Scene): void {
  // Pastel gift flower asset (held by Farell, transferred at contact to Dirra)
  if (!scene.textures.exists('item-pastel-flower')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    // Green stem & two small leaves
    g.lineStyle(2.6, 0x67b88c, 1);
    g.lineBetween(14, 13, 14, 25);
    g.fillStyle(0x8fd2ae, 1);
    g.fillEllipse(10, 20, 7, 4);
    g.fillEllipse(18, 19, 7, 4);
    // Tiny cream ribbon wrap at stem
    g.fillStyle(0xffe8a3, 1);
    g.fillRoundedRect(11.5, 21, 5, 3, 1.5);
    // 5 pastel pink petals
    const petals: Array<[number, number]> = [
      [14, 6.5],
      [19, 10],
      [17, 15.5],
      [11, 15.5],
      [9, 10],
    ];
    for (const [px, py] of petals) {
      g.fillStyle(0xf49ac1, 1);
      g.fillCircle(px, py, 4.2);
      g.fillStyle(0xffd6e7, 0.9);
      g.fillCircle(px, py, 2.8);
    }
    // Warm yellow center
    g.fillStyle(0xffe8a3, 1);
    g.lineStyle(1.2, 0x493b59, 0.35);
    g.fillCircle(14, 11, 3.2);
    g.strokeCircle(14, 11, 3.2);

    g.generateTexture('item-pastel-flower', 28, 28);
    g.destroy();
  }

  // Contact sparkle star burst for High-Five & gift handoff
  if (!scene.textures.exists('vfx-sparkle-star')) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xffe8a3, 1);
    g.lineStyle(1.5, 0xf49ac1, 0.85);
    g.beginPath();
    g.moveTo(11, 1);
    g.lineTo(13.8, 8.2);
    g.lineTo(21, 11);
    g.lineTo(13.8, 13.8);
    g.lineTo(11, 21);
    g.lineTo(8.2, 13.8);
    g.lineTo(1, 11);
    g.lineTo(8.2, 8.2);
    g.closePath();
    g.fillPath();
    g.strokePath();
    g.generateTexture('vfx-sparkle-star', 22, 22);
    g.destroy();
  }
}
