"use client";

import type React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { clueTypes } from "@/types/game";

interface TeamClueSectionProps {
  teamName: string;
  teamPoints: number;
  selectedClue: string;
  setSelectedClue: React.Dispatch<React.SetStateAction<string>>;
  clueInput: string;
  setClueInput: React.Dispatch<React.SetStateAction<string>>;
  clueOutput: string | number;
  calculateClueOutput: () => void;
  color: "purple" | "blue";
}

const TeamClueSection: React.FC<TeamClueSectionProps> = ({
  teamName,
  teamPoints,
  selectedClue,
  setSelectedClue,
  clueInput,
  setClueInput,
  clueOutput,
  calculateClueOutput,
  color,
}) => {
  const colorClasses = {
    purple: {
      button: "bg-purple-600 hover:bg-purple-700 text-white",
      output: "bg-purple-900/50 border-purple-500/30",
      text: "text-purple-200",
    },
    blue: {
      button: "bg-blue-600 hover:bg-blue-700 text-white",
      output: "bg-blue-900/50 border-blue-500/30",
      text: "text-blue-200",
    },
  };

  return (
    <Card className="bg-slate-700/30 border-slate-600">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-white">
          <span>{teamName}</span>
          <Badge
            variant="outline"
            className="font-mono text-white border-white"
          >
            {teamPoints} pts
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Label className="text-white">Select Clue Type</Label>
          <div className="grid grid-cols-2 gap-2">
            {clueTypes.map((clue) => (
              <Button
                key={clue.name}
                variant={selectedClue === clue.name ? "default" : "outline"}
                className={
                  selectedClue === clue.name
                    ? colorClasses[color].button
                    : "border-slate-500 text-black hover:bg-slate-700"
                }
                onClick={() => {
                  setSelectedClue(clue.name);
                  setClueInput("");
                }}
                size="sm"
              >
                {clue.name} ({clue.cost} pts)
              </Button>
            ))}
          </div>
        </div>

        {selectedClue &&
          clueTypes.find((c) => c.name === selectedClue)?.requiresInput && (
            <div className="space-y-2">
              <Label htmlFor={`${teamName}ClueInput`} className="text-white">
                Input Value
              </Label>
              <Input
                id={`${teamName}ClueInput`}
                value={clueInput}
                onChange={(e) => setClueInput(e.target.value)}
                className="bg-slate-600 border-slate-500 text-white"
                placeholder="Enter value"
                type="number"
              />
            </div>
          )}

        <Button
          onClick={calculateClueOutput}
          className={`w-full ${colorClasses[color].button}`}
          disabled={!selectedClue}
        >
          Calculate Clue
        </Button>

        {clueOutput !== "" && (
          <div
            className={`p-3 ${colorClasses[color].output} rounded-md mt-2 border`}
          >
            <p className={`text-sm ${colorClasses[color].text}`}>
              Result for {selectedClue}:
            </p>
            <p className="text-xl font-bold text-white">{clueOutput}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TeamClueSection;
