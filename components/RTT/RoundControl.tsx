"use client";

import type React from "react";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

interface RoundControlsProps {
  startRound: () => void;
  endRound: () => void;
  resetGame: () => void;
  isTimerRunning: boolean;
}

const RoundControls: React.FC<RoundControlsProps> = ({
  startRound,
  endRound,
  resetGame,
  isTimerRunning,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <Button
          onClick={startRound}
          disabled={isTimerRunning}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          Start Round
        </Button>
        <Button
          onClick={endRound}
          disabled={!isTimerRunning}
          variant="destructive"
          className="bg-red-600 text-white"
        >
          End Round
        </Button>
      </div>

      <Button
        onClick={resetGame}
        variant="outline"
        className="w-full border-red-500/30 text-red-400 hover:bg-red-500/10"
      >
        <RotateCcw className="mr-2 h-4 w-4" />
        Reset Game
      </Button>
    </div>
  );
};

export default RoundControls;
