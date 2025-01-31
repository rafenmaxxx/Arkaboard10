import { BoardState } from "@/types/grid";

export const checkWinner = (
  gridState: BoardState,
  currentX: number,
  currentY: number,
  currentPlayer: number
): number | null => {
  const directions = [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ];

  for (const [dx, dy] of directions) {
    let count = 1;

    let x = currentX + dx;
    let y = currentY + dy;
    while (
      x >= 0 &&
      x < 9 &&
      y >= 0 &&
      y < 9 &&
      gridState[y][x].currentPlayer === currentPlayer
    ) {
      count++;
      x += dx;
      y += dy;
    }

    x = currentX - dx;
    y = currentY - dy;
    while (
      x >= 0 &&
      x < 9 &&
      y >= 0 &&
      y < 9 &&
      gridState[y][x].currentPlayer === currentPlayer
    ) {
      count++;
      x -= dx;
      y -= dy;
    }

    if (count >= 4) {
      return currentPlayer;
    }
  }

  return null;
};

export const isValidMove = (number: number, pos1: number, pos2: number) => {
  const bigger = Math.max(pos1, pos2);
  const smaller = Math.min(pos1, pos2);
  return (
    pos1 * pos2 === number ||
    pos1 + pos2 === number ||
    bigger - smaller === number ||
    bigger / smaller === number
  );
};
