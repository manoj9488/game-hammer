import React, { useRef, useEffect, useState } from "react";

interface GameCanvasProps {
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ onCanvasReady }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string>("");
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    console.log("GameCanvas effect running...");

    const canvas = canvasRef.current;
    if (!canvas) {
      console.error("Canvas ref is null");
      setError("Canvas element not found");
      return;
    }

    try {
      console.log("Setting up canvas...");

      // Set canvas size
      canvas.width = 800;
      canvas.height = 600;

      // Get context to test if canvas works
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not get 2D context");
      }

      // Test draw
      ctx.fillStyle = "#1a1a2e";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      console.log("Canvas setup complete, calling onCanvasReady...");
      onCanvasReady(canvas);
      setCanvasReady(true);
      setError("");
    } catch (err) {
      console.error("Canvas setup failed:", err);
      setError(
        `Canvas setup failed: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    }
  }, [onCanvasReady]);

  return (
    <div className="flex flex-col items-center gap-4">
      {error && (
        <div className="bg-red-500 text-white px-4 py-2 rounded">
          Error: {error}
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="border-4 border-gray-300 rounded-lg bg-gray-900 cursor-crosshair shadow-2xl"
        style={{
          width: "800px",
          height: "600px",
          display: "block",
        }}
      />

      {canvasReady && (
        <div className="text-green-400 text-sm">
          ✅ Canvas ready - Click to start!
        </div>
      )}
    </div>
  );
};
