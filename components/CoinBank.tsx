import type React from "react";
import Coin from "./Coin";
import { Player } from "@/types/player";

interface CoinBankProps {
  player: Player;
  currentPlayer: 1 | 2;
}

const CoinBank: React.FC<CoinBankProps> = ({ player, currentPlayer }) => {
  return (
    <div className="flex flex-col gap-4 p-4 rounded-lg bg-gradient-purple-fade border border-pink-400 bg-white backdrop-blur-sm mt-40 items-center">
      <h1>Player {player.id}</h1>

      {Array.from({ length: 9 }, (_, i) => (
        <Coin
          key={i}
          player={player.id}
          disabled={i >= player.coins || currentPlayer !== player.id}
          col={null}
          row={null}
          currentPlayer={currentPlayer}
        />
      ))}
    </div>
  );
};

export default CoinBank;
