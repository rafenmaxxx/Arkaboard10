export interface Team {
  name: string;
  points: number;
  guesses: number[];
  correctGuesses: number;
  bonusPoints: number;
}

export interface Round {
  number: number;
  target: number;
  winner: string | null;
  team1Guesses: number[];
  team2Guesses: number[];
  cluesPurchased: ClueTransaction[];
  timeRemaining: number;
  isActive: boolean;
  isComplete: boolean;
}

export interface ClueTransaction {
  team: string;
  clueType: string;
  cost: number;
  input?: number;
  output: string | number;
  timestamp: number;
}

export interface ClueType {
  name: string;
  cost: number;
  requiresInput: boolean;
}

// Remove Round interface and replace with GameState
export interface GameState {
  target: number;
  isActive: boolean;
  team1Guesses: number[];
  team2Guesses: number[];
  winner: string | null;
}

export const predefinedTargets = [
  42, 101, 90, 123, 256, 2025, 4096, 3137, 1234, 8080, 5775, 2345, 343,
];

export const clueTypes: ClueType[] = [
  { name: "Lower/Upper", cost: 5, requiresInput: true },
  { name: "Sum of Digits", cost: 5, requiresInput: false },
  { name: "Is Divisible By", cost: 2, requiresInput: true },
  { name: "Last Digit", cost: 10, requiresInput: false },
  { name: "First Digit", cost: 10, requiresInput: false },
  { name: "Is Prime", cost: 5, requiresInput: false },
  { name: "Modulo Result", cost: 10, requiresInput: true },
  { name: "Product of Digits", cost: 5, requiresInput: false },
];
