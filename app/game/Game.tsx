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
  Move,
  ChevronRight,
  Clock,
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
  const [gameStarted, setGameStarted] = useState<boolean>(false);
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [showPlayerSetup, setShowPlayerSetup] = useState<boolean>(false);
  const [player1Name, setPlayer1Name] = useState<string>("Player 1");
  const [player2Name, setPlayer2Name] = useState<string>("Player 2");
  const [tempPlayer1Name, setTempPlayer1Name] = useState<string>("Player 1");
  const [tempPlayer2Name, setTempPlayer2Name] = useState<string>("Player 2");
  const [bonusPositions, setBonusPositions] = useState<Set<number>>(new Set());
  const [boardStateBeforeTurn, setBoardStateBeforeTurn] = useState<BoardState | null>(null);

  // setup posisi awal
  const [showPositionSetup, setShowPositionSetup] = useState<boolean>(false);
  const [positionSetupPlayer, setPositionSetupPlayer] = useState<1 | 2>(1);
  const [tempPlayer1Position, setTempPlayer1Position] = useState<number | null>(null);
  const [tempPlayer2Position, setTempPlayer2Position] = useState<number | null>(null);

  // timer
  const [player1Time, setPlayer1Time] = useState<number>(600);
  const [player2Time, setPlayer2Time] = useState<number>(600);
  const [timerActive, setTimerActive] = useState<boolean>(false);

  // power ups
  const [swapMode, setSwapMode] = useState<{
    active: boolean;
    playerId: 1 | 2;
    firstTile: { row: number; col: number } | null;
    gridStateBeforeSwap: BoardState | null;
    bonusPositionsBeforeSwap: Set<number> | null;
  }>({
    active: false,
    playerId: 1,
    firstTile: null,
    gridStateBeforeSwap: null,
    bonusPositionsBeforeSwap: null,
  });

  const [moveOpponentMode, setMoveOpponentMode] = useState<{
    active: boolean;
    playerId: 1 | 2;
    selectedCoin: { row: number; col: number } | null;
    gridStateBeforeMove: BoardState | null;
  }>({
    active: false,
    playerId: 1,
    selectedCoin: null,
    gridStateBeforeMove: null,
  });

  const [pendingMove, setPendingMove] = useState<{
    toRow: number;
    toCol: number;
    fromRow: number | null;
    fromCol: number | null;
  } | null>(null);

  const [player1, setPlayer1] = useState<Player>({
    id: 1,
    coins: 9,
    position: 1,
    name: "Player 1",
    bonusCount: 0,
  });
  const [player2, setPlayer2] = useState<Player>({
    id: 2,
    coins: 9,
    position: 1,
    name: "Player 2",
    bonusCount: 0,
  });

  useEffect(() => {
    if (!timerActive || winner || !gameStarted || showPositionSetup) return;

    const interval = setInterval(() => {
      if (currentPlayer === 1) {
        setPlayer1Time((prev) => {
          if (prev <= 1) {
            setWinner(2);
            setTimerActive(false);
            toast.error(`${player1Name} ran out of time! ${player2Name} wins!`, {
              icon: <Clock className="h-4 w-4 text-red-500" />,
              duration: 5000,
            });
            return 0;
          }
          return prev - 1;
        });
      } else {
        setPlayer2Time((prev) => {
          if (prev <= 1) {
            setWinner(1);
            setTimerActive(false);
            toast.error(`${player2Name} ran out of time! ${player1Name} wins!`, {
              icon: <Clock className="h-4 w-4 text-red-500" />,
              duration: 5000,
            });
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [timerActive, currentPlayer, winner, gameStarted, showPositionSetup, player1Name, player2Name]);

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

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
        setGameStarted(parsedState.gameStarted);

        setPlayer1({
          ...parsedState.player1,
          bonusCount: parsedState.player1.bonusCount || 0,
        });
        setPlayer2({
          ...parsedState.player2,
          bonusCount: parsedState.player2.bonusCount || 0,
        });
        
        setPlayer1Name(parsedState.player1.name || "Player 1");
        setPlayer2Name(parsedState.player2.name || "Player 2");
    
        // If we have a saved game, skip the player setup
        if (parsedState.gameStarted) {
          setTempPlayer1Name(parsedState.player1.name || "Player 1");
          setTempPlayer2Name(parsedState.player2.name || "Player 2");
        }

        // Restore bonus positions
        if (parsedState.bonusPositions) {
          setBonusPositions(new Set(parsedState.bonusPositions));
        }

        if (parsedState.pendingMove) {
          setBoardStateBeforeTurn(parsedState.boardStateBeforeTurn);
        }

        // Restore timer states
        if (parsedState.player1Time !== undefined) {
          setPlayer1Time(parsedState.player1Time);
        }
        if (parsedState.player2Time !== undefined) {
          setPlayer2Time(parsedState.player2Time);
        }
        if (parsedState.timerActive !== undefined) {
          setTimerActive(parsedState.timerActive);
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
        gameStarted,
        player1,
        player2,
        bonusPositions: Array.from(bonusPositions),
        pendingMove,
        boardStateBeforeTurn,
        player1Time,
        player2Time,
        timerActive,
      };

      localStorage.setItem("arkalogicaGameState", JSON.stringify(gameState));
    }
  }, [
    currentPlayer,
    gridState,
    winner,
    gameStarted,
    player1,
    player2,
    bonusPositions,
    pendingMove,
    boardStateBeforeTurn,
    player1Time,
    player2Time,
    timerActive,
  ]);

  const resetGame = () => {
    const newGridState = initialGrids();
    setGridState(newGridState);
    setCurrentPlayer(1);
    setWinner(null);
    setBoardStateBeforeTurn(null);
    setPlayer1Time(600);
    setPlayer2Time(600);
    setTimerActive(false);

    // Keep player names but reset other player properties
    setPlayer1({
      ...player1,
      coins: 9,
      position: 1,
      bonusCount: 0,
    });
    setPlayer2({
      ...player2,
      coins: 9,
      position: 1,
      bonusCount: 0,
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
    resetGame();

    // Reset to initial state but keep showing the player setup
    setGridState(initialGrids());
    setCurrentPlayer(1);
    setWinner(null);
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
      setPlayer1({
        ...parsedState.player1,
        bonusCount: parsedState.player1.bonusCount || 0,
      });
      setPlayer2({
        ...parsedState.player2,
        bonusCount: parsedState.player2.bonusCount || 0,
      });
      setPendingMove(parsedState.pendingMove || null);
      setPlayer1Name(parsedState.player1.name || "Player 1");
      setPlayer2Name(parsedState.player2.name || "Player 2");
      setGameStarted(true);
    } else {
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
      bonusCount: 0,
    }));

    setPlayer2((prev) => ({
      ...prev,
      name: tempPlayer2Name || "Player 2",
      bonusCount: 0,
    }));
  
    const positions = new Set<number>();
    const totalCells = 9 * 9;
    const logoCount = 5;
  
    while (positions.size < logoCount) {
      positions.add(Math.floor(Math.random() * totalCells));
    }
    setBonusPositions(positions);
  
    setShowPlayerSetup(false);
    setShowPositionSetup(true);
    setPositionSetupPlayer(1);
    setGameStarted(true);
  };

  const handleConfirmPosition = () => {
    if (positionSetupPlayer === 1 && tempPlayer1Position !== null) {
      setPlayer1((prev) => ({ ...prev, position: tempPlayer1Position }));
      setPositionSetupPlayer(2);
    } else if (positionSetupPlayer === 2 && tempPlayer2Position !== null) {
      setPlayer2((prev) => ({ ...prev, position: tempPlayer2Position }));
      setShowPositionSetup(false);
      setTimerActive(true);
    }
  };

  const handleMove = (position: number) => {
    if (currentPlayer === 1) {
      setPlayer1((prev) => ({ ...prev, position }));
    } else {
      setPlayer2((prev) => ({ ...prev, position }));
    }
  };

  const handlePlaceCoin = (
    toRow: number,
    toCol: number,
    fromRow: number | null,
    fromCol: number | null
  ) => {
    if (winner) return;

    if (!boardStateBeforeTurn) {
      setBoardStateBeforeTurn(JSON.parse(JSON.stringify(gridState)));
    }
    setPendingMove({ toRow, toCol, fromRow, fromCol });

    const newGridState = [...gridState];
    newGridState[toRow][toCol] = {
      ...newGridState[toRow][toCol],
      currentPlayer,
    };
    
    if (fromRow !== null && fromCol !== null) {
      newGridState[fromRow][fromCol] = {
        ...newGridState[fromRow][fromCol],
        currentPlayer: null,
      };
    }
  
    setGridState(newGridState);
  };

  const validateBoardChanges = (
    beforeBoard: BoardState,
    afterBoard: BoardState,
    playerId: number
  ): { isValid: boolean; changeCount: number; isNewCoin: boolean } => {
    let changeCount = 0;
    let addedCoins = 0;
    let movedCoins = 0;

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const before = beforeBoard[row][col].currentPlayer;
        const after = afterBoard[row][col].currentPlayer;

        // Koin player ini bertambah di posisi ini
        if (before !== playerId && after === playerId) {
          addedCoins++;
          changeCount++;
        }
        // Koin player ini hilang dari posisi ini
        else if (before === playerId && after !== playerId) {
          movedCoins++;
        }
      }
    }

    const isNewCoin = addedCoins === 1 && movedCoins === 0;
    const isMoveCoin = addedCoins === 1 && movedCoins === 1;
    const isValid = isNewCoin || isMoveCoin;

    return {
      isValid,
      changeCount: addedCoins,
      isNewCoin,
    };
  };

  const handleNextTurn = () => {
    if (!pendingMove) {
      toast.error("No move to confirm", {
        icon: <AlertCircle className="h-4 w-4 text-red-500" />,
      });
      return;
    }

    if (!boardStateBeforeTurn) {
      toast.error("Board state error. Please try again.", {
        icon: <AlertCircle className="h-4 w-4 text-red-500" />,
      });
      return;
    }

    const validation = validateBoardChanges(
      boardStateBeforeTurn,
      gridState,
      currentPlayer
    );

    if (!validation.isValid) {
      toast.error(
        validation.changeCount === 0
          ? "No valid move detected"
          : "Invalid move: You can only add 1 new coin OR move 1 existing coin per turn",
        {
          icon: <AlertCircle className="h-4 w-4 text-red-500" />,
        }
      );

      // Rollback ke board state sebelumnya
      setGridState(JSON.parse(JSON.stringify(boardStateBeforeTurn)));
      setPendingMove(null);
      setBoardStateBeforeTurn(null);
      return;
    }

    const { toRow, toCol } = pendingMove;
    const destination = gridState[toRow][toCol].value;

    // Validasi move
    if (!isValidMove(destination, player1.position, player2.position)) {
      toast.error("Invalid move - number doesn't match any player position", {
        icon: <AlertCircle className="h-4 w-4 text-red-500" />,
      });
      
      const newGridState = [...gridState];
      newGridState[toRow][toCol] = {
        ...newGridState[toRow][toCol],
        currentPlayer: null,
      };

      setGridState(JSON.parse(JSON.stringify(boardStateBeforeTurn)));
      setPendingMove(null);
      setBoardStateBeforeTurn(null);
      return;
    }

    // Check if this is a bonus tile
    const cellIndex = toRow * 9 + toCol;
    const isBonusTile = bonusPositions.has(cellIndex);

    // Update coins dan bonus
    if (validation.isNewCoin) {
      if (currentPlayer === 1) {
        if (player1.coins <= 0) {
          toast.error("No coins left", {
            icon: <AlertCircle className="h-4 w-4 text-red-500" />,
          });
          
          // Rollback
          const newGridState = [...gridState];
          newGridState[toRow][toCol] = {
            ...newGridState[toRow][toCol],
            currentPlayer: null,
          };
          setGridState(JSON.parse(JSON.stringify(boardStateBeforeTurn)));
          setPendingMove(null);
          setBoardStateBeforeTurn(null);
          return;
        }
        setPlayer1((prev) => ({ 
          ...prev, 
          coins: prev.coins - 1,
          bonusCount: isBonusTile ? (prev.bonusCount || 0) + 1 : (prev.bonusCount || 0),
        }));
        
        if (isBonusTile) {
          const newBonusPositions = new Set(bonusPositions);
          newBonusPositions.delete(cellIndex);
          setBonusPositions(newBonusPositions);

          toast.success("Bonus tile collected! 🎉", {
            icon: <Sparkles className="h-4 w-4 text-yellow-500" />,
          });
        }
      } else {
        if (player2.coins <= 0) {
          toast.error("No coins left", {
            icon: <AlertCircle className="h-4 w-4 text-red-500" />,
          });
          
          // Rollback
          const newGridState = [...gridState];
          newGridState[toRow][toCol] = {
            ...newGridState[toRow][toCol],
            currentPlayer: null,
          };
          setGridState(JSON.parse(JSON.stringify(boardStateBeforeTurn)));
          setPendingMove(null);
          setBoardStateBeforeTurn(null);
          return;
        }
        setPlayer2((prev) => ({ 
          ...prev, 
          coins: prev.coins - 1,
          bonusCount: isBonusTile ? (prev.bonusCount || 0) + 1 : (prev.bonusCount || 0),
        }));
        
        if (isBonusTile) {
          const newBonusPositions = new Set(bonusPositions);
          newBonusPositions.delete(cellIndex);
          setBonusPositions(newBonusPositions);

          toast.success("Bonus tile collected! 🎉", {
            icon: <Sparkles className="h-4 w-4 text-yellow-500" />,
          });
        }
      }
    } else {
      // Move existing coin - cek bonus tile
      if (isBonusTile) {
        if (currentPlayer === 1) {
          setPlayer1((prev) => ({
            ...prev,
            bonusCount: (prev.bonusCount || 0) + 1,
          }));
        } else {
          setPlayer2((prev) => ({
            ...prev,
            bonusCount: (prev.bonusCount || 0) + 1,
          }));
        }

        const newBonusPositions = new Set(bonusPositions);
        newBonusPositions.delete(cellIndex);
        setBonusPositions(newBonusPositions);

        toast.success("Bonus tile collected! 🎉", {
          icon: <Sparkles className="h-4 w-4 text-yellow-500" />,
        });
      }
    }

    const gameWinner = checkWinner(gridState, toCol, toRow, currentPlayer);
    if (gameWinner) {
      setWinner(gameWinner);
      setTimerActive(false);
      const winnerName = gameWinner === 1 ? player1Name : player2Name;
      toast.success(`${winnerName} wins!`, {
        icon: <Trophy className="h-4 w-4 text-yellow-500" />,
        duration: 5000,
      });
    } else {
      setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
      setBoardStateBeforeTurn(null);
    }

    // Clear pending move
    setPendingMove(null);
  };

  const handleTileSwap = (row: number, col: number) => {
    if (!swapMode.active) return;

    if (!swapMode.firstTile) {
      // Pilih tile pertama
      setSwapMode({
        ...swapMode,
        firstTile: { row, col },
      });
      toast.info("Pilih tile kedua untuk ditukar", {
        icon: <RefreshCw className="h-4 w-4 text-blue-500" />,
      });
    } else {
      // Tukar tile kedua dengan tile pertama
      const { row: row1, col: col1 } = swapMode.firstTile;
      
      if (row === row1 && col === col1) {
        toast.error("Pilih tile yang berbeda!", {
          icon: <AlertCircle className="h-4 w-4 text-red-500" />,
        });
        return;
      }

      const newGridState = [...gridState];
      
      // Simpan data lengkap dari kedua tile
      const tile1Data = { ...newGridState[row1][col1] };
      const tile2Data = { ...newGridState[row][col] };
      
      // Tukar semua atribut kecuali koordinat X dan Y
      newGridState[row1][col1] = {
        ...tile2Data,
        X: col1,
        Y: row1,
      };
      
      newGridState[row][col] = {
        ...tile1Data,
        X: col,
        Y: row,
      };
      
      // Update bonus positions jika diperlukan
      const index1 = row1 * 9 + col1;
      const index2 = row * 9 + col;
      
      const newBonusPositions = new Set(bonusPositions);
      const hasBonus1 = bonusPositions.has(index1);
      const hasBonus2 = bonusPositions.has(index2);
      
      if (hasBonus1 && !hasBonus2) {
        newBonusPositions.delete(index1);
        newBonusPositions.add(index2);
      } else if (!hasBonus1 && hasBonus2) {
        newBonusPositions.delete(index2);
        newBonusPositions.add(index1);
      }
      
      setGridState(newGridState);
      setBonusPositions(newBonusPositions);

      const winner1 = checkWinner(newGridState, col1, row1, tile2Data.currentPlayer || 0);
      const winner2 = checkWinner(newGridState, col, row, tile1Data.currentPlayer || 0);
      
      if (winner1 || winner2) {
        const gameWinner = winner1 || winner2;
        setWinner(gameWinner);
        setTimerActive(false);
        const winnerName = gameWinner === 1 ? player1Name : player2Name;
        toast.success(`${winnerName} wins after swap!`, {
          icon: <Trophy className="h-4 w-4 text-yellow-500" />,
          duration: 5000,
        });
      } else {
        setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
      }
      
      // Reset swap mode
      setSwapMode({
        active: false,
        playerId: 1,
        firstTile: null,
        gridStateBeforeSwap: null,
        bonusPositionsBeforeSwap: null,
      });
      
      toast.success("Tiles berhasil ditukar!", {
        icon: <RefreshCw className="h-4 w-4 text-green-500" />,
      });
    }
  };

  const handlePlaceCoinWithSwap = (
    toRow: number,
    toCol: number,
    fromRow: number | null,
    fromCol: number | null
  ) => {
    if (swapMode.active) {
      handleTileSwap(toRow, toCol);
      return;
    }
    
    handlePlaceCoin(toRow, toCol, fromRow, fromCol);
  };

  const handleMoveOpponentCoin = (row: number, col: number) => {
    if (!moveOpponentMode.active) return;

    const opponentId = moveOpponentMode.playerId === 1 ? 2 : 1;
    const cell = gridState[row][col];

    // Jika belum ada koin yang dipilih, pilih koin lawan
    if (!moveOpponentMode.selectedCoin) {
      // Pastikan cell yang dipilih adalah milik lawan
      if (cell.currentPlayer !== opponentId) {
        toast.error("Pilih koin lawan!", {
          icon: <AlertCircle className="h-4 w-4 text-red-500" />,
        });
        return;
      }

      setMoveOpponentMode({
        ...moveOpponentMode,
        selectedCoin: { row, col },
      });

      toast.info("Pilih posisi tujuan untuk memindahkan koin lawan", {
        icon: <Move className="h-4 w-4 text-blue-500" />,
      });
    } else {
      // Validasi posisi tujuan
      const { row: fromRow, col: fromCol } = moveOpponentMode.selectedCoin;
      
      // Tidak bisa memindahkan ke cell yang sudah terisi
      if (cell.currentPlayer !== null) {
        toast.error("Cell sudah terisi!", {
          icon: <AlertCircle className="h-4 w-4 text-red-500" />,
        });
        return;
      }

      // Validasi apakah angka di cell tujuan sesuai dengan posisi salah satu pemain
      const destination = cell.value;
      if (!isValidMove(destination, player1.position, player2.position)) {
        toast.error("Posisi tujuan tidak valid - angka tidak sesuai posisi pemain manapun", {
          icon: <AlertCircle className="h-4 w-4 text-red-500" />,
        });
        return;
      }

      // Pindahkan koin lawan
      const newGridState = [...gridState];
      newGridState[row][col] = {
        ...newGridState[row][col],
        currentPlayer: opponentId,
      };
      newGridState[fromRow][fromCol] = {
        ...newGridState[fromRow][fromCol],
        currentPlayer: null,
      };

      setGridState(newGridState);

      // Check if this is a bonus tile
      const cellIndex = row * 9 + col;
      const isBonusTile = bonusPositions.has(cellIndex);

      // Cek apakah pemindahan koin lawan membuat lawan menang (untuk mencegahnya)
      const opponentWin = checkWinner(newGridState, col, row, opponentId);
      if (opponentWin) {
        toast.error("Pemindahan ini akan membuat lawan menang! Pilih posisi lain.", {
          icon: <AlertCircle className="h-4 w-4 text-red-500" />,
        });
        
        // Rollback
        setGridState(JSON.parse(JSON.stringify(moveOpponentMode.gridStateBeforeMove)));
        setMoveOpponentMode({
          ...moveOpponentMode,
          selectedCoin: null,
        });
        return;
      }

      // Jika mendarat di bonus tile, bonus diberikan ke pemain yang menggunakan power-up
      if (isBonusTile) {
        if (moveOpponentMode.playerId === 1) {
          setPlayer1((prev) => ({
            ...prev,
            bonusCount: (prev.bonusCount || 0) + 1,
          }));
        } else {
          setPlayer2((prev) => ({
            ...prev,
            bonusCount: (prev.bonusCount || 0) + 1,
          }));
        }

        const newBonusPositions = new Set(bonusPositions);
        newBonusPositions.delete(cellIndex);
        setBonusPositions(newBonusPositions);

        toast.success("Bonus tile didapat dari pemindahan koin lawan! 🎉", {
          icon: <Sparkles className="h-4 w-4 text-yellow-500" />,
        });
      }

      // Cek apakah pemain yang menggunakan power-up menang
      const currentPlayerWin = checkWinner(newGridState, col, row, moveOpponentMode.playerId);
      if (currentPlayerWin) {
        setWinner(currentPlayerWin);
        setTimerActive(false);
        const winnerName = currentPlayerWin === 1 ? player1Name : player2Name;
        toast.success(`${winnerName} wins!`, {
          icon: <Trophy className="h-4 w-4 text-yellow-500" />,
          duration: 5000,
        });
      } else {
        // Ganti giliran
        setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
      }

      // Reset mode
      setMoveOpponentMode({
        active: false,
        playerId: 1,
        selectedCoin: null,
        gridStateBeforeMove: null,
      });

      toast.success("Koin lawan berhasil dipindahkan!", {
        icon: <Move className="h-4 w-4 text-green-500" />,
      });
    }
  };

  const handlePlaceCoinWithPowerUps = (
    toRow: number,
    toCol: number,
    fromRow: number | null,
    fromCol: number | null
  ) => {
    if (moveOpponentMode.active) {
      handleMoveOpponentCoin(toRow, toCol);
      return;
    }

    if (swapMode.active) {
      handleTileSwap(toRow, toCol);
      return;
    }
    
    handlePlaceCoin(toRow, toCol, fromRow, fromCol);
  };

  const dndDeps = [
    player1,
    player2,
    currentPlayer,
    gridState,
    winner,
    swapMode,
    moveOpponentMode,
  ];

  const moveDeps = [player1, player2, currentPlayer];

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
                      Arkaboard
                    </h1>
                    <p className="text-lg text-slate-300">
                      Selamat bermain Arkaboard! Ini adalah permainan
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
                {showPositionSetup && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
                  >
                    <div className="flex flex-col lg:flex-row gap-6 items-center justify-center max-w-6xl w-full">
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex-shrink-0"
                      >
                        <div className="bg-slate-800/90 p-4 rounded-lg backdrop-blur-sm">
                          <h3 className="text-lg font-semibold text-purple-400 mb-4 text-center">
                            Game Board Preview
                          </h3>
                          <Grid
                            gridState={gridState}
                            onPlaceCoin={() => {}} // Disabled during setup
                            dndDeps={[]}
                            currentPlayer={currentPlayer}
                            bonusPositions={bonusPositions}
                          />
                        </div>
                      </motion.div>
                      
                      <motion.div
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0.9 }}
                        className="bg-slate-800 p-8 rounded-lg max-w-md w-full"
                      >
                        <div className="text-center mb-6">
                          <h2 className={`text-2xl font-bold mb-2 ${positionSetupPlayer === 1 ? 'text-purple-400' : 'text-slate-400'}`}>
                            {positionSetupPlayer === 1 ? player1Name : player2Name}
                          </h2>
                          <p className="text-slate-300">
                            Select your starting position (1-9)
                          </p>
                          {positionSetupPlayer === 2 && tempPlayer1Position !== null && (
                            <p className="text-sm text-slate-400 mt-2">
                              {player1Name} selected: <span className="text-purple-400 font-bold">{tempPlayer1Position}</span>
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-3 mb-6">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                            const isSelected = positionSetupPlayer === 1 
                              ? tempPlayer1Position === num
                              : tempPlayer2Position === num;
                            const isPlayer1Choice = tempPlayer1Position === num;

                            return (
                              <button
                                key={num}
                                onClick={() => {
                                  if (positionSetupPlayer === 1) {
                                    setTempPlayer1Position(num);
                                  } else {
                                    setTempPlayer2Position(num);
                                  }
                                }}
                                className={`
                                  aspect-square rounded-lg border-2 font-bold text-xl transition-all relative
                                  ${isSelected
                                    ? positionSetupPlayer === 1
                                      ? 'bg-purple-600 border-purple-400 text-white scale-110'
                                      : 'bg-slate-600 border-slate-400 text-white scale-110'
                                    : 'bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600'
                                  }
                                `}
                              >
                                {num}
                                {/* Indicator bahwa Player 1 telah memilih angka ini */}
                                {positionSetupPlayer === 2 && isPlayer1Choice && !isSelected && (
                                  <div className="absolute top-1 right-1 w-2 h-2 bg-purple-500 rounded-full"></div>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        <Button
                          onClick={handleConfirmPosition}
                          disabled={
                            (positionSetupPlayer === 1 && tempPlayer1Position === null) ||
                            (positionSetupPlayer === 2 && tempPlayer2Position === null)
                          }
                          className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:opacity-50"
                        >
                          {positionSetupPlayer === 1 ? 'Confirm Position' : 'Start Game'}
                          <ChevronRight className="ml-2 h-4 w-4" />
                        </Button>
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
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
                        How to Play ArkaBoard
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
                <div className="flex justify-center pb-4">
                  <CoinBank player={player1} currentPlayer={currentPlayer} />
                </div>

                <div className="bg-slate-800 rounded-lg p-4 border-2 border-slate-700">
                  <div className="flex items-center justify-between gap-2">
                    {[...Array(5)].map((_, index) => (
                      <img 
                        key={index}
                        src={index < (player1.bonusCount || 0) ? "/arkav-logo.svg" : "/arkav-logo-bnw.svg"}
                        alt="logo" 
                        className={`w-5 h-5 object-contain ${index < (player1.bonusCount || 0) ? 'opacity-100' : 'opacity-30'}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-4 pb-4">
                  <Button
                    onClick={() => {
                      if ((player1.bonusCount || 0) >= 2) {

                        if (boardStateBeforeTurn) {
                          setGridState(JSON.parse(JSON.stringify(boardStateBeforeTurn)));
                          setPendingMove(null);
                          setBoardStateBeforeTurn(null);
                          toast.info("Pending move dibatalkan", {
                            icon: <AlertCircle className="h-4 w-4 text-yellow-500" />,
                          });
                        }

                        setPlayer1(prev => ({ ...prev, bonusCount: (prev.bonusCount || 0) - 2 }));
                        setSwapMode({
                          active: true,
                          playerId: 1,
                          firstTile: null,
                          gridStateBeforeSwap: JSON.parse(JSON.stringify(gridState)),
                          bonusPositionsBeforeSwap: new Set(bonusPositions),
                        });
                        toast.success("Mode Tukar Grid aktif! Pilih 2 tile untuk ditukar", {
                          icon: <RefreshCw className="h-4 w-4 text-blue-500" />,
                        });
                      }
                    }}
                    variant="outline"
                    className="w-full bg-slate-800 border-slate-700 hover:bg-slate-700 text-white disabled:opacity-50 disabled:cursor-not-allowed group"
                    disabled={currentPlayer !== 1 || (player1.bonusCount || 0) < 2 || swapMode.active}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="flex items-center">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Tukar Grid
                      </span>
                      <span className="flex items-center gap-1.5 text-xs bg-slate-700 px-2.5 py-1 rounded ml-4">
                        <img 
                          src="/arkav-logo-bnw.svg" 
                          alt="" 
                          className="w-3 h-4 group-hover:hidden"
                        />
                        <img 
                          src="/arkav-logo.svg" 
                          alt="" 
                          className="w-3 h-4 hidden group-hover:block"
                        />
                        ×2
                      </span>
                    </div>
                  </Button>
                  
                  <Button
                    onClick={() => {
                      if ((player1.bonusCount || 0) >= 3) {
                        if (boardStateBeforeTurn) {
                          setGridState(JSON.parse(JSON.stringify(boardStateBeforeTurn)));
                          setPendingMove(null);
                          setBoardStateBeforeTurn(null);
                          toast.info("Pending move dibatalkan", {
                            icon: <AlertCircle className="h-4 w-4 text-yellow-500" />,
                          });
                        }

                        setPlayer1(prev => ({ ...prev, bonusCount: (prev.bonusCount || 0) - 3 }));
                        setMoveOpponentMode({
                          active: true,
                          playerId: 1,
                          selectedCoin: null,
                          gridStateBeforeMove: JSON.parse(JSON.stringify(gridState)),
                        });
                        toast.success("Mode Pindahkan Koin Musuh aktif! Pilih koin lawan untuk dipindahkan", {
                          icon: <Move className="h-4 w-4 text-blue-500" />,
                        });
                      }
                    }}
                    variant="outline"
                    className="w-full bg-slate-800 border-slate-700 hover:bg-slate-700 text-white disabled:opacity-50 disabled:cursor-not-allowed group"
                    disabled={currentPlayer !== 1 || (player1.bonusCount || 0) < 3}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="flex items-center">
                        <Move className="mr-2 h-4 w-4" />
                        Pindahkan Koin Musuh
                      </span>
                      <span className="flex items-center gap-1.5 text-xs bg-slate-700 px-2.5 py-1 rounded ml-4">
                        <img 
                          src="/arkav-logo-bnw.svg" 
                          alt="" 
                          className="w-3 h-4 group-hover:hidden"
                        />
                        <img 
                          src="/arkav-logo.svg" 
                          alt="" 
                          className="w-3 h-4 hidden group-hover:block"
                        />
                        ×3
                      </span>
                    </div>
                  </Button>
                </div>

                <div className={`
                  bg-slate-800 rounded-lg p-4 border-2
                  ${currentPlayer === 1 && timerActive ? 'border-purple-500 shadow-lg shadow-purple-500/20' : 'border-slate-700'}
                `}>
                  <div className="flex items-center justify-center gap-2">
                    <Clock className={`h-5 w-5 ${
                      currentPlayer === 1 && timerActive ? 'text-purple-400' : 'text-slate-400'
                    }`} />
                    <div className={`text-2xl font-mono font-bold ${
                      player1Time < 30 ? 'text-red-500' : 
                      currentPlayer === 1 ? 'text-purple-400' : 'text-slate-400'
                    }`}>
                      {formatTime(player1Time)}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex gap-4 justify-between items-center">
                  {swapMode.active && swapMode.playerId === 1 && (
                    <Button
                      onClick={() => {
                        setSwapMode({
                          active: false,
                          playerId: 1,
                          firstTile: null,
                          gridStateBeforeSwap: null,
                          bonusPositionsBeforeSwap: null,
                        });
                        // Kembalikan bonus count
                        if (swapMode.playerId === 1) {
                          setPlayer1(prev => ({ ...prev, bonusCount: (prev.bonusCount || 0) + 2 }));
                        }
                        toast.info("Mode Tukar Grid dibatalkan", {
                          icon: <AlertCircle className="h-4 w-4 text-yellow-500" />,
                        });
                      }}
                      variant="outline"
                      className="w-full border-red-500/30 text-red-400 hover:bg-slate-700 hover:text-slate-300 hover:border-slate-500"
                    >
                      Batal Tukar
                    </Button>
                  )}

                  {moveOpponentMode.active && moveOpponentMode.playerId === 1 && (
                    <Button
                      onClick={() => {
                        setMoveOpponentMode({
                          active: false,
                          playerId: 1,
                          selectedCoin: null,
                          gridStateBeforeMove: null,
                        });
                        setPlayer1(prev => ({ ...prev, bonusCount: (prev.bonusCount || 0) + 3 }));
                        toast.info("Mode Pindahkan Koin Musuh dibatalkan", {
                          icon: <AlertCircle className="h-4 w-4 text-yellow-500" />,
                        });
                      }}
                      variant="outline"
                      className="w-full border-red-500/30 text-red-400 hover:bg-slate-700 hover:text-slate-300 hover:border-slate-500"
                    >
                      Batal Pindahkan
                    </Button>
                  )}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center lg:order-2 order-1 px-2"
              >
                <div className="flex flex-col gap-4 items-center mb-6">
                  <h1 className="text-4xl md:text-5xl md:leading-[1.5] font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-purple-600 leading-[1.5]">
                    Arkalogica 10.0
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
                        {currentPlayer === 1 ? player1Name : player2Name}
                        's turn
                      </h2>
                    </div>
                  )}
                </div>

                <div className="relative">
                  {swapMode.active && (
                    <div className="absolute -top-12 left-0 right-0 z-10">
                      <div className="bg-blue-500/90 text-white px-4 py-2 rounded-lg text-center font-semibold shadow-lg">
                        {swapMode.firstTile 
                          ? "Pilih tile kedua untuk ditukar"
                          : "Pilih tile pertama"}
                      </div>
                    </div>
                  )}

                  {moveOpponentMode.active && (
                    <div className="absolute -top-12 left-0 right-0 z-10">
                      <div className="bg-orange-500/90 text-white px-4 py-2 rounded-lg text-center font-semibold shadow-lg">
                        {moveOpponentMode.selectedCoin 
                          ? "Pilih posisi tujuan untuk koin lawan"
                          : "Pilih koin lawan untuk dipindahkan"}
                      </div>
                    </div>
                  )}

                  <Grid
                    gridState={gridState}
                    onPlaceCoin={handlePlaceCoinWithPowerUps}
                    dndDeps={dndDeps}
                    currentPlayer={currentPlayer}
                    bonusPositions={bonusPositions}
                    swapMode={swapMode}
                    moveOpponentMode={moveOpponentMode}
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
                  {/* <Button
                    onClick={resetGame}
                    variant="outline"
                    className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 hover:text-white"
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reset Game
                  </Button> */}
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
                  <Button
                    onClick={handleNextTurn}
                    disabled={!pendingMove || !!winner}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next Turn
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:order-3 order-3 mt-0 lg:mt-16"
              >
                <div className="flex justify-center pb-4">
                  <CoinBank player={player2} currentPlayer={currentPlayer} />
                </div>

                <div className="bg-slate-800 rounded-lg p-4 border-2 border-slate-700">
                  <div className="flex items-center justify-between gap-2">
                    {[...Array(5)].map((_, index) => (
                      <img 
                        key={index}
                        src={index < (player2.bonusCount || 0) ? "/arkav-logo.svg" : "/arkav-logo-bnw.svg"}
                        alt="logo" 
                        className={`w-5 h-5 object-contain ${index < (player2.bonusCount || 0) ? 'opacity-100' : 'opacity-30'}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-4 pb-4">
                  <Button
                    onClick={() => {
                      if ((player2.bonusCount || 0) >= 2) {
                        
                        if (boardStateBeforeTurn) {
                          setGridState(JSON.parse(JSON.stringify(boardStateBeforeTurn)));
                          setPendingMove(null);
                          setBoardStateBeforeTurn(null);
                          toast.info("Pending move dibatalkan", {
                            icon: <AlertCircle className="h-4 w-4 text-yellow-500" />,
                          });
                        }
                        
                        setPlayer2(prev => ({ ...prev, bonusCount: (prev.bonusCount || 0) - 2 }));
                        setSwapMode({
                          active: true,
                          playerId: 2,
                          firstTile: null,
                          gridStateBeforeSwap: JSON.parse(JSON.stringify(gridState)),
                          bonusPositionsBeforeSwap: new Set(bonusPositions),
                        });

                        toast.success("Mode Tukar Grid aktif! Pilih 2 tile untuk ditukar", {
                          icon: <RefreshCw className="h-4 w-4 text-blue-500" />,
                        });
                      }
                    }}
                    variant="outline"
                    className="w-full bg-slate-800 border-slate-700 hover:bg-slate-700 text-white disabled:opacity-50 disabled:cursor-not-allowed group"
                    disabled={currentPlayer !== 2 || (player2.bonusCount || 0) < 2 || swapMode.active}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="flex items-center">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Tukar Grid
                      </span>
                      <span className="flex items-center gap-1.5 text-xs bg-slate-700 px-2.5 py-1 rounded ml-4">
                        <img 
                          src="/arkav-logo-bnw.svg" 
                          alt="" 
                          className="w-3 h-4 group-hover:hidden"
                        />
                        <img 
                          src="/arkav-logo.svg" 
                          alt="" 
                          className="w-3 h-4 hidden group-hover:block"
                        />
                        ×2
                      </span>
                    </div>
                  </Button>
                  
                  <Button
                    onClick={() => {
                      if ((player2.bonusCount || 0) >= 3) {
                        if (boardStateBeforeTurn) {
                          setGridState(JSON.parse(JSON.stringify(boardStateBeforeTurn)));
                          setPendingMove(null);
                          setBoardStateBeforeTurn(null);
                          toast.info("Pending move dibatalkan", {
                            icon: <AlertCircle className="h-4 w-4 text-yellow-500" />,
                          });
                        }
                        
                        setPlayer2(prev => ({ ...prev, bonusCount: (prev.bonusCount || 0) - 3 }));
                        setMoveOpponentMode({
                          active: true,
                          playerId: 2,
                          selectedCoin: null,
                          gridStateBeforeMove: JSON.parse(JSON.stringify(gridState)),
                        });
                        toast.success("Mode Pindahkan Koin Musuh aktif! Pilih koin lawan untuk dipindahkan", {
                          icon: <Move className="h-4 w-4 text-blue-500" />,
                        });
                      }
                    }}
                    variant="outline"
                    className="w-full bg-slate-800 border-slate-700 hover:bg-slate-700 text-white disabled:opacity-50 disabled:cursor-not-allowed group"
                    disabled={currentPlayer !== 2 || (player2.bonusCount || 0) < 3}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="flex items-center">
                        <Move className="mr-2 h-4 w-4" />
                        Pindahkan Koin Musuh
                      </span>
                      <span className="flex items-center gap-1.5 text-xs bg-slate-700 px-2.5 py-1 rounded ml-4">
                        <img 
                          src="/arkav-logo-bnw.svg" 
                          alt="" 
                          className="w-3 h-4 group-hover:hidden"
                        />
                        <img 
                          src="/arkav-logo.svg" 
                          alt="" 
                          className="w-3 h-4 hidden group-hover:block"
                        />
                        ×3
                      </span>
                    </div>
                  </Button>
                </div>

                <div className={`
                  bg-slate-800 rounded-lg p-4 border-2
                  ${currentPlayer === 2 && timerActive ? 'border-purple-500 shadow-lg shadow-purple-500/20' : 'border-slate-700'}
                `}>
                  <div className="flex items-center justify-center gap-2">
                    <Clock className={`h-5 w-5 ${
                      currentPlayer === 2 && timerActive ? 'text-purple-400' : 'text-slate-400'
                    }`} />
                    <div className={`text-2xl font-mono font-bold ${
                      player2Time < 30 ? 'text-red-500' : 
                      currentPlayer === 2 ? 'text-purple-400' : 'text-slate-400'
                    }`}>
                      {formatTime(player2Time)}
                    </div>
                  </div>
                </div>
            
                <div className="mt-4 flex gap-4 justify-between items-center">
                  {swapMode.active && swapMode.playerId === 2 && (
                    <Button
                      onClick={() => {
                        setSwapMode({
                          active: false,
                          playerId: 2,
                          firstTile: null,
                          gridStateBeforeSwap: null,
                          bonusPositionsBeforeSwap: null,
                        });
                        // Kembalikan bonus count
                        if (swapMode.playerId === 2) {
                          setPlayer2(prev => ({ ...prev, bonusCount: (prev.bonusCount || 0) + 2 }));
                        }
                        toast.info("Mode Tukar Grid dibatalkan", {
                          icon: <AlertCircle className="h-4 w-4 text-yellow-500" />,
                        });
                      }}
                      variant="outline"
                      className="w-full border-red-500/30 text-red-400 hover:bg-slate-700 hover:text-slate-300 hover:border-slate-500"
                    >
                      Batal Tukar
                    </Button>
                  )}

                  {moveOpponentMode.active && moveOpponentMode.playerId === 2 && (
                    <Button
                      onClick={() => {
                        setMoveOpponentMode({
                          active: false,
                          playerId: 2,
                          selectedCoin: null,
                          gridStateBeforeMove: null,
                        });
                        setPlayer2(prev => ({ ...prev, bonusCount: (prev.bonusCount || 0) + 3 }));
                        toast.info("Mode Pindahkan Koin Musuh dibatalkan", {
                          icon: <AlertCircle className="h-4 w-4 text-yellow-500" />,
                        });
                      }}
                      variant="outline"
                      className="w-full border-red-500/30 text-red-400 hover:bg-slate-700 hover:text-slate-300 hover:border-slate-500"
                    >
                      Batal Pindahkan
                    </Button>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </main>
      </DndProvider>
    </ThemeProvider>
  );
};

export default Game;
