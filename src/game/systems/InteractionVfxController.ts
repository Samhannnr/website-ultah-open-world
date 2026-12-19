import Phaser from 'phaser';

export type ContextualVfxKind = 'pickup' | 'pet' | 'door' | 'sit' | 'read' | 'discover';

interface FootDustItem {
  puff: Phaser.GameObjects.Ellipse;
  age: number;
  lifetime: number;
  active: boolean;
}

/**
 * Pooled footstep puffs and contextual interaction visual effects
 * (flower pickup, petting hearts, door warm glow, reading/sitting/discovery motes).
 */
export class InteractionVfxController {
  private readonly scene: Phaser.Scene;
  private readonly reducedMotion: boolean;
  private dustPool: FootDustItem[] = [];
  private lastDustAt = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  }

  init(): void {
    for (let i = 0; i < 10; i += 1) {
      const puff = this.scene.add.ellipse(0, 0, 8, 4, 0xfff8ed, 0.55);
      puff.setDepth(-390);
      puff.setVisible(false);
      this.dustPool.push({
        puff,
        age: 0,
        lifetime: 0.48,
        active: false,
      });
    }
  }

  trySpawnFootstepDust(time: number, x: number, y: number, onPath: boolean): void {
    if (this.reducedMotion || time - this.lastDustAt < 240) {
      return;
    }
    this.lastDustAt = time;
    const item = this.dustPool.find((d) => !d.active);
    if (!item) return;

    item.active = true;
    item.age = 0;
    item.puff.setPosition(x + Phaser.Math.Between(-4, 4), y - 2);
    item.puff.setFillStyle(onPath ? 0xfff3d9 : 0xbfe8cf, 0.58);
    item.puff.setScale(0.65);
    item.puff.setAlpha(0.58);
    item.puff.setVisible(true);
  }

  update(dt: number): void {
    if (this.reducedMotion) return;
    const clampedDt = Math.min(dt, 0.05);
    for (const item of this.dustPool) {
      if (!item.active) continue;
      item.age += clampedDt;
      const t = item.age / item.lifetime;
      if (t >= 1) {
        item.active = false;
        item.puff.setVisible(false);
      } else {
        item.puff.y -= clampedDt * 8;
        item.puff.setScale(0.65 + t * 0.85);
        item.puff.setAlpha((1 - t) * 0.52);
      }
    }
  }

  playEffect(kind: ContextualVfxKind, x: number, y: number): void {
    if (this.reducedMotion) {
      return;
    }

    if (kind === 'pickup') {
      const colors = [0xffd6e7, 0xffe8a3, 0xbfe8cf];
      for (let i = 0; i < 6; i += 1) {
        const petal = this.scene.add.ellipse(x, y - 10, 7, 4, colors[i % colors.length], 0.9);
        petal.setDepth(12100);
        const angle = (i / 6) * Math.PI * 2;
        this.scene.tweens.add({
          targets: petal,
          x: x + Math.cos(angle) * 24,
          y: y - 18 + Math.sin(angle) * 14,
          angle: 140,
          alpha: 0,
          duration: 580,
          ease: 'Cubic.easeOut',
          onComplete: () => petal.destroy(),
        });
      }
      return;
    }

    if (kind === 'door') {
      const aura = this.scene.add.circle(x, y - 18, 12, 0xffe8a3, 0.55);
      aura.setDepth(12100);
      this.scene.tweens.add({
        targets: aura,
        scale: 2.6,
        alpha: 0,
        duration: 460,
        ease: 'Quad.easeOut',
        onComplete: () => aura.destroy(),
      });
      return;
    }

    if (kind === 'sit' || kind === 'read' || kind === 'discover') {
      const tint = kind === 'discover' ? 0xf49ac1 : 0xffe8a3;
      const ring = this.scene.add.ellipse(x, y - 6, 18, 9);
      ring.setStrokeStyle(2, tint, 0.78);
      ring.setDepth(12050);
      this.scene.tweens.add({
        targets: ring,
        scaleX: 2.2,
        scaleY: 2.0,
        alpha: 0,
        duration: 520,
        ease: 'Sine.easeOut',
        onComplete: () => ring.destroy(),
      });
      for (let i = 0; i < 3; i += 1) {
        const mote = this.scene.add.circle(x + (i - 1) * 12, y - 22, 2.5, tint, 0.85);
        mote.setDepth(12080);
        this.scene.tweens.add({
          targets: mote,
          y: mote.y - 22,
          alpha: 0,
          duration: 620 + i * 90,
          ease: 'Sine.easeOut',
          onComplete: () => mote.destroy(),
        });
      }
    }
  }

  destroy(): void {
    this.dustPool = [];
  }
}
