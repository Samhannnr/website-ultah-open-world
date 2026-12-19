import Phaser from 'phaser';

interface CloudParticle {
  group: Phaser.GameObjects.Container;
  baseY: number;
  speed: number;
  bobPhase: number;
}

interface BgBird {
  gfx: Phaser.GameObjects.Graphics;
  speedX: number;
  speedY: number;
  flapPhase: number;
}

interface DriftParticle {
  obj: Phaser.GameObjects.Ellipse | Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  swayPhase: number;
  swayFreq: number;
  swayAmp: number;
  spin: number;
  baseAlpha: number;
  layer: 'bg' | 'world' | 'fg';
}

interface SwayFlora {
  sprite: Phaser.GameObjects.Image;
  baseScale: number;
  baseAngle: number;
  phase: number;
  rustleEnergy: number;
  rustleDir: number;
  lastRustleAt: number;
}

interface LampMote {
  dot: Phaser.GameObjects.Arc;
  originX: number;
  originY: number;
  radius: number;
  phase: number;
  speed: number;
}

interface SmokePuff {
  circle: Phaser.GameObjects.Arc;
  originX: number;
  originY: number;
  age: number;
  lifetime: number;
  vx: number;
  vy: number;
}

interface RipplePoolItem {
  ring: Phaser.GameObjects.Ellipse;
  age: number;
  lifetime: number;
  active: boolean;
}

/**
 * Reusable 3-layer Dreamy & Magical ambient animation controller:
 * - Background: soft clouds, distant birds, sunlight dust & ambient motes
 * - World: pooled falling petals, wind-driven leaves, player-reactive flora,
 *   water ripples, lamp firefly motes, and pooled chimney smoke
 * - Foreground: close-up soft petals, depth particles, and cinematic atmosphere boost
 */
export class AmbientWorldController {
  private readonly scene: Phaser.Scene;
  private readonly reducedMotion: boolean;
  private readonly compactViewport: boolean;

  private clouds: CloudParticle[] = [];
  private bgBirds: BgBird[] = [];
  private driftParticles: DriftParticle[] = [];
  private floraList: SwayFlora[] = [];
  private lampMotes: LampMote[] = [];
  private smokePuffs: SmokePuff[] = [];
  private waterRipples: RipplePoolItem[] = [];
  private waterShimmers: Array<{ sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Ellipse; phase: number }> = [];

  private cinematicBoost = 1;
  private lastFootRippleAt = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    this.compactViewport = scene.scale.width < 720;
  }

  init(): void {
    this.createBackgroundLayer();
    this.createWorldDriftLayer();
    this.createForegroundLayer();
    this.createRipplePool();
  }

  registerWaterShimmer(sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Ellipse, phase: number): void {
    this.waterShimmers.push({ sprite, phase });
  }

  registerSwayingFlora(sprite: Phaser.GameObjects.Image, baseScale = 1): void {
    this.floraList.push({
      sprite,
      baseScale,
      baseAngle: sprite.angle,
      phase: (sprite.x * 0.011 + sprite.y * 0.007) % (Math.PI * 2),
      rustleEnergy: 0,
      rustleDir: 1,
      lastRustleAt: 0,
    });
  }

  registerLamp(x: number, y: number, depth: number): void {
    const glow = this.scene.add.circle(x, y - 44, 19, 0xffe8a3, 0.24);
    glow.setDepth(depth + 2);
    if (!this.reducedMotion) {
      this.scene.tweens.add({
        targets: glow,
        alpha: { from: 0.15, to: 0.34 },
        scale: { from: 0.9, to: 1.14 },
        duration: 1700 + (Math.round(x) % 3) * 240,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    const moteCount = this.reducedMotion ? 0 : this.compactViewport ? 1 : 2;
    for (let i = 0; i < moteCount; i += 1) {
      const dot = this.scene.add.circle(x, y - 44, 1.8, 0xffe8a3, 0.72);
      dot.setDepth(depth + 4);
      this.lampMotes.push({
        dot,
        originX: x,
        originY: y - 44,
        radius: 10 + i * 5,
        phase: i * Math.PI + (x % 5),
        speed: 1.4 + i * 0.45,
      });
    }
  }

  registerChimney(x: number, y: number): void {
    const count = this.reducedMotion ? 2 : 7;
    for (let i = 0; i < count; i += 1) {
      const circle = this.scene.add.circle(x, y, 4.8, 0xffedf4, 0.65);
      circle.setDepth(9100);
      this.smokePuffs.push({
        circle,
        originX: x,
        originY: y,
        age: (i / count) * 2.6,
        lifetime: 2.6,
        vx: Phaser.Math.FloatBetween(3.5, 7.5),
        vy: Phaser.Math.FloatBetween(-16, -12),
      });
    }
  }

  setCinematicIntensity(active: boolean): void {
    this.cinematicBoost = active ? 1.35 : 1;
  }

  spawnWaterRipple(x: number, y: number): void {
    if (this.reducedMotion) return;
    const item = this.waterRipples.find((r) => !r.active);
    if (!item) return;
    item.active = true;
    item.age = 0;
    item.ring.setPosition(x, y);
    item.ring.setScale(0.35);
    item.ring.setAlpha(0.65);
    item.ring.setVisible(true);
  }

  update(time: number, dt: number, playerX?: number, playerY?: number, isMoving = false): void {
    if (this.reducedMotion) {
      return;
    }

    const clampedDt = Math.min(dt, 0.05);

    // 1. Background clouds
    for (const cloud of this.clouds) {
      cloud.group.x += cloud.speed * clampedDt;
      cloud.group.y = cloud.baseY + Math.sin(time * 0.0005 + cloud.bobPhase) * 4;
      if (cloud.group.x > 1820) {
        cloud.group.x = 120;
      }
    }

    // 2. Distant gliding birds
    for (const bird of this.bgBirds) {
      bird.flapPhase += clampedDt * 5.2;
      bird.gfx.x += bird.speedX * clampedDt;
      bird.gfx.y += bird.speedY * clampedDt + Math.sin(bird.flapPhase * 0.5) * 0.14;
      bird.gfx.setScale(1, 0.72 + Math.sin(bird.flapPhase) * 0.35);
      if (bird.gfx.x > 1850) {
        bird.gfx.x = 140;
        bird.gfx.y = Phaser.Math.Between(140, 340);
      }
    }

    // 3. Pooled 3-layer drift particles (dust, petals, leaves, foreground motes)
    for (const p of this.driftParticles) {
      p.swayPhase += clampedDt * p.swayFreq;
      const speedMult = p.layer === 'fg' ? this.cinematicBoost : 1;
      p.obj.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * clampedDt * speedMult;
      p.obj.y += p.vy * clampedDt * speedMult;
      if (p.spin !== 0) {
        p.obj.rotation += p.spin * clampedDt;
      }
      const shimmer = 0.78 + 0.22 * Math.sin(p.swayPhase * 1.4);
      const targetAlpha = Math.min(0.95, p.baseAlpha * shimmer * (p.layer === 'fg' ? this.cinematicBoost : 1));
      p.obj.setAlpha(targetAlpha);

      if (p.obj.x > 1720 || p.obj.y > 1040 || p.obj.y < 80) {
        if (p.layer === 'bg') {
          p.obj.x = Phaser.Math.Between(220, 1520);
          p.obj.y = Phaser.Math.Between(160, 720);
        } else if (p.layer === 'fg') {
          p.obj.x = Phaser.Math.Between(260, 1420);
          p.obj.y = Phaser.Math.Between(160, 300);
        } else {
          p.obj.x = Phaser.Math.Between(280, 1340);
          p.obj.y = Phaser.Math.Between(160, 320);
        }
      }
    }

    // 4. Water reflections & expanding ripples
    for (const water of this.waterShimmers) {
      water.sprite.setAlpha(0.84 + 0.16 * Math.sin(time * 0.0028 + water.phase));
    }

    for (const ripple of this.waterRipples) {
      if (!ripple.active) continue;
      ripple.age += clampedDt;
      const t = ripple.age / ripple.lifetime;
      if (t >= 1) {
        ripple.active = false;
        ripple.ring.setVisible(false);
      } else {
        ripple.ring.setScale(0.35 + t * 1.35);
        ripple.ring.setAlpha((1 - t) * 0.55);
      }
    }

    // 5. Lamp firefly motes
    for (const mote of this.lampMotes) {
      mote.phase += clampedDt * mote.speed;
      mote.dot.setPosition(
        mote.originX + Math.cos(mote.phase) * mote.radius,
        mote.originY + Math.sin(mote.phase * 1.3) * (mote.radius * 0.55),
      );
      mote.dot.setAlpha(0.42 + 0.45 * Math.sin(mote.phase * 2.1));
    }

    // 6. Pooled chimney smoke
    for (const puff of this.smokePuffs) {
      puff.age += clampedDt;
      if (puff.age >= puff.lifetime) {
        puff.age = 0;
      }
      const t = puff.age / puff.lifetime;
      puff.circle.setPosition(
        puff.originX + puff.vx * puff.age + Math.sin(t * 4) * 3.5,
        puff.originY + puff.vy * puff.age,
      );
      puff.circle.setScale(0.75 + t * 1.55);
      puff.circle.setAlpha((1 - t) * 0.62);
    }

    // 7. Expressive wind-swaying & player-reactive flora
    for (const flora of this.floraList) {
      const windAngle = Math.sin(time * 0.0018 + flora.phase) * 2.1;
      if (playerX !== undefined && playerY !== undefined && isMoving) {
        const dx = flora.sprite.x - playerX;
        const dy = flora.sprite.y - playerY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 46 * 46 && time - flora.lastRustleAt > 420) {
          flora.rustleEnergy = 1;
          flora.rustleDir = dx >= 0 ? 1 : -1;
          flora.lastRustleAt = time;
        }
      }
      if (flora.rustleEnergy > 0.01) {
        flora.rustleEnergy = Math.max(0, flora.rustleEnergy - clampedDt * 2.4);
      } else {
        flora.rustleEnergy = 0;
      }

      const rustleAngle = flora.rustleEnergy * flora.rustleDir * 5.2 * Math.sin(flora.rustleEnergy * Math.PI * 2);
      const rustleSquash = 1 + flora.rustleEnergy * 0.06;
      flora.sprite.setAngle(flora.baseAngle + windAngle + rustleAngle);
      flora.sprite.setScale(flora.baseScale, flora.baseScale * rustleSquash);
    }

    // Occasional gentle pond-edge ripple if player walks near the pond shoreline
    if (isMoving && playerX !== undefined && playerY !== undefined && time - this.lastFootRippleAt > 680) {
      const pondDist = Math.hypot(playerX - 1010, playerY - 560);
      if (pondDist > 85 && pondDist < 155) {
        this.lastFootRippleAt = time;
        this.spawnWaterRipple(
          1010 + (playerX - 1010) * 0.55,
          560 + (playerY - 560) * 0.55,
        );
      }
    }
  }

  private createBackgroundLayer(): void {
    // Soft clouds
    const cloudCount = this.compactViewport ? 3 : 5;
    for (let i = 0; i < cloudCount; i += 1) {
      const baseY = 140 + (i % 3) * 145;
      const cloud = this.scene.add.container(180 + i * 330, baseY);
      const puff1 = this.scene.add.ellipse(0, 0, 118, 44, 0xffffff, 0.24);
      const puff2 = this.scene.add.ellipse(-30, -10, 64, 34, 0xffffff, 0.2);
      const puff3 = this.scene.add.ellipse(30, -7, 68, 32, 0xffffff, 0.2);
      cloud.add([puff1, puff2, puff3]);
      cloud.setDepth(-720);
      this.clouds.push({
        group: cloud,
        baseY,
        speed: 7.5 + (i % 3) * 2.8,
        bobPhase: i * 1.4,
      });
    }

    // Distant tiny gliding birds
    const birdCount = this.reducedMotion ? 0 : this.compactViewport ? 2 : 3;
    for (let i = 0; i < birdCount; i += 1) {
      const gfx = this.scene.add.graphics();
      gfx.lineStyle(1.6, 0x7a698e, 0.55);
      gfx.beginPath();
      gfx.moveTo(-6, 2);
      gfx.lineTo(-3, -2);
      gfx.lineTo(0, 0);
      gfx.lineTo(3, -2);
      gfx.lineTo(6, 2);
      gfx.strokePath();
      gfx.setPosition(280 + i * 420, 175 + i * 65);
      gfx.setDepth(-680);
      this.bgBirds.push({
        gfx,
        speedX: 22 + i * 5,
        speedY: i % 2 === 0 ? 1.8 : -1.4,
        flapPhase: i * 1.9,
      });
    }

    // Floating background glowing dust / sunlight motes
    const dustCount = this.reducedMotion ? 4 : this.compactViewport ? 10 : 18;
    const dustColors = [0xffe8a3, 0xfff8ed, 0xffd6e7];
    for (let i = 0; i < dustCount; i += 1) {
      const dot = this.scene.add.circle(
        Phaser.Math.Between(240, 1540),
        Phaser.Math.Between(160, 740),
        Phaser.Math.FloatBetween(1.8, 3.6),
        dustColors[i % dustColors.length],
        0.38,
      );
      dot.setDepth(-640);
      this.driftParticles.push({
        obj: dot,
        vx: Phaser.Math.FloatBetween(2.5, 6.5),
        vy: Phaser.Math.FloatBetween(-4.5, 2.5),
        swayPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        swayFreq: Phaser.Math.FloatBetween(1.1, 1.9),
        swayAmp: Phaser.Math.FloatBetween(3, 7),
        spin: 0,
        baseAlpha: 0.38,
        layer: 'bg',
      });
    }
  }

  private createWorldDriftLayer(): void {
    const petalCount = this.reducedMotion ? 4 : this.compactViewport ? 10 : 18;
    const petalColors = [0xffd6e7, 0xffedf4, 0xdcd6ff, 0xfff8ed];
    for (let i = 0; i < petalCount; i += 1) {
      const petal = this.scene.add.ellipse(
        Phaser.Math.Between(340, 1540),
        Phaser.Math.Between(210, 920),
        Phaser.Math.Between(7, 10),
        Phaser.Math.Between(3, 4.5),
        petalColors[i % petalColors.length],
        0.78,
      );
      petal.setRotation(Phaser.Math.FloatBetween(0, Math.PI));
      petal.setDepth(9700);
      this.driftParticles.push({
        obj: petal,
        vx: Phaser.Math.FloatBetween(9, 19),
        vy: Phaser.Math.FloatBetween(6, 13),
        swayPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        swayFreq: Phaser.Math.FloatBetween(1.7, 2.6),
        swayAmp: Phaser.Math.FloatBetween(5, 10),
        spin: Phaser.Math.FloatBetween(-1.5, 1.5),
        baseAlpha: 0.78,
        layer: 'world',
      });
    }

    // Wind-driven soft mint/sage leaves
    const leafCount = this.reducedMotion ? 0 : this.compactViewport ? 4 : 7;
    const leafColors = [0xbfe8cf, 0xa8dec0, 0xd2f0de];
    for (let i = 0; i < leafCount; i += 1) {
      const leaf = this.scene.add.ellipse(
        Phaser.Math.Between(320, 1480),
        Phaser.Math.Between(200, 860),
        9,
        4.2,
        leafColors[i % leafColors.length],
        0.72,
      );
      leaf.setDepth(9650);
      this.driftParticles.push({
        obj: leaf,
        vx: Phaser.Math.FloatBetween(16, 26),
        vy: Phaser.Math.FloatBetween(4, 10),
        swayPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        swayFreq: Phaser.Math.FloatBetween(2.1, 3.0),
        swayAmp: Phaser.Math.FloatBetween(6, 12),
        spin: Phaser.Math.FloatBetween(-2.2, 2.2),
        baseAlpha: 0.72,
        layer: 'world',
      });
    }
  }

  private createForegroundLayer(): void {
    const fgCount = this.reducedMotion ? 0 : this.compactViewport ? 4 : 7;
    for (let i = 0; i < fgCount; i += 1) {
      const isSparkle = i % 2 === 0;
      const obj = isSparkle
        ? this.scene.add.circle(
            Phaser.Math.Between(280, 1480),
            Phaser.Math.Between(180, 860),
            Phaser.Math.FloatBetween(2.8, 4.4),
            0xffe8a3,
            0.34,
          )
        : this.scene.add.ellipse(
            Phaser.Math.Between(280, 1480),
            Phaser.Math.Between(180, 820),
            12,
            5.5,
            0xffd6e7,
            0.42,
          );
      obj.setDepth(11350);
      this.driftParticles.push({
        obj,
        vx: Phaser.Math.FloatBetween(14, 24),
        vy: Phaser.Math.FloatBetween(9, 16),
        swayPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        swayFreq: Phaser.Math.FloatBetween(1.4, 2.2),
        swayAmp: Phaser.Math.FloatBetween(8, 15),
        spin: isSparkle ? 0 : Phaser.Math.FloatBetween(-1.2, 1.2),
        baseAlpha: isSparkle ? 0.34 : 0.42,
        layer: 'fg',
      });
    }
  }

  private createRipplePool(): void {
    for (let i = 0; i < 6; i += 1) {
      const ring = this.scene.add.ellipse(0, 0, 26, 12);
      ring.setStrokeStyle(1.4, 0xffffff, 0.55);
      ring.setDepth(-455);
      ring.setVisible(false);
      this.waterRipples.push({
        ring,
        age: 0,
        lifetime: 1.15,
        active: false,
      });
    }
  }

  destroy(): void {
    this.clouds = [];
    this.bgBirds = [];
    this.driftParticles = [];
    this.floraList = [];
    this.lampMotes = [];
    this.smokePuffs = [];
    this.waterRipples = [];
    this.waterShimmers = [];
  }
}
