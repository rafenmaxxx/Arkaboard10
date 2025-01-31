type GridState = {
  currentPlayer: number | null;
  X: number;
  Y: number;
  value: number;
};

type BoardState = GridState[][];

export type { GridState, BoardState };
