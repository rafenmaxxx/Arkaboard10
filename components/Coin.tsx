import type React from "react";
import { useDrag } from "react-dnd";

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
  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: "coin",
      canDrag: !disabled,
      item: { fromRow: row, fromCol: col },
      collect: (monitor) => ({
        isDragging: !!monitor.isDragging(),
      }),
    }),
    [currentPlayer]
  );

  return drag(
    <div
      className={`w-8 h-8 rounded-full transition-all duration-200 text-white flex justify-center items-center ${
        disabled
          ? "bg-black/50"
          : player === 1
            ? "bg-gradient-radial from-purple-400 to-purple-600 shadow-lg shadow-glow-purple"
            : "bg-gradient-radial from-purple-200 to-purple-400 shadow-lg shadow-glow-white"
      } ${isDragging ? "opacity-50 scale-95" : "opacity-100 scale-100"}`}
    >
      {number && number}
    </div>
  );
};

export default Coin;
