"use client";

import type React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { formatTime } from "@/lib/gameUtils";

interface TimerControlProps {
  timeRemaining: number;
  isTimerRunning: boolean;
  setIsTimerRunning: React.Dispatch<React.SetStateAction<boolean>>;
  setTimeRemaining: React.Dispatch<React.SetStateAction<number>>;
  currentRound: number;
}

const TimerControl: React.FC<TimerControlProps> = ({
  timeRemaining,
  isTimerRunning,
  setIsTimerRunning,
  setTimeRemaining,
  currentRound,
}) => {
  return (
    <div className="space-y-2">
      <Label className="text-white">Timer</Label>
      <div className="flex items-center justify-between">
        <div className="text-3xl font-mono bg-slate-700 px-4 py-2 rounded-md text-white">
          {formatTime(timeRemaining)}
        </div>
        <div className="space-x-2">
          <Button
            size="sm"
            variant={isTimerRunning ? "destructive" : "default"}
            onClick={() => setIsTimerRunning(!isTimerRunning)}
            className={
              isTimerRunning
                ? "bg-red-600 text-white"
                : "bg-green-600 text-white"
            }
          >
            {isTimerRunning ? "Pause" : "Start"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setTimeRemaining(currentRound > 10 ? 180 : 120)}
            disabled={isTimerRunning}
            className="border-slate-600 text-black"
          >
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TimerControl;
