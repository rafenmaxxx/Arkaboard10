"use client";

import type React from "react";
import { memo } from "react";
import { useDrop } from "react-dnd";
import { motion } from "framer-motion";
import type { GridState, BoardState } from "@/types/grid";
import type { Player } from "@/types/player";
import { cn } from "@/lib/utils";
import Coin from "./Coin";

interface GridCellProps {
  gridState: GridState;
  onPlaceCoin: (
    toRow: number,
    toCol: number,
    fromRow: number | null,
    fromCol: number | null
  ) => void;
  dndDeps: (number | boolean | BoardState | Player | null)[];
  currentPlayer: number;
  hasBonus?: boolean;
}

const GridCell: React.FC<GridCellProps> = ({
  gridState,
  onPlaceCoin,
  dndDeps,
  currentPlayer,
  hasBonus = false,
}) => {
  const [{ isOver, canDrop }, drop] = useDrop(
    () => ({
      accept: "coin",
      drop: (item: { fromRow: number | null; fromCol: number | null }) => {
        onPlaceCoin(gridState.Y, gridState.X, item.fromRow, item.fromCol);
        return { rowIndex: gridState.Y, colIndex: gridState.X };
      },
      canDrop: () => !gridState.currentPlayer,
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
        canDrop: !!monitor.canDrop(),
      }),
    }),
    dndDeps
  );

  return drop(
    <div
      className={cn(
        "w-9 h-9 sm:w-12 sm:h-12 flex items-center justify-center rounded-md transition-all duration-200 relative overflow-hidden",
        isOver && canDrop ? "ring-2 ring-green-400 bg-green-400/20" : "",
        isOver && !canDrop ? "ring-2 ring-red-400 bg-red-400/20" : "",
        !isOver && canDrop ? "ring-1 ring-yellow-400/50" : "",
        gridState.currentPlayer ? "bg-transparent" : "bg-white text-slate-900"
      )}
      aria-label={`Grid cell with value ${gridState.value}${
        gridState.currentPlayer
          ? `, occupied by player ${gridState.currentPlayer}`
          : ""
      }`}
    >
      {hasBonus && !gridState.currentPlayer && (
        <img 
          src="/arkav-logo.svg" 
          alt="" 
          className="absolute top-0 left-0 w-5 h-5 object-contain opacity-50 pointer-events-none p-0.5"
        />
      )}

      {gridState.currentPlayer ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="relative z-10"
        >
          <Coin
            player={gridState.currentPlayer}
            row={gridState.Y}
            col={gridState.X}
            currentPlayer={currentPlayer}
            number={gridState.value}
          />
        </motion.div>
      ) : (
        <span className="text-sm sm:text-base font-medium relative z-10">
          {gridState.value}
        </span>
      )}
    </div>
  );
};

export default memo(GridCell);
