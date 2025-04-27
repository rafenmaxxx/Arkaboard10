"use client";

import type React from "react";
import { useDrag } from "react-dnd";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CoinProps {
  player: number;
  row: number | null;
  col: number | null;
  disabled?: boolean;
  currentPlayer: number;
  number?: number;
}

const Coin: React.FC<CoinProps> = ({
  player,
  row,
  col,
  disabled = false,
  currentPlayer,
  number,
}) => {
  const isActive = player === currentPlayer && !disabled;

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: "coin",
      canDrag: isActive,
      item: { fromRow: row, fromCol: col },
      collect: (monitor) => ({
        isDragging: !!monitor.isDragging(),
      }),
    }),
    [currentPlayer, disabled, row, col]
  );

  // Define player-specific styles
  const playerStyles = {
    1: "bg-purple-500",
    2: "bg-slate-500",
  };

  return drag(
    <div>
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{
          scale: isDragging ? 1.1 : 1,
          y: isDragging ? -5 : 0,
          boxShadow: isDragging
            ? "0 10px 25px -5px rgba(0, 0, 0, 0.3)"
            : "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
        }}
        whileHover={isActive ? { scale: 1.05 } : {}}
        className={cn(
          "w-8 h-8 sm:w-10 sm:h-10 rounded-full transition-all duration-200 flex items-center justify-center",
          playerStyles[player as 1 | 2],
          disabled ? "opacity-40 cursor-not-allowed" : "cursor-grab",
          isDragging ? "opacity-70 cursor-grabbing" : "",
          isActive
            ? "ring-2 ring-offset-1 ring-offset-slate-900 ring-white/30"
            : ""
        )}
      >
        {number && <span className="font-medium text-white">{number}</span>}
        <span className="sr-only">
          Player {player} coin {number ? `with value ${number}` : ""}
          {disabled ? " (disabled)" : ""}
        </span>
      </motion.div>
    </div>
  );
};

export default Coin;
