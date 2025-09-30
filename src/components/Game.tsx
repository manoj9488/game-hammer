import React, { useState } from "react";
import { GameCanvas } from "./GameCanvas";
import { GameUI } from "./GameUI";
import { ScoreBoard } from "./ScoreBoard";
import { useGame } from "../hooks/useGame";

export const Game: React.FC = () => {
  const [gameInitialized, setGameInitialized] = useState(false);

  const {
    initGame,
    startGame,
    toggleAutoMode,
    togglePause,
    resetGame,
    gameState,
    hammerState,
    error: gameError,
  } = useGame();

  const handleCanvasReady = (canvas: HTMLCanvasElement) => {
    console.log("🎨 Canvas ready, initializing game...");
    try {
      initGame(canvas);
      setGameInitialized(true);
      console.log("✅ Game initialized successfully");
    } catch (err) {
      console.error("❌ Failed to initialize game:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold text-white mb-4">
            🔨 Hammer Smash! 🔨
          </h1>
          <p className="text-xl text-gray-300">
            Click on boxes to smash them! Watch them break with satisfying
            effects!
          </p>
        </div>

        {/* Status */}
        <div className="text-center mb-4">
          <div className="inline-block bg-black/20 text-white text-sm px-4 py-2 rounded">
            {gameInitialized ? "✅ Game Ready" : "⏳ Loading..."}
            {gameError && ` | ❌ ${gameError}`}
          </div>
        </div>

        {/* Score Board */}
        <div className="flex justify-center mb-6">
          <ScoreBoard score={gameState.score} />
        </div>

        {/* Game Canvas */}
        <div className="flex justify-center mb-8">
          <GameCanvas onCanvasReady={handleCanvasReady} />
        </div>

        {/* Game Controls */}
        {gameInitialized && (
          <div className="flex justify-center mb-8">
            <GameUI
              isAutoMode={hammerState.isAutoMode}
              isOnCooldown={hammerState.isOnCooldown}
              isSwinging={hammerState.isSwinging}
              isPlaying={gameState.isPlaying}
              isPaused={gameState.isPaused}
              onToggleAutoMode={toggleAutoMode}
              onTogglePause={togglePause}
              onResetGame={resetGame}
              onStartGame={startGame}
            />
          </div>
        )}

        {/* Instructions */}
        <div className="max-w-4xl mx-auto bg-white/10 backdrop-blur-sm rounded-lg p-6 text-white">
          <h3 className="text-2xl font-bold mb-4 text-center">How to Play</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-lg mb-2">🎯 Controls</h4>
              <ul className="space-y-2">
                <li>• Click anywhere on canvas to start</li>
                <li>• Click near any box to swing hammer</li>
                <li>• Watch the blue circle around hammer (attack range)</li>
                <li>• Wait for cooldown between swings</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-lg mb-2">🎮 Gameplay</h4>
              <ul className="space-y-2">
                <li>• Numbers on boxes = hits needed to destroy</li>
                <li>• Different colors = different durability</li>
                <li>• Higher durability = more points!</li>
                <li>• Enjoy particle effects and screen shake!</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
