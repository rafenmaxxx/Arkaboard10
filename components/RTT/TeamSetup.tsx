"use client";

import type React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Team } from "@/types/game";

interface TeamSetupProps {
  team1: Team;
  team2: Team;
  setTeam1: React.Dispatch<React.SetStateAction<Team>>;
  setTeam2: React.Dispatch<React.SetStateAction<Team>>;
  isTimerRunning: boolean;
}

const TeamSetup: React.FC<TeamSetupProps> = ({
  team1,
  team2,
  setTeam1,
  setTeam2,
  isTimerRunning,
}) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="team1Name" className="text-white">
          Team 1 Name
        </Label>
        <Input
          id="team1Name"
          value={team1.name}
          onChange={(e) =>
            setTeam1((prev) => ({ ...prev, name: e.target.value }))
          }
          className="bg-slate-700 border-slate-600 text-white"
          disabled={isTimerRunning}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="team2Name" className="text-white">
          Team 2 Name
        </Label>
        <Input
          id="team2Name"
          value={team2.name}
          onChange={(e) =>
            setTeam2((prev) => ({ ...prev, name: e.target.value }))
          }
          className="bg-slate-700 border-slate-600 text-white"
          disabled={isTimerRunning}
        />
      </div>
    </div>
  );
};

export default TeamSetup;
