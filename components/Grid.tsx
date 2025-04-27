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
  dndDeps: (number | boolean | BoardState | Player | null)[];
  currentPlayer: number;
}

const Grid: React.FC<GridProps> = ({
  gridState,
  onPlaceCoin,
  dndDeps,
  currentPlayer,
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
          row.map((cell, colIndex) => (
            <GridCell
              key={`${rowIndex}-${colIndex}`}
              gridState={cell}
              onPlaceCoin={onPlaceCoin}
              dndDeps={dndDeps}
              currentPlayer={currentPlayer}
            />
          ))
        )}
      </div>
    </motion.div>
  );
};

export default memo(Grid);
