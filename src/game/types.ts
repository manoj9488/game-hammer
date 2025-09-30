export interface Vector2 {
  x: number;
  y: number;
}

export interface GameState {
  score: number;
  isPlaying: boolean;
  isPaused: boolean;
  gameOver: boolean;
}

export interface HammerConfig {
  x: number;
  y: number;
  swingRadius: number;
  swingCooldown: number;
  attackRange: number;
  isAutoMode: boolean;
}

export interface BoxConfig {
  x: number;
  y: number;
  durability: number;
  size: number;
  color: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export enum GameEvents {
  SCORE_UPDATE = "scoreUpdate",
  BOX_DESTROYED = "boxDestroyed",
  HAMMER_SWING = "hammerSwing",
  GAME_OVER = "gameOver",
}
