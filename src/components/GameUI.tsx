import React from "react";

interface GameUIProps {
  isAutoMode: boolean;
  isOnCooldown: boolean;
  isSwinging: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  onToggleAutoMode: () => void;
  onTogglePause: () => void;
  onResetGame: () => void;
  onStartGame?: () => void;
}

export const GameUI: React.FC<GameUIProps> = ({
  isAutoMode,
  isOnCooldown,
  isSwinging,
  isPlaying,
  isPaused,
  onToggleAutoMode,
  onTogglePause,
  onResetGame,
  onStartGame,
}) => {
  const handleToggleAutoMode = () => {
    try {
      onToggleAutoMode();
      console.log("Auto mode toggled:", !isAutoMode);
    } catch (error) {
      console.error("Error toggling auto mode:", error);
    }
  };

  const handleTogglePause = () => {
    try {
      onTogglePause();
      console.log("Game pause toggled:", !isPaused);
    } catch (error) {
      console.error("Error toggling pause:", error);
    }
  };

  const handleResetGame = () => {
    try {
      onResetGame();
      console.log("Game reset");
    } catch (error) {
      console.error("Error resetting game:", error);
    }
  };

  const handleStartGame = () => {
    try {
      if (onStartGame) {
        onStartGame();
        console.log("Game started");
      }
    } catch (error) {
      console.error("Error starting game:", error);
    }
  };

  return (
    <div className="flex flex-col gap-6 items-center justify-center bg-white/10 backdrop-blur-sm rounded-xl p-6 shadow-xl">
      {/* Game Status Display */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">Game Controls</h3>
        <div className="flex gap-4 justify-center">
          <div
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
              isPlaying
                ? "bg-green-500 text-white shadow-lg"
                : "bg-gray-500 text-white"
            }`}
          >
            {isPlaying ? (isPaused ? "PAUSED" : "PLAYING") : "STOPPED"}
          </div>

          <div
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
              isSwinging
                ? "bg-yellow-500 text-white animate-pulse-fast shadow-lg"
                : "bg-gray-300 text-gray-700"
            }`}
          >
            {isSwinging ? "🔨 SWINGING!" : "⏳ READY"}
          </div>
        </div>
      </div>

      {/* Main Controls */}
      <div className="flex flex-wrap gap-4 items-center justify-center">
        {/* Start Game Button (if not playing) */}
        {!isPlaying && onStartGame && (
          <button
            onClick={handleStartGame}
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-lg font-bold text-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            🎮 START GAME
          </button>
        )}

        {/* Auto Mode Toggle */}
        <button
          onClick={handleToggleAutoMode}
          className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg ${
            isAutoMode
              ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
              : "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white"
          }`}
        >
          🤖 Auto Mode: {isAutoMode ? "ON" : "OFF"}
        </button>

        {/* Pause/Resume Button */}
        {isPlaying && (
          <button
            onClick={handleTogglePause}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-semibold transition-all duration-200 shadow-lg transform hover:scale-105"
          >
            {isPaused ? "▶️ RESUME" : "⏸️ PAUSE"}
          </button>
        )}

        {/* Reset Game Button */}
        <button
          onClick={handleResetGame}
          className="px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-lg font-semibold transition-all duration-200 shadow-lg transform hover:scale-105"
        >
          🔄 RESET
        </button>
      </div>

      {/* Status Indicators */}
      <div className="flex flex-wrap gap-3 items-center justify-center">
        <div
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
            isOnCooldown
              ? "bg-orange-500 text-white animate-pulse"
              : "bg-green-200 text-green-800"
          }`}
        >
          {isOnCooldown ? "⏱️ Cooling down..." : "✅ Ready to swing"}
        </div>

        <div
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            isAutoMode
              ? "bg-blue-200 text-blue-800"
              : "bg-purple-200 text-purple-800"
          }`}
        >
          {isAutoMode ? "🎯 Auto-targeting" : "👆 Click to swing"}
        </div>
      </div>

      {/* Debug Information (only in development) */}
      {process.env.NODE_ENV === "development" && (
        <div className="mt-4 p-3 bg-black/20 rounded-lg text-xs text-white/70">
          <div>Debug Info:</div>
          <div>Playing: {isPlaying.toString()}</div>
          <div>Paused: {isPaused.toString()}</div>
          <div>Auto Mode: {isAutoMode.toString()}</div>
          <div>Swinging: {isSwinging.toString()}</div>
          <div>On Cooldown: {isOnCooldown.toString()}</div>
        </div>
      )}
    </div>
  );
};

export default GameUI;
