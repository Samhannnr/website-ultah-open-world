import Phaser from 'phaser';

/**
 * Phase 1 BootScene:
 * Verifies Phaser 3 initialization, pastel isometric tile preview,
 * and a temporary Dirra chibi placeholder consistent with her visual traits.
 */
export class BootScene extends Phaser.Scene {
  private dirraContainer?: Phaser.GameObjects.Container;
  private tilePreview?: Phaser.GameObjects.Graphics;
  private sparkles: Array<{
    dot: Phaser.GameObjects.Arc;
    baseY: number;
    phase: number;
    speed: number;
  }> = [];

  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    const { width, height } = this.scale;

    this.createIsometricGroundPreview(width, height);
    this.createDirraPlaceholder(width / 2, height / 2 + 12);
    this.createAmbientSparkles(width, height);

    const statusText = this.add
      .text(width / 2, height - 42, 'Phase 1 Foundation Active — Phaser 3 + React + TypeScript', {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '14px',
        color: '#493B59',
        backgroundColor: '#FFF8ED',
        padding: { x: 14, y: 8 },
      })
      .setOrigin(0.5);

    this.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
      const nextW = gameSize.width;
      const nextH = gameSize.height;
      this.layoutScene(nextW, nextH, statusText);
    });
  }

  update(time: number): void {
    if (this.dirraContainer) {
      this.dirraContainer.y = this.scale.height / 2 + 12 + Math.sin(time * 0.004) * 3;
    }

    for (const sparkle of this.sparkles) {
      sparkle.dot.y = sparkle.baseY + Math.sin(time * sparkle.speed + sparkle.phase) * 8;
      sparkle.dot.setAlpha(0.45 + 0.35 * Math.sin(time * sparkle.speed * 1.3 + sparkle.phase));
    }
  }

  private layoutScene(
    width: number,
    height: number,
    statusText: Phaser.GameObjects.Text,
  ): void {
    if (this.tilePreview) {
      this.tilePreview.destroy();
    }
    this.createIsometricGroundPreview(width, height);

    if (this.dirraContainer) {
      this.dirraContainer.setPosition(width / 2, height / 2 + 12);
      this.dirraContainer.setDepth(10);
    }

    statusText.setPosition(width / 2, height - 42);
    statusText.setDepth(20);
  }

  private createIsometricGroundPreview(width: number, height: number): void {
    const g = this.add.graphics();
    const cx = width / 2;
    const cy = height / 2 + 44;

    // Soft isometric garden island diamond
    const tileW = 240;
    const tileH = 120;

    // Extruded island edge
    g.fillStyle(0x9fd3b5, 1);
    g.beginPath();
    g.moveTo(cx - tileW / 2, cy);
    g.lineTo(cx, cy + tileH / 2);
    g.lineTo(cx + tileW / 2, cy);
    g.lineTo(cx + tileW / 2, cy + 16);
    g.lineTo(cx, cy + tileH / 2 + 16);
    g.lineTo(cx - tileW / 2, cy + 16);
    g.closePath();
    g.fillPath();

    // Top mint grass diamond
    g.fillStyle(0xbfe8cf, 1);
    g.lineStyle(3, 0xffffff, 0.85);
    g.beginPath();
    g.moveTo(cx, cy - tileH / 2);
    g.lineTo(cx + tileW / 2, cy);
    g.lineTo(cx, cy + tileH / 2);
    g.lineTo(cx - tileW / 2, cy);
    g.closePath();
    g.fillPath();
    g.strokePath();

    // Subtle pastel flower accents on the grass
    const flowerSpots = [
      { dx: -56, dy: -4, color: 0xffd6e7 },
      { dx: 58, dy: 6, color: 0xffe8a3 },
      { dx: -24, dy: 24, color: 0xdcd6ff },
      { dx: 34, dy: -18, color: 0xffd6e7 },
    ];
    for (const spot of flowerSpots) {
      g.fillStyle(spot.color, 1);
      g.fillCircle(cx + spot.dx, cy + spot.dy, 5);
      g.fillStyle(0xfff8ed, 1);
      g.fillCircle(cx + spot.dx, cy + spot.dy, 2);
    }

    g.setDepth(1);
    this.tilePreview = g;
  }

  private createDirraPlaceholder(x: number, y: number): void {
    const container = this.add.container(x, y);
    const g = this.add.graphics();

    // Ground contact shadow (consistent foot anchor)
    g.fillStyle(0x493b59, 0.16);
    g.fillEllipse(0, 36, 38, 13);

    // White shoes
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(-12, 27, 10, 8, 4);
    g.fillRoundedRect(2, 27, 10, 8, 4);

    // Dark jeans
    g.fillStyle(0x28324a, 1);
    g.fillRoundedRect(-11, 10, 9, 20, 4);
    g.fillRoundedRect(2, 10, 9, 20, 4);

    // White inner top
    g.fillStyle(0xfff8ed, 1);
    g.fillRoundedRect(-11, -12, 22, 24, 6);

    // Maroon cardigan (open front sides)
    g.fillStyle(0x7c2338, 1);
    g.fillRoundedRect(-15, -13, 10, 26, 5);
    g.fillRoundedRect(5, -13, 10, 26, 5);

    // Small necklace accent
    g.lineStyle(1.5, 0xffe8a3, 1);
    g.beginPath();
    g.arc(0, -10, 5, 0.25, Math.PI - 0.25);
    g.strokePath();
    g.fillStyle(0xffe8a3, 1);
    g.fillCircle(0, -5, 2);

    // Small pastel-plum sling bag
    g.fillStyle(0x493b59, 1);
    g.fillRoundedRect(9, 2, 10, 11, 3);

    // Face
    g.fillStyle(0xffe1cf, 1);
    g.fillCircle(0, -24, 14);

    // Cute chibi eyes & blush
    g.fillStyle(0x493b59, 1);
    g.fillCircle(-5, -24, 2);
    g.fillCircle(5, -24, 2);
    g.fillStyle(0xffa6c1, 0.65);
    g.fillCircle(-8, -20, 2.5);
    g.fillCircle(8, -20, 2.5);

    // Navy / dark-purple hijab framing face & shoulders
    g.fillStyle(0x2d2648, 1);
    g.fillCircle(0, -28, 17);
    // Re-draw inner face over hijab base
    g.fillStyle(0xffe1cf, 1);
    g.fillEllipse(0, -23, 21, 19);
    // Re-draw eyes & smile over face
    g.fillStyle(0x493b59, 1);
    g.fillCircle(-4.5, -23, 1.9);
    g.fillCircle(4.5, -23, 1.9);
    g.lineStyle(1.5, 0x493b59, 1);
    g.beginPath();
    g.arc(0, -19.5, 3, 0.2, Math.PI - 0.2);
    g.strokePath();
    g.fillStyle(0xffa6c1, 0.65);
    g.fillCircle(-7.5, -20, 2.4);
    g.fillCircle(7.5, -20, 2.4);

    // Hijab drape across chest
    g.fillStyle(0x2d2648, 1);
    g.fillTriangle(-15, -18, 15, -18, 0, -4);

    // Glasses resting on top of hijab
    g.lineStyle(1.8, 0x493b59, 1);
    g.fillStyle(0xcdebff, 0.6);
    g.fillCircle(-5.5, -35, 4);
    g.strokeCircle(-5.5, -35, 4);
    g.fillCircle(5.5, -35, 4);
    g.strokeCircle(5.5, -35, 4);
    g.lineBetween(-1.5, -35, 1.5, -35);

    container.add(g);
    container.setDepth(10);
    this.dirraContainer = container;
  }

  private createAmbientSparkles(width: number, height: number): void {
    const colors = [0xffd6e7, 0xdcd6ff, 0xffe8a3, 0xcdebff];
    for (let i = 0; i < 14; i += 1) {
      const sx = Phaser.Math.Between(40, Math.max(80, width - 40));
      const sy = Phaser.Math.Between(80, Math.max(120, height - 80));
      const dot = this.add.circle(sx, sy, Phaser.Math.Between(3, 5), colors[i % colors.length], 0.7);
      dot.setDepth(2);
      this.sparkles.push({
        dot,
        baseY: sy,
        phase: i * 0.7,
        speed: 0.002 + (i % 3) * 0.0007,
      });
    }
  }
}
