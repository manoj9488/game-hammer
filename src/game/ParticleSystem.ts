import type { Particle } from "./types";
import { randomRange } from "../utils/math";

export class ParticleSystem {
  private particles: Particle[] = [];

  createExplosion(x: number, y: number, count: number = 15) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = randomRange(50, 150);

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 1,
        size: randomRange(2, 6),
        color: `hsl(${randomRange(0, 60)}, 100%, 50%)`,
      });
    }
  }

  update(deltaTime: number) {
    this.particles = this.particles.filter((particle) => {
      particle.x += particle.vx * deltaTime;
      particle.y += particle.vy * deltaTime;
      particle.vy += 200 * deltaTime; // gravity
      particle.life -= deltaTime * 2;

      return particle.life > 0;
    });
  }

  render(ctx: CanvasRenderingContext2D) {
    this.particles.forEach((particle) => {
      ctx.save();
      ctx.globalAlpha = particle.life;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  clear() {
    this.particles = [];
  }
}
