import { Player } from "@/types/player";
import type React from "react";
import { useDrag, useDrop } from "react-dnd";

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
  player1: { position: player1Position },
  player2: { position: player2Position },
  moveDeps,
}) => {
  return (
    <div className="w-full max-w-3xl">
      {/* Numbered Board */}
      <div className="grid grid-cols-9 gap-4 mb-2">
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            className="w-full h-12 flex items-center justify-center border bg-gray-200"
          >
            {i + 1}
          </div>
        ))}
      </div>

      {/* Player Cells */}
      <div className="grid grid-cols-9 gap-4">
        {Array.from({ length: 9 }, (_, i) => (
          <PlayerCell
            key={i}
            position={i + 1}
            hasPlayer1={player1Position === i + 1}
            hasPlayer2={player2Position === i + 1}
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
  const [, drop] = useDrop(() => ({
    accept: "player",
    drop: () => ({ position }),
  }));

  return drop(
    <div className="w-full h-24 flex flex-col gap-4 items-center justify-center border bg-white py-4">
      {/* Render PlayerPiece if player is in this position */}
      {hasPlayer1 && (
        <PlayerPiece
          isCurrentPlayer={currentPlayer === 1}
          onMove={onMove}
          position={position}
          color="from-purple-400 to-purple-600 shadow-glow-purple"
          moveDeps={moveDeps}
        />
      )}
      {hasPlayer2 && (
        <PlayerPiece
          isCurrentPlayer={currentPlayer === 2}
          onMove={onMove}
          position={position}
          color="from-purple-200 to-purple-400 shadow-glow-white"
          moveDeps={moveDeps}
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
}

const PlayerPiece: React.FC<PlayerPieceProps> = ({
  position,
  isCurrentPlayer,
  onMove,
  color,
  moveDeps,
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
    <div
      className={`w-6 h-6 rounded-full bg-gradient-radial ${color} shadow-lg transition-all duration-200 ${
        isDragging ? "opacity-50" : ""
      }`}
    />
  );
};

export default PlayerBoard;
