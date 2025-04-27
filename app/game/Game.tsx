"use client";
import type React from "react";
import { useState, useEffect } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import Grid from "@/components/Grid";
import PlayerBoard from "@/components/Board";
import { checkWinner, isValidMove } from "@/lib/gameLogic";
import type { Player } from "@/types/player";
import type { BoardState } from "@/types/grid";
import { toast } from "sonner";
import CoinBank from "@/components/CoinBank";
import {
  Sparkles,
  Trophy,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  Users,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ThemeProvider } from "@/components/theme-provider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

const numbers = [
  [64, 24, 5, 16, 45, 18, 72, 36, 8],
  [4, 9, 18, 56, 20, 49, 2, 21, 54],
  [63, 30, 3, 28, 6, 24, 15, 30, 24],
  [15, 8, 42, 8, 54, 21, 9, 7, 16],
  [12, 18, 24, 4, 1, 35, 5, 12, 81],
  [35, 3, 10, 25, 14, 63, 42, 9, 45],
  [16, 40, 6, 2, 27, 12, 72, 28, 4],
  [7, 32, 48, 6, 40, 36, 18, 48, 56],
  [10, 8, 27, 14, 28, 6, 32, 54, 12],
];

const initialGrids = (): BoardState =>
  numbers.map((row, rowIndex) =>
    row.map((num, colIndex) => ({
      currentPlayer: null,
      value: num,
      X: colIndex,
      Y: rowIndex,
    }))
  );

const Game: React.FC = () => {
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [gridState, setGridState] = useState<BoardState>(initialGrids());
  const [winner, setWinner] = useState<number | null>(null);
  const [hasMoved, setHasMoved] = useState<boolean>(false);
  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [showPlayerSetup, setShowPlayerSetup] = useState<boolean>(false);
  const [player1Name, setPlayer1Name] = useState<string>("Player 1");
  const [player2Name, setPlayer2Name] = useState<string>("Player 2");
  const [tempPlayer1Name, setTempPlayer1Name] = useState<string>("Player 1");
  const [tempPlayer2Name, setTempPlayer2Name] = useState<string>("Player 2");

  const [player1, setPlayer1] = useState<Player>({
    id: 1,
    coins: 9,
    position: 1,
    name: "Player 1",
  });
  const [player2, setPlayer2] = useState<Player>({
    id: 2,
    coins: 9,
    position: 1,
    name: "Player 2",
  });

  // Load game state from localStorage on component mount
  useEffect(() => {
    try {
      const savedState = localStorage.getItem("arkalogicaGameState");
      if (savedState) {
        const parsedState = JSON.parse(savedState);

        // Restore all game state from localStorage
        setCurrentPlayer(parsedState.currentPlayer);
        setGridState(parsedState.gridState);
        setWinner(parsedState.winner);
        setHasMoved(parsedState.hasMoved);
        setGameStarted(parsedState.gameStarted);
        setPlayer1(parsedState.player1);
        setPlayer2(parsedState.player2);
        setPlayer1Name(parsedState.player1.name || "Player 1");
        setPlayer2Name(parsedState.player2.name || "Player 2");

        // If we have a saved game, skip the player setup
        if (parsedState.gameStarted) {
          setTempPlayer1Name(parsedState.player1.name || "Player 1");
          setTempPlayer2Name(parsedState.player2.name || "Player 2");
        }
      }
    } catch (error) {
      console.error("Error loading game state from localStorage:", error);
      // If there's an error loading the state, we'll just use the default state
    }
  }, []);

  // Save game state to localStorage whenever relevant state changes
  useEffect(() => {
    if (gameStarted) {
      const gameState = {
        currentPlayer,
        gridState,
        winner,
        hasMoved,
        gameStarted,
        player1,
        player2,
      };

      localStorage.setItem("arkalogicaGameState", JSON.stringify(gameState));
    }
  }, [
    currentPlayer,
    gridState,
    winner,
    hasMoved,
    gameStarted,
    player1,
    player2,
  ]);

  const resetGame = () => {
    const newGridState = initialGrids();
    setGridState(newGridState);
    setCurrentPlayer(1);
    setWinner(null);
    setHasMoved(false);

    // Keep player names but reset other player properties
    setPlayer1({
      ...player1,
      coins: 9,
      position: 1,
    });
    setPlayer2({
      ...player2,
      coins: 9,
      position: 1,
    });

    // Clear localStorage when game is reset
    localStorage.removeItem("arkalogicaGameState");

    toast.success("Game reset", {
      icon: <RefreshCw className="h-4 w-4 text-green-500" />,
    });
  };

  const handleStartNewGame = () => {
    // Clear any existing game state
    localStorage.removeItem("arkalogicaGameState");

    // Reset to initial state but keep showing the player setup
    setGridState(initialGrids());
    setCurrentPlayer(1);
    setWinner(null);
    setHasMoved(false);
    setShowPlayerSetup(true);
    setGameStarted(false);
  };

  const handleStartGame = () => {
    const savedState = localStorage.getItem("arkalogicaGameState");
    if (savedState) {
      // If there's a saved game, load it directly
      const parsedState = JSON.parse(savedState);
      setCurrentPlayer(parsedState.currentPlayer);
      setGridState(parsedState.gridState);
      setWinner(parsedState.winner);
      setHasMoved(parsedState.hasMoved);
      setPlayer1(parsedState.player1);
      setPlayer2(parsedState.player2);
      setPlayer1Name(parsedState.player1.name || "Player 1");
      setPlayer2Name(parsedState.player2.name || "Player 2");
      setGameStarted(true);
    } else {
      // Otherwise, show the player setup screen
      setShowPlayerSetup(true);
    }
  };

  const handlePlayerSetupComplete = () => {
    // Update player names
    setPlayer1Name(tempPlayer1Name || "Player 1");
    setPlayer2Name(tempPlayer2Name || "Player 2");

    setPlayer1((prev) => ({
      ...prev,
      name: tempPlayer1Name || "Player 1",
    }));

    setPlayer2((prev) => ({
      ...prev,
      name: tempPlayer2Name || "Player 2",
    }));

    setShowPlayerSetup(false);
    setGameStarted(true);
  };

  const handleMove = (position: number) => {
    if (hasMoved) {
      toast.error("You've already moved this turn", {
        icon: <AlertCircle className="h-4 w-4 text-red-500" />,
      });
      return;
    }
    if (currentPlayer === 1) {
      setPlayer1((prev) => ({ ...prev, position }));
    } else {
      setPlayer2((prev) => ({ ...prev, position }));
    }

    setHasMoved(true);
    toast.success(
      `${currentPlayer === 1 ? player1Name : player2Name} moved to position ${position}`,
      {
        icon: <Sparkles className="h-4 w-4 text-yellow-500" />,
      }
    );
  };

  const handlePlaceCoin = (
    toRow: number,
    toCol: number,
    fromRow: number | null,
    fromCol: number | null
  ) => {
    if (winner) return;
    const destination = gridState[toRow][toCol].value;

    if (!isValidMove(destination, player1.position, player2.position)) {
      toast.error("Invalid move - number doesn't match any player position", {
        icon: <AlertCircle className="h-4 w-4 text-red-500" />,
      });
      return;
    }

    if (gridState[toRow][toCol].currentPlayer) {
      toast.error("This cell is already occupied", {
        icon: <AlertCircle className="h-4 w-4 text-red-500" />,
      });
      return;
    }

    const newGridState = [...gridState];
    newGridState[toRow][toCol] = {
      ...newGridState[toRow][toCol],
      currentPlayer,
    };

    if (!fromRow || !fromCol) {
      if (currentPlayer === 1) {
        if (player1.coins <= 0) {
          toast.error("No coins left", {
            icon: <AlertCircle className="h-4 w-4 text-red-500" />,
          });
          return;
        }
        setPlayer1((prev) => ({ ...prev, coins: prev.coins - 1 }));
      } else {
        if (player2.coins <= 0) {
          toast.error("No coins left", {
            icon: <AlertCircle className="h-4 w-4 text-red-500" />,
          });
          return;
        }
        setPlayer2((prev) => ({ ...prev, coins: prev.coins - 1 }));
      }
    } else {
      newGridState[fromRow][fromCol].currentPlayer = null;
    }

    setGridState(newGridState);

    const gameWinner = checkWinner(newGridState, toCol, toRow, currentPlayer);
    if (gameWinner) {
      setWinner(gameWinner);
      const winnerName = gameWinner === 1 ? player1Name : player2Name;
      toast.success(`${winnerName} wins!`, {
        icon: <Trophy className="h-4 w-4 text-yellow-500" />,
        duration: 5000,
      });
    } else {
      setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
      setHasMoved(false);
    }
  };

  const dndDeps = [
    player1,
    player2,
    currentPlayer,
    gridState,
    winner,
    hasMoved,
  ];

  const moveDeps = [player1, player2, currentPlayer, hasMoved];

  const playerColors = {
    1: "bg-purple-500 text-white",
    2: "bg-slate-500 text-white",
  };

  return (
    <ThemeProvider>
      <DndProvider backend={HTML5Backend}>
        <main className="flex flex-col lg:flex-row gap-6 lg:gap-10 min-h-screen w-full items-center lg:items-start justify-center bg-gradient-to-b from-slate-900 to-slate-800 p-6">
          {!gameStarted ? (
            <>
              <AnimatePresence>
                {showPlayerSetup ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="flex flex-col items-center justify-center gap-8 max-w-md mx-auto"
                  >
                    <h2 className="text-3xl font-bold text-purple-400">
                      Player Setup
                    </h2>

                    <Card className="w-full bg-slate-800/50 border-slate-700">
                      <CardContent className="pt-6">
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <Label
                              htmlFor="player1"
                              className="text-purple-300"
                            >
                              Player 1 Name
                            </Label>
                            <Input
                              id="player1"
                              placeholder="Enter name"
                              value={tempPlayer1Name}
                              onChange={(e) =>
                                setTempPlayer1Name(e.target.value)
                              }
                              className="bg-slate-700 border-slate-600 text-white"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="player2" className="text-slate-300">
                              Player 2 Name
                            </Label>
                            <Input
                              id="player2"
                              placeholder="Enter name"
                              value={tempPlayer2Name}
                              onChange={(e) =>
                                setTempPlayer2Name(e.target.value)
                              }
                              className="bg-slate-700 border-slate-600 text-white"
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <div className="flex gap-4">
                      <Button
                        onClick={() => setShowPlayerSetup(false)}
                        variant="outline"
                        className="border-slate-600 text-black"
                      >
                        Back
                      </Button>
                      <Button
                        onClick={handlePlayerSetupComplete}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        <ArrowRight className="mr-2 h-4 w-4" />
                        Start Game
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="flex flex-col items-center justify-center gap-8 max-w-md mx-auto text-center px-4"
                  >
                    <h1 className="text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-purple-600 leading-[1.5]">
                      Arkalogica 9.0
                    </h1>
                    <p className="text-lg text-slate-300">
                      Selamat bermain Arkalogica 9.0! Ini adalah permainan
                      strategi yang menguji kemampuanmu dalam merencanakan
                      langkah-langkahmu.
                    </p>
                    <div className="flex flex-col gap-4">
                      <Button
                        size="lg"
                        onClick={handleStartGame}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        <Users className="mr-2 h-5 w-5" />
                        {localStorage.getItem("arkalogicaGameState")
                          ? "Continue Game"
                          : "Start Game"}
                      </Button>
                      {localStorage.getItem("arkalogicaGameState") && (
                        <Button
                          size="lg"
                          onClick={handleStartNewGame}
                          className="bg-slate-600 hover:bg-slate-700"
                        >
                          <RefreshCw className="mr-2 h-5 w-5" />
                          New Game
                        </Button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <>
              <AnimatePresence>
                {showTutorial && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
                    onClick={() => setShowTutorial(false)}
                  >
                    <motion.div
                      initial={{ scale: 0.9 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0.9 }}
                      className="bg-slate-800 p-6 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <h2 className="text-2xl font-bold text-purple-400 mb-4">
                        How to Play Arkalogica
                      </h2>
                      <div className="space-y-4 text-slate-200">
                        <p>
                          <strong>Objective:</strong> Form a line of 4 coins
                          horizontally, vertically, or diagonally.
                        </p>
                        <p>
                          <strong>Turn Structure:</strong>
                        </p>
                        <ol className="list-decimal pl-5 space-y-2">
                          <li>
                            Select a position number (1-9) on your player board
                          </li>
                          <li>
                            Place a coin on a grid cell that matches your
                            position number
                          </li>
                        </ol>
                        <p>
                          <strong>Rules:</strong>
                        </p>
                        <ul className="list-disc pl-5 space-y-2">
                          <li>
                            You can only place coins on cells with numbers
                            matching your current position
                          </li>
                          <li>Each player starts with 9 coins</li>
                          <li>
                            You cannot place a coin on an already occupied cell
                          </li>
                        </ul>
                      </div>
                      <Button
                        className="mt-6 bg-purple-600 hover:bg-purple-700"
                        onClick={() => setShowTutorial(false)}
                      >
                        Got it!
                      </Button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:order-1 order-2 mt-0 lg:mt-16"
              >
                <CoinBank player={player1} currentPlayer={currentPlayer} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center lg:order-2 order-1 px-2"
              >
                <div className="flex flex-col gap-4 items-center mb-6">
                  <h1 className="text-4xl md:text-5xl md:leading-[1.5] font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-purple-600 leading-[1.5]">
                    Arkalogica 9.0
                  </h1>

                  {winner ? (
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 15,
                      }}
                      className={`text-3xl font-bold mb-4 px-6 py-2 rounded-full ${playerColors[winner as 1 | 2]}`}
                    >
                      <span className="flex items-center gap-2">
                        <Trophy className="h-6 w-6" />
                        {winner === 1 ? player1Name : player2Name} wins!
                      </span>
                    </motion.div>
                  ) : (
                    <div className="flex items-center gap-2 bg-slate-800/50 px-4 py-2 rounded-full">
                      <div
                        className={`w-4 h-4 rounded-full ${currentPlayer === 1 ? "bg-purple-500" : "bg-slate-500"}`}
                      ></div>
                      <h2 className="text-xl font-semibold text-slate-200">
                        {currentPlayer === 1 ? player1Name : player2Name}&apos;s
                        turn {hasMoved ? "(Place a coin)" : "(Select position)"}
                      </h2>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <Grid
                    gridState={gridState}
                    onPlaceCoin={handlePlaceCoin}
                    dndDeps={dndDeps}
                    currentPlayer={currentPlayer}
                  />

                  <div className="mt-8">
                    <PlayerBoard
                      currentPlayer={currentPlayer}
                      onMove={handleMove}
                      moveDeps={moveDeps}
                      player1={player1}
                      player2={player2}
                    />
                  </div>
                </div>

                <div className="mt-8 flex gap-4">
                  <Button
                    onClick={resetGame}
                    variant="outline"
                    className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 hover:text-white"
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reset Game
                  </Button>
                  <Button
                    onClick={() => setShowTutorial(true)}
                    variant="ghost"
                    className="text-slate-300 hover:bg-slate-700/50 bg-slate-700 hover:text-slate-300"
                  >
                    <HelpCircle className="mr-2 h-4 w-4" />
                    Rules
                  </Button>
                  <Button
                    onClick={() => {
                      setGameStarted(false);
                      setShowPlayerSetup(false);
                    }}
                    variant="ghost"
                    className="text-slate-300 hover:bg-slate-700/50 hover:text-slate-300 bg-slate-700"
                  >
                    Menu
                  </Button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:order-3 order-3 mt-0 lg:mt-16"
              >
                <CoinBank player={player2} currentPlayer={currentPlayer} />
              </motion.div>
            </>
          )}
        </main>
      </DndProvider>
    </ThemeProvider>
  );
};

export default Game;
