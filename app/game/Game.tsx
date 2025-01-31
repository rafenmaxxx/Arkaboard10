"use client";
import type React from "react";
import { useState } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import Grid from "@/components/Grid";
import PlayerBoard from "@/components/Board";
import { checkWinner, isValidMove } from "@/lib/gameLogic";
import { Player } from "@/types/player";
import { BoardState } from "@/types/grid";
import { toast } from "sonner";
import CoinBank from "@/components/CoinBank";

const numbers = [
  [64, 24, 5, 16, 45, 18, 72, 36, 8],
  [4, 9, 18, 56, 20, 49, 2, 21, 54],
  [63, 30, 3, 28, 6, 24, 15, 30, 24],
  [15, 8, 42, 8, 54, 21, 9, 7, 16],
  [12, 18, 24, 4, 1, 35, 5, 12, 81],
  [35, 3, 10, 25, 14, 63, 42, 9, 45],
  [16, 40, 6, 2, 27, 12, 72, 28, 4],
  [7, 32, 48, 6, 40, 36, 18, 48, 56],
  [10, 8, 27, 14, 28, 6, 32, 54, 12],
];

const grids: BoardState = numbers.map((row, rowIndex) =>
  row.map((num, colIndex) => ({
    currentPlayer: null,
    value: num,
    X: colIndex,
    Y: rowIndex,
  }))
);

const Game: React.FC = () => {
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [gridState, setGridState] = useState<BoardState>(grids);
  const [winner, setWinner] = useState<number | null>(null);
  const [hasMoved, setHasMoved] = useState<boolean>(false);

  const [player1, setPlayer1] = useState<Player>({
    id: 1,
    coins: 9,
    position: 1,
  });
  const [player2, setPlayer2] = useState<Player>({
    id: 2,
    coins: 9,
    position: 1,
  });

  const handleMove = (position: number) => {
    if (hasMoved) {
      return;
    }
    if (currentPlayer === 1) {
      setPlayer1((prev) => ({ ...prev, position }));
    } else {
      setPlayer2((prev) => ({ ...prev, position }));
    }

    setHasMoved(true);
  };

  const handlePlaceCoin = (
    toRow: number,
    toCol: number,
    fromRow: number | null,
    fromCol: number | null
  ) => {
    if (winner) return;
    const destination = gridState[toRow][toCol].value;

    if (!isValidMove(destination, player1.position, player2.position)) {
      toast.error("Invalid move");
      return;
    }

    if (gridState[toRow][toCol].currentPlayer) {
      toast.error("Grid occupied");
      return;
    }

    const newGridState = [...gridState];
    newGridState[toRow][toCol] = {
      ...newGridState[toRow][toCol],
      currentPlayer,
    };

    if (!fromRow || !fromCol) {
      if (currentPlayer === 1) {
        setPlayer1((prev) => ({ ...prev, coins: prev.coins - 1 }));
      } else {
        setPlayer2((prev) => ({ ...prev, coins: prev.coins - 1 }));
      }
    } else {
      newGridState[fromRow][fromCol].currentPlayer = null;
    }

    setGridState(newGridState);

    const gameWinner = checkWinner(newGridState, toCol, toRow, currentPlayer);
    if (gameWinner) {
      setWinner(gameWinner);
    } else {
      setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
      setHasMoved(false);
    }
  };

  const dndDeps = [
    player1,
    player2,
    currentPlayer,
    gridState,
    winner,
    hasMoved,
  ];

  const moveDeps = [player1, player2, currentPlayer, hasMoved];

  return (
    <DndProvider backend={HTML5Backend}>
      <main className="flex flex-row gap-10 min-h-screen w-full items-start justify-center bg-slate-900">
        <CoinBank player={player1} currentPlayer={currentPlayer} />
        <div className="flex flex-col items-center justify-center min-h-screen">
          <div className="flex flex-col gap-4 items-center mb-8">
            <h1 className="text-4xl font-bold text-purple-500">
              Arkalogica Math Game
            </h1>
            {winner ? (
              <h2 className="text-4xl font-bold mb-4 text-white">
                Player {winner} wins!
              </h2>
            ) : (
              <h2 className="text-2xl font-semibold text-purple-300">
                Current player : Player {currentPlayer}
              </h2>
            )}
          </div>

          <Grid
            gridState={gridState}
            onPlaceCoin={handlePlaceCoin}
            dndDeps={dndDeps}
            currentPlayer={currentPlayer}
          />
          <PlayerBoard
            currentPlayer={currentPlayer}
            onMove={handleMove}
            moveDeps={moveDeps}
            player1={player1}
            player2={player2}
          />
        </div>
        <CoinBank player={player2} currentPlayer={currentPlayer} />
      </main>
    </DndProvider>
  );
};

export default Game;
