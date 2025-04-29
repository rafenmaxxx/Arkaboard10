"use client";

import type React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { predefinedTargets } from "@/types/game";

interface TargetSelectionProps {
  currentTarget: number;
  setCurrentTarget: React.Dispatch<React.SetStateAction<number>>;
  customTarget: string;
  setCustomTarget: React.Dispatch<React.SetStateAction<string>>;
  useCustomTarget: boolean;
  setUseCustomTarget: React.Dispatch<React.SetStateAction<boolean>>;
  isTimerRunning: boolean;
}

const TargetSelection: React.FC<TargetSelectionProps> = ({
  currentTarget,
  setCurrentTarget,
  customTarget,
  setCustomTarget,
  useCustomTarget,
  setUseCustomTarget,
  isTimerRunning,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor="targetNumber" className="text-white">
          Target Number
        </Label>
        <div className="flex items-center space-x-2">
          <Label htmlFor="customTarget" className="text-sm text-white">
            Custom
          </Label>
          <Switch
            id="customTarget"
            checked={useCustomTarget}
            onCheckedChange={setUseCustomTarget}
            disabled={isTimerRunning}
          />
        </div>
      </div>

      {useCustomTarget ? (
        <Input
          id="targetNumber"
          value={customTarget}
          onChange={(e) => setCustomTarget(e.target.value)}
          className="bg-slate-700 border-slate-600 text-white"
          placeholder="Enter custom target"
          disabled={isTimerRunning}
        />
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {predefinedTargets.map((target, index) => (
            <Button
              key={index}
              variant={currentTarget === target ? "default" : "outline"}
              className={
                currentTarget === target
                  ? "bg-purple-600 text-white"
                  : "border-slate-600 text-black"
              }
              onClick={() => setCurrentTarget(target)}
              disabled={isTimerRunning}
            >
              {target}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TargetSelection;
