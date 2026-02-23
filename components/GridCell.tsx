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
  dndDeps: unknown[];
  currentPlayer: number;
  hasBonus?: boolean;
  isSwapMode?: boolean;
  isFirstSelectedTile?: boolean;
}

const GridCell: React.FC<GridCellProps> = ({
  gridState,
  onPlaceCoin,
  dndDeps,
  currentPlayer,
  hasBonus = false,
  isSwapMode = false,
  isFirstSelectedTile = false,
}) => {
  const [{ isOver, canDrop }, drop] = useDrop(
    () => ({
      accept: "coin",
      drop: (item: { fromRow: number | null; fromCol: number | null }) => {
        if (!isSwapMode) {
          onPlaceCoin(gridState.Y, gridState.X, item.fromRow, item.fromCol);
        }
        return { rowIndex: gridState.Y, colIndex: gridState.X };
      },
      canDrop: () => !isSwapMode && !gridState.currentPlayer,
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
        canDrop: !!monitor.canDrop(),
      }),
    }),
    [...dndDeps, isSwapMode]
  );

  const handleClick = () => {
    if (isSwapMode) {
      // Saat swap mode aktif, kirim koordinat tile untuk swap
      onPlaceCoin(gridState.Y, gridState.X, null, null);
    }
  };

  return drop(
    <div
      onClick={handleClick}
      className={cn(
        "w-9 h-9 sm:w-12 sm:h-12 flex items-center justify-center rounded-md transition-all duration-200 relative overflow-hidden",
        // Swap mode styling
        isSwapMode && "cursor-pointer hover:ring-2 hover:ring-blue-400 hover:scale-105",
        isFirstSelectedTile && "ring-4 ring-blue-500 shadow-lg shadow-blue-500/50 scale-105",
        // Normal DnD styling (hanya aktif saat !isSwapMode)
        !isSwapMode && isOver && canDrop && "ring-2 ring-green-400 bg-green-400/20",
        !isSwapMode && isOver && !canDrop && "ring-2 ring-red-400 bg-red-400/20",
        !isSwapMode && !isOver && canDrop && "ring-1 ring-yellow-400/50",
        // Base styling
        gridState.currentPlayer ? "bg-transparent" : "bg-white text-slate-900"
      )}
      aria-label={`Grid cell with value ${gridState.value}${
        gridState.currentPlayer
          ? `, occupied by player ${gridState.currentPlayer}`
          : ""
      }${isSwapMode ? ", click to swap" : ""}`}
    >
      {hasBonus && !gridState.currentPlayer && (
        <img 
          src="/arkav-logo.svg" 
          alt="" 
          className="absolute top-0 left-0 w-5 h-5 object-contain opacity-50 pointer-events-none p-0.5"
        />
      )}

      {hasBonus && gridState.currentPlayer && (
        <img 
          src="/arkav-logo.svg" 
          alt="" 
          className="absolute top-0 left-0 w-4 h-4 object-contain opacity-30 pointer-events-none p-0.5"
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

      {/* Indicator untuk swap mode */}
      {isSwapMode && !isFirstSelectedTile && (
        <div className="absolute inset-0 bg-blue-400/10 pointer-events-none" />
      )}
    </div>
  );
};

export default memo(GridCell);
