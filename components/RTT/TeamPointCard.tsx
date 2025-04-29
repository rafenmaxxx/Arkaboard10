"use client";

import type React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, MinusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TeamPointsCardProps {
  teamName: string;
  points: number;
  bonusPoints: number;
  color: "purple" | "blue";
  onAdjustPoints?: (amount: number) => void;
}

const TeamPointsCard: React.FC<TeamPointsCardProps> = ({
  teamName,
  points,
  bonusPoints,
  color,
  onAdjustPoints,
}) => {
  const colorClasses = {
    purple: {
      bg: "bg-purple-900/30 border-purple-700/50",
      text: "text-purple-200",
      button: "hover:bg-purple-700/30",
    },
    blue: {
      bg: "bg-blue-900/30 border-blue-700/50",
      text: "text-blue-200",
      button: "hover:bg-blue-700/30",
    },
  };

  return (
    <Card className={colorClasses[color].bg}>
      <CardHeader className="py-3">
        <CardTitle className="text-lg text-white">{teamName}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-white">{points} pts</div>
        <p className={`text-xs ${colorClasses[color].text} mt-1`}>
          Bonus: +{bonusPoints}
        </p>

        {onAdjustPoints && (
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/10">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onAdjustPoints(-5)}
              className={`px-2 h-7 text-xs text-white/70 ${colorClasses[color].button}`}
            >
              <MinusCircle className="h-3 w-3 mr-1" />
              -5
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onAdjustPoints(5)}
              className={`px-2 h-7 text-xs text-white/70 ${colorClasses[color].button}`}
            >
              <PlusCircle className="h-3 w-3 mr-1" />
              +5
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TeamPointsCard;
