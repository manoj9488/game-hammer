import { Vector2, HammerConfig } from "./types";
import { distance, angle } from "../utils/math";
import { Box } from "./Box";

export class Hammer {
  public x: number;
  public y: number;
  public rotation: number = 0;
  public isSwinging: boolean = false;
  public isAutoMode: boolean = false;

  private restX: number;
  private restY: number;
  private swingRadius: number;
  private attackRange: number;
  private swingCooldown: number;
  private cooldownTimer: number = 0;

  private swingProgress: number = 0;
  private swingDuration: number = 0.4; // 400ms swing
  private targetBox: Box | null = null;

  constructor(config: HammerConfig) {
    this.x = config.x;
    this.y = config.y;
    this.restX = config.x;
    this.restY = config.y;
    this.swingRadius = config.swingRadius;
    this.attackRange = config.attackRange;
    this.swingCooldown = config.swingCooldown / 1000; // Convert to seconds

    console.log(`🔨 Hammer created at (${this.x}, ${this.y})`);
  }

  update(deltaTime: number) {
    // Update cooldown
    if (this.cooldownTimer > 0) {
      this.cooldownTimer -= deltaTime;
      if (this.cooldownTimer <= 0) {
        console.log("✅ Hammer ready!");
      }
    }

    // Update swing animation
    if (this.isSwinging) {
      this.updateSwing(deltaTime);
    }
  }

  private updateSwing(deltaTime: number) {
    this.swingProgress += deltaTime / this.swingDuration;

    if (this.swingProgress >= 1.0) {
      // Swing complete
      this.completeSwing();
      return;
    }

    if (this.targetBox && !this.targetBox.isDestroyed) {
      // Calculate swing animation
      const targetAngle = angle(
        { x: this.restX, y: this.restY },
        { x: this.targetBox.x, y: this.targetBox.y },
      );

      // Smooth swing animation
      const swingAmount = Math.sin(this.swingProgress * Math.PI);
      this.rotation = targetAngle;

      // Move hammer in arc toward target
      const currentRadius = this.swingRadius * swingAmount;
      this.x = this.restX + Math.cos(targetAngle) * currentRadius;
      this.y = this.restY + Math.sin(targetAngle) * currentRadius;
    }
  }

  private completeSwing() {
    console.log("🔨 Swing completed");

    this.isSwinging = false;
    this.swingProgress = 0;
    this.cooldownTimer = this.swingCooldown;
    this.rotation = 0;
    this.x = this.restX;
    this.y = this.restY;
    this.targetBox = null;

    // Reset hit flags on all boxes
    // This will be handled by the game engine
  }

  public startSwing(targetBox: Box) {
    if (this.isSwinging || this.cooldownTimer > 0) {
      return false;
    }

    console.log(`🎯 Starting swing toward (${targetBox.x}, ${targetBox.y})`);

    this.targetBox = targetBox;
    this.isSwinging = true;
    this.swingProgress = 0;

    // Reset hit flag for all boxes
    targetBox.wasHitThisSwing = false;

    return true;
  }

  public getHammerTip(): Vector2 {
    // Return the current position of the hammer tip
    return { x: this.x, y: this.y };
  }

  public isOnCooldown(): boolean {
    return this.cooldownTimer > 0;
  }

  public findClosestBox(boxes: Box[]): Box | null {
    let closest: Box | null = null;
    let minDistance = this.attackRange;

    boxes.forEach((box) => {
      if (!box.isDestroyed) {
        const dist = distance(
          { x: this.restX, y: this.restY },
          { x: box.x, y: box.y },
        );
        if (dist < minDistance) {
          minDistance = dist;
          closest = box;
        }
      }
    });

    return closest;
  }

  render(ctx: CanvasRenderingContext2D) {
    ctx.save();

    // Draw attack range (when not swinging)
    if (!this.isSwinging) {
      ctx.strokeStyle = "rgba(100, 200, 255, 0.3)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(this.restX, this.restY, this.attackRange, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw hammer
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.fillRect(-8, -50, 16, 80);
    ctx.fillRect(-25, -70, 50, 35);

    // Handle
    ctx.fillStyle = "#8B4513";
    ctx.fillRect(-6, -40, 12, 70);

    // Handle grip
    ctx.fillStyle = "#654321";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(-7, -35 + i * 8, 14, 2);
    }

    // Hammer head
    const gradient = ctx.createLinearGradient(-20, -65, 20, -30);
    gradient.addColorStop(0, "#555");
    gradient.addColorStop(0.5, "#888");
    gradient.addColorStop(1, "#333");

    ctx.fillStyle = gradient;
    ctx.fillRect(-20, -65, 40, 30);

    // Hammer head highlight
    ctx.fillStyle = "#aaa";
    ctx.fillRect(-20, -65, 40, 8);

    // Strike surface
    ctx.fillStyle = "#222";
    ctx.fillRect(-18, -60, 36, 20);

    ctx.restore();

    // Draw cooldown indicator
    if (this.cooldownTimer > 0) {
      const progress = 1 - this.cooldownTimer / this.swingCooldown;

      ctx.save();
      ctx.strokeStyle = "rgba(255, 0, 0, 0.8)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(
        this.restX,
        this.restY - 100,
        25,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * progress,
      );
      ctx.stroke();
      ctx.restore();
    }
  }
}
