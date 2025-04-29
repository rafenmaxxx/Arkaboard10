"use client";

import type React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TeamGuessSectionProps {
  teamName: string;
  guess: string;
  setGuess: React.Dispatch<React.SetStateAction<string>>;
  handleGuess: (team: string, guess: string) => void;
  isTimerRunning: boolean;
  color: "purple" | "blue";
}

const TeamGuessSection: React.FC<TeamGuessSectionProps> = ({
  teamName,
  guess,
  setGuess,
  handleGuess,
  isTimerRunning,
  color,
}) => {
  const colorClasses = {
    purple: "bg-purple-600 hover:bg-purple-700 text-white",
    blue: "bg-blue-600 hover:bg-blue-700 text-white",
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={`${teamName}Guess`} className="text-white">
        {teamName} Guess
      </Label>
      <div className="flex space-x-2">
        <Input
          id={`${teamName}Guess`}
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          className="bg-slate-700 border-slate-600 text-white"
          placeholder="Enter guess"
          type="number"
        />
        <Button
          onClick={() => handleGuess(teamName, guess)}
          disabled={!isTimerRunning || guess === ""}
          className={colorClasses[color]}
        >
          Submit
        </Button>
      </div>
    </div>
  );
};

export default TeamGuessSection;
