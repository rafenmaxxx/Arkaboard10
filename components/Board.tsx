"use client";

import type React from "react";
import { memo } from "react";
import { useDrag, useDrop } from "react-dnd";
import { motion } from "framer-motion";
import type { Player } from "@/types/player";
import { cn } from "@/lib/utils";

interface PlayerBoardProps {
  onMove: (position: number) => void;
  currentPlayer: 1 | 2;
  player1: Player;
  player2: Player;
  moveDeps: (number | boolean | Player)[];
}

const PlayerBoard: React.FC<PlayerBoardProps> = ({
  onMove,
  currentPlayer,
  player1,
  player2,
  moveDeps,
}) => {
  return (
    <div className="w-full max-w-3xl">
      {/* Numbered Board */}
      <div className="grid grid-cols-9 gap-1 mb-2">
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            className="w-full h-10 flex items-center justify-center rounded-md bg-slate-700 text-slate-200 font-medium shadow-inner"
          >
            {i + 1}
          </div>
        ))}
      </div>

      {/* Player Cells */}
      <div className="grid grid-cols-9 gap-1">
        {Array.from({ length: 9 }, (_, i) => (
          <PlayerCell
            key={i}
            position={i + 1}
            hasPlayer1={player1.position === i + 1}
            hasPlayer2={player2.position === i + 1}
            onMove={onMove}
            currentPlayer={currentPlayer}
            moveDeps={moveDeps}
          />
        ))}
      </div>
    </div>
  );
};

interface PlayerCellProps {
  position: number;
  hasPlayer1: boolean;
  hasPlayer2: boolean;
  onMove: (position: number) => void;
  currentPlayer: 1 | 2;
  moveDeps: (number | boolean | Player)[];
}

const PlayerCell: React.FC<PlayerCellProps> = ({
  position,
  hasPlayer1,
  hasPlayer2,
  onMove,
  currentPlayer,
  moveDeps,
}) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: "player",
    drop: () => ({ position }),
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }));

  return drop(
    <div
      className={cn(
        "w-full py-5 gap-2 flex flex-col items-center justify-center rounded-md transition-all duration-200",
        isOver ? "bg-green-500/20 ring-2 ring-green-500" : "bg-purple-500/20"
      )}
    >
      {/* Render PlayerPiece if player is in this position */}
      {hasPlayer1 && (
        <PlayerPiece
          isCurrentPlayer={currentPlayer === 1}
          onMove={onMove}
          position={position}
          color="bg-purple-500"
          moveDeps={moveDeps}
          playerId={1}
        />
      )}
      {hasPlayer2 && (
        <PlayerPiece
          isCurrentPlayer={currentPlayer === 2}
          onMove={onMove}
          position={position}
          color="bg-slate-500"
          moveDeps={moveDeps}
          playerId={2}
        />
      )}
    </div>
  );
};

interface PlayerPieceProps {
  position: number;
  isCurrentPlayer: boolean;
  onMove: (position: number) => void;
  color: string;
  moveDeps: (number | boolean | Player)[];
  playerId: number;
}

const PlayerPiece: React.FC<PlayerPieceProps> = ({
  position,
  isCurrentPlayer,
  onMove,
  color,
  moveDeps,
  playerId,
}) => {
  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: "player",
      item: { position },
      canDrag: isCurrentPlayer,
      end: (item, monitor) => {
        const dropResult = monitor.getDropResult<{ position: number }>();
        if (item && dropResult) {
          onMove(dropResult.position);
        }
      },
      collect: (monitor) => ({
        isDragging: !!monitor.isDragging(),
      }),
    }),
    moveDeps
  );

  return drag(
    <div>
      <motion.div
        initial={{ scale: 0 }}
        animate={{
          scale: 1,
          y: isDragging ? -5 : 0,
          boxShadow: isDragging
            ? "0 10px 25px -5px rgba(0, 0, 0, 0.3)"
            : "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
        }}
        className={cn(
          "w-10 h-10 rounded-full shadow-lg transition-all duration-200 flex items-center justify-center",
          color,
          isDragging ? "opacity-70" : "",
          isCurrentPlayer
            ? "ring-2 ring-offset-2 ring-offset-slate-900 ring-white/50"
            : "opacity-80",
          !isCurrentPlayer && "cursor-not-allowed"
        )}
      >
        <span className="text-white font-medium">{playerId}</span>
        <span className="sr-only">
          Player {playerId} at position {position}
        </span>
      </motion.div>
    </div>
  );
};

export default memo(PlayerBoard);
