"use client";

import type React from "react";
import type { Player } from "@/types/player";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins } from "lucide-react";
import Coin from "./Coin";

interface CoinBankProps {
  player: Player;
  currentPlayer: 1 | 2;
}

const CoinBank: React.FC<CoinBankProps> = ({ player, currentPlayer }) => {
  return (
    <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm w-[200px]">
      <CardHeader className="pb-2">
        <CardTitle
          className={cn(
            "flex items-center justify-center gap-2 text-xl",
            player.id === 1 ? "text-purple-400" : "text-slate-300"
          )}
        >
          <Coins className="h-4 w-4" />
          {player.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2 justify-center">
          {Array.from({ length: 9 }, (_, i) => (
            <Coin
              key={i}
              player={player.id}
              row={null}
              col={null}
              disabled={i >= player.coins || currentPlayer !== player.id}
              currentPlayer={currentPlayer}
            />
          ))}
        </div>

        {player.coins === 0 && (
          <p className="text-center text-sm text-slate-400 mt-4">
            No coins left
          </p>
        )}

        <div className="mt-4 p-2 bg-slate-700/50 rounded-md">
          <p className="text-center text-sm text-slate-300">
            Position:{" "}
            <span className="font-bold text-purple-300">{player.position}</span>
          </p>
          <p className="text-center text-sm text-slate-300">
            Coins:{" "}
            <span className="font-bold text-purple-300">{player.coins}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default CoinBank;
