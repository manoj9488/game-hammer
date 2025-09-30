import type { Vector2, BoxConfig } from "./types";

export class Box {
  public x: number;
  public y: number;
  public size: number;
  public maxDurability: number;
  public currentDurability: number;
  public color: string;
  public isDestroyed: boolean = false;
  public wasHitThisSwing: boolean = false; // Prevent multiple hits per swing

  private flashTimer: number = 0;

  constructor(config: BoxConfig) {
    this.x = config.x;
    this.y = config.y;
    this.size = config.size;
    this.maxDurability = config.durability;
    this.currentDurability = config.durability;
    this.color = config.color;

    console.log(
      `📦 Box created at (${this.x}, ${this.y}) with durability ${this.maxDurability}`,
    );
  }

  takeDamage(damage: number = 1): boolean {
    this.currentDurability -= damage;
    this.flashTimer = 0.3;

    console.log(
      `📦 Box hit! Durability: ${this.currentDurability}/${this.maxDurability}`,
    );

    if (this.currentDurability <= 0) {
      this.isDestroyed = true;
      console.log("💥 Box destroyed!");
      return true;
    }

    return false;
  }

  update(deltaTime: number) {
    if (this.flashTimer > 0) {
      this.flashTimer -= deltaTime;
    }
  }

  render(ctx: CanvasRenderingContext2D) {
    if (this.isDestroyed) return;

    ctx.save();

    // Flash effect when hit
    if (this.flashTimer > 0) {
      ctx.globalAlpha = 0.5 + Math.sin(this.flashTimer * 20) * 0.3;
    }

    // Calculate health-based appearance
    const healthRatio = this.currentDurability / this.maxDurability;
    const hue = this.maxDurability * 60;
    const saturation = 80;
    const lightness = 40 + healthRatio * 20;

    // Draw shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(
      this.x - this.size / 2 + 4,
      this.y - this.size / 2 + 4,
      this.size,
      this.size,
    );

    // Draw box with gradient
    const gradient = ctx.createLinearGradient(
      this.x - this.size / 2,
      this.y - this.size / 2,
      this.x + this.size / 2,
      this.y + this.size / 2,
    );

    gradient.addColorStop(0, `hsl(${hue}, ${saturation}%, ${lightness + 15}%)`);
    gradient.addColorStop(1, `hsl(${hue}, ${saturation}%, ${lightness - 10}%)`);

    ctx.fillStyle = gradient;
    ctx.fillRect(
      this.x - this.size / 2,
      this.y - this.size / 2,
      this.size,
      this.size,
    );

    // Draw border
    ctx.strokeStyle = `hsl(${hue}, ${saturation}%, ${lightness - 20}%)`;
    ctx.lineWidth = 3;
    ctx.strokeRect(
      this.x - this.size / 2,
      this.y - this.size / 2,
      this.size,
      this.size,
    );

    // Draw durability number
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Text shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillText(this.currentDurability.toString(), this.x + 2, this.y + 2);

    // Main text
    ctx.fillStyle = "#ffffff";
    ctx.fillText(this.currentDurability.toString(), this.x, this.y);

    // Health bar
    const barWidth = this.size * 0.8;
    const barHeight = 8;
    const barY = this.y + this.size / 2 + 15;

    // Background
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(this.x - barWidth / 2, barY, barWidth, barHeight);

    // Health
    const healthWidth = barWidth * healthRatio;
    ctx.fillStyle =
      healthRatio > 0.6 ? "#4CAF50" : healthRatio > 0.3 ? "#FFC107" : "#F44336";
    ctx.fillRect(this.x - barWidth / 2, barY, healthWidth, barHeight);

    ctx.restore();
  }

  getCenter(): Vector2 {
    return { x: this.x, y: this.y };
  }
}
