import { BoardState, GridState } from "@/types/grid";
import { useDrop } from "react-dnd";
import Coin from "./Coin";
import { Player } from "@/types/player";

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
}

const GridCell: React.FC<GridCellProps> = ({
  gridState,
  onPlaceCoin,
  dndDeps,
  currentPlayer,
}) => {
  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: "coin",
      drop: (item: { fromRow: number; fromCol: number }) => {
        onPlaceCoin(gridState.Y, gridState.X, item.fromRow, item.fromCol);
      },
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
      }),
    }),
    dndDeps
  );

  return drop(
    <div
      className={`w-12 h-12 flex items-center justify-center border ${
        isOver ? "bg-yellow-200" : "bg-white"
      }`}
    >
      {gridState.currentPlayer ? (
        <Coin
          player={gridState.currentPlayer}
          row={gridState.Y}
          col={gridState.X}
          currentPlayer={currentPlayer}
          number={gridState.value}
        />
      ) : (
        <span>{gridState.value}</span>
      )}
    </div>
  );
};

export default GridCell;
