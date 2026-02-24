"use client";

import type React from "react";
import { memo } from "react";
import { motion } from "framer-motion";
import type { BoardState } from "@/types/grid";
import type { Player } from "@/types/player";
import GridCell from "./GridCell";

interface GridProps {
  gridState: BoardState;
  onPlaceCoin: (
    toRow: number,
    toCol: number,
    fromRow: number | null,
    fromCol: number | null
  ) => void;
  dndDeps: unknown[];
  currentPlayer: number;
  bonusPositions?: Set<number>;
  swapMode?: {
    active: boolean;
    playerId: 1 | 2;
    firstTile: { row: number; col: number } | null;
  };
  moveOpponentMode?: {
    active: boolean;
    playerId: 1 | 2;
    selectedCoin: { row: number; col: number } | null;
  };
}

const Grid: React.FC<GridProps> = ({
  gridState,
  onPlaceCoin,
  dndDeps,
  currentPlayer,
  bonusPositions = new Set(),
  swapMode,
  moveOpponentMode,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="p-2 bg-slate-700/30 rounded-lg shadow-xl"
    >
      <div className="grid grid-cols-9 gap-1">
        {gridState.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
          const cellIndex = rowIndex * 9 + colIndex;
          const hasBonus = bonusPositions.has(cellIndex);
          const isFirstSelectedTile = swapMode?.active && 
            swapMode.firstTile?.row === rowIndex && 
            swapMode.firstTile?.col === colIndex;
          const isOpponentSelected = moveOpponentMode?.selectedCoin?.row === rowIndex && 
                        moveOpponentMode?.selectedCoin?.col === colIndex;

            return (
            <GridCell
              key={`${rowIndex}-${colIndex}`}
              gridState={cell}
              onPlaceCoin={onPlaceCoin}
              dndDeps={dndDeps}
              currentPlayer={currentPlayer}
              hasBonus={hasBonus}
              isSwapMode={swapMode?.active || false}
              isFirstSelectedTile={isFirstSelectedTile}
              isMoveOpponentMode={moveOpponentMode || null}
              isOpponentSelected={isOpponentSelected}
            />
            );
          })
        )}
      </div>
    </motion.div>
  );
};

export default memo(Grid);
