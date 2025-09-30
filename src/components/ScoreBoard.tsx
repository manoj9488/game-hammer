import React from "react";

interface ScoreBoardProps {
  score: number;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({ score }) => {
  return (
    <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-3 rounded-lg shadow-lg">
      <div className="text-2xl font-bold">Score: {score.toLocaleString()}</div>
    </div>
  );
};
