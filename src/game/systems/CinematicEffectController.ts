import Phaser from 'phaser';
import type { AmbientWorldController } from './AmbientWorldController';

/**
 * Reusable cinematic camera framing, soft atmospheric vignette, and ambient
 * intensity controller for story moments without disturbing gameplay systems.
 */
export class CinematicEffectController {
  private readonly scene: Phaser.Scene;
  private readonly ambient?: AmbientWorldController;
  private camTarget?: Phaser.GameObjects.Zone;
  private vignette?: Phaser.GameObjects.Graphics;
  private active = false;

  constructor(scene: Phaser.Scene, ambient?: AmbientWorldController) {
    this.scene = scene;
    this.ambient = ambient;
  }

  enter(focusX: number, focusY: number, zoom: number, durationMs = 650): void {
    this.active = true;
    this.ambient?.setCinematicIntensity(true);

    const cam = this.scene.cameras.main;
    this.camTarget?.destroy();
    this.camTarget = this.scene.add.zone(focusX, focusY, 4, 4);
    cam.startFollow(this.camTarget, true, 0.14, 0.14);
    cam.zoomTo(zoom, durationMs, 'Sine.easeInOut');

    this.ensureVignette();
    if (this.vignette) {
      this.scene.tweens.killTweensOf(this.vignette);
      this.vignette.setVisible(true);
      this.scene.tweens.add({
        targets: this.vignette,
        alpha: 1,
        duration: 480,
        ease: 'Sine.easeOut',
      });
    }
  }

  panTo(x: number, y: number, durationMs = 1100): void {
    if (!this.active || !this.camTarget) {
      return;
    }
    this.scene.tweens.killTweensOf(this.camTarget);
    this.scene.tweens.add({
      targets: this.camTarget,
      x,
      y,
      duration: durationMs,
      ease: 'Sine.easeInOut',
    });
  }

  exit(followTarget: Phaser.GameObjects.GameObject, gameplayZoom: number, durationMs = 620): void {
    this.active = false;
    this.ambient?.setCinematicIntensity(false);

    const cam = this.scene.cameras.main;
    cam.startFollow(followTarget, true, 0.12, 0.12);
    cam.zoomTo(gameplayZoom, durationMs, 'Sine.easeInOut');

    this.camTarget?.destroy();
    this.camTarget = undefined;

    if (this.vignette) {
      this.scene.tweens.killTweensOf(this.vignette);
      this.scene.tweens.add({
        targets: this.vignette,
        alpha: 0,
        duration: 420,
        ease: 'Sine.easeIn',
        onComplete: () => {
          if (!this.active && this.vignette) {
            this.vignette.setVisible(false);
          }
        },
      });
    }
  }

  private ensureVignette(): void {
    if (this.vignette && this.vignette.active) {
      return;
    }
    const w = this.scene.scale.width;
    const h = this.scene.scale.height;
    const g = this.scene.add.graphics();
    g.setScrollFactor(0);
    g.setDepth(11850);
    g.setAlpha(0);
    g.setVisible(false);

    // Soft warm plum-cream edge framing without obscuring center action
    g.fillStyle(0x493b59, 0.14);
    g.fillRect(0, 0, w, 34);
    g.fillRect(0, h - 34, w, 34);
    g.fillStyle(0x493b59, 0.08);
    g.fillRect(0, 34, 24, h - 68);
    g.fillRect(w - 24, 34, 24, h - 68);

    this.vignette = g;
  }

  destroy(): void {
    this.active = false;
    this.camTarget?.destroy();
    this.camTarget = undefined;
    this.vignette?.destroy();
    this.vignette = undefined;
  }
}
