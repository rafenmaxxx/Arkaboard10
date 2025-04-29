import type React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Target, Clock } from "lucide-react";
import type { GameState } from "@/types/game";
import { formatTime } from "@/lib/gameUtils";

interface GameStatusProps {
  gameState: GameState;
  team1Name: string;
  team2Name: string;
  timeRemaining: number;
}

const GameStatus: React.FC<GameStatusProps> = ({
  gameState,
  team1Name,
  team2Name,
  timeRemaining,
}) => {
  return (
    <Card className="mt-6 bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          Game Status
          {gameState.isActive && (
            <Badge
              variant="outline"
              className="bg-green-600/20 text-green-400 border-green-500"
            >
              Active
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="p-4 bg-slate-700 rounded-lg">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div className="flex items-center">
                <Target className="h-5 w-5 text-purple-400 mr-2" />
                <h3 className="font-semibold text-white">
                  Target:{" "}
                  <span className="text-purple-400">{gameState.target}</span>
                </h3>
              </div>

              <div className="flex items-center">
                <Clock className="h-5 w-5 text-slate-400 mr-2" />
                <span className="text-slate-300 font-mono">
                  {formatTime(timeRemaining)}
                </span>
              </div>
            </div>

            {gameState.winner && (
              <div className="flex items-center mt-2 p-3 bg-green-600/20 rounded-md">
                <Trophy className="h-5 w-5 text-yellow-400 mr-2" />
                <span className="text-green-400 font-medium text-lg">
                  {gameState.winner} won this game!
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="p-3 bg-purple-900/20 border border-purple-900/30 rounded-md">
                <p className="text-sm text-purple-300 mb-1 font-medium">
                  {team1Name} Guesses:
                </p>
                <p className="text-sm text-white">
                  {gameState.team1Guesses.length > 0
                    ? gameState.team1Guesses.join(", ")
                    : "-"}
                </p>
              </div>
              <div className="p-3 bg-blue-900/20 border border-blue-900/30 rounded-md">
                <p className="text-sm text-blue-300 mb-1 font-medium">
                  {team2Name} Guesses:
                </p>
                <p className="text-sm text-white">
                  {gameState.team2Guesses.length > 0
                    ? gameState.team2Guesses.join(", ")
                    : "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GameStatus;
