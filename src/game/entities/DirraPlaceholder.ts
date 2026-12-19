import Phaser from 'phaser';
import type { Direction4 } from '../../types/game';
import { computeDepth } from '../utils/isoMath';

/**
 * Temporary Dirra chibi character sprite container with foot-anchored origin
 * and consistent reference visual features:
 * - Navy/dark-purple hijab
 * - Glasses resting above the hijab
 * - Maroon cardigan over white inner
 * - Necklace & small sling bag
 * - Dark jeans & white shoes
 */
export class DirraPlaceholder {
  readonly container: Phaser.GameObjects.Container;
  private readonly bodyGroup: Phaser.GameObjects.Container;
  private readonly hijabHead: Phaser.GameObjects.Graphics;
  private facing: Direction4 = 'down';
  private walkPhase = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.container = scene.add.container(x, y);
    this.bodyGroup = scene.add.container(0, 0);

    // Shadow anchored right at player's feet (0, 0)
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x493b59, 0.18);
    shadow.fillEllipse(0, 0, 28, 11);
    this.container.add(shadow);

    // Character body graphics (feet end at y = 0)
    const body = scene.add.graphics();
    // White shoes
    body.fillStyle(0xffffff, 1);
    body.fillRoundedRect(-10, -8, 8, 7, 3);
    body.fillRoundedRect(2, -8, 8, 7, 3);

    // Dark jeans
    body.fillStyle(0x28324a, 1);
    body.fillRoundedRect(-9, -22, 7, 16, 3);
    body.fillRoundedRect(2, -22, 7, 16, 3);

    // White inner top
    body.fillStyle(0xfff8ed, 1);
    body.fillRoundedRect(-9, -40, 18, 20, 5);

    // Maroon cardigan
    body.fillStyle(0x7c2338, 1);
    body.fillRoundedRect(-13, -41, 8, 22, 4);
    body.fillRoundedRect(5, -41, 8, 22, 4);

    // Necklace
    body.lineStyle(1.4, 0xffe8a3, 1);
    body.beginPath();
    body.arc(0, -38, 4.5, 0.25, Math.PI - 0.25);
    body.strokePath();
    body.fillStyle(0xffe8a3, 1);
    body.fillCircle(0, -33.5, 1.8);

    // Small sling bag
    body.fillStyle(0x493b59, 1);
    body.fillRoundedRect(7, -28, 9, 10, 3);

    this.hijabHead = scene.add.graphics();
    this.drawHead('down');

    this.bodyGroup.add([body, this.hijabHead]);
    this.container.add(this.bodyGroup);
    this.syncDepth();
  }

  get x(): number {
    return this.container.x;
  }

  get y(): number {
    return this.container.y;
  }

  setPosition(x: number, y: number): void {
    this.container.setPosition(x, y);
    this.syncDepth();
  }

  setFacing(dir: Direction4): void {
    if (this.facing === dir) {
      return;
    }
    this.facing = dir;
    this.drawHead(dir);
  }

  updateAnimation(dtSeconds: number, isMoving: boolean): void {
    if (isMoving) {
      this.walkPhase += dtSeconds * 11;
      const bob = Math.abs(Math.sin(this.walkPhase)) * 3.2;
      const tilt = Math.sin(this.walkPhase) * 0.05;
      this.bodyGroup.y = -bob;
      this.bodyGroup.rotation = tilt;
    } else {
      this.walkPhase += dtSeconds * 3;
      this.bodyGroup.y = Math.sin(this.walkPhase) * 1.1;
      this.bodyGroup.rotation = 0;
    }
  }

  private syncDepth(): void {
    this.container.setDepth(computeDepth(this.container.y, 4));
  }

  private drawHead(dir: Direction4): void {
    const g = this.hijabHead;
    g.clear();

    // Navy/dark-purple hijab hood
    g.fillStyle(0x2d2648, 1);
    g.fillCircle(0, -54, 15);

    if (dir === 'up') {
      // Back of hijab when walking up
      g.fillStyle(0x241e3c, 1);
      g.fillTriangle(-13, -48, 13, -48, 0, -34);
      // Glasses band still subtly visible at top
      g.lineStyle(1.6, 0x493b59, 0.9);
      g.lineBetween(-7, -60, 7, -60);
      return;
    }

    const faceOffsetX = dir === 'left' ? -3 : dir === 'right' ? 3 : 0;

    // Face
    g.fillStyle(0xffe1cf, 1);
    g.fillEllipse(faceOffsetX, -50, 18, 17);

    // Eyes & blush
    g.fillStyle(0x493b59, 1);
    g.fillCircle(faceOffsetX - 3.8, -50, 1.7);
    g.fillCircle(faceOffsetX + 3.8, -50, 1.7);
    g.fillStyle(0xffa6c1, 0.65);
    g.fillCircle(faceOffsetX - 6.2, -47, 2.2);
    g.fillCircle(faceOffsetX + 6.2, -47, 2.2);

    // Smile
    g.lineStyle(1.3, 0x493b59, 1);
    g.beginPath();
    g.arc(faceOffsetX, -47, 2.6, 0.2, Math.PI - 0.2);
    g.strokePath();

    // Hijab chest drape
    g.fillStyle(0x2d2648, 1);
    g.fillTriangle(-13, -44, 13, -44, 0, -32);

    // Glasses resting on top of hijab
    g.lineStyle(1.6, 0x493b59, 1);
    g.fillStyle(0xcdebff, 0.65);
    g.fillCircle(faceOffsetX - 4.8, -61, 3.6);
    g.strokeCircle(faceOffsetX - 4.8, -61, 3.6);
    g.fillCircle(faceOffsetX + 4.8, -61, 3.6);
    g.strokeCircle(faceOffsetX + 4.8, -61, 3.6);
    g.lineBetween(faceOffsetX - 1.2, -61, faceOffsetX + 1.2, -61);
  }
}
