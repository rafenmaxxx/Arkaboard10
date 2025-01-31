import { BoardState } from "@/types/grid";
import type React from "react";
import GridCell from "./GridCell";
import { Player } from "@/types/player";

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
    <div className="flex flex-row gap-10">
      <div className="grid grid-cols-9 gap-1 mb-8">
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
    </div>
  );
};

export default Grid;
