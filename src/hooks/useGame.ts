import { useEffect, useState, useRef, useCallback } from "react";
import { GameEngine } from "../game/GameEngine";
import { GameState, GameEvents } from "../game/types";

export const useGame = () => {
  const gameEngineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    isPlaying: false,
    isPaused: false,
    gameOver: false,
  });
  const [hammerState, setHammerState] = useState({
    isAutoMode: false,
    isOnCooldown: false,
    isSwinging: false,
  });
  const [error, setError] = useState<string>("");

  const initGame = useCallback((canvas: HTMLCanvasElement) => {
    console.log("Initializing game with canvas:", canvas);

    try {
      if (gameEngineRef.current) {
        console.log("Game already initialized");
        return;
      }

      gameEngineRef.current = new GameEngine(canvas);

      // Subscribe to game events
      gameEngineRef.current.on(
        GameEvents.SCORE_UPDATE,
        (data: { score: number }) => {
          console.log("Score updated:", data.score);
          setGameState((prev) => ({ ...prev, score: data.score }));
        },
      );

      gameEngineRef.current.on(GameEvents.BOX_DESTROYED, () => {
        if (gameEngineRef.current) {
          setHammerState(gameEngineRef.current.getHammerState());
        }
      });

      // Initial state update
      setGameState(gameEngineRef.current.getGameState());
      setHammerState(gameEngineRef.current.getHammerState());
      setError("");

      console.log("Game initialized successfully");
    } catch (err) {
      console.error("Failed to initialize game:", err);
      setError(
        `Failed to initialize game: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    }
  }, []);

  const startGame = useCallback(() => {
    console.log("Starting game...");
    try {
      if (gameEngineRef.current) {
        gameEngineRef.current.startGame();
        setGameState(gameEngineRef.current.getGameState());
        console.log("Game started successfully");
      } else {
        console.error("Game engine not initialized");
        setError("Game not initialized");
      }
    } catch (err) {
      console.error("Failed to start game:", err);
      setError(
        `Failed to start game: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    }
  }, []);

  const toggleAutoMode = useCallback(() => {
    try {
      if (gameEngineRef.current) {
        gameEngineRef.current.toggleAutoMode();
        setHammerState(gameEngineRef.current.getHammerState());
      }
    } catch (err) {
      console.error("Failed to toggle auto mode:", err);
    }
  }, []);

  const togglePause = useCallback(() => {
    try {
      if (gameEngineRef.current) {
        gameEngineRef.current.togglePause();
        setGameState(gameEngineRef.current.getGameState());
      }
    } catch (err) {
      console.error("Failed to toggle pause:", err);
    }
  }, []);

  const resetGame = useCallback(() => {
    try {
      if (gameEngineRef.current) {
        gameEngineRef.current.resetGame();
        setGameState(gameEngineRef.current.getGameState());
        setHammerState(gameEngineRef.current.getHammerState());
        setError("");
      }
    } catch (err) {
      console.error("Failed to reset game:", err);
    }
  }, []);

  // Update states periodically
  useEffect(() => {
    const interval = setInterval(() => {
      if (gameEngineRef.current) {
        try {
          setGameState(gameEngineRef.current.getGameState());
          setHammerState(gameEngineRef.current.getHammerState());
        } catch (err) {
          console.error("Error updating game state:", err);
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return {
    initGame,
    startGame,
    toggleAutoMode,
    togglePause,
    resetGame,
    gameState,
    hammerState,
    error,
  };
};
