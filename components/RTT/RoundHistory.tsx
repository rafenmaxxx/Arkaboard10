import type React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";
import type { Round } from "@/types/game";

interface RoundHistoryProps {
  rounds: Round[];
  team1Name: string;
  team2Name: string;
}

const RoundHistory: React.FC<RoundHistoryProps> = ({
  rounds,
  team1Name,
  team2Name,
}) => {
  return (
    <Card className="mt-6 bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white">Round History</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {rounds.map((round, index) => (
            <Card
              key={index}
              className={`bg-slate-700 border-slate-600 ${round.isActive ? "ring-2 ring-purple-500" : ""}`}
            >
              <CardHeader className="py-3">
                <CardTitle className="text-lg flex items-center justify-between text-white">
                  Round {round.number}
                  {round.winner && (
                    <Badge className="ml-2 bg-green-600 text-white">
                      <Trophy className="h-3 w-3 mr-1" />
                      {round.winner}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="py-2">
                <p className="font-mono text-white">Target: {round.target}</p>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div>
                    <p className="text-xs text-slate-300">
                      {team1Name} Guesses:
                    </p>
                    <p className="text-sm text-white">
                      {round.team1Guesses.length > 0
                        ? round.team1Guesses.join(", ")
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-300">
                      {team2Name} Guesses:
                    </p>
                    <p className="text-sm text-white">
                      {round.team2Guesses.length > 0
                        ? round.team2Guesses.join(", ")
                        : "-"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RoundHistory;
