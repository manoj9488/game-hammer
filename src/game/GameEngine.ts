import type { GameState, Vector2, GameEvents } from "./types";
import { Hammer } from "./Hammer";
import { Box } from "./Box";
import { ParticleSystem } from "./ParticleSystem";
import { AudioManager } from "./AudioManager";
import { distance, randomRange } from "../utils/math";

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private hammer: Hammer;
  private boxes: Box[] = [];
  private particleSystem: ParticleSystem;
  private audioManager: AudioManager;
  private gameState: GameState;
  private lastTime: number = 0;
  private shakeIntensity: number = 0;
  private shakeDecay: number = 0;
  private eventListeners: Map<GameEvents, Function[]> = new Map();
  private animationId: number = 0;
  private isRunning: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    console.log("🎮 Initializing GameEngine...");

    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;

    if (!this.ctx) {
      throw new Error("Could not get canvas context");
    }

    // Initialize systems
    this.particleSystem = new ParticleSystem();
    this.audioManager = new AudioManager();

    // Initialize game state
    this.gameState = {
      score: 0,
      isPlaying: false,
      isPaused: false,
      gameOver: false,
    };

    // Create hammer at bottom center
    this.hammer = new Hammer({
      x: canvas.width / 2,
      y: canvas.height - 80,
      swingRadius: 120,
      swingCooldown: 500, // 0.5 seconds
      attackRange: 300,
      isAutoMode: false,
    });

    // Create initial boxes
    this.createTestBoxes();

    // Setup event listeners
    this.setupControls();

    // Draw initial frame
    this.render();

    console.log("✅ GameEngine initialized");
    console.log(`📦 Created ${this.boxes.length} boxes`);
    console.log(`🔨 Hammer at (${this.hammer.x}, ${this.hammer.y})`);
  }

  private createTestBoxes() {
    this.boxes = [];

    // Create 6 boxes in a grid pattern
    const boxPositions = [
      { x: 200, y: 150 },
      { x: 400, y: 150 },
      { x: 600, y: 150 },
      { x: 200, y: 300 },
      { x: 400, y: 300 },
      { x: 600, y: 300 },
    ];

    boxPositions.forEach((pos, index) => {
      const durability = Math.floor(index / 2) + 1; // 1, 1, 2, 2, 3, 3

      const box = new Box({
        x: pos.x,
        y: pos.y,
        durability: durability,
        size: 80, // Bigger boxes
        color: `hsl(${durability * 60}, 80%, 60%)`,
      });

      this.boxes.push(box);
      console.log(
        `📦 Box ${index + 1}: (${pos.x}, ${pos.y}), durability: ${durability}`,
      );
    });
  }

  private setupControls() {
    console.log("🎯 Setting up controls...");

    this.canvas.addEventListener("click", (event) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) * (this.canvas.width / rect.width);
      const y = (event.clientY - rect.top) * (this.canvas.height / rect.height);

      console.log(`👆 Click at (${x.toFixed(0)}, ${y.toFixed(0)})`);

      if (!this.gameState.isPlaying) {
        this.startGame();
      } else {
        this.handleSwing(x, y);
      }
    });

    console.log("✅ Controls setup complete");
  }

  private handleSwing(clickX: number, clickY: number) {
    console.log("🔨 Handle swing called");

    if (this.hammer.isSwinging) {
      console.log("⚠️ Hammer already swinging");
      return;
    }

    if (this.hammer.isOnCooldown()) {
      console.log("⚠️ Hammer on cooldown");
      return;
    }

    // Find target box
    let targetBox: Box | null = null;
    let closestDistance = Infinity;

    this.boxes.forEach((box, index) => {
      if (!box.isDestroyed) {
        const dist = distance({ x: clickX, y: clickY }, { x: box.x, y: box.y });
        console.log(`📦 Box ${index}: distance = ${dist.toFixed(1)}`);

        if (dist < closestDistance && dist < 150) {
          // Click within 150px of box
          closestDistance = dist;
          targetBox = box;
        }
      }
    });

    if (targetBox) {
      console.log(
        `🎯 Target acquired: Box at (${targetBox.x}, ${targetBox.y})`,
      );
      this.hammer.startSwing(targetBox);
      this.audioManager.play("swing", 0.5);
    } else {
      console.log("❌ No box found near click");
    }
  }

  public startGame() {
    console.log("🚀 Starting game...");

    this.gameState.isPlaying = true;
    this.gameState.isPaused = false;
    this.isRunning = true;
    this.lastTime = performance.now();

    this.gameLoop();
  }

  private gameLoop = (currentTime: number = performance.now()) => {
    if (!this.isRunning || !this.gameState.isPlaying) {
      return;
    }

    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    this.animationId = requestAnimationFrame(this.gameLoop);
  };

  private update(deltaTime: number) {
    if (this.gameState.isPaused) return;

    // Update hammer
    this.hammer.update(deltaTime);

    // Update boxes
    this.boxes.forEach((box) => box.update(deltaTime));

    // Update particles
    this.particleSystem.update(deltaTime);

    // Check collisions every frame during swing
    if (this.hammer.isSwinging) {
      this.checkCollisions();
    }

    // Update screen shake
    if (this.shakeIntensity > 0) {
      this.shakeIntensity -= deltaTime * 10;
      this.shakeIntensity = Math.max(0, this.shakeIntensity);
    }

    // Remove destroyed boxes
    this.boxes = this.boxes.filter((box) => !box.isDestroyed);

    // Spawn new boxes if needed
    if (this.boxes.length < 3) {
      this.spawnNewBox();
    }
  }

  private checkCollisions() {
    const hammerTip = this.hammer.getHammerTip();

    this.boxes.forEach((box, index) => {
      if (box.isDestroyed || box.wasHitThisSwing) return;

      const boxCenter = { x: box.x, y: box.y };
      const dist = distance(hammerTip, boxCenter);
      const hitRange = box.size / 2 + 30; // Hit detection range

      if (dist < hitRange) {
        console.log(`💥 HIT! Box ${index} at distance ${dist.toFixed(1)}`);

        box.wasHitThisSwing = true; // Prevent multiple hits

        const destroyed = box.takeDamage(1);

        if (destroyed) {
          this.onBoxDestroyed(box);
        } else {
          this.onBoxHit(box);
        }
      }
    });
  }

  private onBoxDestroyed(box: Box) {
    const points = box.maxDurability * 50;
    this.gameState.score += points;

    console.log(
      `🎉 Box destroyed! +${points} points (Total: ${this.gameState.score})`,
    );

    // Effects
    this.particleSystem.createExplosion(box.x, box.y, 20);
    this.shakeIntensity = 8;
    this.audioManager.playWithRandomPitch("break", 0.8);

    box.isDestroyed = true;

    // Emit events
    this.emit(GameEvents.SCORE_UPDATE, { score: this.gameState.score });
  }

  private onBoxHit(box: Box) {
    console.log(
      `⚡ Box hit! Durability: ${box.currentDurability}/${box.maxDurability}`,
    );

    // Effects
    this.particleSystem.createExplosion(box.x, box.y, 8);
    this.shakeIntensity = 4;
    this.audioManager.play("smash", 0.6);
  }

  private spawnNewBox() {
    const durability = Math.floor(randomRange(1, 4));
    const attempts = 50;

    for (let i = 0; i < attempts; i++) {
      const x = randomRange(100, this.canvas.width - 100);
      const y = randomRange(100, this.canvas.height - 200);

      // Check if position is clear
      const tooClose = this.boxes.some(
        (box) =>
          !box.isDestroyed && distance({ x, y }, { x: box.x, y: box.y }) < 120,
      );

      // Check distance from hammer
      const hammerDist = distance(
        { x, y },
        { x: this.hammer.x, y: this.hammer.y },
      );

      if (!tooClose && hammerDist > 150) {
        const newBox = new Box({
          x,
          y,
          durability,
          size: 80,
          color: `hsl(${durability * 60}, 80%, 60%)`,
        });

        this.boxes.push(newBox);
        console.log(`📦 New box spawned at (${x}, ${y})`);
        break;
      }
    }
  }

  private render() {
    // Clear canvas
    this.ctx.fillStyle = "#1a1a2e";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Apply screen shake
    this.ctx.save();
    if (this.shakeIntensity > 0) {
      const offsetX = (Math.random() - 0.5) * this.shakeIntensity;
      const offsetY = (Math.random() - 0.5) * this.shakeIntensity;
      this.ctx.translate(offsetX, offsetY);
    }

    // Draw background grid
    this.drawGrid();

    // Draw boxes
    this.boxes.forEach((box) => {
      if (!box.isDestroyed) {
        box.render(this.ctx);
      }
    });

    // Draw hammer
    this.hammer.render(this.ctx);

    // Draw particles
    this.particleSystem.render(this.ctx);

    this.ctx.restore();

    // Draw UI
    this.drawUI();
  }

  private drawGrid() {
    this.ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    this.ctx.lineWidth = 1;

    for (let x = 0; x <= this.canvas.width; x += 50) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    for (let y = 0; y <= this.canvas.height; y += 50) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }

  private drawUI() {
    this.ctx.save();
    this.ctx.textAlign = "left";
    this.ctx.fillStyle = "white";

    if (!this.gameState.isPlaying) {
      // Start screen
      this.ctx.font = "bold 48px Arial";
      this.ctx.textAlign = "center";
      this.ctx.fillText("🔨 Hammer Smash! 🔨", this.canvas.width / 2, 200);

      this.ctx.font = "24px Arial";
      this.ctx.fillText("Click anywhere to start!", this.canvas.width / 2, 280);

      this.ctx.font = "18px Arial";
      this.ctx.fillStyle = "#ffdd44";
      this.ctx.fillText(
        "Then click near boxes to smash them!",
        this.canvas.width / 2,
        320,
      );
    } else {
      // Game UI
      this.ctx.font = "bold 32px Arial";
      this.ctx.fillText(`Score: ${this.gameState.score}`, 20, 50);

      this.ctx.font = "20px Arial";
      this.ctx.fillStyle = this.hammer.isSwinging ? "#ffaa00" : "#00ff88";
      const status = this.hammer.isSwinging
        ? "🔨 SWINGING!"
        : this.hammer.isOnCooldown()
          ? "⏳ COOLING..."
          : "✅ READY";
      this.ctx.fillText(status, 20, 80);

      this.ctx.fillStyle = "#cccccc";
      this.ctx.font = "16px Arial";
      this.ctx.fillText(`Boxes: ${this.boxes.length}`, 20, 110);
      this.ctx.fillText("Click near boxes to smash!", 20, 135);
    }

    this.ctx.restore();
  }

  // Event system
  public on(event: GameEvents, callback: Function) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  private emit(event: GameEvents, data?: any) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach((callback) => callback(data));
    }
  }

  // Public methods for React integration
  public getGameState(): GameState {
    return { ...this.gameState };
  }

  public getHammerState() {
    return {
      isAutoMode: false,
      isOnCooldown: this.hammer.isOnCooldown(),
      isSwinging: this.hammer.isSwinging,
    };
  }

  public toggleAutoMode() {
    // Not implemented in this version
  }

  public togglePause() {
    this.gameState.isPaused = !this.gameState.isPaused;
  }

  public resetGame() {
    console.log("🔄 Resetting game...");

    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    this.isRunning = false;

    this.gameState = {
      score: 0,
      isPlaying: false,
      isPaused: false,
      gameOver: false,
    };

    this.createTestBoxes();
    this.particleSystem.clear();

    this.render();
  }
}
